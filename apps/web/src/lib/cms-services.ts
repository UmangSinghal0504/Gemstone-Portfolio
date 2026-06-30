import { ensureContentRepos, getServices, type Services } from '@gemstone/runtime';

/** Returns configured services after Payload content repositories are loaded. */
export async function getContentServices(): Promise<Services> {
  await ensureContentRepos();
  return getServices();
}
