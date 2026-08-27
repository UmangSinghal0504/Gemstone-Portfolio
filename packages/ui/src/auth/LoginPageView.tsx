'use client';

import { useMemo, type ReactElement } from 'react';

import { ButtonLink } from '../primitives/Button';
import { Container } from '../layout/Container';
import { cn } from '../utils/cn';

export interface LoginPageViewProps {
  nextPath?: string;
  className?: string;
}

/** Premium Google-first sign-in — no password form (Phase 3.9A). */
export function LoginPageView({ nextPath = '/account', className }: LoginPageViewProps): ReactElement {
  const safeNext = useMemo(() => {
    if (!nextPath.startsWith('/') || nextPath.startsWith('//')) return '/account';
    return nextPath;
  }, [nextPath]);

  const googleHref = `/api/auth/google?next=${encodeURIComponent(safeNext)}`;

  return (
    <div className={cn(className)}>
      <section className="border-b border-ink/10 bg-gradient-to-b from-cream/70 to-ivory">
        <Container className="py-16 sm:py-20">
          <p className="text-xs uppercase tracking-luxe text-gold">Account</p>
          <h1 className="mt-4 font-serif text-4xl font-light text-ink sm:text-5xl">
            Continue your journey
          </h1>
          <p className="mt-4 max-w-xl text-muted">
            Save your wishlist across devices, track consultations, and access your private
            preferences. Guests may continue browsing without signing in.
          </p>
        </Container>
      </section>
      <Container className="max-w-lg py-12">
        <div className="border border-ink/10 bg-cream/40 px-6 py-10 text-center sm:px-10">
          <p className="text-xs uppercase tracking-luxe text-muted">Secure sign-in</p>
          <p className="mt-4 font-serif text-2xl font-light text-ink">Continue with Google</p>
          <p className="mx-auto mt-3 max-w-sm text-sm text-muted">
            One tap to sync your selection. We never store a storefront password.
          </p>
          <a
            href={googleHref}
            className="mt-8 inline-flex min-h-[3.25rem] w-full items-center justify-center gap-3 border border-ink bg-ink px-6 text-xs uppercase tracking-luxe text-ivory transition-colors hover:border-charcoal hover:bg-charcoal focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-2 focus-visible:ring-offset-ivory"
          >
            <GoogleMark />
            Continue with Google
          </a>
          <div className="mt-6">
            <ButtonLink href="/gemstones" variant="ghost" size="sm">
              Continue as guest
            </ButtonLink>
          </div>
        </div>
        <p className="mt-8 text-center text-xs text-muted">
          By continuing you agree to discreet handling of your account details for private
          consultations and saved selections.
        </p>
      </Container>
    </div>
  );
}

function GoogleMark(): ReactElement {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" className="h-5 w-5">
      <path
        fill="#fff"
        d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
      />
      <path
        fill="#fff"
        d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
        opacity="0.9"
      />
      <path
        fill="#fff"
        d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
        opacity="0.85"
      />
      <path
        fill="#fff"
        d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
        opacity="0.95"
      />
    </svg>
  );
}
