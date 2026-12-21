"""Offline checks for the synthetic one-off offers."""
import io
import unittest

import demand as d


class PriceTrialTests(unittest.TestCase):
    def panel(self):
        stream = io.StringIO()
        d.write_panel(stream, d.DEFAULT_SEED)
        return stream.getvalue().splitlines()

    def test_seed_and_one_offer_per_person(self):
        offers = d.simulate(73)
        self.assertEqual(offers, d.simulate(73))
        self.assertNotEqual(offers, d.simulate(74))
        self.assertEqual(len(set(row.person for row in offers)), d.N)
        self.assertEqual(set(row.cents for row in offers), set(d.PRICES))
        counts = d.counts_by_price(offers)
        self.assertEqual(sum(n for _, n in counts), d.N)
        self.assertEqual(sum(y for y, _ in counts), sum(row.hide for row in offers))

    def test_round_trip_accepts_reordered_rows(self):
        header, *body = self.panel()
        stream = io.StringIO("\n".join([header] + body[::-1]))
        self.assertEqual(d.read_panel(stream), (d.DEFAULT_SEED, d.simulate(d.DEFAULT_SEED)))

    def test_rejects_empty_incomplete_duplicate_and_edited_panels(self):
        lines = self.panel()
        duplicate = [*lines[:-1], lines[1]]
        altered = [*lines[:-1], lines[-1][:-1] + str(1 - int(lines[-1][-1]))]
        for rows in ([], lines[:1], lines[:-1], duplicate, altered):
            with self.assertRaises(ValueError):
                d.read_panel(io.StringIO("\n".join(rows)))

    def test_rejects_mixed_seeds_and_other_sources(self):
        lines = self.panel()
        for bad in (lines[2].replace(",73,", ",74,"),
                    lines[2].replace(d.SOURCE, "participant"),
                    lines[2] + ",unexpected"):
            with self.assertRaises(ValueError):
                d.read_panel(io.StringIO("\n".join(lines[:2] + [bad] + lines[3:])))

    def test_wilson_endpoints_and_half(self):
        lo, hi = d.wilson(5, 10)
        self.assertAlmostEqual(lo, 0.236593, places=6)
        self.assertAlmostEqual(hi, 1 - lo)
        self.assertEqual(d.wilson(0, 12)[0], 0)
        self.assertEqual(d.wilson(12, 12)[1], 1)
        with self.assertRaises(ValueError):
            d.wilson(0, 0)

    def test_pooling_weights_are_counts_not_price_widths(self):
        counts = [(10, 10), (1, 2), (0, 1), (8, 8), (0, 3)]
        self.assertEqual(d.decreasing(counts), [1, 9/11, 9/11, 9/11, 0])
        with self.assertRaises(ValueError):
            d.decreasing([(1, 3), (0, 0)])

    def test_area_with_known_population_curve(self):
        truth = [(175 - price) / 200 for price in d.PRICES]
        lower, upper = d.area_limits(truth)
        self.assertAlmostEqual(lower, 63.25)
        self.assertAlmostEqual(upper, 86.75)
        # Trapezoids integrate this linear population demand exactly.
        self.assertAlmostEqual((lower + upper) / 2, 75)

    def test_area_handles_censoring_and_uneven_spacing(self):
        self.assertEqual(d.area_limits([1] * 7), (150, 150))
        self.assertEqual(d.area_limits([0] * 7), (0, 0))
        self.assertEqual(d.area_limits([1] * 6 + [0]), (100, 150))
        with self.assertRaises(ValueError):
            d.area_limits([0] * 6 + [1])


if __name__ == "__main__":
    unittest.main()
