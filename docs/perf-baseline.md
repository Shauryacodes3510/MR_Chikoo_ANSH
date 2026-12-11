# Chikoo Loading Performance Baseline

Measured on branch `perf/loading-overhaul` (base commit `10999a7`).

## Phase 0 Baseline (Full Curriculum)

- **Endpoint**: `GET /api/database/curriculum`
- **Status**: `200`
- **Payload size**: `943,821` bytes (`921.7 KB`)
- **Total response time**: `2604.4 ms`
- **Server DB timing (`Server-Timing`)**: `db;dur=2036` (`2036 ms`)
- **Modules**: `8`
- **Lessons**: `68`
- **Client boot marks (`window.__BOOT__`)**: Instrumented via `src/lib/bootMetrics.ts` (`boot:start`, `profile:done`, `curriculum:done`, `rewards:done`, `packs:done`, `splash:hidden`). Run the app in dev mode and inspect `window.__BOOT__` or console table for browser time-to-home.

## Phase 1 Comparison (Light Curriculum)

Measured with `npx tsx scripts/measure-curriculum.ts --light`:

- **Full (`GET /api/database/curriculum`)**: `943,821` bytes (`921.7 KB`), `2157.8 ms` (`Server-Timing: db;dur=1836`), `8` modules, `68` lessons
- **Light (`GET /api/database/curriculum?light=1`)**: `19,018` bytes (`18.6 KB`), `368.01 ms` (`Server-Timing: db;dur=346`), `8` modules, `68` lessons
- **Reduction**: `98.0%` smaller payload (~49.6x), `5.9x` faster total response time
