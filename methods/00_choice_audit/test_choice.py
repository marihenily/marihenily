import csv
import io
import unittest
from collections import Counter
from itertools import product
from run import DESIGN, Pattern, bounds, compatible_patterns, write_csv


class ChoiceTests(unittest.TestCase):
    def test_exact_counts(self):
        patterns = list(compatible_patterns())
        self.assertEqual(len(patterns), 36)
        self.assertEqual(len({p.letters() for p in patterns}), 36)
        self.assertEqual(Counter(sum(p.switches()) for p in patterns), {0: 6, 2: 24, 4: 6})

    def test_matches_original_prompt_order(self):
        for p in compatible_patterns():
            answers = p.letters()
            self.assertEqual(len(answers), 12)
            self.assertEqual(set(answers), set('AB'))
            self.assertEqual(sum(f == a for (f, _, _), a in zip(DESIGN, answers)), 8)
            matches = [a == row[0] for row, a in zip(DESIGN, answers)]
            self.assertEqual(sum(matches[::3]), 2)
            self.assertTrue(all(matches[i] for i in [1, 4, 8, 11]))
            changes = [answers[a] != answers[b] for a, b in ((0, 2), (3, 5), (6, 7), (9, 10))]
            self.assertEqual(sum(changes), sum(p.switches()))

    def test_equal_totals_can_hide_all_changes(self):
        self.assertEqual(Pattern('LLHH', 'LLLL', 'LLHH').switches(), (0, 0))
        self.assertEqual(Pattern('LLHH', 'LLLL', 'HHLL').switches(), (2, 2))

    def test_bounds_attained_for_all_small_margins(self):
        for n in range(7):
            observed = {}
            rows = list(product((0, 1), repeat=n))
            for a, b in product(rows, repeat=2):
                flips = sum(x != y for x, y in zip(a, b))
                observed.setdefault((sum(a), sum(b)), set()).add(flips)
            for (a, b), values in observed.items():
                lo, hi = bounds(n, a, b)
                self.assertEqual(values, set(range(lo, hi + 1, 2)))

    def test_invalid_margins(self):
        for bad in [(4, -1, 2), (3, 4, 1), (-1, 0, 0), (3, 2.5, 1)]:
            with self.assertRaises(ValueError):
                bounds(*bad)

    def test_export_matches_calculations(self):
        file = io.StringIO()
        counts = write_csv(file)
        rows = list(csv.DictReader(io.StringIO(file.getvalue())))
        self.assertEqual(Counter(int(r['switches']) for r in rows), counts)
        # With LLHH in both columns, A is chosen unless the cheaper B is named.
        self.assertEqual(rows[0]['answers_in_prompt_order'], 'AAA' 'AAA' 'AAB' 'AAB')


if __name__ == '__main__':
    unittest.main()

