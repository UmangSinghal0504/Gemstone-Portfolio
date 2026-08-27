'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactElement,
  type ReactNode,
} from 'react';

import type { CustomerDto, WishlistItemDto } from '@gemstone/contracts';

type AuthStatus = 'loading' | 'guest' | 'authenticated';

type AuthContextValue = {
  status: AuthStatus;
  customer: CustomerDto | null;
  refresh: () => Promise<void>;
  logout: () => Promise<void>;
  /** Merge guest localStorage wishlist into the account after login/register. */
  syncWishlistFromGuest: (items: WishlistItemDto[]) => Promise<WishlistItemDto[] | null>;
};

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthSessionProvider({ children }: { children: ReactNode }): ReactElement {
  const [status, setStatus] = useState<AuthStatus>('loading');
  const [customer, setCustomer] = useState<CustomerDto | null>(null);

  const refresh = useCallback(async () => {
    try {
      const response = await fetch('/api/auth/me', { credentials: 'same-origin' });
      if (!response.ok) {
        setCustomer(null);
        setStatus('guest');
        return;
      }
      const data = (await response.json()) as { customer: CustomerDto | null };
      setCustomer(data.customer);
      setStatus(data.customer ? 'authenticated' : 'guest');
    } catch {
      setCustomer(null);
      setStatus('guest');
    }
  }, []);

  useEffect(() => {
    void refresh();
  }, [refresh]);

  const logout = useCallback(async () => {
    await fetch('/api/auth/logout', { method: 'POST', credentials: 'same-origin' });
    setCustomer(null);
    setStatus('guest');
  }, []);

  const syncWishlistFromGuest = useCallback(async (items: WishlistItemDto[]) => {
    const response = await fetch('/api/account/wishlist', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ items }),
    });
    if (!response.ok) return null;
    const data = (await response.json()) as { items: WishlistItemDto[] };
    return data.items;
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      status,
      customer,
      refresh,
      logout,
      syncWishlistFromGuest,
    }),
    [status, customer, refresh, logout, syncWishlistFromGuest],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuthSession(): AuthContextValue {
  const value = useContext(AuthContext);
  if (!value) {
    throw new Error('useAuthSession must be used within AuthSessionProvider');
  }
  return value;
}

export function useAuthSessionOptional(): AuthContextValue | null {
  return useContext(AuthContext);
}
