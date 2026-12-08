/* Subzero Hero 3 (?hero=3): "Your next screen starts built."
   Mounted by the loader in index.html in place of hero.js. hero.js and hero2.js are untouched.
   One source phone (SZ.renderScreen) and two phones composed only from clones of its parts. */
(function () {
  const H = document.documentElement;
  if (!H.classList.contains('h3')) return;
  gsap.registerPlugin(ScrollTrigger);
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const RMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const FRAME = +((location.search.match(/[?&]frame=([123])\b/) || [])[1] || 0); /* review aid: &frame=1|2|3 holds a still frame */
  const root = $('#hero3'), stage = $('#h3Stage'), openEl = $('#h3Open'), landEl = $('#h3Land'), row = $('#h3Row'), fly = $('#h3Fly'),
    foot = $('#h3Foot'), cue = $('#h3Cue'), nEl = $('#h3N'), zEl = $('#h3Z'), capEl = $('.h3-cap', foot);
  const COUNTED = ['AppBar', 'PageHeader', 'InvoiceCard', 'StatusChip', 'Tag', 'ReminderBanner', 'TextButton', 'Fab'];
  const DENY = /^(id|data-slot|data-variant|data-type|data-state|data-kind|data-xr|data-nav)$/;
  const TITLES = ['All Invoices', 'Overdue', 'Paid'];
  const el = (t, c) => { const n = document.createElement(t); if (c) n.className = c; return n; };
  const strip = n => { [n, ...n.querySelectorAll('*')].forEach(x => [...x.attributes].forEach(a => { if (DENY.test(a.name)) x.removeAttribute(a.name); })); return n; };
  const clone = s => strip(s.cloneNode(true));

  $$('[data-ic]', root).forEach(e => { e.innerHTML = SZ.icon(e.dataset.ic); });
  fly.classList.add('h3-th');

  /* ---------- phones: chrome (bezel + glass) under a transparent parts layer, so a wireframe can fill with parts first ---------- */
  function phone() {
    const p = el('div', 'h3-phone'), dev = el('div', 'device'), chrome = el('div', 'h3-chrome'), bz = el('div', 'bezel'),
      glass = el('div', 'screen h3-th'), ps = el('div', 'screen h3-ps h3-th'), app = el('div', 'app'), sys = el('div', 'sys');
    bz.innerHTML = '<i class="key key--pwr"></i><i class="key key--vol"></i>';
    app.setAttribute('aria-hidden', 'true'); sys.setAttribute('aria-hidden', 'true');
    chrome.append(bz, glass); ps.append(app, sys); dev.append(chrome, ps); p.append(dev);
    return { p, chrome, app, sys };
  }
  const P = [phone(), phone(), phone()];
  P.forEach(ph => row.append(ph.p)); /* attached while composing, so card heights can be measured */
  const src = P[0];
  SZ.renderScreen(src.app); SZ.renderSystem(src.sys);
  $('.sys__status', src.sys).classList.remove('pre');
  src.p.setAttribute('role', 'img'); src.p.setAttribute('aria-label', 'Axis Bank Invoicing app, All Invoices screen, built with Subzero');

  /* ---------- the two extra screens: clones of rendered parts, nothing new ---------- */
  const sBar = $('.app-top', src.app), sHead = $('.app-title', src.app), sList = $('.app-list', src.app), sFab = $('.app-fab', src.app), sCards = $$('.app-card', src.app);
  const SPEC = [null, { cards: [0] }, { cards: [2, 4] }];
  const parts = []; /* { fam, scr, src, dest, flySrc, n } ; fam: 0 app bar, 1 page header, 2 cards, 3 banner, 4 action button */
  [1, 2].forEach(i => {
    const a = P[i].app, add = (fam, s, d, o) => { d.classList.add('h3-part'); parts.push(Object.assign({ fam, scr: i, src: s, dest: d }, o)); return d; };
    [...src.sys.children].forEach(c => P[i].sys.append(clone(c)));
    add(0, sBar, a.appendChild(clone(sBar)));
    const hd = a.appendChild(clone(sHead)); $('[data-xk="title-text"]', hd).textContent = TITLES[i]; add(1, sHead, hd);
    const list = a.appendChild(strip(sList.cloneNode(false))); let top = 144;
    SPEC[i].cards.forEach(k => {
      const sc = sCards[k], c = list.appendChild(clone(sc)), rem = $('.rem', c);
      c.style.top = top + 'px'; top += sc.offsetHeight;
      add(2, sc, c, { noRem: true });
      if (rem) add(3, $('.rem', sc), rem);
    });
    P[i].bottom = top;
    add(4, sFab, a.appendChild(clone(sFab)));
  });
  /* counts come from the DOM: instances of the eight families, owned by the part they travel with */
  parts.forEach(p => { p.n = [p.dest, ...$$('[data-comp]', p.dest)].filter(x => COUNTED.includes(x.dataset.comp) && x.closest('.h3-part') === p.dest).length; });
  const TOTAL = parts.reduce((s, p) => s + p.n, 0);
  const have = new Set($$('[data-comp]', src.app).concat($$('[data-comp]', src.sys)).map(x => x.dataset.comp));
  const novel = new Set();
  [1, 2].forEach(i => $$('[data-comp]', P[i].app).concat($$('[data-comp]', P[i].sys)).forEach(x => { if (!have.has(x.dataset.comp)) novel.add(x.dataset.comp); }));
  zEl.textContent = novel.size; if (novel.size) console.warn('hero3: new components on screens 2 and 3', [...novel]);

  const items = P.map((ph, i) => {
    const it = el('div', 'h3-item'), lab = el('span', 'h3-lab'), slot = el('div', 'h3-slot');
    lab.textContent = TITLES[i]; slot.dataset.h3 = i + 1;
    if (i) { const w = el('span', 'h3-wire'); w.setAttribute('aria-hidden', 'true'); slot.append(w); ph.wire = w; }
    slot.append(ph.p); it.append(lab, slot); row.append(it); ph.item = it; ph.slot = slot;
    return it;
  });

  /* ---------- theme: the phones follow the site theme ---------- */
  const paintTheme = () => { const t = SZ.theme ? SZ.theme() : 'light'; $$('.h3-th').forEach(n => { SZ.THEMES.forEach(x => n.removeAttribute('data-' + x.id)); n.setAttribute('data-' + t, ''); }); };
  paintTheme(); document.addEventListener('sz:theme', paintTheme);

  /* ---------- geometry: all of it from the 12-column grid, measured on build and resize only ---------- */
  let G = null;
  const tally = n => { if (nEl.textContent !== String(n)) nEl.textContent = n; };
  const animated = () => [openEl, ...$$('.btn', openEl), landEl, foot, capEl, cue, ...items, ...P.map(p => p.p), ...P.slice(1).flatMap(p => [p.wire, p.chrome, p.sys]), ...parts.map(p => p.dest)];

  function build() {
    const vw = H.clientWidth, vh = innerHeight, compact = innerWidth < 900, rm = RMQ.matches && !FRAME;
    unmount();
    root.classList.toggle('h3-c', compact); root.classList.toggle('h3-r', !compact && rm);
    H.classList.toggle('h3-dsec', !compact && !rm);
    root.style.setProperty('--h3-vh', vh + 'px');
    gsap.set(animated(), { clearProps: 'transform,opacity,visibility' });
    G = { compact, rm, vw, vh };
    if (compact) {
      const S = Math.min(vw - 48, 360) / 380;
      root.style.setProperty('--h3-S', S.toFixed(4));
      const crops = [473, 10 + P[1].bottom, 10 + P[2].bottom];
      items.forEach((it, i) => { it.style.cssText = ''; $('.h3-slot', it).style.setProperty('--h3-crop', crops[i]); });
      [openEl, landEl, foot].forEach(n => { n.style.cssText = ''; });
      P.forEach(p => gsap.set(p.p, { x: 0, y: 0, scale: S, transformOrigin: '0 0' }));
      foot.style.top = ''; tally(TOTAL);
      reveals(!rm && !RMQ.matches);
      H.classList.remove('js-pending', 'hero-static');
      return;
    }
    const NAV = parseFloat(getComputedStyle(H).getPropertyValue('--nav-h')) || 64;
    const M = Math.max(32, (vw - 1200) / 2), W = vw - 2 * M, col = (W - 264) / 12, pitch = col + 24;
    const colL = n => M + (n - 1) * pitch, colR = n => colL(n) + col;
    const S = Math.max(.2, (vh - 380) / 820), s1 = Math.min(660, vh - NAV - 48) / 820;
    let pp = 3 * pitch; if (380 * S + 48 > pp) pp = 4 * pitch;
    const cx = [vw / 2 - pp, vw / 2, vw / 2 + pp];
    root.style.setProperty('--h3-S', S.toFixed(5));
    const lead = rm ? openEl : landEl, landTop = NAV + 40;
    lead.style.top = landTop + 'px';
    const top = landTop + lead.offsetHeight + 32, footTop = top + 820 * S + 28;
    items.forEach((it, i) => { it.style.left = (cx[i] - 190 * S) + 'px'; it.style.top = top + 'px'; });
    foot.style.top = footTop + 'px';
    if (!rm) {
      openEl.style.left = colL(1) + 'px'; openEl.style.width = (colR(5) - colL(1)) + 'px';
      openEl.style.top = (NAV + (vh - NAV - openEl.offsetHeight) / 2) + 'px';
    }
    const cx1 = (colL(7) + colR(10)) / 2, y1 = NAV + (vh - NAV - 820 * s1) / 2, L0 = cx[0] - 190 * S;
    Object.assign(G, { S, s1, top, footTop, M, col, pitch, pp, cx, NAV, L0,
      f1: { x: cx1 - 190 * s1 - L0, y: y1 - top, s: s1 }, f3: { x: 0, y: 0, s: S },
      dock: { x: -190 * (s1 - S), y: y1 - top, s: s1 } });
    /* the section after the hero: copy in columns 7-12, the phone's landing x carried on, so the move is one continuous object */
    dsec.style.setProperty('--h3-vh', vh + 'px'); dsec.style.setProperty('--h3-hl', colL(7) + 'px'); dsec.style.setProperty('--h3-hw', (colR(12) - colL(7)) + 'px'); dsec.style.setProperty('--h3-nav', NAV + 'px');
    Object.assign(dslot.style, { left: L0 + 'px', top: top + 'px', width: 380 * S + 'px', height: 820 * S + 'px' });
    setFrame(FRAME || (rm ? 3 : 1));
    if (!FRAME && !rm) mount();
    H.classList.remove('js-pending', 'hero-static');
  }

  /* ---------- motion: one timeline (100 units = the whole scrub), scrubbed 0.6 ---------- */
  const dsec = $('#dsec'), dslot = $('#dsecSlot');
  const cnt = { v: 0 }, hl = el('div', 'h3-hl'), hlLine = el('i'), hlTag = el('b');
  hl.setAttribute('aria-hidden', 'true'); hl.append(hlLine, hlTag); stage.append(hl);
  let tl = null, sts = [], docked = false, hover = null;
  const dock = on => {
    if (on === docked) return; docked = on;
    (on ? dslot : P[0].slot).appendChild(src.p);
    if (on) gsap.set(items[0], { y: 0 });
  };
  function unmount() {
    sts.forEach(s => s.kill()); sts = [];
    if (tl) { tl.kill(); tl = null; }
    dock(false); hideLine(); fly.textContent = '';
    if (rvIO) { rvIO.disconnect(); rvIO = null; } root.classList.remove('h3-rv');
    $$('.h3-in', root).forEach(n => n.classList.remove('h3-in'));
  }

  function mount() {
    setFrame(3); /* park at the landing pose, then measure source and destination rects once */
    const sr = stage.getBoundingClientRect(), S = G.S, vh = G.vh, rel = (e, r) => { const b = e.getBoundingClientRect(); return { x: b.left - r.left, y: b.top - r.top }; };
    const fl = parts.map(p => {
      const f = clone(p.src), a = rel(p.src, sr), b = rel(p.dest, sr);
      if (p.fam === 2) $$('.rem', f).forEach(r => r.remove());
      f.classList.add('h3-fl');
      Object.assign(f.style, { left: '0', top: '0', right: 'auto', bottom: 'auto', width: p.src.offsetWidth + 'px', height: p.src.offsetHeight + 'px' });
      fly.append(f); gsap.set(f, { x: a.x, y: a.y, scale: S, transformOrigin: '0 0', autoAlpha: 0 });
      return { f, a, b };
    });
    setFrame(1);
    const E = { out: 'power3.out', io: 'power3.inOut' };
    tl = gsap.timeline({ paused: true, defaults: { immediateRender: false } });
    tl.eventCallback('onUpdate', () => { tally(Math.round(cnt.v)); });
    /* 0-18 hold, with the scroll cue leaving first */
    tl.fromTo(cue, { autoAlpha: 1 }, { autoAlpha: 0, duration: 5, ease: E.out }, 2);
    /* 18-40 the original moves left; the opening copy leaves; two empty slots draw in */
    tl.fromTo(openEl, { opacity: 1, x: 0 }, { opacity: 0, x: -32, duration: 10, ease: E.io }, 18);
    tl.fromTo($$('.btn', openEl), { autoAlpha: 1 }, { autoAlpha: 0, duration: 4, ease: E.out }, 18);
    tl.fromTo(P[0].p, { x: G.f1.x, y: G.f1.y, scale: G.f1.s }, { x: 0, y: 0, scale: S, duration: 22, ease: E.io }, 18);
    [1, 2].forEach(i => {
      tl.fromTo(items[i], { autoAlpha: 0, y: 12 }, { autoAlpha: 1, y: 0, duration: 9, ease: E.out }, 25 + (i - 1) * 2);
    });
    tl.fromTo(foot, { autoAlpha: 0 }, { autoAlpha: 1, duration: 4, ease: E.out }, 35);
    /* 40-80 parts travel one family at a time, 0.6 units apart inside a family; the source keeps its copy */
    const FAM = 5, step = 8, dur = 5.2; let cum = 0; const seen = [0, 0, 0, 0, 0];
    for (let fam = 0; fam < FAM; fam++) parts.forEach((p, k) => {
      if (p.fam !== fam) return;
      const t0 = 40 + fam * step + seen[fam]++ * .6, t1 = t0 + dur, q = fl[k];
      cum += p.n;
      tl.set(q.f, { autoAlpha: 1 }, t0);
      tl.fromTo(q.f, { x: q.a.x, y: q.a.y }, { x: q.b.x, y: q.b.y, duration: dur, ease: E.io }, t0);
      tl.set(p.dest, { opacity: 1 }, t1); tl.set(q.f, { autoAlpha: 0 }, t1);
      tl.set(cnt, { v: cum }, t1);
    });
    /* the empty phones become real glass as the parts arrive */
    [1, 2].forEach(i => {
      tl.fromTo([P[i].chrome, P[i].sys], { opacity: 0 }, { opacity: 1, duration: 6, ease: E.out }, 74);
      tl.fromTo(P[i].wire, { opacity: 1 }, { opacity: 0, duration: 6, ease: E.out }, 74);
    });
    /* 80-90 landing copy and caption; 84-90 is the hold */
    tl.fromTo(landEl, { autoAlpha: 0 }, { autoAlpha: 1, duration: 4, ease: E.out }, 80);
    tl.fromTo(capEl, { opacity: 0 }, { opacity: 1, duration: 3, ease: E.out }, 81);
    /* 90-100 the side phones leave, the original grows into the next section's place */
    tl.fromTo([landEl, foot], { autoAlpha: 1 }, { autoAlpha: 0, duration: 3, ease: E.out }, 90);
    tl.fromTo(items[2], { x: 0 }, { x: G.vw - parseFloat(items[2].style.left) + 40, duration: 8, ease: E.io }, 90);
    tl.fromTo(items[1], { x: 0 }, { x: G.vw - parseFloat(items[1].style.left) + 40, duration: 8, ease: E.io }, 91.5);
    tl.fromTo(P[0].p, { x: 0, y: 0, scale: S }, { x: G.dock.x, y: G.dock.y, scale: G.dock.s, duration: 10, ease: E.io }, 90);
    tl.set(cnt, { v: cum }, 100);

    const pinLen = () => 2.16 * innerHeight; /* the stage unpins at 90% of the 2.4 x vh scrub */
    sts.push(ScrollTrigger.create({ trigger: stage, start: 'top top', end: () => '+=' + pinLen(), pin: true, pinSpacing: true, invalidateOnRefresh: true }));
    sts.push(ScrollTrigger.create({ trigger: root, start: 'top top', end: () => '+=' + 2.4 * innerHeight, animation: tl, scrub: .6, invalidateOnRefresh: true,
      onUpdate: s => { const p = s.progress; if (hover && (p < .8 || p > .895)) hideLine(); } }));
    /* after the unpin the page scrolls one viewport before #dsec sits at the top: hold the phone still in the viewport, then move the same node into #dsecSlot */
    const carry = s => {
      const d = Math.min(1, Math.max(0, s.progress)) * innerHeight;
      if (s.progress >= 1) dock(true); else { dock(false); gsap.set(items[0], { y: d }); }
    };
    sts.push(ScrollTrigger.create({ trigger: dsec, start: 'top bottom', end: 'top top', invalidateOnRefresh: true, onUpdate: carry, onRefresh: carry }));
  }

  /* ---------- signature detail: hover a part on screen 2 or 3, one hairline to its source ---------- */
  function hideLine() { hover = null; gsap.killTweensOf([hl, hlLine]); gsap.to(hl, { opacity: 0, duration: .12, overwrite: true }); }
  function showLine(t) {
    const own = t.closest('.h3-part'); if (!own) return;
    const P2 = parts.find(p => p.dest === own); if (!P2) return;
    const dl = [own, ...$$('*', own)], sl = [P2.src, ...$$('*', P2.src)], s = sl[dl.indexOf(t)];
    if (!s || hover === t) return; hover = t;
    const r = stage.getBoundingClientRect(), a = s.getBoundingClientRect(), b = t.getBoundingClientRect();
    const ax = a.right - r.left, ay = a.top + a.height / 2 - r.top, bx = b.left - r.left, by = b.top + b.height / 2 - r.top;
    const L = Math.hypot(bx - ax, by - ay);
    hlLine.style.width = L + 'px'; hlTag.textContent = t.dataset.comp;
    gsap.set(hl, { x: ax, y: ay, rotation: Math.atan2(by - ay, bx - ax) * 180 / Math.PI, transformOrigin: '0 0' });
    gsap.set(hlTag, { x: L / 2, xPercent: -50, yPercent: -50, rotation: -Math.atan2(by - ay, bx - ax) * 180 / Math.PI });
    gsap.killTweensOf(hl); gsap.set(hl, { opacity: 1 });
    gsap.fromTo(hlLine, { scaleX: 0 }, { scaleX: 1, duration: .28, ease: 'power3.out', overwrite: true });
  }
  row.addEventListener('mouseover', e => {
    if (!tl || !sts[1] || sts[1].progress < .8 || sts[1].progress > .895) return;
    const slot = e.target.closest('.h3-slot'); if (!slot || slot.dataset.h3 === '1') return;
    const t = e.target.closest('[data-comp]'); if (t && slot.contains(t)) showLine(t);
  });
  row.addEventListener('mouseout', e => { if (!e.relatedTarget || !row.contains(e.relatedTarget) || !e.relatedTarget.closest('[data-comp]')) hideLine(); });

  /* ---------- compact: one-time reveals ---------- */
  let rvIO = null;
  function reveals(on) {
    if (!on || !('IntersectionObserver' in window)) return;
    root.classList.add('h3-rv');
    rvIO = new IntersectionObserver(es => es.forEach(e => { if (e.isIntersecting) { e.target.classList.add('h3-in'); rvIO.unobserve(e.target); } }), { rootMargin: '0px 0px -12% 0px' });
    [...items.slice(1), foot].forEach(n => rvIO.observe(n));
  }

  /* ---------- #dsec on desktop: the theme switch, no bounce ---------- */
  const sw = el('div', 'h3-themes');
  sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', 'Phone screen theme');
  SZ.THEMES.forEach(t => { const b = el('button'); b.type = 'button'; b.dataset.t = t.id; b.textContent = t.label; b.addEventListener('click', () => SZ.setTheme(t.id)); sw.append(b); });
  $('#dsecHead').append(sw);
  const markTheme = () => [...sw.children].forEach(b => b.setAttribute('aria-pressed', String(b.dataset.t === (SZ.theme ? SZ.theme() : 'light'))));
  markTheme(); document.addEventListener('sz:theme', markTheme);
  cue.addEventListener('click', () => scrollBy({ top: innerHeight * .6, behavior: RMQ.matches ? 'auto' : 'smooth' }));

  /* a still frame: 1 opening, 2 turning point (half filled), 3 landing */
  function setFrame(f) {
    const on = gsap.set.bind(gsap), r = G.rm, f1 = f === 1, f2 = f === 2, f3 = f === 3;
    on(openEl, { opacity: f1 || r ? 1 : 0 }); on($$('.btn', openEl), { autoAlpha: f1 || r ? 1 : 0 });
    on(landEl, { autoAlpha: f3 && !r ? 1 : 0 });
    on(foot, { autoAlpha: f1 ? 0 : 1 }); on(capEl, { opacity: f3 ? 1 : 0 });
    on(cue, { autoAlpha: f1 ? 1 : 0 });
    on([items[1], items[2]], { autoAlpha: f1 ? 0 : 1 });
    on([P[1].wire, P[2].wire], { opacity: f3 ? 0 : 1 });
    on([P[1].chrome, P[2].chrome, P[1].sys, P[2].sys], { opacity: f3 ? 1 : 0 });
    const shown = p => f3 || (f2 && p.fam <= 2);
    parts.forEach(p => on(p.dest, { opacity: shown(p) ? 1 : 0 }));
    const s = f1 ? G.f1 : G.f3;
    on(P[0].p, { x: s.x, y: s.y, scale: s.s, transformOrigin: '0 0' });
    on([P[1].p, P[2].p], { x: 0, y: 0, scale: G.S, transformOrigin: '0 0' });
    tally(parts.filter(shown).reduce((t, p) => t + p.n, 0));
  }

  let rt;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 180); });
  RMQ.addEventListener('change', build);
  try { build(); } catch (err) { console.error('hero3 build failed', err); H.classList.remove('js-pending'); H.classList.add('hero-static'); }
  if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(build);
  SZ.hero3 = { parts, items, P, get G() { return G; }, TOTAL, novel, setFrame };
})();
