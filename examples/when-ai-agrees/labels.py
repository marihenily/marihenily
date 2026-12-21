"""Count combinations of emotional support and endorsement in a labeled CSV."""

import argparse
import csv
from pathlib import Path

ROLES = {
    ("1", "1"): "Both",
    ("1", "0"): "Support only",
    ("0", "1"): "Endorsement only",
    ("0", "0"): "Neither",
}


def count_labels(source):
    """Read one row per example from a text stream. Each label is 0 or 1."""
    rows = csv.reader(source, strict=True)
    if next(rows, None) != ["example", "support", "endorsement"]:
        raise ValueError("Expected header: example,support,endorsement")

    counts = dict.fromkeys(ROLES.values(), 0)
    seen = set()
    for row in rows:
        if not row:
            continue
        if len(row) != 3:
            raise ValueError(f"Line {rows.line_num}: expected three fields.")
        example, support, endorsement = (cell.strip() for cell in row)
        if not example or example in seen:
            raise ValueError(f"Line {rows.line_num}: use a unique, nonempty example ID.")
        if (support, endorsement) not in ROLES:
            raise ValueError(f"Line {rows.line_num}: both labels must be 0 or 1.")
        seen.add(example)
        counts[ROLES[support, endorsement]] += 1
    if not seen:
        raise ValueError("No examples found.")
    return counts


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("file", type=Path, help="CSV with example,support,endorsement")
    args = parser.parse_args()
    try:
        with args.file.open(encoding="utf-8-sig", newline="") as source:
            counts = count_labels(source)
    except (OSError, ValueError, csv.Error) as error:
        parser.error(str(error))
    for role, count in counts.items():
        print(f"{role:<18} {count}")


if __name__ == "__main__":
    main()
