import type { ReactElement } from 'react';

import type { BlogPostCardDto } from '@gemstone/contracts';

import { CmsImage } from '../media/CmsImage';
import { cn } from '../utils/cn';

export interface BlogPostCardProps {
  post: BlogPostCardDto;
  className?: string;
  hrefBase?: string;
}

function formatDate(iso: string | undefined): string | undefined {
  if (!iso) return undefined;
  try {
    return new Intl.DateTimeFormat('en', { dateStyle: 'long' }).format(new Date(iso));
  } catch {
    return undefined;
  }
}

/** Journal listing card — DTO-driven. */
export function BlogPostCard({
  post,
  className,
  hrefBase = '/journal',
}: BlogPostCardProps): ReactElement {
  const href = `${hrefBase}/${post.slug}`;
  const dateLabel = formatDate(post.publishedAt);

  return (
    <article className={cn('group', className)}>
      <a href={href} className="block">
        <div className="aspect-[16/10] overflow-hidden bg-ink/5">
          {post.featuredImage ? (
            <CmsImage
              asset={post.featuredImage}
              className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-sm uppercase tracking-luxe text-muted">
              Journal
            </div>
          )}
        </div>
        <div className="mt-4 space-y-2">
          {dateLabel ? (
            <time className="text-xs uppercase tracking-luxe text-muted" dateTime={post.publishedAt}>
              {dateLabel}
            </time>
          ) : null}
          <h3 className="font-serif text-xl font-light text-ink">{post.title}</h3>
          {post.excerpt ? <p className="line-clamp-3 text-sm text-muted">{post.excerpt}</p> : null}
        </div>
      </a>
    </article>
  );
}

export interface BlogPostDetailProps {
  post: {
    title: string;
    slug: string;
    excerpt?: string;
    contentHtml?: string;
    featuredImage?: BlogPostCardDto['featuredImage'];
    publishedAt?: string;
  };
  className?: string;
}

/** Blog post detail — rich text from pre-rendered contentHtml only. */
export function BlogPostDetail({ post, className }: BlogPostDetailProps): ReactElement {
  const dateLabel = formatDate(post.publishedAt);

  return (
    <article className={cn('px-6 py-12', className)}>
      <header className="mx-auto max-w-3xl text-center">
        {dateLabel ? (
          <time className="text-xs uppercase tracking-luxe text-muted" dateTime={post.publishedAt}>
            {dateLabel}
          </time>
        ) : null}
        <h1 className="mt-4 font-serif text-4xl font-light text-ink">{post.title}</h1>
        {post.excerpt ? <p className="mt-4 text-lg text-muted">{post.excerpt}</p> : null}
      </header>
      {post.featuredImage ? (
        <div className="mx-auto mt-10 aspect-[21/9] max-w-5xl overflow-hidden bg-ink/5">
          <CmsImage asset={post.featuredImage} className="h-full w-full object-cover" priority />
        </div>
      ) : null}
      {post.contentHtml ? (
        <div
          className="prose prose-neutral mx-auto mt-12 max-w-3xl leading-relaxed text-ink/90"
          dangerouslySetInnerHTML={{ __html: post.contentHtml }}
        />
      ) : null}
    </article>
  );
}
