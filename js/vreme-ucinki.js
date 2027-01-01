// The weather's effects on a road over 10 km on »Changing« (VremeUrnik; game.js vremeStep calls step each time the race moves on, reset at a
// new race; docs/vprasanja.md, vreme-nad-10km, chosen A):
//  - snow on the road in three depths (sneg1 a dusting, the road shows through; sneg2 a layer; sneg3 deep) with the tyre tracks of the cars
//    before: two grey bands of packed snow on the racing line (the wheels of the left and right side), the snow light between them and
//    beside them, thinner at the edges. A mesh over the race's road in pieces (ROWS: only the ones in view are drawn), made hidden at the
//    start of such a race (prep), not in the frame the snow or hail begins; its opacity follows the depth and the piece's strength (it comes and goes with the snow). A dusting is white along both edges and thin
//    where the cars drive (LAY), a little patchy; hail lies on the road as white stones (no tracks): their grain is the mesh's alphaMap.
//    A layer and deep snow hide the road's centre line (a strip of the mesh over it, its alpha raised by the depth: COVER); a dusting
//    and hail leave it showing through, as the road.
//    The ground beside the road is white too, lightly, as long as the road (TLA; only with VremeUrnik.VIDEZ.tla, off until the user confirms it)
//  - hail: a crack in the top-left of the screen at the first hail that stays to the end of the race (a canvas over the game, drawn once).
// The grip of it: VremeUrnik.grip (game.js, Race.cold.gk)
(function (root) {
  'use strict';
  const DEPTH = [0, 0.42, 0.74, 0.94], HAIL = 0.62;   // the mesh's opacity by the snow's depth, the hail's
  const COVER = [0, 0.3, 0.97, 1], MID = 0.4;   // the snow's opacity over the centre line by its depth; the strip's half width, m
  // the alpha by the depth (0: hail) at a place on the road's width, times the mesh's opacity: outside the road, at its edge, half way in, beside
  // the line, on a track, between the tracks; the centre line's strip is COVER's
  const LAY = [[0, 0, 0, 0], [0.8, 2, 0.8, 0.8], [1, 1.5, 0.95, 1], [1, 0.75, 1, 1], [0.9, 0.4, 0.9, 0.9], [1, 0.65, 1, 1]], STRIP = 6, TILE = 2.4;   // (TILE: the grain's tile, m)
  const TLA = [0, 0.55, 0.8, 0.95];   // the white of the ground beside the road by the snow's depth (js/world-sneg.js DAY)
  const VR = 14, ROWS = 96;   // the vertices of a row across the road; the rows of a piece
  let mesh = null, crack = null, cracked = false, covered = -1, grains = null;   // (mesh: the group of the pieces)
  function cover(M, d, at) {   // the grain and the alphas for the depth d: a few pieces a step, the one with the row `at` (the car's) first, then on ahead
    const P = M.children, mid = d > 0 ? COVER[d] / DEPTH[d] : 1; M.userData.m.alphaMap = grains[d > 1 ? 2 : d]; covered = d;
    for (let j = 0, k = 4; j < P.length && k; j++) { const p = P[(Math.floor(at / ROWS) + j) % P.length], K = p.userData.kind, c = p.geometry.attributes.color; if (p.userData.d === d) continue;
      for (let v = 0; v < K.length; v++) c.setW(v, K[v] === STRIP ? mid : LAY[K[v]][d]);
      c.needsUpdate = true; p.userData.d = d; k--; }
  }
  function show(on) { if (mesh.visible !== on) { mesh.visible = on; for (const p of mesh.children) p.visible = on; } }   // (the pieces too: render.js warmStep sends the hidden ones last)
  function stale(T, world, scene) { if (mesh && (mesh.userData.T !== T || mesh.userData.world !== world)) { scene.remove(mesh); for (const p of mesh.children) p.geometry.dispose(); mesh.userData.m.dispose(); mesh = null; } }   // (another road's or world's)
  function grain(k) {   // the alpha map's tile: 0 the hail's stones, 1 a dusting's patches, 2 a layer: even
    const THREE = root.THREE, n = k > 1 ? 2 : 256, c = document.createElement('canvas'), x = c.getContext('2d'); c.width = c.height = n;
    let sd = 11 + k; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647, g = v => 'rgb(' + v + ',' + v + ',' + v + ')';
    x.fillStyle = g(k > 1 ? 255 : k ? 214 : 34); x.fillRect(0, 0, n, n);
    const dot = (r, f) => { const X = rnd() * n, Y = rnd() * n; x.fillStyle = f; for (const a of [-n, 0, n]) for (const b of [-n, 0, n]) if (X + a > -r && X + a < n + r && Y + b > -r && Y + b < n + r) { x.beginPath(); x.arc(X + a, Y + b, r, 0, 7); x.fill(); } };
    if (k === 0) for (let i = 0; i < 620; i++) dot(1.6 + 2.2 * rnd(), g(215 + Math.floor(40 * rnd())));
    if (k === 1) for (let i = 0; i < 1500; i++) { const v = rnd() < 0.5 ? 90 : 255; dot(1.5 + 7 * rnd() * rnd(), 'rgba(' + v + ',' + v + ',' + v + ',0.35)'); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }
  function lie(world, k) { const S = world && world.sneg; if (S && S.plan) S.k = k; }   // the snow on the ground beside the road, 0..1
  function reset() {
    const R = typeof Render !== 'undefined' ? Render : root.Render; lie(R && R.world, 0);
    cracked = false; if (crack) crack.style.display = 'none';
    if (mesh) show(false);
  }
  function build(T, world, scene) {
    const THREE = root.THREE, N = T.N, st = Math.max(1, Math.ceil(N / 6000)), n = Math.ceil(N / st) + (T.open ? 0 : 1);
    const S = [1, 0.97, 1.0], R = [0.56, 0.58, 0.62];   // the snow (a little blue in it), the tracks' packed snow
    const pos = [], col = [], uv = [], idx = [], kind = [], bk = { dy: 0, sl: 0 };
    if (!grains) grains = [0, 1, 2].map(grain);
    for (let j = 0; j < n; j++) {
      const i = Math.min(N - 1, (j * st) % N), w = T.wAt(i), rl = T.rl ? Math.max(-w + 1.3, Math.min(w - 1.3, T.rl[i])) : 0;
      // across the road: [offset, its place in LAY]: outside, the edge, half way in, a track (0.55 m wide) at ±0.8 m from the line, between them snow
      const C = [[-w - 0.25, 0], [-w + 0.35, 1], [-w * 0.52, 2], [rl - 1.15, 3], [rl - 0.8, 4], [rl - 0.45, 5], [rl + 0.45, 5], [rl + 0.8, 4], [rl + 1.15, 3], [w * 0.52, 2], [w - 0.35, 1], [w + 0.25, 0], [-MID, STRIP], [MID, STRIP]];
      C.sort((a, b) => a[0] - b[0]);
      for (const [o, k] of C) {
        kind.push(k); uv.push(o / TILE, i * T.ds / TILE);
        let y = (T.hasElev && T.hy ? T.hy[i] : 0) + 0.04;
        if (T.bank) y += T.bankAt(i * T.ds, o, bk).dy;
        pos.push(T.px[i] + T.nx[i] * o, y, T.pz[i] + T.nz[i] * o);
        const c = k === 4 ? R : S; col.push(c[0], c[1], c[2], 1);
      }
      if (j < n - 1) for (let v = 0; v < C.length - 1; v++) { const a = j * C.length + v, c = a + C.length; idx.push(a, a + 1, c, a + 1, c + 1, c); }   // (facing up)
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('color', new THREE.Float32BufferAttribute(col, 4)); g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
    g.computeVertexNormals();
    const m = new THREE.MeshLambertMaterial({ vertexColors: true, alphaMap: grains[2], transparent: true, opacity: 0, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 });
    const M = new THREE.Group(), A = g.attributes, I = {}; M.name = 'vreme-sneg'; M.matrixAutoUpdate = false; M.visible = false; M.userData = { T, world, m, st, verts: kind.length };
    for (let a = 0; a < n - 1; a += ROWS) {   // the pieces: each up to the next one's first row, the same triangles
      const b = Math.min(n - 1, a + ROWS), r = b - a, q = new THREE.BufferGeometry(), cut = (k, s) => q.setAttribute(k, new THREE.BufferAttribute(A[k].array.slice(a * VR * s, (b + 1) * VR * s), s));
      cut('position', 3); cut('normal', 3); cut('color', 4); cut('uv', 2); q.setIndex(I[r] || (I[r] = new THREE.BufferAttribute(new Uint16Array(idx.slice(0, r * (VR - 1) * 6)), 1))); q.computeBoundingSphere();
      const p = new THREE.Mesh(q, m); p.name = 'vreme-sneg'; p.receiveShadow = true; p.renderOrder = 2.5; p.matrixAutoUpdate = false; p.visible = false; p.userData = { kind: kind.slice(a * VR, (b + 1) * VR), d: -1 }; M.add(p);
    }
    scene.add(M); covered = -1; return M;
  }
  function drawCrack() {   // a stone's hit: a small star of short cracks and longer ones running out of it, branching, rings between them
    const c = document.createElement('canvas'), W = 320, H = 240, x = c.getContext('2d');
    c.width = W; c.height = H; c.setAttribute('aria-hidden', 'true');
    c.id = 'h-crack'; c.style.cssText = 'position:absolute;left:0;top:0;width:' + W + 'px;height:' + H + 'px;pointer-events:none;display:none';   // (in the HUD, under its gauges: it goes with it)
    let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;   // (the same crack every time)
    const cx = 74, cy = 58, line = (pts, wd, a) => { x.beginPath(); x.moveTo(pts[0][0], pts[0][1]); for (const p of pts) x.lineTo(p[0], p[1]); x.lineWidth = wd; x.strokeStyle = 'rgba(255,255,255,' + a + ')'; x.stroke(); };
    x.lineCap = 'round'; x.shadowColor = 'rgba(0,0,0,0.5)'; x.shadowBlur = 1.5;
    const arms = [];
    for (let k = 0; k < 9; k++) {   // the long cracks
      let a = k / 9 * Math.PI * 2 + rnd() * 0.5, px = cx, py = cy; const P = [[px, py]], L = 60 + rnd() * 150;
      for (let d = 0; d < L; d += 8 + rnd() * 10) { a += (rnd() - 0.5) * 0.5; px += Math.cos(a) * 10; py += Math.sin(a) * 10; P.push([px, py]);
        if (rnd() < 0.12) { let b = a + (rnd() < 0.5 ? 1 : -1) * (0.5 + rnd() * 0.6), qx = px, qy = py; const B = [[qx, qy]]; for (let e = 0; e < 3 + rnd() * 4; e++) { b += (rnd() - 0.5) * 0.4; qx += Math.cos(b) * 9; qy += Math.sin(b) * 9; B.push([qx, qy]); } line(B, 0.8, 0.45); } }
      line(P, 1.2, 0.7); arms.push(P);
    }
    for (const r of [10, 22, 38]) for (let k = 0; k < 9; k++) {   // the rings: short cracks from arm to arm
      const A = arms[k], B = arms[(k + 1) % 9], ia = Math.min(A.length - 1, Math.round(r / 10)), ib = Math.min(B.length - 1, Math.round(r / 10 + rnd()));
      if (rnd() < 0.75) line([A[ia], [(A[ia][0] + B[ib][0]) / 2 + (rnd() - 0.5) * 4, (A[ia][1] + B[ib][1]) / 2 + (rnd() - 0.5) * 4], B[ib]], 0.9, 0.55);
    }
    x.beginPath(); x.arc(cx, cy, 3.5, 0, Math.PI * 2); x.fillStyle = 'rgba(255,255,255,0.75)'; x.fill();   // (where the stone hit: crushed glass)
    const hud = document.getElementById('hud'); if (hud) hud.prepend(c); else document.body.appendChild(c); return c;
  }
  function depthOf(w) { const d = w.depth != null ? +w.depth : Math.ceil((+w.snow || 0) - 1e-9); return d > 0 ? Math.min(3, Math.round(d)) : 0; }   // (as VremeUrnik.depthOf: the snow's whole depth 1..3)
  function step(race, w) {
    const R = typeof Render !== 'undefined' ? Render : root.Render, T = race && race.track, scene = R && R.scene, world = R && R.world;
    if (!T || !scene || !w) return;
    const d = depthOf(w), sn = d ? DEPTH[d] * Math.min(1, (+w.snow || 0) / d) : 0, hl = HAIL * Math.max(0, Math.min(1, +w.hail || 0)), op = Math.max(sn, hl);   // (d: the whole depth, not w.snow: a fraction while the snow comes or goes)
    lie(world, d ? TLA[d] * Math.min(1, (+w.snow || 0) / d) : 0);
    stale(T, world, scene); if (op > 0.01 && !mesh && root.THREE) mesh = build(T, world, scene);
    if (mesh) { const on = op > 0.01, q = race.player && race.player.q; if (on) cover(mesh, sn >= hl ? d : 0, q && q.i > 0 ? q.i / mesh.userData.st : 0); show(on); mesh.userData.m.opacity = op; }
    if (w.hail > 0.3 && !cracked && typeof document !== 'undefined') { cracked = true; if (!crack) crack = drawCrack(); crack.style.display = 'block'; }
  }
  // the start of a race on a schedule with snow or hail (render.js attachRace): the mesh made now, hidden, its shader compiled with the others', its points sent little by little (warmStep)
  function prep(race) {
    const R = typeof Render !== 'undefined' ? Render : root.Render, T = race && race.track, scene = R && R.scene, world = R && R.world, U = race && race.vreme && race.vreme.U;
    if (!T || !scene || !U || !root.THREE || !U.some(p => /^(sneg|toca)/.test(p.k))) return;
    stale(T, world, scene); if (!mesh) mesh = build(T, world, scene);
    if (typeof World !== 'undefined' && World.sneg) World.sneg.prep(world);   // (the ground's shaders too)
  }
  const api = { DEPTH, HAIL, COVER, reset, prep, step, get info() { const m = mesh && mesh.userData.m; return { snow: !!mesh && mesh.visible, opacity: m ? +m.opacity.toFixed(3) : 0, mid: m && covered > 0 ? +(COVER[covered] / DEPTH[covered] * m.opacity).toFixed(3) : 0, verts: mesh ? mesh.userData.verts : 0, crack: cracked }; } };
  if (typeof module !== 'undefined' && module.exports) module.exports = api; else root.VremeUcinki = api;
})(typeof window !== 'undefined' ? window : this);
