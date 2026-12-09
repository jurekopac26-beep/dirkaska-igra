/* Los Caracoles: the race day beside the road (World.ext.caracolesDan, called by the builder in js/world-caracoles.js after the spectators).
   As this road is set out on the day it is closed for a road race up to Portillo (the public reports of that day and the rules, see
   docs/proge/caracoles-dan-dirke.md): the road closed at both ends with striped barriers, orange and white drums, cones and orange signs, white
   official pick-ups with orange beacons, marshals in hi-vis vests (the flag at the curves), a white ambulance at the start, yellow hazard tape
   on stakes in front of the spectators, canopies and portable toilets at the start and the finish; in the full option the supply points on
   the climb (a white canopy, a table with water, two helpers, a pick-up), steel crowd barriers along the last metres to the finish line, food
   and drink under canopies past it and the organiser's coaches and lorry parked beyond. No lettering, no emblems, no extra spectators.
   Everything is static scenery in the builder's chunks (no new material, no new draw call) and stands at or beyond the barrier line: out of
   the cars' reach, nothing collides. The people go into the builder's instanced crowd as staff. Own random stream: the builder's is not drawn
   from.

   The option (A modest, B medium, C full) comes from the address (?dd=a|b|c, ?dd=0 none); without it nothing is built until the decision
   (docs/vprasanja.md, dd-caracoles) is approved: then OK = true and the recommended option is the default. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { TAU, box, parkedCar, clamp, cone, crAt, crowdPut, cyl, rng } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  const OK = true, RECOMMENDED = 'c';   // (dd-caracoles approved: C, full, 9. 12. 2026)
  const option = () => { let q = null; try { q = new URLSearchParams(location.search).get('dd'); } catch (e) { q = null; }
    q = q ? q.toLowerCase() : q; if (q === 'a' || q === 'b' || q === 'c') return q; if (q === '0') return null; return OK ? RECOMMENDED : null; };

  World.ext = World.ext || {};
  World.ext.caracolesDan = function (K, fn) {
    const opt = option(); if (!opt) return null;
    const L = opt === 'a' ? 1 : opt === 'b' ? 2 : 3;
    const R = rng(2999), { scen, sStart, sFin, CR, galAt, exclPush } = K, gy = fn.gy, near = fn.near, slope = fn.slope, PI = Math.PI;
    const sMax = (K.N - 3) * T.ds;
    const WHITE = [0.93, 0.93, 0.9], ORANGE = [0.96, 0.42, 0.06], STEEL = [0.66, 0.68, 0.7], POLE = [0.5, 0.5, 0.52], DARK = [0.2, 0.21, 0.23];
    const HIY = [0.95, 0.85, 0.1], HIO = [1, 0.5, 0.08], TAPE = [0.98, 0.84, 0.08], GLASS = [0.13, 0.16, 0.21], WATER = [0.5, 0.72, 0.9];
    const HELP = [[0.9, 0.9, 0.88], [0.2, 0.36, 0.7]];   // the helpers at the tables: plain white and blue shirts
    const TENTS = [[0.92, 0.92, 0.9], [0.16, 0.32, 0.7], [0.8, 0.16, 0.14]];   // canopies: one colour each (white, blue, red)
    const WC = [[0.24, 0.5, 0.7], [0.56, 0.6, 0.64]];
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const G = (x, z) => scen.get(x, z);

    // a point 'ex' beyond the barrier line on 'side' at s: position, ground, the road's direction (rot) and the outward unit vector (ox, oz)
    const pt = (s, side, ex) => { const q = crAt(clamp(s, 2, sMax)), o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: gy(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side }; };
    const hard = (x, z) => { for (const e of K.excl) { if (K.crSoft.has(e)) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };   // a landmark stands here
    const crowd = (x, z, r) => { for (const e of CR.circ) { const dx = x - e.x, dz = z - e.z, rr = e.r + r; if (dx * dx + dz * dz < rr * rr) return true; } return false; };   // the spectators stand here
    const inGal = (s) => { for (let d = -14; d <= 14; d += 7) { const i = T.idx(clamp(s + d, 0, sMax)); if (galAt[i]) return true; } return false; };
    const onBridge = (s) => (K.bridges || []).some(([a, b]) => s > sStart + a - 12 && s < sStart + b + 12);
    const mine = [];   // own footprints: [x, z, r]
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    const ok = (p, dd) => near(p.x, p.z).dd >= dd && !hard(p.x, p.z) && !inGal(p.s) && !onBridge(p.s);   // off the road, no landmark, no gallery, no bridge
    // free ground for a thing of radius r: as ok, none of ours, no spectators, level enough
    const free = (p, r, dd, maxRough) => ok(p, dd) && !taken(p.x, p.z, r) && !crowd(p.x, p.z, r) && rough(p.x, p.z, r) <= (maxRough == null ? 0.7 : maxRough) && slope(p.x, p.z) < 0.6;
    const claim = (p, r) => { mine.push([p.x, p.z, r]); if (r > 0.9) exclPush(p.x, p.z, r + 0.5); return p; };   // (the plants and the stones keep off the big things)
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    // the first free place for a thing of radius r between sa and sb on 'side', tried at the offsets exs
    const spot = (sa, sb, side, exs, r, dd, maxRough) => { for (let s = sa; s <= sb; s += 3) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd, maxRough)) return claim(p, r); } return null; };
    // two faces of one flat quad (n: roughly its normal)
    const dq = (g, a, b, c, d, col, n, cols) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
      g.quadO(a, b, c, d, col, [m[0] - n[0], m[1], m[2] - n[1]], null, cols); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + n[0], m[1], m[2] + n[1]], null, cols); };

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col, pose) => { if (near(x, z).dd < 0.5) return false; return crowdPut(CR, x, gy(x, z), z, fx, fz, { col, staff: true, pose }, 1); };
    const marshal = (p, k, flag) => (ok(p, 0.5) && !crowd(p.x, p.z, 0.4) ? man(p.x, p.z, -p.ox, -p.oz, k % 2 ? HIO : HIY, flag ? 5 : 0) : false);
    const drum = (p) => { const g = G(p.x, p.z), y = p.y - 0.03;   // a traffic drum: orange with two white bands, about 0.9 m
      cyl(g, p.x, y, p.z, 0.29, 0.9, 7, ORANGE, ORANGE, 0.27); cyl(g, p.x, y + 0.24, p.z, 0.295, 0.13, 7, WHITE, WHITE, 0.29); cyl(g, p.x, y + 0.56, p.z, 0.285, 0.13, 7, WHITE, WHITE, 0.28); };
    const trafficCone = (p) => { const g = G(p.x, p.z); box(g, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.15, 0.68, 6, ORANGE, ORANGE, 0); cyl(g, p.x, p.y + 0.3, p.z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); };
    // a striped barrier (orange and white boards on two trestles), 'len' m long, across 'rot' (its boards along rot + 90°)
    const barrier = (x, z, rot, len) => { const g = G(x, z), y = gy(x, z) - 0.03, ux = -Math.sin(rot), uz = Math.cos(rot), n = 6, sw = len / n;
      for (const d of [-len / 2 + 0.2, len / 2 - 0.2]) { const px = x + ux * d, pz = z + uz * d; box(g, px, y, pz, 0.6, 1.05, 0.06, rot, POLE, null, true); box(g, px, y, pz, 0.06, 1.05, 0.6, rot, POLE, null, true); }
      for (const h of [0.55, 0.92]) for (let k = 0; k < n; k++) { const d = -len / 2 + sw * (k + 0.5), px = x + ux * d, pz = z + uz * d; box(g, px, y + h, pz, 0.04, 0.2, sw, rot, (k + (h > 0.7 ? 1 : 0)) % 2 ? WHITE : ORANGE, null, false); } };
    const sign = (p, rot) => { const g = G(p.x, p.z), y = p.y - 0.05, fx = Math.cos(rot), fz = Math.sin(rot), ux = -fz, uz = fx, h = 1.75, a = 0.52;   // an orange diamond on a post, no lettering
      box(g, p.x, y, p.z, 0.06, h + 0.1, 0.06, rot, POLE, null, true);
      const c = [p.x + fx * 0.04, y + h, p.z + fz * 0.04], P = (u, v) => [c[0] + ux * u, c[1] + v, c[2] + uz * u];
      dq(g, P(0, -a - 0.05), P(a + 0.05, 0), P(0, a + 0.05), P(-a - 0.05, 0), DARK, [-fx * 0.02, -fz * 0.02]);
      const c2 = [c[0] + fx * 0.012, c[1], c[2] + fz * 0.012], Q = (u, v) => [c2[0] + ux * u, c2[1] + v, c2[2] + uz * u];
      dq(g, Q(0, -a), Q(a, 0), Q(0, a), Q(-a, 0), ORANGE, [fx, fz]); };
    // a white official pick-up with an orange beacon on its cab
    const pickup = (p, rot) => { const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z), c = Math.cos(rot), s = Math.sin(rot); parkedCar(g, p.x, y, p.z, rot, WHITE, 5);
      box(g, p.x + c * 0.25, y + 1.57, p.z + s * 0.25, 0.22, 0.12, 1.0, rot, ORANGE, lite(ORANGE, 1.1), true); };
    // the ambulance: a white van, a red band round it, a red light bar
    const ambulance = (p, rot) => { const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, WHITE, 4);
      box(g, p.x, y + 1.82, p.z, 0.22, 0.13, 1.2, rot, [0.86, 0.12, 0.1], null, true); box(g, p.x, y + 0.78, p.z, 4.62, 0.18, 1.94, rot, [0.84, 0.14, 0.1], null, true); };
    const canopy = (p, col) => {   // 3 m x 3 m canopy in one colour on four legs
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.3, 3.06, p.rot, col, null, true); cone(g, p.x, p.y + 2.38, p.z, 2.16, 0.85, 4, col, lite(col, 1.12), p.rot + PI / 4); };
    const toilet = (p, col) => {   // portable toilet, door towards the road
      const g = G(p.x, p.z), y = lowY(p, 0.6) - 0.03, r = Math.atan2(-p.oz, -p.ox);
      box(g, p.x, y, p.z, 1.15, 2.2 + p.y - y, 1.15, r, col, null, true); box(g, p.x, p.y + 2.2, p.z, 1.26, 0.1, 1.26, r, WHITE, null, true);
      box(g, p.x - p.ox * 0.58, p.y + 0.12, p.z - p.oz * 0.58, 0.04, 1.85, 0.72, r, lite(col, 1.25), null, true); };
    // a trestle table, its long side along rot: water containers and boxes on it
    const table = (x, z, rot) => { const g = G(x, z), c = Math.cos(rot), s = Math.sin(rot), y = Math.min(gy(x + c, z + s), gy(x - c, z - s), gy(x, z)) - 0.04, top = gy(x, z) + 0.72;
      for (const u of [-0.95, 0.95]) box(g, x + u * c, y, z + u * s, 0.06, top - y, 0.7, rot, POLE, null, true);
      box(g, x, top, z, 2.3, 0.05, 0.8, rot, WHITE, null, true);
      for (const [u, col] of [[-0.78, WATER], [-0.3, WATER], [0.22, WHITE], [0.74, WATER]]) box(g, x + u * c, top + 0.05, z + u * s, 0.34, 0.3, 0.42, rot, col, lite(col, 1.1), true); };
    // a supply point: a white canopy, the table at its edge towards the road, two helpers behind it
    const supply = (p, k) => { canopy(p, TENTS[0]); table(p.x - p.ox * 0.95, p.z - p.oz * 0.95, p.rot);
      for (const u of [-0.65, 0.65]) man(p.x + p.tx * u, p.z + p.tz * u, -p.ox, -p.oz, HELP[(k + (u > 0 ? 1 : 0)) % 2], 0); };
    // the organiser's coach (white, one plain band, a row of windows) and lorry (a white cab, a grey box): no lettering; front along rot
    const coach = (p, rot, band) => { const g = G(p.x, p.z), c = Math.cos(rot), s = Math.sin(rot), y = p.y0;
      for (const u of [-3.7, 3.4]) box(g, p.x + u * c, y, p.z + u * s, 1.0, 1.0, 2.58, rot, DARK, null, true);
      box(g, p.x, y + 0.38, p.z, 11.6, 2.75, 2.5, rot, WHITE, lite(WHITE, 1.05), true); box(g, p.x, y + 1.02, p.z, 11.64, 0.24, 2.54, rot, band, null, true);
      box(g, p.x, y + 1.6, p.z, 11.66, 0.85, 2.56, rot, GLASS, null, true); };
    const lorry = (p, rot) => { const g = G(p.x, p.z), c = Math.cos(rot), s = Math.sin(rot), y = p.y0, at = (u) => [p.x + u * c, p.z + u * s];
      for (const u of [-3.2, -2.1, 2.9]) { const q = at(u); box(g, q[0], y, q[1], 0.95, 0.95, 2.5, rot, DARK, null, true); }
      { const q = at(-1.25); box(g, q[0], y + 0.85, q[1], 6.6, 2.65, 2.5, rot, [0.8, 0.81, 0.83], [0.88, 0.89, 0.9], true); }
      { const q = at(3.3); box(g, q[0], y + 0.5, q[1], 2.1, 2.1, 2.4, rot, WHITE, lite(WHITE, 1.05), true); }
      { const q = at(4.2); box(g, q[0], y + 1.5, q[1], 0.36, 0.85, 2.3, rot, GLASS, null, true); } };

    /* ---- groups ---- */
    // yellow hazard tape on thin stakes at 'ex' beyond the barrier line, 1 m high (in front of the spectators)
    const tape = (sa, sb, side, ex) => { let a = null;
      for (let s = Math.max(4, sa); s <= Math.min(sMax, sb) + 0.01; s += 3) { const p = pt(s, side, ex); if (!ok(p, 0.4)) { a = null; continue; }
        const g = G(p.x, p.z); box(g, p.x, p.y - 0.1, p.z, 0.04, 1.12, 0.04, p.rot, POLE, null, true);
        if (a && Math.abs(a.y - p.y) < 1.2) dq(g, [a.x, a.y + 0.94, a.z], [p.x, p.y + 0.94, p.z], [p.x, p.y + 1.01, p.z], [a.x, a.y + 1.01, a.z], TAPE, [p.ox, p.oz]);
        a = p; } };
    // steel crowd barriers (2.5 m frames: two rails and three bars between posts, 1.1 m high) at 'ex' beyond the barrier line; their count
    const fence = (sa, sb, side, ex) => { let a = null, m = 0;
      for (let s = Math.max(4, sa); s <= Math.min(sMax, sb) + 0.01; s += 2.5) { const p = pt(s, side, ex); if (!ok(p, 0.4)) { a = null; continue; }
        const g = G(p.x, p.z); box(g, p.x, p.y - 0.1, p.z, 0.05, 1.22, 0.05, p.rot, STEEL, null, true);
        if (a && Math.abs(a.y - p.y) < 1.0) { const n = [p.ox, p.oz], Q = (f, h) => [a.x + (p.x - a.x) * f, a.y + (p.y - a.y) * f + h, a.z + (p.z - a.z) * f];
          dq(g, Q(0, 1.04), Q(1, 1.04), Q(1, 1.1), Q(0, 1.1), STEEL, n); dq(g, Q(0, 0.2), Q(1, 0.2), Q(1, 0.26), Q(0, 0.26), STEEL, n);
          for (const f of [0.25, 0.5, 0.75]) dq(g, Q(f - 0.008, 0.26), Q(f + 0.008, 0.26), Q(f + 0.008, 1.04), Q(f - 0.008, 1.04), STEEL, n); m++; }
        a = p; } return m; };
    // the builder's car park at Portillo (cars and lorries in two rows round padF, not in the exclusions): is the point among them
    const inPark = (x, z) => { const f = K.padF, h = T.hd[f.i], c = Math.cos(h), sn = Math.sin(h), dx = x - f.x, dz = z - f.z; return Math.abs(dx * c + dz * sn) < 22 && Math.abs(dz * c - dx * sn) < 9; };
    // level ground for a long vehicle ('half' its half length along the road) between sa and sb on 'side', clear of the car park; y0: where it stands
    const lot = (sa, sb, side, exs, half) => { for (let s = sa; s <= sb; s += 4) for (const ex of exs) { const p = pt(s, side, ex); if (!free(p, 2.6, 3, 1.1)) continue;
      const a = [p.x + p.tx * half, p.z + p.tz * half], b = [p.x - p.tx * half, p.z - p.tz * half], ya = gy(a[0], a[1]), yb = gy(b[0], b[1]);
      if (Math.abs(ya - yb) > 0.7 || Math.abs((ya + yb) / 2 - p.y) > 0.5) continue;
      if ([a, b].some(q => near(q[0], q[1]).dd < 3 || hard(q[0], q[1]) || taken(q[0], q[1], 2) || crowd(q[0], q[1], 2)) || [a, [p.x, p.z], b].some(q => inPark(q[0], q[1]))) continue;
      for (const q of [a, [p.x, p.z], b]) { mine.push([q[0], q[1], 2.9]); exclPush(q[0], q[1], 3.4); } p.y0 = Math.min(ya, yb, lowY(p, 1.2)) + 0.02; return p; } return null; };
    const conesRow = (sa, n, side, ex, step) => { for (let k = 0; k < n; k++) { const p = pt(sa + k * step, side, ex); if (ok(p, 0.3)) trafficCone(p); } };
    const drumsRow = (sa, n, side, ex, step) => { for (let k = 0; k < n; k++) { const p = pt(sa + k * step, side, ex); if (ok(p, 0.4) && !taken(p.x, p.z, 0.3)) { drum(p); mine.push([p.x, p.z, 0.3]); } } };
    const vehicles = (sa, n, side, ex, kind) => { let m = 0;
      for (let s = sa, k = 0; k < n * 4 && m < n; k++, s += 6.2) { const p = pt(s, side, ex); if (!free(p, 2.4, 2.6, 0.95)) continue; claim(p, 2.4);
        const rot = p.rot + (R() < 0.5 ? PI : 0); if (kind === 'amb' && m === 0) ambulance(p, rot); else pickup(p, rot); m++; }
      return m; };
    const toilets = (sa, sb, n, side, ex) => { const c = pick(WC); for (let s = sa, m = 0; s < sb && m < n; s += 1.32) { const p = pt(s, side, ex); if (free(p, 0.6, 1.5, 0.6)) { claim(p, 0.55); toilet(p, c); m++; } } };
    const canopies = (sa, sb, n, side, k0, tbl) => { let k = 0; for (let s = sa; k < n && s < sb; k++) { const p = spot(s, sb, side, [5.5, 7.5, 9.5], 2.3, 3, 0.8); if (!p) break; canopy(p, TENTS[(k0 + k) % TENTS.length]);
      if (tbl) table(p.x - p.ox * 0.95, p.z - p.oz * 0.95, p.rot); s = p.s + 4.6; } return k; };
    // the closure across the end of the road (i: its last sample, dir: -1 behind the start, +1 past the finish), d m beyond the end
    const closeEnd = (i, dir, d) => { const x0 = T.px[i] + T.tx[i] * dir * d, z0 = T.pz[i] + T.tz[i] * dir * d, rot = T.hd[i], wid = T.bl[i] + T.br[i];
      const n = Math.max(1, Math.round(wid / 2.6)); for (let k = 0; k < n; k++) { const o = -T.bl[i] + wid * (k + 0.5) / n, x = x0 + T.nx[i] * o, z = z0 + T.nz[i] * o; if (!hard(x, z)) barrier(x, z, rot, wid / n - 0.15); }
      for (const sd of [-1, 1]) { const o = sd * ((sd > 0 ? T.br[i] : T.bl[i]) + 0.6), x = x0 + T.nx[i] * o, z = z0 + T.nz[i] * o; if (!hard(x, z)) drum({ x, z, y: gy(x, z) }); } };
    // the outside of the corner nearest to s (the T.corners' bend: outside is away from its centre)
    const ds = T.ds, outAt = (s) => { let best = null, bd = 1e9; for (const c of T.corners) { const d = Math.abs((c.i0 + c.i1) / 2 * ds - s); if (d < bd) { bd = d; best = c; } } return best && bd < 40 ? { out: best.dir > 0 ? -1 : 1, sa: best.i0 * ds, sb: best.i1 * ds } : null; };

    const n0 = CR.n || 0, made = { supply: 0, at: [], fence: 0, tents: 0, coaches: 0, lorry: 0 };   // what C set out ('at': the supply points, metres from the start)

    /* ---- A: the closures at both ends, the marshals at the start, the checkpoints and the finish, the ambulance at the start ---- */
    {
      // behind the start: the road closed for the race past the trucks held at the lay-by; drums along the grid's shoulders, an orange sign
      closeEnd(0, -1, 4.5);
      drumsRow(Math.max(6, sStart - 60), 6, 1, 0.45, 9); drumsRow(Math.max(6, sStart - 60), 6, -1, 0.45, 9);
      { const p = pt(Math.max(8, sStart - 64), K.padS.sd, 0.9); if (ok(p, 0.5)) sign(p, p.rot); }
      conesRow(sStart - 14, 4, 1, 0.3, 3); conesRow(sStart - 14, 4, -1, 0.3, 3);
      vehicles(sStart - 46, 1, -K.padS.sd, 4.6, 'amb');
      vehicles(Math.max(8, sStart - 92), 1, -K.padS.sd, 4.6);
      for (let k = 0; k < 3; k++) marshal(pt(sStart + 6 + k * 4, k % 2 ? 1 : -1, 1.0), k, k === 1);
      // the checkpoints: a marshal with the flag before the gantry, one past it, cones on the shoulder
      for (const s0 of T.cpS) { const side = T.br[T.idx(s0)] > T.bl[T.idx(s0)] ? 1 : -1;
        marshal(pt(s0 - 30, side, 1.0), 0, true); marshal(pt(s0 + 4, -side, 1.0), 1, false);
        if (L >= 2) { conesRow(s0 - 8, 4, side, 0.3, 3); marshal(pt(s0 + 6, side, 1.4), 1, false); } }
      // past the finish: the slowing-down zone with cones and drums, marshals waving the cars on, the road closed at its end, an official pick-up there
      conesRow(sFin + 6, 4, 1, 0.3, 3); conesRow(sFin + 6, 4, -1, 0.3, 3);
      for (let k = 0; k < 4; k++) marshal(pt(Math.min(sMax, sFin + 10 + k * 5), k % 2 ? 1 : -1, 1.1), k, k === 0);
      closeEnd(K.N - 1, 1, 4.2);
      drumsRow(sMax - 50, 5, -1, 0.45, 9);
      vehicles(sMax - 46, 1, -1, 4.8);
      { const p = pt(sMax - 56, -1, 0.9); if (ok(p, 0.5)) sign(p, p.rot + PI); }
    }

    /* ---- B: yellow tape in front of every crowd, a marshal at the exit of every curve (the flag at every other), canopies and toilets at the start
       and the finish, a second ambulance at the middle checkpoint, an official pick-up at the others ---- */
    if (L >= 2) {
      const ex = 1.7;
      for (const sd of [-1, 1]) { tape(sStart - 70, sStart + 70, sd, ex); if (L < 3) tape(sFin - 70, sFin + 14, sd, ex); }   // (C: steel barriers at the finish, below)
      T.cpS.forEach((s0) => { const side = T.br[T.idx(s0)] > T.bl[T.idx(s0)] ? 1 : -1; tape(s0 - 24, s0 + 20, side, ex); tape(s0 - 20, s0 + 16, -side, ex); });
      (K.def.curves || []).forEach(([d], k) => { const sm = sStart + d; if (k % 3 === 1 || k === 16) for (const sd of [-1, 1]) tape(sm - 22, sm + 22, sd, ex);
        const c = outAt(sm); if (!c) return; marshal(pt(c.sb + 6, c.out, 1.3), k, k % 2 === 0); });
      { const q = T.names.find(n => n.n.startsWith('Curva 17')); if (q) for (const sd of [-1, 1]) tape(sStart + q.d - 60, sStart + q.d + 80, sd, ex); }
      const sdS = -K.padS.sd; canopies(sStart - 40, sStart - 6, 2, sdS, 0); toilets(sStart - 70, sStart - 40, 2, sdS, 4.2);
      made.tents = canopies(sFin + 14, sFin + (L >= 3 ? 74 : 50), L >= 3 ? 4 : 2, -K.padF.sd, 1, L >= 3); toilets(sFin + 30, sFin + 60, 2, -K.padF.sd, 4);   // (C: food and drink on tables under them)
      T.cpS.forEach((s0, k) => { const side = T.br[T.idx(s0)] > T.bl[T.idx(s0)] ? 1 : -1; vehicles(s0 + 12, 1, side, 4.6, k === 1 ? 'amb' : null); });
    }

    /* ---- C: the day of the road race that closes this road (the public reports, docs/proge/caracoles-dan-dirke.md): three supply points on
       the climb, steel barriers along the last metres to the line and past it, the organiser's two coaches and lorry beyond the finish ---- */
    if (L >= 3) {
      for (const f of [0.27, 0.52, 0.77]) { const s0 = sStart + (sFin - sStart) * f; let p = null;
        for (const sd of [1, -1]) { p = spot(s0, s0 + 300, sd, [4.5, 6, 8], 2.3, 3, 0.8); if (p) break; }
        if (!p) continue; supply(p, made.supply++); made.at.push(Math.round(p.s - sStart)); marshal(pt(p.s - 6, p.side, 1.2), made.supply, false); vehicles(p.s + 6, 1, p.side, 4.8); }
      for (const sd of [-1, 1]) made.fence += fence(sFin - 110, sFin + 30, sd, 1.7);
      const sdP = K.padF.sd; let s = sFin + 40;
      for (let k = 0; k < 3; k++) { let p = null; for (const sd of [sdP, -sdP]) { p = lot(s, sMax - 14, sd, [5, 7.5, 10, 13], k < 2 ? 5.6 : 4.4); if (p) break; }
        if (!p) break; if (k < 2) { coach(p, p.rot, TENTS[1 + k]); made.coaches++; } else { lorry(p, p.rot); made.lorry++; } made.at.push(Math.round(p.s - sStart)); s = p.s + 4; }
    }
    return { option: opt, staff: (CR.n || 0) - n0, made };
  };
})();
