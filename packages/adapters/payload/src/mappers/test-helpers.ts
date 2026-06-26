import { expect } from 'vitest';

/** Payload-internal keys that must never appear in public DTO output. */
export const FORBIDDEN_PAYLOAD_KEYS = [
  '_status',
  '_id',
  'createdBy',
  'updatedBy',
  'blockType',
  'blockName',
  '__v',
  'createdAt',
  'updatedAt',
] as const;

/** Recursively asserts no Payload-internal keys exist in mapper output. */
export function assertNoPayloadInternals(value: unknown, path = 'root'): void {
  if (value == null || typeof value !== 'object') return;

  if (Array.isArray(value)) {
    value.forEach((item, index) => assertNoPayloadInternals(item, `${path}[${index}]`));
    return;
  }

  for (const [key, nested] of Object.entries(value as Record<string, unknown>)) {
    expect(FORBIDDEN_PAYLOAD_KEYS, `Forbidden key "${key}" at ${path}`).not.toContain(
      key as (typeof FORBIDDEN_PAYLOAD_KEYS)[number],
    );
    assertNoPayloadInternals(nested, `${path}.${key}`);
  }
}
