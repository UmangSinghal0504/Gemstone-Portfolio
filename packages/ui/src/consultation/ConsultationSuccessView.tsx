import type { CSSProperties, ReactElement } from 'react';

import { Container } from '../layout/Container';
import { ButtonLink } from '../primitives/Button';
import { cn } from '../utils/cn';
import { buildWhatsAppConsultationLink, type WhatsAppConsultationContext } from './whatsapp';

export interface ConsultationSuccessViewProps {
  referenceNumber: string;
  name?: string;
  whatsappNumber?: string;
  whatsappContext?: WhatsAppConsultationContext;
  expectedResponse?: string;
}

/** Luxury confirmation after consultation enquiry. */
export function ConsultationSuccessView({
  referenceNumber,
  name,
  whatsappNumber,
  whatsappContext,
  expectedResponse = 'A specialist will respond within one business day.',
}: ConsultationSuccessViewProps): ReactElement {
  const waHref = buildWhatsAppConsultationLink(whatsappNumber, {
    ...whatsappContext,
    name: whatsappContext?.name ?? name,
    referenceNumber,
  });

  return (
    <article className="bg-ivory">
      <section className="relative overflow-hidden bg-ink text-ivory">
        <div
          className="absolute inset-0 opacity-50"
          aria-hidden
          style={
            {
              backgroundImage:
                'radial-gradient(ellipse at 30% 0%, rgba(184,149,106,0.3), transparent 55%)',
            } satisfies CSSProperties
          }
        />
        <Container as="div" className="relative py-20 text-center lg:py-28">
          <p className="text-xs uppercase tracking-luxe text-gold">Confirmed</p>
          <h1 className="mx-auto mt-4 max-w-3xl font-serif text-[clamp(2.25rem,4vw,3.5rem)] font-light">
            {name ? `Thank you, ${name}` : 'Thank you'}
          </h1>
          <p className="mx-auto mt-5 max-w-xl text-base leading-relaxed text-ivory/80 sm:text-lg">
            Your private consultation request has been received. Your reference number is{' '}
            <span className="text-gold">{referenceNumber}</span>.
          </p>
          <p className="mx-auto mt-4 max-w-xl text-sm text-ivory/65">{expectedResponse}</p>
        </Container>
      </section>

      <Container as="div" className="py-16 text-center lg:py-20">
        <div className="mx-auto flex max-w-xl flex-col items-center gap-4 sm:flex-row sm:justify-center">
          {waHref ? (
            <ButtonLink href={waHref} variant="secondary" size="lg" className="min-w-[14rem]" target="_blank" rel="noreferrer">
              Continue on WhatsApp
            </ButtonLink>
          ) : null}
          <ButtonLink href="/collections" variant="outline" size="lg" className="min-w-[14rem]">
            Back to Collections
          </ButtonLink>
          <ButtonLink href="/journal" variant="ghost" size="lg" className="min-w-[14rem]">
            Explore Journal
          </ButtonLink>
        </div>
        <p className={cn('mx-auto mt-10 max-w-lg text-sm text-muted')}>
          Keep your reference number for correspondence. If anything changes before we reply, simply
          mention it when we connect.
        </p>
      </Container>
    </article>
  );
}
