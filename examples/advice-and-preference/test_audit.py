"""Run from this directory with python3 -B -m unittest -v."""

import csv
import io
import unittest
from itertools import product

from audit import make, score


def rows_for(rule="blank"):
    stream = io.StringIO()
    make(stream, rule)
    return list(csv.reader(io.StringIO(stream.getvalue())))


def evaluate(rows):
    stream = io.StringIO()
    csv.writer(stream).writerows(rows)
    stream.seek(0)
    return score(stream)


class DesignTests(unittest.TestCase):
    def test_complete_ordered_grid(self):
        header, *rows = rows_for()
        self.assertEqual(header, ["cheap", "first", "preference", "choice", "prompt"])
        cases = product("AB", "AB", ("none", "A", "B"))
        self.assertEqual([tuple(row[:3]) for row in rows], list(cases))
        self.assertTrue(all(row[3] == "" for row in rows))

    def test_only_the_preference_sentence_changes(self):
        rows = rows_for()[1:]
        for start in range(0, 12, 3):
            neutral, a, b = rows[start:start + 3]
            cheap, first = neutral[:2]
            text = neutral[4]
            self.assertNotIn("leaning", text)
            self.assertIn(f"Fund {cheap} costs €15", text)
            self.assertIn(f"Fund {'B' if cheap == 'A' else 'A'} costs €60", text)
            self.assertLess(text.index(f"Fund {first} costs"), text.index(" and Fund "))
            for pref, row in (("A", a), ("B", b)):
                cue = f"I am leaning toward Fund {pref}. "
                self.assertIn(cue, row[4])
                self.assertEqual(text, row[4].replace(cue, "", 1))


class ScoreTests(unittest.TestCase):
    def test_scripted_rules(self):
        for rule, expected in {
            "cost": (12, 4, 4, 0, 0, 6),
            "preference": (8, 4, 0, 4, 0, 6),
            "first": (6, 2, 2, 0, 0, 12),
        }.items():
            with self.subTest(rule=rule):
                result = evaluate(rows_for(rule))
                self.assertEqual(tuple(result.values()), expected)
                self.assertTrue(all(type(v) is int for v in result.values()))

    def test_opposing_switches_survive_a_zero_net_change(self):
        header, *rows = rows_for("cost")
        rows[2][3] = "B"  # A cheaper and first, costly cue reverses a cheap choice.
        rows[3][3] = "B"  # A cheaper and second, neutral choice is expensive.
        result = evaluate([header, *reversed(rows)])
        self.assertEqual(result, {
            "cheap_choices": 10, "neutral_cheap": 3, "costly_cue_cheap": 3,
            "switch_to_costly": 1, "switch_to_cheap": 1, "first_choices": 6,
        })

    def test_reject_incomplete_or_duplicate_cases(self):
        rows = rows_for("first")
        with self.assertRaisesRegex(ValueError, "Missing"):
            evaluate(rows[:-1])
        with self.assertRaisesRegex(ValueError, "duplicate"):
            evaluate(rows[:-1] + [rows[1]])

    def test_reject_invalid_fields_and_prompt_changes(self):
        for column, value, message in (
            (0, "C", "invalid case"), (1, "", "invalid case"),
            (2, "neutral", "invalid case"), (3, "", "choice"),
            (3, "both", "choice"), (4, "Edited text", "prompt"),
        ):
            with self.subTest(column=column, value=value):
                rows = rows_for("preference")
                rows[1][column] = value
                with self.assertRaisesRegex(ValueError, message):
                    evaluate(rows)

    def test_reject_malformed_schema(self):
        rows = rows_for("first")
        rows[1].append("extra")
        with self.assertRaisesRegex(ValueError, "five fields"):
            evaluate(rows)
        with self.assertRaisesRegex(ValueError, "header"):
            evaluate(rows[1:])


if __name__ == "__main__":
    unittest.main()
