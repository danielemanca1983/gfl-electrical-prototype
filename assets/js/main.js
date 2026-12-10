import { initAnalytics, track } from './analytics.js';
import { initNavigation } from './navigation.js';
import { initAnimations, initCarousel } from './animations.js';
import { initWizard, openQuote } from './quote-wizard.js';
import { initCalculator, startEstimator } from './cost-calculator.js';
import { initPostcodeChecker } from './postcode-checker.js';

initAnalytics();
initNavigation();
initWizard();
initCalculator();
initPostcodeChecker();
initAnimations();
initCarousel();

/* One delegated listener for every quote / estimator trigger. Without JS these are plain links to the live quote page. */
document.addEventListener('click', (e) => {
  const q = e.target.closest('[data-quote]');
  if (q && !e.defaultPrevented && !(e.metaKey || e.ctrlKey || e.shiftKey)) {
    e.preventDefault();
    openQuote({ service: q.dataset.service, customer: q.dataset.customer, location: q.dataset.location });
    return;
  }
  const est = e.target.closest('[data-estimator]');
  if (est) {
    e.preventDefault();
    startEstimator(est.dataset.estimator);
  }
});

/* Finder tiles also record the selection for analytics. */
document.getElementById('finder')?.addEventListener('click', (e) => {
  const a = e.target.closest('[data-service]');
  if (a) track('service_selected', { service_category: a.dataset.service, cta_location: 'service_finder' });
});

/* Reminder form (demonstration only). Nothing is transmitted or stored. */
const rem = document.getElementById('reminder-form');
rem?.addEventListener('submit', (e) => {
  e.preventDefault();
  const input = document.getElementById('rem-email');
  const msg = document.getElementById('rem-msg');
  const ok = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(input.value.trim());
  msg.classList.toggle('is-ok', ok);
  msg.classList.toggle('is-err', !ok);
  input.setAttribute('aria-invalid', String(!ok));
  msg.textContent = ok
    ? 'Demonstration only: reminder registration simulated. Nothing was sent or stored.'
    : 'Enter a valid email address, for example name@example.com.';
  if (ok) input.value = '';
  else input.focus();
});
