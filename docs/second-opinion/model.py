"""How much would you pay to check the advice? All amounts are in tokens."""

import argparse
from math import isclose


def check_range(name, number, low, high):
    if not low <= number <= high:
        raise ValueError(f"{name} must be between {low} and {high}")


def utility(x, weight=1.0, k=0.25):
    """The old plan paid 10 with probability weight and otherwise offered a fair draw."""
    check_range("weight", weight, 0, 1)
    if not 0 <= k < 1:
        raise ValueError("k must be in [0, 1)")
    distance = weight * abs(x - 10) + (1 - weight) * (abs(x) + abs(x - 20)) / 2
    return x - k * distance


def value(p, b=1.0, weight=1.0, k=0.25):
    """Gross value of a second signal with symmetric accuracy b given posterior p.

    The signal is independent of the first one conditional on the contents.
    A fee from a separate, linear account can be subtracted from this result.
    """
    check_range("p", p, 0, 1)
    check_range("b", b, 0.5, 1)
    empty, safe, full = (utility(x, weight, k) for x in (0, 10, 20))

    def best(high, low):
        # Joint state and signal probabilities avoid division by zero for rare signals.
        return max((high + low) * safe, high * full + low * empty)

    before = best(p, 1 - p)
    after = best(p * b, (1 - p) * (1 - b)) + best(p * (1 - b), (1 - p) * b)
    return 0.0 if isclose(after, before, abs_tol=1e-12, rel_tol=0) else after - before


def perfect_fee_from_prize(p, weight=1.0, k=0.25):
    """For a perfect check only, deduct the fee from the final prize before scoring it."""
    check_range("p", p, 0, 1)
    u0, u10, u20 = (utility(x, weight, k) for x in (0, 10, 20))
    before = max(u10, p * u20 + (1 - p) * u0)
    # After seeing the contents one picks 20 if full, 10 if empty.
    # Monotonicity puts the break-even fee in [0, 10].
    lo, hi = 0.0, 10.0
    for _ in range(60):
        f = (lo + hi) / 2
        after = p * utility(20 - f, weight, k) + (1 - p) * utility(10 - f, weight, k)
        if after > before:
            lo = f
        else:
            hi = f
    return (lo + hi) / 2


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--accuracy", type=float, default=0.8, help="first reader's accuracy")
    parser.add_argument("--second", type=float, help="optional second reader's accuracy")
    args = parser.parse_args()
    a = args.accuracy
    check_range("accuracy", a, 0.5, 1)
    b = a if args.second is None else args.second
    check_range("second", b, 0.5, 1)
    print(f"First reader {a:.1%}   Second reader {b:.1%}")
    print("Old plan        Check                    Envelope      Take 10       Mean")
    for weight, plan in [(1, "Certain 10"), (0, "Fair draw")]:
        checks = [
            ("Perfect", lambda p: value(p, 1, weight)),
            ("Second reader", lambda p: value(p, b, weight)),
            ("Perfect, fee in prize", lambda p: perfect_fee_from_prize(p, weight)),
        ]
        for label, check in checks:
            good, bad = check(a), check(1 - a)
            print(f"{plan:<16}{label:<23}{good:10.4f}{bad:13.4f}{(good+bad)/2:11.4f}")


if __name__ == "__main__":
    main()
