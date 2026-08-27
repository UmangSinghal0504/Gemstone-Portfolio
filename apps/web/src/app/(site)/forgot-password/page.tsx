import type { Metadata } from 'next';
import type { ReactElement } from 'react';

import { ForgotPasswordPageView } from '@gemstone/ui';

import { buildAuthMetadata } from '../../../lib/site-metadata';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return buildAuthMetadata('Forgot password', 'Reset your account password.', '/forgot-password');
}

export default function ForgotPasswordPage(): ReactElement {
  return <ForgotPasswordPageView />;
}
