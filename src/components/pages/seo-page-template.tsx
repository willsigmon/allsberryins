import Image from "next/image";
import { ExternalLink, MapPin, Phone } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import { StructuredData } from "@/components/seo/structured-data";
import { PageFaqSection } from "@/components/sections/page-faq-section";
import { LeftoverNotice } from "@/components/ui/leftover-notice";
import { SeoPageCard } from "@/components/ui/seo-page-card";
import { Link } from "@/i18n/navigation";
import type { SeoPage } from "@/lib/seo-content";
import { getSeoPagesBySlugs } from "@/lib/seo-content";
import { agency, agents, blogPosts } from "@/lib/site-data";
import { createBreadcrumbSchema, organizationSchema } from "@/lib/seo";
import { absoluteUrl } from "@/lib/utils";

type SeoPageTemplateProps = {
  page: SeoPage;
};

export async function SeoPageTemplate({ page }: SeoPageTemplateProps) {
  const locale = await getLocale();
  const tResources = await getTranslations("resources");
  const tBio = await getTranslations("agents.bios");
  const relatedPages = getSeoPagesBySlugs(page.relatedPageSlugs ?? []).filter(
    (relatedPage) => relatedPage.slug !== page.slug,
  );
  const relatedPosts = blogPosts.filter((post) => page.relatedBlogSlugs?.includes(post.slug));
  const relatedAgents = agents.filter((agent) => page.relatedAgentSlugs?.includes(agent.slug));
  const breadcrumbSchema = createBreadcrumbSchema([
    { name: "Home", path: "/" },
    { name: "Resources", path: "/resources" },
    { name: page.title, path: `/${page.slug}` },
  ]);
  const articleSchema =
    page.pageType === "location"
      ? {
          "@context": "https://schema.org",
          "@type": "WebPage",
          name: page.title,
          description: page.description,
          url: absoluteUrl(`/${page.slug}`),
          about: page.keywords,
          mainEntity: {
            "@id": organizationSchema["@id"],
          },
        }
      : {
          "@context": "https://schema.org",
          "@type": "Article",
          headline: page.title,
          description: page.description,
          dateModified: page.lastReviewed,
          author: {
            "@id": organizationSchema["@id"],
          },
          publisher: {
            "@id": organizationSchema["@id"],
          },
          mainEntityOfPage: absoluteUrl(`/${page.slug}`),
          keywords: page.keywords.join(", "),
          about: page.keywords,
        };
  const faqSchema = page.faqs.length
    ? {
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: page.faqs.map((faq) => ({
          "@type": "Question",
          name: faq.question,
          acceptedAnswer: {
            "@type": "Answer",
            text: faq.answer,
          },
        })),
      }
    : null;

  return (
    <div className="bg-white pt-32 pb-24">
      <StructuredData
        data={[organizationSchema, breadcrumbSchema, articleSchema, ...(faqSchema ? [faqSchema] : [])]}
      />

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[1.35fr_0.65fr] lg:gap-12">
          <div>
            <p className="text-sm font-semibold text-blue">{page.eyebrow}</p>
            <h1 className="mt-2 font-display text-3xl font-extrabold tracking-tight text-gray-900 sm:text-5xl">
              {page.title}
            </h1>
            <p className="mt-4 text-lg font-semibold leading-8 text-gray-900">{page.heroSummary}</p>
            {locale === "es" ? (
              <LeftoverNotice className="mt-6">{tResources("englishOnlyNotice")}</LeftoverNotice>
            ) : null}
            <p className="mt-4 text-lg leading-8 text-gray-600">{page.answer}</p>
            <ul className="mt-6 grid gap-3 border-l-2 border-blue/40 pl-5 text-base font-semibold leading-7 text-gray-900">
              {page.keyPoints.map((point) => (
                <li key={point}>{point}</li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/quote?product=home"
                className="inline-flex min-h-12 items-center rounded-full bg-navy px-6 text-base font-bold text-white transition-colors hover:bg-blue"
              >
                Start a home quote
              </Link>
              <Link
                href="/contact"
                className="inline-flex min-h-12 items-center rounded-full border border-gray-200 bg-white px-6 text-base font-bold text-gray-900 transition hover:border-blue hover:text-blue"
              >
                Talk to the team
              </Link>
            </div>
          </div>

          <aside className="grid content-start gap-6">
            <div className="hero-profile-shell rounded-card-lg p-6 text-white sm:p-8">
              <h2 className="font-display text-2xl font-extrabold tracking-tight">
                Questions? Ask our Corona office
              </h2>
              <address className="mt-5 grid gap-3 text-base not-italic text-white/85">
                <div className="flex gap-3">
                  <Phone className="mt-3 h-4 w-4 shrink-0" aria-hidden="true" />
                  <div>
                    <a
                      href={agency.phoneHref}
                      className="inline-flex min-h-11 items-center font-bold text-white underline underline-offset-4"
                    >
                      {agency.phone}
                    </a>
                    <p className="text-sm">{agency.hours}</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <MapPin className="mt-1 h-4 w-4 shrink-0" aria-hidden="true" />
                  <div>
                    <p>{agency.addressLine1}</p>
                    <p>{agency.cityStateZip}</p>
                  </div>
                </div>
              </address>
              <p className="mt-5 border-t border-white/16 pt-4 text-sm text-white/85">
                {page.reviewedBy}
              </p>
            </div>

            <div>
              <h2 className="font-display text-xl font-bold text-gray-900">Who this page is for</h2>
              <ul className="mt-3 grid list-disc gap-2 pl-5 text-base leading-7 text-gray-600">
                {page.whoItsFor.map((audience) => (
                  <li key={audience}>{audience}</li>
                ))}
              </ul>
            </div>
          </aside>
        </div>
      </section>

      <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid max-w-3xl gap-10">
          {page.sections.map((section) => (
            <article key={section.title}>
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-gray-900">
                {section.title}
              </h2>
              <p className="mt-3 text-base leading-8 text-gray-600">{section.body}</p>
              {section.bullets?.length ? (
                <ul className="mt-4 grid list-disc gap-2 pl-5 text-base leading-7 text-gray-600">
                  {section.bullets.map((bullet) => (
                    <li key={bullet}>{bullet}</li>
                  ))}
                </ul>
              ) : null}
              {section.callout ? (
                <p className="mt-5 rounded-2xl bg-blue-light px-5 py-4 text-base font-semibold leading-7 text-gray-900">
                  {section.callout}
                </p>
              ) : null}
            </article>
          ))}
        </div>
      </section>

      {page.comparison ? (
        <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
            {page.comparison.title}
          </h2>
          {page.comparison.description ? (
            <p className="mt-3 max-w-3xl text-base leading-8 text-gray-600">
              {page.comparison.description}
            </p>
          ) : null}
          <div className="mt-6 overflow-hidden rounded-card border border-gray-200">
            <div
              aria-hidden="true"
              className="hidden gap-6 bg-navy px-6 py-4 text-base font-semibold text-white sm:grid sm:grid-cols-[0.8fr_1fr_1fr]"
            >
              <span />
              <span>{page.comparison.leftLabel}</span>
              <span>{page.comparison.rightLabel}</span>
            </div>
            {page.comparison.rows.map((row) => (
              <div
                key={row.label}
                className="grid gap-3 border-t border-gray-200 px-5 py-5 text-base leading-7 text-gray-600 first:border-t-0 sm:grid-cols-[0.8fr_1fr_1fr] sm:gap-6 sm:px-6"
              >
                <h3 className="font-display font-bold text-gray-900">{row.label}</h3>
                <p>
                  <span className="block text-sm font-semibold text-gray-900 sm:sr-only">
                    {page.comparison?.leftLabel}
                  </span>
                  {row.left}
                </p>
                <p>
                  <span className="block text-sm font-semibold text-blue sm:sr-only">
                    {page.comparison?.rightLabel}
                  </span>
                  {row.right}
                </p>
              </div>
            ))}
          </div>
        </section>
      ) : null}

      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <PageFaqSection
          title="Questions people usually ask next"
          faqs={page.faqs}
          ctas={[
            { href: "/quote?product=home", label: "Start a quote" },
            { href: "/contact", label: "Contact the office" },
            { href: "/insurance-agency-corona-ca", label: "See the Corona office page" },
          ].filter((cta) => cta.href !== `/${page.slug}`)}
        />
      </div>

      {relatedPages.length ? (
        <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
            Related guides
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-4 lg:grid-cols-3 lg:gap-6">
            {relatedPages.map((relatedPage) => (
              <SeoPageCard key={relatedPage.slug} page={relatedPage} />
            ))}
          </div>
        </section>
      ) : null}

      {relatedPosts.length ? (
        <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
            From the Allsberry blog
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-6 xl:grid-cols-3">
            {relatedPosts.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="rounded-2xl border border-gray-200 bg-white p-5 transition-[border-color,background-color] duration-200 hover:border-blue/45 hover:bg-blue-light/40 sm:p-6"
              >
                <h3 className="font-display text-xl font-extrabold tracking-tight text-gray-900">
                  {post.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-gray-600">{post.excerpt}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {relatedAgents.length ? (
        <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6 lg:px-8">
          <h2 className="font-display text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
            Talk to a local team member about this
          </h2>
          <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2 lg:gap-6">
            {relatedAgents.map((agent) => (
              <Link
                key={agent.slug}
                href={`/agents/${agent.slug}`}
                className="flex items-start gap-4 rounded-2xl border border-gray-200 bg-white p-5 transition-[border-color,background-color] duration-200 hover:border-blue/45 hover:bg-blue-light/40 sm:p-6"
              >
                {agent.photo ? (
                  <Image
                    src={agent.photo.src}
                    alt=""
                    width={72}
                    height={72}
                    className="h-18 w-18 shrink-0 rounded-full object-cover object-top"
                  />
                ) : null}
                <div className="min-w-0">
                  <h3 className="font-display text-xl font-extrabold tracking-tight text-gray-900">
                    {agent.name}
                  </h3>
                  <p className="mt-0.5 text-sm font-semibold text-blue">{agent.title}</p>
                  <p className="mt-2 text-sm leading-6 text-gray-600">{tBio(agent.slug)}</p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {page.references?.length ? (
        <section className="mx-auto mt-14 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div>
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-gray-900 sm:text-3xl">
              Official references
            </h2>
            <div className="mt-6 grid gap-3">
              {page.references.map((reference) => (
                <a
                  key={reference.href}
                  href={reference.href}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-start justify-between gap-4 rounded-card border border-gray-100 bg-white px-5 py-4 transition hover:border-blue/20"
                >
                  <div>
                    <p className="text-sm font-semibold text-gray-900">{reference.label}</p>
                    <p className="mt-1 text-sm text-gray-500">{reference.source}</p>
                  </div>
                  <ExternalLink className="mt-1 h-4 w-4 shrink-0 text-blue transition group-hover:translate-x-0.5" />
                </a>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
