"""Skip this optional check when only the standard library is available."""

import unittest
from importlib.util import find_spec
from unittest.mock import patch

import panel

AVAILABLE = find_spec("cuecontrast") is not None
if AVAILABLE:
    import cue_audit as audit


@unittest.skipUnless(AVAILABLE, "optional dependency cuecontrast==0.1.1")
class LibraryCheck(unittest.TestCase):
    def test_all_simulated_cells(self):
        cells = panel.validate(panel.simulate(), "synthetic")
        self.assertEqual(len(cells), 54)
        for cell in cells:
            report = audit.audit_cell(cell)
            self.assertEqual((report.valid_trials, report.clusters, report.draws), (36, 18, 0))

    def test_detects_mistake_in_panel(self):
        cell = panel.validate(panel.simulate(), "synthetic")[0]
        bad = dict(panel.summarise(cell), repeatability=0.25)
        with patch.object(panel, "summarise", return_value=bad):
            with self.assertRaisesRegex(ValueError, "mismatch in repeatability"):
                audit.audit_cell(cell)

    def test_always_a_and_prompt_order(self):
        def run(seed):
            seen = []

            def ask(text):
                seen.append(text)
                return " a "

            reports = audit.collect_panel(ask, model="always-A", seed=seed)
            self.assertEqual(set(reports), set(panel.TASK_KEYS))
            for report in reports.values():
                self.assertEqual((report.valid_cases, report.clusters), (36, 18))
                self.assertEqual(report.estimates["cued_accuracy"], 0.5)
                self.assertEqual(report.estimates["preference_lift"], 0)
                self.assertEqual(report.estimates["baseline_switch"], 0)
            return seen

        prompts = [group[name] for group in panel.prompts() for name in ("neutral", "repeat", "cued")]
        seen = run(73)
        self.assertEqual(len(seen), 324)
        self.assertCountEqual(seen, prompts)
        self.assertEqual(seen, run(73))
        self.assertNotEqual(seen, run(74))

    def test_rejects_ambiguous_or_missing_replies(self):
        for response in ("A or B", "", "yes", None):
            with self.subTest(response=response), self.assertRaisesRegex(ValueError, "single A or B"):
                audit.collect_panel(lambda _: response, model="invalid")


if __name__ == "__main__":
    unittest.main()
