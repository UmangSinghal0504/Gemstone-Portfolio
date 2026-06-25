# PROJECT_STATUS.md

> **The single source of truth for the project's live status.** This is the _first_ file to check when returning to the project. Updated at the end of every phase (and whenever status materially changes).
>
> **Documentation responsibilities:** this file owns **live status** (current phase, progress, active tasks, known issues, next milestone). [`README.md`](./README.md) only _mirrors_ a snapshot of it. [`ROADMAP.md`](./ROADMAP.md) owns **long-term planning** and future phases. If any status conflict arises, **this file wins.**
>
> **Last updated:** 2026-06-25

---

## Snapshot

| Field                                 | Value                                                     |
| ------------------------------------- | --------------------------------------------------------- |
| **Current version**                   | `0.2.0`                                                   |
| **Current phase**                     | Phase 0 — Foundations ✅ _built; awaiting Owner sign-off_ |
| **Overall progress**                  | `~15%` (1 of 6 phases foundation-complete)                |
| **Current sprint**                    | Sprint 0 — Foundations                                    |
| **Current milestone**                 | Phase 0 Quality Gate → Owner approval                     |
| **Current objective**                 | Approve Phase 0 and authorize Phase 1                     |
| **Next phase**                        | Phase 1 — Luxury Portfolio + Full CMS                     |
| **Estimated completion (next phase)** | ~3–4 weeks after approval                                 |
| **Deployment path (development)**     | Path A — Free Tier                                        |

---

## Phases

### ✅ Completed Phases

- **Phase 0 — Foundations** (built & self-verified; pending Owner approval at the Quality Gate).

### ⏭️ Remaining Phases

- Phase 1 — Luxury Portfolio + Full CMS _(next)_
- Phase 2 — Customer Accounts & Inquiries/CRM
- Phase 3 — Inventory & E-commerce
- Phase 4 — Internationalization & Analytics
- Phase 5 — AI Layer (Search & Chatbot)

> Full detail in [`ROADMAP.md`](./ROADMAP.md).

---

## Tasks

### Open Tasks

- [ ] **Owner approval of Phase 0** (clear the [`QUALITY_GATE.md`](./QUALITY_GATE.md) and authorize Phase 1).

### Completed Tasks

- [x] Architecture, security, governance, and documentation approved.
- [x] `QUALITY_GATE.md` created (mandatory per-phase checklist).
- [x] **Phase 0:** pnpm + Turborepo monorepo scaffolded.
- [x] **Phase 0:** Hexagonal packages created — `core`, `contracts`, `ui`, `cms`, `adapters/payload`, `runtime`.
- [x] **Phase 0:** ESLint import-boundary rules enforcing the architecture (Payload isolated; core purity; frontend restrictions).
- [x] **Phase 0:** `apps/web` Next.js App Router app with luxury base layout, design tokens, and security headers.
- [x] **Phase 0:** Health endpoint demonstrating the full ports/adapters flow, validated by a `contracts` DTO.
- [x] **Phase 0:** GitHub Actions CI (lint → type-check → build).
- [x] **Phase 0:** Verified locally — `type-check`, `lint`, `build`, and `format:check` all pass.

---

## Known Issues

- _None._ Build, lint, and type-check are green. Live runtime smoke test of `/api/health` deferred (optional; the production build validates compilation and routing).

---

## Risks

| Risk                                     | Severity | Mitigation                                  |
| ---------------------------------------- | -------- | ------------------------------------------- |
| Scope is large and long-running          | Medium   | Strict phased delivery with approval gates. |
| Self-hosting adds ops burden (if Path B) | Medium   | Coolify + Cloudflare + documented runbooks. |
| CMS lock-in over time                    | Low      | Payload isolated behind adapter (ADR-0002). |
| Documentation drift                      | Low      | Mandatory doc-sync at end of each phase.    |

---

## Technical Debt

- **Live integration test** of the health endpoint not yet run (build-verified only). To be covered when a test harness is added.
- **Payload runtime not yet wired** — intentional; the CMS adapter returns `configured: false` until Phase 1 (by design, not debt).

---

## How to use this file

On returning to the project: read this first, then [`AI_CONTEXT.md`](./AI_CONTEXT.md) (for AI sessions), then [`ROADMAP.md`](./ROADMAP.md) and [`DEVELOPMENT_LOG.md`](./DEVELOPMENT_LOG.md) for detail.
