/* =========================================================================
   WORLD — Dalbeattie (theme 'dalbeattie'): a gravel forest road through Dalbeattie Forest in Galloway, south-west Scotland
   (docs/proge/dalbeattie.md). Its own builder (World.ext.dalbeattie) on World's shared corridor helpers (World.api: nrPrep's terrain from
   the track's dem and land cover) and the scenery data of js/data/dalbeattie.js (OpenStreetMap, Copernicus DEM, ESA WorldCover, Meta /
   WRI canopy).
   The 60 m rule: the detailed things only within ~60 m of the road, as far as the chase camera sees them: the grey-pink granite grit of
   the forest road with its wheel tracks and puddles, the ditches and the mossy banks, the tall dark Sitka spruce of the plantations
   standing close to the road, birch at the edges, the clear-fells with their stumps, brash and bracken and the young spruce planted again,
   the rounded granite boulders, the faces of the old granite quarries above the town, Plantain Loch and the smaller ponds (dark peaty
   water), the burn and its wooden bridge, a carved wooden totem by the burn, the side tracks into the forest. Farther out only the
   terrain from the heights and the far land of the Galloway hills. Only geographic and plain names (no people, events, firms or brands).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const {
    Chunks, GB, IChunks, NRC, TAU, atS, atSf, box, clamp, crH, crowdCtx, crowdFinish, crowdRun, cyl, ico, lerp, nrDem, nrDist,
    nrGround, nrLC, nrLCf, nrLump, nrNear, nrPrep, nrShade, nrTileGeo, nrTileOn, rng, sstep, valueNoise2, vary, inPoly, polyDist
  } = API;
  let T;   // (World's, for the build under way)
  API.sync.push(() => { ({ T } = API); });

  // ---- the trees and the low things (unit height 1, instanced): 0 a Sitka spruce (tall, narrow, dark blue-green, the branches drooping),
  //      1 the cheaper spruce farther from the road, 2 a birch (a white trunk, a light thin crown), 3 a low clump (bracken, gorse, brash:
  //      squat, coloured per instance), 4 a stump (cut flat, the pale wood on top) ----
  function dbTreeGeo(kind) {
    const g = new GB(), R = rng(3310 + kind), rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true;
    const sp = [0.13, 0.21, 0.18], spT = [0.22, 0.32, 0.27], sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
    if (kind === 0) {
      cyl(g, 0, -0.02, 0, 0.022, 0.3, 4, [0.3, 0.25, 0.2], null, 0.016);
      API.nrFir(g, 0, 0.08, 0, 0.2, 0.36, 6, sh(sp, 0.7), sh(spT, 1.0), 0.1, 0.05);
      API.nrFir(g, 0, 0.33, 0, 0.15, 0.34, 6, sh(sp, 0.82), sh(spT, 1.08), 0.6, 0.04);
      API.nrFir(g, 0, 0.58, 0, 0.09, 0.42, 5, sh(sp, 0.95), sh(spT, 1.18), 1.1, 0.03);
    } else if (kind === 1) {
      API.nrFir(g, 0, 0.1, 0, 0.19, 0.5, 5, sh(sp, 0.74), sh(spT, 1.02), 0.2, 0.04);
      API.nrFir(g, 0, 0.5, 0, 0.11, 0.5, 5, sh(sp, 0.9), sh(spT, 1.15), 0.9, 0.03);
    } else if (kind === 2) {
      cyl(g, 0, -0.02, 0, 0.026, 0.78, 5, [0.86, 0.84, 0.8], [0.7, 0.68, 0.64], 0.014);
      for (let k = 0; k < 3; k++) cyl(g, 0, 0.08 + k * 0.17, 0, 0.0265, 0.025, 5, [0.24, 0.22, 0.2], null, 0.0265);   // (the dark bands of the bark)
      ico(g, 0, 0.7, 0, 0.22, 1.25, [0.44, 0.52, 0.24], R, 0.3); nrLump(g, 0.09, 0.58, 0.05, 0.14, 1.0, [0.5, 0.56, 0.26], R, 0.28);
    } else if (kind === 3) {
      ico(g, 0, 0.3, 0, 0.5, 0.75, [0.86, 0.86, 0.82], R, 0.35);
    } else {
      cyl(g, 0, -0.1, 0, 0.5, 1.0, 7, [0.5, 0.42, 0.34], [0.82, 0.72, 0.56], 0.46);
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  function dbGroundTex() {   // the ground under the vertex colours (256 px = 14 m, tileable): moss and grass with fallen needles and grit
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(3313), img = x.createImageData(S, S), d = img.data;
    const n1 = valueNoise2(3314, 36), n2 = valueNoise2(3315, 7), wr = (f, i, j) => { const u = i / S, v = j / S; return f(i, j) * (1 - u) * (1 - v) + f(i - S, j) * u * (1 - v) + f(i, j - S) * (1 - u) * v + f(i - S, j - S) * u * v; };
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = (j * S + i) * 4, k = 0.8 + wr(n1, i, j) * 0.14 + wr(n2, i, j) * 0.12 + (r() - 0.5) * 0.1;
      d[o] = Math.min(255, 196 * k); d[o + 1] = Math.min(255, 204 * k); d[o + 2] = Math.min(255, 178 * k); d[o + 3] = 255; }
    x.putImageData(img, 0, 0);
    for (let k = 0; k < 1100; k++) { const px = r() * S, py = r() * S, a = r() * TAU, l = 1.5 + r() * 3, g = 150 + r() * 60; x.strokeStyle = `rgba(${g + 25},${g + 5},${g - 35},0.32)`; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }   // (needles, dry stalks)
    for (let k = 0; k < 260; k++) { const px = r() * S, py = r() * S, g = 170 + r() * 50; x.fillStyle = `rgba(${g},${g - 8},${g - 14},0.35)`; x.fillRect(px, py, 1 + r() * 2, 1 + r() * 1.5); }   // (the granite grit)
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }
  const flatPts = (f) => { const p = []; for (let k = 0; k + 1 < f.length; k += 2) p.push([f[k], f[k + 1]]); return p; };
  const segDist = (pl, x, z) => { let d = 1e9; for (let k = 0; k + 1 < pl.length; k++) { const ax = pl[k][0], az = pl[k][1], vx = pl[k + 1][0] - ax, vz = pl[k + 1][1] - az, l2 = vx * vx + vz * vz || 1, t = clamp(((x - ax) * vx + (z - az) * vz) / l2, 0, 1); d = Math.min(d, Math.hypot(x - ax - vx * t, z - az - vz * t)); } return d; };   // (an open polyline)
  const bboxOf = (p, m) => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } return { x0: x0 - m, x1: x1 + m, z0: z0 - m, z1: z1 + m }; };
  const inB = (b, x, z) => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1;

  function buildDalbeattie(scene, tex, opts) {
    const R = rng(3310), N = T.N, ds = T.ds, sStart = T.startS, sFin = T.finishS, iE = N - 1, def = T.def, L = T.len, LD = DB_DATA;
    if (!def.dem) { def.dem = LD.dem; def.lc = LD.lc; }   // (nrPrep reads the corridor's terrain and land cover from the track)
    const root = new THREE.Group(); scene.add(root);
    const out = { root, dyn: {}, groundH: nrGround, camFloor: nrGround, props: [], farClip: true, ownTex: [], marks: {} };
    const ownTex = (t) => { out.ownTex.push(t); return t; };
    const dS = (s) => s - sStart, sAt = (d) => clamp(sStart + d, 0, L - 0.01), dFin = sFin - sStart;   // (an open road: no wrapping)
    nrPrep();
    const P = API.NR, G = P.G;
    out.bounds = { minX: P.x0, maxX: P.x1, minZ: P.z0, maxZ: P.z1 };
    const matV = new THREE.MeshLambertMaterial({ vertexColors: true }); out.matV = matV;
    const addM = (g, mat, cast) => { if (g.empty) return null; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.castShadow = !!cast; m.matrixAutoUpdate = false; root.add(m); return m; };
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    /* the inside of a tight bend: a strip wider than the bend's radius would fold back over the road, so there everything drawn beside the road ends on
       the line half way to the bend's other arm: lim = how far out from the road's middle that line is (99 = no other arm within reach), limJ = the
       other arm's sample there; both arms meet on it at their mean height (armY, tilt). Only what is drawn: the driving is Core's */
    const REACH = 3.6, barAt = (i, side) => (side > 0 ? T.br[i] : T.bl[i]);
    const lim = [new Float32Array(N).fill(99), new Float32Array(N).fill(99)], limJ = [new Int32Array(N).fill(-1), new Int32Array(N).fill(-1)];
    {
      const HW = Math.round(300 / ds), near = (i, o) => { const x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o; let m = 1e18, mj = i; for (let j = Math.max(0, i - HW); j <= Math.min(iE, i + HW); j++) { const q = (T.px[j] - x) ** 2 + (T.pz[j] - z) ** 2; if (q < m) { m = q; mj = j; } } return [Math.sqrt(m), mj]; };
      for (let i = 0; i < N; i++) for (const side of [-1, 1]) {
        const si = side > 0 ? 1 : 0, far = barAt(i, side) + REACH, own = (o) => near(i, side * o)[0] > o - 0.12; if (own(far)) continue;
        let a = 0.5, b = far; for (let k = 0; k < 9; k++) { const m = (a + b) / 2; if (own(m)) a = m; else b = m; }
        lim[si][i] = a; limJ[si][i] = near(i, side * b)[1];
      }
    }
    const limAt = (i, side) => lim[side > 0 ? 1 : 0][i], armY = (i, side) => { const j = limJ[side > 0 ? 1 : 0][i]; return j < 0 ? 0 : (T.hy[j] - T.hy[i]) / 2; };
    const tilt = (i, o) => { const side = o < 0 ? -1 : 1, l = limAt(i, side); return l >= 99 ? 0 : armY(i, side) * sstep(l - 1.5, l, Math.abs(o)); };
    const cutO = (i, o) => clamp(o, -limAt(i, -1), limAt(i, 1)), Pr = (i, o, y) => { const c = cutO(i, o); return Pt(i, c, y + tilt(i, c)); };   // (a point of the road's own strip)
    const cutRow = (i, side, v) => {   // a verge's profile [[offset, height, ...]] cut on that line; where the arms part it goes over into the uncut one
      const l = limAt(i, side); if (l >= 99) return v;
      const far = barAt(i, side) + REACH, m = armY(i, side) - 0.03, q = side * l, g = nrGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) - T.hy[i] + 0.05;
      const h = lerp(l > T.wAt(i) + 1 ? Math.max(m, g) : m, v[v.length - 1][1], sstep(far - 2.4, far, l));
      return v.map(([o, y, ...c]) => (o < l ? [o, y + tilt(i, side * o), ...c] : [l, h, ...c]));
    };
    // what keeps the trees and the rocks off (the totem, the crowds, the start, the side tracks), hashed circles
    const eh = new Map(), EHC = 32;
    const exclPush = (x, z, r) => { const e = { x, z, r }; for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let Lc = eh.get(k); if (!Lc) eh.set(k, Lc = []); Lc.push(e); } };
    const excluded = (x, z) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; for (const e of Lc) if ((x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; return false; };

    /* ---- the water: Plantain Loch and the ponds (their level a little under the lowest of the heights round the shore, the ground sunk
       under it, a gentle shelf at the edge), the burn in a shallow channel; never under the road ---- */
    const lakes = LD.lakes.map(([n, f]) => { const p = flatPts(f), hs = p.map(([x, z]) => nrDem(x, z)).sort((a, b) => a - b);
      return { n, p, b: bboxOf(p, 10), y: hs[Math.floor(hs.length * 0.2)] - 0.35 }; });
    const burns = LD.streams.map(f => { const p = flatPts(f); return { p, b: bboxOf(p, 4) }; });
    const quarries = LD.quarries.map(([n, f]) => { const p = flatPts(f); return { n, p, b: bboxOf(p, 2) }; });
    const lakeAt = (x, z) => { for (const lk of lakes) if (inB(lk.b, x, z) && inPoly(lk.p, x, z)) return lk; return null; };
    P.pad = (x, z, h) => {
      let hh = h, near = -1;
      for (const lk of lakes) { if (!inB(lk.b, x, z)) continue;
        const d = polyDist(lk.p, x, z), inn = inPoly(lk.p, x, z);
        if (inn) hh = Math.min(hh, lk.y - 0.45 - 2.4 * sstep(0, 14, d));
        else if (d < 8) hh = Math.min(hh, lk.y + 0.12 + 0.3 * d);
      }
      for (const bu of burns) { if (!inB(bu.b, x, z)) continue; const d = segDist(bu.p, x, z); if (d < 3) hh = Math.min(hh, h - 0.9 * sstep(3, 0.6, d)); }
      if (hh === h) return h;
      near = nrDist(x, z);
      return lerp(h, hh, sstep(T.w + 3, T.w + 9, near));
    };
    // the ground's colours (a wet autumn in a Galloway plantation): under the spruce the dark floor of needles and moss, on the clear-fells the
    // rusty bracken and the grey brash, on the farmland the green pasture, the rough grass and heather of the open ground, the grey-pink
    // granite where it is steep and in the quarries, the grit and the wet moss along the road
    P.colFn = (x, z, ny, dd, cov, o) => {
      const m = P.n3(x, z), q = P.n4(x, z), fo = nrLCf(x, z, 1), cf = nrLCf(x, z, 2), fa = nrLCf(x, z, 3);
      let r = 0.6 + (m - 0.5) * 0.12, g = 0.62 + (m - 0.5) * 0.1 + (q - 0.5) * 0.06, b = 0.36 + (q - 0.5) * 0.06;   // (rough grass)
      const he = sstep(0.58, 0.82, P.n2(x, z)) * 0.55 * (1 - fa); r = lerp(r, 0.52, he); g = lerp(g, 0.42, he); b = lerp(b, 0.38, he);   // (heather)
      r = lerp(r, 0.52 + m * 0.06, fa * 0.8); g = lerp(g, 0.68 + m * 0.05, fa * 0.8); b = lerp(b, 0.3, fa * 0.8);   // (pasture)
      const br = cf * (0.6 + 0.4 * sstep(0.35, 0.7, P.n7(x, z)));
      r = lerp(r, 0.7 + q * 0.06, br); g = lerp(g, 0.5 + q * 0.04, br); b = lerp(b, 0.3, br);   // (bracken and brash on the clear-fells)
      const cv = clamp(cov, 0, 1), fl = Math.max(fo, cv) * 0.9;
      r = lerp(r, 0.4 + m * 0.05, fl); g = lerp(g, 0.38 + m * 0.06, fl); b = lerp(b, 0.24, fl);   // (the needles and moss under the crowns)
      let rk = sstep(0.86, 0.62, ny) * 0.95;
      for (const qu of quarries) if (inB(qu.b, x, z) && inPoly(qu.p, x, z)) rk = Math.max(rk, 0.75);
      r = lerp(r, 0.7 + q * 0.06, rk); g = lerp(g, 0.65 + q * 0.05, rk); b = lerp(b, 0.62 + q * 0.04, rk);
      if (dd < 3.5) { const t = sstep(3.5, 0.4, dd); r = lerp(r, 0.64, t); g = lerp(g, 0.6, t); b = lerp(b, 0.55, t); }   // (the grit thrown off the road)
      o[0] = r; o[1] = g; o[2] = b; return o; };
    const gMat = new THREE.MeshLambertMaterial({ map: ownTex(dbGroundTex()), vertexColors: true });
    const tiles = [];
    for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) { const on = nrTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; tiles.push(ti, tj, on); }

    /* ---- the road: the gravel of the forest road (the grey-pink granite grit, two darker wheel tracks along the driving line, the loose
       grit on the crown, at the edges and thrown out on the outside of the bends, dark puddles in the hollows), a shoulder of loose grit,
       then the verge: a ditch on each side and the mossy bank up onto the ground (60-point chunks) ---- */
    const sMat = new THREE.MeshPhongMaterial({ map: tex.makadam, bumpMap: tex.makadamBump, bumpScale: 0.05, shininess: 6, specular: 0x15130f, vertexColors: true });
    const lMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const sw = 0.6, grit = [1.0, 0.95, 0.92], wht = [0.95, 0.95, 0.92];
    const colsG = (i) => { const w = T.wAt(i), rl = clamp(T.rl[i], -w + 1.9, w - 1.9); return [-w, -w + 0.45, rl - 1.6, rl - 1.15, rl - 0.65, rl - 0.2, rl + 0.2, rl + 0.65, rl + 1.15, rl + 1.6, w - 0.45, w]; };
    const shadeG = (i, o) => { const w = T.wAt(i), a = Math.abs(o - T.rl[i]), trk = sstep(0.42, 0.68, a) * sstep(1.4, 1.12, a), ao = Math.abs(o);
      let k = 1.0 - 0.18 * trk + 0.05 * sstep(0.45, 0.18, a);
      const outer = Math.sign(o) === -Math.sign(T.k[i]) ? sstep(1 / 400, 1 / 40, Math.abs(T.k[i])) : 0;
      k += (0.06 + 0.08 * outer) * sstep(w - 1.2 - 1.2 * outer, w - 0.3, ao) * (1 - trk);
      const x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;
      k *= 0.93 + 0.12 * P.n2(x * 0.7 + 50, z * 0.7);
      const pu = sstep(0.7, 0.86, P.n7(x * 1.6, z * 1.6)) * (0.4 + 0.6 * trk) * sstep(w - 0.2, w - 1.4, ao);   // (a puddle in a hollow of the tracks)
      return [grit[0] * k * (1 - 0.42 * pu), grit[1] * k * (1 - 0.4 * pu), grit[2] * k * (1 - 0.34 * pu)]; };
    const vProf = (i, side) => {   // [offset from the centre, height over the road]: the shoulder, the ditch, the bank up onto the ground
      const w = T.wAt(i), bar = side > 0 ? T.br[i] : T.bl[i], y = T.hy[i], gAt = (o) => { const q = side * o; return nrGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) - y; };
      const lift = (o, h) => [o, Math.max(h, gAt(o) + 0.05)], dO = Math.max(w + sw + 0.9, bar - 0.5), dY = Math.max(-0.55, Math.min(-0.32, gAt(dO) - 0.3)) * lerp(0.4, 1, sstep(dO, dO + 1.8, limAt(i, side)));   // (the ditch runs out where the other arm leaves no room)
      return cutRow(i, side, [[w + sw, -0.03], [dO - 0.55, -0.12], [dO, dY], [dO + 0.6, Math.max(-0.14, dY + 0.3)], lift(bar + 1.6, -0.08), lift(bar + REACH, -0.3)]);
    };
    const vp = [-1, 1].map(side => { const a = []; for (let i = 0; i < N; i++) a.push(vProf(i, side)); return a; });
    {
      const tileG = 7, gc = [0.98, 0.92, 0.86], moss = [0.42, 0.48, 0.28], ditch = [0.3, 0.31, 0.22], bank = [0.48, 0.5, 0.3];
      const vc = [-1, 1].map((side, si) => { const a = []; for (let i = 0; i < N; i++) {
        const wr = sstep(0.4, 0.85, P.n7(T.px[i] * 0.5, T.pz[i] * 0.5));
        a.push(vp[si][i].map(([o], k) => { if (k === 0) return [0.62, 0.6, 0.54]; if (k === 1) return [lerp(moss[0], 0.56, wr), lerp(moss[1], 0.5, wr), lerp(moss[2], 0.34, wr)]; if (k === 2) return o < limAt(i, side) - 0.01 ? ditch : bank; if (k === 3) return bank;
          const x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o, c = API.nrGCol(x, z); return k === 4 ? [lerp(bank[0], c[0], 0.5), lerp(bank[1], c[1], 0.5), lerp(bank[2], c[2], 0.5)] : c; })); } return a; });
      out._vc = vc;
      const wuv = (p) => [p[0] / 14, -p[2] / 14];
      for (let c0 = 0; c0 < N - 1; c0 += 60) {
        const gg = new GB(true), gs = new GB(true), gv = new GB(true);
        for (let i = c0; i < Math.min(c0 + 60, N - 1); i++) {
          const j = i + 1, v0 = i * ds / tileG, v1 = j * ds / tileG, oi = colsG(i), oj = colsG(j), wi = T.wAt(i), wj = T.wAt(j);
          for (let c = 0; c < oi.length - 1; c++) { const a0 = cutO(i, oi[c]), a1 = cutO(i, oi[c + 1]), b0 = cutO(j, oj[c]), b1 = cutO(j, oj[c + 1]);
            gg.quadUp(Pr(i, a0, 0.02), Pr(i, a1, 0.02), Pr(j, b1, 0.02), Pr(j, b0, 0.02), [shadeG(i, a0), shadeG(i, a1), shadeG(j, b1), shadeG(j, b0)], [[(a0 + wi) / tileG, v0], [(a1 + wi) / tileG, v0], [(b1 + wj) / tileG, v1], [(b0 + wj) / tileG, v1]]); }
          const s0 = i * ds / 6, s1 = j * ds / 6;
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, ci = vc[si][i], cj = vc[si][j], qi = vp[si][i], qj = vp[si][j];
            gs.quadUp(Pr(i, side * wi, 0.012), Pr(i, side * (wi + sw), -0.03), Pr(j, side * (wj + sw), -0.03), Pr(j, side * wj, 0.012), [gc, gc, gc, gc], [[0, s0], [sw / 4, s0], [sw / 4, s1], [0, s1]]);
            for (let k = 0; k + 1 < qi.length; k++) { const a = Pt(i, side * qi[k][0], qi[k][1]), b = Pt(i, side * qi[k + 1][0], qi[k + 1][1]), c = Pt(j, side * qj[k + 1][0], qj[k + 1][1]), d = Pt(j, side * qj[k][0], qj[k][1]);
              gv.quadUp(a, b, c, d, [ci[k], ci[k + 1], cj[k + 1], cj[k]], [wuv(a), wuv(b), wuv(c), wuv(d)]); }
          }
        }
        addM(gg, sMat); addM(gs, sMat); addM(gv, gMat);
      }
      delete out._vc;
      const gw = new GB();   // white lines across the road at the start, the finish and each checkpoint
      for (const [s0, hw] of [[sStart, 0.4], [sFin, 0.4]].concat(T.cpS.map(s => [s, 0.22]))) { const w = T.wAt(T.idx(s0)), a = atSf(s0 - hw, -w + 0.1), b = atSf(s0 - hw, w - 0.1), c = atSf(s0 + hw, w - 0.1), d = atSf(s0 + hw, -w + 0.1), y = (p) => T.hy[p[3]] + 0.042;
        gw.quadUp([a[0], y(a), a[1]], [b[0], y(b), b[1]], [c[0], y(c), c[1]], [d[0], y(d), d[1]], [wht, wht, wht, wht]); }
      addM(gw, lMat);
    }

    const scen = new Chunks(110);
    const CR = crowdCtx({ gH: nrGround, near: (x, z) => nrNear(x, z).dd, maxSlope: 0.7 });
    let nStone = 0;
    const wood = [0.52, 0.4, 0.28], woodD = [0.38, 0.29, 0.21], woodL = [0.66, 0.54, 0.4];

    /* ---- along the road: low wooden marker posts with a white band at the top every 50 m (alternating sides), stacks of logs across the
       road at both its ends (Core's invisible end walls made visible) ---- */
    for (let d = 120, n = 0; d < L - sStart - 4; d += 50, n++) {
      const side = n % 2 ? 1 : -1, i = T.idx(sAt(d)), o = side * ((side > 0 ? T.br[i] : T.bl[i]) - 0.2), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, y = nrGround(x, z), g = scen.get(x, z);
      if (limAt(i, side) < barAt(i, side) + 0.3) continue;   // (no room before the bend's other arm)
      box(g, x, y - 0.2, z, 0.14, 1.15, 0.14, T.hd[i], wood); box(g, x, y + 0.82, z, 0.15, 0.16, 0.15, T.hd[i], [0.93, 0.93, 0.9]);
    }
    for (const [i, dir] of [[0, -1], [iE, 1]]) {
      const eX = T.px[i] + T.tx[i] * 1.6 * dir, eZ = T.pz[i] + T.tz[i] * 1.6 * dir, span = T.bl[i] + T.br[i] + 1, g = scen.get(eX, eZ), y = T.hy[i];
      for (let k = 0; k < 3; k++) for (let m = 0; m < 3 - k; m++) {   // (a pyramid of logs lying across the road)
        const yy = y + 0.25 + k * 0.42, off = (m - (2 - k) / 2) * 0.46;
        cyl(g, eX + T.tx[i] * off, yy, eZ + T.tz[i] * off, 0.22, 0.01, 6, woodD, woodL, 0.22);
        box(g, eX + T.tx[i] * off + T.nx[i] * (T.br[i] - T.bl[i]) / 2, yy - 0.2, eZ + T.tz[i] * off + T.nz[i] * (T.br[i] - T.bl[i]) / 2, 0.4, 0.4, span, T.hd[i], wood, woodL);
      }
    }

    /* ---- the burn: its water down the shallow channel (peaty brown), the wooden bridge where the road crosses it (posts and a rail on
       each side, the planks' edge under the road) ---- */
    const pWater = waterMatOf(tex, { len: 0.7, amp: 0.6, land: 0.85, shal: 0.25, lap: 0, refl: 0.4, color: 0x8a7a5c });
    out.dyn.water = tex.water;   // (the waves' clock: World.update sets its drift, so the burn's and the loch's picture does not depend on the frames drawn before)
    {
      const gb = new GB(true);
      const WW = [1, 1, 1];
      for (const bu of burns) {
        const pts = []; for (let k = 0; k + 1 < bu.p.length; k++) { const [ax, az] = bu.p[k], [bx, bz] = bu.p[k + 1], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(l / 2.5)); for (let m = 0; m < n; m++) pts.push([lerp(ax, bx, m / n), lerp(az, bz, m / n)]); }
        pts.push(bu.p[bu.p.length - 1]);
        let prev = null;
        for (let k = 0; k < pts.length; k++) {
          const [x, z] = pts[k], k0 = Math.max(0, k - 1), k1 = Math.min(pts.length - 1, k + 1), tx = pts[k1][0] - pts[k0][0], tz = pts[k1][1] - pts[k0][1], tl = Math.hypot(tx, tz) || 1, nx = -tz / tl, nz = tx / tl;
          if (nrDist(x, z) < T.w + 5 || lakeAt(x, z)) { prev = null; continue; }
          const y = nrGround(x, z) + 0.42, hw = 0.75 + 0.25 * crH(k, 7, 11), row = [[x - nx * hw, y, z - nz * hw], [x + nx * hw, y, z + nz * hw]];
          if (prev) gb.quadUp(prev[0], prev[1], row[1], row[0], [WW, WW, WW, WW], [[prev[0][0] / 6, -prev[0][2] / 6], [prev[1][0] / 6, -prev[1][2] / 6], [row[1][0] / 6, -row[1][2] / 6], [row[0][0] / 6, -row[0][2] / 6]]);
          prev = row;
        }
      }
      const bm = addM(gb, pWater); if (bm) bm.castShadow = false;
      for (const [s0, s1] of LD.bridges) {
        for (const side of [-1, 1]) {   // (the railings on the line the car is stopped at: def.narrow)
          for (let s = s0 - 3; s <= s1 + 3.01; s += 2) {
            const i = T.idx(s), o = side * (barAt(i, side) + 0.1), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, y = T.hy[i], g = scen.get(x, z);
            box(g, x, y - 0.9, z, 0.2, 2.0, 0.2, T.hd[i], woodD, wood);
          }
          for (let s = s0 - 3; s < s1 + 3; s += 2) {
            const i = T.idx(s + 1), o = side * (barAt(i, side) + 0.1), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, y = T.hy[i], g = scen.get(x, z);
            box(g, x, y + 0.95, z, 2.05, 0.14, 0.16, T.hd[i], wood, woodL); box(g, x, y + 0.45, z, 2.05, 0.12, 0.1, T.hd[i], woodD);
            box(g, x, y - 0.55, z, 2.05, 0.5, 0.3, T.hd[i], woodD);   // (the deck's edge beam)
          }
        }
        const im = T.idx((s0 + s1) / 2); exclPush(T.px[im], T.pz[im], 12);
      }
    }

    /* ---- Plantain Loch and the ponds: dark peaty water, flat at its level, the foam lapping at the shore ---- */
    const lWater = waterMatOf(tex, { len: 1, amp: 0.8, land: 0.8, shal: 0.35, lap: 0.5, refl: 0.5, color: 0x9a927c });
    {
      const bands = [];
      for (const lk of lakes) {
        const p = lk.p.slice(); if (p.length > 2 && p[0][0] === p[p.length - 1][0] && p[0][1] === p[p.length - 1][1]) p.pop();
        if (p.length < 3) continue;
        const tri = THREE.ShapeUtils.triangulateShape(p.map(([x, z]) => new THREE.Vector2(x, z)), []), pos = [], nrm = [], uv = [], idx = [];
        for (const [x, z] of p) { pos.push(x, lk.y, z); nrm.push(0, 1, 0); uv.push(x / 8, -z / 8); }
        for (const [a, b, c] of tri) { const up = (p[b][1] - p[a][1]) * (p[c][0] - p[a][0]) - (p[b][0] - p[a][0]) * (p[c][1] - p[a][1]); if (up > 0) idx.push(a, b, c); else idx.push(a, c, b); }
        const geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); geo.setIndex(idx); geo.computeBoundingSphere();
        const m = new THREE.Mesh(geo, lWater); m.receiveShadow = true; m.matrixAutoUpdate = false; root.add(m);
        const bb = lk.b, sd = (x, z) => (inPoly(lk.p, x, z) ? 1 : -1) * polyDist(lk.p, x, z);
        bands.push(API.shoreBand(bb.x0, bb.z0, bb.x1, bb.z1, lk.y + 0.01, sd, 8, { F: 4 }));
        if (lk.n) { let cx = 0, cz = 0; for (const [x, z] of p) { cx += x; cz += z; } out.marks[lk.n] = [cx / p.length, cz / p.length]; }
      }
      const band = API.mergeBands(bands); if (band) API.addShore(root, band, lWater, { len: 1, amp: 0.8, land: 0.8, shal: 0.35, lap: 0.5, refl: 0.5 });
    }

    /* ---- the carved wooden totem by the burn: a tall weathered post of stacked carved drums, two short arms, on a low stone base ---- */
    {
      const [TX, TZ] = LD.totem, y = nrGround(TX, TZ), g = scen.get(TX, TZ), Rt = rng(3320);
      cyl(g, TX, y - 0.3, TZ, 0.9, 0.55, 8, [0.6, 0.58, 0.56], [0.68, 0.66, 0.62], 0.95);
      let yy = y + 0.2;
      for (let k = 0; k < 7; k++) { const h = 0.6 + Rt() * 0.35, r = 0.32 + Rt() * 0.12, c = vary(k % 2 ? wood : woodD, Rt, 0.06);
        cyl(g, TX, yy, TZ, r, h, 8, c, vary(woodL, Rt, 0.05), r * (0.8 + Rt() * 0.3)); yy += h; }
      box(g, TX, yy - 2.2, TZ, 2.2, 0.28, 0.32, Rt() * TAU, woodD, wood);   // (the arms)
      ico(g, TX, yy + 0.2, TZ, 0.38, 1.1, wood, Rt, 0.12);   // (the head)
      exclPush(TX, TZ, 6); CR.avoid(TX, TZ, 3); nStone++;
      out.marks['Lesen totem'] = [TX, TZ]; out.totem = [TX, TZ];
    }

    /* ---- the side tracks into the forest (their first 60 m): narrow ribbons of the same grit, the forestry tracks wider than the paths ---- */
    {
      const gp = new GB(true);
      for (const [kind, f] of LD.paths) {
        const p = flatPts(f), hw = kind === 'path' ? 0.7 : 1.4, pts = [];
        for (let k = 0; k + 1 < p.length; k++) { const [ax, az] = p[k], [bx, bz] = p[k + 1], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(l / 2)); for (let m = 0; m < n; m++) pts.push([lerp(ax, bx, m / n), lerp(az, bz, m / n)]); }
        pts.push(p[p.length - 1]);
        let prev = null, acc = 0;
        for (let k = 0; k < pts.length; k++) {
          const [x, z] = pts[k], k0 = Math.max(0, k - 1), k1 = Math.min(pts.length - 1, k + 1), tx = pts[k1][0] - pts[k0][0], tz = pts[k1][1] - pts[k0][1], tl = Math.hypot(tx, tz) || 1, nx = -tz / tl, nz = tx / tl;
          const rd = nrDist(x, z); if (rd < T.w + 1.5 || lakeAt(x, z)) { prev = null; continue; }
          exclPush(x, z, hw + 1.6);
          if (k) acc += Math.hypot(x - pts[k - 1][0], z - pts[k - 1][1]);
          const a = [x - nx * hw, nrGround(x - nx * hw, z - nz * hw) + 0.05, z - nz * hw], b = [x + nx * hw, nrGround(x + nx * hw, z + nz * hw) + 0.05, z + nz * hw], k2 = 0.82 + 0.1 * crH(k, kind.length, 17), c = [k2, k2 * 0.97, k2 * 0.93];
          if (prev) gp.quadUp(prev.a, prev.b, b, a, [prev.c, prev.c, c, c], [[0, prev.v], [hw / 3.5, prev.v], [hw / 3.5, acc / 7], [0, acc / 7]]);
          prev = { a, b, c, v: acc / 7 };
        }
      }
      addM(gp, sMat);
    }

    /* ---- the granite: the faces of the old quarries (blocks stacked along the cliff edge, the drill-scarred grey-pink rock), loose blocks on
       the quarry floors, rounded boulders where the ground is steep and here and there in the forest (moss-grey) ---- */
    {
      const GR = [[0.72, 0.66, 0.64], [0.66, 0.62, 0.6], [0.76, 0.7, 0.66], [0.58, 0.56, 0.52]], Rr = rng(3330); let nR = 0;
      for (const f of LD.cliffs) {
        const p = flatPts(f);
        for (let k = 0; k + 1 < p.length; k++) { const [ax, az] = p[k], [bx, bz] = p[k + 1], l = Math.hypot(bx - ax, bz - az);
          for (let t = 0; t < l; t += 3.2) { const x = lerp(ax, bx, t / l) + (Rr() - 0.5) * 1.5, z = lerp(az, bz, t / l) + (Rr() - 0.5) * 1.5;
            if (nrDist(x, z) < T.w + 2.5) continue;
            const y = nrDem(x, z), r0 = 2.2 + Rr() * 1.8, c = GR[Math.floor(Rr() * GR.length)], g = scen.get(x, z);
            const rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = false; ico(g, x, y - r0 * 0.9, z, r0, 1.7, vary(c, Rr, 0.05), Rr, 0.2); API.ROCK_SMOOTH = rs;
            exclPush(x, z, r0 + 1); nR++; } }
      }
      for (const qu of quarries) { const bb = qu.b;
        for (let z = bb.z0; z < bb.z1; z += 7) for (let x = bb.x0; x < bb.x1; x += 7) {
          const xx = x + (crH(x, z, 61) - 0.5) * 6, zz = z + (crH(x, z, 62) - 0.5) * 6;
          if (!inPoly(qu.p, xx, zz) || nrDist(xx, zz) < T.w + 3.5 || crH(xx, zz, 63) > 0.35 || excluded(xx, zz)) continue;
          const r0 = 0.5 + crH(xx, zz, 64) * 1.3, g = scen.get(xx, zz), rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = false;
          ico(g, xx, nrGround(xx, zz) + r0 * 0.25, zz, r0, 0.75, vary(GR[Math.floor(crH(xx, zz, 65) * 4)], Rr, 0.05), Rr, 0.22); API.ROCK_SMOOTH = rs;
          exclPush(xx, zz, r0 + 0.6); nR++; } }
      const Lt = NRC * 32;
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt; zz += 15) for (let xx = xa; xx < xa + Lt; xx += 15) {
          const x = xx + (crH(xx, zz, 51) - 0.5) * 11, z = zz + (crH(xx, zz, 52) - 0.5) * 11, rd = nrDist(x, z);
          if (rd < T.w + 4 || rd > 60 || excluded(x, z) || lakeAt(x, z)) continue;
          const e = 3, sl = Math.hypot(nrDem(x + e, z) - nrDem(x - e, z), nrDem(x, z + e) - nrDem(x, z - e)) / (2 * e);
          const p = sl > 0.45 ? 0.6 : sl > 0.25 ? 0.25 : 0.06;
          if (crH(x, z, 53) > p) continue;
          const g = scen.get(x, z), big = sl > 0.35 && rd > 14, r0 = (big ? 1.6 : 0.6) + crH(x, z, 54) * (big ? 2.0 : 1.0), y = nrGround(x, z), fo = nrLCf(x, z, 1);
          const c = GR[Math.floor(crH(x, z, 55) * GR.length)], cm = [lerp(c[0], 0.46, fo * 0.5), lerp(c[1], 0.52, fo * 0.5), lerp(c[2], 0.38, fo * 0.5)];   // (moss on the boulders in the forest)
          nrLump(g, x, y - r0 * 0.35, z, r0, big ? 0.8 : 0.65, vary(cm, R, 0.05), R, 0.24);
          exclPush(x, z, r0 + 0.8); nR++;
        }
      }
      out.rocks = nR;
    }

    /* ---- the start and the finish: a plain banner over the road on two timber masts (no words), a few flags at the start ---- */
    for (const s0 of [sStart, sFin]) {
      const [x, z, h, i] = atS(s0, 0), gy = T.hy[i], g = scen.get(x, z), span = T.wAt(i) + sw + 1.4, nx = T.nx[i], nz = T.nz[i];
      for (const sd of [-1, 1]) box(g, x + nx * span * sd, gy - 0.3, z + nz * span * sd, 0.36, 6.6, 0.36, h, wood, woodL);
      box(g, x, gy + 5.2, z, 0.25, 1.1, span * 2 - 0.4, h, [0.95, 0.94, 0.9], [0.92, 0.5, 0.12]);
      box(g, x, gy + 5.0, z, 0.27, 0.18, span * 2 - 0.3, h, [0.92, 0.5, 0.12]);
      exclPush(x, z, span + 4);
    }
    {
      const FL = [[0.95, 0.95, 0.93], [0.2, 0.36, 0.7], [0.92, 0.5, 0.12], [0.95, 0.78, 0.15]];
      for (let d = -40; d < 50; d += 22) for (const side of [-1, 1]) {
        const ii = T.idx(sAt(d)), o = side * ((side > 0 ? T.br[ii] : T.bl[ii]) + 0.8), px = T.px[ii] + T.nx[ii] * o, pz = T.pz[ii] + T.nz[ii] * o, py = nrGround(px, pz), gg = scen.get(px, pz);
        CR.avoid(px, pz, 0.45); exclPush(px, pz, 2.5);
        cyl(gg, px, py, pz, 0.06, 5.5, 5, [0.86, 0.86, 0.88]); API.flags.add(px, py + 5.1, pz, T.hd[ii], [FL[Math.floor(crH(d, side, 5) * FL.length)]], 1.2, 0.8);
      }
    }
    let nFans = 0;
    {   // few spectators (fewFans): at the start and at the finish, a handful by the totem
      const runs = [[-60, 70, 1, 0.35], [dFin - 70, dFin + 20, 1, 0.3]];
      for (const q of T.names) if (q.n === 'Lesen totem') runs.push([q.d - 25, q.d + 20, 1, 0.2]);
      for (const [a, b, rows, dens] of runs) for (const side of [-1, 1]) for (let s0 = a; s0 < b; s0 += 30) {
        const s1 = Math.min(b, s0 + 30); nFans += crowdRun(CR, sAt(s0), sAt(s0) + (s1 - s0), side, { rows, dens, first: 1.4, excluded });
      }
    }

    /* ---- the trees, within 60 m of the road only: the Sitka spruce of the plantations close along the road, birch at the edges and in
       the wet hollows, on the clear-fells the young spruce, the stumps and the bracken and brash, on the open ground gorse and bracken; the
       ground under the crowns turns darker (G.cov) ---- */
    const tMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const WIND = { value: 0 }; out.dyn.wind = WIND;
    tMat.onBeforeCompile = (sh) => {
      sh.uniforms.uWind = WIND;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' +
        '#ifdef USE_INSTANCING\nfloat wPh = instanceMatrix[3].x * 0.05 + instanceMatrix[3].z * 0.08;\n#else\nfloat wPh = 0.0;\n#endif\n' +
        'float wK = position.y * position.y * 0.012;\ntransformed.x += wK * sin( uWind * 0.9 + wPh );\ntransformed.z += wK * 0.7 * sin( uWind * 0.71 + wPh * 1.5 );');
    };
    tMat.customProgramCacheKey = () => 'dbTreeWind';
    const TK = [0, 1, 2, 3, 4].map(k => new IChunks(dbTreeGeo(k), k >= 3 ? matV : tMat, 320));
    let nTrees = 0;
    const NEAR = 60, MID = 26;
    const plant = (sp, x, z, hgt, wid, c) => {
      const y = nrGround(x, z) - 0.12, rot = crH(x, z, 21) * TAU;
      if (sp === 3) TK[3].add(x, y - 0.2 * hgt, z, rot, wid, hgt, c);
      else TK[sp].add(x, y, z, rot, wid, hgt, c);
      if (sp <= 2) nrShade(x, z, wid * (sp === 2 ? 0.4 : 0.36), 1); nTrees++; };
    const inQuarry = (x, z) => { for (const qu of quarries) if (inB(qu.b, x, z) && inPoly(qu.p, x, z)) return true; return false; };
    const nearBurn = (x, z) => { for (const bu of burns) if (inB(bu.b, x, z) && segDist(bu.p, x, z) < 2.6) return true; return false; };
    {
      const Lt = NRC * 32, maxT = Math.round(26000 * (opts.density || 1)), STEP = 5;
      for (let tj = 0; tj < G.ntz && nTrees < maxT; tj++) for (let ti = 0; ti < G.ntx && nTrees < maxT; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt; zz += STEP) for (let xx = xa; xx < xa + Lt; xx += STEP) {
          const x = xx + (crH(xx, zz, 22) - 0.5) * 4.4, z = zz + (crH(xx, zz, 23) - 0.5) * 4.4, rd = nrDist(x, z);
          if (rd > NEAR) continue;
          const h1 = crH(x, z, 24), nn = nrNear(x, z), ni = nn.i, ndd = nn.dd;
          if (ni >= 0 && ndd < 1.2) continue;
          // (the land cover's 10 m cells read the road's cut and its verges as open ground: in the forest the spruce stand right behind the
          // ditch, so within 26 m of the road the class is read 14 and 26 m further out, away from the road)
          let cl = nrLC(x, z);
          if (cl === 0 && ni >= 0 && rd < 26) { const sg = nn.lat > 0 ? 1 : -1, c2 = Math.max(nrLC(x + T.nx[ni] * sg * 14, z + T.nz[ni] * sg * 14), nrLC(x + T.nx[ni] * sg * 26, z + T.nz[ni] * sg * 26)) === 1 ? 1 : nrLC(x + T.nx[ni] * sg * 14, z + T.nz[ni] * sg * 14); if (c2 === 1 || c2 === 2) cl = c2; }
          const p = cl === 1 ? 0.8 : cl === 2 ? 0.55 : cl === 3 ? 0.04 : 0.3;
          if (h1 > p || excluded(x, z) || lakeAt(x, z) || nearBurn(x, z)) continue;
          const quar = inQuarry(x, z);
          if (quar && h1 > 0.12) continue;
          const hq = crH(x, z, 25), hs = crH(x, z, 26), cv = 0.86 + crH(x, z, 27) * 0.26;
          let sp, hgt, wid, col = [cv * (0.95 + hq * 0.08), cv, cv * (0.95 + hs * 0.08)];
          const edge = ni >= 0 && ndd < 9;
          if (cl === 1) {
            if (hs < (edge ? 0.16 : 0.07) || quar) { sp = 2; hgt = 9 + hq * 7; wid = hgt * 0.42; }
            else { sp = rd > MID ? 1 : 0; hgt = 17 + hq * 11; wid = hgt * (0.36 + hs * 0.06); }
          } else if (cl === 2) {
            if (hs < 0.3) { sp = rd > MID ? 1 : 0; hgt = 1.4 + hq * 3.2; wid = hgt * 0.55; }   // (the spruce planted again)
            else if (hs < 0.38) { sp = 2; hgt = 4 + hq * 5; wid = hgt * 0.45; }
            else if (hs < 0.62) { sp = 4; hgt = 0.3 + hq * 0.35; wid = 0.28 + hs * 0.25; col = [cv, cv * 0.98, cv * 0.95]; }   // (the stumps)
            else { sp = 3; hgt = 0.6 + hq * 0.6; wid = 1.4 + hs * 1.2; const br = hq < 0.5;   // (bracken, rusty in autumn; the grey brash)
              col = br ? [0.86 * cv, 0.56 * cv, 0.3 * cv] : [0.62 * cv, 0.56 * cv, 0.48 * cv]; }
          } else if (cl === 3) { sp = 2; hgt = 7 + hq * 6; wid = hgt * 0.5; col = [cv * 0.9, cv * 0.96, cv * 0.8]; }
          else {
            if (hs < 0.12) { sp = 2; hgt = 5 + hq * 6; wid = hgt * 0.45; }
            else { sp = 3; hgt = 0.7 + hq * 0.7; wid = 1.2 + hs * 1.4; const go = hq < 0.4;   // (gorse dark green, bracken)
              col = go ? [0.3 * cv, 0.4 * cv, 0.2 * cv] : [0.78 * cv, 0.56 * cv, 0.3 * cv]; }
          }
          if (sp <= 2 && ni >= 0 && ndd < 2.2 + wid * 0.3) continue;   // (no crown over the road)
          plant(sp, x, z, hgt, wid, col);
        }
      }
    }
    for (const t of TK) t.addTo(root, true);

    /* ---- the far land beyond the corridor (200 m cells): the dark plantations on the low hills, the brown moor higher up, the green farmland
       in the valley, a little lower so its edge hides under the near tiles ---- */
    {
      const F = LD.far, bin = atob(F.b64), n = F.n, H = (i, j) => F.lo + bin.charCodeAt(clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)) * F.step, gf = new GB();
      const colF = (h, x, z, sl) => { const ci = Math.floor(x / 400), cj = Math.floor(z / 400), k = 0.9 + crH(Math.floor(x / 200), Math.floor(z / 200), 3) * 0.14, fo = crH(ci, cj, 8) < 0.62 ? 1 : 0;
        const moor = sstep(170, 300, h), low = sstep(40, 8, h);
        let c = fo ? [0.26, 0.34, 0.24] : [0.5, 0.6, 0.32];
        c = [lerp(c[0], 0.5, moor), lerp(c[1], 0.44, moor), lerp(c[2], 0.32, moor)];
        c = [lerp(c[0], 0.5, low * 0.6), lerp(c[1], 0.62, low * 0.6), lerp(c[2], 0.34, low * 0.6)];
        const rk = clamp(sl * 2.2, 0, 1) * 0.6; return [lerp(c[0], 0.6, rk) * k, lerp(c[1], 0.56, rk) * k, lerp(c[2], 0.5, rk) * k]; };
      const inner = (x, z) => x > P.x0 + 200 && x < P.x1 - 200 && z > P.z0 + 200 && z < P.z1 - 200 && nrDist(x, z) < 560;
      for (let j = 0; j + 1 < n; j++) for (let i = 0; i + 1 < n; i++) {
        const x = F.x0 + (i + 1) * F.cell, z = F.z0 + (j + 1) * F.cell; if (inner(x, z)) continue;
        const q = (a, b) => { const xx = F.x0 + (a + 0.5) * F.cell, zz = F.z0 + (b + 0.5) * F.cell; return [xx, H(a, b) - (inner(xx, zz) ? 14 : 2.5), zz]; };
        const A = q(i, j), B2 = q(i + 1, j), C = q(i + 1, j + 1), Dd = q(i, j + 1), sl = (Math.max(A[1], B2[1], C[1], Dd[1]) - Math.min(A[1], B2[1], C[1], Dd[1])) / F.cell;
        gf.quadUp(A, Dd, C, B2, [colF(A[1], A[0], A[2], sl), colF(Dd[1], Dd[0], Dd[2], sl), colF(C[1], C[0], C[2], sl), colF(B2[1], B2[0], B2[2], sl)]);
      }
      const fm = addM(gf, matV); if (fm) fm.castShadow = false;
    }

    /* ---- the terrain tiles (coloured now: the shade under the trees) ---- */
    let nTiles = 0;
    {
      const grp = new THREE.Group(); root.add(grp); out.ground = grp;
      for (let k = 0; k < tiles.length; k += 3) { const m = new THREE.Mesh(nrTileGeo(tiles[k], tiles[k + 1], tiles[k + 2] === 1 ? 1 : 4), gMat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m); nTiles++; }
      G.col = G.cov = P.edge = null;   // (build only)
    }

    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    scen.addTo(sceneryGroup, matV, true, true);
    crowdFinish(CR, root, out);
    if (World.ext && World.ext.goreRob) World.ext.goreRob({ excluded, root, out }, 'dalbeattie', { gH: nrGround, slope: API.nrSlope, lc: nrLC, near: nrNear });   // (the roadside ground for the chase camera: js/world-chase-bt14.js)
    out.stats = { tiles: nTiles, trees: nTrees, stone: nStone, fans: nFans, rocks: out.rocks, lakes: lakes.length };   // (read by the tests)
    return out;
  }
  function waterMatOf(tex, o) { return API.waterMat(tex, o); }

  World.ext.dalbeattie = (scene, tex, opts) => buildDalbeattie(scene, tex, opts);
})();
