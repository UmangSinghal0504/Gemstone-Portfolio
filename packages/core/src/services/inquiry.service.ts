import { randomInt } from 'node:crypto';

import {
  createInquiryInputSchema,
  createInquirySuccessSchema,
  type CreateInquiryInput,
} from '@gemstone/contracts';

import {
  buildInquiryAdminNotificationEmail,
  buildInquiryCustomerConfirmationEmail,
} from '../email/inquiry-email-templates';
import { INQUIRY_DEFAULT_STATUS } from '../domain/inquiry';
import type { InquiryRepositoryPort } from '../ports/content.ports';
import type { EmailPort } from '../ports/email.port';

export interface InquiryServiceDeps {
  inquiries: InquiryRepositoryPort;
  /** Optional — noop until a provider adapter is wired. */
  email?: EmailPort;
  /** Admin inbox for inquiry notifications (env-driven at composition root). */
  notifyEmail?: string;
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

async function dispatchPreparedEmails(
  email: EmailPort | undefined,
  messages: ReturnType<typeof buildInquiryAdminNotificationEmail>[],
): Promise<void> {
  if (!email) return;
  for (const message of messages) {
    try {
      await email.send(message);
    } catch {
      // Delivery failures must not block inquiry persistence.
    }
  }
}

export function createInquiryService({ inquiries, email, notifyEmail }: InquiryServiceDeps) {
  return {
    async createInquiry(input: CreateInquiryInput | unknown) {
      const parsed = createInquiryInputSchema.parse(input);
      const referenceNumber = generateInquiryReferenceNumber();

      const inquiry = await inquiries.create({
        ...parsed,
        referenceNumber,
        status: INQUIRY_DEFAULT_STATUS,
      });

      const messages = [buildInquiryCustomerConfirmationEmail(inquiry)];
      if (notifyEmail) {
        messages.unshift(buildInquiryAdminNotificationEmail(inquiry, notifyEmail));
      }
      await dispatchPreparedEmails(email, messages);

      return createInquirySuccessSchema.parse({
        success: true,
        inquiry,
      });
    },
  };
}

export type InquiryService = ReturnType<typeof createInquiryService>;
