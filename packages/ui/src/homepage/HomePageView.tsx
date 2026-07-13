import type { ReactElement } from 'react';

import type { HomePageViewProps } from '../content/types';
import { FeaturedCollections } from './FeaturedCollections';
import { FeaturedGemstones } from './FeaturedGemstones';
import { HeritageSection } from './HeritageSection';
import { HomeHero } from './HomeHero';
import { HomepageFinalCta } from './HomepageFinalCta';
import { HomepageTestimonials } from './HomepageTestimonials';
import { JournalPreview } from './JournalPreview';
import { TrustStrip } from './TrustStrip';
import { WhyChooseUs } from './WhyChooseUs';

/** Premium homepage composition — React owns layout and section order. */
export function HomePageView({ content, journalPosts }: HomePageViewProps): ReactElement {
  return (
    <article>
      <HomeHero hero={content.hero} />
      <TrustStrip content={content.trust} />
      <HeritageSection content={content.heritage} />
      <WhyChooseUs content={content.whyChooseUs} />
      <FeaturedCollections
        collections={content.featuredCollections.collections}
        header={content.featuredCollections.header}
        cta={content.featuredCollections.cta}
      />
      <FeaturedGemstones
        gemstones={content.featuredGemstones.gemstones}
        header={content.featuredGemstones.header}
        cta={content.featuredGemstones.cta}
      />
      <JournalPreview posts={journalPosts} header={content.journal.header} cta={content.journal.cta} />
      <HomepageTestimonials
        testimonials={content.testimonials.testimonials}
        header={content.testimonials.header}
      />
      <HomepageFinalCta content={content.finalCta} />
    </article>
  );
}
