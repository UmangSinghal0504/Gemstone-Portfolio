import { describe, expect, it } from 'vitest';

import { mapSiteSettings } from './site.mapper';

describe('mapSiteSettings contact address', () => {
  it('maps state and postalCode from Site Settings contact group', () => {
    const dto = mapSiteSettings({
      businessName: 'Gemstone Heritage',
      contact: {
        email: 'hello@example.com',
        addressLine1: '4512 KGB KA RASTA',
        addressLine2: 'JOHRI BAZAR',
        city: 'Jaipur',
        state: 'Rajasthan',
        postalCode: '302003',
        country: 'India',
      },
    });

    expect(dto?.contact).toMatchObject({
      city: 'Jaipur',
      state: 'Rajasthan',
      postalCode: '302003',
      country: 'India',
    });
  });
});
