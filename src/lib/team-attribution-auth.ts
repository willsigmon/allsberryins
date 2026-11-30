const LOCALE_PREFIX_PATTERN = /^\/(?:en|es)(?=\/|$)/i;
const TEAM_ATTRIBUTION_PATTERN = /^\/team-attribution(?:\/|$)/i;

export function stripSupportedLocalePrefix(pathname: string): string {
  const normalized = pathname.startsWith("/") ? pathname : `/${pathname}`;
  const stripped = normalized.replace(LOCALE_PREFIX_PATTERN, "");
  return stripped || "/";
}

export function isTeamAttributionPath(pathname: string): boolean {
  const normalizedPath = stripSupportedLocalePrefix(pathname);
  return TEAM_ATTRIBUTION_PATTERN.test(normalizedPath);
}

export function constantTimeEqual(a: string, b: string): boolean {
  const encoder = new TextEncoder();
  const aBytes = encoder.encode(a);
  const bBytes = encoder.encode(b);
  const maxLength = Math.max(aBytes.length, bBytes.length);
  let mismatch = aBytes.length ^ bBytes.length;

  for (let i = 0; i < maxLength; i += 1) {
    mismatch |= (aBytes[i] ?? 0) ^ (bBytes[i] ?? 0);
  }

  return mismatch === 0;
}

export function parseBasicAuthHeader(authorizationHeader: string | null): {
  username: string;
  password: string;
} | null {
  if (!authorizationHeader) {
    return null;
  }

  const [scheme, encodedCredentials, extra] = authorizationHeader.trim().split(/\s+/);

  if (scheme !== "Basic" || !encodedCredentials || extra) {
    return null;
  }

  try {
    const decodedCredentials = atob(encodedCredentials);
    const separatorIndex = decodedCredentials.indexOf(":");

    if (separatorIndex === -1) {
      return null;
    }

    return {
      username: decodedCredentials.slice(0, separatorIndex),
      password: decodedCredentials.slice(separatorIndex + 1),
    };
  } catch {
    return null;
  }
}

export type TeamAttributionAuthDecision =
  | { status: "allow"; protected: boolean }
  | { status: "unauthorized" }
  | { status: "misconfigured" };

export function evaluateTeamAttributionAuth(options: {
  authorizationHeader: string | null;
  username?: string;
  password?: string;
  isProduction: boolean;
}): TeamAttributionAuthDecision {
  const expectedUsername = options.username?.trim();
  const expectedPassword = options.password?.trim();
  const hasCredentials = Boolean(expectedUsername && expectedPassword);

  if (!hasCredentials) {
    if (options.isProduction) {
      return { status: "misconfigured" };
    }
    return { status: "allow", protected: false };
  }

  const credentials = parseBasicAuthHeader(options.authorizationHeader);
  if (!credentials) {
    return { status: "unauthorized" };
  }

  const usernameMatches = constantTimeEqual(credentials.username, expectedUsername!);
  const passwordMatches = constantTimeEqual(credentials.password, expectedPassword!);

  if (!usernameMatches || !passwordMatches) {
    return { status: "unauthorized" };
  }

  return { status: "allow", protected: true };
}
