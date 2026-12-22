"use client";

import Image from "next/image";
import { Facebook, Instagram, Linkedin, Lock, Mail, MapPin, MessageSquare, Phone, ShieldCheck } from "lucide-react";
import { useTranslations } from "next-intl";

import { Link, usePathname } from "@/i18n/navigation";
import { allsberryCampaign } from "@/lib/allsberry-campaign";
import { tap } from "@/lib/haptics";
import { agency } from "@/lib/site-data";

export function SiteFooter() {
  const pathname = usePathname();
  const t = useTranslations("footer");
  const tCommon = useTranslations("common");
  const tNav = useTranslations("nav");
  const tCta = useTranslations("cta");
  const tProducts = useTranslations("products");

  if (pathname === allsberryCampaign.path) {
    return null;
  }

  const quickLinks = [
    { label: tCta("getQuote"), href: "/quote" as const },
    { label: tNav("resources"), href: "/resources" as const },
    { label: tNav("agents"), href: "/agents" as const },
    { label: tNav("blog"), href: "/blog" as const },
    { label: tNav("contact"), href: "/contact" as const },
  ];

  const products = [
    { key: "home", href: "/quote?product=home" },
    { key: "auto", href: "/quote?product=auto" },
    { key: "business", href: "/quote?product=business" },
    { key: "workers-comp", href: "/quote?product=workers-comp" },
    { key: "life", href: "/quote?product=life" },
  ];

  return (
    <footer className="footer-mesh text-white">
      <div className="mx-auto grid max-w-7xl grid-cols-2 gap-x-6 gap-y-10 px-4 py-12 sm:px-6 lg:grid-cols-[1.2fr_0.8fr_0.8fr_1fr] lg:gap-12 lg:px-8 lg:py-16">
        <div className="col-span-2 lg:col-span-1">
          <div className="flex items-center gap-3">
            <Image
              src="/media/brand/aia-logo.png"
              alt="Allsberry Insurance Agency logo"
              width={40}
              height={40}
              className="h-10 w-10 object-contain brightness-0 invert"
            />
            <h2 className="font-display text-2xl font-extrabold tracking-tight">Allsberry Insurance Agency</h2>
          </div>
          <p className="mt-4 max-w-sm text-sm leading-7 text-white/75">
            {t("description")}
          </p>
          <div className="mt-6 flex items-center gap-3">
            <SocialLink href={agency.socials.facebook} label="Facebook">
              <Facebook className="h-4 w-4" />
            </SocialLink>
            <SocialLink href={agency.socials.instagram} label="Instagram">
              <Instagram className="h-4 w-4" />
            </SocialLink>
            <SocialLink href={agency.socials.linkedin} label="LinkedIn">
              <Linkedin className="h-4 w-4" />
            </SocialLink>
            <SocialLink href={agency.googleReviewUrl} label="Google Reviews">
              <svg className="h-4 w-4" viewBox="0 0 24 24" fill="currentColor"><path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92a5.06 5.06 0 0 1-2.2 3.32v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.1z" /><path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" /><path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" /><path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" /></svg>
            </SocialLink>
          </div>
        </div>

        <FooterColumn title={t("quickLinks")}>
          {quickLinks.map((link) => (
            <FooterTextLink key={link.label} href={link.href}>
              {link.label}
            </FooterTextLink>
          ))}
        </FooterColumn>

        <FooterColumn title={t("products")}>
          {products.map((product) => (
            <FooterTextLink key={product.key} href={product.href}>
              {tProducts(`${product.key}.shortName` as never)}
            </FooterTextLink>
          ))}
        </FooterColumn>

        <FooterColumn title={t("contactInfo")} className="col-span-2 lg:col-span-1">
          <div className="space-y-3 text-sm text-white/75">
            <div className="flex gap-3">
              <MapPin className="mt-1 h-4 w-4 shrink-0 text-white" />
              <a
                href={agency.socials.google}
                target="_blank"
                rel="noreferrer"
                className="block min-h-11 leading-6 transition hover:text-white"
              >
                <p>{agency.addressLine1}</p>
                <p>{agency.cityStateZip}</p>
              </a>
            </div>
            <div className="flex gap-3">
              <Phone className="mt-3.5 h-4 w-4 shrink-0 text-white" />
              <div>
                <a href={agency.phoneHref} className="inline-flex min-h-11 items-center text-base font-semibold text-white transition hover:text-white/75">
                  {agency.phone}
                </a>
                <div className="flex items-center gap-1.5">
                  <MessageSquare className="h-3 w-3" />
                  {tCommon("callsAndTexts")}
                </div>
                <p className="mt-1">{tCommon("hours")}</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Mail className="mt-3.5 h-4 w-4 shrink-0 text-white" />
              <a href={agency.emailHref} className="inline-flex min-h-11 items-center transition hover:text-white">
                {tCommon("emailUs")}
              </a>
            </div>
          </div>
        </FooterColumn>
      </div>

      <div className="footer-divider">
        <div className="mx-auto max-w-7xl px-4 py-5 sm:px-6 lg:px-8">
          <div className="flex flex-col gap-2 text-sm text-white/75 sm:flex-row sm:items-center sm:justify-between">
            <p>{t("copyright")}</p>
            <p>{agency.ownerLicense} • {agency.agencyLicense}</p>
          </div>
          <div className="mt-2 flex flex-wrap items-center gap-x-5 text-sm text-white/75">
            <Link href="/privacy" className="inline-flex min-h-11 items-center transition hover:text-white">
              {t("privacy")}
            </Link>
            <Link href="/terms" className="inline-flex min-h-11 items-center transition hover:text-white">
              {t("terms")}
            </Link>
            <a
              href="https://www.farmers.com/accessibility/"
              target="_blank"
              rel="noreferrer"
              className="inline-flex min-h-11 items-center transition hover:text-white"
            >
              {t("accessibility")}
            </a>
            <span className="hidden sm:inline text-white/20">|</span>
            <span className="inline-flex min-h-11 items-center gap-1.5">
              <Lock className="h-3 w-3" />
              {t("sslEncrypted")}
            </span>
            <span className="inline-flex min-h-11 items-center gap-1.5">
              <ShieldCheck className="h-3 w-3" />
              {t("wcagAccessible")}
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

type FooterColumnProps = {
  title: string;
  className?: string;
  children: React.ReactNode;
};

function FooterColumn({ title, className, children }: FooterColumnProps) {
  return (
    <div className={className}>
      <h3 className="font-display text-base font-bold text-white">{title}</h3>
      <div className="mt-2 grid lg:mt-3">{children}</div>
    </div>
  );
}

function FooterTextLink({ href, children }: { href: string; children: React.ReactNode }) {
  // Footer uses string hrefs (internal + external) — external detection handled simply.
  const isExternal = href.startsWith("http");
  if (isExternal) {
    return (
      <a href={href} className="inline-flex min-h-11 items-center text-sm text-white/75 transition hover:text-white lg:min-h-9">
        {children}
      </a>
    );
  }
  return (
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    <Link href={href as any} className="inline-flex min-h-11 items-center text-sm text-white/75 transition hover:text-white lg:min-h-9">
      {children}
    </Link>
  );
}

function SocialLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      aria-label={label}
      onClick={() => { tap(); }}
      className="social-glow inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/15 text-white/80 transition hover:text-white"
    >
      {children}
    </a>
  );
}
