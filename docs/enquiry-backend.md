# SvetAuto enquiry backend

Both forms send JSON to `POST /api/enquiry`. The Vercel Firewall rate-limits the route. The function checks the method, content type, size (8 KiB), exact Origin, BotID verdict and Zod schema. It sends a timestamped HMAC-SHA256 envelope to Google Apps Script, which verifies the signature and checks that the timestamp is within five minutes. Apps Script uses a script-wide lock to look up the request key and append the enquiry in one critical section. Sheets writes the entire row as `RAW` strings, preserving Cyrillic, the leading `+` in phone numbers and formula-like text. [Vercel BotID](https://vercel.com/docs/botid/get-started) · [Google web apps](https://developers.google.com/apps-script/guides/web) · [Google Sheets RAW input](https://developers.google.com/workspace/sheets/api/reference/rest/v4/ValueInputOption)

Apps Script attempts both emails independently after the row is saved. The website confirms storage and returns a reference, even if an email fails. Retrying the same request ID and data returns the existing reference without inserting a row or sending another email. Reusing an ID with different data returns a conflict. Logs contain fixed event codes, such as `enquiry_owner_email_failed` and `enquiry_student_email_failed`. Google Content Service returns a JSON result through a one-time redirect. The function follows that redirect only to Google's content host with a fresh GET and returns its own HTTP status to the browser. [Google Content Service](https://developers.google.com/apps-script/guides/content) · [Google LockService](https://developers.google.com/apps-script/reference/lock/lock-service) · [Google MailApp](https://developers.google.com/apps-script/reference/mail/mail-app)

## Google setup

1. In the client-owned Google account, create a dedicated Sheet. Set **Share → General access → Restricted**, share with named authorized users only and check inherited folder access. Staff who update statuses or notes need Editor access. Use a separate Sheet and script for staging, with fictional data. [Google Drive sharing](https://support.google.com/drive/answer/7166529)
2. At [Google Apps Script](https://script.google.com/), create a **standalone project** in the account that owns the Sheet. Copy `Code.gs`, `Email.gs` and `Setup.gs` from [backend/apps-script](../backend/apps-script). Show the manifest in **Project Settings**, replace it with the supplied `appsscript.json` and verify **Sheets API v4** appears under **Services**. If the project uses a standard Google Cloud project, enable the Google Sheets API there too. Keep script access limited to maintainers who can access its credentials. [Advanced Sheets service](https://developers.google.com/apps-script/advanced/sheets)
3. Under **Project Settings → Script properties**, add the values below. Generate a separate secret for each client and environment with `openssl rand -hex 32`. Put the same 64-character value in that environment's Vercel settings.
4. In the editor, select and run `setupEnquirySheet` as the Sheet owner. Grant the listed permissions. This generates the reusable **Enquiries** template with Bulgarian column headings, a frozen filtered header, the colored status dropdown and a hidden, protected request-key column. The statuses are **Ново**, **Установен контакт**, **Записан** and **Отпаднал**. New enquiries start as **Ново**. The request key stores the UUID and a fingerprint of the original submission. Use the tab only for enquiries. Keep the header and recorded entries intact, use **Статус** and **Бележки на автошколата** for updates, and keep whole rows together when sorting. [Protected ranges](https://developers.google.com/apps-script/reference/spreadsheet/protection)
5. Select **Deploy → New deployment → Web app**. Choose **Execute as me** (the Sheet owner) and **Who has access → Anyone**, so unauthenticated Vercel functions can reach the HMAC check. This applies to the script URL. Keep the spreadsheet **Restricted**. If a Workspace policy disallows that deployment setting, ask the client administrator to resolve it before proceeding. Copy the versioned URL ending in `/exec` to Vercel. When updating code, edit the existing deployment and select a new version to keep its URL. [Google web app deployment](https://developers.google.com/apps-script/guides/web)

To migrate an existing English Sheet, first update its Apps Script deployment with the new files, then run `setupEnquirySheet` during a pause in submissions. The updated web app works with the English headers until setup finishes. Setup translates the header, dropdown and recognized English statuses in place, preserving enquiries, references and request keys.

| Script property | Value |
| --- | --- |
| `SPREADSHEET_ID` | ID between `/d/` and `/edit` in the private Sheet URL |
| `ENQUIRY_SECRET` | The environment's 64-character hexadecimal secret |
| `REFERENCE_PREFIX` | 2–12 uppercase letters or digits, such as `DP` |
| `TIMEZONE` | IANA timezone, defaults to `Europe/Sofia`. Run the template setup again if local display settings must change. |
| `LANGUAGE` | `bg` by default, or `en` for both emails |
| `BUSINESS_NAME` | School name shown in both emails |
| `OWNER_EMAIL` | One authorized owner inbox. Use a dedicated test inbox in staging. |
| `REPLY_TO_EMAIL` | One school or staging reply-to address |
| `BUSINESS_PHONE` | Public school phone, preferably in international format |
| `WEBSITE_URL` | Public HTTPS website URL shown in the student confirmation |
| `EMAIL_MODE` | Omit or set `disabled` by default. Set `test` on staging to send both messages only to `OWNER_EMAIL`. Set `live` only after release approval to send the student confirmation to the submitted address. |

## Vercel configuration

Add these server-side environment variables under **Project → Settings → Environment Variables**. Use **Sensitive** for the secret. Scope staging values to the test environment. Keep real values out of Git and out of `NEXT_PUBLIC_*` variables. With incomplete API configuration the forms show a retryable error. [Vercel environment variables](https://vercel.com/docs/environment-variables/sensitive-environment-variables)

| Variable | Value |
| --- | --- |
| `ENQUIRY_SCRIPT_URL` | The Apps Script `/exec` URL for this environment |
| `ENQUIRY_SECRET` | Same secret as Apps Script |
| `ENQUIRY_ALLOWED_ORIGINS` | Comma-separated exact origins with scheme and optional port, no paths. For example, `https://www.school.example`. Add a loopback origin only for local testing. |
| `ENQUIRY_COURSES` | JSON mapping of the approved IDs in `content/courses.ts` to the labels stored in Sheets and shown in owner mail. For this demo: `{"b-manual":"Категория B - ръчни скорости","b-automatic":"Категория B (78) - автоматик","refresher":"Опреснителни часове"}` |

BotID Basic is wired through `instrumentation-client.ts` and the API route. Vercel routes the BotID challenges automatically. In **Project → Firewall → Configure → New Rule**, set the following and apply it through **Review Changes → Publish** on the test or approved client project. Confirm that the rule applies to the hostname you will use for testing. [BotID setup](https://vercel.com/docs/botid/get-started) · [WAF rate limiting](https://vercel.com/docs/vercel-firewall/vercel-waf/rate-limiting)

| Firewall setting | Value |
| --- | --- |
| Rule name | Enquiry submissions |
| Conditions | Request Path equals `/api/enquiry` AND Method equals `POST` |
| Action | Rate Limit |
| Counting | Fixed Window, IP, 5 requests per 60 seconds |
| Follow-up | Too Many Requests (429) |

## Verification

Run `pnpm check:enquiry` with a Node version that supports native TypeScript stripping. This uses the real function handler and Apps Script source with mocked BotID, Google transport, Sheets, locks and mail. It covers validation, timestamp and HMAC failures, raw cell values, deduplication, separate email attempts, storage and response failures, and safe output and logging. Run `pnpm build`, `pnpm check:seo` against a running loopback build, and `pnpm check:seo:fixtures` for frontend and SEO regression checks. Local development uses BotID's development verdict. [Local BotID behavior](https://vercel.com/docs/botid/local-development-behavior)

Run these checks live on a staging Vercel project with the staging Sheet and `EMAIL_MODE=test` before using real student data.

- Submit a fictional Cyrillic name, international phone and message from both the inline and modal forms. Check that the **Ново** rows, dropdown, filter and reference are correct and each submission produces both messages in the controlled inbox. Check one message starting with `=1+1` is literal in Sheets and harmless in email. Open the private link while signed out and confirm it requires access.
- Repeat the same request ID and payload, including two overlapping requests, from the approved staging browser session. In DevTools, preserve the original JSON and repeat it using same-origin page `fetch` so BotID can attach its headers. Check that the original reference returns and spreadsheet and inbox counts stay the same. Simulate a lost response by interrupting a submission after the request started, then retry unchanged in the same form.
- Try invalid form values. POST an unsigned JSON body to the staging Apps Script `/exec` URL and follow its redirect, for example `curl -sS -L -H 'Content-Type: application/json' --data '{}' "$ENQUIRY_SCRIPT_URL"`. Expect `{"result":"unauthorized"}` and no storage or email. Send a raw POST with the approved Origin and no BotID credentials to the Vercel route. Expect 403. Then send more than five such requests within one minute from one IP, check for 429 and verify the WAF event in Vercel.
- Temporarily point the staging `SPREADSHEET_ID` at a nonexistent or inaccessible Sheet. Submit a new test enquiry and check for the form error with its draft intact. Restore the Sheet and retry unchanged. Simulate mail failure separately with an invalid owner email in `test` mode, check the row and success screen, and check the fixed email error codes in Apps Script **Executions**. Restore the test inbox afterward.
- Verify that API responses and function logs show no form values, signed bodies or settings. Review privacy disclosure, keyboard focus, mobile submission and the site’s expected indexing status.

## Client onboarding and release

- [ ] Create separate client and staging storage, scripts, secrets and Vercel settings. Set the business identity, contact details and course catalogue in `content/school.ts` and `content/courses.ts` as needed, and match the backend course IDs. Configure the script properties and keep live mail disabled.
- [ ] For a real school, set `isDemo: false`. Add and approve the school's privacy paragraphs before exposing either real enquiry form. Cover the school as controller, contact for privacy requests, the applicable basis, the agreed retention period, and access and deletion rights. The site adds the enquiry handling, BotID, Google storage and email disclosure. Keep SEO release flags under the existing indexing process.
- [ ] Apply the Firewall rule, finish the staging live checks and remove staging test rows and emails. Agree which staff may access the private records and who handles enquiries and manual deletion.
- [ ] Obtain release approval before deploying to production, setting `EMAIL_MODE=live` or merging to main. Deploy with the approved exact origin and production settings, verify Firewall and restricted Sheet access, then run one authorized smoke test. Roll back mail by setting `EMAIL_MODE=disabled`. Disable collection by removing the API configuration and redeploying, or by applying a Firewall deny rule to the endpoint.

## Manual retention and limits

Assign a school owner to review enquiries monthly. Filter by date and status using the retention period in the published notice. To delete expired enquiries or fulfil an approved deletion request, the Sheet owner deletes each entire row, including its request key. Also remove matching emails from authorized owner mailboxes, deleted-items folders and any retained exports where applicable. A row deletion can leave earlier copies in Sheet version history. For a request that covers those copies, involve the Google Workspace administrator and follow the school’s retention policy. Delete fictional staging data at the end of testing.

The browser keeps one retry ID per form in memory for the last submitted values. Retry with those values in the same form before refreshing or leaving the page. A changed payload or a fresh page starts a new ID. Persistent deduplication lasts while the Sheet row exists. A Sheet lookup scans the request-key column, so keep the active tab small. When nearing the bottom of the formatted grid, add blank rows and rerun `setupEnquirySheet` to apply the template to the extended grid. If Google mail quotas are hit or a response is lost after storage, the Sheet is the source of truth. Staff can follow up manually. MailApp returning successfully confirms Google accepted the send attempt. Inbox delivery can still vary. [Apps Script quotas](https://developers.google.com/apps-script/guides/services/quotas)
