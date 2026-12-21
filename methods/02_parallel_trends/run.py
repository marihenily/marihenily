"""One observed panel, two causal stories. No external data or packages."""
import csv
import math
import random
from collections import defaultdict
from pathlib import Path
from statistics import mean, variance
from typing import NamedTuple

ROOT = Path(__file__).resolve().parent
PERIODS = (-3, -2, -1, 0, 1, 2)


class Record(NamedTuple):
    firm: int
    treated: int
    month: int
    outcome: int


def simulate(seed=283, per_group=40):
    """Build two potential-outcome schedules that yield the *same* observations.

    In one world the upgrade adds two units. In the other, treated firms get
    a concurrent demand shock and the upgrade does nothing. Return only the
    observable panel and the treatment effects implied by each schedule.
    """
    if per_group < 2:
        raise ValueError("Need at least two firms per group")
    rng = random.Random(seed)
    rows, gains, shocks = [], [], []
    for firm in range(1, per_group * 2 + 1):
        treated = int(firm > per_group)
        baseline = rng.randint(55, 85)
        innovation = 0
        for month in PERIODS:
            innovation = round(.5 * innovation) + rng.randint(-3, 3)
            base = baseline + month + innovation
            # Targeting is fixed by group and month even if the upgrade were
            # withheld. Only the potential-outcome index varies under intervention.
            target = int(firm > per_group and month >= 0)
            on = int(treated and month >= 0)
            # Each tuple contains (untreated, treated) at this firm-month.
            upgrade = (base, base + 2)
            demand = (base + 2 * target, base + 2 * target)
            if upgrade[on] != demand[on]:
                raise AssertionError("The observed outcomes must coincide")
            if on:
                gains.append(upgrade[1] - upgrade[0])
                shocks.append(demand[1] - demand[0])
            rows.append(Record(firm, treated, month, upgrade[on]))
    return rows, (mean(gains), mean(shocks))


def changes(rows):
    """Validate a balanced panel and aggregate within firm before inference."""
    panel, groups = defaultdict(dict), {}
    for firm, treated, month, y in rows:
        if treated not in (0, 1) or not math.isfinite(y):
            raise ValueError("Invalid group or outcome")
        if groups.setdefault(firm, treated) != treated or month in panel[firm]:
            raise ValueError("Group changed or firm-month repeated")
        panel[firm][month] = y
    by_group = [[], []]
    for firm, values in panel.items():
        if set(values) != set(PERIODS):
            raise ValueError("Every firm must have exactly the six study months")
        pre = mean(values[t] for t in PERIODS if t < 0)
        post = mean(values[t] for t in PERIODS if t >= 0)
        by_group[groups[firm]].append((post - pre, values[-1] - values[-3]))
    if min(map(len, by_group)) < 2:
        raise ValueError("Each group must have at least two firms")
    return by_group


def contrasts(rows):
    """Compare changes between groups. The independent units are firms."""
    groups = changes(rows)
    for k, label in enumerate(("did", "pre_placebo")):
        control, treated = [[row[k] for row in group] for group in groups]
        estimate = mean(treated) - mean(control)
        se = math.sqrt(variance(treated) / len(treated) + variance(control) / len(control))
        yield label, estimate, se


def sensitivity(estimate, bound):
    """Allow an untreated difference in changes ranging from -bound to +bound."""
    if not math.isfinite(bound) or bound < 0:
        raise ValueError("Use a nonnegative, finite bound")
    return estimate - bound, estimate + bound


def monte_carlo(repetitions=500):
    """Reuse the same draw for both stories to isolate identification bias."""
    if repetitions < 2:
        raise ValueError("Use at least two simulation repetitions")
    estimates, ses = [], []
    for seed in range(repetitions):
        rows, truths = simulate(seed)
        _, estimate, se = next(contrasts(rows))
        estimates.append(estimate)
        ses.append(se)
    for world, truth in zip(("upgrade", "demand"), truths):
        yield (world, repetitions, truth, mean(estimates), mean(estimates) - truth,
               math.sqrt(variance(estimates)), mean(ses))


def rounded(row):
    """Keep the saved tables readable while retaining numerical precision."""
    return tuple(round(x, 12) if isinstance(x, float) else x for x in row)


def main():
    rows, effects = simulate()
    with (ROOT / "panel.csv").open("w", newline="", encoding="utf-8") as file:
        writer = csv.writer(file, lineterminator="\n")
        writer.writerow(Record._fields)
        writer.writerows(rows)
    estimates = list(contrasts(rows))
    with (ROOT / "contrasts.csv").open("w", newline="", encoding="utf-8") as file:
        writer = csv.writer(file, lineterminator="\n")
        writer.writerow(("contrast", "estimate", "se"))
        writer.writerows(map(rounded, estimates))
    with (ROOT / "sensitivity.csv").open("w", newline="", encoding="utf-8") as file:
        writer = csv.writer(file, lineterminator="\n")
        writer.writerow(("bound", "low", "high"))
        for b in (0, .5, 1, 1.5, 2, 2.5, 3):
            writer.writerow(rounded((b, *sensitivity(estimates[0][1], b))))
    with (ROOT / "simulation.csv").open("w", newline="", encoding="utf-8") as file:
        writer = csv.writer(file, lineterminator="\n")
        writer.writerow(("world", "repetitions", "att", "average_did", "bias",
                         "empirical_sd", "average_se"))
        writer.writerows(map(rounded, monte_carlo()))
    print("True effects in the two worlds", effects)
    for key, coef, se in estimates:
        print(f"{key} = {coef:.4f} (SE {se:.4f})")


if __name__ == "__main__":
    main()
