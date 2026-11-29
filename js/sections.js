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
  const MQS = [
    ['64', 'Components'],
    ['24', 'Live products'],
    ['82%', 'Production UI'],
    ['96%', 'WCAG 2.1 AA'],
    ['35%', 'Faster handoff'],
    ['98%', 'Test coverage'],
    ['3', 'Themes']
  ];
  const mq = $('#mq'), mqSec = $('#mqSec'), mqPathEl = $('#mqPath'), mqSvg = $('#mqSvg');
  const MQ_W = 1440, MQ_H = 100, MQ_Y = 50, MQ_GAP = 40;
  let mqUnitLen = 0, mqHover = false, mqDir = -1, mqv = 0, mqx = 0, mqDrag = null, mqTry = 0;

  /* Seamless loop: the text is one repeating unit on a straight path. The unit's period is measured from the
     real glyph positions (getComputedTextLength() ignores dx), so wrapping by one period is exact. */
  function buildMq() {
    if (!mq || !mqPathEl) return;
    mqPathEl.setAttribute('d', `M0 ${MQ_Y} H${MQ_W * 8}`); /* visible window is x 0..1440; offsets are always <= 0; the path must outlast every unit */
    const unit = () => `<tspan class="mq-unit">${MQS.map(([n, l]) =>
      `<tspan class="mq-num">${n}</tspan><tspan class="mq-lbl" dx="18">${l}</tspan><tspan class="mq-sep" dx="${MQ_GAP}">◆</tspan><tspan dx="${MQ_GAP}">&#160;</tspan>`).join('')}</tspan>`;
    mq.setAttribute('startOffset', '0');
    mq.innerHTML = unit() + unit();
    const units = mq.querySelectorAll('.mq-unit'), txt = mq.parentNode;
    if (units.length < 2 || !units[0].getComputedTextLength()) { mqUnitLen = 0; return; } /* not rendered yet (another page is showing, or fonts pending): retried from the frame loop */
    const first = units[0].textContent.length;
    const L = txt.getStartPositionOfChar(first).x - txt.getStartPositionOfChar(0).x;
    if (!(L > 50)) { mqUnitLen = 0; return; }
    const n = Math.ceil(MQ_W / L) + 1; /* enough units to cover the window at any offset */
    mq.innerHTML = Array.from({ length: n }, unit).join('');
    mq.setAttribute('startOffset', mqx.toFixed(2));
    mqUnitLen = L;
  }
  if (mq) {
    buildMq();
    if (document.fonts && document.fonts.ready) document.fonts.ready.then(buildMq);
    addEventListener('resize', () => { if (!mqUnitLen) buildMq(); });

    /* hover slows it; drag moves it with momentum, then it eases back to cruising in the direction you threw it */
    const mqScale = () => { const r = mqSvg.getBoundingClientRect(); return Math.max(r.width / MQ_W, r.height / MQ_H) || 1; };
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
    if (mob()) { fnd.style.height = ''; return; }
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
    elv.style.boxShadow = `0 ${dp * 1.2 + 1}px ${dp * 3 + 3}px rgba(40,40,40,${.1 + dp * .012}), 0 ${dp * .4}px ${dp}px rgba(40,40,40,.06)`;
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
    $('#rr').value = i;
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
  /* Illustrative before/after pairs, written to the content rules (see SZ.CONTENT) */
  const EX = [
    { t: 'Payment error', b: 'Error 402: Transaction failed!!', g: "That didn't go through. Check your balance and try again.", r: ['Plain words', 'Say what to do next', 'No exclamation marks'] },
    { t: 'Button', b: 'CLICK HERE TO PROCEED', g: 'Continue', r: ['Sentence case', 'Say "continue"', 'Keep it short'] },
    { t: 'Amount and time', b: 'You have received Rs.100000 at 14:00 hrs', g: 'You received ₹1,00,000 at 2:00 pm', r: ['₹ and 3:2:2 grouping', 'Lowercase am and pm', 'Plain words'] },
    { t: 'Date', b: 'Bill due on 10/05/23', g: 'Bill due on 5 October 2023', r: ['Month in words', 'Full year', 'No ambiguous dates'] },
    { t: 'Log in', b: 'Please Sign-In with your MPIN', g: 'Log in with your mPIN', r: ['Say "log in"', 'Spell it mPIN', 'Sentence case'] },
    { t: 'KYC nudge', b: 'Kindly complete your KYC to proceed', g: 'Complete your e-KYC to continue', r: ['Skip "kindly"', 'Spell it e-KYC', 'Say "continue"'] },
    { t: 'Empty state', b: 'No data found.', g: "No transactions yet. They'll show up here.", r: ['Talk to "you"', 'Say what happens next', 'Plain words'] }
  ];
  const ctabs = $('#ctabs'), cbad = $('#cbad'), cgood = $('#cgood'), rules = $('#rules');
  if (ctabs && cbad && cgood && rules) {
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
  /* ---------- AI readiness: impact drawer ---------- */
  const AIG = {
    cc: {
      t: 'Code Connect', st: 'Live', who: ['Design', 'Dev'],
      intro: 'Every SubZero component in Figma is linked to the real code behind it. When a designer opens a button in Dev Mode, they see the production component and its props, so what is designed is what gets built.',
      impact: [['64', 'components linked to code'], ['1:1', 'Figma variants to code props'], ['35%', 'faster design-to-dev handoff']],
      use: ['Designers hand off a component by name instead of marking up redlines.', 'Developers start from the production import, not a screenshot.', 'Mappings are refreshed with every SubZero release, so they do not drift.']
    },
    mcp: {
      t: 'MCP integrations', st: 'Beta', who: ['Design · Figma', 'Dev · IDE'],
      intro: 'Our MCP server lets AI assistants work with SubZero directly: the components, the tokens and the content rules. Designers use it in Figma and developers use it in their IDE, and both get answers from the same source.',
      impact: [['2', 'places it works: Figma and the IDE'], ['1', 'source of truth behind every answer'], ['0', 'lookalike components in generated screens']],
      use: ['A first draft of a screen is built from real SubZero components, not lookalikes.', 'Component code arrives with the right props and tokens.', 'Answers point back to the SubZero page they came from.']
    },
    aic: {
      t: 'AI components', st: 'Beta', who: ['Design', 'Dev'],
      intro: 'Ready-made parts for AI features in Axis Bank products. Every assistant looks, labels and behaves the same way, and customers always know when AI is involved.',
      impact: [['3', 'rules every AI feature follows'], ['1', 'AI label, shared across products'], ['100%', 'of AI answers offer a way to reach a person']],
      use: ['Anything AI writes or suggests carries the AI label.', 'A person is always one tap away.', 'AI never confirms a payment on its own.']
    },
    lint: {
      t: 'Content audit skill', st: 'In use', who: ['Design · Figma agent'],
      intro: 'A skill built for the Figma agent. It audits screens against the SubZero content rules, so designers get the same review in minutes that used to take a manual pass. The result is plain, consistent language in every product.',
      impact: [['Rules', 'checks words, numbers, dates and errors'], ['Figma', 'runs on the screens you are designing'], ['1', 'voice across every Axis Bank product']],
      use: ['Flags words we avoid, like “Kindly” and “VPA”, and suggests the preferred wording.', 'Fixes number, date and currency formats, like ₹1,00,000 and 2:00 pm.', 'Turns vague errors into clear messages with a next step.']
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
    $('#aipk').textContent = 'Impact';
    aipb.innerHTML = `<p class="intro">${escH(g.intro)}</p><div class="meta"><span class="st${g.st === 'Beta' ? ' beta' : ''}">${g.st}</span>${g.who.map(w => `<span>${w}</span>`).join('')}</div><h4>The impact</h4><div class="aimp">${g.impact.map(([n, l]) => `<div><b>${escH(n)}</b><span>${escH(l)}</span></div>`).join('')}</div><h4>How our team uses it</h4><ul class="gets">${g.use.map(x => `<li>${escH(x)}</li>`).join('')}</ul>`;
    $('#aipn').textContent = 'Figures are sample data until verified.';
    $('#aidoc').onclick = () => toast('Opening ' + g.t + ' documentation');
    aid.classList.add('on');
    aid.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    aipb.scrollTop = 0;
    setTimeout(() => $('.aix').focus(), 60);
  }
  function closeAI() {
    if (!aid || !aid.classList.contains('on')) return;
    aid.classList.remove('on');
    aid.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
    aiLast && aiLast.focus && aiLast.focus();
  }
  /* ---------- AI chat card: a looping loan-journey conversation (SZ.AICHAT, illustrative) ---------- */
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
      if (off !== lastOff) { lastOff = off; mq.setAttribute('startOffset', off); }
    }

    if (!mob() && fnd && ftrack) {
      const r = fnd.getBoundingClientRect(), len = fnd.offsetHeight - innerHeight;
      const p = cl(-r.top / Math.max(1, len));
      ftrack.style.transform = `translateX(${-p * (ftrack.scrollWidth - fnd.clientWidth)}px)`;
    }

    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
})();

