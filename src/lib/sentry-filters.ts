import type { ErrorEvent } from "@sentry/nextjs";

export const SENTRY_TAGS = {
  client: "allsberry",
  tier: "2",
} as const;

export const SENTRY_SAMPLE_RATE = 1.0;
export const SENTRY_TRACES_SAMPLE_RATE = 0.1;

export const SENTRY_DATA_COLLECTION = {
  userInfo: false,
  cookies: false,
  httpHeaders: false,
  httpBodies: [] as never[],
  urlQueryParams: false,
};

export const SENTRY_IGNORE_ERRORS: ReadonlyArray<string | RegExp> = [
  "ResizeObserver loop limit exceeded",
  "ResizeObserver loop completed with undelivered notifications",
  "Non-Error promise rejection captured",
  /^Script error\.?$/,
  /Hydration failed because/,
  /There was an error while hydrating/,
  /Text content does not match server-rendered HTML/,
  /Minified React error #(418|423|425)/,
  /AbortError/,
];

export const SENTRY_DENY_URLS: ReadonlyArray<string | RegExp> = [
  /extensions\//i,
  /^chrome(-extension)?:\/\//i,
  /^moz-extension:\/\//i,
  /^safari(-web)?-extension:\/\//i,
  /googletagmanager\.com/i,
  /connect\.facebook\.net/i,
  /static\.cloudflareinsights\.com/i,
];

const SENTRY_BOT_USER_AGENT =
  /bot|crawler|spider|crawling|headlesschrome|lighthouse|pagespeed|prerender/i;

export function shouldDropBrowserEvent(
  hostname: string | undefined,
  userAgent: string | undefined,
): boolean {
  if (hostname) {
    const normalizedHost = hostname.toLowerCase();
    if (
      normalizedHost === "localhost" ||
      normalizedHost === "127.0.0.1" ||
      normalizedHost.endsWith(".local")
    ) {
      return true;
    }
  }

  if (userAgent && SENTRY_BOT_USER_AGENT.test(userAgent)) {
    return true;
  }

  return false;
}

export function sentryBrowserBeforeSend(event: ErrorEvent): ErrorEvent | null {
  const hostname =
    typeof globalThis.location !== "undefined"
      ? globalThis.location.hostname
      : undefined;
  const userAgent =
    typeof globalThis.navigator !== "undefined"
      ? globalThis.navigator.userAgent
      : undefined;

  if (shouldDropBrowserEvent(hostname, userAgent)) {
    return null;
  }

  return event;
}
