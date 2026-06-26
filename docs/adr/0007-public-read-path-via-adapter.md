# ADR-0007: Public Read Path via Adapter

- **Status:** Proposed (pending Owner sign-off before Phase 2.1 implementation)
- **Date:** 2026-06-26
- **Deciders:** Owner, Software Architect
- **Related:** ADR-0001 (Hexagonal), ADR-0002 (Payload as adapter), ADR-0006 (Dedicated CMS app), [`docs/architecture/public-read-path.md`](../architecture/public-read-path.md), [`docs/architecture/phase-2.1-implementation-plan.md`](../architecture/phase-2.1-implementation-plan.md)

## Problem / Context

Phase 1 delivered a fully managed Payload CMS (`apps/cms`) with 18 collections, 3 globals, a page builder, and RBAC. The public website (`apps/web`) remains a Phase 0 placeholder and does not yet render CMS content.

We must connect the public site to the CMS while:

1. Keeping **`apps/web` 100% Payload-free** (ADR-0006, PROJECT_RULES.md §2).
2. Preserving **Hexagonal Architecture** — business logic and frontend must not depend on Payload shapes or transport.
3. Choosing a **practical Phase 2.1 transport** that works with our shared PostgreSQL deployment model.
4. Ensuring the transport choice is **not a permanent architectural lock-in** — future migration to REST, GraphQL, another CMS, or a dedicated read service must require **adapter-only** changes.

Phase 2.1 scope is **public read-path integration only** (no customer accounts, CRM, search implementation, or analytics implementation).

## Decision

Adopt a **port-driven public read path** where:

1. **`apps/web`** calls **`getServices()`** from `@gemstone/runtime` and consumes **`@gemstone/contracts` DTOs** only.
2. **`packages/core`** exposes **services** (use cases) that depend on **repository ports** (interfaces), not on Payload or HTTP.
3. **`packages/adapters/payload`** implements those ports, **maps Payload documents to clean DTOs/domain models**, and **completely hides the transport mechanism**.
4. For **Phase 2.1**, the adapter's transport implementation is the **Payload Local API** (`getPayload`) against the **shared PostgreSQL** database (same as `apps/cms`).
5. **Payload documents must never leak** outside the adapter — internal fields (`_status`, `_id`, `createdBy`, `updatedBy`, version metadata, etc.) are stripped or transformed before data reaches core or the web app.

Transport is an **adapter implementation detail**. `apps/web`, `packages/core`, `packages/contracts`, and `packages/runtime` **must never know** whether the adapter uses Local API, REST, GraphQL, another CMS, or another backend service.

## Alternatives Considered

### A. Payload Local API in adapter (chosen for Phase 2.1)

The adapter calls `getPayload({ config })` and queries PostgreSQL directly via Payload's data layer.

- **Pros:** Simplest for shared DB; efficient relationship depth/populate; aligns with ADR-0006 implementation notes; no network hop; `overrideAccess` for admin-only collections (e.g. redirects) without schema changes.
- **Cons:** `apps/web` server runtime needs `DATABASE_URL` + `PAYLOAD_SECRET`; couples adapter transport to DB credentials on the web tier (mitigate with read-only DB role in production).

### B. Payload REST API (`CMS_BASE_URL/api/...`) in adapter

The adapter uses HTTP `fetch` against `apps/cms` REST endpoints.

- **Pros:** Web tier needs no database credentials; clearer network boundary between apps.
- **Cons:** Extra latency; Payload JSON response shapes still adapter-private but harder to optimize; depth/populate via query strings; operational dependency on CMS app availability for every read.

### C. Payload GraphQL in adapter

Same as B but via `/api/graphql`.

- **Pros:** Flexible field selection in one request.
- **Cons:** GraphQL complexity; same network/availability concerns; still Payload-coupled at adapter edge.

### D. Direct Payload REST/GraphQL from `apps/web`

Frontend or route handlers call CMS API directly.

- **Rejected:** Violates PROJECT_RULES.md §2 (web must not call Payload APIs); bypasses core services and business rules; breaks replaceability.

### E. Shared read microservice

Dedicated read API service fronting PostgreSQL or search index.

- **Deferred:** Valid long-term for scale/search; unnecessary complexity for Phase 2.1.

## Why Local API Is Chosen Today

1. **Simplest and most efficient** for our current architecture: two Next.js apps, one PostgreSQL database (DEPLOYMENT.md Path A).
2. **Matches ADR-0006** intent: adapter implements ports via Payload Local API.
3. **Minimizes Phase 2.1 delivery risk** — relationship population, draft filtering, and admin-only reads (redirects) are straightforward.
4. **Does not foreclose alternatives** — transport stays inside the adapter; ports and services remain identical when switching to REST or another CMS.

## Why Transport Remains Replaceable

- **Ports** describe *what* the core needs (`findPublishedPageBySlug`, `listGemstones`, …), not *how* data is retrieved.
- **Mappers** in the adapter are the only place that understand Payload document shapes.
- **DTOs** in `packages/contracts` are transport- and CMS-neutral.
- **`packages/runtime`** wires an adapter *implementation* but does not encode transport choice in service APIs.
- Replacing Local API with REST requires **rewriting adapter repository classes and mappers only** — not services, ports (method signatures stable), contracts, runtime interfaces, or `apps/web`.

Formal documentation: [`docs/architecture/public-read-path.md`](../architecture/public-read-path.md).

## Trade-offs

| Gain | Give up |
|------|---------|
| Clean hexagonal boundary; testable core | Adapter package grows (repositories + mappers) |
| Fast reads; simple Phase 2.1 delivery | Web server holds DB credentials (Option A) |
| CMS replaceability structurally enforced | Initial adapter work to map 15 blocks + catalog |
| Stable DTO contract for frontend/mobile | Mapper maintenance when CMS schema evolves |

## Consequences

- **`packages/adapters/payload`** gains `payload` and database dependencies for Local API transport (Phase 2.1).
- **`apps/web` server runtime** requires `DATABASE_URL`, `PAYLOAD_SECRET`, and `CMS_BASE_URL` in environment (document in `.env.example` at implementation time).
- **New core ports and services** are introduced per [Phase 2.1 Implementation Plan](../architecture/phase-2.1-implementation-plan.md).
- **Placeholder ports/services** (`SearchRepositoryPort`, `SearchService`, `AnalyticsService`) are added as architectural hooks — no implementation in Phase 2.1.
- **ESLint boundaries unchanged:** Payload imports remain forbidden outside `apps/cms`, `packages/cms`, `packages/adapters/payload`.

## Future Migration Path

To switch from Local API to another transport (e.g. REST or a non-Payload CMS):

1. Implement new repository classes behind the **same port interfaces** (or add `packages/adapters/<new-provider>`).
2. Rewrite **mappers** for the new source shapes; preserve **DTO output**.
3. Update **`packages/runtime`** to wire the new adapter (one composition-root change).
4. Adjust **environment variables** (e.g. remove `DATABASE_URL` from web tier if moving to HTTP-only adapter).
5. **No changes** to `apps/web` routes/components if DTOs are stable.

To add **search** (Postgres FTS, Meilisearch, Elasticsearch, AI semantic search, vector DB):

1. Implement `SearchRepositoryPort` in an adapter (may be same or separate package).
2. Flesh out `SearchService` business rules in core.
3. Frontend continues to call `getServices().search` — no transport knowledge.

## Implementation Notes

- Do **not** begin code until Owner explicitly approves Phase 2.1 implementation after this ADR and plan revision.
- ADR status moves to **Accepted** when Owner approves implementation start.
- If transport strategy changes before implementation, supersede or amend this ADR — do not silently diverge.
