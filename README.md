# Closing Cost Calculator

US-focused closing cost calculator. MVP launch: TX, FL, CA, NY, PA (30 counties).

See [SPEC.md](./SPEC.md) for the full product + agent spec.
See [docs/architecture/decisions/](./docs/architecture/decisions/) for ADRs.

## Stack

Next.js 16 (App Router) · TypeScript strict · Tailwind 4 · shadcn/ui · Drizzle + Supabase (Postgres) · Vercel · Vitest · Playwright. Full rationale in [ADR-0001](./docs/architecture/decisions/0001-stack-additions-and-version-bump.md); Supabase swap rationale in [ADR-0005](./docs/architecture/decisions/0005-postgres-provider-supabase.md).

## Local dev

```bash
nvm use            # Node 22
pnpm install
cp .env.example .env.local   # fill in DATABASE_URL etc.
pnpm dev
```

## Commands

| Command                                                   | What                           |
| --------------------------------------------------------- | ------------------------------ |
| `pnpm dev`                                                | Dev server (Turbopack)         |
| `pnpm build`                                              | Production build               |
| `pnpm lint`                                               | ESLint                         |
| `pnpm typecheck`                                          | `tsc --noEmit`                 |
| `pnpm test`                                               | Vitest unit tests              |
| `pnpm test:e2e`                                           | Playwright (spawns dev server) |
| `pnpm format` / `pnpm format:check`                       | Prettier                       |
| `pnpm db:generate` / `pnpm db:migrate` / `pnpm db:studio` | Drizzle                        |

## Agent workflow

This repo is built by a team of specialized Claude agents per SPEC.md §3–§8. Each PR carries an `agent:<name>` label and follows the PR template in §4.4. The Product Owner approves merges at the quality gates in §9.
