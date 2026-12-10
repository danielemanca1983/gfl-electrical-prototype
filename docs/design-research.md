# Design research: GFL Electrical LTD homepage prototype

Research date: 10 December 2026. Every finding below was read from the live site during this build unless marked otherwise.

## 1. Existing website findings (gflelectrical.com)

### Business facts (verified on the live site)

| Item | Value | Where seen |
|---|---|---|
| Legal name | GFL Electrical Ltd | footer, about |
| Company number | 14687845 (England & Wales) | footer |
| Address | 120 Skeltons Lane, London E10 5DF | footer |
| Telephone | 07742 427864 (mobile), 020 3774 5604 | header, footer |
| Email | info@gflelectrical.com | header, footer |
| Hours | "Everyday: 24 Hours" | contact block, footer |
| Accreditation | NICEIC approved; Part P competent person scheme (via NICEIC); work to BS 7671 | /accreditations/ |
| Insurance | "Fully insured, approved, certified, and guaranteed" | home, about |
| Experience | "Over 40 years of combined industry experience" | home, about |
| Pricing stance | "Free estimates", "no hidden costs" | home, about FAQ |
| Response | "usually within 30–60 minutes in East London" (aim) | about FAQ |
| Areas | Hackney, Leyton, Walthamstow, Tower Hamlets, Stratford, Newham, Waltham Forest, Haringey, Ilford, Wanstead | home, /areas/ |
| Services | Emergency electrician, EICR, EV charger, house rewiring, fuse box replacement, lighting installation, PAT testing, fire and smoke alarms, commercial maintenance, three-phase installation | nav, /service/ |
| Reviews | 10 Google reviews shown through a Trustindex widget | home |

Not found on the live site (so not used, and flagged in the prototype): a privacy policy page (`/privacy-policy/` returns 404), social media profile links, an aggregate star rating or review count, per-project locations or case study text.

### Brand
- **Logo**: transparent WebP, red circular bolt-in-house icon, black "G" and red "FL" in a heavy italic sans, black "ELECTRICAL LTD" beneath. The black elements mean it only works on light backgrounds; the prototype puts it on white (header) and in a white plate (footer). No replacement logo was created.
- **Colours** (from the CSS and logo): brand red `#ff0004` (16 uses), black `#000`, white. A blue `#2ea3f2` appears in the Divi theme defaults only (23 uses, theme chrome, not brand).
- **Typography**: Roboto and Playfair Display (Divi/Google defaults). Not distinctive.
- **Decision**: the suggested yellow `#FACC15` was **not** used. The verified brand is red/black/white, so red is the single accent. Documented reason: using yellow would contradict the logo the client already owns.

### Existing structure and friction (own observations)
- Homepage is a Divi slider with two H1s (matches the crawler finding) and an in-page enquiry form with a captcha-style sum ("9 + 4 = ").
- Services are three broad tiles (Installation, Testing & Inspection, Maintenance) rather than the specific services people search for (EICR, rewiring, EV, fuse box). Those pages exist but the homepage does not sell them.
- No cost guidance on the homepage even though four cost guides exist.
- Trust claims are present but low-contrast text rather than a strong early block; reviews sit far down the page.
- Footer links only 6 core pages; area and service pages are not in the footer.
- Gallery images are 1080 px square WebP with no captions or locations.
- Third-party audit data (OpenSEO, 10 Dec 2026, estimates not analytics): ~11 organic visits/month, 139 ranking keywords, homepage ~1,043 ms response, 46 images / 16 missing alt, 2 H1s, generic meta description. These numbers are deliberately **not** shown on the customer-facing page.

## 2. Design references

### Access limitations (important)
Dribbble answered direct requests with a bot challenge (HTTP 202, no content), so **no shot could be opened and visually inspected**. What was collected is the public search index: titles, tags and URLs returned by web search. The observations below are therefore limited to what the listings say about each shot (title, tags, engagement notes). They are **not** claims about the visual detail of any shot, and no shot was copied or used as an asset.

### Candidate references (listing-level only)
1. Electrician tag: https://dribbble.com/tags/electrician (947 listings per the index; includes an "Electrician landing page" and an "Electrician Website Design Services" shot tagged local search, free estimates)
2. Electrician Website tag: https://dribbble.com/tags/electrician-website
3. Electrical Contractor tag: https://dribbble.com/tags/electrical_contractor
4. AWEI Electrical Contractor Website (BinaryMetrix): https://dribbble.com/shots/24169962-AWEI-ELETRICAL-CONTRACTOR-WEBSITE (commercial, industrial, institutional, residential split)
5. Electrical Services HTML Landing Page Template: https://dribbble.com/shots/19184494-Electrical-Services-HTML-Landing-Page-Template
6. Contractor Website tag (24 designs incl. Nuukang Construction Landing Page, Volt Contractor): https://dribbble.com/tags/contractor-website
7. Contractor Landing Page tag: https://dribbble.com/tags/contractor-landing-page
8. Home Services Landing Page (Waseem Bashir): https://dribbble.com/shots/23825493-Home-Services-Landing-Page
9. Home services landing page (Oleksandra Kustarnykova): https://dribbble.com/shots/21720831-Home-services-landing-page
10. Home Service Website tag: https://dribbble.com/tags/home-service-website
11. Industrial Website tag: https://dribbble.com/tags/industrial-website
12. Engineering Website tag: https://dribbble.com/tags/engineering-website

Listing-level takeaways (from titles and tags only): the category clusters around (a) a hero with a single service promise plus a free-estimate action, (b) service tiles for scanning, (c) a commercial/residential split for electrical contractors, (d) dark "industrial" treatments for the heavier trades. The brief's own list of desired traits (editorial type, asymmetric layout, trust blocks, restrained palette) supplied the rest of the direction.

## 3. Selected visual direction: "Switchboard"

Industrial and editorial, built from the client's own red/black/white and its real photography (consumer units, testers, wiring).

- **Palette**: warm off-white page (`#f6f5f2`), charcoal-black `#111315` for heavy sections, brand red `#d60004` for fills (5.6:1 with white text) and `#ff0004` only on dark/decorative. One accent, used for primary actions, active states, key icons.
- **Type**: Barlow Condensed 700 for headlines (compressed, signage-like, reads "trade" without being playful), Barlow 500-700 for UI labels and buttons, Inter (variable) for reading text. Option B from the brief, with Inter for body. Self-hosted WOFF2, 5 files, ~140 KB. Chosen because the condensed face gives large headlines without filling the screen with width, which keeps the hero at 80 px desktop / 40 px mobile.
- **Shape**: 2-4 px radii, square buttons, hairline rules. No glass, no blobs, no gradients except a dark scrim behind image captions.
- **Layout ideas used**: asymmetric split hero with an offset dark block and inset instrument photo; a heavy-ruled 4x2 service finder (index-card feel); a mixed service grid (one wide feature card, solid red EV card, image cards); numbered "why" list beside a sticky intro; a mosaic of project photos; a circuit-style stepper for "how it works".
- **Motion**: opacity/transform only; hero entrance, scroll reveal, underline sweeps, image scale on hover, step transitions. All disabled under `prefers-reduced-motion`.

## 4. Conversion opportunities addressed

| Opportunity | Where |
|---|---|
| One H1 and one hero promise | Hero |
| Phone and quote always reachable | Utility bar, header, hero, mobile bottom bar, final CTA |
| Trust before scrolling | Hero proof list, review quote, trust strip |
| Service differentiation | Finder (8 intents) + service grid |
| Pricing objection | Cost estimator (no personal details needed) |
| Local relevance | Leyton base, area chips, postcode checker |
| Landlord segment | Dedicated section with GOV.UK-linked requirement |
| Reduce form friction | 6-step wizard with prefilled service/postcode/estimate |
| Content to commercial path | Advice cards link to estimator and service pages |

## 5. Changes to the suggested section order
Section order follows the brief. One deliberate choice: the estimator sits on a dark band between the service grid and the "why" section so the page alternates light/dark and the interactive tool is the visual midpoint.

## 6. Research limitations
- Dribbble could not be inspected visually (see section 2).
- Google review text was taken from the homepage Trustindex widget; the original Google listing was not opened, and no aggregate rating is shown anywhere.
- Fuse box pricing is not published on the live site; the estimator uses labelled prototype values.
- Service area postcode districts are inferred from area names, not supplied by the client.
- Lighthouse and interaction results are laboratory data on localhost (see `testing-report.md`).
