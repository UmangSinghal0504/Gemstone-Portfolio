import { describe, expect, it } from 'vitest';

import { mapBlogPost, mapBlogPostCard } from './editorial.mapper';
import { assertNoPayloadInternals } from './test-helpers';

describe('editorial mappers', () => {
  it('maps published BlogPostDto with Lexical contentHtml and no Payload internals', () => {
    const dto = mapBlogPost({
      id: 5,
      _status: 'published',
      createdBy: 1,
      title: 'The Art of Sapphires',
      slug: 'art-of-sapphires',
      excerpt: 'A deep dive into hue and clarity.',
      content: {
        root: {
          type: 'root',
          children: [
            {
              type: 'paragraph',
              children: [{ type: 'text', text: 'Fine gemstones tell a story.', version: 1 }],
              version: 1,
            },
          ],
          direction: 'ltr',
          format: '',
          indent: 0,
          version: 1,
        },
      },
      seo: { metaTitle: 'Sapphires', metaDescription: 'Editorial', noIndex: false },
    });

    expect(dto?.contentHtml).toContain('Fine gemstones tell a story.');
    expect(dto?.seo?.metaTitle).toBe('Sapphires');
    assertNoPayloadInternals(dto);
  });

  it('maps BlogPostCardDto without Payload internal fields', () => {
    const card = mapBlogPostCard({
      id: 6,
      _status: 'published',
      title: 'Emerald Origins',
      slug: 'emerald-origins',
      excerpt: 'From mine to atelier.',
      publishedAt: '2026-01-15T10:00:00.000Z',
    });

    expect(card?.slug).toBe('emerald-origins');
    assertNoPayloadInternals(card);
  });

  it('does not expose draft-only fields when mapping a published-shaped doc', () => {
    const dto = mapBlogPost({
      id: 7,
      title: 'Draft Post',
      slug: 'draft-post',
      _status: 'draft',
    });

    expect(dto?.title).toBe('Draft Post');
    assertNoPayloadInternals(dto);
  });
});
