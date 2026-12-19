import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "es"],
  defaultLocale: "en",
  localePrefix: "as-needed",
  // Page metadata and the sitemap know which articles and policies are English-only.
  alternateLinks: false,
});

export type AppLocale = (typeof routing.locales)[number];
