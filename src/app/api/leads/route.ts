import { NextResponse } from "next/server";

import { sendLeadEmail } from "@/lib/lead-email";
import { leadsApiSchema, leadTypeLabels } from "@/lib/lead-schemas";
import { allowLeadsRequest, getLeadsClientIp } from "@/lib/leads-rate-limit";
import { leadsGetHonesty } from "@/lib/leads-get-honesty";
import { agency } from "@/lib/site-data";
import { normalizeSmsConsent, smsConsentDisclosureVersion } from "@/lib/sms-consent";
import { verifyTurnstileToken } from "@/lib/turnstile";

const zapierWebhookTimeoutMs = 8_000;

export function GET() {
  return NextResponse.json(leadsGetHonesty({ email: agency.email, phone: agency.phone }), {
    headers: { Allow: "POST" },
    status: 405,
  });
}

export async function POST(request: Request) {
  if (!allowLeadsRequest(request)) {
    return NextResponse.json(
      {
        success: false,
        message: `Too many requests from this network. Please wait a few minutes or call our Corona office at ${agency.phone}.`,
      },
      {
        status: 429,
        headers: {
          "Retry-After": "600",
        },
      },
    );
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { success: false, message: "Invalid JSON format." },
      { status: 400 },
    );
  }

  const parsed = leadsApiSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      {
        success: false,
        errors: parsed.error.flatten(),
      },
      { status: 400 },
    );
  }

  if (parsed.data.honeypot) {
    return NextResponse.json({ success: true });
  }

  const { turnstileToken, ...validatedLead } = parsed.data;
  const turnstileResult = await verifyTurnstileToken({
    token: turnstileToken,
    remoteIp: getLeadsClientIp(request),
  });

  if (!turnstileResult.ok) {
    console.warn("[api/leads] turnstile verification failed", {
      reason: turnstileResult.reason,
      status: turnstileResult.status,
    });
    return NextResponse.json(
      { success: false, message: turnstileResult.message },
      { status: turnstileResult.status },
    );
  }

  const submittedAt = new Date().toISOString();
  const marketingTextOptIn = normalizeSmsConsent(validatedLead.marketingTextOptIn);
  const nonMarketingTextOptIn = normalizeSmsConsent(validatedLead.nonMarketingTextOptIn);
  const lead = {
    ...validatedLead,
    marketingTextOptIn,
    nonMarketingTextOptIn,
    consentCapturedAt:
      marketingTextOptIn || nonMarketingTextOptIn ? submittedAt : undefined,
    consentDisclosureVersion: smsConsentDisclosureVersion,
    consentSource: "website-form",
    submittedAt,
  };

  const emailResult = await sendLeadEmail(lead);
  if (!emailResult.ok) {
    console.error("[api/leads] email delivery failed", emailResult);
    return NextResponse.json(
      { success: false, message: "We couldn't deliver your request. Please call or email us directly." },
      { status: 502 },
    );
  }

  console.info("[api/leads] lead delivered", {
    type: lead.type,
    provider: emailResult.provider,
  });

  // Optional: forward the lead to Zapier (the website "spoke" of the lead pipeline).
  // Zapier normalizes this payload and routes it to AgencyZoom plus future CRM branches.
  // `source` and `leadTypeLabel` are stamped here so the downstream Zap can segment
  // website leads from provider-email leads.
  const zapierUrl = process.env.ZAPIER_WEBHOOK_URL;
  if (zapierUrl) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), zapierWebhookTimeoutMs);

    try {
      const zapierResponse = await fetch(zapierUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...lead,
          source: "website",
          leadTypeLabel: leadTypeLabels[lead.type],
          timestamp: submittedAt,
        }),
        signal: controller.signal,
      });
      if (!zapierResponse.ok) {
        console.error("[api/leads] Zapier webhook failed", zapierResponse.status, zapierResponse.statusText);
      } else {
        console.info("[api/leads] Zapier webhook delivered successfully");
      }
    } catch (err) {
      const reason = err instanceof DOMException && err.name === "AbortError" ? "timeout" : "request-error";
      console.error("[api/leads] Zapier webhook request error", { reason });
    } finally {
      clearTimeout(timeout);
    }
  }

  return NextResponse.json({ success: true });
}
