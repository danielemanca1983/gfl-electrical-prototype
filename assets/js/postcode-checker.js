import { CONFIG } from './config.js';
import { track } from './analytics.js';
import { openQuote } from './quote-wizard.js';

/** Full UK postcode (e.g. E10 5DF) or outward code only (e.g. E10). Format check only: no live lookup. */
const FULL = /^([A-Z]{1,2}\d[A-Z\d]?)\s*(\d[A-Z]{2})$/;
const OUTWARD = /^[A-Z]{1,2}\d[A-Z\d]?$/;

export function parsePostcode(raw) {
  const v = String(raw || '').toUpperCase().replace(/\s+/g, ' ').trim();
  if (!v) return { valid: false, reason: 'empty' };
  const m = v.replace(' ', '').match(FULL);
  if (m) return { valid: true, district: m[1], full: `${m[1]} ${m[2]}` };
  if (OUTWARD.test(v.replace(' ', ''))) return { valid: true, district: v.replace(' ', ''), full: null };
  return { valid: false, reason: 'format' };
}

export const isFullPostcode = (raw) => !!parsePostcode(raw).full;

export function findAreas(district) {
  return CONFIG.coverage.areas.filter((a) => a.districts.includes(district));
}

export function initPostcodeChecker() {
  const form = document.getElementById('postcode-form');
  if (!form) return;
  const input = document.getElementById('pc-input');
  const out = document.getElementById('pc-result');
  const chips = [...document.querySelectorAll('#area-chips a')];

  const msg = (cls, ...nodes) => {
    out.replaceChildren();
    const box = document.createElement('div');
    box.className = `pc__msg pc__msg--${cls}`;
    box.append(...nodes);
    out.append(box);
  };
  const p = (html) => { const el = document.createElement('p'); el.innerHTML = html; return el; };

  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const res = parsePostcode(input.value);
    chips.forEach((c) => c.classList.remove('is-match'));
    input.removeAttribute('aria-invalid');

    if (!res.valid) {
      input.setAttribute('aria-invalid', 'true');
      msg('err', p(res.reason === 'empty'
        ? '<strong>Please enter a postcode.</strong> For example E10 5DF.'
        : '<strong>That does not look like a UK postcode.</strong> Check it and try again, for example E10 5DF or E17.'));
      input.focus();
      return;
    }

    const areas = findAreas(res.district);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'btn btn--primary btn--sm';
    btn.textContent = 'Request a quote for this postcode';
    btn.addEventListener('click', () => openQuote({ postcode: res.full || res.district, location: 'postcode_checker' }));

    if (areas.length) {
      const names = areas.map((a) => a.name);
      areas.forEach((a) => chips.find((c) => c.dataset.area === a.name)?.classList.add('is-match'));
      const links = areas.map((a) => `<strong>${a.name}</strong>`).join(', ');
      msg('ok', p(`<strong>Great news.</strong> Your postcode appears to be within our listed service areas: ${links}.`),
        p('Availability still depends on the job and timing, so we will confirm when you get in touch.'), btn);
      track('postcode_checked', { covered: true, area_name: names[0] });
    } else {
      msg('maybe', p('<strong>We may still be able to help.</strong> Your postcode is not in our listed areas, but contact our team to confirm availability.'),
        p(`Call <a href="${CONFIG.business.phoneHref}" data-track="click_to_call" data-location="postcode_checker">${CONFIG.business.phoneDisplay}</a> or request a quote below.`), btn);
      track('postcode_checked', { covered: false });
    }
  });
}
