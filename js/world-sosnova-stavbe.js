/* =====================================================================================================================================
   WORLD — Sosnová, Češka: the buildings of the paddock and by the circuit in their real shape (paket S), on js/world-sosnova.js.
   Two hooks: LK.bld(g, x, z), asked by js/world-sosnova.js for each of its buildings (sk.bld: OSM outlines as boxes), draws the real one
     instead of the box and returns true; LK.extra (wrapped, as in js/world-sosnova-obcestje.js) adds the two halls behind the paddock that
     sk.bld leaves out (64-66 m from the road: their roofs stand above the paddock's).
   Outlines: OpenStreetMap (© OpenStreetMap contributors, ODbL; the main API, 2026-12-21; ways 331334867, 331334942, 331334977, 199956511,
     199956595, 331334800, 331334875, 331334921, 331335004, 684397854, 331334805, 331334985), so the L-shaped, the angled and the three-cornered
     one are no longer boxes. Metres, origin = the junction where the route starts, x east, z south (tools/sosnova/sosnova.json).
   Heights: measured, not guessed: the Czech surface model DMP 1G less the terrain model DMR 5G (© ČÚZK, CC BY 4.0; laser scanning from the air,
     2009-2013; ±0.4 m on buildings). A hall's roof is its median height across the building, every metre, so the ridges, the valley of the
     double-span halls and the low aisle of the hall by the last bends are the measured ones; the rest were level: flat roofs (as OSM has them).
   Colours: the white roofs of the three long halls by the finish straight, the tyre walls' and the coloured fences' places and colours as on the
     state orthophoto (ČÚZK, CC BY 4.0; seen 2026-12-23).
   Close up (second round, 26. 12.): the barriers, the fences and the buildings are drawn from three sheets painted here (soOgrTex, soMrezaTex,
     soStavbeTex), each in a near form (sills, frames in their reveal, gutters, downpipes, flashings, stacks of single tyres) and a far one,
     which is also all the shadow pass sees; the near ones only within 11-38 m by the detail tier.
   Assumed (no open source): the other colours, the fences' heights and mesh, the plaster and the trapezoidal sheet of the walls, the windows (a row
     a storey, ~3.6 m each), the doors and their canopies, the garages' doors, the halls' gates, the parapets of the flat roofs (30 cm high, 25 cm
     wide) and their covering, vents and hatches, gutters, downpipes, plinths, the slabs at the walls' foot, all the wear and dirt.
   Only what is seen: nothing here collides. No lettering, no names. Own textures go into out.ownTex (freed with the world).
   ===================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const A = World.api, LK = A.rbLook && A.rbLook.sosnova;
  if (!LK || typeof LK.extra !== 'function') return;
  const { nrGround, nrNear } = A;

  const GREY = [0.86, 0.83, 0.78], CREAM = [0.98, 0.91, 0.77], RENDER = [0.94, 0.89, 0.81], WHITE = [1.02, 0.98, 0.92], SHEET = [0.72, 0.75, 0.76];
  /* the roofs' colours: Sentinel-2 L2A, the median of 13 clear August days 2023-2025 (Contains modified Copernicus Sentinel data 2023-2025): the three halls and the pit row light, the hall of the west dark brown */
  const DARK = [0.46, 0.38, 0.32], FLAT = [0.42, 0.42, 0.43], ROOF = [1.12, 1.12, 1.1], RUST = [0.5, 0.31, 0.25], GLASS = [0.26, 0.34, 0.42], DOOR = [0.48, 0.5, 0.52], BLUE = [0.2, 0.36, 0.6];
  /* at: the centre in sk.bld (matched to the nearest one, moved along with it); w, r: the walls, the roof; then either
     f: a flat roof's height over the outline p (x, z, ...), st: its storeys, d: garage doors to the circuit; or
     s: halls, each [ax, az, bx, bz, W, side, roof]: from the base edge a-b across W to its right (side 1) or left (-1), roof = [v, height, ...]
     from that edge; o: the ends with a gate (1 at a, 2 at b, 3 both) */
  const B = [
    { at: [-92, 72.2], w: GREY, r: DARK, s: [
      [-103.6, 83.8, -101.5, 67.5, 20.1, 1, [0, 8.8, 3, 9.6, 6.5, 10.3, 8, 10.3, 20.1, 6.4], 1],
      [-101.5, 67.5, -100.3, 57.9, 7.5, 1, [0, 8.9, 3, 9.7, 6.5, 10.4, 7.5, 10.4], 2]] },
    { at: [-41.9, 85.4], w: CREAM, r: ROOF, s: [[-55.6, 92.6, -52.3, 73.9, 24.4, 1, [0, 5.8, 6.5, 6.9, 13.5, 6.2, 20, 7, 24.4, 6.2], 2]] },
    { at: [-43.6, 107.6], own: true, w: CREAM, r: ROOF, s: [[-58.5, 123.7, -54.35, 93.1, 25.1, 1, [0, 5.9, 6.5, 7, 12.5, 6.2, 18.5, 7, 25.1, 5.9], 1]] },
    { at: [-130.6, 101.1], own: true, w: SHEET, r: RUST, s: [[-154.4, 111.5, -105, 106.1, 15.5, -1, [0, 4.9, 7.7, 6.1, 15.5, 4.8], 3]] },
    { at: [157.8, -85.7], w: SHEET, r: ROOF, s: [[134.9, -98.2, 166.2, -61.2, 18.7, -1, [0, 2.8, 4.2, 3.7, 7.6, 5.7, 12.5, 6.4, 18.7, 5.5], 3]] },
    { at: [27.9, 21.1], w: WHITE, r: FLAT, f: 9.3, st: 3, p: [23.9, 19.3, 30.5, 20, 26.6, 25.3] },
    { at: [182.3, -59.3], w: CREAM, r: FLAT, f: 7.1, st: 2, p: [175.4, -58.2, 184.7, -65.9, 189.2, -60.3, 179.9, -52.7] },
    { at: [120.3, 32.1], w: RENDER, r: ROOF, f: 8.1, st: 2, d: true, p: [105.6, 27.4, 135.6, 31.2, 134.9, 36.7, 104.9, 32.9] },
    { at: [89.4, 27.9], w: RENDER, r: ROOF, f: 8.3, st: 2, d: true, p: [74.9, 23.3, 104.7, 27.1, 104, 32.7, 74.1, 28.8] },
    { at: [38.2, 24.9], w: WHITE, r: FLAT, f: 3.3, st: 1, p: [34.4, 18.4, 43.6, 19.6, 42, 31.4, 32.7, 30.1] },
    { at: [147.5, 33.6], w: RENDER, r: ROOF, f: 7.9, st: 2, p: [136.8, 31.4, 147.4, 32.8, 156.9, 27.4, 159, 31, 146.3, 38.3, 136.1, 36.8] },
    { at: [62.8, 31], w: GREY, r: FLAT, f: 3.2, st: 1, p: [53.5, 20.7, 68.4, 22.6, 66.9, 34.6, 72.9, 35.3, 72.1, 41.3, 51.3, 38.8] },
  ];

  const lenOf = (a, b) => Math.hypot(b[0] - a[0], b[1] - a[1]);
  const gy = (P) => { let lo = 1e9, m = 0; for (const q of P) { const h = nrGround(q[0], q[1]); lo = Math.min(lo, h); m += h / P.length; } return { lo: lo - 0.4, m }; };
  // the walls' corners on the ground: an outline, or one a hall
  const tloris = (b, dx, dz) => (b.p ? [Array.from({ length: b.p.length / 2 }, (_, k) => [b.p[2 * k] + dx, b.p[2 * k + 1] + dz])]
    : b.s.map(([ax, az, bx, bz, W, side]) => { const L = Math.hypot(bx - ax, bz - az), vx = -(bz - az) / L * side * W, vz = (bx - ax) / L * side * W; return [[ax + dx, az + dz], [bx + dx, bz + dz], [bx + vx + dx, bz + vz + dz], [ax + vx + dx, az + vz + dz]]; }));
  let SB = [];   // (this world's buildings, [b, dx, dz]: drawn by A.soStavbe below, when the ground is known; the bare soil at their feet already now)
  function draw(b, dx, dz) { SB.push([b, dx, dz]); if (A.soObris) for (const P of tloris(b, dx, dz)) A.soObris(P); }

  LK.bld = function (g, x, z) {
    let best = null, d = 8; for (const b of B) { if (b.own) continue; const e = Math.hypot(b.at[0] - x, b.at[1] - z); if (e < d) { d = e; best = b; } }
    if (best) draw(best, x - best.at[0], z - best.at[1]);
    return !!best;
  };

  LK.tvSkip = (LK.tvSkip || []).concat(13);   // (no TV tower at the last hairpin: its place, 7 m beyond the barrier, is inside the garages)

  // the car parks' camp cells (laid before this scenery) keep off the buildings too, as off the roads: none whose 16 m square (11 m to its corners)
  // would reach a wall
  const segD = (x, z, ax, az, bx, bz) => { const ex = bx - ax, ez = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * ex + (z - az) * ez) / (ex * ex + ez * ez))); return Math.hypot(x - ax - ex * t, z - az - ez * t); };
  const toEdge = (P, x, z) => { let d = 1e9; for (let k = 0, n = P.length; k < n; k += 2) d = Math.min(d, segD(x, z, P[k], P[k + 1], P[(k + 2) % n], P[(k + 3) % n])); return d; };
  const PLANS = []; for (const b of B) { if (b.p) PLANS.push(b.p); else for (const [ax, az, bx, bz, W, side] of b.s) { const L = Math.hypot(bx - ax, bz - az), vx = -(bz - az) / L * side * W, vz = (bx - ax) / L * side * W; PLANS.push([ax, az, bx, bz, bx + vx, bz + vz, ax + vx, az + vz]); } }
  const toWall = (P, x, z) => { let d = 1e9, inside = false; for (let k = 0, n = P.length; k < n; k += 2) { const ax = P[k], az = P[k + 1], bx = P[(k + 2) % n], bz = P[(k + 3) % n]; d = Math.min(d, segD(x, z, ax, az, bx, bz)); if ((az > z) !== (bz > z) && x < ax + (z - az) / (bz - az) * (bx - ax)) inside = !inside; } return inside ? 0 : d; };
  const lotOk = LK.lotOk;
  LK.lotOk = (x, z) => (!lotOk || lotOk(x, z)) && PLANS.every(P => toWall(P, x, z) >= 11.5);

  // the barriers' looks, m after the start line (their places are Core's: OGRAJA in js/tracks/sosnova.js): the tyre walls (the circuit's own list for the shared
  // builder: the outsides of the slow corners as before; whole at 1,060-1,210 and 1,500-1,600 m and behind the yellow blocks, as on the orthophoto)
  LK.tyres = [[496, 596, -1], [94, 178, -1], [612, 757, -1, 0.62], [1060, 1210, -1], [1236, 1274, -1], [1500, 1600, -1],
    [60, 84, 1], [98, 124, 1], [182, 186, 1], [200, 212, 1], [278, 438, 1], [1052, 1108, 1], [1252, 1374, 1]];
  // the steel rails, by the centre line's samples (of 846), as before the barriers' course was straightened (28 Dec, OGRAJA in js/tracks/sosnova.js): the shared
  // builder puts a wall wherever the line is near the road, which the new line is more often; what stands where, and so what a car hits, stays (js/data/ograje.js)
  const RAIL = [[167, 247, -1], [379, 527, -1], [606, 617, -1], [220, 525, 1], [574, 625, 1]];
  LK.barKind = (f, side) => { const i = Math.round(f * 846); return RAIL.some(([a, b, sd]) => sd === side && i >= a && i <= b) ? 0 : undefined; };
  LK.fence = { sides: [], col: [1, 1, 1], top: 4.2 };   // (the debris fence is this track's own, soOgraje below: a fine mesh)
  const YEL = [1.0, 0.8, 0.12], PALE = [0.98, 0.9, 0.42], CYAN = [0.2, 0.55, 0.78];
  // on the left: a row of yellow blocks before the tyres (612-757 m), then plastic barriers, pale yellow and blue in turn (762-812 m)
  const VRSTE = [{ a: 612, b: 757, len: 1.3, cols: [YEL], blok: true }, { a: 762, b: 812, len: 2, cols: [PALE, CYAN] }];
  const fences = () => VRSTE.reduce((n, R) => n + Math.round((R.b - R.a) / R.len), 0);

  const base = LK.extra;
  LK.extra = function (o) {
    SB = []; const st = base(o) || {}; st.halls = 0; st.blocks = fences();
    for (const b of B) if (b.own) {
      draw(b, 0, 0); st.halls++;
      for (const [ax, az, bx, bz, W, side] of b.s) { const L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;   // (circles along the hall: the trees and the crowds keep clear)
        for (let u = W / 2; u < L; u += W / 2) { const px = ax + ux * u - uz * side * W / 2, pz = az + uz * u + ux * side * W / 2; o.exclPush(px, pz, W * 0.72 + 1); o.CR.avoid(px, pz, W * 0.72 + 3); } }
    }
    return st;
  };

  /* ---- the barriers from near by (second round, look only: the crash lines are Core's, nothing stands nearer to the road than before): the
     shared builder's plain strips are taken out and drawn again on the same lines and of the same kinds: two W-beams on posts with bolted joints
     every 4 m, precast concrete elements with joints and streaks, tyres in stacks, the rows of blocks moulded, a fine chain-link mesh on tubes.
     One picture sheet (soOgrTex: 8 m along), one mesh a 48 m stretch: [near | both | far] in its index, the range picked by the camera's
     distance. Kinds of mesh, heights and paint are an assumption (docs/proge/sosnova.md). ---- */
  const THREE = window.THREE, { clamp, lerp, rng } = A, AH = 1024, SKL = 0.63;   // (SKL: a tyre stack's step)
  const PAS = { kup: [6, 96], kupv: [110, 80], guma: [198, 56], krog: [262, 112], kov: [382, 24], jek: [414, 64], bet: [486, 128], vrh: [622, 36], blok: [666, 88], pla: [762, 100], pas: [870, 56], bela: [934, 40] };
  const vP = (b, t) => 1 - (PAS[b][0] + 1 + (PAS[b][1] - 2) * (1 - t)) / AH;
  const VZ = [0, 0, 1, 1, 2, 0, 0, 0, 0, 0, 2, 1, 0];   // (13 stacks along the sheet: 0 bare rubber, 1 painted white, 2 red)
  const hs = (i, k) => { const v = Math.sin(i * 127.1 + k * 311.7) * 43758.5453; return v - Math.floor(v); };

  // the brushes for a picture sheet 1024 px wide that repeats along (table: its bands, [y, height]; k: 1, or 0.5 for the low detail)
  function slikar(table, H, seed, k) {
    const cv = document.createElement('canvas'); cv.width = 1024 * k; cv.height = H * k; const c = cv.getContext('2d'), r = rng(seed); if (k !== 1) c.scale(k, k);
    const F = (col, x, y, w, h) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
    const band = (b, col, fn) => { const [y, h] = table[b]; F(col, 0, y - 4, 1024, h + 8); c.save(); c.beginPath(); c.rect(0, y - 4, 1024, h + 8); c.clip(); c.translate(0, y); fn(h); c.restore(); };
    const pege = (n, h, R, cols, al, y0, y1) => { for (let k = 0; k < n; k++) { const x = r() * 1024, y = lerp(y0 || 0, y1 == null ? h : y1, r()), q = R * (0.3 + r()); c.globalAlpha = al * (0.4 + r()); c.fillStyle = cols[k % cols.length]; for (const e of [-1024, 0, 1024]) { c.beginPath(); c.ellipse(x + e, y, q * (1 + r()), q, 0, 0, 7); c.fill(); } } c.globalAlpha = 1; };
    const zrno = (n, h, d) => { for (let k = 0; k < n; k++) { const v = r() < 0.5 ? 0 : 255; c.fillStyle = `rgba(${v},${v},${v},${d * r()})`; c.fillRect(r() * 1024 | 0, r() * h | 0, 1 + r() * 2, 1 + r() * 1.4); } };
    const curek = (x, y, w, l, col, al) => { const g = c.createLinearGradient(0, y, 0, y + l); g.addColorStop(0, `rgba(${col},${al})`); g.addColorStop(1, `rgba(${col},0)`); c.fillStyle = g; c.fillRect(x, y, w, l); };
    const sled = (n, y0, y1, l0, l1, al) => { for (let k = 0; k < n; k++) { const x = r() * 1024, y = lerp(y0, y1, r()), l = lerp(l0, l1, r()); c.strokeStyle = `rgba(28,26,25,${al * (0.4 + r() * 0.8)})`; c.lineWidth = 1 + r() * 3.5; for (const e of [-1024, 0]) { c.beginPath(); c.moveTo(x + e, y); c.quadraticCurveTo(x + e + l / 2, y + (r() - 0.5) * 6, x + e + l, y + (r() - 0.5) * 9); c.stroke(); } } };
    const dno = (h, q, al, col) => { const g = c.createLinearGradient(0, h - q, 0, h); g.addColorStop(0, `rgba(${col},0)`); g.addColorStop(1, `rgba(${col},${al})`); c.fillStyle = g; c.fillRect(0, h - q, 1024, q + 6); };
    const razpoka = (n, h, korak, al) => { for (let k = 0; k < n; k++) { let x = r() * 1024, y = r() * h, a = r() * 6.3; c.strokeStyle = `rgba(48,44,40,${al * (0.5 + r() * 0.5)})`; c.lineWidth = 0.8 + r() * 0.8; c.beginPath(); c.moveTo(x, y); for (let q = 0; q < 9; q++) { a += (r() - 0.5) * 1.5; x += Math.cos(a) * korak; y += Math.sin(a) * korak; c.lineTo(x, y); } c.stroke(); } };
    return { cv, c, r, F, band, pege, zrno, curek, sled, dno, razpoka };
  }
  function soOgrTex() {
    const { cv, c, r, F, band, pege, zrno, curek, sled, dno } = slikar(PAS, AH, 4711, 1);
    // the tyre stacks from afar: their front (kup) and their tops (kupv)
    const W = 1024 / 13, BA = ['#3b3a39', '#d9d4ca', '#a5281f'];
    band('kup', '#171615', (h) => { for (let k = 0; k < 13; k++) for (let q = 0; q < 5; q++) { const y = h - (q + 1) * h / 5, b = VZ[k], g = c.createLinearGradient(k * W, 0, (k + 1) * W, 0), col = b && (q > 1 || k % 2) ? BA[b] : BA[0]; g.addColorStop(0, '#121110'); g.addColorStop(0.28, col); g.addColorStop(0.62, col); g.addColorStop(1, '#121110'); c.fillStyle = g; c.fillRect(k * W + 1, y + 3, W - 2, h / 5 - 5); } pege(90, h, 9, ['#8d7f68', '#5d5549'], 0.16); dno(h, 30, 0.5, '106,92,70'); });
    band('kupv', '#1b1a19', (h) => { for (let q = 0; q < 2; q++) for (let k = 0; k < 14; k++) { const x = (k + (q ? 0 : 0.5)) * W, y = q ? h * 0.24 : h * 0.72, b = q ? 0 : VZ[k % 13]; c.fillStyle = b ? BA[b] : r() < 0.5 ? '#4a4845' : '#403f3d'; c.beginPath(); c.ellipse(x, y, W * 0.49, h * 0.27, 0, 0, 7); c.fill(); c.fillStyle = r() < 0.4 ? '#4b4032' : '#0f0e0d'; c.beginPath(); c.ellipse(x, y, W * 0.26, h * 0.14, 0, 0, 7); c.fill(); } pege(60, h, 8, ['#8d7f68'], 0.14); });
    // a tyre's tread (guma: rubber; pas: painted), its groove's shadow above and below
    const profil = (h, al) => { for (let x = 0; x < 1024; x += 5) { const o = (x / 5 % 2) * 3; c.fillStyle = `rgba(10,10,10,${al})`; c.fillRect(x, h * 0.16 + o, 2, h * 0.3); c.fillRect(x + 2, h * 0.54 - o, 2, h * 0.3); } c.fillStyle = `rgba(10,10,10,${al})`; c.fillRect(0, h * 0.48, 1024, 2); };
    const senca = (h, al) => { for (const [y0, y1] of [[-4, h * 0.2], [h + 4, h * 0.82]]) { const g = c.createLinearGradient(0, y0, 0, y1); g.addColorStop(0, `rgba(6,6,6,${al})`); g.addColorStop(1, 'rgba(6,6,6,0)'); c.fillStyle = g; c.fillRect(0, Math.min(y0, y1), 1024, Math.abs(y1 - y0)); } };
    band('guma', '#4a4846', (h) => { profil(h, 0.55); pege(160, h, 9, ['#9a8b72', '#7c705d', '#2b2a29'], 0.2); zrno(1400, h, 0.16); senca(h, 0.85); });
    band('pas', '#e4dfd5', (h) => { profil(h, 0.2); pege(120, h, 7, ['#3a3836', '#a79d8a'], 0.3); for (let k = 0; k < 46; k++) { c.fillStyle = `rgba(48,46,44,${0.35 + r() * 0.5})`; c.fillRect(r() * 1024, r() * h, 3 + r() * 16, 2 + r() * 6); } senca(h, 0.8); });
    // a stack's top tyre from above: 8 of them, the last two painted
    band('krog', '#2c2b2a', (h) => { for (let k = 0; k < 9; k++) { const x = k * h + h / 2, y = h / 2, R = h / 2, b = k >= 6, ring = (q, col) => { c.fillStyle = col; c.beginPath(); c.arc(x, y, q * R, 0, 7); c.fill(); };
        ring(1, b ? '#c9c4ba' : '#383735'); ring(0.9, b ? '#dedace' : ['#55524e', '#4c4a47', '#5e584f'][k % 3]); ring(0.74, b ? '#c4beb1' : '#474542'); ring(0.62, b ? '#a8a196' : '#5a5650'); ring(0.55, '#121110');
        if (k % 3 === 0) { ring(0.52, '#4e4231'); for (let q = 0; q < 26; q++) { const a = r() * 7, d = r() * 0.46 * R; c.fillStyle = ['#7a6a44', '#5c6b34', '#8a7a55'][q % 3]; c.fillRect(x + Math.cos(a) * d, y + Math.sin(a) * d, 2 + r() * 4, 1.5); } }
        c.strokeStyle = 'rgba(0,0,0,0.35)'; c.lineWidth = 1; for (const q of [0.83, 0.68]) { c.beginPath(); c.arc(x, y, q * R, 0, 7); c.stroke(); } } pege(70, h, 8, ['#9a8b72'], 0.22); zrno(1500, h, 0.14); });
    band('kov', '#9da1a3', (h) => { zrno(900, h, 0.2); pege(24, h, 6, ['#8a6b4a', '#6d7072'], 0.25); });
    // a W-beam sheet: 4 m long, overlapped and bolted, a post's bolt in the middle
    band('jek', '#b9bdbf', (h) => { zrno(5200, h, 0.13); for (let k = 0; k < 60; k++) { const v = r() < 0.6 ? 255 : 60; c.fillStyle = `rgba(${v},${v},${v},${0.05 + r() * 0.09})`; c.fillRect(r() * 1024 - 100, r() * h, 120 + r() * 500, 1 + r() * 2); } pege(46, h, 9, ['#7d7a72', '#8d8f8f'], 0.2); sled(20, 6, h - 6, 20, 190, 0.32);
      const vijak = (x, y, q) => { curek(x - 2, y, 4, 22, '128,74,34', 0.55); c.fillStyle = '#5c5a57'; c.beginPath(); c.arc(x, y, q + 1.2, 0, 7); c.fill(); c.fillStyle = '#d3d5d6'; c.beginPath(); c.arc(x - 0.5, y - 0.6, q * 0.62, 0, 7); c.fill(); };
      for (const x0 of [40, 552]) { F('rgba(35,35,36,0.75)', x0 - 20, 0, 2, h); F('rgba(255,255,255,0.3)', x0 - 18, 0, 1.5, h); F('rgba(60,60,60,0.12)', x0 - 60, 0, 40, h); for (const x of [-34, -8]) for (const y of [0.16, 0.3, 0.7, 0.84]) vijak(x0 + x, y * h, 2.1); vijak(x0 + 256, h / 2, 2.8); vijak(x0 + 128, h / 2, 2.6); vijak(x0 + 384, h / 2, 2.6); }
      F('rgba(74,70,64,0.2)', 532, 0, 512, h); F('rgba(74,70,64,0.2)', 0, 0, 20, h);   // (every other sheet older: duller zinc, rust from its edges and dents)
      for (let k = 0; k < 9; k++) { const x = 540 + (k * 0.61803 % 1) * 470, y = (k % 3) * h * 0.4; for (let q = 0; q < 7; q++) { const e = q * 2.4; c.fillStyle = 'rgba(134,78,38,0.13)'; c.beginPath(); c.ellipse(x + Math.cos(e) * q, y + Math.sin(e) * q * 0.4, 13 - q, 5 - q * 0.5, 0, 0, 7); c.fill(); } curek(x - 5, y, 9, 20, '128,74,34', 0.34); }
      dno(h, 22, 0.42, '104,88,66'); });
    // a precast concrete element, 4 m long: form marks, streaks from the top, tyre marks, soil and algae at the foot, two lifting eyes
    band('bet', '#aeaba3', (h) => { pege(360, h, 16, ['#8f8c84', '#c9c6bd', '#9c9a92'], 0.1); zrno(6000, h, 0.12); for (let y = 24; y < h; y += 26) F('rgba(60,58,54,0.09)', 0, y, 1024, 1); for (let k = 0; k < 150; k++) curek(r() * 1024, 0, 1 + r() * 6, h * (0.2 + r() * 0.75), r() < 0.7 ? '58,54,48' : '224,222,214', 0.08 + r() * 0.24); sled(16, h * 0.4, h * 0.74, 40, 330, 0.34);
      for (const x0 of [0, 512]) { for (const x of [110, 402]) { curek(x0 + x - 3, h * 0.27, 7, 46, '120,72,38', 0.36); c.fillStyle = '#3d3a37'; c.beginPath(); c.arc(x0 + x, h * 0.26, 4, 0, 7); c.fill(); } for (const e of [0, 1024]) { F('rgba(206,203,194,0.55)', x0 + e - 7, 0, 14, h); F('#262422', x0 + e - 2.5, 0, 5, h); curek(x0 + e - 9, 0, 18, h * 0.7, '44,40,36', 0.28); } }
      for (let k = 0; k < 9; k++) { let x = r() * 1024, y = 0; c.strokeStyle = 'rgba(48,44,40,0.5)'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y); for (let q = 0; q < 7; q++) { x += (r() - 0.5) * 16; y += h * 0.13; c.lineTo(x, y); } c.stroke(); }
      for (let k = 0; k < 26; k++) { c.fillStyle = 'rgba(88,84,77,0.6)'; c.beginPath(); c.ellipse(r() * 1024, r() * 3, 3 + r() * 9, 2 + r() * 4, 0, 0, 7); c.fill(); }
      pege(80, h, 9, ['#66704a', '#76693f'], 0.3, h * 0.78, h); dno(h, 40, 0.72, '98,84,62'); });
    band('vrh', '#bdbab0', (h) => { pege(200, h, 8, ['#97948a', '#d2cfc4', '#7f7d6c'], 0.2); pege(120, h, 3, ['#c2b36a', '#5f6150', '#6b6a62'], 0.45); zrno(2400, h, 0.16); for (const x of [0, 512, 1024]) F('#2b2926', x - 2.5, -4, 5, h + 8); });
    // the yellow blocks (6 of them, 1.24 m) and the plastic barriers (4, 1.94 m): light, their colour comes from the vertices
    const obrus = (h, al) => { pege(110, h, 8, ['#a89c86', '#ffffff', '#8b8272'], al); zrno(2600, h, 0.1); sled(26, h * 0.2, h * 0.8, 16, 120, 0.5); dno(h, h * 0.34, 0.62, '104,86,58'); };
    band('blok', '#e9e7e2', (h) => { obrus(h, 0.17); for (let k = 0; k < 7; k++) { const x = k * 166; F('rgba(30,26,20,0.5)', x - 2, -4, 5, h + 8); F('rgba(255,255,255,0.35)', x + 4, 0, 3, h); F('rgba(25,20,12,0.42)', x + 5, h * 0.47, 154, 3); F('rgba(255,255,255,0.4)', x + 5, h * 0.47 + 3, 154, 2); for (const q of [34, 104]) { F('rgba(20,16,10,0.75)', x + q, h * 0.8, 26, 11); F('rgba(20,16,10,0.3)', x + q - 1, h * 0.12, 28, 12); F('rgba(255,255,255,0.35)', x + q - 1, h * 0.12 + 12, 28, 2); } for (let q = 0; q < 9; q++) { c.fillStyle = `rgba(92,88,80,${0.4 + r() * 0.4})`; c.beginPath(); c.ellipse(x + 6 + r() * 150, r() < 0.6 ? r() * 5 : r() * h, 2 + r() * 6, 1 + r() * 3, r() * 3, 0, 7); c.fill(); } } });
    band('pla', '#eeedea', (h) => { obrus(h, 0.13); for (let k = 0; k < 5; k++) { const x = k * 256; F('rgba(24,22,18,0.6)', x - 3, -4, 6, h + 8); F('rgba(255,255,255,0.4)', x + 4, 0, 3, h); for (let q = 0; q < 4; q++) { const a = x + 20 + q * 58; F('rgba(20,20,20,0.16)', a, h * 0.16, 42, h * 0.44); F('rgba(0,0,0,0.3)', a, h * 0.16, 42, 3); F('rgba(0,0,0,0.22)', a, h * 0.16, 3, h * 0.44); F('rgba(255,255,255,0.5)', a, h * 0.6 - 2, 42, 2); } for (const q of [56, 160]) F('rgba(16,14,10,0.78)', x + q, h * 0.84, 36, 13); } });
    band('bela', '#e6e4df', (h) => { zrno(1200, h, 0.12); pege(60, h, 6, ['#a89c86', '#c7c1b4'], 0.3); });
    const t = new THREE.CanvasTexture(cv); t.wrapS = THREE.RepeatWrapping; A.soLah(t); return t;
  }
  // chain link, 5 cm diamonds of 3 mm wire: a 10 cm tile with an even colour, so that its mipmaps fade into a thin veil (blended, not cut)
  function soMrezaTex() {
    const n = 128, D = new Uint8Array(n * n * 4);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const u = x / 64, v = y / 64, a = Math.abs(((u + v) % 1) - 0.5), b = Math.abs(((u - v + 4) % 1) - 0.5), up = a > b, d = Math.min(0.5 - a, 0.5 - b) * 64 * 0.707, k = (y * n + x) * 4, L = up ? 190 : 150; D[k] = L; D[k + 1] = L + 3; D[k + 2] = L + 5; D[k + 3] = clamp(1.9 - d, 0, 1) * 255; }
    const t = new THREE.DataTexture(D, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.magFilter = THREE.LinearFilter; A.soLah(t); t.needsUpdate = true; return t;
  }

  // three.js names its objects with Math.random: what is added here beside the fence's pieces draws from a generator of its own, so that all built later stays as it was
  const svojUu = { s: 40961 }, svojRnd = (fn) => { const r = Math.random; Math.random = () => (svojUu.s = (svojUu.s * 48271) % 2147483647) / 2147483647; try { return fn(); } finally { Math.random = r; } };
  class Og {   // (indexed, small attributes; q: a quad turned to its first corner's normal)
    constructor() { this.P = []; this.N = []; this.C = []; this.U = []; this.L = [[], [], [], []]; }   // (0 the near form alone, 1 both, 2 the far one alone, 3 the shadow's)
    v(p, n, c, u, v) { this.P.push(p[0], p[1], p[2]); this.N.push(n[0] * 127, n[1] * 127, n[2] * 127); this.C.push(c[0] * 180, c[1] * 180, c[2] * 180); this.U.push(u, v); return this.P.length / 3 - 1; }
    t(l, a, b, c) { const P = this.P, N = this.N, x = (i, k) => P[i * 3 + k], ux = x(b, 0) - x(a, 0), uy = x(b, 1) - x(a, 1), uz = x(b, 2) - x(a, 2), vx = x(c, 0) - x(a, 0), vy = x(c, 1) - x(a, 1), vz = x(c, 2) - x(a, 2);
      const s = (uy * vz - uz * vy) * N[a * 3] + (uz * vx - ux * vz) * N[a * 3 + 1] + (ux * vy - uy * vx) * N[a * 3 + 2]; if (s < 0) this.L[l].push(a, c, b); else this.L[l].push(a, b, c); }
    q(l, a, b, c, d) { this.t(l, a, b, c); this.t(l, a, c, d); }
    mesh(mat, R) {
      if (!this.P.length) return null;
      const g = new THREE.BufferGeometry(), [J, B, F] = this.L, n = this.P.length / 3, I = J.concat(B, F), sen = () => set(false);
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(new Int8Array(this.N), 3, true));
      g.setAttribute('color', new THREE.BufferAttribute(Uint8Array.from(this.C, (v) => clamp(v, 0, 255)), 3, true)); g.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(this.U), 2));
      g.setIndex(new THREE.BufferAttribute(n > 65535 ? new Uint32Array(I) : new Uint16Array(I), 1)); g.computeBoundingSphere();
      g.computeBoundingBox(); const m = new THREE.Mesh(g, mat), X = g.boundingBox, set = (near) => g.setDrawRange(near ? 0 : J.length, near ? J.length + B.length : B.length + F.length);
      sen(); m.onBeforeRender = (_r, _s, cam) => { const e = cam.matrixWorld.elements; set(Math.hypot(Math.max(X.min.x - e[12], e[12] - X.max.x, 0), Math.max(X.min.z - e[14], e[14] - X.max.z, 0)) < R); };
      m.onAfterRender = sen;   // (the shadow pass before the next frame: the buildings' simple shapes; the fence's outlines are a mesh of their own, senca)
      m.name = 'so-ograja'; m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; return m;
    }
    senca(mat) {   // the shadow's outlines of several pieces in one mesh: one draw call into the shadow map instead of one per piece, nothing in the picture itself
      const I = this.L[3], n = this.P.length / 3; if (!I.length) return null;
      const g = new THREE.BufferGeometry(), m = new THREE.Mesh(g, mat);
      g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(this.P), 3)); g.setIndex(new THREE.BufferAttribute(n > 65535 ? new Uint32Array(I) : new Uint16Array(I), 1)); g.computeBoundingSphere();
      m.onBeforeRender = () => g.setDrawRange(0, 0); m.onAfterRender = () => g.setDrawRange(0, Infinity);
      m.name = 'so-ograja-senca'; m.castShadow = true; m.receiveShadow = true; m.matrixAutoUpdate = false; return m;
    }
  }

  // the buildings' picture sheet, 16 m along (64 px a metre), light: the colour comes from the vertices (windows: their own). Plaster in four
  // fields of a bay by a storey (0, 1 upstairs, 2 the ground floor, streaks under the sill's ends; 3 without a window), trapezoidal sheet with
  // a rib every 25 cm, roofing felt and the white roofs in metre strips (4 m a band), plinth, metal cappings, windows (8), doors (4)
  const PST = { omet: [4, 160], ploc: [172, 92], lep: [272, 188], bela: [468, 188], podz: [664, 32], kapa: [704, 32], okna: [744, 128], vrata: [880, 140] };
  const vS = (b, t) => 1 - (PST[b][0] + 1 + (PST[b][1] - 2) * (1 - t)) / 1024;
  function soStavbeTex(k) {
    const { cv, c, r, F, band, pege, zrno, curek, sled, dno, razpoka } = slikar(PST, 1024, 2611, k);
    const krpa = (x, y, w, h, col) => { c.fillStyle = col; c.beginPath(); for (let q = 0; q < 14; q++) { const a = q / 14 * 6.2832, e = 0.84 + r() * 0.26, C = Math.cos(a), Z = Math.sin(a); c.lineTo(x + Math.sign(C) * Math.sqrt(Math.abs(C)) * w / 2 * e, y + Math.sign(Z) * Math.sqrt(Math.abs(Z)) * h / 2 * e); } c.closePath(); c.fill(); };
    band('omet', '#e8e5de', (h) => {
      pege(64, h, 46, ['#cfcabf', '#f6f4ef', '#d9d5cb'], 0.17); pege(190, h, 12, ['#c4bfb3', '#f8f6f1'], 0.11); zrno(5600, h, 0.11);
      for (let f = 0; f < 4; f++) { const x0 = f * 256, sy = h * 0.642;
        for (let q = 0; q < 20; q++) curek(x0 + r() * 250, 0, 1.5 + r() * 8, h * (0.1 + r() * (f < 2 ? 0.55 : 0.34)), r() < 0.8 ? '84,78,68' : '252,250,245', 0.1 + r() * 0.24);
        if (f < 3) { for (const x of [68, 188]) { curek(x0 + x - 6, sy, 12, h * (0.2 + r() * 0.14), '92,84,72', 0.4); curek(x0 + x - 2, sy, 4, h * 0.35, '58,53,46', 0.5); } for (let q = 0; q < 7; q++) curek(x0 + 74 + r() * 104, sy, 2 + r() * 6, h * (0.06 + r() * 0.16), '96,88,76', 0.26); }
        for (let q = 0; q < 2; q++) krpa(x0 + 20 + r() * 214, h * (0.1 + r() * 0.8), 16 + r() * 34, 12 + r() * 22, r() < 0.5 ? 'rgba(196,190,178,0.55)' : 'rgba(252,250,246,0.5)');
      }
      razpoka(15, h, 9, 0.42);
      for (let q = 0; q < 22; q++) { const x = 516 + r() * 500, y = h - r() * r() * 40, w = 5 + r() * 24, e = 3 + r() * 9; krpa(x, y + 1.5, w + 3, e + 3, 'rgba(104,94,80,0.55)'); krpa(x, y, w, e, r() < 0.45 ? '#c1a28a' : '#c3bcae'); }   // (plaster fallen off by the foot)
      const g = c.createLinearGradient(0, h - 56, 0, h); g.addColorStop(0, 'rgba(112,98,74,0)'); g.addColorStop(0.6, 'rgba(112,98,74,0.2)'); g.addColorStop(1, 'rgba(96,84,62,0.62)'); c.fillStyle = g; c.fillRect(512, h - 56, 512, 62);
      for (let q = 0; q < 90; q++) { c.fillStyle = `rgba(${r() < 0.6 ? '88,86,56' : '104,90,66'},${0.12 + r() * 0.3})`; c.beginPath(); c.ellipse(516 + r() * 504, h - r() * r() * 34, 3 + r() * 12, 2 + r() * 6, 0, 0, 7); c.fill(); }
    });
    band('ploc', '#eceded', (h) => {
      for (let x = 0; x < 1024; x += 64) { const v = r() < 0.5 ? 0 : 255; F(`rgba(${v},${v},${v},${0.02 + r() * 0.08})`, x, -4, 64, h + 8); }
      for (let x = 0; x < 1024; x += 16) { F('rgba(34,36,38,0.46)', x, -4, 2, h + 8); F('rgba(34,36,38,0.22)', x + 2, -4, 5, h + 8); F('rgba(34,36,38,0.34)', x + 7, -4, 1.5, h + 8); F('rgba(255,255,255,0.75)', x + 9, -4, 1.5, h + 8); }
      for (let x = 12; x < 1024; x += 64) F('rgba(20,20,20,0.5)', x, -4, 1.5, h + 8);
      pege(70, h, 15, ['#8c8a80', '#a07a5c', '#c8c6bd'], 0.16); zrno(3000, h, 0.12);
      for (let q = 0; q < 90; q++) curek((r() * 64 | 0) * 16 + 2, r() * h * 0.6, 3 + r() * 2, h * (0.15 + r() * 0.42), r() < 0.45 ? '122,70,36' : '64,60,54', 0.25 + r() * 0.35);
      F('rgba(20,20,20,0.5)', 0, h - 3, 1024, 2); F('rgba(255,255,255,0.35)', 0, h - 6, 1024, 2); dno(h, 18, 0.28, '80,74,62');
    });
    // a flat roof's covering in metre strips: q how strong the dirt is
    const streha = (h, q, mah) => {
      const s = h / 4, luza = (x, y, a, e) => { for (const o of [-1024, 0, 1024]) { c.fillStyle = `rgba(82,74,58,${0.12 * q})`; c.beginPath(); c.ellipse(x + o, y, a, e, 0, 0, 7); c.fill(); c.fillStyle = `rgba(64,57,44,${0.13 * q})`; c.beginPath(); c.ellipse(x + o + a * 0.1, y, a * 0.68, e * 0.62, 0, 0, 7); c.fill(); c.strokeStyle = `rgba(96,86,66,${0.2 * q})`; c.lineWidth = 2.2; c.beginPath(); c.ellipse(x + o, y, a, e, 0, 0, 7); c.stroke(); } };
      for (let k = 0; k < 4; k++) { const v = r() < 0.6 ? 0 : 255; F(`rgba(${v},${v},${v},${(0.02 + r() * 0.05) * q})`, 0, k * s, 1024, s); }
      pege(54, h, 40, ['#a39d8e', '#ffffff', '#b8b2a4'], 0.17 * q); pege(200, h, 10, ['#8f897a', '#ffffff'], 0.13 * q); zrno(9000, h, 0.15 * q);
      for (let k = 0; k < 6; k++) luza(r() * 1024, h * (0.08 + r() * 0.84), 22 + r() * 66, 10 + r() * 24);
      for (let k = 0; k < 60; k++) { const x = r() * 1024, l = 20 + r() * 120; F(`rgba(70,64,52,${(0.05 + r() * 0.12) * q})`, x, r() * h, l, 1.5 + r() * 3); }
      for (let k = 0; k < 4; k++) { const y = k * s; F(`rgba(30,28,26,${0.3 * q})`, 0, y - 1, 1024, 2); F('rgba(255,255,255,0.22)', 0, y + 2, 1024, 2);
        for (let e = 0; e < 40; e++) { c.fillStyle = `rgba(26,24,22,${(0.06 + r() * 0.2) * q})`; c.beginPath(); c.ellipse(r() * 1024, y + r() * 4, 4 + r() * 20, 1.5 + r() * 3.4, 0, 0, 7); c.fill(); }
        for (const o of [0, 512]) F(`rgba(30,28,26,${0.24 * q})`, (90 + k * 197 + o + r() * 60) % 1020, y, 3, s); }
      for (let k = 0; k < 4; k++) { const x = r() * 930, y = (k % 4) * s + 5 + r() * 8, w = 24 + r() * 62, e = 18 + r() * 14; F(`rgba(28,26,24,${0.36 * q})`, x - 2, y - 2, w + 4, e + 4); F(k % 2 ? 'rgba(210,207,200,0.9)' : 'rgba(236,234,228,0.9)', x, y, w, e); zrno(60, h, 0.1); }
      for (let k = 0; k < mah; k++) { const y = Math.floor(r() * 4) * s + (r() - 0.3) * 9; c.fillStyle = `rgba(${['98,104,58', '124,116,70', '74,80,46'][k % 3]},${0.25 + r() * 0.4})`; c.beginPath(); c.ellipse(r() * 1024, y, 2 + r() * 8, 1.5 + r() * 4, 0, 0, 7); c.fill(); }
    };
    band('lep', '#e2e0da', (h) => streha(h, 1, 260)); band('bela', '#f4f3ef', (h) => streha(h, 0.62, 90));
    band('podz', '#d6d2c8', (h) => { pege(120, h, 10, ['#a8a294', '#eceae4', '#8f8b74'], 0.26); zrno(1600, h, 0.18); for (let q = 0; q < 60; q++) curek(r() * 1024, 0, 2 + r() * 6, h * (0.3 + r() * 0.6), '70,64,52', 0.14 + r() * 0.2); razpoka(10, h, 5, 0.5); dno(h, 18, 0.6, '84,74,54'); });
    band('kapa', '#e2e4e5', (h) => { zrno(1500, h, 0.12); pege(70, h, 8, ['#8d8a80', '#ffffff', '#a59f8f'], 0.24); for (let q = 0; q < 40; q++) F(`rgba(66,62,54,${0.08 + r() * 0.16})`, r() * 1024, r() * h, 14 + r() * 90, 1.5 + r() * 2.5); for (let x = 0; x <= 1024; x += 128) { F('rgba(24,24,24,0.7)', x - 1.5, -4, 3, h + 8); F('rgba(255,255,255,0.5)', x + 2, -4, 2, h + 8); F('rgba(40,38,34,0.24)', x - 9, -4, 8, h + 8); } });
    // windows: glass with the sky and the dark room in it, frames, blinds, curtains; 4, 5 a hall's strip of panes; 6 a door; 7 a louvre
    const steklo = (x, y, w, h, t) => { const g = c.createLinearGradient(0, y, 0, y + h); g.addColorStop(0, t || '#8d9ca5'); g.addColorStop(0.45, '#56656f'); g.addColorStop(1, '#2b343a'); c.fillStyle = g; c.fillRect(x, y, w, h); c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip(); c.fillStyle = 'rgba(20,26,30,0.4)'; c.beginPath(); c.moveTo(x, y + h); for (let q = 0; q <= 8; q++) c.lineTo(x + w * q / 8, y + h * (0.52 + r() * 0.2)); c.lineTo(x + w, y + h); c.fill(); c.fillStyle = 'rgba(226,236,240,0.17)'; const o = r() * w * 0.5; c.beginPath(); c.moveTo(x + o + w * 0.3, y); c.lineTo(x + o + w * 0.62, y); c.lineTo(x + o + w * 0.2, y + h); c.lineTo(x + o - w * 0.12, y + h); c.fill(); c.restore(); };
    const okvir = (x, y, w, h, d, col) => { c.strokeStyle = 'rgba(20,20,20,0.5)'; c.lineWidth = d + 3; c.strokeRect(x + d / 2, y + d / 2, w - d, h - d); c.strokeStyle = col; c.lineWidth = d; c.strokeRect(x + d / 2, y + d / 2, w - d, h - d); };
    band('okna', '#e9e8e3', (h) => { for (let q = 0; q < 8; q++) { c.save(); c.beginPath(); c.rect(q * 128, 0, 128, h); c.clip(); c.translate(q * 128, 0);
      if (q < 4) { const x1 = q === 3 ? 84 : 64, kr = [[5, x1 - 5], [x1 + 3, 123 - x1 - 3]];
        for (const [x, w] of kr) { steklo(x, 6, w, h - 12); if (q === 1) for (let y = 8; y < h * 0.62; y += 5) { F('rgba(232,230,222,0.92)', x, y, w, 3); F('rgba(40,40,40,0.35)', x, y + 3, w, 1.4); }
          if (q === 2) { for (const s of [0, 1]) for (let e = 0; e < 7; e++) F(e % 2 ? 'rgba(236,232,220,0.85)' : 'rgba(196,190,176,0.85)', s ? x + w - 3 - e * 3 : x + e * 3, 6, 3, h - 12); }
          if (q === 3 && x < 20) F('rgba(238,236,230,0.8)', x, 6, w, h * 0.3); okvir(x - 4, 2, w + 8, h - 4, 7, '#eceae4'); F('rgba(120,116,106,0.5)', x - 4, h - 6, w + 8, 4); }
        F('rgba(40,40,40,0.55)', x1 - 0.5, 2, 1.6, h - 4); F('#8d8d8b', x1 + 4, h * 0.5, 2, 11);
      } else if (q < 6) { F('#7d817f', 0, 0, 128, h); for (let a = 0; a < 4; a++) for (let b = 0; b < 2; b++) { const m = r(); steklo(a * 32 + 2, b * h / 2 + 3, 28, h / 2 - 6, m < 0.2 ? '#c9cfd0' : m < 0.4 ? '#7b8a8c' : undefined); if (m > 0.86) F('rgba(206,203,192,0.9)', a * 32 + 2, b * h / 2 + 3, 28, h / 2 - 6); if (m < 0.5) F('rgba(120,112,92,0.3)', a * 32 + 2, b * h / 2 + 3 + (h / 2 - 6) * 0.6, 28, (h / 2 - 6) * 0.4); } F('rgba(255,255,255,0.22)', 0, 0, 128, 2); for (let a = 0; a < 5; a++) curek(a * 32 - 1, 0, 3, h, '104,64,38', 0.35);
      } else if (q === 6) { F('#dcdad3', 0, 0, 128, h); okvir(0, 0, 128, h + 6, 9, '#b9b6ad'); steklo(26, 12, 76, h * 0.38); F('rgba(40,40,40,0.4)', 24, 10 + h * 0.4, 80, 1.5); F('rgba(60,56,48,0.2)', 20, h * 0.56, 88, h * 0.34); F('rgba(255,255,255,0.4)', 20, h * 0.56 + h * 0.34, 88, 2); F('#4c4c4b', 104, h * 0.5, 9, 4); F('rgba(90,78,58,0.4)', 0, h - 12, 128, 12);
      } else { F('#b9bab7', 0, 0, 128, h); for (let y = 6; y < h - 6; y += 9) { F('#3b3d3d', 6, y, 116, 4); F('#e2e3e0', 6, y + 4, 116, 2); } okvir(0, 0, 128, h, 6, '#cfd0cc'); }
      c.restore(); } });
    // doors: 0 sectional, 1 roller shutter, 2 two wings of sheet, 3 sectional with a row of panes
    band('vrata', '#e9eaea', (h) => { pege(60, h, 22, ['#c3c1b9', '#ffffff'], 0.14); zrno(2600, h, 0.1);
      for (let q = 0; q < 4; q++) { const x = q * 256;
        if (q === 0 || q === 3) for (let k = 0; k < 5; k++) { const y = k * h / 5; F('rgba(28,28,28,0.62)', x, y - 1, 256, 2.4); F('rgba(255,255,255,0.7)', x, y + 1.6, 256, 2); for (const e of [0.36, 0.68]) { F('rgba(40,40,40,0.22)', x, y + h / 5 * e, 256, 1.6); F('rgba(255,255,255,0.45)', x, y + h / 5 * e + 1.6, 256, 1.4); } if (q === 3 && k === 1) for (let e = 0; e < 4; e++) { F('#d9d9d5', x + 17 + e * 58, y + 3, 48, h / 5 - 6); steklo(x + 20 + e * 58, y + 6, 42, h / 5 - 12); } }
        if (q === 1) for (let y = 0; y < h; y += 6) { F('rgba(30,30,30,0.4)', x, y, 256, 1.6); F('rgba(255,255,255,0.45)', x, y + 2, 256, 1.6); }
        if (q === 2) { for (let e = 0; e < 256; e += 9) { F('rgba(30,30,30,0.3)', x + e, 0, 2, h); F('rgba(255,255,255,0.4)', x + e + 3, 0, 2, h); } for (const e of [0, 128]) { c.strokeStyle = 'rgba(40,42,44,0.55)'; c.lineWidth = 7; c.strokeRect(x + e + 5, 5, 118, h - 10); c.lineWidth = 5; c.beginPath(); c.moveTo(x + e + 8, h / 2); c.lineTo(x + e + 122, h / 2); c.stroke(); for (const y of [0.16, 0.8]) curek(x + e + (e ? 112 : 6), h * y, 9, 26, '118,66,34', 0.6); } F('rgba(12,12,12,0.85)', x + 126, 0, 4, h); F('#3c3c3a', x + 134, h * 0.52, 12, 5); }
        F('rgba(20,20,20,0.7)', x - 1.5, -4, 3, h + 8); if (q < 2 || q === 3) F('#4a4a48', x + 120, h * 0.7, 16, 4);
        for (let k = 0; k < 9; k++) curek(x + r() * 250, h * r() * 0.6, 2 + r() * 6, h * (0.12 + r() * 0.3), r() < 0.35 ? '122,72,40' : '74,68,58', 0.16 + r() * 0.24);
      } sled(16, h * 0.55, h * 0.95, 14, 70, 0.4); F('rgba(24,22,20,0.75)', 0, h - 3, 1024, 7); dno(h, 40, 0.5, '94,80,58'); });
    const t = new THREE.CanvasTexture(cv); t.wrapS = THREE.RepeatWrapping; A.soLah(t); return t;
  }

  // a roof's worn surface: lighter and darker by patches, dirt by its edge `e` m away (assumed; its colour itself as in the list above)
  const worn = (c, x, z, e) => { const n = A.NR.n3, f = (0.86 + 0.22 * n(x * 0.28 + 15, z * 0.28) + 0.12 * n(x * 1.2, z * 1.2 + 90)) * (0.86 + 0.14 * Math.min(1, e / 1.3)); return [c[0] * f, c[1] * f, c[2] * f * 0.985]; };
  // the buildings themselves: near (list 0) recessed windows and doors with sills, a plinth, cappings, gutters, downpipes, slabs at the foot; from
  // afar and in the shadow pass (2) plain walls with the windows before them; roofs (1) in both. Assumed: all of it but outlines, heights, white roofs
  function stavbe(root, out, tier) {
    if (!SB.length) return;
    const T = A.T, tex = soStavbeTex(tier ? 1 : 0.5), mat = new THREE.MeshLambertMaterial({ map: tex, vertexColors: true }), G = [new Og(), new Og(), new Og()]; let g = G[0];
    out.ownTex.push(tex); mat.color.setScalar(255 / 180); mat.shadowSide = THREE.DoubleSide;
    const X = (c, f) => [c[0] * f, c[1] * f, c[2] * f], ZINK = [0.6, 0.62, 0.64], BET = [0.7, 0.68, 0.63], STEKLO = [0.97, 0.98, 0.98], UP = [0, 1, 0], DOL = [0, -1, 0];
    const Q = (l, p, n, uv, c) => { const i = p.map((e, k) => g.v(e, n, c.length === 4 ? c[k] : c, uv[k][0], uv[k][1])); g.q(l, i[0], i[1], i[2], i[3]); };
    const zid = (a, c, n) => { const L = lenOf(a, c), ux = (c[0] - a[0]) / L, uz = (c[1] - a[1]) / L; return { L, t: [ux, 0, uz], n: [n[0], 0, n[1]], p: (u, y, o) => [a[0] + ux * u + n[0] * o, y, a[1] + uz * u + n[1] * o] }; };
    // a piece of the wall W, u0-u1 along, y0 to y1 ([left, right]) high, o before it, with the band b's picture s0-s1, t0-t1
    const pl = (l, W, u0, u1, y0, y1, o, b, s0, s1, t0, t1, c0, c1) => { const h = Array.isArray(y1) ? y1 : [y1, y1], a = vS(b, t0), e = vS(b, t1); Q(l, [W.p(u0, y0, o), W.p(u1, y0, o), W.p(u1, h[1], o), W.p(u0, h[0], o)], W.n, [[s0, a], [s1, a], [s1, e], [s0, e]], [c0, c0, c1 || c0, c1 || c0]); };
    // a box on it, from o0 to o1 before it (f: front, top, down, sides)
    const kv = (l, W, u0, u1, y0, y1, o0, o1, b, c, f) => {
      const s0 = u0 / 16, s1 = u1 / 16, a = vS(b, 0), e = vS(b, 1), m = vS(b, 0.4), w = (o1 - o0) / 16;
      for (const k of f) if (k === 'f') pl(l, W, u0, u1, y0, y1, o1, b, s0, s1, 0, 1, c);
        else if (k === 's') { for (const [u, q] of [[u0, -1], [u1, 1]]) Q(l, [W.p(u, y0, o0), W.p(u, y0, o1), W.p(u, y1, o1), W.p(u, y1, o0)], X(W.t, q), [[s0, a], [s0 + w, a], [s0 + w, e], [s0, e]], X(c, 0.86)); }
        else { const y = k === 't' ? y1 : y0; Q(l, [W.p(u0, y, o0), W.p(u1, y, o0), W.p(u1, y, o1), W.p(u0, y, o1)], k === 't' ? UP : DOL, [[s0, e], [s1, e], [s1, m], [s0, m]], X(c, k === 't' ? 1.05 : 0.5)); }
    };
    const cev = (W, u, y0, y1) => { const s0 = u / 7, s1 = s0 + (y1 - y0) / 16, a = vS('kapa', 0.1), e = vS('kapa', 0.9), r = 0.055; for (const [p, q, n, f] of [[[u - r, 0.17], [u + r, 0.17], W.n, 1.05], [[u - r, 0.04], [u - r, 0.17], X(W.t, -1), 0.72], [[u + r, 0.17], [u + r, 0.04], W.t, 0.86]]) Q(0, [W.p(p[0], y0, p[1]), W.p(q[0], y0, q[1]), W.p(q[0], y1, q[1]), W.p(p[0], y1, p[1])], n, [[s0, a], [s0, e], [s1, e], [s1, a]], X(ZINK, f)); kv(0, W, u - 0.09, u + 0.09, y0 + 0.9, y0 + 0.95, 0.03, 0.19, 'kapa', X(ZINK, 0.7), 'f'); };
    // concrete slabs along the wall's foot, half a metre wide, on the ground
    const tlak = (W, u0, u1) => { const m = Math.max(1, Math.round((u1 - u0) / 2)); if (u1 - u0 < 0.4) return; for (let k = 0; k < m; k++) { const a = lerp(u0, u1, k / m), b = lerp(u0, u1, (k + 1) / m), c = X(BET, 0.8 + 0.3 * hs(k + (W.p(0, 0, 0)[0] | 0), 61)), h = (u, o) => { const p = W.p(u, 0, o); p[1] = nrGround(p[0], p[2]) + 0.075; return p; }, P = [h(a, 0), h(b, 0), h(b, 0.5), h(a, 0.5)], d = (p) => [p[0], p[1] - 0.16, p[2]], s = k * 0.125 + 0.004, e = s + 0.117;
      Q(0, P, UP, [[s, vS('podz', 1)], [e, vS('podz', 1)], [e, vS('podz', 0.1)], [s, vS('podz', 0.1)]], c); Q(0, [d(P[3]), d(P[2]), P[2], P[3]], W.n, [[s, vS('podz', 0)], [e, vS('podz', 0)], [e, vS('podz', 0.3)], [s, vS('podz', 0.3)]], X(c, 0.7)); } };
    const brez = (L, V, fn) => { let a = 0; for (const [b, c] of V.sort((p, q) => p[0] - q[0])) { if (b - a > 0.02) fn(a, b); a = c; } if (L - a > 0.02) fn(a, L); };   // (along the wall but its doors)
    // a box on a roof
    const zaboj = (x, z, ux, uz, a, b, y0, y1, d, c) => { const K = [[-a, -b], [a, -b], [a, b], [-a, b]].map(([p, q]) => [x + ux * p - uz * q, z + uz * p + ux * q]); for (let k = 0; k < 4; k++) { const e = K[k], f = K[(k + 1) % 4], mx = (e[0] + f[0]) / 2 - x, mz = (e[1] + f[1]) / 2 - z, l = Math.hypot(mx, mz); pl(0, zid(e, f, [mx / l, mz / l]), 0, lenOf(e, f), y0, y1, 0, d, 0.01, 0.01 + lenOf(e, f) / 16, 0, 1, X(c, 0.72), c); } Q(0, K.map((p) => [p[0], y1, p[1]]), UP, [[0.01, vS(d, 0.05)], [0.01 + a / 8, vS(d, 0.05)], [0.01 + a / 8, vS(d, 0.95)], [0.01, vS(d, 0.95)]], X(c, 1.06)); };
    const oddusnik = (x, z, y, r, h) => { const I = [], c = X(ZINK, 1.1), m = g.v([x, y + h + 0.05, z], UP, X(c, 1.1), 0.03, vS('kapa', 0.5)); for (let k = 0; k <= 7; k++) { const a = k / 7 * 6.2832, n = [Math.cos(a), 0, Math.sin(a)]; I.push([g.v([x + n[0] * r, y, z + n[2] * r], n, X(c, 0.6), k / 40, vS('kapa', 0)), g.v([x + n[0] * r, y + h, z + n[2] * r], n, c, k / 40, vS('kapa', 1)), g.v([x + n[0] * r * 1.5, y + h, z + n[2] * r * 1.5], UP, c, k / 40, vS('kapa', 0.8))]); } for (let k = 0; k < 7; k++) { g.q(0, I[k][0], I[k + 1][0], I[k + 1][1], I[k][1]); g.t(0, m, I[k][2], I[k + 1][2]); } };

    // a field of a plastered wall, a bay by a storey; H: its opening [u0, u1, y0, y1, depth]
    const polje = (W, u0, u1, y0, y1, f, H, c0, c1) => {
      const s = (u) => (f + clamp((u - u0) / (u1 - u0), 0.004, 0.996)) / 4, t = (y) => (y - y0) / (y1 - y0), c = (y) => [0, 1, 2].map((k) => lerp(c0[k], c1[k], t(y)));
      const S = (l, a, b, d, e) => { if (b - a > 0.01 && e - d > 0.01) pl(l, W, a, b, d, e, 0, 'omet', s(a), s(b), t(d), t(e), c(d), c(e)); };
      S(H ? 2 : 1, u0, u1, y0, y1); if (!H) return;
      const [a, b, d, e, r] = H, q = s(a), R = (p, n, k) => Q(0, p, n, [[q, vS('omet', 0.6)], [q + 0.01, vS('omet', 0.6)], [q + 0.01, vS('omet', 0.95)], [q, vS('omet', 0.95)]], X(c1, k));
      S(0, u0, a, y0, y1); S(0, b, u1, y0, y1); S(0, a, b, y0, d); S(0, a, b, e, y1);
      R([W.p(a, d, -r), W.p(a, d, 0), W.p(a, e, 0), W.p(a, e, -r)], W.t, 0.8); R([W.p(b, d, -r), W.p(b, d, 0), W.p(b, e, 0), W.p(b, e, -r)], X(W.t, -1), 0.8); R([W.p(a, e, -r), W.p(b, e, -r), W.p(b, e, 0), W.p(a, e, 0)], DOL, 0.55);
    };
    const v_ = (W, H, b, s0, s1, c) => { const [a, d, e, f, r] = H; pl(0, W, a, d, e, f, -r, b, s0, s1, 0, 1, c, X(c, 0.82)); pl(2, W, a, d, e, f, 0.05, b, s0, s1, 0, 1, c); };

    const ravna = (b, P) => {
      const n = P.length, y = gy(P), y1 = y.m + b.f, yt = y1 + 0.3, H = b.f / b.st, yp = y.m + 0.32; let sg = 0;
      for (let k = 0; k < n; k++) { const a = P[k], c = P[(k + 1) % n]; sg += a[0] * c[1] - c[0] * a[1]; } sg = Math.sign(sg);
      const nor = P.map((a, k) => { const c = P[(k + 1) % n], L = lenOf(a, c); return [(c[1] - a[1]) / L * sg, -(c[0] - a[0]) / L * sg]; });
      const rob = (e) => P.map((p, k) => { const u = nor[(k + n - 1) % n], v = nor[k], f = e / Math.max(0.3, 1 + u[0] * v[0] + u[1] * v[1]); return [p[0] - (u[0] + v[0]) * f, p[1] - (u[1] + v[1]) * f]; });
      let door = -1; if (b.d) { let cx = 0, cz = 0, d = 1e9; for (const p of P) { cx += p[0] / n; cz += p[1] / n; } const q = nrNear(cx, cz); for (let k = 0; k < n; k++) { const a = P[k], c = P[(k + 1) % n], e = Math.hypot((a[0] + c[0]) / 2 - T.px[q.i], (a[1] + c[1]) / 2 - T.pz[q.i]); if (lenOf(a, c) > 15 && e < d) { d = e; door = k; } } }
      const beton = b.w === GREY ? 0.97 : 1;
      for (let k = 0; k < n; k++) { const W = zid(P[k], P[(k + 1) % n], nor[k]), L = W.L, m = Math.max(1, Math.round(L / 3.6)), w = L / m, V = [], id = (P[k][0] * 3 | 0) + k * 17;
        for (let j = 0; j < m; j++) for (let s = 0; s < b.st; s++) { const u0 = j * w, u1 = u0 + w, ya = s ? y.m + s * H : yp - 0.02, yb = s === b.st - 1 ? yt : y.m + (s + 1) * H, h = hs(id + j * 5 + s * 31, 71), c1 = X(b.w, beton * (0.95 + 0.06 * h)), c0 = X(c1, s ? 0.97 : 0.84);
          if (k === door && !s) { const O = [u0 + 0.4, u1 - 0.4, y.m + 0.02, y.m + 2.7, 0.22], q = [0, 3, 1, 0, 3][(id + j) % 5]; polje(W, u0, u1, y.m - 0.02, yb, 3, O, c0, c1); v_(W, O, 'vrata', q / 4 + 0.002, q / 4 + 0.248, X(j % 4 === 1 ? BLUE : DOOR, 1.12)); V.push([O[0], O[1]]); kv(0, W, O[0], O[1], y.m - 0.2, y.m + 0.025, -0.22, 0.18, 'podz', X(BET, 0.8), 'tf'); kv(0, W, O[0] - 0.09, O[1] + 0.09, O[3], O[3] + 0.09, 0, 0.03, 'kapa', X(ZINK, 0.8), 'ft'); continue; }
          if (w > 1.8 && !s && k !== door && h > 0.8 && m > 2) { const x = u0 + w * 0.5, O = [x - 0.52, x + 0.52, y.m + 0.05, y.m + 2.15, 0.16]; polje(W, u0, u1, ya, yb, 3, [O[0], O[1], ya, O[3], O[4]], c0, c1); v_(W, O, 'okna', 6 / 8 + 0.002, 7 / 8 - 0.002, h > 0.9 ? [0.74, 0.76, 0.78] : [0.5, 0.42, 0.34]); V.push([O[0], O[1]]); kv(0, W, O[0] - 0.2, O[1] + 0.2, y.m - 0.2, y.m + 0.06, -0.16, 0.55, 'podz', BET, 'fts'); kv(0, W, O[0] - 0.25, O[1] + 0.25, O[3] + 0.16, O[3] + 0.22, 0, 0.7, 'kapa', X(ZINK, 0.9), 'ftsd'); continue; }
          if (w <= 1.8) { polje(W, u0, u1, ya, yb, 3, null, c0, c1); continue; }
          const z = y.m + s * H + 0.36 * H, O = [u0 + 0.27 * w, u0 + 0.73 * w, z, z + 1.15, 0.15], q = h < 0.34 ? 0 : h < 0.56 ? 1 : h < 0.8 ? 2 : h < 0.95 || s ? 3 : 7; polje(W, u0, u1, ya, yb, s ? (j + k + s) % 2 : 2, O, c0, c1); v_(W, O, 'okna', q / 8 + 0.001, (q + 1) / 8 - 0.001, STEKLO); kv(0, W, O[0] - 0.05, O[1] + 0.05, z - 0.045, z, -0.15, 0.07, 'kapa', X(ZINK, 1.05), 'fts');
        }
        brez(L, V.slice(), (a, c) => { kv(1, W, a, c, y.lo, yp, 0, 0.035, 'podz', X(BET, 0.88), 'f'); kv(0, W, a, c, y.lo, yp, 0, 0.035, 'podz', BET, k === door ? 'ts' : 't'); if (k !== door) tlak(W, a, c); });
        if (L > 5) for (let q = 0, e = Math.max(1, Math.round(L / 11)); q <= e; q++) { const u = clamp(Math.round(q / e * m) * w, 0.22, L - 0.22); cev(W, u, y.m - 0.2, y1 - 0.12); kv(0, W, u - 0.14, u + 0.14, y1 - 0.2, y1 + 0.05, 0, 0.24, 'kapa', X(ZINK, 0.95), 'fsd'); }
      }
      const O1 = rob(-0.06), I1 = rob(0.27), I0 = rob(0.25), I2 = rob(0.75), pas = (l, A1, B1, ya, yb, d, c, nn, t0, t1) => { let s = 0; for (let k = 0; k < n; k++) { const q = (k + 1) % n, L = lenOf(P[k], P[q]) / 16; Q(l, [[A1[k][0], ya, A1[k][1]], [A1[q][0], ya, A1[q][1]], [B1[q][0], yb, B1[q][1]], [B1[k][0], yb, B1[k][1]]], nn ? [nor[k][0] * nn, 0, nor[k][1] * nn] : UP, [[s, vS(d, t0)], [s + L, vS(d, t0)], [s + L, vS(d, t1)], [s, vS(d, t1)]], c); s += L; } };
      const pokr = X(ZINK, b.r === ROOF ? 1.32 : 1.12);
      pas(1, O1, I1, yt + 0.03, yt + 0.02, 'kapa', pokr, 0, 0, 1); pas(0, O1, O1, yt - 0.09, yt + 0.03, 'kapa', X(pokr, 0.86), 1, 0, 0.7); pas(1, I0, I0, y1, yt + 0.02, 'podz', X(b.r, 0.8), -1, 0, 1); pas(0, I2, I0, y1 + 0.03, y1 + 0.1, 'podz', X(b.r, 0.66), 0, 0, 1);
      streha(I0, y1, b.r, b.r === ROOF ? 'bela' : 'lep');
    };
    // a flat roof over the outline PL in 4 m strips along its longest side, each with its own piece of the picture; vents and a hatch on it
    const streha = (PL, y, col, band) => {
      const n = PL.length, F0 = PL.flat(); let d = 0, L = 0; for (let k = 0; k < n; k++) { const l = lenOf(PL[k], PL[(k + 1) % n]); if (l > L) { L = l; d = k; } }
      const a = PL[d], e = PL[(d + 1) % n], ux = (e[0] - a[0]) / L, uz = (e[1] - a[1]) / L, pq = PL.map(([x, z]) => [(x - a[0]) * ux + (z - a[1]) * uz, -(x - a[0]) * uz + (z - a[1]) * ux]), W = (p, q) => [a[0] + ux * p - uz * q, a[1] + uz * p + ux * q];
      const rez = (F, k, m, s) => { const R = []; for (let i = 0; i < F.length; i++) { const p = F[i], q = F[(i + 1) % F.length], a0 = (p[k] - m) * s, b0 = (q[k] - m) * s; if (a0 >= 0) R.push(p); if ((a0 >= 0) !== (b0 >= 0)) { const f = a0 / (a0 - b0); R.push([p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f]); } } return R; }, id = a[0] * 5 | 0;
      const lo = (F, k) => Math.floor(Math.min(...F.map((p) => p[k])) / 4), hi = (F, k) => Math.ceil(Math.max(...F.map((p) => p[k])) / 4);
      for (const t of THREE.ShapeUtils.triangulateShape(pq.map((p) => new THREE.Vector2(p[0], p[1])), [])) { const F = t.map((k) => pq[k]);
        for (let j = lo(F, 1); j < hi(F, 1); j++) { const R = rez(rez(F, 1, j * 4, 1), 1, j * 4 + 4, -1); if (R.length < 3) continue; for (let i = lo(R, 0); i < hi(R, 0); i++) { const S = rez(rez(R, 0, i * 4, 1), 0, i * 4 + 4, -1); if (S.length < 3) continue;
          const I = S.map(([p, q]) => { const [x, z] = W(p, q); return g.v([x, y, z], UP, worn(col, x, z, toEdge(F0, x, z)), p / 16 + hs(j + id, 41), vS(band, clamp(q / 4 - j, 0, 1))); }); for (let k = 2; k < I.length; k++) g.t(1, I[0], I[k - 1], I[k]); } } }
      const noter = (p, q) => { let c = false; for (let i = 0, j = n - 1; i < n; j = i++) { const A1 = pq[i], B1 = pq[j]; if ((A1[1] > q) !== (B1[1] > q) && p < (B1[0] - A1[0]) * (q - A1[1]) / (B1[1] - A1[1]) + A1[0]) c = !c; } return c; };
      const qm = pq.reduce((s, p) => s + p[1], 0) / n, prost = (p, q, r) => { const [x, z] = W(p, q); return noter(p, q) && toEdge(F0, x, z) > r && [x, z]; };
      for (let k = 0; k * 5.2 < L; k++) { const p = 2 + k * 5.2 + hs(k + id, 43) * 2, q = qm * (0.55 + 0.9 * hs(k + id, 47)), X1 = prost(p, q, 0.95); if (!X1) continue; if (k % 4 === 1) { zaboj(X1[0], X1[1], ux, uz, 0.5, 0.42, y - 0.02, y + 0.34, 'kapa', X(ZINK, 1.15)); } else oddusnik(X1[0], X1[1], y, 0.07 + 0.05 * hs(k + id, 53), 0.3 + 0.35 * hs(k + id, 59)); }
    };

    // a hall of trapezoidal sheet: walls in lengths of 3.2 m, ribs down the roof, gutters, flashings, strips of small panes under the eaves
    const dvorana = (b, dx, dz) => { for (const [ax, az, bx, bz, B1, side, R, gate = 0] of b.s) {
      const a = [ax + dx, az + dz], L = lenOf([ax, az], [bx, bz]), ux = (bx - ax) / L, uz = (bz - az) / L, vx = -uz * side, vz = ux * side, at = (u, v) => [a[0] + ux * u + vx * v, a[1] + uz * u + vz * v], y = gy([at(0, 0), at(L, 0), at(L, B1), at(0, B1)]), n = R.length / 2, yp = y.m + 0.42, dno = X(b.w, 0.82), OB = X(b.w, 0.86);
      const stena = (W, u0, u1, ya, yb) => { let q = yp - 0.02, m = Math.min(ya, yb); for (; m - q > 4.4; q += 3.2) pl(1, W, u0, u1, q, q + 3.2, 0, 'ploc', u0 / 16, u1 / 16, 0, 1, q < yp ? dno : b.w, b.w); pl(1, W, u0, u1, q, [ya, yb], 0, 'ploc', u0 / 16, u1 / 16, 0, 1, q < yp ? dno : b.w, X(b.w, 0.94)); };
      const okvir = (W, u0, u1, y0, y1, w, o, c) => { pl(0, W, u0 - w, u1 + w, y1, y1 + w, o, 'kapa', 0, (u1 - u0) / 16, 0, 1, c); pl(0, W, u0 - w, u1 + w, y0 - w, y0, o, 'kapa', 0, (u1 - u0) / 16, 0, 1, X(c, 0.9)); for (const u of [u0 - w, u1]) pl(0, W, u, u + w, y0, y1, o, 'kapa', 0.01, 0.018, 0, 1, X(c, 0.95)); kv(0, W, u0 - w, u1 + w, y1, y1 + w, 0, o, 'kapa', c, 't'); kv(0, W, u0 - w, u1 + w, y0 - w, y0, 0, o, 'kapa', c, 't'); };
      const noga = (W, V) => { brez(W.L, V, (p, q) => { kv(1, W, p, q, y.lo, yp, 0, 0.04, 'podz', X(BET, 0.88), 'f'); kv(0, W, p, q, y.lo, yp, 0, 0.04, 'podz', BET, 't'); tlak(W, p, q); }); for (const u of [0, W.L - 0.16]) pl(0, W, u, u + 0.16, yp, u ? W.h1 - 0.05 : W.h0 - 0.05, 0.03, 'kapa', 0.01, 0.018, 0, 1, OB); };
      for (const [v, s, h] of [[0, -1, R[1]], [B1, 1, R[2 * n - 1]]]) { const W = zid(at(0, v), at(L, v), [vx * s, vz * s]), m = Math.max(1, Math.round(L / 6)), w = L / m, k = s < 0 ? 0 : n - 2, sl = (R[2 * k + 3] - R[2 * k + 1]) / (R[2 * k + 2] - R[2 * k]) * (s < 0 ? 1 : -1), ye = y.m + h - 0.3 * sl; W.h0 = W.h1 = y.m + h; stena(W, 0, L, y.m + h, y.m + h); noga(W, []);
        if (h > 4) for (let j = 0; j < m; j++) { const u0 = j * w + 0.8, u1 = u0 + w - 1.6, y0 = y.m + h - 1.7, y1 = y0 + 0.9; pl(1, W, u0, u1, y0, y1, 0.03, 'okna', 4 / 8 + (j % 2) / 32 + 0.001, 6 / 8 - (1 - j % 2) / 32 - 0.001, 0, 1, STEKLO, X(STEKLO, 0.85)); okvir(W, u0, u1, y0, y1, 0.08, 0.07, X(ZINK, 1.05)); }
        kv(0, W, -0.3, L + 0.3, ye - 0.1, ye + 0.02, 0.3, 0.43, 'kapa', X(ZINK, 1.1), 'fsd'); kv(0, W, -0.3, L + 0.3, ye - 0.1, ye - 0.03, 0.28, 0.42, 'kapa', [0.24, 0.23, 0.2], 't');
        for (let q = 0, e = Math.max(1, Math.round(L / 9)); q <= e; q++) { const u = clamp(Math.round(q / e * m) * w, 0.35, L - 0.35); cev(W, u, y.m - 0.2, ye - 0.3); kv(0, W, u - 0.055, u + 0.055, ye - 0.36, ye - 0.08, 0.04, 0.42, 'kapa', X(ZINK, 0.9), 'fsd'); } }
      for (const [u, s, bit] of [[0, -1, 1], [L, 1, 2]]) { const W = zid(at(u, 0), at(u, B1), [ux * s, uz * s]), V = []; W.h0 = y.m + R[1]; W.h1 = y.m + R[2 * n - 1]; for (let k = 0; k < n - 1; k++) stena(W, R[2 * k], R[2 * k + 2], y.m + R[2 * k + 1], y.m + R[2 * k + 3]);
        if (gate & bit) { const u0 = B1 / 2 - 2, u1 = B1 / 2 + 2; V.push([u0, u1]); pl(1, W, u0, u1, y.m - 0.1, y.m + 3.2, 0.05, 'vrata', 0.502, 0.748, 0, 1, X(DOOR, 1.25)); okvir(W, u0, u1, y.m - 0.1, y.m + 3.2, 0.14, 0.09, X(ZINK, 0.9)); kv(0, W, u0 - 0.6, u1 + 0.6, y.m + 3.34, y.m + 3.5, 0, 0.18, 'kapa', X(ZINK, 0.7), 'ftsd'); }
        noga(W, V); }
      const col = b.r, L0 = -0.3, L1 = L + 0.3, m = Math.round((L1 - L0) / 5);
      for (let k = 0; k < n - 1; k++) { let v0 = R[2 * k], h0 = R[2 * k + 1], v1 = R[2 * k + 2], h1 = R[2 * k + 3]; const sl = (h1 - h0) / (v1 - v0), q = Math.hypot(1, sl), N = [-vx * sl / q, 1 / q, -vz * sl / q]; if (!k) { v0 -= 0.3; h0 -= 0.3 * sl; } if (k === n - 2) { v1 += 0.3; h1 += 0.3 * sl; }
        const r = Math.max(1, Math.ceil((v1 - v0) * q / 3.6)), up = sl >= 0 ? 1 : 0, P3 = (u, v, e) => { const p = at(u, v); return [p[0], y.m + h0 + (v - v0) * sl + e, p[1]]; };
        for (let i = 0; i < r; i++) for (let j = 0; j < m; j++) { const a0 = lerp(L0, L1, j / m), a1 = lerp(L0, L1, (j + 1) / m), b0 = lerp(v0, v1, i / r), b1 = lerp(v0, v1, (i + 1) / r), P = [P3(a0, b0, 0.05), P3(a1, b0, 0.05), P3(a1, b1, 0.05), P3(a0, b1, 0.05)], t0 = vS('ploc', 1 - up), t1 = vS('ploc', up), o = hs(i + k * 7, 67); Q(1, P, N, [[a0 / 16 + o, t0], [a1 / 16 + o, t0], [a1 / 16 + o, t1], [a0 / 16 + o, t1]], P.map((p) => worn(col, p[0], p[2], 2))); }
        const trak = (u0, u1, a0, a1, e, c) => { const P = [P3(u0, a0, e), P3(u1, a0, e), P3(u1, a1, e), P3(u0, a1, e)], dolg = u1 - u0 > Math.abs(a1 - a0), l = Math.max(u1 - u0, Math.abs(a1 - a0)) / 16, A0 = vS('kapa', 0), E0 = vS('kapa', 1); Q(0, P, N, dolg ? [[0, A0], [l, A0], [l, E0], [0, E0]] : [[0, A0], [0, E0], [l, E0], [l, A0]], c); }, zc = X(ZINK, 0.95);
        for (const [u, s] of [[L0, -1], [L1, 1]]) { trak(Math.min(u, u - s * 0.18), Math.max(u, u - s * 0.18), v0, v1, 0.09, zc); const p = P3(u + s * 0.01, v0, 0.09), e = P3(u + s * 0.01, v1, 0.09); Q(0, [[p[0], p[1] - 0.17, p[2]], [e[0], e[1] - 0.17, e[2]], e, p], [ux * s, 0, uz * s], [[0, vS('kapa', 0)], [(v1 - v0) / 16, vS('kapa', 0)], [(v1 - v0) / 16, vS('kapa', 1)], [0, vS('kapa', 1)]], X(zc, 0.85)); }
        for (const [e, h, o, d] of [[v0, h0, k ? R[2 * k - 1] : 1e9, 1], [v1, h1, k < n - 2 ? R[2 * k + 5] : 1e9, -1]]) { if (o > 1e8) continue; const nas = d > 0 ? h1 : h0; if (o <= h && nas < h) trak(L0, L1, Math.min(e, e + d * 0.24), Math.max(e, e + d * 0.24), 0.1, zc); else if (o > h && nas > h) trak(L0, L1, Math.min(e, e + d * 0.4), Math.max(e, e + d * 0.4), 0.08, [0.3, 0.29, 0.26]);
          if (d < 0 && o <= h && nas < h) for (let j = 0; j * 8 + 4 < L; j++) { const [x, z] = at(j * 8 + 4, e - 0.1); zaboj(x, z, ux, uz, 0.42, 0.3, y.m + h - 0.05, y.m + h + 0.42, 'okna', [0.8, 0.8, 0.79]); } }
      }
    } };
    for (const [b, dx, dz] of SB) { g = G[b.at[1] > 60 ? 0 : b.at[1] < 0 ? 1 : 2]; if (b.p) ravna(b, tloris(b, dx, dz)[0]); else dvorana(b, dx, dz); }
    // the stream: headwalls of concrete (a round pipe with its depth, a capping, slanting wings sinking into the bank), stones in front of them and along the banks
    const V = [new Og(), new Og(), new Og()], kje = (x) => V[x > -60 ? 0 : x > -200 ? 1 : 2], mixc = (a, b, t) => a.map((v, k) => v + (b[k] - v) * Math.min(1, Math.max(0, t)));
    const kamen = (x, y, z, r, k, c) => {   // a stone: a low faceted block (y: the ground)
      const n = 6, a0 = hs(k, 3) * 6.28, P = [0, 1].map((j) => Array.from({ length: n }, (_, i) => { const a = a0 + (i + j * 0.5) / n * 6.283, q = r * (j ? 0.68 : 1) * (0.74 + 0.5 * hs(k * 7 + i, 5 + j)); return [x + Math.cos(a) * q, y + r * (j ? 0.4 + 0.26 * hs(k * 3 + i, 9) : -0.4), z + Math.sin(a) * q]; })), vr = [x, y + r * (0.58 + 0.16 * hs(k, 11)), z];
      const lice = (p, f) => { const a = p[0], b = p[1], d = p[2]; let nx = (b[1] - a[1]) * (d[2] - a[2]) - (b[2] - a[2]) * (d[1] - a[1]), ny = (b[2] - a[2]) * (d[0] - a[0]) - (b[0] - a[0]) * (d[2] - a[2]), nz = (b[0] - a[0]) * (d[1] - a[1]) - (b[1] - a[1]) * (d[0] - a[0]); const l = (Math.hypot(nx, ny, nz) || 1) * ((a[0] + b[0] + d[0] - 3 * x) * nx + (a[1] + b[1] + d[1] - 3 * y + r) * ny + (a[2] + b[2] + d[2] - 3 * z) * nz < 0 ? -1 : 1);
        const i = p.map((e) => g.v(e, [nx / l, ny / l, nz / l], X(c, f * (e[1] < y + 0.05 ? 0.55 : 1)), (e[0] + e[2]) / 16, vS('omet', 0.3 + 0.2 * hs(k, 12)))); g.t(0, i[0], i[1], i[2]); if (i.length > 3) g.t(0, i[0], i[2], i[3]); };
      for (let i = 0; i < n; i++) { const j = (i + 1) % n, f = 0.86 + 0.28 * hs(k * 5 + i, 13); lice([P[0][i], P[0][j], P[1][j], P[1][i]], f); lice([P[1][i], P[1][j], vr], f * 1.06); } };
    const KAM = (k) => mixc([0.5, 0.45, 0.38], hs(k, 21) < 0.4 ? [0.36, 0.36, 0.36] : [0.62, 0.57, 0.47], hs(k, 22));
    for (const n of A.soJambori || []) { g = kje(n.x); const c = Math.cos(n.rot), s = Math.sin(n.rot);   // the lattice pylons' footings: a stepped block of concrete under each leg
      A.soNoga(n, (P, x, z) => { const y = nrGround(x, z); zaboj(x, z, c, s, 0.4, 0.4, y - 0.3, y + 0.24, 'podz', BET); zaboj(x, z, c, s, 0.27, 0.27, y + 0.24, y + 0.46, 'podz', BET); }); }
    (A.soCela || []).forEach((h, k) => { g = kje(h.x);
      const c = Math.cos(h.hd), s = Math.sin(h.hd), W = (f, r, y) => [h.x + c * f - s * r, y, h.z + s * f + c * r], Nn = (f, r) => [c * f - s * r, 0, s * f + c * r], yb = h.y - 0.6, yt = h.y + 1.05, F = 0.15, sp = h.y + 0.32, R1 = 0.4, K2 = 0.47, vl = [0.36, 0.37, 0.27], su = X(BET, 1.02);
      const uv = (r, y) => [(r + 3 + k * 2.3) / 16, vS('omet', Math.min(1, Math.max(0, (y - yb) / 2.5)))], col = (r, y) => mixc(vl, su, (y - h.y - 0.12) / 0.5), st = (l, P, n) => Q(l, P.map(([f, r, y]) => W(f, r, y)), n, P.map(([f, r, y]) => uv(r + f, y)), P.map(([f, r, y]) => col(r, y)));
      const plo = (r0, r1, y0, y1) => st(1, [[F, r0, y0], [F, r1, y0], [F, r1, y1], [F, r0, y1]], Nn(1, 0)); for (const [a, b] of [[-1.8, -K2], [K2, 1.8]]) { plo(a, b, yb, h.y + 0.5); plo(a, b, h.y + 0.5, yt); } plo(-K2, K2, sp + K2, yt);
      const M = 16, kr = (i, q, f) => { const a = i / M * 6.2832; return [f, Math.cos(a) * q, sp + Math.sin(a) * q]; }, ro = (i) => { const a = i / M * 6.2832, q = K2 / Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a))); return [F, Math.cos(a) * q, sp + Math.sin(a) * q]; };
      for (let i = 0; i < M; i++) { const j = i + 1, a = (i + 0.5) / M * 6.2832, nz = (q) => { const v = Nn(0, Math.cos(a) * q); v[1] = Math.sin(a) * q; return v; }, pq = (l, P, n, cc) => Q(l, P.map((e) => W(...e)), n, P.map((e) => uv(e[1], e[2])), cc);
        st(1, [kr(i, R1, F), kr(j, R1, F), ro(j), ro(i)], Nn(1, 0)); const b1 = X(BET, 1.12), b0 = X(BET, 0.7), te = [0.02, 0.02, 0.02];
        pq(0, [kr(i, R1, F + 0.08), kr(j, R1, F + 0.08), kr(j, 0.5, F + 0.08), kr(i, 0.5, F + 0.08)], Nn(1, 0), b1); pq(0, [kr(i, 0.5, F), kr(j, 0.5, F), kr(j, 0.5, F + 0.08), kr(i, 0.5, F + 0.08)], nz(1), b0);
        pq(0, [kr(i, R1, F + 0.08), kr(j, R1, F + 0.08), kr(j, R1, F - 0.18), kr(i, R1, F - 0.18)], nz(-1), [X(BET, 0.6), X(BET, 0.6), te, te]); pq(1, [kr(i, 0.01, F - 0.18), kr(j, 0.01, F - 0.18), kr(j, 0.44, F - 0.18), kr(i, 0.44, F - 0.18)], Nn(1, 0), te); }
      const skr = (P, n, f, l = 1) => Q(l, P.map((e) => W(...e)), n, P.map(([f0, r, y]) => [(f0 + r + 4) / 16, vS('omet', 0.35 + 0.1 * (y - yt) + 0.06 * f0)]), X(BET, f)), yk = yt + 0.13, a = F - 0.38, b = F + 0.06, e = 1.88;   // the capping, the back
      skr([[b, -e, yt], [b, e, yt], [b, e, yk], [b, -e, yk]], Nn(1, 0), 1.1); skr([[a, -e, yk], [b, -e, yk], [b, e, yk], [a, e, yk]], UP, 1.18); skr([[a, -e, yb], [a, e, yb], [a, e, yk], [a, -e, yk]], Nn(-1, 0), 0.9);
      for (const sd of [-1, 1]) { skr([[a, sd * e, yt - 0.5], [b, sd * e, yt - 0.5], [b, sd * e, yk], [a, sd * e, yk]], Nn(0, sd), 0.95);
        const S = [F, sd * 1.7], E = [F + 1.45, sd * 2.45], l = Math.hypot(1.45, 0.75), nf = 0.75 / l, nr = -sd * 1.45 / l, d = 0.22, y0 = yt - 0.03, y1 = Math.min(yt - 0.12, Math.max(h.y + 0.35, nrGround(...[0, 2].map((q) => W(E[0], E[1], 0)[q])) + 0.16)), S2 = [S[0] - nf * d, S[1] - nr * d], E2 = [E[0] - nf * d, E[1] - nr * d], ym = h.y + 0.45;
        st(1, [[...S, yb], [...E, yb], [...E, Math.min(ym, y1)], [...S, ym]], Nn(nf, nr)); st(1, [[...S, ym], [...E, Math.min(ym, y1)], [...E, y1], [...S, y0]], Nn(nf, nr));
        skr([[...S, y0], [...E, y1], [...E2, y1], [...S2, y0]], [0, 1, 0], 1.16); skr([[...E, yb], [...E2, yb], [...E2, y1], [...E, y1]], Nn(1.45 / l, sd * 0.75 / l), 0.98); skr([[...S2, yb], [...E2, yb], [...E2, y1], [...S2, y0]], Nn(-nf, -nr), 0.9); }
      for (let i = 0; i < 17; i++) { const q = k * 40 + i, f = F + 0.35 + 2.9 * hs(q, 31), r = (hs(q, 32) - 0.5) * (2.2 + f * 0.9), p = W(f, r, 0), R2 = 0.13 + 0.2 * hs(q, 33) ** 1.5; kamen(p[0], Math.max(nrGround(p[0], p[2]), h.y + 0.16) + 0.02, p[2], R2, q, KAM(q)); } });
    for (const { pts, nrm, lv, ok } of A.soTok || []) for (let k = 1; k < pts.length - 1; k++) { if (!ok[k] || !ok[k + 1]) continue;   // single stones by the water's edge
      for (let i = 0; i < 3; i++) { const q = k * 5 + i + pts.length * 31; if (hs(q, 41) > 0.42) continue; const sd = hs(q, 42) < 0.5 ? -1 : 1, t = hs(q, 43), e = sd * pts.hw[k] * (0.72 + 0.4 * hs(q, 44)), x = pts[k][0] + (pts[k + 1][0] - pts[k][0]) * t + nrm[k][0] * e, z = pts[k][1] + (pts[k + 1][1] - pts[k][1]) * t + nrm[k][1] * e; g = kje(x); kamen(x, Math.max(nrGround(x, z), lv[k] - 0.05), z, 0.1 + 0.2 * hs(q, 45) ** 2, q, KAM(q)); } }
    for (const e of G) { const m = e.mesh(mat, [30, 34, 38][tier]); if (m) { m.name = 'so-stavbe'; root.add(m); } }
    for (const e of V) { const m = e.mesh(mat, [24, 27, 30][tier]); if (m) { m.name = 'so-stavbe'; root.add(m); } }
  }

  A.soOgraje = ({ root, out, vergeAt }) => {
    const T = A.T, N = T.N, ds = T.ds, kind = out.barKind, mod = (i) => ((i % N) + N) % N, tier = A.LOD ? A.LOD.tier : 2;
    const Tof = [new Float32Array(N), new Float32Array(N)]; for (const [a, b, sd, off] of LK.tyres) for (let d = a; d <= b; d += ds / 2) Tof[sd > 0 ? 1 : 0][T.idx(T.startS + d)] = off || 0;
    // the shared builder's strips on the barrier line go out: rails and walls (no picture, both sides drawn), tyre walls (their back edge), the rails' posts
    const tocke = (f) => { const Q = []; for (const side of [-1, 1]) for (let i = 0; i < N; i++) for (const e of f(i, side)) { const o = side * ((side > 0 ? T.br[i] : T.bl[i]) + e); Q.push(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o); } return Q; };
    const OGR = tocke(() => [0.12, 0.42, 0.45]), GUM = tocke((i, side) => (kind(i, side) === 2 || kind(mod(i - 1), side) === 2 ? [0.9 + Tof[side > 0 ? 1 : 0][i], 0.9, 1.52] : []));
    const naCrti = (m, Q) => { const P = m.geometry.attributes.position; let n = 0, q = 0; for (let k = 0, e = Math.max(1, Math.floor(P.count / 14)); k < P.count; k += e, n++) { const x = P.getX(k), y = P.getZ(k); for (let j = 0; j < Q.length; j += 2) if (Math.abs(Q[j] - x) < 0.02 && Math.abs(Q[j + 1] - y) < 0.02) { q++; break; } } return q / n; };
    let ven = 0;
    for (const m of root.children.slice()) { if (!m.isMesh || !m.geometry.attributes.color || !m.geometry.attributes.position) continue; const M = m.material, bb = m.isInstancedMesh && (m.geometry.boundingBox || (m.geometry.computeBoundingBox(), m.geometry.boundingBox));
      const steb = bb && !M.map && Math.abs(bb.max.x - bb.min.x - 0.13) < 0.02 && Math.abs(bb.max.z - bb.min.z - 0.13) < 0.02 && Math.abs(bb.max.y - bb.min.y - 1) < 0.05 && m.geometry.attributes.position.count <= 36;
      if (steb || (!m.isInstancedMesh && m.castShadow && (M.map ? naCrti(m, GUM) > 0.15 : M.side === THREE.DoubleSide && naCrti(m, OGR) > 0.8))) { root.remove(m); m.geometry.dispose(); ven++; } }

    const dv = (i, side) => { if (T.robDno == null) return 0; const v = vergeAt(i, side, (side > 0 ? T.br[i] : T.bl[i]) + 0.12) + 0.126; return v > 0.03 ? v : 0; };
    const DV = [new Float32Array(N), new Float32Array(N)]; for (let i = 0; i < N; i++) { DV[0][i] = dv(i, -1); DV[1][i] = dv(i, 1); }
    // a station on a barrier line: depth (away from the road) and height give a point; n: away from the road
    const st = (f, side) => { const a = Math.floor(f), t = f - a, i = mod(a), j = mod(a + 1), b = side > 0 ? T.br : T.bl, D = DV[side > 0 ? 1 : 0], L = (A1, A2) => A1 + (A2 - A1) * t, nx = L(T.nx[i], T.nx[j]) * side, nz = L(T.nz[i], T.nz[j]) * side, B = L(b[i], b[j]), x = L(T.px[i], T.px[j]) + nx * B, z = L(T.pz[i], T.pz[j]) + nz * B, y = L(T.hy[i] + D[i], T.hy[j] + D[j]); return { x, y, z, nx, nz, tx: -nz * side, tz: nx * side, p: (d, h) => [x + nx * d, y + h, z + nz * d], n: (d, h) => [nx * d, h, nz * d] }; };
    // a profile [depth, height, v] drawn between two stations; smooth: one normal a point, else a face's own
    const pas = (g, l, S0, S1, pr, u0, u1, band, c0, c1, smooth, w0, w1) => {
      const n = pr.length, F = []; for (let k = 0; k + 1 < n; k++) { const a = pr[k + 1][0] - pr[k][0], b = pr[k + 1][1] - pr[k][1], q = Math.hypot(a, b) || 1; F.push([-b / q, a / q]); }
      const nn = (k, f) => { if (!smooth) return F[f]; const a = F[Math.max(0, k - 1)], b = F[Math.min(n - 2, k)], x = a[0] + b[0], y = a[1] + b[1], q = Math.hypot(x, y) || 1; return [x / q, y / q]; };
      const vt = (S, k, f, u, c, w) => { const m = nn(k, f), e = pr[k][3] || c; return g.v(S.p(pr[k][0] + (w ? w[0] : 0), pr[k][1] + (w ? w[1] : 0)), S.n(m[0], m[1]), e, u, vP(pr[k][4] || band, pr[k][2])); };
      let a0 = -1, b0 = -1; for (let k = 0; k + 1 < n; k++) { const a = smooth && a0 >= 0 ? a0 : vt(S0, k, k, u0, c0, w0), b = smooth && b0 >= 0 ? b0 : vt(S1, k, k, u1, c1, w1), a1 = vt(S0, k + 1, k, u0, c0, w0), b1 = vt(S1, k + 1, k, u1, c1, w1); g.q(l, a, b, b1, a1); a0 = a1; b0 = b1; } };
    // a box between two depths and heights, half a length h along (posts, spacers, lids): the faces named in w (r road, z back, s sides, t top)
    const skat = (g, l, S, d0, d1, y0, y1, h, band, c, w) => { const P = (e, d, y) => { const p = S.p(d, y); p[0] += S.tx * e * h; p[2] += S.tz * e * h; return p; }, f = (n, a, b, q, e) => { const k = [a, b, q, e].map((p, i) => g.v(p, n, c, i === 1 || i === 2 ? 0.03 : 0, vP(band, i > 1 ? 0.9 : 0.1))); g.q(l, ...k); };
      if (w.includes('r')) f(S.n(-1, 0), P(-1, d0, y0), P(1, d0, y0), P(1, d0, y1), P(-1, d0, y1)); if (w.includes('z')) f(S.n(1, 0), P(-1, d1, y0), P(1, d1, y0), P(1, d1, y1), P(-1, d1, y1));
      if (w.includes('s')) for (const e of [-1, 1]) f([S.tx * e, 0, S.tz * e], P(e, d0, y0), P(e, d1, y0), P(e, d1, y1), P(e, d0, y1)); if (w.includes('t')) f([0, 1, 0], P(-1, d0, y1), P(1, d0, y1), P(1, d1, y1), P(-1, d1, y1)); };

    const wb = (y) => [[0.19, 0, 0.02], [0.13, 0.03, 0.12], [0.12, 0.06, 0.2], [0.13, 0.1, 0.32], [0.2, 0.135, 0.45], [0.2, 0.175, 0.55], [0.13, 0.21, 0.68], [0.12, 0.25, 0.8], [0.13, 0.28, 0.88], [0.19, 0.31, 0.98]].map(([d, h, t]) => [d, h + y, t]);
    const W1 = wb(0.32), W2 = wb(0.64), fr = (y) => [[0.13, y, 0.02], [0.13, y + 0.31, 0.98]], F1 = fr(0.32), F2 = fr(0.64), Z1 = fr(0.32).reverse(), Z2 = fr(0.64).reverse(), G1 = 1 / 8;
    const BET = [[0.12, -0.4, 0], [0.12, 0.04, 0.02], [0.12, 1.05, 0.96], [0.155, 1.1, 1]], BVR = [[0.155, 1.1, 0.98], [0.42, 1.1, 0.02]], BZA = [[0.42, 1.1, 1], [0.45, 1.05, 0.96], [0.45, -0.3, 0]], BD = [[0.12, -0.4, 0], [0.12, 1.1, 1]], BDZ = [[0.45, 1.1, 1], [0.45, -0.3, 0]];
    const bruto = (c, k) => [c[0] * k, c[1] * k, c[2] * k], SIV = [1, 1, 1];
    // a stack of five tyres (their road half) with its top one from above; the row behind shows its top tyre alone
    const KOT = 4 + tier, sklad = (g, S, dd, k, b, zad) => {
      const R = 0.305 + hs(k, 1) * 0.02, n = 5; let y = zad ? 0.76 : -0.02; const nag = (hs(k, 2) - 0.5) * 0.05;
      for (let q = zad ? 4 : 0; q < n; q++) { const h = 0.185 + hs(k * 5 + q, 3) * 0.012, off = (hs(k * 5 + q, 4) - 0.5) * 0.035 + nag * q / 4, od = Math.max(0, (hs(k * 5 + q, 5) - 0.4) * 0.03), u0 = hs(k * 5 + q, 6), bar = b && (q > 1 || k % 2), pr = 1.02 - q * 0.02 + (hs(k * 5 + q, 7) - 0.5) * 0.24, c = bar ? (b === 2 ? [0.72 * pr, 0.15 * pr, 0.12 * pr] : [0.95 * pr, 0.93 * pr, 0.9 * pr]) : bruto([1.05, 1.0, 0.92], pr), bn = bar ? 'pas' : 'guma', V = [];
        for (let a = 0; a <= KOT; a++) { const f = (a / KOT - 0.5) * 3.5, ca = -Math.cos(f), sa = Math.sin(f), e = (r, yy, ny, t) => { const p = S.p(dd + od + ca * r, yy); p[0] += S.tx * (sa * r + off); p[2] += S.tz * (sa * r + off); return g.v(p, [S.nx * ca * (1 - ny * ny) + S.tx * sa, ny, S.nz * ca * (1 - ny * ny) + S.tz * sa], c, u0 + f * R / 8, vP(bn, t)); }; V.push([e(R - 0.008, y, -0.5, 0.02), e(R - 0.008, y + h, 0.6, 0.98)]); }
        for (let a = 0; a < KOT; a++) g.q(0, V[a][0], V[a + 1][0], V[a + 1][1], V[a][1]);
        y += h;
        if (q === n - 1) { const d = bar ? 6 + (k & 1) : Math.floor(hs(k, 8) * 6), H = PAS.krog[1], ce = g.v((() => { const p = S.p(dd + od, y - 0.015); p[0] += S.tx * off; p[2] += S.tz * off; return p; })(), [0, 1, 0], c, (d + 0.5) * H / 1024, vP('krog', 0.5)), K = []; for (let a = 0; a <= 9; a++) { const f = a / 9 * 6.2832, p = S.p(dd + od - Math.cos(f) * (R - 0.02), y); p[0] += S.tx * (Math.sin(f) * (R - 0.02) + off); p[2] += S.tz * (Math.sin(f) * (R - 0.02) + off); K.push(g.v(p, [0, 1, 0], c, (d + 0.5 + Math.sin(f) * 0.48) * H / 1024, vP('krog', 0.5 + Math.cos(f) * 0.48))); } for (let a = 0; a < 9; a++) g.t(0, ce, K[a], K[a + 1]); }
      } };

    // what the shadow pass draws: a plane between two depths and heights from station S0 to S1, one side is enough
    const obris = (g, S0, S1, d0, h0, d1, h1) => { const e = (S, d, h) => g.v(S.p(d, h), S.n(-1, 0), SIV, 0, 0); g.q(3, e(S0, d0, h0), e(S1, d0, h0), e(S1, d1, h1), e(S0, d1, h1)); };
    const steber = (g, S, d, h0, h1, w) => { const e = (q, h) => { const p = S.p(d, h); return g.v([p[0] + S.tx * q, p[1], p[2] + S.tz * q], S.n(-1, 0), SIV, 0, 0); }; g.q(3, e(-w, h0), e(w, h0), e(w, h1), e(-w, h1)); };

    const tM = soOgrTex(), tF = soMrezaTex(); out.ownTex.push(tM, tF);
    const mat = new THREE.MeshLambertMaterial({ map: tM, vertexColors: true, shadowSide: THREE.DoubleSide }); mat.color.setScalar(255 / 180);   // (one side drawn: what is seen from behind has faces of its own; short pieces, so that few are drawn in the near form, on NIZKA long ones for fewer draw calls)
    const fence = new A.GB(true), CH = Math.max(8, Math.round((tier ? 24 : 48) / ds)), R = [11, 12, 13][tier], SK = CH * (tier ? 6 : 3); let stak = 0, sg = null;   // (sg: the shadows of ~144 m of both sides together)
    for (let c0 = 0; c0 < N; c0 += CH) {
      const g = new Og(), c1 = Math.min(c0 + CH, N); if (c0 % SK === 0) sg = new Og();
      for (const side of [-1, 1]) { const si = side > 0 ? 1 : 0;
        // the shadows' outlines, 4 m at a time: the rails, the middle of a wall, the tyres with their top, the debris fence's top tube
        for (let i = c0; i < c1;) { const k = kind(i, side), o = Tof[si][i], dva = i + 1 < c1 && kind(i + 1, side) === k && Tof[si][i + 1] === o, kj = kind(mod(i + (dva ? 2 : 1)), side), S0 = st(i, side), S1 = st(i + (dva ? 2 : 1), side);
          if (k === 0) { obris(sg, S0, S1, 0.16, 0.32, 0.16, 0.63); obris(sg, S0, S1, 0.16, 0.64, 0.16, 0.95); } else if (k === 1) obris(sg, S0, S1, 0.28, -0.3, 0.28, 1.1); else if (k === 2) { obris(sg, S0, S1, 0.6 + o, -0.1, 0.6 + o, 0.93); obris(sg, S0, S1, 0.13 + o, 0.93, 1.05 + o, 0.93); }
          if ((k === 1 || k === 2) && kj > 0) { const e = k === 2 ? 1.25 + o : 0.55; obris(sg, S0, S1, e - 0.022, 4.158, e + 0.022, 4.202); }
          i += dva ? 2 : 1; }
        for (let i = c0; i < c1; i++) { const k = kind(i, side), kj = kind(mod(i + 1), side); if (k < 0 || k > 2) continue;
          const S0 = st(i, side), S1 = st(i + 1, side), pl = Math.floor(i / 2) + si * 977, u0 = (i % 2) / 4 + hs(pl, 21) * 0, u1 = u0 + 0.25, uu = (pl % 2) * 0.5, to = 0.9 + hs(pl, 22) * 0.16;
          if (k === 0) {   // the rail: a dent pushes it back, never towards the road
            const de = (q) => (hs(mod(q) + si * 5000, 23) < 0.09 ? [0.03 + hs(mod(q), 24) * 0.07, -0.02] : [0, 0]), w0 = de(i), w1 = de(i + 1), cz = [to * 0.99, to, to * 1.01], cs = [to * 0.93, to * 0.9, to * 0.85];
            pas(g, 0, S0, S1, W1, uu + u0, uu + u1, 'jek', cs, cs, true, w0, w1); pas(g, 0, S0, S1, W2, uu + u0, uu + u1, 'jek', cz, cz, true, w0, w1);
            for (const Z of [Z1, Z2]) pas(g, 1, S0, S1, Z, uu + u0, uu + u1, 'jek', bruto(cz, 0.8), bruto(cz, 0.8), true); pas(g, 2, S0, S1, F1, uu + u0, uu + u1, 'jek', bruto(cs, 0.9), bruto(cs, 0.9), true); pas(g, 2, S0, S1, F2, uu + u0, uu + u1, 'jek', bruto(cz, 0.93), bruto(cz, 0.93), true);
            const pc = bruto([0.92, 0.92, 0.9], 0.8 + hs(i, 25) * 0.25); skat(g, 0, S0, 0.2 + w0[0], 0.31 + w0[0], 0.38, 0.9, 0.045, 'kov', pc, 'szt'); skat(g, 0, S0, 0.31 + w0[0], 0.41 + w0[0], -0.3, 0.99, 0.055, 'kov', bruto(pc, 0.86), 'rzst'); skat(g, 2, S0, 0.3, 0.4, -0.3, 0.97, 0.055, 'kov', bruto(pc, 0.8), 'rzt'); steber(sg, S0, 0.35, -0.3, 0.97, 0.055);
          } else if (k === 1) {   // the wall: elements of 4 m, each a little higher, lower, lighter
            const w = [hs(pl, 31) * 0.022, (hs(pl, 32) - 0.5) * 0.03], c = [to, to * 0.995, to * 0.98], ct = bruto(c, 1.02);
            pas(g, 0, S0, S1, BET, uu + u0, uu + u1, 'bet', c, c, false, w, w); pas(g, 1, S0, S1, BVR, uu + u0, uu + u1, 'vrh', ct, ct, false, w, w); pas(g, 0, S0, S1, BZA, uu + u0, uu + u1, 'bet', c, c, false, w, w); pas(g, 2, S0, S1, BD, uu + u0, uu + u1, 'bet', c, c); pas(g, 2, S0, S1, BDZ, uu + u0, uu + u1, 'bet', c, c);
          } else { const o = Tof[si][i] || 0;   // the tyres from afar: the stacks' picture
            const L = i * ds / SKL / 13, e = ds / SKL / 13, kc = [0.95, 0.95, 0.93]; pas(g, 2, S0, S1, [[0.13 + o, -0.1, 0], [0.13 + o, 0.93, 1]], L, L + e, 'kup', kc, kc); pas(g, 2, S0, S1, [[0.13 + o, 0.93, 0.02], [1.05 + o, 0.93, 0.98]], L, L + e, 'kupv', kc, kc); pas(g, 1, S0, S1, [[1.05 + o, 0.93, 1], [1.05 + o, -0.1, 0]], L, L + e, 'kup', bruto(kc, 0.8), bruto(kc, 0.8)); }
          // the debris fence behind the walls and the tyres: tubes every 4 m, a tube along the top, two tension wires
          if (k > 0 && kj > 0) { const e = (k === 2 ? 1.25 : 0.55) + (k === 2 ? Tof[si][i] : 0), ej = (kj === 2 ? 1.25 : 0.55) + (kj === 2 ? Tof[si][mod(i + 1)] : 0), a = S0.p(e, 0.96), b = S1.p(ej, 0.96), cc = S1.p(ej, 4.2), d = S0.p(e, 4.2), x0 = i * ds * 10, x1 = (i + 1) * ds * 10;
            fence.quadO(a, b, cc, d, SIV, S0.p(-4, 2), [[x0, 0], [x1, 0], [x1, 32.4], [x0, 32.4]]);
            if (i % 2 === 0) { skat(g, 0, S0, e - 0.03, e + 0.03, -0.1, 4.26, 0.03, 'kov', [0.95, 0.96, 0.96], 'rzst'); skat(g, 2, S0, e - 0.03, e + 0.03, 0.8, 4.24, 0.035, 'kov', [0.9, 0.91, 0.92], 'rzs'); steber(sg, S0, e, -0.1, 4.24, 0.035); }
            for (const [y, r, l] of [[4.18, 0.022, 1], [3.1, 0.006, 0], [2.05, 0.006, 0]]) { const w0 = [e, 0], w1 = [ej, 0], pr = l ? [[-r, y - r, 0.2], [-r, y + r, 0.8], [r, y + r, 0.2]] : [[-r, y - r, 0.2], [r, y + r, 0.8]]; pas(g, l, S0, S1, pr, 0, 0.25, 'kov', SIV, SIV, false, w0, w1); } }   // (only what the road's side and the camera above see: 4 cm and 1 cm thick)
        }
        // the stacks, one every 63 cm along the whole track's line, so that they stand on where a stretch ends
        for (let k = Math.ceil(c0 * ds / SKL), n = Math.ceil(c1 * ds / SKL); k < n; k++) { const f = k * SKL / ds + 0.12, i = Math.floor(f); if (i >= c1 || kind(mod(i), side) !== 2) continue; const S = st(f, side), o = (Tof[si][mod(i)] || 0) + 0.42, kk = k + si * 9000; sklad(g, S, o, kk, VZ[k % 13], false); if (tier) sklad(g, st(f + 0.158, side), o + 0.5, kk + 20000, 0, true); stak++; }
      }
      // the yellow blocks and the plastic barriers on the left
      for (const Q of VRSTE) { const m = Math.round((Q.b - Q.a) / Q.len), s = (Q.b - Q.a) / m;
        for (let k = 0; k < m; k++) { const fa = (T.startS + Q.a + k * s + 0.03) / ds, fb = (T.startS + Q.a + (k + 1) * s - 0.03) / ds, im = mod(Math.floor((fa + fb) / 2)); if (im < c0 || im >= c1) continue;
          const v = 0.9 + hs(k, 41) * 0.14, c = bruto(Q.cols[k % Q.cols.length], v), w = [hs(k, 42) * 0.03, (hs(k, 43) - 0.5) * 0.015], w2 = [hs(k, 44) * 0.03, w[1]], S0 = st(fa, -1), S1 = st(fb, -1), dk = bruto(c, 0.78);
          const u0 = Q.blok ? (k * 5 % 6) * 166 / 1024 + 0.004 : (k % 4) / 4 + 0.004, u1 = u0 + (Q.blok ? 158 : 248) / 1024, b = Q.blok ? 'blok' : 'pla';
          const PR = Q.blok ? [[0.02, -0.12, 0], [0.02, 0.36, 0.5], [0.05, 0.39, 0.52], [0.05, 0.43, 0.55], [0.025, 0.46, 0.58], [0.04, 0.73, 0.94], [0.1, 0.8, 1]] : [[0, -0.12, 0], [0, 0.17, 0.2], [0.08, 0.32, 0.34], [0.11, 0.95, 0.96], [0.14, 1, 1]], TP = Q.blok ? [[0.1, 0.8, 0.1], [0.6, 0.8, 0.9]] : [[0.14, 1, 0.1], [0.22, 1, 0.9]], BK = Q.blok ? [[0.6, 0.8, 1], [0.67, 0.72, 0.9], [0.68, -0.12, 0]] : [[0.22, 1, 1], [0.25, 0.95, 0.96], [0.28, 0.32, 0.34], [0.36, 0.17, 0.2], [0.36, -0.12, 0]];
          pas(g, 1, S0, S1, PR, u0, u1, b, c, c, false, w, w2); pas(g, 1, S0, S1, TP, u0, u1, 'bela', c, c, false, w, w2); pas(g, 1, S0, S1, BK, u0, u1, b, dk, dk, false, w, w2);
          if (Q.blok) { obris(sg, S0, S1, 0.34, -0.12, 0.34, 0.79); obris(sg, S0, S1, 0.1, 0.79, 0.6, 0.79); } else obris(sg, S0, S1, 0.18, -0.12, 0.18, 0.99);
          for (const [S, e, ww] of [[S0, -1, w], [S1, 1, w2]]) { const P = PR.concat(BK), ce = g.v(S.p(0.3 + ww[0], 0.3 + ww[1]), [S.tx * e, 0, S.tz * e], dk, u0 + 0.01, vP('bela', 0.5)), K = P.map(q => g.v(S.p(q[0] + ww[0], q[1] + ww[1]), [S.tx * e, 0, S.tz * e], dk, u0 + 0.02, vP('bela', 0.5))); for (let q = 0; q + 1 < K.length; q++) g.t(0, ce, K[q], K[q + 1]); }
          for (const q of Q.blok ? [0.26, 0.74] : [0.5]) skat(g, 0, st(lerp(fa, fb, q), -1), (Q.blok ? 0.29 : 0.145) + w[0], (Q.blok ? 0.41 : 0.215) + w[0], (Q.blok ? 0.78 : 0.98) + w[1], (Q.blok ? 0.83 : 1.03) + w[1], Q.blok ? 0.06 : 0.05, 'bela', bruto(c, 0.62), 'rzst');
        } }
      const m = g.mesh(mat, R); if (m) { m.castShadow = false; root.add(m); }
      if (c1 === N || c1 % SK === 0) { const ms = svojRnd(() => sg.senca(mat)); if (ms) root.add(ms); }
    }
    const mF = new THREE.MeshLambertMaterial({ map: tF, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide });
    root.traverse((q) => {   // the fences out of the map (js/world-realizem13.js, a 2.5 m lattice): the same chain link, 5 cm meshes
      if (!q.isMesh || q.name !== 'osmFences' || q.userData.so) return; const a = q.geometry.attributes.uv; for (let i = 0; i < a.count; i++) a.setXY(i, a.getX(i) * 25, a.getY(i) * 25);
      a.needsUpdate = true; q.material = mF; q.renderOrder = 1; q.userData.so = true;
    });
    if (!fence.empty) { const m = new THREE.Mesh(fence.geometry(), mF); m.name = 'so-mreza'; m.renderOrder = 1; m.matrixAutoUpdate = false; root.add(m); }
    stavbe(root, out, tier); out.soOgr = { ven, stak };
  };
})();
