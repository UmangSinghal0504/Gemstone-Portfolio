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
      <a
        href={href}
        className="block rounded focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gold focus-visible:ring-offset-4 focus-visible:ring-offset-ivory"
      >
        <div className="relative aspect-[16/10] overflow-hidden rounded bg-cream shadow-sm transition-shadow duration-500 group-hover:shadow-lg">
          {post.featuredImage ? (
            <CmsImage
              asset={post.featuredImage}
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-cream text-sm uppercase tracking-luxe text-muted">
              Journal
            </div>
          )}
        </div>
        <div className="mt-5 space-y-2">
          {dateLabel ? (
            <time className="text-xs uppercase tracking-luxe text-muted" dateTime={post.publishedAt}>
              {dateLabel}
            </time>
          ) : null}
          <h3 className="font-serif text-xl font-light text-ink transition-colors group-hover:text-gold">
            {post.title}
          </h3>
          {post.excerpt ? (
            <p className="line-clamp-3 text-sm leading-relaxed text-muted">{post.excerpt}</p>
          ) : null}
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
    <article className={cn('px-4 py-16 sm:px-6 lg:py-20', className)}>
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
          <CmsImage
            asset={post.featuredImage}
            className="h-full w-full object-cover"
            priority
            sizes="(max-width: 1024px) 100vw, 1100px"
          />
        </div>
      ) : null}
      {post.contentHtml ? (
        <div
          className="rich-text mx-auto mt-12 max-w-3xl"
          dangerouslySetInnerHTML={{ __html: post.contentHtml }}
        />
      ) : null}
    </article>
  );
}
