import type { ReactElement } from 'react';

type JsonLdValue = Record<string, unknown> | Array<Record<string, unknown>>;

export interface JsonLdScriptProps {
  data: JsonLdValue;
  id?: string;
}

/** Server-safe JSON-LD script tag — no visual output. */
export function JsonLdScript({ data, id }: JsonLdScriptProps): ReactElement {
  const payload = Array.isArray(data) ? data : [data];
  return (
    <script
      id={id}
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(payload.length === 1 ? payload[0] : payload) }}
    />
  );
}
