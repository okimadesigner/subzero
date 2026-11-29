/* Content page (#/content). All copy comes from SZ.CONTENT in data.js.
   Renders the sections, and runs four small demos: tone explorer, 3:2:2 number grouping,
   UK/US spelling check and the word search. Loaded before pages.js so the router's reveal and scroll-spy see it. */
(() => {
  'use strict';
  const C = window.SZ && SZ.CONTENT, root = document.getElementById('pageContent');
  if (!C || !root) return;

  const $ = (s, r = root) => r.querySelector(s);
  const $$ = (s, r = root) => [...r.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const esc = s => String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const ICO = n => `<svg class="i" aria-hidden="true"><use href="#i-${n}"/></svg>`;
  const head = (p, k) => { $('#c' + k + 'N').textContent = p.n; $('#c' + k + 'T').textContent = p.title; $('#c' + k + 'L').textContent = p.lead; };

  /* segmented control: the pill (.ind) follows the pressed button, even when the page is shown later */
  function seg(el, on) {
    const btns = $$('button', el), ind = $('.ind', el);
    const place = () => { const b = btns.find(x => x.getAttribute('aria-pressed') === 'true'); if (b && ind && b.offsetWidth) { ind.style.left = b.offsetLeft + 'px'; ind.style.width = b.offsetWidth + 'px'; } };
    btns.forEach(b => b.addEventListener('click', () => { btns.forEach(x => x.setAttribute('aria-pressed', String(x === b))); place(); on(b.dataset.v); }));
    if (window.ResizeObserver) new ResizeObserver(place).observe(el);
    place();
    return place;
  }

  /* ---------- hero ---------- */
  const R = C.roadmap, topics = R.phases.flatMap(p => p.topics);
  const complete = topics.filter(t => R.statuses[t[1]] === 'done').length;
  $('#cCrumb').textContent = C.hero.crumb;
  $('#cH1').innerHTML = C.hero.h1.map(esc).join('<br>');
  $('#cLead').textContent = C.hero.lead;
  const STATS = [[topics.length, 'Topics in the roadmap'], [complete, 'Delivered or done'], [C.tone.moments.length, 'Moments in the tone guide'], [C.principles.items.length, 'Principles']];
  $('#cStats').innerHTML = STATS.map(([n, l]) => `<div><b data-to="${n}">${RM ? n : 0}</b><span>${esc(l)}</span></div>`).join('');
  $('#cStatsNote').textContent = 'Counted from the roadmap below. Delivered and done both count as complete.';
  if (!RM) {
    const cio = new IntersectionObserver(es => es.forEach(e => {
      if (!e.isIntersecting) return; cio.unobserve(e.target);
      const n = +e.target.dataset.to, t0 = performance.now();
      const tick = t => { const k = Math.min(1, (t - t0) / 900); e.target.textContent = Math.round(n * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(tick); };
      requestAnimationFrame(tick);
    }), { threshold: .4 });
    $$('#cStats b').forEach(b => cio.observe(b));
  }
  $('#csubIn').innerHTML = C.hero.nav.map(([l, s, id]) => `<a href="#/content/${s}" data-s="${id}">${esc(l)}</a>`).join('');

  /* ---------- 01 principles ---------- */
  head(C.principles, 'p');
  $('#cPrin').innerHTML = C.principles.items.map((p, i) => `<article class="cp"><span class="cpi">${String(i + 1).padStart(2, '0')}</span><h3>${esc(p.t)}</h3>
    <div class="cdo"><b>${ICO('check')}Do</b><p>${esc(p.do)}</p></div><div class="cdn"><b><svg class="i" aria-hidden="true" viewBox="0 0 24 24"><path d="M6 6l12 12M18 6L6 18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>Don’t</b><p>${esc(p.dont)}</p></div></article>`).join('');

  /* ---------- 02 voice ---------- */
  head(C.voice, 'v');
  $('#cVoice').innerHTML = C.voice.traits.map(t => `<article class="cvt"><h3>${esc(t.t)}</h3><p>${esc(t.d)}</p></article>`).join('');
  $('#cGram').innerHTML = `<h3>${esc(C.voice.grammarTitle)}</h3><ul>${C.voice.grammar.map(g => `<li>${esc(g)}</li>`).join('')}</ul>`;

  /* ---------- 03 tone explorer ---------- */
  head(C.tone, 't');
  const T = C.tone, L = T.labels;
  $('#cTone').innerHTML = `<div class="ctn-list" role="tablist" aria-label="${esc(L.moments)}" aria-orientation="vertical">${T.moments.map((m, i) => `<button type="button" role="tab" id="tm-${m.id}" aria-selected="${i === 0}" tabindex="${i === 0 ? 0 : -1}" aria-controls="tmPanel" data-i="${i}">${esc(m.t)}</button>`).join('')}</div>
    <div class="ctn-panel" id="tmPanel" role="tabpanel" aria-live="polite">
      <div class="ctn-top"><h3 id="tmTitle"></h3><div class="seg sm" id="tmUser" role="group" aria-label="User type"><span class="ind"></span>${T.users.map(([v, l], i) => `<button type="button" data-v="${v}" aria-pressed="${i === 0}">${esc(l)}</button>`).join('')}</div></div>
      <div class="ctn-in" id="tmIn"></div>
      <p class="fnote" style="margin:20px 0 0">${esc(L.note)}</p>
    </div>`;
  let mi = 0, mu = T.users[0][0];
  const tmIn = $('#tmIn');
  const paintTone = anim => {
    const m = T.moments[mi], d = m[mu];
    $('#tmTitle').textContent = m.t;
    tmIn.innerHTML = `<div class="ctn-row"><span>${esc(L.emotion)}</span><div class="chips">${d.emotion.split(', ').map(e => `<i>${esc(e)}</i>`).join('')}</div></div>
      <div class="ctn-row"><span>${esc(L.tone)}</span><p class="big">${esc(d.tone)}</p></div>
      <div class="ctn-row"><span>${esc(L.write)}</span><ul>${d.write.map(w => `<li>${esc(w)}</li>`).join('')}</ul></div>
      <div class="ctn-ex"><span>${esc(L.ex)} · ${esc(L.exNote)}</span><p>${esc(d.ex)}</p></div>`;
    if (anim && !RM && window.gsap) gsap.fromTo(tmIn.children, { opacity: 0, y: 10 }, { opacity: 1, y: 0, duration: .4, stagger: .05, ease: 'power2.out', clearProps: 'all' });
  };
  const tabs = $$('.ctn-list button');
  const pick = i => { mi = i; tabs.forEach((b, j) => { b.setAttribute('aria-selected', String(j === i)); b.tabIndex = j === i ? 0 : -1; }); paintTone(true); };
  tabs.forEach((b, i) => {
    b.addEventListener('click', () => pick(i));
    b.addEventListener('keydown', e => {
      const k = { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }[e.key];
      if (k) { e.preventDefault(); const n = (i + k + tabs.length) % tabs.length; pick(n); tabs[n].focus(); }
      else if (e.key === 'Home') { e.preventDefault(); pick(0); tabs[0].focus(); }
      else if (e.key === 'End') { e.preventDefault(); pick(tabs.length - 1); tabs[tabs.length - 1].focus(); }
    });
  });
  seg($('#tmUser'), v => { mu = v; paintTone(true); });
  paintTone(false);

  /* ---------- 04 india rules ---------- */
  head(C.india, 'i');
  const I = C.india, NL = I.numLabels;
  const grpIN = s => { s = String(s); if (s.length <= 3) return s; const last = s.slice(-3); let rest = s.slice(0, -3), out = []; while (rest.length > 2) { out.unshift(rest.slice(-2)); rest = rest.slice(0, -2); } if (rest) out.unshift(rest); return out.join(',') + ',' + last; };
  const grpIntl = s => String(s).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  const inWords = n => {
    if (!n) return '—';
    const cr = Math.floor(n / 1e7), lk = Math.floor(n % 1e7 / 1e5), th = Math.floor(n % 1e5 / 1e3), rest = n % 1e3, p = [];
    if (cr) p.push(grpIN(cr) + ' crore'); if (lk) p.push(lk + ' lakh'); if (th) p.push(th + ' thousand'); if (rest) p.push(rest);
    return p.join(' ');
  };
  $('#cNum').innerHTML = `<h3>${esc(I.numTitle)}</h3><p>${esc(I.numLead)}</p>
    <label for="cnIn">${esc(NL.amount)}</label>
    <div class="cn-in"><span aria-hidden="true">₹</span><input id="cnIn" inputmode="numeric" autocomplete="off" maxlength="14" value="12500000"></div>
    <div class="cn-pre">${I.numPresets.map(n => `<button type="button" data-n="${n}">${grpIN(n)}</button>`).join('')}</div>
    <dl class="cn-out"><div class="hi"><dt>${esc(NL.india)}</dt><dd id="cnIN"></dd></div><div><dt>${esc(NL.intl)}</dt><dd id="cnIT"></dd></div><div><dt>${esc(NL.say)}</dt><dd id="cnW"></dd></div></dl>`;
  const cnIn = $('#cnIn');
  const paintNum = () => {
    const d = cnIn.value.replace(/\D/g, '').replace(/^0+(?=\d)/, '').slice(0, 12), n = d ? +d : 0;
    $('#cnIN').textContent = d ? '₹' + grpIN(d) : '—'; $('#cnIT').textContent = d ? grpIntl(d) : '—'; $('#cnW').textContent = d ? inWords(n) : '—';
  };
  cnIn.addEventListener('input', () => { const p = cnIn.value.replace(/\D/g, '').slice(0, 12); if (p !== cnIn.value) cnIn.value = p; paintNum(); });
  $$('.cn-pre button').forEach(b => b.addEventListener('click', () => { cnIn.value = b.dataset.n; paintNum(); }));
  paintNum();

  /* spelling: only clear-cut US forms are flagged; license and practice depend on noun or verb */
  const SP = [[/\bprogram(s?)\b/gi, 'programme$1'], [/\bdefense\b/gi, 'defence'], [/\borganiz(e|es|ed|ing)\b/gi, 'organis$1'], [/\blabor\b/gi, 'labour'], [/\bbehavior(s?)\b/gi, 'behaviour$1'], [/\bcanceled\b/gi, 'cancelled'], [/\bcanceling\b/gi, 'cancelling'], [/\bjewelry\b/gi, 'jewellery'], [/\bcheckbook(s?)\b/gi, 'chequebook$1']];
  const SL = I.spellLabels;
  $('#cSpell').innerHTML = `<h3>${esc(I.spellTitle)}</h3><p>${esc(I.spellLead)}</p>
    <label for="csIn" class="sr-only">Copy to check</label><textarea id="csIn" rows="4" spellcheck="false">${esc(I.spellSample)}</textarea>
    <div class="cs-out" id="csOut" aria-live="polite"></div>
    <p class="fnote">${esc(I.spellNote)}</p>
    <details class="cs-all"><summary>All ten pairs</summary><table><thead><tr><th scope="col">${esc(SL.uk)}</th><th scope="col">${esc(SL.us)}</th><th scope="col">Note</th></tr></thead><tbody>${I.spell.map(r => `<tr><td>${esc(r[0])}</td><td>${esc(r[1])}</td><td>${esc(r[2])}</td></tr>`).join('')}</tbody></table></details>`;
  const csIn = $('#csIn'), csOut = $('#csOut');
  const paintSpell = () => {
    const t = csIn.value, hits = [];
    SP.forEach(([re, to]) => { re.lastIndex = 0; let m; while ((m = re.exec(t))) { let r = m[0].replace(re, to); re.lastIndex = m.index + m[0].length; if (/^[A-Z]/.test(m[0])) r = r[0].toUpperCase() + r.slice(1); hits.push({ i: m.index, from: m[0], to: r }); } });
    hits.sort((a, b) => a.i - b.i);
    let html = '', at = 0; hits.forEach(h => { html += esc(t.slice(at, h.i)) + `<mark>${esc(h.from)}</mark>`; at = h.i + h.from.length; }); html += esc(t.slice(at));
    csOut.innerHTML = hits.length ? `<p class="cs-text">${html}</p><ul>${hits.map(h => `<li><s>${esc(h.from)}</s> → <b>${esc(h.to)}</b></li>`).join('')}</ul>` : `<p class="cs-ok">${ICO('check')}${esc(SL.clean)}</p>`;
  };
  csIn.addEventListener('input', paintSpell); paintSpell();

  $('#cLoc').innerHTML = `<h3 class="csub">${esc(I.table.title)}</h3><div class="ctable"><table><thead><tr>${I.table.head.map(h => `<th scope="col">${esc(h)}</th>`).join('')}</tr></thead><tbody>${I.table.rows.map(r => `<tr><th scope="row">${esc(r[0])}</th><td data-l="${esc(I.table.head[1])}"><span class="ok">${esc(r[1])}</span></td><td data-l="${esc(I.table.head[2])}"><span class="no">${esc(r[2])}</span></td><td data-l="${esc(I.table.head[3])}">${esc(r[3])}</td></tr>`).join('')}</tbody></table></div>
    <ul class="cusage">${I.usage.map(u => `<li>${esc(u)}</li>`).join('')}</ul>`;
  $('#cDt').innerHTML = `<h3 class="csub">${esc(I.dtTitle)}</h3><div class="cdtg">${I.dt.map(d => `<article><span>${esc(d[0])}</span><b>${esc(d[1])}</b><p>${esc(d[2])}</p></article>`).join('')}</div>`;

  /* ---------- 05 words ---------- */
  head(C.words, 'w');
  const W = C.words;
  $('#cwQ').placeholder = W.search; $('#cwS1').textContent = W.saysTitle; $('#cwS2').textContent = W.consTitle; $('#cNone').textContent = W.none;
  $('#cSay').innerHTML = W.says.map(s => `<article class="csay" data-q="${esc((s[0] + ' ' + s[1] + ' ' + s[2]).toLowerCase())}"><div class="cs-say"><span>${esc(W.say)}</span><b>${esc(s[0])}</b></div><div class="cs-not"><span>${esc(W.not)}</span><s>${esc(s[1])}</s></div>${s[2] ? `<p>${esc(s[2])}</p>` : ''}</article>`).join('');
  $('#cCons').innerHTML = W.cons.map(c => c[1] == null
    ? `<article class="ccons open" data-q="${esc(c[0].toLowerCase())}"><b>${esc(c[0])}</b><span class="tag">${esc(W.open)}</span></article>`
    : `<article class="ccons" data-q="${esc((c[0] + ' ' + c[1] + ' ' + c[2]).toLowerCase())}"><b>${esc(c[0])}</b><div><span>${esc(W.write)}</span><p>${esc(c[1])}</p></div><div class="dn"><span>${esc(W.dont)}</span><p>${esc(c[2])}</p></div></article>`).join('');
  const cwQ = $('#cwQ'), cNone = $('#cNone');
  cwQ.addEventListener('input', () => {
    const q = cwQ.value.trim().toLowerCase(); let n = 0;
    $$('.csay,.ccons').forEach(a => { const hit = !q || a.dataset.q.includes(q); a.hidden = !hit; if (hit) n++; });
    cNone.hidden = n > 0; $('#cwS1').hidden = !$$('.csay').some(a => !a.hidden); $('#cwS2').hidden = !$$('.ccons').some(a => !a.hidden);
  });

  /* ---------- 06 content review ---------- */
  head(C.skill, 's');
  const S = C.skill;
  $('#cSkill').innerHTML = `<ol class="csteps">${S.steps.map((s, i) => `<li><span>${i + 1}</span><div><b>${esc(s[0])}</b><p>${esc(s[1])}</p></div></li>`).join('')}</ol>
    <div class="cfind"><h3>${esc(S.findingsTitle)}</h3><ul>${S.findings.map(f => `<li><s>${esc(f[0])}</s><i aria-hidden="true">→</i><b>${esc(f[1])}</b><em>${esc(f[2])}</em></li>`).join('')}</ul><p class="fnote">${esc(S.findingsNote)}</p><a class="btn bs" href="#/content/words">${esc(S.cta)}${ICO('arrow')}</a></div>`;

  /* ---------- 07 roadmap ---------- */
  head(R, 'r');
  $('#cRoad').innerHTML = R.phases.map(p => { const done = p.topics.filter(t => R.statuses[t[1]] === 'done').length;
    return `<article class="crp"><header><span>${esc(p.n)}</span><h3>${esc(p.t)}</h3><em>${done} of ${p.topics.length}</em></header><div class="bar" role="img" aria-label="${done} of ${p.topics.length} topics complete"><i style="--w:${Math.round(done / p.topics.length * 100)}%"></i></div>
      <ul>${p.topics.map(t => `<li><span class="tn">${esc(t[0])}</span><span class="st s-${R.statuses[t[1]]}">${esc(t[1])}</span><span class="tg${t[2] ? ' on' : ''}">${esc(t[2] ? R.onPage : R.soon)}</span></li>`).join('')}</ul></article>`; }).join('') + (R.dates ? `<p class="fnote crnote">${esc(R.dates)}</p>` : '');
  $('#cNotes').innerHTML = `<summary>${esc(C.notes.title)}</summary><p>${esc(C.notes.lead)}</p><ul>${C.notes.items.map(n => `<li>${esc(n)}</li>`).join('')}</ul>`;
})();
