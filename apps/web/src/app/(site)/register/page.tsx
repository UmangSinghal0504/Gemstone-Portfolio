import type { Metadata } from 'next';
import type { ReactElement } from 'react';

import { RegisterPageView } from '@gemstone/ui';

import { buildAuthMetadata } from '../../../lib/site-metadata';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return buildAuthMetadata('Create account', 'Create a private gemstone account.', '/register');
}

export default function RegisterPage(): ReactElement {
  return <RegisterPageView />;
}
