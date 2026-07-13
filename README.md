# Luxury Gemstone Platform

> High-level project overview and quick dashboard.
>
> **Documentation responsibilities (to avoid duplication & drift):**
>
> - **[`PROJECT_STATUS.md`](./PROJECT_STATUS.md) is the single source of truth for live status** (current phase, progress, active tasks, known issues, next milestone).
> - **This `README.md`** is a high-level overview + quick dashboard; the snapshot below **mirrors** `PROJECT_STATUS.md` and defers to it if they ever differ.
> - **[`ROADMAP.md`](./ROADMAP.md)** owns long-term planning, milestones, and future phases.

---

## Project Overview

A production-grade **luxury gemstone business platform**. It launches as a luxury portfolio and is architected to grow — without rebuilding — into a full platform (e-commerce, CRM, inventory, customer/dealer portals, AI search & chatbot, auctions, analytics, multi-language, multi-currency).

Built **open-source-first**, **CMS-agnostic** (Payload CMS is a replaceable adapter), **secure by design**, and **low recurring cost**.

---

## Status At A Glance

> 🔁 **Mirror of [`PROJECT_STATUS.md`](./PROJECT_STATUS.md)** (the canonical live-status file). If these ever disagree, `PROJECT_STATUS.md` wins.

| Field                 | Value                                                               |
| --------------------- | ------------------------------------------------------------------- |
| **Current version**   | `0.3.0`                                                             |
| **Current phase**     | Phase 1 — Luxury Portfolio + Full CMS ⚙️ _built; awaiting sign-off_ |
| **Overall progress**  | `~30%`                                                              |
| **Current milestone** | Phase 1 Quality Gate → Owner approval                               |
| **Project status**    | 🟢 lint/type/test/build green · ⏳ live CMS runtime needs a DB      |
| **Last updated**      | 2026-06-25                                                          |

### Phase Progress

- ✅ **Completed phases:**
  - Phase 0 — Foundations (monorepo, tooling, CI, architecture boundaries, design tokens, base app)
  - Phase 1 — Luxury Portfolio + Full CMS (Payload host `apps/cms`, 18 collections + 3 globals, media, page builder, RBAC) — _built; awaiting sign-off_
- ⏭️ **Upcoming phases:**
  - Phase 2 — Customer Accounts & Inquiries/CRM _(next)_
  - Phase 3 — Inventory & E-commerce
  - Phase 4 — Internationalization & Analytics
  - Phase 5 — AI Layer (Search & Chatbot)

> See [`ROADMAP.md`](./ROADMAP.md) for the full timeline.

---

## Technology Stack

| Layer                   | Choice                                                     |
| ----------------------- | ---------------------------------------------------------- |
| Language                | TypeScript (strict)                                        |
| Framework               | Next.js (App Router) + React                               |
| UI                      | Tailwind CSS + shadcn/ui + Radix                           |
| CMS / Admin (adapter)   | Payload CMS 3.0                                            |
| Database                | PostgreSQL                                                 |
| Media storage           | S3-compatible (Cloudflare R2 / MinIO)                      |
| Search                  | Postgres FTS → Meilisearch (future)                        |
| Edge / DNS / CDN / DDoS | Cloudflare (free tier)                                     |
| Hosting                 | Vercel free tier **or** self-hosted VPS (Coolify + Docker) |
| CI/CD                   | GitHub Actions                                             |

> Architecture follows **Hexagonal (Ports & Adapters)** — see [`ARCHITECTURE.md`](./ARCHITECTURE.md).

---

## Quick Links

| Document                                     | Purpose                                                           |
| -------------------------------------------- | ----------------------------------------------------------------- |
| [`PROJECT_STATUS.md`](./PROJECT_STATUS.md)   | **Current state** — first file to check when returning            |
| [`AI_CONTEXT.md`](./AI_CONTEXT.md)           | **AI onboarding** — read first by any AI session                  |
| [`PROJECT_MASTER.md`](./PROJECT_MASTER.md)   | Business vision, goals, requirements, design philosophy           |
| [`PROJECT_RULES.md`](./PROJECT_RULES.md)     | Permanent architectural contract (binding rules)                  |
| [`ARCHITECTURE.md`](./ARCHITECTURE.md)       | Final approved technical architecture                             |
| [`ROADMAP.md`](./ROADMAP.md)                 | Phases, objectives, timeline, dependencies                        |
| [`CHANGELOG.md`](./CHANGELOG.md)             | Versioned record of every completed phase                         |
| [`DEVELOPMENT_LOG.md`](./DEVELOPMENT_LOG.md) | Engineering diary (full history)                                  |
| [`SECURITY.md`](./SECURITY.md)               | Security architecture & decisions                                 |
| [`DEPLOYMENT.md`](./DEPLOYMENT.md)           | Environments, hosting, backups, recovery                          |
| [`CONTRIBUTING.md`](./CONTRIBUTING.md)       | Development workflow & standards                                  |
| [`docs/`](./docs/)                           | ADRs, API, database, features, UI, runbooks, decisions, glossary  |
| [`docs/glossary.md`](./docs/glossary.md)     | Single source of truth for terminology                            |
| [`docs/runbooks/`](./docs/runbooks/)         | Operational guides (deploy, rollback, restore, incident, secrets) |
| [`docs/decisions/`](./docs/decisions/)       | Business decisions (branding, pricing, SEO, roadmap)              |

---

## Latest Updates

- **2026-06-25** — **Phase 1 (Luxury Portfolio + Full CMS) built & self-verified.** Added a Vitest testing foundation (`pnpm test`); a dedicated **`apps/cms`** Payload host (admin + REST + GraphQL, ADR-0006) fully isolated from the Payload-free public site; **18 collections + 3 globals** as a portable schema in `@gemstone/cms`; media pipeline with image renditions + metadata; a 15-block page builder + reusable Sections; portable SEO; draft/publish + version history; audit fields; PostgreSQL via Neon/Docker. `lint`, `type-check`, `test`, `build` all green; public app boots and `/api/health` reports `cms.configured: true`. **Pending:** live CMS runtime check against a real Postgres.
- **2026-06-25** — **Phase 0 (Foundations) approved** (PASS WITH MINOR ISSUES).
- **2026-06-25** — Documentation & governance system established; architecture, security, and cost strategy approved.

---

## Getting Started (local development)

> Requires Node 20+ (repo uses 22) and pnpm 9. The public app (`apps/web`) runs with zero external services. The CMS app (`apps/cms`) needs PostgreSQL — use a Neon free-tier `DATABASE_URL` or local Docker (`docker compose up -d`). See [`DEPLOYMENT.md`](./DEPLOYMENT.md).

```bash
pnpm install      # install workspace dependencies
cp .env.example .env   # then set DATABASE_URL + PAYLOAD_SECRET for the CMS

pnpm dev          # run apps/web (:3000) and apps/cms (:3001)
pnpm lint         # ESLint incl. architecture-boundary rules
pnpm type-check   # tsc --noEmit across all packages
pnpm test         # Vitest across the workspace
pnpm build        # production build (Turborepo)
```

The Payload admin is at **http://localhost:3001/admin**.

### Clearing local caches (`clean:*` / `dev:reset`)

Turbopack / Next.js can leave a corrupted `.next` cache (symptoms: `/admin` or `/api/media/file/...` return 404 even though source and media files are fine). Use these scripts to wipe **only** local build caches — they never touch `apps/cms/media`, the database, or `.env`.

| Command | What it removes |
| ------- | --------------- |
| `pnpm clean:web` | `apps/web/.next` |
| `pnpm clean:cms` | `apps/cms/.next` |
| `pnpm clean:all` | both `.next` folders + root `.turbo` |
| `pnpm dev:reset` | `clean:all`, then starts both web and CMS via `pnpm dev` |

**When to use `pnpm dev:reset`:**

- Admin (`http://localhost:3001/admin`) or media API routes suddenly return **404** after they previously worked
- Dev server serves a stale or empty route table (e.g. app-paths manifest only lists `/_not-found`)
- After switching branches or pulling large Next/Payload upgrades and routes behave oddly
- Prefer this over manually deleting folders when you need a clean local restart

Stop any running `pnpm dev` / CMS / web processes **before** `clean:*` or `dev:reset`. Deleting `.next` while Next is still running leaves a half-written cache (missing `routes-manifest.json`, broken webpack chunks) and can surface as `ENOENT` / `require is not defined`. After reset, wait for both apps to finish their first compile.

### CMS runtime verification

With the CMS dev server running on `:3001`, use one of two scripts depending on whether the database already has users:

| Scenario | Script | What it does |
| -------- | ------ | ------------ |
| **Fresh database** (no users yet) | `node scripts/verify-phase1.mjs` | Bootstrap verification — creates the first Owner account and runs auth, RBAC, CRUD, media, draft/publish, and version checks end-to-end. |
| **Normal development** (Owner already exists) | `node scripts/verify-phase1-complete.mjs` | Full integration verification — creates a temporary admin via `overrideAccess`, runs the same checks via REST, then deletes all temporary records. The original Owner is left untouched. |

**Prerequisites:** `DATABASE_URL` and `PAYLOAD_SECRET` set in root `.env`; CMS dev server running (`pnpm --filter @gemstone/cms-app dev`).

**Which script to use:** If you have already created an Owner (via the admin UI, REST API, or a prior verification run), use **`verify-phase1-complete.mjs`**. Use **`verify-phase1.mjs`** only on a pristine database with an empty `users` table — for example after a fresh Postgres setup or a deliberate reset.

See [`CONTRIBUTING.md`](./CONTRIBUTING.md) §4 for more detail.

---

## How To Use This README

This file is **living documentation**. Per [`PROJECT_RULES.md`](./PROJECT_RULES.md) §10 and the Documentation Maintenance Rules, it **must be updated at the end of every phase** alongside `ROADMAP.md`, `CHANGELOG.md`, and `DEVELOPMENT_LOG.md` before the next phase begins.
