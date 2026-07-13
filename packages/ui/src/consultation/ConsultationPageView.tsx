import type { ReactElement } from 'react';

import type { SiteSettingsDto } from '@gemstone/contracts';

import { Container } from '../layout/Container';
import { ConsultationForm, type ConsultationFormProps } from './ConsultationForm';
import type {
  ConsultationContext,
  ConsultationPageContent,
} from './consultation-content';
import { ConsultationClosingCta } from './ConsultationClosingCta';
import { ConsultationFaq } from './ConsultationFaq';
import { ConsultationFeatureSection } from './ConsultationFeatureSection';
import { ConsultationHero } from './ConsultationHero';

export interface ConsultationPageViewProps {
  content: ConsultationPageContent;
  context?: ConsultationContext;
  contact?: SiteSettingsDto['contact'];
  onFormSuccess?: ConsultationFormProps['onSuccess'];
}

/** Luxury consultation page — React owns layout; CMS supplies copy when available. */
export function ConsultationPageView({
  content,
  context,
  contact,
  onFormSuccess,
}: ConsultationPageViewProps): ReactElement {
  return (
    <article>
      <ConsultationHero hero={content.hero} />
      <ConsultationFeatureSection header={content.whyConsult.header} items={content.whyConsult.items} />
      <section id="consultation-form" aria-labelledby="consultation-form-heading" className="scroll-mt-24 bg-cream">
        <Container as="div" className="py-16 lg:py-20">
          <header className="mx-auto mb-10 max-w-2xl text-center">
            {content.formIntro?.label ? (
              <p className="text-xs uppercase tracking-luxe text-gold">{content.formIntro.label}</p>
            ) : null}
            <h2 id="consultation-form-heading" className="mt-4 font-serif text-3xl font-light text-ink sm:text-4xl">
              {content.formIntro?.heading ?? 'Request a consultation'}
            </h2>
            {content.formIntro?.body ? <p className="mt-4 text-muted">{content.formIntro.body}</p> : null}
          </header>
          <div className="mx-auto max-w-3xl">
            <ConsultationForm
              context={context}
              whatsappNumber={contact?.whatsapp}
              onSuccess={onFormSuccess}
            />
          </div>
        </Container>
      </section>
      <ConsultationFeatureSection
        header={content.benefits.header}
        items={content.benefits.items}
        tone="ivory"
      />
      <ConsultationFeatureSection
        id="what-happens-next"
        header={content.whatHappensNext.header}
        items={content.whatHappensNext.steps}
        tone="cream"
      />
      <ConsultationFaq header={content.faq.header} items={content.faq.items} />
      <ConsultationClosingCta content={content.closingCta} />
    </article>
  );
}
