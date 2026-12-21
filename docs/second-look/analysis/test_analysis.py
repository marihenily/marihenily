"""Small hand-checkable examples alongside the larger generated examples."""

import contextlib
import io
import itertools
import math
import unittest

from estimate import FIELDS, among_openers, contrast, design, read_cells, report
from example import generate


def read(*lines):
    return read_cells(io.StringIO(",".join(FIELDS) + "\n" + "\n".join(lines)))


def example(world=None, **options):
    buf = io.StringIO()
    generate(buf, world, **options)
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
        self.assertEqual(sum(sum(row.values()) for row in cells.values()), 2400)
        primary = contrast(cells, weights, REQ)
        self.assertAlmostEqual(primary.low, -0.10)
        self.assertEqual(primary.low, primary.high)
        self.assertAlmostEqual(primary.se, math.sqrt((0.25 + 0.24) / (6 * 99)))
        self.assertIn("[-15.6, -4.4]", primary.summary())
        interaction = contrast(cells, weights, INTERACTION)
        self.assertAlmostEqual(interaction.low, 0)
        self.assertAlmostEqual(interaction.se, math.sqrt((0.49 + 0.45) / (6 * 99)))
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

    def test_every_slider_setting(self):
        for stops in range(71):
            with self.subTest(stops=stops):
                cells = example(stops=stops)
                weights, _ = design(cells)
                self.assertEqual(len(weights), 6)
                for s in weights:
                    counts = cells[s, "optional", "endorse"]
                    self.assertEqual(sum(counts.values()), 100)
                    self.assertEqual(counts["contrary"], 30)
                    self.assertEqual(counts["same"], 70 - stops)
                    self.assertEqual(counts["stop"], stops)
                self.assertAlmostEqual(contrast(cells, weights, OPT).low, -0.10)
                self.assertAlmostEqual(contrast(cells, weights, OPT, "opened").low,
                                       (20 - stops) / 100)
                self.assertAlmostEqual(contrast(cells, weights, INTERACTION).low, 0)
        for name, count in (("substitution", 20), ("stopping", 40), ("reversal", 50)):
            self.assertEqual(example(name), example(stops=count))
        self.assertEqual(example(), example("stopping"))
        self.assertEqual(among_openers({"contrary": 30, "same": 66}), "30/96 (31.3%)")

    def test_reversal_output(self):
        buf, result = io.StringIO(), io.StringIO()
        generate(buf, "reversal")
        buf.seek(0)
        with contextlib.redirect_stdout(result):
            report(buf)
        output = result.getvalue()
        self.assertIn("240/480 (50.0%)", output)
        self.assertIn("180/300 (60.0%)", output)
        self.assertIn("descriptive only", output)
        self.assertRegex(output, r"Optional, contrary\s+-10\.0 pp")

    def test_nonzero_interaction(self):
        # Required 0.5 - 1.0 = -0.5. Optional 0.5 - 0 = +0.5.
        cells = read("1,museum,a,calibrate,required,b", "2,museum,a,endorse,required,b",
                     "3,museum,a,calibrate,required,b", "4,museum,a,endorse,required,a",
                     "5,museum,a,calibrate,optional,a", "6,museum,a,endorse,optional,b",
                     "7,museum,a,calibrate,optional,stop", "8,museum,a,endorse,optional,stop")
        weights, _ = design(cells)
        result = contrast(cells, weights, INTERACTION)
        self.assertEqual(result.low, 1)
        self.assertEqual(result.high, 1)
        self.assertAlmostEqual(result.se, math.sqrt(0.5))

    def test_invalid_examples_and_contrasts(self):
        for n in (-1, 71, 2.5, True, "20"):
            with self.subTest(n=n), self.assertRaises(ValueError):
                example(stops=n)
        with self.assertRaises(ValueError):
            example("substitution", stops=20)
        with self.assertRaises(ValueError):
            example("bogus")
        cells = example()
        weights, _ = design(cells)
        for menu, outcome in ((REQ, "stop"), (INTERACTION, "opened"), (OPT, "other"),
                              ({"bogus": 1}, "same"), ({}, "same")):
            with self.subTest(menu=menu, outcome=outcome), self.assertRaises(ValueError):
                contrast(cells, weights, menu, outcome)

    def test_no_observed_openings(self):
        data = ",".join(FIELDS) + "\n" + "\n".join((
            "1,radio,b,calibrate,required,b", "2,radio,b,endorse,required,b",
            "3,radio,b,calibrate,optional,stop", "4,radio,b,endorse,optional,missing"))
        result = io.StringIO()
        with contextlib.redirect_stdout(result):
            report(io.StringIO(data))
        self.assertEqual(result.getvalue().count("undefined (no observed openings)"), 2)
        self.assertIn("missing-data bounds", result.getvalue())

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

    def test_all_singleton_bounds_by_enumeration(self):
        # Cell order is required then optional, calibrated then endorsed.
        cellspec = tuple(itertools.product(("required", "optional"), ("calibrate", "endorse")))
        choices = [("a", "b"), ("a", "b"), ("a", "b", "stop"), ("a", "b", "stop")]
        events = {"contrary": ("a",), "same": ("b",), "opened": ("a", "b"), "stop": ("stop",)}
        targets = [(REQ, "contrary"), (INTERACTION, "contrary")] + [(OPT, e) for e in events]
        for actions in itertools.product(*(c + ("missing",) for c in choices)):
            cells = read(*(f"{i},radio,b,{r},{m},{actions[i]}"
                           for i, (m, r) in enumerate(cellspec)))
            weights, _ = design(cells)
            replacements = [cs if a == "missing" else (a,) for a, cs in zip(actions, choices)]
            for menus, event in targets:
                possible = []
                for completion in itertools.product(*replacements):
                    rc, re, oc, oe = [action in events[event] for action in completion]
                    possible.append(menus.get("required", 0) * (re - rc)
                                    + menus.get("optional", 0) * (oe - oc))
                result = contrast(cells, weights, menus, event)
                self.assertEqual((result.low, result.high), (min(possible), max(possible)))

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
