import type { Metadata } from "next";

import { routing } from "@/i18n/routing";
import { languageAlternates, localizedUrl } from "@/lib/locale-path";
import { absoluteUrl, siteUrl } from "@/lib/utils";

const googleSiteVerification =
  process.env.GOOGLE_SITE_VERIFICATION ?? process.env.NEXT_PUBLIC_GOOGLE_SITE_VERIFICATION;
const bingSiteVerification =
  process.env.BING_SITE_VERIFICATION ?? process.env.NEXT_PUBLIC_BING_SITE_VERIFICATION;

const defaultDescription =
  "Allsberry Insurance Agency is a Corona, California insurance office helping Southern California households and businesses with home, auto, business, life, FAIR Plan, wildfire, and coverage-review questions.";

const defaultKeywords = [
  "insurance agency corona ca",
  "insurance agent corona ca",
  "homeowners insurance california",
  "home insurance corona ca",
  "wildfire insurance california",
  "ca fair plan guide",
  "difference in conditions insurance california",
  "insurance inland empire",
  "business insurance southern california",
  "evidence of insurance request",
];

// Social-share media lives in public/share with a version in the filename.
// Link-preview caches key on the URL, so bump the version when the files change.
const shareMediaSize = { width: 1200, height: 630 } as const;
const sharePosterUrl = absoluteUrl("/share/og-v1.jpg");
const shareVideoUrl = absoluteUrl("/share/og-v1.mp4");

const shareImages = [
  {
    url: sharePosterUrl,
    secureUrl: sharePosterUrl,
    type: "image/jpeg",
    ...shareMediaSize,
    alt: "Allsberry Insurance Agency serving Corona, the Inland Empire, and Southern California",
  },
];

const shareVideos = [
  {
    url: shareVideoUrl,
    secureUrl: shareVideoUrl,
    type: "video/mp4",
    ...shareMediaSize,
  },
];

export const sharedMetadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "Allsberry Insurance Agency | Corona, CA Insurance Guidance",
    template: "%s | Allsberry Insurance Agency",
  },
  description: defaultDescription,
  keywords: defaultKeywords,
  verification: {
    google: googleSiteVerification || undefined,
    other: bingSiteVerification
      ? {
          "msvalidate.01": bingSiteVerification,
        }
      : undefined,
  },
  icons: {
    icon: [
      { url: "/favicon-32x32.png", sizes: "32x32", type: "image/png" },
      { url: "/favicon-16x16.png", sizes: "16x16", type: "image/png" },
    ],
    apple: [{ url: "/apple-touch-icon.png", sizes: "180x180" }],
  },
  manifest: "/site.webmanifest",
  alternates: {
    canonical: "/",
    languages: {
      en: "/",
      es: "/es",
      "x-default": "/",
    },
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  category: "Insurance",
  openGraph: {
    title: "Allsberry Insurance Agency | Corona, CA Insurance Guidance",
    description: defaultDescription,
    url: absoluteUrl(),
    siteName: "Allsberry Insurance Agency",
    locale: "en_US",
    alternateLocale: ["es_US"],
    type: "website",
    images: shareImages,
    videos: shareVideos,
  },
  twitter: {
    card: "summary_large_image",
    title: "Allsberry Insurance Agency | Corona, CA Insurance Guidance",
    description: defaultDescription,
    images: [sharePosterUrl],
  },
};

const ogLocaleByLocale: Record<string, string> = {
  en: "en_US",
  es: "es_US",
};

export function createPageMetadata(options: {
  title: string;
  description: string;
  path: string;
  keywords?: string[];
  locale?: string;
  type?: "website" | "article";
  /**
   * Use the title verbatim (skip the `| Allsberry Insurance Agency`
   * template append). For pages whose title is already brand-complete
   * and would otherwise exceed the ~70-char search-result truncation.
   */
  absoluteTitle?: boolean;
  /**
   * Legal and other English-only pages should canonicalize every locale
   * variant to the default-locale URL and skip Spanish hreflang / OG
   * alternates so they do not advertise an untranslated version.
   */
  localizeAlternates?: boolean;
}): Metadata {
  const {
    title,
    description,
    path,
    keywords,
    locale,
    absoluteTitle,
    localizeAlternates = true,
  } = options;
  const contentLocale = localizeAlternates && locale ? locale : routing.defaultLocale;
  const canonical = localizedUrl(contentLocale, path);

  const socialTitle = absoluteTitle ? title : `${title} | Allsberry Insurance Agency`;

  return {
    title: absoluteTitle ? { absolute: title } : title,
    description,
    keywords: keywords ?? defaultKeywords,
    alternates: {
      canonical,
      languages: languageAlternates(path, localizeAlternates),
    },
    openGraph: {
      title: socialTitle,
      description,
      type: options.type ?? "website",
      siteName: sharedMetadata.openGraph?.siteName,
      url: canonical,
      locale: ogLocaleByLocale[contentLocale],
      alternateLocale: localizeAlternates
        ? Object.entries(ogLocaleByLocale)
            .filter(([code]) => code !== contentLocale)
            .map(([, ogLocale]) => ogLocale)
        : undefined,
      images: shareImages,
      videos: shareVideos,
    },
    twitter: {
      title: socialTitle,
      description,
      images: [sharePosterUrl],
    },
  };
}
