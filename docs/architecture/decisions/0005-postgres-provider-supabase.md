# ADR-0005: Switch Postgres provider from Neon to Supabase

- **Status:** Accepted
- **Date:** 2026-05-15
- **Authors:** Architect / Product Owner

## Context

SPEC.md §2.1 and [[0001-stack-additions-and-version-bump]] locked Neon as the Postgres host. During ARCH-001 setup the Product Owner's local antivirus (Bitdefender) flagged `neon.tech` as malicious, blocking dashboard access and connection. Almost certainly a false positive, but it prevents local development against Neon. Switching providers is faster than chasing a Bitdefender false-positive ticket.

## Decision

Swap Neon for **Supabase Postgres**. Same Drizzle schema, same migrations workflow. Code-level changes:

- Drop `@neondatabase/serverless`, add `postgres` (postgres-js).
- [`lib/db/client.ts`](../../../lib/db/client.ts) uses `drizzle-orm/postgres-js` with `{ prepare: false, max: 1 }` — the Supabase Transaction Pooler doesn't support prepared statements.
- Two URLs in `.env.local`:
  - `DATABASE_URL` — Transaction Pooler (port 6543) used at runtime.
  - `DATABASE_DIRECT_URL` — Direct connection (port 5432) used by `drizzle-kit` for migrations.
- [`drizzle.config.ts`](../../../drizzle.config.ts) prefers `DATABASE_DIRECT_URL` for migration generation/apply.

## Alternatives considered

- **Whitelist neon.tech in Bitdefender, keep Neon** — possible, but adds a recurring papercut for any team member with the same AV and blocks dashboard browsing. Not worth it for a single user with no Neon-specific lock-in yet.
- **Xata** — keeps branching but newer, smaller community.
- **Vercel Marketplace Postgres** — meta-product, often resolves to Neon under the hood. Same problem.
- **Self-hosted on Fly/Railway** — more DX friction; defer until we have a real workload.

## Consequences

- **Lose:** Neon's per-PR database branching. We had cited this as a Neon advantage in [[0002-database-schema]]; in practice for an MVP with one Product Owner and a quarterly dataset cadence (SPEC.md §5.8) it's nice-to-have, not load-bearing. Per-PR data isolation now happens via a separate `staging` schema or a throwaway Supabase project on the free tier.
- **Lose:** the `@neondatabase/serverless` HTTP driver's edge-runtime compatibility. `postgres-js` works on Node runtime; if we later need edge routes we can swap to `@supabase/supabase-js` for those specific handlers.
- **Gain:** Supabase dashboard, optional auth/storage modules if scope ever shifts.
- **Gain:** unblocked local development today.

## References

- [SPEC.md §2.1](../../../SPEC.md)
- Supersedes the Neon choice in [[0001-stack-additions-and-version-bump]]; doesn't supersede the schema decisions in [[0002-database-schema]] (those remain valid — Postgres is Postgres).
- [`lib/db/client.ts`](../../../lib/db/client.ts) · [`drizzle.config.ts`](../../../drizzle.config.ts) · [`.env.example`](../../../.env.example)
