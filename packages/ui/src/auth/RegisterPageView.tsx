'use client';

import type { ReactElement } from 'react';

import { ButtonLink } from '../primitives/Button';
import { Container } from '../layout/Container';
import { cn } from '../utils/cn';

/** Registration is Google-only — password accounts are retired. */
export function RegisterPageView({ className }: { className?: string }): ReactElement {
  return (
    <div className={cn(className)}>
      <section className="border-b border-ink/10 bg-gradient-to-b from-cream/70 to-ivory">
        <Container className="py-16 sm:py-20">
          <p className="text-xs uppercase tracking-luxe text-gold">Account</p>
          <h1 className="mt-4 font-serif text-4xl font-light text-ink sm:text-5xl">Create account</h1>
          <p className="mt-4 max-w-xl text-muted">
            Accounts are created securely with Google Sign-In — no password to remember.
          </p>
        </Container>
      </section>
      <Container className="max-w-lg py-12 text-center">
        <ButtonLink href="/login" variant="primary" size="lg" className="w-full">
          Continue with Google
        </ButtonLink>
        <div className="mt-6">
          <ButtonLink href="/gemstones" variant="ghost" size="sm">
            Continue as guest
          </ButtonLink>
        </div>
      </Container>
    </div>
  );
}
