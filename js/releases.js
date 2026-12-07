/* Release notes page. Renders from SZ.RELEASES (js/data.js). Must load before pages.js so its reveal observer sees the nodes. */
(() => {
  'use strict';
  const root = document.getElementById('relRoot');
  const D = window.SZ && SZ.RELEASES;
  if (!root || !D) return;

  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const arrow = '<svg class="i"><use href="#i-arrow"/></svg>';
  const BUILD_IDS = Object.keys(D.builds);
  const typeLabel = id => (D.types.find(t => t.id === id) || {}).t || id;

  /* Latest version of each build, taken from the newest release */
  const latest = D.items[0];
  const matrix = D.groups.map(g => `<div class="rl-mx" data-g="${g.id}"><h3>${esc(g.t)}</h3><ul>${
    BUILD_IDS.filter(b => D.builds[b].g === g.id).map(b => `<li><span>${esc(D.builds[b].l)}</span><b>${esc(latest.builds[b])}</b></li>`).join('')
  }</ul></div>`).join('');

  const where = b => b.length === BUILD_IDS.length ? 'All platforms' : b.map(x => D.builds[x].l).join(', ');

  const group = (type, rows) => `<section class="rl-grp" data-type="${type}"><h3 class="rl-tag rl-tag--${type}">${esc(typeLabel(type))}</h3><ul>${rows.map(c =>
    `<li><div><span class="rl-area">${esc(c.area)}</span><p>${esc(c.t)}</p></div><small>${esc(where(c.b))}</small></li>`).join('')}</ul></section>`;

  const release = (r, i) => {
    const builds = BUILD_IDS.map(b => `<span>${esc(D.builds[b].l)} <b>${esc(r.builds[b])}</b></span>`).join('');
    const groups = D.types.map(t => ({ t: t.id, rows: r.changes.filter(c => c.type === t.id) })).filter(g => g.rows.length);
    return `<article class="rl-item" id="${r.id}" data-rv data-g="${[...new Set(r.changes.flatMap(c => c.b.map(b => D.builds[b].g)))].join(' ')}">
      <header class="rl-meta"><a class="rl-ver" href="#/releases/${r.id}" aria-label="Release ${esc(r.v)}">${esc(r.v)}</a><time>${esc(r.date)}</time>${i === 0 ? '<em class="rl-latest">Latest</em>' : ''}</header>
      <div class="rl-body"><h2>${esc(r.t)}</h2><p class="rl-sum">${esc(r.p)}</p>
        <div class="rl-builds" aria-label="Build versions">${builds}</div>
        ${groups.map(g => group(g.t, g.rows)).join('')}
      </div></article>`;
  };

  const pill = (k, v, t, on) => `<button type="button" data-k="${k}" data-v="${v}" aria-pressed="${on}">${esc(t)}</button>`;

  root.innerHTML = `
  <header class="phd"><div class="wrap">
    <div class="crumb"><a href="#/">Home</a><span>/</span><b>Releases</b></div>
    <div class="phg"><div><div class="k">${esc(D.title)}</div><h1 class="ph1">${D.h1.map(esc).join('<br>')}</h1></div><p class="lead">${esc(D.lead)}</p></div>
    <div class="rl-latestrow"><div class="rl-lh"><b>Latest builds</b><span>Release ${esc(latest.v)}, ${esc(latest.date)}</span></div><div class="rl-mxs">${matrix}</div></div>
  </div></header>
  <div class="subnav rl-sub"><div class="wrap"><div class="sni" role="toolbar" aria-label="Filter releases">
    ${pill('g', 'all', 'All platforms', true)}${D.groups.map(g => pill('g', g.id, g.t, false)).join('')}
    <span class="rl-sep" aria-hidden="true"></span>
    ${pill('t', 'all', 'All changes', true)}${D.types.map(t => pill('t', t.id, t.t, false)).join('')}
  </div></div></div>
  <section class="fs rl-feed"><div class="wrap">
    <div class="rl-list" id="rlList">${D.items.map(release).join('')}</div>
    <p class="rl-none" id="rlNone" hidden>No changes match these filters. Try another platform or change type.</p>
    <div class="rl-end st-more" data-rv><div><h3>Need help upgrading?</h3><p>Install steps for every build live in Get started. Spotted a problem? Tell us.</p></div>
      <div><a class="st-lnk" href="#/start/developers">Install guides${arrow}</a><a class="st-lnk" href="#/contribute">Report an issue${arrow}</a></div></div>
  </div></section>`;

  /* Filtering hides changes by platform group and type, then hides releases and groups left empty */
  const st = { g: 'all', t: 'all' };
  const apply = () => {
    const pass = c => (st.t === 'all' || c.type === st.t) && (st.g === 'all' || c.b.some(b => D.builds[b].g === st.g));
    let shown = 0;
    D.items.forEach(r => {
      const el = document.getElementById(r.id);
      const keep = r.changes.filter(pass);
      const rows = [...el.querySelectorAll('.rl-grp li')];
      let i = 0;
      D.types.forEach(t => { r.changes.filter(c => c.type === t.id).forEach(c => { if (rows[i]) rows[i].hidden = !pass(c); i++; }); });
      el.querySelectorAll('.rl-grp').forEach(g => { g.hidden = !g.querySelector('li:not([hidden])'); });
      el.hidden = !keep.length;
      if (keep.length) shown++;
    });
    document.getElementById('rlNone').hidden = shown > 0;
    root.querySelectorAll('.rl-sub button').forEach(b => b.setAttribute('aria-pressed', String(st[b.dataset.k] === b.dataset.v)));
  };
  root.querySelector('.rl-sub').addEventListener('click', e => {
    const b = e.target.closest('button[data-k]');
    if (!b) return;
    st[b.dataset.k] = b.dataset.v;
    apply();
  });
})();
