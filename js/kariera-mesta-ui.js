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
  // the cards' pictures as in the plan (airfield.webp): white and blue, shaded, on the sky's gradient. Nothing black: the glass is navy.
  const DEF = '<defs><linearGradient id="kmB" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f7f9fb"/><stop offset=".6" stop-color="#dfe6ee"/><stop offset="1" stop-color="#b9c5d3"/></linearGradient>'
    + '<linearGradient id="kmM" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#4a9ad6"/><stop offset="1" stop-color="#1f5f99"/></linearGradient>'
    + '<linearGradient id="kmG" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#3d5674"/><stop offset="1" stop-color="#1c2a3e"/></linearGradient></defs>';
  const SVG_HELI = '<svg viewBox="0 0 240 130" aria-hidden="true">' + DEF
    + '<ellipse cx="112" cy="112" rx="64" ry="4" fill="#1d3f66" opacity=".35"/>'
    + '<path d="M28 30 L206 22" stroke="#5c6878" stroke-width="2.4" stroke-linecap="round"/><rect x="114" y="24" width="8" height="12" rx="2" fill="#7b8796"/>'
    + '<path d="M150 64 L214 52 L216 60 L152 76 Z" fill="url(#kmB)"/><path d="M152 72 L215 58 L216 61 L152 76 Z" fill="url(#kmM)"/>'
    + '<path d="M204 54 L214 30 L222 30 L218 58 Z" fill="url(#kmM)"/><circle cx="216" cy="58" r="7" fill="none" stroke="#7b8796" stroke-width="2"/>'
    + '<path d="M40 82 C40 56 64 40 98 38 L132 38 C150 38 162 50 164 66 L164 80 C164 88 156 92 146 92 L62 92 C48 92 40 90 40 82 Z" fill="url(#kmB)"/>'
    + '<path d="M40 82 C40 76 42 72 46 68 L164 68 L164 80 C164 88 156 92 146 92 L62 92 C48 92 40 90 40 82 Z" fill="url(#kmM)"/>'
    + '<path d="M44 74 C46 56 62 44 86 42 L92 42 L92 70 L44 74 Z" fill="url(#kmG)"/><rect x="98" y="46" width="18" height="18" rx="3" fill="url(#kmG)"/><rect x="120" y="46" width="18" height="18" rx="3" fill="url(#kmG)"/>'
    + '<path d="M66 92 L60 104 M140 92 L146 104 M44 106 L170 104" stroke="#5c6878" stroke-width="3" stroke-linecap="round" fill="none"/>'
    + '<path d="M44 106 C40 106 38 102 40 100" stroke="#5c6878" stroke-width="3" fill="none" stroke-linecap="round"/></svg>';
  const SVG_LETALO = '<svg viewBox="0 0 240 130" aria-hidden="true">' + DEF
    + '<ellipse cx="120" cy="116" rx="72" ry="4" fill="#1d3f66" opacity=".35"/>'
    + '<path d="M18 40 L226 26 L228 34 L20 50 Z" fill="url(#kmB)"/><path d="M20 46 L228 31 L228 34 L20 50 Z" fill="url(#kmM)"/>'
    + '<path d="M44 74 C44 62 58 56 76 56 L170 58 L214 66 L214 76 L170 82 L74 88 C56 88 44 84 44 74 Z" fill="url(#kmB)"/>'
    + '<path d="M46 78 L214 70 L214 74 L170 80 L74 86 C60 86 50 84 46 78 Z" fill="url(#kmM)"/>'
    + '<path d="M188 62 L206 30 L218 30 L214 66 Z" fill="url(#kmB)"/><path d="M204 34 L218 30 L216 46 L200 44 Z" fill="url(#kmM)"/>'
    + '<path d="M188 70 L230 64 L230 70 L190 76 Z" fill="url(#kmB)"/>'
    + '<path d="M90 58 L102 46 L140 44 L146 60 Z" fill="url(#kmG)"/><path d="M112 46 L114 60" stroke="#dfe6ee" stroke-width="2"/>'
    + '<path d="M100 40 L92 56 M146 38 L148 56" stroke="#9aa6b4" stroke-width="2.4"/>'
    + '<ellipse cx="40" cy="74" rx="6" ry="9" fill="url(#kmM)"/><path d="M36 52 L34 96" stroke="#8a96a4" stroke-width="3" stroke-linecap="round" opacity=".8"/>'
    + '<path d="M70 86 L64 104 M128 84 L132 104" stroke="#5c6878" stroke-width="3"/><circle cx="64" cy="106" r="6" fill="#4a5568"/><circle cx="64" cy="106" r="2.4" fill="#c9d3e0"/>'
    + '<circle cx="132" cy="106" r="6" fill="#4a5568"/><circle cx="132" cy="106" r="2.4" fill="#c9d3e0"/><path d="M120 100 L144 98 L146 104 L122 106 Z" fill="url(#kmM)"/></svg>';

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
        + '<span class="km-des">' + (zak ? '<b class="km-zak">🔒 ' + (d.polna ? t(o, 'Polna različica', 'Full version') : t(o, 'še ' + d.manjka + ' ★', d.manjka + ' ★ to go')) + '</b>' : zv(d.zvezdice, d.max)) + '<small>' + denar(d.kovanci[d.kovanci.length - 1]) + '</small></span></button>';
    }).join('');
    const w = okno(root, 'km-depo', '<div class="km-okno">' + glava(o, t(o, 'DIRKE S TOVORNJAKI', 'TRUCK RACES'), v.name, v.zvezdice, v.max)
      + '<div class="km-dirke">' + kart + '</div><p class="km-op">' + t(o, 'Depo posodi tovornjak za vsako dirko.', 'The depot lends you a truck for every race.') + '</p></div>',
      (q) => { const b = q('[data-km-go]'); if (b && !b.disabled && o.start && o.start(b.dataset.kmGo)) { w.close(); } }, o.close);
    return w;
  }

  // AIRFIELD, as in the plan: TV FILMING / AIRFIELD, ✕, two cards (picture, name, »Can hover«, ›); the chosen one has the orange border,
  // the check and the record button. o: { view (KarieraMesta.letalisceView), izbran ('heli'), film(id) (the touch starts it, no START), close(), sl }
  function letalisce(root, o) {
    const v = o.view, izb = o.izbran || 'heli';
    const kart = v.letala.map(l => '<button class="km-letalo' + (l.id === izb ? ' sel' : '') + '" data-km-film="' + l.id + '"><span class="km-slika">' + (l.id === 'heli' ? SVG_HELI : SVG_LETALO) + '</span>'
      + '<span class="km-ime">' + esc(sl(o) ? l.sl : l.name).toUpperCase() + '<small>' + esc(sl(o) ? l.subSl : l.sub) + '</small></span><span class="km-pus" aria-hidden="true">›</span>'
      + '<span class="km-kljuk" aria-hidden="true"></span><span class="km-rec" aria-hidden="true"></span></button>').join('');
    let gre = false;
    const w = okno(root, 'km-letalisce', '<div class="km-okno">' + glava(o, t(o, 'TV SNEMANJE', 'TV FILMING'), t(o, 'LETALIŠČE', 'AIRFIELD'))
      + '<div class="km-letala">' + kart + '</div></div>',
      (q) => { const b = q('[data-km-film]'); if (!b || gre) return; gre = true; w.el.querySelectorAll('.km-letalo').forEach(x => x.classList.toggle('sel', x === b)); if (o.film && o.film(b.dataset.kmFilm)) w.close(); else gre = false; }, o.close);
    return w;
  }

  // the filming's screen over the replay, as in the plan: ● REC m:ss, REPLAY <race>, IN FRAME % with the bar and its stars, the orange corners
  // and »YOU« round the car, ❚❚, MOVE (the stick), UP and DOWN. set(seconds, %, car) — car: { x, y, w, h } in px on the screen, or null (out).
  // o: { ime, kader, pause(), move(dx, dy) (-1..1, 0 0 on release), gor(on), dol(on), sl }. DOM only; only what changed is written.
  function hud(root, o) {
    o = o || {};
    const k = (o.kader || M.KADER), marks = k.map((p) => '<i style="left:' + p + '%"></i><em style="left:' + p + '%">★</em>').join('');
    const el = document.createElement('div');
    el.className = 'km-hud';
    el.innerHTML = '<div class="km-lev"><div class="km-pil"><span class="km-pika"></span>REC <span data-t>0:00</span></div>'
      + (o.ime ? '<div class="km-pil km-repl"><b>REPLAY</b>' + esc(o.ime) + '</div>' : '')
      + '<div class="km-kader"><div class="km-kv"><span class="km-ok-ik" aria-hidden="true"></span><span>IN FRAME</span><b data-p>0</b><small>%</small></div><div class="km-bar"><u data-b></u>' + marks + '</div></div></div>'
      + '<div class="km-okv" hidden><span class="km-you">' + t(o, 'TI', 'YOU') + '</span><i class="a"></i><i class="b"></i><i class="c"></i><i class="d"></i></div>'
      + '<button class="km-pavza" data-h="p" aria-label="' + t(o, 'Premor', 'Pause') + '"></button>'
      + '<div class="km-move"><span>' + t(o, 'PREMIK', 'MOVE') + '</span><div class="km-pal" data-h="m"><b>‹</b><b>›</b><b>˄</b><b>˅</b><i></i></div></div>'
      + '<div class="km-gd"><button data-h="u"><b>˄</b>' + t(o, 'GOR', 'UP') + '</button><button data-h="d"><b>˅</b>' + t(o, 'DOL', 'DOWN') + '</button></div>';
    (root || document.body).appendChild(el);
    const T = el.querySelector('[data-t]'), Pn = el.querySelector('[data-p]'), B = el.querySelector('[data-b]'), E = el.querySelectorAll('.km-bar em'), F = el.querySelector('.km-okv');
    const pal = el.querySelector('[data-h="m"]'), gumb = pal.querySelector('i');
    // the controls (pointer events; the rest of the screen lets the touches through)
    el.querySelector('[data-h="p"]').addEventListener('click', () => { if (o.pause) o.pause(); });
    for (const [h, f] of [['u', 'gor'], ['d', 'dol']]) {
      const b = el.querySelector('[data-h="' + h + '"]');
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); if (o[f]) o[f](true); });
      for (const ev of ['pointerup', 'pointerleave', 'pointercancel']) b.addEventListener(ev, () => { if (o[f]) o[f](false); });
    }
    let id = null;
    const premik = (e) => {
      const r = pal.getBoundingClientRect(), R = r.width / 2;
      let dx = (e.clientX - r.left - R) / R, dy = (e.clientY - r.top - R) / R; const d = Math.hypot(dx, dy); if (d > 1) { dx /= d; dy /= d; }
      gumb.style.transform = 'translate(' + (dx * R * .55) + 'px,' + (dy * R * .55) + 'px)'; if (o.move) o.move(dx, dy);
    };
    pal.addEventListener('pointerdown', (e) => { id = e.pointerId; try { pal.setPointerCapture(id); } catch (x) { /* (old browsers) */ } premik(e); });
    pal.addEventListener('pointermove', (e) => { if (e.pointerId === id) premik(e); });
    for (const ev of ['pointerup', 'pointercancel']) pal.addEventListener(ev, (e) => { if (e.pointerId !== id) return; id = null; gumb.style.transform = ''; if (o.move) o.move(0, 0); });
    let last = '', lastF = '';
    return {
      el,
      set(s, pct, car) {
        const p = Math.max(0, Math.min(100, Math.floor(pct))), m = Math.floor(s / 60), c = Math.floor(s % 60), key = m + ':' + c + ':' + p;
        if (key !== last) {   // (only when it changes: no layout every frame)
          last = key; T.textContent = m + ':' + String(c).padStart(2, '0'); Pn.textContent = p; B.style.width = p + '%';
          E.forEach((x, i) => x.classList.toggle('dos', p >= k[i]));
        }
        const fk = car ? Math.round(car.x) + ',' + Math.round(car.y) + ',' + Math.round(car.w || 120) + ',' + Math.round(car.h || 90) : '';
        if (fk === lastF) return; lastF = fk; F.hidden = !car;
        if (car) { const w = car.w || 120, h = car.h || 90; F.style.cssText = 'left:' + (car.x - w / 2) + 'px;top:' + (car.y - h / 2) + 'px;width:' + w + 'px;height:' + h + 'px'; }
      },
      close() { el.remove(); },
    };
  }

  // the capsule over a place in the valley, as on the map: the round icon, the name in bold italic, the line below (★ n/max or a yellow
  // note), the stem down to the ring on the ground. o: { mesto: 'depo' | 'letalisce', z, max, sl }; P521 places it (x, y on the screen).
  const IK_TOV = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 6h12v9H2zM14 9h4.5l3.5 3.5V15h-8z" fill="#fff"/><circle cx="6" cy="17" r="2.2" fill="#fff"/><circle cx="17.5" cy="17" r="2.2" fill="#fff"/></svg>';
  const IK_LET = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2c.9 0 1.4.8 1.4 1.8V9l8 4.6v2l-8-2.4v5l2.2 1.6V21L12 20l-3.6 1v-1.2l2.2-1.6v-5l-8 2.4v-2l8-4.6V3.8C10.6 2.8 11.1 2 12 2z" fill="#fff"/></svg>';
  function kapsula(root, o) {
    const d = o.mesto === 'depo', el = document.createElement('div');
    el.className = 'km-kaps ' + (d ? 'tov' : 'let');
    el.innerHTML = '<div class="km-kaps-t"><span class="km-kaps-ik">' + (d ? IK_TOV : IK_LET) + '</span><span><b>' + (d ? t(o, 'TOVORNI DEPO', 'TRUCK DEPOT') : t(o, 'LETALIŠČE', 'AIRFIELD')) + '</b>'
      + (d ? '<small>★ ' + (o.z || 0) + '/' + (o.max || 18) + '</small>' : '<small class="km-kaps-op">' + t(o, 'Helikopter ali letalo', 'Helicopter or plane') + '</small>') + '</span></div><i class="km-kaps-s"></i><i class="km-kaps-r"></i>';
    (root || document.body).appendChild(el);
    return { el, close() { el.remove(); } };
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

  // the aircraft's pictures for an <img> (the menu's AIRFIELD sheet, js/menu.js kkKraj): alone, so the gradients' ids never clash
  const url = (s) => 'data:image/svg+xml,' + encodeURIComponent(s.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" '));
  M.ui = { depo, letalisce, hud, konec, kapsula, slike: { heli: url(SVG_HELI), letalo: url(SVG_LETALO) } };
})();
