# Phase 2.1 — Public Website Integration

> **Implementation plan (revised)** · **Status:** Approved in principle — awaiting explicit approval to begin code · **Last updated:** 2026-06-26  
> **Related:** [Public Read Path Architecture](./public-read-path.md), [ADR-0007](../adr/0007-public-read-path-via-adapter.md), [ADR-0006](../adr/0006-dedicated-cms-app.md)

Phase 2.1 connects the public Next.js website to Payload CMS content via the hexagonal stack. **No customer accounts, CRM, search implementation, or analytics implementation** in this phase.

---

## 1. Goals & Non-Goals

### Goals

- Render published CMS content on `apps/web` (home, CMS pages, catalog, journal).
- Preserve **100% Payload-free** public app (ADR-0006).
- Introduce ports, services, DTOs, adapter mappers, and UI block components.
- Prepare architecture for **search**, **SEO**, **analytics**, and **catalog decomposition** without implementing them.

### Non-Goals (defer)

- Customer auth, wishlist, inquiries, appointments (Phase 2 full).
- Search implementation (Postgres FTS, Meilisearch, Elasticsearch, AI semantic, vector DB).
- Analytics implementation (GA4, Clarity, Meta Pixel, etc.).
- Cart, checkout, orders (Phase 3).
- i18n / multi-currency (Phase 4).

---

## 2. Transport Abstraction (Binding Rule)

### Principle

**The adapter completely hides the transport mechanism.**

| Package | May know transport? |
|---------|---------------------|
| `apps/web` | **Never** |
| `packages/contracts` | **Never** |
| `packages/core` | **Never** |
| `packages/runtime` | **Never** (wires adapter implementation, not transport) |
| `packages/adapters/payload` | **Yes** — private implementation detail |

Inner layers express needs through **ports**. The adapter decides how to satisfy them:

- Payload Local API ← **current Phase 2.1 implementation**
- Payload REST API ← future adapter rewrite
- Payload GraphQL ← future adapter rewrite
- Another CMS adapter ← new `packages/adapters/<provider>/`
- Dedicated backend read service ← new adapter

**Future transport replacement requires changing ONLY the adapter** (and runtime wiring to a different adapter package if needed). Port interfaces, service signatures, DTOs, and `apps/web` remain stable.

See [ADR-0007](../adr/0007-public-read-path-via-adapter.md) and [public-read-path.md](./public-read-path.md).

---

## 3. Layer Architecture (Revised)

```text
apps/web
  → getServices()                    @gemstone/runtime
    → PageService, CatalogService, SeoService, EditorialService, …
      → *RepositoryPort              @gemstone/core/ports
        → Payload*Repository         @gemstone/adapter-payload
          → [transport: Local API]   adapter-private
            → PostgreSQL
```

### 3.1 `packages/core`

#### Domain (`domain/`)

Portable models owned by the application — not Payload shapes. Examples: `Page`, `PageBlock` (discriminated union), `Gemstone`, `Collection`, `Category`, `BlogPost`, `MediaAsset`, `SeoMetadata`, `SiteSettings`, `NavMenu`, `FooterContent`, `ResolvedLink`, `Redirect`.

#### Ports (`ports/`)

| Port | Phase 2.1 | Notes |
|------|-----------|-------|
| `PageRepositoryPort` | Implement | `findPublishedBySlug`, `findPublishedHome` |
| `SectionRepositoryPort` | Implement | For `reusableSection` blocks |
| `CatalogRepositoryPort` | Implement | Temporary aggregate; see § Catalog decomposition |
| `EditorialRepositoryPort` | Implement | Blog list/detail |
| `GlobalConfigRepositoryPort` | Implement | Site settings, navigation, footer |
| `RedirectRepositoryPort` | Implement | Server-side redirect lookup |
| `SearchRepositoryPort` | **Placeholder only** | Empty interface; no methods or stub methods throwing `not implemented` |
| `AnalyticsPort` | **Placeholder only** | Empty interface for future event dispatch |

#### Services (`services/`)

| Service | Phase 2.1 responsibility | Future scope |
|---------|--------------------------|--------------|
| `PageService` | Fetch published pages; resolve reusable sections; orchestrate block data | — |
| `CatalogService` | **Temporary orchestration layer** — delegates catalog reads; see §4 | Split into Gemstone/Collection/Category services |
| `EditorialService` | Blog listing and detail | — |
| `SiteService` | Globals: settings, navigation, footer; maintenance mode check | Does **not** own SEO |
| `SeoService` | **Architecture only** — interface + stub; wire minimally | Metadata, OG, Twitter, canonical, robots, sitemap, JSON-LD, breadcrumbs, schema.org, SEO defaults |
| `SearchService` | **Placeholder only** — empty/stub | Postgres FTS, Meilisearch, Elasticsearch, AI semantic, vector DB |
| `AnalyticsService` | **Placeholder only** — empty interface | GA4, Clarity, Meta Pixel, LinkedIn Insight, Hotjar |
| `HealthService` | Existing | — |

**Future catalog split (prepared, not Phase 2.1):**

- `GemstoneService` — gemstone list/detail, featured, filters, portfolio pricing display rules.
- `CollectionService` — collection list/detail, editorial groupings.
- `CategoryService` — taxonomy, category landing pages.

When split, `CatalogService` either **deprecates** or becomes a thin **facade** that delegates to the three services — it must **not** accumulate all catalog business logic indefinitely.

#### Tests

Core unit tests use **port fakes only** — no Payload, PostgreSQL, or network.

---

### 3.2 `packages/contracts`

Zod-validated DTOs — **transport-neutral, Payload-neutral**.

#### DTO boundary rules (binding)

1. **Payload documents MUST NEVER leak outside the adapter.**
2. The adapter **removes or transforms** all internal Payload fields before data crosses the adapter boundary, including but not limited to:
   - `_status`
   - `_id` (map to domain `id` / DTO `id` as plain string)
   - `createdBy`, `updatedBy`
   - Version / draft autosave metadata
   - Payload-specific timestamps or internal IDs not in our domain contract
   - Any field not explicitly part of the public DTO schema
3. **Only clean, stable DTOs** may reach `packages/core` (as service return types) and `apps/web`.
4. Services validate outbound data with Zod where appropriate (`packages/contracts` schemas).

#### DTO modules (planned)

| Module | Key DTOs |
|--------|----------|
| `content/page.dto.ts` | `PageDto`, `PageBlockDto` (discriminated union) |
| `content/catalog.dto.ts` | `GemstoneDto`, `GemstoneCardDto`, `CollectionDto`, `CategoryDto`, … |
| `content/editorial.dto.ts` | `BlogPostDto`, `BlogPostCardDto` |
| `content/site.dto.ts` | `SiteSettingsDto`, `NavigationDto`, `FooterDto` |
| `content/media.dto.ts` | `MediaAssetDto` — see § Media DTO |
| `content/seo.dto.ts` | `SeoMetadataDto` — consumed by `SeoService` |
| `content/link.dto.ts` | `ResolvedLinkDto` |

---

### 3.3 MediaAsset DTO (architecture — future-ready)

`MediaAssetDto` is designed for responsive delivery and future image optimization. **No implementation in planning phase** — schema shape only.

| Field | Type | Purpose |
|-------|------|---------|
| `id` | `string` | Stable public identifier (not Payload `_id`) |
| `alt` | `string` | Accessibility |
| `caption` | `string?` | Display |
| `kind` | `'image' \| 'video' \| 'document'` | Renderer selection |
| `width` | `number?` | Intrinsic width |
| `height` | `number?` | Intrinsic height |
| `aspectRatio` | `number?` | `width / height` — layout stability |
| `dominantColor` | `string?` | Placeholder / LQIP-style backgrounds |
| `urls.original` | `string` | Full-resolution source |
| `urls.thumbnail` | `string?` | ~400px class |
| `urls.small` | `string?` | Small breakpoint |
| `urls.medium` | `string?` | Medium breakpoint |
| `urls.large` | `string?` | Large / hero class |
| `urls.webp` | `string?` | Modern format (when available) |
| `urls.avif` | `string?` | Modern format (when available) |

Adapter maps Payload `sizes` (thumbnail, card, hero, og) → normalized URL keys. Absolute URLs built with `CMS_BASE_URL` (see § Environment).

`packages/ui` `CmsImage` component will consume this DTO (implementation phase).

---

### 3.4 `packages/adapters/payload`

- Implements all **non-placeholder** repository ports.
- **Private submodules:** `client/` (transport — Local API today), `repositories/`, `mappers/`.
- Transport code **must not** be imported by core, runtime, contracts, or web.
- Mappers are the **only** place that import or reference Payload document types.

**Phase 2.1 transport:** Payload Local API (`getPayload` + shared PostgreSQL).

---

### 3.5 `packages/runtime`

Extend `Services` and `getServices()`:

```text
Services {
  health: HealthService
  pages: PageService
  catalog: CatalogService      // temporary orchestrator
  editorial: EditorialService
  site: SiteService
  seo: SeoService              // stub in 2.1
  search: SearchService        // placeholder
  analytics: AnalyticsService  // placeholder
}
```

Runtime wires Payload adapter implementations. **No transport types** in runtime exports.

---

### 3.6 `packages/ui`

Presentational components only — props from `@gemstone/contracts` DTOs.

- Layout: `SiteHeader`, `SiteFooter`, `Container`
- Blocks: one component per block type
- Catalog: `GemstoneCard`, `CollectionCard`
- Media: `CmsImage` (consumes `MediaAssetDto`)

---

### 3.7 `apps/web` (Payload-free)

| Area | Changes |
|------|---------|
| Routes | Home (`slug: home`), `/[slug]`, `/gemstones`, `/collections`, `/journal`, … |
| Layout | `(site)/layout.tsx` — globals via `SiteService` |
| Components | `BlockRenderer`, `PageRenderer` |
| Config | `images.remotePatterns` for `CMS_BASE_URL`; CSP updates |
| Middleware | Redirect lookup (evaluate Node vs edge — see Risks) |

**Reserved segments:** `gemstones`, `collections`, `journal`, `api`, `_next`.

---

## 4. Catalog Decomposition Strategy

### Phase 2.1 (temporary)

`CatalogService` + `CatalogRepositoryPort` act as an **orchestration layer** for catalog reads in Phase 2.1. Acceptable scope:

- Delegating gemstone/collection/category queries to the repository.
- Applying cross-cutting catalog rules (e.g. public visibility, portfolio pricing display).

### Anti-pattern (explicitly forbidden)

Using `CatalogService` as a **dumping ground** for all catalog business logic, SEO, search facets, inventory rules, or CRM-related behavior.

### Evolution path (post–Phase 2.1)

```text
CatalogService (facade or deprecated)
  ├── GemstoneService   + GemstoneRepositoryPort
  ├── CollectionService + CollectionRepositoryPort
  └── CategoryService   + CategoryRepositoryPort
```

Repository port may split in parallel. Services and ports are designed **now** so the split is additive, not a refactor of `apps/web`.

---

## 5. SeoService (Dedicated — Not SiteService)

SEO is **not** owned by `SiteService`.

| Service | Owns |
|---------|------|
| `SiteService` | Business info, contact, navigation, footer, maintenance mode |
| `SeoService` | Metadata, OpenGraph, Twitter cards, canonical URLs, robots directives, sitemap generation, JSON-LD, breadcrumbs, schema.org markup, SEO default merge policy |

### Phase 2.1

- Define `SeoService` interface and stub implementation.
- Minimal wiring: `buildPageMetadata(pageDto, siteDefaults)` for `generateMetadata` in routes.
- **Do not** implement sitemap, JSON-LD, breadcrumbs, or full schema.org yet — architecture only.

### Data flow

```text
PageService / CatalogService / EditorialService
  → returns entity DTO with embedded SeoMetadataDto
SeoService
  → merges entity SEO + SiteSettings default SEO → final SeoMetadataDto for <head>
apps/web generateMetadata()
  → consumes SeoService output only
```

---

## 6. Search Architecture (Placeholder Only)

### `SearchRepositoryPort` (empty / placeholder)

Reserved methods (signatures TBD when search phase begins):

- `search(query, options)` → ranked results
- Optional: `suggest(partialQuery)`

### `SearchService` (empty / placeholder)

Future responsibilities:

- Query normalization
- Facet/filter orchestration
- Delegation to `SearchRepositoryPort`

### Future adapter backends (one port, many implementations)

| Backend | Adapter location |
|---------|------------------|
| PostgreSQL Full Text Search | `packages/adapters/payload` or `packages/adapters/postgres-search` |
| Meilisearch | `packages/adapters/meilisearch` |
| Elasticsearch | `packages/adapters/elasticsearch` |
| AI semantic / vector DB | `packages/adapters/<provider>` |

**Phase 2.1:** Register stub in runtime; no routes, no UI, no queries.

---

## 7. Analytics Architecture (Placeholder Only)

### `AnalyticsService` (empty interface)

Future responsibilities (not implemented):

- Abstract event dispatch (`pageView`, `conversion`, custom events)
- Provider plugins: GA4, Microsoft Clarity, Meta Pixel, LinkedIn Insight, Hotjar

### `AnalyticsPort` (optional companion)

If event delivery is externalized later, analytics adapter implements the port. Phase 2.1: interface only in core; no scripts in `apps/web` layout.

---

## 8. Environment Variables

| Variable | Consumer | Purpose |
|----------|----------|---------|
| `DATABASE_URL` | Adapter (web server SSR) | Local API transport — PostgreSQL |
| `PAYLOAD_SECRET` | Adapter | Payload init |
| `CMS_BASE_URL` | Adapter mappers | Base origin for media and absolute CMS asset URLs |
| `NEXT_PUBLIC_SITE_URL` | `apps/web` | Public site canonical URL |

### Why `CMS_BASE_URL` (not `CMS_PUBLIC_URL`)

| Name | Problem |
|------|---------|
| `CMS_PUBLIC_URL` | Implies HTTP/public API surface; misleading if adapter uses Local API (no HTTP to CMS). |
| `PAYLOAD_REST_URL` | Couples env naming to Payload REST — wrong if transport changes. |
| **`CMS_BASE_URL`** | **Transport-agnostic:** the origin of the CMS host used to resolve user-facing asset URLs and absolute links, regardless of Local API, REST, GraphQL, or future CMS host. Same variable works if `apps/cms` serves media at `{CMS_BASE_URL}/api/media/file/...` today and if a CDN or different host is used tomorrow. |

Example dev value: `CMS_BASE_URL=http://localhost:3001`

---

## 9. Performance Budget (Architectural Goals)

These are **targets for Phase 2.1 and beyond** — not implementation tasks in the planning phase.

| Metric | Target |
|--------|--------|
| Lighthouse Performance | **> 95** |
| Lighthouse Accessibility | **> 95** |
| Lighthouse Best Practices | **> 95** |
| Lighthouse SEO | **> 95** |
| Initial JS (First Load) | **< 150 KB** |
| Home page total weight | **< 2 MB** (initial load) |
| Images | Responsive srcset via `MediaAssetDto`; lazy below fold; modern formats when available |
| Rendering | **Server Components by default** |
| Client JS | **Minimal** — interactive islands only (nav mobile menu, carousels if needed) |
| Caching | ISR / `revalidate` on public routes; React `cache()` for deduplicated service calls |
| Fonts | Self-hosted or `next/font`; avoid render-blocking third parties |

Violations require explicit Owner approval or a documented ADR amendment.

---

## 10. Block Renderer & Routes

(Unchanged from initial plan — see block slug → UI component mapping in prior review.)

**Home:** CMS page with slug `home`.  
**Journal path:** `/journal` (confirm with Owner at implementation start).

---

## 11. Revised Milestone Order (Phase 2.1)

| Milestone | Deliverable | Architectural additions |
|-----------|-------------|-------------------------|
| **2.1a — Foundation** | Ports (incl. placeholders), DTO schemas (incl. `MediaAssetDto`), adapter client + transport abstraction docs, runtime wiring, `SiteService`, layout shell | `SearchRepositoryPort`, `SearchService`, `AnalyticsService`, `SeoService` stubs |
| **2.1b — Pages & SEO stub** | `PageService`, `BlockRenderer`, home + catch-all pages, `SeoService.buildPageMetadata` minimal | DTO boundary enforced in mappers |
| **2.1c — Catalog** | `CatalogService` as orchestrator only, gemstone/collection routes, showcase blocks | Document catalog split plan in code comments / feature doc |
| **2.1d — Editorial** | `EditorialService`, journal routes, rich text via adapter mapper | — |
| **2.1e — Polish** | Redirects, 404, ISR, performance budget verification, responsive/a11y pass | Lighthouse against §9 targets |

Each milestone: lint, type-check, test, build green before next.

---

## 12. Testing Strategy

| Layer | Approach |
|-------|----------|
| `packages/core` | Unit tests with port fakes; `SeoService` merge rules; visibility rules |
| `packages/contracts` | Zod schema tests; ensure no Payload field names in schemas |
| `packages/adapters/payload` | Integration tests + mapper tests; assert no `_status` in DTO output |
| `apps/web` | Smoke: home, gemstone detail, draft 404 |

---

## 13. Documentation Deliverables (Implementation Phase)

- `docs/features/public-website-integration.md`
- Update `docs/glossary.md` (SearchPort, SeoService, CMS_BASE_URL, …)
- ADR-0007 status → Accepted when implementation starts
- `.env.example` — add `CMS_BASE_URL`

---

## 14. Risks & Mitigations

| Risk | Mitigation |
|------|------------|
| Transport coupling drifts into core | Code review + lint; ports never reference Payload/HTTP types |
| `CatalogService` becomes monolith | Document orchestration role; plan Gemstone/Collection/Category split |
| Lexical rich-text mapping | Adapter-owned serializer; tested mapper snapshots |
| Middleware + Local API on Edge | Node middleware or build-time redirect map; ADR note |
| DTO leakage | Mapper unit tests assert forbidden fields absent |
| Performance budget miss | Server Components default; `CmsImage` srcset; measure in 2.1e |

---

## 15. Approval Gates

Implementation code **must not** begin until Owner provides **explicit approval** after this revised plan and ADR-0007 review.

**Approved in principle:** 2026-06-26 (Owner) — pending explicit "begin implementation" approval.

---

## 16. Related Documents

- [Public Read Path Architecture](./public-read-path.md)
- [ADR-0007: Public Read Path via Adapter](../adr/0007-public-read-path-via-adapter.md)
