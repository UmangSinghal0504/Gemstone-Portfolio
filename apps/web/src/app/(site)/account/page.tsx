import type { Metadata } from 'next';
import type { ReactElement } from 'react';

import { AccountDashboardView } from '@gemstone/ui';

import { buildAuthMetadata } from '../../../lib/site-metadata';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return buildAuthMetadata('Account', 'Your private gemstone account dashboard.', '/account');
}

export default function AccountPage(): ReactElement {
  return <AccountDashboardView />;
}
