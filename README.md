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

| Field                 | Value                                               |
| --------------------- | --------------------------------------------------- |
| **Current version**   | `0.2.0`                                             |
| **Current phase**     | Phase 0 — Foundations ✅ _built; awaiting sign-off_ |
| **Overall progress**  | `~15%`                                              |
| **Current milestone** | Phase 0 Quality Gate → Owner approval               |
| **Project status**    | 🟢 Phase 0 complete & green (build/lint/types pass) |
| **Last updated**      | 2026-06-25                                          |

### Phase Progress

- ✅ **Completed phases:**
  - Phase 0 — Foundations (monorepo, tooling, CI, architecture boundaries, design tokens, base app)
- ⏭️ **Upcoming phases:**
  - Phase 1 — Luxury Portfolio + Full CMS _(next)_
  - Phase 2 — Customer Accounts & Inquiries/CRM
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

- **2026-06-25** — **Phase 0 (Foundations) built & verified.** pnpm + Turborepo monorepo; Hexagonal packages (`core`, `contracts`, `ui`, `cms`, `adapters/payload`, `runtime`); ESLint architecture-boundary enforcement; Next.js app with luxury base layout, design tokens, and security headers; health endpoint demonstrating the ports/adapters flow; GitHub Actions CI. `type-check`, `lint`, `build`, `format:check` all green. Awaiting Owner sign-off at the Quality Gate.
- **2026-06-25** — Documentation & governance system established; architecture, security, and cost strategy approved.

---

## Getting Started (local development)

> Requires Node 20+ and pnpm 9. Phase 0 runs with zero external services.

```bash
pnpm install      # install workspace dependencies
pnpm dev          # run apps/web at http://localhost:3000
pnpm lint         # ESLint incl. architecture-boundary rules
pnpm type-check   # tsc --noEmit across all packages
pnpm build        # production build (Turborepo)
pnpm format       # Prettier write
```

---

## How To Use This README

This file is **living documentation**. Per [`PROJECT_RULES.md`](./PROJECT_RULES.md) §10 and the Documentation Maintenance Rules, it **must be updated at the end of every phase** alongside `ROADMAP.md`, `CHANGELOG.md`, and `DEVELOPMENT_LOG.md` before the next phase begins.
