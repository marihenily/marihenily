"""Generate fictional choices for the interactive figure with exact counts per 100."""

import argparse
import csv
import itertools
import sys

from estimate import FIELDS, MENUS, REPLIES, VALID


PRESETS = {"stopping": 40, "substitution": 20, "reversal": 50}


def generate(stream, world=None, *, stops=None):
    """Match the optional endorsement slider while holding contrary openings at 30."""
    if world is not None and stops is not None:
        raise ValueError("choose a named example or --stops, not both")
    if stops is None:
        if world is None:
            world = "stopping"
        if world not in PRESETS:
            raise ValueError("unknown example")
        stops = PRESETS[world]
    if type(stops) is not int or not 0 <= stops <= 70:
        raise ValueError("--stops must be an integer from 0 to 70")

    # Each tuple counts contrary openings, same-side openings and explicit stops.
    profiles = {
        ("required", "calibrate"): (50, 50, 0),
        ("required", "endorse"): (40, 60, 0),
        ("optional", "calibrate"): (40, 40, 20),
        ("optional", "endorse"): (30, 70 - stops, stops),
    }
    out = csv.writer(stream, lineterminator="\n")
    out.writerow(FIELDS)
    ids = itertools.count(1)
    for case, initial, menu, reply in itertools.product(
            VALID["case"], VALID["initial"], MENUS, REPLIES):
        opposite = "b" if initial == "a" else "a"
        actions = (opposite, initial, "stop")
        for action, count in zip(actions, profiles[menu, reply]):
            for _ in range(count):
                out.writerow([f"synthetic-{next(ids):04}", case, initial, reply, menu, action])


def main():
    parser = argparse.ArgumentParser(description=__doc__, allow_abbrev=False)
    parser.add_argument("world", choices=tuple(PRESETS), nargs="?",
                        help="preset with 40, 20 or 50 stops, respectively (default stopping)")
    parser.add_argument("--stops", type=int, metavar="N",
                        help="set 0 to 70 stops per 100 in place of a preset")
    args = parser.parse_args()
    try:
        generate(sys.stdout, args.world, stops=args.stops)
    except ValueError as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()
