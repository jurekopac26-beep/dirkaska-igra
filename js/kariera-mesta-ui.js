// Kariera Atlas: the windows of TRUCK DEPOT and AIRFIELD and the filming's screen (js/kariera-mesta.js the rules; css/kariera-mesta.css).
// DOM only, no 3D (no draw calls); every window is one element in root, gone on close. Each returns { el, close }.
(function () {
  'use strict';
  const M = window.KarieraMesta;
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const sl = (o) => !!(o && o.sl);
  const t = (o, a, b) => sl(o) ? a : b;
  const denar = (n) => '$' + Math.round(n).toLocaleString('en-US');
  const zv = (n, od) => '<span class="km-z">' + '★'.repeat(n) + '<i>' + '★'.repeat(Math.max(0, od - n)) + '</i></span>';
  const SVG_HELI = '<svg viewBox="0 0 160 80" aria-hidden="true"><path d="M20 22h120" stroke="#2a3340" stroke-width="3"/><path d="M80 22v8" stroke="#2a3340" stroke-width="4"/>'
    + '<path d="M44 52c0-14 12-22 32-22h18c14 0 22 8 22 18v6H54c-6 0-10-1-10-2z" fill="#e9eef4"/><path d="M44 52c0-14 12-22 32-22h4v24H54c-6 0-10-1-10-2z" fill="#2e7fc1"/>'
    + '<path d="M84 34h14v12H84z" fill="#24303d"/><path d="M114 44l34-6v6l-34 6z" fill="#2e7fc1"/><path d="M144 30l6 14h-6z" fill="#2e7fc1"/>'
    + '<path d="M52 66h56M62 56v10M98 56v10" stroke="#2a3340" stroke-width="3"/></svg>';
  const SVG_LETALO = '<svg viewBox="0 0 160 80" aria-hidden="true"><path d="M30 34h104l-8 6H40z" fill="#f2f5f8"/><path d="M26 46c0-6 6-10 14-10h70l30 4v8l-30 4H40c-8 0-14-2-14-6z" fill="#e9eef4"/>'
    + '<path d="M120 40l14-18h8l-6 22z" fill="#2e7fc1"/><path d="M46 40h18v6H46z" fill="#24303d"/><path d="M26 46h104" stroke="#2e7fc1" stroke-width="3"/>'
    + '<path d="M20 38v16" stroke="#2a3340" stroke-width="3"/><circle cx="52" cy="62" r="4" fill="#24303d"/><circle cx="76" cy="62" r="4" fill="#24303d"/></svg>';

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

  // AIRFIELD. o: { view (KarieraMesta.letalisceView), film(id) ('heli' | 'letalo'; the touch starts it, no START), close(), sl }
  function letalisce(root, o) {
    const v = o.view;
    const kart = v.letala.map(l => '<button class="km-letalo" data-km-film="' + l.id + '"><span class="km-slika">' + (l.id === 'heli' ? SVG_HELI : SVG_LETALO) + '</span>'
      + '<span class="km-ime">' + esc(sl(o) ? l.sl : l.name) + '<small>' + esc(sl(o) ? l.subSl : l.sub) + '</small></span><span class="km-rec" aria-hidden="true"></span></button>').join('');
    let gre = false;
    const w = okno(root, 'km-letalisce', '<div class="km-okno">' + glava(o, t(o, 'TV SNEMANJE', 'TV FILMING'), v.name, v.zvezdice, v.max)
      + '<div class="km-letala">' + kart + '</div></div>',
      (q) => { const b = q('[data-km-film]'); if (!b || gre) return; gre = true; b.classList.add('sel'); w.close(); if (o.film) o.film(b.dataset.kmFilm); }, o.close);
    return w;
  }

  // the filming's screen (over the replay): REC m:ss and IN FRAME %, the star marks on its bar. set(seconds, %) each frame or less
  function hud(root, o) {
    o = o || {};
    const k = (o.kader || M.KADER), marks = k.map((p, i) => '<i style="left:' + p + '%"><b>★</b></i>').join('');
    const el = document.createElement('div');
    el.className = 'km-hud';
    el.innerHTML = '<div class="km-rec-c"><span class="km-pika"></span>REC <span data-t>0:00</span></div>'
      + (o.ime ? '<div class="km-repl"><b>REPLAY</b> ' + esc(o.ime) + '</div>' : '')
      + '<div class="km-kader"><div class="km-kv"><span>IN FRAME</span><b data-p>0</b><small>%</small></div><div class="km-bar"><u data-b></u>' + marks + '</div></div>';
    (root || document.body).appendChild(el);
    const T = el.querySelector('[data-t]'), Pn = el.querySelector('[data-p]'), B = el.querySelector('[data-b]'), I = el.querySelectorAll('.km-bar i');
    let last = '';
    return {
      el,
      set(s, pct) {
        const p = Math.max(0, Math.min(100, Math.floor(pct))), m = Math.floor(s / 60), c = Math.floor(s % 60), key = m + ':' + c + ':' + p;
        if (key === last) return; last = key;   // (only when it changes: no layout every frame)
        T.textContent = m + ':' + String(c).padStart(2, '0'); Pn.textContent = p; B.style.width = p + '%';
        I.forEach((x, i) => x.classList.toggle('dos', p >= k[i]));
      },
      close() { el.remove(); },
    };
  }

  // the end of a filming. o: { ocena (KarieraMesta.ocena), nagrade, again(), done(), sl }. 0 %: »TV DID NOT BUY THE FOOTAGE« (4 B)
  function konec(root, o) {
    const r = o.ocena, pay = (o.nagrade || []).reduce((a, n) => a + n.amount, 0);
    const html = !r.kupljeno
      ? '<div class="km-okno km-konec nic"><div class="km-nad">TV FILMING · 0 % IN FRAME</div><h2>' + t(o, 'TV NI KUPILA POSNETKA', 'TV DID NOT BUY THE FOOTAGE') + '</h2><p>' + t(o, 'Brez plačila · brez zvezdic', 'No pay · no stars') + '</p>'
      : '<div class="km-okno km-konec"><div class="km-nad">TV FILMING · ' + r.odstotek + ' % IN FRAME</div><h2>' + t(o, 'TV JE KUPILA POSNETEK', 'TV BOUGHT THE FOOTAGE') + '</h2><p>' + zv(r.zvezdice, 3) + (pay ? ' · ' + denar(pay) : '') + '</p>';
    const w = okno(root, 'km-izid', html + '<div class="km-gumbi"><button data-km-a>' + t(o, 'SNEMAJ ZNOVA', 'FILM AGAIN') + '</button><button class="km-ok" data-km-d>' + t(o, 'KONČANO', 'DONE') + '</button></div></div>',
      (q) => { if (q('[data-km-a]')) { w.close(); if (o.again) o.again(); } else if (q('[data-km-d]')) { w.close(); if (o.done) o.done(); } }, o.done);
    return w;
  }

  M.ui = { depo, letalisce, hud, konec };
})();
