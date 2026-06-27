import type { RedirectRepositoryPort } from '../ports/content.ports';

export interface RedirectServiceDeps {
  redirects: RedirectRepositoryPort;
}

export function createRedirectService({ redirects }: RedirectServiceDeps) {
  return {
    findRedirect(fromPath: string) {
      return redirects.findByFromPath(fromPath);
    },
  };
}

export type RedirectService = ReturnType<typeof createRedirectService>;
