# Database Documentation (`docs/database/`)

The authoritative reference for the **portable, domain-owned PostgreSQL schema** and its evolution.

## What lives here (added as it is built)

- **Entity reference** — each table, its columns, types, and meaning.
- **Relationships / ERD** — how entities relate (catalog, identity, commerce, CRM).
- **Conventions** — shared columns (`id`, `status`, `is_hidden`, `sort_order`, timestamps, `created_by`, soft-delete/archive).
- **Migrations** — how schema changes are versioned and applied.
- **Portability notes** — which structures are domain-owned vs. Payload-managed (adapter-private), to keep a future CMS migration estimable.
- **Indexing & performance** — key indexes and query considerations.

## Logical zones (from ARCHITECTURE.md §4)

1. **Content & Catalog** — pages, sections, collections, categories, gemstones, media, certificates, blogs, testimonials, team, banners, navigation, footer.
2. **Identity & Access** — users (staff), roles, customers, addresses.
3. **Commerce & CRM** (designed now, enabled by phase) — orders, order_items, inventory, payments, shipments, inquiries, appointments.

> _Concrete schema is created starting in Phase 1; commerce/CRM tables enabled in their phases._
