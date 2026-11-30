import {
  allowRequest,
  clientIpFromForwardedFor,
  type RateLimitWindow,
} from "@/lib/request-rate-limit";

const leadsRateLimitStore = new Map<string, RateLimitWindow>();
const leadsRateLimit = 10;
const leadsRateWindowMs = 10 * 60_000;

export function getLeadsClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    return clientIpFromForwardedFor(forwarded);
  }
  const realIp = request.headers.get("x-real-ip")?.trim();
  return realIp || "unknown";
}

export function allowLeadsRequest(request: Request, now?: number): boolean {
  return allowRequest({
    store: leadsRateLimitStore,
    key: getLeadsClientIp(request),
    limit: leadsRateLimit,
    windowMs: leadsRateWindowMs,
    now,
  });
}

export function resetLeadsRateLimitStore() {
  leadsRateLimitStore.clear();
}
