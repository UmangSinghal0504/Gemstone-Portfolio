import type { PageBlockDto } from '@gemstone/contracts';
import type { ConsultationPageContent } from '@gemstone/ui';
import { DEFAULT_CONSULTATION_CONTENT } from '@gemstone/ui';

import {
  blockData,
  findBlockByType,
  findBlocksByType,
  parseCallToAction,
  parseFeatureGrid,
  parseHeroBlock,
  parseFaq,
} from './block-mappers';

/** Maps optional CMS `consultation` page blocks onto consultation content, with luxury defaults. */
export function mapConsultationPageContent(layout: PageBlockDto[] | null | undefined): ConsultationPageContent {
  const base = DEFAULT_CONSULTATION_CONTENT;
  if (!layout || layout.length === 0) return base;

  const heroBlock = findBlockByType(layout, 'heroBanner');
  const featureGrids = findBlocksByType(layout, 'featureGrid');
  const faqBlock = findBlockByType(layout, 'faq');
  const ctaBlock = [...findBlocksByType(layout, 'callToAction')].pop();

  const why = featureGrids[0] ? parseFeatureGrid(blockData(featureGrids[0])) : undefined;
  const benefits = featureGrids[1] ? parseFeatureGrid(blockData(featureGrids[1])) : undefined;
  const next = featureGrids[2] ? parseFeatureGrid(blockData(featureGrids[2])) : undefined;
  const faq = faqBlock ? parseFaq(blockData(faqBlock)) : undefined;
  const cta = ctaBlock ? parseCallToAction(blockData(ctaBlock)) : undefined;

  return {
    hero: heroBlock ? { ...base.hero, ...parseHeroBlock(blockData(heroBlock)) } : base.hero,
    whyConsult: why
      ? {
          header: {
            label: why.header.label || base.whyConsult.header.label,
            heading: why.header.heading || base.whyConsult.header.heading,
            intro: why.header.intro || base.whyConsult.header.intro,
          },
          items: why.features.length > 0 ? why.features : base.whyConsult.items,
        }
      : base.whyConsult,
    benefits: benefits
      ? {
          header: {
            label: benefits.header.label || base.benefits.header.label,
            heading: benefits.header.heading || base.benefits.header.heading,
            intro: benefits.header.intro || base.benefits.header.intro,
          },
          items: benefits.features.length > 0 ? benefits.features : base.benefits.items,
        }
      : base.benefits,
    whatHappensNext: next
      ? {
          header: {
            label: next.header.label || base.whatHappensNext.header.label,
            heading: next.header.heading || base.whatHappensNext.header.heading,
            intro: next.header.intro || base.whatHappensNext.header.intro,
          },
          steps: next.features.length > 0 ? next.features : base.whatHappensNext.steps,
        }
      : base.whatHappensNext,
    faq: faq
      ? {
          header: {
            label: faq.header.label || base.faq.header.label,
            heading: faq.header.heading || base.faq.header.heading,
          },
          items: faq.items.length > 0 ? faq.items : base.faq.items,
        }
      : base.faq,
    closingCta: cta
      ? {
          label: cta.label || base.closingCta.label,
          heading: cta.heading || base.closingCta.heading,
          body: cta.body || base.closingCta.body,
          buttons: cta.buttons.length > 0 ? cta.buttons : base.closingCta.buttons,
        }
      : base.closingCta,
    formIntro: base.formIntro,
  };
}
