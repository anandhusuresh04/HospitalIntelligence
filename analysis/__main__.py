"""Run the synthetic investigation or print a standalone SQLite script."""

import argparse
from collections import Counter
from fractions import Fraction

from . import sample
from .agreement import CUTS, STATES, screen, transitions
from .decomposition import COMPONENTS, cancellation
from .estimates import influence, standardize, trim10
from .study import attribution, database, reconcile, standalone_sql


def fmt(x):
    return "undefined" if x is None else f"{float(x):+.2f}"


def report(db):
    pairs, restricted, groups = reconcile(db)
    print(sample.LABEL)
    print("\n01  Who qualifies?")
    for reason, n in db.execute("SELECT decision, COUNT(*) FROM filing_audit GROUP BY decision ORDER BY decision"):
        print(f"    {reason:<25} {n:2}")
    roster = db.execute("SELECT status, COUNT(*) FROM coverage GROUP BY status ORDER BY status")
    print("    Restricted roster · " + ", ".join(f"{n} {status}" for status, n in roster))
    activity = list(db.execute("SELECT * FROM activity ORDER BY site"))
    counts = Counter(r["use_status"] for r in activity)
    print("    Utilization · " + ", ".join(f"{n} {k}" for k, n in counts.items()))
    print("    Above 100% retained ·", sum(r["above_capacity"] == 1 for r in activity))

    print("\n02  Same year, same site · restricted pairs")
    print("    Site       Annual %   Rolling %     Gap pp    |Gap| pp   Reversal")
    for p in pairs:
        a, q = p.margins
        print(f"    {p.annual.site:<10} {fmt(a):>8} {fmt(q):>11} {fmt(p.gap):>10}"
              f" {float(abs(p.gap)):>11.2f}   {'yes' if p.opposite() else 'no'}")
    table = transitions(pairs)
    print("\n    Annual / rolling     loss  neutral  gain")
    for row in STATES:
        print(f"    {row:<18}", *(f"{table[row, col]:>6}" for col in STATES))
    print("    A crosses zero inside half a point. B moves eight points and stays positive.")
    print("    F starts at zero. It adds a loss without an opposite-sign comparison.")
    for product, arm, n, lost, pct in db.execute("SELECT * FROM loss_bridge ORDER BY product, arm DESC"):
        label = arm if arm == "annual only" else f"{product} {arm}"
        print(f"    {label:<20} {lost}/{n} losses ({pct:.2f}%)")
    rolling = [r for r in restricted if r.product == "rolling"]
    losses = sum(r.income < 0 for r in rolling)
    print(f"    {'rolling combined':<20} {losses}/{len(rolling)} losses "
          f"({100 * losses / len(rolling):.2f}%)")

    print("\n03  Separate the size rule from a symmetric neutral band")
    print("    Cut pp    Selected   Reversals hit   Missed   Opposite outside ±cut")
    for t in CUTS:
        n, hit, miss = screen(pairs, t)
        print(f"    {float(t):>5.1f} {n:>11} {hit:>15} {miss:>8} {sum(p.opposite(t) for p in pairs):>19}")

    print("\n04  What gets equal weight?")
    print("    Population   Measure         n     Mean %   Median %   Pooled %   Shift pp")
    for (pop, measure), (n, avg, middle, pooled, shift) in groups.items():
        print(f"    {pop:<12} {measure:<13} {n:>3} {fmt(avg):>10} {fmt(middle):>10}"
              f" {fmt(pooled):>10} {fmt(shift):>10}")
    print("    Revenue weighting reverses the sign of the restricted rolling mean.")

    print("\n05  DEMO_G · rolling minus annual, averaged over all six orders")
    example = attribution(next(p for p in pairs if p.annual.site == "DEMO_G"))
    for i, (name, effect) in enumerate(zip(COMPONENTS, example.effects)):
        steps = [p.contributions[i] for p in example.paths]
        print(f"    {name:<8} {fmt(effect):>8} pp    path range {fmt(min(steps))} to {fmt(max(steps))}")
    print(f"    {fmt(example.start)}% to {fmt(example.end)}% · net {fmt(example.gap)} pp · "
          f"gross {float(example.gross):.2f} pp · residual {example.residual} pp")
    print(f"    Cancellation {float(cancellation([example])):.2f}% for G, "
          f"{float(cancellation(map(attribution, pairs))):.2f}% across pairs.")

    print("\n06  Change one assumption")
    margins = {r.site: Fraction(100 * r.income, r.revenue) for r in rolling}
    base = groups["restricted", "rolling"].equal
    shifts = influence(margins)
    key = max(shifts, key=lambda k: abs(shifts[k]))
    print(f"    Rolling mean {fmt(base)}% · omit {key} {fmt(base + shifts[key])}% · "
          f"trim 10% per tail {fmt(trim10(margins.values()))}%")
    observed, adjusted = standardize(sample.BANDS)
    print(f"    Separate band example · additional minus matched loss rate {fmt(observed)} pp,"
          f" common mix {fmt(adjusted)} pp")
    print("    Coverage, size and composition change the answer. No causal or hospital-level inference.")


def main():
    parser = argparse.ArgumentParser(description=sample.LABEL)
    parser.add_argument("--sql", action="store_true", help="print the self-contained SQLite exercise")
    args = parser.parse_args()
    if args.sql:
        print(*standalone_sql(), sep="\n")
    else:
        with database() as db:
            report(db)


if __name__ == "__main__":
    main()
