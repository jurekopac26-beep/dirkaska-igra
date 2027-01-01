/* Monako (tema 'monaco'), dan dirke ob progi (World.monaco.dan; kliče ga World.monaco.build v js/world-monaco.js, ko so stavbe, drevje,
   svetilke in drobni inventar že postavljeni, da se jim umakne). Mestne ulice, zaprte za en dan (docs/proge/monaco.md, »Dan dirke«):
   vsaka kartirana stranska ulica (OpenStreetMap, js/data/monaco.js), ki pride do ograje proge, je ~3 m za ograjo zaprta z vrsto rdečih in
   belih vodnih pregrad in dvema stožcema, ob njej redar; ob progi redar v oranžnem za ograjo na vsakih ~170 m (ne v predoru), ob njem
   gasilni aparat; ob startu in cilju nekaj belih nadstreškov 3 × 3 m, rešilec in kombi. Brez napisov, znakov, imen in zastav držav.
   Vse je mirujoča kulisa v kosih sveta (brez novega materiala in brez novega klica risanja), za ograjo, zunaj dosega avtov: nič ne trči,
   vožnja je nespremenjena. Lasten tok naključij.
   Izbira: World.monaco.danOpt ali ?monacodan=A|B|C|0 ('A' privzeto: zapore, redarji, nadstreški in rešilec; 'B' še začasne tribune iz
   cevi na tlakovanih ploskvah ob startni ravnini in nabrežju z nekaj gledalci; 'C' samo zapore in redarji; '0' nič). */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.monaco) return;
  const API = World.api, { box, cone, cyl, crowdPut, parkedCar, rng } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  World.monaco.dan = function (K) {
    const qo = typeof location !== 'undefined' && /[?&]monacodan=([ABC0])\b/.exec(location.search || '');
    const opt = World.monaco.danOpt || (qo && qo[1]) || 'A'; if (opt === '0') return null;
    const busy = opt === 'B', lean = opt === 'C';
    const R = rng(4377), { scen, CR, D, excl, excluded, inBld, gy, clr, nearest, ts0, ts1, island } = K, L = T.len, PI = Math.PI;
    const WHITE = [0.93, 0.93, 0.91], RED = [0.84, 0.16, 0.14], ORANGE = [0.97, 0.42, 0.1], POLE = [0.6, 0.61, 0.63], TENT = [0.95, 0.95, 0.93], STEEL = [0.56, 0.58, 0.6], SEAT = [0.2, 0.36, 0.62];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const st = { opt, closures: 0, barriers: 0, cones: 0, canopies: 0, stands: 0, vans: 0, staff: 0, fans: 0 };
    const G = (x, z) => scen.get(x, z);
    const P11 = API.p11(scen, gy);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)
    const inTun = (s) => s > ts0 - 25 && s < ts1 + 25;
    const mine = [];
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const nearIsl = (x, z, r) => island && (x - island.cx) ** 2 + (z - island.cz) ** 2 < (island.rI + r) ** 2;
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    // točka 'ex' za ograjo na strani 'side' pri s: lega, tla, smer ceste, vzdolž (tx, tz) in navzven (ox, oz)
    const pt = (s, side, ex) => { s = ((s % L) + L) % L; const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + ex), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;
      return { x, z, y: gy(x, z), hy: T.hy[i], rot: T.hd[i], tx: Math.cos(T.hd[i]), tz: Math.sin(T.hd[i]), ox: T.nx[i] * side, oz: T.nz[i] * side, s, side }; };
    // prosto mesto za reč polmera r: za ograjo vsaj dd, ne v stavbi, drevesu, svetilki ali našem kosu, na kopnem, ravno in pri višini ceste
    const free = (p, r, dd, mr) => p && p.y > 0.9 && clr(p.x, p.z) >= dd && !inBld(p.x, p.z, r * 0.7) && !excluded(p.x, p.z) && !taken(p.x, p.z, r) && !nearIsl(p.x, p.z, r + 1)
      && rough(p.x, p.z, r) <= (mr == null ? 0.6 : mr) && Math.abs(p.y - p.hy) < 1.6;
    const claim = (p, r, own) => { mine.push([p.x, p.z, r]); excl.push({ x: p.x, z: p.z, r }); if (CR && !own) CR.avoid(p.x, p.z, r); return p; };   // own: na kosu sedijo naši gledalci
    const spot = (sa, sb, side, exs, r, dd, mr) => { for (let s = sa; s <= sb; s += 3) for (const ex of exs) { const p = pt(s, side, ex); if (!inTun(p.s) && free(p, r, dd, mr)) return claim(p, r); } return null; };
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));

    /* ---- kosi ---- */
    const man = (x, z, fx, fz, col) => { if (!CR || clr(x, z) < 0.8 || inBld(x, z, 0.3) || gy(x, z) < 0.9) return false; const ok = crowdPut(CR, x, gy(x, z), z, fx, fz, { col, staff: true, pose: 0 }, 1); if (ok) st.staff++; return ok; };
    const fan = (x, y, z, fx, fz) => { if (!CR) return false; const ok = crowdPut(CR, x, y, z, fx, fz, { col: CR.shirts[Math.floor(R() * CR.shirts.length)], pose: 6 }, 1); if (ok) st.fans++; return ok; };
    // vodna pregrada ~1,2 × 0,8 × 0,45 m, rdeča ali bela
    const water = P11('voda', (g, x, z, rot, k) => { const c = k % 2 ? WHITE : RED, y = gy(x, z) - 0.04; box(g, x, y, z, 1.2, 0.5, 0.45, rot, c, lite(c, 1.06), true); box(g, x, y + 0.5, z, 1.0, 0.3, 0.3, rot, c, lite(c, 1.08), true); st.barriers++; });   // P11
    // prometni stožec 0,7 m, oranžen z belima pasovoma
    const tcone = P11('stozec_kul', (g, x, z) => { const y = gy(x, z); box(g, x, y, z, 0.38, 0.04, 0.38, 0, ORANGE, null, true); cone(g, x, y + 0.03, z, 0.16, 0.7, 6, ORANGE, ORANGE, 0);   // P11
      cyl(g, x, y + 0.36, z, 0.095, 0.08, 6, WHITE, WHITE, 0.078); cyl(g, x, y + 0.22, z, 0.122, 0.07, 6, WHITE, WHITE, 0.106); st.cones++; });   // P11
    // bel nadstrešek 3 × 3 m na štirih nogah
    const canopy = P11('sotor', (p) => { const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;   // P11
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.28, 3.06, p.rot, TENT, null, true); cone(g, p.x, p.y + 2.36, p.z, 2.16, 0.8, 4, TENT, lite(TENT, 1.05), p.rot + PI / 4); st.canopies++; });   // P11
    // rešilec: bel kombi z rdečim pasom in lučjo (brez besed in znakov)
    const ambulance = (p) => { const g = G(p.x, p.z), y = lowY(p, 2.6); parkedCar(g, p.x, y, p.z, p.rot, [0.95, 0.95, 0.94], 4, undefined, true);
      for (const sd of [-1, 1]) box(g, p.x - p.tz * sd * 0.955, y + 0.78, p.z + p.tx * sd * 0.955, 4.2, 0.16, 0.02, p.rot, RED, null, true);
      box(g, p.x + p.tx * 0.6, y + 2.02, p.z + p.tz * 0.6, 0.3, 0.1, 1.2, p.rot, RED, [0.95, 0.3, 0.26], true); st.vans++; };
    // začasna tribuna iz cevi: n vrst klopi (0,8 m globine, 0,4 m višine), dolžina len vzdolž ceste, prva vrsta 1,2 m nad tlemi; gledalcev malo
    const stand = P11('trdno', (p, len, rows) => { const g = G(p.x, p.z), y = lowY(p, 5) - 0.05, dep = rows * 0.8, Q = (u, v) => [p.x + p.tx * u + p.ox * v, p.z + p.tz * u + p.oz * v];   // P11
      for (let r = 0; r < rows; r++) { const [x, z] = Q(0, (r + 0.5) * 0.8 - dep / 2), h = 1.2 + r * 0.4; box(g, x, y + h - 0.12, z, len, 0.12, 0.8, p.rot, STEEL, SEAT, true); }
      for (let u = -len / 2; u <= len / 2 + 0.01; u += len / Math.max(2, Math.round(len / 4))) { const [x0, z0] = Q(u, -dep / 2 + 0.05), [x1, z1] = Q(u, dep / 2 - 0.05);
        box(g, x0, y, z0, 0.08, 1.1, 0.08, p.rot, POLE, null, true); box(g, x1, y, z1, 0.08, 1.2 + rows * 0.4 + 1.0, 0.08, p.rot, POLE, null, true); }
      { const [x, z] = Q(0, dep / 2); box(g, x, y + 0.9, z, len, rows * 0.4 + 1.3, 0.05, p.rot, lite(STEEL, 1.15), null, true); }   // zadnja stena
      for (const sd of [-1, 1]) { const [x, z] = Q(sd * len / 2, 0); box(g, x, y + 0.9, z, 0.05, 0.5, dep, p.rot, lite(STEEL, 1.15), null, true); }
      let n = 0; for (let r = 1; r < rows; r += 2) for (let u = -len / 2 + 1; u < len / 2 - 1; u += 1.1) if (R() < 0.16 && n < 14) { const [x, z] = Q(u, (r + 0.5) * 0.8 - dep / 2); if (fan(x, y + 1.2 + r * 0.4, z, -p.ox, -p.oz)) n++; }
      st.stands++; });   // P11

    /* ---- stranske ulice: ustje vsake kartirane ulice, ki pride do ograje, zaprto ~3 m za ograjo ---- */
    const mouths = [];
    for (const r of D.roads) { const f = r[1], w = Math.min(9, Math.max(3.2, r[0] / 10)); let pc = null, pp = null;
      for (let k = 0; k + 3 < f.length; k += 2) { const ax = f[k] / 10, az = f[k + 1] / 10, bx = f[k + 2] / 10, bz = f[k + 3] / 10, len = Math.hypot(bx - ax, bz - az), m = Math.max(1, Math.ceil(len / 1.5));
        for (let q = k ? 1 : 0; q <= m; q++) { const x = ax + (bx - ax) * q / m, z = az + (bz - az) * q / m, c = clr(x, z);
          if (pc != null && pc < 900 && c < 900 && (pc - 3.2) * (c - 3.2) <= 0 && pc !== c) { const t = (3.2 - pc) / (c - pc), mx = pp[0] + (x - pp[0]) * t, mz = pp[1] + (z - pp[1]) * t, n = nearest(mx, mz);
            if (n.i >= 0) { const dx = (x - pp[0]), dz = (z - pp[1]), dl = Math.hypot(dx, dz) || 1, across = Math.abs(dx / dl * T.nx[n.i] + dz / dl * T.nz[n.i]);
              if (across > 0.5 && !inTun(n.i * T.ds) && !mouths.some((o) => (o.x - mx) ** 2 + (o.z - mz) ** 2 < 14 * 14)) mouths.push({ x: mx, z: mz, i: n.i, side: Math.sign(n.lat) || 1, w }); } }
          pc = c; pp = [x, z]; } } }
    for (const m of mouths) { const i = m.i, tx = Math.cos(T.hd[i]), tz = Math.sin(T.hd[i]), ox = T.nx[i] * m.side, oz = T.nz[i] * m.side, rot = T.hd[i], nb = Math.max(3, Math.round(m.w / 1.25));
      if (gy(m.x, m.z) < 0.9 || nearIsl(m.x, m.z, 3) || Math.abs(gy(m.x, m.z) - T.hy[i]) > 2.5) continue;
      let put = 0;
      for (let k = 0; k < nb; k++) { const u = (k - (nb - 1) / 2) * 1.25, x = m.x + tx * u, z = m.z + tz * u; if (inBld(x, z, 0.3) || clr(x, z) < 1.8 || taken(x, z, 0.5)) continue; water(G(x, z), x, z, rot, k); put++; }
      if (!put) continue;
      for (const sd of [-1, 1]) { const u = sd * (nb * 0.625 + 0.5), x = m.x + tx * u - ox * 0.7, z = m.z + tz * u - oz * 0.7; if (!inBld(x, z, 0.2) && clr(x, z) >= 1.4) tcone(G(x, z), x, z); }
      if (!lean || st.closures % 2 === 0) { const u = nb * 0.625 + 1.5; man(m.x + tx * u + ox * 0.9, m.z + tz * u + oz * 0.9, ox, oz, ORANGE); }
      mine.push([m.x, m.z, nb * 0.7 + 0.8]); excl.push({ x: m.x, z: m.z, r: nb * 0.7 + 0.8 }); st.closures++; }

    /* ---- start in cilj: beli nadstreški v vrsti za ograjo na ravni strani, rešilec in kombi; B: začasne tribune ---- */
    const s0 = T.startS;
    if (!lean) {
      let side = 1, bv = -1; for (const sd of [-1, 1]) { let v = 0; for (let s = s0 - 90; s <= s0 + 60; s += 6) if (free(pt(s, sd, 5), 2.2, 2.5, 0.9)) v++; if (v > bv) { bv = v; side = sd; } }
      let made = 0; for (let s = s0 - 70, g = 0; s <= s0 + 40 && made < (busy ? 6 : 4) && g < 60; s += 3, g++) { const p = pt(s, side, 3.6); if (free(p, 2.0, 2.4, 0.9)) { canopy(claim(p, 2.0)); made++; s += 1; } }
      const pa = spot(s0 - 40, s0 + 40, side, [7.5, 10, 4.5], 3.0, 3.2, 0.7); if (pa) ambulance(pa);
      const pv = spot(s0 - 60, s0 + 60, -side, [4.5, 7], 2.8, 3.2, 0.7); if (pv) { parkedCar(G(pv.x, pv.z), pv.x, lowY(pv, 2.4), pv.z, pv.rot + (R() < 0.5 ? 0 : PI), [0.86, 0.86, 0.84], 4); st.vans++; }
      for (const [ds, sd] of [[-8, side], [6, -side]]) { const p = pt(s0 + ds, sd, 1.5); man(p.x, p.z, -p.ox, -p.oz, ORANGE); }
    }
    if (busy) for (let s = 40, n = 0; s < L - 40 && n < 7; s += 30) { if (inTun(s)) continue;   // tribune samo na širokih tlakovanih ploskvah (vsaj 12 m ravnega za ograjo)
      for (const side of [1, -1]) { const p = pt(s, side, 7.5), a = pt(s - 9, side, 7.5), b = pt(s + 9, side, 7.5), c = pt(s, side, 12);
        if (free(p, 6, 3, 0.8) && free(a, 3, 3, 0.8) && free(b, 3, 3, 0.8) && free(c, 3, 8, 0.8)) { claim(p, 10.5, true); stand(p, 18, 8); n++; s += 150; break; } } }

    /* ---- ob progi: redar v oranžnem za ograjo na ~170 m (ne v predoru), ob njem gasilni aparat ---- */
    for (let s = s0 + 90, k = 0; s < s0 + L - 60; s += (lean ? 230 : 170) + R() * 40, k++) {
      if (inTun(((s % L) + L) % L)) continue;
      let p = null; for (const side of k % 2 ? [1, -1] : [-1, 1]) { p = spot(s, s + 24, side, [1.3, 1.8], 0.6, 1.0, 0.9); if (p) break; }
      if (!p || !man(p.x, p.z, -p.ox, -p.oz, ORANGE)) continue;
      const x = p.x + p.tx * 1.0, z = p.z + p.tz * 1.0; if (!inBld(x, z, 0.2) && clr(x, z) > 0.8) { const g = G(x, z), y = gy(x, z); cyl(g, x, y, z, 0.09, 0.5, 6, RED, RED); cyl(g, x, y + 0.5, z, 0.035, 0.1, 5, [0.2, 0.2, 0.22]); } }

    st.mouths = mouths.length; World.monaco.danStat = st; return st;
  };
})();
