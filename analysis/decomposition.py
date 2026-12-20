"""Attribute a margin gap to three inputs by symmetric substitution."""

from dataclasses import dataclass
from fractions import Fraction
from itertools import permutations
from typing import NamedTuple

COMPONENTS = ("net", "other", "expense")


class Accounts(NamedTuple):
    net: int
    other: int
    expense: int

    @property
    def margin(self):
        revenue = self.net + self.other
        if revenue <= 0:
            raise ValueError("nonpositive revenue in endpoint or hybrid")
        return Fraction(100 * (revenue - self.expense), revenue)


@dataclass(frozen=True)
class Path:
    order: tuple[str, ...]
    # Contributions always use net, other, expense order, even for a reversed path.
    contributions: tuple[Fraction, ...]


@dataclass(frozen=True)
class Attribution:
    start: Fraction
    end: Fraction
    paths: tuple[Path, ...]
    effects: tuple[Fraction, ...]

    @property
    def gap(self):
        return self.end - self.start

    @property
    def gross(self):
        return sum(map(abs, self.effects))

    @property
    def residual(self):
        return self.gap - sum(self.effects)


def decompose(before: Accounts, after: Accounts, *, order=COMPONENTS):
    """Average all paths. A failed intermediate invalidates the full attribution."""
    if sorted(order) != sorted(COMPONENTS):
        raise ValueError("enumerate each component once")
    paths = []
    for sequence in permutations(order):
        state = before
        steps = {}
        for name in sequence:
            updated = state._replace(**{name: getattr(after, name)})
            steps[name] = updated.margin - state.margin
            state = updated
        paths.append(Path(sequence, tuple(steps[k] for k in COMPONENTS)))

    effects = tuple(sum(column) / len(paths)
                    for column in zip(*(p.contributions for p in paths)))
    result = Attribution(before.margin, after.margin, tuple(paths), effects)
    if result.residual != 0:
        raise ArithmeticError("component contributions failed to reconcile")
    return result


def cancellation(results):
    """Pool within-pair movement. Across-site netting would change the question."""
    gross = remaining = Fraction(0)
    for result in results:
        gross += result.gross
        remaining += abs(result.gap)
    if not gross:
        return None
    return 100 * (1 - remaining / gross)
