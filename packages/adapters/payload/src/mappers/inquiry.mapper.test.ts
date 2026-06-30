import { describe, expect, it } from 'vitest';

import { mapInquiry } from './inquiry.mapper';

describe('mapInquiry', () => {
  it('maps Payload inquiry documents to InquiryDto', () => {
    const dto = mapInquiry({
      id: 1,
      referenceNumber: 'INQ-2026-00001',
      inquiryType: 'gemstone',
      status: 'new',
      name: 'Jane Doe',
      email: 'jane@example.com',
      phone: '+1 555 0100',
      company: 'Acme Gems',
      message: 'Interested in a ruby.',
      gemstone: { id: 42, slug: 'ruby-star' },
      collection: '9',
      category: { id: 3 },
      createdAt: '2026-06-26T12:00:00.000Z',
      updatedAt: '2026-06-26T12:00:00.000Z',
      createdBy: 'admin-id',
    });

    expect(dto).toEqual({
      id: '1',
      referenceNumber: 'INQ-2026-00001',
      inquiryType: 'gemstone',
      status: 'new',
      name: 'Jane Doe',
      email: 'jane@example.com',
      phone: '+1 555 0100',
      company: 'Acme Gems',
      message: 'Interested in a ruby.',
      gemstoneId: '42',
      collectionId: '9',
      categoryId: '3',
      createdAt: '2026-06-26T12:00:00.000Z',
    });
  });

  it('returns null when required fields are missing', () => {
    expect(mapInquiry({ id: 1, inquiryType: 'general' })).toBeNull();
  });
});
