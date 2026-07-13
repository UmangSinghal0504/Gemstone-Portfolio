import {
  inquiryDtoSchema,
  inquirySourceSchema,
  consultationPurposeSchema,
  preferredContactSchema,
  type InquiryDto,
} from '@gemstone/contracts';

function relationId(raw: unknown): string | undefined {
  if (raw == null) return undefined;
  if (typeof raw === 'object' && 'id' in raw) return String((raw as { id: unknown }).id);
  return String(raw);
}

function relationIds(raw: unknown): string[] | undefined {
  if (!Array.isArray(raw)) return undefined;
  const ids = raw.map(relationId).filter((id): id is string => Boolean(id));
  return ids.length > 0 ? ids : undefined;
}

function toIsoString(value: unknown): string | undefined {
  if (value == null) return undefined;
  if (value instanceof Date) return value.toISOString();
  const parsed = new Date(String(value));
  return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString();
}

function toDateOnly(value: unknown): string | undefined {
  const iso = toIsoString(value);
  return iso ? iso.slice(0, 10) : undefined;
}

function asOptionalString(value: unknown): string | undefined {
  if (value == null) return undefined;
  const trimmed = String(value).trim();
  return trimmed || undefined;
}

function asOptionalBoolean(value: unknown): boolean | undefined {
  if (typeof value === 'boolean') return value;
  return undefined;
}

function parseSlugs(value: unknown): string[] | undefined {
  const raw = asOptionalString(value);
  if (!raw) return undefined;
  const slugs = raw
    .split(',')
    .map((slug) => slug.trim())
    .filter(Boolean);
  return slugs.length > 0 ? slugs : undefined;
}

function parseEnum<T extends string>(
  value: unknown,
  allowed: readonly T[],
): T | undefined {
  if (typeof value !== 'string') return undefined;
  return (allowed as readonly string[]).includes(value) ? (value as T) : undefined;
}

export function mapInquiry(raw: Record<string, unknown>): InquiryDto | null {
  const id = raw.id != null ? String(raw.id) : undefined;
  const referenceNumber = String(raw.referenceNumber ?? '').trim();
  const name = String(raw.name ?? '').trim();
  const email = String(raw.email ?? '').trim();
  const message = String(raw.message ?? '').trim();
  const createdAt = toIsoString(raw.createdAt);

  if (!id || !referenceNumber || !name || !email || !message || !createdAt) {
    return null;
  }

  const inquiryType = raw.inquiryType;
  const status = raw.status;
  if (
    inquiryType !== 'general' &&
    inquiryType !== 'gemstone' &&
    inquiryType !== 'consultation' &&
    inquiryType !== 'quote'
  ) {
    return null;
  }
  if (
    status !== 'new' &&
    status !== 'acknowledged' &&
    status !== 'in_progress' &&
    status !== 'quoted' &&
    status !== 'completed' &&
    status !== 'closed'
  ) {
    return null;
  }

  const phone = asOptionalString(raw.phone);
  const company = asOptionalString(raw.company);

  return inquiryDtoSchema.parse({
    id,
    referenceNumber,
    inquiryType,
    status,
    name,
    email,
    phone,
    company,
    message,
    gemstoneId: relationId(raw.gemstone),
    collectionId: relationId(raw.collection),
    categoryId: relationId(raw.category),
    consultationPurpose: parseEnum(raw.consultationPurpose, consultationPurposeSchema.options),
    budget: asOptionalString(raw.budget),
    preferredDate: toDateOnly(raw.preferredDate),
    preferredTime: asOptionalString(raw.preferredTime),
    preferredContact: parseEnum(raw.preferredContact, preferredContactSchema.options),
    country: asOptionalString(raw.country),
    referenceCode: asOptionalString(raw.referenceCode),
    preferredGemstone: asOptionalString(raw.preferredGemstone),
    preferredCollection: asOptionalString(raw.preferredCollection),
    whatsappPreferred: asOptionalBoolean(raw.whatsappPreferred),
    newsletterOptIn: asOptionalBoolean(raw.newsletterOptIn),
    inquirySource: parseEnum(raw.inquirySource, inquirySourceSchema.options),
    sourcePath: asOptionalString(raw.sourcePath),
    sourceSearchQuery: asOptionalString(raw.sourceSearchQuery),
    sourceGemstoneSlug: asOptionalString(raw.sourceGemstoneSlug),
    sourceCollectionSlug: asOptionalString(raw.sourceCollectionSlug),
    utmSource: asOptionalString(raw.utmSource),
    utmMedium: asOptionalString(raw.utmMedium),
    utmCampaign: asOptionalString(raw.utmCampaign),
    comparedGemstoneIds: relationIds(raw.comparedGemstones),
    comparedGemstoneSlugs: parseSlugs(raw.comparedGemstoneSlugs),
    createdAt,
  });
}
