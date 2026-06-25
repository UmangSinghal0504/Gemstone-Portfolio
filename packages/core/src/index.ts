/**
 * @gemstone/core — the innermost layer.
 *
 * Exposes domain models, ports (interfaces), and services (use cases).
 * Contains NO framework, CMS, database, or network code. Everything here is
 * unit-testable in isolation. See ARCHITECTURE.md and PROJECT_RULES.md §1, §3.
 */
export * from './domain';
export * from './ports';
export * from './services';
