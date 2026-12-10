/** Header: sticky state, services dropdown, mobile menu. */
export function initNavigation() {
  const header = document.getElementById('site-header');
  const toggle = header.querySelector('.nav__toggle');
  const mnav = document.getElementById('mobile-nav');
  const dropBtn = header.querySelector('.nav__link--btn');
  const dropMenu = document.getElementById('menu-services');
  const util = document.querySelector('.util');

  /* ---- Desktop dropdown ---- */
  const closeDrop = (returnFocus) => {
    dropBtn.setAttribute('aria-expanded', 'false');
    dropMenu.hidden = true;
    if (returnFocus) dropBtn.focus();
  };
  dropBtn.addEventListener('click', () => {
    const open = dropBtn.getAttribute('aria-expanded') === 'true';
    if (open) return closeDrop(false);
    dropBtn.setAttribute('aria-expanded', 'true');
    dropMenu.hidden = false;
  });
  dropBtn.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      dropBtn.setAttribute('aria-expanded', 'true');
      dropMenu.hidden = false;
      dropMenu.querySelector('a').focus();
    }
  });
  dropMenu.addEventListener('keydown', (e) => {
    const links = [...dropMenu.querySelectorAll('a')];
    const i = links.indexOf(document.activeElement);
    if (e.key === 'ArrowDown') { e.preventDefault(); links[(i + 1) % links.length].focus(); }
    if (e.key === 'ArrowUp') { e.preventDefault(); links[(i - 1 + links.length) % links.length].focus(); }
    if (e.key === 'Home') { e.preventDefault(); links[0].focus(); }
    if (e.key === 'End') { e.preventDefault(); links[links.length - 1].focus(); }
  });
  document.addEventListener('click', (e) => { if (!e.target.closest('.has-menu')) closeDrop(false); });
  header.addEventListener('focusout', (e) => { if (e.relatedTarget && !e.relatedTarget.closest('.has-menu')) closeDrop(false); });

  /* ---- Mobile menu ---- */
  const setTop = () => {
    // Panel starts under the header whether or not the utility bar is still scrolled into view.
    mnav.style.setProperty('--mnav-top', `${Math.max(header.getBoundingClientRect().bottom, 0)}px`);
  };
  const openMenu = () => {
    setTop();
    mnav.hidden = false;
    toggle.setAttribute('aria-expanded', 'true');
    toggle.setAttribute('aria-label', 'Close menu');
    toggle.querySelector('use').setAttribute('href', '#i-close');
    document.body.classList.add('is-locked');
    mnav.querySelector('a, button').focus();
  };
  const closeMenu = (returnFocus = true) => {
    mnav.hidden = true;
    toggle.setAttribute('aria-expanded', 'false');
    toggle.setAttribute('aria-label', 'Open menu');
    toggle.querySelector('use').setAttribute('href', '#i-menu');
    document.body.classList.remove('is-locked');
    if (returnFocus) toggle.focus({ preventScroll: true });
  };
  toggle.addEventListener('click', () => (mnav.hidden ? openMenu() : closeMenu()));
  mnav.querySelector('.mnav__sub-btn').addEventListener('click', (e) => {
    const b = e.currentTarget;
    const open = b.getAttribute('aria-expanded') === 'true';
    b.setAttribute('aria-expanded', String(!open));
    document.getElementById(b.getAttribute('aria-controls')).hidden = open;
  });
  mnav.addEventListener('click', (e) => {
    if (e.target.closest('a[href^="#"], [data-quote]')) closeMenu(false);
  });
  // Keep focus inside the open menu (header toggle + panel).
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (!mnav.hidden) { closeMenu(); }
      else if (dropBtn.getAttribute('aria-expanded') === 'true') closeDrop(true);
    }
    if (e.key === 'Tab' && !mnav.hidden) {
      const f = [toggle, ...mnav.querySelectorAll('a, button:not([hidden])')].filter((el) => el.offsetParent !== null);
      const first = f[0], last = f[f.length - 1];
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
    }
  });
  window.matchMedia('(min-width: 960px)').addEventListener('change', (m) => { if (m.matches && !mnav.hidden) closeMenu(false); });

  /* ---- Sticky shadow (IntersectionObserver on the utility bar: no scroll listener) ---- */
  if ('IntersectionObserver' in window && util) {
    new IntersectionObserver(([en]) => header.classList.toggle('is-stuck', !en.isIntersecting), { threshold: 0 }).observe(util);
  }
}
