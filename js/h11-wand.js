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
    /* three high-stakes moments for a customer: fear, failure, money. Illustrative copy.
       Each card is the same notification twice: as the system wrote it (b) and as a person would say it (a).
       The faces share one layout, so the wipe reads as the card rewriting itself; only the words, the voice and the icon change. */
    const PICK = [
      { t: 'Security alert', ic: ['warn', 'shield'],
        b: { h: 'Unauthorised access detected!!', tone: 'Alarm', j: 'Yes', why: 'Sounds like an attack. Gives no reason and no way forward.' },
        a: { h: 'We paused your card. Was this you?', tone: 'Calm', j: 'None', why: 'Says what we did, then asks one clear question. Fear turns into control.' } },
      { t: 'Failed payment', ic: ['cross', 'retry'],
        b: { h: 'Error 402: Transaction failed!!', tone: 'Cold', j: 'Yes', why: "Shows an error code. Doesn't say if your money moved." },
        a: { h: "That didn't go through. Your money is safe.", tone: 'Kind', j: 'None', why: 'Reassures first and drops the error code. People stay calm and try again.' } },
      { t: 'Money received', ic: ['bank', 'rupee'],
        b: { h: 'You have received Rs.100000 at 14:00 hrs', tone: 'Robotic', j: 'Yes', why: 'Raw digits and 24-hour time. Hard to read at a glance.' },
        a: { h: 'You received ₹1,00,000 at 2:00 pm', tone: 'Warm', j: 'None', why: 'Numbers read the way India reads them. Easy to trust at a glance.' } }
    ];
    /* a fan: the side cards lean out, the middle one sits on top and a little higher */
    const TILT = [-5, -.5, 4.5], LIFTY = [3, -2, 4], Z = [1, 3, 2];
    const ICON = {
      warn: '<path d="M12 3.5 2.8 19.5h18.4z"/><path d="M12 10v4.2M12 16.9v.2"/>',
      shield: '<path d="M12 3.2 19 6v5.2c0 4.4-2.9 7.9-7 9.6-4.1-1.7-7-5.2-7-9.6V6z"/><path d="m8.8 12.2 2.2 2.2 4.3-4.4"/>',
      cross: '<circle cx="12" cy="12" r="8.6"/><path d="m9 9 6 6M15 9l-6 6"/>',
      retry: '<path d="M19.6 12.6A7.7 7.7 0 1 1 17.4 6.6"/><path d="M19.3 3.8v4.4h-4.4"/>',
      bank: '<path d="M3.5 9.5h17L12 4.2z"/><path d="M6 9.5v7.6M10 9.5v7.6M14 9.5v7.6M18 9.5v7.6M3.5 19.8h17"/>',
      rupee: '<path d="M7 4.8h10M7 8.8h10M7 4.8c4.8 0 6.9 1.6 6.9 4s-2.1 4.1-6.9 4.1L14 19.4"/>',
      words: '<path d="M4 7h16M4 12h16M4 17h10"/>',
      tone: '<circle cx="12" cy="12" r="8.6"/><path d="M8.6 14.4c.9 1.2 2 1.8 3.4 1.8s2.5-.6 3.4-1.8M9.2 9.6h.01M14.8 9.6h.01"/>',
      code: '<path d="m8.5 7.5-4.5 4.5 4.5 4.5M15.5 7.5l4.5 4.5-4.5 4.5"/>',
      next: '<path d="M5 12h13.5M13 6.5l5.5 5.5-5.5 5.5"/>'
    };
    const svg = (k, c) => `<svg class="${c || ''}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICON[k]}</svg>`;
    const words = s => s.split(/\s+/).filter(Boolean).length;
    const face = (e, s, side) => `
          <div class="wm-face wm-${side}">
            <div class="wm-ban wm-mesh"></div>
            <span class="wm-med">${svg(e.ic[side === 'b' ? 0 : 1])}</span>
            <div class="wm-id"><p class="wm-t">${esc(s.h)}</p><p class="wm-why">${esc(s.why)}</p></div>
            <div class="wm-stats">
              <div><b>${svg('words')}${words(s.h)}</b><span>Words</span></div>
              <div><b>${svg('tone')}${esc(s.tone)}</b><span>Tone</span></div>
              <div><b>${svg('code')}${esc(s.j)}</b><span>Jargon</span></div>
            </div>
          </div>`;

    sec.classList.add('wm-sec');
    const stage = document.createElement('div');
    stage.className = 'wm-stage';
    stage.innerHTML = `<div class="wm-row" aria-hidden="true">${PICK.map((e, i) => `
        <div class="wm-card wm-c${i + 1}" style="--r:${TILT[i]}deg;--y:${LIFTY[i]}%;--z:${Z[i]}">${face(e, e.b, 'b')}${face(e, e.a, 'a')}
        </div>`).join('')}</div>
      <ul class="sr-only">${PICK.map(e => `<li>${esc(e.t)}. Before: ${esc(e.b.h)}. After: ${esc(e.a.h)}. ${esc(e.a.why)}</li>`).join('')}</ul>
      <div class="wm-dots" aria-hidden="true"><i></i><i></i><i></i></div>
      <p class="wm-hint" aria-hidden="true">${FINE ? 'Move the wand across the cards' : 'Drag across the card'}</p>`;
    old.replaceWith(stage);
    const fx = document.createElement('canvas'); fx.className = 'wm-fx'; fx.setAttribute('aria-hidden', 'true');
    const wand = document.createElement('div'); wand.className = 'wm-wand'; wand.setAttribute('aria-hidden', 'true'); wand.innerHTML = '';
    sec.append(fx, wand);
    if (RM) { sec.classList.add('wm-still'); return true; }

    const cards = [...stage.querySelectorAll('.wm-card')].map(el => ({ el, a: el.querySelector('.wm-a'), f: -1, l: 0, r: 0, top: 0, landed: false, armed: false }));
    /* phones: the cards stack into a deck; the wand rewrites the front card, which then goes to the back */
    const dots = [...stage.querySelectorAll('.wm-dots i')];
    const DECK = matchMedia('(max-width: 639px)');
    let deck = false, order = [0, 1, 2], nextT = 0;
    function lay() {
      cards.forEach((c, i) => { const d = deck ? order.indexOf(i) : 0; c.el.style.setProperty('--d', d); c.el.style.zIndex = deck ? 3 - d : ''; });
      dots.forEach((d, i) => d.classList.toggle('on', i === order[0]));
    }
    function paint(c, q) { c.f = q; c.a.style.setProperty('--p', (q * 114).toFixed(1) + '%'); }
    function next() {
      const c = cards[order[0]];
      order.push(order.shift()); nextT = 0; autoT = 0;
      c.el.classList.add('back'); lay();
      setTimeout(() => { c.el.classList.remove('back'); paint(c, 0); c.landed = false; c.armed = false; }, 520);
      const n = cards[order[0]]; n.armed = false; n.landed = false; paint(n, 0);
    }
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
      const was = deck; deck = DECK.matches; if (was !== deck) { order = [0, 1, 2]; nextT = 0; }
      lay();
      cards.forEach(c => { const r = c.el.getBoundingClientRect(); c.l = r.left - sr.left; c.r = r.right - sr.left; c.top = r.top - sr.top; c.h = r.height; });
      const mid = cards[1];
      /* the tip rests so that 70% of the viewport height of wand shows; the base stays 3% (plus the lean) below the section edge */
      /* by default the tip rests just under the call to action, on the plain stage, so its sparkles read clearly; the pointer can still take it anywhere */
      const cta = sec.querySelector('.btn.hb'), cb = cta ? cta.getBoundingClientRect().bottom - sr.top : 0;
      row = { l: cards[0].l, r: cards[cards.length - 1].r, y: cb ? cb + 14 : Math.max(LIFT, Hh - innerHeight * .7) };
      wand.style.height = Math.round(Hh * 1.03 - (row.y - LIFT) + 24) + 'px';
      if (P.x < -1000) { P.x = row.l - 70; P.y = row.y; T.x = P.x; T.y = P.y; }
      for (const c of cards) { c.f = -1; c.armed = false; } /* repaint the reveal against the new geometry */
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
      if (deck) {
        /* one card at a time; the rewrite sticks, and a card only starts to change once the tip has come round to its left edge (or a finger lands) */
        const c = cards[order[0]], q = Math.round(cl((P.x - c.l) / (c.r - c.l), 0, 1) * 100) / 100;
        if (!c.armed) { if (q <= .04) c.armed = true; else { if (c.f < 0) paint(c, 0); return; } }
        if (q > c.f) { paint(c, q); if (q >= 1 && !c.landed) land(c); }
        return;
      }
      for (const c of cards) {
        const q = Math.round(cl((P.x - c.l) / (c.r - c.l), 0, 1) * 100) / 100;
        if (q === c.f) continue;
        const up = q > c.f; paint(c, q);
        if (q >= 1 && up && !c.landed) land(c);
        if (q <= .02) c.landed = false;
      }
    }
    function land(c) {
      c.landed = true; c.el.classList.remove('land'); void c.el.offsetWidth; c.el.classList.add('land');
      burst(c.r - c.h * .12, c.top + c.h * .1, innerWidth < 640 ? 16 : 26);
      if (deck) nextT = 1.6;
    }

    /* ---------- loop ---------- */
    const ease = t => .5 - Math.cos(Math.PI * t) / 2;
    function step(now) {
      raf = 0;
      if (!visible || document.hidden) { last = 0; return; }
      const dt = Math.min(.033, last ? (now - last) / 1000 : .016); last = now; clock += dt;

      /* the wand stays in the hand while a mouse is over the section; it goes back to sweeping once the pointer leaves or the finger lifts */
      if (mode === 'hand') { idleT += dt; if (!touching && !inside && idleT > 2.4) { mode = 'auto'; autoT = 0; } }
      if (mode === 'auto' && deck) {
        /* one card per cycle: wait at the left edge, sweep across once, rest so the new copy can be read;
           next() then sends the card to the back and restarts this clock, so all three cards take turns at the front */
        autoT += dt;
        const t = ease(cl((autoT - .9) / 1.8, 0, 1));
        T.x = row.l - 70 + (row.r - row.l + 140) * t;
        T.y = row.y - Math.sin(t * Math.PI) * 8 + Math.sin(clock * 1.6) * 6;
      } else if (mode === 'auto') {
        /* hold, sweep right, hold, sweep left: 7.4 s a cycle, lifting a little in the middle of each sweep */
        autoT += dt;
        const cyc = autoT % 7.4, L = row.l - 70, R = row.r + 70;
        let x, lift = 0;
        if (cyc < 1.1) x = L;
        else if (cyc < 3.7) { const t = ease((cyc - 1.1) / 2.6); x = L + (R - L) * t; lift = Math.sin(t * Math.PI); }
        else if (cyc < 4.8) x = R;
        else { const t = ease((cyc - 4.8) / 2.6); x = R - (R - L) * t; lift = Math.sin(t * Math.PI); }
        T.x = x; T.y = row.y - lift * 8 + Math.sin(clock * 1.6) * 6;
      }
      const k = mode === 'hand' ? 420 : 120, c = 2 * Math.sqrt(k) * .9;
      P.vx += (k * (T.x - P.x) - c * P.vx) * dt; P.vy += (k * (T.y - P.y) - c * P.vy) * dt;
      P.x += P.vx * dt; P.y += P.vy * dt;
      /* lean with position across the section (-10 to 10 degrees), plus a little with speed */
      const aT = -10 + 20 * cl(P.x / W, 0, 1) + cl(P.vx * .012, -8, 8);
      P.a += (aT - P.a) * Math.min(1, dt * 9);
      wand.style.transform = `translate3d(${P.x.toFixed(1)}px,${P.y.toFixed(1)}px,0) rotate(${P.a.toFixed(2)}deg)`;
      reveal();
      if (nextT > 0 && (nextT -= dt) <= 0) next();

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
    stage.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') { touching = true; at(e); if (deck) cards[order[0]].armed = true; } });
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
