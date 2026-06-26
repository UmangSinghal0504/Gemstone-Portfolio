# QUALITY_GATE.md

> **The mandatory completion checklist for every phase.** A phase is **not done** until _every_ applicable gate below passes. No phase may begin until the previous phase has cleared this gate and received Owner approval.
>
> This gate operationalizes [`PROJECT_RULES.md`](./PROJECT_RULES.md) and [`CONTRIBUTING.md`](./CONTRIBUTING.md). If any gate cannot pass due to an architectural conflict, **stop and escalate to the Owner** (per the implementation rules).
>
> **Version:** 1.0 · **Last updated:** 2026-06-25

---

## How To Use

1. Copy the **Checklist** below into the phase's pull request / completion report.
2. Tick each item only when genuinely satisfied (with evidence: command output, screenshots, links).
3. The phase is complete only when **all applicable items pass** and the **Owner approves**.

---

## The Quality Gate Checklist

### 1. Build

- [ ] **Successful build** — `pnpm build` (Turbo) completes with no errors across all packages and `apps/web`.

### 2. TypeScript Validation

- [ ] **Type-check passes** — `pnpm type-check` (`tsc --noEmit`) is clean in every package. No `any` used to bypass typing; `strict` mode honored.

### 3. Linting

- [ ] **Lint passes** — `pnpm lint` is clean (errors = 0). Formatting verified via `pnpm format:check` (Prettier).

### 4. Tests

- [ ] **Tests pass** — `pnpm test` (Vitest) is green across the workspace.
- [ ] The **core business layer** has at least one test proving it runs **without Payload, PostgreSQL, or the frontend** (port fakes only).
- [ ] New business logic introduced this phase is covered by tests appropriate to its layer (unit for `core`, integration for adapters, e2e for critical flows).

### 5. Security Review

- [ ] Inputs validated (Zod) at every boundary; outputs sanitized.
- [ ] All endpoints authorized server-side; least-privilege respected.
- [ ] No secrets in code, logs, client bundles, or the repo; `.env` ignored.
- [ ] Uploads (if any introduced) hardened per [`SECURITY.md`](./SECURITY.md).
- [ ] Security headers / dependencies reviewed for this phase's surface.

### 6. Architecture Compliance

- [ ] **Hexagonal boundaries intact** — dependency rule holds; the import-boundary lint rule passes.
- [ ] **Payload isolated** — no Payload imports outside `packages/cms` and `packages/adapters/payload`.
- [ ] Frontend talks only to `@gemstone/core` (services) / `@gemstone/contracts` / `@gemstone/runtime` — never adapters or Payload directly.
- [ ] Business logic remains CMS-independent; domain models owned by the app.
- [ ] No future-phase work implemented early.

### 7. Responsive Verification

- [ ] UI verified at mobile, tablet, and desktop breakpoints.
- [ ] No layout breakage; touch targets and navigation usable on small screens.
- [ ] Accessibility sanity check (keyboard nav, focus states, contrast) — WCAG 2.1 AA intent.

### 8. Performance Verification

- [ ] Public pages use appropriate rendering (static/ISR where possible).
- [ ] Core Web Vitals sane locally (LCP/CLS/INP); images optimized; no obvious regressions.
- [ ] Bundle size reviewed; no accidental heavy client imports.

### 9. Documentation Synchronization

_(Per the binding Documentation Maintenance Rule — all required before the next phase.)_

- [ ] **`PROJECT_STATUS.md` updated** (canonical live status: phase, progress, tasks, issues, milestone).
- [ ] **`CHANGELOG.md` updated** (new semantic version: Added/Improved/Fixed/Refactored/Security/Breaking).
- [ ] **`DEVELOPMENT_LOG.md` updated** (full engineering-diary entry).
- [ ] **`AI_CONTEXT.md` updated** (current phase, tasks, TODOs).
- [ ] `README.md` status snapshot updated (mirror of `PROJECT_STATUS.md`).
- [ ] `ROADMAP.md` phase status updated.
- [ ] `docs/glossary.md` updated if any new term was introduced.
- [ ] Relevant ADRs (`docs/adr/`) / business decisions (`docs/decisions/`) / reference docs (`docs/api`, `docs/database`, `docs/features`, `docs/ui`, `docs/runbooks`) updated.

### 10. Owner Approval

- [ ] Phase report delivered: **what** was built, **why** that way, **how** it follows the architecture.
- [ ] **Owner has explicitly approved** before the next phase begins.

---

## Gate Result

| Field                    | Value                         |
| ------------------------ | ----------------------------- |
| Phase                    | _e.g., Phase 0 — Foundations_ |
| Version released         | _e.g., 0.2.0_                 |
| Build / Types / Lint     | ⬜ pass                       |
| Tests (`pnpm test`)      | ⬜ pass                       |
| Security / Architecture  | ⬜ pass                       |
| Responsive / Performance | ⬜ pass                       |
| Documentation synced     | ⬜ pass                       |
| Owner approval           | ⬜ approved                   |
| Date cleared             | _YYYY-MM-DD_                  |

> **Rule:** Any unchecked applicable item = the phase is **not** complete. When in doubt, stop and ask the Owner.
