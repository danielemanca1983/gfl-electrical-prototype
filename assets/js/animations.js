/** Scroll reveal via IntersectionObserver (opacity + transform only). Content is visible without JS because .reveal is only hidden under .js. */
export function initAnimations() {
  const items = document.querySelectorAll('.reveal');
  if (!('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    items.forEach((el) => el.classList.add('is-in'));
    return;
  }
  const io = new IntersectionObserver((entries) => {
    for (const en of entries) {
      if (!en.isIntersecting) continue;
      en.target.classList.add('is-in');
      io.unobserve(en.target);
    }
  }, { rootMargin: '0px 0px -8% 0px', threshold: 0.08 });
  items.forEach((el, i) => {
    // Small stagger only for siblings, capped so nothing waits long.
    el.style.transitionDelay = `${Math.min(i % 4, 3) * 60}ms`;
    io.observe(el);
  });
}

/** Review carousel: native scroll-snap + accessible prev/next controls. */
export function initCarousel() {
  const track = document.getElementById('rev-track');
  if (!track) return;
  const prev = document.getElementById('rev-prev');
  const next = document.getElementById('rev-next');
  const count = document.getElementById('rev-count');
  const cards = [...track.children];
  const step = () => (cards[1] ? cards[1].offsetLeft - cards[0].offsetLeft : track.clientWidth);
  const update = () => {
    const i = Math.min(cards.length, Math.round(track.scrollLeft / step()) + 1);
    count.textContent = `Review ${i} of ${cards.length}`;
    prev.disabled = track.scrollLeft <= 2;
    next.disabled = track.scrollLeft + track.clientWidth >= track.scrollWidth - 2;
  };
  prev.addEventListener('click', () => track.scrollBy({ left: -step(), behavior: 'smooth' }));
  next.addEventListener('click', () => track.scrollBy({ left: step(), behavior: 'smooth' }));
  track.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowRight') { e.preventDefault(); next.click(); }
    if (e.key === 'ArrowLeft') { e.preventDefault(); prev.click(); }
  });
  let t;
  track.addEventListener('scroll', () => { clearTimeout(t); t = setTimeout(update, 80); }, { passive: true });
  window.addEventListener('resize', update);
  update();
}
