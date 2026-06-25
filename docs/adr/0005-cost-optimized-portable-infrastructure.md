# ADR-0005: Cost-Optimized, Portable Infrastructure

- **Status:** Proposed
- **Date:** 2026-06-25
- **Deciders:** Owner, Software Architect, DevOps
- **Related:** DEPLOYMENT.md, SECURITY.md §10, PROJECT_RULES.md §10

## Problem / Context

Cost optimization is a priority. We want production quality with minimal recurring cost, open-source-first tooling, no vendor lock-in, and the ability to upgrade later without rebuilding.

## Decision

Adopt an **open-source-first, portable** infrastructure with two supported paths: a **$0 free-tier start** (Vercel + managed Postgres + R2 + Cloudflare) and a **~$5–12/mo self-hosted VPS** (Coolify + Docker running app, Postgres, MinIO, Meilisearch, Umami), both fronted by Cloudflare. All components communicate via standard interfaces (Postgres, S3 API, Docker).

## Alternatives Considered

- **Full managed cloud (AWS/GCP)** — powerful, but complex and costlier than needed early.
- **Single-vendor PaaS lock-in** — convenient, but lock-in and cost growth.
- **All-SaaS (paid CMS + paid search + paid analytics)** — fastest, but recurring cost and lock-in conflict with goals.

## Why This Decision Was Chosen

Maximizes production quality per dollar, preserves portability and ownership, and offers a no-rebuild upgrade path (env-var/connection-string changes only).

## Trade-offs

- **Gain:** very low cost, full ownership, no lock-in, flexible scaling.
- **Give up:** self-hosting adds ops responsibility (patching, backups, uptime); free tiers carry usage limits.

## Long-term Consequences

The business can start free and scale to dedicated infrastructure without changing application code. One paid-tier exception is recommended for transactional email deliverability, accessed via a swappable SMTP/provider interface.
