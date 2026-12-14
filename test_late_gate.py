"""Run with python3 -m unittest -v."""
import math
import unittest

from late_gate import attention_row


class GateTest(unittest.TestCase):
    def row(self, *, layer=24, query=3, marker=2, gate=0.1):
        return attention_row(
            [0.0] * 5, [1.0, gate, 1.0, 1.0, 1.0],
            layer=layer, query=query, backtrack=marker,
        )

    def test_depth_boundary(self):
        self.assertEqual(self.row(layer=23), [0.25, 0.25, 0.25, 0.25, 0])
        self.assertAlmostEqual(self.row(layer=24)[1], 0.1 / 3.1)

    def test_queries_through_marker_are_unchanged(self):
        for query in (0, 1, 2):
            self.assertEqual(self.row(query=query), self.row(query=query, layer=0))

    def test_no_marker(self):
        self.assertEqual(self.row(marker=None), self.row(layer=0))

    def test_continuation_is_gated(self):
        self.assertAlmostEqual(self.row(layer=33, query=4)[1], 0.1 / 4.1)

    def test_future_hidden_and_mass_conserved(self):
        for query in range(5):
            row = self.row(query=query)
            self.assertEqual(row[query + 1:], [0.0] * (4 - query))
            self.assertAlmostEqual(sum(row), 1.0)

    def test_epsilon_and_identity(self):
        self.assertAlmostEqual(self.row(gate=0)[1], 1e-6 / (3 + 1e-6))
        self.assertEqual(self.row(gate=1), self.row(layer=0))

    def test_relative_odds_for_multiple_keys(self):
        row = attention_row([1000, 1000, 1000], [0.5, 0.25, 1],
                            layer=24, query=2, backtrack=1)
        self.assertAlmostEqual(row[0] / row[1], 2.0)
        self.assertAlmostEqual(row[1] / row[2], 0.25)

    def test_invalid_inputs(self):
        for bad in (math.nan, 1.01, -0.01):
            with self.assertRaises(ValueError):
                self.row(gate=bad)
        with self.assertRaises(ValueError):
            self.row(query=5)


if __name__ == "__main__":
    unittest.main()
