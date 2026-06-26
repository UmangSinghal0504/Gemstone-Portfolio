# Development Log

> The project's **engineering diary**. A new entry is **appended after every completed phase** so the full development history is understandable years from now. Newest entries at the top. Entries are append-only (never rewrite history; correct via a new entry).

---

## Entry Template

```md
## [YYYY-MM-DD] Phase N — <Name>

- **Objectives:** what this phase set out to achieve.
- **Work completed:** summary of what was actually built.
- **Files created:** key files/packages added.
- **Files modified:** key files changed.
- **Architectural decisions:** notable decisions (link ADRs).
- **Security changes:** security-relevant changes.
- **Challenges encountered:** problems hit.
- **Solutions applied:** how they were solved.
- **Performance improvements:** measurable gains.
- **Technical debt:** shortcuts taken and why; what to revisit.
- **Future TODOs:** follow-ups.
- **Next phase:** what comes next.
```

---

## [2026-06-26] Phase 1 — Runtime verification scripts

- **Objectives:** Document and stabilize CMS integration verification so contributors know which script to run after Owner bootstrap vs. on a fresh database.
- **Work completed:**
  - Added **`scripts/verify-phase1-complete.mjs`** (root wrapper) and **`apps/cms/scripts/verify-phase1-complete.ts`** (Payload CLI implementation) for full integration verification when an Owner already exists.
  - Clarified **`scripts/verify-phase1.mjs`** as bootstrap-only (empty `users` table).
  - Updated `README.md`, `CONTRIBUTING.md`, and this log with a decision guide for both scripts.
- **Files created:** `scripts/verify-phase1-complete.mjs`, `apps/cms/scripts/verify-phase1-complete.ts`.
- **Files modified:** `scripts/verify-phase1.mjs` (header docs), `README.md`, `CONTRIBUTING.md`, `DEVELOPMENT_LOG.md`.
- **Architectural decisions:** No business-logic changes. Temporary verification admin is created/deleted via `overrideAccess` only inside the verification script; original Owner credentials remain hashed and unrecoverable (no seed script in repo).
- **Security changes:** None — verification scripts are dev-only tooling; temporary admin is always cleaned up.
- **Challenges encountered:** `verify-phase1.mjs` fails once bootstrap is closed (Owner exists) because Payload passwords are hashed and the bootstrap email from prior runs is not retrievable.
- **Solutions applied:** `verify-phase1-complete.mjs` uses a disposable admin account for REST auth tests and removes all temporary records before exit; user count before/after is asserted unchanged.
- **Performance improvements:** N/A.
- **Technical debt:** `payload-types.ts` still not generated; consider adding verification to CI once a containerized Postgres service is available.
- **Future TODOs:** Owner sign-off for Phase 1; begin Phase 2 planning after approval.
- **Next phase:** Phase 2 — Customer Accounts & Inquiries/CRM (pending Owner approval of Phase 1).

---

## [2026-06-25] Phase 1 — Luxury Portfolio + Full CMS

- **Objectives:** Deliver the content backend — a fully isolated Payload CMS with a portable schema, authentication/RBAC, media library, page builder, SEO, and draft/version workflows — starting with a testing foundation. No Phase 2+ features (no CRM, inventory, customer accounts, payments, cart, orders, AI, multi-currency logic, or advanced search).
- **Work completed:**
  - **Testing foundation (Vitest):** workspace `pnpm test`, a core unit test proving `HealthService` runs with a port fake (no Payload/DB/frontend), CI test step, and a Quality Gate "Tests" section.
  - **ADR-0006 — dedicated `apps/cms`:** a second Next.js app hosts Payload (admin + REST + GraphQL) on `:3001`; the public `apps/web` stays 100% Payload-free.
  - **`@gemstone/cms` restructured:** Payload-free root (`CMS_PROVIDER`/`CMS_CONFIGURED`) + a `@gemstone/cms/schema` subpath (collections/globals/fields/access/hooks/blocks) imported only by `apps/cms`. `CMS_CONFIGURED` flipped to `true`.
  - **18 collections + 3 globals**, portable field design (slug factory, plain SEO group, audit fields, publishedAt), RBAC access helpers, audit + media-metadata hooks, a 15-block page-builder library + reusable Sections.
  - **PostgreSQL** via `@payloadcms/db-postgres`; media via local disk or `@payloadcms/storage-s3` (R2/MinIO) by env; `docker-compose.yml` for local Postgres; Neon documented.
- **Files created:** `apps/cms/**` (Next + Payload host, `payload.config.ts`, route group, configs); `packages/cms/src/{access,fields,hooks,blocks,collections,globals,schema,utils}/**`; `docs/adr/0006-dedicated-cms-app.md`; `docker-compose.yml`; `packages/{core,contracts}` test files.
- **Files modified:** `package.json` (test script, version → 0.3.0), `turbo.json` (test task), `eslint`/`tsconfig` consumers, `apps/web/package.json` (Next ~15.4.11), `.env.example`, `.gitignore`, `QUALITY_GATE.md`, `CONTRIBUTING.md`, `PROJECT_RULES.md`, `ARCHITECTURE.md`, `AI_CONTEXT.md`, `health.service.ts` (phase label), and the doc set (README/STATUS/ROADMAP/CHANGELOG/glossary).
- **Architectural decisions:** Option 2 (dedicated CMS app) for the purest Payload isolation (ADR-0006). Split the CMS package so the public bundle can never transitively import Payload. Kept `buildConfig` wiring in `apps/cms` (correct dirname for importMap/types) while the **portable schema** lives in `@gemstone/cms`.
- **Security changes:** Payload auth hardening (5-attempt lockout, 2h token expiry), least-privilege RBAC across all collections, owner-only owner-role assignment, internal-only `suppliers` (staff read) and a staff-only `supplier` field on gemstones, MIME allowlist + size handling on media.
- **Challenges encountered:** (1) Payload's Next route-group boilerplate is version-sensitive (prop names). (2) Field-level access requires `FieldAccess` (boolean) not collection `Access` (boolean|Where). (3) No Docker/managed Postgres available in this environment for the live runtime gate.
- **Solutions applied:** (1) Fetched the canonical v3.85.1 template files. (2) Added `fieldIsStaff`/`fieldIsAdmin` helpers. (3) Verified all static gates + a public-app runtime smoke test; documented the live CMS runtime as the one outstanding gate, with one-command instructions + `docker-compose.yml`.
- **Performance:** Public app First Load JS ~100 kB (no Payload bloat — isolation confirmed); Payload admin lives entirely in the separate `apps/cms` (~563 kB, only loaded there).
- **Technical debt:** Live `apps/cms` runtime verification pending a Postgres connection; `payload-types.ts` not generated yet; storefront read-path + adapter/e2e tests deferred to later phases.
- **Future TODOs:** Provide `DATABASE_URL` → run `apps/cms`, create the first owner, smoke-test admin; generate Payload types; begin the storefront read-path (Phase 2 planning).
- **Next phase:** Phase 2 — Customer Accounts & Inquiries/CRM (pending Owner approval of Phase 1).

---

## [2026-06-25] Phase 0 — Foundations

- **Objectives:** Stand up the architectural foundation — a Hexagonal monorepo that enforces its own boundaries — with tooling, CI, design tokens, a base luxury app, and the ports/adapters skeleton. No future-phase features.
- **Work completed:**
  - pnpm + Turborepo monorepo (`apps/*`, `packages/*`, `packages/adapters/*`).
  - Shared config: `tsconfig.base.json` (strict, `noUncheckedIndexedAccess`), root ESLint flat config with **architecture-boundary rules**, Prettier, EditorConfig, `.env.example`, `.gitignore`, `.npmrc`, `.nvmrc`.
  - Packages: `@gemstone/core` (domain + ports + `HealthService`), `@gemstone/contracts` (Zod DTOs), `@gemstone/ui` (tokens + Tailwind preset + `cn`), `@gemstone/cms` (Payload boundary), `@gemstone/adapter-payload` (CmsStatus adapter), `@gemstone/runtime` (composition root / DI).
  - `apps/web`: Next.js App Router, root layout with token + global CSS wiring, luxury Phase 0 landing page, security headers in `next.config.mjs`, `/api/health` route (route → runtime → core service → port → Payload adapter, validated by contracts DTO).
  - GitHub Actions CI: lint → type-check → build.
  - `QUALITY_GATE.md` authored.
- **Files created:** root tooling configs; `packages/{core,contracts,ui,cms,runtime}/**`; `packages/adapters/payload/**`; `apps/web/**`; `.github/workflows/ci.yml`; `QUALITY_GATE.md`.
- **Files modified:** `README.md`, `PROJECT_STATUS.md`, `ROADMAP.md`, `CHANGELOG.md`, `AI_CONTEXT.md`, `docs/glossary.md`.
- **Architectural decisions:** Added a `@gemstone/runtime` **composition root** so the frontend never imports adapters/CMS directly (keeps the Dependency Rule clean). Enforced boundaries mechanically via ESLint `no-restricted-imports` rather than relying on discipline. Consumed workspace packages as **TypeScript source** via Next `transpilePackages` (no per-package build step) for simplicity.
- **Security changes:** Baseline security headers (HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, Permissions-Policy, CSP Report-Only); `poweredByHeader` off; secrets contract via `.env.example`.
- **Challenges encountered:**
  1. `pnpm` not on PATH (corepack couldn't write shims without admin). 2. Turbo could not find the package-manager binary when pnpm was invoked via corepack.
- **Solutions applied:** Installed `pnpm@9.15.4` globally to the npm user bin (on PATH); Turbo then resolved it. All tasks ran green afterwards.
- **Performance:** Production build is lean — home page prerendered static (~102 kB First Load JS); `/api/health` dynamic.
- **Technical debt:** No live integration test yet (build-verified only); Payload runtime intentionally not wired (returns `configured: false`) until Phase 1.
- **Future TODOs:** Phase 1 — bootstrap Payload runtime in `cms`/adapter, define content collections, build the public portfolio, add UI primitives and SEO.
- **Next phase:** Phase 1 — Luxury Portfolio + Full CMS (pending Owner approval of Phase 0).

---

## [2026-06-25] Phase -1 — Project Governance & Documentation

- **Objectives:** Establish the permanent rules and full documentation system before any code.
- **Work completed:** Created the architectural contract (`PROJECT_RULES.md`) and the complete documentation suite (README dashboard, business master, architecture, roadmap, changelog, this log, security, deployment, contributing) plus the `docs/` tree with initial ADRs.
- **Files created:** `README.md`, `PROJECT_MASTER.md`, `ARCHITECTURE.md`, `ROADMAP.md`, `CHANGELOG.md`, `DEVELOPMENT_LOG.md`, `SECURITY.md`, `DEPLOYMENT.md`, `CONTRIBUTING.md`, `PROJECT_RULES.md`, `docs/**`.
- **Files modified:** _n/a_.
- **Architectural decisions:** Hexagonal architecture; Payload as a replaceable CMS adapter; PostgreSQL; Next.js; cost-optimized, portable infrastructure. See [`docs/adr/`](./docs/adr/).
- **Security changes:** Approved security architecture documented in `SECURITY.md`.
- **Challenges encountered:** None — planning stage.
- **Solutions applied:** N/A.
- **Performance improvements:** N/A.
- **Technical debt:** None yet.
- **Future TODOs:** Obtain approval; begin Phase 0 (foundations).
- **Next phase:** Phase 0 — Foundations.
