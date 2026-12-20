-- Synthetic demonstration data — not actual hospital observations.
-- Does a typical site resemble a typical unit of exposure? Inputs are eligible
-- filings and scheduled operations returns. An absent denominator blocks only
-- its own ratio. Utilization above 100% remains visible, without a staffing claim.

CREATE VIEW activity AS
SELECT o.*,
       CASE WHEN NOT inpatient THEN 'not applicable'
            WHEN census IS NULL THEN 'missing census'
            WHEN bed_days IS NULL THEN 'missing exposure'
            WHEN bed_days = 0 THEN 'zero exposure'
            ELSE 'eligible' END AS use_status,
       100.0 * census / NULLIF(bed_days, 0) AS utilization_pct,
       1.0 * census / NULLIF(discharges, 0) AS stay_days,
       CASE WHEN bed_days > 0 THEN census > bed_days END AS above_capacity
FROM operations AS o JOIN restricted_sites USING (site);

-- Rank individual ratios within the selected group to obtain the middle
-- observation(s). The two populations overlap and must never be summed.
CREATE VIEW estimates AS
WITH measures AS (
    SELECT site, product AS measure, income AS numerator, revenue AS exposure
    FROM eligible
    UNION ALL
    SELECT site, 'utilization', census, bed_days
    FROM operations WHERE inpatient AND census IS NOT NULL AND bed_days > 0
), cohorts AS (
    SELECT 'source' AS population, * FROM measures
    UNION ALL
    SELECT 'restricted', m.* FROM measures AS m JOIN restricted_sites USING (site)
), ranked AS (
    SELECT *, 100.0 * numerator / exposure AS pct,
           ROW_NUMBER() OVER (
               PARTITION BY population, measure ORDER BY 1.0 * numerator / exposure, site
           ) AS position,
           COUNT(*) OVER (PARTITION BY population, measure) AS n
    FROM cohorts
)
SELECT population, measure, COUNT(*) AS observations,
       AVG(pct) AS equal_mean,
       AVG(CASE WHEN position IN ((n + 1) / 2, (n + 2) / 2) THEN pct END) AS median_pct,
       100.0 * SUM(numerator) / NULLIF(SUM(exposure), 0) AS pooled_pct,
       100.0 * SUM(numerator) / NULLIF(SUM(exposure), 0) - AVG(pct) AS shift_pp
FROM ranked GROUP BY population, measure;
