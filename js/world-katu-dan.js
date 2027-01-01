/* =========================================================================
   WORLD — Katu-Jaryk, Russia: the race day on the pass (docs/proge/katu.md, »Dan dirke«). No race was ever run here, so the day is a Russian
   rally stage's: the reanimation ambulance waiting at the start, lemon yellow with a red band (GOST R 50574), two marshals in orange vests, one
   with an extinguisher, before each hairpin and one at each side road's mouth, the sign 3.2 (no vehicles) at both ends of the closed road with
   the traffic police's car beside it (white, a blue band), red and white tape on stakes in front of the hairpins' spectators. All generic: no
   letters, names or marks on anything. Graphics only, into the scenery's chunks and the crowd's (no draw calls of its own), past the barrier
   line: the driving and the physics untouched. Called by js/world-katu.js before its crowds, which keep clear of what stands here.
   One switch: DAN_DIRKE = false and the road is as on any other day.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const { box, clamp, crowdPut, cyl, parkedCar } = World.api;
  let T; World.api.sync.push(() => { ({ T } = World.api); });
  const DAN_DIRKE = true;

  // o: the builder's own { def, scen, CR, excl, crSoft, exclPush, onSide, bannerQ, ban2, sStart, gH, near, riv, slope }
  World.ext.katuDan = function (o) {
    if (!DAN_DIRKE) return null;
    const { def, scen, CR, excl, crSoft, exclPush, onSide, bannerQ, ban2, sStart, gH, near, riv, slope } = o;
    const P11 = World.api.p11 ? World.api.p11(scen, ban2, gH) : Object.assign((k, f) => f, { trak: (f) => f(), kos: (k, f) => f() });   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)
    const st = { amb: 0, police: 0, marshals: 0, signs: 0, tape: 0 };
    const HIO = [0.98, 0.5, 0.08], LEMON = [0.97, 0.88, 0.16], RED = [0.84, 0.13, 0.1], WHITE = [0.95, 0.95, 0.93], BLUE = [0.14, 0.32, 0.8],
      GLASS = [0.16, 0.2, 0.26], TYRE = [0.09, 0.09, 0.1], DARK = [0.2, 0.2, 0.22], STAKE = [0.72, 0.6, 0.42];
    const mine = [];   // own footprints [x, z, r]
    const hardX = (x, z, r) => { for (let k = 0; k < excl.length; k++) { const e = excl[k]; if (crSoft.has(e)) continue; const dx = x - e.x, dz = z - e.z, rr = e.r + r; if (dx * dx + dz * dz < rr * rr) return true; }
      for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gH(x + r, z), b = gH(x - r, z), c = gH(x, z + r), d = gH(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    // free, level ground for a thing of radius r beside the road at s (its centre `ex` beyond the barrier, then farther out, then along the road)
    const spot = (s, side, ex, r) => { for (const dsv of [0, 6, -6, 12, -12, 20, -20]) for (const e of [ex, ex + 2, ex + 4.5]) { const sv = s + dsv; if (sv < 4 || sv > T.len - 4) continue;
        const [x, z, i] = onSide(sv, side, e); if (near(x, z) < e - 0.6 - (e - ex)) continue; if (hardX(x, z, r) || rough(x, z, r) > 0.9 || riv(x, z) > -4 - r || slope(x, z) > 0.45) continue;
        const y = Math.min(gH(x, z), gH(x + r * 0.7, z), gH(x - r * 0.7, z), gH(x, z + r * 0.7), gH(x, z - r * 0.7)) + 0.02;
        mine.push([x, z, r]); exclPush(x, z, r + 0.5); CR.avoid(x, z, r); return { x, y, z, i, rot: T.hd[i] }; }
      return null; };
    const at = (p, rot, d, b) => [p.x + Math.cos(rot) * d - Math.sin(rot) * b, p.z + Math.sin(rot) * d + Math.cos(rot) * b];
    const lightBar = (g, x, y, z, rot, col) => { box(g, x, y, z, 0.26, 0.1, 1.2, rot, [0.86, 0.86, 0.88], null, true); box(g, x, y + 0.1, z, 0.22, 0.07, 0.95, rot, col, null, true); };
    const extinguisher = P11('gasilnik_kul', (g, x, y, z) => { cyl(g, x, y, z, 0.1, 0.52, 6, RED, [0.9, 0.2, 0.16]); cyl(g, x, y + 0.52, z, 0.03, 0.1, 4, DARK); });   // P11
    const boxVan = (p, rot, body, band, beacon) => {   // a box van (the ambulance): its cab, the box behind it, a band along both flanks, the beacons
      const g = scen.get(p.x, p.z), y = p.y;
      for (const d of [-1.7, 1.9]) for (const b of [-1, 1]) { const [x, z] = at(p, rot, d, b * 0.92); cyl(g, x, y, z, 0.38, 0.26, 6, TYRE, TYRE); }
      { const [x, z] = at(p, rot, 2.35, 0); box(g, x, y + 0.42, z, 1.3, 1.6, 2.0, rot, body, null, true); const [wx, wz] = at(p, rot, 2.98, 0); box(g, wx, y + 1.25, wz, 0.05, 0.6, 1.8, rot, GLASS, null, true);
        const [bx, bz] = at(p, rot, 2.4, 0); lightBar(g, bx, y + 2.02, bz, rot, beacon); }
      { const [x, z] = at(p, rot, -0.55, 0); box(g, x, y + 0.42, z, 4.4, 2.3, 2.2, rot, body, null, true); box(g, x, y + 1.05, z, 4.42, 0.3, 2.22, rot, band, null, true); }
      { const [x, z] = at(p, rot, -2.76, 0); box(g, x, y + 1.0, z, 0.04, 1.1, 1.5, rot, [body[0] * 0.85, body[1] * 0.85, body[2] * 0.85], null, true); } };   // (its rear doors)
    const policeCar = (p, rot) => {   // the traffic police: a white saloon, a blue band along both flanks, blue lights on the roof
      const g = scen.get(p.x, p.z); parkedCar(g, p.x, p.y, p.z, rot, WHITE, 0, undefined, true);
      const [x, z] = at(p, rot, 0, 0); box(g, x, p.y + 0.48, z, 4.3, 0.16, 1.83, rot, BLUE, null, true);
      const [bx, bz] = at(p, rot, -0.25, 0); lightBar(g, bx, p.y + 1.32, bz, rot, BLUE); st.police++; };
    const marshal = (x, z, fx, fz, ext) => {   // a marshal in an orange vest facing the road; ext: an extinguisher on the ground beside
      if (hardX(x, z, 0.4) || near(x, z) < 0.8 || slope(x, z) > 0.7) return false;
      if (!crowdPut(CR, x, gH(x, z), z, fx, fz, { col: HIO, staff: true, pose: 0 }, 1)) return false;
      st.marshals++; CR.avoid(x, z, 0.5); mine.push([x, z, 0.5]);
      if (ext) { const ex = x + fz * 0.55, ez = z - fx * 0.55; extinguisher(scen.get(ex, ez), ex, gH(ex, ez) - 0.02, ez); }
      return true; };
    const sign32 = P11('tabla_1', (s, side) => {   // the sign 3.2 on its post beside the road (the board double-sided: read both ways)   // P11
      for (const e of [0.9, 1.6, 2.4]) { const [px, pz, ii] = onSide(s, side, e); if (hardX(px, pz, 0.4)) continue;
        const py = gH(px, pz), g = scen.get(px, pz); box(g, px, py - 0.2, pz, 0.08, 2.4, 0.08, T.hd[ii], [0.6, 0.61, 0.63]);
        bannerQ(px, py + 1.45, pz, T.tx[ii], T.tz[ii], 0.8, 0.8, 7 / 8, 1, 5 / 8, 6 / 8, ban2); exclPush(px, pz, 1.2); CR.avoid(px, pz, 0.8); st.signs++; return; } });   // P11

    // the start: the ambulance on the verge behind the line, ready to go down
    { const p = spot(sStart - 22, 1, 3.4, 3.0); if (p) { boxVan(p, p.rot, LEMON, RED, BLUE); st.amb++; const [mx, mz] = at(p, p.rot, 3.9, -1.2); marshal(mx, mz, -T.nx[p.i], -T.nz[p.i], false); } }
    // both ends of the closed road: the sign 3.2 facing the way in; the traffic police's car beside it
    sign32(Math.max(6, sStart - 45), 1); sign32(T.len - 8, -1);
    { const p0 = spot(Math.max(10, sStart - 50), -1, 2.8, 2.6); if (p0) policeCar(p0, p0.rot); const p1 = spot(T.len - 22, 1, 2.8, 2.6); if (p1) policeCar(p1, p1.rot + Math.PI); }
    // two marshals with an extinguisher before each hairpin, on its inside (where the cars do not go off), the outside if there is no room
    (def.hairpins || []).forEach(([d, , turn]) => { const s0 = sStart + d - 55;
      for (const sd of [-turn, turn]) { let n = 0; for (const e of [2.2, 3.2, 4.5]) { if (n) break; for (const ds of [0, 5, -5, 10, -12, 18, -20, 25, -28]) { const [x, z, i] = onSide(s0 + ds, sd, e), [x2, z2] = onSide(s0 + ds + 1.3, sd, e);
          if (marshal(x, z, -sd * T.nx[i], -sd * T.nz[i], true)) { n++; if (marshal(x2, z2, -sd * T.nx[i], -sd * T.nz[i], false)) n++; break; } } }
        if (n) break; } });
    // a marshal at each side road's mouth, beside its cones, facing the road
    for (const S of T.stubs || []) { const t = clamp(Math.max(S.tb + 4, S.tv[0] + 3, S.tv[1] + 3), 0, S.L - 2), p = T.stubPt(S.k, t, {});
      put: for (const e of [0.9, 1.8, 2.8, 4]) for (const sd of [1, -1]) { const u = sd * (T.stubHw(S, t, sd) + S.lim + e); if (marshal(p.x - p.tz * u, p.z + p.tx * u, -p.tx, -p.tz, false)) break put; } }
    // red and white tape on stakes along the hairpins' spectators (they stand behind it, crowdRun: first 2.4 m)
    (def.hairpins || []).forEach(([d]) => { const sm = sStart + d;
      for (const sd of [-1, 1]) { let prev = null;
        for (let s = sm - 26; s <= sm + 26.01; s += 3) { const [x, z, i] = onSide(s, sd, 1.7), y = gH(x, z);
          if (hardX(x, z, 0.2) || near(x, z) < 1.2 || Math.abs(y - T.hy[i]) > 1.6) { prev = null; continue; }
          const g = scen.get(x, z); box(g, x, y - 0.15, z, 0.05, 1.2, 0.05, T.hd[i], STAKE, null, true);
          if (prev) { const L = Math.hypot(x - prev[0], z - prev[1]), rr = Math.atan2(z - prev[1], x - prev[0]);
            if (L < 4.5) for (let k = 0; k < 4; k++) { const f = (k + 0.5) / 4, cx = prev[0] + (x - prev[0]) * f, cz = prev[1] + (z - prev[1]) * f, cy = prev[2] + (y - prev[2]) * f + 0.88;
              box(g, cx, cy, cz, L / 4 + 0.005, 0.07, 0.015, rr, k % 2 ? WHITE : RED, null, true); if (!k) st.tape++; } }
          prev = [x, z, y]; } } });
    return st;
  };
})();
