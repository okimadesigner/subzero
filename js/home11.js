/* Subzero Hero 11 (?hero=11): the home sections below the hero are the same as Hero 2's (nothing is swapped).
   The one addition: figures that are team estimates carry a * and the page says so. Runs only on ?hero=11. */
(function () {
  const H = document.documentElement;
  if (!H.classList.contains('h11')) return;
  const racc = document.getElementById('racc');
  if (!racc) return;
  /* These figures have no measured source yet. The counts (64, 6, 4, 3, 48px, 1) are facts and carry no mark. */
  const ESTIMATES = new Set(['70%', '60%', '30%', '40%', '50%']);
  racc.querySelectorAll('.imp b').forEach(b => {
    if (!ESTIMATES.has(b.textContent.trim())) return;
    b.classList.add('h11-est'); /* the * is drawn by CSS (::after), so the number counter that rewrites textContent cannot remove it */
  });
  const note = document.createElement('p');
  note.className = 'h11-est-note';
  note.textContent = '* Team estimates, based on observation and team discussions. They will be replaced with measured figures.';
  racc.after(note);
})();
