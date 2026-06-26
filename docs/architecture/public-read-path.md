# Public Read Path Architecture

> **Status:** Approved for Phase 2.1 planning · **Last updated:** 2026-06-26  
> **Related:** [ADR-0001](../adr/0001-hexagonal-architecture.md), [ADR-0002](../adr/0002-payload-as-replaceable-cms-adapter.md), [ADR-0006](../adr/0006-dedicated-cms-app.md), [ADR-0007](../adr/0007-public-read-path-via-adapter.md), [Phase 2.1 Implementation Plan](./phase-2.1-implementation-plan.md)

This document describes how the **public website** reads CMS content while preserving **Hexagonal Architecture**. It is the authoritative reference for the read-path layering and responsibilities.

---

## 1. End-to-End Flow

```text
┌─────────────────────────────────────────────────────────────────────────┐
│ Browser                                                                 │
│  Receives HTML from Next.js (Server Components). No Payload in bundle.  │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │ HTTPS
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ apps/web — Next.js Server Components & route handlers                   │
│  • Calls getServices() only                                             │
│  • Consumes @gemstone/contracts DTOs                                    │
│  • Renders @gemstone/ui presentational components                       │
│  • MUST NOT import Payload, adapters, or CMS packages                   │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ packages/runtime — Composition root (dependency injection)              │
│  • Wires core services to concrete adapter implementations              │
│  • The ONLY package that imports @gemstone/adapter-payload              │
│  • Frontend imports runtime; runtime imports adapters                     │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ packages/core — Services (use cases)                                    │
│  • PageService, CatalogService (orchestration), SeoService, …           │
│  • Business rules: visibility, SEO merge policy, link resolution        │
│  • Depends ONLY on ports (interfaces) — no transport knowledge        │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ packages/core/ports — Port interfaces                                   │
│  • PageRepositoryPort, CatalogRepositoryPort, GlobalConfigPort, …       │
│  • SearchRepositoryPort (placeholder), AnalyticsService port (future)   │
│  • Describe *what* the core needs, not *how* data is fetched            │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ packages/adapters/payload — Payload adapter (edge layer)                │
│  • Implements all repository ports                                      │
│  • Maps Payload documents → clean domain models / DTOs                  │
│  • COMPLETELY HIDES transport mechanism from inner layers               │
│  • Current transport: Payload Local API (Phase 2.1) — replaceable       │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ Payload Local API (current implementation only)                         │
│  • getPayload({ config }) — internal to adapter                         │
│  • NOT visible to core, runtime, contracts, or apps/web                 │
└───────────────────────────────────┬─────────────────────────────────────┘
                                    │
                                    ▼
┌─────────────────────────────────────────────────────────────────────────┐
│ PostgreSQL — System of record (shared with apps/cms)                     │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## 2. Layer Responsibilities

| Layer | Responsibility | Must NOT |
|-------|----------------|----------|
| **Browser** | Display rendered HTML/CSS; minimal client JS | Import or call Payload |
| **apps/web** | Routing, layout, metadata wiring, UI composition | Import Payload, adapters, or CMS; call Payload REST/GraphQL directly |
| **packages/runtime** | Instantiate adapters; inject into services | Contain business logic or UI |
| **packages/core/services** | Use cases, business rules, orchestration | Know transport (Local API vs REST vs GraphQL) |
| **packages/core/ports** | Stable inward-facing interfaces | Reference Payload types or HTTP |
| **packages/adapters/payload** | Fetch data; map to domain/DTO; hide transport | Contain business rules (mapping/normalization only) |
| **Payload Local API** | Current adapter transport (Phase 2.1) | Leak outside adapter package |
| **PostgreSQL** | Persist content | Be queried directly from apps/web |

---

## 3. Transport Abstraction Principle

The **adapter completely hides the transport mechanism**. Inner layers express needs through **ports**; the adapter decides how to satisfy them.

| Layer | Knows about transport? |
|-------|------------------------|
| `apps/web` | **No** |
| `packages/contracts` | **No** |
| `packages/core` | **No** |
| `packages/runtime` | **No** (only which adapter *implementation* is wired, not its transport) |
| `packages/adapters/payload` | **Yes** — implementation detail, swappable |

**Approved for Phase 2.1:** Payload Local API (simplest, most efficient given shared PostgreSQL with `apps/cms`).

**Future replacements** (adapter-only changes):

- Payload REST API
- Payload GraphQL
- Another CMS adapter (`packages/adapters/<other>/`)
- A dedicated backend read service

Replacing transport must **never** require changes to `apps/web`, `packages/core`, `packages/contracts`, or `packages/runtime` interfaces.

See [ADR-0007](../adr/0007-public-read-path-via-adapter.md) for the formal decision record.

---

## 4. Data Contract Boundary

Payload documents **must never leak** outside the adapter.

```text
Payload document (adapter-private)
        │
        │  mapper (adapter only)
        ▼
Domain model (packages/core)  ← optional internal shape
        │
        │  toDto() / service boundary
        ▼
DTO + Zod schema (packages/contracts)
        │
        ▼
apps/web / packages/ui props
```

Fields removed or transformed at the adapter boundary include (non-exhaustive):

`_status`, `_id`, `createdBy`, `updatedBy`, version metadata, Payload internal timestamps/IDs, draft autosave fields, and any CMS-specific bookkeeping.

Only **clean, stable DTOs** cross into `packages/core` services (as return types) and `apps/web`.

---

## 5. Parallel Concerns (Prepared, Not Phase 2.1)

These services/ports are **architecturally reserved** for future phases:

| Component | Phase 2.1 | Future use |
|-----------|-----------|------------|
| `SearchRepositoryPort` + `SearchService` | Placeholder interfaces only | Postgres FTS, Meilisearch, Elasticsearch, AI semantic search, vector DB |
| `SeoService` | Interface + stub; minimal wiring | Metadata, OG, Twitter, canonical, robots, sitemap, JSON-LD, breadcrumbs, schema.org |
| `AnalyticsService` | Empty interface only | GA4, Clarity, Meta Pixel, LinkedIn Insight, Hotjar |
| `GemstoneService`, `CollectionService`, `CategoryService` | May defer; `CatalogService` as temporary orchestrator | Split when catalog logic grows |

---

## 6. Environment Variables (Read Path)

| Variable | Used by | Purpose |
|----------|---------|---------|
| `DATABASE_URL` | Adapter (server runtime) | Current Local API transport — PostgreSQL connection |
| `PAYLOAD_SECRET` | Adapter (server runtime) | Payload initialization (same secret as `apps/cms`) |
| `CMS_BASE_URL` | Adapter mappers | Base URL for absolute links and media assets (transport-agnostic name) |
| `NEXT_PUBLIC_SITE_URL` | `apps/web` | Public site canonical origin |

`CMS_BASE_URL` is intentionally **not** named `CMS_PUBLIC_URL` or `PAYLOAD_REST_URL` — it denotes the CMS host origin regardless of whether the adapter uses Local API, REST, or a future transport. See [Phase 2.1 Implementation Plan § Environment](./phase-2.1-implementation-plan.md#environment-variables).

---

## 7. Why This Preserves Hexagonal Architecture

1. **Dependency Rule:** Dependencies point inward. The web app depends on services; services depend on ports; only the adapter depends on Payload/PostgreSQL transport.
2. **Replaceable CMS:** Swapping Payload means replacing `apps/cms` + `packages/adapters/payload` — not the public site or business logic.
3. **Testability:** Core services unit-test against port fakes with zero network, DB, or Payload.
4. **Stable contracts:** `packages/contracts` DTOs are the public shape for the frontend and future clients (mobile, integrations).
5. **Transport opacity:** Local API is an implementation choice, not an architectural commitment.

---

## 8. Related Documents

- [Phase 2.1 Implementation Plan](./phase-2.1-implementation-plan.md) — delivery milestones, DTO rules, performance budget
- [ADR-0007: Public Read Path via Adapter](../adr/0007-public-read-path-via-adapter.md)
- [`ARCHITECTURE.md`](../../ARCHITECTURE.md) — top-level architecture
- [`PROJECT_RULES.md`](../../PROJECT_RULES.md) §2, §4, §6 — binding rules
