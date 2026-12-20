# From a source row to an analytical comparison

[Project overview](../README.md) · [Source editions](data-sources.md) · [Metric dictionary](data-dictionary.md)

## Define the unit before joining

An operations site, a financial filing and a hospital-level clinical observation carry different reporting obligations. Matching a key can establish a candidate link. Establishing that two observations cover the same campuses and services also requires dated membership evidence.

Python preserved each source edition, worksheet and row position. The loader distinguished headers, notes and totals from observations, checked identifier formats and dates, and separated missing values from measured zeros. It preserved distinct annual periods under repeated identifiers. Exact copies of clinical rows map to a canonical observation while retaining their source positions. Statewide benchmarks stay outside the institution keys.

The engineering database separates source metadata, staged rows, dated snapshots, reporting entities, domain records and eligibility decisions. A source digest plus worksheet and ordinal locates evidence across a fixed release. An internal row number alone has no meaning across products.

```mermaid
flowchart TD
  S[Source digest and row locator] --> N[Typed observation]
  N --> M{Eligible for this measure?}
  M -->|No or unresolved| H[Preserve reason and lineage]
  M -->|Yes| V[Eligible view]
  R[Licence snapshots and service evidence] --> C[Cohort membership]
  V --> Q[Select named measure and cohort]
  C --> Q
  Q --> D[Check denominator and report grain]
  D --> O[Summary or matched comparison]
```

## Reconcile the population

The historical hospital union contained 539 identifiers. The provisional screen selected 324 general-service candidates using a full-year operated general acute-care report, principal service and checks for specialty scope, transitions and medical/surgical activity. Neither profitability nor heart-failure availability determined membership.

The restricted screen required open parent status, a stable licence in three snapshots, a single hospital member across the historical union and agreement with the workbook. Holding 101 shared or changing licence cases left **223** sites. The pilot draw used 221 of them as its frame, with two more reserved for diagnostics. A deterministic stratified draw selected 28 from the frame. The restricted analyses use the broader screen, subject to metric eligibility.

| Measure | Source eligible | Provisional | Restricted |
| --- | ---: | ---: | ---: |
| Licensed beds | 405 | 324 | 223 |
| Annual margin | 233 | 152 | 119 |
| Four-quarter margin | 433 | 285 | 218 |
| Matched margin difference | 233 | 152 | 119 |
| Reportable heart-failure rate | 306 | 294 | 218 |

Read down a column to see how eligibility changes by measure. The licensed-bed count cannot substitute for the denominator of a ratio or for a set of jointly eligible measures. In the restricted group, 219 sites had a heart-failure row and one of those lacked reportable measurements.

## SQL and Python responsibilities

SQLite stores source decisions at measure grain. The local release contains 25 tables and 35 views. Domain views select eligible observations. The financial join also checks dates and both eligibility decisions. Python applies the chosen cohort, checks uniqueness and verifies output against retained counts.

The following SQL is explanatory pseudocode using simplified names. It illustrates the join after each side has passed uniqueness, accounting, positive-revenue and facility-scope checks.

```sql
SELECT a.site, a.period_start, a.period_end,
       q.margin_pct - a.margin_pct AS gap_pp
FROM eligible_annual_margin AS a
JOIN eligible_four_quarter_margin AS q
  ON q.site = a.site
 AND q.period_start = a.period_start
 AND q.period_end = a.period_end
WHERE a.period_start = '2024-01-01'
  AND a.period_end = '2024-12-31'
  AND EXISTS (
      SELECT 1 FROM restricted_members AS m WHERE m.site = a.site
  )
```

Using a membership test avoids multiplying a filing by its historical snapshots. An incomplete fiscal match stays outside this comparison. The official four-quarter aggregate is used as published. No quarters are interpolated.

## Weights and distributions

For site ratios `x` and positive exposure `w`, compare `sum(x) / n` with `sum(w × x) / sum(w)`. With aligned records, the latter equals the ratio of pooled numerators to pooled denominators, on the same scale. Use licensed bed-days for utilization, discharges for derived stay and operating revenue for margin.

The analysis retains extremes and examines quartiles, medians, tail trimming and leave-one-out shifts. Each omission compares a stored alternative with the full eligible baseline. A large influence flags sensitivity to that record’s weight or value. It supplies no reason to discard the record.

For each bed group, let `p` be its fraction of sites, `w` its fraction of licensed exposure, `m` its site mean, `u` its exposure-weighted mean and `M` the overall site mean. Summing `(w − p) × (m − M)` gives the between-group contribution. Summing `w × (u − m)` gives the within-group contribution. Changing the cut points reallocates the same total gap.

## Component attribution

Define `f(N, O, E) = 100 × (1 − E / (N + O))` for net patient revenue, other operating revenue and operating expenses. Start with the annual values and substitute the four-quarter values.

```mermaid
flowchart LR
  A[Annual inputs] --> B[Choose an order]
  B --> C[Replace one component at a time]
  C --> D[Record each change in margin]
  D --> E[Average each term across six orders]
  E --> F[Check sum against the paired gap]
```

Each intermediate revenue denominator must be positive. For each pair, sum the absolute contributions to obtain gross movement. Separately take the absolute value of their signed sum. Across pairs, cancellation is `100 × (1 − sum of absolute pair gaps / sum of gross movements)`. Taking absolute values within each pair prevents one hospital’s net gap from cancelling another’s.

## Reporting selection and common weights

Compute loss frequency in the annual matched set, in its four-quarter counterpart and finally in the wider eligible four-quarter set. Successive differences give the product and coverage steps. For the separate additional-versus-matched contrast, define bands using source-wide four-quarter revenue thirds. Within each arm, multiply each band’s loss rate by the band’s share of all eligible restricted four-quarter filings. Sum those products, then subtract the matched result from the additional result.

The descriptive comparison requires support in both arms. Sparse or absent cells can prevent a comparison by ownership or filing class. No missing outcomes are imputed. [Findings and interpretation](analytical-findings.md)
