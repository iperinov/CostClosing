# `lib/` — Business logic and infrastructure

- `lib/calculator/` — Pure functions. `buyer.ts`, `seller.ts`, and per-fee modules under `fees/`. **No React, no DB, no I/O.** Tested in `tests/unit/calculator/`.
- `lib/data/` — Data access layer over `lib/db/`. Reads typed state/county records.
- `lib/db/` — Drizzle schema, client, migrations. Schema changes require an ADR.
- `lib/utils/` — Cross-cutting helpers (`cn`, currency/percent formatters, URL helpers).

Anything imported by both server and edge runtimes must be runtime-agnostic. No `next/headers`, no Node-only APIs unless server-only.
