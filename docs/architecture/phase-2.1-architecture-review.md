# Phase 2.1 Architecture Review

> **Status:** Phase 2.1 complete (2.1a–e) · **Last updated:** 2026-06-27  
> **Related:** [ADR-0007](../adr/0007-public-read-path-via-adapter.md), [Public Website Integration](../features/public-website-integration.md)

## Overview

Phase 2.1 delivers a Payload-free public read path from `apps/web` through hexagonal layers to PostgreSQL. All CMS content crosses the adapter boundary as Zod-validated DTOs from `@gemstone/contracts`.

```text
apps/web
  → getServices()                         @gemstone/runtime
    → PageService, CatalogService,
      EditorialService, SiteService,
      SeoService, SitemapService,
      RedirectService
      → *RepositoryPort                 @gemstone/core/ports
        → Payload*Repository            @gemstone/adapter-payload
          → ContentTransport (Local API)
            → PostgreSQL
```

---

## Service Boundaries

| Service | Responsibility | Depends on |
|---------|----------------|------------|
| **SiteService** | Globals: settings, navigation, footer | `GlobalConfigRepositoryPort` |
| **PageService** | CMS pages, section expansion, block enrichment | `PageRepositoryPort`, `SectionRepositoryPort`, `CatalogService`, `EditorialService`, `GlobalConfigRepositoryPort` |
| **CatalogService** | Gemstones, collections, showcase blocks | `CatalogRepositoryPort` |
| **EditorialService** | Blog posts, testimonials/team block enrichment | `EditorialRepositoryPort` |
| **SeoService** | Framework-neutral metadata merge | None (pure) |
| **SitemapService** | Public URL aggregation for sitemap/robots | `PageRepositoryPort`, `CatalogRepositoryPort`, `EditorialRepositoryPort` |
| **RedirectService** | CMS redirect lookup | `RedirectRepositoryPort` |
| **HealthService** | Liveness / CMS configured check | `CmsStatusPort` |
| **SearchService** | Placeholder | `SearchRepositoryPort` (empty) |
| **AnalyticsService** | Placeholder | `AnalyticsPort` (empty) |

### Orchestration notes

- **PageService** is the primary composition point for CMS page rendering — it chains section resolution → catalog enrichment → editorial enrichment → contact map enrichment.
- **CatalogService** and **EditorialService** each own `enrichPageBlocks` for their block types. This pattern should be consolidated if block types grow further.
- **SeoService** stays framework-neutral; `apps/web/src/lib/site-metadata.ts` maps to Next.js `Metadata`.

---

## Port Usage

| Port | Methods | Adapter implementation |
|------|---------|------------------------|
| `PageRepositoryPort` | `findPublishedBySlug`, `findPublishedHome`, `listPublishedSlugs` | `PayloadPageRepository` |
| `SectionRepositoryPort` | `findPublishedById` | `PayloadSectionRepository` |
| `CatalogRepositoryPort` | gemstone/collection CRUD + slug lists + related | `PayloadCatalogRepository` |
| `EditorialRepositoryPort` | blog + testimonials/team + slug lists | `PayloadEditorialRepository` |
| `GlobalConfigRepositoryPort` | settings, navigation, footer | `PayloadGlobalConfigRepository` |
| `RedirectRepositoryPort` | `findByFromPath` | `PayloadRedirectRepository` |
| `SearchRepositoryPort` | (empty) | `{}` |
| `AnalyticsPort` | (empty) | `{}` |

All public reads use `publishedWhere()` or `publicGemstoneWhere()` in the adapter — drafts never cross the DTO boundary.

---

## Dependency Graph

```mermaid
flowchart TB
  subgraph web ["apps/web"]
    Routes["Route handlers"]
    Meta["site-metadata.ts"]
    Cache["cached-services.ts"]
    MW["middleware.ts"]
  end

  subgraph runtime ["packages/runtime"]
    GS["getServices()"]
  end

  subgraph core ["packages/core"]
    PS["PageService"]
    CS["CatalogService"]
    ES["EditorialService"]
    SS["SiteService"]
    SEO["SeoService"]
    SM["SitemapService"]
    RD["RedirectService"]
  end

  subgraph adapter ["packages/adapters/payload"]
    Repos["Payload*Repository"]
    Transport["ContentTransport"]
  end

  Routes --> GS
  Meta --> GS
  Cache --> GS
  MW --> GS
  GS --> PS & CS & ES & SS & SEO & SM & RD
  PS --> CS & ES
  CS --> Repos
  ES --> Repos
  SS --> Repos
  SM --> Repos
  RD --> Repos
  Repos --> Transport
```

**Lazy loading:** `packages/runtime` uses `createRequire` so health-only routes do not initialize Payload/sharp at module init.

**Caching:** Hot globals and home/page reads use `unstable_cache` (300s revalidation) in `apps/web/src/lib/cached-services.ts`. Routes remain `force-dynamic` to avoid build-time CMS/sharp dependency during static prerender.

---

## Future Refactoring Recommendations

1. **Split CatalogService** into `GemstoneService`, `CollectionService`, `CategoryService` (pre-planned in ADR-0007).
2. **BlockEnrichmentService** — unify `CatalogService.enrichPageBlocks` and `EditorialService.enrichPageBlocks` behind a single registry keyed by block type.
3. **On-demand revalidation** — wire CMS publish hooks to `revalidateTag('cms-pages')` etc. when webhook infrastructure is available.
4. **Segment-level ISR** — once build environments have DATABASE_URL + sharp, evaluate `revalidate = 300` segment config for static prerender on Vercel.
5. **JSON-LD / breadcrumbs** — extend `SeoService` for structured data (Phase 5+ or post-2.2).
6. **Redirect middleware** — add in-memory or edge cache for redirect lookups to reduce internal fetch overhead.
7. **next/image wrapper** — optional `apps/web` component wrapping `CmsImage` for automatic format negotiation via Next.js image optimizer.
8. **Health route isolation** — split `/api/health` from content repo import chain to eliminate Payload webpack warnings in web build.

---

## Phase 2.1 Deliverables Checklist

| Milestone | Status |
|-----------|--------|
| 2.1a Foundation (ports, DTOs, adapter, layout) | ✅ |
| 2.1b Pages & SEO (BlockRenderer, catch-all) | ✅ |
| 2.1c Catalog (gemstones, collections, showcase) | ✅ |
| 2.1d Editorial (journal, blocks, redirects) | ✅ |
| 2.1e Polish (cache, 404, a11y, sitemap, images) | ✅ |

**Not in Phase 2.1:** search, CRM, inventory, payments, AI, customer auth, dealer portal.
