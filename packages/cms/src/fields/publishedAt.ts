import type { Field } from 'payload';

/**
 * Publish date used for ordering and scheduled publishing. Defaults to now on
 * first publish if left empty.
 */
export const publishedAtField: Field = {
  name: 'publishedAt',
  type: 'date',
  admin: {
    position: 'sidebar',
    date: { pickerAppearance: 'dayAndTime' },
    description: 'Used for ordering and scheduled publishing.',
  },
  hooks: {
    beforeChange: [
      ({ value, siblingData }) => {
        if (!value && siblingData?._status === 'published') {
          return new Date().toISOString();
        }
        return value;
      },
    ],
  },
};
