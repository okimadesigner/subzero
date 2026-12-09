/* Glass SubZero logo over the hero headline. After the glass sphere on theobservatory.art, shaped as our mark.
   The logo is a piece of glass with rounded edges. The headline behind it is magnified through its flat middle,
   bent hard along its rounded edges and split into faint red, green and blue copies there (dispersion). A light
   frost, a pink tint, a crisp outline with a bright lip and a soft shadow keep the logo shape readable.
   This version (Hero 07) also draws a fine construction grid behind the headline, which the glass bends too.
   How: the headline is drawn into a texture at exactly the place where the real <h1> sits (the <h1> stays in the
   page for screen readers and layout, invisible). The mark's distance field becomes a rounded glass surface.
   Interaction: drifts on its own, follows the cursor with a soft spring, magnifies more while hovered and pressed,
   can be dragged on touch screens. Raw WebGL, no library. Off if WebGL is missing. */
(function () {
  const hero = document.getElementById('hero'), host = document.getElementById('ebhLens');
  const h1 = document.getElementById('heroTitle'), head = document.getElementById('ebhHead');
  if (!hero || !host || !h1 || !window.SZ) return;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const cv = document.createElement('canvas');
  const gl = cv.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true });
  if (!gl) return;
  host.appendChild(cv);

  /* ---------- the logo as a signed distance field (positive inside), 512 x 512 ---------- */
  const N = 512, PAD = 56, RANGE = 64;
  function sdfTexture() {
    const c = document.createElement('canvas'); c.width = c.height = N;
    const x = c.getContext('2d');
    x.fillStyle = '#fff';
    x.translate(PAD, PAD); x.scale((N - 2 * PAD) / 20, (N - 2 * PAD) / 20);
    x.fill(new Path2D(SZ.MARK), 'evenodd');
    const px = x.getImageData(0, 0, N, N).data, inside = new Uint8Array(N * N);
    for (let i = 0; i < N * N; i++) inside[i] = px[i * 4 + 3] > 127 ? 1 : 0;
    const dIn = edt(inside, 0), dOut = edt(inside, 1), out = new Uint8Array(N * N * 4);
    for (let i = 0; i < N * N; i++) {
      const d = inside[i] ? Math.sqrt(dIn[i]) - .5 : -(Math.sqrt(dOut[i]) - .5);
      const v = Math.max(0, Math.min(255, Math.round((d / RANGE * .5 + .5) * 255)));
      out[i * 4] = out[i * 4 + 1] = out[i * 4 + 2] = v; out[i * 4 + 3] = 255;
    }
    return out;
  }
  /* exact squared Euclidean distance transform (Felzenszwalb) to the nearest pixel whose value is 'target' */
  function edt(grid, target) {
    const INF = 1e12, f = new Float64Array(N * N);
    for (let i = 0; i < N * N; i++) f[i] = grid[i] === target ? 0 : INF;
    const tmp = new Float64Array(N), d = new Float64Array(N), v = new Int32Array(N), z = new Float64Array(N + 1);
    const pass = (get, set) => {
      for (let i = 0; i < N; i++) tmp[i] = get(i);
      let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
      const cross = (q, p) => ((tmp[q] + q * q) - (tmp[p] + p * p)) / (2 * q - 2 * p);
      for (let q = 1; q < N; q++) {
        let s = cross(q, v[k]);
        while (s <= z[k]) { k--; s = cross(q, v[k]); }
        k++; v[k] = q; z[k] = s; z[k + 1] = INF;
      }
      k = 0;
      for (let q = 0; q < N; q++) { while (z[k + 1] < q) k++; const p = v[k]; d[q] = (q - p) * (q - p) + tmp[p]; }
      for (let i = 0; i < N; i++) set(i, d[i]);
    };
    for (let x = 0; x < N; x++) pass(y => f[y * N + x], (y, val) => { f[y * N + x] = val; });
    for (let y = 0; y < N; y++) pass(x => f[y * N + x], (x, val) => { f[y * N + x] = val; });
    return f;
  }

  /* ---------- shaders ---------- */
  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;
uniform sampler2D uText, uSdf;
uniform vec2 uRes, uOff, uLens;      /* canvas size, headline offset, logo centre (device px, y down) */
uniform float uSize, uMag, uDpr, uOn, uShadow;
uniform vec3 uTint, uRim, uBg, uGrid;
uniform float uGridA, uGridB;
const float PAD = ${PAD.toFixed(1)}, N = ${N.toFixed(1)}, RANGE = ${RANGE.toFixed(1)};
/* the headline over a fine construction grid (56 px squares, centred) */
vec4 scene(vec2 p){
  vec4 t = texture2D(uText, (p - uOff) / uRes);
  vec2 g = abs(fract((p - uRes * .5) / (56. * uDpr) + .5) - .5) * 56. * uDpr;
  float line = (1. - smoothstep(.0, uDpr, min(g.x, g.y))) * uGridA * step(p.y, uGridB) * step(64. * uDpr, p.y);
  return t + vec4(uGrid * line, line) * (1. - t.a);
}
/* signed distance to the logo edge in device px at point p (positive inside) */
float sd(vec2 p){
  vec2 uv = (p - uLens) / uSize * ((N - 2. * PAD) / N) + .5;
  if (uv.x < 0. || uv.y < 0. || uv.x > 1. || uv.y > 1.) return -RANGE * uSize / (N - 2. * PAD);
  return (texture2D(uSdf, uv).r - .5) * 2. * RANGE * uSize / (N - 2. * PAD);
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec4 base = scene(p);
  float d = sd(p);
  /* soft shadow the glass throws onto the page, below and to the right */
  float ds = sd(p - vec2(10., 22.) * uSize / 340.);
  float sh = smoothstep(-26. * uDpr, 8. * uDpr, ds) * uShadow * uOn;
  base = vec4(base.rgb * (1. - sh * .6), base.a) + vec4(0., 0., 0., sh * .12) * (1. - base.a);
  if (d <= -1.5 * uDpr || uOn <= 0.) { gl_FragColor = base; return; }

  /* the glass surface: flat on top, rounded over a narrow band at the edge */
  float bev = min(uSize * .05, 18. * uDpr), e = 1.5 * uDpr;
  vec2 gr = vec2(sd(p + vec2(e, 0.)) - sd(p - vec2(e, 0.)), sd(p + vec2(0., e)) - sd(p - vec2(0., e)));
  vec2 inward = length(gr) > 1e-4 ? normalize(gr) : vec2(0.);
  float t = clamp(d / bev, 0., 1.);
  float slope = clamp((1. - t) / sqrt(max(1. - (1. - t) * (1. - t), 1e-3)), 0., 5.);
  vec3 n = normalize(vec3(-inward * slope, 1.));

  /* refraction: the flat middle magnifies around the logo's centre, the rounded edge bends hard and splits colour.
     A light frost: each channel is the average of a small ring of samples, flattened onto the page colour */
  vec2 c = uLens, q = c + (p - c) / uMag, off = n.xy * 30. * uSize / 340.;
  vec3 acc = vec3(0.);
  float fr = 2.2 * uDpr;
  for (int i = 0; i < 5; i++) {
    float an = float(i) * 1.2566 + .4;
    vec2 j = i == 0 ? vec2(0.) : vec2(cos(an), sin(an)) * fr;
    vec4 sR = scene(q + off * .82 + j), sG = scene(q + off + j), sB = scene(q + off * 1.2 + j);
    acc += vec3(sR.r + uBg.r * (1. - sR.a), sG.g + uBg.g * (1. - sG.a), sB.b + uBg.b * (1. - sB.a));
  }
  vec3 col = acc / 5.;

  /* tint, a darker rim, a crisp outline, a bright lip just inside it, and a highlight facing the light (top left) */
  vec3 L = normalize(vec3(-.55, -.65, .55));
  float spec = pow(max(dot(n, normalize(L + vec3(0., 0., 1.))), 0.), 60.) * .8;
  float rim = (1. - n.z) * .55;
  col = mix(col, uTint, .1);
  col = mix(col, uRim, rim * .28);
  col = mix(col, uRim, (1. - smoothstep(.0, 2.4 * uDpr, d)) * .55);
  col = mix(col, vec3(1.), smoothstep(2.4 * uDpr, 3.6 * uDpr, d) * (1. - smoothstep(3.6 * uDpr, 6. * uDpr, d)) * .55);
  col += vec3(spec);
  float a = smoothstep(-1.5 * uDpr, 1.5 * uDpr, d) * uOn;
  gl_FragColor = mix(base, vec4(clamp(col, 0., 1.), 1.), a);
}`;
  function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  let prog;
  try { prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); } catch (err) { console.warn('lens off:', err); cv.remove(); return; }
  gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aLoc = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(aLoc); gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['uBg', 'uText', 'uSdf', 'uRes', 'uOff', 'uLens', 'uSize', 'uMag', 'uDpr', 'uOn', 'uTint', 'uRim', 'uShadow', 'uGrid', 'uGridA', 'uGridB'].forEach(k => U[k] = gl.getUniformLocation(prog, k));
  function tex(unit) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
  const tText = tex(0), tSdf = tex(1);
  gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, sdfTexture());
  gl.uniform1i(U.uText, 0); gl.uniform1i(U.uSdf, 1);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  /* ---------- the headline, drawn where the real <h1> is ---------- */
  const tc = document.createElement('canvas'), tx = tc.getContext('2d');
  let W = 0, Hh = 0, DPR = 1;
  const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const rgb = v => { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = v; const h = c.fillStyle; if (h[0] === '#') { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; } const m = h.match(/[\d.]+/g); return m.slice(0, 3).map(x => x / 255); };
  function drawText() {
    const hr = hero.getBoundingClientRect(), hy = gsapY(head);
    tx.setTransform(1, 0, 0, 1, 0, 0); tx.clearRect(0, 0, tc.width, tc.height);
    tx.setTransform(DPR, 0, 0, DPR, 0, 0);
    const ink = [css('--ds-colour-typoPrimary'), css('--ds-colour-typoActionPrimary')], ink2 = css('--ds-colour-typoSecondary');
    /* the eyebrow and the sub line go into the texture too, so the glass bends everything it passes over */
    const eye = hero.querySelector('.ebh-eye');
    if (eye) eye.childNodes.forEach(nd => {
      const txt = nd.textContent.trim(); if (!txt) return;
      const el = nd.nodeType === 1 ? nd : eye, cs = getComputedStyle(el);
      const rg = document.createRange(); rg.selectNodeContents(nd); const r = rg.getBoundingClientRect();
      tx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; tx.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
      tx.fillStyle = nd.nodeType === 1 ? ink[1] : ink2; tx.textBaseline = 'middle';
      tx.fillText(txt, r.left - hr.left, r.top - hr.top - hy + r.height / 2);
    });
    /* the sub line joins the texture only when it fits on one line (canvas text does not wrap) */
    const subL = hero.querySelector('.ebh-sub .l'), subOne = subL && subL.firstElementChild.getClientRects().length === 1;
    hero.classList.toggle('lens-sub', !!subOne);
    [...h1.querySelectorAll('.l'), ...(subOne ? [subL] : [])].forEach((line, li) => {
      const isSub = !!line.closest('.ebh-sub');
      const span = line.firstElementChild, cs = getComputedStyle(span), lr = line.getBoundingClientRect(), sr = span.getBoundingClientRect();
      tx.save();
      tx.beginPath(); tx.rect(lr.left - hr.left - 20, lr.top - hr.top - hy - 4, lr.width + 40, lr.height + 8); tx.clip();
      tx.font = `${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      tx.letterSpacing = cs.letterSpacing === 'normal' ? '0px' : cs.letterSpacing;
      tx.fillStyle = isSub ? ink2 : ink[Math.min(li, 1)]; tx.textBaseline = 'alphabetic';
      const fs = parseFloat(cs.fontSize), m = tx.measureText(span.textContent);
      /* baseline: centre the glyph box in the span box, the same way the browser lays the line out */
      const asc = m.fontBoundingBoxAscent || fs * .8, desc = m.fontBoundingBoxDescent || fs * .2;
      const base = sr.top - hr.top - hy + (sr.height - (asc + desc)) / 2 + asc;
      tx.fillText(span.textContent, sr.left - hr.left, base);
      tx.restore();
    });
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tText);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, tc);
  }
  function gsapY(el) { return window.gsap ? (gsap.getProperty(el, 'y') || 0) : 0; }
  function colours() {
    gl.uniform3fv(U.uBg, rgb(css('--ds-colour-surfacePrimary')));
    gl.uniform3fv(U.uTint, rgb(css('--ds-colour-actionSecondary')));
    gl.uniform3fv(U.uRim, rgb(css('--ds-colour-typoTertiary')));
    const dark = document.documentElement.hasAttribute('data-dark') || document.documentElement.hasAttribute('data-highcontrast');
    gl.uniform1f(U.uShadow, dark ? 0 : 1);
    const hc = document.documentElement.hasAttribute('data-highcontrast');
    gl.uniform3fv(U.uGrid, rgb(css('--ds-colour-strokeDefault')));
    gl.uniform1f(U.uGridA, hc ? .1 : dark ? .16 : .55);
  }
  function size() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = hero.clientWidth; Hh = hero.clientHeight;
    cv.width = tc.width = Math.round(W * DPR); cv.height = tc.height = Math.round(Hh * DPR);
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(U.uRes, cv.width, cv.height); gl.uniform1f(U.uDpr, DPR); gl.uniform1f(U.uGridB, Hh * DPR);
    const sky = hero.querySelector('.ebh-sky');
    drawText(); layoutRest(); colours(); dirty = true;
  }

  /* ---------- motion ---------- */
  let rest = { x: 0, y: 0 }, pos = { x: 0, y: 0 }, vel = { x: 0, y: 0 }, target = null, sizeK = 1, mag = 1.22, magT = 1.22, on = 0;
  let LS = 300, dirty = true, t0 = performance.now(), last = t0, hover = false, pressed = false, dragging = false, introAt = 0;
  function layoutRest() {
    const hr = hero.getBoundingClientRect(), r = h1.getBoundingClientRect();
    LS = Math.max(160, Math.min(r.height * 1.38, Hh * .48, W * .36));
    rest = { x: r.left - hr.left + r.width * .64, y: r.top - hr.top + r.height * .5 };
    if (!pos.x) pos = { x: rest.x, y: rest.y };
    /* the glass roams over the eyebrow, headline and sub line, and stops above the buttons */
    const eye = hero.querySelector('.ebh-eye').getBoundingClientRect(), cta = hero.querySelector('.ebh-ctas').getBoundingClientRect();
    const stop = hero.classList.contains('lens-sub') ? cta.top : hero.querySelector('.ebh-sub').getBoundingClientRect().top;
    const y0 = eye.top - hr.top + LS * .32, y1 = Math.max(y0, stop - hr.top - LS * .5 - 12);
    bounds = { x0: r.left - hr.left + LS * .1, x1: r.right - hr.left - LS * .1, y0, y1 };
    rest.y = Math.min(Math.max(rest.y, y0), y1);
  }
  let bounds = { x0: 0, x1: 0, y0: 0, y1: 0 };
  const clampB = (v, a, b) => Math.max(a, Math.min(b, v));
  hero.addEventListener('pointermove', e => {
    const hr = hero.getBoundingClientRect(), x = e.clientX - hr.left, y = e.clientY - hr.top;
    if (e.pointerType === 'mouse' || dragging) target = { x: clampB(x, bounds.x0, bounds.x1), y: clampB(y, bounds.y0, bounds.y1) };
    hover = Math.hypot(x - pos.x, y - pos.y) < LS * .55;
  });
  hero.addEventListener('pointerleave', () => { if (!dragging) target = null; hover = false; });
  hero.addEventListener('pointerdown', e => {
    const hr = hero.getBoundingClientRect(), x = e.clientX - hr.left, y = e.clientY - hr.top;
    if (e.target.closest('a,button')) return;
    pressed = true;
    if (e.pointerType !== 'mouse' && Math.hypot(x - pos.x, y - pos.y) < LS * .6) { dragging = true; target = { x, y }; }
  });
  addEventListener('pointerup', () => { pressed = false; if (dragging) { dragging = false; target = null; } });

  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000); last = now;
    const t = (now - t0) / 1000;
    /* idle: a slow figure-of-eight around the rest point; the cursor takes over when it is in the hero */
    const idle = { x: rest.x + Math.sin(t * .42) * LS * .55, y: rest.y + Math.sin(t * .84) * LS * .08 };
    const goal = target || idle;
    /* a soft spring, so the glass feels like it has weight */
    const k = target ? 34 : 10, damp = target ? 9.5 : 6;
    vel.x += ((goal.x - pos.x) * k - vel.x * damp) * dt; vel.y += ((goal.y - pos.y) * k - vel.y * damp) * dt;
    pos.x += vel.x * dt; pos.y += vel.y * dt;
    magT = pressed ? 1.7 : hover ? 1.36 : 1.22;
    mag += (magT - mag) * (1 - Math.pow(.002, dt));
    const sk = pressed ? 1.06 : 1; sizeK += (sk - sizeK) * (1 - Math.pow(.004, dt));
    if (introAt) {
      const k2 = Math.min(1, (now - introAt) / 1100); on = 1 - Math.pow(1 - k2, 3);
      /* on arrival the glass comes into focus: it starts strongly magnified and settles */
      const k3 = Math.min(1, (now - introAt) / 1800); if (k3 < 1) mag = 2.1 + (magT - 2.1) * (1 - Math.pow(1 - k3, 3));
    }
    render();
    if (introAt && now - introAt < 2400) drawText(); /* the headline is still rising in: keep the texture in step */
    requestAnimationFrame(frame);
  }
  function render() {
    gl.uniform2f(U.uOff, 0, gsapY(head) * DPR);
    gl.uniform2f(U.uLens, pos.x * DPR, (pos.y + gsapY(head)) * DPR);
    const s = LS * sizeK * (.72 + .28 * on);
    gl.uniform1f(U.uSize, s * DPR); gl.uniform1f(U.uMag, mag); gl.uniform1f(U.uOn, on);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }

  /* ---------- start ---------- */
  hero.classList.add('has-lens');
  const go = () => {
    size();
    if (RM) { on = 1; render(); return; }
    introAt = performance.now();
    requestAnimationFrame(frame);
  };
  const ready = () => (document.fonts ? document.fonts.load('900 100px Lato') : Promise.resolve()).then(() => {
    if (!window.__szLoader || window.__szLoader.out) go(); else document.addEventListener('sz:loader-out', go, { once: true });
  });
  ready();
  addEventListener('resize', () => { if (introAt || RM) size(); });
  new MutationObserver(() => { drawText(); colours(); if (RM) render(); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-light', 'data-dark', 'data-highcontrast'] });
  window.__szLens = { pos, get mag() { return mag; } };
})();
