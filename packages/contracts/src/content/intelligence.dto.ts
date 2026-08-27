import { z } from 'zod';

/** First-party intelligence event types (Phase 3.9B). No purchase events. */
export const analyticsEventTypeSchema = z.enum([
  'page_view',
  'gemstone_view',
  'collection_view',
  'journal_view',
  'search',
  'wishlist_add',
  'wishlist_remove',
  'compare_add',
  'compare_remove',
  'consultation_open',
  'consultation_submit',
  'login',
  'logout',
  'account_view',
]);

export type AnalyticsEventType = z.infer<typeof analyticsEventTypeSchema>;

export const analyticsEntityTypeSchema = z.enum([
  'page',
  'gemstone',
  'collection',
  'journal',
  'search',
  'wishlist',
  'compare',
  'consultation',
  'account',
  'session',
  'other',
]);

export type AnalyticsEntityType = z.infer<typeof analyticsEntityTypeSchema>;

export const analyticsSourceSchema = z.enum(['web', 'api', 'system']);

/** Versioned event payload envelope — extend with new `v` without schema redesign. */
export const analyticsPayloadSchema = z
  .object({
    v: z.number().int().positive().default(1),
  })
  .passthrough();

export type AnalyticsPayload = z.infer<typeof analyticsPayloadSchema>;

export const visitorSessionDtoSchema = z.object({
  id: z.string(),
  sessionId: z.string(),
  customerId: z.string().nullable().optional(),
  startedAt: z.string(),
  endedAt: z.string().nullable().optional(),
  duration: z.number().int().nonnegative().optional(),
  device: z.string().optional(),
  browser: z.string().optional(),
  operatingSystem: z.string().optional(),
  country: z.string().optional(),
  city: z.string().optional(),
  language: z.string().optional(),
  timezone: z.string().optional(),
  referrer: z.string().optional(),
  utmSource: z.string().optional(),
  utmMedium: z.string().optional(),
  utmCampaign: z.string().optional(),
  landingPage: z.string().optional(),
  exitPage: z.string().optional(),
  pageCount: z.number().int().nonnegative().optional(),
  firstVisit: z.boolean().optional(),
  lastActivity: z.string().optional(),
});

export type VisitorSessionDto = z.infer<typeof visitorSessionDtoSchema>;

export const analyticsEventDtoSchema = z.object({
  id: z.string(),
  eventType: analyticsEventTypeSchema,
  occurredAt: z.string(),
  sessionId: z.string(),
  customerId: z.string().nullable().optional(),
  entityType: analyticsEntityTypeSchema.optional(),
  entityId: z.string().optional(),
  entitySlug: z.string().optional(),
  page: z.string().optional(),
  payload: analyticsPayloadSchema.optional(),
  source: analyticsSourceSchema.optional(),
  referrer: z.string().optional(),
  utmSource: z.string().optional(),
  utmMedium: z.string().optional(),
  utmCampaign: z.string().optional(),
  device: z.string().optional(),
  browser: z.string().optional(),
});

export type AnalyticsEventDto = z.infer<typeof analyticsEventDtoSchema>;

/** Client → ingest API (untrusted). Server validates and enriches. */
export const analyticsClientEventSchema = z.object({
  eventType: analyticsEventTypeSchema,
  occurredAt: z.string().datetime().optional(),
  entityType: analyticsEntityTypeSchema.optional(),
  entityId: z.string().max(200).optional(),
  entitySlug: z.string().max(200).optional(),
  page: z.string().max(2000).optional(),
  payload: analyticsPayloadSchema.optional(),
  referrer: z.string().max(2000).optional(),
  utmSource: z.string().max(200).optional(),
  utmMedium: z.string().max(200).optional(),
  utmCampaign: z.string().max(200).optional(),
});

export type AnalyticsClientEvent = z.infer<typeof analyticsClientEventSchema>;

export const analyticsIngestBodySchema = z.object({
  events: z.array(analyticsClientEventSchema).min(1).max(20),
  language: z.string().max(40).optional(),
  timezone: z.string().max(80).optional(),
  landingPage: z.string().max(2000).optional(),
  referrer: z.string().max(2000).optional(),
  utmSource: z.string().max(200).optional(),
  utmMedium: z.string().max(200).optional(),
  utmCampaign: z.string().max(200).optional(),
});

export type AnalyticsIngestBody = z.infer<typeof analyticsIngestBodySchema>;

export const recentlyViewedItemSchema = z.object({
  entityType: z.enum(['gemstone', 'collection', 'journal']),
  entityId: z.string().optional(),
  entitySlug: z.string(),
  viewedAt: z.string(),
});

export type RecentlyViewedItem = z.infer<typeof recentlyViewedItemSchema>;

export const recentlyViewedDtoSchema = z.object({
  id: z.string(),
  sessionId: z.string().optional(),
  customerId: z.string().nullable().optional(),
  items: z.array(recentlyViewedItemSchema),
  updatedAt: z.string().optional(),
});

export type RecentlyViewedDto = z.infer<typeof recentlyViewedDtoSchema>;

export const searchHistoryEntrySchema = z.object({
  id: z.string(),
  query: z.string(),
  resultCount: z.number().int().nonnegative().optional(),
  sessionId: z.string().optional(),
  customerId: z.string().nullable().optional(),
  searchedAt: z.string(),
});

export type SearchHistoryEntry = z.infer<typeof searchHistoryEntrySchema>;

export const compareHistoryEntrySchema = z.object({
  id: z.string(),
  sessionId: z.string().optional(),
  customerId: z.string().nullable().optional(),
  gemstoneIds: z.array(z.string()),
  gemstoneSlugs: z.array(z.string()),
  action: z.enum(['add', 'remove', 'snapshot']),
  occurredAt: z.string(),
});

export type CompareHistoryEntry = z.infer<typeof compareHistoryEntrySchema>;
