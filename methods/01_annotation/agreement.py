"""Item-weighted binary agreement with paired, source-level resampling."""

import csv
from collections import defaultdict
from random import Random
from typing import Dict, Iterable, NamedTuple, Optional, Sequence, TextIO


class Table(NamedTuple):
    both_yes: int
    a_only: int
    b_only: int
    both_no: int


def read_tables(stream: TextIO) -> Dict[str, Table]:
    """Read one complete pair per item. Keep source IDs for resampling."""
    rows = csv.reader(stream, strict=True)
    if next(rows, []) != ["source", "item", "reader_a", "reader_b"]:
        raise ValueError("Expected source,item,reader_a,reader_b")

    counts = defaultdict(lambda: [0, 0, 0, 0])
    seen = set()
    index = {("1", "1"): 0, ("1", "0"): 1, ("0", "1"): 2, ("0", "0"): 3}
    for row in rows:
        if not row:
            continue
        if len(row) != 4:
            raise ValueError(f"Line {rows.line_num} needs four fields")
        source, item, a, b = map(str.strip, row)
        if not source or not item or (source, item) in seen:
            raise ValueError(f"Line {rows.line_num} has a missing or duplicate key")
        if (a, b) not in index:
            raise ValueError(f"Line {rows.line_num} needs two binary labels")
        seen.add((source, item))
        counts[source][index[a, b]] += 1
    if not counts:
        raise ValueError("No paired observations")
    return {key: Table(*counts[key]) for key in sorted(counts)}


def pool(tables: Iterable[Table]) -> Table:
    """Sum source tables, preserving multiplicity when a source is drawn twice."""
    return Table(*map(sum, zip(*tables)))


def measures(table: Table) -> Dict[str, Optional[float]]:
    """Symmetric agreement and signed differences in readers' use of 'yes'."""
    yes, a, b, no = table
    n = sum(table)
    if n <= 0 or min(table) < 0:
        raise ValueError("Cell counts must be nonnegative with positive total")

    def ratio(top, bottom):
        return top / bottom if bottom else None

    # Scale both terms by n² to detect degenerate marginals exactly.
    expected = (yes + a) * (yes + b) + (no + a) * (no + b)
    return {
        "agreement": (yes + no) / n,
        "positive_agreement": ratio(2 * yes, 2 * yes + a + b),
        "negative_agreement": ratio(2 * no, 2 * no + a + b),
        "cohen_kappa": ratio(n * (yes + no) - expected, n * n - expected),
        "a_only_share": a / n,
        "b_only_share": b / n,
        "a_minus_b_yes_rate": (a - b) / n,
    }


def quantile(ordered: Sequence[float], p: float) -> float:
    """Linear interpolation between adjacent order statistics."""
    position = (len(ordered) - 1) * p
    left = int(position)
    right = min(left + 1, len(ordered) - 1)
    return ordered[left] + (position - left) * (ordered[right] - ordered[left])


def audit(sources: Dict[str, Table], draws: int = 5000, seed: int = 731) -> dict:
    """Bootstrap entire sources, preserving both labels and all their items."""
    if len(sources) < 2 or draws < 2:
        raise ValueError("Need at least two sources and two bootstrap draws")
    blocks = [sources[key] for key in sorted(sources)]
    total = pool(blocks)
    point = measures(total)
    samples = {key: [] for key in point}
    rng = Random(seed)
    for _ in range(draws):
        replicate = pool(rng.choices(blocks, k=len(blocks)))
        for key, value in measures(replicate).items():
            if value is not None:
                samples[key].append(value)

    metrics = {}
    for key, estimate in point.items():
        values = sorted(samples[key])
        # Do not silently condition the interval on nondegenerate draws.
        interval = None
        if estimate is not None and len(values) == draws:
            interval = [quantile(values, p) for p in (0.025, 0.975)]
        metrics[key] = dict(estimate=estimate, interval_95=interval,
                            defined_draws=len(values))
    return dict(sources=len(blocks), items=sum(total), counts=total._asdict(),
                draws=draws, seed=seed, metrics=metrics)
