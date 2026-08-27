import type { AuthProviderId, IdentityProfile, IdentityProviderPort } from '@gemstone/core';

import { auth, signIn, signOut } from '../../auth';

/**
 * Auth.js adapter — the only module that may import next-auth APIs for identity.
 * Injected into AuthService via IdentityProviderPort.
 */
export function createAuthJsIdentityAdapter(): IdentityProviderPort {
  return {
    async getIdentity(): Promise<IdentityProfile | null> {
      const session = await auth();
      const user = session?.user;
      if (!user?.email || !user.name) return null;

      const providerAccountId = user.providerAccountId;
      if (!providerAccountId) return null;

      const provider = (user.provider === 'google' ? 'google' : 'google') satisfies AuthProviderId;

      return {
        provider,
        providerSubject: providerAccountId,
        email: user.email,
        name: user.name,
        image: user.image ?? undefined,
      };
    },

    async startSignIn(provider: AuthProviderId, callbackUrl: string): Promise<void> {
      await signIn(provider, { redirectTo: callbackUrl });
    },

    async signOut(): Promise<void> {
      await signOut({ redirect: false });
    },
  };
}
