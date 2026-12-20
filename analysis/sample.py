"""Synthetic demonstration data — not actual hospital observations.

Invented whole accounting units. Every income is supplied separately so
validation can catch contradictions before a margin is interpreted.
"""

LABEL = "Synthetic demonstration data — not actual hospital observations."
YEAR = ("2032-01-01", "2032-12-31")
FISCAL = ("2031-07-01", "2032-06-30")

# site, general service, stable licence. These flags are stipulated, not inferred.
SITES = tuple((f"DEMO_{letter}", letter != "N", letter != "O")
              for letter in "ABCDEFGHIJKLMNO")


def filing(letter, product, net, other, expense, income, period=YEAR):
    return (f"DEMO_{letter}", product, *period, net, other, expense, income)


FILINGS = (
    # A small reversal, a large same-sign change and four strict boundaries.
    filing("A", "annual", "1,000", 0, 1002, "(2)"),
    filing("A", "rolling", 1000, 0, 998, 2),
    filing("B", "annual", 1000, 0, 990, 10),
    filing("B", "rolling", 1000, 0, 910, 90),
    filing("C", "annual", 100, 0, 98, 2),
    filing("C", "rolling", 100, 0, 103, -3),
    filing("D", "annual", 100, 0, 101, -1),
    filing("D", "rolling", 100, 0, 99, 1),
    filing("E", "annual", 100, 0, 99, 1),
    filing("E", "rolling", 100, 0, 98, 2),
    filing("F", "annual", 200, 0, 200, 0),
    filing("F", "rolling", 200, 0, 201, -1),
    # All three inputs change. The repeated B row must not add a pair.
    filing("G", "annual", 80, 20, 90, 10),
    filing("G", "rolling", 100, 25, 110, 15),
    filing("B", "rolling", "1,000", 0, 910, 90),
    # Four additional rolling records and an annual-only record.
    filing("H", "annual", 10, 0, 12, -2, FISCAL),
    filing("H", "rolling", 10, 0, 16, -6),
    filing("I", "annual", 100, 0, 99, 1),
    filing("I", "annual", 100, 0, 97, 3),
    filing("I", "rolling", 100, 0, 110, -10),
    filing("J", "annual", 0, 0, 10, -10),
    filing("J", "rolling", 100, 0, 105, -5),
    filing("K", "annual", 100, 0, 95, 10),
    filing("K", "rolling", 2000, 0, 1600, 400),
    filing("L", "annual", 200, 0, 205, -5),
    filing("L", "rolling", 200, 0, None, -5),
    filing("M", "annual", 100, 0, 80, 20, ("2032-02-31", YEAR[1])),
    # N and O are eligible at source but outside the restricted population.
    filing("N", "rolling", 200, 0, 100, 100),
    filing("O", "annual", 100, 0, 95, 5),
    filing("O", "rolling", 100, 0, 105, -5),
)

# One scheduled return per site for the target year.
# site, inpatient service, census days, licensed bed-days, discharges, published use
OPERATIONS = (
    ("DEMO_A", 1, 20, 100, 5, "20%"),
    ("DEMO_B", 1, 720, 900, 90, "80%"),
    ("DEMO_C", 1, 0, 100, 0, "0%"),
    ("DEMO_D", 1, 40, None, 8, None),
    ("DEMO_E", 1, 20, 0, 4, None),
    ("DEMO_F", 0, None, None, None, None),
    ("DEMO_G", 1, 110, 100, None, "110%"),
    ("DEMO_O", 1, 50, 100, 10, "50%"),
)

# Separate synthetic exercise. Rows are low, middle and high revenue bands.
# Columns are matched count, matched losses, additional count, additional losses.
BANDS = ((30, 15, 10, 6), (20, 6, 20, 8), (10, 1, 30, 6))
