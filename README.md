# Hospital Intelligence System

**[Open the live application](https://hospitalintelligence.vercel.app)** · [Compare reports](https://hospitalintelligence.vercel.app/reporting) · [Explore bed use](https://hospitalintelligence.vercel.app/operations) · [Run an experiment](https://hospitalintelligence.vercel.app/laboratory)

Independent research into California hospital operations, finances and clinical outcomes in 2024. Explore the selected study groups, change an assumption and inspect the evidence behind each result.

**Anandhu Suresh** · Data Analyst  |  [Portfolio](https://anandhusuresh.vercel.app/) · [LinkedIn](https://www.linkedin.com/in/anandhu-suresh-in/) · [GitHub](https://github.com/anandhusuresh04) · [Email](mailto:anandhu.suresh.dev@gmail.com)

## How often do two reports disagree about the same hospital?

California’s annual financial disclosures showed **41 operating losses**. The corresponding four-quarter reports showed **40**. Both counts came from the same 119 matched reporting pairs for calendar year 2024.

The totals differ by one. **Eleven pairs changed sign.** Six went from loss to surplus and five went the other way when I switched reporting products. Counting losses alone hid almost all the disagreement.

[Research findings](docs/analytical-findings.md) · [Run the analysis](analysis/README.md) · [Python](analysis/decomposition.py) · [SQL](analysis/sql/03_agreement.sql) · [Executed notebook](analysis/when-reports-disagree.ipynb)

[Methodology](docs/methodology.md) · [Statistical experiments](docs/statistical-experiments.md) · [Application gallery](docs/gallery.md) · [Architecture](docs/architecture.md)

![Reporting Observatory showing four discrepancy thresholds, matched loss frequencies, component offsets and the effect of changing coverage](docs/screenshots/reporting.jpg)

*Reporting Observatory · Local desktop application. The chart compares filings for the same year. Neither product serves as the ground truth.*

## Try the methods in Python and SQLite

**Synthetic demonstration data — not actual hospital observations.** From the repository root, run the investigation and its tests with Python 3.10+ and SQLite 3.37+. Both commands use the standard library.

```sh
python -B -X utf8 -m analysis
python -B -X utf8 -m unittest discover -s analysis/tests -v
```

Start with [the filing audit](analysis/sql/02_eligibility.sql). A repeated copy and a contradictory filing require different decisions. Then compare [strict screens](analysis/agreement.py) with sign changes. The [six-order waterfall](analysis/README.md#what-offsets-within-a-filing) shows how two large contributions can nearly cancel.

| Material | What you can do here | What stays separate |
| --- | --- | --- |
| California research | Inspect validated findings, definitions and genuine application captures | Recomputing results requires the governed data, pipeline and evidence registers. |
| [Synthetic examples](analysis/README.md) | Run Python and SQL, inspect the executed notebook and test mathematical properties offline | The fictional examples cannot reproduce California estimates. |
| [React frontend](docs/setup.md) | Inspect the code and build static assets with the locked dependencies | Interactive results require the separately deployed same-origin API. |

**Research scope.** The public app displays selected results. The repository excludes the production backend, research databases and credentials. The findings apply to the defined study groups and do not support clinical decisions or hospital rankings.

## The question behind the application

I wanted to know whether hospitals could use resources more efficiently while sustaining their finances and maintaining quality of care. California publishes utilization, financial and clinical measures that appear to fit together. A hospital identifier, however, can refer to a site in one file and a reporting organization covering several sites in another.

I could verify dates and identifiers. I could not establish a common reporting boundary across all three domains. I kept the analyses separate and built an interface where readers can inspect **who qualifies, what gets counted and which assumptions change the answer**.

### Would a large-gap screen catch the sign changes?

A rule that flags absolute margin gaps **strictly above 5 percentage points** selects 31 of the 119 pairs. It catches nine sign changes and misses two. A reviewer interested in losses needs a separate sign check, even when the two margins are close.

![Discrepancy screen with the five-point cutoff selected and a separate count of missed reversals](docs/screenshots/thresholds.jpg)

### What changes when the denominator changes?

| Question | Eligible population | Result | What changes |
| --- | --- | --- | --- |
| How much licensed capacity was used? | 223 restricted sites | 49.606% equal-site mean · 58.152% weighted by licensed bed-days | Larger exposures receive more weight. Staffed capacity remains unknown. |
| Was the average margin positive? | 218 eligible four-quarter filings | −0.756% equal-filing mean · +3.348% revenue-weighted | A dollar of revenue and a filing give different answers. |
| Does exceeding the reference imply an adverse rating? | 218 reportable heart-failure records | 79 of 96 above the 2.5% reference were rated *As Expected* | A numerical comparison cannot reproduce the publisher’s classification. |

The two populations of 218 qualify independently. Their equal counts provide no basis for joining the records. The [case study](docs/analytical-findings.md) separates changes in reporting product from changes in coverage and shows how offsetting financial components can conceal larger differences.

## From public reports to inspectable results

I selected the California Department of Health Care Access and Information (HCAI) after comparing the availability of common reporting periods, facility keys and definitions. The [source guide](docs/data-sources.md) identifies the facility snapshots, utilization workbook, annual disclosures, four-quarter aggregate and mortality release.

1. **Preserve the source.** Python recorded acquisition details and file hashes. Staging retained worksheet positions, original values and the relationship between duplicate clinical rows and their canonical observations.
2. **Establish eligibility.** SQLite views apply measure-specific rules. The financial comparison requires a unique identifier match and identical full calendar dates. A site can qualify for one measure and fail another.
3. **Test the interpretation.** I compared distributions, equal and weighted means, matched margins, alternative screens, component substitutions and common revenue mixes. The [methodology](docs/methodology.md) includes the relational logic and formulas.
4. **Keep the evidence close.** The interface connects a result to its population, method, source and limits. Changing scope can invalidate the current finding. A withheld value stays withheld.

## A guided investigation

The [live application](https://hospitalintelligence.vercel.app) has nine destinations. The gallery shows the local research edition. Start with a research story, inspect its denominator and use **Verify** to see the evidence behind the current result.

| Destination | What to investigate |
| --- | --- |
| Research Observatory | Follow a finding into its analysis and check the scope of each domain. |
| Population Observatory | Compare eligible records, licence holds and teaching composition across cohorts. |
| Operational Intelligence | Contrast site and exposure weights, change bed groups and inspect stay measures or exposure flags. |
| Financial Intelligence | Compare margin estimators, gross deficits, influential filings and ownership scenarios. |
| Reporting Observatory | Separate gap size from sign, inspect component attribution and change the reporting population. |
| Investigation Laboratory | Change one assumption in a registered comparison, then restore the baseline. |
| Clinical Observatory | Examine case exposure and compare published heart-failure rates with rating categories in aggregate. |
| Facility Inspection | Review operational flags. Only the local research edition permits selected source-record inspection. The public app disables native records and unrestricted facility search. |
| Research and Evidence Library | Browse methods, findings and source metadata. Access to narrative details depends on the edition. |

The [Laboratory guide](docs/statistical-experiments.md) maps **12 experiments and 41 settings**, including the baselines. One example asks whether the apparent ownership contrast survives the omission of extreme margins.

![Investigation Laboratory showing the low-revenue ownership comparison with the arm extremes omitted](docs/screenshots/laboratory.jpg)

## Engineering and verification

![California HCAI reports pass through Python checks and SQLite eligibility rules. A read-only snapshot powers the Python API and React charts on Vercel.](docs/architecture.svg)

**Public deployment.** Vercel serves the React frontend and Python API together. The API reads a fixed SQLite snapshot and supporting tables. Production checks matched all 815 reference responses and covered 119 filing pairs and 27 layout checks across nine destinations. [Verification details](docs/validation.md)

**Local benchmarks.** The following timings describe the Windows research edition only.

The optimized Windows application authenticates protected files at startup and watches them throughout the session. In recorded local Chrome runs, median warm navigation fell from **1,551 ms to 163 ms**. Service preparation took longer. [Validation and performance](docs/validation.md) explains the timing method, the slower Reporting route and the limits of the small test.

The repository frontend expects a separately governed API. Its transport differs from the local application shown in the gallery. See the [architecture](docs/architecture.md) for the boundary and [setup](docs/setup.md) for the TypeScript, Vite and notice-generation steps.

## Repository guide

- **[Research definitions](docs/data-dictionary.md)** and **[limitations](docs/limitations.md)** explain units, exclusions, suppression and the claims the evidence supports.
- **[Gallery](docs/gallery.md)** contains genuine desktop, tablet and phone captures. Earlier local views are marked.
- **[web/](web/)** contains the interface, request handling, validation and charts. **[design/](design/)** holds the illustrations, typography and tokens. [Shared styles](style.css) set the visual foundation.
- **[package.json](package.json)** and **[package-lock.json](package-lock.json)** define the frontend build. **[notices/](notices/)** preserves software, font and [dataset credits](notices/sources.txt).

## About the author

**Anandhu Suresh · Data Analyst**

I framed the research questions, selected the data products, defined the comparison rules and directed the visual design. I investigated discrepancies, reviewed sensitivity results and made decisions about implementation, validation and disclosure. I used AI assistance for research support, coding, testing and documentation. The interpretation and decisions presented here are my responsibility.

[Portfolio](https://anandhusuresh.vercel.app/) · [LinkedIn](https://www.linkedin.com/in/anandhu-suresh-in/) · [GitHub](https://github.com/anandhusuresh04) · [anandhu.suresh.dev@gmail.com](mailto:anandhu.suresh.dev@gmail.com)

Independent research using California HCAI publications. No agency endorsement. Institutional identifiers remain in the source. No general licence is granted for the application, artwork or marks. Retain all third-party notices.
