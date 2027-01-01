/* Tapini, Papua Nova Gvineja: the race day beside the dirt road (World.ext.tapiniDan, called through the extra hook of js/world-tapini.js,
   i.e. by World.gore.build after the trees and the crowd's runs). The track's own builder: it draws on 'tapini' only.
   What the sources show for a course on a PNG bush road (docs/proge/tapini.md, "Dan dirke"): red and white course tape on timber stakes,
   felled logs and boulders that closed the road rolled to the side, marshals in mid-blue shirts, a shelter of timber poles under palm
   thatch, a few people on the inside bank, a light ute where the road is wide. No lettering, no emblems, no brands.
   Everything is static scenery in the builder's chunks (no new material) and stands beyond the barrier line: out of
   the cars' reach, nothing here collides. The people go into the builder's instanced crowd as staff. Mostly on the left side: on the
   right the ground falls away for nearly the whole road. Own random stream: the builder's is not drawn from.
   MOZNOST: 'A' bush materials only (closest to the sources, the default), 'B' a blue tarp, plastic chairs and hi-vis vests, 'C' tape and
   marshals only (docs/vprasanja.md, the Odločitve card "Tapini: dan dirke"). */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { box, clamp, crAt, crowdPut, cyl, gable, lerp, parkedCar, rng, rock, vrGround, vrNear } = API;
  let T; API.sync.push(() => { ({ T } = API); });
  const MOZNOST = 'A';

  World.ext.tapiniDan = function (ctx) {
    if (!T || !T.def || T.def.id !== 'tapini') return;
    const st = World.ext.tapiniDan.stats =   // (what was placed, read by the tests)
      { stakes: 0, logs: 0, shelters: 0, utes: 0, people: 0 }, R = rng(50551), { scen, excluded, exclPush, CR } = ctx, sStart = T.startS, sFin = T.finishS, sMax = (T.N - 3) * T.ds, PI = Math.PI;
    const full = MOZNOST !== 'C', tarp = MOZNOST === 'B';
    const WHITE = [0.94, 0.93, 0.9], RED = [0.84, 0.12, 0.1], STAKE = [0.5, 0.38, 0.24], BARK = [0.4, 0.31, 0.22], CUT = [0.78, 0.64, 0.44];
    const THATCH = [0.62, 0.52, 0.3], ROCK = [0.5, 0.48, 0.44], BLUE = [0.26, 0.46, 0.78], TARP = [0.16, 0.38, 0.8], HIV = [1, 0.5, 0.08];
    const CHAIR = [0.92, 0.92, 0.9], UTES = [[0.92, 0.92, 0.9], [0.78, 0.8, 0.82], [0.86, 0.82, 0.72]];   // light paint only
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const gy = World.ext.tapini && World.ext.tapini.tla || vrGround, dd = (x, z) => vrNear(x, z).dd;   // (the ground as drawn: the bank over the terrain)

    // a point 'ex' beyond the barrier line on 'side' at s: position, ground, the road's direction (rot) and the outward unit vector (ox, oz)
    const pt = (s, side, ex) => { const q = crAt(clamp(s, 2, sMax)), o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: gy(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side }; };
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const rough = (p, r) => { const a = [gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r)]; return Math.max(...a) - Math.min(...a); };
    const mine = [], taken = (p, r) => mine.some((m) => (p.x - m[0]) ** 2 + (p.z - m[1]) ** 2 < (r + m[2]) ** 2);
    // the builder's exclusions, but not the spectators' tree-free circles (CR.circ): there we only keep off the people standing in them
    const inCrowd = (x, z) => CR.circ.some((e) => (x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r);
    const hard = (x, z) => excluded(x, z) && !inCrowd(x, z);
    const people = (p, r) => { for (let a = Math.floor((p.x - r) / 0.8); a <= Math.floor((p.x + r) / 0.8); a++) for (let b = Math.floor((p.z - r) / 0.8); b <= Math.floor((p.z + r) / 0.8); b++) if (CR.sp.has(a + ',' + b)) return true; return false; };
    const free = (p, r, d, maxRough) => dd(p.x, p.z) >= d && !hard(p.x, p.z) && !taken(p, r) && !people(p, r + 0.3) && rough(p, r) <= maxRough;
    const claim = (p, r, block) => { mine.push([p.x, p.z, r]); if (block) { exclPush(p.x, p.z, r); CR.block(p.x, p.z, 2 * r, 2 * r, -p.rot); } return p; };
    const spot = (sa, sb, side, exs, r, d, maxRough) => { for (let s = sa; s <= sb; s += 3) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, d, maxRough)) return p; } return null; };
    // two faces of one flat quad (n: roughly its normal)
    const dq = (g, a, b, c, d, col, n) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
      g.quadO(a, b, c, d, col, [m[0] - n[0], m[1], m[2] - n[1]]); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + n[0], m[1], m[2] + n[1]]); };

    /* ---- the pieces ---- */
    // course tape: 7 cm, red and white in turn, at 0.9 m on timber stakes 1.2 m tall, 3 m apart
    const tape = (sa, sb, side, ex) => {
      let a = null, k = 0;
      for (let s = sa; s <= sb + 0.01; s += 3) { const p = pt(s, side, ex + (R() - 0.5) * 0.15); if (dd(p.x, p.z) < 0.3 || hard(p.x, p.z)) { a = null; continue; }
        const g = scen.get(p.x, p.z); box(g, p.x, p.y - 0.15, p.z, 0.06, 1.35, 0.06, p.rot + R(), STAKE, null, true); st.stakes++;
        if (a) for (let j = 0; j < 3; j++) { const u0 = j / 3, u1 = (j + 1) / 3, L = (u, h) => [a.x + (p.x - a.x) * u, a.y + (p.y - a.y) * u + h, a.z + (p.z - a.z) * u];
          dq(g, L(u0, 0.86), L(u1, 0.86 - 0.03 * Math.sin(PI * u1)), L(u1, 0.93 - 0.03 * Math.sin(PI * u1)), L(u0, 0.93), (k++ % 2) ? WHITE : RED, [p.ox, p.oz]); }
        a = p; }
    };
    // a felled log rolled to the side of the road, lying along it (25-40 cm thick), its sawn ends lighter
    const log = (p, len) => { const g = scen.get(p.x, p.z), t = 0.25 + R() * 0.15, r = p.rot + (R() - 0.5) * 0.4; box(g, p.x, lowY(p, len / 2) - t * 0.25, p.z, len, t, t, r, BARK, lite(BARK, 1.1), true);
      const c = Math.cos(r), s = Math.sin(r); for (const e of [-1, 1]) box(g, p.x + c * e * (len / 2 + 0.005), lowY(p, len / 2) - t * 0.2, p.z + s * e * (len / 2 + 0.005), 0.01, t * 0.9, t * 0.9, r, CUT, null, true); };
    const boulder = (p) => { const sz = 0.5 + R() * 0.5; rock(scen.get(p.x, p.z), p.x, lowY(p, sz) + sz * 0.2, p.z, sz * 1.2, sz, sz, R() * PI * 2, lite(ROCK, 0.9 + R() * 0.2), R, 0.25); };
    // a 3 m x 3 m shelter on four timber poles: palm thatch on a low gable (A) or a blue tarp pulled flat (B)
    const shelter = (p) => { st.shelters++; const g = scen.get(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot);   // (each pole from under its own ground)
      for (const [u, v] of [[-1.4, -1.4], [1.4, -1.4], [1.4, 1.4], [-1.4, 1.4]]) { const x = p.x + u * c - v * s, z = p.z + u * s + v * c, y = Math.min(p.y, gy(x, z)) - 0.15; cyl(g, x, y, z, 0.07, 2.25 + p.y - y, 5, STAKE, STAKE); }
      if (tarp) { box(g, p.x, p.y + 2.2, p.z, 3.3, 0.04, 3.3, p.rot, TARP, lite(TARP, 1.1), false); return; }
      gable(g, p.x, p.y + 2.12, p.z, 3.4, 3.4, 0.86, p.rot, lite(THATCH, 0.4), lite(THATCH, 0.2));   // (the gable end is open: one looks into the shade under the roof)
      // the thatch (round 3 of the look): palm fronds folded over battens, course over course from the eaves up, each bundle its own tone and length, the ends ragged; darker, older fronds along the ridge
      // (round 14: the thatch has weathered: most bundles sun-bleached to a grey straw, some still khaki, a few damp and dark; the part under the next course is dark, and every other course a tone darker, so the courses read from the road)
      const Q = rng(50917), P = (u, h, v) => [p.x + u * c - v * s, p.y + 2.15 + h, p.z + u * s + v * c], inn = [p.x, p.y + 1.2, p.z], W = 3.7, NB = 15, RED = 6, Q2 = rng(50918), OLD = [0.6, 0.56, 0.46], DAMP = [0.35, 0.33, 0.22];
      for (const e of [-1, 1]) for (let k = 0; k < RED; k++) for (let j = 0; j < NB; j++) { const u0 = -W / 2 + W * j / NB - 0.03, u1 = u0 + W / NB + 0.06, t1 = Math.min(1, (k + 1.25) / RED), t0 = k / RED - 0.07 - Q() * 0.09, m = 0.04 + Q() * 0.05, up = 0.05 + k * 0.012;
        const w = Q2(), f = (0.84 + Q() * 0.34) * (k & 1 ? 0.84 : 1) * (k === RED - 1 ? 0.88 : 1), G = w < 0.12 ? DAMP : w < 0.62 ? OLD : THATCH, hi = lite(G, f * 0.46), lo = lite(G, f * 1.26), q = (u, t, y) => P(u, 0.9 * t + y, e * 1.85 * (1 - t));
        const a = q(u0, t0, up + 0.05), b = q((u0 + u1) / 2, t0 - m, up + 0.06), d = q(u1, t0 + m * Q(), up + 0.05), x = q(u1, t1, up), y = q(u0, t1, up); g.triO(y, a, b, hi, inn, lo, lo); g.triO(y, b, x, hi, inn, lo, hi); g.triO(x, b, d, hi, inn, lo, lo); }
      for (let j = 0; j < 8; j++) box(g, ...P(-1.68 + j * 0.48, 0.9, 0), 0.5, 0.09, 0.34 + Q() * 0.14, p.rot, lite(THATCH, 0.5 + Q() * 0.25), null, false); };
    const chair = (p) => { const g = scen.get(p.x, p.z); box(g, p.x, p.y, p.z, 0.44, 0.45, 0.44, p.rot, CHAIR, null, true); box(g, p.x - p.ox * 0.2, p.y + 0.45, p.z - p.oz * 0.2, 0.42, 0.42, 0.05, p.rot + PI / 2, CHAIR, null, true); };
    const man = (x, z, fx, fz, col, pose) => dd(x, z) >= 0.5 && crowdPut(CR, x, gy(x, z), z, fx, fz, col ? { col, staff: true, pose } : { staff: true, pose }, 1) && ++st.people;
    const marshal = (p) => man(p.x, p.z, -p.ox, -p.oz, tarp ? HIV : BLUE, 0);
    const fan = (p) => man(p.x, p.z, -p.ox, -p.oz, null, R() < 0.4 ? 6 : R() < 0.5 ? 0 : 4);

    /* ---- the start: tape both sides, the closure moved aside behind the line, a shelter, the marshals ---- */
    tape(sStart - 30, sStart + 40, -1, 1.9); tape(sStart - 15, sStart + 40, 1, 0.9);
    if (full) {   // the logs and boulders behind the line, by the road's end, where the spectators do not stand; the shelters just past the spectators
      for (let s = 2.5, k = 0; s < 14; s += 3, k++) { const p = pt(s, k % 2 ? 1 : -1, 1.4 + R() * 1.2); if (!free(p, 1.2, 1.0, 1.3)) continue; claim(p, 1.2); k % 3 === 2 ? boulder(p) : log(p, 3.5 + R() * 2); st.logs++; }
      const sh = spot(sStart + 62, sStart + 92, -1, [3.4, 4.5, 6], 2.2, 2.6, 1.4) || spot(sStart + 62, sStart + 92, 1, [3.4, 4.5, 6], 2.2, 2.6, 1.4);   // (on the left the cut is too steep for it since 24. 12. 2026: on the right, the valley's side)
      if (sh) { claim(sh, 2.2, true); shelter(sh);
        if (tarp) for (const u of [-0.8, 0, 0.8]) chair({ ...sh, x: sh.x + sh.tx * u, z: sh.z + sh.tz * u, y: gy(sh.x + sh.tx * u, sh.z + sh.tz * u) }); }
    }
    for (const [s, ex] of [[sStart + 3, 1.3], [sStart - 8, 1.3]]) marshal(pt(s, -1, ex));

    /* ---- the corners: a short run of tape on the bank side (left) and one marshal, where the bank does not hide them from the road ---- */
    // (seen from 15 to 50 m before them, the eye 1.2 m over the road: the line to 1 m over their feet clears the ground and, near them, 0.6 m of undergrowth)
    const seen = (p, s) => [15, 25, 35, 50].every((D) => { const e = crAt(clamp(s - D, 2, sMax)), ey = gy(e.px, e.pz) + 1.2;
      for (let t = 0.03; t < 0.98; t += 0.02) if (gy(lerp(e.px, p.x, t), lerp(e.pz, p.z, t)) + (t > 0.7 ? 0.6 : 0) > lerp(ey, p.y + 1, t)) return false; return true; });
    for (const [s0, s1] of (T.corners || []).map((c) => [c.s0, c.i1 * T.ds]).filter((c) => c[1] < sFin - 70 && c[0] > sStart + 50 && c[1] - c[0] < 70).filter((c, k) => k % 2 === 0)) {
      tape(s0, s1, -1, 1.4);
      const m = (s0 + s1) / 2, low = (s, ex) => pt(s, -1, ex).y < T.hy[T.idx(s)] + 1;   // (and not up on the cut, among its plants)
      const at = [[m, 2.4], [m, 1.4], [m, 0.8], [s0 + (s1 - s0) / 4, 0.8]].find(([s, ex]) => low(s, ex) && seen(pt(s, -1, ex), s)) || [m, 0.8]; marshal(pt(at[0], -1, at[1]));
    }

    /* ---- the finish: tape both sides, a shelter, a ute where it is flat, three marshals and a few people on the bank ---- */
    tape(sFin - 60, sFin + 20, -1, 1.9); tape(sFin - 40, sFin + 20, 1, 0.9);
    if (full) {
      const sh = spot(sFin + 14, sFin + 44, -1, [3.4, 4.5, 6], 2.2, 2.6, 1.4); if (sh) { claim(sh, 2.2, true); shelter(sh); }
      const u = spot(sFin + 20, sFin + 70, -1, [2.6, 3.4, 4.6], 2.6, 2.0, 1.0) || spot(sFin + 20, sFin + 70, 1, [2.6, 3.4], 2.6, 2.0, 1.0); if (u) { st.utes++; claim(u, 2.6, true); parkedCar(scen.get(u.x, u.z), u.x, lowY(u, 1.5), u.z, u.rot + (R() < 0.5 ? 0 : PI), UTES[Math.floor(R() * UTES.length)], 5); }
      for (let s = sFin - 50, n = 0; s < sFin - 10 && n < 7; s += 2.2 + R() * 2) { const p = pt(s, -1, 3 + R() * 2.5); if (rough(p, 0.6) < 0.8 && !hard(p.x, p.z) && fan(p)) n++; }
      for (const s of [sStart - 20, sStart - 26]) { const p = pt(s, -1, 4.5 + R()); fan(p); }
    }
    for (const [s, ex] of [[sFin + 2, 1.3], [sFin - 30, 1.3], [sFin + 2, -0.2]]) marshal(pt(s, ex < 0 ? 1 : -1, Math.abs(ex) + 0.6));
  };
})();
