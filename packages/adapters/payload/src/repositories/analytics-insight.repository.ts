import type {
  AnalyticsEventType,
  CustomerInsightRow,
  NamedCount,
  TrafficDailyDto,
} from '@gemstone/contracts';
import type {
  AnalyticsInsightRepositoryPort,
  DateRange,
  TrafficDailyIncrementInput,
  TrafficDailyRepositoryPort,
} from '@gemstone/core';
import type { Where } from 'payload';

import { getPayloadClient } from '../transport/payload-client';

const VISITOR_SESSIONS = 'visitor-sessions' as never;
const ANALYTICS_EVENTS = 'analytics-events' as never;
const SEARCH_HISTORY = 'search-history' as never;
const TRAFFIC_DAILY = 'traffic-daily' as never;
const CUSTOMERS = 'customers' as never;

const SAMPLE_LIMIT = 2500;

function asNumber(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback;
}

function asString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value : undefined;
}

function toNamedCounts(map: Map<string, number>, limit = 12): NamedCount[] {
  return [...map.entries()]
    .map(([key, count]) => ({ key, count }))
    .sort((a, b) => b.count - a.count)
    .slice(0, limit);
}

function bump(map: Record<string, number>, key: string | undefined, amount = 1): Record<string, number> {
  if (!key) return map;
  const next = { ...map };
  next[key] = (next[key] ?? 0) + amount;
  return next;
}

function classifySource(utmSource?: string, referrer?: string): string {
  const source = (utmSource ?? '').toLowerCase();
  const ref = (referrer ?? '').toLowerCase();
  if (source.includes('google') || ref.includes('google.')) return 'Google';
  if (source.includes('instagram') || ref.includes('instagram')) return 'Instagram';
  if (source.includes('facebook') || ref.includes('facebook') || ref.includes('fb.')) return 'Facebook';
  if (source.includes('linkedin') || ref.includes('linkedin')) return 'LinkedIn';
  if (source.trim()) return source;
  if (!ref) return 'Direct';
  return 'Referral';
}

function mapTrafficDaily(doc: Record<string, unknown>): TrafficDailyDto {
  return {
    id: String(doc.id),
    date: asString(doc.date) ?? '',
    sessions: asNumber(doc.sessions),
    pageViews: asNumber(doc.pageViews),
    gemstoneViews: asNumber(doc.gemstoneViews),
    collectionViews: asNumber(doc.collectionViews),
    journalViews: asNumber(doc.journalViews),
    searches: asNumber(doc.searches),
    wishlistAdds: asNumber(doc.wishlistAdds),
    wishlistRemoves: asNumber(doc.wishlistRemoves),
    compareAdds: asNumber(doc.compareAdds),
    compareRemoves: asNumber(doc.compareRemoves),
    consultationOpens: asNumber(doc.consultationOpens),
    consultationSubmits: asNumber(doc.consultationSubmits),
    logins: asNumber(doc.logins),
    logouts: asNumber(doc.logouts),
    devices: (doc.devices as Record<string, number>) ?? {},
    browsers: (doc.browsers as Record<string, number>) ?? {},
    operatingSystems: (doc.operatingSystems as Record<string, number>) ?? {},
    countries: (doc.countries as Record<string, number>) ?? {},
    cities: (doc.cities as Record<string, number>) ?? {},
    languages: (doc.languages as Record<string, number>) ?? {},
    timezones: (doc.timezones as Record<string, number>) ?? {},
    trafficSources: (doc.trafficSources as Record<string, number>) ?? {},
    utmCampaigns: (doc.utmCampaigns as Record<string, number>) ?? {},
  };
}

function eventCounterField(eventType: AnalyticsEventType): keyof TrafficDailyDto | null {
  switch (eventType) {
    case 'page_view':
      return 'pageViews';
    case 'gemstone_view':
      return 'gemstoneViews';
    case 'collection_view':
      return 'collectionViews';
    case 'journal_view':
      return 'journalViews';
    case 'search':
      return 'searches';
    case 'wishlist_add':
      return 'wishlistAdds';
    case 'wishlist_remove':
      return 'wishlistRemoves';
    case 'compare_add':
      return 'compareAdds';
    case 'compare_remove':
      return 'compareRemoves';
    case 'consultation_open':
      return 'consultationOpens';
    case 'consultation_submit':
      return 'consultationSubmits';
    case 'login':
      return 'logins';
    case 'logout':
      return 'logouts';
    default:
      return null;
  }
}

export function createPayloadTrafficDailyRepository(): TrafficDailyRepositoryPort {
  return {
    async getRange(fromDate, toDate) {
      const payload = await getPayloadClient();
      const result = await payload.find({
        collection: TRAFFIC_DAILY,
        where: {
          and: [{ date: { greater_than_equal: fromDate } }, { date: { less_than_equal: toDate } }],
        },
        sort: 'date',
        limit: 400,
        depth: 0,
        overrideAccess: true,
      });
      return result.docs.map((doc: unknown) => mapTrafficDaily(doc as Record<string, unknown>));
    },

    async increment(input: TrafficDailyIncrementInput) {
      const payload = await getPayloadClient();
      const existing = await payload.find({
        collection: TRAFFIC_DAILY,
        where: { date: { equals: input.date } },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      });
      const doc = existing.docs[0] as Record<string, unknown> | undefined;
      const current = doc
        ? mapTrafficDaily(doc)
        : ({
            id: '',
            date: input.date,
            sessions: 0,
            pageViews: 0,
            gemstoneViews: 0,
            collectionViews: 0,
            journalViews: 0,
            searches: 0,
            wishlistAdds: 0,
            wishlistRemoves: 0,
            compareAdds: 0,
            compareRemoves: 0,
            consultationOpens: 0,
            consultationSubmits: 0,
            logins: 0,
            logouts: 0,
            devices: {},
            browsers: {},
            operatingSystems: {},
            countries: {},
            cities: {},
            languages: {},
            timezones: {},
            trafficSources: {},
            utmCampaigns: {},
          } satisfies TrafficDailyDto);

      const field = eventCounterField(input.eventType);
      const data: Record<string, unknown> = {
        date: input.date,
        sessions: current.sessions + (input.newSession ? 1 : 0),
        pageViews: current.pageViews,
        gemstoneViews: current.gemstoneViews,
        collectionViews: current.collectionViews,
        journalViews: current.journalViews,
        searches: current.searches,
        wishlistAdds: current.wishlistAdds,
        wishlistRemoves: current.wishlistRemoves,
        compareAdds: current.compareAdds,
        compareRemoves: current.compareRemoves,
        consultationOpens: current.consultationOpens,
        consultationSubmits: current.consultationSubmits,
        logins: current.logins,
        logouts: current.logouts,
        devices: bump(current.devices ?? {}, input.device),
        browsers: bump(current.browsers ?? {}, input.browser),
        operatingSystems: bump(current.operatingSystems ?? {}, input.operatingSystem),
        countries: bump(current.countries ?? {}, input.country),
        cities: bump(current.cities ?? {}, input.city),
        languages: bump(current.languages ?? {}, input.language),
        timezones: bump(current.timezones ?? {}, input.timezone),
        trafficSources: bump(
          current.trafficSources ?? {},
          classifySource(input.utmSource, input.referrer),
        ),
        utmCampaigns: bump(current.utmCampaigns ?? {}, input.utmCampaign),
      };
      if (field && field !== 'id' && field !== 'date') {
        data[field] = asNumber(current[field]) + 1;
      }

      if (doc) {
        await payload.update({
          collection: TRAFFIC_DAILY,
          id: doc.id as string,
          data,
          overrideAccess: true,
        });
        return;
      }

      await payload.create({
        collection: TRAFFIC_DAILY,
        data,
        overrideAccess: true,
      });
    },

    async rebuildDay(date) {
      const insights = createPayloadAnalyticsInsightRepository();
      const from = `${date}T00:00:00.000Z`;
      const to = `${date}T23:59:59.999Z`;
      const range = { from, to };
      const [
        sessions,
        pageViews,
        gemstoneViews,
        collectionViews,
        journalViews,
        searches,
        wishlistAdds,
        wishlistRemoves,
        compareAdds,
        compareRemoves,
        consultationOpens,
        consultationSubmits,
        logins,
        logouts,
        devices,
        browsers,
        operatingSystems,
        countries,
        cities,
        languages,
        timezones,
        trafficSources,
        utmCampaigns,
      ] = await Promise.all([
        insights.countSessions(range),
        insights.countEvents(range, 'page_view'),
        insights.countEvents(range, 'gemstone_view'),
        insights.countEvents(range, 'collection_view'),
        insights.countEvents(range, 'journal_view'),
        insights.countEvents(range, 'search'),
        insights.countEvents(range, 'wishlist_add'),
        insights.countEvents(range, 'wishlist_remove'),
        insights.countEvents(range, 'compare_add'),
        insights.countEvents(range, 'compare_remove'),
        insights.countEvents(range, 'consultation_open'),
        insights.countEvents(range, 'consultation_submit'),
        insights.countEvents(range, 'login'),
        insights.countEvents(range, 'logout'),
        insights.distribution(range, 'device', 20),
        insights.distribution(range, 'browser', 20),
        insights.distribution(range, 'operatingSystem', 20),
        insights.distribution(range, 'country', 40),
        insights.distribution(range, 'city', 40),
        insights.distribution(range, 'language', 20),
        insights.distribution(range, 'timezone', 20),
        insights.classifyTrafficSources(range, 20),
        insights.distribution(range, 'utmCampaign', 20),
      ]);

      const toMap = (rows: NamedCount[]) =>
        Object.fromEntries(rows.map((row) => [row.key, row.count]));

      const payload = await getPayloadClient();
      const existing = await payload.find({
        collection: TRAFFIC_DAILY,
        where: { date: { equals: date } },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      });
      const data = {
        date,
        sessions,
        pageViews,
        gemstoneViews,
        collectionViews,
        journalViews,
        searches,
        wishlistAdds,
        wishlistRemoves,
        compareAdds,
        compareRemoves,
        consultationOpens,
        consultationSubmits,
        logins,
        logouts,
        devices: toMap(devices),
        browsers: toMap(browsers),
        operatingSystems: toMap(operatingSystems),
        countries: toMap(countries),
        cities: toMap(cities),
        languages: toMap(languages),
        timezones: toMap(timezones),
        trafficSources: toMap(trafficSources),
        utmCampaigns: toMap(utmCampaigns),
      };

      if (existing.docs[0]) {
        const updated = await payload.update({
          collection: TRAFFIC_DAILY,
          id: existing.docs[0].id,
          data,
          overrideAccess: true,
        });
        return mapTrafficDaily(updated as unknown as Record<string, unknown>);
      }
      const created = await payload.create({
        collection: TRAFFIC_DAILY,
        data,
        overrideAccess: true,
      });
      return mapTrafficDaily(created as unknown as Record<string, unknown>);
    },
  };
}

export function createPayloadAnalyticsInsightRepository(): AnalyticsInsightRepositoryPort {
  async function fetchSessions(range: DateRange, limit = SAMPLE_LIMIT) {
    const payload = await getPayloadClient();
    const result = await payload.find({
      collection: VISITOR_SESSIONS,
      where: {
        and: [
          { startedAt: { greater_than_equal: range.from } },
          { startedAt: { less_than_equal: range.to } },
        ],
      },
      limit,
      depth: 0,
      overrideAccess: true,
    });
    return result.docs as unknown as Record<string, unknown>[];
  }

  async function fetchEvents(range: DateRange, eventType?: AnalyticsEventType, limit = SAMPLE_LIMIT) {
    const payload = await getPayloadClient();
    const and: Where[] = [
      { occurredAt: { greater_than_equal: range.from } },
      { occurredAt: { less_than_equal: range.to } },
    ];
    if (eventType) and.push({ eventType: { equals: eventType } });
    const result = await payload.find({
      collection: ANALYTICS_EVENTS,
      where: { and },
      limit,
      depth: 0,
      overrideAccess: true,
      sort: '-occurredAt',
    });
    return result.docs as unknown as Record<string, unknown>[];
  }

  return {
    async countSessions(range) {
      const payload = await getPayloadClient();
      const result = await payload.count({
        collection: VISITOR_SESSIONS,
        where: {
          and: [
            { startedAt: { greater_than_equal: range.from } },
            { startedAt: { less_than_equal: range.to } },
          ],
        },
        overrideAccess: true,
      });
      return result.totalDocs;
    },

    async countReturningSessions(range) {
      const payload = await getPayloadClient();
      const result = await payload.count({
        collection: VISITOR_SESSIONS,
        where: {
          and: [
            { startedAt: { greater_than_equal: range.from } },
            { startedAt: { less_than_equal: range.to } },
            { firstVisit: { equals: false } },
          ],
        },
        overrideAccess: true,
      });
      return result.totalDocs;
    },

    async countActiveSessions(sinceIso) {
      const payload = await getPayloadClient();
      const result = await payload.count({
        collection: VISITOR_SESSIONS,
        where: { lastActivity: { greater_than_equal: sinceIso } },
        overrideAccess: true,
      });
      return result.totalDocs;
    },

    async countUniqueSessionIds(range) {
      const docs = await fetchSessions(range);
      return new Set(docs.map((doc) => asString(doc.sessionId)).filter(Boolean)).size;
    },

    async countEvents(range, eventType) {
      const payload = await getPayloadClient();
      const and: Where[] = [
        { occurredAt: { greater_than_equal: range.from } },
        { occurredAt: { less_than_equal: range.to } },
      ];
      if (eventType) and.push({ eventType: { equals: eventType } });
      const result = await payload.count({
        collection: ANALYTICS_EVENTS,
        where: { and },
        overrideAccess: true,
      });
      return result.totalDocs;
    },

    async topByEvent(range, eventType, limit = 10) {
      const docs = await fetchEvents(range, eventType);
      const map = new Map<string, number>();
      for (const doc of docs) {
        const key = asString(doc.entitySlug) ?? asString(doc.entityId);
        if (!key) continue;
        map.set(key, (map.get(key) ?? 0) + 1);
      }
      return toNamedCounts(map, limit);
    },

    async topSearches(range, limit = 10) {
      const payload = await getPayloadClient();
      const result = await payload.find({
        collection: SEARCH_HISTORY,
        where: {
          and: [
            { searchedAt: { greater_than_equal: range.from } },
            { searchedAt: { less_than_equal: range.to } },
          ],
        },
        limit: SAMPLE_LIMIT,
        depth: 0,
        overrideAccess: true,
      });
      const map = new Map<string, number>();
      for (const doc of result.docs as unknown as Record<string, unknown>[]) {
        const query = asString(doc.query)?.toLowerCase();
        if (!query) continue;
        map.set(query, (map.get(query) ?? 0) + 1);
      }
      return toNamedCounts(map, limit);
    },

    async distribution(range, field, limit = 12) {
      const docs = await fetchSessions(range);
      const map = new Map<string, number>();
      for (const doc of docs) {
        const key = asString(doc[field]);
        if (!key) continue;
        map.set(key, (map.get(key) ?? 0) + 1);
      }
      return toNamedCounts(map, limit);
    },

    async averageSessionDurationSeconds(range) {
      const docs = await fetchSessions(range);
      const durations = docs
        .map((doc) => asNumber(doc.duration, Number.NaN))
        .filter((value) => Number.isFinite(value) && value >= 0);
      if (durations.length === 0) return 0;
      return Math.round(durations.reduce((sum, value) => sum + value, 0) / durations.length);
    },

    async averagePagesPerSession(range) {
      const docs = await fetchSessions(range);
      if (docs.length === 0) return 0;
      const total = docs.reduce((sum, doc) => sum + asNumber(doc.pageCount), 0);
      return Math.round((total / docs.length) * 10) / 10;
    },

    async countCustomers() {
      const payload = await getPayloadClient();
      const result = await payload.count({
        collection: CUSTOMERS,
        overrideAccess: true,
      });
      return result.totalDocs;
    },

    async countReturningCustomers() {
      const docs = await fetchSessions({
        from: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000).toISOString(),
        to: new Date().toISOString(),
      });
      const byCustomer = new Map<string, number>();
      for (const doc of docs) {
        const customerId = asString(doc.customerId);
        if (!customerId) continue;
        byCustomer.set(customerId, (byCustomer.get(customerId) ?? 0) + 1);
      }
      return [...byCustomer.values()].filter((count) => count > 1).length;
    },

    async recentSignIns(limit = 8) {
      const docs = await fetchEvents(
        { from: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000).toISOString(), to: new Date().toISOString() },
        'login',
        limit,
      );
      const rows: CustomerInsightRow[] = [];
      for (const doc of docs) {
        const customerId = asString(doc.customerId);
        if (!customerId) continue;
        rows.push({
          customerId,
          label: `Customer ${customerId.slice(0, 8)}…`,
          metric: 1,
          occurredAt: asString(doc.occurredAt),
        });
        if (rows.length >= limit) break;
      }
      return rows;
    },

    async mostActiveCustomers(range, limit = 8) {
      const docs = await fetchEvents(range);
      const map = new Map<string, number>();
      for (const doc of docs) {
        const customerId = asString(doc.customerId);
        if (!customerId) continue;
        map.set(customerId, (map.get(customerId) ?? 0) + 1);
      }
      return toNamedCounts(map, limit).map((row) => ({
        customerId: row.key,
        label: `Customer ${row.key.slice(0, 8)}…`,
        metric: row.count,
      }));
    },

    async longestSessions(range, limit = 8) {
      const docs = await fetchSessions(range);
      return docs
        .map((doc) => ({
          customerId: asString(doc.customerId) ?? asString(doc.sessionId) ?? 'session',
          label: asString(doc.customerId)
            ? `Customer ${String(doc.customerId).slice(0, 8)}…`
            : `Session ${String(doc.sessionId ?? '').slice(0, 8)}…`,
          metric: asNumber(doc.duration),
          occurredAt: asString(doc.startedAt),
        }))
        .sort((a, b) => b.metric - a.metric)
        .slice(0, limit);
    },

    async highestEngagement(range, limit = 8) {
      const docs = await fetchSessions(range);
      return docs
        .map((doc) => ({
          customerId: asString(doc.customerId) ?? asString(doc.sessionId) ?? 'session',
          label: asString(doc.customerId)
            ? `Customer ${String(doc.customerId).slice(0, 8)}…`
            : `Session ${String(doc.sessionId ?? '').slice(0, 8)}…`,
          metric: asNumber(doc.pageCount),
          occurredAt: asString(doc.lastActivity) ?? asString(doc.startedAt),
        }))
        .sort((a, b) => b.metric - a.metric)
        .slice(0, limit);
    },

    async classifyTrafficSources(range, limit = 12) {
      const docs = await fetchSessions(range);
      const map = new Map<string, number>();
      for (const doc of docs) {
        const key = classifySource(asString(doc.utmSource), asString(doc.referrer));
        map.set(key, (map.get(key) ?? 0) + 1);
      }
      return toNamedCounts(map, limit);
    },
  };
}
