/* Axis Bank "All Invoices" screen, rebuilt as live layers from the supplied 720×1600 screenshot (360×800 at 1x).
   Every colour and type style is a Subzero token, so the screen follows light / dark / high contrast. */
(function () {
  /* data-* attributes for one element, from the single map SZ.XRAY (data.js). ctx = { inv, i } for invoice elements. */
  const val = (f, c) => typeof f === 'function' ? f(c) : f;
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
  SZ.xres = val;
  SZ.xa = (key, ctx) => {
    const e = SZ.XRAY.els[key]; if (!e) { console.warn('x-ray: no map entry for', key); return ''; }
    return ` data-xk="${key}"${ctx && ctx.i != null ? ` data-i="${ctx.i}"` : ''} data-comp="${esc(val(e.c, ctx))}" data-variant="${esc(val(e.v, ctx))}" data-token="${esc((val(e.t, ctx) || []).join(' '))}" data-type="${esc(val(e.y, ctx))}" data-state="${esc(val(e.st, ctx))}" data-kind="${e.kind}" data-xr="${esc(val(e.s, ctx))}"${e.nav ? ' data-nav' : ''}`;
  };
  const xa = SZ.xa;
  /* icon in a span so it can carry attributes and overlays (SVG elements cannot) */
  const I = (n, key, ctx) => `<span class="xi"${xa(key, ctx)}>${SZ.icon(n)}</span>`;
  const AXIS = '<svg viewBox="0 0 52 44" aria-hidden="true"><path fill-rule="evenodd" d="M51.5558 44.0006H35.7658L26.1748 27.2842H41.9613L51.5558 44.0006Z"/><path fill-rule="evenodd" d="M26.1202 0L34.0346 13.6133L16.5468 43.9994H0.791992L26.1202 0Z"/></svg>';
  const WIFI = '<svg viewBox="0 0 20 20"><path fill="currentColor" d="M10 17.5 7.3 14.28A4.2 4.2 0 0 1 12.7 14.28ZM3.76 10.07A9.7 9.7 0 0 1 16.24 10.07L13.67 13.13A5.7 5.7 0 0 0 6.33 13.13ZM0.68 6.4A14.5 14.5 0 0 1 19.32 6.4L17.07 9.07A11 11 0 0 0 2.93 9.07Z"/></svg>';
  const CELL = '<svg viewBox="0 0 20 20"><path fill="currentColor" stroke="currentColor" stroke-width="1.4" stroke-linejoin="round" d="M18 2.8V17.2H2.8Z"/></svg>';
  const BATT = '<svg viewBox="0 0 20 20"><rect x="1.2" y="5.2" width="15.6" height="9.6" rx="2.6" fill="none" stroke="currentColor" stroke-width="1.3"/><rect x="3.2" y="7.2" width="9.6" height="5.6" rx="1.3" fill="currentColor"/><rect x="17.9" y="8.4" width="1.3" height="3.2" rx=".65" fill="currentColor"/></svg>';

  SZ.CARD_TOPS = [];
  function card(inv, i, top) {
    const c = { inv, i };
    return `<article class="app-card${inv.reminder ? ' has-rem' : ''}" data-slot="card-${i}" style="top:${top}px"${xa('card', c)}>
      <div class="r1"><b class="nm"${xa('card-name', c)}>${inv.name}</b><b class="amt"${xa('card-amount', c)}>${inv.amount}</b></div>
      <div class="r2"><span class="no"${xa('card-no', c)}>${inv.no}</span><span class="chip st-${inv.status}" data-slot="chip-${i}"${xa('chip', c)}>${inv.statusLabel}</span></div>
      <div class="r3"><span class="tag" data-slot="tag-${i}"${xa('tag', c)}>${inv.tag}</span><span class="dt"${xa('card-date', c)}>${inv.date}</span><span class="due"${xa('card-due', c)}>DUE: ${inv.due}</span></div>
      ${inv.reminder ? `<div class="rem" data-slot="reminder"${xa('rem', c)}><span class="od"${xa('rem-od', c)}>Overdue</span><span class="send"${xa('rem-send', c)}>${I('notification-3-line', 'rem-icon', c)}Send reminder</span></div>` : ''}
    </article>`;
  }

  /* the persistent Android layer: status bar, camera cut-out, gesture area. Rendered once for the phone and once for the X-ray clone. */
  SZ.renderSystem = function (el) {
    el.innerHTML = `<div class="sys__status pre"${xa('sys-status')}><span class="sys__time"${xa('sys-time')}>9:30</span><span class="sys__icons"><span class="xi"${xa('sys-wifi')}>${WIFI}</span><span class="xi"${xa('sys-cell')}>${CELL}</span><span class="xi"${xa('sys-battery')}>${BATT}</span></span></div>
      <i class="sys__cam"${xa('sys-cam')}></i><div class="sys__nav"${xa('sys-nav')}><i class="sys__handle"${xa('sys-handle')}></i></div>`;
    return el;
  };

  SZ.renderScreen = function (el) {
    let y = 144, cards = '';
    SZ.INVOICES.forEach((inv, i) => { SZ.CARD_TOPS[i] = y; cards += card(inv, i, y); y += inv.reminder ? 189 : 130; });
    el.innerHTML = `
      <div class="app-top" data-slot="appbar"${xa('app-top')}>
        <div class="app-bar"${xa('app-bar')}>
          <span class="app-brandbg"${xa('app-brandbg')}><svg viewBox="0 0 66 56" preserveAspectRatio="none" aria-hidden="true"><path d="M0 0H66L47 50Q44.5 56 38 56H0Z"/></svg></span>
          <span class="app-axis"${xa('app-axis')}>${AXIS}</span>
          <span class="app-product"${xa('app-product')}>Invoicing and beyond</span>
          <span class="app-avatar"${xa('app-avatar')}>${SZ.icon('account-circle-fill')}</span>
          <span class="app-menu"${xa('app-menu')}>${SZ.icon('menu-line')}</span>
        </div>
      </div>
      <div class="app-title" data-slot="titlebar"${xa('app-title')}>${I('arrow-left-line', 'title-back')}<h3><span${xa('title-text')}>All Invoices</span></h3>${I('settings-3-line', 'title-settings')}</div>
      <div class="app-list">${cards}</div>
      <span class="app-fab" data-slot="fab"${xa('fab')}>${I('add-line', 'fab-icon')}</span>`;
    return el;
  };
})();
