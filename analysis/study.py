"""Load only the bundled fictional returns into an in-memory SQLite database."""

from contextlib import closing, contextmanager
from fractions import Fraction
from pathlib import Path
import sqlite3

from . import sample
from .agreement import CUTS, match, screen
from .decomposition import Accounts, decompose
from .estimates import estimates
from .validation import audit, normalize, percent, whole

SQL = Path(__file__).with_name("sql")
SCRIPTS = ("01_schema.sql", "02_eligibility.sql", "03_agreement.sql", "04_weighting.sql")


def scripts():
    return tuple((SQL / name).read_text(encoding="utf-8") for name in SCRIPTS)


def inputs():
    filings = tuple(normalize(r) for r in sample.FILINGS)
    operations = []
    for site, active, days, exposure, discharges, published in sample.OPERATIONS:
        days, exposure, discharges = map(whole, (days, exposure, discharges))
        rate = percent(published)
        if rate is not None:
            if days is None or exposure is None or exposure <= 0 or rate != Fraction(days, exposure):
                raise ValueError("published utilization disagrees with exposure")
        operations.append((site, active, days, exposure, discharges))
    return {
        "sites": sample.SITES,
        "filings": tuple((i, *f) for i, f in enumerate(filings, 1)),
        "operations": tuple(operations),
    }


@contextmanager
def database():
    schema, *views = scripts()
    with closing(sqlite3.connect(":memory:")) as db:
        db.row_factory = sqlite3.Row
        db.executescript(schema)
        for name, rows in inputs().items():
            placeholders = ", ".join("?" for _ in rows[0])
            db.executemany(f"INSERT INTO {name} VALUES ({placeholders})", rows)
        for sql in views:
            db.executescript(sql)
        yield db


def standalone_sql():
    """Emit a complete SQLite script for inspection or use in a fresh database."""
    schema, *views = scripts()
    yield schema
    with closing(sqlite3.connect(":memory:")) as db:
        for name, rows in inputs().items():
            for row in rows:
                values = (db.execute("SELECT quote(?)", (v,)).fetchone()[0] for v in row)
                yield f"INSERT INTO {name} VALUES ({', '.join(values)});"
    yield from views
    yield f"SELECT '{sample.LABEL}' AS scope;"
    for view in ("filing_audit", "coverage", "pairs", "screens", "loss_bridge", "activity", "estimates"):
        yield f"SELECT * FROM {view} ORDER BY 1, 2;"


def cohorts():
    """Build the Python populations independently of the SQL eligibility views."""
    registry = {site for site, _, _ in sample.SITES}
    restricted = {site for site, general, stable in sample.SITES if general and stable}
    raw = tuple(normalize(r) for r in sample.FILINGS)
    decisions = audit(raw, registry)
    eligible = tuple(r for r, d in zip(raw, decisions) if d == "eligible")
    scoped = tuple(r for r in eligible if r.site in restricted)
    return decisions, eligible, scoped


def attribution(pair):
    return decompose(*(Accounts(r.net, r.other, r.expense) for r in (pair.annual, pair.rolling)))


def reconcile(db):
    """Check independent decisions and exact classifications before presentation."""
    decisions, source, restricted = cohorts()
    sql_decisions = tuple(r[0] for r in db.execute("SELECT decision FROM filing_audit ORDER BY source_row"))
    if decisions != sql_decisions:
        raise ArithmeticError("filing audit mismatch")
    pairs = match(restricted)
    expected = [(p.annual.site, p.gap, p.opposite()) for p in pairs]
    actual = [(r["site"], Fraction(r["gap_num"], r["gap_den"]), bool(r["reversal"]))
              for r in db.execute("SELECT * FROM pairs ORDER BY site")]
    if actual != expected:
        raise ArithmeticError("pair alignment mismatch")
    counts = [tuple(r) for r in db.execute("SELECT * FROM screens ORDER BY cutoff_pp")]
    if counts != [(t, len(pairs), *screen(pairs, t)) for t in CUTS]:
        raise ArithmeticError("strict screening mismatch")

    groups = {}
    operations = inputs()["operations"]
    for name, rows in (("source", source), ("restricted", restricted)):
        sites = {s for s, general, stable in sample.SITES
                 if name == "source" or (general and stable)}
        for product in ("annual", "rolling"):
            groups[name, product] = estimates((r.income, r.revenue) for r in rows if r.product == product)
        groups[name, "utilization"] = estimates(
            (days, beds) for site, active, days, beds, _ in operations
            if site in sites and active and days is not None and beds is not None and beds > 0
        )
    sql_groups = {(r[0], r[1]): tuple(r)[2:] for r in db.execute("SELECT * FROM estimates")}
    if sql_groups.keys() != groups.keys():
        raise ArithmeticError("missing population")
    for key, values in groups.items():
        if any(abs(float(x) - y) > 1e-10 for x, y in zip(values, sql_groups[key])):
            raise ArithmeticError(f"estimate mismatch for {key}")
    return pairs, restricted, groups
