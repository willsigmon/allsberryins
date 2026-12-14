import { describe, expect, it } from "vitest";

import {
  allowRequest,
  clientIpFromForwardedFor,
  type RateLimitWindow,
} from "@/lib/request-rate-limit";

describe("clientIpFromForwardedFor", () => {
  it("uses the first forwarded hop", () => {
    expect(clientIpFromForwardedFor("203.0.113.10, 10.0.0.1")).toBe("203.0.113.10");
    expect(clientIpFromForwardedFor(null)).toBe("unknown");
    expect(clientIpFromForwardedFor("   ")).toBe("unknown");
  });
});

describe("allowRequest", () => {
  it("allows traffic inside the window and blocks after the limit", () => {
    const store = new Map<string, RateLimitWindow>();
    const now = 1_000;

    expect(allowRequest({ store, key: "a", limit: 2, windowMs: 60_000, now })).toBe(true);
    expect(allowRequest({ store, key: "a", limit: 2, windowMs: 60_000, now: now + 10 })).toBe(true);
    expect(allowRequest({ store, key: "a", limit: 2, windowMs: 60_000, now: now + 20 })).toBe(false);
    expect(allowRequest({ store, key: "b", limit: 2, windowMs: 60_000, now })).toBe(true);
    expect(allowRequest({ store, key: "a", limit: 2, windowMs: 60_000, now: now + 60_000 })).toBe(false);
    expect(allowRequest({ store, key: "a", limit: 2, windowMs: 60_000, now: now + 60_001 })).toBe(true);
  });

  it("bounds cleanup work even for blocked requests to a busy store", () => {
    let inspected = 0;
    const active = {
      count: 1,
      get resetAt() {
        inspected++;
        return 1_000;
      },
    };
    const store = new Map<string, RateLimitWindow>();
    for (let i = 0; i < 2_000; i++) store.set(String(i), active);

    const request = { store, key: "0", limit: 1, windowMs: 1_000, now: 500 };
    expect(allowRequest(request)).toBe(false);
    expect(inspected).toBeLessThanOrEqual(9); // Eight sweep entries plus the client itself.
    expect(store.size).toBe(2_000);
  });

  it("expires the requested key immediately, even before cleanup reaches it", () => {
    const store = new Map<string, RateLimitWindow>();
    for (let i = 0; i < 250; i++) store.set(String(i), { count: 1, resetAt: 1_000 });
    store.set("last", { count: 1, resetAt: 100 });
    const request = { store, key: "last", limit: 1, windowMs: 500 };

    expect(allowRequest({ ...request, now: 100 })).toBe(false);
    expect(allowRequest({ ...request, now: 101 })).toBe(true);
    expect(store.get("last")).toEqual({ count: 1, resetAt: 601 });
    for (let now = 102; now < 150; now++) allowRequest({ ...request, now });
    expect(store.get("last")).toEqual({ count: 1, resetAt: 601 });
  });

  it("finishes cleanup below the threshold even when all new requests are blocked", () => {
    const store = new Map<string, RateLimitWindow>();
    store.set("active", { count: 1, resetAt: 500 });
    for (let i = 0; i < 205; i++) store.set(String(i), { count: 1, resetAt: 100 });

    const request = { store, key: "active", limit: 1, windowMs: 500, now: 500 };
    for (let i = 0; i < 50; i++) expect(allowRequest(request)).toBe(false);
    expect([...store]).toEqual([["active", { count: 1, resetAt: 500 }]]);
  });

  it("keeps overlapping sweeps independent when one store is reset", () => {
    const a = new Map<string, RateLimitWindow>();
    const b = new Map<string, RateLimitWindow>();
    for (let i = 0; i < 250; i++) {
      a.set(String(i), { count: 1, resetAt: 100 });
      b.set(String(i), { count: 1, resetAt: 500 });
    }
    const request = { key: "last", limit: 1, windowMs: 100, now: 300 };
    expect(allowRequest({ ...request, store: a })).toBe(true);
    expect(allowRequest({ ...request, store: b })).toBe(true);
    a.clear();
    expect(allowRequest({ ...request, store: a })).toBe(true);
    expect(allowRequest({ ...request, store: b })).toBe(false);
    expect(a.size).toBe(1);
    expect(b.size).toBe(251);
  });

  it("reclaims stale entries while new clients keep arriving", () => {
    const store = new Map<string, RateLimitWindow>();
    const requests = 5_000;
    const windowMs = 250;
    for (let now = 0; now < requests; now++) {
      allowRequest({ store, key: String(now), limit: 1, windowMs, now });
    }
    // One new client each millisecond; only the last window should be live.
    expect(store.size).toBeLessThan(2 * windowMs);
    for (let now = requests - 1 - windowMs; now < requests; now++) {
      expect(store.has(String(now))).toBe(true);
    }
  });
});
