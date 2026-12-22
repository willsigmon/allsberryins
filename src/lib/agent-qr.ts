import type { AgentSlug } from "@/lib/site-data";
import { buildTrackedHref } from "@/lib/tracking";
import { absoluteUrl } from "@/lib/utils";

export type AgentQrDestination = {
  absoluteUrl: string;
  href: string;
  isMainLandingPage: boolean;
};

const mainLandingQrAgents = new Set<AgentSlug>([]);

export function getAgentQrDestination(agentSlug: AgentSlug): AgentQrDestination {
  const isMainLandingPage = mainLandingQrAgents.has(agentSlug);
  const href = isMainLandingPage
    ? "/"
    : buildTrackedHref(`/agents/${agentSlug}`, {
        agent: agentSlug,
        entry: "qr-profile",
      });

  return {
    absoluteUrl: absoluteUrl(href),
    href,
    isMainLandingPage,
  };
}
