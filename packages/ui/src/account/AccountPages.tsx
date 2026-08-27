'use client';

import { useEffect, useState, type FormEvent, type ReactElement } from 'react';

import type { CustomerDto, InquiryDto, PreferredContact } from '@gemstone/contracts';

import { Button, ButtonLink } from '../primitives/Button';
import { Container } from '../layout/Container';
import { cn } from '../utils/cn';
import { useAuthSession } from '../auth/AuthSessionProvider';

const fieldClass =
  'mt-2 w-full min-h-[2.75rem] rounded border border-line bg-ivory px-4 py-3 text-sm text-ink focus:border-gold focus:outline-none focus:ring-2 focus:ring-gold/30';
const labelClass = 'block text-xs uppercase tracking-luxe text-muted';

function AccountNav({ active }: { active: string }): ReactElement {
  const links = [
    { href: '/account', label: 'Dashboard' },
    { href: '/account/profile', label: 'Profile' },
    { href: '/account/wishlist', label: 'Wishlist' },
    { href: '/account/consultations', label: 'Consultations' },
    { href: '/account/settings', label: 'Settings' },
  ];
  return (
    <nav aria-label="Account" className="flex flex-wrap gap-4 border-b border-ink/10 pb-4">
      {links.map((link) => (
        <a
          key={link.href}
          href={link.href}
          aria-current={active === link.href ? 'page' : undefined}
          className={cn(
            'text-xs uppercase tracking-luxe transition-colors',
            active === link.href ? 'text-ink' : 'text-muted hover:text-ink',
          )}
        >
          {link.label}
        </a>
      ))}
    </nav>
  );
}

export function AccountDashboardView({ className }: { className?: string }): ReactElement {
  const { customer, logout } = useAuthSession();
  const [consultations, setConsultations] = useState<InquiryDto[]>([]);

  useEffect(() => {
    void fetch('/api/account/consultations', { credentials: 'same-origin' })
      .then((r) => (r.ok ? r.json() : { consultations: [] }))
      .then((data: { consultations?: InquiryDto[] }) => setConsultations(data.consultations ?? []))
      .catch(() => setConsultations([]));
  }, []);

  return (
    <div className={cn(className)}>
      <section className="border-b border-ink/10 bg-gradient-to-b from-cream/70 to-ivory">
        <Container className="py-16 sm:py-20">
          <p className="text-xs uppercase tracking-luxe text-gold">Private atelier</p>
          <h1 className="mt-4 font-serif text-4xl font-light text-ink sm:text-5xl">
            Welcome{customer?.name ? `, ${customer.name}` : ''}
          </h1>
          <p className="mt-4 max-w-2xl text-muted">
            Your saved gemstones, consultations, and preferences in one place.
          </p>
        </Container>
      </section>
      <Container className="space-y-12 py-12">
        <AccountNav active="/account" />
        <div className="grid gap-8 md:grid-cols-3">
          <div className="border border-ink/10 bg-cream/40 p-6">
            <p className="text-xs uppercase tracking-luxe text-muted">Profile</p>
            <p className="mt-3 font-serif text-xl font-light text-ink">{customer?.email}</p>
            <ButtonLink href="/account/profile" variant="outline" size="sm" className="mt-6">
              Edit profile
            </ButtonLink>
          </div>
          <div className="border border-ink/10 bg-cream/40 p-6">
            <p className="text-xs uppercase tracking-luxe text-muted">Wishlist</p>
            <p className="mt-3 font-serif text-xl font-light text-ink">Saved gemstones</p>
            <ButtonLink href="/account/wishlist" variant="outline" size="sm" className="mt-6">
              View wishlist
            </ButtonLink>
          </div>
          <div className="border border-ink/10 bg-cream/40 p-6">
            <p className="text-xs uppercase tracking-luxe text-muted">Consultations</p>
            <p className="mt-3 font-serif text-xl font-light text-ink">
              {consultations.length} recent
            </p>
            <ButtonLink href="/account/consultations" variant="outline" size="sm" className="mt-6">
              View history
            </ButtonLink>
          </div>
        </div>
        <div className="flex flex-wrap gap-3">
          <ButtonLink href="/gemstones" variant="primary" size="md">
            Browse gemstones
          </ButtonLink>
          <ButtonLink href="/consultation" variant="outline" size="md">
            Book consultation
          </ButtonLink>
          <Button type="button" variant="ghost" size="md" onClick={() => void logout().then(() => window.location.assign('/'))}>
            Sign out
          </Button>
        </div>
      </Container>
    </div>
  );
}

export function AccountProfileView({ className }: { className?: string }): ReactElement {
  const { customer, refresh } = useAuthSession();
  const [name, setName] = useState(customer?.name ?? '');
  const [phone, setPhone] = useState(customer?.phone ?? '');
  const [country, setCountry] = useState(customer?.country ?? '');
  const [preferredContact, setPreferredContact] = useState<PreferredContact | ''>(
    customer?.preferredContact ?? '',
  );
  const [newsletterOptIn, setNewsletterOptIn] = useState(customer?.newsletterOptIn === true);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    setName(customer?.name ?? '');
    setPhone(customer?.phone ?? '');
    setCountry(customer?.country ?? '');
    setPreferredContact(customer?.preferredContact ?? '');
    setNewsletterOptIn(customer?.newsletterOptIn === true);
  }, [customer]);

  async function onSubmit(event: FormEvent): Promise<void> {
    event.preventDefault();
    setSubmitting(true);
    setError(null);
    setMessage(null);
    try {
      const response = await fetch('/api/account/profile', {
        method: 'PATCH',
        credentials: 'same-origin',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          phone: phone || undefined,
          country: country || undefined,
          preferredContact: preferredContact || undefined,
          newsletterOptIn,
        }),
      });
      const data = (await response.json()) as { error?: string; customer?: CustomerDto };
      if (!response.ok) {
        setError(data.error || 'Unable to save profile.');
        return;
      }
      await refresh();
      setMessage('Profile updated.');
    } catch {
      setError('Unable to reach the server.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className={cn(className)}>
      <Container className="space-y-10 py-12">
        <AccountNav active="/account/profile" />
        <div>
          <h1 className="font-serif text-3xl font-light text-ink">Profile</h1>
          <p className="mt-2 text-muted">Update how we may reach you.</p>
        </div>
        <form onSubmit={onSubmit} className="max-w-xl space-y-6">
          <div>
            <label htmlFor="profile-name" className={labelClass}>
              Name
            </label>
            <input id="profile-name" className={fieldClass} value={name} onChange={(e) => setName(e.target.value)} required />
          </div>
          <div>
            <label className={labelClass}>Email</label>
            <p className="mt-2 text-sm text-ink">{customer?.email}</p>
          </div>
          <div>
            <label htmlFor="profile-phone" className={labelClass}>
              Phone
            </label>
            <input id="profile-phone" className={fieldClass} value={phone} onChange={(e) => setPhone(e.target.value)} />
          </div>
          <div>
            <label htmlFor="profile-country" className={labelClass}>
              Country
            </label>
            <input id="profile-country" className={fieldClass} value={country} onChange={(e) => setCountry(e.target.value)} />
          </div>
          <div>
            <label htmlFor="profile-contact" className={labelClass}>
              Preferred contact
            </label>
            <select
              id="profile-contact"
              className={fieldClass}
              value={preferredContact}
              onChange={(e) => setPreferredContact(e.target.value as PreferredContact | '')}
            >
              <option value="">Select</option>
              <option value="email">Email</option>
              <option value="phone">Phone</option>
              <option value="whatsapp">WhatsApp</option>
            </select>
          </div>
          <label className="flex items-center gap-3 text-sm text-ink">
            <input
              type="checkbox"
              checked={newsletterOptIn}
              onChange={(e) => setNewsletterOptIn(e.target.checked)}
            />
            Newsletter updates
          </label>
          {error ? <p className="text-sm text-red-700">{error}</p> : null}
          {message ? <p className="text-sm text-ink">{message}</p> : null}
          <Button type="submit" variant="primary" size="md" loading={submitting}>
            Save profile
          </Button>
        </form>
      </Container>
    </div>
  );
}

export function AccountWishlistView({ className }: { className?: string }): ReactElement {
  return (
    <div className={cn(className)}>
      <Container className="space-y-10 py-12">
        <AccountNav active="/account/wishlist" />
        <div>
          <h1 className="font-serif text-3xl font-light text-ink">Wishlist</h1>
          <p className="mt-2 max-w-xl text-muted">
            Your favourites sync when you are signed in. Open the full wishlist experience anytime.
          </p>
          <ButtonLink href="/wishlist" variant="primary" size="md" className="mt-8">
            Open wishlist
          </ButtonLink>
        </div>
      </Container>
    </div>
  );
}

export function AccountConsultationsView({ className }: { className?: string }): ReactElement {
  const [items, setItems] = useState<InquiryDto[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    void fetch('/api/account/consultations', { credentials: 'same-origin' })
      .then((r) => (r.ok ? r.json() : { consultations: [] }))
      .then((data: { consultations?: InquiryDto[] }) => setItems(data.consultations ?? []))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className={cn(className)}>
      <Container className="space-y-10 py-12">
        <AccountNav active="/account/consultations" />
        <div>
          <h1 className="font-serif text-3xl font-light text-ink">Consultations</h1>
          <p className="mt-2 text-muted">Recent enquiry and consultation requests linked to your email.</p>
        </div>
        {loading ? (
          <p className="text-sm text-muted">Loading…</p>
        ) : items.length === 0 ? (
          <div className="border border-ink/10 bg-cream/40 p-8">
            <p className="text-muted">No consultations yet.</p>
            <ButtonLink href="/consultation" variant="outline" size="sm" className="mt-6">
              Book a consultation
            </ButtonLink>
          </div>
        ) : (
          <ul className="divide-y divide-ink/10 border border-ink/10">
            {items.map((item) => (
              <li key={item.id} className="flex flex-wrap items-start justify-between gap-4 px-5 py-4">
                <div>
                  <p className="font-serif text-lg font-light text-ink">{item.referenceNumber}</p>
                  <p className="mt-1 text-xs uppercase tracking-luxe text-muted">
                    {item.inquiryType} · {item.status}
                  </p>
                </div>
                <p className="text-sm text-muted">{new Date(item.createdAt).toLocaleDateString()}</p>
              </li>
            ))}
          </ul>
        )}
      </Container>
    </div>
  );
}

export function AccountSettingsView({ className }: { className?: string }): ReactElement {
  const { customer, logout } = useAuthSession();
  return (
    <div className={cn(className)}>
      <Container className="space-y-10 py-12">
        <AccountNav active="/account/settings" />
        <div>
          <h1 className="font-serif text-3xl font-light text-ink">Settings</h1>
          <p className="mt-2 text-muted">Preferences and session controls.</p>
        </div>
        <div className="max-w-xl space-y-6 border border-ink/10 bg-cream/30 p-6">
          <p className="text-sm text-ink">
            Signed in as <strong>{customer?.email}</strong>
          </p>
          <p className="text-sm text-muted">
            Email verification is prepared for a future release ({customer?.emailVerified ? 'verified' : 'pending'}
            ).
          </p>
          <ButtonLink href="/forgot-password" variant="outline" size="sm">
            Reset password
          </ButtonLink>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => void logout().then(() => window.location.assign('/'))}
          >
            Sign out
          </Button>
        </div>
      </Container>
    </div>
  );
}
