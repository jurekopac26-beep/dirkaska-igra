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
    if (big) { const M = window.Mesto; R(X0, M.ZN, X1, M.ZS, 'rgba(34,46,66,.8)'); const f = ST.pose(ST.FIN, 0, 1); g.fillStyle = '#10161f'; g.fillRect(X(f.x) - 5, Z(f.z) - 1, 10, 2); }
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

  // mini zemljevid mesta: glavna cesta, stranski ulici, štart in cilj ulične dirke, tekmovalci
  function citymap(o) {
    const ST = window.Steza, M = window.Mesto, Wm = 300, Hm = 206, k = 2;
    const c = document.createElement('canvas'); c.width = Wm * k; c.height = Hm * k; c.style.width = Wm + 'px'; c.style.height = Hm + 'px';
    const g = c.getContext('2d'); g.scale(k, k);
    const X0 = M.XW - 6, X1 = M.XE + 16, s = (Wm - 14) / (X1 - X0), zm = M.ZC - 66, ox = 7, oz = Hm / 2;
    const X = x => ox + (x - X0) * s, Z = z => oz + (z - zm) * s;
    const R = (x0, z0, x1, z1, col) => { g.fillStyle = col; g.fillRect(X(x0), Z(z0), (x1 - x0) * s, (z1 - z0) * s); };
    const ROAD = 'rgba(34,46,66,.85)', BLD = 'rgba(214,206,190,.9)';
    // stavbe ob cesti, trg z vodnjakom
    R(M.XW, M.ZN - 20, M.XE, M.ZN - 4, BLD); R(M.XW, M.ZS + 4, M.XE, M.ZS + 20, BLD); R(M.XE + 10, M.ZN - 60, M.XE + 16, M.ZS + 60, BLD);
    R(M.EX - 9, M.ZN - 21, M.EX + 9, M.ZN - 3, 'rgba(52,104,66,1)');
    R((M.X1 + M.X2) / 2 - 15, M.ZN - 21, (M.X1 + M.X2) / 2 + 15, M.ZN - 4, 'rgba(232,222,196,.95)');
    // glavna cesta, stranski ulici, prečna ulica na vzhodu
    R(M.XW, M.ZN, M.XE + 10, M.ZS, ROAD); R(M.XE, M.ZN - 60, M.XE + 10, M.ZS + 60, ROAD);
    for (const x of [M.X1, M.X2]) R(x - 5, M.ZN - 62, x + 5, M.ZS + 62, ROAD);
    g.fillStyle = 'rgba(255,255,255,.55)'; for (let x = M.XW + 4; x < M.XE; x += 14) g.fillRect(X(x), Z(M.ZC) - 0.4, 7 * s, 0.8);
    // parkirišče in konec steze (sever)
    const T = window.Scena.TLORIS; R(T.LOT.x0, T.LOT.z0, T.LOT.x1, T.LOT.z1, 'rgba(176,188,204,.6)');
    g.lineJoin = 'round'; g.lineCap = 'round'; g.beginPath(); ST.CENTER.forEach((p, i) => i ? g.lineTo(X(p[0]), Z(p[1])) : g.moveTo(X(p[0]), Z(p[1]))); g.lineWidth = 3.6; g.strokeStyle = 'rgba(232,238,248,.9)'; g.stroke();
    // pot: izvoz in dirka do cilja
    g.lineWidth = 1.7; g.strokeStyle = 'rgba(61,255,208,.9)'; g.setLineDash([4, 3]); g.beginPath();
    if (o.shot.join) { M.JOIN.forEach((p, i) => { if (i % 6) return; i ? g.lineTo(X(p.x), Z(p.z)) : g.moveTo(X(p.x), Z(p.z)); }); }
    else { g.moveTo(X(M.XS), Z(M.ZC + 3.3)); g.lineTo(X(M.XF), Z(M.ZC + 3.3)); }
    g.stroke(); g.setLineDash([]);
    // štartna in ciljna črta
    g.fillStyle = '#fff'; g.fillRect(X(M.XS) - 1, Z(M.ZC) - 1, 2, 9.5 * s + 2);
    for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#10161f' : '#fff'; g.fillRect(X(M.XF) - 1.5, Z(M.ZN) + i * (M.ZS - M.ZN) * s / 4, 3, (M.ZS - M.ZN) * s / 4); }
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
      d.appendChild(el('div', 'dg', '<div><i>Čas</i><b>' + h.race.t + ' s</b></div><div><i>Prednost</i><b>' + (h.race.gap || '+0,18 s') + '</b></div><div><i>Misije</i><b>' + N + '/' + N + '</b></div>'));
      d.appendChild(el('div', 'db', '<span class="b1">Nadaljuj v kariero</span><span class="b2">Ponovi šolo</span>'));
      root.appendChild(d);
    }
  }

  window.Hud = { draw };
})();
