import {
  categoryDtoSchema,
  collectionDetailDtoSchema,
  collectionDtoSchema,
  gemstoneCardDtoSchema,
  gemstoneDtoSchema,
  type CategoryDto,
  type CollectionDetailDto,
  type CollectionDto,
  type GemstoneCardDto,
  type GemstoneDto,
} from '@gemstone/contracts';

import { mapLexicalToHtml } from './lexical.mapper';
import { mapMediaAsset } from './media.mapper';
import { mapSeoMetadata } from './seo.mapper';

type PopulatedNameSlug = { name?: string | null; slug?: string | null; id?: string | number };

function populatedRelation(raw: unknown): PopulatedNameSlug | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  return raw as PopulatedNameSlug;
}

function categoryFields(raw: unknown): { name?: string; slug?: string } {
  const cat = populatedRelation(raw);
  return { name: cat?.name ?? undefined, slug: cat?.slug ?? undefined };
}

function mapMediaList(raw: unknown) {
  if (!Array.isArray(raw)) return [];
  return raw.map(mapMediaAsset).filter((m): m is NonNullable<ReturnType<typeof mapMediaAsset>> => m != null);
}

function mapGemstoneMedia(raw: Record<string, unknown> | undefined) {
  const youtubeRaw = raw?.youtubeVideo;
  const youtubeVideoUrl =
    typeof youtubeRaw === 'string' && youtubeRaw.trim() ? youtubeRaw.trim() : undefined;

  const galleryImages = mapMediaList(raw?.gallery);

  return {
    galleryImages: galleryImages.length > 0 ? galleryImages : undefined,
    video360: mapMediaAsset(raw?.video360) ?? undefined,
    youtubeVideoUrl,
  };
}

export function mapGemstoneCard(raw: Record<string, unknown>): GemstoneCardDto | null {
  const id = raw.id != null ? String(raw.id) : undefined;
  const name = String(raw.name ?? '').trim();
  const slug = String(raw.slug ?? '').trim();
  if (!id || !name || !slug) return null;

  const media = raw.media as Record<string, unknown> | undefined;
  const featuredImage = mapMediaAsset(media?.featuredImage);
  if (!featuredImage) return null;

  const pricing = raw.pricing as Record<string, unknown> | undefined;
  const availability = raw.availability as GemstoneCardDto['availability'];
  const category = categoryFields(raw.category);

  return gemstoneCardDtoSchema.parse({
    id,
    name,
    slug,
    shortDescription: (raw.shortDescription as string | undefined) ?? undefined,
    featuredImage,
    categoryName: category.name,
    categorySlug: category.slug,
    priceOnRequest: pricing?.priceOnRequest !== false,
    availability: availability ?? undefined,
  });
}

export function mapGemstoneCardOnly(raw: Record<string, unknown>): GemstoneCardDto | null {
  return mapGemstoneCard(raw);
}

export function mapGemstone(raw: Record<string, unknown>): GemstoneDto | null {
  const card = mapGemstoneCard(raw);
  if (!card) return null;

  const media = raw.media as Record<string, unknown> | undefined;

  return gemstoneDtoSchema.parse({
    ...card,
    ...mapGemstoneMedia(media),
    descriptionHtml: mapLexicalToHtml(raw.description),
    seo: mapSeoMetadata(raw.seo),
  });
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

export function mapCollectionDetail(raw: Record<string, unknown>): CollectionDetailDto | null {
  const base = mapCollection(raw);
  if (!base) return null;

  const gemstonesRaw = Array.isArray(raw.gemstones) ? raw.gemstones : [];
  const gemstones = gemstonesRaw
    .map((item) => {
      if (item && typeof item === 'object') return mapGemstoneCardOnly(item as Record<string, unknown>);
      return null;
    })
    .filter((g): g is GemstoneCardDto => g !== null);

  return collectionDetailDtoSchema.parse({
    ...base,
    gemstones,
  });
}

export function mapCategory(raw: Record<string, unknown>): CategoryDto | null {
  const id = raw.id != null ? String(raw.id) : undefined;
  const name = String(raw.name ?? '').trim();
  const slug = String(raw.slug ?? '').trim();
  if (!id || !name || !slug) return null;

  const descriptionHtml = mapLexicalToHtml(raw.description);

  return categoryDtoSchema.parse({
    id,
    name,
    slug,
    description: descriptionHtml ?? undefined,
  });
}

/** Extracts public IDs from Payload relationship arrays (populated or ID-only). */
export function extractRelationIds(raw: unknown): string[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((item) => {
      if (item == null) return undefined;
      if (typeof item === 'object' && 'id' in item) return String((item as PopulatedNameSlug).id);
      return String(item);
    })
    .filter((id): id is string => Boolean(id));
}

export function extractRelationSlug(raw: unknown): string | undefined {
  return populatedRelation(raw)?.slug ?? undefined;
}
