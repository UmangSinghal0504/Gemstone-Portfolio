import {
  blogPostCardDtoSchema,
  blogPostDtoSchema,
  type BlogPostCardDto,
  type BlogPostDto,
} from '@gemstone/contracts';

import { mapLexicalToHtml } from './lexical.mapper';
import { mapMediaAsset } from './media.mapper';
import { mapSeoMetadata } from './seo.mapper';

function publishedAtIso(raw: unknown): string | undefined {
  if (typeof raw === 'string') return raw;
  if (raw instanceof Date) return raw.toISOString();
  return undefined;
}

export function mapBlogPostCard(raw: Record<string, unknown>): BlogPostCardDto | null {
  const id = raw.id != null ? String(raw.id) : undefined;
  const title = String(raw.title ?? '').trim();
  const slug = String(raw.slug ?? '').trim();
  if (!id || !title || !slug) return null;

  return blogPostCardDtoSchema.parse({
    id,
    title,
    slug,
    excerpt: (raw.excerpt as string | undefined) ?? undefined,
    featuredImage: mapMediaAsset(raw.featuredImage),
    publishedAt: publishedAtIso(raw.publishedAt),
  });
}

export function mapBlogPost(raw: Record<string, unknown>): BlogPostDto | null {
  const card = mapBlogPostCard(raw);
  if (!card) return null;

  return blogPostDtoSchema.parse({
    ...card,
    contentHtml: mapLexicalToHtml(raw.content),
    seo: mapSeoMetadata(raw.seo),
  });
}
