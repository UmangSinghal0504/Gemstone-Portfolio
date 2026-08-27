import type {
  AnalyticsEventDto,
  CompareHistoryEntry,
  RecentlyViewedItem,
  SearchHistoryEntry,
  VisitorSessionDto,
} from '@gemstone/contracts';
import type {
  AnalyticsEventRepositoryPort,
  AnalyticsInsightRepositoryPort,
  CompareHistoryRepositoryPort,
  CreateAnalyticsEventInput,
  RecentlyViewedRepositoryPort,
  SearchHistoryRepositoryPort,
  TrafficDailyRepositoryPort,
  UpsertVisitorSessionInput,
  VisitorSessionRepositoryPort,
} from '@gemstone/core';

import {
  createPayloadAnalyticsInsightRepository,
  createPayloadTrafficDailyRepository,
} from './repositories/analytics-insight.repository';
import { getPayloadClient } from './transport/payload-client';

const VISITOR_SESSIONS = 'visitor-sessions' as never;
const ANALYTICS_EVENTS = 'analytics-events' as never;
const RECENTLY_VIEWED = 'recently-viewed' as never;
const SEARCH_HISTORY = 'search-history' as never;
const COMPARE_HISTORY = 'compare-history' as never;

function asString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value : undefined;
}

function asNumber(value: unknown): number | undefined {
  return typeof value === 'number' && Number.isFinite(value) ? value : undefined;
}

function asBoolean(value: unknown): boolean | undefined {
  return typeof value === 'boolean' ? value : undefined;
}

function mapSession(doc: Record<string, unknown>): VisitorSessionDto {
  const sessionId = asString(doc.sessionId);
  const startedAt = asString(doc.startedAt);
  const id = doc.id != null ? String(doc.id) : '';
  if (!sessionId || !startedAt || !id) throw new Error('Invalid visitor session');
  return {
    id,
    sessionId,
    customerId: asString(doc.customerId) ?? null,
    startedAt,
    endedAt: asString(doc.endedAt) ?? null,
    duration: asNumber(doc.duration),
    device: asString(doc.device),
    browser: asString(doc.browser),
    operatingSystem: asString(doc.operatingSystem),
    country: asString(doc.country),
    city: asString(doc.city),
    language: asString(doc.language),
    timezone: asString(doc.timezone),
    referrer: asString(doc.referrer),
    utmSource: asString(doc.utmSource),
    utmMedium: asString(doc.utmMedium),
    utmCampaign: asString(doc.utmCampaign),
    landingPage: asString(doc.landingPage),
    exitPage: asString(doc.exitPage),
    pageCount: asNumber(doc.pageCount),
    firstVisit: asBoolean(doc.firstVisit),
    lastActivity: asString(doc.lastActivity),
  };
}

function mapEvent(doc: Record<string, unknown>): AnalyticsEventDto {
  const eventType = asString(doc.eventType) as AnalyticsEventDto['eventType'] | undefined;
  const occurredAt = asString(doc.occurredAt);
  const sessionId = asString(doc.sessionId);
  const id = doc.id != null ? String(doc.id) : '';
  if (!eventType || !occurredAt || !sessionId || !id) throw new Error('Invalid analytics event');
  return {
    id,
    eventType,
    occurredAt,
    sessionId,
    customerId: asString(doc.customerId) ?? null,
    entityType: asString(doc.entityType) as AnalyticsEventDto['entityType'] | undefined,
    entityId: asString(doc.entityId),
    entitySlug: asString(doc.entitySlug),
    page: asString(doc.page),
    payload:
      doc.payload && typeof doc.payload === 'object' && !Array.isArray(doc.payload)
        ? (doc.payload as AnalyticsEventDto['payload'])
        : { v: 1 },
    source: asString(doc.source) as AnalyticsEventDto['source'] | undefined,
    referrer: asString(doc.referrer),
    utmSource: asString(doc.utmSource),
    utmMedium: asString(doc.utmMedium),
    utmCampaign: asString(doc.utmCampaign),
    device: asString(doc.device),
    browser: asString(doc.browser),
  };
}

export function createPayloadVisitorSessionRepository(): VisitorSessionRepositoryPort {
  return {
    async findBySessionId(sessionId) {
      const payload = await getPayloadClient();
      const result = await payload.find({
        collection: VISITOR_SESSIONS,
        where: { sessionId: { equals: sessionId } },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      });
      const doc = result.docs[0] as Record<string, unknown> | undefined;
      return doc ? mapSession(doc) : null;
    },

    async upsert(input: UpsertVisitorSessionInput) {
      const payload = await getPayloadClient();
      const existing = await payload.find({
        collection: VISITOR_SESSIONS,
        where: { sessionId: { equals: input.sessionId } },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      });
      const now = new Date().toISOString();

      if (existing.docs[0]) {
        const updated = await payload.update({
          collection: VISITOR_SESSIONS,
          id: existing.docs[0].id,
          data: {
            customerId: input.customerId ?? undefined,
            device: input.device,
            browser: input.browser,
            operatingSystem: input.operatingSystem,
            country: input.country,
            city: input.city,
            language: input.language,
            timezone: input.timezone,
            referrer: input.referrer,
            utmSource: input.utmSource,
            utmMedium: input.utmMedium,
            utmCampaign: input.utmCampaign,
            landingPage: input.landingPage,
            exitPage: input.exitPage,
            lastActivity: now,
          },
          overrideAccess: true,
        });
        return mapSession(updated as unknown as Record<string, unknown>);
      }

      const created = await payload.create({
        collection: VISITOR_SESSIONS,
        data: {
          sessionId: input.sessionId,
          customerId: input.customerId ?? undefined,
          startedAt: now,
          device: input.device,
          browser: input.browser,
          operatingSystem: input.operatingSystem,
          country: input.country,
          city: input.city,
          language: input.language,
          timezone: input.timezone,
          referrer: input.referrer,
          utmSource: input.utmSource,
          utmMedium: input.utmMedium,
          utmCampaign: input.utmCampaign,
          landingPage: input.landingPage,
          exitPage: input.exitPage,
          pageCount: 0,
          firstVisit: input.firstVisit ?? true,
          lastActivity: now,
        },
        overrideAccess: true,
      });
      return mapSession(created as unknown as Record<string, unknown>);
    },

    async touch(sessionId, patch) {
      const payload = await getPayloadClient();
      const existing = await payload.find({
        collection: VISITOR_SESSIONS,
        where: { sessionId: { equals: sessionId } },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      });
      const doc = existing.docs[0] as { id: string; pageCount?: number } | undefined;
      if (!doc) {
        return this.upsert({ sessionId, ...patch, firstVisit: true });
      }
      const now = new Date().toISOString();
      const updated = await payload.update({
        collection: VISITOR_SESSIONS,
        id: doc.id,
        data: {
          customerId: patch.customerId ?? undefined,
          language: patch.language,
          timezone: patch.timezone,
          referrer: patch.referrer,
          utmSource: patch.utmSource,
          utmMedium: patch.utmMedium,
          utmCampaign: patch.utmCampaign,
          exitPage: patch.exitPage,
          pageCount: (doc.pageCount ?? 0) + 1,
          lastActivity: now,
          firstVisit: false,
        },
        overrideAccess: true,
      });
      return mapSession(updated as unknown as Record<string, unknown>);
    },

    async end(sessionId, endedAt) {
      const payload = await getPayloadClient();
      const existing = await payload.find({
        collection: VISITOR_SESSIONS,
        where: { sessionId: { equals: sessionId } },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      });
      const doc = existing.docs[0] as Record<string, unknown> | undefined;
      if (!doc) return null;
      const end = endedAt ?? new Date().toISOString();
      const started = asString(doc.startedAt);
      const duration =
        started != null ? Math.max(0, Math.floor((Date.parse(end) - Date.parse(started)) / 1000)) : undefined;
      const updated = await payload.update({
        collection: VISITOR_SESSIONS,
        id: doc.id as string,
        data: { endedAt: end, duration, lastActivity: end },
        overrideAccess: true,
      });
      return mapSession(updated as unknown as Record<string, unknown>);
    },
  };
}

export function createPayloadAnalyticsEventRepository(): AnalyticsEventRepositoryPort {
  return {
    async create(input: CreateAnalyticsEventInput) {
      const payload = await getPayloadClient();
      const created = await payload.create({
        collection: ANALYTICS_EVENTS,
        data: {
          eventType: input.eventType,
          occurredAt: input.occurredAt,
          sessionId: input.sessionId,
          customerId: input.customerId ?? undefined,
          entityType: input.entityType,
          entityId: input.entityId,
          entitySlug: input.entitySlug,
          page: input.page,
          payload: input.payload ?? { v: 1 },
          source: input.source,
          referrer: input.referrer,
          utmSource: input.utmSource,
          utmMedium: input.utmMedium,
          utmCampaign: input.utmCampaign,
          device: input.device,
          browser: input.browser,
        },
        overrideAccess: true,
      });
      return mapEvent(created as unknown as Record<string, unknown>);
    },

    async createMany(inputs) {
      const results: AnalyticsEventDto[] = [];
      for (const input of inputs) {
        results.push(await this.create(input));
      }
      return results;
    },
  };
}

function ownerKey(input: { sessionId?: string; customerId?: string | null }): string {
  if (input.customerId) return `customer:${input.customerId}`;
  if (input.sessionId) return `session:${input.sessionId}`;
  throw new Error('Recently viewed requires sessionId or customerId');
}

export function createPayloadRecentlyViewedRepository(): RecentlyViewedRepositoryPort {
  return {
    async getByOwner(input) {
      const payload = await getPayloadClient();
      const key = ownerKey(input);
      const result = await payload.find({
        collection: RECENTLY_VIEWED,
        where: { ownerKey: { equals: key } },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      });
      const doc = result.docs[0] as Record<string, unknown> | undefined;
      if (!doc) return null;
      return {
        id: String(doc.id),
        sessionId: asString(doc.sessionId),
        customerId: asString(doc.customerId) ?? null,
        items: Array.isArray(doc.items) ? (doc.items as RecentlyViewedItem[]) : [],
        updatedAt: asString(doc.updatedAt),
      };
    },

    async recordView(input) {
      const payload = await getPayloadClient();
      const key = ownerKey(input);
      const limit = input.limit ?? 24;
      const existing = await payload.find({
        collection: RECENTLY_VIEWED,
        where: { ownerKey: { equals: key } },
        limit: 1,
        depth: 0,
        overrideAccess: true,
      });
      const prev = existing.docs[0] as Record<string, unknown> | undefined;
      const current = Array.isArray(prev?.items) ? (prev.items as RecentlyViewedItem[]) : [];
      const next = [
        input.item,
        ...current.filter(
          (row) =>
            !(row.entityType === input.item.entityType && row.entitySlug === input.item.entitySlug),
        ),
      ].slice(0, limit);

      if (prev) {
        const updated = await payload.update({
          collection: RECENTLY_VIEWED,
          id: prev.id as string,
          data: {
            sessionId: input.sessionId,
            customerId: input.customerId ?? undefined,
            items: next,
          },
          overrideAccess: true,
        });
        return {
          id: String((updated as { id: string }).id),
          sessionId: input.sessionId,
          customerId: input.customerId ?? null,
          items: next,
          updatedAt: asString((updated as { updatedAt?: string }).updatedAt),
        };
      }

      const created = await payload.create({
        collection: RECENTLY_VIEWED,
        data: {
          ownerKey: key,
          sessionId: input.sessionId,
          customerId: input.customerId ?? undefined,
          items: next,
        },
        overrideAccess: true,
      });
      return {
        id: String((created as { id: string }).id),
        sessionId: input.sessionId,
        customerId: input.customerId ?? null,
        items: next,
      };
    },
  };
}

export function createPayloadSearchHistoryRepository(): SearchHistoryRepositoryPort {
  return {
    async record(input) {
      const payload = await getPayloadClient();
      const created = await payload.create({
        collection: SEARCH_HISTORY,
        data: {
          query: input.query,
          resultCount: input.resultCount,
          sessionId: input.sessionId,
          customerId: input.customerId ?? undefined,
          searchedAt: input.searchedAt,
        },
        overrideAccess: true,
      });
      const doc = created as unknown as Record<string, unknown>;
      return {
        id: String(doc.id),
        query: input.query,
        resultCount: input.resultCount,
        sessionId: input.sessionId,
        customerId: input.customerId ?? null,
        searchedAt: input.searchedAt,
      } satisfies SearchHistoryEntry;
    },
  };
}

export function createPayloadCompareHistoryRepository(): CompareHistoryRepositoryPort {
  return {
    async record(input) {
      const payload = await getPayloadClient();
      const created = await payload.create({
        collection: COMPARE_HISTORY,
        data: {
          sessionId: input.sessionId,
          customerId: input.customerId ?? undefined,
          gemstoneIds: input.gemstoneIds,
          gemstoneSlugs: input.gemstoneSlugs,
          action: input.action,
          occurredAt: input.occurredAt,
        },
        overrideAccess: true,
      });
      return {
        id: String((created as { id: string }).id),
        sessionId: input.sessionId,
        customerId: input.customerId ?? null,
        gemstoneIds: input.gemstoneIds,
        gemstoneSlugs: input.gemstoneSlugs,
        action: input.action,
        occurredAt: input.occurredAt,
      } satisfies CompareHistoryEntry;
    },
  };
}

export interface PayloadIntelligenceRepositories {
  visitorSessions: VisitorSessionRepositoryPort;
  analyticsEvents: AnalyticsEventRepositoryPort;
  recentlyViewed: RecentlyViewedRepositoryPort;
  searchHistory: SearchHistoryRepositoryPort;
  compareHistory: CompareHistoryRepositoryPort;
  insights: AnalyticsInsightRepositoryPort;
  trafficDaily: TrafficDailyRepositoryPort;
}

export function createPayloadIntelligenceRepositories(): PayloadIntelligenceRepositories {
  return {
    visitorSessions: createPayloadVisitorSessionRepository(),
    analyticsEvents: createPayloadAnalyticsEventRepository(),
    recentlyViewed: createPayloadRecentlyViewedRepository(),
    searchHistory: createPayloadSearchHistoryRepository(),
    compareHistory: createPayloadCompareHistoryRepository(),
    insights: createPayloadAnalyticsInsightRepository(),
    trafficDaily: createPayloadTrafficDailyRepository(),
  };
}
