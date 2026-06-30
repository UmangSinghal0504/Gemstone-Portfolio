/**
 * Phase 3.1A inquiry foundation verification (Payload Local API + service layer).
 *
 * Run when DATABASE_URL is configured:
 *   pnpm --filter @gemstone/adapter-payload exec vitest run src/verification/inquiry-foundation.integration.test.ts
 */

import { existsSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { config as loadEnv } from 'dotenv';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const rootEnv = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../../../../.env');
if (existsSync(rootEnv)) {
  loadEnv({ path: rootEnv, override: true });
}

import { createInquiryService } from '@gemstone/core';

import { createPayloadContentRepositories } from '../create-content-repositories';
import { getPayloadClient, resetPayloadClient } from '../transport/payload-client';

const runIntegration = Boolean(process.env.DATABASE_URL && process.env.PAYLOAD_SECRET);

describe.skipIf(!runIntegration)('Phase 3.1A inquiry foundation (integration)', () => {
  let gemstoneId: string | undefined;
  let collectionId: string | undefined;
  let categoryId: string | undefined;
  let createdInquiryId: string | undefined;

  beforeAll(async () => {
    resetPayloadClient();
    const payload = await getPayloadClient();

    const [gemstone, collection, category] = await Promise.all([
      payload.find({ collection: 'gemstones', limit: 1, overrideAccess: true }),
      payload.find({ collection: 'collections', limit: 1, overrideAccess: true }),
      payload.find({ collection: 'categories', limit: 1, overrideAccess: true }),
    ]);

    gemstoneId = gemstone.docs[0]?.id != null ? String(gemstone.docs[0].id) : undefined;
    collectionId = collection.docs[0]?.id != null ? String(collection.docs[0].id) : undefined;
    categoryId = category.docs[0]?.id != null ? String(category.docs[0].id) : undefined;
  }, 120_000);

  afterAll(async () => {
    if (!createdInquiryId) return;
    const payload = await getPayloadClient();
    await payload.delete({
      collection: 'inquiries',
      id: createdInquiryId,
      overrideAccess: true,
    });
    resetPayloadClient();
  });

  it(
    'creates a sample inquiry through InquiryService and persists to Payload',
    async () => {
    const repos = createPayloadContentRepositories();
    const service = createInquiryService({ inquiries: repos.inquiries });

    const result = await service.createInquiry({
      inquiryType: 'gemstone',
      name: 'Phase 3.1A Verify',
      email: 'verify-phase3.1a@example.com',
      phone: '+1 555 0199',
      company: 'Verify Co',
      message: 'Integration verification inquiry.',
      ...(gemstoneId ? { gemstoneId } : {}),
      ...(collectionId ? { collectionId } : {}),
      ...(categoryId ? { categoryId } : {}),
    });

    createdInquiryId = result.inquiry.id;

    expect(result.success).toBe(true);
    expect(result.inquiry.referenceNumber).toMatch(/^INQ-\d{4}-\d{5}$/);
    expect(result.inquiry.status).toBe('new');

    const payload = await getPayloadClient();
    const stored = await payload.findByID({
      collection: 'inquiries',
      id: createdInquiryId,
      depth: 0,
      overrideAccess: true,
    });

    expect(stored.referenceNumber).toBe(result.inquiry.referenceNumber);
    expect(stored.status).toBe('new');
    expect(stored.name).toBe('Phase 3.1A Verify');
    expect(stored.email).toBe('verify-phase3.1a@example.com');

    if (gemstoneId) {
      expect(String(stored.gemstone)).toBe(gemstoneId);
    }
    if (collectionId) {
      expect(String(stored.collection)).toBe(collectionId);
    }
    if (categoryId) {
      expect(String(stored.category)).toBe(categoryId);
    }
  },
    120_000,
  );
});
