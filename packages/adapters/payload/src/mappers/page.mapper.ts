import { pageDtoSchema, type PageDto } from '@gemstone/contracts';

import { mapPageBlocks } from './blocks.mapper';
import { mapSeoMetadata } from './seo.mapper';

export function mapPage(raw: Record<string, unknown>): PageDto | null {
  const id = raw.id != null ? String(raw.id) : undefined;
  const title = String(raw.title ?? '').trim();
  const slug = String(raw.slug ?? '').trim();
  if (!id || !title || !slug) return null;

  const publishedAt =
    typeof raw.publishedAt === 'string'
      ? raw.publishedAt
      : raw.publishedAt instanceof Date
        ? raw.publishedAt.toISOString()
        : undefined;

  return pageDtoSchema.parse({
    id,
    title,
    slug,
    layout: mapPageBlocks(raw.layout),
    seo: mapSeoMetadata(raw.seo),
    publishedAt,
  });
}
