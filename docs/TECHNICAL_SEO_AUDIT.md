# Technical SEO audit — DrivePoint Basic

## A. Executive summary

**Decision:** Ready for demo review. Client production needs targeted corrections and deployment verification. The Bulgarian landing page renders its main content in HTML, and the indexing safeguard works on the current local build and the public demo. The main launch gaps are verified client data, production structured data, page-specific metadata, and Cloudflare deployment verification.

**Scope:** Working tree based on `f263b64`, including existing local changes. Audit date December 9, 2026. No application code, configuration, or hosting changes were made. Source paths below are relative to the DrivePoint repository.

A checked box means **PASS** for the stated scope. Unchecked boxes are **PARTIAL**, **FAIL**, **NOT TESTED**, or **NOT APPLICABLE**. Production-only features that correctly stay off on the demo are assessed separately.

## B. Detailed audit

### 3. Metadata

- [x] **Page title** — PASS. Both routes render distinct titles. The homepage names the service and city. `app/layout.tsx:15`, `app/privacy/page.tsx:6`.
- [x] **Meta description** — PASS for presence. The homepage has relevant Bulgarian text. Privacy inheritance is assessed below. `app/layout.tsx:15`.
- [x] **Canonical URL** — PASS for the production configuration. The shared gate enables the homepage canonical and privacy overrides it with its own URL. Prior local opt-in testing passed. The current demo correctly emits no canonical. `app/layout.tsx:17`, `app/privacy/page.tsx:8`.
- [ ] **Metadata base URL** — PARTIAL. The real client origin is used when indexing is enabled. Otherwise the fallback is `VERCEL_URL` or `http://localhost:3000`. The current local build uses localhost for social images. The public demo uses a Vercel deployment-specific hostname for those images. Give social URLs a stable public origin independent of the indexing gate. `app/layout.tsx:10–14`.
- [x] **Robots metadata** — PASS. Exactly one `noindex, follow` tag on both public pages on localhost and the live demo. Prior opted-in client fixture returned `index, follow`. `app/layout.tsx:16`, `scripts/check-seo.mjs:26`.
- [x] **Open Graph title** — PASS for presence. Homepage uses the school title. `app/layout.tsx:19`.
- [x] **Open Graph description** — PASS for presence. Homepage uses the school description. `app/layout.tsx:19`.
- [ ] **Open Graph image** — PARTIAL. Image, description and dimensions exist. Validate its URL against the stable public origin. `app/layout.tsx:11,19`.
- [ ] **Open Graph URL, locale and website type** — PARTIAL. `bg_BG` and `website` are present. `og:url` is absent from both routes. Set it from the canonical route on client production. `app/layout.tsx:19`.
- [ ] **Twitter/X card metadata** — PARTIAL. Card type and text render, with the same social-image origin issue and privacy inheritance. `app/layout.tsx:20`.
- [ ] **Favicon and application icons** — PARTIAL. The SVG favicon renders and responds. Dedicated touch or app icons are not configured. Add them if the launch scope requires them. `app/layout.tsx:18`, `public/brand-mark.svg`.
- [x] **HTML language** — PASS. Both pages render `lang="bg"`. `app/layout.tsx:26`.
- [ ] **Unique privacy metadata** — PARTIAL. The title and production canonical are distinct. The description, Open Graph and X fields inherit homepage marketing copy. Supply privacy-specific descriptions and social metadata. `app/privacy/page.tsx:6`.
- [ ] **Configurable metadata** — PARTIAL. Homepage title, description and origin are configurable. Privacy title and social image values are embedded in components. Move those to page-level defaults in client configuration. `content/school.ts:16,57`, `app/layout.tsx:19–20`, `app/privacy/page.tsx:6`.

### 4. Structured data — JSON-LD

No JSON-LD was found in the repository or rendered on either route. That is correct for fictional business and commercial offer data. The rows below evaluate the **client production** need. Use one graph generated from verified data, with stable IDs for the website, business and offers.

| Checklist | Status | Recommendation |
| --- | --- | --- |
| [ ] WebSite | PARTIAL | Optional site identity node on the verified domain. Connect it to the publisher. |
| [ ] LocalBusiness | FAIL for client launch | Add after the name, address, phone, imagery and operating details are verified. The current contact data is empty and the demo has fallbacks. |
| [ ] Organization | NOT APPLICABLE as a separate duplicate | Use the same business node for the school. Add an organization node only for a distinct, verified parent. |
| [ ] Service | PARTIAL | The typed catalog provides a source. Add service nodes only for actual offerings when there is a reason to describe them separately. |
| [ ] Offer | PARTIAL | Courses already have optional prices. Use verified published prices and currencies. Exclude quote-only prices from numeric markup. |
| [ ] OfferCatalog | PARTIAL | Multiple categories are supported in the data. A catalog can connect approved offers to the business if it provides value. |
| [ ] PostalAddress | FAIL for client launch | Use a verified structured address. The current address is a display string with a fallback. |
| [ ] GeoCoordinates | NOT APPLICABLE until verified | Add only coordinates for the confirmed business location if useful. |
| [ ] OpeningHoursSpecification | PARTIAL | Display hours are plain text. Structure verified hours before including them in JSON-LD. |
| [ ] FAQPage | NOT APPLICABLE for this Google rich-result goal | Keep the visible FAQs. Google retired FAQ rich results. |

Sources in code: `content/school.ts:16–36,61–73`, `content/courses.ts:7–55`, `components/sections/contact.tsx:7–35`. No schema validator was run because there is no markup. Client validation should cover safe JSON serialization, optional prices, unique entity IDs, visible facts and the demo guard. Exclude sample reviews and self-serving star markup. Validate applicable markup with Schema.org Validator and Google Rich Results Test. [Local business structured data](https://developers.google.com/search/docs/appearance/structured-data/local-business) · [Google Search updates](https://developers.google.com/search/updates)

### 5. Sitemap

| Checklist | Status and evidence |
| --- | --- |
| [x] XML structure | PASS. Local and public demo returned an XML URL set. |
| [x] Correct canonical domain | PASS for fixture. Production uses the validated HTTPS origin. Real client domain remains a launch check. |
| [x] Absolute page URLs | PASS for fixture. The opt-in sitemap has one absolute homepage URL. |
| [x] Indexable canonical URLs only | PASS for current sitemap scope. Homepage is the sole submitted route. Privacy has a production canonical and is omitted from the sitemap. Decide its intended indexability explicitly. |
| [x] Excludes previews and demo URLs | PASS. Demo sitemap is empty and unadvertised. Preview guard uses the same source. |
| [x] Excludes redirects, errors and non-indexable pages | PASS for the current route list. One configured landing URL when opted in. |
| [ ] Accurate last-modified information | NOT APPLICABLE. No lastmod is emitted. |
| [x] Sitemap reference in robots.txt | PASS. Present only when the production gate returns an origin. |
| [ ] Cloudflare compatibility | NOT TESTED. No Cloudflare staging response or build artifact was inspected. |
| [x] Future client configuration | PASS for domain changes. Expand the curated route list if indexable service pages are added. |

Evidence: `app/sitemap.ts:3–5`, `app/robots.ts:3–5`, `scripts/check-seo.mjs:46–56`.

### 6. Robots.txt and indexing controls

- [x] **Valid robots.txt** — PASS. Both tested demo origins return `User-Agent: *` and `Allow: /`.
- [x] **Correct robots metadata** — PASS for demo and prior opt-in fixture.
- [x] **Inspect X-Robots-Tag** — PASS for tested hosts. None on either route or either crawler file on localhost or the public demo.
- [x] **Separate deployment modes** — PASS at code level. The flag defaults off, demo status vetoes opt-in, and preview or custom Vercel targets cannot enable indexing.
- [x] **Prevent demo indexing** — PASS. Current demo emits `noindex, follow`.
- [ ] **Prevent accidental noindex on the real client domain** — PARTIAL. The opt-in flow passed in a local fixture. No approved client URL or Cloudflare deployment was tested.
- [x] **Allow crawling of public noindex pages** — PASS. The robots file permits crawling so crawlers can see the directive.
- [x] **No conflicting directives** — PASS for inspected responses.
- [x] **Document client opt-in** — PASS. README and sample env explain the required flag, client mode, HTTPS origin and production build settings.

Evidence: `content/school.ts:148–161`, `app/robots.ts:3–5`, `.env.example`, `README.md:3–50`, and the repository checker.

### 7. Canonicalisation and URLs

| Checklist | Status and evidence |
| --- | --- |
| [x] Canonical URLs | PASS for source and prior fixture. Homepage and privacy each resolve to the intended canonical URL. |
| [ ] Preferred domain | PARTIAL. HTTPS origin is validated. Canonical host enforcement on the real domain remains a deployment task. |
| [ ] HTTPS configuration | PARTIAL. Demo is reachable over HTTPS and Next production adds HSTS. Client TLS and edge behaviour were not tested. |
| [x] Consistent trailing slash | PASS locally. `/privacy/` redirects to `/privacy` with 308. |
| [ ] Redirect behaviour | PARTIAL. The local slash redirect works. Host redirects and any migration URLs were not tested. |
| [x] Conflicting canonicals | PASS for tested configurations. Current demo has zero, prior indexable fixture had one per page. |
| [ ] Unintended duplicate pages | PARTIAL. No duplicate route from the local slash test. Deployed hostname variants and migration URLs remain unverified. |
| [ ] Broken internal links | PARTIAL. Tested public navigation and target fragments resolved. The default 404 inherits a skip link whose `#main-content` target is missing. |
| [x] HTTP status codes | PASS locally. Public pages and SEO routes return 200. Unknown path returns 404. |
| [ ] Meaningful 404 | PARTIAL. Next.js supplies an English default message under `lang="bg"`. A Bulgarian 404 should include a useful recovery link and the inherited skip target. |

Evidence: `app/layout.tsx:24–34`, `app/privacy/page.tsx:6–8`, `components/layout/site-layout.tsx`, browser and HTTP checks.

### 8. Semantic HTML and on-page SEO

- [x] **Primary H1** — PASS. One descriptive H1 on each tested public page.
- [x] **Heading hierarchy** — PASS for inspected public pages. Section H2s and subsections/course H3s are present. Instructor cards use H4s below the team H3.
- [x] **Semantic landmarks** — PASS. Header, nav, main, sections and footer render in HTML.
- [x] **Links and buttons** — PASS for inspected controls. Navigation uses anchors and enquiry actions use buttons.
- [x] **Descriptive anchor text** — PASS for inspected navigation, course and FAQ references.
- [x] **Meaningful alt text** — PASS for sampled content images. Decorative imagery uses empty alt. Verify the descriptions against real client assets at launch.
- [x] **Natural approved themes** — PASS in source. Primary service and city appear in title and H1. Course and FAQ copy uses relevant Bulgarian terminology. Search demand was not measured.
- [x] **Crawlable course descriptions and pricing** — PASS. All six cards appear in HTML with JavaScript disabled.
- [x] **Crawlable FAQ content** — PASS. All nine FAQ entries appear in HTML with JavaScript disabled.
- [x] **No keyword stuffing** — PASS in the inspected copy.
- [x] **No misleading hidden SEO content** — PASS in the reviewed source. Native disclosure controls reveal customer-facing content. Fictional testimonials are labelled.
- [ ] **No unnecessary duplication** — PARTIAL. No repeated instructor card or repeated section was detected. Privacy repeats homepage social and description metadata.

Evidence: `app/page.tsx:5–18`, `components/sections/offer.tsx:26–109`, `components/sections/course-catalog.tsx:15–74`, `components/sections/training.tsx`, `components/sections/contact.tsx:7–35`, `content/faq.ts`.

### 9. Rendering and crawlability

- [x] **Important content in initial HTML** — PASS. No-JavaScript check found the title, six course cards and nine FAQs.
- [x] **Static generation** — PASS. Production build prerenders the two public pages, robots and sitemap.
- [x] **Critical text independent of client JS** — PASS. The catalog and FAQs render without JavaScript. Modal interactions require it.
- [x] **Relevant public content discoverable** — PASS for crawlable anchors and rendered content. Demo indexing is separately disabled.
- [x] **Crawlable navigation links** — PASS. Header and footer links exist in HTML.
- [x] **Course information accessible in rendered page** — PASS. Native disclosure plus working footer course deep link.
- [x] **Expandable sections and FAQs** — PASS for tested controls. The documents link revealed its answer, and a footer link expanded the course listing.
- [x] **Required JS and CSS accessible** — PASS locally. All 24 inspected same-origin browser assets responded 200, including scripts, styles, icons and image requests.
- [ ] **No unnecessary client boundaries** — PARTIAL. Interactive modules are scoped. The enquiry provider wraps the shared layout but accepts server-rendered children. Measure the effect of this scope and initially loaded modal code before splitting it.

Evidence: `app/layout.tsx:24–34`, `components/enquiry/enquiry.tsx:37–67`, `components/sections/course-expansion.tsx:6`, local production build and Chromium.

### 10. Images

| Checklist | Status and evidence |
| --- | --- |
| [x] Appropriate formats | PASS. Photos use WebP. Small interface assets use SVG or PNG. |
| [ ] Compression and file sizes | PARTIAL. Packaged WebP images range from roughly 32 to 152 KiB. Transmission PNGs are around 48–52 KiB for small icons. Review rendered sizes and recode only where measurements justify it. |
| [ ] Responsive images | PARTIAL. Hero uses separate desktop/mobile assets and optimized fill images declare sizes. Vehicle cards use `unoptimized`, so their sizes attribute does not create multiple source widths. |
| [x] Explicit dimensions or reserved aspect ratios | PASS for reviewed images. Hero has dimensions and fill containers reserve space through layout or aspect-ratio rules. |
| [x] Hero loading | PASS. Eager loading, high fetch priority and a mobile source. |
| [x] Below-fold lazy loading | PASS. Reviewed below-fold Next images use lazy loading by default, and the map iframe explicitly uses it. |
| [x] Unnecessary image preloading absent | PASS in inspected output. Hero priority is explicit; below-fold photos are not preloaded. |
| [x] Descriptive filenames | PASS for shipped course, vehicle and instructor assets. |
| [x] Correct alt attributes | PASS for inspected samples; decorative images are excluded from accessible names. |
| [x] No broken images | PASS for images and optimizer URLs requested in the local browser audit. |
| [x] No third-party image-host dependency | PASS for current photos. Google Maps is a separate iframe. |
| [ ] Cloudflare image compatibility | NOT TESTED. Several photos currently request `/_next/image`. Test the chosen loader or static assets on Cloudflare. |

Evidence: `components/sections/offer.tsx:29–39,97–107`, `components/sections/training.tsx:21,60,142,156`, `components/ui/course-icon.tsx:14`, `app/globals.css:185,279,609,637`, `public/images/`.

### 11. Performance and Core Web Vitals

| Checklist | Status and evidence |
| --- | --- |
| [x] JS bundle sizes inspected | PASS as an inspection. First-load homepage script transfer was about 190 KiB in both lab runs. Mobile estimated about 53 KiB of unused early JS. |
| [ ] Unnecessary dependencies | PARTIAL. Dependency inventory inspected. An import and bundle attribution pass is needed before removing packages. |
| [ ] Unnecessary client components | PARTIAL. Main content is server rendered. Interactive forms, menus and disclosures have client boundaries. No evidence yet that their scope is minimal. |
| [ ] Render-blocking resources | PARTIAL. Mobile flagged one blocking resource with about 110 ms estimated savings. Review critical CSS before changing delivery. |
| [x] Font loading and weights | PASS at code level. Local variable Inter and Manrope, weights 200–900, `display: swap`. |
| [x] Layout shifts inspected | PASS in these two lab runs. CLS was 0 on both. |
| [x] Third-party requests reviewed | PASS for inventory. A lazy Google Maps iframe loads on reaching Contacts. It did not load during the initial lab runs, so its cost is excluded from those measurements. |
| [ ] Animation performance | NOT TESTED. Reduced-motion styling exists. No animation trace was collected. |
| [ ] Unnecessary re-renders | NOT TESTED. No React profiling was performed. |
| [ ] Caching strategy | PARTIAL. Local hashed JS assets have one-year immutable caching, and sampled optimized images reported four-hour max-age. Cloudflare cache behaviour is unverified. |
| [x] Production build performance inspected | PASS for the local Lighthouse targets on this demo build. |
| [x] Mobile loading inspected | PASS for one mobile lab run. Performance was 98 and LCP 2.05 s. |

Desktop LCP was 0.63 s. Total Blocking Time was 97 ms mobile and 0 ms desktop. **INP and real-user p75 LCP/CLS are NOT TESTED.** The measurements come from one local lab run per profile. They do not establish production field performance. [Web Vitals](https://web.dev/articles/vitals)

### 12. Local SEO configuration

| Checklist | Status and evidence |
| --- | --- |
| [x] Business name | PASS for a configured identity. Some visible brand strings still need centralization. |
| [x] Address | PASS for configurability. Real address can override the demo fallback. |
| [x] Phone | PASS. The header uses a configured phone link when available. |
| [x] Email | PASS. The contact section uses configured email when provided. |
| [x] Operating hours | PASS for a display field. Structured hours are absent. |
| [ ] Service area | PARTIAL. City exists. No independent service-area model. |
| [ ] Coordinates | FAIL for configurability. No typed latitude/longitude fields. |
| [x] Google Maps | PASS for a map link or embed. Client address currently supports a supplied map URL; verify the destination before launch. |
| [ ] Google Business Profile link | FAIL for a dedicated field. There is only a generic social/destination list. Add an explicit verified profile URL if needed. |
| [x] Genuine customer reviews | PASS for configurability. Production entries can carry sources; the current genuine entries list is empty. |
| [x] Instructor information | PASS for configurable profiles, including optional credentials and years of experience. Present profiles are illustrative. |
| [x] Course categories | PASS. Typed course collection. |
| [x] Course prices | PASS. Optional price and currency, with a price-on-enquiry fallback. |
| [ ] City-specific metadata and copy | PARTIAL. Title and description are configurable text, but the hero, map fallback and several visible strings encode Varna. |

Evidence: `content/school.ts:16–73,76–138`, `content/courses.ts:7–69`, `components/layout/site-layout.tsx`, `components/sections/offer.tsx:43–44`. A verified profile, actual business data and Search Console access remain client launch tasks.

### 13. GEO readiness

- [ ] **Clear business identity** — PARTIAL for production. The demo has a named school and location context. The identity still needs verification for a real deployment.
- [ ] **Clear factual service descriptions** — PARTIAL. Category and transmission descriptions are clear. A real client must confirm its offers, hours and terms.
- [ ] **Transparent prices** — PARTIAL. Display distinguishes indicative prices and price on enquiry, with data fields for inclusions and fees. Confirm the price scope, fees and payment terms before launch.
- [x] **Structured headings** — PASS. Main topics and services are labelled in rendered HTML.
- [x] **Useful answers** — PASS for presence and practical coverage. Price and duration answers could be more specific with approved terms.
- [ ] **Consistent business details** — PARTIAL. There is shared contact resolution, with hardcoded city/brand text and a demo map fallback to review for client launches.
- [ ] **Verifiable claims and credentials** — PARTIAL. Example instructor and testimonial details are marked. Verified client credentials and evidence are unavailable.
- [x] **Accessible crawlable content** — PASS for initial HTML and tested navigation. Indexing is intentionally disabled on the demo.
- [ ] **Appropriate structured data** — FAIL for client readiness. Production graph is still missing.
- [x] **Relevant authoritative references** — PASS for presence. The FAQ links to Bulgarian transport authority material. This audit did not independently verify every regulatory claim against current law.

Evidence: `content/faq.ts:4–20`, `components/sections/contact.tsx:13–30`, `components/sections/course-catalog.tsx:34–72`, `content/school.ts:16–73`.

### 14. Mobile usability and accessibility

| Checklist | Status and evidence |
| --- | --- |
| [x] Responsive layouts | PASS in Chromium at 320, 390, 768, 1024 and 1440 px. |
| [x] Readable typography | PASS for inspected layouts and responsive type styles. |
| [ ] Colour contrast | PARTIAL. No automated failures in the tested initial Lighthouse views. Interactive states need manual contrast checks. |
| [ ] Accessible navigation | PARTIAL. Semantic nav and labelled controls are present. Default 404 skip target is missing. |
| [x] Accessible buttons and links | PASS for inspected rendered names, semantics and tested controls. |
| [ ] Keyboard navigation | PARTIAL. Modal Escape and focus restoration passed. Full keyboard and assistive-technology coverage remains open. |
| [x] Visible focus indicators | PASS in code. Global focus-visible outline and dedicated button/radio styles exist. |
| [ ] Accessible application modal | PARTIAL. Opens, closes by Escape and restores focus. Full screen-reader and modal error handling were not retested in this audit. |
| [x] Accessible FAQ | PASS for tested native disclosure and document anchor opening. |
| [ ] Appropriate touch targets | PARTIAL. Primary actions are sized for touch. Compact and inline targets need a full manual pass. |
| [x] No horizontal overflow | PASS at all five tested viewport widths. |
| [x] Reduced motion | PASS in code. Reduced-motion rules cover animations and transitions. |

Evidence: `app/globals.css:65,105,385,463–469`, `components/layout/mobile-nav.tsx`, `components/enquiry/enquiry.tsx:37–67`, `components/sections/contact.tsx:7–35`. Lighthouse accessibility scores apply to the initial page and do not establish WCAG conformance.

### 15. Cloudflare compatibility

| Checklist | Status and evidence |
| --- | --- |
| [ ] Next.js build configuration | PARTIAL. Standard `next build` succeeds. No Cloudflare adapter or static export configuration is checked in. |
| [ ] Static generation | PARTIAL. Routes prerender under Next. Cloudflare static export was not built or served. |
| [x] Required server-side functionality reviewed | PASS. No enquiry backend is implemented. Current Next hosting supplies image optimization and response headers. |
| [ ] Metadata generation on Cloudflare | PARTIAL. Verified with Next's local server only. |
| [ ] Sitemap generation on Cloudflare | PARTIAL. Verified with Next locally and the Vercel demo only. |
| [ ] Robots.txt generation on Cloudflare | PARTIAL. Verified with Next locally and the Vercel demo only. |
| [ ] Image optimization strategy | PARTIAL. Hero and vehicle photos already use local static images. Portrait and feature images still use the Next optimizer. |
| [ ] Environment variable handling | PARTIAL. A host-neutral production flag exists. Set it at build time on Cloudflare and verify preview isolation. |
| [x] Vercel-specific dependencies inspected | PASS. No Vercel package is required. `VERCEL_ENV`, `VERCEL_TARGET_ENV` and `VERCEL_URL` are optional environment references. |
| [ ] Runtime compatibility | NOT TESTED. The Cloudflare runtime was not executed. |
| [ ] Production URL configuration | PARTIAL. The approved HTTPS origin is supported. Cloudflare host, edge headers and redirects remain untested. |

Evidence: `package.json`, `next.config.mjs`, `app/layout.tsx:10–19`, `content/school.ts:148–161`. For this static brochure site, evaluate Cloudflare Pages static export first. It would require handling images through static variants or a compatible loader, moving response headers to platform configuration, and verifying slash redirects and robots/sitemap output. If retaining Next runtime image optimization is required, evaluate the supported Workers deployment path separately. [Cloudflare Pages static export](https://developers.cloudflare.com/pages/framework-guides/nextjs/deploy-a-static-nextjs-site/) · [Next.js static export constraints](https://nextjs.org/docs/pages/guides/static-exports) · [Cloudflare Workers framework guidance](https://developers.cloudflare.com/workers/framework-guides/web-apps/opennext/)

### 16. Reusability and configuration

| Checklist | Status and evidence |
| --- | --- |
| [ ] Business identity | PARTIAL. Central schema exists for display data. Verification and a production-safe fallback policy need more work. |
| [ ] Brand name | PARTIAL. Central name exists. Brand wording remains hardcoded in the logo treatment, hero, About and privacy. |
| [ ] City and service area | PARTIAL. City is typed; hero, footer and map fallback contain literal local copy. No dedicated area record. |
| [x] Domain | PASS. Configured, validated HTTPS `productionOrigin`. |
| [ ] Page metadata | PARTIAL. Homepage title and description are configurable; privacy and social defaults need independent configuration. |
| [x] Contact details | PASS for typed fields; client launch must replace the map fallback. |
| [x] Course categories | PASS. Shared catalog powers cards and enquiry options, with featured tile labels configured in the form. |
| [x] Course prices | PASS. Catalog holds optional amount and currency plus associated payment fields. |
| [x] Business hours | PASS for display; a structured timetable would support markup. |
| [ ] Structured data | FAIL. No generator. |
| [ ] Open Graph image | FAIL for centralized configuration. The homepage asset is referenced directly in layout metadata. |
| [x] Indexing configuration | PASS. Explicit opt-in and demo/preview guards. |

Evidence: `content/school.ts`, `content/courses.ts`, `components/layout/brand.tsx`, `components/enquiry/enquiry.tsx:108–122`, `components/sections/offer.tsx:43–44`, `app/layout.tsx:19–20`, `app/privacy/page.tsx:6–8`.

### 17. Demo vs. client production

- [x] **Demo index controls** — PASS. `noindex, follow`, crawlable robots, empty and unadvertised sitemap, and no LocalBusiness or Offer data.
- [ ] **Clearly disclosed demo content** — PARTIAL. Reviews, instructor profiles, vehicles and the form have example disclosures. Homepage metadata and the street address could make the illustrative status clearer.
- [x] **Simulated enquiry** — PASS in source. Form validation and feedback stay in client state, and the Next CSP sets `form-action 'none'`. No real personal information was entered during this audit. Actual inline and modal simulations passed during prior form QA.
- [ ] **Client indexing after approval** — PARTIAL. Code and prior fixture support it. No client Cloudflare URL was tested.
- [ ] **Verified details and JSON-LD** — FAIL for client readiness. The current deployment is fictional and production markup remains to be implemented.
- [x] **Production sitemap and canonical support** — PASS in the prior client fixture. Verify both on the approved HTTPS origin at launch.
- [ ] **Search Console and Google Business Profile readiness** — NOT TESTED for a real client. Requires the client domain, verified business information and access.

### 18. Quality acceptance and test record

| Check | Result |
| --- | --- |
| [x] `NEXT_TELEMETRY_DISABLED=1 pnpm build` and `pnpm exec tsc --noEmit` | PASS. Next.js 16.4.6 build and TypeScript check succeeded. |
| [ ] Lint | NOT APPLICABLE to an existing project command. No lint script is defined. |
| [x] `pnpm check:seo` on local and public demo | PASS with expected demo rules. Public origin `https://drivepoint-basic-template.vercel.app`. |
| [x] Initial HTML, metadata, assets and tested links | PASS for the current homepage and privacy content. The generic 404's missing skip target is tracked above. No exhaustive external link crawl was performed. |
| [x] Browser console and responsive checks | PASS in the tested Chromium run. No page or console errors recorded. |
| [x] Lighthouse mobile / desktop | Performance **98 / 100**, Accessibility **100 / 100**, Best Practices **100 / 100**, SEO **66 / 66**. The intentionally non-indexable demo failed the crawlability audit. |
| [ ] Client SEO 100 | NOT TESTED. An earlier opted-in local fixture passed the Lighthouse crawlability audit only. That is not a full client SEO score. |
| [ ] Structured data validation | NOT APPLICABLE to current demo. No JSON-LD to validate. |
| [ ] Field Core Web Vitals and full manual accessibility | NOT TESTED. No real-user metrics or full assistive-technology audit. |

Lighthouse 13.7.0 used default mobile and desktop presets against the loopback production server, one run each. Rendered HTML checks covered `/`, `/privacy`, a slash variant and a missing route. Chromium viewport checks used 320–1440 px. Earlier fixture results are labelled as prior evidence and were not reproduced by changing the current source for this audit.

## C. Prioritised findings

| Priority | Finding | Action |
| --- | --- | --- |
| P0, client launch | Real client facts and destination are unverified. Demo address fallback and simulated enquiry must not be presented as a live client enrolment service. | Confirm name, address, phone, hours, services, prices and contact flow before approving indexability. Keep demo/preview protection. |
| P1 | Cloudflare build and edge behaviour are unverified. | Select the deployment path and test images, redirects, caching, response headers, environment scope and crawl outputs on Cloudflare staging. |
| P1 | Client metadata and business JSON-LD are incomplete. | Use stable URL configuration, route-specific metadata and a verified production business graph. |
| P2 | Generic 404 lacks Bulgarian recovery copy and its inherited skip target. | Add a localized 404 with `main-content` and a useful home link. |
| P2 | Mobile has room for smaller initial JS and tighter image delivery. | Measure modal code, CSS and image variants as part of the deployment dry run. |
| P3 | Additional structured service and offer entities can be considered later. | Add only when verified data and a consumer use case warrant it. |

## D. Proposed implementation plan

1. **Approve launch data.** Confirm the real domain, business details, course terms, assets and CTA workflow. Use the existing onboarding questionnaire. Affected areas: `content/school.ts`, `content/courses.ts`, contact/form copy. Acceptance: one approved source for facts; no demo-only details in client output. Dependency: client approval. Risk: a working map or example offer can appear real if promoted unchanged.
2. **Finish metadata and JSON-LD.** Add stable social URLs, route-level metadata and a client-only business graph. Resolve privacy indexability. Affected areas: `app/layout.tsx`, `app/privacy/page.tsx`, shared SEO configuration and checker. Acceptance: one canonical per opted-in page, verified public image URLs, valid markup where applicable, no commercial schema on demo. Dependency: phase 1. Risk: inherited metadata or copied claims can conflict with the page.
3. **Prove Cloudflare compatibility.** Stage the selected build and image pipeline. Affected areas: deployment configuration, `next.config.mjs`, image loader or static variants, and hosting headers. Acceptance: preview stays non-indexable and client-mode staging checks pass for robots, sitemap, canonicals, assets, redirects and headers under the intended deployment strategy. Dependency: hosting access. Risk: static export changes image and header behaviour.
4. **Validate and release.** Re-run link, mobile, Lighthouse and accessibility checks on the approved deployment. Verify Search Console and submit the production sitemap with client access. Affected areas: checker and release documentation. Acceptance: production responses pass the index-mode checker, demo protections still pass, and remaining lab and field limitations are recorded. Dependency: working client domain. Risk: edge headers or an inherited build setting can override expected behaviour.

## E. Final recommendation

**Approve the demo as an SEO-ready prototype after acknowledging the intentional indexing block.** The remaining work is concentrated in client-specific content, metadata, structured data and hosting verification. Preserve the current source-rendered sections and indexing gate. Approve the client launch only after the actual domain and Cloudflare deployment pass their checks.
