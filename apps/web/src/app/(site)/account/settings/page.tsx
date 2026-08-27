import type { Metadata } from 'next';
import type { ReactElement } from 'react';

import { AccountSettingsView } from '@gemstone/ui';

import { buildAuthMetadata } from '../../../../lib/site-metadata';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return buildAuthMetadata('Account settings', 'Account preferences and session.', '/account/settings');
}

export default function AccountSettingsPage(): ReactElement {
  return <AccountSettingsView />;
}
