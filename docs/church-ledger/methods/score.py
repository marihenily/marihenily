"""Reproduce the six comparisons from local inputs, using Python's standard library.

Run from any directory. Rates are fractions. A signed error is an observation
minus the reference, with no imputation for an unobserved cell or partial sum.
"""
import csv
import json
import re
from collections import Counter
from html.parser import HTMLParser
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
FIELDS = ("churches", "seats", "property_usd")
PRINTED = (11210, 3745261, 19745978)
MISSING = (None, None, None)


def integer(text):
    """Accept an entire unsigned integer, with optional dollar sign and grouping."""
    if not re.fullmatch(r"\s*\$?\s*(?:[0-9]+|[0-9]{1,3}(?:,\s*[0-9]{3})+)\s*", text):
        raise ValueError(f"Expected an integer, got {text!r}")
    return int(re.sub(r"[\s$,]", "", text))


def repair_tags(text):
    """Decode only Paddle's escaped row and data-cell boundaries."""
    return re.sub(
        r"\\lt\s+(/?tr|/?td|td style='text-align: center; word-wrap: break-word;')\s+\\gt",
        r"<\1>", text,
    )


class Rows(HTMLParser):
    """Collect closed tr elements consisting of seven plain, closed td cells."""

    def __init__(self):
        super().__init__()
        self.rows = []
        self.row = self.cell = None

    def handle_starttag(self, tag, attrs):
        if tag == "tr":
            self.row, self.cell = [], None
        elif self.row is not None:
            if (tag != "td" or self.cell is not None
                    or any(k in {"colspan", "rowspan"} and v != "1" for k, v in attrs)):
                self.row = None
            else:
                self.cell = []

    def handle_data(self, text):
        if self.row is not None:
            if self.cell is not None:
                self.cell.append(text)
            elif text.strip():
                self.row = None

    def handle_endtag(self, tag):
        if self.row is None:
            return
        if tag == "td" and self.cell is not None:
            self.row.append("".join(self.cell))
            self.cell = None
        else:
            if tag == "tr" and self.cell is None and len(self.row) == 7:
                self.rows.append(self.row)
            self.row = None


def parse_html(text, states):
    """Key by state name, never by row position. Do not recover Markdown rows."""
    parser = Rows()
    parser.feed(text)
    parser.close()
    readings = {}
    for cells in parser.rows:
        state = " ".join(cells[0].rstrip(". …·\t\r\n").split())
        if state not in states or any("|" in text for text in cells):
            continue
        if state in readings:
            raise ValueError(f"Duplicate HTML reading for {state}")
        try:
            readings[state] = tuple(integer(value) for value in cells[4:])
        except ValueError:
            continue  # Discard the whole row if any Baptist field fails validation.
    return readings


def read_rows(path, columns, states=None):
    rows = {}
    with path.open(encoding="utf-8-sig", newline="") as stream:
        reader = csv.DictReader(stream)
        if not {"state", *columns}.issubset(reader.fieldnames or []):
            raise ValueError(f"{path.name}: missing columns")
        for row in reader:
            state = row["state"]
            if not state or state in rows or (states is not None and state not in states):
                raise ValueError(f"{path.name}: invalid or duplicate state {state!r}")
            if None in row or None in row.values():
                raise ValueError(f"{path.name}: wrong column count at {state}")
            rows[state] = row
    return rows


def read_values(path, states=None):
    rows = read_rows(path, FIELDS, states)
    return {state: tuple(integer(row[f]) if row[f].strip() else None for f in FIELDS)
            for state, row in rows.items()}


def validate(reference, manual, county):
    if len(reference) != 34 or any(None in values for values in reference.values()):
        raise ValueError("Reference must contain 34 complete state records")
    totals = tuple(map(sum, zip(*reference.values())))
    if totals != PRINTED:
        raise ValueError(f"Reference totals {totals} differ from published totals {PRINTED}")
    if len(manual) != 5 or set(manual) != set(county):
        raise ValueError("Expected five paired manual and county comparisons")
    for state, amount in manual.items():
        if reference[state][2] != amount:
            raise ValueError(f"Manual property differs in {state}: {amount} vs {reference[state][2]}")
    for state, row in county.items():
        values = tuple(integer(row[f]) for f in FIELDS)
        if reference[state] != values:
            raise ValueError(f"County totals differ in {state}: {values} vs {reference[state]}")
    print(f"Reference sums match {PRINTED}. Matched {len(manual)} manual values "
          f"and {len(county)} county-page rows.")


def score(run, reference, readings, manual):
    cells = []
    for state, expected in reference.items():
        observed = readings.get(state, MISSING)
        for field, target, value in zip(FIELDS, expected, observed):
            status = "missing" if value is None else "exact" if value == target else "wrong"
            cells.append(dict(run=run, state=state, field=field, expected=target,
                              observed=value, status=status,
                              signed_error_usd=(value - target if field == "property_usd"
                                                and value is not None else None)))
    counts = Counter(cell["status"] for cell in cells)
    n = len(cells)
    covered = n - counts["missing"]
    sample = {state: readings.get(state, MISSING)[2] for state in manual}
    present = sum(value is not None for value in sample.values())
    correct = sum(value == manual[state] for state, value in sample.items())
    summary = dict(
        run=run, total=n, covered=covered, exact=counts["exact"], wrong=counts["wrong"],
        missing=counts["missing"], coverage=covered / n, exact_rate=counts["exact"] / n,
        exact_when_observed=counts["exact"] / covered if covered else None,
        manual_total=len(sample), manual_covered=present, manual_exact=correct,
        manual_wrong=present - correct, manual_missing=len(sample) - present,
    )
    for field in FIELDS:
        column = [cell for cell in cells if cell["field"] == field]
        summary[field + "_error"] = (
            None if any(cell["observed"] is None for cell in column)
            else sum(cell["observed"] - cell["expected"] for cell in column)
        )
    return cells, summary


def write_csv(path, rows):
    with path.open("w", encoding="utf-8", newline="") as stream:
        writer = csv.DictWriter(stream, fieldnames=rows[0].keys(), lineterminator="\n")
        writer.writeheader()
        writer.writerows(rows)


def main(root=ROOT):
    data, results = root / "data", root / "results"
    reference = read_values(data / "reference.csv")
    sample = read_rows(data / "manual.csv", ("id", "property_usd"), reference)
    manual = {state: integer(row["property_usd"]) for state, row in sample.items()}
    county = read_rows(data / "county.csv", (*FIELDS, "page", "url"), reference)
    validate(reference, manual, county)
    paddle = (data / "paddle.txt").read_text(encoding="utf-8")
    runs = {
        "gpt": read_values(data / "gpt.csv", reference),
        "lighton": parse_html((data / "lighton.txt").read_text(encoding="utf-8"), reference),
        "paddle": parse_html(repair_tags(paddle), reference),
        "strict": parse_html(paddle, reference),
        "pilot": parse_html((data / "lighton_pilot.txt").read_text(encoding="utf-8"), reference),
        "font": read_values(data / "font_ocr.csv", reference),
    }
    cells, summaries, ledger = [], [], []
    for name, run in runs.items():
        details, summary = score(name, reference, run, manual)
        cells.extend(details)
        summaries.append(summary)
    for state, values in reference.items():
        source = ({k: county[state][k] for k in ("page", "url")} if state in county else None)
        ledger.append(dict(state=state, reference=values, manual=manual.get(state), county=source,
                           **{name: run.get(state, MISSING) for name, run in runs.items()}))
    results.mkdir(exist_ok=True)
    write_csv(results / "cells.csv", cells)
    write_csv(results / "summary.csv", summaries)
    (results / "readings.js").write_text(
        "window.ledger = " + json.dumps(ledger, separators=(",", ":")) + ";\n", encoding="utf-8"
    )


if __name__ == "__main__":
    main()
