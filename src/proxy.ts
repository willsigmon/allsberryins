import type { NextRequest } from "next/server";
import { NextResponse } from "next/server";
import createIntlMiddleware from "next-intl/middleware";

import { routing } from "@/i18n/routing";
import {
  evaluateTeamAttributionAuth,
  isTeamAttributionPath,
} from "@/lib/team-attribution-auth";

const CANONICAL_HOST = "allsberryagency.com";

const intlMiddleware = createIntlMiddleware(routing);

function campaignRoutingResponse(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const canonicalPath = "/allsberry-agency";

  if (pathname === "/es/allsberry-agency" || pathname === "/en/allsberry-agency") {
    const redirectUrl = request.nextUrl.clone();
    redirectUrl.pathname = canonicalPath;
    return NextResponse.redirect(redirectUrl);
  }

  if (pathname !== canonicalPath) return null;

  const rewriteUrl = request.nextUrl.clone();
  rewriteUrl.pathname = `/en${canonicalPath}`;
  const response = NextResponse.rewrite(rewriteUrl);
  const canonicalUrl = new URL(canonicalPath, request.url).toString();
  response.headers.set(
    "link",
    `<${canonicalUrl}>; rel="alternate"; hreflang="en", <${canonicalUrl}>; rel="alternate"; hreflang="x-default"`,
  );
  return response;
}

function unauthorizedResponse() {
  return new NextResponse("Authentication required.", {
    status: 401,
    headers: {
      "Cache-Control": "private, no-store, max-age=0",
      "WWW-Authenticate": 'Basic realm="Allsberry Team Attribution", charset="UTF-8"',
    },
  });
}

function misconfiguredAuthResponse() {
  return new NextResponse("Team attribution access is not configured.", {
    status: 503,
    headers: {
      "Cache-Control": "private, no-store, max-age=0",
    },
  });
}

export function proxy(request: NextRequest) {
  const host = request.headers.get("host") ?? "";

  if (host === `www.${CANONICAL_HOST}`) {
    const url = request.nextUrl.clone();
    url.host = CANONICAL_HOST;
    url.port = "";
    return NextResponse.redirect(url, 301);
  }

  const campaignResponse = campaignRoutingResponse(request);
  if (campaignResponse) return campaignResponse;

  if (isTeamAttributionPath(request.nextUrl.pathname)) {
    const isProduction =
      process.env.VERCEL_ENV === "production" || process.env.NODE_ENV === "production";
    const decision = evaluateTeamAttributionAuth({
      authorizationHeader: request.headers.get("authorization"),
      username: process.env.TEAM_ATTRIBUTION_USERNAME,
      password: process.env.TEAM_ATTRIBUTION_PASSWORD,
      isProduction,
    });

    if (decision.status === "misconfigured") {
      return misconfiguredAuthResponse();
    }

    if (decision.status === "unauthorized") {
      return unauthorizedResponse();
    }

    const response = intlMiddleware(request);
    response.headers.set("Cache-Control", "private, no-store, max-age=0");
    if (decision.protected) {
      response.headers.set("Vary", "Authorization");
    }
    return response;
  }

  return intlMiddleware(request);
}

export const config = {
  matcher: "/((?!api|_next|_vercel|apple-icon|opengraph-image|twitter-image|email-signatures|.*\\..*).*)",
};
