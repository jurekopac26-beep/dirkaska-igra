/* =========================================================================
   WORLD — Meteora, Greece (docs/proge/meteora.md): the road from the village of Kastraki up between the sandstone and conglomerate pillars
   above the plain of Thessaly, past the monasteries on the rock tops, to the end of the road below the last of them. Built by the shared world
   of the mountain passes (js/world-prelaz.js, buildPrelaz) with a look of its own (PL_LOOK.meteora) and its own landmarks (L.pre, L.extra):
   - the pillars: shaped by the elevation model (Copernicus DEM GLO-30): its local tops with a relief of their own near the land cover's rock
     cells (def.lc class 4) or a monastery; their outline from where the model's ground falls away round each top, the near-sheer walls the
     30 m cells round off rebuilt between the foot and a flat lid, grey and buff conglomerate in beds, darker streaks where the rain runs;
   - the rock walls: along OpenStreetMap's cliffs (def.cliffs, natural=cliff, tools/meteora/pecine.py) near the road, their height only
     from the elevation model (its top above the line, its foot below it), the same conglomerate in beds under a narrow lid;
   - the monasteries: OpenStreetMap's footprints away from the village (more than ~1.5 km along the road from the start), in place of the
     shared builder's huts: walls of pale stone and ochre plaster on a plinth, low gables of red tiles, small dark windows, one small dome on
     the largest building of each group;
   - in Kastraki the shared builder's houses with red tiled roofs, the oak scrub and the plane trees (forest 'med').
   On the drop side the steel barrier in the village and on the hairpins, the low stone wall among the monasteries (L.railStone); the car cannot fall (no def.drops). Places from OpenStreetMap (ODbL 1.0); all generic:
   no names, letters, signs or symbols
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK) return;
  const API = World.api;
  const { box, caGround, clamp, cyl, rng, vary, vrDist, vrLC } = API;
  const gable = World.gable;
  let T;   // (World's, for the build under way)
  API.sync.push(() => { ({ T } = API); });

  /* ---- the look: Meteora at the end of summer: the dry grass of the slopes, the dark green of the oak scrub and the plane trees, the grey
     and buff conglomerate of the pillars streaked darker where the rain runs down; the plain's haze in the distance ---- */
  const LOOK = API.PL_LOOK.meteora = {
    seed: 6230, board: 'METEORA', sub: 'GREECE', banner: ['KASTRAKI · END OF THE ROAD', '254 M → 504 M · 5.9 KM'],
    grass: [0.6, 0.56, 0.4], grassDry: [0.68, 0.61, 0.45], grassLush: [0.44, 0.48, 0.3], shrub: [0.26, 0.33, 0.2],
    rock: [0.6, 0.58, 0.54], rockWarm: [0.66, 0.6, 0.5], lichen: [0.52, 0.52, 0.46], scree: [0.62, 0.59, 0.53],
    bank: [0.6, 0.54, 0.42], flowers: 0.12,
    sat: 0.5, satV: 1.08, snowLine: 9000, snowC: [1.0, 1.02, 1.06],
    rockCols: [[0.62, 0.6, 0.56], [0.68, 0.64, 0.58], [0.55, 0.54, 0.51], [0.7, 0.63, 0.52], [0.6, 0.56, 0.5], [0.74, 0.7, 0.63]],   // (the conglomerate: grey, buff, ochre where weathered)
    centre: [0.95, 0.95, 0.92], dash: [3, 9], solidNear: 40,
    chev: ['#16161a', '#f2c418'], warn: 'tri', rail: 'steel', shoulder: [0.62, 0.58, 0.48], hills: 1,
    fans: [[0.95, 0.95, 0.94], [0.12, 0.34, 0.68], [0.84, 0.48, 0.12], [0.62, 0.12, 0.12], [0.2, 0.42, 0.3], [0.78, 0.7, 0.55], [0.4, 0.42, 0.46], [0.55, 0.5, 0.42]],
    cars: [[0.94, 0.94, 0.93], [0.78, 0.79, 0.8], [0.62, 0.64, 0.66], [0.72, 0.18, 0.14], [0.72, 0.66, 0.55], [0.22, 0.38, 0.62]],
    roofs: [[0.66, 0.3, 0.2], [0.6, 0.27, 0.18], [0.72, 0.38, 0.26]],   // (the red tiles of Thessaly)
    sheep: 0, portal: 0, forest: 'med', treeline: 9000, shrubR: 110,
    // (the far view: the plain of Thessaly to the south, the Pindus foothills to the north and west, oak woods on them, no snow in summer)
    far: { lo: [0.56, 0.54, 0.4], hi: [0.6, 0.58, 0.5], dw: [0.32, 0.38, 0.24], snow: 9000, tree: [900, 500], fc: [0.24, 0.32, 0.18], dwb: [0, 150, 900, 700], rk: [500, 800], wet: [0.14, 0.34, 0.5] },
  };

  let MONA = [];   // (the monasteries' buildings: OpenStreetMap's footprints away from the village, taken from the shared builder)
  const VILLAGE = 1500;   // (metres along the road from the start: Kastraki's houses; beyond it the monasteries')

  /* ---- the drop side: in Kastraki and on the two hairpins the steel barrier, from the village up among the monasteries the low wall of the
     conglomerate's stone (the approximation: where each stands is not in the map's data) ---- */
  const PINS = [2578, 3840];   // (metres from the start: the two hairpins, def.names)
  LOOK.railStone = function (i) {
    const d = (i - T.idx(T.startS)) * T.ds;
    return d > VILLAGE && !PINS.some(p => Math.abs(d - p) < 160);
  };

  /* ---- before the terrain: the monasteries' buildings taken from the shared builder's huts (L.extra builds them), the village's left to it ---- */
  LOOK.pre = function ({ blds }) {
    const i0 = T.idx(T.startS);
    MONA = [];
    for (let k = blds.length - 1; k >= 0; k--) {
      const b = blds[k]; let bi = 0, bd = 1e18;
      for (let i = 0; i < T.N; i += 2) { const d = (T.px[i] - b.x) ** 2 + (T.pz[i] - b.z) ** 2; if (d < bd) { bd = d; bi = i; } }
      if ((bi - i0) * T.ds > VILLAGE) MONA.push(blds.splice(k, 1)[0]);
    }
  };

  /* ---- the pillars and the monasteries, after the rest of the road is built ---- */
  LOOK.extra = function ({ scen, out }) {
    const G = (x, z) => caGround(x, z);
    const st = { pillars: 0, walls: 0, buildings: 0, windows: 0, domes: 0 };
    const def = T.def, R = rng(LOOK.seed + 33);

    // the pillars, shaped by the elevation model: its local tops (the highest within ~32 m) with a relief of their own (at least 25 m above
    // the lowest ground ~64 m round them), with the rock cells on their sides (within ~120 m) or a monastery, and the tops of the cliffs the
    // rock cells' clusters climb to; away from the road. From each top, in 24 directions, the model's ground is followed outward (up to
    // ~70 m): to the lid (rTop, where it falls below the pillar's flat top) and to the foot (rBase, four fifths of the relief down). Between
    // the foot and the lid stand the near-sheer walls the 30 m cells round off (grey and buff conglomerate in horizontal beds, darker
    // streaks down them where the rain runs); the flat lid under the model's summit, lowered under the monasteries on it, so they stand on top
    const stebri = [];
    if (def.dem) {
      const D = def.dem, S = 16, gx0 = D.x0 + 8, gz0 = D.z0 + 8, nx = Math.floor((D.nx - 1) * D.cell / S), nz = Math.floor((D.nz - 1) * D.cell / S);
      const H = new Float32Array(nx * nz);
      for (let j = 0; j < nz; j++) for (let i = 0; i < nx; i++) H[j * nx + i] = G(gx0 + i * S, gz0 + j * S);
      const at = (i, j) => H[clamp(j, 0, nz - 1) * nx + clamp(i, 0, nx - 1)], cand = [];
      for (let j = 3; j < nz - 3; j++) for (let i = 3; i < nx - 3; i++) {
        const y = at(i, j); let top = true;
        for (let b = -2; b <= 2 && top; b++) for (let a = -2; a <= 2; a++) if ((a || b) && at(i + a, j + b) > y) { top = false; break; }
        if (!top) continue;
        let lo = y; for (let k = 0; k < 16; k++) { const t = k / 16 * Math.PI * 2; lo = Math.min(lo, at(i + Math.round(Math.cos(t) * 4), j + Math.round(Math.sin(t) * 4))); }
        const x = gx0 + i * S, z = gz0 + j * S, rel = y - lo;
        if (rel < 25 || vrDist(x, z) < 30 || vrDist(x, z) > 400) continue;   // (within the detailed ground, caGround < 470 m)
        let rock = MONA.some(b => Math.hypot(b.x - x, b.z - z) < 120);
        for (let k = 0; k < 12 && !rock; k++) { const t = k / 12 * Math.PI * 2; for (const r of [0, 40, 80, 120]) if (vrLC(x + Math.cos(t) * r, z + Math.sin(t) * r) === 4) { rock = true; break; } }
        if (rock) cand.push({ x, z, y, rel });
      }
      // (and the rock cells' clusters on the 96 m grid: from the highest cell of each up the model's slope to the top of its cliff; most of the
      // pillars are narrower than the model's cells, so its summits are few, but the bare rock of their walls is in the land cover)
      const LC = def.lc, cl = new Map();
      if (LC) for (let j = 0; j < LC.nz; j++) for (let i = 0; i < LC.nx; i++) {
        const x = LC.x0 + (i + 0.5) * LC.cell, z = LC.z0 + (j + 0.5) * LC.cell;
        if (vrLC(x, z) !== 4) continue;
        const k = Math.floor(x / 96) + ',' + Math.floor(z / 96), o = cl.get(k) || { x, z, y: -1e9, n: 0 }, y = G(x, z); o.n++;
        if (y > o.y) { o.x = x; o.z = z; o.y = y; } cl.set(k, o);
      }
      for (const o of cl.values()) {
        if (o.n < 3) continue;
        let x = o.x, z = o.z, y = o.y;
        for (let it = 0; it < 12; it++) { let bx = x, bz = z, by = y;
          for (let k = 0; k < 8; k++) { const t = k / 8 * Math.PI * 2, xx = x + Math.cos(t) * 8, zz = z + Math.sin(t) * 8, yy = G(xx, zz); if (yy > by) { bx = xx; bz = zz; by = yy; } }
          if (by <= y) break; x = bx; z = bz; y = by; }
        let lo = y; for (let k = 0; k < 16; k++) { const t = k / 16 * Math.PI * 2; lo = Math.min(lo, G(x + Math.cos(t) * 64, z + Math.sin(t) * 64)); }
        if (y - lo >= 25 && vrDist(x, z) >= 30 && vrDist(x, z) <= 400) cand.push({ x, z, y, rel: y - lo });
      }
      // (the monasteries' own rocks first: every one of them stands on a pillar's top; its OSM footprints grouped, the model's ground falling away from it gives the wall)
      const grp = [];
      for (const b of MONA) { let q = grp.find(o => Math.hypot(o.x - b.x, o.z - b.z) < 45); if (!q) grp.push(q = { x: b.x, z: b.z, n: 0, sx: 0, sz: 0, bs: [] }); q.bs.push(b); q.sx += b.x; q.sz += b.z; q.n++; q.x = q.sx / q.n; q.z = q.sz / q.n; }
      for (const q of grp) { if (vrDist(q.x, q.z) > 400) continue; const y = G(q.x, q.z); let lo = 1e9;
        for (let k = 0; k < 16; k++) { const t = k / 16 * Math.PI * 2; lo = Math.min(lo, G(q.x + Math.cos(t) * 64, q.z + Math.sin(t) * 64)); }
        if (q.bs.every(b => vrDist(b.x, b.z) > 20)) cand.push({ x: q.x, z: q.z, y, rel: y - lo, mona: q.bs }); }
      cand.sort((a, b) => (b.mona ? 1e3 : 0) + b.rel - (a.mona ? 1e3 : 0) - a.rel);
      const ND = 24, RC = LOOK.rockCols, march = (p, t, hh, r0) => { let r = r0; while (r < 48 && G(p.x + Math.cos(t) * r, p.z + Math.sin(t) * r) > hh) r += 4; return r; };
      for (const p of cand) {
        if (stebri.length >= 40) break;
        if (stebri.some(o => Math.hypot(o.x - p.x, o.z - p.z) < Math.max(36, o.r + 24))) continue;   // (no two overlapping)
        const dirs = []; for (let k = 0; k < ND; k++) dirs.push(k / ND * Math.PI * 2);
        let lid = p.y - p.rel * 0.15, rT, rB, rW, near = [];
        if (p.mona) {   // (a monastery's rock: the top its footprint and 6 m round it, 22 m over its highest ground; the wall down to the model's ground all round)
          const cs = [], cg = b => { const c = Math.cos(b.ang), s = Math.sin(b.ang); return [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => [b.x + c * u * b.L / 2 - s * v * b.W / 2, b.z + s * u * b.L / 2 + c * v * b.W / 2]); };
          let top = -1e9; for (const b of p.mona) for (const [x, z] of cg(b)) { cs.push([x - p.x, z - p.z]); top = Math.max(top, G(x, z)); }
          lid = top + 22;
          rW = dirs.map(t => { let r = 0; for (const [u, v] of cs) { const d = Math.hypot(u, v), a = Math.abs(((Math.atan2(v, u) - t) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI); if (a < 0.7 || d < 4) r = Math.max(r, d * Math.cos(Math.min(a, 1.2))); } return clamp((r + 6) * (0.88 + R() * 0.28), 10, 48); });   // (no round tower: a lumpy rock)
          for (let q = 0; q < 1; q++) rW = rW.map((r, k) => (r * 2 + rW[(k + 1) % ND] + rW[(k + ND - 1) % ND]) / 4);
          rT = rW.map(r => r * 0.9);
          for (const b of p.mona) b.top = lid;
        } else {
        const foot = p.y - p.rel * 0.8;
        rT = dirs.map(t => march(p, t, lid, 0)), rB = dirs.map((t, k) => march(p, t, foot, rT[k]));
        // (the monasteries on it: the lid under their lowest ground; those far down its side keep their place, the wall drawn in before them)
        near = MONA.filter(b => Math.hypot(b.x - p.x, b.z - p.z) < Math.max(...rB) + 10);
        const bLo = b => { const c = Math.cos(b.ang), s = Math.sin(b.ang); let m = 1e9; for (const [u, v] of [[-b.L / 2, -b.W / 2], [b.L / 2, -b.W / 2], [b.L / 2, b.W / 2], [-b.L / 2, b.W / 2], [0, 0]]) m = Math.min(m, G(b.x + c * u - s * v, b.z + s * u + c * v)); return m; };
        for (const b of near) { const yb = bLo(b); if (yb > p.y - p.rel * 0.55) lid = Math.min(lid, yb - 0.4); }
        rT = dirs.map(t => march(p, t, lid, 0)); rB = dirs.map((t, k) => Math.max(march(p, t, foot, rT[k]), rT[k] + 6));
        rW = rB.map((r, k) => Math.max(r * 0.94, rT[k] + 4));
        rW = rW.map((r, k) => (r * 2 + rW[(k + 1) % ND] + rW[(k + ND - 1) % ND]) / 4);   // (smoothed)
        for (const b of near) { if (bLo(b) > lid) continue;
          const d = Math.hypot(b.x - p.x, b.z - p.z), a = Math.atan2(b.z - p.z, b.x - p.x), hd = Math.hypot(b.L, b.W) / 2 + 2;
          for (let k = 0; k < ND; k++) { const da = Math.abs(((dirs[k] - a) % (Math.PI * 2) + Math.PI * 3) % (Math.PI * 2) - Math.PI); if (da * d < hd + 6 && rW[k] > d - hd) rW[k] = Math.max(rT[k] + 3, d - hd); } }
        }
        for (let k = 0; k < ND; k++) { const t = dirs[k]; while (rW[k] > rT[k] + 3 && vrDist(p.x + Math.cos(t) * rW[k], p.z + Math.sin(t) * rW[k]) < 14) rW[k] -= 2; }
        const yB = dirs.map((t, k) => { let m = 1e9; for (let r = rW[k] * 0.9; r <= rW[k] + 12; r += 4) m = Math.min(m, G(p.x + Math.cos(t) * r, p.z + Math.sin(t) * r)); return m - 2; });
        for (let k = 0; k < ND; k++) yB[k] = Math.min(yB[k], lid - (p.mona ? 22 : 4));   // (where the model's ground runs on into the massif: a short wall, buried)
        if (yB.map(v => lid - v).sort((u, v) => u - v)[ND >> 1] < 10) continue;   // (a wall of at least 10 m on half its round)
        const g = scen.get(p.x, p.z), col = vary(RC[Math.floor(R() * RC.length)], R, 0.04), NR = clamp(Math.round((lid - Math.min(...yB)) / 12), 3, 8);
        const dk = dirs.map(() => R() < 0.3 ? 0.72 + R() * 0.16 : 0.96 + R() * 0.06), bed = [];
        for (let q = 0; q <= NR; q++) bed.push(q % 2 ? 0.94 : 1.0 + R() * 0.03);
        const P3 = (k, r, y) => [p.x + Math.cos(dirs[k % ND]) * r, y, p.z + Math.sin(dirs[k % ND]) * r];
        const yR = (k, q) => yB[k % ND] + (lid - 1.6 - yB[k % ND]) * q / NR, rR = (k, q) => rW[k % ND] * (1 - 0.05 * q / NR) * (q % 2 ? 0.985 : 1);
        for (let k = 0; k < ND; k++) {
          for (let q = 0; q < NR; q++) {
            const c = [col[0] * dk[k] * bed[q], col[1] * dk[k] * bed[q], col[2] * dk[k] * bed[q]];
            g.quadO(P3(k, rR(k, q), yR(k, q)), P3(k + 1, rR(k + 1, q), yR(k + 1, q)), P3(k + 1, rR(k + 1, q + 1), yR(k + 1, q + 1)), P3(k, rR(k, q + 1), yR(k, q + 1)), c, [p.x, (yR(k, q) + yR(k, q + 1)) / 2, p.z]);
          }
          // (the rounded edge, then the flat lid in to the model's summit)
          const rE = rR(k, NR), rE1 = rR(k + 1, NR), ri = Math.max(rT[k] * 0.9, 2), ri1 = Math.max(rT[(k + 1) % ND] * 0.9, 2), cl = vary(col, R, 0.03);
          g.quadO(P3(k, rE, lid - 1.6), P3(k + 1, rE1, lid - 1.6), P3(k + 1, rE1 * 0.93, lid), P3(k, rE * 0.93, lid), cl, [p.x, lid - 6, p.z]);
          g.quadO(P3(k, rE * 0.93, lid), P3(k + 1, rE1 * 0.93, lid), P3(k + 1, ri1, lid), P3(k, ri, lid), cl, [p.x, lid - 6, p.z]);
          if (Math.min(...rT) < 5) g.triO(P3(k, ri, lid), P3(k + 1, ri1, lid), [p.x, lid, p.z], cl, [p.x, lid - 6, p.z]);
        }
        stebri.push({ x: p.x, z: p.z, r: Math.max(...rW), y: lid });
        st.pillars++;
      }
    }
    // the rock walls as OpenStreetMap maps them (def.cliffs: natural=cliff, the top on the left of each line; tools/meteora/pecine.py): along
    // each, every ~8 m, the near-sheer wall from the model's lowest ground in front of it (4 to 40 m out) up to its highest behind it (6 to
    // 30 m in), the 30 m cells' rounded slope rebuilt as the wall it is; a rounded edge and a flat lid back to that ground, so the slope
    // behind does not show; the ends closed. A line whose left the model has lower along most of it is turned round (OSM's direction the
    // wrong way). No wall where the model gives under 8 m between foot and top, within 14 m of the road or inside a pillar built above
    const echo = [];
    for (const L of def.cliffs || []) {
      const P = [];
      for (let k = 0; k + 3 < L.length; k += 2) {
        const ax = L[k], az = L[k + 1], bx = L[k + 2], bz = L[k + 3], n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 8));
        for (let q = k ? 1 : 0; q <= n; q++) P.push([ax + (bx - ax) * q / n, az + (bz - az) * q / n]);
      }
      if (P.length < 2) continue;
      const N = P.map((p, k) => { const a = P[Math.max(0, k - 1)], b = P[Math.min(P.length - 1, k + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [dz / l, -dx / l]; });   // (the left: x east, z south)
      let up = 0; for (let k = 0; k < P.length; k++) up += G(P[k][0] + N[k][0] * 20, P[k][1] + N[k][1] * 20) > G(P[k][0] - N[k][0] * 20, P[k][1] - N[k][1] * 20) ? 1 : -1;
      if (up < 0) for (const n of N) { n[0] = -n[0]; n[1] = -n[1]; }
      const S = P.map(([x, z], k) => {
        const [nx, nz] = N[k]; let top = -1e9, rTop = 6, foot = 1e9;
        for (let r = 6; r <= 30; r += 6) { const y = G(x + nx * r, z + nz * r); if (y > top) { top = y; rTop = r; } }
        for (let r = 4; r <= 40; r += 6) foot = Math.min(foot, G(x - nx * r, z - nz * r));
        const ok = top - foot >= 8 && vrDist(x, z) >= 14 && vrDist(x - nx * 4, z - nz * 4) >= 14 && !stebri.some(o => Math.hypot(o.x - x, o.z - z) < o.r + 4);
        return { x, z, nx, nz, top, foot: foot - 2, rIn: rTop + 4, ok };
      });
      const RCs = LOOK.rockCols, col = vary(RCs[Math.floor(R() * RCs.length)], R, 0.04), dk = S.map(() => R() < 0.3 ? 0.72 + R() * 0.16 : 0.96 + R() * 0.06), cl = vary(col, R, 0.03);
      const W = (s, r, y) => [s.x + s.nx * r, y, s.z + s.nz * r];
      const cap = (s, t) => {   // (an end: from the face back under the lid, towards the run's other end)
        const yi = Math.min(s.top, G(s.x + s.nx * s.rIn, s.z + s.nz * s.rIn)) - 2, g = scen.get(s.x, s.z), c = [col[0] * 0.9, col[1] * 0.9, col[2] * 0.9];
        g.quadO(W(s, 0, s.foot), W(s, 0, s.top - 1.2), W(s, s.rIn, s.top), W(s, s.rIn, yi), c, [t.x + t.nx * 4, (s.top + s.foot) / 2, t.z + t.nz * 4]);
      };
      let run = 0;
      for (let k = 0; k + 1 < S.length; k++) {
        const a = S[k], b = S[k + 1];
        if (!a.ok || !b.ok) { if (run) cap(a, S[k - 1]); run = 0; continue; }
        if (!run) cap(a, b);
        run++;
        const g = scen.get((a.x + b.x) / 2, (a.z + b.z) / 2), lo = Math.min(a.foot, b.foot), NR = clamp(Math.round((Math.max(a.top, b.top) - lo) / 10), 2, 6);
        const yR = (s, q) => s.foot + (s.top - 1.2 - s.foot) * q / NR, rR = q => (q % 2 ? -0.35 : 0) - 0.5 * q / NR;   // (the beds, the face leaning back a little)
        const ins = [(a.x + b.x) / 2 + (a.nx + b.nx) * 5, (a.top + a.foot) / 2, (a.z + b.z) / 2 + (a.nz + b.nz) * 5];
        for (let q = 0; q < NR; q++) {
          const f = (q % 2 ? 0.94 : 1.0) * dk[k], c = [col[0] * f, col[1] * f, col[2] * f];
          g.quadO(W(a, -rR(q), yR(a, q)), W(b, -rR(q), yR(b, q)), W(b, -rR(q + 1), yR(b, q + 1)), W(a, -rR(q + 1), yR(a, q + 1)), c, ins);
        }
        g.quadO(W(a, 0.5, a.top - 1.2), W(b, 0.5, b.top - 1.2), W(b, 1.6, b.top), W(a, 1.6, a.top), cl, [ins[0], Math.min(a.top, b.top) - 6, ins[2]]);
        g.quadO(W(a, 1.6, a.top), W(b, 1.6, b.top), W(b, b.rIn, b.top), W(a, a.rIn, a.top), cl, [ins[0], Math.min(a.top, b.top) - 6, ins[2]]);
        if (run % 4 === 1) echo.push({ x: a.x, z: a.z, r: 0, y: a.top });
        st.walls++;
      }
      if (run) cap(S[S.length - 1], S[S.length - 2]);
    }
    out.dyn.stebri = stebri.concat(echo);   // (Sfx: the engine's echo off the pillars' walls and the rock walls)

    // the monasteries: pale stone and ochre walls on a plinth, low gables of red tiles, small dark windows near the road
    const WALL = [[0.86, 0.82, 0.74], [0.8, 0.74, 0.62], [0.74, 0.66, 0.52], [0.9, 0.88, 0.82]];
    const stone = [0.62, 0.58, 0.5], dark = [0.2, 0.18, 0.16], groups = [];
    for (const b of MONA) {
      const g = scen.get(b.x, b.z), c = Math.cos(b.ang), s = Math.sin(b.ang), d = vrDist(b.x, b.z); let lo = 1e9, hi = -1e9;
      for (const [u, v] of [[-b.L / 2, -b.W / 2], [b.L / 2, -b.W / 2], [b.L / 2, b.W / 2], [-b.L / 2, b.W / 2], [0, 0]]) { const yq = G(b.x + c * u - s * v, b.z + s * u + c * v); lo = Math.min(lo, yq); hi = Math.max(hi, yq); }
      if (b.top != null) lo = hi = b.top;   // (on its pillar's top)
      const area = b.L * b.W, fl = b.h > 0 ? clamp(Math.round(b.h / 3.4), 1, 3) : area > 250 ? 2 : 1, H = fl * 3.4;
      const wc = vary(WALL[Math.floor(R() * WALL.length)], R, 0.03), rc = vary(LOOK.roofs[Math.floor(R() * LOOK.roofs.length)], R, 0.04);
      box(g, b.x, lo - 0.6, b.z, b.L + 0.3, hi - lo + 1.0, b.W + 0.3, b.ang, stone, null, true);   // (the stone plinth down the slope)
      box(g, b.x, hi + 0.4, b.z, b.L, H - 0.4, b.W, b.ang, wc, wc, true);
      const along = b.L >= b.W, rl = along ? b.L : b.W, rd = along ? b.W : b.L, ra = along ? b.ang : b.ang + Math.PI / 2;
      gable(g, b.x, hi + H, b.z, rl + 0.5, rd + 0.6, Math.min(2.4, rd * 0.22), ra, rc, wc);
      if (d < 140) {
        const n = Math.max(1, Math.min(5, Math.floor(b.L / 3.4)));
        for (let f = 0; f < fl; f++) for (const sd of [-1, 1]) for (let q = 0; q < n; q++) { const u = (q - (n - 1) / 2) * b.L / n, v = sd * (b.W / 2 + 0.03);
          box(g, b.x + c * u - s * v, hi + 1.3 + f * 3.4, b.z + s * u + c * v, 0.7, 1.1, 0.07, b.ang, dark, null, true); st.windows++; }
      }
      // (the groups: buildings within 60 m of each other are one monastery; its largest middling one gets the dome)
      let gr = groups.find(o => Math.hypot(o.x - b.x, o.z - b.z) < 60);
      if (!gr) groups.push(gr = { x: b.x, z: b.z, best: null });
      if (area > 50 && area < 500 && (!gr.best || area > gr.best.area)) gr.best = { b, area, y: hi + H, wc };
      st.buildings++;
    }
    for (const gr of groups) {   // one small dome on a drum (a stack of shrinking rings of red tiles) per monastery
      if (!gr.best) continue;
      const { b, y, wc } = gr.best, g = scen.get(b.x, b.z), r = clamp(Math.min(b.L, b.W) * 0.25, 1.6, 2.8), rc = LOOK.roofs[0];
      cyl(g, b.x, y + 0.4, b.z, r, 2.0, 12, wc, wc);
      const N = 5;
      for (let k = 0; k < N; k++) { const a0 = k / N * Math.PI / 2, a1 = (k + 1) / N * Math.PI / 2;
        cyl(g, b.x, y + 2.4 + Math.sin(a0) * r, b.z, r * Math.cos(a0) + 0.1, (Math.sin(a1) - Math.sin(a0)) * r + 0.02, 12, rc, rc, r * Math.cos(a1) + 0.1); }
      st.domes++;
    }
    out.meteora = st;   // (what was built: the tests)
  };

  World.ext.meteora = (scene, tex, opts) => { API.TEX = tex; return API.buildPrelaz(scene, tex, opts, LOOK); };
})();
