# PROJECT_STATUS.md

> **The single source of truth for the project's live status.** This is the _first_ file to check when returning to the project. Updated at the end of every phase (and whenever status materially changes).
>
> **Documentation responsibilities:** this file owns **live status** (current phase, progress, active tasks, known issues, next milestone). [`README.md`](./README.md) only _mirrors_ a snapshot of it. [`ROADMAP.md`](./ROADMAP.md) owns **long-term planning** and future phases. If any status conflict arises, **this file wins.**
>
> **Last updated:** 2026-06-25

---

## Snapshot

| Field                                 | Value                                                                     |
| ------------------------------------- | ------------------------------------------------------------------------- |
| **Current version**                   | `0.3.0`                                                                   |
| **Current phase**                     | Phase 1 — Luxury Portfolio + Full CMS ⚙️ _built; awaiting Owner sign-off_ |
| **Overall progress**                  | `~30%` (2 of 6 phases foundation-complete)                                |
| **Current sprint**                    | Sprint 1 — CMS Foundation                                                 |
| **Current milestone**                 | Phase 1 Quality Gate → Owner approval                                     |
| **Current objective**                 | Complete live runtime verification (DB) and approve Phase 1               |
| **Next phase**                        | Phase 2 — Customer Accounts & Inquiries/CRM                               |
| **Estimated completion (next phase)** | ~3–4 weeks after approval                                                 |
| **Deployment path (development)**     | Path A — Free Tier (Neon Postgres + Vercel + R2)                          |

---

## Phases

### ✅ Completed Phases

- **Phase 0 — Foundations** (approved by Owner; PASS WITH MINOR ISSUES).
- **Phase 1 — Luxury Portfolio + Full CMS** (built & self-verified; **pending Owner approval** + live runtime check).

### ⏭️ Remaining Phases

- Phase 2 — Customer Accounts & Inquiries/CRM _(next)_
- Phase 3 — Inventory & E-commerce
- Phase 4 — Internationalization & Analytics
- Phase 5 — AI Layer (Search & Chatbot)

> Full detail in [`ROADMAP.md`](./ROADMAP.md).

---

## Tasks

### Open Tasks

- [ ] **Live runtime verification** of `apps/cms` (`pnpm start`) against a real PostgreSQL — blocked on a `DATABASE_URL` (Neon free tier) or local Docker in this environment.
- [ ] **Owner approval of Phase 1** (clear [`QUALITY_GATE.md`](./QUALITY_GATE.md) and authorize Phase 2).

### Completed Tasks (Phase 1)

- [x] **Testing foundation**: Vitest across the monorepo, `pnpm test`, core unit test proving CMS/DB/frontend-independent testability; Quality Gate + docs updated.
- [x] **ADR-0006**: dedicated `apps/cms` Payload host (Option 2); docs updated.
- [x] **`apps/cms`**: Next.js + Payload host (admin + REST + GraphQL), isolated from the public site.
- [x] **PostgreSQL** wired via `@payloadcms/db-postgres`; Neon + local Docker documented (`docker-compose.yml`).
- [x] **Authentication**: Payload auth on `users` with login-attempt limits, lockout, short-lived tokens, and RBAC (owner/admin/editor; sales/customer reserved).
- [x] **18 collections + 3 globals** implemented (portable schema in `@gemstone/cms`).
- [x] **Media library**: upload pipeline, image renditions, S3-or-local storage, metadata hooks (hash, dimensions, dominant colour).
- [x] **Page builder**: 15-block library + reusable Sections.
- [x] **SEO** (portable, plugin-free), **draft/publish + version history**, **audit fields** (createdBy/updatedBy).
- [x] **Globals**: Site Settings (business/contact/social/maps/analytics/currency/brand/maintenance/default SEO), Navigation, Footer.
- [x] Verified: `pnpm lint`, `pnpm type-check`, `pnpm test`, `pnpm build` all green; public app boots and `/api/health` returns `200` with `cms.configured: true`.

---

## Known Issues

- **Live CMS runtime not yet verified in this environment** — Docker is not installed and no managed Postgres credentials are available here, so `pnpm start` for `apps/cms` (which connects + runs migrations on first boot) could not be exercised. The public app (`apps/web`) was smoke-tested successfully. See Technical Debt.

---

## Risks

| Risk                                     | Severity | Mitigation                                                      |
| ---------------------------------------- | -------- | --------------------------------------------------------------- |
| Live runtime gate not closed locally     | Medium   | Provide `DATABASE_URL` (Neon) or Docker; one command to verify. |
| Scope is large and long-running          | Medium   | Strict phased delivery with approval gates.                     |
| Self-hosting adds ops burden (if Path B) | Medium   | Coolify + Cloudflare + documented runbooks.                     |
| CMS lock-in over time                    | Low      | Payload isolated behind adapter (ADR-0002/0006).                |
| Documentation drift                      | Low      | Mandatory doc-sync at end of each phase.                        |

---

## Technical Debt

- **Live `apps/cms` runtime verification pending** a PostgreSQL connection (Neon `DATABASE_URL` or Docker). All static gates (lint/type/test/build) pass and the public app runs.
- **Payload generated types** (`payload-types.ts`) not committed; regenerate with `pnpm --filter @gemstone/cms-app generate:types` once a DB is available (not required for the current build — collections are referenced by slug).
- **Public frontend rendering of CMS content** is intentionally deferred to later phases (Phase 1 delivers the CMS backend + admin; the storefront read-path lands next).
- **Integration/e2e tests** for the adapter and admin flows to be added alongside the storefront read-path.

---

## How to use this file

On returning to the project: read this first, then [`AI_CONTEXT.md`](./AI_CONTEXT.md) (for AI sessions), then [`ROADMAP.md`](./ROADMAP.md) and [`DEVELOPMENT_LOG.md`](./DEVELOPMENT_LOG.md) for detail.
