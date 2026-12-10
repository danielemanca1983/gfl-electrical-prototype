# Testing report

Date: 10 December 2026. Everything here was run on this prototype; nothing is estimated. Test tooling lived outside the project (Playwright driving the installed Google Chrome, Lighthouse 13.8.0); none of it is a dependency of the site.

## Test conditions
- Windows 11, Chrome (headless), site served by `python -m http.server` on `127.0.0.1`.
- **No compression, no cache headers, no CDN**: the dev server sends raw files. Real hosting with gzip/brotli and caching should only improve transfer figures. Network latency is simulated by Lighthouse's standard mobile throttling (150 ms RTT, ~1.6 Mbps, 4x CPU slowdown); desktop uses the desktop preset.
- Results are lab data. **INP is a field metric and was not measured**; Lighthouse reports Total Blocking Time (0 ms on both runs) as the lab proxy. Real INP needs real-user monitoring after launch.

## Lighthouse (final run, after all fixes)

| | Performance | Accessibility | Best Practices | SEO |
|---|---:|---:|---:|---:|
| Mobile | **99** | **100** | **100** | 69 * |
| Desktop | **100** | **100** | **100** | 69 * |

| Metric | Mobile | Desktop | Target |
|---|---:|---:|---|
| First Contentful Paint | 1.5 s | 0.4 s | |
| Largest Contentful Paint | 2.1 s | 0.5 s | ≤ 2.5 s |
| Cumulative Layout Shift | 0 | 0.001 | ≤ 0.1 |
| Total Blocking Time | 0 ms | 0 ms | (INP proxy) |
| Transfer size | 399 KiB | 434 KiB | < 1 MB |

\* **SEO 69 is entirely the intentional `noindex`** (`is-crawlable` is the only failing SEO audit). A temporary copy with the robots meta tag and robots.txt removed scored **SEO 100** (performance 97, accessibility 100, best practices 100 on that run). The protection was kept in the deliverable. The mobile numbers vary a few points run to run (one earlier run scored performance 97 and LCP 2.4 s; another run hit a transient localhost connection refusal that cost 4 Best Practices points, and a rerun was clean).

Earlier in the build, Lighthouse flagged one unlabelled image link in the advice section (accessibility 96); it was fixed. Font payload was cut by ~97 KB by replacing three identical Inter files with one variable font.

## Automated interaction tests (43 checks, all passing at the end)
Run with Playwright against Chrome (desktop 1440x900 and mobile 390x844 with touch). Covers:
- Services dropdown opens; Escape closes and returns focus to its button.
- Quote wizard from hero: opens with focus on the step heading; step 1 validation; service/customer steps; property step with conditional bedrooms field; UK postcode rejection and acceptance; photo preview stays local; contact validation (4 errors, then email/phone format); review screen; Edit returns to step 1 and keeps every answer; demo success screen states the enquiry was **not transmitted**; sample enquiry JSON contains district only (`E10`) and no contact details.
- Analytics: `quote_started`, `quote_step_completed`, `service_selected`, `quote_demo_completed` fire; a scan of the whole `dataLayer` found none of the typed name, email, phone, full postcode or free text.
- Escape closes the dialog; focus returns to the hero button.
- **Zero requests leave localhost** during the whole journey (no external calls, nothing transmitted).
- Estimator: EICR + three-bed + 7-12 circuits shows £150 – £250; disclaimer text present; "Request a personalised quotation" opens the wizard at the customer step with the service set; the review screen shows "£150 to £250 (indicative only)".
- Postcode checker: E10 5DF confirms Leyton and highlights the chip; transfers the postcode into the wizard state; "banana" gives an error; SW1A 1AA gives "may still be able to help".
- Review carousel next button advances (count 1 → 2); FAQ expands; landlord reminder validates email and states demo only; landlord estimator link preselects EICR.
- Mobile: bottom bar visible (68 px high, 52 px buttons), mobile menu opens, body scroll locked, Escape closes it and restores focus to the toggle, bar's Get a Quote opens the wizard.
- **No JavaScript console errors or failed requests** on load at desktop or mobile.

## Responsive
Checked at 320, 375, 390, 430, 768, 1024, 1280, 1440 and 1920 px: no horizontal overflow at any width (document and element scan), hero H1 computes to 40 px (320), 41 px (390), 62 px (768), 80 px (1280+). Screenshots were reviewed at 320, 390, 768, 1024, 1440 and full-page desktop/mobile. Issues found and fixed during review: hero grid wider than the viewport on phones, dropdown nav wrapping at 1024 px, utility bar not simplifying on mobile (specificity), service/advice grid gaps, hero frame misalignment, quote glyph rendering, footer rule width, reveal animation test harness.

## Link and asset checks
- No `gflelectrical.com` page links remain (only the business email address). Earlier in the build, 38 live URLs were checked at HTTP 200 before being replaced with in-page links.
- No duplicate IDs; every `#anchor` has a target; every local asset path exists; 17 images, all with `alt` (empty where decorative) and explicit width/height.
- One `<h1>`.

## Mobile pass and independent review

A mobile check at 320, 375, 390, 430 and 768px was followed by a separate reviewer that re-tested the page from scratch (touch contexts, full wizard, estimator, postcode checker, menu, carousel). It found, and these were fixed and re-tested:

- Estimator result button, postcode result and wizard footer buttons overflowed at 360px and below (buttons could not wrap). Buttons now wrap on narrow screens and the wizard footer wraps. Re-tested at 320, 375, 390, 430: no overflow.
- Closing the mobile menu with Escape scrolled the page (focus without preventScroll). Fixed.
- Footer links, "link-arrow" links and footer contact links were under 44px tall. Raised to 44px minimum.
- Copy that implied pages that do not exist (area pages, fuse box and EV pages, cost guides, "live site" wording) was reworded.

Not tested on real devices or other browsers; all mobile results come from Chrome emulation. The small gallery tile links were enlarged only by the shared link rule and were not re-measured separately.

## Not tested (limitations)
- No real screen reader (NVDA/VoiceOver/TalkBack) pass; accessibility is based on semantics, keyboard tests, Lighthouse axe checks and manual review. A manual WCAG 2.2 AA audit is still recommended.
- Only Chromium was exercised. Firefox and Safari (including iOS safe-area behaviour of the bottom bar and `<dialog>` styling) need a manual pass. `<dialog>`, `:focus-visible`, `clamp()`, `dvh` and `100dvh` are supported in current evergreen browsers.
- No W3C HTML validator was run (none available offline); structure was checked programmatically as above.
- No real devices; mobile is Chrome device emulation with touch.
- Contrast was reviewed against the tokens (muted text 7.3:1, red button 5.6:1) and Lighthouse reported no contrast failures; brand red `#ff0004` on white (4.0:1) is deliberately never used for small text.
- Service area postcode districts and fuse box prices are prototype assumptions, not verified data.
- Behind real hosting (compression, HTTP caching, HTTP/2) the performance numbers were not re-measured.
