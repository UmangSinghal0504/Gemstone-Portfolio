import type { ReactElement } from 'react';

import type { TeamMemberDto, TestimonialDto } from '@gemstone/contracts';

import { CmsImage } from '../media/CmsImage';
import { cn } from '../utils/cn';

export interface TestimonialsBlockProps {
  heading?: string;
  testimonials: TestimonialDto[];
  className?: string;
}

export function TestimonialsBlock({
  heading,
  testimonials,
  className,
}: TestimonialsBlockProps): ReactElement {
  if (testimonials.length === 0) {
    return (
      <section className={cn('px-6 py-12 text-center', className)}>
        {heading ? <h2 className="font-serif text-2xl font-light">{heading}</h2> : null}
        <p className="mt-4 text-muted">No testimonials to display.</p>
      </section>
    );
  }

  return (
    <section className={cn('border-y border-line bg-ivory px-6 py-16', className)}>
      {heading ? (
        <h2 className="mb-10 text-center font-serif text-2xl font-light text-ink">{heading}</h2>
      ) : null}
      <div className="mx-auto grid max-w-5xl gap-8 md:grid-cols-2">
        {testimonials.map((item) => (
          <figure key={item.id} className="rounded-sm border border-line bg-white p-8">
            <blockquote className="font-serif text-lg font-light leading-relaxed text-ink">
              &ldquo;{item.quote}&rdquo;
            </blockquote>
            <figcaption className="mt-6 flex items-center gap-4">
              {item.authorPhoto ? (
                <CmsImage asset={item.authorPhoto} className="h-12 w-12 rounded-full object-cover" />
              ) : null}
              <div>
                <p className="text-sm font-medium text-ink">{item.authorName}</p>
                {item.authorTitle ? (
                  <p className="text-xs uppercase tracking-luxe text-muted">{item.authorTitle}</p>
                ) : null}
              </div>
            </figcaption>
          </figure>
        ))}
      </div>
    </section>
  );
}

export interface TeamGridBlockProps {
  heading?: string;
  members: TeamMemberDto[];
  className?: string;
}

export function TeamGridBlock({ heading, members, className }: TeamGridBlockProps): ReactElement {
  if (members.length === 0) {
    return (
      <section className={cn('px-6 py-12 text-center', className)}>
        {heading ? <h2 className="font-serif text-2xl font-light">{heading}</h2> : null}
        <p className="mt-4 text-muted">No team members to display.</p>
      </section>
    );
  }

  return (
    <section className={cn('px-6 py-12', className)}>
      {heading ? (
        <h2 className="mb-10 text-center font-serif text-2xl font-light text-ink">{heading}</h2>
      ) : null}
      <div className="mx-auto grid max-w-5xl gap-10 sm:grid-cols-2 lg:grid-cols-3">
        {members.map((member) => (
          <article key={member.id} className="text-center">
            <div className="mx-auto mb-4 h-40 w-40 overflow-hidden rounded-full bg-ink/5">
              {member.photo ? (
                <CmsImage asset={member.photo} className="h-full w-full object-cover" />
              ) : null}
            </div>
            <h3 className="font-serif text-lg font-light text-ink">{member.name}</h3>
            <p className="mt-1 text-xs uppercase tracking-luxe text-muted">{member.role}</p>
            {member.bioHtml ? (
              <div
                className="prose prose-sm prose-neutral mx-auto mt-4 max-w-xs text-left text-muted"
                dangerouslySetInnerHTML={{ __html: member.bioHtml }}
              />
            ) : null}
          </article>
        ))}
      </div>
    </section>
  );
}
