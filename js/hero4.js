/* Subzero Hero 4 (?hero=4):
   Act 1: Design (Figma) + Code (VS Code) + Subzero 3D mark assemble the live Axis Bank screen.
   Act 2: Phone morphs into the 3D Subzero logo in center; copy + CTAs left (no eyebrow); Designer/Dev cards stacked right.
   Act 3: Subzero logo morphs back into the phone in #dsec; "Every screen. Every theme." + switcher left; stacks + 64 stat right. */
(function () {
  const H = document.documentElement;
  if (!H.classList.contains('h4')) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const RMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const DEV = /^(localhost|127\.0\.0\.1|\[::1\]|)$/.test(location.hostname) || /[?&]dev\b/.test(location.search);

  const root = $('#hero4'), stage = $('#h4Stage'), act2 = $('#h4Act2'),
    carry = $('#h4Carry'), slot2 = $('#h4Slot2'), devWrap = $('#h4DevWrap'), bezel = $('#h4Bezel'),
    screenEl = $('#h4Screen'), app = $('#h4App'), phs = $('#h4Phs'), sheen = $('#h4Sheen'),
    fragsHost = $('#h4Frags'), codeHost = $('#h4FragsCode'), logo = $('#h4Logo'),
    cue = $('#h4Cue'), stageLight = $('#h4Light'), stageGrid = $('#h4Grid'),
    dsec = $('#dsec'), dsecIn = $('#dsec .dsec-in'), dsecHead = $('#dsecHead'), dslot = $('#dsecSlot');

  /* Ensure SZ.buildFragments measures Hero 4's live screen instead of the hidden #hero #app */
  const oldApp = $('#hero #app');
  if (oldApp) oldApp.removeAttribute('id');
  app.id = 'app';

  /* ---------- static screen, logo & copy ---------- */
  SZ.renderScreen(app);
  SZ.renderSystem($('#h4Sys'));
  const sysStatus = $('#h4Sys .sys__status');

  const MKP = `<path fill-rule="evenodd" d="${SZ.MARK}"/>`;
  logo.innerHTML = `<span class="mark-wrap"><span class="mark-shadow"></span><span class="mark-stack">${Array.from({ length: 8 }, (_, i) => `<svg class="mk-slice" style="--slice:${i}" viewBox="0 0 20 20">${MKP}</svg>`).join('')}</span></span><svg class="mk-defs" aria-hidden="true" focusable="false"><defs><linearGradient id="mkTop" x1="0" y1="0" x2="1" y2="1"><stop offset="0" style="stop-color:var(--mk-top-a)"/><stop offset=".26" style="stop-color:var(--mk-top-a)"/><stop offset=".34" style="stop-color:var(--mk-top-hl)"/><stop offset=".42" style="stop-color:var(--mk-top-a)"/><stop offset="1" style="stop-color:var(--mk-top-b)"/></linearGradient></defs></svg><svg class="wm" viewBox="59 13 136 23">${SZ.LETTERS.map(p => `<path d="${p}"/>`).join('')}</svg>`;
  const slices = $$('.mk-slice', logo);

  const C_ = SZ.COPY;
  $('#h4Title').innerHTML = C_.headline.map(t => `<span class="l"><span>${t}</span></span>`).join('');
  $('#h4Sub').textContent = C_.sub;
  $('#h4CtaStart span').textContent = C_.ctaPrimary;
  $('#h4CtaComp').textContent = C_.ctaSecondary;
  $('#h4CtaStart').href = SZ.LINKS.getStarted;
  $('#h4CtaComp').href = SZ.LINKS.components;
  $$('[data-ic]', root).forEach(e => { e.innerHTML = SZ.icon(e.dataset.ic); });

  /* ---------- Act 3 (#dsec): move "Every screen. Every theme." into left column ---------- */
  const el = (t, c) => { const n = document.createElement(t); if (c) n.className = c; return n; };
  const ICO = {
    light: '<circle cx="8" cy="8" r="3"/><path d="M8 1v2M8 13v2M1 8h2M13 8h2M3 3l1.4 1.4M11.6 11.6L13 13M3 13l1.4-1.4M11.6 4.4L13 3"/>',
    dark: '<path d="M13.5 9.5A5.5 5.5 0 0 1 6.5 2.5a5.5 5.5 0 1 0 7 7z"/>',
    highcontrast: '<circle cx="8" cy="8" r="6"/><path d="M8 2a6 6 0 0 1 0 12z" fill="currentColor"/>'
  };

  const colL = el('div', 'h4-dsec-col h4-dsec-col--l');
  if (dsecHead) colL.appendChild(dsecHead);
  const themeBlk = el('div', 'h4-blk');
  themeBlk.innerHTML = `<span class="h4-blk-k">Preview theme</span><div class="h4-themes" id="h4Themes" role="group" aria-label="Theme"></div>`;
  colL.appendChild(themeBlk);

  const colR = el('div', 'h4-dsec-col h4-dsec-col--r');
  colR.innerHTML = `
    <div class="h4-blk">
      <span class="h4-blk-k">One source across stacks</span>
      <p class="h4-blk-copy">Token-driven colour, contrast and 48px touch targets shipped together.</p>
      <div class="h4-pills"><span>React</span><span>UIKit</span><span>SwiftUI</span><span>Compose</span></div>
    </div>
    <div class="h4-blk h4-stat">
      <span class="h4-blk-k">Built with Subzero</span>
      <b class="h4-stat-num">64</b>
      <span class="h4-stat-sub">components · 3 themes</span>
    </div>`;

  dsecIn.append(colL, colR);

  const themesEl = $('#h4Themes', colL);
  SZ.THEMES.forEach(t => {
    const b = el('button');
    b.type = 'button';
    b.dataset.t = t.id;
    b.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true">${ICO[t.id] || ''}</svg>${t.label}`;
    b.addEventListener('click', e => {
      const cur = SZ.theme ? SZ.theme() : 'light';
      if (t.id === cur) return;
      if (!RMQ.matches && screenEl.offsetWidth) {
        const wipe = el('div', 'scr-wipe');
        wipe.setAttribute('aria-hidden', 'true');
        wipe.setAttribute('data-' + t.id, '');
        screenEl.appendChild(wipe);
        const sb = screenEl.getBoundingClientRect(), bb = e.currentTarget.getBoundingClientRect();
        const pc = v => Math.max(0, Math.min(100, v)).toFixed(1) + '%';
        const o = `${pc((bb.left + bb.width / 2 - sb.left) / sb.width * 100)} ${pc((bb.top + bb.height / 2 - sb.top) / sb.height * 100)}`;
        gsap.timeline({ onComplete: () => wipe.remove() })
          .fromTo(wipe, { clipPath: `circle(0% at ${o})` }, { clipPath: `circle(160% at ${o})`, duration: .55, ease: 'power3.inOut' })
          .add(() => SZ.setTheme(t.id), '-=.25')
          .to(wipe, { opacity: 0, duration: .35, ease: 'power1.out' });
      } else {
        SZ.setTheme(t.id);
      }
    });
    themesEl.append(b);
  });

  const syncTheme = () => {
    const cur = SZ.theme ? SZ.theme() : 'light';
    SZ.THEMES.forEach(x => screenEl.removeAttribute('data-' + x.id));
    screenEl.setAttribute('data-' + cur, '');
    [...themesEl.children].forEach((b, i) => {
      const on = b.dataset.t === cur;
      b.setAttribute('aria-pressed', String(on));
      if (on) themesEl.style.setProperty('--i', i);
    });
  };
  syncTheme();
  document.addEventListener('sz:theme', syncTheme);

  /* ---------- geometry & timeline ---------- */
  const REF = [1328, 900];
  const SOFT = .84, SOFT_A = .55;
  const HOME = {
    appbar: [36, 78, .66], chips: [232, 176, .85], title: [44, 300, 1], card: [258, 448, .62], vars: [40, 618, .9],
    'c-appbar': [930, 72, .8], 'c-chips': [1000, 222, .8], 'c-card': [960, 420, .8], 'c-map': [1040, 580, .8], 'c-fab': [940, 700, .8]
  };
  const MASS = { appbar: .6, title: .3, card: .8, chips: .5, vars: 1, 'c-appbar': .8, 'c-chips': 1, 'c-card': .6, 'c-map': .5, 'c-fab': .4 };

  const rel = (el, sr) => {
    const r = el.getBoundingClientRect();
    return { left: r.left - sr.left, top: r.top - sr.top, right: r.right - sr.left, bottom: r.bottom - sr.top, width: r.width, height: r.height, cx: r.left - sr.left + r.width / 2, cy: r.top - sr.top + r.height / 2 };
  };
  const slot = n => app.querySelector(`[data-slot="${n}"]`);
  const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };

  let ctx = null, tl = null, st1 = null, sts = [], frags = [], dockedDsec = false, compact = false, mkK = 1;

  function dockToDsec(on) {
    if (on === dockedDsec) return;
    dockedDsec = on;
    if (on) {
      dslot.appendChild(devWrap);
      gsap.set(devWrap, { x: 0, y: 0, scale: 1, rotationY: 0, autoAlpha: 1 });
      gsap.set(carry, { autoAlpha: 0 });
    } else {
      carry.appendChild(devWrap);
      gsap.set(carry, { autoAlpha: 1 });
    }
  }

  function showStatic() {
    dslot.appendChild(devWrap);
    const slots = ['appbar', 'titlebar', 'card-0', 'card-1', 'card-2', 'card-3', 'card-4', 'fab'].map(slot);
    const chips = SZ.INVOICES.map((_, i) => slot('chip-' + i));
    gsap.set([...slots, ...chips], { autoAlpha: 1, clearProps: 'clipPath,transform' });
    gsap.set(devWrap, { autoAlpha: 1, x: 0, y: 0, scale: 1, rotationY: 0 });
    gsap.set(bezel, { autoAlpha: 1 });
    gsap.set([phs, stageLight, stageGrid, cue, fragsHost, codeHost], { autoAlpha: 0 });
    sysStatus.classList.remove('pre');
  }

  function build() {
    const keep = st1 ? st1.progress : 0;
    sts.forEach(s => s.kill()); sts = [];
    if (ctx) ctx.revert();
    dockedDsec = false;
    carry.appendChild(devWrap);
    gsap.set(carry, { autoAlpha: 1 });

    const vw = H.clientWidth, vh = innerHeight;
    compact = innerWidth < 900 || RMQ.matches;
    root.classList.toggle('h4-c', compact);
    H.classList.add('h4-dsec');
    H.classList.toggle('h4-c', compact);
    root.style.setProperty('--h4-vh', vh + 'px');

    const NAV = parseFloat(getComputedStyle(H).getPropertyValue('--nav-h')) || 64;
    const Hh = vh - NAV;

    if (compact) {
      const dsc = Math.max(.42, Math.min(.78, (vw - 48) / 380, (vh * .58) / 820));
      H.style.setProperty('--dsc', dsc.toFixed(4));
      st1 = null; tl = null;
      showStatic();
      H.classList.remove('js-pending', 'hero-static');
      return;
    }

    const dsc = Math.max(.48, Math.min(.68 * vh / 820, (Hh - 72) / 820, (vw * .28) / 380, .92));
    H.style.setProperty('--dsc', dsc.toFixed(4));

    ctx = gsap.context(() => {
      const W = stage.clientWidth, Hv = stage.clientHeight, Hhs = Hv - NAV;
      const sr = stage.getBoundingClientRect();
      const u = Math.max(.6, Math.min(1.25, Math.min(W / REF[0], Hhs / REF[1])));
      const C = { x: W / 2, y: NAV + Hhs / 2 };
      const P = (x, y) => ({ x: C.x + (x - REF[0] / 2) * u, y: C.y + (y - REF[1] / 2) * u });

      gsap.set(devWrap, { x: 0, y: 0, scale: 1, rotationY: 0 });
      const T = {};
      ['appbar', 'titlebar', 'card-0', 'card-1', 'card-2', 'card-3', 'card-4', 'fab', 'chip-0', 'chip-1', 'chip-2', 'chip-3', 'chip-4'].forEach(n => T[n] = rel(slot(n), sr));
      T.titleText = rel(app.querySelector('.app-title h3 span'), sr);
      const A = rel(devWrap, sr);
      T.list = { left: A.left, top: T['card-1'].top, width: A.width, height: A.bottom - T['card-1'].top, cx: A.cx, cy: (T['card-1'].top + A.top + A.height) / 2 };
      T.chips = T['chip-2'];

      /* placeholders inside screen */
      phs.innerHTML = '';
      const PH = {};
      ['appbar', 'titlebar', 'card-0', 'card-1', 'card-2', 'card-3', 'card-4', 'fab'].forEach(n => {
        const s = slot(n), d = document.createElement('div');
        d.className = 'ph';
        d.innerHTML = `<span>${{ appbar: 'App bar', titlebar: 'Title bar', fab: 'Add button' }[n] || 'Invoice card'}</span>`;
        Object.assign(d.style, { left: s.offsetLeft + 4 + 'px', top: s.offsetTop + 4 + 'px', width: s.offsetWidth - 8 + 'px', height: s.offsetHeight - 8 + 'px' });
        if (n === 'fab') { d.style.borderRadius = '50%'; d.classList.add('round'); }
        phs.appendChild(d); PH[n] = d;
      });

      /* fragments */
      frags = SZ.buildFragments(fragsHost, codeHost).filter(f => HOME[f.id]);
      $$('.frag', stage).forEach(el => { if (!HOME[el.dataset.id]) el.remove(); });
      frags.forEach(f => {
        const [hx, hy, hs] = HOME[f.id], p = P(hx, hy);
        f.w = f.el.offsetWidth; f.h = f.el.offsetHeight; f.hs = hs * u * SOFT; f.hx = p.x; f.hy = p.y;
        const er = f.el.getBoundingClientRect();
        if (f.mini) { const mr = f.mini.getBoundingClientRect(); f.mo = { x: mr.left - er.left, y: mr.top - er.top, w: f.mini.offsetWidth }; }
        const gs = hs * u * .94, left = f.side === 'fg', gap = 26 * u;
        f.gs = gs;
        f.gx = left ? A.left - gap - f.w * gs : A.right + gap;
        f.gy = Math.min(Math.max(C.y + (p.y + f.h * f.hs / 2 - C.y) * .94 - f.h * gs / 2, NAV + 12), Hv - f.h * gs - 12);
        if (f.side === 'vs') f.gx = A.left + A.width + gap;
        gsap.set(f.el, { x: f.hx, y: f.hy, scale: f.hs, autoAlpha: SOFT_A });
      });

      frags.filter(f => f.side === 'vs').forEach(f => {
        const ln = f.el.querySelector('.vs-code .hl'); if (!ln) return;
        const er = f.el.getBoundingClientRect(), lr = ln.getBoundingClientRect();
        const el = document.createElement('span'); el.className = 'payload'; el.innerHTML = ln.innerHTML.trim(); fragsHost.appendChild(el);
        f.pl = { el, src: ln, x: (lr.left - er.left) / f.hs, y: (lr.top - er.top) / f.hs - 3 };
        gsap.set(el, { autoAlpha: 0 });
      });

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
        flyFab = document.createElement('span'); flyFab.className = 'fly-chip';
        flyFab.style.cssText = 'width:14px;height:14px;border-radius:3px;background:var(--ds-colour-actionSecondary)';
        fragsHost.appendChild(flyFab);
        flyFab.o = { x: (sw.left - er.left) / varsF.hs, y: (sw.top - er.top) / varsF.hs };
      }

      /* initial frame 0 */
      const slots = ['appbar', 'titlebar', 'card-0', 'card-1', 'card-2', 'card-3', 'card-4', 'fab'].map(slot);
      const chips = SZ.INVOICES.map((_, i) => slot('chip-' + i));
      gsap.set([...slots, ...chips], { autoAlpha: 0 });
      gsap.set(devWrap, { autoAlpha: 0 }); gsap.set(bezel, { autoAlpha: 0 }); gsap.set(phs, { autoAlpha: 0 });
      gsap.set(logo, { x: 0, y: 0, scale: 1, transformOrigin: '50% 50%', autoAlpha: 1 });
      gsap.set(stageLight, { x: C.x, y: C.y, xPercent: -50, yPercent: -50, autoAlpha: 1 });
      sysStatus.classList.add('pre');
      gsap.set(flyChips.map(c => c.el), { autoAlpha: 0 }); if (flyFab) gsap.set(flyFab, { autoAlpha: 0 });
      gsap.set(stageGrid, { opacity: 0 }); gsap.set(sheen, { xPercent: -110, opacity: 0 }); gsap.set(cue, { autoAlpha: 1 });

      mkK = $('.mark-wrap', logo).offsetWidth / 110;
      gsap.set(slices, { x: 0, y: 0, z: i => (i - 3.5) * 4.4 * mkK });

      /* Act 1 timeline (0 → 1) */
      tl = gsap.timeline({ paused: true, defaults: { ease: 'none' } });
      tl.to({}, { duration: 1 }, 0);
      tl.to(cue, { autoAlpha: 0, duration: .04 }, 0);

      frags.forEach(f => {
        const m = MASS[f.id] || .5, t0 = .08 + m * .05, d = .25 - t0;
        tl.to(f.el, { x: f.gx, duration: d, ease: 'power2.in' }, t0);
        tl.to(f.el, { y: f.gy, scale: f.gs, duration: d, ease: 'sine.inOut' }, t0);
        tl.to(f.el, { autoAlpha: 1, duration: d }, t0);
      });
      tl.to(slices, { z: i => (i - 3.5) * 32.4 * mkK, x: i => (i - 3.5) * 4 * mkK, y: i => (i - 3.5) * -2.2 * mkK, duration: .08, stagger: .006, ease: 'power2.inOut' }, .14);
      tl.to(logo, { scale: .38, autoAlpha: 0, duration: .08, ease: 'power2.in' }, .16);
      tl.fromTo(devWrap, { autoAlpha: 0, scale: .38 }, { autoAlpha: 1, scale: 1, duration: .08, ease: 'expo.out' }, .17);
      tl.to(phs, { autoAlpha: 1, duration: .03 }, .19);
      tl.to(bezel, { autoAlpha: 1, duration: .08, ease: 'expo.out' }, .17);
      tl.to(stageGrid, { opacity: 1, duration: .05 }, .19);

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

      landDesign('appbar', T.appbar, .24, .36, slot('appbar')); shoot('c-appbar', T.appbar, .24, .36); settle('appbar', .36);
      landDesign('title', T.titleText, .31, .41, slot('titlebar'), true); settle('titlebar', .41);

      const tc0 = .43;
      landDesign('card', T['card-0'], tc0, tc0 + .08, slot('card-0')); settle('card-0', tc0 + .08);

      const tch = .51;
      if (chipsF) {
        tl.to(chipsF.el.querySelectorAll('.fg-name,.fg-prop,.fg-setb'), { autoAlpha: 0, duration: .025 }, tch + .01);
        tl.to(chipsF.el.querySelectorAll('.chip:not([data-v="overdue"])'), { autoAlpha: 0, duration: .02 }, tch + .01);
        const c = flyChips[0], tgt = T['chip-0'], S = tgt.width / c.el.offsetWidth;
        tl.set(chipsF.el.querySelector('.chip[data-v="overdue"]'), { autoAlpha: 0 }, tch);
        tl.fromTo(c.el, { x: chipsF.gx + c.ox * chipsF.gs, y: chipsF.gy + c.oy * chipsF.gs, scale: chipsF.gs, autoAlpha: 1 },
          { x: tgt.left, y: tgt.top, scale: S, autoAlpha: 1, duration: .045, ease: 'power3.inOut', immediateRender: false }, tch);
        tl.set(chips[0], { autoAlpha: 1 }, tch + .045); tl.set(c.el, { autoAlpha: 0 }, tch + .045);
        tl.set(chipsF.el, { autoAlpha: 0 }, tch + .045);
      }

      const tm = .55;
      [1, 2, 3, 4].forEach((i, k) => {
        const c = slot('card-' + i), t = tm + k * .018;
        tl.fromTo(c, { autoAlpha: 1, clipPath: 'inset(0 0 100% 0)' }, { autoAlpha: 1, clipPath: 'inset(0 0 0% 0)', duration: .03, ease: 'power2.inOut', immediateRender: false }, t);
        tl.set(chips[i], { autoAlpha: 1 }, t);
        settle('card-' + i, t);
      });

      const tf = .60;
      if (varsF && flyFab) {
        const s = varsF.gs;
        tl.to($$(FADE, varsF.el), { autoAlpha: 0, duration: .03 }, tf);
        tl.to(varsF.el, { x: varsF.gx + 60 * u, y: varsF.gy + 30 * u, autoAlpha: 0, duration: .05, ease: 'power2.in' }, tf + .005);
        tl.fromTo(flyFab, { x: varsF.gx + flyFab.o.x * s, y: varsF.gy + flyFab.o.y * s, scale: s, borderRadius: 3, autoAlpha: 1 },
          { x: T.fab.left, y: T.fab.top, scale: T.fab.width / 14, borderRadius: 7, autoAlpha: 1, duration: .05, ease: 'power3.inOut', immediateRender: false }, tf);
        tl.set(slot('fab'), { autoAlpha: 1 }, tf + .05); tl.set(flyFab, { autoAlpha: 0 }, tf + .05); settle('fab', tf + .05);
      }
      tl.to(phs, { autoAlpha: 0, duration: .02 }, .66);

      shoot('c-card', T['card-0'], .65, .74);
      shoot('c-map', T['card-1'], .68, .77);
      shoot('c-chips', T.chips, .71, .80);
      if (varsF && flyFab) shoot('c-fab', T.fab, .74, .83);

      tl.to(stageGrid, { opacity: 0, duration: .06 }, .83);
      tl.to(stageLight, { autoAlpha: 0, duration: .08 }, .86);
      tl.fromTo(sheen, { xPercent: -110, opacity: 0 }, { xPercent: 120, opacity: 1, duration: .09, ease: 'power2.inOut', immediateRender: false }, .88);
      tl.to(sheen, { opacity: 0, duration: .03 }, .97);
      tl.eventCallback('onUpdate', () => { sysStatus.classList.toggle('pre', tl.progress() < .36); });

      st1 = ScrollTrigger.create({
        trigger: stage, pin: stage, start: 'top top', end: () => '+=' + Math.round(innerHeight * 1.8),
        scrub: .65, animation: tl, anticipatePin: 1, invalidateOnRefresh: true
      });
      sts.push(st1);

      /* ---------- Deterministic morphs (Phone ↔ Subzero 3D Logo ↔ Phone) ---------- */
      const applyMorph12 = p => {
        dockToDsec(false);
        const kOut = smooth(p / .58);
        const kIn = smooth((p - .32) / .68);
        gsap.set(devWrap, {
          autoAlpha: 1 - kOut,
          scale: 1 - .36 * kOut,
          rotationY: 16 * kOut,
          x: 0,
          y: 0
        });
        gsap.set(logo, {
          autoAlpha: kIn,
          scale: .48 + .56 * kIn,
          x: 0,
          y: 0
        });
        const sl = 1 - kIn;
        slices.forEach((s, i) => {
          const d = i - 3.5;
          gsap.set(s, { z: d * (4.4 + 24 * sl) * mkK, x: d * 3.5 * mkK * sl, y: d * -2 * mkK * sl });
        });
      };

      const applyMorph23 = p => {
        if (p >= .995) {
          gsap.set(logo, { autoAlpha: 0 });
          dockToDsec(true);
          return;
        }
        dockToDsec(false);
        const kOut = smooth(p / .58);
        const kIn = smooth((p - .32) / .68);
        gsap.set(logo, {
          autoAlpha: 1 - kOut,
          scale: 1.04 - .54 * kOut,
          x: 0,
          y: 0
        });
        slices.forEach((s, i) => {
          const d = i - 3.5;
          gsap.set(s, { z: d * (4.4 + 24 * kOut) * mkK, x: d * 3.5 * mkK * kOut, y: d * -2 * mkK * kOut });
        });
        gsap.set(devWrap, {
          autoAlpha: kIn,
          scale: .64 + .36 * kIn,
          rotationY: -16 * (1 - kIn),
          x: 0,
          y: 0
        });
      };

      /* Morph 1: Act 1 → Act 2 (Phone → Subzero 3D logo) */
      sts.push(ScrollTrigger.create({
        trigger: act2, start: 'top bottom', end: 'top top', invalidateOnRefresh: true,
        onUpdate: s => {
          logo.classList.toggle('no-wm', s.progress > .001);
          if (s.progress > .001 && s.progress < 1) applyMorph12(s.progress);
          else if (s.progress >= 1 && ScrollTrigger.positionInViewport(dsec, 'top') >= 1) applyMorph12(1);
        },
        onLeaveBack: () => { logo.classList.remove('no-wm'); if (tl) tl.progress(tl.progress()); }
      }));

      /* Act 2 reveal */
      const act2Els = [$('#h4Copy'), $('#h4Roles')];
      gsap.set(act2Els, { autoAlpha: 0, y: 24 });
      sts.push(ScrollTrigger.create({
        trigger: act2, start: 'top 62%', once: true,
        onEnter: () => gsap.to(act2Els, { autoAlpha: 1, y: 0, duration: .7, stagger: .12, ease: 'power3.out' })
      }));

      /* Morph 2: Act 2 → Act 3 #dsec (Subzero 3D logo → Phone) */
      sts.push(ScrollTrigger.create({
        trigger: dsec, start: 'top bottom', end: 'top top', invalidateOnRefresh: true,
        onUpdate: s => {
          if (s.progress > .001) applyMorph23(s.progress);
        },
        onLeaveBack: () => applyMorph12(1)
      }));

      /* The fixed icy backdrop only belongs to the hero + #dsec; fade it out as #dsec scrolls away so it never tints later sections */
      const bgEl = $('#h4Bg');
      if (bgEl) sts.push(ScrollTrigger.create({
        trigger: dsec, start: 'bottom 85%', end: 'bottom 35%', invalidateOnRefresh: true,
        onUpdate: s => { bgEl.style.setProperty('--h4-bgo', String(1 - s.progress)); },
        onLeaveBack: () => { bgEl.style.removeProperty('--h4-bgo'); }
      }));

      /* Act 3 reveal */
      const dsecReveal = [colL, colR];
      gsap.set(dsecReveal, { autoAlpha: 0, y: 24 });
      sts.push(ScrollTrigger.create({
        trigger: dsec, start: 'top 62%', once: true,
        onEnter: () => gsap.to(dsecReveal, { autoAlpha: 1, y: 0, duration: .7, stagger: .12, ease: 'power3.out' })
      }));

      /* Gentle drift on Act 1 fragments before they lock */
      const ph = frags.map((_, i) => i * 1.7);
      const drift = () => {
        const p = tl ? tl.progress() : 1, a = 7 * u * (1 - smooth(p / .24));
        const t = performance.now() / 1000;
        frags.forEach((f, i) => { gsap.set(f.fi, a > .05 ? { x: a * Math.sin(t * .55 + ph[i]), y: a * Math.cos(t * .43 + ph[i] * 1.3) } : { x: 0, y: 0 }); });
      };
      gsap.ticker.add(drift);
      return () => gsap.ticker.remove(drift);
    }, root);

    if (keep && st1) {
      scrollTo({ top: st1.start + keep * (st1.end - st1.start), behavior: 'instant' });
      tl.progress(keep);
    }
    devSeek();
    H.classList.remove('js-pending', 'hero-static');
  }

  function devSeek() {
    if (!DEV || !st1) return;
    const m = location.hash.match(/^#p=(\d*\.?\d+)/);
    if (!m) return;
    const p = Math.max(0, Math.min(1, +m[1]));
    scrollTo({ top: st1.start + p * (st1.end - st1.start), behavior: 'instant' });
    tl.progress(p);
    sysStatus.classList.toggle('pre', p < .36);
  }
  addEventListener('hashchange', devSeek);

  cue.addEventListener('click', () => {
    if (!st1) return;
    const o = { y: scrollY };
    gsap.to(o, { y: st1.end, duration: 2.2, ease: 'power2.inOut', onUpdate: () => scrollTo({ top: o.y, behavior: 'instant' }) });
  });

  /* ---------- Subzero mark cursor trail (no snowflakes) ---------- */
  if (matchMedia('(hover:hover) and (pointer:fine)').matches && !RMQ.matches) {
    const N = 18, ms = [], ps = [];
    for (let i = 0; i < N; i++) {
      const m = el('div', 'h4-cur');
      m.setAttribute('aria-hidden', 'true');
      m.innerHTML = `<svg viewBox="0 0 20 20"><path fill-rule="evenodd" d="${SZ.MARK}"/></svg>`;
      document.body.append(m);
      ms.push(m);
      ps.push({ x: -99, y: -99 });
    }
    let mx = -99, my = -99, on = false, f = 0;
    addEventListener('pointermove', e => {
      mx = e.clientX; my = e.clientY;
      on = !compact && !!(e.target.closest && e.target.closest('.h4,.dsec'));
      if (!f && on) ps.forEach(p => { p.x = mx; p.y = my; });
    }, { passive: true });
    H.addEventListener('mouseleave', () => { on = false; });
    gsap.ticker.add(time => {
      f += ((on ? 1 : 0) - f) * .12;
      if (f < .01) { f = 0; ms.forEach(m => { m.style.opacity = 0; }); return; }
      let px = mx, py = my;
      ps.forEach((p, i) => {
        p.x += (px - p.x) * (.42 - i * .015);
        p.y += (py - p.y) * (.42 - i * .015);
        const k = 1 - i / N, gap = Math.min(1, Math.hypot(px - p.x, py - p.y) / 5);
        gsap.set(ms[i], { x: p.x - 9, y: p.y - 9, scale: .35 + .75 * k, rotation: time * 50 + i * 28, opacity: f * gap * k * .9 });
        px = p.x; py = p.y;
      });
    });
  }

  let rt, lastW = innerWidth, lastH = innerHeight;
  addEventListener('resize', () => {
    if (innerWidth === lastW && Math.abs(innerHeight - lastH) < 120) return;
    lastW = innerWidth; lastH = innerHeight;
    clearTimeout(rt);
    rt = setTimeout(() => { build(); ScrollTrigger.refresh(); }, 180);
  });
  RMQ.addEventListener('change', () => { build(); ScrollTrigger.refresh(); });

  try { build(); ScrollTrigger.refresh(); }
  catch (err) { console.error('hero4 build failed', err); H.classList.remove('js-pending'); H.classList.add('hero-static'); }
  if (document.fonts && document.fonts.status !== 'loaded') {
    document.fonts.ready.then(() => { build(); ScrollTrigger.refresh(); });
  }
})();
