# `app/` — Next.js App Router

All page, layout, and route handlers. Conventions:

- **Server Components by default.** Add `'use client'` only when interactivity requires it.
- Programmatic pages (state/county/guide) read from `lib/data/` and `data/` JSON.
- API routes live under `app/api/*/route.ts`. The affiliate redirector is `app/go/[partner]/route.ts`.
- Each new dynamic segment needs static params generation if it should ship in the sitemap.

Owner: Builder Agent (weeks 2–6). Scaffold by Architect Agent (week 1).
