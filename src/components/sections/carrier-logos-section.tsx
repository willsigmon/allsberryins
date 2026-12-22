import Image from "next/image";
import { useTranslations } from "next-intl";

import { SectionHeading } from "@/components/ui/section-heading";
import { Link } from "@/i18n/navigation";
import { listedCarrierCount, carrierPartners } from "@/lib/site-data";
import { slugify } from "@/lib/utils";

const HOMEPAGE_CARRIER_COUNT = 10;

export function CarrierLogosSection() {
  const t = useTranslations("home.carrierLogos");

  return (
    <section className="bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading title={t("title")} description={t("description")} align="center" />

        <ul className="mt-8 grid grid-cols-2 gap-3 sm:mt-10 sm:grid-cols-3 lg:grid-cols-5">
          {carrierPartners.slice(0, HOMEPAGE_CARRIER_COUNT).map((carrier) => (
            <li key={carrier.name}>
              <Link
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                href={`/carriers/${slugify(carrier.name)}` as any}
                aria-label={t("carrierLearnMore", { carrier: carrier.name })}
                className="flex h-full min-h-[4.5rem] items-center gap-3 rounded-2xl border border-gray-200 bg-white px-3 py-3 transition-[border-color,background-color] duration-200 hover:border-blue/45 hover:bg-blue-light/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue sm:px-4"
              >
                <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-gray-200 bg-white/95 p-1.5">
                  <Image
                    src={carrier.logoSrc}
                    alt=""
                    width={40}
                    height={40}
                    sizes="40px"
                    className="h-full w-full object-contain"
                  />
                </span>
                <span className="min-w-0 text-sm font-semibold leading-snug text-gray-900">
                  {carrier.name}
                </span>
              </Link>
            </li>
          ))}
        </ul>

        <div className="mt-6 text-center sm:mt-8">
          <Link
            href="/carriers"
            className="editorial-btn inline-flex min-h-12 items-center justify-center rounded-full px-6 text-base font-bold text-gray-900"
          >
            {t("seeAllCta", { count: listedCarrierCount })}
          </Link>
        </div>
      </div>
    </section>
  );
}
