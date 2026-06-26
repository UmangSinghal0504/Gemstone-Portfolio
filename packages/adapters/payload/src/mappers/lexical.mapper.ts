import { convertLexicalToHTML } from '@payloadcms/richtext-lexical/html';

/** Converts Payload Lexical JSON to HTML for public rendering (adapter-private). */
export function mapLexicalToHtml(raw: unknown): string | undefined {
  if (!raw || typeof raw !== 'object') return undefined;
  try {
    return convertLexicalToHTML({
      data: raw as Parameters<typeof convertLexicalToHTML>[0]['data'],
    });
  } catch {
    return undefined;
  }
}
