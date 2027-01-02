/* El Jem: the race day beside the road (World.ext.eljemDan, called by the builder in js/world-eljem.js after its crowds, before the trees).
   As closed road races in Tunisia look by the sources (docs/proge/eljem.md, »Dan dirke«; photographs on Wikimedia Commons under CC
   licences, README.md »Zasluge«): stacks of old tyres on the outside of the sharp corners, red and white tape on stakes, traffic cones,
   marshals in hi-vis, a marshal with the flag at the start and at the finish, plain red flags on poles, the National Guard's white car with
   its olive band and red lamp, the police's white car with its blue lower band, the Civil Protection's red ambulance with its yellow band
   and its crew in red vests; a few spectators (the builder's), no stands. No lettering, no emblems, no names. Everything is static scenery
   in the builder's chunks (no new material, no new draw call) and stands beyond the barrier line: out of the cars' reach, nothing here
   collides. Three looks for the Decisions page (docs/vprasanja.md, P-eljem-dan): World.ext.eljemDan.look = 'A' (nearest to the
   sources), 'B' (default, decided 9. 12.: a rally stage: tape, cones, marshals, the Guard's and the marshals' cars and the ambulance with its crew; no tyres, flags or police), 'C' (A with what the sources do not show for Tunisia:
   steel crowd fences, water-filled barriers, canopies, toilets, pennants, a camera scaffold).
   Own random stream: the builder's is not drawn from. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { box, parkedCar, clamp, cone, crAt, crowdPut, cyl, rng } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  const dan = World.ext.eljemDan = function (K) {
    const look = dan.look === 'A' || dan.look === 'C' ? dan.look : 'B', town = look !== 'B', full = look === 'C';   // town: A and C (tyres, flags, police); full: C only
    const R = rng(4417), { scen, CR, gy, nearDD, excluded, exclPush, naSR, sStart, sFin } = K;
    const sMax = (T.N - 3) * T.ds, PI = Math.PI, dFin = sFin - sStart, S = (d) => sStart + d;
    const WHITE = [0.94, 0.94, 0.92], RED = [0.84, 0.12, 0.1], STEEL = [0.68, 0.7, 0.72], POLE = [0.52, 0.52, 0.54], STAKE = [0.56, 0.46, 0.34], DARK = [0.22, 0.23, 0.25];
    const ORANGE = [0.96, 0.44, 0.08], HIY = [0.95, 0.85, 0.1], HIO = [1, 0.5, 0.08], CONC = [0.8, 0.78, 0.74], WATER = [0.34, 0.5, 0.66];
    const TYRE = [0.16, 0.16, 0.17], TYRE2 = [0.23, 0.23, 0.24], GUARD = [0.36, 0.42, 0.22], NAVY = [0.13, 0.18, 0.32], VEST = [0.8, 0.16, 0.12], AMBER = [0.96, 0.8, 0.12];
    const TENTS = [[0.93, 0.93, 0.9], [0.84, 0.14, 0.12], [0.22, 0.42, 0.7], [0.9, 0.86, 0.74]];   // canopies: one colour each (white, red, blue, sand)
    const CARS = [[0.93, 0.93, 0.91], [0.76, 0.78, 0.8], [0.86, 0.82, 0.72], [0.66, 0.74, 0.82]];   // light paint only
    const FANS = [[0.92, 0.92, 0.9], [0.84, 0.78, 0.66], [0.5, 0.6, 0.74], [0.62, 0.62, 0.64], [0.72, 0.36, 0.3], [0.36, 0.44, 0.6], [0.78, 0.72, 0.56], [0.42, 0.52, 0.42]];
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const G = (x, z) => scen.get(x, z);
    const P11 = API.p11(scen, gy);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)

    // a point 'ex' beyond the barrier line on 'side' at s: position, ground, the road's direction (rot) and the outward unit vector (ox, oz)
    const pt = (s, side, ex) => { const q = crAt(clamp(s, 2, sMax)), o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: gy(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side }; };
    const hard = (x, z) => excluded(x, z) || naSR(x, z);   // a house, the amphitheatre, the start's masts, the side street
    const mine = [];   // own footprints: [x, z, r]
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    const free = (p, r, dd) => nearDD(p.x, p.z) >= dd && !hard(p.x, p.z) && !taken(p.x, p.z, r) && !people(p.x, p.z, r + 0.3) && rough(p.x, p.z, r) <= 0.6;
    const claim = (p, r) => { mine.push([p.x, p.z, r]); exclPush(p.x, p.z, r); CR.avoid(p.x, p.z, r); return p; };   // (the trees and the crowd keep off it too)
    const people = (x, z, r) => { for (let a = Math.floor((x - r) / 0.8); a <= Math.floor((x + r) / 0.8); a++) for (let b = Math.floor((z - r) / 0.8); b <= Math.floor((z + r) / 0.8); b++) {
      const L = CR.sp.get(a + ',' + b); if (L) for (let k = 0; k < L.length; k += 2) if ((L[k] - x) ** 2 + (L[k + 1] - z) ** 2 < r * r) return true; } return false; };   // the builder's spectators already standing there
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const spot = (sa, sb, side, exs, r, dd) => { for (let s = sa; s <= sb; s += 3) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd)) return claim(p, r); } return null; };
    const ok = (p, dd) => nearDD(p.x, p.z) >= dd && !hard(p.x, p.z) && !people(p.x, p.z, 0.6);
    // two faces of one flat quad (n: roughly its normal)
    const dq = (g, a, b, c, d, col, n) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
      g.quadO(a, b, c, d, col, [m[0] - n[0], m[1], m[2] - n[1]]); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + n[0], m[1], m[2] + n[1]]); };

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col, pose) => { if (nearDD(x, z) < 0.5 || hard(x, z)) return false; return crowdPut(CR, x, gy(x, z), z, fx, fz, { col, staff: true, pose }, 1); };
    const fan = (x, z, fx, fz) => man(x, z, fx, fz, pick(FANS), R() < 0.1 ? 3 : R() < 0.5 ? 0 : 4);
    const marshal = (p, k) => man(p.x, p.z, -p.ox, -p.oz, k % 2 ? HIO : HIY, 0);
    // red and white tape on stakes at 'ex' (0.9 m; the bands 0.5 m long), broken where a house or the side street stands
    const tape = (sa, sb, side, ex) => {
      let a = null;
      for (let s = sa; s <= sb + 0.01; s += 3) { const p = pt(s, side, ex); if (!ok(p, 0.5)) { a = null; continue; }
        P11.trak(() => { const g = G(p.x, p.z); box(g, p.x, p.y - 0.15, p.z, 0.05, 1.1, 0.05, p.rot, STAKE, null, true);   // P11
        if (a) { const L = Math.hypot(p.x - a.x, p.z - a.z), n = Math.max(1, Math.round(L / 0.5));
          for (let k = 0; k < n; k++) { const u = k / n, v = (k + 1) / n, P = (t, h) => [a.x + (p.x - a.x) * t, a.y + (p.y - a.y) * t + h, a.z + (p.z - a.z) * t];
            dq(g, P(u, 0.82), P(v, 0.82), P(v, 0.9), P(u, 0.9), k % 2 ? WHITE : RED, [p.ox, p.oz]); } }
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
    const steelRow = (sa, sb, side, ex) => { for (let s = sa; s <= sb; s += 2.56) { const p = pt(s, side, ex); if (ok(p, 0.4) && !taken(p.x, p.z, 1.2)) steelFence(p); } };
    const plastic = P11('voda', (p, k) => { const g = G(p.x, p.z), c = k % 2 ? WHITE : RED; box(g, p.x, lowY(p, 0.8) - 0.03, p.z, 1.96, 0.55, 0.5, p.rot, c, null, true); box(g, p.x, p.y + 0.5, p.z, 1.96, 0.3, 0.3, p.rot, c, lite(c, 1.05), true); });   // water-filled barrier, red and white in turn   // P11
    const plasticRow = (sa, n, side, ex) => { for (let k = 0; k < n; k++) { const p = pt(sa + k * 2.05, side, ex); if (ok(p, 0.4)) plastic(p, k); } };
    const trafficCone = P11('stozec_kul', (p) => { const g = G(p.x, p.z); box(g, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.15, 0.68, 6, ORANGE, ORANGE, 0); cyl(g, p.x, p.y + 0.3, p.z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); });   // P11
    const conesRow = (sa, n, side, ex, step) => { for (let k = 0; k < n; k++) { const p = pt(sa + k * step, side, ex); if (ok(p, 0.3)) trafficCone(p); } };
    const canopy = P11('sotor', (p, col) => {   // 3 m x 3 m canopy in one colour on four legs   // P11
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.3, 3.06, p.rot, col, null, true); cone(g, p.x, p.y + 2.38, p.z, 2.16, 0.85, 4, col, lite(col, 1.12), p.rot + PI / 4);
    });   // P11
    const table = P11('miza_zl', (p) => { const g = G(p.x, p.z); box(g, p.x, p.y + 0.7, p.z, 1.8, 0.05, 0.75, p.rot, WHITE, null, true); for (const d of [-0.8, 0.8]) box(g, p.x + p.tx * d, p.y, p.z + p.tz * d, 0.05, 0.7, 0.6, p.rot, POLE, null, true); });   // P11
    const tank = P11('trdno', (p) => { const g = G(p.x, p.z), y = lowY(p, 0.6); box(g, p.x, y - 0.02, p.z, 1.1, 0.14, 1.1, p.rot, STEEL, null, true); box(g, p.x, y + 0.12, p.z, 1.0, 1.0, 1.0, p.rot, lite(WATER, 1.4), WHITE, true); });   // a water tank on its pallet   // P11
    const toilet = P11('wc_kul', (p, col) => {   // portable toilet, door towards the road   // P11
      const g = G(p.x, p.z), y = lowY(p, 0.6) - 0.03, r = Math.atan2(-p.oz, -p.ox);
      box(g, p.x, y, p.z, 1.15, 2.2 + p.y - y, 1.15, r, col, null, true); box(g, p.x, p.y + 2.2, p.z, 1.26, 0.1, 1.26, r, WHITE, null, true);
      box(g, p.x - p.ox * 0.58, p.y + 0.12, p.z - p.oz * 0.58, 0.04, 1.85, 0.72, r, lite(col, 1.25), null, true);
    });   // P11
    const car = (p, rot, col, kind) => parkedCar(G(p.x, p.z), p.x, lowY(p, 1.2) + 0.02, p.z, rot, col, kind);
    const police = (p, rot) => {   // the police car: white, a blue band low along its side, a blue light bar (no lettering, no badge)
      const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, WHITE, 0, undefined, true);
      box(g, p.x, y + 0.36, p.z, 4.25, 0.2, 1.84, rot, [0.11, 0.31, 0.6], null, true); box(g, p.x, y + 1.46, p.z, 0.22, 0.12, 1.1, rot, [0.86, 0.86, 0.9], [0.2, 0.36, 0.9], true);
    };
    const guard = (p, rot) => {   // the National Guard's car: white, an olive band along its side, a red light bar
      const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, WHITE, 5, undefined, true);
      box(g, p.x, y + 0.6, p.z, 4.65, 0.2, 1.94, rot, GUARD, null, true); box(g, p.x, y + 1.5, p.z, 0.22, 0.12, 1.1, rot, [0.86, 0.86, 0.9], [0.86, 0.14, 0.1], true);
    };
    const rescue = (p, rot) => {   // the Civil Protection's ambulance: red, a yellow band at the sills of the windows, a light bar (no lettering)
      const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, [0.84, 0.1, 0.08], 4, undefined, true);
      box(g, p.x, y + 1.84, p.z, 0.22, 0.13, 1.2, rot, [0.9, 0.9, 0.92], [0.3, 0.45, 0.9], true); box(g, p.x, y + 0.9, p.z, 4.5, 0.18, 1.93, rot, AMBER, null, true);
    };
    const crew = (p) => man(p.x, p.z, -p.ox, -p.oz, VEST, 0);   // the ambulance's crew: navy with a red vest (the shirt: the vest)
    // a stack of four old tyres (0.62 m across, 0.88 m high); tyres: a wall of stacks on the outside of a corner, one or two deep
    const tyreStack = P11('gume', (p, y) => { const g = G(p.x, p.z); for (let k = 0; k < 4; k++) cyl(g, p.x, y + k * 0.22, p.z, 0.31, 0.215, 8, k % 2 ? TYRE2 : TYRE, TYRE2); });   // P11
    const tyres = (sa, sb, side, ex, deep) => { let n = 0;
      for (let r = 0; r < deep; r++) for (let s = sa + r * 0.32; s <= sb; s += 0.64) { const p = pt(s, side, ex + r * 0.6);
        if (!ok(p, 0.4) || taken(p.x, p.z, 0.3) || rough(p.x, p.z, 0.3) > 0.4) continue; claim(p, 0.32); tyreStack(p, lowY(p, 0.31) - 0.02); n++; }
      return n; };
    // the outside of the bend at s (the side the road turns away from)
    const outside = (s) => { const a = crAt(s - 10), ax = a.tx, az = a.tz, nx = a.nx, nz = a.nz, b = crAt(s + 10); return (b.tx - ax) * nx + (b.tz - az) * nz > 0 ? -1 : 1; };
    // a plain red flag on a 5.5 m pole (no emblem)
    const flag = P11('zastava_kul', (p) => { if (!ok(p, 0.5) || taken(p.x, p.z, 0.3)) return; claim(p, 0.3); const g = G(p.x, p.z), H = 5.5; box(g, p.x, p.y - 0.1, p.z, 0.07, H + 0.1, 0.07, p.rot, POLE, null, true);   // P11
      const A = (u, h) => [p.x + p.tx * u, p.y + h, p.z + p.tz * u]; dq(g, A(0.05, H - 0.05), A(1.55, H - 0.12), A(1.55, H - 1.02), A(0.05, H - 0.95), RED, [p.ox, p.oz]); });   // P11
    const scaffold = P11('trdno', (p) => {   // a camera scaffold: a 3 m deck with a rail, the camera on its stand, its operator   // P11
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.2) - 0.05, H = 3 + p.y - y;
      for (const [u, v] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.07, H + 1.05, 0.07, p.rot, STEEL, null, true);
      box(g, p.x, y + H, p.z, 2.2, 0.1, 2.2, p.rot, [0.56, 0.47, 0.34], null, true); box(g, p.x, y + H * 0.5, p.z, 2.07, 0.06, 2.07, p.rot, STEEL, null, true);
      for (const [u, v, a, b] of [[0, -1, 2.07, 0.05], [0, 1, 2.07, 0.05], [1, 0, 0.05, 2.07], [-1, 0, 0.05, 2.07]]) box(g, p.x + u * c - v * s, y + H + 1.0, p.z + u * s + v * c, a, 0.05, b, p.rot, STEEL, null, true);
      const kx = p.x - p.ox * 0.6, kz = p.z - p.oz * 0.6; box(g, kx, y + H + 0.1, kz, 0.07, 1.3, 0.07, p.rot, DARK, null, true); box(g, kx, y + H + 1.4, kz, 0.3, 0.26, 0.55, Math.atan2(-p.oz, -p.ox) + PI / 2, [0.3, 0.31, 0.34], null, true);
      crowdPut(CR, p.x + p.ox * 0.25, y + H + 0.1, p.z + p.oz * 0.25, -p.ox, -p.oz, { col: [0.3, 0.4, 0.6], staff: true, pose: 0 }, 1);
    });   // P11
    const pennants = (sa, sb, side, ex) => {   // a string of plain red and white pennants on two poles (no emblem)
      const a = pt(sa, side, ex), b = pt(sb, side, ex); if (!ok(a, 0.5) || !ok(b, 0.5)) return;
      const g = G(a.x, a.z), H = 3.4; for (const p of [a, b]) box(g, p.x, p.y - 0.1, p.z, 0.06, H + 0.1, 0.06, p.rot, POLE, null, true);
      const L = Math.hypot(b.x - a.x, b.z - a.z), n = Math.max(2, Math.round(L / 0.7));
      for (let k = 0; k < n; k++) { const u = (k + 0.15) / n, v = (k + 0.85) / n, sag = (t) => -0.5 * 4 * t * (1 - t), P = (t, h) => [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t + H + sag(t) + h, a.z + (b.z - a.z) * t];
        const m = (u + v) / 2, A = P(u, 0), B = P(v, 0), C = P(m, -0.45); dq(g, A, B, C, C, k % 2 ? WHITE : RED, [a.ox, a.oz]); }
    };
    const toilets = (sa, n, side, ex) => { for (let k = 0; k < n; k++) { const p = pt(sa + k * 1.32, side, ex); if (free(p, 0.6, 1.5)) { claim(p, 0.55); toilet(p, [0.3, 0.52, 0.66]); } } };
    const rowsOf = (sa, sb, side, ex, rows, dens) => { let n = 0;   // spectators in rows behind a fence at 'ex', facing the road
      for (let s = sa; s < sb; s += 1.05) for (let r = 0; r < rows; r++) { if (R() > dens - r * 0.12) continue;
        const p = pt(s + (R() - 0.5) * 0.4, side, ex + r * 1.05 + (R() - 0.5) * 0.3); if (taken(p.x, p.z, 0.3)) continue; if (fan(p.x, p.z, -p.ox, -p.oz)) n++; }
      return n; };
    // the side with more free ground beyond the barrier between sa and sb
    const roomier = (sa, sb, ex) => { let a = 0, b = 0; for (let s = sa; s <= sb; s += 6) { const p = pt(s, 1, ex), q = pt(s, -1, ex); a += ok(p, ex * 0.6) ? 1 : 0; b += ok(q, ex * 0.6) ? 1 : 0; } return a >= b ? 1 : -1; };
    // a post: the official vehicle parallel to the road, two marshals, cones at the barrier
    const post = (s, side, kind) => {
      const p = spot(s - 12, s + 24, side, [4.2, 5.4, 6.6], 2.4, 3); if (!p) return;
      const rot = p.rot + (R() < 0.5 ? PI : 0); if (kind === 1) police(p, rot); else if (kind === 2) rescue(p, rot); else if (kind === 3) guard(p, rot); else car(p, rot, pick(CARS), R() < 0.6 ? 5 : 0);
      if (kind === 2) { crew(pt(p.s + 4, side, 1.6)); crew(pt(p.s + 5.2, side, 2.3)); } else { marshal(pt(p.s + 4, side, 1.6), 0); if (kind) marshal(pt(p.s + 5.3, side, 2.1), 1); }
      conesRow(p.s - 6, 3, side, 0.5, 2.6);
    };

    /* ---- the start (d -110 .. 140: the builder's white walls and catch fence, its crowd): behind the line the Guard, the police and the
       ambulance, a red flag either side, cones where the paddock meets the road, the marshals; C: the officials' canopies, toilets,
       water-filled barriers, pennants ---- */
    {
      const sd = roomier(S(-110), S(-20), 6);
      if (full) { for (let k = 0, s = S(-104); k < 4; k++) { const p = spot(s, s + 12, sd, [6, 8, 10], 2.3, 3.5); if (!p) continue; canopy(p, TENTS[k % TENTS.length]);
          const q = pt(p.s, sd, 5.0 - 3.2); if (k === 0 && free(q, 0.6, 1.2)) { claim(q, 0.6); table(q); } if (k === 1) { const w = pt(p.s + 2.4, sd, 9); if (free(w, 0.7, 3)) { claim(w, 0.7); tank(w); } } s = p.s + 4.6; }
        toilets(S(-118), 3, sd, 4.4); plasticRow(S(-30), 4, -sd, 0.8); pennants(S(60), S(84), 1, 1.4); pennants(S(60), S(84), -1, 1.4); }
      post(S(-84), sd, 3); post(S(-40), sd, 2); if (town) post(S(-60), -sd, 1);
      if (town) { flag(pt(S(-14), 1, 1.6)); flag(pt(S(-14), -1, 1.6)); }
      conesRow(S(-24), 4, 1, 0.5, 3); conesRow(S(-24), 4, -1, 0.5, 3);
      for (let k = 0; k < 3; k++) marshal(pt(S(-8 + k * 6), sd, 1.7), k);
    }

    /* ---- towards the amphitheatre and round it (d 160 .. 620): tape either side on the open ground by the arena, tyres on the outside of
       the sharp bend at the side street (d ~515), cones and marshals there; C: steel fences with spectators, water-filled barriers, a camera
       scaffold and a canopy ---- */
    {
      if (full) { for (const side of [-1, 1]) steelRow(S(380), S(470), side, 0.9); rowsOf(S(384), S(466), 1, 2.0, 1, 0.45); rowsOf(S(384), S(466), -1, 2.0, 1, 0.4);
        for (const side of [-1, 1]) plasticRow(S(500), 6, side, 0.8); for (const side of [-1, 1]) steelRow(S(545), S(600), side, 0.9);
        const sc = spot(S(420), S(470), -1, [5, 7, 9], 1.6, 3); if (sc) scaffold(sc); const p = spot(S(560), S(610), 1, [5.5, 7.5], 2.3, 3); if (p) canopy(p, TENTS[2]); }
      else { tape(S(380), S(470), 1, 1.0); tape(S(380), S(470), -1, 1.0); }
      if (town) { const o = outside(S(515)); tyres(S(500), S(530), o, 0.7, 2); flag(pt(S(536), o, 1.8)); }
      marshal(pt(S(512), 1, 1.8), 0); if (town) marshal(pt(S(520), -1, 1.8), 1); conesRow(S(490), 4, 1, 0.5, 2.5);
    }

    /* ---- the town (d 620 .. 1430): tape where the streets meet the road, marshals at the crossings, tyres on the outside of the two sharp
       bends (d ~625, ~778), a red flag at the main crossing; the police at the northern way out (B: the Guard); C: water-filled barriers at
       the crossings, a steel fence with spectators on the square by the park, pennants ---- */
    {
      for (const d of [630, 778, 1000, 1200]) for (const side of [-1, 1]) {
        if (full) plasticRow(S(d - 4), 3, side, 0.8); tape(S(d - 10), S(d + 10), side, town ? 2.2 : 1.0);
        if (d === 778 || R() < 0.5) marshal(pt(S(d + 6), side, 1.8), side > 0 ? 0 : 1);
      }
      if (town) for (const d of [625, 778]) { const o = outside(S(d)); tyres(S(d - 12), S(d + 12), o, 0.7, d === 778 ? 2 : 1); }
      if (town) flag(pt(S(790), outside(S(778)), 2.6));
      if (full) { steelRow(S(680), S(720), 1, 0.9); rowsOf(S(684), S(716), 1, 2.0, 1, 0.4); steelRow(S(770), S(790), -1, 3.2); for (const side of [-1, 1]) pennants(S(760), S(796), side, 1.4); }
      post(S(1420), roomier(S(1410), S(1440), 5), town ? 1 : 3);
    }

    /* ---- the regional road between the fields (d 1500 .. the finish): a post every ~700 m on alternating sides (the Guard, a marshal's
       car; the ambulance halfway), a stretch of tape either side of each ---- */
    {
      let side = 1;
      for (let d = 1900, k = 0; d < dFin - 160; d += 690, k++, side = -side) {
        post(S(d), side, k === 2 ? 2 : k % 2 ? 0 : 3); tape(S(d - 30), S(d + 40), side, 1.2); tape(S(d - 10), S(d + 20), -side, 1.2);
      }
    }

    /* ---- the finish (dFin - 100 .. the road's end): the builder's walls; at the line a marshal with the flag, after it the police, the
       ambulance and the Guard, the marshals, a red flag either side, cones; C: the flag marshal on a concrete block, canopies, toilets, a
       camera scaffold ---- */
    {
      const sd = roomier(S(dFin + 10), Math.min(sMax, S(dFin + 60)), 6);
      const b = pt(S(dFin + 3), sd, full ? 0.9 : 1.3);
      if (ok(b, 0.5)) { if (full) box(G(b.x, b.z), b.x, lowY(b, 0.8) - 0.05, b.z, 1.9, 0.82, 0.62, b.rot, CONC, lite(CONC, 1.06), true);
        crowdPut(CR, b.x, (full ? lowY(b, 0.8) + 0.77 : b.y), b.z, -b.ox * 0.6 - b.tx * 0.8, -b.oz * 0.6 - b.tz * 0.8, { col: HIY, staff: true, pose: 5 }, 1); }
      post(Math.min(sMax - 20, S(dFin + 20)), -sd, town ? 1 : 3); post(Math.min(sMax - 20, S(dFin + 44)), -sd, 2); if (town) post(Math.min(sMax - 20, S(dFin + 30)), sd, 3);
      if (town) { flag(pt(S(dFin + 8), 1, 1.6)); flag(pt(S(dFin + 8), -1, 1.6)); }
      if (full) { for (let k = 0, s = S(dFin + 12); k < 3; k++) { const p = spot(s, Math.min(sMax, s + 14), sd, [6, 8], 2.3, 3.5); if (p) { canopy(p, TENTS[(k + 1) % TENTS.length]); s = p.s + 4.6; } }
        toilets(Math.min(sMax - 10, S(dFin + 50)), 2, sd, 4.4); const sc = spot(S(dFin - 40), S(dFin - 10), -sd, [5.5, 7.5], 1.6, 3); if (sc) scaffold(sc); }
      for (let k = 0; k < 5; k++) marshal(pt(Math.min(sMax, S(dFin + 16 + k * 1.6)), sd, 1.8 + (k % 2) * 0.9), k);
      conesRow(S(dFin + 8), 3, 1, 0.5, 2.4); conesRow(S(dFin + 8), 3, -1, 0.5, 2.4);
    }
  };
  dan.look = 'B';   // decided 9. 12. 2026 (Decisions page, #1621): B
})();
