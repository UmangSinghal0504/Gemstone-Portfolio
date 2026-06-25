# Feature Documentation (`docs/features/`)

One specification per feature/module, describing **what it does, how it works, and how it maps to the architecture**. Each feature is added as it is designed/built, per phase.

## Suggested per-feature template

```md
# Feature: <name>

- **Phase:** which roadmap phase introduces it
- **Status:** planned | in progress | shipped
- **Goal:** the business/user problem it solves
- **Domain models & ports:** core entities and interfaces involved
- **Adapters:** external systems used (CMS, search, payments, AI…)
- **API contracts:** DTOs/endpoints (link to docs/api)
- **UI:** screens/components (link to docs/ui)
- **Security considerations:** authz, validation, data sensitivity
- **Edge cases & trade-offs**
- **Future extensions**
```

## Planned features by phase

- **Phase 1:** Content management, gemstone catalog, collections, media, certificates, blog, testimonials, SEO.
- **Phase 2:** Customer accounts, wishlist, inquiries → CRM, appointments.
- **Phase 3:** Inventory, cart, checkout, orders.
- **Phase 4:** Multi-language, multi-currency, analytics.
- **Phase 5:** AI search, AI chatbot/concierge, recommendations.
- **Future:** Dealer portal, auctions, mobile app.

> _Populated as each feature is designed._
