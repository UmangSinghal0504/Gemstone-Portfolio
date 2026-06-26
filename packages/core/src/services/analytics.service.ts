import type { AnalyticsPort } from '../ports/content.ports';

export interface AnalyticsServiceDeps {
  analytics: AnalyticsPort;
}

/** Placeholder — GA4, Clarity, Meta Pixel, LinkedIn Insight, Hotjar (future). */
export function createAnalyticsService(_deps: AnalyticsServiceDeps) {
  return {};
}

export type AnalyticsService = ReturnType<typeof createAnalyticsService>;
