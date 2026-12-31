/* =========================================================================
   WORLD — Seoul (theme 'seoul'): a city race over Namsan, the wooded hill in the middle of Seoul (docs/proge/seoul.md). Its own builder
   (World.ext.seoul) in a file of its own, on World's shared corridor helpers (World.api: nrPrep's terrain from the track's dem and land
   cover; London's city builders, made for an open road: nothing wraps) and the scenery data of js/data/seoul.js (OpenStreetMap, Copernicus
   DEM, ESA WorldCover, Meta / WRI canopy).
   The 60 m rule: the detail only within ~60 m of the road, as the chase camera sees it: the park's woods of red pine and oak, the
   old city wall of granite with its parapet, the street race's concrete blocks and catch fences, the lamps, the
   zebra crossings and the traffic lights in the town; the houses at the foot of the hill in their OSM footprints. Only generic shapes, with
   no names, words or signs: the tower on the summit (a concrete shaft, a cabin, a red and white mast), the octagonal pavilion, the
   viewpoints' decks, the bus park with its buses, the bus stops, the poem stone (no inscription) and a figure on a plinth (no name).
   Farther out the city's blocks (the surface model) and the river.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const { AB, aPuff, aTier } = API;   // (Drevesa A: the soft trees' kit, docs/drevesa-a.md)
  const {
    Chunks, GB, IChunks, NRC, NRT, RB, TAU, atSf, box, clamp, cone, crH, crowdCtx, crowdFinish, crowdRun, cyl, gable, hjCutMat, ico,
    inPoly, lerp, nrDist, nrFarCut, nrFar, nrGround, nrLC, nrLCf, nrNear, nrPrep, nrShade, nrTileGeo, nrTileOn, rng, rock, sstep, valueNoise2, vary
  } = API;
  let T;   // (World's, for the build under way)
  API.sync.push(() => { ({ T } = API); });
  const RIVER = 2.5;   // the Han in the game (m above the sea, as the track's heights): far out, beyond the haze

  // ---- the trees (unit height 1, instanced, the soft look A): 0 a red pine (a tall bare reddish trunk, its crown of dark clumps high up),
  //      1 an oak (a broad round crown), 3 and 4 the pine and the oak far from the road
  //      (cheaper, no shadows) ----
  // a leaning trunk (n faces, n + 1 vertices): a slim cone from its foot (x0, y0, z0; radius r) to its tip (x1, y1, z1), dark at the foot
  function seTrunk(b, x0, y0, z0, x1, y1, z1, r, n, col, foot) {
    const inn = [lerp(x0, x1, 0.3), lerp(y0, y1, 0.3), lerp(z0, z1, 0.3)], lo = foot || col.map(v => v * 0.72), tip = b.v(x1, y1, z1, 0, 1, 0, col), id = [];
    for (let k = 0; k < n; k++) { const a = k / n * TAU + 0.3, c = Math.cos(a), s = Math.sin(a); id.push(b.v(x0 + c * r, y0, z0 + s * r, c, 0, s, lo)); }
    for (let k = 0; k < n; k++) b.t(id[k], id[(k + 1) % n], tip, inn);
  }
  function seTreeGeo(kind) {
    const b = new AB(), R = rng(7110 + kind), sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
    const pn = [0.135, 0.215, 0.125], oak = [0.185, 0.27, 0.142], BARK = [0.52, 0.34, 0.235], BARKF = [0.24, 0.19, 0.16];
    if (kind === 0) {   // (the pine: three flat layers, the top one a low cone; the trunks lean and the oaks' fork, dark and stout, as the open photographs of the hill's ring road show them)
      // (the red pine by an open photograph: the bark grey and dark at the foot, orange-red higher up, the crown in flat layers with the trunk seen between them)
      seTrunk(b, 0.05, -0.02, -0.02, -0.05, 0.95, 0.02, 0.036, 3, BARK, BARKF);
      aPuff(b, 0.08, 0.6, -0.04, 0.24, 0.24, sh(pn, 1.06), R, 0.4, 0.6, 1.5, -0.4); aPuff(b, -0.08, 0.76, 0.05, 0.22, 0.26, pn, R, 0.4, 0.6, 1.5, -0.4); aTier(b, -0.03, 0.86, 0, 0.17, 0.13, 6, sh(pn, 0.95), sh(pn, 1.6), 0.4);
    } else if (kind === 1) {   // (36 faces)
      seTrunk(b, 0.05, -0.02, 0, -0.05, 0.6, -0.02, 0.046, 3, [0.27, 0.23, 0.19]); seTrunk(b, 0.03, 0.12, 0, 0.15, 0.58, 0.08, 0.032, 3, [0.27, 0.23, 0.19]);
      aPuff(b, -0.03, 0.62, -0.02, 0.32, 0.85, oak, R, 0.24, 0.6, 1.46); aPuff(b, 0.12, 0.55, 0.08, 0.22, 0.85, sh(oak, 1.06), R, 0.22, 0.6, 1.46, -0.4);
    } else if (kind === 3) {   // (two layers: the crown's underside, hidden among the other crowns, left out)
      seTrunk(b, 0, -0.02, 0, 0, 0.9, 0, 0.036, 3, BARK, BARKF); aPuff(b, 0.04, 0.68, 0, 0.25, 0.26, pn, R, 0.35, 0.6, 1.5, -0.4); aTier(b, -0.04, 0.83, 0, 0.19, 0.14, 5, sh(pn, 0.95), sh(pn, 1.6), 0.4);
    } else if (kind === 5) {   // (9 faces: an uneven dome of leaves, no underside: the crowns beyond 45 m and the shrubs, which stood as smooth cushions)
      const V = [], ring = (n, y, r, a0, jr, jy, lo, ny) => { for (let k = 0; k < n; k++) { const a = a0 + (k + (R() - 0.5) * 0.45) / n * TAU, q = r * (1 + (R() - 0.5) * jr), c = Math.cos(a), t = Math.sin(a), l = Math.hypot(1, ny); V.push(b.v(c * q, y + (R() - 0.5) * jy, t * q, c / l, ny / l, t / l, [oak[0] * lo, oak[1] * lo, oak[2] * lo * 0.94])); } };
      ring(5, 0.34, 0.41, 0.2, 0.2, 0.08, 0.84, 0.8); ring(3, 0.83, 0.2, 0.75, 0.3, 0.1, 1.36, 2.2); const inn = [0, 0.5, 0];
      for (const [i, j, k] of [[0, 1, 5], [1, 6, 5], [1, 2, 6], [2, 3, 6], [3, 7, 6], [3, 4, 7], [4, 0, 7], [0, 5, 7], [5, 6, 7]]) b.t(V[i], V[j], V[k], inn);
    } else {   // (17 faces: with a trunk, since these oaks also stand near the road, where a crown without one hung ~2.6 m above the ground)
      seTrunk(b, 0.03, -0.02, 0, -0.03, 0.6, 0, 0.044, 3, [0.27, 0.23, 0.19]);
      aPuff(b, 0, 0.58, 0, 0.36, 0.9, oak, R, 0.25, 0.6, 1.46, -0.4);
    }
    // aRob: how near a flat layer's rim a vertex lies (the pines' layers look up all over, so their rim is not told by the normal: tMat)
    const g = b.geometry(), p = g.attributes.position, c = g.attributes.color, rob = new Float32Array(p.count);
    if (kind === 4) g.userData.treeH = 0.5792;   // (the crown's height alone: with the trunk's counted in, IChunks would thin more of these oaks out than before)
    const PL = kind === 0 ? [[0.08, 0.6, -0.04, 0.24], [-0.08, 0.76, 0.05, 0.22], [-0.03, 0.88, 0, 0.17]] : kind === 3 ? [[0.04, 0.68, 0, 0.25], [-0.04, 0.85, 0, 0.19]] : [];
    if (PL.length) for (let k = 0; k < p.count; k++) { if (c.getY(k) <= c.getX(k)) continue; const y = p.getY(k), l = PL.reduce((a, q) => Math.abs(q[1] - y) < Math.abs(a[1] - y) ? q : a); rob[k] = Math.min(1, Math.hypot(p.getX(k) - l[0], p.getZ(k) - l[2]) / l[3]); }
    if (kind === 5) for (let k = 0; k < p.count; k++) rob[k] = p.getY(k) < 0.6 ? 1 : 0.25;   // (its skirt frays out in leaves)
    // and what the vertex is, since the seasons repaint the colours: -1 the bark, 2 more on a pine's needles (evergreen), as it is on the other leaves
    for (let k = 0; k < p.count; k++) if (c.getY(k) <= c.getX(k)) rob[k] = -1; else if (kind === 0 || kind === 3) rob[k] += 2;
    g.setAttribute('aRob', new THREE.BufferAttribute(rob, 1));
    return g;
  }
  function seGroundTex() {   // the ground under the vertex colours (512 px = 14 m, tileable): a soft mottle, grit, and what lies on a wood's floor: tufts, needles, fallen leaves, pebbles; hardly a hue of its own (its mean: mehkeKrpe's TEXM)
    const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(7101), img = x.createImageData(S, S), d = img.data;
    const n1 = valueNoise2(7102, 80), n2 = valueNoise2(7103, 18), n3 = valueNoise2(7104, 34), wr = (f, i, j) => { const u = i / S, v = j / S; return f(i, j) * (1 - u) * (1 - v) + f(i - S, j) * u * (1 - v) + f(i, j - S) * (1 - u) * v + f(i - S, j - S) * u * v; };
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = (j * S + i) * 4, k = 0.83 + wr(n1, i, j) * 0.12 + wr(n2, i, j) * 0.13 + (r() - 0.5) * 0.13;
      d[o] = Math.min(255, 214 * k); d[o + 1] = Math.min(255, 212 * k); d[o + 2] = Math.min(255, 206 * k); d[o + 3] = 255; }
    x.putImageData(img, 0, 0);
    const put = (n, m, f) => { for (let k = 0; k < n; k++) { const px = r() * S, py = r() * S, a = r() * TAU, t = r(), q = r(); if (wr(n3, px, py) < m) continue;   // (each mark again over the opposite edges, so that the tile has no seam)
      for (const ox of px < 16 ? [0, S] : px > S - 16 ? [0, -S] : [0]) for (const oy of py < 16 ? [0, S] : py > S - 16 ? [0, -S] : [0]) { x.save(); x.translate(px + ox, py + oy); x.rotate(a); f(t, q); x.restore(); } } };
    const g3 = (v, w) => 'rgb(' + [v + w, v, v - w * 1.6].map(n => clamp(Math.round(n), 0, 255)).join(',') + ')';
    put(1500, 0.45, (t, q) => { x.strokeStyle = g3(t < 0.6 ? 128 + q * 30 : 226 + q * 20, 2); x.lineWidth = 0.9; for (const b of [-0.5, 0, 0.45]) { x.beginPath(); x.moveTo(0, 0); x.lineTo(Math.sin(b) * 6, -Math.cos(b) * (4 + q * 4)); x.stroke(); } });   // a tuft: three blades
    put(2600, 0.3, (t, q) => { x.strokeStyle = g3(t < 0.55 ? 138 + q * 30 : 222 + q * 26, 8); x.lineWidth = 0.8; x.beginPath(); x.moveTo(-3 - q * 2, 0); x.lineTo(3 + q * 2, 0.6); x.stroke(); });   // a needle or a twig
    put(1700, 0.35, (t, q) => { x.fillStyle = g3(t < 0.5 ? 120 + q * 40 : 218 + q * 30, t < 0.5 ? 8 : 12); x.beginPath(); x.ellipse(0, 0, 2.4 + q * 1.6, 1.3 + t * 0.7, 0, 0, TAU); x.fill(); });   // a leaf, ~15 cm with its neighbour
    put(420, 0, (t, q) => { const e = 1 + q * 1.5; x.fillStyle = g3(112, 0); x.beginPath(); x.ellipse(0.7, 0.8, e, e * 0.8, 0, 0, TAU); x.fill(); x.fillStyle = g3(212 + t * 38, 0); x.beginPath(); x.ellipse(0, 0, e, e * 0.8, 0, 0, TAU); x.fill(); });   // a pebble and its shade
    // the undergrowth from above: tussocks of ferns and grass 0.4-0.8 m across, dark at the foot, some green, some straw
    put(330, 0.34, (t, q) => { const e = 7 + q * 6, w = t < 0.62 ? -12 : 12; x.fillStyle = 'rgba(96,94,80,0.4)'; x.beginPath(); x.ellipse(0, 1, e * 0.75, e * 0.6, 0, 0, TAU); x.fill();
      for (let k = 0; k < 15; k++) { const a = k / 15 * TAU + q * 9, l = e * (0.65 + 0.35 * Math.abs(Math.sin(k * 7.3 + t * 40))); x.strokeStyle = 'rgb(' + [(k % 3 ? 176 : 236) + w, (k % 3 ? 190 : 242), (k % 3 ? 150 : 196)].map(v => clamp(v, 0, 255)).join(',') + ')'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(Math.cos(a) * e * 0.2, Math.sin(a) * e * 0.2); x.lineTo(Math.cos(a) * l, Math.sin(a) * l); x.stroke(); } });
    x.fillStyle = 'rgb(226,224,217)'; x.fillRect(253, 253, 6, 6);   // (one plain light spot, on the ground a pebble: the low growth's leaves take their colour through it, mehkeKrpe's uvT)
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 8; return t;
  }
  const ZID_M = 8;   // (m along the old wall in its blocks' texture; half as many up it)
  function seZidTex() {   // the old city wall's granite, a multiplier over its colours (1024 x 512 px = 8 x 4 m, tileable): nine courses of squared blocks, each its own grey to warm beige, some old and dark, some new and pale side by side, narrow joints
    const W = 1024, H = 512, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), r = rng(7131), NQ = 9, rgb = (a, k) => 'rgb(' + a.map(v => clamp(Math.round(v * k), 0, 255)).join(',') + ')';
    x.fillStyle = 'rgb(138,132,120)'; x.fillRect(0, 0, W, H); let y = 0;
    for (let q = 0; q < NQ; q++) {
      const y1 = q === NQ - 1 ? H : Math.round((q + 1) * H / NQ + (r() - 0.5) * 12), x0 = r() * 90; let px = x0;
      while (px < x0 + W - 4) {
        let w = 52 + r() * 72; if (x0 + W - px - w < 46) w = x0 + W - px; const u = r(), base = u < 0.17 ? [156, 152, 142] : u > 0.84 ? [246, 243, 234] : [[208, 204, 193], [220, 212, 194], [196, 195, 190], [212, 202, 184]][Math.floor(r() * 4)], k = 0.95 + r() * 0.08;
        for (const o of [0, -W]) { const X = px + o, h = y1 - y; if (X > W || X + w < 0) continue;
          x.fillStyle = rgb(base, k); x.beginPath(); const e = 3 + 2 * u; x.moveTo(X + 1.5 + e, y + 1.5); x.lineTo(X + w - 1.5 - e, y + 1.5); x.lineTo(X + w - 1.5, y + 1.5 + e); x.lineTo(X + w - 1.5, y1 - 1.5 - e); x.lineTo(X + w - 1.5 - e, y1 - 1.5); x.lineTo(X + 1.5 + e, y1 - 1.5); x.lineTo(X + 1.5, y1 - 1.5 - e); x.lineTo(X + 1.5, y + 1.5 + e); x.fill();
          x.fillStyle = 'rgba(255,252,240,0.3)'; x.fillRect(X + 5, y + 2, w - 10, 2.5); x.fillStyle = 'rgba(70,62,50,0.28)'; x.fillRect(X + 5, y1 - 5, w - 10, 3); }
        px += w; }
      y = y1; }
    for (let k = 0; k < 9000; k++) { x.fillStyle = r() < 0.6 ? 'rgba(74,68,58,0.2)' : 'rgba(255,253,246,0.24)'; x.fillRect(r() * W, r() * H, 1 + r() * 2.4, 1 + r() * 1.8); }   // the granite's grain
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }
  const LIST_M = 5;   // (m on the crown in the leaves' texture)
  function seListTex() {   // the crowns' leaves, a grey multiplier (256 px = 5 m, tileable, mean ~0.5): clumps of light leaves over dark gaps
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(7121);
    x.fillStyle = 'rgb(84,84,84)'; x.fillRect(0, 0, S, S);
    const at = (px, py, m, f) => { for (const ox of px < m ? [0, S] : px > S - m ? [0, -S] : [0]) for (const oy of py < m ? [0, S] : py > S - m ? [0, -S] : [0]) f(px + ox, py + oy); };
    for (let k = 0; k < 150; k++) { const px = r() * S, py = r() * S, e = 11 + r() * 15, v = Math.round(92 + r() * 40);   // a clump, 0.4-1 m, its light leaves toward the top left
      for (let n = 0; n < 34; n++) { const a = r() * TAU, d = Math.sqrt(r()) * e, qx = Math.cos(a) * d, qy = Math.sin(a) * d, u = Math.round(v + (qy / e) * 34 + r() * 34), w = 1.5 + r() * 2.2, t = r() * TAU; x.fillStyle = 'rgb(' + u + ',' + u + ',' + u + ')';
        at(px + qx, py + qy, 32, (X, Y) => { x.beginPath(); x.ellipse(X, Y, w, w * 0.6, t, 0, TAU); x.fill(); }); } }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.flipY = false; return t;
  }
  const BLOK_M = 8;   // (m along the barrier in the blocks' texture: four blocks, each with marks of its own)
  function seBlokTex() {   // the race blocks' concrete, a multiplier over their colours: u along the road, v 0..0.7 up the face, 0.7..1 across the top
    const W = 1024, H = 128, c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d'), r = rng(7110), img = x.createImageData(W, H), d = img.data, n1 = valueNoise2(7111, 60), n2 = valueNoise2(7112, 14);
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const o = (j * W + i) * 4, u = i / W, m = (f) => f(i, j) * (1 - u) + f(i - W, j) * u, k = 0.86 + m(n1) * 0.12 + m(n2) * 0.07 + (r() - 0.5) * 0.05; d[o] = Math.min(255, 247 * k); d[o + 1] = Math.min(255, 245 * k); d[o + 2] = Math.min(255, 240 * k); d[o + 3] = 255; }
    x.putImageData(img, 0, 0);
    const yF = H * 0.3, at = (px, w, f) => { for (const o of px < w ? [0, W] : px > W - w ? [0, -W] : [0]) f(px + o); };   // (yF: the top edge of the face in the picture)
    for (let k = 0; k < 90; k++) { const w = 2 + r() * 7, l = (0.25 + r() * 0.75) * (H - yF), a = 0.1 + r() * 0.2, w0 = r(), rj = w0 < 0.3; at(r() * W, 10, (px) => { const g = x.createLinearGradient(0, yF, 0, yF + l), q = rj ? '118,84,52,' : '62,60,54,'; g.addColorStop(0, 'rgba(' + q + a + ')'); g.addColorStop(1, 'rgba(' + q + '0)'); x.fillStyle = g; x.fillRect(px, yF, w, l); }); }   // the rain's runs down the face, some rusty
    const sp = x.createLinearGradient(0, H - 38, 0, H); sp.addColorStop(0, 'rgba(74,66,54,0)'); sp.addColorStop(1, 'rgba(74,66,54,0.5)'); x.fillStyle = sp; x.fillRect(0, H - 38, W, 38);   // the road's spray at the foot
    for (let k = 0; k < 15; k++) { const l = 30 + r() * 90, y = yF + 20 + r() * 40, h = 1.5 + r() * 4, s = (r() - 0.5) * 6, a = 0.22 + r() * 0.3; at(r() * W, 130, (px) => { x.fillStyle = 'rgba(28,28,30,' + a + ')'; x.beginPath(); x.moveTo(px, y); x.quadraticCurveTo(px + l * 0.4, y - h + s * 0.4, px + l, y + s); x.quadraticCurveTo(px + l * 0.4, y + h + s * 0.4, px, y); x.fill(); }); }   // scuffs of rubber
    for (let k = 0; k < 700; k++) { const v = r(); x.fillStyle = v < 0.7 ? 'rgba(60,58,54,0.4)' : 'rgba(255,255,252,0.35)'; x.fillRect(r() * W, r() * H, 1 + r() * 1.6, 1 + r() * 1.2); }   // pores
    for (let k = 0; k < 4; k++) for (const e of [0, 1]) if (r() < 0.75) { const px = (k + e) * W / 4, q = 5 + r() * 9; x.fillStyle = 'rgba(120,116,108,0.75)'; for (const o of [px, px - W]) { x.beginPath(); x.moveTo(o - q, yF - 4); x.lineTo(o + q, yF - 4); x.lineTo(o + q * 0.3, yF + q); x.lineTo(o - q * 0.4, yF + q * 0.7); x.fill(); } }   // corners knocked off at the joints
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.ClampToEdgeWrapping; t.anisotropy = 8; return t;
  }
  const flat2 = (fl) => { const p = []; for (let k = 0; k + 1 < fl.length; k += 2) p.push([fl[k], fl[k + 1]]); return p; };
  function obb(pts) {   // the oriented box of a footprint along its longest wall
    let bl = 0, ba = 0, cx = 0, cz = 0; for (const p of pts) { cx += p[0]; cz += p[1]; } cx /= pts.length; cz /= pts.length;
    for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > bl) { bl = l; ba = Math.atan2(b[1] - a[1], b[0] - a[0]); } }
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; const c = Math.cos(ba), s = Math.sin(ba);
    for (const p of pts) { const u = (p[0] - cx) * c + (p[1] - cz) * s, v = -(p[0] - cx) * s + (p[1] - cz) * c; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
    return { x: cx + c * (u0 + u1) / 2 - s * (v0 + v1) / 2, z: cz + s * (u0 + u1) / 2 + c * (v0 + v1) / 2, L: u1 - u0, W: v1 - v0, ang: ba, c, s };
  }
  const ZNAKI = [[1600, 20], [2090, 20], [2715, 50]];   // (m from the start, km/h: OSM's maxspeed; the places are an estimate)
  // OSM's guideposts and boards by the road (information=guidepost, board; nodes 12012054216, 14143349764, 14138452845, 14138452846, 14138452847,
  // 12012058013, 14138496081, 14325223295, 14279259878): x, z, 1 = a board
  const KAZIPOTI = [[-2.1, -161.2], [-9.5, -36.8], [-508.4, 58.7], [-499.4, 59.8], [-499.4, 62.7, 1], [-542.9, -71.2], [-538.4, -61.8], [-536.8, -68.8], [-1447.8, -349]];
  function flatRoof(g, pts, y, col) {   // a flat roof over any footprint (triangulated)
    let tris; try { tris = THREE.ShapeUtils.triangulateShape(pts.map(([x, z]) => new THREE.Vector2(x, z)), []); } catch (e) { return; }
    for (const [a, b, c] of tris) g.triUp([pts[a][0], y, pts[a][1]], [pts[b][0], y, pts[b][1]], [pts[c][0], y, pts[c][1]], [col, col, col]);
  }
  /* a flat roof seen from the road above it: a pale parapet around it and, 0.35 m lower, its surface with a colour of its own at each corner
     (weathered, not one flat sheet); a footprint too narrow for a parapet has the plain roof */
  function atticRoof(g, pts, y, col) {
    const n = pts.length; let ar = 0; for (let k = 0; k < n; k++) { const a = pts[k], b = pts[(k + 1) % n]; ar += a[0] * b[1] - b[0] * a[1]; }
    const sg = ar > 0 ? 1 : -1, E = pts.map((a, k) => { const b = pts[(k + 1) % n], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [-(b[1] - a[1]) / l * sg, (b[0] - a[0]) / l * sg]; });   // (each edge's normal, inwards)
    const Q = pts.map((p, k) => { const u = E[(k + n - 1) % n], v = E[k], d = Math.max(0.35, 1 + u[0] * v[0] + u[1] * v[1]); return [p[0] + (u[0] + v[0]) / d * 0.4, p[1] + (u[1] + v[1]) / d * 0.4]; });
    for (let k = 0; k < n; k++) { const a = pts[k], b = pts[(k + 1) % n], c = Q[k], d = Q[(k + 1) % n]; if ((b[0] - a[0]) * (d[0] - c[0]) + (b[1] - a[1]) * (d[1] - c[1]) <= 0) { flatRoof(g, pts, y, col); return; } }
    let tris; try { tris = THREE.ShapeUtils.triangulateShape(Q.map(([x, z]) => new THREE.Vector2(x, z)), []); } catch (e) { return; }
    const lo = y - 0.35, cc = Q.map(([x, z]) => { const k = 0.82 + crH(x, z, 71) * 0.3; return col.map(v => v * k); }), rim = [0.6, 0.6, 0.585], ins = [0.46, 0.45, 0.43], m = Q.reduce((s, q) => [s[0] + q[0] / n, s[1] + q[1] / n], [0, 0]);
    for (const [a, b, c] of tris) g.triUp([Q[a][0], lo, Q[a][1]], [Q[b][0], lo, Q[b][1]], [Q[c][0], lo, Q[c][1]], [cc[a], cc[b], cc[c]]);
    for (let k = 0; k < n; k++) {
      const j = (k + 1) % n, a = pts[k], b = pts[j], c = Q[k], d = Q[j]; g.quadUp([a[0], y, a[1]], [b[0], y, b[1]], [d[0], y, d[1]], [c[0], y, c[1]], [rim, rim, rim, rim]);
      g.quadO([c[0], lo, c[1]], [d[0], lo, d[1]], [d[0], y, d[1]], [c[0], y, c[1]], ins, [(c[0] + d[0]) / 2 - E[k][0], y, (c[1] + d[1]) / 2 - E[k][1]]);
    }
  }
  /* what stands on a big flat roof (assumed, no source for the single house): the joints of its waterproofing, the head of the stairs, a few
     pale units of the air conditioning; y the parapet's top, the surface lies 0.35 m under it */
  function strehaOprema(g, pts, o, y) {
    const c = Math.cos(o.ang), s = Math.sin(o.ang), lo = y - 0.35, P = (u, w, h) => [o.x + c * u - s * w, lo + h, o.z + s * u + c * w], noter = (u, w, r) => [[-r, -r], [r, -r], [r, r], [-r, r]].every(([a, b]) => { const p = P(u + a, w + b, 0); return inPoly(pts, p[0], p[2]); });
    const J = [0.34, 0.335, 0.325], quad = (u0, w0, u1, w1) => { const a = P(u0, w0, 0.03), b = P(u1, w0, 0.03), d = P(u1, w1, 0.03), e = P(u0, w1, 0.03); g.quadUp(a, b, d, e, [J, J, J, J]); };
    const step = Math.max(6, o.L / 12), seg = 4;
    for (let u = -o.L / 2 + step; u < o.L / 2 - 1; u += step) for (let w = -o.W / 2 + 0.6; w < o.W / 2 - 0.6; w += seg) if (noter(u, Math.min(w + seg / 2, o.W / 2 - 1), 0.7) && noter(u, w + 0.3, 0.3)) quad(u - 0.09, w, u + 0.09, Math.min(w + seg, o.W / 2 - 0.5));
    let n = 0; for (let k = 0; k < 14 && n < Math.min(5, 1 + o.L * o.W / 350); k++) { const u = (crH(o.x, k, 81) - 0.5) * (o.L - 7), w = (crH(o.z, k, 82) - 0.5) * (o.W - 7), big = n === 0; if (!noter(u, w, big ? 2.6 : 1.6)) continue;
      const p = P(u, w, 0); if (big) box(g, p[0], p[1], p[2], 4.2, 2.5, 3.2, o.ang, [0.66, 0.65, 0.61], [0.52, 0.51, 0.49], true); else box(g, p[0], p[1], p[2], 1.9, 1.15, 1.2, o.ang, [0.74, 0.75, 0.74], [0.6, 0.62, 0.62], true); n++; }
  }
  function lineDist(pts, x, z) {   // the distance from (x, z) to an open polyline
    let d = 1e9; for (let k = 0; k + 1 < pts.length; k++) { const [ax, az] = pts[k], [bx, bz] = pts[k + 1], vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1), 0, 1); d = Math.min(d, Math.hypot(x - ax - vx * t, z - az - vz * t)); }
    return d;
  }

  /* The roadside's patches (js/world-realizem-bt.js, world-chase-bt37, bt60, bt82) without an outline: their earth and litter fans become the
     ground's own picture and colour, tinted towards the patch's colour and thinning out to nothing at the rim; the other flat pieces off the
     asphalt go most of the way to the ground's colour there. With fixed bright colours and a hard rim they stood on the verges as orange, pale
     green and white polygons. The same places and random draws; the pieces on the asphalt, the tufts and the plants stay as they are ---- */
  function mehkeKrpe(root, gMat, scen, wAt, rdec, noTree, tlak) {   // (rdec(i): is the asphalt red there; tlak(x, z): on the town street's pavement, where no earth, leaves or growth lies)
    const B = API.chaseBt, map = new Map(), wrap = new Map(), CELL = 512, TEXM = [0.79, 0.78, 0.76];   // (TEXM: seGroundTex's mean, what the ground's vertex colours are multiplied by)
    const gc = (x, z) => API.nrGCol(x, z), up = (g, a, b, c, ia, ib, ic) => { if ((b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0) g.I.push(ia, ib, ic); else g.I.push(ia, ic, ib); };
    const krpa = (ctr, Q, col) => {
      if (tlak(ctr[0], ctr[2])) return;
      const key = Math.floor(ctr[0] / CELL) + ',' + Math.floor(ctr[2] / CELL); let g = map.get(key); if (!g) map.set(key, g = new RB(true, true));
      const base = gc(ctr[0], ctr[2]), c = [0, 1, 2].map(k => base[k] * lerp(1, clamp(col[k] / (base[k] * TEXM[k] + 0.02), 0.6, 1.35), 0.55)), n = Q.length, open = Q.closed === false;
      const pts = [ctr, ...Q.map(p => [ctr[0] + (p[0] - ctr[0]) * 1.2, p[1] + 0.005, ctr[2] + (p[2] - ctr[2]) * 1.2])], r0 = g.row(pts, pts.map((_, k) => [...c, k ? 0 : 0.8]), pts.map(p => [p[0] / 14, -p[2] / 14]));
      for (let q = 0; q < (open ? n - 1 : n); q++) { const u = 1 + q, v = 1 + (q + 1) % n; up(g, ctr, pts[u], pts[v], r0, r0 + u, r0 + v); }
    };
    // a flat piece on the verge (a slab, a leaf, a crumb): in the patches' own mesh with the ground's texture, so the rain darkens it with the ground.
    // In the scenery's mesh it stayed as bright as in the dry, a pale square on the wet verge. Its triangles come after the soft patches' (g.nad)
    const plosca = (a, b, c, ca, cb, cc) => {
      if (tlak(a[0], a[2])) return;
      const key = Math.floor(a[0] / CELL) + ',' + Math.floor(a[2] / CELL); let g = map.get(key); if (!g) map.set(key, g = new RB(true, true));
      const u = [0, 1, 2].map(j => b[j] - a[j]), v = [0, 1, 2].map(j => c[j] - a[j]), ny = Math.abs(u[2] * v[0] - u[0] * v[2]) / (Math.hypot(u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]) || 1);
      const al = lerp(0.2, 0.6, sstep(0.8, 0.98, ny));   // (the ground shows through, so no hard-edged square is left, dark or pale; a crumb's steep side faint: turned from the sun it was a black triangle on the pale verge)
      const P3 = [a, b, c], r0 = g.row(P3, [ca, cb, cc].map(k => [0, 1, 2].map(j => k[j] / TEXM[j]).concat(al)), P3.map(p => [p[0] / 14, -p[2] / 14]));
      up({ I: g.nad || (g.nad = []) }, a, b, c, r0, r0 + 1, r0 + 2);
    };
    // the low growth's bright lawn green, down to the crowns' own dull one (everything that is clearly green; stone, earth and dry grass stay)
    const zadusi = (k) => { if (!k) return k; const e = clamp((k[1] / (Math.max(k[0], k[2]) + 0.01) - 1.08) / 0.2, 0, 1); if (!e) return k; const y = k[1] * lerp(1, 0.74, e); return [lerp(k[0], y * 0.76, e), y, lerp(k[2], y * 0.5, e), ...k.slice(3)]; };
    /* the forest floor's low growth. The smooth green domes and the small cones lay on it like cushions and pyramids: now each is a clump of leaves,
       open and ragged from above, and each tuft a few blades of grass. They lie in the patches' mesh (no draws of their own, no shadows, dark with the
       ground in the rain). In part of the groves the clumps bloom white, as the snakeroot does on Namsan (docs/proge/seoul.md, »Krog 14«) ---- */
    const kos = (x, z) => { const key = Math.floor(x / CELL) + ',' + Math.floor(z / CELL); let g = map.get(key); if (!g) map.set(key, g = new RB(true, true)); return g; };
    // (uvT: all the leaves on the one plain light spot of the ground's picture; with the picture spread over them its dark litter lay on them, nearly black in VISOKA's rain)
    const T3 = (c, m) => [c[0] * m / TEXM[0], c[1] * m / TEXM[1], c[2] * m / TEXM[2], 1], uvT = () => [0.5, 0.5], st = { kopice: 0, dalec: 0, cvet: 0, sopi: 0 };
    const svetli = (c) => { const m = Math.max(c[0], c[1], c[2]), k = m < 0.28 ? 0.28 / (m + 1e-3) : 1; return k === 1 ? c : c.map(v => v * k); };   // (no leaf darker than the grass round it: in the rain the darkest clumps were black stars)
    const rozeta = (x, z, r, h, col, sd, n) => {   // (one rosette: n pointed leaves round a raised middle, the ground's slope under it)
      const g = kos(x, z), a0 = crH(x, z, sd + 1) * TAU, y0 = nrGround(x, z), sx = (nrGround(x + 0.6, z) - y0) / 0.6, sz = (nrGround(x, z + 0.6) - y0) / 0.6;
      const pts = [[x, y0 + h, z]], cols = [T3(col, 0.95)];
      for (let k = 0; k < 2 * n; k++) { const tip = !(k & 1), a = a0 + (k + (crH(x, k, sd + 2) - 0.5) * 0.7) / (2 * n) * TAU, q = r * (tip ? 0.78 + 0.44 * crH(z, k, sd + 3) : 0.36), dx = Math.cos(a) * q, dz = Math.sin(a) * q;
        pts.push([x + dx, y0 + sx * dx + sz * dz + (tip ? 0.05 + h * 0.35 * crH(k, x, sd + 4) : h * 0.55), z + dz]); cols.push(T3(col, tip ? 1.3 + 0.25 * crH(k, z, sd + 5) : 0.74)); }
      const b = g.row(pts, cols, pts.map(uvT)), I = { I: g.nad || (g.nad = []) }; for (let k = 0; k < 2 * n; k++) { const u = 1 + k, v = 1 + (k + 1) % (2 * n); up(I, pts[0], pts[u], pts[v], b, b + u, b + v); }
    };
    const mladika = (x, z, r, h, col, n) => {   // (n single leaves)
      const g = kos(x, z), I = { I: g.nad || (g.nad = []) }, a0 = crH(x, z, 511) * TAU, y0 = nrGround(x, z);
      for (let k = 0; k < n; k++) { const a = a0 + (k + 0.5 * crH(x, k, 512)) / n * TAU, q = r * (0.8 + 0.5 * crH(z, k, 513)), ca = Math.cos(a), sa = Math.sin(a), e = r * 0.24, tx = x + ca * q, tz = z + sa * q;
        const Q = [[x - sa * e, y0 + h, z + ca * e], [x + sa * e, y0 + h, z - ca * e], [tx, nrGround(tx, tz) + 0.05, tz]], b = g.row(Q, [T3(col, 0.85), T3(col, 0.85), T3(col, 1.4)], Q.map(uvT)); up(I, Q[0], Q[1], Q[2], b, b + 1, b + 2); }
    };
    const kopica = (x, z, r, h, c0) => {
      if (tlak(x, z)) return;
      const col = svetli(zadusi(c0)), a = crH(x, z, 471) * TAU, dl = nrDist(x, z) > 20, n = dl ? 1 : 2; st.kopice++; st.dalec += dl ? 1 : 0;   // (dl: beyond 20 m from the road one broader rosette without seedlings)
      for (let k = 0; k < n; k++) { const t = a + k / n * TAU, q = dl ? 0 : r * 0.5, A = [x + Math.cos(t) * q, z + Math.sin(t) * q, r * (dl ? 1.05 : 0.68 + 0.24 * crH(x, k, 472)), h * (0.85 + 0.3 * crH(z, k, 473)), col.map(v => v * (0.9 + 0.22 * crH(x, k, 474)))]; if (k) mladika(...A, 6); else rozeta(...A, 475, r > 0.8 ? 6 : 5); }
      for (let k = 0, m = dl ? 0 : 2 + Math.floor(2 * crH(z, x, 506)); k < m; k++) {   // (seedlings round it: a clump thins out into the litter, it does not end)
        const t = crH(x, k, 507) * TAU, q = r * (1.3 + 1.5 * crH(z, k, 508)), sx = x + Math.cos(t) * q, sz = z + Math.sin(t) * q, nn = nrNear(sx, sz), e = 0.24 + 0.24 * crH(k, x, 509);
        if ((nn.i < 0 || nn.dd > 1 + e) && !noTree(sx, sz)) mladika(sx, sz, e, 0.1 + e * 0.35, col.map(v => v * (0.95 + 0.25 * crH(k, z, 510))), 3); }
      if (crH(Math.floor(x / 22), Math.floor(z / 22), 497) > 0.4) return;   // (the bloom comes by groves, not everywhere)
      const g = kos(x, z), I = { I: g.nad }, m = 4 + Math.floor(3 * crH(x, z, 498)); st.cvet++;
      for (let k = 0; k < m; k++) { const t = crH(x, k, 499) * TAU, q = r * 1.05 * Math.sqrt(crH(z, k, 500)), fx = x + Math.cos(t) * q, fz = z + Math.sin(t) * q, y = nrGround(fx, fz) + h * (1.25 - 0.5 * q / r), e = 0.1 + 0.05 * crH(k, z, 501), w = T3([0.8, 0.8, 0.73], 0.88 + 0.12 * crH(k, x, 502));
        const Q = [0, 1, 2].map(j => { const b = t + j / 3 * TAU; return [fx + Math.cos(b) * e, y, fz + Math.sin(b) * e]; }), b = g.row(Q, Q.map(() => w), Q.map(uvT)); up(I, Q[0], Q[1], Q[2], b, b + 1, b + 2); }
    };
    const snop = (_, x, y, z, w, h, c0, R) => {   // (a tuft: narrow blades leaning out; one random draw, as the cone's)
      const a0 = R() * TAU; if (tlak(x, z)) return;
      const col = svetli(zadusi(c0)), g = kos(x, z), I = { I: g.nad || (g.nad = []) }; st.sopi++;
      for (let k = 0; k < 3; k++) { const a = a0 + (k + 0.5 * crH(x, k, 503)) / 3 * TAU, ca = Math.cos(a), sa = Math.sin(a), q = w * (0.9 + 0.7 * crH(z, k, 504)), e = 0.055 + w * 0.16;
        const Q = [[x - sa * e, y + 0.01, z + ca * e], [x + sa * e, y + 0.01, z - ca * e], [x + ca * q, y + h * (0.55 + 0.4 * crH(k, x, 505)), z + sa * q]], b = g.row(Q, [T3(col, 0.62), T3(col, 0.62), T3(col, 1.15)], Q.map(uvT)); up(I, Q[0], Q[1], Q[2], b, b + 1, b + 2); }
    };
    const kup = new Map();   // (mesh -> the faces of the one body being drawn: a dome is 20 of them round one middle)
    const izlij = (g) => { const K = kup.get(g); if (!K) return; kup.delete(g);
      if (K.F.length === 20) { let r = 0, y1 = -1e9; const c = [0, 0, 0]; for (const f of K.F) for (let k = 0; k < 3; k++) { r = Math.max(r, Math.hypot(f[k][0] - K.m[0], f[k][2] - K.m[2])); y1 = Math.max(y1, f[k][1]); for (let j = 0; j < 3; j++) c[j] += (f[7 + k] || f[7])[j] / 60; }
        if (c[1] > Math.max(c[0], c[2]) * 1.08 && r < 2) return kopica(K.m[0], K.m[2], r, clamp(y1 - K.m[1], 0.16, 0.6), c); }
      for (const f of K.F) g.triON(f[0], f[1], f[2], f[3], f[4], f[5], f[6], zadusi(f[7]), zadusi(f[8]), zadusi(f[9]), f[10], f[11], f[12]); };
    const get = (x, z) => {
      const g = scen.get(x, z); let h = wrap.get(g); if (h) return h;
      h = Object.create(g); wrap.set(g, h);
      h.triON = (...f) => { let K = kup.get(g); if (K && K.m !== f[6]) { izlij(g); K = null; } if (!K) kup.set(g, K = { m: f[6], F: [] }); K.F.push(f); };
      h.triO = (a, b, c, col, ins, cb, cc, ...r) => {
        if (ins && ins[1] <= Math.min(a[1], b[1], c[1]) - 3.5 && ins[1] >= a[1] - 7) {
          const q = nrNear(a[0], a[2]);
          if (q.i >= 0 && rdec(q.i) && Math.abs(q.lat) < wAt(q.i) * 0.8 && Math.max(...col) - Math.min(...col) < 0.06) return;   // (no grey patch in the lane of the red asphalt, as out.wearBare has it)
          if (q.i < 0 || Math.abs(q.lat) > wAt(q.i) + 0.05) {
            const fan = ins[0] === a[0] && ins[2] === a[2] && cb && cb === cc && cb !== col && Math.hypot(b[0] - a[0], b[2] - a[2]) > 0.8;
            if (fan) { const Q = [b, c]; Q.closed = false; return krpa(a, Q, col); }
            const ob = q.i < 0 ? 9 : (q.lat < 0 ? T.bl : T.br)[q.i] - Math.abs(q.lat), sn = ob > -0.2 ? lerp(0.78, 1, sstep(0.1, 1.4, ob)) : 1, t = gc(a[0], a[2]).map((v, k) => v * TEXM[k]), m = (k) => k && k.map((v, j) => lerp(t[j], v, k[1] > t[1] * 1.35 ? 0.1 : 0.35) * sn);   // (sn: in the shade at the barrier's foot, as the verge; a slab much paler than its ground is trodden in: a tenth of its own colour)
            plosca(a, b, c, m(col), m(cb || col), m(cc || cb || col)); return;
          }
        }
        return g.triO(a, b, c, zadusi(col), ins, zadusi(cb), zadusi(cc), ...r); };
      h.tri = (a, b, c, col, cb, cc, ...r) => g.tri(a, b, c, zadusi(col), zadusi(cb), zadusi(cc), ...r);
      h.triN = (a, b, c, na, nb, nc, col, cb, cc, ...r) => g.triN(a, b, c, na, nb, nc, zadusi(col), zadusi(cb), zadusi(cc), ...r);
      return h;
    };
    if (B) { B.mehka = krpa; B.snop = snop; }
    return { scen: { __proto__: scen, get }, konec() {
      if (B) B.mehka = null, B.snop = null;
      for (const g of [...kup.keys()]) izlij(g);
      this.st = st;
      if (!map.size) return;
      const mat = gMat.clone(), grp = new THREE.Group(); mat.transparent = true; mat.depthWrite = false; mat.polygonOffset = true; mat.polygonOffsetFactor = -1; mat.polygonOffsetUnits = -2;
      for (const g of map.values()) { for (const q of g.nad || []) g.I.push(q); const m = new THREE.Mesh(g.geometry(), mat); m.name = 'rob'; m.userData.rob = m.userData.lj = true; m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); grp.add(m); poCesti(m); }
      root.add(grp); return mat;
    } };
  }

  function buildSeoul(scene, tex, opts) {
    const R = rng(7100), N = T.N, ds = T.ds, sStart = T.startS, sFin = T.finishS, def = T.def, L = T.len, SD = SE_DATA;
    if (!def.dem) { def.dem = SD.dem; def.lc = SD.lc; }   // (nrPrep reads the corridor's terrain and land cover from the track)
    const root = new THREE.Group(); scene.add(root);
    const out = { root, dyn: {}, groundH: nrGround, camFloor: nrGround, props: [], farClip: true, ownTex: [] };
    const ownTex = (t) => { out.ownTex.push(t); return t; };
    nrPrep();
    const P = API.NR, G = P.G, NRN = API.NRN;
    out.bounds = { minX: P.x0, maxX: P.x1, minZ: P.z0, maxZ: P.z1 };
    const matV = new THREE.MeshLambertMaterial({ vertexColors: true }); out.matV = matV;
    const cut = out.dyn.ouCut = { uCam: { value: new THREE.Vector3() }, uCar: { value: new THREE.Vector3(1e6, 0, 1e6) }, uA: { value: new THREE.Vector4(0, 0, -1e6, 1) }, uB: { value: new THREE.Vector4(0, 0, -1e6, 1) } };   // (hjCutMat: what of a building hides the car or the road just ahead of it on the screen fades)
    const addM = (g, mat, cast) => { if (g.empty) return null; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.castShadow = !!cast; m.matrixAutoUpdate = false; root.add(m); return m; };
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    const W1 = [1, 1, 1], bar = (i, side) => side > 0 ? T.br[i] : T.bl[i];
    const eh = new Map(), EHC = 32;   // what keeps the trees and the lamps off (the buildings, the start, the landmarks, the wall), hashed circles
    const exclPush = (x, z, r) => { const e = { x, z, r }; for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let Lc = eh.get(k); if (!Lc) eh.set(k, Lc = []); Lc.push(e); } };
    const excluded = (x, z) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; for (const e of Lc) if ((x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; return false; };
    // the road's two ends: nrNear's road height right past them reads across a loop's seam (the open road's other end, 60 m lower or higher),
    // so there the ground is made as nrH makes it beside the road, from that end's own height
    P.pad = (x, z, h) => {
      for (const i of [0, N - 1]) {
        const dx = x - T.px[i], dz = z - T.pz[i]; if (dx * dx + dz * dz > 6400) continue;
        const al = dx * T.tx[i] + dz * T.tz[i]; if (i === 0 ? al >= 0 : al < 0) continue;
        const keep = NRN.dd, n = nrNear(x, z), ni = n.i, dd = n.dd, hs = n.h; NRN.dd = keep; if (ni !== i) continue;
        const hn = T.hy[i]; let v = lerp(hn, hs, sstep(0, 6, dd)) - 0.3;
        if (dd > 1) v = lerp(v, nrFar(x, z), sstep(2, 60, dd));
        return dd < 6 ? Math.min(v, hn - 0.3 + 0.12 * dd * dd) : v;
      }
      return h;
    };
    // the ground's colours: the woods' floor of needles and leaves, the park's lawns, the town's paving, the grass of the open slopes; bare earth
    // on the steep banks
    // the bank down to the town on the left from ~2800 m on: grass, not the bare paving colour of its land cover (the user's choice; assumed, OSM
    // maps nothing on it); 1 on the bank, fading out at its start and at 48-60 m from the road
    const GRASS0 = sStart + 2780, bank = (x, z) => { const kp = Object.assign({}, NRN), n = nrNear(x, z), i = n.i, lat = n.lat; Object.assign(NRN, kp); return i < 0 || lat >= 0 ? 0 : sstep(GRASS0, GRASS0 + 25, i * ds) * sstep(60, 48, -lat); };   // (NRN, nrNear's shared answer, is put back for the caller)
    P.colFn = (x, z, ny, dd, cov, o) => {
      const m = P.n3(x, z), q = P.n4(x, z), fo = nrLCf(x, z, 1), pk = nrLCf(x, z, 2), gb = bank(x, z), sq = nrLCf(x, z, 3), se = sstep(0.18, 0.82, sq + (m - 0.5) * 0.7 * Math.min(1, 4 * sq * (1 - sq))) * (1 - gb);   // (the paved land: its edge broken by the noise, not the cells' straight lines)
      let r = 0.47 + (m - 0.5) * 0.14, g = 0.485 + (m - 0.5) * 0.1, b = 0.315 + (q - 0.5) * 0.06;
      r -= 0.075 * gb; g -= 0.07 * gb; b -= 0.03 * gb; const wd = clamp(fo + cov * 0.6, 0, 1), gq = sstep(0.42, 0.8, q);
      r = lerp(r, lerp(0.315, 0.255, gq) + m * 0.06, wd); g = lerp(g, lerp(0.3, 0.32, gq) + m * 0.055, wd); b = lerp(b, lerp(0.215, 0.18, gq) + m * 0.035, wd);   // (the woods' floor: brown with old leaves, a green patch here and there)
      const zl = wd * (1 - gb) * (1 - 0.7 * sstep(0.1, 0.6, cov)) * sstep(0.2, 0.5, m * 0.6 + q * 0.4) * 0.85; r = lerp(r, 0.29 + q * 0.07, zl); g = lerp(g, 0.355 + m * 0.07, zl); b = lerp(b, 0.175 + q * 0.03, zl);   // (low growth where the light comes through the crowns: the open slopes are green, with bare earth between)
      const sv = wd * sstep(0.35, 0.05, cov) * sstep(0.42, 0.62, m); r += 0.05 * sv; g += 0.055 * sv; b += 0.03 * sv;   // (lighter and drier where no crown stands over it)
      const zp = wd * (1 - gb) * (1 - sstep(0.15, 0.6, cov)), li = zp * sstep(0.5, 0.66, P.n4(x * 2.3 + 71, z * 2.3 - 37)) * 0.7; r = lerp(r, 0.335, li); g = lerp(g, 0.3, li); b = lerp(b, 0.2, li);   // (drifts of old leaves over the open slopes: not one green sheet)
      const pg = zp * (1 - li) * sstep(0.5, 0.68, P.n4(x * 1.6 - 23, z * 1.6 + 58)) * 0.7; r = lerp(r, 0.225, pg); g = lerp(g, 0.29, pg); b = lerp(b, 0.135, pg);   // (and the dark green of the undergrowth between them)
      r = lerp(r, 0.4 + m * 0.08, pk); g = lerp(g, 0.475 + m * 0.06, pk); b = lerp(b, 0.275, pk);
      const pv = se * (1 - clamp(cov, 0, 1) * 0.5); r = lerp(r, 0.47 + (m - 0.5) * 0.24, pv); g = lerp(g, 0.465 + (m - 0.5) * 0.23, pv); b = lerp(b, 0.445 + (q - 0.5) * 0.16, pv);
      const st = sstep(0.85, 0.66, ny) * (1 - pv) * (1 - gb) * lerp(0.7, 0.25, wd * sstep(0.2, 0.5, m * 0.6 + q * 0.4)); r = lerp(r, lerp(0.5, 0.37, wd), st); g = lerp(g, lerp(0.455, 0.345, wd), st); b = lerp(b, lerp(0.38, 0.26, wd), st);
      o[0] = r; o[1] = g; o[2] = b; return o; };
    const gTex = ownTex(seGroundTex()), gMat = tlakovci(new THREE.MeshLambertMaterial({ map: gTex, vertexColors: true }));
    const tiles = [];
    for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) { const on = nrTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; tiles.push(ti, tj, on); }

    /* ---- the road: asphalt in sections (the park's stretch dark red), the yellow edge lines (both the user's choice of 27. 12. 2026, 674 B and
       675 B; no dashes between the lanes: the user's choice), the white zebra crossings, the start's line and the finish's
       chequered line ---- */
    const aMat = new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true }); out.asphaltMat = aMat;
    const lMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const RC = 128, tileL = 8, secT = new Float32Array(N), WL = [0.9, 0.9, 0.86], YL = [0.95, 0.7, 0.13];
    // the dark red asphalt of the park's bus road (RDEC: its tint; from and to, metres after the start: an assumption, the photograph shows only that the
    // road is red, not where it begins and ends); a clean joint across the road at both ends, as between two pavings
    const RDEC = [1, 0.585, 0.49], RED0 = 240, RED1 = 2550, redAt = (i) => { const s = i * ds - sStart; return s >= RED0 && s <= RED1; };
    out.wearBare = (s) => redAt(Math.round(s / ds)) || SD.cross.some(c => Math.abs(c[0] - s) < 5) || Math.abs(s - sFin) < 4 || Math.abs(s - sStart) < 4;   // (no grey patches or black seams on the red asphalt, nor over a zebra crossing or the start's and the finish's line: js/world.js, roadWear)
    for (let i0 = 0, k = 0; i0 < N; k++) { const n = 30 + Math.floor(crH(k, 3, 71) * 50), t = 0.9 + crH(k, 5, 71) * 0.14; for (let i = i0; i < Math.min(N, i0 + n); i++) secT[i] = t; i0 += n; }
    const shade = (i, o, w) => { const rl = T.rl[i]; let k = (0.78 - 0.1 * Math.exp(-((o - rl) * (o - rl)) / 5)) * secT[i]; if (Math.abs(o) > w * 0.9) k -= 0.04; return redAt(i) ? [k * RDEC[0], k * RDEC[1], k * 1.02 * RDEC[2]] : [k, k, k * 1.02]; };
    /* ---- the verges between the asphalt and the blocks and a little beyond: a concrete kerb, then the ground's own colours (the woods' floor,
       the lawns, the town's paving), lifted onto the ground where it rises ---- */
    const vergeRow = (i, side) => {
      const w = T.wAt(i), b = bar(i, side), y = T.hy[i], lift = (o, h) => { const q = side * o, g = nrGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) + 0.06 - y; return [o, Math.max(h, g)]; };
      return [[w, 0.0], [w + 0.5, 0.05], lift(Math.max(w + 0.9, b - 0.2), 0.0), lift(b + 0.8, 0.0), lift(b + 3.0, -0.12)];
    };
    /* ---- the side roads for the look (World.cesta's stranske, def.stranske from OpenStreetMap): measured here, before the road and the
       barriers, whose edge lines, blocks and fence leave the mouths open; the strips (over the verges) and the orange posts are built with the
       terrain. An open street: no paint at the mouths (no row of Korea's markings in CRTE). The track's model stays: the invisible barrier
       on the fence line ---- */
    const vergeAt = (i, side, d) => { const pr = vergeRow(i, side); for (let k = 1; k < pr.length; k++) if (d <= pr[k][0]) return lerp(pr[k - 1][1], pr[k][1], clamp((d - pr[k - 1][0]) / (pr[k][0] - pr[k - 1][0] || 1), 0, 1)); return -9; };
    const SC = World.cesta && World.cesta.stranske && def.stranske ? World.cesta.stranske(T, def.stranske, { tla: nrGround, rob: vergeAt, ton: (i) => 0.78 * secT[i] - 0.04, odprta: true, drzava: 'Južna Koreja', dovoz: [0.7, 0.7, 0.71] }) : null;
    const tek = (si, bit, a, b) => (SC ? SC.tek(si, bit, a, b) : [Array.from({ length: b - a + 1 }, (_, k) => a + k)]);
    const naCesti = (x, z, m) => { if (SC) for (const k of SC.krogi) { const r = k[2] + m; if ((x - k[0]) * (x - k[0]) + (z - k[1]) * (z - k[1]) < r * r) return true; } return false; };
    const fr = (f) => { const a = clamp(Math.floor(f), 0, N - 1); return [a, Math.min(N - 1, a + 1), clamp(f - a, 0, 1)]; };
    const PtF = (f, o, y) => { const [i, j, t] = fr(f), p = Pt(i, o, y); if (t < 1e-6) return p; const q = Pt(j, o, y); return [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)]; };
    const wAtF = (f) => { const [i, j, t] = fr(f); return lerp(T.wAt(i), T.wAt(j), t); };
    const barF = (f, side) => { const [i, j, t] = fr(f); return lerp(bar(i, side), bar(j, side), t); };
    if (SC) { out.cestaRob = SC.ustja.slice(); for (const k of SC.krogi) exclPush(k[0], k[1], k[2]); out.stranske = SC.n; }
    /* sections of RC samples share a mesh, two of the road and the blocks, four of the lines and the fence (the verges are the heaviest and stay single): fewer draws in a full field. The loops keep their own step, which
       places the shrubs too; zadnji(c0, n): the group of n ends here ---- */
    const zadnji = (c0, n) => (c0 / RC) % n === n - 1 || c0 + RC >= N - 1; let gr = null, gl = null, gf = null;
    for (let c0 = 0; c0 < N - 1; c0 += RC) {
      gr = gr || new RB(true); gl = gl || new RB(); let pr = -1;
      for (let i = c0; i <= Math.min(c0 + RC, N - 1); i++) {
        const w = T.wAt(i), offs = [-w, -w / 2, 0, w / 2, w], v = i * ds / tileL;
        const r = gr.row(offs.map(o => Pt(i, o, 0.02)), offs.map(o => shade(i, o, w)), offs.map(o => [(o + w) / tileL, v])); if (pr >= 0) gr.link(pr, r, 0, 4); pr = r;
      }
      for (const si of [0, 1]) for (const run of tek(si, 2, c0, Math.min(c0 + RC, N - 1))) {   // (the edge lines, open at the side roads' mouths)
        let pl = -1;
        for (const f of run) { const w = wAtF(f), l = gl.row(si ? [PtF(f, w - 0.38, 0.034), PtF(f, w - 0.22, 0.034)] : [PtF(f, -w + 0.22, 0.034), PtF(f, -w + 0.38, 0.034)], [YL, YL]); if (pl >= 0) gl.link(pl, l, 0, 1); pl = l; }
      }
      if (zadnji(c0, 1)) { addM(gr, aMat); gr = null; }
      if (!zadnji(c0, 4)) continue;
      const ml = addM(gl, lMat); gl = null; if (ml) ml.geometry.attributes.color.noSeason = true;   // (the lines stay yellow in winter too: render.js would snow their hue over as soil)
    }
    const CROSS = SD.cross.map(([s, sig]) => ({ s, sig }));
    const nearCross = (s, m) => CROSS.some(c => Math.abs(c.s - s) < m);
    {
      const gm = new Chunks(256), y = 0.036;
      // the zebra crossings: bars 45 cm wide along the road, 4 m long, across the whole width; a stop line before those with traffic lights
      // (their height between the samples as the asphalt's, not the nearest sample's: on a slope that one hid them under the asphalt)
      const hyF = (s) => { const [i, j, t] = fr(s / ds); return lerp(T.hy[i], T.hy[j], t); };
      const bar2 = (g, s0, s1, o0, o1) => { const a = atSf(s0, o0), b = atSf(s0, o1), c = atSf(s1, o1), d = atSf(s1, o0), y0 = hyF(s0) + 0.034, y1 = hyF(s1) + 0.034; g.quadUp([a[0], y0, a[1]], [b[0], y0, b[1]], [c[0], y1, c[1]], [d[0], y1, d[1]], [WL, WL, WL, WL]); };
      for (const c of CROSS) {
        if (c.s < 6 || c.s > L - 6) continue;
        const i = T.idx(c.s), w = T.wAt(i), g = gm.get(T.px[i], T.pz[i]);
        for (let o = -w + 0.45; o + 0.45 <= w - 0.3; o += 0.9) bar2(g, c.s - 2, c.s + 2, o, o + 0.45);
        if (c.sig) bar2(g, c.s - 6.5, c.s - 6.0, -w + 0.3, w - 0.3);
      }
      bar2(gm.get(T.px[T.startIdx], T.pz[T.startIdx]), sStart - 0.25, sStart + 0.25, -T.wAt(T.startIdx), T.wAt(T.startIdx));   // (the start's line)
      gm.addTo(root, lMat, false, true);
      const iF = T.idx(sFin), wF = T.wAt(iF), gq = new GB(true), uM = Math.round(wF * 2 / 0.8) / 16, yA = hyF(sFin - 0.8) + 0.034, yC = hyF(sFin + 0.8) + 0.034;   // the finish's chequered line
      const a = atSf(sFin - 0.8, -wF), b = atSf(sFin - 0.8, wF), c = atSf(sFin + 0.8, wF), d = atSf(sFin + 0.8, -wF);
      gq.quadUp([a[0], yA, a[1]], [b[0], yA, b[1]], [c[0], yC, c[1]], [d[0], yC, d[1]], [W1, W1, W1, W1], [[0, 0], [uM, 0], [uM, 0.5], [0, 0.5]]);
      tex.checker.repeat.set(1, 1); addM(gq, new THREE.MeshLambertMaterial({ map: tex.checker }));
    }

    /* ---- the barriers (Core's T.bl / T.br): the concrete blocks of a street race, 2 m each in two greys, red and white on the bends; the catch
       fence over them all the way; blocks across both ends of the road ---- */
    const rMat = new THREE.MeshLambertMaterial({ map: ownTex(seBlokTex()), vertexColors: true, side: THREE.DoubleSide }), mokro = [rMat];   // (mokro: what else darkens in the rain)
    const CON = [0.74, 0.74, 0.72], COND = [0.58, 0.58, 0.57], RED = [0.78, 0.18, 0.16], WHT = [0.92, 0.92, 0.9];
    const bend = new Uint8Array(N); for (let i = 0; i + 4 < N; i++) { const a = T.hd[i], b = T.hd[i + 4]; let d = Math.abs(b - a); if (d > Math.PI) d = TAU - d; if (d > 0.22) for (let k = -6; k <= 10; k++) bend[clamp(i + k, 0, N - 1)] = 1; }
    /* a block is 2 m long: a foot darkened by the road's spray, the face, a worn slanted edge, the top, and a dark joint to the next one (hard
       edges: each strip has corners of its own); behind it the fence's steel posts every 4 m and the tube along its top edge ---- */
    const STEEL = [0.64, 0.66, 0.67], JOINT = [0.2, 0.2, 0.2], JW = 0.035;   // (JW: a joint's width in samples, ~7 cm)
    const drobno = new Map();   // c0 -> [row, row, colours]: the joints, the posts and the tube, drawn in the verges' mesh (no shadow of their own, no more draws)
    for (let c0 = 0; c0 < N - 1; c0 += RC) {
      gr = gr || new RB(true); const dr = []; drobno.set(c0, dr);
      for (const side of [-1, 1]) {
        const flip = (r) => side < 0 ? r.reverse() : r, strip = (fa, fb, pts, cols) => {   // (one strip along the road between two cross-sections: pts [lateral past the barrier's line, height])
          const [u, v] = [fa, fb].map(f => { const o = barF(f, side); return gr.row(flip(pts.map(([d, y]) => PtF(f, side * (o + d), y))), flip(cols.slice()), flip(pts.map(([d, y]) => [f * ds / BLOK_M, d <= 0.1 ? (y + 0.1) / 0.85 * 0.7 : 0.7 + (d - 0.1) * 0.6]))); }); gr.link(u, v, 0, pts.length - 1); };
        const drob = (fa, fb, pts, col) => { const [u, v] = [fa, fb].map(f => { const o = barF(f, side); return flip(pts.map(([d, y]) => PtF(f, side * (o + d), y))); }); dr.push([u, v, pts.map(() => col)]); };
        for (const run of tek(side > 0 ? 1 : 0, 1, c0, Math.min(c0 + RC, N - 1))) for (let q = 0; q + 1 < run.length; q++) {   // (open at the side roads' mouths: a block's end face there)
          const fa = run[q], fb = run[q + 1], kb = Math.floor(fa * ds / 2), blk = kb % 2, bd = bend[clamp(Math.floor(fa), 0, N - 1)], wear = 0.93 + 0.1 * crH(kb, side, 401);
          const base = bd ? (blk ? RED : WHT) : (blk ? CON : CON.map(v => v * 0.93)), top = base.map(v => v * wear), face = (bd ? base : (blk ? COND : COND.map(v => v * 0.95))).map(v => v * wear);
          const foot = face.map((v, k) => lerp(v, [0.3, 0.29, 0.27][k], 0.5 + 0.2 * crH(kb, side, 402))), edge = top.map(v => Math.min(1, v * 1.06)), fe = Math.max(fa + (fb - fa) * 0.5, fb - JW);
          strip(fa, fe, [[0.1, -0.1], [0.1, 0.22], [0.1, 0.75]], [foot, face, face]);
          strip(fa, fe, [[0.1, 0.75], [0.16, 0.82]], [edge, edge]); strip(fa, fe, [[0.16, 0.82], [0.6, 0.82]], [top, top]);
          drob(fe, fb, [[0.12, -0.1], [0.13, 0.78], [0.6, 0.8]], JOINT);
          if (q % 2 === 0) drob(fa, run[Math.min(q + 2, run.length - 1)], [[0.35, 3.36], [0.35, 3.42]], STEEL);
          if (Math.floor(fa) % 2 === 0 && fa === Math.floor(fa)) {
            const o = barF(fa, side) + 0.38, P3 = (y) => flip([[-0.03, 0.02], [0, -0.035], [0.03, 0.02]].map(([t, d]) => PtF(fa + t, side * (o + d), y))), lo = P3(0.8), hi = P3(3.42);   // (a V towards the road: its back is never seen)
            for (const k of [0, 1]) dr.push([[lo[k], hi[k]], [lo[k + 1], hi[k + 1]], [STEEL, STEEL]]);
          }
          const cap = (f) => { const b = barF(f, side), o0 = side * (b + 0.1), o1 = side * (b + 0.6); gr.link(gr.row([PtF(f, o0, -0.4), PtF(f, o1, -0.4)], [foot, foot], [[0, 0], [0.06, 0]]), gr.row([PtF(f, o0, 0.8), PtF(f, o1, 0.8)], [face, face], [[0, 0.7], [0.06, 0.7]]), 0, 1); };
          if (q === 0 && run.z0) cap(fa);
          if (q + 2 === run.length && run.z1) cap(fb);
        }
      }
      if (zadnji(c0, 1)) { addM(gr, rMat, true); gr = null; }
    }
    {
      const fMat = new THREE.MeshLambertMaterial({ map: tex.fence, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide });
      for (let c0 = 0; c0 < N - 1; c0 += RC) { gf = gf || new RB(true);
        for (const side of [-1, 1]) for (const run of tek(side > 0 ? 1 : 0, 1, c0, Math.min(c0 + RC, N - 1))) { let pr = -1;   // (open at the side roads' mouths, as the blocks)
          for (const f of run) { const o = side * (barF(f, side) + 0.35), acc = f * ds;
            let p = [PtF(f, o, 0.8), PtF(f, o, 3.4)]; if (side < 0) p = p.reverse();
            const r = gf.row(p, [W1, W1], [[acc / 3, 0], [acc / 3, 1]]); if (pr >= 0) gf.link(pr, r, 0, 1); pr = r; } }
        if (zadnji(c0, 4)) { addM(gf, fMat); gf = null; } }
    }
    out.barKind = () => 1;   // (Render: concrete blocks all the way on both sides: a wall strike breaks grit off)
    if (SC) { const bk0 = out.barKind, rz = SC.rez; out.barKind = (i, side) => (rz[side > 0 ? 1 : 0][i] & 1 ? -1 : bk0(i, side)); }   // (Render: nothing stands on the barrier line across a side road's mouth, World.cesta.stranske's openings: -1)
    const scen = new Chunks(192);
    for (const [i, sg] of [[0, -1], [N - 1, 1]]) { const ex = T.px[i] + T.tx[i] * sg * 1.0, ez = T.pz[i] + T.tz[i] * sg * 1.0;
      for (let o = -T.bl[i]; o <= T.br[i]; o += 2.05) { const bx = ex + T.nx[i] * o, bz = ez + T.nz[i] * o; box(scen.get(bx, bz), bx, T.hy[i] - 0.1, bz, 0.7, 0.92, 1.95, T.hd[i], [0.8, 0.8, 0.78], CON); } }

    const CR = crowdCtx({ gH: nrGround, near: (x, z) => nrNear(x, z).dd, maxSlope: 0.5 });
    const luci = [];   // the lamps by the road: [x, y, z, ax, az] (their light in the evening, below)
    let nBld = 0, nMark = 0, nLamp = 0, nStop = 0, nWall = 0, nWallHi = 0, nShelter = 0, nPost = 0;
    const markRaw = SD.marks.map(([lab, kind, s, d, fl]) => ({ lab, kind, s, d, pts: flat2(fl) }));
    const solid = markRaw.filter(m => m.pts.length > 2 && (m.kind === 'tower' || m.kind === 'pavilion' || m.kind === 'buspark'));
    const inMark = (x, z) => solid.some(m => inPoly(m.pts, x, z));
    const groundMin = (pts) => { let y = 1e9; for (const [x, z] of pts) y = Math.min(y, nrGround(x, z)); return y; };
    const behind = (x, z, extra) => {   // a point of OSM by the road: where it falls inside the race's barriers, moved out behind them
      const nn = nrNear(x, z); if (nn.i < 0 || nn.dd >= extra) return [x, z, nn.i, nn.lat];
      const i = nn.i, sd = nn.lat >= 0 ? 1 : -1, al = (x - T.px[i]) * T.tx[i] + (z - T.pz[i]) * T.tz[i], o = sd * (bar(i, sd) + extra);
      return [T.px[i] + T.tx[i] * al + T.nx[i] * o, T.pz[i] + T.tz[i] * al + T.nz[i] * o, i, o];
    };
    const STONE = [0.74, 0.72, 0.66], STONED = [0.62, 0.6, 0.55], TILE = [0.27, 0.28, 0.3], WOOD = [0.42, 0.355, 0.28], WOODT = [0.5, 0.445, 0.37], SIVLES = [0.47, 0.41, 0.34], POST = [0.62, 0.16, 0.12];
    const DARK = [0.14, 0.14, 0.15], BRONZE = [0.36, 0.3, 0.22], GLASS = [0.32, 0.4, 0.44];

    // (the plain faces go into the walls' own mesh: every corner on one clean spot of the windows' picture, the colour made up for that spot's off-white, so the two looks
    //  are one draw and one shadow instead of two)
    const ZID = [242 / 255, 240 / 255, 234 / 255], brezMap = new Map(), brezOken = (g) => { let h = brezMap.get(g); if (h) return h; brezMap.set(g, h = Object.create(g)); h.dUV = [4.5 / 64, 1 - 58.5 / 64];
      const c1 = (c) => c && c.map((v, k) => k < 3 ? v / ZID[k] : v), pr = Object.getPrototypeOf(g);
      h.tri = (a, b, c, ca, cb, cc) => pr.tri.call(h, a, b, c, c1(ca), c1(cb), c1(cc)); h.triN = (a, b, c, na, nb, nc, ca, cb, cc) => pr.triN.call(h, a, b, c, na, nb, nc, c1(ca), c1(cb), c1(cc)); return h; };
    const facC = new Chunks(512, true), gplain = { get: (x, z) => brezOken(facC.get(x, z)) }, roofs = gplain;   // (the walls with windows, the plain ground floors and the roofs in the same mesh)
    /* ---- the buildings' walls: rows of windows (tex.facade), a plainer ground floor on the shops' fronts ---- */
    function wallsOf(g, pts, y0, H, col, bay, shop) {
      const cx = pts.reduce((a, p) => a + p[0], 0) / pts.length, cz = pts.reduce((a, p) => a + p[1], 0) / pts.length, inside = [cx, y0 + H / 2, cz], G0 = shop ? 4.2 : 0;
      const base = col.map(v => v * 0.8), fl = (H - G0) / 3.2;
      for (let k = 0; k < pts.length; k++) {
        const a = pts[k], b = pts[(k + 1) % pts.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 0.4) continue;
        const bays = Math.max(1, Math.round(len / bay));
        if (shop) gplain.get(cx, cz).quadO([a[0], y0 - 0.5, a[1]], [b[0], y0 - 0.5, b[1]], [b[0], y0 + G0, b[1]], [a[0], y0 + G0, a[1]], base, inside);
        g.quadO([a[0], y0 + G0, a[1]], [b[0], y0 + G0, b[1]], [b[0], y0 + H, b[1]], [a[0], y0 + H, a[1]], col, inside, [[0, 0], [bays, 0], [bays, Math.max(1, Math.round(fl))], [0, Math.max(1, Math.round(fl))]]);
      }
    }

    /* ---- the start: a gantry over the road with its five lights; the finish: a gantry with a chequered band (no words); few people by
       both, behind the fences ---- */
    const TB = World.table ? World.table.on(out, T, { at: vergeAt, ground: nrGround }) : null;   // (the frames over the road: js/world-table.js; null = the plain ones below)
    const gantry = (s, chq) => {
      const i = T.idx(s), x = T.px[i], z = T.pz[i], h = T.hd[i], gy = T.hy[i], g = scen.get(x, z), span = Math.max(T.bl[i], T.br[i]) + 1.0, nx = T.nx[i], nz = T.nz[i];
      if (TB) TB.frame(chq ? 1 : 0, i);
      else {
        for (const sd of [-1, 1]) box(g, x + nx * span * sd, gy - 0.3, z + nz * span * sd, 0.5, 7.4, 0.5, h, [0.3, 0.3, 0.32]);
        box(g, x, gy + 6.0, z, 0.6, 1.2, span * 2, h, [0.22, 0.22, 0.24]);
        if (!chq) for (let k = -2; k <= 2; k++) box(g, x + nx * k * 1.1 - T.tx[i] * 0.32, gy + 6.25, z + nz * k * 1.1 - T.tz[i] * 0.32, 0.1, 0.7, 0.7, h, [0.7, 0.08, 0.06]);
        else {   // the chequered band on the gantry's face toward the cars
          const gq = new GB(true), n = Math.round(span * 2 / 0.6), y0 = gy + 6.05, y1 = gy + 7.15, fx = -T.tx[i] * 0.31, fz = -T.tz[i] * 0.31;
          gq.quadO([x - nx * span + fx, y0, z - nz * span + fz], [x + nx * span + fx, y0, z + nz * span + fz], [x + nx * span + fx, y1, z + nz * span + fz], [x - nx * span + fx, y1, z - nz * span + fz], W1, [x - T.tx[i] * -2, gy + 6.6, z - T.tz[i] * -2], [[0, 0], [n / 16, 0], [n / 16, 2 / 16], [0, 2 / 16]]);
          addM(gq, new THREE.MeshLambertMaterial({ map: tex.checker }));
        }
      }
      exclPush(x, z, span + 4);
    };
    gantry(sStart, false); gantry(sFin, true);
    let nFans = 0;
    {
      const runs = [[sStart - 50, sStart + 30, 1, 0.3], [sFin - 60, sFin + 15, 1, 0.3]];
      const okSide = (s, side) => { const i = T.idx(s), o = side * (bar(i, side) + 2.5), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o; return Math.abs(nrGround(x, z) - T.hy[i]) < 2.5; };
      for (const [a, b, rows, dens] of runs) for (const side of [-1, 1]) for (let s0 = Math.max(4, a); s0 < Math.min(L - 4, b); s0 += 25) { const s1 = Math.min(b, s0 + 25); if (!okSide((s0 + s1) / 2, side)) continue;
        nFans += crowdRun(CR, s0, s1, side, { rows, dens, first: 1.0, excluded }); }
    }

    /* ---- the landmarks: plain shapes from their OSM outlines, no words, signs or names ---- */
    // the tower on the summit: its foot's building of two floors in the OSM outline; the tower itself generic: a tapering concrete shaft to
    // ~120 m, a cabin of glass between white bands, a mast in red and white to ~236 m
    for (const m of solid.filter(m => m.kind === 'tower')) {
      const o = obb(m.pts), y0 = groundMin(m.pts) - 0.3, CONC = [0.86, 0.85, 0.82], WIN = [0.2, 0.26, 0.32], g = scen.get(o.x, o.z);
      wallsOf(facC.get(o.x, o.z), m.pts, y0, 9, [0.88, 0.87, 0.84], 4, false); flatRoof(roofs.get(o.x, o.z), m.pts, y0 + 9, [0.6, 0.6, 0.6]);
      const x = o.x, z = o.z, y = y0 + 9;
      cyl(g, x, y - 1, z, 6.4, 119, 12, CONC, CONC, 4.4);
      cyl(g, x, y + 111, z, 5.0, 4, 16, CONC, CONC, 11.4);
      cyl(g, x, y + 115, z, 11.4, 5.2, 16, WIN, CONC);
      cyl(g, x, y + 120.2, z, 12.2, 1.6, 16, [0.95, 0.95, 0.93], [0.9, 0.9, 0.88]);
      cyl(g, x, y + 121.8, z, 11.2, 4.6, 16, WIN, CONC);
      cyl(g, x, y + 126.4, z, 10.2, 2.4, 16, CONC, CONC, 6.5);
      cyl(g, x, y + 128.8, z, 2.5, 40, 8, [0.94, 0.94, 0.94], null, 1.7);
      for (let k = 0; k < 7; k++) cyl(g, x, y + 168.8 + k * 9.6, z, 1.55 - k * 0.16, 9.6, 6, k % 2 ? [0.94, 0.94, 0.94] : [0.82, 0.16, 0.12], null, 1.39 - k * 0.16);
      CR.block(o.x, o.z, o.L, o.W, o.ang); exclPush(o.x, o.z, Math.max(o.L, o.W) / 2 + 2); nMark++;
    }
    // the octagonal pavilion: red posts on a granite base, painted beams, a roof of dark tiles
    for (const m of solid.filter(m => m.kind === 'pavilion')) {
      const o = obb(m.pts), y = groundMin(m.pts), g = scen.get(o.x, o.z), r0 = Math.max(3, Math.max(o.L, o.W) / 2);
      cyl(g, o.x, y - 0.5, o.z, r0 + 0.6, 1.1, 8, STONED, STONE);
      for (let k = 0; k < 8; k++) { const a = (k + 0.5) / 8 * TAU; cyl(g, o.x + Math.cos(a) * r0 * 0.82, y + 0.6, o.z + Math.sin(a) * r0 * 0.82, 0.16, 2.9, 5, POST); }
      cyl(g, o.x, y + 3.4, o.z, r0 * 0.92, 0.5, 8, [0.24, 0.48, 0.42], [0.3, 0.3, 0.3]);
      cone(g, o.x, y + 3.85, o.z, r0 * 1.32, 2.6, 8, TILE, [0.36, 0.37, 0.39], TAU / 16);
      CR.block(o.x, o.z, o.L + 2, o.W + 2, o.ang); exclPush(o.x, o.z, r0 + 3); nMark++;
    }
    // the bus park by the road at the top: its buses as the open photograph shows them (docs/proge/seoul.md, »Krog videza 8«): a green body, a black
    // band of glass all round, a thin orange line over it, a green edge of the roof, a pale unit on the roof, dark wheels; no words, no emblem
    const bus = (g, x, y, z, ang, len) => {
      const c = Math.cos(ang), s = Math.sin(ang), at = (u, h, w) => [x + c * u - s * w, y + h, z + s * u + c * w], B = (u, h, w, l, hh, d, col, top) => { const p = at(u, h, w); box(g, p[0], p[1], p[2], l, hh, d, ang, col, top || col, true); };
      const GRN = [0.24, 0.56, 0.24], DK = [0.09, 0.09, 0.1], ROOF = [0.56, 0.58, 0.565], h2 = len / 2, inn = at(0, 1, 0);
      B(0, 0.32, 0, len, 1.0, 2.46, GRN); B(0, 1.32, 0, len - 0.04, 1.3, 2.42, [0.1, 0.12, 0.14]); B(0, 2.62, 0, len, 0.09, 2.46, [0.85, 0.42, 0.14]); B(0, 2.71, 0, len, 0.3, 2.46, GRN, ROOF);
      B(h2 * 0.45, 3.01, 0, len * 0.3, 0.24, 1.7, [0.62, 0.64, 0.64], [0.78, 0.79, 0.78]); B(-h2 * 0.5, 3.01, 0, 0.9, 0.12, 0.9, [0.55, 0.57, 0.56]);
      for (const u of [-0.55, -0.1, 0.32]) B(h2 * u, 1.32, 0, 0.12, 1.3, 2.45, [0.2, 0.3, 0.2]);   // (the pillars)
      B(h2 - 0.01, 0.92, 0, 0.04, 0.42, 2.2, [0.1, 0.12, 0.14]); B(h2, 0.38, 0, 0.06, 0.2, 2.1, DK); for (const w of [-0.95, 0.95]) B(h2, 0.68, w, 0.06, 0.16, 0.36, [0.92, 0.92, 0.86]);   // (the front: the glass reaches lower, a grille, the lamps)
      for (const w of [-0.95, 0.95]) B(-h2, 0.75, w, 0.06, 0.34, 0.2, [0.7, 0.14, 0.1]);
      for (const u of [h2 - 2.3, -h2 + 2.6]) for (const w of [-1, 1]) { const V = (du, h) => at(u + du, h, w * 1.25), R1 = 0.48; for (const [r1, k, col] of [[R1, 0, DK], [0.24, 0.012, [0.5, 0.5, 0.52]]]) { const Q = (du, dh) => at(u + du * r1, R1 + dh * r1, w * (1.25 + k)); g.quadO(Q(-1, -0.41), Q(1, -0.41), Q(1, 0.41), Q(-1, 0.41), col, inn); g.quadO(Q(-0.41, 1), Q(0.41, 1), Q(1, 0.41), Q(-1, 0.41), col, inn); g.quadO(Q(-0.41, -1), Q(0.41, -1), Q(1, -0.41), Q(-1, -0.41), col, inn); } }
    };
    for (const m of solid.filter(m => m.kind === 'buspark')) {
      const o = obb(m.pts), nb = Math.max(1, Math.min(4, Math.floor(o.W / 3.6)));
      // where the race's barriers run through the park each bus stands at the nearest place clear of them, of the houses, of the side roads and
      // of the other buses; one without such a place within 14 m is left out
      const len = Math.min(10.5, o.L - 2), put = [], hs = SD.bld.filter(b => Math.hypot(b[0] - o.x, b[1] - o.z) < 40 + Math.hypot(b[2], b[3]) / 2 && !inMark(b[0], b[1]));
      const inHouse = (x, z) => hs.some(([bx, bz, Lb, Wb, a]) => { const c = Math.cos(a), s = Math.sin(a), dx = x - bx, dz = z - bz; return Math.abs(dx * c + dz * s) < Lb / 2 + 0.6 && Math.abs(-dx * s + dz * c) < Wb / 2 + 0.6; });
      const room = (x, z) => {
        for (const [px, pz] of put) { const dx = x - px, dz = z - pz; if (Math.abs(dx * o.c + dz * o.s) < len + 0.8 && Math.abs(-dx * o.s + dz * o.c) < 3.4) return false; }
        for (let u = -3; u <= 3; u++) for (const w of [-1.25, 0, 1.25]) { const x1 = x + o.c * u * len / 6 - o.s * w, z1 = z + o.s * u * len / 6 + o.c * w; if (nrNear(x1, z1).dd < 1 || inHouse(x1, z1) || naCesti(x1, z1, 0)) return false; }
        return true;
      };
      for (let k = 0; k < nb; k++) { const v = (k - (nb - 1) / 2) * 3.6, x0 = o.x - o.s * v, z0 = o.z + o.c * v; let best = room(x0, z0) ? [x0, z0] : null;
        for (let r = 0.5; !best && r <= 14; r += 0.5) for (let q = 0, n = Math.ceil(r * 6); q < n && !best; q++) { const a = q / n * TAU, x = x0 + Math.cos(a) * r, z = z0 + Math.sin(a) * r; if (room(x, z)) best = [x, z]; }
        if (!best) continue;
        const [x, z] = best; put.push(best); bus(scen.get(x, z), x, nrGround(x, z), z, o.ang, len); CR.block(x, z, len, 2.5, o.ang); exclPush(x, z, len / 2 + 0.5); }
      CR.block(o.x, o.z, o.L, o.W, o.ang); exclPush(o.x, o.z, Math.max(o.L, o.W) / 2); nMark++;
    }

    /* ---- the old city wall: granite blocks ~4 m over the ground, a parapet with its gaps capped with dark tiles; where OSM has it inside the
       race's barriers, right behind them; open where the road goes through it. Where the road runs under its outer side it is high: on the right
       at ~975-1075 m from the start OSM has the outer face as its own line (barrier=wall, height=11, stone, 128 m; the low line 2 m behind it
       is the parapet on the same wall), at 1430-1576 m the same height is the user's choice (OSM has no height there). Each end of a high
       stretch comes down to the low wall in steps over 10 m, and the parapet's blocks never reach past a piece's end or over a step ---- */
    {
      const TALL = SD.walls.filter(w => w[0] === 0 && w[2] >= 8).map(w => flat2(w[1])), byTall = (x, z) => TALL.some(p => lineDist(p, x, z) < 4);   // (OSM's lines of the high outer face)
      const OUTER = [[1420, 1586]].map(([a, b]) => [T.idx(sStart + a), T.idx(sStart + b)]);
      const outer = (x, z) => {   // 0..1: how much of the outer side's height a piece of the wall at (x, z) has
        let f = 0;
        for (const [i0, i1] of OUTER) { let bi = -1, bd = 45 * 45; for (let i = i0; i <= i1; i++) { const d = (x - T.px[i]) ** 2 + (z - T.pz[i]) ** 2; if (d < bd) { bd = d; bi = i; } }
          if (bi > i0 && bi < i1 && (x - T.px[bi]) * T.nx[bi] + (z - T.pz[bi]) * T.nz[bi] > 0) f = Math.max(f, clamp(Math.min(bi - i0, i1 - bi) * ds / 10, 0, 1)); }
        return f;
      };
      const cw = markRaw.find(m => m.kind === 'citywall'), lines = [];
      if (cw) lines.push([cw.pts, 0]);
      for (const [k, fl] of SD.walls) if (k === 5) { const pts = flat2(fl); if (!cw || pts.some(([x, z]) => lineDist(cw.pts, x, z) > 3)) lines.push([pts, 0]); }   // (the pieces of the wall the mark's line has not)
      for (const pts of TALL) lines.push([pts, 1]);
      /* its look by the open photographs of the wall (docs/proge/seoul.md, »Krog videza 4«): rows of squared blocks, grey to beige with some
         blackened ones, in stretches of different ages; on it the parapet in separate pieces with a slit between them, three small dark
         loopholes in each, a pale granite coping of two low slopes. The blocks only on the face the driver comes towards ---- */
      // (the ages by the wall's own story: small rough stones, long squared blocks, big square ones; [how big against the texture's, tint])
      const DOBA = [[0.72, [0.665, 0.655, 0.62]], [1, [0.7, 0.685, 0.64]], [1.35, [0.685, 0.68, 0.655]]], zidG = new Chunks(192, true), zMat = new THREE.MeshLambertMaterial({ map: ownTex(seZidTex()), vertexColors: true, side: THREE.DoubleSide });   // (not among mokro: the pale granite barely darkens in the rain)
      const PAR = [0.585, 0.575, 0.54], KAPA = [0.64, 0.63, 0.6], LINA = [0.13, 0.12, 0.12];
      let blizu = false;   // (the piece lice was last asked about within 45 m of the road)
      const lice = (x, z, ang) => {   // +1 or -1: which long face of the piece the driver comes towards (the road 30 m before its nearest point); 0: too far to tell its blocks
        let bi = 0, bd = 1e9; for (let i = 0; i < N; i += 4) { const d = (x - T.px[i]) ** 2 + (z - T.pz[i]) ** 2; if (d < bd) { bd = d; bi = i; } }
        if (bd > 95 * 95) return 0; blizu = bd < 45 * 45; const j = Math.max(0, bi - Math.round(30 / ds));
        return (T.px[j] - x) * -Math.sin(ang) + (T.pz[j] - z) * Math.cos(ang) >= 0 ? 1 : -1;
      };
      const zid = (g, x, y, z, len, h, dep, ang, ds0, ends, ton, u0) => {   // a piece of the wall: a box without its floor, its blocks a picture running on from piece to piece in level courses (ends: which of its ends no neighbour hides, bit 1 the first, bit 2 the last; ton: how weathered it is; u0: metres along the wall)
        const c = Math.cos(ang), s = Math.sin(ang), hx = len / 2, hz = dep / 2, P = (lx, ly, lz) => [x + lx * c - lz * s, y + ly, z + lx * s + lz * c], inn = [x, y + h / 2, z], [vel, bar0] = DOBA[ds0], col = bar0.map(v => v * ton), q = 1 / (ZID_M * vel), U = (a, b) => [a * q, b * q * 2];
        for (const k of [-1, 1]) { const o = u0 + (k > 0 ? 37 : 0), a = U(o - hx, y), b = U(o + hx, y + h); g.quadO(P(-hx, 0, k * hz), P(hx, 0, k * hz), P(hx, h, k * hz), P(-hx, h, k * hz), col, inn, [a, [b[0], a[1]], b, [a[0], b[1]]]); }
        { const a = U(u0 - hx, 0), b = U(u0 + hx, dep); g.quadO(P(-hx, h, -hz), P(hx, h, -hz), P(hx, h, hz), P(-hx, h, hz), col.map(v => v * 0.82), inn, [a, [b[0], a[1]], b, [a[0], b[1]]]); }   // (a course's ledge: weathered, no white line)
        for (const k of [-1, 1]) if (ends & (k < 0 ? 1 : 2)) { const a = U(0, y), b = U(dep, y + h); g.quadO(P(k * hx, 0, -hz), P(k * hx, 0, hz), P(k * hx, h, hz), P(k * hx, h, -hz), col, inn, [a, [b[0], a[1]], b, [a[0], b[1]]]); }
      };
      const kapa = (g, x, y, z, len, dep, ang) => {   // the coping: a flat stone with two low slopes, reaching over the parapet
        const c = Math.cos(ang), s = Math.sin(ang), hx = len / 2, hz = dep / 2, P = (lx, ly, lz) => [x + lx * c - lz * s, y + ly, z + lx * s + lz * c], inn = [x, y + 0.05, z], e = KAPA.map(v => v * 0.8);
        for (const k of [-1, 1]) {
          g.quadO(P(-hx, 0, k * hz), P(hx, 0, k * hz), P(hx, 0.13, k * hz), P(-hx, 0.13, k * hz), e, inn); g.quadO(P(-hx, 0.13, k * hz), P(hx, 0.13, k * hz), P(hx, 0.34, 0), P(-hx, 0.34, 0), KAPA, inn);
          g.triO(P(k * hx, 0, -hz), P(k * hx, 0.34, 0), P(k * hx, 0, hz), e, inn);
        }
      };
      for (const [pts, tall] of lines) {
        const P2 = [];   // its points every ~2.5 m, moved behind the barriers or dropped where the road goes through
        for (let k = 0; k + 1 < pts.length; k++) {
          const [ax, az] = pts[k], [bx, bz] = pts[k + 1], len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(len / 2.5)), ux = (bx - ax) / (len || 1), uz = (bz - az) / (len || 1);
          for (let q = 0; q < n || (k === pts.length - 2 && q === n); q++) {
            const x = ax + (bx - ax) * q / n, z = az + (bz - az) * q / n; if (nrDist(x, z) > 220) { P2.push(null); continue; }
            const nn = nrNear(x, z); if (nn.i < 0 || nn.dd >= 1.4) { P2.push([x, z]); continue; }
            if (Math.abs(ux * T.tx[nn.i] + uz * T.tz[nn.i]) < 0.8) { P2.push(null); continue; }   // (the road through it)
            const p = behind(x, z, 1.4); P2.push([p[0], p[1]]);
          }
        }
        const PC = [];   // its pieces: [k, length, how much of the outer side's height]
        for (let k = 0; k + 1 < P2.length; k++) {
          const a = P2[k], b = P2[k + 1]; if (!a || !b) continue;
          const len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 0.3 || len > 6) continue;
          if (tall) PC.push([k, len, 1]);
          else { const col = vary(STONE, R, 0.05), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2; if (!byTall(mx, mz)) PC.push([k, len, outer(mx, mz), col]); }   // (not twice where the high face's own line has it)
        }
        if (tall) for (let q = 0, q0 = 0; q <= PC.length; q++) if (q === PC.length || (q > q0 && PC[q][0] !== PC[q - 1][0] + 1)) {   // (a high stretch: down to the low wall over 10 m at each end)
          let tot = 0, d = 0; for (let j = q0; j < q; j++) tot += PC[j][1];
          for (let j = q0; j < q; j++) { const m = d + PC[j][1] / 2; PC[j][2] = clamp(Math.min(m, tot - m) / 10, 0, 1); d += PC[j][1]; }
          q0 = q;
        }
        const top = PC.map(([k, , fo]) => { const a = P2[k], b = P2[k + 1]; return Math.min(nrGround(a[0], a[1]), nrGround(b[0], b[1])) + 3.4 + crH((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, 61) * 0.5 + fo * 6.4; });
        let um = 0;
        for (let q = 0; q < PC.length; q++) {
          const [k, len, fo, c0] = PC[q], a = P2[k], b = P2[k + 1];
          const mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, ang = Math.atan2(b[1] - a[1], b[0] - a[0]), y = Math.min(nrGround(a[0], a[1]), nrGround(b[0], b[1])), g = scen.get(mx, mz);
          const ton = 0.95 + (c0 ? c0[0] / STONE[0] - 1 : (crH(mx, mz, 63) - 0.5) * 0.08) * 0.6, gz = zidG.get(mx, mz), u0 = um + len / 2; um += len; const H = top[q] - y, sd = lice(mx, mz, ang), doba = Math.floor(crH(Math.floor(k / 9), lines.findIndex(l => l[0] === pts), 64) * 2.999); const ob = (j) => !PC[j] || Math.abs(PC[j][0] - k) !== 1 || top[j] < top[q] - 0.04, ends = (ob(q - 1) ? 1 : 0) + (ob(q + 1) ? 2 : 0); if (fo > 0.5) nWallHi += len;
          if (fo > 0.2) { const nc = Math.round(H / 1.7), hc = H / nc;   // (the high side: in courses of big blocks, each a little behind the one under it; darker and damper towards its foot, streaked along its length)
            for (let j = 0; j < nc; j++) zid(gz, mx, j ? y + hc * j : y - 1.4, mz, len + 0.12, j ? hc : hc + 1.4, 2.2 + (nc - 1 - j) * 0.14, ang, doba, j > nc - 2 || fo < 1 ? ends : 0, ton * lerp(0.84, 1, j / Math.max(1, nc - 1)) * (0.92 + 0.14 * API.NR.n3(mx + j * 9, mz)), u0); }
          else zid(gz, mx, y - 1.4, mz, len + 0.12, H + 1.4, 2.2, ang, doba, ends, ton, u0);
          if (k % 2 === 0) {   // (a block of the parapet over this piece and half of each neighbour, where there is one at its height)
            const reach = (j) => PC[j] && Math.abs(PC[j][0] - k) === 1 && Math.abs(top[j] - top[q]) < 0.6 ? len - 0.25 : len / 2, e0 = reach(q - 1), e1 = reach(q + 1), L = e0 + e1, sh = (e1 - e0) / 2, cx = mx + Math.cos(ang) * sh, cz = mz + Math.sin(ang) * sh;
            box(g, cx, y + H, cz, L, 0.95, 0.75, ang, PAR, PAR, true); kapa(g, cx, y + H + 0.95, cz, L + 0.16, 1.05, ang);
            if (sd && blizu && L > 2) for (const u of [-0.31, 0, 0.31]) { const c = Math.cos(ang), s = Math.sin(ang), Q = (lx, ly) => [cx + lx * c - sd * 0.4 * s, y + H + ly, cz + lx * s + sd * 0.4 * c]; g.quadO(Q(L * u - 0.17, 0.3), Q(L * u + 0.17, 0.3), Q(L * u + 0.17, 0.72), Q(L * u - 0.17, 0.72), LINA, [cx, y + H + 0.5, cz]); } }
          exclPush(mx, mz, 3); nWall += len;
        }
      }
      zidG.addTo(root, zMat, true, true); zidPonoci(zMat, out);
      root.traverse(m => { if (m.material !== zMat) return; const p = m.geometry.attributes.position, A = new Float32Array(p.count); for (let k = 0; k < p.count; k++) A[k] = p.getY(k) + m.position.y - nrGround(p.getX(k) + m.position.x, p.getZ(k) + m.position.z); m.geometry.setAttribute('nog', new THREE.BufferAttribute(A, 1)); });   // (the height over the ground: the evening's light from below)
    }

    /* ---- the points of OSM by the road: the viewpoints' decks, the poem stone (no words), a figure on a plinth (no name), the shelters ---- */
    for (const [k, x0, z0] of SD.pts) {
      const [x, z, i, lat] = behind(x0, z0, k === 'viewpoint' ? 3.5 : 2.5); if (i < 0 || nrDist(x, z) > 80) continue;
      const sd = lat >= 0 ? 1 : -1, ang = T.hd[i], y = nrGround(x, z), g = scen.get(x, z), ox = T.nx[i] * sd, oz = T.nz[i] * sd;   // (ox, oz: away from the road)
      if (k === 'viewpoint') {   // a wooden deck on posts over the slope, its railing on the three sides away from the road
        const dy = Math.max(y, T.hy[i] - 0.4) + 0.5;
        box(g, x, dy - 0.25, z, 6.0, 0.25, 3.6, ang, WOOD, SIVLES);
        for (let q = 0; q < 9; q += 1) { const k = 0.8 + 0.34 * crH(x + q, z, 445), Q = (u, v) => [x + T.tx[i] * u + ox * v, dy + 0.012, z + T.tz[i] * u + oz * v], v0 = -1.78 + q * 0.4, cd = SIVLES.map(v => v * k); g.quadUp(Q(-2.98, v0), Q(2.98, v0), Q(2.98, v0 + 0.35), Q(-2.98, v0 + 0.35), [cd, cd, cd, cd]); }   // (its boards, each greyed on its own)
        for (const [u, v] of [[-2.7, -1.6], [2.7, -1.6], [-2.7, 1.6], [2.7, 1.6]]) { const px = x + T.tx[i] * u + ox * v, pz = z + T.tz[i] * u + oz * v; box(g, px, nrGround(px, pz) - 0.3, pz, 0.18, dy - nrGround(px, pz) + 1.3, 0.18, ang, WOOD); }
        box(g, x + ox * 1.75, dy + 0.95, z + oz * 1.75, 6.0, 0.08, 0.08, ang, WOOD);
        for (const u of [-2.95, 2.95]) box(g, x + T.tx[i] * u, dy + 0.95, z + T.tz[i] * u, 0.08, 0.08, 3.6, ang, WOOD);
        exclPush(x, z, 4.5); CR.block(x, z, 6.4, 4, ang);
      } else if (k === 'stone') {   // the poem stone: a rough slab of granite on its feet (no inscription)
        box(g, x, y - 0.2, z, 2.6, 0.45, 1.2, ang, STONED);
        rock(g, x, y + 1.0, z, 1.25, 1.05, 0.42, ang, [0.6, 0.58, 0.54], R, 0.14, 0.85);
        exclPush(x, z, 2.5);
      } else if (k === 'statue') {   // a granite plinth and a bronze figure on it, plain (no name)
        box(g, x, y - 0.2, z, 1.6, 2.1, 1.6, ang, STONE, STONED);
        cyl(g, x, y + 1.9, z, 0.34, 1.35, 7, BRONZE, BRONZE, 0.26); ico(g, x, y + 3.45, z, 0.17, 1.15, BRONZE, R, 0.05);
        exclPush(x, z, 2.5); CR.block(x, z, 2, 2, ang);
      } else {   // a shelter: four posts, a gabled roof of dark tiles, a bench
        for (const [u, v] of [[-1.6, -1.0], [1.6, -1.0], [-1.6, 1.0], [1.6, 1.0]]) box(g, x + T.tx[i] * u + ox * v, y - 0.2, z + T.tz[i] * u + oz * v, 0.16, 2.6, 0.16, ang, POST);
        gable(g, x, y + 2.4, z, 4.0, 2.9, 1.0, ang, TILE, [0.5, 0.36, 0.26]);
        box(g, x + ox * 0.7, y + 0.42, z + oz * 0.7, 2.6, 0.08, 0.45, ang, WOODT);
        exclPush(x, z, 3); CR.block(x, z, 4, 3, ang);
      }
      nMark++;
    }
    // the bus stops: a glass shelter with its bench behind the barrier, or a post
    for (const [s, side, dist, sh] of SD.stops) {
      const i = T.idx(s), o = side * Math.max(dist, bar(i, side) + 1.6), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, y = nrGround(x, z), g = scen.get(x, z), ang = T.hd[i];
      if (excluded(x, z)) continue;
      const ox = T.nx[i] * side, oz = T.nz[i] * side;
      if (sh) { box(g, x + ox * 0.8, y - 0.2, z + oz * 0.8, 4.2, 2.6, 0.08, ang, GLASS); for (const u of [-2.1, 2.1]) box(g, x + T.tx[i] * u, y - 0.2, z + T.tz[i] * u, 0.1, 2.6, 1.6, ang, [0.3, 0.32, 0.34]);
        box(g, x, y + 2.4, z, 4.5, 0.14, 1.9, ang, [0.86, 0.86, 0.84], [0.3, 0.32, 0.34]); box(g, x + ox * 0.45, y + 0.42, z + oz * 0.45, 3.0, 0.08, 0.42, ang, [0.6, 0.6, 0.62]); }
      else { box(g, x, y - 0.2, z, 0.1, 2.8, 0.1, ang, [0.3, 0.32, 0.34]); box(g, x, y + 2.2, z, 0.06, 0.55, 0.55, ang, [0.2, 0.42, 0.7]); }
      exclPush(x, z, 3); CR.block(x, z, 4.6, 2.2, ang); nStop++;
    }
    // the traffic lights at the crossings in the town: a pole behind the barrier, an arm over the road, the lights (no words)
    for (const c of CROSS) {
      if (!c.sig || c.s < 10 || c.s > L - 10) continue;
      const s = c.s - 5, i = T.idx(s), o = bar(i, 1) + 0.8, x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, y = nrGround(x, z), g = scen.get(x, z), ang = T.hd[i];
      cyl(g, x, y - 0.2, z, 0.12, 6.2, 6, [0.5, 0.52, 0.54]);
      const reach = Math.min(o - 0.5, 7), ax = x - T.nx[i] * reach / 2, az = z - T.nz[i] * reach / 2;
      box(g, ax, y + 5.6, az, 0.14, 0.14, reach, ang, [0.5, 0.52, 0.54]);
      const lx = x - T.nx[i] * (reach - 1.2), lz = z - T.nz[i] * (reach - 1.2);
      box(g, lx, y + 5.1, lz, 0.32, 0.42, 1.5, ang, DARK);
      for (let k = 0; k < 3; k++) { const v = (k - 1) * 0.45, px = lx - T.tx[i] * 0.17 + T.nx[i] * v, pz = lz - T.tz[i] * 0.17 + T.nz[i] * v; box(g, px, y + 5.17, pz, 0.04, 0.28, 0.28, ang, [[0.85, 0.12, 0.1], [0.92, 0.66, 0.12], [0.18, 0.75, 0.42]][k]); }
      exclPush(x, z, 2); CR.avoid(x, z, 0.5);
    }

    /* ---- the character of the place (docs/proge/seoul.md, »Krog videza 4«): the round speed signs by OSM's maxspeed (20 on the park's ring road,
       50 on the city street; the shape and the colours by the country's road-sign rules: a white disc, a red rim, black figures) and OSM's
       guideposts and boards within 20 m of the road, plain, without words ---- */
    let nZnak = 0, nKazipot = 0;
    {
      const SEG = { 2: 'abged', 5: 'afgcd', 0: 'abcdef' }, GEO = { a: [0, 0.17, 0.2, 0.055], g: [0, 0, 0.2, 0.055], d: [0, -0.17, 0.2, 0.055], f: [-0.075, 0.085, 0.05, 0.2], b: [0.075, 0.085, 0.05, 0.2], e: [-0.075, -0.085, 0.05, 0.2], c: [0.075, -0.085, 0.05, 0.2] };
      const znak = (s, num) => {
        const i = T.idx(sStart + s), o = bar(i, 1) + 0.7, x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o; if (excluded(x, z)) return;
        const y = nrGround(x, z), g = scen.get(x, z), cy = Math.max(y, T.hy[i]) + 3.3; cyl(g, x, y - 0.2, z, 0.045, cy + 0.42 - y + 0.2, 5, [0.62, 0.64, 0.66]);
        const P = (u, v, d) => [x + T.nx[i] * u - T.tx[i] * d, cy + v, z + T.nz[i] * u - T.tz[i] * d], inn = P(0, 0, 0), NK = 14;
        for (const [rad, d, col] of [[0.45, 0.06, [0.8, 0.1, 0.09]], [0.35, 0.075, [0.95, 0.95, 0.93]], [0.45, -0.05, [0.55, 0.57, 0.59]]]) for (let k = 0; k < NK; k++) { const a = k / NK * TAU, b = (k + 1) / NK * TAU; g.triO(P(0, 0, d), P(Math.cos(a) * rad, Math.sin(a) * rad, d), P(Math.cos(b) * rad, Math.sin(b) * rad, d), col, inn); }
        String(num).split('').forEach((c, k) => { for (const q of SEG[c]) { const [u, v, w, h] = GEO[q], uu = u + (k ? 0.13 : -0.13); g.quadO(P(uu - w / 2, v - h / 2, 0.09), P(uu + w / 2, v - h / 2, 0.09), P(uu + w / 2, v + h / 2, 0.09), P(uu - w / 2, v + h / 2, 0.09), [0.1, 0.1, 0.11], inn); } });
        exclPush(x, z, 1.6); CR.avoid(x, z, 0.4); nZnak++;
      };
      for (const [s, num] of ZNAKI) znak(s, num);
      for (const [px, pz, tabla] of KAZIPOTI) {
        if (nrDist(px, pz) > 24) continue;
        const [x, z] = behind(px, pz, 1.0), i = nrNear(x, z).i; if (i < 0 || excluded(x, z)) continue; const y = nrGround(x, z), g = scen.get(x, z), ang = T.hd[i], LES = [0.42, 0.29, 0.19];
        if (tabla) { for (const u of [-0.75, 0.75]) box(g, x + T.tx[i] * u, y - 0.2, z + T.tz[i] * u, 0.11, 2.2, 0.11, ang, LES); box(g, x, y + 0.85, z, 1.4, 1.0, 0.07, ang, [0.8, 0.78, 0.7], LES); box(g, x, y + 1.98, z, 1.9, 0.1, 0.5, ang, LES, [0.5, 0.36, 0.24]); }
        else { box(g, x, y - 0.2, z, 0.14, 2.75, 0.14, ang, LES, [0.5, 0.36, 0.24]); for (const [k, h] of [[-1, 2.12], [1, 1.8]]) { const a = ang + k * 0.5; box(g, x + Math.cos(a) * k * 0.45, y + h, z + Math.sin(a) * k * 0.45, 0.95, 0.24, 0.06, a, [0.55, 0.39, 0.25]); } }
        exclPush(x, z, 1.6); CR.avoid(x, z, 0.8); nKazipot++;
      }
    }

    /* ---- the buildings (OSM within 250 m): flats and houses of white and pale concrete, beige tile and red-brown brick with rows of windows
       (tex.facade), a plainer ground floor on the shops' fronts by Sowol-ro; flat roofs, gables of dark tiles on the small ones ---- */
    const PAL = [[0.9, 0.89, 0.86], [0.88, 0.84, 0.75], [0.8, 0.8, 0.78], [0.83, 0.77, 0.66], [0.62, 0.38, 0.3], [0.54, 0.4, 0.32], [0.76, 0.79, 0.8], [0.72, 0.68, 0.62], [0.92, 0.91, 0.88]];
    const outOf = new Map(SD.out.map(([k, fl]) => [k, flat2(fl)]));
    const BH = new Map(), BHC = 24;   // the footprints built, hashed (where the trees and the lamps may not stand)
    const bhPush = (pts) => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      for (let a = Math.floor(x0 / BHC); a <= Math.floor(x1 / BHC); a++) for (let b = Math.floor(z0 / BHC); b <= Math.floor(z1 / BHC); b++) { const k = a + ',' + b; let Lc = BH.get(k); if (!Lc) BH.set(k, Lc = []); Lc.push(pts); } };
    const inBld = (x, z) => { const Lc = BH.get(Math.floor(x / BHC) + ',' + Math.floor(z / BHC)); if (!Lc) return false; for (const p of Lc) if (inPoly(p, x, z)) return true; return false; };
    /* a shelter or a viewpoint of the park (OSM: amenity=shelter, tourism=viewpoint, building=roof): open, roofs of dark tiles on red posts, 3.1 m
       over the floor; in bays of 8 m at most, each inside the footprint and level, so that a long one steps down its slope; a wooden floor where
       the ground under a bay is not level. (The sources give its use and its footprint only: the look is an estimate.) */
    const shelter = (g, rg, pts, o) => {
      const c = Math.cos(o.ang), s = Math.sin(o.ang), nb = Math.max(1, Math.round(o.L / 8)), bl = o.L / nb, P = (u, v) => [o.x + c * u - s * v, o.z + s * u + c * v];
      const Q = pts.map(([x, z]) => [(x - o.x) * c + (z - o.z) * s, -(x - o.x) * s + (z - o.z) * c]);
      const across = (u) => { let v0 = 1e9, v1 = -1e9;   // (the footprint's reach across its box at u)
        for (let k = 0; k < Q.length; k++) { const a = Q[k], b = Q[(k + 1) % Q.length]; if (a[0] === b[0] || (a[0] - u) * (b[0] - u) > 0) continue; const v = a[1] + (b[1] - a[1]) * (u - a[0]) / (b[0] - a[0]); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
        return [v0, v1]; };
      let drawn = 0;
      for (let b = 0; b < nb; b++) {
        const ua = -o.L / 2 + bl * b; let w0 = -1e9, w1 = 1e9;
        for (const f of [0.06, 0.5, 0.94]) { const [a, d] = across(ua + bl * f); w0 = Math.max(w0, a); w1 = Math.min(w1, d); }
        if (w1 - w0 < 2.4) continue;
        const nw = Math.max(1, Math.round((w1 - w0) / 8)), bw = (w1 - w0) / nw;
        for (let q = 0; q < nw; q++) {
          const va = w0 + bw * q, nu = Math.max(1, Math.ceil((bl - 0.6) / 4.5)), nv = Math.max(1, Math.ceil((bw - 0.6) / 4.5)), posts = []; let lo = 1e9, hi = -1e9;
          for (let a = 0; a <= nu; a++) for (let d = 0; d <= nv; d++) { if (a > 0 && a < nu && d > 0 && d < nv) continue;
            const [x, z] = P(ua + 0.3 + (bl - 0.6) * a / nu, va + 0.3 + (bw - 0.6) * d / nv), y = nrGround(x, z); posts.push([x, z, y]); lo = Math.min(lo, y); hi = Math.max(hi, y); }
          const [mx, mz] = P(ua + bl / 2, va + bw / 2), yR = hi + 3.1;
          for (const [x, z, y] of posts) box(g, x, y - 0.3, z, 0.2, yR - y + 0.3, 0.2, o.ang, POST);
          if (hi - lo > 0.4) box(g, mx, hi - 0.1, mz, bl, 0.16, bw, o.ang, WOOD, WOODT);
          box(g, mx, yR, mz, bl + 0.3, 0.16, bw + 0.3, o.ang, WOOD, WOOD);
          gable(rg, mx, yR + 0.16, mz, bl + 0.9, bw + 0.9, clamp(bw * 0.16, 0.5, 1.1), o.ang, TILE, WOOD); drawn++;
        }
      }
      if (drawn) nShelter++;   // (only one with a roof standing counts)
    };
    SD.bld.forEach(([bx, bz, Lb, Wb, ang, Hb, kind], n) => {
      if (inMark(bx, bz)) return;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      let pts = outOf.get(n) || [[Lb / 2, Wb / 2], [-Lb / 2, Wb / 2], [-Lb / 2, -Wb / 2], [Lb / 2, -Wb / 2]].map(([a, b]) => [bx + ca * a - sa * b, bz + sa * a + ca * b]);
      // a house that reaches over the race's barriers: cut back along the road, 1.2 m behind the barrier
      let cutB = false;
      for (let it = 0; it < 4 && pts.length > 2; it++) {
        let worst = null;
        for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.ceil(len / 3));
          for (let q = 0; q < m; q++) { const x = a[0] + (b[0] - a[0]) * q / m, z = a[1] + (b[1] - a[1]) * q / m, nn = nrNear(x, z); if (nn.i >= 0 && nn.dd < 1 && (!worst || nn.dd < worst.dd)) worst = { i: nn.i, dd: nn.dd, lat: nn.lat }; } }
        if (!worst) break;
        const i = worst.i, sd = worst.lat >= 0 ? 1 : -1, keep = bar(i, sd) + 1.2, f = (p) => ((p[0] - T.px[i]) * T.nx[i] + (p[1] - T.pz[i]) * T.nz[i]) * sd - keep, o2 = [];
        for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length], fa = f(a), fb = f(b);
          if (fa >= 0) o2.push(a); if ((fa >= 0) !== (fb >= 0)) { const t = fa / (fa - fb); o2.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }
        pts = o2; cutB = true;
      }
      let ar = 0; for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length]; ar += a[0] * b[1] - b[0] * a[1]; }
      if (pts.length < 3 || Math.abs(ar) / 2 < 16 || Lb < 2.5 || Wb < 2.5) return;
      let y0 = 1e9; for (const [cx, cz] of pts) y0 = Math.min(y0, nrGround(cx, cz));
      const hk = crH(bx, bz, 11), area = Lb * Wb, low = kind === 12, small = kind === 4 || area < 45;   // (12: the park's toilets and information centre, one storey)
      if (kind === 11) { const o = outOf.has(n) || cutB ? obb(pts) : { x: bx, z: bz, L: Lb, W: Wb, ang }; shelter(scen.get(bx, bz), roofs.get(bx, bz), pts, o); bhPush(pts); CR.block(o.x, o.z, o.L, o.W, o.ang); exclPush(o.x, o.z, Math.max(o.L, o.W) / 2 + 1.5); nBld++; return; }
      const H = low ? 3.1 + hk * 0.4 : Hb > 3 ? Hb : small ? 4 + hk * 3 : kind === 9 ? 18 + hk * 24 : kind === 5 ? 12 + hk * 14 : kind === 6 ? 12 + hk * 8 : kind === 1 ? 14 : 9 + hk * 6;
      const pi = crH(bx, bz, 12), col = vary(PAL[Math.floor(pi * PAL.length)], R, 0.04), shop = !small && !low && (kind === 5 || nrDist(bx, bz) < 30);
      y0 -= 0.2; wallsOf(facC.get(bx, bz), pts, y0, H, col, 3.4, shop);
      const o = outOf.has(n) || cutB ? obb(pts) : { x: bx, z: bz, L: Lb, W: Wb, ang }, rg = roofs.get(bx, bz);
      if (low) gable(rg, o.x, y0 + H, o.z, o.L + 0.7, o.W + 0.7, Math.min(1.6, o.W * 0.2), o.ang, vary(TILE, R, 0.05), col);
      else if (!small || crH(bx, bz, 15) < 0.4) (nrDist(bx, bz) < 110 ? atticRoof : flatRoof)(rg, pts, y0 + H, crH(bx, bz, 16) < 0.3 && area < 260 ? [0.36, 0.45, 0.38] : [0.4, 0.41, 0.405].map(v => v * (0.86 + crH(bx, bz, 18) * 0.26)));   // (the flat roofs: grey, some small ones painted green, faded)
      else gable(rg, o.x, y0 + H, o.z, o.L + 0.5, o.W + 0.5, Math.min(3.4, o.W * 0.3), o.ang, vary(TILE, R, 0.05), col);
      if (!low && area > 200 && nrDist(bx, bz) < 110) strehaOprema(rg, pts, o, y0 + H);
      bhPush(pts); CR.block(o.x, o.z, o.L, o.W, o.ang); exclPush(o.x, o.z, Math.max(o.L, o.W) / 2 + 1.5); nBld++;
    });
    const facMat = hjCutMat(new THREE.MeshLambertMaterial({ map: tex.facade, vertexColors: true }), cut);
    facC.addTo(root, facMat, true, true);

    /* ---- the other streets within 70 m: asphalt ribbons on the ground (not the tunnels under the hill, nor its paths and steps; cut away
       inside the race's barriers) ---- */
    {
      let nWalk = 0;
      const gs = new Chunks(512), asp = [0.28, 0.28, 0.288], ROBNIK = [0.58, 0.575, 0.55], ploscina = (P) => { let a = 0; for (let i = 0; i < P.length; i++) { const u = P[i], v = P[(i + 1) % P.length]; a += u[0] * v[1] - v[0] * u[1]; } return Math.abs(a) / 2; };
      const naUlici = (x, z, ne) => SD.roads.some(([hw, , wd, brg, fl]) => fl !== ne && !brg && !/foot|path|cycle|steps|pedestrian|track|corridor/.test(hw) && lineDist(flat2(fl), x, z) < (parseFloat(wd) || (hw === 'service' ? 4 : hw === 'residential' ? 5.5 : hw === 'unclassified' ? 6 : 9)) / 2 + 0.1);   // (no kerb across another street)
      // a flat shape laid on the ground: cut along the terrain's own triangles (8 m cells, one diagonal each), so that no crease of the hill comes through it
      const NG = API.NR.G, clip = (P, f) => { const r = []; for (let k = 0; k < P.length; k++) { const a = P[k], b = P[(k + 1) % P.length], u = f(a), v = f(b); if (u >= 0) r.push(a); if ((u > 0 && v < 0) || (u < 0 && v > 0)) { const t = u / (u - v); r.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return r; };
      const drape = (g, P, lift, col) => {
        const X = P.map(p => (p[0] - NG.x0) / NRC), Z = P.map(p => (p[1] - NG.z0) / NRC);
        for (let j = Math.floor(Math.min(...Z)); j <= Math.max(...Z); j++) for (let i = Math.floor(Math.min(...X)); i <= Math.max(...X); i++) {
          let C = X.map((x, k) => [x - i, Z[k] - j]); for (const f of [p => p[0], p => 1 - p[0], p => p[1], p => 1 - p[1]]) if (C.length > 2) C = clip(C, f);
          if (C.length > 2) for (const f of [p => 1 - p[0] - p[1], p => p[0] + p[1] - 1]) {
            const D = clip(C, f).map(p => { const x = NG.x0 + (i + p[0]) * NRC, z = NG.z0 + (j + p[1]) * NRC; return [x, nrGround(x, z) + lift, z]; }), cd = D.map(([x, , z]) => { const k = 0.76 + 0.3 * API.NR.n3(x, z) + 0.2 * API.NR.n4(x * 2.1, z * 2.1); return col.map(v => v * k); });   // (worn, not one flat grey)
            for (let k = 1; k + 1 < D.length; k++) { const [a, b, c] = [D[0], D[k], D[k + 1]]; if (Math.abs((b[0] - a[0]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[0] - a[0])) > 0.002) g.triUp(a, b, c, [cd[0], cd[k], cd[k + 1]]); }
          }
        }
      };
      for (const [hw, lanes, wd, brg, fl] of SD.roads) {
        if (brg || /foot|path|cycle|steps|pedestrian|track|corridor/.test(hw)) continue;
        const pts = flat2(fl), W = (parseFloat(wd) || (hw === 'service' ? 4 : hw === 'residential' ? 5.5 : hw === 'unclassified' ? 6 : 9)) / 2, lift = 0.05 + crH(pts[0][0], pts[0][1], 4) * 0.02;
        for (let k = 0; k + 1 < pts.length; k++) {
          const [ax, az] = pts[k], [bx, bz] = pts[k + 1], len = Math.hypot(bx - ax, bz - az); if (len < 0.2) continue;
          const tx = (bx - ax) / len, tz = (bz - az) / len, nx = -tz * W, nz = tx * W;
          for (let t = 0; t < len; t += 3) { const t1 = Math.min(len, t + 3.2), x0 = ax + tx * t, z0 = az + tz * t, x1 = ax + tx * t1, z1 = az + tz * t1, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
            if (nrDist(mx, mz) > 70) continue; const nn = nrNear(mx, mz); if (nn.i >= 0 && nn.dd < 0.7) continue; const rob = nn.i >= 0 && nn.dd < W + 3; if (naCesti(mx, mz, -1.8)) continue;   // (none on a side road's strip)
            const Q4 = [[x0 + nx, z0 + nz], [x0 - nx, z0 - nz], [x1 - nx, z1 - nz], [x1 + nx, z1 + nz]], cist = (P) => rob ? clip(P, p => nrNear(p[0], p[1]).dd - 0.7) : P, gg = gs.get(mx, mz), A = cist(Q4);   // (cut along the race's barrier, not in steps of 3 m)
            if (A.length > 2 && (A === Q4 || ploscina(A) > 0.35 * ploscina(Q4))) drape(gg, A, lift, asp);
            if (hw !== 'service' && nrDist(mx, mz) < 45) for (const sd of [-1, 1]) {   // (a pale kerb along both edges; its width assumed)
              const e = (x, z, k) => [x + nx * sd * k, z + nz * sd * k], k1 = 1 + 0.28 / W, K = cist([e(x0, z0, 1), e(x1, z1, 1), e(x1, z1, k1), e(x0, z0, k1)]), kx = mx + nx * sd * k1, kz = mz + nz * sd * k1;
              if (K.length > 2 && !(nn.i >= 0 && nn.dd < W + 5) && !naCesti(kx, kz, 0) && !naUlici(kx, kz, fl)) drape(gg, K, lift + 0.03, ROBNIK); } }
        }
      }
      /* the pavements by the city street (OSM footway=sidewalk, ~2650-2708 m right; OSM gives no width: 2.4 m, an assumption): a paler ribbon
         on the ground, none inside the race's barriers or under a building */
      const pav = [0.56, 0.55, 0.525];
      for (const fl of SD.walks || []) { const pts = flat2(fl);
        for (let k = 0; k + 1 < pts.length; k++) {
          const [ax, az] = pts[k], [bx, bz] = pts[k + 1], len = Math.hypot(bx - ax, bz - az); if (len < 0.2) continue;
          const tx = (bx - ax) / len, tz = (bz - az) / len, nx = -tz * 1.2, nz = tx * 1.2;
          for (let t = 0; t < len; t += 3) { const t1 = Math.min(len, t + 3.2), x0 = ax + tx * t, z0 = az + tz * t, x1 = ax + tx * t1, z1 = az + tz * t1, mx = (x0 + x1) / 2, mz = (z0 + z1) / 2;
            if (nrDist(mx, mz) > 70 || inBld(mx, mz)) continue; const nn = nrNear(mx, mz); if (nn.i >= 0 && nn.dd < 1.7) continue;
            const Q4 = [[x0 + nx, z0 + nz], [x0 - nx, z0 - nz], [x1 - nx, z1 - nz], [x1 + nx, z1 + nz]];
            if (Q4.some(p => { const q = nrNear(p[0], p[1]); return q.i >= 0 && q.dd < 0.6; })) continue;   // (none that runs half under the race's verge: a sharp sliver was left)
            { const kp = 0.86 + 0.2 * crH(mx, mz, 461); drape(gs.get(mx, mz), Q4, 0.09, pav.map(v => v * kp)); } exclPush(mx, mz, 2); nWalk++; }   // (kp: the slabs were laid and mended in stretches, each its own grey)
        } }
      const uMat = new THREE.MeshLambertMaterial({ vertexColors: true }); mokro.push(uMat);   // (the streets' own material: the rain darkens them with the ground and the road)
      gs.addTo(root, uMat, false, true); out.walkQuads = nWalk;
    }

    if (API.seRealizem15) API.seRealizem15({ T, scen, out, exclPush, inBld, bar, vergeRow, addM, ownTex, mokro });   // what OSM maps by the road and this world did not draw yet (js/world-realizem15-seoul.js); before the lamps and the trees, which keep clear of it
    const DAN = [];   // the race day's footprints (tents, vans, closures): [x, z, r]; the trees' crowns keep off them, below
    if (World.ext.seoulDan) out.seoulDan = World.ext.seoulDan({ T, scen, CR, exclPush: (x, z, r) => { DAN.push([x, z, r]); exclPush(x, z, r); }, excluded, inBld, bar, nearCross, cross: CROSS, SC, naCesti, sStart, sFin, L });   // the race day by the road (js/world-seoul-dan.js)

    /* ---- the lamps along the road: slim grey posts with an arm over the verge (OSM has none here); on the left in the park, both sides in
       the town ---- */
    {
      const lamp = (g, x, y, z, ax, az) => { cyl(g, x, y - 0.2, z, 0.09, 6.6, 5, [0.4, 0.42, 0.44]); box(g, x + ax * 0.7, y + 6.3, z + az * 0.7, 1.5, 0.1, 0.12, Math.atan2(az, ax), [0.4, 0.42, 0.44]);
        box(g, x + ax * 1.35, y + 6.12, z + az * 1.35, 0.62, 0.16, 0.3, Math.atan2(az, ax), [0.92, 0.9, 0.82], [0.4, 0.42, 0.44]); nLamp++; luci.push([x, y, z, ax, az]); };
      for (let s = 20, k = 0; s < L - 20; s += 34, k++) {
        const i = T.idx(s), town = nrLCf(T.px[i], T.pz[i], 3) > 0.6;
        for (const side of town ? [-1, 1] : [-1]) {
          if (town && side > 0 && k % 2) continue;
          const o = side * (bar(i, side) + 1.0), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;
          if (excluded(x, z) || inBld(x, z) || nearCross(s, 6) || Math.abs(nrGround(x, z) - T.hy[i]) > 3) continue;
          lamp(scen.get(x, z), x, nrGround(x, z), z, -T.nx[i] * side, -T.nz[i] * side); CR.avoid(x, z, 0.4); exclPush(x, z, 1.2);
        }
      }
    }

    /* ---- the trees: the park's woods of red pine and oak (the woods' land cover), the lawns' and the town's
       few; within 250 m, farther than 70 m every other one and cheaper ---- */
    const tMat = new THREE.MeshLambertMaterial({ vertexColors: true }), listT = ownTex(seListTex());
    const ZIMA = { get value() { return out.seasonKey === 'winter' ? 1 : 0; } };   // (winter as Render paints it)
    const WIND = { value: 0 }; out.dyn.wind = WIND;   // the crowns sway a little, each tree in its own rhythm (the higher up, the more)
    tMat.onBeforeCompile = (sh) => {
      sh.uniforms.uWind = WIND; sh.uniforms.uList = { value: listT }; sh.uniforms.uZima = ZIMA;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;\nattribute float aRob;\nvarying vec3 vLp, vLn;\nvarying float vRob, vLst, vGor;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' +
        '#ifdef USE_INSTANCING\nvec3 iPs = ( modelMatrix * instanceMatrix[3] ).xyz; float wPh = iPs.x * 0.07 + iPs.z * 0.05;\n#else\nfloat wPh = 0.0;\n#endif\n' +   // (by its place in the world: the same tree in its chunk and in vidnaDrevesa's mesh)
        'float wK = position.y * position.y * 0.016;\ntransformed.x += wK * sin( uWind * 1.1 + wPh );\ntransformed.z += wK * 0.6 * sin( uWind * 0.83 + wPh * 1.7 );\n' +
        '#ifdef USE_INSTANCING\nvLp = mat3( instanceMatrix ) * position + fract( iPs * 0.37 ) * 9.0;\nvLn = abs( mat3( instanceMatrix ) * objectNormal );\n#else\nvLp = position; vLn = abs( objectNormal );\n#endif')
        // vRob: 0 on the crown's outline as the camera sees it (its normal across the view; a pine's layer by its rim), 1 inside
        .replace('#include <project_vertex>', '#include <project_vertex>\nfloat aR = aRob > 1.5 ? aRob - 2.0 : aRob;\nvRob = aR > 0.0 ? 0.1 + ( 1.0 - aR ) * 1.4 : dot( normalize( transformedNormal ), normalize( - mvPosition.xyz ) );\nvLst = aRob < 0.0 ? 0.0 : aRob > 1.5 ? 2.0 : 1.0; vGor = objectNormal.y;');
      // the leaves: clumps with light tips and dark gaps, one look-up by the face's main direction (in metres on the tree, so that they do not swim in the wind); the bark (not green) is left as it is
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uList;\nuniform float uZima;\nfloat sstepSe( float v ) { return smoothstep( 0.36, 0.56, v ); }\nvarying vec3 vLp, vLn;\nvarying float vRob, vLst, vGor;').replace('#include <color_fragment>', '#include <color_fragment>\n{\n' +
        'vec2 lq = vLn.y > max( vLn.x, vLn.z ) ? vLp.xz : vLn.x > vLn.z ? vLp.zy : vLp.xy;\n' +
        // (WebGL 1 has the derivatives and the look-up at a given level only by extensions, asked for below; without them the plain look-up, its level off only on the few pixels where the direction changes)
        '#if __VERSION__ >= 300 || ( defined( GL_OES_standard_derivatives ) && defined( TEXTURE_LOD_EXT ) )\nvec3 lw = fwidth( vLp );\n' +
        'float ll = log2( max( max( lw.x, max( lw.y, lw.z ) ) * ' + (256 / LIST_M).toFixed(1) + ', 1.0 ) ), lk = texture2DLodEXT( uList, lq / ' + LIST_M.toFixed(1) + ', ll ).r;\n' +
        '#else\nfloat lk = texture2D( uList, lq / ' + LIST_M.toFixed(1) + ' ).r;\n#endif\n' +
        // (the outline in leaves, not in the crown's few straight edges: near it the dark gaps between the clumps are let through)
        // (the leaves by the geometry's mark, vLst, not by their green: the autumn and the snow repaint it, and the crowns then stood as smooth balls)
        'if ( vLst > 0.5 ) {\nif ( vRob < ( 0.82 - lk ) * 0.95 ) discard;\n' +
        // (winter: the oaks have let most leaves go, so the crown is a net of twigs one sees through, grey-brown, with patches of dry leaves that hang on; the pines stay green. Snow on what looks up)
        'if ( uZima > 0.5 ) {\nfloat zs = clamp( vGor, 0.0, 1.0 ), zl = dot( vColor, vec3( 0.333 ) );\n' +
        'if ( vLst < 1.5 ) {\nfloat zd = smoothstep( 0.52, 0.62, texture2D( uList, vLp.xz / ' + (LIST_M * 2.3).toFixed(1) + ' + 0.21 ).r ), za = texture2D( uList, lq * vec2( 0.42, 0.2 ) + 0.13 ).r, zb = texture2D( uList, lq.yx * vec2( 0.3, 0.17 ) + 0.61 ).r;\n' +
        'if ( min( abs( za - 0.5 ), abs( zb - 0.5 ) ) > 0.045 && ( zd < 0.5 || lk < 0.52 ) ) discard;\ndiffuseColor.rgb = mix( vec3( 0.36, 0.315, 0.28 ), vec3( 0.43, 0.3, 0.19 ), zd ) * ( 0.7 + zl * 0.6 ) + vec3( 0.2, 0.21, 0.225 ) * zs * smoothstep( 0.5, 0.66, lk );\n' +
        '} else diffuseColor.rgb = mix( vec3( 0.17, 0.22, 0.15 ) * ( 0.7 + zl * 0.6 ), vec3( 0.8, 0.84, 0.88 ), 0.75 * zs * smoothstep( 0.5, 0.68, lk ) );\n}\n' +
        // (the boughs: the same picture three times as big, so that a crown is made of lit clumps and shaded hollows, not one smooth ball; the lit ones a little warmer)
        'float lg = sstepSe( texture2D( uList, lq / ' + (LIST_M * 3.1).toFixed(1) + ' + 0.37, 1.0 ).r );\ndiffuseColor.rgb *= ( 0.4 + lk * 1.2 ) * ( 0.74 + 0.5 * lg ) * vec3( 0.96 + 0.1 * lg, 1.0, 1.04 - 0.14 * lg );\n} else if ( uZima > 0.5 ) diffuseColor.rgb = vec3( 0.3, 0.26, 0.225 ) * ( 0.55 + dot( vColor, vec3( 0.333 ) ) * 0.7 );\n}');
    };
    tMat.extensions = { derivatives: true, shaderTextureLOD: true };
    tMat.customProgramCacheKey = () => 'seTreeListje6';
    const TK = [new IChunks(seTreeGeo(0), tMat, 384), new IChunks(seTreeGeo(1), tMat, 192)];
    const TF = [new IChunks(seTreeGeo(3), tMat, 384), new IChunks(seTreeGeo(4), tMat, 384), new IChunks(seTreeGeo(5), tMat, 320)];   // (the third: the crowns beyond 45 m and the shrubs)
    let nTrees = 0;
    const KOS_MIN = 80, KOS_BORI = 15;   // (strniKose: a chunk of at most so many trees; the near pines, which cast shadows: joined up to 80 they took the dry day at 1675 m over 900 thousand corners)
    const TG = new Set(), tgK = (x, z) => Math.floor(x / 3) + ',' + Math.floor(z / 3);
    const CRW = [0.32, 0.32, 0, 0.29, 0.36, 0.36];   // (each kind's crown radius in its width; no kind 2)
    const KROSNJA = [[0.98, 1, 1], [1.05, 1.0, 0.9], [1.07, 0.98, 0.84], [0.74, 0.86, 0.94], [0.98, 1.02, 0.99]];   // (the crowns' own greens, measured on open photographs of Seoul's hills, darker and duller than a lawn: the oaks' middle, fresh, olive and deep one; the pines' cooler one)
    const plant = (sp, x, z, hgt, wid, c) => { TG.add(tgK(x, z)); const y = nrGround(x, z) - 0.1, rot = crH(x, z, 21) * TAU;
      if (sp >= 3) TF[sp - 3].add(x, y, z, rot, wid, hgt, c); else TK[sp].add(x, y, z, rot, wid, hgt, c); nrShade(x, z, wid * CRW[sp], sp === 0 || sp === 3 ? 0.8 : 1); nTrees++; };
    const noTree = (x, z) => excluded(x, z) || inBld(x, z) || inMark(x, z);
    // no tree on another street's asphalt (a side road's strip, and the OSM streets drawn as ribbons above: half the width + 0.8 m, where the ribbon is drawn), and by the
    // road no crown over a race-day tent or van (danFit: the crown radius that stays off them)
    const STR = []; for (const [hw, , wd, brg, fl] of SD.roads) { if (brg || /foot|path|cycle|steps|pedestrian|track|corridor/.test(hw)) continue; const W = (parseFloat(wd) || (hw === 'service' ? 4 : hw === 'residential' ? 5.5 : hw === 'unclassified' ? 6 : 9)) / 2; for (let k = 0; k + 3 < fl.length; k += 2) STR.push([fl[k], fl[k + 1], fl[k + 2], fl[k + 3], W]); }
    const onStreet = (x, z) => { if (naCesti(x, z, 0.8)) return true; for (const [ax, az, bx, bz, W] of STR) { const m = W + 0.8; if (x < Math.min(ax, bx) - m || x > Math.max(ax, bx) + m || z < Math.min(az, bz) - m || z > Math.max(az, bz) + m) continue;
      const ux = bx - ax, uz = bz - az, t = clamp(((x - ax) * ux + (z - az) * uz) / (ux * ux + uz * uz || 1), 0, 1), px = ax + ux * t, pz = az + uz * t; if (Math.hypot(x - px, z - pz) >= m || nrDist(px, pz) > 70) continue;
      const nn = nrNear(px, pz); if (nn.i >= 0 && nn.dd < W + 0.5) continue; return true; } return false; };
    const GINKO = [], obGinku = (x, z) => GINKO.some(e => Math.hypot(e[0] - x, e[1] - z) < 5);   // (the wood's trees keep off the row)
    // no trunk on a walkers' path: the pieces as drawn (out.seSteze: half the width + 0.25 m) and OSM's own lines, also where the game draws no path (half the width + 0.3 m, at least
    // 1.3 m), and e more: how far the trunk's foot reaches from the tree's own point, a tenth of its width. A tree in the way steps aside to the nearer edge; mimo gives its place, or null when it has none there
    const PES = new Map(), pesP = (ax, az, bx, bz, m) => { const e = [ax, az, bx, bz, m]; m += 3; for (let i = Math.floor((Math.min(ax, bx) - m) / 16); i <= Math.floor((Math.max(ax, bx) + m) / 16); i++) for (let j = Math.floor((Math.min(az, bz) - m) / 16); j <= Math.floor((Math.max(az, bz) + m) / 16); j++) { const k = i + ',' + j; if (PES.has(k)) PES.get(k).push(e); else PES.set(k, [e]); } };
    for (const [ax, az, bx, bz, W] of out.seSteze || []) pesP(ax, az, bx, bz, W + 0.25);
    for (const [hw, , wd, brg, fl] of SD.roads) if (+brg !== 2 && /^(footway|path|steps|pedestrian)$/.test(hw)) for (let k = 0; k + 3 < fl.length; k += 2) pesP(fl[k], fl[k + 1], fl[k + 2], fl[k + 3], Math.max(1.3, (parseFloat(wd) || 1.8) / 2 + 0.3));
    const naStezi = (x, z, o) => { let naj = null, g = 0; for (const e of PES.get(Math.floor(x / 16) + ',' + Math.floor(z / 16)) || []) { const ux = e[2] - e[0], uz = e[3] - e[1], t = clamp(((x - e[0]) * ux + (z - e[1]) * uz) / (ux * ux + uz * uz || 1), 0, 1), dx = x - e[0] - ux * t, dz = z - e[1] - uz * t, d = Math.hypot(dx, dz); if (e[4] + o - d > g) { g = e[4] + o - d; const l = Math.hypot(ux, uz) || 1; naj = d > 0.05 ? [dx / d, dz / d, g] : [-uz / l, ux / l, g]; } } return naj; };
    const mimo = (x, z, o) => { for (let k = 0; k < 4; k++) { const e = naStezi(x, z, o); if (!e) return [x, z]; x += e[0] * (e[2] + 0.02); z += e[1] * (e[2] + 0.02); } return naStezi(x, z, o) ? null : [x, z]; };
    const danFit = (x, z, rad) => { let r = rad; for (const e of DAN) { const d = Math.hypot(x - e[0], z - e[1]) - e[2]; if (d < r) r = d; } return r; };
    // the glades of the animals and the things (World.life, js/world-zivali.js, finds them after the build): [metres after the start, side, metres beyond the
    // barrier]. The slopes' shrubs stay off them and the trees round them are the full ones: with shrubs there the magpies and the picnic tables found no room
    const JASE = [[96, 1, 8], [304, -1, 14], [822, -1, 12], [944, -1, 18], [1050, -1, 12], [1312, 1, 19], [1404, 1, 19], [1486, -1, 12], [1602, 1, 12], [1873, -1, 9], [1995, -1, 14], [2117, -1, 18], [2441, -1, 18], [2517, -1, 10], [2595, -1, 9]]
      .map(([m, side, b]) => { const i = clamp(Math.round((m + sStart) / ds), 0, N - 1), o = side * ((side > 0 ? T.br : T.bl)[i] + b); return [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o]; });
    const jasa = (x, z, r) => JASE.some(e => Math.hypot(e[0] - x, e[1] - z) < r);
    {   // the ginkgoes along the town's through street, a row on each side where there is room between the paths, the streets and the houses, upright and of a lighter, yellower green than the hill's oaks. The city lists this street
      // as a row of ginkgoes (docs/proge/seoul.md, »Krog 16«); it leaves the track at 2904 m, and for the side street from there to the finish no source names the trees, so the row ends there. Their 9 m apart, height and tint are assumed.
      // Behind the pavement, the crown on its own side of the barrier
      const nGinko0 = nTrees;
      for (const side of [-1, 1]) for (let s = sStart + 2681; s < sStart + 2904; s += 9) {
        const f = s / ds, i = Math.floor(f); if (nearCross(s, 7)) continue;
        const b = side > 0 ? T.br[i] : T.bl[i], h = 9 + crH(i, side, 431) * 1.8, w = 6 + crH(i, side, 432) * 1.4, v = 0.94 + crH(i, side, 433) * 0.14;
        for (const d of [3, 4, 5, 6]) {   // (the first free place: on the left the pavement runs behind the barrier)
          const o = side * (b + d), x = lerp(T.px[i], T.px[Math.min(N - 1, i + 1)], f - i) + T.nx[i] * o, z = lerp(T.pz[i], T.pz[Math.min(N - 1, i + 1)], f - i) + T.nz[i] * o;
          if (nrDist(x, z) < 2.4 || noTree(x, z) || onStreet(x, z) || naStezi(x, z, w * 0.1) || danFit(x, z, 9) < w * CRW[1]) continue;
          plant(1, x, z, h, w, [1.3 * v, 1.22 * v, 0.72 * v]); GINKO.push([x, z]); break;
        }
      }
      out.ginko = nTrees - nGinko0;
    }
    {   // the woods: where and how tall by the canopy model (SD.chm: 16 m cells, the trees' height and their share of the cell); mostly broadleaves, 15 % pines
      const vecDreves = !!API.LOD && API.LOD.tier > 0;
      const Lt = NRC * NRT, seen = new Set(), CH = SD.chm, chb = CH ? atob(CH.b64) : '';
      const canopy = (x, z) => { const i = Math.floor((x - CH.x0) / CH.cell), j = Math.floor((z - CH.z0) / CH.cell); return i < 0 || j < 0 || i >= CH.nx || j >= CH.nz ? 0 : chb.charCodeAt(j * CH.nx + i); };
      // (far: the sparser wood beyond 70 m; lahko: from 26 m on the light crown, from 45 m the lightest, without a cast shadow, for the phone's sake: in the rain the full ones went over the 900 thousand vertices)
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za + 2; zz < za + Lt; zz += 4) for (let xx = xa + 2; xx < xa + Lt; xx += 4) {
          const rd = nrDist(xx, zz); if (rd > 250) continue;
          const far = rd > 70, vJasi = jasa(xx, zz, 13); let lahko = far || rd > 26 && !vJasi; const h1 = crH(xx, zz, 81), cl = nrLC(xx, zz);
          const cb = cl === 1 ? canopy(xx, zz) : 0, cov = (cb & 7) / 7, ch = cb >> 3;
          const p = cl === 1 ? (rd > 130 ? 0.18 : far ? 0.26 : 0.62) * (cb ? clamp(cov * 1.15, 0.12, 1) : far ? 0 : 0.12) : cl === 2 ? (far ? 0 : 0.1) : cl === 0 ? (far ? 0.04 : 0.1 + API.nrEdge(xx, zz) * 0.4) : (far ? 0 : 0.025);
          // (vec: where the canopy model has the cell closed, 5/7 or more of it, the free places between the trees get one too, a light crown without a cast shadow; not in the glades, not on NIZKA)
          const vec = vecDreves && !vJasi && rd <= 130 && cov >= 0.7 && h1 >= p; if (vec ? h1 >= p + (far ? 0.16 : 0.24) : h1 >= p) continue; if (vec) lahko = true;
          const pine = crH(xx, zz, 84) < 0.15, hq = crH(xx, zz, 85), ht = cl === 1 ? clamp((ch || 3) * 1.1 * (0.8 + hq * 0.4), 4, 24) : 0;
          // (0.17: the low wood's crowns are up to 1.6 times as wide; the oaks beyond 45 m have no trunk)
          const mz = mimo(xx + (crH(xx, zz, 82) - 0.5) * 3.2, zz + (crH(xx, zz, 83) - 0.5) * 3.2, pine || rd <= 45 ? Math.min(2.5, (ht || 13 + hq * 8) * (!pine && ht && ht < 13 && !far ? 0.17 : pine && far ? 0.12 : 0.106)) : 0); if (!mz) continue; const [x, z] = mz;
          let capH = 99, capW = 99, low = false;   // (by the road a tree's crown stays on its side of the barrier: no taller than 9 m + 0.7 m per metre from it, no wider than 3 m + 1.4 m per metre; the canopy model's 16 m cells do not tell the wood's edge from the road)
          if (!far) { const nn = nrNear(x, z); if (nn.i >= 0 && (nn.dd < 2.6 || (nn.dd < 6 && (vec || h1 > p * 0.5)))) continue; if (nn.i >= 0) { capH = 9 + nn.dd * 0.7; capW = 3 + nn.dd * 1.4; const s = nn.i * ds - sStart; low = nn.lat > 0 && s > 2180 && s < 2420; } }   // (low: the low wood on the right at ~2200-2400 m, its crowns wider: the user's choice)
          const k = tgK(x, z); if (seen.has(k) || TG.has(k) || noTree(x, z) || !far && (onStreet(x, z) || obGinku(x, z))) continue; seen.add(k);
          const cv = 0.88 + crH(xx, zz, 86) * 0.24, tn = KROSNJA[pine ? 4 : crH(xx, zz, 88) < 0.42 ? 0 : 1 + Math.floor(crH(xx, zz, 89) * 2.999)], c = [cv * tn[0], cv * tn[1], cv * tn[2]];
          if (!far && DAN.length) { const sp = pine ? 0 : 1, r0 = 4 * CRW[sp], rr = danFit(x, z, 9); if (rr < r0) continue; if (rr < 9) capW = Math.min(capW, rr / CRW[sp]); }
          const sir = rd > 130 ? 1.4 : far ? 1.18 : 1;   // (beyond 70 m fewer and broader crowns, beyond 130 m half as many: as closed a wood, fewer vertices; a pine there a round crown in its own green; what they save pays for the shrubs)
          if (pine && rd <= 130) { const hgt = Math.min(capH, ht || 13 + hq * 8); plant(lahko ? 3 : 0, x, z, hgt, Math.min(capW, hgt * (lahko ? 1.0 : 0.9) * sir), c); }
          else { const hgt = Math.min(capH, ht || (11 + hq * 7) * (far ? 1.08 : 1)); plant(lahko && rd > 45 ? 5 : lahko ? 4 : 1, x, z, hgt, Math.min(capW, hgt * (0.86 + crH(xx, zz, 87) * 0.2) * (low ? lerp(1.6, 1, sstep(8, 13, hgt)) : 1) * sir), c); }
        }
      }
    }
    // a tree chunk of only a few trees joins its nearest neighbour of the same kind: the same trees, one draw fewer wherever both are seen (at night in a full field two places were at 304 draws). Its key goes among
    // the thinned-out ones (gone), so that the numbers World draws for the names stay the same and nothing seeded after it moves
    const strniKose = (t, m) => { const sr = (L) => { let a = 0, b = 0; for (let k = 0; k < L.length; k += 9) { a += L[k]; b += L[k + 2]; } return [a / L.length * 9, b / L.length * 9]; };
      for (const k of [...t.map.keys()].sort((a, b) => t.map.get(a).length - t.map.get(b).length)) { const L = t.map.get(k); if (L.length > m * 9) break;
        const [kx, kz] = k.split(',').map(Number), c = sr(L); let naj = null, d0 = Infinity;
        for (let dx = -1; dx <= 1; dx++) for (let dz = -1; dz <= 1; dz++) { const q = (kx + dx) + ',' + (kz + dz), M = q !== k && t.map.get(q); if (!M) continue; const e = sr(M), d = Math.hypot(e[0] - c[0], e[1] - c[1]); if (d < d0) { d0 = d; naj = M; } }
        if (naj) { for (const v of L) naj.push(v); t.map.delete(k); (t.gone || (t.gone = new Set())).add(k); } } };
    strniKose(TK[0], KOS_BORI); for (const t of [TK[1], TF[0]]) strniKose(t, KOS_MIN);
    for (const t of TK) t.addTo(root, true);
    { const n0 = root.children.length; TF[0].addTo(root, false); for (let k = n0; k < root.children.length; k++) delete root.children[k].userData.th; }   // (the light pines from 26 m on: no cast shadow, as the other light crowns)

    /* ---- OSM's other walls by the road (within 60 m): low stone walls, retaining walls, hedges, railings ---- */
    for (const [k, fl] of SD.walls) {
      if (k === 4 || k === 5) continue;
      const pts = flat2(fl);
      for (let q = 0; q + 1 < pts.length; q++) {
        const [ax, az] = pts[q], [bx, bz] = pts[q + 1], len0 = Math.hypot(bx - ax, bz - az); if (len0 < 0.6) continue;
        const cx = (ax + bx) / 2, cz = (az + bz) / 2, inRoad = (x, z) => { const nn = nrNear(x, z); return nn.i >= 0 && nn.dd < 1.2; }; if (inRoad(cx, cz) || nrDist(cx, cz) > 60) continue;
        const ux = (bx - ax) / len0, uz = (bz - az) / len0, reach = (sg) => { for (let d = 0.5; d < len0 / 2; d += 0.5) if (inRoad(cx + ux * sg * d, cz + uz * sg * d)) return d - 0.5; return inRoad(cx + ux * sg * len0 / 2, cz + uz * sg * len0 / 2) ? Math.max(0, len0 / 2 - 0.5) : len0 / 2; };
        const r0 = reach(-1), r1 = reach(1), whole = r0 + r1 >= len0 - 1e-9, len = whole ? len0 : r0 + r1, mx = whole ? cx : cx + ux * (r1 - r0) / 2, mz = whole ? cz : cz + uz * (r1 - r0) / 2; if (len < 0.6) continue;   // (cut back where an end reaches over the race's barriers)
        const y = nrGround(mx, mz), ang = Math.atan2(bz - az, bx - ax), g = scen.get(mx, mz);
        if (k === 2) box(g, mx, y - 0.2, mz, len + 0.3, 1.4, 1.0, ang, vary([0.26, 0.36, 0.2], R, 0.08), [0.3, 0.42, 0.22], true);
        else if (k === 3) box(g, mx, y, mz, len + 0.1, 1.2, 0.08, ang, [0.3, 0.32, 0.33], null, true);
        else { const col = vary(STONED, R, 0.05), n = Math.max(1, Math.round(len / 3)), tall = SD.walls.some(w => w[0] === 0 && w[2] >= 8 && lineDist(flat2(w[1]), mx, mz) < 4); if (tall) continue;   // (the high face and its parapet: with the city wall above)
          for (let j = 0; j < n; j++) { const t = (j + 0.5) / n - 0.5, px = mx + ux * len * t, pz = mz + uz * len * t; box(scen.get(px, pz), px, nrGround(px, pz) - 0.6, pz, len / n + 0.2, 1.8, 0.6, ang, col, STONE, true); } }   // (in short pieces, each on its own ground)
      }
    }

    /* ---- the city beyond the corridor: its blocks (the surface model, 300 m to 1.5 km out) in whites and greys; the ground beyond the
       terrain tiles (200 m cells, +-4 km: the opened surface model, the river down at its water) ---- */
    let nTower = 0;
    {
      const F = SD.far, bin = atob(F.b64), n = F.n, H = (i, j) => F.lo + bin.charCodeAt(clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)) * F.step;
      const farH = (x, z) => { const fx = (x - F.x0) / F.cell - 0.5, fz = (z - F.z0) / F.cell - 0.5, i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j; return (H(i, j) * (1 - u) + H(i + 1, j) * u) * (1 - v) + (H(i, j + 1) * (1 - u) + H(i + 1, j + 1) * u) * v; };
      const inG = (x, z) => x > G.x0 + 8 && z > G.z0 + 8 && x < G.x0 + (G.nx - 2) * NRC && z < G.z0 + (G.nz - 2) * NRC;
      const tc = new Chunks(512), TCOL = [[0.84, 0.84, 0.82], [0.74, 0.76, 0.78], [0.8, 0.77, 0.7], [0.9, 0.89, 0.87], [0.66, 0.68, 0.7]];
      for (const [x, z, h, w] of SD.towers) {
        const y = inG(x, z) ? nrGround(x, z) : farH(x, z), col = vary(TCOL[Math.floor(crH(x, z, 51) * TCOL.length)], R, 0.04), ang = crH(x, z, 52) * 0.5 - 0.25;
        box(tc.get(x, z), x, y - 3, z, w, h + 3, w * (0.6 + crH(x, z, 53) * 0.4), ang, col.map(v => v * 0.62), col, true); nTower++;
      }
      tc.addTo(root, matV, false, false);
      const gf = new GB(), colF = (hh, x, z) => { const k = 0.88 + crH(Math.floor(x / 400), Math.floor(z / 400), 3) * 0.14, t = clamp((hh - 10) / 120, 0, 1); return [lerp(0.6, 0.36, t) * k, lerp(0.6, 0.44, t) * k, lerp(0.57, 0.3, t) * k]; };
      const inner = (x, z) => inG(x, z) && nrDist(x, z) < 520;
      for (let j = 0; j + 1 < n; j++) for (let i = 0; i + 1 < n; i++) {
        const x = F.x0 + (i + 1) * F.cell, z = F.z0 + (j + 1) * F.cell; if (inner(x, z) || nrFarCut(x, z, F.cell)) continue;   // (none beyond any camera's reach: World.nrFarCut)
        const q = (a, b) => { const xx = F.x0 + (a + 0.5) * F.cell, zz = F.z0 + (b + 0.5) * F.cell, hv = H(a, b); return [xx, hv <= F.lo + 1.01 ? RIVER - 3 : hv - (inner(xx, zz) ? 14 : 0.5), zz]; };
        const A = q(i, j), B2 = q(i + 1, j), C = q(i + 1, j + 1), Dd = q(i, j + 1);
        gf.quadUp(A, Dd, C, B2, [colF(A[1], A[0], A[2]), colF(Dd[1], Dd[0], Dd[2]), colF(C[1], C[0], C[2]), colF(B2[1], B2[0], B2[2])]);
      }
      const fm = addM(gf, matV); if (fm) fm.castShadow = false;
      const wg = new THREE.PlaneGeometry(F.n * F.cell, F.n * F.cell, 1, 1).rotateX(-Math.PI / 2), wm = new THREE.Mesh(wg, new THREE.MeshLambertMaterial({ color: 0x5f7a80 }));   // (the Han, far out)
      wm.position.set(F.x0 + F.n * F.cell / 2, RIVER, F.z0 + F.n * F.cell / 2); wm.matrixAutoUpdate = false; wm.updateMatrix(); root.add(wm);
    }

    /* ---- the horizon (SD.ring, Riverside's rsFar): the mountains round the city's basin beyond the fog (Bukhansan's granite tops and
       Dobongsan to the north, Bugaksan and Inwangsan nearer, Gwanaksan and Cheonggyesan to the south, Achasan to the east), the city's
       skyline between them in its haze ---- */
    let nFar = 0;
    if (SD.ring && API.rsFar) {
      const F = SD.ring, cls = atob(F.cls), NA = F.na, win = opts.season === 'winter';
      const HAZE = [0.76, 0.8, 0.85], CITY = [0.6, 0.62, 0.64], HILL = [0.25, 0.32, 0.22], TOP = [0.58, 0.57, 0.54];
      const seFarCol = (h, d, a) => {
        const k = Math.max(0, F.r.indexOf(d)), c0 = cls.charCodeAt(k * NA + (a % NA));
        let c = c0 === 0 ? CITY : c0 === 2 && h > 560 ? TOP : HILL;
        if (win && c0 === 2) c = c.map((v, i) => lerp(v, [0.93, 0.94, 0.96][i], sstep(560, 720, h) * 0.7));   // (the snow in the gullies of the granite in winter)
        const f = (1 - Math.exp(-d / 15000)) * 0.88;   // (the haze over the basin: the far ranges pale, the near hills dark)
        return c.map((v, i) => lerp(v, HAZE[i], f));
      };
      let hm = 0; for (let i = 0; i < N; i++) hm += T.hy[i];
      out.dyn.far = API.rsFar(root, F, 'summer', hm / N + 6, seFarCol); nFar = 1;   // (World.update: no car, back where it was built)
    }

    /* ---- the terrain tiles and the verges ---- */
    let nTiles = 0;
    {
      const grp = new THREE.Group(); root.add(grp); out.ground = grp;
      for (let k = 0; k < tiles.length; k += 3) { const m = new THREE.Mesh(nrTileGeo(tiles[k], tiles[k + 1], tiles[k + 2] === 1 ? 1 : 4), gMat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m); nTiles++; }
      /* the asphalt's edge as on a park road in a town: a concrete gutter, a low granite kerb of 2 m stones (each its own grey, lowered at the
         zebra crossings, open at the side roads' mouths), behind it the ground itself, trodden and gritty by the kerb.
         All in the verges' own mesh (no more draws) ---- */
      const GRIT = [0.72, 0.7, 0.66], GUT = [0.8, 0.8, 0.78], uvG = (p) => [p[0] / 14, -p[2] / 14], LIST = [0.45, 0.375, 0.25], LISTM = [0.56, 0.44, 0.22];
      /* the woods by the road, as the open photographs show them (docs/proge/seoul.md, »Krog videza 2«): old leaves on the verge and in the gutter,
         and a dense low row of shrubs right behind the fence or the walkers' path. listje: how much of a wood stands behind the barrier, 0..1 ---- */
      const listje = [new Float32Array(N), new Float32Array(N)];
      for (let i = 0; i < N; i++) for (const side of [-1, 1]) { const p = Pt(i, side * (bar(i, side) + 7), 0); listje[side > 0 ? 1 : 0][i] = nrLCf(p[0], p[2], 1) * (1 - nrLCf(p[0], p[2], 3)); }
      const SUHA = [0.5, 0.445, 0.31], GRM = [[0.165, 0.25, 0.125], [0.2, 0.285, 0.135], [0.235, 0.3, 0.15], [0.18, 0.24, 0.14]]; const GRM2 = [...GRM, [0.205, 0.27, 0.135], [0.185, 0.255, 0.13]]; let nGrm = 0; const grmP = [], OAK = [0.185, 0.27, 0.142];   // (GRM2: the slopes' growth: two more, paler greens; browner ones looked like flat stones)
      // a shrub: a light oak's crown of its own size sunk into the ground, among the light trees (their leaves, their outline, no draws of its own; r0, h0: the size the animals and the things keep off, so that they stay where they were)
      const grm = (x, z, r, h, rot, col, r0 = r, h0 = h) => { if (!naStezi(x, z, r * 0.5)) { TF[2].add(x, nrGround(x, z) - 0.86 * h, z, rot, r / 0.36, 2.05 * h, col.map((v, k) => v / OAK[k])); nGrm++; }   // (none on a walkers' path; its place still keeps the animals off, so they stay where they were)
        for (let k = 0; k < 3; k++) { const a = rot + (k + 0.25) / 3 * TAU; grmP.push(x + Math.cos(a) * r0 * 0.53, nrGround(x, z) + h0 * 0.85, z + Math.sin(a) * r0 * 0.53); } };
      // the town's streets, from 2677 m on: between the kerb and the barrier a pavement of grey blocks, not the park's grass (pavements on both sides by OpenStreetMap on the street's next stretch and by the city's news; the tone assumed)
      const TLAK = [0.555, 0.565, 0.57], tlak = (i, k) => (k < 1 || k > 5 ? 0 : sstep(2674, 2680, i * ds - sStart) * (k === 5 ? 0.85 : 1)), tlakT = (i, side, k) => (0.95 + 0.08 * crH(i >> 1, side * k, 461)) * (k === 4 ? 0.8 : k === 5 ? 0.9 : 1);
      const rowV = (gv, f, side, pts, cols, gol) => { const P5 = pts.map(([o, h]) => PtF(f, side * o, h)), C5 = cols.slice(), U5 = P5.map((p, k) => gol ? [TLAK_U + f * ds, 60 + pts[k][0]] : uvG(p)); if (side < 0) { P5.reverse(); C5.reverse(); U5.reverse(); } return gv.row(P5, C5, U5); };   // (gol: the pavement, with slabs instead of the ground's tufts and leaves: tlakovci)
      for (let c0 = 0; c0 < N - 1; c0 += RC) {
        const gv = new RB(true), pv = [-1, -1], c1 = Math.min(c0 + RC, N - 1);
        for (let i = c0; i <= c1; i++) {
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, vr = vergeRow(i, side), w = vr[0][0], om = Math.min(w + 0.5 + 0.45 + 0.35 * crH(i, side, 403), (w + 0.5 + vr[2][0]) / 2 + 0.2, vr[2][0] - 0.03), os = Math.max(om + 0.02, vr[2][0] - 0.75); vr.splice(2, 0, [om, vergeAt(i, side, om)], [os, vergeAt(i, side, os)]);
            const cols = vr.map(([o, h], k) => { const p = Pt(i, side * o, h), c = API.nrGCol(p[0], p[2]).slice(), t = k <= 1 ? 0.5 : k === 2 ? 0.12 + 0.2 * crH(i, side, 404) : k === 3 ? 0.16 : k === 4 ? 0.2 : 0, sn = k === 4 ? 0.6 : k === 5 ? 0.72 : 1, u = k ? listje[si][i] * [0, 0.12, 0.2, 0.3, 0.42, 0.6, 0.5][k] * (0.55 + 0.45 * crH(i >> 1, side * k, 407)) : 0; const nv = API.NR.n4(p[0] * 1.7 + 13, p[2] * 1.7), su = k > 1 ? 0.34 * sstep(0.45, 0.8, nv) : 0, kv = k > 1 ? 0.94 + 0.1 * crH(i >> 1, side * k, 415) : 1; return c.map((v, q) => lerp(lerp(lerp(lerp(v, SUHA[q], su), GRIT[q], t), LIST[q], u) * sn * kv, TLAK[q] * tlakT(i, side, k), tlak(i, k))); });   // (sn: the soft shade at the barrier's foot; su, kv: worn dry grass in patches and an uneven tone, not one olive band)
            const gol = tlak(i, 1) > 0.5, prej = gol && i > c0 && !(tlak(i - 1, 1) > 0.5), rv = rowV(gv, i, side, vr, cols, gol && !prej);   // (prej: the first row of the pavement twice, the ground's uv towards the grass, the slabs' from it on)
            if (pv[si] >= 0) gv.link(pv[si], rv, 0, 6); pv[si] = prej ? rowV(gv, i, side, vr, cols, true) : rv;
          }
        }
        for (const side of [-1, 1]) for (const run of tek(side > 0 ? 1 : 0, 2, c0, c1)) for (let q = 0; q + 1 < run.length; q++) {
          const fa = run[q], fb = run[q + 1], k = Math.floor(fa), t = 0.66 + 0.22 * crH(k, side, 405), st = [t, t * 0.995, t * 0.97], fc = st.map(v => v * 0.72), lg = listje[side > 0 ? 1 : 0][k] * sstep(0.35, 0.9, crH(k >> 1, side, 408)) * 0.75, gt = GUT.map((v, m) => lerp(v * (0.72 + 0.08 * crH(k >> 1, side, 406)), LISTM[m], lg));
          const strip = (f0, f1, pts, cols) => { const at = (f, m) => rowV(gv, f, side, pts(wAtF(f), nearCross(f * ds, 2.6) ? 0.055 : 0.125), cols.map(c => c.map(v => v * m))); const u = at(f0, 1), v = at(f1, 1); gv.link(u, v, 0, cols.length - 1); };
          strip(fa, fb, (w) => [[w - 0.03, 0.022], [w + 0.3, 0.04]], [gt, gt.map(v => v * 0.86)]);
          strip(fa, fb, (w, h) => [[w + 0.3, 0.03], [w + 0.32, h]], [fc, fc]);
          strip(fa, fb - 0.026, (w, h) => [[w + 0.32, h], [w + 0.5, h + 0.004]], [st, st]);   // (its back is never seen from the road)
        }
        for (const side of [-1, 1]) for (let s = c0 * ds; s < c1 * ds; s += 2.5) {   // (the shrubs: none before a mouth, a crossing, a path, a tent or a lamp)
          const i = Math.min(N - 1, Math.round(s / ds)), li = listje[side > 0 ? 1 : 0][i], h1 = crH(s, side, 409), h2 = crH(s, side, 410); if (h1 > li * 0.86 || nearCross(s, 12) || crH(Math.floor((s + 3 * h2) / 12), side, 412) < 0.34) continue;   // (in groups with gaps, not a row on a string)
          const r = 0.62 + 0.85 * crH(s, side, 411);
          for (let o = bar(i, side) + 0.9 + r; o < bar(i, side) + 6.5; o += 0.8) { const oo = o + crH(s, side, 413) * 1.7, x = T.px[i] + T.nx[i] * side * oo, z = T.pz[i] + T.nz[i] * side * oo;
            if (noTree(x, z) || onStreet(x, z) || noTree(x - T.nx[i] * side * (r + 0.35), z - T.nz[i] * side * (r + 0.35)) || danFit(x, z, r) < r || Math.abs(nrGround(x, z) - T.hy[i]) > 3.5) continue;
            if (nrNear(x, z).dd < 0.7 + r) break; grm(x, z, r, 0.7 + 0.5 * h2, h1 * TAU, GRM[Math.floor(h2 * 4)]); break; }
        }
        for (const side of [-1, 1]) for (let s = c0 * ds + 0.5; s < c1 * ds; s += 1.2) {   // (undergrowth on the nearest part of the slopes, 3-17 m behind the barrier, where the chase camera sees the ground between the trunks)
          const h1 = crH(s, side, 451), i = Math.min(N - 1, Math.round(s / ds)), li = listje[side > 0 ? 1 : 0][i]; if (h1 > 0.42 * li) continue;
          const h2 = crH(s, side, 452), h3 = crH(s, side, 453), oo = bar(i, side) + 3 + 14 * h3, x = T.px[i] + T.nx[i] * side * oo, z = T.pz[i] + T.nz[i] * side * oo, r = 0.45 + 0.8 * h2;
          if (API.NR.n4(x, z) < 0.36 || nrLCf(x, z, 1) < 0.4 || nrLCf(x, z, 3) > 0.15 || noTree(x, z) || onStreet(x, z) || danFit(x, z, r) < r || nearCross(s, 12) || nrNear(x, z).dd < 2 + r || jasa(x, z, 11 + r)) continue;
          grm(x, z, r, r * (0.55 + 0.35 * crH(s, side, 454)), h2 * TAU, GRM2[Math.floor(crH(s, side, 455) * 6)], r, 0.3 + 0.5 * crH(s, side, 454));
        }
        for (const side of [-1, 1]) for (let s = c0 * ds; s < c1 * ds; s += 1.6) {   // (low growth further up and down the slopes, in groups by the ground's own noise; a wide shrub is also a taller one, or it lies there as a flat pad)
          const i = Math.min(N - 1, Math.round(s / ds)), h1 = crH(s, side, 441), h2 = crH(s, side, 442), oo = bar(i, side) + 8 + 34 * h1 * (0.4 + 0.6 * h1), x = T.px[i] + T.nx[i] * side * oo, z = T.pz[i] + T.nz[i] * side * oo, r0 = 0.7 + 1.0 * h2, r = 0.6 + 0.55 * h2;
          if (API.NR.n3(x, z) < 0.3 || nrLCf(x, z, 1) + nrLCf(x, z, 2) < 0.2 || nrLCf(x, z, 3) > 0.15 || noTree(x, z) || onStreet(x, z) || danFit(x, z, r0) < r0 || nearCross(s, 12) || nrNear(x, z).dd < 4 || jasa(x, z, 11 + r0)) continue;
          grm(x, z, r, r * (0.55 + 0.35 * crH(s, side, 443)), h1 * TAU, GRM2[Math.floor(crH(s, side, 444) * 6)], r0, 0.35 + 0.65 * crH(s, side, 443));
        }
        for (const side of [-1, 1]) for (let s = c0 * ds + 9; s < c1 * ds - 2; s += 28) {   // (the gutter's drains: a pale collar, a dark grate, two bars; none at a mouth or a crossing)
          const s0 = s + crH(s, side, 431) * 9; if (s0 > c1 * ds - 2 || nearCross(s0, 5) || !tek(side > 0 ? 1 : 0, 2, c0, c1).some(r => r[0] * ds < s0 - 1 && r[r.length - 1] * ds > s0 + 1)) continue;
          const pl = (ha, d0, d1, h, c) => { const at = (t) => { const f = (s0 + t) / ds, w = wAtF(f); return rowV(gv, f, side, [[w + d0, h], [w + d1, h + 0.008]], [c, c]); }; gv.link(at(ha[0]), at(ha[1]), 0, 1); };
          pl([-0.5, 0.5], -0.02, 0.3, 0.052, [0.62, 0.61, 0.58]); pl([-0.4, 0.4], 0.03, 0.27, 0.06, [0.09, 0.09, 0.1]); for (const t of [-0.16, 0.12]) pl([t, t + 0.05], 0.03, 0.27, 0.066, [0.4, 0.4, 0.42]);
        }
        for (const [u, v, c] of drobno.get(c0)) gv.link(gv.row(u, c, u.map(uvG)), gv.row(v, c, v.map(uvG)), 0, u.length - 1);
        if (SC) SC.robovi(gv, c0, Math.min(c0 + RC, N - 1), API.nrGCol);   // (the side roads' shoulders out to the ground)
        poCesti(addM(gv, gMat));
      }
      out.grmovje = nGrm; root.userData.brezSkal = { P: grmP }; { const n0 = root.children.length; strniKose(TF[1], KOS_MIN); TF[1].addTo(root, false); TF[2].addTo(root, false); for (let k = n0; k < root.children.length; k++) delete root.children[k].userData.th; }   // (the light oaks with the shrubs among them; brezSkal: the shrubs' ground is taken, so that World.life puts no animal or thing into one)
      if (SC) {   // (the side roads' strips and the orange posts across their openings; no paint without a row of the country's markings in CRTE)
        const sMat = aMat.clone();
        for (const g of SC.asfalt(RB, API.nrGCol)) { const m = addM(g, sMat); if (m) m.userData.stranska = 1; }
        nPost = SC.predmeti(World.cesta.CRTE['Južna Koreja'] ? (x, z) => scen.get(x, z) : (x, z) => { const g = scen.get(x, z); return { quadO: (...a) => g.quadO(...a), triO: (...a) => g.triO(...a), quadUp() {}, triUp() {} }; }); out.stebricki = SC.stebricki;
      }
    }

    /* ---- the rain (Render's applyRoad, dyn.wet): water in the gutter and shallow puddles on the trodden verge, both off the asphalt (an open road
       has none of the race's puddles, so nothing on it may look like one); the ground darkens with the road by a fifth ---- */
    {
      const grp = new THREE.Group(), vMat = new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4 }); grp.name = 'puddles'; grp.visible = false; root.add(grp);
      const NEBO = [0.52, 0.56, 0.6], TEMNA = [0.12, 0.115, 0.1], VODA = [0.2, 0.212, 0.22];   // (VODA: a puddle on the verge: mostly the dark ground under it, only a little of the sky)
      for (let c0 = 0; c0 < N - 1; c0 += RC * 2) {
        const g = new RB(false, true), c1 = Math.min(c0 + RC * 2, N - 1), v4 = (c, a) => [c[0], c[1], c[2], a];
        for (const side of [-1, 1]) {
          for (const run of tek(side > 0 ? 1 : 0, 2, c0, c1)) { let p = -1;
            for (const f of run) { const w = wAtF(f), k = Math.floor(f), a = 0.35 + 0.6 * sstep(0.3, 0.75, crH(k >> 2, side, 421) * 0.6 + crH(k, side, 422) * 0.4), P3 = [PtF(f, side * (w - 0.12), 0.03), PtF(f, side * (w + 0.06), 0.04), PtF(f, side * (w + 0.3), 0.05)], C3 = [v4(NEBO, 0), v4(NEBO, a), v4(TEMNA, a * 0.6)]; if (side < 0) { P3.reverse(); C3.reverse(); }
              const q = g.row(P3, C3); if (p >= 0) g.link(p, q, 0, 2); p = q; } }
          for (let s = c0 * ds + 5; s < c1 * ds - 5; s += 9) {
            const h = crH(s, side, 423), i = Math.min(N - 1, Math.round(s / ds)), w = T.wAt(i), b = bar(i, side), wide = b - w - 0.5; if (h > 0.4 || wide < 1.5 || nearCross(s, 6)) continue;
            const hw = Math.min(0.95, wide * 0.3) * (0.7 + h * 0.5), hl = hw * (1.25 + crH(s, side, 424) * 1.1), d = lerp(w + 0.7 + hw, b - 0.35 - hw, crH(s, side, 425)), n = 14, at = (q, m) => { const a = q / n * TAU, k = m * (0.74 + 0.42 * crH((s + q) >> 1, side, 426)), ca = Math.cos(a), sa = Math.sin(a), o = d + (sa * (1 - 0.3 * h * (1 + ca)) + 0.3 * ca * (h - 0.3)) * hw * k, f = clamp((s + ca * hl * k) / ds, 0, N - 1); return PtF(f, side * o, vergeAt(Math.round(f), side, o) + 0.03); };
            if (SC && naCesti(T.px[i] + T.nx[i] * side * d, T.pz[i] + T.nz[i] * side * d, hl)) continue;
            const ctr = PtF(s / ds, side * d, vergeAt(i, side, d) + 0.035), I = [], O = []; for (let q = 0; q < n; q++) { I.push(at(q, 0.86)); O.push(at(q, 1.2)); }
            const r0 = g.row([ctr, ...I, ...O], [v4(VODA, 0.62), ...I.map(() => v4(VODA, 0.5)), ...O.map(() => v4(TEMNA, 0))]);
            for (let q = 0; q < n; q++) { const m = (q + 1) % n, T3 = [[0, 1 + q, 1 + m], [1 + q, 1 + n + q, 1 + n + m], [1 + q, 1 + n + m, 1 + m]]; for (const [a, e, c] of T3) { if (side > 0) g.I.push(r0 + a, r0 + c, r0 + e); else g.I.push(r0 + a, r0 + e, r0 + c); } }
          }
        }
        if (g.I.length) { const m = new THREE.Mesh(g.geometry(), vMat); m.matrixAutoUpdate = false; m.updateMatrix(); m.receiveShadow = true; m.renderOrder = 1; grp.add(m); }
      }
      const nop = { setScalar() {}, setHex() {} }, tla = [gMat, ...mokro]; out.dyn.mokraTla = tla; for (const m of tla) m.userData.dry = m.color.clone();
      out.dyn.wet = { puddles: grp, road: { color: nop, specular: nop }, ground: { color: { setScalar: (v) => { for (const m of tla) m.color.copy(m.userData.dry || m.color).multiplyScalar(v); } } }, base: { sh: 0, sp: 0 } };
    }

    const krpe = mehkeKrpe(root, gMat, scen, (i) => T.wAt(i), redAt, noTree, (x, z) => { const n = nrNear(x, z); return n.i >= 0 && n.dd < 0.3 && n.i * ds - sStart > 2677; });
    try { if (World.ext.seoulRob) World.ext.seoulRob({ scen: krpe.scen, noTree, nearCross, out }); } finally { const km = krpe.konec(); out.podrast = krpe.st; if (km) { km.userData.dry = km.color.clone(); out.dyn.mokraTla.push(km); } }   // (the forest floor by the road: js/world-realizem-bt.js)
    G.col = G.cov = P.edge = null;   // (build only)
    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    scen.addTo(sceneryGroup, matV, true, true);
    crowdFinish(CR, root, out);
    out.stats = { tiles: nTiles, trees: nTrees, buildings: nBld, landmarks: nMark, wall: Math.round(nWall), wallHigh: Math.round(nWallHi), shelters: nShelter, walks: out.walkQuads, lamps: nLamp, stops: nStop, znaki: nZnak, kazipoti: nKazipot, towers: nTower, fans: nFans, far: nFar };   // (read by the tests)
    if (SC) Object.assign(out.stats, { stranske: SC.n, stebricki: nPost });
    zdruzi([root, sceneryGroup], 3200, 190); zdruzi([out.ground], 1600, 370); senceNoc(root, out); if (API.LOD && API.LOD.tier > 0) API.ownRnd(() => vidnaDrevesa(root, tMat));
    nocneLuci(root, out, luci, (x, z) => {   // (the ground one sees at x, z: the asphalt, the verge up to the barrier, the terrain)
      const n = nrNear(x, z), i = n.i; if (i < 0) return nrGround(x, z) + 0.12;
      const o = Math.abs(n.lat), sd = n.lat >= 0 ? 1 : -1, f = clamp(i + ((x - T.px[i]) * T.tx[i] + (z - T.pz[i]) * T.tz[i]) / ds, 0, N - 1); if (o > bar(i, sd) + 0.4) return nrGround(x, z) + 0.12;
      return PtF(f, sd * o, o <= T.wAt(i) ? 0.07 : Math.max(0, vergeAt(i, sd, o)) + 0.09)[1];
    });
    return out;
  }

  /* a big mesh along the road whose sphere holds the camera is drawn whole, also what lies behind it. Its faces are put in the order of the road (stretches
     of 24 m, in each the order they had), and of the row only the part from the first to the last stretch in the picture is drawn: no draw more, the picture the same */
  function poCesti(m) {
    const g = m.geometry, I = g.index.array, P = g.attributes.position.array, n = I.length / 3, B = new Map(), F = new THREE.Frustum(), M4 = new THREE.Matrix4(), S = [], O = new (I.constructor)(I.length); let o = 0;
    for (let t = 0; t < n; t++) { const a = I[t * 3] * 3, q = nrNear(P[a], P[a + 2]).i, k = q < 0 ? 1e6 : Math.floor(q * T.ds / 24); let L = B.get(k); if (!L) B.set(k, L = []); L.push(t); }
    for (const k of [...B.keys()].sort((a, b) => a - b)) {
      const b = new THREE.Box3(), v = new THREE.Vector3(), o0 = o; for (const t of B.get(k)) for (let j = 0; j < 3; j++) { const i = I[t * 3 + j]; O[o++] = i; b.expandByPoint(v.fromArray(P, i * 3)); }
      S.push([b.getBoundingSphere(new THREE.Sphere()), o0, o]);
    }
    if (S.length < 2) return;
    I.set(O);
    m.onBeforeRender = (r, s, cam) => { F.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); let a = -1, b = 0; for (const e of S) if (F.intersectsSphere(e[0])) { if (a < 0) a = e[1]; b = e[2]; } g.setDrawRange(Math.max(a, 0), a < 0 ? 0 : b - a); };
  }

  /* the small still meshes of one look joined to a neighbour: a piece of a few hundred corners costs a whole draw (and another one in the shadow pass).
     A piece with at most max drawn corners goes to the one with which it takes the least room, if the two together reach no farther than R metres round
     their middle or hardly farther than the bigger one did; two small ones that each reach farther than R by themselves, up to 3 R. Nothing in the picture changes, only the number of draws; what is out of sight is still left out */
  function zdruzi(kje, max, R) {
    const M = new Map(), E = new THREE.Matrix4(), nOf = (g) => g.index ? g.index.count : g.attributes.position.count;
    for (const p of kje) for (const m of p.children) {
      const g = m.geometry, t = m.material; if (!m.isMesh || m.isInstancedMesh || !g || !t || Array.isArray(t) || t.transparent || m.name || m.renderOrder || m.children.length || !m.visible || !m.frustumCulled || Object.keys(m.userData).length || g.groups.length || g.drawRange.count !== Infinity) continue;
      m.updateMatrix(); if (!nOf(g) || !m.matrix.equals(E) || Object.keys(g.attributes).some(a => g.attributes[a].noSeason)) continue;
      const k = [p.id, t.uuid, m.castShadow, m.receiveShadow, !!g.index, Object.keys(g.attributes).sort().map(a => a + g.attributes[a].itemSize)].join('|');
      let L = M.get(k); if (!L) M.set(k, L = []); L.push({ n: nOf(g), b: (g.boundingSphere || (g.computeBoundingSphere(), g.boundingSphere)).clone(), L: [m] });
    }
    const skupaj = (a, b) => { const d = a.center.distanceTo(b.center); return d + b.radius <= a.radius ? a.radius : d + a.radius <= b.radius ? b.radius : (d + a.radius + b.radius) / 2; };
    for (const Q of M.values()) {
      for (let k = 0; k < Q.length;) {   // (the smallest first; one joined goes back into the row)
        Q.sort((a, b) => a.n - b.n); const a = Q[k]; if (a.n > max) break;
        let bi = -1, br = 1e9; for (let q = 0; q < Q.length; q++) if (q !== k) { const r = skupaj(a.b, Q[q].b); if (r < br && r <= Math.max(Math.min(a.b.radius, Q[q].b.radius) > R && a.n + Q[q].n <= max + 1000 ? 3 * R : R, 1.08 * Math.max(a.b.radius, Q[q].b.radius))) { br = r; bi = q; } }
        if (bi < 0) { k++; continue; }
        const b = Q[bi], d = b.b.center.clone().sub(a.b.center), l = d.length(); if (br > a.b.radius && br > b.b.radius) a.b.center.addScaledVector(d, (br - a.b.radius) / (l || 1)); else if (b.b.radius >= br) a.b.center.copy(b.b.center);
        a.b.radius = br; a.n += b.n; a.L.push(...b.L); Q.splice(bi, 1); k = 0;
      }
      for (const { L } of Q) {
        if (L.length < 2) continue;
        const g = new THREE.BufferGeometry(), a0 = L[0].geometry.attributes, nv = L.reduce((s, m) => s + m.geometry.attributes.position.count, 0);
        for (const a in a0) { const z = a0[a].itemSize, A = new Float32Array(nv * z); let o = 0; for (const m of L) { const q = m.geometry.attributes[a]; A.set(q.array, o); o += q.count * z; } g.setAttribute(a, new THREE.BufferAttribute(A, z)); }
        if (L[0].geometry.index) { const I = []; let o = 0; for (const m of L) { for (const i of m.geometry.index.array) I.push(i + o); o += m.geometry.attributes.position.count; } g.setIndex(I); }
        g.computeBoundingSphere(); const v = L[0], par = v.parent; for (const m of L) { par.remove(m); m.geometry.dispose(); }
        const m = new THREE.Mesh(g, v.material); m.castShadow = v.castShadow; m.receiveShadow = v.receiveShadow; m.matrixAutoUpdate = false; par.add(m);
      }
    }
  }

  /* at night the moon is a fifth of a light: the shadows of the hill's trees, walls and houses cannot be told from the dark ground (the shade under the crowns
     is in the ground's own colours), yet each is drawn once more for them. From full night on only the cars cast theirs; at dusk and by day all of them do */
  function senceNoc(root, out) {
    const prev = out.nightK; let L = null;
    out.nightK = (k) => { if (prev) prev(k); const n = k > 0.95; if (n === !!L) return;
      if (n) { L = []; root.traverse(m => { if (m.isMesh && m.castShadow) { L.push(m); m.castShadow = false; } }); } else { for (const m of L) m.castShadow = true; L = null; } };
  }

  /* the trees in the picture in one mesh a kind instead of one a chunk (above NIZKA): the chunks stay (their places, the cull, the season's colours), but those
     that cast no shadow (the light crowns always, at night all: senceNoc) go on a layer no camera draws, and their trees that this camera can see are written
     into the kind's one mesh. The same trees, the same shapes: up to 14 draws fewer, and what stands beside the picture is left out tree by tree. The lists
     hold for a camera up to MOVE m and TURN on from where they were made. (An LOD object, the root's first: three.js asks it before what comes after it,
     for every camera that draws the world) */
  function vidnaDrevesa(root, mat) {
    const OFF = 29, MOVE = 2, TURN = 0.04, PAD = MOVE + 1, K = new Map(), Q = [];
    for (const m of root.children) if (m.isInstancedMesh && m.material === mat && m.instanceColor) { const a = m.geometry.attributes.position; let L = K.get(a); if (!L) K.set(a, L = []); L.push(m); }
    for (const src of K.values()) {
      const b = src[0].geometry, g = new THREE.BufferGeometry(); for (const a in b.attributes) g.setAttribute(a, b.attributes[a]); if (b.index) g.setIndex(b.index); g.computeBoundingSphere();
      const im = new THREE.InstancedMesh(g, mat, src.reduce((s, m) => s + m.count, 0)); im.setColorAt(0, new THREE.Color(1, 1, 1)); im.instanceColor.noSeason = true;
      for (const a of [im.instanceMatrix, im.instanceColor]) a.setUsage(THREE.DynamicDrawUsage);
      im.name = 'seoul drevesa'; im.userData.poKameri = true; im.frustumCulled = im.matrixAutoUpdate = im.castShadow = im.visible = false; im.receiveShadow = true; im.count = 0; root.add(im);
      Q.push({ src, im, y: g.boundingSphere.center.y, r: g.boundingSphere.radius });
    }
    if (!Q.length) return;
    const F = new THREE.Frustum(), M4 = new THREE.Matrix4(), S = new THREE.Vector3(), p = new THREE.Vector3(), d = new THREE.Vector3(), p0 = new THREE.Vector3(1e9, 0, 0), d0 = new THREE.Vector3(), last = [];
    const fill = (cam) => {
      const P = F.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)).planes, out = (x, y, z, r) => { for (const q of P) if (q.normal.x * x + q.normal.y * y + q.normal.z * z + q.constant < -r) return true; return false; };
      for (const { src, im, y: cy, r } of Q) {
        const A = im.instanceMatrix.array, C = im.instanceColor.array; let n = 0;
        for (const m of src) {
          if (m.castShadow || !(m.visible || m.userData.ov)) continue; const b = m.geometry.boundingSphere, ox = m.position.x, oz = m.position.z; S.copy(b.center).add(m.position); if (out(S.x, S.y, S.z, b.radius + PAD + (S.distanceTo(p) + b.radius) * TURN)) continue;
          const e = m.instanceMatrix.array, c = m.instanceColor.array;
          for (let i = 0, a = 0; i < m.count; i++, a += 16) {
            const sy = e[a + 5], w = Math.max(sy, Math.hypot(e[a], e[a + 2])), x = e[a + 12] + ox, y = e[a + 13], z = e[a + 14] + oz; if (out(x, y + cy * sy, z, r * w + PAD + Math.hypot(x - p.x, y - p.y, z - p.z) * TURN)) continue;
            const o = n * 16; for (let q = 0; q < 16; q++) A[o + q] = e[a + q]; A[o + 12] = x; A[o + 14] = z; for (let q = 0; q < 3; q++) C[n * 3 + q] = c[i * 3 + q]; n++;
          }
        }
        im.count = n; im.visible = n > 0; for (const [a, k] of [[im.instanceMatrix, 16], [im.instanceColor, 3]]) { a.updateRange.offset = 0; a.updateRange.count = n * k; if (n) a.needsUpdate = true; }
      }
    };
    const h = new THREE.Object3D(); h.name = 'seoul pogled'; h.isLOD = true; h.levels = []; h.autoUpdate = true; h.matrixAutoUpdate = false;
    h.update = (cam) => {
      let k = 0, ch = false; const is = (v) => { if (last[k] !== v) { last[k] = v; ch = true; } k++; };
      for (const { src } of Q) for (const m of src) { is((m.visible || m.userData.ov ? 1 : 0) + (m.castShadow ? 2 : 0)); is(m.instanceColor.version); m.layers.mask = m.castShadow ? 1 : 1 << OFF; }
      const e = cam.projectionMatrix.elements; for (const q of [0, 5, 8, 9]) is(e[q]); p.setFromMatrixPosition(cam.matrixWorld); d.set(-cam.matrixWorld.elements[8], -cam.matrixWorld.elements[9], -cam.matrixWorld.elements[10]); is(Math.round(cam.matrixWorld.elements[1] * 40));
      if (!ch && p.distanceTo(p0) < MOVE && d.dot(d0) > 1 - TURN * TURN / 2) return; p0.copy(p); d0.copy(d); fill(cam); };
    root.add(h); root.children.unshift(root.children.pop());
  }

  /* the lamps in the evening: a warm pool on the ground under each head and the lit head itself, one additive mesh for the whole road (one
     call), built when it first gets dark (Render: world.nightK, 0 by day, 1 at night); no real light, so nothing else changes */
  function nocneLuci(root, out, luci, tla) {
    const uK = { value: 0 }, prev = out.nightK; let mesh = null;
    const build = () => {
      const P = [], C = [], O = [], I = [], V = (p, c, ox, oy) => { P.push(...p); C.push(...c); O.push(ox || 0, oy || 0); return P.length / 3 - 1; }, NS = 8, NO = 8, WARM = [1, 0.8, 0.52];
      for (const [x, y, z, ax, az] of luci) {
        const cx = x + ax * 3.4, cz = z + az * 3.4, RS = 11, RO = 8.5, r0 = P.length / 3;   // (the pool: longer along the road than across it)
        for (let a = 0; a <= NS; a++) for (let b = 0; b <= NO; b++) { const u = a / NS * 2 - 1, w = b / NO * 2 - 1, d = Math.hypot(u, w), f = Math.max(0, 1 - d * d), k = 0.34 * f * f, px = cx - az * u * RS + ax * w * RO, pz = cz + ax * u * RS + az * w * RO; V([px, tla(px, pz), pz], WARM.map(v => v * k)); }
        for (let a = 0; a < NS; a++) for (let b = 0; b < NO; b++) { const p = r0 + a * (NO + 1) + b; I.push(p, p + 1, p + NO + 1, p + 1, p + NO + 2, p + NO + 1); }
        const h = [x + ax * 1.35, y + 6.1, z + az * 1.35], m = V(h, [1, 0.9, 0.7]), n = 8, A = [], B = [];
        for (let q = 0; q < n; q++) { const t = q / n * TAU, c = Math.cos(t), s = Math.sin(t); A.push(V(h, [0.62, 0.48, 0.3], c * 0.26, s * 0.2)); B.push(V(h, [0, 0, 0], c * 1.1, s)); }
        for (let q = 0; q < n; q++) { const e = (q + 1) % n; I.push(m, A[q], A[e], A[q], B[q], B[e], A[q], B[e], A[e]); }
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); g.setAttribute('off', new THREE.Float32BufferAttribute(O, 2)); g.setIndex(I);
      mesh = new THREE.Mesh(g, new THREE.ShaderMaterial({ uniforms: { uK }, transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -4,
        vertexShader: 'attribute vec3 color; attribute vec2 off; varying vec3 vC; void main(){ vec4 q = modelViewMatrix * vec4( position, 1.0 ); q.xy += off; vC = color * ( 1.0 - smoothstep( 120.0, 480.0, -q.z ) ); gl_Position = projectionMatrix * q; }',
        fragmentShader: 'uniform float uK; varying vec3 vC; void main(){ gl_FragColor = vec4( vC * uK, 1.0 ); }' }));
      // of the lamps, which stand in the order of the road, only the row from the first to the last one that can be seen is drawn: not farther than 480 m (there
      // the shader has let them fade out) and not behind the camera
      const nI = I.length / luci.length, IZ = 14, q = new THREE.Vector3();
      mesh.onBeforeRender = (r, s, cam) => { const e = cam.matrixWorldInverse; let a = -1, b = -1; for (let k = 0; k < luci.length; k++) { const L = luci[k]; q.set(L[0] + L[3] * 3.4, L[1], L[2] + L[4] * 3.4).applyMatrix4(e); if (q.z < IZ && q.z > -480 - IZ) { if (a < 0) a = k; b = k; } } g.setDrawRange(a < 0 ? 0 : a * nI, a < 0 ? 0 : (b + 1 - a) * nI); };
      mesh.name = 'nocneLuci'; mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; mesh.renderOrder = 2; root.add(mesh); mesh.updateMatrixWorld(true);
    };
    out.nightK = (k) => { if (prev) prev(k); uK.value = k; if (k > 0.02 && !mesh) build(); if (mesh) mesh.visible = k > 0.02; };
  }

  /* the town pavement's slabs, 0.6 x 0.3 m in a running bond along the road: drawn by the ground's own shader where the uv is the pavement's
     (TLAK_U + metres along the road, metres across it; the terrain's uv stay far under it), each slab in a tone of its own, the joints and the tones fading as
     they get smaller than a pixel. No texture, no call (a clone of the material has no slabs) */
  const TLAK_U = 1000;
  function tlakovci(m) {
    m.extensions = { derivatives: true };   // (WebGL 1)
    m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', [
      'vec2 tkM = vUv - vec2( ' + TLAK_U + '.0, 0.0 ); vec2 tkQ = vec2( tkM.x / 0.6, tkM.y / 0.3 ); vec2 tkW = max( fwidth( tkQ ), vec2( 1e-4 ) );',
      'if ( tkM.x > -500.0 ) {',
      '  tkQ.x += 0.5 * mod( floor( tkQ.y ), 2.0 );',
      '  vec2 tkI = floor( tkQ ), tkD = 0.5 - abs( fract( tkQ ) - 0.5 ), tkJ = vec2( 0.014, 0.028 );',
      '  vec2 tkL = ( 1.0 - smoothstep( tkJ, tkJ + tkW, tkD ) ) * min( vec2( 1.0 ), 2.0 * tkJ / tkW );',
      '  float tkF = 1.0 - smoothstep( 0.35, 1.1, max( tkW.x, tkW.y ) ), tkT = fract( sin( dot( mod( tkI, 211.0 ), vec2( 12.9898, 78.233 ) ) ) * 43758.5453 );',
      '  vec3 tkS = mapTexelToLinear( texture2D( map, tkM * vec2( 0.031, 0.043 ) ) ).rgb;',   // (stains: the ground's own mottle, large)
      '  diffuseColor.rgb *= ( 0.8 + ( tkS.g - 0.78 ) * 0.7 ) * ( 1.0 + 0.2 * ( tkT - 0.5 ) * tkF ) * ( 1.0 - 0.42 * max( tkL.x, tkL.y ) );',
      '} else {', '#include <map_fragment>', '}'].join('\n')); };
    m.customProgramCacheKey = () => 'seoul-tlak'; return m;
  }

  /* the city wall in the evening: lamps at its foot wash it warm from below, weaker with the height, a little brighter every 8 m or so (the city had them put up
     on Namsan about 2008-2009: docs/proge/seoul.md, »Krog 17«; their strength and tone assumed). In the wall's own shader: no light, no call */
  function zidPonoci(m, out) {
    const uZk = { value: 0 }, prev = out.nightK; out.nightK = (k) => { if (prev) prev(k); uZk.value = k; };
    m.onBeforeCompile = (sh) => { sh.uniforms.uZk = uZk;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float nog; varying float vNog;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvNog = nog;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uZk; varying float vNog;')
        .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * vec3( 1.0, 0.7, 0.4 ) * ( uZk * 1.25 * exp( -0.27 * max( vNog, 0.0 ) ) * ( 0.72 + 0.28 * cos( 6.2832 * vUv.x ) ) );'); };
    m.customProgramCacheKey = () => 'seoul-zid';
  }

  World.ext.seoul = (scene, tex, opts) => buildSeoul(scene, tex, opts);
})();
