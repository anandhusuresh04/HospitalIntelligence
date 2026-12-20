"""Exact-period reporting agreement. All margins are percentages."""

from collections import Counter
from dataclasses import dataclass
from fractions import Fraction

from .validation import Filing, reason

CUTS = (Fraction(1, 2), 1, 2, 5)
STATES = ("loss", "neutral", "gain")


def sign(margin, band=0):
    if band < 0:
        raise ValueError("negative neutral band")
    if abs(margin) <= band:
        return "neutral"
    return "loss" if margin < 0 else "gain"


@dataclass(frozen=True)
class Pair:
    annual: Filing
    rolling: Filing

    def __post_init__(self):
        a, q = self.annual, self.rolling
        if (a.product, q.product) != ("annual", "rolling") or a.site != q.site:
            raise ValueError("expected annual and rolling records for one site")
        if a[2:4] != q[2:4] or any(reason(r) != "eligible" for r in (a, q)):
            raise ValueError("incompatible reporting interval or invalid accounts")

    @property
    def margins(self):
        return tuple(Fraction(100 * r.income, r.revenue) for r in (self.annual, self.rolling))

    @property
    def gap(self):
        annual, rolling = self.margins
        return rolling - annual

    def opposite(self, band=0):
        return {sign(m, band) for m in self.margins} == {"loss", "gain"}


def match(eligible):
    """Require one eligible filing per product and site before joining."""
    products = {"annual": {}, "rolling": {}}
    for row in eligible:
        arm = products[row.product]
        if row.site in arm or reason(row) != "eligible":
            raise ValueError("expected unique eligible filings")
        arm[row.site] = row
    a, q = products["annual"], products["rolling"]
    return tuple(Pair(a[k], q[k]) for k in sorted(a.keys() & q.keys()))


def transitions(pairs, band=0):
    """Rows are annual states. Columns are rolling states, including ties."""
    return Counter(tuple(sign(m, band) for m in p.margins) for p in pairs)


def screen(pairs, cutoff):
    """Return selected, detected reversals and missed reversals, in counts."""
    if cutoff < 0:
        raise ValueError("negative cutoff")
    selected = detected = missed = 0
    for p in pairs:
        hit = abs(p.gap) > cutoff
        selected += hit
        detected += hit and p.opposite()
        missed += not hit and p.opposite()
    return selected, detected, missed
