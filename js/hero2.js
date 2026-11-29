/* Subzero Hero 2 (?hero=2): "Change it once. It changes everywhere."
   Mounted by the loader in index.html in place of hero.js. Hero 1 files are untouched.
   One camera moves from a single card to the wall; every other layer derives from it.
   The headline, sub and CTAs are real markup in index.html; this file enhances them. */
(function () {
  if (!document.documentElement.classList.contains('h2')) return;
  const H = document.documentElement, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const C2 = SZ.COPY2;
  const RMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const DEV = /^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(location.hostname) || /[?&]dev\b/.test(location.search);
  const TW = 360, TH = 800, GAP = 40, STEP = TW + GAP, ROW = TH + GAP;
  const WALL_W = 5 * TW + 4 * GAP, WALL_H = 2 * TH + GAP;
  const EASE = 'power2.inOut';          /* the one camera curve */
  const T_RIPPLE = .76, T_RESET = .56, T_END = .86;

  /* A brick wall of 9: five across the top, four across the bottom, offset by half a step.
     rot = which invoice leads the list, sy = scroll offset in screen px, t = status-bar time. All start light. */
  const SPEC = [
    { c: 0,   r: 0, rot: 3, sy: 0,   t: '9:41' },
    { c: 1,   r: 0, rot: 1, sy: 56,  t: '10:02' },
    { c: 2,   r: 0, rot: 0, sy: 0,   t: '9:30' },   /* the focal tile: the overdue invoice leads */
    { c: 3,   r: 0, rot: 2, sy: 112, t: '9:57' },
    { c: 4,   r: 0, rot: 4, sy: 0,   t: '10:14' },
    { c: .5,  r: 1, rot: 4, sy: 56,  t: '9:48' },
    { c: 1.5, r: 1, rot: 1, sy: 0,   t: '9:35' },
    { c: 2.5, r: 1, rot: 3, sy: 112, t: '10:06' },
    { c: 3.5, r: 1, rot: 2, sy: 56,  t: '9:52' }
  ];
  const FOCAL = 2;
  const STRIP = /^data-(slot|xk|i|comp|variant|token|type|state|kind|xr|nav)$/;
  const THEMES = SZ.THEMES.map(t => t.id);
  const el = (tag, cls) => { const n = document.createElement(tag); if (cls) n.className = cls; return n; };

  /* one tile = a clean clone of the real screen. SZ.renderScreen is called with a rotated copy of the data. */
  function tile(spec) {
    const t = el('div', 'h2-tile'), scr = el('div', 'screen h2-scr'), app = el('div', 'app'), sys = el('div', 'sys'), bz = el('i', 'h2-bz');
    const inv = SZ.INVOICES, tops = SZ.CARD_TOPS.slice();
    SZ.INVOICES = inv.map((_, i) => inv[(i + spec.rot) % inv.length]);
    SZ.renderScreen(app);
    SZ.INVOICES = inv; SZ.CARD_TOPS.splice(0, SZ.CARD_TOPS.length, ...tops);
    SZ.renderSystem(sys);
    $('.sys__status', sys).classList.remove('pre');
    $('.sys__time', sys).textContent = spec.t;
    const list = $('.app-list', app), sc = el('div', 'h2-scroll');
    while (list.firstChild) sc.appendChild(list.firstChild);
    list.appendChild(sc); sc.style.transform = `translateY(${-spec.sy}px)`;
    scr.append(app, sys); t.append(bz, scr);
    t.querySelectorAll('*').forEach(n => [...n.attributes].forEach(a => { if (STRIP.test(a.name)) n.removeAttribute(a.name); }));
    t.style.left = spec.c * STEP + 'px'; t.style.top = spec.r * ROW + 'px';
    t.setAttribute('data-light', '');
    return t;
  }

  /* ---------- markup that JS adds: the wall, the two annotation moments, the code panel and the mark ---------- */
  const stage = $('#h2Stage'), world = $('#h2Rec'), wall = $('#h2Wall'), btn = $('#h2Switch'), codeEl = $('#h2Code'), markEl = $('#h2Mark'), cue = $('#h2Cue');
  const copyEl = $('.h2-copy', stage), h1 = $('#h2Title'), veil = $('.h2-veil', stage);
  wall.setAttribute('aria-label', C2.wallLabel);
  $$('[data-ic]', stage).forEach(e => { e.innerHTML = SZ.icon(e.dataset.ic); });
  h1.innerHTML = C2.headline.map(l => `<span>${l}</span>`).join('');
  $('.h2-sub', stage).textContent = C2.sub;
  btn.lastElementChild.textContent = C2.switchLabel;
  $('.h2-cue span', stage).textContent = C2.cue;

  const tiles = SPEC.map(s => { const t = tile(s); t.__spec = s; return t; });
  const focal = tiles[FOCAL];

  /* depth of field: three shared layers (near, mid, far) ranked by distance from the wall centre, never per-element blur */
  const cx = WALL_W / 2, cy = WALL_H / 2;
  const dist = t => Math.hypot(t.__spec.c * STEP + TW / 2 - cx, t.__spec.r * ROW + TH / 2 - cy);
  const ranked = [...tiles].sort((a, b) => dist(a) - dist(b));
  const layers = { near: el('div', 'h2-dof h2-dof--near'), mid: el('div', 'h2-dof h2-dof--mid'), far: el('div', 'h2-dof h2-dof--far') };
  ranked.forEach((t, i) => layers[i < 4 ? 'near' : i < 7 ? 'mid' : 'far'].appendChild(t));
  wall.append(layers.far, layers.mid, layers.near);

  const card = $('.app-card.has-rem', focal), rem = $('.rem', card), send = $('.send', card), scr0 = $('.h2-scr', focal);
  const posIn = (n, root) => { let x = 0, y = 0; while (n && n !== root) { x += n.offsetLeft; y += n.offsetTop; n = n.offsetParent; } return { x, y }; };

  /* frame 0, defocus: the rest of the screen, softly blurred, with a hole where the card is. Sits under the system layer. */
  const defocus = el('div', 'h2-defocus'); defocus.setAttribute('aria-hidden', 'true');
  const cp = posIn(card, focal);
  defocus.style.setProperty('--hole-a', cp.y + 'px'); defocus.style.setProperty('--hole-b', cp.y + card.offsetHeight + 'px');
  defocus.appendChild($('.app', scr0).cloneNode(true));
  scr0.insertBefore(defocus, $('.sys', scr0));

  /* frame 1, the Figma view: name tag, selection box and padding marks, measured from the real card */
  const cs = getComputedStyle(card), pad = k => parseFloat(cs['padding' + k]) || 0;
  const dc = el('div', 'h2-dc'); dc.setAttribute('aria-hidden', 'true');
  dc.style.cssText = `left:${cp.x}px;top:${cp.y}px;width:${card.offsetWidth}px;height:${card.offsetHeight}px;--pt:${pad('Top')}px;--pl:${pad('Left')}px;--pr:${pad('Right')}px`;
  dc.innerHTML = `<i class="dc-pad dc-pt"><b>${pad('Top')}</b></i><i class="dc-pad dc-pl"><b>${pad('Left')}</b></i><i class="dc-pad dc-pr"><b>${pad('Right')}</b></i>
    <i class="dc-sel"><u></u><u></u><u></u><u></u></i><span class="dc-tag">${C2.dc.tag}<em>${card.offsetWidth} × ${card.offsetHeight}</em></span>`;
  focal.appendChild(dc);

  /* frame 1, the code: the card's real markup as this page renders it */
  function markup(root) {
    const out = [], esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
    (function walk(n, d) {
      const pd = '  '.repeat(d), tag = n.tagName.toLowerCase(), cls = n.getAttribute('class');
      if (tag === 'svg') { out.push(pd + '<span class="k">&lt;svg /&gt;</span>'); return; }
      const open = `<span class="k">&lt;${tag}</span>` + (cls ? ` <span class="a">class</span>=<span class="v">"${esc(cls)}"</span>` : '') + '<span class="k">&gt;</span>', close = `<span class="k">&lt;/${tag}&gt;</span>`;
      const kids = [...n.childNodes].filter(c => c.nodeType === 1 || c.textContent.trim());
      if (kids.length === 1 && kids[0].nodeType === 3) { out.push(pd + open + esc(kids[0].textContent.trim()) + close); return; }
      out.push(pd + open);
      kids.forEach(c => c.nodeType === 1 ? walk(c, d + 1) : out.push(pd + '  ' + esc(c.textContent.trim())));
      out.push(pd + close);
    })(root, 0);
    return out.join('\n');
  }
  codeEl.innerHTML = `<div class="h2-code__bar"><b>${C2.dc.codeTitle}</b><span>${C2.dc.codeNote}</span></div><pre>${markup(card)}</pre>`;
  const codeChars = Math.max(...codeEl.querySelector('pre').textContent.split('\n').map(l => l.length));

  /* frame 2, accessibility: a focus ring and a contrast ratio computed from the resolved tokens of the live element */
  const ax = el('div', 'h2-ax'); ax.setAttribute('aria-hidden', 'true');
  const sp = posIn(send, focal), SW = send.offsetWidth, SH = send.offsetHeight;
  ax.innerHTML = `<i class="ax-ring" style="left:${sp.x - 5}px;top:${sp.y - 5}px;width:${SW + 10}px;height:${SH + 10}px"></i>
    <i class="ax-line" style="left:${sp.x + SW + 5}px;top:${sp.y + SH / 2}px;width:${TW + 22 - (sp.x + SW + 5)}px"></i>
    <div class="ax-box" style="left:${TW + 22}px;top:${sp.y + SH / 2}px"><span class="ax-k">${C2.ax.label}</span><b class="ax-v"></b><span class="ax-t">strokeSelected on supportWarningNeutral</span><span class="ax-t">${C2.ax.rule}</span></div>`;
  focal.appendChild(ax);
  const rgb = s => { let m = s.match(/rgba?\(([^)]+)\)/); if (m) return m[1].split(/[ ,/]+/).slice(0, 3).map(parseFloat); m = s.match(/color\(srgb ([^)]+)\)/); return m ? m[1].split(/\s+/).slice(0, 3).map(v => parseFloat(v) * 255) : null; };
  const lum = c => { const [r, g, b] = c.map(v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }); return .2126 * r + .7152 * g + .0722 * b; };
  function contrast() {
    const f = rgb(getComputedStyle($('.ax-ring', ax)).borderTopColor), b = rgb(getComputedStyle(rem).backgroundColor);
    if (!f || !b) return;
    const a = lum(f), c = lum(b), r = (Math.max(a, c) + .05) / (Math.min(a, c) + .05);
    $('.ax-v', ax).textContent = `${r.toFixed(1)} : 1 · ${r >= 3 ? C2.ax.pass : C2.ax.fail}`;
  }
  contrast();

  /* the mark: the same eight slices as v1, geometry untouched */
  const MKP = `<path fill-rule="evenodd" d="${SZ.MARK}"/>`;
  markEl.innerHTML = `<div class="logo"><span class="mark-wrap"><span class="mark-shadow"></span><span class="mark-stack">${Array.from({ length: 8 }, (_, i) => `<svg class="mk-slice" style="--slice:${i}" viewBox="0 0 20 20">${MKP}</svg>`).join('')}</span></span><svg class="wm" viewBox="59 13 136 23">${SZ.LETTERS.map(p => `<path d="${p}"/>`).join('')}</svg>
    <svg class="mk-defs" aria-hidden="true" focusable="false"><defs><linearGradient id="mkTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--mk-top-a)"/><stop offset=".26" style="stop-color:var(--mk-top-a)"/><stop offset=".34" style="stop-color:var(--mk-top-hl)"/><stop offset=".42" style="stop-color:var(--mk-top-a)"/><stop offset="1" style="stop-color:var(--mk-top-a)"/></linearGradient></defs></svg></div>`;
  $('#h2Mark .mk-defs stop:last-child').style.stopColor = 'var(--mk-top-b)';

  /* ---------- theme: the whole wall, or one wipe per tile ---------- */
  let wallTheme = 'light', rippled = false, rip = null;
  const themeName = id => SZ.THEMES.find(x => x.id === id).label;
  function label() { btn.setAttribute('aria-label', `${C2.switchLabel}. ${C2.themeCurrent}: ${themeName(wallTheme)}.`); }
  function setWall(theme) {
    wallTheme = theme;
    tiles.forEach(t => { THEMES.forEach(x => t.removeAttribute('data-' + x)); t.setAttribute('data-' + theme, ''); });
    label(); contrast();
  }
  const O = { x: FOCAL === 2 ? 2 * STEP + TW / 2 : 0, y: TH / 2 };   /* the ripple starts at the focal tile */
  function ripple(to) {
    if (rip) rip.progress(1);
    const tl2 = rip = gsap.timeline({ onComplete: () => { rip = null; } });
    const ds = tiles.map(t => Math.hypot(t.__spec.c * STEP + TW / 2 - O.x, t.__spec.r * ROW + TH / 2 - O.y)), maxD = Math.max(...ds) || 1;
    wallTheme = to; label();
    tiles.forEach((t, i) => {
      const w = el('div', 'h2-wipe'), scr = $('.h2-scr', t).cloneNode(true);
      $$('.h2-defocus', scr).forEach(n => n.remove());
      w.setAttribute('data-' + to, ''); w.setAttribute('aria-hidden', 'true'); w.appendChild(scr); t.appendChild(w);
      const lx = Math.min(TW, Math.max(0, O.x - t.__spec.c * STEP)), ly = Math.min(TH, Math.max(0, O.y - t.__spec.r * ROW));
      const R = Math.hypot(Math.max(lx, TW - lx), Math.max(ly, TH - ly)) + 4, o = { r: 0 };
      w.style.clipPath = `circle(0px at ${lx}px ${ly}px)`;
      tl2.to(o, {
        r: R, duration: .45, ease: 'power2.inOut',
        onUpdate: () => { w.style.clipPath = `circle(${o.r.toFixed(1)}px at ${lx}px ${ly}px)`; },
        onComplete: () => { THEMES.forEach(x => t.removeAttribute('data-' + x)); t.setAttribute('data-' + to, ''); w.remove(); if (t === focal) contrast(); }
      }, .45 * ds[i] / maxD);
    });
  }
  btn.addEventListener('click', () => {
    const next = THEMES[(THEMES.indexOf(wallTheme) + 1) % THEMES.length];
    if (RMQ.matches || !st) setWall(next); else ripple(next);
  });
  label();

  /* ---------- the camera ---------- */
  let st = null, tl = null, ctx = null, mode = 'd', auto = null, g = null, restoreKeep = 0;
  const jump = y => scrollTo({ top: y, behavior: 'instant' });
  const finishRipple = () => { if (rip) rip.progress(1); };

  function geom() {
    const nav = parseFloat(getComputedStyle(H).getPropertyValue('--nav-h')) || 64;
    const w = stage.clientWidth, h = stage.clientHeight - nav, cyy = nav + h / 2;
    const s3 = Math.max(.2, Math.min(h * .9 / WALL_H, w * 1.1 / WALL_W));
    const s2 = Math.max(s3 * 1.4, .82 * h / TH);
    let s0 = Math.min(.4 * w, 620) / TW, s1 = Math.min(.26 * w, 440, .72 * s0 * TW) / TW;
    s1 = Math.max(s1, s2 * 1.08); s0 = Math.max(s0, s1 * 1.25);
    return { w, h, nav, cy: cyy, s0, s1, s2, s3 };
  }
  function fit() {
    g = geom();
    stage.style.setProperty('--h2s', g.s3.toFixed(4));
    stage.style.setProperty('--h2nav', g.nav + 'px');
    return g;
  }

  function build() {
    if (ctx) { ctx.revert(); ctx = null; st = null; tl = null; }
    const w = innerWidth, h = innerHeight;
    mode = (w < 760 || w / h < .8) ? 'm' : 'd';
    H.classList.toggle('m', mode === 'm'); H.classList.toggle('wide', w / h > 1.9);
    H.style.setProperty('--vh', h + 'px');
    stage.classList.remove('h2-pinned', 'h2-end');
    fit();
    if (mode === 'm' || RMQ.matches) return;          /* static finished composition: the CSS defaults are the finished state */
    stage.classList.add('h2-pinned');

    /* panel for the code, placed against the card's position at the beat */
    const cardR = .56 * g.w + g.s1 * TW / 2, pl = cardR + 24, pw = Math.max(220, Math.min(440, g.w - pl - 40));
    codeEl.style.cssText = `left:${pl}px;top:${g.cy}px;width:${pw}px;--cf:${Math.max(9, Math.min(12.5, (pw - 28) / (codeChars * .66))).toFixed(2)}px`;

    const K = (s, off, tx, r) => ({ scale: s, x: tx - .71 * g.w, y: -off * s, rotationX: r ? 5 : 0, rotationY: r ? -12 : 0, rotation: r ? -1 : 0 });
    const K0 = K(g.s0, -581.5, .71 * g.w), K1 = K(g.s1, -581.5, .56 * g.w), K2 = K(g.s2, -420, .71 * g.w), K3 = K(g.s3, 0, .71 * g.w, true);
    const others = tiles.filter(t => t !== focal), bzOthers = others.map(t => $('.h2-bz', t));
    const bzFocal = $('.h2-bz', focal), late = $$('.h2-late', stage), sealWorld = world;

    ctx = gsap.context(() => {
      gsap.set(wall, { ...K0, force3D: true, transformOrigin: '50% 50%' });
      gsap.set(h1, { scale: .72, transformOrigin: '0 0' });
      gsap.set(late, { opacity: 0, y: 14 });
      gsap.set(others, { opacity: 0 });
      gsap.set([dc, ax, codeEl, markEl], { autoAlpha: 0 });
      gsap.set(veil, { opacity: 0 });
      gsap.set(codeEl, { yPercent: -50, x: 24 });
      gsap.set(bzFocal, { opacity: 0 });
      gsap.set(defocus, { opacity: 1 });
      gsap.set(markEl, { y: 36, scale: .92 });
      gsap.set(layers.mid, { scale: 1 }); gsap.set(layers.far, { scale: 1 });

      tl = gsap.timeline({ paused: true, defaults: { ease: 'sine.inOut' } });
      /* camera: one curve for every leg */
      tl.to(wall, { ...K1, duration: .12, ease: EASE }, .08);
      tl.to(wall, { ...K2, duration: .08, ease: EASE }, .38);
      tl.to(wall, { ...K3, duration: .20, ease: EASE }, .56);
      /* parallax derived from the same leg */
      tl.to(layers.mid, { scale: .985, duration: .20, ease: EASE }, .56);
      tl.to(layers.far, { scale: .965, duration: .20, ease: EASE }, .56);
      /* frame 0 to 1: headline quiet, focus resolves, Figma view and code appear for one beat, then merge */
      tl.to(cue, { autoAlpha: 0, duration: .04 }, .02);
      tl.to(defocus, { opacity: 0, duration: .18 }, .20);
      tl.to(dc, { autoAlpha: 1, duration: .05 }, .13);
      tl.to(codeEl, { autoAlpha: 1, x: 0, duration: .06 }, .15);
      tl.to([dc, codeEl], { autoAlpha: 0, duration: .05 }, .32);
      tl.to(codeEl, { x: -28, duration: .05 }, .32);
      /* frame 2: the phone forms around the screen, one accessibility moment */
      tl.to(bzFocal, { opacity: 1, duration: .08 }, .38);
      tl.to(ax, { autoAlpha: 1, duration: .03 }, .46);
      tl.to(ax, { autoAlpha: 0, duration: .03 }, .53);
      /* frame 3: the wall appears as the camera pulls back */
      tl.to(others, { opacity: 1, duration: .12 }, .56);
      tl.to(veil, { opacity: 1, duration: .14 }, .56);
      /* frame 5: the wall recedes and dims, the mark rises, the copy settles */
      tl.to(sealWorld, { opacity: .2, scale: .94, duration: .14, ease: 'power2.out' }, .80);
      tl.to(markEl, { autoAlpha: 1, y: 0, scale: 1, duration: .12, ease: 'power2.out' }, .82);
      tl.to(h1, { scale: 1, duration: .16, ease: EASE }, .80);
      tl.to(late, { opacity: 1, y: 0, duration: .08, stagger: .02 }, .86);
      tl.to({}, { duration: 0 }, 1);
      gsap.set(bzOthers, { opacity: 1 });

      st = ScrollTrigger.create({
        trigger: stage, pin: stage, start: 'top top', end: () => '+=' + Math.round(innerHeight * 3.2), scrub: .8, anticipatePin: 1, animation: tl,
        onUpdate: self => onProg(self.progress),
        onToggle: self => { wall.style.willChange = self.isActive ? 'transform' : ''; }
      });
    });
  }

  /* the ripple plays once when the wall settles; going back behind the wall resets it to light */
  function onProg(p) {
    if (mode !== 'd') return;
    stage.classList.toggle('h2-end', p >= T_END);
    if (p < T_RESET && wallTheme !== 'light') { finishRipple(); setWall('light'); rippled = false; }
    else if (p >= T_RIPPLE && !rippled) {
      rippled = true;
      if (p > T_END + .02 || RMQ.matches) setWall('dark'); else ripple('dark');
    }
  }

  /* ---------- skip, idle play and keyboard: as in v1 ---------- */
  let kbd = false;
  function playToEnd(e) {
    if (!st) return;
    kbd = !!(e && e.detail === 0);
    const from = scrollY, to = st.end, d = to - from;
    if (d <= 2) return;
    const o = { y: from };
    auto = gsap.to(o, { y: to, duration: Math.min(3.4, .9 + 2.8 * (1 - st.progress)), ease: 'power2.inOut', onUpdate: () => jump(o.y), onComplete: () => { auto = null; if (kbd) $('.h2-copy .btn.pri', stage).focus({ preventScroll: true }); } });
  }
  cue.addEventListener('click', playToEnd);
  let idle = 0;
  const armIdle = () => {
    clearTimeout(idle);
    if (mode !== 'd' || RMQ.matches) return;
    idle = setTimeout(() => { if (st && !auto && st.progress < .02 && $('#pageHome').classList.contains('on') && !document.hidden) playToEnd(); }, 9000);
  };
  ['wheel', 'touchstart', 'keydown', 'pointerdown', 'pointermove'].forEach(ev => addEventListener(ev, e => {
    if (auto && ev !== 'pointermove' && !(ev === 'pointerdown' && e.target.closest('#h2Cue'))) { auto.kill(); auto = null; }
    armIdle();
  }, { passive: true }));
  const toEnd = () => { if (st && st.progress < .97) { if (auto) auto.kill(); jump(st.end); } };
  copyEl.addEventListener('focusin', toEnd);

  /* ---------- lifecycle ---------- */
  const devSeek = () => {
    if (!DEV || !st) return;
    const m = location.hash.match(/p=(\d*\.?\d+)/); if (!m) return;
    const p = Math.min(1, Math.max(0, parseFloat(m[1])));
    jump(st.start + p * (st.end - st.start)); tl.progress(p); onProg(p);
  };
  const restore = () => { if (!restoreKeep || !st) { restoreKeep = 0; return; } const k = restoreKeep; restoreKeep = 0; jump(st.start + k * (st.end - st.start)); tl.progress(k); };
  const refreshAll = () => { ScrollTrigger.refresh(); restore(); };
  let rt;
  const rebuild = () => { clearTimeout(rt); rt = setTimeout(() => { try { if (st) restoreKeep = st.progress; build(); refreshAll(); } catch (err) { console.error(err); fallback(); } }, 180); };
  let lastW = innerWidth, lastH = innerHeight;
  addEventListener('resize', () => { if (innerWidth === lastW && Math.abs(innerHeight - lastH) < 120) return; lastW = innerWidth; lastH = innerHeight; rebuild(); });
  RMQ.addEventListener('change', rebuild);
  /* a failed build must never leave an empty stage: the CSS defaults are a finished wall in one theme */
  function fallback() { if (ctx) ctx.revert(); ctx = null; st = null; stage.classList.remove('h2-pinned', 'h2-end'); setWall('light'); }
  addEventListener('hashchange', devSeek);

  H.classList.remove('js-pending', 'hero-static');
  if (!location.hash) scrollTo({ top: 0, behavior: 'instant' });
  try { build(); refreshAll(); devSeek(); armIdle(); } catch (err) { console.error('hero 2 build failed, showing the static wall', err); fallback(); }
  if (document.fonts && document.fonts.status !== 'loaded') document.fonts.ready.then(rebuild);
  if (DEV) addEventListener('load', () => setTimeout(devSeek, 50));
  SZ.hero2 = { tiles, wall, stage, fit, get progress() { return tl ? tl.progress() : 1; }, get st() { return st; }, playToEnd, ripple, setWall, rebuild };
})();
