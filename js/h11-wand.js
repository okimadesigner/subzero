/* Subzero Hero 11: Content design, the wand showcase.
   A full-screen section: the title, subtitle and call to action, then three copy cards. A tall burgundy wand
   moves across the whole section; each card shows its "after" copy in proportion to how far the wand's tip has
   passed across it, so sweeping right rewrites the copy and sweeping left brings the old version back.
   Mouse or pen: the tip follows the pointer. Touch: drag across the cards. Left alone, the wand sweeps by itself.
   sections.js owns the copy pairs (EX) and hands them over through SZ.h11Wand. Runs only on Hero 11. */
(function () {
  'use strict';
  const H = document.documentElement;
  if (!H.classList.contains('h11')) return;
  window.SZ = window.SZ || {};

  SZ.h11Wand = function (EX) {
    const sec = document.getElementById('write'), old = sec && sec.querySelector('.cbox');
    if (!old || !EX || EX.length < 3) return false;

    const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const FINE = matchMedia('(hover: hover) and (pointer: fine)').matches;
    const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const cl = (v, a, b) => Math.max(a, Math.min(b, v));
    /* three high-stakes moments for a customer: fear, failure, money. Illustrative copy. Each card leans a little and the row overlaps like a hand of cards */
    const PICK = [
      { t: 'Security alert', b: 'Unauthorised access detected!!', g: 'We paused your card. Was this you?', w: 'Says what we did and asks one clear question. Fear turns into control.' },
      { t: 'Failed payment', b: 'Error 402: Transaction failed!!', g: "That didn't go through. Your money is safe.", w: 'Reassures first and drops the error code. People stay calm and try again.' },
      { t: 'Money received', b: 'You have received Rs.100000 at 14:00 hrs', g: 'You received ₹1,00,000 at 2:00 pm', w: 'Numbers read the way India reads them. Easy to trust at a glance.' }
    ], TILT = [-4, 1.5, -2.5];

    sec.classList.add('wm-sec');
    const stage = document.createElement('div');
    stage.className = 'wm-stage';
    stage.innerHTML = `<div class="wm-row" aria-hidden="true">${PICK.map((e, i) => `
        <div class="wm-card" style="--r:${TILT[i]}deg;z-index:${i + 1}">
          <div class="wm-b"><span class="wm-k"><i></i>Before</span><p>${esc(e.b)}</p></div>
          <div class="wm-a"><span class="wm-k"><i></i>After</span><div class="wm-ab"><p>${esc(e.g)}</p><small>${esc(e.w)}</small></div></div>
        </div>`).join('')}</div>
      <ul class="sr-only">${PICK.map(e => `<li>${esc(e.t)}. Before: ${esc(e.b)}. After: ${esc(e.g)}. ${esc(e.w)}</li>`).join('')}</ul>
      <p class="wm-hint" aria-hidden="true">${FINE ? 'Move the wand across the cards' : 'Drag across the cards'}</p>`;
    old.replaceWith(stage);
    const fx = document.createElement('canvas'); fx.className = 'wm-fx'; fx.setAttribute('aria-hidden', 'true');
    const wand = document.createElement('div'); wand.className = 'wm-wand'; wand.setAttribute('aria-hidden', 'true'); wand.innerHTML = '';
    sec.append(fx, wand);
    if (RM) { sec.classList.add('wm-still'); return true; }

    const cards = [...stage.querySelectorAll('.wm-card')].map(el => ({ el, a: el.querySelector('.wm-a'), b: el.querySelector('.wm-b'), f: -1, l: 0, r: 0, top: 0, landed: false }));
    const ctx = fx.getContext('2d');
    let W = 0, Hh = 0, row = null, visible = false, raf = 0, last = 0, clock = 0;
    let mode = 'auto', idleT = 0, autoT = 0, touching = false, inside = false;
    const P = { x: -1e4, y: 0, vx: 0, vy: 0, a: 0 }, T = { x: 0, y: 0 };

    const LIFT = 56;
    const dark = () => H.hasAttribute('data-dark') || H.dataset.sz === 'dark';
    const hc = () => H.hasAttribute('data-highcontrast') || H.dataset.sz === 'hc';
    const pal = () => hc() ? ['#FFFFFF', '#68EBB2'] : dark() ? ['#FFFFFF', '#F9B0CC', '#F14687', '#ED1164', '#F6DFAE'] : ['#ED1164', '#F14687', '#97144D', '#C9A24E', '#F9B0CC'];
    const pick = a => a[(Math.random() * a.length) | 0];

    function measure() {
      const sr = sec.getBoundingClientRect();
      W = sr.width; Hh = sr.height;
      const dpr = Math.min(2, devicePixelRatio || 1);
      fx.width = Math.round(W * dpr); fx.height = Math.round(Hh * dpr); ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      cards.forEach(c => { const r = c.el.getBoundingClientRect(); c.l = r.left - sr.left; c.r = r.right - sr.left; c.top = r.top - sr.top; c.h = r.height; });
      const mid = cards[1];
      /* the tip rests so that 70% of the viewport height of wand shows; the base stays 3% (plus the lean) below the section edge */
      row = { l: cards[0].l, r: cards[cards.length - 1].r, y: Math.max(LIFT, Hh - innerHeight * .7) };
      wand.style.height = Math.round(Hh * 1.03 - (row.y - LIFT) + 24) + 'px';
      if (P.x < -1000) { P.x = row.l - 70; P.y = row.y; T.x = P.x; T.y = P.y; }
      for (const c of cards) c.f = -1; /* repaint the reveal against the new geometry */
    }

    /* ---------- particles ---------- */
    const parts = [], CAP = innerWidth < 640 ? 120 : 240;
    const spark = (x, y, vx, vy, o) => { if (parts.length < CAP) parts.push(Object.assign({ x, y, vx, vy, t: 0, life: .5 + Math.random() * .6, s: 1 + Math.random() * 2, k: Math.random() < .4, c: pick(pal()), rot: Math.random() * 6.3, vr: (Math.random() - .5) * 6, g: 22, drag: 1.4 }, o || {})); };
    const burst = (x, y, n) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.283, v = 90 + Math.random() * 220; spark(x, y, Math.cos(a) * v, Math.sin(a) * v, { k: Math.random() < .55, s: 1.4 + Math.random() * 2.6, drag: 2.8, g: 60, life: .6 + Math.random() * .6 }); } };
    function star(x, y, r, rot) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.beginPath(); ctx.moveTo(0, -r);
      ctx.quadraticCurveTo(r * .14, -r * .14, r, 0); ctx.quadraticCurveTo(r * .14, r * .14, 0, r);
      ctx.quadraticCurveTo(-r * .14, r * .14, -r, 0); ctx.quadraticCurveTo(-r * .14, -r * .14, 0, -r);
      ctx.fill(); ctx.restore();
    }
    function draw(dt) {
      ctx.clearRect(0, 0, W, Hh);
      ctx.globalCompositeOperation = dark() || hc() ? 'lighter' : 'source-over';
      for (let i = parts.length - 1; i >= 0; i--) {
        const p = parts[i]; p.t += dt; const k = p.t / p.life;
        if (k >= 1) { parts.splice(i, 1); continue; }
        p.vx -= p.vx * p.drag * dt; p.vy -= p.vy * p.drag * dt; p.vy += p.g * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
        const a = k < .15 ? k / .15 : 1 - (k - .15) / .85;
        ctx.fillStyle = p.c; ctx.globalAlpha = a;
        if (p.k) star(p.x, p.y, p.s * 2.6 * (1 - k * .5), p.rot);
        else { ctx.beginPath(); ctx.arc(p.x, p.y, p.s * (1 - k * .6), 0, 6.283); ctx.fill(); ctx.globalAlpha = a * .16; ctx.beginPath(); ctx.arc(p.x, p.y, p.s * 3, 0, 6.283); ctx.fill(); }
      }
      ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over';
    }

    /* ---------- reveal: the share of each card the tip has passed ---------- */
    function reveal() {
      for (const c of cards) {
        const q = Math.round(cl((P.x - c.l) / (c.r - c.l), 0, 1) * 100) / 100;
        if (q === c.f) continue;
        const up = q > c.f; c.f = q;
        c.a.style.opacity = q;
        c.a.style.filter = q >= 1 ? '' : `blur(${((1 - q) * 10).toFixed(1)}px)`;
        c.b.style.filter = q <= 0 ? '' : `blur(${(q * 4).toFixed(1)}px)`;
        if (q >= 1 && up && !c.landed) { c.landed = true; c.el.classList.remove('land'); void c.el.offsetWidth; c.el.classList.add('land'); burst(c.r - 14, c.top + 26, innerWidth < 640 ? 14 : 26); }
        if (q <= .02) c.landed = false;
      }
    }

    /* ---------- loop ---------- */
    const ease = t => .5 - Math.cos(Math.PI * t) / 2;
    function step(now) {
      raf = 0;
      if (!visible || document.hidden) { last = 0; return; }
      const dt = Math.min(.033, last ? (now - last) / 1000 : .016); last = now; clock += dt;

      /* the wand stays in the hand while a mouse is over the section; it goes back to sweeping once the pointer leaves or the finger lifts */
      if (mode === 'hand') { idleT += dt; if (!touching && !inside && idleT > 2.4) { mode = 'auto'; autoT = 0; } }
      if (mode === 'auto') {
        /* hold, sweep right, hold, sweep left: 7.4 s a cycle, lifting a little in the middle of each sweep */
        autoT += dt;
        const cyc = autoT % 7.4, L = row.l - 70, R = row.r + 70;
        let x, lift = 0;
        if (cyc < 1.1) x = L;
        else if (cyc < 3.7) { const t = ease((cyc - 1.1) / 2.6); x = L + (R - L) * t; lift = Math.sin(t * Math.PI); }
        else if (cyc < 4.8) x = R;
        else { const t = ease((cyc - 4.8) / 2.6); x = R - (R - L) * t; lift = Math.sin(t * Math.PI); }
        T.x = x; T.y = row.y - lift * Math.min(LIFT, Hh * .06) + Math.sin(clock * 1.6) * 6;
      }
      const k = mode === 'hand' ? 420 : 120, c = 2 * Math.sqrt(k) * .9;
      P.vx += (k * (T.x - P.x) - c * P.vx) * dt; P.vy += (k * (T.y - P.y) - c * P.vy) * dt;
      P.x += P.vx * dt; P.y += P.vy * dt;
      /* lean with position across the section (-10 to 10 degrees), plus a little with speed */
      const aT = -10 + 20 * cl(P.x / W, 0, 1) + cl(P.vx * .012, -8, 8);
      P.a += (aT - P.a) * Math.min(1, dt * 9);
      wand.style.transform = `translate3d(${P.x.toFixed(1)}px,${P.y.toFixed(1)}px,0) rotate(${P.a.toFixed(2)}deg)`;
      reveal();

      const sp = Math.hypot(P.vx, P.vy), n = Math.min(4, sp / 180) * (innerWidth < 640 ? .6 : 1), cnt = Math.floor(n) + (Math.random() < n % 1 ? 1 : 0);
      for (let i = 0; i < cnt; i++) spark(P.x + (Math.random() - .5) * 8, P.y + (Math.random() - .5) * 8, -P.vx * .1 + (Math.random() - .5) * 60, -P.vy * .1 + (Math.random() - .5) * 60 - 10);
      if (Math.random() < dt * 5) spark(P.x + (Math.random() - .5) * 18, P.y + (Math.random() - .5) * 18, (Math.random() - .5) * 16, -14 - Math.random() * 16, { k: true, s: .7 + Math.random(), life: .9, g: 8 });
      draw(dt);
      raf = requestAnimationFrame(step);
    }
    const wake = () => { if (!raf && visible) raf = requestAnimationFrame(step); };

    /* ---------- input ---------- */
    const at = e => { const r = sec.getBoundingClientRect(); T.x = e.clientX - r.left; T.y = Math.max(row.y - LIFT - 8, e.clientY - r.top); mode = 'hand'; idleT = 0; sec.classList.add('used'); wake(); };
    if (FINE) {
      sec.addEventListener('pointermove', e => { if (e.pointerType !== 'touch') { inside = true; at(e); sec.classList.add('hand'); } });
      sec.addEventListener('pointerleave', e => { if (e.pointerType !== 'touch') { inside = false; sec.classList.remove('hand'); idleT = 1.4; } });
    }
    stage.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') { touching = true; at(e); } });
    stage.addEventListener('pointermove', e => { if (e.pointerType === 'touch' && touching) at(e); });
    ['pointerup', 'pointercancel'].forEach(t => stage.addEventListener(t, e => { if (e.pointerType === 'touch') { touching = false; idleT = 0; } }));

    /* ---------- lifecycle ---------- */
    measure();
    if (window.ResizeObserver) new ResizeObserver(measure).observe(sec);
    document.fonts && document.fonts.ready.then(measure);
    new IntersectionObserver(es => es.forEach(e => { visible = e.isIntersecting; if (visible) wake(); }), { threshold: .15 }).observe(sec);
    document.addEventListener('visibilitychange', wake);
    return true;
  };
})();
