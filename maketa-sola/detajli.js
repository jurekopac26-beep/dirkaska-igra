/* Šola vožnje – podrobnosti dirkališča in poti šole: guma na idealni liniji, sledi zaviranja, stiki asfalta, izletni pasovi, pesek,
   ograje, pnevmatike, bloki, table s številkami, sodniška mesta, prazna tribuna, reflektorji, stolpa za kamero, grmi. Samo maketa za slike.
   Vse je zlito v obstoječe mreže (solid, straw, paint, skid, tp, ts) in v dve novi (temna prosojna prevleka, atlas številk): + 2 klica risanja.
   Lasten generator naključnih števil, da se vsebina mesta in parkirišča ne premakne. Nič ne stoji na vozišču; brez napisov, samo številke. */
(function () {
  'use strict';
  const PI = Math.PI, V3 = THREE.Vector3, D2R = PI / 180;
  const lerp = (a, b, k) => a + (b - a) * k, cl = (x, a, b) => Math.max(a, Math.min(b, x));

  window.StezaDetajli = function (c, e) {
    const { scene, G, solid, straw, paint, skid, COL, GREENS, box, cyl, blob, rect, mat, tint } = c;
    const { pt, samp, Geo, canvasTex, tp, ts, strip, HW, L2, GRID, FIN, KAR, LINE, LOCI, IG, TY, SEGS, mulberry } = e;
    const rnd = mulberry(40417), rr = (a, b) => a + (b - a) * rnd(), pick = a => a[Math.floor(rnd() * a.length)];

    /* ---- pomožne funkcije: tla ob stezi (bankina, brežina, ravnina), lokalni okvir ---- */
    const eY = (u, sg) => pt(u, sg * HW).y;
    const toe = (u, sg) => HW + 3.3 + 2.2 * Math.max(0, eY(u, sg) - 0.012);                 // vznožje brežine (kot v steza.js)
    const gy = (u, s) => {
      const sg = s < 0 ? -1 : 1, a = Math.abs(s); if (a <= HW) return pt(u, s).y;
      const ey = eY(u, sg); if (a <= HW + 1.8) return ey - 0.012 - 0.018 * (a - HW) / 1.8;
      const t = toe(u, sg); return a >= t ? -0.05 : lerp(ey - 0.03, -0.05, (a - HW - 1.8) / (t - HW - 1.8));
    };
    const P = (u, s, dy) => { const p = pt(u, s); p.y = gy(u, s) + (dy || 0); return p; };
    const F = (u, s, ua) => { const p = P(u, s), q = samp(ua == null ? u : ua); return mat(p.x, p.y, p.z, 1, 1, 1, -q.a); };   // lokalni x v smeri vožnje, lokalni z proti +s
    const up = (p, h) => new V3(p.x, p.y + h, p.z);
    const pb = (b, M, x, y, z, sx, sy, sz, col, ry, rx, rz) => b.add(G.box, M.clone().multiply(mat(x, y, z, sx, sy, sz, ry, rx, rz)), col);
    const pc = (b, M, x, y, z, r, h, col, seg, k) => b.add(G.cylG(seg || 8, k == null ? 1 : k), M.clone().multiply(mat(x, y + h / 2, z, r, h, r)), col);
    const seg3 = (b, A, B, th, col) => { const dx = B.x - A.x, dy = B.y - A.y, dz = B.z - A.z, h = Math.hypot(dx, dz); b.add(G.box, mat((A.x + B.x) / 2, (A.y + B.y) / 2, (A.z + B.z) / 2, Math.hypot(h, dy), th, th, -Math.atan2(dz, dx), 0, Math.atan2(dy, h)), col); };
    const kv = u => (samp(u + 3).a - samp(u - 3).a) / 6;                                    // ukrivljenost: > 0 desni ovinek (notranja stran +s)
    const stepAt = (u, s, d) => d / Math.max(0.45, 1 - kv(u) * s);                           // korak po u za razmik d na odmiku s
    const occ = [], take = (x, z, r) => occ.push([x, z, r]), free = (x, z, r) => occ.every(o => Math.hypot(x - o[0], z - o[1]) > r + o[2]);
    const takeP = (u, s, r) => { const p = pt(u, s); take(p.x, p.z, r); };

    // ovinki: [u0, u1, zunanja stran (+1 = +s), polmer]
    const CN = []; { let u = 0; for (const [d, deg, R] of SEGS) { const n = Math.round(deg * D2R * R); CN.push([u, u + n, d === 'L' ? 1 : -1, R]); u += n; } }
    const TIGHT = CN.filter((q, i) => i >= 2 && q[3] <= 30);

    /* ---- nove mreže: temna prosojna prevleka (guma, sledi, stiki, zaplate) in atlas številk ---- */
    const dk = new Geo(), at = new Geo(), D = 0x0b0c0f;
    const dq = (u0, u1, a0, a1, b0, b1, n) => { for (let k = 0; k < (n || 1); k++) dk.quad(pt(u0, a0, 0.037), pt(u0, a1, 0.037), pt(u1, b1, 0.037), pt(u1, b0, 0.037), D); };
    const NT = 8, tile = (i, flip) => { const cx = i % NT, cy = Math.floor(i / NT), m = 0.006, x0 = cx / NT + m, x1 = (cx + 1) / NT - m, y0 = 1 - (cy + 1) / 4 + 2 * m, y1 = 1 - cy / 4 - 2 * m; return flip ? [[x1, y0], [x0, y0], [x0, y1], [x1, y1]] : [[x0, y0], [x1, y0], [x1, y1], [x0, y1]]; };
    const atlas = canvasTex(1024, 512, (x) => {
      const S = 128, font = (px) => '900 ' + px + 'px ApexMenu, "Arial Black", Arial, sans-serif', cell = (i) => [(i % NT) * S, Math.floor(i / NT) * S];
      x.clearRect(0, 0, 1024, 512); x.textAlign = 'center'; x.textBaseline = 'middle';
      for (let i = 0; i < 19; i++) { const [X, Y] = cell(i); x.fillStyle = '#f4f4f0'; x.fillRect(X, Y, S, S); x.strokeStyle = '#1f4f9e'; x.lineWidth = 10; x.strokeRect(X + 7, Y + 7, S - 14, S - 14); x.fillStyle = '#1f4f9e'; x.font = font(i < 9 ? 92 : 76); x.fillText(String(i + 1), X + S / 2, Y + S / 2 + 6); }   // številke ovinkov
      ['50', '100', '150'].forEach((t, k) => { const [X, Y] = cell(19 + k); x.fillStyle = '#f4f4f0'; x.fillRect(X, Y, S, S); x.fillStyle = '#d9342b'; x.fillRect(X, Y, S, 16); x.fillRect(X, Y + S - 16, S, 16); x.fillStyle = '#2b2f36'; x.font = font(t.length > 2 ? 58 : 76); x.fillText(t, X + S / 2, Y + S / 2 + 4); });   // razdalja do zavore
      { const [X, Y] = cell(22); x.fillStyle = '#f4f4f0'; x.fillRect(X, Y, S, S); x.fillStyle = '#d9342b'; x.beginPath(); x.moveTo(X + 86, Y + 12); x.lineTo(X + 118, Y + 12); x.lineTo(X + 62, Y + 64); x.lineTo(X + 118, Y + 116); x.lineTo(X + 86, Y + 116); x.lineTo(X + 30, Y + 64); x.closePath(); x.fill(); }   // smerna tabla (kaže levo)
      for (let d = 1; d <= 6; d++) { const [X, Y] = cell(22 + d); x.fillStyle = '#f2f2ec'; x.font = font(112); x.fillText(String(d), X + S / 2, Y + S / 2 + 6); }   // številke na tleh (prosojno ozadje)
    });
    const gnum = (u, s, d, len) => { const h = len / 2, w = len * 0.36; at.quad(pt(u - h, s - w, 0.045), pt(u - h, s + w, 0.045), pt(u + h, s + w, 0.045), pt(u + h, s - w, 0.045), 0xffffff, tile(22 + d), true); };
    // tabla na stebričku, obrnjena proti vozniku, ki prihaja (ua = točka, iz katere jo gleda); n ploščic atlasa v vrsti
    const board = (u, s, ti, n, y0, ua, flip) => {
      const p = P(u, s), q = samp(ua == null ? u : ua), r = new V3(-Math.sin(q.a), 0, Math.cos(q.a)), w = n, h = 1, c0 = new V3(p.x, p.y + y0 + h / 2, p.z), M = mat(c0.x, c0.y, c0.z, 1, 1, 1, -q.a);
      pb(solid, M, 0.035, 0, 0, 0.04, h + 0.08, w + 0.08, 0x8a9096);
      for (const z of (n > 1 ? [-w / 2 + 0.35, w / 2 - 0.35] : [0])) pb(solid, M, 0.09, -y0 / 2, z, 0.07, y0 + h, 0.07, 0x9aa0a6);
      for (let k = 0; k < n; k++) { const cn = (a, b) => c0.clone().addScaledVector(r, -w / 2 + k + a).setY(c0.y + b * h / 2); at.quad(cn(0, -1), cn(1, -1), cn(1, 1), cn(0, 1), 0xffffff, tile(ti, flip), true); }
      take(p.x, p.z, 1 + n / 2);
    };

    /* ---- asfalt: guma na idealni liniji, sledi zaviranja, stiki in zaplate, merilne zanke ---- */
    const so = []; for (let u = 0; u <= L2; u++) so.push(2.1 * Math.tanh(kv(u) * 45));
    for (let pass = 0; pass < 2; pass++) { const o = so.slice(); for (let i = 0; i <= L2; i++) { let s = 0, n = 0; for (let j = Math.max(0, i - 11); j <= Math.min(L2, i + 11); j++) { s += o[j]; n++; } so[i] = s / n; } }
    const sO = u => so[cl(Math.round(u), 0, L2)];
    for (const [hw, end] of [[2.0, FIN + 62], [1.3, FIN + 46], [0.7, FIN + 30]]) for (let u = 1; u < end; u++) {
      const k0 = cl(Math.min((u - 1) / 8, (end - u) / 10), 0, 1), k1 = cl(Math.min(u / 8, (end - u - 1) / 10), 0, 1);
      dq(u, u + 1, sO(u) - hw * k0, sO(u) + hw * k0, sO(u + 1) - hw * k1, sO(u + 1) + hw * k1);
    }
    const skidPair = (u0, len, s0, s1, n) => { for (const g of [-0.75, 0.75]) for (let u = u0; u < u0 + len; u++) { const a = cl(lerp(s0, s1, (u - u0) / len) + g, -4.7, 4.7), b = cl(lerp(s0, s1, (u + 1 - u0) / len) + g, -4.7, 4.7); dq(u, u + 1, a - 0.11, a + 0.11, b - 0.11, b + 0.11, n || 2); } };
    for (const [u0, , out] of TIGHT) { const n = 2 + Math.floor(rnd() * 2); for (let k = 0; k < n; k++) { const us = Math.round(u0 - rr(17, 6)), len = Math.round(rr(8, 17)), s0 = sO(us) + rr(-1.6, 1.6); skidPair(us, len, s0, s0 + out * rr(0, 1.7), k ? 1 : 2); } }
    for (let u = 34; u < L2 - 30; u += rr(34, 58)) { const w = Math.round(u); dq(w, w + 0.08, -5.15, 5.15, -5.15, 5.15, 2); }                    // prečni stiki
    for (let u = 2; u < FIN + 10; u++) dq(u, u + 1, -0.03, 0.03, -0.03, 0.03, 2);                                                               // vzdolžni stik
    for (let i = 0; i < 18; i++) {                                                                                                               // zaplate s tesnilno črto
      const u0 = Math.round(rr(24, FIN + 20)), len = Math.round(rr(2, 6)), s0 = rr(-4.2, 2.4), w = rr(1.2, 2.4);
      dq(u0, u0 + len, s0, s0 + w, s0, s0 + w); dq(u0, u0 + len, s0 - 0.05, s0 + 0.03, s0 - 0.05, s0 + 0.03, 2); dq(u0, u0 + len, s0 + w - 0.03, s0 + w + 0.05, s0 + w - 0.03, s0 + w + 0.05, 2);
      dq(u0 - 0.06, u0 + 0.04, s0, s0 + w, s0, s0 + w, 2); dq(u0 + len - 0.04, u0 + len + 0.06, s0, s0 + w, s0, s0 + w, 2);
    }
    for (const u of [1.6, GRID + 4.4, FIN + 1.6]) {                                                                                             // merilne zanke z omarico ob stezi
      for (const d of [0, 0.55]) dq(u + d, u + d + 0.09, -5.15, 5.15, -5.15, 5.15, 3);
      const M = F(u + 1.2, HW + 2.5); pb(solid, M, 0, 0.5, 0, 0.42, 1.0, 0.62, 0x9fb3a6); pb(solid, M, 0, 1.03, 0, 0.5, 0.06, 0.7, 0x7a8087); pb(solid, M, 0, 1.12, 0.18, 0.1, 0.12, 0.1, 0xf2c230); pb(solid, M, 0, 0.03, 0, 0.6, 0.06, 0.8, 0xbdb9ae); takeP(u + 1.2, HW + 2.5, 1);
    }

    /* ---- štartna mesta: še dve vrsti (skupaj šest mest s številkami) in sledi speljevanja ---- */
    const slot = (u, s) => { strip(u + 2.6, u + 2.75, s - 1.25, s + 1.25, 0xf5f5f0, 0.03); strip(u - 0.2, u + 2.6, s - 1.25, s - 1.1, 0xf5f5f0, 0.03); strip(u - 0.2, u + 2.6, s + 1.1, s + 1.25, 0xf5f5f0, 0.03); };
    [[GRID, -2.6], [GRID, 2.6], [GRID - 9, -2.6], [GRID - 9, 2.6], [GRID - 18, -2.6], [GRID - 18, 2.6]].forEach(([u, s], i) => {
      if (i > 1) slot(u, s); gnum(u + 1.2, s + Math.sign(s) * 1.78, i + 1, 1.15);
      if (i < 4) skidPair(Math.round(u + 3), 7 + (i % 2) * 3, s, s + rr(-0.3, 0.3), 1);
    });

    /* ---- robovi: izletni pasovi, odtoki, nizki betonski robniki na temenih (svetli, največ pet na ovinek), pesek ---- */
    const runoff = (u0, u1, sg, c0, c1) => { for (let u = u0; u < u1; u++) { strip(u, u + 1, sg * HW, sg * (HW + 0.9), Math.floor(u / 3) % 2 ? c0 : c1, 0.012); if (u % 6 === 0) strip(u, u + 0.5, sg * (HW + 0.02), sg * (HW + 0.9), 0xeceee8, 0.016); } };
    const grate = (u, sg) => { strip(u, u + 0.9, sg * (HW + 0.05), sg * (HW + 0.5), 0x4a4f55, 0.014); for (let k = 0; k < 4; k++) strip(u + 0.1 + k * 0.2, u + 0.18 + k * 0.2, sg * (HW + 0.1), sg * (HW + 0.45), 0x24262a, 0.018); };
    const BLUE = [0x2f6fc4, 0x3b82d6], GREEN = [0x3f9a4a, 0x4aa856];
    for (const [u0, u1, sg] of [[2, 16, -1], [133, 159, -1], [165, 179, 1], [185, 217, -1], [225, 255, 1], [258, 297, -1], [412, 436, 1], [555, 582, 1]]) runoff(u0, u1, sg, BLUE[0], BLUE[1]);
    for (const [u0, u1, sg] of [[133, 159, 1], [165, 179, -1], [185, 217, 1], [225, 255, -1], [262, 292, 1]]) for (let u = u0 + 4; u < u1; u += 13) grate(u, sg);
    for (const [u0, u1, out] of TIGHT) { const um = (u0 + u1) / 2, n = Math.min(2, Math.floor((u1 - u0) / 9)); for (let k = -n; k <= n; k++) { const u = um + k * 2.7 * (1 + kv(um) * out * (HW + 0.72)); pb(solid, F(u, -out * (HW + 0.74)), 0, 0.06, 0, 2.0, 0.15, 0.3, 0xd8d5cb); } }
    const EXT = [];   // zasedeni pasovi ob stezi: [u0, u1, stran, do odmika]
    const gravel = (u0, u1, sg, w) => {
      const W = k => 0.9 + w * cl(Math.min((k - u0) / 7, (u1 - k) / 7), 0.12, 1);
      const cuts = k => { const o = HW + W(k), a = Math.min(HW + 1.8, o), t = Math.max(a, Math.min(toe(k, sg), o)); return [HW + 0.9, a, t, o]; };
      runoff(u0, u1, sg, GREEN[0], GREEN[1]);
      for (let u = u0; u < u1; u++) { const a = cuts(u), b = cuts(u + 1); for (let j = 0; j < 3; j++) { if (a[j + 1] - a[j] < 0.02 && b[j + 1] - b[j] < 0.02) continue; tp.quad(P(u, sg * a[j], 0.02), P(u, sg * a[j + 1], 0.02), P(u + 1, sg * b[j + 1], 0.02), P(u + 1, sg * b[j], 0.02), (u + j) % 2 ? 0xcfbe94 : 0xc4b186); } }
      EXT.push([u0 - 2, u1 + 2, sg, HW + w + 3.4]);
      return k => sg * (HW + W(k) + 0.65);
    };

    /* ---- varnost: jeklena ograja, pnevmatike s trakom, lovilna ograja, plastični bloki, barvne plošče ---- */
    const armco = (u0, u1, sf) => { for (let u = u0; u < u1; u++) { const a = P(u, sf(u)), b = P(u + 1, sf(u + 1)); ts.quad(up(a, 0.42), up(b, 0.42), up(b, 0.76), up(a, 0.76), 0xd3d8dd, null, true); if ((u - u0) % 2 === 0) box(solid, a.x, a.y - 0.05, a.z, 0.1, 0.85, 0.1, 0x9aa0a6); } };
    const tyreWall = (u0, u1, sf, k) => {
      let i = 0; for (let u = u0; u < u1; u += stepAt(u, sf(u), 0.93)) { const p = P(u, sf(u)); for (let j = 0; j < 3; j++) cyl(solid, p.x, p.y - 0.01 + j * 0.27, p.z, 0.44, 0.26, TY[(i + j) % 2 + k], 10); cyl(solid, p.x, p.y + 0.8, p.z, 0.26, 0.012, 0x33363b, 10); i++; }
      for (let u = u0 - 0.5; u < u1 + 0.4; u++) { const sg = Math.sign(sf(u)), a = P(u, sf(u) - sg * 0.5), b = P(u + 1, sf(u + 1) - sg * 0.5); ts.quad(up(a, 0), up(b, 0), up(b, 0.84), up(a, 0.84), 0x565b63, null, true); ts.quad(up(a, 0.84), up(b, 0.84), up(b, 0.9), up(a, 0.9), 0xf2c230, null, true); }   // trak pred pnevmatikami
    };
    const cfence = (u0, u1, sf) => { let prev = null; for (let u = u0; u <= u1 + 0.01; u += stepAt(u, sf(u), 3)) { const p = P(u, sf(u)); cyl(solid, p.x, p.y - 0.05, p.z, 0.05, 3.1, 0xaeb4bb, 6); if (prev) { for (const h of [0.95, 1.5, 2.05, 2.6]) seg3(solid, up(prev, h), up(p, h), 0.035, 0x8f959c); seg3(solid, up(prev, 3.0), up(p, 3.0), 0.06, 0xaeb4bb); } prev = p; } };
    const tecpro = (u0, u1, s) => { let i = 0; for (let u = u0; u < u1; u += stepAt(u, s, 1.62)) { const M = F(u, s), col = i++ % 2 ? 0xd9342b : 0xdfe2e5; pb(solid, M, 0, 0.5, 0, 1.5, 1.0, 0.62, col); for (const x of [-0.42, 0.42]) pb(solid, M, x, 0.5, 0, 0.07, 1.02, 0.64, 0x6b7077); pb(solid, M, 0, 1.02, 0, 1.2, 0.04, 0.3, tint(col, 0.86)); } };
    const PAN = [0xf2c230, 0xf5f5f0, 0x2f8fd8, 0xf5f5f0, 0xe8792a, 0xf5f5f0, 0x3fb56a, 0xf5f5f0];
    const panels = (u0, u1, s) => { let i = 0; for (let u = u0; u < u1; u += stepAt(u, s, 3.1)) { const M = F(u, s); pb(solid, M, 0, 0.72, 0, 2.95, 0.9, 0.05, PAN[i++ % PAN.length]); for (const x of [-1.2, 1.2]) pb(solid, M, x, 0.55, Math.sign(s) * 0.06, 0.07, 1.1, 0.07, 0x8a9096); } };   // prazne barvne plošče, brez napisov
    const sC = s => () => s;

    armco(258, 298, sC(-(HW + 1.15))); panels(260, 296, -(HW + 1.95)); EXT.push([256, 300, -1, HW + 4.6]);
    armco(555, 582, sC(HW + 1.15));
    tecpro(412, 436, HW + 1.35);
    for (const [u0, u1, sg] of [[133, 159, -1], [308, 356, 1], [442, 508, 1], [588, 630, -1]]) { cfence(u0 - 1, u1 + 1, sC(sg * (HW + 1.95))); EXT.push([u0 - 3, u1 + 3, sg, HW + 3.6]); }
    panels(188, 215, -(HW + 1.95)); panels(368, 404, -(HW + 1.95)); EXT.push([186, 217, -1, HW + 3.6], [366, 406, -1, HW + 3.6]);
    armco(515, 550, gravel(515, 550, -1, 5.5));
    armco(636, 668, gravel(636, 668, 1, 6));
    tyreWall(676, 716, gravel(674, 718, -1, 6.5), 0);
    armco(726, 771, gravel(726, 771, 1, 6.5));
    tyreWall(781, 797, gravel(779, 799, -1, 6), 2);   // do ograje ob izvozu (mesto.js, od u = 800)

    /* ---- servisna pot z zapornico (notranja stran ovinka 13) ---- */
    { const u0 = 562, u1 = 567, far = HW + 12.5;
      for (let u = u0; u < u1; u++) { const cu = k => [HW, HW + 1.8, toe(k, -1), far], a = cu(u), b = cu(u + 1); for (let j = 0; j < 3; j++) tp.quad(P(u, -a[j], 0.02), P(u, -a[j + 1], 0.02), P(u + 1, -b[j + 1], 0.02), P(u + 1, -b[j], 0.02), 0x8b9098); }
      for (const u of [u0, u1 - 0.14]) { const cu = [HW, HW + 1.8, toe(u, -1), far]; for (let j = 0; j < 3; j++) tp.quad(P(u, -cu[j], 0.03), P(u, -cu[j + 1], 0.03), P(u + 0.14, -cu[j + 1], 0.03), P(u + 0.14, -cu[j], 0.03), 0xf2f2ec); }
      const M = F(564.5, -(HW + 2.7)); for (let i = 0; i < 6; i++) pb(solid, M, -2.25 + i * 0.9, 0.92, 0, 0.9, 0.11, 0.11, i % 2 ? 0xf5f5f0 : 0xd9342b); for (const x of [-2.75, 2.75]) pb(solid, M, x, 0.52, 0, 0.14, 1.04, 0.14, 0x8a9096);
      EXT.push([u0 - 2, u1 + 2, -1, far + 1]);
    }

    /* ---- table: številke ovinkov, razdalja do črte STOP, dve smerni tabli (manj puščic) ---- */
    CN.forEach(([u0, , out], i) => board(Math.max(1, u0 - 2), out * (HW + 2.8), i, 1, 1.25));
    board(691, HW + 2.7, 21, 1, 0.9); board(741, -(HW + 2.7), 20, 1, 0.9); board(791, HW + 2.7, 19, 1, 0.9);   // 150 / 100 / 50 m pred črto STOP
    board(414, -(HW + 2.7), 19, 1, 0.9); board(558, -(HW + 2.7), 19, 1, 0.9);                                  // 50 m pred ostrima ovinkoma 11 in 14
    board(457, HW + 3.1, 22, 4, 1.0, 440, false); board(142, -(HW + 3.1), 22, 4, 1.0, 130, true);

    /* ---- ob stezi: sodniška mesta, prazna tribuna, reflektorji, stolpa za kamero, zastave, bale, stožci ---- */
    const hut = (u, s) => {
      const M = F(u, s), tz = -Math.sign(s), W = 2.6, Dp = 2.0;   // tz: lokalna smer proti stezi
      pb(solid, M, 0, 0.06, 0, W + 0.5, 0.12, Dp + 0.5, 0xbdb9ae);
      pb(solid, M, 0, 0.67, -tz * Dp / 2, W, 1.1, 0.06, 0xf5f5f0); pb(solid, M, 0, 1.02, -tz * Dp / 2, W + 0.03, 0.22, 0.09, 0xf36a1c);
      pb(solid, M, 0, 0.45, tz * Dp / 2, W, 0.66, 0.06, 0xf5f5f0); pb(solid, M, 0, 0.8, tz * Dp / 2, W + 0.03, 0.06, 0.12, 0xf36a1c);
      for (const ex of [-1, 1]) { pb(solid, M, ex * W / 2, 0.67, 0, 0.06, 1.1, Dp, 0xf5f5f0); pb(solid, M, ex * W / 2, 1.02, 0, 0.09, 0.22, Dp + 0.03, 0xf36a1c); for (const ez of [-1, 1]) pb(solid, M, ex * W / 2, 1.27, ez * Dp / 2, 0.09, 2.3, 0.09, 0x8a9096); }
      pb(solid, M, 0, 2.46, tz * 0.15, W + 0.8, 0.1, Dp + 1.0, 0xf36a1c, 0, tz * 0.06); pb(solid, M, 0, 2.53, tz * 0.15, W + 0.2, 0.05, Dp + 0.4, 0xf5f5f0, 0, tz * 0.06);
      const lz = tz * (Dp / 2 + 0.45), lx = -W / 2 - 0.45;   // svetlobna plošča, obrnjena proti vozniku
      pb(solid, M, lx, 1.25, lz, 0.08, 2.5, 0.08, 0x8a9096); pb(solid, M, lx - 0.02, 2.15, lz, 0.1, 0.78, 0.78, 0x4a4f55);
      for (let i = 0; i < 4; i++) pb(solid, M, lx - 0.08, 1.97 + (i >> 1) * 0.36, lz + ((i & 1) - 0.5) * 0.36, 0.02, 0.26, 0.26, i === 3 ? 0x4fe07a : 0x7c8189);
      pc(solid, M, W / 2 - 0.35, 0.12, tz * (Dp / 2 + 0.28), 0.09, 0.5, 0xd9342b, 8); pc(solid, M, W / 2 - 0.35, 0.62, tz * (Dp / 2 + 0.28), 0.04, 0.1, 0x4a4f55, 6);
      [0x35a0ff].forEach((col, i) => { const x = 0.6 * i, z = -tz * (Dp / 2 - 0.14); pb(solid, M, x, 1.55, z, 0.04, 1.5, 0.04, 0xcdb48a); pb(solid, M, x + 0.2, 2.08, z, 0.38, 0.3, 0.02, col); });
      takeP(u, s, 3);
    };
    for (const [u, s] of [[118, -12.2], [200, 12.2], [322, -12.2], [476, -12.2], [571, -13], [606, 12.2], [700, 12.4]]) hut(u, s);

    { // prazna tribuna na notranji strani ovinka 7, ob štartnih mestih
      const uS = 284, M = F(uS, 15.4), n = 6, Ls = 16, z0 = -2.4, SC = [0x2f8fd8, 0xf2c230, 0x2f8fd8, 0xf2c230];
      for (let i = 0; i < n; i++) {
        const z = z0 + 0.4 + i * 0.8, h = 0.45 * (i + 1); pb(solid, M, 0, h / 2, z, Ls, h, 0.8, i % 2 ? 0xc9c6bd : 0xbdbab0);
        for (let k = 0; k < 4; k++) { const x = -Ls / 2 + 2.0 + k * 4.0; pb(solid, M, x, h + 0.05, z - 0.02, 3.5, 0.1, 0.42, SC[k]); pb(solid, M, x, h + 0.25, z + 0.24, 3.5, 0.34, 0.05, tint(SC[k], 0.88)); }
        for (const ex of [-1, 1]) pb(solid, M, ex * (Ls / 2 + 0.05), (h + 1.0) / 2, z, 0.1, h + 1.0, 0.8, 0xe9ecef);
      }
      const hb = 0.45 * n + 1.15; pb(solid, M, 0, hb / 2, z0 + 0.8 * n + 0.06, Ls + 0.2, hb, 0.12, 0xe9ecef); pb(solid, M, 0, hb + 0.04, z0 + 0.8 * n + 0.06, Ls + 0.3, 0.08, 0.2, 0xd9342b);
      for (let x = -Ls / 2; x <= Ls / 2 + 0.01; x += 2) pb(solid, M, x, 0.55, z0 - 0.12, 0.06, 1.1, 0.06, 0x8a9096); for (const y of [0.6, 1.08]) pb(solid, M, 0, y, z0 - 0.12, Ls, 0.05, 0.05, 0xaeb4bb);
      for (let x = -9; x <= 9; x += 3) takeP(uS + x * 0.6, 15.4, 4.5);
    }
    const flag = (u, s, col) => { takeP(u, s, 0.8); if (!col) return; const M = F(u, s); pc(solid, M, 0, 0, 0, 0.05, 6.6, COL.pole, 6); pc(solid, M, 0, 6.6, 0, 0.09, 0.1, 0xd8dde2, 6); pb(solid, M, 0.84, 5.95, 0, 1.6, 1.0, 0.03, col, 0.1); };   // brez barve: mesto ostane zasedeno, droga ni (manj drogov ob stezi)
    flag(273.2, 13.6, 0); flag(294.6, 13.6, 0x35c8ff); flag(FIN + 3, HW + 2.9, 0xf5f5f0); flag(FIN + 3, -(HW + 2.9), 0);
    [0, 0, 0, 0x3ecf6a, 0].forEach((col, i) => flag(262 + i * 8, -(HW + 3.6), col));

    const mast = (u, s) => {   // reflektorski drog; glava gleda proti stezi
      const M = F(u, s), tz = -Math.sign(s), H = 12, Mh = M.clone().multiply(mat(0, H + 0.2, tz * 0.2, 1, 1, 1, 0, tz * 0.5, 0));
      pb(solid, M, 0, 0.25, 0, 0.9, 0.5, 0.9, 0xbdb9ae); pc(solid, M, 0, 0.5, 0, 0.18, H - 0.3, 0xb5bbc2, 8, 0.55); pb(solid, Mh, 0, 0, 0, 3.0, 1.5, 0.12, 0x7a8087);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) pb(solid, Mh, -1.05 + i * 0.7, (j - 0.5) * 0.68, tz * 0.1, 0.56, 0.54, 0.1, 0xfff4cf);
      takeP(u, s, 1.5);
    };
    for (const [u, s] of [[74, -16], [330, -17], [474, -16], [298, 19], [607, 16], [797, 11.5]]) mast(u, s);

    const tower = (u, s) => {   // cevni stolp s kamero na stojalu (brez ljudi)
      const M = F(u, s), tz = -Math.sign(s), a = 0.9, H = 4.4, st = 0xaeb4bb;
      for (const ex of [-1, 1]) for (const ez of [-1, 1]) { pb(solid, M, ex * a, (H + 1.1) / 2, ez * a, 0.07, H + 1.1, 0.07, st); pb(solid, M, ex * a, 0.04, ez * a, 0.3, 0.08, 0.3, 0x7a8087); }
      for (const y of [0.5, 1.8, 3.1, H, H + 0.55, H + 1.1]) for (const ee of [-1, 1]) { pb(solid, M, 0, y, ee * a, 2 * a, 0.05, 0.05, st); pb(solid, M, ee * a, y, 0, 0.05, 0.05, 2 * a, st); }
      for (const [y0, y1, d] of [[0.5, 1.8, 1], [1.8, 3.1, -1], [3.1, H, 1]]) for (const ee of [-1, 1]) pb(solid, M, 0, (y0 + y1) / 2, ee * a, Math.hypot(2 * a, y1 - y0), 0.04, 0.04, 0x9aa0a6, 0, 0, d * Math.atan2(y1 - y0, 2 * a));
      pb(solid, M, 0, H + 0.06, 0, 2 * a + 0.3, 0.07, 2 * a + 0.3, 0xb89263);
      for (const z of [-0.22, 0.22]) pb(solid, M, a + 0.14, H / 2, z, 0.04, H, 0.04, 0x8a9096); for (let y = 0.4; y < H; y += 0.4) pb(solid, M, a + 0.14, y, 0, 0.03, 0.03, 0.44, 0x8a9096);
      for (const [dx, dz] of [[-0.3, 0.2], [0.3, 0.2], [0, -0.35]]) pb(solid, M, dx * 0.5, H + 0.72, tz * 0.3 + dz * 0.5, 0.035, 1.3, 0.035, 0x6b7077, 0, dz * 0.5, -dx * 0.5);
      pb(solid, M, 0, H + 1.48, tz * 0.3, 0.3, 0.26, 0.62, 0x6a7078); pb(solid, M, 0, H + 1.48, tz * 0.7, 0.2, 0.2, 0.24, 0x4a4f55); pb(solid, M, 0, H + 1.66, tz * 0.2, 0.08, 0.1, 0.3, 0x8a9096);
      takeP(u, s, 2.4);
    };
    tower(384, 13.2); tower(748, -12.6);

    const bale = (M, x, z, ry) => { const g = 0.9 + 0.14 * rnd(), Mb = M.clone().multiply(mat(x, 0.45, z, 1, 1, 1, ry || 0)); straw.add(G.box, Mb.clone().multiply(mat(0, 0, 0, 2.0, 0.9, 1.0)), new THREE.Color(g, g * 0.97, g * 0.94)); for (const tx of [-0.5, 0.5]) pb(solid, Mb, tx, 0, 0, 0.03, 0.92, 1.02, 0x2f7fd8); };
    for (const [u, s] of [[384, 13.2], [748, -12.6]]) { const M = F(u, s), tz = -Math.sign(s); bale(M, -1.1, tz * 1.9, 0.03); bale(M, 1.1, tz * 1.9, -0.05); }
    const kon = (u, s, ne) => { if (ne) { rnd(); return; } const p = P(u, s); box(solid, p.x, p.y, p.z, 0.42, 0.04, 0.42, COL.orange, rnd()); cyl(solid, p.x, p.y + 0.04, p.z, 0.16, 0.26, COL.orange, 8, 0.66); cyl(solid, p.x, p.y + 0.3, p.z, 0.105, 0.16, COL.white, 8, 0.62); cyl(solid, p.x, p.y + 0.46, p.z, 0.065, 0.2, COL.orange, 8, 0.35); };
    for (const u of [561.2, 567.8]) for (const s of [HW + 0.9, HW + 2.0]) kon(u, -s, s > HW + 1);
    for (let i = 0; i < 4; i++) kon(296.5 + i * 1.3, HW + 1.3 + i * 0.45, i > 0);   // od osmih stožcev ostanejo trije

    // grmi in nizka drevesa: predvsem na notranji strani ovinkov (kamera je vedno na zunanji), do 16 m od sredine steze
    const bush = (p, k) => { const g = pick(GREENS), n = 2 + Math.floor(rnd() * 2); for (let i = 0; i < n; i++) { const r = rr(0.5, 0.85) * k; blob(solid, p.x + rr(-0.6, 0.6) * k, p.y + r * 0.55, p.z + rr(-0.6, 0.6) * k, r, r * 0.75, r, tint(g, rr(0.85, 1.15)), rnd() * 6); } take(p.x, p.z, 1.2 * k); };
    const small = (p) => { const g = pick(GREENS), k = rr(0.8, 1.05); cyl(solid, p.x, p.y, p.z, 0.15 * k, 2.2 * k, COL.trunk, 6, 0.7); for (let i = 0; i < 3; i++) { const r = rr(1.1, 1.5) * k * (i ? 0.8 : 1), a = rnd() * 6.28, d = i ? rr(0.4, 0.9) * k : 0; blob(solid, p.x + Math.cos(a) * d, p.y + rr(2.6, 3.4) * k, p.z + Math.sin(a) * d, r, r * 0.82, r, tint(g, rr(0.9, 1.15)), rnd() * 6); } take(p.x, p.z, 2.4); };
    const ext = (u, sg) => { let m = 0; for (const q of EXT) if (q[2] === sg && u >= q[0] && u <= q[1]) m = Math.max(m, q[3]); return m; };
    for (let u = 132; u < 816; u += rr(5, 9)) {
      const ins = kv(u) > 0 ? 1 : -1;
      for (const sg of [ins, -ins]) {
        if (sg !== ins && rnd() < 0.45) continue;
        const s0 = Math.max(toe(u, sg) + 2.2, 10.3, ext(u, sg)); if (s0 > 15.6) continue;
        const p = P(u, sg * rr(s0, 15.9)); if (!free(p.x, p.z, 1.6)) continue;
        if (sg === ins && rnd() < 0.3 && free(p.x, p.z, 2.6)) small(p); else bush(p, rr(0.85, 1.3));
      }
    }

    /* ---- pot šole na parkirišču: črtkan rob pasu, sledi gum v ostrih zavojih, številke pred krogi lokacij ---- */
    const iEnd = LINE.findIndex((p, i) => i > LOCI[4] && p.z <= -37.5), hd = i => { const p0 = LINE[Math.max(0, i - 2)], p1 = LINE[Math.min(LINE.length - 1, i + 2)]; return Math.atan2(p1.z - p0.z, p1.x - p0.x); };
    for (let i = 4; i <= Math.min(iEnd, IG); i++) {
      const p = LINE[i], a = hd(i), nx = -Math.sin(a), nz = Math.cos(a);
      if (i % 8 < 4) for (const sg of [-1, 1]) rect(paint, p.x + nx * 4.3 * sg, p.z + nz * 4.3 * sg, 0.56, 0.13, 0xf2c230, -a, 0.027);
      let da = hd(Math.min(iEnd, i + 8)) - hd(Math.max(4, i - 8)); da = Math.atan2(Math.sin(da), Math.cos(da));
      if (Math.abs(da) > 0.55) { const o = -Math.sign(da) * 0.45; for (const g of [-0.78, 0.78]) rect(skid, p.x + nx * (o + g), p.z + nz * (o + g), 0.56, 0.2, 0x2a2d33, -a, 0.03); }
    }
    for (let k = 1; k <= 5; k++) {
      const i = LOCI[k] - 16, p = LINE[i], a = hd(i), f = new V3(Math.cos(a), 0, Math.sin(a)), r = new V3(-Math.sin(a), 0, Math.cos(a)), y = (p.y || 0) + 0.05;
      const cn = (df, dr) => new V3(p.x, y, p.z).addScaledVector(f, df * 1.3).addScaledVector(r, dr * 0.95);
      at.quad(cn(-1, -1), cn(-1, 1), cn(1, 1), cn(1, -1), 0xffffff, tile(22 + k), true);
    }

    /* ---- dodatne podrobnosti površine (lasten generator 51823, da se ostalo ne premakne): drobir gume zunaj idealne linije, umetna trava
       za robniki, poslikan asfaltni pas, linijski odtoki, grabljen pesek s sledmi koles, betonski zid za jekleno ograjo, črte ob servisni poti.
       Vse v obstoječih mrežah (tp, ts, temna prevleka): brez novih klicev risanja in brez novih stebričkov. ---- */
    { const r2 = mulberry(51823), q2 = (a, b) => a + (b - a) * r2();
      const tq = (u0, u1, a0, a1, col, dy, b0, b1) => tp.quad(P(u0, a0, dy), P(u0, a1, dy), P(u1, b1 == null ? a1 : b1, dy), P(u1, b0 == null ? a0 : b0, dy), col);
      for (let u = 20; u < FIN + 18; u += 0.4) {                                                   // drobir gume: zunanja stran ovinkov, stran od linije
        const o = sO(u), k = Math.abs(o) / 2.1; if (k < 0.3 || r2() > k * 0.85) continue;
        const sg = -Math.sign(o), s = cl(o + sg * q2(3.3, 6.6), -4.75, 4.75), w = q2(0.07, 0.18), l = q2(0.08, 0.22);
        dq(u, u + l, s, s + w, s, s + w, 3); if (r2() < 0.5) { const s2 = cl(s + q2(-0.5, 0.5), -4.75, 4.75); dq(u + 0.2, u + 0.34, s2, s2 + 0.12, s2, s2 + 0.12, 2); }
      }
      for (const [u0, u1, sg] of [[133, 159, -1], [185, 217, -1], [258, 297, -1], [412, 436, 1]]) for (let u = u0; u < u1; u++) {   // umetna trava za modrim pasom
        tq(u, u + 1, sg * (HW + 0.9), sg * (HW + 1.75), u % 2 ? 0x2f8442 : 0x2a783b, 0.016); if (u % 4 === 0) tq(u, u + 0.06, sg * (HW + 0.9), sg * (HW + 1.75), 0x226633, 0.02);
      }
      for (const [u0, u1, sg] of [[165, 179, 1], [225, 255, 1]]) {                                  // poslikan asfaltni pas: sivi asfalt s poševnimi modrimi in belimi polji
        for (let u = u0; u < u1; u++) tq(u, u + 1, sg * (HW + 0.9), sg * (HW + 1.78), 0x8b9098, 0.014);
        for (let u = u0 + 0.3, i = 0; u < u1 - 1.2; u += 1.5, i++) tp.quad(P(u, sg * (HW + 0.96), 0.02), P(u + 0.55, sg * (HW + 0.96), 0.02), P(u + 1.15, sg * (HW + 1.72), 0.02), P(u + 0.6, sg * (HW + 1.72), 0.02), i % 2 ? 0xeceee8 : 0x5d9bdc);
      }
      for (const [u0, u1, sg] of [[308, 356, -1], [442, 508, -1], [588, 630, 1]]) for (let u = u0; u < u1; u++) {   // linijski odtok v betonskem koritu ob robu
        tq(u, u + 1, sg * (HW + 0.04), sg * (HW + 0.36), u % 3 ? 0xb9b6ac : 0xaeaba1, 0.02); tq(u, u + 0.92, sg * (HW + 0.17), sg * (HW + 0.23), 0x24262a, 0.024);
      }
      for (const [u0, u1, sg, w] of [[515, 550, -1, 5.5], [636, 668, 1, 6], [674, 718, -1, 6.5], [726, 771, 1, 6.5], [779, 799, -1, 6]]) {
        const W = k => 0.9 + w * cl(Math.min((k - u0) / 7, (u1 - k) / 7), 0.12, 1);
        for (let o = 1.5; o < w + 0.5; o += 0.62) for (let u = u0; u < u1; u++) {                   // grabljen pesek: brazde vzporedno s stezo
          if (o > Math.min(W(u), W(u + 1)) - 0.3) continue; tq(u, u + 1, sg * (HW + o), sg * (HW + o + 0.13), (u + Math.round(o * 3)) % 5 ? 0xb5a47c : 0xd8caa4, 0.027);
        }
        const n = 2 + Math.floor(r2() * 2);                                                          // sledi koles z asfalta v pesek
        for (let i = 0; i < n; i++) { const us = Math.round(q2(u0 + 5, u1 - 16)), len = Math.round(q2(7, 12)), e = q2(2.2, Math.min(w, 4.6));
          for (const g of [-0.75, 0.75]) for (let u = us; u < us + len; u++) { const f = t => { const x = (t - us) / len; return sg * (HW - 1.6 + (e + 1.6) * x * x) + g; }, a = f(u), b = f(u + 1), hw = 0.13;
            for (let j = 0; j < (Math.abs(a) > HW + 0.9 ? 3 : 2); j++) dk.quad(P(u, a - hw, 0.036), P(u, a + hw, 0.036), P(u + 1, b + hw, 0.036), P(u + 1, b - hw, 0.036), D); } }
        if (u0 === 515 || u0 === 636 || u0 === 726) for (let u = u0 + 1; u < u1 - 1; u++) {   // betonski zid za jekleno ograjo (dve plasti varovanja)
          const s0 = sg * (HW + W(u) + 1.55), s1 = sg * (HW + W(u + 1) + 1.55), a = P(u, s0), b = P(u + 1, s1), a2 = P(u, s0 + sg * 0.3), b2 = P(u + 1, s1 + sg * 0.3), cc = u % 3 ? 0xc9c6bc : 0xbcb9ae;
          ts.quad(up(a, -0.05), up(b, -0.05), up(b, 0.95), up(a, 0.95), cc, null, true); ts.quad(up(a, 0.95), up(b, 0.95), up(b2, 0.95), up(a2, 0.95), 0xd6d3c9, null, true);
          if (u % 3 === 0) ts.quad(up(a, -0.05), up(P(u + 0.05, s0), -0.05), up(P(u + 0.05, s0), 0.95), up(a, 0.95), 0x8e8b84, null, true);
        }
      }
      { const u0 = 562, u1 = 567;                                                                    // servisna pot: prekinjena robna črta čez uvoz in zaporna polja
        for (let u = u0 - 3; u < u1 + 3; u += 1.5) tq(u, u + 0.8, -(HW + 0.1), -(HW + 0.26), 0xf2f2ec, 0.032);
        for (let i = 0; i < 5; i++) tp.quad(P(u0 + 0.5 + i * 0.85, -(HW + 2.2), 0.032), P(u0 + 0.85 + i * 0.85, -(HW + 2.2), 0.032), P(u0 + 1.35 + i * 0.85, -(HW + 3.4), 0.032), P(u0 + 1.0 + i * 0.85, -(HW + 3.4), 0.032), 0xe6e8e2);
      }
    }

    /* ---- drobnosti zadnjega kroga (lasten generator 88231): guma na notranjih robnikih, prah ob robu asfalta, sledi blata na izhodih ovinkov,
       na novo preplastena odseka s stiki. Vse v obstoječi temni prevleki: brez novih klicev risanja, brez novih predmetov ob stezi. ---- */
    { const r3 = mulberry(88231), q3 = (a, b) => a + (b - a) * r3(), E0 = HW - 0.8;
      const cq = (u0, u1, a0, a1, b0, b1, col, n) => { for (let k = 0; k < n; k++) dk.quad(pt(u0, a0, 0.038), pt(u0, a1, 0.038), pt(u1, b1, 0.038), pt(u1, b0, 0.038), col); };
      for (const [u0, u1, sg] of CN) {
        for (let u = u0 - 3; u < u1 + 3; u += q3(0.7, 2.0)) { const l = q3(0.8, 2.4), a = E0 + q3(0.04, 0.5), w = q3(0.1, 0.26); cq(u, u + l, -sg * a, -sg * (a + w), -sg * a, -sg * (a + w), D, 2); }           // guma na notranjem robniku
        for (let u = u1 - 8; u < u1 + 14; u += q3(1.2, 3.0)) { const l = q3(1.0, 3.0), a = E0 + q3(0.05, 0.5), w = q3(0.1, 0.24); cq(u, u + l, sg * a, sg * (a + w), sg * a, sg * (a + w), D, 1); }             // zunanji robnik na izhodu
        for (let i = 0; i < 3; i++) { const u = u1 - 5 + q3(0, 12), l = q3(7, 12), a0 = HW - q3(0.5, 1.4), a1 = HW + q3(0.9, 2.0);                                                                           // sledi blata: kolesi čez rob in nazaj
          for (const e of [0, 1.5]) { cq(u, u + l / 2, sg * (a0 + e * 0.2), sg * (a0 + e * 0.2 + 0.3), sg * (a1 - e * 0.3), sg * (a1 - e * 0.3 + 0.3), 0x5a4630, 3); cq(u + l / 2, u + l, sg * (a1 - e * 0.3), sg * (a1 - e * 0.3 + 0.3), sg * (a0 + e * 0.2), sg * (a0 + e * 0.2 + 0.3), 0x5a4630, 2); } }
      }
      for (let u = 4; u < L2 - 4; u += 2) for (const sg of [-1, 1]) { if (r3() < 0.3) continue; const w0 = q3(0.25, 0.6), w1 = q3(0.25, 0.6); cq(u, u + 2, sg * (E0 - w0), sg * E0, sg * (E0 - w1), sg * E0, 0xb7a684, 1); }   // prah ob robu asfalta
      for (const [f0, f1, a0, a1] of [[0.13, 0.19, -E0, E0], [0.41, 0.5, -E0, 0.05], [0.7, 0.76, -0.05, E0]]) { const u0 = Math.round(L2 * f0), u1 = Math.round(L2 * f1);                              // preplastena odseka: temnejši asfalt, zalita stika
        for (let u = u0; u < u1; u += 2) cq(u, u + 2, a0, a1, a0, a1, D, 1);
        for (const u of [u0, u1]) cq(u - 0.07, u + 0.07, a0, a1, a0, a1, D, 5); if (Math.abs(a0 + a1) > 1) for (let u = u0; u < u1; u += 2) { const c = Math.abs(a0) < 1 ? a0 : a1; cq(u, u + 2, c - 0.05, c + 0.05, c - 0.05, c + 0.05, D, 4); }
      }
    }

    scene.add(dk.mesh(new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.15, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), false, false));
    scene.add(at.mesh(new THREE.MeshBasicMaterial({ map: atlas, alphaTest: 0.5, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3 }), false, false));
  };
})();
