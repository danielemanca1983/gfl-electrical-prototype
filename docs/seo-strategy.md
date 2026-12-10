# SEO strategy and prototype indexing

## Current-state data (third-party estimates, OpenSEO, 10 Dec 2026)
These are estimates, not Google Analytics. They are for internal planning only and are not shown on the page.

| Metric | Value |
|---|---|
| Estimated organic traffic | ~11 visits/month |
| Ranking keywords | 139 |

| Keyword | UK monthly volume | Current position |
|---|---:|---:|
| electrician hackney | 260 | 11 |
| electrician leyton | 50 | 12 |
| electrician walthamstow | 260 | 17 |
| electrician east london | 260 | 24 |
| electrician ilford | 170 | 25 |
| cost of ev charger installation | 320 | 14 |
| landlord electrical safety certificate cost | 260 | 29 |

Crawler findings (preliminary, not Lighthouse): homepage ~1,043 ms, gallery ~2,814 ms, 46 homepage images, 16 missing alt text, two H1s, generic meta description, several legacy service redirects.

## What the prototype changes (on-page)
- **Title**: `Electricians in East London | GFL Electrical LTD` (the live title is "Electrical Contractors in East London | GFL Electrical").
- **Description** (about 160 characters): NICEIC-approved electricians based in Leyton, covering East London, with the main services named.
- **One H1**, descriptive; H2s follow section purpose; H3s for cards.
- **Alt text**: every informative image has meaningful alt; decorative duplicates (linked card images) have empty alt and are `aria-hidden` with the text link carrying the name.
- **Internal links**: the prototype contains **no links to the live site** (by request). Service, area, guide and policy links are in-page (anchors, quote wizard, estimator). For production, point them at the existing URLs (see `production-integration.md`) so nothing is renamed.
- **Open Graph / Twitter**: set (uses the existing logo URL as image; swap for a purpose-made 1200x630 image later).
- **JSON-LD**: `Electrician` (name, address, phone, email, hours, areaServed, service catalogue linking to existing pages) and `WebSite`. Nothing is asserted that the live site does not say: **no `aggregateRating`, no `Review`, no FAQPage** (FAQ rich results are not expected and are not promised).
- **Keyword themes** used naturally: electrician East London, Leyton, Walthamstow, Hackney, EICR testing, house rewiring, fuse box replacement, EV charger installation. Not stuffed; each location keyword lives on its own existing area page, linked from the chips and footer.
- **Performance**: see `testing-report.md`. Faster pages help rankings only modestly, but also lift conversion.

## Recommended next steps (not in this prototype)
1. Real project case studies per area (Leyton, Walthamstow, Hackney) with permission, photos and locations: the strongest local-SEO evidence available.
2. Keep the four cost guides as the organic entry points and add "Try the estimator" blocks to them.
3. Google Business Profile: align name/address/phone with the footer; ask for reviews with a direct link.
4. Resolve the legacy redirect chains and the 16 alt-less images on the current site.
5. Add a privacy policy page (currently 404) before any forms collect data.

## Prototype indexing protection
- `<meta name="robots" content="noindex, nofollow">` in `index.html`.
- `robots.txt` with `Disallow: /`.
- **Important**: `robots.txt` blocks crawling but does not stop indexing of a URL that is linked elsewhere, and a blocked page cannot show its noindex tag to crawlers. If the demo is ever on a public URL, prefer password protection (e.g. HTTP basic auth or Cloudflare Access). If you rely on noindex instead, remove the `Disallow` so crawlers can fetch the page and see the directive.
- Lighthouse SEO scores 69 on the prototype **only** because of `is-crawlable` (the noindex). A temporary copy with the tag removed scored 100 (see `testing-report.md`). The protection was deliberately kept.

## Launch checklist
See `production-integration.md` ("Removing prototype restrictions").
