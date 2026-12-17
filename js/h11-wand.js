/* Subzero Hero 11: Content design, "the edit spell".
   A dark burgundy wand rewrites each line the SubZero way. The wand's tip is the edit line: copy to the left of it
   is already rewritten, copy to the right is still the old version. The wand flies in, weaves across the line,
   and leaves a trail of sparkles; each content rule lights up as the tip passes it.
   On a mouse or pen you can take the wand and sweep it yourself (back and forth to compare). On touch, drag across the line.
   sections.js owns the copy pairs (EX) and hands them over through SZ.h11Wand. Runs only on Hero 11. */
(function () {
  'use strict';
  const H = document.documentElement;
  if (!H.classList.contains('h11')) return;
  window.SZ = window.SZ || {};

  SZ.h11Wand = function (EX) {
    const box = document.querySelector('#write .cbox');
    if (!box || !EX || !EX.length) return false;

    const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const cl = (v, a, b) => Math.max(a, Math.min(b, v));
    const CHECK = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3.5 8.4l3 3 6-6.8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

    box.classList.add('wz');
    box.innerHTML = `
      <canvas class="wz-fx" aria-hidden="true"></canvas>
      <div class="ctabs" id="ctabs" role="tablist" aria-label="Writing moments">${EX.map((e, i) => `<button type="button" role="tab" id="wzt-${i}" aria-controls="wzPanel" aria-selected="false" tabindex="-1" data-i="${i}">${esc(e.t)}</button>`).join('')}</div>
      <div class="wz-panel" id="wzPanel" role="tabpanel">
        <div class="wz-head"><span class="wz-lab"><i></i><span class="wz-lt"><b class="wz-l1">Before</b><b class="wz-l2">The SubZero way</b></span></span><span class="wz-hint">${FINE ? 'Take the wand and sweep the line' : 'Drag across the line'}</span></div>
        <div class="wz-copy" aria-hidden="true"><p class="wz-old"></p><p class="wz-new"></p><p class="wz-ink"></p></div>
        <p class="wz-was" aria-hidden="true"><span>Before</span><s></s></p>
        <p class="sr-only" id="wzSr"></p>
      </div>
      <div class="rules" id="rules"><small class="cnote">Content rules in action.</small></div>
      <p class="sr-only" aria-live="polite" id="wzLive"></p>
      <div class="wz-wand" aria-hidden="true"><i class="wz-tip"></i></div>`;

    const $ = s => box.querySelector(s);
    const tabs = [...box.querySelectorAll('.ctabs button')];
    const panel = $('#wzPanel'), copy = $('.wz-copy'), oldP = $('.wz-old'), newP = $('.wz-new'), inkP = $('.wz-ink');
    const was = $('.wz-was s'), rules = $('#rules'), note = rules.querySelector('.cnote');
    const sr = $('#wzSr'), live = $('#wzLive'), wand = $('.wz-wand'), cvs = $('.wz-fx'), head = $('.wz-head');
    const ctx = cvs.getContext('2d');

    /* ---------- state ---------- */
    let ci = 0, cauto = true, ctimer = 0, done = false, started = false, visible = false, raf = 0, last = 0, clock = 0;
    let W = 0, Hh = 0, dpr = 1, G = null;           /* G: geometry of the copy, in box px */
    let edge = -1e4;                                  /* the edit line, in box px */
    let mode = 'rest', phase = 'rest', sweepT = 0, sweepDur = 1600, phaseT = 0, holding = false, used = false;
    let lock = false;                                 /* a tab was picked: the wand casts on its own, then returns to the hand */
    const hand = { x: 0, y: 0 };                      /* last pointer position over the stage */
    const P = { x: 0, y: 0, vx: 0, vy: 0, a: -24 }, T = { x: 0, y: 0 };
    let rs = [];                                      /* rule chips of the current pair */
    let lit = 0;                                      /* rules lit so far */

    const theme = () => H.hasAttribute('data-highcontrast') || H.dataset.sz === 'hc' ? 'hc' : 'base';
    const PAL = { base: ['#FFFFFF', '#FFD1E1', '#F9B0CC', '#F14687', '#ED1164', '#F6DFAE', '#E8C27A'], hc: ['#FFFFFF', '#68EBB2', '#68EBB2'] };
    const pick = a => a[(Math.random() * a.length) | 0];

    /* ---------- geometry ---------- */
    function textBox(p) {
      const n = p.firstChild; if (!n) return null;
      const r = document.createRange(); r.selectNodeContents(n);
      const rects = [...r.getClientRects()].filter(q => q.width > 1);
      if (!rects.length) return null;
      return { l: Math.min(...rects.map(q => q.left)), r: Math.max(...rects.map(q => q.right)), t: rects[0].top, b: rects[rects.length - 1].bottom, lines: new Set(rects.map(q => Math.round(q.top))).size, lh: rects[0].height };
    }
    function measure() {
      const br = box.getBoundingClientRect();
      W = br.width; Hh = br.height;
      dpr = Math.min(2, devicePixelRatio || 1);
      cvs.width = Math.round(W * dpr); cvs.height = Math.round(Hh * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const cr = copy.getBoundingClientRect(), hr = head.getBoundingClientRect();
      const a = textBox(oldP), b = textBox(newP);
      const parts = [a, b].filter(Boolean);
      const f = G && G.xe > G.xs ? (edge - G.xs) / (G.xe - G.xs) : 0;
      const l = Math.min(...parts.map(q => q.l)) - br.left, r = Math.max(...parts.map(q => q.r)) - br.left;
      const t = Math.min(...parts.map(q => q.t)) - br.top, bt = Math.max(...parts.map(q => q.b)) - br.top;
      const lh = parts[0].lh;
      G = {
        cl: cr.left - br.left, ct: cr.top - br.top, cw: cr.width, ch: cr.height,
        xs: l - 28, xe: r + 26, top: t + lh * .5, bot: bt - lh * .5, lh,
        lines: Math.max(...parts.map(q => q.lines)),
        rest: W - (cr.right - br.left) > 200
          ? { x: W - Math.min(150, (W - (cr.right - br.left)) * .55), y: cr.top - br.top + Math.min(cr.height, lh * 1.4) * .5, a: -22 }
          : { x: W - 50, y: hr.top - br.top + hr.height * .5 - 2, a: -38 }  /* narrow: lean out so the grip leaves through the edge, clear of the copy */
      };
      if (started) edge = done ? G.xe : G.xs + cl(f, 0, 1) * (G.xe - G.xs);
      wand.style.setProperty('--wl', (W < 640 ? 112 : 150) + 'px');
      paintEdge();
      if (!raf) { P.x = G.rest.x; P.y = G.rest.y; P.a = G.rest.a; drawWand(); }
    }
    const paintEdge = () => { if (G) copy.style.setProperty('--x', (edge - G.cl).toFixed(1) + 'px'); };

    /* ---------- copy pairs ---------- */
    function load(i) {
      const e = EX[i];
      ci = i; done = false; lit = 0;
      tabs.forEach((t, j) => { t.setAttribute('aria-selected', String(j === i)); t.tabIndex = j === i ? 0 : -1; t.classList.remove('run'); });
      panel.setAttribute('aria-labelledby', 'wzt-' + i);
      oldP.textContent = e.b; newP.textContent = e.g; inkP.textContent = e.g; was.textContent = e.b;
      sr.textContent = `Before: ${e.b}. After: ${e.g}. Rules: ${e.r.join(', ')}.`;
      box.classList.remove('is-done');
      rules.querySelectorAll('.rl2').forEach(x => x.remove());
      rs = e.r.map(r => { const s = document.createElement('span'); s.className = 'rl2'; s.innerHTML = CHECK + esc(r); rules.insertBefore(s, note); return s; });
      G = null; measure();
      edge = G.xs; paintEdge();
    }

    function lightRule(j) {
      const s = rs[j]; if (!s || s.classList.contains('on')) return;
      s.classList.add('on');
      if (RM) return;
      const br = box.getBoundingClientRect(), r = s.getBoundingClientRect();
      burst(r.left - br.left + r.width * .5, r.top - br.top + r.height * .5, W < 640 ? 6 : 10, 120, .55);
    }

    function finish() {
      if (done) return;
      done = true; edge = G.xe; paintEdge();
      rs.forEach((_, j) => setTimeout(() => lightRule(j), RM ? 0 : 90 * j));
      box.classList.add('is-done');
      if (!RM) {
        burst(P.x, P.y, W < 640 ? 22 : 34, 260, 1.1);
        ring(P.x, P.y);
      }
      if (!cauto) live.textContent = sr.textContent;
      schedule();
    }

    function schedule() {
      clearTimeout(ctimer);
      if (!cauto || RM || !done || holding || !visible) return;
      tabs[ci].classList.remove('run'); void tabs[ci].offsetWidth; tabs[ci].classList.add('run');
      ctimer = setTimeout(() => play((ci + 1) % EX.length), 3400);
    }

    function play(i, picked) {
      clearTimeout(ctimer);
      lock = !!picked;
      started = true;
      load(i);
      if (RM) { finish(); return; }
      sweepDur = cl(900 + EX[i].g.length * 16, 1300, 2200);
      phase = 'approach'; phaseT = 0; sweepT = 0;
      if (!holding || lock) mode = 'auto';
      wake();
    }

    /* ---------- particles ---------- */
    const parts = [];
    const CAP = innerWidth < 640 ? 140 : 260;
    function add(p) { if (parts.length < CAP) parts.push(p); }
    function spark(x, y, vx, vy, opt) {
      add(Object.assign({ x, y, vx, vy, t: 0, life: .5 + Math.random() * .6, s: 1 + Math.random() * 2.2, k: Math.random() < .35 ? 1 : 0, c: pick(PAL[theme()]), rot: Math.random() * 6.3, vr: (Math.random() - .5) * 6, g: -18 }, opt || {}));
    }
    function burst(x, y, n, sp, life) {
      for (let i = 0; i < n; i++) {
        const a = Math.random() * Math.PI * 2, v = sp * (.35 + Math.random() * .65);
        spark(x, y, Math.cos(a) * v, Math.sin(a) * v, { life: life * (.6 + Math.random() * .6), k: Math.random() < .5 ? 1 : 0, s: 1.4 + Math.random() * 3, g: 40, drag: 2.6 });
      }
    }
    function ring(x, y) { add({ x, y, vx: 0, vy: 0, t: 0, life: .7, ring: 1, c: theme() === 'hc' ? '#68EBB2' : '#F9B0CC' }); }
    /* slow motes in the background of the stage */
    const motes = Array.from({ length: innerWidth < 640 ? 10 : 18 }, () => ({ x: Math.random(), y: Math.random(), r: .6 + Math.random() * 1.6, p: Math.random() * 6.3, sp: .2 + Math.random() * .5 }));

    function star(x, y, r, rot) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot);
      ctx.beginPath(); ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(r * .14, -r * .14, r, 0); ctx.quadraticCurveTo(r * .14, r * .14, 0, r);
      ctx.quadraticCurveTo(-r * .14, r * .14, -r, 0); ctx.quadraticCurveTo(-r * .14, -r * .14, 0, -r);
      ctx.fill(); ctx.restore();
    }

    function drawFx(dt) {
      ctx.clearRect(0, 0, W, Hh);
      ctx.globalCompositeOperation = 'lighter';
      const hc = theme() === 'hc';
      for (const m of motes) {
        m.p += dt * m.sp; m.y -= dt * .006 * m.sp; if (m.y < -.02) m.y = 1.02;
        ctx.globalAlpha = (hc ? .25 : .18) + Math.sin(m.p * 2) * .12;
        ctx.fillStyle = hc ? '#FFFFFF' : '#F9B0CC';
        ctx.beginPath(); ctx.arc(m.x * W + Math.sin(m.p) * 6, m.y * Hh, m.r, 0, 6.283); ctx.fill();
      }
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i];
        p.t += dt;
        const k = p.t / p.life;
        if (k >= 1) { parts.splice(i, 1); continue; }
        if (p.ring) {
          ctx.globalAlpha = (1 - k) * .7; ctx.strokeStyle = p.c; ctx.lineWidth = 1.5 * (1 - k) + .5;
          ctx.beginPath(); ctx.arc(p.x, p.y, 6 + 70 * (1 - Math.pow(1 - k, 3)), 0, 6.283); ctx.stroke();
          continue;
        }
        const drag = p.drag || 1.2;
        p.vx -= p.vx * drag * dt; p.vy -= p.vy * drag * dt; p.vy += p.g * dt;
        p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        const a = k < .15 ? k / .15 : 1 - (k - .15) / .85;
        ctx.globalAlpha = a; ctx.fillStyle = p.c;
        if (p.k) {
          const r = p.s * 2.4 * (1 - k * .5);
          star(p.x, p.y, r, p.rot);
          ctx.globalAlpha = a * .25; ctx.beginPath(); ctx.arc(p.x, p.y, r * 1.2, 0, 6.283); ctx.fill();
        } else {
          ctx.beginPath(); ctx.arc(p.x, p.y, p.s * (1 - k * .6), 0, 6.283); ctx.fill();
          ctx.globalAlpha = a * .18; ctx.beginPath(); ctx.arc(p.x, p.y, p.s * 3, 0, 6.283); ctx.fill();
        }
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }

    /* ---------- wand ---------- */
    function drawWand() {
      wand.style.transform = `translate3d(${P.x.toFixed(1)}px,${P.y.toFixed(1)}px,0) rotate(${P.a.toFixed(2)}deg)`;
    }
    const ease = t => .5 - Math.cos(Math.PI * t) / 2;

    function step(now) {
      raf = 0;
      if (!visible || document.hidden) { last = 0; return; }
      const dt = Math.min(.033, last ? (now - last) / 1000 : .016); last = now; clock += dt;
      if (!G) measure();

      /* target */
      if (mode === 'auto') {
        phaseT += dt;
        if (phase === 'approach') {
          /* arc up and over the copy, then drop onto the first word */
          const over = phaseT < .28;
          T.x = over ? G.xs + (G.xe - G.xs) * .4 : G.xs; T.y = over ? G.top - G.lh * 1.3 : G.top;
          if (phaseT > .75 || (!over && Math.hypot(P.x - T.x, P.y - T.y) < 8)) { phase = 'sweep'; phaseT = 0; }
        } else if (phase === 'sweep') {
          sweepT = Math.min(1, phaseT / (sweepDur / 1000));
          const e = ease(sweepT), span = G.bot - G.top, turns = Math.max(1, G.lines * 2 - 1);
          T.x = G.xs + (G.xe - G.xs) * e;
          T.y = G.top + (span ? span * (.5 - .5 * Math.cos(sweepT * Math.PI * turns)) : 0) + Math.sin(sweepT * Math.PI * 4) * G.lh * .12;
          if (sweepT >= 1 && P.x >= G.xe - 3) { phase = 'flourish'; phaseT = 0; finish(); }
        } else if (phase === 'flourish') {
          T.x = G.xe + 34; T.y = G.top - G.lh * .9;
          if (phaseT > .32) { phase = 'rest'; lock = false; mode = holding ? 'hand' : 'rest'; if (holding) { T.x = hand.x; T.y = hand.y; } }
        }
      }
      if (mode === 'rest') { T.x = G.rest.x; T.y = G.rest.y + Math.sin(clock * 1.7) * 5; }

      /* spring: stiff while held or sweeping, soft while drifting home */
      const kS = mode === 'hand' ? 520 : phase === 'sweep' ? 380 : mode === 'rest' ? 70 : 160;
      const cS = 2 * Math.sqrt(kS) * (mode === 'rest' ? .8 : .92);
      P.vx += (kS * (T.x - P.x) - cS * P.vx) * dt; P.vy += (kS * (T.y - P.y) - cS * P.vy) * dt;
      P.x += P.vx * dt; P.y += P.vy * dt;
      const aT = (mode === 'rest' ? G.rest.a + Math.sin(clock * 1.3) * 3 : -26) + cl(P.vx * .028, -22, 22);
      P.a += (aT - P.a) * Math.min(1, dt * 10);
      drawWand();
      box.classList.toggle('hand', mode === 'hand' && FINE);

      /* the edit line follows the tip while it is over the copy */
      if (started && G) {
        const near = P.y > G.ct - G.lh * .6 && P.y < G.ct + G.ch + G.lh * .6;
        if (mode === 'hand' && near) edge = cl(P.x, G.xs, G.xe);
        else if (mode === 'auto' && phase === 'sweep') edge = Math.max(edge, cl(P.x, G.xs, G.xe));
        paintEdge();
        const f = (edge - G.xs) / (G.xe - G.xs);
        rs.forEach((_, j) => { if (f > (j + 1) / (rs.length + 1)) lightRule(j); });
        if (!done && f >= .995) finish();
      }

      /* trail */
      const sp = Math.hypot(P.vx, P.vy);
      const casting = (mode === 'auto' && phase === 'sweep') || (mode === 'hand' && sp > 40);
      wand.classList.toggle('cast', casting);
      const n = Math.min(5, sp / 160) * (W < 640 ? .6 : 1), count = Math.floor(n) + (Math.random() < n % 1 ? 1 : 0);
      for (let i = 0; i < count; i++) spark(P.x + (Math.random() - .5) * 6, P.y + (Math.random() - .5) * 6, -P.vx * .12 + (Math.random() - .5) * 50, -P.vy * .12 + (Math.random() - .5) * 50 - 10, { g: 26 });
      if (Math.random() < dt * 7) spark(P.x + (Math.random() - .5) * 14, P.y + (Math.random() - .5) * 14, (Math.random() - .5) * 20, -12 - Math.random() * 20, { k: 1, s: .8 + Math.random() * 1.2, life: .8 });
      /* old words turn to dust where the tip passes */
      if (casting && G && edge > G.xs && edge < G.xe && oldP.firstChild) {
        for (let i = 0; i < 2; i++) spark(edge + 4 + Math.random() * 12, G.top - G.lh * .35 + Math.random() * (G.bot - G.top + G.lh * .7), 20 + Math.random() * 40, -30 - Math.random() * 40, { s: .7 + Math.random(), k: 0, c: theme() === 'hc' ? '#FFFFFF' : '#FFE3EC', life: .7, g: -30 });
      }

      drawFx(dt);
      raf = requestAnimationFrame(step);
    }
    const wake = () => { if (!raf && visible && !RM) raf = requestAnimationFrame(step); };

    /* ---------- input ---------- */
    const local = e => { const r = box.getBoundingClientRect(); return { x: e.clientX - r.left, y: e.clientY - r.top }; };
    const take = e => {
      if (RM || !started) return;
      const p = local(e);
      hand.x = p.x; hand.y = p.y;
      holding = true; clearTimeout(ctimer); tabs[ci].classList.remove('run');
      if (lock) return;
      T.x = p.x; T.y = p.y;
      if (mode !== 'hand') { mode = 'hand'; phase = 'rest'; }
      if (!used) { used = true; box.classList.add('used'); }
      wake();
    };
    const release = () => {
      if (!holding) return;
      holding = false;
      if (lock) return;
      mode = 'rest';
      if (!done && cauto) { mode = 'auto'; phase = 'sweep'; phaseT = sweepT * sweepDur / 1000; }
      schedule();
    };
    if (FINE) {
      box.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') take(e); });
      box.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') release(); });
    }
    copy.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') { take(e); copy.setPointerCapture(e.pointerId); } });
    copy.addEventListener('pointermove', e => { if (e.pointerType === 'touch' && holding) take(e); });
    ['pointerup', 'pointercancel'].forEach(t => copy.addEventListener(t, e => { if (e.pointerType === 'touch') release(); }));

    box.querySelector('.ctabs').addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return;
      cauto = false; play(+b.dataset.i, true);
    });
    box.querySelector('.ctabs').addEventListener('keydown', ev => {
      const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key];
      if (!k && ev.key !== 'Home' && ev.key !== 'End') return;
      ev.preventDefault();
      const n = ev.key === 'Home' ? 0 : ev.key === 'End' ? tabs.length - 1 : (ci + k + tabs.length) % tabs.length;
      cauto = false; play(n, true); tabs[n].focus();
    });

    /* ---------- lifecycle ---------- */
    load(0);
    if (RM) { started = true; finish(); }
    if (window.ResizeObserver) new ResizeObserver(() => measure()).observe(box);
    document.fonts && document.fonts.ready.then(() => measure());
    new IntersectionObserver(es => es.forEach(e => {
      visible = e.isIntersecting;
      if (RM) return;
      if (visible) { if (!started || (cauto && done && !ctimer)) play(started ? ci : 0); else { schedule(); wake(); } }
      else { clearTimeout(ctimer); ctimer = 0; tabs[ci].classList.remove('run'); }
    }), { threshold: .35 }).observe(box);
    document.addEventListener('visibilitychange', wake);
    new MutationObserver(() => measure()).observe(H, { attributes: true, attributeFilter: ['data-light', 'data-dark', 'data-highcontrast', 'data-sz'] });
    return true;
  };
})();
