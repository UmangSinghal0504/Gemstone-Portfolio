# Glossary

> The single source of truth for terminology across documentation and code. Use these terms consistently in content, schema, code, and conversation.
>
> **Glossary Rule (binding):** whenever a new **business**, **architectural**, or **technical** term is introduced (in docs or code), this file **MUST** be updated in the **same phase** (ideally the same PR). See `PROJECT_RULES.md` §10.
>
> **Last updated:** 2026-06-26

---

## Gemstone & Business Terminology

- **Supplier** — an internal record of where a stone was sourced. **Staff-only**, never shown publicly (groundwork for future procurement/inventory).
- **Laboratory (Lab)** — a gemological certifying authority (e.g., GIA, SSEF, Gübelin, GRS); modeled as a first-class collection referenced by certificates.
- **Tag** — a cross-cutting label applied to gemstones and blog posts (e.g., "engagement", "rare"); a first-class collection for consistent filtering.
- **Price on Request** — portfolio-mode pricing default: a stone's price is hidden and handled via inquiry rather than displayed (optional price fields remain for later commerce activation).
- **Investment Grade** — a flag marking exceptional stones suited to investment positioning.

- **Gemstone** — an individual stone (often a unique, one-of-a-kind item) with attributes, media, certification, and provenance.
- **Carat** — the unit of weight for gemstones (1 carat = 200 mg). A key attribute affecting value.
- **Cut** — how a stone is shaped/faceted (e.g., emerald, oval, cushion); affects brilliance.
- **Color** — the hue/saturation/tone of a stone; a primary value driver for colored gemstones.
- **Clarity** — the degree to which a stone is free of inclusions/blemishes.
- **Treatment** — any enhancement applied to a stone (e.g., heat, oil). Must be disclosed for trust.
- **Origin** — the geographic source of a gemstone (e.g., Kashmir, Colombia); can significantly affect value.
- **Certification (Certificate)** — an independent lab report (e.g., GIA, SSEF) verifying a stone's characteristics; a key trust signal.
- **Provenance** — the documented history/origin story of a stone.
- **Collection** — a curated grouping of gemstones for presentation/marketing (many-to-many with gemstones). Editorial concept.
- **Category** — a taxonomic classification of gemstones (e.g., Sapphire, Emerald), can be hierarchical. Structural concept.
- **Inventory** — the stock record for items; for unique stones, often one unit each (available/reserved/sold).
- **SKU (Stock Keeping Unit)** — a unique identifier for a sellable item used in inventory/commerce.
- **Appointment** — a booked consultation/viewing between a customer and a team member.
- **Inquiry** — a prospective-customer request about a stone or service; enters the CRM pipeline.

## Site & Content Terminology

- **Page** — a routable content document (e.g., Home, About), composed of sections.
- **Section** — a block-level content unit on a page (e.g., Hero, Gallery); reorderable.
- **Subsection** — a nested content unit within a section.
- **Hero Section** — the prominent top section of a page, typically large imagery + headline.
- **Landing Page** — a focused page designed for a specific campaign or conversion goal.
- **Banner** — a homepage/promotional visual element managed via the CMS.
- **Block** — a typed, reusable layout primitive that renders a section (Hero, Gallery, CTA, etc.).
- **Page Builder** — the no-code system for assembling a Page from an ordered list of Blocks.
- **Reusable Section** — a saved group of Blocks (the `sections` collection) that can be embedded across multiple Pages to avoid duplication.
- **Navigation / Footer** — site-wide menus managed as CMS globals (singletons).
- **Testimonial** — a customer endorsement displayed as a trust signal.
- **Draft / Publish** — a workflow where edits are saved as drafts and only become public when published; public reads return published documents only.
- **Version History** — retained prior versions of a document, enabling preview and rollback (Pages autosave drafts).
- **Visibility** — a gemstone exposure setting: public, unlisted (link-only), or private (staff-only).
- **Media Rendition (Image Size)** — a generated, resized variant of an uploaded image (e.g., thumbnail, card, hero, og) for responsive, performant delivery.
- **Focal Point** — an editor-chosen anchor point on an image so automatic crops keep the subject in frame.

## Architecture & Technical Terminology

- **Hexagonal Architecture (Ports & Adapters)** — a design where business logic is isolated at the center and external systems plug in at the edges.
- **Domain Model** — an application-owned representation of a business concept (e.g., Gemstone), independent of any CMS/DB.
- **Port** — an interface defined by the core that describes a capability it needs (e.g., `ContentRepository`).
- **Adapter** — an implementation of a port that talks to a specific external system (e.g., `PayloadContentAdapter`).
- **Repository** — a port/abstraction for data access, hiding the underlying storage/CMS.
- **DTO (Data Transfer Object)** — a stable, serializable shape passed across boundaries (API ↔ frontend), independent of internal models.
- **Service / Use Case** — application logic that orchestrates domain models and ports to fulfill a business action.
- **Dependency Rule** — dependencies always point inward; the core never depends on outer layers.
- **Modular Monolith** — a single deployable app organized into well-bounded modules.
- **ADR (Architecture Decision Record)** — a documented major technical decision (`docs/adr/`).
- **ISR (Incremental Static Regeneration)** — Next.js feature to re-generate static pages on demand/schedule.
- **SSG / SSR** — Static Site Generation / Server-Side Rendering.
- **RBAC (Role-Based Access Control)** — permissions granted by role (Owner, Admin, Editor, Sales, Customer).
- **CMS (Content Management System)** — the system for managing content; here, Payload as a replaceable adapter.
- **Global** — a CMS singleton (one document, not a collection) for site-wide content such as Site Settings, Navigation, and Footer.
- **Slug** — a URL-safe identifier for a document (lowercase, hyphenated), auto-generated from a title/name and unique per collection.
- **Audit Fields** — `createdBy` / `updatedBy` relationship fields maintained automatically on change for traceability.
- **Field Hook / Collection Hook** — Payload lifecycle functions (e.g., `beforeValidate`, `beforeChange`) used here for slugging, audit, and media metadata — kept in the isolated CMS layer.
- **ContentTransport** — adapter-private abstraction (ADR-0007) hiding whether CMS data is fetched via Local API, REST, GraphQL, or another backend. Repositories depend on this interface; only `packages/adapters/payload` implements it.
- **CMS_BASE_URL** — transport-agnostic environment variable: the CMS host origin used to build absolute media and asset URLs in adapter mappers (e.g. `http://localhost:3001` in development).
- **MediaAssetDto** — normalized media shape (`urls`, dimensions, `dominantColor`) consumed by UI components; mapped from Payload inside the adapter only.
- **SeoService** — dedicated SEO use-case layer (not owned by `SiteService`); merges entity SEO with site defaults for `<head>` metadata.
- **SearchRepositoryPort / SearchService** — architectural placeholders for future search backends (Postgres FTS, Meilisearch, etc.); no implementation in Phase 2.1a.
- **AnalyticsPort / AnalyticsService** — architectural placeholders for future analytics event dispatch; no implementation in Phase 2.1a.
- **CatalogService** — temporary orchestration layer for catalog reads in Phase 2.1; will split into Gemstone/Collection/Category services.
- **Local API** — Payload's in-process data API (used inside `apps/cms` / the adapter only); the public site never calls it directly.
- **FTS (Full-Text Search)** — Postgres text search; precursor to a dedicated search engine.
- **pgvector** — a Postgres extension enabling vector/semantic (AI) search.
- **Feature Flag** — a toggle that enables/disables a feature without redeploying code.
- **Monorepo** — a single repository holding multiple packages/apps (here via pnpm workspaces + Turborepo).
- **Turborepo** — the monorepo task runner used to orchestrate build/lint/type-check across packages.
- **Composition Root** — the single place (`@gemstone/runtime`) where concrete adapters are wired into core services via dependency injection.
- **Dependency Injection (DI)** — providing a component's dependencies from outside (via the composition root) rather than hard-coding them.
- **Design Token** — a named design value (color, font, spacing, radius) stored once and reused everywhere; canonical values live in `@gemstone/ui`.
- **Tailwind Preset** — a shared Tailwind theme (in `@gemstone/ui`) consumed by apps so the design system has one source of truth.
- **Security Headers** — HTTP response headers (HSTS, X-Frame-Options, CSP, etc.) that harden the app in the browser.
- **CSP (Content Security Policy)** — a security header restricting which sources may load/execute; rolled out Report-Only first, then enforced.
- **DTO (Data Transfer Object)** — see Architecture terms above; the stable shape returned by APIs (e.g., `healthResponseSchema`).

> When a term is ambiguous (e.g., **Collection** vs **Category**), prefer the definition here.
