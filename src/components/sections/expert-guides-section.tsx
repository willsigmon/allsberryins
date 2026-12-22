import { getTranslations } from "next-intl/server";

import { SeoPageCard } from "@/components/ui/seo-page-card";
import { SectionHeading } from "@/components/ui/section-heading";
import { Link } from "@/i18n/navigation";
import { getFeaturedSeoPages } from "@/lib/seo-content";

export async function ExpertGuidesSection() {
  const t = await getTranslations("home.expertGuides");
  const featuredPages = getFeaturedSeoPages();

  return (
    <section className="bg-white py-14 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading title={t("title")} description={t("description")} />

        <div className="mt-8 grid gap-4 lg:grid-cols-3 lg:gap-6">
          {featuredPages.map((page) => (
            <SeoPageCard key={page.slug} page={page} />
          ))}
        </div>

        <Link
          href="/resources"
          className="mt-4 inline-flex min-h-11 items-center text-base font-bold text-blue underline-offset-4 hover:underline"
        >
          {t("browseAll")}
        </Link>
      </div>
    </section>
  );
}
