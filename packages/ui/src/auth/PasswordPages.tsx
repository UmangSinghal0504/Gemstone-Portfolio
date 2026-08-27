'use client';

import type { ReactElement } from 'react';

import { ButtonLink } from '../primitives/Button';
import { Container } from '../layout/Container';
import { cn } from '../utils/cn';

export function ForgotPasswordPageView({ className }: { className?: string }): ReactElement {
  return (
    <div className={cn(className)}>
      <section className="border-b border-ink/10 bg-gradient-to-b from-cream/70 to-ivory">
        <Container className="py-16 sm:py-20">
          <p className="text-xs uppercase tracking-luxe text-gold">Account</p>
          <h1 className="mt-4 font-serif text-4xl font-light text-ink">Password reset</h1>
          <p className="mt-4 max-w-xl text-muted">
            Storefront accounts use Google Sign-In. Manage access through your Google account
            instead of a site password.
          </p>
        </Container>
      </section>
      <Container className="max-w-lg py-12">
        <ButtonLink href="/login" variant="primary" size="md">
          Continue with Google
        </ButtonLink>
      </Container>
    </div>
  );
}

export function ResetPasswordPageView({
  className,
}: {
  token?: string;
  className?: string;
}): ReactElement {
  return <ForgotPasswordPageView className={className} />;
}
