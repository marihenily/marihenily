"""Small constructed counterexamples, plus an end-to-end fixture check."""

import unittest
from pathlib import Path
from tempfile import TemporaryDirectory

from run import CUTOFFS, FIELDS, HERE, evaluate, normalize, propose, rank, read_rows


class LinkageTests(unittest.TestCase):
    def setUp(self):
        self.a = ["Silver Mica", "Ash", "Dyes", "2008"]
        self.b = ["Silver Mica", "Ash", "Dyes", ""]

    def test_normalization_and_two_blocks_do_not_duplicate_a_pair(self):
        self.assertEqual(normalize("Míca—Silver Inc.", firm=True), "mica silver")
        registry = {"x": ["Míca-Silver Inc.", "ASH", "Dyes", "2008"]}
        edges = rank({"a": self.a}, registry)
        self.assertEqual(len(edges), 1)
        self.assertEqual(edges[0]["score"], 100)

    def test_missing_values_never_match_each_other(self):
        src = {"a": ["Silver Mica", "", "", ""]}
        registry = {"x": ["Silver Mica", "", "", ""], "y": ["", "", "", ""]}
        edges = rank(src, registry)
        self.assertEqual([(e["registry_id"], e["score"]) for e in edges], [("x", 60)])
        self.assertEqual(propose(src, [], 60)[0]["decision"], "no_candidate")

    def test_both_exact_and_close_ties_abstain(self):
        src = {"a": self.a}
        for rival in (self.a, self.b):
            edges = rank(src, {"x": self.a, "y": rival})
            self.assertEqual(propose(src, edges, 80)[0]["decision"], "ambiguous_source")

    def test_two_sources_cannot_claim_one_registry_row(self):
        for rival in (self.a, self.b):
            src = {"a": self.a, "b": rival}
            decisions = propose(src, rank(src, {"x": self.a}), 80)
            self.assertEqual([r["decision"] for r in decisions], ["contested_registry"] * 2)

    def test_input_order_does_not_break_ties(self):
        src = {"a": self.a}
        self.assertEqual(rank(src, {"x": self.a, "y": self.a}),
                         rank(src, {"y": self.a, "x": self.a}))

    def test_no_links_leave_precision_undefined(self):
        rows = propose({"a": self.a}, [], 80)
        metrics = evaluate(rows, [], {("a", "x")})
        self.assertIsNone(metrics["precision"])
        self.assertEqual(metrics["recall"], 0)

    def test_fixture(self):
        src = read_rows(HERE / "source.csv", FIELDS)
        reg = read_rows(HERE / "registry.csv", FIELDS)
        edges = rank(src, reg)
        self.assertEqual(len(edges), 29)
        gold = read_rows(HERE / "truth.csv", ("source_id", "registry_id"))
        truth = {(s, t) for s, (t,) in gold.items() if t}
        for cutoff, counts in zip(CUTOFFS, [(5, 5), (8, 7), (10, 8)]):
            rows = propose(src, edges, cutoff)
            ids = [r["linked_id"] for r in rows if r["linked_id"]]
            self.assertEqual(len(ids), len(set(ids)))
            result = evaluate(rows, edges, truth)
            self.assertEqual((result["linked"], result["correct"]), counts)
            self.assertEqual(result["candidate_recall"], 10 / 11)

    def test_duplicate_primary_key_raises(self):
        with TemporaryDirectory() as d:
            path = Path(d) / "rows.csv"
            path.write_text("id,name\nA,One\nA,Two\n", encoding="utf-8")
            with self.assertRaisesRegex(ValueError, "duplicate ID"):
                read_rows(path, ("id", "name"))


if __name__ == "__main__":
    unittest.main()
