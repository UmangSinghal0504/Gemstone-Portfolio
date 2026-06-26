import { describe, it, expect } from 'vitest';
import { healthResponseSchema } from './health.dto';

describe('healthResponseSchema (contract validation)', () => {
  it('accepts a valid health response', () => {
    const result = healthResponseSchema.safeParse({
      status: 'ok',
      app: { name: 'Luxury Gemstone Platform', phase: 'Phase 1' },
      cms: { configured: true, provider: 'payload' },
      checkedAt: new Date().toISOString(),
    });

    expect(result.success).toBe(true);
  });

  it('rejects an invalid status value', () => {
    const result = healthResponseSchema.safeParse({
      status: 'broken',
      app: { name: 'x', phase: 'y' },
      cms: { configured: true, provider: 'payload' },
      checkedAt: new Date().toISOString(),
    });

    expect(result.success).toBe(false);
  });

  it('rejects a payload missing required fields', () => {
    const result = healthResponseSchema.safeParse({ status: 'ok' });
    expect(result.success).toBe(false);
  });
});
