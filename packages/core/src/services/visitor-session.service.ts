import type { VisitorSessionDto } from '@gemstone/contracts';

import type {
  UpsertVisitorSessionInput,
  VisitorSessionRepositoryPort,
} from '../ports/intelligence.ports';

export interface VisitorSessionServiceDeps {
  sessions: VisitorSessionRepositoryPort;
}

export function createVisitorSessionService({ sessions }: VisitorSessionServiceDeps) {
  return {
    findBySessionId(sessionId: string): Promise<VisitorSessionDto | null> {
      return sessions.findBySessionId(sessionId);
    },

    ensure(input: UpsertVisitorSessionInput): Promise<VisitorSessionDto> {
      return sessions.upsert(input);
    },

    touch(
      sessionId: string,
      patch: Partial<UpsertVisitorSessionInput> & { exitPage?: string },
    ): Promise<VisitorSessionDto> {
      return sessions.touch(sessionId, patch);
    },

    end(sessionId: string, endedAt?: string): Promise<VisitorSessionDto | null> {
      return sessions.end(sessionId, endedAt);
    },
  };
}

export type VisitorSessionService = ReturnType<typeof createVisitorSessionService>;
