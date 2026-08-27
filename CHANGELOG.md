# Changelog

All notable changes to this project are documented here.

This project adheres to [Semantic Versioning](https://semver.org/) (`MAJOR.MINOR.PATCH`) and the [Keep a Changelog](https://keepachangelog.com/) format. **Each completed phase is released as a new version.**

Change categories: **Added**, **Improved**, **Fixed**, **Refactored**, **Security**, **Breaking**.

---

## [Unreleased]

---

## [0.6.0] — 2026-07-15 — Phase 3.9: Customer Authentication & Accounts

Authenticated customer accounts as a separate identity domain from staff CMS users.

### Added

- Payload `customers` collection (auth, profile, wishlist JSON, preferences).
- `AuthRepositoryPort` + `AuthService` + Payload auth adapter; HttpOnly session cookie.
- Routes: `/login`, `/register`, `/forgot-password`, `/reset-password`, `/account/*`.
- Account dashboard (profile, wishlist sync entry, consultations, settings).
- Wishlist sync: guest localStorage merges into account on sign-in; signed-in uses API repository.
- Inquiry `listByEmail` for consultation history.
- Middleware protection for `/account/*`; reserved segments + robots noindex.

### Notes

- Guests still browse freely. Email verification / OAuth hooks are future-ready.
- Password hashing via Payload auth; `InquiryService` / `node:crypto` remain server-only.

---

## [0.5.1] — 2026-07-13 — Phase 3.8: Luxury Wishlist & Favorites

Guest wishlist / favorites with localStorage persistence and a swappable repository port.

### Added

- Heart toggle on gemstone cards and detail (save / remove with toast feedback).
- Header wishlist badge with live count; `/wishlist` premium page (hero, grid, empty state, CTAs).
- `WishlistRepositoryPort` + `WishlistService` + localStorage adapter (`gemstone.wishlist.v1`).
- Wishlist card actions: Remove, Compare, Book Consultation, View Details.
- Reserved segment + robots noindex for `/wishlist`.

### Notes

- CMS schemas unchanged. Homepage / About / Contact compositions unchanged (heart appears via shared `GemstoneCard`).
- Future authenticated persistence: replace localStorage adapter only.

---

## [0.5.0] — 2026-07-13 — Phase 3.7.1: Project Stabilization & Baseline

Frozen production-quality baseline for the luxury gemstone public platform (no new features).

### Added

- Updated **`PROJECT_STATUS.md`** as the authoritative live-status baseline (architecture, routes, data flow, completed Phase 3.x stream).
- Verification pass: `pnpm lint`, `@gemstone/web` type-check, `@gemstone/cms-app` type-check.

### Notes

- Suggested commit message (do not push unless requested): `feat: complete luxury gemstone platform baseline (Phase 3.7)`
- Ready for Owner review before the next feature phase.

---

## [0.4.7] — 2026-07-13 — Phase 3.7: Production SEO, Performance & Discoverability

Production readiness for SEO and discoverability without UI redesign.

### Added / Improved

- Wired full metadata helpers for `/search`, `/compare`, `/consultation`, `/consultation/success` (canonical, OpenGraph, Twitter, robots).
- Search indexing policy: bare `/search` may index; filtered/paginated search URLs are **noindex**.
- JSON-LD on journal posts (Article), collections (CollectionPage), contact (ContactPage), consultation (WebPage + FAQPage), plus BreadcrumbList on key routes.
- Organization + WebSite (+ SearchAction) retained on site layout; Product schema on gemstone detail.
- Image polish: `fetchPriority` on priority `CmsImage`; responsive `sizes` on cards/covers.
- Robots disallow polish (`/api/`, `/admin`, `/compare`, `/consultation/success`, `/_next/`).

---

## [0.4.6] — 2026-07-13 — Phase 3.6: Luxury Consultation & Inquiry Experience

Private consultation journey on the existing Inquiry architecture.

### Added

- `/consultation` multi-step form (contact → purpose/budget → message/review) and `/consultation/success`.
- Inquiry CMS/DTO extensions: purpose, budget, preferred date/time/contact, source/UTM, compared gemstones, newsletter/WhatsApp preferences.
- WhatsApp deep-link helper; email port + admin/customer templates (noop delivery until provider).
- Optional CMS page slug `consultation` for copy with luxury defaults.

---

## [0.4.5] — 2026-07-13 — Phase 3.5: Luxury Gemstone Comparison

Side-by-side comparison for up to four gemstones.

### Added

- Comparison tray (localStorage) + sticky bar + limit toast.
- `/compare?g=` shareable matrix (specs, provenance, actions).
- Compare toggles on gemstone cards and detail affordance strip.
- Reuses `CatalogService.getGemstoneBySlug` and existing `GemstoneCard`.

---

## [0.4.4] — 2026-07-13 — Phase 3.4: Luxury Search & Discovery

Catalog discovery experience with URL-driven filters.

### Added

- `/search` editorial layout: hero, search bar, quick filters, sidebar/drawer, sort, grid, pagination, empty state, CTA.
- Catalog-backed `SearchRepository` + `SearchService` (in-memory filter/sort over public gemstones).
- Autocomplete via `/api/search/suggest`.
- Facets from CMS taxonomies (categories, collections, origins, treatments, labs, tags, attributes).

---

## [0.4.3] — 2026-07 — Phase 3.2–3.3: Premium Page Compositions & Catalog Detail

React-owned premium pages with CMS-mapped content (Home, About, Contact) and enriched gemstone detail presentation.

### Added / Improved

- Dedicated Home / About / Contact React compositions (typed content props; not generic page shells).
- Gemstone detail luxury sections (media, specs, provenance, enquire).
- Page-content mappers at the web route boundary.

---

## [0.4.2] — 2026-07 — Phase 3.1: Inquiry Foundation

Public inquiry write path into Payload.

### Added

- `inquiries` collection (create via Local API / overrideAccess).
- `CreateInquiryInput` / `InquiryDto` contracts, `InquiryService`, Payload repository + mapper.
- `POST /api/inquiries` and `InquiryForm` UI.
- Wired on Contact and Gemstone detail enquire flows.

---

## [0.4.0] — 2026-06 — Phase 2.1: Public Website Integration

Public read path from Payload to the Next.js storefront via hexagonal ports.

### Added

- Content repositories (pages, catalog, editorial, globals, redirects).
- Site shell (header/footer/nav), catalog/journal public routes, health/redirects.
- SeoService + SitemapService foundations; Search/Analytics ports as placeholders (later filled in Phase 3.4 / deferred analytics).

---

## [0.3.0] — 2026-06-25 — Phase 1: Luxury Portfolio + Full CMS

The content backend: a fully isolated Payload CMS with a portable schema, plus a testing foundation.

### Added

- **Testing foundation (Vitest)**: workspace-wide `pnpm test`; core unit tests with port fakes.
- **`apps/cms`** (ADR-0006): dedicated Next.js Payload host on port `3001`.
- **PostgreSQL** via `@payloadcms/db-postgres`.
- **Authentication & RBAC** on `users`.
- **18 collections + 3 globals** in `@gemstone/cms`.
- **Media library**, page builder, portable SEO, draft/publish, audit fields.

### Architecture

- Payload isolated behind adapter boundary (ADR-0006).

---

## [0.2.0] — 2026-06-25 — Phase 0: Foundations

Hexagonal monorepo foundation.

### Added

- pnpm workspaces + Turborepo, strict TypeScript, ESLint boundaries.
- Core / contracts / ui / cms / adapter-payload / runtime packages.
- `apps/web` Next.js foundation + `/api/health`.
- CI and `QUALITY_GATE.md`.

---

## [0.1.0] — 2026-06-25

Pre-implementation documentation and governance baseline.

### Added

- Project docs, ADRs, `PROJECT_STATUS.md`, `AI_CONTEXT.md`, `PROJECT_RULES.md`.

---

> **Versioning convention for this project:**
>
> - **MAJOR** — breaking architectural change or incompatible data/API change.
> - **MINOR** — a completed phase or significant feature set.
> - **PATCH** — fixes, small improvements, documentation/security patches.
