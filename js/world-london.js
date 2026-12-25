/* =========================================================================
   WORLD — London (theme 'london'): a city race through the centre of London (docs/proge/london.md). Its own builder (World.ext.london) in a
   file of its own, on World's shared corridor helpers (World.api: nrPrep's terrain from the track's dem and land cover) and the scenery data of
   js/data/london.js (OpenStreetMap, Copernicus DEM, ESA WorldCover, Meta / WRI canopy).
   The 60 m rule: the detail only within ~60 m of the road, as the chase camera sees it: the stone blocks along the streets in their OSM
   footprints (pale stone, brick, rows of windows, flat roofs and slate), the river wall of the embankment with its parapet and lamps, the plane
   trees, the street race's concrete blocks and catch fences. The famous buildings only as generic shapes, with no inscriptions, signs, statues
   or names: the clock tower and the palace by the river, its south tower, the abbey and the church by it, the domed hall, the column on the
   square (nothing on top), the gallery and the church on the square, the arch, the guards' house and the hall on Whitehall, the arched bridge,
   the railway bridge with its footbridges, the wheel and the hall across the river. Farther out only the town's roofs (the surface model).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const {
    Chunks, GB, IChunks, NRC, RB, TAU, addShore, atS, atSf, box, clamp, cone, crH, crowdCtx, crowdFinish, crowdRun, cyl, gable, hjCutMat,
    ico, inPoly, lerp, nrDem, nrDist, nrGH, nrGround, nrLC, nrLCf, nrNear, nrPrep, nrShade, nrTileGeo, nrTileOn, rng, shoreBand,
    sstep, valueNoise2, vary, waterMat, waterline
  } = API;
  let T;   // (World's, for the build under way)
  API.sync.push(() => { ({ T } = API); });
  const RIVER = 1.0;   // the Thames in the game (m above the sea, as the track's heights): about half tide at Westminster

  // a crown's triangles that nobody sees, out: those inside another lobe, and those on a lobe's inner side, facing the trunk close before the crown's core
  function lnPrune(g, LB) {
    const P = [], N = [], C = [], F0 = LB[0][5], keep = (t) => { for (let k = 0; k < 9; k++) { P.push(g.P[t + k]); N.push(g.N[t + k]); C.push(g.C[t + k]); } };
    for (let t = 0; t < g.P.length; t += 9) {
      if (t < F0) { keep(t); continue; }
      let o = 0; while (o + 1 < LB.length && LB[o + 1][5] <= t) o++;
      const v = [0, 1, 2].map(k => [g.P[t + k * 3], g.P[t + k * 3 + 1], g.P[t + k * 3 + 2]]), c = [0, 1, 2].map(k => (v[0][k] + v[1][k] + v[2][k]) / 3);
      const inn = (p, L, f) => Math.hypot(p[0] - L[0], (p[1] - L[1]) / L[4], p[2] - L[2]) < L[3] * f;
      if (LB.some((L, k) => k !== o && inn(c, L, 0.98) && v.filter(p => inn(p, L, 1.08)).length > 1)) continue;
      const L = LB[o], q = Math.hypot(L[0], L[2]); if (o && q > 0.05) { const d = ((c[0] - L[0]) * L[0] + (c[2] - L[2]) * L[2]) / q / L[3]; if (d < -0.38 && c[1] < 0.84) continue; }
      keep(t);
    }
    g.P = P; g.N = N; g.C = C;
  }

  // ---- the trees (unit height 1, instanced): 0 a London plane (a tall clear trunk, a broad high crown), 1 a smaller round tree of the gardens ----
  function lnTreeGeo(kind) {
    const g = new GB(), R = rng(5108 + kind), rs = API.ROCK_SMOOTH; API.ROCK_SMOOTH = true;
    const bark = [0.52, 0.5, 0.42];
    if (kind === 0) {   // (the bark flaked in pale and olive patches, four limbs, the crown of eighteen lobes, the light on the upper ones)
      cyl(g, 0, -0.02, 0, 0.036, 0.16, 5, [0.5, 0.48, 0.4], null, 0.03); cyl(g, 0, 0.14, 0, 0.03, 0.12, 5, [0.66, 0.64, 0.52], null, 0.027); cyl(g, 0, 0.26, 0, 0.027, 0.14, 5, bark, null, 0.022);
      for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + 0.4; beam(g, [0, 0.36, 0], [Math.cos(a) * 0.22, 0.6, Math.sin(a) * 0.22], 0.018, [0.6, 0.58, 0.47]); }
      const LB = [], ico = (g, x, y, z, r, sy, ...q) => { LB.push([x, y, z, r, sy, g.P.length]); API.ico(g, x, y, z, r, sy, ...q); };
      ico(g, 0, 0.66, 0, 0.27, 0.95, [0.21, 0.29, 0.14], R, 0.2);
      for (let k = 0; k < 7; k++) { const a = k * TAU / 7 + 0.2, q = 0.33 + R() * 0.05, v = R() * 0.04; ico(g, Math.cos(a) * q, 0.5 + R() * 0.12, Math.sin(a) * q, 0.125 + R() * 0.03, 0.85, [0.25 + v, 0.34 + v, 0.16], R, 0.35); }
      for (let k = 0; k < 6; k++) { const a = k * TAU / 6 + 0.5, q = 0.25 + R() * 0.04, v = R() * 0.04; ico(g, Math.cos(a) * q, 0.7 + R() * 0.08, Math.sin(a) * q, 0.13 + R() * 0.03, 0.85, [0.29 + v, 0.39 + v, 0.18], R, 0.35); }
      for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + 0.9; ico(g, Math.cos(a) * 0.13, 0.86 + R() * 0.05, Math.sin(a) * 0.13, 0.12 + R() * 0.03, 0.8, [0.36, 0.46, 0.22], R, 0.35); }
      lnPrune(g, LB);
    } else {
      cyl(g, 0, -0.02, 0, 0.035, 0.36, 5, [0.36, 0.31, 0.26], null, 0.026); ico(g, 0, 0.6, 0, 0.3, 0.95, [0.24, 0.35, 0.16], R, 0.25);
      for (let k = 0; k < 4; k++) { const a = k * TAU / 4 + 0.5; ico(g, Math.cos(a) * 0.25, 0.54 + R() * 0.12, Math.sin(a) * 0.25, 0.19, 0.9, [0.28, 0.41 + R() * 0.03, 0.19], R, 0.3); }
      ico(g, 0.04, 0.83, 0, 0.2, 0.8, [0.34, 0.47, 0.22], R, 0.3);
    }
    API.ROCK_SMOOTH = rs;
    const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  function lnGroundTex() {   // the paving under the vertex colours (512 px = 14 m, tileable): flagstones 0.87 x 0.44 m in courses, a shade apart, thin joints (OSM: surface=paving_stones on most of the footways)
    const S = 512, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), r = rng(5101), img = x.createImageData(S, S), d = img.data;
    const n1 = valueNoise2(5102, 40), wr = (f, i, j) => { const u = i / S, v = j / S; return f(i, j) * (1 - u) * (1 - v) + f(i - S, j) * u * (1 - v) + f(i, j - S) * (1 - u) * v + f(i - S, j - S) * u * v; };
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const o = (j * S + i) * 4, row = j >> 4, ii = (i + (row % 2) * 16) % S, joint = ii % 32 === 0 || j % 16 === 0, h = crH(ii >> 5, row, 7), h2 = crH(ii >> 5, row, 8);
      const k = (joint ? 0.76 : 0.84 + h * 0.13) + wr(n1, i, j) * 0.08 + (r() - 0.5) * 0.05;
      d[o] = Math.min(255, (196 + h2 * 5) * k); d[o + 1] = Math.min(255, 196 * k); d[o + 2] = Math.min(255, (194 - h2 * 6) * k); d[o + 3] = 255; }
    x.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }
  // ---- the facades: one picture of 32 rows (128 px = one window bay by one storey; repeats along the wall; the upper storeys
  // stand in it one over another, as on a wall, so that one or two quads carry them all), tinted by the
  // vertex colours; the glass bluish, so that Render's litWindows lights some of it at night (out.winMaps). The materials by OSM
  // (building:material, building:colour); the windows' shape is this world's own, no shop's name or sign anywhere ----
  const FR = 32, FROW = { sG: 0, shop: 1, sT: 2, s: 3, s1: 7, bG: 8, bT: 9, b: 10, gG: 15, g: 16, mG: 19, m: 20, wall: 25, brick: 29 };   // (the topmost of each stack: s 4 storeys, b 5, g 3, m 5, wall 4, brick 3)
  function lnFacadeTex() {
    const Q = 128, c = document.createElement('canvas'); c.width = Q; c.height = Q * FR; const x = c.getContext('2d'), r = rng(5103);
    let oy = 0; const f = (col, a, b, w, h) => { x.fillStyle = col; x.fillRect(a, oy + b, w, h); };
    const glass = (a, b, w, h) => { const g = x.createLinearGradient(a, oy + b, a + w * 0.6, oy + b + h); g.addColorStop(0, '#7f97b0'); g.addColorStop(0.45, '#56697f'); g.addColorStop(1, '#43566c'); x.fillStyle = g; x.fillRect(a, oy + b, w, h); f('rgba(0,0,0,0.35)', a, b, w, 3); f('rgba(0,0,0,0.25)', a, b, 2, h); };
    const sash = (a, b, w, h) => { glass(a, b, w, h); const W = '#eceae4'; f(W, a, b + h / 2 - 1, w, 3); f(W, a + w / 2 - 1, b, 2, h); f(W, a, b, 2, h); f(W, a + w - 2, b, 2, h); f(W, a, b + h / 4, w, 1); f(W, a, b + h * 3 / 4, w, 1); };   // (a sash window: two sashes, their bars)
    const stone = () => { f('#efebe2', 0, 0, Q, Q); for (let k = 0; k < 260; k++) f(r() < 0.5 ? 'rgba(0,0,0,0.03)' : 'rgba(255,255,255,0.05)', r() * Q, r() * Q, 2 + r() * 8, 1 + r() * 3); for (let y = 0, k = 0; y < Q; y += 16, k++) { f('rgba(0,0,0,0.09)', 0, y, Q, 1); for (let a = (k % 2) * 16; a < Q; a += 32) f('rgba(0,0,0,0.07)', a, y, 1, 16); } };
    const brick = () => { f('#ab9780', 0, 0, Q, Q); for (let y = 0, k = 0; y < Q; y += 4, k++) { f('rgba(235,225,205,0.3)', 0, y, Q, 1); for (let a = (k % 2) * 4 - 4; a < Q; a += 8) { const h = r(); f(h < 0.5 ? 'rgba(52,36,24,' + (0.05 + h * 0.3) + ')' : 'rgba(255,225,170,' + (h - 0.5) * 0.3 + ')', a, y + 1, 7, 3); } } };
    const row = (k, d, m = 1) => { for (let e = 0; e < m; e++) { oy = (k + e) * Q; x.save(); x.beginPath(); x.rect(0, oy, Q, Q); x.clip(); d(); x.restore(); } };   // (m storeys alike, one under another)
    const surround = (a, b, w, h) => { f('#f8f5ee', a - 7, b - 7, w + 14, h + 9); f('rgba(0,0,0,0.16)', a + w + 7, b - 5, 3, h + 8); f('#d8d2c5', a - 10, b + h + 2, w + 20, 5); f('rgba(0,0,0,0.28)', a - 9, b + h + 7, w + 18, 3); };
    row(FROW.sG, () => { stone(); for (let y = 12; y < Q - 12; y += 17) { f('rgba(0,0,0,0.26)', 0, y, Q, 3); f('rgba(255,255,255,0.3)', 0, y + 3, Q, 1); }   // rusticated stone, a round-headed window
      x.fillStyle = '#f4f0e7'; x.beginPath(); x.arc(64, oy + 44, 30, Math.PI, 0); x.fill(); f('#f4f0e7', 34, 44, 60, 66); x.fillStyle = '#56697f'; x.beginPath(); x.arc(64, oy + 44, 22, Math.PI, 0); x.fill(); sash(42, 44, 44, 60); f('#f8f5ee', 59, 10, 10, 14); f('#c9c2b3', 0, 114, Q, 14); f('rgba(0,0,0,0.25)', 0, 113, Q, 2); f('#f8f5ee', 0, 0, Q, 6); f('rgba(0,0,0,0.25)', 0, 6, Q, 2); });
    row(FROW.shop, () => { stone(); f('#33373b', 12, 12, 104, 108); f('#4b5055', 14, 14, 100, 14); glass(17, 32, 94, 74); for (const a of [47, 79]) f('#33373b', a, 32, 3, 74); f('#23262a', 14, 106, 100, 14); f('#f8f5ee', 0, 0, Q, 6); f('rgba(0,0,0,0.3)', 0, 6, Q, 3); f('#bdb6a8', 0, 118, 12, 10); f('#bdb6a8', 116, 118, 12, 10); });   // (a plain dark front, its fascia empty)
    row(FROW.s1, () => { stone(); surround(42, 32, 44, 76); sash(42, 32, 44, 76); x.fillStyle = '#f8f5ee'; x.beginPath(); x.moveTo(28, oy + 22); x.lineTo(64, oy + 5); x.lineTo(100, oy + 22); x.closePath(); x.fill(); f('rgba(0,0,0,0.3)', 28, 22, 72, 3); });
    row(FROW.s, () => { stone(); surround(44, 28, 40, 68); sash(44, 28, 40, 68); }, 4);
    row(FROW.sT, () => { stone(); surround(46, 52, 36, 50); sash(46, 52, 36, 50); f('#f8f5ee', 0, 26, Q, 8); f('rgba(0,0,0,0.3)', 0, 34, Q, 4); for (let a = 2; a < Q; a += 10) f('rgba(0,0,0,0.16)', a, 27, 5, 6); f('#e4dfd3', 0, 0, Q, 24); });
    row(FROW.bG, () => { f('#efeae0', 0, 0, Q, Q); for (let y = 14; y < 110; y += 19) f('rgba(0,0,0,0.13)', 0, y, Q, 2); surround(44, 30, 40, 66); sash(44, 30, 40, 66); f('#f6f3ec', 0, 0, Q, 6); f('rgba(0,0,0,0.3)', 0, 6, Q, 3); f('#c4bdae', 0, 114, Q, 14); });   // the terrace's stuccoed ground floor
    const bw = (b, h) => { x.fillStyle = '#a5775c'; x.beginPath(); x.moveTo(38, oy + b - 13); x.lineTo(90, oy + b - 13); x.lineTo(84, oy + b); x.lineTo(44, oy + b); x.closePath(); x.fill(); for (let a = 46; a < 86; a += 5) f('rgba(240,225,200,0.4)', a, b - 13, 1, 13); sash(44, b, 40, h); f('#ece6d9', 40, b + h, 48, 6); f('rgba(0,0,0,0.3)', 41, b + h + 6, 46, 3); };
    row(FROW.b, () => { brick(); bw(30, 68); }, 5);
    row(FROW.bT, () => { brick(); bw(54, 50); f('#e9e3d6', 0, 0, Q, 8); f('#e9e3d6', 0, 26, Q, 6); f('rgba(0,0,0,0.3)', 0, 32, Q, 3); });
    const lancet = (a, w, b, h) => { x.fillStyle = '#d2cab8'; x.beginPath(); x.moveTo(a - 4, oy + b + h); x.lineTo(a - 4, oy + b + 14); x.quadraticCurveTo(a, oy + b, a + w / 2, oy + b - 8); x.quadraticCurveTo(a + w, oy + b, a + w + 4, oy + b + 14); x.lineTo(a + w + 4, oy + b + h); x.closePath(); x.fill();
      x.fillStyle = '#56697f'; x.beginPath(); x.moveTo(a, oy + b + h); x.lineTo(a, oy + b + 16); x.quadraticCurveTo(a + 2, oy + b + 4, a + w / 2, oy + b - 2); x.quadraticCurveTo(a + w - 2, oy + b + 4, a + w, oy + b + 16); x.lineTo(a + w, oy + b + h); x.closePath(); x.fill(); f('#e8e1d1', a + w / 2 - 1, b, 3, h); f('#e8e1d1', a, b + h * 0.55, w, 2); f('rgba(0,0,0,0.25)', a, b + 14, 2, h - 14); };
    const gothic = (b, h) => { stone(); lancet(30, 28, b, h); lancet(72, 28, b, h); f('#f8f3e8', 0, 0, 11, Q); f('rgba(0,0,0,0.32)', 11, 0, 5, Q); f('rgba(0,0,0,0.12)', 4, 0, 1, Q); f('rgba(0,0,0,0.12)', 8, 0, 1, Q); };   // pointed windows in pairs between buttresses
    row(FROW.gG, () => { gothic(30, 74); f('#c9c0ac', 11, 114, 117, 14); }); row(FROW.g, () => { gothic(20, 78); for (let a = 20; a < 126; a += 12) { f('rgba(0,0,0,0.2)', a, 108, 7, 14); } f('rgba(0,0,0,0.2)', 11, 102, 117, 2); }, 3);
    row(FROW.m, () => { f('#e4e4e2', 0, 0, Q, Q); glass(8, 18, 112, 78); for (const a of [35, 63, 91]) f('#4c5156', a, 18, 3, 78); f('rgba(0,0,0,0.15)', 0, 98, Q, 3); f('rgba(0,0,0,0.08)', 0, 0, 2, Q); }, 5);
    row(FROW.mG, () => { f('#d6d6d3', 0, 0, Q, Q); glass(4, 12, 120, 106); f('#4c5156', 62, 12, 4, 106); f('#8b8d8e', 0, 118, Q, 10); });
    row(FROW.wall, stone, 4); row(FROW.brick, brick, 3);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }
  const fV = (row, m) => [1 - (row + m) / FR + 0.0006, 1 - row / FR - 0.0006];   // (the v of m storeys, the topmost at row)
  function lnRailTex() {   // iron railings (128 px = 1 m by 1.2 m): upright bars with points, two rails (alpha)
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.fillStyle = 'rgba(28,28,30,0)'; x.fillRect(0, 0, 128, 128); x.fillStyle = '#ffffff';
    for (let a = 6; a < 128; a += 21.33) { x.fillRect(a, 8, 6, 120); x.beginPath(); x.moveTo(a - 2, 14); x.lineTo(a + 3, 0); x.lineTo(a + 8, 14); x.fill(); } x.fillRect(0, 20, 128, 6); x.fillRect(0, 108, 128, 6);
    const t = new THREE.CanvasTexture(c); t.wrapS = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }
  // OSM's tags of the buildings (index into LN_DATA.bld + a letter): building:material and building:colour: b brown brick, y yellow, r red, s stone
  // or light grey, w plaster or white, g glass and concrete. © OpenStreetMap contributors (ODbL 1.0), taken on 25 December 2026
  const LN_MAT = '12s 21b 22b 31b 32b 70b 152s 195s 196s 197s 199s 202s 203s 207s 208s 209b 216s 217s 219s 231s 245b 263b 264w 265s 311g 331s 334g 335s 347b 349b 350s 351b 356b 396s 405s 407w 408s 409s 410s 411w 416b 420s 424g 425g 427b 442b 443b 444w 445b 446b 451w 454b 466w 467b 471b 472w 475w 477w 478w 479b 480b 481b 482b 484b 485b 486w 487b 488w 489b 490b 491b 509y 512s 515y 525w 531b 532b 537b 545w 546b 550b 555b 561b 562b 564s 565b 566s 569b 572b 573w 575w 576w 578b 579b 580w 581w 583b 584b 586b 587b 588b 591b 595b 596b 598b 601b 603b 604b 605b 608b 609b 610b 611b 613s 615b 617b 618s 620s 622w 632w 644b 648w 652b 654w 655w 656b 658b 659w 660w 661w 662w 663y 666w 667w 668w 669b 670b 671b 672b 674b 676b 677b 678w 679b 680b 683b 684w 702s 716s 719b 730b 755s 762b 765b 770b 773b 774y 775b 778b 779b 780w 781b 783b 784b 785b 787b 788w 789b 791s 796w 797s 800b 801b 802r 803b 806s 819s 820s 822s 823b 824b 827s 829b 832g 837s 841s 842s 845b 846b 847b 850b 893b 897s 912s';
  // the lawns, the gardens, the parks and the flower beds within 65 m of the lap (OSM landuse=grass, flowerbed, leisure=garden, park, natural=wood), outlines [x, z, …] to ~1 m
  const LN_GREEN = [[537,839,546,806,585,695,623,615,616,588,589,586,605,571,620,553,626,552,629,546,695,581,758,606,753,631,743,628,692,746,658,843,624,855,628,904,623,905,618,856,562,864,542,865],[498,650,523,629,570,601,589,587,614,589,621,614,593,669,592,678,584,694,545,783,528,835,488,830,485,832,413,816,458,715,469,688,478,673],[692,474,693,470,691,469,685,493,727,514,735,500,716,497,702,484,703,483],[672,510,692,520,689,528,679,523,668,517],[647,540,652,547,657,546,659,547,664,545,668,550,671,547,675,551,680,554,681,559,689,563,692,562,696,550,696,545,699,539,703,538,711,538,714,541,720,542,730,548,733,548,738,543,738,552,742,556,755,561,760,559,767,559,769,555,771,555,773,559,771,566,777,571,777,573,772,578,774,581,773,585,766,588,761,584,762,575,747,571,746,568,742,567,738,563,710,549,710,557,707,560,709,562,723,563,729,565,731,570,730,573,735,578,735,583,738,591,747,592,747,595,751,595,760,603,763,612,759,621,760,626,749,639,741,643,740,649,736,658,736,666,731,675,729,683,724,689,714,716,709,722,710,728,706,732,702,748,698,751,682,789,675,801,668,802,660,796,656,787,651,792,642,793,638,791,630,795,627,791,624,781,625,771,634,770,639,774,663,778,683,745,684,727,689,714,696,712,694,705,700,687,693,679,698,670,691,667,691,659,686,650,673,637,664,636,660,639,650,639,641,626,635,633,637,645,625,666,619,665,614,667,599,700,589,706,586,718,578,727,574,738,565,747,564,758,538,757,536,749,545,719,552,715,552,708,559,696,556,686,554,671,562,662,574,665,579,653,593,647,604,627,595,621,600,610,602,597,588,594,586,590,606,571,620,554,620,547,629,536,637,518,642,517],[641,295,650,303,660,306,667,305,668,307,660,308,649,305,638,297],[617,261,615,258,616,255,621,258,627,259,628,261],[629,248,629,250,627,251,625,246,631,232,633,232,635,235,629,243],[627,284,635,294,637,293,634,282],[665,398,680,400,684,370,669,368],[580,227,585,228,582,239,579,238],[604,371,637,376,643,343,617,312,603,302,596,300,544,297,543,304,597,310,597,306,609,308,615,317,614,340,609,346],[24,631,1,631,1,634,-8,634,-10,606,-14,606,-13,554,8,559,14,526,21,534,26,565],[47,593,60,591,82,601,100,602,140,598,141,601,120,765,107,934,104,935,96,933,83,914,81,907,49,692],[81,995,86,1113,91,1113,103,976,92,975,83,986],[50,567,143,578,140,598,100,602,82,601,60,591,47,593,47,576],[21,534,16,534,12,559,25,562],[26,565,21,564,20,627,24,627],[11,562,-0,626,20,627,21,564],[-33,466,-3,461,-3,467,-0,467,1,469,0,477,-2,478,-3,501,-5,502,-8,507,-8,514,-21,512,-21,507,-39,503,-42,498,-40,470],[8,561,-11,558,-13,597,-4,597,-5,604,-7,604,-8,626,-4,626],[-23,498,-21,498,-21,500,-6,504,-8,514,-21,512,-21,507,-31,505,-25,502],[-3,467,-20,469,-23,495,-5,502,-2,500,-2,493,-4,490,-13,489,-11,477,-2,478,0,477,1,469,-0,467],[-48,516,-31,519,-32,527,-49,525],[-14,562,-29,561,-29,555,-73,550,-86,549,-86,553,-94,617,-34,635,-17,635],[292,-462,302,-458,347,-547,393,-608,456,-672,484,-696,514,-718,509,-721,496,-721,465,-709,433,-690,432,-692,407,-679,405,-682,262,-575,232,-546,207,-503,237,-473,250,-462,255,-461,262,-461,270,-475,275,-477,282,-489,300,-480],[284,-558,263,-550,251,-542,247,-539,247,-531,260,-525,265,-528,270,-527,307,-562,305,-566],[310,-558,313,-556,294,-511,274,-519,274,-523],[294,-551,292,-553,263,-543,264,-538,290,-547],[285,-517,289,-515,301,-545,299,-546,295,-543],[195,-140,166,13,126,11,142,-96,144,-111,148,-118,154,-122,162,-124,165,-148],[30,274,29,275,40,287,49,285,91,287,98,284,103,283,103,278],[127,283,143,284,143,280,172,282,169,310,124,305],[18,355,15,408,18,414,27,417,37,359],[23,281,21,282,21,294,29,294,33,293],[24,-80,24,-57,29,-57,29,-51,25,-50,26,-33,32,-34,32,-26,27,-26,27,-9,29,-9,30,10,46,15,52,6,50,-81],[25,328,36,331,27,319,25,321],[142,-96,136,-96,130,-51,135,-50],[135,-48,129,-49,124,-10,121,10,126,11],[155,12,177,-103,176,-111,173,-116,169,-118,166,-115,163,-116,161,-120,156,-119,152,-115,148,-109,131,11],[173,-146,169,-122,178,-115,181,-103,159,12,166,13,195,-140],[38,313,42,317,69,322,71,314,71,322,80,324,82,322,84,306,82,304,41,302,39,304],[91,287,98,289,101,296,100,293,102,283],[519,310,450,302,443,353,512,362],[485,311,454,307,449,342,480,346],[-78,-611,-112,-601,-110,-594,-83,-601,-79,-605],[-199,-579,-197,-574,-191,-573,-175,-577,-177,-584],[-125,-599,-123,-590,-114,-593,-116,-600],[-174,-585,-172,-578,-162,-580,-164,-588],[-100,-245,-95,-246,-90,-228,-81,-231,-76,-209,-90,-207],[-61,-85,-48,-86,-47,-80,-50,-77,-49,-74,-46,-72,-63,-69,-64,-73,-67,-73,-68,-84],[-61,-85,-61,-89,-63,-89,-65,-112,-63,-113,-63,-116,-71,-115,-69,-85],[-56,263,-56,270,-20,273,-19,266],[-58,281,-62,329,-13,334,-9,330,-5,286],[-62,387,-59,390,-60,397,-65,397,-68,394,-68,387],[-82,355,-73,353,-76,390,-77,393,-81,395,-155,391,-154,388,-107,363],[-9,401,-6,424,-36,416,-46,404,-56,403,-56,401,-30,404,-30,397,-17,399,-15,394,-12,394],[-65,360,-55,361,-55,364,-49,363,-49,371,-14,371,-14,377,-11,377,-11,362,-12,359,-18,356,-65,354],[-60,363,-59,375,-62,378,-66,378,-65,363],[-57,397,-57,387,-55,387,-55,393,-39,393,-39,397,-30,397,-30,400],[-61,-21,-64,-15,-64,-6,-41,-7,-42,-24,-54,-23],[-58,281,-16,285,-15,282,-58,278],[-99,261,-102,303,-111,305,-115,260,-114,249,-106,250,-107,261],[-3,464,-18,465,-22,467,-23,471,-33,466,-3,461],[-7,452,-1,451,-1,454,-4,455,-42,460,-42,458,-27,453,-9,453],[-68,167,-71,203,-39,206,-38,195,-45,193,-46,187,-44,181,-36,179,-35,170],[460,-831,466,-830,479,-805,477,-801,470,-798,467,-804,459,-799,455,-807,452,-805,441,-824],[786,-850,790,-837,764,-829,763,-832,761,-832,761,-835,767,-842],[418,848,432,851,430,862,418,860],[407,901,395,900,401,867,412,869],[390,948,388,960,385,952,384,948],[357,924,363,925,388,819,386,817,379,815,374,819],[351,969,357,932,361,933,361,936,361,944,356,968,354,970],[405,940,404,949,426,952,427,942],[435,951,469,945,469,946,435,954],[465,857,452,863,451,861,453,852,466,854],[423,907,445,906,459,912,456,918,437,913,421,912],[440,877,442,880,442,886,440,893,430,895,434,876],[445,964,415,989,411,991,407,989,396,974,397,969,398,959,401,962,447,952,449,960],[445,964,413,991,407,989,396,974,397,971,445,964,441,962,427,965,423,967,425,971,422,975,419,977,415,976,412,973,404,974,397,971,397,966,408,972,411,970,416,964,422,965,425,962,443,959,447,962,397,966,398,959,401,962,447,952,449,960,447,962],[241,-330,242,-337,239,-344,235,-349,228,-353,219,-354,197,-346,153,-176,200,-164,219,-257],[36,-161,45,-163,47,-140,46,-140,44,-152,38,-151],[54,-167,72,-170,76,-170,76,-159,55,-158],[207,-303,205,-306,206,-311,211,-313,214,-311,215,-306,213,-303],[121,-157,144,-154,121,-161],[144,-153,165,-148,162,-124,152,-121,146,-116,142,-97,136,-98],[201,-286,200,-289,201,-294,206,-296,209,-294,210,-289,208,-286],[185,-217,183,-219,184,-224,188,-226,191,-225,193,-220,192,-217],[176,-185,171,-191,171,-199,174,-203,181,-207,185,-207,192,-203,195,-196,191,-186,184,-183],[191,-254,188,-257,186,-265,189,-272,196,-276,200,-276,207,-273,210,-262,206,-256,199,-253],[212,-323,209,-325,206,-333,209,-341,216,-345,220,-345,227,-341,230,-330,226,-324,220,-321],[225,-318,212,-273,202,-280,190,-280,203,-324,213,-317,219,-316],[206,-250,196,-205,186,-211,174,-210,183,-255,193,-248,200,-248],[265,-512,272,-515,291,-506,287,-500,274,-492]];
  // the marked crossings on the lap (OSM highway=crossing with markings or signals) [x, z]
  const LN_CROSS = [[13, -6], [-5, -154], [-25, -184], [-50, -308], [-96, -420], [-141, -455], [-182, -471], [-76, -573], [-56, -512], [25, -568], [83, -608], [148, -670], [328, -798], [361, -804], [454, -859], [474, -875], [501, -904], [508, -985], [591, -1090], [621, -1102], [698, -1111], [721, -1107], [806, -1063], [817, -1042], [758, -825], [751, -809], [506, -696], [442, -645], [301, -431], [259, -361], [206, -137], [159, 249], [175, 267], [529, 278], [586, 290], [669, 311], [673, 330], [659, 350], [637, 503], [510, 625], [369, 979], [90, 957], [70, 933], [58, 816], [37, 654], [25, 514], [-4, 354], [-79, 338], [-74, 260], [-7, 226], [16, 120], [16, 38]];
  // OSM's street furniture and river moorings by the lap, metres [x, z] (© OpenStreetMap contributors, ODbL)
  const LN_OSM = {
    // traffic signals (highway=traffic_signals and signalled crossings): the nearside pole and the travel direction [x, z, degrees]
    signals: [[-163.6, -487.7, 76], [-143.9, -438.8, -147], [-179.2, -453.5, -174], [-148.5, -469.9, 5], [-139.5, -471.2, -3], [-100.1, -404.4, -122], [-107, -411.3, -126], [-80.8, -428.4, 92], [-118.3, -418.9, 145], [-134.9, -422.2, -58], [-127.6, -425.6, -65], [50.2, -572.4, 138], [33.9, -557.8, 140], [-89.1, -485.4, -28], [-57.4, -475.8, 120], [-211.6, -557.4, -6], [160.4, -664.2, 141], [91, -607.3, 140], [-54.1, -275.6, -106], [-28.3, -183.5, -105], [-42.7, -305.4, -24], [-39.8, -298.8, 156], [-32, -302.2, 155], [-46.1, -520.5, -42], [71.7, -614.7, -40], [-65.6, -503.4, -88], [-63.6, -604.9, 82], [-63.1, -593.7, 87], [-89.5, -573, -74], [-79.8, -594.9, -72], [-63.7, -576.2, 86], [-63.2, -304.4, -108], [15.9, -565.9, -43], [21.7, -571.1, -44], [-55.5, -588.4, 1], [-85.5, -561.5, -105], [-52.9, -524, 79], [-12.5, -197.8, 75], [-10.1, -188.3, 77], [-46.6, -315.2, 71], [10.8, -592.7, -4], [18.9, -593, -1], [-33.8, -499.3, 140], [-42.5, -497.5, 135], [-184.2, -458.5, -170], [-192.6, -472.5, -26], [-162.5, -477, 3], [-63.4, -442.7, -179], [516, -913, 90], [700.9, -1094.6, -82], [808, -1079.8, 39], [816.4, -1070.7, 55], [798, -1056.6, -125], [828.7, -1048.5, 67], [807.9, -1039.5, -113], [811.7, -1030.7, -109], [492.8, -858.6, -112], [833.7, -1054.9, 164], [804.7, -1046.2, 158], [825.1, -1056.7, -22], [739.1, -820.7, -48], [747.1, -828, -110], [525.2, -738.6, 64], [529, -731, 64], [526.3, -704.7, -131], [516, -725, 49], [553, -718.4, 151], [765.9, -807, 164], [577.9, -1096.7, -29], [585.6, -1100.7, -25], [595.4, -1081.3, 155], [489.5, -707.5, -59], [516.4, -699.3, 149], [506.3, -720.2, -31], [506.8, -729.8, 8], [507.9, -693.1, 147], [755.9, -799, 164], [771.3, -815.8, -175], [488.3, -903.7, -49], [512.5, -899.5, 112], [882.2, -894.4, -17], [50.7, 944.8, 4], [81.2, 967.1, 94], [65.5, 936.9, -86], [57.4, 958.5, -177], [88.5, 937.3, 92], [83.5, 916.4, 93], [62.7, 921.1, -87], [92.6, 944.7, 4], [728.3, 255.1, 83], [-12.5, 228.8, -83], [-2.2, -155, 76], [-92.6, 254.1, -102], [-20.7, 236.8, -20], [18.5, 109.8, 92], [18.3, 120, 92], [17.9, 37.4, 86], [-0.9, 38.1, -92], [-3.1, -5.8, -92], [-18.2, -141, -104], [-20.5, -150.6, -103], [15.4, -12.7, 86], [0.5, -177, -12], [11.9, -163.8, 163], [4.8, -161.4, 154], [-0.7, 125.3, -86], [6.8, 243.7, 88], [-83.5, 245.7, -40], [33, 265.7, -177], [25.2, 265.2, -176], [26.2, 251.2, 4], [15.2, 243.8, 91], [15.5, 236.2, 92], [163.3, 237.1, 87], [164.4, 245.6, 87], [127.3, 257, 5], [177.8, 256.9, 5], [173.3, 280.4, -175], [180.4, 281.4, -176], [498.2, 620.1, -36], [254.9, -349.9, -160], [246, -340.3, -100], [275, -355.7, 114], [263.3, -340.9, 113], [254.7, -339.4, -70], [218.6, -177.5, 103], [256.8, -375.4, 30], [452.1, -642.2, 138], [435.2, -650.9, -43], [295.5, -439.7, -63], [309, -426, 120], [-17.6, 358.3, 132], [-77.4, 352.4, -162], [-87.4, 347.1, -155], [11.3, 341.9, 92], [11.1, 351.8, 92], [-96.2, 338.6, -60], [10.7, 281.6, 91], [-13.3, 365, -105], [-12.9, 379.3, -87], [32.3, 506.2, 79], [16, 516.1, -101], [529.3, 273.3, 4], [527.7, 292.1, -176], [682.7, 330, 149], [740.1, 274.4, 6], [737.2, 289.1, 52], [723.7, 300.3, -152], [590.6, 271.1, 4], [687.5, 280.7, -44], [664.7, 302.7, -33], [734, 260.8, 80], [590.4, 295.7, -176], [644.9, 348.7, -87], [651.8, 304.9, 16], [666.8, 351.3, 94], [521.5, 273.4, 3], [535.5, 292.1, -177], [520.4, 628.7, 151], [642.4, 504.1, 120], [619.6, 503.5, -68], [513.7, 632.8, 148], [216.9, -140.2, 102], [194.2, -135.9, -78], [136.9, 246.9, -81], [202.1, -162.1, 15], [209.7, -155.6, 16], [382, 980, 86], [352.8, 1022.1, -84], [346.8, 984.6, 6], [358.5, 979.2, -89], [360.1, 1021.2, -75], [399, 1011.6, -175], [388.7, 1010.8, -175], [396.1, 995.7, 4], [379.4, 987.3, 92], [91, 968.1, -174], [359, -799.4, -124], [482.8, -870.3, 135], [369.8, -809.2, 148], [339.3, -790.3, 148], [141.3, -672, -39], [319.6, -799.1, -32], [346.7, -816, -32], [436.2, -869.6, -31], [460.1, -859.8, 153], [356.3, -822.4, 55], [457.2, -881.4, -31], [467.1, -887.3, -33], [455.7, -850.3, -123], [501.7, -882.4, 65], [488.9, -985.6, 26]],
    // bus stops with shelter=yes: [x, z, the direction away from the carriageway]
    shelters: [[-20.5, -535.8, -127], [-1.4, -552.5, -127], [-0.5, -593.2, -96], [56.5, -578.8, 46], [-8.4, -523.2, 50], [-77.5, -548.1, 165], [-56.3, -537.6, -10], [-15, -216.6, -18], [514.4, -1018.3, -154], [533.3, -1050.2, -145], [556.1, -1050.4, 46], [519.6, -984, 13], [56.6, 846.2, 171], [73.3, 866, -10], [70.7, 848, -9], [-6.4, 166.8, -175], [16.7, 198.4, 3], [464.1, 288, 90], [45.1, 630.7, -3], [572.6, 275, -87], [568.3, 295.5, 93], [627, 534.2, 30], [161.1, 188.6, 4], [368.6, 928.8, 180], [381.7, 892.4, 13], [214.3, -707.4, 54], [400.2, -831.8, 58], [473.3, -998.2, -59], [303.8, -790.3, -124]],
    // booth=K6: [x, z, 1 = colour=black]
    phones: [[20.8, -574.9], [-71.4, -387.5, 1], [-231.4, -552.8], [-74.8, -336], [-94.6, -400.4, 1], [19, -578.3], [19.6, -577.2], [7.1, -581.7, 1], [8.1, -581.6, 1], [84.1, -596.9, 1], [-193.7, -480.1], [3.6, -532], [4.4, -532.6], [20.2, -576.2], [513.1, -689.4], [789.1, -1037.1, 1], [534.2, -933.3], [-94.7, 230.1], [-19, 223.5], [-17.5, 206.6], [-6.5, 156.1], [-14.6, 171], [312.1, -411.6], [303.3, -449.1, 1], [526.7, 268.2], [526, 268.7], [223.8, -142.1], [174.8, 166.6], [174.6, 168.6], [356.9, 931.6], [313.4, -775.5], [312, -774.8], [282.8, -755.5], [192.4, -691.6], [391.6, -840], [317.1, -818], [437, -867.9], [492.2, -929.1], [196.2, -694.3], [313, -816, 1], [124.6, -637.8, 1]],
    basins: [[-150.9, -520.7, 3.2], [-102, -533.6, 3.2]],                       // amenity=fountain on the square [x, z, radius]
    plinths: [[-160.2, -494.2, -15], [-82.3, -514.8, -15]],                    // historic=memorial at the square's north corners
    obelisks: [[349, 983.9, 6], [345.3, 1008.1, 6], [95.2, 974, 3], [100.2, 933.6, 3]],   // man_made=obelisk at the southern bridge's ends
    // man_made=pier: the outlines [x, z, ...]
    piers: [[804.2, -800.9, 799.7, -782.8, 807.9, -785.1, 808.2, -784, 804.6, -782.9, 805.9, -777.6, 777.2, -769.3, 775, -776.1, 797.4, -782.2, 802.3, -801, 800.6, -806.8, 804.8, -807.8, 806.2, -803.4, 824.1, -799.6, 832.3, -801.3, 833.8, -795.9, 830.4, -794.9, 831.3, -791.1, 829.2, -790.7, 828.5, -794.6, 819.8, -792.1, 818.1, -798.5, 805.6, -801.1],
      [711.2, -751.8, 713, -746.7, 746.5, -758.2, 746.1, -759.4, 759.8, -764.1, 759.5, -765, 763.9, -766.5, 762.5, -770.4, 729.3, -759, 729.6, -758.1],
      [513, -676.7, 517.1, -671, 521.6, -674.3, 525.8, -668.1, 547.2, -681.4, 550.8, -675.8, 518, -648.1, 512.3, -648.8, 510, -646.8, 509.9, -641.2, 456.7, -596.1, 458.9, -593.2, 457.7, -592, 459.6, -590, 570.5, -682.9, 568.1, -685.6, 565.2, -683.1, 563, -685.6, 553.5, -677.8, 549.9, -683.1, 563, -691.3, 561.8, -692.9, 567.4, -696.5, 562.7, -704.5, 520.3, -678.2, 518.8, -680.6],
      [364, -479.3, 369.2, -476.6, 371.7, -481.4, 376.7, -486.1, 377.9, -485.4, 339.4, -408.8, 329.9, -388.8, 328.6, -389.5, 329.3, -395.8, 331.5, -400.4, 326.3, -402.9, 333.9, -418.5, 324.8, -423.1, 326.8, -427.2, 335.8, -422.9, 362.8, -476.9, 339.4, -457, 337.4, -457.9, 357.2, -474.8, 363.4, -479.8],
      [203.3, 175.3, 202.8, 182.2, 187.9, 198.4, 188.1, 192.1],
      [180.7, 187.4, 186.6, 187.8, 203.6, 169.4, 209.7, 66.5, 219.2, 66.8, 213.8, 175.6, 210.2, 227.7, 200.2, 227.2, 202.5, 187.6, 186.9, 205.2, 186.9, 207.5, 178.2, 207, 179, 187.2],
      [319.5, 921.8, 339.1, 924.9, 339.6, 921.6, 344.2, 922.4, 344.6, 920, 351.3, 921.1, 350.5, 927.9, 350, 928.9, 338.7, 927, 319.2, 923.6, 317.5, 932.9, 316.2, 935.8, 314.6, 937.8, 310.1, 937, 315.3, 907.6, 319.3, 908, 320.3, 911, 320.6, 913.6, 320.4, 917.3]],
    dolphins: [[367.6, -480.9, 4, 62], [327.1, -399.2, 4, -22]],                // the piers' ~4 m squares standing by the pontoon [x, z, side, degrees]
    gangways: [[183, 162, 181, 187], [177, 234, 179, 207], [314, -407, 323, -426], [227, -148, 248, -144], [224, -129, 245, -125]],   // highway=footway + bridge=yes, bank to pontoon
    ship: [248.8, -99.5, 246.2, -107.3, 246, -112, 246.2, -118.6, 245, -124.6, 248.2, -144.2, 252.8, -150.1, 255.9, -159.6, 259.2, -162, 262, -159.3, 262, -149.5, 264.5, -142.2, 261.4, -124.1, 258.7, -117.1, 255, -110.8, 253, -105.6],   // building=ship, historic=ship
    // the riverside cycleway: asphalt, two lanes, 3.75 m wide (width, lanes, surface)
    cycle: [321.6, -448.9, 338, -479.9, 352.5, -507.8, 360.8, -524.4, 369.2, -539.5, 377.5, -552.8, 389.7, -571.8, 402.8, -589.1, 416.1, -604.7, 431.6, -620, 445, -633.1, 457.9, -645.2, 480.4, -667, 500.5, -683.2, 513.5, -692.8, 525.8, -701.6, 536.4, -708.4, 554.9, -718.3, 586.8, -734.5, 615.3, -748.6, 644.7, -763.1, 671.7, -775.5, 701.9, -785.3, 741.4, -798.1, 759, -803.9],
    // busway=lane on the lap: [from, to (metres), side of the road: +1 right, -1 left]
    bus: [[6, 130, -1], [16, 154, 1], [188, 248, -1], [234, 260, 1], [954, 1378, 1], [1012, 1394, -1], [3894, 4026, 1], [3894, 4026, -1], [5068, 5178, -1], [5654, 5734, 1], [6351, 6459, -1]]
  };
  const flat2 = (fl) => { const p = []; for (let k = 0; k + 1 < fl.length; k += 2) p.push([fl[k], fl[k + 1]]); return p; };
  function obb(pts) {   // the oriented box of a footprint along its longest wall
    let bl = 0, ba = 0, cx = 0, cz = 0; for (const p of pts) { cx += p[0]; cz += p[1]; } cx /= pts.length; cz /= pts.length;
    for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]); if (l > bl) { bl = l; ba = Math.atan2(b[1] - a[1], b[0] - a[0]); } }
    let u0 = 1e9, u1 = -1e9, v0 = 1e9, v1 = -1e9; const c = Math.cos(ba), s = Math.sin(ba);
    for (const p of pts) { const u = (p[0] - cx) * c + (p[1] - cz) * s, v = -(p[0] - cx) * s + (p[1] - cz) * c; u0 = Math.min(u0, u); u1 = Math.max(u1, u); v0 = Math.min(v0, v); v1 = Math.max(v1, v); }
    return { x: cx + c * (u0 + u1) / 2 - s * (v0 + v1) / 2, z: cz + s * (u0 + u1) / 2 + c * (v0 + v1) / 2, L: u1 - u0, W: v1 - v0, ang: ba, c, s };
  }
  function disc(g, cx, cy, cz, nx, nz, r, col, n) {   // a vertical disc facing (nx, nz): a fan of n triangles (the clock faces)
    const ux = -nz, uz = nx, c = [cx, cy, cz], inside = [cx - nx, cy, cz - nz]; let pv = [cx + ux * r, cy, cz + uz * r];
    for (let k = 1; k <= n; k++) { const a = k / n * TAU, p = [cx + ux * Math.cos(a) * r, cy + Math.sin(a) * r, cz + uz * Math.cos(a) * r]; g.triO(c, pv, p, col, inside); pv = p; }
  }
  function beam(g, a, b, w, col) {   // a square beam w wide from a to b in any direction (no end caps): the wheel, the trusses, the pylons and cables
    const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], l = Math.hypot(dx, dy, dz); if (l < 0.01) return;
    let ux = -dz, uz = dx; const ul = Math.hypot(ux, uz); if (ul < 1e-6) { ux = w / 2; uz = 0; } else { ux *= w / 2 / ul; uz *= w / 2 / ul; }
    let vx = dy * uz, vy = dz * ux - dx * uz, vz = -dy * ux; const vl = Math.hypot(vx, vy, vz) || 1; vx *= w / 2 / vl; vy *= w / 2 / vl; vz *= w / 2 / vl;
    const P = (p, su, sv) => [p[0] + ux * su + vx * sv, p[1] + vy * sv, p[2] + uz * su + vz * sv], inn = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
    for (const [s1, t1, s2, t2] of [[1, 1, 1, -1], [1, -1, -1, -1], [-1, -1, -1, 1], [-1, 1, 1, 1]]) g.quadO(P(a, s1, t1), P(a, s2, t2), P(b, s2, t2), P(b, s1, t1), col, inn);
  }
  // the plant room on a big flat roof: half the footprint's box, whole inside the footprint (an L or a U has its box's centre over the yard or the road):
  // the nearest place to the centre where it fits, else a smaller one, else none
  function roofBox(pts, o) {
    const c = Math.cos(o.ang), s = Math.sin(o.ang), P = pts.map(([x, z]) => [(x - o.x) * c + (z - o.z) * s, (z - o.z) * c - (x - o.x) * s]);
    const fits = (u, v, l, w) => { const n = 8;   // every point round its edge inside the footprint, no corner of the footprint inside it
      for (let k = 0; k <= n; k++) { const a = (k / n * 2 - 1); if (!inPoly(P, u + a * l, v - w) || !inPoly(P, u + a * l, v + w) || !inPoly(P, u - l, v + a * w) || !inPoly(P, u + l, v + a * w)) return false; }
      return !P.some(([a, b]) => Math.abs(a - u) < l && Math.abs(b - v) < w); };
    for (const f of [0.5, 0.35, 0.25]) { const l = o.L * f / 2, w = o.W * f / 2; let best = null, bd = 1e9; if (Math.min(l, w) < 1) break;
      for (let a = -6; a <= 6; a++) for (let b = -6; b <= 6; b++) { const u = a / 6 * (o.L / 2 - l), v = b / 6 * (o.W / 2 - w), d = u * u + v * v; if (d < bd && fits(u, v, l, w)) { bd = d; best = [u, v]; } }
      if (best) return { x: o.x + best[0] * c - best[1] * s, z: o.z + best[0] * s + best[1] * c, L: l * 2, W: w * 2 }; }
    return null;
  }
  function flatRoof(g, pts, y, col) {   // a flat roof over any footprint (triangulated)
    let tris; try { tris = THREE.ShapeUtils.triangulateShape(pts.map(([x, z]) => new THREE.Vector2(x, z)), []); } catch (e) { return; }
    for (const [a, b, c] of tris) g.triUp([pts[a][0], y, pts[a][1]], [pts[b][0], y, pts[b][1]], [pts[c][0], y, pts[c][1]], [col, col, col]);
  }

  function buildLondon(scene, tex, opts) {
    const R = rng(5100), N = T.N, ds = T.ds, sStart = T.startS, def = T.def, L = T.len, LD = LN_DATA;
    if (!def.dem) { def.dem = LD.dem; def.lc = LD.lc; }   // (nrPrep reads the corridor's terrain and land cover from the track)
    const root = new THREE.Group(); scene.add(root);
    // (what stands on the parapets of the lap's bridges, as the braking boards do, stands on their deck, not on the river's bed under it)
    const overDeck = (x, z) => { const h = nrGround(x, z); if (h > 0) return h; const nn = nrNear(x, z); return nn.i >= 0 && nn.dd < 1.2 ? Math.max(h, T.hy[nn.i] - 0.3) : h; };
    const out = { root, dyn: {}, groundH: overDeck, camFloor: (x, z) => Math.max(nrGround(x, z), RIVER), props: [], farClip: true, ownTex: [] };
    const ownTex = (t) => { out.ownTex.push(t); return t; };
    const sAt = (d) => ((sStart + d) % L + L) % L;
    nrPrep();
    const P = API.NR, G = P.G;
    out.bounds = { minX: P.x0, maxX: P.x1, minZ: P.z0, maxZ: P.z1 };
    const matV = new THREE.MeshLambertMaterial({ vertexColors: true }); out.matV = matV;
    const cut = out.dyn.ouCut = { uCam: { value: new THREE.Vector3() }, uCar: { value: new THREE.Vector3(1e6, 0, 1e6) }, uA: { value: new THREE.Vector4(0, 0, -1e6, 1) }, uB: { value: new THREE.Vector4(0, 0, -1e6, 1) } };   // (hjCutMat: what of a building hides the car or the road just ahead of it on the screen fades)
    const addM = (g, mat, cast) => { if (g.empty) return null; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.castShadow = !!cast; m.matrixAutoUpdate = false; root.add(m); return m; };
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    const W1 = [1, 1, 1];
    const eh = new Map(), EHC = 32;   // what keeps the trees off (the buildings, the start, the landmarks), hashed circles
    const exclPush = (x, z, r) => { const e = { x, z, r }; for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let Lc = eh.get(k); if (!Lc) eh.set(k, Lc = []); Lc.push(e); } };
    const excluded = (x, z) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; for (const e of Lc) if ((x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; return false; };

    /* ---- the Thames: a 2 m mask of its ring (build.py joins OSM's two banks) and the distance to its banks (+ on the water) ---- */
    const DM = LD.dem, MC = 2, MX0 = DM.x0, MZ0 = DM.z0, MNX = Math.ceil(DM.nx * DM.cell / MC), MNZ = Math.ceil(DM.nz * DM.cell / MC), mask = new Uint8Array(MNX * MNZ);
    const RINGS = LD.water.map(([nm, fl]) => flat2(fl));
    for (const pts of RINGS) for (let j = 0; j < MNZ; j++) {
      const z = MZ0 + (j + 0.5) * MC, xs = [];
      for (let a = 0, b = pts.length - 1; a < pts.length; b = a++) { const [xa, za] = pts[a], [xb, zb] = pts[b]; if ((za > z) !== (zb > z)) xs.push(xa + (z - za) / (zb - za) * (xb - xa)); }
      xs.sort((p, q) => p - q);
      for (let k = 0; k + 1 < xs.length; k += 2) { const i0 = Math.max(0, Math.ceil((xs[k] - MX0) / MC - 0.5)), i1 = Math.min(MNX - 1, Math.floor((xs[k + 1] - MX0) / MC - 0.5)); for (let i = i0; i <= i1; i++) mask[j * MNX + i] = 1; }
    }
    const isWater = (x, z) => { const i = Math.floor((x - MX0) / MC), j = Math.floor((z - MZ0) / MC); return i >= 0 && j >= 0 && i < MNX && j < MNZ ? mask[j * MNX + i] === 1 : nrDem(x, z) < RIVER - 0.5; };
    const ED = [], CH = 32, chash = new Map();   // the banks' edges (the land's side along the normal: +1 = +n)
    for (const pts of RINGS) for (let k = 0; k < pts.length; k++) { const [ax, az] = pts[k], [bx, bz] = pts[(k + 1) % pts.length], len = Math.hypot(bx - ax, bz - az); if (len < 0.05 || len > 80) continue;
      const mx = (ax + bx) / 2, mz = (az + bz) / 2, nx = -(bz - az) / len, nz = (bx - ax) / len;
      const w1 = isWater(mx + nx * 3, mz + nz * 3), w2 = isWater(mx - nx * 3, mz - nz * 3); if (w1 === w2) continue;
      ED.push([ax, az, bx, bz, w1 ? -1 : 1]); }
    ED.forEach((e, n) => { const x0 = Math.floor(Math.min(e[0], e[2]) / CH), x1 = Math.floor(Math.max(e[0], e[2]) / CH), z0 = Math.floor(Math.min(e[1], e[3]) / CH), z1 = Math.floor(Math.max(e[1], e[3]) / CH);
      for (let i = x0; i <= x1; i++) for (let j = z0; j <= z1; j++) { const k = i + ',' + j; let Lc = chash.get(k); if (!Lc) chash.set(k, Lc = []); Lc.push(n); } });
    const edgeD = (x, z) => {
      let bd = 1e9; const i0 = Math.floor(x / CH), j0 = Math.floor(z / CH);
      for (let r = 0; r <= 3 && bd > r * CH - CH; r++) for (let i = i0 - r; i <= i0 + r; i++) for (let j = j0 - r; j <= j0 + r; j++) {
        if (Math.max(Math.abs(i - i0), Math.abs(j - j0)) !== r) continue; const Lc = chash.get(i + ',' + j); if (!Lc) continue;
        for (const k of Lc) { const [ax, az, bx, bz] = ED[k], vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1), 0, 1), d = Math.hypot(x - ax - vx * t, z - az - vz * t); if (d < bd) bd = d; } }
      return Math.min(bd, 120); };
    const seaD = (x, z) => edgeD(x, z) * (isWater(x, z) ? 1 : -1);
    P.pad = (x, z, h) => { if (isWater(x, z)) h = Math.min(h, RIVER - 2.2 - Math.min(edgeD(x, z), 40) * 0.04); return h; };
    const groundMin = (pts) => { let y = 1e9; for (const [x, z] of pts) y = Math.min(y, isWater(x, z) ? RIVER + 2 : nrGround(x, z)); return y; };
    // the ground's colours: the pale grey paving of the streets and squares, the lawns of the gardens and under the planes
    const GRN = LN_GREEN.map(f => { const q = flat2(f), xs = q.map(p => p[0]), zs = q.map(p => p[1]); return { q, x0: Math.min(...xs), x1: Math.max(...xs), z0: Math.min(...zs), z1: Math.max(...zs) }; });
    const green = (x, z) => GRN.some(b => x > b.x0 && x < b.x1 && z > b.z0 && z < b.z1 && inPoly(b.q, x, z));
    P.colFn = (x, z, ny, dd, cov, o) => {
      const m = P.n3(x, z), q = P.n4(x, z), fo = nrLCf(x, z, 1), pk = nrLCf(x, z, 2), se = nrLCf(x, z, 3);
      let r = 0.76 + (m - 0.5) * 0.09, g = 0.755 + (m - 0.5) * 0.09, b = 0.735 + (q - 0.5) * 0.06;
      const gr = Math.max(green(x, z) ? 0.95 : 0, clamp(pk * 0.9 + fo * 0.6 - se * 0.3, 0, 1) * (1 - clamp(cov, 0, 1) * 0.4));
      r = lerp(r, 0.44 + m * 0.08, gr); g = lerp(g, 0.58 + m * 0.06, gr); b = lerp(b, 0.3, gr);
      if (dd < 6) { const t = sstep(6, 1, dd); r = lerp(r, 0.75, t); g = lerp(g, 0.745, t); b = lerp(b, 0.725, t); }
      o[0] = r; o[1] = g; o[2] = b; return o; };
    const gTex = ownTex(lnGroundTex()), gMat = new THREE.MeshLambertMaterial({ map: gTex, vertexColors: true });
    gMat.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.52 ) + diffuseColor.rgb * 0.22, smoothstep( 0.03, 0.14, vColor.g - vColor.r ) );\n#include <color_fragment>'); };   // (no flagstones on the lawns)
    gMat.customProgramCacheKey = () => 'lnGround';
    const tiles = [];
    for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) { const on = nrTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; tiles.push(ti, tj, on); }

    /* ---- the road: asphalt in sections, white edge lines ---- */
    const aMat = new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true }); out.asphaltMat = aMat;
    const lMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const RC = 128, tileL = 8, secT = new Float32Array(N);
    for (let i0 = 0, k = 0; i0 < N; k++) { const n = 30 + Math.floor(crH(k, 3, 51) * 50), t = 0.9 + crH(k, 5, 51) * 0.14; for (let i = i0; i < Math.min(N, i0 + n); i++) secT[i] = t; i0 += n; }
    const shade = (i, o, w) => { const rl = T.rl[i]; let k = (0.78 - 0.1 * Math.exp(-((o - rl) * (o - rl)) / 5)) * secT[i]; if (Math.abs(o) > w * 0.9) k -= 0.04; return [k, k, k * 1.02]; };
    // the street's own markings under the race's: the lane lines (OSM lanes: 2-4 on the lap), broken, a wide unbroken one by a bus lane (busway=lane); by OSM's crossings two rows of studs and a stop line
    const PM = Array.from({ length: Math.ceil(N / RC) }, () => []), WORN = [0.74, 0.74, 0.71];
    const paint = (s, len, o0, o1) => { const q = (ss, o) => { const p = atSf(ss, o); return [p[0], T.hy[p[3]] + 0.032, p[1]]; }, i = T.idx(s); PM[Math.min(PM.length - 1, Math.floor(i / RC))].push([q(s, o0), q(s, o1), q(s + len, o0), q(s + len, o1)]); };
    const CX = LN_CROSS.map(([x, z]) => nrNear(x, z)).filter(q => q.i >= 0).map(q => q.i * ds), byCross = (s) => CX.some(c => { const d = Math.abs(s - c); return Math.min(d, L - d) < 6; });
    for (let s = 0; s < L - 6; s += 6) { if (byCross(s)) continue; const w = T.wAt(T.idx(s)); paint(s, 4, -0.06, 0.06); if (w > 6.2) for (const sd of [-1, 1]) if (LN_OSM.bus.some(b => b[2] === sd && s >= b[0] && s + 6 <= b[1])) paint(s, 6, sd * w / 2 - 0.125, sd * w / 2 + 0.125); else paint(s, 2, sd * w / 2 - 0.05, sd * w / 2 + 0.05); }
    for (const c of CX) { const w = T.wAt(T.idx(c)); if (c < 8 || c > L - 8) continue;
      for (const d of [-1.6, 1.6]) for (let o = -w + 0.6; o < w - 0.6; o += 0.6) paint(c + d, 0.14, o, o + 0.14);
      paint(c - 4, 0.3, -w + 0.45, w - 0.45); }
    for (let c0 = 0; c0 < N; c0 += RC) {
      const gr = new RB(true), gl = new RB(); let pr = -1, pl = -1;
      for (const [a, b, c, d] of PM[c0 / RC]) gl.link(gl.row([a, b], [WORN, WORN]), gl.row([c, d], [WORN, WORN]), 0, 1);
      for (let ii = c0; ii <= Math.min(c0 + RC, N); ii++) {
        const i = ii % N, w = T.wAt(i), offs = [-w, -w / 2, 0, w / 2, w], v = ii * ds / tileL;
        const r = gr.row(offs.map(o => Pt(i, o, 0.02)), offs.map(o => shade(i, o, w)), offs.map(o => [(o + w) / tileL, v])); if (pr >= 0) gr.link(pr, r, 0, 4); pr = r;
        const wl = [0.9, 0.9, 0.86], l = gl.row([Pt(i, -w + 0.22, 0.034), Pt(i, -w + 0.36, 0.034), Pt(i, w - 0.36, 0.034), Pt(i, w - 0.22, 0.034)], [wl, wl, wl, wl]);
        if (pl >= 0) { gl.link(pl, l, 0, 1); gl.link(pl, l, 2, 3); } pl = l;
      }
      addM(gr, aMat); addM(gl, lMat);
    }
    {   // the chequered line on Whitehall
      const gq = new GB(true), i = T.startIdx, w = T.wAt(i), uM = Math.round(w * 2 / 0.8) / 16, HYp = (p) => T.hy[p[3]];
      const a = atSf(sStart - 0.8, -w), b = atSf(sStart - 0.8, w), c = atSf(sStart + 0.8, w), d = atSf(sStart + 0.8, -w);
      gq.quadUp([a[0], HYp(a) + 0.04, a[1]], [b[0], HYp(b) + 0.04, b[1]], [c[0], HYp(c) + 0.04, c[1]], [d[0], HYp(d) + 0.04, d[1]], [W1, W1, W1, W1], [[0, 0], [uM, 0], [uM, 0.5], [0, 0.5]]);
      tex.checker.repeat.set(1, 1); addM(gq, new THREE.MeshLambertMaterial({ map: tex.checker }));
    }

    /* ---- the barriers (Core's T.bl / T.br): the concrete blocks of a street race, 2 m each in two greys, red and white on the bends; the catch
       fence over them all the way round ---- */
    const rMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const CON = [0.74, 0.74, 0.72], COND = [0.58, 0.58, 0.57], RED = [0.78, 0.18, 0.16], WHT = [0.92, 0.92, 0.9];
    const bend = new Uint8Array(N); for (let i = 0; i < N; i++) { const a = T.hd[i], b = T.hd[(i + 4) % N]; let d = Math.abs(b - a); if (d > Math.PI) d = TAU - d; if (d > 0.22) for (let k = -6; k <= 10; k++) bend[(i + k + N) % N] = 1; }
    for (let c0 = 0; c0 < N; c0 += RC) {
      const gr = new RB();
      for (const side of [-1, 1]) for (let ii = c0; ii < Math.min(c0 + RC, N); ii++) {
        const i = ii % N, j = (ii + 1) % N, s0 = ii * ds, blk = Math.floor(s0 / 2) % 2, bi = side > 0 ? T.br[i] : T.bl[i], bj = side > 0 ? T.br[j] : T.bl[j];
        const top = bend[i] ? (blk ? RED : WHT) : (blk ? CON : CON.map(v => v * 0.93)), face = bend[i] ? top : (blk ? COND : COND.map(v => v * 0.95));
        let p = [Pt(i, side * (bi + 0.1), -0.4), Pt(i, side * (bi + 0.1), 0.82), Pt(i, side * (bi + 0.6), 0.82)], q = [Pt(j, side * (bj + 0.1), -0.4), Pt(j, side * (bj + 0.1), 0.82), Pt(j, side * (bj + 0.6), 0.82)];
        if (side < 0) { p = p.reverse(); q = q.reverse(); }
        const c = side < 0 ? [top, face, face] : [face, face, top];
        const ra = gr.row(p, c), rb = gr.row(q, c); gr.link(ra, rb, 0, 2);
      }
      addM(gr, rMat, true);
    }
    {
      const fMat = new THREE.MeshLambertMaterial({ map: tex.fence, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide });
      for (let c0 = 0; c0 < N; c0 += RC) { const gf = new RB(true);
        for (const side of [-1, 1]) { let pr = -1;
          for (let ii = c0; ii <= Math.min(c0 + RC, N); ii++) { const i = ii % N, bar = side > 0 ? T.br[i] : T.bl[i], o = side * (bar + 0.35), acc = ii * ds;
            let p = [Pt(i, o, 0.8), Pt(i, o, 3.4)]; if (side < 0) p = p.reverse();
            const r = gf.row(p, [W1, W1], [[acc / 3, 0], [acc / 3, 1]]); if (pr >= 0) gf.link(pr, r, 0, 1); pr = r; } }
        addM(gf, fMat); }
    }

    /* ---- the verges between the asphalt, the blocks and the pavements (paving, lifted onto the ground where it rises) ---- */
    const vergeRow = (i, side) => {
      const w = T.wAt(i), bar = side > 0 ? T.br[i] : T.bl[i], y = T.hy[i], lift = (o, h) => { const q = side * o, g = nrGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) + 0.06 - y; return [o, Math.max(h, g)]; };
      let out = 3.0; for (let o = 0.3; o < 3.05; o += 0.1) { const q = side * (bar + o), nn = nrNear(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q), di = Math.abs(nn.i - i); if (nn.i >= 0 && nn.dd < 0.1 && Math.min(di, T.N - di) > 10) { out = o; break; } }   // (the tight turn's legs: only out to the other leg's barrier)
      return [[w, 0.0], [w + 0.3, 0.0], [w + 0.3, 0.0], lift(Math.max(w + 0.9, bar - 0.2), 0.0), lift(bar + Math.min(0.8, out - 0.1), 0.0), lift(bar + out, -0.12)];
    };

    const scen = new Chunks(192);
    const CR = crowdCtx({ gH: nrGround, near: (x, z) => nrNear(x, z).dd, maxSlope: 0.5 });
    let nBld = 0, nMark = 0, nLamp = 0;
    const lamp = (g, x, y, z, h) => { const K = [0.12, 0.12, 0.13];   // (a post on a wider foot, the lantern tapering down, its cap)
      cyl(g, x, y, z, 0.2, 0.7, 6, K, K, 0.14); cyl(g, x, y + 0.7, z, 0.09, h - 0.7, 5, K, null, 0.06); box(g, x, y + h - 0.35, z, 0.7, 0.05, 0.05, 0, K);
      cyl(g, x, y + h, z, 0.15, 0.55, 6, [0.93, 0.9, 0.78], K, 0.27); cone(g, x, y + h + 0.55, z, 0.32, 0.32, 6, K, K, 0); nLamp++; };

    /* ---- the bridges over the Thames ---- */
    const STONE = [0.86, 0.84, 0.78], STONED = [0.72, 0.7, 0.65], HONEY = [0.84, 0.76, 0.58], HONEYD = [0.7, 0.63, 0.47], LEAD = [0.42, 0.44, 0.46];
    const SLATE = [0.3, 0.32, 0.35], GILT = [0.86, 0.7, 0.32], DARK = [0.12, 0.12, 0.13], WHITE = [0.9, 0.9, 0.9], GREEN = [0.24, 0.4, 0.32];
    let nBridge = 0; const bands = [], moored = [];   // (the bridges' bands over the water: no boats under them; [ax, az, ux, uz, len, half width]; moored: the piers and the ship, for the boats only)
    const inBand = (x, z, pad, L = bands) => L.some(([ax, az, ux, uz, len, hw]) => { const u = (x - ax) * ux + (z - az) * uz, v = -(x - ax) * uz + (z - az) * ux; return u > -pad && u < len + pad && Math.abs(v) < hw + pad; });
    {   // the arched bridge at the lap's south-east corner: seven green arches on stone piers, a parapet each side, lamps on it
      const wb = flat2(LD.wb), A = wb[0], B = wb[wb.length - 1], len = Math.hypot(B[0] - A[0], B[1] - A[1]), ux = (B[0] - A[0]) / len, uz = (B[1] - A[1]) / len, ang = Math.atan2(uz, ux), Wb = 26;
      let tw0 = -1, tw1 = -1; for (let t = 0; t <= len; t += 1) if (isWater(A[0] + ux * t, A[1] + uz * t)) { if (tw0 < 0) tw0 = t; tw1 = t; }
      const yA = nrGround(A[0], A[1]), yB = Math.max(RIVER + 3, nrGround(B[0], B[1])), deck = (t) => lerp(yA, yB, t / len) + 4.5 * Math.sin(Math.PI * t / len);   // (the deck rises ~4.5 m to its middle)
      const SP = 7, spL = (tw1 - tw0) / SP, rd = [0.38, 0.38, 0.39];
      bands.push([A[0], A[1], ux, uz, len, Wb / 2]);
      for (let t = 0; t < len; t += 3) {
        const tm = t + 1.5, x = A[0] + ux * tm, z = A[1] + uz * tm, top = deck(tm), g = scen.get(x, z);
        const off = (v) => { const px = x - uz * v, pz = z + ux * v, nn = nrNear(px, pz); return nn.i >= 0 && nn.dd < 1.5 ? null : [px, pz]; };   // (the deck kept off the lap's corner)
        for (let k = 0; k < 4; k++) { const v = (k - 1.5) * Wb / 4, q = off(v); if (!q) continue; let bot;
          if (tw0 >= 0 && tm > tw0 && tm < tw1) { const u = ((tm - tw0) / spL) % 1; bot = Math.min(RIVER + 1.8 + 3.8 * Math.sin(Math.PI * u), top - 1.4); }
          else bot = Math.min(top - 1.2, nrGround(q[0], q[1]) - 0.5);
          box(g, q[0], bot, q[1], 3.05, top - bot, Wb / 4 + 0.02, ang, GREEN, rd, true); }
        for (const sd of [-1, 1]) { const q = off(sd * (Wb / 2 - 0.2)); if (!q) continue; box(g, q[0], top, q[1], 3.05, 1.1, 0.4, ang, [0.27, 0.36, 0.3], [0.32, 0.4, 0.34], true);
          if (Math.floor(t / 3) % 8 === 4) lamp(g, q[0], top + 1.1, q[1], 4.2); }
      }
      for (let k = 0; k < 4; k++) { const v = (k - 1.5) * Wb / 4;   // (its road on to the lap: from its west end each quarter of its width as far as the barrier, at most 33 m)
        for (let t = -1.5; t > -33; t -= 3) { const x = A[0] + ux * t - uz * v, z = A[1] + uz * t + ux * v, nn = nrNear(x, z); if (nn.i >= 0 && nn.dd < 1.5) break;
          const y0 = nrGround(x, z); box(scen.get(x, z), x, y0 - 0.4, z, 3.05, Math.max(y0, yA) + 0.15 - (y0 - 0.4), Wb / 4 + 0.02, ang, rd, rd, true); } }
      if (tw0 >= 0) for (let k = 1; k < SP; k++) { const t = tw0 + k * spL, x = A[0] + ux * t, z = A[1] + uz * t;
        box(scen.get(x, z), x, RIVER - 3.6, z, 6.5, 3.6 + 2.0, Wb + 3, ang, [0.66, 0.65, 0.61], [0.7, 0.69, 0.65]); }
      nBridge++;
    }
    const markRaw = LD.marks.map(([lab, kind, s, d, fl]) => ({ lab, kind, s, d, pts: flat2(fl) })).filter(m => m.pts.length > 2);
    {   // the railway bridge (from its OSM outline and the rails on it): a deck on brick piers, lattice girders each side; a footbridge each side
        // of it on slim white pylons leaning out, with their cables
      const mk = markRaw.find(m => m.kind === 'bridge');
      if (mk) {
        const o = obb(mk.pts), ux = o.c, uz = o.s, vx = -uz, vz = ux, ang = o.ang, uv = (x, z) => [(x - o.x) * ux + (z - o.z) * uz, (x - o.x) * vx + (z - o.z) * vz];
        let vs = []; for (const fl of LD.rail) for (const [x, z] of flat2(fl)) { const [u, v] = uv(x, z); if (Math.abs(u) < o.L / 2 && Math.abs(v) < o.W / 2 + 4) vs.push(v); }
        const v0 = vs.length ? Math.min(...vs) - 2.5 : -o.W / 2, v1 = vs.length ? Math.max(...vs) + 2.5 : o.W / 2, vc = (v0 + v1) / 2, hw = (v1 - v0) / 2;
        const at = (u, v, y) => [o.x + ux * u + vx * v, y, o.z + uz * u + vz * v], YD = 11.2, BR2 = [0.56, 0.38, 0.3], GIR = [0.3, 0.29, 0.28];
        let fo = vc + hw + 10; for (const [hw2, , , brg, fl] of LD.roads) { if (!brg || !/foot/.test(hw2)) continue; const p = flat2(fl); if (p.length < 2) continue;
          const lenF = Math.hypot(p[p.length - 1][0] - p[0][0], p[p.length - 1][1] - p[0][1]); if (lenF < 150) continue; fo = (uv(...p[0])[1] + uv(...p[p.length - 1])[1]) / 2; }
        const u0 = -o.L / 2, u1 = o.L / 2;
        bands.push([...at(u0, vc, 0).filter((_, k) => k !== 1), ux, uz, o.L, Math.abs(fo - vc) + 4]);
        for (let u = u0; u < u1; u += 6) {
          const um = u + 3, [x, , z] = at(um, vc, 0), g = scen.get(x, z);   // (the deck spans the embankment road too: 11 m up, clear of the race)
          box(g, x, YD, z, 6.05, 1.6, hw * 2, ang, GIR, [0.34, 0.32, 0.3], false);
          for (const sd of [-1, 1]) { const vv = vc + sd * (hw - 0.3), a = at(u, vv, YD + 1.6), b = at(u + 6, vv, YD + 1.6), aT = at(u, vv, YD + 6), bT = at(u + 6, vv, YD + 6);
            beam(g, aT, bT, 0.5, GIR); beam(g, a, aT, 0.35, GIR); beam(g, a, bT, 0.3, GIR); }
          if (Math.floor((u - u0) / 6) % 7 === 3 && isWater(x, z)) box(g, x, RIVER - 3.6, z, 4.2, YD + 3.6 - RIVER, hw * 2 + 1, ang, BR2, BR2);
        }
        const footbridge = (vf) => {   // a deck 4.5 m wide at ~10 m, a rail each side; the pylons on its outer side every 46 m, a fan of cables
          const so = Math.sign(vf - vc) || 1, YF = 10.0;
          for (let u = u0; u < u1; u += 6) { const [x, , z] = at(u + 3, vf, 0), g = scen.get(x, z);
            box(g, x, YF - 0.7, z, 6.05, 0.7, 4.6, ang, [0.66, 0.67, 0.68], [0.6, 0.6, 0.6], false);
            for (const sd of [-1, 1]) { const [px, , pz] = at(u + 3, vf + sd * 2.2, 0); box(g, px, YF, pz, 6.05, 1.1, 0.1, ang, [0.78, 0.8, 0.8], null, true); } }
          for (let u = u0 + 26; u < u1 - 20; u += 46) { const [x, , z] = at(u, vf, 0); if (!isWater(x, z)) continue; const g = scen.get(x, z), base = at(u, vf + so * 3.2, YF - 0.6), topP = at(u, vf + so * 9, YF + 24);
            beam(g, base, topP, 0.9, WHITE); for (const du of [-20, -11, 11, 20]) beam(g, topP, at(u + du, vf + so * 2.3, YF + 0.2), 0.07, [0.7, 0.72, 0.74]);
            box(g, base[0], RIVER - 3.6, base[2], 2.2, YF - 0.6 - RIVER + 3.6, 2.2, ang, [0.7, 0.7, 0.7]); }
        };
        footbridge(fo); footbridge(2 * vc - fo);
        nBridge += 3;
      }
    }

    // on the course, or up to 0.6 m past its barriers; the parts [from, to] (shares) of a wall a-b that are not
    const onRoad = (x, z) => { const q = nrNear(x, z); return q.i >= 0 && q.dd < 0.6; };
    const offRoad = (ax, az, bx, bz, len) => {
      const q = nrNear((ax + bx) / 2, (az + bz) / 2); if (q.i < 0 || q.dd > len / 2 + 0.6) return [[0, 1]];
      const n = Math.max(2, Math.ceil(len / 0.4)), out = []; let f = -1;
      for (let i = 0; i <= n; i++) { const on = onRoad(ax + (bx - ax) * i / n, az + (bz - az) * i / n); if (!on && f < 0) f = i; if (f >= 0 && (on || i === n)) { const e = on ? i - 1 : n; if (e > f) out.push([f / n, e / n]); f = -1; } }
      return out;
    };

    /* ---- the embankment: the granite river wall within ~90 m of the road, its parapet, the lamps on it; a paved strip behind it ---- */
    let nQuay = 0; const quayStrips = [];   // (the paving behind the river wall: built with the terrain tiles, in their colours)
    {
      const st = [0.62, 0.61, 0.58], stD = [0.47, 0.46, 0.44], cop = [0.74, 0.73, 0.7], gq = new Chunks(256); let accL = 0;
      for (const [ax, az, bx, bz, ls] of ED) {
        const mx = (ax + bx) / 2, mz = (az + bz) / 2; if (nrDist(mx, mz) > 90) continue;
        const len = Math.hypot(bx - ax, bz - az), nx = -(bz - az) / len * ls, nz = (bx - ax) / len * ls;   // (n toward the land)
        const yl = (x, z) => Math.max(RIVER + 3, nrGround(x + nx * 9, z + nz * 9)) + 0.04;
        const ya = yl(ax, az), yb = yl(bx, bz), g = gq.get(mx, mz);
        const ia = [ax - nx * 0.4, az - nz * 0.4], ib = [bx - nx * 0.4, bz - nz * 0.4], inside = [mx + nx * 4, -5, mz + nz * 4];
        g.quadO([ia[0], RIVER - 3.4, ia[1]], [ib[0], RIVER - 3.4, ib[1]], [ib[0], yb, ib[1]], [ia[0], ya, ia[1]], vary(stD, R, 0.04), inside, null, [stD, stD, st, st]);
        const nA = nrNear(ax, az), nB = nrNear(bx, bz), wA = clamp(Math.min(9, nA.dd - 0.8), 0, 9), wB = clamp(Math.min(9, nB.dd - 0.8), 0, 9);
        if (wA > 0.5 || wB > 0.5) quayStrips.push([[ia[0], ya, ia[1]], [ia[0] + nx * wA, ya, ia[1] + nz * wA], [ib[0] + nx * wB, yb, ib[1] + nz * wB], [ib[0], yb, ib[1]]]);
        for (const [f0, f1] of offRoad(ax, az, bx, bz, len)) { const u = (f0 + f1) / 2, l = (f1 - f0) * len;   // (the parapet: open where the course runs onto a bridge)
          box(g, ax + (bx - ax) * u - nx * 0.2, Math.min(ya, yb) - 0.05, az + (bz - az) * u - nz * 0.2, l + (l > len - 0.01 ? 0.1 : 0), 1.0 + Math.abs(ya - yb), 0.6, Math.atan2(bz - az, bx - ax), stD, cop); }
        accL += len; if (accL > 27 && nrDist(mx, mz) < 70 && !inBand(mx, mz, 2) && !onRoad(mx, mz)) { accL = 0; lamp(scen.get(mx, mz), mx - nx * 0.2, Math.max(ya, yb) + 0.9, mz - nz * 0.2, 3.6); }
        nQuay++;
      }
      gq.addTo(root, matV, true, true);
    }

    const facC = new Chunks(256, true), roofs = new Chunks(256);   // (the walls, the roofs)
    /* ---- the buildings' walls: storey by storey from lnFacadeTex: the ground floor (rusticated, stuccoed or a shop's), the windows, the top one under
       the cornice; by the road the string courses, the cornice and the parapet stand out ---- */
    const LP = []; for (let i = 0; i < N; i += Math.max(1, Math.round(4 / ds))) LP.push(T.px[i], T.pz[i]);
    const seen = (a, b, nx, nz) => { const x = (a[0] + b[0]) / 2, z = (a[1] + b[1]) / 2; for (let k = 0; k < LP.length; k += 2) { const dx = LP[k] - x, dz = LP[k + 1] - z; if (dx * dx + dz * dz < 160000 && dx * nx + dz * nz > -14) return true; } return false; };   // (from within 14 m of the lap's axis, up to 400 m away)
    function wallsOf(g, pts, y0, H, col, bay, shop, sty) {   // (sty: s stone, b brick, g pointed windows, m modern)
      let ar = 0; for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length]; ar += a[0] * b[1] - b[0] * a[1]; }
      const sg = ar > 0 ? 1 : -1, S = sty || 's', F = FROW, [gr, top, nr, pl, np] = S === 'g' ? [F.gG, F.g, 3, F.wall, 4] : S === 'm' ? [F.mG, F.m, 5, F.wall, 4] : S === 'b' ? [F.bG, F.bT, 6, F.brick, 3] : [F.sG, F.sT, 6, F.wall, 4];   // (the ground floor's row, the upper storeys' stack and its height, the plain wall's)
      const G0 = H < 6 ? H : S === 'g' ? H / Math.max(2, Math.round(H / 7)) : shop || S === 's' ? 4.4 : 3.7, nf = H < 6 ? 0 : S === 'g' ? Math.max(1, Math.round(H / 7) - 1) : Math.max(1, Math.round((H - G0) / 3.6)), fh = nf ? (H - G0) / nf : 0;
      const wh = S === 'b' ? [Math.min(1, col[0] * 1.15), Math.min(1, col[1] * 1.2), Math.min(1, col[2] * 1.25)] : col;
      for (let k = 0; k < pts.length; k++) {
        const a = pts[k], b = pts[(k + 1) % pts.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]); if (len < 0.4) continue;
        const tx = (b[0] - a[0]) / len, tz = (b[1] - a[1]) / len, nx = tz * sg, nz = -tx * sg, inside = [(a[0] + b[0]) / 2 - nx * 3, y0 + H / 2, (a[1] + b[1]) / 2 - nz * 3];
        const bays = Math.max(1, Math.round(len / bay)), blank = len < 1.7 || !seen(a, b, nx, nz);   // (a short return: no window; a wall no camera by the lap can face: plain, one quad)
        const strip = (ya, yb, row, m, cc) => { const [v0, v1] = fV(row, m); g.quadO([a[0], ya, a[1]], [b[0], ya, b[1]], [b[0], yb, b[1]], [a[0], yb, a[1]], cc, inside, [[0, v0], [bays, v0], [bays, v1], [0, v1]]); };
        if (blank) { strip(y0 - 0.5, y0 + H, pl, Math.min(np, nf + 1), col); continue; }
        strip(y0 - 0.5, y0 + G0, shop && S !== 'g' && S !== 'm' ? F.shop : gr, 1, S === 'b' ? wh : col);
        // the storeys over it: from the stack's foot (the first floor's windows) as many as fit under the rest, which end at its top (the storey under the cornice)
        for (let n = 0; n < nf;) { const r = nf - n, foot = S === 's' && !n, m = r <= nr && (!foot || r === nr || r === 1) ? r : foot ? Math.min(nr - 1, r - 1) : S === 'b' ? Math.min(nr - 1, r - 1) : Math.min(nr, r);
          strip(y0 + G0 + n * fh, y0 + G0 + (n + m) * fh, S === 's' && nf === 1 ? F.s1 : m === r ? top : top + nr - m, m, col); n += m; }
        if (len < 2.5 || H < 7 || nrDist((a[0] + b[0]) / 2, (a[1] + b[1]) / 2) > 70) continue;
        const uv = (() => { const v = fV(F.wall, 1)[0] + 0.005; return [[0.1, v], [0.12, v], [0.12, v + 0.002], [0.1, v + 0.002]]; })();
        const en = nrNear((a[0] + b[0]) / 2, (a[1] + b[1]) / 2), eye = (en.i >= 0 ? T.hy[en.i] : 18) + 44;   // (the chase camera is up to 42 m over the road, upright and furthest out: the top of a course higher than that is never seen)
        const ledge = (y, h, d, back) => {   // a stone course standing d out of the wall; back: the parapet's coping and its inner face, seen from above
          const c = S === 'b' ? [0.86, 0.83, 0.76] : wh.map(v => Math.min(1, v * 1.05)), P3 = (e, o, yy) => { const q = e ? b : a, x = e ? d : -d; return [q[0] + nx * o + tx * x, yy, q[1] + nz * o + tz * x]; };
          g.quadO(P3(0, d, y), P3(1, d, y), P3(1, d, y + h), P3(0, d, y + h), c, inside, uv); if (y + h < eye) g.quadO(P3(0, -back, y + h), P3(1, -back, y + h), P3(1, d, y + h), P3(0, d, y + h), c, [inside[0], y - 5, inside[2]], uv);
          if (d > 0.3) g.quadO(P3(0, 0, y), P3(1, 0, y), P3(1, d, y), P3(0, d, y), c.map(v => v * 0.6), [inside[0], y + 9, inside[2]], uv); };
        ledge(y0 + H - (S === 'm' ? 0.3 : 0.45), S === 'm' ? 0.35 : 0.5, S === 'm' ? 0.12 : S === 'b' ? 0.3 : 0.55, 0.35); if (S === 's') { ledge(y0 + G0 - 0.12, 0.3, 0.22, 0); if (nf > 3) ledge(y0 + H - fh - 0.1, 0.22, 0.25, 0); }
        if (S === 'g') for (let q = 0; q <= bays; q++) { const u = q / bays, x = a[0] + (b[0] - a[0]) * u, z = a[1] + (b[1] - a[1]) * u, r = 0.32; if (q % 2 && bay < 4) continue;   // (the buttresses' plain pinnacles)
          for (const [ex, ez] of [[1, 0], [0, 1], [-1, 0], [0, -1]]) { const p = [x + (ex + ez) * r, y0 + H, z + (ez - ex) * r], w = [x + (ex - ez) * r, y0 + H, z + (ez + ex) * r]; g.triO(p, w, [x, y0 + H + 2.6, z], col, [x, y0 + H, z], col, col, uv[0], uv[1], uv[2]); } }
      }
    }

    /* ---- the landmarks: plain shapes from their OSM outlines (the town's own houses inside them left out), no words, signs or statues ---- */
    const marks = markRaw.filter(m => m.kind !== 'bridge');
    const inMark = (x, z) => markRaw.some(m => inPoly(m.pts, x, z));
    const colM = marks.find(m => m.kind === 'column'), colO = colM ? obb(colM.pts) : null;
    const faceTo = (pts, tx, tz) => {   // the point of an outline nearest (tx, tz) and the way from it toward there (the front facing the square or the street)
      let bd = 1e9, bx = 0, bz = 0;
      for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length], vx = b[0] - a[0], vz = b[1] - a[1], t = clamp(((tx - a[0]) * vx + (tz - a[1]) * vz) / (vx * vx + vz * vz || 1), 0, 1), x = a[0] + vx * t, z = a[1] + vz * t, d = Math.hypot(tx - x, tz - z); if (d < bd) { bd = d; bx = x; bz = z; } }
      const l = Math.hypot(tx - bx, tz - bz) || 1; return { x: bx, z: bz, nx: (tx - bx) / l, nz: (tz - bz) / l };
    };
    const roadOf = (m) => { const [x, z] = atS(sAt(m.s - sStart), 0); return [x, z]; };   // (the road's point by the landmark)
    const portico = (g, f, y, n, W, H, col) => {   // n columns before the wall at f, W wide and H tall, the entablature and the pediment over them
      const tx = -f.nz, tz = f.nx, D = 4.8, ang = Math.atan2(f.nz, f.nx), cx = f.x + f.nx * (D / 2 - 0.5), cz = f.z + f.nz * (D / 2 - 0.5);
      for (let k = 0; k < n; k++) { const u = (k / (n - 1) - 0.5) * (W - 1.6); cyl(g, f.x + f.nx * (D - 1.0) + tx * u, y, f.z + f.nz * (D - 1.0) + tz * u, 0.6, H, 8, col, col); }
      box(g, cx, y + H, cz, D, 2.0, W, ang, col); gable(g, cx, y + H + 2.0, cz, D, W + 0.3, Math.min(4.2, W * 0.18), ang, col, col);
      box(g, cx, y - 0.4, cz, D + 0.6, 0.9, W + 0.6, ang, STONED);
    };
    // an outline cut `gap` behind the barrier where it stands before it (the race is wider than the street there), along the road at the worst point
    const behind = (pts, gap) => {
      for (let it = 0; it < 6; it++) { let wi = -1, ws = 1, wd = -0.02;
        for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length], q = Math.max(1, Math.ceil(Math.hypot(b[0] - a[0], b[1] - a[1])));
          for (let j = 0; j < q; j++) { const nn = nrNear(a[0] + (b[0] - a[0]) * j / q, a[1] + (b[1] - a[1]) * j / q); if (nn.i < 0) continue; const sd = nn.lat > 0 ? 1 : -1, d = nn.d - (sd > 0 ? T.br[nn.i] : T.bl[nn.i]) - gap; if (d < wd) { wd = d; wi = nn.i; ws = sd; } } }
        if (wi < 0) break;
        const keep = (ws > 0 ? T.br[wi] : T.bl[wi]) + gap; pts = cutLine(pts, (p) => ((p[0] - T.px[wi]) * T.nx[wi] + (p[1] - T.pz[wi]) * T.nz[wi]) * ws - keep); }
      return pts;
    };
    const cutLine = (pts, f) => { const o2 = []; for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length], fa = f(a), fb = f(b); if (fa >= 0) o2.push(a); if ((fa >= 0) !== (fb >= 0)) { const t = fa / (fa - fb); o2.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } } return o2; };
    const corners4 = (o, s, f) => [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([u, v]) => [o.x + (o.c * u - o.s * v) * s / 2 * f, o.z + (o.s * u + o.c * v) * s / 2 * f]);
    const clockFaces = (g, x, y, z, ang, hs, r, dirs) => { for (const [u, v] of dirs) { const c = Math.cos(ang), s = Math.sin(ang), nx = c * u - s * v, nz = s * u + c * v, fx = x + nx * hs, fz = z + nz * hs;
      disc(g, fx, y, fz, nx, nz, r * 1.1, [0.22, 0.2, 0.18], 18); disc(g, fx + nx * 0.05, y, fz + nz * 0.05, nx, nz, r, [0.95, 0.93, 0.84], 18);
      const hx = fx + nx * 0.12, hz = fz + nz * 0.12, tx = -nz, tz = nx;
      beam(g, [hx, y, hz], [hx + tx * Math.cos(0.5) * r * 0.55, y + Math.sin(0.5) * r * 0.55, hz + tz * Math.cos(0.5) * r * 0.55], 0.22, DARK);
      beam(g, [hx, y, hz], [hx - tx * Math.cos(1.2) * r * 0.85, y + Math.sin(1.2) * r * 0.85, hz - tz * Math.cos(1.2) * r * 0.85], 0.16, DARK); } };
    const SIDES4 = [[1, 0], [-1, 0], [0, 1], [0, -1]];
    for (const m of marks) {
      const o = obb(m.pts), g = scen.get(o.x, o.z), y = groundMin(m.pts) - 0.3, lab = m.lab, fac = facC.get(o.x, o.z), rf = roofs.get(o.x, o.z);
      nMark++; if (m.kind !== 'wheel' && Math.max(o.L, o.W) < 60) exclPush(o.x, o.z, Math.max(o.L, o.W) / 2 + 3);
      if (lab === 'Urni stolp') {   // the clock tower: a pale golden shaft with buttressed corners, the clock stage with four plain faces, the belfry, the spire
        const s = Math.max(o.L, o.W);
        box(g, o.x, y, o.z, s, 56.3, s, o.ang, HONEY); for (const [x, z] of corners4(o, s, 1)) box(g, x, y, z, 1.3, 57, 1.3, o.ang, HONEYD);
        box(g, o.x, y + 56, o.z, s + 1.4, 10.5, s + 1.4, o.ang, HONEY, HONEYD); clockFaces(g, o.x, y + 61.2, o.z, o.ang, (s + 1.4) / 2 + 0.05, 3.3, SIDES4);
        box(g, o.x, y + 66.5, o.z, s + 0.4, 8, s + 0.4, o.ang, HONEYD); for (const [x, z] of corners4(o, s + 0.4, 1)) cone(g, x, y + 74.5, z, 0.8, 6, 4, HONEY, HONEY, o.ang);
        cone(g, o.x, y + 74.5, o.z, (s + 0.4) * 0.72, 21.5, 4, SLATE, GILT, o.ang + Math.PI / 4);
      } else if (lab === 'Južni stolp palače') {   // the palace's south tower: a great square tower with four corner turrets, a flagstaff (no flag)
        const s = Math.min(o.L, o.W);
        box(g, o.x, y, o.z, s, 90, s, o.ang, HONEY); for (const [x, z] of corners4(o, s, 0.92)) { box(g, x, y + 88, z, 3, 10, 3, o.ang, HONEY); cone(g, x, y + 98, z, 2.1, 6, 4, HONEYD, GILT, o.ang + Math.PI / 4); }
        cyl(g, o.x, y + 90, o.z, 0.15, 16, 4, WHITE);
      } else if (m.kind === 'castle') {   // the palace by the river: Gothic walls of pale golden stone, a row of pinnacles on the parapet, the long roof, the central spire
        const H = 24; wallsOf(fac, m.pts, y, H, HONEY, 3.4, false, 'g'); flatRoof(rf, m.pts, y + H - 0.6, [0.4, 0.4, 0.41]);
        gable(g, o.x, y + H - 0.6, o.z, o.L * 0.86, 16, 8, o.ang, [0.3, 0.33, 0.34], HONEY);
        let acc = 0; for (let k = 0; k < m.pts.length; k++) { const a = m.pts[k], b = m.pts[(k + 1) % m.pts.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]);
          for (let t = 11 - acc; t < len; t += 11) { const x = a[0] + (b[0] - a[0]) * t / len, z = a[1] + (b[1] - a[1]) * t / len; cone(g, x, y + H, z, 0.55, 4.2, 4, HONEY, HONEY, 0); }
          acc = (acc + len) % 11; }
        cyl(g, o.x, y + H - 1, o.z, 6.5, 35, 8, HONEY, HONEY); cone(g, o.x, y + H + 34, o.z, 6.7, 33, 8, SLATE, GILT, 0);
      } else if (lab === 'Opatija') {   // the abbey: high stone walls, the long lead roof and the transept's, the low tower over the crossing, two west towers
        const H = 28, wE = (o.x + o.c * o.L / 2 < o.x - o.c * o.L / 2) ? 1 : -1, ct = [o.x - o.c * o.L * 0.06 * wE, o.z - o.s * o.L * 0.06 * wE];
        const mp = behind(m.pts, 0.9); wallsOf(fac, mp, y, H, [0.8, 0.78, 0.72], 5.5, false, 'g'); flatRoof(rf, mp, y + H - 0.5, LEAD);
        gable(g, o.x, y + H - 0.5, o.z, o.L * 0.8, 26, 11, o.ang, LEAD, [0.8, 0.78, 0.72]); gable(g, ct[0], y + H - 0.5, ct[1], Math.min(o.W * 0.95, 64), 22, 10, o.ang + Math.PI / 2, LEAD, [0.8, 0.78, 0.72]);
        box(g, ct[0], y + H, ct[1], 15, 15, 15, o.ang, [0.78, 0.76, 0.7]);
        for (const sd of [-1, 1]) { const x = o.x + o.c * o.L * 0.43 * wE - o.s * sd * 10, z = o.z + o.s * o.L * 0.43 * wE + o.c * sd * 10;
          box(g, x, y, z, 10, 62, 10, o.ang, [0.8, 0.78, 0.72]); for (const [px, pz] of corners4({ x, z, c: o.c, s: o.s }, 10, 0.9)) cone(g, px, y + 62, pz, 0.9, 7, 4, [0.8, 0.78, 0.72], GILT, o.ang); }
      } else if (lab === 'Cerkev ob opatiji') {   // the small church by the abbey: a nave under a slate roof, a square tower at the west end
        const H = 13, wE = (o.x + o.c * o.L / 2 < o.x - o.c * o.L / 2) ? 1 : -1; const mp = behind(m.pts, 0.9); wallsOf(fac, mp, y, H, [0.82, 0.78, 0.7], 4.5, false, 'g'); flatRoof(rf, mp, y + H - 0.4, SLATE);
        gable(g, o.x, y + H - 0.4, o.z, o.L * 0.92, o.W * 0.75, 6, o.ang, SLATE, [0.82, 0.78, 0.7]);
        const x = o.x + o.c * (o.L / 2 - 4) * wE, z = o.z + o.s * (o.L / 2 - 4) * wE; box(g, x, y, z, 7.5, 26, 7.5, o.ang, [0.8, 0.76, 0.68]);
        for (const [px, pz] of corners4({ x, z, c: o.c, s: o.s }, 7.5, 0.9)) cone(g, px, y + 26, pz, 0.6, 3.5, 4, [0.8, 0.76, 0.68], null, o.ang);
      } else if (m.kind === 'hall' && lab === 'Kupolasta dvorana') {   // the domed hall: a stone block, a drum and a lead dome, a small lantern
        const H = 24; wallsOf(fac, m.pts, y, H, STONE, 4.2, true); flatRoof(rf, m.pts, y + H, LEAD);
        cyl(g, o.x, y + H, o.z, 13, 6, 12, STONE, STONE); ico(g, o.x, y + H + 6, o.z, 13.6, 0.72, LEAD, R, 0); cyl(g, o.x, y + H + 15.4, o.z, 1.8, 4, 8, STONE, LEAD); cone(g, o.x, y + H + 19.4, o.z, 2, 3, 8, LEAD, GILT, 0);
      } else if (m.kind === 'column') {   // the column on the square: steps, a pedestal, a tall plain granite shaft and its capital, nothing on top
        box(g, o.x, y, o.z, 24, 1.2, 24, o.ang, [0.72, 0.71, 0.68]); box(g, o.x, y + 1.2, o.z, 9.5, 9.2, 9.5, o.ang, [0.66, 0.65, 0.62]); box(g, o.x, y + 10.4, o.z, 6, 3, 6, o.ang, [0.7, 0.69, 0.66]);
        cyl(g, o.x, y + 13.4, o.z, 2.0, 30, 12, [0.74, 0.73, 0.7], null, 1.75); box(g, o.x, y + 43.4, o.z, 5, 2.6, 5, o.ang, [0.32, 0.29, 0.22]); cyl(g, o.x, y + 46, o.z, 1.5, 1.8, 10, [0.7, 0.69, 0.66], [0.7, 0.69, 0.66]);
        CR.block(o.x, o.z, 24, 24, o.ang);
      } else if (m.kind === 'museum') {   // the gallery: a long stone front to the square, a portico of eight columns, a small dome behind it
        const H = 18, f = colO ? faceTo(m.pts, colO.x, colO.z) : { x: o.x, z: o.z, nx: 0, nz: 1 };
        // the outline has its portico in it: the wall goes back so far that the columns before it stand behind the barrier
        const free = () => [-13.3, 0, 13.3].every(u => nrNear(f.x + f.nx * 4.6 - f.nz * u, f.z + f.nz * 4.6 + f.nx * u).dd > 0.6);
        for (let k = 0; k < 60 && !free(); k++) { f.x -= f.nx * 0.2; f.z -= f.nz * 0.2; }
        const mp = cutLine(m.pts, (p) => (f.x - p[0]) * f.nx + (f.z - p[1]) * f.nz);
        wallsOf(fac, mp, y, H, STONE, 5, false); flatRoof(rf, mp, y + H, LEAD); portico(g, f, y, 8, 26, 12, STONE);
        const dx = f.x - f.nx * 14, dz = f.z - f.nz * 14; cyl(g, dx, y + H, dz, 6, 5, 12, STONE, STONE); ico(g, dx, y + H + 5, dz, 6.4, 0.9, LEAD, R, 0); cone(g, dx, y + H + 10.5, dz, 1.2, 3.5, 6, LEAD, GILT, 0);
      } else if (lab === 'Cerkev ob trgu') {   // the church on the square: a portico of six columns to the square, the steeple over it
        const H = 17, f = colO ? faceTo(m.pts, colO.x, colO.z) : { x: o.x, z: o.z, nx: -1, nz: 0 };
        wallsOf(fac, m.pts, y, H, STONE, 4.2, false); flatRoof(rf, m.pts, y + H - 0.4, SLATE); gable(g, o.x, y + H - 0.4, o.z, o.L * 0.98, o.W + 0.4, 5.5, o.ang, SLATE, STONE);
        portico(g, f, y, 6, Math.min(o.W * 0.8, 20), 12, STONE);
        const sx = f.x - f.nx * 6, sz = f.z - f.nz * 6, a = Math.atan2(f.nz, f.nx);
        box(g, sx, y + H - 1, sz, 7, 14, 7, a, STONE); box(g, sx, y + H + 13, sz, 5.6, 8, 5.6, a, STONE); cyl(g, sx, y + H + 21, sz, 2.7, 6, 8, STONE, STONE); cone(g, sx, y + H + 27, sz, 2.7, 15, 8, STONED, GILT, 0);
        clockFaces(g, sx, y + H + 9, sz, a, 3.55, 1.5, SIDES4);
      } else if (lab === 'Stražarnica') {   // the guards' house: a pale stone front, a small clock tower and its cupola in the middle
        const H = 16, [rx, rz] = roadOf(m), f = faceTo(m.pts, rx, rz), a = Math.atan2(f.nz, f.nx);
        wallsOf(fac, m.pts, y, H, STONE, 4.4, false); flatRoof(rf, m.pts, y + H, SLATE);
        box(g, o.x, y + H - 0.5, o.z, 8.5, 10, 8.5, a, STONE); clockFaces(g, o.x, y + H + 6, o.z, a, 4.3, 1.9, [[1, 0], [-1, 0]]);
        cyl(g, o.x, y + H + 9.5, o.z, 3.4, 4.5, 8, STONE, LEAD); cone(g, o.x, y + H + 14, o.z, 3.8, 5.5, 8, LEAD, GILT, 0);
      } else if (lab === 'Dvorana na Whitehallu') {   // the hall on Whitehall: two storeys of tall windows in pale stone, a flat roof behind a balustrade
        const H = 17; wallsOf(fac, m.pts, y, H, [0.88, 0.86, 0.8], 4.4, false); flatRoof(rf, m.pts, y + H - 0.8, LEAD);
        for (const [u, v, l, w] of [[1, 0, o.W, 0.5], [-1, 0, o.W, 0.5], [0, 1, o.L, 0.5], [0, -1, o.L, 0.5]]) {
          const x = o.x + (o.c * u * o.L - o.s * v * o.W) / 2, z = o.z + (o.s * u * o.L + o.c * v * o.W) / 2; box(g, x, y + H, z, u ? w : l, 1.1, u ? l : w, o.ang, [0.86, 0.84, 0.78]); }
      } else if (m.kind === 'arch') {   // the arch building at the square's corner: a curved stone block, three dark arches toward the square
        const H = 21, f = colO ? faceTo(m.pts, colO.x, colO.z) : { x: o.x, z: o.z, nx: 1, nz: 0 }, a = Math.atan2(f.nz, f.nx), tx = -f.nz, tz = f.nx;
        wallsOf(fac, m.pts, y, H, STONE, 4.2, false); flatRoof(rf, m.pts, y + H, LEAD);
        for (const [u, w, h] of [[0, 7.5, 12.5], [-11.5, 5.5, 10], [11.5, 5.5, 10]]) box(g, f.x + f.nx * 0.2 + tx * u, y, f.z + f.nz * 0.2 + tz * u, 1.2, h, w, a, DARK);
      } else if (m.kind === 'wheel') {   // the wheel across the river: a double rim of white steel, spokes to the hub, the capsules on the rim, the A-frame on the land side
        const ux = o.c, uz = o.s, ax = -uz, az = ux, yb = Math.max(RIVER + 3, nrGround(o.x, o.z)), hub = [o.x, yb + 72, o.z], Rw = 60, NS = 40;
        const land = isWater(o.x + ax * 30, o.z + az * 30) ? -1 : 1, rimP = (k, sd) => { const t = k / NS * TAU; return [o.x + ux * Rw * Math.cos(t) + ax * sd * 2, hub[1] + Rw * Math.sin(t), o.z + uz * Rw * Math.cos(t) + az * sd * 2]; };
        for (const sd of [-1, 1]) for (let k = 0; k < NS; k++) { beam(g, rimP(k, sd), rimP(k + 1, sd), 0.8, WHITE); if (k % 2 === 0) beam(g, [hub[0] + ax * sd * 2, hub[1], hub[2] + az * sd * 2], rimP(k, sd), 0.18, [0.82, 0.83, 0.85]); }
        for (let k = 0; k < 32; k++) { const t = k / 32 * TAU, x = o.x + ux * (Rw + 2.2) * Math.cos(t), z = o.z + uz * (Rw + 2.2) * Math.cos(t); box(g, x, hub[1] + (Rw + 2.2) * Math.sin(t) - 1.4, z, 3.2, 2.8, 7, o.ang, [0.82, 0.86, 0.9], WHITE); }
        cyl(g, hub[0] - ax * 4, hub[1] - 2, hub[2] - az * 4, 2.4, 4, 8, WHITE, WHITE);
        for (const sd of [-1, 1]) beam(g, [hub[0] + ax * land * 3, hub[1], hub[2] + az * land * 3], [o.x + ax * land * 52 + ux * sd * 22, yb, o.z + az * land * 52 + uz * sd * 22], 2.2, WHITE);
      } else if (m.kind === 'church') {   // a church on its island in the street: a pale stone nave under a lead roof, the steeple at the west end in three stages
        const H = 15, wE = (o.x + o.c * o.L / 2 < o.x - o.c * o.L / 2) ? 1 : -1; wallsOf(fac, m.pts, y, H, STONE, 4.2, false); flatRoof(rf, m.pts, y + H - 0.4, LEAD);
        gable(g, o.x, y + H - 0.4, o.z, o.L * 0.9, o.W * 0.8, 4.5, o.ang, LEAD, STONE);
        const x = o.x + o.c * (o.L / 2 - 4) * wE, z = o.z + o.s * (o.L / 2 - 4) * wE, w = Math.min(7, o.W * 0.6);
        box(g, x, y, z, w, H + 9, w, o.ang, STONE); box(g, x, y + H + 9, z, w * 0.8, 7, w * 0.8, o.ang, STONE); cyl(g, x, y + H + 16, z, w * 0.32, 5, 8, STONE, STONE); cone(g, x, y + H + 21, z, w * 0.36, 6, 8, LEAD, GILT, 0);
      } else if (m.kind === 'palace') {   // the palace with a courtyard: long fronts of pale stone, a lead roof, a low dome over the middle of the river front
        const H = 20; wallsOf(fac, m.pts, y, H, [0.86, 0.84, 0.77], 4.6, false); flatRoof(rf, m.pts, y + H - 0.6, LEAD);
        for (const [u, v, l, w] of [[1, 0, o.W, 0.6], [-1, 0, o.W, 0.6], [0, 1, o.L, 0.6], [0, -1, o.L, 0.6]]) {
          const x = o.x + (o.c * u * o.L - o.s * v * o.W) / 2, z = o.z + (o.s * u * o.L + o.c * v * o.W) / 2; box(g, x, y + H - 0.6, z, u ? w : l, 1.2, u ? l : w, o.ang, [0.84, 0.82, 0.75]); }
        cyl(g, o.x, y + H - 0.6, o.z, 5, 4, 10, STONE, STONE); ico(g, o.x, y + H + 3.4, o.z, 5.3, 0.7, LEAD, R, 0);
      } else if (m.kind === 'obelisk') {   // the obelisk on the embankment: a granite plinth on steps, a tapering pink-grey shaft, the small pyramid at its top
        const a = o.ang; box(g, o.x, y, o.z, 7, 0.9, 7, a, [0.66, 0.65, 0.62]); box(g, o.x, y + 0.9, o.z, 4.6, 4.2, 4.6, a, [0.56, 0.55, 0.53]);
        cyl(g, o.x, y + 5.1, o.z, 1.75, 19.5, 4, [0.68, 0.6, 0.56], [0.68, 0.6, 0.56], 1.2); cone(g, o.x, y + 24.6, o.z, 1.2, 1.6, 4, [0.68, 0.6, 0.56], null, 0);
        CR.block(o.x, o.z, 7, 7, a);
      } else if (m.kind === 'brick') {   // the old brick palace by the river: red brick walls with pale stone bands, steep slate roofs, a squat gate tower with corner turrets
        const H = 14, BR = [0.6, 0.32, 0.25]; wallsOf(fac, m.pts, y, H, [0.88, 0.62, 0.55], 3.8, false, 'b'); flatRoof(rf, m.pts, y + H - 0.4, SLATE);
        gable(g, o.x, y + H - 0.4, o.z, o.L * 0.9, Math.min(o.W * 0.7, 14), 6, o.ang, SLATE, BR);
        const [rx, rz] = roadOf(m), f = faceTo(m.pts, rx, rz), a = Math.atan2(f.nz, f.nx); box(g, f.x - f.nx * 4, y, f.z - f.nz * 4, 10, H + 6, 12, a, BR);
        box(g, f.x - f.nx * 4, y + H - 2, f.z - f.nz * 4, 10.2, 0.8, 12.2, a, STONE);
        for (const [px, pz] of corners4({ x: f.x - f.nx * 4, z: f.z - f.nz * 4, c: Math.cos(a), s: Math.sin(a) }, 11, 0.95)) { cyl(g, px, y, pz, 1.6, H + 8, 8, BR, BR); cone(g, px, y + H + 8, pz, 1.7, 2.4, 8, SLATE, null, 0); }
      } else {   // the halls across the river and the rest: a big stone block, red tiles on its roof
        const H = 24; wallsOf(fac, m.pts, y, H, STONE, 4.4, true); flatRoof(rf, m.pts, y + H, [0.56, 0.32, 0.26]);
      }
    }

    /* ---- the buildings (OSM within 150 m): offices and houses of pale stone, brick or stucco with rows of windows (tex.facade), a plainer
       ground floor on the fronts by the road, flat roofs behind a parapet on the big blocks, slate on the small ---- */
    const PAL = [[0.88, 0.86, 0.8], [0.84, 0.82, 0.76], [0.9, 0.88, 0.83], [0.8, 0.79, 0.75], [0.86, 0.85, 0.8]], BRK = [[0.86, 0.85, 0.82], [0.76, 0.72, 0.68], [0.94, 0.92, 0.84]];   // (pale stone; brown brick)
    const MAT = new Map(LN_MAT.split(' ').map(q => [parseInt(q, 10), q.slice(-1)]));
    const outOf = new Map(LD.out.map(([k, fl]) => [k, flat2(fl)]));
    const BH = new Map(), BHC = 24;   // the footprints built, hashed (where the street trees and the lamps may not stand)
    const bhPush = (pts) => { let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      for (let a = Math.floor(x0 / BHC); a <= Math.floor(x1 / BHC); a++) for (let b = Math.floor(z0 / BHC); b <= Math.floor(z1 / BHC); b++) { const k = a + ',' + b; let Lc = BH.get(k); if (!Lc) BH.set(k, Lc = []); Lc.push(pts); } };
    const inBld = (x, z) => { const Lc = BH.get(Math.floor(x / BHC) + ',' + Math.floor(z / BHC)); if (!Lc) return false; for (const p of Lc) if (inPoly(p, x, z)) return true; return false; };
    // the largest piece of an outline that lies 1.4 m or more behind the race's barriers: on a grid, its edge traced and straightened to ~1 m
    const around = (p) => { const st = 1.5; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (const [x, z] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); }
      const nx = Math.ceil((x1 - x0) / st) + 2, nz = Math.ceil((z1 - z0) / st) + 2, m = new Uint8Array(nx * nz);
      for (let j = 1; j < nz - 1; j++) for (let i = 1; i < nx - 1; i++) { const x = x0 + (i - 0.5) * st, z = z0 + (j - 0.5) * st; if (!inPoly(p, x, z)) continue; const nn = nrNear(x, z); if (nn.i < 0 || nn.dd > 1.4 + st / 2) m[j * nx + i] = 1; }
      let id = 1, best = 0, bestN = 0;
      for (let k = 0; k < m.length; k++) { if (m[k] !== 1) continue; id++; const q = [k]; m[k] = id; for (let h = 0; h < q.length; h++) for (const d of [1, -1, nx, -nx]) if (m[q[h] + d] === 1) { m[q[h] + d] = id; q.push(q[h] + d); } if (q.length > bestN) { bestN = q.length; best = id; } if (id > 250) break; }
      if (bestN * st * st < 60) return [];
      const on = (i, j) => m[j * nx + i] === best, k0 = m.indexOf(best); let i = k0 % nx, j = (k0 - i) / nx, d = 0; const i0 = i, j0 = j, o = [], DX = [1, 0, -1, 0], DZ = [0, 1, 0, -1];   // (corner (i, j) = the cell's upper left; the piece stays on the right hand)
      do { o.push([x0 + (i - 1 + DX[d] / 2) * st, z0 + (j - 1 + DZ[d] / 2) * st]); i += DX[d]; j += DZ[d];
        const R1 = [[i, j], [i - 1, j], [i - 1, j - 1], [i, j - 1]][d], L1 = [[i, j - 1], [i, j], [i - 1, j], [i - 1, j - 1]][d];   // (the cells ahead, on the right and on the left)
        if (!on(R1[0], R1[1])) d = (d + 1) % 4; else if (on(L1[0], L1[1])) d = (d + 3) % 4;
      } while ((i !== i0 || j !== j0) && o.length < 9000);
      const dp = (a, b) => { let w = 0, k = -1; const A = o[a], B = o[b % o.length], ux = B[0] - A[0], uz = B[1] - A[1], l = Math.hypot(ux, uz) || 1; for (let q = a + 1; q < b; q++) { const e = l > 1.01 ? Math.abs((o[q][0] - A[0]) * uz - (o[q][1] - A[1]) * ux) / l : Math.hypot(o[q][0] - A[0], o[q][1] - A[1]); if (e > w) { w = e; k = q; } } return w > 0.95 ? dp(a, k).concat(dp(k, b)) : [A]; };
      let f = 0, fd = -1; for (let q = 0; q < o.length; q++) { const e = Math.hypot(o[q][0] - o[0][0], o[q][1] - o[0][1]); if (e > fd) { fd = e; f = q; } }
      return dp(0, f).concat(dp(f, o.length)); };
    LD.bld.forEach(([bx, bz, Lb, Wb, ang, Hb, kind], n) => {
      if (inMark(bx, bz) || isWater(bx, bz)) return;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      let pts = outOf.get(n) || [[Lb / 2, Wb / 2], [-Lb / 2, Wb / 2], [-Lb / 2, -Wb / 2], [Lb / 2, -Wb / 2]].map(([a, b]) => [bx + ca * a - sa * b, bz + sa * a + ca * b]);
      // a house that reaches over the race's barriers (the race is wider than some pavements): cut back along the road, 1.2 m behind the barrier
      let cutB = false; const raw = pts;
      for (let it = 0; it < 4 && pts.length > 2; it++) {
        let worst = null;
        for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length], len = Math.hypot(b[0] - a[0], b[1] - a[1]), m = Math.max(1, Math.ceil(len / 3));
          for (let q = 0; q < m; q++) { const x = a[0] + (b[0] - a[0]) * q / m, z = a[1] + (b[1] - a[1]) * q / m, nn = nrNear(x, z); if (nn.i >= 0 && nn.dd < 1 && (!worst || nn.dd < worst.dd)) worst = nn; } }
        if (!worst) break;
        const i = worst.i, sd = worst.lat >= 0 ? 1 : -1, keep = (sd > 0 ? T.br[i] : T.bl[i]) + 1.2, f = (p) => ((p[0] - T.px[i]) * T.nx[i] + (p[1] - T.pz[i]) * T.nz[i]) * sd - keep, o2 = [];
        for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length], fa = f(a), fb = f(b);
          if (fa >= 0) o2.push(a); if ((fa >= 0) !== (fb >= 0)) { const t = fa / (fa - fb); o2.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t]); } }
        pts = o2; cutB = true;
      }
      const over = cutB && Lb * Wb > 150 && (pts.length < 3 || (() => { const ob = obb(pts); return Math.min(ob.L, ob.W) < 5; })() || pts.some(([x, z]) => { const nn = nrNear(x, z); return nn.i >= 0 && nn.dd < 0.5; }));
      if (over) pts = around(raw);   // (a big block in a bend, which straight cuts cannot follow)
      let ar = 0; for (let k = 0; k < pts.length; k++) { const a = pts[k], b = pts[(k + 1) % pts.length]; ar += a[0] * b[1] - b[0] * a[1]; }
      if (pts.length < 3 || Math.abs(ar) / 2 < 20 || Lb < 2.5 || Wb < 2.5) return;
      if (cutB) { const ob = obb(pts); if (Math.min(ob.L, ob.W) < 5) return;   // a sliver left between two legs of the race (the hairpin by the bridge): no house
        for (const [cx, cz] of pts) { const nn = nrNear(cx, cz); if (nn.i >= 0 && nn.dd < 0.5) return; } }
      let y0 = 1e9; for (const [cx, cz] of pts) y0 = Math.min(y0, nrGround(cx, cz));
      const hk = crH(bx, bz, 11), area = Lb * Wb, small = kind === 4 || area < 40;
      const kiosk = Math.hypot(bx - 98.2, bz - 931.3) < 3;   // (the public toilets by the bridge, OSM way 1057663537: one low storey, a flat roof; the obelisk stands at its edge)
      const H = kiosk ? 3 : Hb > 3 ? Hb : small ? 4 + hk * 3 : kind === 5 ? 24 + hk * 8 : kind === 6 ? 22 + hk * 6 : kind === 1 ? 16 : 18 + hk * 8;
      const pi = crH(bx, bz, 12), tag = MAT.get(n) || (kind === 5 || kind === 6 ? (pi < 0.8 ? 's' : 'b') : pi < 0.55 ? 'b' : pi < 0.8 ? 's' : 'w');   // (untagged: in the shares of OSM's tagged ones, the offices mostly stone)
      const sty = tag === 'g' ? 'm' : tag === 's' || tag === 'w' ? 's' : 'b', col = vary(tag === 'b' ? BRK[Math.floor(crH(bx, bz, 13) * 3)] : tag === 'y' ? [1, 0.98, 0.84] : tag === 'r' ? [0.92, 0.64, 0.54] : tag === 'w' ? [0.95, 0.94, 0.91] : tag === 'g' ? [0.8, 0.83, 0.85] : PAL[Math.floor(crH(bx, bz, 13) * PAL.length)], R, 0.04), shop = !small && (kind === 5 || kind === 6 || nrDist(bx, bz) < 30);
      y0 -= 0.2; wallsOf(facC.get(bx, bz), pts, y0, H, col, kind === 5 ? 4.0 : 3.6, shop, sty);
      const o = outOf.has(n) || cutB ? obb(pts) : { x: bx, z: bz, L: Lb, W: Wb, ang }, rg = roofs.get(bx, bz);
      if (kiosk || area > 500 || !small && crH(bx, bz, 15) < 0.6) { flatRoof(rg, pts, y0 + H - 0.8, [0.46, 0.46, 0.47]); if (area > 900) { const b = roofBox(pts, o); if (b) box(rg, b.x, y0 + H - 0.8, b.z, b.L, 2.6, b.W, o.ang, [0.44, 0.45, 0.46], [0.4, 0.4, 0.42]); } }
      else gable(rg, o.x, y0 + H, o.z, o.L + 0.4, o.W + 0.4, Math.min(5, o.W * 0.3), o.ang, vary(SLATE, R, 0.05), col);
      bhPush(pts); CR.block(o.x, o.z, o.L, o.W, o.ang); exclPush(o.x, o.z, Math.max(o.L, o.W) / 2 + 1.5); nBld++;
    });
    const fTex = ownTex(lnFacadeTex()); out.winMaps = [fTex];
    const facMat = hjCutMat(new THREE.MeshLambertMaterial({ map: fTex, vertexColors: true }), cut), matB = hjCutMat(new THREE.MeshLambertMaterial({ vertexColors: true }), cut);
    { const prev = facMat.onBeforeCompile, key = facMat.customProgramCacheKey();   // (the night's lit windows, js/render.js litWindows, by whole numbers of vUv: there each storey of a stack gets its own)
      facMat.onBeforeCompile = (sh, r) => { prev.call(facMat, sh, r); sh.fragmentShader = sh.fragmentShader.replace('#include <emissivemap_fragment>', 'vec2 lnV = vec2( vUv.x, vUv.y + floor( vUv.y * ' + FR + '.0 ) );\n#define vUv lnV\n#include <emissivemap_fragment>\n#undef vUv'); };
      facMat.customProgramCacheKey = () => key + '|lnF'; }
    facC.addTo(root, facMat, true, true); roofs.addTo(root, matB, true, true);

    /* ---- the other streets within 70 m: asphalt ribbons on the paving (cut away inside the race's barriers) ---- */
    {
      const gs = new Chunks(256), asp = [0.4, 0.4, 0.41], KB = [0.72, 0.71, 0.69], WL = [0.78, 0.78, 0.75], ST = [], SH = new Map(), y = (x, z) => nrGround(x, z);
      LD.roads.forEach(([hw, lanes, wd, brg, fl], id) => { if (brg || /foot|path|cycle|steps|pedestrian|track/.test(hw)) return;
        const pts = flat2(fl).filter((p, k, A) => !k || Math.hypot(p[0] - A[k - 1][0], p[1] - A[k - 1][1]) > 0.2); if (pts.length < 2) return; const W = (parseFloat(wd) || (hw === 'service' ? 4 : hw === 'residential' ? 6 : 9)) / 2; ST.push({ id, pts, W, lanes: +lanes || 0, hw });
        for (let k = 0; k + 1 < pts.length; k++) { const [ax, az] = pts[k], [bx, bz] = pts[k + 1]; for (let a = Math.floor((Math.min(ax, bx) - 8) / 32); a <= Math.floor((Math.max(ax, bx) + 8) / 32); a++) for (let b = Math.floor((Math.min(az, bz) - 8) / 32); b <= Math.floor((Math.max(az, bz) + 8) / 32); b++) { const h = a + ',' + b; let Lc = SH.get(h); if (!Lc) SH.set(h, Lc = []); Lc.push([ax, az, bx, bz, W, id]); } } });
      const other = (x, z, id) => { const Lc = SH.get(Math.floor(x / 32) + ',' + Math.floor(z / 32)); return !!Lc && Lc.some(([ax, az, bx, bz, W, k]) => { if (k === id) return false; const vx = bx - ax, vz = bz - az, t = clamp(((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1), 0, 1); return Math.hypot(x - ax - vx * t, z - az - vz * t) < W + 0.05; }); };   // (on another street's carriageway: no kerb, no line)
      const free = (x, z) => { const nn = nrNear(x, z); return nrDist(x, z) < 72 && !isWater(x, z) && !(nn.i >= 0 && nn.dd < 1.1); };
      for (const { id, pts, W, lanes, hw } of ST) {
        const lift = 0.06 + crH(pts[0][0], pts[0][1], 4) * 0.02, Q = []; let acc = 0;   // the street sampled every ~3 m, its bends mitred: one ribbon
        const dir = pts.slice(1).map((p, k) => { const l = Math.hypot(p[0] - pts[k][0], p[1] - pts[k][1]); return [(p[0] - pts[k][0]) / l, (p[1] - pts[k][1]) / l, l]; });
        const mit = (k) => { const a = dir[Math.max(0, k - 1)], b = dir[Math.min(dir.length - 1, k)], x = a[0] + b[0], z = a[1] + b[1], l = Math.hypot(x, z) || 1, f = Math.min(1.6, 2 / l); return [-z / l * f, x / l * f]; };
        for (let k = 0; k < dir.length; k++) { const [tx, tz, l] = dir[k], n = Math.max(1, Math.round(l / 3)), m0 = mit(k), m1 = mit(k + 1); for (let q = 0; q <= n - (k + 1 < dir.length ? 1 : 0); q++) { const t = l * q / n, m = q === 0 ? m0 : q === n ? m1 : [-tz, tx]; Q.push([pts[k][0] + tx * t, pts[k][1] + tz * t, m[0], m[1], acc + t]); } acc += l; }
        const P2 = (q, o, h) => { const x = q[0] + q[2] * o, z = q[1] + q[3] * o; return [x, y(x, z) + lift + h, z]; };
        const near = Q.map((a, k) => k + 1 < Q.length && nrDist((a[0] + Q[k + 1][0]) / 2, (a[1] + Q[k + 1][1]) / 2) <= 70);
        const band = (o0, o1, h, col, mark, dash) => {   // a strip along the street; pieces in one straight line and slope (to 1 cm) are one quad
          const A = Q.map(q => P2(q, o0, h)), B = Q.map(q => P2(q, o1, h)), ok = near.map((v, k) => v && !(dash && k % 2 === 0) && [A[k], B[k], B[k + 1], A[k + 1]].every(p => free(p[0], p[2])) && !(mark && other((A[k][0] + B[k + 1][0]) / 2, (A[k][2] + B[k + 1][2]) / 2, id)));
          const onLine = (E, k, q, e) => { const a = E[k], b = E[e], p = E[q], dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], t = ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy + (p[2] - a[2]) * dz) / (dx * dx + dy * dy + dz * dz || 1); return Math.hypot(p[0] - a[0] - dx * t, p[1] - a[1] - dy * t, p[2] - a[2] - dz * t) < 0.01; };
          for (let k = 0; k + 1 < Q.length;) { if (!ok[k]) { k++; continue; } let e = k + 1;
            while (e + 1 < Q.length && ok[e] && e - k < 8) { let line = true; for (let q = k + 1; q <= e && line; q++) line = onLine(A, k, q, e + 1) && onLine(B, k, q, e + 1); if (!line) break; e++; }
            gs.get((A[k][0] + B[e][0]) / 2, (A[k][2] + B[e][2]) / 2).quadUp(A[k], B[k], B[e], A[e], [col, col, col, col]); k = e; } };
        band(-W, 0, 0, asp); band(0, W, 0, asp); if (hw === 'service' && W < 1.6) continue;
        for (const sd of [-1, 1]) band(sd > 0 ? W : -W - 0.3, sd > 0 ? W + 0.3 : -W, 0.02, KB, true);
        if (lanes > 1) band(-0.06, 0.06, 0.025, WL, true, true);
      }
      gs.addTo(root, matV, false, true);
    }

    /* ---- the start: a gantry over the road with its five lights (no words); the crowd behind the fences, few ---- */
    {
      const [x, z, h, i] = atS(sStart, 0), gy = T.hy[i], g = scen.get(x, z), span = Math.max(T.bl[i], T.br[i]) + 1.0, nx = T.nx[i], nz = T.nz[i];
      for (const sd of [-1, 1]) box(g, x + nx * span * sd, gy - 0.3, z + nz * span * sd, 0.5, 7.4, 0.5, h, [0.3, 0.3, 0.32]);
      box(g, x, gy + 6.0, z, 0.6, 1.2, span * 2, h, [0.22, 0.22, 0.24]);
      for (let k = -2; k <= 2; k++) box(g, x + nx * k * 1.1 - T.tx[i] * 0.32, gy + 6.25, z + nz * k * 1.1 - T.tz[i] * 0.32, 0.1, 0.7, 0.7, h, [0.7, 0.08, 0.06]);
      exclPush(x, z, span + 4);
    }
    let nFans = 0;
    {
      const runs = [[-60, 40, 1, 0.35]];
      const at = { 'Trafalgarski trg': [50, 1, 0.3], 'Westminstrski most': [40, 1, 0.3], 'Parlamentarni trg': [40, 1, 0.3] };
      for (const q of T.names) { const a = at[q.n]; if (a) runs.push([q.d - 30, q.d + a[0], a[1], a[2]]); }
      const okSide = (s, side) => { const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 2.5), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o; return !isWater(x, z) && !inBld(x, z); };
      for (const [a, b, rows, dens] of runs) for (const side of [-1, 1]) for (let s0 = a; s0 < b; s0 += 30) { const s1 = Math.min(b, s0 + 30); if (!okSide(sAt((s0 + s1) / 2), side)) continue;
        nFans += crowdRun(CR, sAt(s0), sAt(s0) + (s1 - s0), side, { rows, dens, first: 1.0, excluded }); }
    }

    /* ---- the lamps of OSM within 60 m: black posts with a lantern ---- */
    for (const [x, z] of LD.lamps) { if (nrDist(x, z) > 60 || isWater(x, z) || inBld(x, z)) continue; const nn = nrNear(x, z); if (nn.i >= 0 && nn.dd < 0.8) continue;
      lamp(scen.get(x, z), x, nrGround(x, z), z, 4.6); CR.avoid(x, z, 0.4); }

    /* ---- OSM's street furniture by the lap (LN_OSM): the signals, the bus shelters, the telephone boxes, the square's basins and plinths, the obelisks ---- */
    const nFurn = { signals: 0, shelters: 0, phones: 0, square: 0, obelisks: 0, piers: 0 }; {
      // the nearest free place to (x, z), r clear of the barriers and the walls: moved off the course by up to 6 m, else none
      const place = (x, z, r) => { for (let k = 0; k <= 12; k++) { const q = nrNear(x, z);
          if (q.i < 0 || q.dd >= r) return isWater(x, z) || [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]].some(([u, v]) => inBld(x + u * 0.8, z + v * 0.8)) ? null : [x, z];
          const sd = (x - T.px[q.i]) * T.nx[q.i] + (z - T.pz[q.i]) * T.nz[q.i] > 0 ? 1 : -1; x += T.nx[q.i] * sd * 0.5; z += T.nz[q.i] * sd * 0.5; } return null; };
      const POLE = [0.2, 0.2, 0.21], HEAD = [0.1, 0.1, 0.11];
      for (const [x0, z0, deg] of LN_OSM.signals) { const p = place(x0, z0, 0.5); if (!p) continue; const [x, z] = p, a = deg * Math.PI / 180, y = nrGround(x, z), g = scen.get(x, z), ux = -Math.cos(a), uz = -Math.sin(a);   // (u: toward the traffic)
        cyl(g, x, y, z, 0.07, 3.3, 4, POLE); box(g, x + ux * 0.16, y + 2.25, z + uz * 0.16, 0.2, 1.0, 0.36, a, HEAD);
        [[0.86, 0.16, 0.12], [0.3, 0.2, 0.08], [0.08, 0.24, 0.16]].forEach((c, k) => { const f = 0.275, h = y + 3.08 - k * 0.31, v = (s, t) => [x + ux * f - uz * s * 0.1, h + t * 0.1, z + uz * f + ux * s * 0.1]; g.quadO(v(-1, -1), v(1, -1), v(1, 1), v(-1, 1), c, [x, h, z]); });
        CR.avoid(x, z, 0.4); nFurn.signals++; }
      for (const [x0, z0, deg] of LN_OSM.shelters) { const a = deg * Math.PI / 180, ux = Math.cos(a), uz = Math.sin(a), p = place(x0 + ux, z0 + uz, 1.5); if (!p) continue;   // (u: away from the road)
        const [x, z] = p, y = nrGround(x, z), g = scen.get(x, z), r = a + Math.PI / 2, fr = [0.24, 0.25, 0.27], at = (u, v) => [x + ux * u - uz * v, z + uz * u + ux * v];
        if ([-2, 2].some(v => { const q = at(0, v), n = nrNear(q[0], q[1]); return n.i >= 0 && n.dd < 0.9 || inBld(q[0], q[1]); })) continue;
        for (const v of [-1.9, 0, 1.9]) { const q = at(0.55, v); box(g, q[0], y, q[1], 0.1, 2.4, 0.1, r, fr, null, true); }
        box(g, x, y + 2.4, z, 4.2, 0.16, 1.5, r, [0.52, 0.54, 0.56], [0.62, 0.64, 0.66]); { const q = at(0.35, 0); box(g, q[0], y + 0.5, q[1], 3, 0.08, 0.3, r, [0.5, 0.2, 0.17]); }
        for (const h of [0.3, 1.3]) { const q = at(0.55, 0); box(g, q[0], y + h, q[1], 3.8, 0.06, 0.05, r, fr); }
        CR.block(x, z, 4.4, 1.8, r); nFurn.shelters++; }
      for (const [x0, z0, blk] of LN_OSM.phones) { const p = place(x0, z0, 0.75); if (!p) continue;   // (0.9 m square, 2.4 m high: the panes on each side, the low domed roof)
        const [x, z] = p, q = nrNear(x, z), y = nrGround(x, z), g = scen.get(x, z), a = q.i >= 0 ? Math.atan2(T.tz[q.i], T.tx[q.i]) : 0, c = blk ? [0.1, 0.1, 0.11] : [0.66, 0.08, 0.07], c1 = c.map(v => v * 0.85), G1 = [0.5, 0.56, 0.58];
        box(g, x, y, z, 0.9, 2.2, 0.9, a, c, c, true); box(g, x, y + 2.2, z, 0.76, 0.14, 0.76, a, c1, c);
        for (let k = 0; k < 4; k++) { const b = a + k * Math.PI / 2, ux = Math.cos(b), uz = Math.sin(b), v = (s, h) => [x + ux * 0.456 - uz * s, y + h, z + uz * 0.456 + ux * s]; g.quadO(v(-0.32, 0.45), v(0.32, 0.45), v(0.32, 1.85), v(-0.32, 1.85), G1, [x, y + 1, z]); }
        CR.avoid(x, z, 0.8); nFurn.phones++; }
      for (const [x, z, r] of LN_OSM.basins) { const y = nrGround(x, z), g = scen.get(x, z), n = 14, W = [0.2, 0.42, 0.46];   // (a stone rim, the water, a bowl on its stem)
        for (let k = 0; k < n; k++) { const a0 = k / n * TAU, a1 = (k + 1) / n * TAU, v = (a, q, h) => [x + Math.cos(a) * q, y + h, z + Math.sin(a) * q], c = [x, y + 0.3, z];
          g.quadO(v(a0, r, -0.2), v(a1, r, -0.2), v(a1, r, 0.65), v(a0, r, 0.65), STONED, c); g.quadUp(v(a0, r, 0.65), v(a1, r, 0.65), v(a1, r - 0.4, 0.65), v(a0, r - 0.4, 0.65), [STONE, STONE, STONE, STONE]);
          g.triUp(v(a0, r - 0.4, 0.5), v(a1, r - 0.4, 0.5), [x, y + 0.5, z], [W, W, W]); }
        cyl(g, x, y + 0.4, z, 0.45, 1.2, 8, STONED, null, 0.3); cyl(g, x, y + 1.6, z, 0.35, 0.4, 10, STONE, W, 1.2); CR.avoid(x, z, r + 0.4); nFurn.square++; }
      for (const [x, z, deg] of LN_OSM.plinths) { const n = nrNear(x, z); if (n.i >= 0 && n.dd < 2.2) continue; const y = nrGround(x, z), g = scen.get(x, z), a = deg * Math.PI / 180;   // (plain stone, nothing on top)
        box(g, x, y - 0.2, z, 2.9, 0.7, 2.9, a, STONED, STONED, true); box(g, x, y + 0.5, z, 2.0, 2.6, 2.0, a, [0.66, 0.65, 0.62]); box(g, x, y + 3.1, z, 2.4, 0.35, 2.4, a, STONED, STONE); CR.block(x, z, 3.1, 3.1, a); nFurn.square++; }
      for (const [x, z, deg] of LN_OSM.obelisks) { const n = nrNear(x, z); if (n.i >= 0 && n.dd < 1.3) continue; const y = nrGround(x, z), g = scen.get(x, z), a = deg * Math.PI / 180;   // (a pedestal, a tapering shaft, the stone pine cone)
        box(g, x, y - 0.5, z, 1.9, 2.6, 1.9, a, STONED, STONE, true); box(g, x, y + 2.1, z, 2.2, 0.3, 2.2, a, STONE); cyl(g, x, y + 2.4, z, 0.85, 6.6, 4, STONE, STONE, 0.5); cyl(g, x, y + 9, z, 0.3, 0.45, 6, STONED, null, 0.55); cone(g, x, y + 9.45, z, 0.55, 1.1, 6, STONED, STONE, 0); CR.avoid(x, z, 1.5); nFurn.obelisks++; }
    }

    /* ---- the piers, the moored paddle ship and the cycleway along the embankment (LN_OSM) ---- */
    {
      const DK = RIVER + 1.1, SIDE = [0.3, 0.32, 0.34], TOP = [0.56, 0.54, 0.5], bandOf = (pts) => { const o = obb(pts); moored.push([o.x - o.c * o.L / 2, o.z - o.s * o.L / 2, o.c, o.s, o.L, o.W / 2]); return o; };
      const slab = (pts, y0, y1, side, top) => { const o = obb(pts), g = scen.get(o.x, o.z); let ar = 0; pts.forEach(([x, z], k) => { const q = pts[(k + 1) % pts.length]; ar += x * q[1] - q[0] * z; });
        pts.forEach((a, k) => { const b = pts[(k + 1) % pts.length], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, s = ar > 0 ? 1 : -1, inn = [(a[0] + b[0]) / 2 - (b[1] - a[1]) / l * s, (y0 + y1) / 2, (a[1] + b[1]) / 2 + (b[0] - a[0]) / l * s];
          g.quadO([a[0], y0, a[1]], [b[0], y0, b[1]], [b[0], y1, b[1]], [a[0], y1, a[1]], side, inn); });
        flatRoof(g, pts, y1, top); return o; };
      for (const f of LN_OSM.piers) { const pts = flat2(f); if (pts.length === 4) continue; slab(pts, RIVER - 0.5, DK, SIDE, TOP); bandOf(pts); nFurn.piers++; }
      for (const [x, z, w, deg] of LN_OSM.dolphins) box(scen.get(x, z), x, RIVER - 1, z, w, 4.6, w, deg * Math.PI / 180, STONED, TOP);
      for (const [ax, az, bx, bz] of LN_OSM.gangways) { const ya = Math.max(RIVER + 3, nrGround(ax, az)) + 0.1, yb = DK + 0.1, l = Math.hypot(bx - ax, bz - az), px = -(bz - az) / l, pz = (bx - ax) / l, g = scen.get(bx, bz), v = (t, s, h) => [lerp(ax, bx, t) + px * s, lerp(ya, yb, t) + h, lerp(az, bz, t) + pz * s], K = [0.62, 0.62, 0.6];
        g.quadUp(v(0, -1, 0), v(1, -1, 0), v(1, 1, 0), v(0, 1, 0), [K, K, K, K]); for (const s of [-1, 1]) { beam(g, v(0, s, 1.1), v(1, s, 1.1), 0.1, WHITE); beam(g, v(0, s, 0), v(1, s, 0), 0.25, WHITE); for (let k = 0; k <= 4; k++) beam(g, v(k / 4, s, 0), v(k / 4, s, 1.1), 0.08, WHITE); } }
      {   // the ship: the hull by its outline, a white deckhouse, the wheels' boxes at its widest place, one funnel, two masts
        const pts = flat2(LN_OSM.ship), o = slab(pts, RIVER - 0.5, RIVER + 2.4, [0.16, 0.2, 0.3], [0.62, 0.52, 0.38]); bandOf(pts); const g = scen.get(o.x, o.z), at = (u, v) => [o.x + o.c * u - o.s * v, o.z + o.s * u + o.c * v];
        box(g, o.x, RIVER + 2.4, o.z, o.L * 0.56, 2.5, 6.4, o.ang, WHITE, [0.8, 0.8, 0.78]); box(g, o.x, RIVER + 3.4, o.z, o.L * 0.54, 0.8, 6.46, o.ang, [0.2, 0.24, 0.28]);
        cyl(g, o.x, RIVER + 4.9, o.z, 0.85, 4.6, 8, [0.72, 0.62, 0.42], DARK); for (const u of [-0.32, 0.32]) { const q = at(o.L * u, 0); cyl(g, q[0], RIVER + 2.4, q[1], 0.14, 11, 4, [0.6, 0.48, 0.32], null, 0.08); }
      }
      const gsC = new Chunks(384), cy = flat2(LN_OSM.cycle), CY = [0.33, 0.33, 0.35], CL = [0.78, 0.78, 0.75], yc = (x, z) => { const q = nrNear(x, z); return Math.max(RIVER + 3, nrGround(x, z) + 0.12, q.i >= 0 && q.dd < 5 ? T.hy[q.i] + ((r, t) => lerp(r[4][1], r[5][1], t))(vergeRow(q.i, q.lat >= 0 ? 1 : -1), clamp((q.dd - 0.8) / 2.2, 0, 1)) + 0.07 : -99); }; let pv = null, ac = 0;   // (beyond the barrier on the river's pavement, over the verge's outer part where it lies on it)
      for (let k = 0; k + 1 < cy.length; k++) { const [ax, az] = cy[k], [bx, bz] = cy[k + 1], l = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(l / 4)), nx = -(bz - az) / l, nz = (bx - ax) / l;
        for (let j = 0; j <= n; j++) { if (j === 0 && pv) continue; const x = lerp(ax, bx, j / n), z = lerp(az, bz, j / n), q = nrNear(x, z), sd = q.i >= 0 && (x - T.px[q.i]) * nx + (z - T.pz[q.i]) * nz < 0 ? -1 : 1, in0 = q.i >= 0 ? Math.max(-1.87, 0.5 - q.dd) : -1.87;
          if (in0 > 0.4) { pv = null; continue; } const v = (o, h) => { const X = x + nx * sd * o, Z = z + nz * sd * o; return [X, yc(X, Z) + (h || 0), Z]; }, r = [v(in0), v(1.88), v(-0.06, 0.03), v(0.06, 0.03), v((in0 + 1.88) / 2)];
          if (pv) { const g = gsC.get(x, z); g.quadUp(pv[0], pv[4], r[4], r[0], [CY, CY, CY, CY]); g.quadUp(pv[4], pv[1], r[1], r[4], [CY, CY, CY, CY]); if (in0 < -1 && ac++ % 2) g.quadUp(pv[2], pv[3], r[3], r[2], [CL, CL, CL, CL]); }
          pv = r; CR.avoid(x, z, 2); } }
      gsC.addTo(root, matV, false, true);
    }

    /* ---- the trees: OSM's (the planes along the embankment and the avenue), the gardens' from the land cover, within 60 m ---- */
    const tMat = new THREE.MeshLambertMaterial({ vertexColors: true });
    const WIND = { value: 0 }; out.dyn.wind = WIND;
    tMat.onBeforeCompile = (sh) => {
      sh.uniforms.uWind = WIND;
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform float uWind;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' +
        '#ifdef USE_INSTANCING\nfloat wPh = instanceMatrix[3].x * 0.07 + instanceMatrix[3].z * 0.05;\n#else\nfloat wPh = 0.0;\n#endif\n' +
        'float wK = position.y * position.y * 0.014;\ntransformed.x += wK * sin( uWind * 1.1 + wPh );\ntransformed.z += wK * 0.6 * sin( uWind * 0.83 + wPh * 1.7 );\nvLf = position * 48.0 + wPh * 9.0;').replace('#include <common>', '#include <common>\nvarying vec3 vLf;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vLf;\nfloat lH( vec3 p ) { return fract( sin( dot( p, vec3( 127.1, 311.7, 74.7 ) ) ) * 43758.5453 ); }\n' +
        'float lN( vec3 p ) { vec3 i = floor( p ), f = fract( p ); f = f * f * ( 3.0 - 2.0 * f ); vec2 e = vec2( 0.0, 1.0 ); return mix( mix( mix( lH( i ), lH( i + e.yxx ), f.x ), mix( lH( i + e.xyx ), lH( i + e.yyx ), f.x ), f.y ), mix( mix( lH( i + e.xxy ), lH( i + e.yxy ), f.x ), mix( lH( i + e.xyy ), lH( i + e.yyy ), f.x ), f.y ), f.z ); }')
        .replace('#include <color_fragment>', '#include <color_fragment>\nif ( vColor.g > vColor.r * 1.12 ) { float lK = smoothstep( 0.008, 0.024, gl_FragCoord.w ), lB = lN( vLf * 0.4 ), lA = lN( vLf ) * 0.5 + lN( vLf * 2.3 ) * 0.5; if ( lA * 0.75 + lB * 0.25 < 0.36 * lK ) discard; diffuseColor.rgb *= 0.62 + 0.25 * lB + 0.6 * mix( 0.4, smoothstep( 0.3, 0.75, lA ), lK ); }');   // (the crowns' leaves in clumps, light and dark, with gaps between them, even from ~100 m on so that nothing shimmers; not the bark)
    };
    tMat.customProgramCacheKey = () => 'lnTreeLeaf';
    const TK = [new IChunks(lnTreeGeo(0), tMat, 256), new IChunks(lnTreeGeo(1), tMat, 256)];
    let nTrees = 0;
    const TG = new Set(), tgK = (x, z) => Math.floor(x / 5) + ',' + Math.floor(z / 5);
    const nearTree = (x, z) => { for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) if (TG.has(tgK(x + a * 5, z + b * 5))) return true; return false; };
    const plant = (sp, x, z, hgt, wid, c) => { TG.add(tgK(x, z)); const y = nrGround(x, z) - 0.1; TK[sp].add(x, y, z, crH(x, z, 21) * TAU, wid, hgt, c); nrShade(x, z, wid * 0.42, 1); nTrees++; };
    const noTree = (x, z) => isWater(x, z) || inMark(x, z) || inBld(x, z) || inBand(x, z, 3);
    for (const [x, z] of LD.trees) {
      if (nrDist(x, z) > 70 || noTree(x, z)) continue; const nn = nrNear(x, z); if (nn.i >= 0 && nn.dd < 1.5) continue;
      const hq = crH(x, z, 28), hgt = 14 + hq * 8; plant(0, x, z, hgt, hgt * 0.66, [0.95, 1, 0.95]); exclPush(x, z, 3);
    }
    {
      const Lt = NRC * 32;
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt; zz += 7) for (let xx = xa; xx < xa + Lt; xx += 7) {
          const x = xx + (crH(xx, zz, 22) - 0.5) * 5, z = zz + (crH(xx, zz, 23) - 0.5) * 5; if (nrDist(x, z) > 60) continue;
          const cl = nrLC(x, z), p = cl === 1 ? 0.7 : cl === 2 ? 0.2 : 0; if (crH(x, z, 24) > p) continue;
          const nn = nrNear(x, z); if (nn.i >= 0 && nn.dd < 2.5) continue; if (excluded(x, z) || nearTree(x, z) || noTree(x, z) || seaD(x, z) > -3) continue;
          const hq = crH(x, z, 25), cv = 0.86 + crH(x, z, 27) * 0.26, sp = crH(x, z, 26) < 0.6 ? 0 : 1, hgt = sp ? 9 + hq * 6 : 13 + hq * 8;
          plant(sp, x, z, hgt, hgt * (sp ? 0.8 : 0.66), [cv, cv, cv * 0.96]);
        }
      }
    }
    for (const t of TK) t.addTo(root, true);

    /* ---- OSM's walls and railings by the road (within 40 m): low stone walls and black railings ---- */
    const railC = new Chunks(256, true);
    for (const [k, fl] of LD.walls) {
      if (k === 4) continue;
      const pts = flat2(fl);
      for (let q = 0; q + 1 < pts.length; q++) {
        const [ax, az] = pts[q], [bx, bz] = pts[q + 1], len = Math.hypot(bx - ax, bz - az); if (len < 0.6) continue;
        const mx = (ax + bx) / 2, mz = (az + bz) / 2, nn = nrNear(mx, mz); if (nn.i >= 0 && nn.dd < 0.8 || nrDist(mx, mz) > 40 || isWater(mx, mz)) continue;
        const y = nrGround(mx, mz), ang = Math.atan2(bz - az, bx - ax), g = scen.get(mx, mz), col = k === 2 ? vary([0.26, 0.36, 0.2], R, 0.08) : null;
        for (const [f0, f1] of offRoad(ax, az, bx, bz, len)) { const u = (f0 + f1) / 2, x = ax + (bx - ax) * u, z = az + (bz - az) * u, l = (f1 - f0) * len, e = l > len - 0.01 ? 1 : 0;   // (not over the course)
          if (k === 2) box(g, x, y - 0.2, z, l + 0.3 * e, 1.4, 1.0, ang, col, [0.3, 0.42, 0.22], true);
          else if (k === 3) {   // (iron railings: both ends on their own ground)
            const c = [0.13, 0.13, 0.14], ex = ax + (bx - ax) * f0, ez = az + (bz - az) * f0, hx = ax + (bx - ax) * f1, hz = az + (bz - az) * f1, ye = nrGround(ex, ez), yh = nrGround(hx, hz), u1 = Math.max(1, Math.round(l)), n = [ex + (hz - ez), y, ez - (hx - ex)];
            railC.get(mx, mz).quadO([ex, ye, ez], [hx, yh, hz], [hx, yh + 1.2, hz], [ex, ye + 1.2, ez], c, n, [[0, 0], [u1, 0], [u1, 1], [0, 1]]); }
          else box(g, x, y - 0.4, z, l + 0.2 * e, 1.4, 0.45, ang, [0.72, 0.7, 0.65], [0.78, 0.76, 0.72], true); }
      }
    }

    for (const side of [-1, 1]) { let pv = null;   // (the lap's own two bridges: a low solid parapet with a railing on it along the outer edge of the pavement, where the river lies beyond)
      for (let i = 0; i < N; i += 2) { const bar = side > 0 ? T.br[i] : T.bl[i], o = side * (bar + 2.8), q = Pt(i, o, -0.1), e = Pt(i, side * (bar + 6), 0), w = isWater(q[0], q[2]) && isWater(e[0], e[2]);
        if (w && pv) { const c = q[2] > 600 ? [0.42, 0.42, 0.41] : [0.27, 0.36, 0.3], g = scen.get(q[0], q[2]), n = Pt(i, 0, 0), f = Pt(i, side * (bar + 60), 0), up = (p, h) => [p[0], p[1] + h, p[2]], oq = Pt(i, o + side * 0.35, -0.1), op = Pt((i + N - 2) % N, side * ((side > 0 ? T.br : T.bl)[(i + N - 2) % N] + 3.15), -0.1);
          g.quadO(pv, q, up(q, 0.65), up(pv, 0.65), c, f); g.quadO(up(op, -1.2), up(oq, -1.2), up(oq, 0.65), up(op, 0.65), c, n); g.quadO(up(pv, 0.65), up(q, 0.65), up(oq, 0.65), up(op, 0.65), c.map(v => v * 1.25), [q[0], q[1] - 9, q[2]]);
          railC.get(q[0], q[2]).quadO(up(pv, 0.6), up(q, 0.6), up(q, 1.25), up(pv, 1.25), c.map(v => v * 0.8), f, [[0, 0], [3, 0], [3, 1], [0, 1]]); }
        pv = w ? q : null; } }
    railC.addTo(root, new THREE.MeshLambertMaterial({ map: ownTex(lnRailTex()), vertexColors: true, alphaTest: 0.35, side: THREE.DoubleSide }), false, true);

    /* ---- the boats moored along the embankment (within ~80 m of the road): long white river boats with a deckhouse ---- */
    let nBoat = 0;
    for (let z = Math.ceil(P.z0 / 14) * 14; z < P.z1; z += 14) for (let x = Math.ceil(P.x0 / 14) * 14; x < P.x1; x += 14) {
      if (crH(x, z, 41) > 0.2) continue; const bx = x + (crH(x, z, 42) - 0.5) * 8, bz = z + (crH(x, z, 43) - 0.5) * 8;
      const rd = nrDist(bx, bz); if (rd < 24 || rd > 80 || !isWater(bx, bz) || inBand(bx, bz, 20) || inBand(bx, bz, 20, moored)) continue; const ed = edgeD(bx, bz); if (ed < 7 || ed > 14) continue;
      let bdx = 0, bdz = 0, bl = 1e9; for (const [ax, az, cx, cz] of ED) { const d = Math.hypot((ax + cx) / 2 - bx, (az + cz) / 2 - bz); if (d < bl) { bl = d; bdx = cx - ax; bdz = cz - az; } }
      const g = scen.get(bx, bz), L0 = 18 + crH(x, z, 44) * 14, rot = Math.atan2(bdz, bdx);
      box(g, bx, RIVER - 0.6, bz, L0, 1.6, 5.2, rot, [0.94, 0.94, 0.92], [0.6, 0.5, 0.4]); box(g, bx, RIVER + 1.0, bz, L0 * 0.7, 2.2, 4.2, rot, [0.9, 0.9, 0.88], [0.8, 0.8, 0.78]);
      box(g, bx, RIVER + 1.6, bz, L0 * 0.68, 0.9, 4.25, rot, [0.2, 0.24, 0.28]);
      nBoat++;
    }

    /* ---- the river to the horizon ---- */
    {
      const WO = { plain: true, len: 1.6, amp: 0.6, refl: 0.4, shal: 0, lap: 0.45, surf: 0.2 }, g = new THREE.PlaneGeometry(40000, 40000, 1, 1).rotateX(-Math.PI / 2);
      const sea = new THREE.Mesh(g, waterMat(tex, Object.assign({ color: 0x57573f }, WO))); sea.material.userData.noCloud = true;   // (as every water: no drifting cloud shadows on its few huge triangles)
      sea.position.set(0, RIVER, 0); sea.receiveShadow = true; sea.matrixAutoUpdate = false; sea.updateMatrix(); root.add(sea);
      out.dyn.water = tex.water; out.sea = sea;
      const WB = Object.assign({}, WO, { surf: 0.12, lap: 0.3 });
      for (let z = G.z0; z < G.z0 + (G.nz - 1) * NRC; z += 512) for (let x = G.x0; x < G.x0 + (G.nx - 1) * NRC; x += 512) {
        let near = false; for (const e of ED) if (e[0] >= x - 40 && e[0] < x + 552 && e[1] >= z - 40 && e[1] < z + 552 && nrDist(e[0], e[1]) < 250) { near = true; break; }
        if (!near) continue;
        const i0 = Math.max(1, Math.floor((x - G.x0) / NRC)), j0 = Math.max(1, Math.floor((z - G.z0) / NRC)), i1 = Math.min(G.nx - 2, i0 + 64), j1 = Math.min(G.nz - 2, j0 + 64);
        const band = shoreBand(G.x0 + i0 * NRC, G.z0 + j0 * NRC, G.x0 + i1 * NRC, G.z0 + j1 * NRC, RIVER + 0.015, waterline(nrGH, G.x0, G.z0, NRC, i0, i1, j0, j1, RIVER), 18, { F: 4 });
        if (band && band.attributes.shore.array.some(v => v <= -1.99)) addShore(root, band, { map: tex.water, color: sea.material.color }, WB).material.userData.noCloud = true;
      }
    }

    /* ---- the town beyond the corridor (400 m cells, ±12 km): the roofs of the surface model, grey and brown ---- */
    {
      const F = LD.far, bin = atob(F.b64), n = F.n, H = (i, j) => F.lo + bin.charCodeAt(clamp(j, 0, n - 1) * n + clamp(i, 0, n - 1)) * F.step, gfs = new Map(), gfAt = (i, j) => { const k = Math.floor(i * 4 / n) + ',' + Math.floor(j * 4 / n); if (!gfs.has(k)) gfs.set(k, new GB()); return gfs.get(k); };   // (4 x 4 pieces: those behind the camera are not drawn)
      const colF = (h, x, z) => { const k = 0.88 + crH(Math.floor(x / 400), Math.floor(z / 400), 3) * 0.16, t = clamp(h / 40, 0, 1); return [lerp(0.5, 0.62, t) * k, lerp(0.5, 0.6, t) * k, lerp(0.46, 0.57, t) * k]; };
      const inner = (x, z) => x > P.x0 + 200 && x < P.x1 - 200 && z > P.z0 + 200 && z < P.z1 - 200 && nrDist(x, z) < 560;
      for (let j = 0; j + 1 < n; j++) for (let i = 0; i + 1 < n; i++) {
        const x = F.x0 + (i + 1) * F.cell, z = F.z0 + (j + 1) * F.cell; if (inner(x, z)) continue;
        const q = (a, b) => { const xx = F.x0 + (a + 0.5) * F.cell, zz = F.z0 + (b + 0.5) * F.cell, hv = H(a, b); return [xx, hv <= F.lo + 1.01 ? RIVER - 3 : hv - (inner(xx, zz) ? 14 : 0.3), zz]; };
        const A = q(i, j), B2 = q(i + 1, j), C = q(i + 1, j + 1), Dd = q(i, j + 1); if (Math.max(A[1], B2[1], C[1], Dd[1]) < RIVER - 0.5) continue;
        gfAt(i, j).quadUp(A, Dd, C, B2, [colF(A[1], A[0], A[2]), colF(Dd[1], Dd[0], Dd[2]), colF(C[1], C[0], C[2]), colF(B2[1], B2[0], B2[2])]);
      }
      for (const gf of gfs.values()) addM(gf, matV);
    }

    /* ---- the terrain tiles and the verges ---- */
    let nTiles = 0;
    {
      const grp = new THREE.Group(); root.add(grp); out.ground = grp;
      for (let k = 0; k < tiles.length; k += 3) { const m = new THREE.Mesh(nrTileGeo(tiles[k], tiles[k + 1], tiles[k + 2] === 1 ? 1 : 4), gMat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m); nTiles++; }
      const vg = [0.75, 0.745, 0.725], kerb = [0.95, 0.94, 0.92];
      for (let c0 = 0; c0 < N; c0 += RC) {
        const gv = new RB(true), pv = [-1, -1];
        for (let ii = c0; ii <= Math.min(c0 + RC, N); ii++) {
          const i = ii % N;
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, vr = vergeRow(i, side), pts = vr.map(([o, h]) => Pt(i, side * o, h)), cols = vr.map(([o], k) => k < 2 ? kerb : vg);   // (the granite kerb, flush: the asphalt's width as it was)
            const ordered = side > 0 ? { p: pts, c: cols } : { p: pts.slice().reverse(), c: cols.slice().reverse() };
            const rv = gv.row(ordered.p, ordered.c, ordered.p.map(p => [p[0] / 14, -p[2] / 14]));
            if (pv[si] >= 0) { if (side > 0) { gv.link(pv[si], rv, 0, 1); gv.link(pv[si], rv, 2, 5); } else { gv.link(pv[si], rv, 0, 3); gv.link(pv[si], rv, 4, 5); } } pv[si] = rv;   // (the kerb's edge: two points in one place, a sharp line)
          }
        }
        addM(gv, gMat);
      }
      const gp = new Chunks(256, true);
      for (const q4 of quayStrips) gp.get(q4[0][0], q4[0][2]).quadUp(q4[0], q4[1], q4[2], q4[3], q4.map(p => API.nrGCol(p[0], p[2]).slice()), q4.map(p => [p[0] / 14, -p[2] / 14]));
      gp.addTo(root, gMat, false, true);
      G.col = G.cov = P.edge = null;   // (build only)
    }

    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    scen.addTo(sceneryGroup, matV, true, true);
    crowdFinish(CR, root, out);
    // the night's street lamps (js/render.js floodlights: a pole every 30 m by the road): none where its foot would stand on the road's other leg
    // (the tight turn's two legs, ~12 m apart); the zones between those places keep theirs
    { const Z = [], L = T.len; let a = -1;
      for (let k = 0, n = Math.floor(L / 30); k < n; k++) { const s = k * 30 + 10, i = T.idx(s), sd = k % 2 ? 1 : -1, d = sd * (Math.max(T.w, Math.min(sd > 0 ? T.br[i] : T.bl[i], T.w + 6)) + 1.2);
        const q = nrNear(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d), di = Math.abs(q.i - i);
        if (q.i >= 0 && q.dd < 0.6 && Math.min(di, T.N - di) > 10) { Z.push([a, s - T.startS - 5]); a = s - T.startS + 5; } }
      Z.push([a, L + 1]); out.lampZones = Z; }
    out.stats = { tiles: nTiles, trees: nTrees, buildings: nBld, landmarks: nMark, bridges: nBridge, quays: nQuay, lamps: nLamp, boats: nBoat, fans: nFans, furniture: nFurn };   // (read by the tests)
    return out;
  }

  World.ext.london = (scene, tex, opts) => buildLondon(scene, tex, opts);
})();
