/* Section dots: a quiet page index on the home route. Works with Hero 1 and Hero 2.
   Positions come from layout measured after every ScrollTrigger refresh, so pinned and horizontal sections are handled. */
(function () {
  const H = document.documentElement, home = document.getElementById('pageHome');
  if (!home || !SZ.DOTS) return;
  if (/[?&]capture\b/.test(location.search)) return;
  const RMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const isH2 = H.classList.contains('h2');
  const isH3 = H.classList.contains('h3');
  const isH5 = H.classList.contains('h5');
  const heroEl = document.getElementById(isH5 ? 'hero5' : isH3 ? 'hero3' : isH2 ? 'hero2' : 'hero');
  const pinId = isH5 ? 'h5Stage' : isH3 ? 'h3Stage' : isH2 ? 'h2Stage' : 'stage', RESOLVED = isH5 || isH3 ? .9 : isH2 ? .88 : .97;
  const items = SZ.DOTS.map(d => ({ ...d, el: d.id === 'hero' ? heroEl : document.getElementById(d.id) })).filter(d => d.el);
  if (items.length < 2) return;

  const nav = document.createElement('nav');
  nav.className = 'dots'; nav.setAttribute('aria-label', 'Sections on this page');
  const n2 = i => String(i).padStart(2, '0');
  nav.innerHTML = items.map((d, i) => `<button type="button" class="dots__b" data-i="${i}" aria-label="${d.label}, section ${i + 1} of ${items.length}"><i class="dots__d" aria-hidden="true"></i><span class="dots__l" aria-hidden="true">${d.label}<em>${n2(i + 1)} / ${n2(items.length)}</em></span></button>`).join('');
  document.body.appendChild(nav);
  const btns = [...nav.children];

  let starts = [], heroST = null, active = -1, shown = false, raf = 0;
  const onHome = () => home.classList.contains('on');
  const navH = () => parseFloat(getComputedStyle(H).getPropertyValue('--nav-h')) || 64;
  const pageTop = el => el.getBoundingClientRect().top + scrollY;

  const measure = () => {
    heroST = ScrollTrigger.getAll().find(s => s.pin && s.pin.id === pinId) || null;
    starts = onHome() ? items.map(d => pageTop(d.el)) : [];
    update();
  };

  const setActive = i => {
    if (i === active) return;
    active = i;
    btns.forEach((b, k) => { if (k === i) b.setAttribute('aria-current', 'true'); else b.removeAttribute('aria-current'); });
  };
  const setShown = v => {
    if (v === shown) return;
    shown = v; nav.classList.toggle('on', v);
    /* hidden controls must not be tabbable */
    btns.forEach(b => { b.tabIndex = v ? 0 : -1; });
  };

  function update() {
    raf = 0;
    if (!starts.length || !onHome() || innerWidth < 900) { setShown(false); return; }
    const y = scrollY;
    const resolved = !heroST || (y - heroST.start) / Math.max(1, heroST.end - heroST.start) >= RESOLVED;
    setShown(resolved);
    const probe = y + navH() + innerHeight * .3;
    let a = 0;
    for (let i = 0; i < starts.length; i++) if (starts[i] <= probe) a = i;
    setActive(a);
  }
  const queue = () => { if (!raf) raf = requestAnimationFrame(update); };

  const go = i => {
    const d = items[i], rm = RMQ.matches, behavior = rm ? 'auto' : 'smooth';
    /* the hero dot returns to the resolved hero, not to the empty first frame */
    const top = i === 0 ? (heroST ? heroST.end : 0) : Math.max(0, pageTop(d.el) - navH() - 24);
    scrollTo({ top, behavior });
  };
  nav.addEventListener('click', e => { const b = e.target.closest('.dots__b'); if (b) go(+b.dataset.i); });
  nav.addEventListener('keydown', e => {
    const k = e.key === 'ArrowDown' || e.key === 'ArrowRight' ? 1 : e.key === 'ArrowUp' || e.key === 'ArrowLeft' ? -1 : e.key === 'Home' ? 'h' : e.key === 'End' ? 'e' : 0;
    if (!k) return;
    e.preventDefault();
    const cur = btns.indexOf(document.activeElement);
    const next = k === 'h' ? 0 : k === 'e' ? btns.length - 1 : Math.max(0, Math.min(btns.length - 1, cur + k));
    btns[next].focus();
  });

  addEventListener('scroll', queue, { passive: true });
  addEventListener('resize', queue);
  addEventListener('hashchange', () => setTimeout(measure, 60));
  new MutationObserver(measure).observe(home, { attributes: true, attributeFilter: ['class'] });
  ScrollTrigger.addEventListener('refresh', measure);
  setShown(false); btns.forEach(b => { b.tabIndex = -1; });
  measure();
  addEventListener('load', () => setTimeout(measure, 120));
  SZ.dots = { measure, get active() { return active; } };
})();
