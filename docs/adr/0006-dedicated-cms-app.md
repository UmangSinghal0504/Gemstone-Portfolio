# ADR-0006: Dedicated `apps/cms` Application for Payload

- **Status:** Accepted
- **Date:** 2026-06-25
- **Deciders:** Owner, Software Architect
- **Related:** ADR-0001 (Hexagonal), ADR-0002 (Payload as adapter), PROJECT_RULES.md §2, §4

## Problem / Context

Payload 3 is "Next.js-native": its admin panel and REST/GraphQL handlers must run **inside a Next.js application** (an `app/(payload)/…` route group), and that code imports Payload. Our architecture and lint boundary forbid Payload imports in the public site (`apps/web`). We must decide **where the Payload admin is hosted** without weakening the boundary.

Two options were considered:

1. **Single app, scoped exception** — host Payload under `apps/web/app/(payload)/**` and narrow the lint rule to allow Payload only in that segment.
2. **Dedicated CMS app** — a separate `apps/cms` Next.js application hosts Payload; `apps/web` remains 100% Payload-free.

## Decision

Adopt **Option 2**. Create a dedicated **`apps/cms`** Next.js application that hosts Payload (admin + REST/GraphQL). The public website **`apps/web`** remains completely independent of Payload and must **never** import Payload, directly or transitively.

Payload is permitted **only** in:

- `apps/cms` (the admin/API host)
- `packages/cms` (Payload configuration: collections, globals, access)
- `packages/adapters/payload` (the adapter implementing core ports via the Payload Local API)

Both apps share the same PostgreSQL database and the same `packages/cms` config. `apps/web` reads content exclusively through `@gemstone/core` services wired (in `@gemstone/runtime`) to the Payload adapter — never through Payload APIs.

## Alternatives Considered

- **Option 1 (single app, scoped exception):** simpler, one deployment, but Payload code physically lives inside the public app and the boundary becomes a carefully-scoped exception rather than an absolute rule. Greater long-term risk of accidental leakage.

## Why This Decision Was Chosen

- **Purest isolation:** `apps/web` is _absolutely_ Payload-free, making the "replace the CMS" promise maximally credible and the boundary trivial to enforce (the public app simply has no Payload dependency at all).
- **Independent scaling/security:** the admin can be deployed, scaled, and locked down (IP allowlists, separate auth surface) independently of the public site.
- **Clean migration story:** swapping Payload later means replacing `apps/cms` + the adapter, with zero impact on the public app.

## Trade-offs

- **Gain:** absolute boundary clarity, independent deploy/scaling/hardening of the admin, lowest leakage risk.
- **Give up:** a second Next.js app to build and deploy (two Vercel projects on Path A — still free), plus minor shared-config wiring between the two apps.

## Long-term Consequences

The public site and the CMS evolve and deploy independently. The architecture's core guarantee (frontend + business logic independent of the CMS) is structurally enforced rather than relying on a scoped lint exception. Reversing to a single app later would be straightforward but is not anticipated.

## Implementation Notes

- ESLint: keep `apps/web` under the strict "no Payload" boundary; allow Payload imports in `apps/cms` (alongside `packages/cms` and `packages/adapters/payload`).
- Both apps consume `@gemstone/cms` for the shared Payload config.
- `PROJECT_RULES.md` §2 updated to list `apps/cms` among the Payload-permitted locations.
