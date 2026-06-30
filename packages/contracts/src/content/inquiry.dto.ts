import { z } from 'zod';

export const inquiryTypeSchema = z.enum(['general', 'gemstone', 'consultation', 'quote']);

export const inquiryStatusSchema = z.enum([
  'new',
  'acknowledged',
  'in_progress',
  'quoted',
  'completed',
  'closed',
]);

/** Public input for creating a customer inquiry (Phase 3.1A — no CAPTCHA/token fields yet). */
export const createInquiryInputSchema = z.object({
  inquiryType: inquiryTypeSchema,
  name: z.string().trim().min(1).max(200),
  email: z.string().trim().email().max(320),
  phone: z.string().trim().max(50).optional(),
  company: z.string().trim().max(200).optional(),
  message: z.string().trim().min(1).max(10000),
  gemstoneId: z.string().trim().min(1).optional(),
  collectionId: z.string().trim().min(1).optional(),
  categoryId: z.string().trim().min(1).optional(),
});

export const inquiryDtoSchema = z.object({
  id: z.string(),
  referenceNumber: z.string(),
  inquiryType: inquiryTypeSchema,
  status: inquiryStatusSchema,
  name: z.string(),
  email: z.string().email(),
  phone: z.string().optional(),
  company: z.string().optional(),
  message: z.string(),
  gemstoneId: z.string().optional(),
  collectionId: z.string().optional(),
  categoryId: z.string().optional(),
  createdAt: z.string(),
});

export const createInquirySuccessSchema = z.object({
  success: z.literal(true),
  inquiry: inquiryDtoSchema,
});

/** Public POST /api/inquiries response (201). Omits internal inquiry IDs. */
export const createInquiryApiResponseSchema = z.object({
  success: z.literal(true),
  referenceNumber: z.string(),
  status: inquiryStatusSchema,
});

export type CreateInquiryInput = z.infer<typeof createInquiryInputSchema>;
export type InquiryDto = z.infer<typeof inquiryDtoSchema>;
export type CreateInquirySuccess = z.infer<typeof createInquirySuccessSchema>;
export type CreateInquiryApiResponse = z.infer<typeof createInquiryApiResponseSchema>;
