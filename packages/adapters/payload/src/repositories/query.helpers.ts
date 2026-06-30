/** True when a CMS document's SEO group marks the page as noindex. */
export function docSeoNoIndex(doc: Record<string, unknown>): boolean {
  const seo = doc.seo;
  if (seo && typeof seo === 'object' && seo !== null && 'noIndex' in seo) {
    return Boolean((seo as { noIndex?: boolean }).noIndex);
  }
  return false;
}

/** Published-only filter for versioned collections (anonymous public read). */
export function publishedWhere(extra?: Record<string, unknown>): Record<string, unknown> {
  const clauses: Record<string, unknown>[] = [{ _status: { equals: 'published' } }];
  if (extra) clauses.push(extra);
  return clauses.length === 1 ? clauses[0]! : { and: clauses };
}

export function publicGemstoneWhere(extra?: Record<string, unknown>): Record<string, unknown> {
  return publishedWhere({
    visibility: { equals: 'public' },
    ...extra,
  });
}
