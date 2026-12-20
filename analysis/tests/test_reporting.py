import unittest
from collections import Counter
from contextlib import redirect_stdout
from copy import deepcopy
from fractions import Fraction as F
from io import StringIO

from analysis import sample
from analysis.__main__ import report
from analysis.agreement import CUTS, Pair, match, screen, sign, transitions
from analysis.study import cohorts, database, reconcile


class Agreement(unittest.TestCase):
    def setUp(self):
        self.rows = cohorts()[2]
        self.pairs = match(self.rows)

    def test_no_cross_product_or_fiscal_substitution(self):
        self.assertEqual([p.annual.site for p in self.pairs], ["DEMO_" + c for c in "ABCDEFG"])
        a, q = self.pairs[0].annual, self.pairs[0].rolling
        for bad in (a, q._replace(site="DEMO_B"), q._replace(start=sample.FISCAL[0])):
            with self.assertRaises(ValueError):
                Pair(a, bad)
        with self.assertRaises(ValueError):
            match((*self.rows, a))

    def test_three_state_table_and_zero(self):
        self.assertEqual(transitions(self.pairs), {
            ("loss", "gain"): 2, ("gain", "loss"): 1,
            ("neutral", "loss"): 1, ("gain", "gain"): 3,
        })
        self.assertEqual([p.gap for p in self.pairs], [F(2, 5), 8, -5, 2, 1, F(-1, 2), 2])
        self.assertTrue(self.pairs[0].opposite())
        self.assertFalse(self.pairs[1].opposite())
        self.assertFalse(self.pairs[5].opposite())

    def test_neutral_endpoints_are_inclusive(self):
        for t in (0, *CUTS):
            self.assertEqual(sign(-t, t), "neutral")
            self.assertEqual(sign(t, t), "neutral")
            self.assertEqual(sign(t + F(1, 1000), t), "gain")
        self.assertEqual([sum(p.opposite(t) for p in self.pairs) for t in CUTS], [2, 1, 0, 0])
        with self.assertRaises(ValueError):
            sign(0, -1)

    def test_strict_equality_and_sql_screens(self):
        expected = [(5, 2, 1), (4, 2, 1), (2, 1, 2), (1, 0, 3)]
        self.assertEqual([screen(self.pairs, t) for t in CUTS], expected)
        for t in CUTS:
            boundary = [p for p in self.pairs if abs(p.gap) == t]
            self.assertTrue(boundary)
            self.assertEqual(screen(boundary, t)[0], 0)
        with database() as db:
            rows = db.execute("SELECT selected, detected, missed FROM screens ORDER BY cutoff_pp")
            self.assertEqual([tuple(r) for r in rows], expected)

    def test_sql_does_not_round_into_exceedance(self):
        # In binary floating point, 2.2 - 1.2 can exceed one.
        with database() as db:
            db.execute("UPDATE filings SET income=12, expense=988 WHERE source_row=1")
            db.execute("UPDATE filings SET income=22, expense=978 WHERE source_row=2")
            self.assertEqual(db.execute("SELECT selected FROM screens WHERE cutoff_pp=1").fetchone()[0], 4)

    def test_sql_cross_tab_coverage_and_arms(self):
        with database() as db:
            rows = db.execute("SELECT annual_sign, rolling_sign FROM pairs")
            self.assertEqual(Counter(map(tuple, rows)), transitions(self.pairs))
            self.assertEqual(dict(db.execute("SELECT status, COUNT(*) FROM coverage GROUP BY status")),
                             {"annual only": 1, "rolling only": 4, "paired": 7, "neither": 1})
            arms = {(p, a): (n, l) for p, a, n, l, _ in db.execute("SELECT * FROM loss_bridge")}
            self.assertEqual(arms, {("annual", "matched"): (7, 2), ("rolling", "matched"): (7, 2),
                                    ("annual", "annual only"): (1, 1), ("rolling", "additional"): (4, 3)})

    def test_repeatable_runner_and_immutable_inputs(self):
        original = deepcopy((sample.FILINGS, sample.SITES, sample.OPERATIONS, sample.BANDS))
        outputs = []
        for _ in range(2):
            out = StringIO()
            with database() as db, redirect_stdout(out):
                self.assertEqual(reconcile(db)[0], self.pairs)
                report(db)
            outputs.append(out.getvalue())
        self.assertTrue(outputs[0].startswith(sample.LABEL))
        self.assertEqual(*outputs)
        self.assertEqual(original, (sample.FILINGS, sample.SITES, sample.OPERATIONS, sample.BANDS))
