# ADR-0004: Affiliate redirector

- **Status:** Accepted (scaffold), full impl in BUILD-005
- **Date:** 2026-05-15
- **Authors:** Architect

## Context

SPEC.md §2.9 + ARCH-006 require a `/go/[partner]?src=[location]&v=[variant]` endpoint that 302s to a partner URL while logging the click. The endpoint is the monetization measurement spine — every affiliate impression eventually hits it.

## Decision

Implement as a Next.js Route Handler at [`app/go/[partner]/route.ts`](../../../app/go/[partner]/route.ts):

1. Look up partner in `PARTNER_URLS`, sourced from env vars (`AFFILIATE_<PARTNER>_URL`).
2. (BUILD-005) Insert a row into `clicks` with `partner`, `source` (from `?src=`), `userAgent`, `referrer`.
3. 302 to the resolved partner URL, preserving any `v` variant tracking the partner expects.
4. Unknown partners return 404 — never a default redirect, to prevent open-redirect abuse.

Configuration is intentionally env-var driven (not DB) so partner URLs can be rotated per environment without a migration.

## Alternatives considered

- **Edge runtime** — preferred, but `clicks` insert via `@neondatabase/serverless` works in edge anyway. Defer the runtime decision to BUILD-005 once we measure cold-start cost.
- **Open redirect with allow-list query param** — rejected. SEO + security risk.
- **Track via Plausible custom event only** — rejected. We want first-party click data we own.

## Consequences

- New partner = new env var + entry in `PARTNER_URLS`. No migration.
- BUILD-005 owns the DB-insert step. Schema is already in place.

## References

- [SPEC.md §2.9 + §3.3 ARCH-006](../../../SPEC.md)
- [`app/go/[partner]/route.ts`](../../../app/go/[partner]/route.ts)
- Related: [[0002-database-schema]]
