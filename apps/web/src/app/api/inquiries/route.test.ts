import { beforeEach, describe, expect, it, vi } from 'vitest';

import { createInquiryService, InvalidInquiryRelationshipError } from '@gemstone/core';

const { getContentServices } = vi.hoisted(() => ({
  getContentServices: vi.fn(),
}));

vi.mock('../../../lib/cms-services', () => ({
  getContentServices,
}));

import { DELETE, GET, PATCH, POST, PUT } from './route';

function mockInquiryPort(create: ReturnType<typeof vi.fn>) {
  return { create, listByEmail: vi.fn(async () => []) };
}

function jsonRequest(body: unknown): Request {
  return new Request('http://localhost/api/inquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}

function invalidJsonRequest(): Request {
  return new Request('http://localhost/api/inquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: '{not-json',
  });
}

describe('POST /api/inquiries', () => {
  beforeEach(() => {
    getContentServices.mockReset();
  });

  it('creates a valid inquiry and returns 201', async () => {
    getContentServices.mockResolvedValue({
      inquiries: {
        createInquiry: vi.fn(async () => ({
          success: true,
          inquiry: {
            id: 'internal-id',
            referenceNumber: 'INQ-2026-00042',
            inquiryType: 'gemstone',
            status: 'new',
            name: 'John Doe',
            email: 'john@example.com',
            message: 'Interested in Ruby',
            gemstoneId: '42',
            createdAt: '2026-06-30T12:00:00.000Z',
          },
        })),
      },
    });

    const response = await POST(
      jsonRequest({
        inquiryType: 'gemstone',
        name: 'John Doe',
        email: 'john@example.com',
        phone: '+91XXXXXXXXXX',
        message: 'Interested in Ruby',
        gemstoneId: '42',
      }),
    );

    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toEqual({
      success: true,
      referenceNumber: 'INQ-2026-00042',
      status: 'new',
    });
  });

  it('returns 400 when a required field is missing', async () => {
    getContentServices.mockResolvedValue({
      inquiries: createInquiryService({
        inquiries: mockInquiryPort(vi.fn()),
      }),
    });

    const response = await POST(
      jsonRequest({
        inquiryType: 'gemstone',
        email: 'john@example.com',
        message: 'Interested in Ruby',
      }),
    );

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ error: 'Validation failed' });
  });

  it('returns 400 for an invalid email', async () => {
    getContentServices.mockResolvedValue({
      inquiries: createInquiryService({
        inquiries: mockInquiryPort(vi.fn()),
      }),
    });

    const response = await POST(
      jsonRequest({
        inquiryType: 'general',
        name: 'John Doe',
        email: 'not-an-email',
        message: 'Hello',
      }),
    );

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ error: 'Validation failed' });
  });

  it('returns 400 for an invalid gemstone relationship', async () => {
    getContentServices.mockResolvedValue({
      inquiries: createInquiryService({
        inquiries: mockInquiryPort(
          vi.fn(async () => {
            throw new InvalidInquiryRelationshipError('gemstone');
          }),
        ),
      }),
    });

    const response = await POST(
      jsonRequest({
        inquiryType: 'gemstone',
        name: 'John Doe',
        email: 'john@example.com',
        message: 'Interested in Ruby',
        gemstoneId: '999999',
      }),
    );

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ error: 'Invalid gemstone.' });
  });

  it('returns 400 for an invalid collection relationship', async () => {
    getContentServices.mockResolvedValue({
      inquiries: createInquiryService({
        inquiries: mockInquiryPort(
          vi.fn(async () => {
            throw new InvalidInquiryRelationshipError('collection');
          }),
        ),
      }),
    });

    const response = await POST(
      jsonRequest({
        inquiryType: 'general',
        name: 'John Doe',
        email: 'john@example.com',
        message: 'Hello',
        collectionId: '999999',
      }),
    );

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ error: 'Invalid collection.' });
  });

  it('returns 400 for an invalid category relationship', async () => {
    getContentServices.mockResolvedValue({
      inquiries: createInquiryService({
        inquiries: mockInquiryPort(
          vi.fn(async () => {
            throw new InvalidInquiryRelationshipError('category');
          }),
        ),
      }),
    });

    const response = await POST(
      jsonRequest({
        inquiryType: 'general',
        name: 'John Doe',
        email: 'john@example.com',
        message: 'Hello',
        categoryId: '999999',
      }),
    );

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ error: 'Invalid category.' });
  });

  it('returns 400 for malformed JSON', async () => {
    const response = await POST(invalidJsonRequest());

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({ error: 'Invalid JSON body' });
    expect(getContentServices).not.toHaveBeenCalled();
  });

  it('returns 500 when the repository fails unexpectedly', async () => {
    getContentServices.mockResolvedValue({
      inquiries: {
        createInquiry: vi.fn(async () => {
          throw new Error('database unavailable');
        }),
      },
    });

    const response = await POST(
      jsonRequest({
        inquiryType: 'general',
        name: 'John Doe',
        email: 'john@example.com',
        message: 'Hello',
      }),
    );

    expect(response.status).toBe(500);
    await expect(response.json()).resolves.toEqual({ error: 'Internal Server Error' });
  });
});

describe('unsupported methods on /api/inquiries', () => {
  it.each([
    ['GET', GET],
    ['PUT', PUT],
    ['PATCH', PATCH],
    ['DELETE', DELETE],
  ] as const)('returns 405 for %s', async (_method, handler) => {
    const response = handler();
    expect(response.status).toBe(405);
    expect(response.headers.get('Allow')).toBe('POST');
    await expect(response.json()).resolves.toEqual({ error: 'Method Not Allowed' });
  });
});
