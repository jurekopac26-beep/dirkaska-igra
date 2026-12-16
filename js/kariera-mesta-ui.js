// Kariera Atlas: the window of TRUCK DEPOT (js/kariera-mesta.js the rules; css/kariera-mesta.css).
// DOM only, no 3D (no draw calls); the window is one element in root, gone on close. Returns { el, close }.
(function () {
  'use strict';
  const M = window.KarieraMesta;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const sl = (o) => !!(o && o.sl);
  const t = (o, a, b) => sl(o) ? a : b;
  const denar = (n) => '$' + Math.round(n).toLocaleString('en-US');
  const zv = (n, od) => '<span class="km-z">' + '★'.repeat(n) + '<i>' + '★'.repeat(Math.max(0, od - n)) + '</i></span>';

  function okno(root, cls, html, onClick, back) {
    const el = document.createElement('div');
    el.className = 'km-ovoj ' + cls; el.innerHTML = html;
    let shut = false;
    const close = () => { if (shut) return; shut = true; el.removeEventListener('click', klik); document.removeEventListener('keydown', key, true); el.remove(); };
    const klik = (e) => { const q = (s) => (e.target && e.target.closest ? e.target.closest(s) : null); if (q('[data-km-x]') || e.target === el) { close(); if (back) back(); return; } onClick(q, e); };
    const key = (e) => { if (e.key === 'Escape') { e.stopPropagation(); close(); if (back) back(); } };
    el.addEventListener('click', klik); document.addEventListener('keydown', key, true);
    (root || document.body).appendChild(el);
    return { el, close };
  }
  const glava = (o, nad, ime, z, max) => '<div class="km-glava"><div><div class="km-nad">' + esc(nad) + '</div><h2>' + esc(ime) + '</h2></div>'
    + (max ? '<div class="km-skupaj">★ ' + z + '/' + max + '</div>' : '') + '<button class="km-x" data-km-x aria-label="' + t(o, 'Zapri', 'Close') + '">✕</button></div>';

  // TRUCK DEPOT. o: { view (KarieraMesta.depoView), start(id) (true: started; the window closes), close(), sl }
  function depo(root, o) {
    const v = o.view;
    const kart = v.dirke.map(d => {
      const zak = d.stanje === 'zaklenjen';
      return '<button class="km-dirka' + (zak ? ' zak' : '') + '" data-km-go="' + esc(d.id) + '"' + (zak ? ' disabled' : '') + '>'
        + '<span class="km-st">' + d.n + '</span><span class="km-ime">' + esc(sl(o) ? d.name : d.en.name) + '<small>' + d.km + ' km · ' + t(o, 'stopnja ', 'stage ') + d.stopnja + '</small></span>'
        + '<span class="km-des">' + (zak ? '<b class="km-zak">🔒 ' + t(o, 'Najprej prejšnja', 'Win the one before') + '</b>' : zv(d.zvezdice, 3)) + '<small>' + denar(d.kovanci[2]) + '</small></span></button>';
    }).join('');
    const w = okno(root, 'km-depo', '<div class="km-okno">' + glava(o, t(o, 'DIRKE S TOVORNJAKI', 'TRUCK RACES'), v.name, v.zvezdice, v.max)
      + '<div class="km-dirke">' + kart + '</div><p class="km-op">' + t(o, 'Depo posodi tovornjak. 1. mesto ★★★, 2. ★★.', 'The depot lends you a truck. 1st ★★★, 2nd ★★.') + '</p></div>',
      (q) => { const b = q('[data-km-go]'); if (b && !b.disabled && o.start && o.start(b.dataset.kmGo)) { w.close(); } }, o.close);
    return w;
  }

  M.ui = { depo };
})();
