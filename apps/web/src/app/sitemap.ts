import type { MetadataRoute } from 'next';

import { getContentServices } from '../lib/cms-services';
import { getPublicSiteUrl } from '../lib/site-metadata';

/** Generated at request time — requires CMS adapter (not build-time static). */
export const dynamic = 'force-dynamic';

/** Dedicated marketing routes that must appear even if CMS page slugs differ. */
const STATIC_MARKETING_PATHS: MetadataRoute.Sitemap = [
  { url: '/about-us', changeFrequency: 'monthly', priority: 0.8 },
  { url: '/contact', changeFrequency: 'monthly', priority: 0.8 },
  { url: '/consultation', changeFrequency: 'monthly', priority: 0.7 },
];

/** Dynamic sitemap from published CMS content + guaranteed marketing routes. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { sitemap: sitemapService } = await getContentServices();
  const siteUrl = getPublicSiteUrl();
  const entries = await sitemapService.listPublicEntries();

  const mapped = entries.map((entry) => ({
    url: new URL(entry.path, siteUrl).toString(),
    lastModified: entry.lastModified,
    changeFrequency: entry.changeFrequency,
    priority: entry.priority,
  }));

  const existingPaths = new Set(mapped.map((entry) => new URL(entry.url).pathname.replace(/\/$/, '') || '/'));

  for (const route of STATIC_MARKETING_PATHS) {
    const path = typeof route.url === 'string' ? route.url : '';
    if (!existingPaths.has(path)) {
      mapped.push({
        url: new URL(path, siteUrl).toString(),
        lastModified: undefined,
        changeFrequency: route.changeFrequency,
        priority: route.priority,
      });
    }
  }

  return mapped;
}
