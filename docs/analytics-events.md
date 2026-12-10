# Analytics architecture

No tracking script is installed and no account ID is configured. `assets/js/analytics.js` exposes `track(event, params)` which pushes a structured object onto `window.dataLayer` (ready for a future GTM container) and also fires a `gfl:track` DOM event. Declarative click tracking uses `data-track`, `data-location`, `data-service`, `data-article` attributes on elements.

Every payload automatically includes `device_category` (mobile/tablet/desktop) and `demo: true`. **Remove `demo` handling when going live** (see `production-integration.md`).

## Privacy guard
`clean()` drops any parameter whose key matches `name|email|phone|tel|postcode|address|message|description|text|note` (except an explicit allow-list: `area_name`, `step_name`, etc.). Free text, contact details and postcodes are never put into events. The postcode checker reports only `covered: true/false` and the matched area name.

## Events

| Event | Trigger | Parameters |
|---|---|---|
| `click_to_call` | any `tel:` link with `data-track` (utility bar, header, hero, finder emergency tile, mobile bar, mobile menu, final CTA, footer, FAQ, wizard emergency notice, postcode result) | `cta_location`, `service_category` (finder) |
| `quote_started` | wizard opened (once per session of the dialog) | `cta_location`, `service_category` |
| `quote_step_completed` | Continue passes validation | `wizard_step`, `step_name`, `service_category`, `customer_category` |
| `quote_demo_completed` | demo enquiry prepared | `service_category`, `customer_category`, `urgency` |
| `generate_lead` | **production submission success only** (fired in `submitEnquiry()` when `demo` is false and an endpoint is set) | `service_category`, `customer_category` |
| `calculator_started` | first service chosen in the estimator (or estimator opened via a deep link) | `service_category` |
| `calculator_completed` | result displayed | `service_category`, `property_category`, `estimate_shown` |
| `calculator_quote_clicked` | "Request a personalised quotation" | `service_category`, `property_category` |
| `postcode_checked` | valid postcode submitted | `covered`, `area_name` |
| `service_selected` | service chosen in finder, estimator or wizard | `service_category`, `cta_location` |
| `review_source_clicked` | links to the reviews page | `cta_location` |
| `article_clicked` | advice card link | `article` (slug) |

## Demo inspector
Add `?demo=1` to the URL to show a small panel listing the last 40 events as JSON, useful for showing the owner what would be measured.

## GA4 / GTM wiring (later)
1. Add the GTM snippet (client's container ID) to `index.html` in production only.
2. Create GA4 event tags triggered by custom events with the names above; map the parameters as custom dimensions.
3. Mark `generate_lead` (and optionally `click_to_call`) as key events.
4. Add consent handling before loading GTM if cookies/identifiers are used (UK PECR/GDPR). The current code stores nothing beyond `sessionStorage` for the in-progress form.
