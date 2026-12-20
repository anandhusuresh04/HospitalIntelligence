-- Synthetic demonstration data — not actual hospital observations.
-- Does a large gap identify every loss reversal? One exact restricted pair
-- per site, then one row per screen. A zero margin is neither gain nor loss.
-- Compare integer cross-products to avoid floating-point cutoff errors.
-- Input bounds from the schema keep the products within signed 64-bit range.
-- These cutoffs describe workload. None defines accounting materiality.

CREATE VIEW pairs AS
WITH joined AS (
    SELECT a.site, a.margin_pct AS annual_pct, q.margin_pct AS rolling_pct,
           a.income AS annual_income, q.income AS rolling_income,
           100 * (q.income * a.revenue - a.income * q.revenue) AS gap_num,
           a.revenue * q.revenue AS gap_den
    FROM restricted_filings AS a
    INNER JOIN restricted_filings AS q
        ON a.site = q.site AND a.start_date = q.start_date AND a.end_date = q.end_date
    WHERE a.product = 'annual' AND q.product = 'rolling'
)
SELECT *, 1.0 * gap_num / gap_den AS gap_pp,
       1.0 * abs(gap_num) / gap_den AS absolute_pp,
       CASE WHEN annual_income < 0 THEN 'loss'
            WHEN annual_income > 0 THEN 'gain' ELSE 'neutral' END AS annual_sign,
       CASE WHEN rolling_income < 0 THEN 'loss'
            WHEN rolling_income > 0 THEN 'gain' ELSE 'neutral' END AS rolling_sign,
       annual_income * rolling_income < 0 AS reversal
FROM joined;

CREATE VIEW screens AS
WITH cuts(half_points) AS (VALUES (1), (2), (4), (10)),
flags AS (
    SELECT half_points, site, reversal,
           2 * abs(gap_num) > half_points * gap_den AS flagged
    FROM cuts CROSS JOIN pairs
)
SELECT half_points / 2.0 AS cutoff_pp, COUNT(*) AS pairs,
       SUM(flagged) AS selected, SUM(flagged AND reversal) AS detected,
       SUM(NOT flagged AND reversal) AS missed
FROM flags GROUP BY half_points;

-- The second step changes membership within the same reporting product.
CREATE VIEW loss_bridge AS
WITH arms AS (
    SELECT site, product, income,
           CASE WHEN NOT EXISTS (SELECT 1 FROM pairs AS p WHERE p.site = f.site)
                THEN CASE WHEN product = 'annual' THEN 'annual only' ELSE 'additional' END
                ELSE 'matched' END AS arm
    FROM restricted_filings AS f
)
SELECT product, arm, COUNT(DISTINCT site) AS sites, SUM(income < 0) AS losses,
       100.0 * SUM(income < 0) / NULLIF(COUNT(*), 0) AS loss_pct
FROM arms GROUP BY product, arm;
