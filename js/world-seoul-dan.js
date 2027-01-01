/* Seoul (theme 'seoul'), the race day beside the road (World.ext.seoulDan, called once per build by js/world-seoul.js after the realizem
   points and before the lamps and the trees, which keep clear of what it puts down). A Korean city street shut for a day, as such closures
   are set up there (docs/proge/seoul.md, »Dan dirke«): every side street that opens onto the course closed a few metres back with a row of
   water-filled plastic barriers in red and white, traffic cones with their white bands and a strip of yellow tape between two of them, one
   traffic officer in a fluorescent yellow-green vest beside it; the start and the finish with white 3 m pop-up canopies in a row (peak ~3.15 m),
   a few blue ones, portable toilets, a white ambulance with a red-orange
   band and a light van; along the park's road a marshal every few hundred metres behind the catch fence; the people few. No lettering, no
   emblems, no names. Everything is static scenery in the world's chunks (no new material, no new draw call) and stands behind the concrete
   blocks and the catch fence: out of the cars' reach, nothing here collides; the driving is untouched. Own random stream.
   World.ext.seoulDanOpt picks the dress ('A' the default since 22. 12. 2026, the user's decision for Seoul: the closest to the sources;
   'B' busier at the start and the finish, bigger white peaked tents, feather flags and a few more people, the default from 9. 12. to
   22. 12.; 'C' the side streets' closures and the marshals only): the three choices of the card on Odločitve. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { box, cone, cyl, crAt, crH, crowdPut, clamp, nrGround, nrNear, parkedCar, rng } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  World.ext.seoulDan = function (K) {
    const qo = typeof location !== 'undefined' && /[?&]seouldan=([ABC])\b/.exec(location.search || '');   // (the card's pictures: index.html?…&seouldan=B)
    const opt = World.ext.seoulDanOpt || (qo && qo[1]) || 'A', busy = opt === 'B', lean = opt === 'C';
    const R = rng(7190), { scen, CR, exclPush, excluded, inBld, SC, sStart, sFin } = K, L = T.len, PI = Math.PI;
    const WHITE = [0.93, 0.93, 0.91], RED = [0.84, 0.16, 0.14], ORANGE = [0.97, 0.42, 0.1], YEL = [0.97, 0.85, 0.12], POLE = [0.6, 0.61, 0.63];
    const TENT = [0.95, 0.95, 0.93], TENTE = [0.86, 0.86, 0.84], BLUE = [0.16, 0.38, 0.78], SKY = [0.34, 0.6, 0.86], LOO = [0.3, 0.52, 0.74];
    const AMB = [0.92, 0.3, 0.12];   // the 119 ambulances' red-orange band
    const VEST = [0.72, 0.95, 0.16], VESTO = [0.98, 0.55, 0.1];   // the police's fluorescent yellow-green, the marshals' orange
    const FLAGS = [[0.86, 0.16, 0.14], [0.16, 0.4, 0.82], [0.95, 0.95, 0.95], [0.97, 0.8, 0.14]];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const st = { closures: 0, barriers: 0, cones: 0, tents: 0, canopies: 0, loos: 0, vans: 0, staff: 0, fans: 0, flags: 0 };

    // a point 'ex' beyond the barrier line on 'side' at s: position, ground, the road's direction (rot), along (tx, tz) and outward (ox, oz)
    const pt = (s, side, ex) => { const q = crAt(clamp(s, 2, L - 2)); if (!q) return null; const o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: nrGround(x, z), hy: q.hy, rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side }; };
    const mine = [];   // own footprints: [x, z, r]
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = nrGround(x + r, z), b = nrGround(x - r, z), c = nrGround(x, z + r), d = nrGround(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    // free ground for a thing of radius r: beyond every leg of the road's barrier by dd, no landmark, house or side street, none of ours, level
    // enough and near the road's height (not down a bank or up a cutting)
    const free = (p, r, dd, maxRough) => p && nrNear(p.x, p.z).dd >= dd && !excluded(p.x, p.z) && !inBld(p.x, p.z) && !taken(p.x, p.z, r)
      && rough(p.x, p.z, r) <= (maxRough == null ? 0.6 : maxRough) && Math.abs(p.y - p.hy) < 2.2;
    const claim = (p, r) => { mine.push([p.x, p.z, r]); exclPush(p.x, p.z, r); CR.avoid(p.x, p.z, r); return p; };
    const lowY = (p, r) => Math.min(p.y, nrGround(p.x + r, p.z), nrGround(p.x - r, p.z), nrGround(p.x, p.z + r), nrGround(p.x, p.z - r));
    const spot = (sa, sb, side, exs, r, dd, maxRough) => { for (let s = sa; s <= sb; s += 3) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd, maxRough)) return claim(p, r); } return null; };
    const G = (x, z) => scen.get(x, z);
    const P11 = API.p11(scen, nrGround);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)
    // two faces of one flat quad (n: roughly its normal, x and z)
    const dq = (g, a, b, c, d, col, n) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
      g.quadO(a, b, c, d, col, [m[0] - n[0], m[1], m[2] - n[1]]); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + n[0], m[1], m[2] + n[1]]); };

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col, pose) => { if (nrNear(x, z).dd < 0.8) return false; const ok = crowdPut(CR, x, nrGround(x, z), z, fx, fz, { col, staff: true, pose: pose == null ? 0 : pose }, 1); if (ok) st.staff++; return ok; };
    const fan = (x, z, fx, fz) => { if (nrNear(x, z).dd < 1.6) return false; const ok = crowdPut(CR, x, nrGround(x, z), z, fx, fz, { col: CR.shirts[Math.floor(R() * CR.shirts.length)] }, 1); if (ok) st.fans++; return ok; };
    // a water-filled barrier, ~1.2 m x 0.8 m x 0.45 m, red or white (the colours Korean road works and closures use), its lid a shade lighter
    const water = P11('voda', (g, x, z, rot, k) => { const c = k % 2 ? WHITE : RED, y = nrGround(x, z) - 0.04;   // P11
      box(g, x, y, z, 1.2, 0.5, 0.45, rot, c, lite(c, 1.06), true); box(g, x, y + 0.5, z, 1.0, 0.3, 0.3, rot, c, lite(c, 1.08), true); st.barriers++; });   // P11
    // a traffic cone, 0.7 m, orange with two white bands, on its square foot
    const tcone = P11('stozec_kul', (g, x, z) => { const y = nrGround(x, z); box(g, x, y, z, 0.38, 0.04, 0.38, 0, ORANGE, null, true);   // P11
      cone(g, x, y + 0.03, z, 0.16, 0.7, 6, ORANGE, ORANGE, 0); cyl(g, x, y + 0.36, z, 0.095, 0.08, 6, WHITE, WHITE, 0.078); cyl(g, x, y + 0.22, z, 0.122, 0.07, 6, WHITE, WHITE, 0.106); st.cones++; });   // P11
    // yellow tape between two cones (both faces), at 0.62 m
    const tape = P11('trak', (g, a, b, n) => { const ya = nrGround(a[0], a[1]) + 0.6, yb = nrGround(b[0], b[1]) + 0.6;   // P11
      dq(g, [a[0], ya, a[1]], [b[0], yb, b[1]], [b[0], yb + 0.07, b[1]], [a[0], ya + 0.07, a[1]], YEL, n); });   // P11
    // the white peaked event tent: 5 m x 5 m, its four corner posts 2.3 m, its pyramid roof rising 1.6 m, open on the side to the road, the
    // other three with walls of the same cloth
    const tent = P11('sotor', (p) => { const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 2.6) - 0.03, top = p.y + 2.3, h = 2.5;   // P11
      const C = (u, v, yy) => [p.x + u * c - v * s, yy, p.z + u * s + v * c];   // (u along the road, v out from it: -v toward the road)
      for (const [u, v] of [[-h, -h], [h, -h], [h, h], [-h, h]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.08, top - y, 0.08, p.rot, POLE, null, true);
      const a = C(-h, -h, top), b = C(h, -h, top), cc = C(h, h, top), d = C(-h, h, top), apex = C(0, 0, top + 1.6), mid = [p.x, top - 0.5, p.z];
      for (const [e, f, col] of [[a, b, TENT], [b, cc, TENTE], [cc, d, TENT], [d, a, TENTE]]) { g.triO(e, f, apex, col, mid); g.triO(f, e, apex, lite(col, 0.8), [apex[0], apex[1] + 3, apex[2]]); }
      const wall = (e, f, col) => dq(g, [e[0], y + 0.05, e[2]], [f[0], y + 0.05, f[2]], [f[0], top, f[2]], [e[0], top, e[2]], col, [(e[2] - f[2]) * 0.2, (f[0] - e[0]) * 0.2]);
      wall(b, cc, TENTE); wall(cc, d, TENT); wall(d, a, TENTE);
      for (const [u, v] of [[-1.2, 0.6], [1.2, 0.6]]) { const q = C(u, v, 0); box(g, q[0], p.y, q[2], 1.8, 0.74, 0.6, p.rot, WHITE, null, true); }   // two folding tables inside
      st.tents++; });   // P11
    // a pop-up canopy, 3 m x 3 m in one colour on four legs
    const canopy = P11('sotor', (p, col) => { const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;   // P11
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.28, 3.06, p.rot, col, null, true); cone(g, p.x, p.y + 2.36, p.z, 2.16, 0.8, 4, col, lite(col, 1.12), p.rot + PI / 4); st.canopies++; });   // P11
    // portable toilets in a row, 1.15 m square, 2.3 m, a lighter roof
    const loos = P11('sotor', (p, n) => { const g = G(p.x, p.z), y = lowY(p, 1.2) - 0.03;   // P11
      for (let k = 0; k < n; k++) { const u = (k - (n - 1) / 2) * 1.25; box(g, p.x + p.tx * u, y, p.z + p.tz * u, 1.15, 2.3 + p.y - y, 1.15, p.rot, LOO, [0.86, 0.87, 0.86], true); st.loos++; } });   // P11
    // a feather flag, ~3.8 m, one colour, the cloth facing the road
    const feather = P11('zastava_kul', (p, col) => { const g = G(p.x, p.z), y = p.y - 0.05, n = [p.ox, p.oz], P = (d, h) => [p.x + p.tx * d, y + h, p.z + p.tz * d];   // P11
      box(g, p.x, y, p.z, 0.045, 3.9, 0.045, p.rot, POLE, null, true);
      dq(g, P(0.03, 0.9), P(0.5, 1.0), P(0.7, 3.0), P(0.03, 3.0), col, n); dq(g, P(0.03, 3.0), P(0.7, 3.0), P(0.48, 3.7), P(0.03, 3.88), col, n); st.flags++; });   // P11
    // the ambulance: a white van with a red band round it and a light bar (no words, no emblem)
    const ambulance = (p) => { const g = G(p.x, p.z), y = lowY(p, 2.6); parkedCar(g, p.x, y, p.z, p.rot, [0.95, 0.95, 0.94], 4, undefined, true);
      for (const sd of [-1, 1]) { const ox = -p.tz * sd * 0.955, oz = p.tx * sd * 0.955; box(g, p.x + ox, y + 0.78, p.z + oz, 4.2, 0.16, 0.02, p.rot, AMB, null, true); }
      box(g, p.x + p.tx * 0.6, y + 2.02, p.z + p.tz * 0.6, 0.3, 0.1, 1.2, p.rot, RED, [0.95, 0.3, 0.26], true); st.vans++; };

    /* ---- the side streets: each mouth onto the course closed some 2.5 m behind the catch fence, a row of water barriers across it, a cone at
       each end and in the gap, tape between them, an officer beside the row facing the side street ---- */
    const mouths = SC && SC.ustja ? SC.ustja : [];
    for (const [a0, b0, side] of mouths) {
      const a = a0 - 0.6, b = b0 + 0.6, len = b - a; if (len < 2 || a < 6 || b > L - 6) continue;
      const pa = pt(a, side, 3.0); if (!pa) continue;   // (a mouth partly under a footprint keeps the row on its free part: each piece is checked below)
      let k = 0, last = null;
      for (let s = a + 0.7; s <= b - 0.5; s += 1.25, k++) { const p = pt(s, side, 3.0); if (!p || inBld(p.x, p.z) || nrNear(p.x, p.z).dd < 1.8) continue; water(G(p.x, p.z), p.x, p.z, p.rot, k); last = p; }
      if (!last) continue;
      const ca = pt(a - 0.3, side, 2.2), cb = pt(b + 0.3, side, 2.2);
      const coneOk = (c) => c && !inBld(c.x, c.z) && nrNear(c.x, c.z).dd >= 1.4;
      for (const c of [ca, cb]) if (coneOk(c)) tcone(G(c.x, c.z), c.x, c.z);
      if (coneOk(ca) && coneOk(cb)) tape(G(ca.x, ca.z), [ca.x, ca.z], [cb.x, cb.z], [ca.ox, ca.oz]);
      const off = pt(b + 1.4, side, 4.2);
      if (off && !inBld(off.x, off.z)) man(off.x, off.z, off.ox, off.oz, VEST, 0);   // (facing out, up the side street)
      for (const s of [a, b]) { const p = pt(s, side, 3.0); if (p) exclPush(p.x, p.z, 1.6); }
      st.closures++;
    }

    /* ---- the start and the finish: the event tents in a row behind the fence on the level side, canopies, toilets, the ambulance and a van;
       marshals in orange by the gantries ---- */
    const zone = (s0, s1, sAt) => {
      let best = 1, bv = -1;
      for (const side of [-1, 1]) { let v = 0; for (let s = s0; s <= s1; s += 6) { const p = pt(s, side, 5); if (p && free(p, 2.6, 2.5, 0.9)) v++; } if (v > bv) { bv = v; best = side; } }
      const side = best, nT = lean ? 1 : busy ? 4 : 3;
      let made = 0;
      // (A, C: the white 3 m pop-up canopies the sources show at Korean street events; B: the bigger white peaked tents)
      for (let s = s0, guard = 0; s <= s1 && made < nT && guard < 60; s += 3, guard++) { const r = busy ? 3.2 : 2.0, p = pt(s, side, busy ? 4.2 : 3.4);
        if (free(p, r, busy ? 3.0 : 2.4, 0.9)) { if (busy) tent(claim(p, r)); else canopy(claim(p, r), TENT); made++; s += busy ? 4 : 2; } }
      if (!lean) {
        const nC = busy ? 3 : 2; for (let k = 0; k < nC; k++) { const p = spot(s0 + k * 12, s1, -side, [3.6, 5.0], 2.0, 2.6, 0.7); if (p) canopy(p, k % 2 ? SKY : BLUE); }
        const pl = spot(s0, s1, side, [3.2, 5.5, 8], 1.9, 2.6, 0.6); if (pl) loos(pl, busy ? 3 : 2);
        const pa = spot(sAt - 30, sAt + 30, side, [4.5, 7, 9.5], 3.0, 3.2, 0.7); if (pa) ambulance(pa);
        const pv = spot(sAt - 40, sAt + 30, -side, [4.5, 7], 2.8, 3.2, 0.7); if (pv) { parkedCar(G(pv.x, pv.z), pv.x, lowY(pv, 2.4), pv.z, pv.rot + (R() < 0.5 ? 0 : PI), [0.5, 0.53, 0.57], 4); st.vans++; }
      }
      if (busy) for (let k = 0; k < 6; k++) { const p = spot(s0 + k * 9, s1, k % 2 ? side : -side, [1.6, 2.0], 0.5, 1.4, 1.2); if (p) feather(p, FLAGS[k % FLAGS.length]); }
      for (const [ds, sd] of [[-8, side], [6, -side], [-20, -side]]) { const p = pt(sAt + ds, sd, 1.6); if (p && !inBld(p.x, p.z)) man(p.x, p.z, -p.ox, -p.oz, VESTO, 0); }
      const nF = lean ? 0 : busy ? 14 : 6;   // a few people round the tents, behind the fence
      for (let k = 0, made2 = 0; k < 60 && made2 < nF; k++) { const s = s0 + R() * (s1 - s0), sd = R() < 0.6 ? side : -side, p = pt(s, sd, 1.8 + R() * 2.4); if (p && !inBld(p.x, p.z) && !excluded(p.x, p.z) && Math.abs(p.y - p.hy) < 1.5 && fan(p.x, p.z, -p.ox, -p.oz)) made2++; }
    };
    zone(Math.max(8, sStart - 70), sStart - 12, sStart);
    zone(sFin + 10, Math.min(L - 8, sFin + 60), sFin);

    /* ---- along the course: a marshal every ~220 m behind the fence (orange vest), a cone and a folding chair beside him; at the zebra
       crossings an officer in yellow-green ---- */
    const step = lean ? 300 : 220;
    for (let s = sStart + 120, k = 0; s < sFin - 80; s += step + crH(s, 3, 91) * 60, k++) {
      const side = crH(s, 5, 91) < 0.5 ? -1 : 1, p = spot(s, s + 30, side, [1.6, 2.2], 0.6, 1.3, 0.9); if (!p) continue;
      man(p.x, p.z, -p.ox, -p.oz, VESTO, 0);
      const q = pt(p.s + 1.4, side, 1.9); if (q && !inBld(q.x, q.z)) { tcone(G(q.x, q.z), q.x, q.z); const g = G(q.x, q.z), y = nrGround(q.x + p.tx * 0.9, q.z + p.tz * 0.9);
        box(g, q.x + p.tx * 0.9, y, q.z + p.tz * 0.9, 0.46, 0.44, 0.46, p.rot, BLUE, lite(BLUE, 1.1), true); }   // (a folding chair, as a block)
    }
    if (!lean && K.cross) for (const c of K.cross) { if (c.s < sStart + 20 || c.s > sFin - 20) continue;
      const side = crH(c.s, 7, 91) < 0.5 ? -1 : 1, p = pt(c.s, side, 1.5); if (p && !inBld(p.x, p.z) && !excluded(p.x, p.z)) man(p.x, p.z, -p.ox, -p.oz, VEST, 0); }

    st.opt = opt; st.mouths = mouths.map(m => [Math.round(m[0]), Math.round(m[1]), m[2]]); World.ext.seoulDanStat = st;
    return st;
  };
})();
