/* Tianmen, the race day beside the road (World.ext.tianmenDan, called once by the builder in js/world-tianmen.js before its spectators).
   A closed mountain road as Chinese road events close one: red-and-white water-filled barriers where the road is shut and beside the start
   and the finish, galvanised steel crowd fences where people may stand, orange cones, red-and-white tape on stakes at the hairpins, marshals
   in orange vests and traffic police in yellow-green ones, a white police car with a blue band and an ambulance (white, a red band, no
   lettering) at both ends, a few one-colour canopies. No lettering, no emblems, no names, no extra spectators (staff only). Everything is
   static scenery in the builder's chunks (no new material; about +2 draw calls from the extra chunks), stands at or beyond the barrier line on ground near the road's
   level (the cliffs are left bare) and is out of the cars' reach: nothing here collides. Own random stream: the builder's is not drawn from.
   Variants (docs/vprasanja.md, »Dan dirke Tianmen«, C chosen 9. 12.): A closed road (the nearest to the sources), B light (cones, tape, a few
   marshals), C hairpins guarded (default: A and water barriers round the outside of every hairpin). */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { TAU, box, parkedCar, clamp, cone, crAt, crowdPut, cyl, rng } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  const tianmenDan = function (K, fn) {
    const V = ((typeof location !== 'undefined' && /[?&]dan=([ABC])/.exec(location.search)) || [])[1] || 'C';   // (C chosen on 9. 12.; ?dan=A or B: the other variants, for the pictures of the choice)
    const R = rng(3977), { scen, sStart, sFin, CR } = K, gy = fn.gy, near = fn.near, slope = fn.slope, onBr = K.onBr;
    const sMax = (K.N - 3) * T.ds, PI = Math.PI, G = (x, z) => scen.get(x, z);
    const P11 = API.p11(scen, gy);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)
    const WHITE = [0.93, 0.93, 0.91], RED = [0.8, 0.12, 0.1], ORANGE = [0.96, 0.44, 0.08], STEEL = [0.68, 0.7, 0.72], POLE = [0.5, 0.5, 0.52];
    const POLICE = [0.16, 0.3, 0.66], VEST = [0.96, 0.42, 0.1], HIVIS = [0.78, 0.9, 0.2];
    const TENTS = V === 'B' ? [[0.18, 0.38, 0.72], [0.18, 0.38, 0.72], [0.78, 0.16, 0.12]] : [[0.94, 0.94, 0.92], [0.94, 0.94, 0.92], [0.94, 0.94, 0.92]];   // one colour each: white (the most usual), B blue and red
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];

    // a point 'ex' beyond the barrier line on 'side' at s: position, ground, the road's level, its direction (rot) and the outward unit vector (ox, oz)
    const pt = (s, side, ex) => { s = clamp(s, 2, sMax); const q = crAt(s), o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o, i = T.idx(s);
      return { x, z, y: gy(x, z), ry: T.hy[i], i, rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side, ex }; };
    const hard = (x, z) => { for (const e of K.excl) { if (K.crSoft.has(e)) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };   // a landmark stands here
    const mine = [];   // own footprints (and the finish's flagpoles): [x, z, r]
    for (const side of [-1, 1]) for (let s = sFin - 28; s < sFin + 12; s += 7) { const p = fn.onSide(s, side, 1.2); mine.push([p[0], p[1], 0.5]); }   // (the finish's flagpoles)
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    // ground for a thing here: off every leg of the road, not on the loop's bridge, no landmark, near the road's level (not the cliff below or the cut above)
    const clear = (p, dd) => { const n = near(p.x, p.z); return n.dd >= dd || (n.i >= 0 && Math.abs(n.i - p.i) * T.ds < 25 && n.dd > 0.02); };   // off the other legs (its own: just beyond the barrier line)
    const ok = (p, dd, lvl) => clear(p, dd) && !onBr[p.i] && !hard(p.x, p.z) && Math.abs(p.y - p.ry) < (lvl || 2);
    const free = (p, r, dd, maxRough) => ok(p, dd) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= (maxRough == null ? 0.6 : maxRough) && slope(p.x, p.z) < 0.6;
    const claim = (p, r) => { mine.push([p.x, p.z, r]); return p; };
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    // (near(...).dd >= r, #2164: a canopy or a car wholly beyond the barrier line. 'clear' lets a point stand 0.02 m beyond its own leg's line, and inside a
    // bend the point 5 m out at s is that close to the line farther round: once def.prostDoOgraje held the ground there down, a canopy stood over the line)
    const spot = (sa, sb, side, exs, r, dd, maxRough) => { for (let s = sa; s <= sb; s += 3) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd, maxRough) && near(p.x, p.z).dd >= r) return claim(p, r); } return null; };
    const calmer = (sa, sb, ex) => { let a = 0, b = 0; for (let s = sa; s <= sb; s += 6) for (const sd of [1, -1]) { const p = pt(s, sd, ex), v = rough(p.x, p.z, 2.5) + Math.abs(p.y - p.ry) + (ok(p, ex * 0.6, 2) ? 0 : 6); if (sd > 0) a += v; else b += v; } return a <= b ? 1 : -1; };   // the leveller side
    const dq = (g, a, b, c, d, col, n) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];   // two faces of one flat quad (n: roughly its normal)
      g.quadO(a, b, c, d, col, [m[0] - n[0], m[1], m[2] - n[1]]); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + n[0], m[1], m[2] + n[1]]); };
    // (def.stopaPod, 24. 12. 2026) a barrier's or a fence's corners too stand beyond the barrier line of every leg (its middle alone was measured: in a bend an end
    // reached up to 1 m over the line): the piece moves outwards by at most 0.8 m, or it is left out
    const beyond = (p, hu, hv) => { if (!T.def.stopaPod) return p;
      for (let e = 0; e < 0.85; e += 0.1) { const q = e ? pt(p.s, p.side, p.ex + e) : p; let m = 9;
        for (const u of [-hu, 0, hu]) for (const v of [-hv, hv]) m = Math.min(m, near(q.x + q.tx * u + q.ox * v, q.z + q.tz * u + q.oz * v).dd);
        if (m >= 0.02) return q; }
      return null; };
    let nPieces = 0, nStaff = 0, nPins = 0; const at = {};   // (at: where each kind stands, metres after the start)
    const put = (kind, p) => { nPieces++; (at[kind] = at[kind] || []).push(Math.round(p.s - sStart) * p.side); };

    /* ---- the pieces ---- */
    const man = (p, col) => { if (!ok(p, 0.5, 1.6) || taken(p.x, p.z, 0.3)) return false; const r = crowdPut(CR, p.x, gy(p.x, p.z), p.z, -p.ox, -p.oz, { col, staff: true, pose: 0 }, 1); if (r) { nStaff++; claim(p, 0.35); (at.staff = at.staff || []).push(Math.round(p.s - sStart) * p.side); } return r; };
    const water = P11('voda', (p, k) => {   // a water-filled barrier, ~1.5 m: a wide foot, a narrower top, red and white in turn   // P11
      p = beyond(p, 0.75, 0.28); if (!p || !ok(p, 0.3) || taken(p.x, p.z, 0.7)) return; const g = G(p.x, p.z), c = k % 2 ? WHITE : RED, y = lowY(p, 0.75) - 0.03;
      // (def.prostDoOgraje, #2164: behind the hairpins' concrete blocks, 0.8 m, the ground is now held under the road and the barrier would hide behind
      // them: there its top stays at the height of the terrain before that step, fn.gy0, as it stood until then, and its foot reaches down to the ground)
      const yt = T.def.prostDoOgraje && fn.gy0 && fn.bar && fn.bar(p.i, p.side) === 1 ? Math.max(p.y, fn.gy0(p.x, p.z)) : p.y;
      box(g, p.x, y, p.z, 1.5, 0.48 + yt - y, 0.55, p.rot, c, null, true); box(g, p.x, yt + 0.45, p.z, 1.42, 0.32, 0.32, p.rot, c, lite(c, 1.06), true); claim(p, 0.75); put('water', p); });   // P11
    const waterRow = (sa, n, side, ex) => { for (let k = 0; k < n; k++) water(pt(sa + k * 1.55, side, ex), k); };
    const fence = P11('zapora', (p) => {   // a steel crowd fence: 2 m x 1.1 m of galvanised tube on two flat feet   // P11
      p = beyond(p, 1.0, 0.3); if (!p || !ok(p, 0.3) || taken(p.x, p.z, 0.9)) return; const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = p.y - 0.03;
      box(g, p.x, y + 1.05, p.z, 2.0, 0.05, 0.05, p.rot, STEEL, null, true); box(g, p.x, y + 0.16, p.z, 2.0, 0.05, 0.05, p.rot, STEEL, null, true);
      for (const d of [-0.98, 0.98]) { box(g, p.x + c * d, y, p.z + s * d, 0.05, 1.1, 0.05, p.rot, STEEL, null, true); box(g, p.x + c * d * 0.85, y, p.z + s * d * 0.85, 0.06, 0.05, 0.6, p.rot, STEEL, null, true); }
      for (let k = -3; k <= 3; k++) { const d = k * 0.26, x0 = p.x + c * (d - 0.02), z0 = p.z + s * (d - 0.02), x1 = p.x + c * (d + 0.02), z1 = p.z + s * (d + 0.02); dq(g, [x0, y + 0.18, z0], [x1, y + 0.18, z1], [x1, y + 1.06, z1], [x0, y + 1.06, z0], STEEL, [p.ox, p.oz]); }
      claim(p, 1.0); put('fence', p); });   // P11
    const fenceRow = (sa, n, side, ex) => { for (let k = 0; k < n; k++) fence(pt(sa + k * 2.05, side, ex)); };
    const trafficCone = P11('stozec_kul', (p) => { if (!clear(p, 0.15) || hard(p.x, p.z) || Math.abs(p.y - p.ry) > 1.5) return; const g = G(p.x, p.z); box(g, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.15, 0.68, 6, ORANGE, ORANGE, 0); cyl(g, p.x, p.y + 0.3, p.z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); put('cone', p); });   // P11
    const conesRow = (sa, n, side, ex, step) => { for (let k = 0; k < n; k++) trafficCone(pt(sa + k * step, side, ex)); };
    const tape = (sa, sb, side, ex) => {   // red-and-white tape on stakes, 1 m up
      let a = null, k = 0;
      for (let s = sa; s <= sb + 0.01; s += 3) { const p = pt(s, side, ex); if (!ok(p, 0.4, 1.4)) { a = null; continue; }
        P11.trak(() => { const g = G(p.x, p.z); box(g, p.x, p.y - 0.1, p.z, 0.05, 1.15, 0.05, p.rot, POLE, null, true);   // P11
        if (a) for (let q = 0; q < 4; q++) { const f0 = q / 4, f1 = (q + 1) / 4, L = (f, h) => [a.x + (p.x - a.x) * f, a.y + (p.y - a.y) * f + h, a.z + (p.z - a.z) * f]; dq(g, L(f0, 0.92), L(f1, 0.92), L(f1, 1.0), L(f0, 1.0), (k + q) % 2 ? WHITE : RED, [p.ox, p.oz]); }
        });   // P11
        a = p; k++; put('tape', p); }
    };
    const canopy = P11('sotor', (p, col) => {   // 3 m x 3 m folding canopy in one colour on four legs   // P11
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.28, 3.06, p.rot, col, null, true); cone(g, p.x, p.y + 2.36, p.z, 2.16, 0.7, 4, col, lite(col, 1.1), p.rot + PI / 4);
      box(g, p.x, y, p.z, 1.6, 0.74 + p.y - y, 0.6, p.rot, WHITE, null, true); put('canopy', p);   // (a folding table under it)
    });   // P11
    const bar = (g, x, y, z, rot, a, b) => { box(g, x, y, z, 0.22, 0.12, 1.1, rot, a, b, true); };   // a light bar across the roof (a: base, b: top)
    const police = (p, rot) => { const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, WHITE, 0, undefined, true);   // white car, a blue band, red and blue lights
      box(g, p.x, y + 0.5, p.z, 4.45, 0.18, 1.83, rot, POLICE, null, true); bar(g, p.x, y + 1.36, p.z, rot, [0.86, 0.1, 0.1], [0.2, 0.36, 0.9]); put('police', p); };
    const ambulance = (p, rot) => { const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, WHITE, 4, undefined, true);   // white van, a red band, a blue light bar
      box(g, p.x, y + 0.72, p.z, 4.62, 0.16, 1.93, rot, RED, null, true); bar(g, p.x, y + 1.84, p.z, rot, [0.9, 0.9, 0.92], [0.2, 0.36, 0.9]); put('ambulance', p); };
    const vehicle = (sa, sb, side, kind) => { const p = spot(sa, sb, side, [4.5, 6, 7.5, 9], 2.6, 3, 1.1); if (!p) return false; const rot = p.rot + (R() < 0.5 ? PI : 0); (kind ? ambulance : police)(p, rot); return p; };
    // the strip of a lay-by between the road and its buses (js/world-tianmen.js: padS, padF; levelled, kept off the trees, so not 'hard' here)
    const onPad = (pad, s, ex, r) => { if (!pad) return null; const p = pt(s, pad.sd, ex); if (Math.hypot(p.x - pad.x, p.z - pad.z) > pad.r - 1 || near(p.x, p.z).dd < ex - 1 || Math.abs(p.y - p.ry) > 1.2 || taken(p.x, p.z, r)) return null; return claim(p, r); };
    const padCar = (pad, s, kind) => { for (const d of [0, 3, -3, 6, -6]) { const p = onPad(pad, s + d, 4.2, 2.6); if (p) { (kind ? ambulance : police)(p, p.rot); return true; } } return false; };
    const padTent = (pad, s, col) => { for (const d of [0, 3, -3, 6, 9, -6, -9, 12]) for (const ex of [4.4, 6.5]) { const p = onPad(pad, s + d, ex, 2.2); if (p) { canopy(p, col); return true; } } return false; };
    const tent = (sa, sb, side, col) => { const p = spot(sa, sb, side, [5, 6.5, 8, 9.5], 2.3, 3, 1.1); if (p) canopy(p, col); return p; };

    /* ---- the start: the road shut below it, the lay-by's side kept for the cars of the police and the doctors, fences where the crowd stands ---- */
    {
      const s0 = sStart, sd = calmer(s0 - 60, s0 - 12, 5);
      waterRow(s0 - 46, V === 'B' ? 4 : 8, -sd, 0.5);   // (down the road: the closure)
      const pS = K.padS, sP = pS ? pS.i * T.ds : s0 - 70;   // (the lay-by below the start: the cars of the police and the doctors, the canopies)
      const car2 = (kind) => padCar(pS, sP - 6 + kind * 7, kind) || vehicle(s0 - 60, s0 - 14, sd, kind) || vehicle(s0 - 60, s0 - 14, -sd, kind) || vehicle(s0 - 130, s0 - 60, sd, kind) || vehicle(s0 - 130, s0 - 60, -sd, kind) || vehicle(s0 + 50, s0 + 160, 1, kind) || vehicle(s0 + 50, s0 + 160, -1, kind);
      const cop = car2(0); car2(1); if (cop && cop.s) for (const d of [3.4, -3.6]) man(pt(cop.s + d, cop.side, cop.ex - 1.6), d > 0 ? HIVIS : VEST);   // (the traffic police by their car)
      const tent2 = (col) => padTent(pS, sP + 7.5, col) || tent(s0 - 40, s0 - 6, sd, col) || tent(s0 - 40, s0 - 6, -sd, col) || tent(s0 + 46, s0 + 400, 1, col) || tent(s0 + 46, s0 + 400, -1, col);
      tent2(TENTS[0]); if (V !== 'B') tent2(TENTS[1]);
      if (V !== 'B') for (const side of [-1, 1]) fenceRow(s0 + 24, 10, side, 0.9); else for (const side of [-1, 1]) tape(s0 + 24, s0 + 44, side, 0.9);
      conesRow(s0 + 6, 6, 1, 0.3, 3); conesRow(s0 + 6, 6, -1, 0.3, 3);
      for (let k = 0, n = 0; k < 12 && n < 3; k++) if (man(pt(s0 + 4 + k * 3, k % 2 ? 1 : -1, 1.4 + (k % 3) * 0.7), n ? VEST : HIVIS)) n++;
    }

    /* ---- the hairpins: marshals on the outside after the apex, tape where people could come down to the road, cones at the exit;
       C: red-and-white water barriers round the outside ---- */
    {
      const ds = T.ds, H = T.corners.filter(c => c.sev >= 3 && c.i0 * ds > sStart + 120 && c.i1 * ds < sFin - 90);
      nPins = H.length; H.forEach((c, k) => {
        const sa = c.i0 * ds, sb = c.i1 * ds, out = c.dir > 0 ? -1 : 1;
        if (V === 'C') for (let s = sa - 4, q = 0; s <= sb + 4; s += 1.6, q++) water(pt(s, out, 0.55), q);
        if (V === 'B' ? k % 4 !== 1 : k % 3 !== 0) return;   // (a marshal's post at every third hairpin, B every fourth)
        man(pt(sb + 6, out, 1.9), VEST); if (V !== 'B') man(pt(sb + 7.5, out, 2.4), k % 4 ? VEST : HIVIS);
        conesRow(sb + 3, 3, out, 0.35, 2.2);
        if (k % 6 === 0) tape(sa - 6, sb + 6, -out, 1.2);
      });
    }

    /* ---- halfway: an ambulance waiting at a wide place, a marshal with it ---- */
    if (V !== 'B') { const sm = (sStart + sFin) / 2; for (let d = 0; d < 300; d += 30) { let sd = 1; if (vehicle(sm + d, sm + d + 30, 1, 1) || (sd = -1, vehicle(sm + d, sm + d + 30, -1, 1))) { man(pt(sm + d + 4, sd, 1.6), VEST); break; } } }

    /* ---- the finish: the run-out shut with water barriers, the cars of the police and the doctors, a canopy, marshals behind the line ---- */
    {
      const s1 = sFin, sd = calmer(s1 + 14, Math.min(sMax, s1 + 50), 5);
      for (const side of [-1, 1]) { waterRow(s1 + 14, V === 'B' ? 3 : 7, side, 0.5); if (V !== 'B') fenceRow(s1 - 40, 22, side, 2.9); }   // (fences behind the finish's flagpoles)
      const pF = K.padF, sQ = pF ? pF.i * T.ds : s1 + 120;   // (the bus park past the finish)
      if (!padCar(pF, sQ - 9, 1)) vehicle(s1 + 16, Math.min(sMax, s1 + 70), sd, 1); if (V !== 'B' && !padCar(pF, sQ - 2, 0)) vehicle(s1 + 16, Math.min(sMax, s1 + 70), sd, 0);
      if (V !== 'B' && !padTent(pF, sQ + 3, TENTS[2])) tent(s1 + 14, Math.min(sMax, s1 + 60), -sd, TENTS[2]);
      for (let k = 0; k < (V === 'B' ? 2 : 4); k++) man(pt(Math.min(sMax, s1 + 13 + k * 1.6), -sd, 1.6 + (k % 2) * 0.8), k % 2 ? HIVIS : VEST);
      conesRow(s1 + 6, 3, 1, 0.3, 2.4); conesRow(s1 + 6, 3, -1, 0.3, 2.4);
    }

    for (const m of mine) if (m[2] >= 0.7) fn.exclPush(m[0], m[1], m[2] + 0.4);   // (the trees and the crowd keep off them)
    return (tianmenDan.last = { pieces: nPieces, staff: nStaff, variant: V, hairpins: nPins, at });   // (what was put, for a test or a look)
  };
  World.ext = World.ext || {};
  World.ext.tianmenDan = tianmenDan;
})();
