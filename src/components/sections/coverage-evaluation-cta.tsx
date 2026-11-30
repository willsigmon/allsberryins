"use client";

import { ArrowRight, ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";

import { haptic, press } from "@/lib/haptics";
import { agency, getAgentBySlug, primaryProducerSlug } from "@/lib/site-data";

const primaryProducer = getAgentBySlug(primaryProducerSlug);

export function CoverageEvaluationCta() {
  const t = useTranslations("home.coverageEvaluation");
  const mailto = `mailto:${primaryProducer?.email ?? agency.email}?subject=${encodeURIComponent(
    t("emailSubject"),
  )}&body=${encodeURIComponent(t("emailBody"))}`;

  return (
    <section data-analytics-location="coverage-evaluation" className="py-12 sm:py-16">
      <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-[2rem] bg-[linear-gradient(155deg,#6b0f12_0%,#b71c1c_52%,#da291c_100%)] p-8 text-center text-white shadow-[0_20px_54px_-28px_rgba(140,18,18,0.45)] sm:p-10">
          <div className="relative mx-auto inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/12 px-4 py-2 text-sm font-semibold uppercase tracking-[0.2em]">
            <ShieldCheck className="h-4 w-4" aria-hidden="true" />
            {t("badge")}
          </div>

          <h2 className="mt-5 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
            {t("heading")}
          </h2>

          <p className="mx-auto mt-4 max-w-2xl text-base leading-8 text-white/90">
            {t("body")}
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <a
              href={mailto}
              className="inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-bold text-gray-900 transition-colors hover:bg-blue-light"
              onClick={() => { haptic("nudge"); }}
            >
              {t("emailCta")}
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </a>
            <a
              href={agency.calendlyUrl}
              target="_blank"
              rel="noreferrer"
              className="editorial-btn-dark inline-flex items-center gap-2 rounded-full px-6 py-3 text-sm font-bold text-white"
              onClick={() => { press(); }}
            >
              {t("scheduleCta")}
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
