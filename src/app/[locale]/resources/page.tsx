import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { StructuredData } from "@/components/seo/structured-data";
import { SectionHeading } from "@/components/ui/section-heading";
import { SeoPageCard } from "@/components/ui/seo-page-card";
import { localizedPath, localizedUrl } from "@/lib/locale-path";
import { createPageMetadata } from "@/lib/metadata";
import { createBreadcrumbSchema } from "@/lib/seo";
import { seoPages } from "@/lib/seo-content";
import { absoluteUrl } from "@/lib/utils";

type ResourcesPageProps = {
  params: Promise<{ locale: string }>;
};

export async function generateMetadata({ params }: ResourcesPageProps): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "resources" });
  return createPageMetadata({
    title: t("metaTitle"),
    description: t("metaDescription"),
    path: "/resources",
    locale,
    keywords: [
      "california insurance resources",
      "homeowners insurance california",
      "ca fair plan guide",
      "insurance agent corona ca",
    ],
  });
}

export default async function ResourcesPage({ params }: ResourcesPageProps) {
  const { locale } = await params;
  setRequestLocale(locale);
  const tNav = await getTranslations("nav");
  const t = await getTranslations("resources");

  const breadcrumbSchema = createBreadcrumbSchema([
    { name: tNav("home"), path: localizedPath(locale) },
    { name: tNav("resources"), path: localizedPath(locale, "/resources") },
  ]);
  const collectionSchema = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: t("heading"),
    url: localizedUrl(locale, "/resources"),
    hasPart: seoPages.map((page) => ({
      "@type": page.pageType === "location" ? "WebPage" : "Article",
      name: page.title,
      url: absoluteUrl(`/${page.slug}`),
      dateModified: page.lastReviewed,
      keywords: page.keywords.join(", "),
    })),
  };

  return (
    <div className="bg-white pt-32">
      <StructuredData data={[breadcrumbSchema, collectionSchema]} />
      <section className="mx-auto max-w-7xl px-4 pb-24 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow={t("eyebrow")}
          title={t("heading")}
          description={t("subheading")}
          as="h1"
        />
        {seoPages.length ? (
          <div className="mt-12 grid gap-6 lg:grid-cols-2 xl:grid-cols-3">
            {seoPages.map((page) => (
              <SeoPageCard key={page.slug} page={page} as="h2" />
            ))}
          </div>
        ) : (
          <div className="mt-12 rounded-[2rem] border border-gray-100 bg-gray-50 px-6 py-12 text-center">
            <h2 className="font-display text-2xl font-bold text-gray-900">{t("emptyHeading")}</h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-gray-600">{t("emptyBody")}</p>
          </div>
        )}
      </section>
    </div>
  );
}
