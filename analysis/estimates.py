"""Descriptive estimators and changes to one assumption at a time."""

from fractions import Fraction
from statistics import mean, median
from typing import NamedTuple


class Estimates(NamedTuple):
    n: int
    equal: Fraction
    median: Fraction
    pooled: Fraction
    shift: Fraction


def estimates(observations):
    """Each observation is a numerator and a strictly positive exposure."""
    rows = tuple(observations)
    if not rows:
        raise ValueError("no eligible observations")
    if any(type(x) is not int or type(w) is not int or w <= 0 for x, w in rows):
        raise ValueError("expected integer amounts and positive exposure")
    rates = [Fraction(100 * x, w) for x, w in rows]
    total = sum(w for _, w in rows)
    pooled = Fraction(100 * sum(x for x, _ in rows), total)
    weighted = sum(r * w for r, (_, w) in zip(rates, rows)) / total
    if weighted != pooled:
        raise ArithmeticError("weights or populations misaligned")
    equal = mean(rates)
    return Estimates(len(rows), equal, median(rates), pooled, pooled - equal)


def trim10(values):
    """Remove floor(n/10) ranks at each end. No trim is undefined here."""
    ordered = sorted(map(Fraction, values))
    cut = len(ordered) // 10
    return mean(ordered[cut:-cut]) if cut else None


def influence(by_site):
    """Leave-one-out changes to the arithmetic mean, relative to the same baseline."""
    n = len(by_site)
    if n < 2:
        return {}
    total = sum(map(Fraction, by_site.values()))
    return {site: (total - value) / (n - 1) - total / n
            for site, value in by_site.items()}


class Band(NamedTuple):
    matched_n: int
    matched_losses: int
    additional_n: int
    additional_losses: int


class Comparison(NamedTuple):
    observed: Fraction
    common_mix: Fraction


def standardize(bands):
    """Additional minus matched loss rates in pp, observed and at pooled shares."""
    bands = tuple(Band(*row) for row in bands)
    for a, x, b, y in bands:
        if any(type(v) is not int for v in (a, x, b, y)) or not (0 <= x <= a and 0 <= y <= b):
            raise ValueError("invalid band counts")
    if not bands or any(min(row.matched_n, row.additional_n) < 10 for row in bands):
        return None
    n, loss, m, extra_loss = map(sum, zip(*bands))
    observed = Fraction(extra_loss, m) - Fraction(loss, n)
    adjusted = sum(Fraction(a + b, n + m) * (Fraction(y, b) - Fraction(x, a))
                   for a, x, b, y in bands)
    return Comparison(100 * observed, 100 * adjusted)
