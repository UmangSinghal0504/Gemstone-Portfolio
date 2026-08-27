import type { Metadata } from 'next';
import type { ReactElement } from 'react';

import { LoginPageView } from '@gemstone/ui';

import { buildAuthMetadata } from '../../../lib/site-metadata';

export const dynamic = 'force-dynamic';

interface PageProps {
  searchParams: Promise<{ next?: string | string[] }>;
}

export async function generateMetadata(): Promise<Metadata> {
  return buildAuthMetadata('Sign in', 'Sign in to your private gemstone account.', '/login');
}

export default async function LoginPage({ searchParams }: PageProps): Promise<ReactElement> {
  const params = await searchParams;
  const next = Array.isArray(params.next) ? params.next[0] : params.next;
  return <LoginPageView nextPath={next} />;
}
