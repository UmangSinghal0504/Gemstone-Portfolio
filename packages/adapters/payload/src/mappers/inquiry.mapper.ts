import { inquiryDtoSchema, type InquiryDto } from '@gemstone/contracts';

function relationId(raw: unknown): string | undefined {
  if (raw == null) return undefined;
  if (typeof raw === 'object' && 'id' in raw) return String((raw as { id: unknown }).id);
  return String(raw);
}

function toIsoString(value: unknown): string | undefined {
  if (value == null) return undefined;
  if (value instanceof Date) return value.toISOString();
  const parsed = new Date(String(value));
  return Number.isNaN(parsed.getTime()) ? undefined : parsed.toISOString();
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

  const phone = raw.phone != null ? String(raw.phone).trim() : undefined;
  const company = raw.company != null ? String(raw.company).trim() : undefined;

  return inquiryDtoSchema.parse({
    id,
    referenceNumber,
    inquiryType,
    status,
    name,
    email,
    phone: phone || undefined,
    company: company || undefined,
    message,
    gemstoneId: relationId(raw.gemstone),
    collectionId: relationId(raw.collection),
    categoryId: relationId(raw.category),
    createdAt,
  });
}
