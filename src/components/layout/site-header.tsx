"use client";

import Image from "next/image";
import { Menu, Phone, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";

import { LanguageSwitcher } from "@/components/language/language-switcher";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { Link, usePathname } from "@/i18n/navigation";
import { haptic, press, tap } from "@/lib/haptics";
import { allsberryCampaign } from "@/lib/allsberry-campaign";
import { agency } from "@/lib/site-data";
import { cn } from "@/lib/utils";

export function SiteHeader() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement | null>(null);
  const tNav = useTranslations("nav");
  const tCta = useTranslations("cta");
  const tHeader = useTranslations("header");

  useEffect(() => {
    let previous: boolean | undefined;
    const onScroll = () => {
      const next = window.scrollY > 80;
      if (next !== previous) {
        previous = next;
        setScrolled(next);
      }
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        menuButtonRef.current?.focus();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [menuOpen]);

  if (pathname === allsberryCampaign.path) {
    return null;
  }

  const elevatedHeader = pathname !== "/" || scrolled || menuOpen;

  const navigation = [
    { label: tNav("personal"), href: "/#personal-insurance" as const, match: null },
    { label: tNav("commercial"), href: "/#commercial-insurance" as const, match: null },
    { label: tNav("resources"), href: "/resources" as const, match: "/resources" },
    { label: tNav("about"), href: "/about" as const, match: "/about" },
    { label: tNav("blog"), href: "/blog" as const, match: "/blog" },
    { label: tNav("contact"), href: "/contact" as const, match: "/contact" },
  ];

  const isActive = (match: string | null) =>
    match ? pathname === match || pathname.startsWith(`${match}/`) : false;

  return (
    <header
      onBlur={({ currentTarget, relatedTarget }) => {
        if (relatedTarget && !currentTarget.contains(relatedTarget)) setMenuOpen(false);
      }}
      className={cn(
        "fixed inset-x-0 top-0 z-50 border-b border-white/10 bg-navy/98 transition-[box-shadow,background-color] duration-200",
        elevatedHeader
          ? "shadow-[0_18px_42px_-22px_rgba(0,32,92,0.58)]"
          : "shadow-[0_14px_28px_-28px_rgba(0,32,92,0.28)]",
      )}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-4 sm:px-6 lg:px-8">
        <Link href="/" className="flex shrink-0 items-center" aria-label={tHeader("agencyHome")}>
          <Image
            src="/media/brand/logos/allsberry-starlight.png"
            alt={tHeader("logoAlt")}
            width={112}
            height={64}
            priority
            className="h-12 w-auto sm:h-14 xl:h-16"
          />
        </Link>

        <nav
          aria-label={tHeader("navigation")}
          className="hidden items-center gap-3.5 min-[1280px]:gap-5 min-[1340px]:gap-7 min-[1180px]:flex"
        >
          {navigation.map((item) => {
            const active = isActive(item.match);
            return (
              <Link
                key={item.label}
                href={item.href}
                aria-current={active ? "page" : undefined}
                onClick={() => {
                  tap();
                }}
                className={cn(
                  "relative inline-flex min-h-11 items-center whitespace-nowrap rounded-sm text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-navy",
                  "after:absolute after:bottom-1.5 after:left-0 after:h-0.5 after:rounded-full after:transition-[width] after:duration-200 after:content-['']",
                  active
                    ? "text-white after:w-full after:bg-gold"
                    : "text-white/85 hover:text-white after:w-0 after:bg-white/70 hover:after:w-full",
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="hidden items-center gap-2 xl:gap-3 min-[1180px]:flex">
          <LanguageSwitcher />
          <ThemeToggle />
          <a
            href={agency.phoneHref}
            onClick={() => {
              press();
            }}
            className={cn(
              "inline-flex min-h-11 shrink-0 items-center gap-2 whitespace-nowrap rounded-full border px-3.5 py-2 text-[13px] font-semibold transition-colors xl:px-4 xl:text-sm",
              "border-white/20 text-white hover:border-white/40 hover:bg-white/10",
            )}
          >
            <Phone className="h-4 w-4" aria-hidden="true" />
            {agency.phone}
          </a>
          <Link
            href="/quote"
            onClick={() => {
              haptic("nudge");
            }}
            className="inline-flex min-h-11 shrink-0 items-center justify-center whitespace-nowrap rounded-full bg-red px-4 py-2.5 text-[13px] font-bold text-white transition-colors hover:bg-red-hover focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-red xl:px-5 xl:text-sm"
          >
            {tCta("getQuote")}
          </Link>
        </div>

        <button
          ref={menuButtonRef}
          type="button"
          className="inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/20 text-white min-[1180px]:hidden"
          aria-expanded={menuOpen}
          aria-controls={menuOpen ? "mobile-nav" : undefined}
          aria-label={menuOpen ? tHeader("closeMenu") : tHeader("openMenu")}
          onClick={() => {
            press();
            setMenuOpen((value) => !value);
          }}
        >
          {menuOpen ? <X className="h-5 w-5" aria-hidden="true" /> : <Menu className="h-5 w-5" aria-hidden="true" />}
        </button>
      </div>

      {menuOpen ? (
        <div
          id="mobile-nav"
          className="max-h-[calc(100dvh-5rem)] overflow-y-auto border-t border-white/12 bg-navy px-4 pb-6 pt-4 shadow-xl sm:max-h-[calc(100dvh-5.5rem)] min-[1180px]:hidden"
        >
          <nav aria-label={tHeader("navigation")} className="mx-auto flex max-w-7xl flex-col gap-2">
            {navigation.map((item) => (
              <Link
                key={item.label}
                href={item.href}
                aria-current={isActive(item.match) ? "page" : undefined}
                onClick={() => {
                  tap();
                  setMenuOpen(false);
                }}
                className="rounded-2xl px-4 py-3 text-base font-semibold text-white transition-colors hover:bg-white/10"
              >
                {item.label}
              </Link>
            ))}
            <div className="mt-3 grid gap-3 rounded-3xl border border-white/12 bg-white/6 p-4">
              <a
                href={agency.phoneHref}
                onClick={() => {
                  tap();
                  setMenuOpen(false);
                }}
                className="inline-flex min-h-11 items-center gap-2 text-sm font-semibold text-white/90"
              >
                <Phone className="h-4 w-4" aria-hidden="true" />
                {agency.phone}
              </a>
              <div className="grid grid-cols-2 gap-2">
                <LanguageSwitcher className="w-full justify-center" />
                <ThemeToggle className="w-full justify-center" />
              </div>
              <Link
                href="/quote"
                onClick={() => {
                  haptic("nudge");
                  setMenuOpen(false);
                }}
                className="inline-flex items-center justify-center rounded-full bg-red px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-red-hover"
              >
                {tCta("getQuote")}
              </Link>
            </div>
          </nav>
        </div>
      ) : null}
    </header>
  );
}
