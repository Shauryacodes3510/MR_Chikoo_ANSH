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

_To be recorded after Phase 1 implementation._
