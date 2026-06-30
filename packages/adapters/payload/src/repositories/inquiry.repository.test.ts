import { describe, expect, it, vi } from 'vitest';

import { InvalidInquiryRelationshipError } from '@gemstone/core';

import { createPayloadInquiryRepository } from './inquiry.repository';
import type { ContentTransport } from '../transport/content-transport.port';

const baseInput = {
  referenceNumber: 'INQ-2026-00001',
  inquiryType: 'gemstone' as const,
  status: 'new' as const,
  name: 'Jane Doe',
  email: 'jane@example.com',
  message: 'Interested in a ruby.',
};

function mockTransport(options: {
  findOne?: ContentTransport['findOne'];
  create?: ContentTransport['create'];
}): ContentTransport {
  return {
    findGlobal: vi.fn(),
    findMany: vi.fn(),
    findOne: options.findOne ?? vi.fn(async () => ({ id: 1 })),
    create:
      options.create ??
      vi.fn(async () => ({
        id: 7,
        referenceNumber: baseInput.referenceNumber,
        inquiryType: baseInput.inquiryType,
        status: baseInput.status,
        name: baseInput.name,
        email: baseInput.email,
        message: baseInput.message,
        createdAt: '2026-06-26T12:00:00.000Z',
      })),
  };
}

describe('PayloadInquiryRepository', () => {
  it('creates inquiries via transport with overrideAccess when relationships exist', async () => {
    const create = vi.fn(async () => ({
      id: 7,
      referenceNumber: 'INQ-2026-00001',
      inquiryType: 'gemstone',
      status: 'new',
      name: 'Jane Doe',
      email: 'jane@example.com',
      message: 'Interested in a ruby.',
      gemstone: 42,
      collection: 9,
      category: 3,
      createdAt: '2026-06-26T12:00:00.000Z',
    }));
    const findOne = vi.fn(async () => ({ id: 1 }));
    const transport = mockTransport({ findOne, create });
    const repo = createPayloadInquiryRepository(transport);

    const result = await repo.create({
      ...baseInput,
      gemstoneId: '42',
      collectionId: '9',
      categoryId: '3',
    });

    expect(findOne).toHaveBeenCalledTimes(3);
    expect(create).toHaveBeenCalledWith(
      'inquiries',
      {
        referenceNumber: 'INQ-2026-00001',
        inquiryType: 'gemstone',
        status: 'new',
        name: 'Jane Doe',
        email: 'jane@example.com',
        message: 'Interested in a ruby.',
        gemstone: 42,
        collection: 9,
        category: 3,
      },
      { overrideAccess: true },
    );
    expect(result.id).toBe('7');
    expect(result.gemstoneId).toBe('42');
  });

  it('accepts a valid gemstone relationship', async () => {
    const findOne = vi.fn(async (collection) => (collection === 'gemstones' ? { id: 42 } : null));
    const repo = createPayloadInquiryRepository(mockTransport({ findOne }));

    await expect(
      repo.create({ ...baseInput, gemstoneId: '42' }),
    ).resolves.toMatchObject({ referenceNumber: baseInput.referenceNumber });
  });

  it('rejects an invalid gemstone relationship', async () => {
    const findOne = vi.fn(async (collection) => (collection === 'gemstones' ? null : { id: 1 }));
    const create = vi.fn();
    const repo = createPayloadInquiryRepository(mockTransport({ findOne, create }));

    await expect(repo.create({ ...baseInput, gemstoneId: '999999' })).rejects.toBeInstanceOf(
      InvalidInquiryRelationshipError,
    );
    await expect(repo.create({ ...baseInput, gemstoneId: '999999' })).rejects.toMatchObject({
      message: 'Invalid gemstone.',
      field: 'gemstone',
    });
    expect(create).not.toHaveBeenCalled();
  });

  it('accepts a valid collection relationship', async () => {
    const findOne = vi.fn(async (collection) =>
      collection === 'collections' ? { id: 9 } : null,
    );
    const repo = createPayloadInquiryRepository(mockTransport({ findOne }));

    await expect(
      repo.create({ ...baseInput, collectionId: '9' }),
    ).resolves.toMatchObject({ referenceNumber: baseInput.referenceNumber });
  });

  it('rejects an invalid collection relationship', async () => {
    const findOne = vi.fn(async (collection) => (collection === 'collections' ? null : { id: 1 }));
    const create = vi.fn();
    const repo = createPayloadInquiryRepository(mockTransport({ findOne, create }));

    await expect(repo.create({ ...baseInput, collectionId: '999999' })).rejects.toMatchObject({
      message: 'Invalid collection.',
      field: 'collection',
    });
    expect(create).not.toHaveBeenCalled();
  });

  it('accepts a valid category relationship', async () => {
    const findOne = vi.fn(async (collection) => (collection === 'categories' ? { id: 3 } : null));
    const repo = createPayloadInquiryRepository(mockTransport({ findOne }));

    await expect(
      repo.create({ ...baseInput, categoryId: '3' }),
    ).resolves.toMatchObject({ referenceNumber: baseInput.referenceNumber });
  });

  it('rejects an invalid category relationship', async () => {
    const findOne = vi.fn(async (collection) => (collection === 'categories' ? null : { id: 1 }));
    const create = vi.fn();
    const repo = createPayloadInquiryRepository(mockTransport({ findOne, create }));

    await expect(repo.create({ ...baseInput, categoryId: '999999' })).rejects.toMatchObject({
      message: 'Invalid category.',
      field: 'category',
    });
    expect(create).not.toHaveBeenCalled();
  });

  it('surfaces unexpected transport failures', async () => {
    const repo = createPayloadInquiryRepository(
      mockTransport({
        create: vi.fn(async () => {
          throw new Error('database unavailable');
        }),
      }),
    );

    await expect(repo.create(baseInput)).rejects.toThrow('database unavailable');
  });
});
