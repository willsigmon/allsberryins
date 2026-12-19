"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { useState } from "react";

import { SectionHeading } from "@/components/ui/section-heading";
import { Link } from "@/i18n/navigation";
import { listedCarrierCount, carrierPartners } from "@/lib/site-data";
import { slugify } from "@/lib/utils";

const INITIAL_VISIBLE_CARRIERS = 10;

export function CarrierLogosSection() {
  const t = useTranslations("home.carrierLogos");
  const [expanded, setExpanded] = useState(false);

  const visibleCarriers = expanded
    ? carrierPartners
    : carrierPartners.slice(0, INITIAL_VISIBLE_CARRIERS);
  const hasMoreCarriers = carrierPartners.length > INITIAL_VISIBLE_CARRIERS;

  return (
    <section className="scene-band-seam grain-overlay bg-white py-20 sm:py-24">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow={t("eyebrow")}
          title={t("title")}
          description={t("description", { count: listedCarrierCount })}
          align="center"
        />

        <div className="mt-12 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-5">
          {visibleCarriers.map((carrier) => (
            <Link
              key={carrier.name}
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              href={`/carriers/${slugify(carrier.name)}` as any}
              aria-label={t("carrierLearnMore", { carrier: carrier.name })}
              className="card-elevated flex min-h-[5rem] items-center gap-2 rounded-2xl border border-gray-200/80 px-2 py-3 wrap-anywhere sm:gap-3 sm:px-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue hover:border-blue/40"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-[rgba(255,255,255,0.96)] p-1.5">
                <Image
                  src={carrier.logoSrc}
                  alt={t("carrierLogoAlt", { carrier: carrier.name })}
                  width={40}
                  height={40}
                  sizes="40px"
                  className="h-full w-full object-contain"
                />
              </div>
              <span className="text-sm font-semibold leading-snug text-gray-900">
                {carrier.name}
              </span>
            </Link>
          ))}
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          {hasMoreCarriers ? (
            <button
              type="button"
              aria-expanded={expanded}
              onClick={() => setExpanded((current) => !current)}
              className="editorial-btn inline-flex min-h-11 items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold text-navy"
            >
              {expanded
                ? t("showTop", { count: INITIAL_VISIBLE_CARRIERS })
                : t("showAll", { count: carrierPartners.length })}
            </button>
          ) : null}
          <Link
            href="/carriers"
            className="inline-flex min-h-11 items-center justify-center rounded-full border border-navy/25 px-5 py-2.5 text-sm font-semibold text-navy transition-colors hover:border-navy/50 hover:bg-blue-light/50"
          >
            {t("seeAllCta")} →
          </Link>
        </div>
      </div>
    </section>
  );
}
