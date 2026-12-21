"""Link two fictional registers, then use a separate answer key for evaluation."""

import csv
import re
import sqlite3
import unicodedata
from contextlib import closing
from pathlib import Path

HERE = Path(__file__).resolve().parent
FIELDS = ("id", "name", "district", "sector", "founded")
CUTOFFS = (92, 80, 60)
MIN_GAP = 10
EDGE_FIELDS = ("source_id", "registry_id", "name_pts", "district_pts", "sector_pts",
               "year_pts", "score", "source_rank", "source_next_gap",
               "registry_rank", "registry_next_gap")


def read_rows(path, columns):
    """Validate schema and primary keys before indexing by the first column."""
    with path.open(encoding="utf-8-sig", newline="") as stream:
        rows = csv.reader(stream, strict=True)
        if tuple(next(rows, ())) != columns:
            raise ValueError(f"{path.name} requires columns {columns}")
        result = {}
        for line, row in enumerate(rows, start=2):
            if len(row) != len(columns):
                raise ValueError(f"{path.name} line {line} has the wrong width")
            key, *values = (cell.strip() for cell in row)
            if not key or key in result:
                raise ValueError(f"{path.name} line {line} has a missing or duplicate ID")
            result[key] = values
        return result


def normalize(value, *, firm=False):
    """Normalize Latin-script text. Unknown fields become SQL NULL."""
    text = unicodedata.normalize("NFKD", value.casefold())
    text = "".join(ch for ch in text if not unicodedata.combining(ch))
    words = re.findall(r"[^\W_]+", text)
    if firm:
        while words and words[-1] in {"inc", "llc", "ltd"}:
            words.pop()
        words = sorted(set(words))
    return " ".join(words) or None


def jaccard(left, right):
    if not left or not right:
        return 0.0
    a, b = set(left.split()), set(right.split())
    return len(a & b) / len(a | b)


def rank(source, registry):
    """Build the candidate graph and rank edges in both directions."""
    with closing(sqlite3.connect(":memory:")) as db:
        db.row_factory = sqlite3.Row
        db.create_function("jaccard", 2, jaccard)
        for table, records in (("source", source), ("registry", registry)):
            db.execute(f"CREATE TABLE {table} (id TEXT PRIMARY KEY, name, district, sector, founded)")
            for key, (name, district, sector, year) in records.items():
                if year and not re.fullmatch(r"[0-9]{4}", year):
                    raise ValueError(f"Invalid year for {key}")
                db.execute(f"INSERT INTO {table} VALUES (?, ?, ?, ?, ?)",
                           (key, normalize(name, firm=True), normalize(district),
                            normalize(sector), year or None))
        query = db.execute((HERE / "candidates.sql").read_text(encoding="utf-8"))
        return [dict(row) for row in query]


def decide(edge, cutoff):
    """Only a mutual, sufficiently clear first choice earns a link."""
    if edge is None:
        return "no_candidate"
    if edge["score"] < cutoff:
        return "below_cutoff"
    gap = edge["source_next_gap"]
    if gap is not None and gap < MIN_GAP:
        return "ambiguous_source"
    gap = edge["registry_next_gap"]
    if edge["registry_rank"] != 1 or (gap is not None and gap < MIN_GAP):
        return "contested_registry"
    return "link"


def propose(source, candidates, cutoff):
    top = {e["source_id"]: e for e in candidates if e["source_rank"] == 1}
    rows = []
    for key in sorted(source):
        edge = top.get(key)
        reason = decide(edge, cutoff)
        rows.append(dict(cutoff=cutoff, source_id=key, decision=reason,
                         linked_id=edge["registry_id"] if reason == "link" else "",
                         top_score=edge["score"] if edge else None))
    return rows


def evaluate(rows, candidates, gold):
    linked = {(r["source_id"], r["linked_id"]) for r in rows if r["linked_id"]}
    offered = {(e["source_id"], e["registry_id"]) for e in candidates}
    correct = len(linked & gold)
    return dict(cutoff=rows[0]["cutoff"], linked=len(linked), correct=correct,
                precision=correct / len(linked) if linked else None,
                coverage=len(linked) / len(rows), recall=correct / len(gold),
                candidate_recall=len(offered & gold) / len(gold))


def write_csv(name, rows, columns=None):
    with (HERE / name).open("w", newline="", encoding="utf-8") as stream:
        out = csv.DictWriter(stream, fieldnames=columns or rows[0].keys(), lineterminator="\n")
        out.writeheader()
        out.writerows(rows)


def main():
    source = read_rows(HERE / "source.csv", FIELDS)
    registry = read_rows(HERE / "registry.csv", FIELDS)
    candidates = rank(source, registry)
    batches = [propose(source, candidates, c) for c in CUTOFFS]

    # The answer key is unavailable to blocking, ranking and threshold decisions.
    key = read_rows(HERE / "truth.csv", ("source_id", "registry_id"))
    gold = {(s, t) for s, (t,) in key.items() if t}
    targets = {target for _, target in gold}
    if (set(key) != set(source) or not targets.issubset(registry)
            or not gold or len(targets) != len(gold)):
        raise ValueError("The answer key must specify a valid nonempty one-to-one mapping")

    results = [evaluate(batch, candidates, gold) for batch in batches]
    for row in results:
        for field, value in row.items():
            if isinstance(value, float):
                row[field] = f"{value:.4f}"
    write_csv("candidates.csv", candidates, EDGE_FIELDS)
    write_csv("decisions.csv", [row for batch in batches for row in batch])
    write_csv("summary.csv", results)
    print(f"{len(candidates)} candidate pairs out of {len(source) * len(registry)} possible")
    print((HERE / "summary.csv").read_text(encoding="utf-8"), end="")


if __name__ == "__main__":
    main()
