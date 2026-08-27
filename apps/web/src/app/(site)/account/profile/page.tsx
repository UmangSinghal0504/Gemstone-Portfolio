import type { Metadata } from 'next';
import type { ReactElement } from 'react';

import { AccountProfileView } from '@gemstone/ui';

import { buildAuthMetadata } from '../../../../lib/site-metadata';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return buildAuthMetadata('Profile', 'Manage your account profile.', '/account/profile');
}

export default function AccountProfilePage(): ReactElement {
  return <AccountProfileView />;
}
