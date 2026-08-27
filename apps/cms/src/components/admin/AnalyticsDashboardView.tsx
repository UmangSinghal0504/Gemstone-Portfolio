'use client';

import { useCallback, useEffect, useState, type ReactElement } from 'react';

import type { AnalyticsDashboardSummary, NamedCount } from '@gemstone/contracts';
import { Gutter } from '@payloadcms/ui';

function formatDuration(seconds: number): string {
  if (!seconds) return '0s';
  if (seconds < 60) return `${Math.round(seconds)}s`;
  const mins = Math.floor(seconds / 60);
  const rem = Math.round(seconds % 60);
  return `${mins}m ${rem}s`;
}

function MetricCard({ label, value, hint }: { label: string; value: string | number; hint?: string }): ReactElement {
  return (
    <article className="gem-bi-card">
      <p className="gem-bi-card__label">{label}</p>
      <p className="gem-bi-card__value">{value}</p>
      {hint ? <p className="gem-bi-card__hint">{hint}</p> : null}
    </article>
  );
}

function CountTable({ title, rows }: { title: string; rows: NamedCount[] }): ReactElement {
  return (
    <section className="gem-bi-panel">
      <h2 className="gem-bi-panel__title">{title}</h2>
      {rows.length === 0 ? (
        <p className="gem-bi-empty">No data yet</p>
      ) : (
        <table className="gem-bi-table">
          <thead>
            <tr>
              <th>Item</th>
              <th>Count</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={`${title}-${row.key}`}>
                <td>{row.key}</td>
                <td>{row.count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

function BarList({ title, rows }: { title: string; rows: NamedCount[] }): ReactElement {
  const max = Math.max(...rows.map((row) => row.count), 1);
  return (
    <section className="gem-bi-panel">
      <h2 className="gem-bi-panel__title">{title}</h2>
      {rows.length === 0 ? (
        <p className="gem-bi-empty">No data yet</p>
      ) : (
        <ul className="gem-bi-bars">
          {rows.map((row) => (
            <li key={`${title}-${row.key}`}>
              <div className="gem-bi-bars__meta">
                <span>{row.key}</span>
                <span>{row.count}</span>
              </div>
              <div className="gem-bi-bars__track">
                <div className="gem-bi-bars__fill" style={{ width: `${(row.count / max) * 100}%` }} />
              </div>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

function Funnel({ summary }: { summary: AnalyticsDashboardSummary }): ReactElement {
  const steps = [
    { label: 'Landing / page views', value: summary.funnel.landingPage, rate: null as number | null },
    { label: 'Gemstone views', value: summary.funnel.gemstoneView, rate: summary.funnel.rates.viewFromLanding },
    { label: 'Wishlist adds', value: summary.funnel.wishlistAdd, rate: summary.funnel.rates.wishlistFromView },
    { label: 'Compared', value: summary.funnel.compared, rate: summary.funnel.rates.compareFromWishlist },
    {
      label: 'Consultation opens',
      value: summary.funnel.consultationOpen,
      rate: summary.funnel.rates.consultOpenFromCompare,
    },
    {
      label: 'Consultation submits',
      value: summary.funnel.consultationSubmit,
      rate: summary.funnel.rates.submitFromOpen,
    },
  ];

  return (
    <section className="gem-bi-panel gem-bi-panel--wide">
      <h2 className="gem-bi-panel__title">Conversion funnel</h2>
      <p className="gem-bi-panel__subtitle">
        Overall conversion {summary.funnel.rates.overall}% (submit ÷ landing)
      </p>
      <ol className="gem-bi-funnel">
        {steps.map((step) => (
          <li key={step.label}>
            <div>
              <strong>{step.label}</strong>
              <span>{step.value}</span>
            </div>
            {step.rate != null ? <em>{step.rate}% from previous</em> : <em>Baseline</em>}
          </li>
        ))}
      </ol>
    </section>
  );
}

/** Premium admin Business Intelligence dashboard (Phase 3.9C). */
export function AnalyticsDashboardView(): ReactElement {
  const [summary, setSummary] = useState<AnalyticsDashboardSummary | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/admin/analytics/summary', {
        credentials: 'same-origin',
        headers: { Accept: 'application/json' },
      });
      if (!response.ok) {
        throw new Error(response.status === 401 ? 'Sign in as staff to view analytics.' : 'Failed to load analytics.');
      }
      const data = (await response.json()) as AnalyticsDashboardSummary;
      setSummary(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load analytics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load();
  }, [load]);

  return (
    <Gutter>
      <div className="gem-bi">
      <header className="gem-bi-header">
        <div>
          <p className="gem-bi-eyebrow">Business Intelligence</p>
          <h1 className="gem-bi-title">Analytics</h1>
          <p className="gem-bi-subtitle">
            First-party visitor intelligence — sessions, content, funnel, and geography.
          </p>
        </div>
        <button type="button" className="gem-bi-refresh" onClick={() => void load()} disabled={loading}>
          {loading ? 'Refreshing…' : 'Refresh'}
        </button>
      </header>

      {error ? <p className="gem-bi-error">{error}</p> : null}
      {!summary && loading ? <p className="gem-bi-empty">Loading dashboard…</p> : null}

      {summary ? (
        <>
          <p className="gem-bi-generated">Updated {new Date(summary.generatedAt).toLocaleString()}</p>

          <section className="gem-bi-grid">
            <MetricCard label="Visitors online" value={summary.live.visitorsOnline} hint="Active in last 5 minutes" />
            <MetricCard label="Sessions today" value={summary.live.sessionsToday} />
            <MetricCard label="Sessions this week" value={summary.live.sessionsThisWeek} />
            <MetricCard label="Sessions this month" value={summary.live.sessionsThisMonth} />
            <MetricCard label="Google sign-ins" value={summary.live.googleSignIns} hint="Month to date" />
            <MetricCard label="Registered customers" value={summary.live.registeredCustomers} />
            <MetricCard label="Returning customers" value={summary.live.returningCustomers} />
            <MetricCard label="Unique visitors" value={summary.live.uniqueVisitors} hint="Month to date" />
            <MetricCard label="Returning visitors" value={summary.live.returningVisitors} />
            <MetricCard
              label="Avg session"
              value={formatDuration(summary.live.averageSessionDurationSeconds)}
            />
            <MetricCard label="Avg pages / session" value={summary.live.averagePagesPerSession} />
            <MetricCard
              label="Consultations"
              value={`${summary.consultations.submits}/${summary.consultations.opens}`}
              hint="Submits / opens (month)"
            />
          </section>

          <Funnel summary={summary} />

          <div className="gem-bi-columns">
            <BarList title="Traffic sources" rows={summary.trafficSources} />
            <BarList title="UTM campaigns" rows={summary.utmCampaigns} />
            <BarList title="Referrers" rows={summary.referrers ?? []} />
            <BarList title="Devices" rows={summary.devices.devices} />
            <BarList title="Browsers" rows={summary.devices.browsers} />
            <BarList title="Operating systems" rows={summary.devices.operatingSystems} />
            <BarList title="Countries" rows={summary.geography.countries} />
            <BarList title="Cities" rows={summary.geography.cities} />
            <BarList title="Languages" rows={summary.geography.languages} />
            <BarList title="Timezones" rows={summary.geography.timezones} />
          </div>

          <div className="gem-bi-columns">
            <CountTable title="Top gemstones" rows={summary.topContent.gemstones} />
            <CountTable title="Top collections" rows={summary.topContent.collections} />
            <CountTable title="Top journal articles" rows={summary.topContent.journal} />
            <CountTable title="Most wishlisted" rows={summary.topContent.wishlisted} />
            <CountTable title="Most compared" rows={summary.topContent.compared} />
            <CountTable title="Top searches" rows={summary.topContent.searches} />
          </div>

          <div className="gem-bi-columns">
            <CountTable
              title="Recent sign-ins"
              rows={summary.customerInsights.recentSignIns.map((row) => ({
                key: `${row.label}${row.occurredAt ? ` · ${new Date(row.occurredAt).toLocaleString()}` : ''}`,
                count: row.metric,
              }))}
            />
            <CountTable
              title="Most active customers"
              rows={summary.customerInsights.mostActive.map((row) => ({
                key: row.label,
                count: row.metric,
              }))}
            />
            <CountTable
              title="Longest sessions"
              rows={summary.customerInsights.longestSessions.map((row) => ({
                key: row.label,
                count: row.metric,
              }))}
            />
            <CountTable
              title="Highest engagement (pages)"
              rows={summary.customerInsights.highestEngagement.map((row) => ({
                key: row.label,
                count: row.metric,
              }))}
            />
          </div>

          <section className="gem-bi-panel gem-bi-panel--wide">
            <h2 className="gem-bi-panel__title">Daily sessions (rollup)</h2>
            {summary.daily.length === 0 ? (
              <p className="gem-bi-empty">Rollups populate as events are ingested.</p>
            ) : (
              <table className="gem-bi-table">
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Sessions</th>
                    <th>Page views</th>
                  </tr>
                </thead>
                <tbody>
                  {[...summary.daily].reverse().map((row) => (
                    <tr key={row.date}>
                      <td>{row.date}</td>
                      <td>{row.sessions}</td>
                      <td>{row.pageViews}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </section>
        </>
      ) : null}
      </div>
    </Gutter>
  );
}

export default AnalyticsDashboardView;
