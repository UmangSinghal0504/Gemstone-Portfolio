import type { MetadataRoute } from 'next';

import { getPublicSiteUrl } from '../lib/site-metadata';

/** Static robots.txt — avoids pulling Payload/sharp at build time. */
export default function robots(): MetadataRoute.Robots {
  const siteUrl = getPublicSiteUrl();
  const allowIndexing =
    process.env.NODE_ENV === 'production' && process.env.ALLOW_INDEXING !== 'false';

  return {
    rules: {
      userAgent: '*',
      allow: allowIndexing ? '/' : undefined,
      disallow: allowIndexing
        ? [
            '/api/',
            '/admin',
            '/admin/',
            '/compare',
            '/compare/',
            '/wishlist',
            '/wishlist/',
            '/account',
            '/account/',
            '/login',
            '/register',
            '/forgot-password',
            '/reset-password',
            '/consultation/success',
            '/consultation/success/',
            '/_next/',
          ]
        : ['/'],
    },
    sitemap: new URL('/sitemap.xml', siteUrl).toString(),
  };
}
