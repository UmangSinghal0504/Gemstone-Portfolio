import type { Payload } from 'payload';

let payloadPromise: Promise<Payload> | undefined;
/** Singleton Payload client for the Local API transport. */
export async function getPayloadClient(): Promise<Payload> {
  if (!payloadPromise) {
    const { getPayload } = await import('payload');
    const { createPayloadConfig } = await import('../config/create-payload-config');
    payloadPromise = getPayload({ config: await createPayloadConfig() });
  }
  return payloadPromise;
}

export function resetPayloadClient(): void {
  payloadPromise = undefined;
}
