# Documentation Index (`docs/`)

Detailed, living documentation that supports the top-level documents. Each subfolder owns one area and is kept in sync with the codebase per the Documentation Maintenance Rules in [`../PROJECT_RULES.md`](../PROJECT_RULES.md).

| Folder / File                  | Purpose                                                                                                                                             |
| ------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| [`adr/`](./adr/)               | **Architecture Decision Records** — every major technical decision: problem, decision, alternatives, rationale, trade-offs, long-term consequences. |
| [`architecture/`](./architecture/) | **Architecture deep-dives** — read-path diagrams, phase implementation plans (e.g. Phase 2.1 public website integration). |
| [`decisions/`](./decisions/)   | **Business decisions** — branding, pricing, SEO, business roadmap, future features (non-technical).                                                 |
| [`runbooks/`](./runbooks/)     | **Operational guides** — deployment checklist, rollback, restore, incident response, secret rotation.                                               |
| [`api/`](./api/)               | API contracts, DTOs, endpoint references, and integration guides.                                                                                   |
| [`database/`](./database/)     | Schema, entity relationships, migrations, and data conventions.                                                                                     |
| [`features/`](./features/)     | Per-feature specifications and how each maps to the architecture.                                                                                   |
| [`ui/`](./ui/)                 | Design system: tokens, components, patterns, accessibility, brand guidelines.                                                                       |
| [`glossary.md`](./glossary.md) | Single source of truth for technical + gemstone terminology.                                                                                        |

> **ADRs vs. decisions:** technical/architecture decisions → `adr/`; business decisions → `decisions/`.

> Top-level docs (README, ARCHITECTURE, ROADMAP, SECURITY, DEPLOYMENT, etc.) live in the project root.
