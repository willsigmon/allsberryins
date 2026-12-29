"use client";

import Image from "next/image";
import { ArrowRight, Mail } from "lucide-react";
import { useTranslations } from "next-intl";

import { SectionHeading } from "@/components/ui/section-heading";
import { Link } from "@/i18n/navigation";
import { press, tap } from "@/lib/haptics";
import {
  agents,
  primaryProducerSlug,
  type Agent,
  type AgentAccent,
} from "@/lib/site-data";
import { buildTrackedHref } from "@/lib/tracking";
import { cn } from "@/lib/utils";

const accentClasses: Record<AgentAccent, string> = {
  blue: "bg-[linear-gradient(145deg,var(--blue)_0%,#5da7df_100%)]",
  navy: "bg-[linear-gradient(145deg,var(--navy)_0%,#33599d_100%)]",
  red: "bg-[linear-gradient(145deg,var(--red)_0%,#f6685d_100%)]",
  purple: "bg-[linear-gradient(145deg,#7c3aed_0%,#a78bfa_100%)]",
  emerald: "bg-[linear-gradient(145deg,#059669_0%,#6ee7b7_100%)]",
  rose: "bg-[linear-gradient(145deg,#e11d48_0%,#fb7185_100%)]",
  slate: "bg-[linear-gradient(145deg,#475569_0%,#94a3b8_100%)]",
  indigo: "bg-[linear-gradient(145deg,#4338ca_0%,#818cf8_100%)]",
  teal: "bg-[linear-gradient(145deg,#0d9488_0%,#5eead4_100%)]",
  amber: "bg-[linear-gradient(145deg,#d97706_0%,#fbbf24_100%)]",
};

const leadAgents: Array<{ agent: Agent; entry: string }> = agents.flatMap((agent) => {
  switch (agent.slug) {
    case "erin":
      return [{ agent, entry: "owner-team-card" }];
    case primaryProducerSlug:
      return [{ agent, entry: "primary-producer-team-card" }];
    default:
      return [];
  }
});
const teamAgents = agents.filter(
  (agent) => !leadAgents.some((lead) => lead.agent.slug === agent.slug),
);

export function TeamSection() {
  const t = useTranslations("home.team");

  return (
    <section data-analytics-location="team" className="section-muted-bg py-14 sm:py-20" id="team">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <SectionHeading title={t("title")} align="center" />

        <ul className="mt-8 grid gap-4 sm:mt-10 lg:grid-cols-2 lg:gap-6">
          {leadAgents.map(({ agent, entry }) => (
            <li key={agent.slug}>
              <LeadAgentCard agent={agent} entry={entry} />
            </li>
          ))}
        </ul>

        <ul className="mt-4 grid gap-3 sm:grid-cols-2 lg:mt-6 lg:grid-cols-3 lg:gap-4">
          {teamAgents.map((agent) => (
            <li key={agent.slug}>
              <TeamMemberRow agent={agent} />
            </li>
          ))}
        </ul>

        <div className="mt-6 text-center">
          <Link
            href="/agents"
            className="inline-flex min-h-11 items-center justify-center text-base font-bold text-blue underline-offset-4 hover:underline"
            onClick={tap}
          >
            {t("viewDirectory")}
          </Link>
        </div>
      </div>
    </section>
  );
}

function AgentPortrait({
  agent,
  alt,
  className,
}: {
  agent: Agent;
  alt: string;
  className: string;
}) {
  if (!agent.photo) {
    return (
      <span
        className={cn(
          "flex shrink-0 items-center justify-center rounded-full font-display text-xl font-extrabold text-white",
          accentClasses[agent.accent],
          className,
        )}
        aria-hidden="true"
      >
        {agent.initials}
      </span>
    );
  }

  return (
    <span className={cn("shrink-0 overflow-hidden rounded-full", className)}>
      <Image
        src={agent.photo.src}
        alt={alt}
        width={96}
        height={96}
        className="h-full w-full object-cover object-top"
      />
    </span>
  );
}

function SpanishNote({ agent, className }: { agent: Agent; className: string }) {
  const t = useTranslations("home.team");

  if (!agent.languages || agent.languages.length < 2) {
    return null;
  }

  return <p className={cn("text-sm font-semibold", className)}>{t("seHablaEspanol")}</p>;
}

function LeadAgentCard({ agent, entry }: { agent: Agent; entry: string }) {
  const t = useTranslations("home.team");
  const bio = useTranslations("agents.bios");

  return (
    <article className="hero-profile-shell flex h-full flex-col rounded-[1.75rem] border border-white/14 p-5 text-white sm:p-7">
      <div className="flex items-center gap-4">
        <AgentPortrait
          agent={agent}
          alt={t(`portraitAlt.${agent.slug}`)}
          className="h-20 w-20 border-2 border-white/30"
        />
        <div className="min-w-0">
          <h3 className="font-display text-2xl font-extrabold tracking-tight">{agent.name}</h3>
          <p className="mt-0.5 text-sm font-medium text-white/85">{agent.title}</p>
          <SpanishNote agent={agent} className="mt-0.5 text-gold" />
        </div>
      </div>
      <p className="mt-4 flex-1 text-base leading-7 text-white/85">{bio(agent.slug)}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <Link
          href={buildTrackedHref(`/agents/${agent.slug}`, { agent: agent.slug, entry })}
          className="inline-flex min-h-11 items-center rounded-full bg-white px-5 text-sm font-bold text-gray-900 transition-colors hover:bg-blue-light"
          onClick={press}
        >
          {t("meetAgent", { name: agent.firstName })}
        </Link>
        <a
          href={`mailto:${agent.email}`}
          className="editorial-btn-dark inline-flex min-h-11 items-center gap-2 rounded-full px-5 text-sm font-bold text-white"
          onClick={tap}
        >
          <Mail className="h-4 w-4" aria-hidden="true" />
          {t("emailAgent", { name: agent.firstName })}
        </a>
      </div>
    </article>
  );
}

function TeamMemberRow({ agent }: { agent: Agent }) {
  return (
    <Link
      href={buildTrackedHref(`/agents/${agent.slug}`, { agent: agent.slug, entry: "team-card" })}
      className="group flex h-full items-center gap-4 rounded-2xl border border-gray-200 bg-white p-4 transition-[border-color,background-color] duration-200 hover:border-blue/45 hover:bg-blue-light/40"
      onClick={press}
    >
      <AgentPortrait agent={agent} alt="" className="h-14 w-14" />
      <div className="min-w-0 flex-1">
        <h3 className="font-display text-lg font-bold leading-tight text-gray-900">{agent.name}</h3>
        <p className="mt-0.5 text-sm text-gray-600">{agent.title}</p>
        <SpanishNote agent={agent} className="text-warm-accent-strong" />
      </div>
      <ArrowRight
        className="h-4 w-4 shrink-0 text-blue transition-transform group-hover:translate-x-0.5"
        aria-hidden="true"
      />
    </Link>
  );
}
