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
  function btGrassTex(aniso) {   // Bathurst's pasture under the vertex colours (256 px = 14 m, tileable): short spring grass mottled in patches of a metre or two,
    // tussocks dark at the heart and dry at the tips, straw blades, specks of the red-brown soil (made for the high camera: half a metre and more)
    const S = 256, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), img = x.createImageData(S, S), d = img.data, r = rng(4801);
    const n1 = nrPN(4, 4802), n2 = nrPN(12, 4803), n3 = nrPN(40, 4804), n4 = nrPN(8, 4805);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const u = i / S, v = j / S, n = n1(u, v) * 0.35 + n2(u, v) * 0.4 + n3(u, v) * 0.25, k = 0.8 + n * 0.38 + (r() - 0.5) * 0.12, dry = sstep(0.55, 0.82, n4(u, v)) * 0.6, o = (j * S + i) * 4;
      d[o] = clamp(lerp(86, 132, dry) * k, 0, 255); d[o + 1] = clamp(lerp(120, 118, dry) * k, 0, 255); d[o + 2] = clamp(lerp(54, 70, dry) * k, 0, 255); d[o + 3] = 255;
    }
    x.putImageData(img, 0, 0); const avg = pixAvg(d);
    const wrap = (px, py, rad, fn) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const qx = px + a * S, qy = py + b * S; if (qx > -rad && qx < S + rad && qy > -rad && qy < S + rad) fn(qx, qy); } };   // (across the edges too: tileable)
    for (let k = 0; k < 150; k++) { const px = r() * S, py = r() * S, rad = 3 + r() * 8, dr = r() < 0.35;   // tussocks (a third with dry tops)
      wrap(px, py, rad, (qx, qy) => { const g = x.createRadialGradient(qx, qy, 0, qx, qy, rad); g.addColorStop(0, dr ? 'rgba(150,132,80,0.5)' : 'rgba(40,58,24,0.5)'); g.addColorStop(0.65, dr ? 'rgba(170,150,92,0.3)' : 'rgba(64,80,34,0.3)'); g.addColorStop(1, 'rgba(150,140,90,0)');
        x.fillStyle = g; x.beginPath(); x.arc(qx, qy, rad, 0, TAU); x.fill(); }); }
    x.lineWidth = 1;
    for (const [st, n] of [['rgba(42,62,26,0.5)', 700], ['rgba(170,156,98,0.45)', 520], ['rgba(196,178,120,0.4)', 220]]) {   // blades: dark green, straw
      x.strokeStyle = st; x.beginPath();
      for (let k = 0; k < n; k++) { const px = r() * S, py = r() * S, dx = (r() - 0.5) * 2.4, dy = -(1.5 + r() * 3); wrap(px, py, 6, (qx, qy) => { x.moveTo(qx, qy); x.lineTo(qx + dx, qy + dy); }); }
      x.stroke(); }
    for (const [st, n, sz] of [['rgba(112,90,66,0.6)', 40, 3], ['rgba(126,104,78,0.5)', 60, 2], ['#e9d64e', 40, 1], ['#efeee2', 50, 1]]) { x.fillStyle = st; for (let k = 0; k < n; k++) x.fillRect(Math.floor(r() * (S - 3)), Math.floor(r() * (S - 3)), sz, sz); }   // the soil, a few capeweed and clover flowers
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = aniso || 4; t.grassPic = true; t.avgCol = avg; return t;
  }
  /* ---- the trees (25. 12. 2026) ----
     The woods round Bathurst are what is left of the grassy white box, yellow box and Blakely's red gum woodland (the town council's vegetation management plan; the barks and leaves after EUCLID and
     VicFlora): the boxes' trunks are rough, grey-brown and finely furrowed, their limbs smooth and pale; the red gum is smooth all over, mottled white, cream and grey; the leaves hang, grey- to blue-green.
     Leaves and barks are painted into one 512 px picture; a crown is a handful of cards of leaves round the ends of its limbs, no more points than the smooth balls it had. */
  const LIST = 0.42;   // (alphaTest of the leaves, in the picture and in the shadow)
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
    const t = new THREE.DataTexture(d0, S, S, THREE.RGBAFormat); t.mipmaps = mips; t.generateMipmaps = false; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; t.anisotropy = 4; t.needsUpdate = true;
    return t;
  }
  function btDrevoGeo(sp, far) {   // one tree, height 1, for that picture: sp 0 a box, 1 a red gum, 2 a wattle; far: fewer cards, no limbs
    const q = rng(650 + sp * 10 + (far ? 5 : 0)), P = [], N = [], C = [], U = [], I = [];
    const nm = (a) => { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }, X = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
    const pt = (p, n, c, u, v) => { P.push(p[0], p[1], p[2]); N.push(n[0], n[1], n[2]); C.push(c[0], c[1], c[2]); U.push(u, v); return P.length / 3 - 1; };
    const limb = (R, n, smooth, v0, v1) => {   // a tapered limb through its rings [x, y, z, radius, colour], in the boxes' or in the red gum's bark
      const a = R[0], b = R[R.length - 1], d = nm([b[0] - a[0], b[1] - a[1], b[2] - a[2]]), s = nm(X(d, Math.abs(d[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0])), w = X(d, s), u0 = smooth ? 0.51 : 0.01; let pr = null;
      R.forEach(([px, py, pz, r, col], k) => { const row = [];
        for (let j = 0; j <= n; j++) { const an = j / n * TAU, ca = Math.cos(an), sa = Math.sin(an), e = [s[0] * ca + w[0] * sa, s[1] * ca + w[1] * sa, s[2] * ca + w[2] * sa]; row.push(pt([px + e[0] * r, py + e[1] * r, pz + e[2] * r], e, col, u0 + j / n * 0.48, lerp(v0, v1, k / (R.length - 1)))); }
        if (pr) for (let j = 0; j < n; j++) I.push(pr[j], row[j], pr[j + 1], pr[j + 1], row[j], row[j + 1]);
        pr = row; });
    };
    const mid = sp === 2 ? 0.5 : 0.76, low = sp === 2 ? 0.15 : 0.55, up3 = (a, k, b, l) => [a[0] * k + b[0] * l, a[1] * k + b[1] * l, a[2] * k + b[2] * l];
    const rim = (c) => { const r = Math.max(c[0], c[1] * 0.96); return [r, Math.min(c[1], r * 1.07), Math.min(c[2], c[1] * 0.9)]; };   // the same leaf, a touch drier
    const card = (c, ax, ay, hw, hh, top, col) => {   // a card of leaves: its middle, its axes, half its sizes; lit as a part of the round crown, darker low down and inside
      const fl = q() < 0.5 ? -1 : 1, br = 0.92 + q() * 0.16, id = [[-1, 1], [1, 1], [1, -1], [-1, -1]].map(([i, j]) => {
        const p = [c[0] + ax[0] * hw * i + ay[0] * hh * j, c[1] + ax[1] * hw * i + ay[1] * hh * j, c[2] + ax[2] * hw * i + ay[2] * hh * j];
        const k = br * lerp(0.72, 1.1, clamp((p[1] - low) / (1 - low), 0, 1)) * lerp(0.88, 1.04, clamp(Math.hypot(p[0], p[2]) / 0.3, 0, 1));
        const cr = Math.hypot(p[0], p[2]) < (sp === 2 ? 0.27 : 0.21) && p[1] > low + 0.05 && p[1] < 0.95 ? col : rim(col);   // (a phone's shadow, world.js treeShadow, is one solid lump over the vertices that are clearly green: only the thick of the crown, not the loose tips)
        return pt(p, nm([p[0], (p[1] - mid) * 0.9 + 0.2, p[2]]), [cr[0] * k, cr[1] * k, cr[2] * k], (top ? 0.75 : 0.25) + i * fl * 0.243, 0.25 - j * 0.243); });
      I.push(id[0], id[1], id[2], id[0], id[2], id[3]);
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
      if (!far) for (let k = 0; k < 3; k++) { const a = k * 2.1 + 0.4; limb([[0, -0.03, 0, 0.022, st], [Math.cos(a) * 0.16, 0.5, Math.sin(a) * 0.16, 0.01, st]], 3, false, 0.98, 0.55); }
      else limb([[0, -0.03, 0, 0.03, st], [0, 0.4, 0, 0.02, st]], 3, false, 0.98, 0.6);
      if (far) clump([0, 0.55, 0], 0.36, 0.38, 6, 2, wl);
      else { clump([0.1, 0.5, 0.06], 0.27, 0.32, 5, 1, wl); clump([-0.12, 0.6, -0.07], 0.27, 0.32, 5, 2, [0.54, 0.67, 0.36]); }
    } else {
      const sm = sp === 1, d0 = sm ? [0.86, 0.8, 0.72] : [0.78, 0.71, 0.63], d1 = sm ? [0.98, 0.95, 0.88] : [0.88, 0.81, 0.73], pale = [0.98, 0.95, 0.88], fk = sm ? [0.03, 0.4, -0.02] : [-0.015, 0.45, 0.015], n = far ? 3 : 5;
      limb(far ? [[0, -0.02, 0, 0.036, d0], [fk[0], fk[1], fk[2], 0.021, d1], [fk[0] * 2, 0.72, fk[2] * 2, 0.008, pale]] : [[0, -0.02, 0, 0.043, d0], [0.002, 0.035, 0, 0.033, d0], [fk[0] * 0.7, 0.24, fk[2] * 0.7, 0.026, d1], [fk[0], fk[1], fk[2], 0.022, d1]], n, sm, 0.985, 0.52);
      const T = far ? [[0.14, 0.76, 0.06], [-0.15, 0.82, -0.05], [0.02, 0.9, 0.02]] : sm ? [[0.21, 0.72, 0.03], [-0.18, 0.76, 0.1], [0.05, 0.92, -0.06], [0.02, 0.8, -0.21], [0.06, 0.68, 0.21]] : [[0.19, 0.75, 0.07], [-0.18, 0.79, -0.09], [0.03, 0.92, 0.12], [0.05, 0.85, -0.2], [-0.07, 0.69, 0.2]];
      T.forEach((t, k) => {
        if (!far) limb([[fk[0], fk[1] - 0.02, fk[2], 0.014, d1], [t[0] * 0.85, t[1] - 0.03, t[2] * 0.85, 0.005, pale]], 3, true, 0.985, 0.6);
        clump(t, far ? 0.19 : 0.14 + (k % 3) * 0.012, far ? 0.135 : 0.105, far ? 4 : 6, far ? 2 : k === 2 ? 3 : 2, LF[(k + sp * 2) % 5]);
      });
    }
    const geo = new THREE.BufferGeometry(), uv = new THREE.Float32BufferAttribute(U, 2); uv.bt = 1;   // (bt: the mark by which `after` finds the trees)
    geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); geo.setAttribute('color', new THREE.Float32BufferAttribute(C, 3)); geo.setAttribute('uv', uv);
    geo.setIndex(I); geo.userData.treeH = 1.05; geo.computeBoundingSphere(); return geo;
  }
  const btGumGeo = (kind) => btDrevoGeo(kind % 2 ? 2 : 0, kind > 1);
  function btDrevesa(root, tex) {   // the planted trees in their picture (the builder plants them in plain colours), the shadow with the gaps between the leaves
    const mat = new THREE.MeshLambertMaterial({ map: tex, vertexColors: true, alphaTest: LIST, side: THREE.DoubleSide }), dep = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: tex, alphaTest: LIST });
    mat.onBeforeCompile = (sh) => {   // a card is lit the same from both sides: by the crown's round shape, not by its own plane, and some of the sun comes through the leaves
      sh.fragmentShader = sh.fragmentShader.replace(/\(\s*gl_FrontFacing\s*\)\s*\?\s*vLightFront\s*:\s*vLightBack/g, '( vUv.y < 0.5 ) ? vLightFront * 0.9 + vLightBack * 0.42 : vLightFront').replace(/\(\s*gl_FrontFacing\s*\)\s*\?\s*vIndirectFront\s*:\s*vIndirectBack/g, '( ( vUv.y < 0.5 ) ? vIndirectFront * 1.4 : vIndirectFront )'); };
    let n = 0; root.traverse((o) => { if (!o.isInstancedMesh || !o.geometry.attributes.uv || !o.geometry.attributes.uv.bt) return; o.material = mat; if (o.castShadow) o.customDepthMaterial = dep; n++; });
    return n;
  }

  API.rbLook = Object.assign(API.rbLook || {}, {   // its look on the shared builder (RB_LOOK in js/world-rbring.js takes it: tools/razdeli-proge.mjs)
    bathurst: { ban: BT_BAN, at: BT_AT, nums: 18, shirts: BT_SHIRTS, smoke: false, camps: 9, trees: 'bt', grass: 'bt', seC: [1.22, 1.06, 0.8],
      pitBox: [-215, 235, -1], pitGaps: [[-216, -125], [185, 236]], pitTower: -115, wallS: [[-160, -110, 1], [160, 210, 1]], town: 150, vg: [0.98, 0.97, 0.8], edge: [1.1, 0.96, 0.92], mow: 0.35, wear: [1700, 3820, 3], cut: [1790, 1905],   // (grass: its own pasture under the vertex colours; edge: the verge worn and dusty by the asphalt; mow: fainter mowing stripes; wear: more patches and tyre marks between the walls on the hill; cut: the rock cutting at Turn 4)
      // the woods: boxes, red gums and wattles (btDrevoGeo), planted where the builder's own eucalypts stood (the same three draws); which of the gums is a red gum follows from its place
      woods: { n: 3, geo: (k) => btDrevoGeo(k % 3, k > 2), cr: [0.24, 0.24, 0.4], p: [0.022, 0.42, 0.2, 0.022, 0.022, 0.022],
        pick(cl, R, far, x, z) { const w = !(R() < (cl === 1 ? 0.8 : cl === 2 ? 0.3 : 0.85)), h = w ? 3 + R() * 3.5 : (15 + R() * 12) * (far ? 1.05 : 1);
          return [w ? 2 : (((Math.round(x * 7) * 73856093) ^ (Math.round(z * 7) * 19349663)) >>> 0) % 100 < 34 ? 1 : 0, h, h * (w ? 1.1 + R() * 0.3 : 0.62 + R() * 0.2)]; } },
      extra(ctx) { const t = btDrevoTex(); ctx.out.ownTex.push(t); ctx.root.userData.btList = t; return {}; },   // (the leaves' picture, freed with the scenery)
      after({ root }) { const t = root.userData.btList; delete root.userData.btList; if (t) btDrevesa(root, t); },
      roos: true, hillCamp: [2620, 3060, 1], street: [380, 1250],   // (kangaroos on the pastures, the fans' camp on the top of the hill, houses along the climb)   // the pit building as scenery (from, to, side), houses on the built-up land past 150 m, the verge's drier grass
      flags: { stand: [{ gg: 0.6, au: 0.4 }, { gg: 0.5, au: 0.3, tm: 0.2 }], ga: { gg: 0.45, au: 0.3, tm: 0.25 }, camp: { gg: 0.4, au: 0.35, tm: 0.25 }, pole: 'au', podium: 'au' },
      vid: [], poles: [0, 0, 1], runoff: ['BATHURST', 'NEW SOUTH WALES', 'BATHURST'], straight: [-250, 250, 1],
      farm: { wall: [0.93, 0.9, 0.82], roof: [0.62, 0.2, 0.14], end: [0.9, 0.87, 0.8], barn: [0.66, 0.67, 0.68], barnRoof: [0.72, 0.73, 0.75], barnEnd: [0.62, 0.63, 0.64] },   // a homestead: weatherboard under red iron, a corrugated iron shed
      tvSkip: [2, 5, 8, 9, 11, 12, 13, 16], recov: [0, 3, 15], photo: [0, 3, 7, 15], jets: [[0.97, 0.97, 0.97], [0.97, 0.97, 0.97], [0.97, 0.97, 0.97]],
      screen: { name: ['BATHURST', ''], km: '6,213 km', sub: '172 m', fans: ['#0b6b38', '#f2c21a', '#13336c', '#f4f4f0', '#e2202c', '#8a6a44', '#0b6b38'], glow: '242,194,26' },
      colMod: (P) => (x, z, c) => {   // the open land is sheep pasture in spring: green after the winter's rain, olive, straw where it is drying off, greener in the hollows
        const n = P.n5(x * 0.55 + 700, z * 0.55), m = P.n3(x * 1.6 + 300, z * 1.6), k = 0.92 + (n - 0.5) * 0.2 + (m - 0.5) * 0.12, fm = nrLCf(x, z, 0);
        { const L = (c[0] + c[1] + c[2]) / 3; c[0] = lerp(c[0], L, 0.45); c[1] = lerp(c[1], L, 0.45); c[2] = lerp(c[2], L, 0.45); }   // (half the tint of the hay and stubble fields: these are pastures, and red on the soil in the grass turns rusty)
        c[0] *= k * 0.97; c[1] *= k; c[2] *= k * 0.95;
        const dry = sstep(0.5, 0.74, P.n3(x * 0.8 + 90, z * 0.8 - 40)) * 0.7 * fm, lush = sstep(0.6, 0.8, P.n1(x * 1.2 - 210, z * 1.2 + 75)) * 0.5 * fm;
        c[0] = lerp(c[0], c[0] * 1.2 + 0.04, dry); c[1] = lerp(c[1], c[1] * 1.06 + 0.02, dry); c[2] = lerp(c[2], c[2] * 1.1 + 0.04, dry);   // (drying off: paler and yellower, not orange)
        c[0] = lerp(c[0], c[0] * 0.84, lush); c[2] = lerp(c[2], c[2] * 0.92, lush);
      } },
  });
  Object.assign(API, { auTreeGeo, auRooGeo, auRoos, btGrassTex, btGumGeo, btDrevoTex, btDrevoGeo, btDrevesa });   // (what js/world-rbring.js, World and the other worlds use: tools/razdeli-proge.mjs)
  World.keep('NR', 'bathurst');   // (its grids kept between its builds; World.build frees the others': tools/razdeli-proge.mjs)
  World.ext.bathurst = (scene, tex, opts) => World.ext.rbring(scene, tex, opts);   // (the shared builder: js/world-rbring.js)
})();
/* The pit building's roof, balcony and rear blocks. The shared builder (js/world-rbring.js, LK.pitBox) sets a garage with the glazed floor over it
   every 10 m, each level in itself; on the straight's slope (up to 4 %) their flat white roofs made a row of steps. Over them lies one sheet-metal
   roof along the whole building, with its eaves, and before the glazed floor runs an open balcony over the pit lane. Sources: OpenStreetMap (way
   80890302, building:levels=2: from 122 m before the line to 184 m past it, four blocks about 10 m wide standing out 9 m at its back; © OpenStreetMap
   contributors, ODbL) and the owner's description of the building (rooms over the garages, a large open-air balcony over the pit lane; no
   picture was used). No open source gives the roof's sheet and its grey, the balcony's depth or its rail: they are assumed.
   All of it is one mesh of its own: the shared scenery chunks (ctx.scen) drop whatever stands within 7 m of a garage's middle. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, L = (API.rbLook || {}).bathurst;
  if (!L) return;
  const BLOKI = [[-92, -82], [-24, -14], [42, 52], [110, 120]];   // (the rear blocks, metres past the line)
  const ROB = [0.52, 0.54, 0.55], TLAK = [0.58, 0.575, 0.55], OGRAJA = [0.5, 0.52, 0.53], STENA = [0.78, 0.77, 0.74];
  const strehaTex = () => {   // 128 x 128 px: 2.4 m along the building (a standing seam every 0.6 m) by 6 m from the eave to the back (rain streaks)
    const N = 128, R = API.rng(8803), D = new Uint8Array(N * N * 4), stolp = [];
    for (let x = 0; x < N; x++) stolp.push((R() - 0.5) * 7 + [-3, 2, -1, 3][x >> 5]);
    for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) {
      const e = x % 32, v = 152 + stolp[x] + (R() - 0.5) * 6 + (e === 0 ? 22 : e === 1 ? 10 : e === 2 ? -34 : e === 3 ? -14 : 0), k = (y * N + x) * 4;
      D[k] = v; D[k + 1] = v + 2; D[k + 2] = v + 3; D[k + 3] = 255;
    }
    const t = new THREE.DataTexture(D, N, N, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.needsUpdate = true;
    const k = (64 * N + 16) * 4; t.userData = { uv: [16.5 / N, 64.5 / N], m: [D[k] / 255, D[k + 1] / 255, D[k + 2] / 255] };   // (one texel in the middle of a sheet: the plain colour of the parts that are not sheet)
    return t;
  };
  const boksi = (ctx) => {
    const T = API.T, [Q0, Q1] = [L.pitGaps[0][1], L.pitGaps[1][0]], F = 27.5, B = 1.2, H = 8.47;   // (F: the garages' front from the centre line, 18 m past the pit wall; B: the balcony past that front; H: the roof's top over the road, just over the bays' own)
    const t = strehaTex(), { uv, m: tm } = t.userData, UV = [uv, uv, uv, uv], g = new API.GB(true), one = [1, 1, 1], S = 10, n = Math.round((Q1 - Q0) / S), Ts = 2.4, Tv = 6;
    const P = (q, o, y) => {   // the place o metres left of the centre line, q metres past the line
      const f = (((T.startS + q) % T.len + T.len) % T.len) / T.ds, i = Math.floor(f) % T.N, j = (i + 1) % T.N, u = f - Math.floor(f), m = (a) => a[i] + (a[j] - a[i]) * u;
      return [m(T.px) - m(T.nx) * o, m(T.hy) + y, m(T.pz) - m(T.nz) * o];
    };
    // a bar along the building from q0 to q1, between o0 and o1, y0 and y1 over the road; pl: its long faces (0 under, 1 back, 2 top, 3 to the road), konca: its ends
    const letev = (q0, q1, o0, o1, y0, y1, col, pl = [0, 1, 2, 3], konca = true) => {
      const a = [P(q0, o0, y0), P(q0, o1, y0), P(q0, o1, y1), P(q0, o0, y1)], b = [P(q1, o0, y0), P(q1, o1, y0), P(q1, o1, y1), P(q1, o0, y1)], c = P((q0 + q1) / 2, (o0 + o1) / 2, (y0 + y1) / 2), C = col.map((v, k) => v / tm[k]);
      for (const k of pl) { const e = (k + 1) % 4; g.quadO(a[k], a[e], b[e], b[k], C, c, UV); }
      if (konca) g.quadO(a[0], a[1], a[2], a[3], C, c, UV), g.quadO(b[0], b[1], b[2], b[3], C, c, UV);
    };
    const ploskev = (q0, q1, o0, o1) => g.quadUp(P(q0, o0, H), P(q1, o0, H), P(q1, o1, H), P(q0, o1, H), [one, one, one, one], [[q0 / Ts, o0 / Tv], [q1 / Ts, o0 / Tv], [q1 / Ts, o1 / Tv], [q0 / Ts, o1 / Tv]]);
    for (let k = 0; k < n; k++) {   // (the faces that nobody sees, between the pieces and on the far side, are left out)
      const a = Q0 + k * S - (k ? 0 : 0.4), b = Q0 + (k + 1) * S + (k === n - 1 ? 0.4 : 0), rob = !k || k === n - 1, V = [0, 1, 2, 3];
      ploskev(a, b, F - 1, F + 9.9);
      letev(a, b, F - 1.06, F - 0.9, 7.55, H + 0.03, ROB, V, rob); letev(a, b, F + 9.85, F + 9.98, 7.55, H + 0.03, ROB, [1, 2], rob);   // the eaves
      letev(a, b, F - B, F + 1.3, 4.25, 4.62, TLAK, V, rob);                                                                           // the balcony, its rails and the posts
      letev(a, b, F - B, F - B + 0.09, 5.62, 5.71, OGRAJA, [2, 3], rob); letev(a, b, F - B + 0.02, F - B + 0.07, 5.12, 5.18, OGRAJA, [2, 3], rob);
      for (let p = 0; p < 4; p++) { const q = Q0 + k * S + p * S / 4 - (k || p ? 0 : 0.4); letev(q, q + 0.08, F - B + 0.01, F - B + 0.09, 4.6, 5.65, OGRAJA, [3]); }
    }
    for (const q of [Q0 - 0.42, Q1 + 0.3]) letev(q, q + 0.12, F - 1.06, F + 9.98, 7.55, H + 0.03, ROB);
    for (const [y, h] of [[5.62, 0.09], [5.12, 0.06]]) for (const q of [Q0 - 0.4, Q1 + 0.31]) letev(q, q + 0.09, F - B, F + 1.3, y, y + h, OGRAJA);
    for (const [a, b] of BLOKI) {
      letev(a, b, F + 9, F + 18.8, -2.5, 8, STENA); ploskev(a - 0.2, b + 0.2, F + 9.9, F + 19.1); letev(a - 0.2, b + 0.2, F + 19, F + 19.14, 7.75, H + 0.03, ROB);
      for (const q of [a - 0.3, b + 0.18]) letev(q, q + 0.12, F + 9.9, F + 19.14, 7.75, H + 0.03, ROB);
      const c = P((a + b) / 2, F + 14, 0); ctx.exclPush(c[0], c[2], 8); if (ctx.CR && ctx.CR.exclAdd) ctx.CR.exclAdd(c[0], c[2], 7.5);
    }
    const M = new THREE.Mesh(g.geometry(), new THREE.MeshLambertMaterial({ map: t, vertexColors: true }));
    ctx.out.ownTex.push(t); M.name = 'bt-streha'; M.castShadow = M.receiveShadow = true; ctx.root.add(M);
    return { tri: g.P.length / 9 };
  };
  const base = L.extra;
  L.extra = function (ctx) {
    const r = (base ? base.call(this, ctx) : null) || {};
    try { r.btBoksi = boksi(ctx); } catch (e) { console.error('bathurst-boksi:', e); }
    return r;
  };
})();
