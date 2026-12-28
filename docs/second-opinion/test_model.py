"""Run with python -m unittest -v in this directory."""

import unittest
from itertools import product

from model import perfect_fee_from_prize, utility, value


class CheckingAdvice(unittest.TestCase):
    def test_examples(self):
        for weight, expected in [(1, (2.5, 1.5, 0.8, 0)), (0, (2, 2, 0, 0))]:
            results = [value(p, b, weight) for b in (1, 0.8) for p in (0.8, 0.2)]
            for actual, answer in zip(results, expected):
                self.assertAlmostEqual(actual, answer)

    def test_perfect_information_and_average(self):
        for a, w, k in product([i / 100 for i in range(50, 101)], (0, 0.4, 1), (0, 0.25, 0.7)):
            lower, upper = 10 * (1 + k*w), 10 * (1 - k*w)
            for p in (a, 1-a):
                self.assertAlmostEqual(value(p, 1, w, k), min(p*upper, (1-p)*lower))
            mean = (value(a, 1, w, k) + value(1-a, 1, w, k)) / 2
            self.assertAlmostEqual(mean, min(upper / 2, 10*(1-a)))

    def test_noisy_check_as_reduction_in_expected_regret(self):
        for p, b, w in product([i/40 for i in range(41)], (0.5, 0.65, 0.8, 1), (0, 0.5, 1)):
            missed_gain, avoidable_loss = p * (10 - 2.5*w), (1-p) * (10 + 2.5*w)
            expected = max(0, b*(missed_gain + avoidable_loss) - max(missed_gain, avoidable_loss))
            self.assertAlmostEqual(value(p, b, w), expected)

    def test_gap_and_its_peak(self):
        for k, i in product((0, 0.1, 0.25, 0.5, 0.75), range(50, 101)):
            a = i / 100
            if a < (1 + k) / 2:
                continue
            gaps = []
            for j in range(50, 101):
                b = j / 100
                sure = (value(a, b, 1, k) + value(1-a, b, 1, k)) / 2
                fair = (value(a, b, 0, k) + value(1-a, b, 0, k)) / 2
                s = a*(1-b) + (1-a)*b
                self.assertAlmostEqual(sure-fair, 5*max(0, k*s-abs(a-b)))
                gaps.append(sure-fair)
            self.assertAlmostEqual(max(gaps), 10*k*a*(1-a))
            self.assertAlmostEqual(gaps[i-50], max(gaps))

    def test_weak_advice(self):
        self.assertAlmostEqual(value(0.55), 4.125)
        self.assertAlmostEqual(value(0.45), 3.375)
        self.assertAlmostEqual(value(0.55, weight=0), 4.5)

    def test_cost_paid_from_winnings(self):
        for p in (0.2, 0.8):
            f = perfect_fee_from_prize(p)
            self.assertAlmostEqual(f, value(p)/(1.25 - 0.5*p))
            self.assertAlmostEqual(perfect_fee_from_prize(p, 0), 2)
            self.assertAlmostEqual(perfect_fee_from_prize(p, k=0), value(p, k=0))

    def test_probability_limits(self):
        for p in (0, 0.35, 0.5, 0.9, 1):
            self.assertEqual(value(p, 0.5), 0)
            self.assertAlmostEqual(value(p, k=0), 10 * min(p, 1-p))
        for p in (0, 1):
            self.assertEqual(value(p, 1), 0)

    def test_invalid_inputs(self):
        for args in [(-0.2,), (1.2,), (0.3, 0.4), (0.6, 1.1), (0.5, 0.8, -1)]:
            with self.assertRaises(ValueError):
                value(*args)
        with self.assertRaises(ValueError):
            utility(10, k=1)


if __name__ == "__main__":
    unittest.main()
