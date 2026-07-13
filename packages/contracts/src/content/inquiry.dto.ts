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

export const consultationPurposeSchema = z.enum([
  'investment',
  'jewellery',
  'collection',
  'astrology',
  'gift',
  'other',
]);

export const preferredContactSchema = z.enum(['email', 'phone', 'whatsapp']);

export const inquirySourceSchema = z.enum([
  'consultation_page',
  'contact_page',
  'gemstone_detail',
  'collection_detail',
  'compare',
  'search',
  'homepage',
  'other',
]);

const optionalTrimmed = z.string().trim().max(200).optional();
const optionalLong = z.string().trim().max(500).optional();

/** Public input for creating a customer inquiry. */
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
  /** Consultation / luxury enquiry extensions (Phase 3.6). */
  consultationPurpose: consultationPurposeSchema.optional(),
  budget: optionalTrimmed,
  preferredDate: z
    .union([z.string().trim().regex(/^\d{4}-\d{2}-\d{2}$/), z.literal('')])
    .optional()
    .transform((value) => (value === '' || value == null ? undefined : value)),
  preferredTime: optionalTrimmed,
  preferredContact: preferredContactSchema.optional(),
  country: optionalTrimmed,
  referenceCode: optionalTrimmed,
  preferredGemstone: optionalTrimmed,
  preferredCollection: optionalTrimmed,
  whatsappPreferred: z.boolean().optional(),
  newsletterOptIn: z.boolean().optional(),
  inquirySource: inquirySourceSchema.optional(),
  sourcePath: optionalLong,
  sourceSearchQuery: optionalTrimmed,
  sourceGemstoneSlug: optionalTrimmed,
  sourceCollectionSlug: optionalTrimmed,
  utmSource: optionalTrimmed,
  utmMedium: optionalTrimmed,
  utmCampaign: optionalTrimmed,
  comparedGemstoneIds: z.array(z.string().trim().min(1)).max(4).optional(),
  comparedGemstoneSlugs: z.array(z.string().trim().min(1)).max(4).optional(),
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
  consultationPurpose: consultationPurposeSchema.optional(),
  budget: z.string().optional(),
  preferredDate: z.string().optional(),
  preferredTime: z.string().optional(),
  preferredContact: preferredContactSchema.optional(),
  country: z.string().optional(),
  referenceCode: z.string().optional(),
  preferredGemstone: z.string().optional(),
  preferredCollection: z.string().optional(),
  whatsappPreferred: z.boolean().optional(),
  newsletterOptIn: z.boolean().optional(),
  inquirySource: inquirySourceSchema.optional(),
  sourcePath: z.string().optional(),
  sourceSearchQuery: z.string().optional(),
  sourceGemstoneSlug: z.string().optional(),
  sourceCollectionSlug: z.string().optional(),
  utmSource: z.string().optional(),
  utmMedium: z.string().optional(),
  utmCampaign: z.string().optional(),
  comparedGemstoneIds: z.array(z.string()).optional(),
  comparedGemstoneSlugs: z.array(z.string()).optional(),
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

export type ConsultationPurpose = z.infer<typeof consultationPurposeSchema>;
export type PreferredContact = z.infer<typeof preferredContactSchema>;
export type InquirySource = z.infer<typeof inquirySourceSchema>;
export type CreateInquiryInput = z.infer<typeof createInquiryInputSchema>;
export type InquiryDto = z.infer<typeof inquiryDtoSchema>;
export type CreateInquirySuccess = z.infer<typeof createInquirySuccessSchema>;
export type CreateInquiryApiResponse = z.infer<typeof createInquiryApiResponseSchema>;
