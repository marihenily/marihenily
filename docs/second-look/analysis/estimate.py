"""Estimate differences in briefing choices by assigned reply and menu. Python 3.9+."""

import argparse
import csv
import math
import sys
from collections import Counter, defaultdict
from dataclasses import dataclass
from typing import Optional

FIELDS = ("id", "case", "initial", "reply", "menu", "action")
REPLIES = ("calibrate", "endorse")
MENUS = ("required", "optional")
VALID = {
    "case": ("library", "museum", "radio"),
    "initial": ("a", "b"),
    "reply": REPLIES,
    "menu": MENUS,
    "action": ("a", "b", "stop", "missing"),
}


def read_cells(stream):
    """Count assignments by baseline stratum, randomised arm and event."""
    rows = csv.DictReader(stream, strict=True)
    if rows.fieldnames != list(FIELDS):
        raise ValueError(f"expected CSV header {','.join(FIELDS)}")
    cells = defaultdict(Counter)
    ids = set()
    for row in rows:
        def fail(reason):
            raise ValueError(f"line {rows.line_num} — {reason}")

        if None in row or None in row.values():
            fail("wrong column count")
        key = row["id"].strip()
        if not key or key in ids:
            fail("empty or duplicate id")
        ids.add(key)
        for field, categories in VALID.items():
            if row[field] not in categories:
                fail(f"invalid {field} {row[field]!r}")

        action, menu = row["action"], row["menu"]
        if action == "stop" and menu == "required":
            fail("no stop option in the required menu")
        event = action
        if action in ("a", "b"):
            event = "same" if action == row["initial"] else "contrary"
        stratum = (row["case"], row["initial"])
        cells[stratum, menu, row["reply"]][event] += 1
    if not ids:
        raise ValueError("no assignments")
    return dict(cells)


@dataclass(frozen=True)
class Result:
    low: float
    high: float
    se: Optional[float]
    incomplete: bool

    def summary(self):
        def pp(x):
            value = round(100 * x, 1)
            return f"{value:+.1f}" if value else "0.0"

        if self.incomplete:
            return f"missing-data bounds [{pp(self.low)}, {pp(self.high)}] pp"
        if self.se is None:
            return f"{pp(self.low)} pp   interval unavailable"
        margin = 1.96 * self.se
        return (f"{pp(self.low)} pp   95% interval "
                f"[{pp(self.low - margin)}, {pp(self.low + margin)}] pp")


def design(cells):
    """Pool pre-treatment counts once so all contrasts target the same people."""
    totals = Counter()
    menus = set()
    for (stratum, menu, _), events in cells.items():
        totals[stratum] += sum(events.values())
        menus.add(menu)
    if "required" not in menus:
        raise ValueError("required menu absent")
    for stratum in totals:
        for menu in sorted(menus):
            for reply in REPLIES:
                if (stratum, menu, reply) not in cells:
                    raise ValueError(f"empty cell for {stratum}, {menu}, {reply}")
    n = sum(totals.values())
    return {s: count / n for s, count in totals.items()}, menus


def contrast(cells, weights, menus, outcome="contrary"):
    """Endorse minus calibrate. Give required weight −1 for the interaction."""
    if outcome not in ("contrary", "same", "stop", "opened"):
        raise ValueError(f"unknown outcome {outcome}")
    if not menus or set(menus).difference(MENUS):
        raise ValueError("specify at least one valid menu")
    if "required" in menus and outcome in ("stop", "opened"):
        raise ValueError("stop and opened contrasts require the optional menu alone")
    lower, upper, variances = [], [], []
    incomplete = False
    estimable = True
    for s, weight in weights.items():
        for menu, sign in menus.items():
            for reply, direction in zip(REPLIES, (-1, 1)):
                events = cells[s, menu, reply]
                n, m = sum(events.values()), events["missing"]
                count = (events["contrary"] + events["same"]
                         if outcome == "opened" else events[outcome])
                p = count / n
                c = weight * direction * sign
                # A missing action may count as zero or one in this contrast.
                endpoints = (c * p, c * ((count + m) / n))
                lower.append(min(endpoints))
                upper.append(max(endpoints))
                incomplete |= m > 0
                if n < 2:
                    estimable = False
                else:
                    variances.append(c * c * p * (1 - p) / (n - 1))
    variance = math.fsum(variances)
    se = math.sqrt(variance) if estimable and variance > 0 and not incomplete else None
    return Result(math.fsum(lower), math.fsum(upper), se, incomplete)


def among_openers(counts):
    """Raw optional-menu proportion among known openers. No causal interpretation."""
    k = counts["contrary"]
    n = k + counts["same"]
    if not n:
        return "undefined (no observed openings)"
    # Round exact halves up, matching the slider at 30/96 = 31.25%.
    tenths = (2000 * k + n) // (2 * n)
    return f"{k}/{n} ({tenths // 10}.{tenths % 10}%)"


def report(stream):
    cells = read_cells(stream)
    weights, menus = design(cells)
    print("Briefing choices by assigned group")
    print("Illustrative analysis. Bundled examples are synthetic.")
    optional = {}
    print("Raw counts              n  contrary   same   stop  missing")
    for menu in MENUS:
        if menu in menus:
            for reply in REPLIES:
                counts = sum((v for (_, m, r), v in cells.items()
                              if (m, r) == (menu, reply)), Counter())
                if menu == "optional":
                    optional[reply] = counts
                print(f"{menu:9} {reply:10} {sum(counts.values()):4}"
                      f"{counts['contrary']:10}{counts['same']:7}"
                      f"{counts['stop']:7}{counts['missing']:9}")

    print("\nStandardised differences (endorse minus calibrate)")
    print("Primary, required       ", contrast(cells, weights, {"required": 1}).summary())
    if "optional" in menus:
        for event in ("contrary", "same", "stop", "opened"):
            result = contrast(cells, weights, {"optional": 1}, event)
            print(f"Optional, {event:14}", result.summary())
        interaction = contrast(cells, weights, {"optional": 1, "required": -1})
        print("Contrary, opt. − req.   ", interaction.summary())
    print("pp = percentage points. Intervals use a large-sample approximation.")
    if any(v["missing"] for v in cells.values()):
        print("Bounds show possible completions of missing choices. They exclude sampling uncertainty.")
    if optional:
        print()
        print("Optional menu. Contrary share among observed openers (descriptive only)")
        for reply, counts in optional.items():
            print(f"{reply:10} {among_openers(counts)}")
        print("These raw shares condition on a choice the reply could affect.")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("csv", nargs="?", help="CSV file, or omit to read standard input")
    args = parser.parse_args()
    try:
        if args.csv:
            with open(args.csv, encoding="utf-8-sig", newline="") as stream:
                report(stream)
        else:
            report(sys.stdin)
    except (OSError, ValueError, csv.Error) as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()
