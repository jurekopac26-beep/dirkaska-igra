/* =========================================================================
   WORLD — Pikes Peak ('pikes', 'pikesg'): the small things by the Highway that OpenStreetMap maps within 60 m of it and the builder
   (js/world-pikes.js) did not have yet (docs/proge/pikes-osm.md, the list with the places; © OpenStreetMap contributors, ODbL 1.0):
   the restrooms at the Halfway Picnic Grounds, Glen Cove and Devil's Playground, Glen Cove's drinking water, the information boards at
   Halfway and Boulder Park, the street-side parking, the viewpoint above the creek, the power line in the forest and the footpaths
   (Crystal Trail; the path beside the ridge road, from Devil's Playground on).
   The track is a shortened Highway (6 km of 20), so a place is given in metres after the start (d), carried over between the places both
   roads have (Halfway, Glen Cove, Devil's Playground, Boulder Park); the sizes are the real ones.
   Called at the end of pkJunctions, on its own random stream (nothing else moves), into the scenery's chunks: no draw call of its own.
   K: the build's shared bits (buildPikes); fn: the ground { gy, near, slope, gcol, rail }.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.ext) return;
  const API = World.api, { box, cyl, gable, crAt, rng, vary, lerp, crH } = API;
  let T; API.sync.push(() => { ({ T } = API); });
  const PI = Math.PI;
  const C = {
    wood: [0.47, 0.32, 0.19], woodD: [0.31, 0.21, 0.13], pole: [0.36, 0.27, 0.19], wall: [0.56, 0.47, 0.37], roof: [0.3, 0.25, 0.2], conc: [0.6, 0.59, 0.56],
    door: [0.33, 0.24, 0.16], vent: [0.36, 0.36, 0.36], gravel: [0.44, 0.39, 0.33], path: [0.53, 0.45, 0.37], trod: [0.79, 0.65, 0.53], wire: [0.3, 0.31, 0.33], steel: [0.62, 0.64, 0.66],
    board: [0.86, 0.83, 0.72], map: [0.45, 0.58, 0.42], sky: [0.55, 0.68, 0.78],
  };
  const carC = [[0.86, 0.86, 0.87], [0.55, 0.13, 0.11], [0.2, 0.3, 0.5], [0.7, 0.62, 0.45], [0.24, 0.42, 0.35], [0.62, 0.64, 0.66]];

  World.ext.pikesOsm = function (K, fn) {
    const R = rng(7741), { scen, sStart } = K, { gy, near, slope, gcol } = fn;
    const st = { wc: 0, water: 0, boards: 0, bays: 0, cars: 0, poles: 0, path: 0, view: 0, miss: [], at: [] };
    // local frame beyond the barrier line, d metres after the start on a side (1 right, -1 left): at(u, v) -> [x, z], u along the road, v out from the line
    const fr = (d, side) => { const q = crAt(sStart + d), bar = side > 0 ? q.br : q.bl, ox = q.nx * side, oz = q.nz * side, x0 = q.px + ox * bar, z0 = q.pz + oz * bar;
      return { at: (u, v) => [x0 + q.tx * u + ox * v, z0 + q.tz * u + oz * v], rot: Math.atan2(q.tz, q.tx), out: [ox, oz], along: [q.tx, q.tz], hy: q.hy }; };
    const spread = (F, u, v, a, b) => { let lo = 1e9, hi = -1e9; for (const p of [-a, 0, a]) for (const q of [-b, 0, b]) { const [x, z] = F.at(u + p, v + q), y = gy(x, z); lo = Math.min(lo, y); hi = Math.max(hi, y); } return [lo, hi]; };
    const clear = (F, u, v, a, b, m) => { for (const p of [-a, 0, a]) for (const q of [-b, 0, b]) { const [x, z] = F.at(u + p, v + q); if (near(x, z).dd < (m || 1.5) || K.excluded(x, z)) return false; } return true; };
    // the best free, level spot for a footprint of a x b (half sizes) around d on a side: near the wanted offset v0, the ground's rise under it at most 'rise'
    const spot = (d, side, v0, a, b, o) => { const { du = 24, vMin = 2.5, vMax = v0 + 10, rise = 1.1, gap = 0 } = o || {}; let best = null;
      for (const sd of side ? [side] : [1, -1]) for (let u = -du; u <= du; u += 3) { const F = fr(d + u, sd);
        for (let v = Math.max(vMin, b + 1); v <= vMax; v += 1.5) { const [lo, hi] = spread(F, 0, v, a, b); if (hi - lo > rise || Math.abs(lo - F.hy) > 6 || !clear(F, 0, v, a + gap, b + gap)) continue;
          const k = Math.abs(u) * 0.12 + Math.abs(v - v0) * 0.25 + (hi - lo) * 3; if (!best || k < best.k) best = { k, F, v, lo, hi, d: d + u, side: sd }; } }
      return best; };
    const put = (F, u, v, y, su, sy, sv, col, top, a) => { const [x, z] = F.at(u, v); box(scen.get(x, z), x, y, z, su, sy, sv, F.rot + (a || 0), col, top, true); };
    const keep = (F, u, v, r) => { const [x, z] = F.at(u, v); K.excl.push({ x, z, r }); };

    /* ---- the restrooms: vault toilets as in the National Forests, a small block on a concrete slab, a low gable roof, a door to the road, the vent pipe ---- */
    const toilet = (name, d, side, v0, o) => { const p = spot(d, side, v0, 1.7, 1.5, o); if (!p) { st.miss.push(name); return; }
      st.at.push([name, Math.round(p.d), p.side, p.v]); const { F, v, lo, hi } = p, y = hi + 0.04, H = 2.35, L = 2.7, D = 2.3, [x, z] = F.at(0, v);
      put(F, 0, v, lo - 0.3, L + 0.9, y - lo + 0.36, D + 1.1, C.conc);
      put(F, 0, v, y + 0.06, L, H, D, vary(C.wall, R, 0.06));
      put(F, 0, v - D / 2 - 0.02, y + 0.06, 0.95, 2.05, 0.06, C.door); put(F, 0.95, v - D / 2 - 0.03, y + 1.35, 0.26, 0.34, 0.05, C.board);
      gable(scen.get(x, z), x, y + H + 0.04, z, L + 0.7, D + 0.9, 0.75, F.rot, C.roof, C.wall);
      { const [px, pz] = F.at(0.8, v + D / 2 + 0.12); cyl(scen.get(px, pz), px, y, pz, 0.13, H + 1.5, 6, C.vent, C.vent); }
      keep(F, 0, v, 3.4); st.wc++; };
    toilet('Halfway A', 1014, 1, 12, { gap: 1.5 }); toilet('Halfway B', 1018, 1, 12, { gap: 1.5 });   // (clear of the open shelter)
    toilet('Glen Cove', 2683, -1, 16, { du: 45, vMax: 34, rise: 1.6 });
    toilet("Devil's Playground", 4056, 1, 14, { du: 36, vMax: 26, rise: 1.6 });

    /* ---- Glen Cove's drinking water: a stone-coloured post with a bowl on a small slab ---- */
    { const p = spot(2683, -1, 8, 0.7, 0.7, { du: 45, vMax: 26 });
      if (p) { const { F, v, lo, hi } = p, [x, z] = F.at(0, v); put(F, 0, v, lo - 0.2, 1.5, hi - lo + 0.28, 1.5, C.conc); cyl(scen.get(x, z), x, hi, z, 0.17, 0.92, 7, C.conc, C.conc);
        cyl(scen.get(x, z), x, hi + 0.88, z, 0.2, 0.14, 8, C.steel, C.sky, 0.27); keep(F, 0, v, 1.4); st.water++; } else st.miss.push('drinking water'); }

    /* ---- the information boards: two posts, a sloping panel (a map and a text, only as blocks of colour), a little shingle roof ---- */
    const board = (name, d, side, v0) => { const p = spot(d, side, v0, 1.2, 0.6, { du: 30, vMin: 1.6 }); if (!p) { st.miss.push(name); return; }
      st.at.push([name, Math.round(p.d), p.side, p.v]); const { F, v, lo } = p, [x, z] = F.at(0, v);
      for (const u of [-0.95, 0.95]) put(F, u, v, lo - 0.3, 0.16, 2.55, 0.16, C.woodD);
      put(F, 0, v, lo + 0.8, 1.8, 1.15, 0.08, C.wood); put(F, 0, v - 0.05, lo + 0.86, 1.66, 1.02, 0.04, C.board);
      put(F, -0.38, v - 0.08, lo + 0.98, 0.7, 0.76, 0.03, C.map); put(F, 0.4, v - 0.08, lo + 1.4, 0.6, 0.34, 0.03, C.sky);
      for (const h of [0.98, 1.1, 1.22]) put(F, 0.4, v - 0.08, lo + h, 0.6, 0.045, 0.03, C.woodD);
      gable(scen.get(x, z), x, lo + 2.2, z, 2.4, 0.95, 0.42, F.rot, C.roof, C.wood); keep(F, 0, v, 1.8); st.boards++; };
    board('Halfway board', 1004, 1, 5); board('Boulder Park board', 5361, 1, 5);

    /* ---- street-side parking: a gravel strip along the barrier line (its outer ring in the ground's own colour: no seam), a few cars nose to tail;
       only on the side OSM has it, where the line has no rail and the ground beyond it is level (else it is left out: st.miss) ---- */
    // (demo, the paved road only: the gravel wears out unevenly into the ground at its ends and outer rim, in the ground's own mesh and grain, and runs in towards the road; as a plain patch it lay there as a sharp rectangle)
    const stripM = (d0, d1, side, v0, v1) => { const nu = Math.round(d1 - d0), nv = Math.round((v1 - v0) / 0.6), V = [], ss = (a, b, t) => { t = Math.min(1, Math.max(0, (t - a) / (b - a))); return t * t * (3 - 2 * t); };
      for (let a = 0; a <= nu; a++) { const F = fr(d0 + (d1 - d0) * a / nu, side); for (let b = 0; b <= nv; b++) { const v = v0 + (v1 - v0) * b / nv, [x, z] = F.at(0, v), u = Math.min(a, nu - a), n = crH(Math.round(x), Math.round(z), 51), edge = !(a && b && a < nu && b < nv);
        const k = edge && b ? 0 : ss(0, 4.5, u - 1.6 * n - 1.2 * (v - v0) / (v1 - v0)) * ss(0, 1.2, v1 - v - 0.8 * n) * (b ? 1 : 0.55), g = gcol(x, z), l = 0.92 + 0.14 * n;
        V.push([[x, gy(x, z) + (edge ? 0.015 : 0.05), z], [0, 1, 2].map(q => g[q] + (C.gravel[q] * l - g[q]) * k), k]); } }
      for (let a = 0; a < nu; a++) for (let b = 0; b < nv; b++) { const i = a * (nv + 1) + b, [p0, p1, p2, p3] = (side > 0 ? [i, i + nv + 1, i + nv + 2, i + 1] : [i + 1, i + nv + 2, i + nv + 1, i]).map(j => V[j]);
        K.krpa(p0[0], p1[0], p2[0], p3[0], [p0[1], p1[1], p2[1], p3[1]], [p0[2], p1[2], p2[2], p3[2]]); } };
    const strip = (d0, d1, side, v0, v1) => { const nu = Math.max(2, Math.round((d1 - d0) / 2)), nv = Math.max(2, Math.round((v1 - v0) / 1.6)), V = [];
      for (let a = 0; a <= nu; a++) { const F = fr(d0 + (d1 - d0) * a / nu, side); for (let b = 0; b <= nv; b++) { const [x, z] = F.at(0, v0 + (v1 - v0) * b / nv), k = 0.93 + R() * 0.12, edge = !(a && b && a < nu && b < nv);
        V.push([[x, gy(x, z) + 0.06, z], edge ? gcol(x, z) : [C.gravel[0] * k, C.gravel[1] * k, C.gravel[2] * k]]); } }
      if (T.def.id === 'pikes') return stripM(d0, d1, side, 0.25, v1);
      for (let a = 0; a < nu; a++) for (let b = 0; b < nv; b++) { const i = a * (nv + 1) + b, q = side > 0 ? [i, i + nv + 1, i + nv + 2, i + 1] : [i + 1, i + nv + 2, i + nv + 1, i], [p0, p1, p2, p3] = q.map(j => V[j]);
        K.noShadow(p0[0][0], p0[0][2]).quadUp(p0[0], p1[0], p2[0], p3[0], [p0[1], p1[1], p2[1], p3[1]]); } };
    const bay = (name, d, side, L, cars, W) => { let best = null; W = W || 5.4;
      for (const sd of [side]) for (let u = -90; u <= 90; u += 3) { let ok = true, lo = 0;
        for (let a = -L / 2; a <= L / 2 && ok; a += 2.5) { const F = fr(d + u + a, sd), i = T.idx(sStart + d + u + a); if (fn.rail[sd > 0 ? 1 : 0][i]) { ok = false; break; }
          for (const v of [1.2, W / 2, W]) { const [x, z] = F.at(0, v); if (near(x, z).dd < 0.9 || K.excluded(x, z) || slope(x, z) > 0.42) { ok = false; break; } lo = Math.max(lo, Math.abs(gy(x, z) - F.hy)); } }
        if (!ok || lo > 2.2) continue; const k = Math.abs(u) * 0.05 + lo; if (!best || k < best.k) best = { k, d: d + u, sd }; }
      if (!best) { st.miss.push(name); return null; }
      st.at.push([name, Math.round(best.d), best.sd]);
      strip(best.d - L / 2, best.d + L / 2, best.sd, 0.5, W);
      for (let n = 0; n < cars; n++) { const F = fr(best.d - L / 2 + 4.5 + n * 6.4 + R() * 0.7, best.sd), [x, z] = F.at(0, 0.5 + (W - 0.5) * 0.56); K.carPk(x, z, F.rot + (best.sd > 0 ? 0 : PI) + (R() - 0.5) * 0.07, vary(carC[Math.floor(R() * carC.length)], R, 0.12)); st.cars++; }
      for (let a = -L / 2; a <= L / 2; a += 4) keep(fr(best.d + a, best.sd), 0, W / 2, W / 2 + 0.9);
      st.bays++; return best; };
    bay('parking 5911', 1572, 1, 30, 3); bay('parking 7225', 1986, -1, 18, 2, 4.4); bay('parking Boulder Park', 5350, 1, 18, 2, 4.4);
    /* ---- Glen Cove's surfaced car park across the road from the inn (OSM: amenity=parking, parking=surface, on the right going up, 2799-2849 m, 9 m from the road): asphalt on
       the level shoulder beyond the guardrail, its two mouths are side-road entries (PK_JN, d 2834 and 2866), cars in marked stalls. Only the asphalt track; its own random numbers ---- */
    if (T.def.id === 'pikes') { const Q = rng(4127), L = 44, W = 9.2, d0 = 2828, asph = [0.3, 0.305, 0.342], line = [0.84, 0.84, 0.8];
      const at = (u, v) => fr(d0 + u, 1).at(0, v), vs = [0.4, 0.9, 3.4, 6, W - 0.5, W];
      let ok = true; for (let u = 1; u < L && ok; u += 3) for (const v of [2, W - 1]) { const [x, z] = at(u, v), F = fr(d0 + u, 1); if (near(x, z).dd < 0.9 || Math.abs(gy(x, z) - F.hy) > 2.2) ok = false; }
      if (!ok) st.miss.push('parking Glen Cove'); else { st.at.push(['parking Glen Cove', d0 + L / 2, 1]);
        const quad = (p, cs, lift) => { const q = p.map(([u, v]) => { const [x, z] = at(u, v); return [x, fn.under(x, z) + lift, z]; }); K.noShadow(q[0][0], q[0][2]).quadUp(q[0], q[1], q[2], q[3], cs); };
        const inM = (u) => [6, 38].some(m => Math.abs(u - m) < 3), col = (u, v) => { if (u === 0 || u === L || v === W || (v === vs[0] && !inM(u))) return gcol(...at(u, v)); const k = 0.94 + 0.1 * Math.abs(Math.sin(u * 1.7 + v * 2.3)); return asph.map(c => c * k); };
        for (let u = 0; u < L; u += 2) for (let b = 0; b + 1 < vs.length; b++) { const p = [[u, vs[b]], [u + 2, vs[b]], [u + 2, vs[b + 1]], [u, vs[b + 1]]]; quad(p, p.map(q => col(...q)), 0.07); }
        // stalls 2.75 m wide along the outer edge, two thirds of them taken
        for (let u = 1.4; u <= L - 1; u += 2.75) { quad([[u, W - 5.2], [u + 0.17, W - 5.2], [u + 0.17, W - 0.7], [u, W - 0.7]], [line, line, line, line], 0.16);
          if (u + 2.75 > L - 1 || Q() > 0.68) continue; const F = fr(d0 + u + 1.43, 1), [x, z] = F.at(0, W - 3 + Q() * 0.3); K.carPk(x, z, F.rot + (Q() < 0.8 ? 1 : -1) * PI / 2 + (Q() - 0.5) * 0.06, vary(carC[Math.floor(Q() * carC.length)], Q, 0.12)); st.cars++; }
        for (let u = 0; u <= L; u += 4) for (const v of [2.5, 7]) keep(fr(d0 + u, 1), 0, v, 3.4);
        st.bays++; } }
    /* the viewpoint above the creek: a short gravel pull-out with a log rail on its outer edge */
    { const b = bay('viewpoint', 1525, -1, 14, 0, 4.6);
      if (b) { for (let a = -6; a <= 6; a += 3) { const F = fr(b.d + a, b.sd), [x, z] = F.at(0, 4.7), y = gy(x, z); put(F, 0, 4.7, y - 0.3, 0.2, 1.25, 0.2, C.woodD);
          if (a < 6) { const G = fr(b.d + a + 3, b.sd), [x2, z2] = G.at(0, 4.7), g = scen.get(x, z), y2 = gy(x2, z2); for (const h of [0.45, 0.85]) bar(g, [x, y + h, z], [x2, y2 + h, z2], 0.14, C.wood); } }
        st.view = 1; } }

    // a thin straight bar between two points (a rail, a wire): two crossed ribbons, seen from every side
    function bar(g, a, b, w, col) { const dx = b[0] - a[0], dz = b[2] - a[2], L = Math.hypot(dx, dz) || 1, nx = -dz / L * w / 2, nz = dx / L * w / 2, h = w / 2, m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
      g.quadO([a[0] - nx, a[1] + h, a[2] - nz], [b[0] - nx, b[1] + h, b[2] - nz], [b[0] + nx, b[1] + h, b[2] + nz], [a[0] + nx, a[1] + h, a[2] + nz], col, [m[0], m[1] - 1, m[2]]);
      for (const s of [1, -1]) g.quadO([a[0] + nx * s, a[1] - h, a[2] + nz * s], [b[0] + nx * s, b[1] - h, b[2] + nz * s], [b[0] + nx * s, b[1] + h, b[2] + nz * s], [a[0] + nx * s, a[1] + h, a[2] + nz * s], col, [m[0] - nx * s * 9, m[1], m[2] - nz * s * 9]); }

    /* ---- the power line: wooden poles with a cross-arm and three wires, 29 m from the road on the left for the 270 m OSM has beside it ---- */
    { const ps = []; for (const d of [1296, 1338, 1380, 1422]) { let b = null; for (let u = -9; u <= 9; u += 3) for (const v of [22, 19, 25, 16]) { const F = fr(d + u, -1), [x, z] = F.at(0, v); if (near(x, z).dd < 8 || K.excluded(x, z) || slope(x, z) > 0.95) continue;
          const k = Math.abs(u) + Math.abs(v - 22); if (!b || k < b.k) b = { k, x, z, y: gy(x, z) }; } if (b) ps.push(b); }
      const H = 9.6, tops = ps.map((p, k) => { const a = ps[Math.max(0, k - 1)], b = ps[Math.min(ps.length - 1, k + 1)], dx = b.x - a.x, dz = b.z - a.z, L = Math.hypot(dx, dz) || 1, ux = -dz / L, uz = dx / L, g = scen.get(p.x, p.z);
        cyl(g, p.x, p.y - 0.4, p.z, 0.17, H + 0.4, 6, C.pole, C.pole, 0.12); box(g, p.x, p.y + H - 0.75, p.z, 2.3, 0.14, 0.12, Math.atan2(uz, ux), C.woodD, null, false); K.excl.push({ x: p.x, z: p.z, r: 3 }); st.poles++;
        return [-1, 0, 1].map(o => [p.x + ux * o, p.y + H - (o ? 0.55 : -0.05), p.z + uz * o]); });
      for (let k = 0; k + 1 < tops.length; k++) for (let j = 0; j < 3; j++) { const a = tops[k][j], b = tops[k + 1][j], n = 6; let p = a;   // (a sag of 0.8 m in the middle)
        for (let q = 1; q <= n; q++) { const t = q / n, c = [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - 3.2 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; bar(K.noShadow(p[0], p[2]), p, c, 0.05, C.wire); p = c; } } }

    /* ---- the footpaths: a strip of packed fine gravel 1.2 m wide, draped on the ground beside the road; it breaks off where the ground is too steep,
       at other things and where another leg of the road is nearer. Its verge is not kept clear of anything (so no tree or spectator moves) ---- */
    // the paths (both roads) lie in the ground's own material: trodden earth in the middle, out to a rim of uneven width in the ground's own colour (no ribbon edge), small stones kicked aside along it
    const trail = (a, b, p, nx, nz, w, k, m, hs) => { const gM = fn.gMean, up = (x, z) => { const gx = gy(x + 2, z) - gy(x - 2, z), gz = gy(x, z + 2) - gy(x, z - 2), l = Math.hypot(gx, 4, gz); return [-gx / l, 4 / l, -gz / l]; };
      b.w = [-1, 1].map(s => w * (1.25 + 0.95 * hs(p[0], p[1], s))); b.n = [nx / w, nz / w]; b.q = b.w.map((v, i) => v * (0.38 + 0.2 * hs(p[1], p[0], i))); b.k = k; b.m = m; if (!a) return;
      const L = Math.hypot(p[0] - a.p[0], p[1] - a.p[1]), n = Math.max(1, Math.round(L / 0.8)); let A = null;
      for (let i = 0; i <= n; i++) { const t = i / n, mix = (u, v) => u + (v - u) * t, x = mix(a.p[0], p[0]), z = mix(a.p[1], p[1]), ux = mix(a.n[0], b.n[0]), uz = mix(a.n[1], b.n[1]), e = i % n ? 1 : 0;
        const o = [-mix(a.w[0], b.w[0]) - e * 0.3 * (hs(x, z, 3) - 0.4), -mix(a.q[0], b.q[0]), mix(a.q[1], b.q[1]), mix(a.w[1], b.w[1]) + e * 0.3 * (hs(x, z, 4) - 0.4)], mm = mix(a.m, b.m), kk = mix(a.k, b.k);
        const B = o.map((v, q) => { const X = x + ux * v, Z = z + uz * v, g = gcol(X, Z), rim = q === 0 || q === 3, f = kk * (0.9 + 0.2 * hs(X, Z, 5)); return { P: [X, gy(X, Z) + (rim ? 0.03 : 0.055), Z], N: up(X, Z), U: [X / 3.4, -Z / 3.4], C: g.map((c, j) => (rim ? c : (C.trod[j] * (1 - mm) + c * mm) * f) / gM) }; });
        if (A) for (let q = 0; q < 3; q++) { const c = [A[q], A[q + 1], B[q + 1], B[q]], P = c.map(v => v.P); K.flatAt(x, z)[0].quadON(...P, ...c.map(v => v.N), [x, Math.min(...P.map(v => v[1])) - 5, z], ...c.map(v => v.C), c.map(v => v.U)); }
        A = B;
        if (i) for (const s of [0, 3]) { if (hs(x, z, 10 + s) > 0.42) continue; const v = o[s] * (0.72 + 0.5 * hs(z, x, s)), X = x + ux * v, Z = z + uz * v, r = 0.06 + 0.17 * Math.pow(hs(X, Z, 6), 2.2), y = gy(X, Z) + r * 0.25, c0 = hs(X, Z, 7), f = 0.8 + 0.45 * hs(X, Z, 8), col = [lerp(0.46, 0.56, c0) * f, lerp(0.43, 0.46, c0) * f, lerp(0.41, 0.41, c0) * f];
          const vs = API.ICO_V.map((q, j) => { const h = 0.78 + 0.44 * hs(X + j, Z, 9); return [X + q[0] * r * h * 1.2, y + q[1] * r * h * 0.75, Z + q[2] * r * h]; }), cv = API.ICO_V.map((q) => { const t = 0.68 + 0.36 * Math.max(0, q[1]); return [col[0] * t, col[1] * t, col[2] * t]; });
          const G = K.noShadow(X, Z); for (const q of API.ICO_F) G.triO(vs[q[0]], vs[q[1]], vs[q[2]], cv[q[0]], [X, y, Z], cv[q[1]], cv[q[2]]); st.stones = (st.stones || 0) + 1; } } };
    const path = (d0, d1, side, vOf, step) => { const w2 = 0.6, runs = []; let run = null;
      for (let d = d0; d <= d1; d += step || 2.5) { const F = fr(d, side), v = vOf(d), [x, z] = F.at(0, v), i = T.idx(sStart + d), n = near(x, z), q = run && run[run.length - 1];
        if (n.dd < 2.2 || Math.abs(n.i - i) * T.ds > 60 || K.excluded(x, z) || slope(x, z) > 0.6 || Math.abs(gy(x, z) - F.hy) > 9) { run = null; continue; }
        if (q && Math.hypot(x - q[0], z - q[1]) < 0.9) continue;   // (the inside of a bend: the places bunch up)
        if (!q || Math.hypot(x - q[0], z - q[1]) > 8) runs.push(run = []);
        run.push([x, z]); }
      const redko = (T.def.id === 'pikes' || T.def.id === 'pikesg') && fn.gMean, hs = (x, z, q) => { const v = Math.sin(x * 12.9898 + z * 78.233 + q * 37.719) * 43758.5453; return v - Math.floor(v); };
      for (let P of runs) { if (P.length < 5) continue;
        for (let k = 0; k < 6; k++) P = P.map((p, i) => i && i < P.length - 1 ? [0, 1].map(j => (P[i - 1][j] + 2 * p[j] + P[i + 1][j]) / 4) : p);   // (rounded: no kinks)
        let a = null; P.forEach((p, i) => { const q = P[Math.max(0, i - 1)], r = P[Math.min(P.length - 1, i + 1)], L = Math.hypot(r[0] - q[0], r[1] - q[1]) || 1, w = i && i < P.length - 1 ? w2 : 0.15, nx = -(r[1] - q[1]) / L * w, nz = (r[0] - q[0]) / L * w;
          const e = (s) => { const X = p[0] + nx * s, Z = p[1] + nz * s; return [X, gy(X, Z) + 0.06, Z]; }, mx = gcol(p[0], p[1]), m = (mx[0] + mx[1] + mx[2]) / 3 > 0.6 ? 0.7 : 0.3, k = 0.95 + R() * 0.1;   // (snow lies on it too)
          const b = { l: e(-1), r: e(1), c: [0, 1, 2].map(j => (C.path[j] * (1 - m) + mx[j] * m) * k), p };
          if (redko) { trail(a, b, p, nx, nz, w, k, m, hs); if (a) st.path += Math.hypot(p[0] - a.p[0], p[1] - a.p[1]); a = b; return; }
          if (a) { K.noShadow(p[0], p[1]).quadUp(a.l, b.l, b.r, a.r, [a.c, b.c, b.c, a.c]); st.path += Math.hypot(p[0] - a.p[0], p[1] - a.p[1]); } a = b; }); } };
    const wob = (d) => 1.6 * Math.sin(d / 23) + 0.9 * Math.sin(d / 9.1 + 1);
    // both on the left; the ridge path is beside the road only on these stretches (in between it runs 85-240 m away)
    path(47, 100, -1, (d) => 4 + (d - 47) * 0.45 + wob(d) * 0.4);          // Crystal Trail
    const ridge = (d) => 5.5 + 2.5 * Math.sin(d / 41) + wob(d) * 0.6;
    path(4056, 4545, -1, ridge); path(5049, 5157, -1, ridge);
    path(5367, 5377, -1, (d) => 2.5 + (d - 5367) * 1.8, 0.7);          // crossing the zone beside the road at Boulder Park ...
    path(5995, 6006, -1, (d) => 2.5 + (6006 - d) * 2.4, 0.6);          // ... and coming up to it below the summit
    st.path = Math.round(st.path); K.out.pkOsmStats = st; World.ext.pikesOsm.last = st;
  };
})();
