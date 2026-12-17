/* Top-nav hero concept switcher: a small "Hero N" menu that reloads the page with ?hero=N (Hero 1 = no param). */
(function () {
  const tools = document.querySelector('#szNav .nav__tools');
  if (!tools || document.getElementById('szHeroSw')) return;
  const m = location.search.match(/[?&]hero=(\d+)/), cur = m ? Math.min(11, Math.max(1, +m[1])) : (/[?&](capture|stage)\b/.test(location.search) ? 1 : 11);

  const st = document.createElement('style');
  st.textContent = `
#szHeroSw{position:relative;display:inline-flex;flex:none}
.nav__tools .nav__search{white-space:nowrap}
#szHeroSw>button{height:40px;padding:0 12px;border:1px solid var(--ds-colour-strokeDefault,#d0d0d0);border-radius:10px;background:transparent;color:var(--ds-colour-typoPrimary,#222);font:600 13px/1 inherit;font-family:inherit;cursor:pointer;display:inline-flex;align-items:center;gap:6px;white-space:nowrap}
#szHeroSw>button:hover,#szHeroSw>button[aria-expanded=true]{background:var(--ds-colour-actionSecondaryContainer,rgba(128,128,128,.12))}
#szHeroSw>button:focus-visible,#szHeroSw li button:focus-visible{outline:2px solid var(--ds-colour-actionPrimary,#97144D);outline-offset:2px}
#szHeroSw ul{position:absolute;top:calc(100% + 8px);right:0;z-index:1000;margin:0;padding:6px;list-style:none;display:none;grid-template-columns:repeat(5,40px);gap:4px;background:var(--ds-colour-surfacePrimary,#fff);border:1px solid var(--ds-colour-strokeDefault,#d0d0d0);border-radius:12px;box-shadow:0 12px 32px rgba(0,0,0,.18)}
#szHeroSw.open ul{display:grid}
#szHeroSw li button{width:40px;height:40px;border:0;border-radius:8px;background:transparent;color:var(--ds-colour-typoPrimary,#222);font:600 14px/1 inherit;font-family:inherit;cursor:pointer}
#szHeroSw li button:hover{background:var(--ds-colour-actionSecondaryContainer,rgba(128,128,128,.14))}
#szHeroSw li button[aria-current=true]{background:var(--ds-colour-actionPrimary,#97144D);color:var(--ds-colour-actionOnPrimary,#fff)}
@media(max-width:900px){#szHeroSw>button{height:36px;padding:0 9px}}`;
  document.head.appendChild(st);

  const box = document.createElement('div'); box.id = 'szHeroSw';
  box.innerHTML = '<button type="button" aria-haspopup="true" aria-expanded="false" aria-label="Switch hero concept"><span>Hero ' + cur + '</span><svg width="12" height="12" viewBox="0 0 12 12" aria-hidden="true"><path d="M2 4.5l4 4 4-4" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"/></svg></button><ul role="list" aria-label="Hero concepts"></ul>';
  const btn = box.firstChild, ul = box.lastChild;
  for (let n = 1; n <= 11; n++) {
    const li = document.createElement('li'), b = document.createElement('button');
    b.type = 'button'; b.textContent = n; b.setAttribute('aria-label', 'Hero concept ' + n);
    if (n === cur) b.setAttribute('aria-current', 'true');
    b.onclick = () => {
      if (n === cur) { close(); return; }
      const rest = location.search.replace(/^\?/, '').split('&').filter(p => p && !/^hero=/.test(p));
      rest.push('hero=' + n);
      location.href = location.pathname + (rest.length ? '?' + rest.join('&') : '');
    };
    li.appendChild(b); ul.appendChild(li);
  }
  function close() { box.classList.remove('open'); btn.setAttribute('aria-expanded', 'false'); }
  btn.onclick = e => { e.stopPropagation(); const o = box.classList.toggle('open'); btn.setAttribute('aria-expanded', o); if (o) (ul.querySelector('[aria-current]') || ul.querySelector('button')).focus(); };
  document.addEventListener('click', e => { if (!box.contains(e.target)) close(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape' && box.classList.contains('open')) { close(); btn.focus(); } });
  tools.insertBefore(box, tools.firstChild);
})();
