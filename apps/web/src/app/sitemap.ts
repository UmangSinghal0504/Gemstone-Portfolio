import type { MetadataRoute } from 'next';

import { getContentServices } from '../lib/cms-services';

import { getPublicSiteUrl } from '../lib/site-metadata';

/** Generated at request time — requires CMS adapter (not build-time static). */
export const dynamic = 'force-dynamic';

/** Dynamic sitemap from published CMS content (adapter-backed). */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { sitemap: sitemapService } = await getContentServices();
  const siteUrl = getPublicSiteUrl();
  const entries = await sitemapService.listPublicEntries();

  return entries.map((entry) => ({
    url: new URL(entry.path, siteUrl).toString(),
    lastModified: entry.lastModified,
    changeFrequency: entry.changeFrequency,
    priority: entry.priority,
  }));
}
