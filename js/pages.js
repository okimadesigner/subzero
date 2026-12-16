/* SubZero 2.0 — Multi-page router, Command Palette & Foundations / Components / Accessibility pages */
(() => {
  'use strict';

  const subRoot = document.querySelector('.sz-subpages');
  if (!subRoot) return;

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mob = () => innerWidth <= 900;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
  const cap = s => s[0].toUpperCase() + s.slice(1);

  let tt;
  const toast = m => {
    const t = $('#tst');
    if (!t) return;
    t.innerHTML = '<svg class="i" style="color:#68EBB2"><use href="#i-check"/></svg>' + m;
    t.classList.add('on');
    clearTimeout(tt);
    tt = setTimeout(() => t.classList.remove('on'), 2000);
  };
  const copy = (txt, label) => {
    try {
      navigator.clipboard.writeText(txt).then(
        () => toast((label || txt) + ' copied'),
        () => toast((label || txt) + ' copied')
      );
    } catch (e) {
      toast((label || txt) + ' copied');
    }
  };

  /* Subpage-only [data-toast] (home .sz-sections [data-toast] is handled by sections.js) */
  subRoot.addEventListener('click', e => {
    const a = e.target.closest('[data-toast]');
    if (a) { e.preventDefault(); toast(a.dataset.toast); }
  });
  document.addEventListener('click', e => {
    const a = e.target.closest('[data-go]');
    if (a) {
      e.preventDefault();
      if (a.dataset.go.startsWith('/')) location.assign(a.dataset.go);
      else location.hash = a.dataset.go;
    }
  });

  /* Reveal observer for subpages */
  const io = new IntersectionObserver(
    es => es.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }),
    { threshold: .15 }
  );
  $$('[data-rv]', subRoot).forEach(el => io.observe(el));

  /* Animated counters in Accessibility header */
  const cio = new IntersectionObserver(
    es => es.forEach(e => {
      if (!e.isIntersecting) return;
      cio.unobserve(e.target);
      const n = +e.target.dataset.count, suf = e.target.dataset.suf || '';
      const t0 = performance.now();
      (function f() {
        const k = cl((performance.now() - t0) / 1400);
        e.target.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))) + (k === 1 ? suf : '');
        if (k < 1) requestAnimationFrame(f);
      })();
    }),
    { threshold: .5 }
  );
  $$('[data-count]', subRoot).forEach(el => {
    if (RM) { el.textContent = el.dataset.count + (el.dataset.suf || ''); return; }
    cio.observe(el);
  });

  /* Segmented control helper */
  const segPlaces = [];
  function seg(el, onPick) {
    if (!el) return () => {};
    const ind = el.querySelector('.ind'), bs = [...el.querySelectorAll('button')];
    const place = () => {
      const b = bs.find(x => x.getAttribute('aria-pressed') === 'true');
      if (!b || !b.offsetWidth) return;
      ind.style.left = b.offsetLeft + 'px';
      ind.style.width = b.offsetWidth + 'px';
      ind.style.top = b.offsetTop + 'px';
    };
    bs.forEach(b => b.addEventListener('click', () => {
      bs.forEach(x => x.setAttribute('aria-pressed', x === b));
      place();
      onPick(b);
    }));
    addEventListener('resize', place);
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(place);
    place();
    segPlaces.push(place);
    return place;
  }

  /* ---------- Foundations ---------- */
  const CG = [
    ['Action', [['Primary', 'action-primary', { light: '#97144D', dark: '#ED1164', hc: '#68EBB2' }], ['Secondary', 'action-secondary', { light: '#ED1164', dark: '#ED1164', hc: '#68EBB2' }], ['Tertiary', 'action-tertiary', { light: '#0C746C', dark: '#0C746C', hc: '#68EBB2' }]]],
    ['Support', [['Positive', 'support-positive', '#278829'], ['Negative', 'support-negative', '#EB0000'], ['Warning', 'support-warning', '#D84008']]],
    ['Neutral', [['Text', 'neutral-text', { light: '#282828', dark: '#FFFFFF', hc: '#FFFFFF' }], ['Text secondary', 'neutral-text-secondary', { light: '#575757', dark: '#C9C9C9', hc: '#FFFFFF' }], ['Text tertiary', 'neutral-text-tertiary', { light: '#6E6E6E', dark: '#A8A8A8', hc: '#FFFFFF' }], ['Border', 'neutral-border', { light: '#D0D0D0', dark: '#474747', hc: '#FFFFFF' }], ['Surface', 'neutral-surface', { light: '#F9F9F9', dark: '#000000', hc: '#000000' }], ['Background', 'neutral-background', { light: '#FFFFFF', dark: '#000000', hc: '#000000' }]]],
    ['Tints', [['Grey tint', 'tint-grey', { light: '#F1F4F7', dark: '#282828', hc: '#000000' }], ['Teal tint', 'tint-teal', '#EBF9F8'], ['Blue tint', 'tint-blue', { light: '#EBF0F9', dark: '#282828', hc: '#000000' }], ['Purple tint', 'tint-purple', '#F4EBF9'], ['Yellow tint', 'tint-yellow', '#F9F6EB']]]
  ];
  let cth = 'light';
  const hexOf = v => typeof v === 'string' ? v : v[cth];
  const drawSw = () => {
    const swg = $('#swg');
    if (!swg) return;
    swg.innerHTML = CG.map(([g, items]) => `<div class="swgp"><h4>${g}</h4><div class="swr">${items.map(([n, t, v]) => {
      const hx = hexOf(v);
      return `<button class="swc" data-t="$sz-colour-${t}"><div class="c" style="background:${hx}${hx === '#000000' || hx === '#FFFFFF' ? ';box-shadow:inset 0 -1px 0 var(--line)' : ''}"><em>Copy</em></div><div class="d"><b>${n}</b><code>$sz-colour-${t}</code><span class="hx">${hx}</span></div></button>`;
    }).join('')}</div></div>`).join('');
  };
  drawSw();
  $('#swg').addEventListener('click', e => { const b = e.target.closest('.swc'); if (b) copy(b.dataset.t); });
  seg($('#cth'), b => { cth = b.dataset.v; drawSw(); });

  const TS = [['Display', 'display', 76, 1.1, 900], ['Heading large', 'heading-l', 56, 1.1, 900], ['Heading medium', 'heading-m', 40, 1.3, 900], ['Heading small', 'heading-s', 28, 1.3, 700], ['Title', 'title', 20, 1.3, 700], ['Body large', 'body-l', 18, 1.5, 400], ['Body', 'body', 16, 1.5, 400], ['Caption', 'caption', 13, 1.5, 400]];
  let tsK = 1;
  const drawTs = () => {
    const txt = ($('#ttest').value || 'Send ₹25,000 to Pranav').replace(/</g, '&lt;');
    $('#tscale').innerHTML = TS.map(([n, t, s, l, w]) => `<div class="trow"><div class="m"><b>${n}</b><code>$sz-type-${t}</code><span>${Math.round(s * tsK)} / ${l}x · ${w}</span></div><div class="s" style="font-size:${Math.min(s * tsK, s > 40 ? 64 : 200)}px;line-height:${l};font-weight:${w};letter-spacing:${s >= 40 ? '-.03em' : '0'}">${txt}</div></div>`).join('') + '<div class="trow" style="display:block"><p class="fnote" style="margin:0">Display text is scaled down to fit this preview.</p></div>';
  };
  drawTs();
  $('#ttest').addEventListener('input', drawTs);
  seg($('#tsz'), b => { tsK = +b.dataset.v; drawTs(); });

  /* Spacing temperature */
  const SP = [['zero', 0], ['deepfreeze', 2], ['quickfreeze', 4], ['gelid', 6], ['glacial', 8], ['frostbite', 12], ['bittercold', 16], ['cool', 20], ['mild', 24], ['pleasant', 28], ['warm', 32], ['tepid', 36], ['tropical', 40], ['hot', 44], ['blazing', 48], ['molten', 64], ['superheated', 80], ['meltdown', 96], ['whitehot', 112], ['plasma', 128]];
  const lad = $('#ladder');
  lad.innerHTML = SP.map(([n, v], i) => `<button style="height:${10 + v * 1.35}px" data-i="${i}" aria-label="${n}, ${v} pixels"><span>${n}</span></button>`).join('');
  let ti = -1;
  const tpin = $('#tpin'), temp = $('#temp');
  const mixc = (a, b, k) => `rgb(${a.map((v, j) => Math.round(v + (b[j] - v) * k)).join(',')})`;
  const isLightTheme = () => !document.documentElement.hasAttribute('data-dark') && !document.documentElement.hasAttribute('data-highcontrast') && document.documentElement.dataset.sz !== 'dark' && document.documentElement.dataset.sz !== 'hc';
  const setT = i => {
    if (i === ti) return;
    ti = i;
    const [n, v] = SP[i];
    const nm = $('#tnm');
    if (RM) {
      nm.textContent = n;
      nm.classList.remove('flip');
    } else {
      nm.classList.add('flip');
      setTimeout(() => { nm.textContent = n; nm.classList.remove('flip'); }, 160);
    }
    $('#ttok').textContent = '$sz-spacing-' + n;
    const k = mob() ? 1.9 : Math.min(2.8, (innerHeight * .42) / 128);
    const s = Math.max(4, v * k);
    $('#sq').style.width = s + 'px';
    $('#sq').style.height = s + 'px';
    $('#sqd').textContent = v + ' px';
    $$('#ladder button').forEach((b, j) => b.classList.toggle('on', j === i));
    $('#trange').value = i; SZ.fill($('#trange'));
    if (isLightTheme()) {
      const p = i / 19;
      tpin.style.background = p < .5 ? mixc([235, 240, 249], [255, 255, 255], p * 2) : mixc([255, 255, 255], [249, 246, 235], (p - .5) * 2);
    } else {
      tpin.style.background = '';
    }
  };
  setT(0);
  $('#tcp').addEventListener('click', () => copy('$sz-spacing-' + SP[ti][0]));
  $('#trange').addEventListener('input', e => setT(+e.target.value));
  lad.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const i = +b.dataset.i;
    if (mob() || RM) { setT(i); return; }
    const r = temp.getBoundingClientRect(), top = scrollY + r.top, len = temp.offsetHeight - innerHeight;
    scrollTo({ top: top + len * (i + .5) / 20, behavior: 'smooth' });
  });
  document.addEventListener('sz:theme', () => { const i = ti; ti = -1; setT(Math.max(0, i)); });

  /* Corner radius */
  const RAD = [['zero', 0], ['deepfreeze', 2], ['quickfreeze', 4], ['gelid', 6], ['glacial', 8], ['frostbite', 12], ['bittercold', 16], ['cool', 20], ['mild', 24], ['pleasant', 28], ['pill', 999]];
  const setR2 = i => {
    const [n, v] = RAD[i];
    $('#rs2').style.borderRadius = (v === 999 ? 90 : v * 2) + 'px';
    $('#rbl').textContent = `${n} · ${v === 999 ? '999' : v}px`;
    $('#rtok').textContent = '$sz-radius-' + n;
    $('#rr2').value = i; SZ.fill($('#rr2'));
    $$('#rtiles .rt').forEach((t, j) => t.classList.toggle('on', j === i));
  };
  $('#rtiles').innerHTML = RAD.map(([n, v], i) => `<button class="rt" data-i="${i}"><i style="border-top-left-radius:${v === 999 ? 44 : Math.min(44, v * 1.5)}px"></i><b>${n}</b><span>${v === 999 ? '999' : v}px</span></button>`).join('');
  $('#rtiles').addEventListener('click', e => { const b = e.target.closest('.rt'); if (b) setR2(+b.dataset.i); });
  $('#rr2').addEventListener('input', e => setR2(+e.target.value));
  $('#rcp').addEventListener('click', () => copy($('#rtok').textContent));
  setR2(4);

  /* Border */
  const BD = [['zero', 0, 'No stroke. Separate with space or colour instead.'], ['hairline', 1, 'Dividers, list rows and card edges.'], ['mildfreeze', 1.5, 'Inputs and outlined buttons.'], ['deepfreeze', 2, 'Selected chips, tiles and tabs.'], ['focus', 2.5, 'Focus rings, always in the action colour.']];
  $('#btiles').innerHTML = BD.map(([n, v, d]) => `<button class="bt" data-t="$sz-border-${n}"><div class="bx" style="border-width:${v}px;${n === 'focus' ? 'border-color:var(--pink)' : ''}${v === 0 ? ';background:var(--bg2)' : ''}">${v}px</div><b>${cap(n)}</b><code>$sz-border-${n}</code><small>${d}</small></button>`).join('');
  $('#btiles').addEventListener('click', e => { const b = e.target.closest('.bt'); if (b) copy(b.dataset.t); });

  /* Elevation */
  const EV = [['zero', 0, 'Flat. Sits on the page.'], ['arctic', 1, 'Cards and list rows.'], ['rapidfreeze', 3, 'Raised cards and sticky bars.'], ['icebite', 9, 'Menus, sheets and dialogs.']];
  const shad = dp => dp ? `0 ${dp * 1.2 + 1}px ${dp * 3 + 3}px rgba(40,40,40,${.1 + dp * .012}), 0 ${dp * .4}px ${dp}px rgba(40,40,40,.06)` : 'none';
  $('#etiles').innerHTML = EV.map(([n, dp, d]) => `<button class="et" data-t="$sz-elevation-${n}" style="box-shadow:${shad(dp)};transform:translateY(${-dp * 1.6}px)${dp ? '' : ';border:1px solid #E6E6E6'}"><b>${dp}dp</b><div><code>$sz-elevation-${n}</code><small style="display:block;margin-top:4px">${d}</small></div></button>`).join('');
  $('#etiles').addEventListener('click', e => { const b = e.target.closest('.et'); if (b) copy(b.dataset.t); });

  /* ---------- Components ---------- */
  const CL = [
    ['Button', 'actions', 'Primary, secondary and tertiary actions'], ['Button group', 'actions', 'Two or three actions side by side'], ['Hyperlink', 'actions', 'Inline links in text'], ['Chip', 'actions', 'Filters and quick choices'],
    ['Input field', 'inputs', 'Text entry with label and help'], ['Amount input', 'inputs', 'Rupee amounts with words below'], ['Search', 'inputs', 'Find within a list or the app'], ['Checkbox', 'inputs', 'Pick any number of options'], ['Radio button', 'inputs', 'Pick exactly one option'], ['Switch', 'inputs', 'Turn a setting on or off'], ['Toggle', 'inputs', 'Switch between two views'], ['Slider', 'inputs', 'Choose a value in a range'], ['Date picker', 'inputs', 'Pick a date or a range'], ['File uploader', 'inputs', 'Add documents and photos'], ['Segmented control', 'inputs', 'Switch between related views'],
    ['App bar', 'navigation', 'Title and actions at the top'], ['Header', 'navigation', 'Page title with context'], ['Bottom navigation', 'navigation', 'Main sections of the app'], ['Side navigation', 'navigation', 'Sections on larger screens'], ['Tabs', 'navigation', 'Switch content in place'], ['Breadcrumb', 'navigation', 'Show where you are'], ['Menu', 'navigation', 'A list of actions'],
    ['Toast', 'feedback', 'Short confirmation that goes away'], ['Tooltip', 'feedback', 'A hint on press or hover'], ['Dialog', 'feedback', 'Ask before something important'], ['Bottom sheet', 'feedback', 'Extra options from below'], ['Loaders', 'feedback', 'Show that something is working'], ['Progress tracker', 'feedback', 'Steps in a longer journey'], ['Onboarding and coachmark', 'feedback', 'Point out what is new'],
    ['Cards', 'data', 'Group related content'], ['List row', 'data', 'One item in a list'], ['Data tables', 'data', 'Rows of numbers you can sort'], ['Avatar', 'data', 'A person or a business'], ['Badge', 'data', 'Counts and alerts'], ['Tag', 'data', 'Status at a glance'], ['Bank logos', 'data', 'Logos for every partner bank'], ['Accordion', 'data', 'Show and hide detail'], ['Carousel', 'data', 'Swipe through offers'], ['Content slider', 'data', 'Step through short content'], ['Divider', 'data', 'Separate groups']
  ];
  const ln = (w, c) => `<div class="xln" style="width:${w}px${c ? ';background:' + c : ''}"></div>`;
  const PV = {
    'Button': `<div class="xv" style="flex-direction:column"><div class="xb">Continue</div><div class="xb o">Cancel</div></div>`,
    'Button group': `<div class="xv"><div class="xb o">Back</div><div class="xb">Continue</div></div>`,
    'Hyperlink': `<div class="xv" style="font:400 14px Lato;color:#282828">Read the <span style="color:#97144D;font-weight:700;text-decoration:underline">terms</span> first</div>`,
    'Chip': `<div class="xv"><div class="xc on">All</div><div class="xc">UPI</div><div class="xc">Cards</div></div>`,
    'Input field': `<div class="xv"><div class="xin">Mobile number<b>98765 43210</b></div></div>`,
    'Amount input': `<div class="xv" style="flex-direction:column;align-items:flex-start;gap:4px"><span style="font:700 11px Lato;color:#575757">Amount</span><b style="font:900 28px Lato;border-bottom:2.5px solid #97144D;padding-bottom:2px">₹25,000</b><span style="font:400 11px Lato;color:#6E6E6E">Twenty five thousand rupees</span></div>`,
    'Search': `<div class="xv"><div class="xin" style="flex-direction:row;align-items:center;justify-content:flex-start;gap:8px;border-radius:999px"><svg class="i" style="width:16px;height:16px"><use href="#i-search"/></svg>Search payees</div></div>`,
    'Checkbox': `<div class="xv" style="flex-direction:column;align-items:flex-start;gap:10px"><div style="display:flex;gap:10px;align-items:center;font:700 13px Lato"><span class="xcb">✓</span>Savings</div><div style="display:flex;gap:10px;align-items:center;font:700 13px Lato"><span class="xcb off"></span>Current</div></div>`,
    'Radio button': `<div class="xv" style="flex-direction:column;align-items:flex-start;gap:10px"><div style="display:flex;gap:10px;align-items:center;font:700 13px Lato"><span class="xrd"></span>Monthly</div><div style="display:flex;gap:10px;align-items:center;font:700 13px Lato"><span class="xrd off"></span>Yearly</div></div>`,
    'Switch': `<div class="xv" style="gap:14px"><span class="xsw"></span><span class="xsw off"></span></div>`,
    'Toggle': `<div class="xv"><div style="display:flex;padding:3px;border-radius:999px;background:#fff;border:1px solid #E6E6E6"><span class="xc on" style="border:0">List</span><span class="xc" style="border:0;background:none">Grid</span></div></div>`,
    'Slider': `<div class="xv" style="width:180px;height:24px"><div style="position:absolute;left:0;right:0;top:10px;height:4px;border-radius:2px;background:#D0D0D0"></div><div style="position:absolute;left:0;width:60%;top:10px;height:4px;border-radius:2px;background:#97144D"></div><div style="position:absolute;left:calc(60% - 11px);top:1px;width:22px;height:22px;border-radius:50%;background:#fff;border:2.5px solid #97144D"></div></div>`,
    'Date picker': `<div class="xv"><div style="display:grid;grid-template-columns:repeat(7,18px);gap:4px;padding:10px;background:#fff;border-radius:12px;font:700 10px Lato;text-align:center">${Array.from({ length: 21 }, (_, i) => `<span style="height:18px;line-height:18px;border-radius:50%;${i === 9 ? 'background:#97144D;color:#fff' : ''}">${i + 1}</span>`).join('')}</div></div>`,
    'File uploader': `<div class="xv"><div style="width:170px;height:84px;border:2px dashed #D0D0D0;border-radius:12px;display:grid;place-items:center;font:700 12px Lato;color:#575757;background:#fff">+ Add PAN card</div></div>`,
    'Segmented control': `<div class="xv"><div style="display:flex;padding:3px;border-radius:999px;background:#fff;border:1px solid #E6E6E6;gap:2px"><span class="xc" style="border:0;background:#97144D;color:#fff">Day</span><span class="xc" style="border:0;background:none">Week</span><span class="xc" style="border:0;background:none">Month</span></div></div>`,
    'App bar': `<div class="xph" style="margin-top:44px"><div style="height:40px;display:flex;align-items:center;gap:8px;padding:0 10px;border-bottom:1px solid #EEE;font:700 12px Lato"><svg class="i" style="width:16px;height:16px"><use href="#i-back"/></svg>Send money</div></div>`,
    'Header': `<div class="xv" style="flex-direction:column;align-items:flex-start;gap:6px"><b style="font:900 20px Lato">Your accounts</b>${ln(140)}</div>`,
    'Bottom navigation': `<div class="xph" style="margin-top:20px"><div style="position:absolute;left:0;right:0;bottom:0;height:34px;border-top:1px solid #EEE;display:flex;justify-content:space-around;align-items:center">${[1, 0, 0, 0].map(o => `<i style="width:14px;height:14px;border-radius:4px;background:${o ? '#97144D' : '#D0D0D0'}"></i>`).join('')}</div></div>`,
    'Side navigation': `<div class="xv" style="width:180px;height:110px;background:#fff;border-radius:12px;justify-content:flex-start;align-items:stretch;overflow:hidden"><div style="width:62px;background:#F9F9F9;padding:10px 8px;display:flex;flex-direction:column;gap:8px">${ln(40, '#97144D')}${ln(36)}${ln(42)}${ln(30)}</div><div style="padding:12px;display:flex;flex-direction:column;gap:8px">${ln(80)}${ln(60)}</div></div>`,
    'Tabs': `<div class="xv" style="gap:16px;font:700 13px Lato;color:#6E6E6E"><span style="color:#282828;border-bottom:2.5px solid #97144D;padding-bottom:6px">Savings</span><span style="padding-bottom:8px">Credit</span><span style="padding-bottom:8px">Loans</span></div>`,
    'Breadcrumb': `<div class="xv" style="font:700 12px Lato;color:#6E6E6E;gap:6px">Home <span>/</span> Cards <span>/</span> <span style="color:#282828">Limits</span></div>`,
    'Menu': `<div class="xv"><div class="xcard" style="gap:12px;padding:14px">${['Download statement', 'Share', 'Report'].map(t => `<span style="font:700 12px Lato">${t}</span>`).join('')}</div></div>`,
    'Toast': `<div class="xv"><div style="padding:10px 14px;border-radius:10px;background:#282828;color:#fff;font:700 12px Lato;display:flex;gap:8px;align-items:center"><span style="color:#68EBB2">✓</span>Payee added</div></div>`,
    'Tooltip': `<div class="xv" style="flex-direction:column;gap:6px"><div style="padding:7px 10px;border-radius:8px;background:#282828;color:#fff;font:700 11px Lato;position:relative">IFSC is on your cheque</div><span style="width:22px;height:22px;border-radius:50%;border:2px solid #575757;display:grid;place-items:center;font:900 12px Lato;color:#575757">i</span></div>`,
    'Dialog': `<div class="xv"><div class="xcard" style="width:180px;gap:9px"><b style="font:900 13px Lato">Cancel this payment?</b>${ln(140)}${ln(100)}<div style="display:flex;gap:6px;justify-content:flex-end;margin-top:4px"><span class="xb t" style="height:24px;padding:0 6px;font-size:10px">No</span><span class="xb" style="height:24px;padding:0 10px;font-size:11px">Yes</span></div></div></div>`,
    'Bottom sheet': `<div class="xph" style="margin-top:20px;background:#E9E9E9"><div style="position:absolute;left:0;right:0;bottom:0;height:76px;background:#fff;border-radius:14px 14px 0 0;padding:14px 12px;display:flex;flex-direction:column;gap:8px"><i style="align-self:center;width:28px;height:4px;border-radius:2px;background:#D0D0D0;margin-top:-6px"></i>${ln(80)}${ln(60)}</div></div>`,
    'Loaders': `<div class="xv" style="gap:18px"><span style="width:34px;height:34px;border-radius:50%;border:3.5px solid #E6E6E6;border-top-color:#97144D;animation:sz-spin 1s linear infinite"></span><span style="display:flex;gap:5px">${[0, 1, 2].map(i => `<i style="width:9px;height:9px;border-radius:50%;background:#97144D;opacity:${1 - i * .3}"></i>`).join('')}</span></div>`,
    'Progress tracker': `<div class="xv" style="gap:0">${[1, 1, 0, 0].map((d, i) => `${i ? `<i style="width:26px;height:3px;background:${d ? '#97144D' : '#D0D0D0'}"></i>` : ''}<span style="width:22px;height:22px;border-radius:50%;background:${d ? '#97144D' : '#fff'};border:2px solid ${d ? '#97144D' : '#D0D0D0'};color:#fff;font:900 11px Lato;display:grid;place-items:center">${d ? '✓' : ''}</span>`).join('')}</div>`,
    'Onboarding and coachmark': `<div class="xv" style="flex-direction:column;gap:8px"><span style="width:40px;height:40px;border-radius:50%;box-shadow:0 0 0 4px #ED1164,0 0 0 600px rgba(0,0,0,.35);background:#fff"></span><div style="padding:8px 10px;border-radius:10px;background:#fff;font:700 11px Lato;position:relative;z-index:1">New: scan to pay</div></div>`,
    'Cards': `<div class="xv"><div class="xcard"><div style="height:44px;border-radius:8px;background:linear-gradient(120deg,#97144D,#ED1164)"></div>${ln(110)}${ln(70)}</div></div>`,
    'List row': `<div class="xv" style="flex-direction:column;gap:0;background:#fff;border-radius:12px;padding:4px 12px;width:190px">${['R', 'A'].map((c, i) => `<div style="display:flex;gap:10px;align-items:center;padding:8px 0;width:100%;${i ? '' : 'border-bottom:1px solid #EEE'}"><span class="xav" style="width:28px;height:28px;font-size:11px">${c}</span><div style="display:flex;flex-direction:column;gap:5px">${ln(80)}${ln(50)}</div></div>`).join('')}</div>`,
    'Data tables': `<div class="xv"><div style="background:#fff;border-radius:10px;padding:8px 10px;display:grid;grid-template-columns:60px 60px 40px;gap:8px;font:700 10px Lato;color:#6E6E6E">${['Date', 'Payee', '₹'].map(t => `<span>${t}</span>`).join('')}${Array.from({ length: 9 }, (_, i) => ln(i % 3 === 2 ? 30 : 50)).join('')}</div></div>`,
    'Avatar': `<div class="xv"><span class="xav">RS</span><span class="xav" style="background:#F4EBF9;color:#97144D">AK</span><span class="xav" style="background:#282828;color:#fff">+3</span></div>`,
    'Badge': `<div class="xv"><span style="position:relative;width:36px;height:36px;border-radius:10px;background:#fff;display:grid;place-items:center"><svg class="i" style="width:18px;height:18px"><use href="#i-wallet"/></svg><b style="position:absolute;right:-6px;top:-6px;min-width:18px;height:18px;border-radius:9px;background:#ED1164;color:#fff;font:900 10px Lato;display:grid;place-items:center">3</b></span></div>`,
    'Tag': `<div class="xv"><span class="xtag">Paid</span><span class="xtag" style="background:#F9F6EB;color:#8A5A00">Pending</span><span class="xtag" style="background:#FDEBEB;color:#B00000">Failed</span></div>`,
    'Bank logos': `<div class="xv" style="gap:8px">${['#97144D', '#0C5BC7', '#E06B00', '#0C746C'].map(c => `<span style="width:34px;height:34px;border-radius:50%;background:#fff;display:grid;place-items:center"><i style="width:18px;height:18px;border-radius:5px;background:${c}"></i></span>`).join('')}</div>`,
    'Accordion': `<div class="xv" style="flex-direction:column;gap:0;background:#fff;border-radius:12px;width:180px;padding:0 12px">${['Fees', 'Limits'].map((t, i) => `<div style="width:100%;padding:11px 0;display:flex;justify-content:space-between;font:700 12px Lato;${i ? '' : 'border-bottom:1px solid #EEE'}">${t}<span>${i ? '+' : '−'}</span></div>`).join('')}</div>`,
    'Carousel': `<div class="xv" style="gap:8px;transform:scale(.92) translateX(30px)">${['#97144D', '#0C746C', '#ED1164'].map(c => `<div style="flex:none;width:110px;height:70px;border-radius:12px;background:${c}"></div>`).join('')}</div>`,
    'Content slider': `<div class="xv" style="flex-direction:column;gap:10px"><div class="xcard" style="width:160px">${ln(110)}${ln(80)}</div><div style="display:flex;gap:5px"><i style="width:16px;height:6px;border-radius:3px;background:#97144D"></i><i style="width:6px;height:6px;border-radius:3px;background:#D0D0D0"></i><i style="width:6px;height:6px;border-radius:3px;background:#D0D0D0"></i></div></div>`,
    'Divider': `<div class="xv" style="flex-direction:column;gap:12px;width:170px">${ln(120)}<i style="width:100%;height:1px;background:#B0B0B0"></i>${ln(90)}</div>`
  };
  let ccat = 'all';
  const CATS = ['actions', 'inputs', 'navigation', 'feedback', 'data'];
  $('#cgrid').innerHTML = CL.map(([n, c, d]) => `<button class="cc" data-c="${c}" data-n="${n.toLowerCase()}" ${n === 'Button' ? 'data-go="/button-pilot/"' : `data-toast="Opening ${n}"`}><div class="cpv">${PV[n] || ''}</div><div class="cb"><div class="row"><b>${n}</b></div><small>${d}</small></div></button>`).join('');
  const cfilter = () => {
    const q = $('#cq').value.trim().toLowerCase();
    let n = 0;
    $$('.cc', subRoot).forEach(c => {
      const ok = (ccat === 'all' || c.dataset.c === ccat) && (!q || c.dataset.n.includes(q));
      c.classList.toggle('hid', !ok);
      if (ok) n++;
    });
    $('#cnone').style.display = n ? 'none' : 'block';
  };
  function setCat(c) {
    ccat = CATS.includes(c) ? c : 'all';
    $$('#cflt button').forEach(b => b.setAttribute('aria-pressed', b.dataset.c === ccat));
    cfilter();
    const on = $('#cflt button[aria-pressed=true]');
    if (on) requestAnimationFrame(() => centerChip(on));
  }
  /* Distance from the viewport top to where the grid should start: site nav + sticky filter bar + a little air */
  const gridOff = () => {
    const sn = $('.sz-page.on .subnav');
    return (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--nav-h')) || 64) + (sn ? sn.offsetHeight : 62) + 20;
  };
  /* Bring the filtered grid into view when a category is picked from further down the page */
  const showGrid = () => {
    const g = $('#cgrid'), top = g.getBoundingClientRect().top, off = gridOff();
    if (top < off - 10 || top > innerHeight * .6) scrollTo({ top: top + scrollY - off, behavior: RM ? 'auto' : 'smooth' });
  };
  $$('#cflt button').forEach(b => {
    const k = b.dataset.c;
    b.querySelector('i').textContent = k === 'all' ? CL.length : CL.filter(x => x[1] === k).length;
    b.addEventListener('click', () => {
      history.replaceState(null, '', k === 'all' ? '#/components' : '#/components/' + k);
      setCat(k);
      showGrid();
    });
  });
  $('#cq').addEventListener('input', cfilter);

  /* Button playground */
  const ST = { variant: 'primary', size: 'large', state: 'default', icon: 'none', label: 'Continue' };
  let prevCode = [], ctab = 'react';
  const VERBS = ['add', 'apply', 'book', 'buy', 'cancel', 'change', 'check', 'choose', 'close', 'confirm', 'continue', 'copy', 'create', 'download', 'edit', 'enable', 'explore', 'find', 'get', 'go', 'invest', 'learn', 'log', 'make', 'manage', 'open', 'pay', 'proceed', 'read', 'recharge', 'remove', 'request', 'retry', 'review', 'save', 'see', 'select', 'send', 'set', 'share', 'show', 'sign', 'start', 'submit', 'top', 'track', 'transfer', 'try', 'update', 'upload', 'verify', 'view', 'withdraw'];
  const pbtn = $('#pbtn');
  function pgRender(flash = true) {
    const lab = ST.label.trim() || 'Continue';
    pbtn.className = `szb v-${ST.variant} s-${ST.size} st-${ST.state}`;
    const ic = `<svg class="i" style="width:1.1em;height:1.1em"><use href="#i-arrow"/></svg>`;
    pbtn.innerHTML = (ST.icon === 'leading' ? ic.replace('i-arrow', 'i-wallet') : '') + `<span>${lab.replace(/</g, '&lt;')}</span>` + (ST.icon === 'trailing' ? ic : '');
    $('#selnm').textContent = `Button / ${cap(ST.variant)} / ${cap(ST.size)}`;
    requestAnimationFrame(() => setTimeout(() => { $('#selsz').textContent = `W ${Math.round(pbtn.offsetWidth)} × H ${Math.round(pbtn.offsetHeight)}`; }, 360));
    const L = [];
    if (ctab === 'react') {
      L.push(`<span class="cm">// Button configuration</span>`, `<span class="tg">import</span> { Button } <span class="tg">from</span> <span class="sv">'@am92/react-design-system'</span>;`, '', `<span class="tg">&lt;Button</span>`, `  <span class="at">variant</span>=<span class="sv">"${ST.variant}"</span>`, `  <span class="at">size</span>=<span class="sv">"${ST.size}"</span>`);
      if (ST.icon !== 'none') L.push(`  <span class="at">icon</span>=<span class="sv">"${ST.icon === 'leading' ? 'wallet-3-line' : 'arrow-right-line'}"</span>`, `  <span class="at">iconPosition</span>=<span class="sv">"${ST.icon}"</span>`);
      if (ST.state === 'disabled') L.push(`  <span class="at">disabled</span>`);
      if (ST.state === 'pressed') L.push(`  <span class="cm">// pressed is a visual state, set on touch</span>`);
      L.push(`<span class="tg">&gt;</span>`, `  ${lab.replace(/</g, '&lt;')}`, `<span class="tg">&lt;/Button&gt;</span>`);
    } else {
      const sz = { large: [56, 'mild', '24px', 18], medium: [48, 'mild', '24px', 16], small: [36, 'bittercold', '16px', 14] }[ST.size];
      const bg = ST.state === 'disabled' ? 'neutral-disabled' : ST.variant === 'primary' ? 'action-primary' : 'surface';
      L.push(`<span class="cm">/* ${cap(ST.variant)} · ${cap(ST.size)} · ${cap(ST.state)} */</span>`, `<span class="at">.sz-button</span> {`, `  <span class="at">background</span>: <span class="sv">var(--sz-colour-${bg})</span>;`, `  <span class="at">color</span>: <span class="sv">var(--sz-colour-${ST.variant === 'primary' && ST.state !== 'disabled' ? 'text-on-action' : 'action-primary'})</span>;`, `  <span class="at">height</span>: <span class="sv">${sz[0]}px</span>;`, `  <span class="at">padding-inline</span>: <span class="sv">var(--sz-spacing-${sz[1]})</span>; <span class="cm">/* ${sz[2]} */</span>`, `  <span class="at">border-radius</span>: <span class="sv">var(--sz-radius-frostbite)</span>; <span class="cm">/* 12px */</span>`, `  <span class="at">gap</span>: <span class="sv">var(--sz-spacing-glacial)</span>; <span class="cm">/* 8px */</span>`, `  <span class="at">font</span>: <span class="sv">700 ${sz[3]}px Lato</span>;`);
      if (ST.variant === 'secondary') L.push(`  <span class="at">border</span>: <span class="sv">var(--sz-border-mildfreeze) solid var(--sz-colour-action-primary)</span>;`);
      if (ST.variant === 'tertiary') L.push(`  <span class="at">text-transform</span>: <span class="sv">uppercase</span>; <span class="cm">/* tertiary only */</span>`);
      L.push('}');
    }
    $('#code').innerHTML = L.map((l, i) => `<span class="ln${flash && prevCode.length && prevCode[i] !== l ? ' fl' : ''}">${l || ' '}</span>`).join('');
    prevCode = L;
    requestAnimationFrame(() => requestAnimationFrame(() => $$('#code .fl').forEach(x => x.classList.remove('fl'))));
    const w = lab.split(/\s+/)[0].toLowerCase(), li = $('#lint');
    let m = '';
    if (/!/.test(lab)) m = 'Save exclamation marks for success screens';
    else if (lab === lab.toUpperCase() && /[A-Z]/.test(lab) && ST.variant !== 'tertiary') m = 'Use sentence case. Caps are only for tertiary buttons';
    else if (!VERBS.includes(w)) m = 'Start the label with a verb, like "Pay now"';
    else if (lab.length > 20) m = 'Keep button labels short';
    li.className = 'lint' + (m ? ' bad' : '');
    li.innerHTML = m ? '⚠ ' + m : '✓ Follows the content rules';
  }
  $$('.props .ch', subRoot).forEach(g => g.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    g.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', x === b));
    ST[g.dataset.p] = b.dataset.v;
    pgRender();
  }));
  $('#blab').addEventListener('input', e => { ST.label = e.target.value; pgRender(); });
  $$('.ctabs [data-c]', subRoot).forEach(b => b.addEventListener('click', () => {
    $$('.ctabs [data-c]', subRoot).forEach(x => x.setAttribute('aria-pressed', x === b));
    ctab = b.dataset.c;
    prevCode = [];
    pgRender(false);
  }));
  $('#ccp').addEventListener('click', () => copy($('#code').innerText, 'Code'));
  pgRender(false);

  /* ---------- Accessibility ---------- */
  const CK = [
    ['Contrast', 'Use a contrast ratio of at least 4.5:1 for text and 3:1 for icons and controls.'],
    ['Labels', 'Give controls clear names that communicate their purpose.'],
    ['Keyboard', 'Keep interaction available by keyboard and preserve a logical focus order.'],
    ['Touch size', 'Use a minimum recommended target of 48 by 48px.'],
    ['Text size', 'Let layouts adapt to the available text sizes without clipping content.']
  ];
  $('#cov').innerHTML = CK.map(([t, d], i) => `<article class="gd"><div class="gi">${String(i + 1).padStart(2, '0')}</div><h3>${t}</h3><p class="rule">${d}</p></article>`).join('');

  const GD = [
    ['01', 'Colour contrast', 'Aim for 4.5:1 for text and 3:1 for large text, icons and controls.', 'Check every theme, not just light.', 'Use colour tokens, never raw hex values.'],
    ['02', 'Touch targets', 'Use targets of at least 48 by 48px, with 8px between targets.', 'Pad small icons up to the full target.', 'Set min-width and min-height on the hit area.'],
    ['03', 'Screen reader labels', 'Every control says what it is, what state it is in and what it does.', 'Write the label in the spec, even for icon buttons.', 'Use aria-label on icon buttons and announce changes.'],
    ['04', 'Keyboard and focus', 'Support keyboard interaction in a logical focus order.', 'Show the focus ring in your specs.', 'Keep DOM order the same as visual order.'],
    ['05', 'Text size', 'Let layouts adapt to all three text sizes without clipping content.', 'Test the longest string at Aa++.', 'Size text in rem and let containers grow.'],
    ['06', 'Motion', 'Motion explains a change. It never blocks or distracts.', 'Keep transitions short and purposeful.', 'Respect prefers-reduced-motion.']
  ];
  $('#gdg').innerHTML = GD.map(([i, h, r, d, c]) => `<article class="gd"><span class="gi">${i}</span><h3>${h}</h3><p class="rule">${r}</p><div class="gn"><b>Design</b><span>${d}</span><b>Code</b><span>${c}</span></div></article>`).join('');

  /* Theme lab */
  const TX = {
    en: { title: 'Send money', name: 'Pranav Shah', acct: 'Savings ••4821', amount: 'Amount', words: 'Twenty five thousand rupees', fav: 'Save as favourite', cta: 'Continue' },
    hi: { title: 'पैसे भेजें', name: 'प्रणव शाह', acct: 'बचत ••4821', amount: 'राशि', words: 'पच्चीस हज़ार रुपये', fav: 'पसंदीदा में सेव करें', cta: 'आगे बढ़ें' },
    gu: { title: 'પૈસા મોકલો', name: 'રિયા શાહ', acct: 'બચત ••4821', amount: 'રકમ', words: 'પચીસ હજાર રૂપિયા', fav: 'મનપસંદમાં સેવ કરો', cta: 'આગળ વધો' }
  };
  const ph = $('#ph'), dev = $('#pdev');
  const lum = h => {
    const c = h.match(/\w\w/g).map(x => { x = parseInt(x, 16) / 255; return x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4); });
    return .2126 * c[0] + .7152 * c[1] + .0722 * c[2];
  };
  const ratio = (a, b) => { const A = lum(a), B = lum(b); return (Math.max(A, B) + .05) / (Math.min(A, B) + .05); };
  const PAL = { light: ['#282828', '#FFFFFF', '#FFFFFF', '#97144D'], dark: ['#FFFFFF', '#000000', '#FFFFFF', '#ED1164'], hc: ['#FFFFFF', '#000000', '#000000', '#68EBB2'] };
  const cr = t => {
    const [a, b, c, d] = PAL[t];
    [[a, b, '#c1'], [c, d, '#c2']].forEach(([x, y, id]) => {
      const r = ratio(x, y);
      $(id).innerHTML = r.toFixed(1) + ':1<em>' + (r >= 7 ? 'AAA' : r >= 4.5 ? 'AA' : 'Below AA') + '</em>';
    });
  };
  const setLg = l => { $$('#ph [data-t]').forEach(el => { el.textContent = TX[l][el.dataset.t]; }); };
  setLg('en');
  cr('light');
  $$('.lab .seg', subRoot).forEach(s => seg(s, b => {
    const g = s.dataset.g, v = b.dataset.v;
    if (g === 'th') { ph.classList.remove('dark', 'hc'); if (v !== 'light') ph.classList.add(v); dev.removeAttribute('data-light'); dev.removeAttribute('data-dark'); dev.removeAttribute('data-highcontrast'); dev.setAttribute(v === 'light' ? 'data-light' : v === 'dark' ? 'data-dark' : 'data-highcontrast', ''); cr(v); }
    else if (g === 'ts') ph.style.setProperty('--ts', v);
    else setLg(v);
    if (dev.animate && !RM) dev.animate([{ transform: 'scale(var(--ps)) rotateY(-8deg)' }, { transform: 'scale(var(--ps))' }], { duration: 700, easing: 'cubic-bezier(.2,.8,.2,1)' });
  }));

  /* ---------- Command Palette ---------- */
  const IDX = [
    ['Page', 'Home', 'Overview & hero'], ['Page', 'Get started', 'Figma setup, component playground, install guides'], ['Page', 'Foundations', 'Colour, type, spacing, radius'], ['Page', 'Components', '64 components · 40 documented entries'], ['Page', 'Accessibility', 'Guidelines, themes and text sizes'], ['Page', 'Content', 'Voice, tone, India rules, words'], ['Page', 'Releases', 'Release notes for web, iOS and Android'],
    ['Component', 'Accordion', 'Components'], ['Component', 'Amount input', 'Components'], ['Component', 'App bar', 'Components'], ['Component', 'Avatar', 'Components'], ['Component', 'Badge', 'Components'], ['Component', 'Bank logos', 'Components'], ['Component', 'Bottom navigation', 'Components'], ['Component', 'Bottom sheet', 'Components'], ['Component', 'Breadcrumb', 'Components'], ['Component', 'Button', 'Components'], ['Component', 'Button group', 'Components'], ['Component', 'Cards', 'Components'], ['Component', 'Carousel', 'Components'], ['Component', 'Checkbox', 'Components'], ['Component', 'Chip', 'Components'], ['Component', 'Content slider', 'Components'], ['Component', 'Data tables', 'Components'], ['Component', 'Date picker', 'Components'], ['Component', 'Dialog', 'Components'], ['Component', 'Divider', 'Components'], ['Component', 'File uploader', 'Components'], ['Component', 'Header', 'Components'], ['Component', 'Hyperlink', 'Components'], ['Component', 'Input field', 'Components'], ['Component', 'List row', 'Components'], ['Component', 'Menu', 'Components'], ['Component', 'Onboarding and coachmark', 'Components'], ['Component', 'Progress tracker', 'Components'], ['Component', 'Radio button', 'Components'], ['Component', 'Search', 'Components'], ['Component', 'Segmented control', 'Components'], ['Component', 'Side navigation', 'Components'], ['Component', 'Slider', 'Components'], ['Component', 'Switch', 'Components'], ['Component', 'Tabs', 'Components'], ['Component', 'Tag', 'Components'], ['Component', 'Toast', 'Components'], ['Component', 'Toggle', 'Components'], ['Component', 'Tooltip', 'Components'], ['Component', 'Loaders', 'Components'],
    ['Token', '$sz-spacing-zero', '0px'], ['Token', '$sz-spacing-deepfreeze', '2px'], ['Token', '$sz-spacing-quickfreeze', '4px'], ['Token', '$sz-spacing-gelid', '6px'], ['Token', '$sz-spacing-glacial', '8px'], ['Token', '$sz-spacing-frostbite', '12px'], ['Token', '$sz-spacing-bittercold', '16px'], ['Token', '$sz-spacing-cool', '20px'], ['Token', '$sz-spacing-mild', '24px'], ['Token', '$sz-spacing-pleasant', '28px'], ['Token', '$sz-spacing-warm', '32px'], ['Token', '$sz-spacing-tepid', '36px'], ['Token', '$sz-spacing-tropical', '40px'], ['Token', '$sz-spacing-hot', '44px'], ['Token', '$sz-spacing-blazing', '48px'], ['Token', '$sz-spacing-molten', '64px'], ['Token', '$sz-spacing-superheated', '80px'], ['Token', '$sz-spacing-meltdown', '96px'], ['Token', '$sz-spacing-whitehot', '112px'], ['Token', '$sz-spacing-plasma', '128px'],
    ['Token', '$sz-radius-zero', '0px radius'], ['Token', '$sz-radius-quickfreeze', '4px radius'], ['Token', '$sz-radius-glacial', '8px radius'], ['Token', '$sz-radius-frostbite', '12px radius'], ['Token', '$sz-radius-mild', '24px radius'], ['Token', '$sz-radius-pill', '999px radius'],
    ['Token', '$sz-colour-action-primary', '#97144D'], ['Token', '$sz-colour-action-secondary', '#ED1164'], ['Token', '$sz-colour-action-tertiary', '#0C746C'],
    ['Token', '$sz-elevation-arctic', '1dp'], ['Token', '$sz-elevation-icebite', '9dp'],
    ['Pattern', 'OTP entry', 'Patterns'], ['Pattern', 'KYC progress', 'Patterns'], ['Pattern', 'UPI payment', 'Patterns'], ['Pattern', 'Autopay setup', 'Patterns'],
    ['Content', 'Error messages', 'Give a solution, avoid “error”'], ['Content', 'Empty states', 'Heading, body, verb CTA'], ['Content', 'Placeholders', 'Show the format'], ['Content', 'Voice and tone', 'Simple, trustworthy, purposeful'], ['Content', 'House rules', 'Dates, numbers, punctuation'],
    ['Foundation', 'High contrast mode', 'Accessibility'], ['Foundation', 'Colour', 'Action, support, neutral'], ['Foundation', 'Typography', 'Lato'], ['Foundation', 'Spacing', 'zero to plasma'], ['Foundation', 'Elevation', '0 to 24dp'],
    ['Guide', 'View Figma setup guide', 'Get started'], ['Guide', 'Install for web (npm)', 'Get started'], ['Guide', 'Install for Android (Gradle)', 'Get started'], ['Guide', 'Install for iOS (XCFramework)', 'Get started']
  ];
  const pal = $('#pal'), q = $('#q');
  let sel = 0, hits = [];
  const prender = () => {
    const s = q.value.trim().toLowerCase();
    hits = IDX.filter(x => !s || (x[1] + ' ' + x[2] + ' ' + x[0]).toLowerCase().includes(s)).slice(0, 8);
    sel = Math.min(sel, Math.max(hits.length - 1, 0));
    $('#res').innerHTML = hits.length
      ? hits.map((h, i) => `<button role="option" aria-selected="${i === sel}" class="${i === sel ? 'on' : ''}" data-i="${i}"><span class="ty">${h[0]}</span><b>${h[1]}</b><span class="ds">${h[2]}</span></button>`).join('')
      : `<div class="none">Nothing matches "${q.value.replace(/</g, '&lt;')}". Try a component name, like Button, or a token, like glacial.</div>`;
  };
  const FR = { 'Home': '#/', 'Colour': '#/foundations/colour', 'Typography': '#/foundations/type', 'Spacing': '#/foundations/spacing', 'Elevation': '#/foundations/elevation', 'High contrast mode': '#/accessibility/themes', 'View Figma setup guide': '#/start/designers', 'Install for web (npm)': '#/start/web', 'Install for Android (Gradle)': '#/start/android', 'Install for iOS (XCFramework)': '#/start/ios', 'Error messages': '#/content/tone', 'Empty states': '#/content/tone', 'Placeholders': '#/content/tone', 'Voice and tone': '#/content/voice', 'House rules': '#/content/india' };
  const go = i => {
    const h = hits[i];
    if (!h) return;
    closeP();
    if (h[0] === 'Token') copy(h[1]);
    else if (h[0] === 'Component') {
      location.hash = '#/components';
      setTimeout(() => { $('#cq').value = h[1]; cfilter(); }, 40);
    } else if (h[0] === 'Page') {
      location.hash = h[1] === 'Home' ? '#/' : h[1] === 'Get started' ? '#/start' : '#/' + h[1].toLowerCase();
    } else if (FR[h[1]]) {
      location.hash = FR[h[1]];
    } else {
      toast('Opening ' + h[1]);
    }
  };
  const openP = () => { pal.classList.add('on'); q.value = ''; sel = 0; prender(); setTimeout(() => q.focus(), 10); };
  const closeP = () => { pal.classList.remove('on'); };
  document.addEventListener('sz:search', () => pal.classList.contains('on') ? closeP() : openP());
  q.addEventListener('input', () => { sel = 0; prender(); });
  q.addEventListener('keydown', e => {
    if (e.key === 'ArrowDown') { sel = Math.min(sel + 1, hits.length - 1); prender(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') { sel = Math.max(sel - 1, 0); prender(); e.preventDefault(); }
    else if (e.key === 'Enter') go(sel);
    else if (e.key === 'Escape') closeP();
  });
  $('#res').addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); });
  pal.addEventListener('click', e => { if (e.target === pal) closeP(); });
  document.addEventListener('keydown', e => {
    if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName) && !pal.classList.contains('on')) {
      e.preventDefault();
      openP();
    }
  });

  /* ---------- Subnav Scrollspy ---------- */
  const spies = $$('.subnav', subRoot).map(sn => ({ sn, links: [...sn.querySelectorAll('a[data-s]')] })).filter(x => x.links.length);
  /* Keep the active chip centred inside its horizontally scrolling rail (never moves the page) */
  const centerChip = el => {
    const rail = el && el.closest('.sni');
    if (!rail || rail.scrollWidth <= rail.clientWidth + 1) return;
    const rr = rail.getBoundingClientRect(), er = el.getBoundingClientRect();
    const left = Math.max(0, Math.min(rail.scrollWidth - rail.clientWidth, rail.scrollLeft + er.left - rr.left - (rr.width - er.width) / 2));
    rail.scrollTo({ left, behavior: RM ? 'auto' : 'smooth' });
  };
  const spy = () => {
    spies.forEach(({ sn, links }) => {
      if (!sn.offsetParent) return;
      let on = null;
      links.forEach(a => {
        const el = document.getElementById(a.dataset.s);
        if (el && el.getBoundingClientRect().top < innerHeight * .4) on = a;
      });
      const prev = links.find(a => a.classList.contains('on'));
      links.forEach(a => a.classList.toggle('on', a === on));
      if (on && on !== prev) centerChip(on);
    });
  };
  addEventListener('scroll', spy, { passive: true });

  /* ---------- Router ---------- */
  const PAGES = ['home', 'start', 'foundations', 'components', 'accessibility', 'content', 'releases'];
  const ALIAS = { whatsnew: ['releases'], contribute: ['home', 'news'] };
  const SECT = {
    foundations: { colour: 'f-colour', type: 'f-type', spacing: 'temp', radius: 'f-radius', border: 'f-border', elevation: 'f-elevation' },
    start: { designers: 'st-designers', developers: 'st-developers', web: 'st-install', android: 'st-install', ios: 'st-install' },
    components: { playground: 'play' },
    accessibility: { coverage: 'a-coverage', themes: 'lab', research: 'a-research', guidelines: 'a-guide' },
    content: { principles: 'c-principles', voice: 'c-voice', tone: 'c-tone', india: 'c-india', words: 'c-words', skill: 'c-skill', roadmap: 'c-roadmap' }
  };
  let curPage = 'home';
  /* the pinned hero intro plays once; false only when the visit starts on another page */
  let homeSeen = !/^#\/(?!home\b)[^/]/.test(location.hash);
  const baseTitle = document.title;

  function route() {
    let h = location.hash;
    if (!h.startsWith('#/')) {
      if (curPage !== 'home') {
        h = '#/';
      } else {
        return;
      }
    }
    let [p, s] = h.slice(2).split('/');
    if (!p) p = 'home';
    if (ALIAS[p]) [p, s] = ALIAS[p];
    if (!PAGES.includes(p)) p = 'home';
    const changed = p !== curPage;
    if (changed) {
      $$('.sz-page').forEach(x => x.classList.toggle('on', x.dataset.page === p));
      curPage = p;
      document.title = p === 'home' ? baseTitle : (p === 'start' ? 'Get started' : cap(p)) + ' · SubZero · Axis Bank design system';
      dispatchEvent(new Event('resize'));
      if (p === 'components') requestAnimationFrame(() => pgRender(false));
      if (p === 'foundations' || p === 'accessibility') requestAnimationFrame(() => segPlaces.forEach(fn => fn()));
      if (p === 'home') requestAnimationFrame(() => { if (window.ScrollTrigger) window.ScrollTrigger.refresh(); });
    }
    if (window.SZ && window.SZ.nav && window.SZ.nav.close) window.SZ.nav.close();

    let target = null, off = 64;
    if (p === 'components' && CATS.includes(s)) { setCat(s); target = 'cgrid'; off = gridOff(); }
    else if (p === 'components' && !s) setCat('all');
    else if (s) { target = (SECT[p] || {})[s] || s; if (p === 'home') off = 80; else off = 124; }

    if (target) {
      const goEl = () => {
        const el = document.getElementById(target);
        if (!el) return;
        const y = el.getBoundingClientRect().top + scrollY - (target === 'temp' && !mob() ? 0 : off);
        scrollTo({ top: y, behavior: changed || RM ? 'auto' : 'smooth' });
      };
      changed ? setTimeout(goEl, 30) : goEl();
    } else if (changed) {
      /* the page sets scroll-behavior:smooth; a smooth scroll to 0 is cancelled by the ScrollTrigger refresh that follows a page swap */
      scrollTo({ top: 0, behavior: 'instant' });
      if (p === 'home' && homeSeen) requestAnimationFrame(() => { if (SZ.hero && SZ.hero.settle) SZ.hero.settle(); });
    }
    if (p === 'home') homeSeen = true;
  }
  addEventListener('hashchange', route);
  /* Re-clicking a link whose hash is already current fires no hashchange, so scroll to it explicitly */
  document.addEventListener('click', e => {
    const a = e.target.closest && e.target.closest('a[href^="#/"]');
    if (a && a.getAttribute('href') === location.hash) { e.preventDefault(); route(); }
  });

  /* Spacing temperature scroll driver (only when Foundations is active) */
  function frame() {
    if (curPage === 'foundations' && !mob() && !RM) {
      const r = temp.getBoundingClientRect(), len = temp.offsetHeight - innerHeight;
      if (len > 0) {
        const p = cl(-r.top / len);
        $('#tpg').style.width = p * 100 + '%';
        if (r.top < innerHeight && r.bottom > 0) setT(Math.min(19, Math.floor(p * 20)));
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
  addEventListener('resize', () => { const i = ti; ti = -1; setT(Math.max(0, i)); });

  if (location.hash.startsWith('#/')) route();
})();
