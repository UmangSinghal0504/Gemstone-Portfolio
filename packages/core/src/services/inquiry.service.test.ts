import { describe, expect, it, vi } from 'vitest';

import { INQUIRY_DEFAULT_STATUS } from '../domain/inquiry';
import {
  buildInquiryReferenceNumber,
  createInquiryService,
  generateInquiryReferenceNumber,
} from './inquiry.service';
import type { InquiryRepositoryPort } from '../ports/content.ports';

function fakeInquiries(createImpl: InquiryRepositoryPort['create']): InquiryRepositoryPort {
  return { create: createImpl, listByEmail: async () => [] };
}

describe('InquiryService (core, isolated from Payload/DB/frontend)', () => {
  it('validates input, generates reference number, persists with status new', async () => {
    const create = vi.fn(async (input) => ({
      id: '1',
      referenceNumber: input.referenceNumber,
      inquiryType: input.inquiryType,
      status: input.status,
      name: input.name,
      email: input.email,
      message: input.message,
      createdAt: new Date().toISOString(),
    }));

    const service = createInquiryService({ inquiries: fakeInquiries(create) });

    const result = await service.createInquiry({
      inquiryType: 'gemstone',
      name: 'Jane Doe',
      email: 'jane@example.com',
      message: 'Interested in a ruby.',
      gemstoneId: '42',
    });

    expect(result.success).toBe(true);
    expect(result.inquiry.status).toBe('new');
    expect(result.inquiry.referenceNumber).toMatch(/^INQ-\d{4}-\d{5}$/);
    expect(create).toHaveBeenCalledWith(
      expect.objectContaining({
        inquiryType: 'gemstone',
        name: 'Jane Doe',
        email: 'jane@example.com',
        message: 'Interested in a ruby.',
        gemstoneId: '42',
        status: INQUIRY_DEFAULT_STATUS,
        referenceNumber: result.inquiry.referenceNumber,
      }),
    );
  });

  it('rejects invalid email addresses', async () => {
    const service = createInquiryService({
      inquiries: fakeInquiries(vi.fn()),
    });

    await expect(
      service.createInquiry({
        inquiryType: 'general',
        name: 'Jane Doe',
        email: 'not-an-email',
        message: 'Hello',
      }),
    ).rejects.toThrow();
  });
});

describe('inquiry reference number helpers', () => {
  it('formats sequential reference numbers', () => {
    expect(buildInquiryReferenceNumber(1, 2026)).toBe('INQ-2026-00001');
    expect(buildInquiryReferenceNumber(42, 2026)).toBe('INQ-2026-00042');
  });

  it('generates reference numbers matching INQ-YYYY-NNNNN', () => {
    expect(generateInquiryReferenceNumber(new Date('2026-06-26T12:00:00Z'))).toMatch(
      /^INQ-2026-\d{5}$/,
    );
  });
});
