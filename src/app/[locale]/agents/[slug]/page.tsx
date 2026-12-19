import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { ArrowRight, Mail, Phone, QrCode, ShieldCheck } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { AgentContactForm } from "@/components/forms/agent-contact-form";
import { SaveContactButton } from "@/components/ui/save-contact-button";
import { StructuredData } from "@/components/seo/structured-data";
import { SeoPageCard } from "@/components/ui/seo-page-card";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { localizedPath, localizedUrl } from "@/lib/locale-path";
import { createPageMetadata } from "@/lib/metadata";
import { getSeoPagesForAgent } from "@/lib/seo-content";
import { agency, agents, getAgentBySlug, primaryProducerSlug } from "@/lib/site-data";
import { createBreadcrumbSchema, organizationSchema } from "@/lib/seo";
import { getAgentQrDestination } from "@/lib/agent-qr";
import { createMissingCatalogMetadata } from "@/lib/missing-catalog-slug";
import { buildTrackedHref } from "@/lib/tracking";
import { absoluteUrl } from "@/lib/utils";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) =>
    agents.map((agent) => ({ locale, slug: agent.slug })),
  );
}

type AgentPageProps = {
  params: Promise<{ locale: string; slug: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
};

export async function generateMetadata({ params }: AgentPageProps): Promise<Metadata> {
  const { locale, slug } = await params;
  const agent = getAgentBySlug(slug);

  if (!agent) {
    return createMissingCatalogMetadata("agent");
  }

  const tBio = await getTranslations({ locale, namespace: "agents.bios" });

  return createPageMetadata({
    title: agent.name,
    description: tBio(agent.slug),
    path: `/agents/${agent.slug}`,
    keywords: [agent.name, agent.title, ...agent.specialties],
    locale,
  });
}

export default async function AgentPage({ params, searchParams }: AgentPageProps) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const query = await searchParams;
  const agent = getAgentBySlug(slug);

  if (!agent) {
    notFound();
  }

  const tBio = await getTranslations("agents.bios");
  const t = await getTranslations("agentProfile");
  const tAgents = await getTranslations("agents");
  const tNav = await getTranslations("nav");
  const agentBio = tBio(agent.slug);
  const entryPoint = typeof query.entry === "string" ? query.entry : undefined;
  const qrDestination = getAgentQrDestination(agent.slug);

  const familyName = agent.name.split(" ").slice(1).join(" ") || undefined;
  const personSchema = {
    "@context": "https://schema.org",
    "@type": "Person",
    "@id": absoluteUrl(`/agents/${agent.slug}#person`),
    name: agent.name,
    givenName: agent.firstName,
    familyName,
    jobTitle: agent.title,
    worksFor: {
      "@id": organizationSchema["@id"],
    },
    telephone: agent.phone,
    email: agent.email,
    url: localizedUrl(locale, `/agents/${agent.slug}`),
    description: agentBio,
    image: agent.photo ? absoluteUrl(agent.photo.src) : undefined,
    knowsAbout: agent.specialties.length ? agent.specialties : undefined,
    ...(agent.license
      ? {
          hasCredential: [
            {
              "@type": "EducationalOccupationalCredential",
              credentialCategory: "license",
              name: agent.license,
            },
          ],
        }
      : {}),
  };
  const profilePageSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    name: `${agent.name} | Allsberry Insurance Agency`,
    url: localizedUrl(locale, `/agents/${agent.slug}`),
    mainEntity: personSchema,
  };
  const breadcrumbSchema = createBreadcrumbSchema([
    { name: tNav("home"), path: localizedPath(locale) },
    { name: tNav("agents"), path: localizedPath(locale, "/agents") },
    { name: agent.name, path: localizedPath(locale, `/agents/${agent.slug}`) },
  ]);

  const agentHighlights = [
    {
      label: t("coverageFocus"),
      value: agent.specialties.join(" • "),
      lang: "en",
    },
    {
      label: t("office"),
      value: t("officeValue", { area: agency.serviceArea }),
    },
    {
      label: t("mobileFirst"),
      value: t("mobileFirstValue"),
    },
  ].filter(({ value }) => value);
  const phoneHref = agent.phoneHref ?? agency.phoneHref;
  const relatedSeoPages = getSeoPagesForAgent(agent.slug).slice(0, 3);

  return (
    <div className="pt-32 pb-20" style={{ backgroundImage: "var(--hero-bg)" }}>
      <StructuredData data={[breadcrumbSchema, profilePageSchema]} />
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-blue/12 bg-white p-4 shadow-[0_24px_64px_-46px_rgba(0,32,92,0.55)]">
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.08fr)_minmax(320px,0.92fr)]">
            <article
              className="rounded-[1.75rem] border border-gray-100 p-6 shadow-[0_24px_60px_-52px_rgba(0,32,92,0.38)] lg:p-8"
              style={{ backgroundImage: "var(--panel-gradient)" }}
            >
              <Link
                href="/agents"
                className="inline-flex min-h-11 items-center text-sm font-semibold text-blue transition hover:text-gray-900"
              >
                ← {tAgents("backToTeam")}
              </Link>
              <div className="mt-4 inline-flex items-center gap-2 rounded-full border border-blue/10 bg-white px-3.5 py-2 text-[11px] font-semibold uppercase tracking-[0.2em] text-blue shadow-sm">
                <ShieldCheck className="h-3.5 w-3.5" />
                {t("directAgentPage")}
              </div>

              <div className="mt-6 grid gap-6 sm:grid-cols-[7rem_minmax(0,1fr)] sm:items-start">
                {agent.photo ? (
                  <div className="relative h-28 w-28 overflow-hidden rounded-full border-[3px] border-white shadow-xl">
                    <Image
                      src={agent.photo.src}
                      alt={agent.photo.alt}
                      width={112}
                      height={112}
                      className="h-full w-full object-cover object-top"
                    />
                  </div>
                ) : (
                  <div className="flex h-28 w-28 items-center justify-center rounded-full bg-[linear-gradient(145deg,#00205c_0%,#0066b3_100%)] text-4xl font-display font-extrabold text-white shadow-xl">
                    {agent.initials}
                  </div>
                )}

                <div className="min-w-0">
                  <h1 className="font-display text-4xl font-extrabold tracking-tight text-gray-900 sm:text-5xl">
                    {agent.name}
                  </h1>
                  <p lang="en" className="mt-2 text-sm font-semibold uppercase tracking-[0.2em] text-gray-600">
                    {agent.title}
                  </p>
                  <div lang="en" className="mt-4 flex flex-wrap gap-2">
                    {agent.specialties.map((specialty) => (
                      <span
                        key={specialty}
                        className="rounded-full bg-blue-light px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.16em] text-blue"
                      >
                        {specialty}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              <p className="mt-7 text-base leading-8 text-gray-600">{agentBio}</p>
              {agent.license ? (
                <p className="mt-4 text-sm font-semibold text-blue">{agent.license}</p>
              ) : null}

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                <a
                  href={phoneHref}
                  className="inline-flex min-h-11 items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-900 transition hover:border-blue hover:text-blue"
                  aria-label={`${tAgents("callAgent", { name: agent.firstName })}: ${agent.phone}`}
                >
                  <Phone className="h-5 w-5 shrink-0 text-blue" />
                  {agent.phone}
                </a>
                <a
                  href={`mailto:${agent.email}`}
                  className="inline-flex min-h-11 items-center gap-3 rounded-2xl border border-gray-200 bg-white px-4 py-3 text-sm font-semibold text-gray-900 transition hover:border-blue hover:text-blue"
                  aria-label={tAgents("emailAgent", { name: agent.firstName })}
                >
                  <Mail className="h-5 w-5 shrink-0 text-blue" />
                  {t("emailFirstName", { firstName: agent.firstName })}
                </a>
                <SaveContactButton
                  name={agent.name}
                  phone={agent.phone}
                  email={agent.email}
                  title={agent.title}
                  address={agency.fullAddress}
                  variant="light"
                  className="rounded-2xl border-gray-200 bg-white px-4 py-3 text-sm"
                />
              </div>

              <dl className="mt-6 grid gap-4 rounded-[1.4rem] border border-gray-100 bg-white/80 p-4 sm:grid-cols-3">
                {agentHighlights.map((highlight) => (
                  <div key={highlight.label} className="min-w-0">
                    <dt className="text-[11px] font-semibold uppercase tracking-[0.2em] text-gray-600">
                      {highlight.label}
                    </dt>
                    <dd lang={highlight.lang} className="mt-1 text-sm font-semibold leading-6 text-gray-900">
                      {highlight.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </article>

            <aside className="grid content-start gap-5">
              <article className="rounded-[1.75rem] border border-gray-100 bg-white p-6 shadow-[0_24px_60px_-52px_rgba(0,32,92,0.4)]">
                <div className="grid gap-6 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue">
                      {t("directLink")}
                    </p>
                    <h2 id="qr-heading" className="mt-3 font-display text-3xl font-extrabold leading-tight text-gray-900">
                      {qrDestination.isMainLandingPage
                        ? t("scanToVisitMain")
                        : t("scanToVisitAgent", { firstName: agent.firstName })}
                    </h2>
                    <p className="mt-3 text-sm leading-7 text-gray-600">
                      {qrDestination.isMainLandingPage
                        ? t("scanBodyMain")
                        : t("scanBodyAgent")}
                    </p>
                  </div>
                  <div className="mx-auto rounded-[1.35rem] border border-gray-100 bg-gray-50 p-3 sm:mx-0">
                    <QRCodeSVG
                      aria-labelledby="qr-heading"
                      value={qrDestination.absoluteUrl}
                      size={150}
                      fgColor="#00205C"
                      bgColor="#ffffff"
                      includeMargin
                    />
                  </div>
                </div>
                <div className="mt-5 flex flex-wrap items-center gap-3">
                  <Link
                    href={buildTrackedHref("/quote", {
                      agent: agent.slug,
                      entry: "agent-page-quote",
                      product: agent.slug === primaryProducerSlug ? "business" : "home",
                    })}
                    className="inline-flex items-center gap-2 rounded-full bg-navy px-5 py-3 text-sm font-bold text-white transition-colors hover:bg-blue"
                  >
                    {t("startWith", { firstName: agent.firstName })}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <p className="inline-flex items-center gap-2 text-sm font-medium text-gray-600">
                    <QrCode className="h-4 w-4 text-blue" />
                    {qrDestination.entryLabel}
                  </p>
                </div>
              </article>

              <article
                className="rounded-[1.75rem] border border-gray-100 p-6 shadow-[0_24px_60px_-52px_rgba(0,32,92,0.4)]"
                style={{ backgroundImage: "var(--surface-gradient)" }}
              >
                <p className="text-xs font-semibold uppercase tracking-[0.24em] text-blue">
                  {t("workingWith", { firstName: agent.firstName })}
                </p>
                <h2 className="mt-3 font-display text-3xl font-extrabold text-gray-900">
                  {t("whatToExpect")}
                </h2>
                <div className="mt-5 divide-y divide-[#c8d1dc] rounded-[1.25rem] border border-[#d7dee8] bg-white/85 px-4">
                  <p className="py-4 text-sm leading-7 text-[#26394f]">
                    {t("expectStep1", { firstName: agent.firstName })}
                  </p>
                  <p className="py-4 text-sm leading-7 text-[#26394f]">
                    {t("expectStep2", { firstName: agent.firstName })}
                  </p>
                  <p className="py-4 text-sm leading-7 text-[#26394f]">
                    {t("expectStep3", { firstName: agent.firstName })}
                  </p>
                </div>
              </article>
            </aside>
          </div>
        </div>

        <div className="mt-8 rounded-[2.4rem] border border-gray-100 bg-white p-8 shadow-[0_30px_70px_-52px_rgba(0,32,92,0.45)]">
          <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue">{t("leadForm")}</p>
          <h2 className="mt-3 font-display text-3xl font-extrabold text-gray-900">
            {t("getStartedWith", { firstName: agent.firstName })}
          </h2>
          <p className="mt-4 max-w-3xl text-base leading-8 text-gray-600">
            {t("leadFormBody", { firstName: agent.firstName })}
          </p>
          <div className="mt-8">
            <AgentContactForm
              agentName={agent.name}
              agentSlug={agent.slug}
              entryPoint={entryPoint}
            />
          </div>
        </div>

        {relatedSeoPages.length ? (
          <div className="mt-8 rounded-[2.4rem] border border-gray-100 bg-white p-8 shadow-[0_30px_70px_-52px_rgba(0,32,92,0.45)]">
            <p className="text-sm font-semibold uppercase tracking-[0.24em] text-blue">
              {t("relatedGuides")}
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold text-gray-900">
              {t("relatedGuidesHeading", { firstName: agent.firstName })}
            </h2>
            <p className="mt-4 max-w-3xl text-base leading-8 text-gray-600">
              {t("relatedGuidesBody")}
            </p>
            <div className="mt-8 grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {relatedSeoPages.map((relatedSeoPage) => (
                <SeoPageCard key={relatedSeoPage.slug} page={relatedSeoPage} />
              ))}
            </div>
          </div>
        ) : null}
      </section>
    </div>
  );
}
