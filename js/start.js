/* Get started page. Renders from SZ.START (js/data.js). Must load before pages.js so its reveal observer sees the nodes. */
(() => {
  'use strict';
  const root = document.getElementById('stRoot');
  const D = window.SZ && SZ.START;
  if (!root || !D) return;

  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const arrow = '<svg class="i"><use href="#i-arrow"/></svg>';

  /* Third-party marks are drawn as simple SVG. They represent the destination, not Subzero. */
  const LOGO = {
    figma: '<svg viewBox="0 0 38 57" aria-hidden="true"><path fill="#1abcfe" d="M19 28.5a9.5 9.5 0 1 1 19 0 9.5 9.5 0 0 1-19 0z"/><path fill="#0acf83" d="M0 47.5A9.5 9.5 0 0 1 9.5 38H19v9.5a9.5 9.5 0 1 1-19 0z"/><path fill="#ff7262" d="M19 0v19h9.5a9.5 9.5 0 1 0 0-19H19z"/><path fill="#f24e1e" d="M0 9.5A9.5 9.5 0 0 0 9.5 19H19V0H9.5A9.5 9.5 0 0 0 0 9.5z"/><path fill="#a259ff" d="M0 28.5A9.5 9.5 0 0 0 9.5 38H19V19H9.5A9.5 9.5 0 0 0 0 28.5z"/></svg>',
    storybook: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="#FF4785" d="M16.71.243l-.12 2.71a.18.18 0 00.29.15l1.06-.8.9.7a.18.18 0 00.28-.14l-.1-2.76 1.33-.1a1.2 1.2 0 011.279 1.2v21.596a1.2 1.2 0 01-1.26 1.2l-16.096-.72a1.2 1.2 0 01-1.15-1.16l-.75-19.797a1.2 1.2 0 011.13-1.27L16.7.222z"/><path fill="#fff" d="M13.64 9.3c0 .47 3.16.24 3.59-.08 0-3.2-1.72-4.89-4.859-4.89-3.15 0-4.899 1.72-4.899 4.29 0 4.45 5.999 4.53 5.999 6.959 0 .7-.32 1.1-1.05 1.1-.96 0-1.35-.49-1.3-2.16 0-.36-3.649-.48-3.769 0-.27 4.03 2.23 5.2 5.099 5.2 2.79 0 4.969-1.49 4.969-4.18 0-4.77-6.099-4.64-6.099-6.999 0-.97.72-1.1 1.13-1.1.45 0 1.25.07 1.19 1.87z"/></svg>',
    android: '<svg viewBox="0 0 24 24" aria-hidden="true"><g fill="#3ddc84"><path d="M5 10.2a7 7 0 0 1 14 0z"/><rect x="5" y="11.2" width="14" height="8" rx="1.6"/><rect x="1.6" y="11.2" width="2.2" height="6" rx="1.1"/><rect x="20.2" y="11.2" width="2.2" height="6" rx="1.1"/><rect x="8" y="18" width="2.2" height="4" rx="1.1"/><rect x="13.8" y="18" width="2.2" height="4" rx="1.1"/></g><path d="M8 3.2l1.4 2M16 3.2l-1.4 2" stroke="#3ddc84" stroke-width="1" stroke-linecap="round"/><circle cx="9.2" cy="7.6" r=".8" fill="#fff"/><circle cx="14.8" cy="7.6" r=".8" fill="#fff"/></svg>',
    ios: '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M16.4 12.6c0-2.5 2-3.7 2.1-3.8-1.1-1.700-2.900-1.900-3.500-1.900-1.500-.2-2.900.9-3.700.9-.7 0-1.900-.9-3.100-.8-1.600 0-3.100.9-3.900 2.400-1.700 2.900-.4 7.200 1.200 9.500.8 1.200 1.800 2.500 3 2.400 1.200 0 1.700-.8 3.100-.8s1.900.8 3.100.7c1.300 0 2.100-1.200 2.900-2.300.9-1.300 1.300-2.600 1.300-2.700 0 0-2.500-1-2.500-3.700zM14 5.300c.6-.8 1.100-1.800 1-2.800-.9 0-2 .6-2.700 1.400-.6.700-1.100 1.700-1 2.700 1 .1 2-.5 2.700-1.300z"/></svg>',
    web: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9.2"/><ellipse cx="12" cy="12" rx="4" ry="9.2"/><path d="M3 12h18M4.4 7.6h15.2M4.4 16.4h15.2"/></svg>'
  };
  const logo = k => `<span class="st-logo st-logo--${k}">${LOGO[k]}</span>`;
  const href = k => (window.SZ.LINKS && SZ.LINKS[k]) || '#';
  const targetAttrs = url => /^https?:/.test(url) ? ' target="_blank" rel="noopener"' : '';

  const code = c => `<figure class="st-code"><figcaption><span>${esc(c.l)}</span><button type="button" class="st-cp" data-copy aria-label="Copy ${esc(c.l)}"><svg class="i st-cp__i"><use href="#i-copy"/></svg><svg class="i st-cp__ok"><use href="#i-check"/></svg><em>Copy</em></button></figcaption><pre><code>${esc(c.c)}</code></pre></figure>`;

  const step = (s, i) => `<li class="st-step"><span class="st-step__n">${String(i + 1).padStart(2, '0')}</span><div class="st-step__b"><h4>${esc(s.t)}</h4>
    ${s.note ? `<div class="st-note"><b>Note</b><p>${esc(s.note)}</p></div>` : ''}
    ${s.p ? `<p>${esc(s.p)}</p>` : ''}
    ${s.list ? `<ul>${s.list.map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}
    ${(s.code || []).map(code).join('')}</div></li>`;

  const panel = (p, on) => `<div class="st-panel" id="stp-${p.id}" role="tabpanel" aria-labelledby="stt-${p.id}" ${on ? '' : 'hidden'}>
    <div class="st-pgrid">
      <aside class="st-aside">${logo(p.logo)}<h3>${esc(p.h)}</h3>
        <div class="st-quick"><small>${esc(p.quick.label)}</small>${code({ l: p.t, c: p.quick.code })}</div></aside>
      <div class="st-steps"><ol>${p.steps.map(step).join('')}</ol>
        ${p.more ? `<div class="st-more"><p>${esc(p.more.p)}</p><div>${p.more.links.map(l => `<a class="st-lnk" href="#" data-toast="${esc(l.toast)}">${esc(l.t)}${arrow}</a>`).join('')}</div></div>` : ''}
        <div class="st-more st-rel"><div><h4>${esc(D.developers.releaseT)}</h4><p>${esc(D.developers.releaseP)}</p></div><a class="st-lnk" href="${D.developers.releaseHref}">${esc(D.developers.releaseCta)}${arrow}</a></div>
      </div></div></div>`;

  const dv = D.developers, ds = D.designers;
  root.innerHTML = `
  <header class="phd"><div class="wrap">
    <div class="crumb"><a href="#/">Home</a><span>/</span><b>${esc(D.title)}</b></div>
    <div class="phg"><div><div class="k">${esc(D.title)}</div><h1 class="ph1">${D.h1.map(esc).join('<br>')}</h1></div><p class="lead">${esc(D.lead)}</p></div>
    <div class="st-paths">${D.paths.map((p, i) => `<a class="st-path" href="${p.href}" style="--i:${i}">${logo(p.logo)}<div><b>${esc(p.t)}</b><span>${esc(p.d)}</span></div>${arrow}</a>`).join('')}</div>
  </div></header>
  <div class="subnav"><div class="wrap"><div class="sni">
    <a href="#/start/designers" data-s="st-designers">Designers</a><a href="#/start/developers" data-s="st-developers">Developers</a><a href="#/start/web" data-s="st-install">Install guides</a>
  </div></div></div>

  <section class="fs" id="st-designers"><div class="wrap st-sec">
    <div class="st-intro" data-rv><div class="k">${esc(ds.k)}</div><h2>${esc(ds.t)}</h2><p>${esc(ds.p)}</p></div>
    <div class="st-res" data-rv>
      <a class="st-hero" href="${href(ds.card.link)}"${targetAttrs(href(ds.card.link))}>${logo(ds.card.logo)}<div><h3>${esc(ds.card.t)}</h3><p>${esc(ds.card.d)}</p></div><span class="st-btn">${esc(ds.card.cta)}${arrow}</span></a>
      <div class="st-inside">${ds.inside.map(x => `<a href="${x.href}"><b>${esc(x.t)}</b><span>${esc(x.d)}</span>${arrow}</a>`).join('')}</div>
    </div>
  </div></section>

  <section class="fs alt" id="st-developers"><div class="wrap st-sec">
    <div class="st-intro" data-rv><div class="k">${esc(dv.k)}</div><h2>${esc(dv.t)}</h2><p>${esc(dv.p)}</p></div>
    <div class="st-res" data-rv>
      <a class="st-hero" href="${href(dv.card.link)}"${targetAttrs(href(dv.card.link))}>${logo(dv.card.logo)}<div><h3>${esc(dv.card.t)}</h3><p>${esc(dv.card.d)}</p></div><span class="st-btn">${esc(dv.card.cta)}${arrow}</span></a>
    </div>
  </div></section>

  <section class="fs" id="st-install"><div class="wrap">
    <div class="st-ih" data-rv><div><div class="k">Install guides</div><h2>${esc(dv.setupT)}</h2><p>${esc(dv.setupP)}</p></div>
      <div class="seg" id="stTabs" role="tablist" aria-label="Platform"><span class="ind"></span>${dv.platforms.map((p, i) => `<button role="tab" id="stt-${p.id}" aria-controls="stp-${p.id}" aria-selected="${i === 0}" aria-pressed="${i === 0}" data-id="${p.id}" tabindex="${i === 0 ? 0 : -1}">${logo(p.logo)}${esc(p.t)}</button>`).join('')}</div></div>
    <div data-rv>${dv.platforms.map((p, i) => panel(p, i === 0)).join('')}</div>
  </div></section>`;

  /* Platform tabs: sliding pill, arrow keys, and #/start/web|android|ios */
  const tabs = root.querySelector('#stTabs'), ind = tabs.querySelector('.ind'), btns = [...tabs.querySelectorAll('button')];
  const place = () => {
    const b = btns.find(x => x.getAttribute('aria-selected') === 'true');
    if (!b || !b.offsetWidth) return;
    ind.style.left = b.offsetLeft + 'px'; ind.style.width = b.offsetWidth + 'px'; ind.style.top = b.offsetTop + 'px'; ind.style.height = b.offsetHeight + 'px';
  };
  const pick = (id, focus) => {
    btns.forEach(b => {
      const on = b.dataset.id === id;
      b.setAttribute('aria-selected', on); b.setAttribute('aria-pressed', on); b.tabIndex = on ? 0 : -1;
      root.querySelector('#stp-' + b.dataset.id).hidden = !on;
      if (on && focus) b.focus();
    });
    place();
  };
  btns.forEach((b, i) => {
    b.addEventListener('click', () => pick(b.dataset.id));
    b.addEventListener('keydown', e => {
      const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
      if (d) { e.preventDefault(); pick(btns[(i + d + btns.length) % btns.length].dataset.id, true); }
    });
  });
  const fromHash = () => {
    const m = location.hash.match(/^#\/start\/(web|android|ios)/);
    if (m) pick(m[1]);
  };
  addEventListener('hashchange', fromHash);
  addEventListener('resize', place);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
  fromHash();
  new MutationObserver(place).observe(root.closest('.sz-page'), { attributes: true, attributeFilter: ['class'] });

  /* Copy buttons */
  let tt;
  root.addEventListener('click', e => {
    const b = e.target.closest('[data-copy]');
    if (!b) return;
    const txt = b.closest('.st-code').querySelector('code').textContent;
    const done = () => {
      b.classList.add('ok'); b.querySelector('em').textContent = 'Copied';
      clearTimeout(b._t); b._t = setTimeout(() => { b.classList.remove('ok'); b.querySelector('em').textContent = 'Copy'; }, 1800);
      const t = document.getElementById('tst');
      if (t) { t.innerHTML = '<svg class="i" style="color:#68EBB2"><use href="#i-check"/></svg>Copied to clipboard'; t.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('on'), 1800); }
    };
    const fallback = () => {
      const ta = document.createElement('textarea'); ta.value = txt; ta.style.cssText = 'position:fixed;opacity:0'; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (_) {} ta.remove(); done();
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(txt).then(done, fallback); else fallback();
  });
})();
