# Changelog

All notable changes to this project are documented here.

This project adheres to [Semantic Versioning](https://semver.org/) (`MAJOR.MINOR.PATCH`) and the [Keep a Changelog](https://keepachangelog.com/) format. **Each completed phase is released as a new version.**

Change categories: **Added**, **Improved**, **Fixed**, **Refactored**, **Security**, **Breaking**.

---

## [Unreleased]

Work in progress for the next phase will be recorded here, then released under a version number when the phase is approved.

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
