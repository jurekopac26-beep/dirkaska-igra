/* =========================================================================
   WORLD — Štajerska, Bathurst, Rio de Janeiro and Crystal Palace (themes 'rbring', 'bathurst', 'rio', 'cpalace'): its own builder (World.ext.rbring), moved out of js/world.js as it was. What it uses of World comes from
   World.api: the helpers bound here once, the state that changes as API.<name>, the track being built and its theme (LOD, T, THEME)
   copied in at each build.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const {
    Chunks, GB, ICO1, IChunks, NRC, NRT, RB, TAU, WSKY, addShore, atS, atSf, box, campLot, parkedCar, clamp, cone, crAt, crH, crowdCtx, crowdFinish, crowdPut,
    crowdRun, crowdUV, cyl, gable, ico, inPoly, lerp, mergeBands, nrDecalTex, nrDem, nrDist, nrGCol, nrGH, nrGrassTex, nrGround, nrLC, nrLCf,
    nrBankY, nrLump, nrNear, nrPN, nrPrep, nrShade, nrSlope, nrTileGeo, nrTileOn, nrTreeGeo, pixAvg, polyDist, propFloorTable, puff, rng, roadsideProps, rock,
    shoreBand, sstep, tvHeli, vary, waterMat, waterline, wrapS, pitJunction, pitKerbs, pitOpen
  } = API;
  const { auTreeGeo, auRooGeo, auRoos, btGrassTex, btGumGeo, RIO_TP, rioTreeGeo, rioFlowerGeo, RIO_BLOOM, rioTree, rioWet, rioPits, rioExtra, rioPylon, rioPre, cpPrep, cpPark, cpTrees } = API;   // (the own parts of the worlds on this builder, in js/world-bathurst.js, js/world-rio.js, js/world-cpalace.js, loaded before this file: tools/razdeli-proge.mjs)
  let LOD, T, THEME;   // (World's, for the build under way)
  API.sync.push(() => { ({ LOD, T, THEME } = API); });

  // ground whose own colours already hold hay and bents: in autumn these go to straw, not once more through the brown of the grass picture (orange); the share, 0..1
  const SLAMA = { pembrey: 1 };
  // what stands on the flat roof of the garages (generic plant: no sources show which): low upstands at the joints, skylights, air units on
  // their feet with a dark grille, vent cowls. Per track and in a fixed rota (k), so nothing here draws from the track's own random row.
  // `low`: the roof runs on under a grandstand (Buriram): nothing over 0.7 m, and only by the front edge
  const ROOF_KIT = { sepang: {}, buriram: { low: true }, lusail: {} };
  const roofKit = (RK, B, sAt, q, k, f0, tower) => {
    const y = 8.25, UN = [0.62, 0.64, 0.66], UT = [0.74, 0.75, 0.76], DG = [0.24, 0.26, 0.28], SK = [0.5, 0.6, 0.66];
    B(sAt(q), f0 + 4.4, y, 0.22, 0.14, 10.3, UN, UT);                                            // the joint between two bays
    B(sAt(q + 5), f0 - 0.62, y, 9.8, 0.22, 0.2, UN, UT);                                         // the edge towards the pit lane
    if (tower < 13) return;
    if (k % 2 === 0) B(sAt(q + 3), f0 + 1.9, y, 3.2, 0.3, 1.3, UN, SK);                          // a skylight on its upstand
    if (RK.low) { if (k % 3 === 1) B(sAt(q + 6), f0 + 2.2, y, 1.5, 0.65, 1.1, UN, DG); return; }
    if (k % 3 !== 1) { const o = f0 + 5.4 + (k % 2) * 0.9; B(sAt(q + 6.4), o, y + 0.2, 2.5, 1.05, 1.7, UN, UT); B(sAt(q + 6.4), o, y + 1.25, 1.5, 0.12, 1.1, DG); }   // an air unit
    if (k % 4 === 1) B(sAt(q + 2.2), f0 + 6.6, y, 4.2, 0.55, 0.7, UN, UT);                       // a run of duct
    if (k % 3 === 1) for (let j = 0; j < 2; j++) { B(sAt(q + 6 + j * 1.7), f0 + 4.6, y, 0.3, 0.7, 0.3, UN); B(sAt(q + 6 + j * 1.7), f0 + 4.6, y + 0.7, 0.55, 0.16, 0.55, DG, UT); }   // cowls
  };

  // a ribbon (RB) whose rows run along the track, thinned when it is built: a row that lies on the straight line between the rows kept round
  // it (each point within 3 cm across and 1 cm in height, under a pixel from the chase camera on a phone; each colour within 3/255, each uv
  // within 1/250) and is linked once in and once out the same way is left out,
  // its neighbours linked past it, up to 32 rows at a time. On the straights and the even bends many fewer triangles, the picture the same:
  // the seams, kerbs, bales and every change of the cross-section keep their rows (O-3-14: draws and vertices on a phone)
  class LRB extends RB {
    constructor(uv, alpha) { super(uv, alpha); this.L = []; }
    link(r0, r1, k0, k1) { this.L.push(r0, r1, k0, k1); }
    get empty() { return this.L.length === 0; }
    geometry() {
      const L = this.L, E = new Map(), inn = new Map(), out = new Map(), P = this.P, C = this.C, U = this.U, A = this.A, I = this.I, rn = new Map();
      for (let q = 0; q < L.length; q += 4) {   // the links grouped by their pair of rows: each pair's spans
        const a = L[q], b = L[q + 1], k = a + ',' + b; let e = E.get(k);
        if (!e) { E.set(k, e = { a, b, s: [] }); (out.get(a) || out.set(a, []).get(a)).push(e); (inn.get(b) || inn.set(b, []).get(b)).push(e); }
        e.s.push(L[q + 2], L[q + 3]); rn.set(a, Math.max(rn.get(a) || 0, L[q + 3] + 1)); rn.set(b, Math.max(rn.get(b) || 0, L[q + 3] + 1));
      }
      for (const e of E.values()) e.k = e.s.join();
      const thru = (r) => { const i = inn.get(r), o = out.get(r); return !!(i && o && i.length === 1 && o.length === 1 && i[0].k === o[0].k); };
      const near = (a, j, b, t) => {   // row j against the straight line from row a to row b, at t
        for (let k = 0, n = rn.get(j); k < n; k++) {
          for (let c = 0; c < 3; c++) { const x = P[(a + k) * 3 + c], y = P[(b + k) * 3 + c]; if (Math.abs(P[(j + k) * 3 + c] - x - (y - x) * t) > (c === 1 ? 0.01 : 0.03)) return false; }
          for (let c = 0; c < A; c++) { const x = C[(a + k) * A + c], y = C[(b + k) * A + c]; if (Math.abs(C[(j + k) * A + c] - x - (y - x) * t) > 0.012) return false; }
          if (U) for (let c = 0; c < 2; c++) { const x = U[(a + k) * 2 + c], y = U[(b + k) * 2 + c]; if (Math.abs(U[(j + k) * 2 + c] - x - (y - x) * t) > 0.004) return false; }
        }
        return true;
      };
      const put = (a, b, s) => { for (let q = 0; q < s.length; q += 2) for (let k = s[q]; k < s[q + 1]; k++) { const p = a + k, p1 = p + 1, c = b + k + 1, d = b + k; I.push(p, p1, d, p1, c, d); } };
      const done = new Set(), walk = (e) => {   // the chain of rows from e's first, while each row passes straight on to the next the same way
        const ch = [e.a, e.b]; done.add(e);
        for (let r = e.b; thru(r) && r !== e.a;) { const f = out.get(r)[0]; done.add(f); r = f.b; ch.push(r); }
        let a = 0;
        while (a < ch.length - 1) {
          let b = a + 1;
          while (b + 1 < ch.length && b + 1 - a <= 32) { let ok = true; for (let j = a + 1; j <= b && ok; j++) ok = near(ch[a], ch[j], ch[b + 1], (j - a) / (b + 1 - a)); if (!ok) break; b++; }
          put(ch[a], ch[b], e.s); a = b;
        }
      };
      for (const e of E.values()) if (!thru(e.a)) walk(e);
      for (const e of E.values()) if (!done.has(e)) walk(e);   // (a ring of rows with no start)
      return super.geometry();
    }
  }

  /* Realizem G (docs/realizem/paket-g.md): the measured band 8–60 m from the road (tools/proga-podatki.py `cover`, ESA WorldCover 2021 and
     the Sentinel-2 mosaic of the same year; 86 sections of 50 m, the frame of js/geo.js: def.lc's forest on WorldCover's trees with a
     correlation of 0.99 by section and side, no shift). Built-up 48.4 % (the circuit's run-offs, paddock and car parks), grass 42.2 %, trees
     6.7 %, crops 2.7 %. Only the hue of the plants moves (World.rastje.MOC); the builder draws no tree more. Keyed by the track's id: the other
     themes of this builder (Bathurst, Rio, Crystal Palace) stay as they are. */
  if (World.rastje && World.rastje.MERITVE && !World.rastje.MERITVE.rbring) {
    World.rastje.MERITVE.rbring = { podnebje: 'Dfb', lat: 47.220015, lon: 14.765109, delez: { drevesa: 0.067, trava: 0.422, pozidano: 0.484 },
      barva: { drevesa: 0x353a2d, trava: 0x525344, pozidano: 0x66635c }, drevesa: ['smreka', 'bukev'] };
  }

  /* ================= STYRIA CIRCUIT (theme 'rbring') =================
     The top-category circuit at Spielberg in Styria (4.3 km), in its real layout and heights. The terrain tiles, the land cover forest and the
     road ribbons are the Nordschleife's corridor builder (nrPrep and the nr* helpers read def.dem and def.lc); the scenery is its own: pale
     asphalt run-offs where the barriers stand far out (def.runoffTarmac: they drive like asphalt too), concrete walls and debris fences along
     the straight and past the spectators, tyre walls outside the slow corners, armco elsewhere; the pit lane with the crews' boxes, the team
     stands on the pit wall and the 300 m pit building on level ground (NR.pad); the grandstands (the covered Start-Ziel along the whole
     straight with the wing on the stand on top, Steiermark, the long hill stand up the hill, T3, Nord, T9, T10) with seated crowds, the
     orange fans on the grass with food stalls behind them, the steel bull on its arch on the infield hill, the 2024 gravel strips at Turns
     9 and 10, advertising boards on the walls, braking boards, turn numbers, marshal posts, TV towers, recovery trucks, car parks on the
     built-up land, Styrian farms. */
  const RB_SHIRTS = [[1, 0.5, 0.08], [0.98, 0.45, 0.06], [1, 0.56, 0.12], [0.95, 0.42, 0.1], [0.94, 0.94, 0.92], [0.12, 0.16, 0.36], [0.86, 0.12, 0.14], [0.98, 0.8, 0.12],
    [0.16, 0.4, 0.86], [0.12, 0.13, 0.16], [0.2, 0.6, 0.3], [0.97, 0.52, 0.1]];   // the spectators' shirts: lots of orange (the Dutch fans), navy, Austrian red and white
  function rbAtlas(LK) {   // text boards (4 x 16 cells of 256 x 64): the turn numbers (1-10 in Styria), the braking boards, banners
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
    const cell = (k, bg, fg, txt, px, stripe) => { const cx = (k % 4) * 256, cy = Math.floor(k / 4) * 64; x.fillStyle = bg; x.fillRect(cx, cy, 256, 64); if (stripe) { x.fillStyle = stripe; x.fillRect(cx, cy + 56, 256, 8); x.fillRect(cx, cy, 256, 4); }
      x.fillStyle = fg; x.font = '900 ' + px + 'px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(txt, cx + 128, cy + 33, 240); };
    const AT = LK.at, nb = LK.numC || (LK.ban === RB_BAN ? ['#1c2856', '#fff', '#e2202c'] : ['#0b3b2a', '#fff', '#f2c21a']);   // (Bathurst's numbers bottle green and gold; LK.numC: a world's own, Tuzla's)
    for (let k = 1; k <= LK.nums; k++) cell(AT.num + k - 1, nb[0], nb[1], String(k), 52, nb[2]);
    ['300', '200', '100'].forEach((t, k) => cell(AT.brake + k, '#f4f4f0', '#111', t, 50, '#111'));
    LK.ban.forEach(([t, bg, fg, st], k) => cell(AT.ban + k, bg, fg, LK.banBlank ? '' : t, t.length > 10 ? 30 : 38, st));   // (LK.banBlank: the boards in their colours, no words on them: Pembrey)
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
  }
  const RB_BAN = [['MURTAL', '#1c2856', '#fff', '#e2202c'], ['SPIELBERG', '#e2202c', '#fff', '#fff'], ['START · ZIEL', '#16181c', '#fff', '#e2202c'], ['STEIERMARK', '#1f7a3a', '#fff', '#fff'],
    ['BERG', '#1c2856', '#fff', '#e2202c'], ['T3', '#1c2856', '#fff', '#e2202c'], ['NORD', '#1c2856', '#fff', '#e2202c'], ['T9', '#1c2856', '#fff', '#e2202c'], ['T10', '#1c2856', '#fff', '#e2202c'],
    ['DRS', '#101114', '#fff', '#39c84a'], ['STEIERMARK', '#1c2856', '#fff', '#39c84a'], ['PADDOCK', '#1c2856', '#fff', '#e2202c']];   // (the DRS boards; the painted run-offs; the paddock's glass house)
  const RB_AT = { num: 0, brake: 10, ban: 13, rbr: 13, spielberg: 14 };   // atlas cells: the turn numbers, the braking boards, the banners (RB_BAN, the grandstands' names by their text)
  // what buildRbring builds differently for each of its worlds (by THEME): the text boards, the fans, their flags and smoke, the video walls,
  // the farms, the trees and the ground's colours
  const RB_LOOK = {
    rbring: { ban: RB_BAN, at: RB_AT, nums: 10, shirts: RB_SHIRTS, smoke: true, camps: 5, trees: 'nr', seC: [1.14, 1.04, 0.84], tableEnkrat: true,
      flags: { stand: [{ nl: 0.5, or: 0.3, at: 0.2 }, { at: 0.5, st: 0.3, nl: 0.2 }], ga: { nl: 0.45, or: 0.25, at: 0.2, rb: 0.1 }, camp: { nl: 0.55, or: 0.2, at: 0.25 }, pole: 'at', podium: 'at' },
      vid: [['BERG', 1, 629], ['T3', 1], ['NORD', 1], ['T10', 1]], poles: [-300, 160, -1], runoff: ['MURTAL', 'SPIELBERG', 'STEIERMARK'], straight: [-460, 300, -1],
      farm: { wall: [0.95, 0.94, 0.9], roof: [0.26, 0.24, 0.26], end: [0.92, 0.9, 0.86], barn: [0.52, 0.34, 0.2], barnRoof: [0.3, 0.28, 0.3], barnEnd: [0.5, 0.33, 0.2] },
      tvSkip: [1, 4, 7], recov: [0, 2, 3], photo: [0, 2, 3, 9], jets: [[1, 0.18, 0.2], [0.97, 0.97, 0.97], [1, 0.18, 0.2]],
      screen: { name: ['SPIELBERG', 'STEIERMARK'], km: '4,318 km', sub: '10 zavojev', fans: ['#ff7a12', '#ff8a1c', '#f26a0c', '#ff9d3a', '#f4f4f0', '#1c2856', '#e2202c'], glow: '255,128,30' },
      colMod: (P, blag) => (x, z, c) => {   // (blag, Styria itself: the flowering patches fainter and broken up, not orange fields) the land cover's class 2 is farmland here (the scrub colour of the Nordschleife): maize dark green, wheat and barley golden, hay
        const f = nrLCf(x, z, 2), n = P.n5(x * 0.55 + 700, z * 0.55), m = P.n3(x * 1.6 + 300, z * 1.6), k = 0.88 + (n - 0.5) * 0.2 + (m - 0.5) * 0.1;   // pale; the meadows in lighter and darker patches, a touch darker than the Eifel's
        c[0] *= k; c[1] *= k; c[2] *= k * 0.96;
        { const fm = nrLCf(x, z, 0) * (blag ? 0.2 + 0.5 * P.n5(x * 2.1 + 40, z * 2.1) : 1), yf = sstep(0.55, 0.75, P.n3(x * 0.9 + 90, z * 0.9 - 40)) * 0.75 * fm, wf = sstep(0.6, 0.8, P.n1(x * 1.3 - 210, z * 1.3 + 75)) * 0.5 * fm;   // flowering meadows: buttercup and daisy patches
          c[0] = lerp(c[0], c[0] * 1.3 + 0.08, yf); c[1] = lerp(c[1], c[1] * 1.12 + 0.04, yf); c[2] = lerp(c[2], c[2] * 0.6, yf);
          c[0] = lerp(c[0], c[0] * 1.15 + 0.12, wf); c[1] = lerp(c[1], c[1] * 1.05 + 0.1, wf); c[2] = lerp(c[2], c[2] * 1.2 + 0.14, wf); }
        if (f > 0) { const crop = P.n1(x * 0.35 + 1200, z * 0.35), col = blag ? [0, 1, 2].map(k => lerp([0.84, 0.95, 0.6][k], [1.02, 1.0, 0.68][k], sstep(0.3, 0.7, crop))) : crop < 0.42 ? [0.62, 0.86, 0.5] : crop < 0.64 ? [1.5, 1.08, 0.5] : [1.2, 1.0, 0.72];
          c[0] = lerp(c[0], col[0], f * 0.85); c[1] = lerp(c[1], col[1], f * 0.85); c[2] = lerp(c[2], col[2], f * 0.85); }
        if (blag) { const h = c[0] - c[1] - 0.01; if (h > 0) c[0] -= h * 0.75; }   // (K1288: the meadow stays green: hay only as a paler tone, not orange)
      } },
  };
  Object.assign(RB_LOOK, API.rbLook);   // (the looks of the worlds whose parts are in files of their own: js/world-bathurst.js, js/world-rio.js, js/world-cpalace.js; tools/razdeli-proge.mjs)
  API.rbLook = Object.assign(API.rbLook || {}, { rbring: RB_LOOK.rbring });   // (Styria's own look too, for the files that chain its LK.extra: js/world-chase-bt17.js)
  function rbCrowdTex(orange) {   // seated crowd for the grandstand tiers (as Tex.crowd; the orange one for the stands full of Dutch fans)
    return Tex.crowdPic(orange ? ['#ff7a12', '#ff8a1c', '#f26a0c', '#ff9d3a', '#ff7a12', '#f4f4f0', '#1c2856', '#e2202c', '#ff8a1c', '#ffcc00']
      : ['#e63b2e', '#f5d33a', '#2f7fe0', '#f2f2f2', '#39b54a', '#ff8a1c', '#1c2856', '#e2202c', '#1a1b1f', '#1bbfd6'], orange ? 77 : 78);
  }
  function rbGravelTex() {   // the grey gravel of the 2024 strips at Turns 9 and 10: pebbles with a shadow and a highlight each
    const c = document.createElement('canvas'); c.width = 128; c.height = 128; const x = c.getContext('2d'), r = rng(2024);
    x.fillStyle = '#8f8a82'; x.fillRect(0, 0, 128, 128);
    for (let k = 0; k < 900; k++) { const px = r() * 128, py = r() * 128, rr = 0.8 + r() * 1.8, v = 120 + Math.floor(r() * 90), w2 = (a) => { for (const ox of [-128, 0, 128]) for (const oy of [-128, 0, 128]) a(px + ox, py + oy); };
      w2((X, Y) => { x.fillStyle = 'rgba(40,36,32,0.45)'; x.beginPath(); x.arc(X + 0.6, Y + 0.7, rr, 0, TAU); x.fill();
        x.fillStyle = `rgb(${v},${v - 4},${v - 12})`; x.beginPath(); x.arc(X, Y, rr, 0, TAU); x.fill();
        x.fillStyle = 'rgba(255,255,250,0.35)'; x.beginPath(); x.arc(X - rr * 0.3, Y - rr * 0.35, rr * 0.4, 0, TAU); x.fill(); }); }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }
  /* the Dutch fans' orange smoke: a plume is a column of puffs (quads facing the camera) that rise, grow, drift with the wind and thin out, a
     flare glowing at its foot; all of it animated in the vertex shader (uTime), one mesh for every plume. list: [x, y, z, colour, size] */
  const RB_WIND = [1.4, -0.7];   // (m/s, x and z: the smoke drifts and the flags fly with it)
  function rbSmokeTex() {   // a soft, lumpy puff: white, the alpha is the smoke
    const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'), r = rng(1964);
    for (let k = 0; k < 18; k++) { const a = r() * TAU, d = r() * 11, px = 32 + Math.cos(a) * d, py = 32 + Math.sin(a) * d, rr = 8 + r() * 11, gr = x.createRadialGradient(px, py, 0, px, py, rr);
      gr.addColorStop(0, 'rgba(255,255,255,0.5)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = gr; x.fillRect(0, 0, 64, 64); }
    return new THREE.CanvasTexture(c);
  }
  const RB_SMOKE_VS = ['uniform float uTime;', 'uniform vec2 uWind;', 'attribute vec2 aC;', 'attribute vec4 aP;', 'attribute vec3 aCol;', 'varying vec2 vUv;', 'varying vec3 vCol;', 'varying float vA;',
    '#include <fog_pars_vertex>',
    'void main() {',
    '  vec3 p = position, col = aCol; float sz, a, an = aP.x * 6.2832;',
    '  if (aP.y < 0.0) { sz = aP.w * (0.8 + 0.2 * sin(uTime * 21.0 + aP.x * 50.0) * sin(uTime * 6.3 + aP.x * 17.0)); a = 0.95; }',   // the flare: flickering
    '  else {',   // aP: phase, lifetime (s), rise (m), size (m)
    '    float t = fract(uTime / aP.y + aP.x), age = t * aP.y;',
    '    p.y += aP.z * (0.35 * t + 0.65 * (1.0 - (1.0 - t) * (1.0 - t)));',   // (fast off the flare, slowing)
    '    p.xz += uWind * age * (0.2 + 0.8 * t);',
    '    p.x += sin(age * 0.7 + aP.x * 40.0) * 1.5 * t; p.z += cos(age * 0.6 + aP.x * 31.0) * 1.5 * t;',
    '    sz = aP.w * (0.45 + 1.9 * sqrt(t));',
    '    a = smoothstep(0.0, 0.05, t) * pow(1.0 - t, 1.3) * 0.95;',
    '    col = mix(aCol, vec3(0.8, 0.78, 0.76), t * 0.5);',   // (paler as it thins out)
    '    an += age * 0.25 * (fract(aP.x * 7.0) - 0.5);',
    '  }',
    '  vec2 c = vec2(cos(an) * aC.x - sin(an) * aC.y, sin(an) * aC.x + cos(an) * aC.y);',
    '  vec4 mvPosition = modelViewMatrix * vec4(p, 1.0); mvPosition.xy += c * sz;',
    '  gl_Position = projectionMatrix * mvPosition;',
    '  vUv = aC * 0.5 + 0.5; vCol = col * (0.88 + 0.1 * c.y); vA = a;',   // (lighter on top)
    '  #include <fog_vertex>',
    '}'].join('\n');
  const RB_SMOKE_FS = ['uniform sampler2D uMap;', 'varying vec2 vUv;', 'varying vec3 vCol;', 'varying float vA;', '#include <fog_pars_fragment>',
    'void main() { float a = texture2D(uMap, vUv).a * vA; if (a < 0.005) discard; gl_FragColor = vec4(vCol, a);', '  #include <fog_fragment>', '}'].join('\n');
  const RB_PLUME = { per: 32, life: 10, lifeV: 4, rise: 18, riseV: 10, flare: 0.3 };   // (a list entry's 6th item overrides it: Ouninpohja's grills and chimneys)
  function rbSmoke(list, uTime, tex, wind) {
    const n = list.reduce((a, e) => a + (e[5] || RB_PLUME).per + ((e[5] || RB_PLUME).flare ? 1 : 0), 0), P = new Float32Array(n * 12), C2 = new Float32Array(n * 8), A = new Float32Array(n * 16), K = new Float32Array(n * 12), I = [], r = rng(1965);
    let q = 0;
    const put = (x, y, z, ph, life, rise, size, col) => {
      for (let v = 0; v < 4; v++) { const o = q * 4 + v; P[o * 3] = x; P[o * 3 + 1] = y; P[o * 3 + 2] = z; C2[o * 2] = v & 1 ? 1 : -1; C2[o * 2 + 1] = v & 2 ? 1 : -1;
        A[o * 4] = ph; A[o * 4 + 1] = life; A[o * 4 + 2] = rise; A[o * 4 + 3] = size; K[o * 3] = col[0]; K[o * 3 + 1] = col[1]; K[o * 3 + 2] = col[2]; }
      const b = q * 4; I.push(b, b + 1, b + 3, b, b + 3, b + 2); q++; };
    for (const [x, y, z, col, sz, pl] of list) {
      const L = pl || RB_PLUME, PER = L.per, life = L.life + r() * L.lifeV, rise = L.rise + r() * L.riseV;
      for (let k = 0; k < PER; k++) put(x + (r() - 0.5) * 0.6, y + 0.5, z + (r() - 0.5) * 0.6, (k + r() * 0.5) / PER, life * (0.85 + r() * 0.3), rise * (0.8 + r() * 0.4), sz * (0.8 + r() * 0.4), col);
      if (L.flare) put(x, y + 1.0, z, r(), -1, 0, L.flare, [1, 0.66, 0.4]);
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('aC', new THREE.BufferAttribute(C2, 2)); g.setAttribute('aP', new THREE.BufferAttribute(A, 4)); g.setAttribute('aCol', new THREE.BufferAttribute(K, 3));
    g.setIndex(I); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
    const mat = new THREE.ShaderMaterial({ uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uMap: { value: null }, uWind: { value: new THREE.Vector2(...(wind || RB_WIND)) } }]),
      vertexShader: RB_SMOKE_VS, fragmentShader: RB_SMOKE_FS, transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide });
    mat.uniforms.uTime = uTime; mat.uniforms.uMap.value = tex;   // (after the merge: it would copy them)
    const m = new THREE.Mesh(g, mat); m.frustumCulled = false; m.renderOrder = 4; m.matrixAutoUpdate = false; m.name = 'smoke';
    return m;
  }
  // flags on poles that wave (also Monterey's and Riverside's): the shared waving cloths of js/world-zastave.js (World.flagMesh), the cloth
  // in stripes (top to bottom). list: [x, y (the top of the pole), z, the way the cloth flies (radians from +x), stripes, width, height]; its
  // geometry, material and mesh made with Math.random as they always were (a seeded race runs as before); the flags the build put up
  // elsewhere (API.flags: the campsites', the marshals') in the same mesh
  function rbFlags(list, uTime) {
    return World.flagMesh(list.map(([x, y, z, rot, cols, W, H]) => [x, y - 0.05, z, rot, cols, W, H]).concat(API.flags.take()), uTime, { tier: LOD.tier });   // (and the build's other flags: the camps', the marshals')
  }
  // the video walls' pictures, four 256 x 128 frames side by side (the walls show one after another): the race from behind a car, the
  // standings (the game's own drivers), the orange fans in their smoke, the map of the circuit (T's centre line)
  function rbScreenTex(LK) {
    const SC = LK.screen, c = document.createElement('canvas'); c.width = 1024; c.height = 128; const x = c.getContext('2d'), r = rng(1967), F = '"Russo One", "Arial Black", Arial, sans-serif';
    const tag = (ox, t, bg) => { x.fillStyle = bg || '#e2202c'; x.fillRect(ox + 8, 8, 40, 16); x.fillStyle = '#fff'; x.font = '900 11px ' + F; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(t, ox + 28, 17); };
    { const ox = 0, g = x.createLinearGradient(0, 0, 0, 60);   // 1: the race
      g.addColorStop(0, '#7fb2e8'); g.addColorStop(1, '#cfe3f6'); x.fillStyle = g; x.fillRect(ox, 0, 256, 60);
      x.fillStyle = '#3f6a3a'; x.beginPath(); x.moveTo(ox, 60); for (let k = 0; k <= 16; k++) x.lineTo(ox + k * 16, 44 + Math.sin(k * 1.3) * 6 + r() * 4); x.lineTo(ox + 256, 60); x.fill();
      x.fillStyle = '#5d8f3c'; x.fillRect(ox, 58, 256, 70);
      x.fillStyle = '#5a5c60'; x.beginPath(); x.moveTo(ox + 112, 58); x.lineTo(ox + 146, 58); x.lineTo(ox + 256, 128); x.lineTo(ox, 128); x.fill();
      for (let k = 0; k < 7; k++) { const t0 = k / 7, t1 = (k + 0.5) / 7, yA = 58 + 70 * t0 * t0, yB = 58 + 70 * t1 * t1, xa = (t) => 112 - 112 * t * t, xb = (t) => 146 + 110 * t * t;   // kerbs
        x.fillStyle = k % 2 ? '#fff' : '#e2202c'; x.beginPath(); x.moveTo(ox + xa(t0), yA); x.lineTo(ox + xa(t1), yB); x.lineTo(ox + xa(t1) + 8 * t1, yB); x.lineTo(ox + xa(t0) + 8 * t0, yA); x.fill();
        x.beginPath(); x.moveTo(ox + xb(t0), yA); x.lineTo(ox + xb(t1), yB); x.lineTo(ox + xb(t1) - 8 * t1, yB); x.lineTo(ox + xb(t0) - 8 * t0, yA); x.fill(); }
      const cx = ox + 128, cy = 100;   // a racing car from behind: the wheels, the body, the rear wing
      x.fillStyle = '#141416'; x.fillRect(cx - 44, cy - 6, 18, 24); x.fillRect(cx + 26, cy - 6, 18, 24);
      x.fillStyle = '#1c2856'; x.beginPath(); x.moveTo(cx - 26, cy + 12); x.lineTo(cx - 14, cy - 12); x.lineTo(cx + 14, cy - 12); x.lineTo(cx + 26, cy + 12); x.fill();
      x.fillStyle = '#e2202c'; x.fillRect(cx - 10, cy - 8, 20, 6); x.fillStyle = '#ffcc00'; x.fillRect(cx - 4, cy - 20, 8, 12);
      x.fillStyle = '#1c2856'; x.fillRect(cx - 30, cy - 30, 60, 8); x.fillStyle = '#e2202c'; x.fillRect(cx - 30, cy - 24, 60, 2); x.fillStyle = '#101114'; x.fillRect(cx - 28, cy - 22, 4, 12); x.fillRect(cx + 24, cy - 22, 4, 12);
      x.fillStyle = '#ff3030'; x.fillRect(cx - 3, cy + 4, 6, 4);
      tag(ox, 'LIVE'); }
    { const ox = 256; x.fillStyle = '#101a3a'; x.fillRect(ox, 0, 256, 128);   // 2: the standings
      const tc = ['#1c2856', '#e2202c', '#1f7a3a', '#ff8a1c', '#f4f4f0', '#2f7fe0', '#1bbfd6', '#ffcc00'];
      x.textBaseline = 'middle'; x.font = '900 12px ' + F;
      for (let k = 0; k < 8; k++) { const y = 10 + k * 14.5, nm = Core.DRIVER_NAMES[k].split(' ').pop().slice(0, 3).toUpperCase();
        x.fillStyle = k % 2 ? '#16224a' : '#1b2a58'; x.fillRect(ox + 60, y - 6, 136, 13); x.fillStyle = tc[k]; x.fillRect(ox + 82, y - 5, 4, 11);
        x.fillStyle = '#fff'; x.textAlign = 'right'; x.fillText(String(k + 1), ox + 78, y + 1); x.textAlign = 'left'; x.fillText(nm, ox + 92, y + 1);
        x.fillStyle = '#ffcc00'; x.textAlign = 'right'; x.fillText(k ? '+' + (k * 0.8 + r() * 0.7).toFixed(1) : '', ox + 192, y + 1); }
      tag(ox, 'KROG', '#1c2856'); }
    { const ox = 512; x.fillStyle = '#3b3f48'; x.fillRect(ox, 0, 256, 128);   // 3: the fans (Styria's orange ones in their smoke)
      const cols = SC.fans;
      for (let row = 0; row < 12; row++) for (let k = 0; k < 44; k++) { const px = ox + k * 6 + (row % 2) * 3, py = 26 + row * 9; x.fillStyle = cols[Math.floor(r() * cols.length)]; x.fillRect(px, py + 3, 5, 6); x.fillStyle = r() < 0.6 ? '#f1c7a1' : '#a86f45'; x.fillRect(px + 1, py, 3, 3); }
      for (let k = 0; k < 9; k++) { const px = ox + 20 + r() * 216, py = 20 + r() * 50, rr = 16 + r() * 22, gr = x.createRadialGradient(px, py, 0, px, py, rr);
        gr.addColorStop(0, 'rgba(' + SC.glow + ',0.85)'); gr.addColorStop(1, 'rgba(' + SC.glow + ',0)'); x.fillStyle = gr; x.fillRect(ox, 0, 256, 128); }
      tag(ox, 'LIVE'); }
    { const ox = 768; x.fillStyle = '#1c2856'; x.fillRect(ox, 0, 256, 128);   // 4: the circuit
      let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < T.N; i++) { x0 = Math.min(x0, T.px[i]); x1 = Math.max(x1, T.px[i]); z0 = Math.min(z0, T.pz[i]); z1 = Math.max(z1, T.pz[i]); }
      const sc = Math.min(150 / (x1 - x0), 96 / (z1 - z0)), mx = ox + 150 - (x0 + x1) / 2 * sc, mz = 66 - (z0 + z1) / 2 * sc;
      x.strokeStyle = '#fff'; x.lineWidth = 4; x.lineJoin = 'round'; x.beginPath();
      for (let i = 0; i <= T.N; i += 4) { const k = i % T.N; if (i === 0) x.moveTo(mx + T.px[k] * sc, mz + T.pz[k] * sc); else x.lineTo(mx + T.px[k] * sc, mz + T.pz[k] * sc); }
      x.closePath(); x.stroke();
      x.fillStyle = '#e2202c'; x.beginPath(); x.arc(mx + T.px[0] * sc, mz + T.pz[0] * sc, 5, 0, TAU); x.fill();
      x.fillStyle = '#fff'; x.font = '900 13px ' + F; x.textAlign = 'left'; x.textBaseline = 'middle'; x.fillText(SC.name[0], ox + 10, 40); x.fillText(SC.name[1], ox + 10, 56);
      x.fillStyle = '#ffcc00'; x.font = '900 10px ' + F; x.fillText(SC.km, ox + 10, 76); x.fillText(SC.sub, ox + 10, 90); }
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return t;
  }
  /* ---- the Styria circuit's air show (rbAir builds it at the end of buildRbring, rbAirStep runs it from World.update):
     - the TV helicopter (tvHeli) crosses the main straight once a race, low in front of the player's car on its second run down the straight
       (not in the start's scramble, not in a corner); then it is gone, it never hangs about in the way
     - three jets fly down the straight over the grid as the race gets under way (game.js asks with air.go; nothing waits for them and no camera
       leaves the car), trailing red, white and red smoke that hangs over the straight for a while ---- */
  const RB_JET = { v: 70, d0: -470, d1: 700, y: 48, smoke: [-420, 420], dx: 15 };   // the jets: speed, from / to (m from the start line), height, smoke on, spacing
  function rbAir(root, ownTex, nrG, smokeCols) {
    const L = T.len, sAt = (d) => (((T.startS + d) % L) + L) % L, W = (d) => T.idx(sAt(d));
    // the helicopter's crossing: 170 m past the start line (clear of the wing, the pit building's tower, the grandstands and the Energy Station),
    // in from the side with the higher ground
    const { heli, rotor, tail } = tvHeli(root); heli.visible = false;
    const iX = W(170), gs = (sd) => nrG(T.px[iX] + T.nx[iX] * sd * 60, T.pz[iX] + T.nz[iX] * sd * 60), sdX = gs(1) > gs(-1) ? -1 : 1;
    const X = { x: T.px[iX], z: T.pz[iX], y: T.hy[iX], nx: T.nx[iX] * sdX, nz: T.nz[iX] * sdX, tx: T.tx[iX], tz: T.tz[iX], d: 170 };
    // the jets' line: the straight from 300 m before to 250 m after the start line; n: across it
    const i0 = W(0), ia = W(-300), ib = W(250), ux0 = T.px[ib] - T.px[ia], uz0 = T.pz[ib] - T.pz[ia], ul = Math.hypot(ux0, uz0);
    const J = { x: T.px[i0], z: T.pz[i0], y: T.hy[i0], ux: ux0 / ul, uz: uz0 / ul, nx: -uz0 / ul, nz: ux0 / ul };
    // a jet (+x forward, 12.4 m, 7.6 m span): white, a red spine and wing tips, the dark canopy
    const g = new GB(), Wc = [0.93, 0.93, 0.95], Rc = [0.82, 0.1, 0.14], Gc = [0.1, 0.12, 0.16];
    const hull = (x0, ya0, yb0, hw0, x1, ya1, yb1, hw1, col, colTop) => {
      const a = [[x0, ya0, -hw0], [x0, ya0, hw0], [x0, yb0, hw0], [x0, yb0, -hw0]], b = [[x1, ya1, -hw1], [x1, ya1, hw1], [x1, yb1, hw1], [x1, yb1, -hw1]], inn = [(x0 + x1) / 2, (ya0 + yb0 + ya1 + yb1) / 4, 0];
      g.quadO(a[0], a[1], b[1], b[0], col, inn); g.quadO(a[3], a[2], b[2], b[3], colTop || col, inn); g.quadO(a[0], a[3], b[3], b[0], col, inn); g.quadO(a[1], a[2], b[2], b[1], col, inn);
      g.quadO(b[0], b[1], b[2], b[3], col, inn); g.quadO(a[0], a[1], a[2], a[3], col, inn);
    };
    hull(6.2, -0.05, 0.1, 0.06, 3.6, -0.5, 0.6, 0.5, Wc); hull(3.6, -0.5, 0.6, 0.5, -4.8, -0.45, 0.62, 0.55, Wc, Rc); hull(-4.8, -0.45, 0.62, 0.55, -6.2, -0.2, 0.35, 0.3, Wc);
    hull(3.4, 0.6, 1.05, 0.3, 1.2, 0.6, 1.0, 0.36, Gc);                                                    // canopy
    for (const sd of [-1, 1]) for (const [y, dn] of [[0.05, 1], [-0.02, -1]]) {                             // delta wings (top and bottom), red tips
      g.triO([2.0, y, sd * 0.5], [-4.3, y, sd * 3.8], [-4.9, y, sd * 0.5], Wc, [-2, y - dn, sd * 1.5]);
      g.triO([-3.9, y + 0.001, sd * 3.2], [-4.3, y + 0.001, sd * 3.8], [-4.55, y + 0.001, sd * 3.2], Rc, [-4.2, y - dn, sd * 3.4]); }
    for (const sd of [-1, 1]) g.triO([-3.2, 0.6, sd * 0.02], [-6.1, 3.0, sd * 0.02], [-6.3, 0.6, sd * 0.02], Rc, [-5, 1.2, -sd]);   // fin
    const jg = g.geometry(), jm = new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x4a4a50 }), jets = [];   // (seen from below: lit a little of their own)
    for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(jg, jm); m.visible = false; m.castShadow = true; m.rotation.order = 'YZX'; root.add(m); jets.push(m); }
    // their smoke: a ribbon each behind them (up to 120 samples, 0.1 s apart), turned to the camera every frame, soft across (the texture)
    const NP = 120, tc = document.createElement('canvas'); tc.width = 64; tc.height = 32; const tx2 = tc.getContext('2d'), r = rng(1968);
    for (let y = 0; y < 32; y++) for (let x = 0; x < 64; x++) { const v = Math.sin(y / 31 * Math.PI) ** 1.4 * (0.75 + 0.25 * r()); tx2.fillStyle = `rgba(255,255,255,${v.toFixed(3)})`; tx2.fillRect(x, y, 1, 1); }
    const stex = ownTex(new THREE.CanvasTexture(tc)); stex.wrapS = THREE.RepeatWrapping;
    const trails = smokeCols.map((col) => {
      const gt = new THREE.BufferGeometry(), P = new Float32Array(NP * 6), C = new Float32Array(NP * 8), U = new Float32Array(NP * 4), I = [];
      for (let k = 0; k < NP; k++) { U[k * 4] = k * 0.15; U[k * 4 + 1] = 0; U[k * 4 + 2] = k * 0.15; U[k * 4 + 3] = 1; if (k) { const a = (k - 1) * 2; I.push(a, a + 1, a + 3, a, a + 3, a + 2); } }
      gt.setAttribute('position', new THREE.BufferAttribute(P, 3).setUsage(THREE.DynamicDrawUsage)); gt.setAttribute('color', new THREE.BufferAttribute(C, 4).setUsage(THREE.DynamicDrawUsage));
      gt.setAttribute('uv', new THREE.BufferAttribute(U, 2)); gt.setIndex(I); gt.setDrawRange(0, 0); gt.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
      const m = new THREE.Mesh(gt, new THREE.MeshBasicMaterial({ map: stex, vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide }));
      m.frustumCulled = false; m.renderOrder = 4; m.matrixAutoUpdate = false; m.name = 'jet smoke'; root.add(m);
      return { m, col, s: [], P, C };
    });
    return { heli, rotor, tail, X, J, jets, trails, on: false, fly: null, flyDone: false, t: 0, news: null, nNews: 0, v3: new THREE.Vector3(),
      go: false, t0: -1 };
  }
  function rbAirStep(A, t, car) {
    const raw = t - A.t, dt = clamp(raw, 0, 0.25); A.t = t;
    if (!car) {   // no car to follow (World.update(W, 0, null): the scenery's pose at time 0, as the world test takes it): nothing in the air
      A.go = false; A.t0 = -1; A.heli.visible = A.on = false; A.fly = null; A.flyDone = false;
      for (const m of A.jets) { m.visible = false; m.position.set(0, 0, 0); m.rotation.set(0, 0, 0); }
      for (const tr of A.trails) { tr.s.length = 0; tr.P.fill(0); tr.C.fill(0); tr.m.geometry.setDrawRange(0, 0); tr.m.visible = false; }
      return;
    }
    const cam = typeof Render !== 'undefined' && Render.camera && Render.camera.isCamera ? Render.camera : null;
    /* the jets: asked for by game.js (A.go) as the race is set up; the smoke hangs on, drifting and spreading, for ~20 s, and never where the camera flies */
    const J = A.J, R = RB_JET;
    if (A.go) { A.go = false; A.t0 = t; for (const tr of A.trails) tr.s.length = 0; }
    if (A.t0 >= 0) {
      const tt = t - A.t0, d = R.d0 + R.v * tt, climb = Math.max(0, d - 380) * 0.35, bank = Math.sin(tt * 0.7) * 0.03;
      const cx = J.x + J.ux * d, cz = J.z + J.uz * d, cy = J.y + R.y + climb, fly = d < R.d1;
      A.jets.forEach((m, k) => {
        const o = (k - 1) * R.dx, back = k === 1 ? 0 : 6;   // (a V: the outer two a little behind)
        m.visible = fly; m.position.set(cx + J.nx * o - J.ux * back, cy + (k === 1 ? 0.8 : 0), cz + J.nz * o - J.uz * back);
        m.rotation.set(bank, -Math.atan2(J.uz, J.ux), Math.atan2(climb > 0 ? 0.35 : 0, 1));
        const tr = A.trails[k], last = tr.s[tr.s.length - 1];
        if (fly && d > R.smoke[0] && d < R.smoke[1] && (!last || t - last[3] >= 0.1)) { tr.s.push([m.position.x - J.ux * 6.3, m.position.y + 0.1, m.position.z - J.uz * 6.3, t]); if (tr.s.length > 120) tr.s.shift(); }
      });
      if (tt > 60) A.t0 = -1;
    }
    for (const tr of A.trails) {   // the ribbons, turned to the camera
      const n = tr.s.length, g = tr.m.geometry, P = tr.P, C = tr.C;
      tr.m.visible = n > 1 && t - tr.s[n - 1][3] < 22;   // (gone once the last of it has faded)
      if (!tr.m.visible) continue;   // (and then nothing to turn till the next fly-past: not every frame of the race)
      for (let k = 0; k < n; k++) {
        const s = tr.s[k], age = t - s[3], x = s[0] + RB_WIND[0] * 0.35 * age, y = s[1] - 0.12 * age, z = s[2] + RB_WIND[1] * 0.35 * age;
        const q = tr.s[Math.min(n - 1, k + 1)], p0 = tr.s[Math.max(0, k - 1)], tx = q[0] - p0[0], ty = q[1] - p0[1], tz = q[2] - p0[2];
        let vx = cam ? cam.position.x - x : 0, vy = cam ? cam.position.y - y : 1, vz = cam ? cam.position.z - z : 0;
        let sx = ty * vz - tz * vy, sy = tz * vx - tx * vz, sz = tx * vy - ty * vx; const sl = Math.hypot(sx, sy, sz) || 1, w = (1.6 + 0.55 * age) / sl; sx *= w; sy *= w; sz *= w;
        P[k * 6] = x - sx; P[k * 6 + 1] = y - sy; P[k * 6 + 2] = z - sz; P[k * 6 + 3] = x + sx; P[k * 6 + 4] = y + sy; P[k * 6 + 5] = z + sz;
        const dc = cam ? Math.hypot(cam.position.x - x, cam.position.y - y, cam.position.z - z) : 1e3;   // (the phone's chase camera flies at the smoke's height: none right at it)
        const a = clamp(1 - age / 22, 0, 1) * clamp(age * 3, 0.35, 1) * 0.85 * clamp((dc - 30) / 50, 0, 1);
        for (const o of [0, 4]) { C[k * 8 + o] = tr.col[0]; C[k * 8 + o + 1] = tr.col[1]; C[k * 8 + o + 2] = tr.col[2]; C[k * 8 + o + 3] = a; }
      }
      g.setDrawRange(0, Math.max(0, n - 1) * 6); g.attributes.position.needsUpdate = true; g.attributes.color.needsUpdate = true;
    }
    /* the helicopter: once a race, when the player's car comes down the straight for the second time; timed (as Pikes Peak's fly-over) to be over
       the road A m in front of the car at height H, both chosen for the camera in use: in the frame, clear of the car */
    const m = A.heli, p = m.position, e = (k) => 1 - Math.exp(-dt * k), X = A.X;
    if (!car || !car.isPlayer) { m.visible = A.on = false; A.fly = null; A.flyDone = false; return; }
    const Ln = T.len, sq = car.q && car.q.i >= 0 ? car.q.s : T.query(car.x, car.z, -1, {}).s, d0 = ((sq - T.startS) % Ln + Ln) % Ln, d = d0 > Ln / 2 ? d0 - Ln : d0, ay = car.roadY || 0;
    if (car.dist < Ln * 0.5) { A.fly = null; A.flyDone = false; }   // (a new race)
    if (!A.finOnly && !A.fly && !A.flyDone && car.dist > Ln * 0.5 && d > -240 && d < -110) { A.fly = { x: -1, A: 25, H: 11, gy: -1e9, d0: d }; A.news = { key: 'heliRb', n: ++A.nNews }; }
    const F = A.fly, prevX = p.x, prevZ = p.z, wasOn = A.on; let on = false;
    if (F) {
      if (cam) {
        const kF = 1 / Math.tan(cam.fov / 2 * Math.PI / 180);
        const proj = (x, y, z, dx, dy, dz) => { const v = A.v3.set(x - dx, y - dy, z - dz).applyMatrix4(cam.matrixWorldInverse); if (v.z > -1) return null; const dd = -v.z; v.applyMatrix4(cam.projectionMatrix); return [v.x * cam.aspect, v.y, dd]; };
        let best = null, bs = -1e9;
        for (const Aa of [40, 32, 25, 19, 14]) for (const H of [22, 16, 11, 8, 6]) {   // (as high and as far as the frame allows: small on the screen)
          const j = T.idx(sAtS(X.d - Aa)), ex = T.px[j] - car.x, ez = T.pz[j] - car.z, ey = T.hy[j] - ay, h = proj(X.x, X.y + H + 1.2, X.z, ex, ey, ez), c = proj(T.px[j], T.hy[j] + 0.7, T.pz[j], ex, ey, ez);
          if (!h || !c) continue;
          const rr = 6.5 * kF / h[2], sep = Math.hypot(h[0] - c[0], h[1] - c[1]) - rr - 2 * kF / c[2];
          if (Math.abs(h[0]) > cam.aspect - rr * 0.6 || Math.abs(h[1]) > 0.86 - rr * 0.6 || sep < 0.18) continue;
          const sc = Math.min(sep, 0.5) + 0.016 * H + 0.006 * Aa;
          if (sc > bs) { bs = sc; best = [Aa, H]; }
        }
        if (best) { const k = F.x < -0.7 ? 1 : e(1.5); F.A += (best[0] - F.A) * k; F.H += (best[1] - F.H) * k; }
      }
      // in by the car's progress (over the road when the car is A m short of it, whatever its speed), then away at ~0.3 a second
      if (F.x < 0) F.x = Math.max(F.x, -1 + clamp((d - F.d0) / Math.max(20, X.d - F.A - F.d0), 0, 1) ** 1.2); else F.x += 0.3 * dt;
      if (F.x < 0 && d > X.d - F.A) F.x = 0;
      if (F.x >= 1) { A.fly = null; A.flyDone = true; }
      else {
        const x = F.x, u = 105 * (0.45 * x + 0.55 * x * x * x), a = 16 * x, hx = X.x + X.nx * u + X.tx * a, hz = X.z + X.nz * u + X.tz * a;
        const du = 105 * (0.45 + 1.65 * x * x), vx = X.nx * du + X.tx * 16, vz = X.nz * du + X.tz * 16, vl = Math.hypot(vx, vz);
        let gy = -1e9; for (const Ls of [0, 10, 20]) gy = Math.max(gy, nrGround(hx + vx / vl * Ls, hz + vz / vl * Ls));
        F.gy = F.gy < -1e8 ? gy : F.gy + (gy - F.gy) * e(gy > F.gy ? 4 : 2.5);
        p.set(hx, Math.max(X.y + F.H * (1 + 0.7 * x * x), F.gy + 10) + 0.3 * Math.sin(t * 0.9), hz); on = true;
      }
    }
    if (A.finOnly && car.finished) {   // (Rio: no pass over the track; the helicopter comes once the player is over the line, and hangs over the finish)
      if (A.fin == null) A.fin = t;
      const k = sstep(0, 9, t - A.fin), Hh = A.H0 || (A.H0 = { i: T.idx(sAtS(60)) }), j = Hh.i, o = -14 - 260 * (1 - k), w = 0.6 * Math.sin(t * 0.21);
      const hx = T.px[j] + T.nx[j] * o + T.tx[j] * (40 * (1 - k) + 6 * w), hz = T.pz[j] + T.nz[j] * o + T.tz[j] * (40 * (1 - k) + 6 * w);
      p.set(hx, T.hy[j] + 26 + 34 * (1 - k) + 0.4 * Math.sin(t * 0.9), hz); on = true;
    } else if (A.finOnly) A.fin = null;
    m.visible = A.on = on;
    if (!on) return;
    // attitude: nose along its flight, banked into the turn, the nose down with speed
    if (!wasOn) { A.yaw = Math.atan2(car.z - p.z, car.x - p.x); A.vx = A.vz = A.ac = A.al = 0; }
    else if (dt > 1e-4) { const vx = (p.x - prevX) / dt, vz = (p.z - prevZ) / dt, c = Math.cos(A.yaw), sn = Math.sin(A.yaw), dvx = (vx - A.vx) / dt, dvz = (vz - A.vz) / dt, k = e(3);
      A.ac += (dvx * c + dvz * sn - A.ac) * e(2); A.al += (dvz * c - dvx * sn - A.al) * e(2); A.vx += (vx - A.vx) * k; A.vz += (vz - A.vz) * k; }
    const sp = Math.hypot(A.vx, A.vz), wv = sstep(2, 9, sp), lx = car.x - p.x, lz = car.z - p.z, ll = Math.hypot(lx, lz) || 1, wrap = (a) => a - TAU * Math.round(a / TAU);
    A.yaw += wrap(Math.atan2(lerp(lz / ll, A.vz / (sp || 1), wv), lerp(lx / ll, A.vx / (sp || 1), wv)) - A.yaw) * e(1.6);
    m.rotation.set(clamp(A.al * 0.035, -0.35, 0.35), -A.yaw, -clamp(0.004 * sp + 0.02 * A.ac, -0.12, 0.25));
    A.rotor.rotation.y = (t * 41) % TAU; A.tail.rotation.z = (t * 73) % TAU;
  }
  const sAtS = (d) => (((T.startS + d) % T.len) + T.len) % T.len;   // (metres from the start line -> s)
  /* ---- the Styria circuit's podium on the pit building's roof terrace, under the wing-shaped canopy, facing the straight (built by buildRbring,
     shown by game.js after the race: show(colours of the first three), step() from World.update, hide()): three steps, the first three in
     their cars' colours (the winner with the cup over the head, the others spraying champagne from ~2 s on, jumping), orange smoke either side,
     and the camera for it (shot: from the straight, a long lens) ---- */
  function rbPodium(root, at, uTime) {
    const { x: cx, z: cz, y: cy, tx, tz, nx, nz } = at, fx = -nx, fz = -nz;   // f: the way they face (to the straight); t: along it
    const place = (g, u, v) => {   // local -> world (local: x to the viewer's right = -t, y up, z towards the viewer = f; u: along the straight, v: towards it)
      const a = g.attributes.position.array, nn = g.attributes.normal.array;
      for (let k = 0; k < a.length; k += 3) { const lx = a[k], ly = a[k + 1], lz = a[k + 2]; a[k] = cx + tx * (u - lx) + fx * (lz + v); a[k + 1] = cy + ly; a[k + 2] = cz + tz * (u - lx) + fz * (lz + v);
        const ax = nn[k], az = nn[k + 2]; nn[k] = -tx * ax + fx * az; nn[k + 2] = -tz * ax + fz * az; }
      g.computeBoundingSphere(); return g; };
    const prism = (g, a, b, r, col) => {   // a square bar between two points
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), t = d.map(v => v / l), h = Math.abs(t[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
      let u = [t[1] * h[2] - t[2] * h[1], t[2] * h[0] - t[0] * h[2], t[0] * h[1] - t[1] * h[0]]; const ul = Math.hypot(...u); u = u.map(v => v / ul);
      const w = [t[1] * u[2] - t[2] * u[1], t[2] * u[0] - t[0] * u[2], t[0] * u[1] - t[1] * u[0]], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
      const c = (p, i) => { const an = i * Math.PI / 2 + Math.PI / 4, cs = Math.cos(an) * r, sn = Math.sin(an) * r; return [p[0] + u[0] * cs + w[0] * sn, p[1] + u[1] * cs + w[1] * sn, p[2] + u[2] * cs + w[2] * sn]; };
      for (let i = 0; i < 4; i++) g.quadO(c(a, i), c(a, i + 1), c(b, i + 1), c(b, i), col, m);
      g.quadO(c(b, 0), c(b, 1), c(b, 2), c(b, 3), col, m); };
    const SUIT = [1, 0, 1], SK = [0.86, 0.67, 0.53], DK = [0.12, 0.12, 0.14], GOLD = [0.98, 0.78, 0.25], BOT = [0.1, 0.3, 0.16];
    const figure = (k) => {   // a driver in race overalls (SUIT: the car's colour, set by show) with a cap; 0 the winner (the cup up), 1 / 2 a bottle
      const g = new GB();
      for (const sd of [-1, 1]) prism(g, [sd * 0.11, 0, 0], [sd * 0.11, 0.88, 0], 0.085, SUIT);
      box(g, 0, 0.86, 0, 0.44, 0.62, 0.26, 0, SUIT); box(g, 0, 1.48, 0, 0.12, 0.08, 0.12, 0, SK); box(g, 0, 1.54, 0, 0.22, 0.25, 0.22, 0, SK, DK);
      box(g, 0, 1.76, 0.02, 0.24, 0.07, 0.3, 0, DK);   // cap
      if (k === 0) { for (const sd of [-1, 1]) prism(g, [sd * 0.24, 1.42, 0], [sd * 0.13, 2.02, 0.06], 0.06, SUIT);
        cyl(g, 0, 2.02, 0.06, 0.07, 0.16, 8, GOLD); cyl(g, 0, 2.18, 0.06, 0.06, 0.18, 8, GOLD, null, 0.16); cyl(g, 0, 2.36, 0.06, 0.16, 0.05, 10, GOLD, GOLD); }   // the cup
      else { prism(g, [0.24, 1.42, 0], [0.34, 1.78, 0.34], 0.06, SUIT); prism(g, [-0.24, 1.42, 0], [-0.3, 0.95, 0.08], 0.06, SUIT);
        prism(g, [0.34, 1.76, 0.32], [0.4, 1.98, 0.6], 0.045, BOT); }   // the bottle, up and out
      const geo = g.geometry(), C = geo.attributes.color.array, suit = [];
      for (let q = 0; q < C.length; q += 3) if (C[q] === 1 && C[q + 1] === 0 && C[q + 2] === 1) suit.push(q);
      return { geo, suit };
    };
    // the steps (2nd on the viewer's left, 1st in the middle, 3rd on the right), a navy backdrop, the cup's plinth
    const NV = [0.12, 0.16, 0.32], WH = [0.94, 0.94, 0.95], STEP = [[0, 0.6], [1.9, 0.45], [-1.9, 0.3]];   // [u, height]: 1st, 2nd, 3rd
    const steps = new THREE.Group(), mat = new THREE.MeshLambertMaterial({ vertexColors: true });
    STEP.forEach(([u, h]) => { const gs = new GB(); box(gs, 0, 0, 0, 1.7, h, 1.4, 0, NV, WH); box(gs, 0, h - 0.004, 0.69, 0.5, 0.02, 0.02, 0, [0.86, 0.12, 0.16]); const m = new THREE.Mesh(place(gs.geometry(), u, 0), mat); m.castShadow = m.receiveShadow = true; steps.add(m); });
    { const gb = new GB(); box(gb, 0, 0, 0, 7.2, 3.1, 0.12, 0, NV, NV); const m = new THREE.Mesh(place(gb.geometry(), 0, -1.1), mat); m.receiveShadow = true; steps.add(m); }   // the backdrop
    root.add(steps);
    const figs = [0, 1, 2].map((k) => { const f = figure(k), m = new THREE.Mesh(place(f.geo, STEP[k][0], 0), mat); m.castShadow = true; m.visible = false; m.position.y = STEP[k][1]; root.add(m);
      m.userData.stoji = [cx + tx * STEP[k][0], cy + STEP[k][1], cz + tz * STEP[k][0]];   // (on the steps: gone before a car is there, js/world-beg.js)
      return { m, suit: f.suit, k }; });
    // the champagne: foam from the two bottles, arcing over the winner and out towards the straight (as the smoke: animated in the shader)
    const spray = [], r = rng(1970);
    for (const k of [1, 2]) { const u = STEP[k][0] - 0.4, h = STEP[k][1] + 2.0, px = cx + tx * u + fx * 0.6, pz = cz + tz * u + fz * 0.6, py = cy + h;
      for (let n = 0; n < 60; n++) spray.push([px, py, pz, (k === 1 ? 1 : -1) * (1.2 + r() * 1.8), 1.2 + r() * 1.6, 1.6 + r() * 2.0, r()]); }   // (over the winner, under the canopy)
    const NS = spray.length, P = new Float32Array(NS * 12), C2 = new Float32Array(NS * 8), V = new Float32Array(NS * 16), I = [];
    spray.forEach(([x, y, z, vu, vy, vf, ph], q) => { const vx = -tx * vu + fx * vf, vz = -tz * vu + fz * vf;
      for (let v = 0; v < 4; v++) { const o = q * 4 + v; P.set([x, y, z], o * 3); C2.set([v & 1 ? 1 : -1, v & 2 ? 1 : -1], o * 2); V.set([vx, vy, vz, ph], o * 4); }
      const b = q * 4; I.push(b, b + 1, b + 3, b, b + 3, b + 2); });
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(P, 3)); sg.setAttribute('aC', new THREE.BufferAttribute(C2, 2)); sg.setAttribute('aV', new THREE.BufferAttribute(V, 4));
    sg.setIndex(I); sg.boundingSphere = new THREE.Sphere(new THREE.Vector3(cx, cy, cz), 40);
    const U = { uTime, uT0: { value: 0 } };
    const sm = new THREE.ShaderMaterial({ uniforms: THREE.UniformsUtils.merge([THREE.UniformsLib.fog]), transparent: true, depthWrite: false, fog: true, side: THREE.DoubleSide,
      vertexShader: ['uniform float uTime;', 'uniform float uT0;', 'attribute vec2 aC;', 'attribute vec4 aV;', 'varying vec2 vC;', 'varying float vA;', '#include <fog_pars_vertex>',
        'void main() {', '  float T = uTime - uT0 - 2.0, t = fract(T / 0.9 + aV.w) * 0.9;',   // (a puff lives 0.9 s, from 2 s after the start of the show)
        '  vec3 p = position + aV.xyz * t + vec3(0.0, -4.9 * t * t, 0.0);',
        '  vec4 mvPosition = modelViewMatrix * vec4(p, 1.0); float sz = 0.05 + 0.22 * t; mvPosition.xy += aC * sz;',
        '  gl_Position = projectionMatrix * mvPosition; vC = aC; vA = T > 0.0 ? (1.0 - t / 0.9) * 0.9 : 0.0;', '  #include <fog_vertex>', '}'].join('\n'),
      fragmentShader: ['varying vec2 vC;', 'varying float vA;', '#include <fog_pars_fragment>', 'void main() { float r = dot(vC, vC); if (r > 1.0 || vA <= 0.0) discard; gl_FragColor = vec4(1.0, 0.98, 0.9, vA * (1.0 - r));', '  #include <fog_fragment>', '}'].join('\n') });
    sm.uniforms.uTime = U.uTime; sm.uniforms.uT0 = U.uT0;
    const sprayM = new THREE.Mesh(sg, sm); sprayM.visible = false; sprayM.renderOrder = 5; sprayM.matrixAutoUpdate = false; sprayM.name = 'champagne'; root.add(sprayM);
    // the camera: on the straight, 2 m out from its middle towards the pits, 10.5 m up, looking at the winner's head (a long lens)
    const shot = { px: cx + fx * 27, py: cy + 1.4, pz: cz + fz * 27, tx: cx, ty: cy + 1.7, tz: cz, fov: 24, fogD: 70 };   // (over the railing, under the canopy's edge)
    const P0 = { figs, sprayM, U, shot, on: false, req: false, t0: 0, smoke: null,
      show(cols) { figs.forEach((f) => { const col = cols[f.k] || [0.8, 0.8, 0.8], A = f.m.geometry.attributes.color; for (const q of f.suit) { A.array[q] = col[0]; A.array[q + 1] = col[1]; A.array[q + 2] = col[2]; } A.needsUpdate = true; f.m.visible = true; });
        sprayM.visible = true; if (P0.smoke) P0.smoke.visible = true; P0.on = true; P0.req = true; },
      hide() { figs.forEach(f => { f.m.visible = false; }); sprayM.visible = false; if (P0.smoke) P0.smoke.visible = false; P0.on = false; },
      step(t) { if (!P0.on) return; if (P0.req) { P0.req = false; P0.t0 = t; U.uT0.value = t % 1000; }
        const tt = t - P0.t0; figs.forEach((f) => { f.m.position.y = STEP[f.k][1] + Math.max(0, Math.sin((tt + f.k * 0.37) * 7.5)) * (f.k === 0 ? 0.22 : 0.12) * sstep(0.3, 1.2, tt); }); } };
    return P0;
  }
  // the verge's cross-section beyond the road edge ([offset, height above the road]), lifted onto the ground where it rises: the road ribbons
  // and the knocked props' floor (rbringProps) use the same rows
  // (dno: how far below the road the last row may lie at the most. The frozen tracks keep the -0.4 m (T.robDno unset), so the ribbon's end hangs in
  // the air where the ground falls away; the others follow the ground down, an embankment's face under the fence: T.robDno, set by buildRbring.
  // The props' floor passes -0.4 itself: what a knocked post lands on is the same as before)
  // the outer edge of a run-off with LK.roMehko (m), the drawing only: each end runs out over nT samples as in roTaper, then the line is evened
  // out over R samples each way, so it neither breaks where it meets the barrier's line nor starts with a corner (the end begins R samples later
  // for that); never nearer the barrier than 0.7 m. For the shared builder and for a track's own marks on the run-off (Lusail)
  API.roRob = (flag, bar, inn, nT, R) => {
    const N = flag.length, a = new Float32Array(N), out = new Float32Array(N), W = (i) => ((i % N) + N) % N;
    for (let i = 0; i < N; i++) { let k = 0; if (flag[i]) { k = 1; while (k < nT + R && flag[W(i + k)] && flag[W(i - k)]) k++; } a[i] = lerp(inn, Math.max(inn, bar[i] - 0.7), sstep(0, 1, Math.max(0, k - R) / nT)); }
    for (let i = 0; i < N; i++) { let s = 0, g = 0; for (let q = -R; q <= R; q++) { const v = R + 1 - Math.abs(q); s += v * a[W(i + q)]; g += v; } out[i] = flag[i] ? Math.max(inn, Math.min(s / g, bar[i] - 0.7)) : inn; }
    return out;
  };
  function rbVerge(i, side, dno = T.robDno == null ? -0.4 : T.robDno) {
    const w = T.w, bar = side > 0 ? T.br[i] : T.bl[i], y = T.hy[i], bk = T.bank ? (q) => nrBankY(i, q) : () => 0, lift = (o, h) => { const q = side * o; return [o, Math.max(h, nrGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) + 0.06 - y - bk(q))]; };   // (bk: a banked corner's tilt, Zandvoort: the rows are above the banked surface, Pt adds it)
    return [[w, 0.0], [w + 1.2, -0.04], lift(Math.max(w + 1.8, bar - 0.4), -0.1), lift(bar + 0.8, -0.16), lift(bar + (T.robRe && dno < -9 ? T.robRe(i, side) : 3.2), dno)];   // (robRe: a track's own reach of the last row, where another leg's barrier stands closer; js/world-batangas.js)
  }
  // knockable props: posts every 95-130 m and tyre walls at the corner exits, on level verge only; not on the grid and the pit straight, not
  // on the run-offs (their tarmac is drawn above the verge), nor where the pit lane leaves and joins
  function rbringProps(out, skip, per) {
    out.propR = 150;
    out.propFloor = T.bank ? propFloorTable(null, (i, side) => rbVerge(i, side, -0.4).map(([o, h]) => [o, h + nrBankY(i, side * o)]), { cap: (i, side, o) => 0.3 + Math.max(0, nrBankY(i, side * o)) })   // (a banked corner: the floor rides with it, as the Karussell's)
      : propFloorTable(null, (i, side) => rbVerge(i, side, -0.4));
    return out.propStats = roadsideProps(out.props, { post: per ? [150, 200] : [95, 130], postEdge: [1.6, 2.2], exits: per ? 0 : 8, apexes: per ? 0 : 2, wallEdge: [1.6, 2.2], stacks: [5, 7], rows2: 0.3,   // (per: the period look, no tyre stacks)
      floor: out.propFloor, skip: (i, side) => skip(i, side) || !!(T.gravW ? T.gravW[side > 0 ? 1 : 0][i] : side > 0 ? T.gravR[i] : T.gravL[i]) });
  }

  function* buildRbring(scene, tex, opts) {   // (a generator: it pauses (yield) between its parts, World.begin/step; a wrapper on its world: API.extThen)
    const R = rng(4318), N = T.N, w = T.w, ds = T.ds, dens = opts.density || 1, sStart = T.startS, def = T.def, L = T.len;
    if (!def.test && !def.pending) T.robDno = -99;   // (rbVerge and the barriers follow the ground; the frozen tracks stay as they are)
    const root = new THREE.Group(); scene.add(root);
    const out = { root, dyn: {}, groundH: nrGround, camFloor: nrGround, props: [], farClip: true, ownTex: [], ownMarks: true };   // (ownMarks: its decals paint the tyre marks)
    const ownTex = (t) => { out.ownTex.push(t); return t; };
    const dS = (s) => { let d = s - sStart; d = ((d % L) + L) % L; return d > L / 2 ? d - L : d; };   // metres from the start line (-L/2 .. L/2)
    const sAt = (d) => (((sStart + d) % L) + L) % L;
    const hyS = (s) => T.elevAt(wrapS(s)).y;
    const PD = def.pit, PB = def.pitBuilding || [-230, 70];
    const PSD = PD && PD[0] < 0 ? -1 : 1;   // (the pit lane's side: Styria right, Bathurst left: def.pit[0] < 0)
    const LK = RB_LOOK[THEME] || RB_LOOK.rbring, AT = LK.at, BAN = LK.ban, PER = !!LK.period; out.wearCell = LK.wearCell; out.krpaTon = LK.krpaTon;   // (wearCell, krpaTon: js/world.js, roadWear)
    // the tyre marks out of the corners (Odločitve, »realizem-gumi«, option 2 since 5. 12.): on by default, ?gumi=0 off, ?gumi=1 the exits alone; off on frozen tracks, on ice and on the 1930s' tracks
    const GUMI = def.test || def.pending || def.ice || PER ? 0 : (() => { try { const g = new URLSearchParams(location.search).get('gumi'); return g === '0' ? 0 : g === '1' ? 1 : 2; } catch (_) { return 2; } })();   // (Styria's, Bathurst's or Crystal Palace's own touches; PER: the 1930s)
    const CKF = LK.ck || 1;   // (the chunks of the road, its run-offs and the scenery CKF times as big: fewer draws where much of a short circuit is in view at once, Silkeborg)
    const XRB = THEME === 'bathurst' || def.pending || def.test ? RB : LRB;   // (the road's, the barriers' and the verges' ribbons thinned where they run straight; Bathurst and the frozen tracks as they were)
    nrPrep();
    const P = API.NR, G = P.G;
    // the winter of the North (LK.zima: Silkeborg; Kågeröd has its own, js/world-kagerod.js; docs/proge-po-drzavah.md, »Sever v snegu«): the world built again for it (out.season,
    // out.paintFor): the land, the verges and the sand traps under snow, ploughed banks before the barriers; the tarmac cleared (the driving
    // as on any winter tarmac). thin 0..1: how much dry grass shows through the snow; bank: the banks' height, m.
    // The colours are ones the render's winter leaves as they are (pale: seasonCol)
    const ZI = opts.season === 'winter' && LK.zima ? Object.assign({ thin: 0, bank: [0.45, 0.9] }, LK.zima) : null;
    if (LK.zima) { out.season = ZI ? 'rb-winter' : 'rb-other'; out.paintFor = (s) => (s === 'winter' ? 'rb-winter' : 'rb-other'); }
    const snowC = (x, z, c) => {   // the snow at (x, z) into c: white, a little blue in the hollows of the drifts; dry grass through it where it is thin
      const v = 0.975 + (P.n3(x * 0.33 + 17, z * 0.33 - 9) - 0.5) * 0.07, g = ZI.thin ? ZI.thin * sstep(0.46, 0.7, P.n3(x * 0.9 + 33, z * 0.9 + 5)) * (0.55 + 0.45 * P.n5(x * 2.3, z * 2.3 + 40)) : 0;
      c[0] = lerp(v, 0.84, g); c[1] = lerp(v * 1.005, 0.77, g); c[2] = lerp(v * 1.03, 0.58, g); return c;
    };
    P.seC = ZI ? [1, 1, 1.02] : LK.seC;   // built-up land (car parks on grass, service areas): dry, trampled grass
    P.colMod = ZI ? snowC : LK.colMod(P, def.id === 'rbring');   // the open land's own colours
    yield;
    // the pit complex on level ground: the terrain right of the straight (lane, apron, pit building, paddock) pulled to the road's height
    // (the straight is straight here: a point is projected on the chord between its two ends); none without pits
    P.pad = (x, z, h) => h;
    if (PD && !LK.pitBox) {
      const PP = def.pitPad || PB, a = atS(sAt(PP[0] - 60), 0), b = atS(sAt(PP[1] + 60), 0), sa = sAt(PP[0] - 60);   // (pitPad: where the level ground is, if not under the pit building only)
      const ux = b[0] - a[0], uz = b[1] - a[1], Lp = Math.hypot(ux, uz), tx = ux / Lp, tz = uz / Lp, nx = -tz, nz = tx;
      P.pad = (x, z, h) => { const al = (x - a[0]) * tx + (z - a[1]) * tz, lat = (x - a[0]) * nx + (z - a[1]) * nz;
        if (al < -40 || al > Lp + 40 || lat < 11.5 || lat > 125) return h;
        const f = Math.min(sstep(-40, 0, al), sstep(Lp + 40, Lp, al), sstep(11.5, 15, lat), sstep(125, 100, lat)); if (!(f > 0)) return h;
        return lerp(h, hyS(sa + clamp(al, 0, Lp)) - 0.14, f); };
    }
    if (LK.pitBox) {   // Bathurst: the ground of the pit lane and the pit building level with the straight, on its side
      const [q0, q1, sd] = LK.pitBox, a = atS(sAt(q0 - 10), 0), b = atS(sAt(q1 + 10), 0), sa = sAt(q0 - 10);
      const ux = b[0] - a[0], uz = b[1] - a[1], Lp = Math.hypot(ux, uz), tx = ux / Lp, tz = uz / Lp, nx = -tz * sd, nz = tx * sd;
      P.pad = (x, z, h) => { const al = (x - a[0]) * tx + (z - a[1]) * tz, lat = (x - a[0]) * nx + (z - a[1]) * nz;
        if (al < -30 || al > Lp + 30 || lat < 10.5 || lat > 70) return h;
        const f = Math.min(sstep(-30, 0, al), sstep(Lp + 30, Lp, al), sstep(10.5, 13, lat), sstep(70, 52, lat)); if (!(f > 0)) return h;
        return lerp(h, hyS(sa + clamp(al, 0, Lp)) - 0.14, f); };
    }
    if (LK.pad) P.pad = LK.pad(P.pad);   // (a world's own shaping of the ground round the circuit: Kågeröd's river bed)
    const PARK = LK.park && def.cp ? cpPrep(P) : null;   // (Crystal Palace: the lakes and the terrace walls cut into the ground)
    out.bounds = { minX: P.x0, maxX: P.x1, minZ: P.z0, maxZ: P.z1 };
    const matV = new THREE.MeshLambertMaterial({ vertexColors: true }); out.matV = matV;
    const excl = [], eh = new Map(), EHC = 64;   // tree exclusion circles (buildings, stands, crowds), hashed
    const exclPush = (x, z, r) => { const e = { x, z, r }; excl.push(e); for (let a = Math.floor((x - r) / EHC); a <= Math.floor((x + r) / EHC); a++) for (let b = Math.floor((z - r) / EHC); b <= Math.floor((z + r) / EHC); b++) { const k = a + ',' + b; let Lc = eh.get(k); if (!Lc) eh.set(k, Lc = []); Lc.push(e); } };
    const excluded = (x, z) => { const Lc = eh.get(Math.floor(x / EHC) + ',' + Math.floor(z / EHC)); if (!Lc) return false; for (let k = 0; k < Lc.length; k++) { const e = Lc[k], dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };

    yield;
    /* ---- terrain tiles: which ones (they are built at the end, when the trees have darkened the ground under them) ---- */
    const gMat = new THREE.MeshLambertMaterial({ map: ownTex((LK.grass === 'bt' ? btGrassTex : nrGrassTex)(tex.grass.anisotropy)), vertexColors: true }), tiles = [];   // (the Nordschleife's meadow grass: no mowing stripes; the vertex colours make it Styrian; Bathurst: its own pasture)
    if (SLAMA[def.id]) gMat.userData.slama = SLAMA[def.id];   // (Render seasonCol: dry ground in autumn)
    if (LK.ground) LK.ground(gMat, ownTex);   // (Rio: its own patches in the ground's shader)
    for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) { const on = nrTileOn(ti, tj); if (!on) continue; if (on === 1) G.on[tj * G.ntx + ti] = 1; tiles.push(ti, tj, on); }

    yield;
    /* ---- road: asphalt, white edge lines, red and white kerbs (256 m chunks, culled; the grass verges out past the barriers at the end) ---- */
    const Pt = T.bank ? (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y + nrBankY(i, o), T.pz[i] + T.nz[i] * o]   // (a banked corner tilts the road, its kerbs, verges and barriers: Zandvoort)
      : (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    const aMat = new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true }); out.asphaltMat = aMat;
    const lMat = new THREE.MeshLambertMaterial({ vertexColors: true }), cMat = new THREE.MeshLambertMaterial({ map: LK.curbTex ? ownTex(LK.curbTex()) : tex.curb, vertexColors: true }); if (LK.curbTex) cMat.userData.robnik = true;   // (LK.curbTex: the kerbs' own colours, Pembrey's red and light blue per OSM; robnik: a kerb and no ground, js/world-prehod.js)
    const addM = (g, mat, cast) => { if (g.empty) return null; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.castShadow = !!cast; m.matrixAutoUpdate = false; root.add(m); return m; };
    const kerb = [new Uint8Array(N), new Uint8Array(N)];   // inside of every bend, outside in the tighter ones
    if (T.kerbLR) for (const h of [0, 1]) kerb[h].set(T.kerbLR[h]);   // (def.kerbs: where the map has them)
    else if (T.curbS) { kerb[0].set(T.curbS[0]); kerb[1].set(T.curbS[1]); } else   // (def.curbAt: the kerbs on the map's sides, Pembrey)
    for (let i = 0; i < N; i++) if (T.curb[i]) { const k = T.k[i]; for (const side of [-1, 1]) { const inside = side * k > 0; if (inside || Math.abs(k) > 1 / 70) kerb[side > 0 ? 1 : 0][i] = 1; } }
    if (LK.kerbMin) for (const K of kerb) { let i0 = 0; while (i0 < N && K[i0]) i0++;   // (LK.kerbMin, m: no scrap of a kerb shorter than this is drawn, where a bend's sense flips at its start; the picture only, Core's T.curb is as it was)
      for (let q = 1, n = 0; q <= N; q++) { const i = (i0 + q) % N; if (K[i]) { n++; continue; } if (n && n * ds < LK.kerbMin) for (let t = 1; t <= n; t++) K[(i - t + N) % N] = 0; n = 0; } }
    pitKerbs(kerb);   // (none on the pit lane's side where it joins the circuit)
    // a road of tarmac and gravel (def.surf: Kildare's rallycross): its gravel (Core's sf 5) drawn as gravel (js/world.js's makadam: the
    // driven line darker and browner, the loose stones paler, a berm at the edges), no lines on it, no kerbs (Core) and no marks (below)
    const SFG = T.sf ? T.sf.map(v => (v === 5 ? 1 : 0)) : null;
    const gvMat = SFG ? new THREE.MeshPhongMaterial({ map: tex.makadam, bumpMap: tex.makadamBump, bumpScale: 0.045, shininess: 7, specular: 0x1c1813, vertexColors: true }) : null;
    const shadeG = (i, o) => { const rl = T.rl[i], rut = Math.exp(-((o - rl) * (o - rl)) / 7.5), pat = 0.94 + 0.08 * Math.sin(i * 0.071 + o * 0.35) * Math.sin(i * 0.023 + 1.3) + 0.05 * Math.sin(i * 0.53 + o * 1.1);
      const k = pat * (1.05 - 0.3 * rut) * (1 + 0.07 * sstep(w - 1.6, w, Math.abs(o))); return [k * (1 + 0.05 * rut), k * (1 - 0.015 * rut), k * (1 - 0.08 * rut)]; };
    const CH = 128 * CKF, offs = [-w, -w * 2 / 3, -w / 3, 0, w / 3, w * 2 / 3, w], tileL = 8;
    // asphalt tone: resurfaced sections of 120-260 m (seams across the road), the rubbered racing line, darker still in the braking zones of the
    // slower corners (as on the Nordschleife; a top-category circuit is younger and more even)
    const secT = new Float32Array(N), brk = new Float32Array(N);
    for (let i0 = 0, k = 0; i0 < N; k++) { const n = PER ? 18 + Math.floor(crH(k, 3, 97) * 50) : 60 + Math.floor(crH(k, 3, 97) * 70), t = PER ? 0.9 + crH(k, 5, 97) * 0.15 : 0.94 + crH(k, 5, 97) * 0.09; for (let i = i0; i < Math.min(N, i0 + n); i++) secT[i] = t; i0 += n; }   // (the 1930s: tar macadam laid in shorter, more uneven stretches)
    for (const c of T.corners) if (c.sev >= 2) for (let k = -70; k <= 6; k++) { const i = (c.i0 + k + N) % N, f = k < -10 ? sstep(-70, -12, k) : sstep(6, -10, k); if (f > brk[i]) brk[i] = f; }
    if (GUMI > 1) for (const c of T.corners) if (c.sev >= 2) { const len = (c.i1 - c.i0 + N) % N, e = Math.round(40 / ds);   // (?gumi=2: the band darker through the corner and out of it as well, fading over 40 m)
      for (let k = 0; k <= len + e; k++) { const i = (c.i0 + k) % N, f = 0.8 * (k <= len ? 1 : 1 - sstep(len, len + e, k)); if (f > brk[i]) brk[i] = f; } }
    const shade = PER ? (i, o) => { const rl = (T.gl || T.rl)[i]; let k = (0.84 - (0.1 + 0.08 * brk[i]) * Math.exp(-((o - rl) * (o - rl)) / 5)) * secT[i]; if (Math.abs(o) > w * 0.6) k += 0.06 * sstep(w * 0.6, w, Math.abs(o)); return [k * 1.04, k, k * 0.92]; }   // (the 1930s: a warmer tar macadam, the racing line less rubbered, its edges paler where the cars seldom run and the dust settles)
      : (i, o) => { const rl = (T.gl || T.rl)[i]; let k = (0.85 - (0.16 + 0.12 * brk[i]) * Math.exp(-((o - rl) * (o - rl)) / 5)) * secT[i]; if (Math.abs(o) > w * 0.92) k -= 0.03; if (LK.road) k = LK.road(i, o, k); return [k, k, k * 1.02]; };   // (LK.road: Rio's worn asphalt)
    const MOW_D = LK.trees === 'rio' ? [0.05, 0.035, 0.045] : [0.22, 0.15, 0.18].map(v => v * (LK.mow || 1)), vg = LK.vg || (LK.trees === 'rio' ? [0.92, 0.95, 0.78] : [0.9, 0.99, 0.86]), vgD = vg.map((v, k) => v * (1 - MOW_D[k]));   // (Rio: the verge drier in the sun, the stripes fainter)   // the verge inside the barriers: mown, in stripes along the track (MOW_W m bands, dark and light in turn, from 1.2 m past the edge; the dark ones a deeper green)
    const MOW_W = 3, MOW_N = 6, MOW_B = LK.mowB ?? 5, MOW_O = 3.5, MOW_S = LK.mowStep || 1;   // (MOW_B: the darker bands, MOW_O m wide, on the lawns out past the barrier; LK.mowB, opt-in: another number of them, 0 on snow)
    const LN_G = LK.lineCh || 1; let glS = null;
    // LK.robKonec (opt-in, m: Pembrey): a kerb's ends run down to the road's surface and in to its edge over this length instead of being cut off
    // blunt at their full height and width; drawn only, the grip and the kerb's length as they were
    const robKonec = (pf, si, i) => {
      const K = kerb[si], n = Math.max(1, Math.round(LK.robKonec / ds)); let e = 0; while (e < n && K[(i + e + 1) % N] && K[(i - e - 1 + N) % N]) e++;
      if (e >= n) return; const t = e / n, u = Math.sqrt(t);
      for (const q of pf) { q[0] = lerp(w - 0.02 + (q[0] - w + 0.02) * 0.6, q[0], u); q[1] = lerp(0.031, q[1], t); }
    };
    const cwAt = (side, i) => LK.zidOsm ? clamp((side > 0 ? T.br : T.bl)[i] - w - 0.12, 0.3, T.curbW) : T.curbW;   // (LK.zidOsm: walls right beside the road, Bathurst: the kerb ends at the wall, not out behind it)
    for (let c0 = 0; c0 < N; c0 += CH) {
      const gr = new XRB(true), gl = LN_G > 1 && glS && (c0 / CH) % LN_G ? glS : new XRB(), gk = new XRB(true), gg = SFG ? new XRB(true) : null; glS = gl;   // (LK.lineCh: the lines of LN_G chunks in one draw)
      let pr = -1, pl = -1, pg = -1; const pk = [-1, -1];
      for (let ii = c0, ie = Math.min(c0 + CH, N); ii <= ie; ii++) {
        const i = ii % N, v = ii * ds / tileL;
        const gP = SFG && ii > c0 ? SFG[(ii - 1) % N] : -1, gN = SFG && ii < ie ? SFG[i] : -1, asp = !SFG || gP === 0 || gN === 0;   // (def.surf: the segments before and after this row, 1 on gravel; a row of asphalt for either on asphalt)
        if (asp) { const r = gr.row(offs.map(o => Pt(i, o, 0.02)), offs.map(o => shade(i, o)), offs.map(o => [(o + w) / tileL, v]));
          if (pr >= 0 && (!SFG || gP === 0)) gr.link(pr, r, 0, offs.length - 1); pr = r; } else pr = -1;
        if (gP === 1 || gN === 1) { const r = gg.row(offs.map(o => Pt(i, o, 0.02)), offs.map(o => shadeG(i, o)), offs.map(o => [(o + w) / 6, ii * ds / 6]));
          if (pg >= 0 && gP === 1) gg.link(pg, r, 0, offs.length - 1); pg = r; } else pg = -1;
        if (PER) {   // the 1930s: along each edge a strip of dust and loose grit over the road's edge and the verge, its grass edge ragged
          const ed = (sd) => { const q = ii * ds, j = 0.5 + 0.28 * Math.sin(q * 0.23 + sd * 2.1) + 0.14 * Math.sin(q * 0.71 + sd * 0.4) + (crH(i, sd, 41) - 0.5) * 0.22, v = 0.92 + crH(i, sd, 43) * 0.16;   // (j: how far the grit reaches, 0..1)
            const o0 = w - 0.1, o1 = w + 0.08, o2 = w + 0.2 + 0.25 * j, o3 = w + 0.32 + 0.45 * j, hv = (o) => -0.04 * Math.max(0, o - w) / 1.2 + 0.03;
            const C = [[0.42 * v, 0.41 * v, 0.38 * v], [0.54 * v, 0.51 * v, 0.45 * v], [0.5 * v, 0.48 * v, 0.4 * v], [0.4 * v, 0.44 * v, 0.29 * v]], O = [o0, o1, o2, o3];
            return { p: O.map(o => Pt(i, sd * o, hv(o) + 0.004)), c: C }; };
          const L = ed(-1), R = ed(1), wl = [0.94, 0.94, 0.9], W = [Pt(i, -w + 0.2, 0.034), Pt(i, -w + 0.5, 0.034), Pt(i, w - 0.5, 0.034), Pt(i, w - 0.2, 0.034)];   // (the white edge lines inside it, as on the other circuits: the user's choice)
          const l = gl.row([...L.p.slice().reverse(), ...W, ...R.p], [...L.c.slice().reverse(), wl, wl, wl, wl, ...R.c]);
          if (pl >= 0) { gl.link(pl, l, 0, 3); gl.link(pl, l, 4, 5); gl.link(pl, l, 6, 7); gl.link(pl, l, 8, 11); } pl = l;
        } else if (asp) {
        const wl = [0.94, 0.94, 0.9], l = gl.row([Pt(i, -w + 0.2, 0.034), Pt(i, -w + 0.5, 0.034), Pt(i, w - 0.5, 0.034), Pt(i, w - 0.2, 0.034)], [wl, wl, wl, wl]);
        if (pl >= 0 && (!SFG || gP === 0)) { gl.link(pl, l, 0, 1); gl.link(pl, l, 2, 3); } pl = l; } else pl = -1;
        for (const side of [-1, 1]) {
          const si = side > 0 ? 1 : 0;
          if (kerb[si][i]) {   // red/white kerb in 1 m blocks: a sloped inner edge, a flat top, a low outer lip
            const cw = cwAt(side, i), pf = [[w - 0.02, 0.035], [w + 0.14, 0.078], [w + cw - 0.12, 0.085], [w + cw + 0.02, 0.03]], v = ii * ds / 2;
            if (LK.robKonec) robKonec(pf, si, i);
            const sh = [0.84, 1, 1, 0.78].map(k => [k, k, k]), us = [0, 0.1, 0.92, 1], o = side > 0 ? [0, 1, 2, 3] : [3, 2, 1, 0];
            const rk = gk.row(o.map(k => Pt(i, side * pf[k][0], pf[k][1])), o.map(k => sh[k]), o.map(k => [us[k], v]));
            if (pk[si] >= 0) gk.link(pk[si], rk, 0, 3); pk[si] = rk;
          } else pk[si] = -1;
        }
      }
      addM(gr, aMat); if (LN_G < 2 || (c0 / CH) % LN_G === LN_G - 1 || c0 + CH >= N) addM(gl, lMat); addM(gk, cMat); if (gg) addM(gg, gvMat);
    }
    yield;
    /* ---- run-offs: pale asphalt from the kerb (or the edge) to just before the barrier where the barrier stands far out (Core: T.gravL /
       gravR; with def.runoffTarmac the cars drive on asphalt there), tapering in and out; a green band along the track limit; with def.runoffGrass
       (Sepang) the verge's mown grass stays there, its gravel is def.gravelStrips' alone ---- */
    // (LK.pasGladek, Sakhir only: the asphalt runs out over LK.pasGladek m past its ends instead of one step, and the green band follows the
    // kerbs' line smoothed over the same length, so it neither jumps at a kerb's end nor stops with a blunt cut)
    const pasGladek = (rc, gb, side, flag, bar, kb, roC, grn) => {
      const R = Math.max(1, Math.round(LK.pasGladek / ds)), sm = (x) => x * x * (3 - 2 * x), f = new Float32Array(N), o = new Float32Array(N), wide = new Float32Array(N);
      for (let i = 0; i < N; i++) { let e = R + 1, k = 0; for (let q = -R; q <= R; q++) { const j = (i + q + N) % N; if (flag[j]) e = Math.min(e, Math.abs(q)); if (kb[j]) k = 1; } f[i] = sm(1 - Math.min(1, e / (R + 1))); wide[i] = k ? T.curbW : 0.05; }
      for (let i = 0; i < N; i++) { let a = 0; for (let q = -R; q <= R; q++) a += wide[(i + q + N) % N]; o[i] = w + a / (2 * R + 1); }
      const ton = (i, u) => LK.roTon(i, side, u).map((v, k) => v * roC[k]);   // (LK.roTon, with LK.pasGladek: the run-off's tone at sample i, at its inner (0) and outer (1) edge)
      const uvp = (p) => [p[0] / 8, -p[2] / 8], In = (i) => w + (kb[i] ? T.curbW : 0.05), Out = (i) => Math.max(In(i), lerp(In(i), bar[i] - 0.7, f[i]));
      for (let i = 0; i < N; i++) {
        const j = (i + 1) % N; if (f[i] <= 0 && f[j] <= 0) continue;
        const q0 = Math.min(In(i), In(j)), oi = Out(i), oj = Out(j), a = Pt(i, side * q0, 0.028), b = Pt(i, side * oi, 0.028), c = Pt(j, side * oj, 0.028), d = Pt(j, side * q0, 0.028);   // (q0: at a kerb's end the asphalt keeps to the white line; slanting out to the kerb's back it left a wedge of sand there)
        rc.get(a[0], a[2]).quadUp(a, b, c, d, LK.roTon ? [ton(i, 0), ton(i, 1), ton(j, 1), ton(j, 0)] : [roC, roC, roC, roC], [uvp(a), uvp(b), uvp(c), uvp(d)]);
        const g = (k, out) => { const c0 = o[k] + 1.55, h = 0.65 * f[k]; return [Math.min(out, c0 - h), Math.min(out, c0 + h)]; }, [i0, i1] = g(i, oi), [j0, j1] = g(j, oj);
        if (i1 > i0 || j1 > j0) gb.get(a[0], a[2]).quadUp(Pt(i, side * i0, 0.053), Pt(i, side * i1, 0.053), Pt(j, side * j1, 0.053), Pt(j, side * j0, 0.053), [grn, grn, grn, grn]);
      }
    };
    const roMat = new THREE.MeshLambertMaterial({ map: LK.gravel ? (ZI ? tex.makadam : tex.sand) : tex.asphalt, vertexColors: true });   // (LK.gravel: sand traps instead, Rio in the 1980s)
    if (!def.runoffGrass) {
      const rc = new Chunks(128 * CKF, true), gb = new Chunks(128 * CKF), roC = LK.gravel ? (ZI ? [1.12, 1.12, 1.12] : [0.84, 0.8, 0.7]) : [1.02, 1.02, 1.04], grn = LK.grn || [0.22, 0.55, 0.32];
      const mou = def.pitWall && T.pitJ ? T.pitJ() : null, mouS = mou ? (def.pit[0] < 0 ? -1 : 1) : 0, inMouth = (i) => { let d = i * T.ds - T.startS; d = ((d % T.len) + T.len) % T.len; if (d > T.len / 2) d -= T.len; return d > mou.a - 6 && d < mou.b; };   // (def.pitWall: the way in runs through the run-off, Bathurst: no green band across the lane)
      // LK.roTaper (Buriram), only the drawing (Core's flags and the grip stay): [the run-off's ends widen over this many metres instead of being cut
      // square across, the green band moves out round a kerb over this many metres instead of in one step]; the outer edge rides over the verge
      // where that rises onto the ground by the barrier (else a wedge of grass came through the asphalt)
      const roTaper = (flag, bar, side) => {
        const kb = kerb[side > 0 ? 1 : 0], nT = Math.max(1, Math.round(LK.roTaper[0] / ds)), nB = Math.max(1, Math.round(LK.roTaper[1] / ds)), out = new Float32Array(N), hO = new Float32Array(N).fill(0.028), inn = new Float32Array(N), band = new Float32Array(N), f = new Float32Array(N), own = LK.roMehko ? API.roRob(flag, bar, w + 0.15, nT, Math.round(LK.roMehko / ds)) : null;
        for (let i = 0; i < N; i++) {
          inn[i] = w + (kb[i] ? T.curbW : 0.05);
          let k = 0; if (flag[i]) { k = 1; while (k < nT && flag[(i + k) % N] && flag[(i - k + N) % N]) k++; }   // (samples to the nearer end)
          f[i] = k ? sstep(0, 1, k / nT) : 0; out[i] = own ? Math.max(inn[i] + 0.1, own[i]) : lerp(inn[i] + 0.1, bar[i] - 0.7, f[i]);
          let m = nB; for (let q = 0; q < nB; q++) if (kb[(i + q) % N] || kb[(i - q + N) % N]) { m = q; break; }   // (samples to the nearest kerb)
          band[i] = w + lerp(T.curbW, 0.05, sstep(0, 1, m / nB));
          if (k) { const pr = rbVerge(i, side), [o1, h1] = pr[1], [o2, h2] = pr[2]; hO[i] = Math.max(0.028, h1 + (h2 - h1) * clamp((out[i] - o1) / (o2 - o1), 0, 1) + 0.03); }
        }
        for (let q = 0; q < 2 * N; q++) { const i = q % N, j = (i + 1) % N, a = N - 1 - i, b = (a - 1 + N) % N; if (flag[j]) hO[j] = Math.max(hO[j], hO[i] - 0.012); if (flag[b]) hO[b] = Math.max(hO[b], hO[a] - 0.012); }   // (that rise eases in along the track)
        return { inn, out, hO, band, f };
      };
      const roSeg = (R, i, j, side) => {
        const q0 = Math.min(R.inn[i], R.inn[j]), a = Pt(i, side * q0, 0.028), b = Pt(i, side * R.out[i], R.hO[i]), c = Pt(j, side * R.out[j], R.hO[j]), d = Pt(j, side * q0, 0.028), uvp = (p) => [p[0] / 8, -p[2] / 8];   // (q0: up to the road's edge where the kerb ends, no bit of grass there)
        rc.get(a[0], a[2]).quadUp(a, b, c, d, [roC, roC, roC, roC], [uvp(a), uvp(b), uvp(c), uvp(d)]);
        if (LK.gravel) return;
        const e = (k, o) => side * Math.min(R.band[k] + o, Math.max(R.inn[k] + 0.1, R.out[k] - 0.3));   // (the band stays on the run-off's asphalt)
        const bp = (k, o) => { const q = e(k, o); return Pt(k, q, 0.034 + (R.hO[k] - 0.028) * clamp((Math.abs(q) - q0) / (R.out[k] - q0), 0, 1)); };   // (6 mm over the asphalt, also where that slopes)
        gb.get(a[0], a[2]).quadUp(bp(i, 0.9), bp(i, 2.2), bp(j, 2.2), bp(j, 0.9), [grn, grn, grn, grn]);
      };
      // (Styria: the asphalt's ends rounded, a soft S over RND samples (~26 m, as the paving machines lay it: the edge leaves the barrier and joins the track's edge without a corner) OUTSIDE the run-off: the drawn asphalt is full width over
      // every sample where Core's ground is the run-off's (the segment from a flagged sample to the next one too), the arc beyond it lies over
      // the verge; the drawing only, the ground the cars drive on is Core's as before; RND 0, every other track: the straight taper)
      const RND = def.id === 'rbring' ? Math.round(26 / ds) : 0, rnd = (flag, i) => { if (flag[i] || flag[(i - 1 + N) % N]) return 1; for (let k = 1; k < RND; k++) if (flag[(i + k) % N] || flag[(i - k - 1 + N) % N]) return 1 - sstep(0, RND, k); return 0; };
      const KON = Math.max(2, Math.round(9 / ds)), konec = (flag, i) => { let k = 0; while (k < KON && flag[(i + k) % N] && flag[(i - k + N) % N]) k++; return sstep(1, KON, k); };   // (K1299: the green band's width towards its ends, over 9 m as the gravel's, LK.prodKonec)
      for (const side of [-1, 1]) {
        const flag = side > 0 ? T.gravR : T.gravL, bar = side > 0 ? T.br : T.bl, RT = LK.roTaper ? roTaper(flag, bar, side) : null;
        if (LK.pasGladek) { pasGladek(rc, gb, side, flag, bar, kerb[side > 0 ? 1 : 0], roC, grn); continue; }
        const kb = kerb[side > 0 ? 1 : 0], gE = LK.gbEase ?? 12, gw = gE ? Math.max(1, Math.round(gE / ds)) : 0, ez = (i) => { let k = 0; for (let q = -gw; q <= gw; q++) k += kb[(i + q + N) % N] ? 1 : 0; return kb[i] ? T.curbW : Math.max(0.05, T.curbW * Math.min(1, 2 * k / (2 * gw + 1))); };   // (LK.gbEase, m, 12 unless the look says otherwise, 0: a step: the band swings round a kerb's end over this length, no step; never on the kerb)
        const rn = LK.roEnd ? Math.max(1, Math.round(LK.roEnd / ds)) : 0, reach = (i) => { if (flag[i]) return 1; for (let q = 1; q < rn; q++) if (flag[(i + q) % N] || flag[(i - q + N) % N]) return 1 - q / rn; return 0; };   // (LK.roEnd, m: the outer edge slants from the barrier to the track over this length past either end; colour only, the grip stays the flag's)
        for (let i = 0; i < N; i++) {
          if (RT) { const k = (i + 1) % N; if (flag[i] || flag[k]) roSeg(RT, i, k, side); continue; }
          const j = (i + 1) % N, fi = RND ? rnd(flag, i) : rn ? reach(i) : flag[i] ? 1 : 0, fj = RND ? rnd(flag, j) : rn ? reach(j) : flag[j] ? 1 : 0; if (!fi && !fj) continue;
          if (T.trI) {   // (def.traps, Zandvoort: the sand on the trap's own outline, on the verge as rbVerge has it; a mown strip's as before, without the wedge at its ends)
            const h = side > 0 ? 1 : 0, mw = T.gmown ? T.gmown[h] : null, I = T.trI[h], O = T.trO[h];
            if (!(mw && mw[i] && mw[j])) {
              const mi = O[i] > 0 && !(mw && mw[i]), mj = O[j] > 0 && !(mw && mw[j]); if (!mi && !mj) continue;
              const m0 = mi ? 0 : (I[j] + O[j]) / 2, m1 = mj ? 0 : (I[i] + O[i]) / 2, y = (k, o) => { const V = rbVerge(k, side), a = o > V[1][0] ? 1 : 0, b = a + 1; return V[a][1] + (V[b][1] - V[a][1]) * clamp((o - V[a][0]) / (V[b][0] - V[a][0]), 0, 1) + 0.028; };
              const e = (k, m, o) => { const q = m || Math.max(o, w + (kerb[h][k] ? T.curbW : 0.05)); return Pt(k, side * q, y(k, q)); };
              const a = e(i, m0, I[i]), b = e(i, m0, O[i]), c = e(j, m1, O[j]), d = e(j, m1, I[j]), u = (p) => [p[0] / 8, -p[2] / 8];
              rc.get(a[0], a[2]).quadUp(a, b, c, d, [roC, roC, roC, roC], [u(a), u(b), u(c), u(d)]); continue; } }
          const KB = kerb[side > 0 ? 1 : 0], ke = (LK.roEnd || RND) && !KB[i] !== !KB[j], inI = w + (KB[i] && !ke ? cwAt(side, i) : 0.05), inJ = w + (KB[j] && !ke ? cwAt(side, j) : 0.05);   // (LK.roEnd: where a kerb ends no kerb is drawn, so the asphalt goes to the track's edge there: no gap of grass)
          let outI = lerp(inI + 0.1, bar[i] - 0.7, fi), outJ = lerp(inJ + 0.1, bar[j] - 0.7, fj); if (RND) { outI = Math.max(inI + 0.1, outI); outJ = Math.max(inJ + 0.1, outJ); }   // (the arc runs on where the barrier may stand close)
          const a = Pt(i, side * inI, 0.028), b = Pt(i, side * outI, 0.028), c = Pt(j, side * outJ, 0.028), d = Pt(j, side * inJ, 0.028), uvp = (p) => [p[0] / 8, -p[2] / 8];
          if (LK.roCuts) {   // (a wide run-off inside a bend, its strips closing to a point: cut across every LK.roCuts m, as the band and the sand below, else on a slope their triangles show through each other)
            const n = Math.max(1, Math.ceil(Math.max(outI - inI, outJ - inJ) / LK.roCuts)); for (let k = 0; k < n; k++) { const P = [Pt(i, side * lerp(inI, outI, k / n), 0.028), Pt(i, side * lerp(inI, outI, (k + 1) / n), 0.028), Pt(j, side * lerp(inJ, outJ, (k + 1) / n), 0.028), Pt(j, side * lerp(inJ, outJ, k / n), 0.028)];
              rc.get(P[0][0], P[0][2]).quadUp(P[0], P[1], P[2], P[3], [roC, roC, roC, roC], P.map(uvp)); }
          } else rc.get(a[0], a[2]).quadUp(a, b, c, d, [roC, roC, roC, roC], [uvp(a), uvp(b), uvp(c), uvp(d)]);
          if (flag[i] && flag[j] && !LK.gravel && !(side === mouS && inMouth(i))) { const gI = gw ? w + ez(i) : w + (KB[i] ? cwAt(side, i) : 0.05), gJ = gw ? w + ez(j) : w + (KB[j] ? cwAt(side, j) : 0.05), e0 = Math.min(outI, gI + 2.2), e1 = Math.min(outJ, gJ + 2.2);   // the green band just outside the kerb
            if (RND) { const p = (g, e, k) => g + 0.9 + Math.max(0, e - g - 0.9) * konec(flag, k), u = p(gI, e0, i), v = p(gJ, e1, j); if (u - gI > 0.92 || v - gJ > 0.92) gb.get(a[0], a[2]).quadUp(Pt(i, side * (gI + 0.9), 0.034), Pt(i, side * u, 0.034), Pt(j, side * v, 0.034), Pt(j, side * (gJ + 0.9), 0.034), [grn, grn, grn, grn]); continue; }   // (Styria: its ends run out to a point)
            gb.get(a[0], a[2]).quadUp(Pt(i, side * (gI + 0.9), 0.034), Pt(i, side * e0, 0.034), Pt(j, side * e1, 0.034), Pt(j, side * (gJ + 0.9), 0.034), [grn, grn, grn, grn]); }
        }
      }
      const gbM = LK.pasOdmik ? new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 }) : lMat;
      if (def.id === 'rbring' && LK.pasOdmik) gbM.userData.vzm = true;   // (paint on flat asphalt: the open ground's relief is not drawn on it, js/vzmetenje.js, as on Spa's gravel; the wheels stand on it as before)
      rc.addTo(root, roMat, false, true); gb.addTo(root, gbM, false, true);   // (LK.pasOdmik: the green band, 6 mm over the asphalt, drawn in front of it however far away: it broke up there)
    }
    if (T.sand && !T.def.sandOwn) {   // sand traps inside the barriers (def.sand: Core, Track._buildSand, the same figures the cars drive on), over the run-off's asphalt (def.sandOwn: drawn by the track's own builder, Sakhir's skProd)
      // (LK.sandVerge, Biķernieki: the traps lie in the mown verge (def.runoffGrass), so the sand rides on the verge's own heights as def.traps' does, in the look's sand colour; without it as before)
      const sV = LK.sandVerge, sC = sV ? [0.84, 0.8, 0.7] : [0.76, 0.72, 0.76], sY = (k, side, o) => { if (!sV) return 0.042; const V = rbVerge(k, side), a = o > V[1][0] ? 1 : 0, b = a + 1; return V[a][1] + (V[b][1] - V[a][1]) * clamp((o - V[a][0]) / (V[b][0] - V[a][0]), 0, 1) + 0.028; };
      const sg = new Chunks(128 * CKF, true), uvs = (p) => [p[0] / 5, -p[2] / 5], tone = (p) => { const k = 1 + 0.06 * Math.sin(p[0] * 0.31 + 2 * Math.sin(p[2] * 0.17)) + 0.05 * Math.sin(p[2] * 0.53 + p[0] * 0.12); return [sC[0] * k, sC[1] * k, sC[2] * k]; };
      // (LK.sandProd, Biķernieki: the traps are gravel in OpenStreetMap (natural=shingle), so they are drawn as gravel: the grey pebbles of
      // rbGravelTex as Sakhir's and Spa's beds, in lighter and darker patches, a darker lip of earth along the grass on both edges, and
      // tyre ruts running in from the track's side. For the look only: the figures, the heights and the driving are those of the sand)
      const sP = sV && LK.sandProd, pC = [1.0, 0.99, 0.96], pLip = [0.6, 0.61, 0.5], uvp = (p) => [p[0] / 2.5, -p[2] / 2.5], hsh = (a) => { const v = Math.sin(a * 12.9898) * 43758.5453; return v - Math.floor(v); };
      const pTone = (p) => 1 + 0.08 * Math.sin(p[0] * 0.23 + 2 * Math.sin(p[2] * 0.19)) + 0.06 * Math.sin(p[2] * 0.61 + p[0] * 0.14) + 0.04 * Math.sin(p[0] * 1.7 - p[2] * 1.3), pCol = (p, f = 1) => { const k = pTone(p) * f; return [pC[0] * k, pC[1] * k, pC[2] * k]; };
      const pPt = (q, side, o, dy = 0) => Pt(q, side * o, sY(q, side, o) + dy);
      const prodQuad = (side, i, j, [a0, a1, b0, b1]) => {   // (across: the lip, strips of ~3 m, the lip)
        const m = Math.max(1, Math.ceil(Math.max(a1 - a0, b1 - b0) / 3)), cuts = (lo, hi) => { const l = Math.min(0.5, (hi - lo) * 0.25), E = [lo]; for (let k = 0; k <= m; k++) E.push(lo + l + (hi - lo - 2 * l) * k / m); E.push(hi); return E; };
        const A = cuts(a0, a1).map(o => pPt(i, side, o)), B = cuts(b0, b1).map(o => pPt(j, side, o)), e = A.length - 1, c = (P, k) => (k === 0 || k === e ? pLip : pCol(P[k])), g = sg.get(A[0][0], A[0][2]);
        for (let k = 0; k < e; k++) g.quadUp(A[k], A[k + 1], B[k + 1], B[k], [c(A, k), c(A, k + 1), c(B, k + 1), c(B, k)], [uvp(A[k]), uvp(A[k + 1]), uvp(B[k + 1]), uvp(B[k])]);
      };
      const prodRuts = (side, W) => {   // (a pair of ruts every ~20 m of a trap: in from the track's side at a slant, fading out; their places from the row's number, no random numbers drawn)
        const wd = (q) => (W[q] ? W[q][1] - W[q][0] : 0);
        for (let i = 0, free = 0; i < N; i++) {
          if (i < free || wd(i) < 7 || hsh(i * 3.7 + side) > ds / 20) continue;
          const sl = (0.22 + 0.3 * hsh(i * 1.3 + 5)) * ds, path = []; for (let t = 0; t * ds < 34; t++) { const q = (i + t) % N, o = W[q] ? W[q][0] + 0.7 + sl * t : 0; if (!W[q] || o + 2.2 > W[q][1] - 0.7) break; path.push([q, o]); }
          if (path.length < 4) continue; free = i + Math.ceil(9 / ds);
          const n = path.length - 1, dk = (t) => 0.62 + 0.38 * Math.pow(t / n, 1.6);
          for (const tr of [0, 1.55]) for (let t = 0; t < n; t++) { const [q0, o0] = path[t], [q1, o1] = path[t + 1], row = (q, o) => [-0.24, 0, 0.24].map(d => pPt(q, side, o + tr + d, 0.014)), R0 = row(q0, o0), R1 = row(q1, o1), g = sg.get(R0[0][0], R0[0][2]);
            for (let k = 0; k < 2; k++) g.quadUp(R0[k], R0[k + 1], R1[k + 1], R1[k], [pCol(R0[k], k ? dk(t) : 1), pCol(R0[k + 1], k ? 1 : dk(t)), pCol(R1[k + 1], k ? 1 : dk(t + 1)), pCol(R1[k], k ? dk(t + 1) : 1)], [uvp(R0[k]), uvp(R0[k + 1]), uvp(R1[k + 1]), uvp(R1[k])]); }
        }
      };
      for (const side of [-1, 1]) { const W = sP ? new Array(N).fill(null) : null, G = T.sand[side > 0 ? 1 : 0], br = side > 0 ? T.br : T.bl; for (let i = 0; i < N; i++) { const j = (i + 1) % N, i0 = G[2 * i], i1 = Math.min(G[2 * i + 1], br[i] - 0.1), j0 = G[2 * j], j1 = Math.min(G[2 * j + 1], br[j] - 0.1);
        if (!i1 || !j1 || (i1 <= i0 && j1 <= j0) || i1 < 0 || j1 < 0) continue;
        if (sP) { W[i] = [Math.min(i0, i1), i1, Math.min(j0, j1), j1]; prodQuad(side, i, j, W[i]); continue; }
        const n = LK.roCuts ? Math.max(2, Math.ceil(Math.max(i1 - i0, j1 - j0) / LK.roCuts)) : 2;
        for (let k = 0; k < n; k++) { const at = (a, b, t) => a + (b - a) * t, pt = (q, o) => Pt(q, side * o, sY(q, side, o)), P = [pt(i, at(i0, i1, k / n)), pt(i, at(i0, i1, (k + 1) / n)), pt(j, at(j0, j1, (k + 1) / n)), pt(j, at(j0, j1, k / n))];
          sg.get(P[0][0], P[0][2]).quadUp(P[0], P[1], P[2], P[3], P.map(tone), P.map(uvs)); } }
        if (sP) prodRuts(side, W); }
      sg.addTo(root, new THREE.MeshLambertMaterial({ map: sP ? ownTex(rbGravelTex()) : tex.sand, vertexColors: true }), false, true);
    }
    /* ---- 2024: the gravel strips just past the kerbs at the exits of Turns 9 and 10 (def.gravelStrips; Core: gravel there), and a blue
       line along the white track limit beside them (a contrast for the stewards' cameras) ---- */
    if (def.gravelStrips && def.runoffGrass) {
      // gravel traps lying in the grass (Core's T.gstrip and T.gstrip0: their outer and inner edges from the kerb's outer edge, in steps every 5 m
      // from the map): the edges as the mean over ~5 m each way within a trap, so they run in curves, the ends drawn in; just above the verge
      const nS = Math.round(5 / ds), gs = new Chunks(128 * CKF, true), uvg = (p) => [p[0] / 2.5, -p[2] / 2.5], o0 = w + T.curbW, sand = [0.84, 0.8, 0.7], lip = [0.66, 0.64, 0.5];
      const on = (si, i) => T.gstrip[si][(i + N) % N] > 0, mean = (E, si, i) => { let sum = E[si][i], n = 1; for (const dir of [-1, 1]) for (let q = 1; q <= nS; q++) { const u = (i + dir * q + N) % N; if (!on(si, u)) break; sum += E[si][u]; n++; } return sum / n; };
      for (const side of [-1, 1]) {
        const si = side > 0 ? 1 : 0, bar = side > 0 ? T.br : T.bl;
        const edge = (i) => {   // the four edges of the trap across the track at sample i: [inner, its lip, the outer lip, outer]
          let a = o0 + (T.gstrip0 ? mean(T.gstrip0, si, i) : 0), b = Math.min(o0 + mean(T.gstrip, si, i), bar[i] - 0.7), m = 4; for (let q = 1; q < 4; q++) if (!on(si, i - q) || !on(si, i + q)) { m = q; break; }
          const c = (a + b) / 2, h = Math.max(0, b - a) / 2 * [0, 0.45, 0.75, 0.92, 1][m], l = Math.min(0.5, h * 0.4); return [c - h, c - h + l, c + h - l, c + h];
        };
        const pt = (i, o) => { const vr = rbVerge(i, side), [o1, h1] = vr[1], [o2, h2] = vr[2]; return Pt(i, side * o, lerp(h1, h2, clamp((o - o1) / (o2 - o1 || 1), 0, 1)) + 0.05); };
        const col = (i, o) => { const q = i * ds, k = 0.97 + 0.07 * Math.sin(q * 0.11 + o * 0.6) + 0.05 * Math.sin(q * 0.37 - o * 1.3); return sand.map(v => v * k); };   // (raked, in lighter and darker patches)
        for (let i = 0; i < N; i++) {
          const j = (i + 1) % N; if (!on(si, i) || !on(si, j)) continue;
          const E = edge(i), F = edge(j); if (E[3] - E[0] < 0.3 && F[3] - F[0] < 0.3) continue;
          const P0 = E.map(o => pt(i, o)), P1 = F.map(o => pt(j, o)), C0 = E.map((o, k) => (k % 3 ? col(i, o) : lip)), C1 = F.map((o, k) => (k % 3 ? col(j, o) : lip)), G = gs.get(P0[0][0], P0[0][2]);
          for (let k = 0; k < 3; k++) G.quadUp(P0[k], P0[k + 1], P1[k + 1], P1[k], [C0[k], C0[k + 1], C1[k + 1], C1[k]], [uvg(P0[k]), uvg(P0[k + 1]), uvg(P1[k + 1]), uvg(P1[k])]);
        }
      }
      gs.addTo(root, new THREE.MeshLambertMaterial({ map: tex.sand, vertexColors: true }), false, true);
    } else if (def.gravelStrips) {
      const gs = new GB(true), gbl = new GB(), blue = [0.1, 0.32, 0.86], gcl = LK.gravel ? (ZI ? [1.12, 1.12, 1.12] : [0.86, 0.82, 0.72]) : [1.05, 1.05, 1.05], uvg = (p) => [p[0] / 2.5, -p[2] / 2.5];
      const pK = LK.gravel ? 0 : LK.prodKonec || 0;   // (LK.prodKonec, m, Styria: each end drawn on to a point over this length past the strip, no square cut; the grip is Core's as before)
      for (const [a, b, side, wd] of def.gravelStrips.map(S => [S[0] - pK, S[1] + pK, S[2], S[3]])) {
        for (let d = a; d < b - 0.01; d += ds) {
          const i = T.idx(sAt(d)), j = T.idx(sAt(Math.min(b, d + ds))), o0 = w + T.curbW, e = (q) => { if (pK) return Math.max(0.01, sstep(0, 1, Math.min(q - a, b - q) / pK)); if (!LK.gravel) return 1; const f = clamp(Math.min((q - a) / 30, (b - q) / 30), 0, 1); return Math.max(0.04, Math.sqrt(1 - (1 - f) * (1 - f))); }, lb = (q, o) => (LK.gravelClip ? Math.max(o0 + 0.04, Math.min(o, (side > 0 ? T.br : T.bl)[q] - 0.3)) : o), o1 = lb(i, o0 + wd * e(d)), o1j = lb(j, o0 + wd * e(Math.min(b, d + ds)));   // (Rio: the sand traps' ends rounded off; LK.gravelClip, Sosnová: none drawn past the barrier)
          const A = Pt(i, side * o0, 0.036), B = Pt(i, side * o1, 0.036), C = Pt(j, side * o1j, 0.036), D = Pt(j, side * o0, 0.036);
          if (!LK.gravel) gs.quadUp(A, B, C, D, [gcl, gcl, gcl, gcl], [uvg(A), uvg(B), uvg(C), uvg(D)]);
          else {   // Rio's sand: darker and churned up by the tyres along the kerb, raked patches of lighter and darker sand further out
            const dj = Math.min(b, d + ds), sc = (q, o) => { const k = 0.9 + 0.07 * Math.sin(q * 0.11 + o * 0.6) + 0.05 * Math.sin(q * 0.37 - o * 1.3); return [0.8 * k, 0.73 * k, 0.6 * k]; }, ed = [0.6, 0.53, 0.43];
            const om = o0 + Math.min(1.8, (o1 - o0) * 0.3), omj = o0 + Math.min(1.8, (o1j - o0) * 0.3), M = Pt(i, side * om, 0.036), Mj = Pt(j, side * omj, 0.036);
            gs.quadUp(A, M, Mj, D, [ed, sc(d, om), sc(dj, omj), ed], [uvg(A), uvg(M), uvg(Mj), uvg(D)]);
            gs.quadUp(M, B, C, Mj, [sc(d, om), sc(d, o1), sc(dj, o1j), sc(dj, omj)], [uvg(M), uvg(B), uvg(C), uvg(Mj)]);
          }
        }
        if (!LK.gravel) for (let d = a + pK - 30; d < b - pK + 12; d += ds) {   // the blue line: from before the corner to the end of the strip
          const i = T.idx(sAt(d)), j = T.idx(sAt(d + ds));
          gbl.quadUp(Pt(i, side * (w - 0.2), 0.036), Pt(i, side * w, 0.036), Pt(j, side * w, 0.036), Pt(j, side * (w - 0.2), 0.036), [blue, blue, blue, blue]);
        }
      }
      const gsM = new THREE.MeshLambertMaterial({ map: LK.gravel ? (ZI ? tex.makadam : tex.sand) : ownTex(LK.prodTex ? LK.prodTex() : rbGravelTex()), vertexColors: true });
      if (LK.prodTex) { gsM.userData.vzm = gsM.userData.prehod = true; Object.assign(gsM, { polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }); }   // (Styria: raked level, no waves of the soil's relief (as on Spa); always over the green band it lies on)
      addM(gs, gsM); addM(gbl, lMat);   // (Rio: the sand traps of its time)
    }
    yield;
    /* ---- on the asphalt: black tyre marks into the slower corners (many: a top-category circuit), a few repair patches and sealed cracks (the
       Nordschleife's decal atlas, its marks only: no fans' paint on this track), and the DRS lines across the road: a solid one at each
       detection point, a dashed one where the zone opens. Strips that follow the road 5 cm up, per road chunk, drawn without writing depth ---- */
    let nDecals = 0;
    {
      const dTex = ownTex(nrDecalTex()); dTex.anisotropy = tex.asphalt.anisotropy || 4;
      const dMat = new THREE.MeshLambertMaterial({ map: dTex, vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -4 });
      const RD = rng(4320), dcs = [], put = (i0, n, c, hw, cell, a, lay, fol) => { if (SFG) for (let k = -1; k <= n + 1; k++) if (SFG[((i0 + k) % N + N) % N]) return; dcs.push([i0, n, c, hw, cell, a, lay, fol]); };   // (their own random stream: R() is not drawn from)
      for (let d = 60; d < L - 60; d += 30) {   // (not on the grid)
        const i = T.idx(sAt(d)), wk = LK.wear && d > LK.wear[0] && d < LK.wear[1] ? LK.wear[2] : 1;   // (Bathurst: more of them on the narrow road over the hill)
        if (RD() < 0.04 * wk) put(i, 5 + Math.floor(RD() * 4), (RD() - 0.5) * 6, 1.2 + RD() * 0.6, 24 + Math.floor(RD() * 2), 0.75, 1);   // sealed cracks
        if (RD() < 0.05 * wk) { const hw = 1.5 + RD() * 1.2; put(i, 2 + Math.floor(RD() * 6), (RD() < 0.5 ? -1 : 1) * (w - 0.8 - hw) * RD(), hw, 28 + Math.floor(RD() * 4), 0.85, 0); }   // repair patches
      }
      for (const c of T.corners) if (c.sev >= 2) for (let n = c.sev >= 3 ? 5 : 3; n > 0; n--)   // tyre marks into the corner, along the racing line
        put((c.i0 - 4 - Math.floor(RD() * 34) + N) % N, 10 + Math.floor(RD() * 7), (RD() - 0.5) * 1.8, 1.25, 26 + (RD() < 0.35 ? 1 : 0), 0.45 + RD() * 0.4, 2, true);
      if (GUMI) {   // by default (option 2); ?gumi=0 off, ?gumi=1 the exits alone: the marks out of the corners as well, from the slowest point on, lighter and wider
        // spread (the cars slide out under power), and denser braking marks; the zones as js/world.js's tyreMarks finds them (the pace falls by
        // 8 m/s or more), their own random stream (RD's sequence above stays the same)
        const v = T.speedProfile(16.5, 13, 85), RG = rng(4321), falls = (k) => v[(k + 1) % N] < v[k % N] - 0.005;
        for (let i = 0; i < N; i++) {
          if (!falls(i) || falls((i - 1 + N) % N)) continue;
          let j = i; while (j - i < N / 2 && falls(j)) j++;
          const drop = v[i] - v[j % N], ne = Math.round((14 + Math.min(20, drop)) / ds), nb = Math.min(j - i, Math.round(60 / ds));
          if (drop < 8 || j - i < 6) continue;
          for (let m = 2 + Math.floor(RG() * 2); m > 0; m--)   // the exit: two or three cars' worth, from the slowest point towards the track-out
            put((j + Math.floor(RG() * ne * 0.25)) % N, Math.max(6, Math.floor(ne * (0.55 + RG() * 0.45))), (RG() - 0.5) * 2.6, 1.25, 26 + (RG() < 0.5 ? 1 : 0), 0.3 + RG() * 0.25, 2, true);
          if (GUMI > 1) for (let m = 2; m > 0; m--)   // the braking: two more, in its last 60 m
            put((j - nb + Math.floor(RG() * nb * 0.4) + N) % N, Math.max(6, Math.floor(nb * (0.5 + RG() * 0.4))), (RG() - 0.5) * 1.4, 1.25, 26 + (RG() < 0.35 ? 1 : 0), 0.4 + RG() * 0.3, 2, true);
        }
      }
      if (LK.noWear) dcs.length = 0;   // (Envalira: a road of ice, nothing of the tarmac's)
      dcs.sort((a, b) => a[6] - b[6]);   // (patches under cracks under tyre marks)
      const rbs = new Map();
      for (const [i0, n, c, hw, cell, a, , fol] of dcs) {
        const key = Math.floor(i0 / CH); let rb = rbs.get(key); if (!rb) rbs.set(key, rb = new RB(true, true));
        const cu = cell % 4, cv = Math.floor(cell / 4), u0 = cu / 4 + 1 / 512, u1 = (cu + 1) / 4 - 1 / 512, vt = 1 - cv / 8 - 1 / 1024, vb = 1 - (cv + 1) / 8 + 1 / 1024, col = [1, 1, 1, a];
        let pr = -1;
        for (let k = 0; k <= n; k++) {
          const i = (i0 + k) % N, cc = clamp((fol ? (T.gl || T.rl)[i] : 0) + c, -(w - 0.7 - hw), w - 0.7 - hw), v = vb + (vt - vb) * k / n;
          const r = rb.row([Pt(i, cc - hw, 0.05), Pt(i, cc + hw, 0.05)], [col, col], [[u0, v], [u1, v]]);
          if (pr >= 0) rb.link(pr, r, 0, 1); pr = r;
        }
      }
      for (const rb of rbs.values()) { const m = addM(rb, dMat); if (m) m.renderOrder = 0.45; }   // (ROAD DECAL ORDER: under the road's wear)
      nDecals = dcs.length;
      if (T.drs) {   // the DRS lines: 0.3 m across the whole road
        const gd = new GB(), wl = [0.95, 0.95, 0.92];
        for (const z of T.drs) for (const [at, dash] of [[z.det, false], [z.act, true]]) {
          const s0 = sAt(at), s1 = s0 + 0.3;
          for (let o = -w + 0.2; o < w - 0.2 - 1e-6; o += dash ? 1.2 : 2) { const o1 = Math.min(w - 0.2, o + (dash ? 0.7 : 2)), A = atSf(s0, o), B = atSf(s0, o1), C = atSf(s1, o1), D = atSf(s1, o);
            gd.quadUp([A[0], hyS(s0) + 0.036, A[1]], [B[0], hyS(s0) + 0.036, B[1]], [C[0], hyS(s1) + 0.036, C[1]], [D[0], hyS(s1) + 0.036, D[1]], [wl, wl, wl, wl]); }
        }
        addM(gd, lMat);
      }
    }
    // chequered start / finish line and the grid boxes (13 cars, staggered)
    {
      const gq = new GB(true), gw = new GB(), uM = Math.round(w * 2 / 0.8) / 16, W1 = [1, 1, 1], wh = [0.93, 0.93, 0.9], HYp = (p) => T.hy[p[3]];
      const a = atSf(sStart - 0.8, -w), b = atSf(sStart - 0.8, w), c = atSf(sStart + 0.8, w), d = atSf(sStart + 0.8, -w);
      gq.quadUp([a[0], HYp(a) + 0.04, a[1]], [b[0], HYp(b) + 0.04, b[1]], [c[0], HYp(c) + 0.04, c[1]], [d[0], HYp(d) + 0.04, d[1]], [W1, W1, W1, W1], [[0, 0], [uM, 0], [uM, 0.5], [0, 0.5]]);
      for (let k = 1; k <= 14; k++) {
        const sb = sStart - 9 - (k - 1) * 7.5 + 2.6, lat = (k % 2 === 1 ? -1 : 1) * 3.4;
        const p0 = atSf(sb, lat - 1.5), p1 = atSf(sb, lat + 1.5), p2 = atSf(sb + 0.35, lat + 1.5), p3 = atSf(sb + 0.35, lat - 1.5);
        gw.quadUp([p0[0], HYp(p0) + 0.037, p0[1]], [p1[0], HYp(p1) + 0.037, p1[1]], [p2[0], HYp(p2) + 0.037, p2[1]], [p3[0], HYp(p3) + 0.037, p3[1]], [wh, wh, wh, wh]);
        const q0 = atSf(sb - 1.6, lat - 1.5), q1 = atSf(sb + 0.35, lat - 1.5), q2 = atSf(sb + 0.35, lat - 1.25), q3 = atSf(sb - 1.6, lat - 1.25);
        gw.quadUp([q0[0], HYp(q0) + 0.037, q0[1]], [q1[0], HYp(q1) + 0.037, q1[1]], [q2[0], HYp(q2) + 0.037, q2[1]], [q3[0], HYp(q3) + 0.037, q3[1]], [wh, wh, wh, wh]);
      }
      tex.checker.repeat.set(1, 1); addM(gq, new THREE.MeshLambertMaterial({ map: tex.checker })); addM(gw, lMat);
    }

    yield;
    /* ---- the side roads for the look (World.cesta's stranske, def.stranske from OpenStreetMap: docs/realizem/paket-e.md): measured here,
       before the barriers, which open at their mouths (the barrier of the track's model stays: nobody drives there) ---- */
    const side2 = (side) => (side > 0 ? 1 : 0);
    const PtF = (f, o, y) => { const a = Math.floor(f), t = f - a, i = ((a % N) + N) % N; if (t < 1e-4) return Pt(i, o, y); const p = Pt(i, o, y), q = Pt((i + 1) % N, o, y); return [lerp(p[0], q[0], t), lerp(p[1], q[1], t), lerp(p[2], q[2], t)]; };   // (a fractional station: a barrier's end beside a mouth)
    const barF = (f, side) => { const a = Math.floor(f), i = ((a % N) + N) % N, j = (i + 1) % N; return side > 0 ? lerp(T.br[i], T.br[j], f - a) : lerp(T.bl[i], T.bl[j], f - a); };
    const vergeAt = (i, side, d) => { const pr = rbVerge(i, side); for (let k = 1; k < pr.length; k++) if (d <= pr[k][0]) return lerp(pr[k - 1][1], pr[k][1], clamp((d - pr[k - 1][0]) / (pr[k][0] - pr[k - 1][0] || 1), 0, 1)); return -9; };
    // the barrier stands on the drawn verge, not at the road's height: how much the verge at the fence's line lies above its usual place (-0.126 m
    // against the road), 0 where it does not (and on the frozen tracks). Only the drawing: the collision line (T.br, T.bl) is the track model's
    const DVIG = [new Map(), new Map()];
    const dvigI = (i, side) => { if (T.robDno == null) return 0; const M = DVIG[side > 0 ? 1 : 0]; let v = M.get(i); if (v === undefined) { v = vergeAt(i, side, (side > 0 ? T.br[i] : T.bl[i]) + 0.12) + 0.126; M.set(i, v = v > 0.03 ? v : 0); } return v; };
    const dvig = (f, side) => { const a = Math.floor(f), t = f - a, i = ((a % N) + N) % N; return t < 1e-4 ? dvigI(i, side) : lerp(dvigI(i, side), dvigI((i + 1) % N, side), t); };
    const drzava = def.name.split(',').pop().trim();
    const SC = World.cesta && World.cesta.stranske && def.stranske ? World.cesta.stranske(T, def.stranske, { tla: nrGround, rob: vergeAt, ton: (i) => 0.85 * secT[i] - 0.03, drzava, dovoz: LK.dovoz, ustjeAsfalt: LK.ustjeAsfalt, vrata: LK.vrata }) : null;
    // the openings in the walls for the driveways (def.prehodi, the track model's own stubs: cars drive in): on each side the stations [f0, f1, stub]
    // between which the barrier line runs inside one. Outside them the wall stands exactly where the model's does (Track.stubPen)
    const PH = def.prehodi && T.stubs ? [[], []] : null, PHO = PH && [new Uint8Array(N), new Uint8Array(N)];
    if (PH) { for (const S of T.stubs) { const si = side2(S.side), c = Math.round(S.sb / ds), q = {}, E = 0.05; let f0 = -1, f1 = -1;
      for (let f = c - 14; f <= c + 14; f += E) { const p = PtF(f, S.side * (barF(f, S.side) + 0.12), 0); T.query(p[0], p[2], ((Math.round(f) % N) + N) % N, q); if (q.k === S.k && T.stubPen(q, 0, []) <= 0) { if (f0 < 0) f0 = f; f1 = f; } }
      if (f0 >= 0) { PH[si].push([f0, f1, S.k]); for (let i = Math.floor(f0); i <= Math.ceil(f1); i++) PHO[si][((i % N) + N) % N] = 1; } }
      for (const l of PH) l.sort((a, b) => a[0] - b[0]); out.prehodi = PH; LK.odprtine = PH; }
    const tekPH = (si, a, b) => { const runs = []; let f = a, z0 = false;   // (the stations a..b without the openings, their ends z0, z1)
      const run = (e, z1) => { const r = []; if (z0) r.push(f); for (let i = z0 ? Math.floor(f) + 1 : a; i <= e; i++) r.push(i); if (z1 && r[r.length - 1] !== e) r.push(e); if (r.length) { r.z0 = z0; r.z1 = z1; runs.push(r); } };
      for (const [f0, f1] of PH[si]) { if (f1 <= a || f0 >= b) continue; if (f0 > a) run(f0, true); f = f1; z0 = true; }
      if (!z0 || f < b) run(b, false); return runs; };
    const tek = (si, bit, a, b) => (PH && bit === 1 ? tekPH(si, a, b) : SC ? SC.tek(si, bit, a, b) : [Array.from({ length: b - a + 1 }, (_, k) => a + k)]);
    const naCesti = (x, z, m) => { if (SC) for (const k of SC.krogi) { const r = k[2] + m; if ((x - k[0]) * (x - k[0]) + (z - k[1]) * (z - k[1]) < r * r) return true; } return false; };   // (on a side road or within m of its edge + 1.8 m)
    if (SC) { out.cestaRob = SC.ustja.slice(); out.stranske = SC.n; lMat.userData.crte = 1; }   // (crte: the edge lines' material, for the tests)

    /* ---- barriers: concrete walls along the straight, the pit wall and in front of the spectators, tyre walls round the outside of the slow
       corners, double armco on posts elsewhere; debris fences behind the walls and the tyre walls ---- */
    const wallOn = [new Uint8Array(N), new Uint8Array(N)];   // spectators behind the barrier: concrete wall and debris fence
    for (const [a, b, sd] of def.stands || []) for (let d = a - 24; d <= b + 24; d += ds) wallOn[side2(sd)][T.idx(sAt(d))] = 1;
    for (const [a, b, sd] of def.ga || []) for (let d = a - 10; d <= b + 10; d += ds) wallOn[side2(sd)][T.idx(sAt(d))] = 1;
    for (const [a, b, sd] of def.walls || []) for (let d = a - 20; d <= b + 20; d += ds) wallOn[side2(sd)][T.idx(sAt(d))] = 1;   // (the walls the track sets close to the road)
    // a look's own lines (Sakhir, OSM), the look only: LK.wallS [[from, to, side], ...] concrete with a debris fence instead of the armco,
    // without the advertising boards, LK.netS a debris fence behind the armco (metres after the start line); the barriers' lines stay
    const lineS = (A) => { const F = [new Uint8Array(N), new Uint8Array(N)]; for (const [a, b, sd] of A || []) for (let d = a; d <= b; d += ds) F[side2(sd)][T.idx(sAt(d))] = 1; return F; };
    const wallSOn = lineS(LK.wallS), netSOn = lineS(LK.netS);
    const tyreOn = [new Uint8Array(N), new Uint8Array(N)];
    const tyreOff = LK.tyres ? [new Float32Array(N), new Float32Array(N)] : null;   // (LK.tyres: a track's own tyre walls, [[from, to, side, metres back from the barrier line], ...], instead of the rule below)
    if (LK.tyres) for (const [a, b, sd, off] of LK.tyres) for (let d = a; d <= b; d += ds / 2) { const i = T.idx(sAt(d)); tyreOn[side2(sd)][i] = 1; tyreOff[side2(sd)][i] = off || 0; }
    else if (!LK.tyresMap) for (const c of T.corners) { if (c.sev < 3) continue; const i1c = c.i1 < c.i0 ? c.i1 + N : c.i1, si = side2(-c.dir);
      for (let k = c.i0 - 10; k <= i1c + 14; k++) { const ii = ((k % N) + N) % N; if ((si ? T.gravR : T.gravL)[ii]) tyreOn[si][ii] = 1; } }   // (LK.tyresMap: only the map's tyre walls, def.tyres: Zandvoort)
    for (const [a, b, sd] of def.tyres || []) for (let d = a; d <= b; d += ds) tyreOn[side2(sd)][T.idx(sAt(d))] = 1;   // (and where the map has them: the look only, on the same line)
    const baleOn = [new Uint8Array(N), new Uint8Array(N)];   // (the 1930s: straw bales round the outside of the corners)
    if (PER) for (const c of T.corners) { if (c.sev < 2) continue; const i1c = c.i1 < c.i0 ? c.i1 + N : c.i1, si = side2(-c.dir); for (let k = c.i0 - 12; k <= i1c + 16; k++) baleOn[si][((k % N) + N) % N] = 1; }
    /* LK.padBar (Silkeborg): where another layout's asphalt (LK.pads) crosses the barrier line, low movable barriers stand on the asphalt in
       place of the wall or the rail, on the same line: [[from, to (metres after the start), side], ...], the places it may do so; barM: the
       segments i to i + 1 (left, right) with asphalt under them. Only the picture: the crash edge stays where it is. */
    const barM = LK.padBar && LK.pads ? [new Uint8Array(N), new Uint8Array(N)] : null;
    if (barM) {
      const PB = typeof LK.pads === 'function' ? LK.pads(def) : LK.pads;
      const asf = (x, z) => PB.some(({ p, hw, w }) => { for (let k = 2; k < p.length; k += 2) { const ax = p[k - 2], az = p[k - 1], dx = p[k] - ax, dz = p[k + 1] - az, t = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1), h = w ? lerp(w[k / 2 - 1], w[k / 2], t) : hw; if (Math.hypot(x - ax - dx * t, z - az - dz * t) < h) return true; } return false; });
      for (const [a, b, side] of LK.padBar) for (let d = a; d <= b; d += ds) { const i = T.idx(sAt(d)), j = (i + 1) % N, bar = side > 0 ? T.br : T.bl, A = Pt(i, side * (bar[i] + 0.12), 0), B = Pt(j, side * (bar[j] + 0.12), 0);
        for (let q = 0; q <= 4; q++) if (asf(lerp(A[0], B[0], q / 4), lerp(A[2], B[2], q / 4))) barM[side2(side)][i] = 1; }
    }
    const kindAt = (i, side) => {   // -1 none (where the pit lane leaves and joins the circuit), 0 armco, 1 concrete wall, 2 tyre wall; the 1930s: 3 straw bales, 4 a timber fence; 5 low movable barriers (LK.padBar, built below)
      if (barM && barM[side2(side)][i]) return 5;
      if (side === PSD && PD && pitOpen(i)) return -1;   // (and along the deceleration and acceleration lanes)
      if (PER) { if (side === PSD && PD) { const p = T.pitAt(i * ds); if (p) return p.gap ? -1 : 4; } return baleOn[side2(side)][i] || wallOn[side2(side)][i] ? 3 : 4; }
      if (side === PSD && PD) { const p = T.pitAt(i * ds); if (p) return p.gap ? -1 : 1; }
      if (LK.allWall) return 1;   // (walls all round: Envalira's banks of ploughed snow, LK.wallLook)
      if (LK.barKind) { const k = LK.barKind(i / N, side); if (k !== undefined) return k; }   // (the track's own, from its sources: Pembrey's tyre walls and rails per OSM; undefined: as below)
      if (tyreOn[side2(side)][i]) return 2;
      const d = dS(i * ds); if (d > -420 && d < 280) return 1;
      return wallOn[side2(side)][i] || wallSOn[side2(side)][i] ? 1 : 0;
    };
    out.barKind = barM ? (i, side) => { const k = kindAt(i, side); return k === 5 ? 4 : k; } : kindAt;   // (Render: what a car that knocks the barrier at sample i on that side breaks grit off, a concrete wall only; the plastic barriers as the timber fence, neither grit nor steel)
    if (SC) { const bk0 = out.barKind, rz = SC.rez; out.barKind = (i, side) => ((rz[side > 0 ? 1 : 0][i] & 5) === 1 ? -1 : bk0(i, side)); }   // (Render: nothing stands on the barrier line across a side road's mouth, World.cesta.stranske's openings: -1; a closed gate, LK.vrata, stands as its barrier)
    if (PH) { const bk0 = out.barKind; out.barKind = (i, side) => (PHO[side > 0 ? 1 : 0][i] ? -1 : bk0(i, side)); }
    const rMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    const fMat = new THREE.MeshLambertMaterial({ map: tex.fence, vertexColors: true, alphaTest: 0.5, side: THREE.DoubleSide });
    const tyMat = new THREE.MeshLambertMaterial({ map: tex.tires, vertexColors: true });
    const postGeo = (() => { const g = new GB(); box(g, 0, 0, 0, 0.13, 1, 0.13, 0, [0.42, 0.43, 0.46], null, true); return g.geometry(); })();
    const posts = new IChunks(postGeo, new THREE.MeshLambertMaterial({ vertexColors: true }), 256);
    const fence = [new Uint8Array(N), new Uint8Array(N)];
    const steel = [0.8, 0.82, 0.85], steelD = [0.5, 0.52, 0.56], conc = [0.76, 0.76, 0.74], concD = [0.62, 0.62, 0.6], W1 = [1, 1, 1];
    // LK.railProfil (opt-in: Pembrey): the steel rail as the W beam it is, two waves with a dark groove between them, a narrow top, in weathered
    // galvanised grey ([height, m away from the road]; five points as the plain rail's, whose wide pale top shone as a flat white band); drawn only
    const RAIL_W = [[0.32, 0.03], [0.46, -0.06], [0.64, 0.05], [0.85, -0.06], [0.95, 0.12]], RAIL_C = [[0.46, 0.47, 0.49], [0.74, 0.75, 0.77], [0.36, 0.37, 0.39], [0.84, 0.85, 0.87], [0.74, 0.75, 0.77]];
    const railRow = (gr, i, side, k, bi) => {   // armco / wall cross-section at station i (a fractional one beside a side road's mouth; rows run so that the faces look at the road; bi: the straw bale it closes, else sample i's)
      const bar = barF(i, side), o = side * (bar + 0.12), h = 1.1, o2 = side * (bar + (k === 0 ? 0.42 : 0.45)), dv = dvig(i, side), Pt = (f, q, y) => PtF(f, q, y + dv), ir = ((Math.round(i) % N) + N) % N;
      let p = k === 0 ? [Pt(i, o, 0.32), Pt(i, o, 0.6), Pt(i, o, 0.66), Pt(i, o, 0.95), Pt(i, o2, 0.95)] : [Pt(i, o, -0.4), Pt(i, o, 0.1), Pt(i, o, h - 0.1), Pt(i, o, h), Pt(i, o2, h)];
      let c = k === 0 ? [steel, steelD, steel, [0.9, 0.91, 0.93], [0.72, 0.74, 0.77]] : [concD, conc, conc, [0.88, 0.88, 0.86], [0.82, 0.82, 0.8]];
      if (k === 1 && LK.wallLook) { const wl = LK.wallLook(i * ds, side); c = wl.c; if (wl.h !== h) p = [Pt(i, o, -0.4), Pt(i, o, 0.1), Pt(i, o, wl.h - 0.1), Pt(i, o, wl.h), Pt(i, o2, wl.h)]; }   // (a track's own paint and height: js/world-aguascalientes.js)
      if (k === 0 && LK.railProfil) { p = RAIL_W.map(([y, q]) => Pt(i, o + side * q, y)); c = RAIL_C; }
      if (k < 2 && LK.barTone) c = LK.barTone(c, i, side, k);   // (opt-in: a weathered rail or wall, js/world-batangas.js)
      if (k === 3) { const b = bi == null ? ir : bi, u = crH(b, side, 51), sh = 0.84 + u * 0.24, gy = crH(b, side, 53) < 0.18 ? 0.88 : 1, ht = 0.86 + crH(b, side, 55) * 0.09, o3 = side * (bar + 0.9 + crH(b, side, 57) * 0.12);   // straw bales: two courses, each bale (a sample, 2 m) its own straw and height (a few weathered greyer), the tops lighter
        const S = (r, g, bb) => [r * sh, g * sh * gy + r * sh * (1 - gy) * 0.9, bb * sh * gy + r * sh * (1 - gy) * 0.6];
        p = [Pt(i, o, -0.2), Pt(i, o, 0.44), Pt(i, o, ht), Pt(i, o, ht), Pt(i, o3, ht)]; c = [S(0.6, 0.48, 0.26), S(0.8, 0.68, 0.39), S(0.86, 0.74, 0.43), S(0.95, 0.84, 0.54), S(0.93, 0.82, 0.52)]; }   // (the top's edge twice: a sharp edge, not a rounded one)
      else if (k === 4) { const o4 = side * (bar + 0.2), sh = ir % 3 ? 1 : 0.86;   // a close-boarded timber fence, weathered, its palings in shades
        p = [Pt(i, o, -0.3), Pt(i, o, 0.15), Pt(i, o, 1.15), Pt(i, o, 1.15), Pt(i, o4, 1.15)]; c = [[0.3, 0.24, 0.18], [0.46 * sh, 0.37 * sh, 0.27 * sh], [0.53 * sh, 0.43 * sh, 0.31 * sh], [0.6, 0.5, 0.37], [0.6, 0.5, 0.37]]; }
      if (side < 0) { p = p.reverse(); c = c.slice().reverse(); }
      return gr.row(p, c);
    };
    const pitKonec = (gr, i, side, k, dir) => {   // where the pit lane's opening (pitOpen) cuts a rail (0) or a wall (1) off: its end slopes into the ground over 3.5 m, turned 0.5 m away from the road (dir: 1 on along the track, -1 back; drawn only, the barrier of the track's model as it was; the frozen tracks as they were)
      if (k > 1 || side !== PSD || !PD || def.test || def.pending) return;
      const bar = barF(i, side), wl = k === 1 && LK.wallLook ? LK.wallLook(i * ds, side) : null, top = k ? (wl ? wl.h : 1.1) : 0.95, low = k ? -0.4 : 0.32, th = k ? 0.33 : LK.railProfil ? 0.06 : 0.3, C0 = k ? (wl ? wl.c : [concD, conc, conc, [0.88, 0.88, 0.86], [0.82, 0.82, 0.8]]) : LK.railProfil ? RAIL_C : [steel, steelD, steel, [0.9, 0.91, 0.93], [0.72, 0.74, 0.77]], C = LK.barTone ? LK.barTone(C0, i, side, k) : C0;
      const nos = THEME === 'rbring' || THEME === 'bathurst' ? dir * ((dir > 0 ? T.pitJ().gb : T.pitJ().ga) - dS(i * ds)) : 0, dol = nos > 0 && nos < 3.5 ? nos : 3.5;   // (the pit wall's nose there: the slope ends where the junction's asphalt begins, not on it: tests/browser/pitjoin.test.mjs)
      let pr = -1;
      for (const u of [0, 0.5, 1]) {
        const f = i + dir * u * dol / ds, o = side * (bar + 0.12 + 0.5 * u * u * dol / 3.5), o2 = o + side * th, y1 = lerp(top, -0.35, u), y0 = Math.min(low, y1 - 0.05);
        let p = [PtF(f, o, y0), PtF(f, o, y1), PtF(f, o, y1), PtF(f, o2, y1), PtF(f, o2, y1), PtF(f, o2, y0)], c = [C[1], C[2], C[3], C[4], C[1], C[0]];
        if (side < 0) { p = p.reverse(); c = c.slice().reverse(); }
        const r = gr.row(p, c); if (pr >= 0) for (const j of [0, 2, 4]) { if (dir > 0) gr.link(pr, r, j, j + 1); else gr.link(r, pr, j, j + 1); } pr = r;
      }
    };
    const tyreRow = (gt, i, side, u) => {   // a tyre wall: the textured face towards the road, a dark top
      const bar = barF(i, side) + (tyreOff ? tyreOff[side2(side)][T.idx(i * ds)] : 0), o = side * (bar + 0.1), o2 = side * (bar + 0.9), dk = [0.3, 0.3, 0.32], dv = dvig(i, side), Pt = (f, q, y) => PtF(f, q, y + dv);
      let p = [Pt(i, o, -0.1), Pt(i, o, 0.95), Pt(i, o2, 0.95)], uv = [[u, 0.02], [u, 0.98], [u, 0.98]], c = [W1, W1, dk];
      if (side < 0) { p = p.reverse(); uv = uv.slice().reverse(); c = c.slice().reverse(); }
      return gt.row(p, c, uv);
    };
    // def.railGap [[side, from, to] (m from the start line)]: no steel rail drawn between the two samples, each end sloping down into the ground
    // over 3 m; the barrier line, kindAt and the fences stay. Without it nothing changes (Kågeröd, where the ground hides the rail)
    const railGap = (def.railGap || []).map(([sd, a, b]) => [sd, T.idx(sAt(a)), T.idx(sAt(b))]);
    const railCap = (gr, a, side, to) => {   // the end at sample a, its slope towards `to` (1 on, -1 back): five rows from the full height to under the ground
      const L = 3 / ds, n = 4; let pr = -1;
      for (let q = 0; q <= n; q++) {
        const t = to > 0 ? q / n : 1 - q / n, r0 = gr.P.length, r = railRow(gr, a + to * t * L, side, 0);   // (t 0 at the rail, 1 at the ground)
        for (let k = r0; k < gr.P.length; k += 3) gr.P[k + 1] = lerp(gr.P[k + 1], nrGround(gr.P[k], gr.P[k + 2]) - 0.05, t);
        if (pr >= 0) gr.link(pr, r, 0, 4); pr = r;
      }
    };
    for (let c0 = 0; c0 < N; c0 += CH) {
      const gr = new XRB(), gt = new XRB(true);
      for (const [sd, a, b] of railGap) { if (a >= c0 && a < c0 + CH) railCap(gr, a, sd, 1); if (b >= c0 && b < c0 + CH) railCap(gr, b, sd, -1); }
      for (const side of [-1, 1]) for (const run of tek(side2(side), 1, c0, Math.min(c0 + CH, N))) {   // (open at the side roads' mouths)
        let prev = -1, pk = -2, acc = 0; const nR = run.length;
        for (let q = 0; q < nR; q++) {
          const ii = run[q]; acc = q ? acc + (ii - run[q - 1]) * ds : ii * ds;
          const i = ((Math.round(ii) % N) + N) % N, fi = ((ii % N) + N) % N, k = kindAt(i, side), e0 = q === 0 && run.z0, e1 = q === nR - 1 && run.z1;
          const ib = (i - 1 + N) % N;   // (the bale that ends at sample i)
          if (k === 0 && railGap.some(([sd, a, b]) => sd === side && fi > a && fi < b)) { prev = -1; pk = -1; continue; }
          if (prev >= 0 && k !== pk) { if (pk === 2) gt.link(prev, tyreRow(gt, fi, side, acc / 3), 0, 2); else if (pk >= 0) gr.link(prev, railRow(gr, fi, side, pk, ib), 0, 4); if (k < 0 && pitOpen(i)) pitKonec(gr, fi, side, pk, 1); prev = -1; }   // the old kind runs up to here
          if (k < 0 || k === 5) { pk = k; continue; }
          if (pk === -1 && pitOpen(ib)) pitKonec(gr, fi, side, k, -1);
          const r = k === 2 ? tyreRow(gt, fi, side, acc / 3) : railRow(gr, fi, side, k);
          if (prev >= 0) { if (k === 2) gt.link(prev, r, 0, 2); else if (k === 3) gr.link(prev, railRow(gr, fi, side, 3, ib), 0, 4); else gr.link(prev, r, 0, 4); } prev = r; pk = k;   // (bales: a row of its own closes the one before, so each bale has its own colour and height)
          if (k === 0 && (e0 || e1 || (ii === Math.floor(ii) && ii % 2 === 0 && ii < c0 + CH))) { const f = ii + (e0 ? 0.05 : e1 ? -0.05 : 0), p = PtF(f, side * (barF(f, side) + 0.24), dvig(f, side)); posts.add(p[0], p[1] - 0.35, p[2], T.hd[i], 1, 1.25); }   // (a post at the rail's ends by a mouth too)
          if (k >= 1 && k <= 2) fence[side2(side)][i] = k; else if (k === 0 && netSOn[side2(side)][i]) fence[side2(side)][i] = 1;
        }
      }
      addM(gr, rMat, true); addM(gt, tyMat, true);
    }
    const nCh0 = root.children.length, nPosts = posts.addTo(root, true);
    if (LK.postSh === false) for (let k = nCh0; k < root.children.length; k++) root.children[k].castShadow = false;   // (LK.postSh false: the 13 cm posts behind the rail cast no shadow of their own, the rail's covers it: the phone's budget; the meshes and their names as before)
    if (SC) for (let si = 0; si < 2; si++) for (let i = 0; i < N; i++) if (SC.rez[si][i] & 1) fence[si][i] = 0;   // (no debris fence across a side road's mouth)
    if (PH) for (let si = 0; si < 2; si++) for (let i = 0; i < N; i++) if (PHO[si][i]) fence[si][i] = 0;
    const odprto = (side, i) => (PH && !!PHO[side2(side)][i]) || !!SC && !!(SC.rez[side2(side)][i] & 1);   // (the wall open there: a side road's mouth)
    // advertising boards on the concrete walls (the places round the track, Tex.krajiTex; the frozen tracks: the game's own brands: 4 m boards, the text read from the road)
    if (!LK.noAds) { const sb = new Chunks(128 * CKF, true);
      for (const side of [-1, 1]) for (let i = 0, n = 0; i + 2 <= N; i += 2) {
        const j = (i + 2) % N; if (wallSOn[side2(side)][i] && !wallOn[side2(side)][i]) continue;
        if (kindAt(i, side) !== 1 || kindAt(j, side) !== 1 || kindAt((i + 1) % N, side) !== 1) continue;
        if (odprto(side, i) || odprto(side, (i + 1) % N) || odprto(side, j)) continue;
        const k = (n++ * 3 + (side > 0 ? 1 : 0)) % 8, u0 = (k % 2) * 0.5, v1 = 1 - Math.floor(k / 2) * 0.25, bar = side > 0 ? T.br : T.bl, o = (ii) => side * (bar[ii] + 0.1);
        const di = dvigI(i, side), dj = dvigI(j, side), A = Pt(i, o(i), 0.14 + di), B = Pt(j, o(j), 0.14 + dj), C = Pt(j, o(j), 0.96 + dj), D = Pt(i, o(i), 0.96 + di), uL = side < 0 ? u0 : u0 + 0.5, uR = side < 0 ? u0 + 0.5 : u0;
        sb.get(A[0], A[2]).quadO(A, B, C, D, W1, Pt(i, side * (bar[i] + 2), 0.5), [[uL, v1 - 0.25], [uR, v1 - 0.25], [uR, v1], [uL, v1]]); }
      sb.addTo(root, new THREE.MeshLambertMaterial({ map: Tex.krajiTex(T.def) }), false, true); }
    // debris fences (chain link on posts) behind the walls and the tyre walls
    const scen = new Chunks(128 * CKF), ban = new GB(true), fenceG = new GB(true);
    const garZ = [];   // (the garages' middles, LK.pitBox: a world's own scenery, LK.extra, keeps out of them)
    for (const side of [-1, 1]) {
      const fc = fence[side2(side)], bar = side > 0 ? T.br : T.bl; let acc = 0;
      for (let i = 0; i < N; i++) {
        const j = (i + 1) % N, bm = barM && barM[side2(side)]; if (!fc[i] || (!fc[j] && !(bm && bm[j])) || (side === PSD && PD && (pitOpen(i) || pitOpen(j))) || (LK.fence && !LK.fence.sides.includes(side))) { acc += ds; continue; }   // (none where the pit lane joins the circuit, nor on the sides a track keeps open)
        const e = (fc[i] === 2 ? 1.25 : 0.55) + (tyreOff ? tyreOff[side2(side)][i] : 0), Q = (ii, y) => { const o = side * (bar[ii] + e); return [T.px[ii] + T.nx[ii] * o, T.hy[ii] + y + dvigI(ii, side) + (T.bank ? nrBankY(ii, o) : 0), T.pz[ii] + T.nz[ii] * o]; };
        const u0 = acc / 2.5, u1 = (acc + ds) / 2.5, ins = Q(i, 1); ins[0] += T.nx[i] * side * 3; ins[2] += T.nz[i] * side * 3;
        const fl = LK.fence, fc0 = fl ? fl.col : W1, ft = fl ? fl.top : 4.2, fv = fl ? (ft - 1) / 2.46 : 1.3;   // (a track's own mesh colour and height)
        fenceG.quadO(Q(i, 1.0), Q(j, 1.0), Q(j, ft), Q(i, ft), fc0, ins, [[u0, 0], [u1, 0], [u1, fv], [u0, fv]]);
        for (const ii of [i, j]) if (ii === i ? i % 3 === 0 || (bm && bm[(i - 1 + N) % N]) : bm && bm[j]) { const p = Q(ii, 0), dna = T.robDno == null ? 0.2 : Math.max(0.2, 0.05 + dvigI(i, side) - vergeAt(i, side, bar[i] + e)); box(scen.get(p[0], p[2]), p[0], p[1] - dna, p[2], 0.1, ft + 0.25 + (dna - 0.2), 0.1, T.hd[ii], fl ? fl.post : [0.6, 0.61, 0.64]); }   // (a post at the fence's ends by the movable barriers too)
        acc += ds;
      }
    }

    yield;
    if (barM) { let nB = 0;   // the low movable barriers (LK.padBar): water-filled plastic blocks 1 m long, 0.85 m high, red and white in turn, their road side on the barrier line; the wall's or the rail's open ends closed
      const RW = [[0.8, 0.13, 0.11], [0.93, 0.93, 0.91]];
      for (const side of [-1, 1]) { const bm = barM[side2(side)], bar = side > 0 ? T.br : T.bl;
        for (let i = 0; i < N; i++) { if (!bm[i] || odprto(side, i)) continue;
          const j = (i + 1) % N, h = (i - 1 + N) % N, at = (ii, e) => Pt(ii, side * (bar[ii] + 0.12 + e), 0), A = at(i, 0.27), B = at(j, 0.27), a = Math.atan2(B[2] - A[2], B[0] - A[0]), l = Math.hypot(B[0] - A[0], B[2] - A[2]) / 2;
          for (let q = 0; q < 2; q++) { const u = (q + 0.5) / 2, x = lerp(A[0], B[0], u), y = lerp(A[1], B[1], u), z = lerp(A[2], B[2], u), c = RW[q], g = scen.get(x, z);
            box(g, x, y - 0.3, z, l - 0.04, 0.62, 0.54, a, c); box(g, x, y + 0.32, z, l - 0.12, 0.53, 0.28, a, c); nB++; }
          for (const [ii, kk, s] of [[i, bm[h] ? -1 : kindAt(h, side), -1], [j, bm[j] ? -1 : kindAt(j, side), 1]]) { if (kk < 0 || kk > 2) continue;
            const W = kk === 0 ? 0.3 : kk === 1 ? 0.33 : 0.8, p = at(ii, W / 2 - 0.01), x = p[0] + T.tx[ii] * s * 0.06, z = p[2] + T.tz[ii] * s * 0.06;
            box(scen.get(x, z), x, p[1] - 0.4, z, 0.14, (kk === 0 ? 0.95 : kk === 1 ? 1.1 : 0.95) + 0.4, W, T.hd[ii], kk === 0 ? steelD : kk === 1 ? conc : [0.3, 0.3, 0.32]); }
        } }
      out.padBar = nB; }   // (how many blocks, for the tests)

    /* ---- scenery helpers (vertex coloured, 128 m chunks) ---- */
    const atlas = ownTex(rbAtlas(LK)), AUV = (k) => { const u0 = (k % 4) / 4, v1 = 1 - Math.floor(k / 4) / 16; return [u0, v1 - 1 / 16, u0 + 0.25, v1]; };
    const onSide = (s, side, extra) => { const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + extra); return [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, i]; };
    const board = (cx, cy, cz, tx, tz, W, H, cellK) => {   // text board (bottom centre cx, cy, cz) facing -t (read by cars driving along +t), a dark back
      const [u0, v0, u1, v1] = AUV(cellK), ux = tz, uz = -tx, hw = -W / 2;
      const A = [cx - ux * hw, cy, cz - uz * hw], B = [cx + ux * hw, cy, cz + uz * hw], C = [B[0], cy + H, B[2]], D = [A[0], cy + H, A[2]];
      ban.quadO(A, B, C, D, W1, [cx + tx, cy + H / 2, cz + tz], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
      box(scen.get(cx, cz), cx + tx * 0.06, cy - 0.02, cz + tz * 0.06, 0.08, H + 0.04, W + 0.04, Math.atan2(tz, tx), [0.3, 0.31, 0.33], null, true);
    };
    const mimo = (s, side, extra) => { if (LK.tabelMimo) for (let k = 0; k < 4 && naCesti(...onSide(s, side, extra).slice(0, 2), 0.5); k++) s -= 5; return s; };   // (opt-in: a braking board that would stand in a side road's mouth, a little before it)
    const signPost = (s, side, extra, cellK, Wd, H, y0) => {   // a board on two posts beside the track, facing the traffic
      s = mimo(s, side, extra);
      const [x, z, i] = onSide(s, side, extra), y = nrGround(x, z), g = scen.get(x, z), nx = T.nx[i], nz = T.nz[i];
      for (const o of [-Wd / 2 + 0.2, Wd / 2 - 0.2]) box(g, x + nx * o + T.tx[i] * 0.16, y - 0.3, z + nz * o + T.tz[i] * 0.16, 0.1, y0 + H + 0.3, 0.1, T.hd[i], [0.55, 0.56, 0.58]);
      board(x, y + y0, z, T.tx[i], T.tz[i], Wd, H, cellK); exclPush(x, z, 3);
    };
    const CR = crowdCtx({ gH: nrGround, near: (x, z) => nrNear(x, z).dd, maxSlope: 0.9, shirts: LK.shirts });   // spectators (instanced)
    if (SC) for (const k of SC.krogi) CR.avoid(k[0], k[1], k[2]);   // (nobody stands on a side road)
    // Styria (the user's choice, card "poti" option 1): a marshals' road ends before the kerb, not on it. Where the lap has a kerb on the
    // road's side its tarmac, grass edges and posts are laid out from the kerb's outer edge (one layout per side: a kerb is on one side of
    // the lap). The gaps in the fences, the crowds' and the trees' clearings stay SC's. Elsewhere SCP is [SC].
    // Their ground: the terrain's, raised before a crest of its mesh. The tarmac is straight between its rows ~2.6 m apart, so over a crest
    // between two rows the grass came through it (1245 m on the right, 3 cm); half of what the ground stands over the line through the
    // points 1.3 and 2.6 m on, in eight directions, keeps the tarmac over the crest, and is nothing on an even slope. The verge by the lap
    // is taken 8 cm higher (its mesh came 2 cm through the tarmac by the mouth's first row).
    const scTla = (x, z) => { const g = nrGround(x, z); let m = 0; for (let k = 0; k < 8; k++) { const dx = Math.cos(k * Math.PI / 4) * 1.3, dz = Math.sin(k * Math.PI / 4) * 1.3; m = Math.max(m, 2 * nrGround(x + dx, z + dz) - nrGround(x + 2 * dx, z + 2 * dz) - g); } return g + Math.min(0.12, m / 2); };
    const SCP = !SC ? [] : THEME !== 'rbring' ? [SC] : [-1, 1].map(sd => { const ce = def.stranske.filter(c => (c[1] > 0 ? 1 : -1) === sd), kb = kerb[sd > 0 ? 1 : 0]; return ce.length ? World.cesta.stranske(Object.create(T, { wAt: { value: (i) => T.wAt(i) + (kb[i] ? T.curbW + 0.2 : 0) } }), ce, { tla: scTla, rob: (i, side, d) => vergeAt(i, side, d) + 0.08, ton: (i) => 0.85 * secT[i] - 0.03, drzava }) : null; }).filter(Boolean);
    const PADS = typeof LK.pads === 'function' ? LK.pads(def) : LK.pads;
    if (PADS && PADS.length) {   // (Aguascalientes: the infield's roads off the lap, [{ p: [x, z, ...], hw, k }], flat asphalt ribbons on the ground, resampled every 3 m: no trees, farms or crowds on them; cut short at the barriers and off the level pits; w (Silkeborg): a half width of its own at each point of p)
      const gp = new RB(true);
      /* LK.padJoin (Silkeborg): a ribbon is not cut short at the barrier. Where it comes in from outside and reaches the road it runs on
         over the verge to the road's edge (the kerb's outer edge where there is one), so another layout's asphalt meets the lap as asphalt
         and not as grey grass: a row inside the barriers lies on the verge's profile and its points over the road are drawn back to the
         road's edge. Where it only runs along the barrier, its points inside are drawn back to the barrier's foot. A row all over the road,
         on the level pits or by the pit lane, and a stub past the road with no way out, are left out as before. Only the picture: the
         barrier and the crash edge stay where they are. */
      const JOIN = !!LK.padJoin, jq = (ex, ez) => { const nn = nrNear(ex, ez), i = nn.i; if (i < 0) return { out: 1 }; const sd = nn.lat > 0 ? 1 : -1, d = Math.abs(nn.lat), we = T.w + (kerb[sd > 0 ? 1 : 0][i] ? (T.curbW || 0) : 0); return { i, sd, d, we, on: d < we, bar: sd > 0 ? T.br[i] : T.bl[i] }; };
      const jpit = (q) => !!PD && q.sd === PSD && !!T.pitAt && (T.pitAt(q.i * T.ds) || T.pitAt(q.i * T.ds + 25) || T.pitAt(q.i * T.ds - 25));
      const jrow = (E, Q, reach) => { const ref = Q.find(q => !q.out && !q.on); if (!ref) return null;
        return E.map(([ex, ez], k) => { const q = Q[k], g = nrGround(ex, ez) + 0.06; if (q.out) return [ex, g, ez];
          const sd = q.on ? ref.sd : q.sd, o = reach ? (q.on ? q.we : q.d) : Math.max(q.d, q.bar + 0.15), gv = sd > 0 ? T.gravR : T.gravL, N = T.px.length;
          const sand = !!gv && o < q.bar + 1.6 && (gv[q.i] || gv[(q.i + 1) % N] || gv[(q.i + N - 1) % N]), h = Math.max(vergeAt(q.i, sd, o) + 0.04, sand ? 0.045 : -0.4);   // (over a sand trap, which lies level with the road, not under it)
          if (o === q.d) return [ex, vergeAt(q.i, sd, o) > -9 ? Math.max(g, Pt(q.i, sd * o, h)[1]) : g, ez];
          return Pt(q.i, sd * o, h); }); };
      for (const { p, hw: hw0, k: kc, w } of PADS) {
        const pts = []; let pr = -1, v = 0;
        for (let j = 0; j + 3 < p.length; j += 2) { const ax = p[j], az = p[j + 1], bx = p[j + 2], bz = p[j + 3], n = Math.max(1, Math.ceil(Math.hypot(bx - ax, bz - az) / 3)); for (let q = j ? 1 : 0; q <= n; q++) pts.push([ax + (bx - ax) * q / n, az + (bz - az) * q / n, w ? w[j / 2] + (w[j / 2 + 1] - w[j / 2]) * q / n : hw0]); }
        const EE = pts.map(([x, z, hw], j) => { const a = pts[Math.max(0, j - 1)], b = pts[Math.min(pts.length - 1, j + 1)], tl = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / tl, nz = (b[0] - a[0]) / tl; return [-hw, 0, hw].map(o => [x + nx * o, z + nz * o]); });
        const cut = EE.map(E => E.some(([ex, ez]) => { const nn = nrNear(ex, ez); return (nn.i >= 0 && nn.dd < 1.2) || P.pad(ex, ez, 0) !== 0; }));
        const JR = new Array(pts.length).fill(null);   // (the rows kept by LK.padJoin)
        if (JOIN) { const QQ = EE.map((E, j) => (cut[j] && !E.some(([ex, ez]) => P.pad(ex, ez, 0) !== 0) ? E.map(([ex, ez]) => jq(ex, ez)) : null)), nr = (j) => !!QQ[j] && !QQ[j].every(q => q.on || q.out) && !QQ[j].some(q => !q.out && jpit(q));
          for (let a = 0; a < pts.length; a++) { if (!nr(a)) continue; let b = a; while (b + 1 < pts.length && nr(b + 1)) b++;
            const free = (j) => j >= 0 && j < pts.length && !cut[j], onr = (j) => j >= 0 && j < pts.length && !!QQ[j] && QQ[j].every(q => q.on);
            if (free(a - 1) || free(b + 1)) { let reach = onr(a - 1) || onr(b + 1); for (let j = a; j <= b && !reach; j++) reach = QQ[j].some(q => q.on); for (let j = a; j <= b; j++) JR[j] = jrow(EE[j], QQ[j], reach); }
            a = b; } }
        for (let j = 0; j < pts.length; j++) {
          const [x, z, hw] = pts[j], E = EE[j];
          if (j) v += Math.hypot(x - pts[j - 1][0], z - pts[j - 1][1]) / tileL;
          if (cut[j] && !JR[j]) { pr = -1; continue; }
          const r = gp.row(JR[j] || E.map(([ex, ez]) => [ex, nrGround(ex, ez) + 0.06, ez]), [kc, kc * 0.95, kc].map(q => [q, q, q * 1.02]), [-hw, 0, hw].map(o => [(o + hw) / tileL, v]));
          if (pr >= 0) gp.link(pr, r, 0, 2); pr = r;
          exclPush(x, z, hw + 4); CR.avoid(x, z, hw + 2);
        }
      }
      const m = addM(gp, new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })); if (m) m.castShadow = false;
    }
    // (the orange smoke, the waving flags and the video walls' screens are collected on the way and built at the end; their own random stream)
    const crowdPts = [];   // where the crowds are (x, z, how many: 0..1) for the crowd's sound (Sfx, out.crowdPts)
    let podAt = null;      // the podium's place (the pit building's roof terrace): { s, f0: the garages' front there }
    const RX = rng(4322), smokeL = [], flagL = [], scrG = new GB(true), WROT = Math.atan2(RB_WIND[1], RB_WIND[0]), SMK = [[1, 0.5, 0.12], [1, 0.45, 0.08], [0.98, 0.56, 0.18]];
    const FL = { nl: [[0.68, 0.11, 0.16], [0.95, 0.95, 0.94], [0.13, 0.28, 0.55]], at: [[0.8, 0.1, 0.14], [0.95, 0.95, 0.94], [0.8, 0.1, 0.14]], or: [[1, 0.5, 0.08]], st: [[0.95, 0.95, 0.94], [0.12, 0.5, 0.25]], rb: [[0.12, 0.16, 0.36]],
      gg: [[0.02, 0.45, 0.22], [0.98, 0.78, 0.1]], au: [[0.05, 0.14, 0.42], [0.95, 0.95, 0.94], [0.05, 0.14, 0.42]], tm: [[0.86, 0.12, 0.14], [0.95, 0.95, 0.94]],
      br: [[0.02, 0.56, 0.27], [1, 0.85, 0.12], [0.02, 0.56, 0.27]],
      cpA: [[0.9, 0.85, 0.7]], cpB: [[0.18, 0.34, 0.24]], cpC: [[0.5, 0.12, 0.12]] };   // (Crystal Palace: plain bunting of the 1930s)   // (Bathurst: green and gold, navy and white, a team's red and white)
    if (LK.fl) Object.assign(FL, LK.fl);   // (a world's own flags: Silkeborg's Danish flag)
    const flagAt = (x, y, z, h, k, W) => { W = W || 1.6; cyl(scen.get(x, z), x, y - 0.2, z, 0.05, h + 0.2, 5, [0.86, 0.86, 0.88]); flagL.push([x, y + h, z, WROT + (RX() - 0.5) * 0.3, FL[k], W, W * 0.66]); };   // (the cloth flies downwind)
    const pick = (o) => { let u = RX(); for (const k in o) { if (u < o[k]) return k; u -= o[k]; } return Object.keys(o)[0]; };

    if (PER) {   // the 1930s: enamel hoardings on posts behind the fence along the straight, by the stands and the corners (made-up: what they sell)
      let n = 0;
      for (const side of [-1, 1]) for (let d = -150; d < L - 150; d += 8) {
        const s = sAt(d), i = T.idx(s), near = Math.abs(d) < 170 || baleOn[side2(side)][i] || wallOn[side2(side)][i];
        if (!near || kindAt(i, side) < 3 || crH(d, side, 17) < 0.25 || (side === PSD && PD && (T.pitAt(s) || T.pitAt(s + 30) || T.pitAt(s - 30)))) continue;
        const [x, z] = atSf(s, side * ((side > 0 ? T.br[i] : T.bl[i]) + 0.9)), y = nrGround(x, z), k = (n++ * 3 + (side > 0 ? 1 : 0)) % 8, nx = T.nx[i] * side, nz = T.nz[i] * side, g = scen.get(x, z);
        board(x, y + 1.25, z, nx, nz, 3.6, 0.9, AT.ads + k);   // (the text read from the road)
        for (const q of [-1.5, 1.5]) box(g, x + nz * q + nx * 0.1, y - 0.3, z - nx * q + nz * 0.1, 0.14, 2.45, 0.14, T.hd[i], [0.4, 0.32, 0.24]);
        exclPush(x, z, 2.5);
      }
    }

    yield;
    /* ---- START / FINISH: the gantry with the start lights and the banner (the 1930s: a banner on two white poles, a flag start) ---- */
    if (PER) {
      const [x, z, h, i] = atS(sStart, 0), gy = T.hy[i], g = scen.get(x, z), span = Math.max(T.bl[i], T.br[i]) + 0.8, nx = T.nx[i], nz = T.nz[i];
      for (const sd of [-1, 1]) box(g, x + nx * span * sd, gy - 0.3, z + nz * span * sd, 0.3, 6.3, 0.3, h, [0.92, 0.91, 0.87]);
      board(x, gy + 4.6, z, T.tx[i], T.tz[i], span * 2 - 0.6, 1.3, AT.rbr);   // (read from the grid)
      exclPush(x, z, span + 6);
    } else {
      const [x, z, h, i] = atS(sStart, 0), gy = T.hy[i], g = scen.get(x, z), span = Math.max(T.bl[i], T.br[i]) + 1.2, nx = T.nx[i], nz = T.nz[i], gray = [0.2, 0.22, 0.26];
      // (LK.gantryPit: the leg on the pits' side stands on the pit wall, thinner, not in the pit lane; the beam and the board end above it: Zandvoort.
      //  Without it o1 = span, mid = 0, wd = span * 2: the gantry as on every other track)
      const onW = LK.gantryPit && PD && T.pitAt(sStart), o1 = onW ? (PSD > 0 ? T.br : T.bl)[i] + 0.3 : span, nR = !onW && LK.gantryNotri || 0, mid = onW ? PSD * (o1 + 0.22 - span - 0.4) / 2 : -nR / 2, wd = onW ? o1 + 0.22 + span - 0.4 : span * 2 - nR;   // (LK.gantryNotri: the right leg so many metres nearer, clear of a building's wall behind it: Lusail)
      const TB = World.table ? World.table.on(out, T, { tier: LOD.tier, ring: true, name: LK.banBlank ? [''].concat(LK.ban[AT.rbr - AT.ban].slice(1)) : LK.ban[AT.rbr - AT.ban],   // (js/world-table.js; null = the plain gantry below)
        top: (j, sd, d) => { const v = vergeAt(j, sd, d); return v > -8 ? T.hy[j] + v : nrGround(T.px[j] + T.nx[j] * sd * d, T.pz[j] + T.nz[j] * sd * d); } }) : null;
      if (TB) TB.frame(0, i, { aL: -(onW && PSD < 0 ? o1 : span), aR: onW && PSD > 0 ? o1 : span - nR, wall: onW ? PSD : 0, wd, mid });
      else {
        for (const sd of [-1, 1]) { const w = onW && sd === PSD, o = w ? o1 : span; box(g, x + nx * o * sd, gy - 0.3, z + nz * o * sd, 0.8, 7.9, w ? 0.44 : 0.8, h, gray); }
        box(g, x + nx * mid, gy + 6.4, z + nz * mid, 1.1, 1.3, wd + 0.8, h, [0.14, 0.15, 0.18], [0.24, 0.25, 0.3]);
        box(g, x, gy + 5.2, z, 0.5, 1.4, 5.2, h, [0.08, 0.08, 0.09]);
        const lights = [], lg = new THREE.BoxGeometry(0.62, 0.62, 0.62);
        for (let k = 0; k < 5; k++) { const o = (k - 2) * 1.0, m = new THREE.Mesh(lg, new THREE.MeshBasicMaterial({ color: 0x2a0606 })); m.position.set(x + nx * o, gy + 7.95, z + nz * o); m.rotation.y = -h; root.add(m); lights.push(m); }
        out.dyn.lights = lights;
        board(x + nx * mid - T.tx[i] * 0.6, gy + 6.45, z + nz * mid - T.tz[i] * 0.6, T.tx[i], T.tz[i], wd - 2, 1.2, AT.rbr);
      }
      exclPush(x, z, span + 6);
    }

    /* ---- Bathurst: the pit lane and the pit building on its side of the straight (LK.pitBox; the lane Core.Track.pitAt on the left,
       def.pit[0] < 0): asphalt from the pit wall to the garages, the lane's lines, the 13 crews' boxes (the renderer's crews: out.pitBoxes,
       the player's out.pitBox), a garage every 10 m (the crews' open in their team's colours, the others shut), a
       glazed floor above under a white roof, the race control tower ---- */
    let nBoxes = 0;
    if (LK.pitBox) {
      const [q0, q1, sd] = LK.pitBox, gq = new GB(true), gl = new GB(), one = [1, 1, 1], wl = [0.95, 0.95, 0.94], F = LK.pitF || 18;   // (F: the garages' front past the pit wall; LK.pitF: Kildare's OSM garages)
      const TC = [[0.86, 0.12, 0.14], [0.12, 0.22, 0.5], [0.05, 0.42, 0.22], [0.98, 0.6, 0.1], [0.14, 0.14, 0.16], [0.95, 0.78, 0.12], [0.16, 0.36, 0.8], [0.94, 0.94, 0.92], [0.55, 0.26, 0.7], [0.1, 0.62, 0.72], [0.7, 0.1, 0.1], [0.4, 0.42, 0.46], [0.2, 0.3, 0.55]];
      const WH = [0.92, 0.92, 0.9], WT = [0.8, 0.81, 0.82], GLS = [0.3, 0.42, 0.55], SH = [0.72, 0.74, 0.77], DK = [0.12, 0.12, 0.13];
      const bar = (s) => { const i = T.idx(s); return sd > 0 ? T.br[i] : T.bl[i]; }, own = (s) => LK.zidOsm && PD && dS(s) < PD[1] + 45;
      const bw = (s) => (own(s) ? Math.min(bar(s), Math.abs(PD[0]) - 5.5) : bar(s));   // (LK.zidOsm: where the pit lane begins the wall stands well back; the apron and the garages keep to the lane's line, not the wall's)
      const open0 = (s) => bar(s) > bw(s) + 4;   // (the wall still far out there: the game's own grass and sand, no apron over them)
      const at = (s, o, y) => { const [x, z] = atSf(s, sd * o); return [x, hyS(s) + y, z]; };
      const up = (A, Bq, C, D) => (sd > 0 ? [A, Bq, C, D] : [Bq, A, D, C]), U = (p) => [p[0] / 8, -p[2] / 8];   // (quads from the road outwards, wound to face up)
      const strip = (g, s0, s1, oa0, ob0, oa1, ob1, y, col, uv) => { const Q = up(at(s0, oa0, y), at(s0, ob0, y), at(s1, ob1, y), at(s1, oa1, y)); g.quadUp(...Q, [col, col, col, col], uv ? Q.map(U) : undefined); };
      const B = (s, o, y, sx, sy, sz, col, top) => { const [x, z] = atSf(s, sd * o), i = T.idx(s); box(scen.get(x, z), x, hyS(s) + y, z, sx, sy, sz, T.hd[i], col, top); };
      const fac = new GB(true), FC = [0.86, 0.9, 0.96], glass = (s, o, a, y0, y1) => {   // the glass front towards the straight in the facade picture: its windows light up at dusk and at night (Render.litWindows)
        const A = at(sAt(dS(s) - a), o, y0), Bq = at(sAt(dS(s) + a), o, y0), C = at(sAt(dS(s) + a), o, y1), D = at(sAt(dS(s) - a), o, y1), bays = Math.max(1, Math.round(a * 2 / 3.3)), fl = Math.max(1, Math.round((y1 - y0) / 3.2));
        fac.quadO(A, Bq, C, D, FC, at(s, o + 3, (y0 + y1) / 2), [[0, 0], [bays, 0], [bays, fl], [0, fl]]); };
      const pvE = (q, s) => (def.pitPave ? T.pitPaveEnd(q, T.pitAt(s).lout, bw(s) + F) : bw(s) + F), eO = (p) => (def.pitEdge ? p.lout - 3.5 : p.o);   // (the paving's outer edge, narrowing at its ends: def.pitPave; the lane's outer edge less its half width: def.pitEdge)
      for (let q = q0 - 20; q < q1 + 20; q += 2) { const s0 = sAt(q), s1 = sAt(q + 2); if (open0(s0)) continue; strip(gq, s0, s1, bw(s0) + 0.45, pvE(q, s0), bw(s1) + 0.45, pvE(q + 2, s1), 0.03, one, true); }   // the apron
      if (def.pitPave) out.pitApronD = [def.pitPave[0] + def.pitPave[2], def.pitPave[1] - def.pitPave[2]];   // (rain's film and puddles only where it runs full width)
      if (PD) for (let q = PD[1]; q < PD[2]; q += 2) {   // the lane: its asphalt where it leaves and joins the circuit, a solid line on its outer edge, a dashed one on the inner
        const s0 = sAt(q), s1 = sAt(q + 2), pi = T.pitAt(s0), pj = T.pitAt(s1); if (!pi || !pj) continue;
        if (pi.t < 0.999 || pj.t < 0.999 || (LK.lane && (q < q0 - 20 || q >= q1 + 20))) strip(gq, s0, s1, pi.o - 3.5, eO(pi) + 3.5, pj.o - 3.5, eO(pj) + 3.5, 0.025, one, true);   // (LK.lane: past the apron too, Kågeröd)
        strip(gl, s0, s1, eO(pi) + 3.18, eO(pi) + 3.36, eO(pj) + 3.18, eO(pj) + 3.36, 0.04, wl);
        if (((q / 2) | 0) % 2 === 0) strip(gl, s0, s1, pi.o - 3.36, pi.o - 3.18, pj.o - 3.36, pj.o - 3.18, 0.04, wl);
      } else for (let q = q0; q < q1; q += 2) { const s0 = sAt(q), s1 = sAt(q + 2); strip(gl, s0, s1, bw(s0) + 7.8, bw(s0) + 8, bw(s1) + 7.8, bw(s1) + 8, 0.04, wl); }   // (no pits: the lane's line only)
      if (PD) pitJunction(gq, gl, hyS);   // the deceleration and acceleration lanes, the gores (in the lane's meshes)
      const [pq0, pq1] = def.pitRow || [q0, q1], crew = new Map(), gaps = new Set(LK.pitGap || []), noGar = (q) => (LK.pitGaps || []).some(([a, b]) => q > a && q < b);   // (LK.pitGap: the 10 m bays, by their start, without a garage: the open space between two pit buildings, Silkeborg; LK.pitGaps: [from, to] m from the start line without garages, a low wall behind the box, Batangas)
      if (PD) for (let q = pq0; q <= pq1 && nBoxes < 13; q += 10) {   // the crews' boxes (a box every 10 m: q .. q + 10 m after the start line)
        const s0 = sAt(q), i = T.idx(s0), p = T.pitAt(s0); if (!p || p.t < 0.999) continue;
        const k = nBoxes++, nx = sd * T.nx[i], nz = sd * T.nz[i], tx = T.tx[i], tz = T.tz[i], base = p.o + 3.5, mine = PD[3] != null && Math.abs(q + 5 - PD[3]) < 1, oc = atSf(s0 + 5, 0), tc = TC[k % TC.length];
        { const e = LK.pitOwn && noGar(q) ? Math.min(base + 9, bw(s0) + F) : base + 9; strip(gl, sAt(q - 0.09), sAt(q + 0.09), base, e, base, e, 0.034, wl); }   // the box's divider line (LK.pitOwn with LK.pitGaps: no building there, the line ends at the apron's edge, not out on the grass)
        if (mine) { const sb = sAt(q + 5), cx = T.px[i] + nx * (base + 4.2) + tx * 5, cz = T.pz[i] + nz * (base + 4.2) + tz * 5, bp = T.bayPose(PD[3]);   // (the car stops in its box on the apron, parked straight in front of the garage: Core's BAY; turned to the lane's side, sd)
          out.pitBox = { s: sb, x: cx, z: cz, hd: T.hd[i], tx, tz, nx, nz, lane: p.o, wallO: p.wall, apron0: base, garage0: base + 9, stop: atSf(sb, sd * bp.o), stopO: bp.o, stopA: sd * bp.a }; }
        { const im = T.idx(s0 + 5); (out.pitBoxes = out.pitBoxes || []).push({ k, s: s0 + 5, ox: oc[0], oz: oc[1], tx: T.tx[im], tz: T.tz[im], nx: sd * T.nx[im], nz: sd * T.nz[im], hd: T.hd[im], base, lane: p.o, wall: p.wall, team: tc, mine, y: hyS(s0 + 5) }); }   // (its frame at its middle, where the garage's door is: Quezaltepeque's lane on a bend)
        { const f0 = bw(sAt(q + 5)) + F; out.pitBoxes[out.pitBoxes.length - 1].gar = LK.pitFence ? { band: [f0, 0.95, 1.75, 4.4] } : noGar(q + 5) ? { band: [f0 - 0.06, 0.25, 0.85, 4.7] } : { band: [f0 - 0.06, 3.4, 3.9, 4.7], wall: [f0, 0.02, 3.38, 4.76], jamb: [f0, 4.9, 0.25, 3.4], road: 'jamb' }; if (gaps.has(q)) out.pitBoxes[out.pitBoxes.length - 1].gap = out.pitBoxes[out.pitBoxes.length - 1].noBand = true; if (!LK.pitFence && noGar(q + 5)) out.pitBoxes[out.pitBoxes.length - 1].gap = true; if (LK.pitOwn && out.pitBoxes[out.pitBoxes.length - 1].gap) out.pitBoxes[out.pitBoxes.length - 1].noBand = true; if (LK.pitGar) LK.pitGar(out.pitBoxes[out.pitBoxes.length - 1]); }   // (gap: no garage behind it, no lights; LK.pitGap: no band either, LK.pitGaps: the band on its low wall; with LK.pitOwn no low wall is built, so no band: Kildare past the end of its OSM garages. LK.pitGar: the track's own measures on its own building, Kildare's askew OSM garages. Its garage, below, for the renderer's team colours: the band; a door before the dark inside, between the side walls; their fronts)
        crew.set(q, tc);
      }
      T.pitStands = null;   // (no team stands on the pit wall here)
      if (LK.pitFence) {   // Aguascalientes: no garages, the boxes open on the apron before a chain-link fence (a low concrete kerb, the mesh, posts every 3 m); the crews wait in front of it, their team's banner on the mesh (gar.band, above)
        const KB = [0.7, 0.7, 0.68], PO = [0.56, 0.57, 0.6];
        for (let q = q0 - 20, acc = 0; q < q1 + 20; q += 2, acc += 2) { const s0 = sAt(q), s1 = sAt(q + 2), o0 = bw(s0) + F, o1 = bw(s1) + F, Q = (s, o, y) => at(s, o, y), ins = at(s0, o0 + 3, 1);
          fenceG.quadO(Q(s0, o0, 0.42), Q(s1, o1, 0.42), Q(s1, o1, 2.6), Q(s0, o0, 2.6), [1, 1, 1], ins, [[acc / 2.5, 0], [(acc + 2) / 2.5, 0], [(acc + 2) / 2.5, 0.9], [acc / 2.5, 0.9]]);
          { const sm = sAt(q + 1); B(sm, bw(sm) + F, -0.3, 2.04, 0.72, 0.22, KB); }
          if (acc % 6 === 0) B(s0, o0 + 0.05, -0.3, 0.09, 3.0, 0.09, PO);   // (the posts just behind the mesh: the banners hang on its face)
          if (acc % 10 === 0) { const [ex, ez] = atSf(s0, sd * (o0 + 7)); exclPush(ex, ez, 7); CR.exclAdd(ex, ez, 6); } }
      } else if (!LK.pitOwn) {   // (LK.pitOwn: the track's own garages and tower from OSM, Kildare: none built here)
      for (let q = pq0 - Math.floor((pq0 - q0) / 10) * 10, k = 0; q < q1; q += 10, k++) {   // the garages (F m past the pit wall, 9 m deep) and the floor above, in step with the crews' boxes (def.pitRow: a garage behind each box)
        const s = sAt(q + 5), f0 = bw(s) + F, tc = crew.get(q), open = tc || (!PD && k % 3 === 1);
        if (own(s) && Math.max(bar(sAt(q)), bar(s)) > f0 - 0.5) continue;   // (the wall still behind the garage's front: no garage yet)
        if (gaps.has(q)) { const [ex, ez] = atSf(s, sd * (f0 + 4.5)); exclPush(ex, ez, 12); CR.exclAdd(ex, ez, 10); garZ.push(ex, ez); continue; }   // (between the buildings: kept clear all the same)
        if (noGar(q + 5)) { if (tc) { B(s, f0 + 0.1, -0.3, 9.4, 1.3, 0.25, WT); B(s, f0 - 0.02, 0.25, 9.4, 0.6, 0.06, tc); } continue; }   // (no building: a low wall behind the crew's box, the team's band on it)
        let dk = 9.4; if (open && (!k || q + 10 >= q1)) {   // (the row's end garages: on a bend their side walls stand closer together, the dark inside kept between them, not through the white wall)
          const i = T.idx(s), [mx, mz] = atSf(s, sd * (f0 + 4.5));
          for (const e of [-4.9, 4.9]) { const se = sAt(q + 5 + e), [wx, wz] = atSf(se, sd * (f0 + 4.5)), dh = T.hd[T.idx(se)] - T.hd[i]; dk = Math.min(dk, 2 * (Math.abs((wx - mx) * T.tx[i] + (wz - mz) * T.tz[i]) - 0.125 - 4.5 * Math.abs(Math.sin(dh)) - 0.03)); } }
        B(s, f0 + 9, -2.5, 10, 6.5, 0.3, WH);                                                     // back wall
        for (const e of [-4.9, 4.9]) B(sAt(q + 5 + e), f0 + 4.5, -2.5, 0.25, 6.5, 9, WH);           // side walls
        B(s, f0 + 4.5, 4, 10.02, 0.4, 9.2, WH, WT);                                                 // ceiling
        if (open) { B(s, f0 + 4.6, -0.3, dk, 4.2, 8.6, DK); B(s, f0 - 0.02, 3.4, 9.4, 0.5, 0.08, tc || TC[(k / 3 | 0) % 6]); }   // open: dark inside, the team's band
        else if (LK.garDoors) {   // (Lusail: two doors to the bay, a pillar between them, a lintel over them, the slats' joints across them)
          for (const e of [-2.45, 2.45]) { const se = sAt(q + 5 + e); B(se, f0 + 0.14, 0, 4.3, 3.4, 0.1, LK.garVrata || [0.4, 0.46, 0.55]); for (let y = 0.55; y < 3.2; y += 0.55) B(se, f0 + 0.08, y, 4.3, 0.04, 0.03, LK.garVrata ? LK.garVrata.map((v) => v * 0.7) : [0.28, 0.32, 0.38]); }   // (LK.garVrata: the doors' colour of the track)
          B(s, f0 + 0.02, 0, 0.6, 3.6, 0.2, WH); B(s, f0 + 0.02, 3.3, 9.7, 0.7, 0.2, WH);
        }
        else B(s, f0 + 0.1, 0, 9.4, 3.6, 0.1, LK.garVrata || SH);                                     // a shutter
        B(s, f0 + 5.2, 4.4, 10.02, 3.4, 7.8, GLS, WH); glass(s, f0 + 1.28, 5, 4.4, 7.8);           // the glazed floor, set back
        const RK = ROOF_KIT[def.id], rt = RK ? 0.8 + 0.018 * (k * 7 % 4) : 0;   // (RK: the roof's sheets each a tone of their own)
        B(s, f0 + 4.4, 7.8, 10.02, 0.45, 10.4, WH, RK ? [rt, rt + 0.01, rt + 0.02] : [0.84, 0.85, 0.87]);   // the roof, overhanging the apron
        if (RK) roofKit(RK, B, sAt, q, k, f0, LK.noTower ? 1e9 : Math.abs(q + 5 - (LK.pitTower != null ? LK.pitTower : (q0 + q1) / 2 + 20)));
        const [ex, ez] = atSf(s, sd * (f0 + 4.5)); exclPush(ex, ez, 12); CR.exclAdd(ex, ez, 10); garZ.push(ex, ez);
      }
      { const qm = LK.pitTower != null ? LK.pitTower : (q0 + q1) / 2 + 20, s = sAt(qm), f0 = bw(s) + F, i = T.idx(s);   // race control: a glazed tower over the middle, its name to the straight
        if (!LK.noTower) { B(s, f0 + 5, 8.2, 12, 9, 10, [0.86, 0.87, 0.88], WH); B(s, f0 + 0.5, 12, 12.1, 4.4, 1.2, GLS); B(s, f0 + 5, 17.2, 13, 0.5, 11, WH);
          const G = (e, y) => { const [x, z] = atSf(s, sd * (f0 - 0.16)); return [x + T.tx[i] * e, hyS(s) + y, z + T.tz[i] * e]; };   // (its windows flat on the tower's front, 6 cm before the dark band, the band 10 cm before the wall: on one plane they flickered, and along a bend the glass cut through the front)
          fac.quadO(G(-6, 12), G(6, 12), G(6, 16.4), G(-6, 16.4), FC, at(s, f0 + 3, 14.2), [[0, 0], [4, 0], [4, 1], [0, 1]]); }
        const [bx, bz] = atSf(s, sd * (f0 - 0.1)); board(bx, hyS(s) + (LK.noTower ? 8.3 : 9.2), bz, sd * T.nx[i], sd * T.nz[i], 11, 1.7, AT.rbr); }
      }
      addM(gq, aMat); addM(gl, lMat); addM(fac, new THREE.MeshLambertMaterial({ map: tex.facade, vertexColors: true }));
    }

    yield;
    /* ---- the pit lane (Core.Track.pitAt): the lane and its lines, the concrete apron with the boxes and the crews' kit, the team stands on the
       strip behind the pit wall, the garages; the renderer's crews work in the 13 boxes (out.pitBoxes, the player's out.pitBox) ---- */
    if (PD && !LK.pitBox) {   // (Bathurst: its own, above)
      const gl = new GB(true), gp = new GB(), one = [1, 1, 1], wl = [0.95, 0.95, 0.94], apC = PER ? [0.5, 0.49, 0.46] : def.id === 'rbring' ? [0.56, 0.56, 0.54] : [0.8, 0.81, 0.78], [pq0, pq1] = def.pitRow || [PD[1] + 80, PD[1] + 200];   // (the 1930s: a tarmac apron)
      const at = (s, o, y) => { const [x, z] = atSf(s, o); return [x, hyS(s) + y, z]; };
      // LK.boksiKlin [in, out] (opt-in, m: Rio, a test track without Track.pitJ's lanes): a wedge of asphalt before the way in and after the way out,
      // widening from the circuit's edge to the lane's outer edge, so that the lane is not cut off square on the grass. The wedge stays in front of
      // the barrier; the lane's outer edge comes in to it over its last 16 m (kl: by how much, m). Drawn only: the barriers, the surface under the
      // wheels and the pit lane as they were
      const KL = LK.boksiKlin, klW = (q0) => Math.min(7.1, (PD[0] < 0 ? T.bl : T.br)[T.idx(sStart + q0)] - 0.4 - w), kl = (q) => KL ? (7.1 - klW(PD[1])) * sstep(PD[1] + 16, PD[1], q) + (7.1 - klW(PD[2])) * sstep(PD[2] - 16, PD[2], q) : 0;
      for (let q = PD[1]; q < PD[2]; q += 2) {
        const s0 = sStart + q, s1 = s0 + 2, pi = T.pitAt(s0), pj = T.pitAt(s1); if (!pi || !pj) continue;
        const ki = kl(q), kj = kl(q + 2);
        const A = at(s0, pi.o - 3.5, 0.024), Bq = at(s0, pi.o + 3.5 - ki, 0.024), C = at(s1, pj.o + 3.5 - kj, 0.024), D = at(s1, pj.o - 3.5, 0.024);
        gl.quadUp(A, Bq, C, D, [one, one, one, one], [[A[0] / 8, -A[2] / 8], [Bq[0] / 8, -Bq[2] / 8], [C[0] / 8, -C[2] / 8], [D[0] / 8, -D[2] / 8]]);
        gp.quadUp(at(s0, pi.o + 3.18 - ki, 0.033), at(s0, pi.o + 3.36 - ki, 0.033), at(s1, pj.o + 3.36 - kj, 0.033), at(s1, pj.o + 3.18 - kj, 0.033), [wl, wl, wl, wl]);   // solid line on the outer edge
        if (((q / 2) | 0) % 2 === 0) gp.quadUp(at(s0, pi.o - 3.36, 0.033), at(s0, pi.o - 3.18, 0.033), at(s1, pj.o - 3.18, 0.033), at(s1, pj.o - 3.36, 0.033), [wl, wl, wl, wl]);   // dashed inner line
        if (pi.t > 0.999 && pj.t > 0.999) { gp.quadUp(at(s0, pi.o + 3.5, 0.022), at(s0, pi.o + 12.5, 0.022), at(s1, pj.o + 12.5, 0.022), at(s1, pj.o + 3.5, 0.022), LK.apron ? LK.apron(q) : [apC, apC, apC, apC]);   // concrete apron (LK.apron: Rio's, weathered slab by slab)
          if (q % 20 === 0) gp.quadUp(at(s0, pi.o + 3.5, 0.03), at(s0, pi.o + 3.7, 0.03), at(s1, pj.o + 3.7, 0.03), at(s1, pj.o + 3.5, 0.03), [wl, wl, wl, wl]);   // (dashes along the fast lane's edge)
          if (def.pitDrain) { const dr = [0.12, 0.12, 0.13], jt = [0.44, 0.44, 0.42], st = [0.5, 0.52, 0.55];   // (Štajerska: the apron's channel drain at the garages' foot, a steel bar across it every 2 m, the slabs' joints: one along the middle, one across the middle of each 10 m box)
            gp.quadUp(at(s0, pi.o + 11.95, 0.028), at(s0, pi.o + 12.25, 0.028), at(s1, pj.o + 12.25, 0.028), at(s1, pj.o + 11.95, 0.028), [dr, dr, dr, dr]);
            gp.quadUp(at(s0, pi.o + 11.95, 0.031), at(s0, pi.o + 12.25, 0.031), at(s0 + 0.08, pi.o + 12.25, 0.031), at(s0 + 0.08, pi.o + 11.95, 0.031), [st, st, st, st]);
            gp.quadUp(at(s0, pi.o + 7.97, 0.026), at(s0, pi.o + 8.03, 0.026), at(s1, pj.o + 8.03, 0.026), at(s1, pj.o + 7.97, 0.026), [jt, jt, jt, jt]);
            if (((q % 10) + 10) % 10 === 4) gp.quadUp(at(s0 + 0.97, pi.o + 3.7, 0.026), at(s0 + 0.97, pi.o + 11.95, 0.026), at(s0 + 1.03, pi.o + 11.95, 0.026), at(s0 + 1.03, pi.o + 3.7, 0.026), [jt, jt, jt, jt]); } }
      }
      pitJunction(gl, gp, hyS);   // the deceleration and acceleration lanes, the gores (in the lane's meshes)
      if (KL) for (const [q0, dir, len] of [[PD[1], -1, KL[0]], [PD[2], 1, KL[1]]]) {   // the wedges
        const sd = PD[0] < 0 ? -1 : 1, W1 = klW(q0), out = (e) => w + W1 * sstep(len, 0, e);   // (e: m from the lane's end; -> the wedge's outer edge there)
        const row = (e) => { const s = sStart + q0 + dir * e, o = out(e), A = at(s, sd * (w - 0.05), 0.024), Bq = at(s, sd * o, 0.024); return { A, Bq, o, l0: at(s, sd * (o - 0.32), 0.033), l1: at(s, sd * (o - 0.14), 0.033) }; };
        const uv = (p) => [p[0] / 8, -p[2] / 8], n = Math.ceil(len);
        for (let k = 0; k < n; k++) { const a = row(k * len / n), b = row((k + 1) * len / n);
          gl.quadUp(a.A, a.Bq, b.Bq, b.A, [one, one, one, one], [a.A, a.Bq, b.Bq, b.A].map(uv));
          if (b.o > w + 0.3) gp.quadUp(a.l0, a.l1, b.l1, b.l0, [wl, wl, wl, wl]); }   // the lane's outer line goes on along its edge
      }
      const TEAM = [[0.12, 0.16, 0.36], [0.85, 0.12, 0.14], [0.16, 0.46, 0.3], [0.96, 0.52, 0.1], [0.94, 0.94, 0.92], [0.14, 0.14, 0.16], [0.16, 0.36, 0.8], [0.1, 0.62, 0.72], [0.96, 0.78, 0.12], [0.55, 0.26, 0.7], [0.4, 0.42, 0.46], [0.7, 0.1, 0.1], [0.2, 0.3, 0.55]];
      const kbox = (g, s0, a, wo, y, sx, sy, sz, col, top, nb) => { const [x, z, hd] = atSf(s0 + a, wo); box(g, x, hyS(s0 + a) + y, z, sx, sy, sz, hd, col, top, nb); };
      const kcyl = (g, s0, a, wo, y, r, h, n, col, top) => { const [x, z] = atSf(s0 + a, wo); cyl(g, x, hyS(s0 + a) + y, z, r, h, n, col, top); };
      const kface = (g, s0, a0, a1, wo, y0, y1, col, dir) => { const [x0, z0] = atSf(s0 + a0, wo), [x1, z1] = atSf(s0 + a1, wo), [xb, zb] = atSf(s0 + (a0 + a1) / 2, wo - (dir || -1) * 0.2), yy = hyS(s0 + (a0 + a1) / 2);
        g.quadO([x0, yy + y0, z0], [x1, yy + y0, z1], [x1, yy + y1, z1], [x0, yy + y1, z0], col, [xb, yy + (y0 + y1) / 2, zb]); };
      const CAB = [[0.78, 0.14, 0.12], [0.2, 0.21, 0.24], [0.15, 0.3, 0.62], [0.12, 0.12, 0.13]], CMP = [[0.86, 0.14, 0.12], [0.95, 0.8, 0.14], [0.92, 0.92, 0.9]], BLK = [0.13, 0.13, 0.15], SIL = [0.66, 0.68, 0.72], SCR = [0.16, 0.24, 0.38];
      const blankets = (g, s0, a, wo, y, n, h, cmp) => { kcyl(g, s0, a, wo, y, 0.36, n * h, 8, BLK, [0.17, 0.17, 0.19]); for (let l = 0; l < n; l++) kcyl(g, s0, a, wo, y + (l + 0.42) * h, 0.366, h * 0.16, 8, cmp); };
      const cabinet = (g, s0, a, wo, sx, sy, sz, col) => { kbox(g, s0, a, wo, 0, sx * 0.94, 0.1, sz * 0.9, [0.08, 0.08, 0.09], null, true); kbox(g, s0, a, wo, 0.1, sx, sy, sz, col, [0.1, 0.1, 0.11]);
        for (let d = 0; d < 4; d++) { const y = 0.1 + sy * (0.22 + d * 0.2); kface(g, s0, a - sx * 0.43, a + sx * 0.43, wo - sz / 2 - 0.004, y, y + 0.025, SIL); } };
      const pitKit = (g, s0, k, base, wv, mine) => {   // per crew box: a roll cab, tyres on a trolley, a monitor cart and an air-line reel on the apron, the team's stand on the pit wall strip
        const h = (k * 7 + 3) % 4, cmp = CMP[k % 3], mc = mine ? 9.35 : 3.4;   // (the player's apron is kept clear: the crew runs across it)
        if (!mine) { cabinet(g, s0, 1.6, base + 7.6, 1.15, 0.95, 0.62, CAB[h]);
          kbox(g, s0, 7.6, base + 7.5, 0.06, 1.75, 0.12, 0.9, [0.2, 0.2, 0.22]);
          for (const ta of [7.18, 8.02]) blankets(g, s0, ta, base + 7.5, 0.18, 2, 0.5, cmp); }
        kbox(g, s0, mc, base + 8.25, 0, 0.62, 0.95, 0.5, [0.22, 0.23, 0.26], [0.12, 0.12, 0.13]); kbox(g, s0, mc, base + 8.3, 0.95, 0.06, 0.38, 0.06, [0.15, 0.15, 0.16], null, true);
        kbox(g, s0, mc, base + 8.28, 1.33, 1.2, 0.4, 0.05, [0.07, 0.07, 0.08]); for (const ma of [-0.3, 0.3]) kface(g, s0, mc + ma - 0.26, mc + ma + 0.26, base + 8.25, 1.37, 1.7, SCR);
        kbox(g, s0, 0.75, base + 8.75, 0, 0.3, 1.1, 0.3, [0.3, 0.31, 0.34], null, true); kcyl(g, s0, 0.75, base + 8.75, 1.1, 0.3, 0.22, 10, [0.8, 0.15, 0.12], [0.85, 0.2, 0.16]);
        kbox(g, s0, 5, wv + 0.72, 0.96, 2.5, 0.06, 1.0, [0.3, 0.31, 0.34], [0.36, 0.37, 0.4]);   // the stand behind the pit wall: a desk with screens, a roof, stools
        for (const la of [-1.18, 1.18]) for (const lw of [0.28, 1.16]) kbox(g, s0, 5 + la, wv + lw, 0, 0.07, 0.96, 0.07, [0.22, 0.22, 0.24], null, true);
        kbox(g, s0, 5, wv + 0.34, 1.02, 2.1, 0.4, 0.05, [0.07, 0.07, 0.08]); for (const ma of [-0.7, 0, 0.7]) kface(g, s0, 5 + ma - 0.3, 5 + ma + 0.3, wv + 0.368, 1.05, 1.39, SCR, 1);
        for (const pa of [-1.2, 1.2]) kbox(g, s0, 5 + pa, wv + 0.2, 0, 0.08, 2.5, 0.08, [0.25, 0.26, 0.28], null, true);
        kbox(g, s0, 5, wv + 0.8, 2.5, 2.7, 0.07, 1.55, [0.22, 0.23, 0.26], TEAM[k % TEAM.length]);
        for (const sa of [-0.62, 0.62]) kcyl(g, s0, 5 + sa, wv + 1.5, 0, 0.17, 0.48, 7, [0.14, 0.14, 0.16], [0.2, 0.2, 0.22]); };
      // the crews' boxes (a box every 10 m: q .. q + 10 m after the start line)
      for (let q = pq0, k = 0; q <= pq1; q += 10, k++) { const s0 = sStart + q, i = T.idx(s0), p = T.pitAt(s0); if (!p || p.t < 0.999) continue;
        const tx = T.tx[i], tz = T.tz[i], base = p.o + 3.5, hd = T.hd[i];
        { const L0 = at(s0 - 0.09, base, 0.034), L1 = at(s0 + 0.09, base, 0.034), L2 = at(s0 + 0.09, base + 9, 0.034), L3 = at(s0 - 0.09, base + 9, 0.034); gp.quadUp(L0, L1, L2, L3, [wl, wl, wl, wl]); }   // box divider line
        if (nBoxes >= 13) continue; nBoxes++;
        const tc = TEAM[k % TEAM.length], cx = T.px[i] + T.nx[i] * (base + 4.2) + tx * 5, cz = T.pz[i] + T.nz[i] * (base + 4.2) + tz * 5;
        const mine = PD[3] != null && Math.abs(q + 5 - PD[3]) < 1, yb = hyS(s0 + 5);
        if (mine) { const sb = s0 + 5, bp = T.bayPose(PD[3]);
          out.pitBox = { s: sb, x: cx, z: cz, hd, tx, tz, nx: T.nx[i], nz: T.nz[i], lane: p.o, wallO: p.wall, apron0: base, garage0: base + 9, stop: atSf(sb, bp.o), stopO: bp.o, stopA: bp.a }; }
        if (!PER) pitKit(scen.get(cx, cz), s0, k, base, p.wall, mine);
        else {   // the 1930s: a timber pit stall at the back of the apron (a counter, a roof on four posts, the number board), fuel churns and spare wheels
          const g = scen.get(cx, cz), wd = [0.5, 0.39, 0.27], wdL = [0.62, 0.5, 0.35], f0 = base + 9;
          if (!mine) kbox(g, s0, 5, f0 + 0.3, 0, 9.2, 1.05, 0.6, wd, wdL);   // (the counter: not in the player's stall, its crew waits there and runs out to the car)
          for (const a of [0.6, 9.4]) for (const o of [f0, f0 + 2.6]) kbox(g, s0, a, o, 0, 0.16, 2.7, 0.16, wd, null, true);
          kbox(g, s0, 5, f0 + 1.3, 2.7, 10, 0.12, 3.2, [0.3, 0.3, 0.3], [0.42, 0.4, 0.38]);
          kbox(g, s0, 5, f0 - 0.02, 2.1, 1.4, 0.55, 0.06, [0.94, 0.92, 0.86], null, true);
          if (!mine) { for (const a of [2.0, 2.6]) kcyl(g, s0, a, f0 - 0.6, 0, 0.22, 0.75, 7, [0.6, 0.12, 0.1], [0.5, 0.5, 0.5]); kcyl(g, s0, 8.2, f0 - 0.6, 0, 0.36, 0.36, 9, [0.1, 0.1, 0.11], [0.2, 0.2, 0.2]); }
          exclPush(cx, cz, 7);
        }
        const oc = atSf(s0 + 5, 0);   // for the renderer's crews: the box centre on the centre line, the box frame, the floor's height
        (out.pitBoxes = out.pitBoxes || []).push({ k, s: s0 + 5, ox: oc[0], oz: oc[1], tx, tz, nx: T.nx[i], nz: T.nz[i], hd, base, lane: p.o, wall: p.wall, team: tc, mine, y: yb });
        out.pitBoxes[out.pitBoxes.length - 1].gar = PER ? { band: [base + 8.7, 2.66, 2.94, 4.8], wall: [base + 11.95, 0.02, 2.68, 4.7] }   // (its garage, for the renderer's team colours: the 1930s stall: a fascia on the roof's front edge, a cloth behind the back posts;
          : LK.pits80 ? { band: [base + 8.955, 3.42, 3.92, 4.7], wall: [base + 16.85, 0.03, 3.95, 4.74], jamb: [base + 9, 4.88, 0.25, 3.42], road: 'jamb' }   // Rio's, rioPits: the band over the door, the back wall, the side walls' fronts;
          : { band: [base + 8.955, 3.45, 3.95, 4.7], wall: [base + 15.9, 0.03, 3.9, 4.74], jamb: [base + 9, 4.56, 0.9, 3.45], road: 'jamb' }; }   // the pit building's: the band, the back wall, the front pillars)
      { const pbs = out.pitBoxes; T.pitStands = null;   // the stands on the strip behind the pit wall: Core keeps the player's car off them, a low kerb along that limit
        if (pbs && pbs.length) { T.pitStands = [dS(pbs[0].s) - 1.35, dS(pbs[pbs.length - 1].s) + 1.35];
          const kt = [0.86, 0.86, 0.83], kf = [0.66, 0.67, 0.64];
          for (let q = T.pitStands[0] - 28; q < T.pitStands[1] + 28; q += 2) {
            const s0 = sStart + q, pi = T.pitAt(s0), pj = T.pitAt(s0 + 2); if (!pi || !pj || pi.gap || pj.gap) continue;
            const ai = pi.inner, aj = pj.inner; if (ai - pi.wall < 0.15 && aj - pj.wall < 0.15) continue;
            gp.quadUp(at(s0, ai - 0.15, 0.1), at(s0, ai, 0.1), at(s0 + 2, aj, 0.1), at(s0 + 2, aj - 0.15, 0.1), [kt, kt, kt, kt]);
            gp.quadO(at(s0, ai, 0.02), at(s0 + 2, aj, 0.02), at(s0 + 2, aj, 0.1), at(s0, ai, 0.1), kf, at(s0, ai - 1, 0.05));
            gp.quadO(at(s0 + 2, aj - 0.15, 0), at(s0, ai - 0.15, 0), at(s0, ai - 0.15, 0.1), at(s0 + 2, aj - 0.15, 0.1), kf, at(s0, ai + 1, 0.05)); } } }
      for (const [q0, dq] of [[PD[1] + 30, 4], [PD[2] - 26, -4]]) for (let k = 0; k < 3; k++) {   // knockable cones on the noses where the lane leaves and joins
        const s = sStart + q0 + k * dq, i = T.idx(s), p = T.pitAt(s); if (!p) continue; const o = (T.br[i] + 0.9 + p.o - 3.5) / 2; if (o < T.br[i] + 0.5 || o > p.o - 4) continue;
        const [x, z] = atS(s, o); out.props.push({ kind: 'cone', x, z, yaw: R() * TAU, col: 0 }); }
      { const sE = sStart + PD[1] + 20, pE = T.pitAt(sE);   // the sign at the pit entry: BOKSI with an arrow, the 80 km/h limit
        if (pE) { const [x, z] = atSf(sE, pE.lout + 3.4), i = T.idx(sE), y = hyS(sE), g = scen.get(x, z);
          const c2 = document.createElement('canvas'); c2.width = 256; c2.height = 160; const x2 = c2.getContext('2d');
          x2.fillStyle = '#1f3f8c'; x2.fillRect(0, 0, 256, 160); x2.strokeStyle = '#f4f1ec'; x2.lineWidth = 7; x2.strokeRect(5, 5, 246, 150);
          x2.fillStyle = '#f4f1ec'; x2.font = '900 50px "Russo One", "Arial Black", Arial, sans-serif'; x2.textAlign = 'center'; x2.textBaseline = 'middle'; x2.fillText('BOKSI', 96, 52);
          x2.beginPath(); x2.moveTo(186, 30); x2.lineTo(232, 52); x2.lineTo(186, 74); x2.lineTo(186, 62); x2.lineTo(166, 62); x2.lineTo(166, 42); x2.lineTo(186, 42); x2.closePath(); x2.fill();
          x2.fillStyle = '#f4f1ec'; x2.beginPath(); x2.arc(128, 116, 34, 0, Math.PI * 2); x2.fill(); x2.strokeStyle = '#c8261f'; x2.lineWidth = 9; x2.beginPath(); x2.arc(128, 116, 29, 0, Math.PI * 2); x2.stroke();
          x2.fillStyle = '#16171a'; x2.font = '900 32px "Russo One", "Arial Black", Arial, sans-serif'; x2.fillText('80', 128, 118);
          let fx = -T.tx[i] - T.nx[i] * 0.45, fz = -T.tz[i] - T.nz[i] * 0.45; const fl = Math.hypot(fx, fz); fx /= fl; fz /= fl;
          const bm = new THREE.Mesh(new THREE.PlaneGeometry(4.2, 2.6), new THREE.MeshLambertMaterial({ map: ownTex(new THREE.CanvasTexture(c2)) }));
          bm.position.set(x + fx * 0.14, y + 3.1, z + fz * 0.14); bm.rotation.set(-0.12, Math.atan2(fx, fz), 0, 'YXZ'); bm.castShadow = true; root.add(bm);
          box(g, x, y + 1.8, z, 4.4, 2.8, 0.2, Math.atan2(-fx, fz), [0.86, 0.85, 0.82], [0.86, 0.85, 0.82]);
          for (const q2 of [-1.6, 1.6]) box(g, x + fz * q2, y, z - fx * q2, 0.22, 2.0, 0.22, 0, [0.62, 0.63, 0.66]);
          exclPush(x, z, 3.5); } }
      addM(gl, aMat); addM(gp, lMat);
      if (!PER) {   // (the 1930s: the stalls above, no pit building, paddock or race control)

      if (LK.pits80) podAt = rioPits({ PD, PB, hyS, atSf, at, kbox, kface, scen, board, AT, exclPush, flagAt, TEAM, pq0, pq1, CR });   // (Rio: its 1970s pit building instead)
      else {   // (the modern pit building, its paddock and the Energy Station)
      /* ---- the pit building (300 m, 34 garages): garages open at the front (the crews' boxes in their team colours, the others behind grey
         shutters), two glazed floors above, the roof terrace under a white canopy, the race control tower at the end; the paddock behind ---- */
      const WH = [0.92, 0.92, 0.9], WT = [0.78, 0.78, 0.8], GLS = [0.3, 0.42, 0.55], GLD = [0.2, 0.28, 0.38], SH = [0.72, 0.74, 0.77];
      const gb = (s) => { const p = T.pitAt(s); return p && p.t > 0.999 ? p.o + 12.5 : null; };   // the garages' front (the apron's back edge)
      const crewQ = new Set(); for (let q = pq0, n = 0; q <= pq1 && n < 13; q += 10) { const p = T.pitAt(sStart + q); if (p && p.t >= 0.999) { crewQ.add(q); n++; } }
      const CU = [[-2.4, 14.7], [0, 15.5], [4, 16.2], [9, 16.7], [14.2, 17.6]], CL = [[-2.4, 14.7], [0, 14.95], [4, 15.3], [9, 15.8], [14.2, 17.3]];   // the canopy's profile (from the garages' front)
      let bay0 = null, bay1 = null;
      for (let q = pq0 - Math.floor((pq0 - PB[0]) / 10) * 10; q < PB[1] - 5; q += 10) {   // (the bays line up with the crews' boxes)
        const s0 = sStart + q, f0 = gb(s0 + 5); if (f0 == null) continue;
        const o = f0 + 3.6, ik = T.idx(s0 + 1), g = scen.get(T.px[ik] + T.nx[ik] * o, T.pz[ik] + T.nz[ik] * o), b0 = f0 + 7.2, crew = crewQ.has(q), k = crew ? ((q - pq0) / 10) | 0 : 0;
        kbox(g, s0, 5, o, 4.0, 10.02, 0.4, 7.2, WH, WT);                                                     // the ground floor's ceiling
        kbox(g, s0, 5, b0 - 0.15, 0, 10.02, 4.0, 0.3, WH, null, true);                                       // back wall
        for (const sd of [-1, 1]) { kbox(g, s0, 5 + sd * 4.885, o, 0, 0.25, 4.0, 7.2, WH, null, true); kbox(g, s0, 5 + sd * 4.56, f0 + 0.15, 0, 0.9, 3.3, 0.3, WH, null, true); }   // side walls, front pillars
        kbox(g, s0, 5, f0 + 0.15, 3.3, 10.02, 0.7, 0.3, WH);                                                  // header over the door
        if (crew) {
          kbox(g, s0, 5, f0 - 0.02, 3.45, 9.4, 0.5, 0.05, TEAM[k % TEAM.length]);                           // coloured band
          kbox(g, s0, 5, o, 0, 9.52, 0.03, 6.9, [0.44, 0.46, 0.49], [0.52, 0.54, 0.57], true);                // epoxy floor
          kbox(g, s0, 5, b0 - 0.33, 1.7, 1.5, 0.85, 0.04, [0.07, 0.07, 0.08], null, true); kface(g, s0, 4.31, 5.69, b0 - 0.352, 1.75, 2.5, SCR);   // timing screen
          for (const ca of [1.3, 2.5, 7.5, 8.7]) cabinet(g, s0, ca, b0 - 0.64, 1.15, 1.0, 0.6, [0.2, 0.21, 0.24]);
          for (const ta of [0.85, 9.15]) blankets(g, s0, ta, o - 0.6, 0.03, 3, 0.46, CMP[(k + (ta > 5 ? 1 : 0)) % 3]);
          for (const la of [-1.9, 1.9]) kbox(g, s0, 5 + la, o, 3.92, 0.28, 0.07, 5.8, [0.98, 0.98, 0.94]);
        } else {
          kface(g, s0, 0.55, 9.45, f0 + 0.32, 0.02, 3.3, SH);                                                 // shutter
          for (let y = 0.4; y < 3.3; y += 0.45) kface(g, s0, 0.55, 9.45, f0 + 0.31, y, y + 0.04, [0.6, 0.62, 0.65]);
        }
        // the floors above: glazed, each set back a little behind a white slab, and the roof terrace
        const back = b0 + 4.6;
        kbox(g, s0, 5, (f0 + 0.8 + back) / 2, 4.4, 10.02, 3.6, back - f0 - 0.8, GLS, WH);
        kbox(g, s0, 5, (f0 + back) / 2, 8.0, 10.02, 0.45, back - f0, WH, WT);
        kbox(g, s0, 5, (f0 + 1.4 + back) / 2, 8.45, 10.02, 3.4, back - f0 - 1.4, GLS, WH);
        kbox(g, s0, 5, (f0 + 0.2 + back) / 2, 11.85, 10.02, 0.4, back - f0 - 0.2, WH, [0.84, 0.85, 0.87]);
        kbox(g, s0, 5, f0 + 1.2, 12.25, 10.02, 1.0, 0.1, [0.75, 0.8, 0.85]);                                  // the terrace's glass railing
        for (let p = 0; p + 1 < CU.length; p++) for (const [pr, cl, dn] of [[CU, p === 0 ? [0.86, 0.12, 0.16] : [0.96, 0.96, 0.95], -9], [CL, [0.74, 0.75, 0.78], 9]]) {   // the canopy: a wing (Domenig), cambered, the red leading edge over the apron
          const A = at(s0, f0 + pr[p][0], pr[p][1]), B = at(s0 + 10, f0 + pr[p][0], pr[p][1]), C = at(s0 + 10, f0 + pr[p + 1][0], pr[p + 1][1]), D = at(s0, f0 + pr[p + 1][0], pr[p + 1][1]);
          g.quadO(A, B, C, D, cl, at(s0 + 5, f0 + pr[p][0], pr[p][1] + dn)); }
        if (q % 20 === 0) for (const [lw, yc] of [[f0 + 1.5, 15.0], [b0 + 3.8, 16.0]]) kbox(g, s0, 0.2, lw, 12.25, 0.3, yc - 12.25, 0.3, [0.85, 0.86, 0.88], null, true);   // its columns
        kbox(g, s0, 5, b0 + 2.2, 0, 10.02, 11.9, 4.6, [0.84, 0.84, 0.82], null, true);                        // the back half (offices, the paddock side)
        exclPush(T.px[ik] + T.nx[ik] * o, T.pz[ik] + T.nz[ik] * o, 12);
        if (!bay0) bay0 = { s: s0, f0 }; bay1 = { s: s0 + 10, f0 };
      }
      { const s = sAt(-130), f0 = gb(s);   // the podium's place on the roof terrace: between two of the canopy's columns (at -139.8 and -119.8 m)
        if (f0 != null) { podAt = { s, f0 };
          const i = T.idx(s), [u0, v0, u1, v1] = AUV(AT.rbr), y = hyS(s) + 12.25, Q = (a, o, yy) => { const [x, z] = atSf(s + a, o); return [x, yy, z]; };
          ban.quadO(Q(4, f0 + 1.13, y + 0.05), Q(-4, f0 + 1.13, y + 0.05), Q(-4, f0 + 1.13, y + 1.0), Q(4, f0 + 1.13, y + 1.0), W1, Q(0, f0 + 3, y + 0.5), [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);   // the banner on its railing
          ban.quadO(Q(3, f0 + 4.22, y + 1.75), Q(-3, f0 + 4.22, y + 1.75), Q(-3, f0 + 4.22, y + 3.05), Q(3, f0 + 4.22, y + 3.05), W1, Q(0, f0 + 6, y + 2.4), [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);   // on its backdrop
          for (const a of [4.4, -4.4]) { const [x, z] = atSf(s + a, f0 + 3.4); flagAt(x, y, z, 2.75, LK.flags.podium, 1.8); } } }   // Austrian flags either side (under the canopy)
      for (const [bb, sd] of [[bay0, -1], [bay1, 1]]) if (bb) {   // the canopy's end plates: navy, a red edge along the top
        const e = bb.s + sd * 0.3, ins = at(e, bb.f0 + 6, 15.2), g = scen.get(...atSf(bb.s, bb.f0 + 6).slice(0, 2)), nv = [0.12, 0.16, 0.32], rd = [0.86, 0.12, 0.16];   // (ins: the plate's middle)
        const Pp = [[-3.0, 12.2], [-3.0, 15.9], [14.8, 18.9], [14.8, 12.2]].map(([oo, y]) => [bb.f0 + oo, y]);
        for (const dd of [-0.3, 0.3]) g.quadO(at(e + dd, ...Pp[0]), at(e + dd, ...Pp[1]), at(e + dd, ...Pp[2]), at(e + dd, ...Pp[3]), nv, ins);
        for (let k = 0; k < 4; k++) { const P1 = Pp[k], P2 = Pp[(k + 1) % 4]; g.quadO(at(e - 0.3, ...P1), at(e + 0.3, ...P1), at(e + 0.3, ...P2), at(e - 0.3, ...P2), k === 1 ? rd : nv, ins); }
      }
      { const q = PB[1] - 5, s0 = sStart + q, f0 = gb(s0), o = f0 != null ? f0 + 6 : 38, ik = T.idx(s0), g = scen.get(T.px[ik] + T.nx[ik] * o, T.pz[ik] + T.nz[ik] * o);   // race control: a glazed tower
        kbox(g, s0, 6, o, 0, 12, 18, 12, [0.86, 0.87, 0.88], WH); kface(g, s0, 0.5, 11.5, o - 6.02, 12.5, 17.2, GLD); kbox(g, s0, 6, o, 18, 13, 0.5, 13, WH);
        board(...(() => { const [x, z] = atSf(s0 + 6, o - 6.1); return [x, hyS(s0) + 18.6, z]; })(), T.nx[ik], T.nz[ik], 11, 1.7, AT.rbr);   // (its name board faces the straight)
        exclPush(T.px[ik] + T.nx[ik] * o, T.pz[ik] + T.nz[ik] * o, 14); }
      // the paddock behind the pit building: asphalt, the teams' transporters and motorhomes in rows
      { const gpd = new GB(true), pc = [0.95, 0.95, 0.97];
        for (let q = PB[0] - 20; q < PB[1] + 60; q += 4) { const s0 = sStart + q, i = T.idx(s0), j = T.idx(s0 + 4), f = gb(s0 + 2) || 30.5;   // (on to the Energy Station)
          const A = Pt(i, f + 14, 0.03), B = Pt(i, f + 62, 0.03), C = Pt(j, f + 62, 0.03), D = Pt(j, f + 14, 0.03), uv = (p) => [p[0] / 8, -p[2] / 8];
          gpd.quadUp(A, B, C, D, [pc, pc, pc, pc], [uv(A), uv(B), uv(C), uv(D)]); }
        addM(gpd, aMat);
        for (let q = PB[0], k = 0; q < PB[1]; q += 14, k++) { const s0 = sStart + q, f = gb(s0) || 30.5, tc = TEAM[k % TEAM.length];
          for (const [lw, trk] of [[f + 26, 1], [f + 44, 0]]) { const [x, z, hd] = atSf(s0, lw), y = hyS(s0), g = scen.get(x, z);
            if (trk) { box(g, x, y + 0.3, z, 13.6, 3.6, 2.5, hd, [0.92, 0.92, 0.93], tc); box(g, x + Math.cos(hd) * 7.9, y + 0.3, z + Math.sin(hd) * 7.9, 2.2, 3.2, 2.5, hd, tc, tc);   // a transporter: trailer and tractor
              for (const wa of [-5, -3.6, 5.6, 8.2]) for (const sd of [-1, 1]) box(g, x + Math.cos(hd) * wa - Math.sin(hd) * sd * 1.05, y, z + Math.sin(hd) * wa + Math.cos(hd) * sd * 1.05, 1.0, 1.0, 0.35, hd, [0.08, 0.08, 0.09], null, true); }
            else { box(g, x, y, z, 12, 6.4, 7, hd, [0.95, 0.95, 0.96], tc); box(g, x, y + 6.4, z, 12.6, 0.3, 7.6, hd, tc, tc); kface(g, s0, -5.5, 5.5, lw - 3.52, 1.2, 5.6, GLD); }   // a motorhome: two storeys of glass
            exclPush(x, z, 9); } } }
      // the team pavilion at the paddock's end towards Turn 1: the team's house, three floors of glass under a wide navy roof with
      // the name on top, the top floor set back behind a terrace with sunshades, a pool in front, flags
      { const s0 = sStart + PB[1] + 24, f = gb(s0 + 17) || 30.5, o = f + 40, [cx, cz] = atSf(s0 + 17, o), ik = T.idx(s0 + 17), g = scen.get(cx, cz), NV = [0.12, 0.16, 0.32], RD = [0.86, 0.12, 0.16];
        kbox(g, s0, 17, o, -0.7, 35, 0.85, 25, [0.74, 0.75, 0.77], [0.8, 0.81, 0.82]);                        // the plinth
        kbox(g, s0, 17, o + 1, 0.15, 31, 4.2, 21, GLD, WH, true);                                            // the ground floor, set back
        kbox(g, s0, 17, o, 4.35, 34, 0.45, 24, WH, WT); kbox(g, s0, 17, o, 4.8, 33.4, 3.9, 23.4, GLS, WH, true);
        kbox(g, s0, 17, o, 8.7, 34, 0.45, 24, WH, WT); kbox(g, s0, 17, o + 3.5, 9.15, 28, 3.6, 16, GLD, WH, true);
        kbox(g, s0, 17, o, 12.75, 38, 0.6, 28, NV, [0.66, 0.68, 0.72]);                                      // the roof, overhanging
        { const [rx0, rz0] = atSf(s0 + 17, o), nx = T.nx[ik], nz = T.nz[ik], lx = nz, lz = -nx, Wn = 26, Hn = 6.5, yR = hyS(s0 + 17) + 13.37, [u0, v0, u1, v1] = AUV(AT.ban + BAN.findIndex(b => b[0] === 'BERG'));
          const Q = (a, b) => [rx0 + lx * a + nx * b, yR, rz0 + lz * a + nz * b];   // the name painted on the roof, read from the track (a: to the reader's left, b: away)
          ban.quadO(Q(Wn / 2, -Hn / 2), Q(-Wn / 2, -Hn / 2), Q(-Wn / 2, Hn / 2), Q(Wn / 2, Hn / 2), W1, [rx0, yR - 5, rz0], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); }
        for (const e of [-14.03, 14.03]) kbox(g, s0, 17, o + e, 13.05, 38.1, 0.2, 0.08, RD, null, true);     // (red lines along its edges)
        for (const a of [0.5, 11.7, 22.3, 33.5]) kbox(g, s0, a, o - 11.2, 9.15, 0.3, 3.6, 0.3, WH, null, true);   // its columns at the terrace's edge
        for (const a of [6, 17, 28]) { kcyl(g, s0, a, o - 7.5, 9.15, 0.05, 2.3, 5, [0.8, 0.8, 0.82]); const [ux, uz] = atSf(s0 + a, o - 7.5); cone(g, ux, hyS(s0 + a) + 10.9, uz, 1.5, 0.6, 8, RD, [0.97, 0.97, 0.95], 0);   // sunshades and tables
          kcyl(g, s0, a, o - 7.5, 9.15, 0.5, 0.75, 8, [0.95, 0.95, 0.93], [0.97, 0.97, 0.95]); }
        { const [bx, bz] = atSf(s0 + 17, o - 13.4); board(bx, hyS(s0 + 17) + 13.35, bz, T.nx[ik], T.nz[ik], 20, 3.4, AT.ban + BAN.findIndex(b => b[0] === 'BERG')); }   // (and on its front edge, for the low cameras)
        { const [bx, bz] = atSf(s0 + 17, o - 11.85); board(bx, hyS(s0 + 17) + 5.9, bz, T.nx[ik], T.nz[ik], 12, 1.9, AT.ban + BAN.findIndex(b => b[0] === 'PADDOCK')); }
        kbox(g, s0, 17, o - 17.5, -0.6, 27, 0.75, 6.4, [0.86, 0.86, 0.84], [0.9, 0.9, 0.88]); kbox(g, s0, 17, o - 17.5, -0.6, 26, 0.79, 5.4, [0.2, 0.48, 0.74], [0.26, 0.58, 0.84]);   // the pool (the water over its rim's middle)
        for (const [a, k] of [[6, 'rb'], [17, 'at'], [28, 'st']]) { const [x, z] = atSf(s0 + a, o - 22); flagAt(x, nrGround(x, z), z, 8, k, 2.2); }
        exclPush(cx, cz, 26); }
      }
      }   // (Rio: the else of its 1970s pit building)
    }

    yield;
    /* ---- grandstands along the barriers: tiers following the track and the ground, a seated crowd on every tier, covered stands under a roof
       on columns; the wing on the stand on top of Start-Ziel ---- */
    const crowdMats = [ownTex(PER ? Tex.crowdPic(['#3a3a3e', '#4d4236', '#6e6352', '#2c3040', '#8a7f6a', '#5c5c60', '#d8d4c8', '#665040', '#3d4a3c', '#9a8c72'], 79) : rbCrowdTex(false)), ownTex(rbCrowdTex(true))], crowdG = [new GB(true), new GB(true)];
    const TC = LK.tier || [[0.7, 0.71, 0.74], [0.58, 0.59, 0.62], [0.62, 0.63, 0.66]], RC = LK.roof || [[0.93, 0.94, 0.95], [0.62, 0.64, 0.68], [0.85, 0.86, 0.88]];   // (the tiers' and the roof's colours: concrete and steel, or the 1930s' timber)
    const tierScen = LK.tierCast === false ? new Chunks(128 * CKF) : scen;   // (a look can keep the tiers out of the shadow pass: the roof, the back wall and the columns still cast)
        let nStands = 0; const RT = LK.roofH ? LK.roofH[2] : 0.8;   // (LK.roofH: a look's own roofs over the stands: [front, m behind the stand's front, the back edge's height above the ground, the front's rise over the back]; else over the upper half, 0.8 m up to the front)
    const nearS = (x, z) => { let bd = 1e18, bi = 0; for (let i = 0; i < T.px.length; i++) { const e = (T.px[i] - x) ** 2 + (T.pz[i] - z) ** 2; if (e < bd) { bd = e; bi = i; } } return bi * T.ds; };
    // (front: where a track's sources put the stand's front, m from the centre line: a number, or [at sa, at sb]; else 2.6 m behind the barrier. line: a stand that does not
    // follow the road, by the track's sources: its front edge in the world [x, z, ...], in the track's direction; the tiers go out from it at
    // right angles (the corners eased over 12 m), the sections are counted along it, and sa..sb stay the road's range for the walls and the roadside)
    const standNov = [];   // (LK.standKot: the moved stands' new places [x, z, half depth])
    for (const [sa0, sb0, side, rows, roof, sections, orange, name, front, line] of def.stands || []) {
      const WL = line ? { P: [], cum: [0] } : null;
      if (WL) for (let k = 0; k < line.length; k += 2) { WL.P.push([line[k], line[k + 1]]); if (k) WL.cum.push(WL.cum[WL.cum.length - 1] + Math.hypot(line[k] - line[k - 2], line[k + 1] - line[k - 1])); }
      const wPos = (e) => { const { P, cum } = WL; e = clamp(e, 0, cum[cum.length - 1]); let k = 0; while (k + 2 < P.length && cum[k + 1] < e) k++; const t = (e - cum[k]) / Math.max(1e-6, cum[k + 1] - cum[k]); return [P[k][0] + (P[k + 1][0] - P[k][0]) * t, P[k][1] + (P[k + 1][1] - P[k][1]) * t]; };
      // a station of a stand: on the road's offset curve (s) or on the stand's own line (w: the point and the way out of the stand)
      const stn = (d) => {
        if (!WL) { const s = sAt(d), i = T.idx(s); return { s, i, tx: T.tx[i], tz: T.tz[i], ox: side * T.nx[i], oz: side * T.nz[i], hd: T.hd[i] }; }
        const p = wPos(d), p0 = wPos(d - 6), p1 = wPos(d + 6), l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]), tx = (p1[0] - p0[0]) / l, tz = (p1[1] - p0[1]) / l, s = nearS(p[0], p[1]);
        return { s, i: T.idx(s), w: [p[0], p[1], -tz * side, tx * side], tx, tz, ox: -tz * side, oz: tx * side, hd: Math.atan2(tz, tx) };
      };
      const at = (q, o) => q.w ? [q.w[0] + q.w[2] * o, q.w[1] + q.w[3] * o] : atSf(q.s, side * o);
      const sa = WL ? 0 : sa0, sb = WL ? WL.cum[WL.cum.length - 1] : sb0;
      const frontAt = (d) => Array.isArray(front) ? front[0] + (front[1] - front[0]) * clamp((d - sa) / (sb - sa), 0, 1) : front || 0;
      const kot = !WL && !!(LK.standKot && LK.standKot[name]);   // (LK.standKot, Sepang: stands moved back whose keep-out circles stay where the stand was, 2.6 m behind the barrier, so the random placement all round the lap stays as it was; the new place is cleared after the draws: standNov)
      const dep = 0.95, rise = 0.6, secL = (sb - sa) / sections, gap = sections > 1 ? 3 : 0, cg = crowdG[orange ? 1 : 0];
      for (let sec = 0; sec < sections; sec++) {
        const a = sa + sec * secL + gap / 2, b = sa + (sec + 1) * secL - gap / 2, rows2 = [], st = [];
        // stations every 5 m: the tiers run as straight lines along the stand (the ground at the front, smoothed over +-15 m), the whole
        // profile lifted where the slope behind would come through a tier (that lift smoothed too)
        for (let d = a; d <= b + 0.01; d += Math.min(5, Math.max(1, b - d))) {
          const q = stn(d), i = q.i, f0 = WL ? 0 : Math.max((side > 0 ? T.br[i] : T.bl[i]) + 2.6, frontAt(d)), g0 = nrGround(...at(q, f0).slice(0, 2)) + 0.1; let lift = 0;
          for (let k = 0; k < rows; k++) lift = Math.max(lift, nrGround(...at(q, f0 + (k + 1) * dep).slice(0, 2)) + 0.35 - (g0 + 0.55 + k * rise));
          q.f0 = f0; q.fb = kot ? (side > 0 ? T.br[i] : T.bl[i]) + 2.6 : 0; q.g0 = g0; q.lift = lift; st.push(q);
        }
        const sm = (f, r) => st.map((q, m) => { let t = 0, n = 0; for (let e = -r; e <= r; e++) { t += f(st[clamp(m + e, 0, st.length - 1)]); n++; } return t / n; });
        const lmax = st.map((q, m) => { let v = 0; for (let e = -2; e <= 2; e++) v = Math.max(v, st[clamp(m + e, 0, st.length - 1)].lift); return v; });
        const G0 = sm(q => q.g0, 3), F0 = sm(q => q.f0, 3), L0 = st.map((q, m) => { let t = 0; for (let e = -2; e <= 2; e++) t += lmax[clamp(m + e, 0, st.length - 1)]; return t / 5; });
        st.forEach((q, m) => {   // (the front line smoothed too: round the outside of a bend the barrier's offset wanders)
          const s = q.s, f0 = Math.max(F0[m], q.f0 - 0.4), gy = G0[m] + Math.max(0, L0[m]), prof = [[f0 - 0.3, Math.min(gy, q.g0) - 0.6]]; let y = gy;
          for (let k = 0; k < rows; k++) { const o = f0 + k * dep; y = gy + 0.55 + k * rise; prof.push([o, y], [o + dep, y]); }
          const back = f0 + rows * dep; prof.push([back, y + 1.2], [back + 0.35, y + 1.2], [back + 0.35, nrGround(...at(q, back + 0.5).slice(0, 2)) - 0.5]);
          const pts = prof.map(([o, yy]) => { const [x, z] = at(q, o); return [x, yy, z]; });
          rows2.push({ s, w: q.w, tx: q.tx, tz: q.tz, ox: q.ox, oz: q.oz, hd: q.hd, pts, prof, top: LK.roofH ? gy + LK.roofH[1] : y + 1.2 + 3.1, o0: f0 + (LK.roofH ? LK.roofH[0] : rows * dep * 0.48), o1: back + 0.95 });   // (the roof over the upper half: the low cameras still see the track past it)
        });
        for (let m = 0; m + 1 < rows2.length; m++) {   // the concrete: the front, riser and tread per tier, the back wall; each face looks out of the stand
          const A = rows2[m], B = rows2[m + 1], g = scen.get(A.pts[1][0], A.pts[1][2]), gT = tierScen.get(A.pts[1][0], A.pts[1][2]), n = A.pts.length;
          for (let e = 0; e + 1 < n; e++) { const a0 = A.pts[e], a1 = A.pts[e + 1], b0 = B.pts[e], b1 = B.pts[e + 1], up = Math.abs(a1[1] - a0[1]) < 0.05;
            const o0 = A.prof[e][0], o1 = A.prof[e + 1][0], om = (o0 + o1) / 2, ym = (a0[1] + a1[1]) / 2;
            const [ix, iz] = at(A, up ? om : e >= n - 3 ? om - 1 : om + 1), ins = [ix, up ? ym - 1 : ym, iz];   // (treads: below; risers: behind; the back wall: in front)
            (e >= n - 3 ? g : gT).quadO(a0, a1, b1, b0, up ? TC[0] : e >= n - 3 ? TC[1] : TC[2], ins); }
        }
        for (let m = 0; m + 1 < rows2.length; m++) {   // the crowd on the treads (a strip on each tier)
          const A = rows2[m], B = rows2[m + 1], len = Math.hypot(B.pts[1][0] - A.pts[1][0], B.pts[1][2] - A.pts[1][2]);
          for (let k = 0; k < rows; k++) { const a0 = A.pts[1 + k * 2], a1 = A.pts[2 + k * 2], b0 = B.pts[1 + k * 2], b1 = B.pts[2 + k * 2], v = (k * 0.11) % 1, u0 = (m * 5) / 12;
            cg.quadUp([a0[0], a0[1] + 0.02, a0[2]], [a1[0], a1[1] + 0.02, a1[2]], [b1[0], b1[1] + 0.02, b1[2]], [b0[0], b0[1] + 0.02, b0[2]], [W1, W1, W1, W1], [[u0, v], [u0, v + 0.1], [u0 + len / 12, v + 0.1], [u0 + len / 12, v]]); }
        }
        // (the stairs between the blocks: the aisles of the stands' seats, World.people's standBuild)
        const underWing = (r) => def.wing && side === def.wing[1] && Math.abs(dS(r.s) - def.wing[0]) < 45.5;   // (Start-Ziel: the wing is the roof there)
        if (roof) for (let m = 0; m + 1 < rows2.length; m++) {   // the roof: a slab over the upper half, tilted up towards the track, columns at the back
          const A = rows2[m], B = rows2[m + 1], tA = A.top, tB = B.top, a0 = A.o0, a1 = A.o1, b0 = B.o0, b1 = B.o1;
          if (underWing(A) || underWing(B)) continue;
          const q = (R2, o, y) => { const [x, z] = at(R2, o); return [x, y, z]; };
          const g = scen.get(A.pts[1][0], A.pts[1][2]), rc = RC[0], ru = RC[1];
          g.quadO(q(A, a0, tA + RT), q(B, b0, tB + RT), q(B, b1, tB), q(A, a1, tA), rc, q(A, (a0 + a1) / 2, tA - 5));   // (seen from above: light)
          g.quadO(q(A, a0, tA + RT - 0.3), q(B, b0, tB + RT - 0.3), q(B, b1, tB - 0.3), q(A, a1, tA - 0.3), ru, q(A, (a0 + a1) / 2, tA + 5));
          g.quadO(q(A, a0, tA + RT - 0.3), q(B, b0, tB + RT - 0.3), q(B, b0, tB + RT), q(A, a0, tA + RT), RC[2], q(A, a0 + 3, tA));   // the front edge
          if (m % 2 === 0) { const [x, z] = at(A, a1 - 0.4), y0 = nrGround(x, z) - 0.3; box(g, x, y0, z, 0.5, tA - y0, 0.5, A.hd, [0.86, 0.87, 0.9]); }
        }
        const FB = kot ? sm(q => q.fb, 3) : null;
        rows2.forEach((r, m) => { const c = r.prof[0][0] + rows * dep * 0.5, [x, z] = at(r, kot ? Math.max(FB[m], st[m].fb - 0.4) - 0.3 + rows * dep * 0.5 : c); exclPush(x, z, rows * dep / 2 + 6); CR.exclAdd(x, z, rows * dep / 2 + 3);
          if (kot) { const [x1, z1] = at(r, c); standNov.push([x1, z1, rows * dep / 2]); } });
        for (let m = 0; m < rows2.length; m += 4) { const [x, z] = at(rows2[m], rows2[m].prof[0][0] + rows * dep * 0.5); crowdPts.push(x, z, orange ? 1 : 0.8); }   // (for the crowd's sound)
        if (LK.smoke && orange && sec % 3 === 1 && rows2.length) { const M3 = rows2[rows2.length >> 1], p = M3.pts[1 + Math.max(0, rows - 3) * 2]; smokeL.push([p[0], p[1], p[2], SMK[Math.floor(RX() * 3)], 1.5 + RX() * 0.4]); }   // flares in the orange stands
        if (!roof) for (let m = 2; m < rows2.length - 1; m += 6) { const A = rows2[m], [ob, yb] = A.prof[A.prof.length - 3], [x, z] = at(A, ob + 0.18);   // flags on the back wall of the open stands
          flagAt(x, yb, z, 5, pick(LK.flags.stand[orange ? 0 : 1])); }
        const nk = BAN.findIndex(bn => bn[0] === name); let M2 = rows2[rows2.length >> 1];
        if (M2 && underWing(M2)) M2 = rows2[Math.floor(rows2.length * 0.82)];   // (not on the wing: on the roof beyond it)
        if (nk >= 0 && M2 && !def.brezTabel && (sections === 1 || sec % 5 === 2)) {   // (def.brezTabel: no such boards, Styria) the stand's name, big enough for the high cameras: painted on the roof, or on a board leaning back on top of an open stand's back wall
          const Wd = Math.min(roof ? 24 : 14, (b - a) * 0.8), H = roof ? 3.4 : 2.2, [u0, v0, u1, v1] = AUV(AT.ban + nk), rx = -side * M2.tx, rz = -side * M2.tz;   // (the reader's right, looking at the stand from the track)
          const oN = roof ? M2.o0 + 1.2 : M2.prof[M2.prof.length - 3][0] - 0.4, yN = roof ? M2.top + RT - RT * (oN - M2.o0) / (M2.o1 - M2.o0) + 0.04 : M2.pts[M2.pts.length - 3][1] + 0.05;
          const oF = roof ? oN + H : oN + H * 0.55, yF = roof ? yN - RT * H / (M2.o1 - M2.o0) : yN + H * 0.83, [xn, zn] = at(M2, oN), [xf, zf] = at(M2, oF);
          const A = [xn - rx * Wd / 2, yN, zn - rz * Wd / 2], B = [xn + rx * Wd / 2, yN, zn + rz * Wd / 2], C = [xf + rx * Wd / 2, yF, zf + rz * Wd / 2], D = [xf - rx * Wd / 2, yF, zf - rz * Wd / 2];
          ban.quadO(A, B, C, D, W1, [(xn + xf) / 2 + M2.ox * 1.5, (yN + yF) / 2 - 2, (zn + zf) / 2 + M2.oz * 1.5], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
          if (!roof) { const [xb, zb] = LK.tablaZad ? at(M2, oF + 0.08) : [(xn + xf) / 2, (zn + zf) / 2]; box(scen.get(xf, zf), xb, yN - 0.1, zb, Wd + 0.1, (yF - yN) + 0.1, 0.12, M2.hd, [0.3, 0.31, 0.33], null, true); } }   // (the board it leans on; LK.tablaZad: behind it, else through its middle, over half the name)
        nStands++;
      }
      if (sa0 < 0 && sb0 > 0 && def.wing) {
        // the wing on the stand (2014): a 90 m racing car rear wing on top of Start-Ziel, the stand's roof there: two end plates (dividing the
        // stand), the main plane over the back rows on slim columns, the flap above it, the media centre's glass front under it behind the
        // stand. All of it stays under the line from the high cameras (kino, iso: behind the stand, looking across it) to a car on the
        // near edge of the road (height < 0.88 x offset - 4.4 m); its own mesh, faded out while such a camera is inside it (out.dyn.fade)
        const [wd, wsd] = def.wing, S0 = wd - 45, S1 = wd + 45, nav = [0.11, 0.15, 0.3], red = [0.86, 0.12, 0.16];
        const stl = [0.8, 0.83, 0.87], stl2 = [0.72, 0.75, 0.8], stlD = [0.56, 0.59, 0.64], und = [0.3, 0.33, 0.38], gls = [0.28, 0.4, 0.52], band = [0.9, 0.9, 0.9], flp = [0.1, 0.34, 0.66];
        const wsh = def.wing[2] || 0, WQ = (d, o, y) => { const s = sAt(d), [x, z] = atSf(s, wsd * (o + wsh)); return [x, hyS(s) + y, z]; }, gRel = (d, o) => { const q = WQ(d, o, 0); return nrGround(q[0], q[2]) - q[1]; };
        const g = new GB();
        const up = [[23.2, 13.6], [24.5, 14.4], [27, 15.6], [31, 17.2], [36, 19.0], [41, 20.6]], lo = [[23.5, 12.8], [25, 13.2], [27, 14.0], [31, 15.9], [36, 18.1], [41, 20.2]];
        const fU = [[40.2, 22.0], [42.5, 23.2], [45, 24.3], [47.5, 25.0]], fL = [[40.4, 21.6], [42.5, 22.7], [45, 23.9], [47.5, 24.7]];
        const surf = (prof, d0, d1, cols, below) => { for (let p = 0; p + 1 < prof.length; p++) {
          const A = WQ(d0, ...prof[p]), B = WQ(d1, ...prof[p]), C = WQ(d1, ...prof[p + 1]), D = WQ(d0, ...prof[p + 1]), m = WQ((d0 + d1) / 2, prof[p][0], prof[p][1] + (below ? 30 : -30));
          g.quadO(A, B, C, D, cols(p), m); } };
        for (let d = S0 + 0.7, n = 0; d < S1 - 0.7; d += 5, n++) {   // the planes in 5 m panels along the span: the main plane in steel, the flap blue
          const d1 = Math.min(S1 - 0.7, d + 5);
          surf(up, d, d1, (p) => p === 0 ? red : n % 2 ? stl2 : stl, false); surf(lo, d, d1, () => und, true);
          surf(fU, d, d1, (p) => p === 0 ? red : flp, false); surf(fL, d, d1, () => und, true);
          for (const [pu, pl, c] of [[up[0], lo[0], red], [up[up.length - 1], lo[lo.length - 1], stlD], [fU[0], fL[0], red], [fU[fU.length - 1], fL[fL.length - 1], stlD]])   // leading and trailing edges
            g.quadO(WQ(d, ...pu), WQ(d1, ...pu), WQ(d1, ...pl), WQ(d, ...pl), c, WQ((d + d1) / 2, pu[0] + (c === red ? 5 : -5), pu[1]));
        }
        // the end plates: navy fins through the stand, a red edge along the top
        const pl = [[15, 0], [15, 6.8], [22, 12.2], [40, 21.8], [46, 26], [51, 26], [51, 0]];
        for (const dp of [S0, S1]) {
          const P0 = pl.map(([o, y]) => [o, y === 0 ? gRel(dp, o) - 1 : y]);   // (the foot in the ground)
          for (const sd of [-0.7, 0.7]) { const ins = WQ(dp - sd * 3, 34, 12);
            for (let k = 1; k + 1 < P0.length; k++) g.triO(WQ(dp + sd, ...P0[0]), WQ(dp + sd, ...P0[k]), WQ(dp + sd, ...P0[k + 1]), nav, ins); }
          for (let k = 0; k + 1 < P0.length; k++) { const top = k >= 1 && k <= 4, ins = WQ(dp, 34, 12);
            g.quadO(WQ(dp - 0.7, ...P0[k]), WQ(dp + 0.7, ...P0[k]), WQ(dp + 0.7, ...P0[k + 1]), WQ(dp - 0.7, ...P0[k + 1]), top ? red : nav, ins); }
          const q = WQ(dp, 34, 0); exclPush(q[0], q[2], 22);
        }
        // the media centre under the wing: a glass front with white floor bands, four storeys, flat roof; slim columns under the main plane
        { const o0 = 32.5, o1 = 50.3, yT = 15.2;
          for (let d = S0 + 0.7; d < S1 - 0.7; d += 5) { const d1 = Math.min(S1 - 0.7, d + 5), gb0 = gRel(d, o0) - 0.8, m = WQ((d + d1) / 2, o0 + 8, yT / 2);
            g.quadO(WQ(d, o0, gb0), WQ(d1, o0, gb0), WQ(d1, o0, yT), WQ(d, o0, yT), gls, m);
            for (let f = 1; f <= 3; f++) { const y = gb0 + (yT - gb0) * f / 3.6; g.quadO(WQ(d, o0 - 0.05, y), WQ(d1, o0 - 0.05, y), WQ(d1, o0 - 0.05, y + 0.5), WQ(d, o0 - 0.05, y + 0.5), band, m); }
            g.quadO(WQ(d, o0, yT), WQ(d1, o0, yT), WQ(d1, o1, yT), WQ(d, o1, yT), [0.72, 0.73, 0.75], WQ((d + d1) / 2, o0 + 8, 0));
            g.quadO(WQ(d, o1, gb0), WQ(d1, o1, gb0), WQ(d1, o1, yT), WQ(d, o1, yT), [0.82, 0.82, 0.8], m);
            if (Math.round((d - S0 - 0.7) / 5) % 3 === 1) { const c0 = WQ(d, 31.9, 0), gy0 = nrGround(c0[0], c0[2]);   // a column under the main plane
              box(g, c0[0], gy0 - 0.3, c0[2], 0.6, c0[1] + 16.0 - gy0 + 0.3, 0.6, T.hd[T.idx(sAt(d))], [0.78, 0.8, 0.84], null, true); }
          }
          for (const [dq, k] of [[wd - 22, AT.rbr], [wd + 22, AT.spielberg]]) { const q = WQ(dq, o0 - 0.12, 12.3), i = T.idx(sAt(dq));   // the names on the glass, above the stand's back wall
            board(q[0], q[1], q[2], wsd * T.nx[i], wsd * T.nz[i], 20, 2.4, k); }
          for (let d = S0 + 10; d < S1 - 5; d += 20) { const q = WQ(d, 42, 0); exclPush(q[0], q[2], 14); CR.exclAdd(q[0], q[2], 12); }
        }
        // the name on the main plane, as on a racing car's rear wing: two panels, the text read from the track's side (the high cameras behind
        // the stand are gone: the chase camera's, the replay's and the photos' views)
        const gt = new GB(true), [u0, v0, u1, v1] = AUV(AT.rbr), yo = (o) => { let k = 0; while (k + 2 < up.length && up[k + 1][0] < o) k++; const [a, b] = [up[k], up[k + 1]]; return a[1] + (b[1] - a[1]) * (o - a[0]) / (b[0] - a[0]) + 0.15; };   // (just above the cambered plane)
        for (const dc of [wd - 22, wd + 22]) { const dl = dc - 14, dh = dc + 14, oL = 28.0, oH = 35.0;   // (the text's right: with the traffic, its top: away from the track)
          gt.quadO(WQ(dh, oH, yo(oH)), WQ(dl, oH, yo(oH)), WQ(dl, oL, yo(oL)), WQ(dh, oL, yo(oL)), W1, WQ(dc, 31.5, yo(31.5) - 20), [[u1, v1], [u0, v1], [u0, v0], [u1, v0]]); }
        const fl = [];
        for (const [geo, mt] of [[g, new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true })], [gt, new THREE.MeshLambertMaterial({ map: atlas, transparent: true })]]) {
          const m = new THREE.Mesh(geo.geometry(), mt); m.castShadow = geo === g; m.receiveShadow = true; m.matrixAutoUpdate = false; root.add(m); fl.push({ mesh: m, mat: mt }); }
        const cn = [[S0 - 6, 11], [S1 + 6, 11], [S1 + 6, 56], [S0 - 6, 56]].map(([d, o]) => { const q = WQ(d, o, 0); return [q[0], q[2]]; });
        out.dyn.fade = { list: fl, poly: cn, yTop: hyS(sAt(wd)) + 30, op: 1, t: null };   // (the footprint, a little wider, up to 30 m)
      }
    }
    if (LK.build) LK.build({ def, T, L, sAt, dS, hyS, atSf, nrGround, scen, exclPush, excluded, nrNear, CR, crowdG, crowdPts, root, out, W1 });   // (a track's own buildings: js/world-aguascalientes.js)
    addM(crowdG[0], crowdUV(new THREE.MeshLambertMaterial({ map: crowdMats[0], vertexColors: true }), 1, 0.11, 0.1)); addM(crowdG[1], crowdUV(new THREE.MeshLambertMaterial({ map: crowdMats[1], vertexColors: true }), 1, 0.11, 0.1));

    yield;
    /* ---- marshal posts, turn numbers, braking boards ---- */
    const mPosts = [];   // (the posts' places: js/world-rbring-dan.js puts the race day's marshals at them)
    const roomSide = (s) => { let l = 0, r = 0; for (let d = -30; d <= 30; d += 6) { const i = T.idx(s + d); l += T.bl[i]; r += T.br[i]; } return r > l ? 1 : -1; };
    for (let d = 200, k = 0; !PER && !LK.noPosts && d < L - 480; d += 360, k++) {   // (LK.noPosts: a track's own huts where the map has them, LK.extra: Pembrey) marshal post: a white hut with an orange roof and a flag pole
      const s0 = sAt(d), side = k % 2 ? roomSide(s0) : -roomSide(s0), mv = LK.postMv && LK.postMv[d], s = mv ? sAt(d + mv[0]) : s0;   // (LK.postMv: { d: [metres along the road, metres behind the barrier] }, a hut moved clear of the barrier: Zandvoort)
      const [x, z, i] = onSide(s, side, mv ? mv[1] : 2.4), y = nrGround(x, z), g = scen.get(x, z);
      if (excluded(x, z) || (side === PSD && PD && T.pitAt(s))) continue;
      box(g, x, y - 0.2, z, 2.4, 2.5, 2.2, T.hd[i], [0.94, 0.94, 0.92], [0.95, 0.45, 0.1], true);
      box(g, x - T.nx[i] * side * 0.4, y + 1.1, z - T.nz[i] * side * 0.4, 1.6, 0.6, 2.25, T.hd[i], [0.2, 0.28, 0.36], null, true);
      const fx = x + T.tx[i] * 1.8, fz = z + T.tz[i] * 1.8; cyl(g, fx, y, fz, 0.05, 4.2, 5, [0.85, 0.85, 0.87]); API.flags.add(fx, y + 4, fz, T.hd[i], [[0.98, 0.84, 0.1]], 0.9, 0.6);   // (the cloth waves: js/world-zastave.js)
      { const lx = x - T.tx[i] * 1.9, lz = z - T.tz[i] * 1.9, nx = -T.nx[i] * side, nz = -T.nz[i] * side;   // the digital flag panel on its post, a green light towards the road
        box(g, lx, y, lz, 0.14, 3.1, 0.14, T.hd[i], [0.5, 0.51, 0.54], null, true); box(g, lx + nx * 0.1, y + 2.6, lz + nz * 0.1, 1.0, 0.75, 0.16, T.hd[i], [0.1, 0.1, 0.11]);
        box(g, lx + nx * 0.2, y + 2.72, lz + nz * 0.2, 0.62, 0.5, 0.04, T.hd[i], [0.35, 1.0, 0.4], null, true); }
      exclPush(x, z, 5); CR.avoid(x, z, 2.5); mPosts.push({ s, side });
    }
    let nTV = 0;
    (PER ? [] : def.turns || []).forEach(([tx0, tz0], k) => {   // TV camera towers: scaffolding outside the big corners, a platform with a cameraman under an umbrella
      if (LK.tvSkip.includes(k)) return;   // (not at the kinks)
      const i0 = T.nearestIdx(tx0, tz0), side = T.k[i0] > 0 ? -1 : 1, [sTV, sRec] = (LK.tvAt || {})[k] || [30, 70], s = i0 * ds + sTV, i = T.idx(s); if (side === PSD && PD && T.pitAt(s)) return;   // (LK.tvAt: a corner's own metres past its middle for the tower and the truck)
      const [x, z] = onSide(s, side, 7), y = nrGround(x, z), g = scen.get(x, z), hd = T.hd[i], ph = 6.5; if (excluded(x, z) || nrSlope(x, z) > 0.5) return;
      const st = [0.62, 0.63, 0.66], c = Math.cos(hd), sn = Math.sin(hd), at2 = (a, b) => [x + c * a - sn * b, z + sn * a + c * b];
      for (const [a, b] of [[-1.1, -1.1], [1.1, -1.1], [1.1, 1.1], [-1.1, 1.1]]) { const [px, pz] = at2(a, b); box(g, px, y - 0.3, pz, 0.12, ph + 0.3, 0.12, hd, st, null, true); }
      for (let h = 1.6; h < ph; h += 1.6) for (const [a, b, w2, d2] of [[0, -1.1, 2.3, 0.08], [0, 1.1, 2.3, 0.08], [-1.1, 0, 0.08, 2.3], [1.1, 0, 0.08, 2.3]]) { const [px, pz] = at2(a, b); box(g, px, y + h, pz, w2, 0.08, d2, hd, st, null, true); }
      { const [px, pz] = at2(0, 0); box(g, px, y + ph, pz, 2.7, 0.15, 2.7, hd, [0.45, 0.46, 0.5]);   // the platform, the cameraman and his camera, an umbrella
        const fx = -T.nx[i] * side, fz = -T.nz[i] * side, mx = px - fx * 0.3, mz = pz - fz * 0.3;
        box(g, mx, y + ph + 0.15, mz, 0.45, 0.85, 0.3, hd, [0.18, 0.2, 0.26], null, true); box(g, mx, y + ph + 1.0, mz, 0.5, 0.65, 0.34, hd, [0.95, 0.5, 0.1], null, true); box(g, mx, y + ph + 1.65, mz, 0.28, 0.28, 0.28, hd, [0.85, 0.66, 0.52], [0.25, 0.18, 0.12], true);
        box(g, px + fx * 0.45, y + ph + 1.3, pz + fz * 0.45, 0.5, 0.42, 0.42, hd, [0.13, 0.13, 0.15], null, true); box(g, px + fx * 0.95, y + ph + 1.36, pz + fz * 0.95, 0.3, 0.3, 0.3, hd, [0.08, 0.08, 0.09], null, true);
        box(g, px, y + ph + 0.15, pz, 0.06, 2.6, 0.06, hd, st, null, true); cone(g, px, y + ph + 2.4, pz, 1.4, 0.55, 8, [0.95, 0.95, 0.93], [0.86, 0.12, 0.16], 0); }
      exclPush(x, z, 4); CR.avoid(x, z, 2.2); nTV++;
      if (LK.recov.includes(k)) {   // (Styria: at Turns 1, 3 and 4) a recovery truck and the medical car behind the barrier after the corner
        const s2 = i0 * ds + sRec, i2 = T.idx(s2), [rx, rz] = onSide(s2, side, 5), ry = nrGround(rx, rz), hd2 = T.hd[i2], c2 = Math.cos(hd2), s3 = Math.sin(hd2), gr = scen.get(rx, rz);
        if (!excluded(rx, rz) && nrSlope(rx, rz) < 0.3) {
          box(gr, rx + c2 * 2.6, ry + 0.4, rz + s3 * 2.6, 2.2, 2.3, 2.4, hd2, [0.98, 0.72, 0.1], [0.95, 0.95, 0.93], true);   // the truck: cab, flat bed, the crane and its beacons
          box(gr, rx - c2 * 1.4, ry + 0.4, rz - s3 * 1.4, 5.4, 0.9, 2.4, hd2, [0.3, 0.31, 0.34], [0.36, 0.37, 0.4], true);
          box(gr, rx - c2 * 2.6, ry + 1.3, rz - s3 * 2.6, 0.5, 2.6, 0.5, hd2, [0.98, 0.72, 0.1], null, true); box(gr, rx - c2 * 1.4, ry + 3.7, rz - s3 * 1.4, 3.0, 0.35, 0.35, hd2, [0.98, 0.72, 0.1], null, true);
          box(gr, rx + c2 * 2.9, ry + 2.7, rz + s3 * 2.9, 0.9, 0.18, 1.6, hd2, [0.95, 0.5, 0.05], null, true);
          const mx = rx - c2 * 9, mz = rz - s3 * 9, my = nrGround(mx, mz);   // the medical car: white, red and yellow stripes, blue lights
          if (!excluded(mx, mz)) { box(gr, mx, my + 0.3, mz, 4.6, 0.9, 1.9, hd2, [0.95, 0.95, 0.94], [0.95, 0.95, 0.94], true); box(gr, mx - c2 * 0.3, my + 1.2, mz - s3 * 0.3, 2.5, 0.6, 1.7, hd2, [0.2, 0.24, 0.3], [0.95, 0.95, 0.94], true);
            box(gr, mx, my + 0.7, mz, 4.62, 0.22, 1.92, hd2, [0.86, 0.12, 0.14], null, true); box(gr, mx, my + 0.92, mz, 4.62, 0.12, 1.92, hd2, [0.98, 0.84, 0.1], null, true);
            box(gr, mx - c2 * 0.3, my + 1.8, mz - s3 * 0.3, 0.3, 0.14, 1.2, hd2, [0.2, 0.4, 1.0], null, true); }
          exclPush(rx - c2 * 3, rz - s3 * 3, 9); CR.avoid(rx - c2 * 3, rz - s3 * 3, 7);
        }
      }
    });
    // behind the spectators on the grass: food stalls with striped awnings and rows of portable toilets
    for (const [a, b, sd] of def.ga || []) for (let d = a + 40, n = 0; d < b - 30; d += 85, n++) {
      const s = sAt(d), [x, z, i] = onSide(s, sd, 21), y = nrGround(x, z), g = scen.get(x, z), hd2 = T.hd[i], c2 = Math.cos(hd2), s3 = Math.sin(hd2), fx = -T.nx[i] * sd, fz = -T.nz[i] * sd;
      if (excluded(x, z) || nrSlope(x, z) > 0.35) continue;
      if (n % 2 === 0) { const ac = [[0.86, 0.12, 0.16], [0.12, 0.3, 0.7], [0.98, 0.6, 0.1]][(n >> 1) % 3];   // a stall: the booth, its counter towards the track, an awning
        box(g, x, y - 0.3, z, 4.2, 3.0, 2.6, hd2, [0.95, 0.94, 0.9], [0.9, 0.9, 0.88], true); box(g, x + fx * 1.45, y, z + fz * 1.45, 4.0, 1.1, 0.4, hd2, ac, null, true);
        box(g, x + fx * 1.7, y + 2.6, z + fz * 1.7, 4.6, 0.12, 1.6, hd2, ac, [0.97, 0.97, 0.95], true);
        for (const q of [-1.4, 1.4]) cyl(g, x + fx * 2.9 + c2 * q, y, z + fz * 2.9 + s3 * q, 0.25, 1.05, 6, [0.5, 0.35, 0.2], [0.6, 0.45, 0.28]); }   // (standing tables)
      else if (!PER) for (let q = -2; q <= 2; q++) box(g, x + c2 * q * 1.3, y - 0.1, z + s3 * q * 1.3, 1.15, 2.35, 1.15, hd2, [0.16, 0.4, 0.8], [0.9, 0.9, 0.9], true);   // portable toilets
      exclPush(x, z, 6); CR.avoid(x, z, 4.5);
    }
    (LK.nums ? def.turns || [] : []).forEach(([tx0, tz0], k) => {   // turn numbers on boards behind the barrier on the outside of each turn
      const i = T.nearestIdx(tx0, tz0), side = T.k[i] > 0 ? -1 : 1, s = i * ds; if (side === PSD && PD && T.pitAt(s)) return;
      const [x, z] = onSide(s, side, 1.8), y = nrGround(x, z), g = scen.get(x, z), fx = -T.nx[i] * side, fz = -T.nz[i] * side;
      for (const o of [-0.7, 0.7]) box(g, x + T.tx[i] * o, y - 0.3, z + T.tz[i] * o, 0.12, 3.3, 0.12, T.hd[i], [0.55, 0.56, 0.58]);
      board(x, y + 2.0, z, -fx, -fz, 2.2, 1.3, AT.num + k);
      board(x + fx * 0.02, y + 2.0, z + fz * 0.02, fx, fz, 2.2, 1.3, AT.num + k); exclPush(x, z, 3); CR.avoid(x, z, 1.5);
    });
    for (const c of PER ? [] : T.corners) {   // braking boards (300, 200, 100 m) before the slow corners, on the outside
      if (c.sev < 3) continue; const side = -c.dir;
      // (opt-in: one set a corner and none across another: not where Track.brakeBoards has the corner's boards, nor a board with another slow corner between it and its own (a 300 or 200 also not from inside another corner nor across another's Track.brakeBoards; the 100 stays, so no corner loses its last board); its place stays clear, so the rest of the scenery stands as before)
      const own = LK.tableEnkrat && T.brakeBoards().some(z => Math.abs(((z.s - c.i0 * ds) % L + L * 1.5) % L - L / 2) < 60);
      [300, 200, 100].forEach((m, k) => { const s = wrapS(c.i0 * ds - m + 30), i = T.idx(s); if ((side > 0 ? T.br[i] : T.bl[i]) < w + 3 || (side === PSD && PD && T.pitAt(s))) return;
        if (LK.tableEnkrat && (own || T.corners.some(o => o !== c && o.sev >= 3 && wrapS((m > 100 ? o.i1 : o.i0) * ds - s) < m - 30) || (m > 100 && T.brakeBoards().some(z => wrapS(z.s - s) < m - 30)))) { const [x, z] = onSide(mimo(s, side, 1.6), side, 1.6); exclPush(x, z, 3); return; }
        const s1 = mimo(s, side, 1.6), b = T.looseBoard(m, s1, side);   // (on the verge inside the barrier, where a car can knock it over: drawn with Track.brakeBoards' by World; its old place stays clear, so the rest of the scenery stands as before)
        if (b) { const [x, z] = onSide(s1, side, 1.6); exclPush(x, z, 3); if (!b.dup) (out.bbOwn || (out.bbOwn = [])).push(b); return; }
        signPost(s, side, 1.6, AT.brake + k, 1.6, 1.1, 1.3); });
    }
    if (T.drs) { const kD = AT.ban + BAN.findIndex(b => b[0] === 'DRS');   // DRS boards where each zone opens, on the side with more room
      for (const z of T.drs) { const s = sAt(z.act), side = roomSide(s); if (side === PSD && PD && T.pitAt(s)) continue; signPost(s, side, 1.4, kD, 2.4, 1.0, 1.6); } }
    if (!LK.gravel) { const bn = (t) => AT.ban + BAN.findIndex(b => b[0] === t), cells = LK.runoff.map(bn), gp = new GB(true);
      let n = 0;
      for (const c of T.corners) {   // painted names on the wide asphalt run-offs outside the corners, across them (read from the cars coming in)
        if (c.sev < 2) continue; const side = -c.dir, flag = side > 0 ? T.gravR : T.gravL, bar = side > 0 ? T.br : T.bl, i1c = c.i1 < c.i0 ? c.i1 + N : c.i1;
        let bi = -1, bw = 0; for (let k = c.i0; k <= i1c + 20; k++) { const i = k % N, wd = bar[i] - w - T.curbW; if (flag[i] && wd > bw) { bw = wd; bi = i; } }
        if (bi < 0 || bw < 13) continue;
        const o0 = w + T.curbW + 2.2, o1 = Math.min(bar[bi] - 1.6, o0 + 15), s0 = bi * ds, s1 = s0 + (o1 - o0) / 4, [u0, v0, u1, v1] = AUV(cells[n++ % 3]);
        const Q = (s, o) => { const [x, z] = atSf(s, side * o); return [x, hyS(s) + 0.036, z]; }, oL = side < 0 ? o1 : o0, oR = side < 0 ? o0 : o1;   // (the text's left on the driver's left)
        const mc = atSf(s0, side * (o0 + o1) / 2); gp.quadO(Q(s0, oL), Q(s0, oR), Q(s1, oR), Q(s1, oL), W1, [mc[0], hyS(s0) - 5, mc[1]], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]);
      }
      const mp = addM(gp, new THREE.MeshLambertMaterial({ map: atlas, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 })); if (mp) mp.castShadow = false; }

    yield;
    /* ---- more of the big day: a video wall at Turn 1, flag poles with the Austrian colours along the straight, tents and camper vans at the
       campsites on the fields, farms around ---- */
    let nScr = 0, nPh = 0;
    {
      const SW = 11.6, SH = 6;
      const vidWall = (x, z, fx, fz) => {   // a video wall on its post, the screen towards (fx, fz): its pictures change (rbScreenTex, World.update)
        const y = nrGround(x, z), g = scen.get(x, z), fa = Math.atan2(fz, fx), rx = fz, rz = -fx, cx = x + fx * 0.72, cz = z + fz * 0.72, y0 = y + 8.5, y1 = y0 + SH;   // (r: the viewer's right)
        box(g, x, y - 0.3, z, 1.2, 8.3, 1.2, fa, [0.3, 0.31, 0.34]); box(g, x, y + 8, z, 1.4, SH + 1, SW + 0.8, fa, [0.1, 0.1, 0.11], [0.16, 0.16, 0.18]);
        scrG.quadO([cx - rx * SW / 2, y0, cz - rz * SW / 2], [cx + rx * SW / 2, y0, cz + rz * SW / 2], [cx + rx * SW / 2, y1, cz + rz * SW / 2], [cx - rx * SW / 2, y1, cz - rz * SW / 2], W1, [x, y0 + SH / 2, z], [[0, 0], [0.25, 0], [0.25, 1], [0, 1]]);
        exclPush(x, z, 8); CR.avoid(x, z, 4); nScr++;
      };
      const t1 = !PER && !LK.noVid && def.turns && def.turns[0]; if (t1) {   // the video wall at the Steiermark stand, facing Turn 1
        const i = T.nearestIdx(t1[0], t1[1]), [x, z] = onSide(i * ds - 45, -1, 30), fx = T.px[i] - x, fz = T.pz[i] - z, fl = Math.hypot(fx, fz); vidWall(x, z, fx / fl, fz / fl); }
      for (const [nm, sd, at] of LK.vid) {   // more across the track from the stands, facing them: at the stand's middle, or `at` metres after the
        const st = (def.stands || []).find(q => q[7] === nm); if (!st) continue;   // start for a stand in several blocks (Styria's hill, 413-845 m)
        const s = sAt(at != null ? at : (st[0] + st[1]) / 2), i = T.idx(s);
        for (const ex of [16, 22, 28, 12]) { const [x, z] = onSide(s, sd, ex); if (excluded(x, z) || nrSlope(x, z) > 0.3 || (sd === PSD && PD && T.pitAt(s))) continue;
          const fx = T.px[i] - x, fz = T.pz[i] - z, fl = Math.hypot(fx, fz); vidWall(x, z, fx / fl, fz / fl); break; }
      }
      for (let d = LK.poles[0]; d < LK.poles[1]; d += 24) {   // flag poles on top of the grandstand's front (Styria: red-white-red)
        if (Math.abs(d) < 20) continue; const [x, z] = onSide(sAt(d), LK.poles[2], 1.4), y = nrGround(x, z);
        cyl(scen.get(x, z), x, y, z, 0.07, 9, 5, [0.88, 0.88, 0.9]); flagL.push([x, y + 9, z, WROT + (RX() - 0.5) * 0.3, FL[LK.flags.pole], 1.6, 1.1]);
        CR.avoid(x, z, 0.5);
      }
      // the fans on the grass: flags on poles among them, orange smoke rising here and there
      for (const [a, b, sd] of def.ga || []) {
        for (let d = a; d <= b; d += 20) { const [x, z] = onSide(sAt(d), sd, 7); crowdPts.push(x, z, 0.9); }
        for (let d = a + 12; d < b - 8; d += 20 + RX() * 16) { const [x, z] = onSide(sAt(d), sd, 3.5 + RX() * 9); if (excluded(x, z) || nrSlope(x, z) > 0.6) continue;
          flagAt(x, nrGround(x, z), z, 4.5 + RX() * 1.5, pick(LK.flags.ga)); CR.avoid(x, z, 0.6); }
        if (LK.smoke) for (let n = Math.max(1, Math.round((b - a) / 200)), k = 0; k < n; k++) { const [x, z] = onSide(sAt(a + (b - a) * (k + 0.5) / n + (RX() - 0.5) * 30), sd, 5 + RX() * 5);
          if (!excluded(x, z)) smokeL.push([x, nrGround(x, z) + 0.8, z, SMK[Math.floor(RX() * 3)], 1.4 + RX() * 0.4]); }
      }
      // photographers behind the barriers at Turns 1, 3, 4 and 10 (tabards, the long white lenses on the track), standing or kneeling: at the
      // apex on the inside, past it on the outside where no grandstand is
      const TB = [[0.98, 0.55, 0.1], [0.98, 0.84, 0.12], [0.2, 0.55, 0.3]], dk = [0.14, 0.15, 0.18], skin = [0.85, 0.66, 0.52];
      for (const k of LK.photo) {
        const tn = def.turns && def.turns[k]; if (!tn) continue;
        const i0 = T.nearestIdx(tn[0], tn[1]), out1 = T.k[i0] > 0 ? -1 : 1;
        for (const [off, side] of [[-14, -out1], [-9, -out1], [-4, -out1], [18, out1], [24, out1], [44, out1]]) {
          const s = i0 * ds + off, [x, z, i] = onSide(s, side, 2.1); if (excluded(x, z) || nrSlope(x, z) > 0.45 || (side === PSD && PD && T.pitAt(s))) continue;
          const y = nrGround(x, z), g = scen.get(x, z), fx = -T.nx[i] * side, fz = -T.nz[i] * side, px = -fz, pz = fx, rot = Math.atan2(fz, fx), kn = RX() < 0.35, tb = TB[Math.floor(RX() * 3)], h = kn ? 0.42 : 0;
          if (LK.link && LK.link(x, z, 1)) continue;   // (none on the circuit's other tarmac, Pembrey; after the random numbers, so the rest of the scenery stays as it was)
          if (kn) { box(g, x - fx * 0.12, y, z - fz * 0.12, 0.5, 0.45, 0.34, rot, dk, null, true); }   // (kneeling: the legs folded under)
          else for (const sd of [-1, 1]) box(g, x + px * sd * 0.1, y, z + pz * sd * 0.1, 0.15, 0.88, 0.15, rot, dk, null, true);
          const yb = y + 0.86 - h;
          box(g, x, yb, z, 0.24, 0.6, 0.42, rot, tb, null, true);                                             // the tabard
          box(g, x, yb + 0.6, z, 0.22, 0.25, 0.2, rot, skin, [0.22, 0.17, 0.12], true);                      // the head (the hair on top)
          box(g, x + fx * 0.28, yb + 0.35, z + fz * 0.28, 0.36, 0.1, 0.44, rot, dk, null, true);            // the arms up to the camera
          box(g, x + fx * 0.22, yb + 0.5, z + fz * 0.22, 0.16, 0.16, 0.16, rot, [0.08, 0.08, 0.09], null, true);   // the camera at the eye
          box(g, x + fx * 0.55, yb + 0.51, z + fz * 0.55, 0.52, 0.14, 0.14, rot, [0.93, 0.93, 0.9], null, true);   // the lens
          CR.avoid(x, z, 0.8); nPh++;
        }
      }
    }
    yield;
    // campsites and farms on the open land (the land cover's meadows) 120-420 m from the track, level ground, nothing else there
    const tcols = [[0.85, 0.16, 0.14], [0.15, 0.36, 0.8], [0.95, 0.75, 0.12], [0.2, 0.62, 0.3], [0.92, 0.92, 0.9], [0.98, 0.5, 0.1]];
    const carPk = (x, z, rot, col) => { const g = scen.get(x, z), y = nrGround(x, z), c = Math.cos(rot), s = Math.sin(rot);
      parkedCar(g, x, y, z, rot, col); };
    const tent = (x, z, rot, col) => { const g = scen.get(x, z), y = nrGround(x, z); box(g, x, y, z, 3.2, 1.9, 3.2, rot, col, null, true); gable(g, x, y + 1.9, z, 3.5, 3.5, 1.0, rot, [col[0] * 0.8, col[1] * 0.8, col[2] * 0.8], col); };
    const van = (x, z, rot) => { const g = scen.get(x, z), y = nrGround(x, z); box(g, x, y + 0.35, z, 6.4, 2.6, 2.3, rot, [0.95, 0.95, 0.93], [0.9, 0.9, 0.88], true); box(g, x + Math.cos(rot) * 2.4, y + 1.6, z + Math.sin(rot) * 2.4, 1.2, 0.7, 2.32, rot, [0.2, 0.26, 0.34], null, true); };
    const openAt = (x, z) => nrLC(x, z) === 0 && !excluded(x, z) && nrSlope(x, z) < 0.12 && nrDist(x, z) > 90;
    let nCamp = 0, nFarm = 0;
    for (let tries = 0, camps = 0; tries < 400 && camps < LK.camps; tries++) {
      const x = P.x0 + 200 + R() * (P.x1 - P.x0 - 400), z = P.z0 + 200 + R() * (P.z1 - P.z0 - 400), rd = nrDist(x, z); if (rd < 120 || rd > 360 || !openAt(x, z)) continue;
      camps++; const rot = R() * TAU;
      for (let k = 0; k < 34; k++) { const a = (k % 6) * 9 - 22, b = Math.floor(k / 6) * 9 - 22, px = x + Math.cos(rot) * a - Math.sin(rot) * b, pz = z + Math.sin(rot) * a + Math.cos(rot) * b;
        if (!openAt(px, pz) || R() < 0.2) continue; const r = R();
        if (r < 0.45) tent(px, pz, rot + (R() - 0.5) * 0.4, tcols[Math.floor(R() * tcols.length)]); else if (r < 0.75) van(px, pz, rot + (R() - 0.5) * 0.3); else carPk(px, pz, rot + (R() - 0.5) * 0.3, vary(LK.shirts[Math.floor(R() * LK.shirts.length)], R, 0.2));
        nCamp++; }
      for (let k = 0; k < 4; k++) { const a = Math.floor(RX() * 5) * 9 - 17.5, b = Math.floor(RX() * 5) * 9 - 17.5, fx = x + Math.cos(rot) * a - Math.sin(rot) * b, fz = z + Math.sin(rot) * a + Math.cos(rot) * b;   // flags between the tents
        if (openAt(fx, fz)) flagAt(fx, nrGround(fx, fz), fz, 6, pick(LK.flags.camp), 1.9); }
      exclPush(x, z, 42);
    }
    for (let tries = 0; !PER && tries < 300 && nFarm < (LK.farms == null ? 7 : LK.farms); tries++) {   // (LK.farms: how many, 7 by default; none in a city forest park: Biķernieki) a farm: in Styria a white house under a dark roof and a timber barn, at Bathurst a homestead under red iron and a shed
      const x = P.x0 + 120 + R() * (P.x1 - P.x0 - 240), z = P.z0 + 120 + R() * (P.z1 - P.z0 - 240), rd = nrDist(x, z); if (rd < 150 || rd > 420 || !openAt(x, z)) continue;
      const rot = R() * TAU, g = scen.get(x, z), y = nrGround(x, z), c = Math.cos(rot), s = Math.sin(rot), bx2 = x - s * 16, bz2 = z + c * 16;
      if (!openAt(bx2, bz2)) continue;
      const FM = LK.farm; box(g, x, y - 0.5, z, 14, 6.8, 9, rot, FM.wall, null, true); gable(g, x, y + 6.3, z, 15, 10.2, 4.4, rot, FM.roof, FM.end);
      const g2 = scen.get(bx2, bz2), y2 = nrGround(bx2, bz2); box(g2, bx2, y2 - 0.5, bz2, 18, 6.5, 11, rot, FM.barn, null, true); gable(g2, bx2, y2 + 6, bz2, 19, 12, 4.8, rot, FM.barnRoof, FM.barnEnd);
      exclPush(x - s * 8, z + c * 8, 22); nFarm++;
    }

    let nCars = 0, nHouse = 0;
    const RH = rng(4331), HW = [[0.93, 0.9, 0.82], [0.92, 0.92, 0.88], [0.7, 0.42, 0.32], [0.62, 0.38, 0.3], [0.86, 0.8, 0.66]], HR = [[0.62, 0.2, 0.14], [0.5, 0.54, 0.56], [0.3, 0.42, 0.34], [0.66, 0.68, 0.7]];   // (Bathurst's houses: weatherboard, cream, red and brown brick; red, grey, green iron and zinc roofs)
    const house = (x, z, rot) => {   // Bathurst: a house on its block: weatherboard or brick under an iron roof, now and then a corrugated rainwater tank beside it
      const w2 = 9 + RH() * 4, d2 = 7.5 + RH() * 3, y = nrGround(x, z), g = scen.get(x, z), wc = HW[Math.floor(RH() * HW.length)], rc = HR[Math.floor(RH() * HR.length)];
      box(g, x, y - 0.6, z, w2, 3.6, d2, rot, wc, null, true); gable(g, x, y + 2.95, z, w2 + 0.9, d2 + 0.9, 1.5 + RH() * 0.6, rot, rc, wc);
      if (RH() < 0.45) { const c = Math.cos(rot), sn = Math.sin(rot), tx = x + c * (w2 / 2 + 1.4), tz = z + sn * (w2 / 2 + 1.4); cyl(g, tx, nrGround(tx, tz) - 0.1, tz, 1.1, 2.3, 8, [0.66, 0.68, 0.7], [0.6, 0.62, 0.64]); }
      exclPush(x, z, 9); nHouse++; };
    if (LK.street) for (const side of [-1, 1]) for (let d = LK.street[0]; d < LK.street[1]; d += 24 + RH() * 14) {   // Bathurst: the houses along the climb after Turn 1, behind the walls, side on to the road
      const [x, z, i] = onSide(sAt(d), side, 15 + RH() * 8);
      if (RH() < 0.65 && !excluded(x, z) && nrLC(x, z) !== 1 && nrSlope(x, z) < 0.3) house(x, z, T.hd[i]); }
    if (LK.hillCamp) {   // Bathurst: the fans' camp on the top of the hill behind the spectators: tents, camper vans and cars in a jumble, flags, smoke from the barbecues
      const [a, b, sd] = LK.hillCamp, RC = rng(4341), bbq = { per: 8, life: 5, lifeV: 2, rise: 5, riseV: 3, flare: 0 };
      for (let d = a; d < b; d += 8) for (let o = 26; o < 80; o += 7.5) {
        const [x0, z0, i] = onSide(sAt(d), sd, o), x = x0 + (RC() - 0.5) * 4, z = z0 + (RC() - 0.5) * 4, cl = nrLC(x, z), r = RC();
        if (cl === 1 || cl === 3 || excluded(x, z) || nrSlope(x, z) > 0.22 || r < 0.25) continue;
        const rot = T.hd[i] + (RC() - 0.5) * 0.8;
        if (r < 0.6) tent(x, z, rot, tcols[Math.floor(RC() * tcols.length)]); else if (r < 0.8) van(x, z, rot); else carPk(x, z, rot, vary(LK.shirts[Math.floor(RC() * LK.shirts.length)], RC, 0.2));
        if (RC() < 0.12) flagAt(x + 2.5, nrGround(x + 2.5, z), z, 6, pick(LK.flags.camp), 1.9);
        if (RC() < 0.08) smokeL.push([x - 2.5, nrGround(x - 2.5, z) + 0.9, z, [0.78, 0.77, 0.75], 0.7, bbq]);
        exclPush(x, z, 4); CR.avoid(x, z, 3); nCamp++;
      }
    }
    const cutBank = [];   // (Bathurst: the bank over the cutting, rows of points; built with the terrain, in its grass and colours)
    if (LK.cut) {   // Bathurst: the rock cutting at Turn 4: a raw face of shale, clay and sandstone in layers behind the wall on the hill's side, low enough
      // not to hide the road from the high camera, leaning back so the camera sees it, its top a bank of grass sloping back to the hillside (cutBank), a few fallen boulders at its foot
      const [c0, c1] = LK.cut, RK = rng(4342), im = T.idx(sAt((c0 + c1) / 2));
      const up = (sd) => { const [x, z] = atSf(sAt((c0 + c1) / 2), sd * ((sd > 0 ? T.br[im] : T.bl[im]) + 25)); return nrGround(x, z); };
      const RC = [[0.36, 0.32, 0.28], [0.62, 0.47, 0.31], [0.53, 0.5, 0.45], [0.55, 0.37, 0.27]];   // dark shale, ochre clay, grey sandstone, red-brown
      const rockAt = (x, z, y) => { const t = y * 1.15 + P.n2(x * 0.6, z * 0.6) * 2.4, b = Math.floor(t), A = RC[((b % 4) + 4) % 4], B = RC[(((b + 1) % 4) + 4) % 4], k = 0.86 + 0.26 * P.n1(x * 1.9 + 40, z * 1.9);
        return [0, 1, 2].map(q => lerp(A[q], B[q], sstep(0.72, 1, t - b)) * k); };   // (the layers by height, wavy; lighter and darker in patches)
      for (const side of [up(1) > up(-1) ? 1 : -1]) {
        let prev = null;
        for (let d = c0; d <= c1 + 0.01; d += 2) {
          const s0 = sAt(d), i = T.idx(s0), bar = side > 0 ? T.br[i] : T.bl[i], f = Math.min(sstep(c0, c0 + 25, d), sstep(c1, c1 - 25, d)), h = (2.8 + 2.4 * P.n4(T.px[i] * 0.4, T.pz[i] * 0.4)) * f, y0 = hyS(s0);
          const at = (o, y) => { const [x, z] = atSf(s0, side * o); return [x, y0 + y, z]; };
          const row = [at(bar + 1.0, -0.3), at(bar + 1.8, h * 0.3), at(bar + 3.0, h * 0.62), at(bar + 4.3, h * 0.88), at(bar + 5.2, h)], cols = row.map(q => rockAt(q[0], q[2], q[1] - y0));
          cols[0] = cols[0].map(v => v * 0.62);   // (the foot damp, in the wall's shadow)
          const ins = (() => { const [x, z] = atSf(s0, side * (bar - 2)); return [x, y0 - 3, z]; })(), g = scen.get(row[0][0], row[0][2]);
          if (prev) for (let e = 0; e < 4; e++) g.quadO(prev.row[e], row[e], row[e + 1], prev.row[e + 1], null, ins, null, [prev.cols[e], cols[e], cols[e + 1], prev.cols[e + 1]]);
          prev = { row, cols };
          cutBank.push({ side, pts: [[bar + 5.2, h], [bar + 7.5, h * 1.02], [bar + 13, h * 0.8], [bar + 24, null]].map(([o, y]) => { const [x, z] = atSf(s0, side * o), gy = nrGround(x, z) + 0.05; return [x, y == null ? gy : Math.max(y0 + y, gy), z]; }) });
          if (f > 0.5 && RK() < 0.12) { const [x, z] = atSf(s0, side * (bar + 1.6)); rock(g, x, y0 + 0.3, z, 0.6 + RK() * 0.6, 0.5 + RK() * 0.4, 0.6 + RK() * 0.5, RK() * TAU, rockAt(x, z, 0.5), RK, 0.3); }
          for (const o of [5, 12]) { const [ex, ez] = atSf(s0, side * (bar + o)); exclPush(ex, ez, 5); }
        }
      }
    }
    if (LK.roos && !(World.noAnimals && World.noAnimals(API.T && API.T.def))) {   // (a circuit has no animals, 24. 11. 2026: World.noAnimals, js/world-zivali.js)
    //   // Bathurst: kangaroos in mobs on the open pastures 60-220 m from the road (out.dyn.roos: World.update moves them)
      const RR = rng(4343), L2 = [], ok = (x, z) => nrLC(x, z) !== 1 && nrDist(x, z) > 30 && nrSlope(x, z) < 0.35;
      for (let tries = 0, mobs = 0; tries < 500 && mobs < 7; tries++) {
        const x = P.x0 + 150 + RR() * (P.x1 - P.x0 - 300), z = P.z0 + 150 + RR() * (P.z1 - P.z0 - 300), rd = nrDist(x, z);
        if (rd < 60 || rd > 220 || nrLC(x, z) !== 0 || nrSlope(x, z) > 0.25 || excluded(x, z)) continue;
        mobs++;
        for (let n = 3 + Math.floor(RR() * 4), q = 0; q < n; q++) { const rx = x + (RR() - 0.5) * 22, rz = z + (RR() - 0.5) * 22; if (ok(rx, rz) && !excluded(rx, rz)) L2.push({ x: rx, z: rz, yaw: RR() * TAU, sc: 0.8 + RR() * 0.35, run: 0, ph: 0, fx: 1, fz: 0 }); }
      }
      if (L2.length) { const mesh = new THREE.InstancedMesh(auRooGeo(), new THREE.MeshLambertMaterial({ vertexColors: true }), L2.length); mesh.castShadow = true; mesh.frustumCulled = false; mesh.name = 'kangaroos'; root.add(mesh);
        out.dyn.roos = { mesh, L: L2, gH: nrGround, ok, t: null }; auRoos(out.dyn.roos, 0, null); }
    }

    yield;
    // where the car parks were (the built-up land of the land cover round the circuit, 45-420 m from the track, level ground): the fans' camp,
    // the motorhomes and caravans, the fans' area (campLot in js/world.js: the user's choice, »Združi kamp navijačev in avtodom in prikolice in
    // prostor za navijače«), a kind to each 48 m block, as each circuit has them on a race weekend (Styria and Bathurst all three, Rio its fans'
    // area: a city); merged into the scenery, lots aligned with the main straight
    { const LC = P.L, a0 = T.hd[T.idx(sStart)], ID = T.def.id, MIX = ID === 'rio' ? [0, 0, 1] : ID === 'bathurst' ? [0.45, 0.35, 0.2] : [0.4, 0.35, 0.25];
      for (let j = 0; !PER && j < LC.nz && nCars < 220; j++) for (let i = 0; i < LC.nx && nCars < 220; i++) {
        if (P.lc[j * LC.nx + i] !== 3) continue;
        const x = LC.x0 + (i + 0.5) * LC.cell, z = LC.z0 + (j + 0.5) * LC.cell, rd = nrDist(x, z);
        if (LK.town && rd > LK.town) {   // Bathurst: the town past the car parks: houses on their blocks along the street grid
          if (rd < 420 && nHouse < 600 && !excluded(x, z) && nrSlope(x, z) < 0.2 && RH() < 0.55) house(x, z, a0 + ((Math.floor(x / 96) + Math.floor(z / 96)) & 1 ? Math.PI / 2 : 0));
          continue;
        }
        if (rd < 45 || rd > 420 || excluded(x, z) || nrSlope(x, z) > 0.08 || P.pad(x, z, 0) !== 0 || (LK.lotOk && !LK.lotOk(x, z))) continue;   // (LK.lotOk: a world's own roads, laid later: Sosnová's)
        const rot = a0 + ((Math.floor(x / 64) + Math.floor(z / 64)) & 1 ? Math.PI / 2 : 0), hb = crH(Math.floor(x / 48), Math.floor(z / 48), 83);
        const kind = hb < MIX[0] ? 'kamp' : hb < MIX[0] + MIX[1] ? 'avtodomi' : 'navijaci'; campLot(scen.get(x, z), nrGround, x, z, rot, kind, i * 7 + j); (out.lots || (out.lots = [])).push([x, z, rot, kind]); nCars++;   // (nCars: the lots; out.lots: where, for the tests and the people)
        exclPush(x, z, 11);
      }
    }

    const PK = { root, tex, scen, exclPush, CR, out, matV }, parkSt = PARK ? cpPark(PK) : null;   // (Crystal Palace: the lakes, the sculptures, the terraces, the mast, the houses)
    const xScen = garZ.length ? Object.assign(Object.create(scen), { get(x, z) { for (let k = 0; k < garZ.length; k += 2) if ((x - garZ[k]) ** 2 + (z - garZ[k + 1]) ** 2 < 49) return xScen.off || (xScen.off = new GB()); return scen.get(x, z); } }) : scen;   // (not where a garage stands: Batangas' OSM pit building, its front 0.8 m before the player's garage; the piece is built and dropped)
    const ziC0 = ZI ? new Map([...scen.map].map(([k, g]) => [k, g.C.length])) : null, ziR0 = ZI ? root.children.length : 0;   // (winter: what the world's own scenery adds is snowed in below)
    const xSt = LK.extra ? LK.extra({ root, tex, scen: xScen, exclPush, excluded, CR, out, matV, naCesti, vergeAt }) : null;   // (a world's own scenery, before the crowds and the trees keep clear of it: Silkeborg's mounds, buildings, fences)
    if (ZI) {   // the snow blanket over what LK.extra put on the land (roadside tufts, flowers, leaf litter, soil and field patches): what lies flat is snow, what stands shows as dry stalks through it (only the plants' greens and, lying flat, the soil's and the litter's browns and the heather's purple: not walls, posts, boards)
      const sn = [0, 0, 0], snow = (x, z, up, c, o, low) => { const r = c[o], g = c[o + 1], b = c[o + 2]; if (!((g > r * 1.08 && g > b * 1.15) || (low && r < 0.85 && r > b * 1.4 && g > b * 1.3 && g > r * 0.8) || (up && r > b * 1.25 && g > b * 1.1 && g > r * 0.62) || (up && r > g * 1.2 && r < 0.7 && g < 0.45 && b > g * 0.7))) return false; snowC(x, z, sn); const k = up ? 1 : 0.93, d = up ? 1 : 0.97; c[o] = lerp(c[o], sn[0] * d, k); c[o + 1] = lerp(c[o + 1], sn[1] * d, k); c[o + 2] = lerp(c[o + 2], sn[2] * d * 0.985, k); return up; },
        deep = (x, y, z) => y - nrGround(x, z) < 0.3;   // (what lies flat on the ground, soil and litter and low heather, is under the blanket: sunk out of sight, its snow would be a plate of another white on the ground's; low: the dry straw of the tufts up to the blanket's 0.9 m)
      for (const [k, g] of scen.map) { const st = g.A ? 4 : 3; for (let o = ziC0.get(k) || 0, v = o / st; o < g.C.length; o += st, v++) if (snow(g.P[v * 3], g.P[v * 3 + 2], g.N[v * 3 + 1] > 0.8, g.C, o, deep(g.P[v * 3], g.P[v * 3 + 1] - 0.6, g.P[v * 3 + 2])) && deep(g.P[v * 3], g.P[v * 3 + 1], g.P[v * 3 + 2])) g.P[v * 3 + 1] -= 1; }
      for (let q = ziR0; q < root.children.length; q++) root.children[q].traverse(m => { const G = m.geometry, a = G && m.name === 'rob' && !m.isInstancedMesh && G.attributes.color, p = a && G.attributes.position, nr = a && G.attributes.normal; if (!a || !p) return;
        for (let v = 0; v < a.count; v++) if (snow(p.getX(v), p.getZ(v), !!nr && nr.getY(v) > 0.8, a.array, v * a.itemSize, deep(p.getX(v), p.getY(v) - 0.6, p.getZ(v))) && deep(p.getX(v), p.getY(v), p.getZ(v))) p.setY(v, p.getY(v) - 1); a.needsUpdate = p.needsUpdate = true; });
    }

    yield;
    /* ---- spectators on the grass (the hill between Turns 3 and 4, the infield), fans along the fences, a few everywhere ---- */
    {
      const M = { first: 1.4, gap: 1.2, excluded, below: 4, above: 30, sit: 0.35, flag: PER ? 0 : 0.1, maxSlope: 0.9 };   // (the 1930s: no fans' flags in the crowd)
      const run = (d0, d1, side, o) => crowdRun(CR, sStart + d0, sStart + d1, side, Object.assign({}, M, o));
      for (const [a, b, sd] of def.ga || []) run(a, b, sd, { rows: 9, dens: 0.55, gap: 1.35, clump: 0.7, label: 'RBR ga' });
      run(LK.straight[0], LK.straight[1], LK.straight[2], { rows: 2, dens: 0.12, clump: 0.9, strip: false, label: 'RBR straight' });   // (Styria: the other side is the pit lane)
      for (const sd of [-1, 1]) run(300, L - 470, sd, { rows: 2, dens: 0.05, clump: 0.95, strip: false, label: 'RBR groups' });
      if (LK.trees === 'rio') rioPre(CR, run, exclPush, sStart);   // Rio: the samba group, the people on the banks
      for (const e of CR.circ) exclPush(e.x, e.z, e.r);   // the forest keeps clear of them
    }

    yield;
    /* ---- the woods: spruce and beech where the land cover has forest, bushes on the scrub, lone trees on the meadows and round the farms ---- */
    const tMat = new THREE.MeshLambertMaterial({ vertexColors: true, side: LK.woods && LK.woods.obe ? THREE.DoubleSide : THREE.FrontSide });
    const WD = LK.woods, AU = LK.trees === 'au' || LK.trees === 'bt', RIO = LK.trees === 'rio', TG = WD ? WD.geo : RIO ? rioTreeGeo : LK.trees === 'bt' ? btGumGeo : AU ? auTreeGeo : def.id === 'rbring' && LK.drevesa ? LK.drevesa : nrTreeGeo, NSP = WD ? WD.n : RIO ? 3 : 2;   // (LK.woods: a world's own trees, Silkeborg's)   // (Styria: spruce and beech; Bathurst: eucalypts and wattle; Rio: palms, tropical trees, mangroves)
    const tk = PARK ? [] : [...Array(NSP)].map((q, k) => new IChunks(TG(k), tMat, 128));   // near the road: casting shadows
    const tf = PARK ? [] : [...Array(NSP)].map((q, k) => new IChunks(TG(k + NSP), tMat, 192));   // more than 70 m out: cheaper, no shadows (as on the Nordschleife)
    const fl = RIO ? new IChunks(rioFlowerGeo(), tMat, 512) : null; let nBloom = 0;   // (Rio: the trees in bloom, in big chunks: a few draws)
    let nTrees = PARK ? cpTrees({ root, R, excluded, dens }) : 0;   // (Crystal Palace: the park's old trees)
    if (!PARK) {
      const Lt = NRC * NRT, maxT = Math.round(60000 * dens), CR0 = WD ? WD.cr : RIO ? [0.3, 0.42, 0.45] : AU ? [0.24, 0.4] : [0.3, 0.33];   // (crown radius / width of a spruce, a beech (a eucalypt, a wattle): the forest floor under it)
      for (let tj = 0; tj < G.ntz && nTrees < maxT; tj++) for (let ti = 0; ti < G.ntx && nTrees < maxT; ti++) {
        if (!G.on[tj * G.ntx + ti]) continue;
        const xa = G.x0 + ti * Lt, za = G.z0 + tj * Lt;
        for (let zz = za; zz < za + Lt; zz += 6.2) for (let xx = xa; xx < xa + Lt; xx += 6.2) {
          const x = xx + (R() - 0.5) * 5.4, z = zz + (R() - 0.5) * 5.4, rd = nrDist(x, z), r1 = R(), r2 = R();
          if (rd > LOD.radius(260)) continue;
          if (rd > LOD.radius(70) && ((Math.floor(xx / 6.2) + Math.floor(zz / 6.2)) & 1)) continue;   // farther out every other spot, bigger trees
          const cl = nrLC(x, z), far = rd > 70;
          const p = WD ? WD.p[cl] : RIO ? RIO_TP[cl] : AU ? (cl === 1 ? (LK.trees === 'bt' ? 0.42 : 0.55) : cl === 2 ? 0.2 : 0.022) : cl === 1 ? 0.9 : cl === 2 ? 0.003 : cl === 3 ? 0.012 : 0.012;   // (Styria: class 2 is farmland; Bathurst: open eucalypt woods, lone gums in the paddocks)
          if (r1 > p || (WD && rd < WD.near)) continue;   // (WD.near: no random trees so near the lap, the world's own list (WD.at) instead: Buriram's, by the canopy height)
          if (rd < 48) { const nn = nrNear(x, z); if (nn.i >= 0 && nn.dd < 3.5) continue; if (nn.i >= 0 && nn.dd < 8 && r2 < 0.4) continue; }
          if (excluded(x, z) || (P.pad(x, z, 0) !== 0 && !(LK.padTrees && LK.padTrees(x, z))) || (RIO && (rioWet(x, z, 3) || rioPylon(x, z)))) continue;   // (not on the level pit complex either, nor in the lagoon; LK.padTrees: trees on a world's own pad: Lombok's stream swales)
          const y = nrGround(x, z); let sp, hgt, wid;
          if (WD) [sp, hgt, wid] = WD.pick(cl, R, far, x, z);
          else if (RIO) [sp, hgt, wid] = rioTree(cl, R, far);
          else if (AU) { sp = R() < (cl === 1 ? 0.8 : cl === 2 ? 0.3 : 0.85) ? 0 : 1;   // a eucalypt 15-27 m (crowns high and loose), or a wattle 3-6 m
            hgt = sp === 0 ? (15 + R() * 12) * (far ? 1.05 : 1) : 3 + R() * 3.5; wid = hgt * (sp === 0 ? 0.62 + R() * 0.2 : 1.1 + R() * 0.3); }
          else { sp = cl === 1 ? (P.n1(x * 2.2 + 500, z * 2.2) < 0.62 + (R() - 0.5) * 0.3 ? 0 : 1) : 1;
            hgt = sp === 0 ? (13 + R() * 7) * (far ? 1.1 : 1) : (10 + R() * 5) * (far ? 1.15 : 1); wid = hgt * (sp === 0 ? 0.82 : 0.95 + R() * 0.25); }
          if (sp === 3) { const b = RIO_BLOOM[Math.floor(R() * RIO_BLOOM.length)], k = 0.92 + R() * 0.12; fl.add(x, y - 0.1, z, R() * TAU, wid, hgt, [b[0] * k, b[1] * k, b[2] * k]); nrShade(x, z, wid * 0.42, 1); nTrees++; nBloom++; continue; }   // (Rio: in bloom)
          const cv = 0.86 + R() * 0.28, rot = R() * TAU, ca = cv * (0.95 + R() * 0.1), cb = cv * (0.95 + R() * 0.1);   // (the same draws as before: the woods stay where they were)
          if (naCesti(x, z, 0) || (WD && WD.skip && WD.skip(x, z))) continue;   // (none on a side road, nor where a world's own woods leave one out after the draws: WD.skip)
          (far ? tf : tk)[sp].add(x, y - 0.1, z, rot, wid, hgt, [ca, cv, cb]);
          nrShade(x, z, wid * CR0[sp], 1); nTrees++;
        }
      }
      if (WD && WD.at) for (const [x, z, sp, hgt, wid] of WD.at(R)) {   // (a world's own trees at their places)
        if (excluded(x, z) || naCesti(x, z, 0)) continue;
        if (WD.skip && WD.skip(x, z)) { for (let k = 0; k < 4; k++) R(); continue; }
        const cv = 0.86 + R() * 0.28; (nrDist(x, z) > 70 ? tf : tk)[sp].add(x, nrGround(x, z) - 0.1, z, R() * TAU, wid, hgt, [cv * (0.95 + R() * 0.1), cv, cv * (0.95 + R() * 0.1)]);
        nrShade(x, z, wid * CR0[sp], 1); nTrees++;
      }
    }
    // Realizem G: the measured hue (js/world-rastje.js) on the leaves (the unit trees' green vertices, the trunks keep theirs) and on the ground's
    // material, asked while the ground's colours are still the game's own; World.rastje.aktivna leaves every other track as it was
    const rbLt = World.rastje ? World.rastje.listje(def, tk.concat(tf)) : null;
    const rbRt = World.rastje ? World.rastje.tla(def, { lc: nrLC, dist: nrDist, gcol: nrGCol, avg: gMat.map.avgCol, x0: G.x0, z0: G.z0, x1: G.x0 + G.ntx * NRC * NRT, z1: G.z0 + G.ntz * NRC * NRT }) : null;
    if (rbRt) gMat.color.setRGB(rbRt[0], rbRt[1], rbRt[2]);
    if (rbRt || rbLt) out.rastje = { moc: World.rastje.MOC, tla: rbRt, drevesa: rbLt };
    if (WD && WD.done) WD.done();   // (the ground such a world keeps clear from here on)
    for (const [x, z, h] of standNov) exclPush(x, z, h + 6);   // (LK.standKot: the random trees are drawn, so the moved stands' new places are clear from here on too)
    tk.forEach((t, k) => { if (def.id === 'rbring' && LK.sencaDreves && LK.sencaDreves(t, k, root, LOD.tier, rbLt)) return; t.addTo(root, true); });   // (Styria: a beech's shadow from a lighter crown, js/world-rbring-kraj.js)
    if (fl) fl.addTo(root, false);   // (no shadows of their own: a few draws less)
    for (const t of tf) t.addTo(root, false);

    yield;
    /* ---- terrain tiles and the grass verges out past the barriers (256 m chunks), coloured now: the forest floor under the trees ---- */
    let nTiles = 0, nStb = 0;
    {
      const grp = new THREE.Group(); root.add(grp); out.ground = grp;
      for (let k = 0; k < tiles.length; k += 3) { const m = new THREE.Mesh(nrTileGeo(tiles[k], tiles[k + 1], tiles[k + 2] === 1 ? 1 : 4), gMat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m); nTiles++; }
      // the lawns out past the barriers, mown in stripes too: MOW_B darker bands along the track from 3.5 m past the barrier (the terrain's own
      // colour and grass, a deeper green, fading out 20-36 m out), 5 cm over the ground; not on the pit side of the pit lane, under the stands and
      // the buildings, where the lawn is another part of the track's, nor where the inside of a bend would fold them; woods and scrub keep their
      // own ground (the land cover's built-up cells by the track are mostly its own lawns: striped too)
      const own = (x, z, i) => { const n = nrNear(x, z), d = Math.abs(n.i - i); return n.i >= 0 && Math.min(d, N - d) < 30; };
      // (Styria: no bands on the hay meadow on the left from 1474 to 2077 m, a field and not the circuit's lawn; they fade out over 24 m at its ends)
      const MEADOW = def.id === 'rbring' ? (i, side) => { if (side > 0) return 1; const m = (((i * ds - sStart) % L) + L) % L; return 1 - sstep(1450, 1474, m) * sstep(2101, 2077, m); } : null;
      const mowPt = (i, side, o) => { const p = Pt(i, side * o, 0), x = p[0], z = p[2]; if (excluded(x, z) || !own(x, z, i)) return null;
        const f = (1 - nrLCf(x, z, 1)) * (1 - nrLCf(x, z, 2)) * sstep(36, 20, o - (side > 0 ? T.br[i] : T.bl[i])) * (MEADOW ? MEADOW(i, side) : 1), c = nrGCol(x, z);
        return f < 0.05 ? null : { p: [x, nrGround(x, z) + 0.05, z], c: c.map((v, k) => v * (1 - MOW_D[k] * f)), g: c, f }; };
      // (Styria: a band that stops at a road, a stand or a wood fades out over MEHKO m before it, so no dark rectangle ends square in the grass;
      // and the lawns out there are mown less often than the verge inside the fence: the bands a little fainter. Drawing only)
      const MEHKO = def.id === 'rbring' ? Math.max(2, Math.round(18 / ds)) : 0, mowMem = new Map(), mowIn = (i, side, b) => {
        const key = (i * 2 + (side > 0 ? 1 : 0)) * MOW_B + b; let q = mowMem.get(key); if (q !== undefined) return q;
        const oa = (side > 0 ? T.br[i] : T.bl[i]) + 3.5 + b * 2 * MOW_O, ob = oa + MOW_O, fold = side * T.k[i] > 0 ? 0.7 / Math.abs(T.k[i]) : 1e9, pit = side === PSD && PD && (T.pitAt(i * ds) || T.pitAt(i * ds + 20) || T.pitAt(i * ds - 20));
        const A = !pit && ob < fold ? mowPt(i, side, oa) : null, B = A ? mowPt(i, side, ob) : null; q = B ? [A, B] : null; mowMem.set(key, q); return q; };
      const mowSoft = (i, side, b) => { const q = mowIn(i, side, b); if (!q) return null; let k = 1; while (k < MEHKO && mowIn((i + k) % N, side, b) && mowIn((i - k + N) % N, side, b)) k++;
        const m = 0.72 * sstep(0, MEHKO, k - 1); return q.map(e => ({ p: e.p, c: e.g.map((v, h) => v * (1 - MOW_D[h] * e.f * m)) })); };
      for (let c0 = 0; c0 < N; c0 += CH) {
        const gv = new XRB(true), pv = [-1, -1], pw = [null, null], pm = [new Array(MOW_B).fill(-1), new Array(MOW_B).fill(-1)];
        for (let ii = c0, iE = Math.min(c0 + CH, N); ii <= iE; ii++) {
          if (LK.vStep && ii % LK.vStep && ii !== iE) continue;   // (opt-in, Kildare: every vStep-th section of the verge and lawn bands; the chunk's last kept, so no seams)
          const i = ii % N;
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, bar = side > 0 ? T.br[i] : T.bl[i], fold = side * T.k[i] > 0 ? 0.7 / Math.abs(T.k[i]) : 1e9, pit = side === PSD && PD && (T.pitAt(i * ds) || T.pitAt(i * ds + 20) || T.pitAt(i * ds - 20));
            if (MOW_S > 1 && ii % MOW_S && ii !== iE) continue;   // (LK.mowStep: a row of the bands every MOW_S samples: the ground under them is no finer)
            for (let b = 0; b < MOW_B; b++) {
              const oa = bar + 3.5 + b * 2 * MOW_O, ob = oa + MOW_O, S2 = MEHKO ? mowSoft(i, side, b) : null, A = MEHKO ? S2 && S2[0] : !pit && ob < fold ? mowPt(i, side, oa) : null, B = MEHKO ? S2 && S2[1] : A ? mowPt(i, side, ob) : null;
              if (!B) { pm[si][b] = -1; continue; }
              const q = side > 0 ? [A, B] : [B, A], r = gv.row(q.map(e => e.p), q.map(e => e.c), q.map(e => [e.p[0] / 14, -e.p[2] / 14]));
              if (pm[si][b] >= 0) gv.link(pm[si][b], r, 0, 1); pm[si][b] = r;
            }
          }
          for (const side of [-1, 1]) {
            const si = side > 0 ? 1 : 0, vr = rbVerge(i, side), [o1, h1] = vr[1], [o2, h2] = vr[2], band = [];
            for (let b = 1; b <= MOW_N; b++) { const o = Math.min(o1 + b * MOW_W, o2), h = h1 + (h2 - h1) * (o - o1) / (o2 - o1); band.push([o, h], [o, h]); }   // (each edge twice: a sharp change of colour)
            const pr = [vr[0], vr[1], ...band, vr[2], vr[3], vr[4]], nb = 2 + 2 * MOW_N;
            const pts = pr.map(([o, h]) => Pt(i, side * o, h)), cols = pr.map(([o], k) => { const p = pts[k]; if (k === 0 && LK.edge) { const e = LK.edge, q = 0.75 + 0.5 * P.n3(p[0] * 0.6 + 50, p[2] * 0.6); return [vg[0] * lerp(1, e[0], q), vg[1] * lerp(1, e[1], q), vg[2] * lerp(1, e[2], q)]; }   // (Bathurst: the edge by the asphalt worn and dusty, in patches)
              if (k <= nb) { const c = k < 2 ? vg : (Math.floor((k - 1) / 2) % 2 ? vg : vgD); if (!PER) return c;
                const f = 1 + (P.n4(p[0] * 0.7, p[2] * 0.7) - 0.5) * 0.2 + (P.n3(p[0] * 1.5 + 80, p[2] * 1.5) - 0.5) * 0.12, y = sstep(0.58, 0.8, P.n4(p[0] * 0.5 - 300, p[2] * 0.5 + 120)) * 0.5;   // (the 1930s park: the verges in patches, some drier)
                return [c[0] * f * (1 + y * 0.2), c[1] * f * (1 + y * 0.04), c[2] * f * (1 - y * 0.3)]; } const gc = nrGCol(p[0], p[2]); return k === nb + 1 ? [lerp(vg[0], gc[0], 0.5), lerp(vg[1], gc[1], 0.5), lerp(vg[2], gc[2], 0.5)] : gc; });
            if (LK.verge) LK.verge(cols, pr, nb, i, side);   // (Rio: worn to dust along the asphalt)
            if (ZI) for (let k = 0; k < cols.length; k++) { const c = snowC(pts[k][0], pts[k][2], []); cols[k] = k === 0 ? [c[0] * 0.93, c[1] * 0.935, c[2] * 0.94] : c; }   // (the winter: snow, greyer slush by the asphalt)
            const ordered = side > 0 ? { p: pts, c: cols } : { p: pts.slice().reverse(), c: cols.slice().reverse() };   // rows run left -> right
            const rv = gv.row(ordered.p, ordered.c, ordered.p.map(p => [p[0] / 14, -p[2] / 14]));
            const ow = side > 0 ? pr.map(e => e[0]) : pr.map(e => e[0]).reverse(), qw = pw[si];
            if (pv[si] >= 0) for (let k = 0; k < ow.length - 1; k++) if (Math.abs(ow[k + 1] - ow[k]) > 1e-3 || Math.abs(qw[k + 1] - qw[k]) > 1e-3) gv.link(pv[si], rv, k, k + 1);   // (not the bands of no width, nor between an edge's two points)
            pv[si] = rv; pw[si] = ow;
          }
        }
        for (const S of SCP) S.robovi(gv, c0, Math.min(c0 + CH, N), nrGCol);   // (the side roads' grass edges out to the lawn)
        addM(gv, gMat);
      }
      if (ZI) {   // the winter: the snow ploughed off the track in a bank before the barriers on both sides (not along the pits), rising and falling along it
        const sb = new GB(), st = Math.max(1, Math.round(4 / ds)), WH = [0.97, 0.98, 1.0], SH = [0.86, 0.89, 0.95];
        const vh = (i, side, o) => { const vr = rbVerge(i, side); for (let k = 1; k < vr.length; k++) if (o <= vr[k][0]) return vr[k - 1][1] + (vr[k][1] - vr[k - 1][1]) * clamp((o - vr[k - 1][0]) / Math.max(1e-3, vr[k][0] - vr[k - 1][0]), 0, 1); return vr[vr.length - 1][1]; };
        for (const side of [-1, 1]) {
          const sec = (i) => {   // the bank's section at i: its foot towards the track, its two crests, its foot at the barrier; null where there is none
            const bar = side > 0 ? T.br[i] : T.bl[i]; if (bar - w - T.curbW < 3 || (side === PSD && PD && (T.pitAt(i * ds) || T.pitAt(i * ds + 20) || T.pitAt(i * ds - 20)))) return null;
            const H = lerp(ZI.bank[0], ZI.bank[1], P.n3(T.px[i] * 0.07 + 5 * side, T.pz[i] * 0.07)) * (0.85 + 0.3 * P.n5(T.px[i] * 0.4, T.pz[i] * 0.4)), wd = 0.9 + H * 1.3;
            return [[bar - 0.2 - wd, 0], [bar - 0.2 - wd * 0.55, H], [bar - 0.2 - wd * 0.2, H * 0.86], [bar - 0.2, 0.05]].map(([o, h]) => Pt(i, side * o, vh(i, side, o) + h));
          };
          let a = sec(0);
          for (let i = 0; i < N; i += st) {
            const j = (i + st) % N, b = sec(j);
            if (a && b) { const ins = [(a[1][0] + b[2][0]) / 2, a[0][1] - 3, (a[1][2] + b[2][2]) / 2];
              sb.quadO(a[0], b[0], b[1], a[1], WH, ins, null, [SH, SH, WH, WH]); sb.quadO(a[1], b[1], b[2], a[2], WH, ins); sb.quadO(a[2], b[2], b[3], a[3], WH, ins, null, [WH, WH, SH, SH]); }
            a = b;
          }
        }
        const bm = addM(sb, new THREE.MeshLambertMaterial({ vertexColors: true }), true); if (bm) bm.name = 'snowbanks';
      }
      if (PK.gTop && !PK.gTop.empty) addM(PK.gTop, gMat);   // (Crystal Palace: the upper lawns over the terrace walls' cut)
      if (cutBank.length) {   // Bathurst: the bank over the rock cutting, in the hillside's grass: its edge dry, then the hillside's own colours
        const gb = new RB(true); let pr = -1;
        for (const { side, pts } of cutBank) {
          const cs = pts.map((q, k) => { const c = nrGCol(q[0], q[2]); return k === 0 ? [c[0] * 1.08, c[1] * 0.96, c[2] * 0.86] : c; }), o = side > 0 ? [0, 1, 2, 3] : [3, 2, 1, 0];   // (rows run left -> right)
          const r = gb.row(o.map(k => pts[k]), o.map(k => cs[k]), o.map(k => [pts[k][0] / 14, -pts[k][2] / 14]));
          if (pr >= 0) gb.link(pr, r, 0, 3); pr = r;
        }
        addM(gb, gMat);
      }
      if (SC) { const sMat = aMat.clone(); out.stebricki = []; nStb = 0; let nRow = 0; for (const S of SCP) { for (const g of S.asfalt(RB, LK.stranskaBarva ? (x, z) => LK.stranskaBarva(x, z, nrGCol) : nrGCol)) { const m = addM(g, sMat); if (m) m.userData.stranska = 1; } nStb += S.predmeti(World.cesta.CRTE[drzava] ? (x, z) => scen.get(x, z) : (x, z) => { const g = scen.get(x, z); return { quadO: (...a) => g.quadO(...a), triO: (...a) => g.triO(...a), quadUp() {}, triUp() {} }; }); out.stebricki = out.stebricki.concat(S.stebricki.map((v, k) => k % 4 === 3 ? v + nRow : v)); nRow += S.n; } }   // the side roads (look only: OpenStreetMap, World.cesta; no paint at a mouth where the country has no row in CRTE)
      if (LK.after) LK.after({ root, grp, gMat });   // (a world's own cuts in the drawn ground: Batangas' sunken approaches)
      G.col = G.cov = P.edge = null;   // (build only)
    }

    yield;
    const vUstju = (i, side) => { if (PH) for (let o = -3; o <= 3; o++) if (PHO[side > 0 ? 1 : 0][((i + o) % N + N) % N]) return true; if (SC) for (let o = -3; o <= 3; o++) if (SC.rez[side > 0 ? 1 : 0][((i + o) % N + N) % N] & 3) return true; return false; };   // (a side road's mouth: no post nor tyre wall on it)
    rbringProps(out, (i, side) => { const d = dS(i * ds); return (d > -440 && d < 280) || (side === PSD && PD && (T.pitAt(i * ds) || T.pitAt(i * ds + 25) || T.pitAt(i * ds - 25))) || vUstju(i, side); }, PER);
    for (const [m, side] of LK.brezStebrov || []) {   // (LK.brezStebrov: [metres after the start, side] of single verge posts a world leaves out; the others stay where they were)
      let kP = -1, dP = 15; out.props.forEach((p, k) => { if (p.kind !== 'post') return; const q = nrNear(p.x, p.z), v = Math.abs(dS(q.i * ds) - m) % T.len, e = Math.min(v, T.len - v); if (q.i >= 0 && q.lat * side > 0 && e < dP) { dP = e; kP = k; } });
      if (kP >= 0) { out.props.splice(kP, 1); out.propStats.posts--; } }
    const danSt = THEME === 'rbring' && !PER && World.ext.rbringDan ? World.ext.rbringDan({ def, ds, scen, CR, onSide, nrGround, nrNear, nrSlope, excluded, exclPush, posts: mPosts, PSD, PD }) : null;   // (Styria only: the race day, js/world-rbring-dan.js)
    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    scen.addTo(sceneryGroup, matV, true, true);
    if (tierScen !== scen) tierScen.addTo(sceneryGroup, matV, false, true);
    const bm = addM(ban, new THREE.MeshLambertMaterial({ map: atlas })); if (bm) bm.castShadow = false;
    addM(fenceG, fMat);
    crowdFinish(CR, root, out);
    const smTex = ownTex(rbSmokeTex());
    if (smokeL.length) root.add(rbSmoke(smokeL, CR.U.uTime, smTex));   // (the crowd's clock: World.update sets it)
    if (podAt) {   // the podium (shown after the race: game.js), two orange flares on the apron in front of it for the ceremony
      const { s, f0 } = podAt, i = T.idx(s), [x, z] = atSf(s, f0 + 3.2), P = out.dyn.podium = out.podium = rbPodium(root, { x, z, y: hyS(s) + 12.25, tx: T.tx[i], tz: T.tz[i], nx: T.nx[i], nz: T.nz[i] }, CR.U.uTime);
      const fl = [12, -12].map((a) => { const [fx2, fz2] = atSf(s + a, f0 - 3); return [fx2, hyS(s + a) + 0.3, fz2, SMK[0], 1.1]; });   // (at the edges of the shot)
      P.smoke = rbSmoke(fl, CR.U.uTime, smTex); P.smoke.visible = false; root.add(P.smoke);
    }
    out.crowdPts = Float32Array.from(crowdPts);
    if (!PER && LK.air !== false) out.dyn.air = out.air = rbAir(root, ownTex, nrGround, LK.jets);   // the helicopter's pass, the jets over the start (game.js: air.go); not in the 1930s, nor where the look has none (LK.air false: Sosnová's club circuit)
    if (out.air) out.air.finOnly = !!LK.heliFin;   // (Rio: the helicopter only over the finish, after the race)
    if (!scrG.empty) { const st = ownTex(rbScreenTex(LK)); addM(scrG, new THREE.MeshBasicMaterial({ map: st })); out.dyn.screens = { tex: st, f: -1 }; }
    out.stats = { tiles: nTiles, trees: nTrees, posts: nPosts, stands: nStands, boxes: nBoxes, camp: nCamp, farms: nFarm, cars: nCars, houses: nHouse, tv: nTV, decals: nDecals, smoke: smokeL.length, flags: flagL.length, screens: nScr, photographers: nPh, park: parkSt };   // (read by the tests)
    if (RIO) { out.stats.rio = rioExtra(scene, root, out, ownTex, tex, excluded, exclPush); out.stats.rio.bloom = nBloom; }   // Rio: the lagoon, palms along the straights, the mountains round the basin
    if (xSt) out.stats.extra = xSt;
    if (danSt) out.stats.dan = danSt;   // (a world's own scenery: LK.extra)
    if (SC) Object.assign(out.stats, { stranske: SC.n, stebricki: nStb });
    if (flagL.length) root.add(rbFlags(flagL, CR.U.uTime));   // (last: the build's other flags are in API.flags by now)
    return out;
  }

  Object.assign(API, { RB_WIND, rbAirStep, rbCrowdTex, rbFlags, rbGravelTex, rbSmoke, rbSmokeTex, rbVerge });   // (what World and the other worlds use of this one)
  World.keep('NR', 'rbring');   // (its grids kept between its builds; World.build frees the others': tools/razdeli-proge.mjs)
  World.ext.rbring = (scene, tex, opts) => buildRbring(scene, tex, opts);
})();
