import type {
  AnalyticsDashboardSummary,
  AnalyticsEventDto,
  CompareHistoryEntry,
  ConversionFunnel,
  NamedCount,
  RecentlyViewedDto,
  RecentlyViewedItem,
  SearchHistoryEntry,
  TrafficDailyDto,
} from '@gemstone/contracts';

import type {
  AnalyticsEventRepositoryPort,
  AnalyticsInsightRepositoryPort,
  CompareHistoryRepositoryPort,
  CreateAnalyticsEventInput,
  DateRange,
  DomainEventMap,
  EventBusPort,
  RecentlyViewedRepositoryPort,
  SearchHistoryRepositoryPort,
  TrafficDailyRepositoryPort,
} from '../ports/intelligence.ports';

export interface AnalyticsServiceDeps {
  events: AnalyticsEventRepositoryPort;
  recentlyViewed: RecentlyViewedRepositoryPort;
  searchHistory: SearchHistoryRepositoryPort;
  compareHistory: CompareHistoryRepositoryPort;
  insights: AnalyticsInsightRepositoryPort;
  trafficDaily: TrafficDailyRepositoryPort;
}

function utcDay(iso = new Date().toISOString()): string {
  return iso.slice(0, 10);
}

function startOfUtcDay(daysAgo = 0): string {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() - daysAgo);
  return date.toISOString();
}

function endOfUtcDay(): string {
  return new Date().toISOString();
}

function monthRange(): DateRange {
  const now = new Date();
  const from = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1)).toISOString();
  return { from, to: endOfUtcDay() };
}

function weekRange(): DateRange {
  return { from: startOfUtcDay(6), to: endOfUtcDay() };
}

function todayRange(): DateRange {
  return { from: startOfUtcDay(0), to: endOfUtcDay() };
}

function rate(numerator: number, denominator: number): number {
  if (denominator <= 0) return 0;
  return Math.round((numerator / denominator) * 1000) / 10;
}

function mergeNamedMaps(rows: TrafficDailyDto[], field: keyof TrafficDailyDto, limit = 12): NamedCount[] {
  const map = new Map<string, number>();
  for (const row of rows) {
    const record = row[field];
    if (!record || typeof record !== 'object') continue;
    for (const [key, count] of Object.entries(record as Record<string, number>)) {
      map.set(key, (map.get(key) ?? 0) + (typeof count === 'number' ? count : 0));
    }
  }
  return [...map.entries()]
    .map(([key, count]) => ({ key, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

function buildFunnel(counts: {
  landingPage: number;
  gemstoneView: number;
  wishlistAdd: number;
  compared: number;
  consultationOpen: number;
  consultationSubmit: number;
}): ConversionFunnel {
  return {
    ...counts,
    rates: {
      viewFromLanding: rate(counts.gemstoneView, counts.landingPage),
      wishlistFromView: rate(counts.wishlistAdd, counts.gemstoneView),
      compareFromWishlist: rate(counts.compared, counts.wishlistAdd),
      consultOpenFromCompare: rate(counts.consultationOpen, counts.compared),
      submitFromOpen: rate(counts.consultationSubmit, counts.consultationOpen),
      overall: rate(counts.consultationSubmit, counts.landingPage),
    },
  };
}

/**
 * First-party analytics persistence, rollups, and admin BI aggregates (3.9B/C).
 * Storefront React must never call dashboard methods — admin/CMS only.
 */
export function createAnalyticsService({
  events,
  recentlyViewed,
  searchHistory,
  compareHistory,
  insights,
  trafficDaily,
}: AnalyticsServiceDeps) {
  const service = {
    recordEvent(input: CreateAnalyticsEventInput): Promise<AnalyticsEventDto> {
      return events.create({
        ...input,
        occurredAt: input.occurredAt ?? new Date().toISOString(),
        source: input.source ?? 'web',
        payload: input.payload ?? { v: 1 },
      });
    },

    recordEvents(inputs: CreateAnalyticsEventInput[]): Promise<AnalyticsEventDto[]> {
      const stamped = inputs.map((input) => ({
        ...input,
        occurredAt: input.occurredAt ?? new Date().toISOString(),
        source: input.source ?? 'web',
        payload: input.payload ?? { v: 1 },
      }));
      return events.createMany(stamped);
    },

    recordView(input: {
      sessionId?: string;
      customerId?: string | null;
      item: RecentlyViewedItem;
    }): Promise<RecentlyViewedDto> {
      return recentlyViewed.recordView({ ...input, limit: 24 });
    },

    recordSearch(input: Omit<SearchHistoryEntry, 'id'>): Promise<SearchHistoryEntry> {
      return searchHistory.record(input);
    },

    recordCompare(input: Omit<CompareHistoryEntry, 'id'>): Promise<CompareHistoryEntry> {
      return compareHistory.record(input);
    },

    async getVisitorsToday() {
      return insights.countSessions(todayRange());
    },

    /** Alias — last 7 UTC days inclusive. */
    async getVisitorsLast7Days() {
      return insights.countSessions(weekRange());
    },

    async getVisitorsThisWeek() {
      return insights.countSessions(weekRange());
    },

    /** Alias — month-to-date (same window as dashboard month metrics). */
    async getVisitorsLast30Days() {
      return insights.countSessions({ from: startOfUtcDay(29), to: endOfUtcDay() });
    },

    async getVisitorsThisMonth() {
      return insights.countSessions(monthRange());
    },

    async getSessionsToday() {
      return insights.countSessions(todayRange());
    },

    async getReturningVisitors() {
      return insights.countReturningSessions(monthRange());
    },

    async getUniqueVisitors() {
      return insights.countUniqueSessionIds(monthRange());
    },

    async getTopGemstones(limit = 10) {
      return insights.topByEvent(monthRange(), 'gemstone_view', limit);
    },

    async getTopCollections(limit = 10) {
      return insights.topByEvent(monthRange(), 'collection_view', limit);
    },

    async getTopJournalArticles(limit = 10) {
      return insights.topByEvent(monthRange(), 'journal_view', limit);
    },

    async getTopSearches(limit = 10) {
      return insights.topSearches(monthRange(), limit);
    },

    async getMostWishlisted(limit = 10) {
      return insights.topByEvent(monthRange(), 'wishlist_add', limit);
    },

    async getMostCompared(limit = 10) {
      return insights.topByEvent(monthRange(), 'compare_add', limit);
    },

    async getWishlistStatistics() {
      const range = monthRange();
      const [adds, removes] = await Promise.all([
        insights.countEvents(range, 'wishlist_add'),
        insights.countEvents(range, 'wishlist_remove'),
      ]);
      return { adds, removes };
    },

    async getCompareStatistics() {
      const range = monthRange();
      const [adds, removes] = await Promise.all([
        insights.countEvents(range, 'compare_add'),
        insights.countEvents(range, 'compare_remove'),
      ]);
      return { adds, removes };
    },

    async getConsultationStatistics() {
      const range = monthRange();
      const [opens, submits] = await Promise.all([
        insights.countEvents(range, 'consultation_open'),
        insights.countEvents(range, 'consultation_submit'),
      ]);
      return { opens, submits };
    },

    /** Alias for consultation open/submit counts. */
    async getConsultationMetrics() {
      return service.getConsultationStatistics();
    },

    async getTrafficSources(limit = 12) {
      const daily = await trafficDaily.getRange(utcDay(startOfUtcDay(29)), utcDay());
      if (daily.length > 0) return mergeNamedMaps(daily, 'trafficSources', limit);
      return insights.classifyTrafficSources(monthRange(), limit);
    },

    async getCountryDistribution(limit = 12) {
      const daily = await trafficDaily.getRange(utcDay(startOfUtcDay(29)), utcDay());
      if (daily.length > 0) return mergeNamedMaps(daily, 'countries', limit);
      return insights.distribution(monthRange(), 'country', limit);
    },

    async getCityDistribution(limit = 12) {
      const daily = await trafficDaily.getRange(utcDay(startOfUtcDay(29)), utcDay());
      if (daily.length > 0) return mergeNamedMaps(daily, 'cities', limit);
      return insights.distribution(monthRange(), 'city', limit);
    },

    async getBrowserDistribution(limit = 12) {
      const daily = await trafficDaily.getRange(utcDay(startOfUtcDay(29)), utcDay());
      if (daily.length > 0) return mergeNamedMaps(daily, 'browsers', limit);
      return insights.distribution(monthRange(), 'browser', limit);
    },

    async getOperatingSystemDistribution(limit = 12) {
      const daily = await trafficDaily.getRange(utcDay(startOfUtcDay(29)), utcDay());
      if (daily.length > 0) return mergeNamedMaps(daily, 'operatingSystems', limit);
      return insights.distribution(monthRange(), 'operatingSystem', limit);
    },

    async getLanguageDistribution(limit = 12) {
      const daily = await trafficDaily.getRange(utcDay(startOfUtcDay(29)), utcDay());
      if (daily.length > 0) return mergeNamedMaps(daily, 'languages', limit);
      return insights.distribution(monthRange(), 'language', limit);
    },

    async getReferrerDistribution(limit = 12) {
      return insights.distribution(monthRange(), 'referrer', limit);
    },

    async getDeviceDistribution(limit = 12) {
      const daily = await trafficDaily.getRange(utcDay(startOfUtcDay(29)), utcDay());
      if (daily.length > 0) return mergeNamedMaps(daily, 'devices', limit);
      return insights.distribution(monthRange(), 'device', limit);
    },

    async getAverageSessionDuration() {
      return insights.averageSessionDurationSeconds(monthRange());
    },

    async getAveragePagesPerSession() {
      return insights.averagePagesPerSession(monthRange());
    },

    async getConversionFunnel(): Promise<ConversionFunnel> {
      const range = monthRange();
      const daily = await trafficDaily.getRange(utcDay(range.from), utcDay(range.to));
      if (daily.length > 0) {
        const sums = daily.reduce(
          (acc, row) => ({
            landingPage: acc.landingPage + row.pageViews,
            gemstoneView: acc.gemstoneView + row.gemstoneViews,
            wishlistAdd: acc.wishlistAdd + row.wishlistAdds,
            compared: acc.compared + row.compareAdds,
            consultationOpen: acc.consultationOpen + row.consultationOpens,
            consultationSubmit: acc.consultationSubmit + row.consultationSubmits,
          }),
          {
            landingPage: 0,
            gemstoneView: 0,
            wishlistAdd: 0,
            compared: 0,
            consultationOpen: 0,
            consultationSubmit: 0,
          },
        );
        return buildFunnel(sums);
      }

      const [landingPage, gemstoneView, wishlistAdd, compared, consultationOpen, consultationSubmit] =
        await Promise.all([
          insights.countEvents(range, 'page_view'),
          insights.countEvents(range, 'gemstone_view'),
          insights.countEvents(range, 'wishlist_add'),
          insights.countEvents(range, 'compare_add'),
          insights.countEvents(range, 'consultation_open'),
          insights.countEvents(range, 'consultation_submit'),
        ]);
      return buildFunnel({
        landingPage,
        gemstoneView,
        wishlistAdd,
        compared,
        consultationOpen,
        consultationSubmit,
      });
    },

    /** Rebuild one UTC day into TrafficDaily (future cron / manual refresh). */
    rebuildDailyRollup(date: string) {
      return trafficDaily.rebuildDay(date);
    },

    async getDashboardSummary(): Promise<AnalyticsDashboardSummary> {
      const range = monthRange();
      const onlineSince = new Date(Date.now() - 5 * 60 * 1000).toISOString();
      const dailyFrom = utcDay(startOfUtcDay(29));
      const dailyTo = utcDay();

      const [
        visitorsOnline,
        sessionsToday,
        sessionsThisWeek,
        sessionsThisMonth,
        googleSignIns,
        registeredCustomers,
        returningCustomers,
        uniqueVisitors,
        returningVisitors,
        averageSessionDurationSeconds,
        averagePagesPerSession,
        funnel,
        trafficSources,
        utmCampaigns,
        referrers,
        countries,
        cities,
        languages,
        timezones,
        devices,
        browsers,
        operatingSystems,
        gemstones,
        collections,
        journal,
        wishlisted,
        compared,
        searches,
        wishlist,
        compare,
        consultations,
        recentSignIns,
        mostActive,
        longestSessions,
        highestEngagement,
        daily,
      ] = await Promise.all([
        insights.countActiveSessions(onlineSince),
        service.getSessionsToday(),
        service.getVisitorsLast7Days(),
        service.getVisitorsThisMonth(),
        insights.countEvents(range, 'login'),
        insights.countCustomers(),
        insights.countReturningCustomers(),
        insights.countUniqueSessionIds(range),
        insights.countReturningSessions(range),
        insights.averageSessionDurationSeconds(range),
        insights.averagePagesPerSession(range),
        service.getConversionFunnel(),
        service.getTrafficSources(12),
        insights.distribution(range, 'utmCampaign', 12),
        service.getReferrerDistribution(12),
        service.getCountryDistribution(12),
        service.getCityDistribution(12),
        service.getLanguageDistribution(12),
        insights.distribution(range, 'timezone', 12),
        service.getDeviceDistribution(8),
        service.getBrowserDistribution(8),
        service.getOperatingSystemDistribution(8),
        service.getTopGemstones(10),
        service.getTopCollections(10),
        service.getTopJournalArticles(10),
        service.getMostWishlisted(10),
        service.getMostCompared(10),
        service.getTopSearches(10),
        service.getWishlistStatistics(),
        service.getCompareStatistics(),
        service.getConsultationMetrics(),
        insights.recentSignIns(8),
        insights.mostActiveCustomers(range, 8),
        insights.longestSessions(range, 8),
        insights.highestEngagement(range, 8),
        trafficDaily.getRange(dailyFrom, dailyTo),
      ]);

      return {
        generatedAt: new Date().toISOString(),
        live: {
          visitorsOnline,
          sessionsToday,
          sessionsThisWeek,
          sessionsThisMonth,
          googleSignIns,
          registeredCustomers,
          returningCustomers,
          uniqueVisitors,
          returningVisitors,
          averageSessionDurationSeconds,
          averagePagesPerSession,
        },
        funnel,
        trafficSources,
        utmCampaigns,
        referrers,
        geography: { countries, cities, languages, timezones },
        devices: { devices, browsers, operatingSystems },
        topContent: {
          gemstones,
          collections,
          journal,
          wishlisted,
          compared,
          searches,
        },
        wishlist,
        compare,
        consultations,
        customerInsights: {
          recentSignIns,
          mostActive,
          longestSessions,
          highestEngagement,
        },
        daily: daily.map((row) => ({
          date: row.date,
          sessions: row.sessions,
          pageViews: row.pageViews,
        })),
      };
    },
  };

  return service;
}

export type AnalyticsService = ReturnType<typeof createAnalyticsService>;

/** Wire EventBus → AnalyticsService (composition root). */
export function registerAnalyticsEventHandlers(
  bus: EventBusPort,
  analytics: AnalyticsService,
  trafficDaily: TrafficDailyRepositoryPort,
): void {
  bus.subscribe('analytics.track', async (payload: DomainEventMap['analytics.track']) => {
    const occurredAt = payload.occurredAt ?? new Date().toISOString();
    await analytics.recordEvent({
      eventType: payload.eventType,
      occurredAt,
      sessionId: payload.sessionId,
      customerId: payload.customerId ?? null,
      entityType: payload.entityType,
      entityId: payload.entityId,
      entitySlug: payload.entitySlug,
      page: payload.page,
      payload: payload.payload ? { v: 1, ...payload.payload } : { v: 1 },
      source: payload.source ?? 'web',
      referrer: payload.referrer,
      utmSource: payload.utmSource,
      utmMedium: payload.utmMedium,
      utmCampaign: payload.utmCampaign,
      device: payload.device,
      browser: payload.browser,
    });

    try {
      await trafficDaily.increment({
        date: utcDay(occurredAt),
        eventType: payload.eventType,
        device: payload.device,
        browser: payload.browser,
        referrer: payload.referrer,
        utmSource: payload.utmSource,
        utmCampaign: payload.utmCampaign,
        newSession: payload.newSession === true,
      });
    } catch (error) {
      console.error('[analytics] traffic-daily increment failed', error);
    }
  });

  bus.subscribe('intelligence.viewed', async (payload) => {
    await analytics.recordView({
      sessionId: payload.sessionId,
      customerId: payload.customerId,
      item: payload.item,
    });
  });

  bus.subscribe('intelligence.search', async (payload) => {
    await analytics.recordSearch({
      query: payload.query,
      resultCount: payload.resultCount,
      sessionId: payload.sessionId,
      customerId: payload.customerId ?? null,
      searchedAt: payload.searchedAt ?? new Date().toISOString(),
    });
  });

  bus.subscribe('intelligence.compare', async (payload) => {
    await analytics.recordCompare({
      sessionId: payload.sessionId,
      customerId: payload.customerId ?? null,
      gemstoneIds: payload.gemstoneIds,
      gemstoneSlugs: payload.gemstoneSlugs,
      action: payload.action,
      occurredAt: payload.occurredAt ?? new Date().toISOString(),
    });
  });
}
