import type {
  ConsultationPurpose,
  InquirySource,
  PreferredContact,
} from '@gemstone/contracts';

import type {
  CtaButton,
  FeatureCardContent,
  FinalCtaContent,
  HeroContent,
  SectionHeader,
} from '../content/types';

export type ConsultationFaqItem = {
  question: string;
  answer: string;
};

export type ConsultationPageContent = {
  hero: HeroContent;
  whyConsult: {
    header: SectionHeader;
    items: FeatureCardContent[];
  };
  benefits: {
    header: SectionHeader;
    items: FeatureCardContent[];
  };
  whatHappensNext: {
    header: SectionHeader;
    steps: FeatureCardContent[];
  };
  faq: {
    header: SectionHeader;
    items: ConsultationFaqItem[];
  };
  closingCta: FinalCtaContent;
  formIntro?: {
    label?: string;
    heading: string;
    body?: string;
  };
};

export type ConsultationContext = {
  inquirySource?: InquirySource;
  sourcePath?: string;
  sourceSearchQuery?: string;
  sourceGemstoneSlug?: string;
  sourceCollectionSlug?: string;
  gemstoneId?: string;
  collectionId?: string;
  gemstoneName?: string;
  collectionName?: string;
  referenceCode?: string;
  comparedGemstoneIds?: string[];
  comparedGemstoneSlugs?: string[];
  comparedGemstoneNames?: string[];
  utmSource?: string;
  utmMedium?: string;
  utmCampaign?: string;
};

export type ConsultationFormDefaults = {
  preferredGemstone?: string;
  preferredCollection?: string;
  referenceCode?: string;
  consultationPurpose?: ConsultationPurpose;
  preferredContact?: PreferredContact;
};

export const DEFAULT_CONSULTATION_CONTENT: ConsultationPageContent = {
  hero: {
    label: 'Private Concierge',
    heading: 'Request a Private Consultation',
    subheading:
      'A discreet conversation with our specialists — curated for collectors, families, and those seeking investment-grade stones.',
  },
  whyConsult: {
    header: {
      label: 'Why Consult',
      heading: 'Guidance before commitment',
      intro: 'A private consultation brings clarity to provenance, quality, and long-term value.',
    },
    items: [
      {
        title: 'Specialist counsel',
        description: 'Speak directly with experts who understand rarity, origin, and certification.',
      },
      {
        title: 'Confidential by design',
        description: 'Every enquiry is handled with discretion — never a public marketplace form.',
      },
      {
        title: 'Curated next steps',
        description: 'We prepare comparisons, certificates, and viewing options tailored to you.',
      },
    ],
  },
  benefits: {
    header: {
      label: 'The Experience',
      heading: 'What you receive',
    },
    items: [
      {
        title: 'Provenance review',
        description: 'Origin, treatment disclosure, and laboratory documentation explained clearly.',
      },
      {
        title: 'Investment perspective',
        description: 'Thoughtful guidance on rarity, demand, and holding quality — without pressure.',
      },
      {
        title: 'Personal shortlist',
        description: 'Selected stones and collections matched to your purpose and preferences.',
      },
    ],
  },
  whatHappensNext: {
    header: {
      label: 'After You Enquire',
      heading: 'What happens next',
    },
    steps: [
      {
        title: 'Confirmation',
        description: 'You receive a reference number and acknowledgement within moments.',
      },
      {
        title: 'Specialist review',
        description: 'Our team studies your brief, selections, and preferred contact method.',
      },
      {
        title: 'Private response',
        description: 'Expect a thoughtful reply within one business day — email, phone, or WhatsApp.',
      },
    ],
  },
  faq: {
    header: {
      label: 'FAQ',
      heading: 'Common questions',
    },
    items: [
      {
        question: 'Is a consultation complimentary?',
        answer:
          'Yes. Private consultations are complimentary and carry no obligation to purchase.',
      },
      {
        question: 'How quickly will you respond?',
        answer: 'We aim to respond within one business day, often sooner for time-sensitive requests.',
      },
      {
        question: 'Can I discuss stones I have already compared?',
        answer:
          'Absolutely. Share your compare list or reference codes and we will review them together.',
      },
      {
        question: 'Do you offer WhatsApp consultations?',
        answer:
          'Yes. Prefer WhatsApp and we will continue the conversation there with full discretion.',
      },
    ],
  },
  closingCta: {
    label: 'Begin',
    heading: 'Ready when you are',
    body: 'Share a few details and we will arrange a private consultation at a time that suits you.',
    buttons: [
      { label: 'Start consultation', href: '#consultation-form', variant: 'secondary' },
      { label: 'Browse collections', href: '/collections', variant: 'outline' },
    ] satisfies CtaButton[],
  },
  formIntro: {
    label: 'Appointment',
    heading: 'Tell us how we may assist',
    body: 'Three brief steps — then a specialist will follow up personally.',
  },
};
