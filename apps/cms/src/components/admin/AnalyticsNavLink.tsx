'use client';

import type { ReactElement } from 'react';

import { Link, useConfig } from '@payloadcms/ui';
import { formatAdminURL } from 'payload/shared';

/** Nav entry for the Business Intelligence dashboard (Phase 3.9C). */
export function AnalyticsNavLink(): ReactElement {
  const { config } = useConfig();
  const {
    routes: { admin: adminRoute },
  } = config;
  const href = formatAdminURL({ adminRoute, path: '/analytics' });

  return (
    <Link className="nav__link gem-analytics-nav" href={href} prefetch={false}>
      <span className="nav__link-label">Analytics</span>
    </Link>
  );
}

export default AnalyticsNavLink;
