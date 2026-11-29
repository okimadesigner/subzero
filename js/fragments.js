/* The two worlds: Figma fragments (left) and VS Code fragments (right).
   Every design fragment carries a real piece of the screen (.mini) that lands exactly on its destination.
   Every code fragment uses real Subzero token and type-style names from the live CSS; component code is an example. */
(function () {
  const COMP = '<svg viewBox="0 0 12 12"><path d="M6 .8 8 2.8 6 4.8 4 2.8zM2.8 4 4.8 6 2.8 8 .8 6zM9.2 4 11.2 6 9.2 8 7.2 6zM6 7.2 8 9.2 6 11.2 4 9.2z"/></svg>';
  const SET = '<svg viewBox="0 0 12 12"><path d="M6 .5 8.2 2.7 6 4.9 3.8 2.7zM2.7 3.8 4.9 6 2.7 8.2.5 6zM9.3 3.8 11.5 6 9.3 8.2 7.1 6zM6 7.1 8.2 9.3 6 11.5 3.8 9.3z" fill="none" stroke="currentColor" stroke-width=".9"/></svg>';
  const tag = (t) => `<span class="p">&lt;</span><span class="t">${t}</span>`, end = (t) => `<span class="p">&lt;/</span><span class="t">${t}</span><span class="p">&gt;</span>`;
  const gt = '<span class="p">&gt;</span>', a = (n) => `<span class="a">${n}</span>`, s = (v) => `<span class="s">${v}</span>`;
  const editor = (file, kind, lines, hl, extra) => `<div class="vs"><div class="vs-tabs"><span class="vs-tab"><span class="fx ${kind}">${kind === 'css' ? '#' : kind === 'sh' ? '$' : 'TSX'}</span>${file}<span class="x">×</span></span></div>
    <pre class="vs-code">${lines.map((l, i) => `<span class="ln">${i + 1}</span><span${hl === i ? ' class="hl"' : ''}>${l || ' '}</span>`).join('')}</pre>${extra || ''}</div>`;

  /* clone a slot of the screen at 1:1 inside a sized box (the box is what lands) */
  function mini(slot, opts) {
    const src = document.querySelector(`#app [data-slot="${slot}"]`);
    const w = src.offsetWidth, h = src.offsetHeight, c = src.cloneNode(true);
    c.removeAttribute('data-slot'); c.querySelectorAll('[data-slot]').forEach(n => n.removeAttribute('data-slot'));
    c.style.position = 'absolute'; c.style.left = '0'; c.style.top = '0'; c.style.margin = '0';
    if (opts && opts.hideChips) c.querySelectorAll('.chip').forEach(n => n.style.visibility = 'hidden');
    return `<div class="mini" style="width:${w}px;height:${h}px"><div class="app" style="inset:auto;width:${w}px;height:${h}px;position:relative">${c.outerHTML}</div></div>`;
  }

  SZ.buildFragments = function (host, codeHost) {
    const I = SZ.INVOICES;
    const F = [
      /* ---------- Figma ---------- */
      { id: 'appbar', side: 'fg', mass: .6, land: 'appbar', html: () => `<div class="fg"><div class="fg-name">App bar</div><div class="fg-sel">${mini('appbar')}<span class="selbox"><i></i><i></i><i></i><i></i></span><span class="fg-dim">360 × 88</span></div></div>` },
      { id: 'title', side: 'fg', mass: .3, land: 'titlebar', match: '.app-title h3', html: () => `<div class="fg fg-p" style="width:246px"><div class="fg-bg fg-panel"></div><div class="fg-ph">Text styles<small>Lato</small></div>
          <div class="fg-ts"><span class="ag">Ag</span><span><b>headingBoldSmall</b><small>Bold · 18 / 24 · 0.16</small></span></div>
          <div style="padding:2px 14px 14px"><span class="mini fg-sample" style="display:inline-block;font:700 var(--ds-typo-headingBoldSmall-fontSize)/var(--ds-typo-headingBoldSmall-lineHeight) var(--ds-typo-fontFamily);letter-spacing:.16px;color:var(--ds-colour-typoPrimary)">All Invoices</span></div></div>` },
      { id: 'card', side: 'fg', mass: .8, land: 'card-0', html: () => `<div class="fg"><div class="fg-name comp">${COMP}Invoice card</div><div class="fg-sel" style="position:relative">${mini('card-0', { hideChips: true })}
          <span class="fg-pad" style="left:0;top:0;width:16px;height:100%"></span><span class="fg-pad" style="right:0;top:0;width:16px;height:100%"></span>
          <span class="fg-padl" style="left:3px;top:52%">16</span><span class="fg-padl" style="right:3px;top:52%">16</span><span class="selbox"><i></i><i></i><i></i><i></i></span></div></div>` },
      { id: 'chips', side: 'fg', mass: .5, land: 'chips', html: () => `<div class="fg"><div class="fg-name comp">${SET}Status chip</div><div class="fg-set"><i class="fg-setb"></i>
          <span class="chip st-overdue" data-v="overdue">${I[0].statusLabel}</span><span class="chip st-writtenOff" data-v="writtenOff">Written off</span>
          <span class="chip st-paid" data-v="paid">Paid</span><span class="chip st-cancelled" data-v="cancelled">Cancelled</span></div><div class="fg-prop"><span>Status</span><span class="dd">Paid<svg viewBox="0 0 8 8"><path d="M1.5 3 4 5.5 6.5 3" fill="none" stroke="currentColor"/></svg></span></div></div>` },
      { id: 'vars', side: 'fg', mass: 1, land: 'fab', html: () => `<div class="fg fg-p" style="width:318px"><div class="fg-bg fg-panel"></div><div class="fg-ph">Colour<small>3 modes</small></div>
          <div class="fg-var hd"><span>Name</span><span>Light</span><span>Dark</span><span>HC</span></div>
          ${[['actionPrimary', '#97144D', '#97144D', '#68EBB2'], ['actionSecondary', '#ED1164', '#ED1164', '#68EBB2', 1], ['supportPositive', '#278829', '#62D264', '#A0E2F7'], ['supportNegative', '#EB0000', '#FF6C6C', '#A0E2F7']].map(([n, l, d, hc, on]) =>
            `<div class="fg-var${on ? ' on' : ''}"><span class="nm"><span class="sw"${on ? ' data-swatch' : ''} style="background:${l}"></span>${n}</span><span class="vv"><i style="background:${l}"></i>${l.slice(1)}</span><span class="vv"><i style="background:${d}"></i>${d.slice(1)}</span><span class="vv"><i style="background:${hc}"></i>${hc.slice(1)}</span></div>`).join('')}
          <div style="height:6px"></div></div>` },
      /* ---------- VS Code ---------- */
      { id: 'c-appbar', side: 'vs', mass: .8, land: 'appbar', html: () => editor('AppHeader.tsx', 'tsx', [
          `${tag('AppBar')} ${a('sx')}={{ ${a('bgcolor')}: <span class="f">ds</span>(${s("'actionPrimary'")}) }}${gt}`,
          `  ${tag('Typography')} ${a('variant')}=${s('"supportBlackProductName"')}${gt}`,
          `    Invoicing and beyond`, `  ${end('Typography')}`, end('AppBar')], 0) },
      { id: 'c-card', side: 'vs', mass: .6, land: 'card-0', html: () => editor('tokens.css', 'css', [
          `<span class="f">:root</span> {`, `  <span class="v">--ds-spacing-bitterCold</span>: <span class="n">16px</span>;`, `  <span class="v">--ds-spacing-frostbite</span>: <span class="n">12px</span>;`,
          `  <span class="v">--ds-radius-glacial</span>: <span class="n">8px</span>;`, `  <span class="v">--ds-colour-strokeDefault</span>: <span class="s">#E2E2E2</span>;`, `}`], 1) },
      { id: 'c-map', side: 'vs', mass: .5, land: 'list', html: () => editor('InvoiceList.tsx', 'tsx', [
          `{<span class="v">invoices</span>.<span class="f">map</span>((<span class="v">inv</span>) <span class="k">=&gt;</span> (`, `  ${tag('InvoiceCard')} ${a('key')}={<span class="v">inv</span>.<span class="v">id</span>} {...<span class="v">inv</span>} <span class="p">/&gt;</span>`, `))}`], 1) },
      { id: 'c-chips', side: 'vs', mass: 1, land: 'chip-2', html: () => editor('status.ts', 'tsx', [
          `<span class="k">const</span> <span class="f">ds</span> = (<span class="v">t</span>) <span class="k">=&gt;</span> ${s('&#96;var(--ds-colour-&#36;{t})&#96;')};`, ``,
          `<span class="c">export</span> <span class="k">const</span> <span class="v">status</span> = {`, `  <span class="v">paid</span>: {`,
          `    <span class="v">bgcolor</span>: <span class="f">ds</span>(${s("'supportPositiveNeutral'")}),`, `    <span class="v">color</span>: <span class="f">ds</span>(${s("'supportPos")}<span style="border-left:1.5px solid #AEAFAD;margin-left:1px"></span>`, `  },`, `};`], 5,
          `<div class="vs-sug" style="left:150px;top:150px"><div class="on"><i>◇</i><span><b>supportPos</b>itive</span></div><div><i>◇</i><span><b>supportPos</b>itiveNeutral</span></div></div>`) },
      { id: 'c-fab', side: 'vs', mass: .4, land: 'fab', html: () => editor('AddInvoice.tsx', 'tsx', [
          `${tag('Fab')} ${a('color')}=${s('"secondary"')} ${a('aria-label')}=${s('"Add invoice"')}${gt}`, `  ${tag('AddIcon')} <span class="p">/&gt;</span>`, end('Fab')], 0) }
    ];
    host.innerHTML = ''; codeHost.innerHTML = '';
    F.forEach(f => {
      const el = document.createElement('div'); el.className = 'frag frag-' + f.side; el.dataset.id = f.id;
      el.innerHTML = `<div class="fi">${f.html()}</div>`; (f.side === 'vs' ? codeHost : host).appendChild(el);
      f.el = el; f.fi = el.firstChild; f.mini = el.querySelector(f.match ? '.fg-sample' : '.mini');
    });
    return F;
  };
})();
