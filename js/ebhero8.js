/* Hero, EventBeds-style experiment (eventbeds.com).
   Their hero: a city in three depth layers, one huge centred line, price tags on the buildings, and a phone
   peeking up at the bottom. On scroll the phone glides down into the next section and lands between two columns.
   Ours: the city is a skyline of SubZero components (back, middle, front), the price tags are token tags, and the
   phone is the real Axis Bank invoices screen. Replaces js/hero.js in this version of the site. */
(function () {
  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });
  const H = document.documentElement, $ = s => document.querySelector(s), $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const RMQ = matchMedia('(prefers-reduced-motion: reduce)');
  const hero = $('#hero'), head = $('#ebhHead'), sec = $('#ebd'), phone = $('#ebdPhone'), dev = $('#ebdDev'), screenEl = $('#screen'), themeEl = $('#heroTheme');
  const L = { back: $('.ebh-back'), mid: $('.ebh-mid'), front: $('.ebh-front') };
  if (!hero || !sec) return;

  /* ---------- static content ---------- */
  SZ.renderScreen($('#app'));
  SZ.renderSystem($('#sys'));
  $$('[data-ic]').forEach(e => { e.innerHTML = SZ.icon(e.dataset.ic); });
  $('#ctaStart').href = SZ.LINKS.getStarted; $('#ctaComp').href = SZ.LINKS.components;
  $('#ebdCardA').innerHTML = `<a class="card" href="#/start/designers"><span class="hd">${SZ.icon('figma-line')}${SZ.icon('arrow-right-up-line', 'go')}</span><b>For designers</b><span>Figma library setup and design-system guidance.</span></a>`;
  $('#ebdCardB').innerHTML = `<a class="card" href="#/start/developers"><span class="hd">${SZ.icon('code-s-slash-line')}${SZ.icon('arrow-right-up-line', 'go')}</span><b>For developers</b><span>Explore component variants and code examples.</span></a>`;

  /* ---------- the skyline: x and width in % of the layer, h in % of the sky ---------- */
  
  /* the front buildings are real phone-screen components (the same markup the mockup renders), scaled to fit */
  const proto = SZ.renderScreen(document.createElement('div'));
  const real = sel => proto.querySelector(sel).outerHTML.replace(/\sdata-[\w-]+="[^"]*"/g, '');
  const card = real('[data-slot=card-0]');
  const dz = `<div class="dz"><div class="dz-hd">${SZ.icon('figma-line')}<span>Invoice / Card</span><em>Component</em></div><div class="dz-spec"><span><span class="sw"></span>actionPrimary</span><span>radius · glacial 8</span></div><div class="dz-sel"><span class="h a"></span><span class="h b"></span><span class="h c"></span><span class="h d"></span>${card}<b class="dz-size">360 × auto</b></div></div>`;
  const cd = `<div class="cd"><div class="cd-tab"><span>InvoiceCard.tsx</span></div><pre class="cd-pre"><span class="ln">1</span><k>import</k> {Card, Chip, Button} <k>from</k> <em>'@subzero/ui'</em>\n<span class="ln">2</span>\n<span class="ln">3</span>&lt;<t>Card</t> <a>radius</a>=<em>"glacial"</em>&gt;\n<span class="ln">4</span>  &lt;<t>Chip</t> <a>status</a>=<em>"overdue"</em> /&gt;\n<span class="ln">5</span>  &lt;<t>Button</t> <a>tone</a>=<em>"actionPrimary"</em>&gt;\n<span class="ln">6</span>    Send reminder\n<span class="ln">7</span>  &lt;/<t>Button</t>&gt;\n<span class="ln">8</span>&lt;/<t>Card</t>&gt;</pre></div>`;  const FRONT = [
    { x: 9, w: 21, tag: 'Design · Figma', kind: 'dz', html: dz },
    { x: 70, w: 21, tag: 'Code · React', kind: 'cd', html: cd }
  ];
  L.front.innerHTML = FRONT.map(f => `<div class="ebh-b ebh-c ebh-${f.kind}" style="left:${f.x}%;width:${f.w}%"><div class="ebh-app">${f.html}</div></div>`).join('');
  /* tags sit on the front components; placed in the hero so they are not clipped by the layer */
  const tagEls = FRONT.map(f => { const t = document.createElement('div'); t.className = 'ebh-tag'; t.innerHTML = `<span>${f.tag}</span>`; t.setAttribute('aria-hidden', 'true'); L.front.appendChild(t); return t; });
  const link = document.createElement('i'); link.className = 'ebh-link'; link.setAttribute('aria-hidden', 'true'); L.front.appendChild(link);
  const placeTags = () => {
    const cards = $$('.ebh-c', L.front), lr = L.front.getBoundingClientRect();
    /* each component keeps its real 360px width and is scaled to its building; the building takes the component's height */
    const hs = cards.map(c => { const a = c.firstElementChild, k = c.clientWidth / 360; a.style.transform = `scale(${k})`; return a.offsetHeight * k; }), hMax = Math.min(...hs);
    cards.forEach(c => { c.style.height = hMax + 'px'; });
    /* each tag hangs just above its component, like a price tag over a building */
    cards.forEach((c, i) => { const r = c.getBoundingClientRect(); tagEls[i].style.left = (r.left - lr.left) + 'px'; tagEls[i].style.top = (r.top - lr.top - 22) + 'px'; });
    const t0 = tagEls[0].getBoundingClientRect(), t1 = tagEls[1].getBoundingClientRect();
    link.style.left = (t0.right - lr.left + 14) + 'px'; link.style.width = Math.max(0, t1.left - t0.right - 28) + 'px'; link.style.top = (t0.top - lr.top + t0.height / 2) + 'px';
  };

  /* ---------- phone screen theme switch (the site keeps its own theme) ---------- */
  const THEME_IC = { light: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2.2M12 19.3v2.2M2.5 12h2.2M19.3 12h2.2M5.3 5.3l1.6 1.6M17.1 17.1l1.6 1.6M5.3 18.7l1.6-1.6M17.1 6.9l1.6-1.6"/>', dark: '<path d="M20 14.2A8 8 0 0 1 9.8 4a8 8 0 1 0 10.2 10.2z"/>', highcontrast: '<circle cx="12" cy="12" r="8.5"/><path d="M12 3.5a8.5 8.5 0 0 1 0 17z" fill="currentColor"/>' };
  themeEl.innerHTML = '<i class="ind" aria-hidden="true"></i>' + SZ.THEMES.map(t => `<button type="button" data-theme="${t.id}" data-label="${t.label}" aria-label="${t.label}" aria-pressed="false"><svg viewBox="0 0 24 24" aria-hidden="true">${THEME_IC[t.id] || ''}</svg></button>`).join('');
  let screenTheme = SZ.theme ? SZ.theme() : 'light';
  const applyScreen = t => { SZ.THEMES.forEach(x => screenEl.removeAttribute('data-' + x.id)); screenEl.setAttribute('data-' + t, ''); };
  const sync = () => { applyScreen(screenTheme); themeEl.style.setProperty('--i', Math.max(0, SZ.THEMES.findIndex(x => x.id === screenTheme))); $$('button', themeEl).forEach(b => b.setAttribute('aria-pressed', String(b.dataset.theme === screenTheme))); };
  sync();
  document.addEventListener('sz:theme', () => { screenTheme = SZ.theme(); sync(); });
  themeEl.addEventListener('click', e => {
    const btn = e.target.closest('button[data-theme]'); if (!btn || btn.dataset.theme === screenTheme) return;
    const next = btn.dataset.theme; screenTheme = next;
    themeEl.style.setProperty('--i', SZ.THEMES.findIndex(x => x.id === next));
    $$('button', themeEl).forEach(b => b.setAttribute('aria-pressed', String(b === btn)));
    if (RMQ.matches) { applyScreen(next); return; }
    const wipe = document.createElement('div'); wipe.className = 'scr-wipe'; wipe.setAttribute('aria-hidden', 'true'); wipe.setAttribute('data-' + next, ''); screenEl.appendChild(wipe);
    const sb = screenEl.getBoundingClientRect(), bb = btn.getBoundingClientRect();
    const o = `${Math.max(0, Math.min(100, (bb.left + bb.width / 2 - sb.left) / sb.width * 100)).toFixed(1)}% 100%`;
    gsap.timeline({ onComplete: () => wipe.remove() })
      .fromTo(wipe, { clipPath: `circle(0% at ${o})` }, { clipPath: `circle(160% at ${o})`, duration: .55, ease: 'power3.inOut' })
      .add(() => applyScreen(next), '-=.25').to(wipe, { opacity: 0, duration: .35 });
  });

  /* ---------- motion ---------- */
  const lines = $$('h1 .l>span', hero), sub = $$('.ebh-sub .l>span', hero), eye = $('.ebh-eye'), ctas = $$('.ebh-ctas .btn');
  const mm = gsap.matchMedia();
  mm.add({ wide: '(min-width: 981px)', motion: '(prefers-reduced-motion: no-preference)' }, ctx => {
    const { wide, motion } = ctx.conditions;
    placeTags(); requestAnimationFrame(placeTags);
    if (!motion) return;

    /* load: the line rises, the skyline builds back to front, tags pop, the phone comes up from below */
    const intro = gsap.timeline({ paused: true, defaults: { ease: 'power3.out' } })
      .from(eye, { opacity: 0, y: 12, duration: .6 }, 0)
      .from(lines, { yPercent: 110, duration: 1, stagger: .09 }, .05)
      .from(sub, { yPercent: 110, duration: .8 }, .3)
      .from(ctas, { opacity: 0, y: 14, duration: .6, stagger: .08 }, .45)
      .from([L.back, L.mid, L.front], { yPercent: 22, opacity: 0, duration: 1.1, stagger: .12, ease: 'power3.out' }, .15)
      .from(tagEls, { opacity: 0, scale: .6, transformOrigin: '8px 50%', duration: .5, stagger: .08, ease: 'back.out(2)' }, .9)
      .from(dev, { y: 180, opacity: 0, duration: 1.1, ease: 'power3.out' }, .35)
      .from(themeEl, { opacity: 0, duration: .4 }, 1);
    const play = () => intro.play();
    if (!window.__szLoader || window.__szLoader.out) play(); else document.addEventListener('sz:loader-out', play, { once: true });

    /* the landing section's heading and columns reveal as it comes in */
    gsap.from($$('.ebd-h .l>span'), { yPercent: 110, duration: .9, stagger: .1, ease: 'power3.out', scrollTrigger: { trigger: '.ebd-h', start: 'top 68%', toggleActions: 'play none none reverse' } });
    $$('.ebd-col').forEach(col => gsap.from(col.children, { opacity: 0, y: 26, duration: .7, stagger: .08, ease: 'power2.out', scrollTrigger: { trigger: col, start: 'top 80%', toggleActions: 'play none none reverse' } }));

    if (!wide) return;

    /* the skyline parts at different speeds as the hero leaves, so the layers read as depth */
    gsap.timeline({ scrollTrigger: { trigger: hero, start: 'top top', end: 'bottom top', scrub: 1 } })
      .to(head, { y: () => innerHeight * .2, ease: 'none' }, 0)
      .to(L.back, { y: () => innerHeight * .18, ease: 'none' }, 0)
      .to(L.mid, { y: () => innerHeight * .09, ease: 'none' }, 0);

    /* the phone: starts peeking from the bottom of the hero, glides down the page and lands between the columns.
       On screen it first drifts down a little, then rises into place as the page catches up. */
    /* measured from layout, not from the box on screen, which the travel itself turns and moves */
    const docTop = () => { let t = 0, el = phone; while (el) { t += el.offsetTop; el = el.offsetParent; } return t; };
    const startTop = () => innerHeight * .63;
    const settleTop = () => Math.max(var_nav() + 16, (innerHeight - dev.offsetHeight) / 2);
    /* it also turns as it travels: it starts angled in the hero and straightens up as it lands */
    gsap.fromTo(phone, { y: () => startTop() - docTop(), scale: .96 }, {
      y: 0, scale: 1, ease: 'power1.out',
      scrollTrigger: { trigger: hero, start: 'top top', end: () => '+=' + Math.max(200, docTop() - settleTop()), scrub: 1, invalidateOnRefresh: true }
    });

    /* the skyline leans away from the cursor a touch, more for nearer layers (translation only) */
    const qx = ['back', 'mid', 'front'].map((k, i) => gsap.quickTo(L[k], 'x', { duration: .9, ease: 'power3.out' }));
    gsap.set(dev, { transformPerspective: 1200 });
    const qry = gsap.quickTo(dev, 'rotationY', { duration: 1.1, ease: 'power3.out' }), qrx = gsap.quickTo(dev, 'rotationX', { duration: 1.1, ease: 'power3.out' });
    const onMove = e => { const k = e.clientX / innerWidth - .5, j = e.clientY / innerHeight - .5; qx.forEach((q, i) => q(-k * (8 + i * 10))); qry(k * 6); qrx(-j * 4); };
    hero.addEventListener('pointermove', onMove);
    return () => hero.removeEventListener('pointermove', onMove);
  });
  function var_nav() { return parseFloat(getComputedStyle(H).getPropertyValue('--nav-h')) || 64; }
  addEventListener('resize', placeTags);
  addEventListener('load', () => { placeTags(); ScrollTrigger.refresh(); });
})();
