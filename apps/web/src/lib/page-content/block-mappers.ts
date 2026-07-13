import type { MediaAssetDto, PageBlockDto } from '@gemstone/contracts';

export type MappedCtaButton = {
  label: string;
  href: string;
  variant?: 'primary' | 'secondary' | 'outline';
};

export type MappedFeatureCard = {
  title: string;
  description?: string;
  icon?: MediaAssetDto;
};

export type MappedHeroContent = {
  label?: string;
  heading: string;
  subheading?: string;
  background?: MediaAssetDto;
  overlay?: boolean;
  ctas?: MappedCtaButton[];
};

export type MappedSectionHeader = {
  label?: string;
  heading: string;
  intro?: string;
};

function asString(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value : undefined;
}

function asRecord(value: unknown): Record<string, unknown> {
  return value && typeof value === 'object' ? (value as Record<string, unknown>) : {};
}

function asMedia(value: unknown): MediaAssetDto | undefined {
  if (!value || typeof value !== 'object' || !('id' in value)) return undefined;
  return value as MediaAssetDto;
}

export function blockData(block: PageBlockDto): Record<string, unknown> {
  return block.data;
}

export function parseHeadingParts(heading: string | undefined): { label?: string; title: string } {
  if (!heading) return { title: '' };
  const parts = heading.split('::').map((part) => part.trim());
  if (parts.length >= 2) {
    return { label: parts[0], title: parts.slice(1).join('::') };
  }
  return { title: heading };
}

export function htmlToParagraphs(html: string | undefined): string[] {
  if (!html) return [];
  return html
    .replace(/<br\s*\/?>/gi, '\n')
    .replace(/<\/p>/gi, '\n')
    .replace(/<[^>]+>/g, '')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);
}

export function parseHeroBlock(data: Record<string, unknown>): MappedHeroContent {
  const heading = String(data.heading ?? '');
  const { label, title } = parseHeadingParts(heading);
  const ctas = Array.isArray(data.ctas)
    ? data.ctas
        .filter((item): item is Record<string, unknown> => !!item && typeof item === 'object')
        .map((cta) => ({
          label: String(cta.label ?? ''),
          href: String(cta.url ?? '#'),
          variant: (asString(cta.style) === 'secondary' ? 'outline' : 'secondary') as MappedCtaButton['variant'],
        }))
        .filter((cta) => cta.label)
    : [];

  return {
    label,
    heading: title || heading,
    subheading: asString(data.subheading),
    background: asMedia(data.background),
    overlay: data.overlay !== false,
    ctas,
  };
}

export function parseSectionHeader(data: Record<string, unknown>): MappedSectionHeader {
  const heading = asString(data.heading);
  const { label, title } = parseHeadingParts(heading);
  return {
    label,
    heading: title || heading || '',
    intro: asString(data.subheading) ?? asString(data.body),
  };
}

export function parseFeatureGrid(data: Record<string, unknown>): { header: MappedSectionHeader; features: MappedFeatureCard[] } {
  const header = parseSectionHeader(data);
  const features = Array.isArray(data.features)
    ? data.features
        .map((item) => {
          const feature = asRecord(item);
          return {
            title: String(feature.title ?? ''),
            description: asString(feature.description),
            icon: asMedia(feature.icon),
          };
        })
        .filter((feature) => feature.title)
    : [];

  return { header, features };
}

export function parseStatsStrip(data: Record<string, unknown>): MappedFeatureCard[] {
  const stats = Array.isArray(data.stats) ? data.stats : [];
  return stats
    .map((item) => {
      const stat = asRecord(item);
      return {
        title: String(stat.label ?? ''),
        description: String(stat.value ?? ''),
      };
    })
    .filter((item) => item.title);
}

export function parseFaqTimeline(data: Record<string, unknown>): { header: MappedSectionHeader; items: { year: string; title: string; description: string }[] } {
  const header = parseSectionHeader(data);
  const items = Array.isArray(data.items)
    ? data.items
        .map((item) => {
          const faq = asRecord(item);
          const question = String(faq.question ?? '');
          const answer = String(faq.answer ?? '');
          const [yearPart, ...titleParts] = question.split('|').map((part) => part.trim());
          if (titleParts.length > 0 && yearPart) {
            return { year: yearPart, title: titleParts.join(' | '), description: answer };
          }
          return { year: question, title: question, description: answer };
        })
        .filter((item): item is { year: string; title: string; description: string } => Boolean(item.year))
    : [];

  return { header, items };
}

/** FAQ block as Q&A pairs (consultation / editorial use). */
export function parseFaq(data: Record<string, unknown>): {
  header: MappedSectionHeader;
  items: Array<{ question: string; answer: string }>;
} {
  const header = parseSectionHeader(data);
  const items = Array.isArray(data.items)
    ? data.items
        .map((item) => {
          const faq = asRecord(item);
          return {
            question: String(faq.question ?? '').trim(),
            answer: String(faq.answer ?? '').trim(),
          };
        })
        .filter((item) => item.question)
    : [];

  return { header, items };
}

export function parseCallToAction(data: Record<string, unknown>): {
  label?: string;
  heading: string;
  body?: string;
  buttons: MappedCtaButton[];
} {
  const heading = String(data.heading ?? '');
  const { label, title } = parseHeadingParts(heading);
  const button: MappedCtaButton | undefined =
    asString(data.buttonLabel) && asString(data.buttonURL)
      ? { label: String(data.buttonLabel), href: String(data.buttonURL), variant: 'secondary' }
      : undefined;

  return {
    label,
    heading: title || heading,
    body: asString(data.body),
    buttons: button ? [button] : [],
  };
}

export function parseRichText(data: Record<string, unknown>): { html: string } {
  return { html: String(data.contentHtml ?? '') };
}

export function parseMediaGallery(data: Record<string, unknown>): { header: MappedSectionHeader; image?: MediaAssetDto } {
  const header = parseSectionHeader(data);
  const images = Array.isArray(data.images)
    ? data.images.map(asMedia).filter((image): image is NonNullable<typeof image> => image != null)
    : [];

  return { header, image: images[0] };
}

export function parseContactInfo(data: Record<string, unknown>): MappedSectionHeader {
  const heading = asString(data.heading);
  const { label, title } = parseHeadingParts(heading);
  return {
    label,
    heading: title || heading || '',
    intro: asString(data.body),
  };
}

export function isJournalPreviewBlock(data: Record<string, unknown>): boolean {
  const url = asString(data.buttonURL);
  return url === '/journal' || asString(data.buttonLabel)?.toLowerCase() === 'read journal';
}

export function findBlocksByType(layout: PageBlockDto[], type: string): PageBlockDto[] {
  return layout.filter((block) => block.type === type);
}

export function findBlockByType(layout: PageBlockDto[], type: string): PageBlockDto | undefined {
  return layout.find((block) => block.type === type);
}

export function findSplitPair(
  layout: PageBlockDto[],
  primary: 'mediaGallery' | 'richText',
): { gallery: ReturnType<typeof parseMediaGallery>; paragraphs: string[]; cta?: MappedCtaButton } | undefined {
  for (let index = 0; index < layout.length - 1; index += 1) {
    const block = layout[index];
    const next = layout[index + 1];
    if (!block || !next) continue;

    if (primary === 'mediaGallery' && block.type === 'mediaGallery' && next.type === 'richText') {
      const gallery = parseMediaGallery(blockData(block));
      const rich = parseRichText(blockData(next));
      const third = layout[index + 2];
      const cta =
        third?.type === 'callToAction' ? parseCallToAction(blockData(third)).buttons[0] : undefined;
      return { gallery, paragraphs: htmlToParagraphs(rich.html), cta };
    }

    if (primary === 'richText' && block.type === 'richText' && next.type === 'mediaGallery') {
      const rich = parseRichText(blockData(block));
      const gallery = parseMediaGallery(blockData(next));
      return { gallery, paragraphs: htmlToParagraphs(rich.html) };
    }
  }

  return undefined;
}
