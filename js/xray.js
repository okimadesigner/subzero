/* X-ray inspection lens.
   The X-ray layer is NOT a drawing: it is the real screen rendered a second time by the same functions
   (SZ.renderScreen + SZ.renderSystem), restyled by css/xray.css. Geometry is identical by construction.
   All content comes from SZ.XRAY (data.js). Lens position/radius are tweened with GSAP quickTo and drive a CSS mask. */
(function () {
  const H = document.documentElement, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const UI = SZ.XRAY.ui, ELS = SZ.XRAY.els, RMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const screenEl = $('#screen'), stage = $('#stage'), panel = $('#xrayPanel'), linkSvg = $('#xrayLink'), linkPath = $('path', linkSvg), linkDot = $('circle', linkSvg), cueEl = $('#xrayCue');
  const mk = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
  const BASE_R = 96;           /* css px; smaller phones use 72 */
  const MAX_LABELS = 8;

  /* ---------- the clone ---------- */
  const layer = mk('div', 'xray-layer xray'); layer.setAttribute('aria-hidden', 'true'); layer.inert = true;
  const cApp = mk('div', 'app'), cSys = mk('div', 'sys');
  SZ.renderScreen(cApp); SZ.renderSystem(cSys);
  $$('[data-slot]', layer.appendChild(cApp)).forEach(n => n.removeAttribute('data-slot')); /* slots belong to the real phone */
  layer.appendChild(cSys);
  const hitBox = mk('div', 'xray-hit');
  const labels = Array.from({ length: MAX_LABELS }, () => mk('span', 'xl-label', '<i></i><b></b>'));
  layer.append(hitBox, ...labels);
  const wake = mk('div', 'xray-wake xray'); wake.setAttribute('aria-hidden', 'true');
  const lens = mk('div', 'xray-lens xray', '<div class="xl-ring"></div><span class="xl-xy"></span><span class="xl-name"></span>'); lens.setAttribute('aria-hidden', 'true');
  const ring = $('.xl-ring', lens), xyEl = $('.xl-xy', lens), nameEl = $('.xl-name', lens);
  screenEl.append(layer, wake, lens);

  /* ---------- state ---------- */
  let enabled = false, active = false, prepared = false, items = [], curHit = null, pinned = null, sheetMode = false, touchMode = matchMedia('(hover:none) and (pointer:coarse)').matches;
  let sr = null, S = 1, R0 = BASE_R, xs = 1, rectDirty = true, speed = 0, lastT = 0, lastPX = 0, lastPY = 0, lastRX = -99, lastRY = -99, lastRR = 0, running = false, lastXY = '';
  const L = { x: 180, y: 330, rb: BASE_R, open: 0 };   /* lens: centre, base radius (speed-adjusted), open 0..1 */
  const K = { x: 180, y: 330 };                        /* wake: lags behind the lens */
  let qx, qy, qrb, qwx, qwy;
  const mkTweens = () => {
    const d = RMQ.matches ? .01 : 1;
    qx = gsap.quickTo(L, 'x', { duration: .2 * d, ease: 'power3.out' }); qy = gsap.quickTo(L, 'y', { duration: .2 * d, ease: 'power3.out' });
    qrb = gsap.quickTo(L, 'rb', { duration: .45 * d, ease: 'power2.out' });
    qwx = gsap.quickTo(K, 'x', { duration: .7 * d, ease: 'power2.out' }); qwy = gsap.quickTo(K, 'y', { duration: .7 * d, ease: 'power2.out' });
  };
  mkTweens(); RMQ.addEventListener('change', mkTweens);

  /* ---------- geometry and token-derived measurements ---------- */
  const tokenPx = n => parseFloat(getComputedStyle(H).getPropertyValue(n)) || 0;
  function geom() {
    sr = screenEl.getBoundingClientRect(); rectDirty = false;
    S = sr.width / 360 || 1; R0 = (S < .7 ? 72 : BASE_R) / S; xs = 1 / S;
    [layer, lens, wake].forEach(n => n.style.setProperty('--xs', xs.toFixed(4)));
    lens.style.setProperty('--R0', R0.toFixed(2) + 'px'); wake.style.setProperty('--R0', R0.toFixed(2) + 'px');
  }
  function prepare() {
    if (prepared) return; prepared = true;
    /* spacing values shown in redlines are read from the tokens that the CSS uses */
    $$('.app-card', cApp).forEach(c => { c.dataset.pl = tokenPx('--ds-spacing-bitterCold'); $('.r1', c).dataset.pt = tokenPx('--ds-spacing-mild'); });
  }
  function measure() {
    prepare(); const lr = layer.getBoundingClientRect(), s = lr.width / 360 || 1;
    /* measured gaps between sibling rows (real layout, in logical px) */
    $$('.r2,.r3', cApp).forEach(row => { const p = row.previousElementSibling; if (!p) return; const g = Math.round((row.getBoundingClientRect().top - p.getBoundingClientRect().bottom) / s); row.dataset.gap = g; row.style.setProperty('--g', g); });
    $$('.app-fab', cApp).forEach(f => { f.dataset.size = Math.round(f.getBoundingClientRect().width / s); });
    items = $$('[data-comp]', layer).map(el => {
      const r = el.getBoundingClientRect(); if (!r.width || !r.height) return null;
      const x = (r.left - lr.left) / s, y = (r.top - lr.top) / s, w = r.width / s, h = r.height / s, tok = (el.dataset.token || '').split(' ').filter(Boolean), kind = el.dataset.kind;
      let label = el.dataset.xr; if (kind === 'fab') label += ` ${el.dataset.size} · ${(tok.find(t => t.includes('elevation')) || '').replace('--ds-', '')}`;
      const sw = kind === 'chip' ? (el.dataset.xk === 'tag' ? tok[0] : tok[1]) : kind === 'fab' ? tok[0] : null;
      return { el, x, y, w, h, cx: x + w / 2, cy: y + h / 2, area: w * h, key: el.dataset.xk, label, sw, near: false };
    }).filter(Boolean);
    items.forEach(it => { it.el.dataset.near = '0'; });
    navItems = items.filter(it => it.el.hasAttribute('data-nav')).sort((a, b) => a.y - b.y || a.x - b.x);
    buildList();
  }

  /* ---------- hit test: smallest element under the lens centre ---------- */
  function hitAt(x, y) {
    let best = null, ba = 1e9;
    for (const it of items) if (x >= it.x && x <= it.x + it.w && y >= it.y && y <= it.y + it.h && it.area < ba) { best = it; ba = it.area; }
    if (best) return best;
    let bd = 1e9;
    for (const it of items) { const d = Math.hypot(Math.max(it.x - x, 0, x - it.x - it.w), Math.max(it.y - y, 0, y - it.y - it.h)); if (d < bd) { bd = d; best = it; } }
    return best;
  }
  const rectDist = (it, x, y) => Math.hypot(Math.max(it.x - x, 0, x - it.x - it.w), Math.max(it.y - y, 0, y - it.y - it.h));

  /* ---------- inspector content (one component at a time) ---------- */
  const body = mk('div', 'xp-body'), head = mk('div', 'xp-head'), foot = mk('p', 'xp-foot', esc(UI.footer));
  const actions = mk('div', 'xp-actions');
  const btnInspect = mk('button', 'xp-btn'), btnCode = mk('button', 'xp-btn'), btnClose = mk('button', 'xp-btn xp-close');
  btnInspect.type = btnCode.type = btnClose.type = 'button';
  btnInspect.textContent = UI.inspect; btnInspect.setAttribute('aria-pressed', 'false'); btnInspect.title = UI.inspectHelp;
  btnCode.textContent = UI.viewCode; btnCode.setAttribute('aria-expanded', 'false');
  btnClose.textContent = '×'; btnClose.setAttribute('aria-label', UI.close);
  actions.append(btnInspect, btnCode);
  const list = mk('ul', 'xp-list'), all = mk('div', 'xp-all'); list.hidden = all.hidden = true;
  list.setAttribute('aria-label', UI.inspect);
  head.append(mk('p', 'xp-eyebrow', esc(UI.eyebrow)), btnClose);
  panel.append(head, body, list, all, foot);
  let navItems = [];

  const info = it => {
    const e = ELS[it.key], i = it.el.dataset.i, c = i != null ? { inv: SZ.INVOICES[+i], i: +i } : {}, r = f => SZ.xres(f, c);
    return { comp: r(e.c), variant: r(e.v) || '—', tokens: r(e.t) || [], type: r(e.y) || '—', state: r(e.st) || '—', a11y: r(e.a) || '—', code: r(e.k) || '' };
  };
  const tokRow = n => {
    const v = getComputedStyle(H).getPropertyValue(n).trim(), colour = n.includes('-colour-');
    const val = n.includes('-elevation-') ? v.replace(/rgba?\([^)]*\)/g, '').trim() : v;
    return `<li>${colour ? `<i class="xp-sw" style="background:var(${n})"></i>` : '<i class="xp-sw xp-sw--none"></i>'}<code>${n}</code><span>${esc(val)}</span></li>`;
  };
  const typeRow = y => {
    const cs = getComputedStyle(H), fs = cs.getPropertyValue(`--ds-typo-${y}-fontSize`).trim();
    if (!fs) return `<span>${esc(y)}</span>`;
    const px = fs.endsWith('rem') ? parseFloat(fs) * 16 : parseFloat(fs), lh = parseFloat(cs.getPropertyValue(`--ds-typo-${y}-lineHeight`)), w = cs.getPropertyValue(`--ds-typo-${y}-fontWeight`).trim();
    return `<code>${y}</code> <span>${+px.toFixed(1)} / ${Math.round(px * lh)} · ${w}</span>`;
  };
  const infoHTML = it => {
    const d = info(it), R = UI.rows;
    return `<h3 class="xp-title">${esc(d.comp)}</h3><dl>
      <dt>${R.variant}</dt><dd>${esc(d.variant)}</dd>
      ${d.tokens.length ? `<dt>${R.token}</dt><dd><ul class="xp-tokens">${d.tokens.map(tokRow).join('')}</ul></dd>` : ''}
      <dt>${R.type}</dt><dd>${/^[a-z]+[A-Z]/.test(d.type) ? typeRow(d.type) : esc(d.type)}</dd>
      <dt>${R.state}</dt><dd>${esc(d.state)}</dd>
      <dt>${R.a11y}</dt><dd>${esc(d.a11y)}</dd>
      <dt>${R.code}</dt><dd><pre><code>${esc(d.code)}</code></pre></dd></dl>`;
  };
  const idleHTML = () => `<h3 class="xp-title">${UI.title}</h3><p class="xp-idle">${esc(touchMode ? UI.idleTouch : UI.idle)}</p>`;
  let shown = null;
  function showInfo(it) {
    if (it === shown) return; shown = it;
    body.innerHTML = it ? infoHTML(it) : idleHTML();
    if (!RMQ.matches) gsap.fromTo(body.children, { autoAlpha: 0, y: 5 }, { autoAlpha: 1, y: 0, duration: .24, stagger: .02, ease: 'power2.out', overwrite: true });
  }
  showInfo(null);
  document.addEventListener('sz:theme', () => { const s = shown; shown = null; showInfo(s); if (!all.hidden) buildAll(); });

  /* keyboard list and the "View code" text listing */
  function buildList() {
    list.innerHTML = navItems.map((it, n) => { const d = info(it); return `<li><button type="button" class="xp-item" data-n="${n}">${esc(d.comp)} <span>${esc(d.a11y !== '—' ? d.a11y : d.variant)}</span></button></li>`; }).join('');
    if (!all.hidden) buildAll();
  }
  function buildAll() {
    const seen = new Set(), rows = [];
    items.forEach(it => { const d = info(it), k = it.key + '|' + d.variant + '|' + d.state; if (seen.has(k)) return; seen.add(k); rows.push(`<li><b>${esc(d.comp)}</b> · ${esc(d.variant)}<br>${esc(UI.rows.token)}: ${esc(d.tokens.join(', ') || '—')}<br>${esc(UI.rows.type)}: ${esc(d.type)} · ${esc(UI.rows.state)}: ${esc(d.state)}<br>${esc(UI.rows.a11y)}: ${esc(d.a11y)}<br><code>${esc(d.code)}</code></li>`); });
    all.innerHTML = `<h4>${esc(UI.listTitle)}</h4><ul>${rows.join('')}</ul>`;
  }

  /* ---------- placement: side column (wide desktop) or bottom sheet ---------- */
  let place = null, sheetOpen = false;
  function mount(where) {
    if (where === place) return; place = where; sheetMode = where !== 'side';
    panel.classList.toggle('is-sheet', sheetMode);
    if (!sheetMode) { $('#final').appendChild(panel); head.insertAdjacentElement('afterend', actions); actions.classList.remove('is-floating'); panel.inert = false; panel.classList.remove('is-open'); }
    else { document.body.appendChild(panel); stage.appendChild(actions); actions.classList.add('is-floating'); setSheet(false); }
    hideLink();
  }
  function setSheet(on) {
    if (!sheetMode) return; sheetOpen = on; panel.classList.toggle('is-open', on); panel.inert = !on;
    if (on) panel.setAttribute('role', 'dialog'); else panel.removeAttribute('role');
  }
  btnClose.addEventListener('click', () => { exitInspect(); setSheet(false); });
  const revealEls = () => [sheetMode ? actions : panel];

  /* ---------- connector from the component to the panel ---------- */
  function hideLink() { linkSvg.classList.remove('on'); }
  function drawLink(it) {
    if (sheetMode || !it || !active) { hideLink(); return; }
    const st = stage.getBoundingClientRect(), pr = panel.getBoundingClientRect(); if (!sr || rectDirty) geom();
    const sx = sr.left - st.left + (it.x + it.w) * S, sy = sr.top - st.top + (it.y + it.h / 2) * S, px = pr.left - st.left, py = pr.top - st.top + 30;
    const ex = Math.max(sx, sr.right - st.left + 12);
    linkPath.setAttribute('d', `M${sx.toFixed(1)} ${sy.toFixed(1)}H${ex.toFixed(1)}L${(px - 14).toFixed(1)} ${py.toFixed(1)}H${px.toFixed(1)}`);
    linkDot.setAttribute('cx', sx.toFixed(1)); linkDot.setAttribute('cy', sy.toFixed(1));
    linkSvg.classList.add('on');
    if (!RMQ.matches) { const len = linkPath.getTotalLength(); gsap.fromTo(linkPath, { strokeDasharray: len, strokeDashoffset: len }, { strokeDashoffset: 0, duration: .35, ease: 'power2.out', overwrite: true }); }
    else linkPath.style.strokeDasharray = 'none';
  }

  /* ---------- hit, labels, level of detail ---------- */
  let infoTimer = 0;
  function setHit(h) {
    curHit = h;
    if (!h) { hitBox.classList.remove('on'); nameEl.textContent = ''; hideLink(); return; }
    Object.assign(hitBox.style, { left: h.x + 'px', top: h.y + 'px', width: h.w + 'px', height: h.h + 'px' });
    hitBox.classList.add('on'); nameEl.textContent = h.label;
    clearTimeout(infoTimer); infoTimer = setTimeout(() => { if (curHit === h) { showInfo(h); drawLink(h); } }, RMQ.matches ? 0 : 70);
  }
  function refresh(force) {
    const dx = L.x - lastRX, dy = L.y - lastRY, r = L.rb * L.open;
    if (!force && dx * dx + dy * dy < 4 && Math.abs(r - lastRR) < 3) return; lastRX = L.x; lastRY = L.y; lastRR = r;
    const h = pinned || hitAt(L.x, L.y); if (h !== curHit) setHit(h);
    const cand = [];
    for (const it of items) {
      const d = rectDist(it, L.x, L.y), n = d < r * .5;
      if (n !== it.near) { it.near = n; it.el.dataset.near = n ? '1' : '0'; }
      if (d <= r * .92) cand.push({ it, d });
    }
    cand.sort((a, b) => (a.it === curHit ? -1 : b.it === curHit ? 1 : a.d - b.d || a.it.area - b.it.area));
    const fs = 10 * xs, ch = fs * .62, pad = 4 * xs, hh = fs + 4 * xs, put = [];
    for (const { it } of cand) {
      if (put.length >= MAX_LABELS) break;
      const w = it.label.length * ch + pad * 2 + (it.sw ? fs : 0);
      let lx = Math.min(Math.max(it.x, 2 * xs), 358 - w), ly = it.y - hh - 2 * xs; if (ly < xs) ly = it.y + 2 * xs;
      if (put.some(p => lx < p.x + p.w + 2 * xs && lx + w + 2 * xs > p.x && ly < p.y + hh + xs && ly + hh + xs > p.y)) continue;
      put.push({ it, x: lx, y: ly, w });
    }
    labels.forEach((el, i) => {
      const p = put[i]; if (!p) { el.classList.remove('on'); return; }
      el.style.transform = `translate3d(${p.x.toFixed(1)}px,${p.y.toFixed(1)}px,0)`; $('b', el).textContent = p.it.label;
      p.it.sw ? el.style.setProperty('--sw', `var(${p.it.sw})`) : el.style.removeProperty('--sw'); el.classList.toggle('has-sw', !!p.it.sw); el.classList.add('on');
    });
  }

  /* ---------- per-frame: only transforms and the mask variables ---------- */
  function tick() {
    const r = L.rb * L.open;
    layer.style.setProperty('--x', L.x.toFixed(1) + 'px'); layer.style.setProperty('--y', L.y.toFixed(1) + 'px'); layer.style.setProperty('--r', r.toFixed(1) + 'px');
    const sc = (r / R0).toFixed(4);
    lens.style.transform = `translate3d(${L.x.toFixed(1)}px,${L.y.toFixed(1)}px,0)`;
    ring.style.transform = `translate(-50%,-50%) scale(${sc})`;
    nameEl.style.transform = `translate(-50%,${(r + 9 * xs).toFixed(1)}px)`; xyEl.style.transform = `translate(${(r * .72 + 6 * xs).toFixed(1)}px,${(-r * .72 - 12 * xs).toFixed(1)}px)`;
    const xy = `x ${Math.round(L.x)} · y ${Math.round(L.y)}`; if (xy !== lastXY) { lastXY = xy; xyEl.textContent = xy; }
    if (!RMQ.matches) {
      const lag = Math.hypot(K.x - L.x, K.y - L.y);
      wake.style.transform = `translate3d(${K.x.toFixed(1)}px,${K.y.toFixed(1)}px,0) translate(-50%,-50%) scale(${sc})`;
      wake.style.opacity = Math.min(.9, lag / (R0 * .35)) * L.open;
    }
    refresh(false);
    if (!active && L.open < .005) { running = false; gsap.ticker.remove(tick); layer.classList.remove('on'); lens.classList.remove('on'); wake.classList.remove('on'); hitBox.classList.remove('on'); labels.forEach(l => l.classList.remove('on')); hideLink(); }
  }
  const run = () => { if (running) return; running = true; gsap.ticker.add(tick); };

  /* ---------- begin / move / end ---------- */
  function begin(x, y, snap) {
    if (!enabled) return;
    if (rectDirty || !sr) geom();
    if (!active) { active = true; layer.classList.add('on'); lens.classList.add('on'); wake.classList.toggle('on', !RMQ.matches);
      if (snap || L.open < .02) { L.x = K.x = x; L.y = K.y = y; } L.rb = R0; lastRX = lastRY = -99; }
    gsap.to(L, { open: 1, duration: RMQ.matches ? .01 : .35, ease: 'power3.out', overwrite: 'auto' });
    move(x, y); run(); refresh(true);
  }
  function move(x, y) {
    qx(x); qy(y); qwx(x); qwy(y);
    if (!RMQ.matches) { const now = performance.now(), dt = Math.max(8, now - lastT), v = Math.hypot(x - lastPX, y - lastPY) * S / dt; speed = speed * .8 + v * .2; lastT = now; qrb(R0 * (1 + .25 * Math.min(1, speed / 1.6))); }
    lastPX = x; lastPY = y;
  }
  function end(instant) {
    active = false; pinned = null;
    gsap.to(L, { open: 0, duration: instant || RMQ.matches ? .01 : .45, ease: 'power2.inOut', overwrite: 'auto' }); run();
  }
  const toLogical = e => { if (rectDirty || !sr) geom(); return [Math.min(360, Math.max(0, (e.clientX - sr.left) / S)), Math.min(800, Math.max(0, (e.clientY - sr.top) / S))]; };

  /* mouse */
  screenEl.addEventListener('pointerenter', e => { if (e.pointerType !== 'mouse' || !enabled || inspecting) return; if (touchMode) { setTouch(false); hideCue(false); } geom(); pinned = null; const [x, y] = toLogical(e); begin(x, y, L.open < .02); });
  screenEl.addEventListener('pointermove', e => { if (e.pointerType !== 'mouse' || !active || inspecting) return; const [x, y] = toLogical(e); move(x, y); });
  screenEl.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !inspecting) end(); });
  addEventListener('scroll', () => { rectDirty = true; }, { passive: true }); addEventListener('resize', () => { rectDirty = true; if (enabled) { geom(); measure(); } });

  /* touch: the ring is the handle; a tap on a component opens the sheet */
  const setTouch = on => { touchMode = on; lens.classList.toggle('touch', on); if (!shown) { shown = undefined; showInfo(null); } };
  let drag = null, tap = null, moved = false;
  ring.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse') return; setTouch(true); drag = e.pointerId; moved = false; ring.setPointerCapture(e.pointerId); pinned = null; hideCue(true); e.preventDefault(); });
  ring.addEventListener('pointermove', e => { if (drag !== e.pointerId) return; moved = true; const [x, y] = toLogical(e); move(x, y); });
  ring.addEventListener('pointerup', e => { if (drag !== e.pointerId) return; drag = null; if (!moved) openAt(L.x, L.y); });
  ring.addEventListener('pointercancel', () => { drag = null; });
  screenEl.addEventListener('pointerdown', e => { if (e.pointerType === 'mouse' || !enabled || e.target === ring) return; setTouch(true); tap = { x: e.clientX, y: e.clientY, t: performance.now() }; });
  screenEl.addEventListener('pointerup', e => { if (!tap || e.pointerType === 'mouse' || e.target === ring) return; const t = tap; tap = null; if (Math.hypot(e.clientX - t.x, e.clientY - t.y) > 8 || performance.now() - t.t > 500) return; const [x, y] = toLogical(e); if (!active) begin(x, y, true); else move(x, y); hideCue(true); openAt(x, y); });
  function openAt(x, y) { const h = hitAt(x, y); if (!h) return; pinned = h; setHit(h); clearTimeout(infoTimer); showInfo(h); if (sheetMode) setSheet(true); }
  document.addEventListener('pointerdown', e => { if (sheetMode && sheetOpen && !panel.contains(e.target) && !actions.contains(e.target) && !screenEl.contains(e.target)) setSheet(false); });

  /* cue: shown once, on touch devices */
  const CUE_KEY = 'sz-xray-cue';
  const seen = () => { try { return !!localStorage.getItem(CUE_KEY); } catch (e) { return false; } };
  function showCue() {
    if (!touchMode || seen() || !sr) return; const st = stage.getBoundingClientRect();
    cueEl.textContent = UI.cue; cueEl.style.left = (sr.left - st.left + sr.width / 2) + 'px'; cueEl.style.top = (sr.top - st.top + sr.height * .72) + 'px'; cueEl.classList.add('on');
    setTimeout(() => hideCue(false), 7000);
  }
  function hideCue(remember) { cueEl.classList.remove('on'); if (remember) { try { localStorage.setItem(CUE_KEY, '1'); } catch (e) {} } }

  /* ---------- keyboard: Inspect mode, View code ---------- */
  let inspecting = false;
  function goTo(it) {
    if (!it) return; pinned = it;
    if (!active) { if (rectDirty || !sr) geom(); begin(it.cx, it.cy, true); } else move(it.cx, it.cy);
    setTimeout(() => refresh(true), 0); setHit(it); clearTimeout(infoTimer); showInfo(it); drawLink(it);
  }
  function enterInspect() {
    inspecting = true; btnInspect.setAttribute('aria-pressed', 'true'); list.hidden = false; body.setAttribute('aria-live', 'polite');
    if (sheetMode) setSheet(true); const first = $('.xp-item', list); if (first) first.focus();
  }
  function exitInspect(refocus) {
    if (!inspecting) return; inspecting = false; pinned = null; btnInspect.setAttribute('aria-pressed', 'false'); list.hidden = true; body.removeAttribute('aria-live');
    end(); if (refocus) btnInspect.focus();
  }
  btnInspect.addEventListener('click', () => inspecting ? exitInspect(true) : enterInspect());
  btnCode.addEventListener('click', () => { const on = all.hidden; all.hidden = !on; btnCode.setAttribute('aria-expanded', String(on)); if (on) { buildAll(); if (sheetMode) setSheet(true); } });
  list.addEventListener('focusin', e => { const b = e.target.closest('.xp-item'); if (b) goTo(navItems[+b.dataset.n]); });
  list.addEventListener('keydown', e => {
    const bs = $$('.xp-item', list), i = bs.indexOf(document.activeElement); if (i < 0) return;
    const to = { ArrowDown: i + 1, ArrowRight: i + 1, ArrowUp: i - 1, ArrowLeft: i - 1, Home: 0, End: bs.length - 1 }[e.key];
    if (to != null) { e.preventDefault(); bs[Math.max(0, Math.min(bs.length - 1, to))].focus(); }
  });
  document.addEventListener('keydown', e => {
    if (e.key !== 'Escape') return;
    if (inspecting) exitInspect(true); else if (sheetOpen) setSheet(false);
  });

  /* ---------- API for hero.js ---------- */
  function enable(on) {
    on = !!on; if (on === enabled) return; enabled = on;
    if (on) { geom(); measure(); if (touchMode) { setTouch(true); begin(180, 330, true); showCue(); } }
    else { exitInspect(); end(true); setSheet(false); hideCue(false); }
  }
  lens.classList.toggle('touch', touchMode);
  /* audit: visible elements of the real screen that carry no x-ray data (structural wrappers are expected) */
  const audit = () => $$('#app *, #sys *').filter(n => !n.hasAttribute('data-comp') && !n.closest('svg') && !n.matches('svg') && !n.matches('.app-list,.r1,.r2,.r3,.xi') && n.getBoundingClientRect().width > 0).map(n => n.className || n.tagName);
  SZ.xray = { enable, mount, revealEls, audit, layer, get items() { return items; }, get enabled() { return enabled; } };
})();
