# API Documentation (`docs/api/`)

Documents the project's **stable API contracts** — the interface the frontend and any future client (mobile app, dealer portal, integrations) depend on. These contracts are defined in `packages/contracts` (DTOs + Zod schemas) and are **independent of Payload's internal API shapes**.

## What lives here (added as it is built)

- **Contract reference** — DTO definitions and their meaning.
- **Endpoint reference** — routes, methods, auth requirements, request/response shapes.
- **Versioning policy** — how breaking changes are introduced (new versions, never silent mutation).
- **Authentication & authorization** — how clients authenticate and which roles may call what.
- **Webhooks** (future) — payment/integration webhooks and signature verification.
- **Error format** — standardized error responses.

## Principles (see PROJECT_RULES.md §6)

- Responses are independent of Payload.
- Inputs validated; endpoints authorized server-side.
- Designed so a future mobile app can reuse the same contracts.

> _No endpoints exist yet — populated starting in Phase 1._
