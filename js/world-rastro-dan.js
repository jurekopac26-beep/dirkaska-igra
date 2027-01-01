/* Rio do Rastro: the race day beside the road (World.ext.rastroDan, called by buildRastro in js/world-rastro.js after the spectators, before the forest).
   As on the closed-road climbs the road really has (cycling climbs, a running climb; the finish at the top viewpoint): the road closed at both ends with
   orange-and-white barricades and cones, red-and-white tape in front of the spectators the builder already placed, marshals in orange vests, a solid red
   fire-brigade pick-up and a white ambulance with red and orange bands at the start and at the finish, a few plain white canopies. No lettering, no emblems,
   no extra spectators. Everything stands beyond the barrier line on level ground, never on
   the side where the ground falls away. Behind a barrier it is static scenery in the builder's chunks (no new material); where the cars can get to it (K.doseg:
   no barrier near by) the tape, the cones and the barricades are props they knock over (K.props; kinds trak, cone, zapora) and the marshals stand beyond that reach. Own random stream; the builder's is not drawn from.
   Options (docs/vprasanja.md, Odločitve): 'A' as the sources (default), 'B' A with a racing look (steel fences, white bags round the hairpins, flags),
   'C' the least (tape, cones, marshals). The address's rrdan=A|B|C picks one for the pictures (tools/shot.mjs --q). */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { box, parkedCar, clamp, cone, crAt, crowdPut, cyl, rng } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  World.ext.rastroDan = function (K, fn) {
    const q = typeof location !== 'undefined' ? /[?&]rrdan=([ABC])\b/.exec(location.search || '') : null, opt = q ? q[1] : 'A';
    const R = rng(9781), { scen, CR, sStart, sFin } = K, gy = fn.gy, near = fn.near, slope = fn.slope;
    const sMax = (T.N - 3) * T.ds, PI = Math.PI;
    const WHITE = [0.93, 0.93, 0.9], ORANGE = [0.96, 0.44, 0.08], RED = [0.84, 0.1, 0.08], STEEL = [0.66, 0.68, 0.7], POLE = [0.5, 0.5, 0.52];
    const VEST = [1, 0.5, 0.08], BAG = [0.9, 0.9, 0.86];
    const FLAGS = [[0.9, 0.16, 0.12], [0.96, 0.8, 0.14], [0.16, 0.42, 0.86], [0.95, 0.95, 0.95], [0.18, 0.62, 0.34], [1, 0.5, 0.1]];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const G = (x, z) => scen.get(x, z);

    // a point 'ex' beyond the barrier line on 'side' at s: position, ground, the road's direction (rot), the outward unit vector (ox, oz), the road's height
    const pt = (s, side, ex) => { const q = crAt(clamp(s, 2, sMax)), o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: gy(x, z), ry: q.hy, rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side }; };
    const hard = (x, z) => { for (const e of K.excl) { if (K.crSoft.has(e)) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };   // a building, a pad, a crowd's ring
    const mine = [];   // own footprints: [x, z, r]
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    const level = (p) => Math.abs(p.y - p.ry) < 1.2;   // not over the drop (the guardrails' side) nor up the cut
    const ok = (p, dd) => near(p.x, p.z).dd >= dd && level(p) && !hard(p.x, p.z);
    const free = (p, r, dd, maxRough) => ok(p, dd) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= (maxRough == null ? 0.7 : maxRough);
    const claim = (p, r) => { mine.push([p.x, p.z, r]); K.exclPush(p.x, p.z, r + 0.5); return p; };   // (the trees keep off)
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const spot = (sa, sb, side, exs, r, dd, maxRough) => { for (let s = sa; s <= sb; s += 3) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd, maxRough)) return claim(p, r); } return null; };
    const calmer = (sa, sb, ex) => { let a = 0, b = 0; for (let s = sa; s <= sb; s += 6) { const p = pt(s, 1, ex), q = pt(s, -1, ex); a += rough(p.x, p.z, 2.5) + (level(p) ? 0 : 5); b += rough(q.x, q.z, 2.5) + (level(q) ? 0 : 5); } return a <= b ? 1 : -1; };
    // two faces of one flat quad (n: roughly its normal)
    const dq = (g, a, b, c, d, col, n) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
      g.quadO(a, b, c, d, col, [m[0] - n[0], m[1], m[2] - n[1]]); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + n[0], m[1], m[2] + n[1]]); };

    /* ---- the pieces ---- */
    const reach = (p) => K.doseg(T.idx(p.s), p.side);   // how far beyond the barrier line a car can get there (m; 0: held)
    const prop = (kind, p, y, pitch) => K.props.push({ kind, x: p.x, y, z: p.z, yaw: p.rot, col: 0, i: T.idx(p.s), pitch: pitch || 0 });
    // a spot for a person: p itself behind a barrier, else the nearest one along the road the cars cannot reach (null: none within 30 m)
    const varno = (p) => { if (!reach(p) && !K.vDosegu(p.x, p.z)) return ok(p, 0.5) ? p : null;
      for (let d = 0; d <= 30; d += 3) for (const e of d ? [-d, d] : [0]) { const q0 = pt(p.s + e, p.side, 1.3), r = reach(q0), q = r ? pt(p.s + e, p.side, r + 0.5) : q0;
        if (near(q.x, q.z).dd >= 0.5 && Math.abs(q.y - q.ry) < (r ? 4 : 1.2) && !hard(q.x, q.z) && !K.vDosegu(q.x, q.z)) return q; }
      return null; };
    const marshal = (p0) => { const p = varno(p0); if (p) crowdPut(CR, p.x, p.y, p.z, -p.ox, -p.oz, { col: VEST, staff: true, pose: 0 }, 1); };
    // red-and-white tape on thin posts at 1 m (in stretches of 0.5 m colour), broken where the ground falls away or something stands
    const tape = (sa, sb, side, ex) => { let a = null, drv = false;
      for (let s = Math.max(2, sa); s <= Math.min(sMax, sb) + 0.01; s += 2.5) if (reach(pt(s, side, ex)) > 0) drv = true;
      if (drv) { for (let s = Math.max(2, sa); s <= Math.min(sMax, sb) + 0.01; s += 2.5) { const p = pt(s, side, ex); if (!ok(p, 0.3) || taken(p.x, p.z, 0.2)) continue;
        const u = pt(s - 1.25, side, ex), v = pt(s + 1.25, side, ex); prop('trak', p, p.y, clamp(Math.atan2(v.y - u.y, Math.hypot(v.x - u.x, v.z - u.z) || 1), -0.2, 0.2)); } return; }
      for (let s = Math.max(2, sa); s <= Math.min(sMax, sb) + 0.01; s += 2.5) { const p = pt(s, side, ex); if (!ok(p, 0.3) || taken(p.x, p.z, 0.2)) { a = null; continue; }
        const g = G(p.x, p.z); box(g, p.x, p.y - 0.1, p.z, 0.04, 1.12, 0.04, p.rot, POLE, null, true);
        if (a && (p.x - a.x) ** 2 + (p.z - a.z) ** 2 < 9) { const n = 5;
          for (let k = 0; k < n; k++) { const t0 = k / n, t1 = (k + 1) / n, L = (t, h) => [a.x + (p.x - a.x) * t, a.y + (p.y - a.y) * t + h - 0.025 * Math.sin(t * PI), a.z + (p.z - a.z) * t];
            dq(g, L(t0, 0.9), L(t1, 0.9), L(t1, 0.98), L(t0, 0.98), k % 2 ? WHITE : RED, [p.ox, p.oz]); } }
        a = p; }
    };
    // (to K.zidDo metres past the start a concrete wall 0.3 m thick stands on the barrier's line, js/world-rastro.js: the cones and the barricades go behind it)
    const zid = (s) => (K.zidDo != null && s <= sStart + K.zidDo ? 0.42 : 0);
    const trafficCone = (p) => { if (reach(p)) return prop('cone', p, p.y); const g = G(p.x, p.z); box(g, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.15, 0.68, 6, ORANGE, ORANGE, 0); cyl(g, p.x, p.y + 0.3, p.z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); };
    const conesRow = (sa, n, side, ex, step) => { for (let k = 0; k < n; k++) { const p = pt(sa + k * step, side, ex + zid(sa + k * step)); if (ok(p, 0.25)) trafficCone(p); } };
    const barricade = (p) => {   // a sawhorse barricade: a 1.6 m board in orange and white stripes on two A-legs
      if (!ok(p, 0.3)) return; if (reach(p)) return prop('zapora', p, p.y); const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 0.8) - 0.03;
      for (const d of [-0.68, 0.68]) for (const e of [-0.22, 0.22]) box(g, p.x + c * d - s * e, y, p.z + s * d + c * e, 0.05, 0.98 + p.y - y, 0.05, p.rot, WHITE, null, true);
      for (let k = 0; k < 4; k++) { const d = -0.6 + k * 0.4; box(g, p.x + c * d, p.y + 0.72, p.z + s * d, 0.4, 0.24, 0.04, p.rot, k % 2 ? WHITE : ORANGE, null, true); }
    };
    const closure = (s0, step) => { for (const side of [-1, 1]) for (let k = 0; k < 3; k++) barricade(pt(s0 + k * step * 2.2, side, 0.45 + zid(s0 + k * step * 2.2))); conesRow(s0 - step * 4, 4, 1, 0.35, step * 2.5); conesRow(s0 - step * 4, 4, -1, 0.35, step * 2.5); };
    const canopy = (p) => {   // a plain white canopy, 3 m x 3 m on four legs
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.3, 3.06, p.rot, WHITE, null, true); cone(g, p.x, p.y + 2.38, p.z, 2.16, 0.85, 4, WHITE, lite(WHITE, 1.05), p.rot + PI / 4);
    };
    const fire = (p, rot) => {   // the fire brigade's pick-up: solid red, a light bar
      const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, RED, 5, undefined, true);
      box(g, p.x, y + 1.42, p.z, 0.22, 0.12, 1.2, rot, [0.9, 0.9, 0.92], [0.9, 0.2, 0.15], true);
    };
    const ambulance = (p, rot) => {   // the ambulance: a white van with a red band and an orange one, a light bar
      const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, WHITE, 4, undefined, true);
      box(g, p.x, y + 0.78, p.z, 4.5, 0.16, 1.93, rot, RED, null, true); box(g, p.x, y + 0.6, p.z, 4.5, 0.1, 1.93, rot, ORANGE, null, true);
      box(g, p.x, y + 1.84, p.z, 0.22, 0.13, 1.2, rot, [0.9, 0.9, 0.92], [0.9, 0.2, 0.15], true);
    };
    const vehicles = (sa, side, ex, list) => { let m = 0;   // in a row parallel to the road
      for (let s = sa, k = 0; k < list.length * 4 && m < list.length; k++, s += 6.2) { const p = pt(s, side, ex); if (!free(p, 2.4, 2.6, 0.95)) continue; claim(p, 2.4);
        list[m](p, p.rot + (R() < 0.5 ? PI : 0)); m++; }
      return m; };
    // option B only
    const steelFence = (p) => { const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = p.y - 0.03;
      box(g, p.x, y + 1.05, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true); box(g, p.x, y + 0.18, p.z, 2.5, 0.05, 0.05, p.rot, STEEL, null, true);
      for (const d of [-1.22, 1.22]) { box(g, p.x + c * d, y, p.z + s * d, 0.05, 1.1, 0.05, p.rot, STEEL, null, true); box(g, p.x + c * d * 0.8, y, p.z + s * d * 0.8, 0.06, 0.05, 0.6, p.rot, STEEL, null, true); }
      for (let k = -3; k <= 3; k++) { const d = k * 0.3, x0 = p.x + c * (d - 0.02), z0 = p.z + s * (d - 0.02), x1 = p.x + c * (d + 0.02), z1 = p.z + s * (d + 0.02);
        dq(g, [x0, y + 0.2, z0], [x1, y + 0.2, z1], [x1, y + 1.06, z1], [x0, y + 1.06, z0], STEEL, [p.ox, p.oz]); } };
    const steelRow = (sa, sb, side, ex) => { for (let s = sa; s <= sb; s += 2.56) { const p = pt(s, side, ex); if (ok(p, 0.3)) steelFence(p); } };
    const bag = (p) => { if (!ok(p, 0.5)) return; box(G(p.x, p.z), p.x, lowY(p, 0.5) - 0.04, p.z, 0.96, 0.92 + R() * 0.1, 0.96, p.rot + (R() - 0.5) * 0.5, BAG, WHITE, true); };
    const feather = (p, col) => { if (!ok(p, 0.6)) return; const g = G(p.x, p.z), y = p.y - 0.05, n = [p.ox, p.oz], P = (d, h) => [p.x + p.tx * d, y + h, p.z + p.tz * d];
      box(g, p.x, y, p.z, 0.045, 4.2, 0.045, p.rot, POLE, null, true);
      dq(g, P(0.03, 0.95), P(0.5, 1.05), P(0.74, 3.2), P(0.03, 3.2), col, n); dq(g, P(0.03, 3.2), P(0.74, 3.2), P(0.5, 3.95), P(0.03, 4.18), col, n); };
    const front = (sa, sb, side, ex) => { if (opt === 'B') steelRow(sa, sb, side, ex); else tape(sa, sb, side, ex); };

    /* ---- the start: the road closed behind it, tape before the crowd, the fire pick-up and the ambulance, canopies, marshals ---- */
    {
      const s0 = sStart;
      closure(s0 - 60, 1);
      for (const side of [-1, 1]) { front(s0 - 66, s0 - 6, side, 1.5); front(s0 + 8, s0 + 70, side, 1.5); }
      const sd = calmer(s0 - 50, s0 - 10, 6);
      if (opt !== 'C') { vehicles(s0 - 48, sd, 4.5, [fire, ambulance]);
        for (let k = 0, s = s0 + 20; k < 2; k++) { const p = spot(s, s + 30, sd, [6.5, 8.5, 10.5], 2.3, 3.5, 0.8); if (p) { canopy(p); s = p.s + 4.6; } } }
      if (opt === 'B') for (const side of [-1, 1]) for (let s = s0 + 74, k = 0; s < s0 + 120; s += 9, k++) feather(pt(s, side, 1.6), FLAGS[(k + (side > 0 ? 0 : 3)) % FLAGS.length]);
      for (let k = 0; k < 3; k++) marshal(pt(s0 - 4 + k * 4, k % 2 ? -sd : sd, 1.2));
    }

    /* ---- the checkpoints and every third bend (where the builder put spectators): tape before them, a marshal and cones after ---- */
    (T.cpS || []).forEach((s0) => { const i = T.idx(s0), side = T.br[i] > T.bl[i] ? 1 : -1; front(s0 - 26, s0 + 22, side, 1.5); front(s0 - 22, s0 + 18, -side, 1.5);
      marshal(pt(s0 + 26, side, 1.3)); conesRow(s0 + 24, 3, side, 0.35, 2); });
    (T.def.curves || []).forEach(([d, , turn], k) => { const sm = sStart + d; if (sm < sStart + 80 || sm > sFin - 80) return;
      if (k % 3 === 1) { for (const sd of [-1, 1]) front(sm - 20, sm + 20, sd, 1.5); marshal(pt(sm + 23, -turn || 1, 1.3)); }
      else if (k % 2 === 0) marshal(pt(sm + 8, -turn || 1, 1.4));
      if (opt === 'B') for (let s = sm - 14; s <= sm + 14; s += 3.6) bag(pt(s, -turn || 1, 0.95));   // round the outside, where the ground holds them
    });

    /* ---- the finish (by the top viewpoint): tape, a marshal with the flag, the vehicles past the line, canopies, the road closed after the car park ---- */
    {
      const s1 = sFin, sd = calmer(s1 + 8, Math.min(sMax, s1 + 50), 6);
      for (const side of [-1, 1]) front(s1 - 72, s1 + 16, side, 1.5);
      // (the flag marshal: at the line, back along the road where a side road of the map leaves there, K.excl's sc circles: at least 2.5 m off their rim)
      const offRoad = (p) => !K.excl.some(e => e.sc && (p.x - e.x) ** 2 + (p.z - e.z) ** 2 < (e.r + 2.5) ** 2);
      const b = varno([2, -2, -6, -10, -14].map(d => pt(s1 + d, sd, 1.1)).find(p => ok(p, 0.5) && offRoad(p)) || pt(s1 + 2, sd, 1.1)); if (b) crowdPut(CR, b.x, b.y, b.z, -b.ox * 0.6 - b.tx * 0.8, -b.oz * 0.6 - b.tz * 0.8, { col: VEST, staff: true, pose: 5 }, 1);
      if (opt !== 'C') { vehicles(Math.min(sMax, s1 + 20), sd, 4.5, [ambulance, fire]);
        const p = spot(s1 - 40, s1 - 10, -sd, [6.5, 8.5, 10.5], 2.3, 3.5, 0.8); if (p) canopy(p); }
      for (let k = 0; k < 4; k++) marshal(pt(Math.min(sMax, s1 + 12 + k * 2), k % 2 ? -sd : sd, 1.3));
      conesRow(s1 + 8, 3, 1, 0.35, 2.4); conesRow(s1 + 8, 3, -1, 0.35, 2.4);
      if (K.padF) { const i = T.idx(sFin + 60); if (i < T.N - 12) closure(Math.min(sMax - 10, (i + 14) * T.ds), -1); }
    }
  };
})();
