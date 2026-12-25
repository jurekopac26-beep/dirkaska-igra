/* =========================================================================
   WORLD — Hatubuilico (theme 'hatubuilico'): the steep earth-and-stone road from the ridge above the Hatubuilico valley down to the village
   and on up toward Ramelau, in the mountains of Ainaro, Timor-Leste (docs/proge/hatubuilico.md). Its own builder (World.ext.hatubuilico) in a
   file of its own, on World's shared corridor helpers (World.api: nrPrep's terrain from the track's dem and land cover) and the scenery data
   of js/data/hatubuilico.js (OpenStreetMap ODbL, Copernicus GLO-30 © DLR/Airbus/ESA, ESA WorldCover CC BY 4.0, Meta/WRI canopy CC BY 4.0).
   The character, from the sources: a narrow mountain road of pale crushed limestone over the red-brown earth, its two wheel tracks worn into
   the red soil; the open eucalyptus woods of the Ramelau slopes (tall trees with pale smooth trunks and thin grey-green crowns, high above
   the dry grass) and the shrub between; the village of Hatubuilico in the valley (OSM's buildings: small whitewashed and pastel houses under
   corrugated zinc, the round thatched huts among them), its white church (OSM's outline) and the painted tiled tombs of the cemetery; the
   stream crossing the road in a shallow crossing and the short concrete bridge with its low parapets. The drop: where the valley side falls away (from
   the heights) a galvanised guardrail on posts, elsewhere a low bank of the red earth and limestone; the walls of Core keep every car on the
   road (falling over the edge is Killarney's alone). The detail within ~60 m of the road; beyond, the terrain from the heights and the far
   land of the Ramelau range. Only geographic and plain names (no people, events, firms or brands).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const {
    AB, Chunks, GB, IChunks, NRC, RB, TAU, aPuff, aTrunk, atSf, box, clamp, cone, crH, crowdCtx, crowdFinish, crowdRun, cyl, gable, inPoly, lerp,
    nrDem, nrDist, nrGround, nrLC, nrLump, nrNear, nrPrep, nrShade, nrTileGeo, nrTileOn, rng, sstep, valueNoise2, vary
  } = API;
  let T;   // (World's, for the build under way)
  API.sync.push(() => { ({ T } = API); });
  const flat2 = (a) => { const p = []; for (let k = 0; k + 1 < a.length; k += 2) p.push([a[k], a[k + 1]]); return p; };

  // ---- the ground under the vertex colours (256 px = 12 m, tileable): dry grass blades in tufts over the red earth showing between ----
  function hbGroundTex() {
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(8811), img = x.createImageData(S, S), d = img.data;
    const n1 = valueNoise2(8812, 28), n2 = valueNoise2(8813, 6), wr = (f, i, j) => { const u = i / S, v = j / S; return f(i, j) * (1 - u) * (1 - v) + f(i - S, j) * u * (1 - v) + f(i, j - S) * (1 - u) * v + f(i - S, j - S) * u * v; };
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = (j * S + i) * 4, e = wr(n1, i, j), k = 0.82 + e * 0.12 + wr(n2, i, j) * 0.1 + (r() - 0.5) * 0.1, soil = sstep(0.62, 0.8, e) * 0.5;
      d[o] = Math.min(255, lerp(208, 214, soil) * k); d[o + 1] = Math.min(255, lerp(200, 168, soil) * k); d[o + 2] = Math.min(255, lerp(160, 138, soil) * k); d[o + 3] = 255; }
    x.putImageData(img, 0, 0);
    for (let k = 0; k < 1300; k++) { const px = r() * S, py = r() * S, g = 150 + r() * 70; x.strokeStyle = `rgba(${g + 14},${g + 4},${g - 50},0.3)`; x.lineWidth = 1; x.beginPath(); x.moveTo(px, py); x.lineTo(px + (r() - 0.5) * 5, py - 3 - r() * 6); x.stroke(); }
    for (let k = 0; k < 360; k++) { const px = r() * S, py = r() * S, g = 120 + r() * 40; x.fillStyle = `rgba(${g + 40},${g - 10},${g - 30},0.3)`; x.fillRect(px, py, 1 + r() * 2.5, 1 + r() * 2); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }

  // ---- the plants (unit height 1, instanced, AB's soft look): 0 a tall eucalyptus (a straight pale trunk, a thin high crown of loose
  // grey-green clumps), 1 an older eucalyptus (a leaning trunk forking, a broader flat crown), 2 a shrub of the slopes (a low dense clump) ----
  function hbTreeGeo(kind) {
    const b = new AB(), R = rng(8820 + kind), sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
    if (kind === 0) {
      aTrunk(b, 0, -0.02, 0, 0.02, 0.8, 5, [0.78, 0.74, 0.66], 0.011);
      const cs = [0.36, 0.42, 0.3];
      aPuff(b, 0.02, 0.86, 0, 0.15, 0.85, cs, R, 0.4, 0.62, 1.25); aPuff(b, -0.09, 0.74, 0.05, 0.12, 0.8, sh(cs, 1.07), R, 0.4, 0.62, 1.25, -0.3);
      aPuff(b, 0.1, 0.7, -0.06, 0.11, 0.8, sh(cs, 0.94), R, 0.4, 0.62, 1.25, -0.3); aPuff(b, 0, 0.6, 0.1, 0.09, 0.8, sh(cs, 1.02), R, 0.4, 0.62, 1.25, -0.3);
    } else if (kind === 1) {
      aTrunk(b, 0, -0.02, 0, 0.03, 0.5, 5, [0.66, 0.6, 0.52], 0.022);
      aTrunk(b, 0.03, 0.46, 0, 0.02, 0.26, 4, [0.72, 0.68, 0.6], 0.012); aTrunk(b, -0.04, 0.46, 0.02, 0.018, 0.22, 4, [0.72, 0.68, 0.6], 0.01);
      const cs = [0.33, 0.4, 0.27];
      aPuff(b, 0.12, 0.76, 0, 0.22, 0.55, cs, R, 0.4, 0.6, 1.25); aPuff(b, -0.14, 0.72, 0.06, 0.2, 0.55, sh(cs, 1.08), R, 0.4, 0.6, 1.25, -0.3);
      aPuff(b, 0, 0.82, -0.12, 0.18, 0.5, sh(cs, 0.95), R, 0.4, 0.6, 1.25, -0.3);
    } else {
      aTrunk(b, 0, -0.02, 0, 0.05, 0.3, 4, [0.4, 0.34, 0.26], 0.03);
      const cs = [0.32, 0.4, 0.2];
      aPuff(b, 0, 0.45, 0, 0.5, 0.8, cs, R, 0.4, 0.6, 1.3); aPuff(b, 0.28, 0.36, 0.12, 0.32, 0.8, sh(cs, 1.1), R, 0.4, 0.6, 1.3, -0.3);
      aPuff(b, -0.26, 0.38, -0.1, 0.3, 0.8, sh(cs, 0.92), R, 0.4, 0.6, 1.3, -0.3);
    }
    const geo = b.geometry(); geo.computeBoundingSphere(); return geo;
  }

  function buildHatubuilico(scene, tex, opts) {
    const R = rng(8810), N = T.N, ds = T.ds, sStart = T.startS, sFin = T.finishS, iE = N - 1, def = T.def, L = T.len, LD = HB_DATA;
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
    const W1 = [1, 1, 1], barAt = (i, side) => (side > 0 ? T.br[i] : T.bl[i]);
    /* where two arms of a hairpin come close, each arm's own strip (gravel, verge, bank, rail) ends on the line half way between them: lim = how far
       out from the road's middle that line is (99 = no other arm within reach), limJ = the other arm's sample there. Only what is drawn: the driving is Core's */
    const lim = [new Float32Array(N).fill(99), new Float32Array(N).fill(99)], limJ = [new Int32Array(N).fill(-1), new Int32Array(N).fill(-1)];
    {
      const HW = Math.round(300 / ds), near = (i, o) => { const x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o; let m = 1e18, mj = i; for (let j = Math.max(0, i - HW); j <= Math.min(iE, i + HW); j++) { const q = (T.px[j] - x) ** 2 + (T.pz[j] - z) ** 2; if (q < m) { m = q; mj = j; } } return [Math.sqrt(m), mj]; };
      for (let i = 0; i < N; i++) for (const side of [-1, 1]) {
        const si = side > 0 ? 1 : 0, far = barAt(i, side) + 4.2, own = (o) => near(i, side * o)[0] > o - 0.12; if (own(far)) continue;
        let a = 0.5, b = far; for (let k = 0; k < 9; k++) { const m = (a + b) / 2; if (own(m)) a = m; else b = m; }
        lim[si][i] = a; limJ[si][i] = near(i, side * b)[1];
      }
    }
    // both arms meet on that line at their mean height: armY = how far that is above the road's own, tilt = the share of it at the offset o (the last 1.5 m)
    const limAt = (i, side) => lim[side > 0 ? 1 : 0][i], armY = (i, side) => { const j = limJ[side > 0 ? 1 : 0][i]; return j < 0 ? 0 : (T.hy[j] - T.hy[i]) / 2; };
    const tilt = (i, o) => { const side = o < 0 ? -1 : 1, l = limAt(i, side); return l >= 99 ? 0 : armY(i, side) * sstep(l - 1.5, l, Math.abs(o)); };
    /* the terrain's 8 m cells are coarser than the step between the arms: its points next to the lower arm stay below that arm's road, so that no cell
       pokes up through it (only on the side of the other arm; elsewhere the ground is as it was) */
    const low = []; for (let i = 0; i < N; i++) for (const side of [-1, 1]) { const j = limJ[side > 0 ? 1 : 0][i]; if (j >= 0 && T.hy[i] < T.hy[j] - 0.05) low.push([i, side, 5 * sstep(barAt(i, side) + 1.2, barAt(i, side) + 4.2, limAt(i, side))]); }
    P.pad = (x, z, h) => {
      for (const [i, side, up] of low) {
        const dx = x - T.px[i], dz = z - T.pz[i], q = dx * dx + dz * dz, r = T.wAt(i) + 8; if (q > r * r || (dx * T.nx[i] + dz * T.nz[i]) * side < -T.wAt(i)) continue;
        h = Math.min(h, T.hy[i] - 0.4 + up);   // (up: fades out where the arms part)
      }
      return h;
    };
    const barV = (i, side) => { const b = barAt(i, side), l = limAt(i, side); return l > b + 0.4 ? b : l > b - 1.5 ? l - 0.4 : 0; };   // (the bank or rail as drawn; 0 = none, the other arm is there)
    const bermOn = [-1, 1].map(side => {   // the earth bank only where its whole width fits before the other arm, and no short leftover pieces in the inside corners
      const on = new Uint8Array(N); for (let i = 0; i < N; i++) on[i] = limAt(i, side) > barAt(i, side) + 1.7 ? 1 : 0;
      for (let i = 0; i < N;) { if (!on[i]) { i++; continue; } let e = i; while (e < N && on[e]) e++; if ((e - i) * ds < 24) on.fill(0, i, e); i = e; }
      return on;
    });
    const eh = new Map(), EHC = 32;   // (what keeps the plants off: the houses, the church, the tombs, the crowds, the start; hashed circles)
    const exclPush = (x, z, r) => { const e = { x, z, r }; for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let Lc = eh.get(k); if (!Lc) eh.set(k, Lc = []); Lc.push(e); } };
    const excluded = (x, z) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; for (const e of Lc) if ((x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; return false; };
    const brS = LD.bridge, onBridge = (i) => { const s = i * ds; return s > brS[0] - 2 && s < brS[1] + 2; };

    // the ground's colours (the dry season in the Ramelau hills): dry grass in olive and straw, greener in the hollows; the red-brown earth
    // where the slopes steepen and in the cuts beside the road; the village's trodden earth; the leaf litter under the eucalyptus crowns
    P.colFn = (x, z, ny, dd, cov, o) => {
      const m = P.n3(x, z), q = P.n4(x, z), cl = nrLC(x, z);
      let r = 0.74 + (m - 0.5) * 0.14, g = 0.7 + (m - 0.5) * 0.1 + (q - 0.5) * 0.05, b = 0.42 + (q - 0.5) * 0.06;
      const straw = sstep(0.5, 0.82, P.n2(x, z)) * 0.55; r = lerp(r, 0.92, straw); g = lerp(g, 0.8, straw); b = lerp(b, 0.52, straw);
      const lush = sstep(0.62, 0.86, P.n7(x, z)) * 0.4; r = lerp(r, 0.56, lush); g = lerp(g, 0.64, lush); b = lerp(b, 0.34, lush);
      const red = Math.max(sstep(0.9, 0.7, ny) * 0.85, cl === 3 ? 0.35 + q * 0.2 : 0);
      r = lerp(r, 0.7 + q * 0.06, red); g = lerp(g, 0.46 + q * 0.04, red); b = lerp(b, 0.32 + q * 0.03, red);
      const cv = clamp(cov, 0, 1) * 0.7; r = lerp(r, 0.64, cv); g = lerp(g, 0.54, cv); b = lerp(b, 0.4, cv);
      if (dd < 3.5) { const t = sstep(3.5, 0.4, dd) * 0.5; r = lerp(r, 0.74, t); g = lerp(g, 0.6, t); b = lerp(b, 0.46, t); }
      o[0] = r; o[1] = g; o[2] = b; return o; };
    const gMat = new THREE.MeshLambertMaterial({ map: ownTex(hbGroundTex()), vertexColors: true });
    const tiles = [];
    for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) { const on = nrTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; tiles.push(ti, tj, on); }

    /* ---- the stream crossing (OSM's stream across the road): where it is, in the track's samples ---- */
    const fordI = LD.fords.map(s => T.idx(clamp(s, 0, L - 0.01)));
    const fordW = (i) => { let k = 0; for (const f of fordI) k = Math.max(k, sstep(9, 2, Math.abs(i - f) * ds)); return k; };
    /* OSM's streams as smooth lines: a point every ~1 m by the road, ~3 m farther out, their corners rounded (the ends stay where they are);
       streamD = how far a point is from the stream at a ford (99 = none near): the wet road follows the water */
    const STREAMS = LD.water.map(flat2).map((line) => {
      const p = []; for (let k = 0; k + 1 < line.length; k++) { const [ax, az] = line[k], [bx, bz] = line[k + 1], n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az))); for (let q = 0; q < n; q++) p.push([ax + (bx - ax) * q / n, az + (bz - az) * q / n]); }
      p.push(line[line.length - 1]);
      const s = p.map((_, k) => { const h = Math.min(6, k, p.length - 1 - k); let x = 0, z = 0; for (let q = -h; q <= h; q++) { x += p[k + q][0]; z += p[k + q][1]; } return [x / (2 * h + 1), z / (2 * h + 1)]; });
      return s.filter(([x, z], k) => k === 0 || k === s.length - 1 || k % 3 === 0 || nrDist(x, z) < 22);
    });
    const FORDP = fordI.map(f => { const o = []; for (const s of STREAMS) for (const q of s) if (Math.hypot(q[0] - T.px[f], q[1] - T.pz[f]) < 34) o.push(q); return o; });
    const streamD = (i, x, z) => { let m = 99; fordI.forEach((f, k) => { if (Math.abs(i - f) * ds < 24) for (const q of FORDP[k]) m = Math.min(m, Math.hypot(q[0] - x, q[1] - z)); }); return m; };

    /* ---- the road: pale crushed limestone over the red earth; the two wheel tracks worn darker and redder, the crown and the edges loose
       and pale, the edges ragged; damp at the stream crossing, plain grey concrete on the bridge. No painted lines; chequered lines at start and finish ---- */
    const rMat = new THREE.MeshPhongMaterial({ map: tex.makadam, bumpMap: tex.makadamBump, bumpScale: 0.05, shininess: 5, specular: 0x15130f, vertexColors: true });
    out.asphaltMat = rMat;
    const RC = 128, tileL = 6, NO = 13, secT = new Float32Array(N);
    for (let i0 = 0, k = 0; i0 < N; k++) { const n = 25 + Math.floor(crH(k, 3, 91) * 55), t = 0.92 + crH(k, 5, 91) * 0.12; for (let i = i0; i < Math.min(N, i0 + n); i++) secT[i] = t; i0 += n; }
    const edgeW = (i, side, w) => w + 0.32 * Math.sin(i * 0.37 + side * 1.1) * Math.sin(i * 0.091 + side * 2.3) + 0.12 * Math.sin(i * 1.31 + side * 0.5);
    const shadeR = (i, o, w) => {
      if (onBridge(i)) return [0.86, 0.86, 0.84];
      const rl = T.rl[i] || 0, rut = Math.exp(-((o - rl - 0.8) ** 2) / 0.3) + Math.exp(-((o - rl + 0.8) ** 2) / 0.3), wet = sstep(4.6, 1.2, streamD(i, T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o));
      let k = (0.98 - 0.1 * rut + 0.06 * sstep(w * 0.6, w, Math.abs(o))) * secT[i] * (1 - 0.3 * wet);
      const ptc = crH(Math.floor(i / 6), Math.floor((o + 6) / 2), 92); if (ptc < 0.12) k *= 0.92; else if (ptc > 0.92) k *= 1.05;
      const rd = rut * 0.5 + 0.12;   // (the red earth through the gravel, most in the wheel tracks)
      return [k * lerp(1.0, 1.04, rd), k * lerp(0.98, 0.84, rd), k * lerp(0.9, 0.72, rd)];
    };
    for (let c0 = 0; c0 < N - 1; c0 += RC) {
      const gr = new RB(true); let pr = -1;
      for (let i = c0; i <= Math.min(c0 + RC, N - 1); i++) {
        const w = T.wAt(i), offs = [], v = i * ds / tileL, wl = Math.min(w, limAt(i, -1)), wr = Math.min(w, limAt(i, 1));
        for (let k = 0; k < NO; k++) offs.push(-wl + (wl + wr) * k / (NO - 1));
        const po = offs.map((o, k) => (onBridge(i) ? o : k === 0 ? -Math.min(edgeW(i, -1, w), limAt(i, -1)) : k === NO - 1 ? Math.min(edgeW(i, 1, w), limAt(i, 1)) : o));
        const r = gr.row(po.map(o => Pt(i, o, 0.02 + tilt(i, o))), offs.map(o => shadeR(i, o, w)), po.map(o => [(o + w) / tileL, v])); if (pr >= 0) gr.link(pr, r, 0, NO - 1); pr = r;
      }
      addM(gr, rMat);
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

    /* ---- grey stones at the stream's banks on both sides of the ford (the water itself comes after the verges, which it runs over) ---- */
    const scen = new Chunks(256), LIME = [[0.78, 0.76, 0.7], [0.7, 0.68, 0.63], [0.84, 0.82, 0.76], [0.64, 0.6, 0.55]];
    {
      for (const [n, f] of fordI.entries()) {
        const run = FORDP[n], off = (q) => Math.abs((q[0] - T.px[f]) * T.nx[f] + (q[1] - T.pz[f]) * T.nz[f]);
        let mid = 0; run.forEach((q, k) => { if (off(q) < off(run[mid])) mid = k; });
        for (const side of [-1, 1]) for (let k = 0; k < 8; k++) {
          const a = R() - 0.5, b = R(); let q = mid; while (q > 0 && q < run.length - 1 && nrDist(run[q][0], run[q][1]) < T.wAt(f) + 1) q += side;
          q = clamp(q + side * Math.round(b * 7), 1, Math.max(1, run.length - 2)); const [x0, z0] = run[q - 1] || run[q], [x1, z1] = run[q + 1] || run[q], l = Math.hypot(x1 - x0, z1 - z0) || 1, o = (a < 0 ? -1 : 1) * (1.15 + Math.abs(a) * 2);
          let x = run[q][0] - (z1 - z0) / l * o, z = run[q][1] + (x1 - x0) / l * o; if (nrDist(x, z) < T.wAt(f) + 0.7) { x = 2 * run[q][0] - x; z = 2 * run[q][1] - z; }
          nrLump(scen.get(x, z), x, nrGround(x, z) - 0.12, z, 0.18 + R() * 0.32, 0.55, vary(LIME[k % 4], R, 0.05), R, 0.25);
        }
      }
    }

    /* ---- the drop: for every sample how far the ground falls away past each barrier (6 and 16 m out); a side that falls more than 3 m, and
       2 m more than the other, is the valley side (smoothed over ±10 m, runs of 30 m at least). There a galvanised W-beam guardrail on posts;
       elsewhere a low bank of the red earth with limestone in it. On the bridge low concrete parapets instead ---- */
    const dropS = [new Uint8Array(N), new Uint8Array(N)];
    {
      const raw = [new Uint8Array(N), new Uint8Array(N)], fall = (i, side) => { const b = barAt(i, side), p6 = Pt(i, side * (b + 6), 0), p16 = Pt(i, side * (b + 16), 0); return T.hy[i] - Math.min(nrDem(p6[0], p6[2]), nrDem(p16[0], p16[2])); };
      for (let i = 0; i < N; i++) { const fl = fall(i, -1), fr = fall(i, 1); if (fl > 3 && fl > fr + 2) raw[0][i] = 1; if (fr > 3 && fr > fl + 2) raw[1][i] = 1; }
      const hw = Math.max(1, Math.round(10 / ds)), minRun = Math.round(30 / ds);
      for (let s = 0; s < 2; s++) {
        for (let i = 0; i < N; i++) { let a = 0, n = 0; for (let k = Math.max(0, i - hw); k <= Math.min(iE, i + hw); k++) { a += raw[s][k]; n++; } dropS[s][i] = a * 2 > n ? 1 : 0; }
        for (let i = 0; i < N;) { if (!dropS[s][i]) { i++; continue; } let j = i; while (j < N && dropS[s][j]) j++; if (j - i < minRun) dropS[s].fill(0, i, j); i = j; }
      }
    }
    const railAt = (i, side) => dropS[side > 0 ? 1 : 0][i] === 1 && !onBridge(i);
    const startArea = (i) => { const d = dS(i * ds); return d < 60 || (d > dFin - 50 && d < dFin + 40); };
    const GALV = [0.72, 0.74, 0.76], GALVD = [0.58, 0.6, 0.62], CONC = [0.8, 0.79, 0.75], CONCT = [0.88, 0.87, 0.83];
    const railMat = new THREE.MeshPhongMaterial({ vertexColors: true, side: THREE.DoubleSide, shininess: 30, specular: 0x404448 });
    const bermMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const BERM = [0.62, 0.42, 0.3], BERMT = [0.7, 0.56, 0.42];
    const NEARW = STREAMS.flat().filter(([x, z]) => nrDist(x, z) < 24);
    const bermDip = (i, side, bar) => { const x = T.px[i] + T.nx[i] * side * (bar + 0.5), z = T.pz[i] + T.nz[i] * side * (bar + 0.5); let m = 99; for (const q of NEARW) m = Math.min(m, Math.hypot(q[0] - x, q[1] - z)); return sstep(4, 2, m); };   // (the bank is open where a stream runs through it)
    const bermRow = (gr, i, side) => {
      const bar = barV(i, side), dip = 1 - bermDip(i, side, bar), hN = (0.32 + 0.36 * crH(i >> 2, side, 93)) * dip - 0.25 * (1 - dip), tone = 0.92 + crH(i >> 3, side, 94) * 0.14;
      let p = [Pt(i, side * (bar - 0.45), -0.08), Pt(i, side * (bar + 0.05), hN), Pt(i, side * (bar + 0.7), hN * 0.85), Pt(i, side * (bar + 1.6), -0.3)];
      let c = [BERM.map(v => v * tone), BERMT.map(v => v * tone), BERMT.map(v => v * tone * 0.96), BERM.map(v => v * tone * 0.9)];
      if (side < 0) { p = p.reverse(); c = c.reverse(); }
      return gr.row(p, c);
    };
    const RAILP = [[0, 0.46], [0.06, 0.53], [0.01, 0.61], [0.06, 0.69], [0, 0.76]];
    const railRow = (gr, i, side) => {
      const bar = barV(i, side); let p = RAILP.map(([o, h]) => Pt(i, side * (bar + 0.05 + o), h)), c = RAILP.map((_, k) => (k % 2 ? GALVD : GALV));
      if (side < 0) { p = p.reverse(); c = c.reverse(); }
      return gr.row(p, c);
    };
    const PARP = [[-0.05, -0.2], [-0.05, 0.6], [0.3, 0.62], [0.3, -0.6]];
    const parRow = (gr, i, side) => {
      const bar = barAt(i, side); let p = PARP.map(([o, h]) => Pt(i, side * (bar + o), h)), c = [CONC, CONCT, CONCT, CONC];
      if (side < 0) { p = p.reverse(); c = c.reverse(); }
      return gr.row(p, c);
    };
    let nRail = 0;
    for (let c0 = 0; c0 < N - 1; c0 += RC) {
      const gb = new RB(), grl = new RB(), gpp = new RB();
      for (const side of [-1, 1]) {
        let pb = -1, prl = -1, pp = -1;
        for (let i = c0; i <= Math.min(c0 + RC, N - 1); i++) {
          if (onBridge(i)) { const r = parRow(gpp, i, side); if (pp >= 0) gpp.link(pp, r, 0, 3); pp = r; pb = prl = -1; continue; } else pp = -1;
          if (!barV(i, side)) { pb = prl = -1; continue; }
          const rail = railAt(i, side);
          if (rail) { const r = railRow(grl, i, side); if (prl >= 0) grl.link(prl, r, 0, 4); prl = r; } else prl = -1;
          if ((!rail || startArea(i)) && bermOn[side > 0 ? 1 : 0][i]) { const r = bermRow(gb, i, side); if (pb >= 0) gb.link(pb, r, 0, 3); pb = r; } else pb = -1;
        }
      }
      addM(gb, bermMat, true); addM(grl, railMat, true); addM(gpp, bermMat, true);
    }
    for (const side of [-1, 1]) for (let d = -sStart + 2; d < L - sStart - 2; d += 4) {   // the guardrail's posts (every 4 m), a limestone block in the bank now and then
      const i = T.idx(sAt(d)), bar = barV(i, side); if (onBridge(i) || !bar) continue;
      if (railAt(i, side)) { const o = side * (bar + 0.22), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o; box(scen.get(x, z), x, T.hy[i] - 0.3, z, 0.1, 1.12, 0.16, T.hd[i], GALVD, GALV); nRail++; }
      else if (crH(d, side, 95) < 0.12 && bermOn[side > 0 ? 1 : 0][i]) { const o = side * (bar + 0.5 + crH(d, side, 96)), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, r0 = 0.4 + crH(d, side, 97) * 0.45; nrLump(scen.get(x, z), x, T.hy[i] - r0 * 0.25, z, r0, 0.7, vary(LIME[Math.floor(crH(d, side, 98) * 4)], R, 0.05), R, 0.3); }
    }
    out.rail = nRail;
    for (const [i, dir] of [[0, -1], [iE, 1]]) {   // (the barrier across the road at each end: Core's invisible end walls made visible) a wall of limestone blocks
      const eX = T.px[i] + T.tx[i] * 1.2 * dir, eZ = T.pz[i] + T.tz[i] * 1.2 * dir;
      for (let o = -T.bl[i]; o <= T.br[i]; o += 1.4) { const bx = eX + T.nx[i] * o, bz = eZ + T.nz[i] * o; nrLump(scen.get(bx, bz), bx, T.hy[i] + 0.1, bz, 0.8 + crH(o, i, 99) * 0.3, 0.8, vary(LIME[Math.floor(crH(o, i, 100) * 4)], R, 0.05), R, 0.2); }
    }

    /* ---- the verges between the gravel, the barriers and the terrain (lifted onto the ground where it rises) ---- */
    const vergeRow = (i, side) => {
      const w = T.wAt(i), bar = barAt(i, side), y = T.hy[i], lift = (o, h) => { const q = side * o, g = nrGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) + 0.06 - y; return [o, Math.max(h, g)]; };
      const l = limAt(i, side);
      if (l >= 99) return [[w, 0.0], [w + 0.7, -0.05], lift(Math.max(w + 1.1, bar - 0.5), -0.1), lift(bar + 2.6, -0.25), lift(bar + 4.2, -0.45)];
      // between the two arms: level past the bank or the rail, then an even earth slope down (or up) to the line where both meet at their mean height
      const m = armY(i, side); if (l <= w + 0.2) return [0, 0, 0, 0, 0].map(() => [l, m]);
      const bv = barV(i, side), a = clamp(bv ? bv + 0.3 : w, w + 0.1, l - 0.1), far = bar + 4.2, e = lift(l, -0.45)[1];
      const h = lerp(l > w + 1 ? Math.max(m, lift(l, -99)[1]) : m, e, sstep(far - 2.4, far, l)), ya = lift(a, -0.1)[1];
      return [[w, tilt(i, side * w)], [Math.min(w + 0.7, a), -0.05 + tilt(i, side * Math.min(w + 0.7, a))], [a, ya], [(a + l) / 2, lift((a + l) / 2, (ya + h) / 2)[1]], [l, h]];
    };

    /* ---- the water: OSM's streams near the road, each in one piece: a ribbon on the ground, over the verge and, at the ford, as a wider and
       shallower sheet over the road; across it damp earth, the shallow edge, the middle, all fading out to the sides (vertex alpha) ---- */
    {
      const wMat = new THREE.MeshPhongMaterial({ vertexColors: true, transparent: true, shininess: 60, specular: 0x3c423e, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
      /* the verges' triangles near the streams, as they are drawn below (rows a sample apart: between two rows, and where rows cross inside a
         bend, the drawn surface is up to ~0.2 m above the cross-section's own height), by 2 m squares */
      const VT = new Map(), sq = (v) => Math.floor(v / 2), wet = new Set();
      for (const p of STREAMS) for (const [x, z] of p) if (nrDist(x, z) < 34) for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) wet.add((sq(x) + a) + ',' + (sq(z) + b));
      const vTri = (a, b, c) => {
        for (let i = sq(Math.min(a[0], b[0], c[0])); i <= sq(Math.max(a[0], b[0], c[0])); i++) for (let j = sq(Math.min(a[2], b[2], c[2])); j <= sq(Math.max(a[2], b[2], c[2])); j++) {
          const k = i + ',' + j; if (!wet.has(k)) continue; const l = VT.get(k); if (l) l.push([a, b, c]); else VT.set(k, [[a, b, c]]);
        }
      };
      for (const side of [-1, 1]) {
        let pv = null;
        for (let i = 0; i < N; i++) {
          if (onBridge(i)) { pv = null; continue; }
          const v = vergeRow(i, side).map(([o, h]) => Pt(i, side * o, h)); if (side < 0) v.reverse();
          if (pv) for (let k = 0; k < 4; k++) { vTri(pv[k], pv[k + 1], v[k]); vTri(pv[k + 1], v[k + 1], v[k]); }
          pv = v;
        }
      }
      const surf = (x, z) => {   // the height of what is drawn at (x, z): the road, its verge or the ground (under the bridge the ground)
        let y = nrGround(x, z); const n = nrNear(x, z), i = n.i; if (i < 0 || onBridge(i)) return y;
        if (Math.abs(n.lat) <= T.wAt(i)) y = Math.max(y, n.hn + 0.02);
        for (const [a, b, c] of VT.get(sq(x) + ',' + sq(z)) || []) {
          const d = (b[2] - c[2]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[2] - c[2]); if (Math.abs(d) < 1e-9) continue;
          const u = ((b[2] - c[2]) * (x - c[0]) + (c[0] - b[0]) * (z - c[2])) / d, w = ((c[2] - a[2]) * (x - c[0]) + (a[0] - c[0]) * (z - c[2])) / d;
          if (u >= -1e-6 && w >= -1e-6 && u + w <= 1 + 1e-6) y = Math.max(y, u * a[1] + w * b[1] + (1 - u - w) * c[1]);
        }
        return y;
      };
      const DAMP = [0.3, 0.21, 0.13], EDGE = [0.46, 0.46, 0.38], MID = [0.44, 0.52, 0.48], gw = new RB(false, true);
      for (const p of STREAMS) {
        let pr = -1; const far = p.map(([x, z]) => nrDist(x, z));
        for (let k = 0; k < p.length; k++) {
          if (far[k] > 140) { pr = -1; continue; }
          const [x, z] = p[k], [x0, z0] = p[Math.max(0, k - 1)], [x1, z1] = p[Math.min(p.length - 1, k + 1)], l = Math.hypot(x1 - x0, z1 - z0) || 1, nx = -(z1 - z0) / l, nz = (x1 - x0) / l;
          const nn = nrNear(x, z), on = nn.i >= 0 && !onBridge(nn.i) ? sstep(T.wAt(nn.i) + 2.5, T.wAt(nn.i) - 1, Math.abs(nn.lat)) : 0;   // (1 on the road)
          const W = (0.72 + 0.34 * P.n7(x * 3, z * 3)) * (1 + on * 1.1), a = sstep(140, 128, far[k]) * sstep(-1, 3, k), wob = (q) => 1 + (P.n7(x * 5 + q * 9, z * 5) - 0.5) * 0.5;
          const prof = [[-1.9, DAMP, 0], [-1.25 * wob(1), DAMP, 0.36], [-0.85 * wob(3), EDGE, 0.6 - on * 0.08], [0, MID, 0.8 - on * 0.12], [0.85 * wob(4), EDGE, 0.6 - on * 0.08], [1.25 * wob(2), DAMP, 0.36], [1.9, DAMP, 0]];
          const r = gw.row(prof.map(([o]) => { const X = x + nx * o * W, Z = z + nz * o * W; return [X, surf(X, Z) + 0.045, Z]; }), prof.map(([, c, q]) => [c[0], c[1], c[2], q * a]));
          if (pr >= 0) gw.link(pr, r, 0, 6); pr = r;
        }
      }
      // where the ground or the verge still comes through between the ribbon's points, the points round it are lifted
      const Q = gw.P, IN = [[0.5, 0.5, 0], [0, 0.5, 0.5], [0.5, 0, 0.5], [0.34, 0.33, 0.33], [0.6, 0.2, 0.2], [0.2, 0.6, 0.2], [0.2, 0.2, 0.6]];
      const SY = new Float64Array(gw.I.length / 3 * IN.length); let s0 = 0;
      for (let k = 0; k < gw.I.length; k += 3) for (const [u, v, w] of IN) { const a = gw.I[k] * 3, b = gw.I[k + 1] * 3, c = gw.I[k + 2] * 3; SY[s0++] = surf(u * Q[a] + v * Q[b] + w * Q[c], u * Q[a + 2] + v * Q[b + 2] + w * Q[c + 2]) + 0.025; }
      for (let pass = 0; pass < 3; pass++) for (let k = 0, s = 0; k < gw.I.length; k += 3) for (const [u, v, w] of IN) {
        const a = gw.I[k] * 3 + 1, b = gw.I[k + 1] * 3 + 1, c = gw.I[k + 2] * 3 + 1, up = SY[s++] - (u * Q[a] + v * Q[b] + w * Q[c]); if (up > 0) { Q[a] += up; Q[b] += up; Q[c] += up; }
      }
      const m = addM(gw, wMat); if (m) m.renderOrder = 1;
    }

    const CR = crowdCtx({ gH: nrGround, near: (x, z) => nrNear(x, z).dd, maxSlope: 0.7 });
    let nStone = 0;
    const marks = {};

    /* ---- the village (OSM's buildings within the corridor): small houses of whitewashed or pastel-washed block under corrugated zinc (grey,
       some rusted), a door and a window; among them the round huts of the hills, a low wall of wattle and earth under a tall cone of thatch ---- */
    {
      const WALLS = [[0.92, 0.91, 0.87], [0.9, 0.88, 0.8], [0.82, 0.86, 0.9], [0.92, 0.84, 0.78], [0.86, 0.9, 0.82], [0.94, 0.92, 0.86]];
      const ZINC = [[0.66, 0.68, 0.7], [0.6, 0.62, 0.64], [0.62, 0.46, 0.36], [0.72, 0.74, 0.76]], DOOR = [[0.5, 0.36, 0.26], [0.36, 0.48, 0.62], [0.55, 0.3, 0.26]];
      const THATCH = [0.64, 0.56, 0.4], WATTLE = [0.6, 0.48, 0.36];
      /* the drawn road with its barriers is wider than the real lane, so OSM's houses at its edge would stand on it: such a house is moved straight away
         from the road until its eaves are 1.9 m past the barrier; where another house already stands there it is left out */
      const isHut = (x, z, l, w) => l * w < 22 && crH(x, z, 51) < 0.45, SR = Math.round(1.6 / ds) * ds + ds / 2;
      const foot = (b) => { const [, , l, w, ang] = b, c = Math.cos(ang), s = Math.sin(ang), hu = l / 2 + 0.25, hv = w / 2 + 0.3, p = [];
        if (isHut(b[0], b[1], l, w)) { const r = Math.sqrt(l * w) * 0.5 + 0.6; for (let k = 0; k < 16; k++) p.push([Math.cos(k / 16 * TAU) * r, Math.sin(k / 16 * TAU) * r]); return p; }
        for (const [u0, v0, u1, v1] of [[-hu, -hv, hu, -hv], [hu, -hv, hu, hv], [hu, hv, -hu, hv], [-hu, hv, -hu, -hv]]) { const n = Math.ceil(Math.hypot(u1 - u0, v1 - v0) / 1.5); for (let k = 0; k < n; k++) { const u = u0 + (u1 - u0) * k / n, v = v0 + (v1 - v0) * k / n; p.push([c * u - s * v, s * u + c * v]); } }
        return p; };
      const onRoad = (x, z, f, R0) => {   // how deep the footprint f around (x, z) is inside the road's corridor, and the way out
        let q = 0, qx = 0, qz = 0;
        for (let i = 0; i < N; i++) {
          const ax = x - T.px[i], az = z - T.pz[i]; if (ax * ax + az * az > R0 * R0) continue;
          const sd = ax * T.nx[i] + az * T.nz[i] < 0 ? -1 : 1, rc = Math.min(barAt(i, sd) + 1.9, limAt(i, sd));
          for (const [u, v] of f) { const dx = ax + u, dz = az + v; if (Math.abs(dx * T.tx[i] + dz * T.tz[i]) > SR) continue; const d = rc - (dx * T.nx[i] + dz * T.nz[i]) * sd; if (d > q) { q = d; qx = T.nx[i] * sd; qz = T.nz[i] * sd; } }
        }
        return [q, qx, qz];
      };
      const placed = [], hits = (a, b) => {   // two rectangles [x, z, half length, half width, angle] with 0.6 m between them (separating axes)
        const dx = b[0] - a[0], dz = b[1] - a[1]; if (dx * dx + dz * dz > (Math.hypot(a[2], a[3]) + Math.hypot(b[2], b[3]) + 0.6) ** 2) return false;
        for (const t of [a[4], a[4] + Math.PI / 2, b[4], b[4] + Math.PI / 2]) { const c = Math.cos(t), s = Math.sin(t), ex = (q) => q[2] * Math.abs(Math.cos(q[4] - t)) + q[3] * Math.abs(Math.sin(q[4] - t)); if (Math.abs(dx * c + dz * s) > ex(a) + ex(b) + 0.6) return false; }
        return true;
      };
      const rect = (b, x, z) => { if (isHut(b[0], b[1], b[2], b[3])) { const r = Math.sqrt(b[2] * b[3]) * 0.5 + 0.6; return [x, z, r, r, b[4]]; } return [x, z, b[2] / 2 + 0.25, b[3] / 2 + 0.3, b[4]]; };
      const [chx, chz, chl, chw, cha] = LD.church, chB = [chx, chz, chl / 2 + 3, chw / 2 + 0.5, cha], graves = LD.marks.filter(m => m[1] === 'cemetery' && m[4] && m[4].length).map(m => (Array.isArray(m[4][0]) ? m[4] : flat2(m[4])));
      const free = (r) => !hits(r, chB) && !placed.some(o => hits(r, o)) && !graves.some(g => inPoly(g, r[0], r[1]));
      const homes = LD.bld.map(b => ({ b, f: foot(b), R0: Math.hypot(b[2], b[3]) / 2 + 22, x: b[0], z: b[1], ok: true }));
      for (const h of homes) { h.q = onRoad(h.x, h.z, h.f, h.R0)[0]; if (h.q <= 0) placed.push(rect(h.b, h.x, h.z)); }
      const clear = (h, x, z) => { for (let k = 0; k < 14; k++) { const [q, qx, qz] = onRoad(x, z, h.f, h.R0); if (q <= 0) return Math.hypot(x - h.b[0], z - h.b[1]) <= 18 ? [x, z] : null; x += qx * (q + 0.05); z += qz * (q + 0.05); } return null; };
      let moved = 0, left = 0;
      for (const h of homes.filter(o => o.q > 0).sort((a, b) => a.q - b.q)) {
        const [, nx, nz] = onRoad(h.x, h.z, h.f, h.R0); let to = null;
        for (const [a, t] of [[0, 0], [0, 3], [0, -3], [2, 0], [2, 4], [2, -4], [0, 6], [0, -6], [4, 0], [4, 5], [4, -5], [7, 0]]) { const c = clear(h, h.x + nx * a - nz * t, h.z + nz * a + nx * t); if (c && free(rect(h.b, c[0], c[1]))) { to = c; break; } }
        if (to) { h.x = to[0]; h.z = to[1]; placed.push(rect(h.b, h.x, h.z)); moved++; } else { h.ok = false; left++; }
      }
      out.houses = { all: homes.length, moved, left, at: homes.filter(h => h.ok).map(h => rect(h.b, h.x, h.z)) };   // (read by the tests)
      const FOOT = [0.62, 0.6, 0.56];
      for (const { b: [x0, z0, l, w, ang], x, z, ok } of homes) {   // (the looks hashed from OSM's own place, so a moved house stays the same house)
        const h = crH(x0, z0, 51), ca = Math.cos(ang), sa = Math.sin(ang), at = (u, v) => nrGround(x + ca * u - sa * v, z + sa * u + ca * v), g = scen.get(x, z);
        if (isHut(x0, z0, l, w)) {   // a round hut
          const rr = Math.sqrt(l * w) * 0.5, gs = [at(0, 0), at(rr, 0), at(-rr, 0), at(0, rr), at(0, -rr)], lo = Math.min(...gs), y = Math.max(lo, Math.max(...gs) - 0.8), tc = vary(THATCH, R, 0.05); if (!ok) continue;
          cyl(g, x, lo - 0.4, z, rr, 1.9 + y - lo, 9, WATTLE, WATTLE);
          cone(g, x, y + 1.35, z, rr + 0.6, 2.6 + rr * 0.6, 9, tc, [0.5, 0.42, 0.3], h * TAU);
          exclPush(x, z, rr + 1.2); nStone++; continue;
        }
        if (!ok) continue;
        /* the floor: on level ground at its lowest point; on a slope dug in by 1.2 m at most, its low side on a base of stone, the door on the side
           where the ground meets the floor better */
        const hu = l / 2, hv = w / 2, gs = [at(0, 0), at(hu, 0), at(-hu, 0), at(0, hv), at(0, -hv), at(hu, hv), at(hu, -hv), at(-hu, hv), at(-hu, -hv)], lo = Math.min(...gs), hi = Math.max(...gs), y = Math.max(lo, hi - 1.2);
        const ds1 = Math.abs(gs[3] - y) <= Math.abs(gs[4] - y) + 0.3 ? 1 : -1, e = (u, v) => [x + ca * u - sa * v, z + sa * u + ca * v];
        const wallH = l * w > 160 ? 3.4 : 2.7, wc = WALLS[Math.floor(crH(x0, z0, 52) * WALLS.length)], rc = ZINC[Math.floor(crH(x0, z0, 53) * ZINC.length)];
        if (y - lo > 0.3) { box(g, x, lo - 0.4, z, l + 0.2, y - lo + 0.4, w + 0.2, ang, FOOT, FOOT); box(g, x, y, z, l, wallH, w, ang, wc, wc, true); }
        else box(g, x, lo - 0.4, z, l, wallH + 0.4 + y - lo, w, ang, wc, wc);
        const rise = Math.min(1.6, 0.18 * Math.min(l, w) + 0.3);
        gable(g, x, y + wallH, z, l + 0.5, w + 0.6, rise, ang, rc, wc);
        const dp = e(l * (crH(x0, z0, 54) - 0.5) * 0.4, ds1 * (w / 2 + 0.03)); box(g, dp[0], y, dp[1], 0.9, 2.0, 0.06, ang, DOOR[Math.floor(crH(x0, z0, 55) * DOOR.length)]);
        if (l > 4) { const wp = e(l * 0.3, ds1 * (w / 2 + 0.03)); box(g, wp[0], y + 1.0, wp[1], 0.9, 0.8, 0.06, ang, [0.3, 0.34, 0.38]); }
        exclPush(x, z, Math.hypot(l, w) / 2 + 1); nStone++;
      }
    }

    /* ---- the church (OSM's outline): a long whitewashed nave under a grey roof, a square front tower with a short spire and a cross,
       a wide step before the door ---- */
    {
      const [cx, cz, cl, cw, ca, outl] = LD.church, poly = flat2(outl);
      let y = 1e9; for (const [x, z] of poly) y = Math.min(y, nrGround(x, z)); y = Math.min(y, nrGround(cx, cz));
      const g = scen.get(cx, cz), WH = [0.95, 0.94, 0.9], RF = [0.56, 0.58, 0.6], c = Math.cos(ca), s = Math.sin(ca), e = (u, v) => [cx + c * u - s * v, cz + s * u + c * v];
      const nl = cl * 0.82, nw = Math.min(cw * 0.6, 14), wallH = 7.5;
      box(g, cx, y - 0.6, cz, nl, wallH + 0.6, nw, ca, WH, WH);
      gable(g, cx, y + wallH, cz, nl + 0.8, nw + 1.0, nw * 0.32, ca, RF, WH);
      box(g, cx, y - 0.6, cz, nw * 0.7, wallH + 0.6, cw * 0.9, ca, WH, WH);   // (the transept, as wide as OSM's outline)
      gable(g, cx, y + wallH, cz, cw * 0.9 + 0.8, nw * 0.7 + 0.8, nw * 0.25, ca + Math.PI / 2, RF, WH);
      const [tx, tz] = e(nl / 2 + 2.2, 0), TH = 15;
      box(g, tx, y - 0.6, tz, 4.4, TH + 0.6, 4.4, ca, WH, WH);
      cone(g, tx, y + TH, tz, 3.0, 4.2, 4, RF, RF, ca + Math.PI / 4);
      box(g, tx, y + TH + 4.0, tz, 0.16, 1.6, 0.16, ca, [0.9, 0.9, 0.88]); box(g, tx, y + TH + 4.9, tz, 0.16, 0.16, 0.9, ca, [0.9, 0.9, 0.88]);
      const [dx, dz] = e(nl / 2 + 4.45, 0); box(g, dx, y + 0.2, dz, 0.08, 3.0, 1.8, ca, [0.42, 0.3, 0.22]);
      const [sx, sz] = e(nl / 2 + 6, 0); box(g, sx, y - 0.4, sz, 3.2, 0.6, 7, ca, [0.78, 0.77, 0.73], [0.82, 0.81, 0.77]);
      for (const [px, pz] of poly) exclPush(px, pz, 3);
      exclPush(cx, cz, Math.hypot(cl, cw) / 2 + 2); nStone += 2;
    }

    /* ---- the cemetery (OSM's outline): rows of raised tombs, tiled white and painted in pale colours, a cross at the head of each; and the
       marks for the tests and the map ---- */
    for (const mk of LD.marks) {
      const pts = mk[4] && mk[4].length ? (Array.isArray(mk[4][0]) ? mk[4] : flat2(mk[4])) : [];
      let cx = 0, cz = 0; for (const [x, z] of pts) { cx += x; cz += z; } if (pts.length) { cx /= pts.length; cz /= pts.length; marks[mk[0]] = [cx, cz]; }
      if (mk[1] !== 'cemetery' || !pts.length) continue;
      let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9; for (const [x, z] of pts) { a0 = Math.min(a0, x); a1 = Math.max(a1, x); b0 = Math.min(b0, z); b1 = Math.max(b1, z); }
      const i = T.idx(clamp(mk[2], 0, L - 0.01)), rot = T.hd[i], TOMB = [[0.94, 0.94, 0.92], [0.8, 0.86, 0.94], [0.94, 0.84, 0.86], [0.9, 0.9, 0.8], [0.84, 0.92, 0.88]];
      const ux = Math.cos(rot), uz = Math.sin(rot);
      for (let v = -40; v < 40; v += 3.4) for (let u = -40; u < 40; u += 2.2) {
        const x = cx + ux * v - uz * u, z = cz + uz * v + ux * u; if (x < a0 || x > a1 || z < b0 || z > b1 || !inPoly(pts, x, z) || nrDist(x, z) < 4) continue;
        if (crH(x, z, 57) < 0.18) continue;
        const y = nrGround(x, z), g = scen.get(x, z), tc = TOMB[Math.floor(crH(x, z, 58) * TOMB.length)], hb = 0.5 + crH(x, z, 59) * 0.5;
        box(g, x, y - 0.3, z, 2.1, hb + 0.3, 1.1, rot, tc, [Math.min(1, tc[0] * 1.04), Math.min(1, tc[1] * 1.04), Math.min(1, tc[2] * 1.04)]);
        const hx = x + ux * 0.95, hz = z + uz * 0.95;
        box(g, hx, y + hb, hz, 0.1, 1.2, 0.1, rot, [0.92, 0.92, 0.9]); box(g, hx, y + hb + 0.8, hz, 0.1, 0.1, 0.6, rot, [0.92, 0.92, 0.9]);
        exclPush(x, z, 1.6); nStone++;
      }
    }
    out.marks = marks;

    /* ---- the start and the finish: a pillar of limestone each side, whitewashed, with a chequered board (no words); flags of plain colours
       by the start; a few people only ---- */
    for (const s0 of [sStart, sFin]) {
      const i = T.idx(s0);
      for (const side of [-1, 1]) {
        const o = side * (barAt(i, side) + 1.8), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, y = nrGround(x, z), g = scen.get(x, z);
        box(g, x, y - 0.3, z, 0.7, 3.4, 0.7, T.hd[i], [0.9, 0.89, 0.85], [0.94, 0.93, 0.9]);
        box(g, x, y + 3.2, z, 0.08, 0.9, 1.3, T.hd[i] + Math.PI / 2, [0.92, 0.92, 0.9]);
        box(g, x, y + 3.4, z, 0.1, 0.45, 0.6, T.hd[i] + Math.PI / 2, [0.14, 0.15, 0.18]);
        exclPush(x, z, 2.5); nStone++;
      }
    }
    {
      const FL = [[0.86, 0.2, 0.16], [0.96, 0.78, 0.16], [0.95, 0.95, 0.93]];
      for (let d = -40; d < 50; d += 22) for (const side of [-1, 1]) {
        const ii = T.idx(sAt(d)), o = side * (barAt(ii, side) + 2.4), px = T.px[ii] + T.nx[ii] * o, pz = T.pz[ii] + T.nz[ii] * o, py = nrGround(px, pz), gg = scen.get(px, pz);
        CR.avoid(px, pz, 0.45);
        cyl(gg, px, py, pz, 0.05, 5, 5, [0.84, 0.84, 0.86]); API.flags.add(px, py + 4.6, pz, T.hd[ii], [FL[Math.floor(crH(d, side, 6) * FL.length)]], 1.2, 0.8);
      }
    }
    let nFans = 0;
    for (const [a, b, dens] of [[-40, 50, 0.3], [dFin - 40, dFin + 20, 0.25]]) for (const side of [-1, 1]) for (let s0 = a; s0 < b; s0 += 30) {
      const s1 = Math.min(b, s0 + 30); nFans += crowdRun(CR, sAt(s0), sAt(s0) + (s1 - s0), side, { rows: 1, dens, first: 1.6, excluded });
    }

    /* ---- the trees, within 60 m of the road: the open eucalyptus woods (WorldCover's trees, the canopy's heights), a scattered tree on the
       grass, the shrubs of the scrub; a few round the houses. The ground under the crowns turns to leaf litter (G.cov) ---- */
    const tMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const WIND = { value: 0 }; out.dyn.wind = WIND;
    tMat.onBeforeCompile = (sh) => {
      sh.uniforms.uWind = WIND;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' +
        '#ifdef USE_INSTANCING\nfloat wPh = instanceMatrix[3].x * 0.06 + instanceMatrix[3].z * 0.045;\n#else\nfloat wPh = 0.0;\n#endif\n' +
        'float wK = position.y * position.y * 0.016;\ntransformed.x += wK * sin( uWind * 0.9 + wPh );\ntransformed.z += wK * 0.6 * sin( uWind * 0.71 + wPh * 1.5 );');
    };
    tMat.customProgramCacheKey = () => 'hbTreeWind';
    const TK = [0, 1, 2].map(k => new IChunks(hbTreeGeo(k), tMat, 256));
    let nTrees = 0;
    {
      const Lt = NRC * 32, maxT = Math.round(9000 * (opts.density || 1));
      for (let tj = 0; tj < G.ntz && nTrees < maxT; tj++) for (let ti = 0; ti < G.ntx && nTrees < maxT; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt; zz += 7) for (let xx = xa; xx < xa + Lt; xx += 7) {
          const x = xx + (crH(xx, zz, 22) - 0.5) * 6, z = zz + (crH(xx, zz, 23) - 0.5) * 6, rd = nrDist(x, z);
          if (rd > 60) continue;
          const cl = nrLC(x, z), h1 = crH(x, z, 24), p = cl === 1 ? 0.42 : cl === 2 ? 0.3 : cl === 3 ? 0.08 : 0.05;
          if (h1 > p) continue;
          const nn = nrNear(x, z); if (nn.i >= 0 && nn.dd < 3) continue;
          if (excluded(x, z)) continue;
          const y = nrGround(x, z) - 0.1, hq = crH(x, z, 25), hs = crH(x, z, 26), rot = crH(x, z, 21) * TAU, cv = 0.88 + crH(x, z, 27) * 0.24, col = [cv * (0.96 + hq * 0.08), cv, cv * (0.95 + hs * 0.08)];
          const shrub = cl === 2 ? hs < 0.7 : hs < 0.18;
          if (shrub) { const s = 1.2 + hq * 1.4; TK[2].add(x, y - 0.2, z, rot, s * 1.2, s, col); nrShade(x, z, s * 0.5, 0.4); }
          else { const sp = hs < 0.62 ? 0 : 1, hgt = sp === 0 ? 16 + hq * 14 : 11 + hq * 8, wid = sp === 0 ? hgt * 0.62 : hgt * 0.8; TK[sp].add(x, y, z, rot, wid, hgt, col); nrShade(x, z, wid * 0.3, 0.7); }
          nTrees++;
        }
      }
    }
    for (const t of TK) t.addTo(root, true);

    /* ---- the grass within 60 m: tussocks of the dry grass (instanced clumps, bent by the wind) in straw and olive, fewer under the trees and
       none in the village's yards ---- */
    const TU = new IChunks(API.tuftGeo(false), API.tuftWindMat ? API.tuftWindMat(WIND) : matV, 256);
    const STRAW = [0.98, 0.86, 0.56], OLIVE = [0.74, 0.74, 0.44], RUST = [0.9, 0.72, 0.5];
    let nTufts = 0;
    {
      const Lt = NRC * 32, maxT = Math.round(24000 * (opts.density || 1));
      for (let tj = 0; tj < G.ntz && nTufts < maxT; tj++) for (let ti = 0; ti < G.ntx && nTufts < maxT; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt; zz += 3.2) for (let xx = xa; xx < xa + Lt; xx += 3.2) {
          const x = xx + (crH(xx, zz, 31) - 0.5) * 3, z = zz + (crH(xx, zz, 32) - 0.5) * 3, rd = nrDist(x, z);
          if (rd > 60 || rd < 4) continue;
          const cl = nrLC(x, z), h1 = crH(x, z, 33), sl = API.nrSlope ? API.nrSlope(x, z) : 0;
          const p = (0.3 + 0.3 * sstep(0.5, 0.8, P.n2(x, z))) * (cl === 3 ? 0.25 : cl === 1 ? 0.6 : 1) * (sl > 1.0 ? 0.25 : 1);
          if (h1 > p) continue;
          const nn = nrNear(x, z); if (nn.i >= 0 && nn.dd < 1.6) continue;
          if (excluded(x, z)) continue;
          const y = nrGround(x, z), hq = crH(x, z, 34), hs = crH(x, z, 35), rot = hs * TAU;
          const c = hs < 0.45 ? STRAW : hs < 0.85 ? OLIVE : RUST, k = 0.86 + crH(x, z, 36) * 0.22, s = 0.45 + hq * 0.6;
          TU.add(x, y - 0.06, z, rot, s * 1.1, s * (0.8 + hs * 0.35), [c[0] * k, c[1] * k, c[2] * k]); nTufts++;
        }
      }
    }
    TU.addTo(root, false);

    /* ---- the far land beyond the corridor (200 m cells): the grass and the woods of the lower slopes, the grey-green of the high Ramelau ---- */
    {
      const F = LD.far, bin = atob(F.b64), n = F.n, H = (i, j) => F.lo + bin.charCodeAt(clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)) * F.step, gf = new GB();
      const colF = (h, x, z, sl) => { const t = clamp((h - 2000) / 900, 0, 1), k = 0.9 + crH(Math.floor(x / 200), Math.floor(z / 200), 7) * 0.14, wd = crH(Math.floor(x / 400), Math.floor(z / 400), 8) > 0.55 ? 0.45 : 0, rk = clamp(sl * 2, 0, 1) * 0.5;
        const r0 = lerp(lerp(0.66, 0.44, wd), 0.56, t), g0 = lerp(lerp(0.64, 0.5, wd), 0.58, t), b0 = lerp(lerp(0.4, 0.32, wd), 0.46, t);
        return [lerp(r0, 0.64, rk) * k, lerp(g0, 0.46, rk) * k, lerp(b0, 0.34, rk) * k]; };
      const inner = (x, z) => x > P.x0 + 200 && x < P.x1 - 200 && z > P.z0 + 200 && z < P.z1 - 200 && nrDist(x, z) < 560;
      for (let j = 0; j + 1 < n; j++) for (let i = 0; i + 1 < n; i++) {
        const x = F.x0 + (i + 1) * F.cell, z = F.z0 + (j + 1) * F.cell; if (inner(x, z)) continue;
        const q = (a, b) => { const xx = F.x0 + (a + 0.5) * F.cell, zz = F.z0 + (b + 0.5) * F.cell; return [xx, H(a, b) - (inner(xx, zz) ? 14 : 2.5), zz]; };
        const A = q(i, j), B2 = q(i + 1, j), C = q(i + 1, j + 1), Dd = q(i, j + 1), sl = (Math.max(A[1], B2[1], C[1], Dd[1]) - Math.min(A[1], B2[1], C[1], Dd[1])) / F.cell;
        gf.quadUp(A, Dd, C, B2, [colF(A[1], A[0], A[2], sl), colF(Dd[1], Dd[0], Dd[2], sl), colF(C[1], C[0], C[2], sl), colF(B2[1], B2[0], B2[2], sl)]);
      }
      const fm = addM(gf, matV); if (fm) { fm.castShadow = false; fm.name = 'hbFar'; }   // (the name: the menu's model leaves it out, maketa-menija proge_igra.json hide)
    }

    /* ---- the terrain tiles, the footpaths (OSM's, red-earth lines through the grass) and the verges ---- */
    let nTiles = 0;
    {
      const grp = new THREE.Group(); root.add(grp); out.ground = grp;
      for (let k = 0; k < tiles.length; k += 3) { const m = new THREE.Mesh(nrTileGeo(tiles[k], tiles[k + 1], tiles[k + 2] === 1 ? 1 : 4), gMat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m); nTiles++; }
      const gp = new GB(), PC = [0.7, 0.5, 0.38];
      for (const line of LD.paths.map(flat2)) for (let k = 0; k + 1 < line.length; k++) {
        const [ax, az] = line[k], [bx, bz] = line[k + 1], sl = Math.hypot(bx - ax, bz - az); if (sl < 0.5) continue;
        const nx = -(bz - az) / sl * 0.5, nz = (bx - ax) / sl * 0.5, n = Math.ceil(sl / 3);
        for (let t = 0; t < n; t++) {
          const x0 = ax + (bx - ax) * t / n, z0 = az + (bz - az) * t / n, x1 = ax + (bx - ax) * (t + 1) / n, z1 = az + (bz - az) * (t + 1) / n;
          if (Math.min(nrDist(x0, z0), nrDist(x1, z1)) < 7 || nrDist(x0, z0) > 150) continue;
          const y0 = nrGround(x0, z0) + 0.04, y1 = nrGround(x1, z1) + 0.04;
          gp.quadUp([x0 - nx, y0, z0 - nz], [x0 + nx, y0, z0 + nz], [x1 + nx, y1, z1 + nz], [x1 - nx, y1, z1 - nz], [PC, PC, PC, PC]);
        }
      }
      if (!gp.empty) { const m = new THREE.Mesh(gp.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })); m.receiveShadow = true; m.matrixAutoUpdate = false; root.add(m); }
      const vg = [0.76, 0.62, 0.48], grit = [0.8, 0.76, 0.68];
      for (let c0 = 0; c0 < N - 1; c0 += RC) {
        const gv = new RB(true), pv = [-1, -1];
        for (let i = c0; i <= Math.min(c0 + RC, N - 1); i++) {
          const wr = sstep(0.4, 0.85, P.n7(T.px[i], T.pz[i])) * 0.6 + fordW(i) * 0.3, vw = [lerp(vg[0], grit[0], wr), lerp(vg[1], grit[1], wr), lerp(vg[2], grit[2], wr)];
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, vr = vergeRow(i, side), pts = vr.map(([o, h]) => Pt(i, side * o, h)), cols = vr.map(([o], k) => { const p = pts[k]; if (k === 0) return vw; const gc = API.nrGCol(p[0], p[2]), t = k === 1 ? 0.35 : k === 2 ? 0.75 : 1; return [lerp(vg[0], gc[0], t), lerp(vg[1], gc[1], t), lerp(vg[2], gc[2], t)]; });
            const ordered = side > 0 ? { p: pts, c: cols } : { p: pts.slice().reverse(), c: cols.slice().reverse() };
            const rv = gv.row(ordered.p, ordered.c, ordered.p.map(p => [p[0] / 12, -p[2] / 12]));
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
    const GR = World.ext && World.ext.goreRob, BT = API.chaseBt;
    if (GR && GR.LOOK && BT && BT.tuft && !GR.LOOK.hatubuilico) {
      /* the roadside ground from the camera behind the car (js/world-chase-bt11.js's three bands, on this corridor): at the bank's and the
         rail posts' foot short dry tussocks and the road's limestone grit; behind them tussocks and the low shrubs; further out the tall
         dry grass in loose groups. Nothing in the water. */
      const { tuft, cushion, mix3 } = BT;
      GR.LOOK.hatubuilico = { seed: 18811, st: ['sop', 'grm', 'grusc'],
        edge: { ok: (c, sl) => (c !== 5 && sl < 0.9 ? 0.55 : 0), n: [2, 3],
          put: (S, x, y, z, h, R2) => { tuft(S.g(x, z), x, y, z, 0.24 + h * 0.2, 0.32 + h * 0.3, vary(mix3(S.c.straw, S.c.olive, R2()), R2, 0.03), R2, 5); S.st.sop++; } },
        mid: { ok: (c, sl) => (c !== 5 && sl < 1.0 ? 0.65 : 0), n: [2, 4], litter: 0.25, lit: 'grit', lr: [0.6, 1.2], ln: 'grusc',
          put: (S, x, y, z, h, R2) => { if (R2() < 0.18) { cushion(S.g(x, z), x, y, z, 0.45 + h * 0.4, 0.3 + h * 0.22, vary(S.c.shrub, R2, 0.025), R2); S.st.grm++; }
            else { tuft(S.g(x, z), x, y, z, 0.32 + h * 0.26, 0.45 + h * 0.4, vary(mix3(S.c.straw, S.c.olive, R2()), R2, 0.03), R2, 5); S.st.sop++; } } },
        far: { ok: (c, sl) => (c !== 5 && sl < 0.85 ? 0.45 : 0), n: [2, 4],
          put: (S, x, y, z, h, R2) => { tuft(S.g(x, z), x, y, z, 0.42 + h * 0.3, 0.55 + h * 0.45, vary(S.c.straw, R2, 0.03), R2, 5); S.st.sop++; } },
        col: { straw: [0.94, 0.82, 0.54], olive: [0.7, 0.7, 0.42], shrub: [0.4, 0.48, 0.28], grit: [0.78, 0.74, 0.66] } };
    }
    if (GR) GR({ excluded, root, out }, 'hatubuilico', { gH: nrGround, slope: API.nrSlope, lc: nrLC, near: nrNear, bad: () => false });
    out.stats = { tiles: nTiles, trees: nTrees, tufts: nTufts, stone: nStone, fans: nFans, rocks: 0, rail: nRail };   // (read by the tests)
    return out;
  }

  World.ext.hatubuilico = (scene, tex, opts) => buildHatubuilico(scene, tex, opts);
})();
