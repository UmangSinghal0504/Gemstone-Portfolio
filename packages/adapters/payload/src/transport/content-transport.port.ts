/**
 * Adapter-internal transport abstraction (ADR-0007).
 * Repositories depend on this interface — not on Payload, REST, or GraphQL directly.
 * Phase 2.1: PayloadLocalApiTransport. Future: RestApiTransport, GraphqlTransport, etc.
 */

export interface FindOneOptions {
  where?: Record<string, unknown>;
  depth?: number;
  overrideAccess?: boolean;
}

export interface FindManyOptions extends FindOneOptions {
  limit?: number;
  page?: number;
  sort?: string;
}

export interface CreateOptions {
  overrideAccess?: boolean;
}

export interface ContentTransport {
  findGlobal(slug: string, depth?: number): Promise<Record<string, unknown> | null>;
  findOne(collection: string, options: FindOneOptions): Promise<Record<string, unknown> | null>;
  findMany(collection: string, options: FindManyOptions): Promise<Record<string, unknown>[]>;
  create(
    collection: string,
    data: Record<string, unknown>,
    options?: CreateOptions,
  ): Promise<Record<string, unknown>>;
}
