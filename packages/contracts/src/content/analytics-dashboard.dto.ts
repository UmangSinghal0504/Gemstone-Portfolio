import { z } from 'zod';

export const namedCountSchema = z.object({
  key: z.string(),
  count: z.number().int().nonnegative(),
});

export type NamedCount = z.infer<typeof namedCountSchema>;

export const conversionFunnelSchema = z.object({
  landingPage: z.number().int().nonnegative(),
  gemstoneView: z.number().int().nonnegative(),
  wishlistAdd: z.number().int().nonnegative(),
  compared: z.number().int().nonnegative(),
  consultationOpen: z.number().int().nonnegative(),
  consultationSubmit: z.number().int().nonnegative(),
  rates: z.object({
    viewFromLanding: z.number().nonnegative(),
    wishlistFromView: z.number().nonnegative(),
    compareFromWishlist: z.number().nonnegative(),
    consultOpenFromCompare: z.number().nonnegative(),
    submitFromOpen: z.number().nonnegative(),
    overall: z.number().nonnegative(),
  }),
});

export type ConversionFunnel = z.infer<typeof conversionFunnelSchema>;

export const trafficDailyDtoSchema = z.object({
  id: z.string(),
  date: z.string(),
  sessions: z.number().int().nonnegative().default(0),
  pageViews: z.number().int().nonnegative().default(0),
  gemstoneViews: z.number().int().nonnegative().default(0),
  collectionViews: z.number().int().nonnegative().default(0),
  journalViews: z.number().int().nonnegative().default(0),
  searches: z.number().int().nonnegative().default(0),
  wishlistAdds: z.number().int().nonnegative().default(0),
  wishlistRemoves: z.number().int().nonnegative().default(0),
  compareAdds: z.number().int().nonnegative().default(0),
  compareRemoves: z.number().int().nonnegative().default(0),
  consultationOpens: z.number().int().nonnegative().default(0),
  consultationSubmits: z.number().int().nonnegative().default(0),
  logins: z.number().int().nonnegative().default(0),
  logouts: z.number().int().nonnegative().default(0),
  devices: z.record(z.number()).optional(),
  browsers: z.record(z.number()).optional(),
  operatingSystems: z.record(z.number()).optional(),
  countries: z.record(z.number()).optional(),
  cities: z.record(z.number()).optional(),
  languages: z.record(z.number()).optional(),
  timezones: z.record(z.number()).optional(),
  trafficSources: z.record(z.number()).optional(),
  utmCampaigns: z.record(z.number()).optional(),
});

export type TrafficDailyDto = z.infer<typeof trafficDailyDtoSchema>;

export const customerInsightRowSchema = z.object({
  customerId: z.string(),
  label: z.string(),
  metric: z.number(),
  occurredAt: z.string().optional(),
});

export type CustomerInsightRow = z.infer<typeof customerInsightRowSchema>;

export const analyticsDashboardSummarySchema = z.object({
  generatedAt: z.string(),
  live: z.object({
    visitorsOnline: z.number().int().nonnegative(),
    sessionsToday: z.number().int().nonnegative(),
    sessionsThisWeek: z.number().int().nonnegative(),
    sessionsThisMonth: z.number().int().nonnegative(),
    googleSignIns: z.number().int().nonnegative(),
    registeredCustomers: z.number().int().nonnegative(),
    returningCustomers: z.number().int().nonnegative(),
    uniqueVisitors: z.number().int().nonnegative(),
    returningVisitors: z.number().int().nonnegative(),
    averageSessionDurationSeconds: z.number().nonnegative(),
    averagePagesPerSession: z.number().nonnegative(),
  }),
  funnel: conversionFunnelSchema,
  trafficSources: z.array(namedCountSchema),
  utmCampaigns: z.array(namedCountSchema),
  referrers: z.array(namedCountSchema).default([]),
  geography: z.object({
    countries: z.array(namedCountSchema),
    cities: z.array(namedCountSchema),
    languages: z.array(namedCountSchema),
    timezones: z.array(namedCountSchema),
  }),
  devices: z.object({
    devices: z.array(namedCountSchema),
    browsers: z.array(namedCountSchema),
    operatingSystems: z.array(namedCountSchema),
  }),
  topContent: z.object({
    gemstones: z.array(namedCountSchema),
    collections: z.array(namedCountSchema),
    journal: z.array(namedCountSchema),
    wishlisted: z.array(namedCountSchema),
    compared: z.array(namedCountSchema),
    searches: z.array(namedCountSchema),
  }),
  wishlist: z.object({
    adds: z.number().int().nonnegative(),
    removes: z.number().int().nonnegative(),
  }),
  compare: z.object({
    adds: z.number().int().nonnegative(),
    removes: z.number().int().nonnegative(),
  }),
  consultations: z.object({
    opens: z.number().int().nonnegative(),
    submits: z.number().int().nonnegative(),
  }),
  customerInsights: z.object({
    recentSignIns: z.array(customerInsightRowSchema),
    mostActive: z.array(customerInsightRowSchema),
    longestSessions: z.array(customerInsightRowSchema),
    highestEngagement: z.array(customerInsightRowSchema),
  }),
  daily: z.array(
    z.object({
      date: z.string(),
      sessions: z.number().int().nonnegative(),
      pageViews: z.number().int().nonnegative(),
    }),
  ),
});

export type AnalyticsDashboardSummary = z.infer<typeof analyticsDashboardSummarySchema>;
