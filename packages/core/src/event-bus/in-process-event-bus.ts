import type {
  DomainEventHandler,
  DomainEventName,
  EventBusPort,
} from '../ports/intelligence.ports';

/** Lightweight in-process EventBus — swap transport later without publisher changes. */
export function createInProcessEventBus(): EventBusPort {
  const handlers = new Map<DomainEventName, Set<DomainEventHandler<DomainEventName>>>();

  return {
    async publish(event, payload) {
      const set = handlers.get(event);
      if (!set || set.size === 0) return;
      await Promise.all(
        [...set].map(async (handler) => {
          try {
            await handler(payload as never);
          } catch (error) {
            console.error(`[event-bus] handler failed for ${event}`, error);
          }
        }),
      );
    },

    subscribe(event, handler) {
      let set = handlers.get(event);
      if (!set) {
        set = new Set();
        handlers.set(event, set);
      }
      set.add(handler as DomainEventHandler<DomainEventName>);
      return () => {
        set?.delete(handler as DomainEventHandler<DomainEventName>);
      };
    },
  };
}
