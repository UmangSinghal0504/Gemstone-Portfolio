import { NextResponse } from 'next/server';

import { getContentServices } from '../../../../lib/cms-services';

export const dynamic = 'force-dynamic';

/** Lightweight autocomplete for the luxury search experience. */
export async function GET(request: Request): Promise<NextResponse> {
  const q = new URL(request.url).searchParams.get('q')?.trim() ?? '';
  if (!q) {
    return NextResponse.json({ suggestions: [] });
  }

  const { search } = await getContentServices();
  const suggestions = await search.suggest(q, 8);
  return NextResponse.json({ suggestions });
}
