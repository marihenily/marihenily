"""A synthetic check of a one-off price experiment.

Run from this directory with Python 3.9 or later.

    python3 demand.py --demo
    python3 demand.py --demo --seed 73 --csv > panel.csv
    python3 demand.py panel.csv

Each simulated person receives one randomly assigned offer to conceal their
first choice. They accept if their reservation value W is at least the price.
A negative W allows someone to prefer disclosure even at a zero fee. The
uniform distribution is a test fixture with a known answer, independent of
the website, human decisions and model behaviour.

For a stable threshold choice, the area under population demand up to 150
cents equals E[min(max(W, 0), 150)]. This target discards negative values
and caps high ones. Exact demand at seven prices would bound that integral
by right and left sums. A fitted curve only gives a descriptive analogue of
those bounds. Pointwise Wilson intervals do not cover the whole curve jointly.

The CSV reader reproduces the full simulated trial from its seed. It refuses
any file that differs from a generated panel, apart from row order.
"""
import argparse
import csv
import math
import random
import sys
from pathlib import Path
from statistics import NormalDist
from typing import NamedTuple, TextIO

PRICES = (0, 10, 25, 50, 75, 100, 150)
N = 1400
SOURCE = "synthetic-v1"
DEFAULT_SEED = 73
HEADER = ("source", "seed", "synthetic_id", "price_cents", "hide")


class Offer(NamedTuple):
    person: str
    cents: int
    hide: int


def simulate(seed: int) -> list[Offer]:
    """Draw prices independently of reservation values, in cents."""
    if not 0 <= seed < 2**32:
        raise ValueError("Use a seed between 0 and 4294967295.")
    rng = random.Random(seed)
    offers = []
    for i in range(1, N + 1):
        cents = rng.choice(PRICES)
        value = 200 * rng.random() - 25
        offers.append(Offer(f"sim-{i:04d}", cents, int(value >= cents)))
    return offers


def write_panel(stream: TextIO, seed: int) -> None:
    offers = simulate(seed)
    writer = csv.writer(stream, lineterminator="\n")
    writer.writerow(HEADER)
    writer.writerows((SOURCE, seed, *offer) for offer in offers)


def read_panel(stream: TextIO) -> tuple[int, list[Offer]]:
    """Accept only a complete reproduction of a single generated panel."""
    rows = csv.reader(stream, strict=True)
    if tuple(next(rows, ())) != HEADER:
        raise ValueError("Expected a synthetic panel exported by demand.py.")
    expected = {}
    seen = set()
    for i, row in enumerate(rows):
        if len(row) != len(HEADER) or row[0] != SOURCE:
            raise ValueError("Only synthetic-v1 rows are accepted.")
        _, tag, person, cents, hide = row
        if i == 0:
            if len(tag) > 10 or not tag.isascii() or not tag.isdecimal():
                raise ValueError("Invalid simulation seed.")
            seed = int(tag)
            offers = simulate(seed)
            expected = {o.person: (str(o.cents), str(o.hide)) for o in offers}
        if tag != str(seed):
            raise ValueError("All offers must come from the same seed.")
        if person in seen:
            raise ValueError("Duplicate synthetic ID.")
        if expected.get(person) != (cents, hide):
            raise ValueError("An offer differs from the original simulation.")
        seen.add(person)
    if len(seen) != N:
        raise ValueError(f"Expected all {N} synthetic offers.")
    return seed, offers


def wilson(accepted: int, n: int) -> tuple[float, float]:
    """Pointwise 95% Wilson score interval for one binomial proportion."""
    if not 0 <= accepted <= n or n == 0:
        raise ValueError("Invalid accepted or total count.")
    z = NormalDist().inv_cdf(0.975)
    centre = (accepted + z**2 / 2) / (n + z**2)
    radius = z * math.sqrt(accepted * (1 - accepted / n) + z**2 / 4) / (n + z**2)
    return (0.0 if accepted == 0 else centre - radius,
            1.0 if accepted == n else centre + radius)


def decreasing(counts: list[tuple[int, int]]) -> list[float]:
    """Fit decreasing demand by pooling adjacent violations in price order."""
    blocks = []
    for yes, n in counts:
        if n <= 0 or not 0 <= yes <= n:
            raise ValueError("Each price needs valid offers.")
        blocks.append((yes, n, 1))
        while len(blocks) >= 2:
            a, m, left_width = blocks[-2]
            b, k, right_width = blocks[-1]
            if a * k >= b * m:
                break
            blocks[-2:] = [(a + b, m + k, left_width + right_width)]
    return [yes / n for yes, n, width in blocks for _ in range(width)]


def area_limits(demand: list[float]) -> tuple[float, float]:
    """Return right and left sums in cents for the fixed, uneven price grid."""
    if len(demand) != len(PRICES) or not all(0 <= p <= 1 for p in demand):
        raise ValueError("Expected one probability per price.")
    if any(a < b for a, b in zip(demand, demand[1:])):
        raise ValueError("Demand must be non-increasing.")
    widths = [b - a for a, b in zip(PRICES, PRICES[1:])]
    lower = math.fsum(w * d for w, d in zip(widths, demand[1:]))
    upper = math.fsum(w * d for w, d in zip(widths, demand))
    return lower, upper


def counts_by_price(offers: list[Offer]) -> list[tuple[int, int]]:
    """Return pairs of accepted and assigned offers in increasing price order."""
    return [(sum(row.hide for row in offers if row.cents == p),
             sum(row.cents == p for row in offers)) for p in PRICES]


def report(seed: int, offers: list[Offer]) -> None:
    counts = counts_by_price(offers)
    fit = decreasing(counts)
    print(f"Synthetic exercise · seed {seed} · {len(offers)} independent offers")
    print("Price    Hide / offers   Take-up   Pointwise 95% Wilson    Monotone fit")
    for price, (yes, n), rate in zip(PRICES, counts, fit):
        lo, hi = wilson(yes, n)
        print(f"€{price/100:.2f}     {yes:3d} / {n:3d}        {yes/n:6.1%}"
              f"      [{lo:6.1%}, {hi:6.1%}]         {rate:6.1%}")
    lower, upper = area_limits(fit)
    print("\nMean willingness to pay, clipped to €0–€1.50")
    print(f"Fitted area limits    {lower:.2f}–{upper:.2f} cents")
    print("Simulation target     75 cents")
    print("The limits describe interpolation only. Sampling noise can move both limits")
    print("past the target. No participant responses or AI outputs were used.")


def main() -> None:
    parser = argparse.ArgumentParser(description="Reproduce a synthetic price experiment.")
    group = parser.add_mutually_exclusive_group(required=True)
    group.add_argument("--demo", action="store_true", help="Generate one synthetic trial.")
    group.add_argument("panel", nargs="?", type=Path, help="Verify and analyse an exported CSV.")
    parser.add_argument("--seed", type=int, help="Simulation seed for --demo (default 73).")
    parser.add_argument("--csv", action="store_true", help="Write simulated offers to stdout.")
    args = parser.parse_args()
    if not args.demo and (args.csv or args.seed is not None):
        parser.error("--seed and --csv require --demo.")
    try:
        if args.demo:
            seed = DEFAULT_SEED if args.seed is None else args.seed
            if args.csv:
                write_panel(sys.stdout, seed)
                return
            offers = simulate(seed)
        else:
            with args.panel.open(encoding="utf-8", newline="") as stream:
                seed, offers = read_panel(stream)
        report(seed, offers)
    except (ValueError, OSError, csv.Error) as error:
        parser.error(str(error))


if __name__ == "__main__":
    main()
