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
  /* A small score in D minor: a slow organ-like pad that opens as the system assembles, bell notes on each landing
     (heavier pieces sound lower), and one resolving chord when the build locks. Everything runs through a soft reverb. */
  const HZ = n => 440 * Math.pow(2, (n - 69) / 12); /* MIDI note to Hz */
  const SCALE = [74, 72, 69, 65, 62]; /* D5 C5 A4 F4 D4: mass .3 to 1 walks downwards */
  let master = null, verb = null, pad = null;
  const buildBus = () => {
    const c = actx, comp = c.createDynamicsCompressor();
    master = c.createGain(); master.gain.value = 0; verb = c.createConvolver();
    const len = c.sampleRate * 3.2, buf = c.createBuffer(2, len, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const d = buf.getChannelData(ch); for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6); }
    verb.buffer = buf;
    const wet = c.createGain(); wet.gain.value = .55;
    master.connect(comp); master.connect(verb); verb.connect(wet); wet.connect(comp); comp.connect(c.destination);
  };
  const env = (g, t, peak, a, dur) => { g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(peak, t + a); g.gain.exponentialRampToValueAtTime(.0001, t + dur); };
  const voice = (freq, peak, dur, type, when, atk) => {
    const t = actx.currentTime + (when || 0), o = actx.createOscillator(), g = actx.createGain();
    o.type = type; o.frequency.value = freq; env(g, t, peak, atk || .006, dur);
    o.connect(g); g.connect(master); o.start(t); o.stop(t + dur + .05);
  };
  const live = () => soundOn && actx && actx.state === 'running' && master && heroLive();
  /* sound belongs to the hero only: the home page, and not further down than the pinned stage */
  const onHome = () => { const h = document.getElementById('pageHome'); return !!h && h.classList.contains('on'); };
  const heroLive = () => onHome() && !document.hidden && (!st || scrollY <= st.end + 40);
  let gateOn = null;
  const gate = () => {
    if (!actx || !master || !soundOn) return;
    const on = heroLive();
    if (on === gateOn) return;
    gateOn = on;
    master.gain.cancelScheduledValues(actx.currentTime);
    master.gain.setTargetAtTime(on ? .8 : 0, actx.currentTime, on ? .3 : .6); /* leaving the hero: a slow fade, not a cut */
  };
  addEventListener('scroll', gate, { passive: true });
  addEventListener('hashchange', gate);
  const bell = (midi, k) => { const f = HZ(midi); voice(f, .05 * k, 1.8, 'sine'); voice(f * 2.01, .018 * k, .7, 'sine'); voice(f * 3.99, .006 * k, .25, 'sine'); };
  /* a short rising glide under each note: the "system acknowledges" cue */
  const chirp = () => { const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(1800, t); o.frequency.exponentialRampToValueAtTime(2900, t + .09); env(g, t, .008, .01, .11); o.connect(g); g.connect(master); o.start(t); o.stop(t + .14); };
  const tick = mass => { if (!live()) return; const i = Math.round(clamp((mass - .3) / .7, 0, 1) * (SCALE.length - 1)); bell(SCALE[i], 1); chirp(); };
  const lock = () => {
    if (!live()) return;
    const t = actx.currentTime;
    [50, 57, 62, 66, 69, 74].forEach((m, i) => voice(HZ(m), i ? .03 : .06, 4.2, i < 2 ? 'sine' : 'triangle', i * .05, .5)); /* D major, opening up */
    const o = actx.createOscillator(), g = actx.createGain(); o.type = 'sine'; o.frequency.setValueAtTime(70, t); o.frequency.exponentialRampToValueAtTime(36, t + 1.1);
    env(g, t, .16, .02, 1.3); o.connect(g); g.connect(master); o.start(t); o.stop(t + 1.4);
    bell(86, 1.1);
    padTo(0, 2.5);
  };
  /* the pad: sub, fifth and a detuned saw pair behind a low-pass that opens with scroll progress */
  const padStart = () => {
    if (pad || !actx) return;
    const c = actx, out = c.createGain(), lp = c.createBiquadFilter(), lfo = c.createOscillator(), lg = c.createGain(), oscs = [];
    out.gain.value = 0; lp.type = 'lowpass'; lp.frequency.value = 260; lp.Q.value = .6;
    [[38, 'sine', 0, .5], [45, 'sine', 0, .3], [50, 'sawtooth', -6, .1], [50, 'sawtooth', 7, .1], [57, 'triangle', 0, .22], [62, 'sawtooth', 4, .05]].forEach(([m, ty, det, gn]) => {
      const o = c.createOscillator(), g = c.createGain(); o.type = ty; o.frequency.value = HZ(m); o.detune.value = det; g.gain.value = gn; o.connect(g); g.connect(lp); o.start(); oscs.push(o);
    });
    lfo.frequency.value = .11; lg.gain.value = 90; lfo.connect(lg); lg.connect(lp.frequency); lfo.start(); oscs.push(lfo);
    lp.connect(out); out.connect(master);
    pad = { out, lp, oscs };
  };
  const padTo = (g, tc) => { if (pad) pad.out.gain.setTargetAtTime(g, actx.currentTime, tc); };
  const padStop = () => { if (!pad) return; const p = pad; pad = null; p.out.gain.setTargetAtTime(0, actx.currentTime, .15); setTimeout(() => p.oscs.forEach(o => { try { o.stop(); } catch (e) { /* already stopped */ } }), 900); };
  const padUpdate = p => {
    if (!live() || !pad) return;
    pad.lp.frequency.setTargetAtTime(240 + clamp(p / .9, 0, 1) * 1900, actx.currentTime, .25);
    padTo(p >= .9 ? 0 : .05 + clamp(p / .9, 0, 1) * .07, p >= .9 ? 1.2 : .4);
  };
  /* "online": a rising sweep and an open fifth when the user turns sound on */
  const powerUp = () => {
    const t = actx.currentTime, o = actx.createOscillator(), g = actx.createGain();
    o.type = 'sine'; o.frequency.setValueAtTime(110, t); o.frequency.exponentialRampToValueAtTime(880, t + .9); env(g, t, .05, .6, 1); o.connect(g); g.connect(master); o.start(t); o.stop(t + 1.1);
    bell(62, .9); voice(HZ(69), .03, 1.6, 'sine', .18);
  };
  const soundOnNow = () => {
    if (!master) buildBus();
    gateOn = null; master.gain.cancelScheduledValues(actx.currentTime);
    if (heroLive()) { gateOn = true; master.gain.setTargetAtTime(.8, actx.currentTime, .05); powerUp(); padStart(); padUpdate(tl ? tl.progress() : 0); }
    else gateOn = false;
  };
  const soundOffNow = () => { gateOn = null; if (master) master.gain.setTargetAtTime(0, actx.currentTime, .08); padStop(); };
  /* sparkle: tiny high bells that climb the D major pentatonic while the words appear, over an airy swell */
  const SPARK = [86, 88, 90, 93, 95, 98];
  const sparkle = k => { if (!live()) return; voice(HZ(SPARK[Math.min(SPARK.length - 1, Math.floor(k / 2))]), .011, .8, 'sine'); };
  let noiseBuf = null;
  const swell = () => {
    if (!live()) return;
    const c = actx, t = c.currentTime;
    if (!noiseBuf) { noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
    const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = noiseBuf; f.type = 'bandpass'; f.Q.value = 1.1; f.frequency.setValueAtTime(500, t); f.frequency.exponentialRampToValueAtTime(5200, t + 1.5);
    g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.022, t + .9); g.gain.exponentialRampToValueAtTime(.0001, t + 1.9);
    s.connect(f); f.connect(g); g.connect(master); s.start(t); s.stop(t + 2);
  };
  document.addEventListener('visibilitychange', () => { if (!actx || !soundOn) return; if (document.hidden) actx.suspend(); else actx.resume(); });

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

  /* ---------- copy reveal: letters for the eyebrow and headline, words for the sub (time-based, plays once the copy lands) ---------- */
  const COPY_AT = .83, COPY_RESET = .78;
  let copyTL = null, copyShown = false, copyOut = null, copyParts = null;
  const splitInto = (root, unit) => {
    const out = [];
    const walk = node => {
      [...node.childNodes].forEach(n => {
        if (n.nodeType === 3) {
          const frag = document.createElement('span'); /* one wrapper per text run keeps flex parents (the eyebrow) laid out as before */
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.appendChild(document.createTextNode(part)); return; }
            if (unit === 'char') {
              const w = document.createElement('span'); w.style.cssText = 'display:inline-block;white-space:nowrap'; w.setAttribute('aria-hidden', 'true');
              [...part].forEach(ch => { const s = document.createElement('span'); s.className = 'fx-ch'; s.textContent = ch; w.appendChild(s); out.push(s); });
              frag.appendChild(w);
            } else { const s = document.createElement('span'); s.className = 'fx-ch'; s.textContent = part; frag.appendChild(s); out.push(s); }
          });
          n.replaceWith(frag);
        } else if (n.nodeType === 1) walk(n);
      });
    };
    walk(root);
    return out;
  };
  const buildCopy = () => {
    /* hero.js builds inside a gsap context that reverts on rebuild, which wipes these tweens: re-create them whenever they are gone */
    if (copyTL && copyTL.getChildren(false).length) return;
    if (!window.gsap) return;
    if (!copyParts) {
      const eb = $('#eyebrow'), h1 = $('#heroTitle'), sub = $('#heroSub');
      if (!eb || !h1 || !sub) return;
      h1.setAttribute('aria-label', h1.textContent); eb.setAttribute('aria-label', eb.textContent);
      copyParts = { ec: splitInto(eb, 'char'), hc: splitInto(h1, 'char'), sw: splitInto(sub, 'word') };
    }
    const { ec, hc, sw } = copyParts;
    if (copyOut) { copyOut.kill(); copyOut = null; }
    copyShown = false;
    gsap.set([...ec, ...hc, ...sw], { opacity: 0 });
    copyTL = gsap.timeline({ paused: true })
      .fromTo(ec, { opacity: 0, y: 6 }, { opacity: 1, y: 0, duration: .6, stagger: .014, ease: 'expo.out' }, 0)
      .fromTo(hc, { opacity: 0, yPercent: 55 }, { opacity: 1, yPercent: 0, duration: 1, stagger: .02, ease: 'expo.out' }, .12)
      .fromTo(sw, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .8, stagger: .035, ease: 'expo.out' }, .9)
      .call(swell, null, .05);
    for (let k = 0; k < 12; k++) copyTL.call(() => sparkle(k), null, .2 + k * .08);
  };
  const copyUpdate = p => {
    /* the reveal must never run without its tweens (that would leave the copy blank): rebuild first */
    if (!copyTL || !copyTL.getChildren(false).length) buildCopy();
    if (!copyTL) return;
    if (p >= COPY_AT && !copyShown) {
      copyShown = true;
      const now = performance.now();
      if (copyOut) { copyOut.kill(); copyOut = null; }
      if (now < quietUntil || now < muteUntil) copyTL.progress(1); else copyTL.restart();
    } else if (p < COPY_RESET && copyShown) {
      copyShown = false;
      if (performance.now() < quietUntil || performance.now() < muteUntil) { if (copyOut) { copyOut.kill(); copyOut = null; } copyTL.pause(0); } else {
        /* exit mirrors the entrance: same order and stagger, letters settle back down as they fade */
        const { ec, hc, sw } = copyParts, done = () => { copyOut = null; copyTL.pause(0); };
        copyTL.pause();
        copyOut = gsap.timeline({ onComplete: done })
          .to(ec, { opacity: 0, y: 6, duration: .35, stagger: .01, ease: 'power2.inOut' }, 0)
          .to(hc, { opacity: 0, yPercent: 55, duration: .55, stagger: .014, ease: 'power2.inOut' }, .05)
          .to(sw, { opacity: 0, y: 10, duration: .4, stagger: .02, ease: 'power2.inOut' }, .3);
      }
    }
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
      if (soundOn) soundOnNow(); else soundOffNow();
    });
    stage.appendChild(b);
  };

  /* ---------- hooks used by hero.js ---------- */
  const MASSN = { appbar: .6, title: .3, card: .8, cards: .8, fab: 1, seat: 1 };
  window.SZ = window.SZ || {};
  SZ.heroFx = {
    /* called whenever hero.js programmatically moves the scroll position */
    quiet() { quietUntil = performance.now() + 700; },
    /* phones/tablets have no scroll timeline: play the same letter reveal once, on load (play=false only primes the hidden state) */
    copyPlay(play) { buildCopy(); if (!copyTL) return; copyShown = !!play; if (play) copyTL.restart(); else copyTL.pause(0); },
    /* timeline: labels, landing calls and the caption driver */
    timeline(t, o) {
      tl = t;
      const prev = t.eventCallback('onUpdate');
      t.eventCallback('onUpdate', () => { if (prev) prev(); capUpdate(); padUpdate(t.progress()); copyUpdate(t.progress()); });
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
        return RMQ.matches || H.classList.contains('m') || !onHome() || now < kbdUntil || now < quietUntil || (SZ.hero && SZ.hero.auto);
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
      capIdx = -2; capUpdate(); buildCopy(); copyUpdate(tl.progress());
      buildToggle();
      startIntro(o.frags, o.logo);
    }
  };
})();
