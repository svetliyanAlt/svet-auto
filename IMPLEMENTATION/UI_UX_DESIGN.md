# SvetAuto V2 UI and UX design

Reviewed 14 December 2026 on the local Next.js working copy. The user request set the scope for SvetAuto branding, a cool mint hero, site-wide typography, the three-service catalogue and the implementation records. The agency UI/UX playbook supplied the review criteria for hierarchy, typography, colour, components, accessibility, responsive design and evidence.

## Review of the original demo

| Area | Finding | V2 decision |
| --- | --- | --- |
| First view | The title identified driving lessons and Varna. Generic supporting copy made people infer which courses were available. The enquiry button competed with comparison before visitors had seen the options. | Name the three services in the hero and lead with „Виж курсовете“. Keep the test enquiry within reach for people ready to try it. |
| Visual identity | DrivePoint appeared in the live text, icon, social images and photography. Amber was repeated in several card and badge styles. | Apply SvetAuto to the shared layout and metadata, draw a new road-shaped S mark and use a consistent mint palette across controls, cards and focus rings. |
| Type | Separate Inter and Manrope families gave the page hierarchy but split its visual voice. | Use Sofia Sans across headings, body copy, navigation and form controls. The self-hosted Latin and Cyrillic variable subsets use the page’s Bulgarian language setting and retain a system fallback. |
| Comparison | The catalogue mixed three prominent choices with a second collapsible group. The driving exercises strip repeated information already explained below. | Show the three requested offers in one grid directly after the hero. Use compact course facts and place fee notes with inclusions. |
| Credibility | The site already identified itself as an invented school and withheld reviews. Some imagery still carried branding and some fleet material could be read as a real claim. | Keep the portfolio disclosure visible and identify prices, fleet and instructor content as illustrative. Use the actual course and enquiry controls as the proof of what the demo can do. |

## Design system and behaviour

- **Colour.** Cool mint `#87F2CD` is the action and hero accent. Mint hover `#AFFBE1` and soft mint `#DDF8ED` support interaction and tags. Pine-black `#101B1B` anchors the hero and header, and dark green `#075D4A` provides the accent and focus treatment on light surfaces. The accent never carries the course name, restriction or form status by itself.
- **Typography.** Sofia Sans uses two preloaded variable WOFF2 subsets, with the OFL licence in [public/fonts](../public/fonts/). The hero uses fluid sizing and puts the location on its own line. Mobile headings were adjusted after a late font swap changed the wrapping and shifted the photo. The body uses an explicit font stack and the controls inherit the same type.
- **Composition.** Wide screens pair a left text column with the car on the right. Below 900 px the copy and actions precede the photo in the visual flow. The hero uses separate image crops and a dark overlay. The catalogue uses three columns from 980 px, two from 640 px and one below 640 px. The navigation collapses when the label set needs more room.
- **Components.** Shared controls carry the same labels, contrast and focus language. The course cards use headings and stable anchors. The card CTA preselects the exact service in the enquiry dialog. The mobile menu and dialog support Escape, and the dialog restores focus to its opener. The FAQ uses native disclosures.
- **Media.** The built-in image editor refreshed the [hero](../public/images/svetauto-hero.webp), [mobile crop](../public/images/svetauto-hero-mobile.webp), [fleet Golf](../public/images/svetauto-golf.webp) and [lead instructor](../public/images/svetauto-instructor.webp). The edit brief was to preserve the coastal scene, car and trainer framing, remove legacy school lettering and use a subtle mint pinstripe on the depicted car. The social cards were laid out with the new wordmark, typography and palette.

Implementation lives primarily in [globals.css](../app/globals.css), [layout.tsx](../app/layout.tsx), [offer.tsx](../components/sections/offer.tsx) and [course-catalog.tsx](../components/sections/course-catalog.tsx).

## Validation and release judgment

| Area | Status | Evidence |
| --- | --- | --- |
| Build and initial layout | PASS | Production build and TypeScript completed. Chromium checked the homepage, privacy and 404 at 320, 375, 390, 768, 1024 and 1440 CSS px with zero horizontal overflow. |
| Interaction | PASS | Browser checks exercised the mobile menu and documents disclosure, all three enquiry preselects, keyboard activation, Tab containment, Escape and focus return. |
| Automated accessibility | PASS for checked rules | Axe reported zero violations on the desktop and mobile homepage, mobile privacy page and mobile enquiry dialog. Follow-up checks sampled rendered hero contrast at 390 and 1440 px, confirmed the tested text pairings and checked that Tab stayed in the open dialog. |
| Text spacing | PASS for checked layout | Chromium applied increased line, paragraph, letter and word spacing at 320, 390 and 1440 px. The hero action remained visible and the page stayed within its viewport. |
| End-to-end accessibility | NOT TESTED | Assistive-technology coverage, real iOS and Android devices and browser zoom need their own checks. |
| Homepage lab performance | PASS for checked lab targets | Lighthouse 13.8 returned 98 performance, 100 accessibility and 100 best practices in three local production mobile runs. Median mobile LCP was 2.4 s and CLS was 0. SEO scored 66 because the demo intentionally disallows indexing. Field performance remains unmeasured. |
| User comprehension and trust | NOT TESTED | The first-view and course-choice tasks have not been observed with prospective learners. The demo has no real instructor or customer evidence. |

The V2 demo meets the requested visual and interaction scope. An exceptional rating under the playbook needs a real-device and assistive-technology pass plus a short first-view and course-choice study with people unfamiliar with the demo. Test whether they can explain the manual and automatic choices, find the refresher option and reach the correct enquiry without help. There is no final score while those criteria are open.
