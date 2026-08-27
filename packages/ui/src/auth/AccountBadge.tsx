'use client';

import type { ReactElement } from 'react';

import { useAuthSessionOptional } from './AuthSessionProvider';
import { cn } from '../utils/cn';

function displayName(fullName: string): string {
  const trimmed = fullName.trim();
  if (!trimmed) return 'Account';
  const first = trimmed.split(/\s+/)[0];
  return first || trimmed;
}

function initialsFromName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return '?';
  if (parts.length === 1) return parts[0]!.slice(0, 2).toUpperCase();
  return `${parts[0]!.charAt(0)}${parts[1]!.charAt(0)}`.toUpperCase();
}

/**
 * Header account control — guest: Account; signed-in: avatar/initials + name.
 * Reads session via AuthSessionProvider → /api/auth/me (never Auth.js).
 */
export function AccountBadge(): ReactElement {
  const auth = useAuthSessionOptional();
  const authenticated = auth?.status === 'authenticated' && Boolean(auth.customer);
  const customer = auth?.customer;
  const href = authenticated ? '/account' : '/login';

  if (authenticated && customer) {
    const name = displayName(customer.name);
    const aria = customer.name ? `Account — ${customer.name}` : 'Account';
    const image = customer.profileImage?.trim();

    return (
      <a
        href={href}
        aria-label={aria}
        className="hidden h-11 max-w-[12rem] items-center gap-2 px-2 text-xs uppercase tracking-luxe text-muted transition-colors hover:text-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory md:inline-flex"
      >
        {image ? (
          <img
            src={image}
            alt=""
            width={28}
            height={28}
            className="h-7 w-7 shrink-0 rounded-full object-cover ring-1 ring-ink/10"
            referrerPolicy="no-referrer"
          />
        ) : (
          <span
            aria-hidden="true"
            className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-cream text-[0.65rem] font-medium tracking-normal text-ink ring-1 ring-ink/10"
          >
            {initialsFromName(customer.name)}
          </span>
        )}
        <span className="truncate normal-case tracking-wide">{name}</span>
      </a>
    );
  }

  return (
    <a
      href={href}
      aria-label="Account"
      className={cn(
        'hidden h-11 items-center px-2 text-xs uppercase tracking-luxe text-muted transition-colors hover:text-ink',
        'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory md:inline-flex',
      )}
    >
      Account
    </a>
  );
}
