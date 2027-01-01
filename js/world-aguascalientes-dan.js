/* Aguascalientes, the race day round the oval (World.ext.aguascalientesDan, called by agBuild in js/world-aguascalientes.js after its stands,
   towers, tunnel and halls; this track only). As on a race day at a Mexican oval: the teams' haulers in the infield paddock behind the pit
   fence, their backs to the pits, an awning and a canopy beside each, a crew member or two; the rescue vehicles parked in the infield (a white
   ambulance with a red band, a red fire engine, an orange civil-protection pick-up, each with its light bar) by the pit exit and at the
   far end; the infield road course shut where it meets the oval (a row of water-filled barriers, cones); on the outside between the
   open stand and the main grandstand and past its end the food canopies, portable toilets and steel crowd fences; marshals in hi-vis
   behind the inner wall at the four corners; after two corners, behind the outer wall, a flatbed recovery truck and the medical car (28. 12.:
   the shared builder's plain boxes are left out here, LK.recov). No lettering, no emblems, no names. Everything is static scenery in the builder's chunks
   (no new material, no new draw call) and stands at or beyond the barrier line, off the pads and the landmarks (excluded): out of the
   cars' reach, nothing here collides. The people go into the builder's instanced crowd as staff. Own random stream.
   AG_DAN: 1 all of it (the default: option 1, chosen on the decision page 14. 12.), 2 only the rescue vehicles, the closures and the marshals (B, 9. 12.), 0 none. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { box, parkedCar, cone, cyl, crowdPut, nrNear, rng } = API;
  const AG_DAN = 1;

  World.ext.aguascalientesDan = function (K) {
    if (!AG_DAN) return;
    const { T, def, atSf, sAt, nrGround: gy, scen, exclPush, excluded, CR, crowdPts } = K, R = rng(1859), PI = Math.PI;
    const WHITE = [0.93, 0.93, 0.9], ORANGE = [0.96, 0.44, 0.08], STEEL = [0.66, 0.68, 0.7], POLE = [0.5, 0.5, 0.52], DARK = [0.2, 0.21, 0.23];
    const GLASS = [0.26, 0.32, 0.38], RED = [0.84, 0.12, 0.1], HIY = [0.95, 0.85, 0.1], HIO = [1, 0.5, 0.08], LBLUE = [0.3, 0.45, 0.9];
    const HAUL = [[0.93, 0.93, 0.9], [0.74, 0.76, 0.78], [0.62, 0.74, 0.86], [0.86, 0.82, 0.7], [0.8, 0.84, 0.82], [0.9, 0.88, 0.84], [0.7, 0.78, 0.9]];   // haulers: light paint only
    const TENT = [[0.9, 0.9, 0.88], [0.2, 0.42, 0.72], [0.78, 0.2, 0.16], [0.2, 0.55, 0.36], [0.92, 0.74, 0.2], [0.04, 0.42, 0.28]];                 // canopies: one colour each
    const CREW = [[0.9, 0.9, 0.9], [0.2, 0.4, 0.75], [0.8, 0.22, 0.18], [0.25, 0.55, 0.4], [0.92, 0.72, 0.2]];
    const WCOL = [[0.24, 0.5, 0.7], [0.3, 0.58, 0.5], [0.56, 0.6, 0.64]];
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const G = (x, z) => scen.get(x, z), L = T.len, PSD = -1;   // (the pits and the infield on the left: def.pit[0] < 0)
    const P11 = API.p11(scen, gy);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)

    // a place at d metres after the start line, o metres from the centre line (+ right, the outside here): position, ground, the frame there
    const at = (d, o) => { const s = sAt(d), [x, z, , i] = atSf(s, o); return { x, z, y: gy(x, z), i, s, tx: T.tx[i], tz: T.tz[i], nx: T.nx[i], nz: T.nz[i], rot: Math.atan2(T.tz[i], T.tx[i]) }; };
    const bar = (d, side) => { const i = T.idx(sAt(d)); return side > 0 ? T.br[i] : T.bl[i]; };   // the barrier's offset on a side
    const mine = [];
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const clear = (x, z, r) => !excluded(x, z) && nrNear(x, z).dd > r + 1.5 && !taken(x, z, r);
    const keep = (x, z, r) => { mine.push([x, z, r]); exclPush(x, z, r + 1); CR.exclAdd(x, z, r); };   // (no trees or crowds of the shared builder over it)
    const lowY = (x, z, r) => Math.min(gy(x, z), gy(x + r, z), gy(x - r, z), gy(x, z + r), gy(x, z - r));
    // a rigid thing at (x, z) turned to rot: local (u along, v across) -> world
    const frame = (x, z, rot) => { const c = Math.cos(rot), s = Math.sin(rot); return (u, v) => [x + u * c - v * s, z + u * s + v * c]; };
    // its footprint (length l, width w) free? sampled along its length
    const fits = (x, z, rot, l, w) => { const F = frame(x, z, rot), r = w / 2 + 0.5; for (let u = -l / 2; u <= l / 2 + 0.01; u += Math.max(1, l / 4)) { const [px, pz] = F(u, 0); if (!clear(px, pz, r)) return false; } return true; };
    const claim = (x, z, rot, l, w) => { const F = frame(x, z, rot); for (let u = -l / 2; u <= l / 2 + 0.01; u += Math.max(1, l / 4)) { const [px, pz] = F(u, 0); keep(px, pz, w / 2 + 0.5); } };
    const staff = (x, z, fx, fz, col, pose) => crowdPut(CR, x, gy(x, z), z, fx, fz, { col, staff: true, pose: pose == null ? 0 : pose }, 1);

    /* ---- the pieces ---- */
    // (28. 12., the vehicles up close, an estimate:) a side view, a convex outline [[u, h], ...], as wide as 2 hw across; cols: each edge's own colour
    const prof = (g, F, y, pts, hw, col, cols) => {
      const n = pts.length, cu = pts.reduce((a, p) => a + p[0], 0) / n, ch = pts.reduce((a, p) => a + p[1], 0) / n, P = (u, h, v) => { const [px, pz] = F(u, v); return [px, y + h, pz]; }, mid = P(cu, ch, 0);
      pts.forEach((a, i) => { const b = pts[(i + 1) % n], c = cols && cols[i]; if (c === null) return; g.quadO(P(a[0], a[1], -hw), P(b[0], b[1], -hw), P(b[0], b[1], hw), P(a[0], a[1], hw), c || col, mid); });   // (null: an edge nobody sees)
      for (const v of [-hw, hw]) for (let i = 1; i + 1 < n; i++) g.triO(P(pts[0][0], pts[0][1], v), P(pts[i][0], pts[i][1], v), P(pts[i + 1][0], pts[i + 1][1], v), lite(col, 0.92), mid);
    };
    // flat parts just off a body: on its long side (v = +-) from (u0, h0) to (u1, h1), and on its end across (at u, facing e)
    const onSides = (g, F, y, u0, u1, h0, h1, hv, col) => { for (const v of [-hv, hv]) { const P = (u, h) => { const [px, pz] = F(u, v); return [px, y + h, pz]; }, [ix, iz] = F((u0 + u1) / 2, 0); g.quadO(P(u0, h0), P(u1, h0), P(u1, h1), P(u0, h1), col, [ix, y + (h0 + h1) / 2, iz]); } };
    const onEnd = (g, F, y, u, e, v0, v1, h0, h1, col) => { const P = (v, h) => { const [px, pz] = F(u, v); return [px, y + h, pz]; }, [ix, iz] = F(u - e, (v0 + v1) / 2); g.quadO(P(v0, h0), P(v1, h0), P(v1, h1), P(v0, h1), col, [ix, y + (h0 + h1) / 2, iz]); };
    const TYRE = [0.13, 0.13, 0.14], RIM = [0.6, 0.62, 0.65];
    const axle = (g, F, y, rot, u, r, hv, flat) => {   // an axle's two wheels: round tyres with a rim, their treads as one dark block between them
      if (!flat) { const [bx, bz] = F(u, 0); box(g, bx, y + r * 0.12, bz, r * 1.5, r * 1.7, hv * 2 - 0.04, rot, TYRE, null, true); }
      for (const v of [-hv, hv]) for (const [k, q, n, col] of [[1, 0, 8, TYRE], [0.56, 0.012, 6, RIM]]) {
        const P = (i) => { const a = (i + 0.5) * 2 * PI / n, [px, pz] = F(u + Math.cos(a) * r * k, v + Math.sign(v) * q); return [px, y + r + Math.sin(a) * r * k, pz]; }, [ix, iz] = F(u, 0), p0 = P(0);
        for (let i = 1; i + 1 < n; i++) g.triO(p0, P(i), P(i + 1), col, [ix, y + r, iz]); }
    };
    const lightBar = (g, x, y, z, rot, w) => { box(g, x, y, z, 0.24, 0.12, w, rot, [0.9, 0.9, 0.92], RED, true); const F = frame(x, z, rot), [bx, bz] = F(0, w * 0.3); box(g, bx, y + 0.01, bz, 0.22, 0.12, w * 0.32, rot, LBLUE, LBLUE, true); };
    // a team's hauler: a box trailer (its panels' seams, rails, a plain stripe in the crew's colour, two rear doors, tail lights) on two axles, and a
    // tractor with a sleeper cab and a bonnet ahead of it, as on Mexican roads; front +u along rot, (x, z) the middle
    const hauler = (x, z, rot, col, acc) => {
      const g = G(x, z), F = frame(x, z, rot), y = lowY(x, z, 3) + 0.02, side = lite(col, 0.9), seam = lite(col, 0.62), cab = lite(col, 1.02), ALU = [0.76, 0.78, 0.8];
      { const [cx, cz] = F(-2.1, 0); box(g, cx, y + 1.15, cz, 13.6, 2.85, 2.55, rot, side, col); box(g, cx, y + 0.98, cz, 13.5, 0.18, 2.4, rot, DARK, null, true); }   // the trailer, its frame
      onSides(g, F, y, -8.9, 4.7, 1.15, 1.3, 1.29, ALU); onSides(g, F, y, -8.9, 4.7, 3.88, 4.0, 1.29, ALU);   // its bottom and top rails
      onSides(g, F, y, -8.8, 4.6, 1.75, 2.12, 1.285, acc);
      for (let u = -7.2; u < 4; u += 2.4) onSides(g, F, y, u - 0.02, u + 0.02, 1.3, 3.88, 1.295, seam);
      onEnd(g, F, y, -8.92, -1, -1.22, -0.03, 1.25, 3.9, lite(col, 0.97)); onEnd(g, F, y, -8.92, -1, 0.03, 1.22, 1.25, 3.9, lite(col, 0.97));   // the doors, their lock rods
      for (const v of [-0.75, -0.22, 0.22, 0.75]) onEnd(g, F, y, -8.94, -1, v - 0.025, v + 0.025, 1.2, 3.95, STEEL);
      for (const v of [-1, 1]) onEnd(g, F, y, -8.93, -1, v - 0.16, v + 0.16, 1.0, 1.12, [0.75, 0.08, 0.07]);
      onEnd(g, F, y, -8.85, -1, -1.15, 1.15, 0.5, 0.64, STEEL);   // the bumper bar
      for (const u of [-7.3, -6.1]) axle(g, F, y, rot, u, 0.5, 1.24, true);   // (flat: no tread, hidden under the trailer)
      { const [cx, cz] = F(5.6, 0); box(g, cx, y + 0.55, cz, 5.6, 0.4, 1.1, rot, DARK, null, true); }   // the tractor's frame
      for (const u of [3.2, 4.4, 8.0]) axle(g, F, y, rot, u, 0.5, 1.2, u < 8);
      prof(g, F, y, [[5.2, 0.75], [7.3, 0.75], [7.3, 1.9], [6.95, 2.75], [6.2, 3.3], [5.2, 3.35]], 1.18, cab, [null, 0, GLASS, 0, lite(cab, 1.05)]);   // the sleeper cab, its windscreen
      onSides(g, F, y, 6.35, 7.0, 1.85, 2.5, 1.2, GLASS); onSides(g, F, y, 5.2, 7.3, 1.1, 1.32, 1.2, acc);
      prof(g, F, y, [[7.3, 0.7], [8.85, 0.7], [8.9, 1.55], [7.3, 1.85]], 0.92, cab, [null, [0.3, 0.31, 0.33]]);   // the bonnet, its grille
      onEnd(g, F, y, 8.96, 1, -1.15, 1.15, 0.42, 0.75, ALU);
      for (const v of [-0.78, 0.78]) onEnd(g, F, y, 8.92, 1, v - 0.13, v + 0.13, 0.95, 1.2, [0.95, 0.95, 0.88]);
      for (const v of [-1.05, 1.05]) { const [fx, fz] = F(8.0, v); box(g, fx, y + 1.02, fz, 1.25, 0.12, 0.34, rot, cab, null, true); const [tx, tz] = F(5.9, v); box(g, tx, y + 0.45, tz, 1.3, 0.55, 0.45, rot, ALU, null, true); if (v > 0) { const [ex, ez] = F(5.1, v); box(g, ex, y + 1.0, ez, 0.14, 2.75, 0.14, rot, ALU, null, true); } }   // wings, tanks, the exhaust
    };
    // the hauler's awning: a flat roof off its side on two poles, v on the side
    const awning = (x, z, rot, v) => { const g = G(x, z), F = frame(x, z, rot), y = gy(x, z), s = Math.sign(v);
      { const [ax, az] = F(-2, v); box(g, ax, y + 3.3, az, 9.5, 0.1, 3.2, rot, WHITE, WHITE); }
      for (const u of [-6.6, 2.6]) { const [px, pz] = F(u, v + s * 1.5); box(g, px, y - 0.05, pz, 0.06, 3.4, 0.06, rot, POLE, null, true); } };
    const canopy = P11('sotor', (x, z, rot, col) => {   // 3 m x 3 m canopy in one colour on four legs   // P11
      const g = G(x, z), F = frame(x, z, rot), y = lowY(x, z, 1.5) - 0.03, top = gy(x, z);
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) { const [px, pz] = F(u, v); box(g, px, y, pz, 0.06, 2.15 + top - y, 0.06, rot, POLE, null, true); }
      box(g, x, top + 2.08, z, 3.06, 0.3, 3.06, rot, col, null, true); cone(g, x, top + 2.38, z, 2.16, 0.85, 4, col, lite(col, 1.12), rot + PI / 4);
    });   // P11
    const toilet = P11('wc_kul', (x, z, rot, col) => { const g = G(x, z), F = frame(x, z, rot), y = lowY(x, z, 0.6) - 0.03, t = gy(x, z);   // a portable toilet, its door at +u   // P11
      box(g, x, y, z, 1.15, 2.2 + t - y, 1.15, rot, col, null, true); box(g, x, t + 2.2, z, 1.26, 0.1, 1.26, rot, WHITE, null, true);
      const [dx, dz] = F(0.58, 0); box(g, dx, t + 0.12, dz, 0.04, 1.85, 0.72, rot, lite(col, 1.25), null, true); });   // P11
    const steelFence = P11('zapora', (x, z, rot) => {   // a crowd-control fence: 2.5 m x 1.1 m of galvanised tube on two feet   // P11
      const g = G(x, z), F = frame(x, z, rot), y = gy(x, z) - 0.03;
      box(g, x, y + 1.05, z, 2.5, 0.05, 0.05, rot, STEEL, null, true); box(g, x, y + 0.18, z, 2.5, 0.05, 0.05, rot, STEEL, null, true);
      for (const u of [-1.22, 1.22]) { const [px, pz] = F(u, 0); box(g, px, y, pz, 0.05, 1.1, 0.05, rot, STEEL, null, true); const [fx, fz] = F(u * 0.8, 0); box(g, fx, y, fz, 0.06, 0.05, 0.6, rot, STEEL, null, true); }
      for (let k = -3; k <= 3; k++) { const [px, pz] = F(k * 0.3, 0); box(g, px, y + 0.2, pz, 0.03, 0.86, 0.03, rot, STEEL, null, true); }
    });   // P11
    // water-filled, orange and white in turn: a wide foot, sloped sides, a narrow top; each put down by hand, a little askew
    const hsh = (n) => { const v = Math.sin(n * 127.1 + 3.7) * 43758.5453; return v - Math.floor(v); };
    const waterBarrier = P11('voda', (x0, z0, rot0, k) => { const c = lite(k % 2 ? WHITE : ORANGE, 0.94 + 0.08 * hsh(x0 + k)), j = (hsh(x0 * 3 + k * 7) - 0.5) * 0.18, rot = rot0 + (hsh(z0 + k * 3) - 0.5) * 0.11, x = x0 - Math.sin(rot0) * j, z = z0 + Math.cos(rot0) * j;   // P11
      const g = G(x, z), y = gy(x, z) - 0.02, F = frame(x, z, rot + PI / 2);
      prof(g, F, y, [[-0.29, -0.06], [0.29, -0.06], [0.29, 0.2], [-0.29, 0.2]], 0.92, c, [null]); prof(g, F, y, [[-0.27, 0.2], [0.27, 0.2], [0.11, 0.46], [0.09, 0.92], [-0.09, 0.92], [-0.11, 0.46]], 0.9, c, [null, 0, lite(c, 0.95), lite(c, 1.08), lite(c, 0.95)]);
      for (const v of [-0.5, 0.5]) { const [px, pz] = F(0, v); box(g, px, y + 0.05, pz, 0.26, 0.13, 0.6, rot, [0.3, 0.14, 0.05].map((q, i) => k % 2 ? 0.42 : q), null, true); } });   // (the forklift's slots)   // P11
    const trafficCone = P11('stozec_kul', (x, z) => { const g = G(x, z), y = gy(x, z); box(g, x, y, z, 0.36, 0.04, 0.36, 0, ORANGE, null, true); cone(g, x, y + 0.03, z, 0.15, 0.68, 6, ORANGE, ORANGE, 0); cyl(g, x, y + 0.3, z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); });   // P11
    const ambulance = (x, z, rot) => { const g = G(x, z), y = lowY(x, z, 2.4) + 0.02, F = frame(x, z, rot);   // white, a red band, the light bar
      parkedCar(g, x, y, z, rot, WHITE, 4, undefined, true); onSides(g, F, y, -2.1, 1.95, 0.74, 0.9, 0.97, RED); onSides(g, F, y, -2.1, 0.9, 1.05, 1.72, 0.9, WHITE); onSides(g, F, y, -2.1, 0.9, 1.6, 1.66, 0.91, RED); for (const u of [-0.75, 0.55]) onSides(g, F, y, u - 0.015, u + 0.015, 0.5, 1.7, 0.975, [0.5, 0.5, 0.5]); const [lx, lz] = F(1.2, 0); lightBar(g, lx, y + 1.95, lz, rot, 1.3); };
    const fireTruck = (x, z, rot) => { const g = G(x, z), y = lowY(x, z, 3.5) + 0.02, F = frame(x, z, rot);   // red, the lockers' silver doors, a white band, the light bar
      for (const u of [-2.6, 2.6]) axle(g, F, y, rot, u, 0.52, 1.265);
      { const [bx, bz] = F(-1.1, 0); box(g, bx, y + 0.75, bz, 5.2, 2.35, 2.5, rot, RED, lite(RED, 1.1)); box(g, bx, y + 1.0, bz, 4.6, 1.4, 2.54, rot, [0.72, 0.74, 0.76], null, true); box(g, bx, y + 2.4, bz, 5.0, 0.18, 2.52, rot, WHITE, null, true); }
      for (const u of [-2.6, -1.1, 0.4]) onSides(g, F, y, u - 0.03, u + 0.03, 1.0, 2.4, 1.285, [0.42, 0.43, 0.45]);   // (the lockers' posts, the ladder on the roof)
      { for (const v of [0.25, 0.75]) { const [px, pz] = F(-1.0, v); box(g, px, y + 3.14, pz, 4.4, 0.07, 0.07, rot, STEEL, null, true); } for (let u = -3; u <= 1; u += 0.5) { const [px, pz] = F(u, 0.5); box(g, px, y + 3.15, pz, 0.05, 0.05, 0.5, rot, STEEL, null, true); } }
      { prof(g, F, y, [[1.6, 0.7], [3.95, 0.7], [3.95, 1.75], [3.7, 2.8], [3.45, 3.0], [1.6, 3.0]], 1.25, RED, [null, 0, GLASS, 0, lite(RED, 1.1), null]);   // the cab, its windscreen and side windows, bumper and lamps
        onSides(g, F, y, 2.75, 3.6, 1.8, 2.6, 1.27, GLASS); onSides(g, F, y, 1.75, 2.55, 1.8, 2.6, 1.27, GLASS); onEnd(g, F, y, 3.99, 1, -1.22, 1.22, 0.6, 0.95, WHITE); for (const v of [-0.95, 0.95]) onEnd(g, F, y, 3.98, 1, v - 0.18, v + 0.18, 1.1, 1.3, [0.95, 0.95, 0.88]);
        const [lx, lz] = F(2.6, 0); lightBar(g, lx, y + 3.0, lz, rot, 2.0); }
    };
    const civil = (x, z, rot) => { const g = G(x, z), y = lowY(x, z, 2.4) + 0.02, F = frame(x, z, rot), [lx, lz] = F(0.35, 0);   // the civil protection's orange pick-up, its light bar
      parkedCar(g, x, y, z, rot, [0.95, 0.5, 0.12], 5, undefined, true); box(g, lx, y + 1.62, lz, 0.24, 0.12, 1.3, rot, [0.9, 0.9, 0.92], ORANGE, true); };

    // the recovery truck: a flatbed with a white cab, steel deck and bulkhead, the winch, an amber beacon bar; front +u along rot
    const AMBER = [0.98, 0.6, 0.08], DECK = [0.5, 0.52, 0.55];
    const flatbed = (x, z, rot) => { const g = G(x, z), F = frame(x, z, rot), y = lowY(x, z, 3) + 0.02;
      for (const u of [-2.6, 3.0]) axle(g, F, y, rot, u, 0.48, 1.16);
      { const [cx, cz] = F(-0.2, 0); box(g, cx, y + 0.5, cz, 7.6, 0.42, 1.0, rot, DARK, null, true); }   // the frame
      { const [cx, cz] = F(-1.5, 0); box(g, cx, y + 1.02, cz, 5.9, 0.14, 2.4, rot, AMBER, DECK); }   // the deck: its long ribs, the raised edges, the bulkhead with its uprights
      for (const v of [-0.6, 0, 0.6]) { const [cx, cz] = F(-1.5, v); box(g, cx, y + 1.16, cz, 5.7, 0.025, 0.07, rot, lite(DECK, 0.7), lite(DECK, 0.7), true); }
      for (const v of [-1.15, 1.15]) { const [cx, cz] = F(-1.5, v); box(g, cx, y + 1.16, cz, 5.9, 0.1, 0.09, rot, AMBER, null, true); }
      { const [cx, cz] = F(1.38, 0); box(g, cx, y + 1.16, cz, 0.1, 0.28, 2.3, rot, STEEL, null, true); box(g, cx, y + 1.95, cz, 0.1, 0.12, 2.3, rot, STEEL, null, true); for (const v of [-1.08, -0.4, 0.4, 1.08]) { const [px, pz] = F(1.38, v); box(g, px, y + 1.4, pz, 0.08, 0.58, 0.08, rot, STEEL, null, true); } }
      { const [cx, cz] = F(1.0, 0); box(g, cx, y + 1.16, cz, 0.42, 0.3, 0.8, rot, DARK, [0.34, 0.35, 0.37], true); }   // the winch
      for (const v of [-0.95, 0.95]) { const [cx, cz] = F(-0.4, v); box(g, cx, y + 0.45, cz, 1.7, 0.5, 0.36, rot, STEEL, null, true); }   // the lockers under the deck
      for (const v of [-0.95, 0.95]) onEnd(g, F, y, -4.47, -1, v - 0.17, v + 0.17, 0.86, 1.0, [0.78, 0.08, 0.07]);
      prof(g, F, y, [[1.55, 0.6], [3.35, 0.6], [3.35, 1.5], [2.95, 2.35], [2.75, 2.45], [1.55, 2.45]], 1.08, WHITE, [null, 0, GLASS]);   // the cab, the bonnet
      onSides(g, F, y, 1.85, 2.85, 1.5, 2.22, 1.1, GLASS); onSides(g, F, y, 1.6, 4.25, 0.98, 1.12, 1.1, AMBER);
      prof(g, F, y, [[3.35, 0.6], [4.3, 0.6], [4.35, 1.2], [3.35, 1.48]], 1.08, WHITE, [null, [0.3, 0.31, 0.33]]);
      onEnd(g, F, y, 4.4, 1, -1.1, 1.1, 0.42, 0.66, STEEL); for (const v of [-0.85, 0.85]) onEnd(g, F, y, 4.38, 1, v - 0.16, v + 0.16, 0.85, 1.06, [0.95, 0.95, 0.88]);
      { const [cx, cz] = F(2.2, 0); box(g, cx, y + 2.47, cz, 0.28, 0.13, 1.5, rot, AMBER, lite(AMBER, 1.1), true); } };
    const medical = (x, z, rot) => { const g = G(x, z), F = frame(x, z, rot), y = lowY(x, z, 2) + 0.02;   // the medical car: a white estate on high wheels, a red band and a thin yellow line, the light bar
      parkedCar(g, x, y, z, rot, WHITE, 3, undefined, true); onSides(g, F, y, -1.95, 1.9, 0.6, 0.76, 0.965, RED); onSides(g, F, y, -1.95, 1.9, 0.79, 0.84, 0.965, [0.95, 0.8, 0.12]); const [lx, lz] = F(-0.1, 0); lightBar(g, lx, y + 1.62, lz, rot, 1.1); };

    /* ---- the recovery truck and the medical car, after Turns 1 and 3 behind the outer wall (the places of the shared builder's, LK.recov) ---- */
    for (const k of [0, 2]) { const t = (def.turns || [])[k]; if (!t) continue;
      const i0 = T.nearestIdx(t[0], t[1]), side = T.k[i0] > 0 ? -1 : 1, s2 = i0 * T.ds + 70, i2 = T.idx(s2), [x, z] = atSf(s2, side * ((side > 0 ? T.br[i2] : T.bl[i2]) + 5)), rot = T.hd[i2], c = Math.cos(rot), s = Math.sin(rot);
      if (excluded(x, z)) continue;
      flatbed(x, z, rot); if (!excluded(x - c * 9, z - s * 9)) medical(x - c * 9, z - s * 9, rot);
      exclPush(x - c * 3, z - s * 3, 9); CR.avoid(x - c * 3, z - s * 3, 7); mine.push([x - c * 3, z - s * 3, 8]); }

    const full = AG_DAN === 1;
    let people = 0;

    /* ---- the infield paddock: a hauler per crew behind the pit fence, backs to the pits ---- */
    if (full && def.pit) {
      const [q0, q1] = def.pitRow || [-110, 10];
      for (let d = q0 - 70, k = 0; d <= q1 + 110; d += 17, k++) {
        const fence = bar(d, PSD) + 18;   // (the pit fence: js/world-rbring.js, LK.pitFence)
        for (const back of [fence + 14, fence + 18, fence + 22]) {
          const p0 = at(d, PSD * back), p1 = at(d, PSD * (back + 17)), mx = (p0.x + p1.x) / 2, mz = (p0.z + p1.z) / 2, rot = Math.atan2(p1.z - p0.z, p1.x - p0.x);
          if (!fits(mx, mz, rot, 18, 2.8)) continue;
          const v = 3.1 * (k % 2 ? 1 : -1), F = frame(mx, mz, rot), [ax, az] = F(-2, v * 1.1);
          if (!clear(ax, az, 1.6)) continue;
          claim(mx, mz, rot, 18, 2.8); keep(ax, az, 1.8);
          hauler(mx, mz, rot, HAUL[k % HAUL.length], TENT[(k * 2 + 1) % TENT.length]); awning(mx, mz, rot, v);
          const [cx, cz] = F(-9.5, v * 1.3); if (clear(cx, cz, 1.8)) { keep(cx, cz, 1.8); canopy(cx, cz, rot, TENT[k % TENT.length]); }
          const tc = CREW[k % CREW.length];
          { const [px, pz] = F(-3 + R() * 2, v * 1.2); if (staff(px, pz, -Math.cos(rot), -Math.sin(rot), tc, 0)) people++; }
          if (R() < 0.5) { const [px, pz] = F(-8.5, v * 0.7); if (staff(px, pz, Math.sin(rot) * -Math.sign(v), Math.cos(rot) * Math.sign(v), tc, 3)) people++; }
          crowdPts.push(mx, mz, 0.2);
          break;
        }
      }
    }

    /* ---- the rescue vehicles: by the pit exit, in the infield, and at the far end inside Turn 3 ---- */
    const park = (d0, d1, offs, list) => {   // the vehicles in a row along the track at the first free offset, heading with the traffic
      for (const o of offs) { const a = at(d0, PSD * o), b = at(d1, PSD * o); if (!a || !b) continue;
        const rot = Math.atan2(b.z - a.z, b.x - a.x), n = list.length, pts = [];
        for (let j = 0; j < n; j++) { const t = (j + 0.5) / n, x = a.x + (b.x - a.x) * t, z = a.z + (b.z - a.z) * t; if (!fits(x, z, rot, 7.5, 2.6)) { pts.length = 0; break; } pts.push([x, z]); }
        if (pts.length !== n) continue;
        pts.forEach(([x, z], j) => { claim(x, z, rot, 7.5, 2.6); list[j](x, z, rot); });
        const [x, z] = pts[0], c = Math.cos(rot), s = Math.sin(rot);
        for (const [u, v, col] of [[-4.5, 1.8, HIO], [-4.8, -1.6, WHITE]]) if (staff(x + u * c - v * s, z + u * s + v * c, -PSD * T.nx[T.idx(sAt(d0))], -PSD * T.nz[T.idx(sAt(d0))], col, 0)) people++;
        return true; }
      return false;
    };
    park(185, 215, [32, 38, 44, 50, 58], [ambulance, fireTruck, civil]);   // past the pit exit, inside the run to Turn 1
    park(870, 890, [26, 32, 38, 46], [ambulance, civil]);                   // inside Turn 3, the far end

    /* ---- the infield road course shut where it meets the oval: water barriers across it, cones before them ---- */
    for (const [ov, p] of (def.pads || [])) {
      if (ov) continue;
      for (const end of [0, 1]) {
        const n = p.length / 2, idx = (j) => end ? n - 1 - j : j, X = (j) => p[idx(j) * 2], Z = (j) => p[idx(j) * 2 + 1];
        const n0 = nrNear(X(0), Z(0)), e = n0.i, lat = n0.lat;
        if (e < 0 || Math.abs(lat) > T.bl[e] + 14) continue;   // (this end does not meet the oval)
        // walk in along the pad until it is 5 m past the inner wall
        let x = X(0), z = Z(0), dx = 0, dz = 0, ok = false;
        for (let j = 0, walked = 0; j + 1 < n && walked < 40; j++) {
          const ax = X(j), az = Z(j), bx = X(j + 1), bz = Z(j + 1), l = Math.hypot(bx - ax, bz - az) || 1;
          for (let t = 0; t <= l; t += 1, walked += 1) { x = ax + (bx - ax) * t / l; z = az + (bz - az) * t / l; dx = (bx - ax) / l; dz = (bz - az) / l;
            const nn = nrNear(x, z), i = nn.i, la = nn.lat; if (i >= 0 && Math.abs(la) > (la > 0 ? T.br[i] : T.bl[i]) + 5) { ok = true; break; } }
          if (ok) break;
        }
        if (!ok || taken(x, z, 4)) continue;
        const hw = 5, rot = Math.atan2(dx, -dz);   // (across the pad)
        for (let k = 0, u = -hw + 0.98; u < hw; u += 1.98, k++) { const bx = x - dz * u, bz = z + dx * u; waterBarrier(bx, bz, rot, k); }
        for (const u of [-2.5, 0, 2.5]) trafficCone(x + dx * 3 - dz * u, z + dz * 3 + dx * u);
        mine.push([x, z, hw + 1]);
      }
    }

    /* ---- the outside: food canopies, toilets and a steel crowd fence between the open stand and the grandstand, and past the grandstand's end ---- */
    if (full) {
      const yard = (d0, d1, oF) => {   // a fence along the track at oF, the canopies behind it, a row of toilets at the far end
        let nC = 0;
        for (let d = d0; d <= d1; d += 2.56) { const p = at(d, oF); if (clear(p.x, p.z, 1.4)) { keep(p.x, p.z, 1.3); steelFence(p.x, p.z, p.rot); } }
        for (let d = d0 + 2, k = 0; d <= d1 - 2; d += 4.2, k++) { const p = at(d, oF + 4.5); if (!clear(p.x, p.z, 2)) continue; keep(p.x, p.z, 2); canopy(p.x, p.z, p.rot, pick(TENT)); nC++;
          if (R() < 0.6 && staff(p.x + p.nx * 0.6, p.z + p.nz * 0.6, -p.nx, -p.nz, pick(CREW), 0)) people++; }
        for (let d = d1 + 3, k = 0; k < 4; d += 1.4, k++) { const p = at(d, oF + 4.5); if (!clear(p.x, p.z, 0.8)) continue; keep(p.x, p.z, 0.8); toilet(p.x, p.z, Math.atan2(-p.nz, -p.nx), WCOL[k % 2 ? 0 : 1]); }
        if (nC) { const c = at((d0 + d1) / 2, oF + 4); crowdPts.push(c.x, c.z, 0.4); }
      };
      yard(1253 - L, 1271 - L, 16);   // between the open stand and the grandstand
      yard(240, 262, 18);             // past the grandstand's end
    }

    /* ---- marshals in hi-vis behind the inner wall at the corners, and at the pit's ends ---- */
    {
      let k = 0;
      for (const [tx, tz] of (def.turns || [])) {
        const i = nrNear(tx, tz).i; if (i < 0) continue; const d0 = ((i * T.ds - sAt(0)) % L + L) % L;
        // (29 December: not on the asphalt of the infield's road: the nearest place along the wall that is clear of it by a metre)
        const na = API.rbLook.aguascalientes.link, mesto = (u) => at((d0 + u + L) % L, PSD * (bar((d0 + u + L) % L, PSD) + 2.6)); let p = mesto(0);
        for (let u = 4; na && na(p.x, p.z, 1) && u <= 80; u += 4) { p = mesto(u); if (na(p.x, p.z, 1)) p = mesto(-u); }
        if (na && na(p.x, p.z, 1)) continue;
        if (!excluded(p.x, p.z) && staff(p.x, p.z, -PSD * p.nx, -PSD * p.nz, k++ % 2 ? HIO : HIY, 0)) people++;
      }
      for (const d of [def.pit ? def.pit[1] - 10 : null, def.pit ? def.pit[2] + 12 : null]) { if (d == null) continue;
        const p = at(d, PSD * (bar(d, PSD) + 2.6)); if (!excluded(p.x, p.z) && staff(p.x, p.z, -PSD * p.nx, -PSD * p.nz, HIY, 0)) people++; }
    }
    return people;
  };
})();
