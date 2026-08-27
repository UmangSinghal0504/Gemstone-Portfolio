import {
  analyticsIngestBodySchema,
  type AnalyticsClientEvent,
  type VisitorSessionDto,
} from '@gemstone/contracts';

import type { EventBusPort } from '../ports/intelligence.ports';
import type { VisitorSessionService } from './visitor-session.service';

export class IntelligenceIngestError extends Error {
  constructor(
    message: string,
    readonly code: 'VALIDATION' | 'RATE_LIMIT' | 'UNKNOWN' = 'UNKNOWN',
  ) {
    super(message);
    this.name = 'IntelligenceIngestError';
  }
}

export type ClientHints = {
  userAgent?: string;
  language?: string;
  timezone?: string;
  referrer?: string;
  ip?: string;
};

export type ParsedUserAgent = {
  device: string;
  browser: string;
  operatingSystem: string;
};

export function parseUserAgent(ua = ''): ParsedUserAgent {
  const value = ua.toLowerCase();
  let device = 'desktop';
  if (/mobile|iphone|android(?!.*tablet)/i.test(ua)) device = 'mobile';
  else if (/ipad|tablet/i.test(ua)) device = 'tablet';

  let browser = 'other';
  if (value.includes('edg/')) browser = 'edge';
  else if (value.includes('chrome/') && !value.includes('edg/')) browser = 'chrome';
  else if (value.includes('safari/') && !value.includes('chrome/')) browser = 'safari';
  else if (value.includes('firefox/')) browser = 'firefox';

  let operatingSystem = 'other';
  if (value.includes('windows')) operatingSystem = 'windows';
  else if (value.includes('mac os') || value.includes('macintosh')) operatingSystem = 'macos';
  else if (value.includes('android')) operatingSystem = 'android';
  else if (value.includes('iphone') || value.includes('ipad') || value.includes('ios'))
    operatingSystem = 'ios';
  else if (value.includes('linux')) operatingSystem = 'linux';

  return { device, browser, operatingSystem };
}

type RateBucket = { count: number; resetAt: number };

export interface IntelligenceIngestionServiceDeps {
  eventBus: EventBusPort;
  visitorSessions: VisitorSessionService;
  /** Max events accepted per IP per window. */
  rateLimitPerWindow?: number;
  windowMs?: number;
}

/**
 * Validates untrusted beacon payloads, maintains visitor sessions,
 * and publishes domain events (never writes analytics repos directly).
 */
export function createIntelligenceIngestionService({
  eventBus,
  visitorSessions,
  rateLimitPerWindow = 120,
  windowMs = 60_000,
}: IntelligenceIngestionServiceDeps) {
  const buckets = new Map<string, RateBucket>();

  function assertRateLimit(key: string, eventCount: number): void {
    const now = Date.now();
    const bucket = buckets.get(key);
    if (!bucket || now >= bucket.resetAt) {
      buckets.set(key, { count: eventCount, resetAt: now + windowMs });
      return;
    }
    bucket.count += eventCount;
    if (bucket.count > rateLimitPerWindow) {
      throw new IntelligenceIngestError('Too many analytics events.', 'RATE_LIMIT');
    }
  }

  async function ensureSession(input: {
    sessionId: string;
    customerId?: string | null;
    hints: ClientHints;
    body: {
      language?: string;
      timezone?: string;
      landingPage?: string;
      referrer?: string;
      utmSource?: string;
      utmMedium?: string;
      utmCampaign?: string;
    };
    exitPage?: string;
  }): Promise<{ session: VisitorSessionDto; isNew: boolean }> {
    const ua = parseUserAgent(input.hints.userAgent);
    const existing = await visitorSessions.findBySessionId(input.sessionId);
    if (!existing) {
      const session = await visitorSessions.ensure({
        sessionId: input.sessionId,
        customerId: input.customerId ?? null,
        device: ua.device,
        browser: ua.browser,
        operatingSystem: ua.operatingSystem,
        language: input.body.language ?? input.hints.language,
        timezone: input.body.timezone ?? input.hints.timezone,
        referrer: input.body.referrer ?? input.hints.referrer,
        utmSource: input.body.utmSource,
        utmMedium: input.body.utmMedium,
        utmCampaign: input.body.utmCampaign,
        landingPage: input.body.landingPage,
        exitPage: input.exitPage,
        firstVisit: true,
      });
      return { session, isNew: true };
    }

    const session = await visitorSessions.touch(input.sessionId, {
      customerId: input.customerId ?? existing.customerId,
      exitPage: input.exitPage,
      language: input.body.language ?? input.hints.language,
      timezone: input.body.timezone ?? input.hints.timezone,
      referrer: input.body.referrer ?? input.hints.referrer,
      utmSource: input.body.utmSource,
      utmMedium: input.body.utmMedium,
      utmCampaign: input.body.utmCampaign,
    });
    return { session, isNew: false };
  }

  return {
    async ingest(input: {
      body: unknown;
      sessionId: string;
      customerId?: string | null;
      hints: ClientHints;
    }): Promise<{ accepted: number; sessionId: string }> {
      const parsed = analyticsIngestBodySchema.safeParse(input.body);
      if (!parsed.success) {
        throw new IntelligenceIngestError('Invalid analytics payload.', 'VALIDATION');
      }

      assertRateLimit(input.hints.ip ?? input.sessionId, parsed.data.events.length);

      const lastPage =
        [...parsed.data.events].reverse().find((event) => event.page)?.page ??
        parsed.data.landingPage;

      const { session, isNew } = await ensureSession({
        sessionId: input.sessionId,
        customerId: input.customerId,
        hints: input.hints,
        body: parsed.data,
        exitPage: lastPage,
      });

      const ua = parseUserAgent(input.hints.userAgent);

      for (const [index, event] of parsed.data.events.entries()) {
        await publishClientEvent({
          event,
          sessionId: session.sessionId,
          customerId: input.customerId ?? session.customerId ?? null,
          defaults: parsed.data,
          ua,
          eventBus,
          newSession: isNew && index === 0,
        });
      }

      return { accepted: parsed.data.events.length, sessionId: session.sessionId };
    },

    /** Server-side publish helper (inquiry, search, logout) — still goes through EventBus. */
    async trackServerEvent(input: {
      sessionId: string;
      customerId?: string | null;
      event: AnalyticsClientEvent;
      hints?: ClientHints;
      source?: 'api' | 'system';
    }): Promise<void> {
      const ua = parseUserAgent(input.hints?.userAgent);
      const { isNew } = await ensureSession({
        sessionId: input.sessionId,
        customerId: input.customerId,
        hints: input.hints ?? {},
        body: {
          language: input.hints?.language,
          timezone: input.hints?.timezone,
          referrer: input.hints?.referrer,
          landingPage: input.event.page,
        },
        exitPage: input.event.page,
      });

      await publishClientEvent({
        event: input.event,
        sessionId: input.sessionId,
        customerId: input.customerId ?? null,
        defaults: {},
        ua,
        eventBus,
        source: input.source ?? 'api',
        newSession: isNew,
      });
    },
  };
}

export type IntelligenceIngestionService = ReturnType<typeof createIntelligenceIngestionService>;

async function publishClientEvent(input: {
  event: AnalyticsClientEvent;
  sessionId: string;
  customerId: string | null;
  defaults: {
    referrer?: string;
    utmSource?: string;
    utmMedium?: string;
    utmCampaign?: string;
  };
  ua: ParsedUserAgent;
  eventBus: EventBusPort;
  source?: 'web' | 'api' | 'system';
  newSession?: boolean;
}): Promise<void> {
  const occurredAt = input.event.occurredAt ?? new Date().toISOString();
  const referrer = input.event.referrer ?? input.defaults.referrer;
  const utmSource = input.event.utmSource ?? input.defaults.utmSource;
  const utmMedium = input.event.utmMedium ?? input.defaults.utmMedium;
  const utmCampaign = input.event.utmCampaign ?? input.defaults.utmCampaign;

  await input.eventBus.publish('analytics.track', {
    eventType: input.event.eventType,
    occurredAt,
    sessionId: input.sessionId,
    customerId: input.customerId,
    entityType: input.event.entityType,
    entityId: input.event.entityId,
    entitySlug: input.event.entitySlug,
    page: input.event.page,
    payload: input.event.payload,
    source: input.source ?? 'web',
    referrer,
    utmSource,
    utmMedium,
    utmCampaign,
    device: input.ua.device,
    browser: input.ua.browser,
    newSession: input.newSession,
  });

  const viewKind =
    input.event.eventType === 'gemstone_view'
      ? 'gemstone'
      : input.event.eventType === 'collection_view'
        ? 'collection'
        : input.event.eventType === 'journal_view'
          ? 'journal'
          : null;

  if (viewKind && input.event.entitySlug) {
    await input.eventBus.publish('intelligence.viewed', {
      sessionId: input.sessionId,
      customerId: input.customerId,
      item: {
        entityType: viewKind,
        entityId: input.event.entityId,
        entitySlug: input.event.entitySlug,
        viewedAt: occurredAt,
      },
    });
  }

  if (input.event.eventType === 'search') {
    const query =
      (typeof input.event.payload?.q === 'string' && input.event.payload.q) ||
      input.event.entitySlug ||
      '';
    if (query.trim()) {
      await input.eventBus.publish('intelligence.search', {
        sessionId: input.sessionId,
        customerId: input.customerId,
        query: query.trim().slice(0, 200),
        resultCount:
          typeof input.event.payload?.resultCount === 'number'
            ? input.event.payload.resultCount
            : undefined,
        searchedAt: occurredAt,
      });
    }
  }

  if (
    (input.event.eventType === 'compare_add' || input.event.eventType === 'compare_remove') &&
    input.customerId
  ) {
    await input.eventBus.publish('intelligence.compare', {
      sessionId: input.sessionId,
      customerId: input.customerId,
      gemstoneIds: input.event.entityId ? [input.event.entityId] : [],
      gemstoneSlugs: input.event.entitySlug ? [input.event.entitySlug] : [],
      action: input.event.eventType === 'compare_add' ? 'add' : 'remove',
      occurredAt,
    });
  }
}
