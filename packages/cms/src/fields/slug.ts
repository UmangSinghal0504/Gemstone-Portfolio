import type { Field } from 'payload';
import { slugify } from '../utils/slugify';

/**
 * A reusable, URL-safe slug field.
 *
 * - Auto-generates from a source field (default `title`) when left blank, but
 *   remains editable.
 * - Always normalized through `slugify` on validate.
 * - Unique + indexed for fast lookups (PROJECT_RULES.md §5).
 */
export const slugField = (sourceField = 'title'): Field => ({
  name: 'slug',
  type: 'text',
  required: true,
  unique: true,
  index: true,
  admin: {
    position: 'sidebar',
    description: 'URL-safe identifier. Auto-generated from the title; editable.',
  },
  hooks: {
    beforeValidate: [
      ({ value, data }) => {
        if (typeof value === 'string' && value.trim().length > 0) {
          return slugify(value);
        }
        const source = data?.[sourceField] ?? data?.title ?? data?.name;
        return typeof source === 'string' ? slugify(source) : value;
      },
    ],
  },
});
