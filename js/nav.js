/* Top navigation. Content comes from SZ.NAV (data.js).
   Desktop: hover-intent, one shared panel that morphs between menus, a sliding highlight pill.
   Below 900px: burger + accordion drawer. Keyboard: arrows between items, Down/Enter into a menu, Tab flows through the panel, Esc closes. */
(function () {
  const H = document.documentElement, $ = (s, r) => (r || document).querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const N = SZ.NAV, MQ = matchMedia('(max-width:899.98px)');

  /* ---------- theme ---------- */
  const THEMES = ['light', 'dark', 'highcontrast'], NAME = { light: 'Light', dark: 'Dark', highcontrast: 'High contrast' }, TIC = { light: 'sun-fill', dark: 'moon-fill', highcontrast: 'contrast-2-fill' };
  SZ.theme = () => THEMES.find(t => H.hasAttribute('data-' + t)) || 'light';
  const themeBtn = $('#szTheme');
  const paintTheme = () => { const t = SZ.theme(); themeBtn.innerHTML = SZ.icon(TIC[t], 'nav__ic'); themeBtn.title = 'Theme: ' + NAME[t]; themeBtn.setAttribute('aria-label', 'Theme: ' + NAME[t] + '. Activate to change.'); };
  SZ.setTheme = t => { THEMES.forEach(x => H.removeAttribute('data-' + x)); H.setAttribute('data-' + t, ''); try { localStorage.setItem('sz-theme', t); } catch (e) {} paintTheme(); document.dispatchEvent(new CustomEvent('sz:theme', { detail: t })); };
  themeBtn.addEventListener('click', () => SZ.setTheme(THEMES[(THEMES.indexOf(SZ.theme()) + 1) % 3]));
  paintTheme();

  /* ---------- range sliders: --p drives the filled part of the track ---------- */
  SZ.fill = el => { if (el) el.style.setProperty('--p', ((el.value - (el.min || 0)) / ((el.max || 100) - (el.min || 0)) * 100) + '%'); };
  document.addEventListener('input', e => { if (e.target.matches && e.target.matches('input[type=range]')) SZ.fill(e.target); });
  $$('input[type=range]').forEach(SZ.fill);

  /* ---------- markup ---------- */
  $('#navBrand').setAttribute('aria-label', N.brand);
  $('#navBrand').innerHTML = `<svg class="nav__mark" viewBox="0 0 20 20" aria-hidden="true"><path fill-rule="evenodd" d="${SZ.MARK}"/></svg><svg class="nav__word" viewBox="59 13 136 23" aria-hidden="true">${SZ.LETTERS.map(p => `<path d="${p}"/>`).join('')}</svg>`;

  const mac = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent);
  $('#szSearch').innerHTML = `${SZ.icon('search-line', 'nav__ic')}<span class="nav__searchLabel">${N.search.label}</span><kbd aria-hidden="true">${mac ? N.search.hint : N.search.hintAlt}</kbd>`;

  const menuEl = $('#navMenu'), panel = $('#navPanel'), shell = $('#navShell'), drawer = $('#navDrawer'), burger = $('#navBurger'), header = $('#szNav');
  const arrow = SZ.icon('arrow-right-up-line', 'nav__go');
  const linkHtml = l => `<li><a class="nav__link" href="${l.href}"><b>${l.t}</b><span>${l.d}</span></a></li>`;
  const featureHtml = f => `<a class="nav__feature" href="${f.href}"><small>${f.tag}</small><b>${f.t}</b><span>${f.d}</span>${arrow}</a>`;

  const newTag = it => it.badge ? `<i class="nav__new">${it.badge}</i>` : '';
  menuEl.innerHTML = '<span class="nav__pill" aria-hidden="true"></span>' + N.items.map(it => it.menu
    ? `<button class="nav__item" type="button" data-id="${it.id}" aria-expanded="false" aria-controls="navPanel" aria-haspopup="true"><span>${it.label}</span>${newTag(it)}${SZ.icon('arrow-down-s-line', 'nav__chev')}</button>`
    : `<a class="nav__item" href="${it.href}" data-id="${it.id}"><span>${it.label}</span>${newTag(it)}</a>`).join('');

  shell.innerHTML = N.items.filter(it => it.menu).map(it => { const m = it.menu;
    return `<div class="nav__pane nav__pane--${m.cols}" data-id="${it.id}" role="group" aria-label="${it.label}"><div class="nav__links">${m.label ? `<p class="nav__label">${m.label}</p>` : ''}<ul>${m.links.map(linkHtml).join('')}</ul></div>${m.feature ? featureHtml(m.feature) : ''}</div>`; }).join('');

  drawer.innerHTML = N.items.map(it => it.menu
    ? `<div class="nav__acc"><button class="nav__accBtn" type="button" aria-expanded="false" aria-controls="acc-${it.id}"><span>${it.label}</span>${SZ.icon('arrow-down-s-line', 'nav__chev')}</button><div class="nav__accBody" id="acc-${it.id}" role="region" aria-label="${it.label}"><div class="nav__accInner">${it.menu.label ? `<p class="nav__label">${it.menu.label}</p>` : ''}<ul>${it.menu.links.map(linkHtml).join('')}</ul>${it.menu.feature ? featureHtml(it.menu.feature) : ''}</div></div></div>`
    : `<div class="nav__acc"><a class="nav__accBtn" href="${it.href}" data-id="${it.id}"><span>${it.label}</span>${newTag(it)}</a></div>`).join('');

  /* ---------- desktop panel ---------- */
  const items = $$('.nav__item', menuEl), triggers = items.filter(b => b.matches('button')), pill = $('.nav__pill', menuEl), panes = {};
  $$('.nav__pane', shell).forEach(p => { panes[p.dataset.id] = p; });
  let cur = null, isOpen = false, openedAt = 0, tIn, tOut;

  const movePill = el => {
    if (!el) { header.classList.remove('is-pilled'); return; }
    const first = !header.classList.contains('is-pilled');
    if (first) pill.classList.add('no-slide');
    pill.style.setProperty('--x', el.offsetLeft + 'px'); pill.style.setProperty('--w', el.offsetWidth + 'px');
    if (first) { void pill.offsetWidth; pill.classList.remove('no-slide'); }
    header.classList.add('is-pilled');
  };
  const size = btn => {
    const pane = panes[btn.dataset.id], w = pane.offsetWidth, h = pane.offsetHeight, r = btn.getBoundingClientRect();
    const x = Math.max(16, Math.min(innerWidth - w - 16, r.left + r.width / 2 - w / 2));
    panel.style.setProperty('--pw', w + 'px'); panel.style.setProperty('--ph', h + 'px'); panel.style.setProperty('--px', x + 'px');
  };
  function openMenu(btn, focusFirst) {
    if (MQ.matches) return;
    clearTimeout(tIn); clearTimeout(tOut);
    const prev = cur, dir = prev ? Math.sign(triggers.indexOf(btn) - triggers.indexOf(prev)) : 0;
    cur = btn; panel.style.setProperty('--dir', dir);
    triggers.forEach(b => b.setAttribute('aria-expanded', String(b === btn)));
    Object.keys(panes).forEach(k => panes[k].classList.toggle('is-active', k === btn.dataset.id));
    movePill(btn);
    if (!isOpen) {
      panel.classList.add('is-instant'); size(btn); void panel.offsetWidth;
      isOpen = true; openedAt = performance.now(); panel.classList.add('is-open'); header.classList.add('has-panel');
      requestAnimationFrame(() => requestAnimationFrame(() => panel.classList.remove('is-instant')));
    } else size(btn);
    if (focusFirst) $('.nav__pane.is-active a', shell).focus();
  }
  function closeMenu(restoreFocus) {
    clearTimeout(tIn); clearTimeout(tOut);
    if (!isOpen) return;
    const had = cur; isOpen = false; cur = null;
    panel.classList.remove('is-open'); header.classList.remove('has-panel');
    triggers.forEach(b => b.setAttribute('aria-expanded', 'false'));
    if (!menuEl.matches(':hover')) movePill(null);
    if (restoreFocus && had) had.focus();
  }

  items.forEach(it => {
    it.addEventListener('pointerenter', e => {
      if (e.pointerType !== 'mouse' || MQ.matches) return;
      movePill(it); clearTimeout(tIn); clearTimeout(tOut);
      if (!it.matches('button')) { if (isOpen) tOut = setTimeout(() => closeMenu(), 140); return; }
      tIn = setTimeout(() => openMenu(it), isOpen ? 30 : 110);
    });
    it.addEventListener('pointerleave', () => clearTimeout(tIn));
    it.addEventListener('focus', () => { if (!MQ.matches && it.matches(':focus-visible')) { movePill(it); if (isOpen && it.matches('button')) openMenu(it); } });
    it.addEventListener('keydown', e => {
      const i = items.indexOf(it);
      if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') { e.preventDefault(); items[(i + (e.key === 'ArrowRight' ? 1 : items.length - 1)) % items.length].focus(); }
      else if (e.key === 'ArrowDown' && it.matches('button')) { e.preventDefault(); openMenu(it, true); }
      else if (e.key === 'Tab' && !e.shiftKey && isOpen && cur === it) { e.preventDefault(); $('.nav__pane.is-active a', shell).focus(); }
    });
    if (it.matches('button')) it.addEventListener('click', e => {
      if (MQ.matches) return;
      if (isOpen && cur === it) { if (performance.now() - openedAt < 350 && e.detail !== 0) return; closeMenu(); return; }
      openMenu(it, e.detail === 0);
    });
  });
  menuEl.addEventListener('pointerleave', () => { if (isOpen) movePill(cur); else movePill(null); });
  header.addEventListener('pointerenter', () => { clearTimeout(tOut); });
  header.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && isOpen) tOut = setTimeout(() => closeMenu(), 200); });
  menuEl.addEventListener('focusout', e => { if (!e.relatedTarget || !header.contains(e.relatedTarget)) { if (!isOpen) movePill(null); } });

  /* Tab order through the shared panel: trigger → panel links → next item */
  shell.addEventListener('keydown', e => {
    if (e.key !== 'Tab' || !cur) return;
    const links = $$('.nav__pane.is-active a', shell), at = links.indexOf(document.activeElement);
    if (e.shiftKey && at === 0) { e.preventDefault(); cur.focus(); }
    else if (!e.shiftKey && at === links.length - 1) { e.preventDefault(); const after = items[items.indexOf(cur) + 1] || $('#szSearch'); closeMenu(); after.focus(); }
  });
  shell.addEventListener('click', e => { if (e.target.closest('a')) closeMenu(); });

  /* ---------- drawer (mobile) ---------- */
  const setDrawer = on => {
    drawer.classList.toggle('is-open', on); burger.setAttribute('aria-expanded', String(on)); header.classList.toggle('has-drawer', on);
    burger.setAttribute('aria-label', on ? 'Close menu' : 'Open menu');
    if (on) drawer.removeAttribute('inert'); else drawer.setAttribute('inert', '');
  };
  setDrawer(false);
  burger.addEventListener('click', () => setDrawer(!drawer.classList.contains('is-open')));
  $$('button.nav__accBtn', drawer).forEach(b => b.addEventListener('click', () => {
    const on = b.getAttribute('aria-expanded') !== 'true';
    $$('button.nav__accBtn', drawer).forEach(x => { x.setAttribute('aria-expanded', 'false'); x.parentElement.classList.remove('is-open'); });
    b.setAttribute('aria-expanded', String(on)); b.parentElement.classList.toggle('is-open', on);
  }));
  drawer.addEventListener('click', e => { if (e.target.closest('a')) setDrawer(false); });

  /* ---------- current section marker ---------- */
  /* Subpages map to their nav item; on Home, the Foundations and Content sections mark theirs while in view. */
  const HOME_SEC = [['fnd', 'foundations'], ['write', 'content']];
  let curId = null;
  const markCurrent = () => {
    const pg = $('.sz-page.on'), page = pg ? pg.dataset.page : 'home';
    let id = page === 'home' ? null : page;
    if (page === 'home') {
      const mid = innerHeight * .45;
      for (const [sec, nid] of HOME_SEC) { const el = document.getElementById(sec); if (!el) continue; const r = el.getBoundingClientRect(); if (r.top <= mid && r.bottom > mid) id = nid; }
    }
    if (id === curId) return;
    curId = id;
    $$('.nav__item, .nav__accBtn[data-id]').forEach(el => { const on = el.dataset.id === id; el.classList.toggle('is-current', on); if (on) el.setAttribute('aria-current', 'location'); else el.removeAttribute('aria-current'); });
  };
  let spyRaf = 0;
  const spy = () => { if (!spyRaf) spyRaf = requestAnimationFrame(() => { spyRaf = 0; markCurrent(); }); };
  addEventListener('scroll', spy, { passive: true }); addEventListener('hashchange', spy); addEventListener('resize', spy);
  markCurrent(); setTimeout(markCurrent, 300);

  /* ---------- global ---------- */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') {
      if (isOpen) { closeMenu(header.contains(document.activeElement)); }
      else if (drawer.classList.contains('is-open')) { setDrawer(false); burger.focus(); }
    }
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); $('#szSearch').focus(); document.dispatchEvent(new CustomEvent('sz:search')); }
  });
  document.addEventListener('pointerdown', e => { if (!header.contains(e.target)) { closeMenu(); if (drawer.classList.contains('is-open')) setDrawer(false); } });
  $('#szSearch').addEventListener('click', () => document.dispatchEvent(new CustomEvent('sz:search')));
  addEventListener('resize', () => { if (isOpen) size(cur); });
  MQ.addEventListener('change', () => { closeMenu(); setDrawer(false); });
  SZ.nav = { close: () => { closeMenu(); setDrawer(false); } };
})();
