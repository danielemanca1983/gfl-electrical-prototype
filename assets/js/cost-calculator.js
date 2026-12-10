import { CONFIG } from './config.js';
import { track } from './analytics.js';
import { openQuote } from './quote-wizard.js';

/* Interactive cost estimator. Pure functions (estimate) are separate from rendering so they can be tested. */

const SERVICES = [
  { id: 'eicr', label: 'EICR testing', sub: 'Electrical safety report', icon: 'i-clip' },
  { id: 'rewire', label: 'House rewiring', sub: 'Full or partial', icon: 'i-home' },
  { id: 'fusebox', label: 'Fuse box replacement', sub: 'New consumer unit', icon: 'i-fuse' },
  { id: 'ev', label: 'EV charger installation', sub: 'Home charging point', icon: 'i-ev' }
];
const PROPERTIES = [
  ['studio', 'Studio or one-bedroom'], ['two', 'Two-bedroom'], ['three', 'Three-bedroom'],
  ['four', 'Four-bedroom'], ['five', 'Five-bedroom or larger'], ['commercial', 'Commercial property'], ['unsure', "I'm not sure"]
];
/** Service-specific questions (step 3). */
const QUESTIONS = {
  eicr: [
    { key: 'circuits', legend: 'Roughly how many circuits does the property have?', opts: [['small', 'Up to 6'], ['mid', '7 to 12'], ['large', '13 or more'], ['unsure', "I'm not sure"]] },
    { key: 'purpose', legend: 'What is the report for?', opts: [['landlord', 'Landlord safety check'], ['sale', 'Buying or selling'], ['routine', 'Routine check'], ['unsure', "I'm not sure"]] }
  ],
  rewire: [
    { key: 'scope', legend: 'Full or partial rewire?', opts: [['full', 'Full rewire'], ['partial', 'Partial rewire'], ['unsure', "I'm not sure"]] },
    { key: 'occupancy', legend: 'Will the property be occupied during the work?', opts: [['vacant', 'Vacant'], ['occupied', 'Occupied'], ['unsure', "I'm not sure"]] }
  ],
  fusebox: [
    { key: 'unit', legend: 'What type of fuse box do you have now?', opts: [['rewirable', 'Old rewirable fuses'], ['older', 'Older consumer unit'], ['modern', 'Modern consumer unit'], ['unsure', "I'm not sure"]] },
    { key: 'circuits', legend: 'Roughly how many circuits?', opts: [['small', 'Up to 10'], ['large', '11 or more'], ['unsure', "I'm not sure"]] }
  ],
  ev: [
    { key: 'install', legend: 'Is this a new installation?', opts: [['new', 'New installation, charger included'], ['existing', 'I already own a charger'], ['unsure', "I'm not sure"]] },
    { key: 'distance', legend: 'Approximate cable run from consumer unit to charger', opts: [['short', 'Under 5 metres'], ['medium', '5 to 15 metres'], ['long', 'Over 15 metres'], ['unsure', "I'm not sure"]] },
    { key: 'spec', legend: 'Preferred charger type', opts: [['untethered', '7kW untethered (smart)'], ['tethered', '7kW tethered'], ['fast', '22kW (three-phase)'], ['unsure', "I'm not sure"]] }
  ]
};
const FACTORS = {
  eicr: ['Number of circuits and size of the property', 'Access to the consumer unit and all circuits', 'Remedial work, if the report finds faults, is quoted separately'],
  rewire: ['Property size, layout and access (floors, ceilings, solid walls)', 'Making good and redecorating are usually extra', 'Occupied properties can take longer', 'A new consumer unit is normally part of a full rewire'],
  fusebox: ['Condition and layout of the existing wiring', 'Number of circuits and any RCD or surge protection required', 'Any upgrades needed to earthing and bonding'],
  ev: ['Cable distance and route from the consumer unit', 'Whether the consumer unit or supply needs upgrading', 'Charger make and model, and smart features', 'DNO notification and any grant eligibility']
};

const round = (n) => (n >= 1000 ? Math.round(n / 50) * 50 : Math.round(n / 10) * 10);
const gbp = (n) => `£${n.toLocaleString('en-GB')}`;
const clone = (r) => [r[0], r[1]];
const add = (r, a) => [r[0] + a[0], r[1] + a[1]];

/** Returns { range:[lo,hi]|null, reason, source, prototype } for a set of answers. */
export function estimate(a) {
  const P = CONFIG.pricing[a.service];
  if (!P || !P.approved) return { range: null, reason: 'unapproved' };
  if (a.property === 'commercial') return { range: null, reason: 'commercial' };
  const size = a.property === 'unsure' ? 'three' : a.property; // "not sure" uses the 3-bed middle case
  const x = a.answers || {};
  let r = null;

  if (a.service === 'eicr') {
    r = clone(P.bySize[size]);
    if (x.circuits === 'large') r = add(r, [0, 60]);
    if (x.circuits === 'small' && size === 'studio') r = add(r, [0, -20]);
  }
  if (a.service === 'rewire') {
    r = clone(P.full[size]);
    if (x.scope === 'partial') r = [r[0] * P.partialFactor[0], r[1] * P.partialFactor[1]];
    if (x.occupancy === 'occupied') r = [r[0] * (1 + P.occupiedUplift[0]), r[1] * (1 + P.occupiedUplift[1])];
  }
  if (a.service === 'fusebox') {
    r = clone(P.base);
    if (x.circuits === 'large') r = add(r, [P.extraPerCircuit[0] * 3, P.extraPerCircuit[1] * 3]);
    if (x.unit === 'rewirable') r = add(r, [0, 150]);
  }
  if (a.service === 'ev') {
    r = clone(x.install === 'existing' ? P.existingCharger : P.newInstall);
    r = add(r, P.cableDistance[x.distance || 'unsure']);
    if (x.spec === 'fast') return { range: null, reason: 'fast' };
  }
  return { range: [round(r[0]), round(r[1])], source: P.source, prototype: !!P.prototype };
}

/* ---------------- UI ---------------- */
const root = () => document.getElementById('estimator-root');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
let S = { step: 1, service: null, property: null, answers: {} };
let started = false;

const labelOf = (list, v) => (list.find(([k]) => k === v) || [])[1] || '';
const serviceLabel = () => SERVICES.find((s) => s.id === S.service)?.label || '';

function radios(name, opts, value, icons) {
  return opts.map(([v, l, i]) => `<label class="choice"><input type="radio" name="${name}" value="${v}"${v === value ? ' checked' : ''}><span class="choice__box">${icons ? `<svg class="icon icon--lg" aria-hidden="true"><use href="#${i}"/></svg>` : ''}<span>${esc(l)}</span></span></label>`).join('');
}

function top() {
  return `<div class="est__top"><span>Step ${Math.min(S.step, 4)} of 4</span><span class="est__dots" aria-hidden="true">${[1, 2, 3, 4].map((n) => `<i class="${n <= S.step ? 'is-on' : ''}"></i>`).join('')}</span></div>`;
}

function render(focus = false) {
  const el = root();
  let html = '';
  if (S.step === 1) {
    html = `<h3 id="est-h" tabindex="-1">What do you need a price for?</h3>
      <fieldset class="fieldset-q"><legend class="sr-only">Service</legend><div class="choices">${radios('est-service', SERVICES.map((s) => [s.id, s.label, s.icon]), S.service, true)}</div></fieldset>
      <p class="field__error" id="est-err" role="alert" style="color:#ffb3ae" hidden></p>
      <div class="est__cta" style="margin-top:1.5rem"><button class="btn btn--primary" type="button" data-est="next">Continue<svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></button></div>`;
  } else if (S.step === 2) {
    html = `<h3 id="est-h" tabindex="-1">What kind of property is it?</h3>
      <fieldset class="fieldset-q"><legend class="sr-only">Property size</legend><div class="choices">${radios('est-property', PROPERTIES, S.property)}</div></fieldset>
      <p class="field__error" id="est-err" role="alert" style="color:#ffb3ae" hidden></p>
      <div class="est__cta" style="margin-top:1.5rem"><button class="btn btn--primary" type="button" data-est="next">Continue<svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></button></div>
      <button class="est__back" type="button" data-est="back">Back</button>`;
  } else if (S.step === 3) {
    html = `<h3 id="est-h" tabindex="-1">A few details about the ${esc(serviceLabel().toLowerCase())}</h3>
      ${QUESTIONS[S.service].map((q) => `<fieldset class="fieldset-q"><legend>${esc(q.legend)}</legend><div class="choices">${radios('q-' + q.key, q.opts, S.answers[q.key])}</div></fieldset>`).join('')}
      <p class="field__hint" style="color:#b7bbc0;margin-top:1rem">No technical knowledge needed. Choose "I'm not sure" if you do not know.</p>
      <div class="est__cta" style="margin-top:1.5rem"><button class="btn btn--primary" type="button" data-est="next">Show my estimate<svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></button></div>
      <button class="est__back" type="button" data-est="back">Back</button>`;
  } else {
    html = resultHtml();
  }
  el.innerHTML = `${top()}<div class="est__step">${html}</div>`;
  if (focus) el.querySelector('#est-h')?.focus();
}

function resultHtml() {
  const r = estimate({ service: S.service, property: S.property, answers: S.answers });
  const propLabel = labelOf(PROPERTIES, S.property);
  const details = QUESTIONS[S.service].map((q) => labelOf(q.opts, S.answers[q.key])).filter(Boolean);
  let headline, body = '';
  if (r.range) {
    headline = `<p class="est__result-range" aria-label="Indicative range ${gbp(r.range[0])} to ${gbp(r.range[1])}">${gbp(r.range[0])} – ${gbp(r.range[1])}<small>indicative</small></p>`;
    if (r.prototype) body += '<span class="est__proto">Prototype values, pending approved pricing</span>';
  } else {
    const msg = r.reason === 'commercial' ? 'Commercial work is priced individually' : r.reason === 'fast' ? '22kW installs are priced individually, as they usually need a three-phase supply' : 'Price on request';
    headline = `<p class="est__result-range" style="font-size:clamp(1.75rem,1.4rem + 1.4vw,2.5rem)">${msg}</p>`;
  }
  return `<h3 id="est-h" tabindex="-1">Your indicative estimate</h3>
    ${body}${headline}
    <div class="est__result-meta"><span>${esc(serviceLabel())}</span><span>${esc(propLabel)}</span>${details.map((d) => `<span>${esc(d)}</span>`).join('')}</div>
    <div class="est__factors"><h4>What can change the final price</h4><ul>${FACTORS[S.service].map((f) => `<li>${esc(f)}</li>`).join('')}</ul></div>
    <p class="est__disclaimer">${esc(CONFIG.disclaimer)}${r.source ? ` <br>Basis: ${esc(r.source)}.` : ''}</p>
    <div class="est__cta"><button class="btn btn--primary" type="button" data-est="quote">Request a personalised quotation<svg class="icon" aria-hidden="true"><use href="#i-arrow"/></svg></button><button class="est__back" style="margin:0" type="button" data-est="restart">Start again</button></div>`;
}

function summary() {
  const r = estimate({ service: S.service, property: S.property, answers: S.answers });
  const range = r.range ? `${gbp(r.range[0])} to ${gbp(r.range[1])}` : 'no price shown';
  const bits = [serviceLabel(), labelOf(PROPERTIES, S.property), ...QUESTIONS[S.service].map((q) => labelOf(q.opts, S.answers[q.key])).filter(Boolean)];
  return { summary: `${bits.join(', ')}. Indicative range: ${range}.`, range: r.range ? [r.range[0], r.range[1]] : null };
}

function showErr(msg) { const e = root().querySelector('#est-err'); if (e) { e.textContent = msg; e.hidden = false; } }

function advance() {
  const el = root();
  if (S.step === 1) {
    const v = el.querySelector('input[name=est-service]:checked')?.value;
    if (!v) return showErr('Please choose a service to continue.');
    if (v !== S.service) S.answers = {}; S.service = v;
    track('service_selected', { service_category: v, cta_location: 'estimator' });
    if (!started) { started = true; track('calculator_started', { service_category: v }); }
    S.step = 2; return render(true);
  }
  if (S.step === 2) {
    const v = el.querySelector('input[name=est-property]:checked')?.value;
    if (!v) return showErr('Please choose a property type to continue.');
    S.property = v; S.step = 3; return render(true);
  }
  if (S.step === 3) {
    S.answers = {};
    QUESTIONS[S.service].forEach((q) => { S.answers[q.key] = el.querySelector(`input[name=q-${q.key}]:checked`)?.value || 'unsure'; });
    S.step = 4; render(true);
    track('calculator_completed', { service_category: S.service, property_category: S.property, estimate_shown: !!estimate({ service: S.service, property: S.property, answers: S.answers }).range });
  }
}

/** Public: jump into the estimator with a service preselected (used by landlord + article links). */
export function startEstimator(serviceId) {
  S = { step: serviceId ? 2 : 1, service: serviceId || null, property: null, answers: {} };
  if (serviceId && !started) { started = true; track('calculator_started', { service_category: serviceId }); }
  render(false);
  root().closest('section')?.scrollIntoView({ behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'start' });
  setTimeout(() => root().querySelector('#est-h')?.focus({ preventScroll: true }), 450);
}

export function initCalculator() {
  const el = root();
  if (!el) return;
  render(false);
  el.addEventListener('click', (e) => {
    const b = e.target.closest('[data-est]');
    if (!b) return;
    const act = b.dataset.est;
    if (act === 'next') advance();
    if (act === 'back') { S.step = Math.max(1, S.step - 1); render(true); }
    if (act === 'restart') { S = { step: 1, service: null, property: null, answers: {} }; started = false; render(true); }
    if (act === 'quote') {
      const s = summary();
      track('calculator_quote_clicked', { service_category: S.service, property_category: S.property });
      openQuote({ service: S.service, estimator: s, location: 'estimator' });
    }
  });
  el.addEventListener('change', () => { const e = el.querySelector('#est-err'); if (e) e.hidden = true; });
}
