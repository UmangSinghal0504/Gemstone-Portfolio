/**
 * @gemstone/adapter-payload — Payload implementation of core CMS ports.
 *
 * One of only two packages permitted to import Payload (see PROJECT_RULES.md §2).
 * Swapping CMS later means replacing this package with a new adapter that
 * implements the same ports — nothing else in the app changes.
 */
export { createPayloadCmsStatusAdapter } from './cms-status.adapter';
export { createPayloadContentRepositories } from './create-content-repositories';
export type { PayloadContentRepositories } from './create-content-repositories';
