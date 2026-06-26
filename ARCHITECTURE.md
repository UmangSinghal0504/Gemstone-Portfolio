# ARCHITECTURE.md

> **The final approved technical architecture.** This document is _stable_: it changes **only when the architecture itself changes**, and any change must be accompanied by an ADR in [`docs/adr/`](./docs/adr/) and a version bump.
>
> **Version:** 1.0 (pending approval) · **Last updated:** 2026-06-25

---

## 1. Architectural Style

**Hexagonal Architecture (Ports & Adapters) / Clean Architecture**, packaged as a **modular monolith**.

- Domain & business logic at the **center**, dependency-free.
- External systems (CMS, storage, search, email, payments) plugged in at the **edge** via **adapters** implementing **ports** (interfaces).
- **Dependency Rule:** dependencies always point inward. The core never imports an outer layer.

```text
apps/web (Next.js public storefront — Payload-free)
   └─ depends on → packages/contracts + packages/core (services) + packages/runtime
apps/cms (Next.js Payload admin/API host — ADR-0006)
   └─ uses → packages/cms (config) + packages/adapters/payload
packages/core
   ├─ domain/    entities, value objects (owned by us)
   ├─ ports/     interfaces: ContentRepository, MediaRepository,
   │             AuthProvider, SearchProvider, OrderRepository …
   └─ services/  use cases / business rules (transaction boundaries)
packages/runtime               composition root (dependency injection)
packages/adapters/<provider>   implements ports (e.g., payload/)
packages/cms                   Payload config (isolated)
packages/contracts             DTOs + API schemas (Zod)
packages/ui                    design system (tokens → primitives → …)
infrastructure                 PostgreSQL · S3-compatible storage · edge
```

> **CMS hosting (ADR-0006):** Payload runs in a dedicated `apps/cms` app. `apps/web` is 100% Payload-free and reads content only via core services wired to the Payload adapter. Payload is permitted **only** in `apps/cms`, `packages/cms`, and `packages/adapters/payload`.

---

## 2. Technology Stack (Approved)

| Layer               | Choice                                      | Cost class             |
| ------------------- | ------------------------------------------- | ---------------------- |
| Language            | TypeScript (strict)                         | Free/OSS               |
| Framework           | Next.js (App Router) + React                | Free/OSS               |
| UI                  | Tailwind CSS + shadcn/ui + Radix            | Free/OSS               |
| CMS/Admin (adapter) | Payload CMS 3.0                             | Free/OSS (self-hosted) |
| Database            | PostgreSQL                                  | Free/OSS               |
| ORM/data            | Payload data layer (Drizzle under the hood) | Free/OSS               |
| Media storage       | Cloudflare R2 / MinIO (S3 API)              | Free tier / OSS        |
| Search              | Postgres FTS → Meilisearch                  | Free/OSS               |
| Auth                | Payload Auth (behind `AuthProvider` port)   | Free/OSS               |
| Email               | Resend / SMTP (behind port)                 | Free tier              |
| Edge/CDN/DDoS       | Cloudflare                                  | Free tier              |
| Hosting             | Vercel free tier **or** VPS + Coolify       | Free tier / OSS        |
| CI/CD               | GitHub Actions                              | Free tier              |

> Rationale for each major choice lives in [`docs/adr/`](./docs/adr/).

---

## 3. Layer Responsibilities

- **Frontend (`apps/web`)** — luxury storefront; talks only to services/contracts; never imports Payload.
- **Core (`packages/core`)** — domain models + business rules + ports; CMS/DB/network-independent; unit-testable in isolation.
- **Adapters (`packages/adapters/*`)** — translate between external systems and domain models; the only place provider-specific code lives.
- **CMS (`packages/cms`)** — Payload configuration (collections, access control, admin); isolated.
- **Contracts (`packages/contracts`)** — stable DTOs and API schemas consumed by frontend and future mobile/integrations.
- **UI (`packages/ui`)** — design tokens and reusable components.

---

## 4. Data Architecture

- **PostgreSQL** is the system of record, with a **portable, normalized, domain-owned schema**.
- Shared conventions on content/business tables: `id`, `status`, `is_hidden`, `sort_order`, timestamps, `created_by`, soft-delete/archive.
- Commerce/CRM/inventory tables are **designed now, enabled by phase**.
- Order items snapshot price; soft-deletes preserve audit trail.
- Any Payload-managed structures are **adapter-private** and documented for migration.

> Detailed schema lives in [`docs/database/`](./docs/database/).

---

## 5. API Architecture

- Auto-generated REST/GraphQL from Payload is an **adapter detail**, not the public contract.
- The **public/stable contract** is defined in `packages/contracts` (DTOs + Zod), consumed by the frontend and future apps.
- Custom route handlers for webhooks, search, AI, and integrations.
- All endpoints: validated inputs + **server-side authorization**.

> API details live in [`docs/api/`](./docs/api/).

---

## 6. CMS-Agnostic Design

Payload is **one implementation** behind the CMS ports. Replacing it later requires changing **only the adapter layer + admin config**; frontend, business logic, database, auth model, and core features remain largely unchanged. Enforced by a **lint import boundary** that forbids Payload imports outside `packages/cms` and `packages/adapters/payload`.

---

## 7. Security Architecture (summary)

Defense in depth: Cloudflare (edge) → host platform → app (Next.js/Payload) → PostgreSQL. Argon2, optional admin 2FA, RBAC least-privilege, security headers, CSRF/XSS/SQLi prevention, input validation, upload hardening, rate limiting, bot protection, audit logging, backups, dependency scanning.

> Full details in [`SECURITY.md`](./SECURITY.md).

---

## 8. Deployment Architecture (summary)

Two supported, portable paths: **$0 free-tier** (Vercel + managed Postgres + R2) or **~$5–12/mo self-hosted VPS** (Coolify + Docker), both fronted by Cloudflare. Migration between them requires no application code changes.

> Full details in [`DEPLOYMENT.md`](./DEPLOYMENT.md).

---

## 9. Change Policy

Any change to this document **MUST**:

1. Be justified by a new ADR in [`docs/adr/`](./docs/adr/).
2. Bump the version below.
3. Be reflected in `DEVELOPMENT_LOG.md`.

### Changelog

| Version | Date       | Change                                                  |
| ------- | ---------- | ------------------------------------------------------- |
| 1.0     | 2026-06-25 | Initial approved architecture (pending Owner sign-off). |
