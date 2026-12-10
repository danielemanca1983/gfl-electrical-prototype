import { CONFIG } from './config.js';
import { track } from './analytics.js';

/* ------------------------------------------------------------------ *
 * Smart quotation wizard. Demonstration mode: nothing is transmitted.
 * ------------------------------------------------------------------ */

const STEPS = [
  { id: 'service', title: 'What electrical service do you need?' },
  { id: 'customer', title: 'Which best describes you?' },
  { id: 'property', title: 'Tell us about the property' },
  { id: 'requirements', title: 'Tell us about the work' },
  { id: 'contact', title: 'How can we reach you?' },
  { id: 'review', title: 'Check your enquiry' }
];

const CUSTOMERS = [
  ['homeowner', 'Homeowner'], ['landlord', 'Landlord'], ['letting_agent', 'Letting agent'],
  ['property_manager', 'Property manager'], ['business', 'Business'], ['other', 'Other']
];
const PROPERTY_TYPES = [['house', 'House'], ['flat', 'Flat or apartment'], ['bungalow', 'Bungalow'], ['hmo', 'HMO (house in multiple occupation)'], ['commercial', 'Commercial premises'], ['other', 'Other']];
const BEDROOMS = [['1', 'Studio or 1 bedroom'], ['2', '2 bedrooms'], ['3', '3 bedrooms'], ['4', '4 bedrooms'], ['5plus', '5 or more bedrooms'], ['unsure', 'Not sure']];
const URGENCY = [['emergency_now', 'Emergency, as soon as possible'], ['within_48h', 'Within 48 hours'], ['within_7_days', 'Within 7 days'], ['within_30_days', 'Within a month'], ['flexible', 'Flexible, no rush']];
const AVAILABILITY = [['', 'No preference'], ['weekday_morning', 'Weekday mornings'], ['weekday_afternoon', 'Weekday afternoons'], ['evening', 'Evenings'], ['weekend', 'Weekends']];
const CONTACT_METHODS = [['phone', 'Phone call'], ['email', 'Email'], ['text', 'Text message']];

/** Service-specific follow-up question shown in step 4. */
const EXTRA = {
  eicr: { key: 'eicrReason', label: 'What is the report for?', options: [['landlord_5yr', 'Landlord safety (5-year check)'], ['new_tenancy', 'New tenancy'], ['sale_purchase', 'Buying or selling'], ['peace_of_mind', 'Peace of mind'], ['unsure', 'Not sure']] },
  rewire: { key: 'rewireScope', label: 'Full or partial rewire?', options: [['full', 'Full rewire'], ['partial', 'Partial rewire'], ['unsure', 'Not sure']] },
  fusebox: { key: 'unitType', label: 'What do you have now?', options: [['rewirable', 'Old fuses (rewirable)'], ['older_unit', 'Older consumer unit'], ['modern_unit', 'Modern consumer unit'], ['unsure', 'Not sure']] },
  ev: { key: 'evSetup', label: 'Where will the charger go?', options: [['driveway', 'Driveway or garage'], ['communal', 'Communal or shared parking'], ['commercial', 'Business premises'], ['unsure', 'Not sure']] },
  commercial: { key: 'premises', label: 'What type of premises?', options: [['shop', 'Shop or retail'], ['office', 'Office'], ['industrial', 'Industrial or warehouse'], ['hospitality', 'Restaurant or hospitality'], ['other', 'Other']] },
  lighting: { key: 'lightingScope', label: 'What do you need?', options: [['lights', 'New or replacement lights'], ['sockets', 'Extra sockets'], ['both', 'Both'], ['unsure', 'Not sure']] }
};

const dlg = () => document.getElementById('quote-dialog');
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const label = (list, v) => (list.find(([k]) => k === v) || [])[1] || '';
const serviceById = (id) => CONFIG.services.find((s) => s.id === id);

const blank = () => ({ step: 0, done: false, data: { extra: {} }, estimator: null });
let state = blank();
let photos = []; // { name, url } — kept in memory only, never stored or sent.
let opener = null;
let started = false;

/* ---------------- persistence (sessionStorage; photos excluded) ---------------- */
const save = () => { try { sessionStorage.setItem(CONFIG.prototype.storageKey, JSON.stringify(state)); } catch { /* storage unavailable */ } };
const load = () => { try { return JSON.parse(sessionStorage.getItem(CONFIG.prototype.storageKey)); } catch { return null; } };
const clearSaved = () => { try { sessionStorage.removeItem(CONFIG.prototype.storageKey); } catch { /* noop */ } };

/* ---------------- validation ---------------- */
const POSTCODE = /^[A-Z]{1,2}\d[A-Z\d]?\s*\d[A-Z]{2}$/i;
const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;
const PHONE = /^(?:\+44|0044|0)\d{9,10}$/;
const validators = {
  service: (d) => (d.service ? [] : [['svc-group', 'Choose the service you need.']]),
  customer: (d) => (d.customer ? [] : [['cust-group', 'Choose the option that describes you.']]),
  property: (d) => {
    const e = [];
    if (!d.propertyType) e.push(['f-ptype', 'Select a property type.']);
    if (needsBedrooms(d) && !d.bedrooms) e.push(['f-beds', 'Select the number of bedrooms, or "Not sure".']);
    if (!d.postcode) e.push(['f-postcode', 'Enter the property postcode.']);
    else if (!POSTCODE.test(d.postcode.trim())) e.push(['f-postcode', 'Enter a full UK postcode, for example E10 5DF.']);
    return e;
  },
  requirements: (d) => {
    const e = [];
    if (!d.description || d.description.trim().length < 10) e.push(['f-desc', 'Describe the work in at least a few words (10 characters or more).']);
    if (!d.urgency) e.push(['urg-group', 'Choose how soon you need the work.']);
    return e;
  },
  contact: (d) => {
    const e = [];
    if (!d.name || d.name.trim().length < 2) e.push(['f-name', 'Enter your full name.']);
    if (!d.email || !EMAIL.test(d.email.trim())) e.push(['f-email', 'Enter a valid email address, like name@example.com.']);
    if (!d.phone || !PHONE.test(d.phone.replace(/[\s()-]/g, ''))) e.push(['f-phone', 'Enter a valid UK telephone number, for example 07700 900123.']);
    if (!d.contactMethod) e.push(['cm-group', 'Choose how you would like us to contact you.']);
    return e;
  },
  review: () => []
};
const needsBedrooms = (d) => ['house', 'flat', 'bungalow', 'hmo'].includes(d.propertyType) && d.service !== 'commercial';

/* ---------------- field renderers ---------------- */
const radios = (name, list, value, { icon } = {}) => list.map(([v, l, sub]) => `
  <label class="choice"><input type="radio" name="${name}" value="${esc(v)}"${v === value ? ' checked' : ''}><span class="choice__box">${icon ? `<svg class="icon" aria-hidden="true"><use href="#${icon(v)}"/></svg>` : ''}<span>${esc(l)}${sub ? `<span class="choice__sub">${esc(sub)}</span>` : ''}</span></span></label>`).join('');
const group = (id, legend, inner, hint = '') => `
  <fieldset class="field" id="${id}" aria-describedby="${id}-err"><legend class="field__label">${legend}</legend>${hint ? `<p class="field__hint" style="margin:-.25rem 0 .75rem">${hint}</p>` : ''}<div class="choices">${inner}</div><p class="field__error" id="${id}-err"></p></fieldset>`;
const textField = (id, name, lab, { type = 'text', value = '', ac = '', hint = '', ph = '', inputmode = '' } = {}) => `
  <div class="field" data-field="${id}"><label class="field__label" for="${id}">${lab}</label><input class="input" id="${id}" name="${name}" type="${type}" value="${esc(value)}"${ac ? ` autocomplete="${ac}"` : ''}${ph ? ` placeholder="${esc(ph)}"` : ''}${inputmode ? ` inputmode="${inputmode}"` : ''} aria-describedby="${id}-err${hint ? ` ${id}-hint` : ''}">${hint ? `<p class="field__hint" id="${id}-hint">${hint}</p>` : ''}<p class="field__error" id="${id}-err"></p></div>`;
const select = (id, name, lab, list, value, { placeholder } = {}) => `
  <div class="field" data-field="${id}"><label class="field__label" for="${id}">${lab}</label><select class="select" id="${id}" name="${name}" aria-describedby="${id}-err">${placeholder ? `<option value="">${placeholder}</option>` : ''}${list.map(([v, l]) => `<option value="${esc(v)}"${v === value ? ' selected' : ''}>${esc(l)}</option>`).join('')}</select><p class="field__error" id="${id}-err"></p></div>`;

/* ---------------- step templates ---------------- */
const templates = {
  service(d) {
    const icons = { emergency: 'i-alert', eicr: 'i-clip', rewire: 'i-home', fusebox: 'i-fuse', ev: 'i-ev', lighting: 'i-bulb', commercial: 'i-building', other: 'i-wrench' };
    return `<p class="wiz__lead">Pick the closest match. You can add detail later.</p>
      <div class="wiz__note" id="emerg-note" role="note"${d.service === 'emergency' ? '' : ' hidden'}><svg class="icon" aria-hidden="true"><use href="#i-alert"/></svg><p style="margin:0"><strong>Electrical emergency?</strong> Please call <a href="${CONFIG.business.phoneHref}" data-track="click_to_call" data-location="wizard_emergency">${CONFIG.business.phoneDisplay}</a> now, we are open 24 hours. You can still continue the form below.</p></div>
      ${group('svc-group', 'Electrical service', radios('service', CONFIG.services.map((s) => [s.id, s.label]), d.service, { icon: (v) => icons[v] }))}`;
  },
  customer(d) { return group('cust-group', 'I am a', radios('customer', CUSTOMERS, d.customer)); },
  property(d) {
    return `${select('f-ptype', 'propertyType', 'Property type', PROPERTY_TYPES, d.propertyType, { placeholder: 'Select…' })}
      <div id="beds-wrap"${needsBedrooms(d) ? '' : ' hidden'}>${select('f-beds', 'bedrooms', 'Number of bedrooms', BEDROOMS, d.bedrooms, { placeholder: 'Select…' })}</div>
      ${textField('f-postcode', 'postcode', 'Property postcode', { value: d.postcode || '', ac: 'postal-code', hint: 'Format is checked here only. Example: E10 5DF.' })}`;
  },
  requirements(d) {
    const ex = EXTRA[d.service];
    const emergency = d.service === 'emergency' || d.urgency === 'emergency_now';
    return `${emergency ? `<div class="wiz__note" role="note"><svg class="icon" aria-hidden="true"><use href="#i-alert"/></svg><p style="margin:0">For an emergency, calling is fastest: <a href="${CONFIG.business.phoneHref}" data-track="click_to_call" data-location="wizard_requirements">${CONFIG.business.phoneDisplay}</a>.</p></div>` : ''}
      ${ex ? select('f-extra', 'extra', ex.label, ex.options, (d.extra || {})[ex.key], { placeholder: 'Select…' }) : ''}
      <div class="field" data-field="f-desc"><label class="field__label" for="f-desc">Briefly describe the electrical work</label><textarea class="textarea" id="f-desc" name="description" maxlength="1000" aria-describedby="f-desc-err">${esc(d.description || '')}</textarea><p class="field__error" id="f-desc-err"></p></div>
      ${group('urg-group', 'How soon do you need it?', radios('urgency', URGENCY, d.urgency))}
      ${select('f-avail', 'availability', 'Preferred appointment time (optional)', AVAILABILITY, d.availability || '')}
      <div class="field"><label class="field__label" for="f-photos">Photos (optional)</label><input class="input" id="f-photos" type="file" accept="image/*" multiple aria-describedby="f-photos-hint"><p class="field__hint" id="f-photos-hint">Up to 4 images. In this demonstration they are only previewed in your browser, not uploaded or stored.</p><div class="photos" id="photo-list"></div></div>`;
  },
  contact(d) {
    return `${textField('f-name', 'name', 'Full name', { value: d.name || '', ac: 'name' })}
      <div class="row-2">${textField('f-email', 'email', 'Email address', { type: 'email', value: d.email || '', ac: 'email' })}${textField('f-phone', 'phone', 'Telephone number', { type: 'tel', value: d.phone || '', ac: 'tel', inputmode: 'tel' })}</div>
      ${group('cm-group', 'Preferred contact method', radios('contactMethod', CONTACT_METHODS, d.contactMethod))}
      <p class="field__hint"><strong>Privacy notice.</strong> We would use your details only to respond to this quotation request. This is a demonstration, so nothing you enter here is sent anywhere. Use fictional details if you prefer. There is no marketing sign-up in this form.</p>`;
  },
  review(d) {
    const svc = serviceById(d.service);
    const row = (k, v, step) => `<div class="summary__row"><dt>${k}</dt><dd>${esc(v) || '—'}</dd><button type="button" class="summary__edit" data-goto="${step}" aria-label="Edit ${k.toLowerCase()}">Edit</button></div>`;
    const ex = EXTRA[d.service];
    return `<p class="wiz__lead">Check everything below. Use Edit to change an answer: the rest is kept.</p>
      <dl class="summary">
        ${row('Service', svc?.label, 0)}
        ${row('You are', label(CUSTOMERS, d.customer), 1)}
        ${row('Property', [label(PROPERTY_TYPES, d.propertyType), needsBedrooms(d) ? label(BEDROOMS, d.bedrooms) : '', (d.postcode || '').toUpperCase()].filter(Boolean).join(' · '), 2)}
        ${state.estimator ? `<div class="summary__row"><dt>From the estimator</dt><dd>${esc(state.estimator.summary)} <em>(indicative only)</em></dd></div>` : ''}
        ${row('The work', [ex ? label(ex.options, (d.extra || {})[ex.key]) : '', d.description].filter(Boolean).join(' — '), 3)}
        ${row('Timing', [label(URGENCY, d.urgency), label(AVAILABILITY, d.availability)].filter(Boolean).join(' · '), 3)}
        ${row('Photos', photos.length ? `${photos.length} attached (preview only)` : 'None', 3)}
        ${row('Contact', [d.name, d.email, d.phone].filter(Boolean).join(' · '), 4)}
        ${row('Preferred method', label(CONTACT_METHODS, d.contactMethod), 4)}
      </dl>`;
  }
};

/* ---------------- enquiry object + submission adapter ---------------- */
export function buildEnquiry() {
  const d = state.data;
  const district = ((d.postcode || '').toUpperCase().replace(/\s+/g, '').match(/^([A-Z]{1,2}\d[A-Z\d]?)\d[A-Z]{2}$/) || [])[1] || '';
  return {
    source: 'website',
    service: serviceById(d.service)?.short || d.service,
    serviceId: d.service,
    customerType: d.customer,
    propertyType: d.propertyType === 'commercial' ? 'commercial' : 'residential',
    propertySubtype: d.propertyType,
    bedrooms: d.bedrooms || null,
    postcode: district,
    urgency: d.urgency,
    preferredAvailability: d.availability || null,
    photosAttached: photos.length,
    estimate: state.estimator ? { summary: state.estimator.summary, range: state.estimator.range, indicativeOnly: true } : null,
    contact: { preferredMethod: d.contactMethod, details: 'withheld in demo' },
    status: 'new_enquiry',
    demo: true,
    createdAt: new Date().toISOString()
  };
}

/**
 * Submission adapter. Demo: resolves locally and transmits nothing.
 * Production: set CONFIG.prototype.demo=false and CONFIG.prototype.submitEndpoint to a SECURE BACKEND
 * (which can forward to n8n). Never put webhook secrets or API keys in this file.
 */
export async function submitEnquiry(enquiry) {
  if (CONFIG.prototype.demo || !CONFIG.prototype.submitEndpoint) return { ok: true, transmitted: false };
  const res = await fetch(CONFIG.prototype.submitEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(enquiry) });
  if (!res.ok) throw new Error(`Submission failed (${res.status})`);
  track('generate_lead', { service_category: enquiry.serviceId, customer_category: enquiry.customerType });
  return { ok: true, transmitted: true };
}

/* ---------------- rendering ---------------- */
function shell() {
  dlg().innerHTML = `
    <div class="wiz__head"><h2 id="wiz-title"><svg class="icon" aria-hidden="true"><use href="#i-bolt"/></svg>Request a quote</h2><button class="wiz__close" type="button" aria-label="Close quote form"><svg class="icon" aria-hidden="true"><use href="#i-close"/></svg></button></div>
    <div class="wiz__progress" id="wiz-progress"></div>
    <form class="wiz__body" id="wiz-form" novalidate></form>
    <div class="wiz__foot" id="wiz-foot"></div>`;
}

function render({ focus = true } = {}) {
  const body = dlg().querySelector('#wiz-form');
  const prog = dlg().querySelector('#wiz-progress');
  const foot = dlg().querySelector('#wiz-foot');

  if (state.done) return renderDone(body, prog, foot, focus);

  const step = STEPS[state.step];
  const n = state.step + 1;
  prog.hidden = false;
  prog.innerHTML = `<div class="wiz__progress-meta"><span>Step ${n} of ${STEPS.length}</span><span>${esc(step.id === 'review' ? 'Review' : step.title.replace('?', ''))}</span></div><div class="wiz__bar" role="progressbar" aria-label="Quote progress" aria-valuemin="1" aria-valuemax="${STEPS.length}" aria-valuenow="${n}"><span style="transform:scaleX(${n / STEPS.length})"></span></div>`;
  body.innerHTML = `<div class="wiz__step" data-step="${step.id}"><div id="wiz-errors" role="alert" tabindex="-1" hidden></div><h3 id="wiz-heading" tabindex="-1">${step.title}</h3>${templates[step.id](state.data)}</div>`;
  foot.innerHTML = `${state.step > 0 ? '<button type="button" class="btn btn--outline" data-act="back">Back</button>' : '<span></span>'}<button type="button" class="btn btn--primary" data-act="next">${step.id === 'review' ? 'Prepare demo enquiry' : 'Continue'}</button>`;
  if (step.id === 'requirements') renderPhotos();
  if (focus) body.querySelector('#wiz-heading').focus({ preventScroll: false });
  dlg().querySelector('.wiz__body').scrollTop = 0;
}

function renderDone(body, prog, foot, focus) {
  prog.hidden = true;
  const enquiry = buildEnquiry();
  body.innerHTML = `<div class="wiz__step"><div class="wiz__tick" aria-hidden="true"><svg class="icon"><use href="#i-check"/></svg></div>
    <h3 id="wiz-heading" tabindex="-1">Your demonstration enquiry has been prepared successfully.</h3>
    <div class="demo-flag"><strong>Prototype only.</strong> This enquiry has not been transmitted to GFL Electrical, and nothing has been stored on a server. In production, this is where the request would reach the team.</div>
    <p>In production the enquiry would arrive as structured job details like the sample below, so the right electrician sees the service, urgency and postcode at a glance.</p>
    <details class="details-sm"><summary>View the sample enquiry data</summary><pre class="json" tabindex="0">${esc(JSON.stringify(enquiry, null, 2))}</pre></details>
    <p style="margin-top:1rem">For anything urgent, call <a href="${CONFIG.business.phoneHref}" data-track="click_to_call" data-location="wizard_success">${CONFIG.business.phoneDisplay}</a>.</p></div>`;
  foot.innerHTML = `<button type="button" class="btn btn--outline" data-act="reset">Start a new demo enquiry</button><button type="button" class="btn btn--primary" data-act="close">Close</button>`;
  if (focus) body.querySelector('#wiz-heading').focus();
}

function renderPhotos() {
  const list = dlg().querySelector('#photo-list');
  if (!list) return;
  list.innerHTML = photos.map((p, i) => `<figure><img src="${p.url}" alt="Preview of ${esc(p.name)}"><button type="button" data-rm="${i}" aria-label="Remove ${esc(p.name)}">×</button></figure>`).join('');
}

/* ---------------- state reading ---------------- */
function readStep() {
  const form = dlg().querySelector('#wiz-form');
  if (!form) return;
  const d = state.data;
  const val = (name) => form.elements[name];
  const stepId = STEPS[state.step]?.id;
  if (stepId === 'service') d.service = form.querySelector('input[name=service]:checked')?.value || d.service;
  if (stepId === 'customer') d.customer = form.querySelector('input[name=customer]:checked')?.value || d.customer;
  if (stepId === 'property') {
    d.propertyType = val('propertyType').value; d.bedrooms = val('bedrooms')?.value || '';
    if (!needsBedrooms(d)) d.bedrooms = '';
    d.postcode = val('postcode').value.toUpperCase();
  }
  if (stepId === 'requirements') {
    d.description = val('description').value; d.availability = val('availability').value;
    d.urgency = form.querySelector('input[name=urgency]:checked')?.value || d.urgency;
    const ex = EXTRA[d.service];
    if (ex && val('extra')) d.extra = { ...(d.extra || {}), [ex.key]: val('extra').value };
  }
  if (stepId === 'contact') {
    d.name = val('name').value; d.email = val('email').value; d.phone = val('phone').value;
    d.contactMethod = form.querySelector('input[name=contactMethod]:checked')?.value || d.contactMethod;
  }
  save();
}

function showErrors(errors) {
  const box = dlg().querySelector('#wiz-errors');
  dlg().querySelectorAll('.has-error').forEach((el) => { el.classList.remove('has-error'); el.querySelectorAll('[aria-invalid]').forEach((i) => i.removeAttribute('aria-invalid')); });
  dlg().querySelectorAll('.field__error').forEach((e) => (e.textContent = ''));
  if (!errors.length) { box.hidden = true; box.className = ''; box.innerHTML = ''; return; }
  errors.forEach(([id, msg]) => {
    const el = dlg().querySelector(`#${id}`);
    const field = el?.closest('.field') || el;
    field?.classList.add('has-error');
    const err = dlg().querySelector(`#${id}-err`) || field?.querySelector('.field__error');
    if (err) err.textContent = msg;
    if (el && el.matches('input,select,textarea')) el.setAttribute('aria-invalid', 'true');
  });
  box.className = 'wiz__errors';
  box.hidden = false;
  box.innerHTML = `<strong>${errors.length === 1 ? 'There is 1 thing to fix:' : `There are ${errors.length} things to fix:`}</strong><ul>${errors.map(([id, m]) => `<li><a href="#${id}" data-focus="${id}">${esc(m)}</a></li>`).join('')}</ul>`;
  box.focus();
}

/* ---------------- navigation ---------------- */
function go(i, opts) { state.step = i; save(); render(opts); }

function next() {
  readStep();
  const id = STEPS[state.step].id;
  const errors = validators[id](state.data);
  showErrors(errors);
  if (errors.length) return;
  track('quote_step_completed', { wizard_step: state.step + 1, step_name: id, service_category: state.data.service, customer_category: state.data.customer });
  if (id === 'review') return finish();
  go(state.step + 1);
}

async function finish() {
  const btn = dlg().querySelector('[data-act=next]');
  btn.disabled = true; btn.textContent = 'Preparing…';
  try {
    const enquiry = buildEnquiry();
    await submitEnquiry(enquiry);
    state.done = true; save();
    track('quote_demo_completed', { service_category: enquiry.serviceId, customer_category: enquiry.customerType, urgency: enquiry.urgency });
    render();
  } catch (err) {
    btn.disabled = false; btn.textContent = 'Prepare demo enquiry';
    showErrors([['wiz-heading', 'Something went wrong preparing the enquiry. Please try again.']]);
  }
}

function reset() {
  photos.forEach((p) => URL.revokeObjectURL(p.url)); photos = [];
  state = blank(); clearSaved(); started = false;
}

/* ---------------- open / close ---------------- */
export function openQuote(preset = {}) {
  const d = dlg();
  if (!d) return;
  opener = document.activeElement;
  const saved = load();
  state = saved && !saved.done ? saved : blank();
  state.data.extra = state.data.extra || {};

  if (preset.service) {
    if (state.data.service !== preset.service) state.data.extra = {};
    state.data.service = preset.service;
    if (state.step === 0) state.step = 1;
  }
  if (preset.customer) { state.data.customer = preset.customer; if (state.step <= 1) state.step = 2; }
  if (preset.postcode) state.data.postcode = preset.postcode.toUpperCase();
  if (preset.estimator) state.estimator = preset.estimator;
  if (preset.service && state.data.customer && state.step < 2) state.step = 2;
  // If the service came from a preset and a customer type is already known, skip ahead; otherwise ask.

  shell();
  if (!d.open) d.showModal();
  render();
  document.body.classList.add('is-locked');
  save();
  if (!started) { started = true; track('quote_started', { cta_location: preset.location, service_category: state.data.service }); }
}

function onClose() {
  document.body.classList.remove('is-locked');
  if (opener && document.contains(opener) && typeof opener.focus === 'function') opener.focus();
  opener = null;
  started = false;
}

export function initWizard() {
  const d = dlg();
  if (!d) return;
  d.addEventListener('close', onClose);
  d.addEventListener('click', (e) => {
    if (e.target === d) return d.close(); // backdrop
    const t = e.target.closest('button, a');
    if (!t) return;
    if (t.classList.contains('wiz__close') || t.dataset.act === 'close') return d.close();
    if (t.dataset.act === 'next') return next();
    if (t.dataset.act === 'back') { readStep(); return go(state.step - 1); }
    if (t.dataset.act === 'reset') { reset(); shell(); render(); started = true; return; }
    if (t.dataset.goto !== undefined) return go(Number(t.dataset.goto));
    if (t.dataset.focus) { e.preventDefault(); d.querySelector(`#${t.dataset.focus}`)?.focus(); return; }
    if (t.dataset.rm !== undefined) { const [p] = photos.splice(Number(t.dataset.rm), 1); URL.revokeObjectURL(p.url); renderPhotos(); }
  });
  d.addEventListener('change', (e) => {
    const t = e.target;
    if (t.id === 'f-photos') {
      const room = 4 - photos.length;
      [...t.files].filter((f) => f.type.startsWith('image/') && f.size <= 8 * 1024 * 1024).slice(0, Math.max(room, 0)).forEach((f) => photos.push({ name: f.name, url: URL.createObjectURL(f) }));
      t.value = ''; renderPhotos(); return;
    }
    if (t.name === 'service') {
      const note = d.querySelector('#emerg-note');
      if (note) note.hidden = t.value !== 'emergency';
      track('service_selected', { service_category: t.value, cta_location: 'quote_wizard' });
    }
    if (t.name === 'propertyType') {
      readStep();
      d.querySelector('#beds-wrap').hidden = !needsBedrooms(state.data);
    }
    readStep();
  });
  d.addEventListener('input', (e) => { if (e.target.matches('input[type=text],input[type=email],input[type=tel],textarea')) readStep(); });
  d.addEventListener('submit', (e) => { e.preventDefault(); next(); });
  // Enter inside a text input advances (form has no submit button)
  d.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && e.target.matches('input:not([type=file]):not([type=radio])')) { e.preventDefault(); next(); }
  });
}
