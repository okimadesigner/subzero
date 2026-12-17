/* Subzero Hero 11 (?hero=11): the home sections below the hero, ported from the /v2/ build
   (button-page/src/v2/components: Write, Ai, Impact, News). Runs only on ?hero=11, before sections.js and dots.js.
   The current sections stay in the page, hidden and renamed (#write-v1 …), so sections.js still finds what it wires up,
   and the new sections take over their ids, so the section dots, the nav highlight and #/home/… links land on them.
   Copy comes from the current site and is draft for Axis review. Percentages are team estimates, marked with *. */
(function () {
  const H = document.documentElement;
  if (!H.classList.contains('h11')) return;
  const $ = (s, r) => (r || document).querySelector(s);
  const $$ = (s, r) => [...(r || document).querySelectorAll(s)];
  const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const COMPONENT_COUNT = 36;

  const ARROW = '<svg class="v2-ico v2-ico--s" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M16.1716 10.9999L10.8076 5.63589L12.2218 4.22168L20 11.9999L12.2218 19.778L10.8076 18.3638L16.1716 12.9999H4V10.9999H16.1716Z"/></svg>';
  const ARROW_M = ARROW.replace(' v2-ico--s', '');
  const CHECK = '<svg class="v2-ico v2-ico--s v2-ico--stroke" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>';
  const head = (id, kicker, a, b, p) => `<header class="v2-sechead"><div><p class="v2-kicker">${kicker}</p><h2 class="v2-statement" id="${id}"><span>${a}</span><span class="is-muted">${b}</span></h2></div>${p ? `<p>${p}</p>` : ''}</header>`;

  /* ---------- Content design ---------- */
  const MOMENTS = [
    { t: 'Payment error', b: 'Error 402: Transaction failed!!', g: "That didn't go through. Check your balance and try again.", r: ['Plain words', 'Say what to do next', 'No exclamation marks'] },
    { t: 'Button', b: 'CLICK HERE TO PROCEED', g: 'Continue', r: ['Sentence case', 'Say "continue"', 'Keep it short'] },
    { t: 'Amount and time', b: 'You have received Rs.100000 at 14:00 hrs', g: 'You received ₹1,00,000 at 2:00 pm', r: ['₹ and 3:2:2 grouping', 'Lowercase am and pm', 'Plain words'] },
    { t: 'Date', b: 'Bill due on 10/05/23', g: 'Bill due on 10 May 2023', r: ['Month in words', 'Full year', 'No ambiguous dates'] },
    { t: 'Log in', b: 'Please Sign-In with your MPIN', g: 'Log in with your mPIN', r: ['Say "log in"', 'Spell it mPIN', 'Sentence case'] },
    { t: 'KYC nudge', b: 'Kindly complete your KYC to proceed', g: 'Complete your e-KYC to continue', r: ['Skip "kindly"', 'Spell it e-KYC', 'Say "continue"'] },
    { t: 'Empty state', b: 'No data found.', g: "No transactions yet. They'll show up here.", r: ['Talk to "you"', 'Say what happens next', 'Plain words'] }
  ];
  const rulesHtml = m => m.r.map(r => `<li>${CHECK}${esc(r)}</li>`).join('');
  const write = `<section class="v2-section v2-write" id="write" aria-labelledby="h11WriteTitle"><div class="wrap">
    ${head('h11WriteTitle', 'Content design', 'Write it the Subzero way.', 'Clear, simple and kind.', `Shared content rules turn the same moment into the same words, in every Axis Bank product. <a class="v2-inline-link" href="#/content">Explore content design ${ARROW}</a>`)}
    <div class="w-box" data-write>
      <div class="w-tabs" role="tablist" aria-label="Writing moments">${MOMENTS.map((m, i) => `<button type="button" role="tab" id="w-tab-${i}" aria-controls="w-panel" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}">${esc(m.t)}</button>`).join('')}</div>
      <div class="w-panel" id="w-panel" role="tabpanel" aria-labelledby="w-tab-0">
        <div class="w-card w-card--before"><span class="w-label"><i></i>Before</span><p class="w-text" data-before>${esc(MOMENTS[0].b)}</p></div>
        <div class="w-arrow" aria-hidden="true">${ARROW_M}</div>
        <div class="w-card w-card--after"><span class="w-label"><i></i>After</span><p class="w-text" data-after>${esc(MOMENTS[0].g)}</p><ul class="w-rules" role="list" data-rules>${rulesHtml(MOMENTS[0])}</ul></div>
      </div>
      <div class="w-progress" aria-hidden="true"><i data-bar></i></div>
    </div>
  </div></section>`;

  /* ---------- AI readiness ---------- */
  const chat = ((SZ.AICHAT && SZ.AICHAT.steps) || []).slice(0, 3);
  const AI_CARDS = [
    { id: 'cc', title: 'Figma Code Connect', text: 'Components mapped to real code, so handoff starts from production snippets.',
      art: '<div class="ai-cc"><span class="ai-chip"><i class="ai-fig"></i>Figma · Button</span><span class="ai-link"><i></i></span><span class="ai-chip ai-chip--code">&lt;Button /&gt;</span></div>' },
    { id: 'mcp', title: 'Figma MCP and code layers', text: 'Design in Figma from VS Code, on standard. Code layers run the live app on the canvas.',
      art: '<div class="ai-term"><p><b>›</b> mcp · code layers</p><p class="ai-type">Design in Figma from your editor</p><p class="ai-cursor"></p></div>' },
    { id: 'chat', title: 'AI experience patterns', text: 'Clear labels, helpful suggestions and user control.',
      art: chat.length === 3 ? `<div class="ai-chat"><p class="ai-msg ai-msg--u">${esc(chat[0].text)}</p><p class="ai-msg ai-msg--think"><i></i><i></i><i></i><span>${esc(chat[1].text)}</span></p><div class="ai-msg ai-msg--ai"><span class="ai-badge">AI</span><b>${esc(chat[2].title)}</b><span>${esc(chat[2].body)}</span><span class="ai-chips">${(chat[2].chips || []).map(x => `<i>${esc(x)}</i>`).join('')}</span></div></div>` : '' },
    { id: 'lint', title: 'Content lint', text: 'AI-assisted content audits with a Figma plugin and a rules-driven Figma agent.',
      art: '<div class="ai-lint"><p class="ai-lint__bad"><u>Kindly</u> enter your <u>VPA</u></p><p class="ai-lint__fix">Enter your UPI ID</p></div>' }
  ];
  const ai = `<section class="v2-section v2-ai" id="ai" aria-labelledby="h11AiTitle"><div class="wrap">
    ${head('h11AiTitle', 'AI readiness', 'Built to be', 'AI-ready.', 'From Figma to code to content, Subzero fits how AI-assisted teams already work.')}
    <ul class="ai-grid" role="list">${AI_CARDS.map((c, i) => `<li class="ai-card ai-card--${c.id}"><div class="ai-art" aria-hidden="true">${c.art}</div><div class="ai-body"><span class="ai-no">${String(i + 1).padStart(2, '0')}</span><h3>${c.title}</h3><p>${c.text}</p></div></li>`).join('')}</ul>
  </div></section>`;

  /* ---------- Impact across roles ---------- */
  const ROLES = [
    { id: 'design', glyph: 'D', title: 'For designers', text: 'Designers stop rebuilding buttons and spend the time on the problem.',
      stats: [[String(COMPONENT_COUNT), 'ready-made components, nothing to rebuild'], ['70%', 'less time spent rebuilding common UI', 1], ['6', 'foundations: colour, type, spacing, radius, border, elevation']],
      links: [['Get started as a designer', '#/start/designers'], ['Browse components', '#/components']] },
    { id: 'dev', glyph: '{}', title: 'For developers', text: 'Code that matches Figma line for line, tested before it ships. One system across React, UIKit, SwiftUI and Jetpack Compose.',
      stats: [['60%', 'faster build execution, with consistent output', 1], ['4', 'stacks covered: React, UIKit, SwiftUI, Compose'], ['30%', 'fewer UI defects found in review', 1]],
      links: [['Explore the Button docs', '/components/button/'], ['Browse tokens', '#/foundations']] },
    { id: 'cust', glyph: 'Aa', title: 'For customers', text: 'One familiar, accessible experience in every Axis Bank app they open.',
      stats: [['3', 'themes: light, dark and high contrast'], ['3', 'text sizes for easier reading'], ['48px', 'minimum recommended touch target']],
      links: [['Explore accessibility', '#/accessibility'], ['Read the guidelines', '#/accessibility/guidelines']] },
    { id: 'bank', glyph: '₹', title: 'For Axis Bank', text: 'Fewer rebuilds, faster launches and one brand in every product.',
      stats: [['40%', 'faster time to market for new features', 1], ['50%', 'fewer rework cycles between design and build', 1], ['1', 'brand, consistent in every product']],
      links: [['Explore the foundations', '#/foundations'], ['Read release notes', '#/releases']] }
  ];
  const impact = `<section class="v2-section v2-impact" id="who" aria-labelledby="h11ImpactTitle"><div class="wrap">
    ${head('h11ImpactTitle', 'Impact across roles', 'One system.', 'Four wins.', 'Designers, developers, customers and Axis Bank each gain something concrete from Subzero.')}
    <div class="im-row" data-impact>${ROLES.map((r, i) => `<article class="im-card${i === 3 ? ' is-open' : ''}">
      <span class="im-glyph" aria-hidden="true">${r.glyph}</span>
      <h3 class="im-head"><button type="button" aria-expanded="${i === 3}" aria-controls="im-${r.id}" id="im-b-${r.id}"><span class="im-no">${String(i + 1).padStart(2, '0')}</span><span class="im-title">${r.title}</span></button></h3>
      <div class="im-more" id="im-${r.id}" role="region" aria-labelledby="im-b-${r.id}">
        <p class="im-text">${r.text}</p>
        <dl class="im-stats">${r.stats.map(([v, t, est]) => `<div><dt class="v2-sr">${t}</dt><dd><b>${v}${est ? '<sup aria-label="team estimate">*</sup>' : ''}</b><span aria-hidden="true">${t}</span></dd></div>`).join('')}</dl>
        <ul class="im-links" role="list">${r.links.map(([l, h]) => `<li><a href="${h}">${l}${ARROW}</a></li>`).join('')}</ul>
      </div></article>`).join('')}</div>
    <p class="im-note">* Team estimates, based on observation and team discussions. They will be replaced with measured figures.</p>
  </div></section>`;

  /* ---------- What's new and Contribute (release entries are the site's sample content) ---------- */
  const RELEASES = [['2.0', 'New foundations and themes', '14 Nov 2026', '#/releases/v2-0'], ['1.9', 'Amount input and OTP patterns', '20 Oct 2026', '#/releases/v1-9'], ['1.8', 'High contrast mode for all buttons', '18 Sep 2026', '#/releases/v1-8']];
  const news = `<section class="v2-section v2-news" id="news" aria-label="What's new and contribute"><div class="wrap nw-grid">
    <div class="nw-card">
      <p class="v2-kicker">What's new</p>
      <h2 class="v2-statement nw-h"><span>Every release,</span><span class="is-muted">for every build.</span></h2>
      <ul class="nw-list" role="list">${RELEASES.map(([v, t, d, h]) => `<li><a href="${h}"><span class="nw-v">${v}</span><span class="nw-t"><b>${t}</b><small>Sample date · ${d}</small></span>${ARROW}</a></li>`).join('')}</ul>
      <a class="v2-pillbtn v2-pillbtn--soft nw-all" href="#/releases">View all release notes${ARROW}</a>
    </div>
    <div class="nw-card nw-card--contrib" data-dark>
      <svg class="nw-mark" viewBox="0 0 20 20" aria-hidden="true" focusable="false"><path fill-rule="evenodd" d="${SZ.MARK}"/></svg>
      <p class="v2-kicker">Contribute</p>
      <h2 class="v2-statement nw-h"><span>Built something twice?</span><span class="is-muted">Break the ice.</span></h2>
      <p class="nw-p">Propose a component or report an issue. Good ideas from one pod become everyone's.</p>
      <div class="nw-ctas"><a class="v2-pillbtn nw-btn--light" href="#/contribute">Propose a component</a><a class="v2-pillbtn nw-btn--line" href="#/contribute">Report an issue</a></div>
    </div>
  </div></section>`;

  /* ---------- Swap them in ---------- */
  const old = ['write', 'ai', 'who', 'news'].map(id => document.getElementById(id));
  if (old.some(el => !el)) return;
  old.forEach(el => { el.id += '-v1'; el.classList.add('h11-v1'); el.setAttribute('aria-hidden', 'true'); el.inert = true; });
  const aid = document.getElementById('aid');
  if (aid) aid.classList.add('h11-v1');
  old[0].insertAdjacentHTML('beforebegin', write + ai + impact + news);

  /* Footer sign-off: the heart as an icon, not an emoji. */
  const love = $$('footer .fb span').find(s => /Built with/.test(s.textContent));
  if (love) love.innerHTML = 'Built with <svg class="h11-heart" viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M12.001 4.529C14.35 2.42 17.98 2.49 20.243 4.757C22.505 7.025 22.583 10.637 20.479 12.993L11.999 21.485L3.521 12.993C1.417 10.637 1.496 7.019 3.757 4.757C6.022 2.493 9.645 2.417 12.001 4.529Z"/></svg><span class="v2-sr">love</span> by the DBAT team';

  /* ---------- Content design: one moment at a time; any interaction stops auto-advance ---------- */
  (function () {
    const box = $('[data-write]');
    const tabs = $$('[role="tab"]', box), panel = $('#w-panel'), before = $('[data-before]', box), after = $('[data-after]', box), rules = $('[data-rules]', box), bar = $('[data-bar]', box);
    const DWELL = 5200;
    let index = 0, auto = !RM, visible = false, hover = false, start = 0, elapsed = 0;
    function show(i, focus) {
      index = (i + MOMENTS.length) % MOMENTS.length;
      const m = MOMENTS[index];
      tabs.forEach((t, k) => { const on = k === index; t.setAttribute('aria-selected', String(on)); t.tabIndex = on ? 0 : -1; });
      panel.setAttribute('aria-labelledby', tabs[index].id);
      before.textContent = m.b; after.textContent = m.g; rules.innerHTML = rulesHtml(m);
      if (!RM) [before, after, rules].forEach((el, k) => { el.classList.remove('w-swap'); void el.offsetWidth; el.style.animationDelay = `${k * 90}ms`; el.classList.add('w-swap'); });
      const strip = tabs[0].parentElement, t = tabs[index];
      if (t.offsetLeft < strip.scrollLeft || t.offsetLeft + t.offsetWidth > strip.scrollLeft + strip.clientWidth) strip.scrollTo({ left: t.offsetLeft - 8, behavior: RM ? 'auto' : 'smooth' });
      if (focus) t.focus();
      elapsed = 0; start = performance.now();
    }
    function loop(now) {
      if (auto && visible && !hover && !document.hidden) {
        elapsed += now - start;
        bar.style.transform = `scaleX(${Math.min(1, elapsed / DWELL)})`;
        if (elapsed >= DWELL) show(index + 1);
      }
      start = now;
      if (auto) requestAnimationFrame(loop);
    }
    const stop = () => { auto = false; bar.style.transform = 'scaleX(0)'; };
    tabs.forEach((t, k) => t.addEventListener('click', () => { stop(); show(k); }));
    tabs[0].parentElement.addEventListener('keydown', e => {
      const map = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: MOMENTS.length - 1 };
      if (e.key in map) { e.preventDefault(); stop(); show(map[e.key], true); }
    });
    box.addEventListener('pointerenter', () => { hover = true; });
    box.addEventListener('pointerleave', () => { hover = false; });
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.4 }).observe(box);
    if (auto) requestAnimationFrame(n => { start = n; loop(n); });
  })();

  /* ---------- Impact: one card open at a time; hover opens on fine pointers ---------- */
  (function () {
    const cards = $$('.im-card');
    const open = card => cards.forEach(c => { const on = c === card; c.classList.toggle('is-open', on); $('button', c).setAttribute('aria-expanded', String(on)); });
    const fine = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 1024px)');
    cards.forEach(c => {
      $('button', c).addEventListener('click', () => open(c));
      let t = 0;
      c.addEventListener('pointerenter', () => { if (fine.matches) t = setTimeout(() => open(c), 90); });
      c.addEventListener('pointerleave', () => clearTimeout(t));
    });
  })();
})();
