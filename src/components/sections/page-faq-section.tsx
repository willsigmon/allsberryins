import { ArrowRight } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";

import { SectionHeading } from "@/components/ui/section-heading";
import { Link } from "@/i18n/navigation";

type PageFaq = {
  question: string;
  answer: string;
};

type FaqCta = {
  href: string;
  label: string;
};

type PageFaqSectionProps = {
  eyebrow?: string;
  title: string;
  description?: string;
  faqs: readonly PageFaq[];
  ctas?: readonly FaqCta[];
};

export function PageFaqSection({
  eyebrow,
  title,
  description,
  faqs,
  ctas = [],
}: PageFaqSectionProps) {
  const t = useTranslations("pageFaq");
  const locale = useLocale();
  const resolvedEyebrow = eyebrow ?? <span lang={locale}>{t("defaultEyebrow")}</span>;

  return (
    <section className="mt-14 border-t border-gray-100 px-4 pt-14 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">
        <SectionHeading eyebrow={resolvedEyebrow} title={title} description={description} />

        <div className="mt-10 grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
          <div className="grid gap-4">
            {faqs.map((faq) => (
              <article
                key={faq.question}
                className="card-elevated rounded-[1.5rem] border border-gray-200/80 bg-[linear-gradient(180deg,var(--white)_0%,var(--gray-50)_100%)] p-6"
              >
                <h3 className="font-display text-xl font-bold text-gray-900">{faq.question}</h3>
                <p className="mt-3 text-sm leading-7 text-gray-600">{faq.answer}</p>
              </article>
            ))}
          </div>

          {ctas.length ? (
            <div className="rounded-[2rem] border border-blue/10 bg-[linear-gradient(180deg,var(--white)_0%,var(--gray-50)_100%)] p-8 shadow-[0_26px_60px_-44px_rgba(0,32,92,0.45)]">
              <p lang={locale} className="text-sm font-semibold uppercase tracking-[0.22em] text-blue">
                {t("fastPathEyebrow")}
              </p>
              <h3 lang={locale} className="mt-4 font-display text-3xl font-extrabold text-gray-900">
                {t("fastPathHeading")}
              </h3>
              <div className="mt-8 grid gap-3">
                {ctas.map((cta) => (
                  <Link
                    key={cta.href}
                    // eslint-disable-next-line @typescript-eslint/no-explicit-any
                    href={cta.href as any}
                    className="inline-flex items-center justify-between rounded-2xl border border-gray-200 bg-white px-5 py-4 text-sm font-bold text-gray-900 transition hover:border-blue hover:text-blue"
                  >
                    {cta.label}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                ))}
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </section>
  );
}
