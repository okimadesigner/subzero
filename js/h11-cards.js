/* Hero 11 (?hero=11): "Inside SubZero" cards get flat, static artwork instead of videos and live demos.
   Two layouts to compare: ?cards=a (tinted art strip beside the text) and ?cards=b (full-colour tile above the text, the default).
   Colours are Subzero tokens, set in css/h11-cards.css. Runs only on ?hero=11, before sections.js. */
(function () {
  const H = document.documentElement;
  if (!H.classList.contains('h11')) return;
  const fnd = document.getElementById('fnd');
  if (!fnd) return;
  const variant = /[?&]cards=a\b/.test(location.search) ? 'a' : 'b';
  fnd.classList.add('fnd-art', 'fnd-art--' + variant);

  /* One drawing per card, in card order. k = ink, f = accent (the card's colour). 160 x 120 grid, content kept near the centre. */
  const ART = [
    ['Colour', 'actionSecondary',
      '<circle class="f ks" cx="34" cy="60" r="21"/><path class="k" d="M80 39a21 21 0 0 1 0 42z"/><circle class="ks" cx="80" cy="60" r="21" fill="none"/><circle class="k" cx="126" cy="60" r="21"/>'],
    ['Typography', 'actionTertiary',
      '<text class="k" x="80" y="82" text-anchor="middle" font-family="Lato,sans-serif" font-weight="900" font-size="68">Aa</text><rect class="k" x="40" y="94" width="80" height="4" rx="2"/><rect class="f" x="40" y="94" width="30" height="4" rx="2"/>'],
    ['Elevation', 'supportVariable',
      '<rect class="f ks" x="30" y="16" width="84" height="48" rx="10" opacity=".55"/><rect class="f ks" x="38" y="34" width="84" height="48" rx="10" opacity=".8"/><rect class="f ks" x="46" y="52" width="84" height="48" rx="10"/>'],
    ['Radius', 'supportWarning',
      '<path class="f ks" d="M32 20H80A40 40 0 0 1 120 60V100H32Z"/><path class="ks" d="M80 60L108 32" fill="none" stroke-dasharray="4 5"/><circle class="k" cx="80" cy="60" r="4"/>'],
    ['Components', 'actionPrimary',
      '<rect class="k" x="26" y="20" width="108" height="30" rx="15"/><rect class="f" x="46" y="32" width="44" height="6" rx="3"/><rect class="ks" x="26" y="66" width="62" height="34" rx="8" fill="none"/><rect class="k" x="40" y="80" width="30" height="6" rx="3"/><rect class="f ks" x="98" y="72" width="36" height="22" rx="11"/><circle class="k" cx="123" cy="83" r="8"/>'],
    ['Accessibility', 'supportPositive',
      '<circle class="ks" cx="80" cy="60" r="42" fill="none"/><circle class="k" cx="80" cy="36" r="7"/><path class="ks" d="M52 52H108M80 52V74M80 74L66 96M80 74L94 96" fill="none" stroke-width="6"/>']
  ];

  fnd.querySelectorAll('.fc').forEach((card, i) => {
    const a = ART[i];
    const md = card.querySelector('.md');
    if (!a || !md) return;
    md.className = 'md';
    md.setAttribute('role', 'img');
    md.setAttribute('aria-label', a[0] + ' artwork');
    md.style.setProperty('--tile', 'var(--ds-colour-' + a[1] + ')');
    md.innerHTML = '<svg viewBox="0 0 160 120" aria-hidden="true" focusable="false">' + a[2] + '</svg>';
  });
})();
