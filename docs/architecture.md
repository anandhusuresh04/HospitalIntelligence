# Architecture and evidence flow

[Project overview](../README.md) · [Build instructions](setup.md) · [Validation](validation.md)

## From source reports to the live app

![California HCAI reports pass through Python checks and SQLite eligibility rules. A read-only snapshot powers the Python API and React charts on Vercel.](architecture.svg)

The [public application](https://hospitalintelligence.vercel.app) serves a React and TypeScript interface and a Python ASGI function from one Vercel project. The function uses a fixed, read-only SQLite snapshot and supporting CSV and JSON files. The browser receives scoped analytical responses. A data update requires a new release.

## Local research edition

The local application reads an authenticated release, research results and evidence registers. Its Windows service uses Uvicorn and a local query endpoint. File leases, directory notifications and release checks guard access to the protected input tree. A change can end the session. The local service can inspect a selected eligible utilization record under narrowly scoped permissions.

## Public edition and repository

The hosted service uses a different API from the local edition. Its integrity checks cannot reproduce the Windows file-watch mechanism. It withholds native drill-down, unrestricted facility search and narrative evidence detail. Restricted projections can still carry institutional identifiers. No backend or snapshot is included here.

## Follow a request in this repository

1. [Route state and data selection](../web/data.ts) turn a destination and its controls into requests. [Registry metadata](../web/registry.ts) supplies fixed questions and available settings.
2. [The client](../web/client.ts) obtains a session and proof, then binds requests to the session, generation, request ID and body digest. It checks response identity and rejects stale or mismatched work.
3. [Page components](../web/pages.tsx) and [reporting views](../web/main.tsx) display the result, its scope and available inspection actions. [Charts](../web/charts.tsx) and [figures](../web/figures.tsx) use Apache ECharts and the shared visual system.
4. **Verify** opens context for the current result. A summary can expose its method without granting inspection of an underlying row. The research library indexes 56 evidence entries and 22 registered findings. The population matrix covers 38 metrics across 10 cohorts, giving 380 combinations.

In the research environment Python handles normalization and analytical checks, SQL defines eligible projections, and SQLite stores the relational release. On the frontend TypeScript checks interface types, Ajv supports schema validation and Vite bundles the application. The build retains the reviewed validator module. The [notices script](../notices.mjs) assembles the attribution files alongside the build.
