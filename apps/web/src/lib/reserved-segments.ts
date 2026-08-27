/** URL segments reserved for future routes — CMS catch-all must not capture these. */
export const RESERVED_SITE_SEGMENTS = new Set([
  'gemstones',
  'collections',
  'journal',
  'search',
  'compare',
  'wishlist',
  'consultation',
  'login',
  'register',
  'forgot-password',
  'reset-password',
  'account',
  'api',
  '_next',
  'home',
]);

export function isReservedSiteSegment(slug: string): boolean {
  return RESERVED_SITE_SEGMENTS.has(slug.toLowerCase());
}
