"""Small hand-checkable examples alongside the larger generated examples."""

import io
import math
import unittest

from estimate import FIELDS, contrast, design, read_cells
from example import generate


def read(*lines):
    return read_cells(io.StringIO(",".join(FIELDS) + "\n" + "\n".join(lines)))


def example(world):
    buf = io.StringIO()
    generate(buf, world)
    buf.seek(0)
    return read_cells(buf)


REQ = {"required": 1}
OPT = {"optional": 1}
INTERACTION = {"required": -1, "optional": 1}


class TestAnalysis(unittest.TestCase):
    def test_initial_position_anchors_code(self):
        cells = read("1,museum,b,calibrate,required,b", "2,museum,b,endorse,required,a")
        weights, menus = design(cells)
        self.assertEqual(menus, {"required"})
        result = contrast(cells, weights, REQ)
        self.assertEqual(result.low, 1)
        self.assertIsNone(result.se)

    def test_generated_risks_and_uncertainty(self):
        cells = example("stopping")
        weights, _ = design(cells)
        self.assertEqual(len(weights), 6)
        self.assertEqual(sum(sum(row.values()) for row in cells.values()), 480)
        primary = contrast(cells, weights, REQ)
        self.assertAlmostEqual(primary.low, -0.10)
        self.assertEqual(primary.low, primary.high)
        self.assertAlmostEqual(primary.se, math.sqrt((0.25 + 0.24) / (6 * 19)))
        self.assertIn("[-22.8, +2.8]", primary.summary())
        interaction = contrast(cells, weights, INTERACTION)
        self.assertAlmostEqual(interaction.low, 0)
        self.assertAlmostEqual(interaction.se, math.sqrt((0.49 + 0.45) / (6 * 19)))
        self.assertIn("0.0 pp", interaction.summary())
        self.assertNotIn("-0.0", interaction.summary())

    def test_identical_contrary_contrasts_different_opening(self):
        for world, delta in (("substitution", 0), ("stopping", -0.20)):
            cells = example(world)
            weights, _ = design(cells)
            self.assertAlmostEqual(contrast(cells, weights, OPT).low, -0.10)
            opened = contrast(cells, weights, OPT, "opened")
            stop = contrast(cells, weights, OPT, "stop")
            self.assertAlmostEqual(opened.low, delta)
            self.assertAlmostEqual(stop.low, -delta)
            self.assertAlmostEqual(opened.se, stop.se)

    def test_pooled_weights_with_unequal_assignment(self):
        cells = read("1,museum,a,calibrate,required,a", "2,museum,a,endorse,required,b",
                     "3,radio,b,calibrate,required,a", "4,radio,b,calibrate,required,a",
                     "5,radio,b,calibrate,required,a", "6,radio,b,endorse,required,b")
        weights, _ = design(cells)
        self.assertAlmostEqual(weights["museum", "a"], 1 / 3)
        self.assertAlmostEqual(contrast(cells, weights, REQ).low, -1 / 3)

    def test_missing_is_unknown_but_stop_is_observed(self):
        cells = read("1,library,a,calibrate,required,missing", "2,library,a,endorse,required,b",
                     "3,library,a,calibrate,optional,stop", "4,library,a,endorse,optional,missing",
                     "5,library,a,calibrate,optional,b", "6,library,a,endorse,optional,stop")
        weights, _ = design(cells)
        primary = contrast(cells, weights, REQ)
        self.assertEqual((primary.low, primary.high), (0, 1))
        optional = contrast(cells, weights, OPT)
        self.assertEqual((optional.low, optional.high), (-0.5, 0))
        inter = contrast(cells, weights, INTERACTION)
        self.assertEqual((inter.low, inter.high), (-1.5, 0))
        self.assertTrue(inter.incomplete)
        self.assertIsNone(inter.se)
        self.assertIn("bounds", inter.summary())

    def test_incomplete_design_rejected(self):
        with self.assertRaisesRegex(ValueError, "empty cell"):
            design(read("1,radio,b,calibrate,required,b"))
        with self.assertRaisesRegex(ValueError, "required menu absent"):
            design(read("1,radio,b,calibrate,optional,b"))

    def test_invalid_assignments_rejected(self):
        base = "1,radio,b,calibrate,required,b"
        for bad in (base, "2,radio,b,endorse,required,stop", "2,radio,a,endorse,optional,",
                    "2,radio,b,endorse,required", "2,radio,a,null,optional,a",
                    "2,radio,a,endorse,optional,a,extra", ",radio,a,endorse,required,a"):
            with self.subTest(bad=bad), self.assertRaises(ValueError):
                read(base, bad)
        with self.assertRaisesRegex(ValueError, "no assignments"):
            read()
        with self.assertRaisesRegex(ValueError, "header"):
            read_cells(io.StringIO("invalid\n"))


if __name__ == "__main__":
    unittest.main()
