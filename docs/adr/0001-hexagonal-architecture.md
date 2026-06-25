# ADR-0001: Adopt Hexagonal Architecture (Ports & Adapters)

- **Status:** Proposed
- **Date:** 2026-06-25
- **Deciders:** Owner, Software Architect
- **Related:** ARCHITECTURE.md, PROJECT_RULES.md §1–§4, ADR-0002

## Problem / Context

The platform must start as a portfolio and grow into a full business platform over 10+ years, while remaining independent of any single CMS or vendor. We need an architecture that isolates business logic from external systems so they can be replaced without a rewrite.

## Decision

Adopt **Hexagonal Architecture (Ports & Adapters)**, packaged as a **modular monolith**. Domain and business logic sit at the center and depend only on **ports** (interfaces). External systems are **adapters** at the edge. Dependencies always point inward.

## Alternatives Considered

- **Layered/MVC monolith** — simpler initially, but tends to couple business logic to the framework/CMS and database.
- **Microservices from day one** — maximum decoupling, but heavy operational cost and complexity unsuitable for an SMB/solo start.
- **CMS-centric build** (treat Payload as the foundation) — fastest start, but creates deep lock-in and a costly future migration.

## Why This Decision Was Chosen

It directly satisfies the core requirements: CMS independence, testability, maintainability, and incremental growth. It keeps early development simple (a monolith) while drawing clean seams so modules/services can be extracted later.

## Trade-offs

- **Gain:** independence, testable core, replaceable infrastructure, clear boundaries.
- **Give up:** some upfront speed and extra indirection (ports, DTOs, adapters, mapping code).

## Long-term Consequences

Strongly positive for a decade-long project: the business is never hostage to one CMS/vendor, and new capabilities (AI, CRM, commerce) attach as modules + adapters. Reversing this later would be costly, but the design is unlikely to need reversal.
