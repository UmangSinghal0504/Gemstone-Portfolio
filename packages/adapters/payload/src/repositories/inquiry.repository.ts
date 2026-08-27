import type { CreateInquiryRepositoryInput, InquiryRepositoryPort } from '@gemstone/core';
import { InvalidInquiryRelationshipError } from '@gemstone/core';

import { mapInquiry } from '../mappers/inquiry.mapper';
import type { ContentTransport } from '../transport/content-transport.port';

function coerceRelationId(id: string): string | number {
  const asNumber = Number(id);
  return Number.isInteger(asNumber) && !Number.isNaN(asNumber) ? asNumber : id;
}

const INQUIRY_RELATIONSHIPS = [
  { inputKey: 'gemstoneId', collection: 'gemstones', field: 'gemstone' },
  { inputKey: 'collectionId', collection: 'collections', field: 'collection' },
  { inputKey: 'categoryId', collection: 'categories', field: 'category' },
] as const satisfies ReadonlyArray<{
  inputKey: keyof Pick<
    CreateInquiryRepositoryInput,
    'gemstoneId' | 'collectionId' | 'categoryId'
  >;
  collection: string;
  field: 'gemstone' | 'collection' | 'category';
}>;

async function assertInquiryRelationshipsExist(
  transport: ContentTransport,
  input: CreateInquiryRepositoryInput,
): Promise<void> {
  for (const { inputKey, collection, field } of INQUIRY_RELATIONSHIPS) {
    const id = input[inputKey];
    if (!id) continue;

    const doc = await transport.findOne(collection, {
      where: { id: { equals: coerceRelationId(id) } },
      overrideAccess: true,
    });

    if (!doc) {
      throw new InvalidInquiryRelationshipError(field);
    }
  }

  for (const id of input.comparedGemstoneIds ?? []) {
    const doc = await transport.findOne('gemstones', {
      where: { id: { equals: coerceRelationId(id) } },
      overrideAccess: true,
    });
    if (!doc) {
      throw new InvalidInquiryRelationshipError('gemstone');
    }
  }
}

function toPayloadData(input: CreateInquiryRepositoryInput): Record<string, unknown> {
  return {
    referenceNumber: input.referenceNumber,
    inquiryType: input.inquiryType,
    status: input.status,
    name: input.name,
    email: input.email,
    phone: input.phone,
    company: input.company,
    message: input.message,
    country: input.country,
    consultationPurpose: input.consultationPurpose,
    budget: input.budget,
    preferredDate: input.preferredDate,
    preferredTime: input.preferredTime,
    preferredContact: input.preferredContact,
    referenceCode: input.referenceCode,
    preferredGemstone: input.preferredGemstone,
    preferredCollection: input.preferredCollection,
    whatsappPreferred: input.whatsappPreferred === true,
    newsletterOptIn: input.newsletterOptIn === true,
    inquirySource: input.inquirySource,
    sourcePath: input.sourcePath,
    sourceSearchQuery: input.sourceSearchQuery,
    sourceGemstoneSlug: input.sourceGemstoneSlug,
    sourceCollectionSlug: input.sourceCollectionSlug,
    utmSource: input.utmSource,
    utmMedium: input.utmMedium,
    utmCampaign: input.utmCampaign,
    ...(input.gemstoneId ? { gemstone: coerceRelationId(input.gemstoneId) } : {}),
    ...(input.collectionId ? { collection: coerceRelationId(input.collectionId) } : {}),
    ...(input.categoryId ? { category: coerceRelationId(input.categoryId) } : {}),
    ...(input.comparedGemstoneIds && input.comparedGemstoneIds.length > 0
      ? { comparedGemstones: input.comparedGemstoneIds.map(coerceRelationId) }
      : {}),
    ...(input.comparedGemstoneSlugs && input.comparedGemstoneSlugs.length > 0
      ? { comparedGemstoneSlugs: input.comparedGemstoneSlugs.join(',') }
      : {}),
  };
}

export function createPayloadInquiryRepository(
  transport: ContentTransport,
): InquiryRepositoryPort {
  return {
    async create(input) {
      await assertInquiryRelationshipsExist(transport, input);

      const doc = await transport.create('inquiries', toPayloadData(input), {
        overrideAccess: true,
      });
      const mapped = mapInquiry(doc);
      if (!mapped) {
        throw new Error('Failed to map inquiry after create');
      }
      return mapped;
    },

    async listByEmail(email, options) {
      const docs = await transport.findMany('inquiries', {
        where: { email: { equals: email.trim() } },
        limit: options?.limit ?? 20,
        sort: '-createdAt',
        overrideAccess: true,
      });
      return docs.map(mapInquiry).filter((row): row is NonNullable<typeof row> => row != null);
    },
  };
}
