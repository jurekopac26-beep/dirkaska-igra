/* Maketa »Šola vožnje«: HUD (DOM nad platnom). Samo koncept, ni del igre. */
(function () {
  'use strict';
  const MINT = '#3dffd0', BLUE = '#4d9bff', RED = '#ff5a4d';
  const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

  const ICO = {
    S: '<svg viewBox="0 0 48 48"><path d="M24 6 L38 22 H29 V42 H19 V22 H10 Z" fill="currentColor"/></svg>',
    L: '<svg viewBox="0 0 48 48"><path d="M6 20 L20 6 V15 H30 Q40 15 40 25 V42 H30 V27 Q30 25 28 25 H20 V34 Z" fill="currentColor"/></svg>',
    U: '<svg viewBox="0 0 48 48"><path d="M10 28 L20 16 V23 Q20 8 32 8 Q42 8 42 20 V42 H33 V20 Q33 17 31 17 Q28 17 28 20 V23 L30 23 L20 40 Z" fill="currentColor"/></svg>',
    F: '<svg viewBox="0 0 48 48"><path d="M10 6 H14 V42 H10 Z" fill="currentColor"/><path d="M14 8 H40 V28 H14 Z" fill="none" stroke="currentColor" stroke-width="3"/><path d="M14 8h9v7h-9zM32 8h8v7h-8zM23 15h9v6h-9zM14 21h9v7h-9zM32 21h8v7h-8z" fill="currentColor"/></svg>',
    R: '<svg viewBox="0 0 48 48"><path d="M42 20 L28 6 V15 H18 Q8 15 8 25 V42 H18 V27 Q18 25 20 25 H28 V34 Z" fill="currentColor"/></svg>',
    P: '<svg viewBox="0 0 48 48"><circle cx="24" cy="24" r="17" fill="none" stroke="currentColor" stroke-width="5"/><circle cx="24" cy="24" r="6" fill="currentColor"/></svg>'
  };

  function minimap(o) {
    if (o.city) return citymap(o);
    const T = window.Scena.TLORIS, ST = window.Steza, Wm = 300, Hm = 206, k = 2;
    const c = document.createElement('canvas'); c.width = Wm * k; c.height = Hm * k; c.style.width = Wm + 'px'; c.style.height = Hm + 'px';
    const g = c.getContext('2d'); g.scale(k, k);
    const big = !!o.shot.race, X0 = big ? -228 : -124, X1 = 152, Z0 = -138, Z1 = big ? 196 : 47, s = Math.min((Wm - 14) / (X1 - X0), (Hm - 14) / (Z1 - Z0));
    const ox = (Wm - (X1 - X0) * s) / 2, oz = (Hm - (Z1 - Z0) * s) / 2;
    const X = x => ox + (x - X0) * s, Z = z => oz + (z - Z0) * s;
    const R = (x0, z0, x1, z1, col) => { g.fillStyle = col; g.fillRect(X(x0), Z(z0), (x1 - x0) * s, (z1 - z0) * s); };
    const path = (pts, get) => { g.beginPath(); pts.forEach((p, i) => { const q = get(p); i ? g.lineTo(X(q[0]), Z(q[1])) : g.moveTo(X(q[0]), Z(q[1])); }); };
    const h = o.shot.hud, m = h.m, race = !!h.race || h.done;
    // parkirišče
    R(T.LOT.x0, T.LOT.z0, T.LOT.x1, T.LOT.z1, 'rgba(176,188,204,.78)');
    g.fillStyle = 'rgba(34,46,66,.72)';
    for (const sg of T.SEGS) for (let i = 0; i < T.AISLES.length - 1; i++) {
      const zc = (T.AISLES[i] + T.AISLES[i + 1]) / 2; g.fillRect(X(sg[0]), Z(zc - 4.6), sg[1] * T.BAY * s, 9.2 * s);
    }
    const C = T.CL;
    for (const [sx, sz] of [[1, 1], [1, -1], [-1, 1], [-1, -1]]) {
      g.beginPath(); g.arc(X(C.x + sx * C.d), Z(C.z + sz * C.d), C.r1 * s, 0, 7); g.fillStyle = 'rgba(34,46,66,.72)'; g.fill();
      g.beginPath(); g.arc(X(C.x + sx * C.d), Z(C.z + sz * C.d), C.rI * s, 0, 7); g.fillStyle = 'rgba(96,190,120,.9)'; g.fill();
    }
    // dirkališče
    g.lineJoin = 'round'; g.lineCap = 'round';
    path(ST.CENTER, p => p); g.lineWidth = 8.5; g.strokeStyle = 'rgba(12,18,28,.55)'; g.stroke();
    path(ST.CENTER, p => p); g.lineWidth = 6; g.strokeStyle = 'rgba(232,238,248,.95)'; g.stroke();
    const kr = ST.CENTER.filter((p, i) => { const u = -ST.LEAD + i; return u >= ST.KAR.u0 && u <= ST.KAR.u1; });
    if (kr.length > 2) { path(kr, p => p); g.lineWidth = 6; g.strokeStyle = 'rgba(255,176,32,.55)'; g.stroke(); }
    // slama, cisterna, ciljna črta
    g.fillStyle = '#e8c45a'; for (const st of ST.STACKS) g.fillRect(X(st[0]) - 2, Z(st[1]) - 2, 4, 4);
    g.fillStyle = '#ffc61a'; g.fillRect(X(ST.TANK.x) - 1.3, Z(ST.TANK.z - 28), 2.6, 28 * s);
    g.fillStyle = '#10161f'; g.fillRect(X(84) - 5, Z(-64) - 1, 10, 2);
    if (big) { const f = ST.pose(ST.FIN, 0, 1); g.save(); g.translate(X(f.x), Z(f.z)); g.rotate(Math.atan2(f.f.z, f.f.x)); g.fillStyle = '#10161f'; g.fillRect(-1, -5, 2, 10); g.restore(); }
    // pot šole (do naslednjih točk) ali dirka naprej po stezi
    g.lineWidth = 1.7; g.strokeStyle = 'rgba(61,255,208,.9)'; g.setLineDash([4, 3]);
    if (race) path(ST.RACE.filter((p, i) => i % 6 === 0 && p.u <= ST.FIN), p => [p.x, p.z]);
    else path(ST.LINE.filter((p, i) => i % 4 === 0 && i <= ST.LOCI[5]), p => [p.x, p.z]);
    g.stroke(); g.setLineDash([]);
    // lokacije
    for (let i = 1; i <= 6; i++) {
      const done = i < m || h.done, x = X(ST.LOC[i].x), z = Z(ST.LOC[i].z);
      g.beginPath(); g.arc(x, z, 3.3, 0, 7); g.fillStyle = done ? 'rgba(61,255,208,.45)' : 'rgba(10,16,24,.9)'; g.fill();
      g.lineWidth = 1.2; g.strokeStyle = done ? 'rgba(61,255,208,.8)' : 'rgba(255,255,255,.7)'; g.stroke();
    }
    if (o.target) { const x = X(o.target[0]), z = Z(o.target[1]);
      g.beginPath(); g.arc(x, z, 8.5, 0, 7); g.fillStyle = 'rgba(61,255,208,.25)'; g.fill();
      g.beginPath(); g.arc(x, z, 4.4, 0, 7); g.fillStyle = MINT; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#06261f'; g.stroke(); }
    if (o.rival) { g.beginPath(); g.arc(X(o.rival[0]), Z(o.rival[1]), 4, 0, 7); g.fillStyle = BLUE; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#fff'; g.stroke(); }
    const px = X(o.player[0]), pz = Z(o.player[1]), a = o.player[2];
    g.save(); g.translate(px, pz); g.rotate(a); g.beginPath(); g.moveTo(8, 0); g.lineTo(-5.5, 5.2); g.lineTo(-2.5, 0); g.lineTo(-5.5, -5.2); g.closePath();
    g.fillStyle = RED; g.fill(); g.lineWidth = 1.6; g.strokeStyle = '#fff'; g.stroke(); g.restore();
    return c;
  }

  // mini zemljevid mesta: mreža zavitih ulic s križišči, konec steze, pot dirke, štart in cilj, tekmovalci
  function citymap(o) {
    const ST = window.Steza, M = window.Mesto, Wm = 300, Hm = 206, k = 2;
    const c = document.createElement('canvas'); c.width = Wm * k; c.height = Hm * k; c.style.width = Wm + 'px'; c.style.height = Hm + 'px';
    const g = c.getContext('2d'); g.scale(k, k);
    let X0 = 1e9, X1 = -1e9, Z0 = 1e9, Z1 = -1e9;
    for (const l of M.STREETS) for (const p of l) { X0 = Math.min(X0, p[0]); X1 = Math.max(X1, p[0]); Z0 = Math.min(Z0, p[1]); Z1 = Math.max(Z1, p[1]); }
    X0 -= 22; X1 += 22; Z0 -= 34; Z1 += 22;
    const s = Math.min((Wm - 8) / (X1 - X0), (Hm - 8) / (Z1 - Z0)), ox = (Wm - (X1 - X0) * s) / 2, oz = (Hm - (Z1 - Z0) * s) / 2;
    const X = x => ox + (x - X0) * s, Z = z => oz + (z - Z0) * s;
    const R = (x0, z0, x1, z1, col) => { g.fillStyle = col; g.fillRect(X(x0), Z(z0), (x1 - x0) * s, (z1 - z0) * s); };
    const line = (pts, w, col) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(X(p[0]), Z(p[1])) : g.moveTo(X(p[0]), Z(p[1]))); g.lineWidth = w; g.strokeStyle = col; g.stroke(); };
    const ROAD = 'rgba(34,46,66,.92)', BLD = 'rgba(214,206,190,.9)', J = M.JUNC, HJ = M.HJ;
    g.lineJoin = 'round'; g.lineCap = 'butt';
    // konec steze in parkirišče (sever)
    const T = window.Scena.TLORIS; R(T.LOT.x0, T.LOT.z0, T.LOT.x1, T.LOT.z1, 'rgba(176,188,204,.6)');
    line(ST.CENTER, 4.2, 'rgba(232,238,248,.9)');
    // stavbe ob ulicah, trg, ulice in križišča
    for (const l of M.STREETS) line(l, 58 * s, BLD);
    for (const j of J) R(j.x - 29, j.z - 29, j.x + 29, j.z + 29, BLD);
    R(J[0].x - 29, J[0].z - 29, J[0].x + 29, J[0].z - HJ, 'rgba(96,170,112,.95)');
    R(J[2].x - HJ - 33, J[2].z - HJ - 33, J[2].x - HJ, J[2].z - HJ, 'rgba(236,226,200,1)');
    for (const l of M.STREETS) line(l, 2 * M.HW * s, ROAD);
    for (const j of J) R(j.x - HJ, j.z - HJ, j.x + HJ, j.z + HJ, ROAD);
    R(J[0].x - 6, J[0].z - 30, J[0].x + 6, J[0].z - HJ + 1, 'rgba(232,238,248,.9)');
    for (const l of M.STREETS) { g.setLineDash([3, 3]); line(l, 0.7, 'rgba(255,255,255,.5)'); g.setLineDash([]); }
    // pot: izvoz do štarta oziroma dirka do cilja (po desni strani ulice)
    const pts = [], d0 = o.shot.join ? M.D0 : 0, d1 = o.shot.join ? 0 : 500;
    for (let d = d0; d <= d1; d += 3) { const p = M.at(d, d < -69 ? 0 : 3.3); pts.push([p.x, p.z]); }
    g.lineCap = 'round'; g.setLineDash([4, 3]); line(pts, 1.8, 'rgba(61,255,208,.95)'); g.setLineDash([]);
    // štartna črta in ciljna šahovnica (prečno na ulico)
    const bar = (p, cols) => { g.save(); g.translate(X(p.x), Z(p.z)); g.rotate(p.a); const n = cols.length, w = 2 * M.HW * s / n; for (let i = 0; i < n; i++) { g.fillStyle = cols[i]; g.fillRect(-1.5, -M.HW * s + i * w, 3, w + 0.2); } g.restore(); };
    bar(M.S0, ['#fff']); bar(M.SF, ['#fff', '#10161f', '#fff', '#10161f']);
    if (o.target) { const x = X(o.target[0]), z = Z(o.target[1]);
      g.beginPath(); g.arc(x, z, 8.5, 0, 7); g.fillStyle = 'rgba(61,255,208,.25)'; g.fill();
      g.beginPath(); g.arc(x, z, 4.4, 0, 7); g.fillStyle = MINT; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#06261f'; g.stroke(); }
    const COLS = ['#ffc61a', '#3cc45a', '#ff7a1a', '#a55cf0'];
    (o.comps || []).forEach((p, i) => { g.beginPath(); g.arc(X(p[0]), Z(p[1]), 3.4, 0, 7); g.fillStyle = COLS[i % 4]; g.fill(); g.lineWidth = 1.3; g.strokeStyle = '#fff'; g.stroke(); });
    if (o.rival) { g.beginPath(); g.arc(X(o.rival[0]), Z(o.rival[1]), 4, 0, 7); g.fillStyle = BLUE; g.fill(); g.lineWidth = 1.5; g.strokeStyle = '#fff'; g.stroke(); }
    const px = X(o.player[0]), pz = Z(o.player[1]), a = o.player[2];
    g.save(); g.translate(px, pz); g.rotate(a); g.beginPath(); g.moveTo(8, 0); g.lineTo(-5.5, 5.2); g.lineTo(-2.5, 0); g.lineTo(-5.5, -5.2); g.closePath();
    g.fillStyle = RED; g.fill(); g.lineWidth = 1.6; g.strokeStyle = '#fff'; g.stroke(); g.restore();
    return c;
  }

  function draw(o) {
    const root = document.getElementById('hud'); root.innerHTML = '';
    const h = o.shot.hud, N = 8, m = Math.min(h.m, N), fin = !!h.done;
    root.className = fin ? 'fin' : '';

    // misija in navodilo (zgoraj levo; sredina zaslona ostane prosta za pogled naprej)
    const card = el('div', 'card');
    card.appendChild(el('div', 'top', '<span class="kick">ŠOLA VOŽNJE</span><span class="mis">' + (fin ? 'Misije <b>' + N + '</b><i>/' + N + '</i>' : 'Misija <b>' + m + '</b><i>/' + N + '</i>') + '</span>'));
    const pips = el('div', 'pips');
    for (let i = 1; i <= N; i++) pips.appendChild(el('span', fin || i < h.m ? 'ok' : i === h.m ? 'now' : ''));
    card.appendChild(pips);
    if (h.txt) { const p = el('div', 'tip'); p.appendChild(el('span', 'ico', ICO[h.ico] || ICO.P)); p.appendChild(el('span', 'txt', h.txt)); card.appendChild(p); }
    root.appendChild(card);
    if (h.toast) { const t = el('div', 'toast', '<svg viewBox="0 0 24 24"><path d="M4 12.5 L10 18.5 L20 6.5" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>' + h.toast); card.appendChild(t); }

    // hitrost (spodaj levo)
    const sp = el('div', 'speed'); sp.appendChild(el('b', '', String(o.kmh))); sp.appendChild(el('i', '', 'km/h'));
    const bar = el('div', 'rev'); const f = el('span'); f.style.width = Math.min(100, o.kmh / 1.8) + '%'; bar.appendChild(f); sp.appendChild(bar); root.appendChild(sp);
    // zbiti stebrički: ikona in število (nad hitrostjo)
    if (h.posts != null && !fin) root.appendChild(el('div', 'posts', '<svg viewBox="0 0 24 34"><rect x="3" y="28" width="18" height="5" rx="2" fill="#aeb4bb"/><rect x="8.5" y="2" width="7" height="27" rx="3" fill="#ff6a13"/><rect x="8.5" y="8" width="7" height="4.5" fill="#fff"/><rect x="8.5" y="16.5" width="7" height="4.5" fill="#fff"/></svg><b>' + h.posts + '</b><i>Stebrički</i>'));

    // mini zemljevid (spodaj desno)
    const mm = el('div', 'map'); mm.appendChild(minimap(o));
    mm.appendChild(el('div', 'maplab', h.maplab ? h.maplab : h.strip ? 'Do konca steze <b>' + h.strip + ' m</b>' : fin ? 'Cilj' : h.race ? 'Dirka naprej <b>500 m</b>' : 'Parkirišče in dirkališče'));
    root.appendChild(mm);

    // oznake v prizoru
    for (const l of o.labels) { if (!l.on) continue;
      const e = el('div', 'lab ' + l.kind, l.txt); e.style.left = l.x + 'px'; e.style.top = l.y + 'px'; root.appendChild(e); }

    // dirka
    if (h.race && !fin) {
      const r = el('div', 'race');
      r.appendChild(el('div', 'rt', '<span>' + (h.race.title || 'DIRKA · 500 m') + '</span>' + (h.race.pos ? '<strong>Mesto <b>' + h.race.pos.split('/')[0] + '</b>/' + h.race.pos.split('/')[1] + '</strong>' : '') + '<b>' + h.race.t + ' s</b>' + (h.race.gap ? '<em>' + h.race.gap + '</em>' : '')));
      const tr = el('div', 'track'), CC = ['#ffc61a', '#3cc45a', '#ff7a1a', '#a55cf0'];
      h.race.him.forEach((d, i) => { const a = el('i', 'him'); a.style.left = (d / 5) + '%'; if (h.race.him.length > 1) a.style.background = CC[i % 4]; tr.appendChild(a); });
      const b = el('i', 'me'); b.style.left = (h.race.me / 5) + '%'; tr.appendChild(b);
      tr.appendChild(el('u')); r.appendChild(tr);
      r.appendChild(el('div', 'rl', '<span>ŠTART</span><span>100</span><span>200</span><span>300</span><span>400</span><span>CILJ</span>'));
      root.appendChild(r);
    }
    if (h.count) root.appendChild(el('div', 'count', '<b>' + h.count + '</b><span>PRIPRAVI SE</span>'));

    // konec
    if (fin) {
      const d = el('div', 'done');
      d.appendChild(el('div', 'dk', 'ŠOLA VOŽNJE'));
      d.appendChild(el('div', 'dt', 'Šola opravljena'));
      d.appendChild(el('div', 'ds', h.doneTxt || 'Zmaga v ulični dirki na 500 m. Kariera je odklenjena.'));
      d.appendChild(el('div', 'dg', '<div><i>Čas</i><b>' + h.race.t + ' s</b></div><div><i>Prednost</i><b>' + (h.race.gap || '+0,18 s') + '</b></div><div><i>Misije</i><b>' + N + '/' + N + '</b></div>' + (h.posts != null ? '<div><i>Stebrički</i><b>' + h.posts + '</b></div>' : '')));
      d.appendChild(el('div', 'db', '<span class="b1">Nadaljuj v kariero</span><span class="b2">Ponovi šolo</span>'));
      root.appendChild(d);
    }
  }

  window.Hud = { draw };
})();
