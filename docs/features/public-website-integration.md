# Public Website Integration (Phase 2.1)

> **Status:** Phase 2.1b complete — awaiting Owner approval for 2.1c  
> **Last updated:** 2026-06-26  
> **Related:** [Phase 2.1 Implementation Plan](../architecture/phase-2.1-implementation-plan.md), [Public Read Path](../architecture/public-read-path.md), [ADR-0007](../adr/0007-public-read-path-via-adapter.md)

## Overview

Phase 2.1 connects `apps/web` to CMS content through the hexagonal stack. **`apps/web` remains Payload-free** — it imports `@gemstone/runtime`, `@gemstone/core`, `@gemstone/contracts`, and `@gemstone/ui` only.

## Phase 2.1a — Foundation (Complete)

Delivered in 2.1a:

| Layer | Deliverable |
|-------|-------------|
| `packages/contracts` | Content DTOs (`MediaAssetDto`, `PageDto`, catalog/editorial/site/seo/link/redirect) |
| `packages/core` | Repository ports (incl. Search/Analytics placeholders), read services, minimal `SeoService` |
| `packages/adapters/payload` | `ContentTransport` abstraction, Local API transport, mappers, repository implementations |
| `packages/runtime` | Extended `Services` + `getServices()` wiring |
| `packages/ui` | `SiteHeader`, `SiteFooter`, `Container` (DTO props) |
| `apps/web` | `(site)/layout.tsx` shell fetching globals via `SiteService` |

**Not in 2.1a** (deferred): catalog/journal routes, redirects middleware, ISR polish (milestones 2.1c–2.1e).

## Phase 2.1b — Pages & SEO (Complete)

| Layer | Deliverable |
|-------|-------------|
| `packages/adapters/payload` | Block data mappers, Lexical→HTML, mapper boundary tests |
| `packages/core` | `PageService` section resolution, `SeoService.buildPageMetadata` |
| `packages/ui` | `PageRenderer`, `BlockRenderer`, `CmsImage` |
| `apps/web` | CMS home, catch-all `/[slug]`, per-page metadata |

## Read Path

```text
apps/web → getServices() → SiteService / PageService / …
  → *RepositoryPort → Payload*Repository
    → ContentTransport (Local API) → PostgreSQL
```

## Environment

| Variable | Purpose |
|----------|---------|
| `DATABASE_URL` | Adapter Local API → PostgreSQL |
| `PAYLOAD_SECRET` | Payload init in adapter |
| `CMS_BASE_URL` | Absolute media/asset URLs in mappers |
| `NEXT_PUBLIC_SITE_URL` | Public site canonical URL (`apps/web`) |

## DTO Boundary

Payload documents are mapped inside `packages/adapters/payload/src/mappers/`. Only Zod-validated DTOs from `@gemstone/contracts` cross the adapter boundary.

## Next Milestone

**Phase 2.1c — Catalog:** gemstone/collection routes, showcase block resolution via `CatalogService`.
