/* Hero 11 (?hero=11): the headline's words and their stickers.
   Each sticker is original artwork on a 64x64 grid. Colours are Subzero tokens only, set in css/hero11.css (.c1 to .c4, .w);
   the white die-cut outline is the same shapes again, thickened (.o). Nothing here is a brand or third-party mark. */
(function () {
  const MARK = (window.SZ && SZ.MARK) || '';
  /* shapes: filled in token colours; detail: white strokes and dots drawn on top; rot: resting tilt in degrees */
  const ART = {
    tokens: { rot: -9,
      shapes: '<rect x="5" y="7" width="46" height="15" rx="7.5" class="c1"/><rect x="13" y="25" width="46" height="15" rx="7.5" class="c3"/><rect x="5" y="43" width="38" height="15" rx="7.5" class="c2"/>',
      detail: '<circle cx="14" cy="14.5" r="3.4" class="w"/><circle cx="51" cy="32.5" r="3.4" class="w"/><path d="M15 50.5h14" class="wl"/>' },
    components: { rot: 8,
      shapes: '<rect x="5" y="5" width="25" height="25" rx="8" class="c1"/><circle cx="46" cy="17.5" r="12.5" class="c2"/><rect x="5" y="34" width="25" height="25" rx="8" class="c3"/><rect x="34" y="34" width="25" height="25" rx="12.5" class="c4"/>',
      detail: '<path d="M11 17.5h13" class="wl"/><path d="M41 17.5h10" class="wl"/>' },
    themes: { rot: 12,
      shapes: '<path d="M32 32 58 32A26 26 0 0 1 19 54.5Z" class="c4"/><path d="M32 32 19 54.5A26 26 0 0 1 19 9.5Z" class="c1"/><path d="M32 32 19 9.5A26 26 0 0 1 58 32Z" class="c3"/>',
      detail: '<circle cx="32" cy="32" r="4.2" class="w"/>' },
    typography: { rot: -12,
      shapes: '<text x="4" y="48" font-size="46" class="c1 t">A</text><text x="33" y="48" font-size="34" class="c2 t">a</text>',
      detail: '' },
    content: { rot: 6,
      shapes: '<path d="M18 8h28a12 12 0 0 1 12 12v12a12 12 0 0 1-12 12H31L16 57V44h2A12 12 0 0 1 6 32V20A12 12 0 0 1 18 8Z" class="c3"/><circle cx="52" cy="11" r="8" class="c2"/>',
      detail: '<path d="M17 21h26M17 31h16" class="wl"/>' },
    access: { rot: -7,
      shapes: '<circle cx="32" cy="32" r="26" class="c3"/>',
      detail: '<circle cx="32" cy="19" r="4.6" class="w"/><path d="M17.5 28.5h29M32 28.5V39M32 39 25 50M32 39 39 50" class="wl"/>' },
    colour: { rot: 10,
      shapes: '<rect x="23" y="5" width="18" height="48" rx="8" transform="rotate(-32 32 53)" class="c2"/><rect x="23" y="5" width="18" height="48" rx="8" transform="rotate(32 32 53)" class="c4"/><rect x="23" y="5" width="18" height="48" rx="8" class="c1"/>',
      detail: '<circle cx="32" cy="52" r="4" class="w"/>' },
    scale: { rot: -10,
      shapes: '<rect x="5" y="40" width="15" height="18" rx="6" class="c2"/><rect x="24.5" y="27" width="15" height="31" rx="6" class="c1"/><rect x="44" y="8" width="15" height="50" rx="6" class="c3"/>',
      detail: '<path d="M10 48h5M29.5 38h5M49 24h5" class="wl"/>' },
    ai: { rot: 7,
      shapes: '<path d="M27 6C29 22 33 28 50 32 33 36 29 42 27 58 25 42 21 36 4 32 21 28 25 22 27 6Z" class="c2"/><path d="M50 3C51 9 53 11 60 13 53 15 51 17 50 23 49 17 47 15 40 13 47 11 49 9 50 3Z" class="c1"/>',
      detail: '' },
    system: { rot: -8,
      shapes: '<circle cx="32" cy="32" r="26" class="c2"/>',
      detail: MARK ? `<g transform="translate(13.5 13.5) scale(1.85)"><path fill-rule="evenodd" d="${MARK}" class="w"/></g>` : '' }
  };
  /* Words: [label, artwork]. Line 1 completes "Build ___ once."; line 2 completes "Bank on ___ everywhere." */
  const LINES = [
    { before: 'Build', after: 'once.', words: [['tokens', 'tokens'], ['components', 'components'], ['themes', 'themes'], ['typography', 'typography'], ['content design', 'content']] },
    { before: 'Bank on', after: 'everywhere.', words: [['accessibility', 'access'], ['colour', 'colour'], ['scalability', 'scale'], ['AI readiness', 'ai'], ['one system', 'system']] }
  ];
  const svg = key => { const a = ART[key]; return `<svg viewBox="0 0 64 64" aria-hidden="true" focusable="false"><g class="o">${a.shapes}</g>${a.shapes}${a.detail}</svg>`; };
  window.H11 = { ART, LINES, svg };
})();
