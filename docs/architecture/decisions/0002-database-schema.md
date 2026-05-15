# ADR-0002: Database schema (initial)

- **Status:** Accepted
- **Date:** 2026-05-15
- **Authors:** Architect

## Context

The dataset is the product (Appendix A.1). The schema must encode state-level and county-level fee rules with auditability, allow proposal-vs-production separation, and capture click + email-capture telemetry. The spec lays out the target schema in SPEC.md §2.3 — this ADR records why it stays that way.

## Decision

Implement the tables from SPEC.md §2.3 verbatim in [`lib/db/schema.ts`](../../../lib/db/schema.ts). Drizzle on Postgres via Neon HTTP. Migrations live in `lib/db/migrations/` and are generated with `pnpm db:generate`.

Key shape choices preserved from the spec:

- `states.code` (2-char) and `counties.fipsCode` (5-char) as natural primary keys. Stable, human-readable, externally meaningful.
- `decimal(p, s)` for rates and dollar amounts. Never floats.
- `jsonb` only where shape is intentionally polymorphic: `title_insurance_rates.tiers`, `dataset_audit_log.old_value`/`new_value`, `email_captures.calculator_context`.
- Audit log is append-only by convention; no DB-level prevention, enforced in app code.
- `clicks` and `email_captures` are first-party tables, not third-party-only — we own the funnel data.

## Alternatives considered

- **Use FIPS as integer** — rejected. Leading zeros matter (e.g. `06037` is LA County). String wins.
- **Store rates as floats** — rejected. Subtle drift on summation undermines trust.
- **Single `fees` table polymorphic by `kind`** — rejected. Spec already splits transfer/recording/title/lender into typed columns/tables; loss of type safety isn't worth the flexibility.

## Consequences

- New fields require both a Drizzle schema change and a generated migration. The Architect Agent owns these; Builder Agent should not modify schema (SPEC.md §4.2).
- Reviewer Agent reads (read-only) from this schema and from `data/reference-benchmarks.json` for math validation (SPEC.md §6.3).

## References

- [SPEC.md §2.3](../../../SPEC.md)
- [`lib/db/schema.ts`](../../../lib/db/schema.ts)
- [`lib/db/client.ts`](../../../lib/db/client.ts)
- Related: [[0001-stack-additions-and-version-bump]]
