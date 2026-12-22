# What was verified

[Project overview](../README.md) · [Architecture](architecture.md) · [Limits](limitations.md)

## Research checks

The engineering review compared the relational release with an isolated rebuild, checking schema and logical content. Controls tracked source hashes, row counts, duplicate mappings, foreign keys, date alignment and accounting identities. An exact financial match requires both filings to qualify separately.

The analysis checked counts at the selected grain, reconciled sign transitions with marginal totals and verified that component contributions sum to the signed gap. Alternative weights, eligibility screens and omissions test the sensitivity of interpretation. These checks establish consistency under the stated rules. They cannot validate the publisher’s reporting perimeter.

## Local performance study

The recorded comparison used production builds on the same Windows machine. Each edition had two fresh headless Chrome launches at 1536 × 864, with reduced motion and loopback-only routing. First visits preceded warm navigation. A warm step included opening Modules, selecting a destination, waiting for its ready marker or agreement graphic, waiting for fonts and allowing two animation frames.

| Local measurement | Earlier build | Optimized build |
| --- | ---: | ---: |
| Median service preparation | 6.58 s | 9.95 s |
| Median warm navigation | 1,551 ms | 163 ms |
| Warm circuit across nine destinations | 18.90 s | 1.84 s |

The navigation median pools 18 warm steps per edition. The circuit adds the rounded median for each destination. Eight of nine optimized destination medians met the provisional 300 ms target. Reporting took 444 ms.

**Why startup grew.** The optimized service authenticates inputs under read locks and prepares coverage, anomaly and reporting lookups up front. Later requests recheck the protected session and result binding. The client prepares the next view before switching, cancels superseded reads and reuses chart instances where possible.

Browser routing disabled ordinary HTTP caching. Machine load and operating-system caches were uncontrolled. Two launches per edition give a limited comparison. Short repeat circuits cannot rule out long-session memory growth. No serverless performance follows from these timings.

## Interface and release scope

- **Optimized local application.** Saved browser runs covered all nine destinations. The 39 desktop layout checks examined document width, overlap, text bounds and overflow. All 41 Laboratory settings were exercised and each experiment restored its baseline. Selected keyboard, delayed-response, invalidation and error paths were checked. This coverage is partial and carries no accessibility certification.

## Public deployment checks

The production release of the [Hospital Intelligence System](https://hospitalintelligence.vercel.app) was checked against the accepted research outputs. These results describe the release checks, not ongoing monitoring.

| Check | Recorded outcome |
| --- | --- |
| Analytical responses | 815 of 815 matched the reference results |
| Financial comparisons | All 119 matched pairs verified |
| Responsive interface | 27 checks across nine destinations and three viewport sizes passed |
| Laboratory | 12 experiments covering 41 settings |
| Access | Anonymous application access worked and all 68 tested private-file paths were blocked |

The reference comparisons check consistency with the accepted implementation. They do not independently establish the accuracy of the original filings. Earlier local browser tests and the gallery document separate builds.

No installation, new browser benchmark or research pipeline run was part of preparing this source edition.
