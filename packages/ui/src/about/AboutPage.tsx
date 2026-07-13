import type { ReactElement } from 'react';

import type { AboutPageContentProps } from '../content/types';
import { AboutBrandStory } from './AboutBrandStory';
import { AboutCertificationProcess } from './AboutCertificationProcess';
import { AboutConsultationCta } from './AboutConsultationCta';
import { AboutHeritageTimeline } from './AboutHeritageTimeline';
import { AboutHero } from './AboutHero';
import { AboutInvestmentPhilosophy } from './AboutInvestmentPhilosophy';
import { AboutOurValues } from './AboutOurValues';
import { AboutWhyJaipur } from './AboutWhyJaipur';

/** Premium About page composition — React owns layout and section order. */
export function AboutPage({ content }: AboutPageContentProps): ReactElement {
  return (
    <article>
      <AboutHero hero={content.hero} />
      <AboutBrandStory content={content.brandStory} />
      <AboutHeritageTimeline content={content.timeline} />
      <AboutWhyJaipur content={content.whyJaipur} />
      <AboutOurValues content={content.values} />
      <AboutCertificationProcess content={content.certification} />
      <AboutInvestmentPhilosophy content={content.investment} />
      <AboutConsultationCta content={content.consultationCta} />
    </article>
  );
}
