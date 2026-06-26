# PROJECT_RULES.md

> **Permanent Architectural Contract — Luxury Gemstone Business Platform**
>
> This document is the binding source of truth for how this project is designed, built, and maintained. Every contribution — human or AI — MUST comply with these rules. When any other instruction conflicts with this document, **this document wins** unless it is formally amended (see §11).
>
> **Status:** Draft pending Owner approval · **Version:** 1.2 · **Last updated:** 2026-06-25

---

## 0. Purpose & Scope

This platform begins as a **luxury gemstone portfolio** and is designed to grow — without rebuilding — into a full business platform (e-commerce, CRM, inventory, customer/dealer portals, AI, auctions, analytics, multi-language, multi-currency).

These rules exist to guarantee three long-term properties:

1. **Independence** — the business is never hostage to any single CMS, vendor, or cloud.
2. **Maintainability** — the system stays clean, testable, and understandable for 10+ years.
3. **Security** — production-grade protection appropriate for a real business handling customer data and, later, payments.

The keywords **MUST**, **MUST NOT**, **SHOULD**, and **MAY** are used in the RFC 2119 sense.

---

## 1. Architecture Rules

- **MUST** follow **Hexagonal Architecture (Ports & Adapters)**: domain and business logic at the center; external systems (CMS, storage, search, email, payments) plugged in at the edge via adapters.
- **MUST** enforce the **Dependency Rule**: dependencies always point _inward_. The frontend depends on services; services depend on **ports (interfaces)**; adapters implement ports. The core **MUST NOT** depend on any outer layer.
- **MUST** keep the project **modular** — organized by domain, not by file type — with clear, documented boundaries between packages.
- **MUST** keep the application **loosely coupled**: modules communicate through stable interfaces and DTOs, never through internal implementation details.
- **MUST** ensure **every feature follows the approved architecture**. A feature that requires breaking a boundary requires a formal amendment to this document first.
- **SHOULD** record significant architectural decisions as **ADRs** (Architecture Decision Records) under `docs/adr/`.

**Layer map (authoritative):**

```text
apps/web (public storefront — Payload-free)
   └─ depends on → packages/contracts + packages/core (services) + packages/runtime
apps/cms (dedicated Payload admin/API host — ADR-0006)
   └─ uses → packages/cms (config) + packages/adapters/payload
packages/core
   ├─ domain/    (entities, value objects — owned by us)
   ├─ ports/     (interfaces: ContentRepository, AuthProvider, …)
   └─ services/  (use cases / business rules)
packages/runtime               (composition root / dependency injection)
packages/adapters/<provider>   (implements ports; e.g., payload/)
packages/cms                   (Payload config — isolated)
packages/contracts             (DTOs + API schemas, e.g., Zod)
packages/ui                    (design system)
infrastructure                 (PostgreSQL, S3-compatible storage, edge)
```

---

## 2. Payload CMS Rules

- Payload CMS is **only one implementation** of the CMS layer. It is a tool, not the foundation.
- Payload **MUST NOT** become the foundation of the application.
- Payload-specific code (imports, types, Local API, config) **MUST** exist **only** inside:
  - `apps/cms/` (the dedicated Payload admin/API host — see ADR-0006), and
  - `packages/cms/` (Payload configuration), and
  - `packages/adapters/payload/` (adapter implementing the CMS ports).
- The public website **`apps/web` MUST remain completely independent of Payload** and **MUST NEVER** import Payload directly or transitively (no Payload Local API, REST, or GraphQL calls).
- Business logic **MUST NOT** depend on Payload APIs or Payload-generated models. It operates on **our own domain models** only.
- If Payload is replaced in the future, **only the adapter layer (and the admin/CMS config) should require major changes**; frontend, business logic, database, auth model, and core features remain largely unchanged.
- A **lint-enforced import boundary** (e.g., `eslint-plugin-boundaries` / `no-restricted-imports`) **MUST** fail the build if Payload is imported outside the permitted packages.

---

## 3. Business Logic Rules

- Business logic **MUST** remain **completely independent of the CMS**.
- Domain models (Gemstone, Collection, Order, Inquiry, Customer, etc.) **MUST** belong to the application (`packages/core/domain`), **not** to Payload.
- All business rules (pricing, inventory reservation, publishing rules, currency conversion, order/CRM workflows) **MUST** live in the **core/domain + services** layer.
- The core **MUST** be unit-testable **without** Payload, the database, or the network (tested against port interfaces with mocks/fakes).
- Domain logic **MUST NOT** contain framework, transport, or persistence concerns.

---

## 4. Frontend Rules

- The luxury website **MUST** communicate **only** with the Application/Service layer (via server-side service calls or stable internal APIs).
- The frontend **MUST NOT** import Payload packages (enforced by lint boundary).
- UI components **MUST** be **reusable, presentational, and independent** of data sources; data is passed in via props/DTOs.
- **MUST** follow the design-system hierarchy: tokens → primitives → composites → blocks → templates → layouts.
- **MUST** meet accessibility standard **WCAG 2.1 AA**.
- **MUST** respect the performance budget (Core Web Vitals); prefer Server Components and static/ISR rendering for public pages.

---

## 5. Database Rules

- **PostgreSQL** remains the primary database.
- Database design **MUST** remain **portable** and owned by our domain (standard, normalized schema with our own conventions).
- **SHOULD** avoid Payload-specific database structures wherever practical; reliance on any CMS-specific bookkeeping **MUST** be isolated behind the repository/adapter layer.
- A future migration to another CMS **MUST NOT** require redesigning the core business schema.
- **MUST** use migrations under version control; **MUST NOT** make manual, untracked schema changes in any shared environment.
- Every content/business table **SHOULD** follow shared conventions: `id`, `status`, `is_hidden`, `sort_order`, timestamps, `created_by`, soft-delete/archive.

---

## 6. API Rules

- **MUST** use **stable API contracts and DTOs** (defined in `packages/contracts`, validated with a schema validator such as Zod).
- API responses **MUST** be independent of Payload's internal shapes (the adapter maps Payload ↔ DTO).
- APIs **MUST** be designed so a **future mobile app or third-party integration** can consume the same contracts.
- **MUST** version public API contracts; breaking changes require a new version, not a silent mutation.
- **MUST** validate all inputs and authorize all access at the API boundary (see §7).

---

## 7. Security Rules

- **MUST** continue following the approved security architecture (Argon2 hashing, optional admin 2FA, secure password reset, session expiration, login-attempt limits, account lockout).
- **MUST** follow **OWASP** best practices (Top 10 and ASVS where practical).
- **MUST NOT** expose secrets anywhere (no secrets in code, client bundles, logs, or the repo). Secrets live only in the host/secret store; `.env` is git-ignored.
- **MUST** validate **every input** server-side (never trust the client).
- **MUST** secure **every upload**: allowlist by MIME + magic bytes, enforce size limits, randomize filenames, store in non-executable S3-compatible storage.
- **MUST** protect **every API endpoint**: authentication + server-side authorization on all state-changing and sensitive read operations.
- **MUST** enforce **least-privilege** everywhere (RBAC roles: Owner, Admin, Editor, Sales, Customer; scoped DB roles; minimal service permissions).
- **MUST** apply security headers (CSP, HSTS, X-Frame-Options/`frame-ancestors`, X-Content-Type-Options, Referrer-Policy, Permissions-Policy), CSRF protection, XSS/SQLi prevention, rate limiting, and bot protection on public forms.
- **MUST** maintain audit logs (login history, failed logins, admin actions) and error monitoring with suspicious-activity alerts.
- **MUST** keep daily automated backups with a tested, documented restore procedure and periodic restore verification.
- **MUST** keep dependencies patched and scanned (Dependabot/Renovate, `npm audit`, CodeQL, secret scanning).

---

## 8. Code Quality Rules

- **Production-quality code only** — no throwaway or "temporary" code in shared branches.
- **TypeScript everywhere**, in `strict` mode. **MUST NOT** use `any` to bypass typing (use proper types or `unknown` with narrowing).
- Components and utilities **MUST** be reusable and follow the design system.
- **MUST** apply **SOLID** principles and **Clean Architecture**.
- **MUST NOT** duplicate code (DRY); extract shared logic into `core`/`ui`/`contracts`.
- **MUST** include proper documentation (READMEs per package, ADRs for decisions).
- Comments **MUST** explain _why_ (intent, trade-offs, constraints), **MUST NOT** merely narrate _what_ the code does.
- **MUST** pass linting, type-checking, formatting, and tests in CI before merge.
- **SHOULD** maintain meaningful test coverage: unit tests for `core`, integration tests for adapters, e2e for critical flows.

---

## 9. Future Expansion Rules

The architecture **MUST** support the following modules as **new domain modules + adapters behind ports**, without redesigning the foundation:

- AI Search · AI Chatbot · Inventory · CRM · Customer Portal · Dealer Portal · E-commerce · Auctions · Analytics · Multi-language · Multi-currency

Rules for expansion:

- Each new capability **MUST** be added as a domain module in `core` with its own ports, implemented by adapters — never by leaking provider-specific code into the frontend or core.
- AI features (search/chatbot) **MUST** sit behind `SearchProvider` / `AIProvider` ports so the underlying engine (Postgres FTS, pgvector, Meilisearch, external LLM) is swappable.
- Payments, search engines, email, and storage **MUST** each be accessed only through their respective port + adapter.
- Multi-language and multi-currency **MUST** be respected in domain models and DTOs from the start (even if not surfaced until their phase).
- New modules **MUST** be feature-flaggable so they can be enabled per phase without destabilizing shipped features.

---

## 10. Development Workflow

- Implementation **MUST** follow the approved phased roadmap. The **entire application MUST NOT** be built at once.
- Implement **one phase at a time**.
- After every completed phase, the implementer **MUST**:
  1. Explain **what** was built.
  2. Explain **why** it was built that way.
  3. Explain **how** it follows this architecture (which rules it satisfies).
  4. **Wait for the Owner's explicit approval** before continuing to the next phase.
- No phase begins without approval of the previous phase.
- Every change **SHOULD** go through version control with clear commits; CI **MUST** pass before merge.
- **MUST NOT** introduce new third-party dependencies or paid services without justification (why needed, free alternative, limitations) and Owner awareness, consistent with the cost-optimization and no-lock-in goals.

### Documentation Maintenance Rule (binding)

Documentation is part of the project and is **never optional**. At the end of **every** phase — and **before** the next phase begins — the implementer **MUST** update, in sync with the codebase:

- `README.md` · `PROJECT_STATUS.md` · `ROADMAP.md` · `CHANGELOG.md` · `DEVELOPMENT_LOG.md` · `AI_CONTEXT.md`

and, where relevant: ADRs in `docs/adr/` (technical decisions), `docs/decisions/` (business decisions), and the affected `docs/` reference areas (api, database, features, ui, runbooks, glossary). Documentation **MUST** always remain synchronized with the code.

**Status ownership (single source of truth):**

- `PROJECT_STATUS.md` — owns **live status** (current phase, progress, active tasks, known issues, next milestone). Canonical; wins any status conflict.
- `README.md` — high-level overview + quick dashboard that **mirrors** `PROJECT_STATUS.md`.
- `ROADMAP.md` — owns **long-term planning**, milestones, and future phases.

**Glossary Rule (binding):** Whenever a new **business**, **architectural**, or **technical** term is introduced (in docs or code), `docs/glossary.md` **MUST** be updated in the **same phase** (ideally the same PR). The glossary is the single source of truth for terminology.

---

## 11. Governance & Amendments

- This document is the **architectural contract**. Any deviation requires a written amendment here, with rationale, approved by the Owner.
- Amendments **MUST** bump the version and update the changelog below.
- Compliance **SHOULD** be enforceable automatically where possible (lint boundaries, CI checks, type strictness) rather than relying on memory.

### Changelog

| Version | Date       | Change                                                                                     |
| ------- | ---------- | ------------------------------------------------------------------------------------------ |
| 1.0     | 2026-06-25 | Initial draft pending Owner approval.                                                      |
| 1.1     | 2026-06-25 | Added binding Documentation Maintenance Rule (incl. PROJECT_STATUS.md and AI_CONTEXT.md).  |
| 1.2     | 2026-06-25 | Designated PROJECT_STATUS.md as canonical live-status source; added binding Glossary Rule. |
