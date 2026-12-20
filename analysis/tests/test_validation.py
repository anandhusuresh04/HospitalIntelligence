import sqlite3
import unittest
from collections import Counter
from fractions import Fraction
from unittest.mock import patch

from analysis import sample
from analysis.study import cohorts, database, inputs, standalone_sql
from analysis.validation import audit, normalize, percent, reason, whole


class Intake(unittest.TestCase):
    def test_explicit_units(self):
        self.assertEqual(whole(" (2,004) "), -2004)
        self.assertEqual(whole("0"), 0)
        self.assertIsNone(whole(" "))
        self.assertIsNone(percent(None))
        self.assertEqual(percent("0%"), 0)
        self.assertEqual(percent("-12.5%"), Fraction(-1, 8))
        self.assertEqual(percent("110%"), Fraction(11, 10))

    def test_reject_ambiguous_inputs(self):
        for text in ("1,2", "2.5", True, "NaN", "(-1)", 1_000_001):
            with self.subTest(text=text), self.assertRaises(ValueError):
                whole(text)
        with self.assertRaises(ValueError):
            percent("0.2")

    def test_identifiers_and_product(self):
        a = sample.FILINGS[0]
        for change in (("demo_A", a[1]), (None, a[1]), (a[0], "quarter")):
            with self.assertRaises(ValueError):
                normalize((*change, *a[2:]))
        with self.assertRaises(ValueError):
            audit([normalize(a)], {"DEMO_B"})

    def test_inconsistent_published_rate_is_rejected(self):
        for exposure, published in ((100, "21%"), (None, "0%"), (0, "0%")):
            data = (("DEMO_A", 1, 20, exposure, 5, published),)
            with patch.object(sample, "OPERATIONS", data), self.assertRaises(ValueError):
                inputs()

    def test_conflict_blocks_even_the_first_copy(self):
        a = normalize(sample.FILINGS[0])
        b = a._replace(income=0, expense=1000)
        self.assertEqual(audit((a, a), {a.site}), ("eligible", "duplicate copy"))
        for rows in ((a, a, b), (b, a, a)):
            self.assertEqual(audit(iter(rows), {a.site}), ("conflicting versions",) * 3)

    def test_period_and_income_checks(self):
        a = normalize(sample.FILINGS[0])
        self.assertEqual(reason(a), "eligible")
        self.assertEqual(reason(a._replace(income=None)), "missing amount")
        self.assertEqual(reason(a._replace(income=0)), "income mismatch")
        self.assertEqual(reason(a._replace(end="2032-02-30")), "invalid date")
        self.assertEqual(reason(a._replace(start=a.end, end=a.start)), "invalid date")
        self.assertEqual(reason(a._replace(start=None)), "invalid date")
        self.assertEqual(reason(a._replace(start="2032-01-02")), "other period")
        self.assertEqual(reason(a._replace(net=0, income=-1002)), "nonpositive revenue")


class RelationalChecks(unittest.TestCase):
    def test_each_raw_position_has_one_decision(self):
        expected = {"eligible": 22, "conflicting versions": 2, "duplicate copy": 1,
                    "other period": 1, "invalid date": 1, "missing amount": 1,
                    "income mismatch": 1, "nonpositive revenue": 1}
        decisions, source, scoped = cohorts()
        self.assertEqual(Counter(decisions), expected)
        self.assertEqual((len(source), len(scoped)), (22, 19))
        with database() as db:
            rows = db.execute("SELECT decision FROM filing_audit ORDER BY source_row")
            self.assertEqual(tuple(r[0] for r in rows), decisions)

    def test_missing_structural_zero_and_independent_denominators(self):
        with database() as db:
            rows = {r["site"]: r for r in db.execute("SELECT * FROM activity")}
            self.assertEqual(rows["DEMO_C"]["utilization_pct"], 0)
            self.assertIsNone(rows["DEMO_C"]["stay_days"])
            self.assertEqual(rows["DEMO_F"]["use_status"], "not applicable")
            self.assertEqual(rows["DEMO_D"]["use_status"], "missing exposure")
            self.assertEqual(rows["DEMO_E"]["use_status"], "zero exposure")
            for key in ("DEMO_D", "DEMO_E"):
                self.assertIsNone(rows[key]["utilization_pct"])
                self.assertEqual(rows[key]["stay_days"], 5)
            self.assertEqual(rows["DEMO_G"]["above_capacity"], 1)

    def test_foreign_key_and_grain_constraints(self):
        with database() as db:
            for site, active, days in (("DEMO_UNKNOWN", 1, 2), ("DEMO_A", 1, 2),
                                       ("DEMO_H", 0, 2), ("DEMO_H", 1, -1)):
                with self.subTest(site=site), self.assertRaises(sqlite3.IntegrityError):
                    db.execute("INSERT INTO operations VALUES (?, ?, ?, NULL, NULL)", (site, active, days))

    def test_conflict_with_null_cannot_leak_single_eligible_row(self):
        with database() as db:
            db.execute("""INSERT INTO filings
                          SELECT 99, site, product, start_date, end_date, net, other, expense, NULL
                          FROM filings WHERE source_row = 1""")
            self.assertEqual(db.execute("SELECT COUNT(*) FROM pairs").fetchone()[0], 6)
            self.assertEqual(db.execute("SELECT COUNT(*) FROM filing_audit WHERE decision = "
                                        "'conflicting versions'").fetchone()[0], 4)

    def test_sql_script_is_self_contained(self):
        script = "\n".join(standalone_sql())
        self.assertIn(sample.LABEL, script)
        db = sqlite3.connect(":memory:")
        self.addCleanup(db.close)
        db.executescript(script)
        self.assertEqual(db.execute("PRAGMA foreign_key_check").fetchall(), [])
        self.assertEqual(db.execute("SELECT COUNT(*) FROM pairs").fetchone()[0], 7)
        self.assertEqual(db.execute("PRAGMA database_list").fetchall(), [(0, "main", "")])
