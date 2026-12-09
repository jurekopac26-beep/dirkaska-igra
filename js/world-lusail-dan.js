/* =====================================================================================================================================
   WORLD — Lusail, Katar: dan dirke (race day) on js/world-lusail.js (its hook LK.extra wrapped once more: the world's own parts first,
   js/world-lusail.js' roads, paddock building, buildings and palms and js/world-lusail-obcestje.js' walls, fences, karting track and
   bleachers, then this; the crowds and the builder's trees keep clear of all of it). The shared builder's own race-day parts stay as they
   are (the marshal posts, the TV towers, the recovery trucks, the photographers, the grandstands); this adds what a race day at a
   permanent circuit in the desert of Qatar has beside them (docs/proge/lusail-dan-dirke.md: public descriptions only, no pictures):
     A  two marshals in orange overalls at every post, a fire extinguisher, a white sun umbrella and a cool box of drinking water (the
        heat); water-filled barriers, red and white, and cones at the pit lane's entry and exit.
     B  A + the paddock behind the paddock building: pop-up canopies in white and maroon, tyre stacks, small generators, folding chairs,
        light team vans and pick-ups, white electric buggies; a white medical canopy by the pit exit; plain maroon and white feather flags;
        the cars parked in rows behind the main grandstand and the bleachers (large light-coloured cars, as the roads of Qatar have them).
     C  B + misting fans (a fan on a pole over a water tank) and drinking-water coolers behind the grandstands, a standby ambulance and a
        fire truck by the pit exit, more parked cars behind the bleachers before Turn 4.
   No lettering, emblems, names, brands. No new spectators (the marshals, the crews and the medics are staff). Everything is static
   scenery in the builder's chunks (no new material, no new draw call), beyond the barrier line, out of the cars' reach: nothing collides.
   Behind a switch (as asked: the code's choice B, shown on main only after the "ok" on the Decisions page, dd-lusail):
     OK = false here; ?dd=a|b|c in the address shows that option, ?dd=0 none (the shots in docs/slike/lusail-dan-dirke/).
   Own random stream: the builder's is not drawn from.
   ===================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const A = World.api, LK = A.rbLook && A.rbLook.lusail;
  if (!LK || typeof LK.extra !== 'function') return;

  const OK = false, RECOMMENDED = 'b';   // OK: true after the "ok" (dd-lusail); RECOMMENDED: the option shown then
  const OPT = (() => { let q = null; try { q = new URLSearchParams(location.search).get('dd'); } catch (e) { q = null; }
    q = q ? q.toLowerCase() : q; if (q === 'a' || q === 'b' || q === 'c') return q; if (q === '0') return null; return OK ? RECOMMENDED : null; })();
  if (!OPT) return;
  const LV = OPT === 'a' ? 1 : OPT === 'b' ? 2 : 3;

  const { TAU, box, cone, cyl, crAt, crowdPut, nrGround, nrNear, nrSlope, parkedCar, rng } = A;
  const orig = LK.extra;
  LK.extra = function (o) {
    const st = orig(o) || {};
    try { st.dan = luDan(o); } catch (e) { console.error('lusail dan:', e); }
    return st;
  };

  function luDan(o) {
    const { scen, exclPush, excluded, CR } = o, T = A.T, def = T.def, L = T.len, PI = Math.PI, R = rng(7417);
    const PD = def.pit, PSD = PD ? (PD[0] < 0 ? -1 : 1) : 0;
    const sAt = (d) => (((T.startS + d) % L) + L) % L;
    const WHITE = [0.94, 0.94, 0.92], MAROON = [0.54, 0.08, 0.22], RED = [0.82, 0.1, 0.08], ORANGE = [0.96, 0.44, 0.08], HIO = [1, 0.5, 0.08];
    const POLE = [0.6, 0.61, 0.63], DARK = [0.22, 0.23, 0.25], TYRE = [0.16, 0.16, 0.17], SAND = [0.86, 0.8, 0.66], BLUE = [0.2, 0.42, 0.78];
    const TENTS = [WHITE, WHITE, MAROON, [0.94, 0.92, 0.86]];
    const CARS = [[0.95, 0.95, 0.94], [0.93, 0.93, 0.91], [0.78, 0.79, 0.81], [0.86, 0.82, 0.72], [0.9, 0.88, 0.84], [0.66, 0.7, 0.76]];   // light paint only
    const SHIRT = [[0.96, 0.96, 0.95], MAROON, [0.3, 0.46, 0.72], [0.7, 0.72, 0.74]];
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const gy = nrGround, dd = (x, z) => nrNear(x, z).dd, G = (x, z) => scen.get(x, z);
    const n = { people: 0, things: 0, cars: 0 };

    // a point 'ex' beyond the barrier line on 'side' at distance d from the start line along the road; at(): u along the road, v away from it
    const pt = (d, side, ex) => { const q = crAt(sAt(d)), off = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * off, z = q.pz + q.nz * off;
      return { x, z, y: gy(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side }; };
    const at = (p, u, v) => { const x = p.x + p.tx * u + p.ox * v, z = p.z + p.tz * u + p.oz * v; return { x, z, y: gy(x, z), rot: p.rot, tx: p.tx, tz: p.tz, ox: p.ox, oz: p.oz }; };
    const mine = [];
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const free = (p, r, mdd) => dd(p.x, p.z) >= (mdd == null ? 1 : mdd) && !excluded(p.x, p.z) && !taken(p.x, p.z, r) && nrSlope(p.x, p.z) < 0.2;
    const av = [], claim = (p, r, push) => { mine.push([p.x, p.z, r]); if (push) exclPush(p.x, p.z, r); av.push([p.x, p.z, r]); n.things++; return p; };   // (the crowds keep clear of it: CR.avoid at the end, so that the staff can stand under the canopies)
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const done = () => { for (const a of av) CR.avoid(a[0], a[1], a[2]); return n; };
    const man = (x, z, fx, fz, col, pose) => { if (dd(x, z) < 0.5) return; if (crowdPut(CR, x, gy(x, z), z, fx, fz, { col, staff: true, pose: pose || 0 }, 1)) n.people++; };

    /* ---- the pieces ---- */
    const extinguisher = (p) => { const g = G(p.x, p.z); cyl(g, p.x, p.y - 0.02, p.z, 0.09, 0.55, 6, RED, DARK, 0.09); };
    const umbrella = (p, col) => { const g = G(p.x, p.z); box(g, p.x, p.y - 0.05, p.z, 0.05, 2.3, 0.05, 0, POLE, null, true); cone(g, p.x, p.y + 2.05, p.z, 1.4, 0.42, 8, col, lite(col, 1.04), 0); };
    const coolBox = (p) => { const g = G(p.x, p.z); box(g, p.x, p.y - 0.02, p.z, 0.62, 0.42, 0.4, p.rot, BLUE, WHITE, true); };
    const trafficCone = (p) => { const g = G(p.x, p.z); box(g, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.15, 0.68, 6, ORANGE, ORANGE, 0); cyl(g, p.x, p.y + 0.3, p.z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); };
    const water = (p, k) => { const g = G(p.x, p.z), c = k % 2 ? WHITE : RED; box(g, p.x, lowY(p, 1) - 0.03, p.z, 1.96, 0.55, 0.5, p.rot, c, null, true); box(g, p.x, p.y + 0.5, p.z, 1.96, 0.3, 0.3, p.rot, c, lite(c, 1.05), true); };
    const canopy = (p, col, rot, w, l) => {   // a pop-up canopy (w across, l along) in one colour on four legs
      const g = G(p.x, p.z), c = Math.cos(rot), s = Math.sin(rot), y = lowY(p, Math.max(w, l) / 2) - 0.03, hl = l / 2 - 0.05, hw = w / 2 - 0.05;
      for (const [u, v] of [[-hl, -hw], [hl, -hw], [hl, hw], [-hl, hw]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.25 + p.y - y, 0.06, rot, POLE, null, true);
      box(g, p.x, p.y + 2.18, p.z, l + 0.06, 0.28, w + 0.06, rot, col, null, true);
      g.gable ? g.gable(p.x, p.y + 2.46, p.z, l + 0.06, w + 0.06, 0.7, rot, col, lite(col, 1.06)) : cone(g, p.x, p.y + 2.46, p.z, Math.min(w, l) * 0.72, 0.7, 4, col, lite(col, 1.06), rot + PI / 4);
    };
    const chair = (x, z, rot) => { const g = G(x, z), y = gy(x, z), c = Math.cos(rot), s = Math.sin(rot), C = [0.5, 0.52, 0.56];   // a grey folding chair
      box(g, x, y + 0.42, z, 0.46, 0.05, 0.44, rot, C, null, true); box(g, x - c * 0.21, y + 0.44, z - s * 0.21, 0.04, 0.42, 0.44, rot, C, null, true);
      for (const u of [-0.19, 0.19]) box(g, x + u * c, y, z + u * s, 0.03, 0.42, 0.42, rot, POLE, null, true); };
    const tyres = (x, z, h) => { const g = G(x, z); cyl(g, x, gy(x, z) - 0.02, z, 0.33, 0.24 * h, 8, TYRE, [0.3, 0.3, 0.31], 0.33); };
    const generator = (x, z, rot) => { const g = G(x, z); box(g, x, gy(x, z) - 0.02, z, 0.9, 0.62, 0.6, rot, [0.88, 0.88, 0.86], DARK, true); };
    const feather = (p, col) => { const g = G(p.x, p.z), y = p.y - 0.05, P = (u, h) => [p.x + p.tx * u, y + h, p.z + p.tz * u];
      box(g, p.x, y, p.z, 0.045, 4.2, 0.045, p.rot, POLE, null, true);
      for (const nn of [1, -1]) { const m = [p.x + p.ox * nn, y + 2.5, p.z + p.oz * nn], cc = nn > 0 ? col : lite(col, 0.86);
        g.quadO(P(0.03, 0.95), P(0.5, 1.05), P(0.74, 3.2), P(0.03, 3.2), cc, m); g.quadO(P(0.03, 3.2), P(0.74, 3.2), P(0.5, 3.95), P(0.03, 4.18), cc, m); } };
    const buggy = (x, z, rot) => {   // a white electric buggy: the body, the seat's back, the roof on four posts (the wheels as boxes: cheap)
      const g = G(x, z), y = gy(x, z), c = Math.cos(rot), s = Math.sin(rot), P = (u, v) => [x + c * u - s * v, z + s * u + c * v];
      for (const [u, v] of [[-0.8, -0.55], [0.8, -0.55], [-0.8, 0.55], [0.8, 0.55]]) { const [a, b] = P(u, v); box(g, a, y, b, 0.42, 0.42, 0.16, rot, DARK, null, true); }
      box(g, x, y + 0.25, z, 2.3, 0.45, 1.15, rot, WHITE, lite(WHITE, 1.02), true); { const [a, b] = P(-0.35, 0); box(g, a, y + 0.7, b, 0.12, 0.55, 1.05, rot, [0.4, 0.42, 0.45], null, true); }
      for (const [u, v] of [[-0.95, -0.5], [0.55, -0.5], [-0.95, 0.5], [0.55, 0.5]]) { const [a, b] = P(u, v); box(g, a, y + 0.7, b, 0.04, 1.1, 0.04, rot, POLE, null, true); }
      { const [a, b] = P(-0.2, 0); box(g, a, y + 1.8, b, 1.7, 0.07, 1.2, rot, WHITE, null, true); } };
    const mister = (p) => {   // a misting fan: a tank on the ground, a pole, the fan's round head turned to the crowd's way
      const g = G(p.x, p.z), y = lowY(p, 0.5) - 0.02; cyl(g, p.x, y, p.z, 0.32, 0.7, 8, WHITE, lite(WHITE, 1.02), 0.32); box(g, p.x, y + 0.7, p.z, 0.07, 1.6, 0.07, p.rot, POLE, null, true);
      const hx = p.x - p.ox * 0.25, hz = p.z - p.oz * 0.25; box(g, hx, y + 2.05, hz, 0.86, 0.86, 0.28, Math.atan2(p.oz, p.ox) + PI / 2, [0.72, 0.74, 0.77], DARK, true); };
    const cooler = (p) => { const g = G(p.x, p.z), y = lowY(p, 0.4) - 0.02;   // a drinking-water cooler on its stand
      box(g, p.x, y, p.z, 0.4, 0.95, 0.4, p.rot, WHITE, null, true); cyl(g, p.x, y + 0.95, p.z, 0.15, 0.45, 8, [0.52, 0.72, 0.9], [0.6, 0.78, 0.94], 0.15); };
    const car = (p, rot, col, kind) => { parkedCar(G(p.x, p.z), p.x, lowY(p, 1.2) + 0.02, p.z, rot, col, kind); n.cars++; };
    const ambulance = (p, rot) => { const y = lowY(p, 1.4) + 0.02, g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, [0.95, 0.95, 0.94], 4);
      box(g, p.x, y + 0.78, p.z, 4.5, 0.16, 1.93, rot, RED, null, true); box(g, p.x, y + 1.84, p.z, 0.22, 0.13, 1.2, rot, [0.9, 0.9, 0.92], [0.85, 0.15, 0.12], true); };
    const fireTruck = (p, rot) => { const g = G(p.x, p.z), y = lowY(p, 3) + 0.02, c = Math.cos(rot), s = Math.sin(rot), A2 = (u) => [p.x + c * u, p.z + s * u];
      for (const u of [-2.4, -1.2, 2.3]) { const [x, z] = A2(u); box(g, x, y, z, 0.95, 0.95, 2.36, rot, DARK, null, true); }
      { const [x, z] = A2(-0.7); box(g, x, y + 0.6, z, 5.0, 2.3, 2.4, rot, RED, lite(RED, 1.1), true); box(g, x, y + 1.2, z, 5.03, 0.14, 2.43, rot, WHITE, null, true); box(g, x, y + 2.9, z, 4.6, 0.12, 0.5, rot, POLE, null, true); }
      { const [x, z] = A2(2.75); box(g, x, y + 0.6, z, 1.9, 2.1, 2.4, rot, RED, WHITE, true); box(g, x + c * 0.4, y + 1.7, z + s * 0.4, 1.15, 0.7, 2.42, rot, [0.3, 0.36, 0.42], null, true); box(g, x, y + 2.7, z, 0.25, 0.14, 1.4, rot, WHITE, RED, true); } };

    /* ---- A: at every marshal post (every 360 m, the side with more room, as the builder's posts), the pit lane's entry and exit ---- */
    const roomSide = (s) => { let l = 0, r = 0; for (let k = -30; k <= 30; k += 6) { const i = T.idx(s + k); l += T.bl[i]; r += T.br[i]; } return r > l ? 1 : -1; };
    for (let d = 200, k = 0; d < L - 480; d += 360, k++) {
      const s = sAt(d), side = k % 2 ? roomSide(s) : -roomSide(s);
      if (side === PSD && PD && T.pitAt(s)) continue;
      const h = pt(d, side, 2.4);
      for (const [u, v] of [[4.2, -0.4], [5.1, 0.9]]) { const m = at(h, u, v); if (!taken(m.x, m.z, 0.4)) { man(m.x, m.z, -h.ox + h.tx * 0.3, -h.oz + h.tz * 0.3, HIO, 0); mine.push([m.x, m.z, 0.4]); } }
      { const e = at(h, 3.0, -1.0); if (dd(e.x, e.z) > 0.4) extinguisher(e); }
      { const u = at(h, -4.6, 1.2); if (dd(u.x, u.z) > 0.8 && !taken(u.x, u.z, 1.3)) { umbrella(u, WHITE); claim(u, 1.3); man(u.x + u.tx * 0.4, u.z + u.tz * 0.4, -u.ox, -u.oz, HIO, 0); const b = at(u, 0.6, 0.5); coolBox(b); } }
    }
    if (PD) for (const [d0, d1] of [[PD[1] - 24, PD[1] + 4], [PD[2] - 4, PD[2] + 24]]) {   // the pit lane's entry and exit: water barriers, cones beside them
      let k = 0; for (let d = d0; d <= d1; d += 2.05) { const p = pt(d, PSD, 1.0); if (dd(p.x, p.z) < 0.6 || excluded(p.x, p.z)) continue; water(p, k++); mine.push([p.x, p.z, 1]); }
      for (let d = d0; d <= d1; d += 5) { const p = pt(d, PSD, 2.4); if (dd(p.x, p.z) > 1.5 && !excluded(p.x, p.z)) trafficCone(p); }
    }
    if (LV < 2) return done();

    /* ---- B: the paddock behind the paddock building, the medical canopy, the feather flags, the cars behind the grandstands ---- */
    const pb = LK.pitBox || [-290, 100, 1], ps = pb[2];
    let nC = 0;
    for (let d = pb[0] + 10; d < pb[1] - 4 && nC < 10; d += 16) for (const ex of [62, 70, 78, 56, 86]) {
      const p = pt(d + (R() - 0.5) * 4, ps, ex); if (!free(p, 3.8, 20)) continue;
      const big = R() < 0.35, w = 3, l = big ? 6 : 3, rot = p.rot, col = pick(TENTS); canopy(p, col, rot, w, l); claim(p, big ? 3.8 : 2.6, true); nC++;
      for (let j = 0; j < 2; j++) { const a = R() * TAU, r = 0.5 + R() * 0.7; chair(p.x + Math.cos(a) * r, p.z + Math.sin(a) * r, R() * TAU); }
      { const t = at(p, -l / 2 - 0.9, 1.0); for (let j = 0; j < 3; j++) tyres(t.x + p.tx * j * 0.72, t.z + p.tz * j * 0.72, 3 + (j % 2)); }
      if (R() < 0.5) { const q = at(p, l / 2 + 0.9, -1.2); generator(q.x, q.z, p.rot); }
      { const q = at(p, (R() - 0.5) * 1.6, (R() - 0.5) * 1.2); man(q.x, q.z, -p.ox, -p.oz, pick(SHIRT), R() < 0.4 ? 6 : 0); }
      const v = at(p, 0, 6.2); if (free(v, 2.7, 20)) { car(v, p.rot, pick(CARS), R() < 0.5 ? 4 : 5); claim(v, 2.8, true); }
      if (R() < 0.5) { const b = at(p, l / 2 + 3.2, 4.0); if (free(b, 1.5, 20)) { buggy(b.x, b.z, p.rot + PI); claim(b, 1.5, true); } }
      break;
    }
    for (let d = pb[0] - 10, k = 0; d < pb[1]; d += 45, k++) { const p = pt(d, ps, 50); if (free(p, 0.6, 20)) { feather(p, k % 2 ? WHITE : MAROON); claim(p, 0.6); } }
    { // the medical canopy: white, beyond the pit building's end towards the pit exit, two medics in white; in C the ambulance and the fire truck
      for (let d = pb[1] + 30; d < PD[2] + 40; d += 4) { const p = pt(d, ps, 26); if (!free(p, 3.4, 15)) continue; canopy(p, WHITE, p.rot, 3, 6); claim(p, 3.4, true);
        for (const u of [-1.2, 1.2]) { const q = at(p, u, 0.6); man(q.x, q.z, -p.ox, -p.oz, [0.95, 0.95, 0.95], 0); }
        if (LV >= 3) { const a = at(p, 0, 6.5); if (free(a, 2.7, 12)) { ambulance(a, p.rot); claim(a, 2.8, true); } const f = at(p, 11, 7); if (free(f, 3.8, 12)) { fireTruck(f, p.rot); claim(f, 3.9, true); man(f.x - f.ox * 2.6, f.z - f.oz * 2.6, -f.ox, -f.oz, [0.86, 0.76, 0.2], 0); } }
        break; }
    }
    // the cars behind the grandstands: rows nose to the stand, across the road's direction
    let nP = 0; const capP = LV >= 3 ? 46 : 30;   // (the vertex budget: tests/golden/perf.json; a parked car ~330 vertices)
    const park = (d0, d1, side, ex0, rows) => {
      for (let r = 0; r < rows; r++) for (let d = d0; d < d1; d += 2.8) { if (nP >= capP) return; const p = pt(d, side, ex0 + r * 6); if (!free(p, 1.3, 16) || R() < 0.3) continue;
        const rot = Math.atan2(p.oz, p.ox) + (r % 2 ? PI : 0) + (R() - 0.5) * 0.06, k = R() < 0.7 ? 3 : R() < 0.5 ? 5 : 0; car(p, rot, pick(CARS), k); claim(p, 1.3); nP++; } };
    const SD = def.stands || [], stand = (name) => SD.find((q) => q[q.length - 1] === name);
    for (const [name, rows] of [['LUSAIL', 1], ['DOHA', LV >= 3 ? 2 : 1]]) { const q = stand(name); if (q) park(q[0] + 6, q[1] - 6, q[2], 34, rows); }
    if (LV < 3) return done();

    /* ---- C: the misting fans and the water coolers behind the grandstands, more cars ---- */
    for (const q of SD) { let c = 0; for (let d = q[0] + 8; d < q[1] - 4 && c < 4; d += 22) { const p = pt(d + R() * 4, q[2], 24 + R() * 3); if (!free(p, 1.0, 12)) continue; mister(p); claim(p, 1.0); c++;
      const w = at(p, 2.2, 0.4); if (free(w, 0.5, 12)) { cooler(w); claim(w, 0.5); } } }
    { const q = stand('AL DAAYEN'); if (q) park(q[0] - 10, q[1] + 10, q[2], 30, 2); }
    return done();
  }
})();
