/* Hero 1 enhancement layer. Everything here is optional: hero.js calls SZ.heroFx when it exists,
   and ?fx=off (or ?capture, Hero 2, reduced motion) leaves SZ.heroFx undefined so the hero behaves exactly as v1. */
(function () {
  const Q = location.search, H = document.documentElement;
  if (/[?&]fx=off\b/.test(Q) || /[?&]capture\b/.test(Q) || H.classList.contains('h2') || !window.gsap) return;
  const RMQ = matchMedia('(prefers-reduced-motion: reduce)');
  if (RMQ.matches) return;
  const $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  H.classList.add('fx');

  let tl = null, st = null, stage = null, screenEl = null, bezel = null, stack = null, logoEl = null;
  let muteUntil = 0, quietUntil = 0, kbdUntil = 0, lastFire = 0, lastInput = performance.now();
  const t0 = performance.now();

  /* ---------- optional sound (off by default, synthesised, never on scroll or hover) ---------- */
  const SND_KEY = 'sz-hero-sound';
  let actx = null, soundOn = false;
  const ensureCtx = () => {
    if (!actx) { const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return null; actx = new AC(); }
    if (actx.state === 'suspended') actx.resume();
    return actx;
  };
  const voice = (freq, peak, dur, type, when) => {
    const t = actx.currentTime + (when || 0), o = actx.createOscillator(), g = actx.createGain(), f = actx.createBiquadFilter();
    o.type = type; o.frequency.value = freq; f.type = 'lowpass'; f.frequency.value = 2400;
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(peak, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
    o.connect(f); f.connect(g); g.connect(actx.destination); o.start(t); o.stop(t + dur + .02);
  };
  /* heavier pieces sound lower: mass .3 to 1 maps to about 1000 to 440 Hz */
  const tick = mass => { if (!soundOn || !actx || actx.state !== 'running') return; const f = 1000 - clamp((mass - .3) / .7, 0, 1) * 560; voice(f, .035, .09, 'sine'); voice(f * 2, .01, .05, 'triangle'); };
  const lock = () => { if (!soundOn || !actx || actx.state !== 'running') return; voice(330, .022, .14, 'sine'); voice(495, .02, .12, 'sine', .012); };

  /* ---------- landing moments ---------- */
  const rings = new Map();
  let ringHost = null;
  const ringFor = (key, el) => {
    let r = rings.get(key);
    if (!r) { r = document.createElement('i'); r.className = 'fx-ring'; ringHost.appendChild(r); rings.set(key, r); }
    if (el) Object.assign(r.style, { left: el.offsetLeft + 'px', top: el.offsetTop + 'px', width: el.offsetWidth + 'px', height: el.offsetHeight + 'px', borderRadius: getComputedStyle(el).borderRadius });
    else Object.assign(r.style, { left: 0, top: 0, width: '360px', height: '800px', borderRadius: '42px' });
    return r;
  };
  let LAND = [], pending = null, flushRaf = 0;
  const fire = L => {
    const now = performance.now();
    if (now < muteUntil || now - lastFire < 90 || document.hidden) return;
    lastFire = now;
    const k = st && st.direction < 0 ? .45 : 1; /* arriving backwards is quieter */
    L.els().forEach(([key, el]) => { const r = ringFor(key, el); gsap.fromTo(r, { opacity: .9 * k }, { opacity: 0, duration: .18, ease: 'power2.out', overwrite: true }); });
    gsap.timeline({ overwrite: 'auto' })
      .to([bezel, screenEl], { scale: 1 - .006 * k, duration: .07, ease: 'power2.inOut' })
      .to([bezel, screenEl], { scale: 1, duration: .13, ease: 'expo.out' });
    if (L.name === 'seat') lock(); else tick(L.mass);
  };
  /* a jump can cross several landings in one frame: only the last one fires */
  const queue = L => { pending = L; if (!flushRaf) flushRaf = requestAnimationFrame(() => { flushRaf = 0; const p = pending; pending = null; if (p) fire(p); }); };

  /* ---------- beat captions ---------- */
  const CAPS = [[0, '00', 'Scroll to build'], [.06, '01', 'Foundation'], [.2, '02', 'Structure'], [.4, '03', 'Components'], [.6, '04', 'Implementation'], [.8, '05', 'Experience']];
  const CAP_END = .86;
  let capEl = null, capIdx = -2;
  const capUpdate = () => {
    if (!capEl || !tl) return;
    const p = tl.progress();
    let i = -1; if (p < CAP_END) for (let k = 0; k < CAPS.length; k++) if (p >= CAPS[k][0]) i = k;
    if (i === capIdx) return;
    capIdx = i;
    const [a, b] = capEl.children, on = a.classList.contains('on') ? a : b, off = on === a ? b : a;
    if (i < 0) { on.classList.remove('on'); return; }
    off.innerHTML = `<b>${CAPS[i][1]}</b>${CAPS[i][2]}`; off.classList.add('on'); on.classList.remove('on');
  };

  /* ---------- intro: slices settle, fragments fade in ---------- */
  const INTRO = 1.2;
  let introStarted = false, introDone = false, introSlices = null, introFrags = null;
  const finishIntro = () => {
    if (introDone) return;
    introDone = true;
    if (introSlices) introSlices.progress(1); if (introFrags) introFrags.progress(1);
  };
  ['wheel', 'touchstart', 'pointerdown', 'keydown'].forEach(e => addEventListener(e, finishIntro, { passive: true, capture: true }));
  const startIntro = (frags, logo) => {
    if (!introStarted) {
      introStarted = true;
      if (scrollY > 8) { introDone = true; return; }
      const slices = $$('.mk-slice', logo), K = $('.mark-wrap', logo).offsetWidth / 110;
      introSlices = gsap.from(slices, { z: i => '+=' + ((i - 3.5) * 14 * K).toFixed(2), duration: INTRO, ease: 'expo.out', onComplete: () => gsap.set(slices, { clearProps: 'transform' }) });
    }
    if (introDone) return;
    const el = (performance.now() - t0) / 1000;
    if (el >= INTRO) { introDone = true; return; }
    const fis = frags.map(f => f.fi).filter(Boolean);
    if (introFrags) introFrags.kill();
    introFrags = gsap.fromTo(fis, { opacity: 0 }, { opacity: 1, duration: .9, stagger: .07, ease: 'power2.out', onComplete: () => gsap.set(fis, { clearProps: 'opacity' }) });
    introFrags.time(el);
  };

  /* ---------- pointer parallax on the logo stack ---------- */
  const hoverQ = matchMedia('(hover: hover) and (pointer: fine)');
  const par = { rx: -12, ry: -22 };
  let parOn = false, parIdle = 0;
  const applyPar = () => { stack.style.transform = `rotateX(${par.rx.toFixed(2)}deg) rotateY(${par.ry.toFixed(2)}deg)`; };
  let qx = null, qy = null;
  const parRelease = () => {
    if (!parOn) return;
    parOn = false; clearTimeout(parIdle);
    /* hand the tilt back to the CSS loop at the matching phase so nothing jumps */
    const u = clamp((par.ry + 28) / 46, 0, 1), ph = Math.acos(1 - 2 * u) / Math.PI;
    gsap.to(par, { rx: -14 + 6 * u, duration: .5, ease: 'power2.inOut', overwrite: true, onUpdate: applyPar, onComplete: () => {
      if (parOn) return;
      stack.style.transform = ''; stack.style.animation = `mkTilt 18s ease-in-out ${(-ph * 18).toFixed(2)}s infinite alternate`;
    } });
  };
  const onMove = e => {
    if (!stack || e.pointerType !== 'mouse' || !hoverQ.matches || H.classList.contains('m')) return;
    if (!tl || tl.progress() > .1) { parRelease(); return; }
    if (!parOn) {
      const m = new DOMMatrix(getComputedStyle(stack).transform);
      par.rx = Math.asin(clamp(m.m23, -1, 1)) * 180 / Math.PI; par.ry = Math.asin(clamp(m.m31, -1, 1)) * 180 / Math.PI;
      stack.style.animation = 'none'; applyPar(); parOn = true;
      gsap.killTweensOf(par);
      qx = gsap.quickTo(par, 'rx', { duration: .7, ease: 'power3.out', onUpdate: applyPar });
      qy = gsap.quickTo(par, 'ry', { duration: .7, ease: 'power3.out', onUpdate: applyPar });
    }
    const nx = clamp(e.clientX / innerWidth * 2 - 1, -1, 1), ny = clamp(e.clientY / innerHeight * 2 - 1, -1, 1);
    qx(-12 - ny * 6); qy(-22 + nx * 6);
    clearTimeout(parIdle); parIdle = setTimeout(parRelease, 2200);
  };
  addEventListener('pointermove', onMove, { passive: true });

  /* ---------- cue: a gentle nudge after about 4s without input ---------- */
  const touch = () => { lastInput = performance.now(); };
  ['wheel', 'keydown', 'pointermove', 'pointerdown', 'touchstart', 'scroll'].forEach(e => addEventListener(e, touch, { passive: true }));
  setInterval(() => {
    const cue = $('#cue');
    if (!cue || !tl || tl.progress() > .04 || document.hidden || performance.now() - lastInput < 4000) return;
    const arr = $('.arr', cue); if (!arr) return;
    arr.classList.remove('fx-nudge'); void arr.offsetWidth; arr.classList.add('fx-nudge');
    lastInput = performance.now() - 1500;
  }, 1000);

  /* keyboard navigation must never be snapped */
  addEventListener('keydown', e => { if (/^(Arrow|Page|Home|End| |Space)/.test(e.key)) kbdUntil = performance.now() + 1600; }, { capture: true, passive: true });

  /* ---------- sound toggle ---------- */
  const buildToggle = () => {
    if ($('.fx-snd')) return;
    const b = document.createElement('button');
    b.type = 'button'; b.className = 'fx-snd'; b.setAttribute('aria-pressed', 'false'); b.setAttribute('aria-label', 'Sound effects'); b.title = 'Sound effects';
    b.innerHTML = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z"/><path class="w" d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a8 8 0 0 1 0 11"/><path class="x" d="M16 9.5l5 5M21 9.5l-5 5"/></svg>';
    b.addEventListener('click', () => {
      soundOn = !soundOn;
      if (soundOn && !ensureCtx()) soundOn = false;
      b.setAttribute('aria-pressed', String(soundOn));
      try { localStorage.setItem(SND_KEY, soundOn ? '1' : '0'); } catch (e) { /* storage may be blocked */ }
      if (soundOn) tick(.6);
    });
    stage.appendChild(b);
  };

  /* ---------- hooks used by hero.js ---------- */
  const MASSN = { appbar: .6, title: .3, card: .8, cards: .8, fab: 1, seat: 1 };
  window.SZ = window.SZ || {};
  SZ.heroFx = {
    /* called whenever hero.js programmatically moves the scroll position */
    quiet() { quietUntil = performance.now() + 700; },
    /* timeline: labels, landing calls and the caption driver */
    timeline(t, o) {
      tl = t;
      const prev = t.eventCallback('onUpdate');
      t.eventCallback('onUpdate', () => { if (prev) prev(); capUpdate(); });
      const slotEls = names => () => names.map(n => [n, o.slot(n)]);
      LAND = [
        { name: 'appbar', t: .34, mass: MASSN.appbar, els: slotEls(['appbar']) },
        o.D && { name: 'title', t: .39, mass: MASSN.title, els: slotEls(['titlebar']) },
        { name: 'card', t: .49, mass: MASSN.card, els: slotEls(['card-0']) },
        { name: 'cards', t: .595, mass: MASSN.cards, els: slotEls(['card-1', 'card-2', 'card-3', 'card-4']) },
        { name: 'fab', t: .61, mass: MASSN.fab, els: slotEls(['fab']) },
        { name: 'seat', t: .92, mass: MASSN.seat, els: () => [['seat', null]] }
      ].filter(Boolean);
      LAND.forEach(L => { t.addLabel('fx:' + L.name, L.t); t.call(() => queue(L), null, L.t); });
      ['rest', 'structure', 'components', 'code'].forEach((n, i) => t.addLabel('snap:' + n, [0, .39, .61, .8][i]));
    },
    /* soft snap to resolved frames only */
    snap() {
      const pts = [0, .39, .61, .8, 1];
      const off = () => {
        const now = performance.now();
        return RMQ.matches || H.classList.contains('m') || now < kbdUntil || now < quietUntil || (SZ.hero && SZ.hero.auto);
      };
      return {
        snapTo: v => { if (off()) return v; if (v >= CAP_END) return 1; return pts.reduce((a, b) => Math.abs(b - v) < Math.abs(a - v) ? b : a); },
        delay: .15, duration: { min: .25, max: .7 }, ease: 'power2.inOut', inertia: false
      };
    },
    built(o) {
      st = o.st; stage = o.stage; screenEl = o.screenEl; bezel = o.bezel; logoEl = o.logo; stack = $('.mark-stack', o.logo);
      muteUntil = performance.now() + 300;
      if (!ringHost) { ringHost = document.createElement('div'); ringHost.className = 'fx-rings'; ringHost.setAttribute('aria-hidden', 'true'); screenEl.insertBefore(ringHost, $('#sys')); }
      if (!capEl) { capEl = document.createElement('div'); capEl.className = 'fx-cap'; capEl.setAttribute('aria-hidden', 'true'); capEl.innerHTML = '<span></span><span></span>'; stage.appendChild(capEl); }
      capIdx = -2; capUpdate();
      buildToggle();
      startIntro(o.frags, o.logo);
    }
  };
})();
