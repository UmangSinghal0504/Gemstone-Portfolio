# Architecture Decision Records (ADRs)

Every **major architectural decision** is recorded here as an immutable, numbered record. ADRs are never deleted; if a decision is reversed, a new ADR supersedes the old one (and the old one is marked `Superseded`).

## Why ADRs?

So that years from now, anyone can understand **not just what was decided, but why** — including the alternatives weighed and the trade-offs accepted.

## Format

Use [`0000-template.md`](./0000-template.md). Each ADR records: **Problem · Decision · Alternatives Considered · Why Chosen · Trade-offs · Long-term Consequences**.

## Status values

`Proposed` · `Accepted` · `Superseded by ADR-XXXX` · `Deprecated`

## Index

| #                                                        | Title                                           | Status   |
| -------------------------------------------------------- | ----------------------------------------------- | -------- |
| [0001](./0001-hexagonal-architecture.md)                 | Adopt Hexagonal Architecture (Ports & Adapters) | Proposed |
| [0002](./0002-payload-as-replaceable-cms-adapter.md)     | Payload CMS as a replaceable adapter            | Proposed |
| [0003](./0003-postgresql-as-primary-database.md)         | PostgreSQL as the primary database              | Proposed |
| [0004](./0004-nextjs-as-frontend-framework.md)           | Next.js as the frontend framework               | Proposed |
| [0005](./0005-cost-optimized-portable-infrastructure.md) | Cost-optimized, portable infrastructure         | Proposed |
| [0006](./0006-dedicated-cms-app.md)                      | Dedicated `apps/cms` application for Payload    | Accepted |
| [0007](./0007-public-read-path-via-adapter.md)           | Public read path via adapter (transport-hidden) | Proposed |

> ADRs 0001–0005 are `Proposed` pending formal architecture sign-off; ADR-0006 is `Accepted` (Owner chose Option 2 on 2026-06-25).
