/* Subzero 2.0 hero: two worlds → pull → assembly → reveal → final hero.
   One GSAP timeline (0 → 1) scrubbed by ScrollTrigger. Everything is measured, so the timeline is rebuilt on resize. */
(function () {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  const H = document.documentElement, $ = s => document.querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const RMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const stage = $('#stage'), app = $('#app'), devStage = $('#devStage'), devWrap = $('#devWrap'), bezel = $('#bezel'), screenEl = $('#screen'), phs = $('#phs'),
    fragsHost = $('#frags'), codeHost = $('#fragsCode'), logo = $('#logo'), cue = $('#cue'), copy = $('#copy'),
    stageLight = $('#stageLight'), stageGrid = $('#stageGrid'), eyebrowEl = $('#eyebrow'), heroThemeEl = $('#heroTheme'), screenSheen = $('#screenSheen');
  let sysStatus;
  /* dev only: #p=0 (first frame) and #p=1 (final state) jump the pinned timeline */
  const DEV = /^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(location.hostname) || /[?&]dev\b/.test(location.search);
  const CAPTURE = /[?&]capture\b/.test(location.search);
  let captureTime = 0;
  const FX = SZ.heroFx; /* optional enhancement layer (js/hero-fx.js); absent with ?fx=off */

  /* ---------- static content ---------- */
  SZ.renderScreen(app);
  SZ.renderSystem($('#sys')); sysStatus = $('#sys .sys__status');
  const MKP = `<path fill-rule="evenodd" d="${SZ.MARK}"/>`;
  logo.innerHTML = `<span class="mark-wrap"><span class="mark-shadow"></span><span class="mark-stack">${Array.from({length:8},(_,i)=>`<svg class="mk-slice" style="--slice:${i}" viewBox="0 0 20 20">${MKP}</svg>`).join('')}</span></span><svg class="wm" viewBox="59 13 136 23">${SZ.LETTERS.map(p => `<path d="${p}"/>`).join('')}</svg>
    <svg class="mk-defs" aria-hidden="true" focusable="false"><defs><linearGradient id="mkTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--mk-top-a)"/><stop offset=".26" style="stop-color:var(--mk-top-a)"/><stop offset=".34" style="stop-color:var(--mk-top-hl)"/><stop offset=".42" style="stop-color:var(--mk-top-a)"/><stop offset="1" style="stop-color:var(--mk-top-b)"/></linearGradient></defs></svg>`;
  /* copy: every line is an authored mask (data.js → SZ.COPY) */
  const C_ = SZ.COPY;
  $('#eyebrow').innerHTML = C_.eyebrow.join(' <i>·</i> ');
  $('#heroTitle').innerHTML = C_.headline.map(t => `<span class="l"><span>${t}</span></span>`).join('');
  $('#heroSub').innerHTML = `<span class="l"><span>${C_.sub}</span></span>`;
  $('#ctaStart span').textContent = C_.ctaPrimary; $('#ctaComp').textContent = C_.ctaSecondary;
  $$('[data-ic]').forEach(e => { e.innerHTML = SZ.icon(e.dataset.ic); });
  const CARDS = `<a class="card" href="#/start/designers"><span class="hd">${SZ.icon('figma-line')}${SZ.icon('arrow-right-up-line', 'go')}</span><b>For designers</b><span>Figma library setup and design-system guidance.</span></a>
    <a class="card" href="#/start/developers"><span class="hd">${SZ.icon('code-s-slash-line')}${SZ.icon('arrow-right-up-line', 'go')}</span><b>For developers</b><span>Explore component variants and code examples.</span></a>`;
  $('#cards').innerHTML = CARDS; $('#cardsFlow').innerHTML = CARDS;
  $('#ctaStart').href = SZ.LINKS.getStarted; $('#ctaComp').href = SZ.LINKS.components;

  /* ---------- theme segmented switch ---------- */
  const THEME_IC = { light: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>', dark: '<path d="M20 14.2A8 8 0 0 1 9.8 4a8 8 0 1 0 10.2 10.2z"/>', highcontrast: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>' };
  heroThemeEl.innerHTML = '<i class="ind" aria-hidden="true"></i>' + SZ.THEMES.map(t => `<button type="button" data-theme="${t.id}" data-label="${t.label}" aria-label="${t.label}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true">${THEME_IC[t.id] || ''}</svg></button>`).join('');
  const setInd = t => heroThemeEl.style.setProperty('--i', Math.max(0, SZ.THEMES.findIndex(x => x.id === t)));

  const applyStageTheme = t => {
    SZ.THEMES.forEach(x => screenEl.removeAttribute('data-' + x.id));
    screenEl.setAttribute('data-' + t, '');
  };
  /* the switch themes the phone screen only; the site keeps its own theme */
  let screenTheme = SZ.theme ? SZ.theme() : 'light';
  const syncThemeUI = () => {
    applyStageTheme(screenTheme); setInd(screenTheme);
    $$('button', heroThemeEl).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.theme === screenTheme)));
  };
  syncThemeUI();
  document.addEventListener('sz:theme', () => { screenTheme = SZ.theme(); syncThemeUI(); });
  heroThemeEl.addEventListener('click', e => {
    const btn = e.target.closest('button[data-theme]');
    if (!btn) return;
    const next = btn.dataset.theme;
    if (next === screenTheme) return;
    screenTheme = next; setInd(next);
    $$('button', heroThemeEl).forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    if (RMQ.matches) { applyStageTheme(next); return; }
    /* a wipe in the new surface colour grows from the clicked icon across the screen, the theme flips underneath it, then it fades */
    const wipe = document.createElement('div');
    wipe.className = 'scr-wipe'; wipe.setAttribute('aria-hidden', 'true'); wipe.setAttribute('data-' + next, '');
    screenEl.appendChild(wipe);
    const sb = screenEl.getBoundingClientRect(), bb = btn.getBoundingClientRect(), pc = v => Math.max(0, Math.min(100, v)).toFixed(1) + '%';
    const o = getComputedStyle(heroThemeEl).flexDirection === 'column' ? `100% ${pc((bb.top + bb.height / 2 - sb.top) / sb.height * 100)}` : `${pc((bb.left + bb.width / 2 - sb.left) / sb.width * 100)} 100%`;
    gsap.timeline({ onComplete: () => wipe.remove() })
      .fromTo(wipe, { clipPath: `circle(0% at ${o})` }, { clipPath: `circle(160% at ${o})`, duration: .55, ease: 'power3.inOut' })
      .add(() => applyStageTheme(next), '-=.25')
      .to(wipe, { opacity: 0, duration: .35, ease: 'power1.out' });
  });

  /* ---------- layout constants (reference canvases) ---------- */
  const REF = { d: [1328, 900], m: [390, 844] };
  const SOFT = .84, SOFT_A = .55; /* first frame: fragments sit smaller and softer behind the logo */
  /* home position (top-left, reference px) and home scale for each fragment */
  const HOME = {
    d: { appbar: [36, 78, .66], chips: [232, 176, .85], title: [44, 300, 1], card: [258, 448, .62], vars: [40, 618, .9],
         'c-appbar': [930, 72, .8], 'c-chips': [1000, 222, .8], 'c-card': [960, 420, .8], 'c-map': [1040, 580, .8], 'c-fab': [940, 700, .8] },
    m: { appbar: [16, 70, .6], card: [150, 150, .55], chips: [16, 290, .6], 'c-appbar': [16, 560, .55], 'c-chips': [140, 660, .5] }
  };
  /* mobile: where pieces wait around the logo (offset from centre, reference px) */
  const GATHER_M = { appbar: [-170, -190], card: [10, -215], chips: [-100, -120], 'c-appbar': [-170, 40], 'c-chips': [-12, 64] };
  const MASS = { appbar: .6, title: .3, card: .8, chips: .5, vars: 1, 'c-appbar': .8, 'c-chips': 1, 'c-card': .6, 'c-map': .5, 'c-fab': .4 };

  let ctx = null, st = null, tl = null, auto = null, frags = [], mode = 'd', built = false, mobPlayed = false;

  const rel = (el, sr) => { const r = el.getBoundingClientRect(); return { left: r.left - sr.left, top: r.top - sr.top, right: r.right - sr.left, bottom: r.bottom - sr.top, width: r.width, height: r.height, cx: r.left - sr.left + r.width / 2, cy: r.top - sr.top + r.height / 2 }; };
  const slot = n => app.querySelector(`[data-slot="${n}"]`);
  const smooth = x => x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x);

  function build() {
    const keep = st ? st.progress : 0;
    if (ctx) ctx.revert();
    if (auto) { auto.kill(); auto = null; }
    const vw = innerWidth, vh = innerHeight;
    mode = (vw < 760 || vw / vh < .8) ? 'm' : 'd';
    H.classList.toggle('m', mode === 'm'); H.classList.toggle('wide', mode === 'm' && vw >= 600);
    H.style.setProperty('--vh', vh + 'px');
    const reduced = RMQ.matches;

    /* phones and portrait tablets: no pinned assembly. Text reveals on load; the device + theme switch live in their own full-viewport section. */
    const heroVis = $('#heroVis'), dslot = $('#dsecSlot');
    if (heroVis) { const home = mode === 'm' ? dslot : $('#final'); if (heroVis.parentNode !== home) home.appendChild(heroVis); }
    if (mode === 'm') {
      st = null; tl = null;
      ctx = gsap.context(() => {
        const head = $('#dsecHead'), top = 72, bottom = 28, gaps = 40 + 18 + 48 + 8;
        const hh = head ? head.getBoundingClientRect().height : 140;
        const dsc = Math.max(.26, Math.min(.9, (vh - top - bottom - gaps - hh) / 820, (vw - 48) / 380));
        H.style.setProperty('--dsc', dsc.toFixed(4));
        finalState();
        gsap.set(heroThemeEl, { opacity: 1, y: 0, pointerEvents: 'auto' });
        const h1l = $$('#heroTitle .l>span'), subl = $$('.copy .sub .l>span'), ctas = $$('.ctas .btn'), cards = $$('#cards .card');
        if (!reduced && !mobPlayed) {
          const ready = document.fonts.status === 'loaded'; /* a late font load rebuilds: wait for it so the reveal is never cut short */
          gsap.set(ctas, { opacity: 0, x: -14 }); gsap.set(cards, { clipPath: 'inset(0 0 100% 0)', opacity: 0 });
          if (FX && FX.copyPlay) {
            gsap.set([h1l, subl], { yPercent: 0 }); gsap.set(eyebrowEl, { autoAlpha: 1 });
            FX.copyPlay(ready);
          } else {
            gsap.set([h1l, subl], { yPercent: 112 }); gsap.set(eyebrowEl, { autoAlpha: 0 });
            if (ready) gsap.timeline({ delay: .15 }).to(eyebrowEl, { autoAlpha: 1, duration: .5, ease: 'none' }, 0).to(h1l, { yPercent: 0, duration: .8, stagger: .12, ease: 'power3.out' }, .1).to(subl, { yPercent: 0, duration: .7, stagger: .1, ease: 'power3.out' }, .6);
          }
          if (ready) {
            mobPlayed = true;
            gsap.timeline({ delay: FX && FX.copyPlay ? 1.5 : 1.0 })
              .to(ctas, { opacity: 1, x: 0, duration: .55, stagger: .12, ease: 'power2.out' }, 0)
              .to(cards, { opacity: 1, clipPath: 'inset(0 0 0% 0)', duration: .7, stagger: .15, ease: 'power2.inOut' }, .2)
              .set([...ctas, ...cards], { clearProps: 'transform,clipPath,opacity' });
          }
        }
      }, stage);
      built = true; H.classList.remove('js-pending', 'hero-static');
      return;
    }

    ctx = gsap.context(() => {
      const sr0 = stage.getBoundingClientRect(), W = stage.clientWidth, Hv = stage.clientHeight, NAV = parseFloat(getComputedStyle(H).getPropertyValue('--nav-h')) || 64, Hh = Hv - NAV;
      /* Hv: whole stage (the stage runs under the fixed nav). Hh: the usable area below it. */
      /* ----- final device size ----- */
      let dsc;
      /* desktop: phone height ~68% of the screen, width capped by the room beside the copy column */
      if (mode === 'd') {
        /* phone height is ~68% of the screen; width is capped by what is left beside the 660px copy column (+ theme rail + tooltip 116px, gap 64px) */
        const box = Math.min(W - 2 * Math.max(Math.min(.05 * W, 80), 20), 1280), room = box - 660 - 64 - (W > 1200 ? 116 : 0);
        dsc = Math.max(.44, Math.min(.68 * Hv / 820, (Hh - 70) / 820, room / 380, 1.05));
      }
      else { H.style.setProperty('--dsc', .5); const cb = copy.getBoundingClientRect().bottom - sr0.top; dsc = Math.max(.24, Math.min(W >= 600 ? .72 : .54, (Hv - cb - 128) / 820, (W - 40) / 380)); }
      H.style.setProperty('--dsc', dsc.toFixed(4));

      const sr = stage.getBoundingClientRect();
      const ref = REF[mode], u = Math.max(.6, Math.min(1.3, Math.min(W / ref[0], Hh / ref[1])));
      const C = { x: W / 2, y: NAV + Hh / 2 + (mode === 'm' ? 6 : 0) };
      const P = (x, y) => ({ x: C.x + (x - ref[0] / 2) * u, y: C.y + (y - ref[1] / 2) * u });

      /* ----- final state measurements (device at rest) ----- */
      const F0 = rel(devWrap, sr);
      if (reduced) { finalState(); return; }

      /* ----- assembly state: device centred, maybe larger on mobile ----- */
      const dscA = mode === 'd' ? dsc : Math.min((Hh - 150) / 820, (W - 48) / 380);
      const rA = dscA / dsc;
      gsap.set(devWrap, { x: C.x - F0.cx, y: C.y - F0.cy, scale: rA });
      const T = {}; ['appbar', 'titlebar', 'card-0', 'card-1', 'card-2', 'card-3', 'card-4', 'fab', 'chip-0', 'chip-1', 'chip-2', 'chip-3', 'chip-4'].forEach(n => T[n] = rel(slot(n), sr));
      T.titleText = rel(app.querySelector('.app-title h3 span'), sr);
      const A = rel(devWrap, sr);
      T.list = { left: A.left, top: T['card-1'].top, width: A.width, height: A.bottom - T['card-1'].top, cx: A.cx, cy: (T['card-1'].top + A.top + A.height) / 2 };
      T.chips = T['chip-2'];

      /* ----- placeholders inside the screen (logical px) ----- */
      phs.innerHTML = '';
      const PH = {};
      ['appbar', 'titlebar', 'card-0', 'card-1', 'card-2', 'card-3', 'card-4', 'fab'].forEach(n => {
        const s = slot(n), d = document.createElement('div'); d.className = 'ph'; d.innerHTML = `<span>${{appbar:'App bar',titlebar:'Title bar',fab:'Add button'}[n] || 'Invoice card'}</span>`;
        const top = s.closest('.app-card') ? s.offsetTop : s.offsetTop;
        Object.assign(d.style, { left: s.offsetLeft + 4 + 'px', top: top + 4 + 'px', width: s.offsetWidth - 8 + 'px', height: s.offsetHeight - 8 + 'px' });
        if (n === 'fab') { d.style.borderRadius = '50%'; d.classList.add('round'); }
        phs.appendChild(d); PH[n] = d;
      });

      /* ----- fragments ----- */
      frags = SZ.buildFragments(fragsHost, codeHost).filter(f => HOME[mode][f.id]);
      $$('.frag', stage).forEach(el => { if (!HOME[mode][el.dataset.id]) el.remove(); });
      frags.forEach(f => {
        const [hx, hy, hs] = HOME[mode][f.id], p = P(hx, hy);
        f.w = f.el.offsetWidth; f.h = f.el.offsetHeight; f.hs = hs * u * SOFT; f.hx = p.x; f.hy = p.y;
        const er = f.el.getBoundingClientRect();
        if (f.mini) { const mr = f.mini.getBoundingClientRect(); f.mo = { x: mr.left - er.left, y: mr.top - er.top, w: f.mini.offsetWidth }; }
        /* gathered: hug the screen's future edge, keep height order */
        const gs = hs * u * .94, left = f.side === 'fg';
        const gap = (mode === 'd' ? 26 : 14) * u;
        f.gs = gs;
        if (mode === 'd') { f.gx = left ? A.left - gap - f.w * gs : A.right + gap; f.gy = Math.min(Math.max(C.y + (p.y + f.h * f.hs / 2 - C.y) * .94 - f.h * gs / 2, NAV + 12), Hv - f.h * gs - 12); }
        else { const g = GATHER_M[f.id]; f.gs = gs * .8; f.gx = C.x + g[0] * u; f.gy = C.y + g[1] * u; }
        if (f.side === 'vs' && mode === 'd') f.gx = A.left + A.width + gap;
        gsap.set(f.el, { x: f.hx, y: f.hy, scale: f.hs, autoAlpha: SOFT_A });
      });
      /* each code fragment's highlighted line becomes a flying payload */
      frags.filter(f => f.side === 'vs').forEach(f => {
        const ln = f.el.querySelector('.vs-code .hl'); if (!ln) return;
        const er = f.el.getBoundingClientRect(), lr = ln.getBoundingClientRect();
        const el = document.createElement('span'); el.className = 'payload'; el.innerHTML = ln.innerHTML.trim(); fragsHost.appendChild(el);
        f.pl = { el, src: ln, x: (lr.left - er.left) / f.hs, y: (lr.top - er.top) / f.hs - 3 };
        gsap.set(el, { autoAlpha: 0 });
      });
      /* variant chips and the colour swatch become flying pieces later */
      const chipsF = frags.find(f => f.id === 'chips'), varsF = frags.find(f => f.id === 'vars');
      const flyChips = [];
      if (chipsF) {
        const er = chipsF.el.getBoundingClientRect();
        SZ.INVOICES.forEach((inv, i) => {
          const v = chipsF.el.querySelector(`.chip[data-v="${inv.status}"]`), vr = v.getBoundingClientRect();
          const c = document.createElement('span'); c.className = `chip st-${inv.status} fly-chip`; c.textContent = slot('chip-' + i).textContent;
          fragsHost.appendChild(c);
          flyChips.push({ el: c, src: v, ox: (vr.left - er.left) / chipsF.hs, oy: (vr.top - er.top) / chipsF.hs, i });
        });
      }
      let flyFab = null;
      if (varsF) {
        const er = varsF.el.getBoundingClientRect(), sw = varsF.el.querySelector('[data-swatch]').getBoundingClientRect();
        flyFab = document.createElement('span'); flyFab.className = 'fly-chip'; flyFab.style.cssText = 'width:14px;height:14px;border-radius:3px;background:var(--ds-colour-actionSecondary)';
        fragsHost.appendChild(flyFab); flyFab.o = { x: (sw.left - er.left) / varsF.hs, y: (sw.top - er.top) / varsF.hs };
      }

      /* ----- initial (frame 0) state ----- */
      const slots = ['appbar', 'titlebar', 'card-0', 'card-1', 'card-2', 'card-3', 'card-4', 'fab'].map(slot);
      const chips = SZ.INVOICES.map((_, i) => slot('chip-' + i));
      gsap.set(slots, { autoAlpha: 0 }); gsap.set(chips, { autoAlpha: 0 });
      gsap.set(devWrap, { autoAlpha: 0 }); gsap.set(bezel, { autoAlpha: 0 }); gsap.set(phs, { autoAlpha: 0 });
      gsap.set(logo, { x: C.x - logo.offsetWidth / 2, y: C.y - logo.offsetHeight / 2, scale: 1, transformOrigin: '50% 50%', autoAlpha: 1 });
      gsap.set(stageLight, { x: C.x, y: C.y, xPercent: -50, yPercent: -50, autoAlpha: 1 });
      sysStatus.classList.add('pre'); /* system layer stays; only its ink flips once the header sits under it */
      gsap.set(flyChips.map(c => c.el), { autoAlpha: 0 }); if (flyFab) gsap.set(flyFab, { autoAlpha: 0 });
      const h1l = $$('#heroTitle .l>span'), subl = $$('.copy .sub .l>span'), ctas = $$('.ctas .btn'), cards = $$('#cards .card');
      gsap.set(h1l, { yPercent: 112 }); gsap.set(subl, { yPercent: 112 }); gsap.set(ctas, { opacity: 0, x: -14, pointerEvents: 'none' }); gsap.set(eyebrowEl, { autoAlpha: 0 });
      /* links stay in the tab order (opacity, not visibility): focusing one jumps to the finished state */
      gsap.set(cards, { clipPath: 'inset(0 0 100% 0)', opacity: 0, pointerEvents: 'none' }); gsap.set(heroThemeEl, { opacity: 0, y: 10, pointerEvents: 'none' });
      gsap.set(stageGrid, { opacity: 0 }); gsap.set(screenSheen, { xPercent: -110, opacity: 0 }); gsap.set(cue, { autoAlpha: 1 });

      /* ----- the timeline (duration 1 = whole pinned scroll; 5 beats of 20%) ----- */
      tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
      tl.to({}, { duration: 1 }, 0);
      tl.to(cue, { autoAlpha: 0, duration: .04 }, 0);

      /* Beat 01 Foundation (0–20%): logo holds first ~14%, layers separate, plane expands into screen, tokens & grid appear */
      frags.forEach(f => {
        const m = MASS[f.id] || .5, t0 = .08 + m * .05, d = .24 - t0;
        tl.to(f.el, { x: f.gx, duration: d, ease: 'power2.in' }, t0);
        tl.to(f.el, { y: f.gy, scale: f.gs, duration: d, ease: 'sine.inOut' }, t0);
        tl.to(f.el, { autoAlpha: 1, duration: d }, t0);
      });
      const mkK = $('.mark-wrap', logo).offsetWidth / 110;
      tl.to($$('.mk-slice', logo), { z: i => (i - 3.5) * 28 * mkK, x: i => (i - 3.5) * 4 * mkK, y: i => (i - 3.5) * -2.2 * mkK, duration: .08, stagger: .006, ease: 'power2.inOut' }, .14);
      tl.to(logo, { scale: .38, autoAlpha: 0, duration: .08, ease: 'power2.in' }, .16);
      tl.fromTo(devWrap, { autoAlpha: 0, scale: rA * .38 }, { autoAlpha: 1, scale: rA, duration: .07, ease: 'expo.out' }, .17);
      tl.to(phs, { autoAlpha: 1, duration: .03 }, .19);
      tl.to(bezel, { autoAlpha: 1, duration: .07, ease: 'expo.out' }, .17);
      tl.to(stageGrid, { opacity: 1, duration: .05 }, .19);

      /* Beat 02–04 helpers: depth planes (<= 5deg tilt + subtle spring settle) & code exits AFTER component lands */
      const FADE = '.fg-setb,.fg-name,.selbox,.fg-dim,.fg-pad,.fg-padl,.fg-bg,.fg-ph,.fg-ts,.fg-var,.fg-prop';
      const settle = (n, t) => { if (!PH[n]) return; tl.set(PH[n], { attr: { class: 'ph set' } }, t); tl.to(PH[n], { autoAlpha: 0, duration: .01 }, t + .004); };
      const landDesign = (id, target, t0, t1, show, fast) => {
        const f = frags.find(x => x.id === id); if (!f) return;
        const S = target.width / f.mo.w;
        tl.fromTo(f.el, { rotationY: f.side === 'fg' ? -5 : 5, rotationX: 2 },
          { x: target.left - f.mo.x * S, y: target.top - f.mo.y * S, scale: S, rotationY: 0, rotationX: 0, duration: t1 - t0, ease: fast ? 'power3.inOut' : 'back.out(1.2)', immediateRender: false }, t0);
        tl.to($$(FADE, f.el), { autoAlpha: 0, duration: (t1 - t0) * (fast ? .3 : .55) }, t0 + (t1 - t0) * (fast ? 0 : .3));
        tl.set(show, { autoAlpha: 1 }, t1); tl.set(f.el, { autoAlpha: 0 }, t1);
      };
      const dissolve = (id, target, t0, t1) => {
        const f = frags.find(x => x.id === id); if (!f) return;
        const S = Math.min(target.width * .72 / f.w, f.gs);
        tl.to(f.el, { x: target.cx - f.w * S / 2, y: target.cy - f.h * S / 2, scale: S, duration: t1 - t0, ease: 'power3.inOut' }, t0);
        tl.to(f.el, { autoAlpha: 0, duration: (t1 - t0) * .3, ease: 'power1.in' }, t1 - (t1 - t0) * .3);
      };
      /* code side: highlighted line travels into element; fragment exits AFTER component has landed */
      const shoot = (id, target, t0, t1) => {
        const f = frags.find(x => x.id === id); if (!f || !f.pl) return;
        const pl = f.pl, s0 = f.gs, w = pl.el.offsetWidth, h = pl.el.offsetHeight;
        const s1 = Math.min(1.05, Math.max(.6, target.width * .86 / w));
        tl.fromTo(pl.el, { x: f.gx + pl.x * s0, y: f.gy + pl.y * s0, scale: s0, rotationY: 4, autoAlpha: 1 },
          { x: target.cx - w * s1 / 2, y: target.cy - h * s1 / 2, scale: s1, rotationY: 0, autoAlpha: 1, duration: (t1 - t0) * .82, ease: 'power3.inOut', immediateRender: false }, t0);
        tl.to(pl.el, { autoAlpha: 0, duration: (t1 - t0) * .18 }, t0 + (t1 - t0) * .82);
        tl.set(pl.src, { autoAlpha: 0 }, t0);
        tl.to(f.el, { autoAlpha: 0, duration: .035, ease: 'power1.in' }, t1);
      };
      const D = mode === 'd';
      /* Beat 02 Structure (20–40%): app bar + type arrive from separate depth planes */
      landDesign('appbar', T.appbar, .23, .34, slot('appbar')); shoot('c-appbar', T.appbar, .23, .34); settle('appbar', .34);
      if (D) { landDesign('title', T.titleText, .30, .39, slot('titlebar'), true); settle('titlebar', .39); }
      else { tl.set(slot('titlebar'), { autoAlpha: 1 }, .34); settle('titlebar', .34); }
      /* Beat 03 Components (40–60%): Figma fragments deliver cards, chips, repeated rows, FAB */
      const tc0 = .41;
      landDesign('card', T['card-0'], tc0, tc0 + .08, slot('card-0')); settle('card-0', tc0 + .08);
      const tch = .49;
      if (chipsF && !D) {
        const tgt = T['chip-0'];
        tl.to(chipsF.el, { x: tgt.left, y: tgt.top - 20 * chipsF.gs, scale: chipsF.gs * .7, autoAlpha: 0, duration: .05, ease: 'power3.in' }, .42);
        tl.fromTo(chips[0], { autoAlpha: 0, scale: .6 }, { autoAlpha: 1, scale: 1, duration: .03, ease: 'power3.out', immediateRender: false }, tch);
      } else if (chipsF) {
        tl.to(chipsF.el.querySelectorAll('.fg-name,.fg-prop,.fg-setb'), { autoAlpha: 0, duration: .025 }, tch + .01);
        tl.to(chipsF.el.querySelectorAll('.chip:not([data-v="overdue"])'), { autoAlpha: 0, duration: .02 }, tch + .01);
        const c = flyChips[0], tgt = T['chip-0'], S = tgt.width / c.el.offsetWidth;
        tl.set(chipsF.el.querySelector('.chip[data-v="overdue"]'), { autoAlpha: 0 }, tch);
        tl.fromTo(c.el, { x: chipsF.gx + c.ox * chipsF.gs, y: chipsF.gy + c.oy * chipsF.gs, scale: chipsF.gs, autoAlpha: 1 },
          { x: tgt.left, y: tgt.top, scale: S, autoAlpha: 1, duration: .045, ease: 'power3.inOut', immediateRender: false }, tch);
        tl.set(chips[0], { autoAlpha: 1 }, tch + .045); tl.set(c.el, { autoAlpha: 0 }, tch + .045);
        tl.set(chipsF.el, { autoAlpha: 0 }, tch + .045);
      } else tl.fromTo(chips[0], { autoAlpha: 0, scale: .6 }, { autoAlpha: 1, scale: 1, duration: .03, ease: 'power3.out', immediateRender: false }, tch);
      const tm = .52;
      [1, 2, 3, 4].forEach((i, k) => {
        const c = slot('card-' + i), t = tm + k * .018;
        tl.fromTo(c, { autoAlpha: 1, clipPath: 'inset(0 0 100% 0)' }, { autoAlpha: 1, clipPath: 'inset(0 0 0% 0)', duration: .03, ease: 'power2.inOut', immediateRender: false }, t);
        tl.set(chips[i], { autoAlpha: 1 }, t);
        settle('card-' + i, t);
      });
      const tf = .56;
      if (varsF && flyFab) {
        const s = varsF.gs;
        tl.to($$(FADE, varsF.el), { autoAlpha: 0, duration: .03 }, tf);
        tl.to(varsF.el, { x: varsF.gx + 60 * u, y: varsF.gy + 30 * u, autoAlpha: 0, duration: .05, ease: 'power2.in' }, tf + .005);
        tl.fromTo(flyFab, { x: varsF.gx + flyFab.o.x * s, y: varsF.gy + flyFab.o.y * s, scale: s, borderRadius: 3, autoAlpha: 1 },
          { x: T.fab.left, y: T.fab.top, scale: T.fab.width / 14, borderRadius: 7, autoAlpha: 1, duration: .05, ease: 'power3.inOut', immediateRender: false }, tf);
        tl.set(slot('fab'), { autoAlpha: 1 }, tf + .05); tl.set(flyFab, { autoAlpha: 0 }, tf + .05); settle('fab', tf + .05);
      } else { tl.fromTo(slot('fab'), { autoAlpha: 0, scale: .4 }, { autoAlpha: 1, scale: 1, duration: .05, ease: 'power3.out', immediateRender: false }, tf); settle('fab', tf + .05); }
      tl.to(phs, { autoAlpha: 0, duration: .02 }, .61);

      /* Beat 04 Implementation (60–80%): code fragments resolve into the elements they power & exit after landing */
      shoot('c-card', T['card-0'], .61, .69);
      if (D) shoot('c-map', T['card-1'], .64, .72);
      if (D) shoot('c-chips', T.chips, .67, .75); else shoot('c-chips', T['chip-0'], .64, .72);
      if (varsF && flyFab) shoot('c-fab', T.fab, .70, .78);

      /* Beat 05 Experience (80–100%): planes settle flat, one frost-sheen sweep, copy + role cards land, grid quiet */
      tl.to(stageGrid, { opacity: 0, duration: .06 }, .79);
      tl.to(devWrap, { x: 0, y: 0, scale: 1, duration: .12, ease: 'power3.inOut' }, .80);
      tl.to(stageLight, { x: F0.cx, y: F0.cy, scale: .85, duration: .12, ease: 'power3.inOut' }, .80);
      tl.fromTo(screenSheen, { xPercent: -110, opacity: 0 }, { xPercent: 120, opacity: 1, duration: .08, ease: 'power2.inOut', immediateRender: false }, .86);
      tl.to(screenSheen, { opacity: 0, duration: .02 }, .94);
      tl.to(eyebrowEl, { autoAlpha: 1, duration: .04 }, .82);
      tl.to(h1l, { yPercent: 0, duration: .07, stagger: .012, ease: 'power3.out' }, .83);
      tl.to(subl, { yPercent: 0, duration: .05, stagger: .01, ease: 'power3.out' }, .87);
      tl.to(ctas, { opacity: 1, x: 0, pointerEvents: 'auto', duration: .05, stagger: .015, ease: 'power2.out' }, .90);
      tl.to(cards, { opacity: 1, pointerEvents: 'auto', clipPath: 'inset(0 0 0% 0)', duration: .06, stagger: .02, ease: 'power2.inOut' }, .91);
      tl.to(heroThemeEl, { opacity: 1, y: 0, pointerEvents: 'auto', duration: .04, ease: 'power2.out' }, .93);
      const HDR = .34; /* the header lands here: system-bar ink flips from "on surface" to "on header" */
      const sysInk = () => { sysStatus.classList.toggle('pre', tl.progress() < HDR); };
      tl.eventCallback('onUpdate', sysInk);
      if (FX) FX.timeline(tl, { slot, D });

      st = ScrollTrigger.create({
        trigger: stage, pin: stage, start: 'top top', end: () => '+=' + Math.round(innerHeight * (D ? 2.4 : 1.3)),
        scrub: CAPTURE ? true : .8, animation: tl, anticipatePin: 1, snap: FX ? FX.snap() : undefined
      });
      if (keep) restoreKeep = keep; else devSeek();

      const mkStack = $('.mark-stack', logo);
      const applyLogoTilt = tSec => {
        if (!CAPTURE || !mkStack) return;
        const u = (1 - Math.cos(Math.PI * (tSec / 18))) / 2;
        mkStack.style.transform = `rotateX(${(-14 + 6 * u).toFixed(3)}deg) rotateY(${(-28 + 46 * u).toFixed(3)}deg)`;
      };
      if (CAPTURE) applyLogoTilt(captureTime);

      /* drift: fragments float until the pull drains it away (the "set") */
      const ph = frags.map((f, i) => i * 1.7);
      const drift = () => {
        const p = tl.progress(), a = 7 * u * (1 - smooth(p / .24));
        const t = CAPTURE ? captureTime : performance.now() / 1000;
        frags.forEach((f, i) => { gsap.set(f.fi, a > .05 ? { x: a * Math.sin(t * .55 + ph[i]), y: a * Math.cos(t * .43 + ph[i] * 1.3) } : { x: 0, y: 0 }); });
      };
      if (CAPTURE) {
        SZ._capHero = (p, tSec) => {
          captureTime = typeof tSec === 'number' ? tSec : captureTime;
          const cp = Math.max(0, Math.min(1, p));
          if (st) jump(st.start + cp * (st.end - st.start));
          if (tl) tl.progress(cp);
          sysStatus.classList.toggle('pre', cp < .34);
          applyLogoTilt(captureTime);
          drift();
        };
        SZ._capTheme = (fromTheme, toTheme, p) => {
          const cp = Math.max(0, Math.min(1, p));
          $$('.scr-wipe', screenEl).forEach(w => w.remove());
          const btn = heroThemeEl.querySelector(`button[data-theme="${toTheme}"]`);
          const activeTheme = cp >= .99 ? toTheme : fromTheme;
          screenTheme = cp > 0 ? toTheme : fromTheme;
          setInd(screenTheme);
          $$('button', heroThemeEl).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.theme === screenTheme)));
          applyStageTheme(activeTheme);
          if (cp > 0 && cp < 1 && btn) {
            const wipe = document.createElement('div');
            wipe.className = 'scr-wipe'; wipe.setAttribute('aria-hidden', 'true'); wipe.setAttribute('data-' + toTheme, '');
            const sb = screenEl.getBoundingClientRect(), bb = btn.getBoundingClientRect(), pc = v => Math.max(0, Math.min(100, v)).toFixed(1) + '%';
            const o = getComputedStyle(heroThemeEl).flexDirection === 'column' ? `100% ${pc((bb.top + bb.height / 2 - sb.top) / sb.height * 100)}` : `${pc((bb.left + bb.width / 2 - sb.left) / sb.width * 100)} 100%`;
            const e1 = .5 * (1 - Math.cos(Math.PI * cp));
            wipe.style.clipPath = `circle(${(e1 * 165).toFixed(2)}% at ${o})`;
            wipe.style.opacity = '1';
            screenEl.appendChild(wipe);
          }
        };
      }
      if (FX) FX.built({ st, stage, screenEl, bezel, logo, frags });
      gsap.ticker.add(drift);
      return () => gsap.ticker.remove(drift);
    }, stage);
    built = true; H.classList.remove('js-pending', 'hero-static');
  }

  function finalState() {
    gsap.set([fragsHost, codeHost, logo, stageLight, stageGrid, cue, phs], { autoAlpha: 0 });
    gsap.set(heroThemeEl, { opacity: 1, y: 0, pointerEvents: 'auto' });
    sysStatus.classList.remove('pre');
    st = null; tl = null;
  }

  /* the page sets scroll-behavior:smooth for anchors; programmatic scrub/skip must not be smoothed twice */
  const jump = y => { if (FX) FX.quiet(); scrollTo({ top: y, behavior: 'instant' }); };
  function devSeek() {
    if (!DEV || !st) return;
    const m = location.hash.match(/^#p=(\d*\.?\d+)/); if (!m) return;
    const p = Math.max(0, Math.min(1, +m[1]));
    jump(st.start + p * (st.end - st.start)); tl.progress(p); sysStatus.classList.toggle('pre', p < .34);
  }
  addEventListener('hashchange', devSeek);

  /* ---------- restrained physical hover tilt + glare ---------- */
  const hoverQ = matchMedia('(hover: hover) and (pointer: fine)');
  const qRx = gsap.quickTo(devWrap, 'rotationX', { duration: .45, ease: 'power3.out' });
  const qRy = gsap.quickTo(devWrap, 'rotationY', { duration: .45, ease: 'power3.out' });
  const resetHover = () => {
    qRx(0); qRy(0);
    devWrap.style.setProperty('--glare', '0');
  };
  devStage.addEventListener('pointermove', e => {
    if (mode !== 'd' || e.pointerType !== 'mouse' || !hoverQ.matches || RMQ.matches) return;
    if (st && tl && tl.progress() < .95) return;
    const r = devStage.getBoundingClientRect();
    const nx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
    const ny = Math.max(-1, Math.min(1, ((e.clientY - r.top) / r.height) * 2 - 1));
    qRx(-ny * 2.8); qRy(nx * 2.8);
    devWrap.style.setProperty('--gx', `${((nx + 1) * 50).toFixed(1)}%`);
    devWrap.style.setProperty('--gy', `${((ny + 1) * 50).toFixed(1)}%`);
    devWrap.style.setProperty('--glare', '1');
  });
  devStage.addEventListener('pointerleave', resetHover);

  /* ---------- skip: play the rest smoothly, keep scroll in sync, interruptible ---------- */
  let kbd = false;
  function playToEnd(e) {
    if (!st) return;
    kbd = !!(e && e.detail === 0);
    const from = scrollY, to = st.end, dist = to - from;
    if (dist <= 2) return;
    const o = { y: from }, dur = Math.min(3.4, .9 + 2.8 * (1 - st.progress));
    auto = gsap.to(o, { y: to, duration: dur, ease: 'power2.inOut', onUpdate: () => jump(o.y), onComplete: () => { auto = null; if (kbd) $('#ctaStart').focus({ preventScroll: true }); } });
  }
  cue.addEventListener('click', playToEnd);
  ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(ev => addEventListener(ev, e => {
    if (!auto) return; if (ev === 'pointerdown' && e.target.closest('#cue')) return;
    auto.kill(); auto = null;
  }, { passive: true }));
  /* keyboard: tabbing into the hero's links jumps to the finished state */
  const toEnd = () => { if (st && st.progress < .97) { if (auto) auto.kill(); jump(st.end); } };
  copy.addEventListener('focusin', toEnd); heroThemeEl.addEventListener('focusin', toEnd);

  /* ---------- lifecycle ---------- */
  /* after a rebuild (resize, theme-independent), put the user back at the same point of the story. Runs after refresh, when start/end are valid. */
  let restoreKeep = 0;
  const restore = () => {
    if (!restoreKeep || !st) { restoreKeep = 0; return; }
    const k = restoreKeep; restoreKeep = 0;
    jump(st.start + k * (st.end - st.start)); tl.progress(k);
  };
  const refreshAll = () => { ScrollTrigger.refresh(); restore(); };
  let rt;
  const rebuild = () => { clearTimeout(rt); rt = setTimeout(() => { try { build(); refreshAll(); } catch (err) { console.error(err); H.classList.remove('js-pending'); H.classList.add('hero-static'); } }, 180); };
  let lastW = innerWidth, lastH = innerHeight;
  addEventListener('resize', () => { if (innerWidth === lastW && Math.abs(innerHeight - lastH) < 120) return; lastW = innerWidth; lastH = innerHeight; rebuild(); });
  RMQ.addEventListener('change', rebuild);
  /* a failed build must never leave an empty stage: fall back to the static hero */
  const safeBuild = () => {
    try { build(); refreshAll(); devSeek(); }
    catch (err) { console.error('hero build failed, showing static hero', err); if (ctx) ctx.revert(); H.classList.remove('js-pending'); H.classList.add('hero-static'); }
  };
  /* start at the top on load and reload; a hash route (#/…) or anchor is left to the router */
  if (!location.hash) scrollTo({ top: 0, behavior: 'instant' });
  /* build now (never wait on fonts); if fonts arrive later, measure once more. rebuild() keeps the user's place. */
  const fontsReady = document.fonts.status === 'loaded';
  safeBuild();
  if (!fontsReady) document.fonts.ready.then(rebuild);
  if (DEV) addEventListener('load', () => setTimeout(devSeek, 50));
  /* coming back to Home from another page: show the finished hero instead of replaying the pinned intro */
  const settle = () => {
    if (!st || !tl) return;
    if (auto) { auto.kill(); auto = null; }
    jump(st.end); tl.progress(1); sysStatus.classList.remove('pre');
  };
  SZ.hero = { get progress() { return tl ? tl.progress() : 1; }, get st() { return st; }, get auto() { return !!auto; }, playToEnd, settle, rebuild: () => { build(); refreshAll(); } };
})();
