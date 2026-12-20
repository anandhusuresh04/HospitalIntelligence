# Reading the differences

[Project overview](../README.md) · [Definitions](data-dictionary.md) · [Methods](methodology.md)

## Start with the pairs

The annual product includes fiscal years ending in 2024. For this comparison, both filings had to span January through December. The resulting 119 pairs share an identifier and exact dates inside the restricted cohort.

| Annual margin | Four-quarter loss | Four-quarter surplus | Annual total |
| --- | ---: | ---: | ---: |
| Loss | 35 | 6 | 41 |
| Surplus | 5 | 73 | 78 |
| Four-quarter total | 40 | 79 | 119 |

There were no zero margins in this set. Read across the first row to see why the count of 41 losses is incomplete as a description of agreement. Six of those filings have positive margins in the other product. Five different filings replace them in the loss count.

The median signed gap was **−0.029 percentage points**. Taking the absolute value of each gap before finding the median gives **1.328 points**. Direction matters for a systematic shift. Magnitude matters for deciding which differences merit inspection.

## How much review work does a screen create?

| Absolute gap strictly greater than | Pairs selected | Opposite signs selected | Opposite signs missed |
| ---: | ---: | ---: | ---: |
| 0.5 pp | 91 | 11 | 0 |
| 1 pp | 68 | 11 | 0 |
| 2 pp | 55 | 11 | 0 |
| 5 pp | 31 | 9 | 2 |

The five-point screen selects 22 pairs that keep the same sign. The two-point screen happens to catch every reversal in this set. Neither cutoff establishes accounting materiality. An earlier inclusive summary used “at least” five points. This table uses strict exceedance throughout.

### What lies behind a small net gap?

A revenue difference can move a margin up while a difference in expenses moves it down. Averaging the contributions over every component order and measuring the movement that cancels within pairs gives **61.62%** across the restricted set. Omitting the ten largest gross movements leaves **59.97%** across 109 pairs.

This counts both sides of an offset. The result measures arithmetic cancellation in margin contributions. It cannot identify an audit entry, tell which product is correct or measure savings. [See the calculation](methodology.md#component-attribution).

## Change the product, then change the population

| Step | Losses / filings | Loss frequency | Change from preceding row |
| --- | ---: | ---: | ---: |
| Annual, matched | 41 / 119 | 34.45% | — |
| Four quarters, matched | 40 / 119 | 33.61% | −0.84 pp |
| Four quarters, all eligible restricted filings | 92 / 218 | 42.20% | +8.59 pp |

The last step brings in **52 losses among 99 additional filings**. Comparing only the first and last rows would show a rise of 7.75 points and conceal the small decline on fixed identifiers. These steps depend on the order of comparison. They describe the same calendar year.

The additional filings had a loss frequency 18.91 points higher than matched four-quarter filings. Weighting both groups to the combined distribution of operating revenue bands gives 53.69% versus 32.09%, a **21.60-point** difference. Revenue composition partly masks the observed contrast. Common weights cannot resolve differences in service mix or consolidation.

## Which average describes a hospital?

**Licensed capacity.** For 223 sites, the average utilization ratio was 49.606%. Pooling 9,199,759 census days over 15,820,294 licensed bed-days gives 58.152%. The difference calculated before rounding is 8.545 points. In the primary bed groups, 7.416 points came from changing group weights and 1.129 from weighting within groups. Bed-days give larger facilities more influence. This says little about staffing or spare capacity on a particular day.

**Operating margin.** Among 218 four-quarter filings, the mean was −0.756%, the median +1.58% and the revenue-weighted margin +3.348%. Trimming 10% from each tail gave +1.03%. An equal-filing mean responds strongly to extreme ratios. Revenue weighting answers how much operating income the combined revenue supports. Neither measure describes solvency.

## What can a mortality reference tell us?

Among 218 reportable restricted heart-failure records, **112** published risk-adjusted rates were below the 2.5% reference, **10** tied it and **96** exceeded it. Of those 96, **79** carried the publisher’s *As Expected* rating.

Observed events also need exposure. Below 25 eligible cases, 17 of 22 records showed zero deaths. At or above 25, 13 of 196 did. Missing observations remain separate from observed zeros. The cutoff illustrates sensitivity to case volume. It provides no clinical decision rule.

[Examine the sensitivity settings](statistical-experiments.md) · [Read the interpretation limits](limitations.md)
