"use client";

import Image from "next/image";
import {
  ArrowRight,
  MapPin,
  Phone,
  ShieldCheck,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useId, useState } from "react";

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
const heroHelpSlugs: ProductSlug[] = ["home", "auto", "renters", "life", "umbrella", "business"];

const productWordKeyMap: Partial<Record<ProductSlug, "word1" | "word2" | "word3" | "word4">> = {
  home: "word1",
  auto: "word2",
  life: "word3",
  business: "word4",
};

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
  const tProducts = useTranslations("products");
  const tHeroHelp = useTranslations("heroHelp");

  const [selectedProduct, setSelectedProduct] = useState<ProductSlug>(
    initialProduct ?? heroProducts[0]?.slug ?? "home",
  );
  const [zipCode, setZipCode] = useState("");
  const [zipLeftover, setZipLeftover] = useState(false);
  const zipErrorId = useId();

  const helpSlug: ProductSlug = heroHelpSlugs.includes(selectedProduct) ? selectedProduct : "home";
  const helpHeadline = tHeroHelp(`${helpSlug}.headline` as never);
  const helpDescription = tHeroHelp(`${helpSlug}.description` as never);
  const helpReasons = [
    tHeroHelp(`${helpSlug}.reason1` as never),
    tHeroHelp(`${helpSlug}.reason2` as never),
    tHeroHelp(`${helpSlug}.reason3` as never),
  ];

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

  const headlineWord = t(productWordKeyMap[selectedProduct] ?? "word1");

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

      <div className="relative mx-auto max-w-7xl px-4 pb-12 sm:px-6 lg:px-8 lg:pb-14">
        <h1 className="max-w-5xl text-balance font-display text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl lg:text-6xl">
          {t("tagline")}{" "}
          <span className="text-blue">{headlineWord}</span>
          {t("insuranceSuffix") ? <> {t("insuranceSuffix")}</> : null}
        </h1>

        <p className="mt-4 max-w-2xl text-lg leading-8 text-gray-600">
          {t("guidanceSubtitle")}
        </p>

        <div className="mt-5 flex flex-wrap items-center gap-3">
          <Link
            href="/quote"
            data-analytics-event="Quote Tap"
            data-analytics-location="hero-primary-quote"
            onClick={() => {
              haptic("nudge");
            }}
            className="inline-flex min-h-12 items-center justify-center rounded-xl bg-red px-6 py-3 text-base font-bold text-on-red shadow-[0_12px_28px_-14px_rgba(218,41,28,0.65)] transition-colors duration-150 hover:bg-red-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-on-red focus-visible:ring-offset-2 focus-visible:ring-offset-red"
          >
            {t("getQuote")}
          </Link>
        </div>

        <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-[1.15fr_0.85fr] lg:items-end">
          <div>
            <div className="grid grid-cols-3 gap-2">
              {heroProducts
                .filter((p) => p.slug === "home" || p.slug === "auto" || p.slug === "life")
                .map((product) => {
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
                        "inline-flex min-h-12 w-full items-center justify-center gap-2 rounded-2xl border px-2 py-3 text-sm font-bold transition-[background-color,border-color,color,box-shadow] duration-150 sm:px-4",
                        isActive
                          ? "border-navy bg-navy text-white shadow-[0_10px_24px_-12px_rgba(0,32,92,0.5)]"
                          : "border-gray-200 bg-white text-gray-700 hover:border-blue hover:text-blue",
                      )}
                    >
                      <Icon className="h-5 w-5" aria-hidden="true" />
                      {tProducts(`${product.slug}.shortName` as never)}
                    </button>
                  );
                })}
            </div>
            <div className="mt-2 grid grid-cols-3 gap-2">
              {heroProducts
                .filter((p) => p.slug !== "home" && p.slug !== "auto" && p.slug !== "life")
                .map((product) => {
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
                        "inline-flex min-h-11 w-full items-center justify-center gap-1.5 rounded-full border px-2 py-2 text-[12px] font-semibold whitespace-nowrap transition-[background-color,border-color,color] duration-150 sm:text-[13px]",
                        isActive
                          ? "border-navy bg-navy text-white"
                          : "border-gray-200 bg-white text-gray-700 hover:border-blue hover:text-blue",
                      )}
                    >
                      <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{tProducts(`${product.slug}.shortName` as never)}</span>
                    </button>
                  );
                })}
            </div>

            <div className="surface-card-strong mt-5 min-h-[12.25rem] rounded-[1.5rem] border border-gray-200/80 p-5 shadow-[0_14px_38px_-30px_rgba(0,32,92,0.2)]">
              <div key={helpSlug} className="hero-guidance-swap">
                <h2 className="font-display text-xl font-extrabold text-gray-900 sm:text-2xl">
                  {helpHeadline}
                </h2>
                <p className="mt-2 max-w-xl text-sm leading-6 text-gray-600">
                  {helpDescription}
                </p>
                <p className="mt-2 text-sm font-bold text-gray-900">
                  {t("submitZipPrompt")}
                </p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {helpReasons.map((reason) => (
                    <span
                      key={reason}
                      className="rounded-full border border-blue/15 bg-blue-light px-3 py-1.5 text-[11px] font-semibold text-blue"
                    >
                      {reason}
                    </span>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="flex flex-col justify-between rounded-[1.25rem] border border-blue/15 bg-blue-light/65 px-4 py-4">
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-white text-blue shadow-sm">
                    <ShieldCheck className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900">{t("bundleTitle")}</p>
                    <p className="mt-1 text-xs leading-5 text-gray-600">
                      {t("bundleBody")}
                    </p>
                  </div>
                </div>
                <p className="mt-3 text-center text-xs font-semibold text-gray-700">
                  {t("sinceFounded", { year: agency.founded })}
                </p>
              </div>
              <Link
                href="/evidence-of-insurance"
                onClick={() => {
                  press();
                }}
                className="group flex flex-col justify-between rounded-[1.25rem] border border-gray-200 bg-white px-4 py-4 shadow-sm transition-[border-color,background-color] duration-150 hover:border-blue/35 hover:bg-blue-light/35"
              >
                <div className="flex items-start gap-3">
                  <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-navy text-white shadow-sm">
                    <ArrowRight className="h-4 w-4" aria-hidden="true" />
                  </div>
                  <div>
                    <p className="text-sm font-bold text-gray-900">{t("needProofTitle")}</p>
                    <p className="mt-1 text-xs leading-5 text-gray-600">
                      {t("needProofBody")}
                    </p>
                  </div>
                </div>
                <div className="mt-3 text-center">
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-blue/20 bg-blue-light/60 px-3 py-1.5 text-xs font-semibold text-blue transition-[gap,background-color] duration-150 group-hover:gap-2 group-hover:bg-blue-light">
                    {t("startProofRequest")}
                    <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" aria-hidden="true" />
                  </span>
                </div>
              </Link>
            </div>
          </div>

          <div className="relative">
            <div className="hero-profile-shell relative overflow-hidden rounded-[1.75rem] border border-white/16 p-4 shadow-[0_28px_72px_-40px_rgba(0,32,92,0.72)] sm:p-5">
              {/* Subtle 1px Corona / Santa Ana foothill topographic elevation contour */}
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

              <div className="hero-profile-inner relative rounded-[1.35rem] border p-4 text-white">
                <div className="flex items-start gap-4">
                  <div className="relative h-18 w-18 shrink-0 overflow-hidden rounded-full border-2 border-white/30 shadow-[0_12px_30px_-16px_rgba(0,0,0,0.55)]">
                    <Image
                      src={officialProfile.headshot.src}
                      alt={officialProfile.headshot.alt}
                      width={72}
                      height={72}
                      priority
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                  <div className="flex min-w-0 flex-1 flex-wrap items-start justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-display text-xl font-extrabold text-white">
                        Erin Allsberry
                      </p>
                      <p className="mt-0.5 text-xs font-medium text-white/85">
                        {t("erinTitle")}
                      </p>
                    </div>

                    <div className="hero-profile-glass flex items-center gap-1.5 rounded-xl border px-3 py-2">
                      <MapPin className="h-4 w-4 shrink-0 fill-red text-red" aria-hidden="true" />
                      <span className="text-[11px] font-bold text-white/90">{t("locationBadge")}</span>
                    </div>
                  </div>
                </div>

                <div className="mt-3 grid gap-2 sm:grid-cols-2">
                  {officialProfile.badges.map((badge) => (
                    <div
                      key={badge.title}
                      className="hero-profile-glass flex items-center gap-2 rounded-[0.85rem] border px-2.5 py-2"
                    >
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-white/95 p-1">
                        <Image
                          src={badge.image.src}
                          alt={badge.image.alt}
                          width={1258}
                          height={658}
                          sizes="36px"
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <p className="font-display text-[11px] font-bold leading-tight text-white">
                        {badge.title}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="hero-profile-glass mt-2.5 overflow-hidden rounded-[0.85rem] border">
                  <div className="flex items-center gap-3 p-2.5">
                    <div className="h-10 w-16 shrink-0 overflow-hidden rounded-lg">
                      <Image
                        src={officialProfile.recognition[1].image.src}
                        alt={officialProfile.recognition[1].image.alt}
                        width={2395}
                        height={2252}
                        sizes="64px"
                        className="h-full w-full object-cover object-top"
                      />
                    </div>
                    <div>
                      <p className="font-display text-[11px] font-bold leading-tight text-white">
                        {officialProfile.recognition[1].title}
                      </p>
                      <p className="text-[11px] text-white/82">{t("farmersLabel")}</p>
                    </div>
                  </div>
                </div>

                <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                  {officialProfile.highlights
                    .filter((h) => h.label !== "Service area" && h.label !== "Phone")
                    .map((highlight) => (
                      <div
                        key={highlight.label}
                        className="hero-profile-pill rounded-full border px-2.5 py-1 text-[11px] font-semibold text-white/90"
                      >
                        {highlight.value}
                      </div>
                    ))}
                </div>

                <div className="mt-3 flex flex-wrap items-center gap-2">
                  <Link
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    href={buildTrackedHref("/agents/erin", { agent: "erin", entry: "hero-leadership-card" }) as any}
                    onClick={() => {
                      tap();
                    }}
                    className="inline-flex min-h-11 items-center gap-1.5 rounded-full bg-white px-3.5 py-2 text-xs font-bold text-gray-900 transition-colors hover:bg-blue-light"
                  >
                    {t("meetErin")}
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </Link>
                  <a
                    href={agency.phoneHref}
                    onClick={() => {
                      tap();
                    }}
                    aria-label={`${t("contactLabel")}: ${agency.phone}`}
                    className="hero-profile-glass inline-flex min-h-11 items-center gap-1.5 rounded-full border px-3.5 py-2 text-xs font-bold text-white transition-colors hover:bg-white/15"
                  >
                    <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                    {t("contactLabel")}
                  </a>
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

            <div className="surface-card mt-4 rounded-2xl border border-gray-200/90 p-3 shadow-[0_12px_32px_-24px_rgba(0,32,92,0.34)]">
              <div className="flex flex-wrap items-center gap-3">
                <input
                  aria-invalid={zipLeftover}
                  aria-describedby={zipLeftover ? zipErrorId : undefined}
                  aria-label={t("zipLabel")}
                  className="h-11 min-w-36 flex-1 rounded-xl border border-gray-200 bg-white px-4 text-base text-gray-900 outline-none transition-[border-color,box-shadow] placeholder:text-gray-500 focus:border-blue focus:ring-4 focus:ring-blue/10"
                  inputMode="numeric"
                  onChange={(event) => {
                    setZipCode(event.target.value);
                    if (zipLeftover) {
                      setZipLeftover(false);
                    }
                  }}
                  placeholder={t("zipPlaceholder")}
                  value={zipCode}
                />
                <button
                  className="inline-flex h-11 shrink-0 items-center justify-center gap-2 rounded-xl bg-red px-5 text-sm font-bold text-white transition-[background-color,transform] duration-150 hover:bg-red-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red focus-visible:ring-offset-2"
                  data-analytics-event="Quote Tap"
                  data-analytics-location="hero-quote"
                  onClick={() => {
                    haptic("nudge");
                    startQuote();
                  }}
                  type="button"
                >
                  {t("startQuote")}
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>
              {zipLeftover ? (
                <LeftoverNotice className="mt-3">
                  <span id={zipErrorId}>{t("zipLeftover")}</span>
                </LeftoverNotice>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
