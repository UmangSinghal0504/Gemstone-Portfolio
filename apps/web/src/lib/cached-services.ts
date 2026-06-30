import { unstable_cache } from 'next/cache';

import { getContentServices } from './cms-services';

import { CMS_REVALIDATE_SECONDS } from './cache-config';

/** Cross-request CMS read cache (ISR-style revalidation without build-time prerender). */
export const getCachedSiteSettings = unstable_cache(
  async () => {
    const { site } = await getContentServices();
    return site.getSiteSettings();
  },
  ['site-settings'],
  { revalidate: CMS_REVALIDATE_SECONDS, tags: ['cms-globals'] },
);

export const getCachedNavigation = unstable_cache(
  async () => {
    const { site } = await getContentServices();
    return site.getNavigation();
  },
  ['navigation'],
  { revalidate: CMS_REVALIDATE_SECONDS, tags: ['cms-globals'] },
);

export const getCachedFooter = unstable_cache(
  async () => {
    const { site } = await getContentServices();
    return site.getFooter();
  },
  ['footer'],
  { revalidate: CMS_REVALIDATE_SECONDS, tags: ['cms-globals'] },
);

export const getCachedHomePage = unstable_cache(
  async () => {
    const { pages } = await getContentServices();
    return pages.getHomePage();
  },
  ['home-page'],
  { revalidate: CMS_REVALIDATE_SECONDS, tags: ['cms-pages'] },
);

export function getCachedPageBySlug(slug: string) {
  return unstable_cache(
    async () => {
      const { pages } = await getContentServices();
      return pages.getPublishedBySlug(slug);
    },
    ['cms-page', slug],
    { revalidate: CMS_REVALIDATE_SECONDS, tags: ['cms-pages', `cms-page-${slug}`] },
  )();
}
