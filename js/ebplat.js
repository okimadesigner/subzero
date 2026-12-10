/* Hero 7, third act: the phone from the landing section scrolls on into "One system. Three stacks."
   and docks as the Android build, then the web and iOS builds of the same screen reveal beside it, with one theme switch
   for all three. The band, its content and its reveal sequence are Hero 2's (js/hero2.js), re-wired to this page. */
(function () {
  gsap.registerPlugin(ScrollTrigger);
  const $ = s => document.querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const RMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const root = $('#ebp'), band = $('#ebpBand'), sticky = $('#ebpSticky'), slot = $('#ebpSlot');
  let dev = $('#ebdDev'), devWrap = $('#devWrap'), screenEl = $('#screen');
  const ebdThemeEl = $('#heroTheme') || $('#h4Themes');
  /* Hero 4: the themes phone itself travels into the Android slot on phones and tablets; a static Android build fills the slot otherwise */
  const H4 = !dev && !!$('#hero4') && !!slot && !!$('#h4DevWrap');
  let freshWrap = null, sharedOn = false;
  if (H4) {
    freshWrap = document.createElement('div'); freshWrap.className = 'dev-wrap'; freshWrap.setAttribute('role', 'img'); freshWrap.setAttribute('aria-label', 'Axis Bank Invoicing app, All Invoices screen, Android build');
    freshWrap.innerHTML = '<div class="device"><div class="bezel"><i class="key key--pwr"></i><i class="key key--vol"></i></div><div class="screen"><div class="app" aria-hidden="true"></div><div class="sys" aria-hidden="true"></div></div></div>';
    SZ.renderScreen(freshWrap.querySelector('.app')); SZ.renderSystem(freshWrap.querySelector('.sys'));
    slot.appendChild(freshWrap);
    devWrap = $('#h4DevWrap'); screenEl = $('#h4Screen'); dev = $('#dsecSlot');
  }
  const freshScreen = freshWrap && freshWrap.querySelector('.screen');
  if (!root || !band || !dev || !devWrap || !screenEl) return;
  const head = $('#ebpHead'), web = $('#ebpWeb'), ios = $('#ebpIos'), sw = $('#ebpSwitch');
  const browser = $('#ebpBrowser'), iosWrap = $('#ebpIosWrap'), iosScreen = $('#ebpIosScreen');
  const STRIP = /^data-(slot|xk|i|comp|variant|token|type|state|kind|xr|nav)$/;

  /* ---------- the web and iOS builds, rendered from the same source as the phone ---------- */
  const AXIS_MARK = '<svg viewBox="0 0 52 44" aria-hidden="true"><path fill-rule="evenodd" d="M51.5558 44.0006H35.7658L26.1748 27.2842H41.9613L51.5558 44.0006Z"/><path fill-rule="evenodd" d="M26.1202 0L34.0346 13.6133L16.5468 43.9994H0.791992L26.1202 0Z"/></svg>';
  if (SZ.INVOICES) {
    const rows = SZ.INVOICES.slice(0, 4).map(inv => `
      <div class="h2-web-row">
        <div><b class="nm">${inv.name}</b><span class="no">${inv.no}</span></div>
        <div class="meta"><span class="tag">${inv.tag}</span><span class="chip st-${inv.status}">${inv.statusLabel}</span></div>
        <div class="amt"><b>${inv.amount}</b><small>Due ${inv.due}</small></div>
        ${inv.reminder ? `<div class="rem h2-web-rem"><span class="od">Overdue</span><span class="send">${SZ.icon('notification-3-line')}Send reminder</span></div>` : ''}
      </div>`).join('');
    $('#ebpWebApp').innerHTML = `
      <div class="h2-web-nav"><div class="h2-web-brand">${AXIS_MARK}<span>Invoicing and beyond</span></div><span class="h2-web-cta">${SZ.icon('add-line')}New invoice</span></div>
      <div class="h2-web-head"><h3>All Invoices</h3><span>${SZ.INVOICES.length} invoices · 1 overdue</span></div>
      <div class="h2-web-rows">${rows}</div>`;
  }
  const iosApp = $('#ebpIosApp');
  SZ.renderScreen(iosApp);
  [iosApp, ...iosApp.querySelectorAll('*')].forEach(n => [...n.attributes].forEach(a => { if (STRIP.test(a.name)) n.removeAttribute(a.name); }));
  $('#ebpIosIcons').innerHTML = `
    <svg viewBox="0 0 18 12" fill="currentColor"><rect x="1" y="7" width="2.6" height="4" rx=".8"/><rect x="5.2" y="5" width="2.6" height="6" rx=".8"/><rect x="9.4" y="3" width="2.6" height="8" rx=".8"/><rect x="13.6" y="1" width="2.6" height="10" rx=".8"/></svg>
    <svg viewBox="0 0 16 12" fill="currentColor"><path d="M8 9.6a1.3 1.3 0 1 1 0 2.4 1.3 1.3 0 0 1 0-2.4Zm-3.1-2a4.6 4.6 0 0 1 6.2 0l-1.1 1.1a3 3 0 0 0-4 0L4.9 7.6Zm-2.7-2.6a8.3 8.3 0 0 1 11.6 0l-1.1 1.1a6.7 6.7 0 0 0-9.4 0L2.2 5Z"/></svg>
    <svg viewBox="0 0 24 12" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="1" y="1.5" width="19" height="9" rx="2.5"/><rect x="3" y="3.3" width="14" height="5.4" rx="1.2" fill="currentColor" stroke="none"/><path d="M21.5 4.2v3.6" stroke-linecap="round"/></svg>`;

  /* ---------- one theme switch for all three; the phone's own switch in the landing section stays the source ---------- */
  const THEME_IC = { light: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>', dark: '<path d="M20 14.2A8 8 0 0 1 9.8 4a8 8 0 1 0 10.2 10.2z"/>', highcontrast: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>' };
  sw.innerHTML = '<i class="ind" aria-hidden="true"></i>' + SZ.THEMES.map(t => `<button type="button" data-theme="${t.id}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true">${THEME_IC[t.id] || ''}</svg><span>${t.label}</span></button>`).join('');
  const phoneTheme = () => (SZ.THEMES.find(x => screenEl.hasAttribute('data-' + x.id)) || SZ.THEMES[0]).id;
  const syncTheme = () => {
    const t = phoneTheme();
    [browser, iosWrap, iosScreen, freshScreen].filter(Boolean).forEach(el => { SZ.THEMES.forEach(x => el.removeAttribute('data-' + x.id)); el.setAttribute('data-' + t, ''); });
    sw.style.setProperty('--ti', Math.max(0, SZ.THEMES.findIndex(x => x.id === t)));
    $$('button', sw).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.theme === t)));
  };
  syncTheme();
  new MutationObserver(syncTheme).observe(screenEl, { attributes: true, attributeFilter: SZ.THEMES.map(x => 'data-' + x.id) });
  sw.addEventListener('click', e => {
    const b = e.target.closest('button[data-theme]'); if (!b || b.dataset.theme === phoneTheme()) return;
    const src = ebdThemeEl && ebdThemeEl.querySelector(`button[data-theme="${b.dataset.theme}"]`);
    if (!RMQ.matches) {
      const w = document.createElement('div'); w.className = 'scr-wipe'; w.setAttribute('aria-hidden', 'true'); w.setAttribute('data-' + b.dataset.theme, ''); iosScreen.appendChild(w);
      gsap.timeline({ onComplete: () => w.remove() }).fromTo(w, { clipPath: 'circle(0% at 50% 100%)' }, { clipPath: 'circle(155% at 50% 100%)', duration: .55, ease: 'power3.inOut' }).to(w, { opacity: 0, duration: .3 });
    }
    if (src) src.click();
  });

  /* ---------- scroll: the phone travels from the landing section into the Android slot, then the rest reveal ---------- */
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), prog = (x, a, b) => clamp((x - a) / Math.max(1, b - a), 0, 1);
  const easeIO = t => t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, easeO = t => 1 - Math.pow(1 - t, 3), lerp = (a, b, t) => a + (b - a) * t;
  const docPos = el => { let x = 0, y = 0; while (el) { x += el.offsetLeft; y += el.offsetTop; el = el.offsetParent; } return { x, y }; };
  let M = null, docked = false;
  const stage = $('#ebpStage'), chips = $$('#ebpChips .h2-stack-chip');
  const cols = [slot.parentElement, web, ios];
  let carX = [0, 0, 0], carFit = [1, 1, 1], carY = 0;
  const dock = on => {
    if (H4 && !sharedOn) return;
    const target = on ? slot : dev;
    if (devWrap.parentElement === target) return;
    target.appendChild(devWrap);
    gsap.set(devWrap, { clearProps: 'transform' });
  };

  /* Phones: Android -> Web -> iOS slide through the centre of the pinned band, as in Hero 2 */
  function measureCarousel() {
    document.documentElement.classList.add('ebp-mob');
    band.classList.add('h2-car');
    if (freshWrap) freshWrap.style.display = 'none';
    dock(false);
    const p = H4 ? docPos(devWrap) : null, dw = devWrap.offsetWidth;
    dock(true);
    gsap.set([stage, ...cols], { clearProps: 'transform,opacity' });
    const inR = stage.parentElement.getBoundingClientRect();
    carX = cols.map(c => { const r = c.getBoundingClientRect(); return inR.width / 2 - (r.left - inR.left + r.width / 2); });
    const sR = sticky.getBoundingClientRect(), stR = stage.getBoundingClientRect();
    const avail = innerHeight - (stR.top - sR.top) - 20, tallest = Math.max(...cols.map(c => c.offsetHeight));
    carFit = cols.map((c, i) => clamp(Math.min(avail, tallest) / Math.max(1, c.offsetHeight), .3, i === 1 ? 1 : 1.2));
    const free = innerHeight - 20 - (stR.bottom - sR.top);
    carY = free >= 0 ? free / 2 : free;
    gsap.set(stage, { x: carX[0], y: carY });
    let tr = null;
    if (H4) {
      gsap.set(cols[0], { scale: carFit[0] });
      const sr = slot.getBoundingClientRect(), y2 = docPos(band).y, dy = clamp(scrollY - y2, 0, Math.max(0, band.offsetHeight - innerHeight));
      tr = { cx: p.x + devWrap.offsetWidth / 2, cy: p.y + devWrap.offsetHeight / 2, sx: sr.left + scrollX + sr.width / 2, sy: sr.top + scrollY - dy + sr.height / 2, k: sr.width / Math.max(1, dw), y1: docPos($('#dsec')).y };
    }
    return { mob: true, tr, y2: docPos(band).y, room: Math.max(0, band.offsetHeight - innerHeight) };
  }

  function measure() {
    const mob = !RMQ.matches && innerWidth < (H4 ? 900 : 760) && innerHeight >= 600;
    sharedOn = H4 && mob;
    if (H4) root.style.display = !mob && innerWidth >= 900 ? 'none' : '';
    if (freshWrap) freshWrap.style.display = mob ? 'none' : '';
    if (!mob) {
      document.documentElement.classList.remove('ebp-mob');
      band.classList.remove('h2-car');
      gsap.set([stage, ...cols, head], { clearProps: 'transform,opacity' });
    } else {
      dock(false);
      return measureCarousel();
    }
    if (H4) return { y2: docPos(band).y, room: 0, isSticky: false };
    dock(false);
    gsap.set(devWrap, { clearProps: 'transform' });
    dev.style.width = dev.style.height = '';
    dev.style.width = dev.offsetWidth + 'px'; dev.style.height = dev.offsetHeight + 'px';
    const y2 = docPos(band).y, room = Math.max(0, band.offsetHeight - innerHeight);
    const isSticky = getComputedStyle(sticky).position === 'sticky' && room > 20;
    const canTravel = isSticky && !RMQ.matches && slot.offsetWidth > 0 && matchMedia('(min-width: 1100px)').matches;
    root.classList.toggle('ebp-nophone', !canTravel && !matchMedia('(max-width: 1099px)').matches);
    const p = docPos(devWrap), sr = slot.getBoundingClientRect();
    const dy = isSticky ? clamp(scrollY - y2, 0, room) : 0;
    return {
      y2, room, isSticky, canTravel,
      cx: p.x + devWrap.offsetWidth / 2, cy: p.y + devWrap.offsetHeight / 2,
      sx: sr.left + scrollX + sr.width / 2, sy: sr.top + scrollY - dy + sr.height / 2,
      k: sr.width / Math.max(1, devWrap.offsetWidth)
    };
  }

  function apply(y) {
    if (!M) return;
    if (M.mob) {
      const { y2, room } = M, at = f => y2 + room * f;
      if (M.tr) {
        const T = M.tr;
        if (y >= y2) dock(true);
        else {
          dock(false);
          const t0 = T.y1 + (y2 - T.y1) * .36, u = easeIO(prog(y, t0, y2));
          gsap.set(devWrap, u <= 0 ? { clearProps: 'transform' } : { x: (T.sx - T.cx) * u, y: (T.sy - T.cy) * u, scale: lerp(1, T.k, u) });
        }
      }
      const rHead = easeO(prog(y, y2 - innerHeight * .22, at(.06)));
      const pos = easeIO(prog(y, at(.10), at(.38))) + easeIO(prog(y, at(.50), at(.78)));
      gsap.set(stage, { y: carY, x: pos <= 1 ? lerp(carX[0], carX[1], pos) : lerp(carX[1], carX[2], pos - 1) });
      cols.forEach((col, i) => {
        const a = clamp(1 - Math.abs(pos - i), 0, 1);
        gsap.set(col, { opacity: (.3 + .7 * a) * (i ? rHead : 1), scale: carFit[i] * (.88 + .12 * a) });
      });
      gsap.set(head, { opacity: lerp(.1, 1, rHead), y: lerp(16, 0, rHead) });
      chips.forEach((c, i) => c.setAttribute('data-on', Math.round(pos) === i ? '1' : '0'));
      return;
    }
    if (M.canTravel) {
      if (y >= M.y2) dock(true);
      else {
        dock(false);
        const u = easeIO(prog(y, M.y2 - innerHeight * .9, M.y2));
        gsap.set(devWrap, u <= 0 ? { clearProps: 'transform' } : { x: (M.sx - M.cx) * u, y: (M.sy - M.cy) * u, scale: lerp(1, M.k, u) });
      }
    }
    if (RMQ.matches) { gsap.set([head, web, ios, sw], { opacity: 1, y: 0, scale: 1 }); return; }
    if (M.isSticky && M.room > 0) {
      const { y2, room } = M;
      const rHead = easeO(prog(y, y2 - innerHeight * .22, y2 + room * .06));
      const rWeb = easeO(prog(y, y2 + room * .06, y2 + room * .40));
      const rIos = easeO(prog(y, y2 + room * .40, y2 + room * .74));
      const rSw = easeO(prog(y, y2 + room * .68, y2 + room * .92));
      gsap.set(head, { opacity: lerp(.1, 1, rHead), y: lerp(16, 0, rHead) });
      gsap.set(web, { opacity: rWeb, y: lerp(28, 0, rWeb), scale: lerp(.96, 1, rWeb) });
      gsap.set(ios, { opacity: rIos, y: lerp(28, 0, rIos), scale: lerp(.96, 1, rIos) });
      gsap.set(sw, { opacity: rSw, y: lerp(10, 0, rSw), pointerEvents: rSw > .4 ? 'auto' : 'none' });
    } else {
      const vh = innerHeight, y2 = M.y2;
      const rHead = easeO(prog(y + vh * .85, y2, y2 + 160)), rWeb = easeO(prog(y + vh * .9, y2 + 220, y2 + 460)), rIos = easeO(prog(y + vh * .9, y2 + 320, y2 + 580));
      gsap.set(head, { opacity: lerp(.15, 1, rHead), y: lerp(14, 0, rHead) });
      gsap.set(web, { opacity: lerp(.2, 1, rWeb), y: lerp(20, 0, rWeb) });
      gsap.set(ios, { opacity: lerp(.2, 1, rIos), y: lerp(20, 0, rIos) });
      gsap.set(sw, { opacity: 1, y: 0, pointerEvents: 'auto' });
    }
  }

  const build = () => { M = measure(); apply(scrollY); };
  let raf = 0;
  addEventListener('scroll', () => { if (raf) return; raf = requestAnimationFrame(() => { raf = 0; apply(scrollY); }); }, { passive: true });
  let rt = 0, lw = innerWidth, lh = innerHeight;
  const rebuild = () => { clearTimeout(rt); rt = setTimeout(() => { build(); ScrollTrigger.refresh(); }, 140); };
  addEventListener('resize', () => { if (innerWidth === lw && Math.abs(innerHeight - lh) < 90) return; lw = innerWidth; lh = innerHeight; rebuild(); });
  RMQ.addEventListener('change', rebuild);
  addEventListener('load', build);
  ScrollTrigger.addEventListener('refresh', build);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(build);
  build();
})();
