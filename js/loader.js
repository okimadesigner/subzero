/* SubZero loader v2. Runs straight after its markup in index.html, before any other script, so it paints first.
   1. Load:    the mark's construction lines (two depth layers) draw in with the real load progress; the camera eases in.
               The ring of the mark is the progress bar. A tagline scrambles into place.
   2. Form:    the diagonal bar slices into the ring, so the mark is built from its two real parts.
   3. Depth:   the mark extrudes into eight slices and turns in 3D, then settles flat again.
   4. Dock:    the mark flies into the navbar logo; the page fades in behind it and 'sz:loader-out' starts the hero.
   No dependencies (GSAP is not loaded yet). Colour comes from tokens in css/loader.css. */
(function () {
  var H = document.documentElement, el = document.getElementById('ldr');
  window.__szLoader = { out: false, done: false };
  if (!el) return;
  if (/[?&](capture|stage)\b/.test(location.search)) { el.hidden = true; window.__szLoader.out = window.__szLoader.done = true; return; }
  H.classList.add('sz-loading', 'sz-dock');

  var NS = 'http://www.w3.org/2000/svg';
  var MARK = 'M14.3433 0.992454C16.5832 2.07252 18.3404 3.94844 19.2719 6.25415C19.7535 7.43999 20.0008 8.70791 20 9.98781C20.003 12.4746 19.0794 14.8733 17.4093 16.7158C15.7393 18.5583 13.4426 19.7125 10.9675 19.9531C8.4924 20.1937 6.01644 19.5034 4.0228 18.017C2.02914 16.5306 0.660854 14.3547 0.184898 11.9139C-0.291058 9.47315 0.159479 6.94258 1.44861 4.81605C2.73774 2.68951 4.77295 1.11959 7.15712 0.412625C9.54128 -0.294338 12.1033 -0.0876158 14.3433 0.992454ZM11.8544 9.74824L12.402 13.597L9.46871 16.5357C10.7157 16.6317 11.9684 16.3822 13.083 15.8112C14.3305 15.172 15.3417 14.1626 15.9728 12.9261C16.604 11.6896 16.8231 10.289 16.599 8.92309C16.3749 7.55718 15.719 6.29543 14.7245 5.31698C14.4798 5.07531 14.2162 4.85294 13.9361 4.65192L13.8757 4.62797L8.23585 10.2678L7.68824 6.41906L10.6663 3.43823C9.72909 3.34829 8.78197 3.45199 7.886 3.74392C6.89636 4.06638 5.99603 4.60975 5.25546 5.3315C4.0002 6.56621 3.29498 8.24082 3.29498 9.98695C3.29498 11.7331 4.0002 13.4077 5.25546 14.6424C5.50153 14.8826 5.765 15.1048 6.04381 15.3075L6.22389 15.3787L11.8544 9.74824Z';
  var RM = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var mix = function (a, b, k) { return a + (b - a) * k; };
  function bez(p1x, p1y, p2x, p2y) {
    return function (t) {
      var a = 0, b = 1, m, x;
      for (var i = 0; i < 28; i++) { m = (a + b) / 2; x = 3 * (1 - m) * (1 - m) * m * p1x + 3 * (1 - m) * m * m * p2x + m * m * m; if (x < t) a = m; else b = m; }
      m = (a + b) / 2; return 3 * (1 - m) * (1 - m) * m * p1y + 3 * (1 - m) * m * m * p2y + m * m * m;
    };
  }
  var easeOut = bez(.2, .8, .2, 1), easeInOut = bez(.65, 0, .35, 1), easeBrand = bez(.53, .25, .3, .99);

  /* ---------- markup ---------- */
  var bg = el.querySelector('.ldr__bg');
  if (!bg) { el.insertAdjacentHTML('afterbegin', '<div class="ldr__bg"></div>'); bg = el.querySelector('.ldr__bg'); }
  bg.insertAdjacentHTML('afterend', '<div class="ldr__lines"></div>');
  var linesHost = el.querySelector('.ldr__lines');
  function svgLayer() { var s = document.createElementNS(NS, 'svg'); s.setAttribute('class', 'ldr__svg'); s.setAttribute('aria-hidden', 'true'); linesHost.appendChild(s); return s; }
  var far = svgLayer(), near = svgLayer();

  /* geometry in mark units (the mark's own 20 × 20 box, centre 10,10). a = start (0 to .6 of the load), d = draw direction */
  var R_IN = 6.705;
  var FAR = [
    { k: 'h', v: 0, a: .06, d: -1 }, { k: 'h', v: 20, a: .1, d: 1 }, { k: 'v', v: 0, a: .08, d: 1 }, { k: 'v', v: 20, a: .12, d: -1 },
    { k: 'e', v: 0, a: .3, d: 1 }
  ];
  var NEAR = [
    { k: 'h', v: 10, a: 0, d: 1, c: 'ldr__k' }, { k: 'v', v: 10, a: .04, d: -1, c: 'ldr__k' },
    { k: 'v', v: 10 - R_IN, a: .22, d: -1 }, { k: 'v', v: 10 + R_IN, a: .24, d: 1 },
    { k: 'h', v: 3.44, a: .26, d: 1 }, { k: 'h', v: 16.54, a: .28, d: -1 },
    { k: 'd', v: 14.1, a: .34, d: 1, c: 'ldr__k' }, { k: 'd', v: 18.5, a: .38, d: -1, c: 'ldr__k' },
    { k: 'd', v: 21.6, a: .42, d: 1, c: 'ldr__k' }, { k: 'd', v: 21.98, a: .46, d: -1 }
  ];
  var CIRC = [{ r: 14.142, a: .4, d: 1, host: far }, { r: 10, a: .16, d: 1, host: near, c: 'ldr__k' }, { r: R_IN, a: .3, d: -1, host: near, c: 'ldr__k' }];
  var LABELS = [{ t: 'Ø 20', u: 10, v: -1.3, a: .3 }, { t: 'Ø 13.4', u: 10, v: 2.6, a: .45 }, { t: '45°', u: 15.6, v: 2.9, a: .55 }, { t: '20 × 20', u: 20.6, v: 21.2, a: .6 }];

  var parts = [];
  function add(host, tag, cls, a, d) {
    var n = document.createElementNS(NS, tag);
    n.setAttribute('class', cls); n.setAttribute('pathLength', '1');
    n.style.strokeDasharray = '1 1'; n.style.strokeDashoffset = String(d);
    host.appendChild(n); parts.push({ n: n, a: a, d: d });
    return n;
  }
  var grid = [];
  [5, 15].forEach(function (g, i) { grid.push({ n: add(far, 'line', 'ldr__g', .5 + i * .03, 1), k: 'gv', v: g }); grid.push({ n: add(far, 'line', 'ldr__g', .52 + i * .03, -1), k: 'gh', v: g }); });
  var lines = FAR.map(function (L) { return { n: add(far, 'line', L.c || 'ldr__c', L.a, L.d), L: L }; })
    .concat(NEAR.map(function (L) { return { n: add(near, 'line', L.c || 'ldr__c', L.a, L.d), L: L }; }));
  var circs = CIRC.map(function (C) { return { n: add(C.host, 'circle', C.c || 'ldr__c', C.a, C.d), C: C }; });
  var labels = LABELS.map(function (L) { var n = document.createElementNS(NS, 'text'); n.setAttribute('class', 'ldr__t'); n.textContent = L.t; near.appendChild(n); return { n: n, L: L }; });

  /* the mark: sixteen slices. Each slice = ring (a thick stroke, exactly the mark's ring) + bar (the mark clipped to the inner disc). */
  var defs = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
    '<clipPath id="ldrIn"><circle cx="10" cy="10" r="6.8"/></clipPath>' +
    '<clipPath id="ldrWipe"><rect id="ldrWipeR" x="-10" y="3" width="40" height="0" transform="rotate(45 10 10)"/></clipPath></defs></svg>';
  var SL = 16, slices = '';
  for (var i = 0; i < SL; i++) {
    var front = i === SL - 1;
    slices += '<svg class="ldr__sl" viewBox="0 0 20 20" style="--t:' + (i / (SL - 1)).toFixed(3) + '" aria-hidden="true">' +
      '<circle class="ldr__ring" cx="10" cy="10" r="8.36" transform="rotate(-90 10 10)" pathLength="1"' + (front ? ' style="stroke-dasharray:1 1;stroke-dashoffset:1"' : '') + '/>' +
      '<g clip-path="url(#ldrIn)"><path class="ldr__bar" fill-rule="evenodd" d="' + MARK + '"' + (front ? ' clip-path="url(#ldrWipe)"' : '') + '/></g></svg>';
  }
  el.insertAdjacentHTML('beforeend', defs + '<div class="ldr__mk"><span class="ldr__shadow"></span><div class="ldr__stack">' + slices + '</div></div>');
  var mk = el.querySelector('.ldr__mk'), stack = el.querySelector('.ldr__stack'), sl = [].slice.call(stack.children);
  var ring = sl[SL - 1].querySelector('.ldr__ring'), wipe = document.getElementById('ldrWipeR'), shadow = el.querySelector('.ldr__shadow');
  var txt = el.querySelector('.ldr__txt'), pct = el.querySelector('.ldr__pct');
  if (txt) el.appendChild(txt);

  /* ---------- layout ---------- */
  var W, Hh, M, cx, cy;
  function P(u, v) { return [cx + (u - 10) * M / 20, cy + (v - 10) * M / 20]; }
  function layout() {
    W = innerWidth; Hh = innerHeight;
    M = Math.max(104, Math.min(Math.min(W, Hh) * .24, 220));
    cx = W / 2; cy = Hh / 2 - Math.min(36, Hh * .04);
    [far, near].forEach(function (s) { s.setAttribute('viewBox', '0 0 ' + W + ' ' + Hh); });
    linesHost.style.transformOrigin = cx + 'px ' + cy + 'px';
    far.style.transformOrigin = near.style.transformOrigin = cx + 'px ' + cy + 'px';
    var L = Math.hypot(W, Hh);
    lines.forEach(function (o) {
      var l = o.L, p, x1, y1, x2, y2;
      if (l.k === 'h') { p = P(10, l.v); x1 = -20; x2 = W + 20; y1 = y2 = p[1]; }
      else if (l.k === 'v') { p = P(l.v, 10); y1 = -20; y2 = Hh + 20; x1 = x2 = p[0]; }
      else if (l.k === 'd') { p = P(l.v / 2, l.v / 2); x1 = p[0] - L; y1 = p[1] + L; x2 = p[0] + L; y2 = p[1] - L; }
      else { p = P(10, 10); x1 = p[0] - L; y1 = p[1] - L; x2 = p[0] + L; y2 = p[1] + L; }
      o.n.setAttribute('x1', x1); o.n.setAttribute('y1', y1); o.n.setAttribute('x2', x2); o.n.setAttribute('y2', y2);
    });
    circs.forEach(function (o) { var p = P(10, 10); o.n.setAttribute('cx', p[0]); o.n.setAttribute('cy', p[1]); o.n.setAttribute('r', o.C.r * M / 20); });
    grid.forEach(function (o) { var a = o.k === 'gv' ? P(o.v, 0) : P(0, o.v), b = o.k === 'gv' ? P(o.v, 20) : P(20, o.v); o.n.setAttribute('x1', a[0]); o.n.setAttribute('y1', a[1]); o.n.setAttribute('x2', b[0]); o.n.setAttribute('y2', b[1]); });
    labels.forEach(function (o) { var p = P(o.L.u, o.L.v); o.n.setAttribute('x', p[0]); o.n.setAttribute('y', p[1]); o.n.setAttribute('text-anchor', o.L.u === 10 ? 'middle' : 'start'); });
    mk.style.setProperty('--m', M + 'px');
    if (txt) txt.style.top = (cy + M / 2 + Math.max(40, M * .28)) + 'px';
  }
  layout();
  addEventListener('resize', layout);

  /* ---------- real load progress ---------- */
  var real = .08, next = .4, loaded = false;
  function hit(v, n) { next = n; real = Math.max(real, v); }
  if (document.readyState !== 'loading') hit(.4, .7); else document.addEventListener('DOMContentLoaded', function () { hit(.4, .7); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { hit(.7, 1); });
  function onLoad() { loaded = true; hit(1, 1); }
  if (document.readyState === 'complete') onLoad(); else addEventListener('load', onLoad);
  setTimeout(onLoad, 8000);

  /* ---------- tagline ---------- */
  var text = txt ? txt.getAttribute('data-text') : '', chars = [], POOL = 'SUBZERO';
  if (txt) { txt.innerHTML = text.split('').map(function (c) { return '<span aria-hidden="true">' + (c === ' ' ? '&nbsp;' : c) + '</span>'; }).join(''); chars = [].slice.call(txt.children); }
  function scramble(t) {
    if (!chars.length || t < .35) return;
    txt.classList.add('on');
    var tt = t - .35;
    for (var i = 0; i < chars.length; i++) {
      var c = text.charAt(i), s = chars[i];
      if (c === ' ') continue;
      if (tt >= .25 + i * .035) { if (s.className) { s.textContent = c; s.className = ''; } }
      else { s.textContent = POOL.charAt((Math.random() * POOL.length) | 0); s.className = 'sc'; }
    }
  }
  function finishText() { chars.forEach(function (s, i) { var c = text.charAt(i); s.textContent = c === ' ' ? ' ' : c; s.className = ''; }); if (txt) txt.classList.add('on'); }

  /* ---------- painters ---------- */
  function drawLines(q) {
    for (var i = 0; i < parts.length; i++) { var p = parts[i]; p.n.style.strokeDashoffset = String(p.d * (1 - clamp((q - p.a) / .4))); }
    for (var j = 0; j < labels.length; j++) labels[j].n.style.opacity = String(clamp((q - labels[j].L.a) / .2) * .9);
    /* camera: both layers ease in, the far one more, so the drawing has depth */
    var e = easeOut(clamp(q));
    far.style.transform = 'scale(' + mix(1.16, 1, e).toFixed(4) + ')';
    near.style.transform = 'scale(' + mix(1.06, 1, e).toFixed(4) + ')';
  }
  /* rx, ry: turn of the stack. sp: 0 = flat, 1 = fully extruded. ghost: opacity of the back slices */
  function pose(rx, ry, sp, ghost) {
    stack.style.transform = 'rotateX(' + rx.toFixed(2) + 'deg) rotateY(' + ry.toFixed(2) + 'deg)';
    /* slices sit close together and are fully opaque, so together they read as one solid edge */
    var step = M * .016 * sp, on = ghost > .01 ? '1' : '0';
    for (var i = 0; i < SL; i++) {
      sl[i].style.transform = 'translateZ(' + ((i - (SL - 1)) * step).toFixed(2) + 'px)';
      if (i < SL - 1) sl[i].style.opacity = on;
    }
    shadow.style.opacity = String(.1 * sp);
    shadow.style.transform = 'translateY(' + (sp * M * .06).toFixed(1) + 'px) scaleX(' + (1 - sp * .1).toFixed(3) + ')';
  }
  function place(x, y, s) { mk.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px) scale(' + s.toFixed(4) + ')'; }
  function home() { place(cx - M / 2, cy - M / 2, 1); }
  function navRect() {
    var n = document.querySelector('#navBrand .nav__mark');
    if (!n) return null;
    var r = n.getBoundingClientRect();
    return r.width ? r : null;
  }

  /* ---------- timeline ---------- */
  var T0 = performance.now(), last = T0, cur = 0, formAt = 0, outAt = 0, raf = 0, skipped = false, dockFrom = null, dockTo = null;
  var MIN = 1.2, BAR = .45, EXT = .8, SET = .6, DOCK = .85, BGF = .55;
  var A = BAR, B = A + EXT, C = B + SET, D = C + DOCK; /* phase ends, seconds after the load completes */

  function out() {
    if (outAt) return;
    outAt = performance.now();
    window.__szLoader.out = true;
    H.classList.remove('sz-loading');
    el.classList.add('is-out');
    document.dispatchEvent(new Event('sz:loader-out'));
  }
  function done() {
    H.classList.remove('sz-dock');
    el.hidden = true; cancelAnimationFrame(raf);
    window.__szLoader.done = true;
    document.dispatchEvent(new Event('sz:loader-done'));
  }

  function frame(now) {
    var t = (now - T0) / 1000, dt = Math.min(.05, (now - last) / 1000); last = now;
    if (!loaded) real = Math.min(next - .02, real + (next - real) * dt * .6);

    if (RM) {
      drawLines(1); finishText(); ring.style.strokeDasharray = 'none'; wipe.setAttribute('height', 14); pose(0, 0, 0, 0); home();
      if (pct) pct.textContent = String(Math.round(real * 100)).padStart(3, '0');
      if (loaded && t > .6) {
        if (!outAt) { out(); el.style.transition = 'opacity .3s'; el.style.opacity = '0'; setTimeout(done, 340); }
        return;
      }
      raf = requestAnimationFrame(frame); return;
    }

    var target = skipped ? 1 : Math.min(real, t / MIN);
    cur += (target - cur) * (1 - Math.pow(.88, dt * 60));
    if (skipped || target - cur < .002) cur = Math.max(cur, target - .001);
    if (pct) pct.textContent = String(Math.round(cur * 100)).padStart(3, '0');
    scramble(t);

    if (!formAt) {
      drawLines(cur);
      var ro = 1 - easeOut(clamp(cur));  /* the ring is the progress bar */
      ring.style.strokeDasharray = ro < .006 ? 'none' : '1 1'; ring.style.strokeDashoffset = String(ro);
      home(); pose(0, 0, 0, 0);
      if (loaded && cur > .995) formAt = now;
      raf = requestAnimationFrame(frame); return;
    }

    var s = (now - formAt) / 1000;
    drawLines(1); ring.style.strokeDasharray = 'none';
    /* form: the bar slices in along its own 45° line */
    wipe.setAttribute('height', (14 * easeBrand(clamp(s / A))).toFixed(3));
    /* depth: extrude and turn, then settle flat */
    if (s < B) { var e1 = easeInOut(clamp((s - A) / EXT)); pose(-16 * e1, -30 * e1, e1, e1); }
    else if (s < C) { var e2 = easeInOut(clamp((s - B) / SET)); pose(-16 * (1 - e2), -30 * (1 - e2), 1 - e2, 1 - e2); }
    else pose(0, 0, 0, 0);
    /* lines step back while the mark turns */
    var back = clamp((s - A) / .5);
    linesHost.style.opacity = String(1 - .55 * back);
    if (s >= C - .05) finishText();

    /* dock: into the navbar logo, page fades in behind */
    if (s >= C) {
      if (!dockFrom) {
        dockFrom = { x: cx - M / 2, y: cy - M / 2, s: 1 };
        var r = navRect();
        dockTo = r ? { x: r.left, y: r.top, s: r.width / M } : { x: dockFrom.x, y: dockFrom.y, s: 1 };
        out();
      }
      var k = clamp((s - C) / DOCK), e3 = easeInOut(k);
      place(mix(dockFrom.x, dockTo.x, e3), mix(dockFrom.y, dockTo.y, e3), mix(1, dockTo.s, e3));
      var f = clamp((s - C - .1) / BGF);
      bg.style.opacity = String(1 - easeOut(f));
      linesHost.style.opacity = String((1 - .55) * (1 - easeOut(clamp((s - C) / .4))));
      linesHost.style.transform = 'scale(' + mix(1, .97, easeOut(clamp((s - C) / .5))).toFixed(4) + ')';
      if (txt) txt.style.opacity = String(1 - clamp((s - C) / .3));
      if (pct) pct.style.opacity = String(1 - clamp((s - C) / .3));
      el.querySelector('.ldr__skip').style.opacity = String(1 - clamp((s - C) / .3));
      if (!dockTo.s || dockTo.s === 1) mk.style.opacity = String(1 - k); /* no navbar found: fade the mark instead */
      if (k >= 1) { done(); return; }
    }
    raf = requestAnimationFrame(frame);
  }
  raf = requestAnimationFrame(frame);

  /* skip: the button or Escape. Finishes the drawing and docks at once. */
  function skip() {
    if (outAt || skipped) return;
    skipped = true; loaded = true; real = 1; cur = 1; drawLines(1); finishText(); ring.style.strokeDasharray = 'none';
    wipe.setAttribute('height', 14);
    formAt = performance.now() - C * 1000; /* jump straight to the dock */
  }
  var sk = el.querySelector('.ldr__skip');
  if (sk) sk.addEventListener('click', skip);
  addEventListener('keydown', function (e) { if (e.key === 'Escape') skip(); });
})();
