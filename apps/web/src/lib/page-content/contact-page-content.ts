import type { PageBlockDto } from '@gemstone/contracts';
import type { ContactPageContent } from '@gemstone/ui';

import {
  blockData,
  findBlockByType,
  findBlocksByType,
  parseCallToAction,
  parseContactInfo,
  parseHeroBlock,
  parseRichText,
} from './block-mappers';

/** Maps enriched CMS page layout into typed contact page content for premium components. */
export function mapContactPageContent(layout: PageBlockDto[]): ContactPageContent {
  const heroBlock = findBlockByType(layout, 'heroBanner');
  const introBlock = findBlockByType(layout, 'richText');
  const contactInfoBlocks = findBlocksByType(layout, 'contactInfo');
  const ctaBlock = [...findBlocksByType(layout, 'callToAction')].pop();

  const introRich = introBlock ? parseRichText(blockData(introBlock)) : { html: '' };
  const inquiryBlock = contactInfoBlocks[0];
  const hoursBlock = contactInfoBlocks[1];
  const locationBlock = contactInfoBlocks[2];
  const ctaParsed = ctaBlock ? parseCallToAction(blockData(ctaBlock)) : undefined;

  const inquiry = inquiryBlock ? parseContactInfo(blockData(inquiryBlock)) : { heading: '', intro: '' };
  const hours = hoursBlock ? parseContactInfo(blockData(hoursBlock)) : { heading: '', intro: '' };
  const location = locationBlock ? parseContactInfo(blockData(locationBlock)) : { heading: '', intro: '' };

  return {
    hero: heroBlock ? parseHeroBlock(blockData(heroBlock)) : { heading: '', subheading: '' },
    introduction: {
      heading: '',
      html: introRich.html || undefined,
    },
    inquiry: {
      heading: inquiry.heading,
      body: inquiry.intro,
    },
    businessHours: {
      heading: hours.heading,
      body: hours.intro,
    },
    location: {
      heading: location.heading,
      body: location.intro,
    },
    consultationCta: {
      label: ctaParsed?.label,
      heading: ctaParsed?.heading ?? '',
      body: ctaParsed?.body,
      buttons: ctaParsed?.buttons ?? [],
    },
  };
}
