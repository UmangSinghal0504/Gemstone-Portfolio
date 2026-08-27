# PROJECT_STATUS.md

> **The single source of truth for the project's live status.** This is the _first_ file to check when returning to the project. Updated at the end of every phase (and whenever status materially changes).
>
> **Documentation responsibilities:** this file owns **live status** (current phase, progress, active tasks, known issues, next milestone). [`README.md`](./README.md) only _mirrors_ a snapshot of it. [`ROADMAP.md`](./ROADMAP.md) owns **long-term planning** and future phases. If any status conflict arises, **this file wins.**
>
> **Last updated:** 2026-07-13 (Phase 3.7.1 baseline freeze)

---

## Snapshot

| Field                             | Value                                                                              |
| --------------------------------- | ---------------------------------------------------------------------------------- |
| **Current version**               | `0.6.0-phase3.9` (customer auth & accounts)                                        |
| **Current phase**                 | Phase 3.9 — Customer Authentication & Accounts ✅                                  |
| **Overall progress**              | `~78%` (public site + CMS + wishlist + customer accounts)                          |
| **Current milestone**             | Customer auth baseline complete; next feature TBD by Owner                         |
| **Current objective**             | Optional accounts; guests browse freely; wishlist syncs when signed in             |
| **Next phase milestone**          | TBD by Owner (commerce, analytics, OAuth, email verify — not started)              |
| **Deployment path (development)** | Path A — Free Tier (Neon Postgres + Vercel + R2)                                   |

---

## Completed Features (Baseline)

### Public experience (React-owned layouts)

- Homepage (premium React composition + CMS-mapped content)
- About (`/about-us`)
- Contact (`/contact`) + inquiry form
- Collections list + collection detail
- Gemstones list + gemstone detail (gallery, specs, enquire)
- Journal list + journal post detail
- Search & discovery (`/search`, URL filters, facets, drawer)
- Compare (`/compare`, tray, max 4, localStorage + URL)
- Consultation (`/consultation` multi-step + `/consultation/success`)
- Wishlist / favorites (`/wishlist`, heart toggles, header badge, localStorage)
- Customer accounts (`/login`, `/register`, `/account/*`, session cookie, wishlist sync)
- Site header / footer / navigation from CMS globals
- Production SEO: metadata, JSON-LD, sitemap, robots

### Platform foundations

- Hexagonal monorepo (ports & adapters)
- Payload CMS in dedicated `apps/cms` (ADR-0006)
- Portable CMS schema in `@gemstone/cms`
- Payload adapter + Local API transport
- Contracts (Zod DTOs) + core services + runtime DI
- Inquiry pipeline (`POST /api/inquiries`) with consultation extensions
- Email port + templates (noop delivery until provider wired)
- Design system (`@gemstone/ui`) tokens + premium components

---

## Architecture Summary

**Hexagonal (Ports & Adapters):**

```
apps/web  →  @gemstone/runtime  →  @gemstone/core (services/ports)
                ↓
         @gemstone/adapter-payload  →  Payload Local API  →  PostgreSQL / media
apps/cms  →  @gemstone/cms/schema (Payload admin only)
```

| Layer | Package | Owns |
| ----- | ------- | ---- |
| Storefront | `apps/web` | Routes, metadata, JSON-LD, Next wiring |
| UI | `@gemstone/ui` | Layout, components, styling, animations, UX |
| Contracts | `@gemstone/contracts` | Zod DTOs shared across boundaries |
| Core | `@gemstone/core` | Domain, ports, services (no CMS imports) |
| Runtime | `@gemstone/runtime` | Composition root / DI |
| Adapter | `@gemstone/adapter-payload` | Repositories, mappers, transport |
| CMS schema | `@gemstone/cms` | Portable Payload collections/globals |
| CMS host | `apps/cms` | Admin UI, REST/GraphQL |

**Philosophy:** React owns layout/UX. CMS owns content (text, images, CTAs, rich text, relationships). Premium pages use typed React compositions — not a generic block renderer as the page shell.

---

## Folder Structure (high level)

```
apps/
  web/                 Public Next.js storefront
  cms/                 Payload admin host
packages/
  ui/                  Design system + premium page components
  contracts/           Shared DTOs (Zod)
  core/                Domain + ports + services
  runtime/             DI container
  adapters/payload/    Payload adapter (repos/mappers/transport)
  cms/                 Portable CMS schema + constants
docs/                  ADRs, decisions, runbooks
```

---

## Data Flow

1. Editor publishes content in Payload Admin (`apps/cms`).
2. `apps/web` calls `getContentServices()` → `@gemstone/runtime`.
3. Services call repository ports; Payload adapter loads via Local API.
4. Mappers emit clean DTOs (`@gemstone/contracts`).
5. Route maps DTOs → UI props; `@gemstone/ui` renders premium layout.

Inquiries: browser → `POST /api/inquiries` → `InquiryService` → inquiry repository → Payload `inquiries` collection (+ prepared email templates via noop `EmailPort`).

---

## Repository & DTO Patterns

- **Ports** in `@gemstone/core` define read/write contracts (`CatalogRepositoryPort`, `SearchRepositoryPort`, `InquiryRepositoryPort`, …).
- **Adapters** implement ports with Payload transport; no Payload types leak into web/UI.
- **DTOs** validated with Zod; UI and routes consume DTOs only.
- Temporary catalog orchestration via `CatalogService`; search via catalog-backed `SearchService` (Meilisearch deferred).

---

## CMS Architecture

- Collections: pages, sections, gemstones, collections, categories, origins, treatments, laboratories, certificates, tags, blog posts, testimonials, team, media, redirects, inquiries, users, …
- Globals: Site Settings, Navigation, Footer
- Media: uploads + renditions; public site uses `MediaAssetDto` URLs
- Draft/publish + SEO fields on content entities
- Admin at `/admin` on CMS host (default port `3001`)

---

## Public Routes

| Route | Purpose |
| ----- | ------- |
| `/` | Homepage |
| `/about-us` | About |
| `/contact` | Contact + inquiry |
| `/collections`, `/collections/[slug]` | Collections |
| `/gemstones`, `/gemstones/[slug]` | Catalog |
| `/journal`, `/journal/[slug]` | Editorial |
| `/search` | Discovery (filtered URLs noindex) |
| `/compare` | Comparison (noindex) |
| `/wishlist` | Favorites (noindex, localStorage) |
| `/consultation`, `/consultation/success` | Private consultation |
| `/api/health`, `/api/inquiries`, `/api/search/suggest` | APIs |
| `/sitemap.xml`, `/robots.txt` | SEO |

CMS Admin: `http://localhost:3001/admin` (dev).

---

## Phases

### ✅ Completed (baseline)

- Phase 0 — Foundations
- Phase 1 — Luxury Portfolio + Full CMS
- Phase 2.1 — Public website integration (read path)
- Phase 3.1 — Inquiry foundation
- Phase 3.2–3.3 — Premium page compositions (Home/About/Contact + catalog detail polish in delivery stream)
- Phase 3.4 — Luxury Search & Discovery
- Phase 3.5 — Luxury Comparison
- Phase 3.6 — Luxury Consultation & Inquiry experience
- Phase 3.7 — Production SEO, performance & discoverability
- **Phase 3.7.1 — Project Stabilization & Baseline**
- **Phase 3.8 — Luxury Wishlist & Favorites** (guest localStorage; port ready for DB)
- **Phase 3.9 — Customer Authentication & Accounts**

### ⏭️ Future (not started in this baseline)

- OAuth / email verification productization
- Payments / checkout / inventory commerce
- Analytics productization
- AI search / recommendations
- Dealer portal / auctions

> Planning detail remains in [`ROADMAP.md`](./ROADMAP.md); live status here wins if they diverge.

---

## Tasks

### Open Tasks

- [ ] Owner review of Phase 3.7.1 baseline (approve freeze / choose next phase)
- [ ] Optional: commit baseline with suggested message (see report) — **do not push unless requested**
- [ ] Production env hardening (`ALLOW_INDEXING`, secrets, hosting) when deploying

### Completed Tasks (recent)

- [x] Lint clean (`pnpm lint`)
- [x] Web + CMS app type-check clean
- [x] Public routes + admin smoke verification for baseline
- [x] `PROJECT_STATUS.md` + `CHANGELOG.md` updated for Phase 3.x stream

---

## Known Issues / Notes

- Cold-start / first-hit latency on some routes can be high under local Next + Payload Local API (timeouts possible on first request; subsequent requests typically 200). Phase 3.7.1 smoke: all listed public routes + `/admin` returned **HTTP 200** after retry where first hits timed out.
- Dev warning: optional peer `cli-color` missing under `json-schema-to-typescript` (Payload typegen path) — noisy but non-blocking for lint/type-check and page 200s.
- Intermittent Next dev log: `Failed to generate static paths for /[slug]` (`PageNotFoundError` for `(site)/[slug]/page`) — catch-all still serves when compiled; monitor if it recurs after cache clean.
- CMS edit → site reflection verified by architecture (typed page-content mappers + globals); live Admin save cycle left for Owner spot-check.
- Email delivery is intentionally **noop** until a provider adapter is configured (`EmailPort` + templates ready).
- Filtered `/search?*` URLs are **noindex**; bare `/search` may index. Compare + consultation success are noindex.
- `README.md` / `ROADMAP.md` phase numbering historically mixed “Phase 2 customer accounts” with the delivered “public integration / luxury pages” stream — **this file is authoritative for what is actually built.**

---

## Risks

| Risk | Severity | Mitigation |
| ---- | -------- | ---------- |
| Scope creep before baseline commit | Medium | Phase 3.7.1 freeze — no features until approval |
| Docs drift (README/ROADMAP vs reality) | Low | Status owned here; mirror README after approval |
| Local cold-start timeouts mistaken for outages | Low | Retry routes; keep CMS + web both running |

---

## How to use this file

On returning to the project: read this first, then [`AI_CONTEXT.md`](./AI_CONTEXT.md), then [`ROADMAP.md`](./ROADMAP.md) / [`CHANGELOG.md`](./CHANGELOG.md) for history.
