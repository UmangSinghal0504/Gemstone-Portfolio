import type { CollectionDto, GemstoneCardDto, PageBlockDto } from '@gemstone/contracts';
import type { HomePageContent } from '@gemstone/ui';

import {
  blockData,
  findBlockByType,
  findBlocksByType,
  findSplitPair,
  isJournalPreviewBlock,
  parseCallToAction,
  parseFeatureGrid,
  parseHeroBlock,
  parseSectionHeader,
  parseStatsStrip,
} from './block-mappers';

/** Maps enriched CMS page layout into typed homepage content for premium components. */
export function mapHomePageContent(layout: PageBlockDto[]): HomePageContent {
  const heroBlock = findBlockByType(layout, 'heroBanner');
  const statsBlock = findBlockByType(layout, 'statsStrip');
  const featureGrids = findBlocksByType(layout, 'featureGrid');
  const trustGrid = featureGrids.find((block) => parseFeatureGrid(blockData(block)).features.length >= 6);
  const whyGrid = featureGrids.find((block) => {
    const parsed = parseFeatureGrid(blockData(block));
    return parsed.features.length > 0 && parsed.features.length < 6;
  });
  const heritagePair = findSplitPair(layout, 'mediaGallery');
  const collectionBlock = findBlockByType(layout, 'collectionShowcase');
  const gemstoneBlock = findBlockByType(layout, 'gemstoneShowcase');
  const testimonialBlock = findBlockByType(layout, 'testimonialsBlock');
  const ctaBlocks = findBlocksByType(layout, 'callToAction');
  const journalBlock = ctaBlocks.find((block) => isJournalPreviewBlock(blockData(block)));
  const finalCtaBlock = [...ctaBlocks].reverse().find((block) => !isJournalPreviewBlock(blockData(block)));

  const trustItems = statsBlock
    ? parseStatsStrip(blockData(statsBlock))
    : trustGrid
      ? parseFeatureGrid(blockData(trustGrid)).features
      : [];

  const heritageGallery = heritagePair?.gallery;
  const whyParsed = whyGrid ? parseFeatureGrid(blockData(whyGrid)) : { header: { heading: '', intro: '' }, features: [] };
  const collectionData = collectionBlock ? blockData(collectionBlock) : {};
  const gemstoneData = gemstoneBlock ? blockData(gemstoneBlock) : {};
  const testimonialData = testimonialBlock ? blockData(testimonialBlock) : {};
  const journalParsed = journalBlock ? parseCallToAction(blockData(journalBlock)) : undefined;
  const finalCtaParsed = finalCtaBlock ? parseCallToAction(blockData(finalCtaBlock)) : undefined;

  const collectionHeader = parseSectionHeader(collectionData);
  const gemstoneHeader = parseSectionHeader(gemstoneData);
  const testimonialHeader = parseSectionHeader(testimonialData);

  return {
    hero: heroBlock ? parseHeroBlock(blockData(heroBlock)) : { heading: '', subheading: '' },
    trust: { items: trustItems },
    heritage: {
      label: heritageGallery?.header.label,
      heading: heritageGallery?.header.heading ?? '',
      intro: heritageGallery?.header.intro,
      paragraphs: heritagePair?.paragraphs ?? [],
      image: heritageGallery?.image,
      cta: heritagePair?.cta,
    },
    whyChooseUs: {
      header: whyParsed.header,
      features: whyParsed.features,
    },
    featuredCollections: {
      header: collectionHeader,
      collections: Array.isArray(collectionData.collections) ? (collectionData.collections as CollectionDto[]) : [],
      cta:
        collectionData.buttonLabel && collectionData.buttonURL
          ? {
              label: String(collectionData.buttonLabel),
              href: String(collectionData.buttonURL),
              variant: 'outline',
            }
          : undefined,
    },
    featuredGemstones: {
      header: gemstoneHeader,
      gemstones: Array.isArray(gemstoneData.gemstones) ? (gemstoneData.gemstones as GemstoneCardDto[]) : [],
      cta:
        gemstoneData.buttonLabel && gemstoneData.buttonURL
          ? {
              label: String(gemstoneData.buttonLabel),
              href: String(gemstoneData.buttonURL),
              variant: 'outline',
            }
          : undefined,
    },
    journal: {
      header: {
        label: journalParsed?.label,
        heading: journalParsed?.heading ?? '',
        intro: journalParsed?.body,
      },
      cta: journalParsed?.buttons[0],
    },
    testimonials: {
      header: testimonialHeader,
      testimonials: Array.isArray(testimonialData.testimonials) ? testimonialData.testimonials : [],
    },
    finalCta: {
      label: finalCtaParsed?.label,
      heading: finalCtaParsed?.heading ?? '',
      body: finalCtaParsed?.body,
      buttons: finalCtaParsed?.buttons ?? [],
    },
  };
}
