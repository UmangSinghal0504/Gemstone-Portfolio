import { describe, it, expect } from 'vitest';

import {
  createInquiryInputSchema,
  createInquirySuccessSchema,
  inquiryDtoSchema,
} from './inquiry.dto';

describe('inquiry DTO schemas (contract validation)', () => {
  it('accepts valid create inquiry input', () => {
    const result = createInquiryInputSchema.safeParse({
      inquiryType: 'gemstone',
      name: 'Jane Doe',
      email: 'jane@example.com',
      message: 'Interested in a ruby.',
      gemstoneId: '42',
    });

    expect(result.success).toBe(true);
  });

  it('rejects invalid inquiry type', () => {
    const result = createInquiryInputSchema.safeParse({
      inquiryType: 'wholesale',
      name: 'Jane Doe',
      email: 'jane@example.com',
      message: 'Hello',
    });

    expect(result.success).toBe(false);
  });

  it('accepts a valid inquiry DTO', () => {
    const result = inquiryDtoSchema.safeParse({
      id: '1',
      referenceNumber: 'INQ-2026-00001',
      inquiryType: 'general',
      status: 'new',
      name: 'Jane Doe',
      email: 'jane@example.com',
      message: 'Hello',
      createdAt: new Date().toISOString(),
    });

    expect(result.success).toBe(true);
  });

  it('accepts a valid create inquiry success response', () => {
    const result = createInquirySuccessSchema.safeParse({
      success: true,
      inquiry: {
        id: '1',
        referenceNumber: 'INQ-2026-00001',
        inquiryType: 'general',
        status: 'new',
        name: 'Jane Doe',
        email: 'jane@example.com',
        message: 'Hello',
        createdAt: new Date().toISOString(),
      },
    });

    expect(result.success).toBe(true);
  });
});
