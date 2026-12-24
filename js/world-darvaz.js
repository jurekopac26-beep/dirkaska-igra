/* =========================================================================
   WORLD — Darvaz (Tajikistan): the road along the Panj in the gorge of the Darvaz range is built by the shared world of the passes
   (js/world-prelaz.js, buildPrelaz) from the track's data (tools/proga/proga.py); this file adds its look (PL_LOOK.darvaz), the bridge over the
   stream of the Pšiharv valley with the stream's bed, the evened bank of the Panj, and registers the builder for the theme. The gorge: grey-brown and ochre rock in walls, ribs and slabs over the road, screes and fans of rubble down to it,
   sparse dry grass and a few shrubs on the ledges, the Panj below in its silty grey-brown; the far bank is terrain only (no labels, no line).
   The drop to the river: the steel rail where the ground falls away (buildPrelaz's rails) and the track's wall keep every car on the road.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK) return;
  const API = World.api;
  const { box, caGround, caSlope, vrDist } = API;
  let T;   // (World's, for the build under way)
  API.sync.push(() => { ({ T } = API); });
  API.PL_LOOK.darvaz = {
    vergeFlat: true,   // (no ditch at the verge's edge: js/world-prelaz.js, vProf)
    seed: 4700, board: 'DARVAZ', sub: 'PANJ', banner: ['DARVAZ', 'M41 · PANJ'],
    grass: [0.6, 0.55, 0.36], grassDry: [0.68, 0.6, 0.42], grassLush: [0.46, 0.5, 0.28], shrub: [0.3, 0.33, 0.2],
    rock: [0.46, 0.42, 0.38], rockWarm: [0.56, 0.47, 0.37], lichen: [0.42, 0.4, 0.35], scree: [0.64, 0.6, 0.53],
    sat: 0.52, satV: 1.2, snowLine: 4600, snowC: [1.0, 1.02, 1.06],
    rockCols: [[0.5, 0.46, 0.41], [0.56, 0.5, 0.43], [0.44, 0.41, 0.38], [0.6, 0.54, 0.46], [0.48, 0.43, 0.37], [0.53, 0.49, 0.45]],   // (schist and sandstone: grey-brown, ochre in places)
    centre: [0.95, 0.95, 0.92], dash: [3, 9], solidNear: 70,   // (a white centre line's values, not drawn: the road is gravel, def.roadSurface 'makadam', without paint)
    chev: ['#d8261c', '#ffffff'], warn: 'tri', rail: 'steel', shoulder: [0.56, 0.53, 0.47], gravel: [0.84, 0.86, 0.9],
    fans: [[0.84, 0.14, 0.14], [0.95, 0.95, 0.95], [0.12, 0.3, 0.62], [0.98, 0.8, 0.14], [0.2, 0.5, 0.32], [0.95, 0.5, 0.14], [0.14, 0.14, 0.18], [0.55, 0.62, 0.7]],
    cars: [[0.9, 0.9, 0.88], [0.62, 0.62, 0.6], [0.16, 0.16, 0.18], [0.56, 0.14, 0.12], [0.2, 0.3, 0.5], [0.76, 0.72, 0.62]],
    roofs: [[0.6, 0.6, 0.58], [0.5, 0.42, 0.34], [0.36, 0.38, 0.4], [0.56, 0.3, 0.2]],
    water: { map: false, deep: [0.3, 0.29, 0.24], shal: [0.42, 0.4, 0.33], sky: [0.5, 0.52, 0.5], spec: 0x060807 },   // (the Panj: silty, grey-brown, no lake's blue)
    sheep: 0, portal: 0, mostovi: 1, skaleV: true,   // (the bridge's deck is drawn here; the rocks lie along the slopes: js/world-prelaz.js)
    // the land beyond the corridor: dry slopes low down, bare rock higher and on the steep faces, a little scrub and juniper in between, no
    // forest; snow only on the high peaks
    far: { lo: [0.55, 0.49, 0.38], hi: [0.52, 0.48, 0.43], dw: [0.38, 0.38, 0.27], snow: 4500, tree: [900, 800], fc: [0.3, 0.32, 0.22], dwb: [1500, 1800, 3000, 2600], rk: [2400, 3300] },
  };

  /* ---- the ground of its own (P.hfix, after vrPrep): the bed of the stream under the bridge (def.bridges) along the stream's own line
     (def.streams), not vrPrep's straight gully across the road: ~4 m wide at the gully's depth, its banks up to the ends of the bridge, fading
     out 70 m up and down the stream; and the Panj's bank: the slope under the road down to the water evened out between the neighbouring
     nodes of the 5 m grid (its heights stay the elevation model's), so the water's edge is a line and not teeth ---- */
  const LOOK = API.PL_LOOK.darvaz, sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  let BED = null;
  function bedOf(g) {
    let best = null;
    for (const S of T.def.streams || []) { const q = S.p, pts = []; let c0 = -1, dm = g.half;
      for (let m = 0; m + 3 < q.length; m += 2) { const dx = q[m + 2] - q[m], dz = q[m + 3] - q[m + 1], n = Math.max(1, Math.ceil(Math.hypot(dx, dz) / 2));
        for (let j = m ? 1 : 0; j <= n; j++) pts.push([q[m] + dx * j / n, q[m + 1] + dz * j / n]); }
      pts.forEach((p, k) => { const al = (p[0] - g.x) * g.tx + (p[1] - g.z) * g.tz, lat = Math.abs((p[0] - g.x) * g.nx + (p[1] - g.z) * g.nz); if (Math.abs(al) < g.half && lat < dm) { dm = lat; c0 = k; } });
      if (c0 >= 0) best = { p: pts.slice(Math.max(0, c0 - 40), c0 + 41), k0: Math.min(40, c0), y: g.y, half: g.half, x: g.x, z: g.z, tx: g.tx, tz: g.tz, bank: Math.min(1.2, (T.hy[g.i] - g.y) / (g.half - 4)) }; }
    return best;
  }
  function ground(x, z, h, dd) {
    const B = BED;
    if (B && Math.hypot(x - B.x, z - B.z) < 140) { let r = 1e9, k = 0;
      B.p.forEach((p, j) => { const d = Math.hypot(p[0] - x, p[1] - z); if (d < r) { r = d; k = j; } });
      const au = 2 * Math.abs(k - B.k0), al = Math.abs((x - B.x) * B.tx + (z - B.z) * B.tz), f = dd < 12 && al > B.half + 2 ? sstep(4, 12, dd) : 1;
      if (r < 60 && au < 72 && f > 0) { const tg = B.y + (h - sstep(70, 50, au) - B.y) * sstep(25, 60, au) + Math.max(0, r - 2) * B.bank; if (tg < h) h += (tg - h) * f; } }
    return h;
  }
  function smoothBank(P) {   // three passes of the 1-2-1 mean over the nodes from 10 to 60 m beyond the barrier, in the Panj or within 12 m of it
    const G = P.G, C = API.VRC, at = [], M = P.lakes.reduce((a, b) => (!a || b.area > a.area ? b : a), null); if (!M) return;
    for (let j = Math.max(1, Math.floor((M.z0 - G.z0) / C) - 3); j < Math.min(G.nz - 1, (M.z1 - G.z0) / C + 3); j++) for (let i = Math.max(1, Math.floor((M.x0 - G.x0) / C) - 3); i < Math.min(G.nx - 1, (M.x1 - G.x0) / C + 3); i++) {
      const x = G.x0 + i * C, z = G.z0 + j * C, d = vrDist(x, z); if (d < 15 || d > 90 || API.vrWater(x, z).e < -12) continue;
      const k = j * G.nx + i; for (let b = -1; b < 2; b++) for (let a = -1; a < 2; a++) API.caGH(i + a, j + b);
      if (G.dd[k] > 10 && G.dd[k] < 60) at.push(k); }
    const W = [1, 2, 1, 2, 4, 2, 1, 2, 1], h = new Float32Array(at.length);
    for (let n = 0; n < 3; n++) { at.forEach((k, q) => { let s = 0; for (let m = 0; m < 9; m++) s += W[m] * G.h[k + (Math.floor(m / 3) - 1) * G.nx + m % 3 - 1]; h[q] = s / 16; }); at.forEach((k, q) => { G.h[k] = h[q]; }); }
    // under the water the slope goes on down as steep as above it, not flat to the bed at once: the water's edge crosses even triangles, no small teeth
    for (const k of at) { const u = G.h[k] - M.h; if (u < 0) G.h[k] = M.h + u * (1 - 0.55 * Math.max(u, -5)); }
  }
  // no shrub reaching over the stream and no tuft in it (no random draws of their own: every other one stays)
  const vPotoku = (x, z, r) => !!BED && BED.p.some(p => Math.hypot(p[0] - x, p[1] - z) < 1.6 + r);
  LOOK.tree = (x, z, c, sp, hgt, wid, col) => (vPotoku(x, z, wid * 0.5) ? null : [sp, hgt, wid, col]);
  LOOK.brezTrave = (x, z) => vPotoku(x, z, 0);
  LOOK.pre = ({ P }) => {
    const G = P.G, h0 = G.h.slice();   // P.nagib0: the slope of the ground as it was before the bed and the bank (a grid of its own, filled as it is read), for the places of the rocks (js/world-prelaz.js)
    P.nagib0 = (x, z) => { const h = G.h, f = P.hfix, g = P.gul; G.h = h0; P.hfix = was; P.gul = gul0; try { return caSlope(x, z); } finally { G.h = h; P.hfix = f; P.gul = g; } };
    const was = P.hfix, br = new Set((T.def.bridges || []).map(([a, b]) => T.idx(T.startS + (a + b) / 2))), gul0 = P.gul.filter(g => !br.has(g.i));
    BED = null; P.gul = P.gul.filter(g => { const b = bedOf(g); if (b) BED = b; return !b; });
    P.hfix = was ? (x, z, h, dd) => ground(x, z, was(x, z, h, dd), dd) : ground;
    P.G.h.fill(NaN);   // (the grid is filled lazily: what the shared builder has read of it already is read again)
    smoothBank(P);
  };

  /* ---- the bridge: a concrete slab ~1.1 m deep from the paved verge's edge to the other (the steel rail on both barrier lines and the verge:
     js/world-prelaz.js), a wall at each end down to the ground, one pier in the middle bay (OpenStreetMap maps neither the structure nor the
     piers: an assumption), and the stream in its bed, ~2 m wide, in the Panj's silty colours. In the scenery's batches: no draw calls ---- */
  LOOK.extra = ({ scen, out }) => {
    const DK = [0.7, 0.69, 0.66], SOF = [0.5, 0.5, 0.48], AB = [0.62, 0.61, 0.58], E = 0.42, Y0 = -0.08, Y1 = -1.2;
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    const st = out.darvaz = { decks: 0, piers: 0, brook: 0 };
    for (const [a, b] of T.def.bridges || []) { const lo = T.idx(T.startS + a), hi = T.idx(T.startS + b);
      for (let i = lo; i < hi; i++) { const j = i + 1, g = scen.get(T.px[i], T.pz[i]), oL = -(T.bl[i] + E), oR = T.br[i] + E, pL = -(T.bl[j] + E), pR = T.br[j] + E;
        for (const [oi, oj] of [[oL, pL], [oR, pR]]) g.quadO(Pt(i, oi, Y0), Pt(j, oj, Y0), Pt(j, oj, Y1), Pt(i, oi, Y1), DK, Pt(i, 0, -0.6));
        g.quadO(Pt(i, oL, Y1), Pt(j, pL, Y1), Pt(j, pR, Y1), Pt(i, oR, Y1), SOF, Pt(i, 0, 0)); }
      const wall = (i, w) => { const c = Pt(i, (T.br[i] - T.bl[i]) / 2, 0), W = T.bl[i] + T.br[i] + 2 * E - 0.2; let yg = 1e9;
        for (const o of [-T.bl[i], 0, T.br[i]]) { const q = Pt(i, o, 0); yg = Math.min(yg, caGround(q[0], q[2])); }
        const top = T.hy[i] + Y1 - 0.02; if (top - yg < 0.4) return 0;
        box(scen.get(c[0], c[2]), c[0], yg - 0.6, c[2], w, top - yg + 0.6, W * (w > 1.1 ? 1 : 0.8), Math.atan2(T.tz[i], T.tx[i]), AB, null, true); return 1; };
      wall(lo, 1.2); wall(hi, 1.2); st.piers += wall(Math.round(lo + (hi - lo) * 0.36), 1); st.decks++; }
    if (BED) { let p0 = null; const n = BED.p.length, C = [0.36, 0.35, 0.29], e = (q) => API.vrWater(q[0], q[1]).e;
      for (let k = 0; k + 1 < n; k++) { const q = BED.p[k], w = BED.p[Math.max(0, k - 1)], v = BED.p[k + 1], l = Math.hypot(v[0] - w[0], v[1] - w[1]) || 1, nx = -(v[1] - w[1]) / l, nz = (v[0] - w[0]) / l;
        if (e(q) > 3) { p0 = null; continue; }
        const yy = Math.max(...[-1.1, 0, 1.1].map(o => caGround(q[0] + nx * o, q[1] + nz * o))) + 0.12, p1 = [[q[0] + nx * 1.1, yy, q[1] + nz * 1.1], [q[0] - nx * 1.1, yy, q[1] - nz * 1.1]];
        if (p0) { scen.get(q[0], q[1]).quadO(p0[0], p1[0], p1[1], p0[1], C, [q[0], yy - 20, q[1]]); st.brook += 2; } p0 = p1; } }
  };
  World.keep('caBank', 'darvaz');   // (the walls' terrain kept between the passes' builds, as the other passes')
  World.ext.darvaz = (scene, tex, opts) => API.buildPrelaz(scene, tex, opts, API.PL_LOOK.darvaz);
})();
