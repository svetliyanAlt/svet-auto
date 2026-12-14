# Final technical SEO audit

- **Project** · DrivePoint Basic
- **Review date** · 10 December 2026, Europe/Sofia
- **Baseline** · `ca6dd7026f8636afc28e19e6b4b2b23f34330c9a`
- **Candidate** · Approved demo release, built with Next.js 16.4.6
- **Scope** · Targeted technical and approved factual corrections for the existing portfolio demo.

## Assessment against SEO.md V2.0

The project held an untracked v1.0 copy. The [repository copy](../IMPLEMENTATION/SEO.md) was replaced with the exact **SN Production v2.0 Master Resource, 10 December 2026**, from the central Master Resources directory. Byte comparison passed. SHA-256 `731d8391f12438590e0fd2ef75464905b21f5e85ef0029634630b5a9bdc833cc`. The source's version history retains its proposed agency-standard label. The owner directed use of this revision for this project.

- **Operating contract, §§8 and 10.** Matched the consolidated indexing policy to the fictional public demo and approved client fixtures. Checked initial HTML and browser DOM, direct answers and references, route policy, security headers, synthetic enquiry, and reviewed the additional conditional T19–T21 rows.
- **New V2.0 scope.** Commerce, international URL engineering and authenticated public/private boundaries are out of scope for this Bulgarian portfolio site. Market research, outreach, GBP and external webmaster services are out of scope for the fictional demo. Regression scripts were executed locally. Hosted PR/CI and Lighthouse CI were not configured in this pass.
- **Validation and release, §§11–13.** Owner approval covers this demo deployment. Applied reviewable tests and retained honest limitations. No aggregate V2.0 score is assigned because full manual and independent review is incomplete. Field metrics and discoverability are unmeasured.

**Demo verdict · Deployed and verified as a non-indexable portfolio demo.** The owner approved the technical changes and factual edits. The build, route, fixture and synthetic browser checks passed, and the published application matched the approved local build.

**Real-client verdict · Blocked.** The isolated fixtures prove the technical indexing branches. A working production enquiry path, approved client privacy policy, verified business facts and validation on the approved host are mandatory launch dependencies.

## Implemented corrections

1. **Reusable client data.** [School configuration](../content/school.ts) now supplies shared identity, city wording, branding, hero imagery, training imagery, sharing assets and their alternatives, portfolio attribution, and privacy content. The hero caption resolves the configured vehicle and course from the existing [catalogue](../content/courses.ts). The demo keeps its layout, controls and approved marketing text. The course and FAQ references are the visible additions.
2. **Route-owned metadata.** [Homepage metadata](../app/page.tsx) moved out of the [shared layout](../app/layout.tsx). The [404 page](../app/not-found.tsx) has a specific title and uses Next.js’s own `noindex` directive. It inherits neither a homepage canonical nor a social URL.
3. **Privacy policy and indexing.** `school.privacy.indexing` defaults to `noindex` and controls client privacy metadata and sitemap membership through the same route policy. An approved client can opt in to indexing that route. The client privacy page reads supplied copy and image credits from configuration. The demo displays its existing policy and credits.
4. **Fail-closed production gate.** [Indexing policy](../lib/indexing.ts) requires explicit non-demo configuration, a production build and deployment environment, `ENABLE_INDEXING=true`, and an approved HTTPS origin matching the configured origin. It checks business identity, public postal address, international phone and explicit business, enquiry and privacy approval. Missing or invalid inputs keep HTML non-indexable, remove client canonicals, omit sitemap entries and suppress the client business graph. Missing or invalid client origins also omit absolute sharing URLs, with no fallback to the demo host. Preview and custom Vercel targets cannot opt in.
5. **Repeatable checks.** The [HTTP checker](../scripts/check-seo.mjs) verifies public metadata, headers, a true 404, the slash redirect, sitemap membership, same-site anchors, initial HTML, sharing image responses and structured data. The [fixture checker](../scripts/check-seo-fixtures.mjs) exercises the gate with 2 positive and 25 negative policy cases, plus five isolated builds served on loopback. [Runbook](../README.md) · [Environment example](../.env.example)
6. **Approved factual corrections.** Clarified Category B's standard-course starting age, restricted A2 motorcycle eligibility, and when each retake period begins. Removed the two unverified lesson-hour entries from the configured courses. Official references are attached to the relevant course cards and FAQ answers. All four distinct source URLs returned HTTP 200 on retest. [Reference configuration](../content/regulatory.ts)

## Regulatory evidence and approved corrections

| Topic | What inspection supports | Final disposition |
| --- | --- | --- |
| Category B starting age | Standard training can begin three months before the statutory driving age of 18. Art. 16 sets a separate exception for state-admission secondary education. [Наредба № 37, чл. 16](https://www.rta.government.bg/upload/12972/N37.pdf#page=8) · [ЗДвП, чл. 151](https://www.rta.government.bg/upload/15545/zdvp.pdf#page=55) | Applied **„За стандартен курс за категория B можеш да започнеш обучение най-рано на 17 години и 9 месеца.“** The answer addresses training eligibility. |
| A and A2 | Art. 150а and 151 support the A2 age of 18, limits of 35 kW and 0.2 kW/kg, and the A motorcycle routes of age 24 or age 20 with A2 held at least two years. The Bulgarian wording on the power of a restricted motorcycle and the EU wording use different formulations. The former card followed the older EU formulation. [ЗДвП, чл. 150а и 151](https://www.rta.government.bg/upload/15545/zdvp.pdf#page=54) · [Directive 2006/126/EC, art. 4](https://eur-lex.europa.eu/eli/dir/2006/126/2020-11-01/eng/pdf#page=4) | Replaced the restricted-power sentence with **„Ако мощността е ограничена, провери по документите на мотоциклета дали отговаря на изискванията за A2.“** |
| B with code 78 | Code 78 restricts the affected category to vehicles with automatic transmission. The course card and FAQ express this correctly. [Държавен вестник, Наредба I-157](https://dv.parliament.bg/DVWeb/showMaterialDV.jsp?idMat=115501) | Keep the current copy and source link. |
| Documents | Art. 16 covers the declaration and medical fitness card, and art. 18 covers verification of identity documents. The FAQ correctly leaves room for category-specific requirements. [Наредба № 37, чл. 16 и 18](https://www.rta.government.bg/upload/12972/N37.pdf#page=8) | Keep the current FAQ. Verify the client’s full checklist before using the short document lists in the course configuration in production. |
| Retakes and licensing | Art. 18a gives separate limits of up to four appearances in six months. The theory clock begins when completed theory training is recorded. The practical clock depends on the applicable route and begins at the successful theory exam or at the recording of completed practical training. Passing the required exam is one condition for issuance. [Наредба № 38, чл. 18а](https://www.rta.government.bg/upload/13049/n38.pdf#page=11) · [Official licence issuance service](https://iisda.government.bg/adm_services/services/service_provision/21851) | The FAQ now explains the separate clocks and the applicable practical starting points. The existing limit and retraining language remains. Production lesson requirements and charges still require school verification. |
| Lesson hours and duration | The demo FAQ avoids a promised calendar duration. The sample claims of 38 theory and 31 practical hours lacked confirmation across the applicable client pathways. [Ministry of Education curriculum index](https://www.mon.bg/profesionalno-obrazovanie/pravosposobnost-za-upravlenie-na-mps/uchebna-dokumentatsiya-za-obuchenie-na-kandidatite-za-pridobivane-na-pravosposobnost-za-upravlenie-na-motorni-prevozni-sredstva/) | Removed both sample hourly counts from each Category B entry. Publish counts and durations only with an approved syllabus and schedule for the applicable pathways. |

The February 2026 MVR consolidation was also checked for the A/A2 and B rules. The published MVR PDF returned an access error from the local network, so the page links to the reachable RTA copy for the relevant provisions. [MVR consolidation](https://www.mvr.bg/upload/313665/%D0%97%D0%B0%D0%BA%D0%BE%D0%BD%20%D0%B7%D0%B0%20%D0%B4%D0%B2%D0%B8%D0%B6%D0%B5%D0%BD%D0%B8%D0%B5%D1%82%D0%BE%20%D0%BF%D0%BE%20%D0%BF%D1%8A%D1%82%D0%B8%D1%89%D0%B0%D1%82%D0%B0%20%D0%BE%D1%82%2027%20%D1%84%D0%B5%D0%B2%D1%80%D1%83%D0%B0%D1%80%D0%B8%202026%20%D0%B3..pdf)

## Updated validation matrix

| ID | Status | Evidence and scope |
| --- | --- | --- |
| T01 Build and type checks | PASS | `pnpm build` passed. The repository has no separate lint command. `git diff --check` passed. |
| T02 Demo and preview safeguards | PASS | Demo and isolated preview stayed `noindex, follow`, emitted no business graph and advertised no sitemap. Demo CSP blocks native form submissions. A synthetic browser enquiry returned the local validation confirmation. Production data handling was outside this test. |
| T03 Isolated production policy | PASS | Two positive and 25 negative policy cases, plus five loopback production builds covering missing origin, invalid origin, preview with opt-in, approved production with privacy excluded, and approved production with privacy included. |
| T04 Actual production host | PASS for demo · NOT TESTED for client | The Vercel demo upgraded HTTP to HTTPS with 308 and passed status, route policy, header, asset and rendered-content checks against local production. No real-client deployment was available. |
| T05 Crawler access | PASS locally | Wildcard crawl access exposes the demo's robots meta. Hosting firewall, production logs and verified crawler access were not tested. |
| T06 Sitemap | PASS | Empty and unadvertised for demo and closed fixtures. Homepage only when client privacy is noindex. Homepage and privacy when both are eligible. |
| T07 Canonicalisation | PASS for local and live demo and fixtures | Route-specific canonicals agree across local and live demo. The 404 omits its canonical. Positive fixtures canonicalise to the approved origin, and closed variants omit canonicals. Real-client host redirects still need verification. |
| T08 Metadata | PASS for local and live demo and fixtures | One H1 per route, `lang="bg"`, distinct homepage/privacy metadata, OG locale and reachable applicable sharing images. 404-specific title and one `noindex`. |
| T09 Initial HTML and browser rendering | PASS | Six demo course cards and ten FAQs are present in initial HTML. Homepage and privacy text and image alternatives matched the deployed baseline when regulatory link labels were excluded. Browser checks revealed a collapsed A2 card and the documents FAQ from direct links. Final semantic DOM and text matched the previously approved local candidate after applying the three authorised text edits to the comparison baseline. |
| T10 Links and status codes | PASS for checked routes | Homepage, privacy, robots and sitemap returned 200. `/privacy/` redirects with 308. Missing route returns 404, and the recovery link works. Internal fragments and four unique authoritative source URLs passed. |
| T11 Structured data | PASS for fixture contract | Demo, privacy, preview and invalid configurations omit JSON-LD. Positive fixtures emit the expected parsed `WebSite` and `LocalBusiness` graph. External schema validation with approved business data was not tested. |
| T12 Local identity | NOT APPLICABLE to demo | Placeholder contacts remain marked as examples. Real address, telephone, services and profile consistency require client approval. |
| T13 AEO/GEO | PASS for reviewed implementation | Server-rendered answers, source links and intended demo crawler policy verified. Approved factual corrections are listed above and confirmed in initial HTML. Organic or AI visibility was not tested. |
| T14 Performance | PASS for local lab targets | Fresh Lighthouse runs are listed below. Client-production SEO score, hosted performance and field Core Web Vitals were not tested. |
| T15 Accessibility | PASS for scoped checks | Browser reflow at 320, 390 and 1440 px passed. Menu, inline form, validation feedback and Escape focus restoration verified. Axe reported zero automatic violations on home, privacy and the open enquiry. Axe flagged contrast on the homepage and aria-hidden focus in the enquiry for manual review. Full manual WCAG and assistive-technology testing remain unverified. |
| T16 Conversion tracking and delivery | NOT APPLICABLE to demo | Browser enquiry is simulated. The fixture approval flag does not demonstrate backend delivery. Server receipt, delivery, storage, notifications and privacy-appropriate tracking must be proven for a real deployment. |
| T17 Migration | NOT APPLICABLE | This correction introduces no routes or migration. |
| T18 Webmaster tools | NOT APPLICABLE to demo | No Search Console, profile or Bing property registered. Client ownership and submission remain launch tasks if approved. |
| T19 Commerce facets and variants | NOT APPLICABLE | Informational course cards and a simulated enquiry. No product URLs, checkout, inventory, payments or faceted pagination. |
| T20 International | NOT APPLICABLE | Single Bulgarian language and market. Document language and sharing locale are tested under T08. |
| T21 Public/private boundaries | NOT APPLICABLE | Public informational pages and a client-only synthetic form. No private routes, accounts, API or protected records. |

## Lighthouse results

Lighthouse 13.7.0 in headless Chrome 158 against the final local production build at `http://127.0.0.1:4369`. Three sequential runs per route and profile, using the default mobile and desktop presets. Scores and metrics below are medians.

| Route | Profile | Performance | Accessibility | Best practices | SEO | LCP | TBT | CLS |
| --- | --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| `/` | Mobile | 99 | 100 | 100 | 69 | 2.03 s | 15 ms | 0.000 |
| `/` | Desktop | 100 | 100 | 100 | 69 | 0.62 s | 0 ms | 0.000 |
| `/privacy` | Mobile | 100 | 100 | 100 | 69 | 0.75 s | 13 ms | 0.000 |
| `/privacy` | Desktop | 100 | 100 | 100 | 69 | 0.21 s | 0 ms | 0.000 |

The sole scored SEO failure was Lighthouse’s crawlability check, which flagged the intentional demo `noindex` on all 12 runs. All four median samples met the playbook’s performance, accessibility and best-practices lab targets. Total Blocking Time is a lab metric. Field INP, LCP and CLS remain unmeasured.

## Deployment evidence

The owner authorised deploying the approved demo on the existing Vercel project. The previous stable Git revision is `ca6dd7026f8636afc28e19e6b4b2b23f34330c9a`. [Previous Vercel deployment](https://vercel.com/svet9500-9260/drivepoint-basic-template/EisjVAnBvcj3AZq1EqestwNHgZc) Recovery if a blocking regression is confirmed is Vercel Instant Rollback to the previous production deployment, or a reverting Git commit via the linked production branch. [Vercel rollback documentation](https://vercel.com/docs/deployments/rollback-production-deployment)

- **Application release** · `2bb7b84b98666360a7d4ef299a30af25b3ce2f3a`. GitHub reported successful Vercel deployment for this exact revision. [Live demo](https://drivepoint-basic-template.vercel.app/) · [Vercel release record](https://vercel.com/svet9500-9260/drivepoint-basic-template/AstefRbQZML6N6ztrb4dGFmr5xrS)
- **HTTP and indexing parity · PASS.** Live checker and independent HTTP comparison passed for the homepage, privacy, slash redirect, missing page, robots and sitemap. Compared SEO metadata and security headers, confirmed HTTPS upgrade and HSTS, and matched byte hashes for the text feeds, sharing images, hero images and logo. The pre-release 404 had two robots tags and an `/_not-found` canonical. The deployed missing route returns HTTP 404 with one `noindex` and no canonical.
- **Browser parity and demo data safeguards · PASS.** Rendered copy and semantic DOM matched the local production build on home, privacy and the error route. Reflow, six course preselects, keyboard interactions and the synthetic enquiry failure/retry passed. The form sequence created zero intercepted submission requests and no changes to local storage, session storage or cookies. Manual axe review items remain as recorded in T15.
- **Repository handover.** The commit recording this live evidence changes only this Markdown report.

## Release requirements and limitations

- **Scope of validation.** The tests here cover the demo and loopback fixtures. No independent reviewer sign-off, full manual accessibility or assistive-technology audit, field Core Web Vitals, organic visibility or external webmaster access was recorded.
- **Real-client enquiry.** The app currently simulates the demo flow with native submission blocked by CSP. The live client form or another approved enquiry path must be implemented and proven end to end before `school.launch.enquiryReady` can be approved.
- **Client privacy.** Supply policy copy that describes the actual data controller, enquiry delivery and storage, third parties and any measurement. Decide whether `/privacy` should be indexed. Technical policy selection does not establish legal compliance.
- **Client production.** Replace sample catalogue facts, images and instructor information. Verify the actual host, approved origin, DNS/TLS, alternate host redirects, edge robots policy, image optimisation and structured data. External tools, verified crawler access, field performance and actual discoverability remain untested.
- **Scope boundaries.** No external registrations, additional routes or backend changes. Client indexing is an explicitly separate launch gate.

## Reproduction and evidence

```sh
pnpm build
pnpm start --hostname 127.0.0.1 --port 4369
pnpm check:seo http://127.0.0.1:4369 noindex
pnpm check:seo:fixtures
pnpm check:seo https://drivepoint-basic-template.vercel.app noindex
```

[Fixture run transcript](</tmp/drivepoint-release-fixtures.log>) · [Local browser regression output](</tmp/drivepoint-release.hMYA9F/local-regression.log>) · [Raw Lighthouse JSON reports](</tmp/drivepoint-release.hMYA9F/lighthouse>) · [Live SEO checker](</tmp/drivepoint-release.hMYA9F/live-seo.log>) · [Live HTTP parity](</tmp/drivepoint-release.hMYA9F/live-route-parity.log>) · [Live browser regression](</tmp/drivepoint-release.hMYA9F/live-regression.log>) · [Next.js 404 metadata behaviour](https://nextjs.org/docs/app/api-reference/file-conventions/not-found)

## Frontend freeze accessibility follow-up — 12 December 2026

**Candidate:** `a74c4212c0ada79fd5eafacc764d8ca312794649`, with the shared-header landmark correction. The existing GitHub candidate tag preserves the earlier baseline. The owner confirmed manual VoiceOver acceptance on 12 December 2026. Production verification is required before tagging the final revision.

| Check | Status | Observed evidence |
|---|---|---|
| Live baseline landmark scan | FAIL (best practice) | axe-core 4.14.1 flagged rule `region`, moderate impact, for one `.portfolio-notice` on each of `/` and `/privacy`. The top-level demo notice was outside a landmark. The rule is tagged `best-practice` and `RGAA-9.2.1`, with no WCAG success criterion attached to this result. |
| Local corrected landmark and accessibility scans | PASS (scoped) | The shared demo notice is a named region using its existing label, with the same text, styling and placement. Full axe scans found zero violations on `/`, `/privacy` and a missing route. The WCAG-tagged open-modal scan found zero violations. Homepage colour contrast and modal focus guards remain manual-review items from axe. |
| Browser regression and demo policy | PASS | Production build and SEO checker passed. Playwright Chromium, Firefox and WebKit passed the layout checks at nine widths, keyboard navigation and FAQ, six course preselections, price disclosure, validation and retry, success, and Escape focus restoration. Synthetic form runs produced no submission requests or storage changes. |
| Manual VoiceOver journey | PASS (owner-verified) | On 12 December 2026, the owner reported completing the manual VoiceOver testing and confirmed that everything worked correctly. No per-step transcript, recording or browser and OS versions were supplied. This is owner-reported evidence, separate from the automated retests. |

[Full axe output](</Users/svetliyan/Documents/ChatGPT/Driving Schools/DrivePoint frontend evidence/freeze-accessibility/axe-full.log>) · [Chromium regression](</Users/svetliyan/Documents/ChatGPT/Driving Schools/DrivePoint frontend evidence/freeze-accessibility/chromium-regression.log>) · [Firefox regression](</Users/svetliyan/Documents/ChatGPT/Driving Schools/DrivePoint frontend evidence/freeze-accessibility/firefox-regression.log>) · [WebKit regression](</Users/svetliyan/Documents/ChatGPT/Driving Schools/DrivePoint frontend evidence/freeze-accessibility/webkit-regression.log>) · [SEO retest](</Users/svetliyan/Documents/ChatGPT/Driving Schools/DrivePoint frontend evidence/freeze-accessibility/seo.log>)

### Manual VoiceOver acceptance procedure

Use macOS Safari with VoiceOver on the corrected build. Record the date, exact commit and URL, tester, macOS and Safari versions, VoiceOver language, and viewport. Enable keyboard navigation in Safari. `VO` means Control–Option. Use `VO+U` for the rotor, `VO+Left/Right` to read, `VO+Space` to activate, and Tab/Shift–Tab to check DOM focus independently of the VoiceOver cursor. Use synthetic data only.

1. **Orient and navigate.** Start on the homepage. In the rotor, locate the portfolio notice, banner, main navigation, main content and footer. Read the notice and verify that the fictional-school disclosure is available. Activate the skip link and confirm that focus moves to main. Follow „Обучение“, „Автопарк“ and „Контакти“. Repeat with the mobile menu at a narrow width, checking expanded/collapsed announcements, Escape and focus return. On `/privacy`, locate the page heading and return to the homepage through shared navigation.
2. **Choose a course.** Activate „Виж курсовете“ and read the course links, sample price and demo disclosure. Activate the quick link for A2 while the additional catalogue is collapsed. Confirm that the card is revealed and the cursor or focus reaches the intended course. Repeat the enquiry preselection check for all six services. For a priced B course, verify that its illustrative-price context is available while in the form.
3. **Open and dismiss the enquiry modal.** Activate a course CTA. Confirm the named dialog is announced and focus starts inside it. Check the course selector’s selected value and the accessible close button. Tab and Shift–Tab through all controls. The background must stay outside the active tab sequence. Dismiss once with Escape and once with the close button, checking that focus returns to the exact opener. Test a generic enquiry CTA and confirm the selector starts empty.
4. **Check labels and errors.** Submit an empty modal form. Confirm that VoiceOver announces the error feedback, focus lands on the first invalid field, and each required field has a usable label and associated error message. Enter a test name, a dummy phone number and `demo@example.invalid`. Choose a course and check the test-data confirmation. Confirm the privacy link announces its new-tab behaviour. Repeat the empty-form check with the inline Contact form.
5. **Hear loading, failure, retry and success.** Use `/?enquiry=error` on the test build. Submit the completed synthetic form. Listen for „Проверка…“, confirm inputs cannot be changed during verification, and listen for the retry message. Check the retained values, submit again, and verify that the success heading receives focus and the feedback says the enquiry was neither sent nor saved. Activate „Обратно към формата“ and confirm focus returns to the name field. Repeat in the inline form.
6. **Record acceptance.** For each step capture the actual spoken wording or a short transcript, the focused element, and PASS, FAIL, NOT TESTED or NOT APPLICABLE with a reason. Attach a VoiceOver Caption Panel recording or screen recording if available. Track issues against the same commit, retest any corrections, and update the status before creating `drivepoint-basic-demo-freeze-v1.0.0`.

Suggested result format: `Step | route and viewport | action | spoken output | actual focus | status | evidence`.
