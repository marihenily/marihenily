"""Run with python3 -m unittest discover -s methods from the project directory."""
import csv
import json
import re
import shutil
import tempfile
import unittest
from pathlib import Path

if __package__:
    from . import score
else:
    import score


def row(*cells):
    return "<tr>" + "".join(f"<td>{value}</td>" for value in cells) + "</tr>"


class Parsing(unittest.TestCase):
    def test_numeric_fields(self):
        for text, value in [(" 0 ", 0), ("$ 1,234, 567", 1234567), ("03", 3)]:
            self.assertEqual(score.integer(text), value)
        for text in ["", "4O1", "10 | 99", "2,05", "-3", "7.5", "1 5"]:
            with self.subTest(text=text), self.assertRaises(ValueError):
                score.integer(text)

    def test_row_validation_and_alignment(self):
        valid = row("Iowa ....", 10, 11, 12, 1, 200, "$3,000")
        inputs = [
            row("Ohio", "", "", 1, 2, 3),
            row("Ohio", "", "", "", 1, 2, 3, 4),
            row("Ohio", "", "", "", 1, "X", 3),
            row("Ohio", "", "", "", 1, 2, "3 | Alabama | 4"),
            row("Ohio", "", "", "", 1, 2, 3)[:-5],
            row("Unknown", "", "", "", 1, 2, 3),
        ]
        for malformed in inputs:
            with self.subTest(malformed=malformed):
                parsed = score.parse_html(malformed + valid, ["Ohio", "Iowa"])
                self.assertEqual(parsed, {"Iowa": (1, 200, 3000)})
        with self.assertRaisesRegex(ValueError, "Duplicate"):
            score.parse_html(valid + valid, ["Iowa"])

    def test_repair_preserves_digits_and_unrelated_escapes(self):
        raw = (score.ROOT / "data/paddle.txt").read_text(encoding="utf-8")
        fixed = score.repair_tags(raw)
        self.assertNotEqual(raw, fixed)
        self.assertEqual(re.findall(r"\d+", raw), re.findall(r"\d+", fixed))
        self.assertEqual(score.repair_tags(fixed), fixed)
        other = r"\lt a \gt 7 \lt td id='20' \gt \lt 6 \gt"
        self.assertEqual(score.repair_tags(other), other)


class Scoring(unittest.TestCase):
    def test_missing_is_not_zero_or_a_partial_total(self):
        ref = {"A": (1, 2, 3), "B": (4, 5, 6)}
        obs = {"A": (1, 0, 0), "B": (4, 5, None)}
        cells, report = score.score("test", ref, obs, {"A": 3, "B": 6})
        self.assertEqual([c["signed_error_usd"] for c in cells], [None, None, -3, None, None, None])
        self.assertEqual([report[k] for k in ("exact", "wrong", "missing")], [3, 2, 1])
        self.assertEqual(report["coverage"], 5 / 6)
        self.assertEqual(report["exact_rate"], 3 / 6)
        self.assertEqual(report["exact_when_observed"], 3 / 5)
        self.assertEqual(report["manual_wrong"], 1)
        self.assertEqual(report["manual_missing"], 1)
        self.assertEqual(report["seats_error"], -2)
        self.assertIsNone(report["property_usd_error"])
        self.assertIsNone(score.score("none", ref, {}, {})[1]["exact_when_observed"])

    def test_source_disagreements_are_visible(self):
        data = score.ROOT / "data"
        ref = score.read_values(data / "reference.csv")
        manual = score.read_rows(data / "manual.csv", ["property_usd"])
        sample = {s: int(v["property_usd"]) for s, v in manual.items()}
        county = score.read_rows(data / "county.csv", score.FIELDS)
        with self.assertRaisesRegex(ValueError, "published"):
            score.validate(dict(ref, Texas=(280, 77435, 222030)), sample, county)
        with self.assertRaisesRegex(ValueError, "Manual"):
            score.validate(ref, dict(sample, Texas=222030), county)
        county["Texas"]["seats"] = "0"
        with self.assertRaisesRegex(ValueError, "County"):
            score.validate(ref, sample, county)

    def test_rebuild_and_compare_to_saved_results(self):
        with tempfile.TemporaryDirectory() as temp:
            root = Path(temp)
            shutil.copytree(score.ROOT / "data", root / "data")
            score.main(root)
            for name in ("cells.csv", "summary.csv", "readings.js"):
                saved = (score.ROOT / "results" / name).read_text(encoding="utf-8")
                self.assertEqual((root / "results" / name).read_text(encoding="utf-8"), saved)
            with (root / "results/summary.csv").open(encoding="utf-8", newline="") as stream:
                report = {r["run"]: r for r in csv.DictReader(stream)}
            with (root / "results/cells.csv").open(encoding="utf-8", newline="") as stream:
                cells = list(csv.DictReader(stream))
            script = (root / "results/readings.js").read_text(encoding="utf-8")
        ledger = json.loads(re.fullmatch(r"window\.ledger = (.*);\n", script).group(1))
        by_state = {r["state"]: r for r in ledger}
        self.assertEqual(len(ledger), 34)
        self.assertEqual(len(by_state), 34)
        self.assertEqual(len(cells), 34 * 3 * 6)
        self.assertEqual(len({(c["run"], c["state"], c["field"]) for c in cells}), len(cells))
        for c in cells:
            index = score.FIELDS.index(c["field"])
            record = by_state[c["state"]]
            self.assertEqual(record["reference"][index], int(c["expected"]))
            observed = int(c["observed"]) if c["observed"] else None
            self.assertEqual(record[c["run"]][index], observed)
        self.assertEqual(report["gpt"]["property_usd_error"], "-6000")
        self.assertEqual(by_state["Texas"]["county"]["page"], "473")
        self.assertEqual(by_state["Texas"]["manual"], 228030)
        expected = {"gpt": (101, 1, 0), "lighton": (102, 0, 0), "paddle": (102, 0, 0),
                    "strict": (90, 0, 12), "pilot": (66, 0, 36), "font": (64, 33, 5)}
        self.assertEqual(set(report), set(expected))
        for run, counts in expected.items():
            with self.subTest(run=run):
                self.assertEqual(tuple(int(report[run][k]) for k in ("exact", "wrong", "missing")), counts)


if __name__ == "__main__":
    unittest.main()
