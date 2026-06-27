import { describe, expect, it, vi } from 'vitest';

import { createPayloadEditorialRepository } from '../repositories/editorial.repository';
import type { ContentTransport } from '../transport/content-transport.port';

describe('PayloadEditorialRepository', () => {
  it('queries only published blog posts for public list', async () => {
    const findMany = vi.fn(async () => []);
    const transport = { findMany, findOne: vi.fn(async () => null) } as unknown as ContentTransport;
    const repo = createPayloadEditorialRepository(transport);

    await repo.listBlogPosts({ limit: 5 });

    expect(findMany).toHaveBeenCalledWith(
      'blog-posts',
      expect.objectContaining({
        where: { _status: { equals: 'published' } },
      }),
    );
  });

  it('returns null for draft blog posts (published filter on findOne)', async () => {
    const findOne = vi.fn(async () => null);
    const transport = { findMany: vi.fn(async () => []), findOne } as unknown as ContentTransport;
    const repo = createPayloadEditorialRepository(transport);

    const post = await repo.findBlogPostBySlug('draft-post');

    expect(post).toBeNull();
    expect(findOne).toHaveBeenCalledWith(
      'blog-posts',
      expect.objectContaining({
        where: {
          and: [{ _status: { equals: 'published' } }, { slug: { equals: 'draft-post' } }],
        },
      }),
    );
  });

  it('maps published blog post when transport returns a document', async () => {
    const findOne = vi.fn(async () => ({
      id: 1,
      _status: 'published',
      title: 'Published Post',
      slug: 'published-post',
      content: {
        root: {
          type: 'root',
          children: [
            {
              type: 'paragraph',
              children: [{ type: 'text', text: 'Hello journal', version: 1 }],
              version: 1,
            },
          ],
          direction: 'ltr',
          format: '',
          indent: 0,
          version: 1,
        },
      },
    }));
    const transport = { findMany: vi.fn(async () => []), findOne } as unknown as ContentTransport;
    const repo = createPayloadEditorialRepository(transport);

    const post = await repo.findBlogPostBySlug('published-post');

    expect(post?.title).toBe('Published Post');
    expect(post?.contentHtml).toContain('Hello journal');
  });
});
