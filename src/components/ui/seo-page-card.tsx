import { ArrowRight } from "lucide-react";
import { useTranslations } from "next-intl";

import { Link } from "@/i18n/navigation";
import type { SeoPage } from "@/lib/seo-content";

type SeoPageCardProps = {
  page: SeoPage;
};

export function SeoPageCard({ page }: SeoPageCardProps) {
  const t = useTranslations("seoCard");

  return (
    <Link
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      href={`/${page.slug}` as any}
      className="group flex min-w-0 flex-col rounded-2xl border border-gray-200 bg-white p-5 transition-[border-color,background-color] duration-200 hover:border-blue/45 hover:bg-blue-light/40 sm:p-6"
    >
      <h3 className="font-display text-xl font-extrabold tracking-tight text-gray-900">
        {page.title}
      </h3>
      <p className="mt-2 flex-1 text-sm leading-6 text-gray-600">{page.description}</p>
      <span className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-blue">
        {t("readGuide")}
        <ArrowRight
          className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
          aria-hidden="true"
        />
      </span>
    </Link>
  );
}
