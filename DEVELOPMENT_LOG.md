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
