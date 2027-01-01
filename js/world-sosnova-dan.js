/* Sosnová, Češka: the race day beside the circuit (World.ext.sosnovaDan, called once by soExtra in js/world-sosnova.js, after its buildings).
   Its own builder, not the shared one's parameters: what a club race day on a small Czech circuit on the meadows looks like (docs/proge/
   sosnova.md, »Dan dirke«): the red and white warning tape on stakes in front of the spectators, square straw bales at the outsides of the
   hairpins, the volunteer fire brigade's red truck and the yellow and green ambulance by the start, a wooden stall with beer-garden tables
   and benches by the paddock, blue portable toilets, a marshal in orange at each hairpin. Option B is the rallycross look (tyre stacks, a
   catch fence, camper vans), option C the bare minimum (tape, cones, the rescue vehicles). No lettering, no emblems, no names. Everything is
   static scenery in the builder's chunks (no new material, no new draw call) and stands at or beyond the barrier line: out of the cars'
   reach, nothing here collides. The few people go into the builder's crowd as staff. Own random stream: the builder's is not drawn from.
   Placed by the distance along the lap (the hairpins found from the track's own heading), so it follows the circuit's line as it is. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { box, cone, crAt, crowdPut, cyl, gable, nrGround, nrNear, nrSlope, parkedCar, rng } = API;

  // the option (docs/slike/sosnova-dan-dirke/): 'A' the club race day (Matej: default C), 'B' the rallycross day, 'C' the bare minimum
  const MOZNOST = 'C';
  const MOZ = {
    A: { trak: 1, bale: 1, gume: 0, plot: 0, stanek: 1, pivo: 6, kombiji: 0, stozci: 0, wc: 3, komisarji: 1 },
    B: { trak: 0, bale: 0, gume: 1, plot: 1, stanek: 1, pivo: 3, kombiji: 5, stozci: 0, wc: 4, komisarji: 1 },
    C: { trak: 1, bale: 0, gume: 0, plot: 0, stanek: 0, pivo: 0, kombiji: 0, stozci: 1, wc: 1, komisarji: 0 },
  };

  World.ext.sosnovaDan = function (o) {
    const M = MOZ[MOZNOST] || MOZ.A, { scen, exclPush, excluded, CR } = o, T = API.T, R = rng(6151), L = T.len, PI = Math.PI;
    const st = { danHairpins: 0, danTape: 0, danBales: 0, danTyres: 0, danFence: 0, danTrucks: 0, danStalls: 0, danTables: 0, danToilets: 0, danCampers: 0, danPeople: 0 };
    const RED = [0.86, 0.1, 0.1], WHITE = [0.94, 0.94, 0.92], STAKE = [0.62, 0.5, 0.34], STRAW = [0.84, 0.72, 0.4], STRAWT = [0.9, 0.8, 0.5];
    const TYRE = [0.15, 0.15, 0.16], STEEL = [0.62, 0.64, 0.66], WOOD = [0.7, 0.54, 0.34], WOODT = [0.78, 0.62, 0.42], ORANGE = [0.98, 0.5, 0.1];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const g = (x, z) => scen.get(x, z);
    const P11 = API.p11(scen, nrGround);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)

    // a point 'ex' beyond the barrier line on 'side' at s (copied out of crAt's shared frame)
    const pt = (s, side, ex) => { const q = crAt(((s % L) + L) % L); if (!q) return null; const off = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * off, z = q.pz + q.nz * off;
      return { x, z, y: nrGround(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side }; };
    const mine = [];   // own footprints: [x, z, r]
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const free = (p, r, dd) => p && nrNear(p.x, p.z).dd >= dd && !excluded(p.x, p.z) && !taken(p.x, p.z, r) && nrSlope(p.x, p.z) < 0.12 && !(o.naCesti && o.naCesti(p.x, p.z, r));
    const claim = (p, r, keep) => { mine.push([p.x, p.z, r]); if (keep) { exclPush(p.x, p.z, r + 1); CR.avoid(p.x, p.z, r); } return p; };
    const spot = (sa, sb, side, exs, r, dd, keep = true) => { for (let s = sa; s <= sb; s += 3) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd)) return claim(p, r, keep); } return null; };   // (keep false: the crowd's room is left, for the people placed there first)
    const lowY = (p, r) => Math.min(p.y, nrGround(p.x + r, p.z), nrGround(p.x - r, p.z), nrGround(p.x, p.z + r), nrGround(p.x, p.z - r));
    const dq = (gg, a, b, c, d, col, n, cols) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];   // both faces of one flat quad (n: roughly its normal)
      gg.quadO(a, b, c, d, col, [m[0] - n[0], m[1], m[2] - n[1]], null, cols); gg.quadO(a, b, c, d, lite(col, 0.86), [m[0] + n[0], m[1], m[2] + n[1]], null, cols); };
    const man = (x, z, fx, fz, col, pose) => { if (nrNear(x, z).dd < 0.5) return false; const ok = crowdPut(CR, x, nrGround(x, z), z, fx, fz, { col, staff: true, pose }, 1); if (ok) st.danPeople++; return ok; };

    /* ---- where: the hairpins from the heading (the turn over 50 m above 1.8 rad, the peaks at least 50 m apart), the outside of each; the start ---- */
    const ang = (s) => { const q = crAt(((s % L) + L) % L); return Math.atan2(q.tz, q.tx); };
    const turn = (s) => { let d = ang(s + 25) - ang(s - 25); while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; return d; };
    const cand = []; for (let s = 0; s < L; s += 2) cand.push([s, Math.abs(turn(s)), turn(s)]);
    const pins = []; for (const c of cand.slice().sort((a, b) => b[1] - a[1])) { if (c[1] < 1.8 || pins.length >= 4) break; if (pins.some((p) => Math.abs(((c[0] - p[0] + L * 1.5) % L) - L / 2) < 50)) continue; pins.push(c); }
    const outSide = (s) => { const a = crAt(s), ax = a.px, az = a.pz, nx = a.nx, nz = a.nz, b = crAt(((s - 15) % L + L) % L), bx = b.px, bz = b.pz, c = crAt((s + 15) % L);   // (the chord's middle lies inside the bend)
      return ((bx + c.px) / 2 - ax) * nx + ((bz + c.pz) / 2 - az) * nz > 0 ? -1 : 1; };
    st.danHairpins = pins.length;
    const s0 = T.startS || 0, pad = (() => { const q = crAt(s0); return (60 - q.px) * q.nx + (30 - q.pz) * q.nz > 0 ? 1 : -1; })();   // (the paddock's side of the straight: the garages south of it)

    /* ---- the pieces ---- */
    const tape = (sa, sb, side, ex) => {   // red and white warning tape on wooden stakes, 1 m up, the stripes 0.5 m
      let a = null;
      for (let s = sa; s <= sb + 0.01; s += 3) { const p = pt(s, side, ex); if (!p || nrNear(p.x, p.z).dd < ex * 0.5 || excluded(p.x, p.z) || taken(p.x, p.z, 0.2)) { a = null; continue; }
        P11.trak(() => { const gg = g(p.x, p.z); box(gg, p.x, p.y - 0.1, p.z, 0.05, 1.18, 0.05, p.rot, STAKE, null, true);   // P11
        if (a) for (let k = 0; k < 6; k++) { const u0 = k / 6, u1 = (k + 1) / 6, P = (u, h) => [a.x + (p.x - a.x) * u, a.y + (p.y - a.y) * u + h - 0.05 * Math.sin(u * PI), a.z + (p.z - a.z) * u];
          dq(gg, P(u0, 0.94), P(u1, 0.94), P(u1, 1.02), P(u0, 1.02), k % 2 ? WHITE : RED, [p.ox, p.oz]); }
        });   // P11
        a = p; st.danTape++; }
    };
    const bales = (sa, sb, side, ex) => {   // big square straw bales (2.4 x 1.2 x 0.9 m) end to end, a line in front of the spectators
      for (let s = sa; s <= sb; s += 2.5) { const p = pt(s, side, ex); if (!p || nrNear(p.x, p.z).dd < 3 || excluded(p.x, p.z) || nrSlope(p.x, p.z) > 0.2) continue;
        const gg = g(p.x, p.z), y = lowY(p, 1.2) - 0.05, r = p.rot + (R() - 0.5) * 0.06;
        box(gg, p.x, y, p.z, 2.4, 0.9 + (p.y - y), 1.2, r, STRAW, STRAWT, true);
        claim(p, 1.2); st.danBales++; }
    };
    const tyres = (sa, sb, side, ex) => {   // stacks of three old tyres, two rows, bolted together
      for (let s = sa; s <= sb; s += 0.66) for (const e of [0, 0.62]) { const p = pt(s + e * 0.5, side, ex + e); if (!p || excluded(p.x, p.z)) continue;
        const gg = g(p.x, p.z), y = lowY(p, 0.33) - 0.03; cyl(gg, p.x, y, p.z, 0.32, 0.76 + p.y - y, 7, TYRE, lite(TYRE, 1.3), 0.17); claim(p, 0.32); st.danTyres++; }
    };
    const fence = (sa, sb, side, ex) => {   // a catch fence: steel posts every 4 m, 2.6 m, mesh drawn as its wires (no transparency in the chunks)
      let a = null;
      for (let s = sa; s <= sb + 0.01; s += 4) { const p = pt(s, side, ex); if (!p || excluded(p.x, p.z)) { a = null; continue; }
        const gg = g(p.x, p.z); box(gg, p.x, p.y - 0.2, p.z, 0.08, 2.8, 0.08, p.rot, STEEL, null, true);
        if (a) { const P = (u, h) => [a.x + (p.x - a.x) * u, a.y + (p.y - a.y) * u + h, a.z + (p.z - a.z) * u];
          for (const h of [0.3, 0.9, 1.5, 2.1, 2.55]) dq(gg, P(0, h), P(1, h), P(1, h + 0.04), P(0, h + 0.04), STEEL, [p.ox, p.oz]);
          for (let k = 1; k < 8; k++) dq(gg, P(k / 8, 0.3), P(k / 8 + 0.008, 0.3), P(k / 8 + 0.008, 2.58), P(k / 8, 2.58), lite(STEEL, 0.9), [p.ox, p.oz]); }
        a = p; st.danFence++; }
    };
    const fireTruck = (p) => {   // the volunteer fire brigade's truck: red, a white band, grey lockers, a blue light bar, a ladder on the roof
      const gg = g(p.x, p.z), r = p.rot, c = Math.cos(r), s = Math.sin(r), y = lowY(p, 3) + 0.02, at = (d) => [p.x + c * d, p.z + s * d], F = [0.82, 0.08, 0.07];
      for (const d of [-2.3, 1.9]) { const [x, z] = at(d); box(gg, x, y, z, 1.0, 1.0, 2.36, r, TYRE, null, true); }
      { const [x, z] = at(-0.7); box(gg, x, y + 0.75, z, 4.6, 2.3, 2.5, r, F, lite(F, 1.1), true); box(gg, x, y + 1.3, z, 4.64, 0.18, 2.54, r, WHITE, null, true); box(gg, x, y + 0.9, z, 3.8, 1.2, 2.52, r, [0.66, 0.66, 0.68], null, true);
        box(gg, x, y + 3.05, z, 3.6, 0.1, 0.5, r, [0.75, 0.75, 0.77], null, true); }
      { const [x, z] = at(2.6); box(gg, x, y + 0.7, z, 1.9, 2.15, 2.45, r, F, lite(F, 1.1), true); box(gg, x + c * 0.5, y + 1.75, z + s * 0.5, 0.94, 0.75, 2.47, r, [0.24, 0.3, 0.36], null, true); box(gg, x, y + 2.85, z, 0.3, 0.14, 1.4, r, [0.25, 0.4, 0.95], null, true); }
      st.danTrucks++;
    };
    const ambulance = (p) => {   // the ambulance: yellow, a green band and the reflective chequer's darker squares, a blue light bar; a box body, closed and yellow (no side glass, no black roof), only the cab's windows
      const gg = g(p.x, p.z), y = lowY(p, 2) + 0.02, r = p.rot, Y = [0.96, 0.86, 0.12], GR = [0.12, 0.56, 0.3];
      parkedCar(gg, p.x, y, p.z, r, Y, 4, undefined, true); box(gg, p.x, y + 0.72, p.z, 4.64, 0.2, 1.95, r, GR, null, true);
      { const c = Math.cos(r), s = Math.sin(r), YT = [0.98, 0.93, 0.4], bx = (u, y0, l, h, w) => box(gg, p.x + c * u, y + y0, p.z + s * u, l, h, w, r, Y, YT, true);
        bx(-0.77, 0.97, 3.04, 0.96, 1.8); bx(1.1, 1.8, 0.78, 0.1, 1.5); }   // (the box body over the van's glass; the cab's roof)
      for (let k = -4; k <= 4; k += 2) { const c = Math.cos(r), s = Math.sin(r); box(gg, p.x + c * k * 0.25, y + 0.92, p.z + s * k * 0.25, 0.25, 0.2, 1.96, r, GR, null, true); }
      box(gg, p.x + Math.cos(r) * 0.9, y + 1.88, p.z + Math.sin(r) * 0.9, 0.22, 0.12, 1.2, r, [0.95, 0.95, 0.95], [0.25, 0.4, 0.95], true); st.danTrucks++;
    };
    const stall = P11('trdno', (p) => {   // a wooden stall: plank walls, a counter with its flap up, a steep roof; a white canopy beside it   // P11
      const gg = g(p.x, p.z), y = lowY(p, 2) - 0.05, r = Math.atan2(-p.oz, -p.ox) + PI / 2, c = Math.cos(r), s = Math.sin(r), fx = -p.ox, fz = -p.oz;
      box(gg, p.x, y, p.z, 3.0, 2.3 + p.y - y, 2.2, r, WOOD, null, true); gable(gg, p.x, p.y + 2.3, p.z, 3.4, 2.6, 1.1, r, [0.44, 0.3, 0.2], WOOD);
      box(gg, p.x + fx * 1.15, p.y + 0.95, p.z + fz * 1.15, 2.6, 0.08, 0.4, r, WOODT, null, true); box(gg, p.x + fx * 1.35, p.y + 2.05, p.z + fz * 1.35, 2.6, 0.06, 0.8, r, WOODT, null, true);
      const qx = p.x + c * 3.6, qz = p.z + s * 3.6, qy = nrGround(qx, qz) - 0.05;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(gg, qx + u * c - v * s, qy, qz + u * s + v * c, 0.05, 2.2, 0.05, r, STEEL, null, true);
      box(gg, qx, qy + 2.15, qz, 3.04, 0.22, 3.04, r, WHITE, null, true); cone(gg, qx, qy + 2.37, qz, 2.15, 0.7, 4, WHITE, lite(WHITE, 1.04), r + PI / 4);
      st.danStalls++;
      return { x: p.x + fx * 4, z: p.z + fz * 4, r, fx, fz };
    });   // P11
    const beerSet = P11('miza_zl', (x, z, r) => {   // a folding beer-garden table and its two benches: natural wood on grey steel legs   // P11
      const gg = g(x, z), y = nrGround(x, z) - 0.03, c = Math.cos(r), s = Math.sin(r);
      box(gg, x, y + 0.72, z, 2.2, 0.04, 0.5, r, WOODT, null, true);
      for (const v of [-0.62, 0.62]) box(gg, x - s * v, y + 0.44, z + c * v, 2.2, 0.035, 0.25, r, WOODT, null, true);
      for (const u of [-0.85, 0.85]) { box(gg, x + c * u, y, z + s * u, 0.04, 0.72, 0.42, r, STEEL, null, true); for (const v of [-0.62, 0.62]) box(gg, x + c * u - s * v, y, z + s * u + c * v, 0.04, 0.44, 0.2, r, STEEL, null, true); }
      exclPush(x, z, 2); CR.avoid(x, z, 1.4); st.danTables++;
    });   // P11
    const toilet = P11('wc_kul', (p, k) => {   // blue portable toilets in a row, the doors to the road   // P11
      const r = Math.atan2(-p.oz, -p.ox), c = Math.cos(r + PI / 2), s = Math.sin(r + PI / 2), B = [0.16, 0.38, 0.72];
      for (let i = 0; i < k; i++) { const x = p.x + c * (i - (k - 1) / 2) * 1.3, z = p.z + s * (i - (k - 1) / 2) * 1.3, gg = g(x, z), y = nrGround(x, z) - 0.05;
        box(gg, x, y, z, 1.15, 2.25, 1.15, r, B, WHITE, true); box(gg, x - p.ox * 0.58, y + 0.15, z - p.oz * 0.58, 0.04, 1.85, 0.72, r, lite(B, 1.25), null, true); st.danToilets++; }
    });   // P11
    const trafficCone = P11('stozec_kul', (p) => { const gg = g(p.x, p.z); box(gg, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, ORANGE, null, true); cone(gg, p.x, p.y + 0.03, p.z, 0.15, 0.68, 6, ORANGE, ORANGE, 0); cyl(gg, p.x, p.y + 0.3, p.z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); });   // P11
    const camper = (p) => { parkedCar(g(p.x, p.z), p.x, lowY(p, 1.2) + 0.02, p.z, p.rot + PI / 2 + (R() - 0.5) * 0.4, [[0.94, 0.94, 0.92], [0.86, 0.84, 0.78], [0.74, 0.8, 0.86]][Math.floor(R() * 3)], 4); st.danCampers++; };

    /* ---- the hairpins: in front of the spectators on the outside; a marshal by each ---- */
    for (const [s, , tr] of pins) {
      const side = outSide(s), sa = s - 22, sb = s + 22;
      if (M.bale) bales(sa, sb, side, 6);   // (well beyond the debris fence, 0.55-1.25 m behind the barrier: the tyre wall would hide them)
      if (M.gume) tyres(sa + 6, sb - 6, side, 5);
      if (M.trak) tape(sa - 12, sb + 12, side, M.bale ? 8.5 : 4);
      if (M.plot) fence(sa - 8, sb + 8, side, 7.5);
      if (M.komisarji) { const p = spot(s - 30, s - 20, side, [4, 5, 3], 0.4, 2.5, false); if (p) { man(p.x, p.z, -p.ox + p.tx * 0.5, -p.oz + p.tz * 0.5, ORANGE, 0); exclPush(p.x, p.z, 1); } }
      if (M.stozci) for (let k = 0; k < 6; k++) { const p = pt(s - 18 + k * 7, side, 4); if (p && !excluded(p.x, p.z)) trafficCone(p); }
      void tr;
    }

    /* ---- the start straight: tape along the spectators on the far side, the rescue vehicles by the line on the paddock's side ---- */
    if (M.trak) tape(s0 - 120, s0 - 40, -pad, 4);
    if (M.plot) fence(s0 - 120, s0 - 40, -pad, 5);
    { const p = spot(s0 - 70, s0 + 20, pad, [6, 9, 12], 4.5, 4); if (p) fireTruck(p); }
    { const p = spot(s0 - 70, s0 + 20, pad, [6, 9, 12], 3.2, 4); if (p) ambulance(p); }
    if (M.stanek) { const p = spot(s0 + 10, s0 + 75, pad, [10, 14, 18, 22], 5, 6, false) || spot(s0 - 150, s0 - 30, pad, [10, 14, 18], 5, 6, false);   // (by the grandstand, else behind the paddock)
      if (p) { man(p.x - p.ox * 1.5, p.z - p.oz * 1.5, -p.ox, -p.oz, [0.92, 0.92, 0.9], 0); { const r = Math.atan2(-p.oz, -p.ox) + PI / 2, qx = p.x + Math.cos(r) * 3.6, qz = p.z + Math.sin(r) * 3.6; exclPush(p.x, p.z, 3); CR.avoid(p.x, p.z, 2.6); exclPush(qx, qz, 2.6); CR.avoid(qx, qz, 2.2); }
        const f = stall(p), c = Math.cos(f.r), s = Math.sin(f.r);
        for (let k = 0; k < M.pivo; k++) { const u = -4.4 - (k % 3) * 2.8, v = -0.6 + Math.floor(k / 3) * 2.2, x = p.x + c * u + f.fx * v, z = p.z + s * u + f.fz * v;   // (the tables in rows beside the stall, away from its canopy)
          if (!excluded(x, z) && nrNear(x, z).dd > 3 && nrSlope(x, z) < 0.12) beerSet(x, z, f.r); } } }
    if (M.wc) { const p = spot(s0 + 5, s0 + 80, pad, [14, 18, 22, 26], 3, 6) || spot(s0 - 200, s0 - 20, pad, [12, 16, 20], 3, 6); if (p) toilet(p, M.wc); }
    if (M.kombiji) for (let k = 0, n = 0; k < 40 && n < M.kombiji; k++) { const p = spot(s0 - 260 + k * 12, s0 - 250 + k * 12, pad, [16, 22], 3.5, 10); if (p) { camper(p); n++; } }
    return st;
  };
})();
