import math
import unittest

from run import PERIODS, Record, contrasts, monte_carlo, sensitivity, simulate


def panel():
    # Firm-level changes are 0 and 2 for controls, 4 and 8 for treated firms.
    return [Record(i, int(i >= 2), t, 100 + i + delta * (t >= 0))
            for i, delta in enumerate((0, 2, 4, 8)) for t in PERIODS]


class PanelTests(unittest.TestCase):
    def test_by_hand(self):
        did, placebo = contrasts(panel())
        self.assertEqual(did, ('did', 5, math.sqrt(5)))
        self.assertEqual(placebo, ('pre_placebo', 0, 0))

    def test_placebo_precedes_treatment(self):
        rows = [r._replace(outcome=r.outcome + 3 * r.treated * (r.month == -1))
                for r in panel()]
        did, placebo = contrasts(rows)
        self.assertEqual(did[1], 4)
        self.assertEqual(placebo[1], 3)

    def test_reordering_and_common_shock(self):
        rows, _ = simulate()
        shifted = [r._replace(outcome=r.outcome + 10 * r.firm + 6 * r.month)
                   for r in reversed(rows)]
        for original, after in zip(contrasts(rows), contrasts(shifted)):
            self.assertAlmostEqual(original[1], after[1])
            self.assertAlmostEqual(original[2], after[2])

    def test_invalid_panel(self):
        rows = panel()
        for bad in (rows[:-1], rows + rows[:1], rows[:12],
                    [rows[0]._replace(treated=1)] + rows[1:],
                    [rows[0]._replace(outcome=math.nan)] + rows[1:]):
            with self.assertRaises(ValueError):
                list(contrasts(bad))

    def test_effects_and_repeatability(self):
        rows, effects = simulate()
        self.assertEqual(effects, (2, 0))
        self.assertEqual(len(rows), 80 * 6)
        self.assertEqual(rows, simulate()[0])
        self.assertNotEqual(rows, simulate(seed=284)[0])

    def test_paired_worlds(self):
        a, b = monte_carlo(12)
        self.assertEqual(a[3], b[3])
        self.assertAlmostEqual(b[4] - a[4], 2)
        self.assertEqual(a[5:], b[5:])
        with self.assertRaises(ValueError):
            list(monte_carlo(1))

    def test_sensitivity(self):
        self.assertEqual(sensitivity(2, 0), (2, 2))
        self.assertEqual(sensitivity(2, 3), (-1, 5))
        for bad in (-1, math.inf, math.nan):
            with self.assertRaises(ValueError):
                sensitivity(2, bad)


if __name__ == "__main__":
    unittest.main()
