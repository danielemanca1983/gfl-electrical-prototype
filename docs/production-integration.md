# Production integration

## 1. Removing prototype restrictions (before an authorised launch)
- [ ] Delete `<meta name="robots" content="noindex, nofollow">` from `index.html`.
- [ ] Delete `robots.txt` (or replace it with the live site's file). Keep the existing sitemap.
- [ ] Set `CONFIG.prototype.demo = false` in `assets/js/config.js` and point `submitEndpoint` at the secure backend (section 3). Until then the wizard never transmits anything.
- [ ] Remove the "Prototype privacy notice" paragraph in the footer; link a real privacy policy (the live site currently 404s on `/privacy-policy/`). Remove the "Prototype values" tag in the estimator once pricing is approved.
- [ ] Remove `demo: true` from the `analytics.js` payload and the `?demo=1` inspector if not wanted.
- [ ] Replace placeholder/unverified data: postcode districts, fuse box prices, project captions.
- [ ] Check canonical, Open Graph image (supply a 1200x630) and JSON-LD against the live business details.
- [ ] Re-run Lighthouse on the hosted build and add real-user INP monitoring.
- **Re-link to production URLs**: the prototype has no links to gflelectrical.com. Service cards, menu, footer, area chips and advice cards currently open the wizard/estimator or scroll in-page; replace them with the existing URLs (e.g. /eicr-testing/, /areas/leyton/, /eicr-cost-uk/). The canonical tag, `og:url` and JSON-LD `url` fields were also removed and must be added back. If the homepage template replaces the current one, keep `/`, and make no changes to service, area, guide, reviews, gallery or accreditations URLs.
- Prefer password-protected hosting for the sales demo (see `seo-strategy.md`).

## 2. Static hosting
No build step. Upload the folder (`index.html`, `assets/`, `robots.txt` if wanted) to any static host: Netlify, Cloudflare Pages, GitHub Pages, S3, or nginx/Apache.
- Serve over **HTTPS**; JavaScript is loaded as ES modules, so opening `index.html` from `file://` will not run the interactive features. Use a local server (see README).
- Enable gzip/brotli; send long-lived `Cache-Control: immutable` for `/assets/**` (filenames should then be versioned) and short caching for `index.html`.
- Fonts are same-origin WOFF2; no CORS configuration needed.

## 3. Submitting enquiries: backend and n8n
The front end builds an enquiry object (`buildEnquiry()`) and calls `submitEnquiry()` in `quote-wizard.js`. In production:

1. Put a small **backend endpoint** (serverless function, PHP/WordPress REST route, etc.) at `CONFIG.prototype.submitEndpoint`. It must: validate and sanitise fields, apply rate limiting and bot protection (Turnstile/hCaptcha or honeypot), and return JSON `{ok:true}`.
2. The backend, not the browser, calls the **n8n webhook** with a server-held secret. **Never put webhook URLs with secrets, API keys or credentials in front-end JavaScript.**
3. Contact details: the on-screen demo object deliberately omits them. Add `name`, `email`, `phone` to the POST body in production, over HTTPS only, and extend `buildEnquiry()` accordingly.
4. Add the privacy notice link and, if you will send marketing, a **separate, unticked** consent field. Do not bundle it with the quote request.
5. Fire `generate_lead` only after the backend confirms success (already wired in `submitEnquiry()` when `demo` is false).

Suggested n8n workflow:
1. Webhook (from backend) → validate schema.
2. Categorise (service, urgency, customer type, postcode district → area).
3. Notify the electrician (email/SMS/WhatsApp) with structured job details; flag `emergency_now`.
4. Send the customer an acknowledgement.
5. Append to CRM or Google Sheet with `status: new_enquiry`.
6. Create a follow-up reminder (e.g. 24 h if still `new_enquiry`).
7. Update status when a quotation is issued (`quoted`), then record outcome (`won`/`lost`) for conversion reporting.

Sample payload shape:
```json
{
  "source": "website",
  "service": "EICR testing",
  "serviceId": "eicr",
  "customerType": "landlord",
  "propertyType": "residential",
  "propertySubtype": "flat",
  "bedrooms": "2",
  "postcode": "E10",
  "urgency": "within_7_days",
  "preferredAvailability": null,
  "photosAttached": 0,
  "estimate": { "summary": "…", "range": [150, 250], "indicativeOnly": true },
  "contact": { "preferredMethod": "email" },
  "status": "new_enquiry",
  "demo": true
}
```
Photos: the demo only previews them locally. Production needs a secure upload (signed URL to private storage), size/type validation and a retention policy.

## 4. WordPress theme integration (later)
The site is already componentised so it can move into a theme without a rewrite (the `wordpress-block-theme` approach, or a classic theme):
- `index.html` → `front-page.php` (or `templates/front-page.html` + patterns). Sections map 1:1 to template parts / block patterns (`hero`, `trust`, `finder`, `services`, `estimator`, `why`, `work`, `areas`, `landlords`, `reviews`, `how`, `advice`, `faq`, `final-cta`, `footer`).
- CSS: keep `tokens.css` as the design source; map the tokens to `theme.json` (colours, font families, spacing, radii) so the editor matches. Enqueue the six stylesheets (or concatenate to one in production).
- JS: enqueue `assets/js/main.js` with `type="module"` (`script_loader_tag` filter or WP 6.5+ Script Modules API). Output `CONFIG` from PHP (`wp_localize_script` / inline module) so phone, hours, services, areas and pricing come from Customizer/ACF options.
- Dynamic content: reviews (ACF repeater or CPT; keep text verbatim with a source link), projects (CPT with image, service, location only when approved), advice cards (latest posts in a category, or the four cost guides pinned).
- Replace hard-coded `https://gflelectrical.com/...` URLs with `home_url()` / `get_permalink()`.
- Keep the form logic on the front end and post to a WordPress REST route (nonce + rate limiting) that forwards to n8n.
- SEO plugin interplay: output the JSON-LD from the theme **or** the plugin, not both.

## 5. Open items for the client
Approved fuse box price range; list of postcode districts actually served; confirmation of the "30-60 minutes" response claim for use as copy; permission and captions for each project photo; an EV charger photo; privacy policy page; social profile URLs; agreement on whether to display the Google rating/review count (needs a verified source).
