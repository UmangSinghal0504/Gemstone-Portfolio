import { setIdentityProvider } from '@gemstone/runtime';

import { createAuthJsIdentityAdapter } from './authjs-identity.adapter';

let bootstrapped = false;

/** Registers Auth.js IdentityProviderPort once per process. */
export function ensureAuthIdentity(): void {
  if (bootstrapped) return;
  setIdentityProvider(createAuthJsIdentityAdapter());
  bootstrapped = true;
}
