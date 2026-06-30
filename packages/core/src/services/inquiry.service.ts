import { randomInt } from 'node:crypto';

import {
  createInquiryInputSchema,
  createInquirySuccessSchema,
  type CreateInquiryInput,
} from '@gemstone/contracts';

import { INQUIRY_DEFAULT_STATUS } from '../domain/inquiry';
import type { InquiryRepositoryPort } from '../ports/content.ports';

export interface InquiryServiceDeps {
  inquiries: InquiryRepositoryPort;
}

/** Builds a human-readable inquiry reference number (INQ-YYYY-NNNNN). */
export function buildInquiryReferenceNumber(
  sequence: number,
  year = new Date().getFullYear(),
): string {
  return `INQ-${year}-${String(sequence).padStart(5, '0')}`;
}

/** Generates a unique reference number for a new inquiry. */
export function generateInquiryReferenceNumber(now = new Date()): string {
  const year = now.getFullYear();
  const sequence = randomInt(1, 100_000);
  return buildInquiryReferenceNumber(sequence, year);
}

export function createInquiryService({ inquiries }: InquiryServiceDeps) {
  return {
    async createInquiry(input: CreateInquiryInput | unknown) {
      const parsed = createInquiryInputSchema.parse(input);
      const referenceNumber = generateInquiryReferenceNumber();

      const inquiry = await inquiries.create({
        ...parsed,
        referenceNumber,
        status: INQUIRY_DEFAULT_STATUS,
      });

      return createInquirySuccessSchema.parse({
        success: true,
        inquiry,
      });
    },
  };
}

export type InquiryService = ReturnType<typeof createInquiryService>;
