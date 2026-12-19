# Allsberry Insurance Agency · Client Care audit

**December 19, 2026 · base [ec32816](https://github.com/willsigmon/allsberryins/commit/ec32816e1a6bb2a0c244b0d835485475bdfe2110) · local production build, not a deployment**

The Spanish quote page now keeps customers in Spanish when they request proof of insurance. Carrier pages no longer promise policy availability in search data. Across **422 local URL cases**, 10,966 internal links (including 1,220 fragment links) resolved and **402/402 JSON-LD blocks parsed**. There were no broken internal links, missing fragments or failed local image targets. These are build results, not search rankings, indexing guarantees or a WCAG certification.

[Findings](#findings) · [Self-audit](#same-thread-self-audit) · [Checks](#verification) · [Screenshots](#screenshots) · [Replay](#repeat-the-local-crawl) · [Diff](#diff-against-originmain)

## What was measured

- **Live, read-only:** 14 anonymous GETs to `allsberryagency.com` at 18:11:37–38 UTC, all 200. Paths: `/`, `/es`, `/es/quote`, `/es/contact`, `/es/carriers/hagerty`, `/es/ca-fair-plan-guide`, `/es/blog/what-is-an-umbrella-policy`, `/es/terms`, `/review`, `/resources`, `/robots.txt`, `/sitemap.xml`, `/llms.txt` and `/llms-full.txt`. No live browser interactions. The links below identify sampled pages, not snapshots of a future deployment.
- **Before/after:** separate local Next.js production builds from the base and this branch. Kept the original route inventory even where the new sitemap intentionally omits duplicates. Compared raw HTML, HTTP alternates, XML, hydrated DOM, the accessibility tree and screenshots. Used clean locale state; the language cookie can hide a wrong-path link.
- **Boundaries:** GET-only public paths; no lead or quote submissions, API calls, messages, tracking events sent to third parties, IndexNow, search consoles or infrastructure changes. Browser checks blocked off-origin requests, API paths and non-GET traffic. No external links, carrier availability, sales claims, certificates or live ad delivery were independently verified.

## Findings

Severity reflects customer impact: **high** for misleading service or licensing claims and barriers to completing a task, **medium** for discovery, semantics or navigation problems, **low** for secondary assets and delivery efficiency.

| Page / surface | Before: evidence | Severity | Status and after check |
|---|---|---|---|
| [Quote in Spanish](https://allsberryagency.com/es/quote) → proof | The inline link was `/evidence-of-insurance`; the second CTA was localized. Both HTTP targets returned 200, so a status-only checker missed it. | High | **Fixed.** Both links now use `/es/evidence-of-insurance` for Spanish. With `?agent=erin&entry=agent-page-quote` both preserved the two parameters; both directions of the language switch retained them too. Proof and guide phone text now opens the existing tel destination. |
| [Hagerty](https://allsberryagency.com/es/carriers/hagerty) and 19 other carriers × 2 | 40 Service records said `Offer.availability = InStock`. One English snippet advertised the same home, auto, business and life lines for every carrier. | High | **Fixed.** No stock/offer assertion. Each Service name matches the page heading and URL; metadata describes comparing that carrier in the page language. No prices, ratings, credentials or service areas added. |
| [Short](https://allsberryagency.com/llms.txt) and [full](https://allsberryagency.com/llms-full.txt) AI references; agent directory | Both placed a **future** agent under a licensed roster. Short file also filtered out a public operations profile. | High | **Fixed in metadata and references.** Nine public profiles under “Agency team,” published roles retained, no assumed individual credentials, fallback bylines or catch-all “Other Coverage” line. Linked team and guide data come from the site collections. Directory tagline retained for owner review below. |
| [Contact](https://allsberryagency.com/es/contact), team, carriers and services | 49 final breadcrumbs differed from the canonical; 49 page/schema URL checks also differed (overlapping sets). Four `servicePhone` values were plain strings. | Medium | **Fixed.** Localized page and breadcrumb URLs; intentional English content uses its English canonical. Four [ServiceChannel phone contacts](https://schema.org/servicePhone) now use ContactPoint with the linked number. Zero mismatches in the page checks. |
| [Home](https://allsberryagency.com/) and [Spanish home](https://allsberryagency.com/es); profile pages | Ten-item catalog cutoff, hard-coded topics and a slogan absent from both pages. Profile markup defaulted missing languages to English and prefixed already formatted license strings. | Medium | **Fixed at the page level.** Matched all 13 card names/descriptions per home, 18 localized profiles and 12 displayed credential instances against rendered content. Stable entity IDs retained. No profile language inference. Shared About helper is out of scope below. |
| [Sitemap](https://allsberryagency.com/sitemap.xml), [guide](https://allsberryagency.com/es/ca-fair-plan-guide), [post](https://allsberryagency.com/es/blog/what-is-an-umbrella-policy), [terms](https://allsberryagency.com/es/terms) | 104 URLs, including six guide/location and six post mirrors with English bodies under Spanish navigation. 80 fixed April 18 dates. HTTP Link advertised Spanish for four legal-page renderings despite English-only HTML alternates. | Medium | **Fixed.** 92 canonical URLs: 39 EN/ES pairs plus 14 English-only bodies (12 articles/guides and two policies). Spanish navigation, notices and all routes remain. Reciprocal HTML and XML alternates replace conflicting automatic headers. Only six publication and six review dates remain. See [localized pages](https://developers.google.com/search/docs/specialty/international/localized-versions), [next-intl alternate links](https://next-intl.dev/docs/routing/configuration#alternate-links) and [sitemap dates](https://developers.google.com/search/docs/crawling-indexing/sitemaps/build-sitemap). |
| Social cards and titles | 106 of 107 variants lacked `og:type` and `og:site_name`. Both blog indexes were just “Blog” plus the agency name. | Medium | **Fixed.** 107/107 now have a title, description, canonical and [Open Graph](https://ogp.me/) type, site name, title, description, URL and image. Articles use article type. The nine shared proper-name titles across EN/ES profiles are intentional; descriptions are localized. |
| [Review](https://allsberryagency.com/review), [resources](https://allsberryagency.com/resources), profiles, FAQ and skip link | Nested main on both review pages, H1 → H3 on both resource lists, invalid definition-list nesting and unnamed QR on profiles. Skip activation left focus on BODY in 65/65 checks. | High | **Fixed.** One main and one H1 per site variant, no level skips; named QR, valid term/value groups, FAQ headings, decorative duplicate-logo alt empty, named navigation and review controls. Focus moved to `#main-content` and the following Tab stayed inside it in 65/65 cases. |
| Mobile guides, about, home, forms and header | 18 variants overflowed at 320px; 10 at 390px. At 390px Spanish proof was +58px, FAIR Plan +86px and fire-zone +141px. Comparison cells were generic divs. | High | **Fixed.** Flexible controls, wrapping and spacing; named comparison table with row/column headers. No page overflow across 107 variants at six Chromium widths. Invalid standalone ZIP text is associated with its input. Form handlers, validation and submission routes unchanged. |
| Dark pages and form hints | Dark carrier text **1.14:1**, guide text **1.12:1**; light form placeholders **2.88:1**. | High | **Fixed.** Resolved existing theme tokens separately for text vs surfaces. Same samples **16.94:1**, **11.84:1** and **5.56:1** respectively. [Contrast criterion](https://www.w3.org/WAI/WCAG22/Understanding/contrast-minimum.html). |
| `/allsberry-agency` | Accessible call names differed from visible labels; small controls and four named generic containers needed review. | Medium | **Fixed.** Matched call labels, used note/group/image semantics and 44px minimum visible targets. Same approved pink campaign, seven scoped call links after scroll using one approved number, internal policies, self canonical/OG, noindex/nofollow. No tracking edits. |
| Shared header logo (measured on `/`) | 260 × 86 declaration for a 1206 × 690 source; 384px/640px AVIF at 1×/2×. | Low | **Fixed.** 112 × 64 declaration, same 84 × 48 mobile and 112 × 64 desktop display. At 390 and 1440px the 128px/256px responses were **8,494 → 3,482 B** and **17,031 → 5,494 B** (68% less at 2×). Home LCP sample was H1, not the logo. Kept priority and existing lazy loading; no field-speed claim. |
| `/email-signatures/signature-template.html` | Two local placeholder links and the photo URL returned 404. The original navigable-site crawl missed these. | Low | **Fixed.** Unfilled source is noindex with five inactive attributes, including phone/mail. Legal text contrast **2.54:1 → 7.53:1**. Visible body text, the index and seven finished signatures unchanged. See activation step below. |
| [Robots](https://allsberryagency.com/robots.txt) and public routes | Sitemap reference and API/team exclusions already correct. Original 107 site variants had no broken destinations or missing IDs and 101 parseable blocks. | Check | **Verified, not rewritten.** API and default/EN/ES attribution exclusions still present; no campaign or private URL in sitemap. The schema fixes address meaning, not JSON syntax. |

## Same-thread self-audit

Ranked by impact after the first green build. These were **found and fixed in this branch**, not just suggested.

1. **Focus behind the navigation.** After the last mobile item, Tab landed on a covered link at 320, 390, 844 and 1024px. At 320 × 568 the settings panel extended from x = −17 to 287 and y = 535 to 945. `src/components/layout/site-header.tsx:71,167` now closes on focus leaving and scrolls on short screens. `src/components/layout/use-header-popover.ts:21–56` places both panels in available space and restores the trigger on Escape. Repeated ten open-panel cases (language/settings × five sizes): zero covered controls; Tab dismissed the panel and Escape closed one layer at a time. [Focus not obscured](https://www.w3.org/WAI/WCAG22/Understanding/focus-not-obscured-minimum.html).
2. **Field sizing hidden by a Chromium-only pass.** At 320px the quote page still exceeded the viewport by 15px in Firefox and 6px in WebKit; agent form children could escape their card. Fixed intrinsic sizing in `src/components/forms/quote-form.tsx:627`, `src/components/forms/agent-contact-form.tsx:276` and `src/components/forms/evidence-request-form.tsx:365,378`; no behavioral change. Rechecked both languages in all three engines, including the 320px page and control bounds. Also replaced the first pass’s narrow fixed columns that split “Coverage” with natural widths below sm (`src/components/pages/seo-page-template.tsx:237–239`).
3. **Non-navigation public file omitted from the first crawl.** Added every `public/**/*.html` to the seed list. `public/email-signatures/signature-template.html:53,126,143` exposed `AGENT_PHOTO_URL`, `AGENT_CALENDLY` and `AGENT_LINKEDIN` as relative requests. Verified those three 404s locally, then made all unfilled targets inert. **When creating a new signature**, fill a copy, remove unconfirmed optional links, then rename `data-href`/`data-src` to `href`/`src` as documented at lines 15–18. Offline activation with and without optional links produced the original target sets. No mail was sent.

## Verification

Commands ran at the repository root with Node **22.17.1** from `.nvmrc` and npm **10.9.2**. Browser tools were isolated from the project's dependencies. No manifest or lockfile edits.

```sh
npm ci --prefer-offline --fetch-retries=2 --fetch-retry-mintimeout=3000
export LOCAL_NEXT_DIST_DIR=.next-build
npm run check
node --experimental-strip-types --test src/lib/schema-honesty.test.ts
npm run build:clean
npm run build
npm start -- -H localhost -p 33219
# In a second shell, use the crawler below and:
git diff --check origin/main
```

| Check | Result |
|---|---|
| Install, lint, typecheck, tests | Clean install (441 packages). Check passed: no lint errors, one pre-existing warning below, TypeScript passed, 63 Vitest + 95 Node tests = **158**. The separate schema-honesty suite, not invoked by `check`, passed **3/3**. |
| Production build | Clean and ordinary builds passed, Next.js 16.4.6 webpack, **125/125** static outputs on each. Same local dist dir at start. No source config changes. |
| Unique public site pages | **107** = 53 EN + 53 ES + one English-only noindex campaign. At 390 and 1440px the hydrated DOM matched server-rendered destinations and JSON-LD counts: **3,241** internal link occurrences, including **319** fragments, **101** blocks / 243 top-level nodes per inventory. No missing alt attributes or image dimensions. |
| Extended crawl | **418 HTML cases** = 107 pages + 296 query URLs + campaign locale redirect + four legacy agent redirects + ten signature/index/redirect cases. Add robots, sitemap and both AI files = **422**. **817** distinct local targets, **412** distinct fragment targets; 10,966 link occurrences, 1,220 with fragments. **0 broken**. All **48** unique local image/OG/schema asset targets resolved. |
| JSON-LD | **402** blocks / **1,104** top-level nodes including repeated HTML cases. No parse failures. **72** FAQ question/answer pairs checked against the base inventory's page text (696 including variants). Checked the catalog, profiles, Service names/contacts and canonical consistency separately; not a third-party rich-result test. |
| Accessibility | Playwright 1.66.1 + axe-core 4.14.1; tags `wcag2a`, `wcag2aa`, `wcag21a`, `wcag21aa`, `wcag22aa` and `best-practice`. Initial matched sample **41/65** states with violations → **0/65**. Final **0 violations** across 107 routes × 390/1440 × light/dark = **428** Chromium states. Not a blanket pass on manual checks or email fragments. |
| Reflow and behavior | Chromium 160: 320/390/768/1024/1180/1440px, **642** route-width checks. Firefox 162 and WebKit 27.2: 320/390/1440px, **321 each**. No document overflow or offscreen tested controls outside intentional scrollers. Verified loaded CSS; WebKit used a temporary loopback HTTPS relay to the same localhost build because its CSP upgrade otherwise prevented styling. |
| Interaction checks | Both locales in all three engines: FAQ Enter/Space, carrier expansion (10 → 20), review navigation, dark mode, nested Escape and attributed language switching. No POSTs or API calls in these checks. Also checked the standalone ZIP notice, focus order, enlarged-text header, mobile landscape, reduced motion, table/QR accessible names, campaign arrow keys, pause control and unobstructed footer. No forms submitted. |
| Campaign guardrails | Compared mobile/desktop with the approved baseline. The approved call link stayed on all seven `data-campaign-call` anchors, including sticky CTA. Source inspection only: Meta PageView, Google conversion conditional on ID and label (`src/components/campaigns/allsberry-agency-campaign.tsx:61–62,267`; `src/app/[locale]/allsberry-agency/page.tsx:53–55`). No live tracking tests. |

## Scope and follow-up

- Rechecked `gh pr list --state open` and compared changed paths. **No file overlap** with [#63](https://github.com/willsigmon/allsberryins/pull/63) (sameAs / `src/lib/seo.ts`), [#59](https://github.com/willsigmon/allsberryins/pull/59) (Sentry, config, error boundaries, package and related files), or [#65](https://github.com/willsigmon/allsberryins/pull/65) (Vite lockfile). Kept Basic Auth, tracking integrations, owner handoff docs and deployment settings untouched.
- **Shared schema, after #63:** `src/lib/seo.ts:51,63,145,168–179` still contains English person URLs, a license prefix on formatted values, a founder reference and a separate helper with a default language assumption. Do not conflate stable entity IDs with per-page URLs. Confirm the intended founder history before changing it: `messages/en.json:208,453` describes service since 1994, leadership since 2009 and a founder bio. Also review the general licensed-team tagline in `messages/en.json:444` and `messages/es.json:444` alongside operations and future roles. No approved body copy was rewritten to resolve these questions.
- **Campaign copy, owner review:** the visible footer has California licensure, the address, a savings qualification, coverage conditions and internal legal links (`src/components/campaigns/allsberry-agency-campaign.tsx:582–594`). The brief in `DESIGN.md:59,71` mentions no-binding language; the current baseline does not contain a separate explicit no-binding sentence. Confirm the intended wording with the owner rather than adding an unapproved claim.
- **Known limitations:** existing `src/app/global-error.tsx:38:17` warning (`@next/next/no-location-assign-relative-destination`) remains with #59. Axe still requested manual review of contrast on layered surfaces and the decorative “aA” display icon (localized accessible name). Sampled both; not all backgrounds, physical-device screen readers, browser zoom or email-client pastes were verified. Long native select options can still abbreviate on small devices. Standalone email-fragment checks flag document H1/main/region conventions; do not inject page headings and landmarks into copied signatures.
- **Design boundary:** no brand, font or layout redesign. Generic style diagnostics were advisory: 298 → 296 Hallmark flags, 493 → 491 style warnings and 2 → 1 accessibility warning in AI Design Check. The remaining tap warning matches a decorative `after:h-0.5` underline (`src/components/layout/site-header.tsx:108–109`), not the 44px link. No independent visual sign-off claimed.

## Screenshots

[All captures selected for review](screens-2026-12-19/) · native 1440 × 950 and 390 × 844 Chromium views for changed templates, plus paired overview sheets covering **every** site route and the unfilled signature source. The overviews show 108 routes at two sizes without duplicating every full-size capture. Spanish carrier pages and the FAIR Plan example show dark mode. These are local screenshots, not production or physical-device evidence.

[Core and signature](screens-2026-12-19/overview-core.webp) · [Team](screens-2026-12-19/overview-team.webp) · [Guides and posts](screens-2026-12-19/overview-guides.webp) · [Carriers EN](screens-2026-12-19/overview-carriers.webp) · [Carriers ES](screens-2026-12-19/overview-carriers-es.webp)

| Focus | Desktop | 390px |
|---|---|---|
| Home and header | [Home](screens-2026-12-19/es-1440.webp) | [Home](screens-2026-12-19/es-390.webp) · [Menu](screens-2026-12-19/es-menu-390.webp) · [Settings](screens-2026-12-19/es-accessibility-390.webp) · [ZIP](screens-2026-12-19/es-zip-390.webp) |
| Quote → proof | [Quote](screens-2026-12-19/es-quote-proof-1440.webp) · [Proof](screens-2026-12-19/es-evidence-of-insurance-fields-1440.webp) | [Quote](screens-2026-12-19/es-quote-proof-390.webp) · [Proof](screens-2026-12-19/es-evidence-of-insurance-fields-390.webp) |
| Service and comparison | [Carrier](screens-2026-12-19/es-carriers-hagerty-1440.webp) · [Table](screens-2026-12-19/es-ca-fair-plan-guide-table-1440.webp) | [Carrier](screens-2026-12-19/es-carriers-hagerty-390.webp) · [Table](screens-2026-12-19/es-ca-fair-plan-guide-table-390.webp) |
| Agent QR and review | [Profile](screens-2026-12-19/es-agents-erin-qr-1440.webp) · [Review](screens-2026-12-19/review-1440.webp) | [Profile](screens-2026-12-19/es-agents-erin-qr-390.webp) · [Review](screens-2026-12-19/review-390.webp) |
| Campaign | [Hero](screens-2026-12-19/allsberry-agency-1440.webp) · [Footer](screens-2026-12-19/allsberry-agency-footer-1440.webp) | [Hero](screens-2026-12-19/allsberry-agency-390.webp) · [Footer](screens-2026-12-19/allsberry-agency-footer-390.webp) |

## Repeat the local crawl

<details>
<summary>Read-only link, anchor and JSON-LD check (run from the repo root with the local server above)</summary>

Python 3 with `requests` and `lxml`; no app dependency changes. This smaller replay remaps apex and www links to localhost, includes non-sitemap HTML, follows same-site redirects and fails on unresolved fragments or invalid JSON. Expected output on this branch: `422 418 10966 1220 402 OK` (URLs, HTML cases, internal links, links with fragments, parsed blocks).

```sh
python3 - <<'PY'
import json, re, requests
from pathlib import Path
from urllib.parse import unquote, urljoin, urlsplit
from lxml import etree, html

site = 'https://allsberryagency.com'
def local(ref, page='/'):
    u = urlsplit(urljoin(site + page, ref))
    if u.scheme in ('http', 'https') and u.hostname in ('allsberryagency.com', 'www.allsberryagency.com', 'localhost'):
        return u._replace(scheme='', netloc='', path=u.path or '/').geturl()

def get(path):
    for _ in range(6):
        assert path and path.startswith('/') and not re.match(r'^/(?:es/|en/)?(?:/|api/|team-attribution|_vercel/)', path)
        r = requests.get('http://localhost:33219' + path, allow_redirects=False, timeout=20)
        if not r.is_redirect:
            assert r.status_code == 200, (path, r.status_code)
            return r
        path = local(r.headers['Location'], path)
    raise ValueError('redirect loop')

entries = set()
for row in etree.fromstring(get('/sitemap.xml').content):
    entries.add(local(row.findtext('{*}loc')))
queue = entries | {'/es' + p.rstrip('/') for p in entries if p != '/es' and not p.startswith('/es/')}
queue.update('/' + str(f.relative_to('public')) for f in Path('public').rglob('*.html'))
queue.update(['/email-signatures', '/allsberry-agency', '/es/allsberry-agency', '/sitemap.xml'])
queue.update(f'{prefix}/agents/{slug}' for prefix in ('','/es') for slug in ('brahm','jenn'))
targets, ids = set(), {}
links = fragments = blocks = pages = 0
for path in ['/robots.txt', '/llms.txt', '/llms-full.txt']:
    queue.add(path)
    for ref in re.findall(r'https://allsberryagency\.com[^\s)\]>"]*', get(path).text):
        targets.add(local(ref.rstrip('.,:')))
queue.update(t.split('#')[0] for t in targets)
while queue:
    path = queue.pop()
    if path in ids:
        continue
    r = get(path)
    ids[path] = set()
    if 'text/html' not in r.headers.get('Content-Type', ''):
        continue
    doc = html.fromstring(r.content.decode('utf-8'))
    pages += 1
    ids[path].update(doc.xpath('//@id | //a/@name'))
    for script in doc.xpath('//script[@type="application/ld+json"]'):
        json.loads(script.text)
        blocks += 1
    for ref in doc.xpath('//a/@href | //area/@href'):
        href = local(ref, path)
        if href:
            links += 1
            fragments += '#' in href
            targets.add(href)
            queue.add(href.split('#')[0])
for href in targets:
    path, _, frag = href.partition('#')
    assert not frag or unquote(frag) in ids[path], href
print(len(ids), pages, links, fragments, blocks, 'OK')
PY
```

</details>

## Diff against origin/main

<details>
<summary><code>git diff origin/main --stat</code> (includes this audit and screenshots)</summary>

```text
 AGENTS.md                                          |   2 +
 docs/audits/client-care-seo-2026-12-19.md          | 273 +++++++++++++++++++++
 docs/audits/screens-2026-12-19/about-1440.webp     | Bin 0 -> 69702 bytes
 docs/audits/screens-2026-12-19/about-390.webp      | Bin 0 -> 30208 bytes
 .../screens-2026-12-19/allsberry-agency-1440.webp  | Bin 0 -> 41062 bytes
 .../screens-2026-12-19/allsberry-agency-390.webp   | Bin 0 -> 27838 bytes
 .../allsberry-agency-footer-1440.webp              | Bin 0 -> 40980 bytes
 .../allsberry-agency-footer-390.webp               | Bin 0 -> 30922 bytes
 .../email-signatures-signature-template-1440.webp  | Bin 0 -> 19724 bytes
 .../email-signatures-signature-template-390.webp   | Bin 0 -> 17684 bytes
 docs/audits/screens-2026-12-19/es-1440.webp        | Bin 0 -> 73934 bytes
 docs/audits/screens-2026-12-19/es-390.webp         | Bin 0 -> 30688 bytes
 .../screens-2026-12-19/es-accessibility-390.webp   | Bin 0 -> 19566 bytes
 docs/audits/screens-2026-12-19/es-agents-1440.webp | Bin 0 -> 91162 bytes
 docs/audits/screens-2026-12-19/es-agents-390.webp  | Bin 0 -> 31700 bytes
 .../screens-2026-12-19/es-agents-erin-qr-1440.webp | Bin 0 -> 84006 bytes
 .../screens-2026-12-19/es-agents-erin-qr-390.webp  | Bin 0 -> 27682 bytes
 docs/audits/screens-2026-12-19/es-blog-1440.webp   | Bin 0 -> 95374 bytes
 docs/audits/screens-2026-12-19/es-blog-390.webp    | Bin 0 -> 37442 bytes
 .../es-blog-what-is-an-umbrella-policy-1440.webp   | Bin 0 -> 59108 bytes
 .../es-blog-what-is-an-umbrella-policy-390.webp    | Bin 0 -> 31230 bytes
 .../es-ca-fair-plan-guide-table-1440.webp          | Bin 0 -> 56916 bytes
 .../es-ca-fair-plan-guide-table-390.webp           | Bin 0 -> 25274 bytes
 .../screens-2026-12-19/es-carriers-1440.webp       | Bin 0 -> 58210 bytes
 .../audits/screens-2026-12-19/es-carriers-390.webp | Bin 0 -> 26362 bytes
 .../es-carriers-hagerty-1440.webp                  | Bin 0 -> 84672 bytes
 .../es-carriers-hagerty-390.webp                   | Bin 0 -> 38114 bytes
 .../audits/screens-2026-12-19/es-contact-1440.webp | Bin 0 -> 56728 bytes
 docs/audits/screens-2026-12-19/es-contact-390.webp | Bin 0 -> 18348 bytes
 .../es-evidence-of-insurance-fields-1440.webp      | Bin 0 -> 87066 bytes
 .../es-evidence-of-insurance-fields-390.webp       | Bin 0 -> 19888 bytes
 docs/audits/screens-2026-12-19/es-menu-390.webp    | Bin 0 -> 14956 bytes
 .../screens-2026-12-19/es-quote-proof-1440.webp    | Bin 0 -> 65798 bytes
 .../screens-2026-12-19/es-quote-proof-390.webp     | Bin 0 -> 23464 bytes
 .../screens-2026-12-19/es-resources-1440.webp      | Bin 0 -> 93906 bytes
 .../screens-2026-12-19/es-resources-390.webp       | Bin 0 -> 29004 bytes
 docs/audits/screens-2026-12-19/es-terms-1440.webp  | Bin 0 -> 67114 bytes
 docs/audits/screens-2026-12-19/es-terms-390.webp   | Bin 0 -> 43288 bytes
 docs/audits/screens-2026-12-19/es-zip-390.webp     | Bin 0 -> 23392 bytes
 .../screens-2026-12-19/overview-carriers-es.webp   | Bin 0 -> 185172 bytes
 .../screens-2026-12-19/overview-carriers.webp      | Bin 0 -> 176292 bytes
 docs/audits/screens-2026-12-19/overview-core.webp  | Bin 0 -> 193784 bytes
 .../audits/screens-2026-12-19/overview-guides.webp | Bin 0 -> 224042 bytes
 docs/audits/screens-2026-12-19/overview-team.webp  | Bin 0 -> 147436 bytes
 docs/audits/screens-2026-12-19/privacy-1440.webp   | Bin 0 -> 72682 bytes
 docs/audits/screens-2026-12-19/privacy-390.webp    | Bin 0 -> 44656 bytes
 docs/audits/screens-2026-12-19/review-1440.webp    | Bin 0 -> 51998 bytes
 docs/audits/screens-2026-12-19/review-390.webp     | Bin 0 -> 29872 bytes
 messages/en.json                                   |  11 +-
 messages/es.json                                   |  11 +-
 public/email-signatures/signature-template.html    |  28 ++-
 src/app/[locale]/[slug]/page.tsx                   |   2 +
 src/app/[locale]/about/page.tsx                    |  18 +-
 src/app/[locale]/agents/[slug]/page.tsx            |  54 ++--
 src/app/[locale]/agents/page.tsx                   |  14 +-
 src/app/[locale]/blog/[slug]/page.tsx              |  17 +-
 src/app/[locale]/blog/page.tsx                     |  18 +-
 src/app/[locale]/carriers/[slug]/page.tsx          |  43 ++--
 src/app/[locale]/carriers/page.tsx                 |   8 +-
 src/app/[locale]/contact/page.tsx                  |   8 +-
 src/app/[locale]/evidence-of-insurance/page.tsx    |  19 +-
 src/app/[locale]/layout.tsx                        |   2 +-
 src/app/[locale]/page.tsx                          |  43 ++--
 src/app/[locale]/quote/page.tsx                    |  20 +-
 src/app/[locale]/resources/page.tsx                |  12 +-
 src/app/[locale]/review/page.tsx                   |   4 +-
 src/app/globals.css                                |   5 +
 src/app/llms-full.txt/route.ts                     |  27 +-
 src/app/llms.txt/route.ts                          |  54 ++--
 src/app/sitemap.ts                                 |  84 ++-----
 .../campaigns/allsberry-agency-campaign.module.css |  11 +-
 .../campaigns/allsberry-agency-campaign.tsx        |  11 +-
 src/components/forms/agent-contact-form.tsx        |   2 +-
 src/components/forms/evidence-request-form.tsx     |   8 +-
 src/components/forms/quote-form.tsx                |   2 +-
 src/components/forms/sms-consent-fields.tsx        |   2 +-
 src/components/language/language-switcher.tsx      |  95 +------
 src/components/layout/site-header.tsx              |  30 ++-
 src/components/layout/use-header-popover.ts        |  61 +++++
 src/components/pages/legal-page-shell.tsx          |   2 +-
 src/components/pages/seo-page-template.tsx         |  59 +++--
 src/components/sections/carrier-logos-section.tsx  |   6 +-
 src/components/sections/expert-guides-section.tsx  |   2 +-
 src/components/sections/faq-section.tsx            |  32 +--
 src/components/sections/hero-section.tsx           |  28 ++-
 src/components/sections/page-faq-section.tsx       |  13 +-
 src/components/sections/review-ticker.tsx          |  10 +-
 src/components/sections/team-section.tsx           |  20 +-
 src/components/theme/theme-toggle.tsx              |  41 +---
 src/components/ui/save-contact-button.tsx          |   6 +-
 src/components/ui/section-heading.tsx              |   4 +-
 src/components/ui/seo-page-card.tsx                |  15 +-
 src/i18n/routing.ts                                |   2 +
 src/lib/locale-path.test.ts                        |  45 +++-
 src/lib/locale-path.ts                             |  20 ++
 src/lib/metadata.ts                                |  38 +--
 96 files changed, 834 insertions(+), 508 deletions(-)
```

</details>
