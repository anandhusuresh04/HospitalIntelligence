# Investigation Laboratory

[Project overview](../README.md) · [Scenario registry](../web/registry.ts) · [Gallery](gallery.md)

Each investigation starts with a fixed question. Select an alternative to compare it with the original setting. **Reset baseline** returns to the first option for that experiment. Choosing another experiment starts from its own baseline. The 41 settings include the baselines across all 12 experiments.

| Investigation | Baseline | Other settings | Held fixed |
| --- | --- | --- | --- |
| Eligibility | Restricted | Provisional · source-wide | Licensed beds |
| Composition | Restricted | Licence holds | Teaching status |
| Weighting | All eligible | Omit largest exposure · omit ratios over 100% | Licensed utilization |
| Capacity | Below 100, 100–299, 300+ beds | Cut at 50/200 · 150/350 · empirical thirds · empirical quarters | Jointly eligible sites |
| Stay | Restricted | Provisional · source-wide | Large minus small group, no tail omissions |
| Estimator | Arithmetic mean | Median · revenue-weighted · 10% trimmed mean | Four-quarter margin, full eligible set |
| Concentration | Ten largest deficits | Largest tenth of losses, count rounded up | Annual gross deficit |
| Influence | Annual | Four-quarter | Each product’s full estimate and stored single omissions |
| Ownership | All in band | Omit conflicting labels · omit largest absolute margin in each arm · omit one prespecified nonprofit | Four-quarter lowest revenue band, investor minus nonprofit |
| Screening | 5 pp | 0.5 · 1 · 2 pp | Restricted matched pairs, strict exceedance |
| Selection | Observed gap | Common revenue mix | Loss frequency, additional minus matched four-quarter filings |
| Exposure | 25 cases | 50 · 75 · 100 · 150 · 200 · 300 cases | Reportable heart-failure records, below versus at least the cutoff |

## Read a sensitivity result

In the lowest revenue band, the investor-minus-nonprofit mean margin contrast was **+3.92 pp**. Removing the largest absolute margin from each group changed it to **−1.90 pp**. The result depends on which filings remain. It cannot establish an ownership effect.

The ownership comparison excludes public filings from both arms. Pair comparisons give half credit for ties. Small groups can prevent a comparison. The influence experiment uses retained omission results and leaves the underlying records intact.

An alternative can change the denominator, estimator or classification rule. Check the fixed field before comparing marks. Missing support or an unavailable value can withhold the result. The scenarios are descriptive sensitivity checks, with no fitted model or statistical significance test.
