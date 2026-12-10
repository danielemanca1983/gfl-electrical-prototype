# GFL Electrical LTD: homepage redesign prototype

A static, dependency-free homepage prototype for GFL Electrical Ltd (NICEIC-approved electricians, Leyton E10, serving East London). Built with semantic HTML, modern CSS (custom properties, grid, flexbox) and vanilla ES modules. No framework, no npm, no build step, no third-party requests.

**This is a private sales demonstration.** It is marked `noindex, nofollow`, and no enquiry, photo or analytics event is ever transmitted. The page contains no links to the live website (service, area and guide links open the quote wizard, the estimator or scroll in-page). Every figure on the page comes from the live site or is labelled as a prototype value.

## Run it locally
JavaScript is loaded as ES modules, so serve the folder over HTTP (opening `index.html` directly from disk will not run the interactive parts).

```bash
cd gfl-electrical
python -m http.server 8000      # or: npx serve   /   php -S localhost:8000
# open http://localhost:8000
```
Add `?demo=1` to the URL to show a live analytics event inspector during a presentation.

## Deploy
Upload the folder to any static host (Netlify, Cloudflare Pages, GitHub Pages, nginx, S3). Serve over HTTPS with compression. Prefer password protection for the demo. See `docs/production-integration.md`.

## What is on the page
Utility bar, sticky nav with accessible dropdown and mobile menu, conversion hero, trust strip, 8-intent service finder, mixed-layout services, **cost estimator**, why choose us, project examples, service areas with **postcode checker**, landlord/EICR section, 10 verbatim Google reviews (accessible carousel), how it works, advice links, FAQ (native `<details>`), final CTA, footer, fixed mobile Call/Quote bar, and a 6-step **quote wizard** (native `<dialog>`).

## Structure
```
index.html            single page (JSON-LD, OG tags, SVG icon sprite)
robots.txt            prototype-only Disallow (see docs/seo-strategy.md)
assets/css/           tokens, base, layout, components, homepage, responsive
assets/js/            config (all business data), main, navigation, animations,
                      quote-wizard, cost-calculator, postcode-checker, analytics
assets/images/        optimised WebP from the client's own gallery
assets/fonts/         Barlow, Barlow Condensed, Inter (WOFF2, self-hosted)
docs/                 research, design system, strategy, analytics, assets,
                      testing report, production integration
```

## Configure
Everything business-specific is in `assets/js/config.js`: phone and contact, services and their existing URLs, postcode districts, estimator price ranges (with source notes and `approved` switches), disclaimer, and the future submission endpoint (empty, demo mode on).

## Verified results (lab, localhost; see `docs/testing-report.md`)
Lighthouse mobile 99 / 100 / 100, desktop 100 / 100 / 100 (performance / accessibility / best practices). SEO shows 69 only because of the intentional `noindex`; the same build without it scored 100. LCP 2.1 s mobile, CLS 0, TBT 0 ms, ~400 KiB transferred. 43 automated interaction checks pass. INP is a field metric and was not measured. These are targets met in the lab, not guarantees of live performance, rankings or enquiries.

## Assumptions and limits
- Dribbble could not be inspected visually (bot challenge); see `docs/design-research.md`.
- Fuse box estimates and postcode-to-area districts are prototype values awaiting client approval.
- Reviews are copied verbatim from the live site; no aggregate rating or review schema is shown.
- Project photos are labelled "examples of our work" because the gallery has no captions or locations.
- A privacy policy page does not exist on the live site yet and is needed before real forms go live.
