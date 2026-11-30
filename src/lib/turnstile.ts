const TURNSTILE_VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const TURNSTILE_TIMEOUT_MS = 5_000;

export type TurnstileVerificationResult =
  | { ok: true; skipped?: boolean }
  | { ok: false; status: 400 | 403 | 503; reason: string; message: string };

export async function verifyTurnstileToken(options: {
  token?: string | null;
  remoteIp?: string | null;
  secretKey?: string;
  isProduction?: boolean;
  requireConfigured?: boolean;
  allowUnconfiguredBypass?: boolean;
  fetchImpl?: typeof fetch;
}): Promise<TurnstileVerificationResult> {
  const secretKey = (options.secretKey ?? process.env.TURNSTILE_SECRET_KEY)?.trim();
  const isProduction =
    options.isProduction ??
    (process.env.VERCEL_ENV === "production" || process.env.NODE_ENV === "production");
  const requireConfigured =
    options.requireConfigured ?? process.env.TURNSTILE_REQUIRED === "true";
  const allowBypass =
    options.allowUnconfiguredBypass ?? process.env.TURNSTILE_ALLOW_BYPASS === "true";

  if (!secretKey) {
    if (!isProduction || allowBypass || !requireConfigured) {
      return { ok: true, skipped: true };
    }
    return {
      ok: false,
      status: 503,
      reason: "turnstile-unconfigured",
      message:
        "Verification is temporarily unavailable. Please call our Corona office at (951) 739-5959 for immediate help.",
    };
  }

  const token = options.token?.trim();
  if (!token) {
    return {
      ok: false,
      status: 400,
      reason: "turnstile-missing",
      message: "Please complete the verification check and try submitting again.",
    };
  }

  const fetchFn = options.fetchImpl ?? fetch;
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TURNSTILE_TIMEOUT_MS);

  try {
    const body = new URLSearchParams({
      secret: secretKey,
      response: token,
    });
    if (options.remoteIp && options.remoteIp !== "unknown") {
      body.set("remoteip", options.remoteIp);
    }

    const response = await fetchFn(TURNSTILE_VERIFY_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: body.toString(),
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        ok: false,
        status: 503,
        reason: "turnstile-http-error",
        message:
          "We could not complete the verification check right now. Please try again or call (951) 739-5959.",
      };
    }

    const data = (await response.json()) as { success?: boolean; "error-codes"?: string[] };
    if (!data.success) {
      return {
        ok: false,
        status: 403,
        reason: "turnstile-rejected",
        message: "Verification expired or could not be confirmed. Please retry the check and submit again.",
      };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      status: 503,
      reason: "turnstile-network-error",
      message:
        "We could not reach the verification service right now. Please try again or call (951) 739-5959.",
    };
  } finally {
    clearTimeout(timeout);
  }
}
