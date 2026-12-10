/* Glass SubZero mark for Hero 4 (the same glass as Hero 10, shaped as our mark).
   It replaces the 3D mark inside #h4Logo: act 1 shows it with the SUBZERO wordmark, act 2 only the mark.
   The mark's distance field becomes a rounded glass surface that bends a soft backdrop (drifting bands)
   along its edge and splits colour there. Raw WebGL; if WebGL is missing the 3D mark stays. */
(function () {
  const logo = document.getElementById('h4Logo');
  const wrap = logo && logo.querySelector('.mark-wrap');
  const ready = () => document.documentElement.classList.remove('h4-gp');
  if (!wrap || !window.SZ || !SZ.MARK) { ready(); return; }
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const cv = document.createElement('canvas');
  const gl = cv.getContext('webgl', { premultipliedAlpha: true, antialias: false, alpha: true });
  if (!gl) { ready(); return; }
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
uniform vec2 uTilt;
uniform float uTime;
vec4 scene(vec2 p){ vec2 u = vec2(.5) + (p - uRes * .5 - uOff) / uRes * .58; return texture2D(uText, u); }
vec3 pal(float t){ return vec3(.62,.32,.52) + vec3(.42,.34,.42) * cos(6.2832 * (vec3(1.,1.,1.) * t + vec3(.0,.33,.67))); }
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
  vec2 c = uLens, q = c + (p - c) / uMag + uTilt * uSize * .04, off = n.xy * 46. * uSize / 340.;
  vec3 acc = vec3(0.);
  float fr = 1.6 * uDpr;
  for (int i = 0; i < 5; i++) {
    float an = float(i) * 1.2566 + .4;
    vec2 j = i == 0 ? vec2(0.) : vec2(cos(an), sin(an)) * fr;
    acc += vec3(scene(q + off * .6 + j).r, scene(q + off + j).g, scene(q + off * 1.55 + j).b);
  }
  vec3 col = acc / 5.;
  float ang = atan(inward.y, inward.x) / 6.2832;
  vec3 L = normalize(vec3(-.55 + uTilt.x * .5, -.65 + uTilt.y * .5, .55));
  float spec = pow(max(dot(n, normalize(L + vec3(0., 0., 1.))), 0.), 40.) * .9;
  float rimk = pow(1. - n.z, 1.4);
  vec3 prism = pal(ang + uTime * .04 + .02);
  col = mix(col, prism, rimk * .8);
  col += prism * (1. - smoothstep(0., 7. * uDpr, d)) * .35;
  col = mix(col, vec3(1., .86, .93), (1. - smoothstep(0., 1.8 * uDpr, d)) * .75);
  col = mix(col, vec3(1.), smoothstep(2.4 * uDpr, 3.4 * uDpr, d) * (1. - smoothstep(3.4 * uDpr, 5.5 * uDpr, d)) * .35);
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
  const U = {}; ['uBg', 'uText', 'uSdf', 'uRes', 'uOff', 'uLens', 'uSize', 'uMag', 'uDpr', 'uOn', 'uTint', 'uRim', 'uShadow', 'uTilt', 'uTime'].forEach(k => U[k] = gl.getUniformLocation(prog, k));
  function tex(unit) { const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; }
  const tBack = tex(0), tSdf = tex(1);
  gl.activeTexture(gl.TEXTURE1); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, N, N, 0, gl.RGBA, gl.UNSIGNED_BYTE, sdfTexture());
  gl.uniform1i(U.uText, 0); gl.uniform1i(U.uSdf, 1);
  gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);

  const css = v => getComputedStyle(document.documentElement).getPropertyValue(v).trim();
  const rgb = v => { const c = document.createElement('canvas').getContext('2d'); c.fillStyle = v; const h = c.fillStyle; if (h[0] === '#') { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; } const m = h.match(/[\d.]+/g); return m.slice(0, 3).map(x => x / 255); };

  /* the backdrop the glass bends, one palette per theme: pearl-pink and airy (light), ink with champagne,
     rose-gold and violet light (dark), black with mint and aqua (high contrast, echoing its green accent) */
  const bc = document.createElement('canvas'), bx = bc.getContext('2d');
  let S = 0, DPR = 1;
  const PALS = {
    light: { bg: '#FFF1F6', blobs: [['#FF9AC4', 1], ['#FF4F9A', .6], ['#C9B6FF', 1], ['#8FD0FF', 1], ['#FFC7A1', 1], ['#FF9ACB', 1], ['#B8F0E0', .9], ['#FFD6E8', 1], ['#E6A8FF', .8]], grid: '#FF7FB0', gridA: .22, t0: '#FF5FA2', t1: '#FFFFFF', t2: '#9F86FF', textA: .75 },
    dark: { bg: '#0A0912', blobs: [['#5B2A86', 1], ['#E0527F', .9], ['#F2C98B', .8], ['#3D5AFE', .85], ['#B565E8', .85], ['#FF8FB1', .75], ['#7FD6FF', .7], ['#C79A5B', .8], ['#8E4BFF', .8]], grid: '#E8D5FF', gridA: .1, t0: '#F6DDB0', t1: '#FFB3CE', t2: '#BFA8FF', textA: .8 },
    hc: { bg: '#020605', blobs: [['#68EBB2', .9], ['#19C8C0', .9], ['#FFFFFF', .55], ['#2D7BFF', .8], ['#B6FF6B', .7], ['#7CF2D8', .85], ['#C6FFE9', .6], ['#00A67E', 1], ['#8CFFD0', .7]], grid: '#68EBB2', gridA: .14, t0: '#FFFFFF', t1: '#68EBB2', t2: '#B6FFE3', textA: .85 }
  };
  const mode = () => { const h = document.documentElement; return h.hasAttribute('data-highcontrast') ? 'hc' : h.hasAttribute('data-dark') ? 'dark' : 'light'; };
  function drawBack() {
    const P = PALS[mode()], w = bc.width; bx.setTransform(1, 0, 0, 1, 0, 0); bx.globalAlpha = 1; bx.globalCompositeOperation = 'source-over';
    bx.fillStyle = P.bg; bx.fillRect(0, 0, w, w);
    const pos = [[.5, .5, .5], [.3, .3, .3], [.72, .68, .3], [.68, .3, .28], [.3, .7, .28], [.5, .24, .16], [.5, .8, .18], [.2, .5, .16], [.84, .5, .16]];
    P.blobs.forEach((c, i) => { const q = pos[i], g = bx.createRadialGradient(q[0] * w, q[1] * w, 0, q[0] * w, q[1] * w, q[2] * w); g.addColorStop(0, c[0]); g.addColorStop(1, 'rgba(0,0,0,0)'); bx.globalAlpha = c[1]; bx.fillStyle = g; bx.fillRect(0, 0, w, w); });
    bx.save(); bx.translate(w / 2, w / 2); bx.rotate(-.42);
    bx.globalAlpha = P.gridA; bx.strokeStyle = P.grid; bx.lineWidth = Math.max(1, w / 420);
    for (let i = -14; i <= 14; i++) { bx.beginPath(); bx.moveTo(-w, i * w / 14); bx.lineTo(w, i * w / 14); bx.stroke(); bx.beginPath(); bx.moveTo(i * w / 14, -w); bx.lineTo(i * w / 14, w); bx.stroke(); }
    bx.font = '800 ' + Math.round(w * .2) + 'px Inter, system-ui, sans-serif'; bx.textAlign = 'center'; bx.textBaseline = 'middle';
    const tg = bx.createLinearGradient(-w / 2, 0, w / 2, 0); tg.addColorStop(0, P.t0); tg.addColorStop(.5, P.t1); tg.addColorStop(1, P.t2);
    for (let r = -2; r <= 2; r++) { bx.globalAlpha = r === 0 ? P.textA : P.textA * .5; bx.fillStyle = tg; bx.fillText('SUBZERO', (r % 2) * w * .12, r * w * .2); }
    bx.restore();
    gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, tBack);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, bc);
  }  function colours() {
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

  let tx = 0, ty = 0, px = 0, py = 0;
  addEventListener('pointermove', e => { px = e.clientX / innerWidth * 2 - 1; py = e.clientY / innerHeight * 2 - 1; }, { passive: true });
  let on = 0, introAt = 0, t0 = performance.now(), done = false;
  function render(now) {
    const t = (now - t0) / 1000, side = cv.width;
    /* the backdrop drifts slowly, so the glass shimmers; the mark itself stays face-on */
    tx += (px - tx) * .06; ty += (py - ty) * .06;
    gl.uniform2f(U.uOff, Math.sin(t * .5) * side * .08 - tx * side * .03, Math.cos(t * .37) * side * .07 - ty * side * .03);
    gl.uniform2f(U.uTilt, tx, ty); gl.uniform1f(U.uTime, t);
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
  ready();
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
