-- Synthetic demonstration data — not actual hospital observations.
-- Which returns can be compared? Inputs are normalized whole units from sample.py.
-- One roster row per site, one filing per source position (duplicates allowed),
-- and at most one operations return per site for the target calendar year.
-- Structural constraints protect keys. Analytical exclusions remain inspectable.
-- Licence and service flags represent prior screening, not a campus crosswalk.

PRAGMA foreign_keys = ON;

CREATE TABLE sites (
    site TEXT PRIMARY KEY CHECK (site GLOB 'DEMO_[A-Z]*'
        AND substr(site, 6) NOT GLOB '*[^A-Z]*'),
    general_service INTEGER NOT NULL CHECK (general_service IN (0, 1)),
    stable_licence INTEGER NOT NULL CHECK (stable_licence IN (0, 1))
) STRICT;

CREATE TABLE filings (
    source_row INTEGER PRIMARY KEY,
    site TEXT NOT NULL REFERENCES sites,
    product TEXT NOT NULL CHECK (product IN ('annual', 'rolling')),
    start_date TEXT,
    end_date TEXT,
    net INTEGER CHECK (abs(net) <= 1000000),
    other INTEGER CHECK (abs(other) <= 1000000),
    expense INTEGER CHECK (abs(expense) <= 1000000),
    income INTEGER CHECK (abs(income) <= 1000000)
) STRICT;

CREATE TABLE operations (
    site TEXT PRIMARY KEY REFERENCES sites,
    inpatient INTEGER NOT NULL CHECK (inpatient IN (0, 1)),
    census INTEGER CHECK (census >= 0),
    bed_days INTEGER CHECK (bed_days >= 0),
    discharges INTEGER CHECK (discharges >= 0),
    CHECK (inpatient = 1 OR (census IS NULL AND bed_days IS NULL AND discharges IS NULL))
) STRICT;

CREATE VIEW restricted_sites AS
SELECT site FROM sites WHERE general_service = 1 AND stable_licence = 1;
