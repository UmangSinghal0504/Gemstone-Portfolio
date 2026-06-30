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
    if (!id) {
      continue;
    }

    const doc = await transport.findOne(collection, {
      where: { id: { equals: coerceRelationId(id) } },
      overrideAccess: true,
    });

    if (!doc) {
      throw new InvalidInquiryRelationshipError(field);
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
    ...(input.gemstoneId ? { gemstone: coerceRelationId(input.gemstoneId) } : {}),
    ...(input.collectionId ? { collection: coerceRelationId(input.collectionId) } : {}),
    ...(input.categoryId ? { category: coerceRelationId(input.categoryId) } : {}),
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
  };
}
