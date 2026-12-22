# Building the frontend

[Use the public application](https://hospitalintelligence.vercel.app) to explore the California results without installing anything. The instructions below build only the frontend. The production API and its data are deployed separately from this repository.

[Project overview](../README.md) · [Architecture](architecture.md) · [Verification scope](validation.md)

For the standalone Python and SQLite exercise, follow the [analytical guide](../analysis/README.md). No frontend setup is needed for that exercise.

## Prerequisites

Use Node.js and npm in a clean working copy. The locked Vite version specifies Node `^20.19.0 || >=22.12.0`. Choose a maintained compatible release and record the exact toolchain used. The project has no exact npm engine pin.

The recorded optimized local build used Node 24.24.0. The earlier hosting build used Node 24.14.0 with existing dependencies. npm 11.9.0 appears in a historical environment review. These are provenance details, not a recommendation to install an older toolchain.

The [manifest](../package.json) and [lockfile](../package-lock.json) pin React and React DOM 19.2.9, Apache ECharts 6.1.0, Ajv 8.20.0, TypeScript 5.9.3 and Vite 7.3.8.

## Build in a clean checkout

From the repository root, with permission to obtain the locked packages, run

```sh
npm ci
npm run build
```

The first command restores dependencies from the lockfile. The build runs TypeScript without emitting JavaScript, bundles the `web` entry through Vite and writes `sources.txt` and `notices.txt` into `web/dist/`. Start with an empty output directory because [Vite configuration](../web/vite.config.ts) leaves existing output in place. Source maps are disabled. The manifest defines no development-server script.

## What the output can do

The static output contains the browser application, styles, visual assets and notices. Deep links require the application shell. Preserve the API route when configuring a shell fallback.

The client requires a secure browser context and a separately authorized, same-origin service at `/api/index`. A GET establishes or checks the session. POST requests require bound session and request information. A static file server alone cannot supply these responses. The full local application's query transport differs from this interface.

Reproducing the California research requires the original source editions, governed processing code, SQLite release and evidence registers. Those materials remain separate. The synthetic exercise has no connection to the application, and the frontend has no sample-data bypass or automatic deployment workflow.
