# PROJECT_MASTER.md

> **The complete business vision.** This is the "why" behind the project. Technical documents describe _how_; this describes _what we are building and for whom_. Update only when the business vision itself evolves.
>
> **Version:** 1.0 · **Last updated:** 2026-06-25

---

## 1. Business Goals

- Establish a **luxury gemstone brand** online with a portfolio that conveys trust, rarity, and craftsmanship.
- Generate **high-value inquiries and leads** from collectors, jewelers, and private buyers.
- Grow — without rebuilding — into a **complete business platform**: e-commerce, inventory, CRM, customer/dealer portals, auctions, and AI-assisted discovery.
- Operate the entire business **without touching code** via a no-code admin.
- Keep **recurring costs low** and retain **full ownership** of data and infrastructure (no vendor lock-in).
- Build software designed to be **maintained and extended for 10+ years**.

---

## 2. Luxury Brand Vision

The platform must _feel_ like a luxury house, not a generic store:

- **Editorial, restrained, cinematic** presentation — generous whitespace, refined typography, large high-resolution imagery and video.
- Every gemstone is presented as a **unique object** with provenance, certification, and story.
- **Trust signals** front and center: certificates, lab reports, testimonials, expertise.
- **Effortless, fast, accessible** experience on every device — performance and polish are part of the brand.
- A tone of **exclusivity and personal service** (concierge inquiries, appointments, later a personal account).

---

## 3. Functional Requirements

**No-code management** of: Pages, Sections, Subsections, Collections, Categories, Gemstones, Photos, Videos, Certificates, Blogs, Testimonials, Team Members, Homepage banners, Navigation menus, Footer content — with create, edit, delete, reorder, hide, archive, and publish.

**Current (Portfolio) phase:**

- Public luxury website (home, collections, gemstone detail, about, blog, contact).
- Full CMS-driven content with drafts/versioning, SEO controls, media management.

**Future modules (designed for, enabled by phase):**

- Customer accounts & wishlist
- Inquiry management → CRM pipeline
- Appointment booking
- Inventory management (unique-item aware)
- E-commerce (cart, checkout, orders, payments)
- Dealer portal
- Auctions
- AI search & AI chatbot/concierge
- Analytics
- Multi-language & multi-currency

---

## 4. Non-Functional Requirements

- **Security:** production-grade, OWASP-aligned, least-privilege (see [`SECURITY.md`](./SECURITY.md)).
- **Performance:** excellent Core Web Vitals; static/ISR for public pages; optimized media.
- **Maintainability:** Hexagonal architecture, TypeScript strict, SOLID, documented.
- **Portability:** no vendor lock-in; standard PostgreSQL, S3 API, Docker.
- **Scalability:** modular monolith that can scale vertically now and split later.
- **Accessibility:** WCAG 2.1 AA.
- **Cost:** ~$0–$12/month at SMB scale; upgrade-without-rebuild path.
- **SEO:** server-rendered, structured data, sitemaps, per-page metadata.

---

## 5. Future Business Roadmap

1. **Portfolio & brand presence** (now) → credibility and lead generation.
2. **Lead capture & CRM** → convert inquiries into relationships and sales.
3. **Transactional commerce** → sell online with inventory and order management.
4. **Global reach** → multi-language, multi-currency.
5. **Intelligent discovery** → AI search and concierge chatbot.
6. **Marketplace dynamics** → dealer portal and auctions.

> Business roadmap maps to technical phases in [`ROADMAP.md`](./ROADMAP.md).

---

## 6. Design Philosophy

- **Less, but better** — restraint communicates luxury.
- **Content is structured, not trapped** — block-based CMS keeps content portable and AI-ready.
- **Brand-safe freedom** — editors compose within a designed system; the aesthetic can't break.
- **Independence over convenience** — we adopt tools (Payload) but never become dependent on them.
- **Document everything** — decisions outlive memory; the project must be understandable years later.
