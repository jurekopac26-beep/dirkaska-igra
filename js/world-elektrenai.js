/* =========================================================================
   WORLD — Elektrėnai (theme 'elektrenai'): the gravel forest roads of the pine forest north-east of Elektrėnai in Lithuania, from the hamlet
   of Mazūranka north past the picnic site Bebrynė, over the Vuolasta stream and back south-west (docs/proge/elektrenai.md). Its own builder
   (World.ext.elektrenai) in a file of its own, on World's shared corridor helpers (World.api: nrPrep's terrain from the track's dem and land
   cover) and the scenery data of js/data/elektrenai.js (OpenStreetMap, Copernicus DEM, ESA WorldCover, Meta / WRI canopy).
   The 60 m rule: the detailed things only within ~60 m of the road, as far as the chase camera sees them: the pale sand of the road and its
   verges, the tall Scots pines with their orange upper trunks, a few spruces and birches, the young pines in the cuttings, the forest floor
   of needles, moss and pale lichen; the tracks into the forest with a barrier across, the brooks under the road in culverts, the pond and
   the shelter, tables and board of the picnic site. Farther out lower, simpler trees and the far land. Only geographic and plain names (no
   people, events, firms or brands).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const {
    AB, Chunks, GB, IChunks, NRC, RB, TAU, aPuff, aTier, aTrunk, addShore, atS, atSf, box, brookMat, clamp, crH, crowdCtx, crowdFinish,
    crowdRun, cyl, gable, inPoly, lerp, mergeBands, nrDem, nrDist, nrGH, nrGround, nrLC, nrLCf, nrNear, nrPrep, nrShade, nrTileGeo, nrTileOn,
    polyDist, rng, shoreBand, sstep, valueNoise2, waterMat, waterline
  } = API;
  let T;   // (World's, for the build under way)
  API.sync.push(() => { ({ T } = API); });

  /* ---- the trees (unit height 1, instanced; the soft look of AB): 0 a Scots pine (a slim grey-brown trunk, its upper part orange, a high
     flat crown of a few clumps), 1 a Norway spruce (dark tiers to the ground), 2 a silver birch (a white trunk, a light airy crown), 3 a young
     pine of the cuttings (bushy to the ground), 4 a far pine and 5 a far spruce (the same, with fewer faces) ---- */
  function elTreeGeo(kind) {
    const b = new AB(), R = rng(3120 + kind), sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
    if (kind === 0) {
      aTrunk(b, 0, -0.02, 0, 0.032, 0.62, 4, [0.46, 0.4, 0.34]);
      aTrunk(b, 0, 0.55, 0, 0.022, 0.32, 4, [0.78, 0.5, 0.32], 0.012);   // (the orange bark of the upper trunk)
      const cs = [0.2, 0.3, 0.14]; aPuff(b, 0, 0.86, 0, 0.26, 0.42, cs, R, 0.35, 0.55, 1.25); aPuff(b, 0.16, 0.78, 0.06, 0.18, 0.5, sh(cs, 1.08), R, 0.35, 0.55, 1.25, -0.3);
    } else if (kind === 1) {
      aTrunk(b, 0, -0.02, 0, 0.03, 0.3, 4, [0.34, 0.28, 0.22]);
      const cb = [0.11, 0.2, 0.12], ct = [0.2, 0.32, 0.18];
      for (let k = 0; k < 3; k++) aTier(b, 0, 0.1 + k * 0.27, 0, 0.36 * (1 - 0.26 * k), 0.4 - k * 0.04, 6, cb, ct, k * 0.5);
    } else if (kind === 2) {
      aTrunk(b, 0, -0.02, 0, 0.022, 0.74, 4, [0.88, 0.86, 0.8], 0.012);
      const cs = [0.4, 0.54, 0.2]; aPuff(b, 0, 0.74, 0, 0.24, 1.0, cs, R, 0.4, 0.6, 1.3); aPuff(b, 0.1, 0.52, -0.06, 0.2, 0.9, sh(cs, 0.94), R, 0.4, 0.6, 1.3, -0.3);
    } else if (kind === 3) {
      const cb = [0.17, 0.28, 0.12], ct = [0.3, 0.42, 0.2];
      aTier(b, 0, 0, 0, 0.42, 0.62, 6, cb, ct, 0.2); aPuff(b, 0, 0.62, 0, 0.22, 0.9, [0.24, 0.36, 0.16], R, 0.4, 0.6, 1.25);
    } else if (kind === 4) {
      aTrunk(b, 0, -0.02, 0, 0.034, 0.8, 3, [0.5, 0.38, 0.3]); aPuff(b, 0, 0.84, 0, 0.27, 0.45, [0.2, 0.29, 0.14], R, 0.3, 0.55, 1.2);
    } else {
      aTrunk(b, 0, -0.02, 0, 0.03, 0.2, 3, [0.34, 0.28, 0.22]);
      aTier(b, 0, 0.1, 0, 0.34, 0.9, 5, [0.11, 0.2, 0.12], [0.2, 0.3, 0.18], 0.3);
    }
    return b.geometry();
  }
  function elGroundTex() {   // the ground under the vertex colours (256 px = 14 m, tileable): pale sand under a litter of needles, lichen specks
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(3127), img = x.createImageData(S, S), d = img.data;
    const n1 = valueNoise2(3128, 40), n2 = valueNoise2(3129, 9), wr = (f, i, j) => { const u = i / S, v = j / S; return f(i, j) * (1 - u) * (1 - v) + f(i - S, j) * u * (1 - v) + f(i, j - S) * (1 - u) * v + f(i - S, j - S) * u * v; };
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = (j * S + i) * 4, k = 0.8 + wr(n1, i, j) * 0.14 + wr(n2, i, j) * 0.1 + (r() - 0.5) * 0.1;
      d[o] = Math.min(255, 206 * k); d[o + 1] = Math.min(255, 192 * k); d[o + 2] = Math.min(255, 160 * k); d[o + 3] = 255; }
    x.putImageData(img, 0, 0);
    for (let k = 0; k < 1400; k++) { const px = r() * S, py = r() * S, a = r() * TAU, l = 2 + r() * 4, g = 110 + r() * 60; x.strokeStyle = `rgba(${g + 30},${g},${g - 40},0.35)`; x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a) * l, py + Math.sin(a) * l); x.stroke(); }   // (the needles)
    for (let k = 0; k < 260; k++) { const px = r() * S, py = r() * S, g = 200 + r() * 40; x.fillStyle = `rgba(${g},${g},${g - 30},0.35)`; x.fillRect(px, py, 1 + r() * 3, 1 + r() * 2); }   // (the lichen)
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }

  function buildEl(scene, tex, opts) {
    const R = rng(3120), N = T.N, ds = T.ds, sStart = T.startS, sFin = T.finishS, iE = N - 1, def = T.def, L = T.len, LD = EL_DATA;
    if (!def.dem) { def.dem = LD.dem; def.lc = LD.lc; }   // (nrPrep reads the corridor's terrain and land cover from the track)
    const root = new THREE.Group(); scene.add(root);
    const out = { root, dyn: {}, groundH: nrGround, camFloor: nrGround, props: [], farClip: true, ownTex: [] };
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
    const REACH = 4.2, barAt = (i, side) => (side > 0 ? T.br[i] : T.bl[i]);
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
    const W1 = [1, 1, 1];
    // what keeps the trees off (the picnic site, the pond, the brooks, the tracks, the start), hashed circles
    const eh = new Map(), EHC = 32;
    const exclPush = (x, z, r) => { const e = { x, z, r }; for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let Lc = eh.get(k); if (!Lc) eh.set(k, Lc = []); Lc.push(e); } };
    const excluded = (x, z) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; for (const e of Lc) if ((x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; return false; };

    /* ---- the pond by the picnic site (OSM natural=water): its bed dug into the ground and the land kept above it, on one even slope through
       the shore; not inside the barriers, fully only 6 m past them ---- */
    const ponds = [];
    for (const q of LD.lakes || []) {
      const poly = []; for (let k = 0; k + 1 < q.length; k += 2) poly.push([q[k], q[k + 1]]);
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of poly) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      const hs = poly.map(([x, z]) => nrDem(x, z)).sort((a, b) => a - b); let lvl = hs[Math.floor(hs.length / 4)] - 0.3;
      for (let i = 0; i < N; i++) { const x = T.px[i], z = T.pz[i]; if (x > x0 - 50 && x < x1 + 50 && z > z0 - 50 && z < z1 + 50 && polyDist(poly, x, z) < 40) lvl = Math.min(lvl, T.hy[i] - 0.9); }
      ponds.push({ poly, b: [x0, x1, z0, z1], lvl });
    }
    const NRN = API.NRN;
    P.pad = (x, z, h) => {   // (NRN: the nearest road sample of the point being built and its distance past the barriers)
      for (const q of ponds) {
        const b = q.b; if (x < b[0] - 8 || x > b[1] + 8 || z < b[2] - 8 || z > b[3] + 8) continue;
        const d = polyDist(q.poly, x, z), f = sstep(1, 6, NRN.dd);
        if (inPoly(q.poly, x, z)) return lerp(h, Math.min(h, q.lvl - Math.min(1.6, 0.1 * d + 0.02 * d * d)), f);
        if (d < 10) { const t = q.lvl + 0.1 * d; return lerp(h, lerp(t, Math.max(h, t), sstep(0, 10, d)), f); }
      }
      return h;
    };

    // the ground's colours (the pine forest on the sand): the brown-grey litter of needles under the pines, the pale grey-green lichen in
    // patches on the dry sand, green moss where it is damper, the meadow's grass in the clearings, the pale sand by the road
    P.colFn = (x, z, ny, dd, cov, o) => {
      const m = P.n3(x, z), q = P.n4(x, z), fo = nrLCf(x, z, 1), sc = nrLCf(x, z, 2), op = clamp(1 - fo - sc, 0, 1);
      let r = 0.62 + (m - 0.5) * 0.1, g = 0.56 + (m - 0.5) * 0.08, b = 0.38 + (q - 0.5) * 0.06;   // (the needles' litter)
      const li = sstep(0.6, 0.82, P.n2(x, z)) * (0.3 + 0.5 * fo) * sstep(175, 130, dd); r = lerp(r, 0.9, li); g = lerp(g, 0.9, li); b = lerp(b, 0.74, li);   // (the lichen)
      const mo = sstep(0.58, 0.85, P.n7(x, z)) * 0.7; r = lerp(r, 0.46, mo); g = lerp(g, 0.58, mo); b = lerp(b, 0.26, mo);   // (the moss)
      r = lerp(r, 0.56, sc * 0.4); g = lerp(g, 0.6, sc * 0.4); b = lerp(b, 0.32, sc * 0.4);   // (the cuttings' grass and heather)
      r = lerp(r, 0.66 + m * 0.08, op * 0.8); g = lerp(g, 0.74 + m * 0.06, op * 0.8); b = lerp(b, 0.38, op * 0.8);   // (the meadows)
      const cf = (fo + sc * 0.6) * sstep(130, 175, dd); r = lerp(r, 0.25, cf); g = lerp(g, 0.33, cf); b = lerp(b, 0.19, cf);   // (beyond the trees the crowns' green seen from afar)
      const cv = clamp(cov, 0, 1); r = lerp(r, 0.48, cv * 0.5); g = lerp(g, 0.44, cv * 0.5); b = lerp(b, 0.3, cv * 0.5);
      if (dd < 4) { const t = sstep(4, 0.5, dd); r = lerp(r, 0.98, t); g = lerp(g, 0.88, t); b = lerp(b, 0.66, t); }   // (the sand of the verges)
      o[0] = r; o[1] = g; o[2] = b; return o; };
    const gMat = new THREE.MeshLambertMaterial({ map: ownTex(elGroundTex()), vertexColors: true });
    const tiles = [];
    for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) { const on = nrTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; tiles.push(ti, tj, on); }

    /* ---- the road: sandy gravel (makadam), two darker wheel tracks along the racing line, the loose gravel thrown to the outside of the
       bends; a narrow soft shoulder; the chequered lines at the start and the finish, white lines at the time checks ---- */
    const sMat = new THREE.MeshPhongMaterial({ map: tex.makadam, bumpMap: tex.makadamBump, bumpScale: 0.045, shininess: 5, specular: 0x14110d, vertexColors: true });
    const lMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const grav = [1.06, 0.96, 0.8], gc = [0.96, 0.86, 0.66], sw = 0.6, tileG = 7, RC = 128;
    {
      const colsG = (i) => { const w = T.wAt(i), rl = clamp(T.rl[i], -w + 1.9, w - 1.9); return [-w, -w + 0.45, rl - 1.6, rl - 1.15, rl - 0.65, rl - 0.2, rl + 0.2, rl + 0.65, rl + 1.15, rl + 1.6, w - 0.45, w]; };
      const shadeG = (i, o) => { const w = T.wAt(i), a = Math.abs(o - T.rl[i]), trk = sstep(0.42, 0.68, a) * sstep(1.4, 1.12, a), ao = Math.abs(o);
        let k = 1.0 - 0.2 * trk + 0.05 * sstep(0.45, 0.18, a);
        const outer = Math.sign(o) === -Math.sign(T.k[i]) ? sstep(1 / 400, 1 / 40, Math.abs(T.k[i])) : 0;   // (on the outside of a bend the loose gravel thrown out)
        k += (0.06 + 0.08 * outer) * sstep(w - 1.2 - 1.2 * outer, w - 0.3, ao) * (1 - trk);
        k *= 0.94 + 0.12 * P.n2(T.px[i] * 0.7 + 50, T.pz[i] * 0.7);
        return [grav[0] * k, grav[1] * k, grav[2] * k]; };
      for (let c0 = 0; c0 < N - 1; c0 += 60) {
        const gg = new GB(true), gs = new GB(true);
        for (let i = c0; i < Math.min(c0 + 60, N - 1); i++) {
          const j = i + 1, v0 = i * ds / tileG, v1 = j * ds / tileG, oi = colsG(i), oj = colsG(j), wi = T.wAt(i), wj = T.wAt(j);
          for (let c = 0; c < oi.length - 1; c++) { const a0 = cutO(i, oi[c]), a1 = cutO(i, oi[c + 1]), b0 = cutO(j, oj[c]), b1 = cutO(j, oj[c + 1]);
            gg.quadUp(Pr(i, a0, 0.02), Pr(i, a1, 0.02), Pr(j, b1, 0.02), Pr(j, b0, 0.02), [shadeG(i, a0), shadeG(i, a1), shadeG(j, b1), shadeG(j, b0)], [[(a0 + wi) / tileG, v0], [(a1 + wi) / tileG, v0], [(b1 + wj) / tileG, v1], [(b0 + wj) / tileG, v1]]); }
          const s0 = i * ds / 6, s1 = j * ds / 6;
          for (const side of [-1, 1]) {
            const p = [Pr(i, side * wi, 0.012), Pr(i, side * (wi + sw), -0.02), Pr(j, side * (wj + sw), -0.02), Pr(j, side * wj, 0.012)];
            if (side < 0) gs.quadUp(p[3], p[2], p[1], p[0], [gc, gc, gc, gc], [[0, s1], [sw / 4, s1], [sw / 4, s0], [0, s0]]);
            else gs.quadUp(p[0], p[1], p[2], p[3], [gc, gc, gc, gc], [[0, s0], [sw / 4, s0], [sw / 4, s1], [0, s1]]);
          }
        }
        addM(gg, sMat); addM(gs, sMat);
      }
      const gw = new GB(), wht = [0.95, 0.95, 0.92];
      for (const s0 of T.cpS) { const w = T.wAt(T.idx(s0)), hw = 0.22, a = atSf(s0 - hw, -w + 0.1), b = atSf(s0 - hw, w - 0.1), c = atSf(s0 + hw, w - 0.1), d = atSf(s0 + hw, -w + 0.1), y = (p) => T.hy[p[3]] + 0.042;
        gw.quadUp([a[0], y(a), a[1]], [b[0], y(b), b[1]], [c[0], y(c), c[1]], [d[0], y(d), d[1]], [wht, wht, wht, wht]); }
      addM(gw, lMat);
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

    /* ---- the barriers (Core's T.bl / T.br): along the forest a low bank of the sand ploughed up from the road, grown over with moss and
       grass at its back, with red-and-white marker posts on it every 25 m; at the start and at the finish white walls with a catch fence and
       the crowd behind it; a barrier across the road at both its ends ---- */
    const finA = dFin + 60, startArea = (i) => { const d = dS(i * ds); return d < 140 || (d > dFin - 100 && d < finA); };
    const kindAt = (i) => (startArea(i) ? 1 : 0);   // 0 the low bank, 1 white wall and fence
    const rMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const bank = [0.88, 0.78, 0.56], bankT = [0.62, 0.64, 0.4], wh = [0.92, 0.92, 0.9], whD = [0.74, 0.74, 0.72];
    // (the inside of a tight hairpin: the bank needs its whole width within 85 % of the bend's radius there, else it folds over itself)
    const rIn = [new Float32Array(N).fill(1e9), new Float32Array(N).fill(1e9)];
    for (let i = 6; i < N - 6; i++) {
      const ax = T.px[i + 6] - 2 * T.px[i] + T.px[i - 6], az = T.pz[i + 6] - 2 * T.pz[i] + T.pz[i - 6], a = Math.hypot(ax, az) / (36 * ds * ds);
      if (a < 1e-4) continue;
      const sd = ax * T.nx[i] + az * T.nz[i] > 0 ? 1 : 0, r = 1 / a;
      for (let j = Math.max(0, i - 8); j <= Math.min(N - 1, i + 8); j++) if (r < rIn[sd][j]) rIn[sd][j] = r;
    }
    // (where even that leaves no room, at the apex of the tightest hairpins, no bank at all: it sinks into the sand over ~10 m each side)
    const bankK = [0, 1].map(sd => { const g = new Float32Array(N), o = new Float32Array(N);
      for (let i = 0; i < N; i++) g[i] = Math.min(0.85 * rIn[sd][i], lim[sd][i]) >= (sd ? T.br[i] : T.bl[i]) + 2.4 ? 1 : 0;
      for (let i = 0; i < N; i++) { let m = 1; for (let j = Math.max(0, i - 5); j <= Math.min(N - 1, i + 5); j++) m = Math.min(m, g[j]); o[i] = m; }
      const q = new Float32Array(N); for (let i = 0; i < N; i++) { let a = 0, n = 0; for (let j = Math.max(0, i - 5); j <= Math.min(N - 1, i + 5); j++) { a += o[j]; n++; } q[i] = a / n; }
      return q; });
    const wallRow = (gr, i, side, k) => {
      const bar = side > 0 ? T.br[i] : T.bl[i], tone = 0.94 + crH(i >> 3, side, 73) * 0.1, hk = bankK[side > 0 ? 1 : 0][i];
      let p, c;
      if (k === 1) { const o = side * (bar + 0.1), o2 = side * (bar + 0.5); p = [Pt(i, o, -0.5), Pt(i, o, 1.07), Pt(i, o, 1.15), Pt(i, o2, 1.15)]; c = [whD, wh, wh, wh]; }
      else { const o = side * (bar - 0.4), o1 = side * (bar + 0.2), o2 = side * (bar + 1.4), o3 = side * (bar + 2.4); p = [Pt(i, o, -0.1), Pt(i, o1, -0.1 + 0.68 * hk), Pt(i, o2, -0.1 + 0.68 * hk), Pt(i, o3, -0.3)]; c = [bank.map(v => v * tone), bank.map(v => v * tone * 0.96), bankT.map(v => v * tone), bankT.map(v => v * tone * 0.9)]; }
      if (side < 0) { p = p.reverse(); c = c.slice().reverse(); }
      return gr.row(p, c);
    };
    for (let c0 = 0; c0 < N - 1; c0 += RC) {
      const gr = new RB();
      for (const side of [-1, 1]) {
        let prev = -1, pk = -1;
        for (let i = c0; i <= Math.min(c0 + RC, N - 1); i++) {
          const k = kindAt(i);
          if (k === 0 && bankK[side > 0 ? 1 : 0][i] <= 0) { prev = -1; continue; }
          if (prev >= 0 && k !== pk) { gr.link(prev, wallRow(gr, i, side, pk), 0, 3); prev = -1; }
          const r = wallRow(gr, i, side, k); if (prev >= 0) gr.link(prev, r, 0, 3); prev = r; pk = k;
        }
      }
      addM(gr, rMat, true);
    }
    const scen = new Chunks(128);
    for (let d = 140; d < L - sStart - 2; d += 25) if (d < dFin - 100 || d > finA) for (const side of [-1, 1]) {   // the marker posts on the bank (white, a red band on top)
      const i = T.idx(sAt(d)); if (bankK[side > 0 ? 1 : 0][i] < 0.6) continue;
      const o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 0.4), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, g = scen.get(x, z), y = T.hy[i] + 0.46;
      box(g, x, y, z, 0.16, 0.8, 0.16, T.hd[i], [0.94, 0.94, 0.92]); box(g, x, y + 0.8, z, 0.17, 0.2, 0.17, T.hd[i], [0.8, 0.16, 0.14]);
    }
    for (const [i, dir] of [[0, -1], [iE, 1]]) {   // (the barrier across the road at each end: Core's invisible end walls made visible, red and white)
      const eX = T.px[i] + T.tx[i] * 1.2 * dir, eZ = T.pz[i] + T.tz[i] * 1.2 * dir; let k = 0;
      for (let o = -T.bl[i]; o <= T.br[i]; o += 2.05, k++) { const bx = eX + T.nx[i] * o, bz = eZ + T.nz[i] * o, c = k % 2 ? [0.8, 0.16, 0.14] : [0.92, 0.92, 0.9]; box(scen.get(bx, bz), bx, T.hy[i] - 0.1, bz, 0.7, 0.9, 1.95, T.hd[i], c, c); }
    }
    {   // the catch fence along the white walls at the start and the finish
      const fMat = new THREE.MeshLambertMaterial({ map: tex.fence, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide }), gf = new RB(true);
      for (const [d0, d1] of [[-110, 140], [dFin - 100, finA]]) for (const side of [-1, 1]) { let pr = -1, acc = 0;
        for (let d = d0; d <= d1; d += 2) { const i = T.idx(sAt(d)), bar = side > 0 ? T.br[i] : T.bl[i], o = side * (bar + 0.15);
          let p = [Pt(i, o, 1.1), Pt(i, o, 3.8)]; if (side < 0) p = p.reverse();
          const r = gf.row(p, [W1, W1], [[acc / 3, 0], [acc / 3, 1]]); if (pr >= 0) gf.link(pr, r, 0, 1); pr = r; acc += 2; } }
      addM(gf, fMat);
    }

    /* ---- the verges between the gravel, the barriers and the terrain (lifted onto the ground where it rises) ---- */
    const vergeRow = (i, side) => {
      const w = T.wAt(i) + sw, bar = side > 0 ? T.br[i] : T.bl[i], y = T.hy[i], lift = (o, h) => { const q = side * o, g = nrGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) + 0.06 - y; return [o, Math.max(h, g)]; };
      return cutRow(i, side, [[w, -0.02], [w + 0.6, -0.05], lift(Math.max(w + 1.0, bar - 0.5), -0.08), lift(bar + 2.6, -0.2), lift(bar + REACH, -0.4)]);
    };

    const CR = crowdCtx({ gH: nrGround, near: (x, z) => nrNear(x, z).dd, maxSlope: 0.7 });

    /* ---- the tracks into the forest (OSM, where they leave the road): a sandy forest track or a narrower gravel road for a few dozen metres,
       on the forest tracks a red-and-white barrier across some way in ---- */
    let nSide = 0;
    {
      const gT = new GB(), cT = [0.9, 0.8, 0.6], cT2 = [0.78, 0.7, 0.52], cG = [0.86, 0.8, 0.68];
      for (const sd of LD.side || []) {
        const [s0, , , kind, f] = sd; if (!s0 || !f || f.length < 4) continue;
        const pts = []; for (let k = 0; k + 1 < f.length; k += 2) pts.push([f[k], f[k + 1]]);
        const hw = kind === 0 ? 1.4 : 2.0; let acc = 0, barDone = kind !== 0;
        for (let k = 0; k + 1 < pts.length; k++) {
          const [ax, az] = pts[k], [bx, bz] = pts[k + 1], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(l / 3)), nx = -(bz - az) / (l || 1), nz = (bx - ax) / (l || 1);
          for (let m = 0; m < n; m++) {
            const x0 = ax + (bx - ax) * m / n, z0 = az + (bz - az) * m / n, x1 = ax + (bx - ax) * (m + 1) / n, z1 = az + (bz - az) * (m + 1) / n; acc += l / n;
            const n0 = nrNear(x0, z0), n1 = nrNear(x1, z1); if (n0.i >= 0 && n0.dd < 1 || n1.i >= 0 && n1.dd < 1 || nrDist(x0, z0) > 90) continue;
            const q = (x, z, o) => [x + nx * o, nrGround(x + nx * o, z + nz * o) + 0.05, z + nz * o], c = kind === 0 ? cT : cG, c2 = kind === 0 ? cT2 : cG;
            gT.quadUp(q(x0, z0, -hw), q(x0, z0, hw), q(x1, z1, hw), q(x1, z1, -hw), [c2, c, c, c2]);
            exclPush(x0, z0, hw + 1.2); CR.block((x0 + x1) / 2, (z0 + z1) / 2, l / n + 0.4, hw * 2 + 1, Math.atan2(z1 - z0, x1 - x0));
            if (!barDone && acc > 9) {   // (the barrier: two posts and a bar, red and white)
              barDone = true; const g = scen.get(x0, z0), hd = Math.atan2(nz, nx), ry = -hd;
              for (const o of [-hw - 0.3, hw + 0.3]) { const px = x0 + nx * o, pz = z0 + nz * o; box(g, px, nrGround(px, pz) - 0.1, pz, 0.14, 1.1, 0.14, ry, [0.92, 0.92, 0.9]); }
              for (let u = 0; u < 4; u++) { const o = -hw - 0.3 + (u + 0.5) * (hw * 2 + 0.6) / 4, px = x0 + nx * o, pz = z0 + nz * o; box(g, px, nrGround(x0, z0) + 0.86, pz, (hw * 2 + 0.6) / 4, 0.1, 0.1, ry, u % 2 ? [0.8, 0.16, 0.14] : [0.94, 0.94, 0.92]); }
            }
          }
        }
        nSide++;
      }
      const m = addM(gT, matV); if (m) m.castShadow = false;
    }

    /* ---- the brooks (OSM waterway): brown water of the peaty forest between low banks, under the road in culverts (concrete headwalls at
       their mouths); only near the road, where the ground is built ---- */
    let nWater = 0, nCulv = 0;
    {
      const wg = new Chunks(256, true), bg = new Chunks(256), HW = 0.8, BW = 1.5, mud = [0.34, 0.3, 0.22], mud2 = [0.42, 0.4, 0.28], side = [0.36, 0.3, 0.2], deep = [0.18, 0.16, 0.1];
      const under = (x, z) => { const n = nrNear(x, z); return n.i >= 0 && n.dd < 2.5; }, far = (x, z) => nrDist(x, z) > 200;
      for (const wv of LD.water || []) {
        if (wv[1] !== 0) continue; const f = wv[4], pts = [];
        for (let k = 0; k + 3 < f.length; k += 2) { const ax = f[k], az = f[k + 1], bx = f[k + 2], bz = f[k + 3], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.ceil(l / 3));
          for (let m = 0; m < n; m++) pts.push([ax + (bx - ax) * m / n, az + (bz - az) * m / n]); }
        if (f.length >= 2) pts.push([f[f.length - 2], f[f.length - 1]]);
        const cul = []; for (let k = 0; k < pts.length - 1; k++) if (under(pts[k][0], pts[k][1]) !== under(pts[k + 1][0], pts[k + 1][1])) cul.push(pts[k]);
        let dist = 0, any = false;
        for (let k = 0; k < pts.length - 1; k++) {
          const [ax, az] = pts[k], [bx, bz] = pts[k + 1], ua = under(ax, az), ub = under(bx, bz), d0 = dist; dist += Math.hypot(bx - ax, bz - az);
          if (far(ax, az) || far(bx, bz)) continue;
          if (ua !== ub) {   // a culvert mouth: a concrete headwall across the water where the brook goes under the road
            const [cx, cz] = ua ? [bx, bz] : [ax, az], hd = Math.atan2(bz - az, bx - ax), y = nrGround(cx, cz);
            box(scen.get(cx, cz), cx, y - 0.6, cz, 0.45, 1.3, 3.4, hd, [0.62, 0.62, 0.6], [0.7, 0.7, 0.68]); exclPush(cx, cz, 3); nCulv++; }
          if (ua || ub) continue;
          const dx = bx - ax, dz = bz - az, l = Math.hypot(dx, dz) || 1, nx = -dz / l, nz = dx / l;
          const Pb = (x, z, o, dy) => { const X = x + nx * o, Z = z + nz * o; return [X, nrGround(X, Z) + dy, Z]; };
          const g = wg.get(ax, az), w0 = Pb(ax, az, -HW, 0.07), m0 = Pb(ax, az, 0, 0.07), w1 = Pb(ax, az, HW, 0.07), w2 = Pb(bx, bz, HW, 0.07), m1 = Pb(bx, bz, 0, 0.07), w3 = Pb(bx, bz, -HW, 0.07);
          const st = Math.max(clamp((nrGround(ax, az) - nrGround(bx, bz)) / l / 0.1, 0, 1), cul.some(c => (c[0] - ax) ** 2 + (c[1] - az) ** 2 < 49) ? 0.8 : 0), S2 = 2 * Math.round(st * 10), d1 = d0 + l;
          g.quadUp(w0, m0, m1, w3, [side, deep, deep, side], [[S2, d0], [S2 + 0.5, d0], [S2 + 0.5, d1], [S2, d1]]); g.quadUp(m0, w1, w2, m1, [deep, side, side, deep], [[S2 + 0.5, d0], [S2 + 1, d0], [S2 + 1, d1], [S2 + 0.5, d1]]);
          const b = bg.get(ax, az);
          for (const sd of [-1, 1]) b.quadUp(Pb(ax, az, sd * HW, 0.06), Pb(ax, az, sd * BW, 0.05), Pb(bx, bz, sd * BW, 0.05), Pb(bx, bz, sd * HW, 0.06), [mud, mud2, mud2, mud]);
          if (k % 2 === 0) exclPush(ax, az, BW + 0.8);   // (no tree in the water)
          CR.block((ax + bx) / 2, (az + bz) / 2, l + 0.4, BW * 2 + 0.6, Math.atan2(dz, dx));
          any = true;
        }
        if (any) nWater++;
      }
      out.dyn.brook = { uT: { value: 0 } }; wg.addTo(root, brookMat(out.dyn.brook), false, true);
      bg.addTo(root, matV, false, true);
    }

    /* ---- the pond: flat at its level (World's waterMat: dark, peaty water among the pines, the sky mirrored), a shore band round it ---- */
    let nPond = 0;
    if (ponds.length) {
      const gw = new GB(true), wc = [1, 1, 1], bands = [], gi = (v, o, n) => clamp(Math.floor((v - o) / NRC), 0, n - 1);
      for (const q of ponds) {
        const y = q.lvl, Q = (p) => [p[0], y, p[1]], uv = (p) => [p[0] / 16, -p[1] / 16];
        for (const [a, b, c] of THREE.ShapeUtils.triangulateShape(q.poly.map(p => new THREE.Vector2(p[0], p[1])), [])) {
          const A = q.poly[a], B = q.poly[b], C = q.poly[c]; gw.triO(Q(A), Q(B), Q(C), wc, [A[0], y - 5, A[1]], wc, wc, uv(A), uv(B), uv(C)); }
        const [x0, x1, z0, z1] = q.b;
        for (let z = z0 + 4; z < z1; z += 8) for (let x = x0 + 4; x < x1; x += 8) if (inPoly(q.poly, x, z) && polyDist(q.poly, x, z) > 3) { exclPush(x, z, 6); CR.avoid(x, z, 5); }
        for (const [x, z] of q.poly) exclPush(x, z, 2.5);
        const wl = waterline(nrGH, G.x0, G.z0, NRC, gi(x0 - 14, G.x0, G.nx), gi(x1 + 22, G.x0, G.nx), gi(z0 - 14, G.z0, G.nz), gi(z1 + 22, G.z0, G.nz), y);
        const sdf = (x, z) => { const d = polyDist(q.poly, x, z); return Math.min(inPoly(q.poly, x, z) ? d : -d, wl(x, z)); };
        bands.push(shoreBand(x0 - 6, z0 - 6, x1 + 6, z1 + 6, y + 0.015, sdf, 16));
        nPond++;
      }
      const WO = { len: 0.9, amp: 0.5, refl: 0.5, land: 0.8, shal: 0.5, lap: 0.4, surf: 0 }, wm = new THREE.Mesh(gw.geometry(), waterMat(tex, Object.assign({ color: 0x4e5a48 }, WO)));
      wm.receiveShadow = true; wm.matrixAutoUpdate = false; wm.updateMatrix(); root.add(wm); out.dyn.water = tex.water;
      addShore(root, mergeBands(bands), wm.material, WO);
    }

    /* ---- the picnic site Bebrynė (OSM tourism=picnic_site, its hut and its board): a wooden shelter with a gable roof over a table, two more
       tables with benches under the pines, the board, the small hut; all of brown wood ---- */
    {
      const pc = LD.picnic || null, wood = [0.5, 0.36, 0.24], woodD = [0.4, 0.28, 0.18], roof = [0.42, 0.3, 0.24];
      if (pc) {
        const [px, pz] = pc, i = T.nearestIdx(px, pz), hd = T.hd[i], c = Math.cos(hd), s = Math.sin(hd), g = scen.get(px, pz);
        const at = (u, v) => [px + c * u - s * v, pz + s * u + c * v];   // (u along the road, v across it)
        const table = (u, v, rot) => { const [x, z] = at(u, v), y = nrGround(x, z);
          box(g, x, y + 0.72, z, 1.8, 0.06, 0.8, rot, wood); for (const e of [-0.65, 0.65]) { const [lx, lz] = [x + Math.cos(rot) * e, z + Math.sin(rot) * e]; box(g, lx, y, lz, 0.08, 0.72, 0.7, rot, woodD); }
          for (const sv of [-0.62, 0.62]) { const bx = x - Math.sin(rot) * sv, bz = z + Math.cos(rot) * sv; box(g, bx, y + 0.42, bz, 1.8, 0.05, 0.28, rot, wood); box(g, bx, y, bz, 0.08, 0.42, 0.24, rot, woodD); } };
        {   // the shelter
          const [x, z] = at(0, 0), y = nrGround(x, z), Ls = 4.2, Ds = 3.2;
          for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const qx = x + c * a * Ls / 2 - s * b * Ds / 2, qz = z + s * a * Ls / 2 + c * b * Ds / 2; cyl(g, qx, y - 0.1, qz, 0.09, 2.5, 5, woodD); }
          gable(g, x, y + 2.35, z, Ls + 0.6, Ds + 0.8, 1.2, hd, roof, wood);
          table(0, 0, hd);
          exclPush(x, z, 7); CR.avoid(x, z, 4);
        }
        table(6.5, 1.5, hd + 0.3); table(1, -6.5, hd - 0.2);   // (off the lane to the site, ~5 m south of the shelter)
        exclPush(...at(6.5, 1.5), 3); exclPush(...at(1, -6.5), 3);
        if (LD.board) { const [bx, bz] = LD.board, y = nrGround(bx, bz), gb = scen.get(bx, bz), bhd = Math.atan2(bz - pz, bx - px) + Math.PI / 2;
          for (const e of [-0.7, 0.7]) box(gb, bx + Math.cos(bhd) * e, y - 0.1, bz + Math.sin(bhd) * e, 0.1, 2.0, 0.1, bhd, woodD);
          box(gb, bx, y + 1.0, bz, 1.6, 0.9, 0.08, bhd, [0.56, 0.42, 0.28], wood); gable(gb, bx, y + 1.95, bz, 1.9, 0.5, 0.25, bhd, roof, roof); exclPush(bx, bz, 3); }
        for (const q of LD.bld || []) { const [x, z, l, wd, a] = q, y = Math.min(nrGround(x, z), nrGround(x + l / 2, z), nrGround(x - l / 2, z)), gh = scen.get(x, z);
          box(gh, x, y - 0.2, z, l, 2.6, wd, a, wood, woodD); gable(gh, x, y + 2.4, z, l + 0.4, wd + 0.5, 1.4, a, roof, wood); exclPush(x, z, Math.max(l, wd) / 2 + 3); }
        exclPush(px, pz, 12);
        out.marks = { 'Bebrynė': [px, pz] };
      }
    }

    /* ---- the start: a banner over the road on two masts at the line (no words), flags along the walls; a banner at the finish too ---- */
    for (const s0 of [sStart, sFin]) {
      const [x, z, h, i] = atS(s0, 0), gy = T.hy[i], g = scen.get(x, z), span = Math.max(T.bl[i], T.br[i]) + 1.2, nx = T.nx[i], nz = T.nz[i];
      for (const sd of [-1, 1]) box(g, x + nx * span * sd, gy - 0.3, z + nz * span * sd, 0.5, 7.6, 0.5, h, [0.86, 0.86, 0.84]);
      box(g, x, gy + 6.2, z, 0.3, 1.3, span * 2 - 0.6, h, [0.92, 0.9, 0.86], [0.99, 0.72, 0.04]);
      box(g, x, gy + 6.0, z, 0.32, 0.2, span * 2 - 0.4, h, [0.0, 0.42, 0.27]);
      exclPush(x, z, span + 4);
    }
    {
      const FL = [[0.95, 0.95, 0.93], [0.99, 0.72, 0.04], [0.0, 0.42, 0.27], [0.76, 0.15, 0.18], [0.2, 0.4, 0.7]];
      for (let d = -100; d < 130; d += 24) for (const side of [-1, 1]) {
        const ii = T.idx(sAt(d)), o = side * ((side > 0 ? T.br[ii] : T.bl[ii]) + 1.6), px = T.px[ii] + T.nx[ii] * o, pz = T.pz[ii] + T.nz[ii] * o, py = nrGround(px, pz), gg = scen.get(px, pz);
        CR.avoid(px, pz, 0.45);
        cyl(gg, px, py, pz, 0.06, 6, 5, [0.86, 0.86, 0.88]); API.flags.add(px, py + 5.6, pz, T.hd[ii], [FL[Math.floor(crH(d, side, 5) * FL.length)]], 1.2, 0.8);   // (waving: js/world-zastave.js)
      }
    }
    let nFans = 0;
    {   // few spectators (fewFans): at the start, by the picnic site, at the finish
      const runs = [[-100, 120, 2, 0.4], [dFin - 90, dFin + 20, 2, 0.35]];
      const at = { 'Bebrynė': [60, 1, 0.3] };
      for (const q of T.names) { const a = at[q.n]; if (a) runs.push([q.d - 40, q.d + a[0], a[1], a[2]]); }
      for (const [a, b, rows, dens] of runs) for (const side of [-1, 1]) for (let s0 = a; s0 < b; s0 += 30) {
        const s1 = Math.min(b, s0 + 30); nFans += crowdRun(CR, sAt(s0), sAt(s0) + (s1 - s0), side, { rows, dens, first: 1.0, excluded });
      }
    }

    /* ---- the trees: within 60 m of the road the pine forest (tall Scots pines, among them spruces where it is damper and birches at the
       edges), the young pines and birches in the cuttings, single birches and pines on the meadows; from 60 to 150 m simpler pines and
       spruces, so the forest closes round the road; the ground under the near crowns turns darker (G.cov) ---- */
    const tMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const WIND = { value: 0 }; out.dyn.wind = WIND;
    tMat.onBeforeCompile = (sh) => {
      sh.uniforms.uWind = WIND;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' +
        '#ifdef USE_INSTANCING\nfloat wPh = instanceMatrix[3].x * 0.07 + instanceMatrix[3].z * 0.05;\n#else\nfloat wPh = 0.0;\n#endif\n' +
        'float wK = position.y * position.y * 0.012;\ntransformed.x += wK * sin( uWind * 0.9 + wPh );\ntransformed.z += wK * 0.6 * sin( uWind * 0.7 + wPh * 1.7 );');
    };
    tMat.customProgramCacheKey = () => 'elTreeWind';
    const TK = [0, 1, 2, 3].map(k => new IChunks(elTreeGeo(k), tMat, 256)), TF = [4, 5].map(k => new IChunks(elTreeGeo(k), tMat, 512));
    let nTrees = 0, nFar = 0;
    const NEAR = 60, FAR = 150;
    {
      const Lt = NRC * 32, maxT = Math.round(24000 * (opts.density || 1)), maxF = Math.round(14000 * (opts.density || 1));
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt; zz += 5.0) for (let xx = xa; xx < xa + Lt; xx += 5.0) {
          const x = xx + (crH(xx, zz, 22) - 0.5) * 4.2, z = zz + (crH(xx, zz, 23) - 0.5) * 4.2, rd = nrDist(x, z);
          if (rd > NEAR) continue;
          const cl = nrLC(x, z), h1 = crH(x, z, 24);
          const p = cl === 1 ? 0.7 : cl === 2 ? 0.45 : cl === 3 ? 0.03 : 0.04;
          if (h1 > p || nTrees >= maxT) continue;
          const nn = nrNear(x, z), ni = nn.i, ndd = nn.dd; if (ni >= 0 && ndd < 3.2) continue;
          if (excluded(x, z)) continue;
          const hq = crH(x, z, 25), hs = crH(x, z, 26), cv = 0.88 + crH(x, z, 27) * 0.24, col = [cv * (0.95 + hq * 0.1), cv, cv * (0.94 + hs * 0.1)];
          let sp;
          if (cl === 1) sp = hs < 0.68 ? 0 : hs < 0.88 ? 1 : 2;
          else if (cl === 2) sp = hs < 0.6 ? 3 : hs < 0.85 ? 2 : 0;
          else sp = hs < 0.5 ? 2 : 0;
          const hgt = sp === 0 ? 17 + hq * 8 : sp === 1 ? 14 + hq * 8 : sp === 2 ? 10 + hq * 7 : 2.5 + hq * 3;
          const wid = sp === 0 ? hgt * (0.34 + hs * 0.08) : sp === 1 ? hgt * 0.42 : sp === 2 ? hgt * 0.48 : hgt * 0.9;
          if (ni >= 0 && ndd < 3 + wid * 0.3 && sp !== 3) continue;   // (no crown over the barriers)
          TK[sp].add(x, nrGround(x, z) - 0.1, z, crH(x, z, 21) * TAU, wid, hgt, col);
          nrShade(x, z, wid * (sp === 0 ? 0.32 : 0.4), 1); nTrees++;
        }
        for (let zz = za; zz < za + Lt; zz += 7.5) for (let xx = xa; xx < xa + Lt; xx += 7.5) {   // (beyond 60 m)
          const x = xx + (crH(xx, zz, 32) - 0.5) * 6.4, z = zz + (crH(xx, zz, 33) - 0.5) * 6.4, rd = nrDist(x, z);
          if (rd <= NEAR || rd > FAR || nFar >= maxF) continue;
          const cl = nrLC(x, z); if (cl !== 1 && cl !== 2) continue;
          if (crH(x, z, 34) > (cl === 1 ? 0.75 : 0.35) || excluded(x, z)) continue;
          const hq = crH(x, z, 35), sp = crH(x, z, 36) < 0.78 ? 0 : 1, hgt = (cl === 2 ? 9 : 17) + hq * 7, cv = 0.86 + crH(x, z, 37) * 0.22;
          TF[sp].add(x, nrGround(x, z) - 0.1, z, crH(x, z, 31) * TAU, hgt * (sp ? 0.42 : 0.36), hgt, [cv, cv, cv]); nFar++;
        }
      }
    }
    for (const t of TK) t.addTo(root, true);
    for (const t of TF) t.addTo(root, false);

    /* ---- the far land beyond the corridor (200 m cells): the forest's dark green, the fields and meadows paler; a little lower so its edge
       hides under the near tiles ---- */
    {
      const F = LD.far, bin = atob(F.b64), n = F.n, H = (i, j) => F.lo + bin.charCodeAt(clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)) * F.step, gf = new GB();
      const fvn = valueNoise2(3131, 7);
      const colF = (x, z) => { const ci = Math.floor(x / 200), cj = Math.floor(z / 200), k = 0.9 + crH(ci, cj, 3) * 0.14, fld = sstep(0.62, 0.75, fvn(x / 200, z / 200));
        return [lerp(0.24, 0.62, fld) * k, lerp(0.32, 0.66, fld) * k, lerp(0.18, 0.36, fld) * k]; };
      const inner = (x, z) => x > P.x0 + 200 && x < P.x1 - 200 && z > P.z0 + 200 && z < P.z1 - 200 && nrDist(x, z) < 560;
      for (let j = 0; j + 1 < n; j++) for (let i = 0; i + 1 < n; i++) {
        const x = F.x0 + (i + 1) * F.cell, z = F.z0 + (j + 1) * F.cell; if (inner(x, z)) continue;
        const q = (a, b) => { const xx = F.x0 + (a + 0.5) * F.cell, zz = F.z0 + (b + 0.5) * F.cell; return [xx, H(a, b) - (inner(xx, zz) ? 14 : 2.5), zz]; };
        const A = q(i, j), B2 = q(i + 1, j), C = q(i + 1, j + 1), Dd = q(i, j + 1);
        gf.quadUp(A, Dd, C, B2, [colF(A[0], A[2]), colF(Dd[0], Dd[2]), colF(C[0], C[2]), colF(B2[0], B2[2])]);
      }
      const fm = addM(gf, matV); if (fm) fm.castShadow = false;
    }

    /* ---- the terrain tiles and the verges (256 m chunks), coloured now: the shade under the trees ---- */
    let nTiles = 0;
    {
      const grp = new THREE.Group(); root.add(grp); out.ground = grp;
      for (let k = 0; k < tiles.length; k += 3) { const m = new THREE.Mesh(nrTileGeo(tiles[k], tiles[k + 1], tiles[k + 2] === 1 ? 1 : 4), gMat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m); nTiles++; }
      const vg = [0.92, 0.82, 0.6], vw = [0.96, 0.86, 0.64];
      for (let c0 = 0; c0 < N - 1; c0 += RC) {
        const gv = new RB(true), pv = [-1, -1];
        for (let i = c0; i <= Math.min(c0 + RC, N - 1); i++) {
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, vr = vergeRow(i, side), pts = vr.map(([o, h]) => Pt(i, side * o, h)), cols = vr.map(([o], k) => { const p = pts[k]; if (k === 0) return vw; if (k < 3) return vg; const gc2 = API.nrGCol(p[0], p[2]); return k === 3 ? [lerp(vg[0], gc2[0], 0.5), lerp(vg[1], gc2[1], 0.5), lerp(vg[2], gc2[2], 0.5)] : gc2; });
            const ordered = side > 0 ? { p: pts, c: cols } : { p: pts.slice().reverse(), c: cols.slice().reverse() };
            const rv = gv.row(ordered.p, ordered.c, ordered.p.map(p => [p[0] / 14, -p[2] / 14]));
            if (pv[si] >= 0) gv.link(pv[si], rv, 0, 4); pv[si] = rv;
          }
        }
        addM(gv, gMat);
      }
      G.col = G.cov = P.edge = null;   // (build only)
    }

    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    scen.addTo(sceneryGroup, matV, true, true);
    crowdFinish(CR, root, out);
    if (World.ext && World.ext.goreRob) World.ext.goreRob({ excluded, root, out }, 'elektrenai', { gH: nrGround, slope: API.nrSlope, lc: nrLC, near: nrNear });   // (the roadside ground for the chase camera: js/world-chase-bt*.js)
    out.stats = { tiles: nTiles, trees: nTrees, far: nFar, water: nWater, culverts: nCulv, pond: nPond, side: nSide, fans: nFans };   // (read by the tests)
    return out;
  }

  World.ext.elektrenai = (scene, tex, opts) => buildEl(scene, tex, opts);
})();
