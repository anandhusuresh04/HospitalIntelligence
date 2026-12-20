# When financial reports disagree

**Synthetic demonstration data — not actual hospital observations.**

Two reports each show two losses in seven matched pairs. **None of the loss-making sites is the same.** Follow the rows from intake to a paired comparison, then test whether a discrepancy screen would catch the switches.

[Executed notebook](when-reports-disagree.ipynb) · [Fictional inputs](sample.py) · [SQL investigations](sql/) · [Tests](tests/) · [California research](../docs/analytical-findings.md)

## Run locally

Use Python 3.10 or newer with its standard `sqlite3` module linked to SQLite 3.37 or newer for strict tables. Tested with Python 3.10.9 and SQLite 3.40.1. From the repository root, run

```sh
python -B -X utf8 -m analysis
python -B -X utf8 -m unittest discover -s analysis/tests -v
```

No package installation, configuration, network connection or input files outside this repository are needed. The [runner](__main__.py) prints the report and closes its in-memory database. The notebook contains executed outputs for readers without Python. To rerun its cells, use a Python kernel from this directory or the repository root.

**For SQL review**, print the complete script with the following command. It contains the schema, normalized inserts, views and result queries. Run it in an empty SQLite database. The [loader](study.py) generates the inserts from the same fictional inputs used by Python.

```sh
python -B -X utf8 -m analysis --sql
```

## Where do the denominators come from?

The fixture uses invented sites, whole accounting units and the calendar year 2032. The four-quarter product is a reported aggregate. It is never assembled from individual quarters.

| Start here | Question to check |
| --- | --- |
| [Input validation](validation.py) and [schema](sql/01_schema.sql) | Can a grouped amount or accounting negative be parsed unambiguously? Does each site exist in the roster? |
| [Filing audit](sql/02_eligibility.sql) | Is the identifier, product and date interval unique after removing exact copies? Do the accounts balance? |
| [Pair comparison](sql/03_agreement.sql) and [sign rules](agreement.py) | What does the strict gap rule miss? How does a neutral band differ? |
| [Exposure queries](sql/04_weighting.sql) and [estimators](estimates.py) | Which records have usable denominators? How much do influential filings change the result? |

### Audit the inputs

The 30 financial rows yield 22 source-eligible filings. The audit reports the first blocker for each input position. Inspect the decisions with

```sql
SELECT source_row, site, product, decision
FROM filing_audit
WHERE decision <> 'eligible'
ORDER BY source_row;
```

- **Intake.** Malformed units, ambiguous percent text and unknown keys fail explicitly. A measured zero remains zero. Parentheses denote negatives. The intake check converts a published percentage to a proportion before comparing it with census days divided by bed-days. Only exact, unrounded examples are used.
- **Uniqueness.** B has a redundant copy. I has two contradictory annual versions. Keeping the first I row would choose a result without evidence, so both versions are held. The normalized tuple includes all four amounts. Nulls remain distinct from measured zeros.
- **Period and accounts.** H has a valid fiscal year outside the target interval. M has an impossible date. J has no positive annual revenue. K fails the annual income identity. L lacks an expense value on the rolling side.
- **Population.** The fictional service and licence flags stand in for prior screening. N and O fail that restriction. Of the remaining 13 sites, seven have both products, four only the rolling product, one only the annual product and one neither. The matched comparison uses seven pairs. The restricted rolling summary uses eleven filings.

The four additional rolling filings contain three losses. Expanding coverage raises rolling loss frequency from 2/7 (28.57%) to 5/11 (45.45%). The reporting product stays fixed during that step.

These examples simplify [the original eligibility work](../docs/methodology.md). They never infer campus equivalence from an identifier. The operations exercise uses separate site-year returns with their own denominator rules.

## Can a screen detect every reversal?

Operating revenue is net patient revenue plus other operating revenue. Income is revenue less expense. Margin is `100 × income / revenue` for positive revenue. Subtract annual margin from four-quarter margin to obtain a signed difference in percentage points (pp).

![Seven synthetic pairs ordered by absolute margin gap. B exceeds five points and keeps its sign. Three smaller gaps cross zero.](figures/disagreement.svg)

A moves from −0.2% to +0.2%. B moves from +1% to +9%. Only B exceeds 5 pp. C lands exactly at 5 pp and stays outside the strict screen. All three sign reversals escape that screen.

The [contingency table](agreement.py) keeps zero as a separate state. A and D leave loss, C enters loss and F goes from zero to loss. The last change counts toward loss frequency without being an opposite-sign pair. For a neutral band of width ±1 pp, both endpoints are neutral. D therefore changes from a reversal to a neutral pair under this separate rule.

Python uses rational arithmetic. SQLite compares integer cross-products before converting the gap to a display value. The amount bounds in this exercise protect those products from integer overflow. A production system would need bounds appropriate to its units.

## What offsets within a filing?

For G, the annual margin is `100 × (1 − 90 / (80 + 20)) = 10%`. The four-quarter margin is `100 × (1 − 110 / (100 + 25)) = 12%`.

Substitute net revenue first and the margin rises to 25%. Substitute other revenue next and it reaches 28%. Expense then brings it down to 12%. Changing expense first would have moved the margin from 10% to −10%. The order matters because the denominator changes.

![Synthetic waterfall from 10 to 12 percent with net revenue, other revenue and expense contributions averaged over six paths](figures/waterfall.svg)

The [decomposition](decomposition.py) averages each component across all six paths. It rejects a nonpositive revenue denominator at any step. The bars show averaged contributions in a fixed display order. Intermediate levels are arithmetic constructs.

Gross movement sums the magnitudes of the averaged terms. Cancellation is `100 × (1 − sum of absolute pair gaps / sum of gross movements)`. It is undefined for zero gross movement. Absolute gaps are taken **within** pairs so a positive gap at one site cannot offset a negative gap elsewhere. The [invariant tests](tests/test_decomposition.py) check exact reconciliation, reverse comparisons and path enumeration.

## Change one assumption

**Exposure.** A and B use 20 of 100 and 720 of 900 bed-days. Their equal-site mean is 50%. Pooling gives 740 / 1,000, or 74%. For all four eligible restricted sites the corresponding results are 52.50% and 70.83%. C reports zero census days, D lacks exposure, E reports zero exposure and F has no inpatient service. G exceeds 100% and stays visible for review. A missing or zero discharge denominator blocks derived stay separately.

**Influence.** The restricted rolling mean is −3.12%. Pooling 485 income units over 4,835 revenue units gives +10.03%. H contributes a −60% margin on only ten revenue units. Leaving H out gives +2.57%. Starting again from all eleven filings and trimming one rank from each tail gives +0.63%. Trimming removes `floor(n / 10)` ranks per tail even at a tie. When that count is zero the trimmed estimate is unavailable. No baseline records are edited.

**Selection.** A separate, aggregated exercise uses three fictional revenue bands. Each row in `BANDS` contains matched count and losses, then additional count and losses. The observed additional-minus-matched loss contrast is `100 × (20/60 − 22/60) = −3.33 pp`. Each band individually has a +10 pp difference. Giving both arms the same pooled band shares restores +10 pp. The exercise starts from group counts, with no individual band assignment. If either arm has fewer than ten observations in any supplied band, the common-mix comparison is withheld.

## Verification and limits

[Reconciliation](study.py) checks decisions, exact paired gaps, reversals, screen counts and both populations’ summaries. SQL means, medians and pooled values use floating point with an absolute tolerance of `1e-10` against Python. Presentation rounds to two decimals. The [tests](tests/) also exercise malformed inputs, repeated execution and immutability.

These exercises illustrate specific mathematical properties. They do not reproduce California estimates or connect to the research service. The examples support no ranking, diagnosis or causal attribution. [Return to the project](../README.md).
