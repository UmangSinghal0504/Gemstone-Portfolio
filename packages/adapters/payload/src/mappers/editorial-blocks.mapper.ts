import {
  teamMemberDtoSchema,
  testimonialDtoSchema,
  type TeamMemberDto,
  type TestimonialDto,
} from '@gemstone/contracts';

import { mapLexicalToHtml } from './lexical.mapper';
import { mapMediaAsset } from './media.mapper';

export function mapTestimonial(raw: Record<string, unknown>): TestimonialDto | null {
  const id = raw.id != null ? String(raw.id) : undefined;
  const authorName = String(raw.authorName ?? '').trim();
  const quote = String(raw.quote ?? '').trim();
  if (!id || !authorName || !quote) return null;

  const rating = typeof raw.rating === 'number' ? raw.rating : undefined;

  return testimonialDtoSchema.parse({
    id,
    authorName,
    authorTitle: (raw.authorTitle as string | undefined) ?? undefined,
    authorPhoto: mapMediaAsset(raw.authorPhoto),
    quote,
    rating,
  });
}

export function mapTeamMember(raw: Record<string, unknown>): TeamMemberDto | null {
  const id = raw.id != null ? String(raw.id) : undefined;
  const name = String(raw.name ?? '').trim();
  const role = String(raw.role ?? '').trim();
  if (!id || !name || !role) return null;

  return teamMemberDtoSchema.parse({
    id,
    name,
    role,
    bioHtml: mapLexicalToHtml(raw.bio),
    photo: mapMediaAsset(raw.photo),
  });
}
