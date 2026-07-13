import {
  categoryDtoSchema,
  collectionDetailDtoSchema,
  collectionDtoSchema,
  gemstoneCardDtoSchema,
  gemstoneCertificateDtoSchema,
  gemstoneCollectionRefDtoSchema,
  gemstoneDtoSchema,
  gemstoneOriginDtoSchema,
  gemstoneTreatmentDtoSchema,
  type CategoryDto,
  type CollectionDetailDto,
  type CollectionDto,
  type GemstoneCardDto,
  type GemstoneCertificateDto,
  type GemstoneCollectionRefDto,
  type GemstoneDto,
  type GemstoneOriginDto,
  type GemstoneTreatmentDto,
} from '@gemstone/contracts';

import { mapLexicalToHtml } from './lexical.mapper';
import { mapMediaAsset } from './media.mapper';
import { mapSeoMetadata } from './seo.mapper';

type PopulatedNameSlug = {
  name?: string | null;
  slug?: string | null;
  id?: string | number;
  region?: string | null;
  description?: string | null;
  image?: unknown;
  title?: string | null;
  certificateNumber?: string | null;
  issueDate?: string | null;
  summary?: string | null;
  lab?: unknown;
  document?: unknown;
  disclosureRequired?: boolean | null;
};

function populatedRelation(raw: unknown): PopulatedNameSlug | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  return raw as PopulatedNameSlug;
}

function categoryFields(raw: unknown): { name?: string; slug?: string } {
  const cat = populatedRelation(raw);
  return { name: cat?.name ?? undefined, slug: cat?.slug ?? undefined };
}

function asOptionalNumber(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

function asOptionalString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined;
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

function mapAttributes(raw: unknown) {
  if (!raw || typeof raw !== 'object') return undefined;
  const attrs = raw as Record<string, unknown>;
  const dimensionsRaw =
    attrs.dimensions && typeof attrs.dimensions === 'object'
      ? (attrs.dimensions as Record<string, unknown>)
      : undefined;
  const dimensions = dimensionsRaw
    ? {
        length: asOptionalNumber(dimensionsRaw.length),
        width: asOptionalNumber(dimensionsRaw.width),
        depth: asOptionalNumber(dimensionsRaw.depth),
      }
    : undefined;
  const hasDimensions =
    dimensions &&
    (dimensions.length != null || dimensions.width != null || dimensions.depth != null);

  const mapped = {
    caratWeight: asOptionalNumber(attrs.caratWeight),
    color: asOptionalString(attrs.color),
    clarity: asOptionalString(attrs.clarity),
    cut: asOptionalString(attrs.cut),
    shape: asOptionalString(attrs.shape),
    dimensions: hasDimensions ? dimensions : undefined,
  };

  if (
    mapped.caratWeight == null &&
    !mapped.color &&
    !mapped.clarity &&
    !mapped.cut &&
    !mapped.shape &&
    !mapped.dimensions
  ) {
    return undefined;
  }

  return mapped;
}

function mapOrigin(raw: unknown): GemstoneOriginDto | undefined {
  const origin = populatedRelation(raw);
  if (!origin?.id || !origin.name) return undefined;
  return gemstoneOriginDtoSchema.parse({
    id: String(origin.id),
    name: String(origin.name),
    slug: asOptionalString(origin.slug),
    region: asOptionalString(origin.region),
    description: asOptionalString(origin.description),
    image: mapMediaAsset(origin.image) ?? undefined,
  });
}

function mapTreatments(raw: unknown): GemstoneTreatmentDto[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const treatments = raw
    .map((item) => {
      const treatment = populatedRelation(item);
      if (!treatment?.id || !treatment.name) return null;
      return gemstoneTreatmentDtoSchema.parse({
        id: String(treatment.id),
        name: String(treatment.name),
        slug: asOptionalString(treatment.slug),
        description: asOptionalString(treatment.description),
      });
    })
    .filter((item): item is GemstoneTreatmentDto => item != null);
  return treatments.length > 0 ? treatments : undefined;
}

function mapCertificates(raw: unknown): GemstoneCertificateDto[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const certificates = raw
    .map((item) => {
      const cert = populatedRelation(item);
      if (!cert?.id || !cert.title) return null;
      const document = mapMediaAsset(cert.document);
      if (!document) return null;
      const lab = populatedRelation(cert.lab);
      return gemstoneCertificateDtoSchema.parse({
        id: String(cert.id),
        title: String(cert.title),
        certificateNumber: asOptionalString(cert.certificateNumber),
        issueDate: asOptionalString(cert.issueDate),
        summary: asOptionalString(cert.summary),
        laboratoryName: asOptionalString(lab?.name),
        document,
      });
    })
    .filter((item): item is GemstoneCertificateDto => item != null);
  return certificates.length > 0 ? certificates : undefined;
}

function mapCollectionRefs(raw: unknown): GemstoneCollectionRefDto[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const collections = raw
    .map((item) => {
      const collection = populatedRelation(item);
      if (!collection?.id || !collection.name || !collection.slug) return null;
      return gemstoneCollectionRefDtoSchema.parse({
        id: String(collection.id),
        name: String(collection.name),
        slug: String(collection.slug),
      });
    })
    .filter((item): item is GemstoneCollectionRefDto => item != null);
  return collections.length > 0 ? collections : undefined;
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
    referenceCode: asOptionalString(raw.referenceCode),
    attributes: mapAttributes(raw.attributes),
    origin: mapOrigin(raw.origin),
    treatments: mapTreatments(raw.treatments),
    certificates: mapCertificates(raw.certificates),
    collections: mapCollectionRefs(raw.collections),
    isInvestmentGrade: raw.isInvestmentGrade === true ? true : undefined,
    isRare: raw.isRare === true ? true : undefined,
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
