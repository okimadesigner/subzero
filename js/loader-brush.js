/* SubZero intro loader, brush version (from the approved brush concept).
   Thick cel-shaded tubes of paint (solid tones, no gradients) swoop in and paint the SubZero mark: a maroon
   flourish loops through and leaves, a pink tube wraps once around as the ring, two pink tubes slash in as the
   bars. The paint presses flat into the exact logo, which then docks into the navbar logo while the page appears.
   Site wiring: runs straight after its markup, sets window.__szLoader, adds html.sz-loading / html.sz-dock,
   fires 'sz:loader-out' when the dock starts (the hero starts then) and 'sz:loader-done' at the end. Waits for
   the page to finish loading before it presses the paint flat (8 s at most). Skip button and Escape jump ahead. */
(function () {
  'use strict';
  var MARK_D = 'M14.3433 0.992454C16.5832 2.07252 18.3404 3.94844 19.2719 6.25415C19.7535 7.43999 20.0008 8.70791 20 9.98781C20.003 12.4746 19.0794 14.8733 17.4093 16.7158C15.7393 18.5583 13.4426 19.7125 10.9675 19.9531C8.4924 20.1937 6.01644 19.5034 4.0228 18.017C2.02914 16.5306 0.660854 14.3547 0.184898 11.9139C-0.291058 9.47315 0.159479 6.94258 1.44861 4.81605C2.73774 2.68951 4.77295 1.11959 7.15712 0.412625C9.54128 -0.294338 12.1033 -0.0876158 14.3433 0.992454ZM11.8544 9.74824L12.402 13.597L9.46871 16.5357C10.7157 16.6317 11.9684 16.3822 13.083 15.8112C14.3305 15.172 15.3417 14.1626 15.9728 12.9261C16.604 11.6896 16.8231 10.289 16.599 8.92309C16.3749 7.55718 15.719 6.29543 14.7245 5.31698C14.4798 5.07531 14.2162 4.85294 13.9361 4.65192L13.8757 4.62797L8.23585 10.2678L7.68824 6.41906L10.6663 3.43823C9.72909 3.34829 8.78197 3.45199 7.886 3.74392C6.89636 4.06638 5.99603 4.60975 5.25546 5.3315C4.0002 6.56621 3.29498 8.24082 3.29498 9.98695C3.29498 11.7331 4.0002 13.4077 5.25546 14.6424C5.50153 14.8826 5.765 15.1048 6.04381 15.3075L6.22389 15.3787L11.8544 9.74824Z';
  var H = document.documentElement, el = document.getElementById('ldr');
  window.__szLoader = { out: false, done: false };
  if (!el) return;
  if (/[?&](capture|stage)\b/.test(location.search)) { el.hidden = true; window.__szLoader.out = window.__szLoader.done = true; return; }
  if (!el.querySelector('.ldr__bg')) el.insertAdjacentHTML('afterbegin', '<div class="ldr__bg"></div>');
  el.querySelector('.ldr__bg').insertAdjacentHTML('afterend', '<canvas class="ldr__cv" aria-hidden="true"></canvas><svg class="ldr__mkb" viewBox="0 0 20 20" aria-hidden="true"><path fill-rule="evenodd" d="' + MARK_D + '"/></svg>');
  var cv = el.querySelector('.ldr__cv'), ctx = cv.getContext('2d');
  var bg = el.querySelector('.ldr__bg'), mk = el.querySelector('.ldr__mkb');
  var pct = el.querySelector('.ldr__pct'), skipBtn = el.querySelector('.ldr__skip');
  var loaded = document.readyState === 'complete';
  if (!loaded) addEventListener('load', function () { loaded = true; });
  setTimeout(function () { loaded = true; }, 8000);
  var RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ---------- small maths ---------- */
  var clamp = function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var mix = function (a, b, k) { return a + (b - a) * k; };
  function bez(p1x, p1y, p2x, p2y) {
    return function (t) {
      if (t <= 0) return 0; if (t >= 1) return 1;
      var a = 0, b = 1, m, x;
      for (var i = 0; i < 24; i++) { m = (a + b) / 2; x = 3 * (1 - m) * (1 - m) * m * p1x + 3 * (1 - m) * m * m * p2x + m * m * m; if (x < t) a = m; else b = m; }
      m = (a + b) / 2; return 3 * (1 - m) * (1 - m) * m * p1y + 3 * (1 - m) * m * m * p2y + m * m * m;
    };
  }
  var E = {
    flow: bez(.45, 0, .35, 1),     /* the flourish: speeds up, glides through, leaves */
    land: bez(.5, 0, .12, 1),      /* strokes that come to rest: fast, then a long soft stop */
    slash: bez(.6, 0, .1, 1),      /* the bars: a quick slash that settles */
    io: bez(.65, 0, .35, 1),
    out: bez(.2, .8, .2, 1)
  };

  /* ---------- colour: solid tones from one token ---------- */
  function hex(c) { c = c.trim(); if (c[0] === '#') c = c.slice(1); if (c.length === 3) c = c.replace(/./g, '$&$&'); var n = parseInt(c, 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function rgb(a) { return 'rgb(' + a.map(function (v) { return Math.round(v); }).join(',') + ')'; }
  function toward(c, t, k) { return c.map(function (v, i) { return mix(v, t[i], k); }); }
  function tones(varName, dark, light) {
    var c = hex(getComputedStyle(H).getPropertyValue(varName));
    return { d: rgb(toward(c, [0, 0, 0], dark)), b: rgb(c), h: rgb(toward(c, [255, 255, 255], light)) };
  }
  var T = {}, CAST = '';
  function readColours() {
    T.pink = tones('--ds-colour-actionSecondary', .26, .42);
    T.maroon = tones('--ds-colour-actionPrimary', .38, .3);
    if (H.hasAttribute('data-highcontrast')) T.maroon = { d: '#8C8C8C', b: '#E2E2E2', h: '#FFFFFF' };
    CAST = H.hasAttribute('data-dark') || H.hasAttribute('data-highcontrast') ? '' : '#F0F0F0';
  }

  /* ---------- geometry, in the mark's own 20 x 20 units (centre 10,10) ---------- */
  var R = 8.36;          /* ring centre line; ring width 3.32 spans the mark's outer and inner circles exactly */
  var W_RING = 3.32, W_BAR = 3.14;
  /* the two bars sit on the 45 degree lines x+y = 16.3 and x+y = 23.7 (see the mark's construction) */
  var BAR1 = { tail: [12.51, 3.79], head: [7.95, 8.35] };    /* upper bar, painted travelling down-left */
  var BAR2 = { tail: [7.49, 16.21], head: [12.05, 11.65] };  /* lower bar, painted travelling up-right */

  function cubic(p0, p1, p2, p3, n) {
    var out = [];
    for (var i = 0; i <= n; i++) {
      var t = i / n, u = 1 - t;
      out.push([u * u * u * p0[0] + 3 * u * u * t * p1[0] + 3 * u * t * t * p2[0] + t * t * t * p3[0],
                u * u * u * p0[1] + 3 * u * u * t * p1[1] + 3 * u * t * t * p2[1] + t * t * t * p3[1]]);
    }
    return out;
  }
  /* Catmull-Rom through points, for the free flourish */
  function spline(pts, n) {
    var out = [];
    for (var i = 0; i < pts.length - 1; i++) {
      var p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
      for (var j = 0; j < n; j++) {
        var t = j / n, t2 = t * t, t3 = t2 * t;
        out.push([0, 1].map(function (k) {
          return .5 * ((2 * p1[k]) + (-p0[k] + p2[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (-p0[k] + 3 * p1[k] - 3 * p2[k] + p3[k]) * t3);
        }));
      }
    }
    out.push(pts[pts.length - 1]);
    return out;
  }
  function arc(a0, a1, n) { var out = []; for (var i = 0; i <= n; i++) { var a = mix(a0, a1, i / n); out.push([10 + R * Math.cos(a), 10 + R * Math.sin(a)]); } return out; }
  function seg(a, b, n) { var out = []; for (var i = 0; i <= n; i++) out.push([mix(a[0], b[0], i / n), mix(a[1], b[1], i / n)]); return out; }
  function join() { var out = []; for (var i = 0; i < arguments.length; i++) out = out.concat(i ? arguments[i].slice(1) : arguments[i]); return out; }
  /* even spacing along the path, so the head moves at an honest speed */
  var DS = .1;
  function resample(p) {
    var L = [0];
    for (var i = 1; i < p.length; i++) L.push(L[i - 1] + Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]));
    var total = L[L.length - 1], out = [], j = 0;
    for (var s = 0; s <= total + 1e-6; s += DS) {
      while (j < L.length - 2 && L[j + 1] < s) j++;
      var k = (s - L[j]) / ((L[j + 1] - L[j]) || 1);
      out.push([mix(p[j][0], p[j + 1][0], k), mix(p[j][1], p[j + 1][1], k)]);
    }
    return { pts: out, len: total };
  }

  /* ---------- layout ---------- */
  var VW, VH, DPR, M, U, cx, cy, hw, hh, strokes = [];
  function S(p) { return [cx + (p[0] - 10) * U, cy + (p[1] - 10) * U]; }
  function layout() {
    VW = innerWidth; VH = innerHeight; DPR = Math.min(2, devicePixelRatio || 1);
    cv.width = Math.round(VW * DPR); cv.height = Math.round(VH * DPR);
    M = clamp(Math.min(VW, VH) * .36, 132, 300); U = M / 20;
    cx = VW / 2; cy = VH / 2 - Math.min(24, VH * .03);
    hw = VW / 2 / U; hh = VH / 2 / U;                    /* half the screen, in mark units */
    var c = function (x, y) { return [10 + x, 10 + y]; };
    var dl = [-Math.SQRT1_2, Math.SQRT1_2], ur = [Math.SQRT1_2, -Math.SQRT1_2];

    /* 1. flourish: in from the bottom right, a wide loop around where the mark will be, out at the top left */
    var flo = spline([
      c(hw + 8, hh * .55), c(hw * .45, hh * .62), c(8, 15.5), c(-9, 12), c(-15.5, 1), c(-10, -12),
      c(3, -15), c(14, -7), c(13, 6), c(3, 9.5), c(-6, 3), c(-hw * .4, -hh * .55), c(-hw - 10, -hh * .7)
    ], 18);
    /* 2. ring: swoops up from the bottom left and wraps once, clockwise, starting at the ring's left edge */
    var ringIn = cubic(c(-hw * .62, hh + 8), c(-hw * .55, hh * .1), c(-8.36, 11), [10 - R, 10], 70);
    var ring = join(ringIn, arc(Math.PI, Math.PI * 3, 260));
    /* 3. bars: each arrives from a far corner, curls, then runs straight along its 45 degree line and stops */
    var b1 = join(cubic(c(hw * .78, -hh - 8), c(hw * .3, -hh * .2), [BAR1.tail[0] - dl[0] * 7, BAR1.tail[1] - dl[1] * 7], BAR1.tail, 60), seg(BAR1.tail, BAR1.head, 30));
    var b2 = join(cubic(c(-hw * .78, hh + 8), c(-hw * .3, hh * .2), [BAR2.tail[0] - ur[0] * 7, BAR2.tail[1] - ur[1] * 7], BAR2.tail, 60), seg(BAR2.tail, BAR2.head, 30));

    var bodyBar = Math.hypot(BAR1.head[0] - BAR1.tail[0], BAR1.head[1] - BAR1.tail[1]);
    strokes = [
      mk1(flo, 'maroon', W_RING, 34, 0, 1.55, E.flow, true),
      mk1(ring, 'pink', W_RING, 2 * Math.PI * R, .42, 1.45, E.land, false, true),
      mk1(b1, 'pink', W_BAR, bodyBar, 1.32, .78, E.slash, false),
      mk1(b2, 'pink', W_BAR, bodyBar, 1.5, .78, E.slash, false)
    ];
    mk.style.width = mk.style.height = M + 'px';
  }
  function mk1(path, col, w, body, start, dur, ease, leaves, ring) {
    var r = resample(path);
    return { p: r.pts.map(S), len: r.len, col: col, w: w, body: body, start: start, dur: dur, ease: ease, leaves: leaves, ring: !!ring };
  }

  /* ---------- painting ---------- */
  function pointAt(st, s) {
    var f = s / DS, i = Math.floor(f), k = f - i, p = st.p;
    if (i >= p.length - 1) return p[p.length - 1];
    if (i < 0) return p[0];
    return [mix(p[i][0], p[i + 1][0], k), mix(p[i][1], p[i + 1][1], k)];
  }
  /* one tube from arc length a to b. Drawn in short chunks, each with all three tones, so where the
     flourish crosses itself the newer part sits on top. Inside a tube the chunks meet with flat ends. */
  var LAYERS = [
    { k: 'd', w: 1, ox: 0, oy: 0 },
    { k: 'b', w: .78, ox: -.07, oy: -.09 },
    { k: 'h', w: .2, ox: -.2, oy: -.25 }
  ];
  /* the finished ring is drawn as one closed loop, so the point where its head met its tail disappears */
  function closedRing(st) {
    var wp = st.w * U, col = T[st.col], c = S([10, 10]);
    LAYERS.forEach(function (L) {
      ctx.strokeStyle = col[L.k]; ctx.lineWidth = L.w * wp;
      ctx.beginPath(); ctx.arc(c[0] + L.ox * wp, c[1] + L.oy * wp, R * U, 0, Math.PI * 2); ctx.stroke();
    });
  }
  function tube(st, a, b) {
    if (b - a < .02) return;
    if (st.ring && st.done) { closedRing(st); return; }
    /* long chunks with a generous overlap: the shifted base and highlight of each chunk fully cover the
       seam left by the next chunk's rim, so the tube reads as one smooth body */
    var wp = st.w * U, col = T[st.col], CH = 80, OV = Math.ceil(st.w * .6 / DS);
    var i0 = Math.ceil(a / DS), i1 = Math.floor(b / DS);
    var pts = [pointAt(st, a)];
    for (var i = i0; i <= i1; i++) pts.push(st.p[i]);
    pts.push(pointAt(st, b));
    for (var c0 = 0; c0 < pts.length - 1; c0 += CH) {
      var to = Math.min(pts.length - 1, c0 + CH);
      var first = c0 === 0, last = to === pts.length - 1;
      for (var l = 0; l < LAYERS.length; l++) {
        var L = LAYERS[l], ox = L.ox * wp, oy = L.oy * wp, r = L.w * wp / 2;
        /* the rim restarts right at the joint; base and highlight reach back over it, hiding the seam */
        var from = Math.max(0, c0 - 1 - l * OV);
        ctx.strokeStyle = ctx.fillStyle = col[L.k]; ctx.lineWidth = L.w * wp;
        ctx.beginPath();
        ctx.moveTo(pts[from][0] + ox, pts[from][1] + oy);
        for (var j = from + 1; j <= to; j++) ctx.lineTo(pts[j][0] + ox, pts[j][1] + oy);
        ctx.stroke();
        if (first) { ctx.beginPath(); ctx.arc(pts[0][0] + ox, pts[0][1] + oy, r, 0, 7); ctx.fill(); }
        if (last) { ctx.beginPath(); ctx.arc(pts[to][0] + ox, pts[to][1] + oy, r, 0, 7); ctx.fill(); }
      }
    }
  }
  function castShadow(st, a, b) {
    if (!CAST || CAST === 'transparent' || b - a < .02) return;
    var wp = st.w * U, ox = .16 * wp, oy = .3 * wp;
    ctx.strokeStyle = CAST; ctx.lineWidth = wp;
    ctx.beginPath();
    var p = pointAt(st, a); ctx.moveTo(p[0] + ox, p[1] + oy);
    for (var s = a + DS; s < b; s += DS) { p = pointAt(st, s); ctx.lineTo(p[0] + ox, p[1] + oy); }
    p = pointAt(st, b); ctx.lineTo(p[0] + ox, p[1] + oy);
    ctx.stroke();
  }
  /* where each tube is at time t: [tail, head] along its path */
  function span(st, t) {
    var k = clamp((t - st.start) / st.dur, 0, 1);
    st.done = k >= 1;
    if (k <= 0) return null;
    var end = st.leaves ? st.len + st.body : st.len;
    var head = st.ease(k) * end, tail = head - st.body;
    return [Math.max(0, tail), Math.min(st.len, head)];
  }
  function paint(t, alpha) {
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
    ctx.clearRect(0, 0, VW, VH);
    if (alpha <= 0) return;
    ctx.globalAlpha = alpha; ctx.lineCap = 'butt'; ctx.lineJoin = 'round';
    var sp = strokes.map(function (st) { return span(st, t); });
    strokes.forEach(function (st, i) { if (sp[i]) castShadow(st, sp[i][0], sp[i][1]); });
    strokes.forEach(function (st, i) { if (sp[i]) tube(st, sp[i][0], sp[i][1]); });
    ctx.globalAlpha = 1;
  }

  /* ---------- timeline (seconds) ---------- */
  var SET = 2.42, PRESS = .42, HOLD = .3, DOCK = .85;
  var T0 = 0, raf = 0, outAt = 0, pressAt = 0, dockFrom = null, dockTo = null;
  function navMark() { var n = document.querySelector('#navBrand .nav__mark'); return n && n.getBoundingClientRect(); }
  function place(x, y, s) { mk.style.transform = 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px) scale(' + s.toFixed(4) + ')'; }

  function frame(now) {
    var t = (now - T0) / 1000;
    pct.textContent = String(Math.round(clamp(t / SET, 0, 1) * 100)).padStart(3, '0');

    if (t < SET) { paint(t, 1); mk.style.opacity = '0'; raf = requestAnimationFrame(frame); return; }
    /* the paint is down: hold it there until the page has loaded, then press */
    if (!loaded && !pressAt) { paint(SET, 1); T0 = now - SET * 1000; raf = requestAnimationFrame(frame); return; }
    pressAt = pressAt || now;

    /* press: the sculpted paint squashes a touch and becomes the flat, exact logo */
    var p = t - SET, kp = clamp(p / PRESS, 0, 1);
    var sq = p < .12 ? mix(1, .955, E.out(p / .12)) : mix(.955, 1, E.out(clamp((p - .12) / .3, 0, 1)));
    cv.style.transformOrigin = cx + 'px ' + cy + 'px';
    cv.style.transform = 'scale(' + sq.toFixed(4) + ')';
    paint(SET + 1, 1 - E.io(kp));
    mk.style.opacity = String(E.io(clamp(p / (PRESS * .8), 0, 1)));
    var homeX = cx - M / 2 * sq, homeY = cy - M / 2 * sq;

    var d = p - PRESS - HOLD;
    if (d < 0) { place(homeX, homeY, sq); raf = requestAnimationFrame(frame); return; }

    /* dock: into the navbar logo while the page fades in behind */
    if (!dockFrom) {
      dockFrom = { x: cx - M / 2, y: cy - M / 2 };
      var r = navMark();
      dockTo = r && r.width ? { x: r.left, y: r.top, s: r.width / M } : null;
      outAt = now; el.classList.add('is-out'); H.classList.remove('sz-loading');
      window.__szLoader.out = true; document.dispatchEvent(new Event('sz:loader-out'));
    }
    var kd = clamp(d / DOCK, 0, 1), e = E.io(kd);
    if (dockTo) place(mix(dockFrom.x, dockTo.x, e), mix(dockFrom.y, dockTo.y, e), mix(1, dockTo.s, e));
    else mk.style.opacity = String(1 - kd);
    bg.style.opacity = String(1 - E.out(clamp((d - .1) / .55, 0, 1)));
    pct.style.opacity = skipBtn.style.opacity = String(1 - clamp(d / .25, 0, 1));
    if (kd >= 1) { finish(); return; }
    raf = requestAnimationFrame(frame);
  }
  function finish() {
    cancelAnimationFrame(raf);
    H.classList.remove('sz-dock', 'sz-loading');
    el.hidden = true;
    window.__szLoader.done = true; document.dispatchEvent(new Event('sz:loader-done'));
  }

  function start() {
    cancelAnimationFrame(raf);
    readColours(); layout();
    el.hidden = false; el.classList.remove('is-out');
    H.classList.add('sz-loading', 'sz-dock');
    bg.style.opacity = pct.style.opacity = skipBtn.style.opacity = '';
    cv.style.transform = ''; mk.style.opacity = '0';
    dockFrom = dockTo = null; outAt = 0;
    if (RM) {
      /* reduced motion: the finished logo, then a fade */
      paint(0, 0); mk.style.opacity = '1'; place(cx - M / 2, cy - M / 2, 1); pct.textContent = '100';
      setTimeout(function () { H.classList.remove('sz-loading'); window.__szLoader.out = true; document.dispatchEvent(new Event('sz:loader-out')); el.style.transition = 'opacity .3s'; el.style.opacity = '0'; setTimeout(function () { el.style.transition = el.style.opacity = ''; finish(); }, 320); }, 700);
      return;
    }
    T0 = performance.now();
    raf = requestAnimationFrame(frame);
  }
  function skip() { if (!el.hidden && !outAt) { loaded = true; T0 = performance.now() - (SET + PRESS + HOLD) * 1000; } }

  skipBtn.addEventListener('click', skip);
  addEventListener('keydown', function (e) { if (e.key === 'Escape') skip(); });
  addEventListener('resize', function () { if (!el.hidden) { layout(); } });

  /* the page theme can change while the loader runs */
  new MutationObserver(readColours).observe(H, { attributes: true, attributeFilter: ['data-light', 'data-dark', 'data-highcontrast'] });
  start();
})();
