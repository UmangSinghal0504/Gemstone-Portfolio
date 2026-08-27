import type {
  AnalyticsEventDto,
  AnalyticsEventType,
  CompareHistoryEntry,
  CustomerInsightRow,
  NamedCount,
  RecentlyViewedDto,
  RecentlyViewedItem,
  SearchHistoryEntry,
  TrafficDailyDto,
  VisitorSessionDto,
} from '@gemstone/contracts';

/** Domain events published by services — never Auth.js / Payload types. */
export type DomainEventMap = {
  'analytics.track': {
    eventType: AnalyticsEventType;
    occurredAt?: string;
    sessionId: string;
    customerId?: string | null;
    entityType?: AnalyticsEventDto['entityType'];
    entityId?: string;
    entitySlug?: string;
    page?: string;
    payload?: Record<string, unknown>;
    source?: AnalyticsEventDto['source'];
    referrer?: string;
    utmSource?: string;
    utmMedium?: string;
    utmCampaign?: string;
    device?: string;
    browser?: string;
    /** True when the visitor session was created on this ingest. */
    newSession?: boolean;
  };
  'intelligence.viewed': {
    sessionId: string;
    customerId?: string | null;
    item: RecentlyViewedItem;
  };
  'intelligence.search': {
    sessionId: string;
    customerId?: string | null;
    query: string;
    resultCount?: number;
    searchedAt?: string;
  };
  'intelligence.compare': {
    sessionId: string;
    customerId?: string | null;
    gemstoneIds: string[];
    gemstoneSlugs: string[];
    action: CompareHistoryEntry['action'];
    occurredAt?: string;
  };
};

export type DomainEventName = keyof DomainEventMap;

export type DomainEventHandler<K extends DomainEventName> = (
  payload: DomainEventMap[K],
) => void | Promise<void>;

/**
 * In-process pub/sub for intelligence fan-out.
 * Architecture allows swapping to a queue later without changing publishers.
 */
export interface EventBusPort {
  publish<K extends DomainEventName>(event: K, payload: DomainEventMap[K]): Promise<void>;
  subscribe<K extends DomainEventName>(event: K, handler: DomainEventHandler<K>): () => void;
}

export type UpsertVisitorSessionInput = {
  sessionId: string;
  customerId?: string | null;
  device?: string;
  browser?: string;
  operatingSystem?: string;
  country?: string;
  city?: string;
  language?: string;
  timezone?: string;
  referrer?: string;
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
  landingPage?: string;
  exitPage?: string;
  firstVisit?: boolean;
};

export interface VisitorSessionRepositoryPort {
  findBySessionId(sessionId: string): Promise<VisitorSessionDto | null>;
  upsert(input: UpsertVisitorSessionInput): Promise<VisitorSessionDto>;
  touch(sessionId: string, patch: Partial<UpsertVisitorSessionInput> & { exitPage?: string }): Promise<VisitorSessionDto>;
  end(sessionId: string, endedAt?: string): Promise<VisitorSessionDto | null>;
}

export type CreateAnalyticsEventInput = Omit<AnalyticsEventDto, 'id'> & { id?: string };

export interface AnalyticsEventRepositoryPort {
  create(input: CreateAnalyticsEventInput): Promise<AnalyticsEventDto>;
  createMany(inputs: CreateAnalyticsEventInput[]): Promise<AnalyticsEventDto[]>;
}

export interface RecentlyViewedRepositoryPort {
  getByOwner(input: { sessionId?: string; customerId?: string | null }): Promise<RecentlyViewedDto | null>;
  recordView(input: {
    sessionId?: string;
    customerId?: string | null;
    item: RecentlyViewedItem;
    limit?: number;
  }): Promise<RecentlyViewedDto>;
}

export interface SearchHistoryRepositoryPort {
  record(input: Omit<SearchHistoryEntry, 'id'> & { id?: string }): Promise<SearchHistoryEntry>;
}

export interface CompareHistoryRepositoryPort {
  record(input: Omit<CompareHistoryEntry, 'id'> & { id?: string }): Promise<CompareHistoryEntry>;
}

export type DateRange = {
  from: string;
  to: string;
};

export type TrafficDailyIncrementInput = {
  date: string;
  eventType: AnalyticsEventType;
  device?: string;
  browser?: string;
  operatingSystem?: string;
  country?: string;
  city?: string;
  language?: string;
  timezone?: string;
  referrer?: string;
  utmSource?: string;
  utmCampaign?: string;
  /** Count a new session start for the day (first touch). */
  newSession?: boolean;
};

export interface TrafficDailyRepositoryPort {
  getRange(fromDate: string, toDate: string): Promise<TrafficDailyDto[]>;
  increment(input: TrafficDailyIncrementInput): Promise<void>;
  /** Full rebuild for one UTC day — used by future background jobs. */
  rebuildDay(date: string): Promise<TrafficDailyDto>;
}

/**
 * Read-side aggregates for admin BI (Phase 3.9C).
 * Write paths stay on event/session repositories; dashboards use this port.
 */
export interface AnalyticsInsightRepositoryPort {
  countSessions(range: DateRange): Promise<number>;
  countReturningSessions(range: DateRange): Promise<number>;
  countActiveSessions(sinceIso: string): Promise<number>;
  countUniqueSessionIds(range: DateRange): Promise<number>;
  countEvents(range: DateRange, eventType?: AnalyticsEventType): Promise<number>;
  topByEvent(range: DateRange, eventType: AnalyticsEventType, limit?: number): Promise<NamedCount[]>;
  topSearches(range: DateRange, limit?: number): Promise<NamedCount[]>;
  distribution(
    range: DateRange,
    field:
      | 'device'
      | 'browser'
      | 'operatingSystem'
      | 'country'
      | 'city'
      | 'language'
      | 'timezone'
      | 'utmSource'
      | 'utmCampaign'
      | 'referrer',
    limit?: number,
  ): Promise<NamedCount[]>;
  averageSessionDurationSeconds(range: DateRange): Promise<number>;
  averagePagesPerSession(range: DateRange): Promise<number>;
  countCustomers(): Promise<number>;
  countReturningCustomers(): Promise<number>;
  recentSignIns(limit?: number): Promise<CustomerInsightRow[]>;
  mostActiveCustomers(range: DateRange, limit?: number): Promise<CustomerInsightRow[]>;
  longestSessions(range: DateRange, limit?: number): Promise<CustomerInsightRow[]>;
  highestEngagement(range: DateRange, limit?: number): Promise<CustomerInsightRow[]>;
  classifyTrafficSources(range: DateRange, limit?: number): Promise<NamedCount[]>;
}
