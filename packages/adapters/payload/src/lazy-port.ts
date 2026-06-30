/**
 * Defers repository module loading until the first port method is invoked.
 * Keeps webpack/Next route chunks from statically pulling every Payload mapper.
 */
export function createLazyPort<T extends object>(load: () => Promise<T>): T {
  let instancePromise: Promise<T> | undefined;

  const getInstance = (): Promise<T> => {
    instancePromise ??= load();
    return instancePromise;
  };

  return new Proxy({} as T, {
    get(_target, prop: string | symbol) {
      if (typeof prop !== 'string') {
        return undefined;
      }

      return (...args: unknown[]) =>
        getInstance().then((instance) => {
          const method = (instance as Record<string, unknown>)[prop];
          if (typeof method !== 'function') {
            throw new Error(`Lazy port has no method "${prop}"`);
          }
          return method.apply(instance, args);
        });
    },
  });
}
