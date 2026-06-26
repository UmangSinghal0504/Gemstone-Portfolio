import { redirectDtoSchema, type RedirectDto } from '@gemstone/contracts';

export function mapRedirect(raw: Record<string, unknown>): RedirectDto | null {
  const from = String(raw.from ?? '').trim();
  const to = String(raw.to ?? '').trim();
  const type = raw.type === '302' ? '302' : '301';
  if (!from || !to) return null;
  return redirectDtoSchema.parse({ from, to, type });
}
