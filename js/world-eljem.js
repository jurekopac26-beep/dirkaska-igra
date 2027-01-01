/* =========================================================================
   WORLD — El Jem (theme 'eljem'): a short town course in the olive country of the Sahel of Tunisia on today's roads (docs/proge/eljem.md).
   Its own builder (World.ext.eljem) in a file of its own, on World's shared corridor helpers (World.api: nrPrep's terrain from the track's
   dem and land cover) and the scenery data of js/data/eljem.js (OpenStreetMap, Copernicus DEM, ESA WorldCover, Meta / WRI canopy).
   The 60 m rule: the detailed things only within ~60 m of the road, as far as the chase camera sees them: the white and sandstone houses of
   the town in their OSM footprints only (flat roofs with their parapets), the olive trees and
   the palms on the dry ochre ground, the concrete barriers, and by the road the Roman amphitheatre (its oval of arcades after its OSM outline:
   the model of assets/landmarks/eljem.glb, made in Blender by tools/znamenitost/, World.znamenitost; until it has loaded, or if it cannot,
   the simpler one built here). Farther out only the terrain from the heights and the far land. Only geographic and plain names.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const {
    Chunks, GB, IChunks, NRC, RB, TAU, atS, atSf, box, clamp, cone, crH, crowdCtx, crowdFinish, crowdRun, cyl, gable,
    ico, inPoly, lerp, nrDem, nrDist, nrFarCut, nrGH, nrGround, nrLC, nrLCf, nrLump, nrNear, nrPrep, nrShade, nrTileGeo, nrTileOn, rng,
    sstep, valueNoise2, vary
  } = API;
  let T;   // (World's, for the build under way)
  API.sync.push(() => { ({ T } = API); });

  // ---- the trees (unit height 1, instanced, each with its own picture of leaves): 0 a date palm (a ringed trunk, arched feathered fronds, the
  //      lowest ones dry), 1 an olive (a short forked trunk, a crown of several grey-green lobes with sprays of leaves breaking the outline),
  //      2 an old olive (a thick trunk, a wider and flatter crown), 3 a low dry shrub, 4 a plain olive for those far from the road ----
  // the corners a quad's two triangles share made one vertex (the same place, normal, colour and picture point), so each is worked out once: the same faces,
  // the picture as it was. Only among the last corners made, for a quick build; in place, so no new name is drawn (28. 12. 2026)
  function ejZvari(g) {
    const A = Object.values(g.attributes), n = g.attributes.position.count, idx = new Uint32Array(n), W = 12; let u = 0;
    const isto = (a, i, j) => { const s = a.itemSize, v = a.array; for (let q = 0; q < s; q++) if (v[i * s + q] !== v[j * s + q]) return false; return true; };
    for (let i = 0; i < n; i++) {   // (the kept corners packed to the front: u never passes i)
      let j = u - 1; const kon = Math.max(0, u - W); while (j >= kon && !A.every(a => isto(a, i, j))) j--;
      if (j < kon) { for (const a of A) { const s = a.itemSize; for (let q = 0; q < s; q++) a.array[u * s + q] = a.array[i * s + q]; } j = u++; }
      idx[i] = j;
    }
    for (const k in g.attributes) { const a = g.attributes[k]; g.setAttribute(k, new THREE.BufferAttribute(a.array.slice(0, u * a.itemSize), a.itemSize, a.normalized)); }
    g.setIndex(new THREE.BufferAttribute(u > 65535 ? idx : new Uint16Array(idx), 1));
  }
  const EJ_ZEL = 1.1;   // (the trees' colours are built this much greener and their materials take it back: NIZKA's shadow body, js/world.js treeShadow, finds the crown by its green, and these greyish leaves would bring the trunk into it)
  function ejTreeGeo(kind) {
    const g = new GB(true), R = rng(2895 + kind), fine = !(API.LOD && API.LOD.tier === 0) && kind !== 4, svet = fine || kind === 4 ? 1 : 1.6;   // (svet: on NIZKA the picture's gaps are not cut out, they only darken the crown)
    const limb = (a, b, ra, rb, n, ca, cb, v0, v1) => {   // (a round piece of trunk from a to b; u stays in the bark: the palm's picture's left half, the olive's strip at the left edge)
      const P = (p, r, m) => [p[0] + r * Math.cos(m / n * TAU), p[1], p[2] + r * Math.sin(m / n * TAU)], N = (m) => [Math.cos(m / n * TAU), 0.1, Math.sin(m / n * TAU)], U = (m, v) => [kind ? 0.006 + 0.048 * m / n : 0.02 + 0.46 * m / n, v];
      for (let k = 0; k < n; k++) { const A = P(a, ra, k), B = P(a, ra, k + 1), C = P(b, rb, k + 1), D = P(b, rb, k), n0 = N(k), n1 = N(k + 1);
        g.triN(A, D, C, n0, n0, n1, ca, cb, cb, U(k, v0), U(k, v1), U(k + 1, v1)); g.triN(A, C, B, n0, n1, n1, ca, cb, ca, U(k, v0), U(k + 1, v1), U(k + 1, v0)); } };
    if (kind === 0) {
      const n = fine ? 5 : 4, at = (f) => [0.07 * f * f, 0.95 * f - 0.02, 0.02 * Math.sin(f * 5)], c0 = [0.56, 0.52, 0.49], c1 = [0.72, 0.67, 0.64];
      for (let k = 0; k < n; k++) { const q = (f) => lerp(0.026, 0.018, f); limb(at(k / n), at((k + 1) / n), q(k / n), q((k + 1) / n), fine ? 6 : 5, c0, c1, k / n * 6, (k + 1) / n * 6); }
      const nF = fine ? 38 : 15, nS = fine ? 5 : 3, top = at(1);
      for (let k = 0; k < nF; k++) {
        const q = (k + 0.5) / nF, az = k * 2.39996 + R() * 0.3, dry = q > 0.86, cx = Math.cos(az), cz = Math.sin(az), len = (dry ? 0.2 : 0.29 + 0.05 * R()) / nS, t = 0.85 + 0.35 * R();
        const G0 = dry ? [0.6, 0.52, 0.4] : [0.4 * t, 0.41 * t, 0.4 * t], G1 = G0.map(v => Math.min(1, v * 1.3)), w0 = dry ? 0.035 : 0.062;
        let el = lerp(1.2, -0.95, q) + (R() - 0.5) * 0.2, p = top;
        for (let j = 0; j < nS; j++) {
          const c = Math.cos(el), b = [p[0] + cx * c * len, p[1] + Math.sin(el) * len, p[2] + cz * c * len], w = j + 1 === nS ? 0.004 : w0 * Math.sin(Math.PI * (j + 1.35) / (nS + 0.6));
          for (const s of [-1, 1]) {   // (one half of the blade, hanging a little from its rib)
            const e = (m, r) => [m[0] - cz * r * s, m[1] - r * 0.5, m[2] + cx * r * s], nn = [cx * 0.25 - cz * 0.4 * s, 0.88, cz * 0.25 + cx * 0.4 * s], b1 = e(b, w), v = j / nS * 2, v1 = (j + 1) / nS * 2, T3 = (a, m, f, ca, cm, cf, ua, um, uf) => { if ((m[2] - a[2]) * (f[0] - a[0]) - (m[0] - a[0]) * (f[2] - a[2]) >= 0) g.triN(a, m, f, nn, nn, nn, ca, cm, cf, ua, um, uf); else g.triN(a, f, m, nn, nn, nn, ca, cf, cm, ua, uf, um); };
            T3(p, b, [b1[0] + cx * c * len * 0.55, b1[1] - w * 0.1, b1[2] + cz * c * len * 0.55], G0, G0, G1, [0.52, v], [0.52, v1], [0.98, v1 + 0.5 / nS]); }
          p = b; el -= 0.95 / nS * (0.5 + j / nS);
        }
      }
    } else {
      // the crown, as on both photographs of the town (docs/proge/eljem.md, round 9): a dark inside (small uneven lobes) and on it, close to the road, many small sprays of narrow
      // leaves, cut out of the picture, their tips in the light and their feet in the dark; all lit as one whole (the normals lean to the crown's own)
      const leaf = kind === 3 ? [0.52, 0.475, 0.37] : kind === 2 ? [0.41, 0.415, 0.365] : [0.45, 0.455, 0.39], jedro = fine ? 0.42 : 0.8, m = 5, E = [0.7, -0.35], cy = kind === 3 ? 0 : 0.42, U = (k) => 0.075 + 0.415 * Math.abs((k * 0.5 + 1) % 2 - 1);
      const eno = (v) => { const l = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / l, v[1] / l, v[2] / l]; }, kr = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
      const nrm = (p, d) => { const n = eno([p[0], p[1] - cy, p[2]]); return eno([n[0] * 0.65 + d[0] * 0.35, n[1] * 0.65 + d[1] * 0.35 + 0.1, n[2] * 0.65 + d[2] * 0.35]); };
      const ton = (y, h, t) => { const k = t * svet * (0.66 + 0.24 * h + (kind === 3 ? 0.9 * y - 0.1 : 0.9 * (y - 0.55))); return leaf.map(v => clamp(v * k, 0.05, 1)); };
      const lobe = (x, y, z, r, sy, t, n) => {   // (n sprays out of it)
        const ph = R() * TAU, u0 = R() * 2, v0 = R(), q = Array.from({ length: 2 * m + 1 }, () => 1 + (R() - 0.5) * 0.5);
        const pt = (a, e, k, s) => { const d = [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)], p = [x + d[0] * r * s, y + d[1] * r * s * sy, z + d[2] * r * s]; return { p, n: nrm(p, d), c: ton(p[1], d[1], t * (s === 1 ? jedro : 1)), u: [U(k + u0), v0 + e * 0.6] }; };
        const T = (a, b, c) => g.triON(a.p, b.p, c.p, a.n, b.n, c.n, [x, y, z], a.c, b.c, c.c, a.u, b.u, c.u);
        const rows = E.map((e, j) => Array.from({ length: m + 1 }, (_, k) => pt(ph + (k + j * 0.5) / m * TAU, e, k, q[j * m + k % m]))), tp = pt(ph, Math.PI / 2, 0, q[2 * m]), bt = pt(ph, -Math.PI / 2, 0, 0.7);
        for (let k = 0; k < m; k++) { T(tp, rows[0][k], rows[0][k + 1]); T(rows[0][k], rows[1][k], rows[1][k + 1]); T(rows[0][k], rows[1][k + 1], rows[0][k + 1]); if (fine) T(rows[1][k], rows[1][k + 1], bt); }
        const ven = Math.hypot(x, z) > 0.18 ? Math.atan2(z, x) : null;   // (no sprays towards the trunk: nobody sees them)
        for (; n > 0; n--) {
          const o = pt(ven === null ? R() * TAU : ven + (R() + R() - 1) * 2.1, -0.4 + 1.6 * R(), R() * 4, 0.9), D = o.n, t1 = eno(kr(D, [R() - 0.5, R() - 0.5, R() - 0.5])), t2 = kr(D, t1), a = 0.2 + 0.9 * R(), W = [0, 1, 2].map(k => t2[k] * Math.cos(a) + D[k] * Math.sin(a));
          const q = 0.55 + 0.8 * R(), ins = [0, 1, 2].map(k => o.p[k] - D[k]), c0 = o.c.map(v => v * 0.42 * q), c1 = o.c.map(v => Math.min(1, v * 1.5 * q)), hw = r * (fine ? 0.34 + 0.16 * R() : 0.6), hh = r * (fine ? 0.72 + 0.34 * R() : 1.2), P = (i, f) => [0, 1, 2].map(k => o.p[k] + t1[k] * hw * i + W[k] * hh * f);
          if (fine) { const ce = Math.floor(R() * 4), ua = 0.504 + (ce & 1) * 0.25, va = (ce >> 1) * 0.5 + 0.004, a0 = P(-1, -0.25), b0 = P(1, -0.25), b1 = P(1, 0.75), a1 = P(-1, 0.75), A = [ua, va], B = [ua + 0.242, va], C = [ua + 0.242, va + 0.492], F = [ua, va + 0.492]; g.triON(a0, b0, b1, D, D, D, ins, c0, c0, c1, A, B, C); g.triON(a0, b1, a1, D, D, D, ins, c0, c1, c1, A, C, F); }
          else g.triON(P(-0.6, -0.2), P(0.6, -0.2), P(0.1, 0.55), D, D, D, ins, c0, c0, c1, [0.12, v0], [0.32, v0], [0.22, v0 + 0.3]);
        }
      };
      if (kind === 3) { const n = fine ? 5 : 2; for (let k = 0; k < n; k++) { const a = k / n * TAU + R(); lobe(0.22 * Math.cos(a), 0.22 + 0.12 * R(), 0.22 * Math.sin(a), (fine ? 0.18 : 0.25) + 0.07 * R(), 0.95, 0.9 + 0.25 * R(), fine ? 9 : 2); } }
      else {
        const old = kind === 2, y0 = old ? 0.2 : 0.28, r0 = old ? 0.085 : 0.045, k0 = [0.6, 0.54, 0.46], k1 = [0.74, 0.67, 0.58], nL = fine ? (old ? 8 : 7) : 3, fork = [0.02, y0, -0.015];
        limb([0, -0.03, 0], fork, r0 * 1.25, r0 * 0.8, fine ? 7 : 4, k0, k1, 0, 1);
        for (let k = 0; k < nL; k++) {
          const a = (k + 0.4 * R()) / nL * TAU, ro = (old ? 0.31 : fine ? 0.27 : 0.23) * (0.78 + 0.4 * R()), ly = (old ? 0.46 : 0.5) + 0.17 * R(), x = Math.cos(a) * ro, z = Math.sin(a) * ro;
          if (fine && k & 1) limb(fork, [x * 0.75, ly - 0.06, z * 0.75], r0 * 0.5, r0 * 0.25, 4, k1, k0, 0, 1);
          lobe(x, ly, z, (fine ? 0.155 : 0.235) * (0.8 + 0.45 * R()), 0.88, 0.9 + 0.24 * R(), fine ? 11 : 2);
        }
        if (fine) { lobe(0, old ? 0.56 : 0.6, 0, 0.24, 0.8, 0.9, 0); for (let k = 0; k < 4; k++) { const a = (k + 0.5 * R()) / 4 * TAU; lobe(0.14 * Math.cos(a), (old ? 0.68 : 0.74) + 0.08 * R(), 0.14 * Math.sin(a), 0.16 * (0.8 + 0.4 * R()), 0.85, 0.94 + 0.2 * R(), 11); } }
        else lobe(0.02, old ? 0.72 : 0.78, 0.02, 0.22, 0.85, 1.05, 2);
      }
    }
    const geo = g.geometry(), C = geo.attributes.color; for (let k = 0; k < C.count; k++) C.setY(k, C.getY(k) * EJ_ZEL);
    geo.userData.treeH = 1; geo.computeBoundingSphere(); return geo;
  }
  const ejPlatno = (w, h) => { const cv = document.createElement('canvas'); cv.width = w; cv.height = h; return [cv, cv.getContext('2d')]; };
  const ejSlika = (cv) => { const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t; };
  // The relief of a rough surface (K px, tileable, grey about the middle): layers of noise [periods across the picture, strength], lit from above and the left; laid over
  // a picture (overlay) it gives plaster, screed, stone and concrete their unevenness close up, at no cost while driving (28. 12. 2026, round 5)
  function ejVisine(K, plasti, seme) {
    const F = new Float32Array(K * K), r = rng(seme);
    for (const [p, amp] of plasti) {
      const g = new Float32Array(p * p).map(() => r()), I = new Int32Array(K), W = new Float32Array(K); for (let i = 0; i < K; i++) { const u = i / K * p, f = Math.floor(u), q = u - f; I[i] = f; W[i] = q * q * (3 - 2 * q); }
      for (let j = 0; j < K; j++) { const a = I[j] * p, b = (I[j] + 1) % p * p, v = W[j]; for (let i = 0; i < K; i++) { const k = I[i], l = (k + 1) % p, u = W[i], h0 = g[a + k] + (g[a + l] - g[a + k]) * u, h1 = g[b + k] + (g[b + l] - g[b + k]) * u; F[j * K + i] += amp * (h0 + (h1 - h0) * v); } }
    }
    return F;
  }
  const ejNaklon = (F, K, k) => { const i = k % K, j = (k - i) / K; return F[(j + 1) % K * K + (i + 1) % K] - F[(j + K - 1) % K * K + (i + K - 1) % K]; };   // (over the slope down to the right: a face turned to the light comes out positive)
  function ejRelief(K, plasti, seme, moc) {
    const F = ejVisine(K, plasti, seme), [cv, c] = ejPlatno(K, K), im = c.createImageData(K, K), d = im.data;
    for (let k = 0; k < K * K; k++) { const v = 128 + moc * ejNaklon(F, K, k); d[k * 4] = d[k * 4 + 1] = d[k * 4 + 2] = v; d[k * 4 + 3] = 255; }
    c.putImageData(im, 0, 0); return cv;
  }
  const ejCez = (c, rel, x, y, w, h, a) => { c.save(); c.globalCompositeOperation = 'overlay'; c.globalAlpha = a; c.fillStyle = c.createPattern(rel, 'repeat'); c.fillRect(x, y, w, h); c.restore(); };
  // the olives' and the shrubs' leaves (512 x 256 px, multiplied by the crown's own colour): left half bunches of narrow leaves, each lit from above, over an almost black inside,
  // some leaves with their silver undersides up; right half four sprays on a clear ground (their stems at the bottom), every twig with its own bunch, so the outline stays ragged
  function ejListje() {
    const K = 256, [cv, c] = ejPlatno(2 * K, K), R = rng(2931);
    const list = (x, y, l, w, a, v) => { const s = R() < 0.18; c.fillStyle = 'rgb(' + (s ? [v * 1.1, v * 1.12, v * 1.08] : [v * 0.97, v, v * 0.84]).map(q => Math.min(255, Math.round(q))).join(',') + ')'; c.beginPath(); c.ellipse(x, y, l, w, a, 0, TAU); c.fill(); };
    const sop = (x, y, r, v, e) => { for (let k = 12 + Math.floor(5 * R()); k > 0; k--) { const a = R() * TAU, q = r * (0.25 + 0.6 * R()); list(x + Math.cos(a) * q, y + Math.sin(a) * q * e, r * (0.34 + 0.16 * R()), r * 0.13 + 0.5, a + (R() - 0.5) * 0.9, v * (0.86 - 0.3 * Math.sin(a) + 0.2 * (R() - 0.5))); } };
    c.save(); c.beginPath(); c.rect(0, 0, K, K); c.clip(); c.fillStyle = 'rgb(44,48,38)'; c.fillRect(0, 0, K, K);
    for (const [n, v, r] of [[130, 84, 17], [95, 142, 15], [62, 214, 13]]) for (let k = 0; k < n; k++) { const x = R() * K, y = R() * K, q = r * (0.7 + 0.6 * R()), t = v * (0.85 + 0.3 * R()); for (const oy of y < 30 ? [0, K] : y > K - 30 ? [0, -K] : [0]) sop(x, y + oy, q, t, 1.3); }
    c.fillStyle = 'rgb(128,122,112)'; c.fillRect(0, 0, 33, K);   // (the bark: grey, in long uneven furrows)
    for (let k = 0; k < 90; k++) { const x = R() * 31, y = R() * K, l = 14 + 40 * R(), v = k & 1 ? 62 + 30 * R() : 165 + 60 * R(); c.strokeStyle = 'rgb(' + [v, v * 0.97, v * 0.9].map(Math.round).join(',') + ')'; c.lineWidth = 1 + 1.6 * R(); for (const oy of [0, -K]) { c.beginPath(); c.moveTo(x, y + oy); c.quadraticCurveTo(x + 5 * (R() - 0.5), y + oy + l * 0.5, x + 3 * (R() - 0.5), y + oy + l); c.stroke(); } }
    c.restore(); c.fillStyle = 'rgba(112,116,96,0.03)'; c.fillRect(K, 0, K, K);
    for (let q = 0; q < 4; q++) {
      const X = K + (q & 1) * 128, Y = (q >> 1) * 128; c.save(); c.beginPath(); c.rect(X + 1, Y + 1, 126, 126); c.clip();
      for (let k = 0; k < 9; k++) {   // (its twigs, from the back to the front)
        const a = -Math.PI / 2 + ((k * 4 % 9) / 8 - 0.5) * 2.3 + (R() - 0.5) * 0.25, L = (k & 1 ? 52 : 84) * (0.8 + 0.3 * R()), n = k & 1 ? 3 : 4, v = 96 + 15 * k; c.strokeStyle = 'rgb(92,86,70)'; c.lineWidth = 2.2; c.beginPath(); c.moveTo(X + 64, Y + 126); c.lineTo(X + 64 + Math.cos(a) * L * 0.75, Y + 120 + Math.sin(a) * L); c.stroke();
        for (let j = 1; j <= n; j++) { const f = j / n; sop(X + 64 + Math.cos(a) * L * 0.75 * f, Y + 120 + Math.sin(a) * L * f, 10 + 5 * f + 3 * R(), v * (0.45 + 0.5 * f + 0.35 * R()), 1); }
      }
      c.restore();
    }
    return ejSlika(cv);
  }
  // the palm's (256 px): left half the trunk with the scars of its cut fronds, right half one side of a blade, its leaflets slanting out from the rib at the left
  function ejPalma() {
    const K = 256, H = K / 2, [cv, c] = ejPlatno(K, K), R = rng(2932); c.fillStyle = 'rgb(120,112,102)'; c.fillRect(0, 0, H, K); c.fillStyle = 'rgb(74,80,62)'; c.fillRect(H, 0, H, K);
    for (let r = 0; r < 8; r++) for (let k = -1; k < 5; k++) { const x = k * 32 + (r & 1) * 16, y = r * 32, v = 165 + 70 * R(); c.fillStyle = 'rgb(' + [v, v * 0.97, v * 0.92].map(Math.round).join(',') + ')'; c.save(); c.beginPath(); c.rect(0, 0, H, K); c.clip(); c.beginPath(); c.moveTo(x, y + 4); c.lineTo(x + 32, y + 4); c.lineTo(x + 24, y + 27); c.lineTo(x + 8, y + 27); c.fill(); c.restore(); }
    c.save(); c.beginPath(); c.rect(H, 0, H, K); c.clip(); c.lineCap = 'round';
    for (let k = -8; k < 40; k++) { const y = k * 8 + R() * 3, v = 170 + 85 * R(); c.strokeStyle = 'rgb(' + [v * 0.96, v, v * 0.82].map(Math.round).join(',') + ')'; c.lineWidth = 3.4 + R() * 1.6; c.beginPath(); c.moveTo(H, y); c.lineTo(K, y - 62 - 8 * R()); c.stroke(); }
    c.fillStyle = 'rgb(236,226,176)'; c.fillRect(H, 0, 7, K); c.restore(); return ejSlika(cv);
  }
  // the barrier's concrete (512 px = 6 m along, two elements of 3 m; upwards the wall's profile, lower half the plain elements, upper half the whitewashed wall): joints, runs of dirt from the top, dust at the foot
  function ejBeton() {
    const W = 512, H = 128, [cv, c] = ejPlatno(W, H * 2), R = rng(2933);
    for (const bel of [0, 1]) {
      const Y = bel ? 0 : H, tal = Y + H * (1 - 0.5 / (bel ? 2.05 : 1.75)), rob = Y + H * 0.4 / (bel ? 2.05 : 1.75);   // (tal: the ground's line, rob: the top's outer edge)
      for (let e = 0; e < 2; e++) { const t = (bel ? 238 : 204) + 12 * R(), x = e * 256; c.fillStyle = 'rgb(' + (bel ? [t, t, t * 1.01] : [t, t, t * 1.02]).map(Math.round).join(',') + ')'; c.fillRect(x, Y, 256, H); }
      for (let k = 0; k < 420; k++) { const x = R() * W, y = Y + R() * H, a = 0.05 + 0.1 * R(); c.fillStyle = R() < 0.55 ? 'rgba(70,60,50,' + a + ')' : 'rgba(255,250,240,' + a + ')'; c.beginPath(); c.ellipse(x, Math.min(Y + H - 5, Math.max(Y + 5, y)), 1 + R() * 7, 1 + R() * 3, 0, 0, TAU); c.fill(); }
      for (let k = 0; k < (bel ? 26 : 44); k++) { const x = R() * W, l = 12 + R() * 58, g = c.createLinearGradient(0, rob, 0, rob + l), a = (bel ? 0.12 : 0.2) + 0.16 * R(); g.addColorStop(0, 'rgba(78,66,54,' + a + ')'); g.addColorStop(1, 'rgba(78,66,54,0)'); c.fillStyle = g; c.fillRect(x, rob, 2 + R() * 8, Math.min(l, Y + H - rob)); }
      const p = c.createLinearGradient(0, tal - 18, 0, tal); p.addColorStop(0, 'rgba(182,158,134,0)'); p.addColorStop(1, 'rgba(182,158,134,0.55)'); c.fillStyle = p; c.fillRect(0, tal - 18, W, 18); c.fillStyle = 'rgba(182,158,134,0.55)'; c.fillRect(0, tal, W, Y + H - tal);
      if (!bel) for (const x of [0, 256]) { c.fillStyle = 'rgba(255,250,240,0.35)'; c.fillRect(x + 3, Y, 3, H); c.fillRect((x + W - 6) % W, Y, 3, H); c.fillStyle = 'rgb(66,58,50)'; c.fillRect(x, Y, 3, H); c.fillRect((x + W - 2) % W, Y, 2, H); }
      // (close up, assumed: the pores of the cast face, the seam of the form, two lifting sockets with rust below them on each plain element; the brush's strokes on the white wall)
      for (let k = 0; k < (bel ? 60 : 260); k++) { const s = 1 + R() * 1.6; c.fillStyle = 'rgba(58,50,44,' + (0.25 + 0.35 * R()).toFixed(2) + ')'; c.fillRect(R() * W, rob + R() * (tal - rob), s, s); }
      if (!bel) { c.fillStyle = 'rgba(66,58,50,0.28)'; c.fillRect(0, rob + (tal - rob) * 0.52, W, 1.5); for (const e of [0, 256]) for (const q of [58, 194]) { const y = rob + (tal - rob) * 0.24, g = c.createLinearGradient(0, y, 0, y + 30); g.addColorStop(0, 'rgba(122,74,40,0.5)'); g.addColorStop(1, 'rgba(122,74,40,0)'); c.fillStyle = g; c.fillRect(e + q - 2, y, 5, 30); c.fillStyle = 'rgb(56,48,42)'; c.beginPath(); c.arc(e + q, y, 4, 0, TAU); c.fill(); c.fillStyle = 'rgba(255,250,240,0.5)'; c.fillRect(e + q - 3, y + 4, 6, 1.5); } }
    }
    ejCez(c, ejRelief(256, [[61, 0.8], [120, 0.8]], 2941, 160), 0, 0, W, 2 * H, 0.6);
    return ejSlika(cv);
  }
  // the square's paving (512 px = 4.8 m, tileable): stone slabs of 0.6 m, each of its own tone, worn joints, dust, one course of small setts
  function ejTlak() {
    const K = 512, [cv, c] = ejPlatno(K, K), R = rng(2934); c.fillStyle = 'rgb(150,140,126)'; c.fillRect(0, 0, K, K);
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { const m = i === 7 || j === 7 ? 2 : 1, d = 64 / m; for (let a = 0; a < m; a++) for (let b = 0; b < m; b++) { const t = (m > 1 ? 188 : 214) + 30 * R(), k = R() * 0.03; c.fillStyle = 'rgb(' + [t, t * (0.985 - k), t * (0.95 - k)].map(Math.round).join(',') + ')'; c.fillRect(i * 64 + a * d + 1, j * 64 + b * d + 1, d - 2, d - 2); c.fillStyle = 'rgba(255,255,255,0.16)'; c.fillRect(i * 64 + a * d + 1, j * 64 + b * d + 1, d - 2, 2); } }
    for (let k = 0; k < 260; k++) { const x = R() * K, y = R() * K; c.fillStyle = R() < 0.6 ? 'rgba(120,96,72,' + (0.05 + 0.1 * R()).toFixed(2) + ')' : 'rgba(255,248,236,0.1)'; c.beginPath(); c.ellipse(x, y, 2 + R() * 14, 2 + R() * 9, R() * TAU, 0, TAU); c.fill(); }
    // (close up: the slabs' lower edges in the shade, worn corners, sand blown into the joints)
    for (let j = 0; j < 8; j++) for (let i = 0; i < 8; i++) { c.fillStyle = 'rgba(84,68,52,0.3)'; c.fillRect(i * 64 + 1, j * 64 + 61, 62, 2); c.fillRect(i * 64 + 61, j * 64 + 1, 2, 62); if (R() < 0.4) { const a = R() < 0.5 ? 0 : 64, b = R() < 0.5 ? 0 : 64, q = 5 + R() * 9; c.fillStyle = 'rgba(176,152,122,0.75)'; c.beginPath(); c.moveTo(i * 64 + a, j * 64 + b); c.lineTo(i * 64 + a + (a ? -q : q), j * 64 + b); c.lineTo(i * 64 + a, j * 64 + b + (b ? -q : q)); c.fill(); } }
    ejCez(c, ejRelief(256, [[19, 1], [47, 0.9], [110, 0.7]], 2942, 170), 0, 0, K, K, 0.7);
    return ejSlika(cv);
  }
  // the pavement of the town's streets (8 x 4 m, K px = 4 m, tileable along the road), from the asphalt outwards: the kerb's face in its own shade, the kerb of 1 m blocks, then worn
  // slabs of 0.4 m, some sunken or missing, mended with plain concrete, the earth blown over them (the street by the amphitheatre on the open photograph; docs/proge/eljem.md, round 9)
  function ejPlocnik(K) {
    const W = K * 2, q = K / 4, [cv, c] = ejPlatno(W, K), R = rng(3107), p = 0.4 * q, ton = (t, k) => 'rgb(' + [t, t * (0.972 - k), t * (0.915 - k * 2)].map(Math.round).join(',') + ')';
    c.fillStyle = 'rgb(118,102,84)'; c.fillRect(0, 0, W, K);
    for (let j = 0; j < 10; j++) for (let i = 0; i < 20; i++) { const t = 178 + 20 * R() - (R() < 0.1 ? 24 : 0), k = R() * 0.03; if (R() < 0.008) continue; c.fillStyle = ton(t, k); c.fillRect(i * p + 0.7, 0.2 * q + j * p + 0.7, p - 1.4, p - 1.4); }
    for (let n = 0; n < 5; n++) { const i = Math.floor(R() * 17), j = 1 + Math.floor(R() * 6); c.fillStyle = ton(166 + 22 * R(), 0); c.fillRect(i * p, 0.2 * q + j * p, p * (1.6 + 1.6 * R()), p * (1 + 1.5 * R())); }
    for (let n = 0; n < 7; n++) { let x = R() * W, y = (0.3 + R() * 3.4) * q, a = R() * TAU; c.strokeStyle = 'rgba(70,58,46,0.55)'; c.lineWidth = Math.max(1, q * 0.012); c.beginPath(); c.moveTo(x, y); for (let k = 0; k < 7; k++) { a += (R() - 0.5) * 1.3; x += Math.cos(a) * q * 0.22; y += Math.sin(a) * q * 0.22; c.lineTo(x, y); } c.stroke(); }
    for (let n = 0; n < 170; n++) {   // (earth, some along the kerb, the outer edge buried in it; drawn again across the seam)
      const x = R() * W, e = R(), v = n > 90, y = (v ? 3.25 + 0.75 * Math.sqrt(R()) : e < 0.3 ? 0.25 + 0.35 * R() : 0.3 + 3.4 * R()) * q, r = (v ? 0.2 + 0.3 * R() : 0.12 + 0.5 * R() * R()) * q, a = v ? 0.95 : 0.1 + 0.3 * R();
      for (const dx of [-W, 0, W]) { const g = c.createRadialGradient(x + dx, y, 0, x + dx, y, r); g.addColorStop(0, 'rgba(172,148,118,' + a.toFixed(2) + ')'); g.addColorStop(0.6, 'rgba(172,148,118,' + (a * 0.6).toFixed(2) + ')'); g.addColorStop(1, 'rgba(172,148,118,0)'); c.fillStyle = g; c.fillRect(x + dx - r, y - r, 2 * r, 2 * r); }
    }
    for (let i = 0; i < 8; i++) { const t = 236 + 18 * R(); c.fillStyle = ton(t, 0); c.fillRect(i * q + 1, 0.05 * q, q - 2, 0.15 * q); c.fillStyle = 'rgba(255,250,238,0.35)'; c.fillRect(i * q + 1, 0.05 * q, q - 2, Math.max(1, 0.03 * q)); if (R() < 0.5) { c.fillStyle = 'rgba(120,98,74,0.3)'; c.fillRect((i + R() * 0.7) * q, 0.05 * q, 0.25 * q, 0.15 * q); } }
    c.fillStyle = 'rgb(74,66,58)'; c.fillRect(0, 0, W, 0.05 * q); c.fillStyle = 'rgba(70,58,46,0.5)'; c.fillRect(0, 0.2 * q, W, Math.max(1, 0.02 * q));
    for (const x of [0, K]) ejCez(c, ejRelief(256, [[19, 1], [47, 0.9], [110, 0.7]], 2942, 170), x, 0, K, K, 0.6);
    return ejSlika(cv);
  }
  // the greens' grass (K px = 5 m, tileable; docs/proge/eljem.md, round 9): low tufts with dark gaps between them, green, olive and straw, and trodden bare spots where the earth shows
  function ejTrava(K) {
    const [cv, c] = ejPlatno(K, K), R = rng(2935), m = K / 5, gol = [], d1 = (a, b) => { const d = Math.abs(a - b); return Math.min(d, K - d); };
    const po = (x, y, r, f) => { for (const ox of [0, K, -K]) for (const oy of [0, K, -K]) { const X = x + ox, Y = y + oy; if (X > -r && Y > -r && X < K + r && Y < K + r) f(X, Y); } };
    c.fillStyle = 'rgb(106,100,76)'; c.fillRect(0, 0, K, K); c.lineCap = 'round';
    for (let q = 0; q < 7; q++) { const x = R() * K, y = R() * K, r = (0.2 + 0.8 * R() * R()) * m; gol.push([x, y, r]); po(x, y, r, (X, Y) => { const g = c.createRadialGradient(X, Y, r * 0.15, X, Y, r); g.addColorStop(0, 'rgb(158,136,106)'); g.addColorStop(0.5, 'rgba(148,130,100,0.8)'); g.addColorStop(1, 'rgba(136,122,92,0)'); c.fillStyle = g; c.fillRect(X - r, Y - r, 2 * r, 2 * r); }); }
    for (let q = 0; q < 1700; q++) {
      const x = R() * K, y = R() * K, r = (0.06 + 0.11 * R()) * m, a0 = R() * TAU, s = R(), v0 = 0.8 + 0.42 * R(); let b = 9; for (const g of gol) b = Math.min(b, Math.hypot(d1(x, g[0]), d1(y, g[1])) / g[2]); if (R() > b * 1.25 - 0.1) continue;
      const C = s < 0.62 ? [92, 104, 70] : s < 0.86 ? [118, 117, 82] : [156, 145, 110], n = 13, L = []; for (let k = 0; k < n; k++) L.push([a0 + (k + R()) / n * TAU, r * (0.65 + 0.65 * R()), v0 * (0.72 + 0.56 * R())]);
      po(x, y, r * 1.4, (X, Y) => {
        c.fillStyle = 'rgba(46,46,26,0.5)'; c.beginPath(); c.ellipse(X + r * 0.3, Y + r * 0.25, r * 1.05, r * 0.95, 0, 0, TAU); c.fill(); c.lineWidth = Math.max(1, K / 340);
        for (const [a, l, v] of L) { c.strokeStyle = 'rgb(' + C.map(t => Math.min(255, Math.round(t * v))).join(',') + ')'; c.beginPath(); c.moveTo(X + Math.cos(a) * r * 0.12, Y + Math.sin(a) * r * 0.12); c.lineTo(X + Math.cos(a) * l, Y + Math.sin(a) * l); c.stroke(); } });
    }
    return ejSlika(cv);
  }
  // The mosque's picture (1024 x 512 px): a bay of its wall (3.6 x 8.3 m), a side of the minaret (3.6 x 18.6 m), the roof in plan (28 x 55 m; rob: the parapet's corners); the openings are an approximation
  function ejMoseja(rob) {
    const [cv, c] = ejPlatno(1024, 512), R = rng(2936), lin = (x, y, w, h, a, b) => { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, a); g.addColorStop(1, b); c.fillStyle = g; c.fillRect(x, y, w, h); }, kam = (t) => 'rgb(' + [t, t * 0.94, t * 0.86].map(Math.round).join(',') + ')';
    const lok = (x, y, w, h) => { c.beginPath(); c.moveTo(x, y + h); c.lineTo(x, y + w * 0.7); c.quadraticCurveTo(x + w * 0.05, y + w * 0.22, x + w / 2, y); c.quadraticCurveTo(x + w * 0.95, y + w * 0.22, x + w, y + w * 0.7); c.lineTo(x + w, y + h); c.closePath(); };   // (a pointed arch)
    const okno = (x, y, w, h, m) => {
      c.fillStyle = 'rgb(214,198,174)'; lok(x - w * 0.26, y - w * 0.34, w * 1.52, h + w * 0.34); c.fill(); c.strokeStyle = 'rgba(92,74,54,0.5)'; c.lineWidth = 1.5; c.stroke();
      c.save(); lok(x, y, w, h); c.clip(); c.fillStyle = 'rgb(44,50,52)'; c.fillRect(x, y, w, h); c.strokeStyle = 'rgb(92,132,118)'; c.lineWidth = 2;
      for (let q = 1; q < m; q++) { c.beginPath(); c.moveTo(x + w * q / m, y); c.lineTo(x + w * q / m, y + h); c.stroke(); } for (let q = y + 9; q < y + h; q += 13) { c.beginPath(); c.moveTo(x, q); c.lineTo(x + w, q); c.stroke(); }
      lin(x, y, w, h * 0.45, 'rgba(12,12,14,0.7)', 'rgba(12,12,14,0)'); c.fillStyle = 'rgba(12,12,14,0.4)'; c.fillRect(x, y, w * 0.1, h); c.restore();
      c.fillStyle = 'rgb(230,218,198)'; c.fillRect(x - w * 0.34, y + h, w * 1.68, 6); lin(x - w * 0.34, y + h + 6, w * 1.68, 8, 'rgba(60,48,36,0.5)', 'rgba(60,48,36,0)'); };
    c.fillStyle = 'rgb(238,236,232)'; c.fillRect(0, 0, 512, 512);
    for (let k = 0; k < 800; k++) { const r = 1 + R() * 10; c.fillStyle = (R() < 0.55 ? 'rgba(104,90,74,' : 'rgba(255,254,250,') + (0.03 + 0.08 * R()).toFixed(3) + ')'; c.beginPath(); c.ellipse(12 + (k & 1) * 256 + R() * 232, R() * 512, r, r * (0.4 + 0.6 * R()), 0, 0, TAU); c.fill(); }
    c.save(); c.beginPath(); c.rect(0, 0, 256, 512); c.clip();   // (the bay: the ground at y 475, a stone plinth to 0.8 m, the window from 1.9 to 4.7 m, the cornice at the roof's level)
    for (let y = 426; y < 512; y += 22) for (let x = -((y - 426) / 22 & 1) * 32; x < 256; x += 64) { c.fillStyle = kam(186 + 26 * R()); c.fillRect(x + 1, y + 1, 62, 20); }
    okno(94, 186, 68, 172, 4); c.fillStyle = 'rgb(222,208,186)'; c.fillRect(0, 36, 256, 14); lin(0, 50, 256, 10, 'rgba(60,48,36,0.45)', 'rgba(60,48,36,0)');
    for (let k = 0; k < 16; k++) lin(R() * 248, 52, 2 + R() * 7, 30 + R() * 110, 'rgba(96,80,62,' + (0.1 + 0.2 * R()).toFixed(2) + ')', 'rgba(96,80,62,0)');
    lin(0, 396, 256, 80, 'rgba(186,160,134,0)', 'rgba(186,160,134,0.6)'); c.restore();
    for (let y = 0; y < 512; y += 12) { const w = 22 - (y / 12 & 1) * 8; c.fillStyle = kam(200 + 20 * R()); c.fillRect(256, y + 0.5, w, 11); c.fillRect(512 - w, y + 0.5, w, 11); }   // (the minaret: corner stones, slits, a panel with two arches, a band of green tiles)
    okno(372, 372, 24, 34, 2); okno(372, 268, 24, 34, 2); c.fillStyle = 'rgb(222,208,186)'; c.fillRect(302, 78, 164, 128); c.fillStyle = 'rgb(232,228,220)'; c.fillRect(310, 84, 148, 122); okno(330, 112, 40, 84, 2); okno(398, 112, 40, 84, 2);
    for (let x = 278; x < 490; x += 8) for (let y = 46; y < 70; y += 8) { const t = 0.75 + 0.5 * R(); c.fillStyle = 'rgb(' + [66 * t, 112 * t, 92 * t].map(Math.round).join(',') + ')'; c.fillRect(x, y, 7, 7); }
    c.save(); c.beginPath(); c.rect(512, 0, 512, 512); c.clip(); c.fillStyle = 'rgb(180,176,170)'; c.fillRect(512, 0, 512, 512);   // (the roof: screed in strips, dust, dirt along the parapet)
    for (let y = 0; y < 512; y += 40) for (let x = 512; x < 1024; x += 86) { const t = 194 + 24 * R(); c.fillStyle = 'rgb(' + [t, t * 0.985, t * 0.955].map(Math.round).join(',') + ')'; c.fillRect(x + 1, y + 1, 85, 39); }
    for (let k = 0; k < 500; k++) { const r = 2 + R() * 16; c.fillStyle = (R() < 0.6 ? 'rgba(150,122,92,' : 'rgba(255,252,246,') + (0.04 + 0.1 * R()).toFixed(3) + ')'; c.beginPath(); c.ellipse(512 + R() * 512, R() * 512, r, r * 0.5, 0, 0, TAU); c.fill(); }
    for (const [w, a] of [[26, 0.16], [14, 0.2], [6, 0.3]]) { c.strokeStyle = 'rgba(92,74,56,' + a + ')'; c.lineWidth = w; c.beginPath(); rob.forEach((q, k) => c[k ? 'lineTo' : 'moveTo'](q[0] * 1024, (1 - q[1]) * 512)); c.closePath(); c.stroke(); }
    c.restore(); ejCez(c, ejRelief(256, [[13, 1], [37, 1], [90, 0.7]], 2943, 150), 0, 0, 1024, 512, 0.6); c.fillStyle = '#fff'; c.fillRect(1006, 0, 18, 18);   // (white for the parts without a picture)
    const t = ejSlika(cv); t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; return t;
  }
  // The amphitheatre's stone (512 px = 8 m, tileable; multiplied by the model's own colours): courses of half a metre, blocks 0.8 to 1.4 m
  // long, each of its own tone, a light upper edge, worn joints, pits and dark runs (the courses read off the interior photo, their sizes assumed)
  function ejKamen() {
    const S = 512, cv = document.createElement('canvas'); cv.width = cv.height = S;
    const c = cv.getContext('2d'), R = rng(238); c.fillStyle = '#9d948a'; c.fillRect(0, 0, S, S);
    for (let r = 0; r < 16; r++) {
      const ws = []; let sum = 0; while (sum < S) { const w = 52 + 40 * R(); ws.push(w); sum += w; }
      let x = R() * 70; const y = r * 32;
      for (const w0 of ws) {
        const w = w0 * S / sum, t = 204 + 40 * R(), k = R(), j = 0.8 + R() * 1.5, pit = []; for (let q = 0; q < 9; q++) pit.push([R(), R(), R(), R()]);
        for (const o of [-S, 0]) {
          if (x + o >= S || x + o + w <= 0) continue; const X = x + o;
          const col = (f) => 'rgb(' + [t * f, t * f * (0.965 + 0.02 * k), t * f * (0.91 + 0.06 * k)].map(v => Math.min(255, Math.round(v))).join(',') + ')';
          c.fillStyle = col(1); c.fillRect(X + j / 2, y + j / 2, w - j, 32 - j);
          c.fillStyle = col(1.07); c.fillRect(X + j / 2, y + j / 2, w - j, 2.5); c.fillStyle = col(0.86); c.fillRect(X + j / 2, y + 30 - j / 2, w - j, 2);
          for (const [a, b, e, f] of pit) { c.fillStyle = f < 0.6 ? 'rgba(70,58,48,' + (0.12 + 0.3 * e).toFixed(2) + ')' : 'rgba(255,250,240,0.22)'; c.beginPath(); c.ellipse(X + 4 + a * (w - 8), y + 4 + b * 24, 1 + 4 * e, 0.8 + 2.2 * e * f, 0, 0, TAU); c.fill(); }
          if (k > 0.93) { c.fillStyle = 'rgba(52,42,34,0.5)'; c.fillRect(X + w * 0.3, y + 6, 7 + 8 * j, 9); }   // (a put-log hole or a lost corner)
        }
        x += w;
      }
    }
    for (let q = 0; q < 26; q++) { const X = R() * S, w = 3 + R() * 12, h = 60 + R() * 200, y = R() * S, g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, 'rgba(60,48,40,0.2)'); g.addColorStop(1, 'rgba(60,48,40,0)'); c.fillStyle = g; c.fillRect(X, y, w, h); }
    ejCez(c, ejRelief(512, [[67, 0.8], [150, 1]], 2944, 190), 0, 0, S, S, 0.5);   // (the weathered faces of the sandstone)
    c.fillStyle = '#ddd6ca'; c.fillRect(252, 236, 8, 8);   // (the plain spot: every level face takes its colour here)
    const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }
  // its place on the model (the GLB carries no texture coordinates): the courses run level round the oval's centre (cx, cz), into the depth on the reveals and the radial walls
  function ejKamenUV(geo, cx, cz) {
    const p = geo.attributes.position, n = geo.attributes.normal, uv = new Float32Array(p.count * 2);
    for (let i = 0; i < p.count; i++) {
      const X = p.getX(i) - cx, Z = p.getZ(i) - cz, r = Math.hypot(X, Z) || 1, nx = n.getX(i), ny = n.getY(i), nz = n.getZ(i);
      if (ny > 0.7) { uv[2 * i] = 256 / 512; uv[2 * i + 1] = 1 - 240 / 512; continue; }
      const f = Math.atan2(Z, X) - 0.4, a = Math.atan2(Math.sin(f), Math.cos(f)) * 72.574, rad = Math.abs(nx * X + nz * Z) / r;   // (57 repeats round; the seam in the second gap)
      uv[2 * i] = (rad < 0.37 ? r : a) / 8; uv[2 * i + 1] = (ny < -0.7 ? a : p.getY(i)) / 8;
    }
    geo.setAttribute('uv', new THREE.BufferAttribute(uv, 2));
  }

  // The ground close up (512 px = 16 m, tileable) for the ground's shader: r the soil's dust, crumbs and clods; over it what lies and grows on it, stones and tufts of dry grass: g its
  // light, its own shade on the side away from the sun (which stands over -x and +z) with it, b its kind (0 stone, 1 grass), a its order (the shader takes more or fewer by the place)
  function ejTla() {
    const S = 512, r = rng(771), d = new Uint8Array(S * S * 4), F = ejVisine(S, [[5, 0.2], [13, 0.12], [37, 0.22], [97, 0.8], [211, 1]], 771), E = ejVisine(S, [[73, 1], [128, 1.2], [230, 1]], 2945);
    const at = (i, j) => ((j % S) + S) % S * S + ((i % S) + S) % S, pika = (i, j, g, b, a) => { const k = at(i, j) * 4; d[k + 1] = clamp(g * 255, 0, 255); d[k + 2] = b * 255; d[k + 3] = a * 255; };
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) d[at(i, j) * 4] = clamp(((F[at(i, j)] / 2.34 - 0.5) * 1.3 + 0.5 + ((E[at(i + 1, j)] - E[at(i - 1, j)]) * 0.87 - (E[at(i, j + 1)] - E[at(i, j - 1)]) * 0.5) * 0.3) * 255, 0, 255);
    for (let n = 0; n < 2600; n++) {   // the stones (4 to 18 cm, every fortieth up to 35)
      const cx = r() * S, cy = r() * S, R0 = 0.6 + 2.3 * r() ** 3 + (n % 40 === 0 ? 2.4 : 0), sp = 0.6 + 0.4 * r(), ro = r() * 3.14, c = Math.cos(ro), q = Math.sin(ro), red = 0.06 + 0.94 * r(), sv = 0.45 + 0.35 * r();
      for (let j = Math.floor(cy - R0 * 1.6 - 1); j <= cy + R0 * 1.6 + 1; j++) for (let i = Math.floor(cx - R0 * 1.6 - 1); i <= cx + R0 * 1.6 + 1; i++) {
        const x = i - cx, y = j - cy, u = (x * c + y * q) / R0, v = (-x * q + y * c) / (R0 * sp), e = Math.hypot(u, v) + 0.12 * Math.sin(Math.atan2(v, u) * 5 + n), l = (y * 0.5 - x * 0.87) / R0;
        if (e < 1) pika(i, j, sv + l * 0.32, 0, red); else if (l < 0 && e < 1.6) pika(i, j, 0.05, 0, red);
      }
    }
    for (let n = 0; n < 420; n++) {   // the tufts (10 to 45 cm from the foot): the shade under them, over it the blades
      const cx = r() * S, cy = r() * S, D = 3 + 11 * r() ** 2, red = 0.06 + 0.94 * r(), f = r() * 6.28;
      for (let j = -Math.ceil(D); j <= D; j++) for (let i = -Math.ceil(D); i <= D; i++) if (Math.hypot(i - D * 0.2, j + D * 0.12) / D + 0.14 * Math.sin(Math.atan2(j, i) * 3 + f) + 0.1 * Math.sin(Math.atan2(j, i) * 7 + f) < 0.74) pika(Math.round(cx) + i, Math.round(cy) + j, 0.06 + 0.12 * r(), 1, red);
      for (let k = 22 + D * 5; k > 0; k--) { const a = r() * 6.283, l = D * (0.35 + 0.65 * r()), b0 = 0.5 + 0.5 * r(), kr = (r() - 0.5) * 0.14;
        for (let t = D * 0.3 * r(); t < l; t += 0.7) pika(Math.round(cx + Math.cos(a + kr * t) * t), Math.round(cy + Math.sin(a + kr * t) * t), b0 * (0.5 + 0.5 * t / l), 1, red); }
    }
    const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true; return t;
  }
  // The ground's material: the vertex colours are the soil's own tone, the shader adds what is seen from close by: crumbs, stones, dry grass, the furrows and the
  // balks of the parcels (P the parcels' table 32 x 32, uEjR their direction and size). aMix: field, dry grass, stones, the dust beside the asphalt
  // uSen, uSenR: the soft shade at the foot of the houses and under the crowns (ejSenca), its place on the ground [x0, z0, 1 / width, 1 / depth]
  // What changes slowly (the large blotches, the dust) is worked out once at the vertices when the track is built (dodajMesaj), the grain is read once a pixel (polno: once more, 84 m wide and blurred: patches of 5 to 17 m), the parcels
  // and the shade only where there are any; polno (not on the lowest tier): the furrows wander and the fields have their own slow blotches, from the vertices too (28. 12. 2026)
  // (eS: under the warm sun the soil's hue is held between Sentinel-2's grey (July to October) and the warmer sand of the open photographs, under the rain's neutral light
  // it is warmed a little: the user, 28. 12. 2026: the new look with warmer colours; docs/proge/eljem.md, round 8)
  function ejTlaMat(tex, par, smer, uSen, uSenR, polno, ostro, njive = true, senca = true) {
    const m = new THREE.MeshLambertMaterial({ vertexColors: true });
    m.customProgramCacheKey = () => 'ejTla' + [polno, ostro, njive, senca].map(Number).join('');
    m.onBeforeCompile = (sh) => {
      sh.uniforms.uEjT = { value: tex }; sh.uniforms.uEjP = { value: par }; sh.uniforms.uEjR = { value: smer }; sh.uniforms.uEjS = uSen; sh.uniforms.uEjSr = uSenR;
      sh.vertexShader = 'attribute vec4 aMix; attribute float aLisa; uniform vec4 uEjR, uEjSr; varying vec4 vEjA, vEjB, vEjQ; varying float vEjL;\n' + sh.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>
  {
    vec2 eW = position.xz; float eFar = smoothstep(30.0, 110.0, -mvPosition.z);
    vEjA = vec4(eW * 0.0625, (eW - uEjSr.xy) * uEjSr.zw);
    vEjB = vec4(aMix.x, aMix.y * 2.2 - 0.6, mix(0.96 - aMix.z, 1.2, eFar), 1.0 - smoothstep(25.0, 75.0, -mvPosition.z));
    vEjL = aLisa;
#if NUM_DIR_LIGHTS > 0
    { vec3 eS = directionalLights[0].color; vColor.rgb *= mix(vec3(1.03, 1.0, 0.93), ${polno ? 'vec3(1.0, 1.0, 0.96)' : 'vec3(1.02, 1.0, 0.97)'}, smoothstep(1.02, 1.2, eS.r / max(eS.b, 0.01))); }
#endif
    vEjQ = vec4(dot(eW, uEjR.xy), dot(eW, vec2(-uEjR.y, uEjR.x)), 0.52 * (1.0 - 0.6 * eFar), 1.0 - aMix.w * 0.5);
  }`);
      sh.fragmentShader = 'uniform sampler2D uEjT, uEjP, uEjS; uniform vec4 uEjR; varying vec4 vEjA, vEjB, vEjQ; varying float vEjL;\n' + sh.fragmentShader.replace('#include <color_fragment>', `#include <color_fragment>
  {
    vec4 eA = texture2D(uEjT, vEjA.xy${ostro ? ', -0.6' : ''}); float eH = eA.r - 0.5, eL = ${polno ? 'texture2D(uEjT, vEjA.yx * 0.19 + 0.37, 5.0).r - 0.5' : '0.0'}, eG = vEjB.y + eL * 1.1; vec3 c = diffuseColor.rgb * (1.0 + eH * vEjQ.z + eL * 0.7);
${njive ? `    if (vEjB.x > 0.01) {
      vec2 eQ = vEjQ.xy; float eRow = floor(eQ.y / uEjR.w); eQ.x += uEjR.z * fract(eRow * 0.382);
      vec2 eI = floor(eQ / uEjR.zw), eF = eQ - eI * uEjR.zw; vec4 eP = texture2D(uEjP, (mod(eI, 32.0) + 0.5) / 32.0); float eB = ${polno ? 'vEjL' : '0.0'};
      vec2 eE = min(eF, uEjR.zw - eF); float eBd = 1.0 - clamp((min(eE.x, eE.y) + eH * 1.6 - 0.7) * 0.83, 0.0, 1.0), eK = vEjB.x * (1.0 - eBd);
      c *= mix(vec3(1.0), mix(vec3(1.0), vec3(0.8, 0.77, 0.765), eP.r) * (0.88 + 0.24 * eP.b), eK) * (1.0 + eB * 0.2);
      c *= 1.0 + eK * eP.r * vEjB.w * (cos((mix(eF.y, eF.x, eP.g) + eH * 0.55 + eB * 0.45) * 8.976) * 0.5 - 0.05) * 0.3;
      eG += vEjB.x * (eP.a * 0.35 + eBd * 0.6);
    }` : ''}
    c = mix(c, mix(vec3(0.8, 0.74, 0.67), mix(vec3(0.66, 0.59, 0.46), vec3(0.42, 0.42, 0.33), clamp(0.45 + eL * 4.0, 0.0, 1.0)), eA.b) * (0.24 + 0.96 * eA.g), clamp((eA.a - mix(vEjB.z, 1.0 - eG, eA.b)) * 8.0, 0.0, 1.0) * vEjQ.w);
${senca ? `    if (vEjA.z > 0.0 && vEjA.z < 1.0 && vEjA.w > 0.0 && vEjA.w < 1.0) c *= vec3(1.0) - texture2D(uEjS, vEjA.zw).r * (0.8 + 0.4 * eA.r) * vec3(0.6, 0.63, 0.65);` : ''}
    diffuseColor.rgb = c;
  }`);
    };
    return m;
  }

  // The soft shade on the ground (grey, k metres a pixel): what stands on it keeps the sky's light off the soil at its foot. liki: [the outline's points, the reach in metres,
  // the strength], krogi: [x, z, radius, strength]; the edge of the picture stays empty, so that the ground beyond it has none
  function ejSenca(liki, krogi, box, k) {
    const W = Math.ceil((box[1] - box[0]) / k), H = Math.ceil((box[3] - box[2]) / k), cv = document.createElement('canvas'); cv.width = W; cv.height = H;
    const c = cv.getContext('2d'); c.fillStyle = '#000'; c.fillRect(0, 0, W, H); c.lineJoin = 'round';
    for (const [pts, d, a] of liki) {
      c.beginPath(); pts.forEach((p, i) => c[i ? 'lineTo' : 'moveTo']((p[0] - box[0]) / k, (p[1] - box[2]) / k)); c.closePath();
      c.strokeStyle = c.fillStyle = 'rgba(255,255,255,' + a * 0.1 + ')'; for (let q = 0; q < 12; q++) { c.lineWidth = Math.max(1, 2 * d * (1 - q / 12) ** 1.4 / k); c.stroke(); } for (let q = 0; q < 6; q++) c.fill();
    }
    for (const [x, z, r, a] of krogi) { const X = (x - box[0]) / k, Z = (z - box[2]) / k, R = r / k, g = c.createRadialGradient(X, Z, 0, X, Z, R); g.addColorStop(0, 'rgba(255,255,255,' + a + ')'); g.addColorStop(0.35, 'rgba(255,255,255,' + a * 0.6 + ')'); g.addColorStop(1, 'rgba(255,255,255,0)'); c.fillStyle = g; c.fillRect(X - R, Z - R, 2 * R, 2 * R); }
    c.strokeStyle = '#000'; c.lineWidth = 4; c.strokeRect(0, 0, W, H);
    const q = c.getImageData(0, 0, W, H).data, d = new Uint8Array(W * H); for (let i = 0; i < d.length; i++) d[i] = q[i * 4];
    const t = new THREE.DataTexture(d, W, H, THREE.LuminanceFormat); t.unpackAlignment = 1; t.magFilter = t.minFilter = THREE.LinearFilter; t.generateMipmaps = false; t.needsUpdate = true; return t;
  }

  // The town's pictures, 8 x 4 cells of 3.2 x 3.1 m (one bay of one storey) or of one whole roof, greyish white, so that the vertex colours give the tone.
  // 0-2 plaster (clean, patched, stained), 3 plain white (everything without a picture), 4 bare masonry, 5 half fallen plaster, 6, 7, 24, 25 roofs,
  // 8-15 windows, 16-22 doors and shutters, 23 plaster with a downpipe, 26 a yard's floor, 27 blind arch
  function ejAtlas(K) {
    const c = document.createElement('canvas'); c.width = 8 * K; c.height = 4 * K;
    const x = c.getContext('2d'), r = rng(772), S = 256;
    const relO = ejRelief(S, [[9, 1.4], [21, 1.4], [53, 1], [110, 0.6]], 2946, 150), relS = ejRelief(S, [[64, 0.7], [128, 1]], 2947, 120);   // (the plaster, thrown on and smoothed by hand; the roof's screed)
    const cel = (n, f) => { x.save(); x.translate((n % 8) * K, Math.floor(n / 8) * K); x.scale(K / S, K / S); x.beginPath(); x.rect(0, 0, S, S); x.clip(); f(); x.restore(); };
    const pol = (b, a, w, h, q) => { x.fillStyle = b; x.fillRect(a, w, h, q); };
    const lise = (n, a, temna = 0.5, R1 = 60) => { for (let k = 0; k < n; k++) { const R0 = 14 + r() * R1, px = 24 + r() * 208, py = 24 + r() * 208, t = r() < temna ? '140,116,88' : '255,252,244', g = x.createRadialGradient(px, py, 0, px, py, R0); g.addColorStop(0, `rgba(${t},${a * (0.3 + 0.7 * r())})`); g.addColorStop(1, `rgba(${t},0)`); x.fillStyle = g; x.fillRect(px - R0, py - R0, 2 * R0, 2 * R0); } };
    const zrno = (n, a) => { for (let k = 0; k < n; k++) { const g = 110 + r() * 145, w = 1 + r() * 2.6; pol(`rgba(${g},${g * 0.96},${g * 0.88},${a})`, r() * S, r() * S, w, w); } };
    const curek = (px, py, w, h, a) => { const g = x.createLinearGradient(0, py, 0, py + h); g.addColorStop(0, `rgba(96,78,58,${a})`); g.addColorStop(1, 'rgba(96,78,58,0)'); x.fillStyle = g; x.fillRect(px, py, w, h); };
    const razpoka = (px, py, n, a) => { x.strokeStyle = `rgba(70,56,42,${a})`; x.lineWidth = 1.2; x.beginPath(); x.moveTo(px, py); for (let k = 0; k < n; k++) x.lineTo(px += (r() - 0.45) * 22, py += 6 + r() * 14); x.stroke(); };
    const omet = (st = 1) => { pol('#e9e6e0', 0, 0, S, S); lise(12, 0.2 * st); zrno(700, 0.16); ejCez(x, relO, 0, 0, S, S, 0.8); for (let k = 0; k < 9; k++) curek(r() * S, 0, 2 + r() * 7, 30 + r() * 120, 0.16 * st * r()); };
    const zid = (px, py, w, h) => { x.save(); x.beginPath(); x.rect(px, py, w, h); x.clip(); pol('#8d7a63', px, py, w, h); for (let y = py - 6; y < py + h; y += 15) for (let q = px - r() * 20; q < px + w;) { const l = 16 + r() * 26, g = 150 + r() * 70; pol(`rgb(${g},${g * 0.87},${g * 0.71})`, q + 1, y + 1, l - 2.4, 12.6 - r() * 2); pol('rgba(255,245,225,.25)', q + 1, y + 1, l - 2.4, 2); q += l; } x.restore(); };
    const luknja = (px, py, R0) => { x.save(); x.beginPath(); for (let k = 0; k < 14; k++) { const a = k / 14 * 6.283, q = R0 * (0.6 + 0.6 * r()); x.lineTo(px + Math.cos(a) * q * 1.3, py + Math.sin(a) * q); } x.closePath(); x.clip(); zid(px - R0 * 2, py - R0 * 2, R0 * 4, R0 * 4); x.lineWidth = 5; x.strokeStyle = 'rgba(70,54,38,.45)'; x.stroke(); x.restore(); };
    const senca = (px, py, w, h, t = 9) => { let g = x.createLinearGradient(0, py, 0, py + t * 1.8); g.addColorStop(0, 'rgba(20,16,14,.62)'); g.addColorStop(1, 'rgba(20,16,14,0)'); x.fillStyle = g; x.fillRect(px, py, w, t * 1.8); g = x.createLinearGradient(px, 0, px + t, 0); g.addColorStop(0, 'rgba(20,16,14,.5)'); g.addColorStop(1, 'rgba(20,16,14,0)'); x.fillStyle = g; x.fillRect(px, py, t, h); };
    const rob = (px, py, w, h, b = 8) => { pol('#f6f4ef', px - b, py - b, w + 2 * b, h + 2 * b); x.strokeStyle = 'rgba(90,74,56,.45)'; x.lineWidth = 1.5; x.strokeRect(px - b, py - b, w + 2 * b, h + 2 * b); };
    const polica = (px, py, w) => { pol('#f3f0ea', px - 12, py, w + 24, 9); pol('rgba(50,38,28,.5)', px - 12, py + 9, w + 24, 5); for (let k = 0; k < 4; k++) curek(px - 8 + r() * (w + 16), py + 12, 3 + r() * 6, 26 + r() * 50, 0.3); };
    const steklo = (px, py, w, h) => { const g = x.createLinearGradient(px, py, px + w, py + h); g.addColorStop(0, '#2b3338'); g.addColorStop(0.55, '#46545c'); g.addColorStop(1, '#23292d'); x.fillStyle = g; x.fillRect(px, py, w, h); };
    const naoknica = (px, py, w, h, b, t) => { pol(b, px, py, w, h); for (let y = py + 8; y < py + h - 7; y += 6) { pol('rgba(0,0,0,.34)', px + 6, y, w - 12, 2.4); pol('rgba(255,255,255,.2)', px + 6, y + 2.6, w - 12, 1.4); } x.strokeStyle = t; x.lineWidth = 2; x.strokeRect(px + 1, py + 1, w - 2, h - 2); };
    const mreza = (px, py, w, h) => { x.strokeStyle = '#e8e6df'; x.lineWidth = 2.6; x.beginPath(); for (let q = px + 9; q < px + w - 3; q += 13) { x.moveTo(q, py); x.lineTo(q, py + h); } for (const t of [0.3, 0.7]) { x.moveTo(px, py + h * t); x.lineTo(px + w, py + h * t); } x.stroke(); };
    const M = '#3f74a6', RJ = '#80603f', SI = '#a9aca6', ZE = '#5e8468', T = 'rgba(20,16,14,.55)';
    cel(0, () => omet(0.6)); cel(1, () => { omet(1); luknja(70, 190, 26); pol('rgba(214,205,190,.8)', 140, 40, 70, 46); razpoka(180, 90, 9, 0.5); }); cel(2, () => { omet(1.6); razpoka(60, 10, 12, 0.55); for (let k = 0; k < 7; k++) curek(r() * S, 0, 5 + r() * 14, 90 + r() * 120, 0.3); });
    cel(3, () => pol('#ffffff', 0, 0, S, S)); cel(4, () => { zid(0, 0, S, S); lise(6, 0.25); ejCez(x, relS, 0, 0, S, S, 0.8); }); cel(5, () => { omet(1.2); luknja(60, 200, 48); luknja(150, 226, 40); luknja(212, 70, 26); razpoka(120, 20, 8, 0.5); });
    const okna = [
      () => { rob(84, 66, 88, 108); naoknica(84, 66, 43, 108, M, T); naoknica(129, 66, 43, 108, M, T); senca(84, 66, 88, 108, 5); polica(84, 174, 88); },
      () => { rob(88, 66, 80, 108); steklo(88, 66, 80, 108); senca(88, 66, 80, 108); naoknica(42, 66, 42, 108, M, T); naoknica(172, 66, 42, 108, M, T); polica(88, 174, 80); },
      () => { rob(84, 66, 88, 108); naoknica(84, 66, 43, 108, RJ, T); naoknica(129, 66, 43, 108, RJ, T); senca(84, 66, 88, 108, 5); polica(84, 174, 88); },
      () => { rob(80, 70, 96, 104); steklo(80, 70, 96, 104); senca(80, 70, 96, 104); mreza(80, 70, 96, 104); polica(80, 174, 96); },
      () => { rob(86, 64, 84, 110, 5); pol('#dedbd2', 86, 64, 84, 110); steklo(92, 70, 33, 98); steklo(131, 70, 33, 98); senca(86, 64, 84, 110, 7); polica(86, 174, 84); },
      () => { rob(104, 58, 48, 56, 6); steklo(104, 58, 48, 56); senca(104, 58, 48, 56, 7); mreza(104, 58, 48, 56); polica(104, 114, 48); },
      () => { rob(84, 66, 88, 108); naoknica(84, 66, 43, 108, ZE, T); naoknica(129, 66, 43, 108, ZE, T); senca(84, 66, 88, 108, 5); polica(84, 174, 88); },
      () => { rob(84, 66, 88, 108); naoknica(84, 66, 43, 108, SI, T); steklo(129, 66, 43, 108); senca(84, 66, 88, 108, 7); polica(84, 174, 88); }];
    okna.forEach((f, k) => cel(8 + k, () => { omet(1); if (k % 3 === 1) razpoka(30, 30, 7, 0.4); f(); }));
    const krilo = (b, px, py, w, h, n) => { pol(b, px, py, w, h); for (let k = 0; k < n; k++) { const q = px + k * w / n; x.strokeStyle = T; x.lineWidth = 2; x.strokeRect(q + 1, py + 1, w / n - 2, h); for (let j = 0; j < 3; j++) { const y = py + 12 + j * h / 3.1; x.strokeStyle = 'rgba(0,0,0,.4)'; x.strokeRect(q + 9, y, w / n - 18, h / 3.1 - 12); x.strokeStyle = 'rgba(255,255,255,.24)'; x.strokeRect(q + 11, y + 2, w / n - 22, h / 3.1 - 16); } } pol('#d9c27a', px + w / n - 7, py + h * 0.52, 4, 11); };
    const rolo = (b) => { rob(30, 46, 196, 210, 7); pol(b, 30, 46, 196, 210); for (let y = 50; y < S; y += 7) { pol('rgba(0,0,0,.26)', 30, y, 196, 2.4); pol('rgba(255,255,255,.22)', 30, y + 2.6, 196, 1.6); } senca(30, 46, 196, 210, 8); pol('rgba(120,96,66,.35)', 30, 226, 196, 30); };
    const lok = (b) => { x.fillStyle = '#f4f1ea'; x.beginPath(); x.moveTo(58, S); x.lineTo(58, 118); x.arc(128, 118, 70, Math.PI, 0); x.lineTo(198, S); x.fill(); x.strokeStyle = 'rgba(90,74,56,.5)'; x.lineWidth = 2; x.stroke(); x.save(); x.beginPath(); x.moveTo(74, S); x.lineTo(74, 120); x.arc(128, 120, 54, Math.PI, 0); x.lineTo(182, S); x.clip(); krilo(b, 74, 66, 108, 190, 2); senca(74, 66, 108, 190, 8); x.restore(); };
    cel(16, () => { omet(1); rob(76, 72, 104, 190); krilo(M, 76, 72, 104, 190, 2); senca(76, 72, 104, 190, 7); }); cel(17, () => { omet(1); lok(M); }); cel(18, () => { omet(1); rob(82, 74, 92, 190); krilo(RJ, 82, 74, 92, 190, 2); senca(82, 74, 92, 190, 7); }); cel(19, () => { omet(1.2); rob(34, 60, 188, 200, 6); krilo('#74807c', 34, 60, 188, 200, 4); senca(34, 60, 188, 200, 7); });
    cel(20, () => { omet(1); rolo('#b3b3ab'); }); cel(21, () => { omet(1); rolo('#5b86ad'); }); cel(22, () => { omet(1); rob(88, 76, 80, 190); krilo('#d8d5cb', 88, 76, 80, 190, 1); senca(88, 76, 80, 190, 7); }); cel(23, () => { omet(1.4); pol('rgba(60,46,34,.4)', 47, 0, 5, S); pol('#c9c4b8', 38, 0, 9, S); pol('rgba(255,255,255,.4)', 40, 0, 2, S); });
    const streha = (st, fug) => { pol('#dcd7cd', 0, 0, S, S); lise(26, 0.3 * st, 0.55, 70); zrno(1300, 0.2); ejCez(x, relS, 0, 0, S, S, 0.45); for (let k = 0; k < fug; k++) { x.strokeStyle = 'rgba(110,94,74,.3)'; x.lineWidth = 1.6; x.beginPath(); const q = 256 * (k + 0.7 + r() * 0.6) / (fug + 1); if (k % 2) { x.moveTo(0, q); x.lineTo(S, q + (r() - 0.5) * 8); } else { x.moveTo(q, 0); x.lineTo(q + (r() - 0.5) * 8, S); } x.stroke(); }
      for (let k = 0; k < 3 * st; k++) { const a = r() * 200, b = r() * 200; pol(r() < 0.5 ? 'rgba(244,240,231,.55)' : 'rgba(150,134,112,.4)', a, b, 24 + r() * 60, 16 + r() * 44); } for (let k = 0; k < 2; k++) razpoka(r() * S, r() * 120, 10, 0.4);
      for (const [a, b, w, h] of [[0, 0, S, 16], [0, 0, 16, S], [0, S - 9, S, 9], [S - 9, 0, 9, S]]) { const g = w > h ? x.createLinearGradient(0, b < 9 ? 0 : S, 0, b < 9 ? h : S - h) : x.createLinearGradient(a < 9 ? 0 : S, 0, a < 9 ? w : S - w, 0); g.addColorStop(0, 'rgba(84,68,50,.55)'); g.addColorStop(1, 'rgba(84,68,50,0)'); x.fillStyle = g; x.fillRect(a, b, w, h); } };
    cel(6, () => streha(0.8, 2)); cel(7, () => streha(1.5, 3)); cel(24, () => streha(1.2, 0)); cel(25, () => streha(2, 4));
    cel(26, () => { pol('#cfc4b2', 0, 0, S, S); for (let a = 0; a < S; a += 21) for (let b = 0; b < S; b += 21) { const g = 178 + r() * 44; pol(`rgb(${g},${g * 0.93},${g * 0.83})`, a + 0.8, b + 0.8, 19.6, 19.6); } lise(14, 0.35, 0.7); ejCez(x, relS, 0, 0, S, S, 0.6); });
    cel(27, () => { omet(0.8); x.fillStyle = 'rgba(120,104,84,.4)'; x.beginPath(); x.moveTo(70, 214); x.lineTo(70, 110); x.arc(128, 110, 58, Math.PI, 0); x.lineTo(186, 214); x.fill(); x.fillStyle = '#dcd8cf'; x.beginPath(); x.moveTo(78, 214); x.lineTo(78, 114); x.arc(130, 114, 52, Math.PI, 0); x.lineTo(186, 214); x.fill(); });
    // the bare walls of unfinished storeys, as on the photographs of the town (docs/proge/eljem.md, round 9): grey concrete block and red hollow brick between concrete posts, each plain and with a window not yet put in
    const zidak = (w, h, fuga, barve) => { pol(fuga, 0, 0, S, S); for (let b = 0, q = 0; b < S; b += h, q++) for (let a = q % 2 ? -w / 2 : 0; a < S; a += w) { const t = barve[r() < 0.16 ? 1 : 0], g = 0.88 + 0.24 * r(); pol(`rgb(${t.map(v => Math.round(v * g)).join()})`, a + 0.9, b + 0.9, w - 1.8, h - 1.8); pol('rgba(255,248,236,.14)', a + 0.9, b + 0.9, w - 1.8, 1.5); pol('rgba(44,30,20,.2)', a + 0.9, b + h - 2.6, w - 1.8, 1.7); } lise(9, 0.26, 0.6, 50); ejCez(x, relS, 0, 0, S, S, 0.5); };
    const beton = (a, b, w, h) => { pol('#a8a194', a, b, w, h); pol('rgba(255,250,240,.2)', a, b, w, 2); pol('rgba(50,38,28,.25)', a, b + h - 2, w, 2); };
    const odprtina = () => { const g = x.createLinearGradient(0, 62, 0, 176); g.addColorStop(0, '#1b1716'); g.addColorStop(1, '#3d342e'); beton(70, 46, 116, 16); x.fillStyle = g; x.fillRect(84, 62, 88, 114); pol('rgba(190,172,148,.55)', 166, 62, 6, 114); beton(78, 176, 100, 8); };
    const siv = () => zidak(32, 16, '#b3ab9c', [[164, 157, 145], [146, 138, 126]]), ope = () => { zidak(24, 16, '#ab9884', [[172, 110, 84], [148, 96, 76]]); beton(0, 0, S, 17); beton(0, 0, 9, S); beton(S - 9, 0, 9, S); };
    cel(28, siv); cel(29, () => { siv(); odprtina(); }); cel(30, ope); cel(31, () => { ope(); odprtina(); });
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
  }
  const ejUV = (n, a, b) => [(n % 8 + 0.014 + a * 0.972) / 8, 1 - (Math.floor(n / 8) + 0.986 - b * 0.972) / 4];   // a place in the cell n: a to the right, b upwards

  function buildElJem(scene, tex, opts) {
    const R = rng(2895), N = T.N, ds = T.ds, sStart = T.startS, sFin = T.finishS, iE = N - 1, def = T.def, L = T.len, LD = EJ_DATA;
    if (!def.dem) { def.dem = LD.dem; def.lc = LD.lc; }   // (nrPrep reads the corridor's terrain and land cover from the track)
    const root = new THREE.Group(); scene.add(root);
    const out = { root, dyn: {}, groundH: nrGround, camFloor: nrGround, props: [], farClip: true, ownTex: [], noSnow: true };   // (noSnow: El Jem's winter is mild and dry, some 10-11 °C in January, snow unheard of: winter brings rain, render.js snowy)
    const nizka = !!(API.LOD && API.LOD.tier === 0), visoka = !(API.LOD && API.LOD.tier < 2), ownTex = (t) => { t.anisotropy = 1; if (t.minFilter === THREE.LinearMipmapLinearFilter) t.minFilter = THREE.LinearMipmapNearestFilter; out.ownTex.push(t); return t; };   // (plain filtering, the nearest mipmap; the ground on the highest tier finer, below: 28. 12. 2026)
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
    const exclPush = (x, z, r) => { const e = { x, z, r }; for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let Lc = eh.get(k); if (!Lc) eh.set(k, Lc = []); Lc.push(e); } };
    const excluded = (x, z) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; for (const e of Lc) if ((x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; return false; };

    // ---- the amphitheatre (LD.marks 'ruins'): its outline, centre and reach; the ground inside it (and 12 m round) one level terrace,
    //      without the far terrain's noise, so that the model (built on the same heights) stands on it ----
    const marks = LD.marks.map(([lab, kind, s, d, fl]) => { const pts = []; for (let k = 0; k + 1 < fl.length; k += 2) pts.push([fl[k], fl[k + 1]]); return { lab, kind, s, d, pts }; });
    const fort = marks.find(m => m.kind === 'ruins' && m.pts.length > 3);
    let FC = null, FR = 0, FB = null;
    if (fort) {
      const u = fort.pts.slice(0, -1); FC = [u.reduce((a, p) => a + p[0], 0) / u.length, u.reduce((a, p) => a + p[1], 0) / u.length];
      for (const [x, z] of u) FR = Math.max(FR, Math.hypot(x - FC[0], z - FC[1]));
      FB = [Math.min(...u.map(p => p[0])) - 14, Math.max(...u.map(p => p[0])) + 14, Math.min(...u.map(p => p[1])) - 14, Math.max(...u.map(p => p[1])) + 14];
    }
    const segD = (pts, x, z) => { let bd = 1e9; for (let k = 0; k + 1 < pts.length; k++) { const [ax, az] = pts[k], [bx, bz] = pts[k + 1], vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1), 0, 1); bd = Math.min(bd, Math.hypot(x - ax - vx * t, z - az - vz * t)); } return bd; };
    const fortW = (x, z) => { if (!fort || x < FB[0] || x > FB[1] || z < FB[2] || z > FB[3]) return 0; if (inPoly(fort.pts, x, z)) return 1; return sstep(12, 0, segD(fort.pts, x, z)); };
    const inFort = (x, z, m) => !!fort && x > FB[0] + 14 - m && x < FB[1] - 14 + m && z > FB[2] + 14 - m && z < FB[3] - 14 + m && (inPoly(fort.pts, x, z) || segD(fort.pts, x, z) < m);

    const seaD = () => -200;   // (no sea at El Jem: the town lies inland on the plain)
    // (the amphitheatre stands on one level terrace: its ground at the outline's mean height, eased into the town's over 12 m round it)
    const FY = fort ? fort.pts.reduce((a, p) => a + nrDem(p[0], p[1]), 0) / fort.pts.length : 0;
    P.pad = (x, z, h) => {
      const fw = fortW(x, z); if (fw > 0) h = lerp(h, FY, fw);
      return h; };
    // the parcels of the plain (OSM has none here, so the pattern is assumed): 144 x 96 m along the road RR93, each row shifted; k: 0 an olive grove on tilled
    // soil, 1 ploughed, 2 stubble, 3 fallow. The shader and the planting read the same table
    const PAR = (() => {
      const a = Math.round(sAt(2700) / ds), b = Math.min(N - 1, Math.round(sAt(4200) / ds)), w = Math.atan2(T.pz[b] - T.pz[a], T.px[b] - T.px[a]), c = Math.cos(w), q = Math.sin(w), A = 144, B = 96, S = 32, fr = t => t - Math.floor(t), mod = v => ((v % S) + S) % S;
      const vrsta = (i, j) => { const h = crH(mod(i), mod(j), 61); return h < 0.3 ? 0 : h < 0.6 ? 1 : h < 0.82 ? 2 : 3; }, d = new Uint8Array(S * S * 4);
      for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const k = vrsta(i, j); d.set([k < 2 ? 255 : 0, crH(i, j, 62) > 0.65 ? 255 : 0, crH(i, j, 63) * 255, [20, 0, 170, 110][k]], (j * S + i) * 4); }
      const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.needsUpdate = true;
      return { tex: ownTex(t), smer: new THREE.Vector4(c, q, A, B), A, B, c, q,
        pri: (x, z) => { let u = x * c + z * q; const v = -x * q + z * c, j = Math.floor(v / B); u += A * fr(j * 0.382); const i = Math.floor(u / A); return { i, j, u: u - i * A, v: v - j * B, k: vrsta(i, j) }; },
        nazaj: (i, j, u, v) => { const U = i * A + u - A * fr(j * 0.382), V = j * B + v; return [U * c - V * q, U * q + V * c]; } };
    })();
    // how much a place belongs to the town (0..1): near a house or on the settlement of the land cover; per grid vertex, read between them
    const HIS = (() => { const f = new Float32Array(G.nx * G.nz); for (const b of LD.bld) { const a = (b[0] - G.x0) / NRC, c = (b[1] - G.z0) / NRC; for (let j = Math.max(0, Math.floor(c - 12)); j <= Math.min(G.nz - 1, c + 12); j++) for (let i = Math.max(0, Math.floor(a - 12)); i <= Math.min(G.nx - 1, a + 12); i++) { const h = sstep(12, 3, Math.hypot(i - a, j - c)), o = j * G.nx + i; if (h > f[o]) f[o] = h; } } return f; })();
    const mesto = (x, z) => { const a = clamp((x - G.x0) / NRC, 0, G.nx - 1.001), c = clamp((z - G.z0) / NRC, 0, G.nz - 1.001), i = Math.floor(a), j = Math.floor(c), u = a - i, v = c - j, o = j * G.nx + i; return Math.max(nrLCf(x, z, 3) * 0.8, lerp(lerp(HIS[o], HIS[o + 1], u), lerp(HIS[o + G.nx], HIS[o + G.nx + 1], u), v)); };
    // the ground's colours (the dry Sahel of Tunisia; the hues measured on the open photographs, docs/proge/eljem.md): the pale sandy soil, dry grass in
    // patches, the shade under the trees, the trodden dust of the town, the bare banks
    P.colFn = (x, z, ny, dd, cov, o) => {
      const m = P.n3(x, z), q = P.n4(x, z), fo = nrLCf(x, z, 1), sc = nrLCf(x, z, 2), me = mesto(x, z);
      let r = 0.69 + (m - 0.5) * 0.08, g = 0.575 + (m - 0.5) * 0.07 + (q - 0.5) * 0.02, b = 0.45 + (m - 0.5) * 0.05 + (q - 0.5) * 0.03;
      const gr = sstep(0.5, 0.85, P.n2(x, z)) * 0.5 * (1 - me); r = lerp(r, 0.61, gr); g = lerp(g, 0.545, gr); b = lerp(b, 0.385, gr);   // (dry grass)
      r = lerp(r, 0.54, sc * 0.5); g = lerp(g, 0.495, sc * 0.5); b = lerp(b, 0.36, sc * 0.5);
      const cv = clamp(cov, 0, 1), can = fo * (1 - cv);
      r = lerp(r, 0.46, can * 0.6); g = lerp(g, 0.41, can * 0.6); b = lerp(b, 0.3, can * 0.6);
      r = lerp(r, 0.46, cv * 0.8); g = lerp(g, 0.39, cv * 0.8); b = lerp(b, 0.295, cv * 0.8);
      const k = 0.98 + (q - 0.5) * 0.1 + (m - 0.5) * 0.1; r = lerp(r, 0.59 * k, me * 0.9); g = lerp(g, 0.52 * k, me * 0.9); b = lerp(b, 0.455 * k, me * 0.9);
      const rk = sstep(0.9, 0.66, ny) * 0.95;
      r = lerp(r, 0.66 + q * 0.05, rk); g = lerp(g, 0.56 + q * 0.04, rk); b = lerp(b, 0.445 + q * 0.03, rk);
      if (dd < 4) { const t = sstep(4, 0.5, dd); r = lerp(r, 0.62, t); g = lerp(g, 0.545, t); b = lerp(b, 0.465, t); }
      o[0] = r * 0.82; o[1] = g * 0.825; o[2] = b * 0.9; return o; };   // (the day's light here is warm and above one: held back, so that the soil comes out as on the photographs)
    const uSen = { value: null }, uSenR = { value: new THREE.Vector4(0, 0, 1, 1) }, senLiki = [], senKrogi = [];   // (the shade at the foot of what stands on the ground: filled as it is built, drawn before the ground)
    const tlaT = ownTex(ejTla()), tlaMat = {};   // (the nearest mipmap, read a little sharper instead of along the slope: a quarter cheaper on the open fields)
    // the ground's material for one piece: without the parcels where it has no field, without the shade where none falls on it (the same picture, less work a pixel; 28. 12. 2026)
    const gMatZa = (g) => {
      const a = g.attributes.aMix.array, p = g.attributes.position, I = uSen.value.image, r = uSenR.value, W = I.width, H = I.height; let nj = false, x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, se = false;
      for (let k = 0; k < p.count; k++) { if (a[k * 4] > 2) nj = true; const x = p.getX(k), z = p.getZ(k); x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      const m = (v, n) => clamp(v, 0, n), i0 = m(Math.floor((x0 - r.x) * r.z * W) - 2, W), i1 = m(Math.ceil((x1 - r.x) * r.z * W) + 2, W), j1 = m(Math.ceil((z1 - r.y) * r.w * H) + 2, H);
      for (let j = m(Math.floor((z0 - r.y) * r.w * H) - 2, H); j < j1 && !se; j++) for (let i = i0; i < i1; i++) if (I.data[j * W + i]) { se = true; break; }
      return tlaMat[+nj + 2 * se] ||= ejTlaMat(tlaT, PAR.tex, PAR.smer, uSen, uSenR, !nizka, visoka, nj, se);
    };
    // the shader's mix at a place: dd metres beyond the barrier, e metres from the asphalt's edge
    const mesaj = (x, z, dd, e) => { const me = mesto(x, z), fo = nrLCf(x, z, 1), n = P.n2(x, z), pr = 1 - sstep(1, 9, dd); return [(1 - me) * sstep(1.5, 7, dd) * (1 - fo * 0.6), lerp(0.16 + 0.5 * n + pr * 0.16, 0.04 + 0.26 * n, me), clamp(0.2 + 0.22 * P.n4(x, z) + pr * 0.22 + me * 0.1 + sstep(3, 0.4, e) * 0.35, 0, 1), sstep(2.6, 0.1, e)]; };
    // the blotches and the dust into the vertex's colour, the field's edge and the grass (as (v + 0.6) / 2.2) into the mix, once
    const DUST = [0.54, 0.475, 0.415], lise = (col, k, v, x, z) => {
      const I = tlaT.image, N = I.width, c = (q) => ((Math.floor(q * N) % N) + N) % N, b = I.data[(c(x * 0.0213 + 0.37) * N + c(z * 0.0213 + 0.37)) * 4] / 255 - 0.5, t = clamp((clamp(v[0], 0, 1) + b * 0.5 - 0.35) / 0.3, 0, 1), w = clamp(v[3], 0, 1) * 0.5;
      v[0] = t * t * (3 - 2 * t); v[1] = (clamp(v[1], 0, 1) + b * 1.1 + 0.6) / 2.2;
      if (col) { const m = (1 + b * (nizka ? 0.24 : 0.1)) * (1 - w); col.setXYZ(k, col.getX(k) * m + DUST[0] * w, col.getY(k) * m + DUST[1] * w, col.getZ(k) * m + DUST[2] * w); }
    };
    const dodajMesaj = (geo, f) => { const p = geo.attributes.position, d = new Uint8Array(p.count * 4); for (let k = 0; k < p.count; k++) { const v = f(k, p.getX(k), p.getZ(k)); lise(geo.attributes.color, k, v, p.getX(k), p.getZ(k)); for (let c = 0; c < 4; c++) d[k * 4 + c] = clamp(v[c], 0, 1) * 255; } geo.setAttribute('aMix', new THREE.BufferAttribute(d, 4, true)); if (!nizka) geo.setAttribute('aLisa', new THREE.BufferAttribute(Float32Array.from({ length: p.count }, (_, k) => { const x = p.getX(k), z = p.getZ(k); return 0.16 * Math.sin(x * 0.31 + 1.7 * Math.sin(z * 0.13)) + 0.13 * Math.sin(z * 0.37 + 1.9 * Math.sin(x * 0.11)) + 0.07 * Math.sin((x + z) * 0.73); }), 1)); return geo; };   // (aLisa: the fields' slow blotches, once here instead of at each vertex in every picture)
    const tiles = [];
    for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) { const on = nrTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; tiles.push(ti, tj, on); }

    /* ---- the verges between the asphalt, the barriers and the terrain (lifted onto the ground where it rises) ---- */
    const vergeRow = (i, side) => {
      const w = T.wAt(i), bar = side > 0 ? T.br[i] : T.bl[i], y = T.hy[i], lift = (o, h) => { const q = side * o, g = nrGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) + 0.06 - y; return [o, Math.max(h, g)]; };
      return [[w, 0.0], [w + 0.8, -0.04], lift(Math.max(w + 1.2, bar - 0.3), -0.08), lift(bar + 0.8, -0.16), lift(bar + 3.2, -0.4)];
    };
    // (inside a bend tighter than its offset a line beside the road crosses itself, and the loop between would stand as a loose end of the wall or a
    // fold of the verge in front of it: per sample of the loop the point where the line is cut, else null. Only the drawing; T.bl / T.br stay)
    const zanke = (side, odmik) => {
      const P = [], out = new Array(N).fill(null), str = (a, b, c) => (b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0]);
      for (let i = 0; i < N; i++) P.push(Pt(i, side * odmik(i), 0));
      for (let i = 0; i + 3 < N; i++) {
        let h = -1; for (let j = i + 2; j < Math.min(N - 1, i + 40); j++) if (str(P[i], P[i + 1], P[j]) * str(P[i], P[i + 1], P[j + 1]) < 0 && str(P[j], P[j + 1], P[i]) * str(P[j], P[j + 1], P[i + 1]) < 0) h = j;
        if (h > 0) { const m = [0, 1, 2].map(c => (P[i][c] + P[h + 1][c]) / 2); for (let k = i + 1; k <= h; k++) out[k] = m; i = h; }
      }
      return out;
    };

    /* ---- the side roads of OpenStreetMap at the road (World.cesta.stranske, as Livorno: look only; T.bl / T.br, the barrier and the driving
       stay as they are): their asphalt up to ~60 m, the mouths with the posts, the edge line and the wall open at each mouth ---- */
    const fA = (f) => Math.min(N - 2, Math.max(0, Math.floor(f)));
    const PtF = (f, o, y) => { const a = fA(f), t = clamp(f - a, 0, 1); if (t < 1e-4) return Pt(a, o, y); if (t > 1 - 1e-4) return Pt(a + 1, o, y); const p = Pt(a, o, y), q = Pt(a + 1, o, y); return [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)]; };
    const barF = (f, side) => { const a = fA(f), t = clamp(f - a, 0, 1), B = side > 0 ? T.br : T.bl; return t < 1e-4 ? B[a] : t > 1 - 1e-4 ? B[a + 1] : lerp(B[a], B[a + 1], t); };
    const wF = (f) => { const a = fA(f), t = clamp(f - a, 0, 1); return t < 1e-4 ? T.wAt(a) : t > 1 - 1e-4 ? T.wAt(a + 1) : lerp(T.wAt(a), T.wAt(a + 1), t); };
    const edgeL = (f, si) => { const w = wF(f); return si ? [PtF(f, w - 0.38, 0.034), PtF(f, w - 0.22, 0.034)] : [PtF(f, -w + 0.22, 0.034), PtF(f, -w + 0.38, 0.034)]; };
    const vergeAt = (i, side, d) => { const pr = vergeRow(i, side); for (let k = 1; k < pr.length; k++) if (d <= pr[k][0]) return lerp(pr[k - 1][1], pr[k][1], clamp((d - pr[k - 1][0]) / (pr[k][0] - pr[k - 1][0] || 1), 0, 1)); return -9; };
    const GAP = null;   // (main's OSM side streets, js/world-eljem-obcestje.js, are not in this branch)
    const MAK = [1.3, 1.12, 0.98, 1.06, 0.93, 0.76];   // (the unpaved side road, OSM track, d ~4389 m: trodden earth and its edge, not the pale gravel of the shared default)
    const SR = World.cesta && World.cesta.stranske && def.stranske && def.stranske.length ? World.cesta.stranske(T, def.stranske.map(c => c[2] || c[7] ? c : [...c.slice(0, 7), MAK]), { tla: nrGround, rob: vergeAt, ton: (i) => 0.84 * secT[i] - 0.04, odprta: true, barva: false }) : null;
    const tek = (si, bit, a, b) => (SR ? SR.tek(si, bit, a, b) : [Array.from({ length: b - a + 1 }, (_, k) => a + k)]);
    const PLOC = [new Float32Array(N), new Float32Array(N)], iPA = Math.round((sStart + 430) / ds), iPB = Math.round((sStart + 1335) / ds);   // (the town's pavement: its outer edge per side and sample, 0 = none; from, to)
    const naSR = (x, z) => { if (SR) for (const k of SR.krogi) if ((x - k[0]) ** 2 + (z - k[1]) ** 2 < k[2] * k[2]) return true; return false; };
    let nStb = 0;
    if (SR) { out.cestaRob = (out.cestaRob || []).concat(SR.ustja); for (const k of SR.krogi) exclPush(k[0], k[1], k[2]); out.stranske = SR.n; }

    /* ---- the road: asphalt (resurfaced in sections, darker on the racing line), white edge lines and the centre line by the country's rules
       (World.cesta's crte), the markings across the road where OpenStreetMap has them (World.cesta's precne); the chequered lines at the start
       and at the finish ---- */
    const aMat = new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true }); out.asphaltMat = aMat;
    const lMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const RC = 128, RCR = 256, tileL = 8, secT = new Float32Array(N), CZ = World.cesta ? World.cesta.crte(T, { r: 140, pred: 40 }) : null, CL = CZ ? CZ.at : null;
    const XM = CZ && World.cesta.precne ? World.cesta.precne(T, CZ, (LD.onRoad || []).map(([d, k, x]) => [sAt(d), k, x]), { rob: 0.38, sred: 0.08 }) : { kosi: [], brez: [] }, xk = new Map(), wx = [0.9, 0.9, 0.86];
    for (const [a, b] of XM.brez) for (let i = Math.max(0, Math.ceil(a / ds)); i <= Math.min(N - 1, Math.floor(b / ds)); i++) CL[i] = 0;
    for (const q of XM.kosi) { const c = Math.floor(clamp(Math.floor(Math.min(q[0], q[1]) / ds), 0, N - 1) / RCR); if (!xk.has(c)) xk.set(c, []); xk.get(c).push(q); }
    const PtS = (s, o, y) => { const f = clamp(s, 0, L) / ds, i0 = Math.min(N - 2, Math.floor(f)), t = clamp(f - i0, 0, 1), a = Pt(i0, o, y), b = Pt(i0 + 1, o, y); return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]; };
    const layX = (gl, [s0, s1, o0, o1, tri]) => {
      if (tri) { const r0 = gl.row([PtS(s0, o0, 0.034), PtS(s0, o1, 0.034)], [wx, wx]), r1 = gl.row([PtS(s1, (o0 + o1) / 2, 0.034)], [wx]); if (s1 > s0) gl.I.push(r0, r0 + 1, r1); else gl.I.push(r0 + 1, r0, r1); return; }
      const S = [s0]; for (let i = Math.floor(s0 / ds) + 1; i * ds < s1 - 0.05; i++) if (i * ds > s0 + 0.05) S.push(i * ds); S.push(s1);
      let pr = -1; for (const s of S) { const r = gl.row([PtS(s, o0, 0.034), PtS(s, o1, 0.034)], [wx, wx]); if (pr >= 0) gl.link(pr, r, 0, 1); pr = r; }
    };
    for (let i0 = 0, k = 0; i0 < N; k++) { const n = 50 + Math.floor(crH(k, 3, 37) * 70), t = 0.9 + crH(k, 5, 37) * 0.15; for (let i = i0; i < Math.min(N, i0 + n); i++) secT[i] = t; i0 += n; }
    const shade = (i, o, w) => { const rl = T.rl[i]; let k = (0.84 - 0.12 * Math.exp(-((o - rl) * (o - rl)) / 5)) * secT[i]; if (Math.abs(o) > w * 0.9) k -= 0.04; return [k, k, k * 1.02]; };
    for (let c0 = 0; c0 < N - 1; c0 += RCR) {
      const gr = new RB(true), gl = new RB(); let pr = -1, pl = -1, pc = 0;
      for (let i = c0; i <= Math.min(c0 + RCR, N - 1); i++) {
        const w = T.wAt(i), offs = [-w, -w / 2, 0, w / 2, w], v = i * ds / tileL;
        const r = gr.row(offs.map(o => Pt(i, o, 0.02)), offs.map(o => shade(i, o, w)), offs.map(o => [(o + w) / tileL, v])); if (pr >= 0) gr.link(pr, r, 0, 4); pr = r;
        const wl = [0.9, 0.9, 0.86], cl = CL ? CL[i] : 0, e0 = SR ? 0 : 4, lp = SR ? [] : [Pt(i, -w + 0.22, 0.034), Pt(i, -w + 0.38, 0.034), Pt(i, w - 0.38, 0.034), Pt(i, w - 0.22, 0.034)];
        if (cl) lp.push(Pt(i, -0.08, 0.034), Pt(i, 0.08, 0.034));
        if (!lp.length) { pl = -1; pc = 0; continue; }
        const l = gl.row(lp, lp.map(() => wl));
        if (pl >= 0) { if (!SR) { gl.link(pl, l, 0, 1); gl.link(pl, l, 2, 3); } if (cl && pc) gl.link(pl, l, e0, e0 + 1); } pl = l; pc = cl;
      }
      if (SR) for (const si of [0, 1]) for (const run of tek(si, 2, c0, Math.min(c0 + RCR, N - 1))) { let p = -1; for (const f of run) { if (GAP && GAP[f] & (si ? 2 : 1)) { p = -1; continue; } const l = gl.row(edgeL(f, si), [wx, wx]); if (p >= 0) gl.link(p, l, 0, 1); p = l; } }   // (open across the roadside's mouths too)
      for (const q of xk.get(c0 / RCR) || []) layX(gl, q);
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
    const rMat = new THREE.MeshLambertMaterial({ map: ownTex(ejBeton()), vertexColors: true, side: THREE.DoubleSide });
    const conc = [0.95, 0.96, 1], concD = [0.84, 0.83, 0.84], concT = [0.7, 0.7, 0.75], wh = [1, 1, 1], whD = [0.86, 0.85, 0.85], whT = [0.66, 0.66, 0.71];
    // (does the barrier's line at i run backwards from where it was at j: its step against the road's)
    const back = (j, i, side) => { const oj = side * ((side > 0 ? T.br[j] : T.bl[j]) + 0.1), oi = side * ((side > 0 ? T.br[i] : T.bl[i]) + 0.1);
      const dx = T.px[i] + T.nx[i] * oi - T.px[j] - T.nx[j] * oj, dz = T.pz[i] + T.nz[i] * oi - T.pz[j] - T.nz[j] * oj;
      return dx * (T.px[i] - T.px[j]) + dz * (T.pz[i] - T.pz[j]) <= 0; };
    const zidZ = [-1, 1].map(side => zanke(side, (i) => (side > 0 ? T.br[i] : T.bl[i]) + 0.1));
    const wallRow = (gr, f, side, k) => {
      const i = Math.floor(f), bar = barF(f, side), o = side * (bar + 0.1), o2 = side * (bar + 0.5), h = k === 1 ? 1.15 : 0.85, tone = 0.94 + crH(i >> 3, side, 71) * 0.1;
      const c0 = k === 1 ? whD : concD.map(v => v * tone), c1 = k === 1 ? wh : conc.map(v => v * tone), c2 = k === 0 ? concT : whT, u = f * ds / 6;
      let p = [PtF(f, o, -0.5), PtF(f, o, h - 0.08), PtF(f, o, h), PtF(f, o2, h)], c = [c0, c1, c2, c2], t = [0, h + 0.42, h + 0.5, h + 0.9].map(v => [u, (k ? 0.5 : 0) + 0.006 + 0.488 * v / (h + 0.9)]);
      if (side < 0) { p = p.reverse(); c = c.slice().reverse(); t = t.reverse(); }
      return gr.row(p, c, t);
    };
    for (let c0 = 0; c0 < N - 1; c0 += RC) {
      const gr = new RB(true);
      for (const side of [-1, 1]) for (const run of tek(side > 0 ? 1 : 0, 1, c0, Math.min(c0 + RC, N - 1))) {
        let prev = -1, pk = -1, li = -1;
        for (const f of run) {
          const i = fA(f) + (f >= N - 1 ? 1 : 0), k = kindAt(i);
          if (zidZ[side > 0 ? 1 : 0][i]) continue;   // (the loop of the line in a tight bend: the wall goes straight on past it)
          if (f === Math.floor(f)) { if (li >= 0 && back(li, i, side)) continue; li = i; }   // (inside a bend tighter than the barrier's offset its line would loop back: left out)
          if (prev >= 0 && k !== pk) { gr.link(prev, wallRow(gr, f, side, pk), 0, 3); prev = -1; }
          const r = wallRow(gr, f, side, k); if (prev >= 0) gr.link(prev, r, 0, 3); prev = r; pk = k;
        }
      }
      addM(gr, rMat, true);
    }
    out.barKind = () => 1;   // (Render: what stands on the barrier line: a concrete wall all the way along on both sides, kindAt's 0 the low barrier and 1 the white wall)
    if (SR) { const bk0 = out.barKind, rz = SR.rez; out.barKind = (i, side) => (rz[side > 0 ? 1 : 0][i] & 1 ? -1 : bk0(i, side)); }   // (Render: nothing stands on the barrier line across a side road's mouth, World.cesta.stranske's openings: -1)
    const scen = new Chunks(96, true), hMat = new THREE.MeshLambertMaterial({ map: ownTex(ejAtlas(API.LOD && API.LOD.tier === 0 ? 128 : 256)), vertexColors: true });   // (everything in it wears the town's atlas; a piece without a picture its white cell)
    { const g0 = scen.get.bind(scen), belo = ejUV(3, 0.5, 0.5); scen.get = (x, z) => { const g = g0(x, z); if (!g.dUV) g.dUV = belo; return g; }; }   // (256 m: half the scenery's draws, in the shadow pass too)
    for (const [i, dir] of [[0, -1], [iE, 1]]) {   // (the barrier across the road at each end: Core's invisible end walls made visible)
      const eX = T.px[i] + T.tx[i] * 1.2 * dir, eZ = T.pz[i] + T.tz[i] * 1.2 * dir;
      for (let o = -T.bl[i]; o <= T.br[i]; o += 2.05) { const bx = eX + T.nx[i] * o, bz = eZ + T.nz[i] * o; box(scen.get(bx, bz), bx, T.hy[i] - 0.1, bz, 0.7, 0.9, 1.95, T.hd[i], [0.62, 0.63, 0.66], [0.7, 0.71, 0.75]); }
    }
    {   // the catch fence along the white walls at the start and the finish
      const fMat = new THREE.MeshLambertMaterial({ map: tex.fence, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide }), gf = new RB(true);
      for (const [d0, d1] of [[-110, 140], [dFin - 100, L - sStart - 2]]) for (const side of [-1, 1]) { let pr = -1, acc = 0;
        for (let d = d0; d <= d1; d += 2) { const i = T.idx(sAt(d)), bar = side > 0 ? T.br[i] : T.bl[i], o = side * (bar + 0.15); if (SR && SR.rez[side > 0 ? 1 : 0][i] & 1) { pr = -1; continue; }
          let p = [Pt(i, o, 1.1), Pt(i, o, 3.8)]; if (side < 0) p = p.reverse();
          const r = gf.row(p, [W1, W1], [[acc / 3, 0], [acc / 3, 1]]); if (pr >= 0) gf.link(pr, r, 0, 1); pr = r; acc += 2; } }
      addM(gf, fMat);
    }

    /* ---- the spectators' context ---- */
    const CR = crowdCtx({ gH: nrGround, near: (x, z) => nrNear(x, z).dd, maxSlope: 0.7 });
    let nBld = 0, nStone = 0;

    /* ---- the amphitheatre: the simple one (one mesh) until the model of assets/landmarks/eljem.glb has loaded (World.znamenitost): its oval
       outer wall along the OSM outline in three storeys of arches (piers and the dark openings between them, a cornice over each storey), the
       outer wall missing on the north-east and north (the same bays as in the model, tools/znamenitost/eljem.py), and inside the tiers falling to the arena ---- */
    if (fort) {
      const gF = new GB(), u = fort.pts, st = [0.61, 0.5, 0.43], stT = [0.66, 0.55, 0.48], dk = [0.17, 0.135, 0.115], sand = [0.72, 0.61, 0.52];
      const [cx, cz] = FC, y0 = nrDem(cx, cz) - 1.5, SH = [10.5, 10.5, 9.5];
      // the outline resampled to ~64 arch bays round the oval (each bay ~7 m)
      const per = []; let tot = 0; for (let k = 0; k + 1 < u.length; k++) { const l = Math.hypot(u[k + 1][0] - u[k][0], u[k + 1][1] - u[k][1]); per.push(l); tot += l; }
      const NB = Math.max(24, Math.round(tot / 7)), at = (t) => { let d = t * tot; for (let k = 0; k < per.length; k++) { if (d <= per[k] || k === per.length - 1) { const f = per[k] ? d / per[k] : 0; return [u[k][0] + (u[k + 1][0] - u[k][0]) * f, u[k][1] + (u[k + 1][1] - u[k][1]) * f]; } d -= per[k]; } return u[0]; };
      const ring = []; for (let b = 0; b <= NB; b++) ring.push(at(b / NB));
      for (let b = 0; b < NB; b++) {
        const [ax, az] = ring[b], [bx, bz] = ring[b + 1], len = Math.hypot(bx - ax, bz - az); if (len < 0.5) continue;
        const ang = Math.atan2(bz - az, bx - ax), mx = (ax + bx) / 2, mz = (az + bz) / 2, ph = Math.atan2(mz - cz - 0.6, mx - cx) * 180 / Math.PI, low = (ph > -113 && ph < -25) || ph < -148;   // (the missing stretches)
        const ns = low ? 0 : 3; let y = y0; if (low) box(gF, ax, y, az, len * 0.4, 4.2, 2.7, ang, st, stT, true);   // (a pier's stump)
        for (let f = 0; f < ns; f++) {
          const h = SH[f] + (f === 0 ? 1.5 : 0);
          box(gF, mx, y, mz, len * 0.95, h, 2.0, ang, dk, null, true);   // (the arch's dark opening behind)
          box(gF, ax + (bx - ax) * 0.08, y, az + (bz - az) * 0.08, len * 0.22, h, 3.0, ang, st, stT, true);   // (the pier)
          box(gF, mx, y + h * 0.78, mz, len + 0.2, h * 0.22, 3.0, ang, st, stT, true);   // (the arch's head and the wall over it)
          box(gF, mx, y + h - 0.2, mz, len + 0.5, 0.6, 3.6, ang, stT, stT, true);   // (the cornice)
          y += h;
        }
        // the tiers of seats inward from the wall down to the arena (a sloped band of three steps)
        const ix = cx - mx, iz = cz - mz, il = Math.hypot(ix, iz) || 1;
        for (let k = 0; k < 3; k++) { const f = 0.12 + k * 0.12, sx = mx + ix * f, sz = mz + iz * f; box(gF, sx, y0, sz, len * (1 - f) + 0.4, (low && ph < -58 ? 9 : 24) - k * 7, il * 0.13, ang, stT, sand, true); }
      }
      const fm = new THREE.Mesh(gF.geometry(), matV); fm.castShadow = fm.receiveShadow = true; fm.matrixAutoUpdate = false; root.add(fm);
      exclPush(FC[0], FC[1], FR + 6); nStone++;
      out.fort = fm; out.marks = { Amfiteater: FC.slice() };
      if (World.znamenitost) {
        const kMat = new THREE.MeshLambertMaterial({ map: ownTex(ejKamen()), vertexColors: true, color: new THREE.Color(0.96, 1, 1.03) }), p = World.znamenitost.add('eljem', root, { x: FC[0], z: FC[1], fallback: fm, out });
        if (p && p.then) p.then((ok) => { if (ok && out.landmark) for (const l of out.landmark.levels) { ejKamenUV(l.object.geometry, 1.8, -5.6); l.object.material = kMat; } });   // (the oval's centre from the outline's mean point)
      }
    }

    /* ---- the buildings (OSM footprints within 60 m): houses and blocks whitewashed or in sandstone, almost all with a
       flat roof and its parapet, the shutters blue or brown; the shops and the public buildings in three or four floors ---- */
    const SV = [0.8, 0.79, 0.86], svet = (c) => c.map((v, k) => v * SV[k]);   // (the day's light is warm and above one: the tones as on the photograph, held back by it)
    const WALL = [[0.96, 0.97, 0.99], [0.95, 0.95, 0.94], [0.97, 0.98, 1], [0.9, 0.9, 0.89], [0.94, 0.9, 0.8], [0.93, 0.85, 0.68], [0.78, 0.75, 0.7], [0.86, 0.79, 0.69], [0.68, 0.64, 0.59], [0.94, 0.94, 0.92]].map(svet);   // (white above all, some cream and yellow, some greyed plaster: as on the two photographs, docs/proge/eljem.md, round 9)
    // the bare walls wear their own picture (rubble stone, block, brick), so their colour is the light alone; GT: the same tone for the faces without a picture
    const GOL = svet([0.95, 0.94, 0.93]), GT = [null, [0.78, 0.68, 0.57], [0.7, 0.68, 0.64], [0.69, 0.5, 0.41]].map(t => t && t.map((v, k) => v * GOL[k])), GC = [0, 4, 28, 30], GO = [0, 13, 29, 31];
    // One house on its footprint (OSM: the outline only). As on the aerial photograph of the town (docs/proge/eljem.md): one or two storeys, flat roofs at uneven heights
    // behind parapets, a long footprint in several parts, a room or a stairhead on the roof, a yard inside the bigger ones. Bays of about 3.2 m, the windows and the
    // doors are an approximation (no source for single facades)
    const hisa = (g, bx, bz, Lb, Wb, ang, y0, nf, wc, rc) => {
      const ca = Math.cos(ang), sa = Math.sin(ang), H = (k) => crH(bx + k * 3.7, bz - k * 1.9, 210), M = (u, y, v) => [bx + ca * u - sa * v, y, bz + sa * u + ca * v], HS = 3.1;
      const near = nrNear(bx, bz), dx = near.i >= 0 ? T.px[near.i] - bx : 0, dz = near.i >= 0 ? T.pz[near.i] - bz : 1, cu = dx * ca + dz * sa, cv = -dx * sa + dz * ca;
      const st = [[0, -1, -cv - Wb / 2], [1, 0, cu - Lb / 2], [0, 1, cv - Wb / 2], [-1, 0, -cu - Lb / 2]]; let fk = 0; for (let k = 1; k < 4; k++) if (st[k][2] > st[fk][2]) fk = k;   // (the side towards the road)
      const [fu, fv] = st[fk], fp = M(fu * (Lb / 2 + 0.3), 0, fv * (Wb / 2 + 0.3)), yb = clamp(nrGround(fp[0], fp[2]), y0, y0 + 0.9), blizu = near.i >= 0 && near.dd < 24, preprosto = nizka && !blizu;   // (preprosto: on the lowest tier the houses farther off have a plain roof, level with the parapet's top, and no yard)
      const kvad = (p, c, uv, notr, c1) => g.quadO(p[0], p[1], p[2], p[3], c, notr, uv, c1);
      const celica = (n, m) => m ? [ejUV(n, 1, 0), ejUV(n, 0, 0), ejUV(n, 0, 1), ejUV(n, 1, 1)] : [ejUV(n, 0, 0), ejUV(n, 1, 0), ejUV(n, 1, 1), ejUV(n, 0, 1)], B4 = celica(3).map(() => ejUV(3, 0.5, 0.5));
      const tip = Math.floor(H(1) * 4), okA = 8 + [0, 3, 4, 2][tip] + (H(2) > 0.8 ? 1 : 0), okB = 8 + [1, 5, 7, 6][Math.floor(H(3) * 4)], vr = 16 + [0, 1, 2, 3, 0, 6][Math.floor(H(4) * 6)], lokal = blizu && H(5) < 0.34, gol = H(6) < 0.16;
      // what the walls are made of: most houses plastered, some of rubble stone (1), some of bare grey block (2) or with an unfinished storey or roof room of red brick (3). Both photographs of the town show all four; which house has which is an assumption
      const sn = crH(bx, bz, 301), snov = sn < 0.1 ? 1 : sn < 0.23 ? 2 : sn < 0.37 ? 3 : 0, goli = (q, n) => snov === 1 ? 1 : snov === 2 ? (q || n === 1 ? 2 : 0) : snov === 3 && q && q === n - 1 ? 3 : 0;
      // the wall from A to B (u, v), its outward normal, storeys n from yb, the picture of each bay by izb(bay, storey, bays)
      const stena = (A, B, nu, nv, n, c, izb, prag) => {
        const len = Math.hypot(B[0] - A[0], B[1] - A[1]), m = Math.max(1, Math.round(len / 3.2)), notr = M((A[0] + B[0]) / 2 - nu * 2, yb + 1, (A[1] + B[1]) / 2 - nv * 2), P2 = (t, y) => M(lerp(A[0], B[0], t), y, lerp(A[1], B[1], t)), nizje = (c) => [c[0] * 0.8, c[1] * 0.765, c[2] * 0.72], dno = nizje(c), gd = nizje(GOL);
        for (let k = 0; k < m; k++) for (let q = 0; q < n; q++) { const y = yb + q * HS, go = goli(q, n), cz = go ? GOL : c, cc = q ? cz : go ? gd : dno; kvad([P2(k / m, y), P2((k + 1) / m, y), P2((k + 1) / m, y + HS), P2(k / m, y + HS)], cz, celica(len < 1.8 ? GC[go] : izb(k, q, m, go), crH(k + bx, q + bz, 211) > 0.5), notr, [cc, cc, cz, cz]); }
        kvad([P2(0, y0 - 0.6), P2(1, y0 - 0.6), P2(1, yb), P2(0, yb)], dno, B4, notr);
        if (prag && len >= 1.8) {   // the step before the door in the middle bay: its top and front
          const t0 = ((m >> 1) + 0.5) / m, dt = 0.75 / len, q = (t, o, y) => { const p = [lerp(A[0], B[0], t) + nu * o, lerp(A[1], B[1], t) + nv * o]; return M(p[0], y, p[1]); }, yt = yb + 0.16, cp = [0.47, 0.44, 0.45], cq = [0.3, 0.27, 0.27];
          g.quadUp(q(t0 - dt, 0, yt), q(t0 + dt, 0, yt), q(t0 + dt, 0.42, yt), q(t0 - dt, 0.42, yt), [cp, cp, cp, cp], B4);
          kvad([q(t0 - dt, 0.42, y0 - 0.3), q(t0 + dt, 0.42, y0 - 0.3), q(t0 + dt, 0.42, yt), q(t0 - dt, 0.42, yt)], cq, B4, notr);
        }
      };
      const zunaj = (spredaj) => (k, q, m, go) => {
        const h = crH(bx + k * 5.3, bz + q * 7.1 + (spredaj ? 3 : 0), 212);
        if (spredaj && q === 0) { if (k === m >> 1) return vr; if (lokal && h < 0.6) return 20 + (H(7) > 0.6 ? 1 : 0); if (!go) return h < 0.6 ? okA : h < 0.8 ? 0 : h < 0.9 ? 1 : 23; }
        if (go) return h < (q ? 0.46 : spredaj ? 0.42 : 0.24) ? GO[go] : GC[go];
        if (gol && !spredaj) return h < 0.18 ? 13 : h < 0.75 ? 4 : 5;
        return h < (q ? 0.5 : 0.34) ? okA : h < (q ? 0.62 : 0.44) ? okB : h < 0.78 ? 0 : h < 0.88 ? 2 : h < 0.96 ? 1 : 23;
      };
      // a block of the house: the walls, the parapet, the sunken roof, a yard in the middle where it is wide enough
      const RT = 0.22, SR4 = [6, 7, 24, 25];
      const blok = (u0, u1, v0, v1, n, yz, cO, zun, sm, hp, nad) => {   // (nad: what the room on the roof is made of) yz: the foot (yb, or the roof below), zun: which sides are outer walls (v0, u1, v1, u0)
        const yr = yz + n * HS, yt = yr + hp, ci = (u0 + u1) / 2, cj = (v0 + v1) / 2, sr = M(ci, yz + 1, cj), K = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], N4 = [[0, -1], [1, 0], [0, 1], [-1, 0]], go = nad === undefined ? goli(n - 1, n) : nad, c = go ? GT[go] : cO, ct = c.map(v => v * 0.96), cr = c.map(v => Math.min(0.86, v * 1.06)), cs0 = c.map(v => v * 0.66);   // (cs0: the foot on the roof below, in the shade)
        for (let k = 0; k < 4; k++) {
          const A = K[k], B = K[(k + 1) % 4], [nu, nv] = N4[k];
          if (zun[k] && yz === yb) stena(A, B, nu, nv, n, cO, zunaj(k === fk), k === fk);
          else if (zun[k] && go) { const mb = Math.max(1, Math.round(Math.hypot(B[0] - A[0], B[1] - A[1]) / 3.2)), b0 = GOL.map(v => v * 0.66), vb = n * HS < 3 ? 0.9 : 1; for (let f = 0; f < mb; f++) { const W2 = (t, y) => M(lerp(A[0], B[0], t), y, lerp(A[1], B[1], t)), e0 = f / mb, e1 = (f + 1) / mb, cb = k === fk && f === mb >> 1 ? GO[go] : GC[go]; kvad([W2(e0, yz), W2(e1, yz), W2(e1, yr), W2(e0, yr)], GOL, [ejUV(cb, 0, 1 - vb), ejUV(cb, 1, 1 - vb), ejUV(cb, 1, 1), ejUV(cb, 0, 1)], sr, [b0, b0, GOL, GOL]); } }
          else { const h = crH(bx + k, bz, sm), y = zun[k] ? yz : y0; kvad([M(A[0], y, A[1]), M(B[0], y, B[1]), M(B[0], yr, B[1]), M(A[0], yr, A[1])], c, celica(!zun[k] ? 2 : k === fk ? okA : h < 0.4 ? 0 : h < 0.7 ? okB : 18, h > 0.5), sr, [cs0, cs0, c, c]); }
          const mp = blizu ? Math.max(1, Math.round(Math.hypot(B[0] - A[0], B[1] - A[1]) / 3.2)) : 0;   // (by the road the parapet has its plaster too, bay by bay: the top of the wall's picture, with the runs of water)
          for (let f = 0; f < mp; f++) { const W2 = (t, y) => M(lerp(A[0], B[0], t), y, lerp(A[1], B[1], t)), e0 = f / mp, e1 = (f + 1) / mp, h = crH(bx + f, bz + k, 213), n1 = go ? GC[go] : h < 0.35 ? 2 : 0, a0 = f & 1, w = 1 - hp / HS; kvad([W2(e0, yr), W2(e1, yr), W2(e1, yt), W2(e0, yt)], go ? GOL : ct, [ejUV(n1, a0, w), ejUV(n1, 1 - a0, w), ejUV(n1, 1 - a0, 1), ejUV(n1, a0, 1)], sr); }
          if (!mp) kvad([M(A[0], yr, A[1]), M(B[0], yr, B[1]), M(B[0], yt, B[1]), M(A[0], yt, A[1])], ct, B4, sr);
          if (preprosto) continue;
          const a = [A[0] - nu * RT + (nv ? (A[0] === u0 ? RT : -RT) : 0), A[1] - nv * RT + (nu ? (A[1] === v0 ? RT : -RT) : 0)], b = [B[0] - nu * RT + (nv ? (B[0] === u0 ? RT : -RT) : 0), B[1] - nv * RT + (nu ? (B[1] === v0 ? RT : -RT) : 0)];
          g.quadUp(M(A[0], yt, A[1]), M(B[0], yt, B[1]), M(b[0], yt, b[1]), M(a[0], yt, a[1]), [cr, cr, cr, cr], B4);
          const cn = c.map(v => v * 0.82), cn0 = c.map(v => v * 0.56); kvad([M(a[0], yr - 0.1, a[1]), M(b[0], yr - 0.1, b[1]), M(b[0], yt, b[1]), M(a[0], yt, a[1])], cn, B4, M(ci + nu * 200, yr, cj + nv * 200), [cn0, cn0, cn, cn]);
        }
        const cel = SR4[Math.floor(crH(bx, bz, sm + 1) * 4)], ob = crH(bx, bz, sm + 2), k = 0.92 + 0.16 * crH(bx, bz, sm + 3), belkast = crH(bx, bz, sm + 4) < 0.22 ? [0.62, 0.6, 0.64] : rc, cs = belkast.map(v => v * k), yp = preprosto ? yt : yr + 0.04;
        const ru = (u, v) => { const a = (u - u0) / (u1 - u0), b = (v - v0) / (v1 - v0); return ob < 0.25 ? ejUV(cel, a, b) : ob < 0.5 ? ejUV(cel, 1 - a, b) : ob < 0.75 ? ejUV(cel, b, a) : ejUV(cel, b, 1 - a); };
        const ploskev = (a, b, p, q) => { if (b - a > 0.05 && q - p > 0.05) g.quadUp(M(a, yp, p), M(b, yp, p), M(b, yp, q), M(a, yp, q), [cs, cs, cs, cs], [ru(a, p), ru(b, p), ru(b, q), ru(a, q)]); };
        const du = u1 - u0, dv = v1 - v0;
        if (!preprosto && yz === yb && Math.min(du, dv) > 8.6 && crH(bx, bz, sm + 5) < 0.75) {   // the yard: open to the sky, its own walls and floor
          const a = u0 + du * (0.3 + 0.1 * crH(bx, bz, sm + 6)), b = a + Math.min(du * 0.42, 9), p = v0 + dv * (0.3 + 0.1 * crH(bx, bz, sm + 7)), q = p + Math.min(dv * 0.42, 9), yf = yb + 0.06, cd = cO.map(v => v * 0.9);
          ploskev(u0, u1, v0, p); ploskev(u0, u1, q, v1); ploskev(u0, a, p, q); ploskev(b, u1, p, q);
          const J = [[a, p], [b, p], [b, q], [a, q]]; for (let w = 0; w < 4; w++) { const A = J[w], B = J[(w + 1) % 4], [nu, nv] = N4[w], len = Math.hypot(B[0] - A[0], B[1] - A[1]), m = Math.max(1, Math.round(len / 3.2)); for (let f = 0; f < m; f++) for (let e = 0; e < n; e++) { const h = crH(bx + f * 3 + w, bz + e, sm + 8), P2 = (t, y) => M(lerp(A[0], B[0], t), y, lerp(A[1], B[1], t)), y = yf + e * (yr - yf) / n, y2 = yf + (e + 1) * (yr - yf) / n + (e === n - 1 ? 0.25 : 0), c0 = cd.map(v => v * (e ? 0.9 : 0.7)); kvad([P2(f / m, y), P2((f + 1) / m, y), P2((f + 1) / m, y2), P2(f / m, y2)], cd, celica(h < 0.3 ? 17 : h < 0.6 ? okA : 0), M((A[0] + B[0]) / 2 + nu * 3, y, (A[1] + B[1]) / 2 + nv * 3), [c0, c0, cd, cd]); } }
          const cf = [0.5, 0.45, 0.42]; g.quadUp(M(a, yf, p), M(b, yf, p), M(b, yf, q), M(a, yf, q), [cf, cf, cf, cf], celica(26));
        } else ploskev(u0, u1, v0, v1);
        return yp;
      };
      // the small things on a flat roof of a house by the road (assumed; docs/proge/eljem.md, »Videz, krog 4«): a dish, a water tank, a washing line, in the corners the room on the roof leaves free
      const naStrehi = (u0, u1, v0, v1, yp, l, m, sm) => {
        const h = (k) => crH(bx + k * 1.3, bz - k * 2.1, sm), u = l ? u1 - 0.85 : u0 + 0.85, kv = [0, 1].map(k => (m === !k ? v1 - 0.85 : v0 + 0.85)), n = nizka ? 5 : 8, KOV = [0.5, 0.5, 0.54];
        if (h(1) < 0.5) {   // the dish on its short mast, turned to the south and up
          const [x, , w] = M(u, 0, kv[0]), r = 0.42 + 0.12 * h(2), y = yp + 0.85, a = (h(3) - 0.5) * 0.5, N0 = [Math.sin(a) * 0.76, 0.65, Math.cos(a) * 0.76], E0 = [Math.cos(a), 0, -Math.sin(a)], F0 = [N0[1] * E0[2], N0[2] * E0[0] - N0[0] * E0[2], -N0[1] * E0[0]];
          const q = (k) => { const t = k / n * TAU, c = Math.cos(t) * r, d = Math.sin(t) * r; return [x + E0[0] * c + F0[0] * d, y + F0[1] * d, w + E0[2] * c + F0[2] * d]; }, sr = [x - N0[0] * 0.13, y - N0[1] * 0.13, w - N0[2] * 0.13], sp = [x - N0[0], y - N0[1], w - N0[2]], zg = [x + N0[0], y + N0[1], w + N0[2]], c0 = [0.74, 0.73, 0.8], c1 = [0.6, 0.59, 0.65], c2 = [0.42, 0.41, 0.45];
          for (let k = 0; k < n; k++) { g.triO(q(k), q(k + 1), sr, c0, sp, c0, c1); g.triO(q(k), q(k + 1), sr, c2, zg); }
          box(g, x, yp, w, 0.07, 0.8, 0.07, ang, KOV, null, true);
        }
        if (h(4) < 0.42) {   // the tank on its two blocks
          const [x, , w] = M(u, 0, kv[1]), c = h(5) < 0.6 ? [0.74, 0.73, 0.78] : [0.5, 0.58, 0.68], c1 = c.map(v => v * 1.1); box(g, x, yp, w, 1, 0.28, 0.8, ang, [0.56, 0.52, 0.5], null, true);
          cyl(g, x, yp + 0.28, w, 0.46, 0.86, nizka ? 6 : 10, c, c1); if (!nizka) cyl(g, x, yp + 1.14, w, 0.2, 0.08, 8, c1, c1);
        }
        if (h(6) < (nizka ? 0.18 : 0.34) && v1 - v0 > 6.4) {   // the washing line along the free side
          const a = (v0 + v1) / 2 - 1.5, y = yp + 1.65, P = (v, y1) => M(u, y1, v), PER = [[0.8, 0.79, 0.86], [0.5, 0.6, 0.76], [0.78, 0.5, 0.42], [0.8, 0.74, 0.56], [0.52, 0.66, 0.56]];
          for (const v of [a, a + 3]) { const p = P(v, 0); box(g, p[0], yp, p[2], 0.06, 1.72, 0.06, ang, KOV, null, true); }
          for (let k = 0; k < 4; k++) { if (h(10 + k) < 0.2) continue; const v = a + 0.2 + k * 0.7, b = v + 0.4 + 0.2 * h(20 + k), d = 0.6 + 0.5 * h(30 + k), c = PER[Math.floor(h(40 + k) * 5)], Q = [P(v, y), P(b, y), P(b, y - d), P(v, y - d)]; for (const o of [-9, 9]) kvad(Q, c, B4, M(u + o, y, v)); }
        }
      };
      // the long footprint in parts of about 9 m, each with its own height; the taller ones stand out over their neighbours
      const dolgi = Lb >= Wb, D = dolgi ? Lb : Wb, Q = dolgi ? Wb : Lb, nd = clamp(Math.round(D / (8.5 + 3.5 * H(8))), 1, 6), rez = [-D / 2]; for (let k = 1; k < nd; k++) rez.push(-D / 2 + D * (k + (crH(bx, bz + k, 213) - 0.5) * 0.4) / nd); rez.push(D / 2);
      for (let k = 0; k < nd; k++) {
        const h = crH(bx + k * 2.3, bz, 214), n = clamp(nf + (nd > 1 || nf > 1 ? (h < 0.3 ? -1 : h > 0.86 ? 1 : 0) : 0), 1, 3), a = rez[k], b = rez[k + 1], f = 0.93 + 0.13 * crH(bx, bz + k, 215), dr = crH(bx - k, bz, 216) < 0.22 ? WALL[Math.floor(crH(bx, bz - k, 217) * WALL.length)] : wc, c = dr.map(v => Math.min(0.84, v * f)), hp = 0.45 + 0.5 * crH(bx, bz + k, 218);
        const [u0, u1, v0, v1] = dolgi ? [a, b, -Q / 2, Q / 2] : [-Q / 2, Q / 2, a, b], zun = dolgi ? [1, k === nd - 1, 1, k === 0] : [k === 0, 1, k === nd - 1, 1], sm = 220 + k * 10, yp = blok(u0, u1, v0, v1, n, yb, c, zun, sm, hp), s2 = crH(bx + k, bz + k, 219), du = u1 - u0, dv = v1 - v0;
        if (n < 3 && Math.min(du, dv) > 5 && s2 < 0.62 && !(Math.min(du, dv) > 8.6 && s2 > 0.3)) {   // a room on the roof (or only the head of the stairs)
          const velika = s2 < 0.34, w = velika ? Math.min(4.6, du * 0.45) : 2.4, e = velika ? Math.min(5.5, dv * 0.6) : 2.7, l = crH(bx, bz + k, 208) < 0.5, m = crH(bx + k, bz, 209) < 0.5, x0 = l ? u0 + 0.24 : u1 - 0.24 - w, z0 = m ? v0 + 0.24 : v1 - 0.24 - e;
          blok(x0, x0 + w, z0, z0 + e, velika ? 0.9 : 0.75, yp - 0.04, c.map(v => Math.min(0.84, v * 1.03)), [1, 1, 1, 1], sm + 5, 0.22, snov);
        }
        if (blizu && Math.min(du, dv) > 4.4) naStrehi(u0, u1, v0, v1, yp, crH(bx, bz + k, 208) < 0.5, crH(bx + k, bz, 209) < 0.5, sm + 9);
      }
    };
    const HI = [];   // (the houses that stand: centre, reach, outline)
    for (const [bx, bz, Lb, Wb, ang, Hb, k0] of LD.bld) {
      if (inFort(bx, bz, 4)) continue;   // (nothing in the amphitheatre)
      const ca = Math.cos(ang), sa = Math.sin(ang), corners = [[Lb / 2, Wb / 2], [Lb / 2, -Wb / 2], [-Lb / 2, Wb / 2], [-Lb / 2, -Wb / 2]].map(([a, b]) => [bx + ca * a - sa * b, bz + sa * a + ca * b]);
      // the biggest footprints (over 72 m) left out: they would wall in the view behind the car; the road checked on a grid over the whole footprint, not only at its corners
      if (Math.max(Lb, Wb) > 72) continue;   // (the 71 x 54 m building at d ~1237 m stands 40 m from the road: it stays)
      let clash = false, y0 = 1e9, sea = false; for (const [cx, cz] of corners.concat([[bx, bz]])) { y0 = Math.min(y0, nrGround(cx, cz)); if (seaD(cx, cz) > 2) sea = true; }
      const nu = Math.ceil(Lb / 4), nv = Math.ceil(Wb / 4);
      for (let u = 0; u <= nu && !clash; u++) for (let v = 0; v <= nv; v++) { const a = (u / nu - 0.5) * Lb, b = (v / nv - 0.5) * Wb, n = nrNear(bx + ca * a - sa * b, bz + sa * a + ca * b); if (n.i >= 0 && n.dd < 1.2) { clash = true; break; } }
      if (clash || sea || Lb < 2.2 || Wb < 2.2) continue;
      const g = scen.get(bx, bz), hk = crH(bx, bz, 11), area = Lb * Wb, big = k0 === 5 || k0 === 6 || k0 === 9 || area > 240;
      const nf = Hb ? Math.max(1, Math.round(Hb / 3.1)) : area < 45 || k0 === 4 ? 1 : big ? (hk < 0.75 ? 2 : 1) : hk < 0.5 ? 1 : 2;   // (one or two storeys, as on the aerial photograph; OSM gives almost no heights)
      { const wc = vary(WALL[Math.floor(crH(bx, bz, 12) * WALL.length)], R, 0.05), rc = vary([0.5, 0.462, 0.46], R, 0.05); hisa(g, bx, bz, Lb, Wb, ang, y0, nf, wc, rc); }
      nBld++; HI.push([bx, bz, (Lb + Wb) / 2, [0, 1, 3, 2].map(k => corners[k])]); senLiki.push([[0, 1, 3, 2].map(k => corners[k]), 3.2, 1]); CR.block(bx, bz, Lb, Wb, ang); exclPush(bx, bz, Math.max(Lb, Wb) / 2 + 2);
    }
    // (no houses where OpenStreetMap has no footprints: only what is in the map)
    /* ---- the mosque at d ~590-674 m on the left (OSM way 1266123672, building=mosque), where it stands: its footprint runs on over the game's
       wider verge almost to the road, so it is cut 1.4 m behind the barrier (about half of it is left; the barrier and the road as they were). OSM has the
       outline only: the height of the walls, the windows, the square minaret and the dome, and where they stand, are an approximation; no name ---- */
    {
      const P = [[626.1, -728.3], [630.4, -704.6], [631.7, -679.4], [632.8, -679.2], [637.4, -690.2], [639.9, -694.2], [645.4, -700.1], [650.8, -703.9], [640.9, -715.3], [630.0, -731.4]], n = P.length;
      let y0 = 1e9, clash = false; senLiki.push([P, 3.2, 1]);
      for (let k = 0; k < n; k++) { const a = P[k], b = P[(k + 1) % n]; y0 = Math.min(y0, nrGround(a[0], a[1]));
        for (let f = 0; f < 1; f += 0.1) { const q = nrNear(a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f); if (q.i >= 0 && q.dd < 1.2) clash = true; } }
      if (!clash) {
        // (its own picture, ejMoseja: a bay of the wall 3.6 m wide, a side of the minaret, the roof in plan)
        const WH = [0.97, 0.97, 0.97], SAND = [0.8, 0.73, 0.66], GRN = [0.3, 0.46, 0.4], TOP = [0.72, 0.72, 0.78], ROB = [0.6, 0.6, 0.64], C = [637, -706], yR = y0 + 7, yP = yR + 0.7, moC = new Chunks(256, true), g = moC.get(C[0], C[1]), fin = !(API.LOD && API.LOD.tier === 0);
        const uS = (x, z) => [0.502 + 0.49 * (x - 625) / 28, 0.004 + 0.96 * (z + 733) / 55], cel = (u0, u1) => [[u0, 0.002], [u1, 0.002], [u1, 0.998], [u0, 0.998]]; g.dUV = [0.992, 0.984];
        for (let k = 0; k < n; k++) {
          const a = P[k], b = P[(k + 1) % n], len = Math.hypot(b[0] - a[0], b[1] - a[1]), ux = (b[0] - a[0]) / len, uz = (b[1] - a[1]) / len, sg = uz * (a[0] - C[0]) - ux * (a[1] - C[1]) > 0 ? 1 : -1, nx = uz * sg, nz = -ux * sg, nb = Math.round(len / 3.6);   // (outward)
          const at = (t, o, y) => [a[0] + ux * t + nx * o, y, a[1] + uz * t + nz * o], face = (t0, t1, o, ya, yb, col, back, uv) => g.quadO(at(t0, o, ya), at(t1, o, ya), at(t1, o, yb), at(t0, o, yb), col, at((t0 + t1) / 2, back ? o + 1 : o - 1, (ya + yb) / 2), uv);
          if (nb < 1) face(0, len, 0, y0 - 0.6, yP, WH, false, cel(0.003, 0.063)); else for (let w = 0; w < nb; w++) face(w * len / nb, (w + 1) * len / nb, 0, y0 - 0.6, yP, WH, false, cel(0.002, 0.248));
          face(0, len, -0.3, yR, yP, WH, true); g.quadO(at(0, 0, yP), at(len, 0, yP), at(len, -0.3, yP), at(0, -0.3, yP), ROB, at(len / 2, -0.15, yP - 1));   // (the parapet's inner side and its top)
          g.triO([a[0], yR, a[1]], [b[0], yR, b[1]], [C[0], yR, C[1]], TOP, [C[0], y0, C[1]], TOP, TOP, uS(a[0], a[1]), uS(b[0], b[1]), uS(C[0], C[1]));
        }
        const kup = (x, y, z, r, m, q, col) => { const pt = (k, j) => { const e = j / q * Math.PI / 2, a = k / m * TAU, d = [Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e)]; return [[x + d[0] * r, y + d[1] * r, z + d[2] * r], d, col.map(v => v * (1 - 0.34 * d[1]))]; }, tr = (a, b, c) => g.triON(a[0], b[0], c[0], a[1], b[1], c[1], [x, y, z], a[2], b[2], c[2]);
          for (let j = 0; j < q; j++) for (let k = 0; k < m; k++) { const A = pt(k, j), B = pt(k + 1, j), E = pt(k + 1, j + 1); tr(A, B, E); if (j < q - 1) tr(A, E, pt(k, j + 1)); } };
        box(g, 636.6, yR, -706.5, 9, 1.8, 9, 1.4, WH, ROB, true); kup(636.6, yR + 1.8, -706.5, 4, fin ? 20 : 12, fin ? 6 : 3, WH);
        const mx = 630.8, mz = -725.4, ma = 0.976, stolp = (hw, ya, yb, col, uv, vrh) => { const q = [0, 1, 2, 3].map(k => { const w = ma + (k + 0.5) * Math.PI / 2, r = hw * Math.SQRT2; return [mx + Math.cos(w) * r, mz + Math.sin(w) * r]; }), p = (k, y) => [q[k % 4][0], y, q[k % 4][1]];
          for (let k = 0; k < 4; k++) g.quadO(p(k, ya), p(k + 1, ya), p(k + 1, yb), p(k, yb), col, [mx, (ya + yb) / 2, mz], uv); if (vrh) { g.quadO(p(0, yb), p(1, yb), p(2, yb), p(3, yb), vrh, [mx, ya, mz]); g.quadO(p(0, ya), p(1, ya), p(2, ya), p(3, ya), col, [mx, yb, mz]); } };   // (the minaret: a square shaft, its gallery, the lantern with a small dome)
        stolp(1.8, y0 - 0.6, y0 + 18, WH, cel(0.252, 0.498)); stolp(2.15, y0 + 18, y0 + 18.9, SAND, undefined, ROB); stolp(0.95, y0 + 18.9, y0 + 21.5, WH); kup(mx, y0 + 21.5, mz, 1.1, 8, 3, GRN);
        moC.addTo(root, new THREE.MeshLambertMaterial({ map: ownTex(ejMoseja(P.map(q => uS(q[0], q[1])))), vertexColors: true }), true, true);
        nBld++; for (const [x, z, r] of [[630.6, -726, 6.5], [634, -717, 8.5], [640, -706, 11], [634, -694, 8], [632.4, -684, 6]]) { CR.avoid(x, z, r); exclPush(x, z, r); }
      }
    }

    /* ---- the start: a banner over the road on two masts at the line (no words), flags along the walls; a banner at the finish too ---- */
    const TB = World.table ? World.table.on(out, T, { at: vergeAt, ground: nrGround }) : null;   // (the frames over the road: js/world-table.js; null = the plain ones below)
    for (const s0 of [sStart, sFin]) {
      const [x, z, h, i] = atS(s0, 0), gy = T.hy[i], g = scen.get(x, z), span = Math.max(T.bl[i], T.br[i]) + 1.2, nx = T.nx[i], nz = T.nz[i];
      if (TB) TB.frame(s0 === sFin ? 1 : 0, i);
      else {
        for (const sd of [-1, 1]) box(g, x + nx * span * sd, gy - 0.3, z + nz * span * sd, 0.5, 7.6, 0.5, h, [0.6, 0.62, 0.66]);
        box(g, x, gy + 6.2, z, 0.3, 1.3, span * 2 - 0.6, h, [0.78, 0.8, 0.86], [0.66, 0.15, 0.14]);
        box(g, x, gy + 6.0, z, 0.32, 0.2, span * 2 - 0.4, h, [0.66, 0.15, 0.14]);
      }
      exclPush(x, z, span + 4);
    }
    {
      const FL = [[0.8, 0.12, 0.12], [0.1, 0.1, 0.1], [0.95, 0.78, 0.15], [0.95, 0.95, 0.93], [0.2, 0.4, 0.7]];
      for (let d = -100; d < 130; d += 18) for (const side of [-1, 1]) {
        const ii = T.idx(sAt(d)), o = side * ((side > 0 ? T.br[ii] : T.bl[ii]) + 1.6), px = T.px[ii] + T.nx[ii] * o, pz = T.pz[ii] + T.nz[ii] * o, py = nrGround(px, pz), gg = scen.get(px, pz);
        if (seaD(px, pz) > -1 || naSR(px, pz)) continue; CR.avoid(px, pz, 0.45);
        cyl(gg, px, py, pz, 0.06, 6, 5, [0.86, 0.86, 0.88]); API.flags.add(px, py + 5.6, pz, T.hd[ii], [FL[Math.floor(crH(d, side, 5) * FL.length)]], 1.2, 0.8);   // (waving: js/world-zastave.js)
      }
    }
    let nFans = 0;
    {   // few spectators (fewFans): at the start, under the fortress, at the finish
      const runs = [[-100, 120, 2, 0.4], [dFin - 90, dFin + 20, 2, 0.35]];
      const at = { 'Amfiteater': [80, 2, 0.35] };
      for (const q of T.names) { const a = at[q.n]; if (a) runs.push([q.d - 40, q.d + a[0], a[1], a[2]]); }
      const okSide = (s, side) => { const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 2.5), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o; return seaD(x, z) < -3; };
      for (const [a, b, rows, dens] of runs) for (const side of [-1, 1]) {
        for (let s0 = a; s0 < b; s0 += 30) { const s1 = Math.min(b, s0 + 30); if (!okSide(sAt((s0 + s1) / 2), side)) continue;
          nFans += crowdRun(CR, sAt(s0), sAt(s0) + (s1 - s0), side, { rows, dens, first: 1.0, excluded }); }
      }
    }
    // the race day beside the road: fences, closures, marshals, the officials' canopies (js/world-eljem-dan.js; before the trees, which keep off it)
    if (World.ext.eljemDan) World.ext.eljemDan({ scen, CR, gy: nrGround, nearDD: (x, z) => nrNear(x, z).dd, excluded, exclPush, naSR, sStart, sFin });

    /* ---- the pavement tables of the cafes and restaurants that OpenStreetMap has by the road (four points; the names are left out). OSM gives the point only: the parasols, the tables
       and the chairs are assumed. The road here is wider than the street, so a terrace stands behind the barrier abreast of its point ---- */
    let nTer = 0; const terase = [];
    {
      const SENC = [[0.8, 0.78, 0.82], [0.78, 0.68, 0.56], [0.74, 0.44, 0.36], [0.44, 0.56, 0.72]], LES = [0.5, 0.4, 0.33], MIZA = [0.72, 0.7, 0.74], KOV = [0.6, 0.59, 0.62];
      for (const [px, pz, sd] of [[541.7, -609.5, 1], [626.2, -607.1, 1], [642.4, -616.3, 1], [638.9, -858.3, -1]]) {
        const i = nrNear(px, pz).i; if (i < 0) continue;
        const c0 = SENC[Math.floor(crH(px, pz, 301) * 4)], rot = T.hd[i], br = sd > 0 ? T.br[i] : T.bl[i];
        for (let r = 0; r < 2; r++) for (let k = -1; k <= 1; k++) {
          const u = k * 3.7 + (crH(k, r + px, 302) - 0.5) * 0.7, o = sd * (br + 3.6 + r * 3.5 + (crH(k + px, r, 303) - 0.5) * 0.6), x = T.px[i] + T.nx[i] * o + T.tx[i] * u, z = T.pz[i] + T.nz[i] * o + T.tz[i] * u, n = nrNear(x, z);
          if (n.i < 0 || n.dd < 2.6 || [[0, 0], [1.7, 0], [-1.7, 0], [0, 1.7], [0, -1.7]].some(([a, b]) => excluded(x + a, z + b) || naSR(x + a, z + b))) continue;
          const g = scen.get(x, z), y = nrGround(x, z) - 0.03, a0 = crH(x, z, 304) * TAU; nTer++;
          cyl(g, x, y, z, 0.035, 2.3, 4, KOV); cone(g, x, y + 2.05, z, 1.45, 0.5, nizka ? 6 : 8, c0, c0.map(v => Math.min(0.86, v * 1.1)), a0); if (!nizka) cyl(g, x, y + 1.93, z, 1.45, 0.13, 8, c0.map(v => v * 0.88));
          cyl(g, x, y + 0.7, z, 0.4, 0.05, nizka ? 5 : 8, MIZA, MIZA);
          for (let q = 0; q < 3; q++) { const a = a0 + q / 3 * TAU, ca = Math.cos(a), sa = Math.sin(a), X = x + ca * 0.85, Z = z + sa * 0.85; box(g, X, y, Z, 0.4, 0.45, 0.4, a, LES, null, true); if (!nizka) box(g, X + ca * 0.18, y + 0.45, Z + sa * 0.18, 0.05, 0.42, 0.4, a, LES, null, true); }
          terase.push([x, z, 1.6]);
        }
      }
      for (const t of terase) exclPush(...t);
    }

    /* ---- the square, the garden and the park beside the road by their OpenStreetMap outlines (the user, 23. 12. 2026: »B tlak in zelenje po
       obrisih«): a square with `surface: paved` (1508 m2, d ~485-570 m on the left), a small garden (d ~674-704 m on the left, all of it between the road and its wall: grass only) and a park (d ~2129-2179 m
       on the right). OSM gives the outline and »paved« only: the slabs' size and colour, the kerb and the grass are an approximation. A thin sheet
       over the ground from 0.9 m beside the asphalt outwards, under the wall and on (look only: the grip beside the road stays); no random draw of R (the later walls keep their colours) ---- */
    const PLO = [
      { kind: 0, pts: [[590.2, -625], [598.2, -620.9], [603.4, -619.1], [609.7, -617.1], [614.4, -617.1], [618.3, -617.3], [624, -619.2], [630.1, -624.1], [634.9, -628.5], [636.9, -634.8], [638.1, -641.5], [637.7, -646.9], [637.3, -651.5], [634.7, -655.7], [624.9, -657.5], [613.8, -657.9], [612.3, -658.1], [608.8, -655.6], [601.9, -649.9], [593.5, -643.8]], ang: -0.66 },
      { kind: 1, pts: [[626.1, -770.8], [633.2, -765.5], [631.5, -749], [638.1, -742], [632.1, -738.3], [628.7, -745.4]], ang: 0 },
      { kind: 1, pts: [[1001.7, -2129.8], [1043.5, -2116.7], [1036.9, -2171.1], [1018.7, -2176.5]], ang: -0.3, sadi: [[1012, -2134, 1], [1024, -2128.5, 0], [1037, -2124, 1], [1019, -2146, 3], [1033, -2141, 2], [1023.5, -2158, 0], [1034, -2157.5, 3], [1025, -2170, 1]] },
      { kind: 1, pts: [[534.2, -625.3], [521.6, -628.9], [506.2, -633.7], [493.9, -640.1], [482.7, -649.5], [475, -659.5], [468.7, -670.5], [464.7, -683.9], [462.7, -695.1], [463.4, -707.9], [465.2, -719.5], [469.6, -731.7], [477.5, -744.2], [487.2, -754.9], [480.4, -760.6], [484.9, -766.3], [496.7, -754.7], [481.9, -739.7], [475.1, -728.9], [469.6, -717.2], [468.9, -703.4], [470, -687], [474.2, -672], [480.5, -661.2], [488.2, -651.3], [498.9, -643.2], [510, -638.1], [524, -633.7], [534.6, -631.7]], ang: 0, zunaj: 1 }];   // (the strip of green between the road and the amphitheatre, OSM landuse=village_green, d ~430 m on the left; no trees in OSM, so none here)
    const naPl = (x, z) => PLO.some(o => inPoly(o.pts, x, z));
    let nPlo = 0;
    {
      const plC = new Chunks(256, true), zeC = new Chunks(256, true), n1 = valueNoise2(2901, 9), n2 = valueNoise2(2902, 5.5);
      const yP = (x, z) => { const n = nrNear(x, z), sd = n.lat > 0 ? 1 : -1, i = n.i, dd = n.dd; let y = nrGround(x, z) + 0.06; if (i >= 0 && dd < 3.2) { const v = n.hn + vergeAt(i, sd, dd > 0 ? (sd > 0 ? T.br[i] : T.bl[i]) + dd : n.d); y = dd > 0 ? Math.max(y, v) : v; } return y + 0.07; };
      const rezi = (pl, f) => { const o = []; for (let k = 0; k < pl.length; k++) { const a = pl[k], b = pl[(k + 1) % pl.length], fa = f(a), fb = f(b); if (fa >= 0) o.push(a); if ((fa >= 0) !== (fb >= 0)) { const t = fa / (fa - fb); o.push([lerp(a[0], b[0], t), lerp(a[1], b[1], t)]); } } return o; };   // (the part of a polygon where f >= 0)
      const KERB = [0.6, 0.6, 0.61];
      for (const { kind, pts, ang, zunaj } of PLO) {   // (zunaj: only beyond the barrier, and cut finely along the side street)
        const ca = Math.cos(ang), sa = Math.sin(ang), [cx, cz] = pts[0], cell = kind ? 2 : 1.5;
        const L = pts.map(([x, z]) => [(x - cx) * ca + (z - cz) * sa, -(x - cx) * sa + (z - cz) * ca]), W = (u, v) => [cx + u * ca - v * sa, cz + u * sa + v * ca];
        const us = L.map(q => q[0]), vs = L.map(q => q[1]);
        const barva = (x, z, iu, iv) => {
          if (kind) { const t = sstep(0.3, 0.7, n1(x, z)), w = 0.95 + (n2(x, z) - 0.5) * 0.3; return [lerp(0.84, 1.12, t) * w, lerp(0.9, 1.02, t) * w, lerp(0.84, 1.02, t) * w]; }   // (watered grass, dry in patches)
          const k = 0.97 + crH(iu, iv, 31) * 0.04 + (n1(x, z) - 0.5) * 0.1; return [0.76 * k, 0.73 * k, 0.72 * k]; };   // (pale slabs: ejTlak)
        for (let iu = Math.floor(Math.min(...us) / cell); iu * cell < Math.max(...us); iu++) for (let iv = Math.floor(Math.min(...vs) / cell); iv * cell < Math.max(...vs); iv++) {
         const kosi = zunaj && [[0, 0], [1, 0], [1, 1], [0, 1], [0.5, 0.5]].some(([a, b]) => naSR(...W((iu + a) * cell, (iv + b) * cell))) ? 6 : 1, ce = cell / kosi;
         for (let ku = 0; ku < kosi; ku++) for (let kv = 0; kv < kosi; kv++) {
          const u0 = iu * cell + ku * ce, v0 = iv * cell + kv * ce;
          let pl = L; for (const f of [q => q[0] - u0, q => u0 + ce - q[0], q => q[1] - v0, q => v0 + ce - q[1]]) if (pl.length) pl = rezi(pl, f);
          if (pl.length < 3) continue;
          pl = rezi(pl.map(q => W(q[0], q[1])), q => { const n = nrNear(q[0], q[1]); return n.i < 0 ? 1 : zunaj ? n.dd - 0.25 : n.d - T.wAt(n.i) - 0.9; }); if (pl.length < 3) continue;
          let mx = 0, mz = 0; for (const q of pl) { mx += q[0] / pl.length; mz += q[1] / pl.length; }
          if (naSR(mx, mz)) continue;
          const g = (kind ? zeC : plC).get(mx, mz), m1 = 1 / (kind ? 5 : 4.8), uv = (q) => [((q[0] - cx) * ca + (q[2] - cz) * sa) * m1, (-(q[0] - cx) * sa + (q[2] - cz) * ca) * m1], V = pl.map(q => [q[0], yP(q[0], q[1]), q[1]]), c0 = barva(mx, mz, iu, iv), C = V.map(q => kind ? barva(q[0], q[2]) : c0);
          for (let k = 1; k + 1 < V.length; k++) { g.triUp(V[0], V[k], V[k + 1], [C[0], C[k], C[k + 1]], [uv(V[0]), uv(V[k]), uv(V[k + 1])]); nPlo++; }
         }
        }
        if (kind) for (let k = 0; k < pts.length; k++) {   // the low stone kerb round the green
          const a = pts[k], b = pts[(k + 1) % pts.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.ceil(len / 3);
          for (let j = 0; j < m; j++) { const x = lerp(a[0], b[0], (j + 0.5) / m), z = lerp(a[1], b[1], (j + 0.5) / m), n = nrNear(x, z), not = n.i >= 0 && n.dd < 1; if (naSR(x, z) || (not && (zunaj || n.dd > -0.35 || n.d < T.wAt(n.i) + 1.1))) continue;   // (inside the barrier flush with the ground: nothing to swallow a wheel)
            box(scen.get(x, z), x, yP(x, z) - (not ? 0.4 : 0.3), z, len / m + 0.04, 0.42, 0.22, Math.atan2(b[1] - a[1], b[0] - a[0]), KERB, KERB.map(v => v * 1.06), true); }
        }
      }
      const plM = (t) => new THREE.MeshLambertMaterial({ map: ownTex(t), vertexColors: true }), tlM = plM(ejTlak()); tlM.color.setRGB(0.97, 0.98, 1.04); plC.addTo(root, tlM, false, true); const zeM = plM(ejTrava(nizka ? 256 : 512)); zeM.color.setRGB(0.94, 0.965, 1.03); zeC.addTo(root, zeM, false, true);
    }

    /* ---- the trees, within 60 m of the road only: the olive groves in their rows on the plain, palms, bushes on the scrub,
       palms and olives between the houses; the ground under the crowns turns to leaf litter (G.cov) ---- */
    const zel = new THREE.Color(1, 1 / EJ_ZEL, 1), tMat = new THREE.MeshLambertMaterial({ color: zel, map: ownTex(ejListje()), vertexColors: true, alphaTest: API.LOD && API.LOD.tier === 0 ? 0 : 0.42 }), pMat = new THREE.MeshLambertMaterial({ color: zel, map: ownTex(ejPalma()), vertexColors: true });
    const WIND = { value: 0 }; out.dyn.wind = WIND;
    tMat.onBeforeCompile = (sh) => {
      sh.uniforms.uWind = WIND;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' +
        '#ifdef USE_INSTANCING\nfloat wPh = instanceMatrix[3].x * 0.07 + instanceMatrix[3].z * 0.05;\n#else\nfloat wPh = 0.0;\n#endif\n' +
        'float wK = position.y * position.y * 0.018;\ntransformed.x += wK * sin( uWind * 1.1 + wPh );\ntransformed.z += wK * 0.6 * sin( uWind * 0.83 + wPh * 1.7 );');
    };
    pMat.onBeforeCompile = tMat.onBeforeCompile; tMat.customProgramCacheKey = pMat.customProgramCacheKey = () => 'ejTreeWind';
    const TK = [0, 1, 2, 3, 4].map(k => new IChunks(ejTreeGeo(k), k ? tMat : pMat, k ? 256 : 64)), dalj = !(API.LOD && API.LOD.tier === 0);
    tMat.userData.noVz = pMat.userData.noVz = true;   // (never a ground to drive on: js/vzmetenje.js)
    let nTrees = 0;
    const NEAR = 60;
    const plant = (sp, x, z, hgt, wid, c) => {   // sp: 0 palm, 1 olive, 2 old olive, 3 a bush (sunk)
      const y = nrGround(x, z) - 0.1, rot = crH(x, z, 21) * TAU;
      TK[dalj && sp === 1 && nrDist(x, z) > 45 ? 4 : sp].add(x, y, z, rot, wid, hgt, c, sp !== 0);   // (keep: an olive stands in its row; the palms by the road are thinned as every tree)
      nrShade(x, z, wid * (sp === 0 ? 0.25 : sp === 3 ? 0.4 : 0.42), sp === 3 ? 0.6 : 1); if (sp !== 3) senKrogi.push([x, z, wid * (sp === 0 ? 0.3 : 0.62), sp === 0 ? 0.35 : 0.6]); nTrees++; };
    {
      const Lt = NRC * 32, maxT = Math.round(60000 * (opts.density || 1));
      for (let tj = 0; tj < G.ntz && nTrees < maxT; tj++) for (let ti = 0; ti < G.ntx && nTrees < maxT; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt; zz += 6.5) for (let xx = xa; xx < xa + Lt; xx += 6.5) {
          const x = xx + (crH(xx, zz, 22) - 0.5) * 5.6, z = zz + (crH(xx, zz, 23) - 0.5) * 5.6, rd = nrDist(x, z);
          if (rd > NEAR) continue;
          const cl = nrLC(x, z), h1 = crH(x, z, 24);
          if (cl === 0) continue;   // (the open plain: its own wide rows below)
          const p = cl === 1 ? 0.4 : cl === 2 ? 0.22 : 0.05;   // (a third fewer: the user, 23. 12. 2026)
          if (h1 > p) continue;
          const nn = nrNear(x, z), ni = nn.i, ndd = nn.dd; if (ni >= 0 && ndd < 3) continue;
          if (excluded(x, z) || naPl(x, z) || seaD(x, z) > -2 || inFort(x, z, 6)) continue;
          const hq = crH(x, z, 25), hs = crH(x, z, 26), cv = 0.86 + crH(x, z, 27) * 0.28, col = [cv * (0.95 + hq * 0.1), cv, cv * (0.94 + hs * 0.1)];
          let sp;
          if (cl === 1) sp = hs < 0.3 ? 0 : hs < 0.85 ? 1 : 2;
          else if (cl === 2) sp = hs < 0.7 ? 3 : hs < 0.85 ? 2 : 1;
          else sp = hs < 0.5 ? 0 : hs < 0.9 ? 1 : 2;
          const hgt = sp === 0 ? 5.5 + hq * 4 : sp === 1 ? 4 + hq * 2.5 : sp === 2 ? 5 + hq * 2 : 1.3 + hq * 1.6;
          const wid = sp === 0 ? hgt * 0.7 + 3 : sp === 1 ? hgt * (0.9 + hs * 0.2) : sp === 2 ? hgt * (1.3 + hs * 0.2) : hgt * 1.2;
          if (ni >= 0 && ndd < 3 + wid * 0.3 && sp !== 3) continue;   // (no crown over the barriers)
          plant(sp, x, z, hgt, wid, col);
        }
      }
      const oljka = (x, z, old) => {
        if (nrDist(x, z) > NEAR || nrLC(x, z) !== 0) return;
        const hq = crH(x, z, 25), hgt = old ? 4.2 + hq * 1.8 : 3.4 + hq * 2.2, wid = hgt * (old ? 1.35 : 1.1), nn = nrNear(x, z), cv = 0.86 + crH(x, z, 27) * 0.28;
        if ((nn.i >= 0 && nn.dd < 3 + wid * 0.3) || excluded(x, z) || naPl(x, z) || seaD(x, z) > -2 || inFort(x, z, 6)) return;
        plant(old ? 2 : 1, x, z, hgt, wid, [cv * (0.95 + hq * 0.1), cv, cv * 0.98]); };
      // the olives beside the road as they stood before the parcels (the user, 28. 12. 2026: »drevesa ob cesti nazaj«): on every parcel without a grove of its own the
      // same places, a sixth of a 20 m grid (about 4 a hectare: the canopy height map has 3-7 crowns)
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = Math.ceil(za / 20) * 20; zz < za + Lt; zz += 20) for (let xx = Math.ceil(xa / 20) * 20; xx < xa + Lt; xx += 20) {
          if (crH(xx, zz, 24) > 0.16) continue;
          const x = xx + (crH(xx, zz, 22) - 0.5) * 2.4, z = zz + (crH(xx, zz, 23) - 0.5) * 2.4; if (PAR.pri(x, z).k) oljka(x, z, crH(x, z, 26) > 0.75); }
      }
      // the olive groves of the open plain, row by row in their parcels (PAR: 6 x 4 trees 24 m apart in 144 x 96 m, a fifth of the places empty)
      const kot = [0, 1, 2, 3].map(k => [G.x0 + (k & 1) * G.ntx * Lt, G.z0 + (k >> 1) * G.ntz * Lt]), U = kot.map(([x, z]) => x * PAR.c + z * PAR.q), V = kot.map(([x, z]) => z * PAR.c - x * PAR.q);
      for (let j = Math.floor(Math.min(...V) / PAR.B); j * PAR.B < Math.max(...V); j++) for (let i = Math.floor(Math.min(...U) / PAR.A) - 1; i * PAR.A < Math.max(...U) + PAR.A; i++) {
        const [mx, mz] = PAR.nazaj(i, j, PAR.A / 2, PAR.B / 2); if (nrDist(mx, mz) > NEAR + 90 || PAR.pri(mx, mz).k) continue;
        const stara = crH(i, j, 81) > 0.6;
        for (let b = 0; b < 4; b++) for (let a = 0; a < 6; a++) {
          if (crH(i * 6 + a, j * 4 + b, 82) > 0.8) continue;
          const r = 1.6, [x, z] = PAR.nazaj(i, j, 12 + 24 * a + (crH(i * 6 + a, j * 4 + b, 83) - 0.5) * r, 12 + 24 * b + (crH(i * 6 + a, j * 4 + b, 84) - 0.5) * r);
          oljka(x, z, stara !== (crH(i * 6 + a, j * 4 + b, 85) > 0.85)); }
      }
      for (const [x, z] of LD.trees) {   // OSM's single trees (palms and olives in the town)
        const nn = nrNear(x, z); if (nn.i >= 0 && nn.dd < 2.5) continue; if (excluded(x, z)) continue;
        const hgt = 10 + crH(x, z, 28) * 5; plant(0, x, z, hgt, hgt * 0.9, [0.95, 1, 0.95]);
      }
      for (const o of PLO) for (const [x, z, sp] of o.sadi || []) {   // the few olives, palms and bushes on the garden's and the park's grass
        const nn = nrNear(x, z), h = crH(x, z, 28); if ((nn.i >= 0 && nn.dd < (sp === 3 ? 1.5 : 3.5)) || excluded(x, z)) continue;
        const hgt = sp === 0 ? 6 + h * 3 : sp === 1 ? 4 + h * 2 : sp === 2 ? 5 + h : 1.3 + h; plant(sp, x, z, hgt, sp === 0 ? hgt * 0.7 + 3 : sp === 2 ? hgt * 1.35 : hgt, [0.95, 1, 0.95]);
      }
    }
    for (const t of TK) t.addTo(root, true);
    root.traverse(o => { if (o.isInstancedMesh && (o.material === tMat || o.material === pMat)) for (const c of [o.geometry.attributes.color, o.instanceColor]) if (c) c.noSeason = true; });   // (olives and date palms are evergreen: the seasons leave them as built; on the meshes, IChunks builds its own copy of the shape)

    /* ---- the walls of OSM by the road (within 30 m; the fences are left out): a whitewashed wall along each line ---- */
    for (const [k, fl] of LD.walls) {
      if (k > 2) continue;
      for (let q = 0; q + 3 < fl.length; q += 2) {
        const ax = fl[q], az = fl[q + 1], bx = fl[q + 2], bz = fl[q + 3], len = Math.hypot(bx - ax, bz - az); if (len < 0.6) continue;
        const mx = (ax + bx) / 2, mz = (az + bz) / 2, nn = nrNear(mx, mz); if ((nn.i >= 0 && nn.dd < 0.8) || naSR(mx, mz) || naSR(ax, az) || naSR(bx, bz)) continue;
        const y = nrGround(mx, mz), ang = Math.atan2(bz - az, bx - ax), g = scen.get(mx, mz);
        if (k === 2) box(g, mx, y - 0.2, mz, len + 0.3, 1.6, 1.1, ang, vary([0.28, 0.4, 0.2], R, 0.08), [0.32, 0.44, 0.22], true);
        else box(g, mx, y - 0.4, mz, len + 0.2, k === 1 ? 1.8 : 1.5, 0.35, ang, vary([0.94, 0.92, 0.9], R, 0.04), [0.7, 0.69, 0.7], true);
      }
    }

    /* ---- the far land beyond the corridor (200 m cells): the olive groves and the plain, a little lower so its edge hides under the near tiles ---- */
    {
      const F = LD.far, bin = atob(F.b64), n = F.n, H = (i, j) => F.lo + bin.charCodeAt(clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)) * F.step, gf = new GB();
      const colF = (h, x, z) => { const t = clamp(h / 120, 0, 1), k = 0.9 + crH(Math.floor(x / 200), Math.floor(z / 200), 3) * 0.15; return [lerp(0.62, 0.52, t) * k, lerp(0.53, 0.48, t) * k, lerp(0.44, 0.37, t) * k]; };
      const inner = (x, z) => x > P.x0 + 200 && x < P.x1 - 200 && z > P.z0 + 200 && z < P.z1 - 200 && nrDist(x, z) < 560;
      for (let j = 0; j + 1 < n; j++) for (let i = 0; i + 1 < n; i++) {
        const x = F.x0 + (i + 1) * F.cell, z = F.z0 + (j + 1) * F.cell; if (inner(x, z) || nrFarCut(x, z, F.cell)) continue;   // (none beyond any camera's reach: World.nrFarCut)
        const q = (a, b) => { const xx = F.x0 + (a + 0.5) * F.cell, zz = F.z0 + (b + 0.5) * F.cell; return [xx, H(a, b) - (inner(xx, zz) ? 14 : 2.5), zz]; };
        const A = q(i, j), B2 = q(i + 1, j), C = q(i + 1, j + 1), Dd = q(i, j + 1); 
        gf.quadUp(A, Dd, C, B2, [colF(A[1], A[0], A[2]), colF(Dd[1], Dd[0], Dd[2]), colF(C[1], C[0], C[2]), colF(B2[1], B2[0], B2[2])]);
      }
      // (in 1 km pieces: one mesh was drawn whole every frame, ~85k vertices, the land behind the camera too; the pieces out of view are culled)
      const fc = new Chunks(1024), fg = new THREE.Group(); root.add(fg);
      for (let t = 0; t < gf.P.length; t += 9) { const g = fc.get((gf.P[t] + gf.P[t + 3] + gf.P[t + 6]) / 3, (gf.P[t + 2] + gf.P[t + 5] + gf.P[t + 8]) / 3);
        for (let k = t; k < t + 9; k++) { g.P.push(gf.P[k]); g.N.push(gf.N[k]); g.C.push(gf.C[k]); } }
      fc.addTo(fg, matV, false, true);
    }

    /* ---- the terrain tiles and the verges (256 m chunks), coloured now: the leaf litter under the trees ---- */
    let nTiles = 0;
    {
      if (fort) senLiki.push([fort.pts, 5, 0.9]);
      { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [pts, d] of senLiki) for (const p of pts) { x0 = Math.min(x0, p[0] - d); x1 = Math.max(x1, p[0] + d); z0 = Math.min(z0, p[1] - d); z1 = Math.max(z1, p[1] + d); }
        const b = [x0 - 4, x1 + 4, z0 - 4, z1 + 4], k = API.LOD && API.LOD.tier === 0 ? 1 : 0.6; uSen.value = ownTex(ejSenca(senLiki, senKrogi, b, k)); const im = uSen.value.image; uSenR.value.set(b[0], b[2], 1 / (im.width * k), 1 / (im.height * k)); }
      const grp = new THREE.Group(); root.add(grp); out.ground = grp; out.aoCell = 128;
      // (the ground is drawn after the houses, the road and the cars: what they hide of it is not shaded)
      // (a fine tile in four pieces of 128 m, the same points and normals: what is out of the picture is not worked out; 28. 12. 2026)
      const cetrt = (g) => {
        const p = g.attributes.position, ix = g.index.array, S = [[], [], [], []]; g.computeBoundingBox(); const c = g.boundingBox, cx = (c.min.x + c.max.x) / 2, cz = (c.min.z + c.max.z) / 2;
        for (let k = 0; k < ix.length; k += 3) { const a = ix[k], b = ix[k + 1], d = ix[k + 2]; S[(p.getX(a) + p.getX(b) + p.getX(d) > 3 * cx ? 1 : 0) + (p.getZ(a) + p.getZ(b) + p.getZ(d) > 3 * cz ? 2 : 0)].push(a, b, d); }
        return S.filter(s => s.length).map(s => {
          const nov = new Map(), idx = s.map(v => { if (!nov.has(v)) nov.set(v, nov.size); return nov.get(v); }), q = new THREE.BufferGeometry(), od = [...nov.keys()];
          for (const n in g.attributes) { const a = g.attributes[n], w = a.itemSize, d = new a.array.constructor(od.length * w); od.forEach((v, k) => { for (let e = 0; e < w; e++) d[k * w + e] = a.array[v * w + e]; }); q.setAttribute(n, new THREE.BufferAttribute(d, w, a.normalized)); }
          q.setIndex(idx); q.computeBoundingSphere(); return q;
        });
      };
      for (let k = 0; k < tiles.length; k += 3) { const tg = dodajMesaj(nrTileGeo(tiles[k], tiles[k + 1], tiles[k + 2] === 1 ? 1 : 4), (n, x, z) => mesaj(x, z, G.dd[clamp(Math.round((z - G.z0) / NRC), 0, G.nz - 1) * G.nx + clamp(Math.round((x - G.x0) / NRC), 0, G.nx - 1)], 9)), fini = !nizka && tiles[k + 2] === 1;
        for (const g of fini ? cetrt(tg) : [tg]) { const m = new THREE.Mesh(g, gMatZa(g)); m.receiveShadow = true; m.matrixAutoUpdate = false; m.renderOrder = 1; grp.add(m); } nTiles++; }
      const vg = [0.505, 0.45, 0.43], dirt = [0.445, 0.385, 0.35];
      const robZ = [-1, 1].map(side => [2, 3, 4].map(k => zanke(side, (i) => vergeRow(i, side)[k][0])));
      // (drawn over the row of heights: the dust blown over the asphalt's edge up to its line, uneven and none at a side road's mouth, and one line more 1.1 m before the barrier, so that
      // the shade at its foot stays narrow)
      const prah = (i, si) => { if (i >= iPA && i <= iPB) return 0; if (SR) for (let k = -2; k <= 2; k++) if (SR.rez[si][clamp(i + k, 0, N - 1)] & 1) return 0; return 0.2 * clamp(0.15 + 1.1 * P.n7(T.px[i] * 1.7 + si * 40, T.pz[i] * 1.7) * (0.45 + 0.8 * crH(i, si, 101)), 0, 1); };
      for (let c0 = 0; c0 < N - 1; c0 += RCR) {
        const gv = new RB(true), pv = [-1, -1], rob = [];   // (rob: metres from the asphalt and beyond the barrier, per vertex)
        for (let i = c0; i <= Math.min(c0 + RCR, N - 1); i++) {
          const wr = 0.2 + 0.6 * sstep(0.4, 0.85, P.n7(T.px[i], T.pz[i])), vw = [lerp(vg[0], dirt[0], wr), lerp(vg[1], dirt[1], wr), lerp(vg[2], dirt[2], wr)], lisa = 0.84 + 0.2 * sstep(0.25, 0.7, P.n7(T.px[i] * 2.3 + 90, T.pz[i] * 2.3)), vgl = [vg[0] * lisa, vg[1] * lisa * 0.995, vg[2] * lisa * 0.985];   // (trodden, darker stretches of the shoulder, tens of metres long)
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, vr = vergeRow(i, side), pr = prah(i, si), odp = SR && SR.rez[si][i] & 1 ? 0 : 1; vr[0] = [vr[0][0] - pr, pr > 0 ? 0.03 : 0];
            const bar = side > 0 ? T.br[i] : T.bl[i], w = T.wAt(i), pts = vr.map(([o, h], k) => { const p = Pt(i, side * o, h), z = k > 1 && robZ[si][k - 2][i]; return z ? [z[0], Math.max(z[1] - 0.08 * 2 ** (k - 2), nrGround(z[0], z[2]) + 0.06), z[2]] : p; }), sen = (c, f) => [c[0] * f, c[1] * f * 0.985, c[2] * f * 0.97];
            const cols = vr.map(([o], k) => { const p = pts[k]; if (k === 0) return vw; if (k === 1) return vgl; if (k === 2) return odp ? sen(vg, 0.6) : vg; const gc = API.nrGCol(p[0], p[2]); return k === 3 ? sen([lerp(vg[0], gc[0], 0.5), lerp(vg[1], gc[1], 0.5), lerp(vg[2], gc[2], 0.5)], odp ? 0.66 : 1) : gc; }), os = vr.map(([o]) => [o - w, o - bar]);
            { const t = clamp(1 - 1.1 / Math.max(0.01, vr[2][0] - vr[1][0]), 0.05, 0.95), m = (p, q) => p.map((v, k) => lerp(v, q[k], t)); pts.splice(2, 0, m(pts[1], pts[2])); cols.splice(2, 0, vgl); os.splice(2, 0, m(os[1], os[2])); }
            if (side < 0) { pts.reverse(); cols.reverse(); os.reverse(); }
            const rv = gv.row(pts, cols, pts.map(p => [p[0] / 14, -p[2] / 14]));
            if (pv[si] >= 0) gv.link(pv[si], rv, 0, 5); pv[si] = rv;
            for (const e of os) rob.push(e);
          }
        }
        if (SR) SR.robovi(gv, c0, Math.min(c0 + RCR, N), API.nrGCol);
        const mv = addM(gv, null); if (mv) { mv.renderOrder = 1; dodajMesaj(mv.geometry, (n, x, z) => { const e = rob[n] || [1.5, 6]; return mesaj(x, z, e[1], e[0]); }); mv.material = gMatZa(mv.geometry); }
      }
      if (SR) {
        const sMat = aMat.clone(); sMat.color.setRGB(1.06, 0.99, 0.95); for (const g of SR.asfalt(RB, API.nrGCol)) { const m = addM(g, sMat); if (m) m.userData.stranska = 1; }
        nStb = SR.predmeti((x, z) => { const g = scen.get(x, z); return { quadO: (...a) => g.quadO(...a), triO: (...a) => g.triO(...a), quadUp() {}, triUp() {} }; }); out.stebricki = SR.stebricki;
      }
      /* ---- the town's pavement (look only: the sheet lies 3 to 4 cm over the road, T.bl / T.br, the barrier and the driving stay): a kerb along the asphalt and worn slabs from d 430 to
         1335 m, where the houses stand in rows, round the corners of the side roads and, past the barrier, up to the fronts of the houses; beside the squares and the greens only the kerb
         and a narrow strip. The street by the amphitheatre has it on the open photograph, the others by its example (an assumption; docs/proge/eljem.md, round 9) ---- */
      {
        const iA = iPA, iB = iPB, hr = [[], []], nz = valueNoise2(3111, 7), pg = new Map(), ROB = 0.2;
        const sirina = (f, side) => { const w = wF(f), b = barF(f, side), i = fA(f), p = Pt(i, side * (w + 1.6), 0); return Math.min(b - 0.24 - w, naPl(p[0], p[2]) ? 0.92 : 3.8); };   // (across, from the asphalt)
        for (const side of [-1, 1]) {
          const si = side > 0 ? 1 : 0, zk = zanke(side, (i) => T.wAt(i) + (i >= iA - 2 && i <= iB + 2 ? sirina(i, side) : 1));
          for (let i = iA; i <= iB; i++) {   // the house fronts beyond the barrier (metres from it)
            const b = side > 0 ? T.br[i] : T.bl[i], c = Pt(i, side * (b + 3), 0), bl = HI.filter(h => (h[0] - c[0]) ** 2 + (h[1] - c[2]) ** 2 < (h[2] + 6) ** 2); let d = 1.3;
            if (bl.length) for (let t = 0.6; t < 5.6; t += 0.25) { const p = Pt(i, side * (b + t), 0); if (bl.some(h => inPoly(h[3], p[0], p[2]))) { d = t; break; } }
            hr[si][i] = d;
          }
          const r2 = tek(si, 2, iA, iB).filter(r => r.length > 1).map(r => [r[0], r[r.length - 1]]);
          for (const run of tek(si, 1, iA, iB)) {
            if (run.length < 2) continue;
            const f0 = run[0], f1 = run[run.length - 1], v = r2.filter(r => r[1] > f0 && r[0] < f1); if (!v.length) continue;
            const g0 = Math.max(f0, v[0][0]), g1 = Math.min(f1, v[v.length - 1][1]), st = [...run, g0, g1].sort((a, b) => a - b).filter((f, k, a) => !k || f - a[k - 1] > 0.02);
            let p1 = -1, p2 = -1, gP = null;
            for (const f of st) {
              const i = fA(f), w = wF(f), b = barF(f, side), sr = sirina(f, side), ko = f < g0 ? (g0 - f) / (g0 - f0) : f > g1 ? (f - g1) / (f1 - g1) : 0, o0 = w + ko * Math.max(0, sr - 0.3), o1 = w + sr;   // (round a side road's corner the kerb turns away from the road)
              const key = Math.floor(f / RCR); let g = pg.get(key); if (!g) pg.set(key, g = new RB(true)); if (g !== gP) { p1 = p2 = -1; }
              const h = (o) => Math.max(0.036, vergeAt(i, side, o) + 0.05), u = f * ds / 8, m = Pt(i, side * (w + 1), 0), t = 0.9 + 0.2 * nz(m[0], m[2]), T1 = [t, t * 0.995, t * 0.985], sen = (q) => T1.map((c, k) => c * q * (1 - 0.015 * k)), zd = b - 0.3 - o1 < 0.3;
              const vrsta = (O, C, V) => { const pts = O.map(([o, y]) => { const q = PtF(f, side * o, y); return q; }); if (zk[i] && o1 > w + 1) { const q = zk[i], k = pts.length - 1; pts[k] = [q[0], pts[k][1], q[2]]; } const uv = V.map(x => [u, 1 - x / 4]); if (side < 0) { pts.reverse(); C.reverse(); uv.reverse(); } return g.row(pts, C, uv); };
              const oS = Math.max(o0 + 0.25, o1 - 1.1), L = [[o0 - 0.03, 0.022], [o0 + 0.02, 0.045], [o0 + ROB, 0.045], [oS, h(oS)], [o1, h(o1)]], Vv = L.map(q => Math.max(0, q[0] - o0 + 0.03));
              const r = vrsta(L, [T1, T1, T1, T1, zd ? sen(0.62) : T1], Vv); if (p1 >= 0 && gP === g) g.link(p1, r, 0, 4); p1 = r;
              if (zd) {   // beyond the barrier, as far as the houses
                const c = b + 0.28, e = b + hr[si][clamp(Math.round(f), iA, iB)], q = PtF(f, side * e, 0), q0 = PtF(f, side * (b + 0.7), 0), y = (o) => { const a = PtF(f, side * o, 0); return Math.max(vergeAt(i, side, o), nrGround(a[0], a[2]) + 0.06 - T.hy[i]) + 0.05; };
                if (e > c + 0.3 && !naSR(q[0], q[2]) && !naSR(q0[0], q0[2]) && !naPl(q[0], q[2])) {
                  const o = [c, lerp(c, e, 0.45), e], hi = e - b > 1.35 || e - b < 1.25, pts = o.map(a => PtF(f, side * a, y(a))), C = [sen(0.66), T1, hi ? sen(0.7) : T1], uv = o.map(a => [u + 0.37, 0.93 - Math.abs(((a - c) % 7) - 3.5 + 0) / 4 * 0.98 + 0]);
                  if (side < 0) { pts.reverse(); C.reverse(); uv.reverse(); }
                  const r3 = g.row(pts, C, uv); if (p2 >= 0 && gP === g) g.link(p2, r3, 0, 2); p2 = r3;
                } else p2 = -1;
              } else p2 = -1;
              PLOC[si][Math.round(f)] = zd ? b + Math.max(0.3, p2 >= 0 ? hr[si][clamp(Math.round(f), iA, iB)] : 0) : o1; gP = g;
            }
          }
        }
        const pM = new THREE.MeshLambertMaterial({ map: ownTex(ejPlocnik(nizka ? 256 : 512)), vertexColors: true }); pM.color.setRGB(0.68, 0.69, 0.76); let nP = 0;
        for (const g of pg.values()) { const m = addM(g, pM); if (m) { m.renderOrder = 1; nP++; } }
        out.plocnik = nP; out.cestaCelo = [[iA * ds, iB * ds, 0]];   // (the kerb keeps the asphalt's edge whole: no broken edge or drifted sand from js/world-cesta.js there)
      }
      G.col = G.cov = P.edge = null;   // (build only)
    }

    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
// the roadside from the camera behind the car: tufts of dry grass along the barrier's foot and thinning out behind it, a dry shrub here and there, loose
    // stones (all by the place's own hash; the shared layers of world-realizem-bt4.js stay unused here)
    const rob = (() => {
      const st = { travniki: 0, grmicki: 0, kamni: 0 }, GOST = API.LOD && API.LOD.tier === 0 ? 0.5 : 1;
      const prost = (x, z) => !excluded(x, z) && !naPl(x, z) && !naSR(x, z) && fortW(x, z) <= 0;
      const sop = (x, y, z, v, n, sir, c, sm) => {   // n blades out of one foot, one triangle each, leaning out
        const g = scen.get(x, z), dno = [c[0] * 0.5, c[1] * 0.5, c[2] * 0.46], G1 = [0, 1, 0];
        for (let k = 0; k < n; k++) { const a = (k + crH(x + k, z, sm)) / n * TAU, h = v * (0.6 + 0.65 * crH(x, z + k, sm + 1)), o = h * (0.45 + 0.7 * crH(x - k, z, sm + 2)), t = 0.85 + 0.5 * crH(x, z - k, sm + 3), ca = Math.cos(a), sa = Math.sin(a), r0 = v * 0.12;
          g.triN([x + ca * r0 + sa * sir, y - 0.05, z + sa * r0 - ca * sir], [x + ca * r0 - sa * sir, y - 0.05, z + sa * r0 + ca * sir], [x + ca * (r0 + o), y + h, z + sa * (r0 + o)], G1, G1, G1, dno, dno, [c[0] * t, c[1] * t, c[2] * t]); }
      };
      const kamen = (x, y, z, r, sm) => {   // a loose stone: five sides, a flat broken top
        const g = scen.get(x, z), A = [], B = [], h = r * (0.55 + 0.5 * crH(x, z, sm)), t = 0.86 + 0.22 * crH(z, x, sm), a0 = crH(x, z, sm + 1) * TAU, dx = (crH(x, z, sm + 2) - 0.5) * r * 0.4;
        for (let k = 0; k < 5; k++) { const a = a0 + k / 5 * TAU, q = r * (0.8 + 0.45 * crH(x + k, z, sm + 3)); A.push([x + Math.cos(a) * q, y - 0.08, z + Math.sin(a) * q]); B.push([x + dx + Math.cos(a) * q * 0.62, y + h * (0.8 + 0.35 * crH(x, z + k, sm + 4)), z + Math.sin(a) * q * 0.62]); }
        const c = [0.62 * t, 0.56 * t, 0.52 * t], sp = [0.42 * t, 0.37 * t, 0.33 * t], cc = [x, y, z];
        for (let k = 0; k < 5; k++) { const l = (k + 1) % 5; g.quadO(A[k], A[l], B[l], B[k], c, cc, null, [sp, sp, c, c]); if (k > 0 && k < 4) g.triO(B[0], B[k], B[k + 1], [0.7 * t, 0.64 * t, 0.6 * t], cc); }
      };
      const slama = [0.56, 0.49, 0.35], siva = [0.36, 0.37, 0.26], rjava = [0.4, 0.32, 0.24], bar = (k) => k < 0.36 ? slama : k < 0.82 ? siva : rjava;
      for (let i = 2; i < N - 2; i++) for (const side of [-1, 1]) {
        const w = T.wAt(i), br = side > 0 ? T.br[i] : T.bl[i], me = mesto(T.px[i], T.pz[i]), go = GOST * (1 - 0.55 * me);
        const nog = (o) => { const p = Pt(i, side * o, 0); if (o < PLOC[side > 0 ? 1 : 0][i] + 0.1 || !prost(p[0], p[2])) return null; p[1] = o > br + 1 ? nrGround(p[0], p[2]) : T.hy[i] + vergeAt(i, side, o); return p; };
        // (zad: beyond the barrier fewer, broader blades, the same tuft from the road)
        const poskus = (n, p0, o) => { if (crH(i * 3 + n, side * 7, 81) > p0 * go) return; const p = nog(o); if (!p) return; const h = crH(i, side * 5 + n, 82); st.travniki++; const zad = n % 2 || n > 2; sop(p[0], p[1], p[2], 0.3 + 0.42 * h * h, zad ? (h > 0.5 ? 6 : 5) : h > 0.5 ? 9 : 7, (0.045 + 0.03 * h) * (zad ? 1.45 : 1), bar(crH(side * 3 + n, i, 83)), 84); };
        poskus(0, 0.75, br - 0.22 - 0.35 * crH(i, side, 85)); poskus(1, 0.7, br + 0.75 + 0.7 * crH(i, side, 86));
        { const o = lerp(w + 1.3, br - 0.7, crH(i, side, 87)), p = Pt(i, side * o, 0); if (P.n4(p[0], p[2]) > 0.56) poskus(2, 0.8, o); }
        for (let n = 3; n < 6; n++) { const h = crH(i, side * 11 + n, 88); poskus(n, 0.5, br + 1.4 + h * h * 15); }
        if (crH(i, side * 13, 89) < 0.07 * go) { const p = nog(br + 1.6 + 11 * crH(i, side, 90)); if (p) { st.grmicki++; sop(p[0], p[1], p[2], 0.6 + 0.45 * crH(i, side, 91), 17, 0.075, bar(0.3 + 0.7 * crH(i, side, 92)), 93); } }
        if (crH(i, side * 17, 94) < 0.3 * GOST) { const h = crH(i, side, 95), p = nog(h < 0.3 ? lerp(w + 1.4, br - 0.4, crH(i, side, 96)) : br + 0.9 + 10 * crH(i, side, 96) ** 2); if (p) { st.kamni++; kamen(p[0], p[1], p[2], 0.1 + 0.22 * crH(i, side, 97) ** 2, 98); } }
        // (weeds and low scrub in clumps and, in the town, little heaps of rubble on the empty plots, as on the open photograph from the air: docs/proge/eljem.md, round 9)
        if (crH(i, side * 19, 102) < 0.15 * GOST) { const o = br + 2.4 + 17 * crH(i, side, 103) ** 1.4, c = nog(o), r = 0.5 + 1.3 * crH(i, side, 104), k0 = crH(i, side, 105) * 0.75; if (c) { st.gruce = (st.gruce || 0) + 1;
          for (let n = 0, m = 4 + Math.floor(6 * crH(i, side, 106)); n < m; n++) { const a = n * 2.4 + 6 * crH(i, side, 107), q = r * Math.sqrt((n + 0.4) / m), x = c[0] + Math.cos(a) * q * 1.3, z = c[2] + Math.sin(a) * q, h = crH(x, z, 108); if (prost(x, z)) sop(x, nrGround(x, z), z, 0.24 + 0.36 * h * h, 7, 0.05 + 0.03 * h, bar(k0 + 0.25 * crH(z, x, 109)), 110); } } }
        if (me > 0.35 && crH(i, side * 23, 114) < 0.045 * GOST) { const c = nog(br + 3 + 14 * crH(i, side, 115)), m = 7 + Math.floor(6 * crH(i, side, 116)); if (c) { st.kupi = (st.kupi || 0) + 1;
          for (let n = 0; n < m; n++) { const a = n * 2.4 + 6 * crH(i, side, 117), u = Math.sqrt((n + 0.2) / m), x = c[0] + Math.cos(a) * u * 0.95, z = c[2] + Math.sin(a) * u * 0.8; if (prost(x, z)) kamen(x, nrGround(x, z) + 0.22 * (1 - u), z, 0.12 + 0.17 * crH(x, z, 118), 119); } } }
      }
      return st;
    })();
    scen.addTo(sceneryGroup, hMat, true, true);
    hMat.userData.noVz = true;   // (tufts, walls and houses are not ground: the wheels do not climb them, js/vzmetenje.js; on the material, not on the meshes: those stay joined, js/telefon-spoj.js)
    root.traverse(o => { const g = o.isMesh && !o.isInstancedMesh && o.geometry; if (g && !g.index && !g.groups.length && g.attributes.position.count > 300) ejZvari(g); });
    crowdFinish(CR, root, out);
    out.stats = { tiles: nTiles, trees: nTrees, buildings: nBld, stone: nStone, fans: nFans, rocks: 0, rob, ploskve: nPlo, terase: nTer };   // (read by the tests)
    if (SR) Object.assign(out.stats, { stranske: SR.n, stebricki: nStb });
    return out;
  }

  World.ext.eljem = (scene, tex, opts) => buildElJem(scene, tex, opts);
})();
