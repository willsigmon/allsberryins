# Allsberry Insurance

Custom Next.js marketing + lead-capture site for Allsberry Insurance Agency (Corona, CA). Erin/Brahm handoff.

## Stack
- Next.js 16 App Router (webpack), React 19, TypeScript
- Tailwind CSS 4
- Framer Motion, Lucide, qrcode.react
- React Hook Form + Zod
- next-intl (i18n)
- nodemailer (`/api/leads`)
- Vercel Analytics + Speed Insights

## Layout
- `src/app/` — App Router pages (home, quote, agents, blog, evidence-of-insurance, team-attribution)
- `src/components/` — header, hero, product grids, carrier wall, footer, theme toggle
- `src/i18n/` — next-intl messages
- `src/lib/` — shared utilities, constants
- `messages/` — translation JSON
- `public/` — illustrations, email-signatures, favicons
- `scripts/` — bootstrap-local, build-local, clean-local, IndexNow submitter
- `src/proxy.ts` — Basic Auth gate for `/team-attribution` when env set

## Deploy
- Vercel (auto from main)
- Domain: `allsberryagency.com` (`www` redirects to apex)
- Node `22.17.1` (`.nvmrc`)
- Local builds use `.next-build` dir; Vercel uses default `.next`

## Conventions
- 800-line file max, organized by feature/domain
- Immutability enforced
- No hardcoded values — constants/config files
- No console.log in committed code
- Run `npm run check` (lint + typecheck) before committing
- Use `npm run setup` first when running off external `/Volumes/...` drive
- For local production checks, use the same `LOCAL_NEXT_DIST_DIR` for build and start, and bind `npm start -- -H localhost`. Binding Next to `127.0.0.1` can turn next-intl's English rewrite into a 307 loop.
- When checking locale links, use a fresh browser context per locale: a locale cookie can hide an English-only CTA. Compare HTTP Link headers with rendered hreflang, JSON-LD URLs and the sitemap.
- Confirm the stylesheet loaded before measuring reflow: WebKit can upgrade localhost subresources to HTTPS on an HTTP-only build.
- When changing live quote validation, test an overlong address immediately followed by a valid one without waiting for a render. A pending validation must not put a stale error back.

## Do not touch
- `src/proxy.ts` Basic Auth logic — env-driven by `TEAM_ATTRIBUTION_USERNAME`/`PASSWORD`
- SITELEADS / Stealth ID tracking snippet integration — route-aware loader preserves agent attribution across client navigations
- `OWNER_ACTIONS_FOR_ERIN.md`, `ERIN_HANDOFF_MESSAGE.md`, `BRAHM_ERIN_MEETING_PREP.md` — handoff docs, do not silently rewrite
- `.next-build/` — local build output, ignored

## Open questions / known gaps
- `/api/leads` emails the office and optionally forwards to Zapier; AgencyZoom remains Zapier-side, not a first-party API
- `/api/chat` remains a stub with no site UI
- Team-attribution Basic Auth creds live in Vercel env, not in repo
- `allsberryagency.vercel.app` is a stale alias (404); live Vercel alias is `allsberry.vercel.app`

## Project design and source routing

Before substantive design or implementation, read the repository-root `brand.md`; it governs durable brand intent. Existing DESIGN.md derives implementation details and does not override it.

Verified local entrypoints: `/Volumes/SitHub/clients/allsberryins/brand.md`, `/Volumes/SitHub/clients/allsberryins/DESIGN.md`, `/Volumes/SitHub/clients/allsberryins/README.md`, `/Volumes/SitHub/clients/allsberryins/package.json`.

For substantial visual work, use the live `sigdesign` skill and current capability routing. Keep brand decisions human-owned; keep accessibility, reduced motion, responsive behavior and screenshot-based verification explicit. A historical design example is not a default for this project.

## Session routine (gold standard)

Every coding session — agent or human — runs this loop:

1. **Write the goal first.** Before touching code, state what "done" looks like:
   acceptance criteria, the exact verification commands, and what you will
   NOT change. No goal, no code.
2. **Verify, don't claim.** Run this repo's own checks and report what the
   tools actually said — not what you hoped. A green local build is not a
   production deploy; a source build is not the uploaded build.
3. **Every mistake becomes a rule.** When something breaks, misleads, or burns
   an hour, add the lesson to this file in the same session — one bullet under
   the right section, committed to git. That's how this file gets good.
   That's how it stays good.
