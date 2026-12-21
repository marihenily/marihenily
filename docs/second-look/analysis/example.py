"""Write invented assignments with exact, deliberately chosen margins."""

import argparse
import csv
import itertools
import sys

from estimate import FIELDS, MENUS, REPLIES


def generate(stream, world="stopping"):
    out = csv.writer(stream, lineterminator="\n")
    out.writerow(FIELDS)
    # Counts of contrary briefs, same-side briefs and explicit stops per 20.
    profiles = {
        ("required", "calibrate"): (10, 10, 0),
        ("required", "endorse"): (8, 12, 0),
        ("optional", "calibrate"): (8, 8, 4),
        ("optional", "endorse"): {"stopping": (6, 6, 8),
                                  "substitution": (6, 10, 4)}[world],
    }
    ids = itertools.count(1)
    for case, initial, menu, reply in itertools.product(
            ("library", "museum", "radio"), ("a", "b"), MENUS, REPLIES):
        opposite = "b" if initial == "a" else "a"
        actions = (opposite, initial, "stop")
        for action, count in zip(actions, profiles[menu, reply]):
            for _ in range(count):
                out.writerow([f"synthetic-{next(ids):03}", case, initial, reply, menu, action])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("world", choices=("stopping", "substitution"), nargs="?", default="stopping")
    generate(sys.stdout, parser.parse_args().world)
