export type RateLimitWindow = {
  count: number;
  resetAt: number;
};

type RateLimitStore = Map<string, RateLimitWindow>;

const sweepThreshold = 200;
const entriesPerRequest = 8;
const sweeps = new WeakMap<RateLimitStore, ReturnType<RateLimitStore["entries"]>>();

export function clientIpFromForwardedFor(value: string | null | undefined): string {
  const firstHop = value?.split(",")[0]?.trim();
  return firstHop || "unknown";
}

function pruneExpiredEntries(store: RateLimitStore, now: number) {
  let cursor = sweeps.get(store);
  if (!cursor) {
    if (store.size < sweepThreshold) return;
    cursor = store.entries();
    sweeps.set(store, cursor);
  }

  // Map iterators see new insertions. Visit more than one entry per request
  // so a sweep finishes even if every request adds a new client.
  for (let i = 0; i < entriesPerRequest; i++) {
    const item = cursor.next();
    if (item.done) {
      sweeps.delete(store);
      return;
    }
    const [key, entry] = item.value;
    if (now > entry.resetAt) store.delete(key);
  }
}

export function allowRequest(options: {
  store: RateLimitStore;
  key: string;
  limit: number;
  windowMs: number;
  now?: number;
}): boolean {
  const now = options.now ?? Date.now();
  pruneExpiredEntries(options.store, now);
  // Sweeping only reclaims memory; check this client's expiry on every hit.
  const record = options.store.get(options.key);

  if (!record || now > record.resetAt) {
    options.store.set(options.key, {
      count: 1,
      resetAt: now + options.windowMs,
    });
    return true;
  }

  if (record.count >= options.limit) {
    return false;
  }

  options.store.set(options.key, {
    count: record.count + 1,
    resetAt: record.resetAt,
  });
  return true;
}
