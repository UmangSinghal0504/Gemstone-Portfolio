import { resolvedLinkDtoSchema, type ResolvedLinkDto } from '@gemstone/contracts';

type PopulatedSlugDoc = { slug?: string | null };

function resolveSlug(value: unknown): string | undefined {
  if (!value) return undefined;
  if (typeof value === 'object') return (value as PopulatedSlugDoc).slug ?? undefined;
  return undefined;
}

function hrefForPage(slug: string | undefined): string {
  if (!slug || slug === 'home') return '/';
  return `/${slug}`;
}

function hrefForCollection(slug: string | undefined): string {
  return slug ? `/collections/${slug}` : '/collections';
}

function hrefForCategory(slug: string | undefined): string {
  return slug ? `/gemstones?category=${encodeURIComponent(slug)}` : '/gemstones';
}

/** Resolves CMS link fields to a public href. Payload relationships must be populated (depth ≥ 1). */
export function mapResolvedLink(raw: unknown): ResolvedLinkDto | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  const link = raw as Record<string, unknown>;

  const label = String(link.label ?? '').trim();
  if (!label) return undefined;

  const linkType = String(link.linkType ?? 'custom');
  const openInNewTab = Boolean(link.openInNewTab);

  let href = '/';
  switch (linkType) {
    case 'page':
      href = hrefForPage(resolveSlug(link.page));
      break;
    case 'collection':
      href = hrefForCollection(resolveSlug(link.collection));
      break;
    case 'category':
      href = hrefForCategory(resolveSlug(link.category));
      break;
    default:
      href = String(link.url ?? '/').trim() || '/';
  }

  return resolvedLinkDtoSchema.parse({ label, href, openInNewTab });
}
