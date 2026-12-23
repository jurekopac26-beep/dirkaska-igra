/* =========================================================================
   WORLD — Luanda (theme 'luanda'): a city course by the bay of Luanda on today's roads (docs/proge/luanda.md). Its own builder (World.ext.luanda)
   in a file of its own, on World's shared corridor helpers (World.api: nrPrep's terrain from the track's dem and land cover, as Livorno) and the
   scenery data of js/data/luanda.js (OpenStreetMap, Copernicus DEM, ESA WorldCover, Meta / WRI canopy).
   The 60 m rule: the detailed things only within ~60 m of the road, as far as the chase camera sees them: the houses and blocks of the city in
   their OSM footprints and more of the same between them where the land is built up (pastel walls, flat roofs with their parapets), the palms,
   the round-crowned trees and the baobabs on the dry red ground, the concrete barriers of the city's roads, the rocks and the sand by the bay,
   and on the hill by the road the old fortress (its walls and bastions after its OSM outline: the model of assets/landmarks/luanda.glb, made
   in Blender by tools/znamenitost/, World.znamenitost; until it has loaded, or if it cannot, the simpler one built here). Farther out only
   the terrain from the heights, the sea to the horizon and the far land. Only geographic and plain names (no people, events, firms or brands).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const {
    Chunks, GB, IChunks, NRC, RB, TAU, addShore, atS, atSf, box, clamp, cone, crH, crowdCtx, crowdFinish, crowdRun, cyl, gable,
    ico, inPoly, lerp, nrDem, nrDist, nrFarCut, nrGH, nrGround, nrLC, nrLCf, nrLump, nrNear, nrPrep, nrShade, nrTileGeo, nrTileOn, rng, shoreBand,
    sstep, valueNoise2, vary, waterMat, waterline
  } = API;
  let T;   // (World's, for the build under way)
  API.sync.push(() => { ({ T } = API); });
  const SEA = 0;   // the sea's level: the track's heights are metres above the sea

  // ---- the trees (unit height 1, instanced): 0 a palm (a slender leaning trunk, a crown of fronds), 1 a round crown (the city's shade trees;
  //      squat and sunk: the bushes of the dry scrub), 2 a baobab (a thick short trunk, a sparse wide flat crown) ----
  function luTreeGeo(kind) {
    const g = new GB(), R = rng(1575 + kind), rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true;
    const bark = [0.52, 0.44, 0.34];
    if (kind === 0) {
      const lf = [0.3, 0.52, 0.2], lfD = [0.22, 0.42, 0.16], lean = 0.08;
      cyl(g, 0, -0.02, 0, 0.025, 0.5, 5, bark, null, 0.021); cyl(g, lean * 0.5, 0.48, 0, 0.021, 0.48, 5, [0.58, 0.5, 0.38], null, 0.018);
      const n = 8, tx = lean, ty = 0.95;
      for (let k = 0; k < n; k++) {
        const a = k / n * TAU + R() * 0.3, Lf = 0.24 + R() * 0.06, w = 0.045, c = k % 2 ? lf : lfD;
        const mid = [tx + Math.cos(a) * Lf * 0.5, ty + 0.05, Math.sin(a) * Lf * 0.5], tip = [tx + Math.cos(a) * Lf, ty - 0.12 - R() * 0.06, Math.sin(a) * Lf];
        const pl = [mid[0] - Math.sin(a) * w, mid[1], mid[2] + Math.cos(a) * w], pr = [mid[0] + Math.sin(a) * w, mid[1], mid[2] - Math.cos(a) * w], base = [tx, ty, 0], up = [tx, ty - 1, 0];
        g.triO(base, pl, mid, c, up); g.triO(base, mid, pr, c, up); g.triO(pl, tip, mid, c, up); g.triO(mid, tip, pr, c, up);
      }
    } else if (kind === 1) {
      cyl(g, 0, -0.02, 0, 0.035, 0.42, 4, bark, null, 0.026);
      ico(g, 0, 0.64, 0, 0.42, 0.72, [0.3, 0.4, 0.2], R, 0.22);
    } else {
      cyl(g, 0, -0.02, 0, 0.1, 0.56, 6, [0.6, 0.53, 0.46], null, 0.075);
      for (let k = 0; k < 5; k++) { const a = k / 5 * TAU + R() * 0.5; cyl(g, Math.cos(a) * 0.1, 0.5, Math.sin(a) * 0.1, 0.022, 0.2, 4, [0.58, 0.51, 0.44], null, 0.014); }
      ico(g, 0, 0.74, 0, 0.44, 0.34, [0.36, 0.44, 0.22], R, 0.3); nrLump(g, 0.2, 0.78, -0.12, 0.24, 0.45, [0.3, 0.38, 0.18], R, 0.2);
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  function luGroundTex() {   // the ground under the vertex colours (256 px = 14 m, tileable): a warm dusty tone with flecks
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(1576), img = x.createImageData(S, S), d = img.data;
    const n1 = valueNoise2(1577, 40), n2 = valueNoise2(1578, 9), wr = (f, i, j) => { const u = i / S, v = j / S; return f(i, j) * (1 - u) * (1 - v) + f(i - S, j) * u * (1 - v) + f(i, j - S) * (1 - u) * v + f(i - S, j - S) * u * v; };
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = (j * S + i) * 4, k = 0.78 + wr(n1, i, j) * 0.16 + wr(n2, i, j) * 0.1 + (r() - 0.5) * 0.12;
      d[o] = Math.min(255, 210 * k); d[o + 1] = Math.min(255, 190 * k); d[o + 2] = Math.min(255, 165 * k); d[o + 3] = 255; }
    x.putImageData(img, 0, 0);
    for (let k = 0; k < 500; k++) { const px = r() * S, py = r() * S, g = 80 + r() * 60; x.fillStyle = `rgba(${g + 14},${g},${g - 16},0.35)`; x.fillRect(px, py, 1 + r() * 2, 1 + r() * 2); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }

  function buildLuanda(scene, tex, opts) {
    const R = rng(1575), N = T.N, ds = T.ds, sStart = T.startS, sFin = T.finishS, iE = N - 1, def = T.def, L = T.len, LD = LU_DATA;
    if (!def.dem) { def.dem = LD.dem; def.lc = LD.lc; }   // (nrPrep reads the corridor's terrain and land cover from the track)
    const root = new THREE.Group(); scene.add(root);
    const out = { root, dyn: {}, groundH: nrGround, camFloor: (x, z) => Math.max(nrGround(x, z), SEA), props: [], farClip: true, ownTex: [] };
    const ownTex = (t) => { out.ownTex.push(t); return t; };
    const dS = (s) => s - sStart, sAt = (d) => clamp(sStart + d, 0, L - 0.01), dFin = sFin - sStart;   // (an open road: no wrapping)
    nrPrep();
    const P = API.NR, G = P.G;
    out.bounds = { minX: P.x0, maxX: P.x1, minZ: P.z0, maxZ: P.z1 };
    const matV = new THREE.MeshLambertMaterial({ vertexColors: true }); out.matV = matV;
    const addM = (g, mat, cast) => { if (g.empty) return null; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.castShadow = !!cast; m.matrixAutoUpdate = false; root.add(m); return m; };
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    const W1 = [1, 1, 1];
    // what keeps the trees and the blocks off (the buildings, the fortress, the crowds, the start), hashed circles
    const eh = new Map(), EHC = 32;
    const exclPush = (x, z, r) => { const e = { x, z, r }; for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let Lc = eh.get(k); if (!Lc) eh.set(k, Lc = []); Lc.push(e); } return e; };
    const excluded = (x, z, own) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; for (const e of Lc) if (!(own && e.sc) && e.vz !== 1 && (x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; return false; };
    /* two views of the circles since the bridge (23. 12. 2026): the bridge moved the other carriageway's last rows and two houses by it, and the roadside
       patches, which draw their random numbers in a row, were shuffled from there on to the lap's end (2760-4300 m). e.vz = 2: a circle that is there only
       since the bridge; e.vz = 1: one as it was before it, no longer there. The added houses and the roadside ground are DECIDED on the view from before
       the bridge (excludedS), everything else on what is there (excluded); what was decided so and now falls on the bridge's way is drawn aside */
    const excludedS = (x, z, own, noDol) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; for (const e of Lc) if (!(own && e.sc) && e.vz !== 2 && !(noDol && e.dol) && (x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; return false; };
    const samoNov = (x, z) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; for (const e of Lc) if (e.vz === 2 && (x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; return false; };
    const inSR = (x, z, m, brezK, star) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; m = m || 0; for (const e of Lc) if (e.sc && !(brezK && e.nk) && e.vz !== (star ? 2 : 1) && (x - e.x) ** 2 + (z - e.z) ** 2 < (e.r + m) * (e.r + m)) return true; return false; };

    // ---- the fortress on the hill (LD.marks 'castle'): its outline, centre and reach; the ground inside it (and 12 m round) as the heights are,
    //      without the far terrain's noise, so that the model (built on the same heights) stands on it ----
    const marks = LD.marks.map(([lab, kind, s, d, fl]) => { const pts = []; for (let k = 0; k + 1 < fl.length; k += 2) pts.push([fl[k], fl[k + 1]]); return { lab, kind, s, d, pts }; });
    const fort = marks.find(m => m.kind === 'castle' && m.pts.length > 3);
    let FC = null, FR = 0, FB = null;
    if (fort) {
      const u = fort.pts.slice(0, -1); FC = [u.reduce((a, p) => a + p[0], 0) / u.length, u.reduce((a, p) => a + p[1], 0) / u.length];
      for (const [x, z] of u) FR = Math.max(FR, Math.hypot(x - FC[0], z - FC[1]));
      FB = [Math.min(...u.map(p => p[0])) - 14, Math.max(...u.map(p => p[0])) + 14, Math.min(...u.map(p => p[1])) - 14, Math.max(...u.map(p => p[1])) + 14];
    }
    const segD = (pts, x, z) => { let bd = 1e9; for (let k = 0; k + 1 < pts.length; k++) { const [ax, az] = pts[k], [bx, bz] = pts[k + 1], vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1), 0, 1); bd = Math.min(bd, Math.hypot(x - ax - vx * t, z - az - vz * t)); } return bd; };
    const fortW = (x, z) => { if (!fort || x < FB[0] || x > FB[1] || z < FB[2] || z > FB[3]) return 0; if (inPoly(fort.pts, x, z)) return 1; return sstep(12, 0, segD(fort.pts, x, z)); };
    const inFort = (x, z, m) => !!fort && x > FB[0] + 14 - m && x < FB[1] - 14 + m && z > FB[2] + 14 - m && z < FB[3] - 14 + m && (inPoly(fort.pts, x, z) || segD(fort.pts, x, z) < m);

    // ---- the coast: the signed distance to OSM's coastline (+ on the sea: the land lies on the left of each line), the sea's floor under the shore ----
    const CO = [], CH = 48, chash = new Map();
    // (each piece: [ax, az, bx, bz, open]; open 1 / 2: its first / last point is a loose end of an unclosed line, where the side is not known)
    for (const fl of LD.coast) { const n = fl.length, shut = Math.hypot(fl[0] - fl[n - 2], fl[1] - fl[n - 1]) < 1;
      for (let k = 0; k + 3 < n; k += 2) CO.push([fl[k], fl[k + 1], fl[k + 2], fl[k + 3], shut ? 0 : (k === 0 ? 1 : 0) | (k + 4 >= n ? 2 : 0)]); }
    CO.forEach((e, n) => { const x0 = Math.floor(Math.min(e[0], e[2]) / CH), x1 = Math.floor(Math.max(e[0], e[2]) / CH), z0 = Math.floor(Math.min(e[1], e[3]) / CH), z1 = Math.floor(Math.max(e[1], e[3]) / CH);
      for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { const k = i + ',' + j; let Lc = chash.get(k); if (!Lc) chash.set(k, Lc = []); Lc.push(n); } });
    // the built waterfront of the seafront road (the Marginal, from ~2.6 km of the race to the end): the pieces of the coastline within 110 m of
    // that stretch, with the land's side (QL: the unit normal towards the land). OSM's coastline is where the land ends; how it ends is not
    // in OSM (only natural=coastline there, no man_made=quay, wall or retaining wall: checked 28. 11. and 1. 12. 2026): a filled shore of the bay,
    // QY m above the sea, about the road's own height there; no wall (Matej's decision O-5-3, 5. 12. 2026): at OSM's coastline the land goes down
    // to the sea in a short bank (QB m), rocks at its foot as elsewhere along the shore
    const QY = 2.0, QB = 7, QU = [];
    CO.forEach((e, n) => { const mx = (e[0] + e[2]) / 2, mz = (e[1] + e[3]) / 2; let bd = 1e9, bi = 0;
      for (let i = 0; i < N; i += 3) { const d = (T.px[i] - mx) ** 2 + (T.pz[i] - mz) ** 2; if (d < bd) { bd = d; bi = i; } }
      if (Math.sqrt(bd) < 110 && dS(bi * ds) > 2600) { const vx = e[2] - e[0], vz = e[3] - e[1], l = Math.hypot(vx, vz) || 1; QU.push([e[0], e[1], e[2], e[3], vz / l, -vx / l, n]); } });
    const quayD = (x, z) => { let bd = 1e9; for (const [ax, az, bx, bz] of QU) { const vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1), 0, 1); bd = Math.min(bd, Math.hypot(x - ax - vx * t, z - az - vz * t)); } return bd; };
    const isQuay = new Set(QU.map(q => q[6]));
    const seaD = (x, z) => {
      let bd = 1e9, bp = 0, bs = 1, loose = false; const i0 = Math.floor(x / CH), j0 = Math.floor(z / CH);
      for (let r = 0; r <= 3 && bd > r * CH - CH; r++) for (let i = i0 - r; i <= i0 + r; i++) for (let j = j0 - r; j <= j0 + r; j++) {
        if (Math.max(Math.abs(i - i0), Math.abs(j - j0)) !== r) continue; const Lc = chash.get(i + ',' + j); if (!Lc) continue;
        for (const k of Lc) { const [ax, az, bx, bz, op] = CO[k], vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1), 0, 1), dx = x - ax - vx * t, dz = z - az - vz * t, d = Math.hypot(dx, dz);
          const cr = dx * vz - dz * vx, pd = Math.abs(cr) / (Math.hypot(vx, vz) || 1);   // (at a point two pieces share, the side is told by the one whose own line is the farther: at a sharp corner the other one has it wrong)
          if (d < bd - 1e-6 || (d < bd + 1e-6 && pd > bp)) { bd = d; bp = pd; bs = cr > 0 ? -1 : 1; loose = (t <= 0 && (op & 1)) || (t >= 1 && (op & 2)); } } }
      // away from the line (over 25 m) its side by the heights, unless OSM's coastline is near enough (in reach, not past a loose end) to tell:
      // the waterfront of the bay of Luanda was built out into the sea after the ground model's survey (Copernicus: 2010-2014), whose heights
      // there are still the sea's (0 m), so by the heights alone a false channel of water would run along the seafront road
      // (and within 120 m of the road with no coastline in reach (~150 m) it is land: the road is on land, so a shore would have to lie between;
      // by the heights there was a false pool beside the road at ~1.0 km)
      if (bd > 1e8 && nrDist(x, z) < 120) return -200;
      if (bd > 1e8 || (bd > 25 && loose)) { const sea = nrDem(x, z) < SEA + 0.6; return (bd > 1e8 ? 200 : bd) * (sea ? 1 : -1); }
      return bd * bs; };
    P.pad = (x, z, h) => {
      const sd = seaD(x, z);
      if (sd > 0) h = Math.min(h, SEA - 0.6 - Math.min(sd, 70) * 0.07);   // the sea's floor, deeper away from the shore
      else if (sd > -30) h = Math.max(h, SEA + 0.4 + Math.min(-sd, 30) * 0.03);   // (the shore stays above the water)
      if (sd <= 0 && QU.length) { const q = quayD(x, z); if (q < 95) {   // (the filled waterfront at QY, never over the road: under it within 6 m, as the shared ground)
        let f = lerp(lerp(SEA + 0.4, SEA + QY, sstep(0, QB, -sd)), h, sstep(70, 95, q)); const n = nrNear(x, z);   // (the bank down to the sea at the coastline)
        if (n.i >= 0 && n.dd < 6) f = Math.min(f, n.hn - 0.3 + 0.12 * n.dd * n.dd); if (n.i < 0) n.dd = 999;   // (nrNear's record is the caller's: put back as it was)
        h = Math.max(h, f); } }
      const fw = fortW(x, z); if (fw > 0) h = lerp(h, nrDem(x, z), fw);
      return h; };
    // the ground's colours (the dry season on the coast of Angola): the red laterite and ochre dust, dry grass in patches, the trees' canopy farther
    // out and the leaf litter under the crowns near the road, the dust of the town, the red rock of the steep banks, the sand of the beaches
    const PK = (LD.park || []).map(fl => { const pts = []; for (let k = 0; k + 1 < fl.length; k += 2) pts.push([fl[k], fl[k + 1]]); const X = pts.map(p => p[0]), Z = pts.map(p => p[1]); return { pts: pts.concat([pts[0]]), b: [Math.min(...X) - 4, Math.max(...X) + 4, Math.min(...Z) - 4, Math.max(...Z) + 4] }; });
    const parkW = (x, z) => { let w = 0; for (const { pts, b } of PK) if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) w = Math.max(w, inPoly(pts, x, z) ? 1 : sstep(4, 0, segD(pts, x, z))); return w; };   // (OSM's car parks: asphalt on the ground)
    // OSM's lawns (1), parks (2) and woods (3) by the road (LD.zel): 1 inside, soft over 3 m; zelK: the kind at a point (0 none)
    const ZE = (LD.zel || []).map(([k, fl]) => { const pts = []; for (let q = 0; q + 1 < fl.length; q += 2) pts.push([fl[q], fl[q + 1]]); const X = pts.map(p => p[0]), Z = pts.map(p => p[1]); return { k, pts, b: [Math.min(...X) - 3, Math.max(...X) + 3, Math.min(...Z) - 3, Math.max(...Z) + 3] }; });
    const zelW = (x, z, k0, k1) => { let w = 0; for (const { k, pts, b } of ZE) if (w < 1 && k >= k0 && k <= k1 && x > b[0] && x < b[1] && z > b[2] && z < b[3]) w = Math.max(w, inPoly(pts, x, z) ? 1 : sstep(3, 0, segD(pts, x, z))); return w; };
    const zelK = (x, z) => { for (const { k, pts, b } of ZE) if (x > b[0] && x < b[1] && z > b[2] && z < b[3] && inPoly(pts, x, z)) return k; return 0; };
    // OSM's paved square by the bay (LD.trg: way 530916981, place=square, the outer ring of the pedestrian area 7635415): 1 inside, soft over 2 m.
    // OSM has no surface for it: the paving's colour is an approximation (docs/proge/luanda.md)
    const TG = (LD.trg || []).map(fl => { const pts = []; for (let k = 0; k + 1 < fl.length; k += 2) pts.push([fl[k], fl[k + 1]]); const X = pts.map(p => p[0]), Z = pts.map(p => p[1]); return { pts, b: [Math.min(...X) - 2, Math.max(...X) + 2, Math.min(...Z) - 2, Math.max(...Z) + 2] }; });
    const trgW = (x, z) => { let w = 0; for (const { pts, b } of TG) if (x > b[0] && x < b[1] && z > b[2] && z < b[3]) w = Math.max(w, inPoly(pts, x, z) ? 1 : sstep(2, 0, segD(pts, x, z))); return w; };
    // the two long office buildings the footbridge joins (LD.dol: the building's index in LD.bld and OSM's outline, 0 = its rectangle): closed outlines
    const DOL = (LD.dol || []).map(([n, fl]) => { const B = LD.bld[n], pts = [];
      if (fl) for (let k = 0; k + 1 < fl.length; k += 2) pts.push([fl[k], fl[k + 1]]);
      else { const ca = Math.cos(B[4]), sa = Math.sin(B[4]); for (const [u, v] of [[1, 1], [1, -1], [-1, -1], [-1, 1]]) pts.push([B[0] + ca * u * B[2] / 2 - sa * v * B[3] / 2, B[1] + sa * u * B[2] / 2 + ca * v * B[3] / 2]); }
      if (pts.length > 3 && Math.hypot(pts[0][0] - pts[pts.length - 1][0], pts[0][1] - pts[pts.length - 1][1]) < 0.05) pts.pop();
      const X = pts.map(p => p[0]), Z = pts.map(p => p[1]); return { n, B, pts, cl: pts.concat([pts[0]]), b: [Math.min(...X), Math.max(...X), Math.min(...Z), Math.max(...Z)] }; });
    const dolIn = (x, z, m) => { for (const { cl, b } of DOL) if (x > b[0] - m && x < b[1] + m && z > b[2] - m && z < b[3] + m && (inPoly(cl, x, z) || segD(cl, x, z) < m)) return true; return false; };
    P.colFn = (x, z, ny, dd, cov, o) => {
      const m = P.n3(x, z), q = P.n4(x, z), fo = nrLCf(x, z, 1), sc = nrLCf(x, z, 2), se = nrLCf(x, z, 3), sd = seaD(x, z), h = nrDem(x, z);
      let r = 0.92 + (m - 0.5) * 0.18, g = 0.74 + (m - 0.5) * 0.12 + (q - 0.5) * 0.06, b = 0.56 + (q - 0.5) * 0.08;
      const gr = sstep(0.5, 0.85, P.n2(x, z)) * 0.6; r = lerp(r, 0.72, gr); g = lerp(g, 0.7, gr); b = lerp(b, 0.45, gr);   // (dry grass)
      r = lerp(r, 0.66, sc * 0.6); g = lerp(g, 0.62, sc * 0.6); b = lerp(b, 0.4, sc * 0.6);
      const cv = clamp(cov, 0, 1), can = fo * (1 - cv);
      r = lerp(r, 0.36 + m * 0.06, can * 0.85); g = lerp(g, 0.42 + m * 0.05, can * 0.85); b = lerp(b, 0.24, can * 0.85);
      r = lerp(r, 0.62, cv * 0.8); g = lerp(g, 0.5, cv * 0.8); b = lerp(b, 0.38, cv * 0.8);
      const k = 0.96 + (q - 0.5) * 0.12; r = lerp(r, 0.8 * k, se * 0.55); g = lerp(g, 0.66 * k, se * 0.55); b = lerp(b, 0.52 * k, se * 0.55);
      const rk = sstep(0.9, 0.66, ny) * 0.95;
      r = lerp(r, 0.82 + q * 0.06, rk); g = lerp(g, 0.56 + q * 0.05, rk); b = lerp(b, 0.42 + q * 0.04, rk);
      const qd = QU.length && sd > -40 ? quayD(x, z) : 1e9;
      // (OSM's woods, parks and lawns: the green ground under them; then the paved walk along the shore, from the bank's top: OSM's footways 8-15 m
      // from the coastline, ways 527981635-527981645)
      const zf = zelW(x, z, 3, 3) * 0.75, zl = zelW(x, z, 1, 2) * 0.88, zt = 0.94 + (m - 0.5) * 0.2 + (q - 0.5) * 0.08;
      const tw = TG.length ? trgW(x, z) : 0; if (tw > 0) { const pv = 0.97 + (q - 0.5) * 0.08 + (m - 0.5) * 0.05; r = lerp(r, 0.8 * pv, tw); g = lerp(g, 0.77 * pv, tw); b = lerp(b, 0.71 * pv, tw); }   // (the square's paving: an approximation)
      if (zf > 0) { r = lerp(r, 0.47 * zt, zf); g = lerp(g, 0.52 * zt, zf); b = lerp(b, 0.3 * zt, zf); }
      if (zl > 0) { r = lerp(r, 0.5 * zt, zl); g = lerp(g, 0.62 * zt, zl); b = lerp(b, 0.33 * zt, zl); }
      if (qd < 40) { const t = sstep(17, 12, qd) * sstep(QB - 1, QB + 1, qd), pv = 0.97 + (q - 0.5) * 0.08;
        r = lerp(r, 0.86 * pv, t); g = lerp(g, 0.83 * pv, t); b = lerp(b, 0.76 * pv, t);
        const bk = sstep(QB + 1, QB - 1, qd); r = lerp(r, 0.82 + q * 0.06, bk); g = lerp(g, 0.56 + q * 0.05, bk); b = lerp(b, 0.42 + q * 0.04, bk); }   // (the bank: the red rock of the shore)
      else if (sd > -22 && h < 3.0) { const t = sstep(-22, -6, sd) * sstep(3.0, 1.2, h); r = lerp(r, 1.1, t); g = lerp(g, 1.0, t); b = lerp(b, 0.82, t); }
      const pw = parkW(x, z); if (pw > 0) { const v = 0.52 + (q - 0.5) * 0.06; r = lerp(r, v, pw); g = lerp(g, v, pw); b = lerp(b, v * 1.02, pw); }
      if (dd < 4) { const t = sstep(4, 0.5, dd); r = lerp(r, 0.86, t); g = lerp(g, 0.8, t); b = lerp(b, 0.72, t); }
      o[0] = r; o[1] = g; o[2] = b; return o; };
    const gMat = new THREE.MeshLambertMaterial({ map: ownTex(luGroundTex()), vertexColors: true });
    const tiles = [];
    for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) { const on = nrTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; tiles.push(ti, tj, on); }

    /* ---- the road: asphalt (resurfaced in sections, darker on the racing line), white edge lines; the lap's road is one way (OSM), so its
       lanes are parted by broken lines (LD.pas; 3 m and 6 m between: no source for Angola's own sizes), no centre line; the markings across the road where OpenStreetMap has them (World.cesta's precne); the chequered lines at the start
       and at the finish ---- */
    const aMat = new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true }); out.asphaltMat = aMat;
    const lMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const RC = 128, tileL = 8, secT = new Float32Array(N), CZ = World.cesta ? World.cesta.crte(T, { r: 140, pred: 40 }) : null;
    const XM = CZ && World.cesta.precne ? World.cesta.precne(T, CZ, (LD.onRoad || []).map(([d, k, x]) => [sAt(d), k, x]), { rob: 0.38, sred: 0.08 }) : { kosi: [], brez: [] }, xk = new Map(), wx = [0.9, 0.9, 0.86];
    const DASH = 3, GAP = 6, pasAt = (s) => { let n = 1; for (const [s0, k] of LD.pas || []) if (s0 <= s && k) n = k; return n; }, brezCrt = (s) => XM.brez.some(([a, b]) => s + DASH > a && s < b);
    for (const q of XM.kosi) { const c = Math.floor(clamp(Math.floor(Math.min(q[0], q[1]) / ds), 0, N - 1) / RC); if (!xk.has(c)) xk.set(c, []); xk.get(c).push(q); }
    const PtS = (s, o, y) => { const f = clamp(s, 0, L) / ds, i0 = Math.min(N - 2, Math.floor(f)), t = clamp(f - i0, 0, 1), a = Pt(i0, o, y), b = Pt(i0 + 1, o, y); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
    const layX = (gl, [s0, s1, o0, o1, tri]) => {
      if (tri) { const r0 = gl.row([PtS(s0, o0, 0.034), PtS(s0, o1, 0.034)], [wx, wx]), r1 = gl.row([PtS(s1, (o0 + o1) / 2, 0.034)], [wx]); if (s1 > s0) gl.I.push(r0, r0 + 1, r1); else gl.I.push(r0 + 1, r0, r1); return; }
      const S = [s0]; for (let i = Math.floor(s0 / ds) + 1; i * ds < s1 - 0.05; i++) if (i * ds > s0 + 0.05) S.push(i * ds); S.push(s1);
      let pr = -1; for (const s of S) { const r = gl.row([PtS(s, o0, 0.034), PtS(s, o1, 0.034)], [wx, wx]); if (pr >= 0) gl.link(pr, r, 0, 1); pr = r; }
    };
    for (let i0 = 0, k = 0; i0 < N; k++) { const n = 50 + Math.floor(crH(k, 3, 37) * 70), t = 0.9 + crH(k, 5, 37) * 0.15; for (let i = i0; i < Math.min(N, i0 + n); i++) secT[i] = t; i0 += n; }
    const shade = (i, o, w) => { const rl = T.rl[i]; let k = (0.84 - 0.12 * Math.exp(-((o - rl) * (o - rl)) / 5)) * secT[i]; if (Math.abs(o) > w * 0.9) k -= 0.04; return [k, k, k * 1.02]; };
    /* ---- the verges between the asphalt, the barriers and the terrain (lifted onto the ground where it rises) ---- */
    const vergeRow = (i, side) => {
      const w = T.wAt(i), bar = side > 0 ? T.br[i] : T.bl[i], y = T.hy[i], lift = (o, h) => { const q = side * o, g = nrGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) + 0.06 - y; return [o, Math.max(h, g)]; };
      return [[w, 0.0], [w + 0.8, -0.04], lift(Math.max(w + 1.2, bar - 0.3), -0.08), lift(bar + 0.8, -0.16), lift(bar + 3.2, -0.4)];
    };
    /* ---- the side roads (look only, from OSM: def.stranske): their strips, shoulders and posts; the walls and the edge lines open at their mouths ---- */
    const WL = [0.9, 0.9, 0.86], bar = (i, side) => (side > 0 ? T.br[i] : T.bl[i]);
    const vergeAt = (i, side, d) => { const pr = vergeRow(i, side); for (let k = 1; k < pr.length; k++) if (d <= pr[k][0]) return lerp(pr[k - 1][1], pr[k][1], clamp((d - pr[k - 1][0]) / (pr[k][0] - pr[k - 1][0] || 1), 0, 1)); return -9; };
    const naKopnem = (c) => {   // (a side road ends 6 m short of the sea where the map's line and the game's shore part; it fades out there)
      const xy = c[6], o = [xy[0], xy[1]];
      for (let k = 2; k < xy.length; k += 2) { const x0 = xy[k - 2], z0 = xy[k - 1], dx = xy[k] - x0, dz = xy[k + 1] - z0, n = Math.max(1, Math.ceil(Math.hypot(dx, dz)));
        for (let j = 1; j <= n; j++) if (seaD(x0 + dx * j / n, z0 + dz * j / n) > -6) { if (j > 1) o.push(x0 + dx * (j - 1) / n, z0 + dz * (j - 1) / n); return c.slice(0, 5).concat([0, o]); }
        o.push(xy[k], xy[k + 1]); }
      return c; };
    const SC = World.cesta && World.cesta.stranske && def.stranske ? World.cesta.stranske(T, def.stranske.map(naKopnem), { tla: nrGround, rob: vergeAt, ton: (i) => 0.84 * secT[i] - 0.04, odprta: true, drzava: 'Angola' }) : null;
    const tek = (si, bit, a, b) => (SC ? SC.tek(si, bit, a, b) : [Array.from({ length: b - a + 1 }, (_, k) => a + k)]);
    const fr = (f) => { const a = clamp(Math.floor(f), 0, N - 1); return [a, Math.min(N - 1, a + 1), clamp(f - a, 0, 1)]; };
    const PtF = (f, o, y) => { const [i, j, t] = fr(f), p = Pt(i, o, y); if (t < 1e-6) return p; const q = Pt(j, o, y); return [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)]; };
    const wAtF = (f) => { const [i, j, t] = fr(f); return lerp(T.wAt(i), T.wAt(j), t); };
    const barF = (f, side) => { const [i, j, t] = fr(f); return lerp(bar(i, side), bar(j, side), t); };
    if (SC) { out.cestaRob = SC.ustja.slice(); for (const k of SC.krogi) exclPush(k[0], k[1], k[2]).sc = 1; out.stranske = SC.n; }
    /* ---- the road's other carriageway (one way back, from OSM: LD.nas), to the left of the lap's own: look only, behind the barrier. Where the
       game's road, wider than the real one, comes too near, it is moved out so that a strip of the median stays (NG m from the barrier). It lies
       on the ground, level across, a kerb on both edges; circles keep the houses, the trees and the crowd off it. Where it leaves the lap it goes
       on along OSM's line (LD.nasK), up to 80 m from the lap: a step of the run's end each (k: its number, i: the end's own) ---- */
    /* the road bridge the other carriageway comes down from (LD.most: OSM's bridge=yes way, its line and the ways that go under it). OSM has no height
       for it and the ground model is level there, so ITS HEIGHTS ARE ESTIMATES: svetla m clear over the ways under it, a deck deb m deep, the way up
       to it no steeper than naklon (on a bank between walls before OSM's bridge begins), a parapet ograja m high, the far end on a wall */
    const MOST = { svetla: 4.7, deb: 1.1, naklon: 0.08, ograja: 0.9 }, KON = [...(LD.nasK || []), ...(LD.most || []).map(([k, e, u0, fl, pod]) => [k, e, fl, { u0, pod }])];
    let nPas = 0, nNas = 0, nSteb = 0; const NAS = [], NG = 1.4, NST = 2, gCol = (x, z) => P.colFn(x, z, 1, 99, 0, []);
    for (const [nr, run] of (LD.nas || []).entries()) {
      const n0 = NAS.length;
      const at = (s) => { let k = 0; while (k + 2 < run.length && run[k + 1][0] <= s) k++; const a = run[k], b = run[k + 1], t = clamp((s - a[0]) / (b[0] - a[0]), 0, 1), h = (n) => (n < 2 ? 2.4 : n * 1.65 + 0.3); return [lerp(a[1], b[1], t), lerp(h(a[2]), h(b[2]), t), a[2]]; };
      const Q = []; for (let i = Math.ceil(run[0][0] / ds / NST) * NST; i <= Math.min(N - 1, run[run.length - 1][0] / ds); i += NST) { const [o, hw, n] = at(i * ds); Q.push({ i, hw, n, o: Math.min(o, -(T.bl[i] + NG + hw)) }); }
      const os = Q.map((q, k) => { let a = 0, c = 0; for (let j = Math.max(0, k - 4); j <= Math.min(Q.length - 1, k + 4); j++) { a += Q[j].o; c++; } return Math.min(a / c, -(T.bl[q.i] + NG + q.hw)); });
      let R0 = [], last = null; const close = () => { if (R0.length > 5) NAS.push(R0); R0 = []; last = null; };
      Q.forEach((q, k) => {
        const i = q.i, c = Pt(i, os[k], 0), x = c[0], z = c[2];
        if (last && (x - last.x) * T.tx[i] + (z - last.z) * T.tz[i] < 0.8) return;   // (the inside of a bend: no folding back)
        const nn = nrNear(x, z), other = nn.i >= 0 && Math.abs(nn.i - i) * ds > 60 && nn.dd < q.hw + 1; if (nn.i < 0) nn.dd = 999;
        if (other || seaD(x, z) > -q.hw - 1.5 || inFort(x, z, q.hw + 1)) { close(); return; }
        last = { i, x, z, hw: q.hw, n: q.n, s: i * ds }; R0.push(last);
      });
      close();
      for (const [kr, konec, fl, mo] of KON) if (kr === nr && NAS.length > n0) {
        const Rn = NAS[konec ? NAS.length - 1 : n0], e = Rn[konec ? Rn.length - 1 : 0], [oe, , ne] = at(e.s), ce = Pt(e.i, oe, 0), V = [[ce[0], ce[2], ne]], S = [0], st = NST * ds;
        for (let q = 0; q < fl.length; q += 3) V.push([fl[q], fl[q + 1], fl[q + 2]]);
        for (let q = 1; q < V.length; q++) S.push(S[q - 1] + Math.hypot(V[q][0] - V[q - 1][0], V[q][1] - V[q - 1][1]));
        const dol = S[S.length - 1], na = (u) => { let q = 0; while (q + 2 < S.length && S[q + 1] <= u) q++; const f = clamp((u - S[q]) / (S[q + 1] - S[q] || 1), 0, 1); return [lerp(V[q][0], V[q + 1][0], f), lerp(V[q][1], V[q + 1][1], f), V[q + 1][2]]; };
        const sir = (n) => (n < 2 ? 2.4 : n * 1.65 + 0.3), add = [];
        for (let k = 1; k * st <= dol; k++) {   // (the corners rounded over +-6 m, the run's shift from OSM's line taken back over 30 m, the width changes over 24 m)
          const u = k * st, h = Math.min(6, u, dol - u), P3 = [-1, -0.5, 0, 0.5, 1].map(f => na(u + f * h)), w = sstep(30, 0, u), n = na(u)[2], W = [-12, -8, -4, 0, 4, 8, 12].map(d => (u + d < 0 ? e.hw : sir(na(Math.min(u + d, dol))[2]))), hw = W.reduce((a, b) => a + b, 0) / W.length;
          const x = P3.reduce((a, q) => a + q[0], 0) / 5 + (e.x - ce[0]) * w, z = P3.reduce((a, q) => a + q[1], 0) / 5 + (e.z - ce[2]) * w;
          if (seaD(x, z) > -hw - 1.5 || inFort(x, z, hw + 1)) break;
          add.push({ i: e.i, k, x, z, hw, n, s: e.s + (konec ? u : -u), mo, U: mo ? mo.u0 + u : 0 });
        }
        if (mo && add.length) for (const r of Rn) { r.mo = mo; r.U = mo.u0 - Math.abs(r.s - e.s); r.x0 = r.x; r.z0 = r.z; }   // (U: metres along the bridge from its end by the lap, below 0 before it)
        if (konec) Rn.push(...add); else Rn.unshift(...add.reverse());
        // (where the run, moved out from OSM's line, goes over into it: the corner there is the game's, not OSM's; evened out over 7 steps to each side, less and less, no nearer to the barrier)
        const j = konec ? Rn.length - add.length : add.length;
        for (let n = 0; n < 6; n++) for (let k = Math.max(1, j - 7); k <= Math.min(Rn.length - 2, j + 7); k++) { const a = Rn[k - 1], b = Rn[k + 1], r = Rn[k], f = 0.5 * (1 - Math.abs(k - j) / 8), x = lerp(r.x, (a.x + b.x) / 2, f), z = lerp(r.z, (a.z + b.z) / 2, f), d0 = nrNear(r.x, r.z), d1 = nrNear(x, z);
          if (d1.i < 0 || d1.dd >= Math.min(r.hw + NG, d0.i < 0 ? 1e9 : d0.dd)) { r.x = x; r.z = z; } }
      }
    }
    const nasK = [];   // (nasKs, further on: the same without the bridge's rows)
    for (const Rn of NAS) {
      Rn.forEach((r, k) => { const a = Rn[Math.max(0, k - 1)], b = Rn[Math.min(Rn.length - 1, k + 1)], l = Math.hypot(b.x - a.x, b.z - a.z) || 1; r.nx = -(b.z - a.z) / l; r.nz = (b.x - a.x) / l;
        const sg = !r.k && r.nx * T.nx[r.i] + r.nz * T.nz[r.i] < 0 ? -1 : 1; r.nx *= sg; r.nz *= sg; });
      const need = Rn.map((r) => { let y = -1e9; for (const u of [-1, -0.5, 0, 0.5, 1]) for (const v of [-0.5, 0, 0.5]) y = Math.max(y, nrGround(r.x + r.nx * r.hw * u + r.nz * 4 * v, r.z + r.nz * r.hw * u - r.nx * 4 * v));
        const d = -((r.x - T.px[r.i]) * T.nx[r.i] + (r.z - T.pz[r.i]) * T.nz[r.i]) - r.hw, vh = r.k ? -9 : vergeAt(r.i, -1, d); return Math.max(y, vh > -9 ? T.hy[r.i] + vh : -1e9) + 0.1; });
      // (past the lap over 4 m to a side instead of 12: on the falling ground there the wider window lifted the road up to 1.9 m over the ground model)
      const okno = Rn.map((r) => (r.k ? Math.max(1, 3 - (r.k >> 1)) : 3)), mx = need.map((_, k) => Math.max(...need.slice(Math.max(0, k - okno[k]), k + okno[k] + 1)));
      Rn.forEach((r, k) => { const w = mx.slice(Math.max(0, k - okno[k]), k + okno[k] + 1); r.y = Math.max(need[k], w.reduce((a, b) => a + b, 0) / w.length); const e = exclPush(r.x, r.z, r.hw + 1.8); e.sc = 1; if (r.k) { e.nk = 1; nasK.push(r); }
        if (r.mo && (r.k || r.x0 !== r.x || r.z0 !== r.z)) { e.vz = 2; if (!r.k) { const g = exclPush(r.x0, r.z0, r.hw + 1.8); g.sc = 1; g.vz = 1; } }   // (the two views: above, at excludedS)
        nNas++; });
      const mo = (Rn.find(r => r.mo) || {}).mo, ob = mo ? Rn.filter(r => r.U >= mo.pod[0][0] - 4 && r.U <= mo.pod[mo.pod.length - 1][0] + 4) : [];
      if (ob.length) {   // (level over the ways under it, up to it from the lap's side over a length that keeps to MOST.naklon, down again past the last of them)
        const U1 = mo.pod[0][0] - 4, U2 = mo.pod[mo.pod.length - 1][0] + 4, Yc = Math.max(...ob.map(r => r.y)) + MOST.svetla + MOST.deb, Ua = U1 - 1.5 * (Yc - ob.reduce((a, r) => (r.U < a.U ? r : a)).y) / MOST.naklon;
        const Um = Math.max(...Rn.map(r => r.U)), pod = (U) => mo.pod.some(([m, h]) => Math.abs(U - m) < (h.startsWith('primary') ? 8 : h === 'footway' ? 3 : 4)); let zs = 0, st = 0;
        for (const r of Rn) { const d = r.U - U2, y = r.U <= U1 ? lerp(r.y, Yc, sstep(Ua, U1, r.U)) : d <= 0 ? Yc : Yc - MOST.naklon * (d < 10 ? d * d / 20 : d - 5); r.lift = Math.max(0, y - r.y); r.y += r.lift; r.poln = r.U < 0 || r.U === Um; }
        // (the piers: ~24 m apart, none where a way of OSM or a side road of the game goes under: up to 32 m there)
        const od = Rn.filter(r => !r.poln && !pod(r.U) && Um - r.U >= 8 && !(SC && SC.krogi.some(([x, z, R]) => Math.hypot(x - r.x, z - r.z) < R + 2))).sort((a, b) => a.U - b.U);
        od.forEach((r, k) => { const nx = k + 1 < od.length ? od[k + 1].U : Um; if (r.U - zs >= 22 || (nx - zs > 32 && r.U - zs >= 8)) { r.steber = 1; zs = r.U; st++; } });
        out.most = { dol: +Um.toFixed(1), vrh: +Yc.toFixed(2), nad: +(Yc - MOST.deb - Math.max(...ob.map(r => r.y - r.lift))).toFixed(2), stebri: st, dovoz: +(-Ua).toFixed(1), konec: +Rn.find(r => r.U === Um).lift.toFixed(2), ocena: MOST };
      }
    }
    // (js/world-realizem7.js: does the line from a to b come on to the other carriageway? OSM's walls and fences are left out there)
    out.naCesti = (ax, az, bx, bz) => { const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az)));
      for (let k = 0; k <= n; k++) { const x = lerp(ax, bx, k / n), z = lerp(az, bz, k / n); if (NAS.some(Rn => Rn.some(r => Math.hypot(x - r.x, z - r.z) < r.hw + 0.8))) return true; } return false; };
    const nasP = (r, u, y) => [r.x + r.nx * u, r.y + y, r.z + r.nz * u];
    const nasDraw = (gr, gl, c0) => {
      const kc = [0.74, 0.73, 0.7], kt = [0.84, 0.83, 0.79], ko = [0.66, 0.65, 0.62], kb = [0.5, 0.5, 0.48];
      // (the bridge and the bank up to it: a parapet instead of the kerb, its outer face down to the deck's underside, or to the ground where it stands on a bank or a wall)
      const tlaR = (r, u) => { const g = nasP(r, u, 0); return Math.min(nrGround(g[0], g[2]) - r.y, -r.lift) - 0.3; };
      const mostRob = (gl, r, sd) => { const w = r.hw, o = w + 0.3, h = Math.min(MOST.ograja, 0.13 + r.lift * 2), yb = r.poln ? tlaR(r, sd * o) : -MOST.deb;
        let p = [nasP(r, sd * w, 0), nasP(r, sd * w, h), nasP(r, sd * o, h), nasP(r, sd * o, Math.max(yb, -0.3)), nasP(r, sd * o, yb)], c = [kc, kt, kt, ko, ko]; if (sd < 0) { p = p.reverse(); c = c.reverse(); } return gl.row(p, c); };
      const mostStena = (gl, r) => { const o = r.hw + 0.3, yb = Math.min(tlaR(r, -o), tlaR(r, o)), A = [nasP(r, -o, -0.02), nasP(r, o, -0.02)], B = [nasP(r, -o, yb), nasP(r, o, yb)];   // (the wall across under the deck's end: seen from both sides)
        for (const [a, b] of [[A, B], [B, A]]) gl.link(gl.row(a, [ko, ko]), gl.row(b, [ko, ko]), 0, 1); };
      const mostSteber = (gl, r) => { const pw = r.hw * 0.55, tx = -r.nz, tz = r.nx, K = [[-pw, -0.6], [pw, -0.6], [pw, 0.6], [-pw, 0.6], [-pw, -0.6]].map(([u, v]) => [r.x + r.nx * u + tx * v, r.z + r.nz * u + tz * v]);
        const yb = Math.min(...K.map(q => nrGround(q[0], q[1]))) - 0.5, yt = r.y - MOST.deb, cr = (K[1][0] - K[0][0]) * (K[3][1] - K[0][1]) - (K[1][1] - K[0][1]) * (K[3][0] - K[0][0]); if (cr > 0) K.reverse();   // (the faces outwards)
        gl.link(gl.row(K.map(q => [q[0], yt, q[1]]), K.map(() => ko)), gl.row(K.map(q => [q[0], yb, q[1]]), K.map(() => kb)), 0, 4); nSteb++; };
      for (const Rn of NAS) { let pr = -1, pe = null, q = null, pk = null, ps = null;
        for (let k = 0; k < Rn.length; k++) { const r = Rn[k]; if (r.i < c0 || r.i > c0 + RC) { if (!(k + 1 < Rn.length && Rn[k + 1].i > c0 && r.i < c0)) continue; }
          const w = r.hw, us = [-w, 0, w], tn = 0.86 * secT[r.i] - 0.04, row = gr.row(us.map(u => nasP(r, u, 0)), us.map(u => { const c = tn - (u ? 0.05 : 0); return [c, c, c * 1.02]; }), us.map(u => [(u + w) / tileL, r.s / tileL]));
          const sr = SC && !(r.lift > 0.05) ? SC.krogi.some(([x, z, R]) => Math.hypot(x - r.x, z - r.z) < R + w - 1.5) : false;   // (open at the side roads' mouths)
          const e = sr ? null : [-1, 1].map(sd => gl.row([nasP(r, sd * (w - 0.3) - 0.07, 0.016), nasP(r, sd * (w - 0.3) + 0.07, 0.016)], [WL, WL]));
          const kr = sr ? null : [-1, 1].map(sd => { if (r.lift > 0.05) return mostRob(gl, r, sd);
            const g0 = nasP(r, sd * (w + 1.3), 0); g0[1] = Math.min(nrGround(g0[0], g0[2]) - 0.05, r.y + 0.1);
            let p = [nasP(r, sd * w, 0), nasP(r, sd * w, 0.13), nasP(r, sd * (w + 0.22), 0.13), nasP(r, sd * (w + 0.24), 0.06), g0], gc = gCol(g0[0], g0[2]).map(v => v * 0.86), c = [kc, kt, kt, gc, gc]; if (sd < 0) { p = p.reverse(); c = c.reverse(); } return gl.row(p, c); });
          const sf = r.lift > MOST.deb + 0.2 ? gl.row([nasP(r, w + 0.3, -MOST.deb), nasP(r, -w - 0.3, -MOST.deb)], [kb, kb]) : null;   // (the deck's underside)
          if (r.steber) mostSteber(gl, r);
          if (pr >= 0 && r.mo && !r.poln !== !q.poln) mostStena(gl, r.poln ? r : q);
          if (pr >= 0 && sf !== null && ps !== null) gl.link(ps, sf, 0, 1);
          if (pr >= 0) { gr.link(pr, row, 0, 2);
            if (e && pe) for (const j of [0, 1]) gl.link(pe[j], e[j], 0, 1);
            if (kr && pk) for (const j of [0, 1]) gl.link(pk[j], kr[j], 0, 4);
            if (e && pe && r.n > 1 && (r.k || r.i / NST) % 3 === 0) for (let m = 1; m < r.n; m++) { const u = (a) => -a.hw + 2 * a.hw * m / r.n, f = 0.25;   // (a broken line between the lanes, ~3 m in every ~12)
              const a = q, b = r, l0 = gl.row([nasP(a, u(a) - 0.07, 0.016), nasP(a, u(a) + 0.07, 0.016)], [WL, WL]), t = 1 - f, pm = (d) => { const A = nasP(a, u(a) + d, 0.016), B = nasP(b, u(b) + d, 0.016); return A.map((v, j) => lerp(v, B[j], t)); }, l1 = gl.row([pm(-0.07), pm(0.07)], [WL, WL]); gl.link(l0, l1, 0, 1); } }
          pr = row; pe = e; pk = kr; q = r; ps = sf; } }
    };
    for (let c0 = 0; c0 < N - 1; c0 += RC) {
      const gr = new RB(true), gl = new RB(); let pr = -1;
      for (let i = c0; i <= Math.min(c0 + RC, N - 1); i++) {
        const w = T.wAt(i), offs = [-w, -w / 2, 0, w / 2, w], v = i * ds / tileL;
        const r = gr.row(offs.map(o => Pt(i, o, 0.02)), offs.map(o => shade(i, o, w)), offs.map(o => [(o + w) / tileL, v])); if (pr >= 0) gr.link(pr, r, 0, 4); pr = r;
      }
      for (const si of [0, 1]) for (const run of tek(si, 2, c0, Math.min(c0 + RC, N - 1))) { let pq = -1; for (const f of run) { const w = wAtF(f), l = gl.row(si ? [PtF(f, w - 0.38, 0.034), PtF(f, w - 0.22, 0.034)] : [PtF(f, -w + 0.22, 0.034), PtF(f, -w + 0.38, 0.034)], [WL, WL]); if (pq >= 0) gl.link(pq, l, 0, 1); pq = l; } }   // (the edge lines, open at the side roads' mouths)
      for (let k = Math.ceil(c0 * ds / (DASH + GAP)), s; (s = k * (DASH + GAP)) < Math.min(c0 + RC, N - 1) * ds && s + DASH < L; k++) {   // (the lines between the lanes)
        const n = pasAt(s), w = T.wAt(T.idx(s)); if (n < 2 || brezCrt(s)) continue;
        for (let q = 1; q < n; q++) { const o = -w + 2 * w * q / n; layX(gl, [s, s + DASH, o - 0.07, o + 0.07]); nPas++; }
      }
      for (const q of xk.get(c0 / RC) || []) layX(gl, q);
      nasDraw(gr, gl, c0);
      addM(gr, aMat); addM(gl, lMat);
    }
    {   // the chequered lines: the start, the finish
      const gq = new GB(true), HYp = (p) => T.hy[p[3]];
      for (const s0 of [sStart, sFin]) {
        const w = T.wAt(T.idx(s0)), uM = Math.round(w * 2 / 0.8) / 16;
        const a = atSf(s0 - 0.8, -w), b = atSf(s0 - 0.8, w), c = atSf(s0 + 0.8, w), d = atSf(s0 + 0.8, -w);
        gq.quadUp([a[0], HYp(a) + 0.04, a[1]], [b[0], HYp(b) + 0.04, b[1]], [c[0], HYp(c) + 0.04, c[1]], [d[0], HYp(d) + 0.04, d[1]], [W1, W1, W1, W1], [[0, 0], [uM, 0], [uM, 0.5], [0, 0.5]]);
      }
      tex.checker.repeat.set(1, 1); addM(gq, new THREE.MeshLambertMaterial({ map: tex.checker }));
    }

    /* ---- the barriers (Core's T.bl / T.br) drawn as the city's low concrete barriers; at the start and at the finish white walls with a catch
       fence and the crowd behind it; a barrier across the road at both its ends ---- */
    const startArea = (i) => { const d = dS(i * ds); return d < 140 || d > dFin - 100; };
    const kindAt = (i) => (startArea(i) ? 1 : 0);   // 0 concrete, 1 white wall and fence
    const rMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const conc = [0.84, 0.82, 0.78], concD = [0.64, 0.62, 0.58], concT = [0.9, 0.88, 0.84], wh = [0.92, 0.92, 0.9], whD = [0.74, 0.74, 0.72];
    const wallRow = (gr, f, side, k) => {
      const b = barF(f, side), o = side * (b + 0.1), o2 = side * (b + 0.5), h = k === 1 ? 1.15 : 0.85, tone = 0.94 + crH(f >> 3, side, 71) * 0.1;
      const c0 = k === 1 ? whD : concD.map(v => v * tone), c1 = k === 1 ? wh : conc.map(v => v * tone), c2 = k === 0 ? concT : wh;
      let p = [PtF(f, o, -0.5), PtF(f, o, h - 0.08), PtF(f, o, h), PtF(f, o2, h)], c = [c0, c1, c2, c2];
      if (side < 0) { p = p.reverse(); c = c.slice().reverse(); }
      return gr.row(p, c);
    };
    const capW = (gr, f, side, k) => { const b = barF(f, side), o0 = side * (b + 0.1), o1 = side * (b + 0.5), h = k === 1 ? 1.15 : 0.85, tone = 0.94 + crH(f >> 3, side, 71) * 0.1, cc = k === 1 ? whD : concD.map(v => v * tone); gr.link(gr.row([PtF(f, o0, -0.5), PtF(f, o1, -0.5)], [cc, cc]), gr.row([PtF(f, o0, h), PtF(f, o1, h)], [cc, cc]), 0, 1); };   // (the end of a cut barrier)
    for (let c0 = 0; c0 < N - 1; c0 += RC) {
      const gr = new RB();
      for (const side of [-1, 1]) for (const run of tek(side > 0 ? 1 : 0, 1, c0, Math.min(c0 + RC, N - 1))) {
        let prev = -1, pk = -1;
        for (const f of run) {
          const k = kindAt(f);
          if (prev >= 0 && k !== pk) { gr.link(prev, wallRow(gr, f, side, pk), 0, 3); prev = -1; }
          const r = wallRow(gr, f, side, k); if (prev >= 0) gr.link(prev, r, 0, 3); prev = r; pk = k;
        }
        if (run.z0) capW(gr, run[0], side, kindAt(run[0]));
        if (run.z1) capW(gr, run[run.length - 1], side, kindAt(run[run.length - 1]));
      }
      addM(gr, rMat, true);
    }
    out.barKind = () => 1;   // (Render: what stands on the barrier line: a concrete wall all the way along on both sides, kindAt's 0 the low barrier and 1 the white wall)
    if (SC) { const bk0 = out.barKind, rz = SC.rez; out.barKind = (i, side) => (rz[side > 0 ? 1 : 0][i] & 1 ? -1 : bk0(i, side)); }   // (Render: nothing stands on the barrier line across a side road's mouth, World.cesta.stranske's openings: -1)
    const scen = new Chunks(128);
    for (const [i, dir] of [[0, -1], [iE, 1]]) {   // (the barrier across the road at each end: Core's invisible end walls made visible)
      const eX = T.px[i] + T.tx[i] * 1.2 * dir, eZ = T.pz[i] + T.tz[i] * 1.2 * dir;
      for (let o = -T.bl[i]; o <= T.br[i]; o += 2.05) { const bx = eX + T.nx[i] * o, bz = eZ + T.nz[i] * o; box(scen.get(bx, bz), bx, T.hy[i] - 0.1, bz, 0.7, 0.9, 1.95, T.hd[i], [0.78, 0.77, 0.74], [0.86, 0.85, 0.82]); }
    }
    {   // the catch fence along the white walls at the start and the finish
      const fMat = new THREE.MeshLambertMaterial({ map: tex.fence, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide }), gf = new RB(true);
      for (const [d0, d1] of [[-110, 140], [dFin - 100, L - sStart - 2]]) for (const side of [-1, 1]) { let pr = -1, acc = 0;
        for (let d = d0; d <= d1; d += 2) { const i = T.idx(sAt(d)), bar = side > 0 ? T.br[i] : T.bl[i], o = side * (bar + 0.15); if (SC && (SC.rez[side > 0 ? 1 : 0][i] & 1)) { pr = -1; acc += 2; continue; }
          let p = [Pt(i, o, 1.1), Pt(i, o, 3.8)]; if (side < 0) p = p.reverse();
          const r = gf.row(p, [W1, W1], [[acc / 3, 0], [acc / 3, 1]]); if (pr >= 0) gf.link(pr, r, 0, 1); pr = r; acc += 2; } }
      addM(gf, fMat);
    }

    /* ---- the spectators' context ---- */
    const CR = crowdCtx({ gH: nrGround, near: (x, z) => nrNear(x, z).dd, maxSlope: 0.7 });
    let nBld = 0, nFill = 0, nBrez = 0, nStone = 0, nPost = 0, nDolF = 0, nMostF = 0;
    const dolS = [], brvS = [], BRV_Y = 6.2, BRV_W = 2.6;   // (the footbridge's deck above the ground and its width: estimates, not in OSM)

    /* ---- the fortress on the hill: the simple one (one mesh) until the model of assets/landmarks/luanda.glb has loaded (World.znamenitost):
       its walls along the outline, battered, ochre, a white cordon under the parapet, the parapet's merlons, a sentry box on each bastion's
       point (the yard's buildings are only the model's, on their OSM footprints) ---- */
    if (fort) {
      const gF = new GB(), u = fort.pts, och = [0.86, 0.68, 0.46], ochT = [0.8, 0.64, 0.46], wht = [0.95, 0.94, 0.9];
      let area = 0; for (let k = 0; k + 1 < u.length; k++) area += u[k][0] * u[k + 1][1] - u[k + 1][0] * u[k][1];
      const ori = Math.sign(area) || 1;
      for (let k = 0; k + 1 < u.length; k++) {
        const [ax, az] = u[k], [bx, bz] = u[k + 1], len = Math.hypot(bx - ax, bz - az); if (len < 0.5) continue;
        const ang = Math.atan2(bz - az, bx - ax), mx = (ax + bx) / 2, mz = (az + bz) / 2, ys = [nrDem(ax, az), nrDem(bx, bz), nrDem(mx, mz)], y0 = Math.min(...ys), top = Math.max(...ys) + 7.5;
        box(gF, mx, y0 - 1.5, mz, len + 2.6, top - y0 + 1.5, 3.4, ang, och, ochT, true);
        box(gF, mx, top - 1.5, mz, len + 2.8, 0.35, 3.7, ang, wht, wht, true);
        const nx = -Math.sin(ang) * ori, nz = Math.cos(ang) * ori, ox = mx - nx * 1.3, oz = mz - nz * 1.3, n = Math.max(1, Math.round(len / 2.4));   // (the parapet on the outer edge)
        for (let q = 0; q < n; q++) { const t = (q + 0.5) / n - 0.5; box(gF, ox + Math.cos(ang) * t * len, top, oz + Math.sin(ang) * t * len, len / n - 0.7, 0.9, 0.8, ang, och, ochT, true); }
      }
      for (let k = 0; k + 1 < u.length; k++) {   // the sentry boxes on the bastions' points (the sharp outward corners)
        const p = u[k], a = u[(k - 1 + u.length - 1) % (u.length - 1)], b = u[k + 1], e1 = Math.atan2(p[1] - a[1], p[0] - a[0]), e2 = Math.atan2(b[1] - p[1], b[0] - p[0]);
        let tn = e2 - e1; while (tn > Math.PI) tn -= TAU; while (tn < -Math.PI) tn += TAU;
        if (tn * ori < 0.9) continue;
        const y = nrDem(p[0], p[1]) + 7.5; cyl(gF, p[0], y, p[1], 0.95, 2.3, 8, wht, null, 0.95); cone(gF, p[0], y + 2.3, p[1], 1.1, 1.2, 8, wht, wht, 0);
      }
      const fm = new THREE.Mesh(gF.geometry(), matV); fm.castShadow = fm.receiveShadow = true; fm.matrixAutoUpdate = false; root.add(fm);
      exclPush(FC[0], FC[1], FR + 6); nStone++;
      out.fort = fm; out.marks = { Trdnjava: FC.slice() };
      if (World.znamenitost) World.znamenitost.add('luanda', root, { x: FC[0], z: FC[1], fallback: fm, out });
    }

    /* ---- the buildings (OSM footprints within 60 m): houses and blocks in pastel ochre, pink, cream, pale blue and green and white, most with
       a flat roof and its parapet, some old houses with a tiled roof; the shops and the public buildings in three or four floors ---- */
    const WALL = [[0.93, 0.8, 0.58], [0.95, 0.78, 0.74], [0.96, 0.92, 0.8], [0.78, 0.86, 0.9], [0.8, 0.88, 0.76], [0.97, 0.96, 0.93], [0.92, 0.74, 0.56]];
    const ROOF = [[0.68, 0.36, 0.24], [0.62, 0.32, 0.22], [0.72, 0.42, 0.3]];
    const WIN = [[0.3, 0.32, 0.34], [0.42, 0.36, 0.3], [0.36, 0.44, 0.48]];
    const house = (g, bx, bz, Lb, Wb, ang, y0, hh, flat, wc) => {
      box(g, bx, y0 - 0.5, bz, Lb, hh + 0.5, Wb, ang, wc, vary([0.72, 0.68, 0.62], R, 0.05), true);
      for (let f = 1; f <= Math.round(hh / 3.1); f++) box(g, bx, y0 + f * 3.1 - 1.9, bz, Lb + 0.05, 1.0, Wb + 0.05, ang, WIN[Math.floor(crH(bx, bz, 13) * WIN.length)], null, true);   // (the rows of windows)
      if (flat) box(g, bx, y0 + hh, bz, Lb, 0.6, Wb, ang, wc.map(v => v * 0.92), [0.7, 0.64, 0.58]);
      else gable(g, bx, y0 + hh, bz, Lb + 0.6, Wb + 0.6, Math.min(2.4, Wb * 0.22), ang, ROOF[Math.floor(crH(bx, bz, 14) * ROOF.length)], wc);
    };
    const off = new GB();   // (what stands on a side road: drawn here and never shown, so that R runs on as before)
    for (const [bx, bz, Lb, Wb, ang, Hb, k0] of LD.bld) {
      if (inFort(bx, bz, 4)) continue;   // (the fortress's own buildings are its model's)
      const ca = Math.cos(ang), sa = Math.sin(ang), corners = [[Lb / 2, Wb / 2], [Lb / 2, -Wb / 2], [-Lb / 2, Wb / 2], [-Lb / 2, -Wb / 2]].map(([a, b]) => [bx + ca * a - sa * b, bz + sa * a + ca * b]);
      // Velike tlorise (skladišča v pristanišču, 100+ m) izpusti: zakrijejo pogled za avtom. Cesto preveri po mreži čez cel tloris, ne samo v ogliščih.
      if (Math.max(Lb, Wb) > 70) continue;
      let clash = false, y0 = 1e9, sea = false; for (const [cx, cz] of corners.concat([[bx, bz]])) { y0 = Math.min(y0, nrGround(cx, cz)); if (seaD(cx, cz) > 2) sea = true; }
      const nu = Math.ceil(Lb / 4), nv = Math.ceil(Wb / 4);
      for (let u = 0; u <= nu && !clash; u++) for (let v = 0; v <= nv; v++) { const a = (u / nu - 0.5) * Lb, b = (v / nv - 0.5) * Wb, n = nrNear(bx + ca * a - sa * b, bz + sa * a + ca * b); if (n.i >= 0 && n.dd < 1.2) { clash = true; break; } }
      if (clash || sea || Lb < 2.2 || Wb < 2.2) continue;
      let srHit = false; { const u2 = Math.ceil(Lb / 4), v2 = Math.ceil(Wb / 4); for (let u = 0; u <= u2 && !srHit; u++) for (let v = 0; v <= v2; v++) { const a = (u / u2 - 0.5) * Lb, b = (v / v2 - 0.5) * Wb; if (inSR(bx + ca * a - sa * b, bz + sa * a + ca * b, -1.8)) { srHit = true; break; } } }
      const g = srHit ? off : scen.get(bx, bz), hk = crH(bx, bz, 11), area = Lb * Wb, big = k0 === 5 || k0 === 6 || k0 === 9 || area > 240;
      const hh = Hb || (big ? (3 + Math.floor(hk * 2)) * 3.1 : area < 45 || k0 === 4 ? 3 + hk : 6.2 + hk * 1.4);
      house(g, bx, bz, Lb, Wb, ang, y0, hh, big || crH(bx, bz, 15) < 0.7, vary(WALL[Math.floor(crH(bx, bz, 12) * WALL.length)], R, 0.05));
      if (!srHit) nBld++; CR.block(bx, bz, Lb, Wb, ang); exclPush(bx, bz, Math.max(Lb, Wb) / 2 + 2);
    }
    // more of the city where the land cover says it is built up and OpenStreetMap has no footprints (15-55 m from the road, square to it)
    // (a house whose footprint touches one of OSM's lawns or parks is left out: the user's decision, 22. 12. 2026; its place is held until the others are
    // set, so that those stay where they were)
    {
      const Lt = NRC * 32, brez = [], nasKs = nasK.filter(r => !r.mo);
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt; zz += 18) for (let xx = xa; xx < xa + Lt; xx += 18) {
          if (crH(xx, zz, 40) > 0.55) continue;
          const x = xx + (crH(xx, zz, 41) - 0.5) * 6, z = zz + (crH(xx, zz, 42) - 0.5) * 6, rd = nrDist(x, z);
          if (rd < 15 || rd > 55 || nrLCf(x, z, 3) < 0.5) continue;
          const Lb = 9 + crH(x, z, 43) * 7, Wb = 8 + crH(x, z, 44) * 6;
          if (rd < 0.6 * Math.hypot(Lb, Wb) + 9 || excludedS(x, z, 1) || seaD(x, z) > -8 || inFort(x, z, 18)) continue;
          const nn = nrNear(x, z), ni = nn.i, ndd = nn.dd; if (ni < 0 || ndd < 4) continue;
          // (none on the ground that was false water until 23. 12. 2026: OSM has no houses there, and the count stays as decided)
          const ns = dS(ni * ds), lv = (x - T.px[ni]) * T.nx[ni] + (z - T.pz[ni]) * T.nz[ni] < 0;
          if (lv ? (ns > 1410 && ns < 1440) || (ns > 1545 && ns < 1655) : ns > 990 && ns < 1012) continue;
          const ang = T.hd[ni], ca = Math.cos(ang), sa = Math.sin(ang);
          let lo = 1e9, hi = -1e9; for (const [a, b] of [[Lb / 2, Wb / 2], [Lb / 2, -Wb / 2], [-Lb / 2, Wb / 2], [-Lb / 2, -Wb / 2]]) { const h = nrGround(x + ca * a - sa * b, z + sa * a + ca * b); lo = Math.min(lo, h); hi = Math.max(hi, h); }
          if (hi - lo > 4) continue;
          let sr = [[Lb / 2, Wb / 2], [Lb / 2, -Wb / 2], [-Lb / 2, Wb / 2], [-Lb / 2, -Wb / 2], [0, 0]].some(([a, b]) => inSR(x + ca * a - sa * b, z + sa * a + ca * b, 0, true)) || parkW(x, z) > 0.5;
          const sr0 = [[Lb / 2, Wb / 2], [Lb / 2, -Wb / 2], [-Lb / 2, Wb / 2], [-Lb / 2, -Wb / 2], [0, 0]].some(([a, b]) => inSR(x + ca * a - sa * b, z + sa * a + ca * b, 0, true, true)) || parkW(x, z) > 0.5;   // (as before the bridge)
          let zel = false; for (let u = -2; u <= 2 && !zel; u++) for (let v = -2; v <= 2 && !zel; v++) { const a = u / 4 * Lb, b = v / 4 * Wb, k = zelK(x + ca * a - sa * b, z + sa * a + ca * b); zel = k === 1 || k === 2; }
          const fl = 2 + Math.floor(crH(x, z, 45) * 4);
          // (a house on the other carriageway's way on past the lap (nasK) is not left out, it moves back until 1 m clear of it, 10 m at the most: the count stays as decided)
          // (decided as before the bridge, on the rows without it: hx0, hz0; then where it stands now, moved off the bridge's way too)
          const umik = (rows) => { let hx = x, hz = z, s = false; for (let q = 0; ; q++) {
            let m = 1, mr = null; for (const r of rows) { const dx = r.x - hx, dz = r.z - hz, g = Math.hypot(Math.max(0, Math.abs(dx * ca + dz * sa) - Lb / 2), Math.max(0, Math.abs(dz * ca - dx * sa) - Wb / 2)) - r.hw; if (g < m) { m = g; mr = r; } }
            if (!mr) break; if (q === 20) { s = true; break; } const l = Math.hypot(hx - mr.x, hz - mr.z) || 1; hx += (hx - mr.x) / l * 0.5; hz += (hz - mr.z) / l * 0.5;
          } return [hx, hz, s]; };
          let hx = x, hz = z, hx0 = x, hz0 = z; const nov = excluded(x, z, 1);   // (nov: a house moved off the bridge's way stands there now)
          if (!sr0 && !zel) { const o = umik(nasKs); hx0 = o[0]; hz0 = o[1]; }
          if (!sr && !zel) { const u = umik(nasK); hx = u[0]; hz = u[1]; sr = u[2]; }
          // (a house where one of the two long office buildings stands gives way to it: drawn aside as on a side road, so that R runs on as before)
          let dl = false; if (DOL.length) for (let u = -2; u <= 2 && !dl; u++) for (let v = -2; v <= 2 && !dl; v++) dl = dolIn(hx + ca * u / 4 * Lb - sa * v / 4 * Wb, hz + sa * u / 4 * Lb + ca * v / 4 * Wb, 1.5);
          house(sr || zel || dl || nov ? off : scen.get(hx, hz), hx, hz, Lb, Wb, ang, lo, fl * 3.1, crH(x, z, 46) < 0.85, vary(WALL[Math.floor(crH(x, z, 47) * WALL.length)], R, 0.05));
          const er = Math.max(Lb, Wb) / 2 + 2, isti = hx === hx0 && hz === hz0 && !nov, ex = exclPush(isti ? hx : hx0, isti ? hz : hz0, er);
          if (!isti) { ex.vz = 1; if (!nov) exclPush(hx, hz, er).vz = 2; }
          if (nov) { nMostF++; continue; }
          if (zel && !sr) { brez.push(ex); continue; }
          if (dl && !sr) { nDolF++; continue; }   // (its circle stays, so that the trees and the roadside ground round it are decided as before)
          if (!sr) nFill++; CR.block(hx, hz, Lb, Wb, ang);
        }
      }
      for (const ex of brez) ex.r = 0;
      nBrez = brez.length;
    }

    /* ---- the two long office buildings and the footbridge between them (the user's decision »luanda-brv« C, 23. 12. 2026). OSM: ways 371901332
       and 159803748 (building=office), 86 and 151 m long, were left out by the rule above (over 70 m); the footbridge is way 371901333
       (highway=footway, bridge=yes; LD.brv). The outlines are OSM's; the heights of the buildings and of the bridge are not in OSM: estimates
       (docs/proge/luanda.md). Drawn without R (hashed colours), so that nothing else changes ---- */
    {
      const earClip = (pts) => { const n = pts.length, ar = pts.reduce((a, p, k) => a + p[0] * pts[(k + 1) % n][1] - pts[(k + 1) % n][0] * p[1], 0), I = pts.map((_, k) => k), tr = []; if (ar < 0) I.reverse();
        const cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
        for (let guard = 0; I.length > 3 && guard < 200; guard++) { let cut = false;
          for (let k = 0; k < I.length; k++) { const a = pts[I[(k + I.length - 1) % I.length]], b = pts[I[k]], c = pts[I[(k + 1) % I.length]]; if (cr(a, b, c) <= 1e-9) continue;
            if (I.some(q => { const p = pts[q]; return p !== a && p !== b && p !== c && cr(a, b, p) >= 0 && cr(b, c, p) >= 0 && cr(c, a, p) >= 0; })) continue;
            tr.push([a, b, c]); I.splice(k, 1); cut = true; break; }
          if (!cut) break; }
        if (I.length === 3) tr.push([pts[I[0]], pts[I[1]], pts[I[2]]]); return tr; };
      const dolY = [];
      // (how far a point stands outside the barrier's line, and the nearest point of the road)
      const odRoba = (x, z) => { let m = 1e9, mi = 0; for (let i = 0; i < N; i++) { const d = (x - T.px[i]) ** 2 + (z - T.pz[i]) ** 2; if (d < m) { m = d; mi = i; } } const o = (x - T.px[mi]) * T.nx[mi] + (z - T.pz[mi]) * T.nz[mi]; return { i: mi, o, gap: Math.abs(o) - (o > 0 ? T.br[mi] : T.bl[mi]) }; };
      for (const { B, pts, cl, b } of DOL) {
        // (a corner nearer than 1.5 m to the barrier's line moves straight away from the road until it is 1.5 m clear: the road and its barriers stay as they are)
        let premik = 0; for (const p of pts) { const q = odRoba(p[0], p[1]); if (q.gap < 1.5) { const d = (1.5 - q.gap) * Math.sign(q.o || 1); p[0] += T.nx[q.i] * d; p[1] += T.nz[q.i] * d; premik = Math.max(premik, Math.abs(d)); } }
        const n = pts.length, cx = B[0], cz = B[1], g = scen.get(cx, cz), hk = crH(cx, cz, 11), hh = (3 + Math.floor(hk * 2)) * 3.1;   // (the height: as the other public buildings', three or four floors)
        let y0 = 1e9, dmin = 1e9, sr = false; for (let k = 0; k < n; k++) { const a = pts[k], c = pts[(k + 1) % n], ns = Math.max(1, Math.ceil(Math.hypot(c[0] - a[0], c[1] - a[1]) / 3));
          for (let u = 0; u < ns; u++) { const x = a[0] + (c[0] - a[0]) * u / ns, z = a[1] + (c[1] - a[1]) * u / ns; y0 = Math.min(y0, nrGround(x, z)); dmin = Math.min(dmin, odRoba(x, z).gap); if (inSR(x, z, -1.8)) sr = true; } }
        const wc = WALL[Math.floor(crH(cx, cz, 12) * WALL.length)], win = WIN[Math.floor(crH(cx, cz, 13) * WIN.length)], ar = pts.reduce((a, p, k) => a + p[0] * pts[(k + 1) % n][1] - pts[(k + 1) % n][0] * p[1], 0) > 0 ? 1 : -1;
        for (let k = 0; k < n; k++) { const a = pts[k], c = pts[(k + 1) % n], len = Math.hypot(c[0] - a[0], c[1] - a[1]) || 1, tx = (c[0] - a[0]) / len, tz = (c[1] - a[1]) / len, ox = tz * ar, oz = -tx * ar;   // (o: out of the building)
          const inn = [(a[0] + c[0]) / 2 - ox * 2, y0 + hh / 2, (a[1] + c[1]) / 2 - oz * 2];
          g.quadO([a[0], y0 - 0.5, a[1]], [c[0], y0 - 0.5, c[1]], [c[0], y0 + hh + 0.6, c[1]], [a[0], y0 + hh + 0.6, a[1]], wc, inn);
          const e = Math.min(0.8, len * 0.2); if (len > 3) for (let f = 1; f <= Math.round(hh / 3.1); f++) { const ya = y0 + f * 3.1 - 1.9, p0 = [a[0] + tx * e + ox * 0.04, a[1] + tz * e + oz * 0.04], p1 = [c[0] - tx * e + ox * 0.04, c[1] - tz * e + oz * 0.04];
            g.quadO([p0[0], ya, p0[1]], [p1[0], ya, p1[1]], [p1[0], ya + 1.0, p1[1]], [p0[0], ya + 1.0, p0[1]], win, inn); }   // (the rows of windows)
        }
        for (const t of earClip(pts)) g.triO([t[0][0], y0 + hh + 0.35, t[0][1]], [t[1][0], y0 + hh + 0.35, t[1][1]], [t[2][0], y0 + hh + 0.35, t[2][1]], [0.7, 0.64, 0.58], [cx, y0, cz]);   // (the flat roof inside its parapet)
        let nc = 0; for (let x = b[0] + 2.5; x < b[1]; x += 5) for (let z = b[2] + 2.5; z < b[3]; z += 5) if (inPoly(cl, x, z) || segD(cl, x, z) < 2.5) { exclPush(x, z, 5).dol = 1; CR.block(x, z, 5, 5, 0); nc++; }
        dolY.push(y0); dolS.push({ n: LD.dol[dolS.length][0], oglisc: n, h: +hh.toFixed(1), rob: +dmin.toFixed(2), premik: +premik.toFixed(2), sr, krogi: nc });
      }
      for (const fl of LD.brv || []) {
        const ax = fl[0], az = fl[1], bx = fl[fl.length - 2], bz = fl[fl.length - 1], len = Math.hypot(bx - ax, bz - az), ang = Math.atan2(bz - az, bx - ax), mx = (ax + bx) / 2, mz = (az + bz) / 2, g = scen.get(mx, mz);
        const y = Math.max(nrGround(ax, az), nrGround(bx, bz), ...dolY) + BRV_Y, c = Math.cos(ang), s = Math.sin(ang);
        box(g, mx, y - 0.4, mz, len + 1.2, 0.4, BRV_W, ang, [0.74, 0.73, 0.7], [0.66, 0.65, 0.62]);
        for (const sd of [-1, 1]) box(g, mx - s * sd * (BRV_W / 2 - 0.06), y, mz + c * sd * (BRV_W / 2 - 0.06), len + 1.2, 1.1, 0.12, ang, [0.86, 0.86, 0.84], null, true);
        for (let t = 2.5; t < len; t += 5) { exclPush(ax + c * t, az + s * t, 3).dol = 1; }
        brvS.push({ dolzina: +len.toFixed(1), nad: +(y - nrGround(mx, mz)).toFixed(1), sirina: BRV_W });
      }
    }

    /* ---- the two old cannons on the slope under the fortress, by the road (OSM historic=cannon; LD.cannons): an iron barrel on a wooden
       carriage with two wheels, on a low stone plinth, aimed away from the fortress (down the slope) ---- */
    let nCan = 0;
    for (const [x, z] of LD.cannons || []) {
      const g = scen.get(x, z), y = nrGround(x, z), ang = FC ? Math.atan2(z - FC[1], x - FC[0]) : 0, ca = Math.cos(ang), sa = Math.sin(ang);
      const wood = [0.4, 0.28, 0.18], woodT = [0.46, 0.33, 0.21], iron = [0.3, 0.31, 0.32];
      box(g, x, y - 0.4, z, 2.8, 0.62, 1.6, ang, [0.8, 0.76, 0.68], [0.86, 0.82, 0.74], true);
      box(g, x, y + 0.42, z, 1.6, 0.4, 0.8, ang, wood, woodT, true);
      for (const sd of [-1, 1]) box(g, x - sa * 0.52 * sd, y + 0.22, z + ca * 0.52 * sd, 0.78, 0.78, 0.12, ang, wood, woodT, true);
      box(g, x + ca * 0.35, y + 0.86, z + sa * 0.35, 2.4, 0.34, 0.34, ang, iron, iron, true);
      box(g, x + ca * 1.5, y + 0.83, z + sa * 1.5, 0.16, 0.4, 0.4, ang, iron, iron, true);   // (the muzzle's ring)
      exclPush(x, z, 3); CR.avoid(x, z, 1.8); nCan++;
    }
    /* ---- concrete blocks between the carriageways (OSM barrier=block; LD.loc), the traffic lights at the lap's road (LD.sem): a post with its
       head behind the right barrier, out of light (no signal in the race) ---- */
    let nLoc = 0, nSem = 0;
    for (const [a, b] of LD.loc || []) for (let s = a; s < b; s += 3.2) { const i = T.idx(s), p = Pt(i, -(T.bl[i] + 0.98), 0); if (inSR(p[0], p[2], -1.8)) continue; box(scen.get(p[0], p[2]), p[0], T.hy[i] - 0.4, p[2], 2, 1.0, 0.42, T.hd[i], [0.8, 0.78, 0.73], [0.88, 0.86, 0.81], true); nLoc++; }
    for (const s of LD.sem || []) { const i = T.idx(s), p = Pt(i, T.br[i] + 1.3, 0), g = scen.get(p[0], p[2]), y = Math.max(nrGround(p[0], p[2]), T.hy[i] - 0.4), h = T.hd[i]; if (inSR(p[0], p[2], -1.8)) continue;
      cyl(g, p[0], y - 0.3, p[2], 0.07, 3.0, 6, [0.5, 0.52, 0.52]); box(g, p[0], y + 2.6, p[2], 0.24, 0.95, 0.32, h, [0.24, 0.26, 0.25], [0.3, 0.32, 0.31]);
      [[0.5, 0.16, 0.13], [0.52, 0.4, 0.14], [0.14, 0.4, 0.22]].forEach((c, k) => box(g, p[0] - T.tx[i] * 0.13, y + 3.23 - k * 0.29, p[2] - T.tz[i] * 0.13, 0.05, 0.2, 0.2, h, c, c)); CR.avoid(p[0], p[2], 0.6); nSem++; }
    /* ---- the start: a banner over the road on two masts at the line (no words), flags along the walls; a banner at the finish too ---- */
    for (const s0 of [sStart, sFin]) {
      const [x, z, h, i] = atS(s0, 0), gy = T.hy[i], g = scen.get(x, z), span = Math.max(T.bl[i], T.br[i]) + 1.2, nx = T.nx[i], nz = T.nz[i];
      for (const sd of [-1, 1]) box(g, x + nx * span * sd, gy - 0.3, z + nz * span * sd, 0.5, 7.6, 0.5, h, [0.86, 0.86, 0.84]);
      box(g, x, gy + 6.2, z, 0.3, 1.3, span * 2 - 0.6, h, [0.92, 0.9, 0.86], [0.78, 0.16, 0.14]);
      box(g, x, gy + 6.0, z, 0.32, 0.2, span * 2 - 0.4, h, [0.78, 0.16, 0.14]);
      exclPush(x, z, span + 4);
    }
    {
      const FL = [[0.8, 0.12, 0.12], [0.1, 0.1, 0.1], [0.95, 0.78, 0.15], [0.95, 0.95, 0.93], [0.2, 0.4, 0.7]];
      for (let d = -100; d < 130; d += 18) for (const side of [-1, 1]) {
        const ii = T.idx(sAt(d)), o = side * ((side > 0 ? T.br[ii] : T.bl[ii]) + 1.6), px = T.px[ii] + T.nx[ii] * o, pz = T.pz[ii] + T.nz[ii] * o, py = nrGround(px, pz), gg = scen.get(px, pz);
        if (seaD(px, pz) > -1 || inSR(px, pz)) continue; CR.avoid(px, pz, 0.45);
        cyl(gg, px, py, pz, 0.06, 6, 5, [0.86, 0.86, 0.88]); API.flags.add(px, py + 5.6, pz, T.hd[ii], [FL[Math.floor(crH(d, side, 5) * FL.length)]], 1.2, 0.8);   // (waving: js/world-zastave.js)
      }
    }
    const dan = World.ext.luandaDan ? World.ext.luandaDan({ T, scen, exclPush, excluded, inSR, seaD, inFort, CR, sStart, sFin }) : null;   // (the race day, off until the »ok«: js/world-luanda-dan.js)
    let nFans = 0;
    {   // few spectators (fewFans): at the start, under the fortress, at the finish
      const runs = [[-100, 120, 2, 0.4], [dFin - 90, dFin + 20, 2, 0.35]];
      const at = { 'Trdnjava': [80, 2, 0.35] };
      for (const q of T.names) { const a = at[q.n]; if (a) runs.push([q.d - 40, q.d + a[0], a[1], a[2]]); }
      const okSide = (s, side) => { const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 2.5), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o; return seaD(x, z) < -3; };
      for (const [a, b, rows, dens] of runs) for (const side of [-1, 1]) {
        for (let s0 = a; s0 < b; s0 += 30) { const s1 = Math.min(b, s0 + 30); if (!okSide(sAt((s0 + s1) / 2), side)) continue;
          nFans += crowdRun(CR, sAt(s0), sAt(s0) + (s1 - s0), side, { rows, dens, first: 1.0, excluded }); }
      }
    }

    /* ---- the trees, within 60 m of the road only: palms, round-crowned shade trees and baobabs on the dry ground, bushes on the scrub, palms
       and shade trees between the houses; the ground under the crowns turns to leaf litter (G.cov) ---- */
    const tMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const WIND = { value: 0 }; out.dyn.wind = WIND;
    tMat.onBeforeCompile = (sh) => {
      sh.uniforms.uWind = WIND;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' +
        '#ifdef USE_INSTANCING\nfloat wPh = instanceMatrix[3].x * 0.07 + instanceMatrix[3].z * 0.05;\n#else\nfloat wPh = 0.0;\n#endif\n' +
        'float wK = position.y * position.y * 0.018;\ntransformed.x += wK * sin( uWind * 1.1 + wPh );\ntransformed.z += wK * 0.6 * sin( uWind * 0.83 + wPh * 1.7 );');
    };
    tMat.customProgramCacheKey = () => 'luTreeWind';
    const TK = [new IChunks(luTreeGeo(0), tMat, 256), new IChunks(luTreeGeo(1), tMat, 256), new IChunks(luTreeGeo(2), tMat, 256)];
    let nTrees = 0;
    const NEAR = 60;
    const plant = (sp, x, z, hgt, wid, c) => {   // sp: 0 palm, 1 shade tree, 2 baobab, 3 a bush (sunk)
      const y = nrGround(x, z) - 0.1, rot = crH(x, z, 21) * TAU;
      if (sp === 3) TK[1].add(x, y - 0.42 * hgt, z, rot, wid * 1.3, hgt * 1.3, c);
      else TK[sp].add(x, y, z, rot, wid, hgt, c);
      nrShade(x, z, wid * (sp === 0 ? 0.25 : sp === 3 ? 0.4 : 0.42), sp === 3 ? 0.6 : 1); nTrees++; };
    {
      const Lt = NRC * 32, maxT = Math.round(60000 * (opts.density || 1));
      for (let tj = 0; tj < G.ntz && nTrees < maxT; tj++) for (let ti = 0; ti < G.ntx && nTrees < maxT; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt; zz += 6.5) for (let xx = xa; xx < xa + Lt; xx += 6.5) {
          const x = xx + (crH(xx, zz, 22) - 0.5) * 5.6, z = zz + (crH(xx, zz, 23) - 0.5) * 5.6, rd = nrDist(x, z);
          if (rd > NEAR) continue;
          const cl = nrLC(x, z), h1 = crH(x, z, 24), gozd = cl !== 1 && zelK(x, z) === 3;   // (gozd: in OSM's wood, where the canopy map has no crowns: low trees and scrub)
          const p = gozd ? 0.45 : cl === 1 ? 0.6 : cl === 2 ? 0.35 : cl === 3 ? 0.1 : 0.04;
          if (h1 > p) continue;
          const nn = nrNear(x, z), ni = nn.i, ndd = nn.dd; if (ni >= 0 && ndd < 3) continue;
          if (excluded(x, z) || seaD(x, z) > -2 || inFort(x, z, 6) || parkW(x, z) > 0.5) continue;
          const hq = crH(x, z, 25), hs = crH(x, z, 26), cv = 0.86 + crH(x, z, 27) * 0.28, col = [cv * (0.95 + hq * 0.1), cv, cv * (0.94 + hs * 0.1)];
          let sp;
          if (gozd) sp = hs < 0.6 ? 3 : hs < 0.85 ? 1 : 2;
          else if (cl === 1) sp = hs < 0.3 ? 0 : hs < 0.85 ? 1 : 2;
          else if (cl === 2) sp = hs < 0.7 ? 3 : hs < 0.85 ? 2 : 1;
          else if (cl === 3) sp = hs < 0.5 ? 0 : hs < 0.9 ? 1 : 2;
          else sp = hs < 0.4 ? 0 : hs < 0.8 ? 1 : 2;
          const hgt = sp === 0 ? 9 + hq * 6 : gozd && sp !== 3 ? 4 + hq * 3 : sp === 1 ? 6 + hq * 4 : sp === 2 ? 9 + hq * 5 : 1.3 + hq * 1.6;
          const wid = sp === 0 ? hgt * 0.9 : sp === 1 ? hgt * (0.9 + hs * 0.2) : sp === 2 ? hgt * (1.0 + hs * 0.2) : hgt * 1.2;
          if (ni >= 0 && ndd < 3 + wid * 0.3 && sp !== 3) continue;   // (no crown over the barriers)
          plant(sp, x, z, hgt, wid, col);
        }
      }
      for (const [x, z] of LD.trees) {   // OSM's single trees (palms by the seafront)
        const nn = nrNear(x, z); if (nn.i >= 0 && nn.dd < 2.5) continue; if (excluded(x, z)) continue;
        const hgt = 10 + crH(x, z, 28) * 5; plant(0, x, z, hgt, hgt * 0.9, [0.95, 1, 0.95]);
      }
    }
    for (const t of TK) t.addTo(root, true);

    /* ---- the walls of OSM by the road (within 30 m; the fences are left out): a whitewashed wall along each line ---- */
    for (const [k, fl] of LD.walls) {
      if (k > 2) continue;
      for (let q = 0; q + 3 < fl.length; q += 2) {
        const ax = fl[q], az = fl[q + 1], bx = fl[q + 2], bz = fl[q + 3], len = Math.hypot(bx - ax, bz - az); if (len < 0.6) continue;
        const mx = (ax + bx) / 2, mz = (az + bz) / 2, nn = nrNear(mx, mz); if (nn.i >= 0 && nn.dd < 0.8) continue;
        let sr = false; { const ns = Math.max(1, Math.ceil(len / 2)); for (let u = 0; u <= ns && !sr; u++) sr = inSR(ax + (bx - ax) * u / ns, az + (bz - az) * u / ns, -1.8); }
        const y = nrGround(mx, mz), ang = Math.atan2(bz - az, bx - ax), g = sr ? off : scen.get(mx, mz);
        if (k === 2) box(g, mx, y - 0.2, mz, len + 0.3, 1.6, 1.1, ang, vary([0.28, 0.4, 0.2], R, 0.08), [0.32, 0.44, 0.22], true);
        else box(g, mx, y - 0.4, mz, len + 0.2, k === 1 ? 1.8 : 1.5, 0.35, ang, vary([0.94, 0.92, 0.88], R, 0.04), [0.9, 0.88, 0.84], true);
      }
    }

    /* ---- the rocks along the shore within 60 m of the road (red laterite and sandstone where the land meets the sea, not on the beaches) ---- */
    {
      const rk = [0.72, 0.55, 0.44]; let nR = 0;
      CO.forEach(([ax, az, bx, bz], n) => {
        const len = Math.hypot(bx - ax, bz - az), qu = isQuay.has(n);
        for (let t = 0; t < len; t += 3.5) {   // (along the Marginal's bank too, which lies farther from the road: to 115 m)
          const x = ax + (bx - ax) * t / len, z = az + (bz - az) * t / len; if (nrDist(x, z) > (qu ? 115 : 75) || crH(x, z, 31) > 0.5) continue;
          const r0 = 1.2 + crH(x, z, 32) * 2.2, y = Math.max(SEA - 0.6, nrGround(x, z) - r0 * 0.35);
          { const sr = inSR(x, z); nrLump(sr ? off : scen.get(x, z), x, y, z, r0, 0.62, vary(rk, R, 0.1), R, 0.25); if (!sr) nR++; }
        }
      });
      out.rocks = nR;
      out.quay = QU.length;
    }

    /* ---- the sea to the horizon (the calm bay), the shore band (foam) along the coast near the road ---- */
    /* the bay is green-blue, not ocean blue: in Sentinel-2 L2A (5. 6. and 22. 11. 2025) the green band is the strongest in the lagoon
       (hue ~137-153 deg, brighter and more turbid than the open sea, ~178-202 deg); the colour only, the waves stay as they were */
    {
      const WO = { len: 2.2, amp: 0.7, refl: 0.42, shal: 0.6, lap: 0.6, surf: 0.5 }, g = new THREE.PlaneGeometry(40000, 40000, 1, 1).rotateX(-Math.PI / 2);
      const sea = new THREE.Mesh(g, waterMat(tex, Object.assign({ color: 0x5ca895 }, WO))); sea.position.set((P.x0 + P.x1) / 2, SEA, (P.z0 + P.z1) / 2); sea.receiveShadow = true; sea.matrixAutoUpdate = false; sea.updateMatrix(); root.add(sea);
      out.dyn.water = tex.water; out.sea = sea;
      for (let z = G.z0; z < G.z0 + (G.nz - 1) * NRC; z += 512) for (let x = G.x0; x < G.x0 + (G.nx - 1) * NRC; x += 512) {
        let near = false; for (const [ax, az] of CO) if (ax >= x - 40 && ax < x + 552 && az >= z - 40 && az < z + 552 && nrDist(ax, az) < 250) { near = true; break; }
        if (!near) continue;
        const i0 = Math.max(1, Math.floor((x - G.x0) / NRC)), j0 = Math.max(1, Math.floor((z - G.z0) / NRC)), i1 = Math.min(G.nx - 2, i0 + 64), j1 = Math.min(G.nz - 2, j0 + 64);
        const band = shoreBand(G.x0 + i0 * NRC, G.z0 + j0 * NRC, G.x0 + i1 * NRC, G.z0 + j1 * NRC, SEA + 0.015, waterline(nrGH, G.x0, G.z0, NRC, i0, i1, j0, j1, SEA), 18, { F: 4 });
        if (band && band.attributes.shore.array.some(v => v <= -1.99) && band.attributes.shore.array.some(v => v >= 9.99)) addShore(root, band, sea.material, WO);
      }
    }

    /* ---- the far land beyond the corridor (200 m cells): the dry savanna and the city, a little lower so its edge hides under the near tiles ---- */
    {
      const F = LD.far, bin = atob(F.b64), n = F.n, H = (i, j) => F.lo + bin.charCodeAt(clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)) * F.step, gf = new GB();
      const colF = (h, x, z) => { const t = clamp(h / 120, 0, 1), k = 0.9 + crH(Math.floor(x / 200), Math.floor(z / 200), 3) * 0.15; return h < SEA + 3 ? [0.9, 0.82, 0.66] : [lerp(0.72, 0.52, t) * k, lerp(0.62, 0.5, t) * k, lerp(0.44, 0.34, t) * k]; };
      const inner = (x, z) => x > P.x0 + 200 && x < P.x1 - 200 && z > P.z0 + 200 && z < P.z1 - 200 && nrDist(x, z) < 560;
      for (let j = 0; j + 1 < n; j++) for (let i = 0; i + 1 < n; i++) {
        const x = F.x0 + (i + 1) * F.cell, z = F.z0 + (j + 1) * F.cell; if (inner(x, z) || nrFarCut(x, z, F.cell)) continue;   // (none beyond any camera's reach: World.nrFarCut)
        const q = (a, b) => { const xx = F.x0 + (a + 0.5) * F.cell, zz = F.z0 + (b + 0.5) * F.cell; return [xx, H(a, b) - (inner(xx, zz) ? 14 : 2.5), zz]; };
        const A = q(i, j), B2 = q(i + 1, j), C = q(i + 1, j + 1), Dd = q(i, j + 1); if (Math.max(A[1], B2[1], C[1], Dd[1]) < SEA - 0.5) continue;
        gf.quadUp(A, Dd, C, B2, [colF(A[1], A[0], A[2]), colF(Dd[1], Dd[0], Dd[2]), colF(C[1], C[0], C[2]), colF(B2[1], B2[0], B2[2])]);
      }
      const fm = addM(gf, matV); if (fm) fm.castShadow = false;
    }

    /* ---- the terrain tiles and the verges (256 m chunks), coloured now: the leaf litter under the trees ---- */
    let nTiles = 0;
    {
      const grp = new THREE.Group(); root.add(grp); out.ground = grp;
      for (let k = 0; k < tiles.length; k += 3) { const m = new THREE.Mesh(nrTileGeo(tiles[k], tiles[k + 1], tiles[k + 2] === 1 ? 1 : 4), gMat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m); nTiles++; }
      const vg = [0.92, 0.82, 0.68], dirt = [0.96, 0.78, 0.6];
      for (let c0 = 0; c0 < N - 1; c0 += RC) {
        const gv = new RB(true), pv = [-1, -1];
        for (let i = c0; i <= Math.min(c0 + RC, N - 1); i++) {
          const wr = 0.2 + 0.6 * sstep(0.4, 0.85, P.n7(T.px[i], T.pz[i])), vw = [lerp(vg[0], dirt[0], wr), lerp(vg[1], dirt[1], wr), lerp(vg[2], dirt[2], wr)];
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, vr = vergeRow(i, side), pts = vr.map(([o, h]) => Pt(i, side * o, h)), cols = vr.map(([o], k) => { const p = pts[k]; if (k === 0) return vw; if (k < 3) return vg; const gc = API.nrGCol(p[0], p[2]); return k === 3 ? [lerp(vg[0], gc[0], 0.5), lerp(vg[1], gc[1], 0.5), lerp(vg[2], gc[2], 0.5)] : gc; });
            const ordered = side > 0 ? { p: pts, c: cols } : { p: pts.slice().reverse(), c: cols.slice().reverse() };
            const rv = gv.row(ordered.p, ordered.c, ordered.p.map(p => [p[0] / 14, -p[2] / 14]));
            if (pv[si] >= 0) gv.link(pv[si], rv, 0, 4); pv[si] = rv;
          }
        }
        if (SC) SC.robovi(gv, c0, Math.min(c0 + RC, N - 1), API.nrGCol);   // (the side roads' shoulders out to the ground)
        addM(gv, gMat);
      }
      if (SC) {   // (the side roads' strips and the posts across their openings; no paint without a row of the country's markings in CRTE)
        const sMat = aMat.clone();
        for (const g of SC.asfalt(RB, API.nrGCol)) { const m = addM(g, sMat); if (m) m.userData.stranska = 1; }
        nPost = SC.predmeti(World.cesta.CRTE['Angola'] ? (x, z) => scen.get(x, z) : (x, z) => { const g = scen.get(x, z); return { quadO: (...a) => g.quadO(...a), triO: (...a) => g.triO(...a), quadUp() {}, triUp() {} }; }); out.stebricki = SC.stebricki;
      }
      G.col = G.cov = P.edge = null;   // (build only)
    }

    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    // (the roadside ground is decided as before the square and the long buildings were drawn, with the same random numbers, so that no tuft moves
    // elsewhere; what would land on the paving, in a long building or on the bridge's way is not shown: the first group's tufts
    // (js/world-realizem-bt4.js) are drawn aside through scen.get, the later groups' own 'rob' meshes (js/world-chase-bt22.js, -bt43.js, -bt74.js,
    // built past scen) have those triangles taken out after they are built; the counts in the stats stay those of the decision)
    const naTlaku = (x, z) => (TG.length && trgW(x, z) > 0.3) || dolIn(x, z, 2) || samoNov(x, z);
    const excludedR = (x, z) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; for (const e of Lc) if (!e.dol && e.vz !== 2 && (x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; return false; };
    const nRob0 = root.children.length;
    const rob = World.ext.luandaRob ? World.ext.luandaRob({ scen: { get: (x, z) => naTlaku(x, z) ? off : scen.get(x, z) }, excluded: (x, z) => excludedR(x, z) || parkW(x, z) > 0.3 || zelW(x, z, 1, 3) > 0.3, seaD, inFort, root, out }) : null;   // (the roadside ground from the camera behind the car: js/world-realizem-bt4.js)
    if (rob) {
      const L = []; let nT = 0;
      for (let c = nRob0; c < root.children.length; c++) root.children[c].traverse(m => { if (m.isMesh && m.name === 'rob' && m.geometry && !m.geometry.index) L.push(m); });
      for (const m of L) {
        const g = m.geometry, P = g.attributes.position.array, nV = P.length / 3, keep = [];
        for (let v = 0; v + 2 < nV; v += 3) { if (naTlaku((P[v * 3] + P[v * 3 + 3] + P[v * 3 + 6]) / 3, (P[v * 3 + 2] + P[v * 3 + 5] + P[v * 3 + 8]) / 3)) nT++; else keep.push(v); }
        if (keep.length * 3 === nV) continue;
        if (!keep.length) { m.parent.remove(m); g.dispose(); continue; }
        for (const k of Object.keys(g.attributes)) { const A = g.attributes[k], n = A.itemSize, B = new Float32Array(keep.length * 3 * n); keep.forEach((v, q) => B.set(A.array.subarray(v * n, (v + 3) * n), q * 3 * n)); g.setAttribute(k, new THREE.Float32BufferAttribute(B, n)); }
        g.computeBoundingSphere();
      }
      rob.tlak = nT;   // (triangles of the later groups' roadside ground not shown: on the paving, in a long building, on the bridge's way)
    }
    scen.addTo(sceneryGroup, matV, true, true);
    crowdFinish(CR, root, out);
    out.stats = { tiles: nTiles, trees: nTrees, buildings: nBld, fill: nFill, brez: nBrez, stone: nStone, fans: nFans, cannons: nCan, rocks: out.rocks, rob, dan, pasovi: nPas, nasprotno: nNas, bloki: nLoc, semaforji: nSem, most: out.most ? { ...out.most, narisani: nSteb } : null, trg: TG.length, dolge: dolS, brv: brvS, dolgeHise: nDolF, mostHise: nMostF };   // (read by the tests)
    if (SC) Object.assign(out.stats, { stranske: SC.n, stebricki: nPost });
    return out;
  }

  World.ext.luanda = (scene, tex, opts) => buildLuanda(scene, tex, opts);
})();
