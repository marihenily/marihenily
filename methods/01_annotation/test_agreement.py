"""Run in this directory with python3 -B -m unittest -v."""

import io
import json
import unittest
from pathlib import Path

from agreement import Table, audit, measures, pool, quantile, read_tables

HERE = Path(__file__).parent
HEADER = "source,item,reader_a,reader_b\n"


class AgreementTests(unittest.TestCase):
    def test_synthetic_counts_and_estimates(self):
        with (HERE / "example.csv").open(encoding="utf-8") as f:
            sources = read_tables(f)
        self.assertEqual(len(sources), 40)
        table = pool(sources.values())
        self.assertEqual(table, Table(4, 20, 4, 452))
        values = measures(table)
        self.assertAlmostEqual(values["agreement"], 0.95)
        self.assertAlmostEqual(values["positive_agreement"], 0.25)
        self.assertAlmostEqual(values["negative_agreement"], 113 / 116)
        self.assertAlmostEqual(values["cohen_kappa"], 3 / 13)
        self.assertAlmostEqual(values["a_minus_b_yes_rate"], 1 / 30)

    def test_swapping_readers_reverses_asymmetry(self):
        x, y = measures(Table(1, 6, 3, 5)), measures(Table(1, 3, 6, 5))
        for key in ["agreement", "positive_agreement", "negative_agreement", "cohen_kappa"]:
            self.assertEqual(x[key], y[key])
        self.assertEqual(x["a_only_share"], y["b_only_share"])
        self.assertEqual(x["a_minus_b_yes_rate"], -y["a_minus_b_yes_rate"])

    def test_marginal_extremes(self):
        for cells, absent in [(Table(0, 0, 0, 5), "positive_agreement"),
                              (Table(5, 0, 0, 0), "negative_agreement")]:
            values = measures(cells)
            self.assertEqual(values["agreement"], 1)
            self.assertIsNone(values[absent])
            self.assertIsNone(values["cohen_kappa"])
        self.assertEqual(measures(Table(0, 3, 3, 0))["cohen_kappa"], -1)

    def test_resampling_preserves_whole_sources_and_weights_items(self):
        left = Table(0, 1, 0, 0)
        right = Table(0, 0, 0, 9)
        self.assertEqual(pool([left, left, right]), Table(0, 2, 0, 9))
        result = audit({"small": left, "large": right}, draws=200)
        agreement = result["metrics"]["agreement"]
        self.assertEqual(agreement["estimate"], 0.9)
        self.assertEqual(agreement["interval_95"], [0, 1])

    def test_rare_positive_draws_are_flagged(self):
        result = audit({"s1": Table(1, 0, 0, 0), "s2": Table(0, 0, 0, 1)}, draws=100)
        pos = result["metrics"]["positive_agreement"]
        self.assertEqual(pos["estimate"], 1)
        self.assertTrue(0 < pos["defined_draws"] < 100)
        self.assertIsNone(pos["interval_95"])

    def test_input_keys_and_labels(self):
        for data in ["", "s,,0,1\n", "s,a,0,1\ns,a,1,1\n", "s,a,,0\n", "s,a,2,1\n"]:
            with self.subTest(data=data), self.assertRaises(ValueError):
                read_tables(io.StringIO(HEADER + data))
        valid = read_tables(io.StringIO(HEADER + "b,i,0,1\na,i,1,0\n"))
        self.assertEqual(valid["b"], Table(0, 0, 1, 0))
        with self.assertRaises(ValueError):
            audit({"one": valid["b"]})

    def test_interpolated_percentile(self):
        self.assertAlmostEqual(quantile([1, 2, 3], 0.1), 1.2)

    def test_reproduce_checked_in_report(self):
        with (HERE / "example.csv").open(encoding="utf-8") as f:
            result = audit(read_tables(f))
        self.assertEqual(result, json.loads((HERE / "results.json").read_text()))


if __name__ == "__main__":
    unittest.main()
