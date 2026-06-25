# ADR-0004: Next.js as the Frontend Framework

- **Status:** Proposed
- **Date:** 2026-06-25
- **Deciders:** Owner, Software Architect, UI/UX
- **Related:** ARCHITECTURE.md §2, ADR-0002

## Problem / Context

We need a frontend framework that delivers a fast, SEO-strong luxury experience, supports static/ISR/SSR rendering, co-locates well with Payload, and has long-term support and a large talent pool.

## Decision

Use **Next.js (App Router) + React + TypeScript** for the storefront and as the host for the Payload admin.

## Alternatives Considered

- **Remix** — excellent, smaller ecosystem and talent pool.
- **Astro** — great for content sites, weaker for app-like commerce/CRM.
- **SvelteKit** — strong, but smaller ecosystem and hiring pool.

## Why This Decision Was Chosen

Best-in-class SEO/performance (SSG/ISR/SSR), huge ecosystem, easy hiring, first-class Payload 3.0 integration, and portable self-hosting via Docker.

## Trade-offs

- **Gain:** performance, SEO, ecosystem, longevity, integration.
- **Give up:** App Router learning curve; some tendency toward Vercel-optimized patterns (mitigated — self-hosts fine).

## Long-term Consequences

The safest long-term bet for maintainability and hiring. Self-hostable, so no hard dependence on any single host.
