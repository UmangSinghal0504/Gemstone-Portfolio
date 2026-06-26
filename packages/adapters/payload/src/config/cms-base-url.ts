/** Base URL for user-facing CMS assets and absolute links (transport-agnostic env name). */
export function getCmsBaseUrl(): string {
  return process.env.CMS_BASE_URL ?? 'http://localhost:3001';
}

export function buildMediaFileUrl(filename: string | null | undefined): string | undefined {
  if (!filename) return undefined;
  const base = getCmsBaseUrl().replace(/\/$/, '');
  return `${base}/api/media/file/${encodeURIComponent(filename)}`;
}
