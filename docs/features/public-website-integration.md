# Public Website Integration (Phase 2.1)

> **Status:** Phase 2.1 complete — awaiting Owner approval for Phase 2.2  
> **Last updated:** 2026-06-27  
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

**Not in 2.1a** (deferred): journal routes, redirects middleware, ISR polish (milestones 2.1d–2.1e).

## Phase 2.1b — Pages & SEO (Complete)

| Layer | Deliverable |
|-------|-------------|
| `packages/adapters/payload` | Block data mappers, Lexical→HTML, mapper boundary tests |
| `packages/core` | `PageService` section resolution, `SeoService.buildPageMetadata` |
| `packages/ui` | `PageRenderer`, `BlockRenderer`, `CmsImage` |
| `apps/web` | CMS home, catch-all `/[slug]`, per-page metadata |

## Phase 2.1c — Catalog (Complete)

| Layer | Deliverable |
|-------|-------------|
| `packages/contracts` | `CollectionDetailDto`, `GemstoneDto` extensions (`descriptionHtml`, `relatedGemstones`, `categorySlug`) |
| `packages/core` | Extended `CatalogRepositoryPort`, `CatalogService.enrichPageBlocks`, `SeoService.buildCatalogMetadata`, `PageService` showcase enrichment |
| `packages/adapters/payload` | Catalog mappers + repository (list by ids, featured, related, collection detail), `catalog.mapper.test.ts` |
| `packages/ui` | `GemstoneCard`, `GemstoneDetail`, `CollectionCard`, `CollectionGrid`, showcase blocks in `BlockRenderer` |
| `apps/web` | `/gemstones`, `/gemstones/[slug]`, `/collections`, `/collections/[slug]`, catalog SEO metadata |

### Catalog routes

| Route | Purpose |
|-------|---------|
| `/gemstones` | Public gemstone index; optional `?category={slug}` filter |
| `/gemstones/[slug]` | Gemstone detail + related gemstones (same category) |
| `/collections` | Collection index |
| `/collections/[slug]` | Collection detail with nested gemstone cards |

Showcase blocks (`gemstoneShowcase`, `collectionShowcase`) resolve at page-render time via `CatalogService.enrichPageBlocks` — manual IDs, category mode, featured mode, or default listing.

## Phase 2.1d — Editorial & Redirects (Complete)

| Layer | Deliverable |
|-------|-------------|
| `packages/contracts` | `TestimonialDto`, `TeamMemberDto`, `SiteSettingsDto.maps` |
| `packages/core` | `EditorialService.enrichPageBlocks`, `RedirectService`, extended `PageService` (editorial + contact map enrichment) |
| `packages/adapters/payload` | Lexical→HTML for blog posts, testimonial/team mappers, editorial repository tests |
| `packages/ui` | `BlogPostCard`, `BlogPostDetail`, `BlogPostGrid`, `TestimonialsBlock`, `TeamGridBlock`, hero CTAs, contact map |
| `apps/web` | `/journal`, `/journal/[slug]`, editorial SEO, redirect middleware + lookup API |

### Journal routes

| Route | Purpose |
|-------|---------|
| `/journal` | Published blog post index |
| `/journal/[slug]` | Blog detail with rich text (`contentHtml`) |

### Redirects

CMS-managed redirects resolve via `middleware.ts` → `/api/redirects/lookup` → `RedirectService` → adapter (Payload hidden).

All 15 CMS block types now render (no placeholders remaining).

## Phase 2.1e — Polish (Complete)

| Layer | Deliverable |
|-------|-------------|
| `apps/web` | `unstable_cache` (300s) for globals/pages; loading/error UI; enhanced 404 |
| `apps/web` | Static `robots.ts`; dynamic `sitemap.ts`; Twitter card metadata |
| `packages/core` | `SitemapService`; SEO `noIndex` defaults fixed for published content |
| `packages/contracts` | `SitemapEntryDto`, `RobotsPolicyDto` |
| `packages/ui` | `CmsImage` srcset; mobile nav; skip link; focus states |

See [Phase 2.1 Architecture Review](../architecture/phase-2.1-architecture-review.md).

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

**Phase 2.2** — Customer accounts & inquiries (per ROADMAP).
