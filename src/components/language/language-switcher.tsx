"use client";

import { Check, ChevronDown, Globe } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useId } from "react";

import { headerPopoverClass, useHeaderPopover } from "@/components/layout/use-header-popover";
import { usePathname, useRouter } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { routing } from "@/i18n/routing";
import { localeSwitchHref } from "@/lib/locale-query";
import { cn } from "@/lib/utils";

type LanguageSwitcherProps = {
  className?: string;
};

const localeLabelKey: Record<AppLocale, "englishLabel" | "spanishLabel"> = {
  en: "englishLabel",
  es: "spanishLabel",
};

const localeHelperKey: Record<AppLocale, "englishHelper" | "spanishHelper"> = {
  en: "englishHelper",
  es: "spanishHelper",
};

const shortCode: Record<AppLocale, string> = {
  en: "EN",
  es: "ES",
};

const OVERLAY_LIFETIME_MS = 1280;

function spawnLocaleOverlay({
  label,
  shortCode,
}: {
  label: string;
  shortCode: string;
}) {
  if (typeof document === "undefined") return;

  // Purge any existing overlay so back-to-back clicks don't stack.
  document.querySelectorAll("[data-locale-overlay]").forEach((el) => el.remove());

  const overlay = document.createElement("div");
  overlay.setAttribute("data-locale-overlay", "");
  overlay.setAttribute("role", "status");
  overlay.setAttribute("aria-live", "polite");

  const pill = document.createElement("div");
  pill.className = "locale-overlay-pill";

  const chip = document.createElement("span");
  chip.className = "locale-overlay-chip";
  chip.textContent = shortCode;
  chip.setAttribute("aria-hidden", "true");

  const text = document.createElement("span");
  text.textContent = label;

  const bar = document.createElement("span");
  bar.className = "locale-overlay-bar";
  bar.setAttribute("aria-hidden", "true");

  pill.append(chip, text, bar);
  overlay.append(pill);
  document.body.appendChild(overlay);
  document.documentElement.classList.add("locale-switching");

  window.setTimeout(() => {
    overlay.remove();
    document.documentElement.classList.remove("locale-switching");
  }, OVERLAY_LIFETIME_MS);
}

export function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const helperId = useId();
  const { open, setOpen, wrapperRef, buttonRef, panelRef } = useHeaderPopover();

  const t = useTranslations("languageSwitcher");
  const locale = useLocale() as AppLocale;
  const router = useRouter();
  const pathname = usePathname();

  const changeLocale = (next: AppLocale) => {
    setOpen(false);
    buttonRef.current?.focus();
    if (next === locale) {
      return;
    }

    spawnLocaleOverlay({
      label: t("switchingTo", { name: t(localeLabelKey[next]) }),
      shortCode: shortCode[next],
    });

    const search = typeof window !== "undefined" ? window.location.search : "";
    router.replace(localeSwitchHref(pathname, search), { locale: next });
  };

  // This paid-campaign route intentionally has one owner-approved English variant.
  // Do not offer a locale destination that does not contain translated content.
  if (pathname === "/allsberry-agency") return null;

  return (
    <div ref={wrapperRef} className="relative">
      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((value) => !value)}
        className={cn(
          "inline-flex min-h-11 items-center gap-1.5 rounded-full border border-white/28 bg-white/8 px-2.5 py-1.5 text-xs font-semibold text-white transition hover:border-white/45 hover:bg-white/14 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white/80 focus-visible:ring-offset-2 focus-visible:ring-offset-navy",
          className,
        )}
        title={t("label")}
        aria-label={`${shortCode[locale]}: ${t("label")}`}
        aria-describedby={helperId}
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        <Globe className="h-3.5 w-3.5" />
        <span aria-hidden="true" className="text-[11px] font-bold">
          {shortCode[locale]}
        </span>
        <ChevronDown
          className={cn("h-3 w-3 transition-transform", open && "rotate-180")}
        />
      </button>

      <span id={helperId} className="sr-only" aria-live="polite">
        {t(localeLabelKey[locale])}
      </span>

      {open ? (
        <div
          role="dialog"
          aria-label={t("label")}
          ref={panelRef}
          className={cn(headerPopoverClass, "max-w-sm min-[1180px]:w-[17rem]")}
        >
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-white/55">
            {t("sectionTitle")}
          </p>
          <div className="mt-3 grid gap-2">
            {routing.locales.map((option) => {
              const active = option === locale;
              return (
                <button
                  key={option}
                  type="button"
                  aria-pressed={active}
                  onClick={() => changeLocale(option)}
                  className={cn(
                    "flex items-start justify-between rounded-2xl border px-3.5 py-3 text-left transition",
                    active
                      ? "border-white/28 bg-white/12 text-white"
                      : "border-white/10 bg-white/5 text-white/82 hover:border-white/22 hover:bg-white/9",
                  )}
                >
                  <span>
                    <span className="block text-sm font-semibold">
                      {t(localeLabelKey[option])}
                    </span>
                    <span className="mt-1 block text-[11px] leading-4 text-white/62">
                      {t(localeHelperKey[option])}
                    </span>
                  </span>
                  {active ? <Check className="mt-0.5 h-4 w-4 shrink-0" /> : null}
                </button>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
