import { describe, expect, it } from "vitest";

import { verifyTurnstileToken } from "@/lib/turnstile";

describe("verifyTurnstileToken", () => {
  it("fails open in development when secret is unset", async () => {
    const result = await verifyTurnstileToken({
      token: undefined,
      secretKey: "",
      isProduction: false,
      allowUnconfiguredBypass: false,
    });

    expect(result).toEqual({ ok: true, skipped: true });
  });

  it("skips gracefully in production when secret is unset and TURNSTILE_REQUIRED is not set", async () => {
    const result = await verifyTurnstileToken({
      token: undefined,
      secretKey: "",
      isProduction: true,
      requireConfigured: false,
    });

    expect(result).toEqual({ ok: true, skipped: true });
  });

  it("fails closed in production when secret is unset and requireConfigured is true", async () => {
    const result = await verifyTurnstileToken({
      token: "some-token",
      secretKey: "",
      isProduction: true,
      requireConfigured: true,
      allowUnconfiguredBypass: false,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(503);
      expect(result.reason).toBe("turnstile-unconfigured");
    }
  });

  it("allows explicit test bypass when configured", async () => {
    const result = await verifyTurnstileToken({
      token: undefined,
      secretKey: "",
      isProduction: true,
      allowUnconfiguredBypass: true,
    });

    expect(result).toEqual({ ok: true, skipped: true });
  });

  it("rejects missing tokens when secret is configured", async () => {
    const result = await verifyTurnstileToken({
      token: "",
      secretKey: "test-secret",
      isProduction: true,
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(400);
      expect(result.reason).toBe("turnstile-missing");
    }
  });

  it("accepts verified tokens from Cloudflare siteverify", async () => {
    const result = await verifyTurnstileToken({
      token: "valid-token",
      remoteIp: "203.0.113.10",
      secretKey: "test-secret",
      isProduction: true,
      fetchImpl: async () =>
        new Response(JSON.stringify({ success: true }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
    });

    expect(result).toEqual({ ok: true });
  });

  it("rejects failed tokens from Cloudflare siteverify", async () => {
    const result = await verifyTurnstileToken({
      token: "bad-token",
      secretKey: "test-secret",
      isProduction: true,
      fetchImpl: async () =>
        new Response(JSON.stringify({ success: false, "error-codes": ["invalid-input-response"] }), {
          status: 200,
          headers: { "Content-Type": "application/json" },
        }),
    });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(403);
      expect(result.reason).toBe("turnstile-rejected");
    }
  });
});
