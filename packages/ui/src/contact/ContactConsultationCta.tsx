import type { CSSProperties, ReactElement } from 'react';

import type { SiteSettingsDto } from '@gemstone/contracts';

import type { CtaButton } from '../content/types';
import { Container } from '../layout/Container';
import { ButtonLink } from '../primitives/Button';
import { cn } from '../utils/cn';

export interface ContactConsultationCtaProps {
  contact?: SiteSettingsDto['contact'];
  heading?: string;
  body?: string;
  buttons?: CtaButton[];
}

function whatsappHref(value: string): string {
  const digits = value.replace(/\D/g, '');
  return digits ? `https://wa.me/${digits}` : value;
}

/** Luxury closing CTA for the Contact page. */
export function ContactConsultationCta({
  contact,
  heading,
  body,
  buttons,
}: ContactConsultationCtaProps): ReactElement {
  const defaultButtons: CtaButton[] = [
    contact?.whatsapp
      ? { label: 'WhatsApp Consultation', href: whatsappHref(contact.whatsapp), variant: 'secondary' }
      : { label: 'WhatsApp Consultation', href: '/contact', variant: 'secondary' },
    contact?.email
      ? { label: 'Email Us', href: `mailto:${contact.email}`, variant: 'outline' }
      : { label: 'Email Us', href: '/contact', variant: 'outline' },
  ];
  const resolvedButtons = buttons && buttons.length > 0 ? buttons : defaultButtons;

  return (
    <section aria-labelledby="contact-cta-heading" className="bg-ink text-ivory">
      <Container as="div" className="py-16 text-center lg:py-24">
        <p className="text-xs uppercase tracking-luxe text-gold">Private Consultation</p>
        <h2
          id="contact-cta-heading"
          className={cn(
            'mx-auto mt-4 max-w-3xl font-serif text-[clamp(2rem,3.8vw,3rem)] font-light leading-[1.12] text-ivory',
            'motion-safe:animate-fade-up motion-reduce:animate-none',
          )}
        >
          {heading ?? 'Speak with our experts today'}
        </h2>
        <p
          className={cn(
            'mx-auto mt-6 max-w-xl text-base leading-relaxed text-ivory/75 sm:text-lg',
            'motion-safe:animate-fade-up motion-reduce:animate-none',
          )}
          style={{ animationDelay: '100ms' } satisfies CSSProperties}
        >
          {body ??
            'For immediate assistance, reach us directly. We respond to every enquiry with care and discretion.'}
        </p>
        <div
          className={cn(
            'mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-5',
            'motion-safe:animate-fade-up motion-reduce:animate-none',
          )}
          style={{ animationDelay: '180ms' } satisfies CSSProperties}
        >
          {resolvedButtons.map((button, index) => (
            <ButtonLink
              key={`${button.label}-${index}`}
              href={button.href}
              variant={button.variant ?? (index === 0 ? 'secondary' : 'outline')}
              size="lg"
              className={cn(
                'min-w-[14rem] focus-visible:ring-offset-ink',
                button.variant === 'outline' &&
                  'border-ivory/50 text-ivory hover:border-gold hover:bg-gold/10 hover:text-ivory',
              )}
              {...(button.href.startsWith('http') || button.href.startsWith('mailto')
                ? { target: '_blank', rel: 'noopener noreferrer' }
                : {})}
            >
              {button.label}
            </ButtonLink>
          ))}
        </div>
      </Container>
    </section>
  );
}
