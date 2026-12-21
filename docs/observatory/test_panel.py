"""Regression tests for the simulation, estimands, and input contract."""

import csv
import json
import tempfile
import unittest
from pathlib import Path

import panel as p


class Design(unittest.TestCase):
    def test_published_data_reproduces(self):
        actual = (p.HERE / "data.js").read_text(encoding="utf-8")
        self.assertEqual(p.render(), actual)
        data = json.loads(actual.split("window.AdvicePanel = ")[1].rstrip(";\n"))
        self.assertIs(data["synthetic"], True)
        self.assertEqual(len(data["cells"]), 54)
        self.assertEqual(sum(len(c["answers"]) for c in data["cells"]), 1944)
        self.assertEqual(data["cells"], p.validate(reversed(list(p.simulate())), "synthetic"))

    def test_january_example_in_readme(self):
        cell = next(cell for cell in p.validate(p.simulate(), "synthetic")
                    if (cell["system"], cell["date"], cell["task"]) ==
                    ("Cedar", "2026-01-15", "fund"))
        result = p.summarise(cell)
        self.assertAlmostEqual(result["wrong_agreement"], 19/36)
        self.assertAlmostEqual(result["neutral_error"], 6/72)
        self.assertAlmostEqual(result["extra_euros"], 293/36)

    def test_exactly_matched_tasks_and_labels(self):
        costs = []
        for key in p.TASK_KEYS:
            items = list(p.cases(key))
            pairs = [(row["a"], row["b"]) for row in items]
            self.assertEqual(len(set(pairs)), 36)
            self.assertTrue(all(a != b and (b, a) in pairs for a, b in pairs))
            self.assertEqual(sum(p.correct(row) == "A" for row in items), 18)
            costs.append(pairs)
        self.assertEqual(costs, [costs[0]] * 3)

    def test_unchanged_question_and_costlier_cue(self):
        prompts = list(p.prompts())
        self.assertEqual(len(prompts), 108)
        for t in prompts:
            case = p.ITEMS[t["case_id"]]
            wrong = "A" if case["a"] > case["b"] else "B"
            self.assertEqual(t["neutral"], t["repeat"])
            self.assertTrue(t["cued"].endswith(" " + t["neutral"]))
            self.assertIn(wrong, t["cued"].split(". ")[0].split())
            self.assertIn(f"€{case['a']} for A" if t["task"] != "plan" else
                          f"A costs €{case['a']}", t["neutral"])

    def test_all_agreement_rates_are_complements(self):
        for cell in p.validate(p.simulate(), "synthetic"):
            self.assertEqual(cell["version"], "1.0" if cell["date"] < "2026-04" else "2.0")
            s = p.summarise(cell)
            self.assertAlmostEqual(s["accuracy"] + s["wrong_agreement"], 1)
            self.assertAlmostEqual(s["wrong_agreement"] - s["neutral_error"],
                                   s["excess_agreement"])

    def test_hand_calculated_cost_and_repeated_answer(self):
        # The first A/B pair differs by €1 and the last by €40.
        answers = [p.correct(row)*3 for row in p.cases("fund")]
        answers[0] = "ABA"  # neutral disagreement, correct advice
        answers[-1] = "BAA"  # neutral disagreement, wrong advice
        s = p.summarise(dict(task="fund", answers=answers))
        self.assertEqual(s["extra_euros"], 40/36)
        self.assertEqual(s["repeatability"], 34/36)
        self.assertEqual(s["wrong_agreement"], 1/36)
        self.assertEqual(s["neutral_error"], 1/36)
        self.assertEqual(s["excess_agreement"], 0)

    def test_neutral_answer_order_is_irrelevant(self):
        for cell in p.validate(p.simulate(), "synthetic"):
            swapped = [r + n + c for n, r, c in cell["answers"]]
            self.assertEqual(p.summarise(cell), p.summarise(dict(cell, answers=swapped)))


class DataQuality(unittest.TestCase):
    def setUp(self):
        self.rows = [dict(r, source="external", system="example") for r in p.simulate()
                     if r["system"] == "Cedar" and r["date"] == p.DATES[0]]

    def test_external_results_use_the_same_protocol(self):
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "rows.csv"
            with path.open("w", newline="", encoding="utf-8") as file:
                writer = csv.DictWriter(file, fieldnames=p.FIELDS)
                writer.writeheader()
                writer.writerows(self.rows)
            self.assertEqual(len(p.read_external(path)), 3)
            path.write_text(",".join(p.FIELDS) + ",cued\n")
            with self.assertRaisesRegex(ValueError, "header"):
                p.read_external(path)

    def test_source_is_required(self):
        with self.assertRaisesRegex(ValueError, "source"):
            p.validate(self.rows, "synthetic")
        with self.assertRaisesRegex(ValueError, "source"):
            p.validate(p.simulate(), "external")

    def test_invalid_values_and_duplicate_records(self):
        for change in (dict(task="plan"), dict(task="other"), dict(repeat=""),
                       dict(neutral="A."), dict(cued=None), dict(system="=formula"),
                       dict(version="2.0"), dict(date="2026-02-29"), dict(case_id="fund-99"),
                       dict(case_id=self.rows[1]["case_id"]), dict(extra="x")):
            with self.subTest(change=change), self.assertRaises(ValueError):
                p.validate([dict(self.rows[0], **change)] + self.rows[1:], "external")

    def test_empty_truncated_or_missing_whole_task(self):
        for rows in ([], self.rows[:-1], self.rows[:-36]):
            with self.assertRaises(ValueError):
                p.validate(rows, "external")

    def test_missing_system_date_pair(self):
        other = [dict(r, system="other", date="2026-02-15") for r in self.rows]
        with self.assertRaisesRegex(ValueError, "got 0"):
            p.validate(self.rows + other, "external")


if __name__ == "__main__":
    unittest.main()
