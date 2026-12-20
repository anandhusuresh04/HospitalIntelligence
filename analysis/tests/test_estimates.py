import unittest
from fractions import Fraction as F

from analysis import sample
from analysis.estimates import estimates, influence, standardize, trim10
from analysis.study import database, reconcile


class Estimators(unittest.TestCase):
    def test_interpretation_changes_with_weights(self):
        # One equal-sized vote per return versus one vote per unit of revenue.
        result = estimates([(-5, 10), (30, 100)])
        self.assertEqual(result.equal, -10)
        self.assertEqual(result.median, -10)
        self.assertEqual(result.pooled, F(250, 11))
        self.assertEqual(result.pooled, F(-50 * 10 + 30 * 100, 110))
        self.assertEqual(result.shift, F(360, 11))

    def test_invalid_exposures_do_not_become_zeros(self):
        for rows in ([], [(1, 0)], [(1, -1)], [(0, None)], [(None, 1)], [(1.5, 2)]):
            with self.subTest(rows=rows), self.assertRaises(ValueError):
                estimates(rows)
        self.assertEqual(estimates([(0, 10)]).pooled, 0)

    def test_known_denominators_and_sql_estimates(self):
        with database() as db:
            _, _, groups = reconcile(db)
            self.assertEqual(groups["restricted", "utilization"],
                             (4, F(105, 2), 50, F(85000, 1200), F(55, 3)))
            self.assertEqual(groups["source", "utilization"].n, 5)
            roll = groups["restricted", "rolling"]
            self.assertEqual((roll.n, roll.equal, roll.median, roll.pooled),
                             (11, F(-343, 110), F(1, 5), F(48500, 4835)))
            self.assertEqual(groups["source", "rolling"].n, 13)
            self.assertEqual(groups["restricted", "annual"].n, 8)


class Sensitivity(unittest.TestCase):
    def test_rank_trimming_and_ties(self):
        self.assertIsNone(trim10(range(9)))
        self.assertEqual(trim10([-5, -5] + [1] * 7 + [10]), F(2, 8))
        self.assertEqual(trim10(range(20)), F(19, 2))

    def test_leave_one_out_from_fixed_baseline(self):
        margins = {"A": -30, "B": 6, "C": 3}
        self.assertEqual(influence(margins), {"A": F(23, 2), "B": F(-13, 2), "C": -5})
        self.assertEqual(influence({"A": 10}), {})
        self.assertEqual(margins, {"A": -30, "B": 6, "C": 3})

    def test_common_band_mix_can_reverse_contrast(self):
        # Raw losses are 20/60 versus 22/60. Each within-band gap is +10 pp.
        self.assertEqual(standardize(sample.BANDS), (F(-10, 3), 10))
        unequal = [(10, 0, 10, 1), (20, 0, 20, 4)]
        self.assertEqual(standardize(unequal).common_mix, F(50, 3))

    def test_rolling_omission_and_trim_restart_from_baseline(self):
        with database() as db:
            _, rows, groups = reconcile(db)
        rates = {r.site: F(100 * r.income, r.revenue) for r in rows if r.product == "rolling"}
        original = rates.copy()
        changes = influence(rates)
        self.assertEqual(groups["restricted", "rolling"].equal + changes["DEMO_H"], F(257, 100))
        self.assertEqual(trim10(rates.values()), F(19, 30))
        self.assertEqual(rates, original)

    def test_sparse_absent_and_contradictory_counts(self):
        for band in ((9, 0, 10, 2), (10, 2, 0, 0)):
            self.assertIsNone(standardize([*sample.BANDS, band]))
        self.assertIsNone(standardize([]))
        with self.assertRaises(ValueError):
            standardize([(10, 11, 10, 1)])
