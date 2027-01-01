/* =========================================================================
   WORLD — Bathurst, Avstralija (theme 'bathurst'): its own parts on the shared builder of js/world-rbring.js (World.ext.rbring), split out of it by
   tools/razdeli-proge.mjs (docs/razdelitev-prog.md) and loaded before it (index.html). What the builder, World and the other worlds use of them
   goes on World.api (API), its look (RB_LOOK.bathurst) on API.rbLook; World.ext.bathurst builds it with World.ext.rbring.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const { GB, TAU, box, clamp, cyl, ico, lerp, nrLCf, nrLump, nrPN, pixAvg, rng, sstep } = API;
  // Bathurst on the same builder (theme 'bathurst'): its own banners (no names of the circuit, its races or sponsors: the town and the state),
  // 18 turn numbers, the cells after them
  const BT_BAN = [['BATHURST', '#0b3b2a', '#f2c21a', '#f2c21a'], ['START · FINISH', '#16181c', '#fff', '#f2c21a'], ['GRANDSTAND', '#0b3b2a', '#fff', '#f2c21a'],
    ['NEW SOUTH WALES', '#13336c', '#fff', '#f2c21a']];
  const BT_AT = { num: 0, brake: 18, ban: 21, rbr: 21, spielberg: 22 };
  const BT_SHIRTS = [[0.05, 0.42, 0.22], [0.98, 0.78, 0.12], [0.12, 0.2, 0.46], [0.86, 0.12, 0.14], [0.94, 0.94, 0.92], [0.12, 0.13, 0.16], [0.2, 0.36, 0.8], [0.98, 0.5, 0.1],
    [0.55, 0.42, 0.28], [0.36, 0.38, 0.3], [0.05, 0.42, 0.22], [0.98, 0.78, 0.12]];   // the fans' shirts: lots of green and gold, team colours, khaki and dark bush hats
  function auTreeGeo(kind) {   // unit trees (height 1, instances scale them), soft shaded: 0 a eucalypt (a pale smooth trunk, a few loose clumps of grey-green leaves high up), 1 a wattle or a scrubby bush (also sunk into the ground); 2, 3 the cheaper ones far from the road
    const g = new GB(), R = rng(640 + kind), rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true;
    const lf = [0.3, 0.38, 0.26], lfD = [0.24, 0.31, 0.22], bk = [0.82, 0.8, 0.74], bkD = [0.6, 0.56, 0.5], ws = [0.32, 0.4, 0.2];
    if (kind === 0 || kind === 2) {
      cyl(g, 0, -0.02, 0, 0.03, 0.6, kind ? 4 : 5, bkD, null, 0.02); cyl(g, 0, 0.4, 0, 0.02, 0.3, kind ? 4 : 5, bk, null, 0.012);   // (darker, shedding bark low down)
      const cl = kind ? [[0.08, 0.72, 0, 0.2], [-0.1, 0.84, 0.06, 0.18]] : [[0.1, 0.66, 0.04, 0.17], [-0.12, 0.74, -0.06, 0.16], [0.02, 0.86, 0.1, 0.15], [-0.04, 0.95, -0.02, 0.12], [0.16, 0.82, -0.1, 0.12]];
      cl.forEach(([x, y, z, r], k) => ico(g, x, y, z, r, 0.62, k % 2 ? lfD : lf, R, 0.3));
    } else if (kind === 1) {   // wattle: a low rounded bush, olive, two lumps
      ico(g, 0, 0.42, 0, 0.36, 0.85, ws, R, 0.25); nrLump(g, 0.14, 0.5, 0.08, 0.24, 0.85, lf, R, 0.2);
    } else ico(g, 0, 0.45, 0, 0.38, 0.85, ws, R, 0.25);
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }  // Bathurst's kangaroos (theme 'bathurst', out.dyn.roos): eastern greys in mobs on the pastures, grazing; when the followed car comes
  // within 45 m a kangaroo bounds away from it for a few seconds (big hops, the body pitched forward), then settles again. One instanced
  // mesh for all of them (a draw call), their poses set here every frame; only those within 300 m of the car are drawn (farther off a few pixels)
  function auRooGeo() {   // a kangaroo facing +x, ~1.5 m tall: body, pale chest, head and snout, ears, haunches and long feet, forearms, the thick tail
    const g = new GB(), R = rng(661), rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true;
    const fur = [0.6, 0.47, 0.37], furD = [0.47, 0.36, 0.28], pale = [0.8, 0.72, 0.62];
    ico(g, -0.05, 0.62, 0, 0.3, 1.25, fur, R, 0.12); ico(g, 0.06, 0.98, 0, 0.19, 1.2, pale, R, 0.1);
    ico(g, 0.13, 1.32, 0, 0.11, 1.1, fur, R, 0.08); ico(g, 0.24, 1.29, 0, 0.065, 0.8, furD, R, 0.05);
    for (const sd of [-1, 1]) { box(g, 0.1, 1.38, sd * 0.05, 0.05, 0.17, 0.03, 0, furD); ico(g, -0.08, 0.36, sd * 0.13, 0.17, 1.1, furD, R, 0.1);
      box(g, 0.05, 0, sd * 0.1, 0.36, 0.06, 0.07, 0, furD, null, true); box(g, 0.14, 0.8, sd * 0.11, 0.05, 0.22, 0.05, 0, furD); }
    for (let k = 0; k < 4; k++) ico(g, -0.32 - 0.17 * k, 0.33 - 0.09 * k, 0, 0.09 - 0.017 * k, 0.8, furD, R, 0.05);
    API.ROCK_SMOOTH = rs; const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  const _rM = new THREE.Matrix4(), _rQ = new THREE.Quaternion(), _rE = new THREE.Euler(0, 0, 0, 'YXZ'), _rP = new THREE.Vector3(), _rS = new THREE.Vector3();
  function auRoos(D, t, car) {
    const dt = D.t == null ? 0 : clamp(t - D.t, 0, 0.1); D.t = t;
    let n = 0;
    for (let k = 0; k < D.L.length; k++) {
      const r = D.L[k];
      if (car && !(r.run > 0)) { const dx = r.x - car.x, dz = r.z - car.z, d = Math.hypot(dx, dz); if (d < 45) { r.run = 2.4 + (k % 3) * 0.5; r.fx = dx / (d || 1); r.fz = dz / (d || 1); r.ph = (k % 5) * 0.2; } }
      let hop = 0, pitch = 0;
      if (r.run > 0) {
        r.run -= dt; r.ph += dt * 1.8; const nx = r.x + r.fx * 7.5 * dt, nz = r.z + r.fz * 7.5 * dt;
        if (D.ok(nx, nz)) { r.x = nx; r.z = nz; } else { const c = Math.cos(1.2), sn = Math.sin(1.2), fx = r.fx * c - r.fz * sn; r.fz = r.fx * sn + r.fz * c; r.fx = fx; }   // (not onto the road or into the woods: veer off)
        r.yaw = Math.atan2(r.fz, r.fx); const ph = r.ph % 1; hop = Math.sin(ph * Math.PI) * 0.85; pitch = 0.55;
      }
      if (car && Math.hypot(r.x - car.x, r.z - car.z) > 300) continue;
      _rE.set(0, -r.yaw, -pitch); _rQ.setFromEuler(_rE); _rP.set(r.x, D.gH(r.x, r.z) + hop - 0.05, r.z); _rS.setScalar(r.sc);
      D.mesh.setMatrixAt(n++, _rM.compose(_rP, _rQ, _rS));
    }
    D.mesh.count = n; D.mesh.instanceMatrix.needsUpdate = true;
  }
  function btGrassTex(aniso) {   // Bathurst's pasture under the vertex colours (512 px = 14 m, tileable): short spring grass mottled in patches of a metre or two,
    // tussocks dark at the heart and dry at the tips, straw blades, specks of the red-brown soil (made for the high camera: half a metre and more; the blades in tufts, light over dark, so
    // that the grass stays grass beside the car)
    const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), img = x.createImageData(S, S), d = img.data, r = rng(4801);
    const n1 = nrPN(4, 4802), n2 = nrPN(12, 4803), n3 = nrPN(40, 4804), n4 = nrPN(8, 4805), n5 = nrPN(120, 4806);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const u = i / S, v = j / S, n = n1(u, v) * 0.35 + n2(u, v) * 0.4 + n3(u, v) * 0.25, k = 0.64 + n * 0.38 + n5(u, v) * 0.32 + (r() - 0.5) * 0.1, dry = sstep(0.55, 0.82, n4(u, v)) * 0.6, o = (j * S + i) * 4;
      d[o] = clamp(lerp(91, 134, dry) * k, 0, 255); d[o + 1] = clamp(lerp(114, 118, dry) * k, 0, 255); d[o + 2] = clamp(lerp(57, 73, dry) * k, 0, 255); d[o + 3] = 255;
    }
    x.putImageData(img, 0, 0); const avg = pixAvg(d);
    const wrap = (px, py, rad, fn) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const qx = px + a * S, qy = py + b * S; if (qx > -rad && qx < S + rad && qy > -rad && qy < S + rad) fn(qx, qy); } };   // (across the edges too: tileable)
    for (let k = 0; k < 150; k++) { const px = r() * S, py = r() * S, rad = 6 + r() * 16, dr = r() < 0.35;   // tussocks (a third with dry tops)
      wrap(px, py, rad, (qx, qy) => { const g = x.createRadialGradient(qx, qy, 0, qx, qy, rad); g.addColorStop(0, dr ? 'rgba(150,132,80,0.5)' : 'rgba(40,58,24,0.5)'); g.addColorStop(0.65, dr ? 'rgba(170,150,92,0.3)' : 'rgba(64,80,34,0.3)'); g.addColorStop(1, 'rgba(150,140,90,0)');
        x.fillStyle = g; x.beginPath(); x.arc(qx, qy, rad, 0, TAU); x.fill(); }); }
    for (const [st, n, w] of [['rgba(38,56,24,0.62)', 640, 2.2], ['rgba(118,146,70,0.5)', 520, 1.8], ['rgba(176,162,104,0.5)', 380, 1.8], ['rgba(204,188,132,0.5)', 150, 1.6]]) {   // tufts of blades fanning out from one foot: dark green, fresh, straw
      x.strokeStyle = st; x.lineWidth = w; x.beginPath();
      for (let k = 0; k < n; k++) { const px = r() * S, py = r() * S, q = 3 + Math.floor(r() * 4), B = []; for (let i = 0; i < q; i++) { const f = (i / (q - 1) - 0.5) * 2 + (r() - 0.5) * 0.4, l = 7 + r() * 9; B.push([Math.sin(f) * l, -Math.cos(f) * l]); }
        wrap(px, py, 17, (qx, qy) => { for (const [dx, dy] of B) { x.moveTo(qx + dx * 0.15, qy); x.lineTo(qx + dx, qy + dy); } }); }
      x.stroke(); }
    for (const [st, n, sz] of [['rgba(112,90,66,0.6)', 50, 5], ['rgba(126,104,78,0.5)', 90, 3], ['#e9d64e', 40, 2], ['#efeee2', 50, 2]]) { x.fillStyle = st; for (let k = 0; k < n; k++) x.fillRect(Math.floor(r() * (S - 5)), Math.floor(r() * (S - 5)), sz, sz); }   // the soil, a few capeweed and clover flowers
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso || 4; t.grassPic = true; t.avgCol = avg; return t;
  }
  /* ---- the trees (25. 12. 2026) ----
     The woods round Bathurst are what is left of the grassy white box, yellow box and Blakely's red gum woodland (the town council's vegetation management plan; the barks and leaves after EUCLID and
     VicFlora): the boxes' trunks are rough, grey-brown and finely furrowed, their limbs smooth and pale; the red gum is smooth all over, mottled white, cream and grey; the leaves hang, grey- to blue-green.
     Leaves and barks are painted into one 512 px picture; a crown is a handful of cards of leaves round the ends of its limbs, no more points than the smooth balls it had. */
  const LIST = 0.42;   // (alphaTest of the leaves)
  function btDrevoTex() {   // top left a bunch of hanging leaves, top right one from above, bottom left the boxes' bark, bottom right the red gum's (row 0 is v 0; a DataTexture: a canvas would premultiply the alpha)
    const S = 512, H = 256, q = rng(4811), cv = document.createElement('canvas'); cv.width = cv.height = S;
    const x = cv.getContext('2d'), part = (x0, y0, f) => { x.save(); x.beginPath(); x.rect(x0 + 3, y0 + 3, H - 6, H - 6); x.clip(); x.translate(x0, y0); f(); x.restore(); };
    const leaves = (hang) => {
      const B = [], nB = 12; for (let k = 0; k < nB; k++) { const a = k * 2.4 + q() * 0.7, r = 88 * Math.sqrt((k + 0.3) / nB); B.push([128 + Math.cos(a) * r, 124 + Math.sin(a) * r * 0.92, 27 + q() * 15]); }
      x.strokeStyle = 'rgb(112,100,86)'; x.lineWidth = 1.8; x.beginPath();
      for (const [bx, by] of B) { x.moveTo(128, hang ? 34 : 128); x.quadraticCurveTo((128 + bx) / 2 + (q() - 0.5) * 24, (hang ? 34 : 128) * 0.6 + by * 0.4, bx, by); } x.stroke();
      [92, 118, 144, 168, 194, 220].forEach((v, t) => {   // from the dark leaves inside to the lit ones on top
        x.fillStyle = `rgb(${Math.round(v * 0.985)},${v},${Math.round(v * (0.98 - t * 0.014))})`; x.beginPath();
        for (let i = 0; i < 185; i++) {
          const b = B[Math.floor(q() * nB)], a = q() * TAU, r = b[2] * Math.sqrt(q()), lx = b[0] + Math.cos(a) * r, ly = b[1] + Math.sin(a) * r - t * 1.6;
          const an = hang ? Math.PI / 2 + (q() - 0.5) * 1.15 : Math.atan2(ly - 128, lx - 128) + (q() - 0.5) * 1.7, l = 11 + q() * 9, w = 2.1 + q() * 1.2, dx = Math.cos(an), dy = Math.sin(an);
          const mx = lx + dx * l * 0.4, my = ly + dy * l * 0.4;
          x.moveTo(lx, ly); x.quadraticCurveTo(mx - dy * w, my + dx * w, lx + dx * l, ly + dy * l); x.quadraticCurveTo(mx + dy * w, my - dx * w, lx, ly);
        } x.fill(); });
    };
    part(0, 0, () => leaves(true)); part(H, 0, () => leaves(false));
    const wrap = (f) => { for (const o of [-H, 0, H]) { x.save(); x.translate(o, 0); f(); x.restore(); } };   // (the bark closes round the trunk)
    part(0, H, () => {   // the boxes: long furrows, short cracks across them
      x.fillStyle = 'rgb(158,156,152)'; x.fillRect(0, 0, H, H);
      for (let k = 0; k < 300; k++) { const px = q() * H, py = q() * H * 1.2 - 30, l = 18 + q() * 58, w = 1 + q() * 2.6, dk = k % 3, d1 = (q() - 0.5) * 9, d2 = (q() - 0.5) * 7, v = dk ? 84 + q() * 40 : 188 + q() * 34;
        x.strokeStyle = `rgba(${v | 0},${(v * 0.98) | 0},${(v * 0.94) | 0},0.8)`; x.lineWidth = w; wrap(() => { x.beginPath(); x.moveTo(px, py); x.quadraticCurveTo(px + d1, py + l / 2, px + d2, py + l); x.stroke(); }); }
      x.strokeStyle = 'rgba(78,74,70,0.6)'; x.lineWidth = 1.3;
      for (let k = 0; k < 150; k++) { const px = q() * H, py = q() * H, l = 4 + q() * 9, d = (q() - 0.5) * 3; wrap(() => { x.beginPath(); x.moveTo(px, py); x.lineTo(px + l, py + d); x.stroke(); }); }
    });
    part(H, H, () => {   // the red gum: patches of old grey and new cream bark
      x.fillStyle = 'rgb(222,219,212)'; x.fillRect(0, 0, H, H);
      const T = [[238, 236, 230], [204, 199, 188], [178, 174, 166], [226, 214, 188], [160, 154, 146]];
      for (let k = 0; k < 95; k++) { const px = q() * H, py = q() * H, rx = 5 + q() * 17, ry = rx * (1.3 + q() * 1.7), c = T[Math.floor(q() * T.length)], ro = (q() - 0.5) * 0.5, al = 0.45 + q() * 0.4;
        x.fillStyle = `rgba(${c[0]},${c[1]},${c[2]},${al.toFixed(2)})`; wrap(() => { x.beginPath(); x.ellipse(px, py, rx, ry, ro, 0, TAU); x.fill(); }); }
      x.strokeStyle = 'rgba(120,112,104,0.5)'; x.lineWidth = 1.2;
      for (let k = 0; k < 46; k++) { const px = q() * H, py = q() * H, l = 8 + q() * 26, d = (q() - 0.5) * 8; wrap(() => { x.beginPath(); x.moveTo(px, py); x.lineTo(px + d, py + l); x.stroke(); }); }
    });
    const d0 = new Uint8Array(x.getImageData(0, 0, S, S).data.buffer.slice(0)), cut = LIST * 255;
    let r = 0, g = 0, b = 0, n = 0, over = 0;
    for (let i = 0; i < S * H * 4; i += 4) if (d0[i + 3] > 200) { r += d0[i]; g += d0[i + 1]; b += d0[i + 2]; n++; }
    r /= n; g /= n; b /= n;
    for (let i = 0; i < S * H * 4; i += 4) { if (d0[i + 3] >= cut) over++; if (d0[i + 3] < 8) { d0[i] = r; d0[i + 1] = g; d0[i + 2] = b; } }   // (the gaps in the leaves' own colour: no dark rims)
    over /= S * H;
    // its own smaller pictures: the share of the card that is leaves stays the same in every one, so that the crowns do not thin out with the distance
    const mips = [{ data: d0, width: S, height: S }]; let f = new Float32Array(S * S * 4);
    for (let i = 0; i < f.length; i += 4) { const a = d0[i + 3] / 255; f[i] = d0[i] * a; f[i + 1] = d0[i + 1] * a; f[i + 2] = d0[i + 2] * a; f[i + 3] = a; }
    for (let m = S / 2; m >= 1; m /= 2) {
      const h = new Float32Array(m * m * 4), M = m * 2, out = new Uint8Array(m * m * 4), hist = new Uint32Array(257), top = Math.max(1, m >> 1) * m;
      for (let yy = 0; yy < m; yy++) for (let xx = 0; xx < m; xx++) { const o = (yy * m + xx) * 4, p = (yy * 2 * M + xx * 2) * 4; for (let k = 0; k < 4; k++) h[o + k] = (f[p + k] + f[p + 4 + k] + f[p + M * 4 + k] + f[p + M * 4 + 4 + k]) / 4; }
      for (let i = 0; i < top; i++) hist[Math.min(256, Math.round(h[i * 4 + 3] * 256))]++;
      let a = 256, sum = 0; while (a > 4 && (sum += hist[a]) < over * top) a--;
      const sc = clamp(LIST / (a / 256), 0.6, 4);
      for (let i = 0; i < m * m; i++) { const o = i * 4, al = h[o + 3], dv = al > 0.002 ? 1 / al : 0; out[o] = al > 0.002 ? h[o] * dv : r; out[o + 1] = al > 0.002 ? h[o + 1] * dv : g; out[o + 2] = al > 0.002 ? h[o + 2] * dv : b; out[o + 3] = Math.min(255, (i < top ? al * sc : al) * 255); }
      mips.push({ data: out, width: m, height: m }); f = h;
    }
    const t = new THREE.DataTexture(d0, S, S, THREE.RGBAFormat); t.mipmaps = mips; t.generateMipmaps = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 1; t.needsUpdate = true;   // (1: sampled once; the leaves lie every way, so nothing is seen of it, and the crowns fill much of the picture)
    return t;
  }
  // the outline of the leaves in the two pictures (the card's middle 0, its edges ±1): a card is cut to it, because the empty corners, a good third of
  // every card, cost as much as the leaves do (NIZKA; above it the whole card, 4 corners in place of 8: there the many vertices cost more than the corners)
  const LIST8 = [[[0.852, 0.309], [0.251, 0.91], [-0.296, 0.91], [-0.852, 0.355], [-0.852, -0.374], [-0.374, -0.852], [0.502, -0.852], [0.852, -0.502]],
    [[0.92, 0.383], [0.387, 0.916], [-0.41, 0.916], [-1, 0.327], [-1, -0.191], [-0.222, -0.969], [0.519, -0.969], [0.92, -0.567]]].map((o) => o.map(([u, v]) => [u, -v]).reverse());   // (j up the card, the picture's rows down)
  function btDrevoGeo(sp, far) {   // one tree, height 1, for that picture: sp 0 a box, 1 a red gum, 2 a wattle; far: fewer cards, no limbs
    const q = rng(650 + sp * 10 + (far ? 5 : 0)), P = [], N = [], C = [], U = [], I = [], TW = [], SH = API.LOD.tier ? [] : null;   // (SH: above NIZKA the shadow's own triangles, after the picture's in the same index, btDrevesa)
    let nc = 0;
    const nm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const pt = (p, n, c, u, v) => { P.push(p[0], p[1], p[2]); N.push(n[0], n[1], n[2]); C.push(c[0], c[1], c[2]); U.push(u, v); return P.length / 3 - 1; };
    const limb = (R, n, smooth, v0, v1, sh, J = I) => {   // a tapered limb through its rings [x, y, z, radius, colour], in the boxes' or in the red gum's bark
      const a = R[0], b = R[R.length - 1], d = nm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), s = nm(X(d, Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), w = X(d, s), u0 = smooth ? 0.51 : 0.01; let pr = null;
      R.forEach(([px, py, pz, r, col], k) => { const row = [];
        for (let j = 0; j <= n; j++) { const an = j / n * TAU, ca = Math.cos(an), sa = Math.sin(an), e = [s[0] * ca + w[0] * sa, s[1] * ca + w[1] * sa, s[2] * ca + w[2] * sa]; row.push(pt([px + e[0] * r, py + e[1] * r, pz + e[2] * r], e, col, u0 + j / n * 0.48, lerp(v0, v1, k / (R.length - 1)))); }
        if (pr) for (let j = 0; j < n; j++) { const f = [pr[j], row[j], pr[j + 1], pr[j + 1], row[j], row[j + 1]]; J.push(...f); }
        pr = row; });
      if (SH && sh) {   // (its shadow: three sides from end to end)
        const h = [a, b].map((g) => [0, 1, 2].map((j) => { const e = up3(s, Math.cos(j * TAU / 3), w, Math.sin(j * TAU / 3)); return pt([g[0] + e[0] * g[3], g[1] + e[1] * g[3], g[2] + e[2] * g[3]], e, [0.5, 0.5, 0.5], 0.75, 0.75); }));
        for (let j = 0; j < 3; j++) { const i = (j + 1) % 3; SH.push(h[0][j], h[1][j], h[0][i], h[0][i], h[1][j], h[1][i]); } }
    };
    const mid = sp === 2 ? 0.5 : 0.76, low = sp === 2 ? 0.15 : 0.55, up3 = (a, k, b, l) => [a[0] * k + b[0] * l, a[1] * k + b[1] * l, a[2] * k + b[2] * l];
    const rim = (c) => { const r = Math.max(c[0], c[1] * 0.96); return [r, Math.min(c[1], r * 1.07), Math.min(c[2], c[1] * 0.9)]; };   // the same leaf, a touch drier
    const card = (c, ax, ay, hw, hh, top, col) => {   // a card of leaves: its middle, its axes, half its sizes; lit as a part of the round crown, darker low down and inside
      const fl = q() < 0.5 ? -1 : 1, br = 0.92 + q() * 0.16, O = SH ? [[-1, -1], [1, -1], [1, 1], [-1, 1]] : LIST8[top ? 1 : 0], id = (fl > 0 ? O : O.map(([i, j]) => [-i, j]).reverse()).map(([i, j]) => {
        const p = [c[0] + ax[0] * hw * i + ay[0] * hh * j, c[1] + ax[1] * hw * i + ay[1] * hh * j, c[2] + ax[2] * hw * i + ay[2] * hh * j];
        const k = br * lerp(0.72, 1.1, clamp((p[1] - low) / (1 - low), 0, 1)) * lerp(0.88, 1.04, clamp(Math.hypot(p[0], p[2]) / 0.3, 0, 1));
        const cr = Math.hypot(p[0], p[2]) < (sp === 2 ? 0.27 : 0.21) && p[1] > low + 0.05 && p[1] < 0.95 ? col : rim(col);   // (a phone's shadow, world.js treeShadow, is one solid lump over the vertices that are clearly green: only the thick of the crown, not the loose tips)
        return pt(p, nm([p[0], (p[1] - mid) * 0.9 + 0.2, p[2]]), [cr[0] * k, cr[1] * k, cr[2] * k], (top ? 0.75 : 0.25) + i * fl * 0.243, 0.25 - j * 0.243); });
      for (let k = 2; k < id.length; k++) I.push(id[0], id[k - 1], id[k]);
      if (SH) for (let m = 0, M = far ? 1 : 2; m < M; m++) {   // the shadow: a few solid four-cornered bunches of leaves strewn over the card, with the sun between them; no holes from the picture, they cost more (28. 12. 2026: as much shade as eight small triangles, a third of the corners; three triangles of 40 % drew spikes on the road)
        const a0 = nc++ * 2.39996, d = M > 1 ? Math.sqrt((m + 0.5) / M) * 0.74 : 0.2, u = Math.cos(a0) * d, v = Math.sin(a0) * d, z = 0.35 * (0.8 + (nc * 0.618 % 1) * 0.4), h = [];
        for (let k = 0; k < 4; k++) { const a = a0 * 1.7 + k * TAU / 4 + ((nc * 7 + k * 5) % 4) * 0.16, w = z * [1.2, 0.9, 1.05, 0.85][k], i = (u + Math.cos(a) * w) * hw, j = (v + Math.sin(a) * w) * hh;
          h.push(pt([c[0] + ax[0] * i + ay[0] * j, c[1] + ax[1] * i + ay[1] * j, c[2] + ax[2] * i + ay[2] * j], [0, 1, 0], [0.5, 0.5, 0.5], 0.5, 0.75)); }
        SH.push(h[0], h[1], h[2], h[0], h[2], h[3]); }
    };
    const clump = (c, r, h, nH, nT, col) => {   // nH hanging cards round the middle, nT nearly flat ones on top
      const a0 = q() * TAU;
      for (let k = 0; k < nH; k++) { const a = a0 + (k + (q() - 0.5) * 0.6) / nH * TAU, o = r * (0.25 + q() * 0.35), le = (q() - 0.4) * 0.7, ro = (q() - 0.5) * 0.6, e = [Math.cos(a), 0, Math.sin(a)], t = [-e[2], 0, e[0]], u = up3([0, 1, 0], Math.cos(le), e, -Math.sin(le));
        card([c[0] + e[0] * o, c[1] + (q() - 0.6) * h * 0.4, c[2] + e[2] * o], up3(t, Math.cos(ro), u, Math.sin(ro)), up3(u, Math.cos(ro), t, -Math.sin(ro)), r * (0.88 + q() * 0.3), h * (0.95 + q() * 0.35), false, col); }
      for (let k = 0; k < nT; k++) { const a = q() * TAU, ti = 0.18 + q() * 0.35, n = [Math.cos(a) * Math.sin(ti), Math.cos(ti), Math.sin(a) * Math.sin(ti)], ax = nm(X(n, [Math.cos(a + 1.1), 0, Math.sin(a + 1.1)])), ay = X(n, ax);
        card([c[0] + Math.cos(a) * r * 0.2, c[1] + h * (0.3 + k * 0.3), c[2] + Math.sin(a) * r * 0.2], ax, ay, r * (1 + q() * 0.2), r * (1 + q() * 0.2), true, col); }
    };
    const LF = [[0.62, 0.72, 0.54], [0.55, 0.65, 0.48], [0.68, 0.76, 0.53], [0.57, 0.68, 0.56], [0.64, 0.73, 0.51]];
    if (sp === 2) {   // a wattle: a round bush on a few thin stems
      const st = [0.62, 0.52, 0.44], wl = [0.5, 0.64, 0.33];
      if (!far) for (let k = 0; k < 3; k++) { const a = k * 2.1 + 0.4; limb([[0, -0.03, 0, 0.022, st], [Math.cos(a) * 0.16, 0.5, Math.sin(a) * 0.16, 0.01, st]], 3, false, 0.98, 0.55, true); }
      else limb([[0, -0.03, 0, 0.03, st], [0, 0.4, 0, 0.02, st]], 3, false, 0.98, 0.6);
      if (far) clump([0, 0.55, 0], 0.36, 0.38, 6, 2, wl);
      else { clump([0.1, 0.5, 0.06], 0.27, 0.32, 5, 1, wl); clump([-0.12, 0.6, -0.07], 0.27, 0.32, 5, 2, [0.54, 0.67, 0.36]); }
    } else {
      const sm = sp === 1, d0 = sm ? [0.86, 0.8, 0.72] : [0.78, 0.71, 0.63], d1 = sm ? [0.98, 0.95, 0.88] : [0.88, 0.81, 0.73], pale = [0.98, 0.95, 0.88], fk = sm ? [0.03, 0.4, -0.02] : [-0.015, 0.45, 0.015], n = far ? 3 : 5;
      limb(far ? [[0, -0.02, 0, 0.036, d0], [fk[0], fk[1], fk[2], 0.021, d1], [fk[0] * 2, 0.72, fk[2] * 2, 0.008, pale]] : [[0, -0.02, 0, 0.043, d0], [0.002, 0.035, 0, 0.033, d0], [fk[0] * 0.7, 0.24, fk[2] * 0.7, 0.026, d1], [fk[0], fk[1], fk[2], 0.022, d1]], n, sm, 0.985, 0.52, true);
      const T = far ? [[0.14, 0.76, 0.06], [-0.15, 0.82, -0.05], [0.02, 0.9, 0.02]] : sm ? [[0.21, 0.72, 0.03], [-0.18, 0.76, 0.1], [0.05, 0.92, -0.06], [0.02, 0.8, -0.21], [0.06, 0.68, 0.21]] : [[0.19, 0.75, 0.07], [-0.18, 0.79, -0.09], [0.03, 0.92, 0.12], [0.05, 0.85, -0.2], [-0.07, 0.69, 0.2]];
      T.forEach((t, k) => {
        if (!far) limb([[fk[0], fk[1] - 0.02, fk[2], 0.014, d1], [t[0] * 0.85, t[1] - 0.03, t[2] * 0.85, 0.005, pale]], 3, true, 0.985, 0.6, false, TW);
        clump(t, far ? 0.19 : 0.14 + (k % 3) * 0.012, far ? 0.135 : 0.105, far ? 4 : SH ? 5 : 6, far ? 2 : k === 2 ? 3 : 2, LF[(k + sp * 2) % 5]);
      });
    }
    const geo = new THREE.BufferGeometry(), uv = new THREE.Float32BufferAttribute(U, 2); uv.bt = 1;   // (bt: the mark by which `after` finds the trees; above NIZKA where in the index the shadow's triangles begin; bv: where the thin branches begin, which nobody can tell from afar)
    geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); geo.setAttribute('uv', uv);
    uv.bv = I.length; for (const v of TW) I.push(v);
    if (SH) { uv.bt = I.length; for (const v of SH) I.push(v); }
    geo.setIndex(I); geo.userData.treeH = 1.05; geo.computeBoundingSphere(); return geo;
  }
  const btGumGeo = (kind) => btDrevoGeo(kind % 2 ? 2 : 0, kind > 1);
  function btDrevesa(root, tex) {   // the planted trees in their picture (the builder plants them in plain colours). Above NIZKA their shadow is of its own few solid
    // triangles, later in the same index (the leaves' picture with its alpha test in the shadow map cost more than the rest of the picture): the shadow map is drawn
    // first in every frame and finds that part set, the picture takes its own part just for its own drawing. The leaves take their shade from their
    // place in the crown (the lit top, the dim inside and underside: their vertex colour) instead of asking the shadow map in every point; the trunks and all that stands under the trees are shaded as ever
    const mat = new THREE.MeshLambertMaterial({ map: tex, vertexColors: true, alphaTest: LIST, side: THREE.DoubleSide }), dep = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking });
    mat.onBeforeCompile = (sh) => {   // a card is lit the same from both sides: by the crown's round shape, not by its own plane, and some of the sun comes through the leaves
      sh.fragmentShader = sh.fragmentShader.replace(/\(\s*gl_FrontFacing\s*\)\s*\?\s*vLightFront\s*:\s*vLightBack/g, '( vUv.y < 0.5 ) ? vLightFront * 0.9 + vLightBack * 0.42 : vLightFront').replace(/\(\s*gl_FrontFacing\s*\)\s*\?\s*vIndirectFront\s*:\s*vIndirectBack/g, '( ( vUv.y < 0.5 ) ? vIndirectFront * 1.4 : vIndirectFront )');
      sh.fragmentShader = sh.fragmentShader.replace('* getShadowMask();', '* ( vUv.y < 0.5 ? mix( 0.5, 1.12, smoothstep( 0.42, 0.78, vColor.g ) ) : getShadowMask() );'); };
    let n = 0; root.traverse((o) => { if (!o.isInstancedMesh || !o.geometry.attributes.uv || !o.geometry.attributes.uv.bt) return; o.material = mat; if (o.castShadow) o.customDepthMaterial = dep; n++;
      const g = o.geometry, D = g.attributes.uv.bt; if (D === 1) return;
      const senca = () => g.setDrawRange(D, g.index.count - D); senca();
      const V = g.attributes.uv.bv, m4 = new THREE.Matrix4(), e = m4.elements; let X = 0, Z = 0, r = 0;   // (the middle of this piece's trees and how far they reach: past 90 m they are drawn without the thin branches in the crown)
      for (let j = 0; j < o.count; j++) { o.getMatrixAt(j, m4); X += e[12] / o.count; Z += e[14] / o.count; } for (let j = 0; j < o.count; j++) { o.getMatrixAt(j, m4); r = Math.max(r, Math.hypot(e[12] - X, e[14] - Z)); } X += o.position.x; Z += o.position.z;
      o.onBeforeRender = (_r, _s, cam) => { const c = cam.matrixWorld.elements; g.setDrawRange(0, V < D && Math.hypot(c[12] - X, c[14] - Z) - r > 90 ? V : D); }; o.onAfterRender = senca; });
    return n;
  }

  /* The colour of the open land as it is: the median of four clear October images of Sentinel-2 (2024 and 2025; contains modified Copernicus Sentinel data), grass only
     (without trees, roads, roofs), cells of 32 m from x -1536, z -704 (84 a row); docs/proge/bathurst.md. A character: 9 x the red over the green (0.86 to 1.30: green to
     dry) + the brightness (650 to 1700, nine steps), from '#' on, '~' for the backslash. btTla(x, z) -> factors for the red, green and blue of the grass: 1 = the greenest paddocks */
  const TLA =
    "J$8%%K9%_]_LffndPG6G#-#66-#6$->?QRcYG7.8/@QQJ7.%&.%0J6J[v[.8U3%%JQb@AJJ8]f]QKRR~/&//e]88%BK;8JSJISkbZH>5#5H6$>#$$?H.ZRHPH[@6IIZReA//L//@6>%Av[m?%J&-cZZ/9JJ@g]f]@Se[@A88" +
    "&'%/%&%&AKJ@S~ckHQ5,56-P>PH66-%%@?$6QZRdZQ@%.%/.I.7A>H@&/%vw7%@HcYZ'TS[[ggfooIS~QIJJ%%%&&%%%988@JTRQYH$$6?665GG65%%%@$$-$?H~eA77J.%7%77?HH%J./$%%%7RQcIJK~[[fooooSoAS[[S" +
    "%%%&&&%%'%K?HK$..%$$$-Q-$$G65Q%$-$-$$$%.&&&&.77J..766-7@H.$$%%%HQQRJS[[~]foooe]Aee~[&%&%&&&%&&->Hh8?%$$$$$$$$H@%%%%%%%#?.%%%%&&%.A7.../$$$.@HQ$$%$%bZH77@IIS~Iooy~SZRS[[" +
    "0&&&%&/8T9%H7%Q??--$G$$??Q@7%%%%?6>66.-%&&A8B887A/?5$6??H?$%%$@kb7777.7I~.JfJKee~cRRA%%&&'&.(K/AAIbQH6$----6H6$--%%PbG>Q66$%.87%K88@?G??YYHGH?6--7RZb77AK../.%/JI@en8@RR" +
    ".%&&&%&0h_C'KI7HHH-------$$$$6>>GGGG>>$%$%%%&8@6?-.@8QQ?HHHH,?RQZ.7K@77R@/A[QSmf8SJR@QHRIA8hgUC'9B??HH6-----$$$$-G5?,5GPZP6.7HQ$.7?7$$%KKSABKBJH?QQ6.%%7@%7%SK~oI@x~8SSS" +
    "QQRRRI@_^L:9&8GGHI6-----$6GGG>>>GZR[Y[~]]T]]J%7A%%8AJJT]KLLK]R,.%..777.AAS[]JH[S9SRRZQIRRIRd~98%%%GGIII?---6?HGGGGR]~Zf^gpg^g]gh]J8%%8BTJK^^UUUU^]?%/.7IddAAAJTIR[bIIIRR" +
    "QZI[[RIdRA98A.7@8II8/.->???>GGRh_h^^^^^^]]^^UTK/8^h^Tgh__^_hrm%%K%7dd@-$.A%J[e[R?GRR#6>Q[[[RI@I@777890&///GGGH?5H[H8U^UTU^__^]qh^h^KT^hpqhggghhir]@/8%9l@7$%%%@BfId[I]RR" +
    "$-5>[[[[I@II@?HI9S8&//GGGGH>qh__hhg^^hUprqf]gg^]V^hhhqqhhgqr^^]877I@%%%%&&8?A8JRRSSR$55HZR66?HQRH6ZZSSS8/?PGGGG?rhhghrhg^qhrrgT]gg^^h^rpggqhqhhhTTllZRQJ/&%%%'.7AAA@QIRR" +
    "?HPbQIJ6?HZQ?,?ZRSS~~[YPG5?^Vhhhrphhhqqq]e]fhh___Urrhpq^^hhhT]~lR@8A%%%%&%&/KU67H[R[QQbQ@IIfS?HI7?6?ZR~~~~ZYH>Hhg^ghzqiiipyf~ee~[wogqTqrhhhqqqq^dT~RI@8&.&%&&&8]:KJ~I~e~" +
    "ZZZQI@~SHQY8A??HQR~~~~[[QH[ooppqq^hqrSgzqqhgfoop^gemphrh^g^KfTS]6-?6.R/&&&ABUT@eJo]]ZcZR?@IRIYb7/@HHQRR~]R[[Q--6I~Qeof]hgf^ggqqqqg]]]eddmrrhgg^]g^JA$.J7?IRRQ@&9fSJTST]T" +
    "QbQ66??KRYY88Y6ZRRRRRQHG56--?I@RJJ~]fme~8gh]g]JJT~eef]^^^^g]S7%6%%%.SSRdZ??@IIRRSTTSQx766?QRHQ[8IQQZIRHQQHGP>>666?G~JJphfTU]T^g]~S@TT]ff]SST^^TSI8J.%%%78f@[[?6?HII@IRRJ" +
    "]T$-6H?H>?~AQQQHR??HHGGG>>56?HHfR7KK]r{qiqi~~SJJT]ff]TIT^TTSIAB8.%6QHIHdc-6HI?H8JBAAoI@$??@?>HS8QQPG???>GGP>?>5,>HHx-%88Jh{qhXi^SSJJJ]ff]SST]]]@7JA7%$,QcZHcQ$?IH?.d9//B" +
    "S~I66?H,-@K/ZZP5,??G>PP?>>>GGPQq./8/Spqfqqi^TU^^^fff~]]]ffo7.7@6-$GllZQb?6?H??gAAAUBSSS?665,-@TTo[[@-?HPHG>?>>5?PYP[]JA.~fgpzygTTU^^^]f~SS]T]wf@77?6--GZcQYb6???H?nRSd~]" +
    "SSI?>5G66HT^eeQ-6&I?>>?66>>GQYQeVUCCCC^gypUTKU^^^^]SSSSSTofJ6H??$$$6--6?666-6?KR]mofSIGG>>G5HSJgp[Q$.@%75--->>H[PPH~]KC;CV]]ggLSTf]^^^TSSSSS]o]J55??-$$$$$-?66666H~Rdd]]" +
    ",>GGGPG5HSS]eR6$Z7@?5H66G?HRGGQggTSR~SIT]]TT]^^]^]T]SSS]]mpH555>-$--66?6-?665GQSA0TJ,,>>GH55H]KTSI$$$@.6-H66>?@H5?ZooRRR~SJS]TKT^g^^]TTT~SS]fup?56->,66HHHQH>QPPPGHI89.A" +
    ",,,5>H6$?TBKS@$-$-.66??I@JS6-HPYd[[[[RJSSTTT]^g^TTTTT~Sggp~?6--66??HQPPHYbbbbb?IABI@,,,,5G,,IBJ~R@---$-?QH?/.CB.TAIZZdlbQQ~SST]]]]^]TTTTTS~g^BJ@6--??7@ZZQQPbkbkkYHSHRJJ" +
    "-,,,5>66S~]Z[?-6-$$5?Z6.8K%@KJIHHlbY>QRSST]]]]]]TTT]T^]^BBK^^_U]KAJRZcQGYbcbkbQvIIRJ66,,55,?TT~RZH66--6?QZ?$7@[@.AIHH$$?G>IST]^]^]]TT]]]]]^K/K^gT^]TUL^TTJKKA8IQYYR~JIRJ" +
    "66@-$,,6T~~~RH---$6HHQ?@@II7@HHHH.$6PGISS]]]]]]T^]T]T]K//Kg^^]e~ff]UUU^TUA8JSSn@RJAA?7IIR?6@TJ~[[Q6--$?HZZH@II??HQH556.6?HS~^]]]T]]fT^]SSTB/8~ff^T]]^fUUUL^^TTJKKSYZ.7@@" +
    "G@A8II@7TJQ[[HH6-6?ZbZ[RQQ>GGP?>-5GH6@JTTT]TTT]og^^]SUTAA]o]]SIAUK]UKU^UKKTLU~5??66A?fMMLJ@8TSdddHHHH66PHbZQQQZYYZH6K@6-67JSTT]]]]]]]]]]T^UqT]^]~RI7@T]U]^T^^gg]]H--$JTJ" +
    "?qfT~~JJR~mm[HH?6@QQZ[ZZZQQQQH6$%@%%@7%./8ASTT]]fTT]gghq^^h~RQH78]f]]^^^TA@7@@6-%%8THq~I@SAAIRld[??>%@cQ?R?H[QHZR7--%%%...7[RSSJTTU]]T]^qhh^TTJRH?-$8]]TKB8A7@7@6@?$%$$%" +
    "pz~?7./JJJ[dQH?HI7I--#-HZccdHQ--%%%%%7RSJAA8@~]]TKTgihh]JARRRI@6K/.%%-%7@@@A@Q?$$$$$fgJ$$$@JJI[[ZQQ?HR@-$6HHccccb.%7$$%$%@[]T%%@SgqyTS]]U^hRRRRRR]gBTA@@@677@%.@R??66-$-" +
    "66-$$-IJIRddZZccdR@?6?Qcllub?6$-@..@77ZS&%%%I@88S~~gUU^RRRH?R]^UUJ@@I@IRI@@RR?@?76--dZ$$-HSJIRccZZZcmPZHHccQwuuQAA8JB&J@77&0%&&%J%%%.JAAKTA@II?@KBT8C8@@@@IR@IIRRHR@@-66" +
    "?H?7dQ[SR[bklZZcccZZ[[dcmlc68BSJ@@..@&&&%%8%%%RQQ~IJTKAA7@7]BBUK^UB/8AA]AIR[[Q[?IQH?H?ImllulQZZktbcccZZ[SReyoHP?$AJHIAJI7.%0@@8/%%IZIlRSKKAA7I.ULUU^_VU^KTU^^B8~RRR[HH?@" +
    "HQmmmuuuZHZkbcbccZ[S~SKg]QIHI@@H[RI@..7%..776%@RS7SSJJATI@TU^UU^_^UUVV_^T]U^~SJJR[@@ZmmmmuucZZQbbbcccde~~e%78R[[n-??-??7...8$%66$%7II7~~SJJS@AMUU^^g^g^^__i_^TK][[RRHH77" +
    "ZZZZZccZZZZZbbccdddee/%%%[[d[cH6,>,...AA.677@@@I7@e[SSR@J]T]pU^hhg^^^hihh_hfQQQQI?$$ZZZZZZZZZZZZcccddddd8%%%%7IIcR[-QH?6.%-%.77.6IR@@I~SJI7efffxog~]]^_TKLhi__hSHRRRI?$$" +
    "ZZZZZZZZZZ[[cccddddd%%%%.-..7[SJHG-77.%..%77?RRI@TgKJ@~feffTT]JIJhqJSSTU^U_SIISI@6$$ZcZRQZZZP[[[[c[[ddd[~~[I??-7@R[$?--8A%-%./@7R@[~ASgAA]]ofgf]T~IIJqzTSJ@IJ]SR@ISII@%%" +
    "RZlQ[d[PZ[[[c[R[[d[~~e[II?H@?Q7.66ALA%-%%8IIJ@SJS@/&JJeyogppg]IIwyp]A@.78@R7IRIII@A.RRcZ[YQcZd[[RRQRddRIooRHJ@?76?[Z@@KVW0...@RRJI]~/%/AJ[nwggh^^JSRnfSn7..%7@R?RRH??H@A" +
    "RRRZYZZYcd[[[R[[[[QS~SH?8?666?7I6@87L0&7BS7RIIS../77.@]]hgh^zJSII@I.777..7IHIQH??HHIRRRRcZZZZQZddRR[Z[~UIR6RI???67III6.%%%0SBA@RI@7%/AI.%@]ghh_hqJII$..%I@7...IIIHH??@SS" +
    "HRRR[dlZZZcclm[ZcmdemeR6IG??7....R@@@@JRAKIR@-%%%.7.$7]ghh_hhRH6$%%$I7.$$-IIIHH??oTSHRQ[~[dQPZQZmuvd[clmenIH8@G-$..%@[R8@.7%%.J.%%%$%.7$$ISghhh_]R6$$%$$7%$$.-AS@.6??TTS" +
    "HHZZZZ[[QQQZdmmdnmmv[dI%.7$$$$.@mII77I%%%&J/&/%7/..66@R[f^ghJR?6$$$$.$%%%$@SSAJSJTSSS[]R[[R[dd~[dd[f]~eden@%6-$$$$$7?I7%7.&%&&.%/BcR7%6?65?@II7@J77$$$$%%%%.%77A88AAAS~~" +
    "SAJSJ~TTKK]BKCBATf^den6---$$$%,@H@/%%&7.%.7%&J~dSI@>5,$66-%@RJIZR7.%%7@.&/7@@77@7@@@KAAAAS7JAKAB[IAJSUUR[n%$$$?-%%%6RZ7%%%%%%%8&8JfgVSI?5$$%7IISR~HH6..7@?@/&78877778887" +
    "A88A@R&BKJRSJ/IRcR_T~J%$%$?Y.%%7cQQA&%%%/77I@AK]ffI?>>?IR[R~[A....7IRH?/&88//8..&//&J8AIQ[J@RIJIABAKCST_T7$$$$Y?6@@HclRS8/8%HI@ZQ7nfefI.>5$%%.7R@/%.78A@@R8/%@/&/%%%&&&%" +
    "7@I@II@I/T9.789BeSTU_$$$$-6-..?YdbSSI8@A@?6--%%JTK-?>6$%$78J@7%87@I@7@IJ88////%&&%&&@@@I@@I[ABB888J~S~STB%$$-66%%.%H@JJR6IJIR@-$$$%..8.6?6%$%/AAIIe~R~~@..@RS88//.%&&%/&" +
    "@7.%%%RSJ8/.@HSJSSSS@$$-666%%&$7@IRIRRS[RR76$$%.77.?6?-$$AL@77@H-%%SISJTTJJ88.%&/&&&$$$%%%I~IRJ?@>SJJSSQQQQH66$%$%6?@R[[IRd[R@?7$%%%J7.6$$%%7[@77.%%$%$-6IIIIJIA@7@AA8/&" +
    "%$$$%7ISSASRSS/AAIQQQQQQQ?$$---?lmdRR[R[R7.-$.$%g8$$$%%.66$.%%%%%%$$%66?II@@IIIJAAAA%$$68..JSAS~]SR/HHHQQQQQZc?----Zuud[[[RSS-$%$$$UgA$$$.%/.7$%%%%$$$HYQQ??RI7@@I77777@" +
    "$$%%&%/A7SS]]Z[RPHHPQQQZZbQ----lulld[RRIIH'%$$Ahg@$$$%%.7@%%%$$$-@RRQRRRQI@@7I7.@@7@>$%%..8.@~Rf`]~^PPHGGZQQbZZZcluulllZQQR@LV^T8.@SJ-$$$$%%.%%%$$$??IHHRR[dH?@77@-II.7@" +
    ">$%..@A%7IA~~^^^PYYPG,??QQZZcluutcZZPYkZSTTTVKAAS$$$$$$%%%.$$$-?.@HHQ[RH-?I....IRRRR-.7.7.%877.J~]^^PPPPY-6-?QQcclutuccQPbcc[BBBAR7J~-$$%%%%%$.%$-?R--6Q[R??67I-.77IRI[e" +
    "77@@IA%7677@[[~SQQZYG$?6?QHlucZllcZGPYc[R8&&87%.8%%-..7II677?66H$$$?QQ?,--,6%77@@@JI7@@@IRJ@@7.7R[TSS[ZZYPHHQZZo_eZZQYbYPY[SRA(0778:&%%-7@R$H6.7@..-$%-6Qc?---6?@%@AJ~%-" +
    "@@@@RI@8@7$?IATV]TIHHYQQZZcef]^THPYbYPRSS@SI@IS@%%%6??6$66%7Q$$$.%.%$H?$,-?G6%%LUSAS@@@RI@I@@HQ6IJBL^[8@QQZQRZtc[]~SRclYPPQSI@I?HS.7%78776%---%6-5$$II-.???-$-GG?$.KKKSQ" +
    "AARRIII??HHQRZBUUeS8RQI@?Qc[Je~~cZQGPQPQ@IIQcZR%/8T8.%&%7.-%$$$HRI6@??--$6PH??Q~~I[m8AJ[RR?66?HQZ~e~JTfoo]~SS~e~~L]~R[QHQYZQ@@QZZcc/8A/'%%&8/5%%%%?HcR-6H-$-$-$?GHR[~ZYt" +
    "8AS~ddH6H?QQR~ofT_nffp]^]gpp][SSRIZcccYZQQZZZZcIJL/%&%%&%%%%%%7@JJ@@?$#$,$$#5GHRQYPb.AJdddZmZcQH@IIT]_hfRpg]eeeSTIRQQ[~ccccZZZZZZ[[SSJL/%%%%%%$$$$$7JJAI@$$$$$$$GGGHQPPP" +
    "%%A~[[mdmdI@@H6]ooqqf]~~ee[SSSIQQ[~~dccccZZZ[TKSSS7//.%%%%$$$$--RAAJA$$$$$$$,GGQIIQQ%%7RRRcdZQlQR@YAS]gfTTTceU~~SSRRR[~~~dcccZZRTTTKS[R[@/%$%6.$%--@RJJJJ@.$$$$-G>PPIQHI" +
    "8%7@RRZQQQQ?I@@ASAo~Zf[c~f]~~SSRR[[~~~dccc[TTSTSSQQR[~J%%.$.A@@[~SJA88.$$%$$>HPPYYQ@7%RIIRHHH@I@@@@T~T]Q]f~[[]f~~I@@6HR~~~~dccSSSSSIHH@RlfU&SSISndIIS8877.%$$$$$THQZPQH]" +
    "%%JI@@@@@@7-.@@Aedfm]eTQRQQR6666??6--I~~QRSSSSTRRI@KSSfe~efne[@%%...%&%$$$$-??ZYRGH5%%..7?@77@7...7A~~R~~6]~RQQH666??6--66???@SSSSST[[R[~^RmwofpSA7.%%%%&&$$$%%$$$$H-GG5" +
    "$%$-6@@@@@H?6-.SSoTTRRdd[QQH?6??6--66???.%@SSSSRS~fo]ee[q^xTp.%%%%%%%$$%%%%$$$$-?6G5$$$-66@HIRHH$-.Iov]~RHQ[[RHH???6--66???.%%.@~~~~[[enwme~]^TA%%%%%%$$%.$$$$%$$$$$$$$$" +
    "$$--7-$@IHG,--$6Q@HR@-?QQH?HH?H?-66???.%%...J~~[HI@md[SJ[fJ%%$$.IH6$H666$$$$$$$$$$$$-$$7%-$$6G56$$$-HHHH?-6?Z?$Q?RQQ?66??6%%%...7~[[neR[d~[[de[%%%RZZQHQH66-$$$$$7%$$$$$" +
    "----$$$$$-666$#,?HH??6?HZ5$H6?HH--6??7%%%..%$$6neee[[R~@n[R7@@RIRRR@7%$%$$$$6?.%%$$%--6?-.%$%%-66$#5H7??H@IH?-66?-??.$>??.%%..%%$$$$@7%.@RIRS[II[[IQ?6@I.%%%%%$7II.%%%%6" +
    "$H66--77%%$6--$-6?666-@H?66Q?PbH76YH?7..%%%.$$$$$$$%$6@I%%%7??#P??@@.%%$?$$I?.6%%%.-$-?6--?@.$$$-$$-??6%%$6???QZ6?GPHQQYG@7A77H?6$-$$$$$--Q@.%%%$66HZI~S~J7-6$$@@66$$$%$" +
    "$$-$-,6--.$$%$$?H6%%%--6HQQ?$6P>HQQGG7A@@H?@Z%%$$%$$$.@AA%%%$-%IIIS~]feR$$$6.$-?$%$$$-$$$?>66?.%$$-??-%%7H?$%%.$66??777G7//?6-%77$%%%%%%$7./@@&%%.7A@%$.@@IRI7dI@%-?$7?-" +
    "$--$6---666.$$-666--H6H%%%%%%@@A7.77//.66-?H.A7./A8&%-77%%8%%AT77%$$$$7$6-[H?7%6->?.$@76%&%7H?6@6$--?.%$--%%%%%%%%IS@.H@77.666?6$%R@S@@I@%7...@7%J]@.7..---$$@R?66.-?%8$" +
    "6?I?7&&7@I@-?-%6?$%$$$%%%%%6$$HbZZH@777@II@-%6RSAJTTJ@I.7@I@7Se~R@67@--$7%%--$7$78?$$$R??.&&II@@@.-??$$%$$$$$$%-$$$YQHQf]~~~SSS7.7~^Ths_TJR77I~@@T]eII$-7$$7%%%%%8%%RA7-" +
    "$$---%&8@?7@II??@%%%$$$$$$$$$$-HQR~ff~~f]SRI6?7mIisr]J-6ASgfJTof76,$$$-.%%%%%&8JDKA-$%%%%%%7.%.?IQ?5%?I-$-H-#$$-6$6?R~f^fxgf]]~I66-6QTy{^R7%?7]fS@ff@66.%$$%%%%%%&9^LDLB" +
    "%%%&&&&-.%$@IH@/%7-7$-H6##$66Q66~~R]S]nff]]~@6?H@~i{oRI$6-~~I7@J7$%$$$.%%@@&/&[T^UDC";
  const TLA_F = []; for (let k = 0; k < 90; k++) { const rg = 0.86 * Math.pow(1.3 / 0.86, Math.floor(k / 9) / 9), g = 650 * Math.pow(1700 / 650, k % 9 / 8), bg = Math.exp(-1.128 + 0.0976 * Math.log(g)) * Math.pow(rg, 0.545);
    TLA_F.push([rg * g / 660, g / 760, bg * g / 430].map((v) => Math.pow(v, 1 / 2.2))); }   // (the reflectance is linear, the game's colours are not)
  const tlaC = [1, 1, 1], btTla = (x, z) => { const u = clamp((x + 1536) / 32, 0, 82.999), v = clamp((z + 704) / 32, 0, 103.999), i = Math.floor(u), j = Math.floor(v), f = u - i, g = v - j;
    const at = (a, b) => { const c = TLA.charCodeAt(b * 84 + a); return TLA_F[(c === 126 ? 92 : c) - 35]; }, A = at(i, j), B = at(i + 1, j), C = at(i, j + 1), D = at(i + 1, j + 1);
    for (let e = 0; e < 3; e++) tlaC[e] = (A[e] * (1 - f) + B[e] * f) * (1 - g) + (C[e] * (1 - f) + D[e] * f) * g; return tlaC; };

  // K1593: the crews' watchers at the pit wall sit on something: by each team's box a table and two chairs on the strip behind the wall, facing the track (where js/render.js seats them:
  // 1.5 m past the wall's line, 0.62 m to either side). In the scenery's chunks, no draws of their own; only the picture: T.pitStands stays null, the pit lane as it was.
  function boksMize(scen, boxes) {
    for (const b of boxes || []) {
      const g = scen.get(b.ox, b.oz), kos = (a, w, y, sx, sy, sz, col, top) => API.box(g, b.ox + b.tx * a + b.nx * (b.wall + w), b.y + y, b.oz + b.tz * a + b.nz * (b.wall + w), sx, sy, sz, b.hd, col, top, true), leg = [0.24, 0.25, 0.27], seat = [0.2, 0.22, 0.26];
      kos(0, 0.72, 0.96, 2.3, 0.05, 0.9, [0.42, 0.43, 0.46], [0.62, 0.63, 0.65]);   // the table, as high as the hands of the seated
      for (const a of [-1.08, 1.08]) for (const w of [0.34, 1.1]) kos(a, w, 0, 0.06, 0.96, 0.06, leg);
      for (const s of [-0.62, 0.62]) {   // the chairs: a seat, a low back towards the lane, four legs
        kos(s, 1.5, 0.45, 0.44, 0.05, 0.42, seat, [0.3, 0.32, 0.37]); kos(s, 1.72, 0.45, 0.44, 0.45, 0.04, seat, [0.3, 0.32, 0.37]);
        for (const a of [-0.19, 0.19]) for (const w of [1.32, 1.69]) kos(s + a, w, 0, 0.04, 0.45, 0.04, leg);
      }
    }
  }
  API.rbLook = Object.assign(API.rbLook || {}, {   // its look on the shared builder (RB_LOOK in js/world-rbring.js takes it: tools/razdeli-proge.mjs)
    bathurst: { ban: BT_BAN, at: BT_AT, nums: 18, shirts: BT_SHIRTS, smoke: false, camps: 9, trees: 'bt', grass: 'bt', seC: [1.22, 1.06, 0.8],
      pitBox: [-215, 235, -1], pitGaps: [[-216, -125], [185, 236]], pitTower: -115, wallS: [[-160, -110, 1], [160, 210, 1]], town: 150, vg: [0.95, 0.95, 0.93], edge: [1.1, 0.96, 0.92], mow: 0.35, wear: [1700, 3820, 3], cut: [1790, 1905],   // (grass: its own pasture under the vertex colours; edge: the verge worn and dusty by the asphalt; mow: fainter mowing stripes; wear: more patches and tyre marks between the walls on the hill; cut: the rock cutting at Turn 4)
      // the woods: boxes, red gums and wattles (btDrevoGeo), planted where the builder's own eucalypts stood (the same three draws); which of the gums is a red gum follows from its place
      woods: { n: 3, geo: (k) => btDrevoGeo(k % 3, k > 2), cr: [0.24, 0.24, 0.4], p: [0.022, 0.42, 0.2, 0.022, 0.022, 0.022],
        pick(cl, R, far, x, z) { const w = !(R() < (cl === 1 ? 0.8 : cl === 2 ? 0.3 : 0.85)), h = w ? 3 + R() * 3.5 : (15 + R() * 12) * (far ? 1.05 : 1);
          return [w ? 2 : (((Math.round(x * 7) * 73856093) ^ (Math.round(z * 7) * 19349663)) >>> 0) % 100 < 34 ? 1 : 0, h, h * (w ? 1.1 + R() * 0.3 : 0.62 + R() * 0.2)]; } },
      extra(ctx) { boksMize(ctx.scen, ctx.out.pitBoxes); const t = btDrevoTex(); ctx.out.ownTex.push(t); ctx.root.userData.btList = t; return {}; },   // (the leaves' picture, freed with the scenery)
      after({ root }) { const t = root.userData.btList; delete root.userData.btList; if (t) btDrevesa(root, t); },
      verge: (cols, pr, nb, i, side) => { const T = API.T; for (let k = 0; k <= nb + 1; k++) { const o = side * pr[k][0], t = btTla(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o), q = k <= nb ? 0.75 : 0.38, c = cols[k]; cols[k] = [c[0] * lerp(1, t[0], q), c[1] * lerp(1, t[1], q), c[2] * lerp(1, t[2], q)]; } },   // (the grass by the road takes most of the land's tone; it is cut and trodden, so not all)
      roos: true, hillCamp: [2620, 3060, 1], street: [380, 1250],   // (kangaroos on the pastures, the fans' camp on the top of the hill, houses along the climb)   // the pit building as scenery (from, to, side), houses on the built-up land past 150 m, the verge's drier grass
      flags: { stand: [{ gg: 0.6, au: 0.4 }, { gg: 0.5, au: 0.3, tm: 0.2 }], ga: { gg: 0.45, au: 0.3, tm: 0.25 }, camp: { gg: 0.4, au: 0.35, tm: 0.25 }, pole: 'au', podium: 'au' },
      vid: [], poles: [0, 0, 1], runoff: ['BATHURST', 'NEW SOUTH WALES', 'BATHURST'], straight: [-250, 250, 1],
      farm: { wall: [0.93, 0.9, 0.82], roof: [0.62, 0.2, 0.14], end: [0.9, 0.87, 0.8], barn: [0.66, 0.67, 0.68], barnRoof: [0.72, 0.73, 0.75], barnEnd: [0.62, 0.63, 0.64] },   // a homestead: weatherboard under red iron, a corrugated iron shed
      tvSkip: [2, 5, 8, 9, 11, 12, 13, 16], recov: [0, 3, 15], photo: [0, 3, 7, 15], jets: [[0.97, 0.97, 0.97], [0.97, 0.97, 0.97], [0.97, 0.97, 0.97]],
      screen: { name: ['BATHURST', ''], km: '6,213 km', sub: '172 m', fans: ['#0b6b38', '#f2c21a', '#13336c', '#f4f4f0', '#e2202c', '#8a6a44', '#0b6b38'], glow: '242,194,26' },
      colMod: (P) => (x, z, c) => {   // the open land is sheep pasture in spring: green after the winter's rain, olive, straw where it is drying off, greener in the hollows
        const n = P.n5(x * 0.55 + 700, z * 0.55), m = P.n3(x * 1.6 + 300, z * 1.6), k = 0.92 + (n - 0.5) * 0.2 + (m - 0.5) * 0.12, fm = nrLCf(x, z, 0);
        { const L = (c[0] + c[1] + c[2]) / 3; for (let e = 0; e < 3; e++) c[e] = lerp(c[e], L, 0.45 + 0.35 * fm); }   // (little is left of the builder's hay and stubble fields: these are pastures, their real tones below)
        c[0] *= k * 0.97; c[1] *= k; c[2] *= k * 0.95;
        const t = btTla(x, z), q = 0.6 + 0.4 * fm, dry = (sstep(0.5, 0.74, P.n3(x * 0.8 + 90, z * 0.8 - 40)) - 0.3) * 0.35 * fm;   // (the real tone; under the trees, where the images show only crowns, a part of the nearest open land's)
        for (let e = 0; e < 3; e++) c[e] *= lerp(1, t[e], q);
        c[0] *= 1 + 0.16 * dry; c[1] *= 1 + 0.04 * dry; c[2] *= 1 + 0.1 * dry;   // (and in patches smaller than the images' cells)
        const cv = API.btCvet ? API.btCvet(x, z) * 0.34 * fm : 0; if (cv) { const L = (c[0] + c[1] + c[2]) / 3; c[0] = lerp(c[0], L * 1.04, cv); c[1] = lerp(c[1], L * 0.8, cv); c[2] = lerp(c[2], L * 1.5, cv); }   // (a purple haze where the spring flowers stand: js/world-bathurst-okolica.js)
      } },
  });
  Object.assign(API, { auTreeGeo, auRooGeo, auRoos, btGrassTex, btDrevoTex, btDrevoGeo, btGumGeo, btDrevesa, btTla });   // (what js/world-rbring.js, World and the other worlds use: tools/razdeli-proge.mjs)
  World.keep('NR', 'bathurst');   // (its grids kept between its builds; World.build frees the others': tools/razdeli-proge.mjs)
  World.ext.bathurst = (scene, tex, opts) => World.ext.rbring(scene, tex, opts);   // (the shared builder: js/world-rbring.js)
})();
