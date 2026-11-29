/* Subzero Hero 2 (?hero=2): "Change it once. It changes everywhere."
   Mounted by the loader in index.html in place of hero.js. Hero 1 files are untouched.
   M1: the static wall of the same screen, varied in state, scroll offset and theme. */
(function () {
  if (!document.documentElement.classList.contains('h2')) return;
  const H = document.documentElement, $ = (s, r) => (r || document).querySelector(s);
  const C = SZ.COPY, C2 = SZ.COPY2;
  const TW = 360, TH = 800, GAP = 40, STEP = TW + GAP, ROW = TH + GAP;
  const WALL_W = 5 * TW + 4 * GAP, WALL_H = 2 * TH + GAP;

  /* A brick wall of 9: five across the top, four across the bottom, offset by half a step.
     rot = which invoice leads the list, sy = scroll offset in screen px, theme = the tile's own theme. */
  const SPEC = [
    { c: 0,   r: 0, rot: 3, sy: 0,   theme: 'light',        t: '9:41' },
    { c: 1,   r: 0, rot: 1, sy: 56,  theme: 'light',        t: '10:02' },
    { c: 2,   r: 0, rot: 0, sy: 0,   theme: 'light',        t: '9:30' },
    { c: 3,   r: 0, rot: 2, sy: 112, theme: 'dark',         t: '9:57' },
    { c: 4,   r: 0, rot: 4, sy: 0,   theme: 'light',        t: '10:14' },
    { c: .5,  r: 1, rot: 4, sy: 56,  theme: 'light',        t: '9:48' },
    { c: 1.5, r: 1, rot: 1, sy: 0,   theme: 'highcontrast', t: '9:35' },
    { c: 2.5, r: 1, rot: 3, sy: 112, theme: 'light',        t: '10:06' },
    { c: 3.5, r: 1, rot: 2, sy: 56,  theme: 'dark',         t: '9:52' }
  ];
  const STRIP = /^data-(slot|xk|i|comp|variant|token|type|state|kind|xr|nav)$/;
  const THEMES = SZ.THEMES.map(t => t.id);
  const el = (tag, cls) => { const n = document.createElement(tag); if (cls) n.className = cls; return n; };

  /* one tile = a clean clone of the real screen. SZ.renderScreen is called with a rotated copy of the data. */
  function tile(spec) {
    const t = el('div', 'h2-tile'), scr = el('div', 'screen h2-scr'), app = el('div', 'app'), sys = el('div', 'sys');
    const inv = SZ.INVOICES, tops = SZ.CARD_TOPS.slice();
    SZ.INVOICES = inv.map((_, i) => inv[(i + spec.rot) % inv.length]);
    SZ.renderScreen(app);
    SZ.INVOICES = inv; SZ.CARD_TOPS.splice(0, SZ.CARD_TOPS.length, ...tops);
    SZ.renderSystem(sys);
    $('.sys__status', sys).classList.remove('pre');
    $('.sys__time', sys).textContent = spec.t;
    const list = $('.app-list', app), sc = el('div', 'h2-scroll');
    while (list.firstChild) sc.appendChild(list.firstChild);
    list.appendChild(sc); sc.style.transform = `translateY(${-spec.sy}px)`;
    scr.append(app, sys); t.appendChild(scr);
    t.querySelectorAll('*').forEach(n => [...n.attributes].forEach(a => { if (STRIP.test(a.name)) n.removeAttribute(a.name); }));
    t.style.left = spec.c * STEP + 'px'; t.style.top = spec.r * ROW + 'px';
    t.setAttribute('data-' + spec.theme, '');
    return t;
  }

  /* ---------- markup ---------- */
  const sec = el('section', 'hero2');
  sec.id = 'hero2'; sec.setAttribute('aria-labelledby', 'h2Title');
  sec.innerHTML = `<div class="h2-stage" id="h2Stage">
    <div class="h2-world" aria-hidden="true"><div class="h2-wall" id="h2Wall" role="img" aria-label="${C2.wallLabel}"></div></div>
    <div class="h2-veil" aria-hidden="true"></div>
    <div class="h2-final">
      <div class="h2-copy">
        <div class="eyebrow">${C.eyebrow.join(' <i>·</i> ')}</div>
        <h1 id="h2Title">${C2.headline.map(l => `<span>${l}</span>`).join('')}</h1>
        <p class="h2-sub">${C2.sub}</p>
        <div class="ctas">
          <a class="btn pri" href="${SZ.LINKS.getStarted}"><span>${C.ctaPrimary}</span>${SZ.icon('arrow-right-line')}</a>
          <a class="btn sec" href="${SZ.LINKS.components}">${C.ctaSecondary}</a>
        </div>
      </div>
    </div>
    <button class="h2-switch" id="h2Switch" type="button"><span class="h2-switch__dot" aria-hidden="true"></span><span>${C2.switchLabel}</span></button>
  </div>`;
  $('#hero').before(sec);

  const wall = $('#h2Wall'), stage = $('#h2Stage'), btn = $('#h2Switch');
  const tiles = SPEC.map(s => { const t = tile(s); t.__spec = s; return t; });

  /* depth of field: three shared layers (near, mid, far) ranked by distance from the wall centre, never per-element blur */
  const cx = WALL_W / 2, cy = WALL_H / 2;
  const dist = t => Math.hypot(t.__spec.c * STEP + TW / 2 - cx, t.__spec.r * ROW + TH / 2 - cy);
  const ranked = [...tiles].sort((a, b) => dist(a) - dist(b));
  const layers = { near: el('div', 'h2-dof h2-dof--near'), mid: el('div', 'h2-dof h2-dof--mid'), far: el('div', 'h2-dof h2-dof--far') };
  ranked.forEach((t, i) => { t.__d = dist(t); layers[i < 4 ? 'near' : i < 7 ? 'mid' : 'far'].appendChild(t); });
  wall.append(layers.far, layers.mid, layers.near);

  /* ---------- one measurement: the wall scale ---------- */
  function fit() {
    const nav = parseFloat(getComputedStyle(H).getPropertyValue('--nav-h')) || 64;
    const h = stage.clientHeight - nav, w = stage.clientWidth;
    const s = Math.max(.2, Math.min(h * .9 / WALL_H, w * 1.1 / WALL_W));
    stage.style.setProperty('--h2s', s.toFixed(4));
    stage.style.setProperty('--h2nav', nav + 'px');
  }
  fit();
  let raf = 0;
  addEventListener('resize', () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fit);

  /* ---------- theme control (plain switch; the animated ripple arrives in M3) ---------- */
  let wallTheme = null;
  btn.addEventListener('click', () => {
    wallTheme = THEMES[(THEMES.indexOf(wallTheme || 'light') + 1) % THEMES.length];
    tiles.forEach(t => { THEMES.forEach(x => t.removeAttribute('data-' + x)); t.setAttribute('data-' + wallTheme, ''); });
    const name = SZ.THEMES.find(x => x.id === wallTheme).label;
    btn.setAttribute('aria-label', `${C2.switchLabel}. Current: ${name}.`);
  });

  H.classList.remove('js-pending', 'hero-static');
  SZ.hero2 = { tiles, wall, stage, fit };
})();
