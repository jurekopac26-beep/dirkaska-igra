/* =====================================================================================================================================
   WORLD — Batangas, Filipini: dan dirke (race day) on js/world-batangas.js (its hook LK.extra wrapped once more: the world's own parts
   first, js/world-batangas-obcestje.js' houses and orchard and js/world-batangas.js' roads and buildings, then this; the crowds and the
   woods keep clear of all of it). The builder's own race-day parts stay as they are (the marshal posts, the TV towers, the recovery
   trucks, the stalls, the toilets, the photographers, the grandstands); this adds what a club race day at a permanent circuit in the
   Philippines has beside them (docs/proge/batangas-dan-dirke.md: public descriptions only, no pictures of this circuit's race days):
     A  marshals in orange overalls at every post (two each), a fire extinguisher, a sun umbrella; cones and water-filled barriers,
        orange and white, at the pit lane's entry and exit.
     B  A + the paddock behind the pit building: one-colour pop-up canopies, white plastic chairs, tyre stacks, small generators, light
        team vans and pick-ups; a white medical canopy by the pits; the motorcycles and tricycles parked behind the grandstands
        (Rosario, Lipa); plain feather flags (no lettering) at the paddock.
     C  B + more motorcycles and tricycles, vendors' carts under umbrellas behind the grandstands, a standby ambulance and a fire truck
        by the pit exit, blue water drums at the marshal posts.
   No lettering, emblems, names, brands. No new spectators (the vendors and the crews are staff). Everything is static scenery in the
   builder's chunks (no new material, no new draw call), beyond the barrier line, out of the cars' reach: nothing here collides.
   Behind a switch (as asked: the code's choice B, shown on main only after the "ok" on the Decisions page, dd-batangas):
     ON = false here; ?dan=A|B|C in the address shows that option (the shots in docs/slike/batangas-dan-dirke/).
   Own random stream: the builder's is not drawn from.
   ===================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const A = World.api, LK = A.rbLook && A.rbLook.batangas;
  if (!LK || typeof LK.extra !== 'function') return;

  const ON = false, CHOICE = 'B';   // ON: true after the "ok" (dd-batangas); CHOICE: the option shown then
  const OPT = (() => { let q = null; try { q = new URLSearchParams(location.search).get('dan'); } catch (e) { q = null; }
    if (q && /^[abc]$/i.test(q)) return q.toUpperCase(); if (q === '0') return null; return ON ? CHOICE : null; })();
  if (!OPT) return;
  const LV = OPT === 'A' ? 1 : OPT === 'B' ? 2 : 3;

  const { TAU, box, cone, cyl, crAt, crowdPut, nrGround, nrNear, nrSlope, parkedCar, rng } = A;
  const orig = LK.extra;
  LK.extra = function (o) {
    const st = orig(o) || {};
    try { st.dan = dan(o); } catch (e) { console.error('batangas dan:', e); }
    return st;
  };

  function dan(o) {
    const { scen, exclPush, excluded, CR } = o, T = A.T, def = T.def, L = T.len, PI = Math.PI, R = rng(5113);
    const PD = def.pit, PSD = PD ? (PD[0] < 0 ? -1 : 1) : 0;
    const sAt = (d) => (((T.startS + d) % L) + L) % L;
    const WHITE = [0.93, 0.93, 0.9], ORANGE = [0.96, 0.44, 0.08], POLE = [0.52, 0.53, 0.55], DARK = [0.2, 0.21, 0.23], TYRE = [0.16, 0.16, 0.17];
    const RED = [0.82, 0.1, 0.08], HIO = [1, 0.5, 0.08], DRUM = [0.16, 0.4, 0.78], CHAIR = [0.95, 0.95, 0.93];
    const TENTS = [[0.92, 0.92, 0.9], [0.18, 0.4, 0.76], [0.8, 0.18, 0.14], [0.95, 0.76, 0.16], [0.2, 0.56, 0.36]];
    const CARS = [[0.93, 0.93, 0.91], [0.76, 0.78, 0.8], [0.84, 0.82, 0.74], [0.64, 0.74, 0.86], [0.88, 0.86, 0.82]];   // light paint only
    const MOTO = [[0.8, 0.16, 0.14], [0.2, 0.36, 0.72], [0.86, 0.86, 0.84], [0.62, 0.64, 0.66], [0.92, 0.7, 0.14], [0.24, 0.5, 0.34]];
    const TRIKE = [[0.2, 0.42, 0.74], [0.78, 0.2, 0.18], [0.92, 0.78, 0.2], [0.3, 0.6, 0.42], [0.9, 0.9, 0.88]];
    const UMB = [[0.9, 0.2, 0.16], [0.16, 0.4, 0.78], [0.95, 0.78, 0.16], [0.94, 0.94, 0.92], [0.24, 0.6, 0.36]];
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const gy = nrGround, dd = (x, z) => nrNear(x, z).dd, G = (x, z) => scen.get(x, z);
    const n = { people: 0, things: 0 };

    // a point 'ex' beyond the barrier line on 'side' at distance d from the start line along the road
    const pt = (d, side, ex) => { const q = crAt(sAt(d)), off = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * off, z = q.pz + q.nz * off;
      return { x, z, y: gy(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side }; };
    const at = (p, u, v) => { const x = p.x + p.tx * u + p.ox * v, z = p.z + p.tz * u + p.oz * v; return { x, z, y: gy(x, z), rot: p.rot, tx: p.tx, tz: p.tz, ox: p.ox, oz: p.oz }; };
    const mine = [];
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), e = gy(x, z - r); return Math.max(a, b, c, e) - Math.min(a, b, c, e); };
    const free = (p, r, mdd) => dd(p.x, p.z) >= (mdd == null ? 1 : mdd) && !excluded(p.x, p.z) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) < 0.6 && nrSlope(p.x, p.z) < 0.3;
    const claim = (p, r, push) => { mine.push([p.x, p.z, r]); if (push) exclPush(p.x, p.z, r); CR.avoid(p.x, p.z, r); n.things++; return p; };
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const man = (x, z, fx, fz, col, pose) => { if (dd(x, z) < 0.5) return; if (crowdPut(CR, x, gy(x, z), z, fx, fz, { col, staff: true, pose: pose || 0 }, 1)) n.people++; };

    /* ---- the pieces ---- */
    const extinguisher = (p) => { const g = G(p.x, p.z); cyl(g, p.x, p.y - 0.02, p.z, 0.09, 0.55, 6, RED, DARK, 0.09); };
    const umbrella = (p, col) => { const g = G(p.x, p.z); box(g, p.x, p.y - 0.05, p.z, 0.05, 2.2, 0.05, 0, POLE, null, true); cone(g, p.x, p.y + 1.95, p.z, 1.3, 0.42, 8, col, lite(col, 1.12), 0); };
    const drum = (p) => { const g = G(p.x, p.z); cyl(g, p.x, p.y - 0.03, p.z, 0.29, 0.9, 7, DRUM, lite(DRUM, 1.1), 0.29); };
    const trafficCone = (p) => { const g = G(p.x, p.z); box(g, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.15, 0.68, 6, ORANGE, ORANGE, 0); cyl(g, p.x, p.y + 0.3, p.z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); };
    const water = (p, k) => { const g = G(p.x, p.z), c = k % 2 ? WHITE : ORANGE; box(g, p.x, lowY(p, 1) - 0.03, p.z, 1.96, 0.55, 0.5, p.rot, c, null, true); box(g, p.x, p.y + 0.5, p.z, 1.96, 0.3, 0.3, p.rot, c, lite(c, 1.05), true); };
    const canopy = (p, col, rot) => {   // a 3 m x 3 m pop-up canopy in one colour on four legs
      const g = G(p.x, p.z), c = Math.cos(rot), s = Math.sin(rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.3, 3.06, rot, col, null, true); cone(g, p.x, p.y + 2.38, p.z, 2.16, 0.8, 4, col, lite(col, 1.1), rot + PI / 4);
    };
    const chair = (x, z, rot) => { const g = G(x, z), y = gy(x, z), c = Math.cos(rot), s = Math.sin(rot);   // a white plastic chair
      box(g, x, y + 0.4, z, 0.44, 0.05, 0.44, rot, CHAIR, null, true); box(g, x - c * 0.2, y + 0.42, z - s * 0.2, 0.05, 0.45, 0.44, rot, CHAIR, null, true);
      for (const u of [-0.18, 0.18]) box(g, x + u * c, y, z + u * s, 0.04, 0.4, 0.4, rot, CHAIR, null, true); };   // (the legs as two side frames)
    const tyres = (x, z, h) => { const g = G(x, z); cyl(g, x, gy(x, z) - 0.02, z, 0.33, 0.24 * h, 8, TYRE, [0.3, 0.3, 0.31], 0.33); };
    const generator = (x, z, rot) => { const g = G(x, z); box(g, x, gy(x, z) - 0.02, z, 0.7, 0.5, 0.5, rot, [0.86, 0.66, 0.12], DARK, true); };
    const feather = (p, col) => { const g = G(p.x, p.z), y = p.y - 0.05, P = (u, h) => [p.x + p.tx * u, y + h, p.z + p.tz * u];
      box(g, p.x, y, p.z, 0.045, 4.2, 0.045, p.rot, POLE, null, true);
      for (const nn of [1, -1]) { const m = [p.x + p.ox * nn, y + 2.5, p.z + p.oz * nn], cc = nn > 0 ? col : lite(col, 0.86);
        g.quadO(P(0.03, 0.95), P(0.5, 1.05), P(0.74, 3.2), P(0.03, 3.2), cc, m); g.quadO(P(0.03, 3.2), P(0.74, 3.2), P(0.5, 3.95), P(0.03, 4.18), cc, m); } };
    const moto = (x, z, rot, col) => { const g = G(x, z), y = gy(x, z), c = Math.cos(rot), s = Math.sin(rot);   // a small motorcycle on its stand
      for (const u of [-0.62, 0.62]) box(g, x + c * u, y, z + s * u, 0.56, 0.56, 0.08, rot, DARK, null, true);   // (the wheels as boxes: cheap)
      box(g, x, y + 0.3, z, 1.25, 0.3, 0.26, rot, col, lite(col, 1.1), true); box(g, x - c * 0.22, y + 0.6, z - s * 0.22, 0.6, 0.12, 0.28, rot, DARK, null, true);
      box(g, x + c * 0.58, y + 0.55, z + s * 0.58, 0.08, 0.5, 0.6, rot, POLE, null, true); };
    const trike = (x, z, rot, col) => {   // a tricycle: the motorcycle with its roofed sidecar on the right
      const c = Math.cos(rot), s = Math.sin(rot), g = G(x, z), y = gy(x, z); moto(x, z, rot, DARK);
      const sx = x - s * 0.95, sz = z + c * 0.95; box(g, sx + c * 0.2, y, sz + s * 0.2, 0.56, 0.56, 0.08, rot, DARK, null, true);
      box(g, sx, y + 0.3, sz, 1.7, 0.85, 1.05, rot, col, lite(col, 1.1), true); box(g, (x + sx) / 2, y + 1.6, (z + sz) / 2, 2.0, 0.08, 1.9, rot, lite(col, 1.15), null, true);
      for (const [u, v] of [[-0.85, -0.85], [0.85, -0.85], [-0.85, 0.85], [0.85, 0.85]]) box(g, (x + sx) / 2 + c * u - s * v, y + 0.6, (z + sz) / 2 + s * u + c * v, 0.05, 1.0, 0.05, rot, POLE, null, true); };
    const cart = (p, col) => { const g = G(p.x, p.z), y = lowY(p, 1) - 0.02;   // a vendor's cart under an umbrella
      box(g, p.x, y + 0.3, p.z, 1.5, 0.65, 0.8, p.rot, [0.82, 0.8, 0.74], [0.9, 0.9, 0.88], true); for (const u of [-0.5, 0.5]) cyl(g, p.x + p.tx * u, y, p.z + p.tz * u, 0.05, 0.6, 6, DARK, DARK, 0.3);
      umbrella(at(p, 0.9, 0.3), col); };
    const van = (p, rot, col, kind) => parkedCar(G(p.x, p.z), p.x, lowY(p, 1.2) + 0.02, p.z, rot, col, kind);
    const ambulance = (p, rot) => { const y = lowY(p, 1.4) + 0.02, g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, [0.94, 0.94, 0.93], 4);
      box(g, p.x, y + 0.78, p.z, 4.5, 0.16, 1.93, rot, RED, null, true); box(g, p.x, y + 1.84, p.z, 0.22, 0.13, 1.2, rot, [0.9, 0.9, 0.92], [0.85, 0.15, 0.12], true); };
    const fireTruck = (p, rot) => { const g = G(p.x, p.z), y = lowY(p, 3) + 0.02, c = Math.cos(rot), s = Math.sin(rot), A2 = (u) => [p.x + c * u, p.z + s * u];
      for (const u of [-2.4, -1.2, 2.3]) { const [x, z] = A2(u); box(g, x, y, z, 0.95, 0.95, 2.36, rot, DARK, null, true); }
      { const [x, z] = A2(-0.7); box(g, x, y + 0.6, z, 5.0, 2.3, 2.4, rot, RED, lite(RED, 1.1), true); box(g, x, y + 1.2, z, 5.03, 0.14, 2.43, rot, WHITE, null, true); box(g, x, y + 2.9, z, 4.6, 0.12, 0.5, rot, POLE, null, true); }
      { const [x, z] = A2(2.75); box(g, x, y + 0.6, z, 1.9, 2.1, 2.4, rot, RED, WHITE, true); box(g, x + c * 0.4, y + 1.7, z + s * 0.4, 1.15, 0.7, 2.42, rot, [0.24, 0.3, 0.36], null, true); box(g, x, y + 2.7, z, 0.25, 0.14, 1.4, rot, WHITE, RED, true); } };

    /* ---- A: the marshal posts (js/world-rbring.js' formula), the pit lane's entry and exit ---- */
    const roomSide = (s) => { let l = 0, r = 0; for (let k = -30; k <= 30; k += 6) { const i = T.idx(s + k); l += T.bl[i]; r += T.br[i]; } return r > l ? 1 : -1; };
    for (let d = 200, k = 0; d < L - 480; d += 360, k++) {
      const s = sAt(d), side = k % 2 ? roomSide(s) : -roomSide(s);
      if (side === PSD && PD && T.pitAt(s)) continue;
      const h = pt(d, side, 2.4);
      for (const [u, v] of [[4.2, -0.4], [5.1, 0.9]]) { const m = at(h, u, v); if (!taken(m.x, m.z, 0.4)) { man(m.x, m.z, -h.ox + h.tx * 0.3, -h.oz + h.tz * 0.3, HIO, 0); mine.push([m.x, m.z, 0.4]); } }
      { const e = at(h, 3.0, -1.0); if (dd(e.x, e.z) > 0.4) extinguisher(e); }
      { const u = at(h, -4.6, 1.2); if (dd(u.x, u.z) > 0.8 && !taken(u.x, u.z, 1.2)) { umbrella(u, ORANGE); claim(u, 1.2); man(u.x + u.tx * 0.4, u.z + u.tz * 0.4, -u.ox, -u.oz, HIO, 0); } }
      if (LV >= 3) for (const [u, v] of [[-3.0, 2.6], [-3.6, 2.9]]) { const q = at(h, u, v); if (dd(q.x, q.z) > 0.8) drum(q); }
    }
    if (PD) for (const [d0, d1] of [[PD[1] - 24, PD[1] + 4], [PD[2] - 4, PD[2] + 24]]) {   // the pit lane's entry and exit: water barriers, cones beside them
      let k = 0; for (let d = d0; d <= d1; d += 2.05) { const p = pt(d, PSD, 1.0); if (dd(p.x, p.z) < 0.6 || excluded(p.x, p.z)) continue; water(p, k++); mine.push([p.x, p.z, 1]); }
      for (let d = d0; d <= d1; d += 5) { const p = pt(d, PSD, 2.4); if (dd(p.x, p.z) > 1.5 && !excluded(p.x, p.z)) trafficCone(p); }
    }
    if (LV < 2) return n;

    /* ---- B: the paddock behind the pit building, the medical canopy, the parked motorcycles and tricycles ---- */
    const pb = LK.pitBox || [-175, 30, 1], ps = pb[2];
    let nC = 0;
    for (let d = pb[0] + 8; d < pb[1] - 4 && nC < 12; d += 14) for (const ex of [40, 46, 52, 34, 58]) {
      const p = pt(d + (R() - 0.5) * 4, ps, ex); if (!free(p, 3.2, 20)) continue;
      const rot = p.rot + (R() < 0.5 ? 0 : PI / 2), col = pick(TENTS); canopy(p, col, rot); claim(p, 3.4, true); nC++;
      for (let j = 0; j < 2; j++) { const a = R() * TAU, x = p.x + Math.cos(a) * (0.7 + R() * 0.7), z = p.z + Math.sin(a) * (0.7 + R() * 0.7); chair(x, z, R() * TAU); }
      { const t = at(p, -2.4, 1.2); for (let j = 0; j < 2; j++) tyres(t.x + p.tx * j * 0.7, t.z + p.tz * j * 0.7, 3 + (j % 2)); }
      if (R() < 0.5) { const q = at(p, 2.3, -1.6); generator(q.x, q.z, p.rot); }
      { const q = at(p, (R() - 0.5) * 1.6, (R() - 0.5) * 1.6); man(q.x, q.z, -p.ox, -p.oz, pick(TENTS.slice(1)), R() < 0.4 ? 6 : 0); }
      const v = at(p, 0, 6.2); if (free(v, 2.6, 20)) { van(v, p.rot, pick(CARS), R() < 0.5 ? 4 : 5); claim(v, 2.7, true); }
      break;
    }
    for (let d = pb[0] - 10; d < pb[1] && LV >= 2; d += 50) { const p = pt(d, ps, 30); if (free(p, 0.6, 20)) { feather(p, pick(TENTS.slice(1))); claim(p, 0.6); } }
    { // the medical canopy: white, by the pit building's end towards the exit
      for (let d = pb[1] + 6; d < pb[1] + 60; d += 4) { const p = pt(d, ps, 24); if (!free(p, 3.4, 15)) continue; canopy(p, [0.95, 0.95, 0.94], p.rot); claim(p, 3.4, true);
        for (const u of [-0.8, 0.8]) { const q = at(p, u, 0.6); man(q.x, q.z, -p.ox, -p.oz, [0.95, 0.95, 0.95], 0); }
        if (LV >= 3) { const a = at(p, 0, 6.5); if (free(a, 2.6, 12)) { ambulance(a, p.rot); claim(a, 2.7, true); } const f = at(p, 11, 7); if (free(f, 3.6, 12)) { fireTruck(f, p.rot); claim(f, 3.8, true); man(f.x - f.ox * 2.6, f.z - f.oz * 2.6, -f.ox, -f.oz, [0.85, 0.75, 0.2], 0); } }
        break; }
    }
    // the motorcycles and tricycles behind the grandstands: rows of them across the road's direction, by Rosario and Lipa
    let nP = 0; const capP = LV >= 3 ? 65 : 45;   // (the vertex budget: tests/golden/perf.json)
    const park = (d0, d1, side, rows) => { let m = 0;
      for (let d = d0; d < d1; d += 1.5) for (let r = 0; r < rows; r++) { if (nP >= capP) return m; const p = pt(d, side, 22 + r * 3.2); if (!free(p, 0.7, 16) || R() < 0.25) continue; nP++;
        const rot = Math.atan2(p.oz, p.ox) + (R() - 0.5) * 0.25; if (R() < 0.22) { if (free(at(p, 0, 0), 1.4, 16)) { trike(p.x, p.z, rot, pick(TRIKE)); claim(p, 1.3); d += 1.5; } } else { moto(p.x, p.z, rot, pick(MOTO)); claim(p, 0.6); } m++; }
      return m; };
    const SD = def.stands || [];
    const stand = (name) => SD.find((q) => q[q.length - 1] === name);
    for (const [name, rows] of [['ROSARIO', 2], ['LIPA', LV >= 3 ? 2 : 1]]) { const q = stand(name); if (q) park(q[0] - 10, q[1] + 10, q[2], rows); }
    if (LV < 3) return n;

    /* ---- C: the vendors' carts behind the grandstands, more parking ---- */
    for (const q of SD) { let c = 0; for (let d = q[0]; d < q[1] && c < 2; d += 9) { const p = pt(d + R() * 3, q[2], 16 + R() * 4); if (!free(p, 1.6, 12)) continue; cart(p, pick(UMB)); claim(p, 1.6); c++;
      const v = at(p, 0, 1.1); man(v.x, v.z, -p.ox, -p.oz, pick(UMB), 0); } }
    { const q = stand('IBAAN'); if (q) park(q[0] - 10, q[1] + 10, q[2], 1); }
    { const q = stand('PADRE GARCIA'); if (q) park(q[0] - 10, q[1] + 10, q[2], 1); }
    return n;
  }
})();
