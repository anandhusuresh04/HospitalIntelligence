# Architecture and evidence flow

[Project overview](../README.md) · [Build instructions](setup.md) · [Validation](validation.md)

## Two application boundaries

```mermaid
flowchart TB
  subgraph Local research environment
    A[Python ingestion and checks] --> B[SQLite release]
    B --> C[Named queries and accepted results]
    C --> D[Windows read-only service]
    D --> E[Local interface shown in gallery]
  end
  subgraph Separate private candidate
    F[Restricted snapshot] --> G[Python API]
  end
  subgraph Repository
    H[React and TypeScript client] --> I[ECharts and evidence panels]
    J[Design tokens and font assets] --> I
  end
  G -. Same-origin API required .-> H
```

The local application reads an authenticated release, research results and evidence registers. Its Windows service uses Uvicorn and a local query endpoint. File leases, directory notifications and release checks guard access to the protected input tree. A change can end the session. The local service can inspect a selected eligible utilization record under narrowly scoped permissions.

The separate hosting candidate uses a smaller private snapshot and a different API. Its integrity checks cannot reproduce the Windows file-watch mechanism. It withholds native drill-down, unrestricted facility search and narrative evidence detail. Restricted projections can still carry institutional identifiers. No backend or snapshot is included here.

## Follow a request in this repository

1. [Route state and data selection](../web/data.ts) turn a destination and its controls into requests. [Registry metadata](../web/registry.ts) supplies fixed questions and available settings.
2. [The client](../web/client.ts) obtains a session and proof, then binds requests to the session, generation, request ID and body digest. It checks response identity and rejects stale or mismatched work.
3. [Page components](../web/pages.tsx) and [reporting views](../web/main.tsx) display the result, its scope and available inspection actions. [Charts](../web/charts.tsx) and [figures](../web/figures.tsx) use Apache ECharts and the shared visual system.
4. **Verify** opens context for the current result. A summary can expose its method without granting inspection of an underlying row. The research library indexes 56 evidence entries and 22 registered findings. The population matrix covers 38 metrics across 10 cohorts, giving 380 combinations.

In the research environment Python handles normalization and analytical checks, SQL defines eligible projections, and SQLite stores the relational release. On the frontend TypeScript checks interface types, Ajv supports schema validation and Vite bundles the application. The build retains the reviewed validator module. The [notices script](../notices.mjs) assembles the attribution files alongside the build.
