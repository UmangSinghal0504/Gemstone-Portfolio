# Changelog

All notable changes to this project are documented here.

This project adheres to [Semantic Versioning](https://semver.org/) (`MAJOR.MINOR.PATCH`) and the [Keep a Changelog](https://keepachangelog.com/) format. **Each completed phase is released as a new version.**

Change categories: **Added**, **Improved**, **Fixed**, **Refactored**, **Security**, **Breaking**.

---

## [Unreleased]

Work in progress for the next phase will be recorded here, then released under a version number when the phase is approved.

---

## [0.3.0] — 2026-06-25 — Phase 1: Luxury Portfolio + Full CMS

The content backend: a fully isolated Payload CMS with a portable schema, plus a testing foundation.

### Added

- **Testing foundation (Vitest)**: workspace-wide `pnpm test`; a core unit test proving `HealthService` runs with a port fake — no Payload, PostgreSQL, or frontend. CI now runs tests; Quality Gate adds a Tests section.
- **`apps/cms`** (ADR-0006): dedicated Next.js application hosting the Payload **admin + REST + GraphQL**, on port `3001`. The public site (`apps/web`) remains 100% Payload-free.
- **PostgreSQL** via `@payloadcms/db-postgres`; `docker-compose.yml` for local Postgres; Neon free tier documented for dev + Path A.
- **Authentication & RBAC**: Payload auth on `users` (login-attempt limits, lockout, short-lived tokens); roles owner/admin/editor (sales/customer reserved); owner-only owner-role assignment.
- **18 collections** (portable schema in `@gemstone/cms`): `pages`, `sections`, `gemstones`, `collections`, `categories`, `certificates`, `origins`, `treatments`, `laboratories`, `tags`, `blog-posts`, `blog-categories`, `testimonials`, `team-members`, `suppliers` (internal), `redirects`, `media`, `users`.
- **3 globals**: Site Settings (business, contact, social, maps, analytics, default currency, brand assets, maintenance mode, default SEO), Navigation, Footer.
- **Media library**: upload pipeline, responsive image renditions (thumbnail/card/hero/og), local-disk **or** S3-compatible storage (R2/MinIO) by env, and metadata enrichment (sha256 hash, width/height, dominant colour, kind).
- **Page builder**: 15-block library (hero, rich text, galleries, gemstone/collection showcases, testimonials, team, features, stats, CTA, FAQ, video, contact, divider) + reusable **Sections**.
- **Portable SEO** fields (no Payload SEO plugin), **draft/publish + version history** (autosave on Pages), **audit fields** (`createdBy`/`updatedBy`) maintained automatically.
- **Gemstone refinements**: `featuredUntil`, `visibility`, `isInvestmentGrade`, `isRare`, `youtubeVideo`, `video360`, `displayPriority`, plus portfolio-mode pricing (Price on Request by default).

### Architecture

- **ADR-0006** accepted: Payload permitted only in `apps/cms`, `packages/cms`, `packages/adapters/payload`. `@gemstone/cms` split into a Payload-free root (constants) and a `@gemstone/cms/schema` subpath (imported only by `apps/cms`) so the public bundle never pulls Payload.
- `PROJECT_RULES.md`, `ARCHITECTURE.md`, `AI_CONTEXT.md` updated for the dedicated CMS app.

### Security

- Auth hardening (lockout + token expiry), least-privilege RBAC across all collections, internal-only `suppliers` (staff-read), and gemstone `supplier` field hidden from public reads.

### Notes

- Verified locally: `lint`, `type-check`, `test`, `build` all pass; the public app boots and `/api/health` returns `200` with `cms.configured: true`.
- **Pending:** live `apps/cms` runtime check (`pnpm start`) against a real PostgreSQL (Neon `DATABASE_URL` or Docker) — see `PROJECT_STATUS.md`.

---

## [0.2.0] — 2026-06-25 — Phase 0: Foundations

The architectural foundation: a Hexagonal monorepo that mechanically enforces its own boundaries.

### Added

- **Monorepo**: pnpm workspaces + Turborepo; shared TypeScript (`strict`), ESLint (flat config), Prettier, EditorConfig.
- **Hexagonal packages**:
  - `@gemstone/core` — domain models, ports (`CmsStatusPort`), and a `HealthService` (no external deps).
  - `@gemstone/contracts` — stable Zod DTOs (`healthResponseSchema`).
  - `@gemstone/ui` — design tokens, Tailwind preset, `cn` helper.
  - `@gemstone/cms` — isolated Payload configuration layer (boundary established).
  - `@gemstone/adapter-payload` — Payload implementation of `CmsStatusPort`.
  - `@gemstone/runtime` — composition root (dependency injection).
- **`apps/web`**: Next.js (App Router) with a luxury base layout, design-token wiring, a tasteful Phase 0 landing page, and a `/api/health` route demonstrating the full ports/adapters flow validated by a contract DTO.
- **CI**: GitHub Actions running lint → type-check → build.
- **`QUALITY_GATE.md`**: mandatory per-phase completion checklist.

### Security

- Baseline security headers in `next.config.mjs` (HSTS, X-Frame-Options DENY, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, CSP in Report-Only mode).
- `.env.example` establishing the secrets contract; `.env` git-ignored; `poweredByHeader` disabled.

### Architecture

- ESLint `no-restricted-imports` boundary rules: Payload may be imported **only** inside `cms` + `adapters/payload`; `core` may not depend on outer layers; the frontend may not import adapters/CMS directly.

### Notes

- Verified locally: `type-check`, `lint`, `build`, and `format:check` all pass.
- Payload runtime bootstrap intentionally deferred to Phase 1 (boundary established now).

---

## [0.1.0] — 2026-06-25

Pre-implementation baseline: project governance and documentation system.

### Added

- Documentation system: `README.md`, `PROJECT_MASTER.md`, `ARCHITECTURE.md`, `ROADMAP.md`, `CHANGELOG.md`, `DEVELOPMENT_LOG.md`, `SECURITY.md`, `DEPLOYMENT.md`, `CONTRIBUTING.md`.
- Governance & onboarding: `PROJECT_STATUS.md` (current-state dashboard) and `AI_CONTEXT.md` (AI session briefing).
- `docs/` structure: `adr/`, `decisions/`, `runbooks/`, `api/`, `database/`, `features/`, `ui/`, and `glossary.md`.
- `docs/runbooks/`: deployment checklist, rollback, restore, incident response, secret rotation (placeholders).
- `docs/decisions/`: branding, pricing strategy, SEO strategy, business roadmap, future features (placeholders).
- `PROJECT_RULES.md` — permanent architectural contract (v1.2: binding Documentation Maintenance Rule, canonical `PROJECT_STATUS.md` status ownership, and a binding Glossary Rule).
- Initial ADRs covering architecture style, CMS strategy, database, frontend, and infrastructure.

### Security

- Approved security architecture documented (Argon2, optional admin 2FA, RBAC least-privilege, headers, input validation, upload hardening, backups, monitoring).

### Notes

- No application code yet. Awaiting Owner approval to begin Phase 0.

---

> **Versioning convention for this project:**
>
> - **MAJOR** — breaking architectural change or incompatible data/API change.
> - **MINOR** — a completed phase or significant feature set.
> - **PATCH** — fixes, small improvements, documentation/security patches.
