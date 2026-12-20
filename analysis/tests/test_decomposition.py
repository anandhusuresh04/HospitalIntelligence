import unittest
from fractions import Fraction as F
from itertools import permutations

from analysis.decomposition import Accounts, COMPONENTS, cancellation, decompose


class AttributionTests(unittest.TestCase):
    a = Accounts(80, 20, 90)
    b = Accounts(100, 25, 110)

    def test_six_paths_and_exact_reconciliation(self):
        result = decompose(self.a, self.b)
        self.assertEqual((result.start, result.end, result.gap), (10, 12, 2))
        self.assertEqual(len(result.paths), 6)
        self.assertEqual({p.order for p in result.paths}, set(permutations(COMPONENTS)))
        for path in result.paths:
            self.assertEqual(sum(path.contributions), 2)
        # Net first gives 25%, then other gives 28%, then expense gives 12%.
        self.assertEqual(result.paths[0].contributions, (15, 3, -16))
        # Expense first gives -10%. Other revenue next takes this to -100/21%.
        self.assertEqual(result.paths[-1].contributions, (F(352, 21), F(110, 21), -20))
        self.assertEqual(result.effects, (F(223, 14), F(169, 42), F(-377, 21)))
        self.assertEqual(result.gross, F(796, 21))
        self.assertEqual(result.residual, 0)
        self.assertEqual(cancellation([result]), F(18850, 199))

    def test_identical_has_undefined_cancellation(self):
        same = decompose(self.a, self.a)
        self.assertEqual(same.effects, (0, 0, 0))
        self.assertEqual(same.gross, 0)
        self.assertIsNone(cancellation([same]))
        self.assertIsNone(cancellation([]))

    def test_single_component_changes(self):
        for i, field in enumerate(COMPONENTS):
            after = self.a._replace(**{field: getattr(self.a, field) + 10})
            result = decompose(self.a, after)
            expected = -10 if field == "expense" else F(90, 11)
            self.assertEqual(result.effects[i], expected)
            self.assertEqual(result.gross, abs(expected))
            self.assertEqual(cancellation([result]), 0)

    def test_reversing_and_reordering(self):
        direct = decompose(self.a, self.b)
        reverse = decompose(self.b, self.a)
        self.assertEqual(reverse.effects, tuple(-v for v in direct.effects))
        self.assertEqual(reverse.gross, direct.gross)
        self.assertEqual(reverse.gap, -direct.gap)
        for order in permutations(COMPONENTS):
            self.assertEqual(decompose(self.a, self.b, order=order).effects, direct.effects)
        with self.assertRaises(ValueError):
            decompose(self.a, self.b, order=("net", "net", "expense"))

    def test_zero_or_negative_hybrid_blocks_attribution(self):
        # Each endpoint has positive revenue. Substituting net first does not.
        for other in (-10, -11):
            with self.assertRaises(ValueError):
                decompose(Accounts(20, other, 5), Accounts(10, 10, 5))
        with self.assertRaises(ValueError):
            decompose(self.a, Accounts(0, 0, 1))

    def test_cancellation_is_within_pairs(self):
        offset = decompose(self.a, Accounts(90, 20, 99))
        self.assertGreater(offset.gross, 0)
        self.assertEqual(offset.gap, 0)
        self.assertEqual(cancellation([offset]), 100)
        up = decompose(self.a, self.a._replace(expense=80))
        down = decompose(self.a, self.a._replace(expense=100))
        self.assertEqual(cancellation([up, down]), 0)
        self.assertEqual(cancellation([offset, up]), 100 * offset.gross / (offset.gross + 10))
