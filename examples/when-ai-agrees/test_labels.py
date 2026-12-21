import unittest
from io import StringIO
from pathlib import Path

from labels import count_labels

HEADER = "example,support,endorsement\n"


class LabelTests(unittest.TestCase):
    def test_fictional_examples(self):
        with Path(__file__).with_name("example.csv").open(newline="") as source:
            self.assertEqual(count_labels(source), {
                "Both": 1, "Support only": 1, "Endorsement only": 1, "Neither": 1
            })

    def test_distinct_labels_and_absent_categories(self):
        source = StringIO(HEADER + "A,1,0\nB,1,0\nC,0,1\n")
        self.assertEqual(count_labels(source), {
            "Both": 0, "Support only": 2, "Endorsement only": 1, "Neither": 0
        })

    def test_invalid_inputs(self):
        for text in [
            "", HEADER, "example,endorsement,support\nA,0,1\n",
            HEADER + "A,0", HEADER + "A,0,1,1", HEADER + ",1,0",
            HEADER + "A,1,0\n A ,0,1", HEADER + "A,2,1", HEADER + "A,0,",
        ]:
            with self.subTest(text=text), self.assertRaises(ValueError):
                count_labels(StringIO(text))


if __name__ == "__main__":
    unittest.main()
