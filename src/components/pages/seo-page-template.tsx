import { ArrowRight, ExternalLink, MapPin, Phone } from "lucide-react";
import { getLocale, getTranslations } from "next-intl/server";

import { StructuredData } from "@/components/seo/structured-data";
import { PageFaqSection } from "@/components/sections/page-faq-section";
import { LeftoverNotice } from "@/components/ui/leftover-notice";
import { SeoPageCard } from "@/components/ui/seo-page-card";
import { SectionHeading } from "@/components/ui/section-heading";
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
          inLanguage: "en",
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
          inLanguage: "en",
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
        inLanguage: "en",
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
    <div lang="en" className="bg-white pt-32 pb-24 wrap-anywhere">
      <StructuredData
        data={[organizationSchema, breadcrumbSchema, articleSchema, ...(faqSchema ? [faqSchema] : [])]}
      />

      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[1.15fr_0.85fr]">
          <div className="rounded-[2.6rem] border border-gray-100 bg-[linear-gradient(180deg,var(--white)_0%,var(--gray-50)_100%)] p-8 shadow-[0_30px_80px_-55px_rgba(0,32,92,0.45)] sm:p-10">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue">
              {page.eyebrow}
            </p>
            <h1 className="mt-4 font-display text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl">
              {page.title}
            </h1>
            {locale === "es" ? (
              <LeftoverNotice className="mt-6">
                <span lang={locale}>{tResources("englishOnlyNotice")}</span>
              </LeftoverNotice>
            ) : null}
            <p className="mt-6 text-lg leading-8 text-gray-600">{page.answer}</p>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {page.keyPoints.map((point) => (
                <div
                  key={point}
                  className="rounded-card border border-gray-100 bg-white px-5 py-5 text-sm font-semibold leading-7 text-gray-900 shadow-[0_20px_40px_-36px_rgba(0,32,92,0.35)]"
                >
                  {point}
                </div>
              ))}
            </div>
            <div className="mt-8 flex flex-wrap gap-3">
              <Link
                href="/quote?product=home"
                className="inline-flex items-center gap-2 rounded-full bg-navy px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-blue"
              >
                Start a home quote
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                href="/contact"
                className="inline-flex items-center gap-2 rounded-full border border-gray-200 bg-white px-5 py-3 text-sm font-bold text-gray-900 transition hover:border-blue hover:text-blue"
              >
                Talk to the team
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
            <div className="mt-6 flex flex-wrap gap-2">
              {page.keywords.slice(0, 5).map((keyword) => (
                <span
                  key={keyword}
                  className="rounded-full bg-blue-light px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-blue"
                >
                  {keyword}
                </span>
              ))}
            </div>
          </div>

          <aside className="grid gap-6">
            <div className="rounded-card-lg border border-gray-100 bg-navy p-8 text-white shadow-[0_30px_80px_-55px_rgba(0,32,92,0.65)]">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue-light">
                Local context
              </p>
              <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight">
                Southern California guidance, not generic filler
              </h2>
              <p className="mt-4 text-sm leading-7 text-white/80">{page.heroSummary}</p>
              <div className="mt-6 space-y-3 text-sm text-white/80">
                <div className="flex gap-3">
                  <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-blue-light" />
                  <div>
                    <p>{agency.addressLine1}</p>
                    <p>{agency.cityStateZip}</p>
                  </div>
                </div>
                <div className="flex gap-3">
                  <Phone className="mt-0.5 h-4 w-4 shrink-0 text-blue-light" />
                  <div>
                    <a className="inline-flex min-h-11 items-center underline underline-offset-4" href={agency.phoneHref}>{agency.phone}</a>
                    <p>{agency.hours}</p>
                  </div>
                </div>
              </div>
              <p className="mt-6 text-xs font-semibold uppercase tracking-[0.2em] text-white/55">
                {page.reviewedBy}
              </p>
            </div>

            <div className="rounded-card-lg border border-gray-100 bg-white p-8 shadow-[0_24px_60px_-45px_rgba(0,32,92,0.45)]">
              <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue">
                Who this page is for
              </p>
              <div className="mt-5 grid gap-3">
                {page.whoItsFor.map((audience) => (
                  <div
                    key={audience}
                    className="rounded-card border border-gray-100 bg-gray-50 px-4 py-4 text-sm leading-7 text-gray-600"
                  >
                    {audience}
                  </div>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </section>

      <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading
          eyebrow="What matters"
          title="Plain-English guidance for the decision in front of you"
          description="Each section answers one real question instead of trying to rank for everything at once."
        />
        <div className="mt-10 grid gap-6">
          {page.sections.map((section) => (
            <article
              key={section.title}
              className="rounded-card-lg border border-gray-100 bg-[linear-gradient(180deg,var(--white)_0%,var(--gray-50)_100%)] p-8 shadow-card"
            >
              <h2 className="font-display text-2xl font-extrabold tracking-tight text-gray-900">
                {section.title}
              </h2>
              <p className="mt-4 text-base leading-8 text-gray-600">{section.body}</p>
              {section.bullets?.length ? (
                <ul className="mt-6 grid gap-3 text-base leading-8 text-gray-600">
                  {section.bullets.map((bullet) => (
                    <li key={bullet}>• {bullet}</li>
                  ))}
                </ul>
              ) : null}
              {section.callout ? (
                <div className="mt-6 rounded-card border border-blue/10 bg-blue-light/35 px-5 py-4 text-sm font-semibold leading-7 text-blue">
                  {section.callout}
                </div>
              ) : null}
            </article>
          ))}
        </div>
      </section>

      {page.comparison ? (
        <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-card-lg border border-gray-100 bg-white px-3 py-8 shadow-[0_28px_70px_-50px_rgba(0,32,92,0.45)] sm:px-8">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue">
              Comparison
            </p>
            <h2 id="comparison-title" className="mt-4 font-display text-3xl font-extrabold tracking-tight text-gray-900">
              {page.comparison.title}
            </h2>
            {page.comparison.description ? (
              <p className="mt-4 max-w-3xl text-base leading-8 text-gray-600">
                {page.comparison.description}
              </p>
            ) : null}
            <div className="-mx-2 mt-8 overflow-x-auto rounded-card border border-gray-100 sm:mx-0">
              <table
                aria-labelledby="comparison-title"
                className="w-full text-left text-sm wrap-normal sm:table-fixed [&_th]:font-semibold [&_tr>*]:px-1 [&_tr>*]:py-4 [&_tr>*]:align-top min-[360px]:[&_tr>*]:px-2 sm:[&_tr>*]:px-5"
              >
                <thead className="bg-navy text-white">
                  <tr>
                    <th scope="col">Question</th>
                    <th scope="col">{page.comparison.leftLabel}</th>
                    <th scope="col">{page.comparison.rightLabel}</th>
                  </tr>
                </thead>
                <tbody className="leading-7 text-gray-600">
                  {page.comparison.rows.map((row) => (
                    <tr key={row.label} className="border-t border-gray-100">
                      <th scope="row" className="text-gray-900">{row.label}</th>
                      <td>{row.left}</td>
                      <td>{row.right}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      ) : null}

      <PageFaqSection
        title="Questions people usually ask next"
        description="These FAQs are written to be genuinely useful for searchers and answer engines, not stuffed into the page as filler."
        faqs={page.faqs}
        ctas={[
          { href: "/quote?product=home", label: "Start a quote" },
          { href: "/contact", label: "Contact the office" },
          { href: "/insurance-agency-corona-ca", label: "See the Corona office page" },
        ]}
      />

      {relatedPages.length ? (
        <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Keep going"
            title="Related guides in this California insurance cluster"
            description="The goal is one strong authority wedge, not scattered pages that compete with each other."
          />
          <div className="mt-8 grid gap-6 lg:grid-cols-3">
            {relatedPages.map((relatedPage) => (
              <SeoPageCard key={relatedPage.slug} page={relatedPage} />
            ))}
          </div>
        </section>
      ) : null}

      {relatedPosts.length ? (
        <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="Related reading"
            title="Supporting articles from the Allsberry blog"
            description="These posts reinforce the wedge with practical follow-up questions and renewal guidance."
          />
          <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {relatedPosts.map((post) => (
              <Link
                key={post.slug}
                href={`/blog/${post.slug}`}
                className="rounded-card-lg border border-gray-100 bg-white p-6 shadow-card transition hover:border-blue/20 hover:shadow-card-hover"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue">
                  Blog article
                </p>
                <h3 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-gray-900">
                  {post.title}
                </h3>
                <p className="mt-4 text-sm leading-7 text-gray-600">{post.excerpt}</p>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {relatedAgents.length ? (
        <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
          <SectionHeading
            eyebrow="People behind the page"
            title="Talk to a local team member about this topic"
            description="First-party expertise is stronger when a real office, real people, and clear next steps are easy to verify."
          />
          <div className="mt-8 grid gap-6 md:grid-cols-2 xl:grid-cols-3">
            {relatedAgents.map((agent) => (
              <Link
                key={agent.slug}
                href={`/agents/${agent.slug}`}
                className="rounded-card-lg border border-gray-100 bg-white p-6 shadow-card transition hover:border-blue/20 hover:shadow-card-hover"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.2em] text-blue">
                  {agent.title}
                </p>
                <h3 className="mt-3 font-display text-2xl font-extrabold tracking-tight text-gray-900">
                  {agent.name}
                </h3>
                <p lang={locale} className="mt-4 text-sm leading-7 text-gray-600">{tBio(agent.slug)}</p>
                <div className="mt-5 flex flex-wrap gap-2">
                  {agent.specialties.slice(0, 3).map((specialty) => (
                    <span
                      key={specialty}
                      className="rounded-full bg-blue-light px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-blue"
                    >
                      {specialty}
                    </span>
                  ))}
                </div>
              </Link>
            ))}
          </div>
        </section>
      ) : null}

      {page.references?.length ? (
        <section className="mx-auto mt-16 max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="rounded-card-lg border border-gray-100 bg-[linear-gradient(180deg,var(--white)_0%,var(--gray-50)_100%)] p-8 shadow-card">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue">
              Official references
            </p>
            <div className="mt-6 grid gap-4">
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
