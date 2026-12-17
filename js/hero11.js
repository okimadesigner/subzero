/* Subzero Hero 11 (?hero=11): a copy of js/hero2.js with a new first screen. The phone is not in the hero:
   it appears with the theme section, then travels to the Android column as in Hero 2. The ticker sits between. */
(function () {
  if (!document.documentElement.classList.contains('h11')) return;
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  const H = document.documentElement;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const RMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const CAPTURE = /[?&]capture\b/.test(location.search);
  const STRIP_ATTR = /^data-(slot|xk|i|comp|variant|token|type|state|kind|xr|nav)$/;

  const heroEl = $('#hero2');

  /* ---------- 0. The new first screen ---------- */
  const T = window.H11;
  const line = (L, i) => `<span class="h11-line h11-enter${i ? ' is-muted' : ''}" aria-hidden="true" style="--enter-delay:${100 + i * 60}ms"><span class="hs__before">${L.before}</span> <button class="tk" type="button" tabindex="-1" aria-hidden="true" data-line="${i}" style="--pop:${480 + i * 90}ms"><span class="tk__art">${L.words.map(([, art], k) => `<span class="tk__layer"${k ? '' : ' data-on'} style="--rot:${T.ART[art].rot}deg">${T.svg(art)}</span>`).join('')}</span><span class="tk__text">${L.words[0][0]}</span></button> <span class="hs__after">${L.after}</span></span>`;
  const btn = (kind, hash, href, label) => `<a class="MuiButtonBase-root MuiButton-root MuiButton-${kind} MuiButton-${kind}Primary MuiButton-sizeLarge MuiButton-${kind}SizeLarge MuiButton-colorPrimary MuiButton-disableElevation ${hash}-MuiButtonBase-root-MuiButton-root" href="${href}">${label}</a>`;
  const ARROW = '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M16.172 11 10.808 5.636l1.414-1.414L20 12l-7.778 7.778-1.414-1.414L16.172 13H4v-2z"/></svg>';
  $('#h2Hero').innerHTML = `<div class="h11-in">
    <a class="h11-pill h11-enter" href="#/releases" style="--enter-delay:40ms"><span class="h11-pill__tag">2.0</span><span>What's new in Subzero</span>${ARROW}</a>
    <h1 class="h11-title" id="h2Title"><span class="h11-sr">Build it once. Bank on it everywhere. Build tokens, components, themes, typography and content design once. Bank on accessibility, colour, scalability, AI readiness and one system everywhere.</span>${T.LINES.map(line).join('')}</h1>
    <p class="h11-lede h11-enter" style="--enter-delay:220ms">Tokens, components and content rules for every Axis Bank product, on web, Android and iOS.</p>
    <div class="h11-ctas h11-enter" style="--enter-delay:320ms">${btn('contained', 'css-7tm8ku', '#/start', 'Get started')}${btn('outlined', 'css-112agts', '#/components', 'Explore components')}</div>
    <div class="h11-spec" aria-hidden="true"></div>
  </div>`;
  /* The ticker closes the first screen, between the hero and the theme section; --h11-mq is its height so hero + ticker equal one viewport. */
  const ticker = $('#mqSec');
  if (ticker) $('#h2Themes').before(ticker);
  const sizeTicker = () => { if (ticker) H.style.setProperty('--h11-mq', ticker.offsetHeight + 'px'); };
  sizeTicker();
  addEventListener('resize', sizeTicker);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(sizeTicker);
  /* The ticker is built by sections.js after this script runs, so its first measured height can be wrong on a cold load: follow it. */
  if (ticker && window.ResizeObserver) new ResizeObserver(sizeTicker).observe(ticker);

  /* ---------- Spec layer: on wide screens the hero annotates itself like a Figma redline.
     Each label is read from the live page (computed styles, token values), so it cannot drift from what is drawn.
     Repaints on resize and on a theme change. ---------- */
  const SPEC_ON = false;
  const spec = $('.h11-spec', heroEl);
  const inner = $('.h11-in', heroEl);
  const SPACING = ['glacial', 'frostbite', 'bitterCold', 'cool', 'mild', 'pleasant', 'warm', 'tepid', 'tropical', 'hot', 'blazing'];
  const hex = c => { const m = c.match(/\d+(\.\d+)?/g); return m ? '#' + m.slice(0, 3).map(n => Math.round(+n).toString(16).padStart(2, '0')).join('').toUpperCase() : c; };
  const tokenFor = px => { const cs = getComputedStyle(H); return SPACING.find(n => Math.abs(parseFloat(cs.getPropertyValue(`--ds-spacing-${n}`)) - px) < 0.5); };
  function paintSpec() {
    if (!spec) return;
    /* Redline annotations are switched off: they crowded the hero. Set to true to bring them back. */
    if (!SPEC_ON) { spec.innerHTML = ''; return; }
    if (innerWidth < 1180) { spec.innerHTML = ''; return; }
    const box = inner.getBoundingClientRect();
    const rel = el => { const r = el.getBoundingClientRect(); return { l: r.left - box.left, t: r.top - box.top, r: r.right - box.left, b: r.bottom - box.top, w: r.width, h: r.height }; };
    const title = $('.h11-title', heroEl), lede = $('.h11-lede', heroEl), cta = $('.h11-ctas a', heroEl);
    const words = $$('.h11-line', heroEl).map(l => [$('.hs__before', l), $('.hs__after', l)].map(rel));
    const T = rel(title), Ld = rel(lede), C = rel(cta);
    const tcs = getComputedStyle(title), fs = Math.round(parseFloat(tcs.fontSize));
    const scorched = Math.round(parseFloat(getComputedStyle(H).getPropertyValue('--ds-typo-fontSizeScorched')) * 16);
    const size = fs >= scorched ? `fontSizeScorched · ${fs}px` : `${fs}px · fluid to fontSizeScorched`;
    const gap = Math.round(parseFloat(getComputedStyle(lede).marginTop)), gapTok = tokenFor(gap);
    const bg = hex(getComputedStyle(cta).backgroundColor);
    const left = Math.min(...words.map(w => w[0].l)), right = Math.max(...words.map(w => w[1].r));
    /* The left label needs ~250px beside the headline; with the larger type, narrower screens have none. */
    if (box.left + left < 260) { spec.innerHTML = ''; return; }
    const out = [];
    /* Baseline rules under each headline line, drawn edge to edge of the text. */
    words.forEach((w, i) => { const base = Math.round(w[0].t + w[0].h * 0.8); out.push(`<i class="h11-rule" style="left:${left - 24}px;width:${right - left + 48}px;top:${base}px;--d:${i * 90}ms"></i>`); });
    /* Left: the headline's type. */
    const lx = left - 64;
    out.push(`<span class="h11-brk" style="left:${lx}px;top:${T.t + 6}px;height:${T.h - 12}px;--d:180ms"></span>`);
    out.push(`<span class="h11-lab h11-lab--l" style="left:${lx - 14}px;top:${T.t + T.h / 2}px;--d:240ms"><b>Lato Black · 900</b>${size}</span>`);
    /* Right: the space between the headline and the lede, named by its token. */
    if (gapTok) {
      const rx = Ld.r + 20;
      out.push(`<span class="h11-brk h11-brk--gap" style="left:${rx}px;top:${Ld.t - gap}px;height:${gap}px;--d:300ms"></span>`);
      out.push(`<span class="h11-lab" style="left:${rx + 14}px;top:${Ld.t - gap / 2}px;--d:360ms"><b>spacing · ${gapTok}</b>${gap}px</span>`);
    }
    /* Leader from the primary button to its colour token. */
    const cx = C.l - 24;
    out.push(`<span class="h11-lead" style="left:${cx - 72}px;top:${C.t + C.h / 2}px;width:72px;--d:420ms"></span>`);
    out.push(`<span class="h11-lab h11-lab--l" style="left:${cx - 84}px;top:${C.t + C.h / 2}px;--d:480ms"><b>DsButton · contained</b><span><span class="h11-sw" style="background:${bg}"></span>actionPrimary ${bg}</span></span>`);
    spec.innerHTML = out.join('');
  }
  let specRaf = 0;
  const repaint = () => { cancelAnimationFrame(specRaf); specRaf = requestAnimationFrame(paintSpec); };
  /* Draw once the slots have opened and the fonts are in, so every measurement is final. */
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => setTimeout(() => { paintSpec(); heroEl.classList.add('h11-spec-in'); }, RMQ.matches ? 0 : 1000));
  addEventListener('resize', repaint);
  new MutationObserver(repaint).observe(H, { attributes: true, attributeFilter: ['data-light', 'data-dark', 'data-highcontrast'] });

  /* ---------- Tokens: the word and sticker in each pill change in turn ---------- */
  const tokens = $$('.tk', heroEl).map((el, i) => ({
    el, words: T.LINES[i].words, idx: 0, layers: $$('.tk__layer', el), text: $('.tk__text', el), morph: null
  }));
  const measure = document.createElement('span');
  measure.className = 'tk__measure';
  measure.setAttribute('aria-hidden', 'true');
  $('.h11-title', heroEl).appendChild(measure);
  const widthOf = (tk, word) => {
    measure.textContent = word;
    const fs = parseFloat(getComputedStyle(tk.el).fontSize);
    return Math.ceil(measure.getBoundingClientRect().width + fs * 1.12 + fs * 0.32);
  };
  const fit = tk => tk.el.style.setProperty('--w', widthOf(tk, tk.words[tk.idx][0]) + 'px');
  const fitAll = () => {
    const prev = tokens.map(tk => tk.el.style.transition);
    tokens.forEach(tk => { tk.el.style.transition = 'none'; fit(tk); });
    void heroEl.offsetWidth;
    tokens.forEach((tk, i) => { tk.el.style.transition = prev[i]; });
    repaint();
  };
  const show = (tk, n) => {
    tk.idx = (n + tk.words.length) % tk.words.length;
    tk.layers.forEach((l, k) => l.toggleAttribute('data-on', k === tk.idx));
    const word = tk.words[tk.idx][0];
    if (tk.morph) tk.morph.update(word); else tk.text.textContent = word;
    fit(tk);
    setTimeout(repaint, 520);
  };
  fitAll();
  (document.fonts ? document.fonts.ready : Promise.resolve()).then(fitAll);
  addEventListener('resize', fitAll);
  /* Letters that stay (the "s" in tokens, components, themes) glide to their new place instead of fading. MIT-licensed, vendored in js/vendor. */
  import('./vendor/torph.mjs').then(({ TextMorph }) => {
    tokens.forEach(tk => { tk.morph = new TextMorph({ element: tk.text, duration: 420 }); tk.morph.update(tk.words[tk.idx][0]); });
  }).catch(() => { /* no morph: the word swaps in place */ });

  /* An idle loop: starts after the entrance, changes one pill every 3s (each pill every 6s), and gives up the moment the user touches one. */
  let turn = 0, loop = 0;
  const stopLoop = () => { clearTimeout(loop); loop = 0; turn = -1; };
  tokens.forEach(tk => {
    tk.el.addEventListener('click', () => { stopLoop(); show(tk, tk.idx + 1); });
    tk.el.addEventListener('pointerenter', stopLoop);
  });
  const tick = () => {
    if (turn < 0) return;
    if (!RMQ.matches && !document.hidden && scrollY <= heroBand.offsetHeight) {
      const tk = tokens[turn++ % tokens.length];
      show(tk, tk.idx + 1);
    }
    loop = setTimeout(tick, 3000);
  };
  loop = setTimeout(tick, 2500);
  const heroBand = $('#h2Hero');
  const themesBand = $('#h2Themes');
  const platBand = $('#h2Platforms');
  const platSticky = $('#h2PlatSticky');
  const devStage = $('#h2DevStage');
  const devWrap = $('#h2DevWrap');
  const screenEl = $('#h2Screen');
  const appEl = $('#h2App');
  const sysEl = $('#h2Sys');
  const heroAnchor = $('#h2HeroAnchor');
  const themeSlot = $('#h2ThemeSlot');
  const platAndroidSlot = $('#h2PlatAndroidSlot');
  const specimensEl = $('#h2Specimens');
  const mountCard = $('#h2MountCard');
  const mountChips = $('#h2MountChips');
  const caliperCard = $('#h2CaliperCard');
  const cardRadTag = $('#h2CardRadTag');
  const chipRadTag = $('#h2ChipRadTag');
  const radiusSeg = $('#h2RadiusSeg');
  const codePre = $('#h2CodePre');
  const themeSwitch = $('#h2ThemeSwitch');
  const platThemeSwitch = $('#h2PlatThemeSwitch');
  const themesPanel = $('#h2ThemesPanel');
  const tokenStrip = $('#h2TokenStrip');
  const webBrowser = $('#h2Browser');
  const webApp = $('#h2WebApp');
  const iosWrap = $('#h2IosWrap');
  const iosScreen = $('#h2IosScreen');
  const iosApp = $('#h2IosApp');
  const iosIcons = $('#h2IosIcons');
  const platHead = $('#h2PlatHead');
  const platWeb = $('#h2PlatWeb');
  const platIos = $('#h2PlatIos');

  /* ---------- 1. Reuse Concept 01 screen, system UI, and icons ---------- */
  SZ.renderScreen(appEl);
  SZ.renderSystem(sysEl);
  const sysStatus = $('.sys__status', sysEl);
  if (sysStatus) sysStatus.classList.remove('pre');
  $$('[data-ic]', heroEl).forEach(e => { e.innerHTML = SZ.icon(e.dataset.ic); });

  /* ---------- 2. Extract real component specimens from the rendered screen ---------- */
  function stripData(root) {
    [root, ...root.querySelectorAll('*')].forEach(n => {
      [...n.attributes].forEach(a => { if (STRIP_ATTR.test(a.name)) n.removeAttribute(a.name); });
    });
    return root;
  }

  let caliperRem = null;
  const srcCard = appEl.querySelector('[data-slot="card-0"]');
  if (srcCard && mountCard) {
    const cardClone = stripData(srcCard.cloneNode(true));
    const remEl = cardClone.querySelector('.rem');
    if (remEl) {
      caliperRem = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
      caliperRem.setAttribute('class', 'h2-caliper h2-caliper--rem');
      caliperRem.setAttribute('viewBox', '0 0 36 36');
      caliperRem.setAttribute('aria-hidden', 'true');
      remEl.appendChild(caliperRem);
    }
    const wrap = document.createElement('div');
    wrap.className = 'app';
    wrap.style.cssText = 'position:relative;inset:auto;width:360px;height:189px;background:transparent;overflow:visible';
    wrap.appendChild(cardClone);
    mountCard.appendChild(wrap);
  }

  if (mountChips) {
    ['chip-0', 'chip-2', 'chip-1'].forEach(slotName => {
      const srcChip = appEl.querySelector(`[data-slot="${slotName}"]`);
      if (!srcChip) return;
      mountChips.appendChild(stripData(srcChip.cloneNode(true)));
    });
  }

  /* ---------- 3. Render Web (React) and iOS (SwiftUI/UIKit) from the same source of truth ---------- */
  const AXIS_MARK = '<svg viewBox="0 0 52 44" aria-hidden="true"><path fill-rule="evenodd" d="M51.5558 44.0006H35.7658L26.1748 27.2842H41.9613L51.5558 44.0006Z"/><path fill-rule="evenodd" d="M26.1202 0L34.0346 13.6133L16.5468 43.9994H0.791992L26.1202 0Z"/></svg>';
  if (webApp && SZ.INVOICES) {
    const rowsHtml = SZ.INVOICES.slice(0, 4).map(inv => `
      <div class="h2-web-row">
        <div><b class="nm">${inv.name}</b><span class="no">${inv.no}</span></div>
        <div class="meta"><span class="tag">${inv.tag}</span><span class="chip st-${inv.status}">${inv.statusLabel}</span></div>
        <div class="amt"><b>${inv.amount}</b><small>Due ${inv.due}</small></div>
        ${inv.reminder ? `<div class="rem h2-web-rem"><span class="od">Overdue</span><span class="send">${SZ.icon('notification-3-line')}Send reminder</span></div>` : ''}
      </div>`).join('');

    webApp.innerHTML = `
      <div class="h2-web-nav">
        <div class="h2-web-brand">${AXIS_MARK}<span>Invoicing and beyond</span></div>
        <span class="h2-web-cta">${SZ.icon('add-line')}New invoice</span>
      </div>
      <div class="h2-web-head"><h3>All Invoices</h3><span>${SZ.INVOICES.length} invoices · 1 overdue</span></div>
      <div class="h2-web-rows">${rowsHtml}</div>`;
  }

  if (iosApp) {
    SZ.renderScreen(iosApp);
    stripData(iosApp);
  }
  if (iosIcons) {
    iosIcons.innerHTML = `
      <svg viewBox="0 0 18 12" fill="currentColor"><rect x="1" y="7" width="2.6" height="4" rx=".8"/><rect x="5.2" y="5" width="2.6" height="6" rx=".8"/><rect x="9.4" y="3" width="2.6" height="8" rx=".8"/><rect x="13.6" y="1" width="2.6" height="10" rx=".8"/></svg>
      <svg viewBox="0 0 16 12" fill="currentColor"><path d="M8 9.6a1.3 1.3 0 1 1 0 2.4 1.3 1.3 0 0 1 0-2.4Zm-3.1-2a4.6 4.6 0 0 1 6.2 0l-1.1 1.1a3 3 0 0 0-4 0L4.9 7.6Zm-2.7-2.6a8.3 8.3 0 0 1 11.6 0l-1.1 1.1a6.7 6.7 0 0 0-9.4 0L2.2 5Z"/></svg>
      <svg viewBox="0 0 24 12" fill="none" stroke="currentColor" stroke-width="1.3"><rect x="1" y="1.5" width="19" height="9" rx="2.5"/><rect x="3" y="3.3" width="14" height="5.4" rx="1.2" fill="currentColor" stroke="none"/><path d="M21.5 4.2v3.6" stroke-linecap="round"/></svg>`;
  }

  /* ---------- 4. Single design decision: Corner radius token + minimal caliper ---------- */
  const RADIUS_META = {
    zero:     { token: '--ds-radius-zero',     px: '0px',  cardR: 0,  remR: 0,  chipTxt: 'r · 0px',    cardTxt: 'r · 0px' },
    glacial:  { token: '--ds-radius-glacial',  px: '8px',  cardR: 12, remR: 8,  chipTxt: 'r · 4px',    cardTxt: 'r · 12px' },
    pleasant: { token: '--ds-radius-pleasant', px: '28px', cardR: 22, remR: 20, chipTxt: 'r · 999px',  cardTxt: 'r · 24px' }
  };

  function drawCaliper(svg, r, showCenterDot = true) {
    if (!svg) return;
    const o = 7;
    if (r <= 0) {
      svg.innerHTML = `<path class="cal-arc" d="M${o} ${o + 14} L${o} ${o} L${o + 14} ${o}"/><circle class="cal-dot" cx="${o}" cy="${o}" r="2"/>`;
      return;
    }
    const cx = o + r, cy = o + r;
    svg.innerHTML = `
      <path class="cal-guide" d="M${o} ${cy} L${o} ${o} L${cx} ${o}"/>
      <path class="cal-arc" d="M${o} ${cy} A${r} ${r} 0 0 1 ${cx} ${o}"/>
      ${showCenterDot ? `<circle class="cal-dot" cx="${cx}" cy="${cy}" r="1.8"/>` : ''}`;
  }

  let pulseTimer = 0;
  function setRadiusToken(key, animatePulse = false) {
    const meta = RADIUS_META[key] || RADIUS_META.glacial;
    heroEl.setAttribute('data-r', key);
    if (radiusSeg) {
      $$('button', radiusSeg).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.r === key)));
    }
    if (cardRadTag) cardRadTag.textContent = meta.cardTxt;
    if (chipRadTag) chipRadTag.textContent = meta.chipTxt;
    drawCaliper(caliperCard, meta.cardR, true);
    drawCaliper(caliperRem, meta.remR, false);

    if (codePre) {
      codePre.innerHTML = `<span class="k">${meta.token}</span>: <span class="v">${meta.px}</span>;\n<span class="p">border-radius</span>: <span class="f">var</span>(<span class="k">${meta.token}</span>);`;
    }
    if (animatePulse && !RMQ.matches) {
      clearTimeout(pulseTimer);
      heroEl.classList.add('is-rad-pulse');
      pulseTimer = setTimeout(() => heroEl.classList.remove('is-rad-pulse'), 650);
    }
  }
  setRadiusToken('glacial', false);

  if (radiusSeg) {
    radiusSeg.addEventListener('click', e => {
      const btn = e.target.closest('button[data-r]');
      if (!btn) return;
      setRadiusToken(btn.dataset.r, true);
    });
  }

  /* ---------- 5. Interactive 3-theme switchers (Band 2 & Band 3 synced across all 3 platforms) ---------- */
  const THEME_IC = {
    light: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>',
    dark: '<path d="M20 14.2A8 8 0 0 1 9.8 4a8 8 0 1 0 10.2 10.2z"/>',
    highcontrast: '<circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>'
  };

  const switchers = [themeSwitch, platThemeSwitch].filter(Boolean);
  switchers.forEach(sw => {
    sw.innerHTML = '<i class="ind" aria-hidden="true"></i>' + SZ.THEMES.map(t =>
      `<button type="button" data-theme="${t.id}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true">${THEME_IC[t.id] || ''}</svg><span>${t.label}</span></button>`
    ).join('');
  });

  function toHex(cssColor) {
    const m = cssColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)/);
    if (!m) return cssColor;
    return '#' + [m[1], m[2], m[3]].map(v => (+v).toString(16).padStart(2, '0')).join('').toUpperCase();
  }

  function updateTokenReadout() {
    if (!tokenStrip) return;
    const cs = getComputedStyle(screenEl);
    const map = {
      surface: cs.getPropertyValue('--ds-colour-surfacePrimary').trim() || cs.backgroundColor,
      action: cs.getPropertyValue('--ds-colour-actionPrimary').trim(),
      text: cs.getPropertyValue('--ds-colour-typoPrimary').trim()
    };
    Object.keys(map).forEach(k => {
      const sw = tokenStrip.querySelector(`[data-tok="${k}"]`);
      const val = tokenStrip.querySelector(`[data-val="${k}"]`);
      if (sw) sw.style.background = map[k];
      if (val) val.textContent = toHex(map[k]);
    });
  }

  let currentTheme = SZ.theme ? SZ.theme() : 'light';
  let wipeTl = null;
  const themeTargets = [screenEl, devStage, platAndroidSlot, webBrowser, iosWrap, iosScreen].filter(Boolean);

  function syncSwitcherUI(t) {
    const idx = Math.max(0, SZ.THEMES.findIndex(x => x.id === t));
    switchers.forEach(sw => {
      sw.style.setProperty('--ti', idx);
      $$('button', sw).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.theme === t)));
    });
  }

  function applyPhoneTheme(t) {
    SZ.THEMES.forEach(x => themeTargets.forEach(el => el.removeAttribute('data-' + x.id)));
    themeTargets.forEach(el => el.setAttribute('data-' + t, ''));
    syncSwitcherUI(t);
    updateTokenReadout();
  }

  function switchTheme(next) {
    if (!next || next === currentTheme) return;
    currentTheme = next;
    if (RMQ.matches) {
      applyPhoneTheme(next);
      return;
    }
    if (wipeTl) { wipeTl.kill(); $$('.scr-wipe', heroEl).forEach(w => w.remove()); }
    syncSwitcherUI(next);

    const wipes = [screenEl, iosScreen].filter(Boolean).map(host => {
      const w = document.createElement('div');
      w.className = 'scr-wipe';
      w.setAttribute('aria-hidden', 'true');
      w.setAttribute('data-' + next, '');
      host.appendChild(w);
      return w;
    });

    wipeTl = gsap.timeline({ onComplete: () => { wipes.forEach(w => w.remove()); wipeTl = null; } })
      .fromTo(wipes, { clipPath: 'circle(0% at 50% 100%)' }, { clipPath: 'circle(155% at 50% 100%)', duration: .52, ease: 'power3.inOut' })
      .add(() => applyPhoneTheme(next), '-=.22')
      .to(wipes, { opacity: 0, duration: .30, ease: 'power1.out' });
  }

  applyPhoneTheme(currentTheme);
  document.addEventListener('sz:theme', () => {
    currentTheme = SZ.theme ? SZ.theme() : 'light';
    applyPhoneTheme(currentTheme);
  });

  switchers.forEach(sw => {
    sw.addEventListener('click', e => {
      const btn = e.target.closest('button[data-theme]');
      if (btn) switchTheme(btn.dataset.theme);
    });
  });

  /* ---------- 6. Deterministic 3-band scroll with Band 2 landing dwell & Band 3 sequential reveal ---------- */
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const prog = (x, a, b) => clamp((x - a) / Math.max(1, b - a), 0, 1);
  const easeInOut = t => t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  const lerp = (a, b, t) => a + (b - a) * t;

  let st = null;
  let metrics = null;
  let dockedInPlat = false;
  let car = false;
  let carX = [0, 0, 0];
  let carFit = [1, 1, 1];
  const stackChips = [...document.querySelectorAll('#h2StackChips .h2-stack-chip')];
  let carY = 0;
  const platStage = $('#h2PlatStage');
  const platCols = [platAndroidSlot.parentElement, platWeb, platIos];

  /* Phones and tablets slide Android -> Web -> iOS through the centre of a pinned band; phones, short landscape and reduced motion keep the stacked layout */
  function setupCarousel() {
    car = !RMQ.matches && innerWidth < 1100 && innerHeight >= 600;
    platBand.classList.toggle('h2-car', car);
    gsap.set([platStage, ...platCols], { clearProps: 'transform,opacity' });
    if (!car) return;
    const inR = platStage.parentElement.getBoundingClientRect();
    carX = platCols.map(c => {
      const r = c.getBoundingClientRect();
      return inR.width / 2 - (r.left - inR.left + r.width / 2);
    });
    /* Scale each column down when it would overflow the pinned viewport (phones) */
    const sR = platStage.parentElement.parentElement.getBoundingClientRect();
    const stR = platStage.getBoundingClientRect();
    const avail = innerHeight - (stR.top - sR.top) - 20;
    const tallest = Math.max(...platCols.map(c => c.offsetHeight));
    carFit = platCols.map((c, i) => clamp(Math.min(avail, tallest) / Math.max(1, c.offsetHeight), 0.3, i === 1 ? 1 : 1.2));
    const free = innerHeight - 20 - (stR.bottom - sR.top);
    carY = free >= 0 ? free / 2 : free;
    gsap.set(platStage, { x: carX[0], y: carY });
  }

  function dockPhone(inPlat) {
    if (dockedInPlat === inPlat) return;
    dockedInPlat = inPlat;
    if (inPlat) {
      platAndroidSlot.appendChild(devWrap);
      gsap.set(devWrap, { x: 0, y: 0, scale: metrics.platform.scale });
    } else {
      devStage.appendChild(devWrap);
    }
  }

  function measureMetrics() {
    const wasDocked = dockedInPlat;
    if (wasDocked) {
      devStage.appendChild(devWrap);
      dockedInPlat = false;
    }

    const h2R = heroEl.getBoundingClientRect();
    const sR = themeSlot.getBoundingClientRect();

    const y2 = platBand.offsetTop;
    const stickyRoom = Math.max(0, platBand.offsetHeight - innerHeight);
    const isSticky = getComputedStyle(platSticky).position === 'sticky' && stickyRoom > 20;
    const curStickyDy = isSticky ? clamp(scrollY - y2, 0, stickyRoom) : 0;
    const pR = platAndroidSlot.getBoundingClientRect();

    return {
      y0: heroBand.offsetTop,
      y1: themesBand.offsetTop,
      y2,
      y3: isSticky ? y2 + stickyRoom : y2,
      stickyRoom: isSticky ? stickyRoom : 0,
      theme:    { x: sR.left - h2R.left, y: sR.top - h2R.top, scale: sR.width / 380 },
      platform: { x: pR.left - h2R.left, y: pR.top - h2R.top - curStickyDy, scale: pR.width / 380 }
    };
  }

  function applyScrollState(y) {
    if (!metrics) return;
    const m = metrics;
    const reduced = RMQ.matches;

    /* Key scroll milestones:
       - the phone fades and rises into #h2ThemeSlot as the theme section enters
       - [y1, t1Leave]: it rests there
       - [t1Leave, y2]: it travels to #h2PlatAndroidSlot
       - [y2, y3]: it docks inside #h2PlatAndroidSlot */
    const t1Leave  = m.y1 + (m.y2 - m.y1) * 0.36;
    const t2Arrive = m.y2;
    const enter = reduced ? 1 : easeOut(prog(y, m.y1 - innerHeight * 0.65, m.y1 - innerHeight * 0.1));
    gsap.set(devWrap, { autoAlpha: y >= t1Leave ? 1 : enter });

    if (y >= t2Arrive) {
      dockPhone(true);
    } else {
      dockPhone(false);
      let px, py, ps;
      if (y <= t1Leave) {
        px = m.theme.x;
        py = m.theme.y + 40 * (1 - enter);
        ps = m.theme.scale;
      } else {
        const u = easeInOut(prog(y, t1Leave, t2Arrive));
        px = lerp(m.theme.x, m.platform.x, u);
        py = lerp(m.theme.y, m.platform.y, u);
        ps = lerp(m.theme.scale, m.platform.scale, u);
      }
      gsap.set(devWrap, { x: px, y: py, scale: ps });
    }

    if (reduced) {
      gsap.set([themesPanel, platHead, platWeb, platIos], { opacity: 1, y: 0, scale: 1 });
      if (platThemeSwitch) gsap.set(platThemeSwitch, { opacity: 1, y: 0 });
      return;
    }

    /* Band 2 panel settles as the phone arrives */
    const thU = easeOut(prog(y, m.y1 - innerHeight * 0.65, m.y1 - innerHeight * 0.05));
    gsap.set(themesPanel, { opacity: lerp(0.15, 1, thU), y: lerp(18, 0, thU) });

    /* Band 3 sequential reveal: header -> Android docked -> Web reveals -> iOS reveals -> Switcher */
    if (m.stickyRoom > 0 && car) {
      const at = f => m.y2 + m.stickyRoom * f;
      const rHead = easeOut(prog(y, m.y2 - innerHeight * 0.22, at(0.06)));
      const rSw = easeOut(prog(y, at(0.80), at(0.95)));
      const pos = easeInOut(prog(y, at(0.10), at(0.38))) + easeInOut(prog(y, at(0.50), at(0.78)));
      gsap.set(platStage, { y: carY, x: pos <= 1 ? lerp(carX[0], carX[1], pos) : lerp(carX[1], carX[2], pos - 1) });
      platCols.forEach((col, i) => {
        const a = clamp(1 - Math.abs(pos - i), 0, 1);
        gsap.set(col, { opacity: (0.3 + 0.7 * a) * (i ? rHead : 1), scale: carFit[i] * (0.88 + 0.12 * a) });
      });
      gsap.set(platHead, { opacity: lerp(0.1, 1, rHead), y: lerp(16, 0, rHead) });
      stackChips.forEach((c, i) => c.setAttribute('data-on', Math.round(pos) === i ? '1' : '0'));
      if (platThemeSwitch) {
        gsap.set(platThemeSwitch, { opacity: rSw, y: lerp(10, 0, rSw), pointerEvents: rSw > 0.4 ? 'auto' : 'none' });
      }
    } else if (m.stickyRoom > 0) {
      const rHead = easeOut(prog(y, m.y2 - innerHeight * 0.22, m.y2 + m.stickyRoom * 0.06));
      const rWeb  = easeOut(prog(y, m.y2 + m.stickyRoom * 0.06, m.y2 + m.stickyRoom * 0.40));
      const rIos  = easeOut(prog(y, m.y2 + m.stickyRoom * 0.40, m.y2 + m.stickyRoom * 0.74));
      const rSw   = easeOut(prog(y, m.y2 + m.stickyRoom * 0.68, m.y2 + m.stickyRoom * 0.92));

      gsap.set(platHead, { opacity: lerp(0.1, 1, rHead), y: lerp(16, 0, rHead) });
      gsap.set(platWeb,  { opacity: rWeb, y: lerp(28, 0, rWeb), scale: lerp(0.96, 1, rWeb) });
      gsap.set(platIos,  { opacity: rIos, y: lerp(28, 0, rIos), scale: lerp(0.96, 1, rIos) });
      if (platThemeSwitch) {
        gsap.set(platThemeSwitch, { opacity: rSw, y: lerp(10, 0, rSw), pointerEvents: rSw > 0.4 ? 'auto' : 'none' });
      }
    } else {
      const vh = innerHeight;
      const rHead = easeOut(prog(y + vh * 0.85, m.y2, m.y2 + 160));
      const rWeb  = easeOut(prog(y + vh * 0.90, m.y2 + 220, m.y2 + 460));
      const rIos  = easeOut(prog(y + vh * 0.90, m.y2 + 320, m.y2 + 580));
      gsap.set(platHead, { opacity: lerp(0.15, 1, rHead), y: lerp(14, 0, rHead) });
      gsap.set(platWeb,  { opacity: lerp(0.2, 1, rWeb), y: lerp(20, 0, rWeb) });
      gsap.set(platIos,  { opacity: lerp(0.2, 1, rIos), y: lerp(20, 0, rIos) });
      if (platThemeSwitch) gsap.set(platThemeSwitch, { opacity: 1, y: 0, pointerEvents: 'auto' });
    }
  }

  function build() {
    if (st) { st.kill(); st = null; }
    setupCarousel();
    metrics = measureMetrics();
    applyScrollState(scrollY);

    st = ScrollTrigger.create({
      trigger: heroEl,
      start: 'top top',
      end: () => '+=' + Math.max(1, metrics.y3 - metrics.y0),
      onUpdate: () => applyScrollState(scrollY)
    });
  }

  let onScrollRaf = 0;
  addEventListener('scroll', () => {
    if (onScrollRaf) return;
    onScrollRaf = requestAnimationFrame(() => {
      onScrollRaf = 0;
      applyScrollState(scrollY);
    });
  }, { passive: true });

  /* ---------- Lifecycle ---------- */
  let rt = 0, lastW = innerWidth, lastH = innerHeight;
  const rebuild = () => {
    clearTimeout(rt);
    rt = setTimeout(() => {
      build();
      ScrollTrigger.refresh();
      applyScrollState(scrollY);
    }, 140);
  };
  addEventListener('resize', () => {
    if (innerWidth === lastW && Math.abs(innerHeight - lastH) < 90) return;
    lastW = innerWidth; lastH = innerHeight;
    rebuild();
  });
  RMQ.addEventListener('change', rebuild);
  /* Anything that shifts the bands after first measure (late fonts, mobile toolbars) would leave the phone off its slot: re-measure. */
  addEventListener('load', rebuild);
  if (window.ResizeObserver) {
    const ro = new ResizeObserver(rebuild);
    [heroEl, themesBand, platBand].forEach(el => el && ro.observe(el));
  }

  /* Subzero mark trail, restricted to Hero 2 and fine pointers. */
  if (!CAPTURE && matchMedia('(hover:hover) and (pointer:fine)').matches && !RMQ.matches) {
    const N = 18, marks = [], points = [];
    for (let i = 0; i < N; i++) {
      const mark = document.createElement('div');
      mark.className = 'h2-cur';
      mark.setAttribute('aria-hidden', 'true');
      mark.innerHTML = `<svg viewBox="0 0 20 20"><path fill-rule="evenodd" d="${SZ.MARK}"/></svg>`;
      document.body.append(mark);
      marks.push(mark);
      points.push({ x: -99, y: -99 });
    }

    let mx = -99, my = -99, active = false, fade = 0;
    addEventListener('pointermove', e => {
      mx = e.clientX;
      my = e.clientY;
      active = !!(e.target.closest && e.target.closest('.hero2'));
      if (!fade && active) points.forEach(p => { p.x = mx; p.y = my; });
    }, { passive: true });
    H.addEventListener('mouseleave', () => { active = false; });
    gsap.ticker.add(time => {
      fade += ((active ? 1 : 0) - fade) * .12;
      if (fade < .01) {
        fade = 0;
        marks.forEach(mark => { mark.style.opacity = 0; });
        return;
      }

      let px = mx, py = my;
      points.forEach((p, i) => {
        p.x += (px - p.x) * (.42 - i * .015);
        p.y += (py - p.y) * (.42 - i * .015);
        const k = 1 - i / N, gap = Math.min(1, Math.hypot(px - p.x, py - p.y) / 5);
        gsap.set(marks[i], {
          x: p.x - 9, y: p.y - 9, scale: .35 + .75 * k,
          rotation: time * 50 + i * 28, opacity: fade * gap * k * .9
        });
        px = p.x;
        py = p.y;
      });
    });
  }

  /* Brand reveal, once per session. */
  function intro() {
    const navBrand = $('#navBrand');
    if (CAPTURE || RMQ.matches || scrollY > 8 || !navBrand || !navBrand.firstChild) return;
    try {
      if (sessionStorage.getItem('h2-intro')) return;
      sessionStorage.setItem('h2-intro', '1');
    } catch (e) { /* storage blocked: play it anyway */ }

    const overlay = document.createElement('div');
    overlay.className = 'h2-intro';
    const bg = document.createElement('div');
    bg.className = 'h2-intro-bg';
    const brand = navBrand.cloneNode(true);
    const rect = navBrand.getBoundingClientRect();
    brand.removeAttribute('id');
    brand.removeAttribute('href');
    brand.setAttribute('aria-hidden', 'true');
    brand.setAttribute('tabindex', '-1');
    Object.assign(brand.style, { left: rect.left + 'px', top: rect.top + 'px', width: rect.width + 'px' });
    overlay.append(bg, brand);
    document.body.append(overlay);

    gsap.set(navBrand, { opacity: 0 });
    const mark = $('.nav__mark', brand), word = $$('.nav__word path', brand);
    const scale = Math.min(3.4, (innerWidth * .5) / rect.width);
    gsap.set(brand, {
      x: innerWidth / 2 - (rect.left + rect.width / 2),
      y: innerHeight / 2 - (rect.top + rect.height / 2),
      scale, transformOrigin: '50% 50%'
    });
    gsap.set(mark, { opacity: 0, y: 6 });
    gsap.set(word, { y: 26 });

    let timeline;
    const stop = e => { if (e.cancelable) e.preventDefault(); };
    const keys = e => {
      if (e.key === 'Escape' || e.key === ' ' || e.key === 'Enter') timeline.progress(1);
      else stop(e);
    };
    ['wheel', 'touchmove'].forEach(ev => addEventListener(ev, stop, { passive: false }));
    addEventListener('keydown', keys);
    overlay.addEventListener('click', () => timeline.progress(1));
    timeline = gsap.timeline({ onComplete() {
      ['wheel', 'touchmove'].forEach(ev => removeEventListener(ev, stop));
      removeEventListener('keydown', keys);
      gsap.set(navBrand, { clearProps: 'opacity' });
      overlay.remove();
    } });
    timeline.to(mark, { opacity: 1, y: 0, duration: .5, ease: 'power3.out' }, .1)
      .to(word, { y: 0, duration: .6, ease: 'power3.out', stagger: .05 }, .3)
      .to(brand, { x: 0, y: 0, scale: 1, duration: .9, ease: 'power3.inOut' }, 1.7)
      .to(bg, { opacity: 0, duration: .6, ease: 'power3.out' }, 1.9);
  }
  /* The brush loader already reveals the brand on first load (and sits below this overlay), so the old intro only plays when no loader ran. */
  if (!window.__szLoader) intro();

  H.classList.remove('js-pending', 'hero-static');
  build();
  ScrollTrigger.refresh();
  if (document.fonts && document.fonts.status !== 'loaded') {
    document.fonts.ready.then(() => { build(); ScrollTrigger.refresh(); });
  }

  SZ.hero11 = {
    get st() { return st; },
    get metrics() { return metrics; },
    setRadiusToken,
    applyPhoneTheme: switchTheme,
    rebuild: () => { build(); ScrollTrigger.refresh(); }
  };
})();
