"use client";

import Image from "next/image";
import { ArrowRight, Phone } from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useRef, useState } from "react";

import { getIcon } from "@/components/ui/icon-registry";
import { LeftoverNotice } from "@/components/ui/leftover-notice";
import { SaveContactButton } from "@/components/ui/save-contact-button";
import { Link, useRouter } from "@/i18n/navigation";
import { heroZipForQuote, parseHeroZip } from "@/lib/hero-zip";
import {
  buildHeroProductPreferenceCookie,
  getMostUsedHeroProduct,
  heroProductPreferenceStorageKey,
} from "@/lib/hero-product-preferences";
import {
  agency,
  heroProductSlugs,
  officialProfile,
  products,
  type ProductSlug,
} from "@/lib/site-data";
import { buildTrackedHref } from "@/lib/tracking";
import { cn } from "@/lib/utils";
import { haptic, press, tap } from "@/lib/haptics";

const heroProducts = products.filter((p) => heroProductSlugs.includes(p.slug));
const awardLogo = officialProfile.badges[0].image;
const districtAward = officialProfile.recognition[1];

function readHeroProductUsage() {
  if (typeof window === "undefined") {
    return {} as Partial<Record<ProductSlug, number>>;
  }

  try {
    const raw = window.localStorage.getItem(heroProductPreferenceStorageKey);

    if (!raw) {
      return {} as Partial<Record<ProductSlug, number>>;
    }

    const parsed = JSON.parse(raw) as Partial<Record<ProductSlug, number>>;

    return typeof parsed === "object" && parsed ? parsed : {};
  } catch {
    return {} as Partial<Record<ProductSlug, number>>;
  }
}

function rememberHeroProductSelection(productSlug: ProductSlug) {
  if (typeof window === "undefined") {
    return;
  }

  const usage = readHeroProductUsage();
  usage[productSlug] = (usage[productSlug] ?? 0) + 1;
  window.localStorage.setItem(heroProductPreferenceStorageKey, JSON.stringify(usage));
  document.cookie = buildHeroProductPreferenceCookie(getMostUsedHeroProduct(usage));
}

type HeroSectionProps = {
  initialProduct?: ProductSlug;
};

export function HeroSection({ initialProduct }: HeroSectionProps) {
  const router = useRouter();
  const t = useTranslations("heroSection");
  const tContact = useTranslations("contact");
  const tProducts = useTranslations("products");
  const tHeroHelp = useTranslations("heroHelp");
  const productGroupId = useId();
  const zipInputId = useId();
  const zipErrorId = useId();
  const startQuoteRef = useRef<HTMLButtonElement>(null);

  const [selectedProduct, setSelectedProduct] = useState<ProductSlug>(
    initialProduct ?? heroProducts[0]?.slug ?? "home",
  );
  const [zipCode, setZipCode] = useState("");
  const [zipLeftover, setZipLeftover] = useState(false);

  const startQuote = () => {
    const parsedZip = parseHeroZip(zipCode);
    setZipLeftover(parsedZip.kind === "invalid");
    if (parsedZip.kind === "invalid") {
      return;
    }

    router.push(
      buildTrackedHref("/quote", {
        entry: `hero-zip-${selectedProduct}`,
        product: selectedProduct,
        zip: heroZipForQuote(parsedZip),
      }),
    );
  };

  const handleProductSelect = (productSlug: ProductSlug) => {
    setSelectedProduct(productSlug);
    rememberHeroProductSelection(productSlug);
  };

  return (
    <section
      data-analytics-location="hero"
      className="grain-overlay relative overflow-hidden pt-28 sm:pt-32"
      style={{ backgroundImage: "var(--hero-bg)" }}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[36rem]"
        style={{ backgroundImage: "var(--hero-glow)" }}
      />

      <div className="relative mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 pb-12 sm:px-6 lg:grid-cols-[1.25fr_0.75fr] lg:items-center lg:gap-12 lg:px-8 lg:pb-16">
        <div className="min-w-0">
          <h1 className="text-balance font-display text-3xl font-extrabold tracking-tight text-gray-900 sm:text-4xl lg:text-5xl">
            {t("headline")}
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-gray-600 sm:text-lg sm:leading-8">
            {t("subtitle")}
          </p>

          <div className="surface-card-strong mt-6 lg:max-w-2xl rounded-[1.5rem] border border-gray-200/80 p-4 shadow-[0_14px_38px_-30px_rgba(0,32,92,0.35)] sm:p-6">
            <p id={productGroupId} className="font-display text-lg font-bold text-gray-900">
              {t("productQuestion")}
            </p>
            <div
              role="group"
              aria-labelledby={productGroupId}
              className="mt-3 grid grid-cols-3 gap-2"
            >
              {heroProducts.map((product) => {
                const Icon = getIcon(product.icon);
                const isActive = selectedProduct === product.slug;
                return (
                  <button
                    key={product.slug}
                    type="button"
                    aria-pressed={isActive}
                    onClick={() => {
                      haptic("selection");
                      handleProductSelect(product.slug);
                    }}
                    className={cn(
                      "flex min-h-16 min-w-0 flex-col items-center justify-center gap-1 rounded-xl border px-1 py-2 text-sm font-bold transition-[background-color,border-color,color] duration-150 sm:min-h-12 sm:flex-row sm:gap-2 sm:px-3",
                      isActive
                        ? "border-blue bg-navy text-white"
                        : "border-gray-200 bg-white text-gray-700 hover:border-blue hover:text-blue",
                    )}
                  >
                    <Icon className="h-5 w-5 shrink-0" aria-hidden="true" />
                    {tProducts(`${product.slug}.shortName` as never)}
                  </button>
                );
              })}
            </div>

            <p
              key={selectedProduct}
              aria-live="polite"
              className="hero-guidance-swap mt-4 text-sm leading-6 text-gray-600 sm:min-h-12"
            >
              {tHeroHelp(`${selectedProduct}.description` as never)}
            </p>

            <label
              htmlFor={zipInputId}
              className="mt-4 block text-sm font-semibold text-gray-900"
            >
              {t("zipLabel")}
            </label>
            <div className="mt-1.5 grid grid-cols-[minmax(0,1fr)_auto] gap-2 sm:gap-3">
              <input
                id={zipInputId}
                aria-describedby={zipLeftover ? zipErrorId : undefined}
                aria-invalid={zipLeftover}
                autoComplete="postal-code"
                className="h-12 min-w-0 rounded-xl border border-gray-200 bg-white px-4 text-base text-gray-900 outline-none transition-[border-color,box-shadow] focus:border-blue focus:ring-4 focus:ring-blue/10"
                inputMode="numeric"
                onChange={(event) => {
                  setZipCode(event.target.value);
                  if (zipLeftover) {
                    setZipLeftover(false);
                  }
                }}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    startQuoteRef.current?.click();
                  }
                }}
                value={zipCode}
              />
              <button
                ref={startQuoteRef}
                className="inline-flex h-12 items-center justify-center gap-2 rounded-xl bg-red px-5 text-base font-bold text-on-red transition-colors duration-150 hover:bg-red-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red focus-visible:ring-offset-2 sm:px-7"
                data-analytics-event="Quote Tap"
                data-analytics-location="hero-quote"
                onClick={() => {
                  haptic("nudge");
                  startQuote();
                }}
                type="button"
              >
                {t("startQuote")}
              </button>
            </div>
            {zipLeftover ? (
              <LeftoverNotice className="mt-3">
                <span id={zipErrorId}>{t("zipLeftover")}</span>
              </LeftoverNotice>
            ) : null}

            <p className="mt-4 border-t border-gray-200 pt-2 text-sm text-gray-600">
              {t("proofPrompt")}{" "}
              <Link
                href="/evidence-of-insurance"
                onClick={() => {
                  press();
                }}
                className="inline-flex min-h-11 items-center font-semibold text-blue underline underline-offset-4 hover:text-gray-900"
              >
                {t("proofLink")}
              </Link>
            </p>
          </div>
        </div>

        <div className="hero-profile-shell relative min-w-0 overflow-hidden rounded-[1.75rem] border border-white/16 p-5 text-white shadow-[0_28px_72px_-40px_rgba(0,32,92,0.72)] sm:p-7">
          <ElevationContour />

          <div className="relative">
            <div className="flex items-center gap-4">
              <div className="h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-white/30 lg:h-24 lg:w-24">
                <Image
                  src={officialProfile.headshot.src}
                  alt={officialProfile.headshot.alt}
                  width={96}
                  height={96}
                  priority
                  className="h-full w-full object-cover object-top"
                />
              </div>
              <div className="min-w-0">
                <p className="font-display text-xl font-extrabold text-white sm:text-2xl">
                  Erin Allsberry
                </p>
                <p className="mt-0.5 text-sm font-medium text-white/85">{t("erinTitle")}</p>
                <p className="mt-0.5 text-sm text-white/85">
                  {t("sinceFounded", { year: agency.founded })}
                </p>
              </div>
            </div>

            <ul className="mt-5 divide-y divide-white/15 border-y border-white/15">
              {officialProfile.badges.map((badge) => (
                <li key={badge.title} className="flex items-center gap-3 py-2.5">
                  <AwardThumbnail src={awardLogo.src} width={1258} height={658} fit="contain" />
                  <span className="text-sm font-semibold text-white">{badge.title}</span>
                </li>
              ))}
              <li className="flex items-center gap-3 py-2.5">
                <AwardThumbnail
                  src={districtAward.image.src}
                  alt={t("districtAwardAlt")}
                  width={2395}
                  height={2252}
                  fit="cover"
                />
                <span className="text-sm font-semibold text-white">
                  {districtAward.title}
                  <span className="block font-normal text-white/85">{t("farmersLabel")}</span>
                </span>
              </li>
            </ul>

            <div className="mt-5 flex flex-wrap items-center gap-2">
              <a
                href={agency.phoneHref}
                onClick={() => {
                  tap();
                }}
                className="inline-flex min-h-11 items-center gap-2 rounded-full bg-white px-4 text-sm font-bold text-gray-900 transition-colors hover:bg-blue-light"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                {tContact("callCta", { phone: agency.phone })}
              </a>
              <Link
                // eslint-disable-next-line @typescript-eslint/no-explicit-any
                href={buildTrackedHref("/agents/erin", { agent: "erin", entry: "hero-leadership-card" }) as any}
                onClick={() => {
                  tap();
                }}
                className="hero-profile-glass inline-flex min-h-11 items-center gap-1.5 rounded-full border px-4 text-sm font-bold text-white transition-colors hover:bg-white/15"
              >
                {t("meetErin")}
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <SaveContactButton
                name="Erin Allsberry"
                phone={agency.phone}
                email={agency.email}
                title="Agency Owner & Principal Agent"
                address="355 N Sheridan St, Ste 100, Corona, CA 92878"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

function AwardThumbnail({
  src,
  alt = "",
  width,
  height,
  fit,
}: {
  src: string;
  alt?: string;
  width: number;
  height: number;
  fit: "contain" | "cover";
}) {
  return (
    <span
      className={cn(
        "flex h-10 w-12 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-white/95",
        fit === "contain" && "p-1",
      )}
    >
      <Image
        src={src}
        alt={alt}
        width={width}
        height={height}
        sizes="48px"
        className={cn(
          "h-full w-full",
          fit === "contain" ? "object-contain" : "object-cover object-top",
        )}
      />
    </span>
  );
}

/** Subtle 1px Corona / Santa Ana foothill topographic elevation contour. */
function ElevationContour() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 480 420"
      fill="none"
      preserveAspectRatio="none"
      className="pointer-events-none absolute inset-0 h-full w-full opacity-[0.14]"
    >
      <path
        d="M-20 330 C 70 292, 145 344, 240 296 C 335 248, 405 278, 500 228"
        stroke="white"
        strokeWidth="1"
      />
      <path
        d="M-20 364 C 82 326, 165 372, 265 322 C 358 275, 420 302, 500 262"
        stroke="white"
        strokeWidth="1"
      />
      <path
        d="M-20 398 C 94 362, 185 402, 290 352 C 378 310, 434 334, 500 298"
        stroke="white"
        strokeWidth="1"
      />
      <path
        d="M210 -10 C 265 44, 345 28, 415 72 C 455 96, 480 120, 505 138"
        stroke="white"
        strokeWidth="1"
      />
    </svg>
  );
}
