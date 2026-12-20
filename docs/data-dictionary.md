# Measures and interpretation

[Project overview](../README.md) · [Methods](methodology.md) · [Findings](analytical-findings.md)

## Population terms

- **Source eligible** counts observations that satisfy the specific measure’s period, scope and validity rules. It differs from the union of registry identifiers.
- **Restricted** applies the general-service and stable-licence screens. **Joint eligibility** requires the measures used together in an analysis to be available on the same eligible records.
- **Matched** requires both eligible financial products for one identifier and identical calendar dates. **Additional** denotes eligible four-quarter filings outside that matched set.
- **Reportable** requires a usable published heart-failure observation. Absent, suppressed or otherwise missing measurements cannot be counted as zero.
- **Lineage** identifies the evidence behind a result. The presence of a lineage key does not grant access to a source record.

## Operations

| Measure | Formula or source | Reading rule |
| --- | --- | --- |
| Licensed exposure | Reported general acute-care licensed bed-days | An exposure over time. A bed count alone cannot substitute. |
| Utilization (%) | 100 × census days / licensed bed-days | Positive denominator required. Retain and flag values over 100%. |
| Derived average length of stay (days) | Census days / discharges | Use aligned service scope and positive discharges. |
| Published average length of stay | Value from the utilization workbook | Keep separate from the derived ratio. A rounding reconstruction cannot prove the publisher’s procedure. |

## Finance

Operating revenue is net patient revenue plus other operating revenue. Operating income is operating revenue less operating expenses. Operating margin is `100 × operating income / operating revenue` for positive revenue.

- A **loss** has strictly negative operating income. Loss frequency divides the number of losses by all eligible filings. A zero margin counts as neither loss nor surplus.
- **Gross deficit** sums the absolute income of loss filings. Concentration divides a selected subset of these magnitudes by gross deficit, so surpluses never offset the denominator.
- **Signed gap** subtracts annual margin from four-quarter margin. A percentage point (pp) is the arithmetic difference between two percentages. A relative percent change would divide by a reference and behaves poorly near zero.
- A **strict screen** tests `abs(gap) > cutoff`. A **sign reversal** tests whether one margin is positive and the other negative. For a neutral band, both endpoints belong to the neutral category.

## Clinical reporting

**Eligible cases** describe exposure to the published indicator. **Observed deaths** are counts. The **risk-adjusted mortality rate** is the published percentage. **Rating** is the publisher’s category. A case-volume split puts equality in the upper group. Rate position relative to the reference and rating are tabulated separately. No pooled adjusted mortality rate is calculated.
