/* SubZero 2.0 — Home sections interactions */
(function () {
  const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CAPTURE = /[?&]capture\b/.test(location.search);
  const mob = () => innerWidth <= 900;
  const cl = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));

  /* ---------- Toast & Prototype Links ---------- */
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

  document.addEventListener('click', e => {
    const a = e.target.closest('[data-toast]');
    if (a) {
      e.preventDefault();
      toast(a.dataset.toast);
      return;
    }
    const secLink = e.target.closest('.sz-sections a[href]');
    if (!secLink) return;
    const href = secLink.getAttribute('href');
    if (!href || !href.startsWith('#/')) return;
    if (href === '#/') {
      e.preventDefault();
      scrollTo({ top: 0, behavior: RM ? 'auto' : 'smooth' });
      return;
    }
    if (href.startsWith('#/home/')) {
      const target = document.getElementById(href.slice(7));
      if (target) {
        e.preventDefault();
        target.scrollIntoView({ behavior: RM ? 'auto' : 'smooth' });
      }
    }
    /* every other #/ route is left alone: the page router (pages.js) handles it on hashchange */
  });

  /* links whose destination lives in data.js (SZ.LINKS). External ones open in a new tab. */
  $$('[data-link]').forEach(a => {
    const u = SZ.LINKS && SZ.LINKS[a.dataset.link];
    if (!u) return;
    a.setAttribute('href', u);
    if (/^https?:/.test(u)) { a.target = '_blank'; a.rel = 'noopener'; }
  });

  /* ---------- Reveal observer ---------- */
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) {
      e.target.classList.add('in');
      io.unobserve(e.target);
    }
  }), { threshold: .15 });
  $$('.sz-sections [data-rv]').forEach(el => io.observe(el));

  /* ---------- Ticker: a straight line of text, seamless, draggable ---------- */
  /* Numbers are read from the live token sheet (css/tokens.css) where they can be, so they cannot drift from it.
     Each item with an "alt" shows it on hover, in the same space, so the loop length never changes. */
  const tokenSets = () => {
    const sets = { light: {}, dark: {}, hc: {} };
    try {
      const sheet = [...document.styleSheets].find(s => (s.href || '').includes('tokens.css'));
      [...sheet.cssRules].forEach(r => {
        if (!r.selectorText) return;
        const k = /highcontrast/.test(r.selectorText) ? 'hc' : /dark/.test(r.selectorText) ? 'dark' : 'light';
        for (let i = 0; i < r.style.length; i++) { const n = r.style[i]; if (n.startsWith('--ds-')) sets[k][n] = r.style.getPropertyValue(n).trim(); }
      });
    } catch (err) { return null; }
    return Object.keys(sets.light).length ? sets : null;
  };
  const lum = hex => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
  const ratio = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
  const dot = v => `<i class="mq-dot" style="background:${v}"></i>`;
  const buildStats = () => {
    const T = tokenSets();
    const stats = [['64', 'Components']];
    if (T) {
      const names = Object.keys(T.light), by = p => names.filter(n => n.startsWith(p)).length;
      stats.unshift([String(names.length), 'Design tokens', `${by('--ds-colour-')} colour · ${by('--ds-typo-')} type · ${by('--ds-spacing-')} spacing`]);
      const a = T.light['--ds-colour-typoActionPrimary'], b = T.light['--ds-colour-surfaceBackground'];
      if (/^#[0-9a-f]{6}$/i.test(a) && /^#[0-9a-f]{6}$/i.test(b)) {
        const r = ratio(a, b);
        stats.push([r.toFixed(1) + ':1', 'Action text on white', `WCAG AA needs 4.5:1${r >= 7 ? ' · AAA 7:1' : ''}`]);
      }
      const th = n => ['light', 'dark', 'hc'].map(k => T[k][n]);
      const c = th('--ds-colour-typoActionPrimary');
      stats.push(['3', 'Themes', c.map(dot).join('') + ' Light · Dark · High contrast']);
    } else {
      stats.push(['3', 'Themes']);
    }
    stats.push(['3', 'Text sizes', '100% · 115% · 130%']);
    stats.push(['48px', 'Recommended touch target', '24px is the WCAG 2.5.8 minimum']);
    return stats;
  };
  const MQS = buildStats();
  const mqSr = document.querySelector('#mqSec .sr-only');
  if (mqSr) mqSr.textContent = MQS.map(([n, l, alt]) => `${n} ${l}${alt ? ', ' + alt.replace(/<[^>]+>/g, '') : ''}`).join(' · ');
  const mq = $('#mq'), mqSec = $('#mqSec');
  let mqUnitLen = 0, mqHover = false, mqDir = -1, mqv = 0, mqx = 0, mqDrag = null, mqTry = 0;

  /* Seamless loop: the text is one repeating unit on a straight path. The unit's period is measured from the
     real glyph positions (getComputedTextLength() ignores dx), so wrapping by one period is exact. */
  const MQ_MOTION = !matchMedia('(prefers-reduced-motion: reduce)').matches;
  function buildMq() {
    if (!mq) return;
    const altHtml = alt => {
      const dots = (alt.match(/^(<i[^>]*><\/i>)+/) || [''])[0], text = alt.slice(dots.length).replace(/<[^>]*>/g, '');
      return `<span class="mq-lbl mq-alt">${dots}<span class="mq-scr" data-t="${text}">${text}</span></span>`;
    };
    const unit = () => `<span class="mq-unit">${MQS.map(([n, l, alt]) =>
      `<span class="mq-item${alt ? ' has-alt' : ''}"><b class="mq-num">${n}</b><span class="mq-lbls"><span class="mq-lbl">${l}</span>${alt ? altHtml(alt) : ''}</span><i class="mq-sep" aria-hidden="true">◆</i></span>`).join('')}</span>`;
    mq.innerHTML = unit();
    const L = mq.firstElementChild.getBoundingClientRect().width;
    if (!(L > 50)) { mqUnitLen = 0; return; } /* not rendered yet (another page is showing, or fonts pending): retried from the frame loop */
    const n = Math.ceil(Math.max(innerWidth, mqSec.clientWidth) / L) + 1;
    mq.innerHTML = Array.from({ length: n }, unit).join('');
    mqUnitLen = L;
    if (MQ_MOTION) mq.querySelectorAll('.mq-item').forEach(it => {
      const num = it.querySelector('.mq-num'), lbl = it.querySelector('.mq-lbl');
      num.style.minWidth = num.getBoundingClientRect().width + 'px'; /* ticking digits must not move the chips beside it */
      num.dataset.t = num.textContent; lbl.dataset.t = lbl.textContent;
      [num, lbl, it.querySelector('.mq-alt')].forEach(el => { if (el) el.style.opacity = 0; });
      it.__mqS = 0;
    });
    mq.style.transform = `translate3d(${mqx.toFixed(2)}px,0,0)`;
  }
  if (mq) {
    buildMq();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(buildMq);
    addEventListener('resize', buildMq);

    /* Each chip plays once as it enters from the right: number ticks up, then the label and the detail line scramble in.
       It stays shown until it leaves on the left, then plays again on the next lap. Text length never changes, so the loop width is stable. */
    const GLYPHS = 'ABCDEFGHJKLMNPQRSTUVWXYZ0123456789';
    const ENTER = .85, GAP = 120, NUM_MS = 700, LBL_AT = 150, LBL_MS = 500, ALT_AT = 300, ALT_MS = 700;
    const scramble = (full, p) => {
      const lock = Math.floor(full.length * p);
      return full.split('').map((c, k) => k < lock || c === ' ' || c === '·' || c === ':' ? c : GLYPHS[Math.random() * GLYPHS.length | 0]).join('');
    };
    const setText = (el, s) => { if (el.textContent !== s) el.textContent = s; };
    const tick = (num, p) => {
      const m = /^(\d+(?:\.\d+)?)(.*)$/.exec(num.dataset.t);
      if (!m) return num.dataset.t;
      const dec = (m[1].split('.')[1] || '').length;
      return (+m[1] * (1 - Math.pow(1 - p, 3))).toFixed(dec) + m[2];
    };
    const play = (it, e) => {
      const num = it.querySelector('.mq-num'), lbl = it.querySelector('.mq-lbl'), alt = it.querySelector('.mq-alt');
      const pn = Math.min(1, e / NUM_MS);
      num.style.opacity = 1; setText(num, pn >= 1 ? num.dataset.t : tick(num, pn));
      if (e >= LBL_AT) { lbl.style.opacity = 1; setText(lbl, scramble(lbl.dataset.t, Math.min(1, (e - LBL_AT) / LBL_MS))); }
      if (alt && e >= ALT_AT) {
        const scr = alt.querySelector('.mq-scr'); alt.style.opacity = 1;
        setText(scr, scramble(scr.dataset.t, Math.min(1, (e - ALT_AT) / ALT_MS)));
      }
      return e >= Math.max(NUM_MS, LBL_AT + LBL_MS, ALT_AT + ALT_MS);
    };
    const reset = it => {
      it.__mqS = 0;
      [it.querySelector('.mq-num'), it.querySelector('.mq-lbl'), it.querySelector('.mq-alt')].forEach(el => { if (el) el.style.opacity = 0; });
    };
    if (MQ_MOTION) {
      let lastStart = 0;
      setInterval(() => {
        if (document.hidden || document.documentElement.classList.contains('sz-loading')) return;
        const box = mqSec.getBoundingClientRect();
        if (box.bottom < 0 || box.top > innerHeight) return; /* plays only while the strip is on screen */
        const now = performance.now(), left = box.left, edge = left + mqSec.clientWidth * ENTER, waiting = [];
        mq.querySelectorAll('.mq-item').forEach(it => {
          if (it.__mqS === undefined) return;
          const r = it.getBoundingClientRect();
          if (r.right < left) { if (it.__mqS) reset(it); return; }
          if (it.__mqS === 0 && r.left < edge) waiting.push([r.left, it]);
          else if (it.__mqS > 0 && play(it, now - it.__mqS)) it.__mqS = -1;
        });
        if (waiting.length && now - lastStart >= GAP) {
          waiting.sort((a, b) => a[0] - b[0]);
          waiting[0][1].__mqS = now; lastStart = now;
        }
      }, 40);
    }

    /* hover slows it; drag moves it with momentum, then it eases back to cruising in the direction you threw it */
    const mqScale = () => 1;
    let lastT = 0;
    mqSec.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') mqHover = true; });
    mqSec.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') mqHover = false; });
    mqSec.addEventListener('pointerdown', e => {
      if (e.pointerType === 'mouse' && e.button !== 0) return;
      mqDrag = { id: e.pointerId, x: e.clientX }; lastT = performance.now(); mqv = 0;
      try { mqSec.setPointerCapture(e.pointerId); } catch (err) {}
      mqSec.classList.add('is-drag');
    });
    mqSec.addEventListener('pointermove', e => {
      if (!mqDrag || e.pointerId !== mqDrag.id) return;
      const now = performance.now(), dx = (e.clientX - mqDrag.x) / mqScale(), fr = Math.max(.5, (now - lastT) / 16.67);
      mqDrag.x = e.clientX; lastT = now; mqx += dx; mqv = mqv * .6 + (dx / fr) * .4;
    });
    const mqEnd = e => {
      if (!mqDrag || e.pointerId !== mqDrag.id) return;
      mqDrag = null; mqSec.classList.remove('is-drag');
      if (performance.now() - lastT > 80) mqv = 0; /* held still before letting go: no fling */
      else if (Math.abs(mqv) > .6) mqDir = Math.sign(mqv);
    };
    mqSec.addEventListener('pointerup', mqEnd); mqSec.addEventListener('pointercancel', mqEnd);
  }

  /* ---------- Inside SubZero: Horizontal scroll + cards ---------- */
  const ftrack = $('#ftrack'), fnd = $('#fnd');
  const sizeFnd = () => {
    if (!fnd || !ftrack) return;
    fnd.style.height = (ftrack.scrollWidth - fnd.clientWidth + innerHeight) + 'px';
  };
  addEventListener('resize', sizeFnd);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(sizeFnd);
  sizeFnd();

  const vio = new IntersectionObserver(es => es.forEach(e => {
    const v = e.target;
    if (e.isIntersecting) { v.play().catch(() => {}); }
    else v.pause();
  }), { threshold: .35 });
  $$('.fc video').forEach(v => vio.observe(v));

  // Elevation card
  const elv = $('#elv');
  let elvAuto = true, elvI = 0;
  const setElv = b => {
    if (!b || !elv) return;
    const dp = +b.dataset.dp;
    $$('#elvb button').forEach(x => x.setAttribute('aria-pressed', x === b));
    elv.style.boxShadow = `0 ${dp * 1.2 + 1}px ${dp * 3 + 3}px rgba(var(--elv-rgb,40,40,40),${.1 + dp * .012}), 0 ${dp * .4}px ${dp}px rgba(var(--elv-rgb,40,40,40),.06)`;
    elv.style.transform = `translateY(${-dp * 1.6}px)`;
    $('#elvn').textContent = '$sz-elevation-' + b.dataset.n;
  };
  $$('#elvb button').forEach(b => b.addEventListener('click', () => { elvAuto = false; setElv(b); }));
  if ($('#elvb button')) {
    setElv($('#elvb button'));
    if (!CAPTURE) {
      setInterval(() => {
        if (!elvAuto) return;
        elvI = (elvI + 1) % 3;
        setElv($$('#elvb button')[elvI]);
      }, 1700);
    }
  }

  // Radius card
  const RAD = [
    ['zero', 0], ['deepfreeze', 2], ['quickfreeze', 4], ['gelid', 6], ['glacial', 8],
    ['frostbite', 12], ['bittercold', 16], ['cool', 20], ['mild', 24], ['pleasant', 28], ['pill', 999]
  ];
  let rAuto = true, rDir = 1;
  const setR = i => {
    if (!$('#rshape')) return;
    const [n, v] = RAD[i];
    $('#rshape').style.borderRadius = (v === 999 ? 75 : v * 1.6) + 'px';
    $('#rlab').textContent = `${n} · ${v === 999 ? '999' : v}px`;
    $('#rr').value = i; SZ.fill($('#rr'));
  };
  if ($('#rr')) {
    $('#rr').addEventListener('input', e => { rAuto = false; setR(+e.target.value); });
    setR(4);
    if (!CAPTURE) {
      setInterval(() => {
        if (!rAuto) return;
        let i = +$('#rr').value + rDir;
        if (i > 10 || i < 0) { rDir *= -1; i += 2 * rDir; }
        setR(i);
      }, 700);
    }
  }

  // Accessibility card
  let aHc = false;
  $$('#a11yb button').forEach(b => b.addEventListener('click', () => {
    if (b.dataset.hc) {
      aHc = !aHc;
      b.setAttribute('aria-pressed', aHc);
      $('#a11y').classList.toggle('hc', aHc);
    } else {
      $$('#a11yb [data-s]').forEach(x => x.setAttribute('aria-pressed', x === b));
      $('#a11y').style.setProperty('--as', b.dataset.s);
    }
  }));

  /* ---------- Content design: Rewrite ---------- */
  /* Before-and-after copy pairs based on the content rules (see SZ.CONTENT) */
  const EX = [
    { t: 'Payment error', b: 'Error 402: Transaction failed!!', g: "That didn't go through. Check your balance and try again.", r: ['Plain words', 'Say what to do next', 'No exclamation marks'] },
    { t: 'Button', b: 'CLICK HERE TO PROCEED', g: 'Continue', r: ['Sentence case', 'Say "continue"', 'Keep it short'] },
    { t: 'Amount and time', b: 'You have received Rs.100000 at 14:00 hrs', g: 'You received ₹1,00,000 at 2:00 pm', r: ['₹ and 3:2:2 grouping', 'Lowercase am and pm', 'Plain words'] },
    { t: 'Date', b: 'Bill due on 10/05/23', g: 'Bill due on 5 October 2023', r: ['Month in words', 'Full year', 'No ambiguous dates'] },
    { t: 'Log in', b: 'Please Sign-In with your MPIN', g: 'Log in with your mPIN', r: ['Say "log in"', 'Spell it mPIN', 'Sentence case'] },
    { t: 'KYC nudge', b: 'Kindly complete your KYC to proceed', g: 'Complete your e-KYC to continue', r: ['Skip "kindly"', 'Spell it e-KYC', 'Say "continue"'] },
    { t: 'Empty state', b: 'No data found.', g: "No transactions yet. They'll show up here.", r: ['Talk to "you"', 'Say what happens next', 'Plain words'] }
  ];
  /* Hero 11 swaps this demo for the wand (js/h11-wand.js), which takes the same pairs */
  const WAND = !CAPTURE && window.SZ && typeof SZ.h11Wand === 'function' && SZ.h11Wand(EX);
  const ctabs = $('#ctabs'), cbad = $('#cbad'), cgood = $('#cgood'), rules = $('#rules');
  if (!WAND && ctabs && cbad && cgood && rules) {
    const RMC = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let ci = 0, cauto = true, ctimer = 0, run = 0, cvis = false, started = false;
    ctabs.innerHTML = EX.map((e, i) => `<button type="button" role="tab" aria-selected="false" tabindex="-1" data-i="${i}">${e.t}</button>`).join('');
    const tabs = [...ctabs.children];
    const setGood = (txt, cur) => {
      cgood.textContent = txt;
      if (cur) { const s = document.createElement('span'); s.className = 'cur'; cgood.appendChild(s); }
    };
    const load = i => {
      const e = EX[i];
      tabs.forEach((t, j) => { t.setAttribute('aria-selected', j === i); t.tabIndex = j === i ? 0 : -1; t.classList.remove('run'); });
      cbad.innerHTML = [...e.b].map(c => `<span class="c">${c === ' ' ? ' ' : c.replace(/</g, '&lt;')}</span>`).join('');
      setGood('', true);
      rules.querySelectorAll('span.rl2').forEach(x => x.remove());
      const note = rules.querySelector('.cnote');
      e.r.forEach(r => { const s = document.createElement('span'); s.className = 'rl2'; s.textContent = r; rules.insertBefore(s, note); });
    };
    const play = i => {
      clearTimeout(ctimer);
      const id = ++run;
      ci = i; started = true; load(i);
      const e = EX[i], cs = [...cbad.querySelectorAll('.c')], rs = [...rules.querySelectorAll('.rl2')];
      const done = () => {
        if (id !== run) return;
        rs.forEach(r => r.classList.add('on'));
        setGood(e.g, !RMC);
        if (cauto && !RMC) {
          tabs[i].classList.add('run');
          ctimer = setTimeout(() => play((i + 1) % EX.length), 3400);
        }
      };
      if (RMC) { cs.forEach(c => c.classList.add('x')); done(); return; }
      cs.forEach((c, j) => setTimeout(() => { if (id === run) c.classList.add('x'); }, j * (600 / cs.length)));
      let k = 0;
      setTimeout(function ty() {
        if (id !== run) return;
        k++;
        setGood(e.g.slice(0, k), true);
        rs.forEach((r, j) => { if (k > e.g.length * (j + 1) / (rs.length + 1)) r.classList.add('on'); });
        if (k < e.g.length) setTimeout(ty, 24); else done();
      }, 700);
    };
    ctabs.addEventListener('click', ev => {
      const b = ev.target.closest('button'); if (!b) return;
      cauto = false; play(+b.dataset.i);
    });
    ctabs.addEventListener('keydown', ev => {
      const k = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[ev.key];
      if (!k && ev.key !== 'Home' && ev.key !== 'End') return;
      ev.preventDefault();
      const n = ev.key === 'Home' ? 0 : ev.key === 'End' ? tabs.length - 1 : (ci + k + tabs.length) % tabs.length;
      cauto = false; play(n); tabs[n].focus();
    });
    load(0);
    if (!CAPTURE) {
      new IntersectionObserver(es => es.forEach(e => {
        cvis = e.isIntersecting;
        if (cvis && (cauto || !started)) play(ci);
        else if (!cvis && cauto) { clearTimeout(ctimer); run++; }
      }), { threshold: .4 }).observe($('.cbox'));
    } else {
      window.SZ._capWrite = (idx, p) => {
        clearTimeout(ctimer); run++; cauto = false; started = true;
        load(idx);
        const e = EX[idx], cs = [...cbad.querySelectorAll('.c')], rs = [...rules.querySelectorAll('.rl2')];
        const cp = Math.max(0, Math.min(1, p));
        const xn = Math.round(cl(cp / .35) * cs.length);
        cs.forEach((c, j) => c.classList.toggle('x', j < xn));
        const gn = cp <= .35 ? 0 : Math.round(cl((cp - .35) / .5) * e.g.length);
        setGood(e.g.slice(0, gn), true);
        rs.forEach((r, j) => r.classList.toggle('on', gn > e.g.length * (j + 1) / (rs.length + 1) || cp >= .9));
      };
    }
  }
  /* ---------- AI readiness: details drawer ---------- */
  const AIG = {
    cc: {
      t: 'Figma Code Connect', who: ['Design', 'Development'], href: '#/components', cta: 'Browse components',
      intro: 'Code Connect links SubZero components in Figma to their code counterparts. Dev Mode then shows real, production-ready snippets instead of generated approximations, so design to development moves faster.',
      details: [['1:1', 'Figma component to code component'], ['Dev Mode', 'real snippets, props and imports'], ['AI', 'agents reuse the same mapping']],
      use: ['Map each SubZero component to its code, with variant props.', 'Inspect the real snippet and import in Dev Mode.', 'Let AI tools generate code with your actual components.']
    },
    mcp: {
      t: 'Figma MCP and code layers', who: ['Design', 'Development'], href: '#/foundations', cta: 'Explore foundations',
      intro: 'Designers now create directly in Figma from a code editor like VS Code with Copilot, through the Figma MCP server. SubZero knowledge and skills guide every step, so designs arrive fast and stay consistent with our standards. The same server gives agents design context, and code layers run the live app on the canvas.',
      details: [['Design', 'in Figma, from VS Code with Copilot'], ['Skills', 'SubZero knowledge keeps designs on standard'], ['Play', 'try the live web app on the canvas']],
      use: ['Prompt Copilot in VS Code to create screens in Figma with real SubZero components.', 'Let SubZero skills apply tokens, spacing and content rules for you.', 'Bring a live page into Figma as editable layers, then push changes back to code.']
    },
    aic: {
      t: 'AI experience patterns', who: ['Design', 'Development'], href: '#/accessibility', cta: 'Explore accessibility',
      intro: 'Design AI-assisted experiences with clear labels, user control and understandable next steps.',
      details: [['Clear labels', 'make AI-generated content identifiable'], ['User control', 'keep actions explicit'], ['Human support', 'provide a path to assistance']],
      use: ['Identify content created or suggested by AI.', 'Ask users to confirm consequential actions.', 'Make help and support easy to find.']
    },
    lint: {
      t: 'Content lint', who: ['Content design', 'Product design'], href: '#/content', cta: 'Explore content guidance',
      intro: 'Our content design audit workflow is now AI-assisted. A SubZero Figma plugin and a Figma agent, loaded with our rules, knowledge and skills, check copy against content guidance so the content team can audit faster.',
      details: [['Plugin', 'audits copy right in Figma'], ['Agent', 'rules, knowledge and skills'], ['Audit', 'faster, consistent reviews']],
      use: ['Run the plugin on a screen to flag copy that breaks the rules.', 'Ask the agent for fixes in the SubZero voice.', 'Review suggestions, then apply the ones that fit.']
    }
  };
  const aid = $('#aid'), aipb = $('#aipb');
  let aiLast = null;
  const escH = x => String(x).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function openAI(k) {
    const g = AIG[k];
    if (!g || !aid) return;
    aiLast = document.activeElement;
    $('#aipt').textContent = g.t;
    $('#aipk').textContent = 'Overview';
    aipb.innerHTML = `<p class="intro">${escH(g.intro)}</p><div class="meta">${g.who.map(w => `<span>${w}</span>`).join('')}</div><h4>At a glance</h4><div class="aimp">${g.details.map(([n, l]) => `<div><b>${escH(n)}</b><span>${escH(l)}</span></div>`).join('')}</div><h4>Ways to use it</h4><ul class="gets">${g.use.map(x => `<li>${escH(x)}</li>`).join('')}</ul>`;
    $('#aidoc').textContent = g.cta;
    $('#aidoc').onclick = () => { closeAI(); location.hash = g.href; };
    aid.classList.add('on');
    aid.setAttribute('aria-hidden', 'false');
    /* the pinned AI stage of the EB heroes breaks if body overflow changes, so lock the root instead */
    (window.__SZ_EB ? document.documentElement : document.body).style.overflow = 'hidden';
    aipb.scrollTop = 0;
    setTimeout(() => $('.aix').focus(), 60);
  }
  function closeAI() {
    if (!aid || !aid.classList.contains('on')) return;
    aid.classList.remove('on');
    aid.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = ''; document.documentElement.style.overflow = '';
    aiLast && aiLast.focus && aiLast.focus();
  }
  /* ---------- AI chat card: a looping loan-journey conversation (SZ.AICHAT) ---------- */
  (function () {
    const host = $('#aiChat'), S = SZ.AICHAT;
    if (!host || !S) return;
    const SPARK = c => `<svg class="${c}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.5 3.5c.6 4.4 2.6 6.4 7 7-4.4.6-6.4 2.6-7 7-.6-4.4-2.6-6.4-7-7 4.4-.6 6.4-2.6 7-7z"/><circle cx="4" cy="4.5" r="1.4"/><circle cx="20.5" cy="4.5" r="1.4"/><circle cx="4" cy="19.5" r="1.4"/><circle cx="20.5" cy="19.5" r="1.4"/></svg>`;
    host.setAttribute('aria-label', S.label);
    host.innerHTML = `<div class="cht" aria-hidden="true"><div class="stk"></div></div><span class="tag" aria-hidden="true">${S.tag}</span>`;
    const stk = host.querySelector('.stk');
    const words = t => t.split(' ').map(w => `<span class="w">${w}</span>`).join(' ');
    const mk = (s, anim) => {
      const el = document.createElement('div');
      if (s.t === 'u') { el.className = 'm u'; el.textContent = s.text; }
      else if (s.t === 'think') { el.className = 'm th'; el.innerHTML = `${SPARK('sp')}<span>${s.text}</span><i></i><i></i><i></i>`; }
      else {
        el.className = 'm ac';
        el.innerHTML = `<b>${SPARK('')}${s.title}<em>${S.badge}</em></b><p>${anim ? words(s.body) : s.body}</p>`;
      }
      return el;
    };
    const chips = s => { const d = document.createElement('div'); d.className = 'sg'; d.innerHTML = s.chips.map(c => `<i>${c}</i>`).join(''); return d; };
    if (RM) { /* static: the first question and the first answer */
      stk.append(mk(S.steps[0]), mk(S.steps[2]), chips(S.steps[2]));
      return;
    }
    let token = 0, alive = false;
    const wait = (ms, t) => new Promise(r => setTimeout(() => r(t === token), ms));
    /* the stack is anchored to the bottom; growing it slides older messages up (transform only) */
    const grow = fn => {
      const h0 = stk.offsetHeight; fn();
      const d = stk.offsetHeight - h0;
      gsap.killTweensOf(stk); gsap.fromTo(stk, { y: d }, { y: 0, duration: .55, ease: 'power3.out' });
    };
    const enter = (el, y) => gsap.from(el, { opacity: 0, y: y || 10, duration: .45, ease: 'power2.out' });
    async function play(t) {
      stk.innerHTML = ''; gsap.set(stk, { opacity: 1, y: 0 });
      let th = null;
      for (const s of S.steps) {
        if (t !== token) return;
        if (s.t === 'u') { const el = mk(s); grow(() => stk.appendChild(el)); enter(el); if (!await wait(900, t)) return; }
        else if (s.t === 'think') { th = mk(s); grow(() => stk.appendChild(th)); enter(th, 6); if (!await wait(1700, t)) return; }
        else {
          const el = mk(s, true);
          grow(() => { if (th) { th.remove(); th = null; } stk.appendChild(el); });
          gsap.from(el, { opacity: 0, scale: .96, transformOrigin: '0 100%', duration: .4, ease: 'power2.out' });
          gsap.from(el.querySelectorAll('.w'), { opacity: 0, duration: .25, stagger: .035, delay: .25 });
          const n = el.querySelectorAll('.w').length;
          if (!await wait(350 + n * 35 + 250, t)) return;
          const c = chips(s); grow(() => stk.appendChild(c)); enter(c, 6);
          if (!await wait(1900, t)) return;
        }
      }
      if (!await wait(900, t)) return;
      await new Promise(r => gsap.to(stk, { opacity: 0, duration: .45, onComplete: r }));
    }
    async function loop() {
      const t = ++token;
      while (t === token) { await play(t); if (t === token && !await wait(350, t)) return; }
    }
    const sync = on => { if (on && !alive) { alive = true; loop(); } else if (!on && alive) { alive = false; token++; } };
    let vis = false;
    new IntersectionObserver(es => es.forEach(e => { vis = e.isIntersecting; sync(vis && !document.hidden); }), { threshold: .25 }).observe(host);
    document.addEventListener('visibilitychange', () => sync(vis && !document.hidden));
  })();

  $$('.aic').forEach(c => c.addEventListener('click', () => openAI(c.dataset.ai)));
  if (aid) {
    aid.addEventListener('click', e => {
      if (e.target.closest('[data-aiclose]')) closeAI();
      const cp = e.target.closest('.cpb');
      if (cp) copy(cp.dataset.cp, 'Code');
    });
    addEventListener('keydown', e => { if (e.key === 'Escape') closeAI(); });
    let y0 = null;
    const p = $('.aip');
    p.addEventListener('touchstart', e => { if (aipb.scrollTop <= 0) y0 = e.touches[0].clientY; }, { passive: true });
    p.addEventListener('touchmove', e => { if (y0 !== null && e.touches[0].clientY - y0 > 90) { y0 = null; closeAI(); } }, { passive: true });
    p.addEventListener('touchend', () => { y0 = null; });
  }

  /* ---------- Start here: roles accordion + impact numbers ---------- */
  const roles = $$('.role');
  const act = r => roles.forEach(x => x.classList.toggle('on', x === r));
  roles.forEach(r => {
    r.addEventListener('mouseenter', () => { if (!mob()) act(r); });
    r.addEventListener('click', () => act(r));
    r.addEventListener('focus', () => act(r));
  });
  const impRun = r => {
    if (!r) return;
    [...r.querySelectorAll('.imp b')].forEach(b => {
      if (b.dataset.n === undefined) { const m = b.textContent.trim().match(/^(\D*)([\d.]+)(.*)$/); if (!m) return; b.dataset.p = m[1]; b.dataset.n = m[2]; b.dataset.s = m[3]; }
      const n = +b.dataset.n, dec = String(b.dataset.n).includes('.') ? 1 : 0, pre = b.dataset.p || '', suf = b.dataset.s || '';
      const t0 = performance.now();
      const st = t => {
        const k = cl((t - t0) / 900);
        const v = n * (1 - Math.pow(1 - k, 3));
        b.textContent = pre + (dec ? v.toFixed(1) : Math.round(v)) + suf;
        if (k < 1) requestAnimationFrame(st);
      };
      RM ? b.textContent = pre + n + suf : requestAnimationFrame(st);
    });
  };
  const impObs = new MutationObserver(ms => ms.forEach(m => {
    const r = m.target;
    if (r.classList.contains('on') && (!m.oldValue || !m.oldValue.includes(' on'))) impRun(r);
  }));
  roles.forEach(r => impObs.observe(r, { attributes: true, attributeFilter: ['class'], attributeOldValue: true }));
  if ($('#racc')) {
    new IntersectionObserver((es, o) => es.forEach(e => {
      if (e.isIntersecting) { impRun($('.role.on')); o.disconnect(); }
    }), { threshold: .3 }).observe($('#racc'));
  }

  /* ---------- Footer wordmark ---------- */
  const bw = $('#bigwm');
  if (bw) {
    const bps = [...bw.querySelectorAll('path')];
    bw.addEventListener('pointermove', e => {
      const r = bw.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      bps.forEach((p, i) => {
        const c = (i + .5) / bps.length;
        const d = Math.abs(x - c);
        const k = Math.max(0, 1 - d * 5);
        p.style.transform = `translateY(${-k * 18}%) scaleY(${1 + k * .08})`;
        p.style.fill = k > .55 ? '#ED1164' : '';
      });
    });
    bw.addEventListener('pointerleave', () => bps.forEach(p => { p.style.transform = ''; p.style.fill = ''; }));
  }

  /* ---------- Animation loop (marquee + horizontal scroll) ---------- */
  let lt = performance.now(), py0 = scrollY, vel = 0, lastOff = null;
  function frame(now) {
    const dt = Math.min(50, now - lt) / 16.67;
    lt = now;
    const y = scrollY, dy = y - py0;
    py0 = y;

    if (mq && !mqUnitLen && ++mqTry % 45 === 0) buildMq();
    if (mq && mqUnitLen > 0) {
      vel += (dy - vel) * .1;
      if (!mqDrag) {
        const tgt = RM ? 0 : mqDir * ((mqHover ? .18 : .72) + Math.min(8, Math.abs(vel) * .18));
        mqv += (tgt - mqv) * (1 - Math.pow(.965, dt)); /* eases momentum, hover and scroll boost alike */
        mqx += mqv * dt;
      }
      mqx = ((mqx % mqUnitLen) - mqUnitLen) % mqUnitLen;
      const off = mqx.toFixed(2);
      if (off !== lastOff) { lastOff = off; mq.style.transform = `translate3d(${off}px,0,0)`; }
    }

    if (fnd && ftrack) {
      const r = fnd.getBoundingClientRect(), len = fnd.offsetHeight - innerHeight;
      const p = cl(-r.top / Math.max(1, len));
      ftrack.style.transform = `translateX(${-p * (ftrack.scrollWidth - fnd.clientWidth)}px)`;
    }

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

