/**
 * Event tracking layer. Pushes structured, NON-personal events to window.dataLayer so a future
 * GTM / GA4 container can pick them up. No tracking scripts are loaded here and no IDs are configured.
 * Safety net: any parameter whose key looks personal is dropped before the push.
 */
const BLOCKED_KEY = /(name|email|phone|tel|postcode|post_code|address|message|description|text|note)/i;
const ALLOWED_OVERRIDES = new Set(['service_category', 'cta_location', 'customer_category', 'wizard_step', 'device_category', 'area_name', 'covered', 'article', 'step_name', 'property_category', 'urgency', 'source', 'estimate_shown']);
const log = [];

function deviceCategory() {
  if (window.matchMedia('(max-width: 599px)').matches) return 'mobile';
  if (window.matchMedia('(max-width: 1023px)').matches) return 'tablet';
  return 'desktop';
}

function clean(params) {
  const out = {};
  for (const [k, v] of Object.entries(params)) {
    if (v === undefined || v === null || v === '') continue;
    if (BLOCKED_KEY.test(k) && !ALLOWED_OVERRIDES.has(k)) continue;
    out[k] = typeof v === 'string' ? v.slice(0, 60) : v;
  }
  return out;
}

export function track(event, params = {}) {
  const payload = { event, ...clean(params), device_category: deviceCategory(), demo: true };
  (window.dataLayer = window.dataLayer || []).push(payload);
  log.push(payload);
  if (log.length > 40) log.shift();
  document.dispatchEvent(new CustomEvent('gfl:track', { detail: payload }));
  return payload;
}

export const getEventLog = () => log.slice();

/** Declarative click tracking: <a data-track="click_to_call" data-location="hero"> */
export function initAnalytics() {
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-track]');
    if (!el) return;
    const ev = el.dataset.track;
    track(ev, { cta_location: el.dataset.location, service_category: el.dataset.service, article: el.dataset.article });
  });

  // Demo inspector: add ?demo=1 to the URL during a presentation to show events live.
  if (new URLSearchParams(location.search).get('demo') === '1') {
    const d = document.createElement('details');
    d.className = 'demo-panel';
    d.innerHTML = '<summary>Demo: analytics events (dataLayer)</summary><pre aria-live="off"></pre>';
    const pre = d.querySelector('pre');
    document.body.append(d);
    document.addEventListener('gfl:track', () => { pre.textContent = log.slice().reverse().map((p) => JSON.stringify(p)).join('\n'); });
  }
}
