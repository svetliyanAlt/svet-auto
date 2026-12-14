# SvetAuto V2 landing page structure

Reviewed 14 December 2026. The fictional Varna driving school demonstrates three offers in Bulgarian and a test enquiry. The agency landing-page playbook supplied the review criteria for relevance, offer clarity, sequence, trust, objections and completion. The user set the catalogue and branding scope.

## Visitor journey

The assumed visitors are first-time learners choosing a transmission and licensed drivers returning after a pause. Their main questions are which option fits, what it costs, how training works and how to ask about the next step. These are design hypotheses based on the demo content.

| Order | Section | Visitor question and implementation |
| --- | --- | --- |
| 1 | Header and hero | “Is this relevant to me?” The notice identifies the portfolio demo. The H1 names the service and Varna. A short paragraph names manual, automatic code 78 and refresher lessons. „Виж курсовете“ opens the comparison by scrolling to `#kursove`. A secondary action opens the test form. |
| 2 | Courses and prices · `#kursove` | “Which option fits me?” All three offers are visible in one catalogue. Both B offers show the same illustrative price, inclusions and fee context. The automatic card explains code 78. The refresher card identifies licensed drivers, what they can practise and how the quote is determined. Card buttons preselect the displayed offer. |
| 3 | Training sequence and approach · `#obuchenie` | “What will happen?” The timeline explains enrolment, theory, practice and exams. A note explains how the refresher path differs. The approach then shows the type of practical exercises. This replaces the repeated skills strip in the first view. |
| 4 | Fleet and instructors · `#avtomobili`, `#za-nas` | “What would the learning experience look like?” The demo describes the cars and instructor focus by service. The associated assets and profiles are illustrative. Reviews stay conditional on real entries and client configuration. |
| 5 | FAQ · `#vaprosi` | “What might stop me from starting?” Eligibility, fees, code 78, documents and scheduling have accessible disclosure controls. The documents answer also has its own `#dokumenti` target. |
| 6 | Test enquiry and footer · `#kontakti` | “How do I take the next step?” The inline form carries the same choices as the modal. The location card shows sample details, and the footer links back to each course, contact and privacy. |

## Offer and completion contract

[content/courses.ts](../content/courses.ts) is the source for cards, quick links, footer links, relevant FAQ content and the two form selectors. The retained service identifiers are `b-manual`, `b-automatic` and `refresher`. The external enquiry configuration is documented in the [backend guide](../docs/enquiry-backend.md).

On the homepage the main first-view action is comparison. The header, hero and cards give direct access to one enquiry flow, and visitors who finish reading can use the inline form. A form selection identifies the service throughout the interaction. The Bulgarian demo copy asks visitors to use test data. A successful response displays its reference, and a retriable error keeps the draft and reuses the request identifier on an unchanged retry.

The homepage contains the offer and FAQs in initial HTML. The privacy and 404 pages retain a way back to the homepage. The demo serves `noindex, follow` and an empty sitemap. Absolute sharing images and the demo canonical are emitted when `SVETAUTO_DEMO_ORIGIN` is set to the approved HTTPS demo origin.

## Findings and validation

- **Offer clarity and sequence · PASS.** The original four-item skills strip and second course group delayed the actual comparison. V2 gives the service, location and next action immediately, exposes the three cards together and puts training and trust material after the offer.
- **Navigation and course context · PASS.** Chromium confirmed the jump from the hero, three course anchors, documents disclosure, matching selector inventory and each card’s exact preselect. The local SEO checker and client-policy fixtures passed.
- **Form interaction · PASS with intercepted responses.** A synthetic invalid attempt surfaced required-field errors. An intercepted failure retained the draft and the retry reused its request ID and displayed the supplied test reference. The existing six backend regression tests passed using mocked dependencies.
- **Hosted completion · NOT TESTED.** The local validation did not send a request to a real school, Sheet or inbox. Hosted enquiry acceptance, BotID on the target host and any test mail delivery need a staging check against the configured environment.
- **Proof and visitor behaviour · NOT TESTED for a real school.** The catalogue has no verified prices or fees, real profiles or scheduling commitments. Local demand, acquisition-message match and conversion impact have no observed data for this review.

The structure supports the portfolio goal. To assess it as a lead-generation page, have first-time visitors find the cost and conditions of each B course, explain the code 78 restriction and start the appropriate enquiry. For a real-school adaptation, replace the example offers, proof and fulfilment details with verified business information. Those are the highest-value gaps before judging conversion quality.
