/* Ngorongoro (the Seneto descent road): the race day beside the road (World.ext.ngorongoroDan, called by buildNgorongoro in js/world-ngorongoro.js
   after its spectators, before the plants, the rocks and the animals, which keep off what stands here). Its own builder, for this road and this
   country (docs/proge/ngorongoro-dan-dirke.md): the road shut for the run by the rangers' gate, marshals in orange vests at every view of the
   road, a ranger in olive at the gate and at the hairpin, red-and-white tape on wooden stakes where the few people stand, the whitewashed stones
   and the red-and-white oil drums that mark the roads of the parks, the hairpin's outside a no-go zone (nobody there, only the drums), safari
   vehicles as the course cars, a white rescue van with a red band, plain canopies at the start, the checkpoints and the finish. No lettering,
   no emblems. Three degrees (docs/vprasanja.md, dd-ngorongoro): A modest, B medium, C full. Behind a flag: on with C since the decision
   (DAN, Matej 9. 12. 2026), or chosen by the address (?dan=A|B|C, tools/shot.mjs --q dan=B). Everything is static scenery in the builder's chunks (no new
   material, no new draw call) and stands at or beyond the barrier line, out of the cars' reach: nothing here collides. The people go into the
   builder's instanced crowd as staff. Own random stream: the builder's is not drawn from. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { box, clamp, cone, crAt, crowdPut, cyl, parkedCar, rng } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  // the flag: on since the decision (Matej, 9. 12. 2026, #1627: C, the full race day); opt: the degree drawn (?dan=A|B|C|0 still overrides)
  const DAN = { on: true, opt: 'C' };
  const want = () => { let q = null; try { q = typeof location !== 'undefined' ? new URLSearchParams(location.search).get('dan') : null; } catch (_) { q = null; }
    if (q === '0') return null; if (/^[ABC]$/.test(q || '')) return q; if (q === '1') return DAN.opt; return DAN.on ? DAN.opt : null; };

  function ngDan(K, opt) {
    const R = rng(7341), { scen, sStart, sFin, CR, gy, near, safari } = K, PI = Math.PI;
    const B = opt === 'B' || opt === 'C', C = opt === 'C', sMax = (T.N - 3) * T.ds;
    const WHITE = [0.94, 0.94, 0.91], RED = [0.8, 0.12, 0.1], WOOD = [0.46, 0.34, 0.22], STONE = [0.9, 0.89, 0.84], ORANGE = [0.97, 0.46, 0.08];
    const OLIVE = [0.36, 0.38, 0.22], POLE = [0.52, 0.52, 0.54], STEEL = [0.64, 0.66, 0.68], DARK = [0.2, 0.21, 0.23];
    const SAF = [[0.86, 0.82, 0.7], [0.9, 0.89, 0.85], [0.62, 0.6, 0.46]], TENTS = [[0.92, 0.92, 0.9], [0.2, 0.42, 0.7], [0.24, 0.5, 0.32]];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const pick = (a) => a[Math.floor(R() * a.length)], G = (x, z) => scen.get(x, z);
    const P11 = API.p11(scen, gy);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)
    const pt = (s, side, ex) => { const q = crAt(clamp(s, 2, sMax)), o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: gy(x, z), rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side, ex }; };
    const hard = (x, z) => { for (const e of K.excl) { if (K.crSoft.has(e)) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };
    const mine = [], taken = (x, z, r) => mine.some(m => (x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2);
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const free = (p, r, dd, mr) => near(p.x, p.z).dd >= dd && !hard(p.x, p.z) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= (mr == null ? 0.8 : mr);
    const claim = (p, r) => { mine.push([p.x, p.z, r]); K.exclPush(p.x, p.z, r + 0.6); return p; };
    // the first free place for a thing of radius r between sa and sb (both ways from sa when sb < sa) on 'side', tried at the offsets exs
    const spot = (sa, sb, side, exs, r, dd, mr) => { const st = sb >= sa ? 3 : -3; for (let s = sa; st > 0 ? s <= sb : s >= sb; s += st) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd, mr)) return claim(p, r); } return null; };
    const calmer = (sa, sb) => { let a = 0, b = 0; for (let s = sa; s <= sb; s += 6) { const p = pt(s, 1, 3), q = pt(s, -1, 3); a += rough(p.x, p.z, 2) + (near(p.x, p.z).dd < 2 ? 5 : 0); b += rough(q.x, q.z, 2) + (near(q.x, q.z).dd < 2 ? 5 : 0); } return a <= b ? 1 : -1; };   // the leveller side
    const dq = (g, a, b, c, d, col, n) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
      g.quadO(a, b, c, d, col, [m[0] - n[0], m[1], m[2] - n[1]]); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + n[0], m[1], m[2] + n[1]]); };
    const n = { marshals: 0, rangers: 0, people: 0, tape: 0, drums: 0, stones: 0, vehicles: 0, canopies: 0 };

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col, pose) => near(x, z).dd >= 0.5 && crowdPut(CR, x, gy(x, z), z, fx, fz, { col, staff: true, pose: pose || 0 }, 1);
    // a person at p, else the nearest standing place within a few metres along the road and out from it
    const stand = (p, col, k) => { for (const ds of [0, 2, -2, 4, -4, 7, -7]) for (const de of [0, 0.8, 1.6, 2.6]) { const q = ds || de ? pt(p.s + ds, p.side, p.ex + de) : p;
      if (!hard(q.x, q.z) && man(q.x, q.z, -q.ox, -q.oz, col)) { n[k]++; K.exclPush(q.x, q.z, 1); return true; } } return false; };
    const marshal = (p) => stand(p, ORANGE, 'marshals'), ranger = (p) => stand(p, OLIVE, 'rangers');
    const tape = (sa, sb, side, ex) => {   // red-and-white tape at 0.9 m on wooden stakes every 3 m, each span in four red and white pieces
      let a = null;
      for (let s = sa; s <= sb + 0.01; s += 3) { const p = pt(s, side, ex); if (near(p.x, p.z).dd < 0.4 || hard(p.x, p.z)) { a = null; continue; }
        P11.trak(() => { const g = G(p.x, p.z); box(g, p.x, p.y - 0.15, p.z, 0.06, 1.1, 0.06, p.rot, WOOD, null, true); K.exclPush(p.x, p.z, 0.8);   // P11
        if (a) for (let k = 0; k < 4; k++) { const f0 = k / 4, f1 = (k + 1) / 4, L = (f) => [a.x + (p.x - a.x) * f, a.y + (p.y - a.y) * f + 0.86, a.z + (p.z - a.z) * f];
          const A = L(f0), Bq = L(f1); dq(g, A, Bq, [Bq[0], Bq[1] + 0.07, Bq[2]], [A[0], A[1] + 0.07, A[2]], k % 2 ? WHITE : RED, [p.ox, p.oz]); }
        });   // P11
        a = p; n.tape++; }
    };
    const drum = P11('sod_kul', (p) => { const g = G(p.x, p.z), y = lowY(p, 0.3) - 0.02;   // a 200-litre drum painted in red and white bands   // P11
      cyl(g, p.x, y, p.z, 0.29, 0.3, 8, RED, RED, 0.29); cyl(g, p.x, y + 0.3, p.z, 0.29, 0.29, 8, WHITE, WHITE, 0.29); cyl(g, p.x, y + 0.59, p.z, 0.29, 0.29, 8, RED, lite(RED, 1.1), 0.29); n.drums++; });   // P11
    const stones = (sa, sb, side, ex) => { for (let s = sa; s <= sb; s += 1.6) { const p = pt(s, side, ex + (R() - 0.5) * 0.15); if (near(p.x, p.z).dd < 0.3 || hard(p.x, p.z)) continue;   // whitewashed stones
      box(G(p.x, p.z), p.x, p.y - 0.08, p.z, 0.34 + R() * 0.12, 0.26 + R() * 0.08, 0.28 + R() * 0.1, p.rot + (R() - 0.5) * 0.6, STONE, lite(STONE, 1.04), true); n.stones++; } };
    const trafficCone = P11('stozec_kul', (p) => { const g = G(p.x, p.z); box(g, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.15, 0.68, 6, ORANGE, ORANGE, 0); cyl(g, p.x, p.y + 0.3, p.z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); });   // P11
    const canopy = P11('sotor', (p, col) => {   // 3 m x 3 m canopy in one colour on four legs   // P11
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.28, 3.06, p.rot, col, null, true); cone(g, p.x, p.y + 2.36, p.z, 2.16, 0.7, 4, col, lite(col, 1.1), p.rot + PI / 4); n.canopies++;
    });   // P11
    const table = P11('miza_zl', (p) => { const g = G(p.x, p.z); box(g, p.x, p.y + 0.72, p.z, 1.8, 0.05, 0.75, p.rot, WHITE, null, true); for (const d of [-0.8, 0.8]) box(g, p.x + p.tx * d, p.y - 0.02, p.z + p.tz * d, 0.05, 0.74, 0.6, p.rot, STEEL, null, true); });   // P11
    const vehicle = (p, rot) => { safari(G(p.x, p.z), p.x, lowY(p, 2) + 0.02, p.z, rot, pick(SAF)); n.vehicles++; };
    const rescue = (p, rot) => { const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z);   // white van, a red band, a light bar
      parkedCar(g, p.x, y, p.z, rot, [0.92, 0.92, 0.9], 4, undefined, true); box(g, p.x, y + 0.8, p.z, 4.62, 0.18, 1.94, rot, RED, null, true); box(g, p.x, y + 1.86, p.z, 0.22, 0.12, 1.2, rot, RED, [0.3, 0.45, 0.9], true); n.vehicles++; };
    const toilet = P11('wc_kul', (p) => { const g = G(p.x, p.z), y = lowY(p, 0.6) - 0.03, r = Math.atan2(-p.oz, -p.ox), col = [0.28, 0.5, 0.66];   // P11
      box(g, p.x, y, p.z, 1.15, 2.2 + p.y - y, 1.15, r, col, null, true); box(g, p.x, p.y + 2.2, p.z, 1.26, 0.1, 1.26, r, WHITE, null, true); });   // P11
    const tank = P11('trdno', (p) => { const g = G(p.x, p.z), y = lowY(p, 1) - 0.02;   // a water tank on a low stand (the crater has no water for the people)   // P11
      box(g, p.x, y, p.z, 1.3, 0.5, 1.3, p.rot, DARK, null, true); cyl(g, p.x, y + 0.5, p.z, 0.75, 1.5, 8, [0.18, 0.3, 0.5], [0.22, 0.36, 0.58], 0.75); });   // P11
    const scaffold = P11('trdno', (p) => {   // a 2.5 m camera stand with its operator   // P11
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.1) - 0.05, H = 2.5 + p.y - y;
      for (const [u, v] of [[-0.9, -0.9], [0.9, -0.9], [0.9, 0.9], [-0.9, 0.9]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.07, H + 1, 0.07, p.rot, STEEL, null, true);
      box(g, p.x, y + H, p.z, 2, 0.1, 2, p.rot, [0.56, 0.47, 0.34], null, true); box(g, p.x - p.ox * 0.5, y + H + 1.2, p.z - p.oz * 0.5, 0.3, 0.26, 0.55, Math.atan2(-p.oz, -p.ox) + PI / 2, [0.3, 0.31, 0.34], null, true);
      crowdPut(CR, p.x + p.ox * 0.2, y + H + 0.1, p.z + p.oz * 0.2, -p.ox, -p.oz, { col: [0.3, 0.4, 0.6], staff: true, pose: 0 }, 1);
    });   // P11
    const group = (sa, sb, side, ex, k) => {   // a few people behind the tape (a family, some guides)
      for (let j = 0; j < k; j++) { const p = pt(sa + (sb - sa) * (j + 0.5) / k + (R() - 0.5), side, ex + 0.8 + R() * 1.2); if (!free(p, 0.4, 2, 1.2)) continue;
        if (man(p.x, p.z, -p.ox, -p.oz, pick(K.fans), R() < 0.2 ? 3 : 0)) { n.people++; K.exclPush(p.x, p.z, 0.8); } } };

    /* ---- the places ---- */
    const curve = (T.def.curves || [])[0], hp = curve ? sStart + curve[0] : null, hOut = curve ? -curve[2] : 1, hIn = -hOut;   // the hairpin: its outside, its inside
    const gate = (T.def.gates || [])[0], gS = gate ? Math.max(0, near(gate[0], gate[1]).i) * T.ds : null;
    const cps = T.cpS.filter(s => s > sStart + 40 && s < sFin - 40);
    const posts = [];   // the marshals' posts: the start, every view down the wall, the hairpin; more with B and C
    for (let s = sStart + 150; s < sFin - 60; s += C ? 220 : B ? 300 : 420) posts.push(s);

    // the start (MWANZO): cones closing the rim road behind, the course car, the rescue van; with B a canopy for the timing, tape behind the line
    { for (const sd of [-1, 1]) { const p = pt(sStart - 18, sd, 0.4); if (free(p, 0.4, 0.3, 1)) { claim(p, 0.4); trafficCone(p); } }
      const a = spot(sStart - 30, sStart - 70, -1, [4, 6, 9], 2.6, 3, 1.2); if (a) vehicle(a, a.rot);
      const b = spot(sStart - 35, sStart - 80, 1, [4, 6, 9], 2.6, 3, 1.2); if (b) rescue(b, b.rot);
      const m = pt(sStart + 8, 1, 1.4); marshal(m);
      if (B) { const c = spot(sStart - 6, sStart - 40, 1, [3.5, 5, 7], 2, 2.5, 1); if (c) { canopy(c, TENTS[0]); table(pt(c.s, 1, 3)); }
        for (const sd of [-1, 1]) tape(sStart - 40, sStart + 30, sd, 2.2); }
    }
    // the gate: the barrier up, a ranger by it, (B) the cones on the line, (C) a second ranger and the rangers' vehicle
    if (gS != null) { const p = pt(gS + 4, -1, 1.2); ranger(p);
      if (B) for (const d of [-6, -3]) { const c = pt(gS + d, -1, 0.35); if (free(c, 0.4, 0.3, 1)) { claim(c, 0.4); trafficCone(c); } }
      if (C) { ranger(pt(gS - 4, -1, 2.4)); const v = spot(gS + 12, gS + 40, -1, [4, 6], 2.6, 3, 1.2); if (v) vehicle(v, v.rot + PI); } }
    // the hairpin: whitewashed stones and drums along the outside (no-go: nobody), two marshals on the inside; (B) tape on the inside; (C) a few
    // people behind it, the camera's stand
    if (hp != null) {
      stones(hp - 40, hp + 40, hOut, 0.5);
      for (let d = -24; d <= 24; d += B ? 8 : 12) { const p = pt(hp + d, hOut, 1.5); if (free(p, 0.4, 0.8, 1.2)) { claim(p, 0.4); drum(p); } }
      marshal(pt(hp - 30, hIn, 1.6)); marshal(pt(hp + 28, hIn, 1.6));
      // (the inside is narrow, the two legs' barriers close: the ranger and the tape where it widens, before and after the tip)
      if (B) { tape(hp - 30, hp - 14, hIn, 3.5); tape(hp + 14, hp + 30, hIn, 3.5); ranger(pt(hp - 20, hIn, 4)); }
      // (C: a few people above the run-in, on the higher side, behind their tape; the camera's stand back on the outside, past the drums)
      if (C) { const hs = calmer(hp - 80, hp - 45); tape(hp - 80, hp - 45, hs, 2.2); group(hp - 78, hp - 47, hs, 2.2, 8);
        const s = spot(hp - 10, hp + 30, hOut, [8, 10, 12], 1.5, 6, 1.4); if (s) scaffold(s); }
    }
    // the marshals down the wall, each where the road is seen both ways; (B) a drum by each, (C) a pair
    for (const s of posts) { if (hp != null && Math.abs(s - hp) < 50) continue;
      const sd = R() < 0.5 ? 1 : -1, p = spot(s, s + 30, sd, [1.6, 2.4], 0.5, 1.2, 1); if (!p) continue; marshal(p);
      if (B) { const d = pt(p.s - 2, sd, 0.9); if (free(d, 0.35, 0.6, 1)) { claim(d, 0.35); drum(d); } }
      if (C) marshal(pt(p.s + 3, sd, 2.2)); }
    // the checkpoints: (B) a canopy with a table, a marshal; (C) tape, a course car
    if (B) cps.forEach((s0) => { const i = T.idx(s0), sd = T.br[i] > T.bl[i] ? 1 : -1, c = spot(s0 + 16, s0 + 40, sd, [3.5, 5], 2, 2.5, 1);
      if (c) { canopy(c, pick(TENTS)); marshal(pt(c.s - 3, sd, 1.4)); }
      if (C) { tape(s0 - 14, s0 + 12, sd, 2.2); const v = spot(s0 + 30, s0 + 60, sd, [4, 6], 2.6, 3, 1.2); if (v) vehicle(v, v.rot); } });
    // the finish (MWISHO): cones and marshals past the line, the rescue van and a course car on the pad; (B) canopies, tape; (C) toilets, a tank
    { for (const sd of [-1, 1]) { marshal(pt(sFin + 24, sd, 1.6)); for (const d of [30, 36]) { const p = pt(sFin + d, sd, 0.4); if (free(p, 0.4, 0.3, 1)) { claim(p, 0.4); trafficCone(p); } } }
      const pad = K.padF, ps = pad ? T.idx(sFin + 60) * T.ds : sFin + 60;
      const r = spot(sFin + 40, sFin + 90, pad ? pad.sd : 1, [3.5, 5, 7], 2.6, 3, 1.2); if (r) rescue(r, r.rot);
      if (B) { const c = spot(sFin + 4, sFin + 40, pad ? -pad.sd : -1, [3.5, 5], 2, 2.5, 1); if (c) canopy(c, TENTS[0]);
        for (const sd of [-1, 1]) tape(sFin - 40, sFin + 14, sd, 2.2); }
      if (C) { const sd = pad ? pad.sd : 1; for (let k = 0; k < 2; k++) { const t = spot(ps + 20 + k * 3, ps + 60, sd, [5, 7, 9], 0.8, 4, 1); if (t) toilet(t); }
        const w = spot(ps + 30, ps + 70, sd, [6, 8, 10], 1, 4, 1); if (w) tank(w);
        const c2 = spot(sFin + 10, sFin + 50, sd, [4, 6], 2, 2.5, 1); if (c2) canopy(c2, TENTS[2]); }
    }
    return n;
  }

  World.ext.ngorongoroDan = function (K) { const opt = want(); return opt ? Object.assign(ngDan(K, opt), { opt }) : null; };
  World.ext.ngorongoroDan.DAN = DAN;
})();
