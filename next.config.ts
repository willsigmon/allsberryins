import fs from "node:fs";
import { withSentryConfig } from "@sentry/nextjs/config";
import createNextIntlPlugin from "next-intl/plugin";
import type { NextConfig } from "next";

// Local builds on the external repo volume have hit intermittent `.next/trace`
// lock issues. We keep Vercel on the default output directory, but use
// `.next-build` locally so preview/dev flows stay stable on this machine class.
//
// Middleware + custom local dist dirs are still brittle on Next 16 in this repo,
// so local middleware-enabled runs fall back to the default `.next` directory.
const hasMiddleware =
  fs.existsSync("./middleware.ts") ||
  fs.existsSync("./src/middleware.ts") ||
  fs.existsSync("./src/proxy.ts");
const localDistDir = process.env.LOCAL_NEXT_DIST_DIR;

const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "script-src 'self' 'unsafe-inline' https://www.googletagmanager.com https://www.google-analytics.com https://googleads.g.doubleclick.net https://connect.facebook.net https://app.getstealthid.com https://challenges.cloudflare.com https://va.vercel-scripts.com",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://www.google-analytics.com https://www.googletagmanager.com https://googleads.g.doubleclick.net https://www.facebook.com https://app.getstealthid.com",
  "font-src 'self' data:",
  "connect-src 'self' https://www.google-analytics.com https://region1.google-analytics.com https://www.googletagmanager.com https://googleads.g.doubleclick.net https://connect.facebook.net https://www.facebook.com https://app.getstealthid.com https://challenges.cloudflare.com https://vitals.vercel-insights.com https://va.vercel-scripts.com https://*.ingest.us.sentry.io",
  "frame-src 'self' https://challenges.cloudflare.com https://www.googletagmanager.com",
  "upgrade-insecure-requests",
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" },
  { key: "X-DNS-Prefetch-Control", value: "on" },
];

const longCacheHeader = {
  key: "Cache-Control",
  value: "public, max-age=31536000, immutable",
};

const emailSignatureRedirects = [
  {
    source: "/email-signatures",
    destination: "/email-signatures/index.html",
    permanent: false,
  },
] as const;

const sharedHeadersAndRedirects: Pick<NextConfig, "images" | "headers" | "redirects"> = {
  images: {
    formats: ["image/avif", "image/webp"],
  },
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      { source: "/media/:path*", headers: [longCacheHeader] },
      { source: "/fonts/:path*", headers: [longCacheHeader] },
      {
        source: "/email-signatures/:path*",
        headers: [{ key: "Cache-Control", value: "public, max-age=3600" }],
      },
    ];
  },
  async redirects() {
    return [
      ...emailSignatureRedirects,
      // Former team members removed Dec 2026: send old profile links to the team directory.
      { source: "/agents/brahm", destination: "/agents", permanent: true },
      { source: "/agents/jenn", destination: "/agents", permanent: true },
      { source: "/es/agents/brahm", destination: "/es/agents", permanent: true },
      { source: "/es/agents/jenn", destination: "/es/agents", permanent: true },
    ];
  },
};

const localConfig: NextConfig = localDistDir
  ? {
      distDir: localDistDir,
    }
  : hasMiddleware
    ? {}
    : {
        distDir: ".next-build",
      };

const nextConfig: NextConfig = process.env.VERCEL
  ? sharedHeadersAndRedirects
  : {
      ...localConfig,
      ...sharedHeadersAndRedirects,
    };

const withNextIntl = createNextIntlPlugin("./src/i18n/request.ts");

export default withSentryConfig(withNextIntl(nextConfig), {
  org: "will-sigmon-media-company",
  project: "allsberry",
  silent: !process.env.CI,
  authToken: process.env.SENTRY_AUTH_TOKEN,
  sourcemaps: {
    disable: !process.env.SENTRY_AUTH_TOKEN,
  },
  release: {
    name: process.env.VERCEL_GIT_COMMIT_SHA,
    create: Boolean(process.env.SENTRY_AUTH_TOKEN),
  },
  widenClientFileUpload: true,
  bundleSizeOptimizations: {
    excludeDebugStatements: true,
  },
});
