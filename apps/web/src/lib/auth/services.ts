import { getAuthServices as getRuntimeAuthServices } from '@gemstone/runtime';

import { ensureAuthIdentity } from './bootstrap';

/** Storefront auth services — ensures Auth.js identity adapter is registered. */
export async function getStorefrontAuthServices() {
  ensureAuthIdentity();
  return getRuntimeAuthServices();
}
