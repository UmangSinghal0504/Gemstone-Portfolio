import type { Payload } from 'payload';

let payloadPromise: Promise<Payload> | undefined;

/** Singleton Payload client for the Local API transport. */
export async function getPayloadClient(): Promise<Payload> {
  // Assign the promise synchronously so concurrent callers (e.g. sitemap Promise.all)
  // share one init — awaiting before assignment causes DuplicateCollection errors.
  payloadPromise ??= (async () => {
    const { getPayload } = await import('payload');
    const { createPayloadConfig } = await import('../config/create-payload-config');
    return getPayload({ config: await createPayloadConfig() });
  })();
  return payloadPromise;
}

export function resetPayloadClient(): void {
  payloadPromise = undefined;
}
