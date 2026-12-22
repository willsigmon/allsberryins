import type { Metadata } from "next";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Mail, Phone } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import { getTranslations, setRequestLocale } from "next-intl/server";

import { AgentContactForm } from "@/components/forms/agent-contact-form";
import { SaveContactButton } from "@/components/ui/save-contact-button";
import { StructuredData } from "@/components/seo/structured-data";
import { SeoPageCard } from "@/components/ui/seo-page-card";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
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
    keywords: [agent.name, agent.title, "Southern California insurance agent", "personalized insurance guidance"],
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
    url: absoluteUrl(`/agents/${agent.slug}`),
    description: agentBio,
    image: agent.photo ? absoluteUrl(agent.photo.src) : undefined,
    knowsAbout: agent.specialties,
    knowsLanguage: agent.languages?.includes("Spanish") ? ["en", "es"] : ["en"],
    ...(agent.license
      ? {
          hasCredential: [
            {
              "@type": "EducationalOccupationalCredential",
              credentialCategory: "license",
              name: `California Insurance License ${agent.license}`,
            },
          ],
        }
      : {}),
  };
  const profilePageSchema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    name: `${agent.name} | Allsberry Insurance Agency`,
    url: absoluteUrl(`/agents/${agent.slug}`),
    mainEntity: personSchema,
  };
  const breadcrumbSchema = createBreadcrumbSchema([
    { name: tNav("home"), path: "/" },
    { name: tNav("agents"), path: "/agents" },
    { name: agent.name, path: `/agents/${agent.slug}` },
  ]);

  const agentHighlights = [
    {
      label: t("coverageFocus"),
      value: agent.specialties.join(" • "),
    },
    {
      label: t("office"),
      value: t("officeValue", { area: agency.serviceArea }),
    },
  ];
  const phoneHref = agent.phoneHref ?? agency.phoneHref;
  const relatedSeoPages = getSeoPagesForAgent(agent.slug).slice(0, 3);

  return (
    <div className="pt-32 pb-20" style={{ backgroundImage: "var(--hero-bg)" }}>
      <StructuredData data={[breadcrumbSchema, profilePageSchema]} />
      <section className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="rounded-[2rem] border border-blue/12 bg-white p-2 sm:p-4 shadow-[0_24px_64px_-46px_rgba(0,32,92,0.55)]">
          <div className="grid grid-cols-1 gap-5 lg:grid-cols-[minmax(0,1.08fr)_minmax(320px,0.92fr)]">
            <article
              className="rounded-[1.75rem] border border-gray-100 p-5 shadow-[0_24px_60px_-52px_rgba(0,32,92,0.38)] sm:p-6 lg:p-8"
              style={{ backgroundImage: "var(--panel-gradient)" }}
            >
              <Link
                href="/agents"
                className="inline-flex min-h-11 items-center text-sm font-semibold text-blue transition hover:text-gray-900"
              >
                ← {tAgents("backToTeam")}
              </Link>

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
                  <p className="mt-2 text-sm font-semibold uppercase tracking-[0.2em] text-gray-600">
                    {agent.title}
                  </p>
                </div>
              </div>

              <p className="mt-7 text-base leading-8 text-gray-600">{agentBio}</p>
              {agent.license ? (
                <p className="mt-4 text-sm font-semibold text-blue">{agent.license}</p>
              ) : null}

              <div className="mt-6 flex flex-wrap gap-3">
                <a
                  href={phoneHref}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-gray-200 bg-white px-4 text-sm font-bold text-gray-900 transition hover:border-blue hover:text-blue"
                  aria-label={tAgents("callAgent", { name: agent.firstName })}
                >
                  <Phone className="h-4 w-4 shrink-0 text-blue" aria-hidden="true" />
                  {agent.phone}
                </a>
                <a
                  href={`mailto:${agent.email}`}
                  className="inline-flex min-h-11 items-center gap-2 rounded-full border border-gray-200 bg-white px-4 text-sm font-bold text-gray-900 transition hover:border-blue hover:text-blue"
                  aria-label={tAgents("emailAgent", { name: agent.firstName })}
                >
                  <Mail className="h-4 w-4 shrink-0 text-blue" aria-hidden="true" />
                  {t("emailFirstName", { firstName: agent.firstName })}
                </a>
                <SaveContactButton
                  name={agent.name}
                  phone={agent.phone}
                  email={agent.email}
                  title={agent.title}
                  address={agency.fullAddress}
                  variant="light"
                  className="border-gray-200 bg-white"
                />
              </div>

              <dl className="mt-6 grid gap-4 rounded-[1.4rem] border border-gray-200 bg-white p-4 sm:grid-cols-2">
                {agentHighlights.map((highlight) => (
                  <div key={highlight.label} className="min-w-0">
                    <dt className="text-sm text-gray-600">{highlight.label}</dt>
                    <dd className="mt-0.5 text-base font-semibold leading-6 text-gray-900">
                      {highlight.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </article>

            <aside className="grid content-start gap-5">
              <article
                className="rounded-[1.75rem] border border-gray-100 p-5 shadow-[0_24px_60px_-52px_rgba(0,32,92,0.4)] sm:p-6"
                style={{ backgroundImage: "var(--surface-gradient)" }}
              >
                <h2 className="font-display text-2xl font-extrabold text-gray-900">
                  {t("whatToExpect", { firstName: agent.firstName })}
                </h2>
                <ol className="mt-4 divide-y divide-gray-200 border-y border-gray-200">
                  {(["expectStep1", "expectStep2", "expectStep3"] as const).map((step, index) => (
                    <li key={step} className="flex gap-4 py-4 text-base leading-7 text-gray-600">
                      <span className="font-display font-extrabold text-blue" aria-hidden="true">
                        {index + 1}
                      </span>
                      {t(step, { firstName: agent.firstName })}
                    </li>
                  ))}
                </ol>
                <Link
                  href={buildTrackedHref("/quote", {
                    agent: agent.slug,
                    entry: "agent-page-quote",
                    product: agent.slug === primaryProducerSlug ? "business" : "home",
                  })}
                  className="mt-5 inline-flex min-h-12 items-center rounded-full bg-navy px-6 text-base font-bold text-white transition-colors hover:bg-blue"
                >
                  {t("startWith", { firstName: agent.firstName })}
                </Link>
              </article>

              <article className="flex items-center gap-4 rounded-[1.75rem] border border-gray-100 bg-white p-5 shadow-[0_24px_60px_-52px_rgba(0,32,92,0.4)]">
                <div className="shrink-0 overflow-hidden rounded-xl border border-gray-200">
                  <QRCodeSVG
                    value={qrDestination.absoluteUrl}
                    size={112}
                    fgColor="#00205C"
                    bgColor="#ffffff"
                    includeMargin
                    aria-hidden="true"
                  />
                </div>
                <div className="min-w-0">
                  <h2 className="font-display text-lg font-bold leading-snug text-gray-900">
                    {t("shareHeading")}
                  </h2>
                  <p className="mt-1 text-sm leading-6 text-gray-600">{t("shareBody")}</p>
                </div>
              </article>
            </aside>
          </div>
        </div>

        <div className="mt-8 rounded-[2rem] border border-gray-100 bg-white p-5 sm:p-8 shadow-[0_30px_70px_-52px_rgba(0,32,92,0.45)]">
          <h2 className="font-display text-3xl font-extrabold text-gray-900">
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
          <div className="mt-8 rounded-[2rem] border border-gray-100 bg-white p-5 sm:p-8 shadow-[0_30px_70px_-52px_rgba(0,32,92,0.45)]">
            <h2 className="font-display text-3xl font-extrabold text-gray-900">
              {t("relatedGuidesHeading", { firstName: agent.firstName })}
            </h2>
            <p className="mt-4 max-w-3xl text-base leading-8 text-gray-600">
              {t("relatedGuidesBody", { firstName: agent.firstName })}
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
