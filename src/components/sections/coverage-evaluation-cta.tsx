"use client";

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
    <section data-analytics-location="coverage-evaluation" className="bg-blue-light py-12 sm:py-14">
      <div className="mx-auto grid max-w-7xl gap-6 px-4 sm:px-6 lg:grid-cols-[1fr_auto] lg:items-center lg:gap-16 lg:px-8">
        <div className="max-w-3xl">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
            {t("heading")}
          </h2>
          <p className="mt-3 text-base leading-7 text-gray-700">{t("body")}</p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row lg:flex-col">
          <a
            href={mailto}
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-navy px-6 text-base font-bold text-white transition-colors hover:bg-blue"
            onClick={() => {
              haptic("nudge");
            }}
          >
            {t("emailCta")}
          </a>
          <a
            href={agency.calendlyUrl}
            target="_blank"
            rel="noreferrer"
            className="editorial-btn inline-flex min-h-12 items-center justify-center rounded-full px-6 text-base font-bold text-gray-900"
            onClick={() => {
              press();
            }}
          >
            {t("scheduleCta")}
          </a>
        </div>
      </div>
    </section>
  );
}
