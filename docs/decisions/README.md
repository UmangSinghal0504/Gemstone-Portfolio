# Business Decisions (`docs/decisions/`)

This folder records **important business decisions** — branding, pricing, SEO, roadmap, and product direction.

> **Architecture decisions belong in [`../adr/`](../adr/). Business decisions belong here.**

Keeping the two separate ensures technical and business reasoning each have a clear, traceable home.

| File                                           | Purpose                                         |
| ---------------------------------------------- | ----------------------------------------------- |
| [`branding.md`](./branding.md)                 | Brand identity, voice, visual direction.        |
| [`pricing-strategy.md`](./pricing-strategy.md) | How products/services are priced and presented. |
| [`seo-strategy.md`](./seo-strategy.md)         | Search visibility and content strategy.         |
| [`business-roadmap.md`](./business-roadmap.md) | Business milestones and go-to-market evolution. |
| [`future-features.md`](./future-features.md)   | Backlog of business-driven feature ideas.       |

## Suggested entry format

```md
# <Decision Title>

- **Date:** YYYY-MM-DD
- **Status:** proposed | decided | revisited
- **Context:** the business situation/need.
- **Decision:** what was decided.
- **Rationale:** why.
- **Implications:** impact on product, cost, timeline.
- **Revisit when:** conditions that would reopen this decision.
```

> These files start as placeholders and are filled in as the Owner makes business decisions.
