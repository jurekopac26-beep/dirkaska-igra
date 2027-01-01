// WORLD — Kotor, Črna gora: the race day beside the road (the pass's world, js/world-prelaz.js, PL_LOOK.kotor)
// What a closed mountain road looks like on the day of a hill climb, as public descriptions of such races in the country and the general
// safety rules for hill climbs describe it: the road closed at both ends by plastic barriers and an organiser's car, a rescue van and a tow
// truck waiting at the start and halfway up, marshals' posts in hi-vis vests with a fire extinguisher at the hairpins, red and white tape on
// stakes keeping the people off the outside of the bends, steel crowd fences, one-colour canopies,
// light service vans and portable toilets at the start and the finish, a few spectators behind the tape where the ground is level.
// No lettering, no emblems, no names. Everything stands beyond the road's barrier line, off the viewpoints' terraces and their plots,
// on ground no more than ~1.3 m above or below the road (the walls' drops and the cut rock stay as they are); nothing collides
// (static scenery drawn into the pass's chunks, no new material: measured ~1-2 draw calls and ~2 % vertices more; the people join the pass's crowd as staff).
// Hooked by wrapping the look's own hook (PL_LOOK.kotor.extra), like js/world-realizem15-kotor.js; loaded after it.
// Three options for the decision (docs/slike/kotor-dan-dirke/): ?kotordan=A (the least: tape, marshals, the closures, the rescue van),
// B (A + canopies, vans, toilets, crowd fences, a tow truck halfway; default is C (Matej, 9. 12.)), C (B + a few spectators behind the tape, a camera scaffold).
// Not drawn: the stacks of tyres in front of the walls (they would stand inside the barrier line, in the cars' way).
// Own random stream: the pass's is not drawn from.
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.kotor) return;
  const API = World.api, L = API.PL_LOOK.kotor;
  const { box, caGround, clamp, cone, crAt, crowdPut, cyl, parkedCar, rng, vrNear } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  const VAR = (() => { try { const m = /[?&]kotordan=([abc])/i.exec(location.search); return m ? m[1].toUpperCase() : 'C'; } catch (e) { return 'C'; } })();
  const LV = VAR === 'A' ? 1 : VAR === 'B' ? 2 : 3;
  const PI = Math.PI;
  const WHITE = [0.93, 0.93, 0.9], RED = [0.84, 0.1, 0.08], ORANGE = [0.96, 0.44, 0.08], STEEL = [0.66, 0.68, 0.7], POLE = [0.5, 0.5, 0.52];
  const WOOD = [0.55, 0.42, 0.28], HIY = [0.95, 0.85, 0.1], HIO = [1, 0.5, 0.08];
  const AMBER = [1, 0.62, 0.1], BLUEL = [0.3, 0.45, 0.9];
  const TENTS = [[0.9, 0.9, 0.88], [0.2, 0.42, 0.72], [0.78, 0.2, 0.16], [0.92, 0.74, 0.2]];   // canopies: one colour each
  const VANS = [[0.92, 0.92, 0.9], [0.76, 0.78, 0.8], [0.84, 0.82, 0.74], [0.64, 0.74, 0.86]];   // light paint only
  const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];

  const extra0 = L.extra;
  L.extra = function (k) { if (extra0) extra0.call(this, k); if (k.CR) dan(k); };

  function dan({ scen, P, excluded, CR }) {
    const R = rng(L.seed + 1700), sStart = T.startS, sFin = T.finishS, sMax = T.len - 6, gy = caGround;
    const near = (x, z) => { const v = vrNear(x, z); return v.i >= 0 ? v.dd : 99; };   // (metres beyond the barrier line of the nearest leg)
    const G = (x, z) => scen.get(x, z);
    const P11 = API.p11(scen, gy);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)
    const pads = P.pads || [];
    const onPad = (x, z, r) => { for (const p of pads) { const dx = x - p.x, dz = z - p.z, q = p.r + r + 1.5; if (dx * dx + dz * dz < q * q) return true; } return false; };
    // a point 'ex' beyond the barrier line on 'side' at s: position, ground, the road's height there, its direction and the outward unit vector
    const pt = (s, side, ex) => { const q = crAt(clamp(s, 2, sMax)), o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: gy(x, z), ry: T.hy[T.idx(clamp(s, 2, sMax))], rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side }; };
    const mine = [];
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    const level = (p, dy) => Math.abs(p.y - p.ry) <= (dy == null ? 1.3 : dy);   // (not down the walls' drop, not up the cut rock)
    const free = (p, r, dd, maxRough, dy) => near(p.x, p.z) >= dd && level(p, dy) && !excluded(p.x, p.z) && !onPad(p.x, p.z, r) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= (maxRough == null ? 0.6 : maxRough);
    const claim = (p, r) => { mine.push([p.x, p.z, r]); return p; };
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const spot = (sa, sb, side, exs, r, dd, maxRough) => { for (let s = sa; s <= sb; s += 3) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd, maxRough)) return claim(p, r); } return null; };
    const dq = (g, a, b, c, d, col, n) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];   // two faces of one flat quad
      g.quadO(a, b, c, d, col, [m[0] - n[0], m[1], m[2] - n[1]]); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + n[0], m[1], m[2] + n[1]]); };

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col, pose) => near(x, z) >= 0.4 && crowdPut(CR, x, gy(x, z), z, fx, fz, { col, staff: true, pose }, 1);
    const marshal = (p, k) => man(p.x, p.z, -p.ox, -p.oz, k % 2 ? HIY : HIO, 0);
    const extinguisher = P11('gasilnik_kul', (p) => { const g = G(p.x, p.z); cyl(g, p.x, p.y - 0.02, p.z, 0.09, 0.5, 6, RED, RED); box(g, p.x, p.y + 0.48, p.z, 0.05, 0.08, 0.05, 0, [0.2, 0.2, 0.2], null, true); });   // P11
    // red and white tape on wooden stakes, about 1 m high; the stripes every half metre
    const tape = (sa, sb, side, ex) => {
      let a = null;
      for (let s = sa; s <= sb + 0.01; s += 3) { const p = pt(s, side, ex); if (near(p.x, p.z) < 0.35 || !level(p, 1.6) || excluded(p.x, p.z) || onPad(p.x, p.z, 0)) { a = null; continue; }
        P11.trak(() => { const g = G(p.x, p.z); box(g, p.x, p.y - 0.15, p.z, 0.05, 1.2, 0.05, p.rot, WOOD, null, true);   // P11
        if (a) { const n = 6; for (let j = 0; j < n; j++) { const u0 = j / n, u1 = (j + 1) / n, P0 = [a.x + (p.x - a.x) * u0, a.y + (p.y - a.y) * u0, a.z + (p.z - a.z) * u0], P1 = [a.x + (p.x - a.x) * u1, a.y + (p.y - a.y) * u1, a.z + (p.z - a.z) * u1];
          const sag = 0.06 * Math.sin(PI * (u0 + u1) / 2);
          dq(g, [P0[0], P0[1] + 0.92 - sag, P0[2]], [P1[0], P1[1] + 0.92 - sag, P1[2]], [P1[0], P1[1] + 0.99 - sag, P1[2]], [P0[0], P0[1] + 0.99 - sag, P0[2]], j % 2 ? WHITE : RED, [p.ox, p.oz]); } }
        });   // P11
        a = p; }
    };
    const steelFence = P11('zapora', (p) => {   // a crowd-control fence: 2.5 m x 1.1 m of galvanised tube on two feet   // P11
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = p.y - 0.03;
      box(g, p.x, y + 1.05, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true); box(g, p.x, y + 0.18, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true);
      for (const d of [-1.22, 1.22]) { box(g, p.x + c * d, y, p.z + s * d, 0.05, 1.1, 0.05, p.rot, STEEL, null, true); box(g, p.x + c * d * 0.8, y, p.z + s * d * 0.8, 0.06, 0.05, 0.6, p.rot, STEEL, null, true); }
      for (let k = -3; k <= 3; k++) { const d = k * 0.3, x0 = p.x + c * (d - 0.02), z0 = p.z + s * (d - 0.02), x1 = p.x + c * (d + 0.02), z1 = p.z + s * (d + 0.02);
        dq(g, [x0, y + 0.2, z0], [x1, y + 0.2, z1], [x1, y + 1.06, z1], [x0, y + 1.06, z0], STEEL, [p.ox, p.oz]); }
    });   // P11
    const steelRow = (sa, n, side, ex) => { for (let k = 0; k < n; k++) { const p = pt(sa + k * 2.56, side, ex); if (near(p.x, p.z) >= 0.3 && level(p, 1) && !excluded(p.x, p.z) && !onPad(p.x, p.z, 1)) steelFence(p); } };
    const plastic = P11('voda', (p, k) => { if (!level(p, 1)) return; const g = G(p.x, p.z), c = k % 2 ? WHITE : RED; box(g, p.x, lowY(p, 0.8) - 0.03, p.z, 1.96, 0.55, 0.5, p.rot, c, null, true); box(g, p.x, p.y + 0.5, p.z, 1.96, 0.3, 0.3, p.rot, c, lite(c, 1.05), true); });   // water-filled barrier, red and white in turn   // P11
    const trafficCone = P11('stozec_kul', (p) => { const g = G(p.x, p.z); box(g, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.15, 0.68, 6, ORANGE, ORANGE, 0); cyl(g, p.x, p.y + 0.3, p.z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); });   // P11
    const canopy = P11('sotor', (p, col) => {   // 3 m x 3 m canopy in one colour on four legs   // P11
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.3, 3.06, p.rot, col, null, true); cone(g, p.x, p.y + 2.38, p.z, 2.16, 0.85, 4, col, lite(col, 1.12), p.rot + PI / 4);
    });   // P11
    const toilet = P11('wc_kul', (p, col) => {   // portable toilet, door towards the road   // P11
      const g = G(p.x, p.z), y = lowY(p, 0.6) - 0.03, r = Math.atan2(-p.oz, -p.ox);
      box(g, p.x, y, p.z, 1.15, 2.2 + p.y - y, 1.15, r, col, null, true); box(g, p.x, p.y + 2.2, p.z, 1.26, 0.1, 1.26, r, WHITE, null, true);
      box(g, p.x - p.ox * 0.58, p.y + 0.12, p.z - p.oz * 0.58, 0.04, 1.85, 0.72, r, lite(col, 1.25), null, true);
    });   // P11
    const carY = (p) => lowY(p, 1.2) + 0.02;
    const lightBar = (g, p, y, rot, col) => box(g, p.x, y, p.z, 0.22, 0.12, 1.1, rot, [0.9, 0.9, 0.92], col, true);
    const rescue = (p, rot) => { const y = carY(p), g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, WHITE, 4);   // the rescue van: white, a red band, a blue light bar
      box(g, p.x, y + 0.8, p.z, 4.5, 0.16, 1.93, rot, RED, null, true); lightBar(g, p, y + 1.84, rot, BLUEL); };
    const orgCar = (p, rot) => { const y = carY(p), g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, [0.9, 0.9, 0.88], 0); lightBar(g, p, y + 1.47, rot, AMBER); };   // the organiser's car: an amber light bar
    const tow = (p, rot) => { const y = carY(p), g = G(p.x, p.z), c = Math.cos(rot), s = Math.sin(rot); parkedCar(g, p.x, y, p.z, rot, [0.95, 0.8, 0.22], 5);   // the tow truck: a light pick-up with a small crane on its bed
      box(g, p.x - c * 1.5, y + 1.0, p.z - s * 1.5, 0.25, 1.0, 0.25, rot, [0.3, 0.3, 0.32], null, true); box(g, p.x - c * 2.1, y + 1.85, p.z - s * 2.1, 1.4, 0.16, 0.16, rot, [0.3, 0.3, 0.32], null, true); lightBar(g, p, y + 1.55, rot, AMBER); };
    const van = (p, rot) => parkedCar(G(p.x, p.z), p.x, carY(p), p.z, rot, VANS[Math.floor(R() * VANS.length)], R() < 0.6 ? 4 : 5);
    const scaffold = P11('trdno', (p) => {   // a camera scaffold: a 2 m deck at 2.5 m with a rail, the camera on its stand, its operator   // P11
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.2) - 0.05, H = 2.5 + p.y - y;
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.07, H + 1.05, 0.07, p.rot, STEEL, null, true);
      box(g, p.x, y + H, p.z, 2.2, 0.1, 2.2, p.rot, [0.56, 0.47, 0.34], null, true); box(g, p.x, y + H * 0.5, p.z, 2.07, 0.06, 2.07, p.rot, STEEL, null, true);
      for (const [u, v, a, b] of [[0, -1, 2.07, 0.05], [0, 1, 2.07, 0.05], [1, 0, 0.05, 2.07], [-1, 0, 0.05, 2.07]]) box(g, p.x + u * c - v * s, y + H + 1.0, p.z + u * s + v * c, a, 0.05, b, p.rot, STEEL, null, true);
      const kx = p.x - p.ox * 0.6, kz = p.z - p.oz * 0.6; box(g, kx, y + H + 0.1, kz, 0.07, 1.3, 0.07, p.rot, [0.3, 0.31, 0.34], null, true); box(g, kx, y + H + 1.4, kz, 0.3, 0.26, 0.55, Math.atan2(-p.oz, -p.ox) + PI / 2, [0.3, 0.31, 0.34], null, true);
      crowdPut(CR, p.x + p.ox * 0.25, y + H + 0.1, p.z + p.oz * 0.25, -p.ox, -p.oz, { col: [0.3, 0.4, 0.6], staff: true, pose: 0 }, 1);
    });   // P11
    // a few spectators behind the tape, one row, some sitting on the ground
    const fans = (sa, sb, side, ex, dens) => { const F = L.fans.filter((c) => c[0] + c[1] + c[2] > 0.9);   // (no very dark shirts)
      for (let s = sa; s < sb; s += 1.2) { if (R() > dens) continue; const p = pt(s + (R() - 0.5) * 0.5, side, ex + R() * 0.6);
        if (!free(p, 0.35, ex - 0.3, 0.5, 1.2)) continue; man(p.x, p.z, -p.ox, -p.oz, F[Math.floor(R() * F.length)], R() < 0.3 ? 6 : R() < 0.5 ? 0 : 4); } };
    const vehicles = (sa, sb, side, exs, n, make) => { let m = 0; for (let s = sa; s <= sb && m < n; s += 3) for (const ex of exs) { const p = pt(s, side, ex); if (!free(p, 2.5, 2.6, 0.8, 1)) continue; claim(p, 2.5); make(p, p.rot + (R() < 0.3 ? PI : 0), m); m++; s += 4; break; } return m; };
    // the side with more level ground beyond the barrier between sa and sb (for the start's and the finish's paddocks)
    const flatter = (sa, sb, ex) => { let a = 0, b = 0; for (let s = sa; s <= sb; s += 4) { const p = pt(s, 1, ex), q = pt(s, -1, ex); a += free(p, 2, 2, 0.8, 1) ? 1 : 0; b += free(q, 2, 2, 0.8, 1) ? 1 : 0; } return a >= b ? 1 : -1; };

    /* ---- the start and the finish: the closure, the rescue van, the paddock ---- */
    for (const [s0, dir] of [[sStart, -1], [sFin, 1]]) {
      const fw = (a, b) => [s0 + a, s0 + b];   // (the paddock: on the first stretch after the start, after the finish; in the chase camera's view)
      const sd = flatter(...fw(6, 70), 4);
      { const c = dir < 0 ? s0 - 34 : s0 + 72; for (let k = 0; k < 4; k++) plastic(pt(c + k * 2.05, -sd, 0.45), k); for (let k = 0; k < 3; k++) plastic(pt(c + k * 2.05, sd, 0.45), k + 1);   // the closure
        vehicles(c - 30, c + 30, -sd, [3.5, 5, 7], 1, orgCar) || vehicles(c - 30, c + 30, sd, [3.5, 5, 7, 9], 1, orgCar); }
      { const [a, b] = fw(10, 60); vehicles(a, b, sd, [3.5, 5, 7], 1, rescue); }
      { const [a] = fw(-14, 0); for (let k = 0; k < 5; k++) { const p = pt(a + k * 3.2, k % 2 ? 1 : -1, 0.3); if (near(p.x, p.z) >= 0.25 && level(p, 1)) trafficCone(p); } }
      for (let k = 0; k < 2; k++) { const p = pt(s0 + 4 + k * 9, k ? -sd : sd, 1.6); if (free(p, 0.5, 1.2, 0.7, 1.2)) { claim(p, 0.5); marshal(p, k); extinguisher(pt(p.s + 0.8, p.side, 1.1)); } }
      if (LV >= 2) {
        { const [a, b] = fw(14, 75); let t = 0; for (let s = a; s <= b && t < 3; s += 3) { const p = spot(s, s + 6, sd, [5, 7, 9.5], 2.2, 3, 0.7); if (p) { canopy(p, TENTS[(t + (dir > 0 ? 2 : 0)) % TENTS.length]); t++; s = p.s + 4; } } }
        { const [a, b] = fw(14, 110); let m = vehicles(a, b, -sd, [4, 6, 8.5], 2, van); if (m < 2) m += vehicles(a, b, sd, [4, 6, 8.5, 11, 13.5], 2 - m, van); }
        { const [a] = fw(-6, 0); steelRow(a, 8, sd, 1.4); }
        { const [a, b] = fw(40, 95); const c = [[0.24, 0.5, 0.7], [0.3, 0.58, 0.5]][dir > 0 ? 1 : 0]; let t = 0;
          for (let s = a; s <= b && t < 2; s += 2) { const p = pt(s, sd, 3.2); if (free(p, 0.6, 1.8, 0.6, 1)) { claim(p, 0.55); toilet(p, c); t++; s += 0.3; } } }
      }
    }

    /* ---- the hairpins: tape on the outside, a marshals' post ---- */
    const hp = (T.def && T.def.curves) || [];
    hp.forEach(([d, , turn], j) => {
      const s = sStart + d, out = -turn; if (s < sStart + 15 || s > sFin - 10) return;
      tape(s - 30, s + 30, out, 1.3);
      // the post: on the outside at the bend's exit if there is level ground, else on the inside before the bend
      let p = null; for (const [o, side] of [[14, out], [20, out], [-14, -out], [-20, -out], [26, out]]) { const q = pt(s + o, side, 1.4); if (free(q, 0.8, 1.0, 0.7, 1.2)) { p = claim(q, 0.8); break; } }
      if (p) { marshal(p, j); extinguisher(pt(p.s + 0.9, p.side, 1.0)); if (LV >= 2 && j % 2 === 0) { const q = pt(p.s + 1.6, p.side, 1.6); if (free(q, 0.4, 1, 0.7, 1.2)) marshal(q, j + 1); } }
      if (LV >= 3 && j % 2 === 0) fans(s - 26, s + 26, out, 2.1, 0.11);
    });

    /* ---- halfway: the second rescue van and the tow truck ---- */
    if (LV >= 2) {
      const sm = sStart + (sFin - sStart) * 0.5, sd = flatter(sm - 60, sm + 60, 4);
      vehicles(sm - 60, sm + 60, sd, [3.5, 5, 7], 1, rescue); vehicles(sm - 40, sm + 80, sd, [3.5, 5, 7], 1, tow);
    }
    if (LV >= 3) { const sm = sStart + (sFin - sStart) * 0.3, sd = flatter(sm - 50, sm + 50, 6); const p = spot(sm - 50, sm + 50, sd, [5, 7, 9], 1.6, 3, 1); if (p) scaffold(p); }
  }
})();
