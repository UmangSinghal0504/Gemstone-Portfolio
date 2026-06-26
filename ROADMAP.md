# ROADMAP.md

> **Long-term planning:** the complete project timeline — every phase, its objectives, estimate, and dependencies. Updated at the end of each phase.
>
> **Scope note:** this file owns **future planning**. For **live status** (current progress, active tasks, known issues), see the canonical [`PROJECT_STATUS.md`](./PROJECT_STATUS.md). The per-phase status markers below are a planning view and defer to `PROJECT_STATUS.md` for the current phase.
>
> **Last updated:** 2026-06-25 · **Current phase:** Phase 1 (built; pending approval)

---

## Status Legend

🟢 Complete · 🟡 In progress · ⚪ Not started · 🔒 Blocked (dependency)

---

## Phase Overview

| Phase | Name                              | Status              | Estimate    |
| ----- | --------------------------------- | ------------------- | ----------- |
| 0     | Foundations                       | ✅ Approved         | ~1 week     |
| 1     | Luxury Portfolio + Full CMS       | 🟢 Built (sign-off) | ~3–4 weeks  |
| 2     | Customer Accounts & Inquiries/CRM | ⚪ Next             | ~2–3 weeks  |
| 3     | Inventory & E-commerce            | ⚪ Not started      | ~3–4 weeks  |
| 4     | Internationalization & Analytics  | ⚪ Not started      | ~2 weeks    |
| 5     | AI Layer (Search & Chatbot)       | ⚪ Not started      | ~2–3 weeks+ |

---

## Phase 0 — Foundations

**Objectives:** Monorepo + tooling, TypeScript strict config, ESLint import boundaries, CI/CD (GitHub Actions), Hexagonal package skeleton, design tokens, base layout, documentation wiring.
**Deliverable:** A deployable, empty-but-correct skeleton that already enforces the architecture.
**Depends on:** Owner approval of architecture + rules + docs.
**Status:** ✅ Approved (PASS WITH MINOR ISSUES).
**Scope note:** Payload _runtime_ bootstrap (DB connection, collections) was intentionally deferred to Phase 1 — Phase 0 established the Payload boundary and kept the foundation buildable without a live database.

## Phase 1 — Luxury Portfolio + Full CMS

**Objectives:** All content collections with create/edit/delete/reorder/hide/archive/publish; media pipeline; SEO; draft/version; RBAC; ports + Payload adapter boundary.
**Deliverable:** A fully manageable, no-code CMS backend for the luxury portfolio (admin in the dedicated `apps/cms`).
**Depends on:** Phase 0.
**Status:** 🟢 Built & self-verified — testing foundation (Vitest); dedicated `apps/cms` Payload host (ADR-0006); **18 collections + 3 globals** (portable schema in `@gemstone/cms`); media renditions + metadata; 15-block page builder + reusable Sections; portable SEO; draft/publish + version history; audit fields; PostgreSQL (Neon/Docker). `lint`/`type-check`/`test`/`build` green; public app smoke-tested. Pending: live CMS runtime check + Owner sign-off.
**Scope note:** Public storefront _rendering_ of CMS content begins in the next phase; Phase 1 delivers the CMS backend + admin. No Phase 2+ features implemented.

## Phase 2 — Customer Accounts & Inquiries/CRM

**Objectives:** Customer auth, profiles, wishlist; inquiry forms → CRM pipeline; appointment booking.
**Deliverable:** Lead-generating business site.
**Depends on:** Phase 1.

## Phase 3 — Inventory & E-commerce

**Objectives:** Unique-item inventory; cart; Stripe checkout; orders; order management.
**Deliverable:** Transactional store.
**Depends on:** Phase 2 (customers) + Phase 1 (catalog).

## Phase 4 — Internationalization & Analytics

**Objectives:** Multi-language, multi-currency, analytics dashboards.
**Deliverable:** Global-ready store with insights.
**Depends on:** Phase 1 (content) + Phase 3 (pricing/currency).

## Phase 5 — AI Layer

**Objectives:** AI search (pgvector/Meilisearch), AI chatbot/concierge, recommendations.
**Deliverable:** Intelligent discovery experience.
**Depends on:** Phase 1 (catalog/content) + Phase 4 (i18n optional).

---

## Future Roadmap (beyond Phase 5)

- Dealer portal
- Auctions
- Advanced personalization & recommendations
- Native mobile app (consuming the same API contracts)

---

## Dependency Graph

```text
Phase 0 → Phase 1 → Phase 2 → Phase 3 → Phase 4
                 \-----------→ Phase 5 (after 1; benefits from 4)
```

> No phase begins before the previous one is approved (see [`PROJECT_RULES.md`](./PROJECT_RULES.md) §10).
