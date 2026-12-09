/* Hero 09: a clear glass sphere with the SubZero logo etched inside, over the hero headline (after theobservatory.art).
   Solid-glass behaviour: the headline is magnified through the middle, bent and squeezed towards the rim with faint
   colour fringes, and the surface reflects a simple studio (softbox, strip light, darker floor), most at the edge,
   with the dark ring a glass ball shows inside its rim. The mark is frosted into the glass and turns as it rolls.
   Interaction: drifts, follows the cursor with a soft spring and rolls, magnifies more on hover and press,
   draggable on touch. Raw WebGL. Off if WebGL is missing. */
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
uniform vec2 uRes, uOff, uLens;      /* canvas size, headline offset, sphere centre (device px, y down) */
uniform float uSize, uMag, uDpr, uOn, uShadow, uDark;
uniform vec3 uTint, uRim, uBg, uMark;
uniform mat3 uRot;
const float PAD = ${PAD.toFixed(1)}, N = ${N.toFixed(1)};
vec4 scene(vec2 p){ return texture2D(uText, (p - uOff) / uRes); }
vec3 page(vec2 p){ vec4 s = scene(p); return s.rgb + uBg * (1. - s.a); }
float markD(vec2 uv){
  vec2 t = uv * ((N - 2. * PAD) / N) + .5;
  if (t.x < 0. || t.y < 0. || t.x > 1. || t.y > 1.) return -.5;
  return texture2D(uSdf, t).r - .5;
}
/* the studio the glass reflects: a big softbox up-left, a strip light right, a darker floor below a soft horizon */
vec3 env(vec3 r){
  vec3 sky = mix(vec3(.96), vec3(.17), uDark), flo = mix(vec3(.5), vec3(.02), uDark);
  vec3 c = mix(sky, flo, smoothstep(-.1, .5, r.y));
  c *= 1. - .3 * exp(-pow((r.y - .12) * 8., 2.));
  float box = smoothstep(.3, .2, abs(r.x + .42)) * smoothstep(.22, .12, abs(r.y + .52)) * step(0., r.z);
  float strip = smoothstep(.09, .03, abs(r.x - .64)) * smoothstep(.55, .2, abs(r.y + .02)) * step(0., r.z);
  return mix(mix(c, vec3(1.), box * .95), vec3(1.), strip * .55);
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec4 base = scene(p);
  float R = uSize * .5;
  vec2 ds = (p - uLens - vec2(.1, .62) * R) / vec2(R * .9, R * .34);
  float sh = (1. - smoothstep(.2, 1., length(ds))) * uShadow * uOn * .3;
  base = vec4(base.rgb * (1. - sh * .6), base.a) + vec4(0., 0., 0., sh * .1) * (1. - base.a);
  vec2 d2 = (p - uLens) / R;
  float r = length(d2), px = 1.5 * uDpr / R;
  if (r > 1. + px || uOn <= 0.) { gl_FragColor = base; return; }
  float rr = min(r, .9995);
  vec3 n = vec3(d2, sqrt(1. - rr * rr));
  /* clear glass: the middle magnifies, the view bends and squeezes towards the rim, with fine colour fringes */
  vec2 q = uLens + (p - uLens) / uMag;
  vec2 off = d2 * R * .55 * pow(rr, 2.);
  vec3 col = vec3(page(q + off * .9).r, page(q + off).g, page(q + off * 1.11).b) * .985;
  /* the SubZero mark etched inside: frosted glass in the shape of the logo, faintly pink, light on its edges */
  vec3 P = uRot * n;
  float md = P.z > 0. ? markD(P.xy / 1.3) : -.5;
  float mk = smoothstep(-.005, .005, md) * smoothstep(.05, .35, P.z);
  if (mk > 0.) {
    vec3 fr = vec3(0.);
    for (int i = 0; i < 8; i++) { float an = float(i) * .7854; fr += page(q + off + vec2(cos(an), sin(an)) * 7. * uDpr); }
    fr /= 8.;
    fr = mix(fr, mix(vec3(1.), vec3(.55), uDark), .45);
    fr = mix(fr, uMark, .26);
    col = mix(col, fr, mk * .9);
  }
  float edge = (smoothstep(-.016, 0., md) - smoothstep(0., .016, md)) * smoothstep(.05, .35, P.z);
  col = mix(col, vec3(1.), edge * .5);
  /* reflection of the studio, strongest at grazing angles (Fresnel), and the dark ring inside the rim */
  float F = .04 + .96 * pow(1. - n.z, 4.);
  col = mix(col, env(reflect(vec3(0., 0., -1.), n)), F);
  float ring = smoothstep(.84, .95, rr) * (1. - smoothstep(.975, 1., rr));
  col = mix(col, mix(vec3(.16), vec3(0.), uDark), ring * .4);
  col += pow(max(dot(n, normalize(normalize(vec3(-.5, -.62, .6)) + vec3(0., 0., 1.))), 0.), 260.) * 1.2;
  float a = (1. - smoothstep(1. - px, 1. + px, r)) * uOn;
  gl_FragColor = mix(base, vec4(clamp(col, 0., 1.), 1.), a);
}`;
  function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  let prog;
  try { prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); } catch (err) { console.warn('lens off:', err); cv.remove(); return; }
  gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aLoc = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(aLoc); gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['uBg', 'uText', 'uSdf', 'uRes', 'uOff', 'uLens', 'uSize', 'uMag', 'uDpr', 'uOn', 'uTint', 'uRim', 'uMark', 'uRot', 'uShadow', 'uDark'].forEach(k => U[k] = gl.getUniformLocation(prog, k));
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
    gl.uniform3fv(U.uMark, rgb(css('--ds-colour-actionSecondary')));
    gl.uniform3fv(U.uRim, rgb(css('--ds-colour-typoTertiary')));
    const dark = document.documentElement.hasAttribute('data-dark') || document.documentElement.hasAttribute('data-highcontrast');
    gl.uniform1f(U.uShadow, dark ? 0 : 1);
    gl.uniform1f(U.uDark, dark ? 1 : 0);
  }
  function size() {
    DPR = Math.min(window.devicePixelRatio || 1, 2);
    W = hero.clientWidth; Hh = hero.clientHeight;
    cv.width = tc.width = Math.round(W * DPR); cv.height = tc.height = Math.round(Hh * DPR);
    gl.viewport(0, 0, cv.width, cv.height);
    gl.uniform2f(U.uRes, cv.width, cv.height); gl.uniform1f(U.uDpr, DPR);
    const sky = hero.querySelector('.ebh-sky');
    drawText(); layoutRest(); colours(); dirty = true;
  }

  /* ---------- motion ---------- */
  let rot = { x: 0, y: 0 }, rest = { x: 0, y: 0 }, pos = { x: 0, y: 0 }, vel = { x: 0, y: 0 }, target = null, sizeK = 1, mag = 1.22, magT = 1.22, on = 0;
  let LS = 300, dirty = true, t0 = performance.now(), last = t0, hover = false, pressed = false, dragging = false, introAt = 0;
  function layoutRest() {
    const hr = hero.getBoundingClientRect(), r = h1.getBoundingClientRect();
    LS = Math.max(170, Math.min(r.height * 1.32, Hh * .46, W * .34));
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
    /* rolling: the sphere turns in the direction it moves, then settles facing front with a slight sway */
    const ry = Math.max(-1, Math.min(1, vel.x * .0022)) + Math.sin(t * .6) * .12;
    const rx = Math.max(-.8, Math.min(.8, -vel.y * .0022)) + Math.sin(t * .45) * .09;
    rot.x += (rx - rot.x) * (1 - Math.pow(.015, dt)); rot.y += (ry - rot.y) * (1 - Math.pow(.015, dt));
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
    /* object-from-view rotation for the mark: transpose of Ry(ry) * Rx(rx), sent column by column */
    const cx = Math.cos(rot.x), sx = Math.sin(rot.x), cy = Math.cos(rot.y), sy = Math.sin(rot.y);
    const m = [cy, sy * sx, -sy * cx, 0, cx, sx, sy, -cy * sx, cy * cx]; /* rows of R; as columns this is R transposed */
    gl.uniformMatrix3fv(U.uRot, false, new Float32Array(m));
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
