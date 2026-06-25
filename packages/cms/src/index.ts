/**
 * @gemstone/cms — the CMS configuration layer.
 *
 * This package (together with @gemstone/adapter-payload) is the ONLY place
 * Payload may be imported. See PROJECT_RULES.md §2.
 *
 * Phase 0 (Foundations): no Payload runtime yet — we establish the package and
 * its boundary. Phase 1 adds the Payload config here: collections (Pages,
 * Gemstones, Media, Collections, Categories, Certificates, Blogs, Testimonials,
 * Team, Banners), globals (Navigation, Footer, Settings), and access control —
 * all writing to our portable PostgreSQL schema.
 */

/** The provider that currently implements the CMS layer. */
export const CMS_PROVIDER = 'payload' as const;

/**
 * Whether the Payload runtime has been wired up.
 * Flips to `true` in Phase 1 once the Payload config + database are in place.
 */
export const CMS_CONFIGURED = false;
