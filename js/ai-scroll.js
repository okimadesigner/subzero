/* AI readiness: scroll-driven entrance, after habito.studio's "Our services" section.
   Their motion, kept: letters rise from far below the screen at 1.5x scale, one after another, while the
   heading line slides in from the right; then the cards rise from below the screen one after another
   into the grid. Everything is scrubbed to scroll (scrub: 1) on a pinned stage.
   Changed for SubZero: the heading stays at the site's own size and finishes before the cards arrive, so
   it is never covered. Cards use the CSS 'translate' property, so their hover lift still works.
   Wide screens where the stage fits: pinned. Phones and short screens: no pin, same motion per element.
   Reduced motion: nothing moves. */
(function () {
  var sec = document.getElementById('ai');
  if (!sec || !window.gsap || !window.ScrollTrigger) return;
  if (/[?&](capture|stage)\b/.test(location.search) || document.documentElement.classList.contains('sz-stage')) return;
  gsap.registerPlugin(ScrollTrigger);

  var head = sec.querySelector('.aih'), h = head && head.querySelector('h2.h');
  var cards = [].slice.call(sec.querySelectorAll('.aic'));
  if (!h || !cards.length) return;
  var kick = head.querySelector('.k'), lead = head.querySelector('.lead');

  /* split the heading into words and letters; screen readers get the plain sentence */
  var label = h.textContent.replace(/\s+/g, ' ').trim();
  h.setAttribute('aria-label', label);
  var frag = document.createDocumentFragment();
  [].slice.call(h.childNodes).forEach(function (n) {
    if (n.nodeType === 1 && n.tagName === 'BR') { frag.appendChild(document.createElement('br')); return; }
    var t = n.textContent;
    t.split(/(\s+)/).forEach(function (w) {
      if (!w) return;
      if (/^\s+$/.test(w)) { frag.appendChild(document.createTextNode(' ')); return; }
      var ws = document.createElement('span'); ws.className = 'aiw'; ws.setAttribute('aria-hidden', 'true');
      w.split('').forEach(function (c) { var cs = document.createElement('span'); cs.className = 'aich'; cs.textContent = c; ws.appendChild(cs); });
      frag.appendChild(ws);
    });
  });
  h.textContent = ''; h.appendChild(frag);
  var chars = [].slice.call(h.querySelectorAll('.aich'));

  var mm = gsap.matchMedia();
  var fits = function () {
    /* the stage needs the whole heading and the card row on one screen, under the 64px nav */
    var w = sec.querySelector('.ai__pin > .wrap');
    return w.offsetHeight + 64 + 24 <= innerHeight;
  };

  mm.add({ motion: '(prefers-reduced-motion: no-preference)', wide: '(min-width: 1101px)' }, function (ctx) {
    if (!ctx.conditions.motion) return;
    sec.classList.add('is-anim');
    var pin = ctx.conditions.wide && fits();

    if (pin) {
      sec.classList.add('is-pin');
      gsap.set(cards, { translate: '0px 100vh' }); /* a staggered tween inside a timeline only pre-renders its first target */
      var tl = gsap.timeline({
        defaults: { ease: 'power1.out' },
        scrollTrigger: { trigger: sec, start: 'top 85%', end: 'bottom bottom', scrub: 1, invalidateOnRefresh: true }
      });
      /* 1. the heading line slides in from the right while each letter rises from below the screen */
      tl.fromTo(head, { x: function () { return innerWidth * .12; } }, { x: 0, duration: 1.85, ease: 'power2.out' }, 0)
        .from(chars, { yPercent: 130, rotateX: -85, rotateZ: function (i) { return i % 2 ? 6 : -6; }, scale: 1.25, opacity: 0, filter: 'blur(14px)', transformOrigin: '50% 100%', transformPerspective: 700, duration: .6, stagger: { each: .04, from: 'start' }, ease: 'back.out(1.5)' }, 0)
        .from([kick, lead].filter(Boolean), { opacity: 0, y: 24, filter: 'blur(8px)', duration: .6, stagger: .15 }, .9)
      /* 2. the cards swing up from below the screen, one after another, and settle flat */
        .fromTo(cards, { translate: '0px 100vh', rotate: function (i) { return i % 2 ? 5 : -5; }, scale: .9 }, { translate: '0px 0vh', rotate: 0, scale: 1, duration: 1, stagger: .2, ease: 'power3.out', immediateRender: false }, 1.5)
      /* 3. a short hold, so the finished section rests before the page moves on */
        .to({}, { duration: .4 });
      return function () { sec.classList.remove('is-pin', 'is-anim'); gsap.set(cards, { clearProps: 'translate,rotate,scale' }); };
    }

    /* no pin: the same motion, each part driven by its own position on screen */
    gsap.timeline({ scrollTrigger: { trigger: h, start: 'top 98%', end: 'top 45%', scrub: 1 } })
      .fromTo(head, { x: function () { return innerWidth * .1; } }, { x: 0, duration: 1.85, ease: 'power2.out' }, 0)
      .from(chars, { yPercent: 130, rotateX: -85, rotateZ: function (i) { return i % 2 ? 6 : -6; }, scale: 1.25, opacity: 0, filter: 'blur(14px)', transformOrigin: '50% 100%', transformPerspective: 700, duration: .6, stagger: { each: .04 }, ease: 'back.out(1.5)' }, 0)
      .from([kick, lead].filter(Boolean), { opacity: 0, y: 24, filter: 'blur(8px)', duration: .6, stagger: .15 }, .9);
    cards.forEach(function (c, i) {
      /* cards that share a row start together, so later ones take longer: the stagger survives without a pin */
      var row = c.offsetTop === cards[0].offsetTop ? i : 0;
      gsap.fromTo(c, { translate: '0px 35vh', rotate: i % 2 ? 4 : -4, scale: .92 }, {
        translate: '0px 0vh', rotate: 0, scale: 1, ease: 'power3.out',
        scrollTrigger: { trigger: c, start: 'top bottom', end: 'top ' + (60 - row * 9) + '%', scrub: 1, invalidateOnRefresh: true }
      });
    });
    return function () { sec.classList.remove('is-anim'); gsap.set(cards, { clearProps: 'translate,rotate,scale' }); };
  });

  /* "AI readiness" links: land where the section is finished, not at the top of its scroll track */
  window.__szAiEnd = function () {
    var r = sec.getBoundingClientRect();
    return sec.classList.contains('is-pin') ? r.top + scrollY + sec.offsetHeight - innerHeight : null;
  };
  document.addEventListener('click', function (e) {
    var a = e.target.closest && e.target.closest('a[href="#/home/ai"]');
    if (!a || !sec.classList.contains('is-pin') || !a.closest('.sz-sections')) return;
    e.preventDefault(); e.stopImmediatePropagation();
    scrollTo({ top: window.__szAiEnd(), behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  }, true);

  /* heights above this section can change after fonts and images load */
  addEventListener('load', function () { ScrollTrigger.refresh(); });
})();
