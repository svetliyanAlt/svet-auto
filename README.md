# SvetAuto V2

## Enquiry backend

Both forms submit to the same Vercel endpoint. The [enquiry backend guide](docs/enquiry-backend.md) covers the Google Sheets template, test and client setup, Firewall rule and release checks.

## Search indexing

The public portfolio stays on `noindex, follow`, allows crawling of the directive and serves an empty, unadvertised sitemap. Client previews and unapproved builds also remain non-indexable. The policy runs during the production build. Set `SVETAUTO_DEMO_ORIGIN` to the approved HTTPS demo origin at build time to enable absolute sharing URLs and the demo canonical.

For an approved real school, configure its identity, imagery, contact details and HTTPS origin in [content/school.ts](content/school.ts). Review the separate course, fleet and instructor data. Supply a client-specific privacy policy in `school.privacy.paragraphs` and select `school.privacy.indexing`. The default `noindex` excludes `/privacy` from the client sitemap while keeping its navigation link and canonical. Set `index` only if the client approves indexing that route.

The index gate requires all of the following.

- `isDemo: false`, a valid client HTTPS origin and a matching `APPROVED_PRODUCTION_ORIGIN` provided only by the approved production build environment.
- `ENABLE_INDEXING=true` and an actual production build. Vercel production system variables take precedence. Other hosts use `DEPLOYMENT_ENV=production`. Vercel preview and custom targets remain non-indexable.
- Verified business identity, public postal address and international phone. Mark `launch.businessApproved` only after review.
- A working production enquiry path and approved client-specific privacy copy. Mark `launch.enquiryReady` and `privacy.approved` only after the actual contact flow and policy have been validated.

The SEO fixtures exercise metadata. Validate actual enquiry delivery and privacy copy on the approved host before launch. The production guard uses build configuration, so verify the actual hostname, proxy/CDN headers and redirects before approving a deployment.

## Verify indexing

With a local server running:

```sh
pnpm check:seo
pnpm check:seo http://127.0.0.1:3000 noindex
pnpm check:seo https://www.client.example index https://www.client.example noindex
pnpm check:seo:fixtures
```

The `index` check takes the approved origin and the expected privacy policy as its last two arguments. Set the last argument to `index` if privacy is included in the production sitemap. `closed` checks a disabled client build with no canonical. Pass its sharing origin only if valid. The fixture command builds disposable copies and serves them exclusively on loopback. It requires Node with native TypeScript stripping and installed workspace dependencies.

The route checker inspects robots directives and headers, canonicals, page-specific metadata, image responses, relevant initial HTML and links, the Bulgarian 404, slash redirect, sitemap and the structured-data guard. Lighthouse flags the demo's intentional `noindex` as a crawlability issue. Client readiness requires testing the approved host and business details after a separate release approval. [Lighthouse crawlability](https://developer.chrome.com/docs/lighthouse/seo/is-crawlable)
