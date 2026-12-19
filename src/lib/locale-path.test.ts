import { describe, expect, it } from "vitest";

import sitemap from "@/app/sitemap";
import { isAppLocale, localizedPath, stripLocalePrefix } from "@/lib/locale-path";
import { createPageMetadata } from "@/lib/metadata";
import { seoPages } from "@/lib/seo-content";
import { blogPosts } from "@/lib/site-data";
import { absoluteUrl } from "@/lib/utils";

describe("public page URLs", () => {
  it("uses the same localized canonical in social cards and the sitemap", () => {
    const entries = sitemap();
    for (const path of ["/", "/quote", "/agents/erin", "/carriers/farmers"]) {
      const es = absoluteUrl(path === "/" ? "/es" : `/es${path}`);
      const metadata = createPageMetadata({ title: "Title", description: "Description", path, locale: "es" });
      const languages = { en: absoluteUrl(path), es, "x-default": absoluteUrl(path) };

      expect(localizedPath("en", path)).toBe(path);
      expect(metadata.alternates).toEqual({ canonical: es, languages });
      expect(metadata.openGraph).toMatchObject({ url: es, locale: "es_US", type: "website" });
      for (const url of [es, absoluteUrl(path)]) {
        expect(entries.find((entry) => entry.url === url)?.alternates?.languages).toEqual(languages);
      }
    }
  });

  it("does not advertise an untranslated body as a Spanish article or policy", () => {
    const entries = sitemap();
    const paths = [
      "/terms", "/privacy",
      ...blogPosts.map((post) => `/blog/${post.slug}`),
      ...seoPages.map((page) => `/${page.slug}`),
    ];
    for (const path of paths) {
      const canonical = absoluteUrl(path);
      const metadata = createPageMetadata({
        title: "Title", description: "Description", path, locale: "es", localizeAlternates: false,
      });
      const languages = { en: canonical, "x-default": canonical };
      expect(metadata.alternates).toEqual({ canonical, languages });
      expect(metadata.openGraph).toMatchObject({ url: canonical, locale: "en_US" });
      expect(entries.find((entry) => entry.url === canonical)?.alternates?.languages).toEqual(languages);
      expect(entries.some((entry) => entry.url === absoluteUrl(`/es${path}`))).toBe(false);
    }
  });
});

describe("stripLocalePrefix", () => {
  it("leaves English as-needed paths unchanged", () => {
    expect(stripLocalePrefix("/")).toBe("/");
    expect(stripLocalePrefix("/quote")).toBe("/quote");
    expect(stripLocalePrefix("/agents/erin")).toBe("/agents/erin");
  });

  it("strips Spanish and explicit English prefixes", () => {
    expect(stripLocalePrefix("/es")).toBe("/");
    expect(stripLocalePrefix("/es/")).toBe("/");
    expect(stripLocalePrefix("/es/quote")).toBe("/quote");
    expect(stripLocalePrefix("/en/agents/erin")).toBe("/agents/erin");
    expect(stripLocalePrefix("es/evidence-of-insurance")).toBe("/evidence-of-insurance");
  });

  it("does not treat page slugs as locales", () => {
    expect(stripLocalePrefix("/evidence-of-insurance")).toBe("/evidence-of-insurance");
    expect(stripLocalePrefix("/blog/why-bundle-your-policies")).toBe("/blog/why-bundle-your-policies");
  });
});

describe("isAppLocale", () => {
  it("accepts configured locales only", () => {
    expect(isAppLocale("en")).toBe(true);
    expect(isAppLocale("es")).toBe(true);
    expect(isAppLocale("fr")).toBe(false);
    expect(isAppLocale("quote")).toBe(false);
  });
});
