import type { Metadata } from 'next';
import type { ReactElement } from 'react';

import { WishlistPageView } from '@gemstone/ui';

import { buildWishlistMetadata } from '../../../lib/site-metadata';

export const dynamic = 'force-dynamic';

export async function generateMetadata(): Promise<Metadata> {
  return buildWishlistMetadata();
}

/** Luxury wishlist — client persistence via WishlistService; React owns the page UX. */
export default function WishlistPage(): ReactElement {
  return <WishlistPageView />;
}
