import type { Metadata } from 'next';
import type { ReactElement } from 'react';

import { ResetPasswordPageView } from '@gemstone/ui';

import { buildAuthMetadata } from '../../../lib/site-metadata';

export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams: Promise<{ token?: string | string[] }>;
}

export async function generateMetadata(): Promise<Metadata> {
  return buildAuthMetadata('Reset password', 'Choose a new account password.', '/reset-password');
}

export default async function ResetPasswordPage({ searchParams }: PageProps): Promise<ReactElement> {
  const params = await searchParams;
  const token = Array.isArray(params.token) ? params.token[0] : params.token;
  return <ResetPasswordPageView token={token} />;
}
