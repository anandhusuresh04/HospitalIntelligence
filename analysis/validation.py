"""Normalize a reporting row, then decide whether its business key is usable."""

import re
from collections import defaultdict
from datetime import date
from fractions import Fraction
from typing import NamedTuple

from .sample import YEAR


def whole(value):
    """Accept signed whole units, grouped thousands and accounting negatives."""
    if value is None or (isinstance(value, str) and not value.strip()):
        return None
    text = str(value).strip()
    negative = text.startswith("(") and text.endswith(")")
    if negative:
        text = text[1:-1]
    pattern = r"(?:[0-9]+|[0-9]{1,3}(?:,[0-9]{3})+)"
    if not re.fullmatch(pattern if negative else "[+-]?" + pattern, text):
        raise ValueError("malformed whole units")
    amount = int(text.replace(",", "")) * (-1 if negative else 1)
    # Bound inputs for the integer cross-products in the small SQLite example.
    if abs(amount) > 1_000_000:
        raise ValueError("outside demonstration range")
    return amount


def percent(text):
    """Convert explicit percent text to a proportion without a float round-trip."""
    if text is None or text == "":
        return None
    if not isinstance(text, str) or not re.fullmatch(r"[+-]?[0-9]+(?:\.[0-9]+)?%", text):
        raise ValueError("expected percent suffix")
    return Fraction(text[:-1]) / 100


class Filing(NamedTuple):
    site: str
    product: str
    start: str
    end: str
    net: int | None
    other: int | None
    expense: int | None
    income: int | None

    @property
    def key(self):
        return self[:4]

    @property
    def revenue(self):
        return self.net + self.other


def normalize(row):
    site, product, start, end, *amounts = row
    if not isinstance(site, str) or not re.fullmatch(r"DEMO_[A-Z]+", site):
        raise ValueError("invalid synthetic identifier")
    if product not in ("annual", "rolling"):
        raise ValueError("unknown product")
    return Filing(site, product, start, end, *map(whole, amounts))


def reason(row):
    """First blocking reason on a unique key. Structural errors fail at intake."""
    try:
        start, end = map(date.fromisoformat, (row.start, row.end))
    except (TypeError, ValueError):
        return "invalid date"
    if start > end or (start.isoformat(), end.isoformat()) != (row.start, row.end):
        return "invalid date"
    if (row.start, row.end) != YEAR:
        return "other period"
    if None in row[4:]:
        return "missing amount"
    if row.income != row.revenue - row.expense:
        return "income mismatch"
    if row.revenue <= 0:
        return "nonpositive revenue"
    return "eligible"


def audit(filings, registry):
    """One decision per input position. A conflict holds every version of a key."""
    filings = tuple(filings)
    versions = defaultdict(set)
    for row in filings:
        if row.site not in registry:
            raise ValueError("unregistered site")
        versions[row.key].add(row)

    seen = set()
    decisions = []
    for row in filings:
        if len(versions[row.key]) > 1:
            decision = "conflicting versions"
        elif row.key in seen:
            decision = "duplicate copy"
        else:
            decision = reason(row)
        seen.add(row.key)
        decisions.append(decision)
    return tuple(decisions)
