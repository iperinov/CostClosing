# ADR-0001: Stack additions and Next.js version bump

- **Status:** Accepted
- **Date:** 2026-05-15
- **Authors:** Architect (scaffold) / Product Owner approval

## Context

SPEC.md §2.1 was authored when Next 15 and Claude Sonnet 4 were current. Today (2026-05-15) the live stack is Next 16.2, React 19.2, Tailwind 4, and Claude Opus 4.7 / Sonnet 4.6 / Haiku 4.5. The spec also leaves several pragmatic libraries unspecified that we'd otherwise pick up reactively during BUILD-001.

Per SPEC.md §3.2 the Architect Agent must not deviate from the stack without a written rationale. This ADR records the approved deviations made during ARCH-001.

## Decision

**Version updates** (current-equivalent of spec):

- Next.js: 15 → **16.2.6**
- React: 19 (spec implied) → **19.2.4**
- Tailwind: 4 (per CNA default)
- pnpm: 9 (spec implied) → **11.1.2**
- Node: 22 LTS (pinned via `.nvmrc`)

**Net-new dependencies (with rationale):**

| Pkg                                                                                       | Layer         | Why                                                                                                                                                                       |
| ----------------------------------------------------------------------------------------- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `shadcn/ui` + `radix-ui` + `class-variance-authority` + `lucide-react` + `tw-animate-css` | UI primitives | Spec asks for Radix Tooltip (SPEC.md §4.3 BUILD-004); shadcn is the standard delivery for accessible Radix-on-Tailwind components without runtime lock-in.                |
| `zod`                                                                                     | Validation    | Parse `data/**/*.json` and `/api/*` request bodies. Catches dataset-shape regressions at build time.                                                                      |
| `decimal.js-light`                                                                        | Numerics      | Currency precision in calculator summation. SPEC.md §4.2 made this optional; we take it up-front because silent rounding errors on closing-cost totals are trust-killers. |
| `next-mdx-remote`                                                                         | Content       | Renders `content/guides/*.mdx` for cornerstone articles.                                                                                                                  |
| `@sentry/nextjs`                                                                          | Observability | SPEC.md is silent on error monitoring. Calculator math errors in prod are P0; adding day one is cheap insurance. Disabled until `SENTRY_DSN` is set.                      |
| `clsx` + `tailwind-merge`                                                                 | Styling       | Standard pairing for conditional classnames.                                                                                                                              |
| `drizzle-orm` + `drizzle-kit` + `@neondatabase/serverless`                                | DB            | Per spec. `neon-http` driver chosen over `pg` for edge/serverless compatibility.                                                                                          |
| `@react-pdf/renderer`                                                                     | PDF           | Per spec (BUILD-007).                                                                                                                                                     |
| `vitest` + `@vitejs/plugin-react` + `jsdom` + `@testing-library/*`                        | Tests         | Per spec.                                                                                                                                                                 |
| `@playwright/test`                                                                        | E2E           | Per spec.                                                                                                                                                                 |
| `prettier` + `prettier-plugin-tailwindcss`                                                | Formatting    | Standard; sorts Tailwind classes.                                                                                                                                         |

## Alternatives considered

- **Stay on Next 15.x** — possible, but the ecosystem has moved on; React 19.2 features (improved Suspense, `use()` in client components) materially help calculator UX work in BUILD-003/004.
- **Skip `decimal.js-light` until precision bites** — rejected. The cost of catching one wrong total in production exceeds the 2KB bundle cost.
- **Skip Sentry until launch** — rejected. We want telemetry on the first preview, not after first user reports a bug.
- **Use `pg` instead of `@neondatabase/serverless`** — rejected. We deploy to Vercel; the HTTP driver is one fewer thing to think about.

## Consequences

- SPEC.md §2.1 should be read as "current-equivalent of the locked stack." Future model-version references (SPEC.md §11.1: "Claude Sonnet 4") should be interpreted similarly.
- Bundle size budget per SPEC.md §2.8 (100KB content, 200KB calculator) remains the same; Sentry's `tunneling` setup and tree-shaken Radix imports must keep us within that limit. BUILD-016 will verify.
- pnpm 11's strict build-script policy means new native deps require an entry in `pnpm-workspace.yaml`. See [`pnpm-workspace.yaml`](../../../pnpm-workspace.yaml).

## References

- [SPEC.md §2.1](../../../SPEC.md)
- [SPEC.md §3.2 — Architect Agent constraints](../../../SPEC.md)
- Related: [[0002-database-schema]] · [[0003-calculator-types]] · [[0004-affiliate-redirector]]
