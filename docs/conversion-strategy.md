# Conversion strategy

What the prototype demonstrates, and what it does **not** promise. No ranking or enquiry-volume guarantees are made: results can only be measured after an authorised production launch.

## Outcome A: organic visibility (mechanisms)
- One H1 ("Your trusted local electricians in East London"), logical H2/H3 hierarchy, semantic landmarks.
- Local terms used naturally in headings and copy: East London, Leyton (base), Walthamstow, Hackney and the other eight areas via area chips and footer links.
- Internal links to every existing money page (service pages, area pages, cost guides, reviews, accreditations, gallery) using descriptive anchors. Advice cards cross-link to the estimator and the matching service.
- Speed: ~400 KB transfer, no render-blocking third-party code (see `testing-report.md`).
- Useful resources: the four cost guides that already rank are promoted with a path into the commercial pages.

## Outcome B: enquiry conversion
| Friction on the current site | Prototype response |
|---|---|
| Two competing H1 slides, no single promise | One headline, one primary action, one phone action |
| Phone only in header text | `tel:` in utility bar, header, hero, finder, mobile bar, final CTA, footer |
| Services shown as 3 generic tiles | 8-intent finder + 6 service blocks, each deep-linked |
| Price is the main objection and is hidden | Estimator gives a range with no contact details required |
| Captcha-style maths form on the page | 6-step wizard, prefilled from the finder / estimator / postcode check |
| Emergency visitors would have to fill a form | Emergency tile and wizard banner put the phone number first |
| Trust signals low on the page | Hero proof list, hero review quote, trust strip, reviews, NICEIC explanation link |
| Mobile has a small floating call button | Fixed bar with Call Now + Get a Quote, 52 px targets, safe-area aware |

### Wizard design choices
- Ask the cheap questions first (service, who you are), contact details last.
- Presets skip answered steps (e.g. the landlord section pre-selects EICR + landlord).
- Validation is plain English and linked from an error summary; answers persist per session and survive "Edit".
- Privacy notice sits at the contact step; no marketing consent is bundled.

### Estimator design choices
- Four services with published ranges only. Ranges are rounded and labelled "indicative".
- Commercial and 22 kW chargers return "priced individually" instead of an invented number.
- The disclaimer is shown in the result and carried into the wizard summary as "(indicative only)".
- Fuse box ranges are **prototype values** (the live site only says "~£500+") and the UI shows a "Prototype values, pending approved pricing" tag. Set `pricing.fusebox.approved = false` in `config.js` to hide the figure.

## Outcome C: enquiry management
The wizard produces a structured object (`buildEnquiry()` in `quote-wizard.js`): service, customer type, property type/size, postcode district only, urgency code, availability, photo count, optional estimate, status `new_enquiry`. Contact details are intentionally **not** in the object shown on screen. This is what an n8n workflow would receive (see `production-integration.md`) to categorise, notify the electrician, acknowledge the customer, log to a CRM/sheet and schedule follow-ups.

## Segment routing
- **Homeowners**: hero, finder, estimator, advice.
- **Landlords/agents**: finder EICR tile, landlord section (with GOV.UK reference), EICR estimator deep link, landlord cost guide.
- **Commercial**: finder tile, commercial service block, wizard premises question.

## What to measure after launch
`click_to_call`, `quote_started` → `quote_step_completed` drop-off by `step_name`, `calculator_completed` → `calculator_quote_clicked` rate, `generate_lead` by `cta_location`, organic landing pages and rankings for the seven tracked keywords (Search Console), separate from paid traffic.
