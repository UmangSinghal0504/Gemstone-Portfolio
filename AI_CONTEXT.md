# AI_CONTEXT.md

> **Read this file first.** Any AI session (or new developer) MUST read this before reading or modifying anything in the project. It is the fastest complete briefing on what this project is and the rules that govern it.
>
> **Last updated:** 2026-06-25 · **Current version:** 0.2.0

---

## 1. Project Summary

A production-grade **luxury gemstone business platform**. It launches as a luxury portfolio and is architected to grow — without rebuilding — into a full platform (e-commerce, CRM, inventory, customer/dealer portals, AI search & chatbot, auctions, analytics, multi-language, multi-currency). Built open-source-first, CMS-agnostic, secure, and low-cost.

## 2. Business Vision

Establish a luxury gemstone brand online, generate high-value inquiries, and evolve into a complete owner-managed business platform with no-code content control, full data ownership, and no vendor lock-in. See [`PROJECT_MASTER.md`](./PROJECT_MASTER.md).

## 3. Architecture Summary

**Hexagonal Architecture (Ports & Adapters)** as a modular monolith. Domain/business logic at the center depends only on **ports** (interfaces); external systems are **adapters** at the edge. **Dependencies always point inward.** Payload CMS is one adapter, not the foundation. See [`ARCHITECTURE.md`](./ARCHITECTURE.md).

## 4. Technology Stack

TypeScript (strict) · Next.js (App Router) + React · Tailwind + shadcn/ui + Radix · Payload CMS 3.0 (CMS adapter) · PostgreSQL · S3-compatible storage (R2/MinIO) · Postgres FTS → Meilisearch · Cloudflare (edge) · Vercel free tier **or** self-hosted VPS (Coolify + Docker) · GitHub Actions.

## 5. Folder Structure (target)

```text
apps/web                 # Next.js frontend (storefront + Payload admin mount)
packages/core            # domain/ + ports/ + services/  (NO Payload)
packages/adapters/*      # adapters implementing ports (e.g., payload/)
packages/cms             # Payload config (isolated)
packages/contracts       # DTOs + API schemas (Zod)
packages/ui              # design system
docs/                    # adr, api, database, features, ui, runbooks, decisions, glossary
infrastructure/          # deployment, env templates, CI
```

## 6. Development Workflow

One phase at a time, following [`ROADMAP.md`](./ROADMAP.md). After each phase: update docs (see §16), report what/why/how, and **wait for Owner approval** before the next phase. See [`CONTRIBUTING.md`](./CONTRIBUTING.md).

## 7. Coding Standards

TypeScript strict (no `any` bypass) · SOLID · Clean Architecture · DRY · reusable presentational components · comments explain _why_ · all inputs validated · all endpoints authorized server-side · lint/type/test must pass.

## 8. Security Principles

Defense in depth · least privilege · never trust the client · validate every input · secure every upload · protect every endpoint · never expose secrets · OWASP-aligned. See [`SECURITY.md`](./SECURITY.md).

## 9. Current Phase

Phase 0 — Foundations **built & verified** (type-check/lint/build/format green); **awaiting Owner sign-off**. Overall progress ~15%. Development deployment path: **Path A — Free Tier**.

## 10. Current Milestone

Phase 0 Quality Gate → Owner approval, then begin Phase 1 (Luxury Portfolio + Full CMS). See [`PROJECT_STATUS.md`](./PROJECT_STATUS.md).

## 11. Current Tasks

- Obtain Owner approval of Phase 0; then start Phase 1.

## 12. Future Roadmap

Phase 1 Portfolio+CMS → Phase 2 Accounts/CRM → Phase 3 Inventory/E-commerce → Phase 4 i18n/Analytics → Phase 5 AI. Beyond: dealer portal, auctions, mobile app.

## 13. Important Business Rules

- The Owner must manage all content **without touching code**.
- The brand experience is **luxury-grade**: performance, polish, and trust signals are non-negotiable.
- Keep recurring cost low; retain full data ownership.

## 14. Important Architectural Rules

- Follow Hexagonal Architecture; respect the Dependency Rule.
- Business logic is CMS-independent; domain models are owned by us.
- Frontend talks only to services/contracts.
- Database schema is portable and domain-owned.
- API contracts are stable and Payload-independent.

## 15. Things AI Must NEVER Change (without explicit Owner approval + an ADR)

- ❌ Do **not** make Payload the foundation, or import Payload outside `packages/cms` and `packages/adapters/payload`.
- ❌ Do **not** let the frontend or `packages/core` import Payload or any adapter directly.
- ❌ Do **not** put business logic into the CMS/adapter layer.
- ❌ Do **not** introduce CMS-specific structures into the core database schema.
- ❌ Do **not** weaken security, type-strictness, or architecture boundaries to save time.
- ❌ Do **not** add paid services or new dependencies without justification (need, free alternative, limitations).
- ❌ Do **not** skip the documentation update or the per-phase approval gate.
- ❌ Do **not** build ahead of the approved phase.

## 16. Payload CMS Boundary Rules

Payload is a **replaceable adapter**. Payload-specific code lives ONLY in `packages/cms` and `packages/adapters/payload`. A lint import-boundary enforces this. Replacing Payload later should require changing only the adapter layer + admin config. See [`PROJECT_RULES.md`](./PROJECT_RULES.md) §2 and ADR-0002.

## 17. Documentation Rules

Documentation is part of the project and never optional. At the end of every phase, update **README.md, PROJECT_STATUS.md, ROADMAP.md, CHANGELOG.md, DEVELOPMENT_LOG.md, and AI_CONTEXT.md** before starting the next phase. Architecture decisions → `docs/adr/`; business decisions → `docs/decisions/`.

**Status ownership:** `PROJECT_STATUS.md` is the **single source of truth for live status** (it wins any conflict); `README.md` mirrors a snapshot; `ROADMAP.md` owns long-term planning.

**Glossary Rule:** whenever a new business/architectural/technical term is introduced (docs or code), update `docs/glossary.md` in the **same phase**.

## 18. Current TODOs

- [x] Owner approval of architecture + rules + documentation.
- [x] Deployment path confirmed: **Path A — Free Tier** (development).
- [x] Phase 0 (Foundations) built & verified.
- [ ] Owner sign-off on Phase 0 at the Quality Gate.
- [ ] Phase 1 — bootstrap Payload runtime, content collections, public portfolio, UI primitives, SEO.

---

**If you are an AI session:** confirm you have read this file and will honor §15 before making any change.
