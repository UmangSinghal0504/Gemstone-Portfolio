# ADR-0002: Payload CMS as a Replaceable Adapter

- **Status:** Proposed
- **Date:** 2026-06-25
- **Deciders:** Owner, Software Architect
- **Related:** ADR-0001, ARCHITECTURE.md §6, PROJECT_RULES.md §2

## Problem / Context

We need a no-code admin and CMS to manage all content without touching code, quickly and securely — but we must not become dependent on it, since business requirements may later justify a fully custom CMS.

## Decision

Use **Payload CMS 3.0** as the **current implementation of the CMS layer**, confined to `packages/cms` (config) and `packages/adapters/payload` (adapter implementing CMS ports). The frontend and business logic never import Payload. A lint import-boundary enforces this.

## Alternatives Considered

- **Build a custom CMS now** — total control, but months of work reinventing admin/auth/RBAC/media; high risk and cost.
- **Sanity / Contentful (SaaS)** — great editing UX, but hosted, recurring cost, weaker fit for co-located commerce/CRM data, more lock-in.
- **Strapi** — OSS alternative, but weaker TypeScript DX and API stability than Payload.

## Why This Decision Was Chosen

Payload is open-source, self-hostable, secure, TypeScript-native, runs inside Next.js, and writes to our own PostgreSQL — giving the no-code admin immediately while remaining replaceable behind ports.

## Trade-offs

- **Gain:** fast delivery, free no-code admin, data ownership, no SaaS fees.
- **Give up:** we forgo some Payload "magic" conveniences (used only inside the adapter) to preserve independence; some mapping boilerplate.

## Long-term Consequences

If business needs outgrow Payload, only the adapter layer and admin config require major change; frontend, core logic, database, auth model, and features remain largely intact. Lock-in risk is low (MIT, self-hosted, standard Postgres).
