import type {
  BlogPostCardDto,
  CollectionDto,
  GemstoneCardDto,
  MediaAssetDto,
  TestimonialDto,
} from '@gemstone/contracts';

/** CMS-agnostic content props — premium components never parse blocks. */

export type CtaButton = {
  label: string;
  href: string;
  variant?: 'primary' | 'secondary' | 'outline';
};

export type SectionHeader = {
  label?: string;
  heading: string;
  intro?: string;
};

export type HeroContent = {
  label?: string;
  heading: string;
  subheading?: string;
  background?: MediaAssetDto;
  overlay?: boolean;
  ctas?: CtaButton[];
};

export type FeatureCardContent = {
  title: string;
  description?: string;
  icon?: MediaAssetDto;
};

export type TrustStripContent = {
  items: FeatureCardContent[];
};

export type HeritageContent = {
  label?: string;
  heading: string;
  intro?: string;
  paragraphs: string[];
  image?: MediaAssetDto;
  cta?: CtaButton;
};

export type WhyChooseUsContent = {
  header: SectionHeader;
  features: FeatureCardContent[];
};

export type TimelineItemContent = {
  year: string;
  title: string;
  description: string;
};

export type TimelineContent = {
  header: SectionHeader;
  items: TimelineItemContent[];
};

export type FinalCtaContent = {
  label?: string;
  heading: string;
  body?: string;
  buttons: CtaButton[];
};

export type SplitEditorialContent = {
  header: SectionHeader;
  paragraphs: string[];
  image?: MediaAssetDto;
  cta?: CtaButton;
};

export type ValuesContent = {
  header: SectionHeader;
  items: FeatureCardContent[];
};

export type CertificationContent = {
  header: SectionHeader;
  steps: FeatureCardContent[];
};

export type CenteredEditorialContent = {
  header?: SectionHeader;
  html?: string;
  paragraphs?: string[];
};

export type ContactIntroContent = {
  heading: string;
  body?: string;
  html?: string;
};

export type ContactSectionCopy = {
  heading?: string;
  body?: string;
};

export type HomePageContent = {
  hero: HeroContent;
  trust: TrustStripContent;
  heritage: HeritageContent;
  whyChooseUs: WhyChooseUsContent;
  featuredCollections: {
    header: SectionHeader;
    collections: CollectionDto[];
    cta?: CtaButton;
  };
  featuredGemstones: {
    header: SectionHeader;
    gemstones: GemstoneCardDto[];
    cta?: CtaButton;
  };
  journal: {
    header: SectionHeader;
    cta?: CtaButton;
  };
  testimonials: {
    header: SectionHeader;
    testimonials: TestimonialDto[];
  };
  finalCta: FinalCtaContent;
};

export type AboutPageContent = {
  hero: HeroContent;
  brandStory: SplitEditorialContent;
  timeline: TimelineContent;
  whyJaipur: SplitEditorialContent;
  values: ValuesContent;
  certification: CertificationContent;
  investment: CenteredEditorialContent;
  consultationCta: FinalCtaContent;
};

export type ContactPageContent = {
  hero: HeroContent;
  introduction: ContactIntroContent;
  inquiry: ContactSectionCopy;
  businessHours: ContactSectionCopy;
  location: ContactSectionCopy;
  consultationCta: FinalCtaContent;
};

export type HomePageViewProps = {
  content: HomePageContent;
  journalPosts: BlogPostCardDto[];
};

export type AboutPageContentProps = {
  content: AboutPageContent;
};

export type ContactPageContentProps = {
  content: ContactPageContent;
};
