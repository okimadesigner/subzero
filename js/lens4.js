/* Glass SubZero mark for Hero 4 (the same glass as Hero 10, shaped as our mark).
   It replaces the 3D mark inside #h4Logo: act 1 shows it with the SUBZERO wordmark, act 2 only the mark.
   The mark's distance field becomes a rounded glass surface that bends a soft backdrop (drifting bands)
   along its edge and splits colour there. Raw WebGL; if WebGL is missing the 3D mark stays. */
(function () {
  const logo = document.getElementById('h4Logo');
  const wrap = logo && logo.querySelector('.mark-wrap');
  if (!wrap || !window.SZ || !SZ.MARK) return;
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const cv = document.createElement('canvas');
  const gl = cv.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true });
  if (!gl) return;
  cv.className = 'mk-glass';
  cv.setAttribute('aria-hidden', 'true');

  const N = 512, PAD = 56, RANGE = 64, EXT = 1.4;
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
    const v = new Int32Array(N), z = new Float64Array(N + 1), d = new Float64Array(N);
    function pass(get, set) {
      let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
      for (let q = 1; q < N; q++) {
        let s;
        for (;;) { const p = v[k]; s = ((get(q) + q * q) - (get(p) + p * p)) / (2 * q - 2 * p); if (s <= z[k] && k > 0) k--; else break; }
        k++; v[k] = q; z[k] = s; z[k + 1] = INF;
      }
      k = 0;
      for (let q = 0; q < N; q++) { while (z[k + 1] < q) k++; const p = v[k]; d[q] = (q - p) * (q - p) + get(p); }
      for (let q = 0; q < N; q++) set(q, d[q]);
    }
    for (let x = 0; x < N; x++) pass(y => f[y * N + x], (y, val) => { f[y * N + x] = val; });
    for (let y = 0; y < N; y++) pass(x => f[y * N + x], (x, val) => { f[y * N + x] = val; });
    return f;
  }

  const VS = 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}';
  const FS = `precision highp float;
uniform sampler2D uText, uSdf;
uniform vec2 uRes, uOff, uLens;
uniform float uSize, uMag, uDpr, uOn, uShadow;
uniform vec3 uTint, uRim, uBg;
const float PAD = ${PAD.toFixed(1)}, N = ${N.toFixed(1)}, RANGE = ${RANGE.toFixed(1)};
vec4 scene(vec2 p){ return texture2D(uText, (p - uOff) / uRes); }
float sd(vec2 p){
  vec2 uv = (p - uLens) / uSize * ((N - 2. * PAD) / N) + .5;
  if (uv.x < 0. || uv.y < 0. || uv.x > 1. || uv.y > 1.) return -RANGE * uSize / (N - 2. * PAD);
  return (texture2D(uSdf, uv).r - .5) * 2. * RANGE * uSize / (N - 2. * PAD);
}
void main(){
  vec2 p = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
  vec4 base = vec4(0.);
  float d = sd(p);
  float ds = sd(p - vec2(10., 22.) * uSize / 340.);
  float sh = smoothstep(-26. * uDpr, 8. * uDpr, ds) * uShadow * uOn;
  base = vec4(0., 0., 0., sh * .14);
  if (d <= -1.5 * uDpr || uOn <= 0.) { gl_FragColor = vec4(base.rgb, base.a); return; }
  float bev = min(uSize * .05, 18. * uDpr), e = 1.5 * uDpr;
  vec2 gr = vec2(sd(p + vec2(e, 0.)) - sd(p - vec2(e, 0.)), sd(p + vec2(0., e)) - sd(p - vec2(0., e)));
  vec2 inward = length(gr) > 1e-4 ? normalize(gr) : vec2(0.);
  float t = clamp(d / bev, 0., 1.);
  float slope = clamp((1. - t) / sqrt(max(1. - (1. - t) * (1. - t), 1e-3)), 0., 5.);
  vec3 n = normalize(vec3(-inward * slope, 1.));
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
  vec3 L = normalize(vec3(-.55, -.65, .55));
  float spec = pow(max(dot(n, normalize(L + vec3(0., 0., 1.))), 0.), 60.) * .8;
  float rim = (1. - n.z) * .55;
  col = mix(col, uTint, .34);
  col = mix(col, uRim, rim * .4);
  col = mix(col, uRim, (1. - smoothstep(.0, 2.4 * uDpr, d)) * .8);
  col = mix(col, vec3(1.), smoothstep(2.4 * uDpr, 3.6 * uDpr, d) * (1. - smoothstep(3.6 * uDpr, 6. * uDpr, d)) * .55);
  col += vec3(spec);
  float a = smoothstep(-1.5 * uDpr, 1.5 * uDpr, d) * uOn;
  gl_FragColor = mix(vec4(base.rgb, base.a), vec4(clamp(col, 0., 1.), 1.), a);
}`;
  function sh(type, src) { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s)); return s; }
  let prog;
  try { prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog); } catch (err) { console.warn('glass mark off:', err); return; }
  gl.useProgram(prog);
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const aLoc = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(aLoc); gl.vertexAttribPointer(aLoc, 2, gl.FLOAT, false, 0, 0);
  const U = {}; ['uBg', 'uText', 'uSdf', 'uRes', 'uOff', 'uLens', 'uSize', 'uMag', 'uDpr', 'uOn', 'uTint', 'uRim', 'uShadow'].forEach(k => U[k] = gl.getUniformLocation(prog, k));
  function tex(unit) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
  const tBack = tex(0), tSdf = tex(1);
  gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, sdfTexture());
  gl.uniform1i(U.uText, 0); gl.uniform1i(U.uSdf, 1);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const rgb = v => { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = v; const h = c.fillStyle; if (h[0] === '#') { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; } const m = h.match(/[\d.]+/g); return m.slice(0, 3).map(x => x / 255); };

  /* the backdrop the glass bends: a few soft diagonal bands in the ink and brand colours */
  const bc = document.createElement('canvas'), bx = bc.getContext('2d');
  let S = 0, DPR = 1;
  function drawBack() {
    bx.setTransform(1, 0, 0, 1, 0, 0); bx.clearRect(0, 0, bc.width, bc.height);
    const ink = css('--ds-colour-typoPrimary'), brand = css('--ds-colour-actionPrimary');
    bx.save(); bx.translate(bc.width / 2, bc.height / 2); bx.rotate(-.5);
    const w = bc.width, bands = [[-.34, .09, ink, .16], [-.12, .05, brand, .3], [.08, .12, ink, .12], [.3, .05, brand, .28]];
    bands.forEach(b => { bx.globalAlpha = b[3]; bx.fillStyle = b[2]; bx.fillRect(-w, b[0] * w, w * 2, b[1] * w); });
    bx.restore();
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tBack);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bc);
  }
  function colours() {
    gl.uniform3fv(U.uBg, rgb(css('--ds-colour-surfacePrimary')));
    gl.uniform3fv(U.uTint, rgb(css('--ds-colour-actionSecondary')));
    gl.uniform3fv(U.uRim, rgb(css('--ds-colour-typoTertiary')));
    const dark = document.documentElement.hasAttribute('data-dark') || document.documentElement.hasAttribute('data-highcontrast');
    gl.uniform1f(U.uShadow, dark ? 0 : 1);
  }
  function size() {
    const s = wrap.offsetWidth; if (!s) return false;
    DPR = Math.min(2, (window.devicePixelRatio || 1) * 1.5);
    S = s;
    const side = Math.round(S * EXT * DPR);
    cv.style.width = cv.style.height = (S * EXT) + 'px';
    cv.width = bc.width = bc.height = cv.height = side;
    gl.viewport(0, 0, side, side);
    gl.uniform2f(U.uRes, side, side); gl.uniform1f(U.uDpr, DPR);
    gl.uniform2f(U.uLens, side / 2, side / 2); gl.uniform1f(U.uSize, S * DPR);
    gl.uniform1f(U.uMag, 1.18);
    drawBack(); colours();
    return true;
  }

  let on = 0, introAt = 0, t0 = performance.now(), done = false;
  function render(now) {
    const t = (now - t0) / 1000, side = cv.width;
    /* the backdrop drifts slowly, so the glass shimmers; the mark itself stays face-on */
    gl.uniform2f(U.uOff, Math.sin(t * .5) * side * .05, Math.cos(t * .37) * side * .04);
    gl.uniform1f(U.uOn, on);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  function frame(now) {
    if (introAt) { const k = Math.min(1, (now - introAt) / 1100); on = 1 - Math.pow(1 - k, 3); }
    if (logo.offsetParent !== null && (+getComputedStyle(logo).opacity > .01)) { if (S !== wrap.offsetWidth) size(); render(now); }
    requestAnimationFrame(frame);
  }
  wrap.appendChild(cv);
  document.documentElement.classList.add('h4-glass');
  const go = () => {
    if (!size()) { requestAnimationFrame(go); return; }
    if (RM) { on = 1; render(performance.now()); return; }
    introAt = performance.now(); requestAnimationFrame(frame);
  };
  const start = () => { if (!window.__szLoader || window.__szLoader.out || !window.__szLoader.active) go(); else document.addEventListener('sz:loader-out', go, { once: true }); };
  start();
  new MutationObserver(() => { drawBack(); colours(); if (RM) render(performance.now()); }).observe(document.documentElement, { attributes: true, attributeFilter: ['data-light', 'data-dark', 'data-highcontrast'] });
  addEventListener('resize', () => { size(); });
})();
