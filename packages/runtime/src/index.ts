/**
 * @gemstone/runtime — the composition root.
 *
 * Wires core use cases to concrete adapters. The frontend depends on this
 * package (and @gemstone/core / @gemstone/contracts), never on adapters or the
 * CMS directly.
 */
export {
  getServices,
  getAuthServices,
  getIntelligenceServices,
  setIdentityProvider,
  ensureContentRepos,
  type Services,
  type IntelligenceServices,
} from './container';
