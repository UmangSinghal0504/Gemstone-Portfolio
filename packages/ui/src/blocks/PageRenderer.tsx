import type { ReactElement } from 'react';

import type { PageDto } from '@gemstone/contracts';

import { BlockRenderer } from './BlockRenderer';

export interface PageRendererProps {
  page: PageDto;
}

/** Renders a CMS page layout as an ordered list of blocks. */
export function PageRenderer({ page }: PageRendererProps): ReactElement {
  return (
    <article>
      {page.layout.map((block) => (
        <BlockRenderer key={block.id} block={block} />
      ))}
    </article>
  );
}
