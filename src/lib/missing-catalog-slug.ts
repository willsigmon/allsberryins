import type { Metadata } from "next";

/** Keep in sync with `src/i18n/routing.ts` so Node tests do not load next-intl. */
const localePrefixes = new Set(["en", "es"]);

export const missingCatalogKinds = ["agent", "carrier", "article"] as const;

export type MissingCatalogKind = (typeof missingCatalogKinds)[number];

export const missingCatalogListPath = {
  agent: "/about",
  carrier: "/carriers",
  article: "/blog",
} as const satisfies Record<MissingCatalogKind, string>;

export function classifyMissingCatalogPath(pathname: string): MissingCatalogKind | null {
  const segments = pathname.split("/").filter(Boolean);
  const start = segments[0] && localePrefixes.has(segments[0]) ? 1 : 0;
  const rest = segments.slice(start);
  const [section, slug] = rest;

  if (!slug) {
    return null;
  }

  switch (section) {
    case "agents":
      return "agent";
    case "carriers":
      return "carrier";
    case "blog":
      return "article";
    default:
      return null;
  }
}

export function describeMissingCatalogKind(kind: MissingCatalogKind | null): string {
  switch (kind) {
    case "agent":
      return "agent";
    case "carrier":
      return "carrier";
    case "article":
      return "article";
    case null:
      return "none";
    default: {
      const exhaustive: never = kind;
      return exhaustive;
    }
  }
}

const missingCatalogCopy = {
  agent: {
    title: "We couldn't find that agent",
    description:
      "The link may be old. Meet the current Allsberry team instead.",
  },
  carrier: {
    title: "We couldn't find that carrier",
    description:
      "It isn't on our carrier list. See the carriers we work with instead.",
  },
  article: {
    title: "We couldn't find that article",
    description:
      "The link may be old. See the articles we have published instead.",
  },
} as const satisfies Record<MissingCatalogKind, { title: string; description: string }>;

export function createMissingCatalogMetadata(kind: MissingCatalogKind): Metadata {
  const copy = missingCatalogCopy[kind];
  const listPath = missingCatalogListPath[kind];

  return {
    title: { absolute: copy.title },
    description: copy.description,
    robots: {
      index: false,
      follow: false,
      googleBot: {
        index: false,
        follow: false,
      },
    },
    alternates: {
      canonical: listPath,
    },
    openGraph: {
      title: copy.title,
      description: copy.description,
      url: listPath,
    },
    twitter: {
      title: copy.title,
      description: copy.description,
    },
  };
}

export function missingCatalogOgCopy(kind: Extract<MissingCatalogKind, "carrier">) {
  switch (kind) {
    case "carrier":
      return {
        eyebrow: "Not listed",
        heading: "We couldn't find that carrier",
        body: "It isn't on our list. The carriers page shows everyone we work with.",
        cta: "See our carriers",
      };
    default: {
      const exhaustive: never = kind;
      return exhaustive;
    }
  }
}
