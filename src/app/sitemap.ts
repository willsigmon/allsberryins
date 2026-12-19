import type { MetadataRoute } from "next";

import { routing } from "@/i18n/routing";
import { languageAlternates, localizedUrl } from "@/lib/locale-path";
import { getSeoPagePath, seoPages } from "@/lib/seo-content";
import { agents, blogPosts, carrierPartners } from "@/lib/site-data";
import { slugify } from "@/lib/utils";

function entry(path: string, locale?: string) {
  // No locale: the body is in English even when viewed in the Spanish shell.
  return {
    url: localizedUrl(locale, path),
    alternates: { languages: languageAlternates(path, locale !== undefined) },
  };
}

export default function sitemap(): MetadataRoute.Sitemap {
  const staticRoutes = [
    "/",
    "/about",
    "/agents",
    "/contact",
    "/quote",
    "/evidence-of-insurance",
    "/blog",
    "/resources",
    "/carriers",
    "/review",
  ];
  const englishOnlyRoutes = ["/privacy", "/terms"];

  const staticEntries = routing.locales.flatMap((locale) =>
    staticRoutes.map((path) => ({
      ...entry(path, locale),
      changeFrequency: path === "/" ? ("weekly" as const) : ("monthly" as const),
      priority: path === "/" ? 1 : path === "/evidence-of-insurance" || path === "/quote" ? 0.9 : 0.8,
    })),
  );

  const englishOnlyEntries = englishOnlyRoutes.map((path) => ({
    ...entry(path),
    changeFrequency: "monthly" as const,
    priority: 0.8,
  }));

  const carrierEntries = routing.locales.flatMap((locale) =>
    carrierPartners.map((carrier) => ({
      ...entry(`/carriers/${slugify(carrier.name)}`, locale),
      changeFrequency: "monthly" as const,
      priority: 0.65,
    })),
  );

  const agentEntries = routing.locales.flatMap((locale) =>
    agents.map((agent) => ({
      ...entry(`/agents/${agent.slug}`, locale),
      changeFrequency: "monthly" as const,
      priority: 0.7,
    })),
  );

  const blogEntries = blogPosts.map((post) => ({
    ...entry(`/blog/${post.slug}`),
    lastModified: new Date(post.publishedAt),
    changeFrequency: "monthly" as const,
    priority: 0.64,
  }));

  const seoEntries = seoPages.map((page) => ({
    ...entry(getSeoPagePath(page.slug)),
    lastModified: new Date(page.lastReviewed),
    changeFrequency: page.pageType === "pillar" ? ("weekly" as const) : ("monthly" as const),
    priority: page.pageType === "location" ? 0.92 : page.pageType === "pillar" ? 0.88 : 0.84,
  }));

  return [
    ...staticEntries,
    ...englishOnlyEntries,
    ...carrierEntries,
    ...agentEntries,
    ...blogEntries,
    ...seoEntries,
  ];
}
