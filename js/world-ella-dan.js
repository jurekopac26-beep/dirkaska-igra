/* Ella, Šrilanka: the race day beside the road (World.ext.ellaDan, called by the builder in js/world-ella.js after its spectators, before the plants).
   The road is shut for the climb: at each side road's mouth a yellow-painted iron barricade with a policeman (khaki); flag marshals at posts
   along the road; a canopy at the start and the finish, a white ambulance, a pick-up, three-wheelers parked behind the start; cones.
   Sources (docs/proge/ella.md, »Dan dirke«): flag marshals with yellow flags, army officials as marshals, paramedics, safety fences in front
   of the spectators and an open strip between them and the road; tyre walls and sandbags were missing (and asked for after a crash).
   The race-day option (?ellaDan=a|b|c, default DEF; 0 = none, for the pictures before):
     a  as in the sources: steel safety fences in front of the spectators, the hairpins' outsides open (marshals only)
     b  stacks of old tyres, white, red and white at the apex, on the hairpins' outsides; red and white tape on poles before the spectators
     c  white and beige sandbags in two layers on the hairpins' outsides; a bamboo rail before the spectators
   No lettering, no emblems, no names. Everything is static scenery in the builder's chunks (no new material, no new draw call) and stands
   beyond the barrier line (bar + 0.9 m and more): out of the cars' reach, nothing here collides; the car's physics do not change.
   The people go into the builder's instanced crowd as staff (shown on every device); no new spectators. Own random stream. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { TAU, box, parkedCar, clamp, cone, crAt, crowdPut, cyl, rng, tyreStack } = API;
  let T; API.sync.push(() => { ({ T } = API); });
  const DEF = 'b';   // Matej's decision 9. 12. (ella-dan-dirke, B): tyre stacks on the outside of the hairpins, tape on poles in front of the spectators; a (fences) is the one closest to the sources

  const option = () => { let v = null; try { v = new URLSearchParams(typeof location !== 'undefined' ? location.search : '').get('ellaDan'); } catch (_) { v = null; }
    return v === 'a' || v === 'b' || v === 'c' || v === '0' ? v : DEF; };

  World.ext.ellaDan = function (K) {
    const V = option(); if (V === '0') return;
    const R = rng(7719), { scen, sStart, sFin, CR } = K, gy = K.caGround, near = (x, z) => K.vrNear(x, z), PI = Math.PI;
    const sMax = T.len - 4, ds = T.ds;
    const WHITE = [0.93, 0.93, 0.9], RED = [0.8, 0.12, 0.1], ORANGE = [0.96, 0.44, 0.08], STEEL = [0.64, 0.66, 0.68], POLE = [0.5, 0.5, 0.52];
    const BAMBOO = [0.72, 0.62, 0.36], TYRE = [0.88, 0.88, 0.86], SACK = [[0.86, 0.82, 0.7], [0.92, 0.9, 0.84], [0.78, 0.72, 0.56]];
    const YELLOW = [0.92, 0.76, 0.12], KHAKI = [0.66, 0.58, 0.4], OLIVE = [0.36, 0.4, 0.26], VEST = [0.98, 0.5, 0.1], VEST2 = [0.95, 0.85, 0.12];
    const CANVAS = [0.94, 0.94, 0.92], TARP = [0.2, 0.42, 0.74];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const G = (x, z) => scen.get(x, z);
    const P11 = API.p11(scen, gy);   // P11: what one call of a wrapped helper draws becomes one thing a car can knock away (js/trki/predmeti.js)

    // a point 'ex' beyond the barrier line on 'side' at s: position, ground, the road's direction (rot), the outward unit vector (ox, oz) and the road's height there
    const pt = (s, side, ex) => { const q = crAt(clamp(s, 2, sMax)), o = side * ((side > 0 ? q.br : q.bl) + ex), x = q.px + q.nx * o, z = q.pz + q.nz * o;
      return { x, z, y: gy(x, z), ry: q.hy, rot: Math.atan2(q.tz, q.tx), tx: q.tx, tz: q.tz, ox: q.nx * side, oz: q.nz * side, s, side }; };
    const hard = (x, z) => { for (const e of K.excl) { if (K.crSoft.has(e)) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };   // a landmark stands here
    const crowd = (x, z, r) => { for (const e of CR.circ) { const dx = x - e.x, dz = z - e.z, rr = e.r + r; if (dx * dx + dz * dz < rr * rr) return true; } return false; };   // the builder's spectators
    const mine = [];   // own footprints: [x, z, r]
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    const wet = (x, z) => K.stNear(x, z).d < 3;
    // ground fit for a small thing: off every leg of the road, no landmark, no stream, not far below or above the road (a drop or a cutting)
    const ok = (p, dd) => near(p.x, p.z).dd >= (dd == null ? 0.5 : dd) && !hard(p.x, p.z) && !wet(p.x, p.z) && Math.abs(p.y - p.ry) < 1.6 && !taken(p.x, p.z, 0.3);
    const free = (p, r, dd, maxRough) => near(p.x, p.z).dd >= dd && !hard(p.x, p.z) && !wet(p.x, p.z) && !crowd(p.x, p.z, r) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= (maxRough == null ? 0.7 : maxRough) && Math.abs(p.y - p.ry) < 2;
    const claim = (p, r, big) => { mine.push([p.x, p.z, r]); if (big) K.exclPush(p.x, p.z, r + 0.5); CR.avoid(p.x, p.z, r); return p; };
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const spot = (sa, sb, side, exs, r, dd, maxRough) => { for (let s = sa; s <= sb; s += 3) for (const ex of exs) { const p = pt(s, side, ex); if (free(p, r, dd, maxRough)) return claim(p, r, true); } return null; };
    const dq = (g, a, b, c, d, col, n) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];   // two faces of one flat quad (n: roughly its normal)
      g.quadO(a, b, c, d, col, [m[0] - n[0], m[1], m[2] - n[1]]); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + n[0], m[1], m[2] + n[1]]); };
    const st = { tyres: 0, sacks: 0, poles: 0, steel: 0, closures: 0, staff: 0, canopies: 0, vehicles: 0, cones: 0 };

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col, pose) => { if (near(x, z).dd < 0.6 || wet(x, z)) return false; const r = crowdPut(CR, x, gy(x, z), z, fx, fz, pose == null ? { col, staff: true, pose: 0 } : { col, staff: true, pose }, 1); if (r) st.staff++; return r; };
    const marshal = (p, k, flag) => man(p.x, p.z, -p.ox, -p.oz, k % 3 === 2 ? VEST2 : VEST, flag ? 5 : 0);
    const police = (p, army) => man(p.x, p.z, -p.ox, -p.oz, army ? OLIVE : KHAKI, 0);
    const tyre = P11('gume_kul', (p, k) => { const g = G(p.x, p.z), y = lowY(p, 0.35) - 0.04, h = 0.72 + (p.y - y), c = k >= 0 && k % 2 ? RED : TYRE; tyreStack(g, p.x, y, p.z, h, c, 0.34); st.tyres++; });   // P11
    const sack = P11('vreca_kul', (p, top) => { const g = G(p.x, p.z), y = lowY(p, 0.45) - 0.04 + (top ? 0.3 : 0), c = SACK[Math.floor(R() * SACK.length)], r = p.rot + (R() - 0.5) * 0.3;   // a filled sack lying along the road
      box(g, p.x, y, p.z, 0.72, 0.32 + (top ? 0 : p.y - y - 0.0), 0.42, r, c, lite(c, 1.05), true); st.sacks++; });   // P11
    const trafficCone = P11('stozec_kul', (p) => { const g = G(p.x, p.z); box(g, p.x, p.y, p.z, 0.36, 0.04, 0.36, p.rot, ORANGE, null, true); cone(g, p.x, p.y + 0.03, p.z, 0.15, 0.68, 6, ORANGE, ORANGE, 0); cyl(g, p.x, p.y + 0.3, p.z, 0.1, 0.13, 6, WHITE, WHITE, 0.075); st.cones++; });   // P11
    const steelFence = P11('zapora_kul', (p) => {   // a crowd barricade: 2.4 m x 1.1 m of galvanised tube on two feet
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = p.y - 0.03;
      box(g, p.x, y + 1.05, p.z, 2.4, 0.05, 0.05, p.rot, STEEL, null, true); box(g, p.x, y + 0.18, p.z, 2.4, 0.05, 0.05, p.rot, STEEL, null, true);
      for (const d of [-1.17, 1.17]) { box(g, p.x + c * d, y, p.z + s * d, 0.05, 1.1, 0.05, p.rot, STEEL, null, true); box(g, p.x + c * d * 0.8, y, p.z + s * d * 0.8, 0.06, 0.05, 0.6, p.rot, STEEL, null, true); }
      for (let k = -3; k <= 3; k++) { const d = k * 0.3, x0 = p.x + c * (d - 0.02), z0 = p.z + s * (d - 0.02), x1 = p.x + c * (d + 0.02), z1 = p.z + s * (d + 0.02);
        dq(g, [x0, y + 0.2, z0], [x1, y + 0.2, z1], [x1, y + 1.06, z1], [x0, y + 1.06, z0], STEEL, [p.ox, p.oz]); }
      st.steel++;
    });   // P11
    const closure = P11('zapora_kul', (p, rot) => {   // the police's road-closure barricade: iron, painted yellow (a frame and five bars)
      const g = G(p.x, p.z), c = Math.cos(rot), s = Math.sin(rot), y = p.y - 0.03, n = [-s, c];
      for (const d of [-1.1, 1.1]) { box(g, p.x + c * d, y, p.z + s * d, 0.06, 1.1, 0.06, rot, YELLOW, null, true); box(g, p.x + c * d, y, p.z + s * d, 0.08, 0.05, 0.7, rot, YELLOW, null, true); }
      for (const h of [0.25, 1.06]) box(g, p.x, y + h, p.z, 2.3, 0.06, 0.06, rot, YELLOW, null, true);
      for (let k = -4; k <= 4; k++) { const u0 = k * 0.24 - 0.02, u1 = u0 + 0.04, P = (u, h) => [p.x + c * u, y + h, p.z + s * u];
        dq(g, P(u0, 0.28), P(u1, 0.28), P(u1, 1.06), P(u0, 1.06), YELLOW, n); }
      st.closures++;
    });   // P11
    const poleAt = (p, col, h) => { box(G(p.x, p.z), p.x, p.y - 0.15, p.z, 0.05, (h || 1.1) + 0.15, 0.05, p.rot, col || POLE, null, true); st.poles++; };
    // a line in front of the spectators from sa to sb at 'ex': steel safety fences (a), tape on poles (b), a bamboo rail (c)
    const line = (sa, sb, side, ex) => {
      if (V === 'a') { for (let s = sa; s <= sb; s += 2.45) { const p = pt(s, side, ex); if (ok(p, 0.4)) steelFence(p); } return; }
      let a = null;
      for (let s = sa; s <= sb + 0.01; s += 3) { const p = pt(s, side, ex); if (!ok(p, 0.4)) { a = null; continue; }
        span(p, a);
        a = p; }
    };
    const span = P11((l) => l < 0.6 ? 'kol_kul' : 'trak_kul', (p, a) => {   // P11: a pole and the tape or rail from the pole before it fall as one
        poleAt(p, V === 'c' ? BAMBOO : WHITE, V === 'c' ? 1.05 : 1.1);
        if (a && Math.hypot(p.x - a.x, p.z - a.z) < 4.5) { const g = G(p.x, p.z), n = [p.ox, p.oz];
          if (V === 'c') { for (const h of [0.55, 0.95]) box(g, (a.x + p.x) / 2, (a.y + p.y) / 2 + h, (a.z + p.z) / 2, Math.hypot(p.x - a.x, p.z - a.z), 0.06, 0.06, Math.atan2(p.z - a.z, p.x - a.x), BAMBOO, lite(BAMBOO, 1.08), true); }
          else for (let q = 0; q < 4; q++) { const t0 = q / 4, t1 = (q + 1) / 4, L = (t, h) => [a.x + (p.x - a.x) * t, a.y + (p.y - a.y) * t + h, a.z + (p.z - a.z) * t];   // the tape: red and white, 8 cm
            dq(g, L(t0, 0.94), L(t1, 0.94), L(t1, 1.02), L(t0, 1.02), q % 2 ? WHITE : RED, n); } }
    });
    const canopy = P11('sotor_kul', (p, col) => {   // 3 m x 3 m canopy on four legs
      const g = G(p.x, p.z), c = Math.cos(p.rot), s = Math.sin(p.rot), y = lowY(p, 1.5) - 0.03;
      for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true);
      box(g, p.x, p.y + 2.08, p.z, 3.06, 0.25, 3.06, p.rot, col, null, true); cone(g, p.x, p.y + 2.33, p.z, 2.16, 0.7, 4, col, lite(col, 1.08), p.rot + PI / 4);
      box(g, p.x, p.y - 0.02, p.z, 1.8, 0.74, 0.7, p.rot, [0.9, 0.9, 0.88], null, true);   // a table under it
      st.canopies++;
    });   // P11
    const ambulance = (p, rot) => { const y = lowY(p, 1.2) + 0.02, g = G(p.x, p.z); parkedCar(g, p.x, y, p.z, rot, WHITE, 4, undefined, true);   // white, a red band, a light bar
      box(g, p.x, y + 1.84, p.z, 0.22, 0.13, 1.2, rot, [0.9, 0.9, 0.92], [0.85, 0.2, 0.15], true); box(g, p.x, y + 0.8, p.z, 4.5, 0.18, 1.93, rot, RED, null, true); st.vehicles++; };
    const vehicles = (sa, n, side, ex, kinds) => { let m = 0;   // in a row parallel to the road
      for (let s = sa, k = 0; k < n * 4 && m < n; k++, s += 6.2) { const p = pt(s, side, ex); if (!free(p, 2.4, 2.8, 0.9)) continue; claim(p, 2.4, true);
        const rot = p.rot + (R() < 0.5 ? PI : 0), kd = kinds[m % kinds.length];
        if (kd === 'amb') ambulance(p, rot); else if (kd === 'tuk') K.tukTuk(G(p.x, p.z), p.x, lowY(p, 1) + 0.02, p.z, rot, K.tukCols[Math.floor(R() * K.tukCols.length)]);
        else parkedCar(G(p.x, p.z), p.x, lowY(p, 1.2) + 0.02, p.z, rot, [[0.92, 0.92, 0.9], [0.74, 0.76, 0.78], [0.82, 0.8, 0.7]][m % 3], 5);
        st.vehicles++; m++; }
      return m; };
    const conesRow = (sa, n, side, ex, step) => { for (let k = 0; k < n; k++) { const p = pt(sa + k * step, side, ex); if (ok(p, 0.3)) trafficCone(p); } };

    /* ---- the hairpins (def.curves): the outside protected from 6 m before to 6 m after, two marshals past the exit ---- */
    const chev = [];   // the builder's chevron posts on the hairpins' outsides (kept clear)
    (K.def.curves || []).forEach(([d, , turn]) => { for (const o of [-10, 0, 10]) { const p = pt(sStart + d + o, -turn, 0.9); chev.push([p.x, p.z]); } });
    const nearChev = (p) => chev.some(([x, z]) => (p.x - x) ** 2 + (p.z - z) ** 2 < 0.9 * 0.9);
    (K.def.curves || []).forEach(([d, , turn], k) => {
      const c = T.corners.find(q => sStart + d >= q.i0 * ds - 6 && sStart + d <= q.i1 * ds + 6);
      const sa = c ? c.i0 * ds : sStart + d - 14, sb = c ? c.i1 * ds : sStart + d + 14, out = -turn, sm = sStart + d;
      if (V === 'b') for (let s = sa - 6; s <= sb + 6; s += 0.72) { const p = pt(s, out, 1.25); if (ok(p) && !nearChev(p)) { mine.push([p.x, p.z, 0.3]); tyre(p, Math.abs(s - sm) < 6 ? Math.round(s / 0.72) : -1); } }
      else if (V === 'c') for (let s = sa - 6; s <= sb + 6; s += 0.74) { const p = pt(s, out, 1.25); if (ok(p) && !nearChev(p)) { mine.push([p.x, p.z, 0.3]); sack(p, false); if (Math.round(s / 0.74) % 2) sack(pt(s + 0.37, out, 1.25), true); } }
      marshal(pt(sb + 9, out, 2.3), k, true); marshal(pt(sb + 11, out, 2.8), k + 1, false); conesRow(sb + 6, 2, out, 0.5, 2.2);
      if (k === 0 || k === 2) line(sm - 15, sm + 15, turn, 1.9);   // (the builder's spectators stand on the insides of hairpins 1 and 3)
    });

    /* ---- the start: tape or rail in front of the spectators, canopies, an ambulance, the officials' cars and three-wheelers behind, cones, marshals ---- */
    {
      const s0 = sStart;
      for (const side of [-1, 1]) line(s0 - 48, s0 + 38, side, 1.9);
      const sd = (() => { let a = 0, b = 0; for (let s = s0 - 70; s <= s0 - 20; s += 6) { const p = pt(s, 1, 6), q = pt(s, -1, 6); a += rough(p.x, p.z, 2.5) + (crowd(p.x, p.z, 2) ? 1 : 0); b += rough(q.x, q.z, 2.5) + (crowd(q.x, q.z, 2) ? 1 : 0); } return a <= b ? 1 : -1; })();
      for (let k = 0, s = s0 - 80; k < 2; k++) { const p = spot(s, s + 30, sd, [4.5, 6.5, 8.5], 2.3, 3, 0.9); if (p) { canopy(p, k ? TARP : CANVAS); s = p.s + 4.6; } }
      vehicles(s0 - 90, 1, -sd, 4.5, ['amb']); vehicles(s0 - 120, 4, sd, 4.5, ['tuk', 'car', 'tuk', 'tuk']);
      conesRow(s0 - 30, 4, 1, 0.45, 3); conesRow(s0 - 30, 4, -1, 0.45, 3);
      for (let k = 0; k < 3; k++) marshal(pt(s0 + 2 + k * 4, sd, 1.6), k, k === 0);
      police(pt(s0 - 60, -sd, 1.8)); police(pt(s0 - 58, -sd, 2.3), true);
    }

    /* ---- marshal posts along the road: every ~420 m, one with a flag on the outside, cones before it ---- */
    for (let s = sStart + 260, k = 0; s < sFin - 120; s += 420, k++) {
      const i = T.idx(s), side = T.br[i] > T.bl[i] ? 1 : -1;   // (the wider side: room to stand)
      const p = pt(s, side, 2); if (!ok(p, 1)) continue;
      marshal(p, k, true); if (k % 2 === 0) marshal(pt(s + 1.6, side, 2.4), k + 1, false);
    }

    /* ---- the side roads shut: a barricade across each mouth, a policeman or a soldier beside it ---- */
    if (K.SC && K.SC.ustja) K.SC.ustja.forEach(([a, b, side], k) => {
      const sm = (a + b) / 2; if (sm < sStart - 30 || sm > sFin + 30) return;
      const n = Math.max(1, Math.ceil((b - a + 1) / 2.3));
      for (let q = 0; q < n; q++) { const p = pt(a - 0.2 + (q + 0.5) * (b - a + 0.4) / n, side, 2.6); if (near(p.x, p.z).dd < 1.5) continue; closure(p, p.rot); }
      const pp = pt(b + 1.6, side, 2.4); if (ok(pp, 1)) police(pp, k % 3 === 2);
    });

    /* ---- the finish: tape or rail before it, a marshal with the flag, an ambulance and a pick-up, a canopy, marshals behind the line ---- */
    {
      const s1 = sFin;
      for (const side of [-1, 1]) line(s1 - 50, s1 + 12, side, 1.9);
      const sd = (() => { const i = T.idx(s1 + 20); return T.br[i] > T.bl[i] ? 1 : -1; })();
      marshal(pt(s1 + 1, -sd, 1.4), 0, true);
      const p = spot(s1 + 14, Math.min(sMax, s1 + 40), sd, [4.5, 6.5], 2.3, 3, 0.9); if (p) canopy(p, CANVAS);
      vehicles(Math.min(sMax, s1 + 24), 2, -sd, 4.5, ['amb', 'car']);
      for (let k = 0; k < 4; k++) marshal(pt(Math.min(sMax, s1 + 18 + k * 1.7), sd, 1.8 + (k % 2) * 0.8), k, false);
      conesRow(s1 + 8, 3, 1, 0.45, 2.4); conesRow(s1 + 8, 3, -1, 0.45, 2.4);
    }

    K.out.stats = K.out.stats || {}; K.out.danDirke = Object.assign({ moznost: V }, st);   // (read by the tests and tools/obremenitev.mjs)
  };
})();
