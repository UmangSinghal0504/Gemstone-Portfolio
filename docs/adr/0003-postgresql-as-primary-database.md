# ADR-0003: PostgreSQL as the Primary Database

- **Status:** Proposed
- **Date:** 2026-06-25
- **Deciders:** Owner, Software Architect, Database Architect
- **Related:** ARCHITECTURE.md §4, PROJECT_RULES.md §5

## Problem / Context

The platform needs a database that handles relational integrity for future commerce/inventory/CRM, flexible content storage, full-text and future semantic (AI) search, and remains portable and low-cost.

## Decision

Use **PostgreSQL** as the single primary database, with a **portable, normalized, domain-owned schema**. Any CMS-specific structures are isolated behind the adapter/repository layer.

## Alternatives Considered

- **MongoDB** — flexible, but weak for transactional/financial consistency in commerce.
- **MySQL/MariaDB** — solid, but fewer advanced features (JSONB, FTS, pgvector).
- **Firebase/Firestore** — fast start, but vendor lock-in and poor complex relational querying.

## Why This Decision Was Chosen

Postgres offers ACID transactions, relations, JSONB flexibility, full-text search, and **pgvector** for future AI semantic search — all open-source and runnable anywhere (no lock-in).

## Trade-offs

- **Gain:** integrity, flexibility, future-proofing, portability.
- **Give up:** requires schema discipline and managed migrations.

## Long-term Consequences

A foundation the project will not outgrow at SMB/medium scale; supports every planned module. Portable across providers (self-hosted ↔ Neon ↔ Supabase ↔ RDS) via a connection string.
