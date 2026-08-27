import type { Metadata } from 'next';
import type { ReactElement } from 'react';

import { AccountWishlistView } from '@gemstone/ui';

import { buildAuthMetadata } from '../../../../lib/site-metadata';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return buildAuthMetadata('Account wishlist', 'Your synced wishlist.', '/account/wishlist');
}

export default function AccountWishlistPage(): ReactElement {
  return <AccountWishlistView />;
}
