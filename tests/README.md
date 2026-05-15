# `tests/`

- `tests/unit/` — Vitest unit tests. Mirrors source tree (`tests/unit/calculator/*` for `lib/calculator/*`).
- `tests/e2e/` — Playwright end-to-end tests. Excluded from `tsc` (separate runtime).
- `tests/benchmarks/` — Reference-benchmark runner that validates calculator output against `data/reference-benchmarks.json`.

Commands: `pnpm test`, `pnpm test:watch`, `pnpm test:e2e`.

The QA Agent (SPEC.md §8) writes reports to `qa-reports/`, not here.
