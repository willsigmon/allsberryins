"use client";

import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import { haptic, tap } from "@/lib/haptics";
import { agency } from "@/lib/site-data";

export function CtaBanner() {
  const t = useTranslations("home.ctaBanner");
  const tContact = useTranslations("contact");

  return (
    <section
      data-analytics-location="cta-banner"
      className="bg-[linear-gradient(135deg,#00205c_0%,#0a3578_30%,#00448f_54%,#0066b3_100%)] py-14 text-white sm:py-16"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:flex lg:items-center lg:justify-between lg:gap-12 lg:px-8">
        <div className="max-w-2xl">
          <h2 className="font-display text-3xl font-extrabold tracking-tight sm:text-4xl">
            {t("title")}
          </h2>
          <p className="mt-3 text-lg leading-8 text-white/85">{t("description")}</p>
        </div>
        <div className="mt-6 flex shrink-0 flex-col gap-3 sm:flex-row lg:mt-0">
          <Link
            href="/quote"
            className="inline-flex min-h-12 items-center justify-center rounded-full bg-red px-7 text-base font-bold text-on-red transition-colors hover:bg-red-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-red"
            onClick={() => {
              haptic("nudge");
            }}
          >
            {t("cta")}
          </Link>
          <a
            href={agency.phoneHref}
            onClick={() => {
              tap();
            }}
            className="editorial-btn-dark inline-flex min-h-12 items-center justify-center rounded-full px-7 text-base font-bold text-white"
          >
            {tContact("callCta", { phone: agency.phone })}
          </a>
        </div>
      </div>
    </section>
  );
}
