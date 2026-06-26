# DEPLOYMENT.md

> How the project is run across environments — local, development, staging, production — plus hosting, Cloudflare, SSL, backups, recovery, and monitoring. Two supported deployment paths, both portable (no application code changes to switch).
>
> **Version:** 1.0 · **Last updated:** 2026-06-25

---

## 1. Environments

| Environment     | Purpose                      | Notes                                     |
| --------------- | ---------------------------- | ----------------------------------------- |
| **Local**       | Day-to-day development       | Docker-based; mirrors production services |
| **Development** | Shared integration / preview | Per-PR preview deployments                |
| **Staging**     | Pre-production verification  | Production-like data shape; final checks  |
| **Production**  | Live site                    | Hardened, monitored, backed up            |

---

## 2. Local Development

- Requirements: Node 20+ (repo uses 22), pnpm 9 (`corepack` or `npm i -g pnpm`).
- Two Next.js apps: **`apps/web`** (public storefront, Payload-free) and **`apps/cms`** (Payload admin/API host — see ADR-0006). They share one PostgreSQL database and the `@gemstone/cms` config.
- Copy `.env.example` → `.env` (git-ignored) and fill secrets locally.

### Database for development — choose one

**Option A (recommended): Neon free tier** — parity with Path A deployment.

1. Create a free project at neon.tech and a database.
2. Copy the connection string into `.env` as `DATABASE_URL` (include `?sslmode=require`).
3. No local DB process needed; Payload migrations run against Neon.

**Option B: Local PostgreSQL via Docker** — fully offline development.

```bash
docker run --name gemstone-postgres \
  -e POSTGRES_USER=gemstone \
  -e POSTGRES_PASSWORD=gemstone \
  -e POSTGRES_DB=gemstone \
  -p 5432:5432 \
  -d postgres:16
```

Then set `DATABASE_URL=postgresql://gemstone:gemstone@localhost:5432/gemstone` in `.env`.
(A `docker-compose.yml` adding MinIO + Meilisearch will be introduced as those services are needed.)

> Exact app run commands are finalized as the `apps/cms` scaffold lands in Phase 1.

---

## 3. Deployment Paths

### Path A — $0 Free-Tier Start _(selected for development & launch)_

- **App/host:** Vercel (free) — **two projects**: `apps/web` and `apps/cms`.
- **Database:** **Neon** managed Postgres (free tier; encryption, backups, PITR). Used for development and Path A deployment.
- **Media:** Cloudflare R2 (free tier).
- **Email:** Resend (free tier) or SMTP.
- **Edge:** Cloudflare (free).
- Best for: launching quickly with minimal ops.

### Path B — ~$5–12/mo Self-Hosted VPS (recommended long-term)

- **Host:** Single VPS (Hetzner/DigitalOcean) running **Coolify** + Docker.
- **Containers:** Next.js/Payload app, PostgreSQL, MinIO, Meilisearch, Umami.
- **Edge:** Cloudflare (free) in front.
- Best for: full ownership, no usage limits, lowest long-term cost.

> Both paths use standard Postgres, S3 API, and Docker → switching requires **no application code changes**.

---

## 4. CI/CD

- **GitHub Actions:** lint → type-check → test → build → (migrate) → deploy.
- Preview deployment per pull request.
- Database migrations are version-controlled and gated before production.

---

## 5. Environment Variables

Managed only via the host/secret store (never committed). Indicative set (finalized in Phase 0):

```
DATABASE_URL=
PAYLOAD_SECRET=
S3_ENDPOINT= / S3_BUCKET= / S3_ACCESS_KEY_ID= / S3_SECRET_ACCESS_KEY=
EMAIL_API_KEY= (or SMTP_*)
CLOUDFLARE_TURNSTILE_SECRET=
SENTRY_DSN=
NEXT_PUBLIC_SITE_URL=
```

> A complete, documented `.env.example` is created in Phase 0.

---

## 6. Cloudflare

- DNS, SSL/TLS (Full Strict), CDN caching, DDoS protection, WAF basics, rate-limiting rules, Turnstile bot protection.
- Cache rules for static assets and media; bypass for admin/authenticated routes.

---

## 7. SSL

- Automatic TLS via Cloudflare + host platform; HTTPS enforced; HSTS enabled.
- Certificates auto-renew (no manual management).

---

## 8. Backup

- **Path A:** managed provider daily backups + PITR.
- **Path B:** scheduled `pg_dump` to off-box storage (R2) daily; media durable in MinIO/R2 with optional versioning.
- Backups encrypted; retention policy defined per environment.

---

## 9. Recovery

- Documented restore runbook (step-by-step) kept current.
- **Periodic verified test-restores** to confirm backups are usable.
- Target objectives (RPO/RTO) to be set before production launch.

---

## 10. Monitoring

- Error tracking (Sentry/GlitchTip) with alerts.
- Uptime monitoring (free tier, e.g., UptimeRobot).
- Analytics (Umami self-hosted / PostHog).
- Security/audit logs and suspicious-activity alerts (see [`SECURITY.md`](./SECURITY.md)).

### Changelog

| Version | Date       | Change                                          |
| ------- | ---------- | ----------------------------------------------- |
| 1.0     | 2026-06-25 | Initial deployment strategy (pending sign-off). |
