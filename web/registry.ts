// Display metadata from the authenticated registry. No paths or analytical values.
export const definitions:Record<string,{method:string,test:string}>={
 "evidence.catalog": {
  "method": "Search approved titles and keys only. Null date if undated. Stable key order.",
  "test": "T2"
 },
 "evidence.detail": {
  "method": "Return curated plain text for a single allowlisted key. Bind response scope to invoking result in inspector.",
  "test": "T3"
 },
 "population.members": {
  "method": "Exact membership flag true only. Overlaps stay separate. Include rule from cohorts by key.",
  "test": "T4"
 },
 "population.composition": {
  "method": "Accepted marginal distributions by single attribute including unknown. held is fixed provisional minus restricted exhibit only.",
  "test": "T5"
 },
 "population.coverage": {
  "method": "Use authenticated counts for requested key, verify against named access.query. Append Phase02 stages only where funnel key exists. No inferred residual reasons.",
  "test": "T6"
 },
 "operations.distribution": {
  "method": "Phase02 marginal five-number summary for suffix and product. Show full extremes.",
  "test": "T7"
 },
 "operations.weight": {
  "method": "Same lineage and period. Census over licensed bed-days times 100 or census over discharges. Compare to site mean and median. Scope every omission.",
  "test": "T8"
 },
 "operations.capacity": {
  "method": "joint only. Between=sum (group exposure share minus site share) times (group mean minus overall mean). Within=sum exposure share times group weighted-minus-mean. Retain cut ties in lower band.",
  "test": "T9"
 },
 "operations.stay": {
  "method": "Return stored band and stress rows. Compare derived_alos scenario all by separate operations.weight calls and published_alos via distribution. No redefined service subsets.",
  "test": "T10"
 },
 "operations.rounding": {
  "method": "F4 fixed mismatch counts from four diff flags on complete pairs. Numerical reconstruction only.",
  "test": "T11"
 },
 "operations.anomaly": {
  "method": "Only above100 True or nonzero known exposure difference. Same site with eligible metric. Flag, never auto-delete.",
  "test": "T12"
 },
 "finance.distribution": {
  "method": "One product and suffix. Six financial fields per product only. Preserve signed extremes.",
  "test": "T13"
 },
 "finance.summary": {
  "method": "Negative income over eligible positive-revenue margins. Exposure weighted by operating revenue. Accepted robust scenarios only.",
  "test": "T14"
 },
 "finance.deficit": {
  "method": "metric deficit, descending gross loss magnitude, stored position, never label institutions. Top decile rounds up on loss count.",
  "test": "T15"
 },
 "finance.influence": {
  "method": "Serve accepted leave-one-out minus baseline effects only. Highlight one row without rerunning. F13 source-wide remains fixed only.",
  "test": "T16"
 },
 "finance.ownership": {
  "method": "Revenue band 1, rolling, investor minus nonprofit. Last option selects omitted=106184008 only. Split ties half. Hold arm under five. Public outside comparison.",
  "test": "T17"
 },
 "clinical.exposure": {
  "method": "Below versus at least cut, same reportable HF cohort. Count zero observed deaths, no reconstruction.",
  "test": "T25"
 },
 "clinical.rating": {
  "method": "volume all, publisher RAMR below/equal/above 2.5 percent vs rating. As_Expected maps to As Expected. Totals from band all.",
  "test": "T26"
 }
}
export const labs=[
 {
  "id": "eligibility",
  "operation": "population.coverage",
  "question": "How much coverage survives?",
  "changing": "cohort",
  "baseline_first": "restricted provisional source",
  "fixed": "operations.beds",
  "interpretation": "Compare availability, never pool"
 },
 {
  "id": "composition",
  "operation": "population.composition",
  "question": "Who is held out?",
  "changing": "cohort",
  "baseline_first": "restricted held",
  "fixed": "teaching",
  "interpretation": "Compare composition, selection unresolved"
 },
 {
  "id": "weighting",
  "operation": "operations.weight",
  "question": "Does dominant exposure matter?",
  "changing": "scenario",
  "baseline_first": "all omit_largest_weight omit_above100",
  "fixed": "licensed_pct",
  "interpretation": "Sensitivity only"
 },
 {
  "id": "capacity",
  "operation": "operations.capacity",
  "question": "How much depends on grouping?",
  "changing": "scheme",
  "baseline_first": "primary lower upper thirds quartiles",
  "fixed": "joint",
  "interpretation": "Compare between and within parts"
 },
 {
  "id": "stay",
  "operation": "operations.stay",
  "question": "Is the high-low contrast sensitive to service scope?",
  "changing": "cohort",
  "baseline_first": "restricted provisional source",
  "fixed": "stress omit_0",
  "interpretation": "Read mean against median"
 },
 {
  "id": "estimator",
  "operation": "finance.summary",
  "question": "Do estimates agree?",
  "changing": "stat",
  "baseline_first": "mean median weighted trim10",
  "fixed": "rolling all",
  "interpretation": "Compare location at fixed n"
 },
 {
  "id": "concentration",
  "operation": "finance.deficit",
  "question": "What changes with top count?",
  "changing": "stat",
  "baseline_first": "top10 top_decile",
  "fixed": "annual deficit",
  "interpretation": "Use corresponding finance.summary shares"
 },
 {
  "id": "influence",
  "operation": "finance.influence",
  "question": "Can one omission reverse the mean?",
  "changing": "product",
  "baseline_first": "annual rolling",
  "fixed": "all versus stored deletion series",
  "interpretation": "Separate filing sets, no manual deletion"
 },
 {
  "id": "ownership",
  "operation": "finance.ownership",
  "question": "Is the positive low-band contrast stable?",
  "changing": "scenario",
  "baseline_first": "all omit_conflicts omit_arm_extremes omit_106184008",
  "fixed": "rolling band 1",
  "interpretation": "Fragile contrast, no effect established"
 },
 {
  "id": "screen",
  "operation": "reporting.screen",
  "question": "What does each threshold miss?",
  "changing": "threshold",
  "baseline_first": "5 0.5 1 2",
  "fixed": "restricted",
  "interpretation": "Sign and size differ"
 },
 {
  "id": "selection",
  "operation": "reporting.standard",
  "question": "Does common revenue mix close the gap?",
  "changing": "stat",
  "baseline_first": "observed std_gap",
  "fixed": "revenue",
  "interpretation": "No imputation"
 },
 {
  "id": "exposure",
  "operation": "clinical.exposure",
  "question": "Where are zero counts seen?",
  "changing": "cut",
  "baseline_first": "25 50 75 100 150 200 300",
  "fixed": "reportable HF",
  "interpretation": "Volume limits interpretation"
 }
]
export const findings=[
 {
  "id": "Phase02.F1",
  "title": "Population eligibility and composition",
  "domain": "population"
 },
 {
  "id": "Phase02.F2",
  "title": "Capacity weighting explanation",
  "domain": "operations"
 },
 {
  "id": "Phase02.F3",
  "title": "ALOS population sensitivity",
  "domain": "operations"
 },
 {
  "id": "Phase02.F4",
  "title": "Published vs derived ALOS rounding",
  "domain": "operations"
 },
 {
  "id": "Phase02.F5",
  "title": "Deficit concentration",
  "domain": "finance"
 },
 {
  "id": "Phase02.F6",
  "title": "Estimator and loss comparison",
  "domain": "finance"
 },
 {
  "id": "Phase02.F7",
  "title": "Reporting population bridge",
  "domain": "reporting"
 },
 {
  "id": "Phase02.F8",
  "title": "Paired threshold and sign screening",
  "domain": "reporting"
 },
 {
  "id": "Phase02.F9",
  "title": "Pilot versus wider disagreement",
  "domain": "reporting"
 },
 {
  "id": "Phase02.F10",
  "title": "HF case-volume and zero deaths",
  "domain": "clinical"
 },
 {
  "id": "Phase02.F11",
  "title": "HF publisher rating vs reference",
  "domain": "clinical"
 },
 {
  "id": "Phase02.F12",
  "title": "Fragile ownership reversal",
  "domain": "finance"
 },
 {
  "id": "Phase02.F13",
  "title": "Influence of extreme margin",
  "domain": "finance"
 },
 {
  "id": "Phase03.A1",
  "title": "Magnitude and loss-sign screening",
  "domain": "reporting"
 },
 {
  "id": "Phase03.A2",
  "title": "Financial component anatomy and cancellation",
  "domain": "reporting"
 },
 {
  "id": "Phase03.B1",
  "title": "Population standardization",
  "domain": "reporting"
 },
 {
  "id": "Phase03.C1",
  "title": "Robust estimator / influence",
  "domain": "finance"
 },
 {
  "id": "Phase03.C2",
  "title": "Gross deficit concentration",
  "domain": "finance"
 },
 {
  "id": "Phase03.D1",
  "title": "Capacity weighting anatomy",
  "domain": "operations"
 },
 {
  "id": "Phase03.D2",
  "title": "Length-of-stay tail investigation",
  "domain": "operations"
 },
 {
  "id": "Phase03.E1",
  "title": "Ownership robustness",
  "domain": "finance"
 },
 {
  "id": "Phase03.F1",
  "title": "Clinical exposure and publisher rating",
  "domain": "clinical"
 }
]
export const options={
 "evidence.catalog": {
  "category": [
   "all",
   "findings",
   "questions",
   "methods",
   "contracts",
   "cohorts",
   "sources",
   "decisions",
   "rejected",
   "checks",
   "receipts",
   "reports",
   "governance"
  ],
  "q": "?text",
  "page": "1..100"
 },
 "evidence.detail": {
  "key": "@catalog"
 },
 "population.members": {
  "cohort": [
   "restricted",
   "source",
   "provisional",
   "frame",
   "sample",
   "diagnostic",
   "specialist",
   "mixed",
   "unresolved",
   "excluded"
  ],
  "page": "1..100"
 },
 "population.composition": {
  "cohort": [
   "restricted",
   "provisional",
   "source",
   "held"
  ],
  "attribute": [
   "teaching",
   "owner",
   "native_type",
   "size"
  ]
 },
 "population.coverage": {
  "metric": [
   "operations.beds",
   "annual.acute_days",
   "annual.acute_discharges",
   "annual.discharges",
   "annual.expense",
   "annual.income",
   "annual.margin",
   "annual.net",
   "annual.other",
   "annual.patient_days",
   "annual.reported",
   "annual.revenue",
   "clinical.cases",
   "clinical.deaths",
   "clinical.ramr",
   "clinical.rating",
   "comparison.discharges",
   "comparison.expense",
   "comparison.income",
   "comparison.margin",
   "comparison.net",
   "comparison.other",
   "comparison.patient_days",
   "comparison.revenue",
   "operations.bed_days",
   "operations.census",
   "operations.derived_alos",
   "operations.discharges",
   "operations.licensed_pct",
   "operations.published_alos",
   "rolling.discharges",
   "rolling.expense",
   "rolling.income",
   "rolling.margin",
   "rolling.net",
   "rolling.other",
   "rolling.patient_days",
   "rolling.revenue"
  ],
  "cohort": [
   "restricted",
   "source",
   "provisional",
   "frame",
   "sample",
   "diagnostic",
   "specialist",
   "mixed",
   "unresolved",
   "excluded"
  ]
 },
 "operations.distribution": {
  "metric": [
   "operations.licensed_pct",
   "operations.bed_days",
   "operations.beds",
   "operations.census",
   "operations.derived_alos",
   "operations.discharges",
   "operations.published_alos"
  ],
  "cohort": [
   "restricted",
   "provisional",
   "source"
  ]
 },
 "operations.weight": {
  "metric": [
   "operations.licensed_pct",
   "operations.derived_alos"
  ],
  "cohort": [
   "restricted",
   "provisional",
   "source"
  ],
  "scenario": [
   "all",
   "joint_all",
   "omit_largest_weight",
   "omit_above100"
  ]
 },
 "operations.capacity": {
  "scheme": [
   "primary",
   "lower",
   "upper",
   "thirds",
   "quartiles"
  ]
 },
 "operations.stay": {
  "cohort": [
   "restricted",
   "provisional",
   "source"
  ]
 },
 "operations.rounding": {},
 "operations.anomaly": {
  "page": "1..100"
 },
 "finance.distribution": {
  "metric": [
   "annual.margin",
   "annual.expense",
   "annual.income",
   "annual.net",
   "annual.other",
   "annual.revenue",
   "rolling.expense",
   "rolling.income",
   "rolling.margin",
   "rolling.net",
   "rolling.other",
   "rolling.revenue"
  ],
  "cohort": [
   "restricted",
   "provisional",
   "source"
  ]
 },
 "finance.summary": {
  "product": [
   "annual",
   "rolling"
  ],
  "scenario": [
   "all",
   "omit_top10_revenue",
   "above_p10",
   "bottom_decile",
   "omit_kaiser"
  ]
 },
 "finance.deficit": {
  "product": [
   "annual",
   "rolling"
  ]
 },
 "finance.influence": {
  "product": [
   "annual",
   "rolling"
  ]
 },
 "finance.ownership": {
  "scenario": [
   "all",
   "omit_conflicts",
   "omit_arm_extremes",
   "omit_106184008"
  ]
 },
 "clinical.exposure": {
  "cut": [
   "25",
   "50",
   "75",
   "100",
   "150",
   "200",
   "300"
  ]
 },
 "clinical.rating": {}
} as const
