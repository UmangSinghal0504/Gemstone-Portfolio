import type { ReactElement } from 'react';

import type { BlogPostCardDto } from '@gemstone/contracts';

import { BlogPostCard } from './BlogPostCard';
import { cn } from '../utils/cn';

export interface BlogPostGridProps {
  posts: BlogPostCardDto[];
  className?: string;
  heading?: string;
}

export function BlogPostGrid({ posts, className, heading }: BlogPostGridProps): ReactElement {
  if (posts.length === 0) {
    return (
      <section className={cn('px-6 py-12 text-center', className)}>
        {heading ? <h2 className="font-serif text-2xl font-light">{heading}</h2> : null}
        <p className="mt-4 text-muted">No journal entries yet.</p>
      </section>
    );
  }

  return (
    <section className={cn('px-6 py-12', className)}>
      {heading ? (
        <h2 className="mb-10 text-center font-serif text-2xl font-light text-ink">{heading}</h2>
      ) : null}
      <div className="mx-auto grid max-w-6xl gap-x-8 gap-y-14 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((post) => (
          <BlogPostCard key={post.id} post={post} />
        ))}
      </div>
    </section>
  );
}
