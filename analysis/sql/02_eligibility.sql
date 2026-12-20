-- Synthetic demonstration data — not actual hospital observations.
-- Which normalized filings survive? One decision per input position.
-- Compare all versions BEFORE accepting a copy. GROUP BY keeps missing amounts
-- together without treating null as zero. Each reason is the first blocker.
-- An exact year match cannot establish equivalent consolidation boundaries.

CREATE VIEW filing_audit AS
WITH versions AS (
    SELECT site, product, start_date, end_date, net, other, expense, income,
           MIN(source_row) AS first_row
    FROM filings
    GROUP BY site, product, start_date, end_date, net, other, expense, income
), keys AS (
    SELECT site, product, start_date, end_date, COUNT(*) AS variants,
           MIN(first_row) AS first_row
    FROM versions
    GROUP BY site, product, start_date, end_date
)
SELECT f.*, net + other AS revenue,
       CASE
           WHEN variants > 1 THEN 'conflicting versions'
           WHEN source_row <> first_row THEN 'duplicate copy'
           WHEN f.start_date IS NULL OR f.end_date IS NULL
             OR date(f.start_date, '+0 days') IS NOT f.start_date
             OR date(f.end_date, '+0 days') IS NOT f.end_date
             OR f.start_date > f.end_date THEN 'invalid date'
           WHEN f.start_date <> '2032-01-01' OR f.end_date <> '2032-12-31'
                THEN 'other period'
           WHEN net IS NULL OR other IS NULL OR expense IS NULL OR income IS NULL
                THEN 'missing amount'
           WHEN net + other - expense <> income THEN 'income mismatch'
           WHEN net + other <= 0 THEN 'nonpositive revenue'
           ELSE 'eligible'
       END AS decision
FROM filings AS f
JOIN keys AS k ON k.site = f.site AND k.product = f.product
              AND k.start_date IS f.start_date AND k.end_date IS f.end_date;

CREATE VIEW eligible AS
SELECT *, 100.0 * income / NULLIF(revenue, 0) AS margin_pct
FROM filing_audit WHERE decision = 'eligible';

CREATE VIEW restricted_filings AS
SELECT e.* FROM eligible AS e
WHERE EXISTS (SELECT 1 FROM restricted_sites AS r WHERE r.site = e.site);

-- Keep roster sites with no eligible return visible. A different fiscal
-- interval cannot fill the missing side of the calendar-year comparison.
CREATE VIEW coverage AS
SELECT s.site,
       CASE WHEN a.site IS NOT NULL AND q.site IS NOT NULL THEN 'paired'
            WHEN a.site IS NOT NULL THEN 'annual only'
            WHEN q.site IS NOT NULL THEN 'rolling only'
            ELSE 'neither' END AS status
FROM restricted_sites AS s
LEFT JOIN restricted_filings AS a ON a.site = s.site AND a.product = 'annual'
LEFT JOIN restricted_filings AS q ON q.site = s.site AND q.product = 'rolling';
