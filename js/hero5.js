/* Subzero Hero 5 (?hero=5): "One Name". Mounted by the loader in index.html in place of hero.js; hero.js and hero2.js are untouched.
   One source phone (SZ.renderScreen). Marks, connectors and compact crops are drawn from that phone's real data-token / data-comp elements. */
(function () {
  const H = document.documentElement;
  if (!H.classList.contains('h5')) return;
  gsap.registerPlugin(ScrollTrigger);
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const RMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const FRAME = +((location.search.match(/[?&]frame=([123])\b/) || [])[1] || 0); /* &frame=1|2|3 holds a still */
  const ALT = /[?&]headline=b\b/.test(location.search);
  const root = $('#hero5'), stage = $('#h5Stage'), poster = $('#h5Poster'), openEl = $('#h5Open'), landEl = $('#h5Land'),
    lines = $('#h5Lines'), namesEl = $('#h5Names'), slot = $('#h5Slot'), rows = $('#h5Rows'), cue = $('#h5Cue');
  const el = (t, c) => { const n = document.createElement(t); if (c) n.className = c; return n; };
  const KEEP = /^(data-comp|data-token)$/;
  const strip = n => { [n, ...n.querySelectorAll('*')].forEach(x => [...x.attributes].forEach(a => { if (a.name === 'id' || a.name === 'tabindex' || (a.name.indexOf('data-') === 0 && !KEEP.test(a.name))) x.removeAttribute(a.name); })); return n; };
  $$('[data-ic]', root).forEach(e => { e.innerHTML = SZ.icon(e.dataset.ic); });
  if (ALT) { $$('#h5Title span').forEach((s, i) => { s.textContent = ['Say it once.', 'Build it once.'][i % 2]; }); }

  /* decisions: [phrase, who says it, mono?]; names checked against data-token / data-comp below */
  const DEC = [
    { key: 'actionPrimary', kind: 'TOKEN', sel: '[data-token~="--ds-colour-actionPrimary"]', ph: [['Axis burgundy', 'design'], ['#97144D', 'code', 1], ['the main red', 'product']] },
    { key: 'bitterCold', kind: 'TOKEN', sel: '[data-token~="--ds-spacing-bitterCold"]', ph: [['16px', 'design'], ['the usual gap', 'product'], ['padding-md', 'code', 1]] },
    { key: 'quickFreeze', kind: 'TOKEN', sel: '[data-token~="--ds-radius-quickFreeze"]', ph: [['4px', 'design'], ['slightly rounded', 'product'], ['radius-sm', 'code', 1]] },
    { key: 'StatusChip', kind: 'COMPONENT', sel: '[data-comp="StatusChip"]', ph: [['that red label', 'product'], ['OverdueTag', 'code'], ['status pill', 'design']] }
  ];
  /* poster: [decision, phrase, column, y fraction of vh, size] */
  const POS = [[0, 0, 1, .19, 28], [0, 1, 9, .40, 14], [0, 2, 11, .24, 20], [1, 0, 3, .39, 14], [1, 1, 1, .50, 20], [1, 2, 1, .82, 14],
    [2, 0, 4, .72, 16], [2, 1, 2, .63, 24], [2, 2, 11, .63, 14], [3, 0, 9, .52, 28], [3, 1, 9, .86, 24], [3, 2, 10, .74, 18]];
  const phrases = POS.map(([d, p, col, y, size]) => {
    const [t, who, mono] = DEC[d].ph[p], n = el('span', 'h5-ph' + (mono ? ' mono' : ''));
    n.innerHTML = `${t}<i>${who}</i>`; n.style.fontSize = Math.round(size * 1.25) + 'px'; poster.append(n);
    return { el: n, d, p, fs: Math.round(size * 1.25), col, y };
  });

  /* ---------- the one phone ---------- */
  const phone = el('div', 'h5-phone');
  phone.innerHTML = '<div class="device"><div class="bezel"><i class="key key--pwr"></i><i class="key key--vol"></i></div><div class="screen h5-th"><div class="app" aria-hidden="true"></div><div class="sys" aria-hidden="true"></div></div><svg class="h5-marks" aria-hidden="true" focusable="false" viewBox="0 0 380 820"></svg></div>';
  phone.setAttribute('role', 'img'); phone.setAttribute('aria-label', 'Axis Bank Invoicing app, All Invoices screen, built with Subzero');
  slot.append(phone);
  const scr = $('.screen', phone), app = $('.app', phone), marksEl = $('.h5-marks', phone);
  SZ.renderScreen(app); SZ.renderSystem($('.sys', phone)); $('.sys__status', phone).classList.remove('pre');
  const card0 = $('.app-card', app), chip0 = $('[data-comp="StatusChip"]', app), bar0 = $('.app-top', app);
  DEC.forEach((d, i) => { d.n = $$(d.sel, scr).length; if (!d.n) console.warn('hero5: no element carries', d.key); });

  /* mark geometry, as offsets (no transform involved) */
  const chipR = { x: card0.offsetLeft + chip0.offsetLeft, y: card0.offsetTop + chip0.offsetTop, w: chip0.offsetWidth, h: chip0.offsetHeight };
  const T = [{ x: 0, y: 0, w: 360, h: 88 }, { x: 0, y: card0.offsetTop, w: 360, h: card0.offsetHeight }, chipR, chipR];
  const MK = (i, r, dx, dy) => {
    const x = r.x + dx, y = r.y + dy;
    if (i === 0) return `<rect class="h5-mk bar" x="${x + 6}" y="${y + 6}" width="${r.w - 12}" height="${r.h - 12}"/>`;
    if (i === 1) { const m = y + 35; return `<path class="h5-mk" d="M${x} ${m}H${x + 16}M${x} ${m - 4}V${m + 4}M${x + 16} ${m - 4}V${m + 4}"/>`; }
    if (i === 2) return `<path class="h5-mk" d="M${x - 3} ${y + 12}V${y + 4}A7 7 0 0 1 ${x + 4} ${y - 3}H${x + 12}"/>`;
    return `<rect class="h5-mk" x="${x - 3}" y="${y - 3}" width="${r.w + 6}" height="${r.h + 6}" rx="7"/>`;
  };
  marksEl.innerHTML = DEC.map((d, i) => MK(i, T[i], 10, 10)).join('');
  const mk = [...marksEl.children];

  /* names and routes */
  const chars = s => [...s].map(c => `<span>${c === ' ' ? '&nbsp;' : c}</span>`).join('');
  const NC = [];
  const names = DEC.map((d, i) => {
    const b = el('button', 'h5-nm'), [pt, , pm] = d.ph[0]; b.type = 'button';
    b.setAttribute('aria-label', `${d.key}, ${d.kind.toLowerCase()}, ${d.n} ${d.n === 1 ? 'use' : 'uses'} on this screen`);
    b.innerHTML = `<span class="h5-m"><b aria-hidden="true">${chars(d.key)}</b><span class="h5-ro${pm ? ' mono' : ''}" aria-hidden="true">${chars(pt)}</span></span><i aria-hidden="true">${d.kind}</i><span class="h5-n" aria-hidden="true">${d.n} ${d.n === 1 ? 'use' : 'uses'}</span>`;
    namesEl.append(b); NC.push({ nm: $$('b > span', b), ro: $$('.h5-ro > span', b), roEl: $('.h5-ro', b), tag: $('i', b), n: $('.h5-n', b) });
    return b;
  });
  /* one dotted route per name: out, down a private lane, then a stub to every element that uses it */
  const seg = (v, c) => { const d = el('div', 'h5-sg' + (v ? ' v' : '') + (c ? ' ' + c : '')); lines.append(d); return d; };
  const LB = DEC.map(() => ({ h: seg(), v: seg(1), st: [], dt: [], all: [] }));
  const route = (r, x0, y0, lx, ts) => {
    const ys = ts.map(t => t.y), lo = Math.min(y0, ...ys), hi = Math.max(y0, ...ys), set = gsap.set;
    while (r.st.length < ys.length) { r.st.push(seg()); r.dt.push(seg(0, 'dt')); }
    set(r.h, { x: x0, y: y0, width: lx - x0, transformOrigin: '0 0' });
    set(r.v, { x: lx, y: lo, height: hi - lo, transformOrigin: `0 ${(y0 - lo) / Math.max(1, hi - lo) * 100}%` });
    ts.forEach((t, k) => { set(r.st[k], { x: lx, y: t.y, width: t.x - lx, transformOrigin: '0 0' }); set(r.dt[k], { x: t.x, y: t.y }); });
    r.all = [r.h, r.v, ...r.st, ...r.dt];
  };

  /* icy backdrop plus drifting token chips and flakes with their own parallax */
  const bgEl = el('div', 'h5-bg'), fls = el('div', 'h5-fls');
  bgEl.setAttribute('aria-hidden', 'true'); fls.setAttribute('aria-hidden', 'true');
  const FL = [[5, 20, 'strokeDefault', 70], [86, 14, 'surfaceBackground', 110], [90, 84, 'typoPrimary', 60], [3, 82, 'surfaceBackground', 90],
    [31, 9, 14, 50], [47, 90, 10, 120], [74, 8, 18, 80], [80, 92, 8, 40], [17, 57, 8, 100], [95, 50, 12, 70], [66, 70, 6, 130]];
  FL.forEach(([x, y, k, d]) => {
    const f = el('span', typeof k === 'string' ? 'h5-fl chip' : 'h5-fl snow');
    f.style.left = x + '%'; f.style.top = y + '%'; f.dataset.d = d;
    if (typeof k === 'string') f.textContent = k;
    else {
      f.style.setProperty('--s', k * 2 + 'px');
      const arm = a => `<path transform="rotate(${a})" d="M0 0V-10M0-6L-3-9M0-6L3-9M0-3L-2-5M0-3L2-5"/>`, six = [0, 60, 120, 180, 240, 300].map(arm).join('');
      f.innerHTML = `<svg viewBox="-12 -12 24 24" fill="none" stroke="currentColor" stroke-linecap="round"><g opacity=".35" transform="translate(1.2 1.6)">${six}</g><g>${six}</g></svg>`;
    }
    fls.append(f);
  });
  stage.prepend(fls); stage.prepend(bgEl);
  const flEls = [...fls.children];

  const landKids = [...landEl.children];

  /* theme switch */
  const switches = [], ICO = { light: '<circle cx="8" cy="8" r="3"/><path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.4 1.4M11.6 11.6L13 13M3 13l1.4-1.4M11.6 4.4L13 3"/>', dark: '<path d="M13.5 9.5A5.5 5.5 0 0 1 6.5 2.5a5.5 5.5 0 1 0 7 7z"/>', highcontrast: '<circle cx="8" cy="8" r="6"/><path d="M8 2a6 6 0 0 1 0 12z" fill="currentColor"/>' };
  const makeSwitch = () => {
    const sw = el('div', 'h5-themes');
    sw.setAttribute('role', 'group'); sw.setAttribute('aria-label', 'Phone screen theme');
    SZ.THEMES.forEach(t => { const b = el('button'); b.type = 'button'; b.dataset.t = t.id; b.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true">${ICO[t.id] || ''}</svg>${t.label}`; b.addEventListener('click', () => SZ.setTheme(t.id)); sw.append(b); });
    switches.push(sw); return sw;
  };
  const markTheme = () => { const cur = SZ.theme ? SZ.theme() : 'light'; switches.forEach(sw => { [...sw.children].forEach((b, i) => { const on = b.dataset.t === cur; b.setAttribute('aria-pressed', String(on)); if (on) sw.style.setProperty('--i', i); }); }); };

  /* the phone follows the site theme */
  const paintTheme = () => { const t = SZ.theme ? SZ.theme() : 'light'; $$('.h5-th').forEach(n => { SZ.THEMES.forEach(x => n.removeAttribute('data-' + x.id)); n.setAttribute('data-' + t, ''); }); };
  paintTheme(); document.addEventListener('sz:theme', paintTheme);

  /* compact / reduced motion: four rows with a crop of where each name lives */
  const CROPS = [{ s: bar0, v: [0, 0, 360, 88] }, { s: card0, v: [0, 0, 360, 76] }, { s: card0, v: [168, 32, 192, 48] }, { s: card0, v: [168, 32, 192, 48] }];
  function crop(i, cs) {
    const { s, v } = CROPS[i], box = el('div', 'h5-crop'), a = el('div', 'app h5-th'), c = strip(s.cloneNode(true));
    box.setAttribute('aria-hidden', 'true'); box.style.width = v[2] * cs + 'px'; box.style.height = v[3] * cs + 'px';
    a.style.cssText = `width:360px;height:820px;transform:translate(${-v[0] * cs}px,${-v[1] * cs}px) scale(${cs})`;
    if (s === card0) c.style.top = '0';
    a.append(c); box.append(a);
    const r = i === 1 ? T[1] : T[i], svg = `<svg width="${v[2] * cs}" height="${v[3] * cs}" viewBox="${v.join(' ')}" style="--h5-k:${cs}">${MK(i, i === 0 ? r : i === 1 ? { x: 0, y: 0, w: 360, h: 130 } : { x: chipR.x - card0.offsetLeft, y: chipR.y - card0.offsetTop, w: chipR.w, h: chipR.h }, 0, 0).replace('h5-mk', 'h5-mk on')}</svg>`;
    box.insertAdjacentHTML('beforeend', svg);
    return box;
  }
  function buildRows(cs) {
    rows.textContent = '';
    DEC.forEach((d, i) => {
      const li = el('li', 'h5-row');
      li.innerHTML = `<p class="h5-row-ph">${d.ph.map(p => `<span class="${p[2] ? 'mono' : ''}">${p[0]}<i>${p[1]}</i></span>`).join('')}</p><p class="h5-row-nm"><svg viewBox="0 0 20 20" aria-hidden="true"><path d="M3 10h13M11 5l5 5-5 5"/></svg><b>${d.key}</b><i>${d.kind}</i></p>`;
      li.append(crop(i, cs)); rows.append(li);
    });
  }

  /* geometry: 12-column grid, measured on build and resize only */
  let G = null;
  const animated = () => [openEl, landEl, cue, phone, slot, ...landKids, ...phrases.map(p => p.el), ...phrases.map(p => $('i', p.el)), ...names, ...LB.flatMap(l => l.all), ...NC.flatMap(c => [...c.nm, ...c.ro, c.roEl, c.tag, c.n]), ...mk];
  function build() {
    unmount();
    const vw = H.clientWidth, vh = innerHeight, compact = innerWidth < 900 || RMQ.matches;
    root.classList.toggle('h5-c', compact); H.classList.toggle('h5-dsec', !compact);
    root.style.setProperty('--h5-vh', vh + 'px');
    gsap.set(animated(), { clearProps: 'all' });
    [openEl, landEl, slot, cue].forEach(n => { n.style.cssText = ''; });
    G = { compact, vw, vh };
    if (compact) {
      const cs = Math.min(1, (vw - 48) / 380);
      root.style.setProperty('--h5-cs', cs.toFixed(4)); root.style.setProperty('--h5-S', cs.toFixed(4));
      slot.append(phone); gsap.set(phone, { x: 0, y: 0, scale: cs, transformOrigin: '0 0' });
      buildRows(cs);
      H.classList.remove('js-pending', 'hero-static');
      return;
    }
    rows.textContent = '';
    const NAV = parseFloat(getComputedStyle(H).getPropertyValue('--nav-h')) || 64;
    const M = Math.max(32, (vw - 1200) / 2), W = vw - 2 * M, col = (W - 264) / 12, pitch = col + 24, colL = n => M + (n - 1) * pitch, colR = n => colL(n) + col;
    let s = Math.min(660, vh - NAV - 48) / 820; s = Math.min(s, (4 * col + 72 - 32) / 380);
    const PW = 380 * s, PH = 820 * s, left = vw / 2 - PW / 2, y3 = NAV + (vh - NAV - PH) / 2;
    const cw = colR(12) - colL(9), lh = Math.max(32, Math.min(60, Math.floor(cw / 6.4))), nmS = vw < 1100 ? 16 : 20;
    root.style.setProperty('--h5-S', s.toFixed(5)); root.style.setProperty('--h5-lh', lh + 'px'); root.style.setProperty('--h5-nm', nmS + 'px');
    /* opening: headline above the phone, which sits low (about 70% shows) */
    const oh = openEl.offsetHeight, base = NAV + 32 + oh + 40, y1 = Math.max(y3, base, vh - .7 * PH);
    openEl.style.top = Math.max(NAV + 24, NAV + (y1 - 40 - NAV - oh) / 2) + 'px';
    Object.assign(slot.style, { left: left + 'px', top: y3 + 'px', width: PW + 'px', height: PH + 'px' });
    slot.append(phone); gsap.set(phone, { x: 0, y: 0, scale: s, transformOrigin: '0 0' });
    /* landing: copy in cols 9-12, names in an even column at col 1 */
    const cy = y3 + PH / 2, pit = Math.min(80, (PH - 120) / 3);
    landEl.style.left = colL(9) + 'px'; landEl.style.width = cw + 'px'; landEl.style.top = Math.max(NAV + 8, cy - landEl.offsetHeight / 2) + 'px';
    /* targets measured here, never while scrolling */
    const pr = phone.getBoundingClientRect(), sr = scr.getBoundingClientRect();
    const nm = names.map((b, i) => {
      const w = b.offsetWidth, h = b.offsetHeight, by = cy + (i - 1.5) * pit;
      b.style.left = colL(1) + 'px'; b.style.top = by - h / 2 + 'px';
      /* each route ends inside its element */
      const ts = $$(DEC[i].sel, scr).map(e => { const r = e.getBoundingClientRect(); return { x: left + r.left - pr.left + Math.min(10, r.width / 2), y: r.top + r.height / 2 }; })
        .filter(t => t.y > sr.top + 6 && t.y < sr.bottom - 6).sort((a, b) => a.y - b.y || a.x - b.x)
        .filter((t, k, a) => !k || t.y - a[k - 1].y > 10).map(t => ({ x: t.x, y: y3 + t.y - pr.top }));
      route(LB[i], colL(1) + w + 14, by, left - 14 - (3 - i) * 11, ts);
      return { w, by };
    });
    cue.style.left = colL(1) + 'px'; cue.style.bottom = '28px';
    phrases.forEach(p => { p.el.style.left = colL(p.col) + 'px'; p.el.style.top = vh * p.y + 'px'; });
    const dsec = $('#dsec'), dslot = $('#dsecSlot'), sv = (k, v) => dsec.style.setProperty(k, v);
    sv('--h5-vh', vh + 'px'); sv('--h5-hl', colL(1) + 'px'); sv('--h5-hw', colR(4) - colL(1) + 'px'); sv('--h5-rl', colL(9) + 'px'); sv('--h5-nav', NAV + 'px');
    Object.assign(dslot.style, { left: left + 'px', top: y3 + 'px', width: PW + 'px', height: PH + 'px' });
    Object.assign(G, { s, y1, y3, left, nm, colL, colR, NAV, nmS });
    setFrame(FRAME || 1);
    if (!FRAME) mount();
    H.classList.remove('js-pending', 'hero-static');
  }

  /* still frames: 1 opening, 2 turning point, 3 landing */
  function setFrame(f) {
    const f2 = f === 2, f3 = f === 3, set = gsap.set.bind(gsap), res = i => f3 || (f2 && i < 2);
    set(openEl, { autoAlpha: f === 1 ? 1 : 0, y: 0 }); set(landEl, { autoAlpha: f3 ? 1 : 0 }); set(cue, { autoAlpha: f === 1 ? 1 : 0 });
    set(landKids, { autoAlpha: f3 ? 1 : 0, y: 0 });
    root.classList.toggle('h5-live', f3); live = f3;
    phrases.forEach(p => set(p.el, { autoAlpha: f === 1 || (f2 && p.d >= 2) ? 1 : 0, x: 0, y: 0, scale: 1, transformOrigin: '0 0' }));
    set(phrases.map(p => $('i', p.el)), { opacity: 1 });
    set(phone, { x: 0, y: f === 1 ? G.y1 - G.y3 : 0, scale: G.s, transformOrigin: '0 0' }); set(slot, { y: 0 });
    set(fls, { autoAlpha: f === 1 ? 0 : 1 }); set(flEls, { y: 0 });
    names.forEach((b, i) => {
      const c = NC[i], r = res(i);
      set(b, { autoAlpha: r ? 1 : 0, x: 0, y: 0 });
      set(c.nm, { yPercent: r ? 0 : 125 }); set(c.ro, { yPercent: r ? -125 : 0 }); set(c.roEl, { autoAlpha: 0 });
      set(c.tag, { opacity: r ? 1 : 0 }); set(c.n, { opacity: 0 });
      const L = LB[i];
      set(L.all, { scaleX: 1, scaleY: 1 }); set([L.h, ...L.st], { scaleX: r ? 1 : 0 }); set(L.v, { scaleY: r ? 1 : 0 }); set(L.dt, { scaleX: 1, opacity: r ? 1 : 0 });
      set(mk[i], { opacity: r ? 1 : 0 });
    });
  }

  /* ---------- motion: one timeline, 100 units = the 2.4 x vh scrub ---------- */
  const dsec = $('#dsec'), dslot = $('#dsecSlot');
  const U = .1, t = p => p * U, E = { out: 'power3.out', io: 'power3.inOut' };
  let tl = null, sts = [], docked = false, live = false, hlOn = -1;
  const dock = on => { if (on === docked) return; docked = on; (on ? dslot : slot).appendChild(phone); if (on) gsap.set(slot, { y: 0 }); };
  function unmount() {
    sts.forEach(s => s.kill()); sts = [];
    if (tl) { tl.kill(); tl = null; }
    dock(false); live = false; clearHl(true);
    root.classList.remove('h5-live');
  }
  function mount() {
    setFrame(1);
    tl = gsap.timeline({ paused: true, defaults: { immediateRender: false } });
    /* 0-15 hold; the cue leaves */
    tl.fromTo(cue, { autoAlpha: 1 }, { autoAlpha: 0, duration: t(4), ease: E.out }, t(2));
    /* 15-30 headline lifts away, phone rises */
    tl.fromTo(openEl, { autoAlpha: 1, y: 0 }, { autoAlpha: 0, y: -40, duration: t(11), ease: E.io }, t(15));
    tl.fromTo(phone, { y: G.y1 - G.y3 }, { y: 0, duration: t(15), ease: E.io }, t(15));
    tl.fromTo(fls, { autoAlpha: 0 }, { autoAlpha: 1, duration: t(10), ease: E.out }, t(12));
    const sn = flEls.filter(e => e.classList.contains('snow'));
    tl.fromTo(flEls, { y: i => +flEls[i].dataset.d }, { y: i => -flEls[i].dataset.d, duration: t(90), ease: 'none' }, 0);
    tl.fromTo(sn, { rotationX: i => 25 + i * 9, rotationY: i => -30 + i * 11, rotation: 0, transformPerspective: 260 },
      { rotationX: i => -25 - i * 9, rotationY: i => 30 - i * 11, rotation: i => (i % 2 ? 90 : -90), duration: t(90), ease: 'none' }, 0);
    /* 30-75 one decision per beat: glide, roll, route draws */
    DEC.forEach((d, i) => {
      const b = 30 + i * 11.25, n = G.nm[i], c = NC[i], ph = phrases.filter(p => p.d === i), top = n.by - .55 * G.nmS;
      ph.forEach(p => {
        const k = G.nmS / p.fs;
        tl.fromTo(p.el, { x: 0, y: 0, scale: 1 }, { x: G.colL(1) - p.el.offsetLeft, y: top - p.el.offsetTop, scale: k, duration: t(3), ease: E.io }, t(b));
        tl.fromTo($('i', p.el), { opacity: 1 }, { opacity: 0, duration: t(1.5), ease: E.out }, t(b));
        if (p.p === 0) { tl.set(p.el, { autoAlpha: 0 }, t(b + 3)); tl.set(c.roEl, { autoAlpha: 1 }, t(b + 3)); }
        else tl.fromTo(p.el, { autoAlpha: 1 }, { autoAlpha: 0, duration: t(.6), ease: E.out }, t(b + 2.4));
      });
      tl.set(names[i], { autoAlpha: 1 }, t(b + 3));
      tl.fromTo(c.ro, { yPercent: 0 }, { yPercent: -125, duration: t(3), ease: E.io, stagger: .018 }, t(b + 3));
      tl.fromTo(c.nm, { yPercent: 125 }, { yPercent: 0, duration: t(3), ease: E.io, stagger: .018 }, t(b + 3));
      tl.fromTo(c.tag, { opacity: 0 }, { opacity: 1, duration: t(1.5), ease: E.out }, t(b + 7.2));
      const L = LB[i];
      tl.fromTo(L.h, { scaleX: 0 }, { scaleX: 1, duration: t(1.4), ease: E.io }, t(b + 8));
      tl.fromTo(L.v, { scaleY: 0 }, { scaleY: 1, duration: t(1.4), ease: E.io }, t(b + 9));
      tl.fromTo(L.st, { scaleX: 0 }, { scaleX: 1, duration: t(1), ease: E.io, stagger: t(.08) }, t(b + 9.8));
      tl.fromTo(L.dt, { opacity: 0 }, { opacity: 1, duration: t(.4), ease: E.out, stagger: t(.08) }, t(b + 10.4));
      tl.fromTo(mk[i], { opacity: 0 }, { opacity: 1, duration: t(1.5), ease: E.out }, t(b + 9));
    });
    /* 75-90 landing copy arrives; 86-90 holds */
    tl.set(landEl, { autoAlpha: 1 }, t(77));
    tl.fromTo(landKids, { autoAlpha: 0, y: 20 }, { autoAlpha: 1, y: 0, duration: t(4), ease: E.out, stagger: t(.8) }, t(77));
    /* 90-100 unpin; the one phone carries into #dsec */
    tl.fromTo([...names, ...LB.flatMap(l => l.all), landEl, fls], { autoAlpha: 1 }, { autoAlpha: 0, duration: t(5), ease: E.out }, t(90));
    tl.fromTo(mk, { opacity: 1 }, { opacity: 0, duration: t(5), ease: E.out }, t(90));
    tl.set({}, {}, t(100));

    sts.push(ScrollTrigger.create({ trigger: stage, start: 'top top', end: () => '+=' + 2.16 * innerHeight, pin: true, pinSpacing: true, invalidateOnRefresh: true }));
    sts.push(ScrollTrigger.create({ trigger: root, start: 'top top', end: () => '+=' + 2.4 * innerHeight, animation: tl, scrub: .6, invalidateOnRefresh: true,
      onUpdate: s => { const on = s.progress >= .84 && s.progress < .9; if (on !== live) { live = on; root.classList.toggle('h5-live', on); if (!on) clearHl(); } } }));
    /* holder stays still while #dsec scrolls in, then the same node moves into #dsecSlot */
    const carry = s => { if (s.progress >= 1) dock(true); else { dock(false); gsap.set(slot, { y: Math.max(0, s.progress) * innerHeight }); } };
    sts.push(ScrollTrigger.create({ trigger: dsec, start: 'top bottom', end: 'top top', invalidateOnRefresh: true, onUpdate: carry, onRefresh: carry }));
  }

  /* signature detail: a name highlights every place that uses it */
  const veil = el('div', 'h5-veil'), hlG = document.createElementNS('http://www.w3.org/2000/svg', 'g');
  hlG.setAttribute('class', 'h5-hl'); marksEl.append(hlG); $('.device', phone).append(veil);
  function showHl(i) {
    if (!live || hlOn === i) return; clearHl(true); hlOn = i;
    const pr = phone.getBoundingClientRect(), sr = scr.getBoundingClientRect(), k = pr.width / 380, ox = scr.offsetLeft, oy = scr.offsetTop;
    const R = $$(DEC[i].sel, scr).map(e => e.getBoundingClientRect()).filter(r => r.width && r.height && r.bottom > sr.top && r.top < sr.bottom)
      .map(r => { const x = Math.max(r.left, sr.left), y = Math.max(r.top, sr.top), x2 = Math.min(r.right, sr.right), y2 = Math.min(r.bottom, sr.bottom); return [(x - pr.left) / k, (y - pr.top) / k, (x2 - x) / k, (y2 - y) / k]; });
    hlG.innerHTML = R.map(r => `<rect class="h5-ol o" x="${r[0] - 1}" y="${r[1] - 1}" width="${r[2] + 2}" height="${r[3] + 2}"/><rect class="h5-ol" x="${r[0]}" y="${r[1]}" width="${r[2]}" height="${r[3]}"/>`).join('');
    Object.assign(veil.style, { left: ox + 'px', top: oy + 'px', width: scr.offsetWidth + 'px', height: scr.offsetHeight + 'px', borderRadius: getComputedStyle(scr).borderRadius,
      clipPath: `path(evenodd,"M0 0H${scr.offsetWidth}V${scr.offsetHeight}H0Z${R.map(r => `M${r[0] - ox} ${r[1] - oy}h${r[2]}v${r[3]}h${-r[2]}Z`).join('')}")` });
    gsap.to([hlG, NC[i].n], { opacity: 1, duration: .18, ease: E.out, overwrite: true }); gsap.to(veil, { opacity: .3, duration: .18, ease: E.out, overwrite: true });
  }
  function clearHl(now) {
    if (hlOn < 0) return; const i = hlOn; hlOn = -1;
    gsap.to([hlG, NC[i].n, veil], { opacity: 0, duration: now ? 0 : .18, ease: E.out, overwrite: true });
  }
  names.forEach((b, i) => {
    ['pointerenter', 'focus'].forEach(ev => b.addEventListener(ev, () => showHl(i)));
    ['pointerleave', 'blur'].forEach(ev => b.addEventListener(ev, () => clearHl()));
  });

  /* #dsec note */
  const note = el('div', 'h5-note');
  note.innerHTML = `<p>Switch the theme and the names stay the same. Only the values change.</p><b>${SZ.THEMES.length}</b><span>themes, one screen</span>`;
  note.append(makeSwitch()); $('#dsec .dsec-in').append(note);
  markTheme(); document.addEventListener('sz:theme', markTheme);
  cue.addEventListener('click', () => scrollBy({ top: innerHeight * .6, behavior: RMQ.matches ? 'auto' : 'smooth' }));

  /* cursor: trail of Subzero marks (fine pointers, motion allowed) */
  if (matchMedia('(hover:hover) and (pointer:fine)').matches && !RMQ.matches) {
    const N = 18, ms = [], ps = [];
    for (let i = 0; i < N; i++) { const m = el('div', 'h5-cur'); m.setAttribute('aria-hidden', 'true'); m.innerHTML = `<svg viewBox="0 0 20 20"><path fill-rule="evenodd" d="${SZ.MARK}"/></svg>`; document.body.append(m); ms.push(m); ps.push({ x: -99, y: -99 }); }
    let mx = -99, my = -99, on = false, f = 0;
    addEventListener('pointermove', e => { mx = e.clientX; my = e.clientY; on = !(G && G.compact) && !!(e.target.closest && e.target.closest('.h5,.dsec')); if (!f && on) ps.forEach(p => { p.x = mx; p.y = my; }); }, { passive: true });
    H.addEventListener('mouseleave', () => { on = false; });
    gsap.ticker.add(time => {
      f += ((on ? 1 : 0) - f) * .12;
      if (f < .01) { f = 0; ms.forEach(m => { m.style.opacity = 0; }); return; }
      let px = mx, py = my;
      ps.forEach((p, i) => {
        p.x += (px - p.x) * (.42 - i * .015); p.y += (py - p.y) * (.42 - i * .015);
        const k = 1 - i / N, gap = Math.min(1, Math.hypot(px - p.x, py - p.y) / 5); /* a mark that has caught up fades */
        gsap.set(ms[i], { x: p.x - 9, y: p.y - 9, scale: .35 + .75 * k, rotation: time * 50 + i * 28, opacity: f * gap * k * .9 });
        px = p.x; py = p.y;
      });
    });
  }

  /* brand reveal, once per session */
  function intro() {
    const nb = $('#navBrand');
    if (FRAME || RMQ.matches || scrollY > 8 || !nb || !nb.firstChild) return;
    try { if (sessionStorage.getItem('h5-intro')) return; sessionStorage.setItem('h5-intro', '1'); } catch (e) { /* storage blocked: play it anyway */ }
    const ov = el('div', 'h5-in'), bg = el('div', 'h5-in-bg'), g = nb.cloneNode(true), r = nb.getBoundingClientRect();
    g.removeAttribute('id'); g.removeAttribute('href'); g.setAttribute('aria-hidden', 'true'); g.setAttribute('tabindex', '-1');
    Object.assign(g.style, { left: r.left + 'px', top: r.top + 'px', width: r.width + 'px' });
    ov.append(bg, g); document.body.append(ov);
    gsap.set(nb, { opacity: 0 });
    const mark = $('.nav__mark', g), word = $$('.nav__word path', g), k = Math.min(3.4, (innerWidth * .5) / r.width);
    gsap.set(g, { x: innerWidth / 2 - (r.left + r.width / 2), y: innerHeight / 2 - (r.top + r.height / 2), scale: k, transformOrigin: '50% 50%' });
    gsap.set(mark, { opacity: 0, y: 6 }); gsap.set(word, { y: 26 });
    const stop = e => { if (e.cancelable) e.preventDefault(); }, keys = e => { if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') tl2.progress(1); else stop(e); };
    ['wheel', 'touchmove'].forEach(ev => addEventListener(ev, stop, { passive: false })); addEventListener('keydown', keys); ov.addEventListener('click', () => tl2.progress(1));
    const tl2 = gsap.timeline({ onComplete() {
      ['wheel', 'touchmove'].forEach(ev => removeEventListener(ev, stop)); removeEventListener('keydown', keys);
      gsap.set(nb, { clearProps: 'opacity' }); ov.remove();
    } });
    tl2.to(mark, { opacity: 1, y: 0, duration: .5, ease: E.out }, .1)
      .to(word, { y: 0, duration: .6, ease: E.out, stagger: .05 }, .3)
      .to(g, { x: 0, y: 0, scale: 1, duration: .9, ease: E.io }, 1.7)
      .to(bg, { opacity: 0, duration: .6, ease: E.out }, 1.9);
  }
  intro();
  let rt;
  addEventListener('resize', () => { clearTimeout(rt); rt = setTimeout(build, 180); });
  RMQ.addEventListener('change', build);
  try { build(); } catch (err) { console.error('hero5 build failed', err); H.classList.remove('js-pending'); H.classList.add('hero-static'); }
  if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(build);
  SZ.hero5 = { DEC, phrases, names, get G() { return G; }, setFrame };
})();
