import type { PageBlockDto } from '@gemstone/contracts';
import type { AboutPageContent } from '@gemstone/ui';

import {
  blockData,
  findBlockByType,
  findBlocksByType,
  findSplitPair,
  htmlToParagraphs,
  parseCallToAction,
  parseFaqTimeline,
  parseFeatureGrid,
  parseHeroBlock,
  parseRichText,
  parseSectionHeader,
} from './block-mappers';

/** Maps enriched CMS page layout into typed about page content for premium components. */
export function mapAboutPageContent(layout: PageBlockDto[]): AboutPageContent {
  const heroBlock = findBlockByType(layout, 'heroBanner');
  const brandPair = findSplitPair(layout, 'richText');
  const jaipurPair = findSplitPair(layout, 'mediaGallery');
  const faqBlock = findBlockByType(layout, 'faq');
  const featureGrids = findBlocksByType(layout, 'featureGrid');
  const valuesGrid = featureGrids.find((block) => {
    const heading = parseFeatureGrid(blockData(block)).header.heading.toLowerCase();
    return !heading.includes('certification');
  });
  const certificationGrid = featureGrids.find((block) => {
    const heading = parseFeatureGrid(blockData(block)).header.heading.toLowerCase();
    return heading.includes('certification');
  });
  const richTextBlocks = findBlocksByType(layout, 'richText');
  const investmentBlock = richTextBlocks.find((block) => {
    const previousTypes = layout.slice(0, layout.indexOf(block)).map((item) => item.type);
    return previousTypes.includes('faq');
  }) ?? richTextBlocks.at(-1);
  const ctaBlock = [...findBlocksByType(layout, 'callToAction')].pop();

  const brandGallery = brandPair?.gallery;
  const jaipurGallery = jaipurPair?.gallery;
  const valuesParsed = valuesGrid ? parseFeatureGrid(blockData(valuesGrid)) : { header: { heading: '' }, features: [] };
  const certificationParsed = certificationGrid
    ? parseFeatureGrid(blockData(certificationGrid))
    : { header: { heading: '' }, features: [] };
  const timelineParsed = faqBlock ? parseFaqTimeline(blockData(faqBlock)) : { header: { heading: '' }, items: [] };
  const investmentRich = investmentBlock ? parseRichText(blockData(investmentBlock)) : { html: '' };
  const investmentHeader = investmentBlock ? parseSectionHeader(blockData(investmentBlock)) : undefined;
  const ctaParsed = ctaBlock ? parseCallToAction(blockData(ctaBlock)) : undefined;

  return {
    hero: heroBlock ? parseHeroBlock(blockData(heroBlock)) : { heading: '', subheading: '' },
    brandStory: {
      header: brandGallery?.header ?? { heading: '' },
      paragraphs: brandPair?.paragraphs ?? [],
      image: brandGallery?.image,
    },
    timeline: timelineParsed,
    whyJaipur: {
      header: jaipurGallery?.header ?? { heading: '' },
      paragraphs: jaipurPair?.paragraphs ?? [],
      image: jaipurGallery?.image,
    },
    values: {
      header: valuesParsed.header,
      items: valuesParsed.features,
    },
    certification: {
      header: certificationParsed.header,
      steps: certificationParsed.features,
    },
    investment: {
      header: investmentHeader,
      html: investmentRich.html,
      paragraphs: htmlToParagraphs(investmentRich.html),
    },
    consultationCta: {
      label: ctaParsed?.label,
      heading: ctaParsed?.heading ?? '',
      body: ctaParsed?.body,
      buttons: ctaParsed?.buttons ?? [],
    },
  };
}
