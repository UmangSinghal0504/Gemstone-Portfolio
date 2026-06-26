import {
  categoryDtoSchema,
  collectionDtoSchema,
  gemstoneCardDtoSchema,
  gemstoneDtoSchema,
  type CategoryDto,
  type CollectionDto,
  type GemstoneCardDto,
  type GemstoneDto,
} from '@gemstone/contracts';

import { mapMediaAsset } from './media.mapper';
import { mapSeoMetadata } from './seo.mapper';

type PopulatedNameSlug = { name?: string | null; slug?: string | null };

function categoryName(raw: unknown): string | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  return (raw as PopulatedNameSlug).name ?? undefined;
}

function mapGemstoneCard(raw: Record<string, unknown>): GemstoneCardDto | null {
  const id = raw.id != null ? String(raw.id) : undefined;
  const name = String(raw.name ?? '').trim();
  const slug = String(raw.slug ?? '').trim();
  if (!id || !name || !slug) return null;

  const media = raw.media as Record<string, unknown> | undefined;
  const featuredImage = mapMediaAsset(media?.featuredImage);
  if (!featuredImage) return null;

  const pricing = raw.pricing as Record<string, unknown> | undefined;
  const availability = raw.availability as GemstoneCardDto['availability'];

  return gemstoneCardDtoSchema.parse({
    id,
    name,
    slug,
    shortDescription: (raw.shortDescription as string | undefined) ?? undefined,
    featuredImage,
    categoryName: categoryName(raw.category),
    priceOnRequest: pricing?.priceOnRequest !== false,
    availability: availability ?? undefined,
  });
}

export function mapGemstone(raw: Record<string, unknown>): GemstoneDto | null {
  const card = mapGemstoneCard(raw);
  if (!card) return null;

  return gemstoneDtoSchema.parse({
    ...card,
    description: undefined,
    seo: mapSeoMetadata(raw.seo),
  });
}

export function mapGemstoneCardOnly(raw: Record<string, unknown>): GemstoneCardDto | null {
  return mapGemstoneCard(raw);
}

export function mapCollection(raw: Record<string, unknown>): CollectionDto | null {
  const id = raw.id != null ? String(raw.id) : undefined;
  const name = String(raw.name ?? '').trim();
  const slug = String(raw.slug ?? '').trim();
  if (!id || !name || !slug) return null;

  return collectionDtoSchema.parse({
    id,
    name,
    slug,
    subtitle: (raw.subtitle as string | undefined) ?? undefined,
    coverImage: mapMediaAsset(raw.coverImage),
    featured: raw.featured != null ? Boolean(raw.featured) : undefined,
    seo: mapSeoMetadata(raw.seo),
  });
}

export function mapCategory(raw: Record<string, unknown>): CategoryDto | null {
  const id = raw.id != null ? String(raw.id) : undefined;
  const name = String(raw.name ?? '').trim();
  const slug = String(raw.slug ?? '').trim();
  if (!id || !name || !slug) return null;

  return categoryDtoSchema.parse({
    id,
    name,
    slug,
    description: undefined,
  });
}
