/* =========================================================================
   WORLD — Pikes Peak (theme 'pikes'): its own builder (World.ext.pikes), moved out of js/world.js as it was. What it uses of World comes from
   World.api: the helpers bound here once, the state that changes as API.<name>, the track being built and its theme (T)
   copied in at each build.
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const {
    Chunks, GB, ICO1, ICO_F, ICO_V, TAU, atSf, box, parkedCar, clamp, cone, crAt, crH, crowdAt, crowdCtx, crowdFinish, crowdMat, crowdPut: crowdPut0, crowdRun: crowdRun0, cyl, gable,
    hex, ico: ico0, kos, kulisa, lerp, pikesProps, predmet, predmetiTla, rng, rock: rock0, sstep, trdno, valueNoise2, vary, waterMat
  } = API;
  let T, LOD;   // (World's, for the build under way)
  /* the thinner crowd between 2700 and 3450 m of the race (the user's choice of 24. 12. 2026, docs/proge/pikes.md; the paved road only, the gravel one
     keeps its own): every second fans' camp on the W's is left out (tent, flag, car, group) and every second spot of the other spectators there stays
     empty (hashed by the place); marshals, crews and photographers stay. Every caller goes on as if the fan stood there and the random numbers are
     drawn as before, so the spectators elsewhere are the same (rocks and tufts may take the room of the rows left out). */
  let pkSkip = false;
  const PK_VRH = 63;   // (spectators at the paved road's summit: as many as stood there in the rows)
  const PK_ZEL = 1.0;   // (P18: how much of the June green below is laid over the asphalt road's ground; 0: the hues of the satellite's August and September)
  let PK_REDKO = false, PK_LEPO = false, PK_NIZ = false;   // (set for the build under way, below; PK_NIZ: these two roads on NIZKA, their materials' cheaper way, pkNizka)
  const pkRedko = (x, z) => { if (!PK_REDKO || crH(Math.round(x * 4), Math.round(z * 4), 77) >= 0.5) return false; const a = Object.assign({}, PKN), b = Object.assign({}, PKNM), i = pkNear(x, z).i; Object.assign(PKN, a); Object.assign(PKNM, b); if (i < 0) return false; const d = i * T.ds - T.startS; return d >= 2700 && d < 3450; };   // this spot stays empty (pkNear's shared answer is put back: callers hold on to it)
  const plDd = (x, z) => { const a = Object.assign({}, PKN), b = Object.assign({}, PKNM), q = pkNear(x, z), r = q.i >= 0 ? q.dd : 1e9; Object.assign(PKN, a); Object.assign(PKNM, b); return r; };   // (how far from the road; the caller's last answer of pkNear stays)
  const pkBliz = (x, z) => { const a = Object.assign({}, PKN), b = Object.assign({}, PKNM), q = pkNear(x, z), r = q.i >= 0 && q.dd < 15; Object.assign(PKN, a); Object.assign(PKNM, b); return r; };   // (right by the road, where a tree is seen whole and near: its full detail; the caller's last answer of pkNear stays)
  const crowdPut = (C, x, y, z, fx, fz, o, row) => !PK_REDKO ? crowdPut0(C, x, y, z, fx, fz, o, row) : pkSkip || ((!o || (!o.staff && o.flag !== 0)) && pkRedko(x, z)) ? true : crowdPut0(C, x, y, z, fx, fz, o, row);   // (true: the caller goes on as if the fan stood there, so nothing else moves)
  /* the rows behind the barriers in small groups (demo, 24. 12., the paved road only): of the people of a run only those round the middle of some 13 m stretches stay
     (and now and then one alone); the others are noted in CR.pkGone and taken out just before crowdFinish, so that nothing placed after them moves. No shade strips. */
  const pkSkupina = (x, z) => { const a = Object.assign({}, PKN), b = Object.assign({}, PKNM), n = pkNear(x, z), i = n.i; Object.assign(PKN, a); Object.assign(PKNM, b); if (i < 0) return true;
    const s = i * T.ds + (x - T.px[i]) * T.tx[i] + (z - T.pz[i]) * T.tz[i], sd = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i] > 0 ? 1 : 2, k = Math.floor(s / 13);
    return crH(k, sd, 91) < 0.55 && Math.abs(s - (k + 0.3 + 0.4 * crH(k, sd, 92)) * 13) < 1.5 + 2 * crH(k, sd, 93) || crH(x, z, 94) < 0.03; };
  const pkVrste = (C, fn) => { if (!PK_REDKO) return fn(); const p = C.ppl.put, G = C.pkGone || (C.pkGone = new Set());
    C.ppl.put = function (x, y, z, ...a) { if (!pkSkupina(x, z)) G.add(x + ',' + z); return p.call(this, x, y, z, ...a); };
    try { return fn(); } finally { delete C.ppl.put; } };
  const pkRazredci = (C) => { const G = C.pkGone; if (!G || !G.size) return; C.ppl.cull((x, z) => G.has(x + ',' + z));
    for (const [k, L] of [...C.sp]) { const M = []; for (let q = 0; q < L.length; q += 2) if (!G.has(L[q] + ',' + L[q + 1])) M.push(L[q], L[q + 1]); if (M.length === L.length) continue; C.n -= (L.length - M.length) / 2; if (M.length) C.sp.set(k, M); else C.sp.delete(k); } };
  const crowdRun = (C, sa, sb, side, o) => !PK_REDKO ? crowdRun0(C, sa, sb, side, o) : pkVrste(C, () => crowdRun0(C, sa, sb, side, Object.assign({}, o, { strip: false })));
  // (demo, the paved road only) a patch on the ground (a shore, a gravel lay-by, a side road) as part of the ground's own mesh, in its grain and shadows: as a plain patch its rim showed as a straight cut
  // (w: how bare each corner is, 0-1: no needles, grass or broken rock over worn gravel; pkTileGeo)
  const pkKrpa = (K, a, b, c, d, cols, w, N, prod) => { if (w) [a, b, c, d].forEach((p, q) => { if (w[q] > 0) PK.gola.set(Math.fround(p[0]) + ',' + Math.fround(p[2]), prod ? -w[q] : w[q]); }); const k = 1 / pkGMean, m = (q) => [q[0] * k, q[1] * k, q[2] * k], u = (p) => [p[0] / 10, -p[2] / 10]; if (N) { K.flatAt(a[0], a[2])[0].quadON(a, b, c, d, ...N, [(a[0] + c[0]) / 2, Math.min(a[1], b[1], c[1], d[1]) - 5, (a[2] + c[2]) / 2], ...cols.map(m), [u(a), u(b), u(c), u(d)]); return; } K.flatAt(a[0], a[2])[0].quadUp(a, b, c, d, cols.map(m), [u(a), u(b), u(c), u(d)]); };
  API.sync.push((other) => { ({ T, LOD } = API); PK_REDKO = !!(T && T.def) && T.def.id === 'pikes'; PK_LEPO = PK_REDKO || !!(T && T.def) && T.def.id === 'pikesg'; PKCLR = null; PKOUT = null; PK_NIZ = PK_LEPO && LOD.tier === 0;
    PKNM.P = PKNM.T = null; PKNM.x = NaN;   // (pkNear's last answer: it holds the last build's grids and track)
    if (other) { for (const t of [pkSTex, plTx, plDx, plSTx]) if (t) t.dispose(); pkSTex = plTx = plDx = plSTx = null; }   // (the rock's, the leaves' and the shade's pictures: let go once another track is built)
    pkBranja(); });   // (by its id: this file's material and helpers serve other paved roads too; PKCLR: the last build's, it holds that whole world)

  /* ================= PIKES PEAK (theme 'pikes') =================
     An open 6.3 km mountain road (s = 0 at the bottom, T.len at the summit) that climbs ~440 m. Only a corridor around the road is built.
     Terrain: a height grid (5 m cells) cut into 100 m tiles. Near the road the height is blended from the nearby road samples (the ground
     sits at road height inside the barriers and slopes smoothly between stacked switchback legs); farther out it turns into a far field
     that rises west of the road (falls away on both sides along the ridge and at the summit), drops east into a valley with a reservoir,
     and falls away past both ends of the road. Hot loops live in these small functions (the big builder is not optimised by V8). */
  const PKC = 5, PKT = 20, PKHC = 32;          // terrain cell (m), tile size (cells), road-sample hash cell (m)
  let PK = null;                               // per-build data: sample hash, far-field grids, terrain height grid, pads, lake
  const PKN = { i: -1, d: 1e9, dd: 1e9, lat: 0, h: 0, hn: 0 };   // pkNear: nearest sample, its distance and lateral offset, distance beyond the barrier, blended and exact road height
  const PKNM = { x: NaN, z: NaN, P: null, T: null, i: -1, d: 0, dd: 0, lat: 0, h: 0, hn: 0 };   // (pkNear's last point and answer)
  const PKCOL = [0, 0, 0];
  // the ground hues of both roads (Pikes Peak's north and east slopes, 38.835-38.935 N, 104.955-105.11 W): Copernicus Sentinel-2 L2A of 13. 8. and
  // 2. 9. 2025 (tile 13SDD), the medians of ESA WorldCover 2021's classes per height band of the Copernicus DEM, divided by their luma (gamma 1/2.2):
  // mont: the grassland among the trees at 2800-3400 m (0.336/0.315/0.273; tree cover 93-98 % of the band), alp: the alpine grassland at
  // 3600-4100 m (0.372/0.336/0.29; 71 % of it, bare ground 15-17 %, moss and lichen 7-10 %), top: the bare granite above 4100 m (0.457/0.388/0.332; 77 %)
  const PKS2 = { mont: [1.062, 0.995, 0.863], alp: [1.089, 0.984, 0.849], top: [1.136, 0.965, 0.825] };
  // the ground either side of the real road (tools/pikes/teren.py): Copernicus DEM GLO-30 read 20, 40, 70, 110, 180, 300 m out to the left (L) and to the right (R) of the
  // Pikes Peak Highway's centreline (© OpenStreetMap contributors, ODbL 1.0), metres above the road, at 205 stations from the start to the finish
  // (the same share of the course as the height profile, docs/proge/pikes-profil.md; decision 24. 12. 2026: the roadside ground after the public height model)
  const PKDEM = { n: 205, d: [20, 40, 70, 110, 180, 300],
    L: [-3,-6,-11,-17,-20,-14,-2,-6,-11,-18,-23,-16,-1,-3,-9,-18,-16,-21,-2,-5,-10,-14,-7,-15,-2,-5,-9,-12,-14,-21,-1,-4,-7,-9,-14,-22,-2,-7,-12,-15,-23,-31,-1,-3,-6,-9,-16,-30,0,-1,-2,-6,-11,-23,0,0,0,-4,-15,-28,-2,-4,-6,-9,-14,-18,-1,-2,-5,-10,-13,-25,-2,-6,-10,-16,-22,-28,-4,-9,-14,-19,-24,-24,-4,-8,-14,-18,-25,-35,-5,-9,-14,-19,-30,-34,-5,-10,-14,-18,-27,-7,-4,-7,-10,-15,-26,-8,-4,-8,-13,-18,-27,-11,-4,-7,-12,-19,-19,-17,-3,-6,-10,-13,-6,-19,-2,-4,-8,-11,-9,-14,-2,-4,-7,-9,-13,-29,-2,-4,-8,-15,-24,-35,-1,-3,-9,-16,-24,-34,1,2,0,-5,-18,-33,3,4,1,-5,-18,-39,2,1,-3,-7,-17,-40,-2,-5,-11,-19,-23,-14,-3,-8,-14,-23,-15,19,-3,-8,-13,-21,-28,-4,-6,-13,-22,-30,-34,-31,-6,-14,-25,-21,5,16,-5,-11,-21,-22,11,4,-4,-8,-18,-25,0,-4,-4,-7,-8,-9,-10,12,0,0,5,2,-9,-3,0,0,-3,-10,-24,-30,-4,-10,-19,-29,-38,-36,-6,-13,-24,-36,-24,-25,-3,-7,-15,-24,-25,3,-3,-8,-15,-19,-23,11,-2,-5,-11,-18,-33,-13,0,-2,-7,-16,-34,-25,0,-2,-5,-10,-15,-33,1,1,0,-1,0,-35,0,0,-1,-4,-9,-40,-1,-3,-8,-14,-27,-61,-2,-5,-11,-18,-35,-66,-4,-8,-15,-23,-38,-73,-4,-8,-15,-25,-42,-70,-3,-8,-15,-27,-45,-78,3,6,9,14,21,29,8,18,32,53,84,135,7,13,24,40,66,113,8,16,27,41,66,106,9,17,30,47,78,124,8,15,26,41,65,103,7,13,21,29,41,52,4,7,10,14,21,43,2,3,1,-3,-10,7,-2,-4,-9,-18,-34,-62,-4,-9,-15,-22,-26,-28,-1,-3,-5,-7,-8,-7,8,15,23,31,41,65,7,13,19,26,32,52,5,9,11,12,10,29,6,11,16,16,11,31,8,15,22,27,17,40,8,14,19,20,15,32,8,14,19,18,16,24,6,11,18,19,13,12,-4,-7,-13,-24,-48,-82,-4,-9,-17,-28,-47,-76,-2,-5,-8,-11,-11,10,-4,-8,-12,-14,-11,11,-3,-8,-13,-18,-21,-14,-4,-8,-9,-2,11,32,-4,-8,-6,2,22,41,-2,-2,4,15,37,49,0,3,12,25,51,89,3,8,14,25,37,48,3,6,10,17,22,22,-2,-5,-8,-10,-18,2,-4,-10,-18,-21,-23,14,-5,-10,-15,-17,-16,24,-3,-5,-7,-10,2,46,5,11,17,23,40,46,5,11,18,24,38,37,0,-1,-4,-10,-17,-14,-4,-10,-23,-34,-47,-55,-5,-12,-21,-26,-30,-1,-5,-10,-17,-20,-21,9,-3,-6,-9,-3,28,68,1,1,8,31,77,89,3,9,19,37,66,85,7,14,22,30,40,52,9,17,25,28,26,29,4,8,11,9,1,2,-7,-14,-24,-36,-50,-35,-7,-14,-25,-39,-50,-54,-4,-8,-14,-23,-23,-34,-2,-4,-4,0,15,35,-2,-3,-4,-3,2,8,-5,-10,-16,-23,-29,-43,-6,-11,-19,-29,-42,-62,-6,-11,-18,-26,-39,-108,-7,-13,-22,-33,-53,-123,-7,-14,-22,-32,-48,-91,-7,-13,-21,-27,-30,-44,-6,-13,-21,-30,-34,-51,6,13,24,34,37,38,11,21,36,51,54,41,9,18,29,41,36,-21,9,18,29,38,14,-65,10,19,32,42,8,-74,9,18,30,39,4,-79,8,16,25,28,-9,-85,7,14,23,29,17,-14,-4,-8,-15,-25,-38,-70,-6,-13,-24,-39,-66,-117,-2,-8,-19,-34,-65,-114,3,1,-3,-9,-26,-47,5,10,15,20,28,31,-4,-8,-15,-26,-44,-62,-7,-13,-23,-40,-70,-125,-9,-18,-34,-60,-102,-174,-10,-19,-36,-62,-102,-165,-8,-18,-33,-53,-84,-145,3,5,5,6,18,38,10,21,36,55,91,139,10,20,34,52,85,123,0,-1,-3,-7,-13,-31,-10,-21,-36,-57,-92,-160,-9,-19,-34,-50,-79,-134,6,11,18,29,44,37,10,19,31,42,59,67,10,18,24,28,25,-1,11,21,32,43,53,58,8,15,23,31,38,49,1,1,0,-5,-17,-34,-6,-14,-28,-49,-89,-153,0,0,-3,-7,-15,-50,3,6,10,17,27,7,3,6,11,18,26,-18,5,10,17,27,36,-40,6,13,25,41,48,-96,6,12,21,35,23,-111,5,10,17,26,28,-64,4,8,15,24,37,-71,5,10,17,26,41,-77,4,9,17,27,43,-69,5,9,16,21,11,-81,2,3,-2,-24,-65,-146,0,-5,-20,-47,-94,-173,5,11,17,17,-1,-62,6,13,22,35,52,7,5,11,19,28,42,31,4,8,13,20,27,25,3,5,9,15,22,33,3,6,10,14,18,23,4,7,11,14,13,-10,6,12,23,37,49,8,5,10,19,35,60,18,4,8,16,32,60,32,5,12,24,44,62,40,6,12,25,42,55,33,4,8,16,31,56,44,4,7,14,24,46,43,3,5,8,12,21,24,0,-1,-2,-3,-5,-20,-2,-4,-6,-8,-4,-29,-4,-8,-16,-27,-40,-89,0,-1,-4,-9,-31,-76,5,12,20,27,33,42,3,6,11,17,24,29,2,3,5,6,-2,-35,3,5,7,9,8,-31,0,-1,-2,-3,-8,-40,0,0,-1,-6,-24,-92,2,4,8,11,-7,-134,3,7,13,22,32,-35,4,8,14,25,43,-20,6,13,23,38,67,43,8,18,33,54,96,132,9,19,36,59,100,139,9,20,36,60,98,139,10,20,35,54,81,117,8,16,29,44,69,109,7,15,28,42,65,89,8,16,29,46,73,104,7,15,27,45,75,107,6,13,24,39,66,98,5,9,17,27,45,73,-3,-7,-12,-19,-33,-52,-7,-14,-23,-36,-58,-91,-9,-17,-29,-44,-67,-103,-9,-17,-29,-46,-73,-116,-7,-15,-26,-43,-75,-128,-7,-14,-28,-49,-91,-150,-3,-8,-17,-31,-65,-109,4,7,9,11,5,3,5,9,12,14,-3,-55,3,6,7,7,-22,-117,2,4,4,2,-33,-115],
    R: [1,2,0,-3,-10,-21,2,3,4,3,-4,-9,1,2,3,2,-7,-18,1,1,-1,-6,-15,-27,1,2,1,-3,-11,-16,0,-1,-3,-6,-13,-14,1,1,-1,-6,-15,-19,1,3,4,0,-11,-21,1,2,2,-1,-15,-30,1,2,-2,-8,-14,-31,1,-1,-6,-13,-14,-24,0,-2,-8,-16,-12,-15,0,0,-5,-11,-4,-11,3,7,10,10,11,-7,3,8,13,17,15,-10,5,11,17,20,20,1,5,10,14,16,16,0,3,5,4,-1,-8,-17,4,7,8,3,-8,-17,3,6,9,8,3,-16,3,5,7,3,-3,-25,2,3,2,-4,-23,-53,1,1,-2,-9,-26,-55,2,4,5,1,-15,-46,1,3,4,2,-3,-16,-2,-4,-5,-3,-2,-38,-4,-8,-16,-22,-19,-54,-3,-6,-12,-21,-32,-32,1,-1,-6,-13,-22,-33,1,-2,-11,-22,-32,-42,2,0,-8,-23,-36,-22,6,11,14,10,-10,-20,5,9,14,12,-13,-36,4,7,9,3,-23,-43,2,3,0,-11,-32,-48,2,0,-7,-19,-30,-53,-1,-5,-14,-22,-29,-47,0,0,-3,-6,1,0,4,8,13,14,9,11,4,7,11,7,-12,-10,3,5,6,-3,-26,-36,2,3,-2,-15,-24,-24,0,0,-2,-8,-2,-10,0,2,3,3,3,-14,0,2,2,0,-10,-21,-1,-1,-3,-7,-18,-33,-1,-2,-7,-18,-35,-32,2,4,2,-9,-26,4,2,4,2,-10,-31,-10,3,6,6,0,-10,20,5,11,16,19,15,34,5,12,22,36,56,84,-1,-2,0,3,10,13,-7,-12,-19,-28,-44,-70,-6,-11,-18,-27,-46,-63,-8,-13,-21,-31,-34,-42,-9,-14,-19,-25,-18,-48,-7,-10,-13,-19,-20,-54,-5,-9,-16,-26,-37,-40,-5,-11,-22,-38,-66,-94,-3,-8,-17,-32,-60,-95,3,8,12,13,11,7,6,14,22,28,30,21,3,8,16,26,32,36,-6,-11,-17,-24,-37,-62,-5,-11,-20,-32,-51,-83,-5,-11,-21,-37,-67,-111,-6,-10,-17,-30,-59,-105,-8,-13,-22,-36,-67,-117,-8,-14,-24,-39,-69,-116,-9,-15,-26,-42,-71,-112,-6,-11,-19,-32,-56,-85,5,9,13,12,11,16,4,7,9,9,12,24,3,6,6,-2,-16,-40,3,9,15,13,1,-25,3,9,17,26,30,17,3,8,14,21,29,10,4,10,19,25,24,6,4,10,16,20,24,15,2,5,8,11,13,-2,-1,-1,-1,-4,-8,-3,-1,-2,-5,-13,-20,-14,2,5,4,1,-5,-18,5,12,20,20,8,-9,7,16,25,31,32,-1,3,9,20,28,35,-2,-3,-4,-4,-6,-11,-14,-4,-8,-15,-26,-39,-43,0,1,-3,-19,-34,-37,4,10,16,17,7,10,6,13,21,25,12,3,5,12,19,22,7,7,3,8,11,11,2,3,-1,0,1,0,-9,2,-3,-4,-7,-12,-24,-3,-7,-12,-20,-27,-37,-32,-9,-17,-28,-38,-49,-33,-2,-5,-8,-10,-5,36,7,12,13,12,9,17,7,12,13,9,0,-6,4,7,9,7,0,-7,1,3,3,3,-3,-17,3,5,9,15,28,54,7,16,28,46,80,132,8,17,30,49,85,137,7,15,27,43,74,124,8,17,31,49,72,112,9,19,33,53,73,98,9,18,33,54,74,83,6,13,26,45,58,49,-5,-10,-17,-26,-31,-40,-9,-18,-32,-46,-63,-89,-9,-19,-35,-53,-79,-110,-9,-19,-34,-54,-86,-120,-9,-19,-35,-56,-89,-123,-9,-18,-33,-52,-87,-107,-8,-16,-30,-46,-74,-69,-7,-14,-27,-44,-72,-91,5,9,13,15,19,36,6,10,12,7,-2,-15,0,-2,-8,-18,-34,-64,-5,-12,-24,-40,-72,-127,-5,-12,-24,-38,-67,-103,5,10,18,30,48,82,7,16,29,47,64,88,10,20,35,55,81,98,10,20,36,57,90,112,7,16,30,49,81,121,-4,-7,-14,-23,-42,-80,-10,-20,-34,-54,-98,-168,-10,-20,-36,-55,-90,-145,1,0,-3,-9,-15,-15,10,19,33,50,61,91,8,16,30,47,57,64,-5,-11,-21,-34,-59,-115,-9,-18,-32,-52,-88,-148,-10,-20,-37,-58,-93,-144,-11,-22,-40,-63,-100,-162,-9,-19,-35,-58,-97,-156,-1,-2,-5,-10,-20,-51,5,9,14,18,18,18,-1,-2,-5,-11,-24,-39,-3,-5,-9,-12,-16,-25,-3,-5,-7,-5,0,-19,-4,-8,-14,-18,-19,-36,-5,-10,-17,-24,-29,-36,-4,-10,-18,-27,-40,-55,-4,-10,-20,-33,-51,-73,-4,-11,-21,-36,-59,-90,-5,-10,-17,-27,-48,-79,-5,-10,-16,-24,-40,-70,-4,-9,-15,-23,-36,-46,-3,-7,-13,-20,-25,-26,-3,-7,-13,-18,-23,-30,-5,-11,-19,-28,-38,-50,-6,-11,-21,-32,-47,-65,-5,-11,-21,-34,-55,-74,-4,-9,-17,-28,-49,-95,-3,-8,-15,-26,-47,-98,-4,-8,-16,-28,-46,-79,-4,-10,-18,-27,-41,-77,-6,-12,-21,-31,-52,-77,-4,-9,-17,-26,-59,-100,-4,-8,-15,-25,-42,-81,-6,-12,-20,-29,-35,-41,-5,-9,-14,-20,-26,-43,-4,-7,-11,-16,-18,-18,-5,-8,-10,-7,2,24,-3,-3,1,7,19,46,0,1,4,8,16,36,1,3,4,7,13,21,3,6,10,15,23,25,0,1,1,2,-1,-1,-5,-9,-15,-23,-34,-34,-4,-8,-15,-23,-37,-51,-1,-3,-5,-8,-18,-47,-3,-5,-8,-11,-18,-51,1,1,2,3,8,6,0,0,0,1,6,5,-2,-4,-7,-10,-14,-29,-3,-6,-9,-15,-24,-44,-4,-8,-12,-20,-32,-57,-5,-11,-19,-27,-42,-69,-8,-15,-26,-37,-55,-81,-9,-17,-30,-43,-66,-99,-9,-18,-32,-48,-73,-113,-10,-20,-34,-51,-79,-124,-8,-17,-29,-46,-76,-128,-7,-14,-25,-40,-65,-99,-7,-14,-24,-37,-57,-81,-7,-13,-21,-32,-49,-72,-6,-12,-20,-32,-51,-77,-5,-10,-17,-27,-45,-75,3,6,10,15,17,-11,7,13,22,33,48,42,8,16,28,43,60,62,9,17,29,43,54,47,7,14,24,34,41,39,6,12,18,24,28,25,2,3,2,0,-13,-40,-5,-12,-23,-40,-78,-141,-7,-14,-26,-42,-73,-122,-5,-12,-24,-41,-67,-101,-4,-9,-19,-33,-52,-79] };
  function pkPrep() {
    const N = T.N, M = 520; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
    for (let i = 0; i < N; i++) { x0 = Math.min(x0, T.px[i]); x1 = Math.max(x1, T.px[i]); z0 = Math.min(z0, T.pz[i]); z1 = Math.max(z1, T.pz[i]); }
    const P = PK = { bx0: x0, bx1: x1, bz0: z0, bz1: z1, pads: [], lk: null, s2: true };   // (s2: the ground in Sentinel-2's hues, both the gravel and the paved road, decision 9. 12.; pkCol)
    x0 -= M; x1 += M; z0 -= M; z1 += M; P.x0 = x0; P.z0 = z0;
    // every 2nd road sample (and the last one) in a hash grid
    P.cx0 = Math.floor(x0 / PKHC); P.cz0 = Math.floor(z0 / PKHC); P.ncx = Math.floor(x1 / PKHC) - P.cx0 + 1; P.ncz = Math.floor(z1 / PKHC) - P.cz0 + 1; P.cells = new Array(P.ncx * P.ncz);
    const add = (i) => { const k = (Math.floor(T.pz[i] / PKHC) - P.cz0) * P.ncx + Math.floor(T.px[i] / PKHC) - P.cx0; (P.cells[k] || (P.cells[k] = [])).push(i); };
    for (let i = 0; i < N; i += 2) add(i); if ((N - 1) % 2) add(N - 1);
    // far-field trend: inverse-distance average of the road heights on a 16 m grid, and the distance to the road
    const tc = 16, tnx = Math.ceil((x1 - x0) / tc) + 1, tnz = Math.ceil((z1 - z0) / tc) + 1, th = new Float32Array(tnx * tnz), td = new Float32Array(tnx * tnz);
    const sx = [], sz = [], sy = [], snx = [], snz = []; for (let i = 0; i < N; i += 5) { sx.push(T.px[i]); sz.push(T.pz[i]); sy.push(T.hy[i]); snx.push(T.nx[i]); snz.push(T.nz[i]); }
    const S = sx.length;
    // every sample's cross-profile from the height model (PKDEM), every 10 m out to 300 m: 31 values to the left, 31 to the right
    const D = PKDEM, nk = D.d.length, pr = new Float32Array(S * 62);
    for (let k = 0; k < S; k++) {
      const f = clamp((k * 5 * T.ds - T.startS) / (T.finishS - T.startS), 0, 1) * (D.n - 1), k0 = Math.min(D.n - 2, Math.floor(f)), t = f - k0;
      for (let sd = 0; sd < 2; sd++) { const A = sd ? D.R : D.L;
        for (let j = 0; j < 31; j++) { const d = j * 10; let a = 0, da = 0, v = 0;
          for (let m = 0; m < nk; m++) { const b = A[k0 * nk + m] * (1 - t) + A[(k0 + 1) * nk + m] * t, db = D.d[m]; if (d <= db || m === nk - 1) { v = a + (b - a) * Math.min(1, (d - da) / (db - da)); break; } a = b; da = db; }
          pr[k * 62 + sd * 31 + j] = v; } }
    }
    const tk = PK_LEPO ? new Float32Array(tnx * tnz) : null, kk = tk && Array.from({ length: S }, (_, k) => sstep(3190, 3310, k * 5 * T.ds - T.startS));   // (both roads: how much of the ground is scree. OSM way 418797484, natural=scree: both sides of the road from ~3260 m of the climb up to the summit)
    const ts = new Float32Array(tnx * tnz);   // the ground beside the road above (+) or below (-) the road's trend th: the samples' cross-profiles under a sharper kernel than th, so that each stretch keeps its own side slopes
    for (let j = 0; j < tnz; j++) for (let i = 0; i < tnx; i++) {
      const x = x0 + i * tc, z = z0 + j * tc; let ws = 0, hs = 0, ss = 0, w3 = 0, ks = 0, dm = 1e18;
      for (let k = 0; k < S; k++) { const dx = x - sx[k], dz = z - sz[k], d2 = dx * dx + dz * dz; if (d2 < dm) dm = d2; const q = 1 / (d2 + 900), wq = q * q; ws += wq; hs += wq * sy[k]; if (tk) ks += wq * kk[k];
        const d = Math.sqrt(d2), u = d > 0.01 ? clamp(0.5 + 0.75 * (dx * snx[k] + dz * snz[k]) / d, 0, 1) : 0.5, g = Math.min(29.999, d * 0.1), g0 = g | 0, o = k * 62 + g0, gt = g - g0;   // (u: 0 left of the sample, 1 right of it, blended ahead of it and behind)
        const q3 = 1 / (d2 + 400), wc = q3 * q3 * q3; w3 += wc; ss += wc * ((pr[o] + (pr[o + 1] - pr[o]) * gt) * (1 - u) + (pr[o + 31] + (pr[o + 32] - pr[o + 31]) * gt) * u); }
      th[j * tnx + i] = hs / ws; ts[j * tnx + i] = ss / w3; td[j * tnx + i] = Math.sqrt(dm); if (tk) tk[j * tnx + i] = ks / ws;
    }
    Object.assign(P, { tc, tnx, tnz, th, ts, td, tk });
    P.n1 = valueNoise2(301, 110); P.n2 = valueNoise2(302, 38); P.n3 = valueNoise2(303, 60); P.n4 = valueNoise2(304, 24);
    P.sx = T.px[0]; P.sz = T.pz[0]; P.stx = T.tx[0]; P.stz = T.tz[0]; P.ex = T.px[N - 1]; P.ez = T.pz[N - 1]; P.etx = T.tx[N - 1]; P.etz = T.tz[N - 1];
    // terrain height grid (filled lazily, NaN = not computed yet) and the distance beyond the nearest barrier at each vertex
    const G = P.G = { x0, z0 }; G.ntx = Math.ceil((x1 - x0) / (PKC * PKT)); G.ntz = Math.ceil((z1 - z0) / (PKC * PKT)); G.nx = G.ntx * PKT + 1; G.nz = G.ntz * PKT + 1;
    G.h = new Float32Array(G.nx * G.nz).fill(NaN); G.dd = new Float32Array(G.nx * G.nz); G.on = new Uint8Array(G.ntx * G.ntz); G.st = new Uint8Array(G.ntx * G.ntz);   // (G.st: the tile mesh's cell, in grid steps)
    // the reservoir in the valley below the first hairpins (seen ahead when the road turns east), a little below the ground around it
    let il = T.idx(1600); for (let s = 1600; s < 1900; s += 4) if (T.px[T.idx(s)] > T.px[il]) il = T.idx(s);   // the east tip of the hairpin
    const lx = T.px[il] + 150, lz = T.pz[il] - 10;
    P.lk = { x: lx, z: lz, rx: 75, rz: 110, y: pkFar(lx, lz, 200) - 3 };
  }
  function pkTG(a, x, z) {   // bilinear lookup in a far-field grid
    const P = PK, gx = clamp((x - P.x0) / P.tc, 0, P.tnx - 1.001), gz = clamp((z - P.z0) / P.tc, 0, P.tnz - 1.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, W = P.tnx;
    return (a[j * W + i] * (1 - u) + a[j * W + i + 1] * u) * (1 - v) + (a[(j + 1) * W + i] * (1 - u) + a[(j + 1) * W + i + 1] * u) * v;
  }
  function pkNear(x, z) {   // Shepard blend of the road heights around (x, z): weights fall with the distance beyond each sample's barrier, so stacked legs blend smoothly
    const P = PK, M = PKNM;
    if (x === M.x && z === M.z && P === M.P && T === M.T) { PKN.i = M.i; PKN.d = M.d; PKN.dd = M.dd; PKN.lat = M.lat; if (M.i >= 0) { PKN.h = M.h; PKN.hn = M.hn; } return PKN; }   // (the same point as the last call: its answer as it was computed)
    const cx = Math.floor(x / PKHC) - P.cx0, cz = Math.floor(z / PKHC) - P.cz0, ds = T.ds, R2 = (65 + ds) * (65 + ds);   // (R2: past it from the sample, d >= 64 for sure)
    let ws = 0, hs = 0, bd = 1e9, bi = -1, bl = 0, ba = 0, bdd = 1e9;
    for (let b = Math.max(0, cz - 2); b <= Math.min(P.ncz - 1, cz + 2); b++) for (let a = Math.max(0, cx - 2); a <= Math.min(P.ncx - 1, cx + 2); a++) {
      const L = P.cells[b * P.ncx + a]; if (!L) continue;
      for (let q = 0; q < L.length; q++) {
        const i = L[q], dx = x - T.px[i], dz = z - T.pz[i]; if (dx * dx + dz * dz > R2) continue;
        const al = dx * T.tx[i] + dz * T.tz[i], lat = dx * T.nx[i] + dz * T.nz[i], ex = Math.max(0, Math.abs(al) - ds), d = Math.sqrt(lat * lat + ex * ex);
        if (d >= 64) continue;
        const dd = Math.max(0, d - (lat > 0 ? T.br[i] : T.bl[i])), k = 1 / (dd + 1.5), wq = k * k * k * k * (d < 48 ? 1 : sstep(64, 48, d));
        ws += wq; hs += wq * T.hy[i];
        if (d < bd) { bd = d; bi = i; bl = lat; ba = al; }
        if (dd < bdd) bdd = dd;
      }
    }
    PKN.i = bi; PKN.d = bd; PKN.dd = bdd; PKN.lat = bl; M.x = x; M.z = z; M.P = P; M.T = T; M.i = bi; M.d = bd; M.dd = bdd; M.lat = bl;
    if (bi < 0) return PKN;
    PKN.h = hs / ws;
    const f = clamp(bi + ba / ds, 0, T.N - 1), i0 = Math.min(T.N - 2, Math.floor(f)); PKN.hn = T.hy[i0] + (T.hy[i0 + 1] - T.hy[i0]) * (f - i0); M.h = PKN.h; M.hn = PKN.hn;   // road height across from the point
    return PKN;
  }
  function pkFar(x, z, dd) {   // the mountain away from the road
    const P = PK; let f = pkTG(P.th, x, z) + pkTG(P.ts, x, z);   // the road's trend and the ground's rise or fall either side of it as the height model has it (PKDEM)
    f += (P.n1(x, z) * 30 + P.n2(x, z) * 12 - 17) * sstep(4, 70, dd);                       // knolls, gullies and outcrops
    const e1 = (x - P.ex) * P.etx + (z - P.ez) * P.etz; if (e1 > 45) f -= 0.55 * (e1 - 45);   // the summit is the top: the mountain falls away beyond the road's end
    const e0 = (P.sx - x) * P.stx + (P.sz - z) * P.stz; if (e0 > 45) f -= 0.3 * (e0 - 45);   // and into the valley below the start
    const L = P.lk;
    if (L) { const ex = (x - L.x) / L.rx, ez = (z - L.z) / L.rz, r = Math.sqrt(ex * ex + ez * ez);
      if (r < 1.7) f = lerp(L.y + (r - 1) * 12 - 4 * Math.max(0, 1 - r * r), f, sstep(1.15, 1.7, r)); }   // reservoir basin with a shore just above the water
    return f;
  }
  function pkH(x, z) {   // terrain height
    const n = pkNear(x, z), i = n.i, dd = n.dd, hn = n.hn; let h;
    if (i < 0) h = pkFar(x, z, 200);
    else { const hr = lerp(hn, n.h, sstep(0, 6, dd)) - 0.3; h = dd <= 1 ? hr : lerp(hr, pkFar(x, z, dd), sstep(1, 45, dd)); }
    const pads = PK.pads; for (let k = 0; k < pads.length; k++) { const p = pads[k], d = Math.hypot(x - p.x, z - p.z); const pb = p.b || 16; if (d < p.r + pb) h = lerp(p.h, h, sstep(p.r, p.r + pb, d)); }   // flat paddock / car park
    if (i >= 0 && dd < 6) h = Math.min(h, hn - 0.3 + 0.12 * dd * dd);   // never above the road inside the barriers, and only a gentle rise right behind them
    PKN.dd = i >= 0 ? dd : 999;
    return h;
  }
  function pkGH(i, j) {   // terrain height at grid vertex (i, j), computed once
    const G = PK.G; i = clamp(i, 0, G.nx - 1); j = clamp(j, 0, G.nz - 1); const k = j * G.nx + i; let h = G.h[k];
    if (h !== h) { h = G.h[k] = pkH(G.x0 + i * PKC, G.z0 + j * PKC); G.dd[k] = PKN.dd; }
    return h;
  }
  function pkGround(x, z) {   // height of the terrain mesh surface (the same two triangles per cell as the tiles)
    const G = PK.G, gx = clamp((x - G.x0) / PKC, 0, G.nx - 1.001), gz = clamp((z - G.z0) / PKC, 0, G.nz - 1.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j;
    if (u + v <= 1) { const a = pkGH(i, j); return a + u * (pkGH(i + 1, j) - a) + v * (pkGH(i, j + 1) - a); }
    const d = pkGH(i + 1, j + 1); return d + (1 - u) * (pkGH(i, j + 1) - d) + (1 - v) * (pkGH(i + 1, j) - d);
  }
  function pkGCol(x, z) {   // the terrain mesh's own vertex colour at (x, z) (bilinear over the grid vertices, each coloured as in pkTileGeo)
    const G = PK.G, gx = clamp((x - G.x0) / PKC, 1, G.nx - 2.001), gz = clamp((z - G.z0) / PKC, 1, G.nz - 2.001), i = Math.floor(gx), j = Math.floor(gz), u = gx - i, v = gz - j, o = [0, 0, 0];
    for (const [a, b, w] of [[0, 0, (1 - u) * (1 - v)], [1, 0, u * (1 - v)], [0, 1, (1 - u) * v], [1, 1, u * v]]) { const ii = i + a, jj = j + b, h = pkGH(ii, jj);
      const nx = (pkGH(ii + 1, jj) - pkGH(ii - 1, jj)) / (2 * PKC), nz = (pkGH(ii, jj + 1) - pkGH(ii, jj - 1)) / (2 * PKC), c = pkCol(G.x0 + ii * PKC, G.z0 + jj * PKC, h, 1 / Math.hypot(nx, 1, nz), G.dd[jj * G.nx + ii]);
      o[0] += c[0] * w; o[1] += c[1] * w; o[2] += c[2] * w; }
    return o;
  }
  function pkSlope(x, z) { const a = pkGround(x - 2.5, z), b = pkGround(x + 2.5, z), c = pkGround(x, z - 2.5), d = pkGround(x, z + 2.5); return Math.hypot(b - a, d - c) / 5; }
  function pkTreeline(x, z) { return 186 + 34 * (PK.n1(x * 1.7, z * 1.7) - 0.5); }   // ~45 % of the climb, ragged
  const SNE = [0.3, 0.1, 0.91, 0.12, 0.09];   // the snow fields' edge (pkCol): how far the 9 m and the 60 m noise push it, the middle and the half width of its band (it was 0, 0, 0.76, 0.04: as much snow, +1.1 %); krog 16: the last, how much more of it lies towards the summit (it was 0.36: closed sheets; Sentinel-2 sees scattered patches there; krog 17: 0.83, 0.16 before: about 4 % of the ground above 4000 m, 8-60 m from the road, it was 16)
  function pkCol(x, z, h, ny, dd, plants) {   // ground colour: forest floor (rust needle litter in patches), then pinkish granite gravel with olive grass and green-brown tundra, bare granite on steep slopes,
    // snow fields near the top (old snow lying on in the hollows, dirty wind-packed edges)
    const P = PK, m = P.n3(x, z), tl = pkTreeline(x, z), tun = sstep(tl - 14, tl + 22, h), n5 = P.n5 || (P.n5 = valueNoise2(9431, 9)), n6 = P.n6 || (P.n6 = valueNoise2(9432, 34)), q = n5(x, z), q2 = n6(x, z);
    let r = 0.15 + m * 0.07, g = 0.21 + m * 0.07, b = 0.11 + m * 0.035;
    if (PKVG) { r *= PKVG[0]; g *= PKVG[1]; b *= PKVG[2]; }   // (Realizem G: the forest floor's plants, their measured hue)
    const nl = sstep(0.52, 0.78, q) * 0.55; r = lerp(r, 0.26 + m * 0.05, nl); g = lerp(g, 0.2 + m * 0.04, nl); b = lerp(b, 0.12, nl);   // needle litter
    const gs = sstep(0.42, 0.75, P.n4(x, z)) * (1 - sstep(300, 420, h)) * 0.85, pk = (q2 - 0.5) * 0.12;   // (pk: pinker or greyer gravel)
    const V = PKVG || PKV1, gr = 0.5 * V[0], gg = 0.47 * V[1], gb = 0.27 * V[2];   // the olive grass (Realizem G: in its measured hue)
    let ar = lerp(0.62 + m * 0.08 + pk, gr, gs), ag = lerp(0.43 + m * 0.05 - pk * 0.25, gg, gs), ab = lerp(0.33 + m * 0.03 + pk * 0.2, gb, gs);
    const tu = sstep(0.56, 0.76, n6(x * 0.6 + 40, z * 0.6)) * sstep(tl - 5, tl + 20, h) * (1 - sstep(290, 350, h)) * 0.6, tq = q - 0.5;   // tundra: mottled green-brown
    const tr = (0.45 + tq * 0.12) * V[0], tg = (0.41 - tq * 0.04) * V[1], tb = 0.27 * V[2];
    if (plants) { const t = gs + tu > 1e-3 ? tu / (gs + tu) : 0.5; PKCOL[0] = lerp(gr, tr, t); PKCOL[1] = lerp(gg, tg, t); PKCOL[2] = lerp(gb, tb, t); return PKCOL; }   // (the plants alone: Realizem G's measure)
    ar = lerp(ar, tr, tu); ag = lerp(ag, tg, tu); ab = lerp(ab, tb, tu);
    r = lerp(r, ar, tun); g = lerp(g, ag, tun); b = lerp(b, ab, tun);
    const sc = sstep(0.95, 0.8, ny) * tun * (0.5 + 0.5 * sstep(0.3, 0.7, q2)) * 0.85, sq = (q - 0.5) * 0.1;   // scree: loose grey-pink rubble on the middling slopes above the trees (paler, greyer than the gravel)
    r = lerp(r, 0.57 + m * 0.08 + sq, sc); g = lerp(g, 0.51 + m * 0.06 + sq, sc); b = lerp(b, 0.47 + m * 0.05 + sq * 0.8, sc);
    const st = sstep(0.8, 0.6, ny) * 0.9;
    r = lerp(r, 0.62 + m * 0.06, st); g = lerp(g, 0.53 + m * 0.05, st); b = lerp(b, 0.48 + m * 0.04, st);
    if (P.s2) {   // both roads ('pikes', 'pikesg', realism package G): the ground's own brightness, in the hue Sentinel-2 sees there (PKS2)
      const l = 0.299 * r + 0.587 * g + 0.114 * b, A = PKS2.mont, B = PKS2.alp, C = PKS2.top, t = tun, u = sstep(287, 378, h) * tun, w = lerp(0.65, 0.75, tun);
      r = lerp(r, l * lerp(lerp(A[0], B[0], t), C[0], u), w); g = lerp(g, l * lerp(lerp(A[1], B[1], t), C[1], u), w); b = lerp(b, l * lerp(lerp(A[2], B[2], t), C[2], u), w); }
    let sne = 0;   // (how much snow lies here)
    if (h > 322) { const sn = sstep(330, 445, h), ne = P.n4((x * 0.8 + z * 0.6) * 0.42 + 50, (z * 0.8 - x * 0.6) * 1.5) + (q - 0.5) * SNE[0] + (m - 0.5) * SNE[1];   // (the edge of a snow field: ragged, from the 9 m and 60 m noise, and soft, fading over ~3 cells of the mesh; it was a straight line across them; krog 13: the fields lie in long drifts across the wind, 3.5 times as long as wide, not in round sheets: the same noise, so as much snow)
      let c = h > 330 ? sstep(SNE[2] - SNE[3] - SNE[4] * sn, SNE[2] + SNE[3] - SNE[4] * sn, ne) : 0;
      const cv = (pkGround(x + 8, z) + pkGround(x - 8, z) + pkGround(x, z + 8) + pkGround(x, z - 8)) / 4 - h;   // > 0 in a hollow
      c = Math.max(c, sstep(0.8, 1.9, cv) * sstep(322, 365, h) * sstep(0.57, 0.79, q) * sstep(3, 9, dd));   // (krog 16: patches melting out of the hollows, not the whole hollow full)
      c = Math.max(c, sstep(350, 380, h) * sstep(1.2, 4, dd) * sstep(11, 6, dd) * sstep(0.64, 0.78, P.n4(x * 0.8 + 17, z * 0.8 - 9)));   // (krog 14: the banks the plough left beside the road near the top, broken by bare stretches)
      c *= 1 - st * 0.7; sne = c;
      { const L = PK_LEPO; r = lerp(r, L ? 1.05 : 1.04, c); g = lerp(g, L ? 1.02 : 1.06, c); b = lerp(b, L ? 1.05 : 1.12, c); }   // (PK_LEPO: the snow white; the sky's light turns it blue by itself)
     
      const e = 4 * c * (1 - c) * (0.45 + 0.3 * q); r = lerp(r, 0.76, e); g = lerp(g, 0.73, e); b = lerp(b, 0.7, e); }   // the dirty, wind-packed edge
    if (dd < 3) { const t = sstep(3, 0, dd) * 0.3; r = lerp(r, 0.6, t); g = lerp(g, 0.5, t); b = lerp(b, 0.42, t); }   // dusty verge
    { // soft ambient occlusion: the ground's curvature over 6 and 18 m (opposite pairs, so a plain slope cancels out): darker in gullies, at the foot of slopes and of the road's cut, a touch lighter on the ridges
      const G = pkGround, h0 = G(x, z), c6 = (G(x + 6, z) + G(x - 6, z) + G(x, z + 6) + G(x, z - 6) + G(x + 4.2, z + 4.2) + G(x - 4.2, z - 4.2) + G(x + 4.2, z - 4.2) + G(x - 4.2, z + 4.2)) / 8 - h0;
      const c18 = (G(x + 18, z) + G(x - 18, z) + G(x, z + 18) + G(x, z - 18)) / 4 - h0, o = sstep(0.1, 1.1, c6) * 0.55 + sstep(0.4, 4, c18) * 0.45, k = 1 - (PK_LEPO ? lerp(0.44, 0.13, sne) : 0.44) * o + 0.06 * sstep(-0.15, -1.2, c6);   // (snow lights its own hollows: at full strength one vertex of the 5 m mesh made a smeared dark patch in it)
      r *= k; g *= k; b *= k * (1 + 0.04 * o); }   // (the shade a little bluer: skylight)
    PKCOL[0] = r; PKCOL[1] = g; PKCOL[2] = b; return PKCOL;
  }
  function pkTileOn(ti, tj) {   // 0: none, 1: full tile (5 m cells), 2: coarse outer ring (10 m cells; deep in the haze, but the top of a tall portrait view looks that far down into the valleys),
    // 3: a forest tile far from the road (its nearest point 130+ m away: only far trees on it, seen in the haze) with 10 m cells
    const G = PK.G, L = PK.lk, x = G.x0 + (ti + 0.5) * PKT * PKC, z = G.z0 + (tj + 0.5) * PKT * PKC, d = pkTG(PK.td, x, z);
    const ex = (x - L.x) / L.rx, ez = (z - L.z) / L.rz; if (ex * ex + ez * ez < 2.6) return 1;
    if (d < 340) return d < 200 ? 1 : 3;
    return d < 470 ? 2 : 0;
  }
  function pkGroundS(x, z) {   // height of the terrain mesh surface where it has 10 m cells (G.st), else pkGround
    const G = PK.G, L = PKT * PKC, ti = clamp(Math.floor((x - G.x0) / L), 0, G.ntx - 1), tj = clamp(Math.floor((z - G.z0) / L), 0, G.ntz - 1);
    if (G.st[tj * G.ntx + ti] !== 2) return pkGround(x, z);
    const gx = (x - G.x0) / (2 * PKC), gz = (z - G.z0) / (2 * PKC), i = clamp(Math.floor(gx), ti * PKT / 2, ti * PKT / 2 + PKT / 2 - 1), j = clamp(Math.floor(gz), tj * PKT / 2, tj * PKT / 2 + PKT / 2 - 1), u = gx - i, v = gz - j;
    if (u + v <= 1) { const a = pkGH(2 * i, 2 * j); return a + u * (pkGH(2 * i + 2, 2 * j) - a) + v * (pkGH(2 * i, 2 * j + 2) - a); }
    const d = pkGH(2 * i + 2, 2 * j + 2); return d + (1 - u) * (pkGH(2 * i, 2 * j + 2) - d) + (1 - v) * (pkGH(2 * i + 2, 2 * j) - d);
  }
  function pkCover(x, z, h, ny) {   // (asphalt road) what lies on the ground, for pkGroundMat's grain: [scree 0..1, forest floor 0..1]
    const P = PK, tl = pkTreeline(x, z), k = pkTG(P.tk, x, z), q = P.n6(x, z), n = P.n4(x, z);
    return [clamp(k * (0.42 + 0.5 * sstep(0.25, 0.7, q) + 0.35 * sstep(0.97, 0.82, ny) + (n - 0.5) * 0.5), 0, 1), 1 - sstep(tl - 14, tl + 22, h)];
  }
  function pkTileGeo(ti, tj, st, xs) {   // one 100 m terrain tile (every st-th grid vertex; st 0: none): indexed, normals from the shared grid (no seams between tiles);
    // xs: [textured GB (the verge), plain GB (far scenery: no grit, its colours divided by the grit's mean grey; casts no shadow)] merged in
    const G = PK.G, m = st ? PKT / st : 0, n = st ? m + 1 : 0, nb = n * n, na = xs ? xs[0].P.length / 3 : 0, nf = xs ? xs[1].P.length / 3 : 0, nv = nb + na + nf;
    const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), uv = new Float32Array(nv * 2), stp = new Float32Array(nv), cov = PK.tk ? new Float32Array(nv * 2) : null, i0 = ti * PKT, j0 = tj * PKT;
    let k = 0;
    for (let b = 0; b < n; b++) for (let a = 0; a < n; a++, k++) {
      const i = i0 + a * st, j = j0 + b * st, x = G.x0 + i * PKC, z = G.z0 + j * PKC, h = pkGH(i, j);
      let nx = -(pkGH(i + st, j) - pkGH(i - st, j)) / (2 * PKC * st), nz = -(pkGH(i, j + st) - pkGH(i, j - st)) / (2 * PKC * st), l = Math.hypot(nx, 1, nz); nx /= l; nz /= l; const ny = 1 / l;
      pos[k * 3] = x; pos[k * 3 + 1] = h; pos[k * 3 + 2] = z; nor[k * 3] = nx; nor[k * 3 + 1] = ny; nor[k * 3 + 2] = nz;
      const c = pkCol(x, z, h, ny, G.dd[clamp(j, 0, G.nz - 1) * G.nx + clamp(i, 0, G.nx - 1)]); col[k * 3] = c[0]; col[k * 3 + 1] = c[1]; col[k * 3 + 2] = c[2];
      uv[k * 2] = x / 10; uv[k * 2 + 1] = -z / 10; stp[k] = sstep(0.78, 0.5, ny); if (cov) { const v = pkCover(x, z, h, ny); cov[k * 2] = v[0]; cov[k * 2 + 1] = v[1]; }   // 0 up to ~39 deg, 1 from 60 deg (the texture fades out there)
    }
    if (xs) { const [v, f] = xs, o = nb + na, M = 1 / +pkGMean.toFixed(3);   // (the shader's own rounding of the mean)
      pos.set(v.P, nb * 3); nor.set(v.N, nb * 3); col.set(v.C, nb * 3); uv.set(v.U, nb * 2);
      if (cov) for (let q = 0; q < na; q++) { const x = v.P[q * 3], z = v.P[q * 3 + 2], c = pkCover(x, z, v.P[q * 3 + 1], v.N[q * 3 + 1]), d = pkNear(x, z).d - PK.vw; cov[(nb + q) * 2] = c[0] * sstep(0.1, 3.2, d); cov[(nb + q) * 2 + 1] = c[1]; const g = PK.gola && PK.gola.get(Math.fround(x) + ',' + Math.fround(z)), w = Math.abs(g); if (w) { cov[(nb + q) * 2] *= 1 - w; cov[(nb + q) * 2 + 1] *= 1 - w; if (g < 0) cov[(nb + q) * 2] -= w; } }   // (the verge: graded gravel by the road, the slope's own stones at its outer edge)
      pos.set(f.P, o * 3); nor.set(f.N, o * 3); for (let q = 0; q < nf * 3; q++) col[o * 3 + q] = f.C[q] * M; stp.fill(2, o); }   // (steep 2: plain, no grit, no relief)
    const idx = nv > 65535 ? new Uint32Array(m * m * 6 + na + nf) : new Uint16Array(m * m * 6 + na + nf); k = 0;
    for (let b = 0; b < m; b++) for (let a = 0; a < m; a++) { const p = b * n + a, q = p + 1, c = p + n, d = c + 1; idx[k++] = p; idx[k++] = c; idx[k++] = q; idx[k++] = q; idx[k++] = c; idx[k++] = d; }
    for (let q = nb; q < nv; q++) idx[k++] = q;
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
    g.setAttribute('color', new THREE.BufferAttribute(col, 3)); g.setAttribute('uv', new THREE.BufferAttribute(uv, 2)); g.setAttribute('steep', new THREE.BufferAttribute(stp, 1)); g.setIndex(new THREE.BufferAttribute(idx, 1));
    if (cov) g.setAttribute('cover', new THREE.BufferAttribute(cov, 2));
    g.computeBoundingSphere(); return g;
  }
  let pkGTex = null, pkGMean = 0.9, pkATex = null, pkAKey = '';   // the ground and board textures are made once and reused by every Pikes build (the world teardown frees materials, not maps)
  const pkMean = (x) => {   // a texture's mean colour (0..1 per channel), to match two surfaces at their joint
    if (!x || !x.image || x.pkM) return (x && x.pkM) || [1, 1, 1]; const c = document.createElement('canvas'); c.width = c.height = 32; const g = c.getContext('2d'); g.drawImage(x.image, 0, 0, 32, 32);
    const d = g.getImageData(0, 0, 32, 32).data, s = [0, 0, 0]; for (let k = 0; k < d.length; k++) if (k % 4 < 3) s[k % 4] += d[k]; return (x.pkM = s.map(v => v / (d.length / 4 * 255) || 1));
  };
  function pkTex() {   // ground grit in three channels (tileable): r the grey grit (the vertex colours give the hue): mottled, with light and dark stones; g its relief (the stones as domes,
    // for the sun-side emboss in pkGroundMat); b sparse glints (ice crystals, mica: the snow's sparkle)
    if (pkGTex) return pkGTex;
    const S = 128, c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), img = x.createImageData(S, S), d = img.data, r = rng(515), n = valueNoise2(516, 2), n2 = valueNoise2(517, 1), n3 = valueNoise2(518, 8);
    const A = new Float32Array(S * S), H = new Float32Array(S * S);
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const k = j * S + i; A[k] = 0.8 + n(i, j) * 0.16 + n2(i, j) * 0.08 + (r() - 0.5) * 0.1; H[k] = 0.2 + n3(i, j) * 0.16 + n(i, j) * 0.1 + n2(i, j) * 0.04; }
    const stone = (px, py, rr, tone, al, ht) => {   // a round stone (wrapped at the edges): the grit towards tone, the relief a dome
      for (let v = Math.floor(py - rr - 1); v <= Math.ceil(py + rr + 1); v++) for (let u = Math.floor(px - rr - 1); u <= Math.ceil(px + rr + 1); u++) {
        const q = Math.hypot(u + 0.5 - px, v + 0.5 - py), cov = clamp(rr + 0.5 - q, 0, 1); if (cov <= 0) continue;
        const k = ((v + S) % S) * S + (u + S) % S, dm = Math.sqrt(Math.max(0, 1 - (q / (rr + 0.5)) ** 2)); A[k] = lerp(A[k], tone, cov * al); H[k] = Math.max(H[k], 0.28 + ht * dm); } };
    for (let k = 0; k < 80; k++) stone(r() * S, r() * S, 1.5 + r() * 2.2, 0.74 + r() * 0.3, 0.45, 0.3 + r() * 0.3);   // pebbles and cobbles (10-30 cm)
    for (let k = 0; k < 280; k++) stone(r() * S, r() * S, 0.6 + r() * 1.2, r() < 0.5 ? 0.3 : 1.1, 0.35, 0.12 + r() * 0.2);   // grit
    let sum = 0;
    for (let k = 0; k < S * S; k++) { const o = k * 4; d[o] = clamp(A[k], 0, 1) * 255; d[o + 1] = clamp(H[k], 0, 1) * 190; d[o + 2] = r() < 0.03 ? 120 + r() * 135 : 0; d[o + 3] = 255; sum += d[o]; }   // (g kept below r: the season code must not take the map for grass)
    x.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; t.minFilter = pkFilt();
    pkGMean = sum / (S * S) / 255;   // steep faces fade to this (pkGroundMat)
    return (pkGTex = t);
  }
  let pkRTex = null;
  /* (asphalt road, in the ground's fragment shader) blotches of needle litter under the trees and of dry grass or tundra in the open, instead of flat patches laid on the ground; above
     the scree's edge broken rock at two sizes, its stones shaded by their height towards the sun */
  // (krog 11) high up the sky's blue light alone turned the shaded snow, the scree and the granite lilac: part of what lights them there is thrown back by the sunlit pink ground around
  const PKNEBO = 'reflectedLight.indirectDiffuse *= mix( vec3( 1.0 ), vec3( 1.045, 1.0, 0.915 ), smoothstep( 260.0, 340.0, PKY ) );\n';
  const PKLEZI = `
  {
    vec4 pkK1 = texture2D( pkRub, vUv * 1.25 ), pkK2 = texture2D( pkRub, vUv * mat2( 0.42, 0.25, -0.25, 0.42 ) + 0.37 );
    float pkB = pkK2.b * 0.6 + pkK1.b * 0.4, pkOn = ( 1.0 - pkSc ) * ( 1.0 - pkSt );
    float pkMi = min( vColor.r, min( vColor.g, vColor.b ) ), pkSb = vColor.b / max( vColor.r, 0.05 ), pkSn = smoothstep( 0.46, 0.64, pkMi );
    // the edge of the snow: between two corners of the ground's mesh it ran straight, into sharp points; it melts out along the hollows instead (snow is bluish, bare ground is not)
    float pkSw = smoothstep( 0.8, 1.0, pkSb ) * smoothstep( 0.44, 0.52, pkMi ), pkLo = 1.0 - smoothstep( 336.0, 362.0, vPkY ), pkSe = smoothstep( 0.4, 0.6, pkSw + ( pkB - 0.5 ) * ( 1.5 + pkLo ) - 0.38 * pkLo ), pkSm = min( 1.0, 5.0 * pkSw * ( 1.0 - pkSw ) + pkLo * pkSw ) * ( 1.0 - pkSc ) * ( 1.0 - pkSt * ( 1.0 - min( pkZel, 1.0 ) ) );   // (pkLo: the lowest snow, below ~360 m, lies in broken patches, stones and earth melted out all through it)
    vec3 pkVc = mix( vColor, mix( vec3( 0.47, 0.43, 0.37 ), vec3( 0.9, 0.9, 0.94 ), pkSe ), pkSm );
    pkSn = mix( pkSn, pkSe, pkSm ); diffuseColor.rgb *= pkVc / max( vColor, vec3( 0.05 ) );
    float pkSp = pkSn * mix( smoothstep( 0.8, 0.95, pkSb ), 1.0, pkSm );   // (pale dry earth is not snow: no wind ridges on it)
    diffuseColor.rgb *= mix( vec3( 1.0 ), mix( mix( mix( vec3( 0.88, 0.93, 0.74 ), vec3( 0.92, 0.85, 0.72 ), smoothstep( 0.4, 0.52, vColor.g ) ), vec3( 0.94, 0.92, 0.86 ), smoothstep( 250.0, 340.0, vPkY ) ), vec3( 0.68, 0.635, 0.57 ), vCover.y ), smoothstep( 0.42, 0.66, pkB ) * pkOn * ( 1.0 - pkSn ) * ( 1.0 - 0.5 * max( vCover.x, 0.0 ) ) );
    // the forest floor: a brown carpet of needles, patches of pale dry grass and of green (moss, juniper mats, grouse whortleberry) between them, and bare light gravel where it wore through
    float pkFl = smoothstep( 0.35, 0.8, vCover.y ) * pkOn * ( 1.0 - pkSn ) * ( 1.0 - 0.85 * smoothstep( 0.2, 0.6, vCover.x ) );
    if ( pkFl > 0.0 ) {   // (each kind of ground reads its own samples only where it lies: the phone's time)
    vec4 pkK3 = texture2D( pkRub, vUv * mat2( 0.13, 0.08, -0.08, 0.13 ) + 0.61 );
    float pkGv = pkK3.b * 0.62 + pkK2.b * 0.38, pkFi = 0.62 + 0.86 * texture2D( map, vUv * 3.1 ).r * mix( 0.55, 1.0, pkK1.r );
    vec3 pkFc = mix( vec3( 0.95, 0.935, 0.9 ), vec3( 1.27, 1.26, 1.1 ), smoothstep( 0.51, 0.6, pkGv + ( pkK1.r - 0.7 ) * 0.3 + ( pkFi - 1.12 ) * 0.22 ) );
    pkFc = mix( pkFc, vec3( 0.8, 1.0, 0.66 ), smoothstep( 0.43, 0.35, pkGv + ( pkK1.r - 0.7 ) * 0.25 + ( pkFi - 1.12 ) * 0.22 ) * 0.85 );
    pkFc = mix( pkFc, vec3( 1.42, 1.34, 1.24 ), smoothstep( 0.6, 0.72, pkK2.b * 0.5 + pkK1.b * 0.5 ) * 0.6 );
    diffuseColor.rgb *= mix( vec3( 1.0 ), pkFc * pkFi, pkFl );
    }
    // (krog 11) the earth between the stones and under the trees took its hue from three warm factors, one on another: a rust-red ribbon along the road above the trees, orange and bright green smears under them.
    // Above the trees the graded verge is the slope's own granite broken small: its hue is the scree's, its grains paler and darker (a little darker than the slope, not charcoal: the edge of the gravel road stays plain to see); under them litter and grass keep their brightness and lose half of their colour
    float pkTa = smoothstep( 236.0, 282.0, vPkY ) * ( 1.0 - smoothstep( 0.35, 0.8, vCover.y ) ), pkTs = pkK1.r; vec4 pkTk = pkK1;   // (P18, 3. krog: the alpine turf. Its grass took the tone of the stones' picture and showed every pebble through it, like terrazzo: here the grass has a fine grain of its own)
    if ( pkTa > 0.0 ) { pkTk = texture2D( pkRub, vUv * mat2( 3.1, 1.3, -1.3, 3.1 ) + 0.3 ); pkTs = mix( pkTs, 0.7 + ( pkTk.b * 0.6 + pkK1.b * 0.4 - 0.5 ) * 2.2, pkTa ); }
    { vec3 pkQv = diffuseColor.rgb * vColor; float pkQl = dot( pkQv, vec3( 0.299, 0.587, 0.114 ) ), pkVe = pkOn * ( 1.0 - pkSn ), pkVf = smoothstep( 0.35, 0.8, vCover.y );
      vec3 pkQa = mix( vec3( 1.11, 0.985, 0.905 ), mix( vec3( 1.02, 1.01, 0.92 ), vec3( 1.2, 0.965, 0.9 ), smoothstep( 0.38, 0.62, pkTk.b * 0.6 + pkK2.b * 0.4 ) ), pkTa ) * pkQl * ( 0.56 + 0.46 * pkTs ), pkQb = mix( pkQv, vec3( 1.1, 0.99, 0.78 ) * pkQl, 0.5 );
      diffuseColor.rgb = mix( diffuseColor.rgb, mix( mix( pkQv, pkQa, 0.72 ), pkQb, pkVf ) / max( vColor, vec3( 0.05 ) ), pkVe ); pkE *= 1.0 - 0.7 * pkTa * pkVe; }
    #if NUM_DIR_LIGHTS > 0   // (sunlit snow burnt out to flat white; rain and night keep their own white)
      vec3 pkLs = directionalLights[ 0 ].color;
      diffuseColor.rgb *= min( vec3( 1.0 ), mix( vec3( 1.0 ), vec3( 0.775, 0.745, 0.748 ), smoothstep( 0.6, 1.1, max( pkLs.r, max( pkLs.g, pkLs.b ) ) ) ) / max( pkVc, vec3( 0.05 ) ) );
      diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( 0.72, 0.715, 0.745 ), smoothstep( 0.62, 0.95, dot( normalize( vPkN ), directionalLights[ 0 ].direction ) ) * pkSn );   // (a bank of snow facing the low sun keeps its relief too)
    #endif
    // wind-packed snow: long low ridges (sastrugi) across it, their sun side lit, and hollows a little greyer with blown grit; the grit's own pebbles do not show through
    vec2 pkSu = vUv * mat2( 0.26, 0.09, -0.2, 0.58 ), pkSv = vUv * mat2( 0.8, 0.28, -0.5, 1.5 ) + 0.23;
    float pkSh = pkSn > 0.0 ? texture2D( pkRub, pkSu ).b * 0.7 + texture2D( pkRub, pkSv ).b * 0.3 : 0.0;
    diffuseColor.rgb *= mix( vec3( 1.0 ), mix( vec3( 0.74, 0.735, 0.75 ), vec3( 1.04 ), smoothstep( 0.3, 0.64, pkSh * 0.45 + pkK1.b * 0.55 ) ) * mix( vec3( 1.0 ), vec3( 0.93, 0.9, 0.86 ), smoothstep( 0.48, 0.64, pkK2.b ) ), pkSp );
    float pkHt = max( pkK1.g * 0.62, pkK2.g );
    float pkQs = vCover.x + ( 0.5 - pkB ) * 0.8, pkQt = mix( 0.64, 0.3, smoothstep( 0.25, 0.95, pkQs ) ), pkTg = smoothstep( 0.36, 0.6, pkQs + ( pkTk.g - 0.2 ) * 0.5 ) * pkTa * pkOn * ( 1.0 - pkSp );   // (up in the turf the stones come out of it by their height, the tallest first; where the turf wore through lies the granite's fine gravel, pkTg)
    float pkQ = mix( smoothstep( 0.3, 0.62, pkQs ), smoothstep( pkQt - 0.05, pkQt + 0.05, pkK1.g ), pkTa ) * pkOn * smoothstep( pkSp * 1.02 - 0.22, pkSp * 1.02 - 0.06, pkHt );
    float pkZ = mix( pkK1.r, pkK2.r, 0.35 + 0.4 * smoothstep( 0.3, 0.5, pkK2.g ) );
    vec3 pkBc = min( vColor, vec3( 0.66, 0.6, 0.55 ) ); float pkLu = dot( pkBc, vec3( 0.299, 0.587, 0.114 ) );
    diffuseColor.rgb = mix( diffuseColor.rgb, mix( pkBc, vec3( 1.12, 0.98, 0.88 ) * pkLu, 0.85 ) * mix( 0.7, pkTk.r, 0.5 ) * PKMEAN * 1.5 / max( vColor, vec3( 0.05 ) ), pkTg );
    diffuseColor.rgb = mix( diffuseColor.rgb, mix( pkBc, vec3( 1.08, 0.99, 0.93 ) * pkLu, 0.55 + 0.3 * pkTa ) * pkZ * PKMEAN * 1.5 * ( 1.0 - 0.45 * pkSp ) / max( vColor, vec3( 0.05 ) ), pkQ );   // (the vertex colour is multiplied in after this)
    #if NUM_DIR_LIGHTS > 0
      vec2 pkOd = pkO / max( pkOl, 1e-3 );
      if ( pkSn > 0.0 ) {
      vec2 pkSo = pkOd * 0.03; float pkSd = pkSh - texture2D( pkRub, pkSu + pkSo * mat2( 0.26, 0.09, -0.2, 0.58 ) ).b * 0.7 - texture2D( pkRub, pkSv + pkSo * mat2( 0.8, 0.28, -0.5, 1.5 ) ).b * 0.3;
      pkE = mix( pkE, pkSd * 2.1 * min( pkOl / max( pkL.y, 0.2 ), 1.6 ), pkSp * 0.9 ); }
      if ( pkQ > 0.0 ) {
      float pkD = ( pkK1.g - texture2D( pkRub, vUv * 1.25 + pkOd * 0.008 ).g ) * 0.8 + ( pkK2.g - texture2D( pkRub, ( vUv + pkOd * 0.016 ) * mat2( 0.42, 0.25, -0.25, 0.42 ) + 0.37 ).g ) * 1.0;
      pkE = mix( pkE, pkD * min( pkOl / max( pkL.y, 0.2 ), 1.6 ), pkQ ); }
    #endif
    // the block field below the summit: rounded granite blocks over one another, the big ones standing out of the gravel first, where there is less of it; each with its lit and its far side, the gaps dark
    float pkVr = smoothstep( 386.0, 414.0, vPkY ), pkBm = pkOn * ( 1.0 - pkSp ) * smoothstep( 0.5 - 0.22 * pkVr, 1.0 - 0.28 * pkVr, vCover.x + ( 0.5 - pkB ) * 1.3 ) * mix( 0.5, 0.88, pkVr ) * smoothstep( 384.0, 398.0, vPkY );
    if ( pkBm > 0.01 ) {
      mat2 pkBr = mat2( 0.7, 0.3, -0.3, 0.7 ); vec2 pkBu = pkBr * vUv + 0.13; vec4 pkBt = texture2D( pkKamT, pkBu );
      float pkKv = 0.95 - pkBm, pkBw = smoothstep( pkKv - 0.03, pkKv + 0.03, pkBt.g );
      diffuseColor.rgb = mix( diffuseColor.rgb, mix( pkBc, vec3( 1.12, 0.98, 0.88 ) * pkLu, 0.7 ) * pkBt.r * PKMEAN * 1.6 * mix( 0.4, 1.0, pkBt.b ) / max( vColor, vec3( 0.05 ) ), pkBw );
      #if NUM_DIR_LIGHTS > 0
        vec2 pkBo = pkBr * ( pkO / max( pkOl, 1e-3 ) ); float pkBs = texture2D( pkKamT, pkBu + pkBo * 0.009 ).g, pkKd = ( pkBt.g - pkBs ) * 4.0 * min( pkOl / max( pkL.y, 0.2 ), 1.6 );
        diffuseColor.rgb *= 1.0 - ( 1.0 - pkBw ) * ( 0.14 * smoothstep( pkKv - 0.1, pkKv, pkBt.g ) + 0.4 * smoothstep( pkKv, pkKv + 0.1, pkBs ) );
        #ifndef PK_NIZKA
          pkKd = mix( pkKd, -0.6, smoothstep( 0.0, 0.14, texture2D( pkKamT, pkBu + pkBo * 0.03 ).g - pkBt.g - 0.33 * pkL.y / max( pkOl, 0.05 ) ) );
        #endif
        pkE = mix( pkE, pkKd, pkBw );
      #endif
    }
    // steep ground: the bedrock comes through, in slabs and ribs (the granite of the rocks, from the side; ragged edges, tundra and needles left on the ledges)
    vec3 skN = ( vec4( normalize( vPkN ), 0.0 ) * viewMatrix ).xyz;
    float skM = smoothstep( 0.84, 0.7, skN.y + ( pkB - 0.5 ) * 0.34 ) * ( 1.0 - pkSc ) * ( 1.0 - pkSn );
    if ( skM > 0.01 ) {
      float skX = smoothstep( 0.35, 0.65, abs( skN.x ) / ( abs( skN.x ) + abs( skN.z ) + 1e-4 ) ); vec2 skU = mix( vec2( vUv.x, vPkY * 0.115 ), vec2( -vUv.y, vPkY * 0.115 ), step( 0.5, skX ) ) * 1.15;
      vec4 skT = texture2D( uSk, skU ), skT2 = texture2D( uSk, skU * 0.31 + 0.4 );
      vec4 skR = texture2D( pkRub, skU * 1.09 ), skR2 = texture2D( pkRub, skU * mat2( 0.37, 0.22, -0.22, 0.37 ) + 0.37 );   // (the broken stones and the blotches from the side too: from above they ran down the cut in long streaks)
      float skV = smoothstep( 0.45, 0.66, skN.y );   // (the joints belong to the steep face: on a bank of weathered gravel their closed outlines read as cracked mud, and the edge of the needles that followed them as a drawn figure)
      float skP = mix( skT.g, 0.5, skV * 0.88 ); skM *= smoothstep( 0.0, 0.3, skM + ( skP - 0.5 ) * 0.7 );
      float skH = smoothstep( 190.0, 280.0, vPkY );
      vec3 skc = mix( mix( vec3( 1.13, 1.0, 0.82 ), vec3( 1.16, 0.965, 0.845 ), skH ), mix( vec3( 0.95, 0.89, 0.75 ), vec3( 0.93, 0.83, 0.765 ), skH ), smoothstep( 0.46, 0.68, skT2.b ) * 0.7 ) * dot( pkBc, vec3( 0.299, 0.587, 0.114 ) ) * mix( 0.76, skT.r, 0.8 - 0.62 * skV ) * ( 0.42 + 0.82 * mix( 0.7, skT2.r, 0.3 ) ) * ( 0.42 + 0.92 * mix( skR.r, skR2.r, 0.45 ) );   // (pinkish-buff granite in PKS2's hue, weathered darker in patches, its broken stones over it: it was orange and smooth)
      skc = mix( skc, mix( vec3( 0.27, 0.235, 0.175 ), vec3( 0.205, 0.205, 0.145 ), smoothstep( 0.45, 0.6, skR2.b ) ) * ( 0.45 + 0.75 * skR.r ), smoothstep( 0.46 - 0.05 * skV, 0.58 + 0.07 * skV, ( skR2.b * 0.6 + skR.b * 0.4 ) * 0.65 + ( 1.0 - skP ) * 0.35 ) * 0.72 * vCover.y );   // (in the forest needles, moss and grass lie on its ledges)
      diffuseColor.rgb = mix( diffuseColor.rgb, skc / max( vColor, vec3( 0.05 ) ), skM );
      #if NUM_DIR_LIGHTS > 0
        vec2 skO = vec2( mix( pkL.x, pkL.z, step( 0.5, skX ) ), pkL.y ) * 0.012;
        pkE = mix( pkE, ( skT.g - texture2D( uSk, skU + skO ).g ) * ( 2.5 - 1.95 * skV ) + ( skT2.g - texture2D( uSk, skU * 0.31 + 0.4 + skO ).g ) * ( 1.0 - 0.75 * skV ), skM );
      #endif
    }
    // (krog 14) three belts of the climb, plain to see from the car: rust-brown needles with green mats of moss and kinnikinnick under the trees, brown-green alpine tundra above them where the real slope has it (krog 16),
    // broken by the stones, and between and above it Pikes Peak's own granite gravel, in the hue Sentinel-2 sees beside the road. The ground keeps its light and shade, only its cover changes; the bedrock's faces and the merged scenery stay. In daylight the snow is a touch warmer (it was as blue as a puddle)
    { vec3 pkPv = diffuseColor.rgb * vColor; float pkPl = dot( pkPv, vec3( 0.299, 0.587, 0.114 ) ), pkPo = ( 1.0 - pkSc ) * ( 1.0 - pkSn ), pkPf = smoothstep( 0.35, 0.8, vCover.y ), pkPm = pkK2.b * 0.65 + pkK1.b * 0.35;
      vec3 pkPg = mix( vec3( 1.13, 0.975, 0.8 ), vec3( 1.02, 1.01, 0.78 ), smoothstep( 0.42, 0.6, pkPm ) );
      vec3 pkPt = mix( vec3( 1.12, 0.985, 0.78 ), vec3( 1.05, 1.01, 0.76 ), smoothstep( 0.4, 0.6, pkPm ) ) * ( 0.6 + 0.4 * pkK1.r );
      // (krog 16) how much of the ground is tundra at each height as ESA WorldCover sees it beside the real road: half of it at the treeline, next to none in the gravel above (~3750 m), most of it from ~3900 to 4080 m, none on the summit;
      // no terraces (no source has them on this mountain) but the tundra's "freckles": round patches of taller, darker cushions of herbs in the short brown grass (the spots are the mountain's own, their size a guess)
      float pkTd = ( 0.16 + 0.44 * smoothstep( 266.0, 236.0, vPkY ) + 0.64 * smoothstep( 282.0, 334.0, vPkY ) ) * smoothstep( 408.0, 364.0, vPkY );
      float pkPu = smoothstep( -0.05, 0.05, pkPm - 0.64 + 0.29 * pkTd ) * smoothstep( 0.0, 0.12, pkTd ) * ( 1.0 - 0.75 * skM ) * ( 1.0 - 0.85 * smoothstep( 0.3, 0.5, pkHt ) * smoothstep( 0.3, 0.6, vCover.x ) );
      float pkTf = pkPu * smoothstep( 232.0, 250.0, vPkY ) * smoothstep( 0.56, 0.63, pkK1.b * 0.8 + pkK2.r * 0.2 );
      pkPt = mix( mix( pkPt, mix( vec3( 1.125, 0.98, 0.81 ), vec3( 1.08, 0.995, 0.8 ), smoothstep( 0.4, 0.6, pkPm ) ) * ( 0.62 + 0.4 * pkK1.r ), smoothstep( 215.0, 245.0, vPkY ) ), vec3( 0.93, 0.87, 0.66 ) * ( 0.52 + 0.42 * pkK1.r ), pkTf * 0.8 );
      vec3 pkPa = mix( mix( pkPv, vec3( 1.135, 0.98, 0.85 ) * pkPl, 0.7 + 0.1 * smoothstep( 225.0, 300.0, vPkY ) ), pkPt * pkPl, pkPu * 0.9 );
      diffuseColor.rgb = mix( diffuseColor.rgb, mix( pkPa, pkPg * pkPl, pkPf * ( 0.85 - 0.45 * skM ) ) / max( vColor, vec3( 0.05 ) ), pkPo );
      // (P18, bolj zelena tla: the user's answers 56 and 66) the race is run at the end of June, when the grass is green; the hues above come from the satellite's August and September, when it is dry. Grass over the verges, the clearings,
      // the floor of the forest and the turf above the trees, with the needles, the gravel and the stones showing through it: least of it in the belt of gravel at ~3600-3750 m, next to none below the summit
      if ( pkZel > 0.0 ) {
        vec4 pkZt = texture2D( pkRub, vUv * mat2( 3.1, 1.3, -1.3, 3.1 ) + 0.3 );
        float pkZa = smoothstep( 80.0, 245.0, vPkY ), pkZs = smoothstep( 0.36, 0.44, pkHt ), pkZc = ( 0.88 - 0.11 * smoothstep( 205.0, 250.0, vPkY ) + 0.1 * smoothstep( 264.0, 316.0, vPkY ) ) * ( 1.0 - 0.9 * smoothstep( 362.0, 408.0, vPkY ) ) * ( 1.0 - 0.6 * smoothstep( 0.4, 0.9, vCover.x ) ) * ( 1.0 - 0.55 * skM );
        float pkZm = smoothstep( -0.085, 0.085, 0.5 + 0.27 * ( pkZc - 0.5 ) - pkPm * 0.85 - pkZt.b * 0.15 - ( pkK1.r - 0.7 ) * 0.2 ) * pkPo * ( 1.0 - 0.9 * pkZs ) * ( 1.0 - smoothstep( 0.46, 0.56, pkMi ) * smoothstep( 0.72, 0.84, pkSb ) ) * ( 1.0 - 0.85 * pkQ ) * ( 1.0 - pkBm ) * ( 1.0 - smoothstep( 0.3, 0.6, -vCover.x * ( 0.6 + 0.8 * pkB ) ) ) * pkZel;
        vec3 pkZh = mix( mix( vec3( 0.86, 1.115, 0.66 ), vec3( 0.96, 1.08, 0.65 ), smoothstep( 0.42, 0.58, pkZt.b * 0.35 + pkK2.r * 0.25 + pkK1.b * 0.4 ) ), mix( vec3( 0.95, 1.07, 0.67 ), vec3( 1.03, 1.04, 0.67 ), smoothstep( 0.42, 0.58, pkZt.b * 0.5 + pkK1.b * 0.5 ) ), pkZa );
        diffuseColor.rgb = mix( diffuseColor.rgb, pkZh * min( 1.0, 0.4 + 0.26 / pkLu ) * mix( pkPl, pkLu * PKMEAN * ( 1.17 - 0.11 * pkZa ), 0.75 ) * ( 0.29 + 0.95 * pkZt.a ) * ( 1.0 - 0.1 * pkZa ) / max( vColor, vec3( 0.05 ) ), 0.92 * min( pkZm, 1.0 ) ); pkE *= 1.0 - 0.5 * min( pkZm, 1.0 );
        // (P18, 5. krog: fellfield) between the trees and the block field the turf is full of stones: small ones everywhere, more and bigger ones round the worn patches, each with its own tone, light and small shadow
        float pkKa = smoothstep( 204.0, 250.0, vPkY ) * ( 1.0 - smoothstep( 374.0, 396.0, vPkY ) ) * pkPo * ( 1.0 - pkBm ) * ( 1.0 - smoothstep( 0.46, 0.56, pkMi ) * smoothstep( 0.72, 0.84, pkSb ) ) * ( 1.0 - smoothstep( 0.35, 0.8, vCover.y ) ) * ( 1.0 - smoothstep( 0.1, 0.6, pkSt ) );
        if ( pkKa > 0.01 ) {
          mat2 pkKr = mat2( 1.05, 0.5, -0.5, 1.05 ); vec2 pkKu = pkKr * vUv + 0.41; vec4 pkKt = texture2D( pkKamT, pkKu );
          float pkKc = clamp( 0.04 + 0.6 * vCover.x + ( 0.5 - pkB ) * 3.8, 0.0, 1.0 ) * pkKa, pkKv = mix( 0.86, 0.3, pkKc ), pkKw = smoothstep( pkKv - 0.03, pkKv + 0.03, pkKt.g );
          diffuseColor.rgb = mix( diffuseColor.rgb, mix( vec3( 0.42, 0.4, 0.37 ), vec3( 0.47, 0.42, 0.38 ), smoothstep( 0.55, 0.75, pkKt.r ) ) * ( 0.3 + 1.05 * pkKt.r ) / max( vColor, vec3( 0.05 ) ), pkKw );
          #if NUM_DIR_LIGHTS > 0
          #ifndef PK_NIZKA
            vec2 pkKo = pkKr * ( pkO / max( pkOl, 1e-3 ) ); float pkKs = texture2D( pkKamT, pkKu + pkKo * 0.012 ).g;
            diffuseColor.rgb *= 1.0 - 0.38 * ( 1.0 - pkKw ) * smoothstep( pkKv, pkKv + 0.08, pkKs );
            pkE = mix( pkE, clamp( ( pkKt.g - pkKs ) * 4.0 * min( pkOl / max( pkL.y, 0.2 ), 1.6 ), -0.6, 0.7 ), pkKw );
          #endif
          #endif
        }
      }
      diffuseColor.rgb *= 1.0 - 0.15 * smoothstep( 310.0, 390.0, vPkY ) * ( 1.0 - smoothstep( 0.82, 0.95, pkSb ) );   // (P18: bare gravel near the summit is darker than it was drawn: Sentinel-2 luma 102-112 against 130 in the valley; snow keeps its white)
      #if NUM_DIR_LIGHTS > 0
      diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( 1.1, 1.045, 0.985 ), pkSp * ( 1.0 - pkSc ) * smoothstep( 0.6, 1.1, max( pkLs.r, max( pkLs.g, pkLs.b ) ) ) );
      #endif
    }
  }`;
  function pkTrava(S) {   // (P18) grass seen from above, tileable, mean 0.7: tufts of short blades, their tips light, the gaps between them dark
    const T = new Float32Array(S * S), r = rng(1929800931); let m = 0;
    for (let k = 0; k < S * S; k++) T[k] = 0.46 + r() * 0.12;
    for (let q = 0; q < 1500; q++) { const cx = r() * S, cy = r() * S, R = 6 + r() * 9, t = 0.58 + r() * 0.26, n = 7 + Math.floor(r() * 7), h = r() * TAU;
      for (let b = 0; b < n; b++) { const a = h + (r() + r() - 1) * 1.5, l = R * (0.5 + r() * 0.5), w = (r() - 0.5) * 1.1, u = t * (0.84 + r() * 0.32);
        for (let e = 0; e < l; e += 0.7) { const f = e / l, X = Math.floor(cx + Math.cos(a + w * f) * e + S) % S, Y = Math.floor(cy + Math.sin(a + w * f) * e + S) % S; T[Y * S + X] = u * (0.74 + 0.62 * f - 0.3 * f * f); } } }
    for (let k = 0; k < S * S; k++) m += T[k]; m = 0.7 * S * S / m; for (let k = 0; k < S * S; k++) T[k] *= m; return T;
  }
  function pkRubTex() {   // (asphalt road) broken rock, 8 m, tileable: r the stones' tone, g their height (angular stones 0.2-1.2 m, the big ones lying on the small), b soft blotches (where litter, grass or tundra shows), a grass seen from above (pkTrava)
    if (pkRTex) return pkRTex;
    const S = 256, d = new Uint8ClampedArray(S * S * 4), r = rng(7751), T = pkTrava(S);
    const A = new Float32Array(S * S), H = new Float32Array(S * S);
    for (let k = 0; k < S * S; k++) { A[k] = 0.5 + r() * 0.16; H[k] = 0.04 + r() * 0.1; }   // grit between the stones
    for (const [n, r0, r1, h] of [[3600, 0.8, 2.2, 0.16], [700, 1.8, 4.2, 0.32], [60, 3, 5.5, 0.5], [5, 5, 8, 0.7]]) for (let q = 0; q < n; q++) {   // three sizes of stone, each an angular outline with a tilted flat top and broken edges, a dark line along its foot
      const cl = r() * TAU, cd = r() * r() * S * 0.42, cc = Math.floor(r() * 5), cx = ((cc * 0.37 % 1) * S + Math.cos(cl) * cd + S) % S, cy = ((cc * 0.61 % 1) * S + Math.sin(cl) * cd + S) % S, R = lerp(r0, r1, r() * r()), m = 5 + Math.floor(r() * 3), ph = r() * TAU, pl = Array.from({ length: m }, (_, i) => { const a = ph + (i + (r() - 0.5) * 0.7) / m * TAU; return [Math.cos(a), Math.sin(a), R * (0.68 + r() * 0.32)]; }), t = 0.6 + r() * 0.3, as = 0.62 + r() * 0.38, gx = (r() - 0.5) * 0.7, gy = (r() - 0.5) * 0.7, hh = h * (0.75 + r() * 0.25), e = Math.ceil(R / as + 2);   // (krog 17: most of it finger- to fist-sized gravel, few big stones, none of them round: as)
      for (let j = -e; j <= e; j++) for (let i = -e; i <= e; i++) { let d = 1e9; for (const [c, s, w] of pl) d = Math.min(d, w - i * as * c - j * s);
        if (d < -1.4) continue; const k = (((Math.floor(cy) + j) % S + S) % S) * S + ((Math.floor(cx) + i) % S + S) % S;
        if (d < 0) { A[k] = Math.min(A[k], 0.45); H[k] *= 0.6; continue; } const ed = clamp(d / (R * 0.35 + 0.8), 0, 1); A[k] = t * (0.9 + 0.1 * ed) + (r() - 0.5) * 0.05; H[k] = hh * (0.62 + 0.38 * ed + (i * gx + j * gy) / R * 0.5); } }
    { let q = 0; for (let k = 0; k < S * S; k++) q += A[k]; q = 0.7 * S * S / q; for (let k = 0; k < S * S; k++) A[k] = 0.7 + (A[k] * q - 0.7) * 0.9; }   // (mean 0.7: the ground keeps its brightness)
    const B = new Float32Array(S * S), rb = rng(1929800795);   // (the blotches' own stream, continuing where round 16's stones left it: grass and tundra stay where they were measured)
    for (const [n, a] of [[4, 0.42], [9, 0.3], [21, 0.18], [50, 0.1]]) { const V = Array.from({ length: n * n }, () => rb()), w = S / n;
      for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const u = i / w, v = j / w, a0 = Math.floor(u), b0 = Math.floor(v), f = sstep(0, 1, u - a0), g = sstep(0, 1, v - b0), P = (p, q) => V[(q % n) * n + p % n]; B[j * S + i] += a * lerp(lerp(P(a0, b0), P(a0 + 1, b0), f), lerp(P(a0, b0 + 1), P(a0 + 1, b0 + 1), f), g); } }
    for (let k = 0; k < S * S; k++) { const o = k * 4; d[o] = clamp(A[k], 0, 1) * 255; d[o + 1] = clamp(H[k], 0, 1) * 255; d[o + 2] = clamp(B[k], 0, 1) * 255; d[o + 3] = clamp(T[k], 0, 1) * 255; }
    const t = new THREE.DataTexture(new Uint8Array(d.buffer), S, S, THREE.RGBAFormat); t.flipY = true; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = pkFilt(); t.magFilter = THREE.LinearFilter; t.anisotropy = PK_NIZ ? 4 : 8; t.needsUpdate = true;
    return (pkRTex = t);
  }
  let pkBTex = null;
  function pkBlokTex() {   // (Pikes Peak, both roads) the block field below the summit, 13 m, tileable: rounded granite blocks 0.3-1.6 m across lying over one another; r each block's tone with its lichen, g the height (1 = 0.9 m), b how open to the sky (the gaps dark)
    if (pkBTex) return pkBTex;
    const S = PK_NIZ ? 256 : 512, u = S / 13, N = S * S, r = rng(7791), H = new Float32Array(N), A = new Float32Array(N).fill(0.62);
    for (let k = 0; k < N; k++) H[k] = r() * 0.03;
    for (const [n, r0, r1, z1] of [[900, 0.05, 0.12, 0.06], [420, 0.12, 0.24, 0.14], [170, 0.24, 0.44, 0.2], [44, 0.44, 0.86, 0.16]]) for (let q = 0; q < n; q++) {
      const cx = r() * S, cy = r() * S, R = lerp(r0, r1, r() * r()), a = r() * TAU, ca = Math.cos(a), sa = Math.sin(a), ex = 0.62 + r() * 0.38, sq = r(), h = R * (0.62 + r() * 0.4), y = r() * z1, gx = (r() - 0.5) * 1.1, gy = (r() - 0.5) * 1.1, t = 0.52 + r() * 0.42, li = r() * 0.2, ug = Array.from({ length: 6 }, (_, k) => [Math.cos((k + r() * 0.8) / 6 * TAU), Math.sin((k + r() * 0.8) / 6 * TAU), 1 / (0.72 + r() * 0.28)]), w1 = r() * TAU, w2 = r() * TAU, e = Math.ceil(R * u * 1.15);
      for (let j = -e; j <= e; j++) for (let i = -e; i <= e; i++) { const px = (i * ca + j * sa) / (R * u), py = (j * ca - i * sa) / (R * u * ex), c2 = px * px + py * py; if (c2 > 1.5) continue;
        let m = 0; for (const [nx, ny, q] of ug) { const w = (px * nx + py * ny) * q; if (w > m) m = w; } const l = lerp(Math.sqrt(c2), m, 0.35 + sq * 0.55) * (1 + 0.05 * Math.sin(px * 4.1 + w1) + 0.05 * Math.sin(py * 4.7 + w2)); if (l >= 1) continue;
        const k = (((Math.floor(cy) + j) % S + S) % S) * S + ((Math.floor(cx) + i) % S + S) % S, v = y + h * Math.sqrt(1 - l * l * l) * (1 + px * gx + py * gy) - (1 - ex) * 0.1;
        if (v > H[k]) { H[k] = v; A[k] = t - li * (0.5 + 0.5 * Math.sin(px * 5.3 + w2) * Math.sin(py * 6.1 + w1)) + (r() - 0.5) * 0.07; } } }
    const B = Float32Array.from(H), K = Math.round(0.2 * u), tm = new Float32Array(N);   // (the sky seen from a point: how far it lies below the mean height around it)
    for (let it = 0; it < 2; it++) { for (let y = 0; y < S; y++) { let q = 0; for (let x = -K; x <= K; x++) q += B[y * S + (x + S) % S]; for (let x = 0; x < S; x++) { tm[y * S + x] = q / (2 * K + 1); q += B[y * S + (x + K + 1) % S] - B[y * S + (x - K + S) % S]; } }
      for (let x = 0; x < S; x++) { let q = 0; for (let y = -K; y <= K; y++) q += tm[(y + S) % S * S + x]; for (let y = 0; y < S; y++) { B[y * S + x] = q / (2 * K + 1); q += tm[(y + K + 1) % S * S + x] - tm[(y - K + S) % S * S + x]; } } }
    const c = document.createElement('canvas'); c.width = c.height = S; const x = c.getContext('2d'), img = x.createImageData(S, S), d = img.data;
    for (let k = 0; k < N; k++) { const o = k * 4; d[o] = clamp(A[k], 0, 1) * 255; d[o + 1] = clamp(H[k] / 0.9, 0, 1) * 255; d[o + 2] = clamp(1 - (B[k] - H[k]) / 0.22, 0, 1) * 255; d[o + 3] = 255; }
    x.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.minFilter = pkFilt(); t.anisotropy = PK_NIZ ? 4 : 8;
    return (pkBTex = t);
  }
  let pkSTex = null;
  function pkSkalTex() {   // (Pikes Peak, both roads) weathered granite, tileable: r its tone (speckled crystals, dark joints), g its height (blocks between two sizes of joints, wider than tall: the sheeting), b soft blotches (lichen, stains)
    if (pkSTex) return pkSTex;
    const S = 256, H = rng(7763), d = new Uint8Array(S * S * 4);
    const vn = (n, m) => { const V = Array.from({ length: n * m }, () => H()); return (u, v) => { u *= n; v *= m; const a = Math.floor(u), b = Math.floor(v), f = sstep(0, 1, u - a), g = sstep(0, 1, v - b), P = (p, q) => V[((q % m) + m) % m * n + ((p % n) + n) % n]; return lerp(lerp(P(a, b), P(a + 1, b), f), lerp(P(a, b + 1), P(a + 1, b + 1), f), g); }; };
    const cel = (n, m) => { const C = Array.from({ length: n * m }, () => [H(), H(), H(), H() - 0.5, H() - 0.5]); return (u, v) => { u *= n; v *= m; const a = Math.floor(u), b = Math.floor(v); let f1 = 9, f2 = 9, k = null, kx = 0, ky = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) { const c = C[((b + j) % m + m) % m * n + ((a + i) % n + n) % n], x = a + i + c[0] - u, y = b + j + c[1] - v, q = Math.max(Math.abs(x), Math.abs(y)) * 0.6 + Math.hypot(x, y) * 0.4; if (q < f1) { f2 = f1; f1 = q; k = c; kx = x; ky = y; } else if (q < f2) f2 = q; }
      return [f2 - f1, k[2], kx * k[3] + ky * k[4]]; }; };
    const w1 = vn(4, 4), w2 = vn(4, 4), w3 = vn(13, 13), bl = vn(6, 6), b2 = vn(15, 15), st = vn(22, 3), A = cel(4, 6), B = cel(11, 15), f1 = vn(40, 40), zv = vn(5, 5), J = [[3, 1, 0.21], [5, 2, 0.63], [-1, 4, 0.4]].map(([a, b, c]) => [a, b, c, vn(6, 6)]);   // J (krog 17): sets of long, nearly parallel joints as granite has them (two steep, one flat), each broken off where zv or its own noise says; the cells' outlines alone read as a paved floor
    for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) {
      const u = i / S, v = j / S, wx = (w1(u, v) - 0.5) * 0.12 + (w3(u, v) - 0.5) * 0.03, wy = (w2(u, v) - 0.5) * 0.09 + (w3(v, u) - 0.5) * 0.03, a = A(u + wx, v + wy), b = B(u + wx * 1.4, v + wy * 1.4), q = w1(v, u);
      let jz = 0; for (const [ja, jb, jc, jn] of J) { const e = ja * (u + wx * 0.45) + jb * (v + wy * 0.45) + jc, f = Math.abs(e - Math.floor(e) - 0.5) / Math.hypot(ja, jb); jz = Math.max(jz, (1 - sstep(0.001, 0.012, f)) * sstep(0.42, 0.62, jn(u, v))); }
      const pr = zv(u, v), ca = Math.max((1 - sstep(0.004, 0.05, a[0])) * sstep(0.45, 0.7, pr) * 0.8, jz), cb = (1 - sstep(0.0, 0.1, b[0])) * sstep(0.45, 0.75, q), g = H(), ff = f1(u, v), blo = bl(u, v) * 0.65 + b2(u, v) * 0.35;
      const t = 0.74 + (a[1] - 0.5) * 0.09 + (blo - 0.5) * 0.16 + (b[1] - 0.5) * 0.09 * sstep(0.2, 0.6, q) + (g > 0.93 ? -0.2 : g < 0.08 ? 0.14 : (g - 0.5) * 0.1) + (ff - 0.5) * 0.12 - ca * (0.06 + 0.15 * sstep(0.35, 0.7, blo)) - cb * 0.1 - sstep(0.55, 0.85, st(u, v)) * 0.12, o = (j * S + i) * 4;
      d[o] = clamp(t, 0, 1) * 255; d[o + 1] = clamp(0.5 + (a[1] - 0.5) * 0.18 + a[2] * 0.4 + (w3(u, v) - 0.5) * 0.3 + (b[1] - 0.5) * 0.14 + b[2] * 0.2 + (ff - 0.5) * 0.16 + (g - 0.5) * 0.05 - ca * 0.2 - cb * 0.13, 0, 1) * 255; d[o + 2] = clamp(blo, 0, 1) * 255; d[o + 3] = 255;
    }
    const t = new THREE.DataTexture(d, S, S, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.generateMipmaps = true; t.minFilter = pkFilt(); t.magFilter = THREE.LinearFilter; t.anisotropy = PK_NIZ ? 1 : 4; t.needsUpdate = true;
    return (pkSTex = t);
  }
  // NIZKA (the phone; docs/hitrost-nizka.md): how many reads a slanted pixel takes of the pictures kept between builds: one there, as made on the better qualities
  // (and one size of them, the nearest, instead of a blend of two); the slabs' picture up to 4, or the stones on the slope blur into the ground
  function pkBranja() {
    const f = pkFilt();
    for (const [t, n, nn = 1] of [[pkRTex, 8, 4], [pkSTex, 4], [plTx, 4], [pkGTex, 4]]) { if (!t) continue; const an = PK_NIZ ? nn : n; if (t.anisotropy !== an || t.minFilter !== f) { t.anisotropy = an; t.minFilter = f; t.needsUpdate = true; } }
  }
  // the ground's shader made cheaper for NIZKA, look for look the same: what is finer than a pixel from some distance on is read only nearer than that (pkBl: fades out from 28 to 45 m, pkBd: from 70
  // to 100 m), of two pictures blended into one another only those with a weight, and the shadow once, and only where the sun reaches at all. [what, by what]: each must be there (tests/browser/tla-nizka.test.mjs)
  const PK_SENCA = ['reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask()', 'float pkSj = 0.0; if ( dot( reflectedLight.directDiffuse, vec3( 1.0 ) ) > 0.0 ) pkSj = getShadowMask();\n\treflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * pkSj'],
    pkNizkaT = [
    ['float pkE = 0.0,', 'float pkDl = length( vPkV ), pkBl = 1.0 - smoothstep( 28.0, 45.0, pkDl ), pkBd = 1.0 - smoothstep( 70.0, 100.0, pkDl ), pkE = 0.0,'],
    ['float pkR = mix( texture2D( map, vec2( vUv.x * 0.45, vPkY * 0.16 ) ).r, texture2D( map, vec2( vUv.y * 0.45 + 0.5, vPkY * 0.16 ) ).r, pkWx );',
      'float pkR = 0.0; pkWx = clamp( pkWx * 2.0 - 0.5, 0.0, 1.0 ); if ( pkWx < 1.0 ) pkR += texture2D( map, vec2( vUv.x * 0.45, vPkY * 0.16 ) ).r * ( 1.0 - pkWx ); if ( pkWx > 0.0 ) pkR += texture2D( map, vec2( vUv.y * 0.45 + 0.5, vPkY * 0.16 ) ).r * pkWx;'],
    ['pkE = ( pkT.g - texture2D( map,', 'if ( pkBl > 0.0 ) pkE = pkBl * ( pkT.g - texture2D( map,'],
    PK_SENCA,
    ['if ( pkW > 0.0 ) {', 'if ( pkW * pkSj * pkBd > 0.0 ) {'], ['* pkW * getShadowMask() );', '* pkW * pkSj * pkBd );']],   // (pkNizkaT: what is common to every road's ground)
    pkNizkaL = (mean) => [...pkNizkaT,
    ['pkFi = 0.62 + 0.86 * texture2D( map, vUv * 3.1 ).r * mix( 0.55, 1.0, pkK1.r );', 'pkFi = ' + mean + '; if ( pkBl > 0.0 ) pkFi = mix( pkFi, texture2D( map, vUv * 3.1 ).r, pkBl ); pkFi = 0.62 + 0.86 * pkFi * mix( 0.55, 1.0, pkK1.r );'],
    ['float pkSh = pkSn > 0.0 ? texture2D( pkRub, pkSu ).b * 0.7 + texture2D( pkRub, pkSv ).b * 0.3 : 0.0;', 'float pkSh = 0.0, pkSg = 0.0; if ( pkSn > 0.0 ) { pkSg = 0.5; if ( pkBd > 0.0 ) pkSg = mix( pkSg, texture2D( pkRub, pkSv ).b, pkBd ); pkSh = texture2D( pkRub, pkSu ).b * 0.7 + pkSg * 0.3; }'],
    ['float pkSd = pkSh - texture2D( pkRub, pkSu + pkSo * mat2( 0.26, 0.09, -0.2, 0.58 ) ).b * 0.7 - texture2D( pkRub, pkSv + pkSo * mat2( 0.8, 0.28, -0.5, 1.5 ) ).b * 0.3;',
      'float pkSd = pkSh - texture2D( pkRub, pkSu + pkSo * mat2( 0.26, 0.09, -0.2, 0.58 ) ).b * 0.7 - pkSg * 0.3; if ( pkBl > 0.0 ) pkSd += pkBl * 0.3 * ( pkSg - texture2D( pkRub, pkSv + pkSo * mat2( 0.8, 0.28, -0.5, 1.5 ) ).b );'],
    ['vec4 pkZt = texture2D( pkRub, vUv * mat2( 3.1, 1.3, -1.3, 3.1 ) + 0.3 );', 'vec4 pkZt = vec4( 0.7, 0.2, 0.5, 0.7 ); if ( pkBl > 0.0 ) pkZt = mix( pkZt, texture2D( pkRub, vUv * mat2( 3.1, 1.3, -1.3, 3.1 ) + 0.3 ), pkBl );'],
    ['if ( pkQ > 0.0 ) {', 'if ( pkQ * pkBd > 0.0 ) {'],
    ['pkE = mix( pkE, pkD * min( pkOl / max( pkL.y, 0.2 ), 1.6 ), pkQ ); }', 'pkE = mix( pkE, pkD * min( pkOl / max( pkL.y, 0.2 ), 1.6 ) * pkBd, pkQ ); }'],
    ['vec4 skR = texture2D( pkRub, skU * 1.09 ), skR2 = texture2D( pkRub, skU * mat2( 0.37, 0.22, -0.22, 0.37 ) + 0.37 );', 'vec4 skR = pkK1, skR2 = pkK2;'],
    ['pkE = mix( pkE, ( skT.g - texture2D( uSk, skU + skO ).g ) * ( 2.5 - 1.95 * skV ) +', 'float skK = 0.0; if ( pkBd > 0.0 ) skK = pkBd * ( skT.g - texture2D( uSk, skU + skO ).g );\n        pkE = mix( pkE, skK * ( 2.5 - 1.95 * skV ) +']],
    // the rocks: a side of them with next to no weight is not read, the joints' relief and the fine grain only near by
    pkNizkaS = [
      ['skW /= skW.x + skW.y + skW.z;', 'skW = max( skW / ( skW.x + skW.y + skW.z ) - 0.06, 0.0 ); skW /= skW.x + skW.y + skW.z; float skD = length( vSkO ), skB1 = 1.0 - smoothstep( 28.0, 45.0, skD );'],
      ['vec4 skT = texture2D( uSk, skA ) * skW.x + texture2D( uSk, skB ) * skW.z + texture2D( uSk, skC ) * skW.y; float skF = texture2D( uSk, skW.y > 0.5 ? skC * 3.7 : skW.x > skW.z ? skA * 3.7 : skB * 3.7 ).r;',
        'vec4 skT = vec4( 0.0 ); if ( skW.x > 0.0 ) skT += texture2D( uSk, skA ) * skW.x; if ( skW.z > 0.0 ) skT += texture2D( uSk, skB ) * skW.z; if ( skW.y > 0.0 ) skT += texture2D( uSk, skC ) * skW.y;\n' +
        'float skF = 0.706; if ( skB1 > 0.0 ) { float skG = skW.y > 0.5 ? texture2D( uSk, skC * 3.7 ).r : skW.x > skW.z ? texture2D( uSk, skA * 3.7 ).r : texture2D( uSk, skB * 3.7 ).r; skF = mix( skF, skG, skB1 ); }'],
      ['skE = ( skT.g - ( texture2D( uSk, skA + skL.zy ).g * skW.x + texture2D( uSk, skB + skL.xy ).g * skW.z + texture2D( uSk, skC + skL.xz ).g * skW.y ) ) * 3.2 * ( 1.0 - skS );',
        'if ( skB1 > 0.0 ) { skE = skT.g; if ( skW.x > 0.0 ) skE -= texture2D( uSk, skA + skL.zy ).g * skW.x; if ( skW.z > 0.0 ) skE -= texture2D( uSk, skB + skL.xy ).g * skW.z; if ( skW.y > 0.0 ) skE -= texture2D( uSk, skC + skL.xz ).g * skW.y; skE *= 3.2 * ( 1.0 - skS ) * skB1; }'],
      PK_SENCA],
    // the paved Highway: the gravel washed in over its edge only where there is any
    pkNizkaG = [['#include <normal_fragment_maps>', '#ifdef USE_BUMPMAP\n  float pkBg = 1.0 - smoothstep( 28.0, 45.0, length( vViewPosition ) ); if ( pkBg > 0.0 ) normal = perturbNormalArb( -vViewPosition, normal, dHdxy_fwd() * pkBg, faceDirection );\n#endif']],   // (the gravel road: the stones' relief near by)
    pkNizkaC = [['aF = texture2D( aRub, aP * 0.41 );', 'aF = vec4( 0.45 ); vec2 aQ = aP * 0.41; if ( pkO > 5.0 ) aF = texture2D( aRub, aQ );']];
  const pkFilt = () => PK_NIZ ? THREE.LinearMipmapNearestFilter : THREE.LinearMipmapLinearFilter;
  const pkZamenjaj = (f, L) => { for (const [a, b] of L) { if (f.indexOf(a) < 0) console.warn('pikes, NIZKA: ' + a.slice(0, 60)); f = f.replace(a, b); } return f; };
  function plSkMat() {   // the rocks: the granite projected on them from three sides (world metres), its joints and blocks lit by the sun, a little of the ground's light thrown back into their shade
    const m = new THREE.MeshLambertMaterial({ vertexColors: true }), niz = PK_NIZ, red = PK_REDKO;
    m.onBeforeCompile = (s) => { s.uniforms.uSk = { value: pkSkalTex() };
      s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vSkP;\nvarying vec3 vSkN;\nvarying vec3 vSkV;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvSkP = position; vSkN = normal;').replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\nvSkV = transformedNormal;');
      s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D uSk;\nvarying vec3 vSkP;\nvarying vec3 vSkN;\nvarying vec3 vSkV;').replace('#include <map_fragment>', [
        'vec3 skW = pow( abs( normalize( vSkN ) ), vec3( 5.0 ) ); skW /= skW.x + skW.y + skW.z; vec3 skP = vSkP * 0.17; float skE = 0.0;',
        'vec2 skA = vec2( skP.z, skP.y * 1.15 + skP.x * 0.12 ), skB = vec2( skP.x + 0.37, skP.y * 1.15 + skP.z * 0.12 ), skC = skP.xz + 0.61;',
        'vec4 skT = texture2D( uSk, skA ) * skW.x + texture2D( uSk, skB ) * skW.z + texture2D( uSk, skC ) * skW.y; float skF = texture2D( uSk, skW.y > 0.5 ? skC * 3.7 : skW.x > skW.z ? skA * 3.7 : skB * 3.7 ).r;',
        'float skS = smoothstep( 0.955, 0.985, vColor.b );   // (the snow of the footings, plPodnozja: no granite in it)',
        // the old snow on their tops (plKapa, plVrh: 0.86-0.92, not yet the footings' white): half melted it took the granite's sage and pink spots and came out turquoise and rosy; it is white or bare rock, its edge along the joints
        'float skK = min( vColor.r, min( vColor.g, vColor.b ) ), skKi = smoothstep( 0.64, 0.84, skK ) * smoothstep( 330.0, 336.0, vSkP.y ) * ( 1.0 - skS ), skKs = smoothstep( 0.4, 0.6, skKi + ( skT.g - 0.5 ) * 0.7 );',
        'diffuseColor.rgb *= mix( vec3( 1.0 ), mix( vec3( 0.6, 0.555, 0.52 ), vec3( 0.97, 0.915, 0.905 ), skKs ) / max( vColor, vec3( 0.05 ) ), smoothstep( 0.0, 0.25, skKi ) ); skS = max( skS, skKs * smoothstep( 0.0, 0.25, skKi ) );',
        // (above the trees the lichen's orange and green on whole faces of a rock was too strong: closer to the granite's own pinkish grey)
        'diffuseColor.rgb *= mix( vec3( 1.0 ), mix( vec3( 1.07, 0.985, 0.93 ) * dot( vColor, vec3( 0.299, 0.587, 0.114 ) ), vColor, 0.4 ) / max( vColor, vec3( 0.05 ) ), smoothstep( 230.0, 300.0, vSkP.y ) * ( 1.0 - max( skS, smoothstep( 0.0, 0.25, skKi ) ) ) );',
        'diffuseColor.rgb *= mix( skT.r * 1.38 * ( 0.62 + 0.52 * skF ), 0.94 + 0.12 * skF, skS );',
        'diffuseColor.rgb *= mix( mix( vec3( 1.0 ), vec3( 0.84, 0.84, 0.79 ), smoothstep( 0.56, 0.72, skT.b ) ) * mix( vec3( 1.0 ), vec3( 1.06, 0.985, 0.93 ), smoothstep( 0.44, 0.3, skT.b ) ), vec3( 1.0 ), skS );',
        red ? '{ float skLi = ' + (niz ? 'skT.b' : 'texture2D( uSk, ( skW.y > 0.5 ? skC : skW.x > skW.z ? skA : skB ) * 2.6 + 0.19 ).b') + ', skUp = smoothstep( -0.1, 0.6, normalize( vSkN ).y ), skHi = smoothstep( 150.0, 230.0, vSkP.y ) * ( 1.0 - skS );\n  diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( 0.6, 0.61, 0.6 ), 0.85 * skHi * smoothstep( 0.55, 0.62, skLi + 0.06 * skUp ) );\n  diffuseColor.rgb *= mix( vec3( 1.0 ), vec3( 0.94, 1.03, 0.62 ), 0.7 * skHi * skUp * smoothstep( 0.34, 0.27, skLi ) * smoothstep( 0.42, 0.5, skT.b ) ); }' : '',   // (P18, 5. krog) lichen on the boulders of the open heights: dark grey crusts and small yellow-green spots of map lichen, mostly on the tops
        '#if NUM_DIR_LIGHTS > 0',
        '  vec3 skL = ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz * 0.012;',
        '  skE = ( skT.g - ( texture2D( uSk, skA + skL.zy ).g * skW.x + texture2D( uSk, skB + skL.xy ).g * skW.z + texture2D( uSk, skC + skL.xz ).g * skW.y ) ) * 3.2 * ( 1.0 - skS );',
        '#endif'].join('\n'))
        .replace('reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask();', 'reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask() * clamp( 1.0 + skE, 0.25, 1.8 );\n' + PKNEBO.replace('PKY', 'vSkP.y') +
          '#if NUM_DIR_LIGHTS > 0\n  { vec3 skQ = directionalLights[ 0 ].color; float skK = 1.5 * smoothstep( 0.5, -0.05, dot( normalize( vSkV ), directionalLights[ 0 ].direction ) ) * clamp( max( skQ.r, max( skQ.g, skQ.b ) ) - 0.45, 0.0, 1.0 ); reflectedLight.indirectDiffuse *= 1.0 + skK * vec3( 1.12, 1.0, 0.84 ); }\n#endif');
      if (niz) { s.vertexShader = s.vertexShader.replace('varying vec3 vSkP;', 'varying vec3 vSkP;\nvarying vec3 vSkO;').replace('#include <project_vertex>', '#include <project_vertex>\nvSkO = mvPosition.xyz;');
        s.fragmentShader = pkZamenjaj(s.fragmentShader.replace('varying vec3 vSkP;', 'varying vec3 vSkP;\nvarying vec3 vSkO;'), pkNizkaS); }
    };
    m.customProgramCacheKey = () => (red ? 'pkSkala2' : 'pkSkala') + (niz ? 'n' : ''); return m;
  }
  const plZam = (size) => { const C = new Chunks(size, true), f = C.get; C.get = (x, z) => f.call(C, x + size / 2, z + size / 2); return C; };   // (chunks shifted by half: the start grid lies at 0, 0, where four unshifted chunks meet, each a draw call of its own)
  let plSTx = null;
  function plSenMat() {   // soft dark ground under rocks, trees and shrubs
    if (!plSTx) { const S = 64, d = new Uint8Array(S * S * 4); for (let j = 0; j < S; j++) for (let i = 0; i < S; i++) { const r = Math.hypot(i - 31.5, j - 31.5) / 31.5; d[(j * S + i) * 4 + 3] = 255 * Math.pow(Math.max(0, 1 - r), 1.5); } plSTx = new THREE.DataTexture(d, S, S, THREE.RGBAFormat); plSTx.generateMipmaps = true; plSTx.minFilter = THREE.LinearMipmapLinearFilter; plSTx.magFilter = THREE.LinearFilter; plSTx.needsUpdate = true; }
    const m = new THREE.MeshBasicMaterial({ map: plSTx, color: 0x0a0806, transparent: true, opacity: 0.62, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, vertexColors: true });
    m.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <color_fragment>', 'diffuseColor.a *= vColor.r;'); };   // (the vertex colour is its strength: plSenca)
    m.customProgramCacheKey = () => 'pkSenca'; return m;
  }
  function plSenca(x, z, r, max, dr) {   // (laid on the ground; not on the road)
    if (!PL) return; const dd = plDd(x, z); if (dd < r * 0.75 || dd > (max || 60)) return; const g = PL.s.get(x, z), P = (u, v) => [x + u * r, pkGround(x + u * r, z + v * r) + 0.05, z + v * r];
    const y0 = pkGround(x, z), sn = y0 > 322 ? (() => { const c = pkGCol(x, z); return sstep(0.45, 0.75, Math.min(c[0], c[1], c[2])); })() : 0, K = (1 - 0.72 * sn) * lerp(0.4, 1, sstep(0.55, 0.85, 1 / Math.hypot(1, (pkGround(x + 1, z) - pkGround(x - 1, z)) / 2, (pkGround(x, z + 1) - pkGround(x, z - 1)) / 2)));   // (on snow the light comes back from all around: a dark blotch there looked like a smudge; on a steep bank it is drawn out into a streak: weaker)
    if (dr) { for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (const [k, l] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) { const u = (i + k) / 2 - 1, v = (j + l) / 2 - 1, o = P(u, v); g.P.push(o[0], o[1] + 0.03, o[2]); g.N.push(0, 1, 0); g.C.push(K, K, K); g.U.push((u + 1) / 2, (v + 1) / 2); } return; }   // (dr: on a steep bank, a finer grid that follows the ground)
    const a = P(-1, -1), b = P(1, -1), c = P(1, 1), d = P(-1, 1), m = [x, pkGround(x, z) + 0.07, z];
    for (const [p, u, v, q, t, w] of [[a, 0, 0, b, 1, 0], [b, 1, 0, c, 1, 1], [c, 1, 1, d, 0, 1], [d, 0, 1, a, 0, 0]]) for (const [o, e, f] of [[q, t, w], [p, u, v], [m, 0.5, 0.5]]) { g.P.push(o[0], o[1], o[2]); g.N.push(0, 1, 0); g.C.push(K, K, K); g.U.push(e, f); }
  }
  const plH3 = (a, b, c) => { const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return v - Math.floor(v); }, plGry = (c) => { const m = (c[0] + c[1] + c[2]) / 3; return [lerp(c[0], m * 1.09, 0.55), lerp(c[1], m * 0.975, 0.55), lerp(c[2], m * 0.92, 0.55)]; };   // (weathered Pikes Peak granite: grey with a reddish cast)
  const plKapa = (x, y, z) => { const h = plH3(x, z, 5); return h < 0.24 ? sstep(335, 352, y) * (0.6 + 0.9 * h) : 0; },   // old snow on the tops of some of the rocks above ~335 m
    plVrh = (c, k, up, ex, h) => { if (!k) return c; const a = k * sstep(0.42, 0.86, up + ex * 0.16 + (h - 0.5) * 0.34); return [lerp(c[0], 0.86, a), lerp(c[1], 0.88, a), lerp(c[2], 0.92, a)]; },
    plSc = (p, yb, yt, c, up) => { const t = clamp((p[1] - yb) / Math.max(0.2, yt - yb), 0, 1), k = 0.74 + 0.36 * t, h = plH3(Math.round(p[0] * 0.9), Math.round(p[2] * 0.9), Math.round(p[1])), o = up > 0 ? (h > 0.86 ? 0.22 : 0) * t : 0, e = up > -0.2 && h < 0.22 ? 0.3 : 0;   // (darker at the foot; a little orange and sage lichen)
      return [lerp(lerp(c[0], 0.6, o), 0.44, e) * k, lerp(lerp(c[1], 0.4, o), 0.47, e) * k, lerp(lerp(c[2], 0.2, o), 0.38, e) * k]; };
  const plK = (c, k) => [c[0] * k, c[1] * k, c[2] * k], plN = (x, y, z) => { const l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
  const ICO0 = { V: ICO_V.map(v => plN(v[0], v[1], v[2])), F: ICO_F };
  const ICO2 = (() => { const V = ICO1.V.map(v => v.slice()), F = [], M = new Map(), mid = (a, b) => { const k = a < b ? a + '|' + b : b + '|' + a; let i = M.get(k); if (i === undefined) { i = V.length; V.push(plN(V[a][0] + V[b][0], V[a][1] + V[b][1], V[a][2] + V[b][2])); M.set(k, i); } return i; };
    for (const [a, b, c] of ICO1.F) { const p = mid(a, b), q = mid(b, c), r = mid(c, a); F.push([a, p, r], [p, b, q], [r, q, c], [p, q, r]); } return { V, F }; })();
  const plPod = (o) => { (PL.pod || (PL.pod = [])).push(o); };
  const plSkala = (cx, y0, cz, hx, hy, hz, rot, col, tip, box, mala, sp) => {   // (sp: may be set lower into a bank, plPodnozja) (Pikes Peak, both roads) a granite rock: a rounded box or ball (box: 0..1) broken along a few joints, uneven, its edges worn; y0 its foot, hx/hy/hz half its size; the joints and crystals come from the material
    const H = plH(cx, cz, Math.round(y0 * 10) ^ 5303), dd = plDd(cx, cz), sz = Math.max(hx, hy, hz), nzk = PK_NIZ ? 0.6 : 1, I = (mala ? dd > 5 : dd > 30 * nzk && sz < 1.1) ? ICO0 : sz > 0.8 && dd < 15 * nzk || sz > 2 && dd < 40 * nzk || sz > (PK_NIZ ? 6 : 4) ? ICO2 : ICO1, g = PL.r.get(cx, cz), kk = lerp(2.1, 4.6, box * (0.7 + 0.3 * H())), cr = Math.cos(rot), sr = Math.sin(rot), cy = y0 + hy, pl = [];
    for (let k = 0; k < 7; k++) { const a = (k + H()) / 7 * TAU, e = (H() - 0.3) * 1.5; pl.push([Math.cos(a) * Math.cos(e), Math.sin(e), Math.sin(a) * Math.cos(e), 0.74 + 0.24 * H()]); }
    const ph = [H() * 9, H() * 9, H() * 9], V = I.V.map(([a, b, c]) => { const q = Math.pow(Math.pow(Math.abs(a), kk) + Math.pow(Math.abs(b), kk) + Math.pow(Math.abs(c), kk), -1 / kk) * (0.97 + 0.075 * Math.sin(a * 3.1 + ph[0] + b * 2.3) + 0.06 * Math.sin(b * 4.7 + ph[1] - c * 3.9) + 0.045 * Math.sin(c * 7.3 + a * 5.9 + ph[2])); let p = [a * q, b * q, c * q];
      for (const [u, v, w, d] of pl) { const t = p[0] * u + p[1] * v + p[2] * w - d * (1 + 0.25 * box); if (t > 0) p = [p[0] - u * t * 0.92, p[1] - v * t * 0.92, p[2] - w * t * 0.92]; }
      const ly = p[1] * hy, X = p[0] * hx, Z = p[2] * hz, f = ly < 0 ? 1 + 0.08 * Math.min(1, -p[1]) : 1; return [cx + (X * cr - Z * sr) * f + (tip ? tip[0] * (ly + hy) : 0), Math.max(y0 - 0.35, cy + ly), cz + (X * sr + Z * cr) * f + (tip ? tip[1] * (ly + hy) : 0)]; });
    const i0 = g.P.length, N = V.map(() => [0, 0, 0]), Q3 = I.F.map(([a, b, c]) => { const A = V[a], B = V[b], C = V[c], ux = B[0] - A[0], uy = B[1] - A[1], uz = B[2] - A[2], vx = C[0] - A[0], vy = C[1] - A[1], vz = C[2] - A[2]; let m = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx]; const M = I.V[a]; if ((M[0] * cr - M[2] * sr) * m[0] + M[1] * m[1] + (M[0] * sr + M[2] * cr) * m[2] < 0) m = [-m[0], -m[1], -m[2]], m.f = 1; for (const k of [a, b, c]) for (let q = 0; q < 3; q++) N[k][q] += m[q]; const f = m.f; m = plN(m[0], m[1], m[2]); m.f = f; return m; });
    const c0 = plK(plGry(mala ? plGry(col) : col), mala ? 0.8 : 1.06), top = cy + hy, sn = plKapa(cx, cy, cz), Cc = V.map((p, k) => { const m = N[k] = plN(N[k][0], N[k][1], N[k][2]), t = clamp((p[1] - y0) / Math.max(0.3, hy * 2), 0, 1); return plVrh(plK(plSc(p, y0, top, c0, m[1]), 0.62 + 0.4 * sstep(0, 0.45, t)), sn, m[1], m[0], 0.5); });
    I.F.forEach((f, k) => { const m = Q3[k]; if (m[1] < -0.55) return; if (V[f[0]][1] < y0 - 0.3 && V[f[1]][1] < y0 - 0.3 && V[f[2]][1] < y0 - 0.3) return; for (const i of m.f ? [f[0], f[2], f[1]] : f) { const p = V[i], c = Cc[i], q = plN(N[i][0] + m[0] * 0.9, N[i][1] + m[1] * 0.9, N[i][2] + m[2] * 0.9); g.P.push(p[0], p[1], p[2]); g.N.push(q[0], q[1], q[2]); g.C.push(c[0], c[1], c[2]); } });
    if (dd < 45) plPod({ cx, cz, y0, y1: y0 + hy * 2, r: (hx + hz) / 2, V, g, dd, i0, i1: g.P.length, sp, sen: Math.max(hx, hz) * 1.75 }); else plSenca(cx, cz, Math.max(hx, hz) * 1.75);
  };
  function plHlod(g, x, z, p0, p1, rb, seed) {   // a fallen trunk: a tapering, slightly bent bole of silvery grey wood with darker streaks, the bark still on in places, ragged broken ends, a few stubs of its boughs
    const H = plH(x, z, seed | 0), n = 7, m = 5, dx = p1[0] - p0[0], dz = p1[2] - p0[2], l = Math.hypot(dx, dz) || 1, ca = dx / l, sa = dz / l, px = -sa, pz = ca, bend = (H() - 0.5) * l * 0.05, w = 0.85 + H() * 0.25, siv = [0.27 * w, 0.25 * w, 0.225 * w], lub = [0.19 * w, 0.145 * w, 0.105 * w], gol = H(), R = [], C = [], O = [];
    for (let i = 0; i <= m; i++) { const f = i / m, b = Math.sin(f * Math.PI) * bend, o = [lerp(p0[0], p1[0], f) + px * b, 0, lerp(p0[2], p1[2], f) + pz * b], r = rb * lerp(1.1, 0.62, f) * (0.94 + H() * 0.12); o[1] = Math.max(lerp(p0[1], p1[1], f), pkGround(o[0], o[2]) + r * 0.45); O.push(o);
      const q = [], c = []; for (let k = 0; k < n; k++) { const t = k / n * TAU, e = (i === 0 || i === m) ? (H() - 0.4) * rb * 1.1 * (i ? 1 : -1) : 0, u = Math.sin(t); q.push([o[0] + px * Math.cos(t) * r + ca * e, o[1] + u * r, o[2] + pz * Math.cos(t) * r + sa * e]); const v = H() < gol ? siv : lub, y = (0.62 + 0.38 * (u * 0.5 + 0.5)) * (0.8 + H() * 0.35); c.push([v[0] * y, v[1] * y, v[2] * y]); } R.push(q); C.push(c); }
    for (let i = 0; i < m; i++) { const mid = [(O[i][0] + O[i + 1][0]) / 2, (O[i][1] + O[i + 1][1]) / 2, (O[i][2] + O[i + 1][2]) / 2]; for (let k = 0; k < n; k++) { const j = (k + 1) % n; g.quadO(R[i][k], R[i + 1][k], R[i + 1][j], R[i][j], null, mid, null, [C[i][k], C[i + 1][k], C[i + 1][j], C[i][j]]); } }
    for (const i of [0, m]) { const e = [0.3, 0.235, 0.165]; for (let k = 1; k < n - 1; k++) g.triO(R[i][0], R[i][k], R[i][k + 1], e, O[i ? m - 1 : 1]); }
    for (let q = 2 + Math.floor(H() * 4); q > 0; q--) { const f = 0.2 + H() * 0.7, i = Math.min(m - 1, Math.floor(f * m)), o = [lerp(O[i][0], O[i + 1][0], f * m - i), lerp(O[i][1], O[i + 1][1], f * m - i), lerp(O[i][2], O[i + 1][2], f * m - i)], sd = H() < 0.5 ? -1 : 1, L = 0.25 + H() * 0.8, up = H() * 0.9, rr = rb * 0.2, tp = [o[0] + (px * sd * 0.8 + ca * 0.4) * L, o[1] + rb * 0.5 + up * L, o[2] + (pz * sd * 0.8 + sa * 0.4) * L]; if (plHrib(tp[0], tp[2], 0.6)) continue;
      for (let k = 0; k < 3; k++) { const a = k / 3 * TAU, b = a + TAU / 3; g.triO([o[0] + Math.cos(a) * rr, o[1] + rb * 0.3, o[2] + Math.sin(a) * rr], tp, [o[0] + Math.cos(b) * rr, o[1] + rb * 0.3, o[2] + Math.sin(b) * rr], lub, [o[0], o[1] - 1, o[2]], siv, lub); } }
    for (const f of [0.15, 0.5, 0.85]) plSenca(lerp(p0[0], p1[0], f), lerp(p0[2], p1[2], f), Math.max(0.6, l * 0.2), 40);
  }
  function pkGroundMat(lo) {   // terrain tiles (one material): the grit (map r) times a second, ~58 m copy of it (breaks up the 10 m repeat); on steep faces (attribute 'steep', where the top-down
    // UVs would smear it) the grit projected sideways instead, stretched along the face like the granite's joints; the merged scenery (steep 2) takes the plain mean grey.
    // Relief: the grit's height (map g) against its height a little towards the sun: the stones' sun side lit, their far side dark (strong under the low sun, none in shadow).
    // Glints: bright, near-white ground (snow, ice; the winter's snow too) sparkles where the map's sparse b dots, shifted with the view, face the sun
    const t = pkTex(), m = new THREE.MeshLambertMaterial({ map: t, vertexColors: true }), mean = pkGMean.toFixed(3);
    m.userData.tone = pkGMean;   // (its map holds numbers, not a picture: how much of the vertex colour is left on average, for the earth the wheels carry off, js/render.js mudSteps)
    const lit = PK_LEPO, niz = lit ? PK_NIZ : !!lo, zel = PK_REDKO ? PK_ZEL : 0;   // (Pikes Peak on asphalt only, below; every other road that takes this material keeps its shader and its key, which js/world-realizem3.js looks for)
    m.onBeforeCompile = (sh) => { if (lit) { sh.uniforms.uSk = { value: pkSkalTex() }; sh.uniforms.pkFill = { value: 2.0 }; sh.uniforms.pkRub = { value: pkRubTex() }; sh.uniforms.pkZel = { value: zel }; sh.uniforms.pkKamT = { value: pkBlokTex() }; }
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + (lit ? 'attribute vec2 cover;\nvarying vec2 vCover;\n' : '') + 'attribute float steep;\nvarying float vSteep;\nvarying float vPkY;\nvarying vec3 vPkN;\nvarying vec3 vPkV;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\n' + (lit ? 'vCover = cover; ' : '') + 'vSteep = steep; vPkY = position.y;').replace('#include <defaultnormal_vertex>', '#include <defaultnormal_vertex>\nvPkN = transformedNormal;')
        .replace('#include <project_vertex>', '#include <project_vertex>\nvPkV = -mvPosition.xyz;');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\n' + (lit ? (niz ? '#define PK_NIZKA\n' : '') + 'uniform float pkFill;\nuniform float pkZel;\nuniform sampler2D pkRub;\nuniform sampler2D pkKamT;\nuniform sampler2D uSk;\nvarying vec2 vCover;\n' : '') + 'varying float vSteep;\nvarying float vPkY;\nvarying vec3 vPkN;\nvarying vec3 vPkV;').replace('#include <map_fragment>', [
        'float pkE = 0.0, pkSc = step( 1.5, vSteep ), pkSt = min( vSteep, 1.0 ), pkW = smoothstep( 0.76, 0.9, min( vColor.r, min( vColor.g, vColor.b ) ) * mix( 1.0, ' + mean + ', pkSc ) );   // pkW: snow',
        '#ifdef USE_MAP',
        '  vec4 pkT = texture2D( map, vUv );',
        '  float pkG = pkT.r * mix( 1.0, texture2D( map, vUv * 0.173 + vec2( 0.31, 0.57 ) ).r / ' + mean + ', 0.55 );',
        '  if ( pkSt > 0.01 ) {',
        '    vec3 pkNw = ( vec4( vPkN, 0.0 ) * viewMatrix ).xyz; float pkWx = abs( pkNw.x ) / ( abs( pkNw.x ) + abs( pkNw.z ) + 1e-4 );',
        '    float pkR = mix( texture2D( map, vec2( vUv.x * 0.45, vPkY * 0.16 ) ).r, texture2D( map, vec2( vUv.y * 0.45 + 0.5, vPkY * 0.16 ) ).r, pkWx );',
        '    pkG = mix( pkG, mix( pkR, ' + mean + ', 0.25 ), pkSt );',
        '  }',
        '  diffuseColor.rgb *= mix( mix( pkG, ' + mean + ' * 1.04, ' + (lit ? 'max( pkW * 0.8, 0.88 * smoothstep( 0.5, 0.72, min( vColor.r, min( vColor.g, vColor.b ) ) ) )' : 'pkW * 0.75') + ' ), ' + mean + ', pkSc );',   // (snow: smoother)
        '  #if NUM_DIR_LIGHTS > 0',
        '    vec3 pkL = ( vec4( directionalLights[ 0 ].direction, 0.0 ) * viewMatrix ).xyz; vec2 pkO = vec2( pkL.x, -pkL.z ); float pkOl = length( pkO );',
        '    pkE = ( pkT.g - texture2D( map, vUv + pkO / max( pkOl, 1e-3 ) * 0.008 ).g ) * 1.6 * min( pkOl / max( pkL.y, 0.2 ), 2.5 ) * ( 1.0 - pkSt ) * ( 1.0 - pkSc ) * ( 1.0 - 0.85 * pkW );',
        '  #endif',
        lit ? PKLEZI.replace(/PKMEAN/g, mean) : '',
        '#endif'].join('\n'))
        .replace('reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask();', 'reflectedLight.directDiffuse *= BRDF_Diffuse_Lambert( diffuseColor.rgb ) * getShadowMask() * clamp( 1.0 + pkE, 0.4, 1.7 );' + (!lit ? '' : '\n' + PKNEBO.replace('PKY', 'vPkY') +
          // (demo 24. 12., pkFill, the paved course only) the slopes turned from the low sun took the sky's light alone and came out near black: the light the sunlit ground and
          // the haze throw back onto them, the more the further the face is turned away, in step with the sun's strength (none at night, little in the rain)
          '#if NUM_DIR_LIGHTS > 0\n  { vec3 pkLc = directionalLights[ 0 ].color; float pkK = pkFill * smoothstep( 0.5, -0.05, dot( normalize( vPkN ), directionalLights[ 0 ].direction ) ) * clamp( max( pkLc.r, max( pkLc.g, pkLc.b ) ) - 0.45, 0.0, 1.0 ); reflectedLight.indirectDiffuse *= 1.0 + pkK * vec3( 1.12, 1.0, 0.84 ); }\n#endif'))
        .replace('#include <envmap_fragment>', [
        '#include <envmap_fragment>',
        '#if defined( USE_MAP ) && defined( USE_COLOR ) && NUM_DIR_LIGHTS > 0',
        '  if ( pkW > 0.0 ) {',
        '    vec3 pkV = normalize( vPkV ), pkN = normalize( vPkN ), pkLd = directionalLights[ 0 ].direction, pkH = normalize( pkLd + pkV );',
        '    float pkS = texture2D( map, vUv * 0.61 + pkV.xy * 0.05 ).b;',
        '    outgoingLight += directionalLights[ 0 ].color * ( smoothstep( 0.45, 0.9, pkS ) * 2.6 * smoothstep( 0.3, 0.95, dot( pkN, pkH ) ) * step( 0.0, dot( pkN, pkLd ) ) * pkW * getShadowMask() );',
        '  }',
        '#endif'].join('\n'));
      if (niz) sh.fragmentShader = pkZamenjaj(sh.fragmentShader, lit ? pkNizkaL(mean) : pkNizkaT);
    };
    m.customProgramCacheKey = () => (lit ? 'pkGround21' : 'pkGround2') + (niz ? 'n' : '');
    return m;
  }
  function pkAtlas(cps) {   // text boards (8 rows of 1024 x 128): START, CILJ, CP1-CP4 with altitude, the summit sign, the paddock banner
    if (pkATex && pkAKey === cps.join('|')) return pkATex;
    if (pkATex) pkATex.dispose(); pkAKey = cps.join('|');
    const c = document.createElement('canvas'); c.width = 1024; c.height = 1024; const x = c.getContext('2d');
    const txt = (s, cx, cy, px, col, w) => { x.fillStyle = col; x.font = '900 ' + px + 'px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(s, cx, cy, w || 960); };
    const chq = (x0, y0, w, h, q) => { for (let j = 0; j < h / q; j++) for (let i = 0; i < w / q; i++) { x.fillStyle = (i + j) % 2 ? '#111' : '#f4f4f4'; x.fillRect(x0 + i * q, y0 + j * q, q, q); } };
    x.fillStyle = '#16181c'; x.fillRect(0, 0, 1024, 128); chq(0, 0, 128, 128, 32); chq(896, 0, 128, 128, 32); txt('START', 512, 68, 104, '#fff', 700);
    chq(0, 128, 1024, 128, 32); x.fillStyle = '#fff'; x.fillRect(312, 142, 400, 100); txt('CILJ', 512, 196, 96, '#111', 380);
    cps.forEach((a, k) => { const y = 256 + k * 128; x.fillStyle = '#d8261e'; x.fillRect(0, y, 1024, 128); x.fillStyle = 'rgba(255,255,255,0.9)'; x.fillRect(0, y + 6, 1024, 5); x.fillRect(0, y + 117, 1024, 5);
      x.beginPath(); x.arc(90, y + 50, 30, 0, TAU); x.fill(); x.beginPath(); x.moveTo(64, y + 64); x.lineTo(116, y + 64); x.lineTo(90, y + 112); x.fill(); x.fillStyle = '#d8261e'; x.beginPath(); x.arc(90, y + 50, 12, 0, TAU); x.fill();
      txt('CP' + (k + 1), 300, y + 68, 96, '#fff', 300); txt(a, 700, y + 68, 88, '#fff', 520); });
    x.fillStyle = '#5a3a22'; x.fillRect(0, 768, 1024, 128); x.strokeStyle = '#efe3c8'; x.lineWidth = 8; x.strokeRect(8, 776, 1008, 112);
    txt('PIKES PEAK SUMMIT', 512, 812, 70, '#fff6e2', 940); txt('14,115 FT  ·  4301 m', 512, 864, 50, '#fff6e2', 900);
    x.fillStyle = '#1d4f9a'; x.fillRect(0, 896, 1024, 128); txt('VZPON NA PIKES PEAK', 512, 964, 84, '#fff', 960);
    const t = new THREE.CanvasTexture(c); t.anisotropy = 4; return (pkATex = t);
  }
  /* ---- leaves (Pikes Peak, both roads): a small atlas drawn here (grey: the colour comes from the vertices) and cards cut out of it - spruce boughs, a whole conifer, pine
     tufts, aspen leaves, shrub, grass, a cushion of herbs, bare twigs. PL: the chunks of the build under way (a: casts shadows, b: far from the road, none), else null ---- */
  let PL = null, plTx = null, plDx = null;
  function plTex() {
    if (plTx) return plTx;
    const S = 256, W = S * 4, HH = S * 2, L = new Float32Array(W * HH).fill(0.6), A = new Float32Array(W * HH), H = rng(77031);
    let X0 = 0, Y0 = 0;
    const ln = (x0, y0, x1, y1, w0, w1, s0, s1) => {   // a tapering stroke in the cell's own 0..1 (y up), widths in pixels
      x0 *= S; y0 *= S; x1 *= S; y1 *= S; const dx = x1 - x0, dy = y1 - y0, q = dx * dx + dy * dy || 1, m = Math.max(w0, w1) + 1;
      const a = Math.max(2, Math.floor(Math.min(x0, x1) - m)), b = Math.min(S - 3, Math.ceil(Math.max(x0, x1) + m)), c = Math.max(0, Math.floor(Math.min(y0, y1) - m)), d = Math.min(S - 3, Math.ceil(Math.max(y0, y1) + m));
      for (let j = c; j <= d; j++) for (let i = a; i <= b; i++) {
        const t = clamp(((i - x0) * dx + (j - y0) * dy) / q, 0, 1), k = clamp(w0 + (w1 - w0) * t - Math.hypot(i - x0 - dx * t, j - y0 - dy * t) + 0.5, 0, 1); if (k <= 0) continue;
        const o = (Y0 + j) * W + X0 + i, s = s0 + (s1 - s0) * t; L[o] += (s - L[o]) * k; if (k > A[o]) A[o] = k;
      }
    };
    const cell = (i, fn) => { X0 = (i % 4) * S; Y0 = (i >> 2) * S; fn(); };
    const twig = (x, y, a, len, s, nl, st) => {   // a needled twig from (x, y) in direction a
      const ca = Math.cos(a), sa = Math.sin(a), n = Math.max(3, Math.round(len * S / st));
      ln(x, y, x + ca * len, y + sa * len, 1.6, 0.8, s * 0.55, s * 0.7);
      for (let k = 0; k <= n; k++) { const t = k / n, px = x + ca * len * t, py = y + sa * len * t; for (const e of [-1, 1]) { const b = a + e * (0.62 + H() * 0.35), l = nl * (1 - t * 0.45) * (0.75 + H() * 0.5), v = s * (0.72 + 0.32 * t + H() * 0.2); ln(px, py, px + Math.cos(b) * l, py + Math.sin(b) * l, 1.3, 0.7, v * 0.8, v); } }
    };
    cell(0, () => { for (let k = 0; k < 4242; k++) H(); const G = rng(77900);   // a spruce bough from above, its stem along v (P18: nine side twigs a side, each set with short brushes of needles over their own shade; the 35 long smooth twigs melted into one big leaf)
      const br = (x, y, a, l, w, s) => { const ca = Math.cos(a), sa = Math.sin(a), n = Math.max(4, Math.round(l * S / 2.4)); for (let k = 0; k <= n; k++) { const t = k / n, X = x + ca * l * t, Y = y + sa * l * t, q = w * (1 - 0.45 * t) * (0.75 + G() * 0.5); for (const e of [-1, 1]) { const b = a + e * (0.7 + G() * 0.4); ln(X, Y, X + Math.cos(b) * q, Y + Math.sin(b) * q, 0.8, 0.45, s * (0.6 + 0.25 * t), s * (0.86 + 0.34 * t)); } } };
      const tw = []; for (let k = 0; k < 9; k++) for (const e of [-1, 1]) { const t = 0.02 + (k + (e > 0 ? 0.5 : 0) + (G() - 0.5) * 0.3) / 9.6 * 0.86, a = Math.PI / 2 - e * (1.02 - t * 0.42 + (G() - 0.5) * 0.16), l = 0.53 * Math.min(1, 0.5 + t * 2.2) * Math.pow(1 - t, 0.84) * (0.78 + G() * 0.3) + 0.03; tw.push([0.5, t, a, l, 0.78 + G() * 0.34, e]); } tw.push([0.5, 0.05, Math.PI / 2, 0.93, 1, 1]);
      for (const [x, y, a, l, s] of tw) ln(x, y, x + Math.cos(a) * l * 0.93, y + Math.sin(a) * l * 0.93, 6.5, 2.2, 0.36 * s, 0.5 * s);
      for (const [x, y, a, l, s, e] of tw) { const ca = Math.cos(a), sa = Math.sin(a), m = Math.max(3, Math.round(l / 0.036)); for (let k = m - 1; k >= 0; k--) { const t = (k + 0.5 + (G() - 0.5) * 0.5) / m, f = k & 1 ? 1 : -1; br(x + ca * l * t, y + sa * l * t, a + f * (0.72 + G() * 0.2), (0.085 - 0.03 * t) * (0.75 + G() * 0.5), 0.021, s * (0.62 + 0.3 * t + G() * 0.3)); } br(x + ca * l * 0.72, y + sa * l * 0.72, a, l * 0.28, 0.021, s * 1.12); }
    });
    cell(1, () => {   // a whole conifer from the side
      ln(0.5, 0, 0.5, 0.96, 4, 0.8, 0.34, 0.5);
      for (let r = 0; r < 30; r++) { const f = r / 30, y = 0.05 + 0.91 * f, l0 = 0.47 * Math.pow(1 - f, 0.82) + 0.014, m = 15 - Math.round(f * 7), az = []; for (let k = 0; k < m; k++) az.push(H() * TAU); az.sort((a, b) => Math.sin(a) - Math.sin(b));
        for (const a of az) { const l = l0 * (0.72 + H() * 0.38), dx = Math.cos(a) * l, fr = Math.sin(a), dy = -l * (0.2 + 0.2 * H()) - Math.max(0, fr) * l * 0.18, s = 0.5 + 0.24 * (fr + 1) / 2 + H() * 0.2, n = Math.max(3, Math.round(Math.hypot(dx, dy) * S / 4.5));
          for (let k = 0; k <= n; k++) { const t = k / n, px = 0.5 + dx * t, py = y + dy * t * t + 0.012 * Math.sin(t * 3), w = s * (0.55 + 0.6 * t); for (let q = 0; q < 2; q++) { const b = -Math.PI / 2 + (dx > 0 ? 0.5 : -0.5) * t + (H() - 0.5) * 1.5, nl = 0.02 + 0.014 * H(); ln(px, py, px + Math.cos(b) * nl, py + Math.sin(b) * nl, 1.5, 0.8, w * 1.1, w * 0.78); } } } }
      twig(0.5, 0.9, Math.PI / 2, 0.08, 0.95, 0.018, 3);
    });
    const tuft = (cx, cy, r, s, n) => { for (let k = 0; k < n; k++) { const a = H() * TAU, l = r * (0.6 + H() * 0.45), v = s * (0.72 + 0.2 * Math.sin(a) + H() * 0.2); ln(cx, cy, cx + Math.cos(a) * l, cy + Math.sin(a) * l * 0.92, 1.5, 0.7, v * 0.62, v); } };
    cell(2, () => { for (let k = 0; k < 9; k++) { const a = k / 9 * TAU; ln(0.5, 0.45, 0.5 + Math.cos(a) * 0.3, 0.45 + Math.sin(a) * 0.3, 2.2, 1, 0.4, 0.45); }   // pine: a cluster of needle stars
      for (let k = 0; k < 34; k++) { const r = 0.37 * Math.sqrt((34 - k) / 34), a = k * 2.39996; tuft(0.5 + Math.cos(a) * r, 0.49 + Math.sin(a) * r, 0.105, 0.62 + 0.3 * k / 34 + Math.sin(a) * r * 0.4, 30); } });
    const leaf = (x, y, r, s, J = H) => { const a = J() * TAU, e = 0.25 + J() * 0.5; ln(x - Math.cos(a) * r * e, y - Math.sin(a) * r * e, x + Math.cos(a) * r * e, y + Math.sin(a) * r * e, r * S * 0.75, r * S * 0.55, s, s * 1.08); };
    cell(3, () => { for (let k = 0; k < 2542; k++) H(); const G = rng(77903), cl = [];   // aspen (P18, 3. krog: 34 small clusters of round leaves, each with its own light, over a dark backing; the five-lobed outline read as one big maple leaf)
      for (let k = 0; k < 11; k++) { const a = G() * TAU, r = 0.3 + G() * 0.13; ln(0.5, 0.42, 0.5 + Math.cos(a) * r, 0.5 + Math.sin(a) * r, 1.8, 0.8, 0.42, 0.55); }
      for (let k = 0; k < 260; k++) { const a = G() * TAU, r = 0.33 * Math.sqrt(G()); leaf(0.5 + Math.cos(a) * r, 0.5 + Math.sin(a) * r, 0.013 + G() * 0.006, 0.4 + G() * 0.14, G); }
      for (let k = 0; k < 34; k++) { const a = k * 2.39996 + G() * 0.8, r = 0.4 * Math.sqrt((k + 0.5) / 34) * (0.9 + G() * 0.2); cl.push([0.5 + Math.cos(a) * r, 0.5 + Math.sin(a) * r, 0.045 + G() * 0.03, 0.55 + G() * 0.5]); }
      cl.sort((p, q) => q[1] - p[1]);
      for (const [x, y, q, t] of cl) { const n = 14 + Math.floor(G() * 7); for (let k = 0; k < n; k++) { const a = G() * TAU, r = q * Math.sqrt(G()); leaf(x + Math.cos(a) * r, y + Math.sin(a) * r, 0.012 + G() * 0.006, t * (0.8 + 0.2 * k / n + G() * 0.25) + 0.12 * (y - 0.4), G); } } });
    // P18: cells 4 and 5, a shrub and a clump of bunchgrass, each drawn twice in its cell: the lower half from the side (it stands on the cell's edge), the upper half from above. Closed in the middle and ragged only along
    // the rim: at 20 to 30 pixels on the screen, leaves and blades drawn apart join into one big lobed leaf
    cell(4, () => { for (let k = 0; k < 3798; k++) H(); const G = rng(77904), gr = (x, y, rx, ry, s, m, up) => { const f = G() * TAU, n = 3 + Math.floor(G() * 3); for (let k = 0; k < m; k++) { const a = up ? G() * Math.PI : G() * TAU, q = Math.sqrt(G()) * (0.9 + 0.12 * Math.sin(a * n + f) + G() * 0.16), dx = Math.cos(a) * rx * q, dy = Math.sin(a) * ry * q; leaf(x + dx, Math.max(0.012, y + dy), 0.009 + G() * 0.008, s * (0.6 + 0.2 * k / m + 0.24 * dy / ry + G() * 0.28), G); } };
      for (let k = 0; k < 18; k++) { const x = 0.5 + (G() - 0.5) * 0.5, a = 0.5 + G() * 2.1, l = 0.1 + G() * 0.16; ln(x, 0, x + Math.cos(a) * l, Math.sin(a) * l, 1.8, 0.8, 0.3, 0.5); }
      gr(0.5, 0.01, 0.38, 0.38, 0.62, 900, 1); const sp = []; for (let k = 0; k < 24; k++) { const a = G() * Math.PI, q = Math.sqrt(G()); sp.push([0.5 + Math.cos(a) * q * 0.37, Math.sin(a) * q * 0.37, 0.055 + G() * 0.04, 0.62 + G() * 0.44]); }   // (a closed dome, over it 24 sprays, each with its own light and shade: that still shows at 30 pixels)
      sp.sort((a, b) => b[1] - a[1]); for (const [x, y, r, s] of sp) gr(x, y, r, r * 0.85, s, 100, 0);
      gr(0.5, 0.765, 0.37, 0.17, 0.46, 1000, 0); for (const [x, y, r, s] of [[0.37, 0.915, 0.065, 0.8], [0.52, 0.92, 0.07, 0.98], [0.66, 0.9, 0.065, 0.74], [0.24, 0.85, 0.08, 0.96], [0.79, 0.835, 0.075, 0.92], [0.45, 0.835, 0.085, 0.7], [0.61, 0.82, 0.08, 1.02], [0.14, 0.765, 0.06, 0.74], [0.33, 0.77, 0.085, 1.04], [0.87, 0.745, 0.06, 0.78], [0.73, 0.745, 0.085, 0.72], [0.5, 0.735, 0.085, 0.92], [0.22, 0.69, 0.075, 0.82], [0.62, 0.665, 0.08, 0.98], [0.37, 0.655, 0.08, 0.68], [0.78, 0.66, 0.065, 0.9], [0.5, 0.61, 0.065, 0.8]]) gr(x, y, r, r * 0.84, s, 150, 0); });   // (the patch from above: seventeen clumps over a dark ground, the near ones over the far ones)
    cell(5, () => { for (let k = 0; k < 248; k++) H(); const G = rng(77905), bl = (x, y, a, l, s, w, d = 0.5) => { const b = a + (G() - 0.5) * 0.7, mx = x + Math.cos(a) * l * 0.6, my = y + Math.sin(a) * l * 0.6; ln(x, y, mx, my, w, w * 0.9, s * d, s * 0.8); ln(mx, my, mx + Math.cos(b) * l * 0.4, my + Math.sin(b) * l * 0.4, w * 0.9, 0.3, s * 0.8, s * 1.08); };
      // (P18: a card is a good metre and a half wide and along the road at most 0.4 m high, so it shows a few bunches with the ground between them, painted three times as tall as they are wide: one even dome of thin blades, drawn that low, read as a stone)
      for (const [x, h, r, s, n] of [[0.17, 0.25, 0.085, 0.88, 8], [0.56, 0.36, 0.13, 0.9, 12], [0.35, 0.48, 0.16, 1, 16], [0.84, 0.3, 0.1, 0.95, 10]]) {
        for (let k = 0; k < 90; k++) { const t = (G() + G() + G()) / 1.5 - 1, l = h * 0.62 * (1 - 0.35 * t * t) * (0.55 + G() * 0.45); bl(x + t * r * 0.3, 0, Math.atan2(h, t * r * 1.05), l, s * (0.6 + 0.2 * k / 90) * (0.75 + G() * 0.5), 1.5, 0.6); }
        for (let k = 0; k < n; k++) { const t = (k + 0.5 + (G() - 0.5) * 0.6) / n * 2 - 1, l = h * (1 - 0.34 * t * t) * (0.7 + G() * 0.32); bl(x + t * r * 0.25, 0.004, Math.atan2(h, t * r * 1.15), l, s * (k & 1 ? 0.7 + G() * 0.16 : 0.96 + G() * 0.2), 1.9, 0.5); } }
      for (const [x, y, g, s] of [[0.27, 0.74, 0.17, 0.8], [0.73, 0.73, 0.18, 0.88], [0.5, 0.83, 0.15, 0.94], [0.5, 0.69, 0.16, 0.82], [0.41, 0.77, 0.14, 1], [0.62, 0.79, 0.13, 0.98]]) { for (let k = 0; k < 60; k++) { const b = G() * TAU, l = g * (0.35 + G() * 0.3); bl(x, y, b, l * (1 - 0.2 * Math.abs(Math.sin(b))), s * (0.68 + G() * 0.3), 1.6, 0.7); } for (let k = 0; k < 19; k++) { const b = (k + G() * 0.7) / 19 * TAU, l = g * (0.68 + G() * 0.4); bl(x + Math.cos(b) * 0.012, y + Math.sin(b) * 0.012, b, l * (1 - 0.2 * Math.abs(Math.sin(b))), s * (k & 1 ? 0.7 : 1) * (0.86 + G() * 0.2), 1.9, 0.45); } } });
    cell(6, () => { for (let k = 0; k < 3120; k++) H(); const G = rng(77906), lb = [];   // a low mat from above (P18: nine cushions of tiny leaves, each its own size and shade, bare gaps between them; the 520 big leaves in a six-lobed ring read as one clover)
      for (let k = 0; k < 24; k++) { const a = G() * TAU, r = 0.36 * Math.sqrt(G()), x = Math.cos(a) * r, y = Math.sin(a) * r; lb.push([0.5 + x + y * 0.25, 0.5 + y * 0.8, 0.03 + G() * G() * 0.06, 0.55 + G() * 0.45]); }
      for (let k = 0; k < 1800; k++) { const q = lb[Math.floor(G() * 24)], a = G() * TAU, r = q[2] * Math.sqrt(G()) * (0.85 + 0.35 * G()); leaf(q[0] + Math.cos(a) * r, q[1] + Math.sin(a) * r, 0.006 + G() * 0.006, q[3] * (0.78 + 0.25 * (1 - r / q[2]) + G() * 0.3), G); } });
    cell(7, () => { const G = rng(77912);   // a piece of a limber pine (P18, 4. krog): upswept limbs feathered with needles on three leaders of different height, sky between their ends; the round stars of cell 2 made balls on sticks of these low, broad trees (the bare twigs that stood here were drawn by nobody)
      const limb = (x, y, a, l, s, w) => { const n = Math.max(4, Math.round(l * 44)), d = l / n; let X = x, Y = y, A = a; for (let i = 0; i < n; i++) { const t = i / n, x1 = X + Math.cos(A) * d, y1 = Y + Math.sin(A) * d; ln(X, Y, x1, y1, 1.8 - t, 1.7 - t, 0.3, 0.3);
          if (t > 0.12) for (let j = 0; j < 7; j++) { const e = A + (j - 3) * 0.36 + (G() - 0.5) * 0.5, u = Math.sin(e), L = w * (0.7 + G() * 0.6) * (1 - 0.45 * Math.abs(t - 0.5)), f = s * (0.74 + 0.2 * u + G() * 0.24); ln(X, Y, clamp(X + Math.cos(e) * L, 0.012, 0.985), clamp(Y + u * L, 0.004, 0.982), 1.7, 0.8, f * 0.62, f); }
          X = x1; Y = y1; A += (Math.PI / 2 - A) * 0.09; } };
      const ld = [[0.5, 0, 0.45, 0.66, 0.3], [0.5, 0.2, 0.25, 0.6, 0.2], [0.49, 0.24, 0.71, 0.8, 0.22]], Q = [];
      for (const [x0, y0, x1, y1, R] of ld) { const N = Math.round((y1 - y0) / 0.055); for (let i = 0; i <= N; i++) { const t = i / N, c = i & 1 ? 1 : -1; for (let q = 0; q < 2; q++) Q.push([lerp(x0, x1, t) + (G() - 0.5) * 0.02, lerp(y0, y1, t), Math.PI / 2 + (q ? -c : c) * lerp(1.45, 0.35, t * t) + (G() - 0.5) * 0.3, R * (1 - 0.5 * t) * (q ? 0.62 : 1) * (0.78 + G() * 0.5), q ? 0.52 + G() * 0.12 : 0.66 + 0.24 * t + G() * 0.14]); } }
      for (const [x0, y0, x1, y1] of ld) ln(x0, y0, x1, y1, 3.2, 1.4, 0.26, 0.34);
      Q.sort((p, q) => p[4] - q[4]); for (const [x, y, a, l, s] of Q) limb(x, y, a, l, s, 0.042); });
    // the mip levels: averaged, each cell keeping the share of pixels past the cut (else the crowns thin out with distance); the colour goes on under the clear pixels
    const mips = []; let w = W, h = HH, l = L, a = A; const cov = new Array(8).fill(0);
    for (let lv = 0; ; lv++) {
      const cs = w / 4, mul = new Array(8).fill(1);
      if (cs >= 4) for (let c = 0; c < 8; c++) { const x0 = (c % 4) * cs, y0 = (c >> 2) * cs, sh = (k) => { let n = 0; for (let j = 0; j < cs; j++) for (let i = 0; i < cs; i++) if (a[(y0 + j) * w + x0 + i] * k >= 0.45) n++; return n / (cs * cs); };
        if (!lv) cov[c] = sh(1); else { let lo = 0.6, hi = 4; for (let q = 0; q < 7; q++) { const m = (lo + hi) / 2; if (sh(m) < cov[c]) lo = m; else hi = m; } mul[c] = hi; } } else mul.fill(1.6);
      const d = new Uint8Array(w * h * 4);
      for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const o = j * w + i, v = clamp(l[o] * 255, 0, 255), c = Math.min(7, Math.floor(i / Math.max(cs, 1)) + 4 * Math.min(1, Math.floor(j / Math.max(cs, 1)))); d[o * 4] = d[o * 4 + 1] = d[o * 4 + 2] = v; d[o * 4 + 3] = clamp(a[o] * mul[c] * 255, 0, 255); }
      mips.push({ data: d, width: w, height: h }); if (w === 1 && h === 1) break;
      const W2 = Math.max(1, w >> 1), H2 = Math.max(1, h >> 1), l2 = new Float32Array(W2 * H2), a2 = new Float32Array(W2 * H2), sx = w > 1 ? 1 : 0, sy = h > 1 ? 1 : 0;
      for (let j = 0; j < H2; j++) for (let i = 0; i < W2; i++) { let A4 = 0, B = 0, C = 0; for (const [p, q] of [[0, 0], [sx, 0], [0, sy], [sx, sy]]) { const o = (j * (1 + sy) + q) * w + i * (1 + sx) + p; A4 += a[o]; B += l[o] * (a[o] + 0.004); C += a[o] + 0.004; } a2[j * W2 + i] = A4 / 4; l2[j * W2 + i] = B / C; }
      l = l2; a = a2; w = W2; h = H2;
    }
    const t = new THREE.DataTexture(mips[0].data, W, HH, THREE.RGBAFormat); t.mipmaps = mips; t.generateMipmaps = false; t.minFilter = pkFilt(); t.magFilter = THREE.LinearFilter; t.anisotropy = PK_NIZ ? 1 : 4; t.needsUpdate = true;
    return (plTx = t);
  }
  function plSTex() {   // (NIZKA) the same leaves for their shadows: from the half-size picture down, one read of it instead of eight (the shadow map's own pixels are coarser than that)
    if (plDx) return plDx;
    const M = plTex().mipmaps.slice(1), t = new THREE.DataTexture(M[0].data, M[0].width, M[0].height, THREE.RGBAFormat); t.mipmaps = M; t.generateMipmaps = false; t.minFilter = THREE.NearestMipmapNearestFilter; t.magFilter = THREE.NearestFilter; t.needsUpdate = true;
    return (plDx = t);
  }
  function plMat() {   // leaves let light through: the side away from the sun is only a little darker
    const m = new THREE.MeshLambertMaterial({ vertexColors: true, map: plTex(), alphaTest: 0.45, side: THREE.DoubleSide }), niz = PK_NIZ, red = PK_REDKO;
    m.onBeforeCompile = (s) => { s.fragmentShader = s.fragmentShader.replace('( gl_FrontFacing ) ? vLightFront : vLightBack', 'mix( vLightFront, vLightBack, 0.22 )').replace('( gl_FrontFacing ) ? vIndirectFront : vIndirectBack', 'mix( vIndirectFront, vIndirectBack, 0.3 )'); if (niz) s.fragmentShader = pkZamenjaj(s.fragmentShader, [PK_SENCA]);
      // P18: the greens muted towards their own brightness, by the atlas cell (the satellite's tree class along this road is 75/73/62, a grey olive; the crowns were 0.59 : 1 : 0.73). Here and not in the vertex colours: tools/pikes-hribi.mjs tells leaves and grass from things by those. Old snow stays white
      s.vertexShader = s.vertexShader.replace('#include <color_vertex>', `#include <color_vertex>
        { float pkC = floor( uv.x * 4.0 ) + 4.0 * floor( uv.y * 2.0 );
          ${red ? 'if ( pkC > 3.5 && pkC < 4.5 && position.y > 236.0 ) vUv = vec2( uv.x + 0.5, 0.503 + 0.492 * ( uv.y - ( uv.y < 0.75 ? 0.503 : 0.756 ) ) / 0.239 );' : ''}   // (P18, 3. krog: the willows above the trees are low mats of small leaves, the picture of cell 6: the shrub of cell 4 lying there read as a lobed leaf)
          float pkH = ${red ? 'smoothstep( 170.0, 250.0, position.y )' : '0.0'};
          vec4 pkU = pkC < 1.5 ? vec4( ${red ? '0.97, 1.04, 0.76, 0.66' : '0.94, 1.04, 0.84, 0.6'} ) : pkC < 2.5 ? vec4( ${red ? '1.0, 1.04, 0.8, 0.65' : '0.97, 1.03, 0.9, 0.0'} ) : pkC < 3.5 ? vec4( 0.0 ) : pkC < 4.5 ? ${red ? 'vec4( mix( vec3( 0.82, 1.13, 0.64 ), vec3( 0.88, 1.1, 0.68 ), pkH ), mix( 0.7, 0.85, pkH ) )' : 'vec4( mix( vec3( 0.98, 1.03, 0.82 ), vec3( 1.01, 1.01, 0.8 ), pkH ), mix( 0.4, 0.82, pkH ) )'} : pkC < 5.5 ? ${red ? 'mix( vec4( 0.84, 1.12, 0.62, 0.9 ), vec4( 0.95, 1.07, 0.64, 0.9 ), smoothstep( 150.0, 260.0, position.y ) )' : 'mix( vec4( 1.0, 1.035, 0.77, 0.75 ), vec4( 1.07, 1.005, 0.74, 0.85 ), smoothstep( 150.0, 240.0, position.y ) )'} : pkC < 6.5 ? ${red ? 'vec4( 0.88, 1.1, 0.62, 0.8 )' : 'vec4( 1.03, 1.0, 0.8, 0.6 )'} : vec4( ${red ? '1.0, 1.04, 0.8, 0.65' : '0.0'} );
          vColor = mix( vColor, dot( vColor, vec3( 0.3, 0.59, 0.11 ) ) * pkU.rgb, pkU.a * ( 1.0 - smoothstep( 0.45, 0.7, min( vColor.r, min( vColor.g, vColor.b ) ) ) ) );
          // above the trees the tufts, mats and willows are pale and dry, about as light as the gravel they stand in (plSlama keeps their vertex colours dark, for the same tool)
          if ( pkC > 3.5 && pkC < 6.5 ) vColor *= 1.0 + ( pkC < 4.5 ? 0.3 * pkH : pkC < 5.5 ? 0.62 + 0.28 * pkH : 0.12 * pkH ) * ( 1.0 - smoothstep( 0.35, 0.9, dot( vColor, vec3( 0.3, 0.59, 0.11 ) ) ) ); }`);
      // (P18, 4. krog) the sky's light goes on from needle to needle inside a crown: conifers in the shade are a deep green, not black
      if (red) s.vertexShader = s.vertexShader.replace('#include <lights_lambert_vertex>', `#include <lights_lambert_vertex>
        { float pkC = floor( uv.x * 4.0 ) + 4.0 * floor( uv.y * 2.0 ), pkN = 0.0;
        #if NUM_DIR_LIGHTS > 0
          pkN = smoothstep( 0.5, 1.6, directionalLights[ 0 ].color.r );
        #endif
          if ( pkC < 2.5 || pkC > 6.5 ) { vec3 pkV = ( 1.06 + ( pkC < 1.5 ? 0.24 : 0.28 ) * pkN ) * vec3( 1.02, 1.04, 0.86 ); vIndirectFront *= pkV; vIndirectBack *= pkV; } }`); };
    m.customProgramCacheKey = () => (red ? 'pkListje10' : 'pkListje4') + (niz ? 'n' : ''); return m;
  }
  // the bank a car drives up (Track.hill): nothing new stands in it higher than 0.42 m (tools/pikes-hribi.mjs ends the soft limit 0.55 m short of whatever does)
  const plNizje = (h) => 0.22 + 0.2 * (1 - Math.exp((0.22 - h) / 0.2));
  const plVisina = (T, hp) => { if (PL.hv) return PL.hv; const N = T.N, HL = T.hill, cell = 12, map = new Map(), key = (x, z) => Math.floor(x / cell) * 100003 + Math.floor(z / cell), Z = [new Float32Array(N), new Float32Array(N)];
    for (const si of [0, 1]) { const sd = si ? 1 : -1, bar = si ? T.br : T.bl; for (let i = 0; i < N; i++) { let l = 0; for (let k = Math.max(0, i - 2); k <= Math.min(N - 1, i + 2); k++) if (HL.on[si][k]) l = Math.max(l, HL.lim[si][k]);
      if (!l) continue; Z[si][i] = l + 0.535; const o = sd * (bar[i] + 3), k = key(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o); if (!map.has(k)) map.set(k, []); map.get(k).push([i, si]); } }
    return PL.hv = (x, y, z, do_) => { let b = null, bd = 1.3; const cx = Math.floor(x / cell), cz = Math.floor(z / cell);   // (above the ground there; -1 off the bank)
      for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) for (const q of map.get((cx + a) * 100003 + cz + c) || []) { const [i, si] = q, dx = x - T.px[i], dz = z - T.pz[i], t = Math.abs(dx * T.tx[i] + dz * T.tz[i]); if (t >= bd) continue;
        const u = (dx * T.nx[i] + dz * T.nz[i]) * (si ? 1 : -1) - (si ? T.br : T.bl)[i]; if (u > 0 && u < (do_ || Z[si][i])) { bd = t; b = [i, si, u]; } }
      if (!b) return -1; const [i, si, u] = b; return y - T.hy[i] - hp.g(i, si ? 1 : -1, (si ? T.br : T.bl)[i] + u); }; };
  function plNizko(T, hp) {
    if (!T.hill || !hp) return; const visina = plVisina(T, hp), nizje = plNizje;
    for (const [b, v0] of PL.rob || []) for (let v = v0 + 1; v < v0 + 54 && v < b.P.length; v += 3) { const h = visina(b.P[v - 1], b.P[v], b.P[v + 1], 6.6); if (h > 0.22) b.P[v] += nizje(h) - h; }   // (the roadside's tufts, three cards each: low all along the bank, so that they do not end the limit)
    for (const g of PL.r.map.values()) for (let v = 1; v < g.P.length; v += 3) { const h = visina(g.P[v - 1], g.P[v], g.P[v + 1]); if (h > 0.22 && h < 2.7) g.P[v] += nizje(h) - h; }
    for (const ch of [PL.a, PL.b]) for (const g of ch.map.values()) { const P = g.P, C = g.C, n = P.length / 3; let w = 0;   // (six vertices a card; green leaves may stay, as the tool has it)
      for (let v = 0; v < n; v += 6) { let hit = false, mx = 0; const hh = [];
        for (let k = v; k < v + 6; k++) { const h = visina(P[k * 3], P[k * 3 + 1], P[k * 3 + 2]), r = C[k * 3], q = C[k * 3 + 1], b = C[k * 3 + 2]; hh.push(h); mx = Math.max(mx, h); if (h > 0.42 && h < 2.7 && !(q > r * 1.06 && q > b * 1.01 || h < 1.38 && q > b * 2.02 && r < q * 1.59)) hit = true; }
        if (hit && mx > 1.3) continue;
        for (let k = 0; k < 6; k++) { if (hit && hh[k] > 0.22) P[(v + k) * 3 + 1] += nizje(hh[k]) - hh[k]; }
        if (w !== v) { for (let k = 0; k < 18; k++) { P[w * 3 + k] = P[v * 3 + k]; g.N[w * 3 + k] = g.N[v * 3 + k]; C[w * 3 + k] = C[v * 3 + k]; } for (let k = 0; k < 12; k++) g.U[w * 2 + k] = g.U[v * 2 + k]; } w += 6; }
      P.length = g.N.length = C.length = w * 3; g.U.length = w * 2; }
  }
  let plT = null;
  function plHrib(x, z, m) {   // is (x, z) on a bank a car can drive up (T.hill), or less than m beyond its end?
    const H = plT && plT.hill, q = H && pkNear(x, z), i = q ? q.i : -1; if (i < 0) return false; const si = q.lat > 0 ? 1 : 0, dd = q.dd;
    for (let k = Math.max(0, i - 3); k <= Math.min(plT.N - 1, i + 3); k++) if (H.on[si][k] && dd < H.lim[si][k] + m) return true; return false;
  }
  function plSpusti(L) {   // the scattered rocks and crags (sp) go down into the bank until their lower edge lies on it all round, and the stones stacked on them go down with them; a rock that ends a car's way up a bank (T.hill: tools/pikes-hribi.mjs measured the limit on it) stays where it is
    const rob = (a, m) => plHrib(a.cx, a.cz, 5) && a.V.some((v) => { const q = v[1] - pkGround(v[0], v[2]); return (q > 0.4 && q < 2.7 || q - m > 0.3 && q - m < 2.8) && plHrib(v[0], v[2], 2); });
    L.forEach((a, k) => { a.d = 0; const h = a.y1 - a.y0; for (let i = 0; i < k; i++) { const b = L[i]; if (b.sp === a.sp && Math.hypot(b.cx - a.cx, b.cz - a.cz) < b.r * 0.5 && a.y0 > b.y0 + (b.y1 - b.y0) * 0.5 && a.y0 < b.y1 + 0.5) a.na = b.na || b; }
      if (!a.sp) return; if (a.na) { if (a.na.d && rob(a, a.na.d)) a.na.rob = 1; return; } let m = 0; for (const v of a.V) if (v[1] < a.y0 + h * 0.35) m = Math.max(m, v[1] - pkGround(v[0], v[2])); if (m < 0.2) return; a.d = m + 0.08; if (rob(a, a.d)) a.rob = 1; });
    const h15 = (a) => { const e = 0.25 * (a.y1 - a.y0), d = a.na.rob ? 0 : a.na.d; return rob(a, d + e) ? 0 : e; };   // (a stacked stone settles a little into the one it lies on)
    for (const a of L) { if (a.rob) a.d = 0; else if (a.na) a.d = (a.na.rob ? 0 : a.na.d) + h15(a);
      if (a.d) { for (let i = a.i0 + 1; i < a.i1; i += 3) a.g.P[i] -= a.d; a.V = a.V.map((v) => [v[0], v[1] - a.d, v[2]]); a.y0 -= a.d; a.y1 -= a.d; } }
    for (const a of L) { let ox = 0, oz = 0; if (a.d && !a.na) { const q = a.r, gx = (pkGround(a.cx + q, a.cz) - pkGround(a.cx - q, a.cz)) / 2 / q, gz = (pkGround(a.cx, a.cz + q) - pkGround(a.cx, a.cz - q)) / 2 / q, f = Math.max(0, pkGround(a.cx, a.cz) - (a.y0 + a.y1) / 2) / (1 + gx * gx + gz * gz); ox = -gx * f; oz = -gz * f; }   // (a sunk rock comes out of the bank lower down than its middle: its soft shadow goes there)
      plSenca(a.cx + ox, a.cz + oz, a.sen, 0, a.d > 0 && !a.na && a.dd < 30); }
  }
  function plPodnozja() {   // a footing under each rock whose lower edge still stands clear of the ground below it: the snow or grit banked up against it, from inside its lower outline down to the ground (in the rocks' own chunks; nothing of the rock itself moves)
    const L = PL.pod || []; PL.pod = null; plSpusti(L);
    for (const a of L) {
      if (a.na || L.some((b) => b !== a && b.y0 < a.y0 - 0.25 && b.y1 > a.y0 - 0.3 && Math.hypot(b.cx - a.cx, b.cz - a.cz) < b.r * 0.8)) continue;   // (it lies on another rock)
      const n = a.rob ? 18 : a.dd < 20 && a.r > 0.9 ? 11 : 8, H = plH(a.cx, a.cz, 7717), h = a.y1 - a.y0, O = []; let mx = 0;
      for (let k = 0; k < n; k++) { const t = k / n * TAU, ca = Math.cos(t), sa = Math.sin(t); let m = -1e9, p = null; for (const v of a.V) if (v[1] < a.y0 + h * 0.45) { const q = (v[0] - a.cx) * ca + (v[2] - a.cz) * sa; if (q > m + 0.02 || q > m - 0.02 && v[1] < p[1]) { m = q; p = v; } }
        if (!p) { O.length = 0; break; } const u = [lerp(a.cx, p[0], 0.93), p[1] + h * 0.04, lerp(a.cz, p[2], 0.93)], gap = p[1] - pkGround(p[0], p[2]); if (plHrib(u[0], u[2], 1.2)) { const y = pkGround(u[0], u[2]) + 0.4; if (u[1] - y > 0.6) { u[0] = p[0]; u[1] = p[1]; u[2] = p[2]; } else u[1] = Math.min(u[1], y); } mx = Math.max(mx, gap); O.push([u, ca, sa, gap, H(), H()]); }
      if (mx < 0.25 || !O.length) continue;
      const R3 = O.map(([u, ca, sa, gap, h1, h2]) => { let d = a.rob ? clamp(mx * 0.12, 0.15, 0.4) : clamp(gap * 0.6, 0.15, 1.7) * (0.75 + 0.5 * h1); if (plDd(u[0] + ca * d, u[2] + sa * d) < 0.9) d = 0.1;
        const at = (f, y) => { const x = u[0] + ca * d * f, z = u[2] + sa * d * f, gy = pkGround(x, z); return [x, y == null ? gy - 0.12 : Math.max(gy - 0.12, lerp(u[1], gy, y)), z]; }, mid = at(0.3, a.rob ? 0.5 : 0.42 + 0.2 * h2); return [u, mid[1] - pkGround(mid[0], mid[2]) > 0.35 && plHrib(mid[0], mid[2], 2) ? [u[0], mid[1], u[2]] : mid, at(1)]; });   // (on a bank a car drives up nothing of it stands out further than the rock)
      const o = [a.cx, a.y0, a.cz], c0 = pkGCol(a.cx, a.cz), e = 1.5, gn = plN(pkGround(a.cx - e, a.cz) - pkGround(a.cx + e, a.cz), 2 * e, pkGround(a.cx, a.cz - e) - pkGround(a.cx, a.cz + e));
      const sneg = (c, w) => { const t = sstep(0.55, 0.72, c[2]); return [lerp(c[0] * w, Math.max(c[0], 0.9), t), lerp(c[1] * w, Math.max(c[1], 0.93), t), t > 0.5 ? 1 : c[2] * w]; };
      const C3 = R3.map((q, k) => { const w = 0.9 + 0.16 * O[k][4]; return [sneg(c0, 0.8 * w), sneg(c0, 0.95 * w), sneg(pkGCol(q[2][0], q[2][2]), 1)]; }), sn = c0[2] > 0.63 ? 0.55 : 1, N3 = O.map(([, ca, sa]) => [0.62 * sn, 0.45 * sn, 0.12 * sn].map((f) => plN(lerp(gn[0], ca, f), lerp(gn[1], 0.35, f), lerp(gn[2], sa, f))));
      if (a.rob) O.forEach(([u, ca, sa], k) => {   // a rock that stays up on its bank goes on down into the ground itself: its own stone, a little darker towards the snow
        const G = a.g; let b = a.i0, m = 1e9; for (let i = a.i0; i < a.i1; i += 3) { const q = (G.P[i] - u[0]) ** 2 + (G.P[i + 1] - u[1]) ** 2 + (G.P[i + 2] - u[2]) ** 2; if (q < m) { m = q; b = i; } }
        const c = [G.C[b], G.C[b + 1], G.C[b + 2]], l = Math.min(1, 0.5 / Math.max(c[0], c[1], c[2])); [0.95, 0.85, 0.68].forEach((w, i) => { C3[k][i] = c.map((x) => x * l * w); N3[k][i] = plN(ca, 0.25, sa); }); });
      for (let k = 0; k < n; k++) { const j = (k + 1) % n; if (O[k][3] < 0.05 && O[j][3] < 0.05) continue;
        for (let i = 0; i < 2; i++) for (const T of [[[k, i], [j, i], [j, i + 1]], [[k, i], [j, i + 1], [k, i + 1]]]) { const [A, B, D] = T.map(([c, r]) => R3[c][r]), nx = (B[1] - A[1]) * (D[2] - A[2]) - (B[2] - A[2]) * (D[1] - A[1]), nz = (B[0] - A[0]) * (D[1] - A[1]) - (B[1] - A[1]) * (D[0] - A[0]);
          for (const [c, r] of nx * (A[0] - o[0]) + nz * (A[2] - o[2]) < 0 ? [T[0], T[2], T[1]] : T) { a.g.P.push(...R3[c][r]); a.g.N.push(...N3[c][r]); a.g.C.push(...C3[c][r]); } } }
    }
  }
  function plTo(group, T, hp) {   // the finished chunks into the scenery group
    plPodnozja(); const kz = pkKosPrej(); plNizko(T, hp); pkKosPotem(kz);   // (P11: plNizko drops and lowers cards, so the knockable trees' cards are found again after it)
    const m = plMat(), dm = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: PK_NIZ ? plSTex() : plTex(), alphaTest: 0.45 }), k = group.children.length;
    PL.a.addTo(group, m, true, true); for (let i = k; i < group.children.length; i++) group.children[i].customDepthMaterial = dm;
    const b = new THREE.Group(); PL.b.addTo(b, m, false, true); PL.r.addTo(group, plSkMat(), true, true); const q = b.children.length; PL.s.addTo(b, plSenMat(), false, false); for (let i = q; i < b.children.length; i++) b.children[i].renderOrder = 1; PL = null; return b;
  }
  // lighter drawing with the same picture (both roads; js/perf-mesta.js cuts each big mesh to its stretch in view): the triangles of the
  // world's big plain meshes laid out along the road, in steps of ~12 m, so that the stretch in view is a short one (none left out: the rocks' faces in the ground cast their shadows)
  function pkRedi(w) {
    const kos = new Map(), st = { mrez: 0 }, q = 12, ds = T.ds;
    const kje = (x, z) => { const a = Math.floor(x / q), b = Math.floor(z / q), k = a * 65536 + b; let v = kos.get(k); if (v === undefined) { const i = pkNear((a + 0.5) * q, (b + 0.5) * q).i; kos.set(k, v = i < 0 ? -1 : Math.floor(i * ds / q)); } return v; };
    w.root.traverse((m) => {
      const g = m.geometry, t = m.material, p = g && g.attributes && g.attributes.position; if (!m.isMesh || m.isInstancedMesh || !p || !t || Array.isArray(t) || t.transparent || g.groups.length || p.isInterleavedBufferAttribute) return;
      if (g.drawRange.start || g.drawRange.count !== Infinity || Object.keys(g.morphAttributes).length || m.matrixWorld.elements[0] !== 1 && m.matrixAutoUpdate) return;
      const E = m.matrix.elements; if (E[0] !== 1 || E[5] !== 1 || E[10] !== 1 || E[12] || E[13] || E[14]) return;
      const I = g.index ? g.index.array : null, n = Math.floor((I ? I.length : p.count) / 3), P = p.array; if (n < 600) return;
      const K = new Float64Array(n); let c = 0; let zd = -1;
      for (let k = 0; k < n; k++) {
        const a = (I ? I[k * 3] : k * 3) * 3, b = (I ? I[k * 3 + 1] : k * 3 + 1) * 3, d = (I ? I[k * 3 + 2] : k * 3 + 2) * 3;
        const v = kje((P[a] + P[b] + P[d]) / 3, (P[a + 2] + P[b + 2] + P[d + 2]) / 3); if (v >= 0) zd = v; K[c++] = (zd + 1) * 4194304 + k;   // (past the reach of the road: with the one before it)
      }
      const L = K.subarray(0, c).sort(); st.mrez++;
      if (I) { const J = new I.constructor(c * 3); for (let k = 0; k < c; k++) { const o = (L[k] % 4194304) * 3; J[k * 3] = I[o]; J[k * 3 + 1] = I[o + 1]; J[k * 3 + 2] = I[o + 2]; } g.setIndex(new THREE.BufferAttribute(J, 1)); return; }
      for (const nm in g.attributes) { const A = g.attributes[nm], z = A.itemSize * 3, S = A.array, R = new S.constructor(c * z); for (let k = 0; k < c; k++) { const o = (L[k] % 4194304) * z; for (let i = 0; i < z; i++) R[k * z + i] = S[o + i]; } g.setAttribute(nm, new THREE.BufferAttribute(R, A.itemSize, A.normalized)); }
    });
    return st;
  }
  API.sync.push(() => { const M = World.perfMesta; if (M && !M.BY.pikes) M.BY.pikes = M.BY.pikesg = (w, track, opts, scene) => { const redi = pkRedi(w), r = M.mark(w, track, opts, scene, 1200); r.redi = redi; return r; }; });
  // one card: o the middle of its lower edge, ax half its width, ay its height; n0..n3 / c0..c3 at lower left, lower right, upper right, upper left
  function plQ(b, cl, o, ax, ay, n0, n1, n2, n3, c0, c1, c2, c3, fl, ay3 = ay) {   // (ay3: the way up at the first corner, when the two differ)
    const P = b.P, N = b.N, C = b.C, U = b.U, hf = cl % 1, u0 = (Math.floor(cl) % 4) / 4 + 0.004, u1 = u0 + 0.242, v0 = (cl >> 2) / 2 + (hf > 0.5 ? 0.256 : 0.003), v1 = v0 + (hf ? 0.239 : 0.492), ua = fl ? u1 : u0, ub = fl ? u0 : u1;
    const p0 = [o[0] - ax[0], o[1] - ax[1], o[2] - ax[2]], p1 = [o[0] + ax[0], o[1] + ax[1], o[2] + ax[2]], p2 = [p1[0] + ay[0], p1[1] + ay[1], p1[2] + ay[2]], p3 = [p0[0] + ay3[0], p0[1] + ay3[1], p0[2] + ay3[2]];
    for (const [p, n, c, u, v] of [[p0, n0, c0, ua, v0], [p1, n1, c1, ub, v0], [p2, n2, c2, ub, v1], [p0, n0, c0, ua, v0], [p2, n2, c2, ub, v1], [p3, n3, c3, ua, v1]]) { P.push(p[0], p[1], p[2]); N.push(n[0], n[1], n[2]); C.push(c[0], c[1], c[2]); U.push(u, v); }
  }
  const plH = (x, z, s) => rng((Math.round(x * 10) * 73856093) ^ (Math.round(z * 10) * 19349663) ^ s);
  function plCon(x, y, z, h, rr, lo, col, far, sn, ozka) {   // a conifer: crossed cards of the whole tree and, up to 80 m from the road, whorls of drooping boughs round them
    if (!far) plSenca(x, z, Math.max(1, rr * 1.15), 40);
    const H = plH(x, z, 6211), b = (far > 1 ? PL.b : PL.a).get(x, z), nb = !far && pkBliz(x, z), a0 = H() * TAU, ns = far === 1 ? 3 : 2, v = 0.92 + H() * 0.16, snw = (c, k) => sn > 0 ? [lerp(c[0], 0.95, sn * k), lerp(c[1], 0.98, sn * k), lerp(c[2], 1.02, sn * k)] : c;
    const sv = PK_REDKO ? [1.1, 1.2] : [1, 1], c0 = plK(col, (far ? 1.0 : 0.72) * v * sv[0]), c1 = snw(plK(col, (far ? 1.9 : 1.3) * v * sv[1]), 0.5), y0 = y + h * (lo - 0.06), hh = h * (1.03 - lo + 0.06), wd = rr * (far ? 1.12 : 0.92);
    for (let i = 0; i < ns; i++) { const a = a0 + i * Math.PI / ns, ca = Math.cos(a), sa = Math.sin(a); plQ(b, 1, [x, y0, z], [ca * wd, 0, sa * wd], [0, hh, 0], [-ca * 0.86, 0.5, -sa * 0.86], [ca * 0.86, 0.5, sa * 0.86], plN(ca * 0.5, 0.85, sa * 0.5), plN(-ca * 0.5, 0.85, -sa * 0.5), c0, c0, c1, c1, H() < 0.5); }
    if (far > 1) return;
    const ml = far === 1 && h < 2.8, nW = ml ? 4 : far ? 3 : nb ? (ozka ? 9 : 8) : ozka ? 7 : 6, m = ml ? 6 : far ? 4 : ozka ? (nb ? 5 : 4) : nb ? 6 : 5;   // (ozka: a spire: more whorls of fewer, shorter boughs, the same number of cards; ml, P18: a seedling or a krummholz leader, seen close from above: six narrow boughs a whorl, four broad ones read as a maple leaf)
    for (let i = 0; i < nW; i++) {
      const f = (i + (far ? 0.25 : 0)) / nW, yb = y + h * (lo + (0.95 - lo) * Math.pow(f, 0.9)), l0 = rr * (Math.pow(1 - f, 0.78) * 1.12 + 0.07), k = i > nW - 3 && !far ? m - 1 : m, w0 = H() * TAU;
      for (let q = 0; q < k; q++) {
        const a = w0 + (q + (H() - 0.5) * 0.6) / k * TAU, ca = Math.cos(a), sa = Math.sin(a), l = l0 * (0.82 + H() * 0.36), dr = 0.3 + 0.38 * (1 - f) + (H() - 0.5) * 0.3, cd = Math.cos(dr) * l, sd = Math.sin(dr) * l, w = l * (ml ? 0.34 : far ? 0.62 : 0.5) + (ml ? 0.03 : 0.12), rl = (H() - 0.5) * 0.9, e = 0.85 + H() * 0.32;
        const cb = plK(col, (ml ? 0.85 : 0.62) * e * sv[0]), ct = snw(plK(col, (ml ? 1.4 : 1.75) * e * sv[1]), 0.9), nb0 = [ca * 0.8, 0.6, sa * 0.8], nt = [ca * 0.53, 0.85, sa * 0.53];
        plQ(b, 0, [x, yb + l * 0.16 + (H() - 0.5) * h * 0.03, z], [-sa * w, rl * w * 0.6, ca * w], [ca * cd, -sd, sa * cd], nb0, nb0, nt, nt, cb, cb, ct, ct, H() < 0.5);
      }
    }
  }
  function plBall(b, cl, x, y, z, rh, rv, sz, col, n, H, sn) {   // a leafy crown: cards round an ellipsoid, facing out, dark below and inside, light on top
    const c = [0, 0, 0];
    for (let i = 0; i < n; i++) {
      const el = 1 - 2 * (i + 0.5) / n + (H() - 0.5) * 0.2, ro = Math.sqrt(Math.max(0, 1 - el * el)), a = i * 2.39996 + H() * 0.8, d = 0.5 + H() * 0.2, ca = Math.cos(a), sa = Math.sin(a), s = sz * (0.8 + H() * 0.4);
      c[0] = x + ca * ro * rh * d; c[1] = y + el * rv * 0.66; c[2] = z + sa * ro * rh * d;
      const N = plN(ca * (ro + 0.15), el * 0.6 + (H() - 0.5) * 0.7, sa * (ro + 0.15)), t = plN(-N[2] || 1e-3, (H() - 0.5) * 0.5, N[0]), u = plN(t[1] * N[2] - t[2] * N[1], t[2] * N[0] - t[0] * N[2], t[0] * N[1] - t[1] * N[0]), k = u[1] < 0 ? -1 : 1, e = 0.86 + H() * 0.28;
      const ax = [t[0] * s, t[1] * s, t[2] * s], ay = [u[0] * k * s * 2, u[1] * k * s * 2, u[2] * k * s * 2], o = [c[0] - ay[0] / 2, c[1] - ay[1] / 2, c[2] - ay[2] / 2];
      const vn = (i1, j1) => { const p = [o[0] + ax[0] * i1 + ay[0] * j1, o[1] + ax[1] * i1 + ay[1] * j1, o[2] + ax[2] * i1 + ay[2] * j1], q = plN((p[0] - x) / rh, (p[1] - y) / rv + 0.35, (p[2] - z) / rh), g = clamp((p[1] - y) / rv * 0.5 + 0.5, 0, 1), w = e * (0.72 + g * 0.85); return [q, [lerp(col[0] * w, 0.95, sn * g), lerp(col[1] * w, 0.98, sn * g), lerp(col[2] * w, 1.02, sn * g)]]; };
      const A = vn(-1, 0), B = vn(1, 0), C = vn(1, 1), D = vn(-1, 1); plQ(b, cl, o, ax, ay, A[0], B[0], C[0], D[0], A[1], B[1], C[1], D[1], H() < 0.5);
    }
  }
  const plSlama = (c) => { const l = c[0] * 0.3 + c[1] * 0.59 + c[2] * 0.11, k = clamp(l, c[0] > c[1] ? 0.42 : 0.2, 0.44) / Math.max(l, 1e-3); const q = [lerp(c[0], l * 1.1, 0.35) * k, lerp(c[1], l * 1.02, 0.35) * k, lerp(c[2], l * 0.68, 0.35) * k], tr = c[1] > c[0] * 1.05 && c[1] > c[2] || c[1] > c[2] * 2 && c[0] < c[1] * 1.6; if (tr) q[2] = Math.min(q[2], q[1] * 0.485); else { q[0] = Math.max(q[0], q[1] * 0.96); q[2] = Math.max(q[2], q[1] * 0.515); } return q; };   // (tr: tools/pikes-hribi.mjs tells grass from things by its colour; each tuft stays what it was, so def.hills holds)
   // (krog 17: dry bunchgrass is a dull straw, about as light as the ground it stands on: bright yellow tufts read as fallen leaves)
  function plBor(b, x, y, z, h, rr, col, n, H, sn) {   // (P18, 4. krog) a pine grown in the open: limbs from low on the trunk, two uneven storeys of them and side limbs, several tops; n cards, as many as its balls of needles had
    const a0 = H() * TAU, o1 = H() * TAU, y0 = y + h * (0.08 + H() * 0.08), rh = rr * 1.25, hh = h * 0.92;
    const q = (cx, cy, cz, a, w, t, ln) => { const ca = Math.cos(a), sa = Math.sin(a), e = 0.84 + H() * 0.3, ax = [ca * w, (H() - 0.5) * w * 0.3, sa * w], ay = [-sa * ln * t, t, ca * ln * t], o = [cx - ay[0] * 0.5, cy, cz - ay[2] * 0.5];
      const v = (i, j) => { const p = [o[0] + ax[0] * i + ay[0] * j, o[1] + ax[1] * i + ay[1] * j, o[2] + ax[2] * i + ay[2] * j], g = clamp((p[1] - y0) / hh, 0, 1), k = e * (0.72 + g * 0.8); return [plN((p[0] - x) / rh, g * 1.5 - 0.35, (p[2] - z) / rh), [lerp(col[0] * k, 0.95, sn * g), lerp(col[1] * k, 0.98, sn * g), lerp(col[2] * k, 1.02, sn * g)]]; };
      const A = v(-1, 0), B = v(1, 0), C = v(1, 1), D = v(-1, 1); plQ(b, 7, o, ax, ay, A[0], B[0], C[0], D[0], A[1], B[1], C[1], D[1], H() < 0.5); };
    const X = x + Math.cos(o1) * rr * 0.3, Z = z + Math.sin(o1) * rr * 0.3, k = 0.85 + H() * 0.3;
    q(x, y0, z, a0, rr * 1.2 * k, h * 0.58, 0); q(x, y0 + h * 0.04, z, a0 + 1.5, rr * 1.05, h * 0.52, 0);
    q(X, y0 + h * 0.36, Z, a0 + 0.7, rr * 0.86, h * 0.5 * k, 0); q(X, y0 + h * 0.34, Z, a0 + 2.3, rr * 0.8, h * 0.46, 0);
    for (let i = 4; i < n; i++) { const f = (i - 3.5) / (n - 4), a = o1 + i * 2.39996 + H() * 0.6, d = rr * (0.85 - 0.5 * f) * (0.75 + H() * 0.4); q(x + Math.cos(a) * d, y0 + h * (0.02 + 0.6 * f + H() * 0.06), z + Math.sin(a) * d, a + Math.PI / 2 + (H() - 0.5) * 0.9, rr * (0.62 - 0.2 * f) * (0.8 + H() * 0.4), h * (0.26 - 0.06 * f), -0.35); }
  }
  function plRogl(b, cl, x, y, z, rh, rv, sz, col, n, H, sn, m, sir) {   // (krog 17) an uneven crown of m boughs' clumps, each its own size, height and shade, with gaps between them, instead of one smooth ball; as many cards as plBall's n
    const a0 = H() * TAU; let left = n;
    for (let k = 0; k < m; k++) {
      const f = m > 1 ? k / (m - 1) : 0.5, q = k === m - 1 ? left : Math.round(n / m), a = a0 + k * 2.39996 + (H() - 0.5) * 0.7, o = rh * sir * (1 - 0.72 * f) * (0.75 + H() * 0.5), g = (1 - 0.34 * f) * (0.82 + H() * 0.36); left -= q;
      plBall(b, cl, x + Math.cos(a) * o, y + rv * (-0.62 + 1.2 * f + (H() - 0.5) * 0.2), z + Math.sin(a) * o, rh * 0.74 * g, rv * (1.05 / m + 0.14) * g, sz * (0.74 + H() * 0.2) * (0.6 + 0.4 * g), plK(col, 0.8 + 0.28 * f + H() * 0.12), q, H, sn);
    }
  }
  // (P18) a tuft of grass (cl 5) or a low shrub (cl 4): a dark patch of it lying in the slope and, behind one another, cards standing on it. The camera rides behind the car and looks along the road, so the cards
  // face it, give or take, and lean away from it: crossed at random they were seen from above, each on its own, as the arms of a star
  // what tools/pikes-hribi.mjs makes of a point: [sample * side, m past the barrier line, m above the bank] (null: no hill there, or out of its reach); the same search as there
  const plMera = (p) => { const e = Math.ceil(8 / T.ds), ky = (x, z) => Math.floor(x / 12) * 100003 + Math.floor(z / 12);
    if (!PL.hm) { PL.hm = new Map(); for (const s of [-1, 1]) for (let i = e; i < T.N - e; i++) if (!PL.hp.skip(i, s)) { const o = s * ((s > 0 ? T.br : T.bl)[i] + 3), k = ky(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o); if (!PL.hm.has(k)) PL.hm.set(k, []); PL.hm.get(k).push([i, s, (s > 0 ? T.br : T.bl)[i]]); } }
    let b = null, bd = 1.2, bu = 0;
    for (let a = -1; a < 2; a++) for (let c = -1; c < 2; c++) for (const q of PL.hm.get(ky(p[0] + a * 12, p[2] + c * 12)) || []) { const i = q[0], dx = p[0] - T.px[i], dz = p[2] - T.pz[i], t = Math.abs(dx * T.tx[i] + dz * T.tz[i]); if (t > bd) continue; const u = (dx * T.nx[i] + dz * T.nz[i]) * q[1] - q[2]; if (u > 0.02 && u < 6.5) { bd = t; b = q; bu = u; } }
    return b && [b[0] * b[1], bu, p[1] - T.hy[b[0]] - PL.hp.g(b[0], b[1], b[2] + bu)]; };
  // A tuft: a patch of it from above lying in the slope, cards turned to the road (and so to the camera) standing in it. Dry grass and brown shrubs on a hill beside the road hold a car up
  // (def.hills was measured on them): for each sample of the road one card keeps the corner the tuft had nearest to it, and nothing else of the tuft comes nearer
  function plTuft(b, cl, x, y, z, w, h, col, n, H, lean) {
    const gr = cl === 5, a0 = H() * TAU, g0 = pkGround(x, z), d = w * 0.7, gx = clamp((pkGround(x + d, z) - g0) / d, -1, 1), gz = clamp((pkGround(x, z + d) - g0) / d, -1, 1), U = plN(-gx, 1, -gz), ri = PKN.i, aT = ri >= 0 ? Math.atan2(T.tz[ri], T.tx[ri]) : a0, vx = Math.cos(aT), vz = Math.sin(aT); if (gr) col = plSlama(col);
    const D = []; for (let i = 0; i < n; i++) D.push([H(), H(), H(), H(), 0.88 + H() * 0.26, H() < 0.5]);
    const lo = !PL.hp || col[1] > col[0] * 1.05 && col[1] > col[2] ? 0 : col[1] > col[2] * 2 && col[0] < col[1] * 1.6 ? 1.4 : 0.45, vi = lo && T.hill ? plVisina(T, PL.hp) : null, rb = vi && PL.rob && PL.rob.length && PL.rob[PL.rob.length - 1], dd = rb && rb[0] === b && rb[1] === b.P.length ? [6.6, 0] : [0],
      mr = (p) => { if (vi) for (const e of dd) { const q = vi(p[0], p[1], p[2], e); if (q > (e ? 0.22 : lo - 0.03) && q < 2.7) p = [p[0], p[1] + plNizje(q) - q, p[2]]; } return plMera(p); }, K = [], ok = (p) => { const m = mr(p); return !m || m[2] < lo - 0.01 || m[2] > 2.62 || K.some((k) => k[1] === m[0] && k[2] <= m[1] + 0.004); };
    if (lo) D.forEach(([r0, r1, r2, r3], i) => { const a = a0 + (i + (r0 - 0.5) * 0.4) / n * TAU, ca = Math.cos(a), sa = Math.sin(a), hh = h * (0.8 + r2 * 0.4), o = w * 0.16 + lean * (0.6 + r1 * 0.8) * hh, ww = w * (0.85 + r3 * 0.3);
      for (const k of [-ww, ww]) { const p = [x + ca * o - sa * k, y - h * 0.05 + hh, z + sa * o + ca * k], m = mr(p); if (!m || m[2] < lo || m[2] > 2.6) continue; const q = K.find((e) => e[1] === m[0]); if (!q) K.push([p, m[0], m[1]]); else if (m[1] < q[2]) { q[0] = p; q[2] = m[1]; } } });
    K.sort((p, q) => p[2] - q[2]);
    for (let i = 0; i < n; i++) { const [r0, r1, r2, r3, e, fl] = D[i];
      if (!i) { const a = a0 + r0, f = gr ? 0.1 : 0.2, s = w * (gr ? 0.95 : 0.9) * (0.88 + r3 * 0.24), q = s * 0.8, ca = Math.cos(a), sa = Math.sin(a), t = (r1 - 0.5) * 0.3 * lean, c = plK(col, (gr ? 0.74 : 0.66) * e);
        const E1 = [ca * s, (gx * ca + gz * sa + t) * s, sa * s], E2 = [-sa * q, (-gx * sa + gz * ca + (r2 - 0.5) * 0.3 * lean) * q, ca * q], nr = (k, m) => plN(U[0] + (k * ca - m * sa) * 0.45, U[1], U[2] + (k * sa + m * ca) * 0.45);
        let yy = y + h * f; if (lo) for (const k of [-1, 1]) for (const v of [-1, 1]) { const p = [x + k * E1[0] + v * E2[0], yy + k * E1[1] + v * E2[1], z + k * E1[2] + v * E2[2]]; if (!ok(p)) yy -= mr(p)[2] - lo + 0.02; }
        plQ(b, cl + 0.75, [x - E2[0], yy - E2[1], z - E2[2]], E1, [2 * E2[0], 2 * E2[1], 2 * E2[2]], nr(-1, -1), nr(1, -1), nr(1, 1), nr(-1, 1), c, c, c, c, fl); continue; }
      const j = i - 1, s0 = a0 > Math.PI ? 1 : -1, a = aT + (j < 2 ? (r0 - 0.5) * (0.5 + 0.5 * j) : (j & 1 ? 1 : -1) * s0 * (0.75 + r0 * 0.4)), ca = Math.cos(a), sa = Math.sin(a), l = 0.3 + (r1 - 0.5) * 0.5 * lean, k = j === 0 ? 1 : j === 1 ? 0.7 : 0.88, hh = h * (0.84 + r2 * 0.32) * k, ww = w * (0.86 + r3 * 0.28) * (j === 1 ? 0.8 : 1), sl = (gz * ca - gx * sa) * ww;
      const o = (j === 0 ? 0.1 : 0.32) * (r3 - 0.5) * 2 * w, v = (j === 0 ? 0.14 : j === 1 ? -0.34 : 0) * w; let X = x + vx * v - vz * o, Z = z + vz * v + vx * o;
      const nY = () => y + gx * (X - x) + gz * (Z - z) - h * 0.06, cb = plK(col, (j === 1 ? 0.68 : 0.58) * e), ct = plK(col, (gr ? 1.42 : 1.3) * e), nr = (k, t) => plN(U[0] * 0.8 - sa * k * 0.6, t, U[2] * 0.8 + ca * k * 0.6);
      const E1 = [-sa * ww, sl, ca * ww], E2 = [ca * l * hh, hh, sa * l * hh], vr = (k) => [X + k * E1[0] + E2[0], Y + k * E1[1] + E2[1], Z + k * E1[2] + E2[2]]; let Y = nY(), E3 = E2, E4 = E2, k0 = 0;
      if (K[j]) { const A = K[j][0], k = k0 = (A[0] - X - E2[0]) * E1[0] + (A[2] - Z - E2[2]) * E1[2] > 0 ? 1 : -1, q = vr(k); X += A[0] - q[0]; Z += A[2] - q[2]; Y = nY(); const r = vr(k), m = mr(r); if (!m || m[2] < lo + 0.02) E2[1] += Math.max(0, A[1] - r[1]); }
      if (lo) for (const k of [-1, 1]) { const q = vr(k), a2 = k === -k0 && K[j + n - 1]; let p = a2 ? [...a2[0]] : q; for (const f of [0.35, 0.7, 1]) { if (ok(p)) break; p = [q[0] + (x - q[0]) * f, q[1], q[2] + (z - q[2]) * f]; } if (!ok(p)) p[1] -= mr(p)[2] - lo + 0.02;
        if (p !== q) { const e = [p[0] - X - k * E1[0], p[1] - Y - k * E1[1], p[2] - Z - k * E1[2]]; if (k > 0) E4 = e; else E3 = e; } }
      plQ(b, cl + 0.25, [X, Y, Z], E1, E4, nr(-1, 0.7), nr(1, 0.7), nr(0.6, 1), nr(-0.6, 1), cb, cb, ct, ct, fl, E3); }
  }
  const plSlep = { tri() {}, triO() {}, triON() {}, quad() {}, quadO() {} };   // (takes the old shapes: their random draws are made as before)
  const plStara = (cx, cy, cz, rm, col, draw) => {   // an old boulder kept to the last corner of its shape (a bank's limit was measured on it), but in granite and with worn, shaded edges
    const T = [], g = PL.r.get(cx, cz), N = new Map(), k = (p) => Math.round(p[0] * 500) + ',' + Math.round(p[1] * 500) + ',' + Math.round(p[2] * 500), add = (a, b, c, o) => { let n = [(b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0])]; if (n[0] * (a[0] - o[0]) + n[1] * (a[1] - o[1]) + n[2] * (a[2] - o[2]) < 0) { n = [-n[0], -n[1], -n[2]]; [b, c] = [c, b]; }
      for (const p of [a, b, c]) { const q = k(p), m = N.get(q) || [0, 0, 0]; m[0] += n[0]; m[1] += n[1]; m[2] += n[2]; N.set(q, m); } T.push([a, b, c, plN(n[0], n[1], n[2])]); };
    draw({ triO: (a, b, c, _, o) => add(a, b, c, o), quadO: (a, b, c, d, _, o) => { add(a, b, c, o); add(a, c, d, o); } });
    let y0 = 1e9, y1 = -1e9; for (const t of T) for (let i = 0; i < 3; i++) { y0 = Math.min(y0, t[i][1]); y1 = Math.max(y1, t[i][1]); }
    const c0 = plK(plGry(col), 1.06), sn = plKapa(cx, cy, cz), dd = plDd(cx, cz), i0 = g.P.length;
    for (const t of T) for (let i = 0; i < 3; i++) { const p = t[i], m = plN(...N.get(k(p))), q = plN(m[0] + t[3][0] * 0.5, m[1] + t[3][1] * 0.5, m[2] + t[3][2] * 0.5), h = clamp((p[1] - y0) / Math.max(0.3, y1 - y0), 0, 1), c = plVrh(plK(plSc(p, y0, y1, c0, m[1]), 0.62 + 0.4 * sstep(0, 0.45, h)), sn, m[1], m[0], 0.5); g.P.push(p[0], p[1], p[2]); g.N.push(q[0], q[1], q[2]); g.C.push(c[0], c[1], c[2]); }
    if (dd < 45) plPod({ cx, cz, y0, y1, r: rm, V: T.flatMap((t) => t.slice(0, 3)), g, dd, i0, i1: g.P.length, sen: rm * 1.6 }); else plSenca(cx, cz, rm * 1.6);
  };
  // the rocks of the older groups (the tors of Devil's Playground, the marmots' rocks, the lake's shore, the cairn): chunky faceted boulders everywhere else, on Pikes Peak (PL) the round granite of plSkala
  // in the same place and of the same size; the old shape goes into plSlep, so its random draws, and with them everything built after it, stay as they were. By a bank a car drives up (T.hill) the old shape stands (plStara): its limit was measured on it
  const rock = (g, cx, cy, cz, rx, ry, rz, rot, col, R, jit, flat, sides) => { if (!PL) return rock0(g, cx, cy, cz, rx, ry, rz, rot, col, R, jit, flat, sides);
    if (plHrib(cx, cz, 4) && plDd(cx, cz) < 6.7 + 1.3 * Math.max(rx, rz)) return plStara(cx, cy, cz, Math.max(rx, rz), col, (q) => rock0(q, cx, cy, cz, rx, ry, rz, rot, col, R, jit, flat, sides));
    rock0(plSlep, cx, cy, cz, rx, ry, rz, rot, col, R, jit, flat, sides); plSkala(cx, cy - 0.4 * ry, cz, rx, 0.54 * (0.4 + (flat == null ? 0.6 : flat)) * ry, rz, rot, col, null, 0.45, Math.max(rx, ry, rz) < 0.6 ? 1 : 0); };
  const ico = (g, x, y, z, r, sy, col, R, jit) => { if (!PL) return ico0(g, x, y, z, r, sy, col, R, jit); if (plHrib(x, z, 4) && plDd(x, z) < 6.7 + 1.3 * r) return plStara(x, y, z, r, col, (q) => ico0(q, x, y, z, r, sy, col, R, jit)); ico0(plSlep, x, y, z, r, sy, col, R, jit); plSkala(x, y - r * sy, z, r, r * sy * 1.04, r * 0.88, plH3(x, z, 3) * TAU, col, null, 0.35, 1); };
  const plSneg = (x, z) => Math.min(...pkGCol(x, z)) > 0.56 && pkNear(x, z).dd > 7.2;   // the ground there is under snow (the strip the car can drive up keeps its tufts: def.hills was measured on them)
  function plMatFlat(x, z, rr, col, n, H, cl = 6) {   // a low mat of herbs: cards lying on the ground, each tilted with it
    const b = PL.b.get(x, z);
    for (let i = 0; i < n; i++) { const a = H() * TAU, d = i ? rr * (0.35 + H() * 0.45) : 0, cx = x + Math.cos(a) * d, cz = z + Math.sin(a) * d, s = rr * (i ? 0.45 + H() * 0.25 : 0.75), t = H() * TAU, ca = Math.cos(t) * s, sa = Math.sin(t) * s, y = (u, v) => pkGround(u, v) + 0.05 + 0.015 * i;
      const p0 = [cx - ca + sa, cz - sa - ca], p1 = [cx + ca + sa, cz + sa - ca], p3 = [cx - ca - sa, cz - sa + ca], y0 = y(p0[0], p0[1]), y1 = y(p1[0], p1[1]), y3 = y(p3[0], p3[1]), e = 0.85 + H() * 0.3, c = plK(col, 1.35 * e), N = [0, 1, 0];
      const zr = H() < 0.5; if (plSneg(cx, cz)) continue;   // (none on the snow)
      const o = [(p0[0] + p1[0]) / 2, (y0 + y1) / 2, (p0[1] + p1[1]) / 2]; plQ(b, cl, o, [(p1[0] - p0[0]) / 2, (y1 - y0) / 2, (p1[1] - p0[1]) / 2], [p3[0] - p0[0], y3 - y0, p3[1] - p0[1]], N, N, N, N, c, c, c, c, zr); }
  }
  function plDeb(g, K, H, siv, lub, gol) {   // a standing trunk through the rings K = [[x, y, z, r], ...] (the last one may be a point): uneven and a little twisted, every side its own shade of bark or of bare weathered wood, darker at the foot
    const n = K[0][3] > 0.2 ? 6 : 5, a0 = H() * TAU, tw = (H() - 0.5) * 1.3, F = [], C = []; for (let k = 0; k < n; k++) { F.push(0.8 + H() * 0.4); C.push(plK(H() < gol ? siv : lub, 0.74 + H() * 0.5)); }
    const P = (i, k) => { const o = K[i], a = a0 + tw * i / (K.length - 1) + k / n * TAU, q = o[3] * lerp(F[k], 1, 0.25); return [o[0] + Math.cos(a) * q, o[1], o[2] + Math.sin(a) * q]; };
    for (let i = 0; i + 1 < K.length; i++) { const a = K[i], b = K[i + 1], m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], e = [0.6, 0.9, 1.06][Math.min(i, 2)], f = [0.9, 1.06, 1.1][Math.min(i, 2)];
      for (let k = 0; k < n; k++) { const j = (k + 1) % n, c = plK(C[k], e), d = plK(C[k], f); if (b[3] > 0.001) g.quadO(P(i, k), P(i + 1, k), P(i + 1, j), P(i, j), null, m, null, [c, d, d, c]); else g.triO(P(i, k), [b[0], b[1], b[2]], P(i, j), c, m, d, c); } }
  }
  function plBrin(x, z, rr, hh, ex, a0, col, H) {   // common juniper: a low spreading shrub of short needled shoots, highest in the middle, thin and ragged at the rim (a few large patches read as a tarpaulin or as fallen leaves, boughs from one point as an agave); none on the steep cut banks
    const gx = (pkGround(x + 1, z) - pkGround(x - 1, z)) / 2, gz = (pkGround(x, z + 1) - pkGround(x, z - 1)) / 2; if (gx * gx + gz * gz > 0.3) return;
    plSenca(x, z, rr * 0.9, 40);
    const b = PL.b.get(x, z), ca = Math.cos(a0), sa = Math.sin(a0), m = 14 + Math.floor(rr * 16), r = rr * 0.82;
    for (let k = 0; k < m; k++) { const a = k * 2.4 + H() * 1.1, d = Math.sqrt((k + 0.5) / m) * (0.8 + H() * 0.3), U = Math.cos(a) * d * r * ex, V = Math.sin(a) * d * r, ox = U * ca - V * sa, oz = U * sa + V * ca, mx = x + ox, mz = z + oz, w = (0.24 + H() * 0.12) * (1.1 - d * 0.3), up = 0.05 + hh * (1 - Math.min(1, d * d)) * (0.55 + H() * 0.6), t = H() * TAU, ct = Math.cos(t) * w, st = Math.sin(t) * w, q = Math.max(0.2, Math.hypot(ox, oz)), tx = ox / q * d * 0.8 + (H() - 0.5) * 0.8, tz = oz / q * d * 0.8 + (H() - 0.5) * 0.8, mk = (1.22 - d * 0.5) * (PK_REDKO ? 0.84 + H() * 0.32 : 0.72 + H() * 0.56); if (plSneg(mx, mz)) continue;
      const W = (X, Z) => [mx + X, pkGround(mx + X, mz + Z) + Math.max(0.03, up - (X * tx + Z * tz)), mz + Z], n = plN(tx * 0.8 - gx, 1, tz * 0.8 - gz), A = W(st - ct, -st - ct), B = W(ct + st, st - ct), C = W(ct - st, st + ct), E = W(-ct - st, ct - st), c0 = plK(col, mk * 0.82), c1 = plK(col, mk * 1.18);
      plQ(b, PK_REDKO ? 5.75 : 2, [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2], [(B[0] - A[0]) / 2, (B[1] - A[1]) / 2, (B[2] - A[2]) / 2], [C[0] - B[0], C[1] - B[1], C[2] - B[2]], n, n, n, n, c0, c0, c1, c1, H() < 0.5, [E[0] - A[0], E[1] - A[1], E[2] - A[2]]); }
  }
  const pkTundra = (y) => (0.16 + 0.44 * sstep(266, 236, y) + 0.64 * sstep(282, 334, y)) * sstep(408, 364, y);   // (krog 16: the share of tundra by height, as in the ground's shader)
  function plOb(T, excluded) {   // the ground beside both roads by height, as on the real mountain: dry grass, seedlings and kinnikinnick mats under the trees; at the treeline wind-pruned spruce mats and willow, thinning out over ~50 m of climb
    // (it was a line where the trees stop); above it tufts of golden sedge, cushion plants and small rubble lying in clusters, ever barer towards the snow. Own draws (plH), nothing to hit (all below knee height or behind the barriers)
    const st = { trava: 0, blazine: 0, ruse: 0, kamni: 0, mlade: 0 };
    const n4 = (x, z) => PK.n4(x * 1.9 + 70, z * 1.9), sedge = [0.5, 0.44, 0.24], green = [0.25, 0.32, 0.13], mat = [0.215, 0.245, 0.15], spr = [0.13, 0.2, 0.12], sml = [0.125, 0.165, 0.115], wil = [0.27, 0.33, 0.19];
    for (let s = 6; s < T.len - 6; s += 1.7) for (const side of [-1, 1]) {
      const i = T.idx(s), H = plH(T.px[i], T.pz[i], side > 0 ? 9311 : 9312), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 1.3 + Math.pow(H(), 1.5) * 21), x = T.px[i] + T.nx[i] * o + (H() - 0.5) * 1.5, z = T.pz[i] + T.nz[i] * o + (H() - 0.5) * 1.5;
      const y = pkGround(x, z), rel = y - pkTreeline(x, z), cl = n4(x, z), u = H(); if (plDd(x, z) < 1.4 || excluded(x, z)) continue;
      const sl = pkSlope(x, z); if (sl > 0.85) continue; const gc = pkGCol(x, z); if (gc[2] > 0.72) continue;   // (not on the snow)
      const b = PL.b.get(x, z), far = Math.abs(o) > 24;
      if (rel > -28 && rel < 26 && u < 0.56 * sstep(30, 2, rel) * sstep(-28, -10, rel)) {   // krummholz: a low dense mat, longer along the west wind, a dead leader or two standing out of it
        const w = 0.9 + H() * 1.3, hh = 0.38 + H() * 0.5 * sstep(26, -20, rel), wl = H() < 0.3, c = plK(wl ? wil : spr, 0.85 + H() * 0.4), m = 1 + Math.floor(H() * 2.6); plSenca(x, z, w * 1.15, 40);
        for (let k = 0; k < m; k++) { const kx = x + (k ? (H() - 0.3) * w * 1.9 : 0), kz = z + (k ? (H() - 0.5) * w * 1.1 : 0); plBall(b, wl ? 3 : 2, kx, pkGround(kx, kz) + hh * 0.4, kz, w * (k ? 0.7 : 1), hh, 0.44 + w * 0.16, c, far ? 6 : 9, H, 0); }
        if (!wl && !far && H() < 0.5 * sstep(28, 6, rel)) plCon(x + w * 0.4, y - 0.1, z, 1.2 + H() * 1.5, 0.5 + H() * 0.2, 0.08, plK(spr, 1.15), 1, 0); st.ruse++; continue; }
      if (rel < -8) {   // the forest floor
        if (u < 0.5) { const n = 1 + Math.floor(H() * 2.4), g = cl > 0.5; for (let k = 0; k < n; k++) { const kx = x + (H() - 0.5) * 2.2, kz = z + (H() - 0.5) * 2.2; plTuft(b, 5, kx, pkGround(kx, kz), kz, 0.3 + H() * 0.22, 0.3 + H() * 0.26, plK(g ? green : sedge, 0.8 + H() * 0.4), 3, H, 0.55); } st.trava++; }
        else if (u < 0.68) { plMatFlat(x, z, 0.6 + H() * 0.8, plK(mat, PK_REDKO ? 0.7 + H() * 0.25 : 0.62 + H() * 0.3), 3, H, PK_REDKO ? 5.75 : 6); st.blazine++; }   // (krog 18: kinnikinnick and common juniper: dull, dark leathery leaves, not a lawn's green)
        else if (u < 0.76 && !far && Math.abs(o) > 9.5) { plCon(x, y - 0.05, z, 0.9 + H() * 1.3, 0.36 + H() * 0.25, 0.05, plK(sml, 1.05 + H() * 0.35), 1, 0); st.mlade++; }
        continue; }
      const q = 1 - pkTundra(y);   // the tundra
      if (cl > 0.42 && u < 0.62 - 0.4 * q) { const n = 1 + Math.floor(H() * 3), c = plK(gc, 0.9); for (let k = 0; k < n; k++) { const kx = x + (H() - 0.5) * 2.6, kz = z + (H() - 0.5) * 2.6; if (plSneg(kx, kz)) continue; plTuft(b, 5, kx, pkGround(kx, kz), kz, 0.15 + H() * 0.11, 0.12 + H() * 0.1, plK([lerp(sedge[0], c[0], 0.6), lerp(sedge[1], c[1], 0.6), lerp(sedge[2], c[2], 0.6)], (1.4 + H() * 0.45) * (1 + 0.3 * q)), 3, H, 0.7); } st.trava++; }
      else if (u < 0.74 - 0.3 * q) { plMatFlat(x, z, 0.4 + H() * 0.6, plK(H() < 0.7 ? [lerp(0.32, 0.5, q), lerp(0.33, 0.45, q), lerp(0.17, 0.31, q)] : [lerp(0.42, 0.52, q), lerp(0.33, 0.44, q), lerp(0.2, 0.32, q)], 0.8 + H() * 0.3), 2, H); st.blazine++; }
      else if (!far && u > 0.8) { const n = 2 + Math.floor(H() * 3), v = 0.85 + H() * 0.3; for (let k = 0; k < n; k++) { const kx = x + (H() - 0.5) * 2, kz = z + (H() - 0.5) * 2, r = 0.1 + H() * H() * 0.3; plSkala(kx, pkGround(kx, kz) - r * 0.3, kz, r * (0.9 + H() * 0.4), r * (0.55 + H() * 0.4), r, H() * TAU, [0.6 * v, 0.5 * v, 0.45 * v], null, 0.8, true); } st.kamni++; }
    }
    return st;
  }
  /* krog 12: granite block fields. Above ~3260 m of the climb the whole slope is scree (OSM way 418797484, natural=scree; pkCover), and Pikes Peak granite breaks along its joints into angular blocks (exfoliation, frost):
     fields of flat-topped blocks from fist to waist size lying in the rubble, big ones with the small ones round them, thinning out by the road. Beyond the barriers, none on a bank a car drives up. Own draws (plH); 8 triangles a block */
  function plBloki(T, excluded) {
    const st = { polja: 0, bloki: 0 }, nz = PK_NIZ ? 0.7 : 1;
    const blok = (x, z, r, c, H) => {
      const g = PL.r.get(x, z), a = H() * TAU, ex = 0.45 + H() * 0.5, h = r * (0.42 + H() * 0.5), ca = Math.cos(a), sa = Math.sin(a), tx = (H() - 0.5) * 0.5, tz = (H() - 0.5) * 0.5, y = pkGround(x, z), sn = plKapa(x, y, z), B = [], U = [];
      for (let k = 0; k < 4; k++) { const e = (k + 0.5) / 4 * TAU + (H() - 0.5) * 0.85, u = Math.cos(e) * r * 1.2, v = Math.sin(e) * r * 1.2 * ex, w = 0.55 + H() * 0.33, X = x + u * ca - v * sa, Z = z + u * sa + v * ca, X1 = x + (u * ca - v * sa) * w, Z1 = z + (u * sa + v * ca) * w;
        B.push([X, Math.min(y, pkGround(X, Z)) - 0.12, Z]); U.push([X1, y + h * (0.8 + H() * 0.2) + (X1 - x) * tx + (Z1 - z) * tz, Z1]); }
      const inn = [x, y, z], v = 0.8 + H() * 0.34, t = plVrh(plK(c, 1.2 * v), sn, 1, 0, 0.5), m = plK(c, 1.0 * v), d = plK(c, 0.66 * v);
      for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; g.quadO(B[k], B[j], U[j], U[k], null, inn, null, [d, d, m, m]); }
      if (k2(H)) { g.triO(U[0], U[1], U[2], t, inn); g.triO(U[0], U[2], U[3], t, inn); } else { g.triO(U[1], U[2], U[3], t, inn); g.triO(U[1], U[3], U[0], t, inn); }
      st.bloki++;
    }, k2 = (H) => H() < 0.5;
    // (P18) a block lying clear of the strip where def.hills is measured (6.5 m beyond the barrier): weathered round, as the granite up there (americansouthwest.net: "rounded granite boulders"), a belly, a shoulder and a crown, its light running round it
    const balvan = (x, z, r, c, H) => {
      const g = PL.r.get(x, z), K = r > 0.5 ? 6 : 5, a = H() * TAU, ca = Math.cos(a), sa = Math.sin(a), ex = 0.62 + H() * 0.38, h = r * (0.62 + H() * 0.42), tx = (H() - 0.5) * 0.5, tz = (H() - 0.5) * 0.5, y = pkGround(x, z), sn = plKapa(x, y, z), inn = [x, y + h * 0.2, z], V = [];
      const obroc = (w, k0, hh) => { const P = []; for (let k = 0; k < K; k++) { const e = (k + k0 + (H() - 0.5) * 0.6) / K * TAU, q = r * w * (0.86 + H() * 0.28), u = Math.cos(e) * q, v = Math.sin(e) * q * ex, dx = u * ca - v * sa, dz = u * sa + v * ca, gy = pkGround(x + dx, z + dz); P.push([x + dx, hh ? lerp(y, gy, 0.45) + h * hh * (0.88 + H() * 0.24) + (dx * tx + dz * tz) * hh : Math.min(y, gy) - 0.12, z + dz]); } return P; };
      const nd = (p) => plN((p[0] - x) / r, (p[1] - y) / h * 0.85 + 0.1, (p[2] - z) / r), v = (0.8 + H() * 0.32) * (H() < 0.14 ? 0.8 : 1), d = plK(c, 0.6 * v), m = plK(c, 1.0 * v), e = plVrh(plK(c, 1.1 * v), sn, 0.8, 0, 0.5), t = plVrh(plK(c, 1.18 * v), sn, 1, 0, 0.5);
      const tri = (A, B, C, a1, b1, c1) => { const f = plN((B[1] - A[1]) * (C[2] - A[2]) - (B[2] - A[2]) * (C[1] - A[1]), (B[2] - A[2]) * (C[0] - A[0]) - (B[0] - A[0]) * (C[2] - A[2]), (B[0] - A[0]) * (C[1] - A[1]) - (B[1] - A[1]) * (C[0] - A[0])), o = f[0] * ((A[0] + B[0] + C[0]) / 3 - inn[0]) + f[1] * ((A[1] + B[1] + C[1]) / 3 - inn[1]) + f[2] * ((A[2] + B[2] + C[2]) / 3 - inn[2]) < 0 ? -0.55 : 0.55, n = (p) => { const q = nd(p); return plN(q[0] + f[0] * o, q[1] + f[1] * o, q[2] + f[2] * o); };
        g.triON(A, B, C, n(A), n(B), n(C), inn, a1, b1, c1); };
      V.push([obroc(0.96, 0, 0), d]); if (r > 0.34) V.push([obroc(1.04, 0.25, 0.42), m]); V.push([obroc(0.74, 0.5, 0.84), e]); const U = [x + (H() - 0.5) * r * 0.3, y + h, z + (H() - 0.5) * r * 0.3];
      for (let q = 0; q + 1 < V.length; q++) { const [P, c1] = V[q], [Q, c2] = V[q + 1]; for (let k = 0; k < K; k++) { const j = (k + 1) % K; tri(P[k], P[j], Q[j], c1, c1, c2); tri(P[k], Q[j], Q[k], c1, c2, c2); } }
      const [P, c1] = V[V.length - 1]; for (let k = 0; k < K; k++) tri(P[k], P[(k + 1) % K], U, c1, c1, t);
      st.bloki++;
    }, prosto = (nr, r) => nr.dd > 6.9 + r * 1.35;
    for (let s = T.startS + 3150; s < T.len - 8; s += 4.5) for (const side of [-1, 1]) {
      const i = T.idx(s), H = plH(T.px[i], T.pz[i], side > 0 ? 12011 : 12012), bar = side > 0 ? T.br[i] : T.bl[i], o = bar + 3.2 + Math.pow(H(), 1.25) * 27, x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o, y = pkGround(x, z), sl = pkSlope(x, z);
      const k = pkCover(x, z, y, 1 / Math.hypot(1, sl))[0] * sstep(1.0, 0.7, sl) * sstep(0.28, 0.5, PK.n4(x * 1.3 + 40, z * 1.3) * 0.7 + H() * 0.3); if (H() > k * 2.2 * nz) continue;
      const c0 = plK(H() < 0.5 ? [0.69, 0.56, 0.5] : [0.64, 0.57, 0.53], 1), n = 6 + Math.floor(H() * 9 * nz), R0 = 0.5 + (0.25 + H() * 0.75) * sstep(3, 12, o - bar); let any = 0, sred = 0;
      for (let q = 0; q < n; q++) { const a = H() * TAU, d = q ? R0 * (0.9 + Math.sqrt(q) * (0.6 + H() * 0.9)) : 0, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d, r = q ? R0 * (0.32 + 0.5 * H() * H()) : R0, Hb = plH(X, Z, 12013);
        const nr = pkNear(X, Z); if (nr.dd < 2.4 + r || excluded(X, Z) || plHrib(X, Z, 3) || Math.min(...pkGCol(X, Z)) > 0.66) continue; (prosto(nr, r) ? balvan : blok)(X, Z, r, c0, Hb); any = 1; if (!q) sred = 1; }
      if (sred) plSenca(x, z, R0 * 2.1, 40);   // (the shade belongs to the big middle block: none where it was left out)
      if (any) st.polja++;
    }
    // (P18) the block field itself: from about 385 m of height (4200 m above the sea) up, where the satellite's land cover (ESA WorldCover) has bare ground to both sides, the blocks lie in broad patches, large and small together
    for (let s = T.startS + 5000; s < T.len - 6; s += 4) for (const side of [-1, 1]) {
      const i = T.idx(s), H = plH(T.px[i], T.pz[i], side > 0 ? 12021 : 12022), o = (side > 0 ? T.br[i] : T.bl[i]) + 8 + Math.pow(H(), 1.15) * 26, x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o, y = pkGround(x, z), sl = pkSlope(x, z);
      if (H() > pkCover(x, z, y, 1 / Math.hypot(1, sl))[0] * sstep(1.05, 0.75, sl) * sstep(386, 412, y) * sstep(0.3, 0.52, PK.n4(x * 0.8 + 11, z * 0.8) * 0.75 + H() * 0.25) * 1.5 * nz) continue;
      const c0 = H() < 0.45 ? [0.67, 0.575, 0.525] : [0.63, 0.575, 0.545], n = 6 + Math.floor(H() * 7 * nz), R0 = 0.5 + H() * H() * 0.85; let any = 0;
      for (let q = 0; q < n; q++) { const a = H() * TAU, d = q ? R0 * (0.95 + Math.sqrt(q) * (0.55 + H() * 0.8)) : 0, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d, r = q ? R0 * (0.26 + 0.62 * H() * H()) : R0, Hb = plH(X, Z, 12023), nr = pkNear(X, Z);
        if (!prosto(nr, r) || excluded(X, Z) || plHrib(X, Z, 3) || Math.min(...pkGCol(X, Z)) > 0.66) continue; balvan(X, Z, r, c0, Hb); any = 1; if (!q) plSenca(x, z, R0 * 2.1, 40); }
      if (any) st.polja++;
    }
    return st;
  }
  World.ext.pikesListje = { zivo: () => !!PL, krosnja: (x, y, z, rh, rv, sz, col, n, H) => plRogl(PL.a.get(x, z), 2, x, y, z, rh * 1.08, rv * 0.95, sz * 1.12, col, n, H, 0, n > 12 ? 4 : 3, 0.62), H: plH, slep: plSlep };   // (for the ponderosa pines, js/world-pikesg.js)
  function pkCrown(g, x, y, z, rh, rv, col, H, n, sn) {   // (near the road on Pikes Peak) a crown of n overlapping tufts round (x, y, z), each its own size and shade; the light falls on them as on one crown (normals from its middle); past 15 m from the road fewer tufts; on aspens (n 8) and there each of 4 sides, not 5
    const near = pkBliz(x, z), K = near && n > 8 ? 5 : 4; if (!near) n = Math.round(n * 0.7);
    for (let i = 0; i < n; i++) {
      const u = (i + 0.5) / n, el = 1 - 2 * u, ro = Math.sqrt(1 - el * el), a = i * 2.39996 + H() * 0.9, d = 0.52 + H() * 0.26;
      const cx = x + Math.cos(a) * ro * rh * d, cy = y + el * rv * 0.68, cz = z + Math.sin(a) * ro * rh * d, r = rh * (0.33 + H() * 0.18) * (n > 8 ? 1 : 1.3), rt = Math.min(r * 1.05, rv * 0.5), v = 0.84 + H() * 0.3 + el * 0.1, c = [col[0] * v, col[1] * v, col[2] * v];
      const nr = (p) => { const X = (p[0] - x) / rh, Y = (p[1] - y) / rv + 0.25, Z = (p[2] - z) / rh, l = Math.hypot(X, Y, Z) || 1; return [X / l, Y / l, Z / l]; };
      const ct = [lerp(c[0] * 1.25, 0.9, sn), lerp(c[1] * 1.25, 0.93, sn), lerp(c[2] * 1.25, 0.98, sn)], cb = [c[0] * 0.52, c[1] * 0.52, c[2] * 0.52], A = H() * TAU, inn = [cx, cy, cz];
      const T1 = [cx + (H() - 0.5) * r * 0.5, cy + rt, cz + (H() - 0.5) * r * 0.5], B1 = [cx, cy - rt * 0.8, cz], ps = [];
      for (let k = 0; k < K; k++) { const e = A + k / K * TAU, w = r * (0.78 + H() * 0.44); ps.push([cx + Math.cos(e) * w, cy + (H() - 0.5) * rt * 0.7, cz + Math.sin(e) * w]); }
      for (let k = 0; k < K; k++) { const p = ps[k], q = ps[(k + 1) % K]; g.triON(p, T1, q, nr(p), nr(T1), nr(q), inn, c, ct, c); g.triON(p, q, B1, nr(p), nr(q), nr(B1), inn, c, c, cb); }
    }
  }
  // nothing solid (a trunk, a pole, a post) stands within PKCLR_R of the line where a car drives up a hill (def.hillAt); set by the build below
  const PKCLR_R = 2.7; let PKCLR = null;
  // (P11, js/trki/predmeti.js) the trees a car can reach (within PK_DOSEG of the road's middle, as REACH of tools/pikes-ovire.mjs) are known to the race: a thick trunk is a solid
  // post (World.trdno: 0.012 of its height across the radius, 0.12-0.45 m, as tools/trki/ovire.js measures them), a young tree with a stem up to 10 cm a piece of the scenery
  // that a car knocks down (World.kulisa: its own vertices move with it). Krummholz is old and stout for its height (OCENA: a stem of 0.05 of its height). No draws from R.
  const PK_DOSEG = 27;   // (P22: a car's middle goes up to 20 m from the asphalt's edge)
   let PKOUT = null, PKKOS = [];
  // The cards of a knockable tree ([item, chunk, first vertex, end vertex]) are written down only when the chunks are finished: plNizko removes the cards that
  // would hide the road's limit and lowers others, in place and in order. pkKosPrej keeps the chunks' positions as they were, pkKosPotem walks both in step
  // (a kept card has the x and z it had) and gives each tree the run that is left of its cards.
  const pkKosPrej = () => { const M = new Map(); for (const q of PKKOS) if (!M.has(q[1])) M.set(q[1], q[1].P.slice()); return M; };
  const pkKosPotem = (M) => { const N = new Map();
    for (const [g, P0] of M) { const P = g.P, nk = P0.length / 18, nov = new Int32Array(nk + 1); let w = 0;
      for (let c = 0; c < nk; c++) { nov[c] = w; let ista = w * 3 + 18 <= P.length; for (let k = 0; ista && k < 18; k += 3) ista = P[w * 3 + k] === P0[c * 18 + k] && P[w * 3 + k + 2] === P0[c * 18 + k + 2]; if (ista) w += 6; }
      nov[nk] = w; N.set(g, nov); }
    for (const [it, g, v0, v1] of PKKOS) { const nov = N.get(g), a = nov[v0 / 6], e = nov[Math.min(v1 / 6, nov.length - 1)], P = g.P; kos(it, g, a, e); }
    PKKOS = []; };
  const pkOb = (x, z) => { if (!PKOUT || typeof TRKI_PREDMETI === 'undefined') return -1; const a = Object.assign({}, PKN), b = Object.assign({}, PKNM), q = pkNear(x, z), r = q.i >= 0 && q.d < PK_DOSEG && !(PKCLR && PKCLR(x, z)) ? q.i : -1; Object.assign(PKN, a); Object.assign(PKNM, b); return r; };
  const pkDeblo = (x, z, r) => { if (pkOb(x, z) >= 0) trdno(PKOUT, x, z, r, 1); };
  // a board, a banner or a sign within a car's reach falls when a car breaks its posts (P11): what fn draws into the chunks G, and its text meanwhile (PKTAB), is one piece
  let PKTAB = null;
  const pkTabla = (x, y, z, fx, fz, W, G, fn) => { const i = pkOb(x, z); if (i < 0) return fn();
    const it = kulisa(PKOUT, W < 1.5 ? 'tabla_1' : W < 3.6 ? 'tabla_2' : 'tabla_4', x, y, z, Math.atan2(fz, fx), i), n = G.map(g => g.P.length / 3);
    PKTAB = it; try { fn(); } finally { PKTAB = null; } G.forEach((g, q) => kos(it, g, n[q])); };
  function pkPine(g, x, y, z, h, col, R, far, sp) {
    const i = far ? -1 : pkOb(x, z), kind = i >= 0 ? TRKI_PREDMETI.drevesce(h, sp === 5 ? 0.05 * h : 0) : null;
    if (!kind) { if (i >= 0) trdno(PKOUT, x, z, clamp(0.012 * h, 0.12, 0.45), 1); return pkPine0(g, x, y, z, h, col, R, far, sp); }
    const it = kulisa(PKOUT, kind, x, y, z, 0, i), b = PL ? PL.a.get(x, z) : null, n0 = g.P.length / 3, n1 = b ? b.P.length / 3 : 0;
    pkPine0(g, x, y, z, h, col, R, far, sp); kos(it, g, n0); if (b && b.P.length / 3 > n1) PKKOS.push([it, b, n1, b.P.length / 3]);
  }
  function pkPine0(g, x, y, z, h, col, R, far, sp) {   // dark conifer: thin trunk (not on the far ones) + three stacked tiers (51-60 vertices); far 2: two tiers (33 vertices), 3: one cone (the same draws from R)
    const hid = PKCLR && !far && PKCLR(x, z); if (hid) g = new GB();   // (not drawn there; its draws from R are made as before)
    // sp (species; always the same 4 draws from R, the rest hashed from where it stands): 1 Engelmann spruce (narrow, pointed, dark blue-green), 2 Douglas fir (fuller),
    // 3 limber pine (rounder, lighter), 4 a dead grey snag, 5 krummholz (wind-stunted flag tree at the treeline: the branches stream east, away from the west wind)
    // snow on the branches: each tier's tip takes an up-leaning normal (the season code takes it for ground: deep snow on the tips in winter, a dusting lower down); towards the
    // treeline some old snow lies on the tips all year (hashed per tree: no draws from R, every tree stays as it was)
    const hq = (((Math.round(x * 7) * 2654435761) ^ (Math.round(z * 7) * 40503)) >>> 0) % 1000 / 1000, tlp = pkTreeline(x, z), sn = sstep(tlp - 45, tlp + 5, y) * (0.2 + 0.55 * hq);
    const snw = (c, k) => sn > 0 ? [lerp(c[0], 0.9, sn * k), lerp(c[1], 0.93, sn * k), lerp(c[2], 0.98, sn * k)] : c;
    const tier = (g, cx, cy, cz, r, hh, sides, c0, cT, rot) => {   // a tier (as cone(), flat shaded) with the snowy tip
      if (hh <= 0 || sides < 4) return cone(g, cx, cy, cz, r, hh, sides, c0, cT, rot);   // (trunks, the undersides: as they were)
      const apex = [cx, cy + hh, cz], inn = [cx, cy + hh * 0.3, cz], L = Math.hypot(r, hh) || 1, ny = r / L, nh = hh / L, ct = snw(cT || c0, 1), cb = snw(c0, 0.2);
      for (let i = 0; i < sides; i++) { const a0 = rot + i / sides * TAU, a1 = rot + (i + 1) / sides * TAU, am = (a0 + a1) / 2, cx1 = Math.cos(am) * nh, cz1 = Math.sin(am) * nh, l = Math.hypot(cx1 * 0.45, 0.9, cz1 * 0.45), fn = [cx1, ny, cz1];
        g.triON([cx + Math.cos(a0) * r, cy, cz + Math.sin(a0) * r], apex, [cx + Math.cos(a1) * r, cy, cz + Math.sin(a1) * r], fn, [cx1 * 0.45 / l, 0.9 / l, cz1 * 0.45 / l], fn, inn, cb, ct, cb); }
    };
    // (Pikes Peak on asphalt, within 30 m of the road) a conifer of drooping boughs: whorls of 6-7 branches (beyond 15 m fewer), light tips and dark gaps between them, instead of three smooth cones
    const boughs = (rr, lo, n, c, H, ph) => {
      const top = y + h * 1.02, nb = pkBliz(x, z), m = (nb ? 6 : 5) + Math.floor(H() * (nb ? 2 : 1.4)); n = nb ? 5 : 4;
      for (let i = 0; i < n; i++) {
        const f = i / n, yb = y + h * (lo + (0.97 - lo) * Math.pow(f, 0.92)), rb = rr * (Math.pow(1 - f, 0.8) + 0.05) * (0.88 + H() * 0.24), ap = i === n - 1 ? top : Math.min(top, yb + h * (0.3 - 0.1 * f)), k = i > n - 3 ? m - 2 : m;
        const ox = (H() - 0.5) * rb * 0.16, oz = (H() - 0.5) * rb * 0.16, a0 = ph + H() * TAU, apex = [x, ap, z], v = 0.9 + H() * 0.2, cd = tnv(c, 0.5 * v), cm = tnv(c, 0.74 * v), cl = snw([c[0] * 1.42 * v, c[1] * 1.36 * v, c[2] * 1.22 * v], 1), ps = [];
        for (let q = 0; q < k * 2; q++) { const tip = !(q & 1), a = a0 + (q + (H() - 0.5) * 0.5) / (k * 2) * TAU, w = rb * (tip ? 0.86 + H() * 0.34 : 0.5 + H() * 0.14), cs = Math.cos(a), sn1 = Math.sin(a);
          ps.push([[x + ox + cs * w, yb + (tip ? -rb * (0.12 + H() * 0.2) : (ap - yb) * 0.2), z + oz + sn1 * w], tip ? [cs * 0.42, 0.9, sn1 * 0.42] : [cs * 0.86, 0.5, sn1 * 0.86], tip ? cl : cd]); }
        const inn = [x, yb + (ap - yb) * 0.3, z], mid = (yb + ap) / 2;
        for (let q = 0; q < k * 2; q++) { const p = ps[q], e = ps[(q + 1) % (k * 2)], am = a0 + (q + 0.5) / (k * 2) * TAU; g.triON(p[0], apex, e[0], p[1], [Math.cos(am) * 0.82, 0.57, Math.sin(am) * 0.82], e[1], inn, p[2], cm, e[2]); }
      }
    };
    const tnv = (c, k) => [c[0] * k, c[1] * k, c[2] * k], bgh = PK_REDKO && !far;
    if (sp) {
      const rot = R() * TAU, r0 = h * (0.24 + R() * 0.05), v1 = vary([1, 1, 1], R, 0.08), v2 = vary([1, 1, 1], R, 0.08), H = rng((Math.round(x * 10) * 73856093) ^ (Math.round(z * 10) * 19349663) ^ 4099);
      const tn = (c, a, b, d) => [c[0] * a, c[1] * b, c[2] * d], lit = (c) => [c[0] * 1.3, c[1] * 1.28, c[2] * 1.2], sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k], bark = [0.3, 0.21, 0.14];
      const spike = (b, rb, t, cb, ct, a0) => { const inn = [(b[0] * 2 + t[0]) / 3, (b[1] * 2 + t[1]) / 3, (b[2] * 2 + t[2]) / 3];   // 3-sided tapering piece from a ring round b to the point t
        for (let k = 0; k < 3; k++) { const e0 = a0 + k / 3 * TAU, e1 = e0 + TAU / 3; g.triO([b[0] + Math.cos(e0) * rb, b[1], b[2] + Math.sin(e0) * rb], t, [b[0] + Math.cos(e1) * rb, b[1], b[2] + Math.sin(e1) * rb], cb, inn, ct, cb); } };
      const flag = (p, ux, uz, L, w, hu, hd, c) => {   // a wind-streamed tuft: a spindle from just upwind of p to L downwind (8 faces), lit on top, dark below
        const A = [p[0] - ux * L * 0.12, p[1], p[2] - uz * L * 0.12], E = [p[0] + ux * L, p[1] - L * 0.1, p[2] + uz * L], q = [p[0] + ux * L * 0.35, p[1], p[2] + uz * L * 0.35];
        const r = [[q[0], q[1] + hu, q[2]], [q[0] - uz * w, q[1], q[2] + ux * w], [q[0], q[1] - hd, q[2]], [q[0] + uz * w, q[1], q[2] - ux * w]], cs = [snw(lit(c), 1), c, sh(c, 0.6), c];
        for (let k = 0; k < 4; k++) { const j = (k + 1) % 4; g.triO(A, r[k], r[j], sh(c, 0.85), q, cs[k], cs[j]); g.triO(E, r[j], r[k], sh(c, 0.9), q, cs[j], cs[k]); } };
      if (PL && sp !== 4) {   // (Pikes Peak: cards of needles, js above; only the trunks stay solid)
        if (hid) return;
        if (sp < 3) { if (!far) tier(g, x, y - 1, z, h * 0.029 + 0.12, h * 0.3 + 0.7, 3, [0.25, 0.2, 0.16], null, rot); if (sp === 1) plCon(x, y, z, h, r0 * 0.6, 0.05, tn(col, 0.8 * v1[0], 0.97 * v1[0], 1.24 * v1[0]), far, sn, 1);   // (krog 13: Engelmann spruce: a narrow spire, blue-green; green stays above blue, by which tools/pikes-hribi.mjs knows leaves)
          else plCon(x, y, z, h, r0 * 1.2, 0.1, tn(col, 1.06 * v1[0], 1.08 * v1[0], 0.82 * v1[0]), far, sn); return; }
        const b = (far > 1 ? PL.b : PL.a).get(x, z);
        if (sp === 3 && y < tlp - 24 && !PK_REDKO) { if (!far) plSenca(x, z, r0 * 1.2, 40); const n = far > 1 ? 5 : far ? 9 : pkBliz(x, z) ? 18 : 13, rr = r0 * 1.02; if (far < 2) tier(g, x, y - 1, z, h * 0.033 + 0.13, h * 0.75 + 0.7, 3, [0.28, 0.24, 0.2], null, rot); const cB = tn(col, 1.85 * v1[0], 1.62 * v1[0], 1.3 * v1[0]);
          if (far > 1) { plBall(b, 2, x, y + h * 0.62, z, rr, h * 0.37, rr, cB, n, H, sn * 0.6); return; }
          plRogl(b, 2, x, y + h * 0.6, z, rr * 1.12, h * 0.38, rr * (far ? 0.66 : 0.58), cB, 3 * Math.round(n / 3), H, sn * 0.6, far ? 3 : 4, 0.62); return; }   // (krog 18: limber pine: a broad, open crown of a few plumed limbs at different heights with sky between them; the same number of cards)
        if (sp === 3 && y < tlp - 24) { if (!far) plSenca(x, z, r0 * 1.2, 40); const n = far > 1 ? 5 : far ? 9 : pkBliz(x, z) ? 18 : 13, rr = r0 * 1.02; const dr = h * 0.03 + 0.1; if (!far && h > 3) plDeb(g, [[x, y - 1, z, dr * 1.5], [x, y + 0.28, z, dr], [x, y + h * 0.75 - 0.3, z, 0]], plH(x, z, 5527), [0.46, 0.42, 0.37], [0.33, 0.295, 0.255], 0.3); else if (far < 2) tier(g, x, y - 1, z, h * 0.033 + 0.13, h * 0.75 + 0.7, 3, [0.28, 0.24, 0.2], null, rot); const cB = tn(col, 1.85 * v1[0], 1.62 * v1[0], 1.3 * v1[0]);
          plBor(b, x, y, z, h, rr, cB, n, H, sn * 0.6); return; }
        const wa = (H() - 0.5) * 0.6, ux = Math.cos(wa), uz = Math.sin(wa), c = tn(col, 0.95, 1.0, 1.08), hk = h * (0.5 + H() * 0.2), m = far > 1 ? 1 : 2;   // krummholz: a low mat and flags, all streaming away from the west wind (krog 12: also the limber pines of the last ~25 m of climb below the treeline: round crowns stood there on the open slope)
        if (PK_REDKO && far) {   // (P18, 5. krog) away from the road a hedge of low tops side by side, clipped by the wind: lowest to the west, higher in the lee; only every other one has sent up a flagged leader
          const n = far > 1 ? 4 : 8, lee = r0 * 1.45, flg = H() < 0.5, k0 = plK(c, 0.62), k1 = snw(plK(c, 1.5), 0.8), at = (px, pz) => clamp(pkGround(px, pz), y - 1.3, y + 1.3);
          for (let k = 0; k < n; k++) { const q = k / (n - 1), u = (q - 0.4) * 2 * lee + (H() - 0.5) * 0.5, v = (H() - 0.5) * r0 * 1.1, px = x + ux * u - uz * v, pz = z + uz * u + ux * v, hh = h * (0.12 + 0.2 * Math.pow(q, 0.7)) * (0.75 + 0.55 * H()) + 0.3, ww = hh * (0.8 + 0.5 * H()), az = wa + (k & 1 ? Math.PI / 2 : 0) + (H() - 0.5) * 0.9, ca = Math.cos(az), sa = Math.sin(az);
            plQ(b, 1, [px, at(px, pz) - 0.12, pz], [ca * ww, 0, sa * ww], [ux * hh * 0.18, hh, uz * hh * 0.18], [-ca * 0.86, 0.5, -sa * 0.86], [ca * 0.86, 0.5, sa * 0.86], plN(ca * 0.5, 0.85, sa * 0.5), plN(-ca * 0.5, 0.85, -sa * 0.5), k0, k0, k1, k1, H() < 0.5); }
          if (!flg) return;
          const tq = [x + ux * hk * 0.14, y + hk, z + uz * hk * 0.14]; if (far < 2) spike([x, y - 1, z], 0.08 + h * 0.016, tq, [0.26, 0.225, 0.19], [0.4, 0.365, 0.325], rot);
          for (let k = 0; k < m + 2; k++) { const f = 0.45 + 0.5 * k / (m + 1), L = r0 * (1.25 - 0.55 * f + H() * 0.4), w = L * 0.36, rl = (k & 1 ? 1 : -1) * (0.5 + H() * 0.4), cw = Math.cos(rl), sw = Math.sin(rl), nn = [ux * 0.2, 0.92, uz * 0.2], ct = snw(plK(c, 1.6), 0.8), cb = plK(c, 0.7); plQ(b, 0, [x + ux * hk * 0.14 * f, y + hk * f, z + uz * hk * 0.14 * f], [-uz * w * cw, w * sw, ux * w * cw], [ux * L, -L * 0.1, uz * L], nn, nn, nn, nn, cb, cb, ct, ct, H() < 0.5); }
          return; }
        plBall(b, 2, x + ux * r0 * 0.7, y + 0.2 + h * 0.05, z + uz * r0 * 0.7, r0 * 1.5, 0.5 + h * 0.1, r0 * 0.75, c, far > 1 ? 4 : 8, H, sn * 0.8);
        const tp = [x + ux * hk * 0.14, y + hk, z + uz * hk * 0.14]; if (far < 2) spike([x, y - 1, z], 0.1 + h * 0.02, tp, [0.26, 0.225, 0.19], [0.4, 0.365, 0.325], rot);
        for (let k = 0; k < m + 2; k++) { const f = 0.42 + 0.5 * k / (m + 1), L = r0 * (1.5 - 0.5 * f + H() * 0.5), w = L * 0.42, rl = (k & 1 ? 1 : -1) * (0.5 + H() * 0.4), cw = Math.cos(rl), sw = Math.sin(rl), nn = [ux * 0.2, 0.92, uz * 0.2], ct = snw(plK(c, 1.7), 0.8), cb = plK(c, 0.7); plQ(b, 0, [x + ux * (hk * 0.14 * f - L * 0.1), y + hk * f, z + uz * (hk * 0.14 * f - L * 0.1)], [-uz * w * cw, w * sw, ux * w * cw], [ux * L, -L * 0.08, uz * L], nn, nn, nn, nn, cb, cb, ct, ct, H() < 0.5); }
        return;
      }
      if (sp === 1) {   // Engelmann spruce
        const c = tn(col, 0.78, 0.9, 1.22), rr = r0 * 0.66;
        if (far === 3) { tier(g, x, y + h * 0.1, z, rr * 0.95, h * 0.9, 6, c, lit(c), rot); return; }
        if (far === 2) { tier(g, x, y + h * 0.1, z, rr, h * 0.5, 6, c, lit(c), rot); tier(g, x, y + h * 0.4, z, rr * 0.62, h * 0.6, 5, tn(c, v1[0], v1[0], v1[0]), lit(c), rot + 0.5); return; }
        if (!far) tier(g, x, y - 0.3, z, h * 0.025 + 0.1, h * 0.3, 3, bark, null, rot);
        if (bgh) { boughs(rr * 1.12, 0.07, 6, sh(c, v1[0]), H, rot); return; }
        tier(g, x, y + h * 0.08, z, rr, h * 0.38, 6, c, lit(c), rot);
        tier(g, x, y + h * 0.3, z, rr * 0.78, h * 0.36, 6, sh(c, v1[0]), lit(c), rot + 0.5);
        tier(g, x, y + h * 0.5, z, rr * 0.52, h * 0.5, 5, sh(c, v2[0]), lit(c), rot + 1); return;
      }
      if (sp === 2) {   // Douglas fir
        const c = tn(col, 1.06, 1.08, 0.8), rr = r0 * 1.14;
        if (far === 3) { tier(g, x, y + h * 0.12, z, rr * 0.92, h * 0.88, 6, c, lit(c), rot); return; }
        if (far === 2) { tier(g, x, y + h * 0.12, z, rr, h * 0.48, 6, c, lit(c), rot); tier(g, x, y + h * 0.4, z, rr * 0.68, h * 0.6, 6, sh(c, v1[0]), lit(c), rot + 0.5); return; }
        if (!far) tier(g, x, y - 0.3, z, h * 0.03 + 0.14, h * 0.3, 3, bark, null, rot);
        if (bgh) { boughs(rr * 1.05, 0.11, 6, sh(c, v1[0]), H, rot); return; }
        tier(g, x, y + h * 0.1, z, rr, h * 0.44, 6, sh(c, 0.92), lit(c), rot);
        tier(g, x, y + h * 0.34, z, rr * 0.8, h * 0.4, 6, sh(c, v1[0]), lit(c), rot + 0.5);
        tier(g, x, y + h * 0.56, z, rr * 0.54, h * 0.44, 5, sh(c, v2[0] * 1.04), lit(c), rot + 1); return;
      }
      if (sp === 3) {   // limber pine: a rounded, lighter crown on a longer bare trunk (a bicone), often a side lobe
        const c = tn(col, 1.45, 1.22, 1.15), rr = r0 * 1.02, yc = y + h * 0.5;
        if (bgh) { tier(g, x, y - 0.3, z, h * 0.03 + 0.12, h * 0.75, 3, [0.36, 0.3, 0.24], null, rot); pkCrown(g, x, y + h * 0.62, z, rr * 1.02, h * 0.36, c, H, 11, sn); return; }
        tier(g, x, yc, z, rr, h * 0.48, 6, sh(c, v1[0]), lit(c), rot);
        if (far === 3) return;
        tier(g, x, yc, z, rr, -h * 0.26, 6, sh(c, 0.72), null, rot);
        if (far) return;
        tier(g, x, y - 0.3, z, h * 0.03 + 0.12, h * 0.55, 3, [0.36, 0.3, 0.24], null, rot);
        const a = H() * TAU, o = rr * 0.75, lx = x + Math.cos(a) * o, lz = z + Math.sin(a) * o, ly = y + h * (0.32 + H() * 0.12);
        tier(g, lx, ly, lz, rr * 0.55, h * 0.26, 4, sh(c, v2[0]), lit(c), rot + 0.3); tier(g, lx, ly, lz, rr * 0.55, -h * 0.12, 4, sh(c, 0.7), null, rot + 0.3); return;
      }
      if (sp === 4) {   // a dead snag: a bare grey trunk, a broken top, a few stubs
        const c = vary(PL ? [0.42, 0.395, 0.365] : [0.62, 0.6, 0.57], H, 0.16), cf = sh(c, 0.62), hh = h * (0.7 + H() * 0.35), rb = h * 0.028 + 0.12, a0 = H() * TAU;
        if (PK_REDKO && far < 2 && hh > 4.4) {   // (P18, 5. krog) bare silver wood: the trunk a little bent, a splintered top, short dead limbs left all the way up
          const lx = (H() - 0.5) * hh * 0.1, lz = (H() - 0.5) * hh * 0.1, pt = (f) => [x + lx * f * f, y + hh * f, z + lz * f * f], f1 = Math.max(3.1 / hh, 0.5), p1 = pt(f1), p2 = pt(0.96), p3 = pt(1);
          plDeb(g, [[x, y - 1, z, rb * 0.95], [x, y + 0.28, z, rb * 0.74], [p1[0], p1[1], p1[2], rb * 0.5], [p2[0], p2[1], p2[2], rb * 0.24], [p3[0] + rb * 0.15, p3[1] + rb, p3[2], 0]], H, [1.0, 0.96, 0.9], [0.8, 0.73, 0.65], 0.7);
          for (let k = 0, m = far ? 8 : 18; k < m; k++) { const f = lerp(3.3 / hh, 0.95, (k + H() * 0.8) / m), a = a0 + k * 2.4 + H(), L = 0.4 + hh * 0.26 * Math.pow(1 - f, 0.7) * (0.3 + 0.7 * H()), p = pt(f), v = sh(c, 1.3 + H() * 0.5); spike(p, rb * (0.3 - 0.12 * f), [p[0] + Math.cos(a) * L, p[1] + L * (H() * 0.6 - 0.38), p[2] + Math.sin(a) * L], v, v, a); }
          return; }
        spike([x, y - (PL ? 1 : 0.3), z], rb, [x + (H() - 0.5) * 0.4, y + hh, z + (H() - 0.5) * 0.4], cf, sh(c, 1.15), a0);
        if (far > 1) return;
        for (let k = 0; k < 3; k++) { const f = 0.35 + k * 0.2 + H() * 0.08, a = a0 + k * 2.2 + H(), L = h * (0.14 - k * 0.03);
          spike([x, y + hh * f, z], rb * (0.5 - k * 0.1), [x + Math.cos(a) * L, y + hh * f + L * 0.35, z + Math.sin(a) * L], sh(c, 0.8), c, a); }
        return;
      }
      // krummholz: a short trunk leaning downwind, a low mat and one or two flags streaming east (x+), away from the west wind
      const wa = (H() - 0.5) * 0.6, ux = Math.cos(wa), uz = Math.sin(wa), c = tn(col, 0.95, 1.0, 1.08), hk = h * (0.5 + H() * 0.2);
      flag([x - ux * r0 * 0.2, y + 0.15, z - uz * r0 * 0.2], ux, uz, r0 * 2.4, r0 * 0.9, 0.45 + h * 0.07, 0.2, sh(c, v1[0] * 0.9));
      if (far === 3) return;
      const tp = [x + ux * hk * 0.14, y + hk, z + uz * hk * 0.14];
      flag([tp[0], tp[1] - hk * 0.12, tp[2]], ux, uz, r0 * (1.2 + H() * 0.5), r0 * 0.35, r0 * 0.28, r0 * 0.18, sh(c, v2[0]));
      if (far === 2) return;
      spike([x, y - 0.3, z], 0.1 + h * 0.02, tp, [0.36, 0.3, 0.25], [0.52, 0.46, 0.4], rot);
      if (H() < 0.6) { const f = 0.45 + H() * 0.15; flag([x + ux * hk * 0.14 * f, y + hk * f, z + uz * hk * 0.14 * f], ux, uz, r0 * (1.0 + H() * 0.5), r0 * 0.3, r0 * 0.24, r0 * 0.16, sh(c, v1[0] * 1.05)); }
      return;
    }
    const rot = R() * TAU, rr = h * (0.24 + R() * 0.05), ct = [col[0] * 1.3, col[1] * 1.28, col[2] * 1.2];
    if (PL) { const q = vary(col, R, 0.08); vary(col, R, 0.08); if (hid) return; if (!far) tier(g, x, y - 1, z, h * 0.033 + 0.13, h * 0.3 + 0.7, 3, [0.25, 0.2, 0.16], null, rot); plCon(x, y, z, h, rr * 1.05, 0.1, q, far, sn); return; }
    if (far === 3) { tier(g, x, y + h * 0.13, z, rr * 0.9, h * 0.87, 6, col, ct, rot); vary(col, R, 0.08); vary(col, R, 0.08); return; }   // (3: one cone, 18 vertices, deep in the haze)
    if (far === 2) { tier(g, x, y + h * 0.13, z, rr, h * 0.47, 6, col, ct, rot); tier(g, x, y + h * 0.42, z, rr * 0.64, h * 0.58, 5, vary(col, R, 0.08), ct, rot + 0.5); vary(col, R, 0.08); return; }
    if (!far) tier(g, x, y - 0.3, z, h * 0.03 + 0.12, h * 0.3, 3, [0.3, 0.21, 0.14], null, rot);
    if (bgh) { vary(col, R, 0.08); vary(col, R, 0.08); boughs(rr, 0.12, 6, col, rng((Math.round(x * 10) * 73856093) ^ (Math.round(z * 10) * 19349663) ^ 4099), rot); return; }
    tier(g, x, y + h * 0.13, z, rr, h * 0.42, 6, col, ct, rot);
    tier(g, x, y + h * 0.37, z, rr * 0.76, h * 0.38, 6, vary(col, R, 0.08), ct, rot + 0.5);
    tier(g, x, y + h * 0.59, z, rr * 0.5, h * 0.41, 5, vary(col, R, 0.08), ct, rot + 1);
  }
  function pkForest(scen, R, dens, excluded, flat) {   // conifer forest below the treeline, on a jittered grid over the corridor tiles; far from the road (flat(x, z): a GB that casts no shadow) simpler
    const G = PK.G, P = PK, step = 6.6 / Math.sqrt(dens), L = PKT * PKC, maxT = Math.round(15500 * dens);
    const pineCs = [[0.09, 0.2, 0.11], [0.11, 0.24, 0.12], [0.08, 0.18, 0.1], [0.13, 0.26, 0.14], [0.1, 0.22, 0.14]].map(pkLT);   // (pkLT: Realizem G)
    // species on their own stream (R keeps its sequence, so every tree stands where it did): quaking aspen groves low down, bristlecone pines at the treeline
    const A = rng(9404), grove = valueNoise2(9405, 170), S = rng(9421);   // (S: the conifer species, heights of the young ones)
    const aspC = PK_LEPO ? [[0.3, 0.42, 0.18], [0.27, 0.39, 0.16], [0.33, 0.44, 0.2]] : [[0.4, 0.54, 0.2], [0.36, 0.5, 0.17], [0.46, 0.57, 0.23]].map(pkLT), gold = PK_LEPO ? [0.37, 0.47, 0.21] : [0.82, 0.64, 0.16], barkA = [0.84, 0.84, 0.78], knotA = [0.3, 0.29, 0.27];
    const barkB = [0.74, 0.7, 0.64], footB = [0.46, 0.4, 0.34], snagB = [0.8, 0.78, 0.74], needB = [[0.11, 0.19, 0.16], [0.13, 0.22, 0.17], [0.1, 0.17, 0.15]].map(pkLT);
    const sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
    const seg = (g, b, rb, t, rt, a0, a1, cb, ct) => {   // 3-sided trunk piece from ring b to ring t (a1 - a0: twist)
      const inn = [(b[0] + t[0]) / 2, (b[1] + t[1]) / 2, (b[2] + t[2]) / 2];
      for (let k = 0; k < 3; k++) { const p = (c, r, a) => [c[0] + Math.cos(a) * r, c[1], c[2] + Math.sin(a) * r], e0 = k / 3 * TAU, e1 = (k + 1) / 3 * TAU;
        g.quadO(p(b, rb, a0 + e0), p(t, rt, a1 + e0), p(t, rt, a1 + e1), p(b, rb, a0 + e1), cb, inn, null, [cb, ct, ct, cb]); }
    };
    const spike = (g, b, rb, t, a0, cb, ct) => { const inn = [(b[0] * 2 + t[0]) / 3, (b[1] * 2 + t[1]) / 3, (b[2] * 2 + t[2]) / 3];   // 3-sided tapering tip (leans towards t)
      for (let k = 0; k < 3; k++) { const e0 = a0 + k / 3 * TAU, e1 = a0 + (k + 1) / 3 * TAU; g.triO([b[0] + Math.cos(e0) * rb, b[1], b[2] + Math.sin(e0) * rb], t, [b[0] + Math.cos(e1) * rb, b[1], b[2] + Math.sin(e1) * rb], cb, inn, ct, cb); } };
    const blob = (g, x, y, z, r, up, dn, n, col) => {   // rounded crown / needle tuft: a jittered ring with a top and a bottom point (2n faces), lit on top, dark below
      if (PL && g.P) { plBall(PL.a.get(x, z), 2, x, y, z, r * 1.15, r * up * 1.1, r * 0.95, [col[0] * 1.15, col[1] * 1.5, col[2] * 0.95], 5, plH(x, z, 5173), 0); g = { triO() {}, triON() {} }; }   // (the bristlecones' tufts)
      const a0 = A() * TAU, ps = [], top = [x, y + r * up, z], bot = [x, y - r * dn, z], inn = [x, y, z], cb = sh(col, 0.62), tl = pkTreeline(x, z), sn = sstep(tl - 40, tl + 10, y) * (0.3 + 0.4 * (((Math.round(x * 9) * 73856093) ^ (Math.round(z * 9) * 19349663)) >>> 0) % 997 / 997);
      const ct = [lerp(col[0] * 1.25, 0.9, sn), lerp(col[1] * 1.25, 0.93, sn), lerp(col[2] * 1.25, 0.98, sn)];   // (the top: old snow on the tufts at the treeline; its normal leans up, so winter puts snow there)
      for (let k = 0; k < n; k++) { const a = a0 + k / n * TAU, rr = r * (0.8 + A() * 0.35); ps.push([x + Math.cos(a) * rr, y + (A() - 0.5) * r * 0.3, z + Math.sin(a) * rr]); }
      for (let k = 0; k < n; k++) { const p = ps[k], q = ps[(k + 1) % n], mx = (p[0] + q[0]) / 2 - x, mz = (p[2] + q[2]) / 2 - z, ml = Math.hypot(mx, mz) || 1, lq = Math.hypot(up, 1), fn = [mx / ml * up / lq, 1 / lq, mz / ml * up / lq];
        g.triON(p, top, q, fn, [mx / ml * 0.35, 0.94, mz / ml * 0.35], fn, inn, col, ct, col); g.triO(p, q, bot, col, inn, col, cb); }
    };
    const ball = (g, x, y, z, r, sy, col) => {   // rounder crown: two staggered 4-rings between a top and a bottom point (16 faces)
      const a0 = A() * TAU, u = [], d = [], top = [x, y + r * sy, z], bot = [x, y - r * sy * 0.8, z], inn = [x, y, z], ct = sh(col, 1.18), cb = sh(col, 0.66);
      for (let k = 0; k < 4; k++) { const a = a0 + k / 4 * TAU, b = a + TAU / 8, ru = r * (0.75 + A() * 0.2), rd = r * (0.92 + A() * 0.2);
        u.push([x + Math.cos(a) * ru, y + r * sy * 0.45, z + Math.sin(a) * ru]); d.push([x + Math.cos(b) * rd, y - r * sy * 0.15, z + Math.sin(b) * rd]); }
      for (let k = 0; k < 4; k++) { const k1 = (k + 1) % 4;
        g.triO(u[k], top, u[k1], ct, inn, ct, ct); g.triO(u[k], u[k1], d[k], col, inn, col, col); g.triO(u[k1], d[k1], d[k], col, inn, col, col); g.triO(d[k], d[k1], bot, col, inn, col, cb); }
    };
    const aspen = (g, x, y, z, h, far) => {   // quaking aspen: one slender whitish trunk (dark at the foot, a dark band where it enters the crown), a rounded crown, fresh green, some lighter (krog 17: not pkLT, which is measured on conifers and turned them yellow; golden only off Pikes Peak: its race is in late June), some with a second lobe
      const a0 = A() * TAU, rb = 0.1 + h * 0.012, gd = A() < 0.12, col = vary(gd ? gold : aspC[Math.floor(A() * 3)], A, 0.12);
      if (!far) spike(g, [x, y - (PL ? 1 : 0.3), z], rb, [x, y + h * 0.8, z], a0, PL ? [0.66, 0.655, 0.6] : knotA, barkA);
      if (PL) { const H = plH(x, z, 5171), b = (far > 1 ? PL.b : PL.a).get(x, z), nb = !far && pkBliz(x, z); { const c = PK_LEPO ? [col[0] * 0.86, col[1] * 0.8, col[2] * 0.92] : plK(col, 0.9); if (far > 1) plBall(b, 3, x, y + h * 0.7, z, h * 0.18, h * 0.3, h * 0.17, c, 5, H, 0); else plRogl(b, 3, x, y + h * 0.68, z, h * 0.2, h * 0.32, h * (nb ? 0.135 : 0.165), c, nb ? 20 : far ? 9 : 13, H, 0, nb ? 5 : far ? 3 : 4, 0.55); } g = { triO() {}, triON() {} }; }
      const nr = !PL && PK_REDKO && !far && pkBliz(x, z);   // (within 15 m of the road on Pikes Peak: the crown of tufts; the plain one goes into a dummy, so stream A keeps its place)
      if (nr) { const H = rng((Math.round(x * 10) * 73856093) ^ (Math.round(z * 10) * 19349663) ^ 5171); pkCrown(g, x, y + h * 0.7, z, h * 0.19, h * 0.3, col, H, 8, 0); g = { triO() {}, triON() {} }; }
      ball(g, x, y + h * 0.72, z, h * 0.16, 1.7, col);
      if (A() < 0.4) { const a = A() * TAU, o = h * 0.12; blob(g, x + Math.cos(a) * o, y + h * (0.52 + A() * 0.12), z + Math.sin(a) * o, h * 0.11, 1.3, 1.1, 4, vary(col, A, 0.1)); }
    };
    const bristle = (g, x, y, z, h) => {   // bristlecone pine: a short, leaning, twisted pale trunk (some dead snags), sparse dark blue-green tufts
      const la = A() * TAU, lx = Math.cos(la), lz = Math.sin(la), lean = 0.18 + A() * 0.3, rb = 0.22 + h * 0.03, a0 = A() * TAU, dead = A() < 0.22, bk = plK(vary(dead ? snagB : barkB, A, 0.1), PL ? 0.76 : 1);
      const m = [x + lx * h * 0.45 * lean, y + h * 0.45, z + lz * h * 0.45 * lean], ba = la + (A() - 0.5) * 2.4, t = [m[0] + Math.cos(ba) * h * 0.25, y + h * (dead ? 0.95 : 0.85), m[2] + Math.sin(ba) * h * 0.25];
      const dl = PL && g.P ? plDd(x, z) : 0, HD = dl > 8.5 ? plH(x, z, 5175) : null, sv = [0.4, 0.378, 0.348], lb = [0.25, 0.215, 0.18];   // (by the road the trunk keeps its corners: def.hills is measured from them)
      if (HD) { plSenca(x, z, h * 0.3, 40); plDeb(g, [[x - lx * 0.3, y - 1.1, z - lz * 0.3, rb * 1.3], [x + lx * h * 0.05 * lean, y + h * 0.1, z + lz * h * 0.05 * lean, rb * 1.02], [m[0], m[1], m[2], rb * 0.66], [t[0], t[1], t[2], 0]], HD, sv, lb, dead ? 0.94 : 0.6); }
      else { seg(g, [x, y - (PL ? 1.1 : 0.4), z], rb, m, rb * 0.6, a0, a0 + 0.9, PL ? plK(dead ? sv : lb, 0.7) : footB, PL ? plK(dead ? sv : lb, 1.1) : bk);
        spike(g, m, rb * 0.6, t, a0 + 0.9, PL ? plK(dead ? sv : lb, 1.1) : bk, PL ? sv : sh(bk, 1.08)); }
      const ab = ba + 2 + A(), br = [m[0] + Math.cos(ab) * h * 0.4, m[1] + h * 0.2, m[2] + Math.sin(ab) * h * 0.4];   // a side limb (bare on the snags)
      spike(g, [m[0], m[1] - h * 0.06, m[2]], rb * 0.35, br, a0, PL ? plK(dead ? sv : lb, 1.05) : bk, PL ? sv : sh(bk, 1.1));
      if (dead) return;
      const g1 = g, c = vary(needB[Math.floor(A() * 3)], A, 0.12), n = 2 + (A() < 0.5 ? 1 : 0), kr = PL ? 1.6 : 1, kn = PL ? 0.3 : 0;   // (kr, kn, krog 12: one ragged closed crown, its tufts bigger and drawn in to the trunk: apart they read as balls on sticks)
      if (PL && g1.P) { g = plSlep;   // (P18: dense tufts of needles round the ends of the limbs and up the trunk, each its own size, height and shade, with notches between them: four big cards balls closed into one smooth ball on a pole, flat pads read as a pot plant. Own draws: A keeps its sequence)
        const H = plH(x, z, 5174), b = PL.a.get(x, z), cc = [c[0] * 1.15, c[1] * 1.5, c[2] * 0.95], op = [m[0] - (br[0] - m[0]) * 0.6, m[1] + h * 0.1, m[2] - (br[2] - m[2]) * 0.6], sr = (q, w, f, u) => [lerp(q[0], w[0], f), lerp(q[1], w[1], f) + h * u, lerp(q[2], w[2], f)];
        for (const [q, r] of [[sr(m, t, 1, -0.02), 0.15], [sr(m, t, 0.55, 0.02), 0.2], [sr(m, br, 1, 0), 0.16], [sr(m, br, 0.5, 0.06), 0.18], [op, 0.17], [sr(m, op, 0.4, 0.02), 0.19]]) {
          const o = h * 0.1, rr = h * r * (0.8 + H() * 0.45); plBall(b, 2, q[0] + (H() - 0.5) * o, q[1] + (H() - 0.5) * o, q[2] + (H() - 0.5) * o, rr, rr * 0.8, rr * 0.66, plK(cc, 0.8 + H() * 0.35), 6, H, 0); } }
    blob(g, t[0], t[1] - h * 0.05 * (1 + kn), t[2], h * 0.15 * (PL ? 1.25 : 1), 1.2, 0.9, 4, c);   // (small tall tufts: wide flat ones read as umbrellas)
      blob(g, lerp(br[0], m[0], kn), lerp(br[1], m[1], kn), lerp(br[2], m[2], kn), h * 0.13 * kr, PL ? 0.8 : 1.1, 0.9, 4, vary(c, A, 0.1));
      blob(g, (m[0] + t[0]) / 2 + (t[0] - m[0]) * 0.2, (m[1] + t[1]) / 2, (m[2] + t[2]) / 2 + (t[2] - m[2]) * 0.2, h * 0.12 * kr, 1.1, 0.9, 4, vary(c, A, 0.1));
      if (n > 2) blob(g, (m[0] + br[0]) / 2, (m[1] + br[1]) / 2 + h * 0.04, (m[2] + br[2]) / 2, h * 0.11 * kr, 1.1, 0.9, 4, vary(c, A, 0.1));
    };
    let n = 0;
    grid: for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
      if (!G.on[tj * G.ntx + ti]) continue;
      const xa = G.x0 + ti * L, za = G.z0 + tj * L;
      for (let zz = za; zz < za + L - 0.01; zz += step) for (let xx = xa; xx < xa + L - 0.01; xx += step) {
        const x = xx + (R() - 0.5) * step * 0.9, z = zz + (R() - 0.5) * step * 0.9, r1 = R(), r2 = R();
        const hd = pkTG(P.td, x, z); if (hd > 205) continue;
        const y = pkGround(x, z), tl = pkTreeline(x, z); if (y > tl + 12) continue;
        const lx = (x - P.lk.x) / P.lk.rx, lz = (z - P.lk.z) / P.lk.rz; if (lx * lx + lz * lz < 1.3) continue;   // not in the reservoir
        let p = (0.35 + 0.6 * sstep(0.3, 0.62, P.n3(x * 1.3 + 100, z * 1.3))) * sstep(tl + 12, tl - 22, y);
        if (hd > 110) p *= 0.65;   // thinner far from the road (rarely in view)
        if (r1 > p) continue;
        const nn = pkNear(x, z); if (nn.i >= 0 && nn.dd < 3) continue;
        if (nn.i >= 0 && nn.dd < 8 && r2 < 0.2) continue;
        if (excluded(x, z) || pkSlope(x, z) > 0.95) continue;
        const hk = lerp(1, 0.45, sstep(tl - 45, tl + 8, y));   // stunted towards the treeline
        const h = (7.5 + R() * 6) * hk, col = vary(pineCs[Math.floor(R() * pineCs.length)], R, 0.14), far = hd > 140 ? 3 : hd > 80 ? 2 : nn.i < 0 || nn.dd > 30 ? 1 : 0, g = far > 1 ? flat(x, z) : scen.get(x, z);   // (beyond 80 m its shadow cannot reach the road's surroundings)
        const yp = far > 1 ? pkGroundS(x, z) : y;   // (on the far tiles' coarser mesh)
        const gv = grove(x, z), pa = y < 150 && y < tl - 35 ? (gv > 0.56 ? lerp(0.5, 0.82, sstep(0.56, 0.7, gv)) : 0.03) * sstep(150, 135, y) : 0;
        const pb = y > tl - 30 ? 0.5 * sstep(tl - 30, tl - 18, y) : 0, q = A();
        if (q < pa || q > 1 - pb) { R(); R(); R(); R();   // (the draws pkPine would have made)
          if (!far) pkDeblo(x, z, q < pa ? 0.14 : 0.25);   // (P11: a solid trunk)
          if (q < pa) aspen(g, x, yp, z, h * (0.62 + A() * 0.2), far); else bristle(g, x, yp, z, h * (0.75 + A() * 0.3)); }
        else {   // mixed conifers (own stream S): Douglas fir low down, Engelmann spruce and limber pine higher up, grey snags here and there, krummholz at the treeline
          const u = S(), rel = y - tl + 8 * P.n2(x * 2.3, z * 2.3), vis = PK_LEPO && (nn.i < 0 || nn.dd > 14) ? sstep(120, 150, y) : 0, sp = rel > -10 ? (u < 0.08 ? 4 : u < 0.2 ? 1 : 5) : u < 0.05 ? 4 : y < 120 ? (u < 0.5 ? 2 : u < 0.78 ? 1 : u < 0.9 ? 3 : 0) : u < 0.52 ? 1 : u < 0.76 ? 3 : u < 0.88 ? 2 : 0;
          const hs = (sp === 3 ? 0.82 : 1) * (S() < 0.14 ? 0.55 + S() * 0.2 : 1);   // (some young ones)
          const cv = sp === 1 || sp === 2 || sp === 0 ? col : vary(col, S, 0.12), sm = sp === 3 && u < 0.52 + 0.14 * vis;   // (krog 13: more spruce higher up, off the road's edge; the draws stay as they were, so no other tree moves)
          pkPine(g, x, yp, z, h * hs, sm ? col : cv, R, far, sm ? 1 : sp); }
        if (++n >= maxT) break grid;
      }
    }
    // a few bristlecones scattered just above the treeline on the rocky slopes beside the road
    for (let s = 20; s < T.len - 20; s += 6) for (const side of [-1, 1]) {
      const i = T.idx(s), tl0 = pkTreeline(T.px[i], T.pz[i]); if (T.hy[i] < tl0 - 25 || T.hy[i] > tl0 + 60 || A() > 0.3) continue;
      const o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 3 + Math.pow(A(), 1.4) * 38), x = T.px[i] + T.nx[i] * o + (A() - 0.5) * 4, z = T.pz[i] + T.nz[i] * o + (A() - 0.5) * 4;
      const y = pkGround(x, z), tl = pkTreeline(x, z); if (y < tl - 6 || y > tl + 35 - Math.abs(y - T.hy[i]) * 0.5) continue;
      if (pkNear(x, z).dd < 3 || excluded(x, z) || pkSlope(x, z) > 0.95) continue;
      bristle(scen.get(x, z), x, y, z, 2.6 + A() * 2.4); n++;
    }
    return n;
  }

  /* ---- real-course landmarks: the Halfway Picnic Grounds, the Glen Cove Inn, the Bottomless Pit overlook ----
     (K: the build's shared bits, see buildPikes; own random stream, so the rest of the scenery stays where it was) */
  function pkLandmarks(K) {
    const R = rng(9101), { scen, excl, sStart } = K, gy = pkGround, tb = K.txt(), W1 = [1, 1, 1], PI = Math.PI;
    const wood = [0.47, 0.32, 0.19], woodD = [0.31, 0.21, 0.13], stone = [0.55, 0.52, 0.48], stoneT = [0.6, 0.57, 0.52], gravC = PK_LEPO ? [0.52, 0.455, 0.39] : [0.33, 0.3, 0.26];   // (PK_LEPO: the crushed pink granite of the verges and the side roads)
    const carC = [[0.86, 0.86, 0.87], [0.55, 0.13, 0.11], [0.17, 0.25, 0.43], [0.29, 0.31, 0.3], [0.7, 0.62, 0.45], [0.2, 0.37, 0.31]];
    // local frame beyond the barrier at road s on 'side' (interpolated between the samples): at(u, v) -> [x, z], u along the road, v out from the barrier line;
    // dir(a): unit direction a rad from the road's heading towards +v, rot(a): the box rotation that lines a box's length up with it, P(u, v, y): a 3D point
    const fr = (s, side) => { const q = crAt(s), bar = side > 0 ? q.br : q.bl, tx = q.tx, tz = q.tz, ox = q.nx * side, oz = q.nz * side, x0 = q.px + ox * bar, z0 = q.pz + oz * bar;
      const dir = (a) => [tx * Math.cos(a || 0) + ox * Math.sin(a || 0), tz * Math.cos(a || 0) + oz * Math.sin(a || 0)], at = (u, v) => [x0 + tx * u + ox * v, z0 + tz * u + oz * v];
      return { at, dir, rot: (a) => { const d = dir(a); return Math.atan2(d[1], d[0]); }, P: (u, v, y) => { const p = at(u, v); return [p[0], y, p[1]]; } }; };
    const lowest = (F, u, v, a, b) => { let m = 1e9; for (const [p, q] of [[-a, -b], [a, -b], [a, b], [-a, b], [0, 0]]) { const [x, z] = F.at(u + p, v + q); m = Math.min(m, gy(x, z)); } return m; };   // lowest ground under a footprint (half sizes a along u, b along v)
    const clear = (F, u, v, a, b) => { for (const [p, q] of [[-a, -b], [a, -b], [a, b], [-a, b], [0, -b], [0, b], [-a, 0], [a, 0], [0, 0]]) { const [x, z] = F.at(u + p, v + q); if (pkNear(x, z).dd < 1.5 || K.excluded(x, z)) return false; } return true; };   // off the road and clear of the other scenery
    const bx = (F, u, v, y, su, sy, sv, col, top, a) => { const [x, z] = F.at(u, v); box(scen.get(x, z), x, y, z, su, sy, sv, F.rot(a), col, top, true); };   // box in the frame (su along the direction a, bottom at y), in its own chunk
    const quad = (a, b, c, d, col, inn) => scen.get(a[0], a[2]).quadO(a, b, c, d, col, inn);
    const ex = (F, u, v, r) => { const [x, z] = F.at(u, v); excl.push({ x, z, r }); };   // trees and later crowds keep off
    const guy = (F, u, v, a, y) => { const [x, z] = F.at(u, v), [fx, fz] = F.dir(a); crowdPut(K.CR, x, y == null ? gy(x, z) : y, z, fx, fz, { col: K.fans[Math.floor(R() * K.fans.length)] }, 1); };   // a visitor facing a
    const car = (F, u, v, a) => { const [x, z] = F.at(u, v); K.carPk(x, z, F.rot(a), vary(carC[Math.floor(R() * carC.length)], R, 0.15)); };
    const gravel = (side, s0, s1, v0, v1, col) => {   // gravel pull-out laid on the ground (2 m grid, 6 cm up); its outer ring takes the ground's own colour, so the edge fades out
      const nu = Math.max(2, Math.round((s1 - s0) / 2)), nv = Math.max(2, Math.round((v1 - v0) / 2)), V = [];
      for (let b = 0; b <= nv; b++) for (let a = 0; a <= nu; a++) { const [x, z] = fr(s0 + (s1 - s0) * a / nu, side).at(0, v0 + (v1 - v0) * b / nv), k = 0.93 + R() * 0.12, gc = pkGCol(x, z);
        V.push([[x, gy(x, z) + 0.06, z], a && b && a < nu && b < nv ? [col[0] * k, col[1] * k, col[2] * k] : [gc[0] * pkGMean, gc[1] * pkGMean, gc[2] * pkGMean], +(a && b && a < nu && b < nv)]); }
      for (let b = 0; b < nv; b++) for (let a = 0; a < nu; a++) { const p = V[b * (nu + 1) + a], q = V[b * (nu + 1) + a + 1], r = V[(b + 1) * (nu + 1) + a + 1], d = V[(b + 1) * (nu + 1) + a];
        if (PK_LEPO) pkKrpa(K, p[0], q[0], r[0], d[0], [p[1], q[1], r[1], d[1]], [p[2], q[2], r[2], d[2]]); else   // (in the ground's own grain, bare of needles and grass, not a flat dark polygon)
          K.noShadow(p[0][0], p[0][2]).quadUp(p[0], q[0], r[0], d[0], [p[1], q[1], r[1], d[1]]); }
    };
    const tq = (cx, cy, cz, fx, fz, W, H, r, tilt, rb) => {   // text board (bottom centre cx, cy, cz) facing (fx, fz), its top leaning back by tilt; r: atlas rect [x0, y0, x1, y1] (px) of the front, rb: of the back (else the front again, readable from behind)
      const ca = Math.cos(tilt || 0), sa = Math.sin(tilt || 0), ux = fz, uz = -fx, kx = -fx * H * sa, ky = H * ca, kz = -fz * H * sa;
      for (const f of [1, -1]) { const q = f > 0 || !rb ? r : rb, u0 = q[0] / 1024, u1 = q[2] / 1024, v1 = 1 - q[1] / 1024, v0 = 1 - q[3] / 1024, hw = W / 2 * f, ox = fx * ca * 0.03 * f, oy = sa * 0.03 * f, oz = fz * ca * 0.03 * f;
        const A = [cx + ox - ux * hw, cy + oy, cz + oz - uz * hw], B = [cx + ox + ux * hw, cy + oy, cz + oz + uz * hw], C = [B[0] + kx, B[1] + ky, B[2] + kz], D = [A[0] + kx, A[1] + ky, A[2] + kz];
        tb.quadO(A, B, C, D, W1, [cx + kx / 2 - fx * ca * f, cy + ky / 2 - sa * f, cz + kz / 2 - fz * ca * f], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); }
    };
    const sign = (F, u, v, a, W, H, r) => {   // brown sign facing a (rad from the road's heading; pi + ~0.35: the arriving cars, turned a little towards the road), leaning back so the high cameras read it; a short post under its bottom edge and a tall one behind its top edge at each end
      const [x, z] = F.at(u, v), [fx, fz] = F.dir(a), y = lowest(F, u, v, W / 2, 0.6), g = scen.get(x, z), tl = 0.6, h0 = 0.75, lx = H * Math.sin(tl) + 0.08, pc = [0.3, 0.2, 0.12];
      pkTabla(x, y, z, fx, fz, W, [g], () => { for (const o of [-W * 0.38, W * 0.38]) { const px = x + fz * o, pz = z - fx * o; box(g, px - fx * 0.08, y - 0.3, pz - fz * 0.08, 0.14, h0 + 0.3, 0.14, Math.atan2(fz, fx), pc, null, true); box(g, px - fx * lx, y - 0.3, pz - fz * lx, 0.14, h0 + H * Math.cos(tl) + 0.36, 0.14, Math.atan2(fz, fx), pc, null, true); }
      tq(x, y + h0, z, fx, fz, W, H, r, tl); }); ex(F, u, v, W / 2 + 1.5);
    };
    const table = (F, u, v, a, y, pod) => {   // wooden picnic table: top, two benches, two legs and a bench bearer at each end (2 m long; a: its heading from the road's; pod: it stands on a slab that wide)
      y = y == null ? lowest(F, u, v, 1, 0.8) - 0.04 : y; const c = vary(wood, R, 0.12), [x, z] = F.at(u, v);
      predmet(K.out, 'miza', x, y, z, F.rot(a), [c[0] / wood[0], c[1] / wood[1], c[2] / wood[2]], pod);   // (P11: loose on the ground, 80 kg: a car shoves it aside or breaks it up; its shape in js/trki/predmeti.js)
    };
    const pine = (F, u, v, h) => { const [x, z] = F.at(u, v); pkPine(scen.get(x, z), x, gy(x, z), z, h, vary(pkLT([0.1, 0.22, 0.12]), R, 0.14), R); };

    /* Halfway Picnic Grounds (in the pines, on the flatter side): the entry sign, a gravel pull-out with parked cars, picnic tables and grills, an open shelter */
    {
      const s0 = sStart + 1000, fl = (sd) => { const p = K.onSide(s0, sd, 14); return Math.abs(gy(p[0], p[1]) - T.hy[p[2]]); }, side = fl(1) <= fl(-1) ? 1 : -1, at = (d) => fr(s0 + d, side);
      sign(at(-30), 0, 3.1, PI + 0.35, 4.4, 1.1, [0, 0, 1024, 256]);
      gravel(side, s0 - 26, s0 - 4, 1.6, 8.4, gravC);
      for (const d of [-20.5, -17.3, -12.8]) { const F = at(d); if (clear(F, 0, 4.4, 1.1, 2.3)) car(F, 0, 4.4, PI / 2 + (R() - 0.5) * 0.12); }
      for (const [d, v, a] of [[2.5, 3.6, 0.25], [7.5, 6.9, -0.2], [0.4, 9.6, 0.1], [12.2, 3.3, -0.35], [-6, 12.2, 0.45]]) { const F = at(d); if (clear(F, 0, v, 1.3, 1.3)) table(F, 0, v, a); }
      for (const [d, v] of [[5.2, 2.3], [-2.6, 6.8]]) { const F = at(d), [x, z] = F.at(0, v); predmet(K.out, 'zar', x, gy(x, z), z, F.rot()); }   // pedestal grills (P11: a steel pipe in a small footing, it holds a slow car and breaks off under a fast one)
      { const F = at(-8), [x, z] = F.at(0, 2.3); predmet(K.out, 'kos_medved', x, gy(x, z), z, F.rot()); }   // bear-proof bin (P11: 150 kg of steel bolted to its pad)
      { const F = at(19), vs = 6.4;   // open shelter: concrete slab, six posts, eave beams, a shingle gable roof over two tables
        if (clear(F, 0, vs, 4.2, 2.9)) { const y = lowest(F, 0, vs, 3.7, 2.4), L = 7, D = 4.4, H = 2.45, [x, z] = F.at(0, vs);
          bx(F, 0, vs, y - 0.2, L + 0.5, 0.36, D + 0.5, [0.6, 0.59, 0.56]);
          for (const p of [-L / 2, 0, L / 2]) for (const q of [-D / 2, D / 2]) { const [px, pz] = F.at(p, vs + q); predmet(K.out, 'steber_les', px, y + 0.1, pz, F.rot(), null, 0.45); }   // (P11: 20 cm timber posts, each stops a car below 30 km/h and snaps above)
          for (const q of [-D / 2, D / 2]) bx(F, 0, vs + q, y + H, L + 0.5, 0.24, 0.26, woodD);
          gable(scen.get(x, z), x, y + H + 0.22, z, L + 1.1, D + 1.4, 1.5, F.rot(), [0.27, 0.2, 0.15], wood);
          table(F, -1.7, vs, PI / 2, y + 0.16, 2.3); table(F, 1.7, vs, PI / 2, y + 0.16, 2.3); ex(F, 0, vs, 6.5); } }
      for (const [d, v, h] of [[-9, 15.5, 11], [5.5, 14, 12.5], [11.5, 13.5, 10], [28.5, 12, 11.5], [-25, 13, 9.5], [-14, 12.2, 8]]) pine(at(d), 0, v, h);
      guy(at(3.4), 0, 5.0, -PI / 2 + 0.4); guy(at(1.6), 0, 2.2, PI / 2); guy(at(-15.1), 0, 2.4, PI / 2 + 0.6); guy(at(17.6), 0, 5.1, 0.3); guy(at(20.5), 0, 7.4, PI + 0.2); guy(at(8.8), 0, 5.3, PI);
      ex(at(0), 0, 7, 18); ex(at(-14), 0, 5, 13);
    }

    /* Glen Cove Inn, on the outside of the hairpin just below the treeline (the mountain rises behind it, the car braking for the hairpin looks straight at it):
       a log lodge on a stone base, a green metal roof, a covered porch facing the road, a stone chimney, its sign; the gravel car park along the exit */
    const hp = T.corners.find(c => c.sev >= 3 && Math.abs((c.i0 + c.i1) / 2 * T.ds - sStart - 2681) < 40);
    if (hp) {
      const sm = (hp.i0 + hp.i1) / 2 * T.ds, side = -hp.dir, F = fr(sm, side), P = F.P, at = (d) => fr(sm + d, side), L = 13, D = 8, vF = 4.9, vc = vF + D / 2, [cx, cz] = F.at(0, vc);
      if (clear(F, 0, 7.7, L / 2 + 1.2, 5.6)) {
        const yf = Math.max(...[[-L / 2, vF - 2.8], [L / 2, vF - 2.8], [-L / 2, vF], [L / 2, vF]].map(([u, v]) => gy(...F.at(u, v)))) + 0.45, yb = lowest(F, 0, vc - 1.4, L / 2 + 1, D / 2 + 1.4) - 0.3;
        const logA = [0.5, 0.33, 0.19], logB = [0.43, 0.28, 0.16], y0 = yf + 3.42, h = 2.7, ov = 0.75, rfA = [0.2, 0.38, 0.28], rfB = [0.17, 0.33, 0.24], stC = [0.52, 0.5, 0.47], trim = [0.84, 0.79, 0.66], glass = [0.16, 0.2, 0.25];
        bx(F, 0, vc, yb, L + 0.5, yf - yb + 0.08, D + 0.5, stone, stoneT);   // stone base (dug into the slope at the back)
        bx(F, 0, vc, yf, L - 0.1, 3.2, D - 0.1, [0.74, 0.68, 0.56]);   // chinking between the logs
        for (let k = 0; k < 8; k++) { const y = yf + 0.06 + k * 0.4, c = k % 2 ? logA : logB;   // log walls: the side walls' logs half a log lower, all crossing at the corners
          for (const q of [-1, 1]) { bx(F, 0, vc + q * D / 2, y, L + 0.8, 0.34, 0.3, c); bx(F, q * L / 2, vc, y - 0.2, 0.3, 0.34, D + 0.8, vary(c, R, 0.06)); } }
        // green metal roof: sheets in two shades (the seams), closed gable ends
        const n = Math.round((L + 2 * ov) / 0.75), kk = h / (D / 2), ye = y0 - ov * kk, inn = P(0, vc, y0);
        for (let q = 0; q < n; q++) { const a = -L / 2 - ov + (L + 2 * ov) * q / n, b = -L / 2 - ov + (L + 2 * ov) * (q + 1) / n, c = q % 2 ? rfA : rfB;
          for (const sg of [-1, 1]) quad(P(a, vc + sg * (D / 2 + ov), ye), P(b, vc + sg * (D / 2 + ov), ye), P(b, vc, y0 + h), P(a, vc, y0 + h), c, inn); }
        for (const sg of [-1, 1]) scen.get(cx, cz).triO(P(sg * L / 2, vc - D / 2, y0 - 0.25), P(sg * L / 2, vc + D / 2, y0 - 0.25), P(sg * L / 2, vc, y0 + h - 0.06), logB, inn);
        // porch: stone-sided deck, posts, a railing, a lean-to roof under the eaves
        bx(F, 0, vF - 1.4, yb, L - 0.4, yf - yb, 2.8, stone, [0.52, 0.38, 0.24]);
        for (let k = 0; k < 5; k++) bx(F, -L / 2 + 0.5 + k * (L - 1) / 4, vF - 2.6, yf, 0.22, 2.3, 0.22, wood);
        for (const k of [0, 3]) bx(F, -L / 2 + 0.5 + (k + 0.5) * (L - 1) / 4, vF - 2.6, yf + 0.86, (L - 1) / 4, 0.09, 0.09, woodD);
        quad(P(-L / 2 - 0.1, vF - 2.95, yf + 2.3), P(L / 2 + 0.1, vF - 2.95, yf + 2.3), P(L / 2 + 0.1, vF, yf + 2.95), P(-L / 2 - 0.1, vF, yf + 2.95), rfA, P(0, vF - 1.4, yf));
        bx(F, 0, vF - 2.6, yf + 2.08, L - 0.5, 0.22, 0.2, woodD);
        // windows and the door on the front, a window in the far gable
        for (const u of [-4.7, -2.3, 2.3, 4.7]) { bx(F, u, vF - 0.17, yf + 0.75, 1.4, 1.25, 0.08, trim); bx(F, u, vF - 0.21, yf + 0.87, 1.1, 1.0, 0.06, glass); }
        bx(F, 0, vF - 0.17, yf, 1.4, 2.25, 0.08, trim); bx(F, 0, vF - 0.21, yf, 1.05, 2.05, 0.06, [0.36, 0.2, 0.12]);
        bx(F, -L / 2 - 0.17, vc, yf + 0.9, 0.08, 1.2, 1.3, trim); bx(F, -L / 2 - 0.21, vc, yf + 1.0, 0.06, 1.0, 1.05, glass);
        // stone chimney at the near gable end, up through the eaves
        bx(F, L / 2 + 0.6, vc, yb, 1.1, yf + 2.4 - yb, 2.0, stC, stC); bx(F, L / 2 + 0.52, vc, yf + 2.4, 0.84, y0 + h + 0.9 - yf - 2.4, 1.2, stC); bx(F, L / 2 + 0.52, vc, y0 + h + 0.9, 1.0, 0.14, 1.36, [0.3, 0.29, 0.28]);
        K.CR.block(cx, cz, L + 1.2, D + 0.8, F.rot());   // (no spectator inside)
        guy(F, -3.4, vF - 1.3, -PI / 2 + 0.3, yf); guy(F, 3.1, vF - 1.6, -PI / 2 - 0.5, yf); guy(F, 1.2, vF - 2.3, -PI / 2 + 0.2, yf);
        if (clear(F, -9.6, 2.2, 2.6, 0.5)) sign(F, -9.6, 2.2, -PI / 2 - 0.3, 4.4, 1.1, [0, 256, 1024, 512]);   // facing the cars braking for the hairpin
        ex(F, 0, vc - 1.2, 12);
      }
      // the car park along the exit, where the mountain is still flat enough
      gravel(side, sm + 29, sm + 63, 2.5, 8.8, gravC);
      for (const d of [34, 37.2, 40.4, 46.6, 49.8, 56]) { const Fc = at(d); if (clear(Fc, 0, 4.9, 1.1, 2.3)) car(Fc, 0, 4.9, PI / 2 + (R() - 0.5) * 0.12); }
      guy(at(43.6), 0, 3.0, -0.4); guy(at(44.2), 0, 4.2, -0.6); guy(at(31), 0, 5.5, PI - 0.3);
      ex(at(38), 0, 5, 9.5); ex(at(54), 0, 5, 9.5);
    }

    /* the Bottomless Pit overlook on the ridge, on the side where the ground falls away: a gravel pull-out, a low dry-stone wall along its edge,
       a coin telescope, an interpretive board, visitors looking out over the drop */
    {
      const s0 = sStart + 4462, lo = (sd) => { const p = K.onSide(sStart + 4466, sd, 20); return gy(p[0], p[1]) - T.hy[p[2]]; }, side = lo(1) <= lo(-1) ? 1 : -1, at = (d) => fr(s0 + d, side), wc = [0.56, 0.5, 0.46];
      gravel(side, s0 - 17, s0 + 15, 1.6, 6.8, [0.5, 0.45, 0.4]);
      for (let d = -15; d < 13;) { const l = 0.85 + R() * 0.5, F = at(d + l / 2), y = lowest(F, 0, 7.0, l / 2, 0.32);   // the wall: big blocks, then a course of smaller ones on top
        bx(F, 0, 7.0, y - 0.3, l, 0.72 + R() * 0.08, 0.66, vary(wc, R, 0.2), null, (R() - 0.5) * 0.08); d += l + 0.03; }
      for (let d = -14.7; d < 12.6;) { const l = 0.5 + R() * 0.45, F = at(d + l / 2), y = lowest(F, 0, 7.0, l / 2, 0.25);
        bx(F, 0, 7.0 + (R() - 0.5) * 0.08, y + 0.4, l, 0.24 + R() * 0.1, 0.5, vary(wc, R, 0.22), null, (R() - 0.5) * 0.2); d += l + 0.06 + R() * 0.1; }
      { const F = at(2.5), [x, z] = F.at(0, 5.9), y = gy(x, z), r = F.rot(PI / 2), [fx, fz] = F.dir(PI / 2), g = scen.get(x, z);   // coin telescope on a post, looking out
        box(g, x, y - 0.2, z, 0.7, 0.32, 0.7, r, [0.6, 0.6, 0.58]); cyl(g, x, y + 0.1, z, 0.07, 1.0, 6, [0.22, 0.3, 0.28]);
        box(g, x, y + 1.06, z, 0.6, 0.34, 0.38, r, [0.16, 0.5, 0.42], [0.2, 0.56, 0.47], false); box(g, x - fx * 0.34, y + 1.12, z - fz * 0.34, 0.1, 0.22, 0.42, r, [0.08, 0.08, 0.09]);
        box(g, x + fx * 0.33, y + 1.1, z + fz * 0.33, 0.08, 0.26, 0.34, r, [0.1, 0.12, 0.14]); }
      { const F = at(-3.5), [x, z] = F.at(0, 5.2), y = gy(x, z), [fx, fz] = F.dir(-PI / 2), g = scen.get(x, z);   // interpretive board on a stone plinth, a lectern read from the pull-out
        box(g, x - fx * 0.45, y - 0.3, z - fz * 0.45, 0.9, 0.7, 2.7, F.rot(PI / 2), stone, stoneT);
        for (const o of [-0.8, 0.8]) box(g, x + fz * o - fx * 0.45, y + 0.3, z - fx * o - fz * 0.45, 0.12, 0.84, 0.12, 0, woodD);
        tq(x, y + 0.8, z, fx, fz, 2.4, 1.2, [0, 512, 512, 768], 0.85, [512, 512, 1024, 640]); }
      for (const d of [-12.5, -7]) { const F = at(d); if (clear(F, 0, 3.7, 2.3, 1.1)) car(F, 0, 3.7, (R() - 0.5) * 0.06); }   // parked along the wall
      guy(at(5), 0, 6.1, PI / 2); guy(at(6.3), 0, 6.0, PI / 2 + 0.35); guy(at(9.4), 0, 6.1, PI / 2 - 0.2); guy(at(2.5), 0, 5.2, PI / 2); guy(at(-3.3), 0, 4.4, PI / 2);
      // the near side (the barrier there is ~10 m from the road centre, in the chase camera's view): the name board at a gravel strip just beyond the
      // barrier, a second coin telescope aimed across the road into the pit, visitors looking over (own random stream: the rest of the scenery keeps its rolls)
      { const R2 = rng(9111), ns = -side, an = (d) => fr(s0 + d, ns), a0 = s0 - 14, a1 = s0 + 12, v0 = 1.6, v1 = 4.6, nu = Math.round((a1 - a0) / 2), nv = 3, V = [], gc0 = [0.5, 0.45, 0.4];
        for (let b = 0; b <= nv; b++) for (let a = 0; a <= nu; a++) { const [x, z] = fr(a0 + (a1 - a0) * a / nu, ns).at(0, v0 + (v1 - v0) * b / nv), k = 0.93 + R2() * 0.12, gc = pkGCol(x, z);   // (as gravel(): the outer ring fades out)
          V.push([[x, gy(x, z) + 0.06, z], a && b && a < nu && b < nv ? [gc0[0] * k, gc0[1] * k, gc0[2] * k] : [gc[0] * pkGMean, gc[1] * pkGMean, gc[2] * pkGMean]]); }
        for (let b = 0; b < nv; b++) for (let a = 0; a < nu; a++) { const p = V[b * (nu + 1) + a], q = V[b * (nu + 1) + a + 1], r = V[(b + 1) * (nu + 1) + a + 1], d = V[(b + 1) * (nu + 1) + a];
          K.noShadow(p[0][0], p[0][2]).quadUp(p[0], q[0], r[0], d[0], [p[1], q[1], r[1], d[1]]); }
        sign(an(-17), 0, 3.0, PI + 0.35, 4.4, 1.1, [512, 640, 1024, 768]);   // its name, facing the arriving cars
        { const F = an(1), [x, z] = F.at(0, 3.0), y = gy(x, z), r = F.rot(-PI / 2), [fx, fz] = F.dir(-PI / 2), g = scen.get(x, z);   // coin telescope aimed across the road
          box(g, x, y - 0.2, z, 0.7, 0.32, 0.7, r, [0.6, 0.6, 0.58]); cyl(g, x, y + 0.1, z, 0.07, 1.0, 6, [0.22, 0.3, 0.28]);
          box(g, x, y + 1.06, z, 0.6, 0.34, 0.38, r, [0.16, 0.5, 0.42], [0.2, 0.56, 0.47], false); box(g, x - fx * 0.34, y + 1.12, z - fz * 0.34, 0.1, 0.22, 0.42, r, [0.08, 0.08, 0.09]);
          box(g, x + fx * 0.33, y + 1.1, z + fz * 0.33, 0.08, 0.26, 0.34, r, [0.1, 0.12, 0.14]); }
        { const F = an(-6), [x, z] = F.at(0, 4.2), y = gy(x, z) - 0.1, g = scen.get(x, z), c = vary(wood, R2, 0.1);   // a bench facing the pit
          box(g, x, y + 0.42, z, 1.8, 0.07, 0.42, F.rot(), c, [c[0] * 1.15, c[1] * 1.15, c[2] * 1.12]); for (const o of [-0.7, 0.7]) { const [px, pz] = F.at(o, 4.2); box(g, px, y, pz, 0.08, 0.44, 0.38, F.rot(), woodD); } }
        for (const [d, v, a] of [[2.6, 2.6, -PI / 2 + 0.2], [3.4, 3.4, -PI / 2 - 0.3], [-2.2, 2.4, -PI / 2 + 0.5], [-6.4, 3.2, -PI / 2], [-5.6, 3.5, -PI / 2 + 0.25], [7.5, 2.8, -PI / 2 - 0.4]]) {
          const F = an(d), [x, z] = F.at(0, v); if (pkNear(x, z).dd < 1.5) continue; const [fx, fz] = F.dir(a); crowdPut(K.CR, x, gy(x, z), z, fx, fz, { col: K.fans[Math.floor(R2() * K.fans.length)] }, 1); }
        ex(an(-1), 0, 3.2, 14.5); }
      ex(at(0), 0, 4, 17);
    }

    /* a small brown sign at the Devil's Playground (on the side where it stands closer to the road) */
    { const s0 = sStart + 4044, i = T.idx(s0), side = T.bl[i] <= T.br[i] ? -1 : 1; sign(fr(s0, side), 0, 3.1, PI + 0.35, 4.4, 1.1, [0, 768, 1024, 1024]); }

    /* the text boards: one canvas atlas (4 rows of 1024 x 256), one mesh */
    const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const c2 = cv.getContext('2d'), cream = '#efe3c6';
    const txt = (s, x, y, px, col, w) => { c2.fillStyle = col; c2.font = '700 ' + px + 'px Georgia, "Times New Roman", serif'; c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.fillText(s, x, y, w); };
    const plank = (x0, y0, w, h, col) => { c2.fillStyle = col; c2.fillRect(x0, y0, w, h); c2.strokeStyle = 'rgba(0,0,0,0.13)'; c2.lineWidth = 3;   // wood with a little grain
      for (let k = 0; k < 14; k++) { const y = y0 + R() * h; c2.beginPath(); c2.moveTo(x0, y); c2.bezierCurveTo(x0 + w * 0.3, y + (R() - 0.5) * 12, x0 + w * 0.7, y + (R() - 0.5) * 12, x0 + w, y + (R() - 0.5) * 8); c2.stroke(); } };
    const board = (y0) => { plank(0, y0, 1024, 256, '#5b3b21'); c2.strokeStyle = cream; c2.lineWidth = 10; c2.strokeRect(16, y0 + 16, 992, 224); };
    const ft = (m) => String(Math.round(m * 3.28084)).replace(/\B(?=(\d{3})+(?!\d))/g, ','), alt = (d) => Math.round(T.altAt ? T.altAt(T.hy[T.idx(sStart + d)]) : 0);
    board(0); c2.fillStyle = cream;   // HALFWAY PICNIC GROUNDS, with a picnic table pictogram
    c2.fillRect(62, 96, 150, 16); c2.fillRect(48, 140, 178, 12); for (const [a, b] of [[88, 150], [186, 124]]) { c2.beginPath(); c2.moveTo(a, 110); c2.lineTo(a + 12, 110); c2.lineTo(b + 12, 196); c2.lineTo(b, 196); c2.fill(); }
    txt('HALFWAY', 612, 96, 118, cream, 740); txt('PICNIC GROUNDS', 612, 186, 70, cream, 740);
    board(256); txt('GLEN COVE', 512, 256 + 104, 130, cream, 930); txt('INN  ·  GIFTS  ·  SNACKS', 512, 256 + 196, 50, cream, 860);
    plank(0, 512, 512, 256, '#3c2a1a'); c2.fillStyle = '#e8dcc0'; c2.fillRect(18, 530, 476, 220); c2.fillStyle = '#2f4a3a'; c2.fillRect(18, 530, 476, 60); txt('BOTTOMLESS PIT', 256, 562, 42, cream, 440);   // interpretive board
    c2.fillStyle = '#9cc2dc'; c2.fillRect(34, 604, 200, 130); c2.fillStyle = '#8a6a55'; c2.beginPath(); c2.moveTo(34, 734); c2.lineTo(34, 640); c2.lineTo(92, 626); c2.lineTo(118, 648); c2.lineTo(130, 724); c2.lineTo(150, 728); c2.lineTo(168, 650); c2.lineTo(234, 612); c2.lineTo(234, 734); c2.fill();
    c2.fillStyle = '#5d5048'; for (let k = 0; k < 6; k++) c2.fillRect(252, 612 + k * 18, k === 5 ? 120 : 220 - (k % 2) * 30, 8);
    txt(alt(4466) + ' m', 360, 730, 30, '#2f4a3a', 220);
    plank(512, 512, 512, 128, '#4a3220');   // the back of the interpretive board
    plank(512, 640, 512, 128, '#5b3b21'); c2.strokeStyle = cream; c2.lineWidth = 6; c2.strokeRect(520, 648, 496, 112); txt('BOTTOMLESS PIT', 768, 690, 58, cream, 470); txt('OVERLOOK  ·  ' + alt(4466) + ' m', 768, 738, 28, cream, 440);
    board(768); txt("DEVIL'S PLAYGROUND", 512, 768 + 100, 92, cream, 950); txt('ELEV. ' + ft(alt(4050)) + ' FT  ·  ' + alt(4050) + ' m', 512, 768 + 194, 48, cream, 860);
    const tx = new THREE.CanvasTexture(cv); tx.anisotropy = 4; K.out.ownTex.push(tx);
    tb.addTo(new THREE.MeshLambertMaterial({ map: tx }));
  }

  /* ---- the cog railway at the summit: the station beside the summit house, a train at the platform, the track down the east face ----
     (own random stream) */
  function pkCog(K) {
    const R = rng(9202), { scen, excl, sFin } = K, ic = T.idx(sFin + 62), osm = T.def.id === 'pikes' && K.osmV, hd = osm ? T.hd[T.idx(sFin)] + Math.atan2(0.972, -0.235) : T.hd[ic] + Math.PI, tx = Math.cos(hd), tz = Math.sin(hd), nx = -tz, nz = tx, o = T.br[ic] + 3.8;
    // station frame: on the outside of the last bend, straight along the road's heading there (in view ahead while the cars brake); u runs down the line
    // (from the buffer stop by the car park towards the south), v to its right (towards the road); the platform is on the far side
    // the paved road: the station where OpenStreetMap has it, at the edge of the summit beyond the car park, and the line's own course from there (below)
    const [ox, oz] = osm ? osm(158, -20.5) : [T.px[ic] + T.nx[ic] * o, T.pz[ic] + T.nz[ic] * o], at = (u, v) => [ox + tx * u + nx * v, oz + tz * u + nz * v];
    const uB = -17, uP0 = -16.5, uP1 = 17, kS = uP1 - uB + 3;   // buffer stop, platform ends, the last level sample of the line
    // the line (1 m steps): straight and level through the station, then steered down the east face past the summit sign, parallel to the road
    // below it and slowly drifting away (in view while the cars climb the last straight); it ends where it would meet the road or another landmark
    const X = [], Z = [], Hd = [], sp = K.CR.sp;
    const blocked = (x, z) => { if (pkNear(x, z).dd < 1.5) return true;   // the road, a hard exclusion (huts, pads, car parks; crowd areas only where somebody stands), a spectator
      for (const e of excl) if (!K.crSoft.has(e) && (x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true;
      const cx = Math.floor(x / 0.8), cz = Math.floor(z / 0.8);
      for (let a = -3; a <= 3; a++) for (let b = -3; b <= 3; b++) { const L = sp.get((cx + a) + ',' + (cz + b)); if (L) for (let q = 0; q < L.length; q += 2) if ((x - L[q]) ** 2 + (z - L[q + 1]) ** 2 < 4) return true; }
      return false; };
    { let [x, z] = at(uB, 0), h = hd;
      // past 150 m it turns away from the road down the east face, as the real line does (OSM), and runs on until it is out of the chase view
      const way = osm && [[148, 22], [140, 54], [134, 72], [129, 87], [123, 101], [111, 126], [95, 149], [52, 199], [-95, 373]].map(p => osm(p[0], p[1])); let wq = 0;   // (OpenStreetMap: the line behind the visitor center and down the east side)
      for (let d = 0; d <= 420; d++) { const ex = -Math.sin(h) * 1.8, ez = Math.cos(h) * 1.8;
        if (d > kS && [0, 1, -1].some(a => blocked(x + ex * a, z + ez * a))) break;
        X.push(x); Z.push(z); Hd.push(h); if (d > kS) { const q = pkNear(x, z); if (d > 150 && q.dd > 120) break;
          const j = T.idx(q.i * T.ds - 12), L = 27 + 0.12 * (Math.min(d, 150) - kS) + 0.9 * Math.max(0, d - 150), a = Math.atan2(T.pz[j] + T.nz[j] * L - z, T.px[j] + T.nx[j] * L - x);
          if (way && wq < way.length - 1 && Math.hypot(way[wq][0] - x, way[wq][1] - z) < 8) wq++;
          const b = way ? Math.atan2(way[wq][1] - z, way[wq][0] - x) : a; h += clamp(Math.atan2(Math.sin(b - h), Math.cos(b - h)), -1 / 30, 1 / 30); }
        x += Math.cos(h); z += Math.sin(h); } }
    // its height: level through the station, then the ground under the rails smoothed from above: dips are bridged, humps followed
    const n = X.length, gC = new Float32Array(n), gM = new Float32Array(n), Y = new Float32Array(n);
    for (let k = 0; k < n; k++) { const ex = -Math.sin(Hd[k]) * 0.6, ez = Math.cos(Hd[k]) * 0.6; gC[k] = pkGround(X[k], Z[k]); gM[k] = Math.max(gC[k], pkGround(X[k] + ex, Z[k] + ez), pkGround(X[k] - ex, Z[k] - ez)); }
    const avg = (A, k, W) => { let s = 0, c = 0; W = Math.min(W, n - 1 - k); for (let j = k - W; j <= k + W; j++) { s += A[j]; c++; } return s / c; };
    let lev = -1e9; for (let k = 0; k <= kS; k++) lev = Math.max(lev, gM[k] + 0.22);
    for (let k = 0; k < n; k++) Y[k] = k <= kS ? lev : gM[k] + 0.22;
    for (let pass = 0; pass < 14; pass++) { const Y2 = Y.slice(); for (let k = kS + 1; k < n; k++) Y[k] = Math.max(avg(Y2, k, 4), gM[k] + 0.22); }
    const yR = lev + 0.3, yP = yR + 0.4;   // rail top, platform top

    /* ---- the track: ballast on a low embankment, sleepers, two running rails and the raised rack rail between them ---- */
    const Pt = (k, o, y) => [X[k] - Math.sin(Hd[k]) * o, Y[k] + y, Z[k] + Math.cos(Hd[k]) * o];
    const bal = [0.5, 0.48, 0.46], emb = [0.56, 0.41, 0.33], tieC = [0.34, 0.28, 0.23], railC = [0.4, 0.39, 0.38], railT = [0.74, 0.74, 0.76], rackC = [0.28, 0.28, 0.3];
    const foot = (k, sd) => { const p = Pt(k, sd * (1.3 + 1.4 * Math.max(0.35, Y[k] - gC[k])), 0); p[1] = pkGround(p[0], p[2]) - 0.3; return p; };
    for (let k = 0; k + 1 < n; k += 2) { const j = Math.min(n - 1, k + 2), g = scen.get(X[k], Z[k]), a0 = Pt(k, -1.3, 0), a1 = Pt(k, 1.3, 0), b0 = Pt(j, -1.3, 0), b1 = Pt(j, 1.3, 0), inn = Pt(k + 1, 0, -2);
      const ec = vary(emb, R, 0.06); g.quadO(a0, a1, b1, b0, bal, inn); g.quadO(a0, b0, foot(j, -1), foot(k, -1), ec, inn); g.quadO(a1, foot(k, 1), foot(j, 1), b1, ec, inn);
      for (const [o, hw, y0, y1, c, ct] of [[-0.5, 0.05, 0.14, 0.3, railC, railT], [0.5, 0.05, 0.14, 0.3, railC, railT], [0, 0.09, 0.12, 0.4, rackC, railC]]) {
        const ri = Pt(k + 1, o, y0);
        g.quadO(Pt(k, o - hw, y1), Pt(k, o + hw, y1), Pt(j, o + hw, y1), Pt(j, o - hw, y1), ct, ri);
        for (const sd of [-1, 1]) g.quadO(Pt(k, o + sd * hw, y0), Pt(j, o + sd * hw, y0), Pt(j, o + sd * hw, y1), Pt(k, o + sd * hw, y1), c, ri); } }
    for (let k = 0; k < n; k++) { const g = scen.get(X[k], Z[k]), c = vary(tieC, R, 0.2), ca = Math.cos(Hd[k]) * 0.12, sa = Math.sin(Hd[k]) * 0.12, inn = Pt(k, 0, -0.5);   // sleepers (top and long sides)
      const q = (a, o, y) => { const p = Pt(k, o, y); return [p[0] + ca * a, p[1], p[2] + sa * a]; };
      g.quadO(q(-1, -1.05, 0.14), q(1, -1.05, 0.14), q(1, 1.05, 0.14), q(-1, 1.05, 0.14), c, inn); for (const a of [-1, 1]) g.quadO(q(a, -1.05, -0.03), q(a, 1.05, -0.03), q(a, 1.05, 0.14), q(a, -1.05, 0.14), c, inn); }

    /* ---- the station: a raised concrete platform beside the track, a slim canopy on posts, benches, steps up at the top end, a buffer stop ---- */
    const box2 = (u, v, y, su, sy, sv, col, colTop) => { const [x, z] = at(u, v); box(scen.get(x, z), x, y, z, su, sy, sv, hd, col, colTop, true); };   // a box in the station frame (u, v: centre; y: bottom)
    const gLow = (u0, u1, v0, v1) => { let m = 1e9; for (let u = u0; u <= u1 + 0.01; u += (u1 - u0) / 6) for (const v of [v0, (v0 + v1) / 2, v1]) { const [x, z] = at(u, v); m = Math.min(m, pkGround(x, z)); } return m - 0.3; };
    const conc = [0.62, 0.61, 0.58], concT = [0.76, 0.75, 0.72], steel = [0.3, 0.32, 0.34], uc = (uP0 + uP1) / 2, yb = gLow(uP0 - 2, uP1, -5.8, -1.65), uC0 = uB + 3, uC1 = uB + 31;
    box2(uc, -3.72, yb, uP1 - uP0, yP - yb, 4.15, conc, concT); box2(uc, -1.97, yP, uP1 - uP0 - 0.3, 0.02, 0.3, [0.95, 0.78, 0.15]);   // the slab, a yellow line along its edge
    for (let q = 0; q < 8; q++) { const h = yP - 0.25 * (q + 1); if (h > yb + 0.1) box2(uP0 - 0.2 - 0.4 * q, -3.75, yb, 0.4, h - yb, 3.4, conc, concT); }   // steps down at the top end
    for (let u = uP0 + 0.2; u <= uP1 - 0.1; u += 2.4) box2(u, -5.7, yP, 0.07, 1.05, 0.07, steel); box2(uc, -5.7, yP + 1.0, uP1 - uP0 - 0.3, 0.07, 0.08, steel);   // railing on the far side
    for (let u = uC0 + 0.6; u < uC1; u += 6.8) box2(u, -4.9, yP, 0.2, 3.5, 0.2, [0.2, 0.26, 0.24]);
    { const [x, z] = at((uC0 + uC1) / 2, -3.95); box2((uC0 + uC1) / 2, -3.95, yP + 3.42, uC1 - uC0, 0.14, 4.3, [0.2, 0.26, 0.24]); gable(scen.get(x, z), x, yP + 3.56, z, uC1 - uC0, 4.3, 0.4, hd, [0.24, 0.38, 0.31], [0.2, 0.26, 0.24]); }   // canopy: a low green roof
    for (let u = uC0 + 4; u < uC1 - 2; u += 6.8) box2(u, -5.1, yP, 1.8, 0.45, 0.45, [0.42, 0.3, 0.2]);   // benches
    for (let q = 0; q < 9; q++) { const [x, z] = at(uC0 + 1 + R() * (uC1 - uC0 - 2), -2.4 - R() * 2); crowdPut(K.CR, x, yP, z, nx, nz, { col: K.fans[Math.floor(R() * K.fans.length)] }, 1); }   // passengers on the platform, watching the cars
    { const yb2 = gLow(uB - 2, uB - 0.3, -1.5, 1.5); box2(uB - 1.3, 0, yb2, 1.4, yR + 0.3 - yb2, 3, conc, concT); box2(uB - 0.5, 0, yR - 0.2, 0.3, 1.1, 2.4, [0.86, 0.14, 0.1], [0.95, 0.95, 0.92]); }   // buffer stop

    /* ---- the train: two red railcars with a white window band, sloped cab ends, roof boxes (no pantograph: diesel) ---- */
    const red = [0.8, 0.13, 0.1], wht = [0.94, 0.93, 0.9], win = [0.12, 0.15, 0.2], roofC = [0.62, 0.14, 0.12], dark = [0.13, 0.13, 0.14];
    const car = (u0, dir) => {   // a 15 m railcar centred at u0, its cab (sloped end) towards dir
      const L = 7.5, F = (a, y, b) => { const [x, z] = at(u0 + a * dir, b); return [x, yR + y, z]; }, g = scen.get(...at(u0, 0));
      const layer = (poly, bw, col) => {   // a side profile (a, y) extruded across the car
        const ca = poly.reduce((s, p) => s + p[0], 0) / poly.length, cy = poly.reduce((s, p) => s + p[1], 0) / poly.length, inn = F(ca, cy, 0);
        for (const b of [-bw, bw]) for (let q = 1; q + 1 < poly.length; q++) g.triO(F(poly[0][0], poly[0][1], b), F(poly[q][0], poly[q][1], b), F(poly[q + 1][0], poly[q + 1][1], b), col, inn);
        for (let q = 0; q < poly.length; q++) { const p0 = poly[q], p1 = poly[(q + 1) % poly.length]; g.quadO(F(p0[0], p0[1], -bw), F(p1[0], p1[1], -bw), F(p1[0], p1[1], bw), F(p0[0], p0[1], bw), col, inn); }
      };
      layer([[-L, 0.95], [L - 0.15, 0.95], [L, 1.25], [L, 1.95], [-L, 1.95]], 1.35, red);
      layer([[-L, 1.95], [L, 1.95], [L - 0.5, 2.95], [-L, 2.95]], 1.35, wht);
      layer([[-L, 2.95], [L - 0.5, 2.95], [L - 0.75, 3.3], [-L, 3.3]], 1.35, red);
      layer([[-L + 0.1, 3.3], [L - 0.75, 3.3], [L - 1.0, 3.45], [-L + 0.1, 3.45]], 1.22, roofC);
      const inn = F(0, 2, 0);
      for (const b of [-1.37, 1.37]) for (let a = -L + 0.5; a < L - 1.5; a += 1.55) g.quadO(F(a, 2.1, b), F(a + 1.2, 2.1, b), F(a + 1.2, 2.8, b), F(a, 2.8, b), win, inn);   // side windows
      g.quadO(F(L - 0.05, 2.07, -1.1), F(L - 0.05, 2.07, 1.1), F(L - 0.44, 2.85, 1.1), F(L - 0.44, 2.85, -1.1), win, inn);   // windscreen
      for (const b of [-0.85, 0.85]) g.quadO(F(L + 0.02, 1.4, b - 0.14), F(L + 0.02, 1.4, b + 0.14), F(L + 0.02, 1.62, b + 0.14), F(L + 0.02, 1.62, b - 0.14), [1, 0.96, 0.78], inn);   // headlights
      for (const a of [-4.8, 4.8]) { const p = F(a, -0.08, 0); box(g, p[0], p[1], p[2], 2.8, 0.85, 2.0, hd, dark, null, true); }   // bogies
      { const p = F(0, 0.65, 0); box(g, p[0], p[1], p[2], 2 * L - 0.8, 0.32, 2.4, hd, [0.22, 0.22, 0.24], null, true); }
      for (const a of [-3.4, 2.2]) { const p = F(a, 3.42, 0); box(g, p[0], p[1], p[2], 2.4, 0.36, 1.5, hd, [0.46, 0.48, 0.5], [0.6, 0.62, 0.64], true); }   // roof boxes
      { const p = F(-0.6, 3.42, 0.55); box(g, p[0], p[1], p[2], 0.25, 0.55, 0.25, hd, dark, null, true); }   // exhaust
    };
    car(uB + 8.7, -1); car(uB + 24.3, 1);
    { const [x, z] = at(uB + 16.5, 0); box(scen.get(x, z), x, yR + 1.0, z, 0.7, 2.0, 1.7, hd, dark, null, true); }   // gangway between the cars

    /* ---- the station's name board hung under the lower end of the canopy, both faces (its own small canvas: one extra mesh) ---- */
    { const c = document.createElement('canvas'); c.width = 512; c.height = 128; const x = c.getContext('2d'), cream = '#efe3c8', grn = '#1f4034';
      x.fillStyle = grn; x.fillRect(0, 0, 512, 128); x.strokeStyle = cream; x.lineWidth = 6; x.strokeRect(8, 8, 496, 112);
      x.fillStyle = cream; x.font = '900 74px Arial, sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText('SUMMIT', 256, 68, 320);
      for (const gx of [62, 450]) { x.beginPath(); for (let k = 0; k < 48; k++) { const a = (k + 0.5) / 48 * TAU, r = k % 4 < 2 ? 36 : 27; x.lineTo(gx + Math.cos(a) * r, 64 + Math.sin(a) * r); }   // cog wheels
        x.closePath(); x.fill(); x.fillStyle = grn; x.beginPath(); x.arc(gx, 64, 11, 0, TAU); x.fill(); x.fillStyle = cream; }
      const t = new THREE.CanvasTexture(c); t.anisotropy = 4; K.out.ownTex.push(t);
      const gb = new GB(true), W1 = [1, 1, 1], ub = uC1 - 0.25, y0 = yP + 2.45, y1 = yP + 3.35, ym = (y0 + y1) / 2;
      for (const f of [-1, 1]) { const [ax, az] = at(ub + f * 0.05, -3.75 + 2 * f), [bx, bz] = at(ub + f * 0.05, -3.75 - 2 * f), [ix, iz] = at(ub - f, -3.75);   // (the text reads left to right from either side)
        gb.quadO([ax, y0, az], [bx, y0, bz], [bx, y1, bz], [ax, y1, az], W1, [ix, ym, iz], [[0, 0], [1, 0], [1, 1], [0, 1]]); }
      const m = new THREE.Mesh(gb.geometry(), new THREE.MeshLambertMaterial({ map: t })); m.matrixAutoUpdate = false; m.receiveShadow = true; K.root.add(m);
      box2(ub, -3.75, y0 - 0.06, 0.08, y1 - y0 + 0.12, 4.12, dark); for (const v of [-2.3, -5.2]) box2(ub, v, y1, 0.05, 0.16, 0.05, dark); }

    /* ---- keep the trees, boulders and later crowds off it ---- */
    for (let u = uB - 3; u <= uP1 + 3; u += 6) { const [x, z] = at(u, -2.5); excl.push({ x, z, r: 6.5 }); }
    for (let k = kS; k < n; k += 5) excl.push({ x: X[k], z: Z[k], r: 3 + 1.4 * Math.max(0.35, Y[k] - gC[k]) });
  }

  /* ---- race day: marshal posts with flags at the corners, safety and recovery vehicles, photographers, banners,
     mile markers and altitude boards (own random stream; text boards on this build's own texture) */
  function pkRaceOps(K) {
    const R = rng(9303), { scen, excl, excluded, onSide, sStart, sFin } = K, gy = pkGround, tg = K.txt(), W1 = [1, 1, 1];
    // own text atlas (1024 x 1024): six banners 512 x 128 (rows 0-383), mile posts MILE 8-19 128 x 160 (384-703), five altitude boards 341 x 160 (704-1023)
    const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const cx = cv.getContext('2d');
    const txt = (s, x, y, px, col, w, it) => { cx.fillStyle = col; cx.font = (it ? 'italic ' : '') + '900 ' + px + 'px Arial, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(s, x, y, w); };
    const rect = (x, y, w, h, col) => { cx.fillStyle = col; cx.fillRect(x, y, w, h); };
    const poly = (x, y, pts, col) => { cx.fillStyle = col; cx.beginPath(); pts.forEach(([a, b], k) => k ? cx.lineTo(x + a, y + b) : cx.moveTo(x + a, y + b)); cx.fill(); };
    const ring = (x, y, r, lw, col) => { cx.strokeStyle = col; cx.lineWidth = lw; cx.beginPath(); cx.arc(x, y, r, 0, TAU); cx.stroke(); };
    const logos = [   // places and heights of the mountain (no firms): background, a small emblem on the left, the name
      (x, y) => { rect(x, y, 512, 128, '#121316'); for (let k = 0; k < 3; k++) poly(x + k * 26, y, [[18, 104], [40, 24], [54, 24], [32, 104]], '#e02a1f'); rect(x + 110, y + 104, 380, 8, '#e02a1f'); txt('COLORADO', x + 300, y + 62, 46, '#fff', 390, 1); },
      (x, y) => { rect(x, y, 512, 128, '#f2c230'); poly(x, y, [[12, 106], [62, 20], [112, 106]], '#13306b'); poly(x, y, [[47, 46], [62, 20], [77, 46], [62, 38]], '#fff'); txt('4301 m', x + 316, y + 68, 74, '#13306b', 370); },
      (x, y) => { rect(x, y, 512, 128, '#1b2f6e'); rect(x, y + 6, 512, 10, '#f2c230'); rect(x, y + 112, 512, 10, '#f2c230'); ring(x + 62, y + 64, 29, 20, '#0c0c0e'); ring(x + 62, y + 64, 12, 6, '#9aa0a8'); txt('ROCKY MOUNTAINS', x + 306, y + 66, 68, '#fff', 380); },
      (x, y) => { rect(x, y, 512, 128, '#1f8f3a'); for (const dx of [0, 44]) { poly(x + dx, y, [[14, 104], [40, 58], [66, 104]], '#f5e23a'); poly(x + dx, y, [[20, 74], [40, 24], [60, 74]], '#f5e23a'); } txt('SUMMIT', x + 312, y + 68, 68, '#fff', 370); },
      (x, y) => { rect(x, y, 512, 128, '#4a2c1a'); rect(x + 26, y + 44, 58, 62, '#f0dcb4'); cx.strokeStyle = '#f0dcb4'; cx.lineWidth = 9; cx.beginPath(); cx.arc(x + 86, y + 74, 15, -1.4, 1.4); cx.stroke(); rect(x + 20, y + 106, 70, 8, '#f0dcb4'); txt('14,115 FT', x + 306, y + 68, 70, '#f0dcb4', 380); },
      (x, y) => { rect(x, y, 512, 128, '#f4f4f2'); rect(x, y, 512, 10, '#d8261e'); rect(x, y + 118, 512, 10, '#d8261e'); poly(x, y, [[8, 106], [56, 24], [82, 68], [94, 50], [122, 106]], '#d8261e'); poly(x, y, [[44, 46], [56, 24], [69, 46], [57, 56]], '#fff'); txt('PIKES PEAK', x + 316, y + 68, 68, '#111', 360); },
    ];
    logos.forEach((f, k) => f((k % 2) * 512, Math.floor(k / 2) * 128));
    for (let k = 0; k < 12; k++) { const x = (k % 8) * 128, y = 384 + Math.floor(k / 8) * 160;   // green highway mile posts
      rect(x, y, 128, 160, '#1d6b3c'); cx.strokeStyle = '#fff'; cx.lineWidth = 6; cx.strokeRect(x + 9, y + 9, 110, 142); txt('MILE', x + 64, y + 40, 34, '#fff', 100); txt(String(k + 8), x + 64, y + 104, 84, '#fff', 104); }
    const ALT = [10000, 11000, 12000, 13000, 14000];
    ALT.forEach((ft, k) => { const x = (k % 3) * 341, y = 704 + Math.floor(k / 3) * 160;   // brown National Forest style elevation boards, routed cream letters
      rect(x, y, 341, 160, '#6a4526'); cx.strokeStyle = '#efe0bf'; cx.lineWidth = 6; cx.strokeRect(x + 10, y + 10, 321, 140); txt('ELEV ' + ft / 1000 + ',000 FT', x + 170, y + 60, 52, '#efe0bf', 296); rect(x + 60, y + 92, 221, 4, '#efe0bf'); txt(Math.round(ft * 0.3048) + ' m', x + 170, y + 122, 40, '#efe0bf', 280); });
    const tt = new THREE.CanvasTexture(cv); tt.anisotropy = 4; K.out.ownTex.push(tt);
    const q = (x, y, w, h) => [(x + 2) / 1024, 1 - (y + h - 2) / 1024, (x + w - 2) / 1024, 1 - (y + 2) / 1024];   // atlas cell -> [u0, v0, u1, v1]

    // text board: bottom centre (bx, by, bz) facing (fx, fz), W x H, the top leaning back by tilt; the text quad on the atlas mesh, a plain back in the scenery; -> the board's centre
    const board = (bx, by, bz, fx, fz, W, H, tilt, uv, back) => {
      const ux = fz, uz = -fx, ca = Math.cos(tilt), sa = Math.sin(tilt), kx = -fx * sa * H, ky = ca * H, kz = -fz * sa * H, hw = W / 2, nX = fx * ca, nY = sa, nZ = fz * ca;
      const A = [bx - ux * hw, by, bz - uz * hw], B = [bx + ux * hw, by, bz + uz * hw], C = [B[0] + kx, B[1] + ky, B[2] + kz], D = [A[0] + kx, A[1] + ky, A[2] + kz], m = [bx + kx / 2, by + ky / 2, bz + kz / 2];
      tg.quadO(A, B, C, D, W1, [m[0] - nX, m[1] - nY, m[2] - nZ], [[uv[0], uv[1]], [uv[2], uv[1]], [uv[2], uv[3]], [uv[0], uv[3]]]);
      const sh = (p) => [p[0] - nX * 0.04, p[1] - nY * 0.04, p[2] - nZ * 0.04];
      scen.get(bx, bz).quadO(sh(A), sh(B), sh(C), sh(D), back, [m[0] + nX, m[1] + nY, m[2] + nZ]);
      return m;
    };
    const beam = (g, a, b, r, col) => {   // square rod from a to b (flag poles, the boom, monopods)
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz) || 1;
      let px = -dz, pz = dx, pl = Math.hypot(px, pz); if (pl < 1e-4) { px = 1; pz = 0; pl = 1; } px *= r / pl; pz *= r / pl;
      const ex = dy * pz / L, ey = (dz * px - dx * pz) / L, ez = -dy * px / L, cs = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
      const rg = (p) => cs.map(([u, v]) => [p[0] + px * u + ex * v, p[1] + ey * v, p[2] + pz * u + ez * v]), P0 = rg(a), P1 = rg(b), inn = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
      for (let k = 0; k < 4; k++) g.quadO(P0[k], P0[(k + 1) % 4], P1[(k + 1) % 4], P1[k], col, inn);
    };
    // footprint L (along the road) x W (across) centred at (x, z), sample i: all of it beyond the barrier (dd >= 1.5), free, not steep, not far below or above the road -> [lowest, highest ground]
    const fit = (x, z, i, L, W, dh) => { const tx = T.tx[i], tz = T.tz[i]; let lo = 1e9, hi = -1e9;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const px = x + tx * a * L / 2 - tz * b * W / 2, pz = z + tz * a * L / 2 + tx * b * W / 2;
        if (pkNear(px, pz).dd < 1.5 || excluded(px, pz)) return null; const h = gy(px, pz); lo = Math.min(lo, h); hi = Math.max(hi, h); }
      return hi - lo < dh && lo > T.hy[i] - 2.5 && hi < T.hy[i] + 3 ? [lo, hi] : null; };
    const spot = (s0, sides, es, L, W, span, dh) => {   // the first footprint that fits near s0: slides along the road, tries the sides (the nearer barrier first: in view) and the distances beyond the barrier (+1.5 m) in turn
      const i0 = T.idx(s0), sd = sides.slice().sort((a, b) => (a > 0 ? T.br[i0] : T.bl[i0]) - (b > 0 ? T.br[i0] : T.bl[i0]));
      for (let d = 0; d <= span; d += 2) for (const sg of d ? [-1, 1] : [1]) for (const side of sd) for (const e of es) {
        const s = s0 + d * sg, [x, z, i] = onSide(s, side, 1.5 + e + W / 2), f = fit(x, z, i, L, W, dh); if (f) return { x, z, i, s, side, lo: f[0], hi: f[1], nx: T.nx[i] * side, nz: T.nz[i] * side, tx: T.tx[i], tz: T.tz[i] }; }
      return null; };
    const spotN = (s0, sides, es, L, W, span, dh) => {   // the footprint nearest the road centre within s0 +- span (the barrier is 10.5-18 m out: the portrait chase camera sees ~12 m to each side), the nearer s wins a tie
      let b = null, bs = 1e9;
      for (let d = 0; d <= span; d += 2) for (const sg of d ? [-1, 1] : [1]) for (const side of sides) for (const e of es) {
        const s = s0 + d * sg, i = T.idx(s), sc = (side > 0 ? T.br[i] : T.bl[i]) + e + d * 0.012; if (sc >= bs) continue;
        const [x, z, j] = onSide(s, side, 1.5 + e + W / 2), f = fit(x, z, j, L, W, dh); if (!f) continue;
        bs = sc; b = { x, z, i: j, s, side, lo: f[0], hi: f[1], nx: T.nx[j] * side, nz: T.nz[j] * side, tx: T.tx[j], tz: T.tz[j] }; }
      return b; };
    const nrm = (a, b) => { const l = Math.hypot(a, b) || 1; return [a / l, b / l]; };
    const info = { posts: [], veh: [], ph: [] };   // (where things went, for the tests and the screenshot tools)

    const ORG = [1, 0.46, 0.08], LIME = [0.8, 0.96, 0.18], YEL = [1, 0.86, 0.1], RED = [0.84, 0.1, 0.08], WHT = [0.95, 0.95, 0.94], DARK = [0.14, 0.14, 0.16], GLASS = [0.16, 0.2, 0.26], TYRE = [0.08, 0.08, 0.09];
    const flags = [], lamps = [], own = [];   // the waving flags (arm + pole + cloth, one instanced mesh), the vehicles' flashing lamps (one instanced mesh), the crews' spots (spectator figures)
    // a race-day worker facing (fx, fz), in the spectators' own proportions and palettes (crowdGeo: 1.72 m, legs to 0.84 m, a broad shirt, a big head, the arms
    // at the shoulders; skin, trousers and hair hashed from the spot) with a reflective band round the shirt (vest: its colour): o.wave (a marshal: his right arm
    // and the flag are the animated instance), o.cam (kneeling photographer, a camera with a long white lens on a monopod), o.hat (a cap), o.y (on a platform)
    const SKIN = [[0.96, 0.78, 0.63], [0.86, 0.63, 0.47], [0.66, 0.45, 0.31], [0.42, 0.29, 0.2]], PANTS = [[0.19, 0.27, 0.44], [0.1, 0.1, 0.12], [0.5, 0.44, 0.33], [0.33, 0.34, 0.37]];
    const HAIR = [[0.1, 0.08, 0.06], [0.3, 0.19, 0.11], [0.68, 0.52, 0.28], [0.56, 0.55, 0.53]], SOLE = [0.12, 0.1, 0.09], BAND = [0.86, 0.87, 0.82], LENS = [0.88, 0.88, 0.86];
    const man = (x, z, fx, fz, vest, o) => {
      o = o || {}; const g = scen.get(x, z), y = o.y != null ? o.y : gy(x, z) - 0.04, h = (k) => crH(x, z, 40 + k), s = h(1), sc = 0.92 + 0.16 * h(4), sy = 0.94 + 0.12 * h(5), kc = 0.9 + 0.2 * h(6);
      const skin = SKIN[s < 0.42 ? 0 : s < 0.72 ? 1 : s < 0.9 ? 2 : 3], pants = PANTS[Math.floor(h(2) * 4)], hair = o.hat || HAIR[Math.floor(h(3) * 4)], shirt = [vest[0] * kc, vest[1] * kc, vest[2] * kc];
      const P = (a, b, c) => [x + (fx * a - fz * b) * sc, y + c * sy, z + (fz * a + fx * b) * sc];   // a forwards, b to his right, c up
      const cub = (a0, a1, b0, b1, c0, c1, cF, cB, cS, cT, cD) => { const inn = P((a0 + a1) / 2, (b0 + b1) / 2, (c0 + c1) / 2);   // a box in that frame; colours: front, back, sides, top, bottom (null: left out)
        if (cF) g.quadO(P(a1, b0, c0), P(a1, b1, c0), P(a1, b1, c1), P(a1, b0, c1), cF, inn); if (cB) g.quadO(P(a0, b0, c0), P(a0, b1, c0), P(a0, b1, c1), P(a0, b0, c1), cB, inn);
        if (cS) for (const b of [b0, b1]) g.quadO(P(a0, b, c0), P(a1, b, c0), P(a1, b, c1), P(a0, b, c1), cS, inn);
        if (cT) g.quadO(P(a0, b0, c1), P(a1, b0, c1), P(a1, b1, c1), P(a0, b1, c1), cT, inn); if (cD) g.quadO(P(a0, b0, c0), P(a1, b0, c0), P(a1, b1, c0), P(a0, b1, c0), cD, inn); };
      const head = (c) => cub(-0.12, 0.12, -0.11, 0.11, c, c + 0.26, skin, hair, skin, hair, null);   // face and ears; hair (or the cap) on top and at the back
      if (o.cam) {   // kneeling on the left knee, the right foot forwards, the camera at his eye on a monopod
        cub(-0.55, -0.08, -0.17, 0, 0, 0.14, pants, pants, pants, pants, null); cub(-0.1, 0.08, -0.17, 0, 0.06, 0.5, pants, pants, pants, null, null);   // left shin on the ground, thigh up
        cub(0.26, 0.44, 0, 0.17, 0, 0.5, pants, pants, pants, pants, SOLE); cub(-0.06, 0.44, 0, 0.17, 0.34, 0.5, pants, pants, pants, pants, null);   // right shin up, thigh forwards
        cub(-0.13, 0.13, -0.22, 0.22, 0.48, 1.06, shirt, shirt, shirt, shirt, null); cub(-0.135, 0.135, -0.225, 0.225, 0.72, 0.78, BAND, BAND, BAND, null, null); head(1.08);
        beam(g, P(0, 0.27, 1.0), P(0.2, 0.1, 1.12), 0.05, shirt); beam(g, P(0, -0.27, 1.0), P(0.46, -0.04, 1.1), 0.05, shirt);   // the arms up to the camera and under the lens
        cub(0.13, 0.3, -0.09, 0.09, 1.1, 1.27, DARK, DARK, DARK, DARK, DARK); cub(0.3, 0.86, -0.06, 0.06, 1.13, 1.25, LENS, null, LENS, [0.94, 0.94, 0.92], LENS); cub(0.86, 0.9, -0.065, 0.065, 1.12, 1.26, DARK, null, DARK, DARK, null);
        beam(g, P(0.55, 0, 1.13), P(0.62, 0, 0), 0.02, DARK); return;
      }
      cub(-0.11, 0.11, -0.17, 0.17, 0, 0.84, pants, pants, pants, null, SOLE);   // legs
      cub(-0.13, 0.13, -0.22, 0.22, 0.84, 1.42, shirt, shirt, shirt, shirt, null); cub(-0.135, 0.135, -0.225, 0.225, 1.1, 1.16, BAND, BAND, BAND, null, null); head(1.44);
      for (const b of o.wave ? [-1] : [-1, 1]) cub(-0.06, 0.06, b > 0 ? 0.22 : -0.32, b > 0 ? 0.32 : -0.22, 0.8, 1.4, shirt, shirt, shirt, null, skin);   // the arms, the hand at the end
      if (o.wave) { const p = P(0, 0.27, 1.37); flags.push({ x: p[0], y: p[1], z: p[2], fx, fz, lv: 0, fr: 0, ph: crH(p[0], p[2], 5) * TAU, on: true }); }
    };
    // a crew member by his vehicle: one of the spectators' own figures (instanced) in the crew's colour. crowdPut hashes the pose, the phase and the variant
    // from the spot, so it is nudged (a few cm) until that gives a plain standing figure that does not join the cheering when the car goes by
    const staff = (x, z, fx, fz, col) => {
      for (let q = 0; q < 81; q++) { const qx = x + ((q % 9) - 4) * 0.025, qz = z + (Math.floor(q / 9) - 4) * 0.025, h = (k) => crH(qx, qz, k), sk = h(11);
        if (h(2) < 0.46 || h(3) < 0.05 || pkNear(qx, qz).dd < 1.5) continue;   // (standing, not a kid, off the road)
        const e = h(9) * 0.998 * 6.2832 * 2.713 + ((sk < 0.42 ? 0 : sk < 0.72 ? 1 : sk < 0.9 ? 2 : 3) + 4 * Math.floor(h(10) * 256)) * 0.0171; if (e - Math.floor(e) > 0.25) continue;   // (the shader's cheering test)
        if (crowdPut(K.CR, qx, gy(qx, qz), qz, fx, fz, { col, flag: 0 }, 1)) { own.push(qx, qz); return; } }
    };
    const ext = (g, x, z, hd) => { if (pkNear(x, z).dd < 1.5) return; const y = gy(x, z) - 0.05; cyl(g, x, y, z, 0.11, 0.55, 6, RED, RED); box(g, x, y + 0.55, z, 0.08, 0.12, 0.08, hd, DARK); };   // red extinguisher

    /* marshal posts: every hairpin and every other severity-2 bend, on the spot of the bend where the barrier is nearest the road (the inside, where the car
       passes closest): a raised scaffold platform under a high orange canopy at the hairpins, elsewhere a raised wooden stand with a tall striped pole or a
       high pop-up canopy; marshals in orange wave their yellow flags as the car comes by (pkOpsUpdate); a red extinguisher, a radio mast at the hairpins */
    let n2 = 0;
    for (const c of T.corners) {
      const sm = (c.i0 + c.i1) / 2 * T.ds; if (c.sev < 2 || sm < sStart + 80 || sm > sFin - 60) continue;
      const hp = c.sev >= 3; if (!hp && n2++ % 2) continue;
      const p = spotN((c.s0 + sm) / 2, [c.dir, -c.dir], [0.1, 0.8, 2], 3.2, 2.8, 60, 0.9); if (!p) continue;
      const { nx, nz, tx, tz, i } = p, hd = T.hd[i], g = scen.get(p.x, p.z), [fx, fz] = nrm(-nx * 0.85 - tx * 0.5, -nz * 0.85 - tz * 0.5), bx = p.x + nx * 0.3, bz = p.z + nz * 0.3;
      const P = (a, b) => [bx + tx * a - nx * b, bz + tz * a - nz * b];   // a along the road, b towards it
      info.posts.push([Math.round(p.s), p.side, +Math.hypot(p.x - T.px[i], p.z - T.pz[i]).toFixed(1)]);
      if (hp) {   // scaffold platform: grey tubes, an orange deck edged white, a rail, a ladder at the back, a high canopy over the back half, two marshals
        const deck = p.hi + 1.3, top = deck + 2.4, SC = [0.62, 0.63, 0.66];
        { const [x, z] = P(0, 0); if (pkOb(x, z) >= 0) trdno(PKOUT, x, z, 1.75); }   // (P11: a steel scaffold with its deck and the marshals on it stops a car)
        for (const [a, b] of [[1.35, 1.15], [1.35, -1.15], [-1.35, 1.15], [-1.35, -1.15]]) { const [lx, lz] = P(a, b), ly = gy(lx, lz) - 0.15; box(g, lx, ly, lz, 0.08, deck - ly, 0.08, hd, SC, null, true); }
        { const [x, z] = P(0, 0); box(g, x, deck - 0.14, z, 2.9, 0.14, 2.5, hd, WHT, [0.72, 0.5, 0.3], true); box(g, x, deck - 0.9, z, 2.8, 0.06, 2.4, hd, SC, null, true); }
        for (const b of [-1.15]) { const [x, z] = P(0, b); box(g, x, deck + 0.95, z, 2.9, 0.07, 0.07, hd, SC); }
        for (const a of [-1.4, 1.4]) { const [x, z] = P(a, 0); box(g, x, deck + 0.95, z, 0.07, 0.07, 2.4, hd, SC); }
        for (let k = 0; k < 4; k++) { const [x, z] = P(0.6, -1.3); box(g, x, deck - 1.2 + k * 0.32, z, 0.5, 0.05, 0.06, hd, SC, null, true); }   // ladder rungs
        for (const [a, b] of [[1.35, -1.15], [-1.35, -1.15], [1.35, 0.05], [-1.35, 0.05]]) { const [x, z] = P(a, b); box(g, x, deck, z, 0.06, top - deck, 0.06, hd, [0.82, 0.82, 0.84], null, true); }
        { const [x, z] = P(0, -0.55); box(g, x, top - 0.22, z, 3.0, 0.22, 1.5, hd, ORG, WHT, true); const [rx, rz] = P(0, -0.55); box(g, rx, top, rz, 3.0, 0.12, 1.5, hd, ORG, [1, 0.56, 0.18], true); }   // flat orange roof (reads from above)
        { const [x, z] = P(0.9, -0.7); box(g, x, deck, z, 0.9, 0.75, 0.5, hd, [0.9, 0.9, 0.9], null, true); }   // table with the radio
        { const [x, z] = P(-0.5, 0.75); man(x, z, fx, fz, ORG, { wave: 1, y: deck, hat: WHT }); }
        { const [x, z] = P(1.9, 1.2); if (pkNear(x, z).dd >= 1.5) man(x, z, fx, fz, ORG, { hat: ORG, wave: 1 }); }
        { const [mx, mz] = P(-1.35, -1.15), my = deck + 2.4; cyl(g, mx, my, mz, 0.04, 3.4, 4, [0.7, 0.7, 0.72]); box(g, mx, my + 3.4, mz, 0.5, 0.06, 0.06, hd, DARK); }   // radio mast
        { const [x, z] = P(-1.9, 0.9); ext(g, x, z, hd); }
      } else if (n2 % 4 === 1) {   // high pop-up canopy (roof 3.1 m up) behind the marshal, a folding table under it
        const top = p.hi + 3.1;
        for (const [a, b] of [[1.3, 0], [1.3, -2.4], [-1.3, 0], [-1.3, -2.4]]) { const [lx, lz] = P(a, b + 0.8), ly = gy(lx, lz) - 0.15; box(g, lx, ly, lz, 0.07, top - ly, 0.07, hd, [0.82, 0.82, 0.84], null, true); }
        { const [x, z] = P(0, -0.4); box(g, x, top - 0.24, z, 2.7, 0.24, 2.5, hd, ORG, WHT, true); cone(g, x, top, z, 1.84, 0.5, 4, WHT, [0.9, 0.9, 0.9], hd + Math.PI / 4);
          box(g, x, p.lo - 0.1, z, 1.6, p.hi - p.lo + 0.85, 0.6, hd, [0.9, 0.9, 0.9], null, true); }
        { const [x, z] = P(-0.5, 0.95); man(x, z, fx, fz, ORG, { wave: 1 }); }
        { const [x, z] = P(1.6, 0.9); ext(g, x, z, hd); }
      } else {   // raised wooden stand with a rail, the marshal on it; a tall orange and white striped pole with an orange board on top
        const top = p.hi + 1.2, wood = [0.55, 0.38, 0.22], [sx, sz] = P(0, -0.1);
        box(g, sx, p.lo - 0.15, sz, 2.0, top - p.lo + 0.15, 1.6, hd, wood, [0.64, 0.46, 0.28]);
        for (const a of [-0.9, 0.9]) { const [x, z] = P(a, -0.8); box(g, x, top, z, 0.08, 0.95, 0.08, hd, wood); }
        { const [x, z] = P(0, -0.8); box(g, x, top + 0.85, z, 1.8, 0.08, 0.08, hd, wood); }
        { const [x, z] = P(-0.2, 0.3); man(x, z, fx, fz, ORG, { wave: 1, y: top }); }
        { const [x, z] = P(1.3, -0.75), y = gy(x, z) - 0.2; for (let k = 0; k < 6; k++) box(g, x, y + k * 0.9, z, 0.12, 0.9, 0.12, hd, k % 2 ? WHT : ORG, null, true);
          box(g, x, y + 5.4, z, 0.9, 0.62, 0.9, hd, ORG, WHT); box(g, x, y + 6.02, z, 0.5, 0.05, 0.5, hd, ORG); }   // a marker cube: white top, orange cross-square
        { const [x, z] = P(-1.4, 0.6); ext(g, x, z, hd); }
      }
      excl.push({ x: p.x, z: p.z, r: 4.2 });
    }

    /* safety and recovery vehicles, about every 1.2 km on the spot within +-60 m where the barrier is nearest the road: tow truck, ambulance, fire / rescue
       pickup, each with its crew and a light bar whose lamps flash (pkOpsUpdate) */
    [650, 1850, 3050, 4250, 5450].forEach((d, k) => {
      const kind = k % 3, p = (PK_REDKO && [60, 90, 150, 220].reduce((q, sp) => q || spotN(sStart + d, [1, -1], [0.1, 1, 2.5, 4, 6], 9.2, 2.8, sp, 0.25), null)) || spotN(sStart + d, [1, -1], [0.1, 1, 2.5], 9.2, 2.8, 60, 1.0) ||   // (demo 24. 12., paved: level ground first, even further along the road, so the vehicle stands on the ground and not on a block)
        spot(sStart + d, [1, -1], [0.1, 1.5, 3.5], 7.4, 3.8, 90, 0.5); if (!p) return;
      const { nx, nz, tx, tz } = p, fl = R() < 0.5 ? 1 : -1, hd = Math.atan2(tz * fl, tx * fl), c = Math.cos(hd), s = Math.sin(hd), vx = p.x + nx * 0.1, vz = p.z + nz * 0.1, y0 = p.hi - p.lo > 0.2 ? p.hi + 0.04 : p.lo - 0.08, g = scen.get(vx, vz);
      const vb = (a, b, h, L, H, W, col, top) => box(g, vx + c * a - s * b, y0 + h, vz + s * a + c * b, L, H, W, hd, col, top, true), V = (a, b, h) => [vx + c * a - s * b, y0 + h, vz + s * a + c * b];
      const crew = (a, b, fx, fz, col) => staff(p.x + tx * a - nx * b, p.z + tz * a - nz * b, fx, fz, col);   // at the vehicle's ends
      const wheels = (as) => { for (const a of as) for (const b of [-0.96, 0.96]) vb(a, b, 0, 0.9, 0.9, 0.3, TYRE); };
      const bar = (a, h, cols) => { vb(a, 0, h, 0.34, 0.1, 1.7, DARK); cols.forEach((cl, q) => { const b = -0.6 + 1.2 * q / Math.max(1, cols.length - 1); lamps.push({ p: V(a, b, h + 0.1), hd, cl, k: q + k }); }); };   // the lamps sit on a dark base
      info.veh.push([Math.round(p.s), p.side, +Math.hypot(p.x - T.px[p.i], p.z - T.pz[p.i]).toFixed(1)]);
      if (p.hi - p.lo > 0.2) box(g, vx, p.lo - 0.3, vz, 7.6, p.hi - p.lo + 0.34, 2.8, hd, [0.42, 0.38, 0.33], [0.52, 0.48, 0.42], true);   // a levelled gravel pad on the slope
      if (kind === 0) {   // tow truck: yellow cab, flat body, a boom over the back with a hook, the wheel lift below
        const Y = [0.96, 0.72, 0.1], GR = [0.42, 0.43, 0.46];
        vb(0, 0, 0.35, 6.8, 0.3, 1.9, DARK); vb(2.85, 0, 0.6, 1.1, 0.75, 2.0, Y); vb(1.6, 0, 0.6, 1.5, 1.55, 2.2, Y); vb(1.62, 0, 1.38, 1.53, 0.56, 2.22, GLASS, Y); bar(1.6, 2.15, [[1, 0.62, 0.08], [1, 0.62, 0.08], [1, 0.62, 0.08]]);
        vb(-1.3, 0, 0.65, 3.6, 0.7, 2.2, Y, GR); vb(-0.3, 0, 1.35, 0.8, 0.5, 0.8, GR); beam(g, V(-0.3, 0, 1.7), V(-3.4, 0, 2.9), 0.15, GR); beam(g, V(-3.4, 0, 2.8), V(-3.45, 0, 1.25), 0.02, DARK);
        vb(-3.45, 0, 1.0, 0.15, 0.25, 0.15, DARK); vb(-3.7, 0, 0.25, 0.7, 0.18, 1.6, DARK); wheels([2.4, -0.9, -2.1]);
        crew(4.2 * fl, 0.4, -nx, -nz, ORG); crew(3.9 * fl, -0.7, -nx + tx * fl, -nz + tz * fl, ORG);
      } else if (kind === 1) {   // ambulance: white box body with a red stripe, red lights, two red stripes on the roof
        vb(0, 0, 0.3, 6.2, 0.3, 1.9, DARK); vb(2.6, 0, 0.55, 1.0, 0.8, 2.0, WHT); vb(1.55, 0, 0.55, 1.2, 1.55, 2.05, WHT); vb(1.6, 0, 1.32, 1.23, 0.6, 2.07, GLASS, WHT); vb(1.55, 0, 0.95, 1.22, 0.2, 2.07, RED);
        vb(-1.0, 0, 0.55, 4.0, 2.2, 2.35, WHT); vb(-1.0, 0, 1.05, 4.02, 0.32, 2.37, RED); vb(3.11, 0, 0.9, 0.02, 0.2, 2.0, RED); bar(1.55, 2.1, [[1, 0.12, 0.1], [0.2, 0.4, 1], [1, 0.12, 0.1]]);
        for (const b of [-0.95, 0.95]) lamps.push({ p: V(0.95, b, 2.75), hd, cl: [1, 0.12, 0.1], k: b > 0 ? 1 : 0 }); vb(-1.0, -0.62, 2.75, 3.4, 0.03, 0.3, RED); vb(-1.0, 0.62, 2.75, 3.4, 0.03, 0.3, RED); wheels([2.1, -1.9]);   // (demo 24. 12.: two red roof stripes; the red cross that was here is a protected emblem)
        const cr = [0.18, 0.3, 0.46]; crew(-3.9 * fl, 0.5, -nx, -nz, cr); crew(-4.2 * fl, -0.4, tx * fl, tz * fl, cr);
      } else {   // fire / rescue pickup: red, a white stripe, a light bar, equipment box in the bed
        vb(0, 0, 0.3, 5.4, 0.3, 1.8, DARK); vb(0, 0, 0.5, 5.4, 0.75, 2.0, RED); vb(0.5, 0, 1.25, 2.3, 0.75, 1.9, RED); vb(0.5, 0, 1.3, 2.32, 0.5, 1.92, GLASS, RED);
        vb(0, 0, 0.9, 5.42, 0.12, 2.02, WHT); bar(0.9, 2.0, [[1, 0.12, 0.1], [0.2, 0.4, 1], [1, 0.12, 0.1]]); vb(-1.7, 0, 1.25, 1.6, 0.55, 1.8, [0.88, 0.88, 0.88]); wheels([1.7, -1.7]);
        const tan = [0.78, 0.62, 0.3]; crew(3.5 * fl, 0.4, -nx, -nz, tan); crew(-3.5 * fl, 0.3, -nx - tx * fl, -nz - tz * fl, tan);
      }
      excl.push({ x: p.x, z: p.z, r: 6.8 });   // (no pine over the boom, nobody in the ambulance)
    });

    /* photographers at five of the hairpins: kneeling just beyond the barrier where it is nearest the road, in a hi-vis bib, camera on a monopod */
    { const hps = T.corners.filter(c => { const sm = (c.i0 + c.i1) / 2 * T.ds; return c.sev >= 3 && sm > sStart + 80 && sm < sFin - 60; });
      let n = 0; for (const k of hps.map((c, k) => k).sort((a, b) => a % 2 - b % 2 || a - b)) { if (n >= 5) break;
        const c = hps[k], p = spotN((c.i0 + c.i1) / 2 * T.ds + 4, [c.dir, -c.dir], [0.05, 0.5], 1, 1, 40, 0.6); if (!p) continue;
        const [fx, fz] = nrm(-p.nx + p.tx * 0.3, -p.nz + p.tz * 0.3); man(p.x, p.z, fx, fz, LIME, { cam: 1, hat: DARK }); excl.push({ x: p.x, z: p.z, r: 1.2 }); info.ph.push([Math.round(p.s), p.side, +Math.hypot(p.x - T.px[p.i], p.z - T.pz[p.i]).toFixed(1)]); n++; } }

    /* Pikes Peak Highway mile posts: the race starts at Mile 7, the real course is 19.99 km; small green boards on the right going up, facing the cars */
    for (let m = 8; m <= 19; m++) {
      const osm = PK_REDKO && { 8: 581, 9: 1094, 10: 1573, 11: 2052, 12: 2531, 13: 2892 }[m];   // (asphalt road: where OpenStreetMap has the mileposts 8, 9, 12 and 13; 10 and 11 evenly between them, the rest by the course's length)
      const p = spot(sStart + (osm || (m - 7) * 1609.34 * (sFin - sStart) / 19990), [1], [0.05, 0.6], 1, 1, 24, 0.6); if (!p) continue;
      const [fx, fz] = nrm(-p.tx * 0.7 - p.nx * 0.7, -p.tz * 0.7 - p.nz * 0.7), k = m - 8, g = scen.get(p.x, p.z);
      pkTabla(p.x, p.lo, p.z, fx, fz, 1.3, [g], () => { const mid = board(p.x, p.hi + 1.2, p.z, fx, fz, 1.3, 1.625, 0.55, q((k % 8) * 128, 384 + Math.floor(k / 8) * 160, 128, 160), [0.12, 0.3, 0.18]);
      box(g, mid[0] - fx * 0.08, p.lo - 0.2, mid[2] - fz * 0.08, 0.12, mid[1] - p.lo + 0.2, 0.12, Math.atan2(fz, fx), [0.62, 0.63, 0.66], null, true); });
      excl.push({ x: p.x, z: p.z, r: 1.2 });
    }

    /* altitude boards where the course first reaches 10,000 ... 14,000 ft */
    ALT.forEach((ft, k) => {
      let i0 = 0; while (i0 < T.N - 1 && T.altAt(T.hy[i0]) < ft * 0.3048) i0++;
      const p = spot(i0 * T.ds, [1, -1], [0.1, 1.2], 3.4, 4.6, 44, 0.9); if (!p) return;
      const [fx, fz] = nrm(-p.tx * 0.65 - p.nx * 0.76, -p.tz * 0.65 - p.nz * 0.76), g = scen.get(p.x, p.z), ux = fz, uz = -fx, wood = [0.34, 0.22, 0.12];
      pkTabla(p.x, p.lo, p.z, fx, fz, 4.2, [g], () => { const mid = board(p.x, p.hi + 0.9, p.z, fx, fz, 4.2, 1.97, 0.5, q((k % 3) * 341, 704 + Math.floor(k / 3) * 160, 341, 160), [0.36, 0.24, 0.14]);
      for (const o of [-1.5, 1.5]) box(g, mid[0] - fx * 0.1 + ux * o, p.lo - 0.2, mid[2] - fz * 0.1 + uz * o, 0.2, mid[1] - p.lo + 0.2, 0.2, Math.atan2(fz, fx), wood, null, true); });
      excl.push({ x: p.x, z: p.z, r: 2.6 });
    });

    /* banners with the places and heights of the mountain on frames just beyond the barrier, facing the road: after the start, around each checkpoint gantry, before the finish */
    const row = (sa, sb, side) => { let b = Math.floor(R() * 6);
      for (let s = sa; s < sb; s += 5.4) { const p = spot(s, [side], [0.05, 0.5], 4.8, 0.8, 0, 0.8); if (!p) continue; b = (b + 1) % 6;
        const g = scen.get(p.x, p.z); pkTabla(p.x, p.lo, p.z, -p.nx, -p.nz, 4.4, [g], () => { const mid = board(p.x, p.hi + 0.45, p.z, -p.nx, -p.nz, 4.4, 1.1, 0.6, q((b % 2) * 512, Math.floor(b / 2) * 128, 512, 128), [0.3, 0.3, 0.32]);
        for (const o of [-1.7, 1.7]) box(g, mid[0] + p.nx * 0.07 + p.tx * o, p.lo - 0.2, mid[2] + p.nz * 0.07 + p.tz * o, 0.1, mid[1] - p.lo + 0.2, 0.1, T.hd[p.i], [0.42, 0.43, 0.46], null, true); });
        excl.push({ x: p.x, z: p.z, r: 2.5 }); } };
    for (const side of [-1, 1]) { row(sStart + 70, sStart + 150, side); row(sFin - 150, sFin - 44, side); for (const s0 of T.cpS) row(s0 - 50, s0 + 46, side); }

    tg.addTo(new THREE.MeshLambertMaterial({ map: tt }));

    /* the animated parts (pkOpsUpdate): the flags as one instanced mesh (the right arm from the shoulder up, the pole, a two-sided yellow cloth that hangs
       off the pole towards the road; each instance turns about its shoulder), the vehicles' lamps as one instanced box with a colour each; hidden when far */
    const ops = { t: 0, F: flags, L: lamps, fm: null, lm: null, root: K.root, hp: null, info, own };
    // a flag's instance matrix (column-major, at E[o]): the shoulder's frame (x: the marshal's facing, y up, z his right), the arm tilted forwards by phi
    // (0 straight up, -1.7 held out low with the cloth hanging), then swung sideways by th about the facing
    ops.flagM = (E, o, f, th, phi) => { const cp = Math.cos(phi), sp = Math.sin(phi), ct = Math.cos(th), st = Math.sin(th), fx = f.fx, fz = f.fz;
      const M = [[cp, -sp, 0], [ct * sp, ct * cp, -st], [st * sp, st * cp, ct]];
      for (let c = 0; c < 3; c++) { E[o + c * 4] = fx * M[0][c] - fz * M[2][c]; E[o + c * 4 + 1] = M[1][c]; E[o + c * 4 + 2] = fz * M[0][c] + fx * M[2][c]; E[o + c * 4 + 3] = 0; }
      E[o + 12] = f.x; E[o + 13] = f.y; E[o + 14] = f.z; E[o + 15] = 1; };
    ops.hp = T.corners.filter(c => c.sev >= 3).map(c => { const i = T.idx((c.i0 + c.i1) / 2 * T.ds); return { x: T.px[i] + T.nx[i] * c.dir * 4, z: T.pz[i] + T.nz[i] * c.dir * 4, it: null, st: false }; });   // the hairpins' crowds cheer harder (pkOpsUpdate)
    if (flags.length) {
      const gf = new GB(), cl = YEL, cl2 = [0.93, 0.76, 0.06];
      box(gf, 0, -0.03, 0, 0.12, 0.6, 0.1, 0, ORG, [0.86, 0.63, 0.47]);   // the sleeve as the spectators' arms (the hand its end)
      beam(gf, [0.03, 0.4, 0], [0.03, 1.9, 0], 0.02, [0.86, 0.86, 0.88]);
      const A = [0.05, 1.88, 0], B = [1.0, 1.8, 0.14], C = [0.97, 1.16, -0.12], D = [0.05, 1.2, 0], M = [0.5, 1.5, 0];   // the cloth, a little twisted (it reads from above too)
      for (const sd of [-1, 1]) gf.quadO(A, B, C, D, sd > 0 ? cl : cl2, [M[0], M[1], M[2] - sd]);
      const fm = new THREE.InstancedMesh(gf.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true }), flags.length);
      fm.frustumCulled = false; fm.matrixAutoUpdate = false; fm.visible = false; fm.name = 'pkFlags'; K.root.add(fm); ops.fm = fm;
      flags.forEach((f, k) => ops.flagM(fm.instanceMatrix.array, k * 16, f, 0, -1.7));
    }
    if (lamps.length) {
      const lm = new THREE.InstancedMesh(new THREE.BoxGeometry(0.4, 0.2, 0.46), new THREE.MeshBasicMaterial(), lamps.length), m4 = new THREE.Matrix4(), qt = new THREE.Quaternion(), up = new THREE.Vector3(0, 1, 0), c3 = new THREE.Color();
      lamps.forEach((l, k) => { m4.compose(new THREE.Vector3(l.p[0], l.p[1] + 0.08, l.p[2]), qt.setFromAxisAngle(up, -l.hd), new THREE.Vector3(1, 1, 1)); lm.setMatrixAt(k, m4); lm.setColorAt(k, c3.setRGB(l.cl[0] * 0.3, l.cl[1] * 0.3, l.cl[2] * 0.3)); });
      lm.frustumCulled = false; lm.matrixAutoUpdate = false; lm.visible = false; lm.name = 'pkLamps'; K.root.add(lm); ops.lm = lm;
    }
    K.out.dyn.pkOps = ops;
  }

  /* ---- late-June snow: plowed banks behind the barriers high up (own random stream) ---- */
  function pkSnow(K) {
    const R = rng(9404), { scen, excl, crSoft, excluded, sFin } = K, ds = T.ds, lump = valueNoise2(9407, 9), top = [0.98, 1.0, 1.06], back = [0.93, 0.95, 1.01], backF = [0.84, 0.87, 0.93], dirt = [0.86, 0.86, 0.88], foot = [0.56, 0.52, 0.49];   // (demo 24. 12.: the flanks were mid grey and the banks read as concrete beams from the chase camera; only the toe by the road stays gritty)
    const busy = (s) => s > sFin - 100 || T.cpS.some(c => Math.abs(s - c) < 30) || T.corners.some(c => c.sev >= 3 && Math.abs(s - (c.i0 + c.i1) / 2 * ds) < 26);   // crowds stand there (placed later)
    const P = (i, o, dy) => { const x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o; return [x, pkGround(x, z) + dy, z]; };
    // plowed banks: a lumpy ridge (4 faces per road sample) 0.6 m+ beyond the barrier line, in pieces with gaps, mostly on the uphill side
    const mine = [], sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
    // the paved road (round 2, 24. 12. 2026): the banks and drifts lie in the ground's own material (its grain, the melting edge between the stones), low and ragged,
    // running out to nothing at the ends and on both sides, their rims in the ground's colour; no draws from R
    const uvG = (p) => [p[0] / 10, -p[2] / 10], hsh = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
    const drift = (i, side, s, t, sec) => {
      const tp = sstep(-0.02, 0.34, t) * sstep(1.02, 0.66, t), bar = side > 0 ? T.br[i] : T.bl[i], of = (p) => ((p[0] - T.px[i]) * T.nx[i] + (p[2] - T.pz[i]) * T.nz[i]) * side, c = of(sec[2]);
      const a = c - (c - of(sec[0])) * (0.35 + 0.65 * tp) * (0.6 + 0.3 * lump(s * 2.3, side * 13 + 90) + 0.45 * hsh(i, side + 7)), b = c + (of(sec[4]) - c) * (0.3 + 0.7 * tp) * (0.55 + 0.45 * lump(s * 1.9, side * 17 + 130) + 0.5 * hsh(i, side + 11));
      const H = tp * Math.max(0.05, sec[2][1] - pkGround(sec[2][0], sec[2][2])) * 0.85, L = [[a, 0], [lerp(a, c, 0.5), 0.55], [c, 1], [lerp(c, b, 0.45), 0.6], [b, 0]];
      const q = L.map(([o, h]) => { const x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o, y = Math.max(pkGround(x, z), o < bar + 1.4 ? T.hy[i] - 0.22 - 0.4 * clamp((o - bar) / 1.4, 0, 1) : -1e9) + 0.07; return [x, y + h * H, z]; });
      const j = Math.min(i + 1, T.N - 1), l = Math.max(0, i - 1), tn = [T.tx[i], (T.hy[j] - T.hy[l]) / Math.max(ds, (j - l) * ds), T.tz[i]];
      q.n = q.map((p, k) => { const A = q[Math.max(0, k - 1)], B = q[Math.min(4, k + 1)], u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]]; let n = [tn[1] * u[2] - tn[2] * u[1], tn[2] * u[0] - tn[0] * u[2], tn[0] * u[1] - tn[1] * u[0]]; const m = (Math.hypot(...n) || 1) * (n[1] < 0 ? -1 : 1); return [n[0] / m, n[1] / m, n[2] / m]; });
      const g0 = pkGCol(q[0][0], q[0][2]), g4 = pkGCol(q[4][0], q[4][2]), d = 0.9 + 0.1 * lump(s * 1.3, side + 170);   // (grit thrown up by the cars on the road's side)
      const mk = (c, f) => [0, 1, 2].map(m => lerp(g0[m], c[m], f)), th = clamp(tp * 1.25 - 0.45 * hsh(i, side + 3), 0, 1);   // (thin old snow: the ground shows through towards the ends and in places along the bank)
      q.c = [sh(g0, 0.94), mk([0.84 * d, 0.81 * d, 0.79 * d], th * 0.85), mk([0.95, 0.945, 0.96], th), mk([0.92, 0.92, 0.945], th * 0.9), g4]; return q;
    };
    const driftQ = (p, q) => { const g = K.flatAt(q[2][0], q[2][2])[0]; for (let k = 0; k < 4; k++) g.quadON(p[k], q[k], q[k + 1], p[k + 1], p.n[k], q.n[k], q.n[k + 1], p.n[k + 1], [q[k][0], q[k][1] - 50, q[k][2]], p.c[k], q.c[k], q.c[k + 1], p.c[k + 1], [uvG(p[k]), uvG(q[k]), uvG(q[k + 1]), uvG(p[k + 1])]); };
    let piece = [];   // (asphalt and gravel: a piece is laid once its real end is known. Many are cut short by a corner, a rock or the road above; measured by the planned length they ended in a straight cut, hard white triangles by the road; the ones left only a few steps long are left out)
    const lay = () => { const n = piece.length, l = n ? piece[n - 1][1] - piece[0][1] : 0; if (l >= 13) { const q = piece.map(([i, s, sec, side], k) => drift(i, side, s, k / (n - 1), sec)); for (let k = 1; k < n; k++) driftQ(q[k - 1], q[k]); } piece = []; };
    for (const side of [-1, 1]) {
      let run = 0, gap = R() * 10, prev = null, s0 = 0, len = 0, e = 0, tone = 1;
      for (let s = 20; s < T.len - 20; s += ds) {
        const i = T.idx(s), bar = side > 0 ? T.br[i] : T.bl[i], sn = sstep(333, 350, T.hy[i]);
        const up = pkGround(T.px[i] + T.nx[i] * side * (bar + 5), T.pz[i] + T.nz[i] * side * (bar + 5)) > T.hy[i] + 0.1;
        let sec = null;
        if (run > 0) {   // inside a piece: its cross-section here (tapered at both ends, lumpy along)
          const t = (s - s0) / len, env = Math.pow(Math.sin(Math.PI * clamp(t, 0.05, 0.95)), 0.5), b0 = bar + 0.8 + lump(s, side * 7) * 0.4 + R() * 0.15, W = (1.9 + lump(s * 0.7, side * 3 + 20) * 1.3) * (0.55 + 0.45 * env), H = (PK_LEPO ? 0.45 : 1) * Math.min(W * 0.38, e * env * (0.5 + lump(s * 2.5, side + 40) * 0.6 + R() * 0.3));   // (no steeper than ~40 deg: taller reads as a wall)
          const pts = [P(i, side * b0, -0.2), P(i, side * (b0 + W * (0.18 + R() * 0.08)), H * (0.5 + R() * 0.2)), P(i, side * (b0 + W * (0.42 + R() * 0.12)), H), P(i, side * (b0 + W * (0.72 + R() * 0.08)), H * (0.55 + R() * 0.25)), P(i, side * (b0 + W), -0.25)];
          if (pts.every(p => pkNear(p[0], p[2]).dd >= 0.6) && !excluded(pts[2][0], pts[2][2]) && !busy(s)) sec = pts; else run = 0;
          if (sec) { const q = P(i, side * (b0 + W + (0.5 + lump(s * 0.35, side * 5 + 60) * 2.0) * env), -0.12); if (pkNear(q[0], q[2]).dd >= 0.6 && !excluded(q[0], q[2])) sec[4] = q; }   // (demo 24. 12.: the back of the bank runs out over the ground as a thin ragged skirt of old snow instead of ending in a second steep face: a drift, not a sausage; placed after the checks and without a roll, so the pieces stay where they were)
          if (sec) { run -= ds; sec.k = tone * (0.95 + R() * 0.08); if (Math.floor((s - s0) / 8) !== Math.floor((s - s0 - ds) / 8)) mine.push({ x: pts[2][0], z: pts[2][2], r: 3.2 }); }
        } else if (sn > 0 && (gap -= ds) <= 0 && !busy(s) && R() < sn * (up ? 0.95 : 0.35)) { run = len = 8 + R() * 18; s0 = s; e = 0.45 + R() * 0.75; gap = 3 + R() * 10; tone = 0.93 + R() * 0.08; }
        const cs = (k) => [sh(foot, k), sh(dirt, k), sh(top, k), sh(back, k), sh(backF, k)];
        if (PK_LEPO) { if (sec) piece.push([i, s, sec, side]); else if (piece.length) lay(); }
        else if (sec && prev) {   // road-facing flank dirty grey fading up to white, bright crest, blue-white back
          const g = scen.get(sec[2][0], sec[2][2]), a = cs(prev.k), b = cs(sec.k), inn = [(sec[0][0] + sec[4][0] + prev[0][0] + prev[4][0]) / 4, Math.min(sec[0][1], prev[0][1], sec[4][1], prev[4][1]) - 0.8, (sec[0][2] + sec[4][2] + prev[0][2] + prev[4][2]) / 4];
          for (let k = 0; k < 4; k++) g.quadO(prev[k], sec[k], sec[k + 1], prev[k + 1], a[k], inn, null, [a[k], b[k], b[k + 1], a[k + 1]]);
        } else if (sec && !prev || !sec && prev) {   // end cap: a fan from the crest
          const c = sec || prev, f = sec ? 3 : -3, inn = [(c[0][0] + c[4][0]) / 2 + T.tx[i] * f, (c[0][1] + c[4][1]) / 2, (c[0][2] + c[4][2]) / 2 + T.tz[i] * f], g = scen.get(c[2][0], c[2][2]), q = cs(c.k);   // (inn: a point inside the piece)
          g.triO(c[0], c[1], c[2], q[0], inn, q[1], q[2]); g.triO(c[0], c[2], c[4], q[0], inn, q[2], q[4]); g.triO(c[2], c[3], c[4], q[2], inn, q[3], q[4]);
        }
        prev = sec;
      }
      if (PK_LEPO) lay();
    }
    for (const c of mine) { excl.push(c); crSoft.add(c); }   // (keeps boulders and shrubs off the banks, not the crowds)
    // old dirty drifts lying on in hollows farther out
    for (let s = 20; s < T.len - 20; s += 7) for (const side of [-1, 1]) {
      const i = T.idx(s); if (T.hy[i] < 338 || R() > 0.35) continue;
      const bar = side > 0 ? T.br[i] : T.bl[i], o = side * (bar + 6 + R() * 34), x = T.px[i] + T.nx[i] * o + (R() - 0.5) * 6, z = T.pz[i] + T.nz[i] * o + (R() - 0.5) * 6, y = pkGround(x, z);
      const rim = (pkGround(x + 6, z) + pkGround(x - 6, z) + pkGround(x, z + 6) + pkGround(x, z - 6)) / 4; if (rim < y + 0.25 || pkSlope(x, z) > 0.45 || excluded(x, z)) continue;   // only in a hollow
      const r = 2 + R() * 3.5, n = 7, a0 = R() * TAU, c = vary([0.9, 0.91, 0.96], R, 0.08), cr = vary([0.74, 0.72, 0.72], R, 0.08), ps = [];
      for (let k = 0; k < n; k++) { const a = a0 + k / n * TAU, rr = r * (0.6 + R() * 0.5) * (k % 2 ? 1 : 1.25), px = x + Math.cos(a) * rr, pz = z + Math.sin(a) * rr; ps.push([px, pkGround(px, pz) + 0.08, pz]); }
      if (ps.some(p => pkNear(p[0], p[2]).dd < 1.5)) continue;
      if (T.def.id === 'pikes') { const [cx, cz] = K.osmV(66, -36); if (Math.hypot(x - cx, z - cz) < 30) continue; }   // (not on the summit's car park)
      if (PK_LEPO) {   // (the same drift with a ragged edge and a flat top, in the ground's material)
        const m = 2 * n, on = (k, f, dy) => { const p = ps[(k >> 1) % n], u = ps[((k >> 1) + 1) % n], e = k & 1 ? 0.5 : 0, w = f * (k & 1 ? 0.75 + 0.4 * hsh(p[0], p[2]) : 0.8 + 0.2 * hsh(p[2], p[0])), px = x + (p[0] + (u[0] - p[0]) * e - x) * w, pz = z + (p[2] + (u[2] - p[2]) * e - z) * w; return [px, pkGround(px, pz) + dy, pz]; }, ga = K.flatAt(x, z)[0], top = [x, y + 0.16 + r * 0.05, z], cI = sh(c, 1.02), dn = [x, y - 50, z];
        for (let k = 0; k < m; k++) { const k1 = (k + 1) % m, a = on(k, 1, 0.05), b = on(k1, 1, 0.05), e = on(k1, 0.72, 0.13), d = on(k, 0.72, 0.13);
          ga.quadO(a, b, e, d, null, dn, [uvG(a), uvG(b), uvG(e), uvG(d)], [pkGCol(a[0], a[2]), pkGCol(b[0], b[2]), cI, cI]); ga.triO(d, e, top, cI, dn, cI, cI, uvG(d), uvG(e), uvG(top)); }
        continue;
      }
      const mid = [x, y + 0.2 + r * 0.06, z], g = K.noShadow(x, z);   // (flat on the ground: no shadow)
      for (let k = 0; k < n; k++) g.triO(ps[k], ps[(k + 1) % n], mid, cr, [x, y - 5, z], cr, c);
    }
  }

  /* ---- more of the real course: Crystal Reservoir by the start, the toll gate, the old sign at the Ski Area hairpin,
     the crowded ladder of the W's, the Summit Visitor Center (own random stream) ---- */
  function pkLandmarks2(K) {
    const R = rng(9551), { scen, excl, sStart } = K, gy = pkGround, tb = K.txt(), W1 = [1, 1, 1], PI = Math.PI;
    const stone = [0.55, 0.51, 0.47], stoneT = [0.6, 0.57, 0.52], wood = [0.47, 0.32, 0.19], woodD = [0.31, 0.21, 0.13], cream = [0.9, 0.86, 0.76];
    // local frame beyond the barrier at road s on 'side' (as in pkLandmarks): at(u, v) -> [x, z], u along the road, v out from the barrier line
    const fr = (s, side) => { const q = crAt(s), bar = side > 0 ? q.br : q.bl, tx = q.tx, tz = q.tz, ox = q.nx * side, oz = q.nz * side, x0 = q.px + ox * bar, z0 = q.pz + oz * bar;
      const dir = (a) => [tx * Math.cos(a || 0) + ox * Math.sin(a || 0), tz * Math.cos(a || 0) + oz * Math.sin(a || 0)], at = (u, v) => [x0 + tx * u + ox * v, z0 + tz * u + oz * v];
      return { at, dir, rot: (a) => { const d = dir(a); return Math.atan2(d[1], d[0]); }, hy: q.hy }; };
    const lowest = (F, u, v, a, b) => { let m = 1e9; for (const [p, q] of [[-a, -b], [a, -b], [a, b], [-a, b], [0, 0]]) { const [x, z] = F.at(u + p, v + q); m = Math.min(m, gy(x, z)); } return m; };
    const bx = (F, u, v, y, su, sy, sv, col, top, a) => { const [x, z] = F.at(u, v); box(scen.get(x, z), x, y, z, su, sy, sv, F.rot(a), col, top, true); };
    const ex = (x, z, r) => excl.push({ x, z, r });
    const free = (x, z, r) => { for (const [p, q] of [[0, 0], [r, 0], [-r, 0], [0, r], [0, -r]]) if (pkNear(x + p, z + q).dd < 1.5 || K.excluded(x + p, z + q)) return false; return true; };
    const gcol = (x, z, k) => { const c = pkGCol(x, z), m = pkGMean * (k || 1); return [c[0] * m, c[1] * m, c[2] * m]; };   // the terrain's own shade there
    const beam = (g, a, b, w, h, col) => {   // square bar from a to b (w wide, h deep): cables, lift arms, the raised barrier arm
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[2]);
      const s = l > 1e-4 ? [-d[2] / l, 0, d[0] / l] : [1, 0, 0], L = Math.hypot(...d) || 1, f = [d[0] / L, d[1] / L, d[2] / L];
      const u = [s[1] * f[2] - s[2] * f[1], s[2] * f[0] - s[0] * f[2], s[0] * f[1] - s[1] * f[0]];
      const P = (p, i, j) => [p[0] + s[0] * i * w / 2 + u[0] * j * h / 2, p[1] + s[1] * i * w / 2 + u[1] * j * h / 2, p[2] + s[2] * i * w / 2 + u[2] * j * h / 2];
      const inn = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
      for (const [i0, j0, i1, j1] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) g.quadO(P(a, i0, j0), P(a, i1, j1), P(b, i1, j1), P(b, i0, j0), col, inn);
    };
    const tq = (cx, cy, cz, fx, fz, W, H, r, tilt) => {   // text board (bottom centre cx, cy, cz) facing (fx, fz), its top leaning back by tilt; r: atlas rect [x0, y0, x1, y1] (px), the same on the back
      const ca = Math.cos(tilt || 0), sa = Math.sin(tilt || 0), ux = fz, uz = -fx, kx = -fx * H * sa, ky = H * ca, kz = -fz * H * sa;
      for (const f of [1, -1]) { const u0 = r[0] / 1024, u1 = r[2] / 1024, v1 = 1 - r[1] / 1024, v0 = 1 - r[3] / 1024, hw = W / 2 * f, ox = fx * ca * 0.03 * f, oy = sa * 0.03 * f, oz = fz * ca * 0.03 * f;
        const A = [cx + ox - ux * hw, cy + oy, cz + oz - uz * hw], B = [cx + ox + ux * hw, cy + oy, cz + oz + uz * hw], C = [B[0] + kx, B[1] + ky, B[2] + kz], D = [A[0] + kx, A[1] + ky, A[2] + kz];
        tb.quadO(A, B, C, D, W1, [cx + kx / 2 - fx * ca * f, cy + ky / 2 - sa * f, cz + kz / 2 - fz * ca * f], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); }
    };
    const sign = (F, u, v, a, W, H, r, pc) => {   // sign on two short and two tall posts, leaning back so the high cameras read it (as in pkLandmarks)
      const [x, z] = F.at(u, v), [fx, fz] = F.dir(a), y = lowest(F, u, v, W / 2, 0.6), g = scen.get(x, z), tl = 0.6, h0 = 0.75, lx = H * Math.sin(tl) + 0.08; pc = pc || [0.3, 0.2, 0.12];
      pkTabla(x, y, z, fx, fz, W, [g], () => { for (const o of [-W * 0.38, W * 0.38]) { const px = x + fz * o, pz = z - fx * o; box(g, px - fx * 0.08, y - 0.3, pz - fz * 0.08, 0.14, h0 + 0.3, 0.14, Math.atan2(fz, fx), pc, null, true); box(g, px - fx * lx, y - 0.3, pz - fz * lx, 0.14, h0 + H * Math.cos(tl) + 0.36, 0.14, Math.atan2(fz, fx), pc, null, true); }
      tq(x, y + h0, z, fx, fz, W, H, r, tl); }); ex(x, z, W / 2 + 1.5);
    };
    const pine = (x, z, h) => pkPine(scen.get(x, z), x, gy(x, z), z, h, vary(pkLT([0.1, 0.22, 0.12]), R, 0.14), R);
    const guy = (x, z, a) => K.putPerson(x, z, a, K.fans[Math.floor(R() * K.fans.length)]);   // a visitor facing yaw a (0: +z)
    const face = (x, z, tx, tz) => Math.atan2(tx - x, tz - z);   // the yaw that faces (tx, tz)

    /* Crystal Reservoir, below the road on the right just after the start: a lake sunk into the shelf beside the road. The ground is carved into a basin
       under it (the height grid and the terrain tiles it touches are rebuilt; the verge keeps its ground, the bank on the road side runs up to its outer
       edge), so its shores are natural banks rising from the water to the ground around; only where the ground falls away (the downhill end) an earth dam
       holds it: riprap, a gravel crest and a concrete spillway with its creek down into the valley. Reeds, rocks and pines on the shore */
    {
      const side = 1, s0 = sStart + 205, uc = 6, ru = 26, rv = 8.6, yw = T.hy[T.idx(s0)] - 2.2, G = PK.G, vE = 1.45;   // vE: the verge's outer edge (1.4 m beyond the barrier line)
      const L = (u, v) => fr(s0 + u, side).at(0, v);   // follows the road's bend
      const UV = (x, z) => { const n = pkNear(x, z); if (n.i < 0) return null; const s = n.i * T.ds + (x - T.px[n.i]) * T.tx[n.i] + (z - T.pz[n.i]) * T.tz[n.i], q = crAt(s);   // (its inverse)
        return q ? [s - s0, (x - q.px) * q.nx + (z - q.pz) * q.nz - q.br] : null; };
      const Rf = (t) => 1 + 0.08 * Math.sin(2 * t + 0.9) + 0.06 * Math.sin(3 * t + 2.3) + 0.04 * Math.sin(5 * t + 0.4);   // the shoreline (x the ellipse), lumpy
      let vm = 1e9; for (let k = 0; k < 72; k++) vm = Math.min(vm, rv * Rf(k / 72 * TAU) * Math.sin(k / 72 * TAU)); const vc = 3.9 - vm;   // the near shore 3.9 m beyond the barrier (the chase camera sees it)
      const bed = (d) => Math.max(yw - 1.4, yw + 0.5 * d), mix = (a, b, f) => [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f];
      // per angle round the shore: the shoreline point, its outward normal; a dam where the ground 2.5-4 m out is too low for a natural bank, else how far
      // out the bank (rising 1:2 from the water) meets the ground; on the road side where it reaches the verge's edge instead (dv), and that edge's height and colour
      const NA = 72, A = [];
      for (let k = 0; k < NA; k++) {
        const t = k / NA * TAU, Rt = Rf(t), bu = uc + ru * Rt * Math.cos(t), bv = vc + rv * Rt * Math.sin(t); let nu = Math.cos(t) / ru, nv = Math.sin(t) / rv; const nl = Math.hypot(nu, nv); nu /= nl; nv /= nl;
        const T0 = (d) => gy(...L(bu + nu * d, bv + nv * d)), dam = Math.min(T0(2.5), T0(4)) < yw + 0.6;
        let dr = 7; if (!dam) for (let d = 0; d <= 7; d += 0.25) if (yw + 0.5 * d >= T0(d) - 0.02) { dr = d; break; }
        let toe = 6; if (dam) { for (let q = 0; q < 4; q++) toe = Math.min(15, 5.2 + Math.max(0.4, yw + 1.2 - T0(toe)) / 0.55); while (toe > 6 && pkNear(...L(bu + nu * toe, bv + nv * toe)).dd < 1.6) toe -= 0.3; }   // where the dam's outer face meets the ground
        let dv = nv < -0.05 ? (vE - bv) / nv : 1e9; if (dv >= 8.4) dv = 1e9;
        const e = dv < 1e9 ? L(bu + nu * dv, bv + nv * dv) : null, yv = e ? Math.max(T.hy[T.idx(s0 + bu + nu * dv)] - 0.62, gy(e[0], e[1]) + 0.05) : 0, gv = e ? pkGCol(e[0], e[1]).map(c => c * pkGMean) : null;
        A.push({ t, bu, bv, nu, nv, dam, dr: Math.min(dr, dv), toe, dv, yv, gv, gd: PL ? Array.from({ length: 19 }, (_, q) => T0(q / 2)) : null });
      }
      if (PL) A.forEach((a, k) => { let m = 0; for (let q = -3; q <= 3; q++) { const b = A[(k + q + NA) % NA]; m += b.dv < 1e9 ? b.dv : b.dam ? 5 : b.dr; } a.de = Math.min(8.2, Math.max(1.6, a.dr + 0.15, m / 7)); });   // (how far out the natural bank reaches, evened out along the shore)
      // the basin: the grid vertices under the lake down below its bed, under the natural banks below the bank, out to where it meets the ground; between the
      // water and the verge well below the bank (5 m cells: the triangles down from the verge stay under it). The verge's own ground is left as it is
      // (the terrain tiles are made at the end of buildPikes, from the carved grid)
      let xa = 1e9, xb = -1e9, za = 1e9, zb = -1e9;
      for (const a of A) { const [x, z] = L(a.bu + a.nu * 10, a.bv + a.nv * 10); xa = Math.min(xa, x); xb = Math.max(xb, x); za = Math.min(za, z); zb = Math.max(zb, z); }
      for (let j = Math.floor((za - G.z0) / PKC); j <= Math.ceil((zb - G.z0) / PKC); j++) for (let i = Math.floor((xa - G.x0) / PKC); i <= Math.ceil((xb - G.x0) / PKC); i++) {
        const q = UV(G.x0 + i * PKC, G.z0 + j * PKC); if (!q) continue;
        const U = (q[0] - uc) / ru, V = (q[1] - vc) / rv, t = Math.atan2(V, U), d = (Math.hypot(U, V) - Rf(t)) * Math.hypot(ru * Math.cos(t), rv * Math.sin(t)), a = A[Math.round((t + TAU) / TAU * NA) % NA];
        if (d > (a.dam ? 0 : a.dr)) continue;
        const k = j * G.nx + i, tg = (d < 0 ? bed(d) : a.dv < 1e9 ? yw - 2.5 : yw + 0.5 * d) - 0.3, h = pkGH(i, j), wf = G.dd[k] >= vE ? 1 : 0;
        if (h <= tg || wf <= 0) continue;
        G.h[k] = h - wf * (h - tg);
      }
      // the shore round it (rings out along the normal): natural: the bed, the waterline, the bank up to the ground (silt, wet earth, then grass into the
      // ground's own colour); the dam: riprap, the gravel crest, the grassed outer face down to the ground
      const D = PL ? [-2.2, -1.0, 0, 0.3, 0.8, 1.7, 2.7, 3.9, 5.2, 6.6, 8.4] : [-2.2, -1.0, 0, 0.8, 1.7, 2.7, 3.9, 5.2, 6.6, 8.4], nD = D.length, sil = [0.2, 0.22, 0.16], mud = [0.27, 0.24, 0.19], bank = [0.3, 0.3, 0.19], rip = [0.43, 0.41, 0.38], grav = [0.5, 0.46, 0.38], grass = [0.32, 0.33, 0.19];
      const zg = (a, d) => { const Y = (u, v) => { const [x, z] = L(a.bu + a.nu * d + u, a.bv + a.nv * d + v); return gy(x, z); }, y0 = Y(0, 0); let m = 0;   // (how far a fold of the ground's 5 m grid stands above a straight line to the next points)
        for (const [u, v] of [[a.nu, a.nv], [-a.nu, -a.nv], [-a.nv, a.nu], [a.nv, -a.nu]]) { const e = Y(u * 1.6, v * 1.6); for (const t of [0.3, 0.6]) m = Math.max(m, Y(u * 1.6 * t, v * 1.6 * t) - y0 - (e - y0) * t); } return m; };
      const ring = A.map((a) => { const rc = vary(rip, R, 0.18); return D.map((d0, q) => {
        const nb = PL && !a.dam && a.dv > 1e8, d = a.dam && q >= nD - 2 ? (q === nD - 1 ? a.toe : (5.2 + a.toe) / 2) : nb ? (q === nD - 1 ? a.de + 1.5 : Math.min(d0, a.de)) : Math.min(d0, a.dv);   // (the dam's outer face runs down to its toe; on the road side the bank ends at the verge)
        const [x, z] = L(a.bu + a.nu * d, a.bv + a.nv * d), gt = gy(x, z), gc = a.gv || gcol(x, z); let y, c;   // (by the road: the verge's colour)
        if (d >= a.dv) return [[x, Math.max(a.yv, yw + 0.5 * d), z], gc, 0];   // (meets the verge's outer edge)
        if (q === nD - 1) return [[x, gt - (nb ? 0.14 : a.dam ? 0.1 : 0.3), z], gc];
        if (a.dam) { y = d < 2.4 ? yw + 0.5 * d : d < 5.2 ? yw + 1.2 : yw + 1.2 - 0.55 * (d - 5.2); if (y < gt) return [[x, gt - 0.25, z], gc];
          c = d < 2.4 ? rc : d < 5.3 ? grav : mix(grass, gc, sstep(5.2, a.toe, d)); return [[x, Math.max(y, gt + 0.03), z], c, d < 5.3 ? 1 : 0]; }
        if (d > a.dr && !PL) return [[x, gt - 0.25, z], gc];
        y = Math.max(d < 0 ? bed(d) : yw + 0.5 * d, gt + 0.03);
        if (PL && d >= 0) { const l = yw + 0.5 * d, g1 = gt + 0.05 + zg(a, d), f = d * 2, i = Math.floor(f), o = a.gd[i] + (a.gd[i + 1] - a.gd[i]) * (f - i);   // (o: the ground as it was before the basin was cut; away from the road the bank runs out into the ground as it is now, so no crest with a hollow behind it)
          y = Math.max(g1, nb ? l + (g1 - l) * sstep(1.2, Math.max(a.de, 1.7), d) : Math.min(l, o + 0.04)); } const hh = y - yw;
        if (PL) { const up = 0.66 + 0.26 * Math.sin(a.t * 6 + 1.3) + 0.14 * Math.sin(a.t * 15 + 0.4), pe = sstep(up, up + 0.42, hh), dr = sstep(0.06, 0.34, hh);   // (the water stands below its spring level: wet gravel, then a pale band of bare granite gravel, then the ground's own grass)
          return [[x, y, z], hh < -0.08 ? sil : mix(mix([0.25, 0.215, 0.17], [0.52, 0.45, 0.375], dr), gc, pe), hh < -0.08 ? 0 : 1 - pe]; }
        c = hh < -0.08 ? sil : hh < 0.12 ? mud : hh < 0.45 ? mix(mud, bank, sstep(0.12, 0.45, hh)) : mix(bank, gc, sstep(0.45, 1.2, hh));
        return [[x, y, z], c]; }); });
      const rN = PL ? ring.map((P, k) => P.map((p, q) => { const e = ring[(k + 1) % NA][q][0], f = ring[(k + NA - 1) % NA][q][0], c = P[Math.min(q + 1, nD - 1)][0], o = P[Math.max(q - 1, 0)][0], u = [0, 1, 2].map(i => e[i] - f[i]), v = [0, 1, 2].map(i => c[i] - o[i]), [x, , z] = p[0];   // (the bank's normals, running out into the ground's own)
        let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n), m = q < 2 ? 0 : 1 - (p[2] || 0), h = [gy(x - 5, z) - gy(x + 5, z), 10, gy(x, z - 5) - gy(x, z + 5)], lh = Math.hypot(...h); n = l < 1e-6 ? [0, 1, 0] : n.map(w => w / l * (n[1] < 0 ? -1 : 1));
        return plN(...n.map((w, i) => w * (1 - m) + h[i] / lh * m)); })) : null;
      for (let k = 0; k < NA; k++) { const P = ring[k], Q = ring[(k + 1) % NA], k1 = (k + 1) % NA, gl = PL && !A[k].dam && !A[k1].dam, g = K.noShadow(P[2][0][0], P[2][0][2]);   // (the shore lies on the ground: no shadow)
        for (let q = 0; q < nD - 1; q++) { const cs = [P[q][1], Q[q][1], Q[q + 1][1], P[q + 1][1]]; if (PK_LEPO) pkKrpa(K, P[q][0], Q[q][0], Q[q + 1][0], P[q + 1][0], cs, PL ? [P[q][2] || 0, Q[q][2] || 0, Q[q + 1][2] || 0, P[q + 1][2] || 0] : null, gl ? [rN[k][q], rN[k1][q], rN[k1][q + 1], rN[k][q + 1]] : null, PK_REDKO); else g.quadUp(P[q][0], Q[q][0], Q[q + 1][0], P[q + 1][0], cs); } }   // (the shore's shingle: cover below 0, so that no turf is painted on it)
      // the water: a polar grid out a little under the shore; teal, darker in the deep middle, lighter over the shallows (uv in metres: the texture scrolls, out.dyn.water)
      const wg = new GB(true), WR = [0.12, 0.35, 0.58, 0.77, 0.9, 0.96, 1.0, 1.06], NW = 60, wc = [[0.74, 0.8, 0.8], [0.76, 0.82, 0.82], [0.83, 0.88, 0.87], [0.96, 1.0, 0.95], [1.14, 1.17, 1.02], [1.23, 1.25, 1.05], [1.32, 1.33, 1.08], [1.32, 1.33, 1.08]];
      const WF = [0, 0, 0, 0, 0, 0.5, 1, 1], fm = new Map(), fk = (x, z) => x.toFixed(2) + ',' + z.toFixed(2);   // the foam line along the shore (per ring; looked up per vertex by its position)
      const wp = WR.map((f, q) => { const row = []; for (let k = 0; k < NW; k++) { const t = k / NW * TAU, r = Rf(t) * f, [x, z] = L(uc + ru * r * Math.cos(t), vc + rv * r * Math.sin(t)); row.push([x, yw, z]); fm.set(fk(x, z), WF[q]); } return row; });
      const wuv = (p) => [p[0] / 12, p[2] / 12], [mx0, mz0] = L(uc, vc), m0 = [mx0, yw, mz0];
      for (let k = 0; k < NW; k++) { const a = wp[0][k], b = wp[0][(k + 1) % NW]; wg.triO(m0, a, b, wc[0], [mx0, yw - 5, mz0], wc[0], wc[0], wuv(m0), wuv(a), wuv(b)); }
      for (let r = 0; r < WR.length - 1; r++) for (let k = 0; k < NW; k++) { const a = wp[r][k], b = wp[r][(k + 1) % NW], c = wp[r + 1][(k + 1) % NW], d = wp[r + 1][k];
        wg.quadUp(a, b, c, d, [wc[r], wc[r], wc[r + 1], wc[r + 1]], [wuv(a), wuv(b), wuv(c), wuv(d)]); }
      // its shader (the map's scrolling offset, out.dyn.water, is the clock: every wave's phase an integer number of turns per wrap, so no jump): wavelets ruffle the
      // normal (the sun glints off them), the sky mirrored by a Fresnel term (paler toward the far side, where the view grazes it), a warm sheen towards the low sun
      // where no shadow falls, the foam line lapping at the shore
      const wgm = wg.geometry(), pa = wgm.attributes.position, fo = new Float32Array(pa.count); for (let k = 0; k < pa.count; k++) fo[k] = fm.get(fk(pa.getX(k), pa.getZ(k))) || 0; wgm.setAttribute('foam', new THREE.BufferAttribute(fo, 1));
      const wmt = new THREE.MeshPhongMaterial({ map: K.tex.water, color: 0x80865c, shininess: 70, specular: PK_LEPO ? 0x141a1c : 0x5d7a80, vertexColors: true }), f3 = (v) => v.toFixed(3);
      const wav = (PK_LEPO ? [[0.94, 0.34, 1.9, 20, 0.0095], [0.7, 0.72, 1.27, 25, 0.007], [0.42, 0.91, 0.83, 30, 0.0045], [1, 0.02, 0.56, 37, 0.003], [0.8, 0.6, 0.41, 43, 0.002]] : [[0.8, 0.6, 3.1, 14, 0.028], [-0.5, 0.87, 1.9, 19, 0.018], [0.97, -0.26, 1.2, 29, 0.01], [-0.9, -0.44, 0.75, 41, 0.006]]).map(([dx, dz, l, n, a]) => { const f = TAU / l;
        return 'pkG += ' + f3(a * f) + ' * vec2( ' + f3(dx) + ', ' + f3(dz) + ' ) * cos( dot( ' + (PK_LEPO ? 'pkW' : 'vLw.xy') + ', vec2( ' + f3(dx * f) + ', ' + f3(dz * f) + ' ) ) + pkPh * ' + n.toFixed(1) + ' );\n'; }).join('');
      wmt.onBeforeCompile = (sh) => {
        if (PK_LEPO) sh.fragmentShader = sh.fragmentShader.replace('#include <map_fragment>', '').replace('#include <color_fragment>', [   // (a cold mountain reservoir: dark blue-green over the deep, the brown silt showing through in the shallows, faint wind lanes; no bright web of light on it)
          'vec3 pkN1 = texture2D( pkRub, vLw.xy / 23.0 ).rgb, pkN2 = texture2D( pkRub, vLw.yx / 7.3 + 0.37 ).rgb;',
          'vec2 pkW = vLw.xy + 0.7 * ( vec2( pkN1.b, pkN2.b ) - 0.5 ) + 0.16 * vec2( sin( vLw.y * 1.31 + vLw.x * 0.57 ), sin( vLw.x * 1.17 - vLw.y * 0.71 ) ), pkG = vec2( 0.0 );',
          'float pkPh = 6.2831853 * vLw.z;\n' + wav + 'float pkGu = smoothstep( 0.36, 0.66, pkN1.b * 0.65 + pkN2.b * 0.35 );\npkG *= mix( 0.25, 1.3, pkGu );',
          'float pkDp = smoothstep( 0.8, 1.27, vColor.r + 0.1 * ( pkN2.b - 0.5 ) );',
          'vec3 pkBt = vec3( 0.3, 0.255, 0.195 ) * ( 0.45 + 0.8 * texture2D( pkRub, vLw.xy / 3.1 + pkG * 0.3 ).r ) * mix( vec3( 0.34, 0.6, 0.52 ), vec3( 1.0 ), pkDp );',
          'diffuseColor.rgb = mix( vec3( 0.034, 0.078, 0.08 ), pkBt, pkDp * pkDp );'].join('\n'));
        if (PK_LEPO) sh.uniforms.pkRub = { value: pkRubTex() };
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float foam;\nvarying float vFoam;\nvarying vec3 vLw;')
          .replace('#include <begin_vertex>', '#include <begin_vertex>\nvFoam = foam;\nvLw = vec3( position.x - ' + f3(mx0) + ', position.z - ' + f3(mz0) + ', uvTransform[ 2 ].x );');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vFoam;\nvarying vec3 vLw;' + (PK_LEPO ? '\nuniform sampler2D pkRub;' : ''))
          .replace('#include <normal_fragment_maps>', '#include <normal_fragment_maps>\n' + (PK_LEPO ? '' : 'float pkPh = 6.2831853 * vLw.z;\nvec2 pkG = vec2( 0.0 );\n' + wav) +
            'pkG *= 1.0 - 0.6 * vFoam;\nnormal = normalize( ( viewMatrix * vec4( -pkG.x, 1.0, -pkG.y, 0.0 ) ).xyz );')
          .replace('#include <envmap_fragment>', [
            'vec3 pkR = reflect( -geometry.viewDir, normal ), pkRw = ( vec4( pkR, 0.0 ) * viewMatrix ).xyz;',
            'float pkF = pow( 1.0 - clamp( dot( normal, geometry.viewDir ), 0.0, 1.0 ), ' + (PK_LEPO ? '2.2' : '1.7') + ' );',
            'vec3 pkSky = mix( vec3( 0.86, 0.84, 0.82 ), vec3( 0.55, 0.68, 0.9 ), smoothstep( 0.05, 0.75, pkRw.y ) );',
            PK_LEPO ? '#ifdef USE_FOG\npkSky = fogColor * mix( vec3( 1.0 ), vec3( 0.62, 0.78, 1.0 ), smoothstep( 0.05, 0.75, pkRw.y ) );\n#endif' : '',   // (the paved road: the sky of the moment; it was as bright at night and in the rain as by day)
            'outgoingLight = mix( outgoingLight, pkSky, clamp( ' + (PK_LEPO ? '0.05' : '0.04') + ' + 0.95 * pkF, 0.0, 0.65 ) );',
            '#if NUM_DIR_LIGHTS > 0',
            'vec3 pkU = max( dot( normal, directionalLights[ 0 ].direction ), 0.0 ) * directionalLights[ 0 ].color * diffuseColor.rgb;',
            'float pkSh = clamp( dot( reflectedLight.directDiffuse, vec3( 1.0 ) ) / max( dot( pkU, vec3( 1.0 ) ), 1e-4 ), 0.0, 1.0 ), pkSd = max( dot( pkR, directionalLights[ 0 ].direction ), 0.0 );',
            PK_LEPO ? 'outgoingLight += pkU * ( 1.0 - pkSh ) * 0.45;' : '',   // (a shadow falls on deep clear water only weakly)
            'outgoingLight += directionalLights[ 0 ].color * pkSh * ( ' + (PK_LEPO ? '0.07 * pow( pkSd, 5.0 ) + 0.5 * pow( pkSd, 320.0 )' : '0.16 * pow( pkSd, 5.0 ) + 1.4 * pow( pkSd, 90.0 )') + ' );',
            '#endif',
            'float pkFo = smoothstep( 0.45, 0.95, vFoam + 0.14 * sin( pkPh * 9.0 + vLw.x * 0.9 + vLw.y * 1.3 ) ) * ( 0.7 + 0.3 * sin( vLw.x * 3.1 - vLw.y * 2.3 ) );',
            'vec3 pkL = ( reflectedLight.directDiffuse + reflectedLight.indirectDiffuse ) / max( diffuseColor.rgb, vec3( 0.03 ) );',
            'outgoingLight = mix( outgoingLight, vec3( 0.8, 0.82, 0.8 ) * pkL, ' + (PK_LEPO ? '0.05' : '0.85') + ' * pkFo );'].join('\n'));
      };
      { const key = PK_LEPO ? 'pkLake4' : 'pkLake'; wmt.customProgramCacheKey = () => key; }
      const wm = new THREE.Mesh(wgm, wmt);
      wm.receiveShadow = true; wm.matrixAutoUpdate = false; K.root.add(wm); K.out.dyn.water = K.tex.water;
      // the spillway where the dam's outer face drops the most (towards the valley): a concrete lip at the water, a slab across the crest, the chute with its
      // walls down the face, a stilling basin at the foot, rocks, the creek winding on down the slope
      let sp = null; for (const a of A) if (a.dam && a.nv > 0.3) { const h = yw + 1.2 - gy(...L(a.bu + a.nu * 8.4, a.bv + a.nv * 8.4)); if (!sp || h > sp.h) sp = Object.assign({ h }, a); }
      if (sp) { const [bx, bz] = L(sp.bu, sp.bv), [ox, oz] = L(sp.bu + sp.nu, sp.bv + sp.nv), nl = Math.hypot(ox - bx, oz - bz), nx = (ox - bx) / nl, nz = (oz - bz) / nl, rot = Math.atan2(nz, nx), g = scen.get(bx, bz), conc = [0.72, 0.71, 0.68], cw = 2.6;
        const P = (d, w) => [bx + nx * d - nz * w, bz + nz * d + nx * w];
        { const [x, z] = P(-0.3, 0); box(g, x, yw - 0.62, z, 1.2, 0.74, cw + 0.8, rot, conc); }   // the lip
        { const [x, z] = P(3.8, 0); box(g, x, yw + 0.96, z, 3.2, 0.3, cw + 0.8, rot, conc, [0.6, 0.6, 0.58]); }   // across the crest
        let d1 = 5.2; while (d1 < 16 && gy(...P(d1, 0)) < yw + 1.2 - 0.55 * (d1 - 5.2)) d1 += 0.4;   // the foot of the face
        const n = Math.max(3, Math.round((d1 - 5.2) / 1.3)), L1 = (d1 - 5.2) / n + 0.12;
        for (let q = 0; q < n; q++) { const d = 5.2 + (d1 - 5.2) * (q + 0.5) / n, y = yw + 1.2 - 0.55 * (d - 5.2), [x, z] = P(d, 0);
          box(g, x, y - 0.5, z, L1, 0.5, cw, rot, conc, [0.52, 0.6, 0.62]); for (const w of [-1, 1]) { const [x2, z2] = P(d, w * (cw / 2 + 0.15)); box(g, x2, y - 0.5, z2, L1, 1.0, 0.3, rot, conc); } }
        const [px2, pz2] = P(d1 + 1.7, 0); box(g, px2, gy(px2, pz2) - 0.3, pz2, 3.2, 0.4, cw + 1.4, rot, conc, [0.3, 0.44, 0.48]);
        for (let q = 0; q < 5; q++) { const a = R() * TAU, dd = 2.4 + R() * 1.6, x = px2 + Math.cos(a) * dd, z = pz2 + Math.sin(a) * dd; rock(g, x, gy(x, z) + 0.1, z, 0.5 + R() * 0.4, 0.45, 0.5 + R() * 0.3, R() * TAU, vary([0.52, 0.47, 0.43], R, 0.15), R, 0.3); }
        { let x = px2 + nx * 1.8, z = pz2 + nz * 1.8, hx = nx, hz = nz, prev = null; const cw2 = [0.13, 0.24, 0.25], cb = [0.3, 0.27, 0.2];   // the creek, downhill
          for (let q = 0; q < 14; q++) { const gxx = gy(x + 1, z) - gy(x - 1, z), gzz = gy(x, z + 1) - gy(x, z - 1), gl = Math.hypot(gxx, gzz) || 1; hx = hx * 0.6 - gxx / gl * 0.4; hz = hz * 0.6 - gzz / gl * 0.4; const hl = Math.hypot(hx, hz); hx /= hl; hz /= hl;
            const w = 0.45 + 0.1 * Math.sin(q * 1.7), cur = [-w - 0.5, -w, w, w + 0.5].map((o) => [x - hz * o, gy(x - hz * o, z + hx * o) + 0.05, z + hx * o]);
            if (prev) { const gg = K.noShadow(x, z); gg.quadUp(prev[0], prev[1], cur[1], cur[0], [cb, cw2, cw2, cb]); gg.quadUp(prev[1], prev[2], cur[2], cur[1], [cw2, cw2, cw2, cw2]); gg.quadUp(prev[2], prev[3], cur[3], cur[2], [cw2, cb, cb, cw2]); }
            if (q % 3 === 0) ex(x, z, 2.5); prev = cur; x += hx * 1.7; z += hz * 1.7; if (pkNear(x, z).dd < 3) break; } }
        ex(px2, pz2, 5); }
      // reeds in the shallows and rocks at the water's edge on the natural shores, grass tufts on the banks, pines round the rim, two anglers on the road side
      const reedC = [[0.42, 0.45, 0.2], [0.5, 0.47, 0.24], [0.36, 0.41, 0.19], [0.55, 0.5, 0.27]], tuftC = [[0.46, 0.47, 0.24], [0.4, 0.44, 0.2], [0.52, 0.5, 0.28]];
      const brY = (x, z) => { const q = UV(x, z); if (!q) return gy(x, z); const U = (q[0] - uc) / ru, V = (q[1] - vc) / rv, t = Math.atan2(V, U), d = (Math.hypot(U, V) - Rf(t)) * Math.hypot(ru * Math.cos(t), rv * Math.sin(t)); return Math.max(gy(x, z), d < 0 ? bed(d) : Math.min(yw + 0.5 * d, yw + 1.6)); };   // (the bank as it is drawn: the grid under it lies lower)
      for (let k = 0; k < NA; k += 2) { const a = A[k]; if (a.dam || R() > 0.5) continue;
        const d0 = -0.6 + R() * 0.6, [cx, cz] = L(a.bu + a.nu * d0, a.bv + a.nv * d0), g = PL ? plSlep : K.noShadow(cx, cz), n = 5 + Math.floor(R() * 5); if (pkNear(cx, cz).dd < 2.5) continue;
        for (let q = 0; q < n; q++) { const x = cx + (R() - 0.5) * 1.5, z = cz + (R() - 0.5) * 1.5, y = Math.max(gy(x, z), yw - 0.35), c = reedC[Math.floor(R() * 4)];
          cone(g, x, y, z, 0.035 + R() * 0.025, yw - y + 0.7 + R() * 0.75, 3, c, [c[0] * 1.3, c[1] * 1.22, c[2] * 1.1], R() * TAU); } }
      for (let k = 1; k < NA; k += 4) { const a = A[k]; if (a.dam || R() > 0.55) continue; const d = -0.5 + R() * 1.5, [x, z] = L(a.bu + a.nu * d, a.bv + a.nv * d); if (pkNear(x, z).dd < 2.5) continue;
        const fk = PL && pkNear(x, z).dd > 8 ? 0.35 + 1.2 * plH(x, z, 6102)() ** 2 : 1;
        rock(scen.get(x, z), x, Math.max(gy(x, z), yw - 0.25) + 0.15 * fk, z, (0.5 + R() * 0.7) * fk, (0.45 + R() * 0.35) * (0.3 + 0.7 * fk), (0.5 + R() * 0.6) * fk, R() * TAU, vary([0.54, 0.49, 0.45], R, 0.14), R, 0.3); }
      if (PL) { const Q = rng(61871); for (let k = 0; k < 90; k++) { const a = A[Math.floor(Q() * NA)], d = -0.35 + Q() * Q() * 1.9, r0 = 0.07 + Q() * Q() * 0.24, [x, z] = L(a.bu + a.nu * d, a.bv + a.nv * d), c = vary([0.55, 0.48, 0.42], Q, 0.16), q = Q(); if (a.dam || pkNear(x, z).dd < 2.5) continue;   // small granite stones along the waterline
        rock(scen.get(x, z), x, brY(x, z) + r0 * 0.25, z, r0 * (0.9 + q * 0.5), r0 * 0.75, r0, q * 9, c, Q, 0.3); } }
      for (let k = 0; k < 40; k++) { const a = A[Math.floor(R() * NA)]; if (a.dam || a.dr < 0.8) continue; const d = 0.4 + R() * (a.dr - 0.3), [x, z] = L(a.bu + a.nu * d, a.bv + a.nv * d); if (pkNear(x, z).dd < 2) continue;
        const y = gy(x, z), c = tuftC[Math.floor(R() * 3)], g = PL ? plSlep : K.noShadow(x, z); for (let q = 0; q < 2; q++) cone(g, x + (R() - 0.5) * 0.5, y, z + (R() - 0.5) * 0.5, 0.12 + R() * 0.1, 0.3 + R() * 0.35, 4, vary(c, R, 0.12), [c[0] * 1.25, c[1] * 1.2, c[2] * 1.1], R() * TAU); }
      for (let k = 0; k < 30; k++) { const a = A[Math.floor(R() * NA)]; if (a.dam) continue; const d = a.dr + 1.5 + R() * 7, [x, z] = L(a.bu + a.nu * d, a.bv + a.nv * d);
        if (gy(x, z) < yw + 0.4 || !free(x, z, 1.5)) continue; pine(x, z, 6 + R() * 5.5); }
      for (const t of [-1.75, -1.35]) { const a = A[Math.round((t + TAU) / TAU * NA) % NA]; if (a.dam) continue; const d = Math.min(a.dr, 1.4) - 0.3, [x, z] = L(a.bu + a.nu * d, a.bv + a.nv * d);
        if (pkNear(x, z).dd >= 2) guy(x, z, face(x, z, ...L(a.bu - a.nu * 5, a.bv - a.nv * 5))); }
      for (let u = uc - ru - 4; u <= uc + ru + 4; u += 8) { const [x, z] = L(u, vc); ex(x, z, rv + 5.5); }
      for (let k = 0; k < NA; k += 4) if (A[k].dam) { const a = A[k], [x, z] = L(a.bu + a.nu * 5.5, a.bv + a.nv * 5.5); ex(x, z, 4.5); }   // (no trees on the dam)
      sign(fr(s0 + uc - ru - 9, side), 0, 2.6, PI + 0.35, 4.4, 1.1, [0, 256, 1024, 512]);
    }

    /* the toll gate at the foot of the highway, behind the start: a canopy on stone pillars high over the road ("PIKES PEAK HIGHWAY" on its fascia),
       a log booth on the left with its barrier arm raised clear of the road */
    {
      const s0 = 17.5, q = crAt(s0), hd = Math.atan2(q.tz, q.tx), y = q.hy, FL = fr(s0, -1), FR = fr(s0, 1), yT = y + 6.1;
      const pil = [0.54, 0.5, 0.46], roofT = [0.22, 0.32, 0.25], fas = [0.36, 0.24, 0.15];
      for (const [F, v] of [[FL, 4.9], [FR, 1.9]]) for (const u of [-2.2, 2.2]) { const [x, z] = F.at(u, v), g = scen.get(x, z), yb = gy(x, z) - 0.4;
        box(g, x, yb, z, 0.9, 1.4, 0.9, hd, vary(pil, R, 0.06)); box(g, x, yb + 1.4, z, 0.7, yT - yb - 1.4, 0.7, hd, vary(pil, R, 0.06)); }
      const L1 = q.bl + 5.5, L2 = q.br + 2.7, cx = q.px + q.nx * (L2 - L1) / 2, cz = q.pz + q.nz * (L2 - L1) / 2, g = scen.get(q.px, q.pz);
      box(g, cx, yT, cz, 5.6, 0.2, L1 + L2, hd, [0.7, 0.66, 0.6]);   // soffit
      box(g, cx, yT + 0.2, cz, 6.2, 1.15, L1 + L2 + 0.6, hd, fas, roofT);   // fascia and the green metal roof
      for (const f of [1, -1]) tq(q.px + q.tx * f * 3.14, yT + 0.25, q.pz + q.tz * f * 3.14, q.tx * f, q.tz * f, 8.4, 1.05, [0, 0, 1024, 128], 0);
      if (!PK_REDKO) for (const o of [-4.6, 4.6]) box(g, q.px + q.nx * o, yT + 1.3, q.pz + q.nz * o, 0.2, 1.3, 0.2, hd, [0.2, 0.2, 0.2]);
      if (!PK_REDKO) tq(q.px - q.tx * 0.3, yT + 1.4, q.pz - q.tz * 0.3, -q.tx, -q.tz, 11.2, 1.4, [0, 0, 1024, 128], 0.55);   // and on a board on the roof, leaning back (read from the cars coming up the paddock)
      // the booth: log walls, a band of windows all round, a gable roof; the barrier arm on its post, raised
      const [bx0, bz0] = FL.at(0, 2.95), by = gy(bx0, bz0) - 0.2, rb = FL.rot(), gb = scen.get(bx0, bz0);
      box(gb, bx0, by - 0.2, bz0, 4.0, 0.6, 3.0, rb, stone, stoneT); box(gb, bx0, by + 0.4, bz0, 3.6, 2.5, 2.6, rb, [0.5, 0.34, 0.2]);
      box(gb, bx0, by + 1.35, bz0, 3.66, 0.95, 2.66, rb, [0.17, 0.22, 0.27]); gable(gb, bx0, by + 2.9, bz0, 4.4, 3.4, 1.0, rb, [0.2, 0.3, 0.23], [0.5, 0.34, 0.2]);
      { const [fx, fz] = FL.dir(-PI / 2), [x, z] = FL.at(0, 2.95 - 1.34); tq(x, by + 0.55, z, fx, fz, 2.4, 0.3, [512, 128, 1024, 192], 0); }
      const [px, pz] = FL.at(-2.6, 1.7), py = gy(px, pz), [ox, oz] = FL.dir(-PI / 2), ang = 1.3, Lr = 4.4, p0 = [px, py + 1.0, pz], gp = scen.get(px, pz);
      box(gp, px, py - 0.2, pz, 0.4, 1.3, 0.4, rb, [0.95, 0.78, 0.1]); box(gp, px, py + 0.85, pz, 0.62, 0.35, 0.62, rb, [0.18, 0.18, 0.2]);
      for (let k = 0; k < 6; k++) { const a0 = k / 6 * Lr, a1 = (k + 1) / 6 * Lr, P = (a) => [px + ox * Math.cos(ang) * a, p0[1] + Math.sin(ang) * a, pz + oz * Math.cos(ang) * a];
        beam(gp, P(a0), P(a1), 0.13, 0.13, k % 2 ? [0.85, 0.12, 0.1] : [0.95, 0.95, 0.93]); }
      ex(bx0, bz0, 5);
    }

    /* the Ski Area hairpin: the faded sign on the flat ground outside it, facing the cars braking for it. The old ski lift that stood here (terminals, towers,
       the rope and chairs, a rack of chairs) is gone (23. 12. 2026, card 319): OpenStreetMap has no lift by this road. Its clearing stays on the gravel road: the same exclusion
       circles in the same order (where the terminals, the towers, the line and the rack were), and R keeps its sequence (the 38 draws the lift made), so the
       forest, the rocks and everything else on the mountain stand where they did. The paved road (24. 12. 2026): no board and no clearing, OpenStreetMap has unbroken forest there */
    const hpS = T.corners.find(c => c.sev >= 3 && Math.abs((c.i0 + c.i1) / 2 * T.ds - sStart - 1959) < 40);
    if (hpS && PK_REDKO) { for (let q = 0; q < 38; q++) R(); }
    else if (hpS) {
      const sA = (hpS.i0 + hpS.i1) / 2 * T.ds, side = -hpS.dir, F = fr(sA, side);   // the apex's frame: u along the road there, v out beyond the barrier (away from the bend)
      const uL = -3, [wx, wz] = F.at(uL, 5.2), [gx, gz] = F.dir(PI / 2), [px, pz] = F.dir(0), at = (d, w) => [wx + gx * d + px * w, wz + gz * d + pz * w];
      const rackOK = free(...at(0.3, -6.2), 2.6), dT = 46; let nT = 0;
      ex(...at(-0.8, 4.6), 4.5); ex(wx, wz, 5.5);
      const freeT = free(...at(dT, 0), 2.5);
      for (const d of [11, 23, 35]) { const [x, z] = at(d, 0); if (!free(x, z, 1.5)) break; ex(x, z, 5); nT++; }
      if (freeT && nT === 3) { ex(...at(dT + 1.2, 4.6), 4.5); ex(...at(dT, 0), 5.5); }
      for (let d = 4; d < (freeT && nT === 3 ? dT : 35) + 4; d += 6) ex(...at(d, 0), 6);
      if (rackOK) ex(...at(0.3, -6.2), 3.5);
      for (let q = 0; q < 38; q++) R();
      sign(F, uL - 15, 3.4, -PI / 2 + 0.3, 5.2, 1.3, [0, 512, 1024, 768], [0.28, 0.26, 0.24]);
    }

    /* the W's: fans camp on the slopes between the legs of the ladder: tents, flags on tall poles, cars parked on the flatter shelves, groups watching */
    {
      const a0 = sStart + 2880, a1 = sStart + 3450, camps = [], flagC = [[[0.85, 0.12, 0.1], [0.95, 0.95, 0.95], [0.15, 0.3, 0.75]], [[0.1, 0.45, 0.2], [0.95, 0.95, 0.95], [0.85, 0.12, 0.1]], [[0.98, 0.8, 0.1], [0.12, 0.12, 0.14], [0.98, 0.8, 0.1]], [[0.15, 0.35, 0.8], [0.98, 0.8, 0.1], [0.15, 0.35, 0.8]], [[0.95, 0.5, 0.1], [0.95, 0.95, 0.95], [0.2, 0.6, 0.3]]];
      const wind = 2.2;   // the flags all stream the same way
      const flag = (x, z, h) => { const y = gy(x, z), g = scen.get(x, z), c = flagC[Math.floor(R() * flagC.length)], wx = Math.cos(wind), wz = Math.sin(wind);
        cyl(g, x, y - 0.2, z, 0.05, h + 0.2, 5, [0.82, 0.82, 0.84]);
        (K.out.pkFl || (K.out.pkFl = [])).push([x + wx * 0.05, y + h - 0.03, z + wz * 0.05, wind, [[c[0]], [c[1]], [c[2]]], 2.2, 1.26]); };   // (the cloth: pkAmbient's waving flags)
      for (let s = a0; s < a1; s += 11) for (const side of [-1, 1]) for (const v of [4, 8.5, 14, 21]) {
        if (R() > 0.45) continue;
        const [x, z] = fr(s, side).at((R() - 0.5) * 8, v), nn = pkNear(x, z); if (nn.dd < 3.5 || nn.i < 0) continue;
        const y = gy(x, z); if (y < T.hy[nn.i] - 1.5 || pkSlope(x, z) > 0.36 || K.excluded(x, z)) continue;
        if (camps.some(c => (c[0] - x) ** 2 + (c[1] - z) ** 2 < 15 * 15)) continue;
        const ri = nn.i, rx = T.px[ri], rz = T.pz[ri], yaw = face(x, z, rx, rz), rot = Math.atan2(rz - z, rx - x) + PI / 2;   // (tents and cars side-on to the road)
        camps.push([x, z]);
        const off = PK_REDKO && camps.length % 2 === 0;   // (the thinner crowd: this camp is left out; its random numbers are drawn and its place is kept all the same)
        if (free(x, z, 2.2)) { const tc = K.fans[Math.floor(R() * K.fans.length)]; if (!off) K.tent(x, z, rot, tc); K.CR.block(x, z, 3.6, 3.6, rot); }
        const fx = x + Math.cos(rot) * 2.8, fz = z + Math.sin(rot) * 2.8; if (free(fx, fz, 0.5)) { if (off) { R(); R(); } else flag(fx, fz, 5.2 + R() * 1.5); }
        const cxp = x - Math.cos(rot) * 5.2, czp = z - Math.sin(rot) * 5.2;
        if (R() < 0.6 && pkSlope(cxp, czp) < 0.3 && free(cxp, czp, 2.6)) { const cc = vary(K.fans[Math.floor(R() * K.fans.length)], R, 0.2); if (!off) K.carPk(cxp, czp, rot, cc); K.CR.block(cxp, czp, 4.8, 2.4, rot); }
        const tx = x + (rx - x) * 0.25, tz = z + (rz - z) * 0.25;   // the group: between the tent and the road, facing it
        for (let k = 0, n = 3 + Math.floor(R() * 5); k < n; k++) { const qx = tx + (R() - 0.5) * 5, qz = tz + (R() - 0.5) * 5; if (pkNear(qx, qz).dd < 1.6) continue; pkSkip = off; guy(qx, qz, yaw + (R() - 0.5) * 0.8); pkSkip = false; }
        ex(x, z, 5.5);
      }
      for (let s = a0 + 5; s < a1; s += 23) { const side = R() < 0.5 ? 1 : -1, [x, z] = fr(s, side).at(0, 2.2 + R() * 2); if (free(x, z, 0.6) && pkSlope(x, z) < 0.8) flag(x, z, 4.6 + R() * 1.2); }   // single flags by the barriers
    }

    /* the Summit Visitor Center (2021) on its pad (K.padH: left of the gravel road, right of the paved one as in OpenStreetMap): long and low, set into the slope, stone walls, a band of dark
       glass towards the road, a big glass front and a terrace facing the view, a flat green roof with a raised clerestory */
    {
      const pd = K.padH, { hd, tx, tz, nx, nz, k: SC } = pd;   // +n: towards the road; SC: its size (paved road: 51 x 18 m and the terrace, nearer the real one)
      const at = (a, b) => [pd.x + (tx * a + nx * b) * SC, pd.z + (tz * a + nz * b) * SC], Lb = 34, Db = 12, c0 = -2.5, y0 = pd.h + 0.15, H = 4.6;
      const g = scen.get(pd.x, pd.z), B = (a, b, y, sa, sy, sb, col, top) => { const [x, z] = at(a, b); box(g, x, y, z, sa * SC, sy, sb * SC, hd, col, top, true); };
      const stn = [0.5, 0.45, 0.41], stnL = [0.6, 0.55, 0.5], glass = [0.1, 0.13, 0.16], glassR = [0.2, 0.26, 0.3], mull = [0.3, 0.3, 0.31], roofG = [0.33, 0.42, 0.2];
      let lo = 1e9; for (let a = -Lb / 2; a <= Lb / 2; a += 4) for (let b = c0 - Db / 2 - 6; b <= c0 + Db / 2; b += 3) lo = Math.min(lo, gy(...at(a, b)));
      B(0, c0 - 3, lo - 0.5, Lb + 1, y0 - lo + 0.5, Db + 6.4, stn, [0.62, 0.6, 0.57]);   // the plinth under the building and its terrace, down to the slope
      if (PK_REDKO) { B(0, c0, y0, Lb, H, Db - 0.2, stn); B(0, c0 - Db / 2 + 0.2, y0, Lb - 1, H, 0.4, glass); }   // (demo, round 2: glass only where it shows, on the view side: the whole body's lit panes came through the stone walls at night)
      else B(0, c0, y0, Lb, H, Db, glass);   // the glass body
      B(0, c0 + Db / 2 - 0.35, y0, Lb + 0.2, H - 0.05, 0.8, stn);   // stone wall towards the road, a band of dark glass high in it (right of the name)
      B(6.5, c0 + Db / 2 + 0.02, y0 + 2.9, 15, 0.85, 0.12, glassR);
      if (PK_REDKO) for (let k = 0; k <= 8; k++) B(-1 + k * 1.875, c0 + Db / 2 + 0.06, y0 + 2.85, 0.14, 0.95, 0.26, mull);   // its frames
      for (const sa of [-1, 1]) B(sa * (Lb / 2 - 0.4), c0, y0, 0.9, H - 0.05, Db + 0.3, stn);   // the end walls
      for (let k = -2; k <= 2; k++) B(k * 7.4, c0 - Db / 2 - 0.1, y0, 0.9, H - 0.05, 0.7, stnL);   // stone piers in the glass front
      for (let k = -8; k <= 8; k++) if (k % 4) B(k * 1.85, c0 - Db / 2 - 0.05, y0, 0.1, H - 0.1, 0.12, mull);   // mullions
      B(0, c0 - Db / 2 - 0.05, y0 + 2.6, Lb - 1, 0.1, 0.14, mull);
      // entrance: a glazed recess, a flat canopy over it
      B(5, c0 + Db / 2 + 0.08, y0, 6, 2.7, 0.1, glassR); B(5, c0 + Db / 2 + 1.5, y0 + 2.75, 7, 0.22, 3, [0.28, 0.28, 0.29], [0.4, 0.4, 0.4]);
      for (const a of [2, 8]) B(a, c0 + Db / 2 + 2.7, y0, 0.2, 2.75, 0.2, mull);
      // the flat roof: dark fascia, green sedum top in patches, the raised clerestory in the middle
      B(0, c0 - 0.9, y0 + H, Lb + 1.6, 0.5, Db + 2.8, [0.2, 0.2, 0.21], roofG);
      for (let k = 0; k < 14; k++) { const a = (R() - 0.5) * (Lb - 4), b = c0 - 0.9 + (R() - 0.5) * (Db - 1), w = 2 + R() * 4; B(a, b, y0 + H + 0.5, w, 0.05, w * (0.5 + R() * 0.6), vary(R() < 0.3 ? [0.52, 0.46, 0.24] : roofG, R, 0.2)); }
      B(-4, c0, y0 + H + 0.5, 11, 1.2, 5.5, glassR); B(-4, c0, y0 + H + 1.7, 12, 0.3, 6.5, [0.2, 0.2, 0.21], vary(roofG, R, 0.1));
      // the terrace: paving, a glass balustrade on slim posts, benches, visitors looking out
      B(0, c0 - Db / 2 - 3.2, y0 - 0.1, Lb - 2, 0.12, 6, [0.62, 0.6, 0.57]);
      B(0, c0 - Db / 2 - 6.15, y0, Lb - 2, 1.05, 0.06, [0.52, 0.62, 0.66]); B(0, c0 - Db / 2 - 6.15, y0 + 1.05, Lb - 2, 0.07, 0.12, mull);
      for (const sa of [-1, 1]) { B(sa * (Lb / 2 - 1), c0 - Db / 2 - 3.1, y0, 0.06, 1.05, 6.1, [0.52, 0.62, 0.66]); }
      for (const a of [-9, 0, 9]) B(a, c0 - Db / 2 - 1.5, y0, 2.2, 0.45, 0.5, woodD);
      for (let k = 0; k < 9; k++) { const [x, z] = at((R() - 0.5) * (Lb - 5), c0 - Db / 2 - 4.5 - R() * 1.2); const [vx, vz] = at(0, -100); guy(x, z, face(x, z, vx, vz) + (R() - 0.5) * 0.9); }
      // its name, self-lit (the material below) so it reads in the shade of the low sun: a bronze band on the road side of the wall, the same big on the
      // flat roof (the cameras look down), and a stone monument by the road just past the line, facing the arriving cars
      B(-8.3, c0 + Db / 2 + 0.07, y0 + 2.78, 15.5, 1.18, 0.14, [0.24, 0.18, 0.12]);
      { const [x, z] = at(-8.3, c0 + Db / 2 + 0.17); tq(x, y0 + 2.9, z, nx, nz, 15, 0.94, [0, 192, 1024, 256], 0); }
      { const [x, z] = at(0.5, c0 + 5.95); tq(x, y0 + H + 0.58, z, nx, nz, 29 * SC, 1.81 * SC, [0, 192, 1024, 256], PI / 2); }   // (flat, its top away from the road)
      { const [x, z] = at(0, c0); K.CR.block(x, z, (Lb + 2) * SC, (Db + 14) * SC, hd); }
    }
    { const Fm = fr(K.sFin + 17, -1), [fx, fz] = Fm.dir(PI + 0.35), ux = fz, uz = -fx, W = 7.2, Hs = 1.8, tl = 0.75;
      const clear = (v) => { const [x, z] = Fm.at(0, v); for (let p = 0; p <= 4; p++) for (let q = 0; q <= 16; q++) { const a = -1.4 + p * 0.5, b = -4.1 + q * 0.5125; if (pkNear(x + fx * a + ux * b, z + fz * a + uz * b).dd < 1.5) return false; } return true; };   // (the plinth's whole footprint clear of the barrier line)
      let v = 2.9; while (v < 12 && !clear(v)) v += 0.1;
      const [mx, mz] = Fm.at(0, v), g = scen.get(mx, mz);
      let yb = 1e9; for (const o of [-4, 0, 4]) for (const q of [-1.3, 0.6]) yb = Math.min(yb, gy(mx + ux * o + fx * q, mz + uz * o + fz * q));
      const ym = yb + 0.62, kx = -fx * Hs * Math.sin(tl), ky = Hs * Math.cos(tl), kz = -fz * Hs * Math.sin(tl), hw = W / 2 + 0.25, cN = [fx * Math.cos(tl) * 0.02, Math.sin(tl) * 0.02, fz * Math.cos(tl) * 0.02];
      box(g, mx - fx * 0.4, yb - 0.35, mz - fz * 0.4, 2.0, 0.97, W + 1.0, Math.atan2(fz, fx), stone, stoneT);   // the plinth
      const A = [mx - ux * hw - cN[0], ym - cN[1], mz - uz * hw - cN[2]], Bq = [mx + ux * hw - cN[0], ym - cN[1], mz + uz * hw - cN[2]], Ct = [Bq[0] + kx, Bq[1] + ky + 0.12, Bq[2] + kz], Dt = [A[0] + kx, A[1] + ky + 0.12, A[2] + kz];
      const Cb = [Ct[0], ym, Ct[2]], Db2 = [Dt[0], ym, Dt[2]], inn = [mx + kx * 0.5, ym + ky * 0.3, mz + kz * 0.5];
      g.quadO(A, Bq, Ct, Dt, stoneT, inn); g.quadO(Db2, Cb, Ct, Dt, stone, inn); g.triO(A, Db2, Dt, stone, inn); g.triO(Bq, Cb, Ct, stone, inn);   // the sloped stone face, its back and cheeks
      tq(mx, ym + 0.06, mz, fx, fz, W, Hs, [0, 768, 1024, 1024], tl); ex(mx, mz, 4.6); { const [ox, oz] = Fm.at(0, 2.9); ex(ox, oz, 4.6); } }   // (the spot it first stood on stays clear too: the rocks' random streams run on as they did)

    /* the text boards: one canvas atlas, one mesh */
    const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const c2 = cv.getContext('2d'), crm = '#efe3c6';
    const txt = (s, x, y, px, col, w, font) => { c2.fillStyle = col; c2.font = (font || '700 ' + px + 'px Georgia, "Times New Roman", serif'); c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.fillText(s, x, y, w); };
    const plank = (x0, y0, w, h, col) => { c2.fillStyle = col; c2.fillRect(x0, y0, w, h); c2.strokeStyle = 'rgba(0,0,0,0.13)'; c2.lineWidth = 3;
      for (let k = 0; k < 14; k++) { const y = y0 + R() * h; c2.beginPath(); c2.moveTo(x0, y); c2.bezierCurveTo(x0 + w * 0.3, y + (R() - 0.5) * 12, x0 + w * 0.7, y + (R() - 0.5) * 12, x0 + w, y + (R() - 0.5) * 8); c2.stroke(); } };
    const ft = (m) => String(Math.round(m * 3.28084)).replace(/\B(?=(\d{3})+(?!\d))/g, ','), alt = (s) => Math.round(T.altAt ? T.altAt(T.hy[T.idx(s)]) : 0);
    plank(0, 0, 1024, 128, '#4a2f1c'); c2.strokeStyle = crm; c2.lineWidth = 6; c2.strokeRect(10, 10, 1004, 108); txt('PIKES PEAK HIGHWAY', 512, 68, 80, crm, 900);   // the canopy fascia
    c2.fillStyle = '#23452f'; c2.fillRect(512, 128, 512, 64); txt('ENTRANCE STATION', 768, 162, 42, '#f2eee2', 490);
    plank(0, 256, 1024, 256, '#5b3b21'); c2.strokeStyle = crm; c2.lineWidth = 10; c2.strokeRect(16, 272, 992, 224);   // Crystal Reservoir
    c2.fillStyle = crm; c2.beginPath(); c2.moveTo(60, 440); c2.lineTo(120, 330); c2.lineTo(160, 390); c2.lineTo(190, 350); c2.lineTo(240, 440); c2.fill();
    c2.fillStyle = '#6fa7cf'; c2.fillRect(52, 446, 196, 24);
    txt('CRYSTAL', 630, 350, 118, crm, 720); txt('RESERVOIR  ·  ' + ft(alt(sStart + 205)) + ' FT', 630, 444, 52, crm, 720);
    { const y0 = 512; c2.fillStyle = '#b9b3a2'; c2.fillRect(0, y0, 1024, 256);   // the old ski area sign: faded paint on grey boards, peeling
      for (let k = 0; k < 5; k++) { c2.fillStyle = k % 2 ? '#aaa493' : '#c2bcaa'; c2.fillRect(0, y0 + k * 51, 1024, 50); }
      c2.fillStyle = '#8a9fb0'; c2.fillRect(24, y0 + 24, 976, 208);
      txt('PIKES PEAK', 512, y0 + 86, 96, '#e9e4d6', 900, '900 96px Arial, sans-serif'); txt('SKI AREA', 512, y0 + 180, 88, '#b04a35', 900, '900 88px Arial, sans-serif');
      for (let k = 0; k < 90; k++) { c2.fillStyle = R() < 0.6 ? 'rgba(190,184,168,0.85)' : 'rgba(120,112,98,0.5)'; c2.fillRect(R() * 1024, y0 + R() * 256, 6 + R() * 50, 3 + R() * 12); }   // peeling
      c2.fillStyle = 'rgba(90,70,50,0.25)'; for (let k = 0; k < 8; k++) c2.fillRect(R() * 1024, y0, 3 + R() * 5, 256); }
    // the Summit Visitor Center's name, cream on dark bronze with a brass rule: the band for its wall and roof (rows 192-256), the monument (rows 768-1024)
    const bronze = (y0, h, lw) => { const gr = c2.createLinearGradient(0, y0, 0, y0 + h); gr.addColorStop(0, '#4c3826'); gr.addColorStop(1, '#2c2015'); c2.fillStyle = gr; c2.fillRect(0, y0, 1024, h);
      c2.strokeStyle = '#c8a266'; c2.lineWidth = lw; c2.strokeRect(lw * 1.5, y0 + lw * 1.5, 1024 - lw * 3, h - lw * 3); };
    bronze(192, 64, 3); txt('SUMMIT  ·  4301 m', 512, 226, 56, '#f6ebcd', 970, '900 56px Arial, sans-serif');
    bronze(768, 256, 7); txt('SUMMIT', 512, 864, 150, '#f6ebcd', 900, '900 150px Arial, sans-serif'); txt('4301 m  ·  14,115 FT', 512, 970, 76, '#f6ebcd', 920, '900 76px Arial, sans-serif');
    const tx = new THREE.CanvasTexture(cv); tx.anisotropy = 4; K.out.ownTex.push(tx);
    { const mt = new THREE.MeshLambertMaterial({ map: tx });
      mt.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <envmap_fragment>',   // those two rows keep their own colours whatever the light (self-lit)
        '#include <envmap_fragment>\n  outgoingLight = mix( outgoingLight, diffuseColor.rgb, step( vUv.y, 0.2495 ) + step( 0.7505, vUv.y ) * step( vUv.y, 0.812 ) );'); };
      mt.customProgramCacheKey = () => 'pkSignLit';
      tb.addTo(mt); }
  }

  /* ---- mountain weather by altitude: sun in the forest, low cloud drifting over the ridge, light snowfall near the summit;
     wet road below the melting snow banks (built at the end of buildPikes; pkWeatherUpdate runs every frame) ---- */
  function pkWeather(K) {
    const out = K.out, root = K.root, w = K.w, ds = T.ds, s0 = T.startS;   // (the course's d = s - s0)
    // one tileable cloud-noise texture: 4 octaves of periodic value noise (own random stream)
    const NT = 256, cv = document.createElement('canvas'); cv.width = cv.height = NT;
    {
      const R = rng(6611), cx = cv.getContext('2d'), im = cx.createImageData(NT, NT), acc = new Float32Array(NT * NT); let amp = 1, tot = 0;
      for (let o = 0, P = 4; o < 4; o++, P *= 2, amp *= 0.5) {
        const g = new Float32Array(P * P); for (let k = 0; k < g.length; k++) g[k] = R(); tot += amp;
        for (let y = 0; y < NT; y++) for (let x = 0; x < NT; x++) {
          const fx = x / NT * P, fy = y / NT * P, xi = Math.floor(fx), yi = Math.floor(fy), u = fx - xi, v = fy - yi, su = u * u * (3 - 2 * u), sv = v * v * (3 - 2 * v), x1 = (xi + 1) % P, y1 = (yi + 1) % P;
          acc[y * NT + x] += amp * lerp(lerp(g[yi * P + xi], g[yi * P + x1], su), lerp(g[y1 * P + xi], g[y1 * P + x1], su), sv);
        }
      }
      let lo = 1e9, hi = -1e9; for (const v of acc) { lo = Math.min(lo, v); hi = Math.max(hi, v); }   // (stretched to the full range: the octaves average out to a flat grey)
      for (let k = 0; k < NT * NT; k++) { const v = Math.round((acc[k] - lo) / (hi - lo) * 255); im.data[k * 4] = im.data[k * 4 + 1] = im.data[k * 4 + 2] = v; im.data[k * 4 + 3] = 255; }
      cx.putImageData(im, 0, 0);
    }
    const ntex = new THREE.CanvasTexture(cv); ntex.wrapS = ntex.wrapT = THREE.RepeatWrapping; out.ownTex.push(ntex);

    // low cloud over the ridge (Devil's Playground .. Bottomless Pit): two thin blankets draped 3.5 m and 9 m over the ground, their noise drifting with the wind (1 draw)
    const cU = THREE.UniformsUtils.merge([THREE.UniformsLib.fog]); let cm = null;
    {
      const sa = s0 + 4010, sb = s0 + 4520, sm = s0 + 4260, along = (s) => sstep(sa, sa + 110, s) * (1 - sstep(sb - 110, sb, s)) * (0.5 + 0.5 * Math.exp(-(((s - sm) / 120) ** 2)));
      const ia = T.idx(sa - 80), ib = T.idx(sb + 80), rs = []; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
      for (let i = ia; i <= ib; i += 2) { const a = along(i * ds); rs.push([T.px[i], T.pz[i], T.hy[i], a]); x0 = Math.min(x0, T.px[i]); x1 = Math.max(x1, T.px[i]); z0 = Math.min(z0, T.pz[i]); z1 = Math.max(z1, T.pz[i]); }
      const C = 8, M = 80, nx = Math.ceil((x1 - x0 + 2 * M) / C) + 1, nz = Math.ceil((z1 - z0 + 2 * M) / C) + 1, bx = x0 - M, bz = z0 - M;
      const env = new Float32Array(nx * nz), gy = new Float32Array(nx * nz);
      for (let b = 0; b < nz; b++) for (let a = 0; a < nx; a++) {
        const x = bx + a * C, z = bz + b * C, y = pkGround(x, z); let e = 0;
        for (const r of rs) { if (!r[3]) continue; const d = Math.hypot(x - r[0], z - r[1]); if (d < 78) e = Math.max(e, r[3] * sstep(78, 38, d) * sstep(-45, -18, y - r[2]) * sstep(60, 30, y - r[2])); }
        env[b * nx + a] = e * sstep(0.9, 0.45, pkSlope(x, z)); gy[b * nx + a] = Math.max(y, pkGround(x + 5, z), pkGround(x - 5, z), pkGround(x, z + 5), pkGround(x, z - 5));   // (the highest ground around: the blanket stays clear of bumps between its vertices)
      }
      const pos = [], ae = [], al = [], idx = [];
      for (let L = 0; L < 2; L++) {
        const vi = new Int32Array(nx * nz).fill(-1), vtx = (k) => { if (vi[k] < 0) { vi[k] = pos.length / 3; pos.push(bx + (k % nx) * C, gy[k] + (L ? 9 : 3.5), bz + Math.floor(k / nx) * C); ae.push(env[k]); al.push(L); } return vi[k]; };
        for (let b = 0; b < nz - 1; b++) for (let a = 0; a < nx - 1; a++) {
          const k = b * nx + a; if (Math.max(env[k], env[k + 1], env[k + nx], env[k + nx + 1]) < 0.02) continue;
          const p = vtx(k), q = vtx(k + 1), r = vtx(k + nx + 1), s = vtx(k + nx); idx.push(p, s, r, p, r, q);
        }
      }
      if (idx.length) {
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aE', new THREE.Float32BufferAttribute(ae, 1)); g.setAttribute('aL', new THREE.Float32BufferAttribute(al, 1)); g.setIndex(idx); g.computeBoundingSphere();
        Object.assign(cU, { uTex: { value: ntex }, uC0: { value: new THREE.Vector2((x0 + x1) / 2, (z0 + z1) / 2) }, uO0: { value: new THREE.Vector2() }, uO1: { value: new THREE.Vector2() }, uO2: { value: new THREE.Vector2() } });
        const lit = PK_LEPO; if (lit) cU.uCol = { value: new THREE.Color(1, 1, 1) };   // (asphalt road: the cloud in the light of the moment, as the flakes (pkWeatherUpdate): it was as white at night and in the rain as by day)
        const mat = new THREE.ShaderMaterial({ uniforms: cU, fog: true, transparent: true, depthWrite: false, side: THREE.DoubleSide,
          vertexShader: 'uniform vec2 uC0, uO0, uO1, uO2; attribute float aE, aL; varying vec2 vA, vB; varying float vE, vL;\n#include <fog_pars_vertex>\n' +
            'void main() { vec2 q = position.xz - uC0; vA = aL > 0.5 ? q / 95.0 + uO2 : q / 70.0 + uO0; vB = q / 26.0 + uO1 + aL * 0.37; vE = aE; vL = aL;\n' +
            'vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
          fragmentShader: 'uniform sampler2D uTex; ' + (lit ? 'uniform vec3 uCol; ' : '') + 'varying vec2 vA, vB; varying float vE, vL;\n#include <fog_pars_fragment>\n' +
            'void main() { float n = texture2D(uTex, vA).r * 0.65 + texture2D(uTex, vB).r * 0.35; float c = smoothstep(0.6 - 0.2 * vE, 0.78 - 0.1 * vE, n);\n' +
            'gl_FragColor = vec4(mix(vec3(0.74, 0.77, 0.82), vec3(0.97, 0.98, 1.0), smoothstep(0.45, 0.85, n))' + (lit ? ' * uCol' : '') + ', c * vE * (vL > 0.5 ? 0.55 : 0.72));\n#include <fog_fragment>\n}' });
        cm = new THREE.Mesh(g, mat); cm.renderOrder = 5; cm.matrixAutoUpdate = false; cm.name = 'pkCloudRidge'; root.add(cm);
      }
    }

    // light snowfall near the summit: a box of flakes (84 x 27 x 84 m) that follows the car, recycled in the shader; more of them shown the higher the car is (1 draw)
    const NF = 2600, fp = new Float32Array(NF * 3), fr = new Float32Array(NF), BX = 84, BY = 27;
    { const R = rng(6623); for (let k = 0; k < NF; k++) { fp[k * 3] = R() * BX; fp[k * 3 + 1] = R() * BY; fp[k * 3 + 2] = R() * BX; fr[k] = R(); } }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(fp, 3)); sg.setAttribute('aR', new THREE.BufferAttribute(fr, 1)); sg.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
    // (round 7: wind-blown flurries: uWo the wind's drift so far (m, wrapped by the box), uG the gusts' strength, uCol the flakes' colour in the light of the moment (pkLight))
    const sU = { uC: { value: new THREE.Vector3() }, uT: { value: 0 }, uD: { value: 0 }, uS: { value: 400 }, uWo: { value: new THREE.Vector2() }, uG: { value: 0 }, uCol: { value: new THREE.Color(0.97, 0.98, 1.0) } };
    const snow = new THREE.Points(sg, new THREE.ShaderMaterial({ uniforms: sU, transparent: true, depthWrite: false,
      vertexShader: 'uniform vec3 uC; uniform vec2 uWo; uniform float uT, uD, uS, uG; attribute float aR; varying float vA;\n' +
        'void main() { vec3 B = vec3(' + BX.toFixed(1) + ', ' + BY.toFixed(1) + ', ' + BX.toFixed(1) + '); float ph = aR * 43.7, gw = 0.6 + 1.6 * uG;\n' +
        'vec3 p = position + vec3(uWo.x + sin(uT * 0.9 + ph) * gw, -uT * (0.8 + 0.5 * fract(ph)) + sin(uT * 2.3 + ph * 3.1) * 0.5 * uG, uWo.y + cos(uT * 0.7 + ph * 1.3) * gw);\n' +
        'vec3 lo = uC - vec3(B.x * 0.5, 5.0, B.z * 0.5); p = lo + mod(p - lo, B); vec3 r = (p - lo) / B;\n' +
        'vec4 mv = modelViewMatrix * vec4(p, 1.0); float z = -mv.z;\n' +
        'vA = step(aR, uD) * smoothstep(0.0, 0.12, r.x) * smoothstep(1.0, 0.88, r.x) * smoothstep(0.0, 0.12, r.z) * smoothstep(1.0, 0.88, r.z) * smoothstep(0.0, 0.06, r.y) * smoothstep(1.0, 0.8, r.y) * smoothstep(6.0, 14.0, z);\n' +
        'gl_PointSize = vA > 0.0 ? clamp((0.13 + 0.12 * fract(ph * 7.0)) * uS / max(1.0, z), 1.6, 10.0) : 0.0; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform vec3 uCol; varying float vA; void main() { vec2 d = gl_PointCoord - 0.5; float r = dot(d, d) * 4.0; if (r > 1.0) discard; gl_FragColor = vec4(uCol, vA * 0.92 * (1.0 - r * r)); }' }));
    snow.frustumCulled = false; snow.renderOrder = 8; snow.visible = false; root.add(snow);
    snow.onBeforeRender = (r, sc, cam) => { sU.uS.value = r.domElement.height * cam.projectionMatrix.elements[5] / 2; };   // (pixels per metre at 1 m, as Render's particles)

    // wet road below the snow banks, where a bank lies behind the edge (pkSnow's exclusion circles on the bank crests): a dark wet film along the edge and over
    // the gravel strip, puddles in it mirroring the pale morning sky, meltwater rivulets running down across the lane. One mesh: its vertex colours are unlit
    // (wet asphalt and the sky it mirrors look the same in the sun and in the shade), only the sun's glint on the water is lit
    {
      const R = rng(6637), R2 = rng(6653), gw = new GB(false, true), lump = valueNoise2(6641, 7), wet = [new Float32Array(T.N), new Float32Array(T.N)], i0 = T.idx(s0 + 4400);
      // (the gravel road, def.roadSurface 'makadam': damp gravel is the same gravel, only darker: the film and the rivulets multiply what lies under them, down to
      // ~0.8 of the dry tone, a little warmer; no near-black film, no mirror puddles lying flat over the gravel's relief)
      const mkW = T.def.roadSurface === 'makadam';
      const WA = [0.06, 0.068, 0.085], SKY = [0.66, 0.73, 0.86], DEEP = [0.13, 0.16, 0.22], C = mkW ? (c, a) => [1 - 0.24 * a, 1 - 0.255 * a, 1 - 0.27 * a, 1] : (c, a) => [c[0], c[1], c[2], a], pud = [];
      for (const e of K.excl) {
        if (e.r !== 3.2 || !K.crSoft.has(e)) continue;
        let bi = -1, bd = 1e9; for (let i = i0; i < T.N; i++) { const d = (e.x - T.px[i]) ** 2 + (e.z - T.pz[i]) ** 2; if (d < bd) { bd = d; bi = i; } }
        if (bi < 0 || bd > 22 * 22) continue;
        const sd = (e.x - T.px[bi]) * T.nx[bi] + (e.z - T.pz[bi]) * T.nz[bi] > 0 ? 1 : 0, n = Math.round(9 / ds);
        for (let k = -n; k <= n; k++) { const i = bi + k; if (i >= 0 && i < T.N) wet[sd][i] = Math.max(wet[sd][i], 1 - sstep(n * 0.25, n, Math.abs(k))); }
        pud.push(bi, sd);
        if (R() < 0.3) {   // a rivulet: from the edge downhill (towards the start) and across the lane, meandering, now wider, now thinner; soft edges
          const side = sd ? 1 : -1, acr = 3 + R() * 8, L = acr * (1.3 + R() * 1.6), wd = (0.45 + R() * 0.4) * (mkW ? 1.7 : 1), ph = R() * TAU, m = 1 + R() * 1.5, st = Math.max(1, Math.round(1 / ds)), a0 = 0.6 + R() * 0.15;
          let prev = null;
          for (let k = 0; k * ds <= L; k += st) {
            const u = k * ds / L, i = bi - k; if (i < 1) break;
            const o = side * (w - 0.3 - u * acr) + Math.sin(u * TAU * m + ph) * 0.35, hw = wd * (1 - u * 0.4) * (0.55 + 0.9 * lump(k * ds * 1.3, 40 + ph * 9)), y = T.hy[i] + 0.05, a = 0.85 * a0 * (1 - sstep(0.6, 1, u)) * sstep(0, 0.08, u + 0.02);
            const P = (dl) => [T.px[i] + T.nx[i] * (o + dl), y, T.pz[i] + T.nz[i] * (o + dl)], cur = [P(-hw), P(-hw * 0.3), P(hw * 0.3), P(hw), a];
            if (prev && !PK_REDKO) { const p = prev[4], cs = [[C(WA, 0), C(WA, 0)], [C(WA, p), C(WA, a)], [C(WA, p), C(WA, a)], [C(WA, 0), C(WA, 0)]];
              for (let q = 0; q < 3; q++) gw.quadUp(prev[q], prev[q + 1], cur[q + 1], cur[q], [cs[q][0], cs[q + 1][0], cs[q + 1][1], cs[q][1]]); }
            prev = cur;
          }
        }
      }
      // the film along the edges (2 m steps): over the gravel strip, full at the edge line, feathered out 1.3-4.3 m into the lane; in patches
      const st = Math.max(1, Math.round(2 / ds));
      for (const sd of [0, 1]) {
        const side = sd ? 1 : -1, W = wet[sd]; let prev = null;
        for (let i = i0; i < T.N; i += st) {
          const a = W[i] * (PK_REDKO ? 0.5 : 0.72) * sstep(0.12, 0.62, lump(i * ds * 0.8, side * 5 + 3)); if (a <= 0 && (!prev || prev[4] <= 0)) { prev = null; continue; }
          const s = i * ds, wd = 1.3 + 3 * lump(s, side * 11), y = T.hy[i] + 0.05, P = (o) => [T.px[i] + T.nx[i] * side * o, y, T.pz[i] + T.nz[i] * side * o], cur = [P(w + 0.8), P(w - 0.02), P(w - wd * 0.6), P(w - wd), a];
          if (prev) { const p = prev[4], cs = [[C(WA, p * 0.7), C(WA, a * 0.7)], [C(WA, p), C(WA, a)], [C(WA, p * 0.9), C(WA, a * 0.9)], [C(WA, 0), C(WA, 0)]];
            for (let q = 0; q < 3; q++) gw.quadUp(prev[q], prev[q + 1], cur[q + 1], cur[q], [cs[q][0], cs[q + 1][0], cs[q + 1][1], cs[q][1]]); }
          prev = cur;
        }
      }
      // puddles in the film by about every third bank piece's stretch: long and lopsided along the edge, a dark wet rim, the water dark where it mirrors the
      // ground and pale with the sky towards its northern edge (the high cameras look north), a soft edge
      // (the paved road, 24. 12. 2026: neither these nor the rivulets across the lane, which read as grey-white ovals and dark crosses on dry asphalt; the film by the edge stays, fainter)
      if (!PK_REDKO && !mkW) for (let k = 0; k < pud.length; k += 2) {
        if (R2() > 0.36) continue;
        const bi = pud[k], side = pud[k + 1] ? 1 : -1, i = clamp(bi + Math.round((R2() - 0.5) * 6 / ds), 1, T.N - 2), o = side * (w - 0.45 - R2() * 1.6), L = 1.4 + R2() * 1.8, Wd = 0.38 + R2() * 0.4;
        if (wet[pud[k + 1]][i] < 0.5) continue;
        const cx = T.px[i] + T.nx[i] * o, cz = T.pz[i] + T.nz[i] * o, y = T.hy[i] + 0.055, n = 14, p1 = R2() * TAU, p2 = R2() * TAU, rr = [];
        for (let q = 0; q < n; q++) { const t = q / n * TAU; rr.push([Math.cos(t), Math.sin(t), 1 + 0.2 * Math.sin(2 * t + p1) + 0.12 * Math.sin(3 * t + p2)]); }   // a lopsided blob
        const ring = (f) => rr.map(([c0, s0, r]) => { const c = c0 * L * r * f, d = s0 * Wd * r * f; return [cx + T.tx[i] * c + T.nx[i] * d, y, cz + T.tz[i] * c + T.nz[i] * d]; });
        const A = ring(0.8), B = ring(1.0), D = ring(1.4), mid = [cx, y, cz], mx = (f) => [DEEP[0] + (SKY[0] - DEEP[0]) * f, DEEP[1] + (SKY[1] - DEEP[1]) * f, DEEP[2] + (SKY[2] - DEEP[2]) * f];
        const nr = Math.max(...A.map(p => cz - p[2])) || 1, sk = (q) => { const f = clamp(0.5 + 0.5 * (cz - A[q][2]) / nr, 0, 1); return C(mx(0.12 + 0.88 * f * f), 0.66); }, cB = C(WA, 0.55), cD = C(WA, 0);
        for (let q = 0; q < n; q++) { const q1 = (q + 1) % n;
          gw.triO(mid, A[q], A[q1], C(mx(0.38), 0.64), [cx, y - 5, cz], sk(q), sk(q1)); gw.quadUp(A[q], B[q], B[q1], A[q1], [sk(q), cB, cB, sk(q1)]); gw.quadUp(B[q], D[q], D[q1], B[q1], [cB, cD, cD, cB]); }
      }
      if (!gw.empty && mkW) {
        const mt = new THREE.MeshBasicMaterial({ vertexColors: true, blending: THREE.MultiplyBlending, transparent: true, depthWrite: false, fog: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
        const m = new THREE.Mesh(gw.geometry(), mt); m.renderOrder = 1; m.matrixAutoUpdate = false; root.add(m);
      } else if (!gw.empty) {
        const mt = new THREE.MeshPhongMaterial({ vertexColors: true, transparent: true, depthWrite: false, shininess: 28, specular: 0x9aa3ae, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 });
        mt.onBeforeCompile = (sh) => { sh.fragmentShader = sh.fragmentShader.replace('#include <envmap_fragment>', 'outgoingLight = diffuseColor.rgb + reflectedLight.directSpecular;'); };   // (unlit colour + the sun's glint)
        mt.customProgramCacheKey = () => 'pkWet';
        const m = new THREE.Mesh(gw.geometry(), mt); m.receiveShadow = true; m.renderOrder = 1; m.matrixAutoUpdate = false; root.add(m); }
    }
    // (round 7) the weather of the altitude, visual only; pkWeatherUpdate picks it per run from the race's seed (pkLight hands it over with the season and the rain).
    // A band of mist over the middle of the course (Glen Cove .. the W's, ground 168-266 m): two thin blankets draped 2.5 m and 7 m over the ground, drawn only
    // between the run's cloud base and top (uY) with soft edges, their noise drifting across the road with the wind (1 draw, only near the band on a misty run)
    const mU = THREE.UniformsUtils.merge([THREE.UniformsLib.fog]); let mm = null;
    {
      let i0 = -1, i1 = -1; for (let i = 0; i < T.N; i++) if (T.hy[i] > 160 && T.hy[i] < 274) { if (i0 < 0) i0 = i; i1 = i; }
      const st = Math.max(1, Math.round(5 / ds)), C = 8, M = 96; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9;
      for (let i = i0; i <= i1; i += st) { x0 = Math.min(x0, T.px[i]); x1 = Math.max(x1, T.px[i]); z0 = Math.min(z0, T.pz[i]); z1 = Math.max(z1, T.pz[i]); }
      const nx = Math.ceil((x1 - x0 + 2 * M) / C) + 1, nz = Math.ceil((z1 - z0 + 2 * M) / C) + 1, bx = x0 - M, bz = z0 - M, dm = new Float32Array(nx * nz).fill(1e9), dh = new Float32Array(nx * nz);
      for (let i = i0; i <= i1; i += st) {   // (the nearest road sample of each grid point within 92 m: stamped around the road)
        const a0 = Math.max(0, Math.floor((T.px[i] - 92 - bx) / C)), a1 = Math.min(nx - 1, Math.ceil((T.px[i] + 92 - bx) / C)), b0 = Math.max(0, Math.floor((T.pz[i] - 92 - bz) / C)), b1 = Math.min(nz - 1, Math.ceil((T.pz[i] + 92 - bz) / C));
        for (let b = b0; b <= b1; b++) for (let a = a0; a <= a1; a++) { const k = b * nx + a, d = Math.hypot(bx + a * C - T.px[i], bz + b * C - T.pz[i]); if (d < dm[k]) { dm[k] = d; dh[k] = T.hy[i]; } }
      }
      const env = new Float32Array(nx * nz), gy = new Float32Array(nx * nz);
      for (let k = 0; k < nx * nz; k++) { if (dm[k] > 92) continue; const x = bx + (k % nx) * C, z = bz + Math.floor(k / nx) * C, y = pkGround(x, z);
        env[k] = sstep(78, 34, dm[k]) * sstep(-45, -18, y - dh[k]) * sstep(55, 28, y - dh[k]) * sstep(0.9, 0.45, pkSlope(x, z)) * (PK_LEPO ? sstep(9, 30, dm[k]) : 1);   // (demo 24. 12., paved: none over the road itself, where it read as smoke in front of the car)
        gy[k] = Math.max(y, pkGround(x + 5, z), pkGround(x - 5, z), pkGround(x, z + 5), pkGround(x, z - 5)); }
      const pos = [], ae = [], al = [], idx = [], qc = [];
      for (let L = 0; L < 2; L++) {
        const vi = new Int32Array(nx * nz).fill(-1), vtx = (k) => { if (vi[k] < 0) { vi[k] = pos.length / 3; pos.push(bx + (k % nx) * C, gy[k] + (L ? 7 : 2.5), bz + Math.floor(k / nx) * C); ae.push(env[k]); al.push(L); } return vi[k]; };
        for (let b = 0; b < nz - 1; b++) for (let a = 0; a < nx - 1; a++) {
          const k = b * nx + a; if (Math.max(dm[k], dm[k + 1], dm[k + nx], dm[k + nx + 1]) > 92 || Math.max(env[k], env[k + 1], env[k + nx], env[k + nx + 1]) < 0.02) continue;
          const p = vtx(k), q = vtx(k + 1), r = vtx(k + nx + 1), s = vtx(k + nx); idx.push(p, s, r, p, r, q); qc.push(bx + (a + 0.5) * C, bz + (b + 0.5) * C, (gy[k] + gy[k + 1] + gy[k + nx] + gy[k + nx + 1]) / 4);
        }
      }
      if (idx.length) {   // (all the quads in qi, [x, z, ground] of each in qc; the index buffer holds those near the car in the run's band: pkWeatherUpdate)
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aE', new THREE.Float32BufferAttribute(ae, 1)); g.setAttribute('aL', new THREE.Float32BufferAttribute(al, 1));
        const ix = new THREE.BufferAttribute(new Uint32Array(idx.length), 1); ix.setUsage(THREE.DynamicDrawUsage); g.setIndex(ix); g.setDrawRange(0, 0); g.computeBoundingSphere(); mU.qi = new Uint32Array(idx); mU.qc = new Float32Array(qc);
        Object.assign(mU, { uTex: { value: ntex }, uC0: { value: new THREE.Vector2((x0 + x1) / 2, (z0 + z1) / 2) }, uO0: { value: new THREE.Vector2() }, uO1: { value: new THREE.Vector2() }, uY: { value: new THREE.Vector2(200, 220) }, uA: { value: 0 }, uCol: { value: PK_LEPO ? new THREE.Color(0.95, 0.96, 0.97) : new THREE.Color(0.85, 0.87, 0.9) } });
        const mat = new THREE.ShaderMaterial({ uniforms: mU, fog: true, transparent: true, depthWrite: false, side: THREE.DoubleSide,
          vertexShader: 'uniform vec2 uC0, uO0, uO1, uY; attribute float aE, aL; varying vec2 vA, vB; varying float vE, vL;\n#include <fog_pars_vertex>\n' +
            'void main() { vec2 q = position.xz - uC0; vA = vec2(q.x * 0.8 - q.y * 0.6, q.x * 0.6 + q.y * 0.8) * vec2(1.0 / 60.0, 1.0 / 26.0) + uO0 + aL * 0.41; vB = q / 17.0 + uO1 + aL * 0.23;\n' +   // (wisps stretched along the wind)
            'float gh = position.y - (aL > 0.5 ? 7.0 : 2.5); vE = aE * smoothstep(uY.x - 10.0, uY.x + 4.0, gh) * (1.0 - smoothstep(uY.y - 4.0, uY.y + 10.0, gh)); vL = aL;\n' +
            'vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
          fragmentShader: 'uniform sampler2D uTex; uniform vec3 uCol; uniform float uA; varying vec2 vA, vB; varying float vE, vL;\n#include <fog_pars_fragment>\n' +
            'void main() { float n = texture2D(uTex, vA).r * 0.6 + texture2D(uTex, vB).r * 0.4; float c = smoothstep(0.42 - 0.12 * vE, 0.74 - 0.08 * vE, n);\n' +
            'gl_FragColor = vec4(uCol * (0.94 + 0.1 * smoothstep(0.5, 0.85, n)), c * vE * uA * (vL > 0.5 ? ' + (PK_LEPO ? '0.2 : 0.24' : '0.36 : 0.44') + '));\n#include <fog_fragment>\n}' });
        mm = new THREE.Mesh(g, mat); mm.renderOrder = 5; mm.matrixAutoUpdate = false; mm.visible = false; root.add(mm);
      }
    }
    // spindrift near the summit (road above ~322 m): streaks of snow dust blown across the road and its shoulders, a strip lying on the road (flat across it, as
    // the road), its noise stretched along the wind and racing with it (1 draw, only up there)
    const dU = THREE.UniformsUtils.merge([THREE.UniformsLib.fog]); let dmesh = null;
    {
      let i0 = T.N; for (let i = 0; i < T.N; i++) if (T.hy[i] > 322) { i0 = i; break; }
      const st = Math.max(1, Math.round(3 / ds)), W = w + 2.4, X = [-1, -0.5, 0, 0.5, 1], pos = [], ax = [], idx = []; let n = 0, cx = 0, cz = 0;
      for (let i = i0; i < T.N; i += st, n++) { for (const f of X) { pos.push(T.px[i] + T.nx[i] * f * W, T.hy[i] + 0.16, T.pz[i] + T.nz[i] * f * W); ax.push(f); } cx += T.px[i]; cz += T.pz[i];
        if (n) { const o = (n - 1) * 5; for (let q = 0; q < 4; q++) idx.push(o + q, o + q + 5, o + q + 6, o + q, o + q + 6, o + q + 1); } }
      if (n > 1) {
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aX', new THREE.Float32BufferAttribute(ax, 1)); g.setIndex(idx); g.computeBoundingSphere();
        Object.assign(dU, { uTex: { value: ntex }, uC0: { value: new THREE.Vector2(cx / n, cz / n) }, uO: { value: new THREE.Vector2() }, uA: { value: 0 }, uCol: { value: new THREE.Color(0.95, 0.97, 1.0) } });
        const mat = new THREE.ShaderMaterial({ uniforms: dU, fog: true, transparent: true, depthWrite: false, side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -3,
          vertexShader: 'uniform vec2 uC0, uO; attribute float aX; varying vec2 vA, vB; varying float vE;\n#include <fog_pars_vertex>\n' +
            'void main() { vec2 q = position.xz - uC0, r = vec2(q.x * 0.8 - q.y * 0.6, q.x * 0.6 + q.y * 0.8);\n' +   // (r.x along the wind, r.y across it)
            'vA = vec2(r.x / 38.0 - uO.x, r.y / 4.5); vB = vec2(r.x / 15.0 - uO.y, r.y / 2.2 + 0.37); vE = (1.0 - smoothstep(0.7, 1.0, abs(aX))) * smoothstep(322.0, 338.0, position.y);\n' +
            'vec4 mvPosition = modelViewMatrix * vec4(position, 1.0); gl_Position = projectionMatrix * mvPosition;\n#include <fog_vertex>\n}',
          fragmentShader: 'uniform sampler2D uTex; uniform vec3 uCol; uniform float uA; varying vec2 vA, vB; varying float vE;\n#include <fog_pars_fragment>\n' +
            'void main() { float n = texture2D(uTex, vA).r * 0.55 + texture2D(uTex, vB).r * 0.45; float c = smoothstep(0.58 - 0.08 * uA, 0.84, n);\n' +
            'gl_FragColor = vec4(uCol, c * vE * uA * ' + (PK_LEPO ? '0.22' : '0.45') + ');\n#include <fog_fragment>\n}' });
        dmesh = new THREE.Mesh(g, mat); dmesh.renderOrder = 2; dmesh.matrixAutoUpdate = false; dmesh.visible = false; root.add(dmesh); dU.rows = [i0, st, n, T];   // (the rows near the car are drawn: pkWeatherUpdate)
      }
    }
    out.dust = [0.86, 0.76, 0.62];   // Render: pale granite dust behind wheels off the asphalt
    out.dyn.pkWx = { cU, cm, sU, snow, mU, mm, dU, dm: dmesh };
  }

  function pkWeatherUpdate(wx, t, car) {
    const fr = (v) => v - Math.floor(v);
    if (wx.cm) {   // the cloud noise drifts with the wind (~4 m/s towards the north-east, as the cloud shadows); the detail at another speed, so the banks change shape
      wx.cU.uO0.value.set(fr(-t * 3.2 / 70), fr(t * 2.5 / 70)); wx.cU.uO2.value.set(fr(-t * 4.1 / 95), fr(t * 3.0 / 95)); wx.cU.uO1.value.set(fr(-t * 2.4 / 26), fr(t * 3.1 / 26));
      if (wx.cU.uCol) wx.cU.uCol.value.copy(wx.sU.uCol.value).multiplyScalar(1 - 0.22 * (wx.env ? wx.env.r || 0 : 0));   // (greyer still in the rain)
    }
    // (round 7) the run's weather on the way up, visual only: picked from the race's seed (wx.env: seed, winter, rain, handed over by Render's pkLight);
    // eased in time, set at once when the car jumps (start, rescue, another car)
    const dt = clamp(t - (wx.t == null ? t : wx.t), 0, 0.25), E = wx.env || {}, r = E.r || 0; wx.t = t;
    if (wx.sd !== (E.seed | 0) || !wx.pk) { const sd = wx.sd = E.seed | 0, h = (k) => { let x = Math.imul(sd ^ 0x5bd1e995, 374761393) + Math.imul(k, 668265263) | 0; x = Math.imul(x ^ (x >>> 13), 1274126177); return ((x ^ (x >>> 16)) >>> 0) / 4294967296; };
      const y0 = 172 + h(2) * 58; wx.pk = { mist: h(1), y0, y1: y0 + 18 + h(3) * 14, mA: 0.75 + 0.25 * h(4), fl: h(5), p1: h(6) * TAU, p2: h(7) * TAU }; wx.jmp = true; }
    const P = wx.pk, y = car ? car.roadY || 0 : 0, jmp = !car || wx.jmp || (car.x - wx.cx) ** 2 + (car.z - wx.cz) ** 2 > 2500, ez = (v, g, k) => jmp ? g : v + (g - v) * Math.min(1, dt * k);
    wx.jmp = false; if (car) { wx.cx = car.x; wx.cz = car.z; }
    // the band of mist (about half the runs, most in the rain): the blankets between its base and top; wx.mist, the car in it, thins the view (pkLight)
    wx.mA = ez(wx.mA || 0, P.mist < (r > 0 ? 0.85 : 0.5) ? P.mA : 0, 0.4);
    wx.mist = ez(wx.mist || 0, car ? wx.mA * sstep(P.y0 - 9, P.y0 + 3, y) * (1 - sstep(P.y1 - 3, P.y1 + 9, y)) : 0, 1.2);
    // flurries above ~330 m: in patches along the way (dry: not every run, and then not everywhere), more in winter, always in the rain (it snows up there)
    const alt = sstep(328, 346, y) * lerp(0.35, 1, sstep(346, 430, y)), g = sstep(0.3, 0.72, 0.5 + 0.32 * Math.sin(y / 6 + P.p1) + 0.2 * Math.sin(y / 2.3 + P.p2));
    const fl = wx.fl = ez(wx.fl || 0, car ? alt * Math.max(E.win ? 0.5 + 0.5 * g : P.fl < 0.3 ? 0.15 * g : g * (0.45 + 0.55 * P.fl), Math.min(1, r * 2)) : 0, 0.7);
    const sp = wx.sp = ez(wx.sp || 0, car ? Math.min(1, sstep(322, 342, y) * (E.win ? 0.55 : 0.28) + 0.75 * fl) : 0, 0.7);   // spindrift: the wind lifts the lying snow, the more in a flurry
    const ws = wx.ws = ez(wx.ws || 2.5, 2.5 + 7 * fl + 2 * sp, 0.5), wo = wx.sU.uWo.value;   // the wind (m/s, towards the south-east as the flakes always blew)
    wo.set((wo.x + 0.8 * ws * dt) % 84, (wo.y - 0.6 * ws * dt) % 84);
    const d = fl > 0.01 ? fl : 0;
    wx.snow.visible = d > 0; wx.sU.uD.value = d; wx.sU.uG.value = fl;
    if (d > 0) { wx.sU.uC.value.set(car.x, y, car.z); wx.sU.uT.value = t % 1000; }
    if (wx.mm) { const on = wx.mm.visible = wx.mA > 0.01 && y > P.y0 - 120 && y < P.y1 + 120, U = wx.mU;
      if (on) { U.uY.value.set(P.y0, P.y1); U.uA.value = wx.mA; if (PK_LEPO) { const Rn = typeof Render !== 'undefined' ? Render : null, k = Rn && Rn.atmos && Rn.atmos.tod === 'night' ? 0.3 : 1; U.uCol.value.setRGB(0.95 * k, 0.96 * k, 0.97 * k); }   // (demo 24. 12.: the band was as bright at night as by day)
        U.uO0.value.set(fr(-t * 1.6 / 60), fr(t * 0.2 / 26)); U.uO1.value.set(fr(-t * 1.1 / 17), fr(t * 0.8 / 17));
        if (wx.mq !== P || (car.x - wx.mx) ** 2 + (car.z - wx.mz) ** 2 > 400) {   // (the quads within 170 m of the car, in the band: again after every 20 m)
          wx.mq = P; wx.mx = car.x; wx.mz = car.z; const ix = wx.mm.geometry.index, D = ix.array, qi = U.qi, qc = U.qc; let n = 0;
          for (let q = 0, m = qc.length / 3; q < m; q++) { const gh = qc[q * 3 + 2]; if (gh < P.y0 - 14 || gh > P.y1 + 14 || (qc[q * 3] - car.x) ** 2 + (qc[q * 3 + 1] - car.z) ** 2 > 28900) continue; for (let j = 0; j < 6; j++) D[n++] = qi[q * 6 + j]; }
          ix.updateRange.offset = 0; ix.updateRange.count = n; ix.needsUpdate = true; wx.mm.geometry.setDrawRange(0, n); wx.mn = n; }
        wx.mm.visible = wx.mn > 0; } }
    if (wx.dm) { const on = wx.dm.visible = sp > 0.01 && y > 300, U = wx.dU;
      if (on) { U.uA.value = sp; wx.dO = (wx.dO || 0) + ws * dt; U.uO.value.set(fr(wx.dO * 1.3 / 38), fr(wx.dO * 1.6 / 15));
        const [i0, st, n, TT] = U.rows, row = Math.round((TT.idx(car.q ? car.q.s : 0) - i0) / st), a = clamp(row - 60, 0, n - 1), b = clamp(row + 60, 0, n - 1);   // (the rows within ~180 m)
        wx.dm.geometry.setDrawRange(a * 24, (b - a) * 24); wx.dm.visible = b > a; } }
  }

  /* ---- race-day animation: the marshals wave their flags as the car goes by (pkOpsUpdate runs every frame when out.dyn.pkOps is set) ---- */
  function pkOpsCast(ops, cam, car) {   // (out.dyn.afterCam: Render.frame calls it once the camera has moved for this frame, so a jump of the camera (rescue, start, restart, another view) casts right away)
    if (ops.cast) {   // the scenery chunks cast their shadows only where these can fall into the view: the chunk swept 60 m away from the sun meets the camera's
      // frustum (the sun's shadow map covers a box much larger than the view, a low sun's far longer still). Everything casts without a car or a camera
      const C = ops.cast; cam = cam && cam.isCamera ? cam : null;
      if (!C.sun && cam && typeof Render !== 'undefined' && Render.scene) Render.scene.traverse(o => { if (o.isDirectionalLight && o.castShadow) C.sun = o; });
      const all = !car || !cam || !C.sun;
      if (!all) { cam.updateMatrixWorld(); C.fr.setFromProjectionMatrix(C.pm.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); C.v.subVectors(C.sun.position, C.sun.target.position).normalize(); }
      for (const [m, b] of C.list) { if (all) { m.castShadow = true; continue; } C.sp.center.copy(b.center).addScaledVector(C.v, -30); C.sp.radius = b.radius + 30; m.castShadow = C.fr.intersectsSphere(C.sp); }
    }
  }
  function pkOpsUpdate(ops, t, car) {
    const dt = clamp(t - ops.t, 0, 0.1); ops.t = t;
    if (!car) {
      if (ops.fm) { const E = ops.fm.instanceMatrix.array; ops.F.forEach((f, k) => { f.lv = f.fr = 0; f.on = false; ops.flagM(E, k * 16, f, 0, -1.7); }); ops.fm.instanceMatrix.needsUpdate = true; ops.fm.visible = false; }   // the flags held out low, as built
      pkOpsCast(ops, null, null); return;
    }   // (no car: everything casts, as built; the world's fingerprint does not depend on the last view)
    const cx = car.x, cz = car.z, vx = car.vx || 0, vz = car.vz || 0;
    if (ops.fm) {   // flags: held out low; from ~60 m the arm goes up and waves, frantic while the car comes (and right by it), calmer once it has passed
      const E = ops.fm.instanceMatrix.array; let vis = false, ch = false;
      for (let k = 0; k < ops.F.length; k++) { const f = ops.F[k], dx = f.x - cx, dz = f.z - cz, d2 = dx * dx + dz * dz;
        if (d2 > 25000) { if (f.on) { f.lv = f.fr = 0; ops.flagM(E, k * 16, f, 0, -1.7); f.on = false; ch = true; } continue; }
        vis = true; const d = Math.sqrt(d2), goal = 1 - sstep(52, 66, d), fg = d < 16 || dx * vx + dz * vz > 0 ? 1 : 0;
        f.lv += (goal - f.lv) * Math.min(1, dt * 3.5); f.fr += (fg * goal - f.fr) * Math.min(1, dt * 2.2); f.ph += dt * lerp(4, 12, f.fr);
        if (f.lv < 0.002 && !f.on) continue;
        const th = f.lv * lerp(0.4, 0.85, f.fr) * Math.sin(f.ph), phi = lerp(-1.7, -0.18, f.lv) + f.lv * f.fr * 0.15 * Math.sin(f.ph * 2 + 1);
        ops.flagM(E, k * 16, f, th, phi); f.on = f.lv >= 0.002; ch = true; }
      ops.fm.visible = vis; if (ch) ops.fm.instanceMatrix.needsUpdate = true;
    }
    if (ops.lm) {   // light bars: the lamps flash in turn (double flash), only those near the car are updated
      const C = ops.lm.instanceColor.array; let vis = false;
      for (let k = 0; k < ops.L.length; k++) { const l = ops.L[k], dx = l.p[0] - cx, dz = l.p[2] - cz; if (dx * dx + dz * dz > 40000) continue;
        vis = true; const ph = (t * 1.8 + (l.k % 2) * 0.5) % 1, on = ph < 0.16 || (ph > 0.26 && ph < 0.44), b = on ? 1.4 : 0.28;
        C[k * 3] = Math.min(1, l.cl[0] * b); C[k * 3 + 1] = Math.min(1, l.cl[1] * b); C[k * 3 + 2] = Math.min(1, l.cl[2] * b); }
      ops.lm.visible = vis; if (vis) ops.lm.instanceColor.needsUpdate = true;
    }
    if (ops.hp) {   // the hairpins' crowds: when the car is near, the ones on the grass stand up and everyone near joins the cheering (the shared crowd shader
      // leaves ~28% out by a phase hash: their phase is nudged); pose + phase are per instance (aCrowd.x), swapped back when the car has gone
      if (!ops.hpInit) { ops.hpInit = true; const grp = ops.root.getObjectByName('crowds');
        if (grp) for (const im of grp.children) { const at = im.geometry && im.geometry.getAttribute('aCrowd'); if (!at || !im.isInstancedMesh) continue; const M = im.instanceMatrix.array, A = at.array, ox = im.position.x, oz = im.position.z;
          for (let q = 0; q < im.count; q++) { const x = M[q * 16 + 12] + ox, z = M[q * 16 + 14] + oz, W = ops.own;
            let crew = false; if (W) for (let k = 0; k < W.length; k += 2) if (Math.abs(W[k] - x) < 0.01 && Math.abs(W[k + 1] - z) < 0.01) crew = true; if (crew) continue;   // (the vehicles' crews keep calm)
            for (const h of ops.hp) { if ((x - h.x) ** 2 + (z - h.z) ** 2 > 1100) continue;
              const a0 = A[q * 2], v = A[q * 2 + 1], pose = Math.floor(a0); if (pose === 5) break;
              const ok = (fr) => { const e = fr * 6.2832 * 2.713 + v * 0.0171, u = e - Math.floor(e); return u > 0.36 && u < 0.97; };
              let fr = a0 - pose; for (let n = 0; n < 60 && !ok(fr); n++) fr = (fr + 0.0137) % 0.997;
              const a1 = (pose === 6 ? 1 : pose) + fr; if (a1 !== a0) { if (!h.it) h.it = []; h.it.push(A, q * 2, a0, a1, at); } break; } } } }
      for (const h of ops.hp) { if (!h.it) continue; const on = (h.x - cx) ** 2 + (h.z - cz) ** 2 < 8100; if (on === h.st) continue; h.st = on;
        for (let k = 0; k < h.it.length; k += 5) { h.it[k][h.it[k + 1]] = on ? h.it[k + 3] : h.it[k + 2]; h.it[k + 4].needsUpdate = true; } }
    }
  }

  /* ---- round 3 of the real course: boards with the real turn numbers at the bigger corners (T.def.turnNos), the timing tower and the
     podium at the summit, more named places (Engineer's Corner, Brown Bush, Cove Creek, the rocks of Devil's Playground); own random stream ---- */
  function pkLandmarks3(K) {
    const R = rng(9811), { scen, excl, sStart: S0, sFin, CR } = K, gy = pkGround, tb = K.txt(), W1 = [1, 1, 1], PI = Math.PI;
    // local frame beyond the barrier at road s on 'side' (as in pkLandmarks): at(u, v) -> [x, z], u along the road, v out from the barrier line; dir(a): a rad from the road's heading towards +v
    const fr = (s, side) => { const q = crAt(clamp(s, 0, T.len - 0.01)), bar = side > 0 ? q.br : q.bl, tx = q.tx, tz = q.tz, ox = q.nx * side, oz = q.nz * side, x0 = q.px + ox * bar, z0 = q.pz + oz * bar, hy = q.hy;
      const dir = (a) => [tx * Math.cos(a || 0) + ox * Math.sin(a || 0), tz * Math.cos(a || 0) + oz * Math.sin(a || 0)], at = (u, v) => [x0 + tx * u + ox * v, z0 + tz * u + oz * v];
      return { at, dir, rot: (a) => { const d = dir(a); return Math.atan2(d[1], d[0]); }, hy, bar }; };
    const hard = (x, z, skip) => { for (const e of excl) if (e !== skip && !K.crSoft.has(e) && (x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; return false; };   // buildings, pads, landmarks (not the crowds' tree-only circles)
    const busy = (x, z, r) => { const cx = Math.floor(x / 0.8), cz = Math.floor(z / 0.8), n = Math.ceil(r / 0.8);   // a spectator within r
      for (let a = -n; a <= n; a++) for (let b = -n; b <= n; b++) { const L = CR.sp.get((cx + a) + ',' + (cz + b)); if (L) for (let q = 0; q < L.length; q += 2) if ((x - L[q]) ** 2 + (z - L[q + 1]) ** 2 < r * r) return true; }
      return false; };
    const free = (P, strict, skip) => P.every(([x, z]) => pkNear(x, z).dd >= 1.5 && (strict ? !K.excluded(x, z) : !hard(x, z, skip) && !busy(x, z, 0.9)));   // off the road; clear of all the scenery (strict) or of the buildings and the people
    const lo = (P) => Math.min(...P.map(p => gy(p[0], p[1]))), hi = (P) => Math.max(...P.map(p => gy(p[0], p[1])));
    const ring = (x, z, r) => [[x, z], [x + r, z], [x - r, z], [x, z + r], [x, z - r]];
    const ex = (x, z, r) => excl.push({ x, z, r });
    const info = K.out.pkL3 = { turns: [], signs: [], tors: 0, culv: [], eng: [] }, where = (x, z) => { const n = pkNear(x, z); return [Math.round(n.i * T.ds), +n.lat.toFixed(1)]; };   // (where things went, for the tests and the screenshot tools: [s, lateral])
    const sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k], gcol = (x, z) => sh(pkGCol(x, z), pkGMean);   // (gcol: the terrain's own shade there)
    const rod = (g, a, b, w, col) => {   // square bar from a to b, w thick
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[2]), s = l > 1e-4 ? [-d[2] / l, 0, d[0] / l] : [1, 0, 0], L = Math.hypot(...d) || 1, f = [d[0] / L, d[1] / L, d[2] / L];
      const u = [s[1] * f[2] - s[2] * f[1], s[2] * f[0] - s[0] * f[2], s[0] * f[1] - s[1] * f[0]], P = (p, i, j) => [p[0] + (s[0] * i + u[0] * j) * w / 2, p[1] + (s[1] * i + u[1] * j) * w / 2, p[2] + (s[2] * i + u[2] * j) * w / 2];
      const inn = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
      for (const [i0, j0, i1, j1] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) g.quadO(P(a, i0, j0), P(a, i1, j1), P(b, i1, j1), P(b, i0, j0), col, inn); };
    const bush = (g, x, y, z, r, sy, col) => {   // a clump of twigs and leaves, domed, its edge a little ragged (24 faces): six lobes round it, darker in the dips between them, lit on top, dark below; y: its foot
      if (PL) { const H = plH(x, z, 4409); plTuft(PL.a.get(x, z), 4, x, y, z, r * 1.05, r * sy * 1.45, sh(col, 0.95), 5, H, 0.4); g = plSlep; }
      const a0 = R() * TAU, h = r * sy, yc = y + h * 0.42, top = [x + (R() - 0.5) * r * 0.25, yc + h * 0.62, z + (R() - 0.5) * r * 0.25], bot = [x, yc - h * 0.42, z], inn = [x, yc, z], ps = [], cs = [], ct = sh(col, 1.18), cb = sh(col, 0.55);
      for (let k = 0; k < 12; k++) { const a = a0 + (k + (R() - 0.5) * 0.3) / 12 * TAU, lobe = k % 2 === 0, rr = r * (lobe ? 0.95 + R() * 0.2 : 0.8);
        ps.push([x + Math.cos(a) * rr, yc + (lobe ? 0.02 : 0.12) * h + (R() - 0.5) * h * 0.12, z + Math.sin(a) * rr]); cs.push(sh(col, lobe ? 1 : 0.84)); }
      for (let k = 0; k < 12; k++) { const j = (k + 1) % 12; g.triO(ps[k], top, ps[j], cs[k], inn, ct, cs[j]); g.triO(ps[k], ps[j], bot, cs[k], inn, cs[j], cb); } };
    const peb0 = (g, x, y, z, r, col) => {   // a stone lying on the ground: a low five-sided cap (5 faces), sunk a little
      const a0 = R() * TAU, top = [x + (R() - 0.5) * r * 0.3, y + r * (0.3 + R() * 0.22), z + (R() - 0.5) * r * 0.3], ps = [], inn = [x, y - r, z], ct = sh(col, 1.12), cb = sh(col, 0.72);
      for (let k = 0; k < 5; k++) { const a = a0 + k / 5 * TAU, rr = r * (0.75 + R() * 0.45); ps.push([x + Math.cos(a) * rr, y - 0.04, z + Math.sin(a) * rr]); }
      for (let k = 0; k < 5; k++) g.triO(ps[k], top, ps[(k + 1) % 5], cb, inn, ct, cb); };
    const peb = (g, x, y, z, r, col) => { if (!PL) return peb0(g, x, y, z, r, col); peb0(plSlep, x, y, z, r, col);   // (Pikes Peak: a worn lump of the granite the other rocks are of, in the cap's place and of its size; the cap's random draws stay as they were: rock and ico above)
      const h = plH3(x, z, 6); plSkala(x, y - r * 0.2, z, r * 0.95, r * (0.28 + 0.1 * h), r * 0.76, h * TAU, col, null, 0.5, r < 0.6 ? 1 : 0); };
    // atlas cells (px): the turn boards 128 x 80 (8 a row, rows 0-4; the podium's step numbers the last three), the brown signs 512 x 128, the tower's fascia 512 x 48,
    // the results screen and the podium's backdrop 512 x 256
    const cell = (k) => [(k % 8) * 128 + 1, Math.floor(k / 8) * 80 + 1, (k % 8) * 128 + 127, Math.floor(k / 8) * 80 + 79], ins = (r) => [r[0] + 2, r[1] + 2, r[2] - 2, r[3] - 2];
    const AT = { eng: [0, 400, 512, 528], brown: [512, 400, 1024, 528], cove: [0, 528, 512, 656], fascia: [512, 528, 1024, 576], screen: [0, 656, 512, 912], back: [512, 656, 1024, 912] };
    const tq = (cx, cy, cz, fx, fz, W, H, r, tilt, back) => {   // text board (bottom centre cx, cy, cz) facing (fx, fz), its top leaning back by tilt; r: atlas rect [x0, y0, x1, y1] (px);
      // back: a plain colour for its back (in the scenery), 0: none (on a wall), else the text again (readable from behind)
      const ca = Math.cos(tilt || 0), sa = Math.sin(tilt || 0), ux = fz, uz = -fx, kx = -fx * H * sa, ky = H * ca, kz = -fz * H * sa, nX = fx * ca, nY = sa, nZ = fz * ca;
      const u0 = r[0] / 1024, u1 = r[2] / 1024, v1 = 1 - r[1] / 1024, v0 = 1 - r[3] / 1024, m = [cx + kx / 2, cy + ky / 2, cz + kz / 2];
      const Q = (f, o) => { const hw = W / 2 * f, A = [cx + nX * o - ux * hw, cy + nY * o, cz + nZ * o - uz * hw], B = [cx + nX * o + ux * hw, cy + nY * o, cz + nZ * o + uz * hw]; return [A, B, [B[0] + kx, B[1] + ky, B[2] + kz], [A[0] + kx, A[1] + ky, A[2] + kz]]; };
      for (const f of back != null ? [1] : [1, -1]) { const [A, B, C, D] = Q(f, 0.03 * f); tb.quadO(A, B, C, D, W1, [m[0] - nX * f, m[1] - nY * f, m[2] - nZ * f], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); }
      if (back) { const [A, B, C, D] = Q(1, -0.03); scen.get(cx, cz).quadO(A, B, C, D, back, [m[0] + nX, m[1] + nY, m[2] + nZ]); }
    };
    const sign = (F, v, a, r) => {   // brown National Forest board (4.4 x 1.1 m, as in pkLandmarks) on two short and two tall posts, leaning back so the high cameras read it
      const W = 4.4, H = 1.1, [x, z] = F.at(0, v), [fx, fz] = F.dir(a), tl = 0.6, h0 = 0.75, lx = H * Math.sin(tl) + 0.08, pc = [0.3, 0.2, 0.12], ro = Math.atan2(fz, fx), g = scen.get(x, z), P = [[x, z]];
      for (const o of [-W * 0.38, W * 0.38]) P.push([x + fz * o - fx * 0.08, z - fx * o - fz * 0.08], [x + fz * o - fx * lx, z - fx * o - fz * lx]);
      const y = lo(P);
      pkTabla(x, y, z, fx, fz, W, [g], () => { for (const o of [-W * 0.38, W * 0.38]) { const px = x + fz * o, pz = z - fx * o; box(g, px - fx * 0.08, y - 0.3, pz - fz * 0.08, 0.14, h0 + 0.3, 0.14, ro, pc, null, true); box(g, px - fx * lx, y - 0.3, pz - fz * lx, 0.14, h0 + H * Math.cos(tl) + 0.36, 0.14, ro, pc, null, true); }
      tq(x, y + h0, z, fx, fz, W, H, ins(r), tl); }); ex(x, z, W / 2 + 1.5); };
    const signAt = (s0, s1, side, v, r) => {   // the sign at the first spot from s0 towards s1 where it fits, facing the arriving cars (turned a little towards the road); -> its s
      const st = s1 > s0 ? 1 : -1;
      for (let s = s0; st * (s1 - s) >= 0; s += st) { const F = fr(s, side), [x, z] = F.at(0, v), [fx, fz] = F.dir(PI + 0.35), P = [[x, z]];
        for (const o of [-1.68, 1.68]) P.push([x + fz * o - fx * 0.08, z - fx * o - fz * 0.08], [x + fz * o - fx * 0.72, z - fx * o - fz * 0.72]);   // (its four posts)
        if (free(P, true)) { sign(F, v, PI + 0.35, r); info.signs.push(where(x, z)); return s; } }
      return null; };

    /* ---- turn boards: the real course's number of every modelled corner (T.def.turnNos: 2 ... 154 of its 156 turns), 25-45 m before the corner on the side where
       the barrier is nearest the road (in view of the portrait chase camera): a white board with the number and a red arrow the way it turns (round a U at the
       hairpins), leaning back, facing the arriving cars ---- */
    const TN = (T.def && T.def.turnNos ? T.def.turnNos(T) : []).slice(0, 37), BW = 2.9, BH = 1.8, BT = 0.55, BA = PI + 0.3;
    const bPts = (F, v) => { const [x, z] = F.at(0, v), [fx, fz] = F.dir(BA), lx = BH * Math.sin(BT) + 0.06, P = [[x, z]];
      for (const o of [-BW / 2, BW / 2]) P.push([x + fz * o, z - fx * o], [x + fz * o * 0.72 - fx * lx, z - fx * o * 0.72 - fz * lx]); return P; };
    TN.forEach((t, k) => {
      const C = [];   // the spots, nearest the road first (the barrier's distance, how far beyond it, a little off 32 m before the corner): the first that fits is taken
      for (let d = 25; d <= 45; d++) for (const side of [-1, 1]) { const s = t.s - d; if (s < S0 + 6) continue; const bar = side > 0 ? T.br[T.idx(s)] : T.bl[T.idx(s)];
        for (const e of [0, 0.8, 1.8, 3, 4.5]) C.push([bar + e + Math.abs(d - 32) * 0.03, s, side, e]); }
      C.sort((p, q) => p[0] - q[0]);
      let b = null;
      for (const strict of [true, false]) {   // (clear of everything; else only of the buildings and the people)
        for (const [, s, side, e] of C) { if (strict && e > 2) continue;
          const F = fr(s, side), v = 1.6 + e + BW * 0.47, P = bPts(F, v); if (!free(P, strict)) continue;
          const l = lo(P), h = hi(P); if (h - l > 1.1 || l < F.hy - 2.2 || h > F.hy + 2.2) continue;
          b = { F, v, y: l }; break; }
        if (b) break; }
      if (!b) return;
      const [x, z] = b.F.at(0, b.v), [fx, fz] = b.F.dir(BA), g = scen.get(x, z), h0 = 1.05, lx = BH * Math.sin(BT) + 0.06, ro = Math.atan2(fz, fx), pc = [0.58, 0.6, 0.62];
      for (const o of [-BW * 0.36, BW * 0.36]) { const px = x + fz * o, pz = z - fx * o;   // galvanised posts: a short one under the bottom edge, a tall one behind the top edge
        box(g, px - fx * 0.06, b.y - 0.3, pz - fz * 0.06, 0.1, h0 + 0.36, 0.1, ro, pc, null, true);
        box(g, px - fx * lx, b.y - 0.3, pz - fz * lx, 0.1, h0 + BH * Math.cos(BT) + 0.3, 0.1, ro, pc, null, true); }
      tq(x, b.y + h0, z, fx, fz, BW, BH, cell(k), BT, [0.17, 0.18, 0.2]);
      ex(x, z, BW / 2 + 1.8); info.turns.push([t.n, ...where(x, z)]);
    });

    // a culvert's end just beyond the barrier (frame F; its pipe runs under the road, the mouth faces away from it): a stone headwall with flared wing walls, the pipe's dark
    // mouth half in the ground (steel: a corrugated steel pipe sticking out of the wall); -> [x, y, z] where its water comes out (or goes in), its exclusion, the way out from the road
    const stone = [0.55, 0.52, 0.48], stoneT = [0.63, 0.6, 0.55], dark = [0.05, 0.05, 0.06];
    const culvert = (F, steel, CV) => {   // (CV: the headwall's distance beyond the barrier line)
      const [x, z] = F.at(0, CV), g = scen.get(x, z), ro = F.rot(), y = lo([F.at(-1.8, CV - 0.25), F.at(1.8, CV - 0.25), F.at(-1.8, CV + 0.35), F.at(1.8, CV + 0.35), F.at(0, CV + 0.95)]), [tx, tz] = F.dir(0), [ox, oz] = F.dir(PI / 2);
      box(g, x, y - 0.5, z, 3.6, 1.5, 0.6, ro, stone, stoneT, true);
      for (const sg of [-1, 1]) { const [wx, wz] = F.at(sg * 2.15, CV + 0.55); box(g, wx, y - 0.5, wz, 0.45, 1.15, 1.5, F.rot(sg * 0.45), vary(stone, R, 0.08), stoneT, true); }
      const r = steel ? 0.58 : 0.62, o = CV + (steel ? 1.1 : 0.32), n = 8, pt = (a, rr, v) => [x + tx * Math.cos(a) * rr + ox * (v - CV), y + 0.02 + Math.sin(a) * rr, z + tz * Math.cos(a) * rr + oz * (v - CV)], c = pt(0, 0, o - 1), ax = pt(0, 0, (CV + 0.25 + o) / 2);
      for (let k = 0; k < n; k++) { const a0 = PI * k / n, a1 = PI * (k + 1) / n;
        g.triO(pt(a0, 0, o), pt(a0, r, o), pt(a1, r, o), dark, c);   // the mouth, dark inside
        if (steel) { g.quadO(pt(a0, r, CV + 0.25), pt(a1, r, CV + 0.25), pt(a1, r, o), pt(a0, r, o), k % 2 ? [0.62, 0.63, 0.62] : [0.54, 0.55, 0.55], ax); g.quadO(pt(a0, r, o), pt(a1, r, o), pt(a1, r + 0.07, o), pt(a0, r + 0.07, o), [0.72, 0.73, 0.72], c); }
        else g.quadO(pt(a0, r, o), pt(a1, r, o), pt(a1, r + 0.22, o), pt(a0, r + 0.22, o), vary([0.44, 0.42, 0.39], R, 0.1), c); }   // (the arch's voussoirs)
      const e = { x, z, r: 4.5 }; excl.push(e); info.culv.push(where(x, z));
      const [px, pz] = F.at(0, o + 0.15); return [px, y + 0.02, pz, e, Math.atan2(oz, ox)];   // (its watercourse may cross its own exclusion)
    };
    const culverts = (s, up, steel) => {   // a pipe under the road near s (moved a little either way, and out from the barrier where it widens, until both ends fit): -> [the upper end, the lower end]
      const fit = (F, v) => free([F.at(-2.4, v - 0.15), F.at(2.4, v - 0.15), F.at(-2.5, v + 1.3), F.at(2.5, v + 1.3), F.at(0, v - 0.3)], false) && hi([F.at(-2.4, v), F.at(2.4, v)]) - lo([F.at(-2.4, v), F.at(2.4, v)]) < 0.9;
      for (const du of [0, 2, -2, 4, -4, 6, -6, 8, -8]) { const A = fr(s + du, up), B = fr(s + du, -up), va = [2.4, 3, 3.6].find(v => fit(A, v)), vb = [2.4, 3, 3.6].find(v => fit(B, v));
        if (va && vb) return [culvert(A, steel, va), culvert(B, steel, vb)]; }
      return [null, null]; };
    // a watercourse from a culvert's mouth [x, y, z, its exclusion] out along the fall line (dn 1: downhill; -1: up the slope, where it comes from): 1 m steps, steered a little at a time
    // towards the steepest way down (up) 3 m ahead, off the road and the buildings; -> the points [x, z]
    const course = (p0, len, dn) => {
      let x = p0[0], z = p0[2], a = p0[4]; const P = [];
      for (let k = 0; k <= len; k++) { P.push([x, z]); let best = null, bv = 1e9;
        for (const da of [-0.45, -0.2, 0, 0.2, 0.45]) { const b = a + da, qx = x + Math.cos(b) * 3, qz = z + Math.sin(b) * 3; if (pkNear(qx, qz).dd < 2.5 || hard(qx, qz, p0[3])) continue; const v = dn * gy(qx, qz) + Math.abs(da) * 0.12; if (v < bv) { bv = v; best = b; } }
        if (best == null) break; a += clamp(best - a, -0.16, 0.16) + (R() - 0.5) * 0.14; x += Math.cos(a); z += Math.sin(a); }
      return P; };
    // its bed on the ground along the points (the edges take the ground's colour, so it fades in), cobbles along the banks; wet: a dark bed, a strip of water on it,
    // willow scrub on the banks
    const cwg = new GB(true);   // the running water of the wet beds (Cove Creek): one mesh (uv: across 0-1, metres downstream)
    const bed = (P, wet) => {
      const n = P.length; if (n < 3) return;
      const L = P.map((p, k) => { const a = P[Math.max(0, k - 1)], b = P[Math.min(n - 1, k + 1)], dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; return [-dz / l, dx / l]; });
      const E = (k, o, lift) => { const x = P[k][0] + L[k][0] * o, z = P[k][1] + L[k][1] * o; return [x, gy(x, z) + lift, z]; }, G = (k, o) => gcol(P[k][0] + L[k][0] * o, P[k][1] + L[k][1] * o);
      const bc = wet ? (PK_LEPO ? [0.4, 0.365, 0.325] : [0.27, 0.26, 0.25]) : [0.55, 0.51, 0.46], Wb = (k) => (wet ? 2.5 : 1.9) * (0.85 + 0.25 * Math.sin(k * 0.61 + 1.3)) * Math.min(1, 0.55 + k * 0.15), Ww = (k) => (0.75 + 0.3 * Math.sin(k * 0.47)) * Math.min(1, 0.6 + k * 0.12);
      const cols = P.map((p, k) => { const w = Wb(k), c = vary(bc, R, 0.1); if (PL && !wet) { const f = 0.5 * sstep(n, n * 0.4, k), m = (o) => { const e = G(k, o), t = c[0] / bc[0]; return [lerp(e[0], 0.4 * t, f), lerp(e[1], 0.335 * t, f), lerp(e[2], 0.27 * t, f)]; }; return [G(k, -w / 2), m(-w / 4), m(w / 4), G(k, w / 2)]; }   // (a dry wash: sand and gravel barely paler than the ground, running out into it)
        return [G(k, -w / 2), c, c, G(k, w / 2)]; }), keep = [];
      const fl = wet && gy(...P[0]) < gy(...P[n - 1]) ? -1 : 1, cwd = [0], cwc = [];   // (the water flows downhill: fl; its distance along the bed and its colour per point: white over the drops, fading in and out)
      if (wet) { for (let k = 1; k < n; k++) cwd.push(cwd[k - 1] + Math.hypot(P[k][0] - P[k - 1][0], P[k][1] - P[k - 1][1]));
        const dr = P.map((p, k) => { const a = P[Math.max(0, k - 1)], b = P[Math.min(n - 1, k + 1)]; return Math.abs(gy(...a) - gy(...b)) / Math.max(1, (k > 0) + (k < n - 1)); });
        for (let k = 0; k < n; k++) { const r = sstep(0.07, 0.17, Math.max(dr[k], 0.7 * (dr[k - 1] || 0), 0.7 * (dr[k + 1] || 0))); cwc.push([lerp(0.3, 0.84, r), lerp(0.45, 0.89, r), lerp(0.52, 0.9, r)]); } }
      for (let k = 0; k + 1 < n; k++) { const g = K.noShadow(P[k][0], P[k][1]), w0 = Wb(k), w1 = Wb(k + 1), A = [-w0 / 2, -w0 / 4, w0 / 4, w0 / 2].map((o, i) => E(k, o, i % 3 ? 0.05 : 0.03)), B = [-w1 / 2, -w1 / 4, w1 / 4, w1 / 2].map((o, i) => E(k + 1, o, i % 3 ? 0.05 : 0.03));
        for (let q = 0; q < 3; q++) { const cq = [cols[k][q], cols[k][q + 1], cols[k + 1][q + 1], cols[k + 1][q]]; if (PK_LEPO && wet) pkKrpa(K, A[q], A[q + 1], B[q + 1], B[q], cq, [+(q > 0), +(q < 2), +(q < 2), +(q > 0)]); else g.quadUp(A[q], A[q + 1], B[q + 1], B[q], cq); }   // (the creek's bed in the ground's own stones)
        if (wet) { const v0 = Ww(k), v1 = Ww(k + 1), fall = gy(...P[k]) - gy(...P[k + 1]), wc = fall > 0.16 ? [0.82, 0.88, 0.9] : vary([0.3, 0.45, 0.52], R, 0.06);   // the water, white where it drops
          const wi = cwc[k], wj = cwc[k + 1], ua = cwd[k] * fl, ub = cwd[k + 1] * fl;   // (its own mesh, the flow animated: see creek below)
          cwg.quadUp(E(k, -v0 / 2, 0.08), E(k, v0 / 2, 0.08), E(k + 1, v1 / 2, 0.08), E(k + 1, -v1 / 2, 0.08), [wi, wi, wj, wj], [[0, ua], [1, ua], [1, ub], [0, ub]]); }
        if (k % 3 === 0) keep.push([P[k][0], P[k][1], Math.max(w0, 2.2)]); }
      for (let k = 1; k < n; k++) for (const sd of [-1, 1]) { if (R() > 0.55) continue;   // cobbles
        const w = Wb(k), r = 0.1 + R() * (wet ? 0.28 : 0.2), [x, y, z] = E(k, sd * (w / 2 - 0.1 - R() * 0.5), 0); if (pkNear(x, z).dd < r * 1.7 + 1.5) continue;
        peb(K.noShadow(x, z), x, y, z, r * 1.2, vary(wet ? [0.46, 0.45, 0.44] : [0.64, 0.6, 0.55], R, 0.18)); }
      if (wet) for (let k = 3; k < n; k += 3) for (const sd of [-1, 1]) { if (R() > 0.5) continue;   // willow scrub: low, grey-green clumps along the banks
        const w = Wb(k), [x, y, z] = E(k, sd * (w / 2 + 0.7 + R() * 1.6), 0), g = scen.get(x, z), c = vary([[0.36, 0.44, 0.3], [0.42, 0.48, 0.33], [0.31, 0.39, 0.27]][Math.floor(R() * 3)], R, 0.1);
        if (pkNear(x, z).dd < 3.4 || hard(x, z)) continue;   // (the clumps spread ~1.9 m)
        for (let q = 0, m = 2 + Math.floor(R() * 2); q < m; q++) { const rr = 0.5 + R() * 0.35, qa = R() * TAU, qd = q ? 0.55 + R() * 0.45 : 0; { const wx = x + Math.cos(qa) * qd, wz = z + Math.sin(qa) * qd, sy = 1.05 + R() * 0.3, wc = sh(c, 0.9 + R() * 0.2); ico0(PL ? plSlep : g, wx, y + rr * 0.72, wz, rr, sy, wc, R, 0.3); if (PL) plTuft(PL.a.get(wx, wz), 4, wx, y, wz, rr * 1.15, rr * 1.75, wc, 5, plH(wx, wz, 4411), 0.4); } }   // (rounded, soft clumps)
        ex(x, z, 1.6); }
      for (const [x, z, r] of keep) ex(x, z, r);   // (trees, boulders and the later crowds keep off it)
    };

    /* ---- Engineer's Corner: just past the bend, on its uphill side (here its inside, the barrier near the road), the brown sign and the road builders' benchmark: a stone cairn
       with a striped survey pole, a brass-capped concrete marker, a surveyor at his level on its tripod; then an old stone culvert taking a dry wash under the road ---- */
    {
      const s0 = S0 + 578, hs = (sd) => { const p = K.onSide(s0 + 40, sd, 22); return gy(p[0], p[1]); }, up = hs(-1) > hs(1) ? -1 : 1, sc = s0 + 44;   // (sc: the culvert)
      const one = (L, rr, f) => { for (const [s, v] of L) { const F = fr(s0 + s, up), [x, z] = F.at(0, v); if (!free(ring(x, z, rr), true)) continue; f(F, x, z); info.eng.push(where(x, z)); return; } };   // at the first of the spots where it fits
      signAt(s0 + 16, s0 + 30, up, 3.1, AT.eng);
      one([[23.5, 2.6], [24.5, 3.4], [26, 2.8], [22, 3.8], [28, 3.2]], 1.1, (F, x, z) => { const g = scen.get(x, z), c = [0.6, 0.57, 0.53]; let y = lo(ring(x, z, 0.9)) - 0.15;   // the cairn
        for (const [r, h] of [[0.9, 0.55], [0.7, 0.5], [0.5, 0.42], [0.32, 0.34]]) { rock(g, x + (R() - 0.5) * 0.1, y + 0.4 * h, z + (R() - 0.5) * 0.1, r, h, r * 0.9, R() * TAU, vary(c, R, 0.12), R, 0.2, 0.55); y += h * 0.88; }
        for (let q = 0; q < 6; q++) box(g, x, y - 0.1 + q * 0.4, z, 0.08, 0.4, 0.08, 0, q % 2 ? [0.95, 0.95, 0.93] : [0.86, 0.12, 0.1]);   // the survey pole, red and white
        ex(x, z, 1.8); });
      one([[27.5, 1.9], [28.5, 2.4], [21, 2], [30, 2.2], [26, 4.6]], 0.4, (F, x, z) => { const g = scen.get(x, z), y = gy(x, z);   // the benchmark: a concrete post, a brass cap
        box(g, x, y - 0.3, z, 0.3, 0.95, 0.3, F.rot(), [0.7, 0.69, 0.66], [0.74, 0.73, 0.7]); cyl(g, x, y + 0.65, z, 0.1, 0.04, 8, [0.72, 0.55, 0.22], [0.86, 0.68, 0.3]); ex(x, z, 0.9); });
      one([[32, 2.9], [33, 3.6], [31, 4.2], [35, 3]], 1.2, (F, x, z) => { const g = scen.get(x, z), y = gy(x, z), hd = [x, y + 1.42, z], leg = [0.78, 0.62, 0.3], [fx, fz] = F.dir(-PI / 2 - 0.5);   // the level on its tripod, sighting across the road
        for (let q = 0; q < 3; q++) { const a = q / 3 * TAU + 0.4; rod(g, [x + Math.cos(a) * 0.55, y - 0.05, z + Math.sin(a) * 0.55], hd, 0.05, leg); }
        box(g, x, y + 1.42, z, 0.36, 0.2, 0.2, Math.atan2(fz, fx), [0.93, 0.74, 0.12]); box(g, x + fx * 0.22, y + 1.47, z + fz * 0.22, 0.16, 0.1, 0.1, Math.atan2(fz, fx), [0.12, 0.12, 0.13]);
        crowdPut(CR, x - fx * 0.75, gy(x - fx * 0.75, z - fz * 0.75), z - fz * 0.75, fx, fz, { col: [1, 0.55, 0.1], flag: 0, staff: true }, 1); ex(x, z, 1.9); });   // the surveyor, in hi-vis orange
      { const [x, z] = fr(s0 + 27, up).at(0, 3.4); ex(x, z, 6.5); }   // a clearing round them (no tree crown over them)
      const [pi, po] = culverts(sc, up, false);
      if (pi) bed(course(pi, 16, -1), false); if (po) bed(course(po, 18, 1), false);
    }

    /* ---- Brown Bush Corner, the first big hairpin: its sign on the approach, a thicket of brown scrub on the inside ---- */
    {
      const c = T.corners.find(q => q.sev >= 3 && q.s0 > S0 + 1600 && q.s0 < S0 + 1800);
      if (c) {
        const sm = (c.i0 + c.i1) / 2 * T.ds, side = c.dir, brn = [[0.36, 0.25, 0.16], [0.42, 0.31, 0.2], [0.3, 0.21, 0.14], [0.4, 0.33, 0.21], [0.47, 0.36, 0.25], [0.33, 0.3, 0.18], [0.37, 0.34, 0.2]], bs = [];   // (dull browns, some olive: the low sun warms them)
        signAt(c.s0 - 12, c.s0 - 34, side, 3.1, AT.brown);
        for (let s = c.s0 - 16; s < sm + 24; s += 1.6) for (let q = 0; q < 4; q++) {   // (a thicket: the clumps close together, some touching)
          const r = 0.6 + R() * 0.8, v = 0.9 + Math.pow(R(), 0.9) * 8, [x, z] = fr(s + (R() - 0.5) * 1.6, side).at(0, v + r), keep = R() < 0.6;
          if (!keep || pkNear(x, z).dd < r * 1.6 + 1.5 || K.excluded(x, z) || bs.some(b => (b[0] - x) ** 2 + (b[1] - z) ** 2 < ((b[2] + r) * 0.62) ** 2)) continue;   // (the bush spreads ~1.6 r)
          const y = gy(x, z), g = scen.get(x, z), col = brn[Math.floor(R() * brn.length)];   // a bush: a big clump and two or three smaller ones round it
          for (let q = 0, m = 2 + (r > 0.85 ? 1 : 0); q < m; q++) { const a = R() * TAU, d = q ? r * (0.5 + R() * 0.3) : 0; bush(g, x + Math.cos(a) * d, y - 0.08, z + Math.sin(a) * d, r * (q ? 0.55 + R() * 0.2 : 0.8), q ? 0.62 + R() * 0.15 : 0.75, vary(col, R, 0.14)); }
          bs.push([x, z, r]); }
        for (const b of bs) ex(b[0], b[1], b[2] + 0.35);
      }
    }

    /* ---- Cove Creek: a mountain stream comes down the high side of the bend, runs under the road through a culvert and on down the low side over the stones,
       willow scrub along it; the sign just before it on the near side ---- */
    {
      const s0 = S0 + 3568, hs = (sd) => { const p = K.onSide(s0, sd, 30); return gy(p[0], p[1]); }, up = hs(-1) > hs(1) ? -1 : 1, i0 = T.idx(s0), near = T.bl[i0] <= T.br[i0] ? -1 : 1;
      signAt(s0 - 11, s0 - 30, near, 3.1, AT.cove);
      const [pi, po] = culverts(s0, up, true);
      if (pi) bed(course(pi, 40, -1), true); if (po) bed(course(po, 44, 1), true);
      // the creek's water: two layers of the water texture streaming downhill along the bed (the map's scrolling offset, out.dyn.water, as the clock: a whole number
      // of repeats per wrap), a steady ripple across; white where it drops (vertex colour), foam streaks and flecks there; lit, no shadow of its own
      if (!cwg.empty) {
        const jas = PK_LEPO, cm = new THREE.MeshLambertMaterial(Object.assign({ map: K.tex.water, vertexColors: true }, jas ? { transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -1 } : {}));
        cm.onBeforeCompile = (sh) => {
          sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec4 vFl;\nvarying float vAc;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' +
            'float pkT = uvTransform[ 2 ].x;\nvAc = uv.x;\nvFl = vec4( uv.x * 0.35 + 0.1 * sin( uv.y * 0.9 ), uv.y / 4.0 - pkT * 40.0, uv.x * 0.6 + 0.3, uv.y / 2.3 - pkT * 84.0 );');
          sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec4 vFl;\nvarying float vAc;')
            .replace('#include <map_fragment>', 'vec4 pkA = texture2D( map, vFl.xy ), pkB = texture2D( map, vFl.zw );\ndiffuseColor.rgb *= 0.8 + 0.5 * ( pkA.b + pkB.b - 1.2 );')
            .replace('#include <color_fragment>', ['#include <color_fragment>',
              'float pkW = smoothstep( 0.55, 0.8, vColor.g ), pkC = max( smoothstep( 0.28, 0.42, pkA.r ), smoothstep( 0.28, 0.42, pkB.r ) ), pkE = abs( vAc - 0.5 );',
              'diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.93, 0.95, 0.95 ), clamp( pkC * ( 0.3 + 0.7 * pkW ) + pkW * 0.35 * smoothstep( 0.3, 0.5, pkE ), 0.0, 1.0 ) );'].join('\n'));
        };
        if (jas) { const osn = cm.onBeforeCompile;   // (both Pikes Peak roads: clear snowmelt, its stones showing through, dark where it runs deeper, white only in broken patches over the drops, its edge ragged between the stones; it was one even cyan ribbon)
          cm.onBeforeCompile = (sh) => { osn(sh);
            sh.vertexShader = sh.vertexShader.replace('varying float vAc;', 'varying float vAc;\nvarying float vAl;').replace('vAc = uv.x;', 'vAc = uv.x; vAl = uv.y;');
            sh.fragmentShader = sh.fragmentShader.replace('varying float vAc;', 'varying float vAc;\nvarying float vAl;').replace('#include <color_fragment>', '').replace(/float pkW = [^]*?0\.0, 1\.0 \) \);/, [
              'float pkE = abs( vAc - 0.5 ) * 2.0, pkN = 0.5 + 0.22 * sin( vAl * 1.9 + 2.1 * sin( vAl * 0.53 ) ) + 0.18 * sin( vAl * 3.7 + vAc * 8.0 + 1.3 * sin( vAl * 0.9 ) ) + 0.1 * sin( vAl * 9.3 - vAc * 13.0 );',
              'float pkW = smoothstep( 0.465, 0.56, vColor.g ) * smoothstep( 0.5, 0.74, pkN ), pkC = max( smoothstep( 0.26, 0.42, pkA.r ), smoothstep( 0.26, 0.42, pkB.r ) );',
              'float pkG = smoothstep( 1.0, 0.25, pkE + 0.5 * ( pkN - 0.5 ) ), pkFo = clamp( pkW * ( 0.35 + 0.65 * pkC ) + 0.26 * pkC, 0.0, 1.0 ) * smoothstep( 1.05, 0.7, pkE );',
              'diffuseColor.rgb = mix( mix( vec3( 0.3, 0.3, 0.26 ), vec3( 0.12, 0.165, 0.175 ), pkG ) * ( 0.8 + 0.5 * ( pkA.b + pkB.b - 1.2 ) ), vec3( 0.86, 0.89, 0.89 ), pkFo );',
              'diffuseColor.a = smoothstep( 1.0, 0.72, pkE + 0.55 * ( pkN - 0.5 ) ) * mix( 0.5 + 0.3 * pkG, 0.95, pkFo );'].join('\n')); }; }
        cm.customProgramCacheKey = () => 'pkCreek';
        const m = new THREE.Mesh(cwg.geometry(), cm); m.receiveShadow = true; m.matrixAutoUpdate = false; K.root.add(m); K.out.dyn.water = K.tex.water; }
    }

    /* ---- Devil's Playground: weathered granite tors on the bare ridge (stacks of rounded blocks, pillars, low domes with boulders on top, scree at their feet):
       a row of smaller ones right beyond the barriers on both sides (in view of the chase camera), bigger ones farther out on the slopes ---- */
    {
      const s0 = S0 + 4050, gran = [[0.66, 0.55, 0.49], [0.61, 0.51, 0.46], [0.7, 0.6, 0.53], [0.58, 0.49, 0.45]], tors = [];
      const tor = (x, z, sz, kind) => {   // a jumble of rounded blocks: kind 0 a cluster of two or three with one on top, 1 a tall block with one or two perched on it, 2 a low dome with a boulder on it
        const g = scen.get(x, z), c = vary(gran[Math.floor(R() * gran.length)], R, 0.08), y0 = lo(ring(x, z, sz * 0.8)) - 0.3, a0 = R() * TAU, tops = [];
        const blk = (bx, by, bz, rx, ry, k) => { const rz = rx * (0.7 + R() * 0.3), fl = 0.5 + R() * 0.2; rock(g, bx, by + 0.4 * ry, bz, rx, ry, rz, R() * TAU, sh(c, k * (0.95 + R() * 0.1)), R, 0.22, fl); tops.push([bx, by + ry * (0.4 + fl) - 0.1, bz, Math.min(rx, rz)]); };
        if (kind === 0) for (let q = 0, m = 2 + (R() < 0.25 ? 1 : 0); q < m; q++) { const a = a0 + q / m * TAU, d = sz * 0.55, rx = sz * (0.6 + R() * 0.25); blk(x + Math.cos(a) * d, y0, z + Math.sin(a) * d, rx, rx * (0.75 + R() * 0.3), 0.92); }
        else if (kind === 1) blk(x, y0, z, sz * 0.8, sz * (1.3 + R() * 0.4), 0.92);
        else blk(x, y0, z, sz * 1.3, sz * 0.62, 0.92);
        for (let q = 0, m = kind === 1 && R() < 0.3 ? 2 : 1; q < m; q++) {   // blocks perched on the highest ones
          const t = tops.reduce((p, u) => u[1] > p[1] ? u : p), rx = t[3] * (0.6 + R() * 0.25), a = R() * TAU, d = t[3] * 0.25 * R();
          blk(t[0] + Math.cos(a) * d, t[1], t[2] + Math.sin(a) * d, rx, rx * (0.7 + R() * 0.35), 1.04); }
        for (let q = 0, m = 1 + Math.floor(R() * 2); q < m; q++) { const a = R() * TAU, d = sz * (1.3 + R() * 0.7), bx = x + Math.cos(a) * d, bz = z + Math.sin(a) * d, r = 0.25 + R() * 0.3 * sz;   // scree
          if (pkNear(bx, bz).dd < r * 1.6 + 1.5) continue; peb(g, bx, gy(bx, bz), bz, r * 1.3, sh(c, 0.9 + R() * 0.15)); } };
      const put = (s, side, v0, v1, z0, z1) => { for (let tries = 0; tries < 12; tries++) {   // one tor near road s on 'side', v0-v1 beyond the barrier, sz0-sz1 across (a few tries round the spot)
        const sz = z0 + R() * (z1 - z0), e = sz * 1.45, [x, z] = fr(s + (R() - 0.5) * 8, side).at(0, v0 + R() * (v1 - v0) + e);   // (e: how far its blocks spread)
        if (pkNear(x, z).dd < e + 1.5 || !free(ring(x, z, e), true) || tors.some(t => (t[0] - x) ** 2 + (t[1] - z) ** 2 < (t[2] + e + 1.5) ** 2) || pkSlope(x, z) > 0.7) continue;
        tor(x, z, sz, Math.floor(R() * 3)); tors.push([x, z, e]); ex(x, z, e + 0.8); info.tors++; return; } };
      for (let s = s0 - 30, k = 0; s < s0 + 112; s += 8 + R() * 4, k++) { const sd = k % 2 ? 1 : -1;   // both sides, staggered: a row right beyond the barrier (the chase camera's edges),
        put(s, sd, 1.6, 2.6, 1.4, 2.1); put(s + 5, -sd, 3.5, 9, 2.2, 3.3); if (k % 4 === 0) put(s + 3, sd, 11, 28, 3, 4.5); }   // bigger ones behind them (the upper part of the view), the biggest farther out
    }

    /* ---- the timing & scoring tower just past the finish line, left of the road: three storeys, the top one
       the glazed control room with a balcony towards the road (officials watching the line), "TIMING & SCORING" on the fascia, the big results screen facing the
       arriving cars; the block turned a little towards the road ---- */
    {
      const side = -1, th = 0.5, L = 6.2, D = 4.4, bw = 1.3;
      let tw = null;
      for (const [sa, sb] of [[14, 26], [4, 13.5]]) for (let vc = 3.5; vc <= 9 && !tw; vc += 0.25) for (let s = sFin + sa; s <= sFin + sb && !tw; s += 0.5) {   // (the nearest the road that fits: in view of the chase camera; else just past the finish gantry, when the Visitor Center's monument stands in the first spot)
        const F = fr(s, side), [cx, cz] = F.at(0, vc), e1 = F.dir(PI + th), e2 = F.dir(1.5 * PI + th), P = (a, b) => [cx + e1[0] * a + e2[0] * b, cz + e1[1] * a + e2[1] * b], pts = [], pb = [];
        for (const a of [-L / 2, 0, L / 2]) { for (const b of [-D / 2, 0, D / 2]) pts.push(P(a, b)); pb.push(P(a, D / 2 + bw + 0.1)); }
        // (the walls on the ground clear of the road and of the buildings, the block below culls anyone inside; the balcony, 6 m up, only reaches out over the verge beyond the barrier)
        if (!pts.every(([x, z]) => pkNear(x, z).dd >= 1.5 && !hard(x, z)) || !pb.every(([x, z]) => pkNear(x, z).dd >= 0.3 && !hard(x, z)) || hi(pts) - lo(pts) > 1.6) continue;
        tw = { P, e1, e2, cx, cz, y0: hi(pts) + 0.12, yl: lo(pts), s, vc };
      }
      if (tw) {
        const { P, e1, e2, y0, yl } = tw, g = scen.get(tw.cx, tw.cz), ro = Math.atan2(e1[1], e1[0]), B = (a, b, y, sa, sy, sb, col, top) => { const [x, z] = P(a, b); box(g, x, y, z, sa, sy, sb, ro, col, top, true); };
        const wht = [0.9, 0.9, 0.88], grey = [0.66, 0.66, 0.65], glass = [0.13, 0.16, 0.2], glassB = [0.17, 0.24, 0.3], rail = [0.55, 0.66, 0.72], red = [0.84, 0.12, 0.1];
        B(0, 0, yl - 0.3, L + 0.5, y0 - yl + 0.3, D + 0.5, [0.55, 0.54, 0.52], [0.62, 0.61, 0.59]);   // plinth
        B(0, 0, y0, L, 3.0, D, grey, grey); B(L / 2 + 0.02, -D / 2 + 1.0, y0, 0.06, 2.2, 1.1, [0.24, 0.27, 0.31]);   // ground floor, its door
        B(0, 0, y0 + 3, L, 3.0, D, wht, wht); B(0, 0, y0 + 3.9, L + 0.05, 1.2, D + 0.05, glass);   // first floor, a band of windows round it
        B(0, 0, y0 + 5.95, L + 0.3, 0.2, D + 0.3, wht, wht);
        B(0, 0, y0 + 6.15, L + 0.2, 2.6, D + 0.2, glassB);   // the control room: glass all round, white corner posts and mullions
        for (const a of [-1, 1]) for (const b of [-1, 1]) B(a * (L / 2 + 0.05), b * (D / 2 + 0.05), y0 + 6.15, 0.2, 2.6, 0.2, wht);
        for (let q = 1; q < 4; q++) for (const b of [-1, 1]) B(-L / 2 + q * L / 4, b * (D / 2 + 0.11), y0 + 6.15, 0.08, 2.6, 0.04, wht);
        for (let q = 1; q < 3; q++) B(-L / 2 - 0.11, -D / 2 + q * D / 3, y0 + 6.15, 0.04, 2.6, 0.08, wht);
        if (PK_REDKO) {   // (demo, round 2: frames that stand out of the lit panes, on the front too, and a solid parapet under them: at night the room was one white slab)
          for (let q = 1; q < 4; q++) for (const b of [-1, 1]) B(-L / 2 + q * L / 4, b * (D / 2 + 0.14), y0 + 6.15, 0.14, 2.6, 0.2, wht);
          for (let q = 1; q < 3; q++) for (const f of [-1, 1]) B(f * (L / 2 + 0.14), -D / 2 + q * D / 3, y0 + 6.15, 0.2, 2.6, 0.14, wht);
          for (const b of [-1, 1]) B(0, b * (D / 2 + 0.14), y0 + 6.15, L + 0.4, 0.75, 0.2, wht);
          for (const f of [-1, 1]) B(f * (L / 2 + 0.14), 0, y0 + 6.15, 0.2, 0.75, D + 0.2, wht);
        }
        B(0, 0, y0 + 8.65, L + 0.92, 0.12, D + 0.92, red); B(0, 0, y0 + 8.75, L + 0.9, 0.9, D + 0.9, wht, [0.72, 0.72, 0.7]);   // the roof: a red line under a deep white fascia
        B(-1.5, -1.0, y0 + 9.65, 1.6, 0.7, 1.2, [0.8, 0.8, 0.79], [0.86, 0.86, 0.85]);   // plant, antennas
        for (const [a, b, h] of [[2.1, -1.5, 3.4], [2.5, 1.3, 2.4]]) B(a, b, y0 + 9.65, 0.07, h, 0.07, [0.45, 0.45, 0.47]);
        // the balcony towards the road: deck, a glass railing, two struts under it; officials watching the line
        const bb = D / 2 + 0.1 + bw / 2;
        B(0, bb, y0 + 5.95, L, 0.2, bw + 0.2, wht, [0.6, 0.58, 0.55]); B(0, bb + bw / 2, y0 + 6.15, L, 1.0, 0.05, rail); B(0, bb + bw / 2, y0 + 7.12, L + 0.06, 0.07, 0.1, wht);
        for (const a of [-1, 1]) { B(a * L / 2, bb, y0 + 6.15, 0.05, 1.0, bw, rail); B(a * L / 2, bb, y0 + 7.12, 0.1, 0.07, bw, wht);
          const [x0, z0] = P(a * (L / 2 - 0.4), D / 2), [x1, z1] = P(a * (L / 2 - 0.4), D / 2 + bw); rod(g, [x0, y0 + 4.3, z0], [x1, y0 + 5.95, z1], 0.14, wht); }
        { const fx = e2[0] * 0.85 + e1[0] * 0.53, fz = e2[1] * 0.85 + e1[1] * 0.53;
          for (const [a, col] of [[-1.9, [0.95, 0.95, 0.94]], [-0.2, [0.98, 0.52, 0.1]], [1.7, [0.14, 0.2, 0.38]]]) { const [x, z] = P(a, bb + 0.1); crowdPut(CR, x, y0 + 6.15, z, fx, fz, { col, flag: 0 }, 1); } }
        // the results screen on the front (the face towards the arriving cars), in a black frame; the name on the fascia (front and road side)
        B(L / 2 + 0.14, 0, y0 + 3.1, 0.24, 2.5, D + 0.2, [0.08, 0.08, 0.09]);
        { const [x, z] = P(L / 2 + 0.27, 0); tq(x, y0 + 3.3, z, e1[0], e1[1], D - 0.2, (D - 0.2) / 2, ins(AT.screen), 0, 0); }
        { const [x, z] = P(L / 2 + 0.46, 0); tq(x, y0 + 8.88, z, e1[0], e1[1], D + 0.5, 0.64, ins(AT.fascia), 0, 0); }
        { const [x, z] = P(0, D / 2 + 0.46); tq(x, y0 + 8.88, z, e2[0], e2[1], L + 0.6, 0.64, ins(AT.fascia), 0, 0); }
        ex(tw.cx, tw.cz, Math.hypot(L, D) / 2 + 1.5); CR.block(tw.cx, tw.cz, L + 0.5, D + 0.5, ro); info.tower = [Math.round(tw.s), tw.vc];   // (nobody inside it)
      }
    }

    /* ---- the winners' podium on the summit, where the portrait chase camera looks once the car has stopped past the line (the game brakes it straight on, ~46 m):
       in the upper part of that view, beside the last metres of the road, clear of the cog railway, the car park and the crowds, on a stage where the ground slopes;
       three steps with their numbers, the backdrop "UP TO THE SUMMIT" between two chequered flags, a red carpet, the three winners on the steps, officials
       beside them, photographers and fans in front; facing the stopped car (or turned towards the road where that fits better) ---- */
    {
      const iF = T.idx(sFin), hx = T.tx[iF], hz = T.tz[iF], nx = -hz, nz = hx, ax = T.px[iF] + hx * 46, az = T.pz[iF] + hz * 46, pE = K.padE;
      const park = excl.find(e => e.x === pE.x && e.z === pE.z), C = [];   // (the car park's own wide circle: the podium may stand inside it, clear of the pad itself)
      for (let d = 22; d <= 72; d += 1.5) for (let o = -24; o <= 30; o += 1.5) for (let t = 0; t <= 3; t++) C.push([d, o, t, Math.abs(o - 3) * 1.2 + Math.abs(d - 42) * 0.5 + t * 2.5]);
      C.sort((p, q) => p[3] - q[3]);   // (d ahead of the stopped car, o to its right: nearest the upper middle of its view first; t: turned from the car towards the road)
      const ok = (x, z) => pkNear(x, z).dd >= 1.5 && !hard(x, z, park);
      let pd = null;
      for (const [d, o, t] of C) {
        const cx = ax + hx * d + nx * o, cz = az + hz * d + nz * o, n = pkNear(cx, cz); if (n.i < 0 || n.dd < 3 || Math.hypot(cx - pE.x, cz - pE.z) < pE.r + 5) continue;
        const sg = n.lat > 0 ? 1 : -1, l = Math.hypot(ax - cx, az - cz), k = t / 3, fx = (ax - cx) / l * (1 - k) - T.nx[n.i] * sg * k, fz = (az - cz) / l * (1 - k) - T.nz[n.i] * sg * k, fl = Math.hypot(fx, fz) || 1;
        const f = [fx / fl, fz / fl], r = [f[1], -f[0]], P = (a, b) => [cx + f[0] * a + r[0] * b, cz + f[1] * a + r[1] * b], pts = [P(3.8, -1.3), P(3.8, 1.3)];
        for (const a of [1.3, 0, -2.4]) for (const b of [-5, -2.5, 0, 2.5, 5]) pts.push(P(a, b));
        const st = [P(1.3, -5.2), P(1.3, 5.2), P(-2.5, -5.2), P(-2.5, 5.2), P(0, 0)], l0 = lo(st), h0 = hi(st);
        if (free(pts, false, park) && h0 - l0 < 1.4 && hi(pts) - lo(pts) < 2.2) { pd = { cx, cz, P, f, y: h0 - l0 > 0.25 ? h0 + 0.12 : l0, yl: l0 }; break; }
      }
      if (pd) {
        const { P, y, f } = pd, g = scen.get(pd.cx, pd.cz), ro = Math.atan2(f[1], f[0]), B = (a, b, yb, sa, sy, sb, col, top) => { const [x, z] = P(a, b); box(g, x, yb, z, sa, sy, sb, ro, col, top, true); };
        const blu = [0.1, 0.2, 0.45], wht = [0.95, 0.95, 0.93], steps = [[0, 1.05, 0], [-1.65, 0.72, 1], [1.65, 0.48, 2]];   // (across, height, place): the winner in the middle, second on the audience's left
        if (y > pd.yl) B(-0.6, 0, pd.yl - 0.3, 3.8, y - pd.yl + 0.3, 10.4, [0.12, 0.15, 0.28], [0.46, 0.46, 0.48]);   // a stage where the ground slopes: a blue skirt, grey boards
        for (const [b, h] of steps) B(0, b, y - 0.1, 1.65, h + 0.1, 1.62, blu, wht);
        for (const [b, h, k] of steps) { const [x, z] = P(0.84, b); tq(x, y + h - 0.46, z, f[0], f[1], 0.64, 0.4, cell(37 + k), 0, 0); }
        { const c = [0.6, 0.07, 0.1], Q = (a, b) => { const [x, z] = P(a, b); return [x, a < 1.3 ? y + 0.035 : gy(x, z) + 0.05, z]; };   // the carpet, from the steps down the stage and out over the ground
          g.quadUp(Q(0.83, -2.6), Q(0.83, 2.6), Q(1.25, 2.4), Q(1.25, -2.4), [c, c, c, c]); g.quadUp(Q(1.35, -2.4), Q(1.35, 2.4), Q(3.8, 1.3), Q(3.8, -1.3), [c, c, c, c]); }
        for (const b of [-3.75, 3.75]) B(-1.62, b, y - 0.2, 0.3, 4.45, 0.3, [0.62, 0.63, 0.66]);   // the backdrop on its truss posts
        B(-1.62, 0, y + 0.4, 0.1, 3.75, 7.5, [0.1, 0.12, 0.18]);
        { const [x, z] = P(-1.55, 0); tq(x, y + 0.48, z, f[0], f[1], 7.2, 3.6, ins(AT.back), 0, 0); }
        for (const b of [-4.7, 4.7]) { const [x, z] = P(-1.3, b); cyl(g, x, y - 0.2, z, 0.05, 5.6, 5, [0.85, 0.85, 0.88]);   // chequered flags, flying out to the sides
          const sg = Math.sign(b), [qx, qz] = P(-1.3, b + sg * 0.05), K0 = [0.08, 0.08, 0.08], W0 = [0.96, 0.96, 0.96]; (K.out.pkFl || (K.out.pkFl = [])).push([qx, y + 5.25, qz, Math.atan2(-f[0] * sg, f[1] * sg), [[W0, K0, W0, K0], [K0, W0, K0, W0], [W0, K0, W0, K0]], 1.2, 0.9]); }   // (pkAmbient's waving flags)
        for (const [b, h, k] of steps) { const [x, z] = P(0.05, b); crowdPut(CR, x, y + h, z, f[0], f[1], { col: [[0.86, 0.12, 0.1], [0.15, 0.35, 0.8], [0.95, 0.95, 0.95]][k], flag: 0 }, 1); }   // the winners in their race suits
        for (const [a, b] of [[0.7, -3.3], [0.5, 3.4]]) { const [x, z] = P(a, b); crowdPut(CR, x, y, z, f[0], f[1], { col: [0.12, 0.13, 0.16], flag: 0 }, 1); }   // officials
        for (const [a, b] of [[3.2, -2.4], [3.6, 0.2], [3.3, 2.6], [4.5, -1.1], [4.7, 1.4], [2.6, -4.2], [2.7, 4.3]]) { const [x, z] = P(a, b), [px, pz] = P(0, b * 0.3); if (ok(x, z)) crowdPut(CR, x, gy(x, z), z, px - x, pz - z, {}, 1); }   // photographers and fans
        ex(pd.cx, pd.cz, 6.5); info.podium = where(pd.cx, pd.cz);
      }
    }

    /* ---- the text: one canvas atlas (1024 x 1024), one mesh ---- */
    const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const c2 = cv.getContext('2d'), cream = '#efe3c6', GEO = 'px Georgia, "Times New Roman", serif';
    const txt = (s, x, y, px, col, w, font) => { c2.fillStyle = col; c2.font = font || '900 ' + px + 'px Arial, sans-serif'; c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.fillText(s, x, y, w); };
    const rect = (x, y, w, h, col) => { c2.fillStyle = col; c2.fillRect(x, y, w, h); };
    const poly = (pts, col) => { c2.fillStyle = col; c2.beginPath(); pts.forEach(([a, b], k) => k ? c2.lineTo(a, b) : c2.moveTo(a, b)); c2.closePath(); c2.fill(); };
    TN.forEach((t, k) => { const x0 = (k % 8) * 128, y0 = Math.floor(k / 8) * 80, dl = t.dir < 0;   // turn boards: black edge, white face, the number, a red arrow (drawn for a right turn, mirrored for a left one)
      rect(x0, y0, 128, 80, '#16171a'); rect(x0 + 5, y0 + 5, 118, 70, '#f5f4ef'); txt(String(t.n), x0 + (dl ? 81 : 47), y0 + 43, 54, '#101114', 80);
      c2.save(); c2.translate(x0 + (dl ? 27 : 101), y0 + 40); if (dl) c2.scale(-1, 1); c2.strokeStyle = '#d42219'; c2.lineWidth = 8; c2.lineJoin = 'round'; c2.beginPath();
      if (t.sev >= 3) { c2.moveTo(-9, 27); c2.lineTo(-9, -9); c2.arc(0, -9, 9, PI, 0); c2.lineTo(9, 3); c2.stroke(); poly([[0, 3], [18, 3], [9, 21]], '#d42219'); }   // round a U
      else { c2.moveTo(-8, 27); c2.lineTo(-8, -2); c2.quadraticCurveTo(-8, -14, 4, -14); c2.stroke(); poly([[3, -26], [19, -14], [3, -2]], '#d42219'); }
      c2.restore(); });
    ['1', '2', '3'].forEach((n, k) => { const q = 37 + k, x0 = (q % 8) * 128, y0 = Math.floor(q / 8) * 80; rect(x0, y0, 128, 80, '#0f2a60'); rect(x0 + 4, y0 + 4, 120, 72, '#1a4390'); txt(n, x0 + 64, y0 + 43, 66, ['#f2c230', '#dfe3e8', '#d58a48'][k], 100); });   // the podium's step numbers
    const plank = (x0, y0, w, h, col) => { rect(x0, y0, w, h, col); c2.strokeStyle = 'rgba(0,0,0,0.13)'; c2.lineWidth = 2;   // wood with a little grain (as pkLandmarks)
      for (let k = 0; k < 10; k++) { const y = y0 + R() * h; c2.beginPath(); c2.moveTo(x0, y); c2.bezierCurveTo(x0 + w * 0.3, y + (R() - 0.5) * 8, x0 + w * 0.7, y + (R() - 0.5) * 8, x0 + w, y + (R() - 0.5) * 6); c2.stroke(); } };
    const ft = (m) => String(Math.round(m * 3.28084)).replace(/\B(?=(\d{3})+(?!\d))/g, ','), alt = (d) => Math.round(T.altAt ? T.altAt(T.hy[T.idx(S0 + d)]) : 0);
    const brown = (r, name, d) => { const [x0, y0] = r, a = alt(d); plank(x0, y0, 512, 128, '#5b3b21'); c2.strokeStyle = cream; c2.lineWidth = 5; c2.strokeRect(x0 + 8, y0 + 8, 496, 112);
      txt(name, x0 + 256, y0 + 51, 46, cream, 470, '700 46' + GEO); txt('ELEV. ' + ft(a) + ' FT  ·  ' + a + ' m', x0 + 256, y0 + 97, 24, cream, 430, '700 24' + GEO); };
    brown(AT.eng, "ENGINEER'S CORNER", 578); brown(AT.brown, 'BROWN BUSH CORNER', 1720); brown(AT.cove, 'COVE CREEK', 3564);
    { const [x0, y0] = AT.fascia; rect(x0, y0, 512, 48, '#14306a'); rect(x0, y0 + 41, 512, 7, '#d8261e'); txt('TIMING & SCORING', x0 + 256, y0 + 21, 32, '#fff', 490); }
    { const [x0, y0] = AT.screen; rect(x0, y0, 512, 256, '#050607'); rect(x0, y0, 512, 46, '#1a1c21'); txt('RESULTS', x0 + 256, y0 + 24, 30, '#ffb61e', 470);   // the results screen: LED yellow on black
      txt('1', x0 + 64, y0 + 116, 104, '#ffd426', 90); txt('YOU', x0 + 292, y0 + 116, 104, '#ffd426', 330); rect(x0 + 18, y0 + 176, 476, 3, '#ffb61e');
      txt((T.def.alt ? T.def.alt[1] : 4301) + ' m', x0 + 132, y0 + 216, 36, '#79e2ff', 220); txt('07:42', x0 + 390, y0 + 216, 40, '#f4f4f4', 200);
      c2.fillStyle = 'rgba(0,0,0,0.4)'; for (let y = y0 + 46; y < y0 + 256; y += 4) c2.fillRect(x0, y, 512, 1); for (let x = x0; x < x0 + 512; x += 4) c2.fillRect(x, y0 + 46, 1, 210); }
    { const [x0, y0] = AT.back, gr = c2.createLinearGradient(0, y0, 0, y0 + 256); gr.addColorStop(0, '#2a67b8'); gr.addColorStop(1, '#0f2b5e'); c2.fillStyle = gr; c2.fillRect(x0, y0, 512, 256);   // the podium's backdrop
      poly([[x0, y0 + 196], [x0, y0 + 176], [x0 + 110, y0 + 118], [x0 + 172, y0 + 146], [x0 + 256, y0 + 84], [x0 + 332, y0 + 138], [x0 + 402, y0 + 110], [x0 + 512, y0 + 170], [x0 + 512, y0 + 196]], 'rgba(255,255,255,0.2)');   // the peak
      txt('UP TO THE', x0 + 256, y0 + 50, 46, '#fff', 430, 'italic 900 46px Arial, sans-serif'); txt('SUMMIT', x0 + 256, y0 + 118, 88, '#fff', 470, 'italic 900 88px Arial, sans-serif');   // (generic: no event's name or slogan)
      rect(x0, y0 + 196, 512, 60, '#f2f2f0'); [['COLORADO', '#e02a1f'], ['4301 m', '#13306b'], ['ROCKY MOUNTAINS', '#1b2f6e'], ['14,115 FT', '#4a2c1a']].forEach(([n, col], k) => txt(n, x0 + 64 + k * 128, y0 + 226, n.length > 12 ? 19 : 22, col, 116)); }   // (fictional sponsors, as the banners)
    const tx = new THREE.CanvasTexture(cv); tx.anisotropy = 4; K.out.ownTex.push(tx);
    tb.addTo(new THREE.MeshLambertMaterial({ map: tx }));
  }

  /* ---- wildlife above the treeline: yellow-bellied marmots on the boulders, a band of bighorn sheep on the slopes
     (own random stream; pkWildlifeUpdate runs every frame when out.dyn.pkLife is set) ---- */
  function pkWildlife(K) {
    const R = rng(9671), { scen, excl, excluded, sFin } = K, gy = pkGround, PI = Math.PI;
    const mix = (a, b, f) => { f = clamp(f, 0, 1); return [a[0] + (b[0] - a[0]) * f, a[1] + (b[1] - a[1]) * f, a[2] + (b[2] - a[2]) * f]; };
    /* the animals: one instanced mesh per species, posed in the vertex shader. Model space: +x forward, y up, the feet on y = 0; every part is a GB of its own with
       the joint it turns about (attribute aPart: part, joint x, joint y). Per instance aPose: x head yaw, y head pitch (both about the head's joint), z the legs'
       swing (parts 2 and 3 in opposite phase; a marmot's torso is part 2: how far it rears up, the head riding on it), w the horns (4: a ram's curls, scaled
       by w; 5: a ewe's short horns, shown when w = 0) */
    const egg = (g, c, r, pit, n, m, col) => {   // smooth ellipsoid along its own x axis pitched by pit, n around, m bands pole to pole; col(u, v): the colour at a point of the unit sphere (u forward, v up)
      const cp = Math.cos(pit), sp = Math.sin(pit), V = [];
      for (let j = 0; j <= m; j++) { const th = j / m * PI, row = [];
        for (let k = 0; k < (j === 0 || j === m ? 1 : n); k++) { const ph = k / n * TAU, u = Math.cos(th), v = Math.sin(th) * Math.cos(ph), w = Math.sin(th) * Math.sin(ph), x = u * r[0], y = v * r[1], a = u / r[0], b = v / r[1], d = w / r[2], l = Math.hypot(a, b, d) || 1;
          row.push({ p: [c[0] + x * cp - y * sp, c[1] + x * sp + y * cp, c[2] + w * r[2]], n: [(a * cp - b * sp) / l, (a * sp + b * cp) / l, d / l], c: col(u, v) }); }
        V.push(row); }
      const tri = (a, b, d) => g.triON(a.p, b.p, d.p, a.n, b.n, d.n, c, a.c, b.c, d.c);
      for (let j = 0; j < m; j++) { const A = V[j], B = V[j + 1];
        for (let k = 0; k < n; k++) { const k1 = (k + 1) % n; if (A.length === 1) tri(A[0], B[k], B[k1]); else if (B.length === 1) tri(A[k], A[k1], B[0]); else { tri(A[k], A[k1], B[k1]); tri(A[k], B[k1], B[k]); } } }
    };
    const tube = (g, pts, rad, n, col) => {   // tapered tube through pts (n sides, radius rad[k], colour col(k)); a zero radius ends it in a point. The rings lie across the path, one side along z
      const rg = pts.map((p, k) => { const q = pts[Math.min(k + 1, pts.length - 1)], o = pts[Math.max(k - 1, 0)]; let tx = q[0] - o[0], ty = q[1] - o[1], tz = q[2] - o[2]; const tl = Math.hypot(tx, ty, tz) || 1; tx /= tl; ty /= tl; tz /= tl;
        const ul = Math.hypot(tx, ty) || 1, ux = ty / ul, uy = -tx / ul, vx = tz * tx / ul, vy = tz * ty / ul, vz = -(tx * tx + ty * ty) / ul, out = [];
        for (let j = 0; j < n; j++) { const a = j / n * TAU, c = Math.cos(a), s = Math.sin(a), nx = ux * c + vx * s, ny = uy * c + vy * s, nz = vz * s; out.push({ p: [p[0] + nx * rad[k], p[1] + ny * rad[k], p[2] + nz * rad[k]], n: [nx, ny, nz] }); }
        out.t = [tx, ty, tz]; return out; });
      for (let k = 1; k < pts.length; k++) { const A = rg[k - 1], B = rg[k], ca = col(k - 1), cb = col(k), inn = [(pts[k - 1][0] + pts[k][0]) / 2, (pts[k - 1][1] + pts[k][1]) / 2, (pts[k - 1][2] + pts[k][2]) / 2];
        for (let j = 0; j < n; j++) { const a = A[j], b = A[(j + 1) % n], c = B[(j + 1) % n], d = B[j];
          if (rad[k] > 0) { g.triON(a.p, b.p, c.p, a.n, b.n, c.n, inn, ca, ca, cb); g.triON(a.p, c.p, d.p, a.n, c.n, d.n, inn, ca, cb, cb); } else g.triON(a.p, b.p, pts[k], a.n, b.n, B.t, inn, ca, ca, cb); } }
    };
    const VS = 'attribute vec3 aPart;\nattribute vec4 aPose;\nuniform vec3 uHip;\nuniform vec3 uHead;\n' +
      'vec3 lfR(vec3 p, vec2 o, float yw, float pt) { p.xy -= o; float c = cos(yw), s = sin(yw); p.xz = vec2(c * p.x + s * p.z, c * p.z - s * p.x); c = cos(pt); s = sin(pt); p.xy = vec2(c * p.x - s * p.y, s * p.x + c * p.y); p.xy += o; return p; }\n' +
      'vec3 lfPose(vec3 p, float q) { float k = aPart.x; if (k < 0.5) return p;\n  if (k > 1.5 && k < 3.5) return lfR(p, aPart.yz * q, 0.0, k < 2.5 ? aPose.z : -aPose.z);\n' +
      '  if (k > 3.5 && q > 0.5) p = uHead + (p - uHead) * (k < 4.5 ? max(aPose.w, 0.0) : 1.0 - step(0.001, abs(aPose.w)));\n' +
      '  p = lfR(p, aPart.yz * q, aPose.x, aPose.y); if (uHip.z > 0.5) p = lfR(p, uHip.xy * q, 0.0, aPose.z); return p; }\n';
    const mesh = (list, cap, hip, head, name) => {   // [[GB, part, joint x, joint y]] -> the instanced mesh (cap instances; count and visibility set by pkWildlifeUpdate), its shadow posed the same way
      let nv = 0; for (const [g] of list) nv += g.P.length / 3;
      const P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), J = new Float32Array(nv * 3); let o = 0;
      for (const [g, k, jx, jy] of list) { P.set(g.P, o * 3); N.set(g.N, o * 3); C.set(g.C, o * 3); const n = g.P.length / 3; for (let q = o; q < o + n; q++) { J[q * 3] = k; J[q * 3 + 1] = jx; J[q * 3 + 2] = jy; } o += n; }
      const G = new THREE.BufferGeometry(), ap = new THREE.InstancedBufferAttribute(new Float32Array(cap * 4), 4); ap.setUsage(THREE.DynamicDrawUsage);
      G.setAttribute('position', new THREE.BufferAttribute(P, 3)); G.setAttribute('normal', new THREE.BufferAttribute(N, 3)); G.setAttribute('color', new THREE.BufferAttribute(C, 3)); G.setAttribute('aPart', new THREE.BufferAttribute(J, 3)); G.setAttribute('aPose', ap); G.computeBoundingSphere();
      const U = { uHip: { value: new THREE.Vector3(hip[0], hip[1], hip[2]) }, uHead: { value: new THREE.Vector3(head[0], head[1], head[2]) } };
      const hook = (m, key) => { m.onBeforeCompile = (sh) => { Object.assign(sh.uniforms, U); sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\n' + VS)
        .replace('#include <beginnormal_vertex>', '#include <beginnormal_vertex>\n\tobjectNormal = lfPose(objectNormal, 0.0);').replace('#include <begin_vertex>', 'vec3 transformed = lfPose(vec3(position), 1.0);'); }; m.customProgramCacheKey = () => key; return m; };
      const mat = hook(new THREE.MeshLambertMaterial({ vertexColors: true }), 'pkLife'), dm = hook(new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking }), 'pkLifeD');
      mat.addEventListener('dispose', () => dm.dispose());   // (the world's teardown frees the mesh's own material only)
      const im = new THREE.InstancedMesh(G, mat, cap); im.instanceMatrix.setUsage(THREE.DynamicDrawUsage); im.customDepthMaterial = dm;
      im.count = 0; im.visible = false; im.frustumCulled = false; im.matrixAutoUpdate = false; im.castShadow = im.receiveShadow = true; im.name = name; K.root.add(im); return im;
    };

    // yellow-bellied marmot, life size (drawn MS = 2.2x: a real one is a few pixels in the high cameras): grizzled dark brown back, yellow-orange belly and chest,
    // a dark cap, a pale muzzle. 0: haunches and tail, 2: torso and forepaws (rears up about the hip: the sentinel's upright pose), 1: the head (on the torso)
    const MS = 2.2, mBack = [0.3, 0.23, 0.17], mDark = [0.22, 0.17, 0.13], mBelly = [0.95, 0.7, 0.28], mBuff = [0.7, 0.53, 0.33], mCap = [0.23, 0.18, 0.14], mMuz = [0.8, 0.76, 0.69], mPaw = [0.22, 0.17, 0.13];
    const mParts = [[new GB(), 0, 0, 0], [new GB(), 2, -0.1, 0.1], [new GB(), 1, 0.2, 0.15]];
    egg(mParts[0][0], [-0.1, 0.125, 0], [0.155, 0.125, 0.15], 0, 5, 3, (u, v) => mix(mBelly, mBack, v * 1.4 + 0.6));
    tube(mParts[0][0], [[-0.2, 0.14, 0], [-0.37, 0.07, 0]], [0.05, 0], 3, (k) => k ? mDark : mBack);
    egg(mParts[1][0], [0.07, 0.13, 0], [0.16, 0.115, 0.13], 0, 5, 3, (u, v) => mix(mBelly, mBack, v * 1.6 + 0.5));
    egg(mParts[1][0], [0.17, 0.04, 0], [0.055, 0.04, 0.09], 0, 4, 2, () => mPaw);
    egg(mParts[2][0], [0.27, 0.16, 0], [0.085, 0.072, 0.08], 0, 5, 3, (u, v) => u > 0.62 ? mMuz : v > 0.25 ? mCap : mBuff);
    // Rocky Mountain bighorn, ram size (ewes and lambs smaller): brown coat, white rump patch, belly and muzzle, dark hooves; the ram's heavy curls, the ewe's
    // short horns. 0: body and tail, 1: neck and head, 2 / 3: the legs (diagonal pairs), 4 / 5: the horns
    const sCoat = [0.47, 0.37, 0.27], sDark = [0.36, 0.28, 0.2], sWht = [0.9, 0.87, 0.8], sHorn = [0.8, 0.7, 0.52], sHornT = [0.6, 0.51, 0.37], sHoof = [0.15, 0.12, 0.1], JN = [0.52, 0.7];
    const sParts = [[new GB(), 0, 0, 0], [new GB(), 1, JN[0], JN[1]]];
    egg(sParts[0][0], [0, 0.74, 0], [0.66, 0.32, 0.29], 0, 6, 4, (u, v) => u < -0.6 && v < 0.5 ? sWht : v < -0.6 ? mix(sCoat, sWht, 0.7) : mix(sCoat, sDark, (u - 0.2) * 1.5));
    tube(sParts[0][0], [[-0.6, 0.88, 0], [-0.72, 0.7, 0]], [0.055, 0], 3, () => sDark);
    egg(sParts[1][0], [0.68, 0.9, 0], [0.25, 0.16, 0.15], 0.8, 5, 3, (u, v) => v < -0.5 ? mix(sDark, sWht, 0.45) : sDark);
    egg(sParts[1][0], [0.9, 1.1, 0], [0.2, 0.11, 0.095], -0.5, 5, 3, (u) => u > 0.55 ? sWht : mix(sCoat, sDark, 0.3));
    for (const [x, z, k] of [[0.42, 0.15, 2], [-0.44, -0.15, 2], [0.42, -0.15, 3], [-0.44, 0.15, 3]]) { const g = new GB(); tube(g, [[x, 0.6, z], [x, 0, z]], [0.085, 0.048], 4, (q) => q ? sHoof : sCoat); sParts.push([g, k, x, 0.6]); }
    for (const sd of [-1, 1]) { const pts = [], rad = []; for (let k = 0; k <= 5; k++) { const f = k / 5, a = PI / 2 + f * 1.6 * PI, r = 0.19 * (1 - 0.35 * f); pts.push([0.78 + Math.cos(a) * r, 1.07 + Math.sin(a) * r, sd * (0.08 + 0.2 * f)]); rad.push(k === 5 ? 0 : 0.1 * (1 - 0.65 * f)); }
      const g = new GB(); tube(g, pts, rad, 3, (k) => mix(sHorn, sHornT, k / 5)); sParts.push([g, 4, JN[0], JN[1]]); }
    for (const sd of [-1, 1]) { const g = new GB(); tube(g, [[0.84, 1.18, sd * 0.05], [0.77, 1.29, sd * 0.07], [0.68, 1.33, sd * 0.085]], [0.032, 0.024, 0], 3, () => sHornT); sParts.push([g, 5, JN[0], JN[1]]); }

    const clear = (x, z, r, dd) => { for (let k = 0; k < 7; k++) { const a = k * TAU / 6, px = x + (k ? Math.cos(a) * r : 0), pz = z + (k ? Math.sin(a) * r : 0); if (pkNear(px, pz).dd < dd || excluded(px, pz)) return false; } return true; };   // a round footprint beyond the barriers, free
    const info = { cols: [], bands: [] };   // (where they went: for the tests and the screenshot tools)
    const busy = (s, r) => s > sFin - 110 || T.cpS.some(c => Math.abs(s - c) < 38) || T.corners.some(c => c.sev >= 3 && Math.abs(s - (c.i0 + c.i1) / 2 * T.ds) < r);   // (the checkpoints, the hairpins' crowds, the summit)

    /* bighorn bands (4-8: a ram or two, ewes, a lamb now and then) grazing on a slope beside the road: the spot within [sa, sb] with the best slope a few metres
       beyond the barrier; each sheep has two or three spots a slow step apart (it walks between them), each checked for its whole turning circle */
    const SS = 1.1, S = [], bands = [];   // (the sheep a little over life size: they read from the high cameras)
    const stand = (x, z, h, sc) => { const L = 1.05 * sc * SS; if (!clear(x, z, L, 2.2) || pkSlope(x, z) > 0.8) return null;   // -> the ground under the lowest hoof (the others sink a little), or null
      const c = Math.cos(h), s = Math.sin(h), a = 0.43 * sc * SS, b = 0.13 * sc * SS; let lo = 1e9, hi = -1e9;
      for (const [p, q] of [[a, b], [a, -b], [-a, b], [-a, -b]]) { const y = gy(x + c * p - s * q, z + s * p + c * q); lo = Math.min(lo, y); hi = Math.max(hi, y); }
      if (hi - lo > 0.28 * sc || S.some(o => o.st.some(p => (p[0] - x) ** 2 + (p[2] - z) ** 2 < 4))) return null;
      return lo - 0.03; };
    const band = (sa, sb) => {
      let best = null;
      for (let s = sa; s <= sb; s += 5) for (const side of [-1, 1]) for (const e of [3.5, 5, 7, 9, 12]) { if (busy(s, 34)) continue;
        const [x, z, i] = K.onSide(s, side, e), y = gy(x, z), sl = pkSlope(x, z), dh = y - T.hy[i]; if (sl > 0.7 || dh < -3 || dh > 10 || !clear(x, z, 1.5, 2.2)) continue;
        const sc = -Math.abs(sl - 0.3) - e * 0.04 - ((side > 0 ? T.br[i] : T.bl[i]) - 10.5) * 0.06 - Math.max(0, -dh) * 0.15 - Math.max(0, dh - 5) * 0.06; if (!best || sc > best.sc) best = { x, z, i, s, side, sc }; }
      if (!best) return;
      const n = 4 + Math.floor(R() * 5), i = best.i, tx = T.tx[i], tz = T.tz[i], ox = T.nx[i] * best.side, oz = T.nz[i] * best.side, b = { x: best.x, z: best.z, a0: S.length, a1: 0 };
      for (let k = 0, tries = 0; k < n && tries < 90; tries++) {
        const u = (R() - 0.5) * 16, v = (R() - 0.5) * 7, x = best.x + tx * u + ox * v, z = best.z + tz * u + oz * v, kind = k < (n > 5 ? 2 : 1) ? 0 : R() < 0.22 ? 2 : 1, sc = [1.1, 0.88, 0.56][kind];   // rams, ewes, lambs
        const gx = gy(x + 1, z) - gy(x - 1, z), gz = gy(x, z + 1) - gy(x, z - 1), h = (Math.hypot(gx, gz) > 0.15 ? Math.atan2(gx, -gz) + (R() < 0.5 ? PI : 0) : R() * TAU) + (R() - 0.5) * 0.8;   // across the slope
        const y = stand(x, z, h, sc); if (y === null) continue;
        const st = [[x, y, z, h]];
        for (let q = 0; q < 2; q++) { const p = st[st.length - 1], a = p[3] + (R() - 0.5) * 1.1, d = 0.9 + R() * 0.7, px = p[0] + Math.cos(a) * d, pz = p[2] + Math.sin(a) * d, py = stand(px, pz, a, sc); if (py === null) break; st.push([px, py, pz, a]); }
        S.push({ st, k: 0, nk: 0, x, y, z, h, sc: sc * SS, w: kind ? (kind === 1 ? 0 : -1) : k ? 0.8 : 1, hp: -1.6, hy: 0, lg: 0, md: 0, u: 0, D: 1, tS: 0, tn: 2 + R() * 9, ty: 0, ph: R() * TAU }); k++; }
      b.a1 = S.length; if (b.a1 === b.a0) return;
      let r = 0; for (let k = b.a0; k < b.a1; k++) for (const p of S[k].st) r = Math.max(r, Math.hypot(p[0] - b.x, p[2] - b.z));
      excl.push({ x: b.x, z: b.z, r: r + 5 }); bands.push(b); info.bands.push([Math.round(best.s), best.side, b.a1 - b.a0]);   // (a wide margin: the boulders placed later check their centres only)
    };
    band(3330, 3470);   // above the W's
    band(4050, 4210);   // Devil's Playground
    band(4980, 5090);   // below Boulder Park

    /* marmot colonies: a granite rock or two with a burrow under the big one's foot (a dark hole, a fan of dug-out soil), 2-11 m beyond the barrier; a sentinel
       sitting up on the top (or one lying there), sometimes a second one on the small rock or beside the hole, now and then a young one */
    const M = [], cols = [], graniteC = [[0.54, 0.44, 0.39], [0.48, 0.42, 0.39], [0.58, 0.48, 0.43]], holeC = [0.09, 0.07, 0.055], dirtC = [0.52, 0.41, 0.31];
    const colony = (s, x, z, i, side, rr, sl, yc) => {
      const ry = 0.5 + R() * 0.3 + sl * rr * 1.1, nm = R(), yng = R();   // (a wide sunning rock; taller on a slope: the top stays clear of the ground above it)
      let ym = yc; for (let k = 0; k < 6; k++) { const a = k * TAU / 6; ym = Math.min(ym, gy(x + Math.cos(a) * rr, z + Math.sin(a) * rr)); }
      const g = scen.get(x, z), col = vary(graniteC[Math.floor(R() * 3)], R, 0.1), yb = ym + (yc - ym) * 0.3 - 0.12, top = yb + ry;
      rock(g, x, yb + 0.4 * ry, z, rr, ry, rr * (0.72 + R() * 0.25), R() * TAU, col, R, 0.25);
      const ox = T.nx[i] * side, oz = T.nz[i] * side, ab = Math.atan2(oz, ox) + (R() - 0.5) * 1.8, bd = rr * 0.9 + 0.1, hx = x + Math.cos(ab) * bd, hz = z + Math.sin(ab) * bd, hy = gy(hx, hz);   // the burrow: on the far side
      const disc = (cx, cz, r, dy, c, n, el) => { const ps = []; for (let k = 0; k < n; k++) { const a = ab + k / n * TAU, rk = r * (1 + el * Math.cos(a - ab)), px = cx + Math.cos(a) * rk, pz = cz + Math.sin(a) * rk; ps.push([px, gy(px, pz) + dy, pz]); }
        const mid = [cx, gy(cx, cz) + dy, cz], gd = K.noShadow(cx, cz); for (let k = 0; k < n; k++) gd.triO(ps[k], ps[(k + 1) % n], mid, c, [cx, mid[1] - 5, cz]); };
      disc(hx + Math.cos(ab) * 0.36, hz + Math.sin(ab) * 0.36, 0.62, 0.03, vary(dirtC, R, 0.08), 7, 0.3); disc(hx, hz, 0.34, 0.05, holeC, 6, 0.15);
      const tops = [], n2 = R() < 0.4 ? 2 : 1;
      for (let k = 0; k < n2; k++) { const a = Math.atan2(oz, ox) + (k % 2 ? 1 : -1) * (0.9 + R() * 0.8), r2 = 0.3 + R() * 0.3, d = rr + r2 * 0.6, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d, py = gy(px, pz);   // (beside and behind the big one)
        if (Math.abs(Math.atan2(Math.sin(a - ab), Math.cos(a - ab))) < 0.75) continue;   // (not on the burrow)
        ico(g, px, py + r2 * 0.12, pz, r2, 0.72, vary(col, R, 0.1), R, 0.35); tops.push([px, py + r2 * 0.62, pz]); }
      const face = Math.atan2(-oz, -ox), c0 = M.length;   // (facing the road, give or take)
      const add = (px, py, pz, h, up, sc) => M.push({ x: px, y: py, z: pz, h, bx: hx, by: hy, bz: hz, up, sc, fl: 22 + R() * 8, ph: R() * TAU, st: 0, tS: 0, wt: 0, pk: 0,
        ax: px, ay: py, az: pz, ah: h, ra: up ? 1.3 : 0, hy: 0, hp: 0, sk: 0, ty: 0, tn: R() * 2, bob: 0, sit: 0, fx: px, fy: py, fz: pz });
      const beside = (sc, up) => { const a = ab + (R() < 0.5 ? 1 : -1) * (1 + R() * 0.7), px = hx + Math.cos(a) * 1, pz = hz + Math.sin(a) * 1; if (pkNear(px, pz).dd > 2) add(px, gy(px, pz), pz, face + (R() - 0.5) * 2, up, sc); };
      add(x, top, z, face + (R() - 0.5) * 1.8, R() < 0.62 ? 1 : 0, MS * (0.93 + R() * 0.14));
      if (nm < 0.4 && tops.length) { const p = tops[0]; add(p[0], p[1], p[2], face + (R() - 0.5) * 2.4, R() < 0.5 ? 1 : 0, MS * (0.88 + R() * 0.14)); }
      else if (nm < 0.58) beside(MS * (0.9 + R() * 0.12), 1);
      if (yng < 0.15) beside(MS * 0.62, R() < 0.5 ? 1 : 0);
      cols.push({ x, z, m0: c0, m1: M.length, on: false }); excl.push({ x, z, r: rr * 1.8 + 3 }); info.cols.push([Math.round(s), side, M.length - c0]);
    };
    const fits = (x, z, ox, oz, rr, rc, dd) => {   // the big rock's side towards the road (rr + 0.2) and the far side with the small rocks and the burrow (rc): beyond the barriers, free
      const a0 = Math.atan2(oz, ox); if (pkNear(x, z).dd < dd) return false;
      for (const u of [0, -3, 3, -6, 6]) if (excluded(x - oz * u, z + ox * u)) return false;   // (along the road too: the snow banks' circles are 8 m apart)
      for (let k = 0; k < 9; k++) { const a = a0 + (k < 4 ? PI + (k - 1.5) * 0.7 : (k - 6) * 0.8), d = k < 4 ? rr + 0.2 : rc, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (pkNear(px, pz).dd < dd || excluded(px, pz)) return false; }
      return true; };
    const site = (s, sd, e0) => {   // a colony near road s: the first spot that fits (the nearer barrier's side first: in view of the chase camera), then the other side and farther out
      const rr = 1.05 + R() * 0.45, rc = rr * 1.8 + 0.3, i0 = T.idx(s); if (Math.abs(T.bl[i0] - T.br[i0]) > 2) sd = T.br[i0] < T.bl[i0] ? 1 : -1;
      for (const [side, e] of [[sd, e0], [sd, e0 + 1.5], [sd, e0 + 3.5], [-sd, e0], [-sd, e0 + 2], [sd, e0 + 6], [-sd, e0 + 5]]) {
        const [x, z, i] = K.onSide(s, side, rr + 1.7 + e), yc = gy(x, z), sl = pkSlope(x, z), ox = T.nx[i] * side, oz = T.nz[i] * side;
        if (sl > 0.6 || yc < T.hy[i] - 4 || yc > T.hy[i] + 9 || !fits(x, z, ox, oz, rr, rc, 1.5)) continue;
        colony(s, x, z, i, side, rr, sl, yc); return; }
    };
    for (const [a, b, step, p] of [[3100, 3470, 34, 0.8], [3470, 4040, 95, 0.6], [4040, 4260, 30, 0.9], [4260, 5150, 100, 0.6], [5150, 5985, 30, 0.95], [5985, 6100, 55, 0.6]])   // the W's upper legs, Devil's Playground, Boulder Park
      for (let s = a; s < b; s += step) { const s1 = s + R() * step * 0.6, sd = R() < 0.5 ? -1 : 1, e = Math.pow(R(), 2.5) * 5; if (R() > p || busy(s1, 20)) continue; site(s1, sd, e); }

    const lf = { t: 0, r: rng(9679), aM: 70, aS: 75, M, cols, S, bands, info, mm: M.length ? mesh(mParts, M.length, [-0.1, 0.1, 1], [0, 0, 0], 'pkMarmots') : null, sm: S.length ? mesh(sParts, S.length, [0, 0, 0], [0.9, 1.1, 0], 'pkSheep') : null };
    lf.put = (im, k, x, y, z, h, s, a, b, c, d) => {   // instance k: at (x, y, z) facing h (model +x), scaled s, pose (a, b, c, d)
      const E = im.instanceMatrix.array, Q = im.geometry.attributes.aPose.array, o = k * 16, co = Math.cos(h) * s, si = Math.sin(h) * s;
      E[o] = co; E[o + 1] = 0; E[o + 2] = si; E[o + 3] = 0; E[o + 4] = 0; E[o + 5] = s; E[o + 6] = 0; E[o + 7] = 0; E[o + 8] = -si; E[o + 9] = 0; E[o + 10] = co; E[o + 11] = 0; E[o + 12] = x; E[o + 13] = y; E[o + 14] = z; E[o + 15] = 1;
      Q[k * 4] = a; Q[k * 4 + 1] = b; Q[k * 4 + 2] = c; Q[k * 4 + 3] = d; };
    lf.fin = (im, n) => { if (!im) return; im.count = n; im.visible = n > 0; if (!n) return;   // draw the first n (only those are sent to the GPU)
      const A = im.instanceMatrix, B = im.geometry.attributes.aPose; A.updateRange.offset = B.updateRange.offset = 0; A.updateRange.count = n * 16; B.updateRange.count = n * 4; A.needsUpdate = B.needsUpdate = true; };
    lf.home = (m) => { m.st = 0; m.tS = 0; m.ax = m.x; m.ay = m.y; m.az = m.z; m.ah = m.h; m.ra = m.up ? 1.3 : 0; m.sk = 0; m.hy = m.hp = 0; };
    K.out.dyn.pkLife = lf;
  }

  function pkWildlifeUpdate(lf, t, car) {
    const dt = clamp(t - lf.t, 0, 0.1); lf.t = t; if (!car) return;
    const cx = car.x, cz = car.z, r = lf.r, PI = Math.PI, M = lf.M, S = lf.S, ez = (v, g, k) => v + (g - v) * Math.min(1, dt * k), W = (a) => Math.atan2(Math.sin(a), Math.cos(a));
    /* marmots (only the colonies within 100 m are posed and drawn; a colony left behind goes back to its rocks): on the rock the sentinel sits up and looks
       about, now and then ducks; a lying one lifts its head, sits up now and then; everyone sits up and watches a car coming (70 m). Within ~25 m: drop, dash
       to the burrow, dive in; out again a few seconds after the car has gone (45 m): the head and shoulders first, a look round, then back up onto the rock */
    let n = 0;
    for (const c of lf.cols) {
      if ((c.x - cx) ** 2 + (c.z - cz) ** 2 > 10000) { if (c.on) { c.on = false; for (let k = c.m0; k < c.m1; k++) lf.home(M[k]); } continue; }
      c.on = true;
      for (let k = c.m0; k < c.m1; k++) { const m = M[k], dx = cx - m.ax, dz = cz - m.az, d = Math.sqrt(dx * dx + dz * dz), T0 = 0.12;
        let gr = 0, gY = 0, gP = 0, gH = m.ah, kr = 7, kh = 2.5; m.tS += dt;
        if (m.st === 4) {   // back to the rock: out of the hole, a scamper and a hop up
          const D = Math.hypot(m.x - m.bx, m.z - m.bz), u = Math.min(1, m.tS / Math.max(0.8, D / 1.1)), f = sstep(0.45, 0.95, u);
          m.ax = lerp(m.bx, m.x, u); m.az = lerp(m.bz, m.z, u); m.ay = lerp(m.by, m.y, f) + Math.sin(PI * f) * 0.15; m.sk = ez(m.sk, 0, 8); gH = Math.atan2(m.z - m.bz, m.x - m.bx); kh = 8;
          if (d < m.fl) { m.st = 1; m.tS = 0; m.fx = m.ax; m.fy = m.ay; m.fz = m.az; } else if (u >= 1) { m.st = 0; m.tS = 0; }
        }
        if (m.st === 0) {   // on its rock
          m.ax = m.x; m.ay = m.y; m.az = m.z; m.sk = ez(m.sk, 0, 8);
          if (d < m.fl) { m.st = 1; m.tS = 0; m.fx = m.x; m.fy = m.y; m.fz = m.z; }
          else { const al = d < lf.aM; m.tn -= dt; m.bob -= dt; m.sit -= dt;
            if (m.tn <= 0) { m.tn = 0.6 + r() * 2.2; m.ty = (r() - 0.5) * 2.2; const q = r(); if (m.up && q < 0.3) m.bob = 0.4; if (!m.up && q < 0.22) m.sit = 2 + r() * 2.5; }
            gr = m.up || al || m.sit > 0 ? (m.bob > 0 && !al ? 0.45 : 1.3) : 0;
            const a = Math.atan2(dz, dx); gY = al ? clamp(W(m.ah - a), -1.2, 1.2) : m.ty; gH = al ? m.h + clamp(W(a - m.h), -1.3, 1.3) : m.h;
            gP = gr > 0.2 ? 0.08 * Math.sin(t * 1.7 + m.ph) : -0.28 + 0.12 * Math.sin(t * 2.3 + m.ph); }
        }
        if (m.st === 1) {   // flight: drop, dash to the burrow, dive in head first
          const D = Math.hypot(m.bx - m.fx, m.bz - m.fz), Tr = Math.max(0.4, D / 3), hd = D > 0.05 ? Math.atan2(m.bz - m.fz, m.bx - m.fx) : m.ah; kr = 14; kh = 14;
          if (m.tS < T0) gH = hd;
          else if (m.tS < T0 + Tr) { const u = (m.tS - T0) / Tr; m.ax = lerp(m.fx, m.bx, u); m.az = lerp(m.fz, m.bz, u); m.ay = lerp(m.fy, m.by, sstep(0.1, 0.9, u)) + Math.sin(PI * u) * 0.2 + Math.abs(Math.sin(m.tS * 20)) * 0.06; gr = -0.12; gH = hd; }
          else { const u = (m.tS - T0 - Tr) / 0.3; m.ax = m.bx; m.ay = m.by; m.az = m.bz; m.sk = Math.max(m.sk, Math.min(1, u) * 0.75 * m.sc); gr = -0.7; kr = 10;
            if (u >= 1) { m.st = 2; m.tS = 0; m.wt = 2.5 + r() * 3; } }
        }
        if (m.st === 2) { if (m.tS > m.wt && d > 45) { m.st = 3; m.tS = 0; m.pk = 1.3 + r() * 1.8; } else continue; }   // down the burrow (not drawn)
        if (m.st === 3) {   // peeking out: head and shoulders, glancing about
          m.ax = m.bx; m.ay = m.by; m.az = m.bz; m.sk = ez(m.sk, 0.3 * m.sc, 3); gr = 1.3; m.tn -= dt; if (m.tn <= 0) { m.tn = 0.4 + r() * 0.9; m.ty = (r() - 0.5) * 2.4; } gY = m.ty;
          if (d < m.fl + 5) { m.st = 1; m.fx = m.bx; m.fy = m.by; m.fz = m.bz; m.tS = T0 + 0.4; } else if (m.tS > m.pk) { m.st = 4; m.tS = 0; }   // (a car again: straight back down)
        }
        m.ra = ez(m.ra, gr, kr); m.hy = ez(m.hy, gY, 6); m.hp = ez(m.hp, gP, 5); m.ah += W(gH - m.ah) * Math.min(1, dt * kh);
        lf.put(lf.mm, n++, m.ax, m.ay - m.sk, m.az, m.ah, m.sc, m.hy, m.hp - Math.max(0, m.ra) * 0.9, m.ra, 0);
      }
    }
    lf.fin(lf.mm, n);
    /* bighorn sheep (the bands within 130 m): heads down grazing (chewing), now and then a look round or a slow step to the next spot; heads up, watching the car
       while it is within 75 m */
    n = 0;
    for (const b of lf.bands) {
      if ((b.x - cx) ** 2 + (b.z - cz) ** 2 > 16900) continue;
      for (let k = b.a0; k < b.a1; k++) { const q = S[k], dx = cx - q.x, dz = cz - q.z, al = dx * dx + dz * dz < lf.aS * lf.aS;
        let gP = -1.6 + 0.06 * Math.sin(t * 5 + q.ph), gY = 0.25 * Math.sin(t * 0.37 + q.ph); q.tS += dt;
        if (q.md === 2) {   // a slow step: turn towards the next spot, walk (0.45 m/s), legs swinging
          const A = q.st[q.k], B = q.st[q.nk], e = W(Math.atan2(B[2] - A[2], B[0] - A[0]) - q.h); q.h += e * Math.min(1, dt * 1.6);
          if (Math.abs(e) < 0.35) q.u += dt * 0.45 / q.D;
          const u = Math.min(1, q.u); q.x = lerp(A[0], B[0], u); q.y = lerp(A[1], B[1], u); q.z = lerp(A[2], B[2], u); q.lg = 0.36 * Math.sin(q.tS * 6.5); gP = -0.35; gY = 0;
          if (q.u >= 1) { q.k = q.nk; q.md = 0; q.tn = 6 + r() * 10; }
        } else { q.tn -= dt; q.lg = ez(q.lg, 0, 6);
          if (q.tn <= 0) { if (q.md === 1 || q.st.length < 2 || r() < 0.5) { q.md = q.md === 1 ? 0 : 1; q.tn = q.md ? 1.5 + r() * 2.5 : 5 + r() * 9; q.ty = (r() - 0.5) * 1.6; }
            else { const L = q.st.length, fw = q.k === L - 1 ? false : q.k === 0 ? true : r() < 0.5; q.nk = q.k + (fw ? 1 : -1); q.md = 2; q.u = 0; q.tS = 0; q.D = Math.max(0.3, Math.hypot(q.st[q.nk][0] - q.x, q.st[q.nk][2] - q.z)); } }
          if (q.md === 1) { gP = 0.05; gY = q.ty; } }
        if (al && q.md !== 2) { gP = 0.08; gY = clamp(W(q.h - Math.atan2(dz, dx)), -1.25, 1.25); }
        q.hp = ez(q.hp, gP, 2.2); q.hy = ez(q.hy, gY, 2.5);
        lf.put(lf.sm, n++, q.x, q.y, q.z, q.h, q.sc, q.hy, q.hp, q.lg, q.w);
      }
    }
    lf.fin(lf.sm, n);
  }

  /* ---- round 4, the air and the details: haze layered in the valleys, the distant peaks where the view opens (the Bottomless Pit),
     flags fluttering in the wind, dust in the air, smoke from the grills at the picnic grounds (built at the end of buildPikes;
     pkAmbientUpdate runs every frame when out.dyn.pkAmb is set) ---- */
  function pkAmbient(K) {
    const out = K.out, root = K.root, P = K.P, G = P.G, uT = { value: 0 }, WD = 2.2, wx = Math.cos(WD), wz = Math.sin(WD);   // (the wind: the way the W's camp flags stream)
    const am = { uT };

    // flags on poles waving in the wind (the cloth that the start, the finish, the W's camps and the podium left in out.pkFl): [x, y (the cloth's top at the pole), z,
    // the way it flies (rad from +x), its cells in rows top to bottom, width, height]; pushed out of its plane in the vertex shader, more towards the free end and
    // higher up the mountain, the phase by position. One material, a mesh per place (the start, the W's, the summit; culled)
    const FL = out.pkFl || []; delete out.pkFl;
    if (FL.length) {
      const fm = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide }), cells = new Map();
      fm.onBeforeCompile = (sh) => { sh.uniforms.uT = uT;
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec3 aFl;\nuniform float uT;').replace('#include <begin_vertex>', '#include <begin_vertex>\n' +
          '{ float u = aFl.x, ph = aFl.y, g = 0.75 + 0.25 * sin(uT * 0.9 + ph * 0.3), w = sin(uT * 7.0 - u * 6.5 + ph) + 0.45 * sin(uT * 11.3 - u * 11.0 + ph * 1.7);\n' +
          '  transformed += objectNormal * w * aFl.z * g * u; transformed.y -= (0.6 - 0.4 * g) * aFl.z * 1.5 * u * u; }'); };
      fm.customProgramCacheKey = () => 'pkFlag';
      for (const [x, y, z, rot, rows, W, H] of FL) {
        const k = y < 100 ? 0 : y < 330 ? 1 : 2; let c = cells.get(k); if (!c) cells.set(k, c = { P: [], N: [], C: [], F: [], I: [] });
        const cs = Math.cos(rot), sn = Math.sin(rot), nc = Math.max(...rows.map(r => r.length)), sub = Math.ceil(4 / nc), ph = (x * 0.37 + z * 0.23) % TAU + (y % 7), amp = W * (0.055 + 0.05 * sstep(0, 440, y));
        rows.forEach((row, r) => { for (let q = 0; q < nc; q++) { const col = row[q % row.length], v = c.P.length / 3;
          for (let m = 0; m <= sub; m++) { const u = (q + m / sub) / nc;
            for (const f of [r / rows.length, (r + 1) / rows.length]) { c.P.push(x + cs * W * u, y - H * f - u * u * 0.06 * H, z + sn * W * u); c.N.push(-sn, 0, cs); c.C.push(col[0], col[1], col[2]); c.F.push(u, ph, amp); } }
          for (let m = 0; m < sub; m++) { const a = v + m * 2; c.I.push(a, a + 2, a + 3, a, a + 3, a + 1); } } });
      }
      for (const c of cells.values()) {
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(c.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(c.N, 3));
        g.setAttribute('color', new THREE.Float32BufferAttribute(c.C, 3)); g.setAttribute('aFl', new THREE.Float32BufferAttribute(c.F, 3)); g.setIndex(c.I); g.computeBoundingSphere(); g.boundingSphere.radius += 1;
        const m = new THREE.Mesh(g, fm); m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = 'pkFlags'; root.add(m);
      }
    }

    // soft haze lying in the valleys below the road, in three layers 20, 42 and 75 m under the road's height trend there (never within 12 m of a road within 80 m), draped
    // over the ground where it rises into them, thick where the ground lies deep below; lit warm by the low sun, drifting with the wind. Precomputed on a 20 m field over the
    // corridor; drawn as a 480 m grid ahead of the camera, rebuilt when that moves a cell (pkAmbientUpdate); one draw where there is haze in it.
    // (No distant peaks: a ring of ridge silhouettes round the camera, even at 0.6 of the fog's end, was never seen in any camera anywhere on the road: the views look
    // down, and the nearer ground always fills the top of the frame)
    const FS = 4, SC = FS * PKC, fnx = Math.floor((G.nx - 1) / FS) + 1, fnz = Math.floor((G.nz - 1) / FS) + 1, NL = 3, DL = [20, 42, 75], AL = [0.3, 0.36, 0.42];
    const minR = new Float32Array(fnx * fnz).fill(1e9), LY = new Float32Array(fnx * fnz * NL), LA = new Float32Array(fnx * fnz * NL);
    for (let i = 0; i < T.N; i += 3) { const cx = (T.px[i] - G.x0) / SC, cz = (T.pz[i] - G.z0) / SC, hy = T.hy[i];
      for (let b = Math.max(0, Math.ceil(cz - 4)); b <= Math.min(fnz - 1, Math.floor(cz + 4)); b++) for (let a = Math.max(0, Math.ceil(cx - 4)); a <= Math.min(fnx - 1, Math.floor(cx + 4)); a++) {
        if ((a - cx) ** 2 + (b - cz) ** 2 > 16) continue; const k = b * fnx + a; if (hy < minR[k]) minR[k] = hy; } }
    for (let b = 0; b < fnz; b++) for (let a = 0; a < fnx; a++) {
      const k = b * fnx + a, x = G.x0 + a * SC, z = G.z0 + b * SC, ref = pkTG(P.th, x, z), far = pkTG(P.td, x, z) > 480;
      let gm = -1e9, dd = 999;
      if (!far) { const i = a * FS, j = b * FS; for (const [p, q] of [[0, 0], [-2, -2], [2, -2], [-2, 2], [2, 2], [0, -2], [0, 2], [-2, 0], [2, 0]]) gm = Math.max(gm, pkGH(i + p, j + q)); dd = G.dd[clamp(j, 0, G.nz - 1) * G.nx + clamp(i, 0, G.nx - 1)]; }
      for (let L = 0; L < NL; L++) { const yl = Math.min(ref - DL[L], minR[k] - 12 - L * 6), o = k * NL + L;
        if (far) { LY[o] = yl; LA[o] = 0; continue; }
        LY[o] = Math.max(yl, gm + 1.2); LA[o] = AL[L] * sstep(2, 24, yl - gm) * sstep(6, 28, dd); }
    }
    const NG = 24, NV = (NG + 1) * (NG + 1), hp = new Float32Array(NV * NL * 3), ha = new Float32Array(NV * NL * 2), hi = new Uint16Array(NG * NG * NL * 6);
    for (let L = 0; L < NL; L++) for (let k = 0; k < NV; k++) ha[(L * NV + k) * 2 + 1] = L;
    const ht = (() => {   // soft haze noise (tileable, 128 px; own stream)
      const n = 128, cv = document.createElement('canvas'); cv.width = cv.height = n; const cx = cv.getContext('2d'), im = cx.createImageData(n, n), acc = new Float32Array(n * n), R = rng(7753); let lo = 1e9, hi2 = -1e9;
      for (let o = 0, Q = 4, amp = 1; o < 3; o++, Q *= 2, amp *= 0.5) { const g = new Float32Array(Q * Q); for (let k = 0; k < g.length; k++) g[k] = R();
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const fx = x / n * Q, fy = y / n * Q, xi = Math.floor(fx), yi = Math.floor(fy), u = sstep(0, 1, fx - xi), w = sstep(0, 1, fy - yi), x1 = (xi + 1) % Q, y1 = (yi + 1) % Q;
          acc[y * n + x] += amp * lerp(lerp(g[yi * Q + xi], g[yi * Q + x1], u), lerp(g[y1 * Q + xi], g[y1 * Q + x1], u), w); } }
      for (const v of acc) { lo = Math.min(lo, v); hi2 = Math.max(hi2, v); }
      for (let k = 0; k < n * n; k++) { const v = Math.round((acc[k] - lo) / (hi2 - lo) * 255); im.data[k * 4] = im.data[k * 4 + 1] = im.data[k * 4 + 2] = v; im.data[k * 4 + 3] = 255; }
      cx.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; out.ownTex.push(t); return t; })();
    const hg = new THREE.BufferGeometry(); hg.setAttribute('position', new THREE.BufferAttribute(hp, 3)); hg.setAttribute('aH', new THREE.BufferAttribute(ha, 2)); hg.setIndex(new THREE.BufferAttribute(hi, 1));
    hg.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5); hg.setDrawRange(0, 0);
    const hU = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uTex: { value: null }, uO: { value: new THREE.Vector4() } }]);
    hU.uTex.value = ht;
    const hm = new THREE.Mesh(hg, new THREE.ShaderMaterial({ uniforms: hU, fog: true, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      vertexShader: 'uniform vec4 uO; attribute vec2 aH; varying vec2 vW, vA, vB; varying float vFd;\n' +
        'void main() { float L = aH.y; vW = aH; vA = position.xz / 150.0 + (L > 1.5 ? uO.xy : uO.zw) + L * 0.31; vB = position.xz / 55.0 + uO.zw * 1.7 - uO.xy + L * 0.17;\n' +
        '  vec4 mv = modelViewMatrix * vec4(position, 1.0); vFd = -mv.z; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform sampler2D uTex; uniform vec3 fogColor; uniform float fogNear, fogFar; varying vec2 vW, vA, vB; varying float vFd;\n' +
        'void main() { float n = texture2D(uTex, vA).r * 0.65 + texture2D(uTex, vB).r * 0.35, a = vW.x * smoothstep(0.2, 0.75, n);\n' +
        '  vec3 c = mix(vec3(1.0, 0.88, 0.72), vec3(0.93, 0.87, 0.86), vW.y * 0.5) * (0.92 + 0.14 * n);\n' +   // (warm in the low sun; the deeper layers greyer)
        '  gl_FragColor = vec4(mix(c, fogColor, smoothstep(fogNear, fogFar, vFd)), a); }' }));
    hm.frustumCulled = false; hm.renderOrder = 3; hm.matrixAutoUpdate = false; hm.visible = false; hm.name = 'pkHaze'; root.add(hm);
    const hz = { hm, hg, hp, ha, hi, hU, NG, NV, NL, fnx, fnz, SC, LY, LA, cx: 1e9, cz: 1e9, dir: [0, -1], cam: null, x0: G.x0, z0: G.z0 };
    hz.grid = (ca, cb) => {   // (pkAmbientUpdate: the haze grid's positions and alphas from the precomputed field, its cells where there is haze)
      hz.cx = ca; hz.cz = cb;
      const W = NG + 1; let q = 0;
      for (let L = NL - 1; L >= 0; L--) {   // (the deepest layer first)
        const v0 = L * NV;
        for (let b = 0; b <= NG; b++) for (let a = 0; a <= NG; a++) {
          const fa = clamp(ca + a, 0, fnx - 1), fb = clamp(cb + b, 0, fnz - 1), k = (fb * fnx + fa) * NL + L, v = v0 + b * W + a, inn = fa === ca + a && fb === cb + b;
          hp[v * 3] = G.x0 + (ca + a) * SC; hp[v * 3 + 1] = LY[k]; hp[v * 3 + 2] = G.z0 + (cb + b) * SC; ha[v * 2] = inn ? LA[k] : 0; }
        for (let b = 0; b < NG; b++) for (let a = 0; a < NG; a++) { const v = v0 + b * W + a;
          if (ha[v * 2] + ha[(v + 1) * 2] + ha[(v + W) * 2] + ha[(v + W + 1) * 2] < 0.01) continue;
          hi[q] = v; hi[q + 1] = v + W; hi[q + 2] = v + W + 1; hi[q + 3] = v; hi[q + 4] = v + W + 1; hi[q + 5] = v + 1; q += 6; }
      }
      hg.attributes.position.needsUpdate = true; hg.attributes.aH.needsUpdate = true; hg.index.needsUpdate = true; hg.setDrawRange(0, q); hm.visible = q > 0;
      if (q < (hz.q || 0)) hi.fill(0, q, hz.q); hz.q = q;   // (no stale cells past the draw range: the buffer is the same for the same place)
    };
    am.hz = hz;

    // in the air round the car (one Points, recycled in a box that follows it): a few sunlit motes in the forest, dust wisps blowing low across the road on the bare heights; and the grill smoke at the Halfway Picnic Grounds (puffs rising from the two pedestal grills,
    // drifting with the wind, growing and thinning)
    const grills = [];
    { const s0 = K.sStart + 1000, fl = (sd) => { const p = K.onSide(s0, sd, 14); return Math.abs(pkGround(p[0], p[1]) - T.hy[p[2]]); }, side = fl(1) <= fl(-1) ? 1 : -1;   // (as pkLandmarks)
      for (const [d, v] of [[5.2, 2.3], [-2.6, 6.8]]) { const q = crAt(s0 + d), o = side * ((side > 0 ? q.br : q.bl) + v), x = q.px + q.nx * o, z = q.pz + q.nz * o; grills.push([x, pkGround(x, z) + 1.0, z]); } }
    const NA = 150, ND = 80, NS = 22, np = NA + ND + NS * grills.length, pp = new Float32Array(np * 3), pk = new Float32Array(np * 4), BX = 56, BY = 18;
    { const R = rng(7759); let v = 0;
      for (let k = 0; k < NA + ND; k++, v++) { pp[v * 3] = R() * BX; pp[v * 3 + 1] = R() * BY; pp[v * 3 + 2] = R() * BX; pk[v * 4] = k < NA ? 0 : 1; pk[v * 4 + 1] = R(); pk[v * 4 + 2] = R(); pk[v * 4 + 3] = R(); }
      for (const [x, y, z] of grills) for (let k = 0; k < NS; k++, v++) { pp[v * 3] = x + (R() - 0.5) * 0.3; pp[v * 3 + 1] = y; pp[v * 3 + 2] = z + (R() - 0.5) * 0.3; pk[v * 4] = 2; pk[v * 4 + 1] = (k + R() * 0.5) / NS; pk[v * 4 + 2] = R(); pk[v * 4 + 3] = R(); } }
    const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('aK', new THREE.BufferAttribute(pk, 4)); pg.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
    const pU = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uC: { value: new THREE.Vector3() }, uW: { value: new THREE.Vector2(wx, wz) }, uS: { value: 400 }, uF: { value: new THREE.Vector3() } }]);
    pU.uT = uT;
    const pts = new THREE.Points(pg, new THREE.ShaderMaterial({ uniforms: pU, fog: true, transparent: true, depthWrite: false,
      vertexShader: 'uniform vec3 uC, uF; uniform vec2 uW; uniform float uT, uS; attribute vec4 aK; varying vec4 vC; varying float vK, vQ, vFd; varying vec2 vD;\n' +
        'void main() { vec3 p; float sz, a, ph = aK.z * 6.2832, t = uT; vec3 col; vK = aK.x; vQ = 1.0; vD = vec2(1.0, 0.0);\n' +
        '  if (aK.x > 1.5) {\n' +   // grill smoke: aK.y its phase
        '    float life = 7.0 + 3.0 * aK.w, u = fract(t / life + aK.y), age = u * life;\n' +
        '    p = position + vec3(0.0, 6.5 * (1.0 - (1.0 - u) * (1.0 - u)), 0.0); p.xz += uW * age * (0.15 + 0.55 * u) + vec2(sin(age * 0.8 + ph), cos(age * 0.7 + ph)) * 0.6 * u;\n' +
        '    sz = 0.5 + 2.8 * sqrt(u); a = smoothstep(0.0, 0.1, u) * pow(1.0 - u, 1.4) * 0.55; col = mix(vec3(0.6, 0.64, 0.72), vec3(0.8, 0.82, 0.86), u);\n' +
        '  } else {\n' +
        '    vec3 B = vec3(' + BX.toFixed(1) + ', ' + BY.toFixed(1) + ', ' + BX.toFixed(1) + '), q, lo;\n' +
        '    if (aK.x < 0.5) {\n' +   // motes (share uF.y): slow, swaying
        '      q = position + vec3(uW.x * t * 1.2 + sin(t * 0.9 + ph) * 1.6, -t * 0.12, uW.y * t * 1.2 + cos(t * 0.75 + ph) * 1.6);\n' +
        '      lo = uC - vec3(B.x * 0.5, 2.0, B.z * 0.5); p = lo + mod(q - lo, B);\n' +
        '      sz = 0.12; a = step(aK.y, uF.y) * 0.55 * (0.6 + 0.4 * sin(t * 1.7 + ph)); col = vec3(1.0, 0.94, 0.78); vK = 1.0; }\n' +
        '    else {\n' +   // dust wisps: fast, low over the road, in gusts
        '      q = position * vec3(1.0, 0.12, 1.0) + vec3(uW.x * t * 7.0, 0.9 + sin(t * 1.3 + ph) * 0.4, uW.y * t * 7.0);\n' +
        '      lo = uC - vec3(B.x * 0.5, 0.0, B.z * 0.5); p = lo + mod(q - lo, B); p.y = uC.y + q.y;\n' +
        '      float gu = sin(dot(p.xz, uW) * 0.09 - t * 0.9 + aK.w * 2.0);\n' +
        '      sz = ' + (PK_LEPO ? '2.2 + 2.0 * aK.w; a = uF.z * 0.13' : '4.0 + 4.0 * aK.w; a = uF.z * 0.3') + ' * smoothstep(-0.3, 0.6, gu); col = vec3(0.95, 0.86, 0.72); vK = 3.0;\n' +
        '      vec4 s0 = modelViewMatrix * vec4(p, 1.0), s1 = modelViewMatrix * vec4(p + vec3(uW.x, 0.0, uW.y), 1.0); vec2 e = s1.xy / max(0.1, -s1.z) - s0.xy / max(0.1, -s0.z); vD = length(e) > 1e-5 ? normalize(e) : vec2(1.0, 0.0); }\n' +
        '    vec3 r = (p - lo) / B; a *= smoothstep(0.0, 0.1, r.x) * smoothstep(1.0, 0.9, r.x) * smoothstep(0.0, 0.1, r.z) * smoothstep(1.0, 0.9, r.z);\n' +
        '    if (aK.x < 0.5) a *= smoothstep(0.0, 0.08, r.y) * smoothstep(1.0, 0.85, r.y);\n' +
        '  }\n' +
        '  vec4 mv = modelViewMatrix * vec4(p, 1.0); float z = -mv.z; vFd = z; a *= smoothstep(4.0, 12.0, z);\n' +
        '  gl_PointSize = a > 0.003 ? clamp(sz * uS / max(1.0, z), 1.5, 128.0) : 0.0; gl_Position = projectionMatrix * mv; vC = vec4(col * uF.x, a); }',   // (uF.x: the light on them, low at night)
      fragmentShader: 'uniform vec3 fogColor; uniform float fogNear, fogFar; varying vec4 vC; varying float vK, vQ, vFd; varying vec2 vD;\n' +
        'void main() { vec2 d = gl_PointCoord - 0.5; float a;\n' +
        '  if (vK > 2.5) { d = vec2(d.x * vD.x - d.y * vD.y, (d.x * vD.y + d.y * vD.x) * 3.6); }\n' +   // a dust wisp: a streak along the wind (point coords run down the screen)
        '  float r = dot(d, d) * 4.0; if (r > 1.0) discard; a = (1.0 - r) * (1.0 - r); if (vK > 2.5) a *= 1.0 - r;\n' +
        '  gl_FragColor = vec4(mix(vC.rgb, fogColor, smoothstep(fogNear, fogFar, vFd)), vC.a * a); }' }));
    pts.frustumCulled = false; pts.renderOrder = 7; pts.matrixAutoUpdate = false; pts.name = 'pkAir'; root.add(pts);
    pts.onBeforeRender = (r, sc, cam) => { pU.uS.value = r.domElement.height * cam.projectionMatrix.elements[5] / 2;   // (pixels per metre at 1 m; and where the camera looks from, for the haze grid)
      const e = cam.matrixWorld.elements, h = am.hz, fl = Math.hypot(e[8], e[10]); if (fl > 1e-3) { h.dir[0] = -e[8] / fl; h.dir[1] = -e[10] / fl; } h.cam = h.cam || [0, 0]; h.cam[0] = e[12]; h.cam[1] = e[14]; };
    am.pU = pU; am.pts = pts; am.grills = grills;
    out.dyn.pkAmb = am;
  }

  function pkAmbientUpdate(am, t, car) {
    am.uT.value = t % 1000;
    const hz = am.hz, y = car ? car.roadY || 0 : 0, fr = (v) => v - Math.floor(v);
    if (car) {   // what is in the air here: motes in the forest, dust on the bare heights (no falling leaves: taken out at the player's wish)
      const Rn = typeof Render !== 'undefined' ? Render : null, A = Rn && Rn.atmos, nt = !PK_LEPO ? 1 : A && A.tod === 'night' ? 0.12 : A && A.tod === 'dusk' ? 0.7 : 1;   // (demo 24. 12.: the motes, the dust and the smoke lit bright at night)
      const mote = 0.35 * sstep(200, 175, y);
      am.pU.uF.value.set(nt, mote, sstep(195, 235, y) * (1 - 0.4 * sstep(330, 400, y))); am.pU.uC.value.set(car.x, y, car.z);
    }
    hz.hU.uO.value.set(fr(t * 0.9 / 150), fr(-t * 1.2 / 150), fr(-t * 0.6 / 150), fr(t * 0.8 / 150));   // (the haze drifts slowly with the wind, its layers each their own way)
    if (!car) { if (hz.cx !== 0 || hz.cz !== 0) hz.grid(0, 0); return; }   // (no car: the grid at a fixed place, so the world's fingerprint does not depend on the last view)
    if (!hz.cam) return;
    // the haze grid: 480 m round a point 150 m ahead of the camera along the view, rebuilt when that moves a cell
    const ca = Math.round((hz.cam[0] + hz.dir[0] * 150 - hz.x0) / hz.SC) - hz.NG / 2, cb = Math.round((hz.cam[1] + hz.dir[1] * 150 - hz.z0) / hz.SC) - hz.NG / 2;
    if (ca !== hz.cx || cb !== hz.cz) hz.grid(ca, cb);
  }

  /* ---- round 5: roadside details: guardrails with reflectors and rust, stones and drains along the road (own random stream) ---- */
  function pkRoadside(K) {
    const R = rng(9561), { scen, sStart, sFin } = K, gy = pkGround, glow = K.out.pkGlow, out = K.out;
    const fr = (s, side, v) => { const q = crAt(s), o = side * ((side > 0 ? q.br : q.bl) + v); return [q.px + q.nx * o, q.pz + q.nz * o, q.i]; };   // a point v beyond the barrier line at s (interpolated)
    const free = (x, z, d) => pkNear(x, z).dd >= (d == null ? 1.5 : d) && !K.excluded(x, z);
    // (an exclusion circle that cannot move a tree: the forest draws its random stream per accepted tree, so one tree less would re-roll the whole forest;
    // only where no tree can grow: above the treeline, within 3 m of the barrier, or where the circles already there keep them off)
    const safeEx = (x, z, r) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7], [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]].map(([u, w]) => [x + u * r, z + w * r]).every(([a, b]) => gy(a, b) > pkTreeline(a, b) + 13 || pkNear(a, b).dd < 3 || K.excluded(a, b));
    const sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
    const lowY = (x, z, r) => Math.min(gy(x, z), gy(x + r, z), gy(x - r, z), gy(x, z + r), gy(x, z - r));
    const stoneC = [[0.52, 0.46, 0.42], [0.45, 0.43, 0.41], [0.57, 0.51, 0.46], [0.4, 0.38, 0.36], [0.6, 0.53, 0.47]];
    // a loose stone: a jittered ring on the ground (sunk a little), a smaller ring higher up, a point on top (n = 5: 45 vertices); a pebble (n = 4, no middle ring: 12)
    const stone = (x, z, r, h, col, n) => {
      const g = K.noShadow(x, z), y0 = lowY(x, z, r) - 0.05 - r * 0.15, a0 = R() * TAU, B = [], M = [];   // (no shadow: baked into the terrain tiles)
      for (let k = 0; k < n; k++) { const a = a0 + (k + (R() - 0.5) * 0.6) / n * TAU, rr = r * (0.8 + R() * 0.4); B.push([x + Math.cos(a) * rr, y0, z + Math.sin(a) * rr]); M.push([x + Math.cos(a) * rr * 0.8, y0 + h * (0.5 + R() * 0.2), z + Math.sin(a) * rr * 0.8]); }
      const top = [x + (R() - 0.5) * r * 0.4, y0 + h, z + (R() - 0.5) * r * 0.4], inn = [x, y0 + h * 0.3, z], c = vary(col, R, 0.16);
      if (PL) { plSkala(x, y0, z, r * 1.02, h * 0.52, r * 0.84, a0, c, null, 0.55, 1); return; }
      for (let k = 0; k < n; k++) { const j = (k + 1) % n;
        if (n > 4) { g.quadO(B[k], B[j], M[j], M[k], sh(c, 0.8), inn); g.triO(M[k], M[j], top, sh(c, 1.02), inn); } else g.triO(B[k], B[j], top, sh(c, 0.9 + 0.1 * (k % 2)), inn); }
    };

    /* ---- stones and rock debris on the verge: fallen from the cuts on the high side, pushed off the road by the graders; more above the treeline ---- */
    let nSt = 0;
    for (const side of [-1, 1]) for (let s = sStart + 20; s < sFin + 30; s += 9 + R() * 10) {
      const [x0, z0, i] = fr(s, side, 0), up = gy(...fr(s, side, 8)) > T.hy[i] + 1, bare = T.hy[i] > pkTreeline(x0, z0), p = (bare ? 0.75 : 0.45) * (up ? 1.2 : 0.8);
      if (R() > p) continue;
      const v = 1.8 + R() * 2.4, [x, z] = fr(s, side, v); if (!free(x, z) || pkSlope(x, z) > 1.1) continue;
      const col = stoneC[Math.floor(R() * stoneC.length)], gc = pkGCol(x, z), c = [lerp(col[0], gc[0], 0.25), lerp(col[1], gc[1], 0.25), lerp(col[2], gc[2], 0.25)];
      const r0 = 0.3 + R() * R() * 0.55; stone(x, z, r0, r0 * (0.7 + R() * 0.5), c, 5); nSt++;   // a rock, and a smaller one or two beside it
      for (let k = Math.floor(R() * 2.6); k > 0; k--) { const a = R() * TAU, d = r0 + 0.2 + R() * 0.7, px = x + Math.cos(a) * d, pz = z + Math.sin(a) * d; if (!free(px, pz)) continue; const r = 0.14 + R() * 0.2; stone(px, pz, r, r * (0.7 + R() * 0.6), vary(c, R, 0.1), 4 + (R() < 0.5 ? 1 : 0)); nSt++; }
    }

    // and gravel and small stones on the shoulder between the road and the barrier line (flat, off the asphalt: debris the cars pass by)
    for (const side of [-1, 1]) for (let s = sStart + 20; s < sFin + 30; s += 6 + R() * 8) {
      const q = crAt(s); if (!q) continue; const bar = side > 0 ? q.br : q.bl, room = bar - K.w - 0.9; if (room < 0.6 || R() < 0.35) continue;
      const lat = K.w + 0.7 + R() * Math.min(room, 3.5), x = q.px + q.nx * side * lat, z = q.pz + q.nz * side * lat; if (K.excluded(x, z)) continue;
      const c = stoneC[Math.floor(R() * stoneC.length)], r = 0.1 + R() * 0.14; stone(x, z, r, r * (0.5 + R() * 0.4), c, 4); nSt++; }

    /* ---- drains: where a gully comes down the high side to the road, a concrete ditch along the verge into a grated catch basin; the pipe under the road
       comes out on the low side through a concrete headwall, stones below its mouth ---- */
    const conc = [0.64, 0.63, 0.6], concD = [0.5, 0.49, 0.47], dark = [0.07, 0.07, 0.08], grate = [0.16, 0.16, 0.17], pipeC = [0.44, 0.45, 0.47];
    const drains = [];
    {
      const i0 = T.idx(sStart + 90), i1 = T.idx(sFin - 90), off = (i, side, v) => { const o = side * ((side > 0 ? T.br[i] : T.bl[i]) + v); return gy(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) - T.hy[i]; };
      const cand = [];   // gullies: the ground up the high side dips (a local low along the road), the ground falls away on the other side
      for (const side of [-1, 1]) { const G = new Float32Array(K.N); for (let i = i0 - 10; i <= i1 + 10; i++) G[i] = off(i, side, 10);
        for (let i = i0; i <= i1; i++) { const lo = off(i, -side, 10); if (G[i] - lo < 2) continue;
          let mn = true, mx = -1e9; for (let k = -6; k <= 6; k++) { if (k && G[i + k] < G[i]) { mn = false; break; } mx = Math.max(mx, G[i + k]); }
          if (mn) cand.push({ i, side, d: mx - G[i] + (G[i] - lo) * 0.05 }); } }
      cand.sort((a, b) => b.d - a.d); for (const c of cand) if (!drains.some(d => Math.abs(d.i - c.i) < 55)) drains.push(c);
    }
    const V = (i, side, v, y, u) => { const o = side * ((side > 0 ? T.br[i] : T.bl[i]) + v), uu = u || 0; return [T.px[i] + T.nx[i] * o + T.tx[i] * uu, y, T.pz[i] + T.nz[i] * o + T.tz[i] * uu]; };
    let nDr = 0;
    for (const d of drains) {
      const { i, side } = d, [bx, , bz] = V(i, side, 2.2, 0), [hx, , hz] = V(i, -side, 2.6, 0);
      if (!free(bx, bz) || !free(hx, hz, 1.2) || !safeEx(hx, hz, 2.6) || !safeEx(bx, bz, 1.6)) continue;
      nDr++;
      // the ditch: a shallow V of concrete slabs along the verge, 16 m up the road and 10 m down to the basin, following the ground
      for (let k = -8; k < 5; k++) { const a = i + k, b = a + 1, g = scen.get(T.px[a], T.pz[a]); if (k === 0 || k === -1) continue;
        const P = (j, v, dy) => { const p = V(j, side, v, 0); p[1] = gy(p[0], p[2]) + 0.05 + dy; return p; };
        const inn = [T.px[a], T.hy[a] - 3, T.pz[a]];
        g.quadO(P(a, 1.6, 0), P(b, 1.6, 0), P(b, 2.2, -0.12), P(a, 2.2, -0.12), concD, inn); g.quadO(P(a, 2.2, -0.12), P(b, 2.2, -0.12), P(b, 2.8, 0), P(a, 2.8, 0), conc, inn); }
      { const y = lowY(bx, bz, 0.8), g = scen.get(bx, bz);   // the catch basin: a concrete box, its grate
        box(g, bx, y - 0.3, bz, 1.3, 0.42, 1.3, T.hd[i], conc, [0.6, 0.59, 0.56], true); box(g, bx, y + 0.1, bz, 0.9, 0.03, 0.9, T.hd[i], grate, [0.13, 0.13, 0.14], true); }
      // the stones the water brought down the gully above it
      for (let k = 0; k < 5; k++) { const [x, , z] = V(i + Math.round((R() - 0.5) * 3), side, 3.4 + R() * 5, 0); if (free(x, z)) { const r = 0.15 + R() * 0.3; stone(x, z, r, r, stoneC[k % 5], 5); } }
      // the headwall on the low side: a concrete wall across the slope, the pipe's mouth in it, a wet dark fan of stones below
      { const nx = -side * T.nx[i], nz = -side * T.nz[i], tx = T.tx[i], tz = T.tz[i], pT = V(i, -side, 1.9, 0), yT = gy(pT[0], pT[2]) + 0.2;
        const [fx, , fz] = V(i, -side, 3.3, 0), yF = gy(fx, fz), yM = Math.min(yF + 0.55, yT - 0.45), g = scen.get(hx, hz);
        box(g, hx, Math.min(yF, yM - 0.6) - 0.3, hz, 2.8, yT - Math.min(yF, yM - 0.6) + 0.3, 0.35, T.hd[i], conc, [0.68, 0.67, 0.64], true);
        for (const e of [-1.5, 1.5]) box(g, hx + tx * e + nx * 0.5, Math.min(yF, yM - 0.6) - 0.3, hz + tz * e + nz * 0.5, 0.3, yT - 0.3 - Math.min(yF, yM - 0.6), 1.2, T.hd[i], concD, null, true);   // wing walls
        const c0 = [hx + nx * 0.17, yM, hz + nz * 0.17], ring = (k, r, e) => { const a = k / 8 * TAU; return [c0[0] + tx * Math.cos(a) * r + nx * e, c0[1] + Math.sin(a) * r, c0[2] + tz * Math.cos(a) * r + nz * e]; };
        for (let k = 0; k < 8; k++) { g.quadO(ring(k, 0.42, 0), ring(k + 1, 0.42, 0), ring(k + 1, 0.42, 0.28), ring(k, 0.42, 0.28), pipeC, c0);   // corrugated pipe end
          g.quadO(ring(k, 0.42, 0.28), ring(k + 1, 0.42, 0.28), ring(k + 1, 0.34, 0.28), ring(k, 0.34, 0.28), sh(pipeC, 1.15), [c0[0] + nx, c0[1], c0[2] + nz]);
          g.triO(ring(k, 0.34, 0.2), ring(k + 1, 0.34, 0.2), [c0[0] + nx * 0.2, c0[1], c0[2] + nz * 0.2], dark, [c0[0] + nx * 3, c0[1], c0[2] + nz * 3]); }
        for (let k = 0; k < 7; k++) { const a = (R() - 0.5) * 1.6, v = 0.6 + R() * 2.8, x = fx + tx * a + nx * v, z = fz + tz * a + nz * v, r = 0.18 + R() * 0.25; stone(x, z, r, r * 0.8, [0.34, 0.33, 0.31], 5); }
      }
      { K.excl.push({ x: hx, z: hz, r: 2.6 }); K.excl.push({ x: bx, z: bz, r: 1.6 }); }
    }

    /* ---- snow poles above the treeline: tall red-orange and black striped sticks, one side then the other, a reflector near the top (glows at night) ---- */
    const poleO = [0.95, 0.27, 0.07], poleK = [0.09, 0.09, 0.1];
    let nPole = 0;
    for (let s = sStart + 60, k = 0; s < sFin - 30; s += 34 + R() * 8, k++) {
      const i = T.idx(s); if (T.hy[i] < 250) continue;
      const side = k % 2 ? 1 : -1, [x, z] = fr(s, side, K.out.pkHill(i, side) ? 2.8 : 0.75); if (pkNear(x, z).dd < 0.3 || K.excluded(x, z)) continue;
      const y0 = gy(x, z) - 0.15, H = 2.7, n = 7, w = 0.035, g = scen.get(x, z), tx = T.tx[i], tz = T.tz[i], nx = T.nx[i], nz = T.nz[i];
      const C = (a, b, y) => [x + tx * a + nx * b, y, z + tz * a + nz * b];
      for (let b = 0; b < n; b++) { const ya = y0 + H * b / n, yb = y0 + H * (b + 1) / n, c = b % 2 ? poleK : poleO, inn = [x, (ya + yb) / 2, z];
        for (const [p, q] of [[[-w, -w], [w, -w]], [[w, -w], [0, w * 1.3]], [[0, w * 1.3], [-w, -w]]]) g.quadO(C(p[0], p[1], ya), C(q[0], q[1], ya), C(q[0], q[1], yb), C(p[0], p[1], yb), c, inn); }
      const f = -side * (w + 0.01);
      K.out.pkRefl(C(0, f, y0 + H - 0.05), tx, tz, side * nx, side * nz, 0.07, [1, 1, 1]);
      nPole++;
    }

    /* ---- kilometre posts: every km from the start, a green plate with the km and the altitude on a steel post, facing the cars coming up ---- */
    // the text (plates here, the fans' banners in pkFans5): one canvas atlas 1024 x 1024 and one mesh, made in pkFans5; plates in the bottom quarter (256 x 128 each)
    const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const c2 = cv.getContext('2d'), tb = new GB(true);
    out.pk5 = { cv, c2, tb, stats: { stones: nSt, drains: nDr, poles: nPole } };
    const plate = (x, y, z, fx, fz, W, H, r, tilt) => {   // a two-sided board (bottom centre x, y, z) facing (fx, fz), leaning back by tilt; r: atlas rect [x0, y0, x1, y1] (px); the back plain
      const ca = Math.cos(tilt), sa = Math.sin(tilt), ux = fz, uz = -fx, kx = -fx * H * sa, ky = H * ca, kz = -fz * H * sa;
      for (const f of [1, -1]) { const u0 = r[0] / 1024, u1 = r[2] / 1024, v1 = 1 - r[1] / 1024, v0 = 1 - r[3] / 1024, hw = W / 2 * f, ox = fx * ca * 0.02 * f, oy = sa * 0.02 * f, oz = fz * ca * 0.02 * f;
        const A = [x + ox - ux * hw, y + oy, z + oz - uz * hw], B = [x + ox + ux * hw, y + oy, z + oz + uz * hw], C = [B[0] + kx, B[1] + ky, B[2] + kz], D = [A[0] + kx, A[1] + ky, A[2] + kz];
        const uv = f > 0 ? [[u0, v0], [u1, v0], [u1, v1], [u0, v1]] : [[1012 / 1024, 4 / 1024], [1020 / 1024, 4 / 1024], [1020 / 1024, 12 / 1024], [1012 / 1024, 12 / 1024]];
        tb.quadO(A, B, C, D, [1, 1, 1], [x + kx / 2 - fx * ca * f, y + ky / 2 - sa * f, z + kz / 2 - fz * ca * f], uv); }
    };
    for (let km = 1; km <= 6; km++) {
      const s = sStart + km * 1000; if (s > sFin - 20) continue;
      let done = false;
      for (const side of [1, -1]) { if (done) break;
        for (const ds of [0, 6, -6, 12, -12, 18]) { const [x, z, i] = fr(s + ds, side, 1.9); if (!free(x, z) || !safeEx(x, z, 1.2)) continue;
          const y = gy(x, z), a = Math.atan2(-T.tz[i], -T.tx[i]) - side * 0.45, fx = Math.cos(a), fz = Math.sin(a), g = scen.get(x, z);   // facing the arriving cars, turned towards the road
          box(g, x - fx * 0.05, y - 0.3, z - fz * 0.05, 0.09, 1.9, 0.09, a, [0.55, 0.57, 0.6], null, true);
          const col = km - 1, r = [(col % 4) * 256, 768 + Math.floor(col / 4) * 128, (col % 4) * 256 + 256, 768 + Math.floor(col / 4) * 128 + 128];
          plate(x, y + 0.95, z, fx, fz, 1.3, 0.65, r, 0.5);
          c2.fillStyle = '#1d5a3c'; c2.fillRect(r[0], r[1], 256, 128); c2.strokeStyle = '#f2f2ea'; c2.lineWidth = 6; c2.strokeRect(r[0] + 7, r[1] + 7, 242, 114);
          c2.fillStyle = '#f2f2ea'; c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.font = '900 60px Arial, sans-serif'; c2.fillText('KM ' + km, r[0] + 128, r[1] + 50, 230);
          c2.font = '700 30px Arial, sans-serif'; c2.fillText(String(Math.round(T.altAt ? T.altAt(T.hy[i]) : 0)).replace(/\B(?=(\d{3})+(?!\d))/g, ' ') + ' m', r[0] + 128, r[1] + 98, 230);
          K.excl.push({ x, z, r: 1.2 }); done = true; break; }
      }
    }
    c2.fillStyle = '#1d5a3c'; c2.fillRect(1008, 1008, 16, 16);   // (the plates' plain green backs)
  }

  /* ---- round 5: race-day people: varied spectators (blankets, chairs, dogs), fan banners, lit hut windows (own random stream) ---- */
  function pkFans5(K) {
    const R = rng(9571), { scen, sStart, sFin, CR } = K, gy = pkGround, out = K.out, glow = out.pkGlow, PI = Math.PI;
    const { cv, c2, tb } = out.pk5;
    const nRef = glow.P.length / 3;   // (the reflectors so far: lit by the headlights; the windows below glow on their own)
    const hard = (x, z) => { for (const e of K.excl) if (!K.crSoft.has(e) && (x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; return false; };   // buildings, pads, landmarks (not the crowds' tree-only circles)
    // (an exclusion circle that cannot move a tree: the forest draws its random stream per accepted tree, so one tree less would re-roll the whole forest;
    // only where no tree can grow: above the treeline, within 3 m of the barrier, or where the circles already there keep them off)
    const safeEx = (x, z, r) => [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1], [0.7, 0.7], [-0.7, 0.7], [0.7, -0.7], [-0.7, -0.7], [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]].map(([u, w]) => [x + u * r, z + w * r]).every(([a, b]) => gy(a, b) > pkTreeline(a, b) + 13 || pkNear(a, b).dd < 3 || K.excluded(a, b));
    const busy = (x, z, r) => { const L = CR.ppl.map.get(Math.floor(x / CR.ppl.size) + ',' + Math.floor(z / CR.ppl.size)); if (!L) return false; for (let q = 0; q < L.length; q += 9) if ((L[q] - x) ** 2 + (L[q + 2] - z) ** 2 < r * r) return true; return false; };
    const fr = (s, side, v) => { const q = crAt(s), o = side * ((side > 0 ? q.br : q.bl) + v); return [q.px + q.nx * o, q.pz + q.nz * o, q.i]; };
    const sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
    const pick = (a) => a[Math.floor(R() * a.length)];
    const shirt = () => K.fans[Math.floor(R() * K.fans.length)];
    // a spectator at (x, z) facing (fx, fz), sitting (on the ground, or on a seat dy up) or standing: -> [its yaw jitter applied facing (sx, sz), height scale] or null
    const pers = (x, z, fx, fz, sit, dy) => {
      if (!crowdPut(CR, x, gy(x, z) + (dy || 0), z, fx, fz, { col: shirt(), sit: sit ? 1 : 0 }, 0)) return null;
      const a = Math.atan2(fx, fz) + (crH(x, z, 8) - 0.5) * 0.5, kid = crH(x, z, 3) < 0.04;
      return [Math.sin(a), Math.cos(a), kid ? 0.7 : 0.9 + 0.2 * crH(x, z, 5), a];
    };

    /* ---- the props: blankets (laid on the ground, no shadow), camping chairs, coolers, dogs, cameras; all in the scenery chunks ---- */
    const blanketC = [[[0.72, 0.12, 0.1], [0.88, 0.84, 0.76]], [[0.15, 0.22, 0.48], [0.86, 0.82, 0.72]], [[0.8, 0.62, 0.12], [0.14, 0.2, 0.42]], [[0.62, 0.1, 0.22], [0.12, 0.12, 0.14]], [[0.85, 0.35, 0.08], [0.9, 0.88, 0.82]]];
    const blanket = (x, z, tx, tz, L, D) => {   // a 3 x 3 check laid over the ground (L along t, D across), 4 cm up
      const [ca, cb] = pick(blanketC), nx = -tz, nz = tx, P = (a, b) => { const px = x + tx * a + nx * b, pz = z + tz * a + nz * b; return [px, gy(px, pz) + 0.05, pz]; }, g = K.noShadow(x, z);
      for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) { const u0 = -L / 2 + L * a / 3, u1 = u0 + L / 3, v0 = -D / 2 + D * b / 3, v1 = v0 + D / 3, c = (a + b) % 2 ? ca : cb;
        g.quadUp(P(u0, v0), P(u1, v0), P(u1, v1), P(u0, v1), [c, c, c, c]); }
    };
    const chairC = [[0.16, 0.3, 0.62], [0.7, 0.14, 0.12], [0.2, 0.22, 0.24], [0.1, 0.42, 0.48], [0.62, 0.12, 0.4]], frameC = [0.2, 0.2, 0.22];
    const chair = (x, z, fx, fz) => { // a folding camping chair facing (fx, fz): fabric seat, back and arms on a thin frame
      const y = gy(x, z), g = K.noShadow(x, z), r = Math.atan2(fz, fx), c = pick(chairC), ax = -fz, az = fx, P = (u, w) => [x + fx * u + ax * w, z + fz * u + az * w];
      box(g, x, y + 0.36, z, 0.46, 0.07, 0.5, r, c, sh(c, 1.1), true);
      { const [bx, bz] = P(-0.25, 0); box(g, bx, y + 0.4, bz, 0.06, 0.55, 0.5, r, sh(c, 0.9), null, true); }
      for (const w of [-0.27, 0.27]) { const [bx, bz] = P(0, w); box(g, bx, y - 0.05, bz, 0.46, 0.66, 0.035, r, frameC, null, true); }   // (the side frames, arms on top)
    };
    const coolerC = [[0.78, 0.12, 0.1], [0.14, 0.32, 0.7], [0.12, 0.5, 0.5], [0.9, 0.9, 0.88]];
    const cooler = (x, z, rot) => { const y = gy(x, z), g = K.noShadow(x, z), c = pick(coolerC); box(g, x, y - 0.03, z, 0.58, 0.36, 0.38, rot, c, c, true); box(g, x, y + 0.33, z, 0.6, 0.06, 0.4, rot, [0.93, 0.93, 0.9], [0.95, 0.95, 0.93], true); };
    const dogC = [[[0.1, 0.09, 0.08], [0.1, 0.09, 0.08]], [[0.55, 0.16, 0.07], [0.55, 0.16, 0.07]], [[0.1, 0.09, 0.08], [0.9, 0.89, 0.86]], [[0.9, 0.89, 0.86], [0.9, 0.89, 0.86]]];
    let nDog = 0;
    const dog = (x, z, hx, hz, sit) => {   // a dog heading (hx, hz): body, chest, head and snout, ears, four legs, the tail
      const y = gy(x, z) - 0.02, g = K.noShadow(x, z), r = Math.atan2(hz, hx), [c, cc] = pick(dogC), ax = -hz, az = hx, P = (u, w) => [x + hx * u + ax * w, z + hz * u + az * w], k = 0.85 + R() * 0.3;
      const B = (u, w, yb, sx, sy, sz, col) => { const [px, pz] = P(u * k, w * k); box(g, px, y + yb * k, pz, sx * k, sy * k, sz * k, r, col, null, true); };
      if (sit) { B(-0.1, 0, 0.12, 0.42, 0.34, 0.28, c); B(0.1, 0, 0.3, 0.2, 0.3, 0.26, cc); B(0.18, 0, 0.58, 0.26, 0.22, 0.2, c); B(0.36, 0, 0.6, 0.14, 0.1, 0.12, c); for (const w of [-0.08, 0.08]) { B(0.16, w, 0.78, 0.06, 0.1, 0.05, c); B(0.15, w, 0, 0.07, 0.3, 0.07, c); } B(-0.36, 0, 0.02, 0.24, 0.06, 0.07, c); }
      else { B(0, 0, 0.3, 0.66, 0.26, 0.26, c); B(0.27, 0, 0.26, 0.14, 0.28, 0.24, cc); B(0.4, 0, 0.5, 0.24, 0.22, 0.2, c); B(0.58, 0, 0.52, 0.14, 0.1, 0.12, c); for (const w of [-0.08, 0.08]) B(0.36, w, 0.7, 0.06, 0.1, 0.05, c);
        for (const [u, w] of [[0.24, 0.08], [0.24, -0.08], [-0.25, 0.08], [-0.25, -0.08]]) B(u, w, 0, 0.07, 0.32, 0.07, c); B(-0.4, 0, 0.5, 0.2, 0.06, 0.06, c); }
      nDog++;
    };
    let nCam = 0;
    const camera = (x, z, p, tripod) => {   // a camera held up to the face of the spectator p (or on a tripod in front of him), a long lens pointing where he looks
      const [sx, sz, sy] = p, y = gy(x, z), g = K.noShadow(x, z), r = Math.atan2(sz, sx), hy = tripod ? y + 1.42 * sy : y + 1.5 * sy, cx = x + sx * (tripod ? 0.45 : 0.2), cz = z + sz * (tripod ? 0.45 : 0.2);
      box(g, cx, hy - 0.06, cz, 0.12, 0.12, 0.16, r, [0.08, 0.08, 0.09], null, false); box(g, cx + sx * 0.14, hy - 0.04, cz + sz * 0.14, 0.18, 0.08, 0.08, r, tripod ? [0.86, 0.86, 0.82] : [0.12, 0.12, 0.13], null, false);
      if (tripod) { const yb = gy(cx, cz), top = [cx, hy - 0.08, cz], inn = [cx, yb - 1, cz]; for (let k = 0; k < 3; k++) { const a = r + k / 3 * TAU + 0.5, fx = cx + Math.cos(a) * 0.36, fz = cz + Math.sin(a) * 0.36, ex = Math.cos(a + PI / 2) * 0.025, ez = Math.sin(a + PI / 2) * 0.025;
        g.quadO([fx - ex, yb - 0.05, fz - ez], [fx + ex, yb - 0.05, fz + ez], [top[0] + ex, top[1], top[2] + ez], [top[0] - ex, top[1], top[2] - ez], [0.15, 0.15, 0.16], [cx, hy - 0.8, cz]); } }
      nCam++;
    };

    /* ---- the fans' camps: a blanket with people sitting on it, camping chairs, a cooler, now and then a dog; a photographer nearer the road; a banner behind ---- */
    const BAN = ['GO GO GO', 'PIKES PEAK', 'TO THE TOP!', 'NAPREJ!', 'DAJ GAS!', 'FULL SEND', '156 TURNS', 'HI MOM!', 'SUMMIT OR BUST', 'FLAT OUT!', 'GAS GAS GAS', 'ALLEZ!'];
    const plate = (x, y, z, fx, fz, W, H, slot, tilt) => {   // a two-sided cloth (bottom centre x, y, z) facing (fx, fz), its top leaning back by tilt; its atlas slot (512 x 128 cells, 2 per row), the back mirrored
      const r = [(slot % 2) * 512, Math.floor(slot / 2) * 128, (slot % 2) * 512 + 512, Math.floor(slot / 2) * 128 + 128];
      const ca = Math.cos(tilt), sa = Math.sin(tilt), ux = fz, uz = -fx, kx = -fx * H * sa, ky = H * ca, kz = -fz * H * sa;
      for (const f of [1, -1]) { const u0 = r[0] / 1024, u1 = r[2] / 1024, v1 = 1 - r[1] / 1024, v0 = 1 - r[3] / 1024, hw = W / 2 * f, ox = fx * ca * 0.015 * f, oy = sa * 0.015 * f, oz = fz * ca * 0.015 * f;
        const A = [x + ox - ux * hw, y + oy, z + oz - uz * hw], B = [x + ox + ux * hw, y + oy, z + oz + uz * hw], C = [B[0] + kx, B[1] + ky, B[2] + kz], D = [A[0] + kx, A[1] + ky, A[2] + kz];
        tb.quadO(A, B, C, D, [1, 1, 1], [x + kx / 2 - fx * ca * f, y + ky / 2 - sa * f, z + kz / 2 - fz * ca * f], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); }
    };
    let nBan = 0, nCamp = 0, ban0 = Math.floor(R() * BAN.length);
    const banner = (x, z, fx, fz, W) => {   // on two poles stuck in the slope, facing (fx, fz)
      const ux = fz, uz = -fx, pa = [x - ux * W / 2, z - uz * W / 2], pb = [x + ux * W / 2, z + uz * W / 2];
      if (![pa, pb].every(([a, b]) => pkNear(a, b).dd >= 1.5 && !hard(a, b))) return false;
      const H = W / 4, ya = gy(...pa), yb = gy(...pb), y0 = Math.max(ya, yb) + 0.7, tl = 0.3, g = K.noShadow(x, z);
      for (const [[px, pz], yy] of [[pa, ya], [pb, yb]]) box(g, px, yy - 0.2, pz, 0.06, y0 - yy + H * Math.cos(tl) + 0.35, 0.06, 0, [0.35, 0.3, 0.25], null, true);
      plate(x - fx * 0.0, y0, z, fx, fz, W - 0.1, H, ban0++ % BAN.length, tl); nBan++; return true;
    };
    const camp = (s, side, v, withBan) => {
      const q = crAt(s); if (!q) return false; const tx = q.tx, tz = q.tz, fx = -side * q.nx, fz = -side * q.nz;   // (f: towards the road)
      const [x, z] = fr(s, side, v), L = (u, w) => [x + tx * u + fx * w, z + tz * u + fz * w];
      const key = [[0, 0], [-1.4, -0.9], [1.4, -0.9], [-2.4, 0], [2.6, 0.3], [0, 1.2], [0, -1.2]].map(([u, w]) => L(u, w));
      if (pkSlope(x, z) > 0.5 || !key.every(([a, b]) => pkNear(a, b).dd >= 1.5 && !hard(a, b) && !busy(a, b, 1.1))) return false;
      if (!safeEx(x, z, 3.3)) return false;
      const th = Math.atan2(tz, tx);
      blanket(x, z, tx, tz, 2.2, 1.7);
      const n = 1 + Math.floor(R() * 2);   // sitting on it, facing the road
      for (let k = 0; k < n; k++) { const [px, pz] = L(-0.6 + k * 0.6 + (R() - 0.5) * 0.2, 0.1 + 0.55); pers(px, pz, fx + tx * (R() - 0.5) * 0.4, fz + tz * (R() - 0.5) * 0.4, true); }
      { const [cx, cz] = L(1.45 * (R() < 0.5 ? 1 : -1), -0.5); cooler(cx, cz, th + (R() - 0.5) * 0.6); }
      for (const u of R() < 0.6 ? [-2.2, 2.4] : [R() < 0.5 ? -2.2 : 2.4]) {   // camping chairs, most with someone in them
        const [px, pz] = L(u, 0.25 + 0.55), p = R() < 0.8 ? pers(px, pz, fx - tx * u * 0.08, fz - tz * u * 0.08, true, 0.29) : null;
        if (p) chair(px - p[0] * 0.55, pz - p[1] * 0.55, p[0], p[1]); else { const [cx, cz] = L(u, 0.25); chair(cx, cz, fx, fz); } }
      if (R() < 0.35) { const [dx, dz] = L(0.8 + R(), 1.1), a = R() * TAU, sit = R() < 0.5; if (!hard(dx, dz)) dog(dx, dz, sit ? fx : Math.cos(a), sit ? fz : Math.sin(a), sit); }
      if (R() < 0.6) {   // the photographer, a few metres nearer the road
        for (const u of [-1, 1.5, 3]) { const w = v - 2.4, [px, pz] = L(u, w), tr = R() < 0.35; if (pkNear(px, pz).dd < 1.6 || hard(px, pz) || busy(px, pz, 0.8)) continue;
          const lk = (R() - 0.5) * 0.8, p = pers(px, pz, fx + tx * (lk + (tr ? 0 : 0.4)), fz + tz * (lk + (tr ? 0 : 0.4)), false); if (p && !pkRedko(px, pz)) camera(px, pz, p, tr); break; }
      }
      if (withBan) { const [bx, bz] = L((R() - 0.5) * 2, -2.6 - R()); banner(bx, bz, fx, fz, 3.6 + R() * 1.2); }
      K.excl.push({ x, z, r: 3.3 }); nCamp++; return true;
    };
    const tryCamp = (s, side, withBan) => { for (const ds of [0, 7, -7, 14, -14]) for (const v of [7.5, 10, 13]) if (camp(s + ds, side, v, withBan)) return true; return false; };
    const upSide = (s) => { const [xa, za] = fr(s, 1, 8), [xb, zb] = fr(s, -1, 8); return gy(xa, za) > gy(xb, zb) ? 1 : -1; };
    // the hairpins (behind the rows of spectators, on the high side, and now and then on the low side too), the W's, Glen Cove, Devil's Playground, Boulder Park, the summit
    T.corners.forEach((c, k) => { if (c.sev < 3) return; const sm = (c.i0 + c.i1) / 2 * T.ds; if (sm < sStart + 80 || sm > sFin - 60) return;
      const up = upSide(sm); tryCamp(sm + (k % 2 ? 24 : -24), up, true); if (k % 4 === 0) tryCamp(sm - (k % 2 ? 28 : -28), -up, false); });
    for (const d of [2650, 3090, 3330, 4020, 4110, 5340, 6040]) { const s = sStart + d; tryCamp(s, upSide(s), d % 3 !== 0); }   // Glen Cove, the W's, Devil's Playground, Boulder Park, the summit
    for (const d of [3000, 3150, 3330, 4050, 5360]) { const s = sStart + d, sd = upSide(s); for (const ds of [0, 10, -10, 20]) { const [x, z] = fr(s + ds, sd, 15 + R() * 5), q = crAt(s + ds); if (safeEx(x, z, 2.9) && banner(x, z, -sd * q.nx, -sd * q.nz, 4.8)) { K.excl.push({ x, z, r: 2.9 }); break; } } }   // bigger banners up the slope

    /* ---- lit windows: the glass of the huts, the inn, the booth, the timing tower, the visitor center and the train (found by its colour in the scenery chunks),
       drawn again a few cm out in the glow mesh: warm light at dusk and at night, a faint warm tint by day ---- */
    const GL = [[0.16, 0.2, 0.25, 0], [0.16, 0.18, 0.2, 0], [0.17, 0.22, 0.27, 0], [0.1, 0.13, 0.16, 0], [0.2, 0.26, 0.3, 0], [0.13, 0.16, 0.2, 1], [0.17, 0.24, 0.3, 1], [0.12, 0.15, 0.2, 1]];   // [r, g, b, cool light]
    const warm = [[1, 0.84, 0.56], [1, 0.9, 0.68], [1, 0.8, 0.5], [1, 0.87, 0.62]], cool = [[0.95, 0.97, 1], [0.9, 0.94, 1]];
    let nWin = 0;
    for (const g of scen.map.values()) { const P = g.P, Nn = g.N, C = g.C, n = P.length;
      for (let t = 0; t < n; t += 9) { if (Math.abs(Nn[t + 1]) > 0.3) continue;
        let m = -1; for (let k = 0; k < GL.length; k++) { const c = GL[k]; let ok = true; for (let v = 0; v < 9 && ok; v += 3) ok = Math.abs(C[t + v] - c[0]) < 0.004 && Math.abs(C[t + v + 1] - c[1]) < 0.004 && Math.abs(C[t + v + 2] - c[2]) < 0.004; if (ok) { m = k; break; } }
        if (m < 0) continue;
        const o = 0.03, V = [0, 3, 6].map(v => [P[t + v] + Nn[t + v] * o, P[t + v + 1] + Nn[t + v + 1] * o, P[t + v + 2] + Nn[t + v + 2] * o]), pal = GL[m][3] ? cool : warm;
        let cl = V.map(p => pal[Math.floor(crH(Math.floor(p[0] / 2.4), Math.floor(p[1] / 2.2), Math.floor(p[2] / 2.4)) * pal.length)]);
        if (PK_REDKO) { const y0 = Math.min(V[0][1], V[1][1], V[2][1]), y1 = Math.max(V[0][1], V[1][1], V[2][1]); cl = cl.map((c, v) => { const k = lerp(0.3, 0.62, (V[v][1] - y0) / ((y1 - y0) || 1)); return [c[0] * k, c[1] * k, c[2] * k]; }); }   // (demo, round 2: a lit room, brighter towards its ceiling, not a white panel)
        glow.tri(V[0], V[1], V[2], cl[0], cl[1], cl[2]); nWin++; } }

    /* ---- the text atlas: the fans' banners (bed sheets and painted cloth, hand-lettered) above the km plates (pkRoadside) ---- */
    const bg = ['#f4f1e8', '#f3d23a', '#c8231d', '#1d3f8f', '#141416', '#f4f1e8', '#2a7a3a', '#f08a1c', '#f4f1e8', '#c8231d', '#141416', '#1d3f8f'], ink = ['#c8231d', '#141416', '#f4f1e8', '#f3d23a', '#f3d23a', '#1d3f8f', '#f4f1e8', '#141416', '#141416', '#f3d23a', '#f08a1c', '#f4f1e8'];
    for (let k = 0; k < 12; k++) { const x0 = (k % 2) * 512, y0 = Math.floor(k / 2) * 128;
      c2.fillStyle = bg[k]; c2.fillRect(x0, y0, 512, 128);
      c2.fillStyle = 'rgba(0,0,0,0.08)'; for (let q = 0; q < 5; q++) c2.fillRect(x0 + R() * 512, y0, 6 + R() * 20, 128);   // (folds in the cloth)
      if (k % 3 === 1) { c2.strokeStyle = ink[k]; c2.lineWidth = 6; c2.strokeRect(x0 + 10, y0 + 10, 492, 108); }
      c2.save(); c2.translate(x0 + 256, y0 + 66); c2.rotate((R() - 0.5) * 0.06); c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.font = (k % 4 === 2 ? 'italic ' : '') + '900 ' + (BAN[k].length > 11 ? 58 : 80) + 'px Impact, "Arial Black", Arial, sans-serif';
      c2.lineWidth = 8; c2.strokeStyle = 'rgba(0,0,0,0.25)'; c2.strokeText(BAN[k], 3, 3, 470); c2.fillStyle = ink[k]; c2.fillText(BAN[k], 0, 0, 470); c2.restore(); }
    const tx = new THREE.CanvasTexture(cv); tx.anisotropy = 4; out.ownTex.push(tx);
    if (!tb.empty) { const m = new THREE.Mesh(tb.geometry(), new THREE.MeshLambertMaterial({ map: tx })); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); K.root.add(m); }

    /* ---- the glow mesh (the reflectors of the guardrail block and pkRoadside, the windows above): its own light by the time of day, read from the fog colour
       (night: dark, dusk: warm), 1 draw; reflectors (aK = 1) lit full by day and brightest near the camera (the headlights) ---- */
    if (!glow.empty) {
      const gg = glow.geometry(), nv = gg.attributes.position.count, aK = new Float32Array(nv); aK.fill(1, 0, nRef); gg.setAttribute('aK', new THREE.BufferAttribute(aK, 1));
      const U = { uGlow: { value: 0.07 }, uDim: { value: 0.22 } }, gm = new THREE.MeshLambertMaterial({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
      gm.onBeforeCompile = (s) => { s.uniforms.uGlow = U.uGlow; s.uniforms.uDim = U.uDim;
        s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nattribute float aK; varying float vK; varying float vD;').replace('#include <project_vertex>', '#include <project_vertex>\nvK = aK; vD = -mvPosition.z;');
        s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uGlow; uniform float uDim; varying float vK; varying float vD;')
          .replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= mix(uDim, 1.0, vK);')
          .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vColor * uGlow * mix(1.0, 2.2 * clamp(1.7 - vD / 90.0, 0.45, 1.0), vK);'); };
      gm.customProgramCacheKey = () => 'pkGlow5';
      const m = new THREE.Mesh(gg, gm); m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'pkGlow';
      m.onBeforeRender = (r, sc) => { const f = sc.fog && sc.fog.color; if (!f) return; const l = 0.3 * f.r + 0.59 * f.g + 0.11 * f.b, night = l < 0.2, dusk = !night && f.r - f.b > 0.17;
        U.uGlow.value = night ? 1 : dusk ? 0.6 : 0.07; U.uDim.value = night ? 0.1 : dusk ? 0.18 : 0.22; };
      K.root.add(m);
    }
    out.pk5stats = Object.assign(out.pk5.stats, { dents: (glow.dents || []).length, camps: nCamp, banners: nBan, dogs: nDog, cams: nCam, winTris: nWin, glowV: glow.P.length / 3, reflV: nRef });
    delete out.pk5; delete out.pkGlow; delete out.pkRefl;
  }

  /* ---- round 6: plants that move: grass and shrubs swaying by the road, alpine flowers on the tundra, aspen groves, more fallen logs and rocks (own random stream) ---- */
  function pkVeg(K) {
    const R = rng(9601), { root, out, scen, excluded, onSide, P } = K, WD = 2.2, wx = Math.cos(WD), wz = Math.sin(WD);   // (the wind: as pkAmbient's flags)
    const n6 = P.n6 || (P.n6 = valueNoise2(9432, 34)), grove = valueNoise2(9405, 170), flw = valueNoise2(9611, 18), flc = valueNoise2(9612, 45), mead = valueNoise2(9613, 30);
    const sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
    // plants: one instanced mesh of 5-blade pieces (15 vertices); a piece is a grass tuft (blades from a small ring, leaning out) or, with the shrub form (aQ), a low mound of
    // 5 leafy wedges from a raised centre. Kinds: 0 grass, 1 shrub (dwarf willow above the trees), 2 flower spikes, 3 aspen suckers (the groves' undergrowth), 4 flower cushion.
    // The season: the 'color' attribute is a green probe the render's season code recolours (it is ground: normals up), the shader reads it back (green: summer, straw:
    // autumn, near white: winter) and takes its own colours: iC summer, iA autumn (flowers: the petals). Winter: most grass under the snow, the rest and the shrubs low and
    // snow-capped, no flowers; autumn: straw, rust and gold, no flowers. Only the pieces round where the camera looks are drawn (one draw, refilled every 5 m), shrinking
    // away towards the patch's edge (no edge where pieces come and go as the view moves on)
    const pos = [], aQ = [], aB = [], aN = [], nrm = [], col = [], G = rng(9602);
    for (let k = 0; k < 5; k++) {
      const a = k / 5 * TAU + (G() - 0.5) * 0.5, ca = Math.cos(a), sa = Math.sin(a), lk = 0.7 + G() * 0.3, r0 = 0.05, rt = 0.3 + G() * 0.12, n = [ca * 0.45, 1, sa * 0.45], nl = Math.hypot(n[0], 1, n[2]);
      const w0 = a - 0.62, w1 = a + 0.62, e0 = 0.85 + G() * 0.3, e1 = 0.85 + G() * 0.3, y0 = 0.25 + G() * 0.15, y1 = 0.25 + G() * 0.15, cy = 0.9 + G() * 0.1;
      const T3 = [[r0 * ca, 0, r0 * sa, 0, -sa, ca], [r0 * ca, 0, r0 * sa, 0, sa, -ca], [rt * ca, lk, rt * sa, lk, 0, 0]], S3 = [[ca * 0.06, cy, sa * 0.06, 1], [Math.cos(w0) * e0, y0, Math.sin(w0) * e0, y0], [Math.cos(w1) * e1, y1, Math.sin(w1) * e1, y1]];
      for (let v = 0; v < 3; v++) { const t = T3[v], q = S3[v]; pos.push(t[0], t[1], t[2]); aB.push(t[3], t[4], t[5], 0); aQ.push(q[0], q[1], q[2], q[3]); aN.push(n[0] / nl, 1 / nl, n[2] / nl); nrm.push(0, 1, 0); col.push(0.3, 0.5, 0.2); }
    }
    if (PL) {   // (Pikes Peak: three cards of leaves a piece, one behind another and leaning back, turned to the camera in the shader, cut out of the leaf atlas: 18 vertices)
      pos.length = aQ.length = aB.length = aN.length = nrm.length = col.length = 0;
      for (let k = 0; k < 3; k++) { const a = (k - 1) * 0.3 + (G() - 0.5) * 0.4, w = [1, 0.76, 0.86][k], h = [1, 0.7, 0.86][k], ca = Math.cos(a) * w, sa = Math.sin(a) * w; for (const [u, v] of [[-1, 0], [1, 0], [1, 1], [-1, 0], [1, 1], [-1, 1]]) {
        const X = [0, 0.3, -0.34][k] + ca * u, Z = [-0.16, 0.36, 0.08][k] + sa * u - 0.35 * v * h; pos.push(X * 0.36, v * h, Z * 0.36); aB.push(v, 0, 0, u * 0.5 + 0.5); aQ.push(X * 0.86, v * h * 1.25, Z * 0.86, v); aN.push(X * 0.3, 0.95, Z * 0.3); nrm.push(0, 1, 0); col.push(0.3, 0.5, 0.2); } }
    }
    const plV = !!PL;
    const base = new THREE.InstancedBufferGeometry();
    base.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); base.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3)); base.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
    base.setAttribute('aQ', new THREE.Float32BufferAttribute(aQ, 4)); base.setAttribute('aB', new THREE.Float32BufferAttribute(aB, 4)); base.setAttribute('aN', new THREE.Float32BufferAttribute(aN, 3));
    // where they grow: along the road, 1.8-42 m beyond the barriers, not in the snow zone, not on the crags; meadows (thin forest; grass and tundra patches above the trees) denser
    const L = [], tl0 = (x, z) => pkTreeline(x, z), add = (x, y, z, rot, sp, h, w, kind, c, a) => L.push(x, y, z, rot, sp, h, w, kind + R() * 0.98, c[0], c[1], c[2], a[0], a[1], a[2]);
    const pkVG = (c) => PKVG ? [c[0] * PKVG[0], c[1] * PKVG[1], c[2] * PKVG[2]] : c;   // (Realizem G: the grass in its measured hue, the shrubs in the leaves')
    const grassB = PL ? [0.5, 0.49, 0.335] : pkVG([0.3, 0.4, 0.16]), grassA = PL ? [0.485, 0.46, 0.335] : pkVG([0.44, 0.45, 0.23]), strawB = PL ? [0.66, 0.56, 0.4] : [0.68, 0.56, 0.3], strawA = PL ? [0.57, 0.475, 0.36] : [0.62, 0.47, 0.3], shrubB = PL ? [0.255, 0.295, 0.205] : pkLT([0.17, 0.3, 0.12]), willow = PL ? [0.405, 0.388, 0.283] : pkLT([0.3, 0.38, 0.19]);
    const shrubAut = [[0.64, 0.26, 0.1], [0.74, 0.5, 0.13], [0.55, 0.2, 0.12]], aspS = PL ? [0.25, 0.315, 0.17] : [0.27, 0.41, 0.14], aspA = [[0.93, 0.72, 0.13], [0.95, 0.62, 0.1], [0.88, 0.76, 0.2]];
    const petals = [[0.58, 0.32, 0.8], [0.97, 0.8, 0.14], [0.96, 0.96, 0.92], [0.92, 0.46, 0.66], [0.38, 0.52, 0.92]], flStem = PL ? [0.36, 0.37, 0.235] : [0.28, 0.4, 0.17];
    const nK = [0, 0, 0, 0, 0];
    const piece = (x, z, big) => {   // one plant at (x, z) (big: a meadow's centre), false where none may grow
      const nn = pkNear(x, z), dd = nn.dd, hn = nn.hn, vg = dd < 1.8; if (nn.i < 0 || dd > 42 || vg && nn.d < K.w + 1.7) return false;   // (vg: inside the barrier line, on the verge beyond the gravel: grass only)
      const y = vg ? Math.max(pkGround(x, z) + 0.05, hn - 0.12) : pkGround(x, z); if (y > 332 || excluded(x, z)) return false;
      const sl = vg ? 0 : pkSlope(x, z); if (sl > 0.85) return false;
      const tl = tl0(x, z), above = y > tl - 6, r2 = R(), r3 = R(), rot = R() * TAU, sink = 0.05 + sl * 0.3;
      const gv = grove(x, z), inGrove = y < 150 && y < tl - 35 && gv > 0.55;
      let kind = 0;
      if (vg) kind = 0; else if (inGrove && r2 < 0.2 + 0.5 * sstep(0.55, 0.66, gv)) kind = 3;
      else if (above && y < 322 && flw(x, z) > 0.58 && r2 < 0.75) kind = r3 < 0.55 ? 2 : 4;
      else if (r2 < (above ? 0.1 : 0.22)) kind = 1;
      nK[kind]++;
      if (kind === 0) { const hk = (above ? 0.75 : 1) * (big ? 1.15 : 1); add(x, y - 0.04, z, rot, 1.3 + R() * 0.7, (0.4 + R() * 0.4) * hk, 0.09 + R() * 0.05, 0, vary(above ? grassA : grassB, R, 0.22), vary(above ? strawA : strawB, R, 0.18)); }
      else if (kind === 1) { const s = above ? 0.4 + R() * 0.3 : 0.55 + R() * 0.5; add(x, y - sink * s * 2, z, rot, s, above ? 0.28 + R() * 0.15 : 0.45 + R() * 0.45, 0, 1, vary(above ? willow : shrubB, R, 0.2), vary(shrubAut[Math.floor(R() * 3)], R, 0.15)); }
      else if (kind === 3) { const s = 0.5 + R() * 0.45; add(x, y - sink * s * 2, z, rot, s, 1 + R() * 1.1, 0, 3, vary(aspS, R, 0.18), vary(aspA[Math.floor(R() * 3)], R, 0.1)); }
      else { const pi = R() < 0.8 ? Math.floor(flc(x, z) * 9.999) % 5 : Math.floor(R() * 5), pc = vary(petals[pi], R, 0.1);
        if (kind === 2) add(x, y - 0.03, z, rot, 0.6 + R() * 0.3, 0.26 + R() * 0.16, 0.04, 2, vary(flStem, R, 0.2), pc);
        else add(x, y - 0.03 - sl * 0.1, z, rot, 0.22 + R() * 0.16, 0.1 + R() * 0.06, 0, 4, vary(willow, R, 0.2), pc); }
      return true;
    };
    for (let s = 12; s < T.len - 12; s += 1.1) for (const side of [-1, 1]) for (let q = 0; q < 3; q++) {
      const o = 1.8 + Math.pow(R(), 1.7) * 40, jx = (R() - 0.5) * 3, jz = (R() - 0.5) * 3, r1 = R(), [x0, z0] = onSide(s, side, o), x = x0 + jx, z = z0 + jz;
      const i = T.idx(s), tl = tl0(x, z), above = T.hy[i] > tl - 6, far = sstep(42, 20, o);
      const m = above ? Math.max(sstep(0.42, 0.75, P.n4(x, z)), sstep(0.56, 0.76, n6(x * 0.6 + 40, z * 0.6)), sstep(0.55, 0.72, mead(x, z))) : Math.max(sstep(0.42, 0.28, P.n3(x * 1.3 + 100, z * 1.3)), sstep(0.6, 0.75, mead(x, z)) * 0.8);
      const p = (0.2 + 0.8 * m + 0.35 * sstep(9, 2, o)) * far * sstep(334, 316, T.hy[i]);
      if (r1 > p || !piece(x, z, m > 0.6)) continue;
      const nc = Math.floor(R() * (1.5 + 4 * m));   // (a clump round it)
      for (let k = 0; k < nc; k++) { const a = R() * TAU, d = 0.5 + R() * 1.4; piece(x + Math.cos(a) * d, z + Math.sin(a) * d, false); }
    }
    for (let s = 12; s < T.len - 12; s += 0.8) for (const side of [-1, 1]) {   // the verge strip: tufts in clumps just beyond the gravel
      const i = T.idx(s), lo = K.w + 1.8 - (side > 0 ? T.br[i] : T.bl[i]), o = lo + Math.pow(R(), 1.3) * (10 - lo), [x0, z0] = onSide(s, side, o), x = x0 + (R() - 0.5) * 1.5, z = z0 + (R() - 0.5) * 1.5, r1 = R();
      const m = Math.max(sstep(0.35, 0.7, mead(x, z)), sstep(0.42, 0.75, P.n4(x, z)));
      if (r1 > (0.45 + 0.45 * m) * sstep(334, 316, T.hy[i]) || !piece(x, z, false)) continue;
      const nc = Math.floor(R() * (1.5 + 2.5 * m));
      for (let k = 0; k < nc; k++) { const a = R() * TAU, d = 0.4 + R() * 1.1; piece(x + Math.cos(a) * d, z + Math.sin(a) * d, false); }
    }
    // stored by 16 m cells (each cell's pieces together), drawn nearest cells first up to CAP
    if (PK_REDKO && K.ustja) for (let k = L.length - 14; k >= 0; k -= 14) if (K.ustja.some(e => (L[k] - e[0]) ** 2 + (L[k + 2] - e[1]) ** 2 < e[2] * e[2])) L.splice(k, 14);   // (none on the asphalt of a side road's mouth; taken out here: the draws above stay the same)
    const NI = L.length / 14, CS = 16, cells = new Map(), key = (cx, cz) => (cx + 4096) * 8192 + cz + 4096;
    for (let k = 0; k < NI; k++) { const c = key(Math.floor(L[k * 14] / CS), Math.floor(L[k * 14 + 2] / CS)); let a = cells.get(c); if (!a) cells.set(c, a = []); a.push(k); }
    const sP = new Float32Array(NI * 4), sS = new Float32Array(NI * 4), sC = new Float32Array(NI * 3), sA = new Float32Array(NI * 3), span = new Map(); let o = 0;
    for (const [c, a] of cells) { span.set(c, [o, a.length]); for (const k of a) { const b = k * 14; sP.set(L.slice(b, b + 4), o * 4); sS.set(L.slice(b + 4, b + 8), o * 4); sC.set(L.slice(b + 8, b + 11), o * 3); sA.set(L.slice(b + 11, b + 14), o * 3); o++; } }
    // the patch: full size out to RF - FW from the point the camera looks at this frame, shrunk to nothing at RF (the shader); filled out to RF + DR round the point of
    // the last refill (DR: how far the look point may get from it before the next refill is drawn), nearest cells first (up to ~1850 pieces within 52 m of the road on
    // the hairpins, ~800 on average)
    const CAP = 2000, RF = 46, FW = 14, DR = 8, M = Math.ceil((RF + DR) / CS), win = [], uL = { value: new THREE.Vector3(0, 0, RF) };
    for (let b = -M; b <= M; b++) for (let a = -M; a <= M; a++) win.push([a, b, 0]);
    const mk = (n) => { const at = new THREE.InstancedBufferAttribute(new Float32Array(CAP * n), n); at.setUsage(THREE.DynamicDrawUsage); return at; };
    const iP = mk(4), iS = mk(4), iC = mk(3), iA = mk(3);
    base.setAttribute('iP', iP); base.setAttribute('iS', iS); base.setAttribute('iC', iC); base.setAttribute('iA', iA); base.instanceCount = 0; base.setDrawRange(0, 0);
    const uT0 = { value: 0 }, mat = new THREE.MeshLambertMaterial({ vertexColors: true, side: THREE.DoubleSide });
    mat.onBeforeCompile = (sh) => {
      sh.uniforms.uT = (out.dyn.pkAmb && out.dyn.pkAmb.uT) || uT0;   // (pkAmbient's clock)
      sh.uniforms.uPkL = uL;   // (the look point x, z and where the pieces have shrunk to nothing round it)
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute vec4 aQ;\nattribute vec4 aB;\nattribute vec3 aN;\nattribute vec4 iP;\nattribute vec4 iS;\nattribute vec3 iC;\nattribute vec3 iA;\nuniform float uT;\nuniform vec3 uPkL;\nvarying vec3 vPkC;')
        .replace('#include <beginnormal_vertex>', [
        'float pkK = floor( iS.w ), pkSd = fract( iS.w ), pkF = step( 0.5, pkK ) * ( 1.0 - step( 1.5, pkK ) ) + step( 2.5, pkK );   // pkF: the shrub form (kinds 1, 3, 4)',
        'float pkWn = step( 0.7, min( color.r, min( color.g, color.b ) ) ), pkSu = ( 1.0 - pkWn ) * step( color.r * 1.3, color.g ), pkAu = 1.0 - pkWn - pkSu;   // the season (the probe)',
        'float pkFl = step( 1.5, pkK ) * ( 1.0 - step( 2.5, pkK ) ) + step( 3.5, pkK );   // flowers',
        'float pkH = mix( aB.x, aQ.w, pkF ), pkC = cos( iP.w ), pkS = sin( iP.w );',
        'float pkVis = ( 1.0 - pkFl * ( 1.0 - pkSu ) - ( 1.0 - pkF ) * pkWn * step( 0.4, pkSd ) ) * ( 1.0 - smoothstep( uPkL.z - ' + FW.toFixed(1) + ', uPkL.z, distance( iP.xz, uPkL.xy ) ) );   // (no flowers but in summer; winter: most grass under the snow; shrinking away towards the patch\'s edge)',
        'float pkHy = iS.y * mix( 1.0, mix( 0.45, 0.7, pkF ), pkWn ) * pkVis;',
        'vec3 pkL = mix( vec3( position.x * iS.x + aB.y * iS.z, position.y, position.z * iS.x + aB.z * iS.z ), vec3( aQ.x * iS.x, aQ.y, aQ.z * iS.x ), pkF ) * vec3( pkVis, pkHy, pkVis );',
        'vec3 objectNormal = mix( aN, normalize( vec3( aQ.x * 0.8, 1.0, aQ.z * 0.8 ) ), pkF );',
        'objectNormal = vec3( objectNormal.x * pkC - objectNormal.z * pkS, objectNormal.y, objectNormal.x * pkS + objectNormal.z * pkC );',
        '#ifdef USE_TANGENT\nvec3 objectTangent = vec3( tangent.xyz );\n#endif',
        '{ vec3 c1 = mix( iC * ( 0.5 + 0.8 * pkH ) + vec3( 0.1, 0.08, 0.0 ) * pkH, iA, smoothstep( 0.5, 0.85, pkH ) * pkFl ), c2 = iA * ( 0.6 + 0.5 * pkH );',
        '  vec3 sn = vec3( 0.9, 0.93, 0.98 ), c3 = mix( mix( sn, iA * 0.8, smoothstep( 0.25, 1.0, pkH ) ), mix( iA * 0.4 + 0.06, sn, smoothstep( 0.55, 0.9, pkH ) ), pkF );',
        '  vPkC = c1 * pkSu + c2 * pkAu + c3 * pkWn; }'].join('\n'))
        .replace('#include <begin_vertex>', [
        'vec3 transformed = vec3( pkL.x * pkC - pkL.z * pkS, pkL.y, pkL.x * pkS + pkL.z * pkC );',
        '{ vec2 pkW = vec2( ' + wx.toFixed(4) + ', ' + wz.toFixed(4) + ' ); float ph = dot( iP.xz, pkW ) * 0.09;   // (gusts roll downwind)',
        '  float g = 0.55 + 0.35 * sin( uT * 1.2 - ph ) + 0.2 * sin( uT * 2.9 - ph * 1.7 + pkSd * 3.0 ), fl = sin( uT * 4.7 + pkSd * 40.0 ) * ( 0.25 + 0.5 * step( 2.5, pkK ) * ( 1.0 - step( 3.5, pkK ) ) );',
        '  float a = ( 0.1 + 0.2 * smoothstep( 0.0, 420.0, iP.y ) ) * pkH * pkH * pkHy * mix( 1.0, 0.45, pkF );   // (stronger higher up)',
        '  transformed.xz += pkW * a * g + vec2( -pkW.y, pkW.x ) * a * fl * 0.5; transformed.y -= a * a * 0.8; }',
        'transformed += iP.xyz;'].join('\n'));
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying vec3 vPkC;').replace('#include <color_fragment>', 'diffuseColor.rgb *= vPkC;')
        .replace('( gl_FrontFacing ) ? vLightFront : vLightBack', 'vLightFront').replace('( gl_FrontFacing ) ? vIndirectFront : vIndirectBack', 'vIndirectFront');   // (both sides of a blade lit alike)
    };
    const pkZG = PK_REDKO ? 'if ( plC > 3.5 ) vPkC = mix( vPkC, dot( vPkC, vec3( 0.3, 0.59, 0.11 ) ) * mix( vec3( 0.82, 1.12, 0.64 ), vec3( 0.95, 1.07, 0.66 ), smoothstep( 190.0, 290.0, iP.y ) ), 0.85 * pkSu );   // (P18: green at the end of June)' : '';
    if (plV) { const f0 = mat.onBeforeCompile; mat.onBeforeCompile = (sh) => { f0(sh); sh.uniforms.uPl = { value: plTex() };
      sh.vertexShader = sh.vertexShader.replace('varying vec3 vPkC;', 'varying vec3 vPkC;\nvarying vec2 vPlU;\nvarying vec4 vPlP;').replace('iA, smoothstep( 0.5, 0.85, pkH ) * pkFl )', 'iA, 0.0 )').replace('iC * ( 0.5 + 0.8 * pkH ) + vec3( 0.1, 0.08, 0.0 ) * pkH', 'iC * ( 0.84 + 0.3 * pkH ) + vec3( 0.04, 0.035, 0.02 ) * pkH')
        .replace('float pkH = mix( aB.x, aQ.w, pkF ), pkC = cos( iP.w ), pkS = sin( iP.w );', 'vec2 pkRt = normalize( vec2( viewMatrix[ 0 ][ 0 ], viewMatrix[ 2 ][ 0 ] ) ); float pkH = aB.x, pkYw = ( fract( iP.w * 3.7 ) - 0.5 ) * 0.7, pkC = pkRt.x * cos( pkYw ) - pkRt.y * sin( pkYw ), pkS = pkRt.x * sin( pkYw ) + pkRt.y * cos( pkYw );')   // (P18: turned to the camera: crossed cards were seen from above as the arms of a star)
        .replace('transformed += iP.xyz;', [
        'transformed += iP.xyz;',
        'float plC = pkK < 0.5 ? 5.0 : pkK < 1.5 ? ( iP.y > 236.0 ? 6.0 : 4.0 ) : pkK < 2.5 ? 5.0 : pkK < 3.5 ? 3.0 : 6.0;   // (grass, shrub, above the trees a low mat of willow, flower spikes, suckers and cushions)',
        pkZG,
        'vPlP = vec4( mix( vec3( dot( iA, vec3( 0.33 ) ) ), iA, 0.85 ), pkK > 3.5 ? 2.0 : pkFl * pkH );   // (P18, 3. krog: the petals, and where on the plant they sit)',
        'vPlU = vec2( ( mod( plC, 4.0 ) + 0.02 + 0.96 * abs( aB.w - step( 0.5, fract( pkSd * 7.0 ) ) ) ) / 4.0, ( pkK > 2.5 && pkK < 3.5 ? 0.09 + 0.88 * aB.x : plC < 4.5 ? 1.52 + 0.47 * aB.x : plC > 5.5 ? 1.01 + 0.98 * aB.x : 1.006 + 0.478 * aB.x ) / 2.0 ); if ( plC > 3.5 && plC < 4.5 || plC > 5.5 ) transformed.y += 0.28 * iS.x * pkVis;   // (the cell\'s lower half: the plant from the side; P18: the low shrubs and cushions the upper one, the patch from above, lifted clear of the ground that cut them off in a straight line; the suckers the round crown of cell 3; every other one mirrored)'].join('\n'));
      sh.fragmentShader = sh.fragmentShader.replace('varying vec3 vPkC;', 'varying vec3 vPkC;\nvarying vec2 vPlU;\nvarying vec4 vPlP;\nuniform sampler2D uPl;').replace('diffuseColor.rgb *= vPkC;', ['vec4 plT = texture2D( uPl, vPlU ); if ( plT.a < 0.42 ) discard; vec3 plB = vPkC * plT.r * vec3( 1.18, 1.1, 1.1 );',
        'if ( vPlP.a > 0.35 ) { vec2 plG = vPlU * vec2( 4.0, 2.0 ) * ( vPlP.a > 1.5 ? 2.6 : 3.6 ), plD = floor( plG ); float plR = fract( sin( dot( plD, vec2( 12.9898, 78.233 ) ) ) * 437.585 );',
        '  plB = mix( plB, vPlP.rgb * ( 0.75 + 0.35 * plT.r ), ( 1.0 - smoothstep( 0.3, 0.44, length( fract( plG ) - 0.5 - 0.4 * ( vec2( plR, fract( plR * 17.0 ) ) - 0.5 ) ) ) ) * step( 0.12, plR ) * smoothstep( 0.35, 0.5, vPlP.a ) ); }   // (small heads among the leaves: the whole top of a card in the petals\' colour stood there like a violet bird)',
        'diffuseColor.rgb *= plB;'].join('\n')); }; }
    mat.customProgramCacheKey = () => plV ? (pkZG ? 'pkVegL7' : 'pkVegL5') : 'pkVeg';
    const mesh = new THREE.Mesh(base, mat); mesh.frustumCulled = false; mesh.receiveShadow = true; mesh.name = 'pkVeg'; root.add(mesh);
    // refill when the point the camera looks at (its ray to the ground; not far ahead of a low camera) is 5 m from the last refill's; the new pieces are drawn from
    // the next frame (their buffers go up to the GPU before it draws: count and data stay in step), the shrinking from where the camera looks in every frame
    const st = { at: null, pend: null, fx: 0, fz: 0, rc: 0 };
    const fill = (fx, fz) => {   // the cells within RF + DR of (fx, fz), nearest first (their squares' distance); rc: how far round it every piece is in (less where CAP cut it)
      const c0 = Math.floor(fx / CS), c1 = Math.floor(fz / CS), R = RF + DR; let n = 0, rc = R;
      for (const w of win) { const x0 = (c0 + w[0]) * CS, z0 = (c1 + w[1]) * CS; w[2] = Math.hypot(Math.max(0, x0 - fx, fx - x0 - CS), Math.max(0, z0 - fz, fz - z0 - CS)); }
      win.sort((p, q) => p[2] - q[2] || p[0] - q[0] || p[1] - q[1]);   // (equal distances by the cell: not by the last view's order)
      for (const [a, b, dc] of win) { if (dc >= R) break; const sp = span.get(key(c0 + a, c1 + b)); if (!sp) continue; const m = Math.min(sp[1], CAP - n);
        if (m > 0) { const s0 = sp[0]; iP.array.set(sP.subarray(s0 * 4, (s0 + m) * 4), n * 4); iS.array.set(sS.subarray(s0 * 4, (s0 + m) * 4), n * 4); iC.array.set(sC.subarray(s0 * 3, (s0 + m) * 3), n * 3); iA.array.set(sA.subarray(s0 * 3, (s0 + m) * 3), n * 3); n += m; }
        if (m < sp[1]) { rc = dc; break; } }
      for (const at of [iP, iS, iC, iA]) { at.updateRange.offset = 0; at.updateRange.count = Math.max(1, n) * at.itemSize; at.needsUpdate = true; }
      return [n, fx, fz, rc];
    };
    mesh.onBeforeRender = (r, sc, cam) => {
      if (st.pend) { const n = st.pend[0]; base.instanceCount = n; base.setDrawRange(0, n ? Infinity : 0); st.fx = st.pend[1]; st.fz = st.pend[2]; st.rc = st.pend[3]; st.pend = null; }
      const e = cam.matrixWorld.elements, cx = e[12], cy = e[13], cz = e[14], fx = -e[8], fy = -e[9], fz = -e[10], gy = pkGround(cx, cz);
      let d = Math.min(160, Math.max(0, cy - gy) / Math.max(0.02, -fy)); if (cy - gy < 6) d = Math.min(d, 30);
      const px = cx + fx * d, pz = cz + fz * d;
      if (!st.at || Math.hypot(px - st.at[0], pz - st.at[1]) > 5) { st.at = [px, pz]; st.pend = fill(px, pz); }
      uL.value.set(px, pz, Math.min(RF, st.rc - Math.hypot(px - st.fx, pz - st.fz)));   // (shrunk to nothing before the drawn pieces end: all within rc of the drawn refill's point are in)
    };
    out.dyn.pkVeg = () => {   // (World.update without a car: the buffers in a fixed state, so the world's fingerprint does not depend on the last view)
      for (const at of [iP, iS, iC, iA]) at.array.fill(0); const f = fill(0, 0); base.instanceCount = f[0]; base.setDrawRange(0, f[0] ? Infinity : 0);
      st.pend = null; st.at = null; st.fx = st.fz = 0; st.rc = f[3]; uL.value.set(0, 0, RF); };
    // more fallen logs and scattered rocks in the forest near the road (merged into the scenery; own stream)
    const logC = [0.46, 0.4, 0.33], moss = [0.3, 0.36, 0.17], graniteF = [[0.5, 0.47, 0.44], [0.46, 0.44, 0.42], [0.54, 0.49, 0.45]];
    let nLog = 0, nRock = 0;
    const log = (x, z, L, rb, a0) => {   // a weathered log lying across the slope (along the contour), mossy on top, a broken stub or two
      const gx = pkGround(x + 2, z) - pkGround(x - 2, z), gz = pkGround(x, z + 2) - pkGround(x, z - 2), ga = Math.hypot(gx, gz) > 0.2 ? Math.atan2(gz, gx) + Math.PI / 2 : a0, a = ga + (R() - 0.5) * 0.6;
      const ca = Math.cos(a), sa = Math.sin(a), p0 = [x - ca * L / 2, 0, z - sa * L / 2], p1 = [x + ca * L / 2, 0, z + sa * L / 2];
      if (pkNear(p0[0], p0[2]).dd < 2 || pkNear(p1[0], p1[2]).dd < 2 || excluded(p0[0], p0[2]) || excluded(p1[0], p1[2])) return false;
      p0[1] = pkGround(p0[0], p0[2]) + rb * 0.55; p1[1] = pkGround(p1[0], p1[2]) + rb * 0.5; const ym = pkGround(x, z) + rb * 0.55;
      if (Math.abs((p0[1] + p1[1]) / 2 - ym) > 0.3) return false;   // (no bridges over hollows)
      const g = scen.get(x, z), c = vary(logC, R, 0.2), mc = vary(moss, R, 0.2), cm = [lerp(c[0], mc[0], 0.6), lerp(c[1], mc[1], 0.6), lerp(c[2], mc[2], 0.6)], cb = sh(c, 0.55), end = [0.7, 0.58, 0.42], n = 5, px = -sa, pz = ca;
      const ring = (p, r) => { const o = []; for (let k = 0; k < n; k++) { const t = k / n * TAU + 0.3; o.push([p[0] + px * Math.cos(t) * r, p[1] + Math.sin(t) * r, p[2] + pz * Math.cos(t) * r]); } return o; };
      if (PL) { plHlod(g, x, z, p0, p1, rb, 811); if (R() < 0.6) for (let k = 0; k < 3; k++) R(); nLog++; return true; }
      const A0 = ring(p0, rb), A1 = ring(p1, rb * 0.75), mid = [x, (p0[1] + p1[1]) / 2, z], cl = (p, q) => p[1] > q[1] + rb * 0.5 ? cm : p[1] < q[1] - rb * 0.3 ? cb : c;
      for (let k = 0; k < n; k++) { const j = (k + 1) % n; g.quadO(A0[k], A1[k], A1[j], A0[j], null, mid, null, [cl(A0[k], p0), cl(A1[k], p1), cl(A1[j], p1), cl(A0[j], p0)]); }
      for (let k = 1; k < n - 1; k++) { g.triO(A0[0], A0[k], A0[k + 1], end, mid); g.triO(A1[0], A1[k], A1[k + 1], sh(end, 0.85), mid); }
      if (R() < 0.6) { const f = 0.3 + R() * 0.4, q = [lerp(p0[0], p1[0], f), lerp(p0[1], p1[1], f) + rb * 0.4, lerp(p0[2], p1[2], f)], sd = R() < 0.5 ? -1 : 1, bl = 0.5 + R() * 0.7;   // a broken branch stub
        const t = [q[0] + px * sd * bl * 0.7 + ca * bl * 0.3, q[1] + bl * 0.6, q[2] + pz * sd * bl * 0.7 + sa * bl * 0.3], rr = rb * 0.3;
        for (let k = 0; k < 3; k++) { const e0 = k / 3 * TAU, e1 = e0 + TAU / 3; g.triO([q[0] + Math.cos(e0) * rr, q[1], q[2] + Math.sin(e0) * rr], t, [q[0] + Math.cos(e1) * rr, q[1], q[2] + Math.sin(e1) * rr], c, [q[0], q[1] - 1, q[2]], sh(c, 1.15), c); } }
      nLog++; return true;
    };
    const stone = (x, z, r) => {   // a grey granite stone, half sunk, lichen and moss on top (a 5-sided ring, a bulge, a top point: 15 faces)
      const y = pkGround(x, z) - r * 0.2 - pkSlope(x, z) * r * 0.5, g = scen.get(x, z), c = vary(graniteF[Math.floor(R() * 3)], R, 0.14), mc = vary(moss, R, 0.25), a0 = R() * TAU, B = [], M = [], sy = 0.55 + R() * 0.3;
      for (let k = 0; k < 5; k++) { const a = a0 + k / 5 * TAU, rb = r * (0.85 + R() * 0.3), rm = r * (0.75 + R() * 0.3); B.push([x + Math.cos(a) * rb, y, z + Math.sin(a) * rb]); M.push([x + Math.cos(a + 0.4) * rm, y + r * sy * (0.75 + R() * 0.3), z + Math.sin(a + 0.4) * rm]); }
      const top = [x + (R() - 0.5) * r * 0.4, y + r * sy * (1.2 + R() * 0.3), z + (R() - 0.5) * r * 0.4], inn = [x, y + r * 0.3, z], cB = sh(c, 0.72), cT = R() < 0.6 ? [lerp(c[0], mc[0], 0.55), lerp(c[1], mc[1], 0.55), lerp(c[2], mc[2], 0.55)] : sh(c, 1.1);
      if (PL) { nRock++; plSkala(x, y, z, r, r * sy * 0.62, r * 0.85, a0, c, null, 0.35, 1); return; }
      for (let k = 0; k < 5; k++) { const j = (k + 1) % 5; g.quadO(B[k], B[j], M[j], M[k], null, inn, null, [cB, cB, c, c]); g.triO(M[k], M[j], top, c, inn, c, cT); }
      nRock++;
    };
    for (let s = 10; s < T.len - 10; s += 9) for (const side of [-1, 1]) {
      const i = T.idx(s), u = R(), o = 2.2 + Math.pow(R(), 1.3) * 24, [x, z] = onSide(s, side, o), a0 = R() * TAU, L = 3 + R() * 6, rb = 0.14 + R() * 0.16, nS = 1 + Math.floor(R() * 3);
      const y = pkGround(x, z), tl = pkTreeline(x, z); if (y > tl - 8 || u > 0.32 || excluded(x, z) || pkSlope(x, z) > 0.8 || pkNear(x, z).dd < 2) continue;
      if (u < 0.17) log(x, z, L, rb, a0);
      else for (let k = 0; k < nS; k++) { const a = R() * TAU, d = k ? 0.8 + R() * 2.5 : 0, sx = x + Math.cos(a) * d, sz = z + Math.sin(a) * d, r = (k ? 0.15 + R() * 0.3 : 0.3 + R() * 0.45);
        if (pkNear(sx, sz).dd >= 1.5 + r && !excluded(sx, sz)) stone(sx, sz, r); }
    }
    out.pkVegStats = { plants: NI, kinds: nK, cells: cells.size, logs: nLog, rocks: nRock };
  }

  // the side roads (pkJunctions; buildPikes breaks the Highway's white edge line across their mouths): where the real course has them, as far as the modelled mountain allows (s, side, the angle they leave at; picked by
  // trying route() along the stretch: the least climb, clear of the scenery, off the rails and the tight bends)
  const PK_JN = [
    { s: 310, sd: 1, a: 1.2, L: 46, W: 6, fl: 4, lot: 5.5, cars: 5, close: 'bar', marshal: 1, name: 'CRYSTAL CREEK', sub: 'Visitor Center · Reservoir' },
    { s: 580, sd: -1, a: 2.3, L: 46, W: 4.2, fl: 2.5, gravel: 1, close: 'gate', vol: 1, name: 'FOREST ROAD 330', sub: 'Catamount Trail', col: '#1f5a3a' },
    { s: 1078, sd: 1, a: 1.2, L: 44, W: 5.4, fl: 2.5, gravel: 1, close: 'bar', vol: 1, name: 'HALFWAY PICNIC GROUND', sub: 'Picnic loop · Restrooms' },
    { s: 1602, sd: 1, a: 1.95, L: 46, W: 4.2, fl: 2.5, gravel: 1, close: 'gate', name: 'FOREST ROAD 334', sub: 'Limber Pine Trail', col: '#1f5a3a' },
    { s: 2078, sd: -1, a: 1.95, L: 50, W: 4.6, fl: 3, gravel: 1, close: 'gate', vol: 1, name: 'SKI AREA ROAD', sub: 'Service vehicles only', col: '#1f5a3a' },
    { s: 2232, cross: 1, a: 1.3, L: 18, W: 1.8, fl: 0.8, dirt: 1, name: 'ELK PARK TRAIL' },
    { s: 2779, sd: -1, a: Math.PI / 2, apron: 2.2, W: 5.2, fl: 2, close: 'tape', vol: 1, name: 'GLEN COVE', sub: 'Inn · Gift shop · Parking' },
    { s: 2990, sd: 1, a: 1.95, L: 40, W: 3.8, fl: 2.2, gravel: 1, close: 'gate', open: 1 },   // (the two gravel service roads on the W's: OpenStreetMap; open: the guardrail and the foam blocks broken across the mouth)
    { s: 3174, sd: 1, a: 1.95, L: 34, W: 3.8, fl: 2.2, gravel: 1, close: 'gate' },
    { s: 3642, sd: 1, a: 1.57, L: 40, W: 4.4, fl: 3, gravel: 1, lot: 4, cars: 3, close: 'tape', vol: 1, name: 'ELK PARK TRAILHEAD', sub: 'Barr Trail · Hikers' },
    { s: 4020, sd: -1, a: 1.57, L: 40, W: 6, fl: 4, lot: 5.5, cars: 6, gravel: 1, close: 'bar', marshal: 1, name: "DEVIL'S PLAYGROUND", sub: 'Parking · Crags Trail' },
    { s: 6244, sd: -1, a: 1.2, L: 36, W: 6, fl: 4, lot: 5.5, cars: 5, close: 'bar', marshal: 1, name: 'SUMMIT PARKING', sub: 'Lot B · Shuttle' },
  ];
  /* ---- round 6: side roads: junctions, turn-offs and car-park entrances along the course, closed for the race (own random stream) ---- */
  // both roads have them on the sides and under the names of OpenStreetMap (docs/proge/pikes-osm.md): key = the entry's s, null = no such road or trail
  // meets the Highway there, an object = what differs
  const PK_JN_OSM = {
    580: { name: null, sub: null },   // (the unnamed service road; the numbered forest road is 334C, below)
    1602: null, 2232: null, 3642: null,
    3174: { s: 3140, sd: -1, a: 1.57, open: 1 },   // (open: the guardrail broken across the mouth)
    4020: { s: 4050, sd: 1 },
  };
  const pkJN = () => PK_JN.filter(J => PK_JN_OSM[J.s] !== null).map(J => Object.assign({}, J, PK_JN_OSM[J.s]))
    .concat({ s: 400, sd: -1, a: 1.95, L: 46, W: 4.2, fl: 2.5, gravel: 1, close: 'gate', name: 'FOREST ROAD 334C', sub: 'Service road', col: '#1f5a3a' }).concat(T.def.id !== 'pikes' ? [] : [2834, 2866].map(d => ({ s: T.startS + d, sd: 1, a: Math.PI / 2, apron: 0.9, W: 5.2, fl: 2, close: 'tape', open: 1, asph: [0.3, 0.305, 0.342] })))   // (the two mouths of Glen Cove's surfaced car park, js/world-pikes-osm.js)
      .sort((a, b) => a.s - b.s);
  // the mouths of the side roads marked open on one side, [from, to] along the course where each crosses the barrier line (w: the road's half width):
  // nothing for the look stands across them (the barrier line itself, what the cars touch, stays as it is)
  const pkMouths = (side, w) => pkJN().filter(J => J.open && J.sd === side).map(J => {
    const sm = J.s + ((side > 0 ? T.br : T.bl)[T.idx(J.s)] - w) / Math.tan(J.a), h = (J.W / 2 + 1) / Math.sin(J.a); return [sm - h, sm + h]; });
  function pkJunctions(K) {
    const R = rng(9621), { scen, w, N } = K, gy = pkGround, out = K.out, PI = Math.PI, ds = T.ds;
    const rail = out.pkRail || [new Uint8Array(N), new Uint8Array(N)]; delete out.pkRail;
    const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
    const near = (x, z) => { const n = pkNear(x, z); return { i: n.i, dd: n.i < 0 ? 999 : n.dd, lat: n.lat }; };
    const gcol = (x, z) => sh(pkGCol(x, z), pkGMean);   // the ground's own colour (as the gravel pull-outs' outer ring: no seam where they meet)
    // the surface the side roads lie on: the asphalt (flat across), the gravel strip, the verge (its cross-section per sample as buildPikes lays it, lifted onto the ground), the terrain
    const vc = new Map(), sw = 0.9;
    const vProf = (i, sd) => { const k = i * 2 + (sd > 0 ? 1 : 0); let p = vc.get(k); if (p) return p;
      const bar = sd > 0 ? T.br[i] : T.bl[i], lift = (o, h) => { const q = sd * o; return [o, Math.max(h, gy(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) + 0.05 - T.hy[i])]; };
      p = [[w, 0.02], [w + sw, -0.02], lift(Math.max(w + sw + 0.6, bar - 2.5), -0.02 - 0.2 * (1 - 2.5 / Math.max(2.6, bar - w - sw))), lift(bar, -0.22), lift(bar + 1.4, -0.62)]; vc.set(k, p); return p; };
    const vAt = (i, sd, o) => { const p = vProf(i, sd); if (o <= w) return 0.02; for (let k = 0; k + 1 < p.length; k++) if (o <= p[k + 1][0]) return lerp(p[k][1], p[k + 1][1], (o - p[k][0]) / Math.max(1e-6, p[k + 1][0] - p[k][0])); return -1e9; };
    const under = (x, z) => { const n = pkNear(x, z), i = n.i, lat = n.lat; if (i < 0) return gy(x, z);
      const sd = lat > 0 ? 1 : -1, o = Math.abs(lat), f = clamp(i + ((x - T.px[i]) * T.tx[i] + (z - T.pz[i]) * T.tz[i]) / ds, 0, N - 1.001), i0 = Math.floor(f), t = f - i0;
      return Math.max(gy(x, z), lerp(T.hy[i0] + vAt(i0, sd, o), T.hy[i0 + 1] + vAt(i0 + 1, sd, o), t)); };
    const frame = (s) => { const q = crAt(clamp(s, 0.5, T.len - 0.5)); return { s, i: q.i, px: q.px, pz: q.pz, tx: q.tx, tz: q.tz, nx: q.nx, nz: q.nz, bl: q.bl, br: q.br, hy: q.hy }; };
    const latOf = (x, z, F0, sd) => { const F = frame(F0.s + (x - F0.px) * F0.tx + (z - F0.pz) * F0.tz); return ((x - F.px) * F.nx + (z - F.pz) * F.nz) * sd; };   // offset from the Highway's centre line near the mouth

    // a side road's centre line: from the Highway's edge at s on side sd, leaving at angle a from its heading; straight across the verge, then steered
    // 2 m at a time along the contour (the least climb over the next metres), clear of the road's other legs and of the scenery; ends where it runs out of room
    const route = (J) => {
      const F = frame(J.s), sd = J.sd, a = J.a, bar = sd > 0 ? F.br : F.bl, sa = Math.sin(a), tM = (bar - w) / sa + 2.5;   // (tM: just past the barrier line)
      let x = F.px + F.nx * sd * w, z = F.pz + F.nz * sd * w, hx = F.tx * Math.cos(a) + F.nx * sd * sa, hz = F.tz * Math.cos(a) + F.nz * sd * sa, t = 0, gmax = 0, gsum = 0;
      const P = [[x, z]];
      while (t < J.L - 1e-6) {
        let best = null; const cand = t < tM || J.straight ? [0] : [-0.14, -0.07, 0, 0.07, 0.14], y0 = gy(x, z), d0 = near(x, z).dd;
        for (const dl of cand) { const c = Math.cos(dl), s = Math.sin(dl), ux = hx * c - hz * s, uz = hx * s + hz * c; let k = Math.abs(dl) * 1.5 + (J.turn || 0) * dl;
          for (const la of [4, 9]) { const qx = x + ux * la, qz = z + uz * la, n = near(qx, qz); k += Math.abs(gy(qx, qz) - y0) / la * 10;
            if (t >= tM - 2) { if (n.dd < 3) k += 50; if (n.dd < d0 - 0.3 && d0 < 14) k += 6; if (K.excluded(qx, qz)) k += 50; } }
          if (!best || k < best.k) best = { k, ux, uz }; }
        if (best.k >= 40) break;
        hx = best.ux; hz = best.uz; const nx = x + hx * 2, nz = z + hz * 2, gr = Math.abs(gy(nx, nz) - y0) / 2;
        if (t >= tM) { gmax = Math.max(gmax, gr); gsum += gr; }
        x = nx; z = nz; t += 2; P.push([x, z]);
      }
      return { P, t, gmax, gavg: gsum / Math.max(1, (t - tM) / 2), tM, F, sd, bar, a };
    };

    /* ---- laying a side road: its surface (asphalt, gravel or a dirt trail; the mouth flared out to the Highway's edge, the far end fading into the ground
       or widening into a car park), draped on the verge and the ground, merged into the terrain tiles (no shadow, no draw call of its own) ---- */
    const asphC = [0.26, 0.285, 0.34], asphS = [0.196, 0.2, 0.208], gravC = [0.44, 0.39, 0.33], dirtC = [0.4, 0.32, 0.23], W1 = [1, 1, 1];
    // (the season code snows over grey (saturation < 0.12), soil- and plant-coloured ground: the asphalt a cool slate grey (hue 0.61, saturation 0.13) stays plowed in winter;
    // the gravel roads' two wheel tracks of packed pink grit (hue < 0.04, saturation 0.14) stay dark ruts in the winter's snow)
    const trkC = [0.4, 0.32, 0.3];   // (asphS, Pikes Peak on asphalt: the grey of the Highway, under the season code's darkest grey (lightness 0.25), so it stays plowed too; the slate read as bright blue on the summit)
    const lay = (J, r) => {
      const hm = J.W / 2, F = r.F, sd = r.sd, h0x = (r.P[1][0] - r.P[0][0]) / 2, h0z = (r.P[1][1] - r.P[0][1]) / 2, sa = Math.sin(r.a), ca = Math.abs(Math.cos(r.a));
      const nb = Math.ceil(((hm + J.fl + 0.8) * ca / sa + 1) / 2), P = [], dN = (F.nx * h0x + F.nz * h0z) * sd;   // (nb sections start inside the road: the mouth's corners slide out onto its edge)
      for (let q = nb; q > 0; q--) P.push([r.P[0][0] - h0x * 2 * q, r.P[0][1] - h0z * 2 * q]);
      P.push(...r.P.map(p => p.slice()));
      // Pikes Peak on asphalt: the car parks at the end of a side road: the centre line's bends rounded, a section every metre, a point across every ~1.5 m on the highest ground
      // around it (the wide 2 m sections crossed one another in the bends: a jagged edge, and the slope came through between them)
      const fin = PK_REDKO && J.lot && !J.gravel, st = fin ? 1 : 2, k0 = nb * 2 / st;
      if (fin) { const m0 = nb + Math.ceil(r.tM / 2); for (let q = 0; q < 6; q++) { const O = P.map(p => p.slice()); for (let k = m0; k + 1 < P.length; k++) for (const e of [0, 1]) P[k][e] = (O[k - 1][e] + 2 * O[k][e] + O[k + 1][e]) / 4; }
        for (let k = P.length - 1; k > 0; k--) P.splice(k, 0, [(P[k - 1][0] + P[k][0]) / 2, (P[k - 1][1] + P[k][1]) / 2]); }
      const n = P.length, Lf = r.tM + 1, S = [], base = J.dirt ? dirtC : J.gravel ? gravC : J.asph || (PK_REDKO ? asphS : asphC), wd = fin ? 4 : 1;
      for (let k = 0; k < n; k++) {
        const e = Math.min(wd, k < k0 ? 1 : k - k0 + 1), a = P[Math.max(0, k - e)], b = P[Math.min(n - 1, k + e)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, hx = (b[0] - a[0]) / l, hz = (b[1] - a[1]) / l, mx = -hz, mz = hx, t = (k - k0) * st;
        let hw = hm + J.fl * Math.max(0, 1 - Math.max(0, t) / Lf) ** 2; if (J.lot) hw += J.lot * (fin ? sstep(r.t - 18, r.t - 10, t) : sstep(r.t - 16, r.t - 11, t)); if (fin) hw -= 2.5 * (1 - Math.sqrt(1 - clamp((t - r.t + 2.5) / 2.5, 0, 1) ** 2));
        const izt = PK_REDKO && (J.gravel || J.dirt) && !J.lot && !J.apron, tp = izt ? 1 - 0.7 * sstep(r.t - Math.min(15, r.t * 0.4), r.t, t + 5 * (crH(k, r.t, 41) - 0.5)) : 1;   // (izt: the far end runs out, narrower and into the ground's colour)
        const fade = J.lot || J.apron ? 0 : izt ? sstep(r.t - Math.min(17, r.t * 0.5), r.t - 1, t) : sstep(r.t - 10, r.t, t), us0 = J.gravel ? [-hw - 0.8, -hw, -hm, -1.06, -0.96, -0.6, -0.5, 0, 0.5, 0.6, 0.96, 1.06, hm, hw, hw + 0.8] : fin ? [-hw - 0.8, ...Array.from({ length: 13 }, (_, j) => hw * (j - 6) / 6), hw + 0.8] : [-hw - 0.8, -hw, -hm, 0, hm, hw, hw + 0.8], us = tp < 1 ? us0.map(u => u * tp) : us0, ne = us.length - 1;
        const pts = us.map((u, j) => { let x = P[k][0] + mx * u, z = P[k][1] + mz * u; const lt = latOf(x, z, F, sd);
          if (lt < w + 0.03 && dN > 0.2) { x += h0x * (w + 0.03 - lt) / dN; z += h0z * (w + 0.03 - lt) / dN; }   // (slid out along the side road onto the Highway's edge)
          const edge = j === 0 || j === ne, y = (fin && !edge && lt > w + 1 ? Math.max(under(x, z), under(x - 0.6, z), under(x + 0.6, z), under(x, z - 0.6), under(x, z + 0.6)) : under(x, z)) + (edge ? 0.012 : 0.035 + 0.03 * sstep(0, 2, near(x, z).dd)), g = gcol(x, z), trk = J.gravel && Math.abs(Math.abs(us0[j]) - 0.78) < 0.2;
          return [x, y, z, edge ? g : mix(sh(trk ? trkC : base, 0.93 + 0.14 * crH(x, z, 31)), g, J.lot && k === n - 1 ? 0.6 : fade), edge ? 0 : 1 - fade]; });
        S.push({ t, hx, hz, mx, mz, hw, us, pts });
      }
      for (let k = 0; k + 1 < n; k++) { const A = S[k].pts, B = S[k + 1].pts;
        for (let j = 0; j + 1 < A.length; j++) { const a = A[j], b = A[j + 1], c = B[j + 1], d = B[j]; if (Math.hypot(a[0] - b[0], a[2] - b[2]) + Math.hypot(d[0] - c[0], d[2] - c[2]) < 0.02) continue;
          if (PK_LEPO && (J.gravel || J.dirt)) pkKrpa(K, a, b, c, d, [a[3], b[3], c[3], d[3]], [a[4], b[4], c[4], d[4]]); else K.noShadow(a[0], a[2]).quadUp(a, b, c, d, [a[3], b[3], c[3], d[3]]); } }
      return S;
    };
    const sec = (S, t) => { let k = 0; while (k + 1 < S.length && Math.abs(S[k + 1].t - t) < Math.abs(S[k].t - t)) k++; return S[k]; };
    const at = (S, t, u, dy) => {   // a point on the side road's surface: t along it from the Highway's edge, u across (+: its left going out)
      let k = 0; while (k + 2 < S.length && S[k + 1].t < t) k++; const A = S[k], B = S[k + 1], f = clamp((t - A.t) / (B.t - A.t), 0, 1);
      const pu = (Q) => { const us = Q.us, p = Q.pts; let j = 0; while (j + 2 < us.length && us[j + 1] < u) j++; const g = clamp((u - us[j]) / Math.max(1e-6, us[j + 1] - us[j]), 0, 1); return [lerp(p[j][0], p[j + 1][0], g), lerp(p[j][1], p[j + 1][1], g), lerp(p[j][2], p[j + 1][2], g)]; };
      const a = pu(A), b = pu(B); return [lerp(a[0], b[0], f), lerp(a[1], b[1], f) + (dy || 0), lerp(a[2], b[2], f)]; };
    const paint = (S, t0, t1, u0, u1, col) => { const ts = [t0]; for (const q of S) if (q.t > t0 + 0.05 && q.t < t1 - 0.05) ts.push(q.t); ts.push(t1);   // a paint stripe, following the surface
      for (let k = 0; k + 1 < ts.length; k++) { const a = at(S, ts[k], u0, 0.016), b = at(S, ts[k], u1, 0.016), c = at(S, ts[k + 1], u1, 0.016), d = at(S, ts[k + 1], u0, 0.016); K.noShadow(a[0], a[2]).quadUp(a, b, c, d, [col, col, col, col]); } };

    /* ---- the text: one canvas atlas (1024 x 1024: 512 x 128 cells, 2 per row), one mesh ---- */
    const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const c2 = cv.getContext('2d'), tb = new GB(true);
    const cell = (k) => [(k % 2) * 512, Math.floor(k / 2) * 128, (k % 2) * 512 + 512, Math.floor(k / 2) * 128 + 128];
    const uvR = (r) => [(r[0] + 3) / 1024, 1 - (r[3] - 3) / 1024, (r[2] - 3) / 1024, 1 - (r[1] + 3) / 1024];   // [u0, v0, u1, v1] (inset: no bleeding from the next cell)
    const BACK = [1016, 1016, 1020, 1020];   // (the boards' plain backs: grey steel)
    const plate = (x, y, z, fx, fz, Wd, H, r, tilt, back) => {   // a board (bottom centre x, y, z) facing (fx, fz), leaning back by tilt; r: atlas rect; its back plain (or rect back)
      const ca = Math.cos(tilt), sa = Math.sin(tilt), ux = fz, uz = -fx, kx = -fx * H * sa, ky = H * ca, kz = -fz * H * sa;
      for (const f of [1, -1]) { const q = uvR(f > 0 ? r : back || BACK), hw = Wd / 2 * f, ox = fx * ca * 0.02 * f, oy = sa * 0.02 * f, oz = fz * ca * 0.02 * f;
        const A = [x + ox - ux * hw, y + oy, z + oz - uz * hw], B = [x + ox + ux * hw, y + oy, z + oz + uz * hw], C = [B[0] + kx, B[1] + ky, B[2] + kz], D = [A[0] + kx, A[1] + ky, A[2] + kz];
        tb.quadO(A, B, C, D, W1, [x + kx / 2 - fx * ca * f, y + ky / 2 - sa * f, z + kz / 2 - fz * ca * f], [[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]]); } };
    c2.fillStyle = '#6b6e72'; c2.fillRect(1008, 1008, 16, 16);
    const TXT = (s, x, y, px, col, max, wt) => { c2.fillStyle = col; c2.font = (wt || 800) + ' ' + px + 'px Arial, sans-serif'; c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.fillText(s, x, y, max); };
    const arrow = (x, y, dir, col) => { c2.save(); c2.translate(x, y); c2.scale(dir, 1); c2.fillStyle = col; c2.beginPath(); c2.moveTo(-30, -9); c2.lineTo(8, -9); c2.lineTo(8, -26); c2.lineTo(34, 0); c2.lineTo(8, 26); c2.lineTo(8, 9); c2.lineTo(-30, 9); c2.closePath(); c2.fill(); c2.restore(); };
    let nCell = 0;
    const GA = 416;   // (a guide cell: the name panel 0..GA, bordered all round; the arrow panel GA..512, pointing right, its border on the outer edge only: guide() lays them either way round)
    const guideCell = (a, b, col) => {   // a guide sign: brown (recreation) or green (forest roads), a white border, the name, a second line, the arrow towards the side road
      const k = nCell++, [x0, y0] = cell(k), bg = col || '#5b3a21';
      c2.fillStyle = bg; c2.fillRect(x0, y0, 512, 128); c2.strokeStyle = '#efe6d2'; c2.lineWidth = 5; c2.strokeRect(x0 + 7, y0 + 7, GA - 14, 114);
      c2.beginPath(); c2.moveTo(x0 + GA - 4, y0 + 7); c2.lineTo(x0 + 505, y0 + 7); c2.lineTo(x0 + 505, y0 + 121); c2.lineTo(x0 + GA - 4, y0 + 121); c2.stroke();
      const tx = x0 + GA / 2; TXT(a, tx, y0 + 50, a.length > 16 ? 44 : 52, '#f3ecd8', GA - 40, 900); TXT(b, tx, y0 + 97, 30, '#efe6d2', GA - 40, 700);
      arrow(x0 + GA + 46, y0 + 64, 1, '#f3ecd8'); return cell(k); };
    const CLOSED = (() => { const k = nCell++, [x0, y0] = cell(k);   // the barricades' board: ROAD CLOSED / ZAPRTO, orange and white stripes at the ends
      c2.fillStyle = '#f4f3ee'; c2.fillRect(x0, y0, 512, 128);
      for (const e of [x0, x0 + 452]) { c2.save(); c2.beginPath(); c2.rect(e, y0, 60, 128); c2.clip(); c2.fillStyle = '#ef6a12'; for (let q = -4; q < 8; q++) { c2.beginPath(); c2.moveTo(e + q * 30, y0 + 128); c2.lineTo(e + q * 30 + 40, y0); c2.lineTo(e + q * 30 + 55, y0); c2.lineTo(e + q * 30 + 15, y0 + 128); c2.fill(); } c2.restore(); } c2.strokeStyle = '#141414'; c2.lineWidth = 4; c2.strokeRect(x0 + 3, y0 + 3, 506, 122);
      TXT('ROAD CLOSED', x0 + 256, y0 + 48, 58, '#141414', 380, 900); TXT('ZAPRTO', x0 + 256, y0 + 100, 36, '#c81e14', 380, 900); return cell(k); })();
    const XING = (() => { const k = nCell++, [x0, y0] = cell(k);   // the trail crossing's warning sign: yellow, a walking hiker, TRAIL XING
      c2.fillStyle = '#f2c81c'; c2.fillRect(x0, y0, 512, 128); c2.strokeStyle = '#141414'; c2.lineWidth = 6; c2.strokeRect(x0 + 8, y0 + 8, 496, 112);
      c2.fillStyle = '#141414'; c2.beginPath(); c2.arc(x0 + 80, y0 + 32, 11, 0, TAU); c2.fill(); c2.lineWidth = 10; c2.lineCap = 'round'; c2.strokeStyle = '#141414'; c2.beginPath();
      c2.moveTo(x0 + 78, y0 + 48); c2.lineTo(x0 + 72, y0 + 80); c2.lineTo(x0 + 58, y0 + 108); c2.moveTo(x0 + 72, y0 + 80); c2.lineTo(x0 + 90, y0 + 108); c2.moveTo(x0 + 78, y0 + 52); c2.lineTo(x0 + 96, y0 + 70); c2.moveTo(x0 + 76, y0 + 52); c2.lineTo(x0 + 58, y0 + 72); c2.stroke();
      c2.lineWidth = 4; c2.beginPath(); c2.moveTo(x0 + 100, y0 + 50); c2.lineTo(x0 + 110, y0 + 110); c2.stroke();   // (the hiking pole)
      TXT('TRAIL', x0 + 300, y0 + 44, 54, '#141414', 330, 900); TXT('CROSSING', x0 + 300, y0 + 96, 50, '#141414', 330, 900); return cell(k); })();
    const STOP = (() => { const k = nCell++, [x0, y0] = cell(k);   // painted on the side roads' asphalt (the cell's ground clear: cut out by the alpha test)
      c2.clearRect(x0, y0, 512, 128); TXT('STOP', x0 + 256, y0 + 68, 118, '#ecebe6', 470, 900); return cell(k); })();
    const GATE = (() => { const k = nCell++, [x0, y0] = cell(k);   // the plate on the forest roads' gates
      c2.fillStyle = '#b8231a'; c2.fillRect(x0, y0, 512, 128); c2.strokeStyle = '#f4f3ee'; c2.lineWidth = 6; c2.strokeRect(x0 + 8, y0 + 8, 496, 112);
      TXT('ZAPRTO', x0 + 256, y0 + 50, 60, '#f4f3ee', 460, 900); TXT('ROAD CLOSED · RACE DAY', x0 + 256, y0 + 99, 30, '#f4f3ee', 460, 800); return cell(k); })();

    /* ---- the props: barricades, gates, tape, cones, marshals' cars, direction signs, parked cars (merged into the scenery chunks) ---- */
    const orange = [0.95, 0.4, 0.07], white = [0.94, 0.94, 0.92], red = [0.86, 0.12, 0.1], yel = [0.93, 0.74, 0.1], steel = [0.4, 0.41, 0.43], postB = [0.33, 0.23, 0.15];
    const carC = [[0.86, 0.86, 0.87], [0.55, 0.13, 0.11], [0.17, 0.25, 0.43], [0.46, 0.48, 0.47], [0.7, 0.62, 0.45], [0.2, 0.37, 0.31], [0.62, 0.64, 0.66]];
    const vest = [1, 0.5, 0.06], vest2 = [0.78, 0.95, 0.2];
    const free = (p) => near(p[0], p[2]).dd >= 1.5;   // nothing stands inside the barrier line
    const cone0 = (p) => { const g = scen.get(p[0], p[2]); box(g, p[0], p[1] - 0.02, p[2], 0.42, 0.05, 0.42, 0, [0.1, 0.1, 0.1], null, true); cone(g, p[0], p[1] + 0.03, p[2], 0.17, 0.66, 6, orange, white, 0); };
    const rail3 = (S, t, hw, ys, cols, th, seg) => {   // striped bars across the side road at t (u from -hw to hw), at heights ys above its centre
      const q = sec(S, t), rot = Math.atan2(q.mz, q.mx), c0 = at(S, t, 0), g = scen.get(c0[0], c0[2]), n = Math.max(2, Math.round(hw * 2 / seg)), L = hw * 2 / n, ya = at(S, t, -hw)[1], yb = at(S, t, hw)[1];
      for (const yy of ys) for (let k = 0; k < n; k++) { const f = (k + 0.5) / n, p = at(S, t, -hw + f * hw * 2); box(g, p[0], lerp(ya, yb, f) + yy, p[2], L + 0.005, th, 0.035, rot, cols[k % cols.length], null); } };
    const barricade = (S, t, hw) => { const q = sec(S, t), rot = Math.atan2(q.mz, q.mx), c0 = at(S, t, 0), g = scen.get(c0[0], c0[2]);   // Type III: legs, three striped rails, the board on top
      for (const u of [-hw + 0.3, hw - 0.3]) { const p = at(S, t, u); box(g, p[0], p[1] - 0.05, p[2], 0.08, 1.55, 0.08, rot, white); box(g, p[0], p[1] - 0.03, p[2], 0.1, 0.07, 0.9, rot, [0.2, 0.2, 0.2], null, true); }
      rail3(S, t, hw, [0.3, 0.68, 1.06], [orange, white], 0.2, 0.6);
      const ya = Math.max(at(S, t, -hw)[1], at(S, t, hw)[1]); plate(c0[0] - q.hx * 0.06, ya + 1.3, c0[2] - q.hz * 0.06, -q.hx, -q.hz, 1.9, 0.475, CLOSED, 0.12); };
    const gate = (S, t, hw) => { const q = sec(S, t), rot = Math.atan2(q.mz, q.mx), c0 = at(S, t, 0), g = scen.get(c0[0], c0[2]);   // a swing gate of yellow steel pipe between two posts, its plate
      for (const u of [-hw, hw]) { const p = at(S, t, u); box(g, p[0], p[1] - 0.2, p[2], 0.17, 1.4, 0.17, rot, steel, [0.3, 0.3, 0.32]); }
      rail3(S, t, hw - 0.1, [0.95, 0.5], [yel], 0.08, 20);
      for (const f of [-0.5, 0, 0.5]) { const p = at(S, t, f * hw); box(g, p[0], p[1] + 0.5, p[2], 0.06, 0.5, 0.06, rot, yel, null, true); }
      plate(c0[0] - q.hx * 0.06, c0[1] + 0.56, c0[2] - q.hz * 0.06, -q.hx, -q.hz, 1.2, 0.3, GATE, 0); };
    const tape = (S, t, hw) => { const q = sec(S, t), rot = Math.atan2(q.mz, q.mx), c0 = at(S, t, 0), g = scen.get(c0[0], c0[2]);   // red and white tape between two stakes
      for (const u of [-hw, hw]) { const p = at(S, t, u); box(g, p[0], p[1] - 0.1, p[2], 0.07, 1.12, 0.07, rot, white, red); }
      rail3(S, t, hw, [0.88], [red, white], 0.075, 0.45); };
    const marshalCar = (x, z, rot, yS) => { K.carPk(x, z, rot, [0.93, 0.93, 0.92], yS, yS === undefined ? undefined : 2, true); const y = yS === undefined ? gy(x, z) : yS, c = Math.cos(rot), s = Math.sin(rot), g = scen.get(x, z);   // white, an orange stripe, a light bar
      box(g, x, y + 0.6, z, 4.34, 0.14, 1.89, rot, orange, null, true); box(g, x - c * 0.35, y + 1.67, z - s * 0.35, 0.32, 0.13, 1.3, rot, [1, 0.62, 0.1], [1, 0.7, 0.2], true); };
    const person = (p, fx, fz, col, staff) => { if (free(p) && !K.excluded(p[0], p[2])) K.putPerson(p[0], p[2], Math.atan2(-fx, fz), col, staff); };   // facing (fx, fz)
    const post2 = (x, z, fx, fz, Wd, H, h0, rc, tilt, col, two) => {   // a board on two posts beside the road (two: a guide board, both faces: face2's side)
      const y = gy(x, z), ux = fz, uz = -fx, g = scen.get(x, z), an = Math.atan2(fz, fx);
      for (const e of [-Wd * 0.38, Wd * 0.38]) box(g, x + ux * e - fx * 0.07, y - 0.3, z + uz * e - fz * 0.07, 0.1, h0 + H * 0.9 + 0.3, 0.1, an, col || postB, null, true);
      if (two) face2(x, y + h0, z, fx, fz, Wd, H, rc, tilt, two); else plate(x, y + h0, z, fx, fz, Wd, H, rc, tilt); };
    const face2 = (x, y, z, fx, fz, Wd, H, r, tilt, sd) => {   // a guide board, the same both ways (the high cameras see many from behind): the name, the arrow towards the side road
      // (on the side road's side, the right way from either side: its panel mirrored on the back), leaning back by tilt
      const ca = Math.cos(tilt), sa = Math.sin(tilt), kx = -fx * H * sa, ky = H * ca, kz = -fz * H * sa, q = uvR(r), uA = (r[0] + GA) / 1024, aw = Wd * (512 - GA) / 512;
      for (const f of [1, -1]) { const ux = fz * f, uz = -fx * f, ox = fx * ca * 0.02 * f, oy = sa * 0.02 * f, oz = fz * ca * 0.02 * f, rt = f * sd > 0, e = Wd / 2, m = rt ? e - aw : aw - e;   // (u: the viewer's right)
        const P = (l) => [x + ox + ux * l, y + oy, z + oz + uz * l], inn = [x + kx / 2 - fx * ca * f, y + ky / 2 - sa * f, z + kz / 2 - fz * ca * f];
        const Q = (l0, l1, u0, u1) => { const A = P(l0), B = P(l1); tb.quadO(A, B, [B[0] + kx, B[1] + ky, B[2] + kz], [A[0] + kx, A[1] + ky, A[2] + kz], W1, inn, [[u0, q[1]], [u1, q[1]], [u1, q[3]], [u0, q[3]]]); };
        if (rt) { Q(-e, m, q[0], uA); Q(m, e, uA, q[2]); } else { Q(-e, m, q[2], uA); Q(m, e, q[0], uA); } } };   // (left of the name: the arrow panel mirrored, pointing left)
    const guide = (J, rc) => {   // the direction sign before the mouth, on the verge beyond the barrier, facing the cars coming up and turned a little towards the road
      for (let b = 0; b <= 30; b += 3) { const s = J.s - (J.W / 2 + J.fl + 5 + b), q = frame(s), o = J.sd * ((J.sd > 0 ? q.br : q.bl) + 2.4), x = q.px + q.nx * o, z = q.pz + q.nz * o;
        if (near(x, z).dd < 1.8 || K.excluded(x, z) || pkSlope(x, z) > 0.7) continue;
        const an = Math.atan2(-q.tz, -q.tx) - J.sd * 0.45; post2(x, z, Math.cos(an), Math.sin(an), 3.4, 0.85, 1.25, rc, 0.3, null, J.sd); K.excl.push({ x, z, r: 2.2 }); return 1; }
      return 0; };

    /* ---- the side roads (PK_JN, above) ---- */
    const JN = pkJN().map(J => Object.assign({}, J, T.def.roadSurface === 'makadam' && !J.dirt ? { gravel: 1 } : null));   // (own copies: one() sets J.L on the aprons; the historic gravel road's side roads: gravel too)
    const Wc = [0.93, 0.93, 0.9], Yc = [0.95, 0.72, 0.12], st = { roads: 0, signs: 0, cars: 0, marshals: 0 };
    const one = (J) => {   // one side road with all its parts; returns its sections
      if (J.apron) { const F = frame(J.s); J.L = (J.sd > 0 ? F.br : F.bl) - w + J.apron; J.straight = 1; }
      const r = route(J); if (r.P.length < 3) return null; const ex0 = K.excl.length, exOld = (x, z) => { for (let k = 0; k < ex0; k++) { const e = K.excl[k]; if ((x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; } return false; };
      const S = lay(J, r), hm = J.W / 2, sa = Math.sin(r.a), ca = Math.abs(Math.cos(r.a)); st.roads++;
      for (const q of S) if (q.t >= r.tM - 3 && q.t % 4 === 0) { const c = PK_REDKO && J.lot && !J.gravel ? [r.P[q.t / 2][0], 0, r.P[q.t / 2][1]] : at(S, q.t, 0);
        K.excl.push({ x: c[0], z: c[2], r: PK_REDKO && J.lot && !J.gravel ? hm + J.fl * Math.max(0, 1 - q.t / (r.tM + 1)) ** 2 + J.lot * sstep(r.t - 16, r.t - 11, q.t) + 1.2 : q.hw + 1.2 }); }   // keep the trees, the later crowds and scenery off it (by the route as steered: the draws of what is strewn later stay the same)
      if (PK_REDKO && !J.gravel && !J.dirt) for (const q of S) if (q.t <= r.tM) for (const u of [-0.5, 0, 0.5]) { const c = at(S, q.t, u * q.hw); (K.ustja = K.ustja || []).push([c[0], c[2], q.hw * 0.5 + 0.3]); }
      if (!J.gravel && !J.dirt) {   // the mouth's paint: the stop line across the lane coming out, STOP, edge lines, the double yellow centre line
        const tS = (1.4 + hm * ca) / sa, tE = Math.min(r.t - 1, tS + 16);
        paint(S, tS, tS + 0.45, -hm + 0.15, -0.12, Wc);
        if (!J.apron) for (const e of [-1, 1]) { paint(S, tS, tE, e * (hm - 0.33), e * (hm - 0.2), Wc); paint(S, tS + 0.45, Math.min(tE, tS + 13), e * 0.08, e * 0.2, Yc); }
        if (!J.apron) { const t0 = tS + 1.1, t1 = tS + 3.7, u0 = -hm + 0.45, u1 = -0.4, q = uvR(STOP), A = at(S, t1, u1, 0.022), B = at(S, t1, u0, 0.022), C = at(S, t0, u0, 0.022), D = at(S, t0, u1, 0.022);
        tb.quadUp(A, B, C, D, [W1, W1, W1, W1], [[q[0], q[1]], [q[2], q[1]], [q[2], q[3]], [q[0], q[3]]]); }
      }
      // closed for the race: just past the barrier line
      let tC = r.tM - 1.5; const hwC = () => Math.min(sec(S, tC).hw, hm + 0.6);
      while (tC < r.t - 1 && [-1, 0, 1].some(e => { const p = at(S, tC, e * (hwC() + 0.4)); return near(p[0], p[2]).dd < 1.6; })) tC += 0.5;
      const q = sec(S, tC), hc = hwC();
      if (J.close === 'bar') { barricade(S, tC, hc); for (const u of [-hc + 0.5, 0, hc - 0.5]) { const p = at(S, tC - 1.3, u); if (free(p)) cone0(p); } }
      else if (J.close === 'gate') gate(S, tC, hc + 0.2);
      else tape(S, tC, hc + 0.15);
      if (J.marshal && tC + 8 < r.t) { const c = at(S, tC + 6.5, hm * 0.45); marshalCar(c[0], c[2], Math.atan2(-q.hz, -q.hx), PK_REDKO ? c[1] : undefined); st.marshals++; }
      if (J.marshal || J.vol) person(at(S, tC + 0.6, hc + 0.9), -q.hx, -q.hz, J.marshal ? vest : vest2, true);
      if (J.marshal && J.vol !== 0) person(at(S, tC + 1.2, -hc - 0.8), -q.hx * 0.7 + q.mx * 0.7, -q.hz * 0.7 + q.mz * 0.7, vest2, true);
      if (J.name && !J.cross) st.signs += guide(J, guideCell(J.name, J.sub, J.col));
      if (J.cars) { let n = 0; for (let t = r.t - 10; t <= r.t - 1.5 && n < J.cars; t += 2.7) for (const sg of [1, -1]) { if (n >= J.cars || R() < 0.2) continue;   // parked across the car park, both rows
        const qq = sec(S, t), u = sg * (qq.hw - 2.6), p = at(S, t, u); if (near(p[0], p[2]).dd < 2.6 || exOld(p[0], p[2]) || pkSlope(p[0], p[2]) > 0.35) continue;
        let yS; if (PK_REDKO && !J.gravel) { const ys = [[-1.5, -2], [1.5, -2], [-1.5, 2], [1.5, 2]].map(([a, b]) => at(S, t + a * 0.6, u + b * 0.7)[1]), lo = Math.min(...ys), hi = Math.max(...ys); if (hi - lo > 0.4) { R(); R(); continue; } yS = (lo + hi) / 2; }   // (stands on the asphalt, not on the slope under it)
        K.carPk(p[0], p[2], Math.atan2(qq.mz, qq.mx) + (sg > 0 ? 0 : PI) + (R() - 0.5) * 0.1, vary(carC[Math.floor(R() * carC.length)], R, 0.15), yS); n++; st.cars++; } }
      return { S, r, tC };
    };
    for (const J of JN) {
      if (!J.cross) { one(J); continue; }
      // a hiking trail across the Highway: a dirt path each side, taped off with hikers waiting, the painted crossing, a warning sign before it
      for (const sd of [-1, 1]) { const X = Object.assign({}, J, { sd, a: sd > 0 ? J.a : PI - J.a, close: 'tape', vol: sd > 0 ? 1 : 0, cross: 0, name: null }), o = one(X);
        if (o) for (const k of [0, 1]) { const p = at(o.S, o.tC + 1.4 + k * 0.9, (k - 0.5) * 0.9); person(p, -o.r.P[1][0] + o.r.P[0][0], -o.r.P[1][1] + o.r.P[0][1], K.fans[(k * 3 + (sd > 0 ? 1 : 4)) % K.fans.length]); } }
      if (!K.mk) for (let o = -w + 0.55; o < w - 0.5; o += 1.2) { const s1 = J.s - 1.6, s2 = J.s + 1.6, ts = [s1]; for (let q = Math.ceil(s1 / ds) * ds; q < s2 - 0.05; q += ds) if (q > s1 + 0.05) ts.push(q); ts.push(s2);   // (continental bars, over the lines; none on gravel, which cannot be painted)
        const P = (s, oo) => { const q = crAt(s); return [q.px + q.nx * oo, q.hy + 0.042, q.pz + q.nz * oo]; };
        for (let k = 0; k + 1 < ts.length; k++) { const a = P(ts[k], o), b = P(ts[k], o + 0.6), c = P(ts[k + 1], o + 0.6), d = P(ts[k + 1], o); K.noShadow(a[0], a[2]).quadUp(a, b, c, d, [Wc, Wc, Wc, Wc]); } }
      for (let b = 0; b <= 24; b += 4) { const q = frame(J.s - 45 - b), o = (q.br + 2.2), x = q.px + q.nx * o, z = q.pz + q.nz * o; if (near(x, z).dd < 1.8 || K.excluded(x, z)) continue;
        const an = Math.atan2(-q.tz, -q.tx) - 0.45; post2(x, z, Math.cos(an), Math.sin(an), 2.2, 0.55, 1.35, XING, 0.2, steel); K.excl.push({ x, z, r: 1.6 }); st.signs++; break; }
    }

    const tx = new THREE.CanvasTexture(cv); tx.anisotropy = 4; out.ownTex.push(tx);
    if (!tb.empty) { const m = new THREE.Mesh(tb.geometry(), new THREE.MeshLambertMaterial({ map: tx, alphaTest: 0.5 })); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); K.root.add(m); }
    out.pkJnStats = st;
    if (World.ext.pikesOsm) World.ext.pikesOsm(K, { gy, near, slope: pkSlope, gcol, rail, under, gMean: pkGMean });   // the restrooms, boards, parking bays, power line and footpaths from OpenStreetMap (js/world-pikes-osm.js)
    // for the render's sun shafts (pkRays): -1 on the road and its verge (within 1 m of the barrier line), else pkForest's tree density there (0 above the tree line, in the car parks, the camps ...)
    const P = K.P;
    out.pkWood = (x, z, road) => { if (PK !== P) return 0; const n = pkNear(x, z); if (n.i >= 0 && n.dd < 1) return -1; if (road) return 0;   // (road: only that)
      if (pkTG(P.td, x, z) > 205 || K.excluded(x, z) || pkSlope(x, z) > 0.95) return 0; const y = gy(x, z), tl = pkTreeline(x, z); if (y > tl + 12) return 0;
      return (0.35 + 0.6 * sstep(0.3, 0.62, P.n3(x * 1.3 + 100, z * 1.3))) * sstep(tl + 12, tl - 22, y); };
  }

  /* ---- round 6: the summit on race day (chimney smoke, flags, the car park, team tents) and the sea of clouds in the valleys below the upper road
     (own random stream; pkSummitUpdate runs every frame when out.dyn.pkSum is set) ---- */
  function pkSummit6(K) {
    const out = K.out, root = K.root, P = K.P, G = P.G, R = rng(9611), gy = pkGround;
    const WD = 2.2, wx = Math.cos(WD), wz = Math.sin(WD), uT = { value: 0 }, sm = { uT, tod: '', wet: -1, k: 0 };   // (the wind: as pkAmbient's)

    /* ---- the sea of clouds: a soft, bright layer filling the deep valleys below the upper road (the W's and up), its top a little under the road's height
       trend there and under any road within 75 m (the cameras look steeply down: a deeper layer would only be seen far off), only where the ground falls away
       below it, never within 12 m of a barrier nor over the camps, huts and car parks; lit pink-white by the low sun from the east, drifting slowly with the wind. Precomputed on a 15 m field; drawn as a 390 m grid round where the camera looks, rebuilt
       when that moves a cell (pkSummitUpdate); one draw where there is cloud in it (pkAmbient's haze lies above and below it, thinner and warmer) ---- */
    const FS = 3, SC = FS * PKC, fnx = Math.floor((G.nx - 1) / FS) + 1, fnz = Math.floor((G.nz - 1) / FS) + 1, RC = 5;
    const minR = new Float32Array(fnx * fnz).fill(1e9), LY = new Float32Array(fnx * fnz), LA = new Float32Array(fnx * fnz);
    for (let i = 0; i < T.N; i += 3) { const cx = (T.px[i] - G.x0) / SC, cz = (T.pz[i] - G.z0) / SC, hy = T.hy[i];
      for (let b = Math.max(0, Math.ceil(cz - RC)); b <= Math.min(fnz - 1, Math.floor(cz + RC)); b++) for (let a = Math.max(0, Math.ceil(cx - RC)); a <= Math.min(fnx - 1, Math.floor(cx + RC)); a++) {
        if ((a - cx) ** 2 + (b - cz) ** 2 > RC * RC) continue; const k = b * fnx + a; if (hy < minR[k]) minR[k] = hy; } }
    let nCl = 0;
    for (let b = 0; b < fnz; b++) for (let a = 0; a < fnx; a++) {
      const k = b * fnx + a, x = G.x0 + a * SC, z = G.z0 + b * SC, ref = pkTG(P.th, x, z), td = pkTG(P.td, x, z), yl = Math.min(ref - 4, minR[k] - 3.5); LY[k] = yl;
      if (td > 470 || ref < 172) continue;
      const i = a * FS, j = b * FS; let gm = -1e9; for (const [p, q] of [[0, 0], [-1, -1], [1, -1], [-1, 1], [1, 1]]) gm = Math.max(gm, pkGH(i + p, j + q));
      const dd = G.dd[clamp(j, 0, G.nz - 1) * G.nx + clamp(i, 0, G.nx - 1)];
      LA[k] = sstep(172, 215, ref) * sstep(0.5, 6, yl - gm) * sstep(12, 26, dd) * sstep(470, 390, td);
      if (LA[k] > 0 && [[0, 0], [5, 0], [-5, 0], [0, 5], [0, -5]].some(([u, w]) => K.excluded(x + u, z + w))) LA[k] = 0;   // (not over the fans' camps, the huts, the car parks)
      if (LA[k] > 0) nCl++;
    }
    const NG = 26, W1 = NG + 1, NV = W1 * W1, cp = new Float32Array(NV * 3), ca = new Float32Array(NV), ci = new Uint16Array(NG * NG * 6);
    const ctex = (() => {   // soft cloud noise (tileable, 128 px; own stream): billows
      const n = 128, cv = document.createElement('canvas'); cv.width = cv.height = n; const cx = cv.getContext('2d'), im = cx.createImageData(n, n), acc = new Float32Array(n * n), Q0 = rng(9613); let lo = 1e9, hi = -1e9;
      for (let o = 0, Q = 4, amp = 1; o < 4; o++, Q *= 2, amp *= 0.5) { const g = new Float32Array(Q * Q); for (let k = 0; k < g.length; k++) g[k] = Q0();
        for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { const fx = x / n * Q, fy = y / n * Q, xi = Math.floor(fx), yi = Math.floor(fy), u = sstep(0, 1, fx - xi), w = sstep(0, 1, fy - yi), x1 = (xi + 1) % Q, y1 = (yi + 1) % Q;
          acc[y * n + x] += amp * lerp(lerp(g[yi * Q + xi], g[yi * Q + x1], u), lerp(g[y1 * Q + xi], g[y1 * Q + x1], u), w); } }
      for (const v of acc) { lo = Math.min(lo, v); hi = Math.max(hi, v); }
      for (let k = 0; k < n * n; k++) { const v = Math.round((acc[k] - lo) / (hi - lo) * 255); im.data[k * 4] = im.data[k * 4 + 1] = im.data[k * 4 + 2] = v; im.data[k * 4 + 3] = 255; }
      cx.putImageData(im, 0, 0); const t = new THREE.CanvasTexture(cv); t.wrapS = t.wrapT = THREE.RepeatWrapping; out.ownTex.push(t); return t; })();
    const cg = new THREE.BufferGeometry(); cg.setAttribute('position', new THREE.BufferAttribute(cp, 3)); cg.setAttribute('aA', new THREE.BufferAttribute(ca, 1)); cg.setIndex(new THREE.BufferAttribute(ci, 1));
    cg.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5); cg.setDrawRange(0, 0);
    const cU = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uTex: { value: null }, uO: { value: new THREE.Vector4() }, uL: { value: new THREE.Color(1, 0.93, 0.9) }, uS: { value: new THREE.Color(0.7, 0.72, 0.84) }, uK: { value: 1 } }]);
    cU.uTex.value = ctex;
    const cm = new THREE.Mesh(cg, new THREE.ShaderMaterial({ uniforms: cU, fog: true, transparent: true, depthWrite: false,
      vertexShader: 'attribute float aA; varying float vA, vFd; varying vec2 vP;\n' +
        'void main() { vA = aA; vP = position.xz; vec4 mv = modelViewMatrix * vec4(position, 1.0); vFd = -mv.z; gl_Position = projectionMatrix * mv; }',
      fragmentShader: 'uniform sampler2D uTex; uniform vec4 uO; uniform vec3 uL, uS, fogColor; uniform float uK, fogNear, fogFar; varying float vA, vFd; varying vec2 vP;\n' +
        'void main() { vec2 p = vP / 210.0 + uO.xy, q = vP / 76.0 + uO.zw, e = vec2(0.866, -0.5);\n' +   // (e: towards the sun, low in the east)
        '  float n = texture2D(uTex, p).r * 0.62 + texture2D(uTex, q).r * 0.38, ns = texture2D(uTex, p + e * 0.022).r * 0.62 + texture2D(uTex, q + e * 0.06).r * 0.38;\n' +
        '  float a = smoothstep(0.3, 0.58, n + (vA - 0.55) * 0.8) * min(1.0, vA * 2.2) * uK;\n' +   // (thick inside, torn into billows at the edges)
        '  vec3 c = mix(uS, uL, clamp(0.62 + (n - ns) * 7.0 + (n - 0.5) * 0.5, 0.0, 1.0));\n' +   // (the billows' sides towards the sun lit, the far sides in their own shade)
        '  gl_FragColor = vec4(mix(c, fogColor, smoothstep(fogNear, fogFar, vFd)), a * 0.93); }' }));
    cm.frustumCulled = false; cm.renderOrder = 4; cm.matrixAutoUpdate = false; cm.visible = false; cm.name = 'pkCloudSea'; root.add(cm);
    Object.assign(sm, { cm, cg, cU, cp, ca, ci, NG, W1, fnx, fnz, SC, LY, LA, cx: 1e9, cz: 1e9, q: 0, x0: G.x0, z0: G.z0, nCl });
    sm.grid = (ga, gb) => {   // (pkSummitUpdate: the grid's positions and alphas from the field, its cells where there is cloud)
      sm.cx = ga; sm.cz = gb; let q = 0;
      for (let b = 0; b <= NG; b++) for (let a = 0; a <= NG; a++) { const fa = clamp(ga + a, 0, fnx - 1), fb = clamp(gb + b, 0, fnz - 1), k = fb * fnx + fa, v = b * W1 + a;
        cp[v * 3] = G.x0 + (ga + a) * SC; cp[v * 3 + 1] = LY[k]; cp[v * 3 + 2] = G.z0 + (gb + b) * SC; ca[v] = fa === ga + a && fb === gb + b ? LA[k] : 0; }
      for (let b = 0; b < NG; b++) for (let a = 0; a < NG; a++) { const v = b * W1 + a;
        if (ca[v] + ca[v + 1] + ca[v + W1] + ca[v + W1 + 1] < 0.01) continue;
        ci[q] = v; ci[q + 1] = v + W1; ci[q + 2] = v + W1 + 1; ci[q + 3] = v; ci[q + 4] = v + W1 + 1; ci[q + 5] = v + 1; q += 6; }
      if (q < sm.q) ci.fill(0, q, sm.q); sm.q = q;
      cg.attributes.position.needsUpdate = true; cg.attributes.aA.needsUpdate = true; cg.index.needsUpdate = true; cg.setDrawRange(0, q);
    };

    /* ---- the summit on race day: merged into the scenery chunks already built there (no draw calls of their own; they cast their shadows with them) ---- */
    const cast = out.dyn.pkOps && out.dyn.pkOps.cast, gbs = new Map();
    const at = (x, z) => {   // the GB for the scenery chunk mesh nearest (x, z)
      let best = null, bd = 1e18; for (const e of cast ? cast.list : []) { const c = e[0].geometry.boundingSphere.center, d = (c.x - x) ** 2 + (c.z - z) ** 2; if (d < bd) { bd = d; best = e; } }
      if (!best) return new GB(); let g = gbs.get(best); if (!g) gbs.set(best, g = new GB()); return g; };
    const pE = K.padE, iE = K.iE, hh = T.hd[iE], hc = Math.cos(hh), hs = Math.sin(hh), padAt = (a, b) => [pE.x + hc * b - hs * a, pE.z + hs * b + hc * a];   // (b along the road beyond its end, a across)
    const park = K.excl.find(e => e.x === pE.x && e.z === pE.z);
    const hard = (x, z, r) => { for (const e of K.excl) { if (e === park || e.r > 30) continue; const d = Math.hypot(x - e.x, z - e.z); if (d < e.r * 0.6 + r) return true; } return false; };
    const free = (x, z, r) => { for (const [u, w] of [[0, 0], [1, 0], [-1, 0], [0, 1], [0, -1]]) if (pkNear(x + u * r, z + w * r).dd < 1.5) return false; return !hard(x, z, r) && pkSlope(x, z) < 0.25; };
    const vcol = [[0.86, 0.1, 0.1], [0.98, 0.78, 0.08], [0.1, 0.34, 0.86], [0.95, 0.95, 0.94], [0.08, 0.08, 0.1], [0.62, 0.64, 0.68], [0.16, 0.62, 0.28], [1, 0.48, 0.06],
      [0.06, 0.58, 0.62], [0.52, 0.14, 0.62], [0.42, 0.74, 0.96], [0.62, 0.08, 0.2], [0.6, 0.84, 0.12], [0.94, 0.36, 0.56]];
    const glass = [0.13, 0.16, 0.21], tyre = [0.07, 0.07, 0.08];
    const vehicle = (x, z, rot, kind, col) => {   // a parked car (0), an SUV (1), a pickup (2), a van (3): length along rot
      const g = at(x, z), y = gy(x, z), c = Math.cos(rot), s = Math.sin(rot), L = (u, w) => [x + c * u - s * w, z + s * u + c * w];
      const B = (u, w, yb, lu, hy, lw, col2, top) => { const [px, pz] = L(u, w); box(g, px, y + yb, pz, lu, hy, lw, rot, col2, top, true); };
      const wh = kind ? 0.74 : 0.66, ax = [[1.35, 1.5, 1.6, 1.8][kind], [1.35, 1.4, 1.75, 1.75][kind]], half = [0.8, 0.84, 0.86, 0.88][kind];
      if (kind === 0) { B(0, 0, 0.25, 4.3, 0.8, 1.85, col); B(-0.35, 0, 1.05, 2.3, 0.62, 1.62, glass, col); }
      else if (kind === 1) { B(0, 0, 0.32, 4.6, 0.95, 1.95, col); B(-0.3, 0, 1.27, 3.0, 0.72, 1.8, glass, col); B(-0.3, 0, 2.0, 2.4, 0.08, 1.5, [0.12, 0.12, 0.13]); }
      else if (kind === 2) { B(0, 0, 0.35, 5.2, 0.8, 1.95, col); B(0.75, 0, 1.15, 1.9, 0.75, 1.85, glass, col); for (const w of [-0.93, 0.93]) B(-1.35, w, 1.15, 2.5, 0.35, 0.1, col); B(-2.55, 0, 1.15, 0.1, 0.35, 1.95, col); }
      else { B(0, 0, 0.35, 5.2, 2.0, 2.0, col, [0.92, 0.92, 0.92]); B(2.57, 0, 1.3, 0.08, 0.8, 1.8, glass); }
      for (const u of [ax[0], -ax[1]]) for (const w of [half, -half]) { const [px, pz] = L(u, w); box(g, px, y, pz, wh, wh, 0.26, rot, tyre, null, true); } };
    const flags = [];   // the cloth for pkAmbient's summit flags mesh: [x, y (top at the pole), z, rot, rows, W, H]
    let nVeh = 0, nTent = 0, nFlag = 0;

    // more cars in the car park, of every kind and colour: a third row beyond the other two, and the ends of those rows
    { const spots = [];
      for (let k = 0; k < 6; k++) spots.push([-16 + k * 6.4, 10.5]);
      for (const b of [-12, -1]) for (const a of [-20.5, 18.5]) spots.push([a, b]);
      for (const [a, b] of spots) { const [x, z] = padAt(a + (R() - 0.5) * 0.5, b), kind = [0, 1, 2, 3, 1, 0][Math.floor(R() * 6)], col = vcol[Math.floor(R() * vcol.length)];
        if (!free(x, z, 2.6)) continue; vehicle(x, z, hh + Math.PI / 2 + (R() - 0.5) * 0.12, kind, vary(col, R, 0.12)); nVeh++; } }

    // the paddock: pop-up team tents in their colours beyond the barriers of the last straight, open towards the road (where the cameras look as the car stops),
    // the rest at the far end of the car park; a van of the team's colour beside some, tyres and tool chests, the team's flag
    const occ = [], clear = (x, z, r) => free(x, z, r) && occ.every(([a, b, q]) => Math.hypot(x - a, z - b) > q + r);
    { const teams = [[[0.86, 0.1, 0.12], [0.96, 0.96, 0.96]], [[0.08, 0.2, 0.62], [0.98, 0.8, 0.1]], [[0.1, 0.1, 0.12], [1, 0.46, 0.05]], [[0.06, 0.55, 0.3], [0.95, 0.95, 0.95]], [[0.5, 0.12, 0.6], [0.42, 0.78, 0.96]]];
      const leg = [0.3, 0.3, 0.32], spots = [];
      for (let s = K.sFin + 50; s < K.sFin + 104 && spots.length < teams.length; s += 1.5) for (const side of [1, -1]) for (const v of [4.2, 5.5, 7]) {
        const [x, z, i] = K.onSide(s, side, v), ro = Math.atan2(-T.nz[i] * side, -T.nx[i] * side);
        if (spots.length < teams.length && clear(x, z, 2.4)) { spots.push([x, z, ro]); occ.push([x, z, 3.6]); break; } }
      for (let k = spots.length, a = -18; k < teams.length; k++, a += 9) { const [x, z] = padAt(a, 21); if (clear(x, z, 2.4)) { spots.push([x, z, hh + Math.PI]); occ.push([x, z, 2.4]); } }
      spots.forEach(([x, z, ro], k) => { const [c1, c2] = teams[k];
        const g = at(x, z), y = gy(x, z) - 0.05, c = Math.cos(ro), s = Math.sin(ro), L = (u, w) => [x + c * u - s * w, z + s * u + c * w], H = 2.15, S = 1.55;
        for (const [u, w] of [[S, S], [S, -S], [-S, S], [-S, -S]]) { const [px, pz] = L(u, w); box(g, px, y, pz, 0.07, H, 0.07, ro, leg, null, true); }
        { const [px, pz] = L(0, 0); box(g, px, y + H - 0.28, pz, 2 * S + 0.06, 0.3, 2 * S + 0.06, ro, c1, c1, false); }   // the valance round the top
        const ap = [x, y + H + 0.7, z], cr = [[S, S], [S, -S], [-S, -S], [-S, S]].map(([u, w]) => { const [px, pz] = L(u * 1.02, w * 1.02); return [px, y + H + 0.02, pz]; }), inn = [x, y + H - 1, z];
        for (let q = 0; q < 4; q++) g.triO(cr[q], cr[(q + 1) % 4], ap, q % 2 ? c2 : c1, inn);   // the peaked roof in the team's two colours
        { const [px, pz] = L(-S + 0.03, 0); box(g, px, y, pz, 0.06, H - 0.3, 2 * S, ro, c1, null, true); }   // the back wall
        { const [px, pz] = L(-0.7, -0.4); box(g, px, y, pz, 0.6, 0.78, 1.7, ro, [0.92, 0.92, 0.9], null, true); }   // a table
        { const [px, pz] = L(-1.05, 1.0); box(g, px, y, pz, 0.55, 0.95, 0.75, ro, [0.8, 0.1, 0.08], [0.25, 0.25, 0.27], true); }   // the tool chest
        for (const w of [0.5, 1.15]) { const [px, pz] = L(0.9, w); cyl(g, px, y, pz, 0.32, 0.26 * 3, 6, tyre, [0.16, 0.16, 0.17]); }   // stacked tyres
        for (const w of [4.6, -4.6]) { const [vx, vz] = L(-0.3, w); if (k % 2 === 0 && clear(vx, vz, 2.7)) { vehicle(vx, vz, ro + Math.PI / 2, 3, c1); occ.push([vx, vz, 2.7]); nVeh++; break; } }   // the team's van
        nTent++;
        const [fx, fz] = L(1.9, -S - 0.3); cyl(g, fx, y, fz, 0.05, 6.2, 5, [0.85, 0.85, 0.88]); flags.push([fx, y + 6.1, fz, WD + (R() - 0.5) * 0.3, [[c1, c1, c2], [c1, c2, c1]], 1.8, 1.05]); nFlag++;   // the team's flag at the tent's corner
      }); }

    // flags on tall poles behind the barriers of the last straight, both sides, and along the car park's edge by the road's end (plain colours)
    { const pats = [[[[0.98, 0.82, 0.1]], [[0.1, 0.1, 0.12]]], [[[0.1, 0.34, 0.86], [0.95, 0.95, 0.95], [0.1, 0.34, 0.86]]], [[[0.86, 0.1, 0.1]], [[0.95, 0.95, 0.95]], [[0.86, 0.1, 0.1]]],
        [[[1, 0.48, 0.06], [1, 0.48, 0.06], [0.1, 0.1, 0.12]]], [[[0.16, 0.62, 0.28], [0.95, 0.95, 0.95]], [[0.95, 0.95, 0.95], [0.16, 0.62, 0.28]]], [[[0.52, 0.14, 0.62]], [[0.42, 0.74, 0.96]]]];
      const pole = (x, z, k) => { const y = gy(x, z) - 0.1, hgt = 7.6 + R() * 0.8; occ.push([x, z, 0.6]);
        cyl(at(x, z), x, y, z, 0.06, hgt, 5, [0.88, 0.88, 0.9], [0.95, 0.8, 0.3]); flags.push([x, y + hgt - 0.15, z, WD + (R() - 0.5) * 0.25, pats[k % pats.length], 2.6, 1.5]); nFlag++; };
      let k = 0;
      for (let s = K.sFin + 30; s < K.sFin + 104; s += 9) { const side = k % 2 ? 1 : -1; for (let v = 2; v < 5; v += 0.5) { const [x, z] = K.onSide(s, side, v); if (clear(x, z, 0.6)) { pole(x, z, k++); break; } } }
      for (let q = 0; q < 7; q++) { const a = -21 + q * 7 + (R() - 0.5); let b = -22; while (b < -15.5 && !clear(...padAt(a, b), 0.8)) b += 0.5; const [x, z] = padAt(a, b); if (clear(x, z, 0.8)) pole(x, z, k++); } }

    // the chimney: a steel flue on the visitor center's roof (at its far end, away from the road); its smoke rises and drifts with the wind
    const smk = (() => { const pd = K.padH, { hd, tx, tz, nx, nz, k } = pd, x = pd.x + (tx * 12.5 + nx * -5.2) * k, z = pd.z + (tz * 12.5 + nz * -5.2) * k, y0 = pd.h + 0.15 + 4.6 + 0.5, g = at(x, z);
      box(g, x, y0, z, 1.2, 0.35, 1.2, hd, [0.36, 0.36, 0.37], null, true); cyl(g, x, y0 + 0.3, z, 0.26, 2.5, 7, [0.66, 0.67, 0.7]); cyl(g, x, y0 + 2.8, z, 0.42, 0.18, 7, [0.3, 0.3, 0.32], [0.14, 0.14, 0.15]);
      return [x, y0 + 3.0, z]; })();

    // the scenery chunks with the new parts merged in (their shadows: pkOpsCast, by the same list)
    for (const [e, g] of gbs) { if (g.empty) continue;
      const m = e[0], og = m.geometry, add = g.geometry(), ng = new THREE.BufferGeometry();
      for (const a of ['position', 'normal', 'color']) { const A = og.attributes[a], Bq = add.attributes[a]; if (A.itemSize !== Bq.itemSize) continue; const arr = new Float32Array(A.array.length + Bq.array.length); arr.set(A.array); arr.set(Bq.array, A.array.length); ng.setAttribute(a, new THREE.BufferAttribute(arr, A.itemSize)); }
      ng.computeBoundingSphere(); m.geometry = ng; e[1] = ng.boundingSphere; og.dispose(); add.dispose(); }

    // the flags' cloth: into pkAmbient's summit flags mesh (the same vertex shader waves them; no draw call of its own)
    if (flags.length) {
      const fl = root.children.filter(o => o.name === 'pkFlags' && o.isMesh).sort((p, q) => q.geometry.boundingSphere.center.y - p.geometry.boundingSphere.center.y)[0];
      if (fl) { const og = fl.geometry, c = { P: Array.from(og.attributes.position.array), N: Array.from(og.attributes.normal.array), C: Array.from(og.attributes.color.array), F: Array.from(og.attributes.aFl.array), I: Array.from(og.index.array) };
        for (const [x, y, z, rot, rows, W, H] of flags) {   // (as pkAmbient)
          const cs = Math.cos(rot), sn = Math.sin(rot), nc = Math.max(...rows.map(r => r.length)), sub = Math.ceil(4 / nc), ph = (x * 0.37 + z * 0.23) % TAU + (y % 7), amp = W * (0.055 + 0.05 * sstep(0, 440, y));
          rows.forEach((row, r) => { for (let q = 0; q < nc; q++) { const col = row[q % row.length], v = c.P.length / 3;
            for (let m = 0; m <= sub; m++) { const u = (q + m / sub) / nc;
              for (const f of [r / rows.length, (r + 1) / rows.length]) { c.P.push(x + cs * W * u, y - H * f - u * u * 0.06 * H, z + sn * W * u); c.N.push(-sn, 0, cs); c.C.push(col[0], col[1], col[2]); c.F.push(u, ph, amp); } }
            for (let m = 0; m < sub; m++) { const a = v + m * 2; c.I.push(a, a + 2, a + 3, a, a + 3, a + 1); } } });
        }
        const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(c.P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(c.N, 3));
        g.setAttribute('color', new THREE.Float32BufferAttribute(c.C, 3)); g.setAttribute('aFl', new THREE.Float32BufferAttribute(c.F, 3)); g.setIndex(c.I); g.computeBoundingSphere(); g.boundingSphere.radius += 1;
        fl.geometry = g; og.dispose(); }
    }

    // the smoke: soft puffs from the flue (one Points; culled)
    const NS = 18, sp = new Float32Array(NS * 3), sk = new Float32Array(NS * 2);
    for (let k = 0; k < NS; k++) { sp[k * 3] = smk[0] + (R() - 0.5) * 0.2; sp[k * 3 + 1] = smk[1]; sp[k * 3 + 2] = smk[2] + (R() - 0.5) * 0.2; sk[k * 2] = (k + R() * 0.5) / NS; sk[k * 2 + 1] = R(); }
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3)); sg.setAttribute('aK', new THREE.BufferAttribute(sk, 2));
    sg.boundingSphere = new THREE.Sphere(new THREE.Vector3(smk[0] + wx * 8, smk[1] + 5, smk[2] + wz * 8), 16);
    const sU = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, { uW: { value: new THREE.Vector2(wx, wz) }, uS: { value: 400 }, uC: { value: new THREE.Color(0.9, 0.88, 0.88) }, uA: { value: 0.62 } }]);
    sU.uT = uT;
    const pts = new THREE.Points(sg, new THREE.ShaderMaterial({ uniforms: sU, fog: true, transparent: true, depthWrite: false,
      vertexShader: 'uniform vec2 uW; uniform float uT, uS, uA; uniform vec3 uC; attribute vec2 aK; varying vec4 vC; varying float vFd;\n' +
        'void main() { float life = 9.0 + 3.0 * aK.y, u = fract(uT / life + aK.x), age = u * life, ph = aK.y * 6.2832;\n' +
        '  vec3 p = position + vec3(0.0, 7.0 * (1.0 - (1.0 - u) * (1.0 - u)), 0.0); p.xz += uW * age * (0.25 + 0.9 * u) + vec2(sin(age * 0.7 + ph), cos(age * 0.6 + ph)) * 0.7 * u;\n' +
        '  float sz = 0.5 + 3.4 * sqrt(u), a = smoothstep(0.0, 0.08, u) * pow(1.0 - u, 1.5) * uA;\n' +
        '  vec4 mv = modelViewMatrix * vec4(p, 1.0); vFd = -mv.z; gl_PointSize = clamp(sz * uS / max(1.0, vFd), 1.5, 160.0); gl_Position = projectionMatrix * mv; vC = vec4(uC * (0.9 + 0.12 * u), a); }',
      fragmentShader: 'uniform vec3 fogColor; uniform float fogNear, fogFar; varying vec4 vC; varying float vFd;\n' +
        'void main() { vec2 d = gl_PointCoord - 0.5; float r = dot(d, d) * 4.0; if (r > 1.0) discard; gl_FragColor = vec4(mix(vC.rgb, fogColor, smoothstep(fogNear, fogFar, vFd)), vC.a * (1.0 - r) * (1.0 - r)); }' }));
    pts.renderOrder = 7; pts.matrixAutoUpdate = false; pts.name = 'pkSmoke'; root.add(pts);
    pts.onBeforeRender = (r, sc, cam) => { sU.uS.value = r.domElement.height * cam.projectionMatrix.elements[5] / 2; };
    Object.assign(sm, { sU, pts });
    out.pkSum6 = { veh: nVeh, tents: nTent, flags: nFlag, cloudCells: nCl };   // (for the tests and the screenshot tools)
    out.dyn.pkSum = sm;
  }
  function pkSummitUpdate(sm, t, car) {
    sm.uT.value = t % 1000;
    const fr = (v) => v - Math.floor(v), Rn = typeof Render !== 'undefined' ? Render : null, A = Rn && Rn.atmos, key = A ? A.tod + A.season : 'daysummer', wet = Rn && Rn.raining ? 1 : 0;
    if (key !== sm.tod || wet !== sm.wet) {   // the light of the time of day: the sea of clouds pink-white at dawn, thinner and orange at dusk, none at night or in a storm; the smoke with it
      sm.tod = key; sm.wet = wet; const tod = A ? A.tod : 'day', win = A && A.season === 'winter', U = sm.cU;
      sm.k = wet || tod === 'night' ? 0 : tod === 'dusk' ? 0.6 : 1; U.uK.value = sm.k;
      if (tod === 'dusk') { U.uL.value.setRGB(1, 0.76, 0.62); U.uS.value.setRGB(0.5, 0.49, 0.64); sm.sU.uC.value.setRGB(0.82, 0.72, 0.68); sm.sU.uA.value = 0.5; }
      else if (tod === 'night') { sm.sU.uC.value.setRGB(0.24, 0.26, 0.32); sm.sU.uA.value = 0.35; }
      else { U.uL.value.setRGB(1, win ? 0.97 : 0.93, win ? 0.98 : 0.9); U.uS.value.setRGB(0.7, win ? 0.75 : 0.72, win ? 0.88 : 0.84); sm.sU.uC.value.setRGB(0.9, 0.88, 0.88); sm.sU.uA.value = 0.62; }
    }
    const cm = sm.cm; if (sm.k <= 0) { cm.visible = false; return; }
    sm.cU.uO.value.set(fr(-t * 1.3 * 0.59 / 210), fr(t * 1.3 * 0.81 / 210), fr(-t * 1.9 * 0.59 / 76 + t * 0.4 / 76), fr(t * 1.9 * 0.81 / 76));   // (drifting with the wind, the billows slowly changing shape)
    if (!car) { if (sm.cx !== 0 || sm.cz !== 0) sm.grid(0, 0); cm.visible = sm.q > 0; return; }   // (no car: the grid at a fixed place, so the world's fingerprint does not depend on the last view)
    const cam = Rn && Rn.camera; if (!cam || !cam.isCamera) return;
    // the grid: 390 m round the point where the camera's view meets the road's height, rebuilt when that moves a cell
    const e = cam.matrixWorld.elements, dy = -e[9], tt = clamp((e[13] - (car.roadY || 0)) / Math.max(0.15, -dy), 0, 200), NG = sm.NG;
    const ga = Math.round((e[12] - e[8] * tt - sm.x0) / sm.SC) - NG / 2, gb = Math.round((e[14] - e[10] * tt - sm.z0) / sm.SC) - NG / 2;
    if (ga !== sm.cx || gb !== sm.cz) sm.grid(ga, gb);
    cm.visible = sm.q > 0;
  }

  /* ---- round 7: the spectators react to the car. The shared crowd shader (every track: arms up and a hop within ~50 m of uCar, ~28% calm by a phase
     hash) extended for Pikes Peak only, by its own material (program key 'crowdPk'): the reaction reaches ~62 m (3D, so the leg above in the W's
     does not cheer for the car below), four ways of cheering (both arms up and jumping, one arm waving wide, a fist pumping, clapping over the head),
     the photographers (the filming pose) keep their cameras up, and everyone within ~75 m turns to follow the car (all from uCar in the vertex
     shader: no per-instance JS). Camera flashes: one Points mesh with every photographer's camera, each flashing in its own rhythm while the car
     is within ~60 m (uTime, uCar: the crowd's own uniforms, nothing per frame). out.dyn.pkCheer: the crowd groups (x, y, z, weight) for the
     cheer's sound (Sfx atmoSpots), heavier at the hairpins, the W's and the summit ---- */
  function pkCrowd7(K) {
    const grp = K.root.getObjectByName('crowds'), U = K.CR.U; if (!grp) return;
    const ims = grp.children.filter(o => o.isInstancedMesh && o.name === 'crowd'); if (!ims.length) return;
    const old = ims[0].material, m = crowdMat(U), ob = m.onBeforeCompile;
    m.onBeforeCompile = (sh) => { ob(sh);
      sh.vertexShader = sh.vertexShader
        .replace('smoothstep(14.0, 52.0, length(crW.xz - uCar.xz))', 'smoothstep(18.0, 62.0, length(crW - uCar))')
        .replace('mat3 crM = mat3(1.0);', [
          'float crHop = crEx * max(0.0, sin(uTime * 8.0 + crPh)) * 0.16;',
          'float crCam = abs(crPose - 3.0) < 0.5 ? 1.0 : crPose < 0.5 && fract(crV * 0.618034 + 0.13) < 0.3 ? crEx : 0.0;',   // the photographers (filming, and some who stood): the camera up at the eyes
          'if (crCam > 0.0) { rL = mix(rL, -0.3, crCam); rR = mix(rR, -0.3, crCam); fL = mix(fL, 1.45, crCam); fR = mix(fR, 1.45, crCam); crHop *= 1.0 - crCam; }',
          'else if (crEx > 0.001 && (crPose < 4.5 || crSit > 0.5)) { float k = fract(crPh * 5.31 + crV * 0.013), tt = uTime * (0.9 + 0.2 * fract(crPh * 7.1)) + crPh;',
          '  if (k < 0.34) crHop = crEx * max(0.0, sin(tt * 7.0)) * 0.3;',   // both arms up, jumping
          '  else if (k < 0.58) { rR = mix(rR, 1.95 + 0.85 * sin(tt * 5.0), crEx); fR = mix(fR, -0.1, crEx); rL = mix(rL, 0.35, crEx); fL = mix(fL, 0.25, crEx); }',   // one arm waving wide
          '  else if (k < 0.78) { float p = max(0.0, sin(tt * 9.0)); rR = mix(rR, 2.3 + 0.55 * p, crEx); fR = mix(fR, 0.2, crEx); rL = mix(rL, 0.3, crEx); fL = mix(fL, 0.5, crEx); crHop = crEx * p * 0.08; }',   // a fist pumping
          '  else { float c = abs(sin(tt * 6.5)); rL = mix(rL, 2.68 - 0.3 * c, crEx); rR = mix(rR, 2.68 - 0.3 * c, crEx); fL = mix(fL, 0.05, crEx); fR = mix(fR, 0.05, crEx); } }',   // clapping over the head
          'mat3 crM = mat3(1.0);'].join('\n'))
        .replace('if (crBone < 4.5) objectNormal = crM * objectNormal;', [
          'if (crBone < 4.5) objectNormal = crM * objectNormal;',
          'vec3 crDv = uCar - crW, crIa = instanceMatrix[0].xyz, crIc = instanceMatrix[2].xyz;',   // the car in the figure's own frame (x its right, z its facing)
          'float crLx = dot(crIa, crDv) / dot(crIa, crIa), crLz = dot(crIc, crDv) / dot(crIc, crIc), crLd = max(0.01, length(vec2(crLx, crLz)));',
          'float crYa = clamp(atan(crLx, crLz), -1.3, 1.3) * (1.0 - smoothstep(30.0, 75.0, length(crDv))) * smoothstep(-0.6, 0.2, crLz / crLd);',   // (fades out towards behind: no flip)
          'float crYc = cos(crYa), crYs = sin(crYa); mat3 crY = mat3(crYc, 0.0, -crYs, 0.0, 1.0, 0.0, crYs, 0.0, crYc);',
          'objectNormal = crY * objectNormal;'].join('\n'))
        .replace('else transformed.y += crEx * max(0.0, sin(uTime * 8.0 + crPh)) * 0.16;', 'else transformed.y += crHop;\ntransformed = crY * transformed;');
    };
    m.customProgramCacheKey = () => 'crowdPk';
    for (const o of grp.children) if (o.material === old) o.material = m;
    old.dispose();
    // the photographers' cameras (head height, per instance: a flash phase and period from a position hash) and the crowd groups for the sound
    const P = [], F = [], S = [], hp = T.corners.filter(c => c.sev >= 3).map(c => { const i = T.idx((c.i0 + c.i1) / 2 * T.ds); return [T.px[i], T.pz[i]]; }).flat();
    const wS = [], sm = [];   // road samples along the W's (d 2918-3411) and the last 160 m below the summit
    for (let s = T.startS + 2918; s <= T.startS + 3411; s += 16) { const i = T.idx(s); wS.push(T.px[i], T.pz[i]); }
    for (let s = T.finishS - 160; s <= T.len - 2; s += 16) { const i = T.idx(s); sm.push(T.px[i], T.pz[i]); }
    const fr = (u) => u - Math.floor(u), nearL = (L, x, z, r) => { for (let k = 0; k < L.length; k += 2) if ((L[k] - x) ** 2 + (L[k + 1] - z) ** 2 < r * r) return true; return false; };
    for (const im of ims) {
      const M = im.instanceMatrix.array, A = im.geometry.getAttribute('aCrowd').array, ox = im.position.x, oz = im.position.z; let sy = 0;
      for (let q = 0; q < im.count; q++) { const o = q * 16; sy += M[o + 13];
        const a0 = A[q * 2], v = A[q * 2 + 1], pose = Math.floor(a0), x = M[o + 12] + ox, z = M[o + 14] + oz, h = Math.hypot(M[o + 4], M[o + 5], M[o + 6]);
        if (pose !== 3) { if (pose || fr(v * 0.618034 + 0.13) >= 0.3) continue;   // (as the shader: the filming pose, or 30% of those who stood (by the variant)
          if (fr((a0 - pose) * 6.2832 * 2.713 + v * 0.0171) < 0.28 && !nearL(hp, x, z, 33)) continue; }   // who cheer: not the calm ones, but at the hairpins all do: pkOpsUpdate)
        P.push(x, M[o + 13] + 1.5 * h, z); F.push(crH(x, z, 21), 1.2 + 2.2 * crH(x, z, 22)); }
      const x = ox, z = oz, n = im.count, heat = nearL(sm, x, z, 45) ? 1.5 : nearL(hp, x, z, 50) ? 1.4 : nearL(wS, x, z, 40) ? 1.3 : 1;
      S.push(x, sy / n, z, Math.min(1.6, (0.25 + 0.75 * Math.min(1, n / 45)) * heat));
    }
    K.out.dyn.pkCheer = { spots: Float32Array.from(S) };
    if (!P.length) return;
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('aF', new THREE.Float32BufferAttribute(F, 2));
    const fU = { uTime: U.uTime, uCar: U.uCar, uH: { value: 400 } };
    const fm = new THREE.ShaderMaterial({ uniforms: fU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
      vertexShader: ['attribute vec2 aF; uniform float uTime, uH; uniform vec3 uCar; varying float vB;',
        'void main() { vec3 p = position, d = uCar - p; float dl = length(d), f = fract(uTime / aF.y + aF.x) * aF.y;',
        '  float b = (1.0 - smoothstep(40.0, 62.0, dl)) * step(5.0, dl) * max(0.0, 1.0 - f / 0.085);',   // one flash per period, 85 ms
        '  p.xz += d.xz / max(0.1, length(d.xz)) * 0.36; vB = b; vec4 mv = modelViewMatrix * vec4(p, 1.0);',   // (the camera held towards the car)
        '  gl_Position = b > 0.0 ? projectionMatrix * mv : vec4(2.0, 2.0, 2.0, 1.0);',
        '  gl_PointSize = b > 0.0 ? clamp(4.0 * (0.55 + 0.45 * b) * uH * projectionMatrix[1][1] / max(1.0, -mv.z), 9.0 * b, 90.0) : 0.0; }'].join('\n'),
      fragmentShader: ['varying float vB;',
        'void main() { vec2 q = gl_PointCoord * 2.0 - 1.0; float r = length(q);',
        '  float a = smoothstep(0.4, 0.0, r) + 0.45 * exp(-r * r * 6.0) + 0.55 * (max(0.0, 1.0 - abs(q.x) * 10.0) + max(0.0, 1.0 - abs(q.y) * 10.0)) * max(0.0, 1.0 - r);',   // core, glow, a four-point star
        '  a *= vB * (1.0 - smoothstep(0.75, 1.0, r)); if (a < 0.004) discard; gl_FragColor = vec4(1.0, 0.97, 0.92, min(1.0, a)); }'].join('\n') });
    const pts = new THREE.Points(g, fm), v2 = new THREE.Vector2(); pts.name = 'pkFlash'; pts.frustumCulled = false; pts.renderOrder = 5;
    pts.onBeforeRender = (r) => { fU.uH.value = r.getDrawingBufferSize(v2).y * 0.5; };
    K.root.add(pts);
  }

  /* ---- round 9: the modern race on the asphalt (not on the gravel variant): safety foam blocks and catch fences, TV camera towers and cranes,
     the modern paddock at the start (team trucks, EV chargers, inflatable arches, a big screen), rescue vehicles and the helipad (own random stream) ---- */
  function pkModern(K) {
    const R = rng(9907), { scen, CR, sStart, sFin } = K, gy = pkGround, PI = Math.PI, W1 = [1, 1, 1], out = K.out, tg = plZam(1000);
    const info = out.pkMod = { foam: 0, fence: 0, nets: [], tv: [], jib: [], ph: [], trucks: 0, ev: 0, heli: null, resc: [], screen: null, arch: null };   // (where things went: the tests and the screenshot tools)
    const hard = (x, z) => { for (const e of K.excl) if (!K.crSoft.has(e) && (x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; return false; };   // buildings, pads, landmarks (not the crowds' tree-only circles)
    const busy = (x, z, r) => { const S = CR.ppl.size; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const L = CR.ppl.map.get((Math.floor(x / S) + a) + ',' + (Math.floor(z / S) + b)); if (L) for (let q = 0; q < L.length; q += 9) if ((L[q] - x) ** 2 + (L[q + 2] - z) ** 2 < r * r) return true; } return false; };
    const ex = (x, z, r) => K.excl.push({ x, z, r });
    const nrm = (a, b) => { const l = Math.hypot(a, b) || 1; return [a / l, b / l]; }, sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
    const DARK = [0.13, 0.13, 0.15], STEEL = [0.66, 0.67, 0.7], WHT = [0.95, 0.95, 0.94], RED = [0.84, 0.1, 0.08], TYRE = [0.08, 0.08, 0.09], GLASS = [0.16, 0.2, 0.26], LIME = [0.8, 0.96, 0.18], ORG = [1, 0.46, 0.08];
    const beam = (g, a, b, r, col) => {   // square rod from a to b
      const dx = b[0] - a[0], dy = b[1] - a[1], dz = b[2] - a[2], L = Math.hypot(dx, dy, dz) || 1;
      let px = -dz, pz = dx, pl = Math.hypot(px, pz); if (pl < 1e-4) { px = 1; pz = 0; pl = 1; } px *= r / pl; pz *= r / pl;
      const ex2 = dy * pz / L, ey = (dz * px - dx * pz) / L, ez = -dy * px / L, cs = [[1, 1], [-1, 1], [-1, -1], [1, -1]];
      const rg = (p) => cs.map(([u, v]) => [p[0] + px * u + ex2 * v, p[1] + ey * v, p[2] + pz * u + ez * v]), P0 = rg(a), P1 = rg(b), inn = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
      for (let k = 0; k < 4; k++) g.quadO(P0[k], P0[(k + 1) % 4], P1[(k + 1) % 4], P1[k], col, inn);
    };

    /* ---- the atlas (1024 x 1024; the rows above 256 px glow at night: the screens): the big screen's live picture 512 x 256, the chargers' screens, the
       timing ticker, the inflatable arch's print 1024 x 128, four team liveries 512 x 128, the helipad's H, the catch fence's mesh (transparent), the TV
       channel's board, the charging canopy's fascia; places and heights only, no firms ---- */
    const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const cx = cv.getContext('2d');
    const txt = (s, x, y, px, col, mw, it) => { cx.fillStyle = col; cx.font = (it ? 'italic ' : '') + '900 ' + px + 'px Arial, sans-serif'; cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.fillText(s, x, y, mw); };
    const rect = (x, y, w2, h, col) => { cx.fillStyle = col; cx.fillRect(x, y, w2, h); };
    const poly = (pts, col) => { cx.fillStyle = col; cx.beginPath(); pts.forEach(([a, b], k) => k ? cx.lineTo(a, b) : cx.moveTo(a, b)); cx.fill(); };
    const AT = { scr: [0, 0, 512, 256], ev: [512, 0, 256, 128], led: [512, 128, 512, 128], arch: [0, 256, 1024, 128],
      liv: [[0, 384, 512, 128], [512, 384, 512, 128], [0, 512, 512, 128], [512, 512, 512, 128]], hpad: [0, 640, 256, 256], mesh: [256, 640, 256, 256], tv: [512, 640, 512, 64], amb: [512, 704, 512, 64], zone: [0, 896, 1024, 128] };
    const uv = (c, ins) => { const e = ins == null ? 2 : ins; return [(c[0] + e) / 1024, 1 - (c[1] + c[3] - e) / 1024, (c[0] + c[2] - e) / 1024, 1 - (c[1] + e) / 1024]; };   // atlas cell -> [u0, v0, u1, v1]
    { // the big screen: the live picture (the car on the road under the summit), the LIVE bug, a timing bar
      const [x0, y0] = AT.scr, gr = cx.createLinearGradient(0, y0, 0, y0 + 256); gr.addColorStop(0, '#3a7fd0'); gr.addColorStop(0.55, '#a9d2f2'); cx.fillStyle = gr; cx.fillRect(x0, y0, 512, 256);
      poly([[x0, y0 + 170], [x0 + 140, y0 + 70], [x0 + 230, y0 + 120], [x0 + 330, y0 + 40], [x0 + 512, y0 + 150], [x0 + 512, y0 + 256], [x0, y0 + 256]], '#8f7d76');
      poly([[x0 + 300, y0 + 58], [x0 + 330, y0 + 40], [x0 + 365, y0 + 62], [x0 + 340, y0 + 70]], '#f4f6f8');
      poly([[x0, y0 + 205], [x0 + 512, y0 + 160], [x0 + 512, y0 + 256], [x0, y0 + 256]], '#6d8a4a');
      poly([[x0 + 120, y0 + 256], [x0 + 300, y0 + 168], [x0 + 350, y0 + 168], [x0 + 330, y0 + 256]], '#4a4c52');
      rect(x0 + 238, y0 + 188, 40, 20, '#e8e8ea'); rect(x0 + 242, y0 + 180, 30, 12, '#1d3f8f'); rect(x0 + 236, y0 + 206, 10, 6, '#111'); rect(x0 + 270, y0 + 206, 10, 6, '#111');
      rect(x0 + 14, y0 + 14, 74, 30, '#d8261e'); txt('LIVE', x0 + 51, y0 + 30, 22, '#fff', 66);
      rect(x0, y0 + 222, 512, 34, 'rgba(10,12,16,0.85)'); txt('#21  COLORADO   3:42.18   -1.27', x0 + 256, y0 + 240, 22, '#ffd23a', 490);
      // the chargers' screens: a green plug, the charge
      { const [a, b] = AT.ev; rect(a, b, 256, 128, '#062218'); txt('EV', a + 70, b + 64, 64, '#39e07a', 110); rect(a + 140, b + 30, 96, 68, '#39e07a'); rect(a + 146, b + 36, 50, 56, '#0b4a2a'); txt('84%', a + 190, b + 66, 30, '#062218', 80); }
      { const [a, b] = AT.led; rect(a, b, 512, 128, '#050607'); txt('LIVE TIMING', a + 256, b + 40, 40, '#ffb61e', 480); txt('SPLIT 2   2:06.94', a + 256, b + 92, 40, '#39e07a', 480); }
    }
    { const [a, b] = AT.arch; rect(a, b, 1024, 128, '#e8231c'); rect(a, b + 8, 1024, 6, '#fff'); rect(a, b + 114, 1024, 6, '#fff'); txt('PIKES PEAK  ·  4301 m', a + 512, b + 66, 92, '#fff', 980, 1); }
    const LIV = [['#0e1a2b', '#38e0c8', 'PIKES PEAK', '#fff'], ['#f2f2ee', '#d8261e', 'GLEN COVE', '#141416'], ['#121316', '#e02a1f', 'COLORADO', '#fff'], ['#f2c230', '#13306b', '4301 m', '#13306b']];
    LIV.forEach(([bg, ac, nm, ink], k) => { const [a, b] = AT.liv[k]; rect(a, b, 512, 128, bg); poly([[a, b + 128], [a + 150, b], [a + 210, b], [a + 60, b + 128]], ac); poly([[a + 452, b + 128], [a + 512, b + 40], [a + 512, b + 128]], ac); txt(nm, a + 300, b + 64, 50, ink, 380, 1); });
    { const [a, b] = AT.hpad; rect(a, b, 256, 256, '#3c3f44'); cx.strokeStyle = '#f2c230'; cx.lineWidth = 8; cx.strokeRect(a + 8, b + 8, 240, 240);
      cx.strokeStyle = '#f4f4f2'; cx.lineWidth = 12; cx.beginPath(); cx.arc(a + 128, b + 128, 92, 0, TAU); cx.stroke(); rect(a + 86, b + 74, 20, 108, '#f4f4f2'); rect(a + 150, b + 74, 20, 108, '#f4f4f2'); rect(a + 106, b + 118, 44, 20, '#f4f4f2'); }
    { const [a, b] = AT.mesh; cx.clearRect(a, b, 256, 256); cx.save(); cx.beginPath(); cx.rect(a, b, 256, 256); cx.clip(); cx.strokeStyle = 'rgba(214,218,222,0.95)'; cx.lineWidth = 2.2;   // the chain-link mesh (the rest of the cell stays transparent)
      for (let k = -256; k <= 256; k += 16) { cx.beginPath(); cx.moveTo(a + k, b); cx.lineTo(a + k + 256, b + 256); cx.stroke(); cx.beginPath(); cx.moveTo(a + k + 256, b); cx.lineTo(a + k, b + 256); cx.stroke(); }
      rect(a, b, 256, 7, 'rgba(70,74,78,1)'); rect(a, b + 249, 256, 7, 'rgba(70,74,78,1)'); rect(a, b + 84, 256, 3, 'rgba(150,154,158,1)'); rect(a, b + 168, 256, 3, 'rgba(150,154,158,1)'); cx.restore(); }   // (tension wires)
    { const [a, b] = AT.tv; rect(a, b, 512, 64, '#13306b'); rect(a, b, 120, 64, '#f2c230'); txt('4301 m', a + 60, b + 33, 30, '#13306b', 110); txt('PIKES PEAK  LIVE', a + 316, b + 33, 38, '#fff', 370); }
    { const [a, b] = AT.amb; rect(a, b, 512, 64, '#f4f4f2'); rect(a, b + 4, 512, 6, '#d8261e'); rect(a, b + 54, 512, 6, '#d8261e'); txt('RACE RESCUE', a + 256, b + 33, 40, '#d8261e', 480); }
    { const [a, b] = AT.zone; rect(a, b, 1024, 128, '#0e1a2b'); rect(a, b + 112, 1024, 16, '#38e0c8'); txt('CHARGE ZONE  ·  ELECTRIC CLASS', a + 560, b + 60, 66, '#fff', 860); poly([[a + 70, b + 14], [a + 30, b + 70], [a + 62, b + 70], [a + 46, b + 114], [a + 100, b + 50], [a + 68, b + 50], [a + 90, b + 14]], '#38e0c8'); }
    // a textured quad A B C D (bottom left, bottom right, top right, top left as read from its front) with the atlas cell c; the back (if col) a plain quad in the scenery
    const tq = (A, B, C, D, c, back, ins) => { const u = uv(c, ins), nx = (B[1] - A[1]) * (D[2] - A[2]) - (B[2] - A[2]) * (D[1] - A[1]), ny = (B[2] - A[2]) * (D[0] - A[0]) - (B[0] - A[0]) * (D[2] - A[2]), nz = (B[0] - A[0]) * (D[1] - A[1]) - (B[1] - A[1]) * (D[0] - A[0]), l = Math.hypot(nx, ny, nz) || 1;
      const m = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2, (A[2] + C[2]) / 2];
      tg.get(A[0], A[2]).quadO(A, B, C, D, W1, [m[0] - nx / l, m[1] - ny / l, m[2] - nz / l], [[u[0], u[1]], [u[2], u[1]], [u[2], u[3]], [u[0], u[3]]]);
      if (back) { const o = 0.03, s2 = (p) => [p[0] - nx / l * o, p[1] - ny / l * o, p[2] - nz / l * o]; scen.get(A[0], A[2]).quadO(s2(A), s2(B), s2(C), s2(D), back, [m[0] + nx / l, m[1] + ny / l, m[2] + nz / l]); } };
    // an upright board: bottom centre (bx, by, bz), facing (fx, fz), W x H
    const board = (bx, by, bz, fx, fz, W, H, c, back) => { const ux = fz, uz = -fx, hw = W / 2;
      tq([bx - ux * hw, by, bz - uz * hw], [bx + ux * hw, by, bz + uz * hw], [bx + ux * hw, by + H, bz + uz * hw], [bx - ux * hw, by + H, bz - uz * hw], c, back); };

    // footprint L along (ux, uz) x W across centred at (x, z): beyond the barrier (dd >= 1.5), clear of buildings and people, not steep, near the road's height (y0) -> [lowest, highest ground] or null
    const fit = (x, z, ux, uz, L, W, dh, y0, dn, up) => { let lo = 1e9, hi = -1e9;
      for (let a = -1; a <= 1; a += 0.5) for (let b = -1; b <= 1; b += 0.5) { const px = x + ux * a * L / 2 - uz * b * W / 2, pz = z + uz * a * L / 2 + ux * b * W / 2;
        if (pkNear(px, pz).dd < 1.5 || hard(px, pz) || busy(px, pz, 0.9)) return null; const h = gy(px, pz); lo = Math.min(lo, h); hi = Math.max(hi, h); }
      return hi - lo < dh && lo > y0 - (dn || 3) && hi < y0 + (up || 4) ? [lo, hi] : null; };
    // the footprint nearest the road within s0 +- span, on the sides (the first preferred) and the distances es beyond the barrier (+1.5 m and half its width)
    const spot = (s0, sides, es, L, W, span, dh) => { let b = null, bs = 1e9;
      for (let d = 0; d <= span; d += 2) for (const sg of d ? [-1, 1] : [1]) for (const side of sides) for (const e of es) {
        const sc = e + d * 0.06 + (side === sides[0] ? 0 : 3); if (sc >= bs) continue;
        const q = crAt(s0 + d * sg); if (!q) continue; const o = side * ((side > 0 ? q.br : q.bl) + 1.5 + e + W / 2), x = q.px + q.nx * o, z = q.pz + q.nz * o, tx = q.tx, tz = q.tz, nx = q.nx * side, nz = q.nz * side, hy = q.hy, i = q.i;
        const f = fit(x, z, tx, tz, L, W, dh, hy); if (!f) continue;
        bs = sc; b = { x, z, s: s0 + d * sg, side, i, lo: f[0], hi: f[1], nx, nz, tx, tz, hy }; }
      return b; };
    const apex = (s) => { const q = crAt(s); return [q.px, q.hy, q.pz]; };

    /* ---- people: crew figures in the scenery (on the towers and the crane; 150 vertices), photographers as spectator figures in hi-vis ---- */
    const SKIN = [[0.96, 0.78, 0.63], [0.86, 0.63, 0.47], [0.66, 0.45, 0.31], [0.42, 0.29, 0.2]], PANTS = [[0.19, 0.27, 0.44], [0.1, 0.1, 0.12], [0.33, 0.34, 0.37]];
    const man = (g, x, y, z, fx, fz, shirt, o) => {   // facing (fx, fz), standing at height y; o.up: the hands forwards on the camera's handles, o.hat
      o = o || {}; const h = (k) => crH(x, z, 60 + k), skin = SKIN[Math.floor(h(1) * 4)], pants = PANTS[Math.floor(h(2) * 3)], r = Math.atan2(fz, fx), ax = -fz, az = fx;
      const B = (a, b, yb, sx, sy, sz, col, top) => box(g, x + fx * a + ax * b, y + yb, z + fz * a + az * b, sx, sy, sz, r, col, top, true);
      B(0, 0, 0, 0.22, 0.84, 0.34, pants); B(0, 0, 0.84, 0.26, 0.58, 0.44, shirt); B(0, 0, 1.43, 0.24, 0.26, 0.22, skin, o.hat || [0.12, 0.1, 0.08]);
      if (o.up) for (const b of [-0.2, 0.2]) B(0.18, b, 1.2, 0.4, 0.1, 0.1, shirt, null); else for (const b of [-0.27, 0.27]) B(0, b, 0.8, 0.12, 0.6, 0.1, shirt);
    };
    const tvCam = (g, x, y, z, fx, fz, legs) => {   // a broadcast camera pointing (fx, fz): the body, the big lens, the viewfinder; on a tripod (legs) with its head at y + 1.35
      const r = Math.atan2(fz, fx), ax = -fz, az = fx, hy = y + (legs ? 1.32 : 0);
      if (legs) for (let k = 0; k < 3; k++) { const a = r + PI + (k - 1) * 2.1; beam(g, [x, hy, z], [x + Math.cos(a) * 0.5, y, z + Math.sin(a) * 0.5], 0.022, DARK); }
      box(g, x, hy, z, 0.64, 0.34, 0.28, r, [0.22, 0.23, 0.25], [0.32, 0.33, 0.35]); box(g, x + fx * 0.5, hy + 0.05, z + fz * 0.5, 0.4, 0.24, 0.24, r, [0.06, 0.06, 0.07]);
      box(g, x - fx * 0.12 + ax * 0.19, hy + 0.24, z - fz * 0.12 + az * 0.19, 0.22, 0.15, 0.1, r, DARK); box(g, x - fx * 0.1, hy + 0.34, z - fz * 0.1, 0.36, 0.03, 0.05, r, RED, null, true);   // (a red tally strip)
    };
    // a photographer: one of the spectator figures (instanced) in a hi-vis bib, nudged a few cm until crowdPut's hashes give the filming pose (the camera at the eyes: pkCrowd7's
    // flashes too), a camera with a long white lens on a monopod just in front of him
    const photog = (x, z, fx, fz, col) => {
      for (let q = 0; q < 121; q++) { const qx = x + ((q % 11) - 5) * 0.03, qz = z + (Math.floor(q / 11) - 5) * 0.03, h = (k) => crH(qx, qz, k);
        if (h(2) < 0.25 || h(2) >= 0.35 || h(3) < 0.04 || pkNear(qx, qz).dd < 1.5) continue;
        if (!K.putPerson(qx, qz, Math.atan2(-fx, fz), col, true)) continue;
        const a = Math.atan2(fx, fz) + (h(8) - 0.5) * 0.5, sx = Math.sin(a), sz = Math.cos(a), sy = 0.9 + 0.2 * h(5), y = gy(qx, qz), g = scen.get(qx, qz), r = Math.atan2(sz, sx), px = qx + sx * 0.36, pz = qz + sz * 0.36, cy = y + 1.47 * sy;
        box(g, px, cy - 0.07, pz, 0.14, 0.13, 0.16, r, [0.08, 0.08, 0.09]); box(g, px + sx * 0.22, cy - 0.05, pz + sz * 0.22, 0.3, 0.1, 0.1, r, [0.88, 0.88, 0.85], [0.94, 0.94, 0.92]); beam(g, [px + sx * 0.1, cy - 0.08, pz + sz * 0.1], [px + sx * 0.14, y, pz + sz * 0.14], 0.016, DARK);
        CR.avoid(qx, qz, 0.8); info.ph.push([Math.round(pkNear(qx, qz).i * T.ds), +pkNear(qx, qz).dd.toFixed(1)]); return true; }
      return false; };

    /* ---- 1. safety: foam block walls (blue and white) along the rail on the outside of the hairpins and of the fast bends, just in front of it ---- */
    const foamC = [[0.12, 0.3, 0.76], [0.92, 0.92, 0.9]], foamT = [[0.2, 0.42, 0.88], [0.98, 0.98, 0.96]];
    const foam = (s0, s1, side) => {   // (in runs: broken where a side road marked open crosses the barrier line, pkMouths)
      for (const [a, b] of pkMouths(side, K.w)) if (a < s1 && b > s0) { if (a - s0 > 1.5) foamRun(s0, a, side); s0 = b; }
      if (s1 - s0 > 1.5) foamRun(s0, s1, side); };
    const onHill = (i, side) => !!(out.pkHill && out.pkHill(i, side));
    const foamRun = (s0, s1, side) => { const pts = [], fm = out.barKind && out.barKind.foam ? out.barKind.foam[side > 0 ? 1 : 0] : null;   // (no shadow: in the terrain tiles; only the faces that show: the front, the top, the row's two ends; 12-18 vertices a block)
      for (let s = s0; s <= s1; s += 0.25) { const q = crAt(s); if (!q) continue; const o = side * ((side > 0 ? q.br : q.bl) + 0.05); pts.push([q.px + q.nx * o, q.hy, q.pz + q.nz * o, q.nx * side * 0.23, q.nz * side * 0.23, q.i]); }
      const F = (p, e, y) => [p[0] - p[3] * e, y, p[2] - p[4] * e];   // e: +1 the front (towards the road), -1 the back
      let a = 0, k = 0;
      for (let b = 1; b < pts.length; b++) { const A = pts[a], B = pts[b], L = Math.hypot(B[0] - A[0], B[2] - A[2]); if (L < 1.5 && b < pts.length - 1) continue; if (L < 0.8) break;
        if (onHill(A[5], side) || onHill(B[5], side)) { a = b; continue; }   // (no foam wall where the car drives up into the hill)
        const y0 = Math.min(A[1], B[1]) - 0.38, y1 = y0 + 1.26, g = K.noShadow(A[0], A[2]), inn = [(A[0] + B[0]) / 2, y0 + 0.6, (A[2] + B[2]) / 2], c = foamC[k % 2];
        g.quadO(F(A, 1, y0), F(B, 1, y0), F(B, 1, y1), F(A, 1, y1), c, inn); g.quadO(F(A, 1, y1), F(B, 1, y1), F(B, -1, y1), F(A, -1, y1), foamT[k % 2], inn);
        if (a === 0) g.quadO(F(A, 1, y0), F(A, -1, y0), F(A, -1, y1), F(A, 1, y1), c, inn); if (b === pts.length - 1) g.quadO(F(B, 1, y0), F(B, -1, y0), F(B, -1, y1), F(B, 1, y1), c, inn);
        if (fm) for (let j = Math.min(A[5], B[5]); j <= Math.max(A[5], B[5]); j++) fm[j] = 1;   // (out.barKind: foam on the barrier line there, not the rail)
        k++; a = b; }
      info.foam += k; };
    const hp = T.corners.filter(c => { const sm = (c.i0 + c.i1) / 2 * T.ds; return sm > sStart + 80 && sm < sFin - 60; });
    for (const c of hp) { const sm = (c.i0 + c.i1) / 2 * T.ds, d = sm - sStart;
      if (c.sev >= 3 || [578, 1460, 4590, 5840].some(q => Math.abs(q - d) < 40)) foam(c.i0 * T.ds - 6, c.i1 * T.ds + 6, -c.dir); }   // (the hairpins; Engineer's, the bends before Brown Bush, Double Cut, Summit Bend)

    /* ---- tall catch fences in front of the spectators at the hairpins (both sides): posts every ~3.4 m 1.7 m beyond the barrier, the chain-link panels (transparent,
       in the atlas mesh: both faces) between them; broken where a marshal post, a camp or a building stands (posts and foam: no shadow, in the terrain tiles) ---- */
    const FH = 3.6, postC = [0.2, 0.24, 0.22];
    const fence = (s0, s1, side) => { let last = null; const M = pkMouths(side, K.w);
      for (let s = s0; s <= s1; s += 0.4) { if (M.some(m => s > m[0] && s < m[1])) { last = null; continue; }   // (nor across an open side road's mouth)
        const q = crAt(s); if (!q) continue; if (onHill(q.i, side)) { last = null; continue; } const o = side * ((side > 0 ? q.br : q.bl) + 1.7), x = q.px + q.nx * o, z = q.pz + q.nz * o;
        if (last && Math.hypot(x - last[0], z - last[2]) < 3.4) continue;
        const ok = pkNear(x, z).dd >= 1.5 && !hard(x, z) && gy(x, z) > q.hy - 2.2 && gy(x, z) < q.hy + 3;
        if (!ok) { last = null; continue; }
        const y = gy(x, z), p = [x, y, z, s], g = K.noShadow(x, z); box(g, x, y - 0.3, z, 0.1, FH + 0.4, 0.1, Math.atan2(q.tz, q.tx), postC, null, true);
        if (last && Math.hypot(x - last[0], z - last[2]) < 4.6) { const a = last, b = p;
          if (Math.abs(a[1] - b[1]) < 0.9) { const A = [a[0], a[1] + 0.05, a[2]], B = [b[0], b[1] + 0.05, b[2]], C = [b[0], b[1] + FH, b[2]], D = [a[0], a[1] + FH, a[2]];
            tq(A, B, C, D, AT.mesh, null, 0.5); tq(B, A, D, C, AT.mesh, null, 0.5); beam(g, [a[0], a[1] + FH, a[2]], [b[0], b[1] + FH, b[2]], 0.03, postC); info.fence++; info.nets.push([side, a[3], s]); } }
        last = p; } };
    for (const c of hp) { if (c.sev < 3) continue; const sm = (c.i0 + c.i1) / 2 * T.ds; for (const sd of [-1, 1]) fence(sm - 21, sm + 21, sd); }

    /* ---- 2. TV production: camera towers (a braced scaffold, the deck 4.5-5.5 m up, the camera and its operator, the channel's board towards the road) at
       Engineer's Corner, the W's, Devil's Playground and Boulder Park; camera cranes at the W's and at the finish; photographers in hi-vis at the fast bends ---- */
    const SC = [0.7, 0.71, 0.74], plank = [0.5, 0.42, 0.32], crew = [0.13, 0.3, 0.6];
    const tower = (d, sides, aimD) => {
      const p = spot(sStart + d, sides, [0.5, 1.5, 3, 5], 2.8, 2.8, 50, 1.6); if (!p) return;
      const { tx, tz, nx, nz } = p, g = scen.get(p.x, p.z), hd = Math.atan2(tz, tx), deck = p.hi + 4.6 + R() * 0.8, P = (a, b) => [p.x + tx * a - nx * b, p.z + tz * a - nz * b];   // a along the road, b towards it
      const C4 = [[1.25, 1.25], [1.25, -1.25], [-1.25, -1.25], [-1.25, 1.25]], foot = C4.map(([a, b]) => { const [x, z] = P(a, b); return [x, gy(x, z) - 0.2, z]; });
      for (const [x, y, z] of foot) box(g, x, y, z, 0.11, deck - y, 0.11, hd, SC, null, true);
      for (let k = 0; k < 4; k++) { const A = foot[k], B = foot[(k + 1) % 4], mid = (A[1] + deck) / 2; beam(g, [A[0], A[1] + 0.5, A[2]], [B[0], mid, B[2]], 0.035, SC); beam(g, [A[0], mid, A[2]], [B[0], deck - 0.3, B[2]], 0.035, SC); }   // (zig-zag bracing on each face)
      { const [x, z] = P(0, 0); box(g, x, deck - 0.16, z, 2.8, 0.16, 2.8, hd, [0.55, 0.56, 0.6], plank); }
      for (const [a, b, L, W] of [[0, 1.33, 2.8, 0.06], [1.37, 0, 0.06, 2.7], [-1.37, 0.4, 0.06, 1.9]]) { const [x, z] = P(a, b); box(g, x, deck + 1.0, z, L, 0.06, W, hd, SC); box(g, x, deck + 0.5, z, L, 0.05, W, hd, SC); }
      { const [x, z] = P(-0.75, -1.42), y = gy(x, z) - 0.1; for (const e of [-0.27, 0.27]) box(g, x + tx * e, y, z + tz * e, 0.05, deck - y, 0.05, hd, SC, null, true);
        for (let k = 1; k * 0.6 < deck - y; k++) box(g, x, y + k * 0.6, z, 0.55, 0.05, 0.05, hd, SC, null, true); }   // the ladder at the back
      const [ax, , az] = apex(sStart + aimD), [cx0, cz0] = P(0.1, 0.35), [fx, fz] = nrm(ax - cx0, az - cz0);
      tvCam(g, cx0, deck, cz0, fx, fz, 1); man(g, cx0 - fx * 0.75, deck, cz0 - fz * 0.75, fx, fz, crew, { up: 1, hat: DARK });
      { const [x, z] = P(0, 1.38); board(x, deck + 0.42, z, -nx, -nz, 2.6, 0.33, AT.tv, sh(crew, 0.6)); }
      { const [x, z] = P(1.0, -0.9); box(g, x, deck, z, 0.5, 0.5, 0.4, hd, [0.2, 0.22, 0.25]); box(g, x, deck + 0.5, z, 0.42, 0.04, 0.34, hd, [0.85, 0.85, 0.85]); }   // a flight case with a laptop
      if (pkOb(p.x, p.z) >= 0) trdno(PKOUT, p.x, p.z, 1.75);   // (P11: a braced steel tower stops a car)
      ex(p.x, p.z, 2.4); info.tv.push([Math.round(p.s - sStart), p.side, +(p.hi - p.lo).toFixed(1)]);
    };
    const jib = (d, sides, aimD) => {   // a camera crane: a dolly on wheels, a column, the boom tilted up out over the verge (counterweights at its back), the remote head at its tip, the operator with a monitor behind
      const p = spot(sStart + d, sides, [3.2, 4.5, 6], 2.6, 2.6, 40, 1.0); if (!p) return;
      const [ax, , az] = apex(sStart + aimD), [dx, dz] = nrm(ax - p.x, az - p.z), r = Math.atan2(dz, dx), g = scen.get(p.x, p.z), y = p.hi, sx = -dz, sz = dx;
      box(g, p.x, p.lo - 0.25, p.z, 2.0, y - p.lo + 0.55, 2.0, r, [0.3, 0.31, 0.33], [0.4, 0.41, 0.43]);
      for (const [a, b] of [[0.9, 0.9], [0.9, -0.9], [-0.9, 0.9], [-0.9, -0.9]]) box(g, p.x + dx * a + sx * b, y - 0.05, p.z + dz * a + sz * b, 0.36, 0.36, 0.16, r + PI / 2, TYRE, null, true);
      box(g, p.x, y + 0.3, p.z, 0.32, 2.1, 0.32, r, [0.82, 0.82, 0.84]);
      const el = 0.22, L1 = 8.2, L0 = 2.8, py = y + 2.5, ce = Math.cos(el), se = Math.sin(el), tip = [p.x + dx * L1 * ce, py + L1 * se, p.z + dz * L1 * ce], back = [p.x - dx * L0 * ce, py - L0 * se, p.z - dz * L0 * ce];
      beam(g, back, tip, 0.15, [0.78, 0.79, 0.83]); beam(g, [back[0], back[1] - 0.4, back[2]], [tip[0], tip[1] - 0.12, tip[2]], 0.05, [0.6, 0.61, 0.65]);   // (a truss: the top chord, a lower one) beam(g, [p.x, py + 1.1, p.z], tip, 0.03, DARK); beam(g, [p.x, py + 1.1, p.z], back, 0.03, DARK); box(g, p.x, py, p.z, 0.08, 1.15, 0.08, r, DARK);   // (the boom, the stay cables over a king post)
      box(g, back[0], back[1] - 0.45, back[2], 0.6, 0.6, 0.5, r, [0.15, 0.15, 0.17], [0.3, 0.3, 0.32]);   // counterweights
      beam(g, tip, [tip[0], tip[1] - 0.45, tip[2]], 0.04, DARK); tvCam(g, tip[0], tip[1] - 0.82, tip[2], dx, dz, 0);
      const ox = p.x - dx * 1.9 + sx * 1.0, oz = p.z - dz * 1.9 + sz * 1.0; if (pkNear(ox, oz).dd >= 1.5) { const oy = gy(ox, oz); man(g, ox, oy, oz, dx, dz, crew, { up: 1, hat: DARK }); box(g, ox + dx * 0.55, oy, oz + dz * 0.55, 0.1, 1.2, 0.1, r, DARK); box(g, ox + dx * 0.55, oy + 1.2, oz + dz * 0.55, 0.08, 0.32, 0.5, r, [0.06, 0.06, 0.07]); }   // the monitor on a stand
      if (Math.hypot(tip[0] - p.x, tip[2] - p.z) > 0) info.jib.push([Math.round(p.s - sStart), p.side, +pkNear(tip[0], tip[2]).dd.toFixed(1)]);
      ex(p.x, p.z, 3.2);
    };
    tower(578, [1, -1], 572); tower(3168, [-1, 1], 3168); tower(4050, [-1, 1], 4050); tower(5356, [-1, 1], 5356);
    jib(2924, [1, -1], 2924); jib(sFin - sStart - 12, [1, -1], sFin - sStart);
    for (const [d, sd, n] of [[560, -1, 2], [1430, 1, 2], [4590, 1, 2], [4060, 1, 1], [5835, -1, 2]]) {   // photographers in hi-vis (lime, orange) on the inside of the bends
      let k = 0; for (let t = 0; t < 14 && k < n; t++) { const s = sStart + d + (t % 2 ? -1 : 1) * Math.floor(t / 2) * 3.5 + k * 4, q = crAt(s), o = sd * ((sd > 0 ? q.br : q.bl) + 1.9), x = q.px + q.nx * o, z = q.pz + q.nz * o, fx = -q.nx * sd + q.tx * 0.5, fz = -q.nz * sd + q.tz * 0.5;
        if (hard(x, z) || busy(x, z, 1.2)) continue; const [ux, uz] = nrm(fx, fz); if (photog(x, z, ux, uz, k % 2 ? ORG : LIME)) k++; } }

    /* ---- 3. the modern paddock beside the old one below the start (the +n side of its pad): two team transporters with their awnings, the charging canopy for the
       electric class, the inflatable arch over the paddock lane; the big screen by the start straight for the spectators ---- */
    const pd = K.P.pads[0], hh = T.hd[0], ch = Math.cos(hh), shh = Math.sin(hh), at = (a, b) => [pd.x + ch * a - shh * b, pd.z + shh * a + ch * b];   // a along the road, b across (+n)
    const okAt = (a, b) => { const [x, z] = at(a, b); return pkNear(x, z).dd >= 1.5; };
    const clear = (a0, a1, b0, b1) => CR.ppl.cull((x, z) => { const dx = x - pd.x, dz = z - pd.z, a = dx * ch + dz * shh, b = -dx * shh + dz * ch; return a > a0 && a < a1 && b > b0 && b < b1; });   // (the old paddock's visitors out of the new things' way)
    const truck = (a, b, k, flip) => {   // a transporter (tractor + 13.6 m trailer, 4 m high) along the road, the cab towards +a (flip: -a); the team's livery on both sides of the trailer
      const [x, z] = at(a, b), r = hh + (flip ? PI : 0), c = Math.cos(r), s = Math.sin(r), y = gy(x, z) - 0.08, g = scen.get(x, z), col = hex([0x0e1a2b, 0xf2f2ee, 0x121316, 0xf2c230][k]), acc = hex([0x38e0c8, 0xd8261e, 0xe02a1f, 0x13306b][k]);
      const V = (u, v, h) => [x + c * u - s * v, y + h, z + s * u + c * v], vb = (u, v, h, L, H, W, cl, top) => { const p = V(u, v, h); box(g, p[0], p[1], p[2], L, H, W, r, cl, top, true); };
      vb(-1.5, 0, 1.05, 13.6, 2.95, 2.55, col, sh(col, 1.06)); vb(-1.5, 0, 0.55, 13.2, 0.5, 2.3, DARK); vb(-1.5, 0, 3.75, 13.62, 0.22, 2.57, acc);
      vb(7.0, 0, 0.5, 2.4, 2.45, 2.5, col, sh(col, 1.06)); vb(7.2, 0, 1.75, 2.0, 0.95, 2.52, GLASS, col); vb(7.0, 0, 2.95, 2.2, 0.55, 2.3, acc); vb(6.0, 0, 0.35, 3.0, 0.4, 2.2, DARK);   // the cab, its windscreen band, the roof spoiler, the chassis
      for (const u of [7.6, 5.4, -5.0, -6.3, -7.6]) for (const v of [-1.13, 1.13]) vb(u, v, 0, 1.0, 1.0, 0.32, TYRE);
      for (const sd of [-1, 1]) { const A = V(-7.3, sd * 1.3, 1.25), B = V(4.3, sd * 1.3, 1.25), C = V(4.3, sd * 1.3, 3.65), D = V(-7.3, sd * 1.3, 3.65); if (sd > 0) tq(B, A, D, C, AT.liv[k]); else tq(A, B, C, D, AT.liv[k]); }
      tq(V(-6.2, 1.1, 4.03), V(3.2, 1.1, 4.03), V(3.2, -1.1, 4.03), V(-6.2, -1.1, 4.03), AT.liv[k]);   // (and on the roof, for the high cameras)
      info.trucks++;
      return { V, g, r, col, acc };
    };
    const awning = (T0, sd, k) => {   // an awning out from the trailer's roof on side sd, on two legs, a crew member and a tyre rack under it
      const { V, g, acc } = T0, A = V(-6.8, sd * 1.3, 3.6), B = V(3.6, sd * 1.3, 3.6), C = V(3.6, sd * 4.3, 3.05), D = V(-6.8, sd * 4.3, 3.05);
      g.quadO(A, B, C, D, sh(acc, 0.95), [(A[0] + C[0]) / 2, A[1] - 3, (A[2] + C[2]) / 2]); g.quadO(A, B, C, D, sh(acc, 0.7), [(A[0] + C[0]) / 2, A[1] + 3, (A[2] + C[2]) / 2]);
      for (const u of [-6.6, 3.4]) { const p = V(u, sd * 4.2, 0); box(g, p[0], p[1] - 0.1, p[2], 0.08, 3.12, 0.08, T0.r, STEEL, null, true); }
      for (let q = 0; q < 4; q++) { const p = V(-4.5 + q * 0.75, sd * 2.0, 0); cyl(g, p[0], p[1], p[2], 0.33, 0.85, 7, TYRE, [0.18, 0.18, 0.2]); }   // a stack of race tyres
      { const p = V(1.2, sd * 3.0, 0); K.putPerson(p[0], p[2], hh + (sd > 0 ? 0 : PI), sh(T0.acc, 1)); }
    };
    if (okAt(-14, 18.5) && okAt(2, 18.5)) { clear(-24.5, 11.5, 17, 23); const t0 = truck(-15.5, 18.6, 0); awning(t0, 1, 0); const t1 = truck(2.6, 18.6, 1); awning(t1, 1, 1); ex(...at(-6, 19), 13); }
    if (okAt(-15, 30) && okAt(-3, 30)) { clear(-16, -2, 27.5, 34);   // the charging canopy: a flat solar roof on four posts over four bays, the chargers (glowing screens), two cars on charge
      const [x, z] = at(-9, 30.5), y = gy(x, z), g = scen.get(x, z), L = 13, D = 5.2, top = y + 3.3, fx = -shh, fz = ch;   // (fx, fz: across, towards the lane)
      for (const [a, b] of [[-6, -2.3], [6, -2.3], [-6, 2.3], [6, 2.3]]) { const [px, pz] = at(-9 + a, 30.5 + b); box(g, px, gy(px, pz) - 0.2, pz, 0.18, top - gy(px, pz) + 0.2, 0.18, hh, STEEL, null, true); }
      box(g, x, top, z, L, 0.28, D, hh, [0.9, 0.9, 0.9], [0.13, 0.17, 0.3]);
      for (let q = 0; q < 6; q++) { const [px, pz] = at(-9 - 5.4 + q * 2.16, 30.5); box(g, px, top + 0.28, pz, 0.06, 0.02, D - 0.2, hh, [0.6, 0.62, 0.68], null, true); }   // (the panels' seams)
      for (const sd of [-1, 1]) { const [bx, bz] = at(-9, 30.5 + sd * (D / 2 + 0.04)); board(bx, top - 0.5, bz, fx * sd, fz * sd, 8.4, 1.05, AT.zone, [0.06, 0.1, 0.18]); }
      for (let q = 0; q < 4; q++) { const [px, pz] = at(-13.5 + q * 3, 28.6), py = gy(px, pz);
        box(g, px, py - 0.1, pz, 0.42, 1.95, 0.36, hh, WHT, [0.22, 0.88, 0.48], true); board(px - fx * 0.19, py + 1.05, pz - fz * 0.19, -fx, -fz, 0.38, 0.19, AT.ev, null);
        info.ev++;
        if (q % 2 === 0) { const [cxp, czp] = at(-13.5 + q * 3, 31.3); K.carPk(cxp, czp, hh + PI / 2, q ? [0.85, 0.87, 0.9] : [0.1, 0.55, 0.62], undefined, undefined, true); beam(g, [px - fx * 0.1, py + 1.2, pz - fz * 0.1], [cxp - fx * 1.9, py + 0.7, czp - fz * 1.9], 0.025, DARK); } }
      ex(x, z, 8);
    }
    { // the inflatable arch over the paddock lane (between the transporters and the charging canopy), its legs anchored on sand bags
      const a0 = [13.5, -27.5].find(a => okAt(a, 20.4) && okAt(a, 28.6)), b0 = 24.5; if (a0 != null) { clear(a0 - 1.5, a0 + 1.5, 19.5, 29.5);
        const [cx0, cz0] = at(a0, b0), ux = -shh, uz = ch, fx = ch, fz = shh, y0 = gy(cx0, cz0) - 0.15, rr = 3.6, tr = 0.6, n = 16, m = 8, g = scen.get(cx0, cz0), red = [0.9, 0.14, 0.11], wh = [0.96, 0.96, 0.95];
        const ring = (k) => { const th = PI * k / n, ct = Math.cos(th), st = Math.sin(th), c = [cx0 + ux * rr * ct, y0 + 1.2 + rr * 1.15 * st, cz0 + uz * rr * ct], dl = Math.hypot(ct, st / 1.15), d = [ux * ct / dl, st / 1.15 / dl, uz * ct / dl];   // centre, outward normal of the ellipse
          return { c, d, P: Array.from({ length: m }, (_, j) => { const ph = j / m * TAU, a = Math.cos(ph) * tr, b = Math.sin(ph) * tr; return [c[0] + d[0] * a + fx * b, c[1] + d[1] * a, c[2] + d[2] * a + fz * b]; }) }; };
        const Rg = []; for (let k = 0; k <= n; k++) Rg.push(ring(k));
        for (let k = 0; k < n; k++) for (let j = 0; j < m; j++) { const A = Rg[k].P[j], B = Rg[k].P[(j + 1) % m], C = Rg[k + 1].P[(j + 1) % m], D = Rg[k + 1].P[j], inn = [(Rg[k].c[0] + Rg[k + 1].c[0]) / 2, (Rg[k].c[1] + Rg[k + 1].c[1]) / 2, (Rg[k].c[2] + Rg[k + 1].c[2]) / 2]; g.quadO(A, B, C, D, j === 0 || j === 4 ? wh : red, inn); }
        for (const e of [-1, 1]) { const lx = cx0 + ux * rr * e, lz = cz0 + uz * rr * e; cyl(g, lx, y0, lz, tr, 1.25, 8, red, null); box(g, lx, y0 - 0.05, lz, 1.5, 0.3, 1.5, hh, [0.55, 0.5, 0.36]); }   // the legs, the sand bags
        for (const sd of [-1, 1]) { const k0 = 3, k1 = n - 3;   // the print along the curve on both faces (read left to right from either side)
          for (let k = k0; k < k1; k++) { const P0 = Rg[k], P1 = Rg[k + 1], o = sd * (tr + 0.03), Q = (Rr, e) => [Rr.c[0] + fx * o + Rr.d[0] * e, Rr.c[1] + Rr.d[1] * e, Rr.c[2] + fz * o + Rr.d[2] * e];
            const ua = sd > 0 ? (k1 - k) / (k1 - k0) : (k - k0) / (k1 - k0), ub = sd > 0 ? (k1 - k - 1) / (k1 - k0) : (k + 1 - k0) / (k1 - k0), c = AT.arch, u0 = (c[0] + 2 + ua * (c[2] - 4)) / 1024, u1 = (c[0] + 2 + ub * (c[2] - 4)) / 1024, v0 = 1 - (c[1] + c[3] - 2) / 1024, v1 = 1 - (c[1] + 2) / 1024;
            tg.get(P0.c[0], P0.c[2]).quadO(Q(P0, -0.5), Q(P1, -0.5), Q(P1, 0.5), Q(P0, 0.5), W1, [P0.c[0] - fx * sd, P0.c[1], P0.c[2] - fz * sd], [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]); } }
        for (const e of [-1, 1]) CR.avoid(cx0 + ux * rr * e, cz0 + uz * rr * e, 1.2);
        info.arch = [a0, b0];
      } }
    { // the paddock lane: a gravel strip from the arch past the transporters (laid on the ground, no shadow)
      const lc = [0.5, 0.45, 0.4];
      for (let a = -26; a < 16; a += 2) { const P4 = [[a, 22.8], [a + 2, 22.8], [a + 2, 26.4], [a, 26.4]].map(([u, v]) => { const [x, z] = at(u, v); return [x, gy(x, z) + 0.04, z]; }); if (!okAt(a + 1, 24.6)) continue;
        K.noShadow(P4[0][0], P4[0][2]).quadUp(P4[0], P4[1], P4[2], P4[3], [lc, sh(lc, 1.04), lc, sh(lc, 0.96)]); } }
    { // the big screen for the start straight's spectators: a 7.2 x 3.6 m LED wall on two truss legs, turned half towards the start line (the crowds and the cars coming
      // up see it), its bottom 2.6 m up (over the crowd's heads); the timing board under it, a generator beside it
      const p = spot(sStart + 34, [1, -1], [7, 9, 11], 8, 1.6, 26, 1.8);
      if (p) { const g = scen.get(p.x, p.z), [fx, fz] = nrm(-p.nx - p.tx * 0.8, -p.nz - p.tz * 0.8), rx = fz, rz = -fx, hd = Math.atan2(rz, rx), yb = p.hi + 2.6, W = 7.2, H = 3.6;
        for (const a of [-2.6, 2.6]) { const x = p.x + rx * a, z = p.z + rz * a, y = gy(x, z) - 0.2; box(g, x, y, z, 0.36, yb + H + 0.3 - y, 0.36, hd, [0.25, 0.26, 0.28]); for (let k = 0; k < 4; k++) box(g, x, y + 0.4 + k * (yb + H - y) / 4, z, 0.38, 0.05, 0.38, hd, STEEL, null, true); }
        box(g, p.x - fx * 0.25, yb - 0.15, p.z - fz * 0.25, W + 0.4, H + 0.3, 0.42, hd, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18]); box(g, p.x - fx * 0.2, yb - 1.25, p.z - fz * 0.2, 4.0, 1.05, 0.3, hd, [0.08, 0.08, 0.09]);
        board(p.x, yb - 1.17, p.z, fx, fz, 3.6, 0.9, AT.led, null); board(p.x, yb, p.z, fx, fz, W, H, AT.scr, null);
        { const lx = p.x + rx * 4.8 - fx * 0.8, lz = p.z + rz * 4.8 - fz * 0.8, ly = gy(lx, lz); if (pkNear(lx, lz).dd >= 1.5) box(g, lx, ly - 0.1, lz, 0.9, 1.5, 0.7, hd, [0.86, 0.86, 0.84], [0.5, 0.52, 0.55]); }   // the generator
        ex(p.x, p.z, 4.8); info.screen = [Math.round(p.s - sStart), p.side];
      } }

    /* ---- 4. rescue: a fire engine and an ambulance by the paddock (the -n side, behind the road's end), a fire engine at Devil's Playground; the helipad at Glen Cove
       beyond the barrier (a levelled concrete deck, the H, edge lights, a windsock) with an ambulance waiting ---- */
    const vehicle = (x, z, r, kind) => {   // 0 ambulance, 1 fire engine; heading r, standing on the ground at (x, z)
      const c = Math.cos(r), s = Math.sin(r), y = gy(x, z) - 0.06, g = scen.get(x, z), V = (u, v, h) => [x + c * u - s * v, y + h, z + s * u + c * v], vb = (u, v, h, L, H, W, cl, top) => { const p = V(u, v, h); box(g, p[0], p[1], p[2], L, H, W, r, cl, top, true); };
      const lamp = (u, h, L) => { vb(u, 0, h, 0.34, 0.14, L, DARK); vb(u, -L / 4, h + 0.12, 0.3, 0.12, L / 2 - 0.05, [1, 0.25, 0.2]); vb(u, L / 4, h + 0.12, 0.3, 0.12, L / 2 - 0.05, [0.35, 0.55, 1]); };
      if (kind === 0) {
        vb(0, 0, 0.3, 6.2, 0.3, 1.9, DARK); vb(2.6, 0, 0.55, 1.0, 0.8, 2.0, WHT); vb(1.55, 0, 0.55, 1.2, 1.55, 2.05, WHT); vb(1.6, 0, 1.32, 1.23, 0.6, 2.07, GLASS, WHT);
        vb(-1.0, 0, 0.55, 4.0, 2.2, 2.35, [0.96, 0.9, 0.2], WHT); vb(-1.0, 0, 1.05, 4.02, 0.32, 2.37, [0.12, 0.35, 0.75]); lamp(1.55, 2.12, 1.7); vb(-1.0, -0.62, 2.75, 3.4, 0.03, 0.3, RED); vb(-1.0, 0.62, 2.75, 3.4, 0.03, 0.3, RED);   // (demo 24. 12.: two roof stripes instead of the red cross, a protected emblem)
        for (const u of [2.1, -1.9]) for (const v of [-0.96, 0.96]) vb(u, v, 0, 0.9, 0.9, 0.3, TYRE);
        for (const sd of [-1, 1]) { const A = V(-2.9, sd * 1.19, 1.45), B = V(0.9, sd * 1.19, 1.45), C = V(0.9, sd * 1.19, 1.92), D = V(-2.9, sd * 1.19, 1.92); if (sd > 0) tq(B, A, D, C, AT.amb); else tq(A, B, C, D, AT.amb); }
      } else {
        const FR = [0.78, 0.07, 0.06];
        vb(0, 0, 0.35, 8.4, 0.35, 2.2, DARK); vb(3.1, 0, 0.6, 2.2, 2.4, 2.5, FR, sh(FR, 1.1)); vb(3.25, 0, 1.75, 1.92, 0.8, 2.52, GLASS, FR); vb(-1.2, 0, 0.6, 6.0, 2.5, 2.5, FR, [0.7, 0.7, 0.72]);
        vb(-1.2, 0, 1.0, 6.02, 0.14, 2.52, WHT); for (let q = 0; q < 3; q++) vb(-3.4 + q * 2.0, 0, 1.3, 1.6, 1.4, 2.53, [0.62, 0.62, 0.64]);   // a white stripe, the lockers' roller doors
        for (const v of [-0.55, 0.55]) beam(g, V(-4.2, v, 3.25), V(2.0, v, 3.25), 0.07, [0.85, 0.85, 0.86]); for (let q = 0; q < 7; q++) vb(-3.9 + q * 0.95, 0, 3.22, 0.06, 0.06, 1.1, [0.85, 0.85, 0.86]);   // the ladder on the roof
        lamp(3.2, 3.0, 2.0); for (const u of [3.0, -2.6, -3.8]) for (const v of [-1.0, 1.0]) vb(u, v, 0, 1.05, 1.05, 0.36, TYRE);
      }
      info.resc.push([kind, Math.round(pkNear(x, z).i * T.ds - sStart)]);
    };
    if (okAt(9, -15) && okAt(9, -21)) { clear(4.5, 13.5, -22, -13); const [x1, z1] = at(9, -14.5), [x2, z2] = at(9, -20.5); vehicle(x1, z1, hh, 1); vehicle(x2, z2, hh, 0); ex(...at(9, -17.5), 6.5); }
    { const p = spot(sStart + 3890, [1, -1], [0.5, 2, 4], 8.6, 2.8, 60, 0.8); if (p) { vehicle(p.x, p.z, Math.atan2(p.tz, p.tx), 1); ex(p.x, p.z, 5); } }
    { // the helipad: the flattest 17 m square within +-150 m of Glen Cove, 3-30 m beyond the barrier
      let b = null; const s0 = sStart + 2688;
      for (let d = 0; d <= 200 && !b; d += 4) for (const sg of d ? [-1, 1] : [1]) for (const side of [-1, 1]) for (const e of [3, 7, 12, 18, 25, 32, 40]) { if (b) break;
        const q = crAt(s0 + d * sg); if (!q) continue; const o = side * ((side > 0 ? q.br : q.bl) + 1.5 + e + 8.5), x = q.px + q.nx * o, z = q.pz + q.nz * o, tx = q.tx, tz = q.tz, hy = q.hy, nx = q.nx * side, nz = q.nz * side;
        const f = fit(x, z, tx, tz, 17, 17, 4.5, hy, 9, 6); if (f) b = { x, z, tx, tz, nx, nz, lo: f[0], hi: f[1], s: s0 + d * sg, side }; }
      if (b) { const g = scen.get(b.x, b.z), hd = Math.atan2(b.tz, b.tx), top = b.hi + 0.25, P = (a, c) => [b.x + b.tx * a - b.nx * c, b.z + b.tz * a - b.nz * c];
        box(g, b.x, b.lo - 0.5, b.z, 16, top - b.lo + 0.5, 16, hd, [0.6, 0.6, 0.58], [0.42, 0.43, 0.45]);
        { const A = P(-7.6, 7.6), B = P(7.6, 7.6), C = P(7.6, -7.6), D = P(-7.6, -7.6); tq([A[0], top + 0.02, A[1]], [B[0], top + 0.02, B[1]], [C[0], top + 0.02, C[1]], [D[0], top + 0.02, D[1]], AT.hpad); }
        for (let k = 0; k < 12; k++) { const t = k / 12 * 4, sgn = Math.floor(t), f = t - sgn, [a, c] = [[-7.8 + f * 15.6, 7.8], [7.8, 7.8 - f * 15.6], [7.8 - f * 15.6, -7.8], [-7.8, -7.8 + f * 15.6]][sgn], [x, z] = P(a, c); box(g, x, top, z, 0.22, 0.12, 0.22, hd, [0.3, 0.9, 0.4], [0.75, 1, 0.8], true); }   // edge lights
        { const [x, z] = P(9.4, -7.4), y = gy(x, z); if (pkNear(x, z).dd >= 1.5) { cyl(g, x, y - 0.2, z, 0.05, 5.2, 5, STEEL); const sx = x + 0.2, sz = z; for (let k = 0; k < 3; k++) cyl(g, sx + 0.35 + k * 0.5, y + 4.6, sz, 0.32 - k * 0.07, 0.5, 6, k % 2 ? WHT : ORG, null, 0.32 - (k + 1) * 0.07); } }   // windsock (upright cones: hung limp)
        { const [x, z] = P(-2, -11.4); if (pkNear(x, z).dd >= 1.5 && !hard(x, z)) vehicle(x, z, hd, 0); }
        ex(b.x, b.z, 12.5); info.heli = [Math.round(b.s - sStart), b.side, +(b.hi - b.lo).toFixed(1)];
      } }

    /* ---- the atlas mesh: the boards, the liveries, the screens, the fences' mesh (transparent: drawn with blending), 250 m chunks; the screens glow by
       the time of day (read from the fog colour, as pkGlow) ---- */
    const tt = new THREE.CanvasTexture(cv); tt.anisotropy = 4; out.ownTex.push(tt);
    const U = { uGlow: { value: 0.35 } }, mat = new THREE.MeshLambertMaterial({ map: tt, transparent: true, alphaTest: 0.02 });
    mat.onBeforeCompile = (s) => { s.uniforms.uGlow = U.uGlow; s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nuniform float uGlow;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += diffuseColor.rgb * uGlow * step( 0.751, vUv.y );'); };
    mat.customProgramCacheKey = () => 'pkMod9';
    const grp = new THREE.Group(); grp.name = 'pkModern'; K.root.add(grp); tg.addTo(grp, mat, false, true);
    const glowSet = (r, sc) => { const f = sc.fog && sc.fog.color; if (!f) return; const l = 0.3 * f.r + 0.59 * f.g + 0.11 * f.b; U.uGlow.value = l < 0.2 ? 1.1 : f.r - f.b > 0.17 ? 0.75 : 0.35; };
    for (const m of grp.children) m.onBeforeRender = glowSet;
  }

  /* ---- round 9: the historic race on the gravel variant (1990s-2000s): hay bales, wooden fences and drums, period cars and camper vans,
     wooden timing huts and a hand-written board, the old Summit House, a TV van, GRAVEL ROAD signs (own random stream) ---- */
  function pkHistoric(K) {
    const R = rng(9901), { scen, excl, crSoft, CR, sStart, sFin, root } = K, gy = pkGround, PI = Math.PI, W1 = [1, 1, 1], tb = new GB(true);   // (all the text in one mesh: one draw call wherever it is seen)
    const st = K.out.pkHist = { bales: 0, fence: 0, drums: 0, cars: 0, huts: 0, signs: 0, foto: 0, vc: 0, off: [] };   // (counts, for the tests and the screenshot tools)
    // the hard exclusions (not the crowds' and gantries' soft ones) in a 16 m grid; ex() adds ours (the forest, the later crowds and pkSummit6 keep off them too)
    const EG = new Map(), egAdd = (e) => { for (let a = Math.floor((e.x - e.r) / 16); a <= Math.floor((e.x + e.r) / 16); a++) for (let b = Math.floor((e.z - e.r) / 16); b <= Math.floor((e.z + e.r) / 16); b++) { const k = a + ',' + b; let L = EG.get(k); if (!L) EG.set(k, L = []); L.push(e); } };
    for (const e of excl) if (!crSoft.has(e)) egAdd(e);
    const hard = (x, z, mr) => { const L = EG.get(Math.floor(x / 16) + ',' + Math.floor(z / 16)); if (L) for (const e of L) if (e.r >= (mr || 0) && (x - e.x) ** 2 + (z - e.z) ** 2 < e.r * e.r) return true; return false; };
    const SG = (x, z) => { const g = scen.map.get(Math.floor(x / 110) + ',' + Math.floor(z / 110)); return g && !g.empty ? g : K.noShadow(x, z); };   // the scenery chunk there; where there is none yet, no new mesh (two draws with its shadow): the ground's, no shadow
    const ex = (x, z, r) => { const e = { x, z, r }; excl.push(e); egAdd(e); };
    const ok = (x, z, mr) => pkNear(x, z).dd >= 1.5 && !hard(x, z, mr);   // (mr: only the exclusions this big count: the bales and fences may stand by a chair or a cooler)
    const off = (x, z, r) => st.off.push({ x, z, r });   // (kept clear of the trees, shrubs, boulders and verge plants only: buildPikes adds these circles after the crowds are in)
    const L4 = (x, z, rot) => { const c = Math.cos(rot), s = Math.sin(rot); return (u, w) => [x + c * u - s * w, z + s * u + c * w]; };   // local frame: u along rot, w across
    const fits = (x, z, rot, hl, hw, mr) => { const L = L4(x, z, rot); for (const [u, w] of [[0, 0], [hl, hw], [hl, -hw], [-hl, hw], [-hl, -hw], [hl, 0], [-hl, 0], [0, hw], [0, -hw]]) { const [px, pz] = L(u, w); if (!ok(px, pz, mr)) return false; } return true; };
    const lowest = (x, z, rot, hl, hw) => { const L = L4(x, z, rot); let m = gy(x, z); for (const [u, w] of [[hl, hw], [hl, -hw], [-hl, hw], [-hl, -hw]]) m = Math.min(m, gy(...L(u, w))); return m; };
    // what already stands there (the marshals' posts, generators, boulders, tents: not all of it has a circle): the triangles of the scenery's two chunks, in a 1 m grid made when a chunk is first asked for
    const TK = new Map(), tkG = (g) => { let q = TK.get(g); if (q) return q; TK.set(g, q = new Map()); const P = g.P;
      for (let t = 0; t < P.length; t += 9) { const x0 = Math.min(P[t], P[t + 3], P[t + 6]), x1 = Math.max(P[t], P[t + 3], P[t + 6]), z0 = Math.min(P[t + 2], P[t + 5], P[t + 8]), z1 = Math.max(P[t + 2], P[t + 5], P[t + 8]); if (x1 - x0 > 12 || z1 - z0 > 12) continue;
        for (let i = Math.floor(x0); i <= x1; i++) for (let j = Math.floor(z0); j <= z1; j++) { const k = i * 65536 + j, L = q.get(k); if (L) L.push(t); else q.set(k, [t]); } }
      return q; };
    const taken = (x, z, rot, hl, hw, y, H) => { const c = Math.cos(rot), s = Math.sin(rot), rx = Math.abs(c) * hl + Math.abs(s) * hw, rz = Math.abs(s) * hl + Math.abs(c) * hw, Q = [];   // anything 0.25 m or more over the ground in the box?
      for (const [u, w] of [[0, 0], [rx, rz], [rx, -rz], [-rx, rz], [-rx, -rz]]) for (const g of [scen.map.get(Math.floor((x + u) / 110) + ',' + Math.floor((z + w) / 110)), K.noShadow(x + u, z + w), PL && PL.r.map.get(Math.floor((x + u) / 110) + ',' + Math.floor((z + w) / 110))]) if (g && !g.empty && !Q.includes(g)) Q.push(g);
      for (const g of Q) { const q = tkG(g), P = g.P, seen = new Set();
        for (let i = Math.floor(x - rx); i <= x + rx; i++) for (let j = Math.floor(z - rz); j <= z + rz; j++) for (const t of q.get(i * 65536 + j) || []) { if (seen.has(t)) continue; seen.add(t);
          for (let m = 0; m <= 6; m++) for (let n = 0; n <= 6 - m; n++) { const a = m / 6, b = n / 6, d = 1 - a - b, py = P[t + 1] * a + P[t + 4] * b + P[t + 7] * d; if (py < y + 0.25 || py > y + H) continue;
            const px = P[t] * a + P[t + 3] * b + P[t + 6] * d, pz = P[t + 2] * a + P[t + 5] * b + P[t + 8] * d, dx = px - x, dz = pz - z;
            if (Math.abs(c * dx + s * dz) < hl && Math.abs(c * dz - s * dx) < hw && py > gy(px, pz) + 0.25) return true; } } }
      return false; };
    const tang = (q) => Math.atan2(q.tz, q.tx);   // the road's direction as a box rotation

    /* ---- the text atlas (1024 x 1024; rects in px [x0, y0, x1, y1]): the Summit House, the TV van, the old road signs, the hand-written time board, the timing huts' boards ---- */
    const A = { sh: [0, 0, 1024, 128], don: [0, 128, 512, 256], tv: [512, 128, 1024, 256], grv: [0, 256, 512, 512], pph: [512, 256, 1024, 512], brd: [0, 512, 512, 1024],
      spd: [538, 520, 742, 768], d1: [768, 512, 1024, 768], d2: [512, 768, 768, 1024], hut: (k) => [768, 768 + k * 48, 1024, 816 + k * 48], back: [772, 1010, 1020, 1022] };
    const UV = (r) => { const u0 = r[0] / 1024, u1 = r[2] / 1024, v1 = 1 - r[1] / 1024, v0 = 1 - r[3] / 1024; return [[u0, v0], [u1, v0], [u1, v1], [u0, v1]]; };
    const face = (a, b, c, d, r, inn) => tb.quadO(a, b, c, d, W1, inn, UV(r));   // one side of a board (a, b: bottom left, right as seen; c, d: top right, left)
    // a board (bottom centre cx, cy, cz) facing (fx, fz), its top leaning back by tilt; r: its rect, rb: the back's (the plain back of a road sign) or the same text
    const tq = (cx, cy, cz, fx, fz, W, H, r, tilt, rb) => {
      const ca = Math.cos(tilt || 0), sa = Math.sin(tilt || 0), ux = fz, uz = -fx, kx = -fx * H * sa, ky = H * ca, kz = -fz * H * sa;
      for (const f of [1, -1]) { const hw = W / 2 * f, ox = fx * ca * 0.03 * f, oy = sa * 0.03 * f, oz = fz * ca * 0.03 * f;
        const a = [cx + ox - ux * hw, cy + oy, cz + oz - uz * hw], b = [cx + ox + ux * hw, cy + oy, cz + oz + uz * hw], c = [b[0] + kx, b[1] + ky, b[2] + kz], d = [a[0] + kx, a[1] + ky, a[2] + kz];
        face(a, b, c, d, f > 0 ? r : (rb || r), [cx + kx / 2 - fx * ca * f, cy + ky / 2 - sa * f, cz + kz / 2 - fz * ca * f]); }
    };
    const cv = document.createElement('canvas'); cv.width = cv.height = 1024; const c2 = cv.getContext('2d');
    const txt = (s, x, y, font, col, w) => { c2.fillStyle = col; c2.font = font; c2.textAlign = 'center'; c2.textBaseline = 'middle'; c2.fillText(s, x, y, w); };
    const rr = (x, y, w, h, r, fill, stroke, lw) => { c2.beginPath(); c2.moveTo(x + r, y); c2.arcTo(x + w, y, x + w, y + h, r); c2.arcTo(x + w, y + h, x, y + h, r); c2.arcTo(x, y + h, x, y, r); c2.arcTo(x, y, x + w, y, r); c2.closePath();
      if (fill) { c2.fillStyle = fill; c2.fill(); } if (stroke) { c2.strokeStyle = stroke; c2.lineWidth = lw; c2.stroke(); } };
    const grain = (x0, y0, w, h, n, a) => { for (let k = 0; k < n; k++) { c2.fillStyle = `rgba(${R() < 0.5 ? '255,250,235' : '40,25,10'},${a * R()})`; c2.fillRect(x0 + R() * w, y0 + R() * h, 2 + R() * w * 0.2, 1 + R() * 3); } };
    const SANS = (px, wt) => (wt || 700) + ' ' + px + 'px "Highway Gothic", "DejaVu Sans Condensed", "Arial Narrow", Arial, sans-serif';
    { // SUMMIT HOUSE: cream letters routed into a stained board, a thin rule
      c2.fillStyle = '#4b2c18'; c2.fillRect(0, 0, 1024, 128); grain(0, 0, 1024, 128, 160, 0.18); rr(8, 8, 1008, 112, 10, null, '#e8d9b4', 5);
      txt('SUMMIT  HOUSE', 512, 68, '900 92px Georgia, "Times New Roman", serif', '#f1e3bf', 960); }
    { // the gift shop's board: red with cream letters
      c2.fillStyle = '#8c2a1e'; c2.fillRect(0, 128, 512, 128); rr(6, 134, 500, 116, 8, null, '#f3e6c4', 4);
      txt('HOT COFFEE', 256, 172, '900 50px Georgia, serif', '#f6ead0', 470); txt('GIFTS  ·  RESTAURANT', 256, 222, '700 34px Georgia, serif', '#f6ead0', 470); }
    { // the TV van's side: a plain 1990s live-broadcast livery (no station name, no channel number)
      c2.fillStyle = '#eef0f2'; c2.fillRect(512, 128, 512, 128); c2.fillStyle = '#1d3f8f'; c2.fillRect(512, 214, 512, 26); c2.fillStyle = '#c8231d'; c2.fillRect(512, 240, 512, 10);
      c2.fillStyle = '#1d3f8f'; c2.beginPath(); c2.arc(586, 172, 40, 0, TAU); c2.fill(); txt('TV', 586, 174, 'italic 900 40px Arial, sans-serif', '#fff', 70);
      txt('LIVE', 742, 160, 'italic 900 58px Arial, sans-serif', '#1d3f8f', 220); txt('SPORTS', 742, 200, 'italic 700 30px Arial, sans-serif', '#c8231d', 220);
      txt('SATELLITE', 908, 180, '700 22px Arial, sans-serif', '#555', 200); }
    { // GRAVEL ROAD NEXT 12 MILES: black on a white plate, black rim (weathered)
      c2.fillStyle = '#7a7a76'; c2.fillRect(0, 256, 512, 256); rr(8, 264, 496, 240, 18, '#efeee6', '#151515', 12);
      txt('GRAVEL ROAD', 256, 330, SANS(70, 800), '#151515', 450); txt('NEXT', 256, 400, SANS(52, 800), '#151515', 440); txt('12 MILES', 256, 462, SANS(66, 800), '#151515', 450); grain(16, 272, 480, 224, 60, 0.12); }
    { // PIKES PEAK HIGHWAY: the forest service's brown with white letters and rule
      c2.fillStyle = '#5b3a22'; c2.fillRect(512, 256, 512, 256); rr(524, 268, 488, 232, 14, null, '#f2ede0', 6);
      c2.fillStyle = '#f2ede0'; c2.beginPath(); c2.moveTo(560, 470); c2.lineTo(620, 372); c2.lineTo(650, 412); c2.lineTo(676, 386); c2.lineTo(730, 470); c2.fill();
      txt('PIKES PEAK', 860, 336, SANS(60, 800), '#f2ede0', 290); txt('HIGHWAY', 860, 410, SANS(60, 800), '#f2ede0', 290); txt('ELEV. 14,110 FT', 860, 466, SANS(26, 700), '#f2ede0', 290); grain(512, 256, 512, 256, 80, 0.14); }
    { // SPEED LIMIT 25: the white regulatory plate
      c2.fillStyle = '#7a7a76'; c2.fillRect(512, 512, 256, 256); rr(542, 524, 196, 240, 14, '#f4f4ee', '#151515', 8);
      txt('SPEED', 640, 572, SANS(40, 800), '#151515', 170); txt('LIMIT', 640, 618, SANS(40, 800), '#151515', 170); txt('25', 640, 700, SANS(104, 800), '#151515', 170); }
    const diamond = (x0, y0, draw) => {   // a yellow warning diamond: the quad is built as a diamond (its corners at the square's), so the picture is drawn turned 45 degrees
      c2.fillStyle = '#222'; c2.fillRect(x0, y0, 256, 256); rr(x0 + 6, y0 + 6, 244, 244, 16, '#f0c419', '#151515', 9);
      c2.save(); c2.translate(x0 + 128, y0 + 128); c2.rotate(PI / 4); c2.fillStyle = '#151515'; c2.strokeStyle = '#151515'; draw(); c2.restore(); grain(x0, y0, 256, 256, 40, 0.1); };
    diamond(768, 512, () => { c2.lineWidth = 22; c2.lineCap = 'butt'; c2.beginPath(); c2.moveTo(-26, 80); c2.lineTo(-26, -6); c2.quadraticCurveTo(-26, -40, 8, -40); c2.lineTo(18, -40); c2.stroke();   // a sharp bend right
      c2.beginPath(); c2.moveTo(16, -72); c2.lineTo(62, -40); c2.lineTo(16, -8); c2.fill(); });
    diamond(512, 768, () => { c2.lineWidth = 16; c2.beginPath(); c2.moveTo(-40, 84); c2.lineTo(-40, 40); c2.bezierCurveTo(-40, 6, 30, 30, 30, -4); c2.bezierCurveTo(30, -38, -36, -16, -36, -50); c2.lineTo(-36, -54); c2.stroke();   // switchbacks
      c2.beginPath(); c2.moveTo(-62, -48); c2.lineTo(-36, -86); c2.lineTo(-10, -48); c2.fill(); });
    { // the hand-written results board: a whiteboard in a wooden frame, marker in black, blue and red (car numbers, no names)
      const x0 = 0, y0 = 512; c2.fillStyle = '#6b4a2c'; c2.fillRect(x0, y0, 512, 512); c2.fillStyle = '#f4f3ee'; c2.fillRect(x0 + 16, y0 + 16, 480, 480);
      c2.fillStyle = 'rgba(120,130,150,0.10)'; for (let k = 0; k < 8; k++) c2.fillRect(x0 + 16 + R() * 400, y0 + 16 + R() * 420, 40 + R() * 120, 6 + R() * 18);   // smudges of wiped marker
      const HW = (px) => 'italic 700 ' + px + 'px "Comic Sans MS", "Segoe Print", "Bradley Hand", cursive';
      c2.save(); c2.translate(x0 + 256, y0 + 54); c2.rotate(-0.015); txt('RESULTS  ·  CLASS A', 0, 0, HW(36), '#c8231d', 460); c2.restore();
      c2.strokeStyle = '#c8231d'; c2.lineWidth = 3; c2.beginPath(); c2.moveTo(x0 + 50, y0 + 80); c2.lineTo(x0 + 462, y0 + 76); c2.stroke();
      const rows = [['1.', 'CAR 12', '10:11.42'], ['2.', 'CAR 27', '10:19.87'], ['3.', 'CAR 8', '10:27.15'], ['4.', 'CAR 35', '10:41.03'], ['5.', 'CAR 41', '10:58.60'],
        ['6.', 'CAR 19', '11:06.21'], ['7.', 'CAR 53', '11:22.94'], ['8.', 'CAR 66', '11:40.08']];
      rows.forEach(([n, who, t], k) => { const y = y0 + 120 + k * 46, ink = k < 3 ? '#1b2a8a' : '#141414';
        c2.save(); c2.translate(0, y); c2.rotate((R() - 0.5) * 0.02); c2.fillStyle = ink; c2.font = HW(30); c2.textBaseline = 'middle';
        c2.textAlign = 'left'; c2.fillText(n, x0 + 34, 0); c2.fillText(who, x0 + 74, 0, 250); c2.textAlign = 'right'; c2.fillText(t, x0 + 482, 0); c2.restore(); });
      c2.strokeStyle = '#141414'; c2.lineWidth = 3; c2.beginPath(); c2.moveTo(x0 + 380, y0 + 304); c2.lineTo(x0 + 486, y0 + 296); c2.stroke();   // a time struck through, the right one above it
      c2.save(); c2.translate(x0 + 430, y0 + 272); c2.rotate(-0.05); txt('10:41.30', 0, 0, HW(20), '#c8231d', 110); c2.restore();
      c2.save(); c2.translate(x0 + 256, y0 + 476); c2.rotate(0.01); txt('HILL CLIMB  ·  COLORADO', 0, 0, HW(26), '#1b2a8a', 440); c2.restore(); }
    ['TIMING  ·  CP 1', 'TIMING  ·  CP 2', 'TIMING  ·  CP 3', 'TIMING  ·  CP 4', 'FINISH  TIMING'].forEach((s, k) => { const y0 = 768 + k * 48;   // the timing huts' boards: white letters on green
      c2.fillStyle = k === 4 ? '#7d1d16' : '#244a2e'; c2.fillRect(768, y0, 256, 48); c2.strokeStyle = '#efe6cc'; c2.lineWidth = 3; c2.strokeRect(772, y0 + 4, 248, 40); txt(s, 896, y0 + 26, SANS(28, 800), '#f3ecd6', 236); });
    c2.fillStyle = '#8b8d8f'; c2.fillRect(768, 1008, 256, 16);   // the plain grey back of a road sign

    /* ---- the old Summit House (the summit's building until 2021) on the visitor center's pad: the Summit Visitor Center (pkLandmarks2, 2021), its name and its monument
       by the road and its lit windows (pkFans5) are taken out of the chunks and meshes already built (found by place and colour, or by their rows of pkLandmarks2's atlas) ---- */
    const pd = K.padH, ih = pd.i, htx = T.tx[ih], htz = T.tz[ih], hnx = T.nx[ih], hnz = T.nz[ih], hrot = Math.atan2(htz, htx);
    {
      const inBox = (x, z) => { const dx = x - pd.x, dz = z - pd.z, a = dx * htx + dz * htz, b = dx * hnx + dz * hnz; return Math.abs(a) < 18.2 && b > -15.4 && b < 7.4; };
      const like = (r, g, b, L) => L.some(c => { const k = r / c[0]; return k > 0.84 && k < 1.16 && Math.abs(g - c[1] * k) < 0.004 && Math.abs(b - c[2] * k) < 0.004; });
      const vcC = [[0.5, 0.45, 0.41], [0.62, 0.6, 0.57], [0.1, 0.13, 0.16], [0.2, 0.26, 0.3], [0.6, 0.55, 0.5], [0.3, 0.3, 0.31], [0.2, 0.2, 0.21], [0.33, 0.42, 0.2], [0.52, 0.46, 0.24], [0.28, 0.28, 0.29], [0.4, 0.4, 0.4], [0.52, 0.62, 0.66], [0.31, 0.21, 0.13], [0.24, 0.18, 0.12]];
      const cutGB = (g, drop) => { const n = g.P.length / 9, nc = g.A ? 12 : 9; let w = 0;   // drop(P, C, t): leave triangle t out
        for (let t = 0; t < n; t++) { if (drop(g.P, g.C, t, nc)) continue; if (w !== t) { for (let q = 0; q < 9; q++) { g.P[w * 9 + q] = g.P[t * 9 + q]; g.N[w * 9 + q] = g.N[t * 9 + q]; } for (let q = 0; q < nc; q++) g.C[w * nc + q] = g.C[t * nc + q]; if (g.U) for (let q = 0; q < 6; q++) g.U[w * 6 + q] = g.U[t * 6 + q]; } w++; }
        g.P.length = g.N.length = w * 9; g.C.length = w * nc; if (g.U) g.U.length = w * 6; return n - w; };
      const cutMesh = (m, drop) => { const G = m.geometry, n = G.attributes.position.count / 3, keep = []; for (let t = 0; t < n; t++) if (!drop(G, t)) keep.push(t); if (keep.length === n) return 0;
        const ng = new THREE.BufferGeometry(); for (const k in G.attributes) { const a = G.attributes[k], s = a.itemSize, arr = new Float32Array(keep.length * 3 * s); keep.forEach((t, j) => arr.set(a.array.subarray(t * 3 * s, (t + 1) * 3 * s), j * 3 * s)); ng.setAttribute(k, new THREE.BufferAttribute(arr, s)); }
        ng.computeBoundingSphere(); m.geometry = ng; G.dispose(); return n - keep.length; };
      st.vc += cutGB(scen.get(pd.x, pd.z), (P, C, t, nc) => { for (let v = 0; v < 3; v++) if (!inBox(P[t * 9 + v * 3], P[t * 9 + v * 3 + 2]) || P[t * 9 + v * 3 + 1] < pd.h - 12) return false; return like(C[t * nc], C[t * nc + 1], C[t * nc + 2], vcC); });
      let mon = null;   // its name (rows 192-256 of pkLandmarks2's atlas) and the monument's face (rows 768-1024): only they use those rows (its self-lit material tells the mesh)
      for (const m of root.children.slice()) { if (!m.isMesh || !m.material || !m.material.customProgramCacheKey || m.material.customProgramCacheKey() !== 'pkSignLit') continue;
        const vrow = (G, t) => { const U = G.attributes.uv.array; let lo = 1, hi = 0; for (let v = 0; v < 3; v++) { lo = Math.min(lo, U[(t * 3 + v) * 2 + 1]); hi = Math.max(hi, U[(t * 3 + v) * 2 + 1]); } return hi <= 0.2501 ? 1 : lo >= 0.7499 && hi <= 0.8126 ? 2 : 0; };
        { const G = m.geometry, Pp = G.attributes.position.array; let sx = 0, sz = 0, n = 0; for (let t = 0; t < Pp.length / 9; t++) if (vrow(G, t) === 1) for (let v = 0; v < 3; v++) { sx += Pp[t * 9 + v * 3]; sz += Pp[t * 9 + v * 3 + 2]; n++; } if (n) mon = [sx / n, sz / n]; }
        st.vc += cutMesh(m, (G, t) => vrow(G, t) > 0); }
      if (mon) for (const g of new Set([[-6, -6], [6, -6], [-6, 6], [6, 6]].map(([p, q]) => scen.get(mon[0] + p, mon[1] + q)))) st.vc += cutGB(g, (P, C, t, nc) => { for (let v = 0; v < 3; v++) if (Math.hypot(P[t * 9 + v * 3] - mon[0], P[t * 9 + v * 3 + 2] - mon[1]) > 5.8) return false; return like(C[t * nc], C[t * nc + 1], C[t * nc + 2], [[0.55, 0.51, 0.47], [0.6, 0.57, 0.52]]); });
      const gl = root.getObjectByName('pkGlow');   // the visitor center's lit windows
      if (gl) st.vc += cutMesh(gl, (G, t) => { const Pp = G.attributes.position.array; return inBox((Pp[t * 9] + Pp[t * 9 + 3] + Pp[t * 9 + 6]) / 3, (Pp[t * 9 + 2] + Pp[t * 9 + 5] + Pp[t * 9 + 8]) / 3); });
      st.mon = mon;
    }
    {
      // long and low (the 1960s house): a stone base, weathered board walls with a row of windows, a low pitched roof of green steel; the big name on the roof slope
      // towards the road (the cameras look down), the gift shop's board over the porch; the restaurant's windows and a deck face the view (away from the road)
      const at = (a, b) => [pd.x + htx * a + hnx * b, pd.z + htz * a + hnz * b], c0 = -2.5, Lb = 32, Db = 12, y0 = pd.h + 0.15, g = scen.get(pd.x, pd.z);
      const B = (a, b, y, sa, sy, sb, col, top, nb) => { const [x, z] = at(a, b); box(g, x, y, z, sa, sy, sb, hrot, col, top, nb !== false); };
      const stone = [0.52, 0.48, 0.44], stoneT = [0.6, 0.57, 0.52], board = [0.47, 0.36, 0.25], trim = [0.86, 0.82, 0.72], glass = [0.12, 0.14, 0.16], roofC = [0.27, 0.36, 0.3], wood = [0.36, 0.25, 0.16];
      let lo = 1e9; for (let a = -Lb / 2; a <= Lb / 2; a += 4) for (let b = c0 - Db / 2 - 5; b <= c0 + Db / 2 + 2; b += 2.5) lo = Math.min(lo, gy(...at(a, b)));
      B(0, -4.45, lo - 0.5, Lb + 1.5, y0 - lo + 0.5, 17.7, stone, stoneT);   // the stone plinth (the deck's too), down to the slope
      B(0, c0, y0, Lb, 1.25, Db, stone);   // the stone base of the walls
      B(0, c0, y0 + 1.25, Lb - 0.1, 2.45, Db - 0.1, board);   // board walls
      B(0, c0, y0 + 3.6, Lb + 0.1, 0.16, Db + 0.1, trim);   // the eaves' trim
      for (let k = -4; k <= 4; k++) { if (k === -1) continue; B(k * 3.4, c0 + Db / 2 + 0.03, y0 + 1.6, 2.1, 1.15, 0.1, glass); B(k * 3.4, c0 + Db / 2 + 0.06, y0 + 1.5, 2.3, 0.1, 0.12, trim); }   // windows to the road, white sills
      for (let k = -3; k <= 3; k++) B(k * 4.4, c0 - Db / 2 - 0.03, y0 + 1.35, 3.6, 1.75, 0.1, glass);   // the restaurant's big windows to the view
      for (const sa of [-1, 1]) B(sa * (Lb / 2 + 0.03), c0, y0 + 1.6, 0.1, 1.2, 3.2, glass);
      gable(g, ...(() => { const [x, z] = at(0, c0); return [x, y0 + 3.7, z]; })(), Lb + 1.6, Db + 2.2, 1.9, hrot, roofC, board);   // the low pitched roof (ridge along the house)
      B(12.5, -5.2, y0 + 3.75, 1.5, 1.45, 1.5, stone, stoneT);   // the chimney's stone stack (pkSummit6 stands its steel flue and smoke on it, at the visitor center's roof height)
      B(-3.4, c0 + Db / 2 + 0.06, y0, 2.2, 2.4, 0.12, [0.32, 0.2, 0.12]);   // the door, the porch roof on two posts over it
      B(-3.4, c0 + Db / 2 + 1.3, y0 + 2.75, 6, 0.18, 2.6, wood, roofC);
      for (const a of [-6, -0.8]) B(a, c0 + Db / 2 + 2.4, y0, 0.2, 2.75, 0.2, wood);
      B(0, c0 - Db / 2 - 2.2, y0 - 0.02, Lb - 2, 0.1, 4.2, [0.44, 0.33, 0.22]);   // the deck to the view, its rail
      B(0, c0 - Db / 2 - 4.2, y0 + 0.9, Lb - 2, 0.1, 0.12, wood); for (let k = -7; k <= 7; k++) B(k * 2.1, c0 - Db / 2 - 4.2, y0, 0.12, 1.0, 0.12, wood);
      for (const a of [-9, -3, 3, 9]) { B(a, c0 - Db / 2 - 2.2, y0 + 0.08, 1.8, 0.72, 0.8, [0.55, 0.42, 0.28]); }   // picnic tables
      { const yR = y0 + 3.7 + 1.9 * (1 - 4.1 / (Db / 2 + 1.1)), [x, z] = at(1.5, c0 + 4.1); tq(x, yR - 0.15, z, hnx, hnz, 17, 2.1, A.sh, 0.62); B(1.5, c0 + 3.9, yR - 0.25, 17.4, 0.3, 0.3, wood); }   // the name on the roof
      { const [x, z] = at(-3.4, c0 + Db / 2 + 2.62); tq(x, y0 + 2.94, z, hnx, hnz, 5, 1.25, A.don, 0.25); }   // the gift shop's board on the porch roof
      { const [x, z] = at(0, c0); CR.block(x, z, Lb + 2, Db + 9, hrot); }
    }

    /* ---- builders: a hay bale, an oil drum, a stretch of post-and-rail fence, the period cars, a timing hut, a road sign (the thin things, the drums, fences and
       tripods, cast no shadow: K.noShadow, in the ground's tiles, so they cost no draws and no shadow pass) ---- */
    const straw = [[0.8, 0.69, 0.4], [0.76, 0.64, 0.36], [0.84, 0.74, 0.46]], strawT = [0.88, 0.8, 0.54];
    const bale = (x, y, z, rot, e0, e1) => {   // 1.25 x 0.62, 0.52 high: its long sides and top (its neighbours in the row hide its ends; e0, e1: draw the end)
      const g = SG(x, z), c = Math.cos(rot), s = Math.sin(rot), P = (u, h, w) => [x + c * u - s * w, y + h, z + s * u + c * w], inn = [x, y + 0.26, z], col = vary(straw[Math.floor(R() * 3)], R, 0.08), H = 0.52, U = 0.625, W = 0.31;
      g.quadO(P(-U, 0, -W), P(U, 0, -W), P(U, H, -W), P(-U, H, -W), col, inn); g.quadO(P(-U, 0, W), P(U, 0, W), P(U, H, W), P(-U, H, W), col, inn); g.quadO(P(-U, H, -W), P(U, H, -W), P(U, H, W), P(-U, H, W), strawT, inn);
      if (e0) g.quadO(P(-U, 0, -W), P(-U, 0, W), P(-U, H, W), P(-U, H, -W), col, inn); if (e1) g.quadO(P(U, 0, -W), P(U, 0, W), P(U, H, W), P(U, H, -W), col, inn); st.bales++; };
    const drum = (x, z) => { if (taken(x, z, 0, 0.3, 0.3, gy(x, z), 0.9)) return; off(x, z, 1.5); const g = K.noShadow(x, z), y = gy(x, z) - 0.04, red = [0.74, 0.12, 0.1], wh = [0.92, 0.9, 0.86];
      cyl(g, x, y, z, 0.29, 0.31, 7, red); cyl(g, x, y + 0.31, z, 0.29, 0.27, 7, wh); cyl(g, x, y + 0.58, z, 0.29, 0.3, 7, red, [0.3, 0.08, 0.06]); st.drums++; };
    const beam = (g, a, b, w, h, col) => {   // a square bar from a to b (the fences' rails)
      const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[2]) || 1, s = [-d[2] / l * w / 2, 0, d[0] / l * w / 2], inn = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2], P = (p, i, j) => [p[0] + s[0] * i, p[1] + j * h / 2, p[2] + s[2] * i];
      for (const [i0, j0, i1, j1] of [[-1, -1, 1, -1], [1, -1, 1, 1], [1, 1, -1, 1], [-1, 1, -1, -1]]) g.quadO(P(a, i0, j0), P(a, i1, j1), P(b, i1, j1), P(b, i0, j0), col, inn); };
    const fence = (s0, s1, side, v) => {   // post-and-rail, v beyond the barrier line: posts every 2.6 m, two rails between neighbours that both stood
      let prev = null; const wd = [0.45, 0.37, 0.28];
      for (let s = s0; s <= s1; s += 2.6) { const q = crAt(s); if (!q) { prev = null; continue; }
        const o = (side > 0 ? q.br : q.bl) + v, x = q.px + q.nx * side * o, z = q.pz + q.nz * side * o;
        if (!ok(x, z, 2) || gy(x, z) < q.hy - 2.5 || taken(x, z, tang(q), 0.3, 0.2, gy(x, z), 1.2) || (prev && taken((x + prev[0]) / 2, (z + prev[2]) / 2, Math.atan2(z - prev[2], x - prev[0]), 1.3, 0.12, (gy(x, z) + prev[1]) / 2, 1.1))) { prev = null; continue; }
        off(x, z, 2.1);
        const y = gy(x, z), g = K.noShadow(x, z), c = vary(wd, R, 0.12); box(g, x, y - 0.25, z, 0.14, 1.4, 0.14, tang(q), c, null, true); st.fence++;
        if (prev) for (const h of [0.42, 0.92]) { const a = [prev[0], prev[1] + h, prev[2]], b = [x, y + h, z], d = [(a[0] + b[0]) / 2 + q.nx * side, (a[1] + b[1]) / 2 - 0.3, (a[2] + b[2]) / 2 + q.nz * side];   // a rail: its face to the road and its top
          g.quadO([a[0], a[1] - 0.07, a[2]], [b[0], b[1] - 0.07, b[2]], [b[0], b[1] + 0.07, b[2]], [a[0], a[1] + 0.07, a[2]], c, d);
          const ox = q.nx * side * 0.08, oz = q.nz * side * 0.08; g.quadO([a[0], a[1] + 0.07, a[2]], [b[0], b[1] + 0.07, b[2]], [b[0] + ox, b[1] + 0.07, b[2] + oz], [a[0] + ox, a[1] + 0.07, a[2] + oz], c, [a[0], a[1] - 1, a[2]]); }
        prev = [x, y, z]; } };
    const glass = [0.13, 0.15, 0.17], tyre = [0.08, 0.08, 0.09], cream = [0.86, 0.83, 0.74];
    const faded = [[0.62, 0.55, 0.42], [0.58, 0.3, 0.24], [0.4, 0.45, 0.32], [0.46, 0.54, 0.6], [0.55, 0.42, 0.28], [0.72, 0.7, 0.64], [0.36, 0.28, 0.22], [0.7, 0.55, 0.28], [0.5, 0.5, 0.48], [0.3, 0.38, 0.48], [0.62, 0.38, 0.22], [0.48, 0.2, 0.18]];
    // a vehicle stands on its wheels: built level at y, then tilt(g, n0) moves every corner made since n0 up or down with the ground under it (the plane through the wheels at +-a, +-b)
    const stand = (x, z, rot, a, b) => { const L = L4(x, z, rot), [p, q, r, t] = [[1, 1], [1, -1], [-1, 1], [-1, -1]].map(([u, w]) => gy(...L(u * a, w * b))), gu = (p + q - r - t) / (4 * a), gw = (p - q + r - t) / (4 * b), c = Math.cos(rot), s = Math.sin(rot);
      return [(p + q + r + t) / 4 - Math.abs(p - q - r + t) / 4 - 0.04, (g, n0) => { for (let k = n0; k < g.P.length; k += 3) { const dx = g.P[k] - x, dz = g.P[k + 2] - z; g.P[k + 1] += gu * (c * dx + s * dz) + gw * (c * dz - s * dx); } }]; };
    const pcar = (x, z, rot, kind, col) => {   // 0 an estate (woodgrain sides now and then), 1 a pickup (some with a camper shell), 2 a camper van (two-tone), 3 a motorhome, 4 a boxy saloon; length along rot
      const g = SG(x, z), L = L4(x, z, rot), hl = [2.4, 2.55, 2.25, 3.6, 2.3][kind], [y, tilt] = stand(x, z, rot, hl * 0.62, 0.85), n0 = g.P.length;
      const Bx = (u, w, yb, lu, hy, lw, c, top) => { const [px, pz] = L(u, w); box(g, px, y + yb, pz, lu, hy, lw, rot, c, top, true); };
      if (kind === 0) { Bx(0, 0, 0.28, 4.7, 0.7, 1.76, col); Bx(-0.4, 0, 0.98, 3.1, 0.6, 1.62, glass, col); Bx(-0.5, 0, 1.58, 2.0, 0.07, 1.3, [0.16, 0.16, 0.17]);
        if (R() < 0.45) for (const w of [-0.89, 0.89]) Bx(-0.2, w, 0.42, 3.6, 0.36, 0.03, [0.42, 0.27, 0.15]); }
      else if (kind === 1) { Bx(0, 0, 0.36, 5.0, 0.74, 1.86, col); Bx(0.85, 0, 1.1, 1.6, 0.72, 1.76, glass, col);
        if (R() < 0.5) Bx(-1.25, 0, 1.1, 2.45, 0.68, 1.84, vary(cream, R, 0.1), vary(cream, R, 0.1)); else { for (const w of [-0.88, 0.88]) Bx(-1.25, w, 1.1, 2.4, 0.34, 0.1, col); Bx(-2.45, 0, 1.1, 0.1, 0.34, 1.86, col); } }
      else if (kind === 2) { Bx(0, 0, 0.3, 4.5, 0.86, 1.8, col); Bx(0, 0, 1.16, 4.45, 0.92, 1.78, cream, cream); Bx(-0.25, 0, 1.36, 3.5, 0.5, 1.82, glass); Bx(2.23, 0, 1.32, 0.04, 0.56, 1.5, glass);
        if (R() < 0.4) Bx(-0.3, 0, 2.08, 2.6, 0.32, 1.6, vary(cream, R, 0.08)); }   // a pop-top on some
      else if (kind === 3) { Bx(-0.5, 0, 0.4, 6.2, 2.5, 2.3, cream, [0.8, 0.79, 0.75]); Bx(-0.5, 0, 1.2, 6.22, 0.24, 2.32, col); Bx(-0.5, 0, 1.5, 6.22, 0.08, 2.32, vary(col, R, 0.3));
        Bx(3.0, 0, 0.4, 1.3, 1.35, 2.1, cream); Bx(3.62, 0, 1.0, 0.06, 0.62, 1.8, glass); Bx(2.75, 0, 1.75, 1.8, 0.95, 2.26, cream); Bx(-1.4, 0, 1.75, 1.5, 0.6, 2.34, glass); }
      else { Bx(0, 0, 0.3, 4.5, 0.68, 1.72, col); Bx(-0.25, 0, 0.98, 2.2, 0.56, 1.56, glass, col); }
      const ax = [[1.45, 1.4], [1.65, 1.7], [1.4, 1.35], [2.6, 1.9], [1.4, 1.35]][kind], half = kind === 3 ? 0.95 : 0.8;
      for (const u of kind === 3 ? [ax[0], -ax[1], -ax[1] - 0.75] : [ax[0], -ax[1]]) { const [px, pz] = L(u, 0); box(g, px, y, pz, 0.66, 0.62, half * 2 + 0.24, rot, tyre, null, true); }   // (a dark box per axle: its wheels)
      tilt(g, n0); off(x, z, hl + 1.9); st.cars++; };
    const carKinds = [0, 0, 1, 1, 2, 2, 4, 4, 3];
    const parkRow = (sa, sb, side, nMax, vMax) => {   // spectators' cars parked along the road beyond the barrier where the ground is flat, nose to tail
      let n = 0; for (let s = sa; s < sb && n < nMax;) { const q = crAt(s); if (!q) break; const rot = tang(q) + (R() < 0.5 ? PI : 0), kind = carKinds[Math.floor(R() * carKinds.length)], hl = kind === 3 ? 3.9 : 2.8, bar = side > 0 ? q.br : q.bl;
        let done = false;
        for (let v = 2.6; v <= (vMax || 9) && !done; v += 0.7) { const x = q.px + q.nx * side * (bar + v), z = q.pz + q.nz * side * (bar + v);
          if (!fits(x, z, rot, hl + 0.2, 1.4) || PL && [-1, 0, 1].some(k => plHrib(x + Math.cos(rot) * hl * k, z + Math.sin(rot) * hl * k, 1.7)) || pkSlope(x, z) > 0.24 || taken(x, z, rot, hl, 1, gy(x, z), kind === 3 ? 2.9 : 1.7) || gy(x, z) < q.hy - 2.2 || gy(x, z) > q.hy + 2.5) continue;
          pcar(x, z, rot, kind, vary(faded[Math.floor(R() * faded.length)], R, 0.12)); ex(x, z, hl + 0.4); CR.block(x, z, hl * 2, 2.2, rot); n++; done = true; }
        s += done ? hl * 2 + 0.6 + R() * 2.5 : 1.5; }
      return n; };
    const hut = (x, z, rot, slot) => {   // a small timing hut: board walls, a window to the road, a tin roof, its board over the window; rot: the side facing the road is +w
      const g = SG(x, z), L = L4(x, z, rot), y = lowest(x, z, rot, 1.3, 1.1) - 0.1, wd = [0.5, 0.37, 0.24], fx = -Math.sin(rot), fz = Math.cos(rot);
      box(g, x, y, z, 2.5, 2.4, 2.1, rot, wd, null, true);
      { const [px, pz] = L(0.2, 1.06); box(g, px, y + 1.05, pz, 1.5, 0.72, 0.06, rot, [0.12, 0.13, 0.15], null, true); box(g, px, y + 0.98, pz + 0, 1.7, 0.08, 0.2, rot, [0.82, 0.78, 0.68], null, true); }   // the window, its sill
      { const [px, pz] = L(-1.26, 0.2); box(g, px, y, pz, 0.06, 1.95, 0.85, rot, [0.33, 0.22, 0.13], null, true); }   // the door
      gable(g, x, y + 2.4, z, 2.9, 2.6, 0.55, rot, [0.56, 0.57, 0.58], wd);
      { const [px, pz] = L(0, 1.08); tq(px, y + 1.87, pz, fx, fz, 2.3, 0.43, A.hut(slot), 0); }
      { const [px, pz] = L(0.3, 1.6); K.putPerson(px, pz, Math.atan2(fx, fz), [0.32, 0.34, 0.3]); }   // the timekeeper with a stopwatch, at the window
      ex(x, z, 2.4); CR.block(x, z, 2.9, 2.5, rot); st.huts++; };
    const spotNear = (sa, sb, sides, vs, hl, hw, rotF, sl) => {   // the first spot that fits: [x, z, rot, q-frame values]
      for (let s = sa; s <= sb; s += 1) for (const side of sides) for (let v = vs[0]; v <= vs[1]; v += 0.5) { const q = crAt(s); if (!q) continue;
        const o = (side > 0 ? q.br : q.bl) + v, x = q.px + q.nx * side * o, z = q.pz + q.nz * side * o, rot = rotF(q, side);
        if (fits(x, z, rot, hl, hw) && pkSlope(x, z) < (sl || 0.45) && gy(x, z) > q.hy - 2 && !taken(x, z, rot, hl, hw, gy(x, z), 2.4)) return { x, z, rot, side, s, fx: -q.nx * side, fz: -q.nz * side, tx: q.tx, tz: q.tz }; }
      return null; };
    const post = (g, x, y, z, h, col) => box(g, x, y - 0.3, z, 0.12, h + 0.3, 0.12, 0, col, null, true);
    const sign = (s0, side, kind) => {   // an old road sign beside the road at about s0, facing the cars coming up, leaning back so the high cameras read it
      const W = [3.2, 3.2, 1.25, 1.5, 1.5][kind], H = [1.6, 1.6, 1.55, 1.5, 1.5][kind], r = [A.pph, A.grv, A.spd, A.d1, A.d2][kind], tl = 0.5;
      const sp = spotNear(s0, s0 + 24, [side, -side], [W / 2 + 0.2, W / 2 + 2.5], W / 2 + 0.3, 0.45, (q) => Math.atan2(q.nz, q.nx)); if (!sp) return;
      const fx = -sp.tx * 0.955 + sp.fx * 0.296, fz = -sp.tz * 0.955 + sp.fz * 0.296, a = Math.atan2(fz, fx), ux = fz, uz = -fx, y = Math.max(lowest(sp.x, sp.z, a, 0.4, W / 2), gy(sp.x, sp.z) - 0.12), g = SG(sp.x, sp.z);   // (facing back down the road, turned a little to its middle; sp.fx: towards the road)
      const pc = kind === 0 ? [0.36, 0.25, 0.15] : [0.55, 0.56, 0.58], h0 = kind >= 3 ? 1.3 : 1.0, lx = H * Math.sin(tl);
      pkTabla(sp.x, y, sp.z, fx, fz, kind >= 3 ? 1 : W, [g, tb], () => { if (kind >= 3) {   // a diamond on one post: the quad's corners at the diamond's points
        const hd = H / Math.SQRT2 * 1.0, cx = sp.x, cz = sp.z, kx = -fx * Math.sin(tl), ky = Math.cos(tl), kz = -fz * Math.sin(tl), yc = y + h0 + hd * ky;
        post(g, cx - fx * (0.08 + hd * Math.sin(tl)), y, cz - fz * (0.08 + hd * Math.sin(tl)), h0 + hd * 1.6, pc);
        for (const f of [1, -1]) { const ox = fx * 0.03 * f, oz = fz * 0.03 * f, u = [ux * hd * f, 0, uz * hd * f], k = [kx * hd, ky * hd, kz * hd], c = [cx + ox, yc, cz + oz];
          const P = (i, j) => [c[0] + u[0] * i + k[0] * j, c[1] + k[1] * j, c[2] + u[2] * i + k[2] * j];
          face(P(0, -1), P(1, 0), P(0, 1), P(-1, 0), f > 0 ? r : A.back, [cx - fx * f, yc, cz - fz * f]); }
      } else {
        for (const o of [-W * 0.33, W * 0.33]) { const px = sp.x + ux * o, pz = sp.z + uz * o; post(g, px - fx * 0.1, y, pz - fz * 0.1, h0 + 0.3, pc); post(g, px - fx * (lx + 0.08), y, pz - fz * (lx + 0.08), h0 + H * Math.cos(tl) + 0.1, pc); }
        tq(sp.x, y + h0, sp.z, fx, fz, W, H, r, tl, kind === 0 ? r : A.back);
      } });
      ex(sp.x, sp.z, W / 2 + 0.8); st.signs++; };
    const foto = (x, z, tx, tz) => { if (!ok(x, z)) return; off(x, z, 1.8); const g = K.noShadow(x, z), y = gy(x, z), col = [[0.46, 0.42, 0.3], [0.24, 0.3, 0.42], [0.16, 0.17, 0.18], [0.36, 0.3, 0.22]][Math.floor(R() * 4)], ro = R() * PI;   // a photographer (film camera, a bag at his feet; no hi-vis then): khaki, denim or a dark jacket
      if (!K.putPerson(x, z, Math.atan2(tx - x, tz - z), col)) return; box(g, x + 0.45, y - 0.02, z + 0.3, 0.38, 0.26, 0.24, ro, [0.1, 0.1, 0.11], null, true);
      const d = Math.hypot(tx - x, tz - z) || 1, fx = (tx - x) / d, fz = (tz - z) / d, cx = x + fx * 0.55, cz = z + fz * 0.55, top = [cx, y + 1.42, cz], blk = [0.09, 0.09, 0.1];   // the camera on its tripod in front of him
      for (let k = 0; k < 3; k++) { const a = k / 3 * TAU + ro; beam(g, [cx + Math.cos(a) * 0.32, y - 0.05, cz + Math.sin(a) * 0.32], top, 0.04, 0.04, [0.2, 0.2, 0.21]); }
      box(g, cx, y + 1.42, cz, 0.16, 0.13, 0.12, Math.atan2(fz, fx) + PI / 2, blk, null, true); box(g, cx + fx * 0.12, y + 1.44, cz + fz * 0.12, 0.12, 0.08, 0.08, Math.atan2(fz, fx), [0.16, 0.16, 0.17], null, true); st.foto++; };

    /* ---- the corners: hay bales stacked two high behind the barrier on the outside of the hairpins and the fast bends, red and white drums at their ends;
       a post-and-rail fence in front of the spectators on the inside of the hairpins, a photographer or two by it ---- */
    for (const c of T.corners) { const sm = (c.i0 + c.i1) / 2 * T.ds; if (sm < sStart + 60 || sm > sFin - 40) continue;
      const fast = c.sev === 1 && c.angle > 0.75; if (c.sev < 2 && !fast) continue;
      const side = -c.dir, len = c.sev === 3 ? 13 : 7, row = [];
      for (let s = sm - len; s <= sm + len; s += 1.29) { const q = crAt(s); if (!q) continue; const rot = tang(q), o = (side > 0 ? q.br : q.bl) + 2.15, x = q.px + q.nx * side * o, z = q.pz + q.nz * side * o;
        if (!fits(x, z, rot, 0.64, 0.32, 2) || gy(x, z) < q.hy - 1.4 || pkSlope(x, z) > 0.6 || taken(x, z, rot, 0.62, 0.3, gy(x, z), c.sev === 3 ? 1 : 0.5)) { row.push(null); continue; }
        off(x, z, 1.9);
        row.push([x, lowest(x, z, rot, 0.62, 0.3) - 0.06, z, rot]); }
      const lay = (L) => L.forEach((b, k) => { if (b) bale(b[0], b[1], b[2], b[3], !L[k - 1], !L[k + 1]); });
      lay(row); if (c.sev === 3) lay(row.slice(0, -1).map((p, k) => { const q2 = row[k + 1]; return p && q2 ? [(p[0] + q2[0]) / 2, Math.max(p[1], q2[1]) + 0.51, (p[2] + q2[2]) / 2, (p[3] + q2[3]) / 2] : null; }));   // stacked two high at the hairpins
      const ends = row.filter(Boolean); if (ends.length > 3) for (const e of [ends[0], ends[ends.length - 1]]) { drum(e[0] + Math.cos(e[3]) * (e === ends[0] ? -1.1 : 1.1), e[2] + Math.sin(e[3]) * (e === ends[0] ? -1.1 : 1.1)); }
      if (ends.length) { const e = ends[ends.length - 1]; ex(e[0], e[2], 1.2); ex(ends[0][0], ends[0][2], 1.2); }
      if (c.sev === 3) { fence(sm - 15, sm + 15, c.dir, 1.75);
        for (const d of [-6, 7]) { const q = crAt(sm + d); if (!q) continue; const o = (c.dir > 0 ? q.br : q.bl) + 2.3; foto(q.px + q.nx * c.dir * o, q.pz + q.nz * c.dir * o, q.px, q.pz); } }
    }

    /* ---- the checkpoints and the finish: a timing hut beside the line, the fence in front of the spectators; at the finish the hand-written results board,
       the TV station's outside-broadcast van with its dish, photographers by the line ---- */
    [...T.cpS, sFin].forEach((s0, k) => {
      const spot = (sl) => spotNear(s0 + 3, s0 + 22, [1, -1], [2.4, 6], 1.5, 1.35, (q, side) => Math.atan2(q.nx * side, -q.nz * side), sl), sp = spot(0.15) || spot();   // (its +w, the window, towards the road)
      if (sp) hut(sp.x, sp.z, sp.rot, k);
      for (const side of [1, -1]) fence(s0 - 30, s0 - 2, side, 1.75);
    });
    { const F = (s, side, v) => { const q = crAt(s), o = (side > 0 ? q.br : q.bl) + v; return [q.px + q.nx * side * o, q.pz + q.nz * side * o, q]; };
      // the results board where the visitor center's monument stood: on two legs, leaning back a little, facing the arriving cars
      { const mon = st.mon || F(sFin + 17, -1, 6).slice(0, 2), q = crAt(sFin + 17), fx = -q.tx * 0.94 + q.nx * 0.34, fz = -q.tz * 0.94 + q.nz * 0.34, a = Math.atan2(fz, fx), ux = fz, uz = -fx, W = 4.4, H = 4.4, tl = 0.3;
        const x = mon[0], z = mon[1], y = lowest(x, z, a, 0.4, W / 2) - 0.05, g = SG(x, z), lx = H * Math.sin(tl);
        for (const o of [-W / 2 + 0.2, W / 2 - 0.2]) { const px = x + ux * o, pz = z + uz * o; box(g, px - fx * 0.1, y - 0.3, pz - fz * 0.1, 0.16, 1.2, 0.16, a, [0.42, 0.3, 0.2], null, true); box(g, px - fx * (lx + 0.06), y - 0.3, pz - fz * (lx + 0.06), 0.16, 0.9 + H * Math.cos(tl) + 0.3, 0.16, a, [0.42, 0.3, 0.2], null, true); }
        tq(x, y + 0.9, z, fx, fz, W, H, A.brd, tl, A.back); ex(x, z, 3); CR.block(x, z, 1.5, W + 0.6, a + PI / 2);
        for (let k = 0; k < 3; k++) { const px = x + fx * (2.2 + k * 0.5) + ux * (k - 1) * 1.2, pz = z + fz * (2.2 + k * 0.5) + uz * (k - 1) * 1.2; if (ok(px, pz)) K.putPerson(px, pz, Math.atan2(-fx, -fz) + (R() - 0.5) * 0.6, K.fans[Math.floor(R() * K.fans.length)]); } }
      // the TV van behind the finish crowd: a white box truck, the station's name on its sides, a dish on the roof aimed up at the sky, a cable reel
      { const spot = (sl) => spotNear(sFin - 34, sFin + 6, [1, -1], [8, 15], 3.9, 1.6, (q) => Math.atan2(q.tz, q.tx), sl), sp = spot(0.2) || spot();
        if (sp) { const g = SG(sp.x, sp.z), L = L4(sp.x, sp.z, sp.rot), [y, tilt] = stand(sp.x, sp.z, sp.rot, 2.4, 1), n0 = g.P.length, t0 = tb.P.length, wht = [0.9, 0.9, 0.88];
          const Bx = (u, w, yb, lu, hy, lw, c, top) => { const [px, pz] = L(u, w); box(g, px, y + yb, pz, lu, hy, lw, sp.rot, c, top, true); };
          Bx(-0.7, 0, 0.5, 5.6, 2.7, 2.35, wht, [0.82, 0.82, 0.8]); Bx(2.75, 0, 0.45, 1.7, 1.75, 2.2, wht); Bx(3.62, 0, 1.25, 0.05, 0.75, 1.9, glass); Bx(2.75, 0, 0.45, 1.72, 0.3, 2.22, [0.11, 0.25, 0.56]);
          Bx(-0.7, 0, 0.45, 5.62, 0.28, 2.37, [0.11, 0.25, 0.56]);
          for (const [u, w] of [[2.6, 1.0], [2.6, -1.0], [-2.3, 1.0], [-2.3, -1.0], [-1.4, 1.0], [-1.4, -1.0]]) { const [px, pz] = L(u, w); box(g, px, y, pz, 0.78, 0.78, 0.28, sp.rot, tyre, null, true); }
          { const [px, pz] = L(-1.6, 0); cyl(g, px, y + 3.2, pz, 0.12, 0.5, 6, [0.6, 0.6, 0.62]); const dx = -Math.sin(sp.rot) * -sp.side, dz = Math.cos(sp.rot) * -sp.side, el = 0.75, ax = [dx * Math.cos(el), Math.sin(el), dz * Math.cos(el)], c0 = [px, y + 4.35, pz];   // the dish: a shallow bowl 2.3 m across, aimed up over the road (its white face to the cameras)
            const e1 = [-dz, 0, dx], e2 = [ax[1] * dx, -(ax[2] * dz + ax[0] * dx), ax[1] * dz], rim = [], dc = [0.93, 0.93, 0.91], bc = [0.62, 0.63, 0.64];
            for (let k = 0; k < 10; k++) { const t = k / 10 * TAU, cs = Math.cos(t) * 1.15, sn = Math.sin(t) * 1.15; rim.push([c0[0] + e1[0] * cs + e2[0] * sn + ax[0] * 0.3, c0[1] + e2[1] * sn + ax[1] * 0.3, c0[2] + e1[2] * cs + e2[2] * sn + ax[2] * 0.3]); }
            for (let k = 0; k < 10; k++) { const a = rim[k], b = rim[(k + 1) % 10]; g.triO(c0, a, b, dc, [c0[0] - ax[0], c0[1] - ax[1], c0[2] - ax[2]]); g.triO(c0, a, b, bc, [c0[0] + ax[0], c0[1] + ax[1], c0[2] + ax[2]]); }
            box(g, px, y + 3.2, pz, 0.5, 1.15, 0.5, sp.rot, [0.5, 0.5, 0.52], null, true); beam(g, rim[0], [c0[0] + ax[0] * 1.1, c0[1] + ax[1] * 1.1, c0[2] + ax[2] * 1.1], 0.06, 0.06, [0.3, 0.3, 0.32]); }   // its mount, the feed arm
          { const [px, pz] = L(0.6, 0); box(g, px, y + 3.2, pz, 1.2, 0.35, 0.9, sp.rot, [0.7, 0.7, 0.7], null, true); }   // the air conditioner
          for (const f of [1, -1]) { const [px, pz] = L(-0.9, f * 1.19), nx = -Math.sin(sp.rot) * f, nz = Math.cos(sp.rot) * f; tq(px, y + 1.4, pz, nx, nz, 4.6, 1.15, A.tv, 0); }
          tilt(g, n0); tilt(tb, t0);
          { const [px, pz] = L(-0.5, sp.side > 0 ? -2.3 : 2.3); if (ok(px, pz)) { const g2 = SG(px, pz); cyl(g2, px, gy(px, pz), pz, 0.45, 0.5, 8, [0.2, 0.2, 0.22], [0.6, 0.15, 0.1]); } }
          ex(sp.x, sp.z, 4.6); CR.block(sp.x, sp.z, 7.6, 2.8, sp.rot); st.tv = [Math.round(sp.s), sp.side];
          { const [px, pz] = L(1.0, (sp.side > 0 ? -1 : 1) * 2.0); K.putPerson(px, pz, sp.rot, [0.24, 0.3, 0.42]); } } }
      // photographers by the line, both sides, behind the barrier
      for (const [d, side] of [[2, 1], [4.5, -1], [6, 1], [8, -1], [10.5, 1]]) { const [x, z, q] = F(sFin + d, side, 1.9); foto(x, z, q.px - q.tx * 30, q.pz - q.tz * 30); }
    }

    /* ---- the old road signs: the highway's brown sign, GRAVEL ROAD NEXT 12 MILES and SPEED LIMIT 25 after the start, more 25s up the road, warning diamonds before the hairpins ---- */
    sign(sStart + 236, -1, 0); sign(sStart + 258, 1, 1); sign(sStart + 284, 1, 2);
    for (const d of [1500, 2900, 4300, 5500]) sign(sStart + d, 1, 2);
    { let k = 0; for (const c of T.corners) { if (c.sev < 3) continue; const sm = c.i0 * T.ds; if (sm < sStart + 300 || sm > sFin - 80) continue; if (k++ % 2) continue; sign(sm - 46, -c.dir, c.angle > 2.4 ? 4 : 3); } }

    /* ---- the spectators' cars and camper vans, parked along the road at the picnic grounds, Glen Cove, Devil's Playground and Boulder Park, and below the reservoir ---- */
    for (const [d, side, n] of [[120, -1, 5], [180, 1, 4], [950, 1, 6], [950, -1, 6], [1660, 1, 5], [1660, -1, 4], [2600, 1, 5], [2600, -1, 5], [3980, 1, 6], [3980, -1, 6], [5300, 1, 4], [5300, -1, 4]]) parkRow(sStart + d, sStart + d + 150, side, n);

    /* ---- the text: one atlas, one mesh ---- */
    const tx = new THREE.CanvasTexture(cv); tx.anisotropy = 4; K.out.ownTex.push(tx);
    if (!tb.empty) { const m = new THREE.Mesh(tb.geometry(), new THREE.MeshLambertMaterial({ map: tx })); m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'pkHistText'; root.add(m); }
    if (World.ext.pikesgDan) World.ext.pikesgDan(K, { pkGround, pkNear });   // the race day beside the gravel road (js/world-pikesg.js)
  }

  /* ---- round 9: moving race-day machines: LED split boards (asphalt), the water truck and a grader, dust over the
     switchbacks (gravel). pkMovingUpdate runs every frame when out.dyn.pkMov is set ---- */
  function pkMoving(K) {
    const { excl, sStart, sFin, out, root, mk } = K, gy = pkGround, PI = Math.PI;
    // the scenery chunks are meshes already (this runs last): the ones these parts go into get their geometry again at the end (the same meshes, so the
    // shadow casters' list stays right); tc: chunk -> its vertex count before
    const tc = new Map(), scen = { get: (x, z) => { const g = K.scen.get(x, z); if (!tc.has(g)) tc.set(g, g.P.length / 3); return g; } };
    const reChunk = () => { const sg = root.children.find(o => o.isGroup && o.children.length && o.children[0].material === K.matV), used = new Set();
      for (const [g, n0] of tc) { if (g.P.length / 3 === n0) continue; const ng = g.geometry();
        let m = sg && n0 ? sg.children.find(o => !used.has(o) && o.geometry.attributes.position.count === n0 && o.geometry.attributes.position.array[0] === g.P[0] && o.geometry.attributes.position.array[2] === g.P[2]) : null;
        if (!m && sg) { m = new THREE.Mesh(new THREE.BufferGeometry(), K.matV); m.castShadow = m.receiveShadow = true; m.matrixAutoUpdate = false; sg.add(m); const C = out.dyn.pkOps && out.dyn.pkOps.cast; if (C) C.list.push([m, m.geometry.boundingSphere = new THREE.Sphere()]); }
        if (!m) continue; used.add(m);
        for (const a of ['position', 'normal', 'color', 'uv']) if (ng.attributes[a]) m.geometry.setAttribute(a, ng.attributes[a]);
        if (!m.geometry.boundingSphere) m.geometry.boundingSphere = new THREE.Sphere(); m.geometry.boundingSphere.copy(ng.boundingSphere); } };
    const mv = { mk, t: null, wx: out.dyn.pkWx || null, info: { boards: [], parked: [] } };
    // a local model (+x forward, y up from the ground) stamped into a GB turned by rot about y
    const stamp = (src, dst, x, y, z, rot) => { const c = Math.cos(rot), s = Math.sin(rot), P = src.P, N = src.N;
      for (let k = 0; k < P.length; k += 3) { dst.P.push(x + P[k] * c - P[k + 2] * s, y + P[k + 1], z + P[k] * s + P[k + 2] * c); dst.N.push(N[k] * c - N[k + 2] * s, N[k + 1], N[k] * s + N[k + 2] * c);
        if (dst.U) dst.U.push(0, 0); }
      if (dst.A) for (let k = 0; k < src.C.length; k += 3) dst.C.push(src.C[k], src.C[k + 1], src.C[k + 2], 1); else for (const v of src.C) dst.C.push(v); };
    const wheel = (g, x, y, z, r, w, col, hub) => {   // a wheel on an axle across the model (along z), 8 sides
      const inn = [x, y, z]; for (let k = 0; k < 8; k++) { const a0 = k / 8 * TAU, a1 = (k + 1) / 8 * TAU, p = (a, o) => [x + Math.cos(a) * r, y + Math.sin(a) * r, z + o];
        g.quadO(p(a0, -w / 2), p(a1, -w / 2), p(a1, w / 2), p(a0, w / 2), col, inn); for (const o of [-w / 2, w / 2]) g.triO([x, y, z + o], p(a0, o), p(a1, o), hub, [x, y, z - o]); } };
    const tank = (g, x0, x1, y, r, col, colE) => {   // a lying tank along x, 8 sides
      const inn = [(x0 + x1) / 2, y, 0]; for (let k = 0; k < 8; k++) { const a0 = (k + 0.5) / 8 * TAU, a1 = (k + 1.5) / 8 * TAU, p = (a, x) => [x, y + Math.sin(a) * r, Math.cos(a) * r];
        g.quadO(p(a0, x0), p(a1, x0), p(a1, x1), p(a0, x1), col, inn); g.triO([x0 - 0.12, y, 0], p(a0, x0), p(a1, x0), colE, inn); g.triO([x1 + 0.12, y, 0], p(a0, x1), p(a1, x1), colE, inn); } };
    const ptsMat = (vs, fs, U) => { const u = THREE.UniformsUtils.merge([THREE.UniformsLib.fog, U]); return new THREE.ShaderMaterial({ uniforms: u, fog: true, transparent: true, depthWrite: false, vertexShader: vs, fragmentShader: fs }); };

    if (!mk) {
      /* ---- the asphalt: LED split boards past the checkpoints (no camera drones over the road: taken out at the player's wish) ---- */
      // the LED split boards ~55 m past each checkpoint, just beyond the barrier, turned to the oncoming car: a dark housing on two posts (in the scenery),
      // the screen (one 256 x 512 canvas: a 256 x 128 row per board, redrawn only when its text changes; unlit, so it glows at night)
      const cv = document.createElement('canvas'); cv.width = 256; cv.height = 512; const cx = cv.getContext('2d'), tex = new THREE.CanvasTexture(cv); tex.anisotropy = 4; out.ownTex.push(tex);
      const sm = new THREE.MeshBasicMaterial({ map: tex, fog: true }), alts = T.cpS.map(s => String(Math.round(T.altAt ? T.altAt(T.hy[T.idx(s)]) : 0)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' m');
      mv.cv = cx; mv.tex = tex; mv.alts = alts; mv.bd = [];
      const fitB = (x, z, ux, uz, hw) => { let lo = 1e9, hi = -1e9; for (const o of [-hw, 0, hw]) { const px = x + ux * o, pz = z + uz * o; if (pkNear(px, pz).dd < 1.5 || K.excluded(px, pz)) return null; const h = gy(px, pz); lo = Math.min(lo, h); hi = Math.max(hi, h); } return [lo, hi]; };
      T.cpS.forEach((s0, k) => {
        let best = null;
        for (let d = 0; d <= 40 && !best; d += 4) for (const sg of d ? [1, -1] : [1]) { const s = s0 + 55 + d * sg, q = crAt(s); if (!q) continue;
          for (const side of (q.br < q.bl ? [1, -1] : [-1, 1])) { if (best) break; for (const e of [2.6, 3.8, 5.2]) {
            const o = side * ((side > 0 ? q.br : q.bl) + e), x = q.px + q.nx * o, z = q.pz + q.nz * o; let fx = -q.tx * 0.55 - q.nx * side * 0.83, fz = -q.tz * 0.55 - q.nz * side * 0.83; const l = Math.hypot(fx, fz); fx /= l; fz /= l;
            const f = fitB(x, z, fz, -fx, 2.6); if (!f || f[1] - f[0] > 2.2 || Math.abs(f[1] - q.hy) > 4) continue; best = { x, z, fx, fz, lo: f[0], hy: Math.max(q.hy, f[1]), s }; break; } } }
        if (!best) return;
        const { x, z, fx, fz, lo } = best, ux = fz, uz = -fx, y0 = best.hy + 1.7, W = 4.8, Hh = 2.4, g = scen.get(x, z), rot = Math.atan2(fz, fx);
        for (const o of [-1.7, 1.7]) box(g, x + ux * o - fx * 0.12, lo - 0.3, z + uz * o - fz * 0.12, 0.16, y0 - lo + 0.4, 0.16, rot, [0.3, 0.31, 0.33], null, true);
        box(g, x, y0 - 0.14, z, 0.3, Hh + 0.3, W + 0.3, rot, [0.08, 0.08, 0.09], [0.12, 0.12, 0.13]);
        box(g, x - fx * 0.05, y0 + Hh + 0.16, z - fz * 0.05, 0.42, 0.1, W + 0.5, rot, [0.86, 0.12, 0.1], null);   // (a red cap)
        excl.push({ x, z, r: 3 });
        const v0 = 1 - (k + 1) / 4, v1 = 1 - k / 4, cX = x + fx * 0.16, cZ = z + fz * 0.16, hw = W / 2;
        const sg = new THREE.BufferGeometry();
        sg.setAttribute('position', new THREE.Float32BufferAttribute([cX - ux * hw, y0, cZ - uz * hw, cX + ux * hw, y0, cZ + uz * hw, cX + ux * hw, y0 + Hh, cZ + uz * hw, cX - ux * hw, y0 + Hh, cZ - uz * hw], 3));
        sg.setAttribute('uv', new THREE.Float32BufferAttribute([0, v0, 1, v0, 1, v1, 0, v1], 2)); sg.setIndex([0, 1, 2, 0, 2, 3]); sg.computeBoundingSphere();
        const m = new THREE.Mesh(sg, sm); m.name = 'pkSplitBoard'; m.matrixAutoUpdate = false; root.add(m);
        mv.bd[k] = { key: '', t0: -1 }; mv.info.boards.push({ k, s: Math.round(best.s), x: +x.toFixed(1), z: +z.toFixed(1) });
      });
      mv.draw = (k, a, b, bc) => {   // board k's row: line a (white or amber), line b in colour bc, then the LED dot grid over it
        const c = mv.cv, y = k * 128; c.fillStyle = '#050607'; c.fillRect(0, y, 256, 128);
        c.textAlign = 'center'; c.textBaseline = 'middle'; c.font = '900 50px Arial, sans-serif'; c.fillStyle = bc ? '#f4f4ee' : '#ffb21e'; c.fillText(a, 128, y + 38, 236);
        c.font = '900 44px Arial, sans-serif'; c.fillStyle = bc || '#ffb21e'; c.fillText(b, 128, y + 92, 236);
        c.fillStyle = 'rgba(0,0,0,0.5)'; for (let q = 0; q < 256; q += 4) c.fillRect(q, y, 1, 128); for (let q = 0; q < 128; q += 4) c.fillRect(0, y + q, 256, 1);
        c.fillStyle = '#1b1c1f'; c.fillRect(0, y, 256, 3); c.fillRect(0, y + 125, 256, 3); mv.tex.needsUpdate = true; };
      mv.bd.forEach((b, k) => { if (b) { b.key = 'i'; mv.draw(k, 'CP' + (k + 1), alts[k], null); } });
    } else {
      /* ---- the gravel road (the historic race): a water truck and road graders parked at pull-offs, the truck spraying the verge; another truck
         driving slowly down the road while the course is closed before the start (the flyover: 160-460 m past the start line); the dust hanging over the switchbacks ---- */
      // the period tanker lorry (~8.4 m): a yellow cab, a grey tank, the spray bar at the back
      const wt = new GB(), YC = [0.92, 0.66, 0.1], TY = [0.07, 0.07, 0.08], HUB = [0.5, 0.5, 0.52], DK = [0.16, 0.16, 0.17], TK = [0.68, 0.7, 0.72], GL = [0.14, 0.18, 0.24];
      for (const x of [2.7, -1.5, -2.8]) for (const z of [-0.95, 0.95]) wheel(wt, x, 0.5, z, 0.5, 0.36, TY, HUB);
      box(wt, -0.3, 0.62, 0, 7.6, 0.32, 1.0, 0, DK);
      box(wt, 3.1, 0.82, 0, 1.7, 1.1, 2.3, 0, YC); box(wt, 2.95, 1.92, 0, 1.4, 0.82, 2.2, 0, GL, YC); box(wt, 2.95, 2.74, 0, 1.45, 0.12, 2.25, 0, YC);
      box(wt, 4.02, 0.72, 0, 0.12, 0.72, 2.0, 0, [0.62, 0.62, 0.6]); box(wt, 4.0, 0.5, 0, 0.2, 0.2, 2.35, 0, [0.3, 0.3, 0.3]);
      tank(wt, -3.7, 1.95, 1.95, 1.0, TK, [0.58, 0.6, 0.62]); for (const x of [-2.6, -0.6, 1.4]) box(wt, x, 0.88, 0, 0.14, 2.12, 2.06, 0, [0.3, 0.31, 0.32]);
      box(wt, -0.85, 2.9, 0, 0.7, 0.18, 0.7, 0, [0.5, 0.52, 0.54]);   // (the filler hatch)
      for (const x of [-2.15, 2.7]) box(wt, x, 1.0, 0, 1.5, 0.12, 2.3, 0, DK);   // (mudguards)
      box(wt, -3.95, 0.55, 0, 0.14, 0.14, 2.5, 0, [0.25, 0.25, 0.26]);   // (the spray bar)
      // the motor grader (~8.6 m): a long yellow frame from the cab over the tandem to the front axle, the blade under its middle
      const gr = new GB(), GY = [0.93, 0.7, 0.08];
      for (const x of [-3.1, -1.8]) for (const z of [-1.0, 1.0]) wheel(gr, x, 0.62, z, 0.62, 0.42, TY, HUB);
      for (const z of [-0.95, 0.95]) wheel(gr, 3.6, 0.62, z, 0.62, 0.4, TY, HUB);
      box(gr, -2.75, 0.9, 0, 1.9, 1.15, 1.6, 0, GY); box(gr, -1.25, 1.1, 0, 1.3, 0.9, 1.7, 0, GY); box(gr, -1.25, 2.0, 0, 1.2, 1.15, 1.6, 0, GL, GY); box(gr, -1.25, 3.15, 0, 1.6, 0.12, 1.9, 0, GY);
      box(gr, 1.2, 1.55, 0, 4.9, 0.45, 0.5, 0, GY); box(gr, 3.6, 1.0, 0, 0.5, 0.75, 1.6, 0, GY); box(gr, -3.65, 0.9, 0, 0.3, 0.6, 1.4, 0, DK);
      box(gr, 0.5, 0.08, 0, 0.3, 0.62, 3.7, 0.38, [0.36, 0.36, 0.38]); box(gr, 0.5, 0.65, 0, 0.8, 0.9, 0.2, 0, DK);   // (the blade on its ring)
      // pull-offs: a level spot a little beyond the barrier, above the treeline (no tree stands there), off the crowded places (the hairpins, the W's, the ridge, the checkpoints)
      const busy = (s) => s < sStart + 150 || s > sFin - 120 || T.cpS.some(c => Math.abs(s - c) < 60) || (s > sStart + 2600 && s < sStart + 3460) || (s > sStart + 3680 && s < sStart + 4480) || T.corners.some(c => c.sev >= 3 && Math.abs(s - (c.i0 + c.i1) / 2 * T.ds) < 40);
      const fit = (x, z, rot, L, W, hy) => { const c = Math.cos(rot), s = Math.sin(rot); let lo = 1e9, hi = -1e9;
        for (const a of [-0.5, -0.25, 0, 0.25, 0.5]) for (const b of [-0.5, 0, 0.5]) { const px = x + c * a * L - s * b * W, pz = z + s * a * L + c * b * W;
          if (pkNear(px, pz).dd < 1.5 || K.excluded(px, pz)) return null; const h = gy(px, pz); if (h < pkTreeline(px, pz) + 8) return null; lo = Math.min(lo, h); hi = Math.max(hi, h); }
        return hi - lo < 0.8 && Math.abs(hi - hy) < 3.5 ? [lo, hi] : null; };
      const pull = (s0, s1, L, W) => { let b = null, bo = 1e9;   // (the one nearest the road: in view)
        for (let s = s0; s < s1; s += 4) { if (busy(s)) continue; const q = crAt(s); if (!q) continue;
          for (const side of [1, -1]) for (const e of [0.4, 1.4, 2.6]) { const ob = (side > 0 ? q.br : q.bl) + 1.5 + e + W / 2; if (ob >= bo) continue;
            const o = side * ob, x = q.px + q.nx * o, z = q.pz + q.nz * o, rot = Math.atan2(q.tz, q.tx), f = fit(x, z, rot, L, W, q.hy);
            if (f) { bo = ob; b = { x, z, rot, y: (f[0] + f[1]) / 2 - 0.12, s, side, nx: q.nx * side, nz: q.nz * side }; } } }
        return b; };
      const park = (src, p, flip, L) => { if (!p) return; const rot = p.rot + (flip ? PI : 0), c = Math.cos(rot), s = Math.sin(rot); stamp(src, scen.get(p.x, p.z), p.x, p.y, p.z, rot); excl.push({ x: p.x, z: p.z, r: L / 2 + 1 }); mv.info.parked.push({ s: Math.round(p.s), x: +p.x.toFixed(1), z: +p.z.toFixed(1) }); return [c, s]; };
      const pw = pull(sStart + 1900, sStart + 2600, 9, 3) || pull(sStart + 4480, sStart + 5300, 9, 3), g1 = pull(sStart + 3460, sStart + 3680, 9, 3.8) || pull(sStart + 4480, sStart + 5000, 9, 3.8), g2 = pull(sStart + 5000, sFin - 150, 9, 3.8);
      const wd = park(wt, pw, false, 9); park(gr, g1, true, 9); park(gr, g2, false, 9);
      // the moving truck (its own mesh; shown only while the car waits on the grid): down the road from 460 m to 160 m past the start, 2.5 m/s
      const tm = new THREE.Mesh(wt.geometry(), new THREE.MeshLambertMaterial({ vertexColors: true })); tm.name = 'pkWaterTruck'; tm.visible = false; tm.castShadow = true; tm.matrixAutoUpdate = false; root.add(tm);
      // spray (two emitters: the parked truck's bar onto the verge, the moving one's across the road behind it) and the dust over the switchbacks: one Points
      const NS = 80, ND = 160, np = NS * 2 + ND, pp = new Float32Array(np * 3), pk = new Float32Array(np * 4), R = rng(9661);
      for (let k = 0; k < NS * 2; k++) { pk[k * 4] = k < NS ? 0 : 1; pk[k * 4 + 1] = R(); pk[k * 4 + 2] = R() * 2 - 1; pk[k * 4 + 3] = R(); }
      for (let k = NS * 2; k < np; k++) { pk[k * 4] = 2; pk[k * 4 + 1] = -1e6; pk[k * 4 + 2] = R(); pk[k * 4 + 3] = R(); }
      const pg = new THREE.BufferGeometry(); pg.setAttribute('position', new THREE.BufferAttribute(pp, 3)); pg.setAttribute('aK', new THREE.BufferAttribute(pk, 4)); pg.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e5);
      const pU = { uT: { value: 0 }, uS: { value: 400 }, uL: { value: 1 }, uE: { value: new THREE.Vector2() }, uN0: { value: new THREE.Vector4() }, uD0: { value: new THREE.Vector4() }, uN1: { value: new THREE.Vector4() }, uD1: { value: new THREE.Vector4() }, uW: { value: new THREE.Vector2(Math.cos(2.2), Math.sin(2.2)) } };
      const pm = ptsMat('uniform float uT, uS, uL; uniform vec2 uE, uW; uniform vec4 uN0, uD0, uN1, uD1; attribute vec4 aK; varying vec4 vC; varying float vFd, vK;\n' +
        'void main() { vec3 p; float sz, a; vec3 col; vK = aK.x;\n' +
        '  if (aK.x < 1.5) { bool e1 = aK.x > 0.5; vec4 N = e1 ? uN1 : uN0, D = e1 ? uD1 : uD0;\n' +   // spray: N the bar's middle (w: on), D.xz out of the bar, D.w its half length; the bar runs across D
        '    float life = 1.0, u = fract(uT / life + aK.y), age = u * life; vec2 ac = vec2(-D.z, D.x);\n' +
        '    p = N.xyz + vec3(ac.x, 0.0, ac.y) * aK.z * D.w + vec3(D.x, 0.0, D.z) * age * (3.4 + 2.6 * aK.w) + vec3(0.0, age * (1.2 + 0.8 * aK.w) - 4.9 * age * age * 0.55, 0.0);\n' +
        '    sz = 0.16 + 0.75 * u; a = N.w * 0.6 * smoothstep(0.0, 0.08, u) * (1.0 - u) * step(N.y - 0.7, p.y); col = vec3(0.86, 0.9, 0.95) * uL;\n' +
        '  } else {\n' +   // the dust: a puff left where the car went by (aK.y: when), growing, rising a little and drifting for ~22 s
        '    float age = uT - aK.y, u = clamp(age / 22.0, 0.0, 1.0);\n' +
        '    p = position + vec3(uW.x, 0.0, uW.y) * age * (0.45 + 0.3 * aK.z) + vec3(sin(age * 0.21 + aK.z * 6.3), 0.0, cos(age * 0.17 + aK.w * 6.3)) * 1.5 * u; p.y += 2.6 * sqrt(u);\n' +
        '    sz = (4.5 + 3.0 * aK.w) * (0.55 + 1.3 * sqrt(u)); a = (age > 0.0 && age < 22.0 ? 1.0 : 0.0) * 0.2 * smoothstep(0.0, 1.5, age) * (1.0 - smoothstep(10.0, 22.0, age)); col = vec3(0.86, 0.77, 0.63) * uL;\n' +
        '  }\n' +
        '  vec4 mv = modelViewMatrix * vec4(p, 1.0); vFd = -mv.z; a *= smoothstep(3.0, 9.0, vFd); vC = vec4(col, a);\n' +
        '  gl_PointSize = a > 0.003 ? clamp(sz * uS / max(1.0, vFd), 1.5, 220.0) : 0.0; gl_Position = projectionMatrix * mv; }',
        'uniform vec3 fogColor; uniform float fogNear, fogFar; varying vec4 vC; varying float vFd, vK;\n' +
        'void main() { vec2 d = gl_PointCoord - 0.5; float r = dot(d, d) * 4.0; if (r > 1.0) discard; float a = vK > 1.5 ? (1.0 - r) * (1.0 - r) * (1.0 - r) : smoothstep(1.0, 0.3, r);\n' +
        '  gl_FragColor = vec4(mix(vC.rgb, fogColor, smoothstep(fogNear, fogFar, vFd)), vC.a * a); }', pU);
      const pts = new THREE.Points(pg, pm); pts.frustumCulled = false; pts.renderOrder = 7; pts.matrixAutoUpdate = false; pts.name = 'pkSpray'; root.add(pts);
      const U = pm.uniforms;
      pts.onBeforeRender = (r, sc, cam) => { U.uS.value = r.domElement.height * cam.projectionMatrix.elements[5] / 2; const f = sc.fog ? sc.fog.color : null; U.uL.value = f ? clamp((f.r * 0.3 + f.g * 0.55 + f.b * 0.15) * 1.35, 0.14, 1) : 1; };
      if (pw && wd) { const bx = pw.x - wd[0] * 3.95, bz = pw.z - wd[1] * 3.95; U.uN0.value.set(bx + pw.nx * 0.6, pw.y + 0.6, bz + pw.nz * 0.6, 1); U.uD0.value.set(pw.nx * 0.8 - wd[0] * 0.6, 0, pw.nz * 0.8 - wd[1] * 0.6, 1.2); }   // (out to the verge and back)
      // the switchbacks: the W's and every hairpin (+- 45 m)
      const zs = [[sStart + 2880, sStart + 3440]]; for (const c of T.corners) if (c.sev >= 3) { const sm = (c.i0 + c.i1) / 2 * T.ds; zs.push([sm - 45, sm + 45]); }
      Object.assign(mv, { tm, pts, U, pg, pp, pk, NS, ND, dk: 0, zs, lx: null, lz: 0, tw: new THREE.Matrix4(), tq: new THREE.Quaternion(), te: new THREE.Euler(0, 0, 0, 'YXZ'), tv: new THREE.Vector3(), t1: new THREE.Vector3(1, 1, 1) });
    }
    reChunk();
    out.pkMovInfo = mv.info;   // (where things went: the screenshot tools)
    out.dyn.pkMov = mv;
  }
  function pkMovingUpdate(mv, t, car) {
    const cj = !!car && mv.cx != null && (car.x - mv.cx) ** 2 + (car.z - mv.cz) ** 2 > 1600; if (car) { mv.cx = car.x; mv.cz = car.z; }   // (the car jumped: a rescue, a restart, the replay's seek)
    const dt = mv.t == null ? 0 : clamp(t - mv.t, 0, 0.25), jump = cj || mv.t == null || t < mv.t || t - mv.t > 1.5; mv.t = t;
    const s = car && car.q ? car.q.s : -1e9, gy = pkGround;
    if (!mv.mk) {
      // the split boards: for ~8 s after the car passed its checkpoint (and while it is not 450 m on), its time there and the difference to the class best (game.js: mv.best)
      for (let k = 0; k < mv.bd.length; k++) { const b = mv.bd[k]; if (!b) continue;
        const sp = car && car.splits ? car.splits[k] : NaN, on = car && sp >= 0 && s >= T.cpS[k] && s < T.cpS[k] + 450;
        if (!on) b.t0 = -1; else if (b.t0 < 0 || b.t0 > t) b.t0 = t;
        const show = on && t - b.t0 < 8, bs = mv.best && mv.best[k] > 0 ? mv.best[k] : NaN, d = sp - bs, key = show ? 's' + sp + '|' + bs : 'i';
        if (key === b.key) continue; b.key = key;
        if (!show) { mv.draw(k, 'CP' + (k + 1), mv.alts[k], null); continue; }
        const m = Math.floor(sp / 60), tt = m + ':' + (sp - m * 60).toFixed(2).padStart(5, '0');
        mv.draw(k, 'CP' + (k + 1) + ' ' + tt, isFinite(d) ? (d < 0 ? '−' : '+') + Math.abs(d).toFixed(2) : '–', isFinite(d) ? (d < 0 ? '#3cf36c' : '#ff4a3a') : '#f4f4ee');
      }
      return;
    }
    // gravel: the parked truck sprays (a few seconds on, a few off), the moving one only before the start
    const U = mv.U; U.uT.value = t;
    U.uN0.value.w = U.uD0.value.w > 0 && Math.sin(t * 0.35) > -0.55 ? 1 : 0;
    const pre = !!car && s < T.startS + 2 && car.locked !== false && Math.hypot(car.vx || 0, car.vz || 0) < 1 && !(car.cp > 0);   // (on the grid before the green light: the flyover, the intro)
    if (pre) { const sm = T.startS + 160 + (300 - (t * 2.5) % 300), q = crAt(sm); if (q) {
      const fx = -q.tx, fz = -q.tz, o = 2.6, x = q.px + q.nx * o, z = q.pz + q.nz * o, ya = Math.atan2(fz, fx), qa = crAt(sm + 3), qb = crAt(sm - 3), pit = qa && qb ? Math.atan2(qa.hy - qb.hy, 6) : 0;
      mv.te.set(0, -ya, -pit); mv.tq.setFromEuler(mv.te); mv.tw.compose(mv.tv.set(x, q.hy + 0.02, z), mv.tq, mv.t1); mv.tm.matrix.copy(mv.tw); mv.tm.matrixWorldNeedsUpdate = true;
      U.uN1.value.set(x - fx * 4.0, q.hy + 0.55, z - fz * 4.0, 1); U.uD1.value.set(-fx * 0.7, 0, -fz * 0.7, 1.5); } }
    mv.tm.visible = pre; if (!pre) U.uN1.value.w = 0;
    if (!car) { mv.tm.matrix.identity(); mv.tm.matrixWorldNeedsUpdate = true; return; }   // (no car: the moving truck put away, so the world's fingerprint does not depend on the last view)
    // the dust over the switchbacks: a puff every 5 m the car drives through one fast on the dry road (not in the rain, not in winter, not in a flurry)
    if (!car) return;
    const dx = car.x - mv.lx, dz = car.z - mv.lz, d2 = mv.lx == null ? 1e9 : dx * dx + dz * dz;
    if (d2 > 900) { mv.lx = car.x; mv.lz = car.z; return; }
    if (d2 < 25) return;
    mv.lx = car.x; mv.lz = car.z;
    const E = mv.wx && mv.wx.env || {}, dry = !(E.r > 0.02) && !E.win && !(mv.wx && mv.wx.fl > 0.1), spd = Math.hypot(car.vx || 0, car.vz || 0);
    if (!dry || spd < 7 || !mv.zs.some(z => s > z[0] && s < z[1])) return;
    const k = mv.NS * 2 + (mv.dk++ % mv.ND), j = (k * 0.618) % 1;
    mv.pp[k * 3] = car.x + (j - 0.5) * 3; mv.pp[k * 3 + 1] = (car.roadY || car.y || 0) + 0.6; mv.pp[k * 3 + 2] = car.z + (((k * 0.414) % 1) - 0.5) * 3; mv.pk[k * 4 + 1] = t;
    mv.pg.attributes.position.needsUpdate = true; mv.pg.attributes.aK.needsUpdate = true;
  }

  /* ---- Realizem G: the plants and the ground in the hues measured along the real road (docs/realizem/paket-g.md, docs/proge/pikes.md) ----
     ESA WorldCover 2021 (10 m) and Sentinel-2 L2A (summer median) in the band 8–60 m either side of the real Pikes Peak Highway (OSM, 19.2 km
     from the toll gate to the summit, tools/pikes/meri.py → tools/pikes/cover.json): trees 49.0 %, grass 24.5 %, bare 24.3 %, moss 1.7 %,
     built 0.4 %. The game's road is the real one scaled to 6.3 km (js/geo.js), so there is no cell-to-cell match with the game's ground:
     the shares and the colours count for the whole road. Only the hue moves (World.rastje.MOC), the brightness stays; the rock, gravel,
     scree and snow keep their own colours. Still no draw call and no vertex more; the physics does not see colours. */
  const PKV1 = [1, 1, 1];
  let PKVG = null, PKLT = null;   // the ground's plants' multiplier, the needles' and leaves' (null: the game's own colours)
  const pkLT = (c) => PKLT ? [c[0] * PKLT[0], c[1] * PKLT[1], c[2] * PKLT[2]] : c;
  function pkRastje(def) {   // called in buildPikes once the flat pads are set: the multipliers for this build (none on a track that is not measured)
    PKVG = PKLT = null;
    const W = World.rastje; if (!W || !W.MERITVE) return null;
    for (const id of ['pikes', 'pikesg']) if (!W.MERITVE[id]) W.MERITVE[id] = { podnebje: 'Dfc', lat: 38.9138597, lon: -105.0367843,
      delez: { drevesa: 0.490, trava: 0.245, pozidano: 0.004 }, barva: { drevesa: 0x4b493e, trava: 0x7b6b5e, pozidano: 0x74675a },
      drevesa: ['smreka', 'duglazija', 'bor', 'trepetlika', 'dolgoživi bor'] };
    if (!W.aktivna(def)) return null;
    const G = PK.G, L = PKT * PKC, h0 = G.h.slice(), d0 = G.dd.slice();   // (the height cache as it was: the build asks its heights in its own order, as before)
    PKVG = W.tla(def, { lc: (x, z) => pkGround(x, z) > pkTreeline(x, z) ? 0 : 1, dist: (x, z) => pkTG(PK.td, x, z),
      gcol: (x, z) => pkCol(x, z, pkGround(x, z), 1, 99, true).slice(), x0: G.x0, z0: G.z0, x1: G.x0 + G.ntx * L, z1: G.z0 + G.ntz * L });
    G.h.set(h0); G.dd.set(d0);
    const t = W.MERITVE[def.id].barva.drevesa, pc = [[0.09, 0.2, 0.11], [0.11, 0.24, 0.12], [0.08, 0.18, 0.1], [0.13, 0.26, 0.14], [0.1, 0.22, 0.14]];
    PKLT = W.mnozilnik([0, 1, 2].map(k => pc.reduce((a, c) => a + c[k], 0) / pc.length), [(t >> 16 & 255) / 255, (t >> 8 & 255) / 255, (t & 255) / 255], W.MOC);
    return { moc: W.MOC, tla: PKVG, drevesa: PKLT };
  }
  function* buildPikes(scene, tex, opts) {
    let R = rng(7311); const N = T.N, w = T.w, dens = opts.density || 1;
    const root = new THREE.Group(); scene.add(root);
    const out = { root, dyn: {}, groundH: pkGround, camFloor: pkGround, props: [], farClip: true, ownTex: [] };   // (farClip: nothing past the fog is drawn; it is all fog colour there anyway)
    pkPrep();
    yield;
    const P = PK, iE = N - 1, sStart = T.startS, sFin = T.finishS;
    // the hill without a rail (the user, 24. 12. 2026: where there is a hill no rail is needed, the car drives up into it; docs/proge/pikes.md, »Ograje
    // v teren«): def.hillAt names the stretches, tools/pikes-hribi.mjs writes def.hills from the ground behind the line (Track.hill: no wall there)
    const HW = T.def.hillAt ? [new Uint8Array(N), new Uint8Array(N)] : null;   // (per side: 1 inside a named stretch)
    if (HW) for (const [a, b, sd] of T.def.hillAt) for (let i = T.idx(sStart + a); i <= T.idx(sStart + b); i++) HW[sd > 0 ? 1 : 0][i] = 1;
    const hOn = out.pkHill = (i, side) => { const si = side > 0 ? 1 : 0; return !!(HW && T.hill && HW[si][i] && T.hill.on[si][i]); };
    PKOUT = out; PKKOS = []; PKCLR = HW ? (x, z) => { const q = pkNear(x, z), dd = q.dd, i = q.i, sd = q.lat > 0 ? 1 : -1; return i >= 0 && dd < PKCLR_R && (hOn(i, sd) || hOn(Math.max(0, i - 2), sd) || hOn(Math.min(N - 1, i + 2), sd)); } : null;
    // flat ground: the paddock below the start, the car park at the summit (behind the road's end), the summit house's plot
    P.pads.push({ x: T.px[0] - T.tx[0] * 18, z: T.pz[0] - T.tz[0] * 18, r: 30, h: T.hy[0] - 0.3 });
    const padE = { x: T.px[iE] + T.tx[iE] * 30, z: T.pz[iE] + T.tz[iE] * 30, r: 28, b: 36, h: T.hy[iE] - 0.3 }; P.pads.push(padE);
    // the summit house, left of the road after the line (hd, tx, tz, nx, nz: its own frame, +n towards the road; k: its size)
    const padH = (() => { const i = T.idx(sFin + 44), lat = -(T.bl[i] + 4 + 7.5); return { i, k: 1, hd: T.hd[i], tx: T.tx[i], tz: T.tz[i], nx: T.nx[i], nz: T.nz[i], x: T.px[i] + T.nx[i] * lat, z: T.pz[i] + T.nz[i] * lat, r: 19, h: T.hy[i] - 0.3 }; })(); P.pads.push(padH);
    // the asphalt road: the Summit Visitor Center where OpenStreetMap has it (way 449246543): right of the road, its front 24 m from the axis, its middle 82 m past the line (metres along the
    // road's heading at the line and to its right; the footprint is ~76 x 49 m); the level ground on the left stays, the car park's loop (way 1449906435) runs there; and level ground under
    // the cog railway's station at the edge of the summit (ways 1013894005 and the two tracks beside it)
    const osmV = (() => { const i = T.idx(sFin); return (a, b) => [T.px[i] + T.tx[i] * a + T.nx[i] * b, T.pz[i] + T.tz[i] * a + T.nz[i] * b]; })();
    if (T.def.id === 'pikes') { const i = T.idx(sFin), [x, z] = osmV(82, 32), [cx, cz] = osmV(158, -20.5), h = T.hy[T.idx(sFin + 50)] - 0.3;
      Object.assign(padH, { i, k: 1.5, hd: T.hd[i] + Math.PI, tx: -T.tx[i], tz: -T.tz[i], nx: -T.nx[i], nz: -T.nz[i] }); P.pads[P.pads.length - 1] = { x: padH.x, z: padH.z, r: 19, h: padH.h };
      Object.assign(padH, { x, z, r: 22, h }); P.pads.push(padH, { x: cx, z: cz, r: 15, b: 14, h: T.hy[iE] - 0.3 }); }
    const rastje = pkRastje(T.def);   // (Realizem G: after the flat pads, before any ground colour or height is asked)
    out.bounds = { minX: P.bx0 - 170, maxX: P.bx1 + 170, minZ: P.bz0 - 170, maxZ: P.bz1 + 170 };
    const matV = new THREE.MeshLambertMaterial({ vertexColors: true }); out.matV = matV;
    const excl = [];   // tree exclusion circles (landmarks, crowds)
    // excluded: is (x, z) in any circle? The circles by 16 m cells (each in every cell its box touches, a cell more around), added as they come: only the circles near are tested, the same answer
    const EXC = 16, exG = new Map(), exK = (i, j) => (i + 32768) * 65536 + (j + 32768); let exN = 0;
    const excluded = (x, z) => {
      for (; exN < excl.length; exN++) { const e = excl[exN], i0 = Math.floor((e.x - e.r) / EXC) - 1, i1 = Math.floor((e.x + e.r) / EXC) + 1, j0 = Math.floor((e.z - e.r) / EXC) - 1, j1 = Math.floor((e.z + e.r) / EXC) + 1;
        for (let i = i0; i <= i1; i++) for (let j = j0; j <= j1; j++) { const k = exK(i, j); let L = exG.get(k); if (!L) exG.set(k, L = []); L.push(e); } }
      const L = exG.get(exK(Math.floor(x / EXC), Math.floor(z / EXC))); if (!L) return false;
      for (let k = 0; k < L.length; k++) { const e = L[k], dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };

    /* ---- terrain tiles (their meshes are made at the end: the verge and the far scenery that casts no shadow are merged into them, no draw calls of their own) ---- */
    let nFar = 0;   // coarse outer tiles
    const tMat = pkGroundMat();   // terrain tiles (and the verge in them)
    const tiles = [], flat = new Map();   // [ti, tj, st] of every tile; per tile: [textured GB (the verge), plain GB (far scenery)]
    const flatAt = (x, z) => { const G = P.G, L = PKT * PKC, k = clamp(Math.floor((z - G.z0) / L), 0, G.ntz - 1) * G.ntx + clamp(Math.floor((x - G.x0) / L), 0, G.ntx - 1); let f = flat.get(k); if (!f) flat.set(k, f = [new GB(true), new GB()]); return f; };
    const noShadow = (x, z) => flatAt(x, z)[1];   // a GB for scenery that casts no shadow (drawn in the ground's material, which casts none: colours as in matV)
    {
      const G = P.G, grp = new THREE.Group(); root.add(grp); out.ground = grp;
      for (let tj = 0; tj < G.ntz; tj++) for (let ti = 0; ti < G.ntx; ti++) {
        const on = pkTileOn(ti, tj); if (!on) continue; if (on !== 2) G.on[tj * G.ntx + ti] = 1; else nFar++;   // (G.on: the full tiles, which get the forest)
        const st = on === 1 ? 1 : 2; G.st[tj * G.ntx + ti] = st; tiles.push([ti, tj, st]);
      }
      // the reservoir far below in the valley
      const L = P.lk, wg = new THREE.CircleGeometry(1, 40); wg.rotateX(-Math.PI / 2); wg.scale(L.rx * 1.04, 1, L.rz * 1.04); wg.translate(L.x, L.y, L.z);
      const uvw = wg.attributes.uv; for (let k = 0; k < uvw.count; k++) uvw.setXY(k, uvw.getX(k) * L.rx / 12, uvw.getY(k) * L.rz / 12);
      const lake = new THREE.Mesh(wg, waterMat(tex, { color: 0x3a7fc0, len: 2, refl: 0.45, land: 0.5 })); lake.receiveShadow = true; lake.matrixAutoUpdate = false; lake.updateMatrix(); root.add(lake); out.dyn.water = tex.water;
    }
    yield;

    /* ---- road: asphalt with its paint (double yellow centre line, white edge lines, the checkpoints' lines) in one mesh, a strip of gravel, then the verge
       (ground-coloured, in the terrain tiles) out to the barriers (150 m chunks, culled) ---- */
    const Pt = (i, o, y) => [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o];
    // draping thin layers exactly onto a triangulated surface: a convex polygon of points [x, z, lift, r, g, b(, u, v)] is cut at one of the surface's triangles A ([x, y, z] x 3;
    // Sutherland-Hodgman in x-z, the rest interpolated along) and each piece laid on A's plane (or hAt(x, z)) + its lift; returns the vertices added
    const planeY = (A, x, z, any) => {   // the height of triangle A's plane at (x, z); null outside it (unless any)
      const d = (A[1][2] - A[2][2]) * (A[0][0] - A[2][0]) + (A[2][0] - A[1][0]) * (A[0][2] - A[2][2]); if (!d) return null;
      const l1 = ((A[1][2] - A[2][2]) * (x - A[2][0]) + (A[2][0] - A[1][0]) * (z - A[2][2])) / d, l2 = ((A[2][2] - A[0][2]) * (x - A[2][0]) + (A[0][0] - A[2][0]) * (z - A[2][2])) / d, l3 = 1 - l1 - l2;
      return any || (l1 > -1e-4 && l2 > -1e-4 && l3 > -1e-4) ? l1 * A[0][1] + l2 * A[1][1] + l3 * A[2][1] : null;
    };
    const drape = (g, poly, A, hAt) => {
      const sg = Math.sign((A[1][0] - A[0][0]) * (A[2][2] - A[0][2]) - (A[1][2] - A[0][2]) * (A[2][0] - A[0][0])); if (!sg) return 0;
      for (let e = 0; e < 3 && poly.length > 2; e++) { const pa = A[e], pb = A[(e + 1) % 3], ex = pb[0] - pa[0], ez = pb[2] - pa[2], side = (p) => sg * (ex * (p[1] - pa[2]) - ez * (p[0] - pa[0])), np = [];
        for (let k = 0; k < poly.length; k++) { const p = poly[k], q = poly[(k + 1) % poly.length], dp = side(p), dq = side(q);
          if (dp >= 0) np.push(p); if ((dp >= 0) !== (dq >= 0)) { const t = dp / (dp - dq); np.push(p.map((v, m) => v + (q[m] - v) * t)); } }
        poly = np.filter((p, k) => { const q = np[(k + 1) % np.length]; return Math.abs(p[0] - q[0]) + Math.abs(p[1] - q[1]) > 1e-5; }); }
      if (poly.length < 3) return 0;
      let ar = 0; for (let k = 1; k + 1 < poly.length; k++) ar += Math.abs((poly[k][0] - poly[0][0]) * (poly[k + 1][1] - poly[0][1]) - (poly[k][1] - poly[0][1]) * (poly[k + 1][0] - poly[0][0]));
      if (ar < 2e-5) return 0;
      const pts = poly.map(p => [p[0], (hAt ? hAt(p[0], p[1]) : planeY(A, p[0], p[1], 1)) + p[2], p[1]]), cs = poly.map(p => [p[3], p[4], p[5]]), us = poly[0].length > 6 ? poly.map(p => [p[6], p[7]]) : null, dn = [pts[0][0], pts[0][1] - 5, pts[0][2]];
      for (let k = 1; k + 1 < pts.length; k++) g.triO(pts[0], pts[k], pts[k + 1], cs[0], dn, cs[k], cs[k + 1], us && us[0], us && us[k], us && us[k + 1]);
      return (pts.length - 2) * 3;
    };
    const aMat = new THREE.MeshLambertMaterial({ map: tex.asphalt, vertexColors: true }), aNiz = PK_NIZ; out.asphaltMat = aMat;
    aMat.onBeforeCompile = (sh) => {   // the paint (attribute paint = 1) takes its vertex colour only, without the asphalt's grain (faded paint 0.5-1: some grain; patches 0.02, asphalt 0);
      // from the raw uv (lateral offset (o + w) / 8, s / 8; the vertex shader is highp): the asphalt polished lighter in the wheel tracks of each lane (the wear varying along the road), a darker edge outside the white line
      sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float paint;\nvarying float vPaint;\nvarying vec2 vRd;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPaint = paint;\n' +
        'float pkS = uv.y * 8.0;\nvRd = vec2( uv.x * 8.0 - 7.0, clamp( 0.45 + 0.35 * sin( pkS * 0.0213 + 1.3 ) + 0.3 * sin( pkS * 0.0571 + 0.4 ), 0.0, 1.0 ) );');
      sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vPaint;\nvarying vec2 vRd;').replace('#include <map_fragment>',
        '#ifdef USE_MAP\n  vec4 texelColor = mapTexelToLinear( texture2D( map, vUv ) );\n  diffuseColor *= mix( texelColor, vec4( 1.0 ), vPaint );\n#endif\n' +
        'float pkO = abs( vRd.x ), pkT = exp( -pow( ( pkO - 2.6 ) * 1.9, 2.0 ) ) + exp( -pow( ( pkO - 4.4 ) * 1.9, 2.0 ) );\n' +
        'diffuseColor.rgb *= 1.0 + ( 1.0 - step( 0.01, vPaint ) ) * 0.24 * pkT * vRd.y - ( 1.0 - step( 0.03, vPaint ) ) * 0.42 * smoothstep( 6.73, 6.84, pkO );' + (!PK_REDKO ? '' : `
        { // (the paved Highway, demo 25. 12.) old mountain asphalt: uneven grey (the binder bled out, lighter where it is worn), a darker strip of drips along the middle of each lane, the patches weathered
          // to nearly its tone, and the granite gravel the melt water washes in over the ragged edge, thinning out towards the lane
          vec2 aP = vec2( vRd.x, vUv.y * 8.0 ); float aAs = 1.0 - step( 0.03, vPaint ), aPa = step( 0.01, vPaint ) * aAs;
          vec4 aN = texture2D( aRub, aP * vec2( 0.031, 0.011 ) + 0.13 ), aM = texture2D( aRub, aP * 0.093 ), aF = texture2D( aRub, aP * 0.41 );
          float aL = aN.b * 0.6 + aM.b * 0.4;
          diffuseColor.rgb *= mix( vec3( 1.0 ), mix( vec3( 0.97, 0.965, 0.96 ), vec3( 1.15, 1.135, 1.11 ), smoothstep( 0.3, 0.7, aL ) ) * ( 1.0 - 0.1 * exp( -pow( ( pkO - 3.5 ) * 2.2, 2.0 ) ) ), aAs );
          diffuseColor.rgb *= 1.0 + aPa * ( 0.3 + 0.35 * ( aM.b - 0.5 ) );
          float aG = smoothstep( 0.0, 0.5, ( pkO - 6.05 - 1.5 * ( 0.62 - aL ) ) * 0.75 + ( aF.g - 0.45 ) * 0.9 ) * smoothstep( 5.0, 6.4, pkO ) * ( 1.0 - 0.78 * step( 0.03, vPaint ) );
          diffuseColor.rgb = mix( diffuseColor.rgb, vec3( 0.47, 0.395, 0.345 ) * ( 0.55 + 0.75 * aF.r ) * ( 0.85 + 0.3 * aM.b ) / max( vColor, vec3( 0.05 ) ), aG * 0.85 );
          diffuseColor.rgb *= mix( 1.0, 1.0 / max( diffuse.g, 0.55 ), step( 0.03, vPaint ) );   // (krog 15: the wet road is darkened by the material's colour; the paint takes no water in and stays light)
        }`));
      if (PK_REDKO) { sh.uniforms.aRub = { value: pkRubTex() }; sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nuniform sampler2D aRub;'); if (aNiz) sh.fragmentShader = pkZamenjaj(sh.fragmentShader, pkNizkaC); }
    };
    aMat.customProgramCacheKey = PK_REDKO ? () => aNiz ? 'pkRoad11n' : 'pkRoad11' : () => 'pkRoad';
    const sMat = new THREE.MeshPhongMaterial({ map: tex.makadam, bumpMap: tex.makadamBump, bumpScale: 0.04, shininess: 5, specular: 0x14110d, vertexColors: true });
    // the historic gravel road (def.roadSurface 'makadam': 'pikesg', the Highway as it was until 2011): the same road mesh, in a material of its own: the gravel
    // picture (an own copy of the texture: the season code keeps it uncovered, like the asphalt, and the rain darkens it: userData.wear) half greyed, the pink of
    // the granite from the vertex colours; from the raw uv (lateral offset, s; the vertex shader is highp): two packed wheel ruts in each lane, smoother and
    // lighter (krog 18: dry packed fines; the loose, coarser grit between them and by the edges is darker), wandering a little; a windrow of loose stones along each edge; washboard ripples across the road in stretches. No paint but the checkpoints'
    const mk = T.def.roadSurface === 'makadam';
    let gMat = null;
    if (mk) {
      const gT = tex.makadam.clone(); gT.needsUpdate = true; out.ownTex.push(gT);
      gMat = new THREE.MeshPhongMaterial({ map: gT, bumpMap: tex.makadamBump, bumpScale: 0.05, shininess: 4, specular: 0x14110d, vertexColors: true }); gMat.userData.wear = true; const gNiz = PK_NIZ;
      gMat.onBeforeCompile = (sh) => {
        sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float paint;\nvarying float vPaint;\nvarying vec2 vRd;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvPaint = paint;\nvRd = vec2( uv.x * 8.0 - 7.0, uv.y * 8.0 );');
        sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vPaint;\nvarying vec2 vRd;').replace('#include <map_fragment>',
          '#ifdef USE_MAP\n  vec4 texelColor = mapTexelToLinear( texture2D( map, vUv ) );\n' +
          '  float pkL = dot( texelColor.rgb, vec3( 0.3, 0.59, 0.11 ) ), pkW = vRd.x + 0.35 * sin( vRd.y * 0.021 ) + 0.15 * sin( vRd.y * 0.093 + 1.1 ), pkA = abs( pkW );\n' +
          '  float pkR = ( exp( -pow( ( pkA - 1.65 ) * 1.7, 2.0 ) ) + exp( -pow( ( pkA - 3.5 ) * 1.7, 2.0 ) ) ) * ( 0.7 + 0.3 * sin( vRd.y * 0.047 + pkW * 0.3 ) * sin( vRd.y * 0.0171 + 2.0 ) ), pkB = smoothstep( 5.6, 6.6, abs( vRd.x ) );\n' +
          '  vec3 pkT = mix( mix( texelColor.rgb, vec3( pkL ), 0.78 ), vec3( pkL * 0.5 + 0.3 ), 0.7 * pkR );\n' +
          '  pkT = mix( pkT, pkT * pkT * 2.4, 0.4 * max( pkB, 1.0 - min( 1.0, pkR * 1.6 ) ) );\n' +
          '  float pkWb = clamp( 0.45 + 0.7 * sin( vRd.y * 0.031 + 1.7 ) * sin( vRd.y * 0.0113 + 0.4 ), 0.0, 1.0 );\n' +
          '  float pkF = 1.3 * ( 0.85 + 0.3 * pkR + 0.1 * pkB ) * ( 1.0 + 0.05 * pkWb * ( 1.0 - pkB ) * ( 1.0 - smoothstep( 0.12, 0.3, fwidth( vRd.y ) ) ) * sin( vRd.y * 8.98 + pkW * 0.5 + 1.6 * sin( vRd.y * 0.71 + pkW * 1.3 ) ) );\n' +   // (washboard: uneven, and gone before its ripples get thinner than the picture's rows)
          // the relief (js/makadam-relief.js) darkens and lightens the vertex colours by its slopes and leans the normals as well: together near-white bands beside a near-black middle. The colours' part is pressed together
          // here and the normals' part below; the pink of the granite's grit back in it (the shared road layer cools it)
          '  float pkVr = clamp( vColor.r / 0.88, 0.4, 1.7 ); pkF *= pow( pkVr, -0.8 * ( 1.0 - smoothstep( 7.0, 7.5, abs( vRd.x ) ) ) );\n' +
          '  diffuseColor.rgb *= mix( pkT * pkF * vec3( 1.075, 1.022, 0.945 ) * ( 1.0 + 0.14 * smoothstep( 6.6, 7.8, abs( vRd.x ) ) ), vec3( 1.0 ), vPaint );\n#endif\n')
          .replace('#include <normal_fragment_begin>', '#include <normal_fragment_begin>\nnormal = normalize( mix( normal, ( viewMatrix * vec4( 0.0, 1.0, 0.0, 0.0 ) ).xyz, 0.75 * ( 1.0 - vPaint ) ) );')
          // (the sunlit rim: the light above the dry grit's own is pressed together, so it keeps its grain and its pink and never burns out)
          .replace('#include <envmap_fragment>', '#include <envmap_fragment>\nfloat pkMx = max( outgoingLight.r, max( outgoingLight.g, outgoingLight.b ) ); if ( pkMx > 0.5 ) outgoingLight *= ( 0.5 + ( pkMx - 0.5 ) / ( 1.0 + 1.6 * ( pkMx - 0.5 ) ) ) / pkMx;');
        if (gNiz) sh.fragmentShader = pkZamenjaj(sh.fragmentShader, pkNizkaG);
      };
      gMat.customProgramCacheKey = () => gNiz ? 'pkGrav4n' : 'pkGrav4';
    }
    const addM = (g, mat, cast) => { if (g.empty) return null; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.castShadow = !!cast; m.matrixAutoUpdate = false; root.add(m); return m; };
    {
      const offs = [-w, -w * 0.5, 0, w * 0.5, w], tileL = 8;
      const shade = mk ? (i, o) => { const rl = (T.gl || T.rl)[i], k = 0.9 - 0.07 * Math.exp(-((o - rl) * (o - rl)) / 5.5); return [k, k * 0.918, k * 0.875]; }   // (the gravel: sandy pink granite, a hue the winter leaves uncovered; packed a little darker on the line)
        : (i, o) => { const rl = (T.gl || T.rl)[i]; let k = 0.84 - 0.15 * Math.exp(-((o - rl) * (o - rl)) / 5.5); if (Math.abs(o) > w * 0.9) k -= 0.03; return [k, k, k * 1.02]; };
      const yel = [0.98, 0.74, 0.1], wht = [0.95, 0.95, 0.92], gc = [0.92, 0.84, 0.78], sw = 0.9;
      const wuv = (p) => [p[0] / 10, -p[2] / 10];
      // verge cross-section per sample and side: [offset, height above the road] from the gravel strip out past the barrier, lifted onto the ground where the slope starts to rise
      P.vw = w + sw;
      const vp = [-1, 1].map(side => { const a = []; for (let i = 0; i < N; i++) { const bar = side > 0 ? T.br[i] : T.bl[i], y = T.hy[i], lift = (o, h) => { const q = side * o, g = pkGround(T.px[i] + T.nx[i] * q, T.pz[i] + T.nz[i] * q) + 0.05 - y; return [o, Math.max(h, g)]; };
        a.push([[w + sw, -0.02], lift(Math.max(w + sw + 0.6, bar - 2.5), -0.02 - 0.2 * (1 - 2.5 / Math.max(2.6, bar - w - sw))), lift(bar, -0.22), lift(bar + 1.4, -0.62)]); } return a; }); P.vp = vp;
      // verge colours per cross-section point = the ground's there (dusty near the road; the outer edge takes the terrain mesh's colour there, snow patches included, so no seam)
      const vc = [-1, 1].map((side, si) => { const a = []; for (let i = 0; i < N; i++) { const bar = side > 0 ? T.br[i] : T.bl[i];
        a.push(vp[si][i].map(([o, y], k) => { const x = T.px[i] + T.nx[i] * side * o, z = T.pz[i] + T.nz[i] * side * o, sl = k === 2 ? pkSlope(x, z) : 0; if (k === 3) return pkGCol(x, z); const c = pkCol(x, z, T.hy[i] + y, 1 / Math.sqrt(1 + sl * sl), Math.max(0, o - bar)).slice();
          if (k === 0) for (let q = 0; q < 3; q++) c[q] = lerp(c[q], [0.56, 0.45, 0.35][q], 0.35);   // (gravel dust spilt onto the verge's inner edge: a soft transition)
          return c; })); } return a; });
      // (the paved road) the verge's normals: smooth along and across it, the outer edge's the terrain's own, so its strips are not lit triangle by triangle beside the smooth ground
      const vN = !PK_REDKO ? null : [-1, 1].map((side, si) => { const a = [], W = (i, k) => { const q = vp[si][i][k]; return Pt(i, side * q[0], q[1]); };
        for (let i = 0; i < N; i++) { const i0 = Math.max(0, i - 2), i1 = Math.min(N - 1, i + 2); a.push([0, 1, 2, 3].map(k => {
          if (k === 3) { const q = W(i, 3), gx = pkGroundS(q[0] + 3, q[2]) - pkGroundS(q[0] - 3, q[2]), gz = pkGroundS(q[0], q[2] + 3) - pkGroundS(q[0], q[2] - 3), l = Math.hypot(gx, 6, gz); return [-gx / l, 6 / l, -gz / l]; }
          const A = W(i0, k), B = W(i1, k), C = W(i, Math.max(0, k - 1)), D = W(i, k + 1), u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]], v = [D[0] - C[0], D[1] - C[1], D[2] - C[2]];
          let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = (Math.hypot(n[0], n[1], n[2]) || 1) * (n[1] < 0 ? -1 : 1); return [n[0] / l, n[1] / l, n[2] / l]; })); } return a; });
      const RC = 75, cpI = T.cpS.map(s => T.idx(s));   // (samples per chunk; the checkpoints' samples)
      // a worn public road: dark fresh patches (pothole patches, trenches across a lane, strips along the edge) and black crack-seal lines (across the road,
      // along the centre joint and the wheel tracks) as thin quads just above the asphalt, in its chunk's mesh; faded paint in places and on the inside of the
      // tight bends (the cars cut them); own random stream
      const XR = rng(4471), XN = Math.ceil((N - 1) / RC), xP = [], xC = [], ruv = (s, o) => [(o + w) / tileL, s / tileL];
      for (let c = 0; c < XN; c++) { xP.push(new GB(true)); xC.push(new GB(true)); }
      const PF = (s, o, y) => { const f = clamp(s / T.ds, 0, N - 1.001), i = Math.floor(f), t = f - i, l = (a) => a[i] + (a[i + 1] - a[i]) * t; return [l(T.px) + l(T.nx) * o, l(T.hy) + y, l(T.pz) + l(T.nz) * o]; };
      const xAt = (s) => Math.min(XN - 1, Math.floor(clamp(s / T.ds, 0, N - 2) / RC)), keep = (s0, s1) => ![sStart, sFin].concat(T.cpS).some(q => s1 > q - 4 && s0 < q + 4);
      // a decal quad [s, o] x 4 (up-facing order) draped on the asphalt: cut at its triangles (the offs columns, the samples, each quad's a-c diagonal, as built below), lifted by y over them
      // (a flat quad between the samples' heights sank up to ~9 mm into the asphalt on the twisted cells of the tight graded bends)
      const aTri = (i, c, h) => { const j = i + 1, a = Pt(i, offs[c], 0.02), b = Pt(i, offs[c + 1], 0.02), d = Pt(j, offs[c + 1], 0.02), e = Pt(j, offs[c], 0.02); return h ? [a, d, e] : [a, b, d]; };
      const decal = (g, Q, col, y, uvs, tol) => { const V = Q.map(([s, o]) => PF(s, o, 0)), S = Q.map(q => q[0]), O = Q.map(q => q[1]), s0 = Math.min(...S), s1 = Math.max(...S), o0 = Math.min(...O), o1 = Math.max(...O);
        const i0 = clamp(Math.floor(s0 / T.ds) - 1, 0, N - 2), i1 = clamp(Math.floor(s1 / T.ds) + 1, 0, N - 2), U = uvs || Q.map(([s, o]) => ruv(s, o)), C = Array.isArray(col[0]) ? col : [col, col, col, col], poly = V.map((p, k) => [p[0], p[2], y, ...C[k], ...U[k]]), TT = [], tg = new GB(true); let nv = 0;   // (col: one colour or one per corner; returns the vertices added)
        for (let i = i0; i <= i1; i++) for (let c = 0; c < 4; c++) { if (offs[c + 1] < o0 - 0.3 || offs[c] > o1 + 0.3) continue; for (let h = 0; h < 2; h++) TT.push(aTri(i, c, h)); }
        for (const A of TT) nv += drape(tg, poly, A);
        // where the asphalt is flat enough (most of the road) the plain quad, its corners on the asphalt + y, stays within tol of that everywhere (checked at the corners of its own two
        // triangles' pieces, where the creases of both surfaces cross): 6 vertices instead of the pieces
        const aH = (x, z) => { for (const A of TT) { const h = planeY(A, x, z); if (h != null) return h; } return null; }, Pq = V.map(p => { const h = aH(p[0], p[2]); return h == null ? null : [p[0], h + y, p[2]]; });
        if (Pq.every(p => p)) { let ok = true;
          for (const [p, q, r] of [[0, 1, 2], [0, 2, 3]]) { const tq = new GB(true), A = [Pq[p], Pq[q], Pq[r]]; for (const B of TT) drape(tq, [poly[p], poly[q], poly[r]], B);
            for (let k = 0; k < tq.P.length && ok; k += 3) ok = planeY(A, tq.P[k], tq.P[k + 2], 1) >= tq.P[k + 1] - tol; }
          if (ok) { g.quadUp(Pq[0], Pq[1], Pq[2], Pq[3], C, U); return 6; } }
        g.P.push(...tg.P); g.N.push(...tg.N); g.C.push(...tg.C); g.U.push(...tg.U); return nv; };
      const patch = (s0, s1, o0, o1, col) => { if (!keep(s0, s1)) return; const g = xP[xAt(s0)], ss = [s0]; for (let s = (Math.floor(s0 / T.ds) + 1) * T.ds; s < s1 - 0.2; s += T.ds) ss.push(s); ss.push(s1);
        for (let k = 0; k + 1 < ss.length; k++) { const a = ss[k], b = ss[k + 1]; decal(g, [[a, o0], [a, o1], [b, o1], [b, o0]], col, 0.007, null, 0.001); } };
      const seal = [0.2, 0.2, 0.21], crack = (P, cw) => { if (!keep(P[0][0], P[P.length - 1][0])) return; const g = xC[xAt(P[0][0])];   // P: [s, o] points
        for (let k = 0; k + 1 < P.length; k++) { const [s0, o0] = P[k], [s1, o1] = P[k + 1], l = Math.hypot(s1 - s0, o1 - o0) || 1, ps = -(o1 - o0) / l * cw / 2, po = (s1 - s0) / l * cw / 2, e = 0.02 / l, a = s0 - (s1 - s0) * e, b = s1 + (s1 - s0) * e, oa = o0 - (o1 - o0) * e, ob = o1 + (o1 - o0) * e;
          decal(g, [[a - ps, oa - po], [a + ps, oa + po], [b + ps, ob + po], [b - ps, ob - po]], seal, 0.011, [ruv(a, oa - po), ruv(a, oa + po), ruv(b, ob + po), ruv(b, ob - po)], 0.001); } };
      if (mk) {   // the gravel: loose stones thrown out of the ruts, little heaps of them by the edges and on the crown (own random stream)
        const XS = rng(4481), sc = [[0.95, 0.86, 0.84], [0.62, 0.55, 0.53], [0.8, 0.66, 0.6], [0.5, 0.47, 0.47]];
        for (let s = 14; s < T.len - 14; s += 2.5 + XS() * 4) { if (!keep(s - 2, s + 2)) continue;
          const u = XS(), oc = u < 0.4 ? (XS() < 0.5 ? -1 : 1) * (5.6 + XS() * 1.1) : u < 0.65 ? (XS() - 0.5) * 1.2 : (XS() - 0.5) * 2 * (w - 0.6), n = 2 + Math.floor(XS() * 4);
          for (let k = 0; k < n; k++) { const sz = 0.07 + XS() * XS() * 0.2, s0 = s + (XS() - 0.5) * 1.6, o0 = clamp(oc + (XS() - 0.5) * 1.2, -w + 0.2, w - 0.2), c = sc[Math.floor(XS() * sc.length)], a = XS() * 1.5;
            const ca = Math.cos(a) * sz, sa = Math.sin(a) * sz * 0.8; decal(xP[xAt(s0)], [[s0 - ca, o0 - sa], [s0 + sa, o0 - ca], [s0 + ca, o0 + sa], [s0 - sa, o0 + ca]], c, 0.012, null, 0.002); } }
      } else {
      for (let s = 30 + XR() * 20; s < T.len - 40;) {   // patches (never overlapping)
        const r = XR(), sd = XR() < 0.5 ? -1 : 1, tone = 0.5 + XR() * 0.2, col = [tone, tone, tone * 1.04]; let L;
        if (r < 0.55) { L = 1.2 + XR() * 3; const W = 0.9 + XR() * 1.6, oc = 0.45 + W / 2 + XR() * (w - 1.3 - W); patch(s, s + L, sd * (oc - W / 2), sd * (oc + W / 2), col); }   // a pothole patch
        else if (r < 0.8) { L = 0.8 + XR() * 0.9; patch(s, s + L, sd * 0.36, sd * (w - 0.6), col); }   // a trench across the lane
        else { L = 8 + XR() * 22; const W = 0.8 + XR() * 1.0; patch(s, s + L, sd * (w - 0.56 - W), sd * (w - 0.56), col); }   // the edge repaired along the shoulder
        s += L + 14 + XR() * 50; }
      for (let s = 20 + XR() * 10; s < T.len - 20; s += 9 + XR() * 30) {   // cracks across (the whole road or one lane), a little wavy and skewed
        const full = XR() < 0.55, sd = XR() < 0.5 ? -1 : 1, oa = full || sd < 0 ? -(w - 0.35) : 0.3, ob = full || sd > 0 ? w - 0.35 : -0.3, n = Math.max(2, Math.round((ob - oa) / 0.6)), sk = (XR() - 0.5) * 0.6, P = []; let d = 0;
        for (let k = 0; k <= n; k++) { const o = oa + (ob - oa) * k / n; P.push([s + d + sk * o / w, o]); d += (XR() - 0.5) * 0.3; }
        crack(P, PK_REDKO ? 0.055 : 0.09); }
      for (let s = 15 + XR() * 30; s < T.len - 50; s += 20 + XR() * 55) {   // cracks along: the centre joint beside the yellow lines, the wheel tracks
        const L = 6 + XR() * 30, joint = XR() < 0.5, sd = XR() < 0.5 ? -1 : 1, P = []; let o = sd * (joint ? 0.42 + XR() * 0.15 : 1.6 + XR() * 3.8);
        for (let q = 0; q <= L; q += 1.1) { P.push([s + q, o]); o += (XR() - 0.5) * 0.16; if (joint) o = sd * clamp(o * sd, 0.36, 0.7); }
        crack(P, PK_REDKO ? 0.05 : 0.08); }
      }
      yield;   // (krog 6: the decals above, the road chunks below: in separate frames)
      const nF = valueNoise2(4473, 1), fade = [0, 1, 2, 3].map(q => { const a = new Float32Array(N), sd = q < 2 ? 0 : q === 2 ? -1 : 1;   // paint wear per line (the two yellow, the left and right white) and sample
        for (let i = 0; i < N; i++) a[i] = Math.min(0.45, 0.38 * sstep(0.52, 0.8, nF(i * T.ds / 45, q * 7.3)) + (sd ? 0.28 * sstep(1 / 70, 1 / 22, sd * T.k[i]) : 0)); return a; });   // (krog 15: rubbed thin, never gone: every line plain to see from the car)
      const fc = (c, f) => [lerp(c[0], 0.4, f), lerp(c[1], 0.4, f), lerp(c[2], 0.41, f)];
      const gv = (i, k) => { const q = 0.9 + 0.2 * nF(i * T.ds / 9, 40 + k); return [gc[0] * q, gc[1] * q, gc[2] * q]; }, gIn = [0.66, 0.63, 0.6], mkM = PK_REDKO ? pkMean(tex.makadam) : null;   // the gravel's tone varies along it, greyer where it meets the asphalt
      // the side roads' mouths (PK_JN): the white edge line broken across them, [side, s0, s1] (the mouth's flared edges meet the Highway's edge at s -+ half its width / sin of its angle)
      const jGap = pkJN().filter(J => J.sd).map(J => { const h = (J.W / 2 + J.fl) / Math.sin(J.a); return [J.sd, J.s - h, J.s + h]; });
      out.cestaRob = jGap.map(([sd, a, b]) => [a - 1, b + 1, sd]);   // (World.cesta: the asphalt's edge whole across the mouths)
      const jCut = (a, b, sd) => { let P = [[a, b]]; for (const [g, g0, g1] of jGap) if (g === sd && g1 > a && g0 < b) P = [].concat(...P.map(([x, y]) => [[x, Math.min(y, g0)], [Math.max(x, g1), y]].filter(([u, v]) => v - u > 0.05))); return P; };
      // the gravel road's windrow: 5-10 cm high, its height and tone varying along it, flat across the side roads' mouths
      const wrH = (i, sd) => { const s = i * T.ds; for (const [g, g0, g1] of jGap) if (g === sd && s > g0 - 3 && s < g1 + 3) return 0.012; return 0.05 + 0.05 * nF(s / 6, 90 + sd * 3); };
      const wrC = (i, sd, f) => { const q = f * (0.93 + 0.14 * nF(i * T.ds / 9, 40 + sd)), e = shade(i, sd * w); return [e[0] * q, e[1] * q, e[2] * q]; };
      const mkG = mk ? pkMean(tex.makadam) : null, wrG = (i, sd, c) => { const e = wrC(i, sd, 0.97), f = 0.5 + 0.5 * nF(i * T.ds / 5, 70 + sd); return e.map((v, m) => lerp(v, c[m] * pkGMean / mkG[m], f)); };   // (its outer foot runs out into the ground's own colour, unevenly: no dark line along the road)
      let gs = null;   // (the gravel strip: few vertices, chunks 4 times as long)
      for (let c0 = 0; c0 < N - 1; c0 += RC) {
        if (c0 && (c0 / RC) % Math.ceil(XN / 4) === 0) yield;   // (krog 6: the road chunks over a few frames)
        const gr = new GB(true), gl = new GB(true), pp = []; if (c0 % (RC * 4) === 0) gs = new GB(true);
        for (let i = c0; i < Math.min(c0 + RC, N - 1); i++) {
          const j = i + 1, v0 = i * T.ds / tileL, v1 = j * T.ds / tileL, s0 = i * T.ds / 6, s1 = j * T.ds / 6;
          for (let c = 0; c < offs.length - 1; c++) { const o0 = offs[c], o1 = offs[c + 1];
            gr.quadUp(Pt(i, o0, 0.02), Pt(i, o1, 0.02), Pt(j, o1, 0.02), Pt(j, o0, 0.02), [shade(i, o0), shade(i, o1), shade(j, o1), shade(j, o0)], [[(o0 + w) / tileL, v0], [(o1 + w) / tileL, v0], [(o1 + w) / tileL, v1], [(o0 + w) / tileL, v1]]); }
          if (!mk) [[-0.27, -0.12, yel], [0.12, 0.27, yel], [-(w - 0.28), -(w - 0.43), wht], [w - 0.43, w - 0.28, wht]].forEach(([o0, o1, col], q) => { const fi = fade[q][i], fj = fade[q][j], ci = fc(col, fi), cj = fc(col, fj), si = i * T.ds, sj = j * T.ds;
            for (const [a, b] of q < 2 ? [[si, sj]] : jCut(si, sj, q === 3 ? 1 : -1)) { const ca = ci.map((v, m) => lerp(v, cj[m], (a - si) / T.ds)), cb = ci.map((v, m) => lerp(v, cj[m], (b - si) / T.ds));
              pp.push([decal(gl, [[a, o0], [a, o1], [b, o1], [b, o0]], [ca, ca, cb, cb], 0.016, null, 0.004), 1 - 0.5 * Math.max(fi, fj)]); } });   // (pp: [vertices, paint] per piece of line)
          for (const side of [-1, 1]) {
            const ci = vc[side > 0 ? 1 : 0][i], cj = vc[side > 0 ? 1 : 0][j];
            const gR = (n, c) => { const a = gv(n, side); if (!PK_REDKO) return a; const f = 0.8 + 0.2 * nF(n * T.ds / 4, 60 + side); return a.map((v, m) => lerp(v, c[0][m] * pkGMean / mkM[m], f)); }, gK = PK_REDKO ? [0.8, 0.8, 0.8] : gIn.map(v => v * 1.15);   // (the paved road: the strip runs out into the ground, its earth and its snow, not a brown ribbon with a sharp edge)
            const ga = gR(i, ci), gb = gR(j, cj), gai = ga.map((v, m) => v * gK[m]), gbi = gb.map((v, m) => v * gK[m]);   // (coarse: the texture's stones ~5-25 cm)
            if (mk) {   // (the gravel: the grader's light windrow at the roadway's edge, a low ridge of the road's own loose gravel in the road's material, not a flat strip of coarse stones)
              const oc = w + 0.4, hi = wrH(i, side), hj = wrH(j, side), ei = shade(i, side * w), ej = shade(j, side * w), ti = wrC(i, side, 1), tj = wrC(j, side, 1), di = wrG(i, side, ci[0]), dj = wrG(j, side, cj[0]);
              const ru = (o) => (side * o + w) / tileL;
              gs.quadUp(Pt(i, side * w, 0.012), Pt(i, side * oc, hi), Pt(j, side * oc, hj), Pt(j, side * w, 0.012), [ei, ti, tj, ej], [[ru(w), v0], [ru(oc), v0], [ru(oc), v1], [ru(w), v1]]);
              gs.quadUp(Pt(i, side * oc, hi), Pt(i, side * (w + sw), -0.02), Pt(j, side * (w + sw), -0.02), Pt(j, side * oc, hj), [ti, di, dj, tj], [[ru(oc), v0], [ru(w + sw), v0], [ru(w + sw), v1], [ru(oc), v1]]);
            } else
            gs.quadUp(Pt(i, side * w, 0.012), Pt(i, side * (w + sw), -0.02), Pt(j, side * (w + sw), -0.02), Pt(j, side * w, 0.012), [gai, ga, gb, gbi], [[0, s0 * 6 / 7], [sw / 7, s0 * 6 / 7], [sw / 7, s1 * 6 / 7], [0, s1 * 6 / 7]]);
            const qi = vp[side > 0 ? 1 : 0][i], qj = vp[side > 0 ? 1 : 0][j];
            for (let k = 0; k < 3; k++) { const a = Pt(i, side * qi[k][0], qi[k][1]), b = Pt(i, side * qi[k + 1][0], qi[k + 1][1]), c = Pt(j, side * qj[k + 1][0], qj[k + 1][1]), d = Pt(j, side * qj[k][0], qj[k][1]);
              if (vN) { const ni = vN[side > 0 ? 1 : 0][i], nj = vN[side > 0 ? 1 : 0][j]; flatAt(a[0], a[2])[0].quadON(a, b, c, d, ni[k], ni[k + 1], nj[k + 1], nj[k], [(a[0] + c[0]) / 2, Math.min(a[1], b[1], c[1], d[1]) - 5, (a[2] + c[2]) / 2], ci[k], ci[k + 1], cj[k + 1], cj[k], [wuv(a), wuv(b), wuv(c), wuv(d)]); continue; }
              flatAt(a[0], a[2])[0].quadUp(a, b, c, d, [ci[k], ci[k + 1], cj[k + 1], cj[k]], [wuv(a), wuv(b), wuv(c), wuv(d)]); }
          }
        }
        cpI.forEach((ic, k) => { if (ic < c0 || ic >= c0 + RC) return; const s0 = T.cpS[k], z4 = [[0, 0], [0, 0], [0, 0], [0, 0]];   // a white line at the checkpoint
          decal(gl, [[s0 - 0.25, -w + 0.1], [s0 - 0.25, w - 0.1], [s0 + 0.25, w - 0.1], [s0 + 0.25, -w + 0.1]], wht, 0.018, z4, 0.004); });
        if (!gr.empty) {   // the asphalt, its patches and crack seals and its paint: one mesh
          const L = [gr, xP[c0 / RC], xC[c0 / RC], gl], n = L.map(q => q.P.length / 3), g = new THREE.BufferGeometry(), paint = new Float32Array(n[0] + n[1] + n[2] + n[3]).fill(1);
          paint.fill(0, 0, n[0]); paint.fill(0.02, n[0], n[0] + n[1]); { let k0 = n[0] + n[1] + n[2]; for (const [nv, v] of pp) { paint.fill(v, k0, k0 + nv); k0 += nv; } }
          const cat = (f) => [].concat(...L.map(f));
          g.setAttribute('position', new THREE.Float32BufferAttribute(cat(q => q.P), 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(cat(q => q.N), 3));
          g.setAttribute('color', new THREE.Float32BufferAttribute(cat(q => q.C), 3)); g.setAttribute('uv', new THREE.Float32BufferAttribute(cat(q => q.U), 2)); g.setAttribute('paint', new THREE.BufferAttribute(paint, 1)); g.computeBoundingSphere();
          const m = new THREE.Mesh(g, mk ? gMat : aMat); m.receiveShadow = true; m.matrixAutoUpdate = false; root.add(m); }
        if ((c0 + RC) % (RC * 4) === 0 || c0 + RC >= N - 1) addM(gs, mk ? gMat : sMat);
      }
      // chequered start and finish lines (a mesh each: drawn only there)
      const qMat = new THREE.MeshLambertMaterial({ map: tex.checker }), uM = Math.round(w * 2 / 0.8) / 16; tex.checker.repeat.set(1, 1);
      for (const s0 of [sStart, sFin]) { const gq = new GB(true), a = atSf(s0 - 0.8, -w), b = atSf(s0 - 0.8, w), c = atSf(s0 + 0.8, w), d = atSf(s0 + 0.8, -w), y = (p) => T.hy[p[3]] + 0.04, W1 = [1, 1, 1];
        gq.quadUp([a[0], y(a), a[1]], [b[0], y(b), b[1]], [c[0], y(c), c[1]], [d[0], y(d), d[1]], [W1, W1, W1, W1], [[0, 0], [uM, 0], [uM, 0.5], [0, 0.5]]); addM(gq, qMat); }
    }
    yield;

    /* ---- scenery (vertex coloured, 110 m chunks) ---- */
    const scen = new Chunks(110), W1 = [1, 1, 1];
    PL = T.def.id === 'pikes' || T.def.id === 'pikesg' ? { a: new Chunks(110, true), b: plZam(500), r: new Chunks(110), s: plZam(440) } : null; plT = PL ? T : null;
    const txt = () => { const C = plZam(1000); return { quadO: (...a) => { const g = C.get(a[0][0], a[0][2]), n = g.P.length / 3; g.quadO(...a); if (PKTAB) kos(PKTAB, g, n); }, addTo: (mat) => C.addTo(root, mat, false, true) }; };   // text boards: 1 km chunks, a few hundred vertices on the whole road
    const ban = txt();
    const onSide = (s, side, extra) => { const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + extra); return [T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o, i]; };
    const fans = [[0.9, 0.2, 0.15], [0.96, 0.82, 0.2], [0.2, 0.45, 0.9], [0.95, 0.95, 0.95], [0.2, 0.7, 0.3], [1, 0.55, 0.1], [0.15, 0.5, 0.55], [0.7, 0.2, 0.5], [0.12, 0.14, 0.2]];
    const CR = crowdCtx({ gH: pkGround, near: (x, z) => pkNear(x, z).dd, excluded, maxSlope: 0.6 }), crSoft = new Set();   // spectators (instanced); crSoft: tree-only exclusions (crowds, gantries)
    const person = (x, z, ro) => { const sc = fans[Math.floor(R() * fans.length)]; R(); crowdPut(CR, x, pkGround(x, z), z, -Math.sin(ro), Math.cos(ro), { col: sc }, 1); };   // (two draws, as the old merged figure)
    let vrhN = -1;   // (the paved road's summit, >= 0: these spectators are only counted here and stand in small groups along the finish instead, below)
    const crowd = (sa, sb, side, rows, dens0, extra) => {   // spectators on the ground behind the barrier, facing the road
      for (let s = sa; s < sb; s += 1.1) for (let row = 0; row < rows; row++) { if (R() > dens0 - row * 0.12) continue;
        const ex = (extra || 2.6) + row * 1.1 + (R() - 0.5) * 0.4 + (hOn(T.idx(s), side) ? 0.9 : 0), [x, z] = onSide(s, side, ex); if (pkNear(x, z).dd < 1.2) continue;
        const sc = fans[Math.floor(R() * fans.length)]; R(); if (pkRedko(x, z)) continue; if (vrhN >= 0) { vrhN++; continue; } pkVrste(CR, () => crowdAt(CR, s, side, ex, x, z, { col: sc }, row, (a, b) => pkNear(a, b).dd >= 1.2)); }
      const [x, z] = onSide((sa + sb) / 2, side, 5), e = { x, z, r: (sb - sa) / 2 + 6 }; excl.push(e); crSoft.add(e);
    };
    const carPk = (x, z, rot, col, yS, kind, stay) => { const g = scen.get(x, z), y = yS === undefined ? pkGround(x, z) : yS, c = Math.cos(rot), s = Math.sin(rot);   // parked car
      parkedCar(g, x, y, z, rot, col, kind, undefined, stay); };   // (the car: parkedCar in js/world.js; stay: one with things built onto it stays as built)
    const tent = (x, z, rot, col) => { const g = scen.get(x, z), y = pkGround(x, z); box(g, x, y, z, 3.2, 2.0, 3.2, rot, [0.94, 0.94, 0.92], null, true); gable(g, x, y + 2.0, z, 3.5, 3.5, 1.0, rot, col, col); };
    const bannerQ = (cx, cy, cz, tx, tz, W, H, slot, tilt, col) => {   // double-sided text board (bottom centre cx, cy, cz), readable from both +t and -t; tilt (rad) leans its top towards +t (a lectern read from -t)
      const v1 = 1 - slot / 8, v0 = v1 - 1 / 8, ux = tz, uz = -tx, ca = Math.cos(tilt || 0), sa = Math.sin(tilt || 0), kx = tx * H * sa, ky = H * ca, kz = tz * H * sa;
      for (const f of [-1, 1]) { const ox = tx * ca * 0.04 * f, oy = -sa * 0.04 * f, oz = tz * ca * 0.04 * f, hw = W / 2 * f;
        const A = [cx + ox - ux * hw, cy + oy, cz + oz - uz * hw], B = [cx + ox + ux * hw, cy + oy, cz + oz + uz * hw], C = [B[0] + kx, B[1] + ky, B[2] + kz], D = [A[0] + kx, A[1] + ky, A[2] + kz];
        ban.quadO(A, B, C, D, col || W1, [cx + kx / 2 - tx * ca * f, cy + ky / 2 + sa * f, cz + kz / 2 - tz * ca * f], [[0, v0], [1, v0], [1, v1], [0, v1]]); }
    };
    const arch = (s, slot, postCol, beamCol) => {   // gantry over the road: two posts at the barriers, a beam, a text board both ways; returns [x, y, z, i]
      const i = T.idx(s), x = T.px[i], z = T.pz[i], y = T.hy[i], nx = T.nx[i], nz = T.nz[i], L1 = T.bl[i] + 0.9, L2 = T.br[i] + 0.9, g = scen.get(x, z), hd = T.hd[i];
      if (TB) TB.frame(slot, i);
      else {
        box(g, x - nx * L1, y - 0.5, z - nz * L1, 0.7, 7.3, 0.7, hd, postCol); box(g, x + nx * L2, y - 0.5, z + nz * L2, 0.7, 7.3, 0.7, hd, postCol);
        const cx = x + nx * (L2 - L1) / 2, cz = z + nz * (L2 - L1) / 2; box(g, cx, y + 6.1, cz, 0.6, 0.7, L1 + L2 + 0.7, hd, beamCol);
        bannerQ(x, y + 4.3, z, T.tx[i], T.tz[i], 13.6, 1.7, slot);
      }
      const e = { x, z, r: Math.max(L1, L2) + 6 }; excl.push(e); crSoft.add(e); return [x, y, z, i];
    };
    const fmtAlt = (m) => String(Math.round(m)).replace(/\B(?=(\d{3})+(?!\d))/g, '.') + ' m';
    const cpAlt = T.cpS.map(s => fmtAlt(T.altAt ? T.altAt(T.hy[T.idx(s)]) : 0));
    const TB = World.table ? World.table.on(out, T, { alts: cpAlt, vp: P.vp, ground: pkGround }) : null;   // (the frames over the road: js/world-table.js; null = the plain ones below)

    /* ---- START: gantry with the start lights, timing hut, paddock with team tents, trailers, cars and spectators ---- */
    {
      const [x, y, z, i] = arch(sStart, 0, [0.2, 0.22, 0.26], [0.14, 0.15, 0.18]), nx = T.nx[i], nz = T.nz[i], g = scen.get(x, z);
      if (!TB) {
        box(g, x, y + 6.8, z, 0.5, 1.1, 5.4, T.hd[i], [0.08, 0.08, 0.09]);   // light panel on top of the beam
        const lights = [], lg = new THREE.BoxGeometry(0.62, 0.62, 0.62);
        for (let k = 0; k < 5; k++) { const o = (k - 2) * 1.0, m = new THREE.Mesh(lg, new THREE.MeshBasicMaterial({ color: 0x2a0606 })); m.position.set(x + nx * o, y + 7.35, z + nz * o); m.rotation.y = -T.hd[i]; root.add(m); lights.push(m); }
        out.dyn.lights = lights;
      }
      // timing hut beside the line, flags along the start straight
      const [hx, hz] = onSide(sStart - 4, -1, 4.5), hy = pkGround(hx, hz), gh = scen.get(hx, hz);
      box(gh, hx, hy, hz, 4.2, 2.7, 3, T.hd[i], [0.92, 0.9, 0.84], [0.5, 0.3, 0.2], true); box(gh, hx, hy + 1.3, hz, 4.25, 0.9, 3.05, T.hd[i], [0.2, 0.3, 0.42], null, true); gable(gh, hx, hy + 2.7, hz, 4.6, 3.4, 1.1, T.hd[i], [0.62, 0.2, 0.14], [0.92, 0.9, 0.84]);
      excl.push({ x: hx, z: hz, r: 6 });
      for (let s = 4; s < sStart + 60; s += 9) for (const side of [-1, 1]) { const [px, pz, ii] = onSide(s, side, 1.6), py = pkGround(px, pz), gg = scen.get(px, pz);
        cyl(gg, px, py, pz, 0.06, 5.4, 5, [0.85, 0.85, 0.88]); (out.pkFl || (out.pkFl = [])).push([px, py + 5.0, pz, T.hd[ii], [[fans[Math.floor(R() * fans.length)]]], 1.1, 0.8]); }   // (the cloth: pkAmbient's waving flags)
      crowd(sStart - 4, sStart + 60, 1, 3, 0.7, 2.8); crowd(sStart + 6, sStart + 60, -1, 3, 0.65, 2.8);
      // the end of the road: concrete blocks across it (the cars cannot go past), the paddock behind
      const i0 = 0, e0 = [T.px[0] - T.tx[0] * 0.9, T.pz[0] - T.tz[0] * 0.9];
      for (let o = -T.bl[i0]; o < T.br[i0]; o += 2.05) { const bx = e0[0] + T.nx[i0] * (o + 1), bz = e0[1] + T.nz[i0] * (o + 1); box(scen.get(bx, bz), bx, T.hy[0] - 0.1, bz, 0.7, 0.9, 1.95, T.hd[i0], [0.76, 0.75, 0.72], [0.84, 0.83, 0.8]); }
      const pd = P.pads[0], hh = T.hd[0], ch = Math.cos(hh), sh = Math.sin(hh), at = (a, b) => [pd.x + ch * a - sh * b, pd.z + sh * a + ch * b];   // a: along the road, b: across
      const tcol = [[0.85, 0.16, 0.14], [0.15, 0.36, 0.8], [0.95, 0.75, 0.12], [0.2, 0.62, 0.3]];
      for (let k = 0; k < 4; k++) { const [tx, tz] = at(-10 + k * 1.2, -20 + k * 11); const gg = scen.get(tx, tz), ty = pkGround(tx, tz);   // team trailers
        box(gg, tx, ty + 0.4, tz, 12, 3.2, 2.5, hh, [0.93, 0.93, 0.95], null, true); box(gg, tx, ty + 1.6, tz, 12.05, 0.5, 2.55, hh, tcol[k], null, true); }
      for (let k = 0; k < 6; k++) { const [tx, tz] = at(-2 + (k % 2) * 5, -24 + Math.floor(k / 2) * 5.5); tent(tx, tz, hh, tcol[k % 4]); }
      for (let k = 0; k < 7; k++) { const [cx, cz] = at(-24 - (k % 2) * 6, -18 + k * 5.2); carPk(cx, cz, hh + Math.PI / 2, vary(fans[k % fans.length], R, 0.2)); }
      for (let k = 0; k < 26; k++) { const [px, pz] = at(-6 - R() * 16, -22 + R() * 44); if (pkNear(px, pz).dd < 1) continue; person(px, pz, R() * TAU); }
      { const [bx, bz] = at(-30, 0), by = pkGround(bx, bz), gg = scen.get(bx, bz);   // paddock banner
        for (const o of [-6, 6]) box(gg, bx - sh * o, by, bz + ch * o, 0.3, 4.2, 0.3, 0, [0.3, 0.3, 0.33]);
        bannerQ(bx, by + 2.4, bz, ch, sh, 12, 1.5, 7); }
      excl.push({ x: pd.x, z: pd.z, r: pd.r + 12 });
    }

    /* ---- checkpoints: gantry with a red board "CPn  altitude" and a big red map pin on top ---- */
    T.cpS.forEach((s, k) => {
      const [x, y, z, i] = arch(s, 2 + k, [0.86, 0.86, 0.88], [0.8, 0.14, 0.12]), g = TB ? new GB() : scen.get(x, z), red = [0.86, 0.12, 0.1];
      cone(g, x, y + 10.2, z, 1.5, -3.4, 10, red, red, 0);   // the pin: a cone point down, a ball on top, a white dot Not over the cloth (js/world-table.js): built aside, the dice stay in their places
      ico0(g, x, y + 10.35, z, 1.75, 1, red, R, 0.02); ico0(g, x, y + 11.75, z, 0.75, 0.55, [0.98, 0.98, 0.98], R, 0.02);
      const side = T.br[i] > T.bl[i] ? 1 : -1; crowd(s - 14, s + 10, side, 2, 0.55); crowd(s - 10, s + 6, -side, 1, 0.4);
    });

    /* ---- FINISH: chequered gantry and flags, then the summit: car park, visitor centre, summit sign ---- */
    {
      const [x, y, z, i] = arch(sFin, 1, [0.95, 0.95, 0.95], [0.1, 0.1, 0.12]);
      for (const side of [-1, 1]) for (let s = sFin - 30; s < sFin + 12; s += 7) { const [px, pz, ii] = onSide(s, side, 1.5), py = pkGround(px, pz), gg = scen.get(px, pz);
        cyl(gg, px, py, pz, 0.06, 5, 5, [0.9, 0.9, 0.92]);
        const K0 = [0.08, 0.08, 0.08], W0 = [0.96, 0.96, 0.96]; (out.pkFl || (out.pkFl = [])).push([px + T.tx[ii] * 0.085, py + 4.9, pz + T.tz[ii] * 0.085, T.hd[ii], [[K0, W0, K0], [W0, K0, W0]], 1.65, 1.1]); }   // chequered flags (pkAmbient's waving flags)
      { if (PK_REDKO) vrhN = 0; crowd(sFin - 40, sFin + 14, 1, 3, 0.6); crowd(sFin - 36, sFin + 10, -1, 2, 0.5); if (PK_REDKO) { out.pkVrhN = vrhN; vrhN = -1; } }
      // end of the road: a row of granite boulders
      const eX = T.px[iE] + T.tx[iE] * 1.2, eZ = T.pz[iE] + T.tz[iE] * 1.2;
      for (let o = -T.bl[iE]; o <= T.br[iE]; o += 2.2) { const bx = eX + T.nx[iE] * o, bz = eZ + T.nz[iE] * o; rock(scen.get(bx, bz), bx, T.hy[iE] + 0.2, bz, 1.0, 0.8, 0.9, R() * TAU, vary([0.58, 0.5, 0.45], R, 0.1), R, 0.3); }
      // the summit's visitor centre stands on its own flat pad (built in pkLandmarks2); its visitors in front of it, towards the road
      { const { x: hx, z: hz, tx, tz, nx, nz, k: K1 } = padH;
        if (T.def.id === 'pikes') { const p0 = P.pads.find(p => p.r === 19); excl.push({ x: p0.x, z: p0.z, r: 24 }); }   // (the car park on the left)
        excl.push({ x: hx, z: hz, r: 24 * K1 });
        for (let k = 0; k < 14; k++) { const a = (R() - 0.5) * 30 * K1, b = 11.5 - 1.2 - R() * 2.6 + (K1 - 1) * 3.5, px = hx + tx * a + nx * b, pz = hz + tz * a + nz * b; if (pkNear(px, pz).dd < 1) continue; person(px, pz, R() * TAU); } }
      if (T.def.id === 'pikes') {   // the car park left of the road (OpenStreetMap, way 1449906435): two rows of cars facing each other (no draws from R)
        for (let k = 0; k < 18; k++) { const v = k % 9, up = k > 8, h1 = crH(k, 3, 51), h2 = crH(k, 5, 52); if (h1 < 0.2) continue;
          const [px, pz] = osmV(34 + v * 3 + (h2 - 0.5) * 0.4, up ? -29.2 : -22.6), n = pkNear(px, pz); if (n.dd < 3) continue;
          carPk(px, pz, T.hd[T.idx(sFin)] + (up ? 1 : -1) * Math.PI / 2 + (h1 - 0.6) * 0.1, vary(fans[Math.floor(h2 * fans.length)], () => h1, 0.2)); } }
      // summit sign by the road just past the line: a board on posts leaning back, facing the arriving cars (readable from the high cameras)
      const [sx, sz, si] = onSide(sFin + 24, 1, 5.4), sy = pkGround(sx, sz), gs = scen.get(sx, sz), tl = 0.95, W2 = 9, H2 = W2 / 8;
      for (const o of [-3.8, 3.8]) { const px = sx + T.nx[si] * o, pz = sz + T.nz[si] * o; box(gs, px, sy, pz, 0.28, 1.3, 0.28, T.hd[si], [0.36, 0.24, 0.14]); box(gs, px + T.tx[si] * H2 * Math.sin(tl), sy, pz + T.tz[si] * H2 * Math.sin(tl), 0.28, 1.25 + H2 * Math.cos(tl), 0.28, T.hd[si], [0.36, 0.24, 0.14]); }
      box(gs, sx + T.tx[si] * 0.35, sy - 0.3, sz + T.tz[si] * 0.35, 1.6, 0.65, W2 + 1.2, T.hd[si], [0.5, 0.46, 0.43], [0.58, 0.54, 0.5]);   // stone plinth
      bannerQ(sx, sy + 1.2, sz, T.tx[si], T.tz[si], W2, H2, 6, tl, [2.2, 2.2, 2.2]);   // (brighter: the sun stands behind the board, and in its shade the letters could not be read)
      // parked cars and visitors on the summit car park
      const hh = T.hd[iE], c = Math.cos(hh), sn = Math.sin(hh);
      for (let k = 0; k < 10; k++) { const a = -14 + (k % 5) * 6.5, b = k < 5 ? -12 : -1, px = padE.x + c * b - sn * a, pz = padE.z + sn * b + c * a; if (pkNear(px, pz).dd < 1.5) continue; carPk(px, pz, hh + Math.PI / 2, vary(fans[(k * 3) % fans.length], R, 0.2)); }
      for (let k = 0; k < 24; k++) { const a = (R() - 0.5) * 36, b = (R() - 0.5) * 12, px = padE.x + c * b - sn * a, pz = padE.z + sn * b + c * a; if (pkNear(px, pz).dd < 1) continue; person(px, pz, R() * TAU); }
      excl.push({ x: padE.x, z: padE.z, r: padE.r + 10 });
    }
    yield;

    /* ---- spectators at the hairpins (uphill side), straw bales on their inside ---- */
    {
      const hp = T.corners.filter(c => c.sev >= 3);
      hp.forEach((c, k) => {
        const sm = (c.i0 + c.i1) / 2 * T.ds; if (sm < sStart + 80 || sm > sFin - 60) return;
        const inner = c.dir, [xi, zi] = onSide(sm, inner, 6), [xo, zo] = onSide(sm, -inner, 6), up = pkGround(xi, zi) > pkGround(xo, zo) ? inner : -inner;
        if (k % 2 === 0) crowd(sm - 14, sm + 14, up, 2, 0.5, 3);
        const im = T.idx(sm), barIn = inner > 0 ? T.br[im] : T.bl[im];
        for (const ds of [-2.4, 2.4]) { const [x, z, hd] = atSf(sm + ds, inner * Math.min(barIn - 0.9, w + 2.6)); out.props.push({ kind: 'bstack', x, z, yaw: hd, col: 0 }); }
      });
    }

    /* ---- guardrails on the outside of the bends and wherever the ground drops away, marker posts elsewhere ---- */
    let nRail = 0;   // (share of the road sides with a rail, for the tests)
    {
      const mkPosts = [];   // [i, side] where a marker post goes
      const need = [new Uint8Array(N), new Uint8Array(N)];
      for (const c of T.corners) if (c.sev >= 2) { const sd = -c.dir > 0 ? 1 : 0; for (let k = Math.max(0, c.i0 - 10); k <= Math.min(N - 1, c.i1 + 10); k++) need[sd][k] = 1; }
      for (let i = 0; i < N; i += 2) for (const side of [-1, 1]) { const bar = side > 0 ? T.br[i] : T.bl[i];   // a drop: 2.8 m within 9 m of the barrier, or a fall-off farther out (a flat shelf, then the slope down to the leg below)
        for (const d of [5, 9, 14, 19, 25, 31]) { const o = side * (bar + d);
          if (pkGround(T.px[i] + T.nx[i] * o, T.pz[i] + T.nz[i] * o) < T.hy[i] - (d <= 9 ? 2.8 : 2.8 + (d - 9) * 0.33)) { need[side > 0 ? 1 : 0][i] = 1; if (i + 1 < N) need[side > 0 ? 1 : 0][i + 1] = 1; break; } } }
      // the rails of the course as it was before its terrain followed the elevation model: the crash rail (js/data/ograje.js) stood there, so it stays, and it is drawn
      // (samples from-to; Glen Cove's two car park mouths stay open, pkMouths; where the new terrain falls away besides, the rule above adds a rail)
      for (const [sd, L] of [[0, [[2152, 2171]]], [1, [[72, 91], [217, 217], [414, 414], [544, 595], [654, 665], [814, 835], [856, 859], [1100, 1111], [1134, 1163], [1838, 1847], [1866, 1887], [2044, 2053], [2112, 2119], [2146, 2181], [2218, 2221],
        [2268, 2273], [2390, 2416], [2466, 2481], [2526, 2574], [2966, 3021]]]]) for (const [a, b] of L) for (let i = a; i <= b; i++) need[sd][i] = 1;
      const iS0 = T.idx(sStart + 64), iS1 = T.idx(sFin - 44), steel = [0.78, 0.8, 0.82], steelB = [0.56, 0.58, 0.6], postC = [0.48, 0.49, 0.52];
      // round 5: weathering (old runs dull and rusty, rust streaks running down from the bolts), a few rails bent outward at the hairpins, reflectors on the
      // posts (out.pkGlow: one mesh with the lit windows, glowing at dusk and at night; built in pkFans5); hashes only, R is not drawn from
      const glow = out.pkGlow = new GB(), refl = (c, tx, tz, rx, rz, w, col) => {   // a reflector plate at c (its lower edge, w either side along t) tilted back away from the road (r), so the high cameras see it too
        const a = [c[0] - tx * w, c[1], c[2] - tz * w], b = [c[0] + tx * w, c[1], c[2] + tz * w], d = [a[0] + rx * 0.16, c[1] + 0.2, a[2] + rz * 0.16], e = [b[0] + rx * 0.16, c[1] + 0.2, b[2] + rz * 0.16];
        glow.quadO(a, b, e, d, col, [c[0] + rx, c[1] - 0.5, c[2] + rz]); };
      out.pkRefl = refl;
      const rN = valueNoise2(9551, 9), hq = (a, b) => { const x = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return x - Math.floor(x); };
      const rustA = [0.5, 0.29, 0.16], rustB = [0.36, 0.22, 0.14], oldF = [0.64, 0.64, 0.61], oldB = [0.47, 0.47, 0.45], refW = [1, 1, 1], refA = [1, 0.75, 0.42];
      const dent = [new Float32Array(N), new Float32Array(N)];   // outward offset of the beam (m) per side
      { let k = 0; for (const c of T.corners) { if (c.sev < 3) continue; if (k++ % 3 !== 1) continue;   // every third hairpin: a car went into it once
        const sd = -c.dir > 0 ? 1 : 0, im = Math.round((c.i0 + c.i1) / 2 + (hq(c.i0, 3) - 0.5) * (c.i1 - c.i0)), L = 2 + Math.round(hq(c.i0, 4) * 2), a = 0.4 + 0.25 * hq(c.i0, 5);
        (glow.dents || (glow.dents = [])).push(im); for (let q = -L; q <= L; q++) { const j = im + q; if (j >= 0 && j < N) dent[sd][j] = Math.max(dent[sd][j], a * (1 - (q / (L + 1)) ** 2)); } } }
      const rcol = (i, sd, c, old, low) => {   // the beam's colour at sample i: galvanised steel, rust patches (more on the old runs), streaks down from the bottom edge
        const x = T.px[i], z = T.pz[i], n = rN(x + sd * 37, z), st = hq(i, sd + 7), d = dent[sd > 0 ? 1 : 0][i];
        let r = old ? sstep(0.38, 0.72, n) * 0.75 : sstep(0.64, 0.82, n) * 0.3; r = Math.min(0.9, r * (low ? 1 : 0.55) + (st > 0.72 ? (low ? 0.35 : 0.12) : 0) + (d > 0.05 ? 0.25 : 0));
        const base = old ? (c === steel ? oldF : oldB) : c, ru = st > 0.5 ? rustA : rustB; return [lerp(base[0], ru[0], r), lerp(base[1], ru[1], r), lerp(base[2], ru[2], r)]; };
      // the mouth of a side road marked open (pkJN): no beam where it crosses the barrier line (the marker posts and what else keeps off the rail stay as with a whole one)
      const mouth = [new Uint8Array(N), new Uint8Array(N)];   // (per side: 1 = the piece from sample i to i + 1 left out)
      for (const sd of [-1, 1]) for (const [a, b] of pkMouths(sd, w)) for (let i = Math.max(0, Math.floor(a / T.ds)); i < Math.min(N, b / T.ds); i++) mouth[sd > 0 ? 1 : 0][i] = 1;
      for (const side of [-1, 1]) {
        const nd = need[side > 0 ? 1 : 0], mo = mouth[side > 0 ? 1 : 0], bar = side > 0 ? T.br : T.bl;
        for (let i = 0; i < N; i++) if (i < iS0 || i > iS1) nd[i] = 0;   // start and summit areas stay open (crowds, car parks)
        for (let i = 1, last = -1; i < N; i++) { if (nd[i]) { if (last >= 0 && i - last > 1 && i - last < 14) for (let k = last; k < i; k++) nd[k] = 1; last = i; } }   // close short gaps
        for (let i = 0; i < N;) { if (!nd[i]) { i++; continue; } let j = i; while (j < N && nd[j]) j++; if (j - i < 8) for (let k = i; k < j; k++) nd[k] = 0; i = j; }   // drop tiny bits
        const cut = new Uint8Array(N);   // no rail on a hill, nor a stub of one under 12 m beside it
        if (HW) { for (let i = 0; i < N; i++) if (nd[i] && hOn(i, side)) { nd[i] = 0; cut[i] = 1; }
          for (let i = 0; i < N;) { if (!nd[i]) { i++; continue; } let j = i; while (j < N && nd[j]) j++; if (j - i < 6 && (hOn(i - 1, side) || hOn(j, side))) for (let k = i; k < j; k++) { nd[k] = 0; cut[k] = 1; } i = j; } }
        nRail += nd.reduce((a, b) => a + b, 0);
        const Q = (i, y, e) => { const o = side * (bar[i] + 0.12 + (e || 0)); return [T.px[i] + T.nx[i] * o, T.hy[i] + y, T.pz[i] + T.nz[i] * o]; };
        const dn = dent[side > 0 ? 1 : 0], Qd = (i, y) => Q(i, y - dn[i] * 0.3 * (y > 0.6 ? 1 : 0), dn[i] * (y > 0.6 ? 1.5 : 1));   // (a bent beam: pushed out, its top edge more and a little down)
        let old = false;
        for (let i = 0; i < N - 1; i++) {
          if (nd[i] && nd[i + 1]) {   // W-beam: a front and a back face, posts every 4 m
            if (!nd[i - 1]) old = mk || hq(i, side) < 0.45;   // (a run of rail: old and weathered, or newer; on the historic gravel road all of them)
            if (mo[i] && mo[i - 1]) continue;
            const g = scen.get(T.px[i], T.pz[i]), a = Qd(i, 0.45), b = Qd(i + 1, 0.45), c = Qd(i + 1, 0.8), d = Qd(i, 0.8), ins = Q(i, 0.6, 3), ino = Q(i, 0.6, -3);
            if (!mo[i]) g.quadO(a, b, c, d, steel, ins, null, [rcol(i, side, steel, old, 1), rcol(i + 1, side, steel, old, 1), rcol(i + 1, side, steel, old, 0), rcol(i, side, steel, old, 0)]);
            if (!mo[i]) g.quadO(a, b, c, d, steelB, ino, null, [rcol(i, side, steelB, old, 1), rcol(i + 1, side, steelB, old, 1), rcol(i + 1, side, steelB, old, 0), rcol(i, side, steelB, old, 0)]);
            if (i % 2 === 0 || mo[i] || mo[i - 1]) { const p = Q(i, -0.3, 0.14 + dn[i]), pc = mk ? [0.34, 0.26, 0.18] : old ? [0.42, 0.4, 0.38] : postC; box(g, p[0], p[1], p[2], 0.13, 1.08, 0.13, T.hd[i], pc, null, true);   // (the historic gravel road's posts: wooden)
              if (i % 8 === 0 && dn[i] < 0.05) refl(Q(i, 0.8, -0.03), T.tx[i], T.tz[i], side * T.nx[i], side * T.nz[i], 0.18, side > 0 ? refW : refA); }   // a reflector on the beam at the post
          } else if (!nd[i] && !cut[i] && i % 12 === 0 && i > 2) mkPosts.push([i, side]);   // a marker post (below)
        }
      }
      out.pkRail = need;   // (per side and sample: a rail; pkJunctions keeps its junction mouths off them)
      out.barKind = Object.assign((i, side) => { const si = side > 0 ? 1 : 0, nd = need[si]; return out.barKind.foam[si][i] || mouth[si][i] ? -1 : nd[i] && (nd[i + 1] || nd[i - 1]) ? 0 : -1; }, { foam: [new Uint8Array(N), new Uint8Array(N)] });   // (Render: what stands on the barrier line at sample i: 0 the steel rail, -1 nothing, and where pkModern's foam blocks stand in front of the rail: soft)
      // (tools/pikes-hribi.mjs reads the ground past the line here: the verge as drawn (P.vp), then the terrain, above the road's axis, o m out from it; skip: no hill there)
      if (HW) out.hillProbe = { skip: (i, side) => !HW[side > 0 ? 1 : 0][i] || !!mouth[side > 0 ? 1 : 0][i],
        g: (i, side, o) => { const q = P.vp[side > 0 ? 1 : 0][i]; if (o < q[3][0]) for (let k = 1; k < 4; k++) if (o <= q[k][0]) return lerp(q[k - 1][1], q[k][1], (o - q[k - 1][0]) / Math.max(1e-6, q[k][0] - q[k - 1][0])); return pkGround(T.px[i] + T.nx[i] * side * o, T.pz[i] + T.nz[i] * side * o) - T.hy[i]; } };
      if (PL) PL.hp = out.hillProbe;   // (plTuft)
      const kp = pikesProps(out, mkPosts).spots; predmetiTla(out, pkGround);   // (P11: the things out in the country fall onto the drawn ground)   // knockable where they fit on the verge; the rest stay fixed beside the barrier line:
      for (const sp of mkPosts) { if (kp.has(sp) || hOn(sp[0], sp[1])) continue;   // (none past the line where a car drives up the hill)
        const [i, side] = sp, o = side * ((side > 0 ? T.br[i] : T.bl[i]) + 0.42), p = [T.px[i] + T.nx[i] * o, T.hy[i], T.pz[i] + T.nz[i] * o], g = scen.get(p[0], p[2]), tall = T.hy[i] > 330 ? 1.9 : 1;
        // white marker post with a black band and an orange reflector (taller snow poles near the top)
        box(g, p[0], p[1] - 0.2, p[2], 0.13, 1.2 * tall, 0.13, T.hd[i], tall > 1 ? [0.95, 0.5, 0.12] : [0.94, 0.94, 0.92], null, true);
        box(g, p[0], p[1] + 0.72 * tall, p[2], 0.14, 0.2, 0.14, T.hd[i], [0.1, 0.1, 0.1], null, true);
        refl([p[0] - side * T.nx[i] * 0.07, p[1] - 0.2 + 1.2 * tall, p[2] - side * T.nz[i] * 0.07], T.tx[i], T.tz[i], side * T.nx[i], side * T.nz[i], 0.08, refA);   // its reflector on top (glows at night)
      }
    }
    yield;

    /* ---- the real course's landmarks and race-day details (each in its own function above, on its own random stream: R is not drawn from) ---- */
    PK.gola = new Map();
    const K = { krpa: (...a) => pkKrpa(K, ...a), vrste: (fn) => pkVrste(CR, fn), root, out, tex, dens, N, w, P, scen, noShadow, flatAt, matV, txt, excl, crSoft, excluded, onSide, carPk, tent, fans, CR, sStart, sFin, iE, padE, padH, osmV, mk,
      mats: { tMat, aMat, sMat, matV },
      putPerson: (x, z, ro, col, staff) => crowdPut(CR, x, pkGround(x, z), z, -Math.sin(ro), Math.cos(ro), { col, staff }, 1) };   // (staff: a marshal or a photographer, kept on the real tracks: World's fansOn)   // a spectator facing ro (no draws from R)
    pkLandmarks(K);
    pkCog(K);
    pkRaceOps(K);
    yield;
    pkSnow(K);
    pkLandmarks2(K);
    pkLandmarks3(K);
    pkWildlife(K);
    yield;
    pkRoadside(K);
    pkFans5(K);
    pkJunctions(K);
    pkVeg(K);
    if (!K.mk && World.ext.pikesDan) World.ext.pikesDan(K, { pkGround, pkNear, pkSlope });   // the race day beside the paved road (js/world-pikes-dan.js)
    yield;
    if (K.mk) pkHistoric(K); else pkModern(K);
    yield;

    /* ---- more spectators (instanced, hashed: no draws from R): both sides of every hairpin, the insides of the forest bends, the "W's" ladder,
       more rows at the checkpoints, the start and the finish, small groups on the high side along the ridge; only where the ground is not below the road ---- */
    {
      const hard = (x, z) => { if (pkRedko(x, z)) return true; for (let k = 0; k < excl.length; k++) { const e = excl[k]; if (crSoft.has(e)) continue; const dx = x - e.x, dz = z - e.z; if (dx * dx + dz * dz < e.r * e.r) return true; } return false; };   // huts, pads, car parks
      const M = { first: 2.8, gap: 1.05, below: 0.6, maxSlope: 0.55, excluded: hard, sit: 0.3, flag: 0.08, keepBar: 1.6 };
      const run = (sa, sb, side, o) => crowdRun(CR, Math.max(sa, sStart + 70), Math.min(sb, sFin - 50), side, Object.assign({}, M, o));
      for (const c of T.corners) { if (c.sev < 3) continue; const sm = (c.i0 + c.i1) / 2 * T.ds; for (const sd of [-1, 1]) run(sm - 20, sm + 20, sd, { rows: 3, dens: Math.abs(sm - sStart - 4842) < 30 ? 0.42 : 0.6, flag: 0.2, label: 'PK hairpin ' + Math.round(sm - sStart) }); }   // (4842 m: the ground after the height model leaves more room above the road there; thinner, so that no more people stand there than before)
      for (const d of [306, 546, 810, 1312, 1404]) { const c = T.corners.find(q => Math.abs(q.s0 - sStart - d) < 20); if (c) run(c.s0 - 8, c.s0 + 46, c.dir, { rows: 3, dens: 0.6, label: 'PK bend ' + d }); }
      for (const sd of [-1, 1]) run(sStart + 2640, sStart + 3400, sd, { rows: 2, dens: 0.2, clump: 0.8, label: "PK W's" });
      T.cpS.forEach((s0) => { const i = T.idx(s0), side = T.br[i] > T.bl[i] ? 1 : -1; run(s0 - 26, s0 + 22, side, { first: 4.9, rows: 2, dens: 0.6, label: 'PK cp+' }); run(s0 - 22, s0 + 18, -side, { first: 3.8, rows: 2, dens: 0.5, label: 'PK cp-' }); });
      for (const sd of [-1, 1]) run(sStart + 3700, sStart + 4450, sd, { rows: 2, dens: sd > 0 ? 0.1 : 0.3, clump: 0.95, below: 0.2, label: 'PK ridge' });   // (the right side: after the height model it is the high side for longer; thinner, so that the groups stay as few as they were)
      for (const sd of [-1, 1]) { crowdRun(CR, sStart + 60, sStart + 120, sd, Object.assign({}, M, { rows: 3, dens: 0.55, label: 'PK after start' })); if (PK_REDKO) { CR.runs += 2; continue; }   // (the summit's own groups, below; the runs' numbers go on as before)
        crowdRun(CR, sFin - 90, sFin - 40, sd, Object.assign({}, M, { rows: 3, dens: 0.6, label: 'PK before finish' })); crowdRun(CR, sFin - 40, sFin + 12, sd, Object.assign({}, M, { first: 6.2, rows: 2, dens: 0.55, label: 'PK finish back' })); }
      if (PK_REDKO) {   // the paved road's summit: as many spectators as before (PK_VRH), but in twos, threes and fours and alone along both sides of the last ~100 m (staff: kept, not thinned out block by block), some back from the road, not one dense block
        let n = 0; for (let g = 0; g < 900 && n < PK_VRH; g++) { const h = (k) => crH(g, k, 2412), sd = h(1) < 0.5 ? -1 : 1, s0 = sFin - 92 + h(2) * 108, v0 = 2.2 + Math.pow(h(3), 1.7) * 9, m = h(4) < 0.2 ? 1 : h(4) < 0.55 ? 2 : h(4) < 0.85 ? 3 : 4;
          for (let k = 0; k < m && n < PK_VRH; k++) { const q = crAt(s0 + (k - (m - 1) / 2) * 0.85 + (h(10 + k) - 0.5) * 0.4); if (!q) continue; const o = (sd > 0 ? q.br : q.bl) + v0 + (h(20 + k) - 0.5) * 0.9, x = q.px + q.nx * sd * o, z = q.pz + q.nz * sd * o;
            if (pkNear(x, z).dd < 1.5 || hard(x, z) || pkSlope(x, z) > 0.55) continue; const lk = 0.15 + 0.5 * h(5);   // (looking down the road, where the cars come from)
            if (crowdPut0(CR, x, pkGround(x, z), z, -sd * q.nx - q.tx * lk, -sd * q.nz - q.tz * lk, { sit: v0 < 4 ? 0.2 : 0, flag: 0.06, staff: true }, k)) { n++; CR.circ.push({ x, z, r: 0.7 }); } } }
        out.pkVrh = n;
      }
    }

    if (K.mk) for (const e of K.out.pkHist.off) excl.push(e);   // (the gravel road's bales, fences and parked cars: nothing grows through them)
    for (const e of CR.circ) excl.push(e);   // the trees, shrubs and boulders keep clear of the new crowds too

    /* ---- vegetation and rock ---- */
    const nTrees = pkForest(scen, R, dens, excluded, noShadow);
    yield;
    {
      const bushC = PL ? [[0.14, 0.21, 0.12], [0.17, 0.235, 0.13], [0.2, 0.24, 0.125]] : [[0.13, 0.25, 0.11], [0.17, 0.28, 0.12], [0.21, 0.28, 0.11]], tuftC = [[0.5, 0.5, 0.26], [0.58, 0.54, 0.3], [0.44, 0.46, 0.22]], graniteC = [[0.54, 0.44, 0.39], [0.48, 0.42, 0.39], [0.58, 0.48, 0.43]], greyC = [0.44, 0.43, 0.41];
      // the rocks' shapes, lichen, scree and snow, the undergrowth: own streams (Q, U); R keeps its sequence (skip: the draws the old boulders made), so everything stands where it did
      let Q = rng(9433); const U = rng(9436), nat = out.pkNat = { kin: 0, jun: 0, log: 0, krum: 0, block: 0, scree: 0, lee: 0, skipU: 0, screeAt: [], dv: 0 },   // (counts, for the tests and the screenshot tools)
        skip = (k) => { for (let q = 0; q < k; q++) R(); }, sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
      const lichO = valueNoise2(9434, 1.4), lichG = valueNoise2(9435, 2.2), orange = [0.8, 0.5, 0.17], sage = [0.58, 0.63, 0.44], blk = [0.2, 0.19, 0.18];
      const sc = (p, yb, yt, col, up) => {   // a rock vertex's colour: darker at the foot, lichen blotches (orange, pale sage green, a few black streaks) where the weather reaches
        const t = clamp((p[1] - yb) / Math.max(0.2, yt - yb), 0, 1), k = 0.7 + 0.42 * t; let r = col[0] * k, g = col[1] * k, b = col[2] * k;
        if (up > -0.3) { const a = lichO(p[0] + p[1] * 0.6, p[2] - p[1] * 0.4), o = sstep(0.58, 0.66, a) * (PK_LEPO ? 0.28 : 0.9) * (0.5 + 0.5 * t), c = lichG(p[0] - 31, p[2] + p[1]), e = sstep(0.3, 0.2, c) * 0.5, d = sstep(0.88, 0.95, c) * 0.5;
          r = lerp(lerp(lerp(r, orange[0], o), sage[0], e), blk[0], d); g = lerp(lerp(lerp(g, orange[1], o), sage[1], e), blk[1], d); b = lerp(lerp(lerp(b, orange[2], o), sage[2], e), blk[2], d); }
        return [r, g, b];
      };
      const h3 = (a, b, c) => { const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return v - Math.floor(v); }, gry = (c) => { const m = (c[0] + c[1] + c[2]) / 3; return [lerp(c[0], m * 1.04, 0.5), lerp(c[1], m * 0.99, 0.5), lerp(c[2], m * 0.97, 0.5)]; };   // (weathered Pikes Peak granite: grey with a pink cast, not brown)
      const cap = (x, y, z) => { if (!PK_LEPO) return 0; const h = h3(x, z, 5); return h < 0.6 ? sstep(335, 352, y) * (0.65 + 0.55 * h) : 0; },   // (the paved road) above ~335 m old snow lies on the tops of some of the rocks, fading out over their shoulders, a little more on the lee side (east)
        onTop = (c, k, up, ex, h) => { if (!k) return c; const a = k * sstep(0.42, 0.86, up + ex * 0.16 + (h - 0.5) * 0.34); return [lerp(c[0], 0.88, a), lerp(c[1], 0.89, a), lerp(c[2], 0.92, a)]; };
      const skala = (cx, y0, cz, hx, hy, hz, rot, col, tip, box, mala) => plSkala(cx, y0, cz, hx, hy, hz, rot, col, tip, box, mala, true);
      const rock = (g, cx, cy, cz, r, sy, col) => {   // (the paved road, near it) a boulder broken along its joints: a finer ball cut by a few planes, each face its own tone, dirt at the foot; 240 vertices, 12 draws from Q as round()
        const yb = cy - r * sy * 0.75, q = []; for (let k = 0; k < 12; k++) q.push(Q()); const pl = [], inn = [cx, cy, cz], yt = cy + r * sy, c0 = gry(col);
        for (let k = 0; k < 6; k++) { const a = (k + q[k]) / 6 * TAU * 1.0, e = (q[k + 6] - 0.35) * 1.3, ce = Math.cos(e); pl.push([Math.cos(a) * ce, Math.sin(e), Math.sin(a) * ce, 0.66 + 0.24 * q[(k * 5 + 3) % 12]]); }
        const vs = ICO1.V.map((v, k) => { const j = 0.93 + 0.17 * h3(cx + k, cz, k); let p = [v[0] * j * 1.08, v[1] * j * 1.08, v[2] * j * 1.08]; for (const [a, b, c, d] of pl) { const t = p[0] * a + p[1] * b + p[2] * c - d; if (t > 0) p = [p[0] - a * t, p[1] - b * t, p[2] - c * t]; } return [cx + p[0] * r, Math.max(yb, cy + p[1] * r * sy), cz + p[2] * r]; });
        const sn = cap(cx, cy, cz), cs = vs.map((p, k) => onTop(sh(sc(p, yb, yt, c0, ICO1.V[k][1]), 0.9 + 0.2 * h3(k, cx, cz)), sn, ICO1.V[k][1], ICO1.V[k][0], h3(cz, k, cx)));
        ICO1.F.forEach((f, k) => { const t = 0.9 + 0.2 * h3(k, cz, cx); g.triO(vs[f[0]], vs[f[1]], vs[f[2]], sh(cs[f[0]], t), inn, sh(cs[f[1]], t), sh(cs[f[2]], t)); });
      };
      const round = (g, cx, cy, cz, r, sy, col) => {
        if (PL) { skala(cx, cy - r * sy * 0.75, cz, r * 1.06, r * sy * 0.88, r * 0.94, cx * 7.3, col, null, 0.25); g = plSlep; }
        if (PK_LEPO) { if (r > 0.55 && pkNear(cx, cz).dd < 16) return rock(g, cx, cy, cz, r, sy, col); col = gry(col); }   // a rounded granite boulder (an icosahedron, jittered, flat-bottomed; 60 vertices)
        const yb = cy - r * sy * 0.75, vs = ICO_V.map(v => { const k = 1 + (Q() - 0.5) * 0.4; return [cx + v[0] * r * k, Math.max(yb, cy + v[1] * r * sy * k), cz + v[2] * r * k]; }), inn = [cx, cy, cz], yt = cy + r * sy;
        const sn = cap(cx, cy, cz), cs = vs.map((p, k) => onTop(sc(p, yb, yt, col, ICO_V[k][1]), sn, ICO_V[k][1], ICO_V[k][0], h3(cz, k, cx)));
        for (const f of ICO_F) g.triO(vs[f[0]], vs[f[1]], vs[f[2]], cs[f[0]], inn, cs[f[1]], cs[f[2]]);
      };
      const block = (g, cx, y0, cz, sx, sy, sz, rot, col, tip) => {   // a weathered granite block: 5 sunk foot corners on a rounded box outline, a bulging middle ring, an inset domed top (75 vertices); tip: lean of the top (x, z per m of height)
        nat.block++; if (PL) { skala(cx, y0, cz, sx * 0.54, sy * 0.5, sz * 0.54, rot, col, tip, 0.8); g = plSlep; } if (PK_LEPO) col = gry(col); const c = Math.cos(rot), s = Math.sin(rot), tx = tip ? tip[0] * sy : 0, tz = tip ? tip[1] * sy : 0, n = 5, a0 = Q() * 0.5, cor = [];
        for (let k = 0; k < n; k++) { const a = a0 + k / n * TAU + (Q() - 0.5) * 0.3, ca = Math.cos(a), sa = Math.sin(a); cor.push([Math.sign(ca) * Math.pow(Math.abs(ca), 0.55), Math.sign(sa) * Math.pow(Math.abs(sa), 0.55)]); }   // (a squarish outline with rounded corners)
        const P = (a, b, y, f, ly) => { const lx = a * sx / 2 * f * (1 + (Q() - 0.5) * 0.16), lz = b * sz / 2 * f * (1 + (Q() - 0.5) * 0.16); return [cx + lx * c - lz * s + tx * ly, y, cz + lx * s + lz * c + tz * ly]; };
        const yt = y0 + sy, B = cor.map(([a, b]) => P(a, b, y0 - 0.3, 0.88, 0)), M = cor.map(([a, b]) => P(a, b, y0 + sy * (0.5 + (Q() - 0.5) * 0.2), 1, 0.5)), Tp = cor.map(([a, b]) => P(a, b, yt - sy * (0.08 + Q() * 0.14), 0.66, 0.92));
        const inn = [cx + tx * 0.5, y0 + sy * 0.45, cz + tz * 0.5], cl = (p, u) => sc(p, y0, yt, col, u), top = [cx + tx, yt, cz + tz], dn = [cx, y0 - 5, cz], sn = cap(cx, yt, cz), ct = onTop(cl(top, 1), sn, 1, 0, 0.5);
        if (PK_LEPO) { for (let k = 0; k < n; k++) { const j = (k + 1) % n, ft = (q) => 0.86 + 0.28 * h3(cx + k, cz, q), F = (p, u, t) => onTop(sh(cl(p, u), t), u === 1 ? sn : 0, 0.7, (p[0] - cx) / sx, h3(p[0], p[2], 7)), a = ft(1), b = ft(2), d = ft(3);   // (each face its own tone, darker at the foot)
          g.quadO(B[k], B[j], M[j], M[k], null, inn, null, [F(B[k], 0, a * 0.72), F(B[j], 0, a * 0.72), F(M[j], 0, a), F(M[k], 0, a)]); g.quadO(M[k], M[j], Tp[j], Tp[k], null, inn, null, [F(M[k], 0.5, b), F(M[j], 0.5, b), F(Tp[j], 1, b), F(Tp[k], 1, b)]); g.triO(Tp[k], Tp[j], top, F(Tp[k], 1, d), dn, F(Tp[j], 1, d), sh(ct, d)); } return; }
        for (let k = 0; k < n; k++) { const j = (k + 1) % n; g.quadO(B[k], B[j], M[j], M[k], null, inn, null, [cl(B[k], 0), cl(B[j], 0), cl(M[j], 0), cl(M[k], 0)]); g.quadO(M[k], M[j], Tp[j], Tp[k], null, inn, null, [cl(M[k], 0.5), cl(M[j], 0.5), cl(Tp[j], 1), cl(Tp[k], 1)]);
          g.triO(Tp[k], Tp[j], top, cl(Tp[k], 1), dn, cl(Tp[j], 1), ct); }
      };
      const groundMin = (x, z, r) => Math.min(pkGround(x - r, z - r), pkGround(x + r, z - r), pkGround(x + r, z + r), pkGround(x - r, z + r), pkGround(x, z));
      const drapeG = (g, poly) => {   // a thin triangle (points [x, z, lift, r, g, b]) laid on the terrain mesh (flat fans up to ~20 m across sank up to 1-2 m into it on the crags):
        // plain, its corners on the ground + lift, where that stays within half the lift of the mesh everywhere (checked at the corners of its pieces cut at the mesh's triangles: 5 m cells
        // split u + v = 1, which also cut the 10 m cells' triangles), else those pieces, each exactly on its triangle + the lift (fewer vertices than splitting it smaller)
        const G = PK.G, X = poly.map(p => (p[0] - G.x0) / PKC), Z = poly.map(p => (p[1] - G.z0) / PKC), i0 = Math.max(0, Math.floor(Math.min(...X))), i1 = Math.min(G.nx - 2, Math.floor(Math.max(...X))), j0 = Math.max(0, Math.floor(Math.min(...Z))), j1 = Math.min(G.nz - 2, Math.floor(Math.max(...Z)));
        const cut = (gg) => { for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = G.x0 + i * PKC, z = G.z0 + j * PKC, a = [x, 0, z], b = [x + PKC, 0, z], c = [x, 0, z + PKC], d = [x + PKC, 0, z + PKC];
          drape(gg, poly, [a, b, c], pkGroundS); drape(gg, poly, [d, c, b], pkGroundS); } };
        const tq = new GB(false), A = poly.map(p => [p[0], pkGroundS(p[0], p[1]) + p[2], p[1]]), tol = Math.min(poly[0][2], poly[1][2], poly[2][2]) * 0.5; cut(tq); let ok = true;
        for (let k = 0; k < tq.P.length && ok; k += 3) ok = planeY(A, tq.P[k], tq.P[k + 2], 1) >= tq.P[k + 1] - tol;
        if (ok) { g.triO(A[0], A[1], A[2], poly[0].slice(3, 6), [A[0][0], A[0][1] - 5, A[0][2]], poly[1].slice(3, 6), poly[2].slice(3, 6), ...(poly[0].length > 6 ? poly.map(p => [p[6], p[7]]) : [])); nat.dv += 3; return; }
        cut(g); nat.dv += tq.P.length / 3;
      };
      const patch = (x, z, pts, lift, cIn, t) => {   // a patch lying on the ground (scree, snow, a mat): a fan from (x, z) out to pts [[x, z]], its rim the ground's colour there, mixed with cIn by t (it fades in)
        const g = noShadow(x, z), n = pts.length, rc = pts.map(([px, pz]) => { const q = pkGCol(px, pz); return [lerp(q[0], cIn[0], t), lerp(q[1], cIn[1], t), lerp(q[2], cIn[2], t)]; });
        for (let k = 0; k < n; k++) { const j = (k + 1) % n; drapeG(g, [[pts[k][0], pts[k][1], lift, ...rc[k]], [pts[j][0], pts[j][1], lift, ...rc[j]], [x, z, lift * 1.6, ...cIn]]); }
      };
      const matG = (x, z, pts, lift, cIn, t, f) => {   // (the paved road) the same in the ground's own material: the rim in the ground's colour (mixed by t), a ring at f of the way out already cIn, so the edge fades over the last part only
        const g = flatAt(x, z)[0], n = pts.length, V = (px, pz, l, c) => [px, pz, l, c[0], c[1], c[2], px / 10, -pz / 10];
        const A = pts.map(([a, b]) => { const q = pkGCol(a, b); return V(a, b, lift * 0.6, [lerp(q[0], cIn[0], t), lerp(q[1], cIn[1], t), lerp(q[2], cIn[2], t)]); }), B = pts.map(([a, b]) => V(x + (a - x) * f, z + (b - z) * f, lift, cIn)), C = V(x, z, lift * 1.3, cIn);
        for (let k = 0; k < n; k++) { const j = (k + 1) % n; drapeG(g, [A[k], A[j], B[j]]); drapeG(g, [A[k], B[j], B[k]]); if (!(k & 1) || n % 2) { const m = n % 2 ? j : (k + 2) % n; drapeG(g, [B[k], B[m], C]); if (m !== j) drapeG(g, [B[k], B[j], B[m]]); } }
      };
      const clearRing = (x, z, r, n) => { for (let k = 0; k < n; k++) { const a = k / n * TAU; if (pkNear(x + Math.cos(a) * r, z + Math.sin(a) * r).dd < 1.5) return false; } return true; };
      const leeSnow = (x, z, r) => {   // snow lying in the lee (east, x+) of a rock above ~335 m: a tapering drift on the ground
        const L = r * (1.8 + Q() * 1.4), w = r * (0.75 + Q() * 0.3), cx = x + L * 0.45, pts = [], fs = [];
        for (let k = 0; k < 8; k++) { const a = k / 8 * TAU, ca = Math.cos(a), f = 0.85 + Q() * 0.3; fs.push(f); pts.push([cx + ca * L * 0.62 * f, z + Math.sin(a) * w * (1 - 0.55 * Math.max(0, ca)) * f]); }   // (a teardrop, tapering downwind)
        if (pts.some(([a, b]) => pkNear(a, b).dd < 1.5 || excluded(a, b))) return;
        if (PK_LEPO && pkSlope(cx, z) > 0.4) return;   // (krog 12: none on a steep bank, where it slides off: there it showed as a white disc)
        if (PK_LEPO && pts.reduce((q, [a, b]) => q + Math.min(...pkGCol(a, b)), 0) > 8 * 0.66) return;   // (the ground is snow already: a drift on it would only show as a flat pane with a sharp edge)
        if (PK_LEPO) matG(cx, z, Array.from({ length: 20 }, (_, k) => { const u = k / 20 * 8, i = Math.floor(u), t = 0.5 - 0.5 * Math.cos((u - i) * Math.PI), a = k / 20 * TAU, ca = Math.cos(a), f = lerp(fs[i], fs[(i + 1) % 8], t) * (0.8 + 0.14 * h3(k, cx, z));   // (asphalt road: a melting drift with a soft, uneven edge; no draws from Q)
          return [cx + ca * L * 0.62 * f, z + Math.sin(a) * w * (1 - 0.22 * Math.max(0, ca)) * f]; }), 0.06, [1.0, 0.975, 1.0], 0, 0.42); else patch(cx, z, pts, 0.07, [0.97, 0.99, 1.05], 0.5);
        nat.lee++;
      };
      const scree = (x, z, r, far) => {   // a talus fan below a crag: pale granite gravel down the fall line, the stones getting bigger towards its foot
        const gx = pkGround(x + 3, z) - pkGround(x - 3, z), gz = pkGround(x, z + 3) - pkGround(x, z - 3), l = Math.hypot(gx, gz); if (l < 1.2) return;
        const ux = -gx / l, uz = -gz / l, ox = x + ux * r * 0.8, oz = z + uz * r * 0.8, L = 7 + Q() * 9 + r, sp = 0.35 + Q() * 0.2, pts = [];
        for (let k = 0; k <= 6; k++) { const a = Math.atan2(uz, ux) + (k / 6 - 0.5) * 2 * sp, d = L * (k === 0 || k === 6 ? 0.55 : 0.85 + Q() * 0.25); pts.push([ox + Math.cos(a) * d, oz + Math.sin(a) * d]); }
        pts.push([ox - uz * r * 0.6, oz + ux * r * 0.6]); pts.unshift([ox + uz * r * 0.6, oz - ux * r * 0.6]);
        let ok = pts.every(([a, b]) => pkNear(a, b).dd >= 1.5 && !excluded(a, b)); if (!ok) return;
        { const cs = vary([0.64, 0.57, 0.53], Q, 0.08); if (!PK_LEPO) patch(ox + ux * L * 0.3, oz + uz * L * 0.3, pts, 0.09, cs, 0.25); }   // (asphalt road: the ground under it is broken rock already)
        const g = noShadow(ox, oz), nS = far ? 4 : 9; nat.scree++;
        for (let k = 0; k < nS; k++) { const f = Math.pow(Q(), 0.7), a = Math.atan2(uz, ux) + (Q() - 0.5) * 2 * sp * 0.9, d = L * f * 0.9, px = ox + Math.cos(a) * d, pz = oz + Math.sin(a) * d, rs = 0.18 + f * 0.55 + Q() * 0.2;
          const py = pkGround(px, pz) - rs * 0.25, a0 = Q() * TAU, col = vary(graniteC[Math.floor(Q() * 3)], Q, 0.16), tp = [px + (Q() - 0.5) * rs * 0.4, py + rs * (0.6 + Q() * 0.5), pz + (Q() - 0.5) * rs * 0.4];   // (a jagged stone: a tetrahedron, 12 vertices)
          const b = [0, 1, 2].map(q => [px + Math.cos(a0 + q * 2.1) * rs, py, pz + Math.sin(a0 + q * 2.1) * rs]), inn = [px, py + rs * 0.2, pz], ct = sc(tp, py, tp[1], col, 1), cb = sh(col, 0.72);
          if (PL) { skala(px, py - rs * 0.15, pz, rs * 0.85, tp[1] - py > rs ? rs * 0.62 : rs * 0.48, rs * 0.7, a0, col, null, 0.7, 1); continue; }
          for (let q = 0; q < 3; q++) g.triO(b[q], b[(q + 1) % 3], tp, cb, inn, cb, ct); }
      };
      if (PK_REDKO) R = rng(2994860591);   // (and here: the boulders and shrubs along the road stay where they were when the forest changes)
      for (let s = 2; s < T.len - 2; s += 3.2) for (const side of [-1, 1]) {
        if (PK_REDKO && side < 0 && s > 2038 && s - 3.2 <= 2038) { R = rng(1037500448); Q = rng(3266757368); }   // (the same again past the forest at 1959 m, where a clearing used to be)
        const i = T.idx(s), y0 = T.hy[i], tl = pkTreeline(T.px[i], T.pz[i]), above = y0 > tl, boulderPark = s > 5150 && s < 5980;
        const r = R();
        if (!above && r < 0.25) {   // shrubs and young firs right behind the barrier
          const [x, z] = onSide(s, side, 1.2 + R() * 7); if (pkNear(x, z).dd < 0.8 || excluded(x, z)) continue;
          const y = pkGround(x, z), g = scen.get(x, z);
          if (R() < 0.6) { const rb = 0.7 + R() * 0.7, bc = vary(bushC[Math.floor(R() * 3)], R, 0.15); ico0(PL ? plSlep : g, x, y + 0.35, z, rb, 0.75, bc, R, 0.3);
            if (PL) { const H = plH(x, z, 5179), c = plK(bc, 0.95 + H() * 0.35), b = PL.a.get(x, z); plTuft(b, 4, x, y, z, rb * 0.95, rb * 1.15, c, 5, H, 0.45); if (H() < 0.6) { const a = H() * TAU, k = rb * 0.9; plTuft(b, 4, x + Math.cos(a) * k, pkGround(x + Math.cos(a) * k, z + Math.sin(a) * k), z + Math.sin(a) * k, rb * 0.65, rb * 0.75, plK(c, 1.12), 4, H, 0.5); } } }
          else { const q = Q(); pkPine(g, x, y, z, 2.5 + R() * 3, vary(PL ? [0.12, 0.205, 0.125] : [0.12, 0.26, 0.13], R, 0.12), R, 0, q < 0.45 ? 1 : q < 0.75 ? 2 : q < 0.9 ? 3 : 0); }
        } else if (above && r < 0.45) {   // alpine grass tufts along the verge
          const [x, z] = onSide(s, side, 0.6 + R() * 5); if (pkNear(x, z).dd < 0.3 || excluded(x, z)) continue;
          const y = pkGround(x, z), g = noShadow(x, z), col = tuftC[Math.floor(R() * 3)];   // (small: their shadows are a pixel or two)
          if (PL) { const H = plH(x, z, 5189); const d = sstep(270, 330, y); if (!plSneg(x, z)) plTuft(PL.b.get(x, z), 5, x, y, z, 0.42 + H() * 0.2, (0.4 + H() * 0.3) * (1 - 0.4 * d), [lerp(col[0] * 0.85, 0.85, d), lerp(col[1] * 0.85, 0.72, d), lerp(col[2] * 0.85, 0.46, d)], 4, H, 0.55 + 0.35 * d); }
          for (let q = 0; q < 2; q++) cone(PL ? { tri() {}, triO() {}, triON() {} } : g, x + (R() - 0.5) * 0.6, y, z + (R() - 0.5) * 0.6, 0.12 + R() * 0.1, 0.35 + R() * 0.4, 4, vary(col, R, 0.12), [col[0] * 1.25, col[1] * 1.2, col[2] * 1.1], R() * TAU);
        }
        if ((above && R() < 0.34) || (boulderPark && R() < 0.5) || (!above && R() < 0.05)) {   // granite boulders (rounded, split blocks, slabs), big ones in Boulder Park
          const o = 2 + Math.pow(R(), 1.6) * (boulderPark ? 40 : 70), [x, z] = onSide(s, side, o), sz = (boulderPark ? 0.9 + R() * 1.9 : 0.5 + R() * 1.3) * (o > 20 ? 1.3 : 1); if (pkNear(x, z).dd < sz + 0.5 || excluded(x, z)) continue;
          if (PK_REDKO && s > sFin - 130 && CR.circ.some((e) => Math.hypot(x - e.x, z - e.z) < e.r + sz * 1.6)) continue;   // (at the summit a whole boulder keeps clear of the spectators, not only its middle)
          const y = pkGround(x, z), col = vary(above ? graniteC[Math.floor(R() * 3)] : greyC, R, 0.12), g = o > 40 ? noShadow(x, z) : scen.get(x, z);   // (a boulder's short shadow does not reach the road's surroundings from 40 m out)
          const sy = 0.62 + R() * 0.3, kd = Q(); skip(12);
          if (kd < 0.5 || sz < 1.1 || pkNear(x, z).dd < sz * 1.4 + 1.5) round(g, x, y + sz * 0.25, z, sz, sy, col);
          else if (kd < 0.75) {   // a block split in two, the halves leaning apart
            const rot = Q() * TAU, c = Math.cos(rot), sn = Math.sin(rot), gp = 0.1 + sz * 0.08, w = sz * 0.95, hh = sz * (0.9 + Q() * 0.5), y1 = groundMin(x, z, sz * 0.7) + 0.1;
            for (const f of [-1, 1]) block(g, x + c * f * (w / 2 + gp), y1, z + sn * f * (w / 2 + gp), w, hh * (f > 0 ? 1 : 0.85 + Q() * 0.1), sz * 1.6, rot, vary(col, Q, 0.06), [c * f * 0.12, sn * f * 0.12]);
          } else { const rot = Q() * TAU, y1 = groundMin(x, z, sz * 0.8) + 0.1, tl2 = Q() < 0.5;   // a squat block (a slab tilted up on one side), sometimes a rounded stone on top: a small tor
            block(g, x, y1, z, sz * 2, sz * (tl2 ? 0.7 : 1.1), sz * 1.5, rot, col, tl2 ? [Math.cos(rot) * 0.3, Math.sin(rot) * 0.3] : null);
            if (!tl2 && sz > 1.2 && Q() < 0.6) round(g, x + (Q() - 0.5) * sz * 0.4, y1 + sz * 1.1 + sz * 0.12, z + (Q() - 0.5) * sz * 0.5, sz * 0.55, 0.75, vary(col, Q, 0.08)); }
          if (y > 335 && Q() < 0.7) leeSnow(x, z, sz);
          if (R() < 0.4) { const bx = x + (R() - 0.5) * sz * 2.2, bz = z + (R() - 0.5) * sz * 2.2, c2 = vary(col, R, 0.1); skip(12);
            if (pkNear(bx, bz).dd >= sz * 0.6 + 0.3) round(g, bx, y + sz * 0.1, bz, sz * 0.6, 0.7, c2); }
        }
      }
      if (T.def.id === 'pikes') { R = rng(2376796038); Q = rng(2380260893); }   // (streams of their own from here on: the crags along the whole road do not move when something is built or taken away at the summit)
      // granite outcrops and crags where the slope is steep: weathered blocks, split blocks and stacked tors, a scree fan below
      for (let s = 10; s < T.len - 10; s += 16) for (const side of [-1, 1]) {
        if (R() < 0.5) continue;
        const [x, z] = onSide(s, side, 10 + R() * 70), nd = pkNear(x, z); if (excluded(x, z) || nd.dd < 6) continue; const far = nd.i < 0 || nd.dd > 60;
        const sl = pkSlope(x, z); if (sl < 0.55) continue;
        const y = pkGround(x, z), g = far ? noShadow(x, z) : scen.get(x, z), n = 2 + Math.floor(R() * 3), base = vary(graniteC[Math.floor(R() * 3)], R, 0.1); let rm = 0;
        for (let q = 0; q < n; q++) { const r0 = 2.2 + R() * 3.5, qx = x + (R() - 0.5) * 7, qz = z + (R() - 0.5) * 7, qy = pkGround(qx, qz); if (pkNear(qx, qz).dd < r0 + 1) continue;
          const ry = r0 * (0.8 + R() * 0.8), rz = r0 * (0.7 + R() * 0.4), rot = R() * TAU, col = vary(base, R, 0.08); skip(63); if (pkNear(qx, qz).dd < r0 * 1.3 + 1.5) continue; rm = Math.max(rm, r0);
          const y1 = groundMin(qx, qz, r0 * 0.75) + 0.1, top = Math.max(qy + ry * 0.55, y1 + ry * 0.7) - y1, kd = Q();
          if (kd < 0.5) block(g, qx, y1, qz, r0 * 1.7, top, rz * 1.7, rot, col, [(Q() - 0.5) * 0.3, (Q() - 0.5) * 0.3]);
          else if (kd < 0.8) { const c = Math.cos(rot), sn = Math.sin(rot), w = r0 * 0.85, gp = 0.15 + Q() * 0.2;   // split
            for (const f of [-1, 1]) block(g, qx + c * f * (w / 2 + gp), y1, qz + sn * f * (w / 2 + gp), w, top * (f > 0 ? 1 : 0.8), rz * 1.6, rot, vary(col, Q, 0.06), [c * f * 0.15, sn * f * 0.15]); }
          else { const h1 = top * 0.62; block(g, qx, y1, qz, r0 * 1.8, h1, rz * 1.7, rot, col);   // a tor: blocks stacked smaller upwards, a rounded cap
            const r2 = r0 * (0.6 + Q() * 0.15); block(g, qx + (Q() - 0.5) * 0.6, y1 + h1 - 0.25, qz + (Q() - 0.5) * 0.6, r2 * 1.8, r2 * 0.9, r2 * 1.5, rot + 0.4 + Q(), vary(col, Q, 0.06));
            if (Q() < 0.4) round(g, qx + (Q() - 0.5) * 0.5, y1 + h1 - 0.25 + r2 * 1.1, qz + (Q() - 0.5) * 0.5, r2 * 0.6, 0.7, vary(col, Q, 0.06)); }
          if (qy > 335 && Q() < 0.6) leeSnow(qx, qz, r0);
        }
        if (rm) { const k = nat.scree; scree(x, z, rm, far); if (nat.scree > k) nat.screeAt.push([s, side * Math.round(nd.dd)]); }
      }
      // undergrowth between the trees near the road (below the treeline): kinnikinnick mats, juniper patches, fallen logs; krummholz mats and flag trees in the ragged band just above it
      const kinC = [[0.15, 0.29, 0.1], [0.13, 0.26, 0.09], [0.18, 0.31, 0.11]], bronze = [0.36, 0.21, 0.11], junC = [[0.18, 0.29, 0.22], [0.21, 0.31, 0.21], [0.16, 0.27, 0.21]], logC = [0.48, 0.42, 0.35];
      for (let s = 4; s < T.len - 4; s += 3) for (const side of [-1, 1]) {
        const i = T.idx(s), tl = pkTreeline(T.px[i], T.pz[i]), rel = T.hy[i] - tl, u = U(), o0 = U(), a0 = U() * TAU;
        if (rel > 34 || s < T.startS + 30 && s > T.startS - 60) continue;
        const [x, z] = onSide(s, side, 1.6 + Math.pow(o0, 1.7) * 22), y = pkGround(x, z); if (excluded(x, z)) { nat.skipU++; continue; }
        if (rel > -8) {   // the ragged treeline: low krummholz, fewer higher up
          if (u > 0.4 * sstep(34, 0, rel) || !clearRing(x, z, 2.5, 6) || pkSlope(x, z) > 0.9) continue;
          const n = 1 + Math.floor(U() * 3);
          for (let k = 0; k < n; k++) { const kx = x + (U() - 0.5) * 5, kz = z + (U() - 0.5) * 5; if (pkNear(kx, kz).dd < 2.5 || excluded(kx, kz)) continue;
            nat.krum++; pkPine(scen.get(kx, kz), kx, pkGround(kx, kz), kz, (2.4 + U() * 2.6) * (1 - 0.4 * sstep(0, 30, rel)), vary([0.1, 0.21, 0.13], U, 0.2), U, 0, 5); }
          continue;
        }
        if (u < 0.3) {   // kinnikinnick: a glossy dark green mat hugging the ground, bronze-red at the edges
          const rr = 0.8 + U() * 1.3; if (!clearRing(x, z, rr, 5)) continue; const pts = [];
          for (let k = 0; k < 8; k++) { const a = a0 + k / 8 * TAU, d = rr * (0.5 + U() * 0.6); pts.push([x + Math.cos(a) * d, z + Math.sin(a) * d]); }
          nat.kin++; const g = noShadow(x, z), c = vary(kinC[Math.floor(U() * 3)], U, 0.15), rc = pts.map(([a, b]) => { const q = U() < 0.2 ? vary(bronze, U, 0.2) : sh(c, 0.85), gc = pkGCol(a, b); return [lerp(q[0], gc[0], 0.3), lerp(q[1], gc[1], 0.3), lerp(q[2], gc[2], 0.3)]; });
          if (PL) plMatFlat(x, z, rr * 1.15, plK([lerp(c[0], bronze[0], 0.2), c[1] * 0.86, c[2] * 1.1], PK_REDKO ? 0.9 : 0.72), 6, plH(x, z, 5519), PK_REDKO ? 5.75 : 6);
          else if (PK_LEPO) { const gc = pkGCol(x, z); matG(x, z, pts, 0.05, [lerp(c[0] * 1.15, gc[0], 0.35), lerp(c[1] * 0.98, gc[1], 0.35), lerp(c[2] * 1.15, gc[2], 0.35)], 0.12, 0.55); }   // (in the ground's material, duller, thinning out into the needles)
          else for (let k = 0; k < 8; k++) { const j = (k + 1) % 8; drapeG(g, [[pts[k][0], pts[k][1], 0.03, ...rc[k]], [pts[j][0], pts[j][1], 0.03, ...rc[j]], [x, z, 0.08, ...c]]); }
        } else if (u < 0.5) {   // common juniper: a low, spreading blue-green mound
          const rr = 1 + U() * 1.3, hh = 0.25 + U() * 0.25, ex = 1 + U() * 0.5; if (!clearRing(x, z, rr * ex, 6)) continue;
          nat.jun++; const g = noShadow(x, z), c = vary(junC[Math.floor(U() * 3)], U, 0.14), top = [x, y + hh, z], B = [], M = [], n = 6, inn = [x, y + hh * 0.3, z];
          for (let k = 0; k < n; k++) { const a = a0 + k / n * TAU, d = rr * (0.75 + U() * 0.4), ca = Math.cos(a) * d * ex, sa = Math.sin(a) * d, px = x + ca * Math.cos(a0) - sa * Math.sin(a0), pz = z + ca * Math.sin(a0) + sa * Math.cos(a0);
            B.push([px, pkGround(px, pz) + 0.02, pz]); M.push([x + (px - x) * 0.6, y + hh * (0.6 + U() * 0.25), z + (pz - z) * 0.6]); }
          if (PL) { plBrin(x, z, rr, hh, ex, a0, PK_REDKO ? [c[0] * 1.5, c[1] * 1.3, c[2] * 1.62] : [c[0] * 1.3, c[1] * 1.08, c[2] * 1.14], plH(x, z, 5521)); continue; }
          const jc = PK_LEPO ? [c[0] * 0.92, c[1] * 0.84, c[2] * 0.78] : c, cB = sh(jc, 0.62), cM = jc, cT = sh(jc, 1.12);
          for (let k = 0; k < n; k++) { const j = (k + 1) % n; g.quadO(B[k], B[j], M[j], M[k], null, inn, null, [cB, cB, cM, cM]); g.triO(M[k], M[j], top, cM, inn, cM, cT); }
        } else if (u < 0.58) {   // a fallen, weathered log (its root plate on some), across the slope
          const L = 3 + U() * 5.5, rb = 0.14 + U() * 0.14, ca = Math.cos(a0), sa = Math.sin(a0), p0 = [x - ca * L / 2, 0, z - sa * L / 2], p1 = [x + ca * L / 2, 0, z + sa * L / 2];
          p0[1] = pkGround(p0[0], p0[2]) + rb * 0.75; p1[1] = pkGround(p1[0], p1[2]) + rb * 0.75;
          if (Math.abs((p0[1] + p1[1]) / 2 - y - rb * 0.75) > 0.35 || pkNear(p0[0], p0[2]).dd < 1.8 || pkNear(p1[0], p1[2]).dd < 1.8 || pkNear(x, z).dd < 1.8 || excluded(p0[0], p0[2]) || excluded(p1[0], p1[2])) continue;
          nat.log++; const g = scen.get(x, z), c = vary(logC, U, 0.18), ct = sh(c, 1.25), cb = sh(c, 0.55), end = [0.72, 0.6, 0.44], n = 5, px = -sa, pz = ca, ring = (p, r) => { const a = []; for (let k = 0; k < n; k++) { const t = k / n * TAU + 0.3; a.push([p[0] + px * Math.cos(t) * r, p[1] + Math.sin(t) * r, p[2] + pz * Math.cos(t) * r]); } return a; };
          if (PL) plHlod(g, x, z, p0, p1, rb, 823); const g0 = g; { const g = PL ? plSlep : g0;
          const A0 = ring(p0, rb), A1 = ring(p1, rb * 0.8), mid = [(p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, (p0[2] + p1[2]) / 2], cl = (p, q) => p[1] > q[1] + 0.02 ? ct : p[1] < q[1] - rb * 0.3 ? cb : c;
          for (let k = 0; k < n; k++) { const j = (k + 1) % n; g.quadO(A0[k], A1[k], A1[j], A0[j], null, mid, null, [cl(A0[k], p0), cl(A1[k], p1), cl(A1[j], p1), cl(A0[j], p0)]); }
          for (let k = 1; k < n - 1; k++) { g.triO(A0[0], A0[k], A0[k + 1], end, mid); g.triO(A1[0], A1[k], A1[k + 1], sh(end, 0.9), mid); } }
          if (U() < 0.3) { const rp = rb * 4, q = [p0[0] - ca * 0.1, p0[1] - rb * 0.2, p0[2] - sa * 0.1], rs = [];   // the root plate: a ragged disc standing up at one end
            for (let k = 0; k < 6; k++) { const t = k / 6 * TAU; rs.push([q[0] + px * Math.cos(t) * rp * (0.7 + U() * 0.4), Math.max(pkGround(q[0], q[2]) - 0.1, q[1] + Math.sin(t) * rp * (0.7 + U() * 0.4)), q[2] + pz * Math.cos(t) * rp * (0.7 + U() * 0.4)]); }
            const rc = [0.36, 0.28, 0.2], ic = [q[0] + ca, q[1], q[2] + sa], oc = [q[0] - ca, q[1], q[2] - sa];
            for (let k = 0; k < 6; k++) { const j = (k + 1) % 6; g.triO(rs[k], rs[j], q, rc, ic); g.triO(rs[k], rs[j], q, sh(rc, 0.8), oc); } }
        }
      }
    }
    yield;

    /* ---- knockable props' kinds are Core's; finish the meshes ---- */
    const sceneryGroup = new THREE.Group(); root.add(sceneryGroup);
    scen.addTo(sceneryGroup, matV, true, true);
    const plDa = !!PL; if (PL) root.add(plTo(sceneryGroup, T, out.hillProbe));
    out.dyn.pkOps.cast = { list: sceneryGroup.children.map(m => [m, m.geometry.boundingSphere]), fr: new THREE.Frustum(), pm: new THREE.Matrix4(), v: new THREE.Vector3(), sp: new THREE.Sphere(), sun: null };   // (pkOpsCast: which chunks cast)
    { const ops = out.dyn.pkOps; out.dyn.afterCam = (cam, car) => pkOpsCast(ops, cam, car); }
    { const G = P.G, grp = out.ground, add = (g) => { const m = new THREE.Mesh(g, tMat); m.receiveShadow = true; m.matrixAutoUpdate = false; grp.add(m); };   // the terrain tiles, the verge and the far scenery in them
      const blocks = new Map();   // the coarse tiles far from the road in blocks of 2 x 2 (one draw call; deep in the haze, only the portrait chase view looks that far)
      for (const [ti, tj, st] of tiles) { const k = tj * G.ntx + ti, g = pkTileGeo(ti, tj, st, flat.get(k)); flat.delete(k);
        if (st === 1) { add(g); continue; } const b = Math.floor(ti / 2) + ',' + Math.floor(tj / 2); let L = blocks.get(b); if (!L) blocks.set(b, L = []); L.push(g); }
      for (const L of blocks.values()) {
        if (L.length === 1) { add(L[0]); continue; }
        let nv = 0, ni = 0; for (const g of L) { nv += g.attributes.position.count; ni += g.index.count; }
        const m = new THREE.BufferGeometry(), idx = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let o = 0, oi = 0;
        for (const [a, n] of [['position', 3], ['normal', 3], ['color', 3], ['uv', 2], ['steep', 1], ...(P.tk ? [['cover', 2]] : [])]) { const A = new Float32Array(nv * n); let q = 0; for (const g of L) { A.set(g.attributes[a].array, q); q += g.attributes[a].array.length; } m.setAttribute(a, new THREE.BufferAttribute(A, n)); }
        for (const g of L) { const I = g.index.array; for (let q = 0; q < I.length; q++) idx[oi++] = I[q] + o; o += g.attributes.position.count; g.dispose(); }
        m.setIndex(new THREE.BufferAttribute(idx, 1)); m.computeBoundingSphere(); add(m); }
      for (const f of flat.values()) add(pkTileGeo(0, 0, 0, f)); }   // (on a tile that is not built: a mesh of its own)
    ban.addTo(new THREE.MeshLambertMaterial({ map: pkAtlas(cpAlt), vertexColors: true, side: THREE.FrontSide }));
    pkRazredci(CR); crowdFinish(CR, root, out);
    { // the spectators in smaller cells than the shared layer's 128 m chunks: a view only ~60 m across sees a tenth of such a chunk's people in the W's, and the vertices are paid per chunk
      const grp = root.getObjectByName('crowds'), C = 40, m4 = new THREE.Matrix4(), c3 = new THREE.Color();
      for (const im of grp.children.slice()) {
        if (!im.isInstancedMesh || im.name !== 'crowd') continue;
        const M = im.instanceMatrix.array, A = im.geometry.getAttribute('aCrowd').array, IC = im.instanceColor.array, ox = im.position.x, oz = im.position.z, cells = new Map();
        for (let q = 0; q < im.count; q++) { const k = Math.floor((M[q * 16 + 12] + ox) / C) + ',' + Math.floor((M[q * 16 + 14] + oz) / C); let L = cells.get(k); if (!L) cells.set(k, L = []); L.push(q); }
        if (cells.size < 2) continue;
        const base = im.geometry, fg = new THREE.BufferGeometry(); fg.setAttribute('position', base.attributes.position); fg.computeBoundingSphere(); const bs = fg.boundingSphere;   // (the figure's own sphere)
        grp.remove(im);
        for (const L of cells.values()) {   // (as IChunks: the instances round the cell's centre, a sphere round them scaled by the largest instance)
          let cx = 0, cz = 0, y0 = 1e9, y1 = -1e9, r = 0, sm = 0;
          for (const q of L) { const o = q * 16; cx += M[o + 12] + ox; cz += M[o + 14] + oz; y0 = Math.min(y0, M[o + 13]); y1 = Math.max(y1, M[o + 13]); sm = Math.max(sm, Math.hypot(M[o], M[o + 1], M[o + 2]), Math.hypot(M[o + 4], M[o + 5], M[o + 6])); }
          cx /= L.length; cz /= L.length; for (const q of L) r = Math.max(r, Math.hypot(M[q * 16 + 12] + ox - cx, M[q * 16 + 14] + oz - cz));
          const g = new THREE.BufferGeometry(); for (const a in base.attributes) if (a !== 'aCrowd') g.setAttribute(a, base.attributes[a]); if (base.index) g.setIndex(base.index);
          const ac = new Float32Array(L.length * 2), n = new THREE.InstancedMesh(g, im.material, L.length);
          L.forEach((q, t) => { m4.fromArray(M, q * 16); m4.elements[12] += ox - cx; m4.elements[14] += oz - cz; n.setMatrixAt(t, m4); ac[t * 2] = A[q * 2]; ac[t * 2 + 1] = A[q * 2 + 1]; n.setColorAt(t, c3.setRGB(IC[q * 3], IC[q * 3 + 1], IC[q * 3 + 2])); });
          g.setAttribute('aCrowd', new THREE.InstancedBufferAttribute(ac, 2)); const ym = (y0 + y1) / 2;
          g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, ym + bs.center.y * sm, 0), Math.hypot(r + bs.radius * sm, (y1 - y0) / 2 + bs.radius * sm));
          n.name = 'crowd'; n.frustumCulled = true; n.castShadow = false; n.receiveShadow = true; n.position.set(cx, 0, cz); n.updateMatrix(); n.matrixAutoUpdate = false; grp.add(n);
        }
      }
    }
    yield;

    pkCrowd7(K);   // (round 7: the spectators react to the car, camera flashes, the groups for the cheer's sound)

    pkWeather(K);

    pkAmbient(K);

    pkSummit6(K);

    pkMoving(K);
    yield;

    if (rastje) out.rastje = rastje;   // (Realizem G: read by the tests and the docs)
    if (plDa) PL = { a: new Chunks(110, true), b: plZam(660), r: new Chunks(110), s: plZam(440), hp: out.hillProbe };   // (the ponderosa pines' needles)
    const rob = (x, z) => { const b = PL.b.get(x, z); (PL.rob = PL.rob || []).push([b, b.P.length]); return b; };
    const chB = PK_LEPO ? API.chaseBt : null; if (chB) chB.mehka = () => {}; if (chB && plDa) { chB.snop = (g, x, y, z, w, h, col, R) => { R(); if (Math.min(...pkGCol(x, z)) > 0.62) return; plTuft(rob(x, z), 5, x, y, z, w * 1.15, h * 1.2, plK(col, 1.6), 3, plH(x, z, 6301), 0.45); };
      chB.bush = (g, x, y, z, w, h, col, R) => { R(); if (Math.min(...pkGCol(x, z)) > 0.62) return; plTuft(rob(x, z), 4, x, y, z, w * 0.95, h * 1.25, plK(col, 1.35), 3, plH(x, z, 6302), 0.7); }; }   // (the roadside's tufts and cushions: leaf cards, one draw each as the cones they replace)
    // (asphalt road: no flat patches of litter, gravel and tundra: the ground's own material has them, PKLEZI; the same random draws)
    try { if (World.ext && World.ext.goreRob && World.ext.goreRob.pkLC) World.ext.goreRob({ excluded, root, out }, 'pikes', { gH: pkGround, slope: pkSlope, lc: World.ext.goreRob.pkLC(pkGround, pkSlope, pkTreeline), near: pkNear }); }
    finally { if (chB) { chB.mehka = null; if (plDa) chB.snop = chB.bush = null; } }   // (the roadside ground for the chase camera: js/world-chase-bt16.js)
    if (plDa) { out.plOb = plOb(T, excluded); out.plBloki = plBloki(T, excluded); const g2 = new THREE.Group(); root.add(g2); root.add(plTo(g2, T, out.hillProbe)); }
    out.stats = { trees: nTrees, tiles: P.G.on.reduce((a, b) => a + b, 0), farTiles: nFar, rails: +(nRail / (2 * N)).toFixed(3) };   // (read by the tests)
    return out;
  }

  Object.assign(API, { pkAmbientUpdate, pkGround, pkGroundMat, pkMean: () => pkGMean, pkMovingUpdate, pkOpsUpdate, pkSummitUpdate, pkTex, pkWeatherUpdate, pkWildlifeUpdate });   // (what World and the other worlds use of this one)
  Object.defineProperties(API, { PK: { get: () => PK, set: (v) => { PK = v; } }, pkGMean: { get: () => pkGMean, set: (v) => { pkGMean = v; } } });
  World.keep('PK', 'pikes');   // (its grids kept between its builds; World.build frees the others': tools/razdeli-proge.mjs)
  World.ext.pikes = (scene, tex, opts) => buildPikes(scene, tex, opts);
  World.ext.pikesTla = (x, z) => pkGround(x, z);   // the built ground's height at a point (the survey of the roadside ground: tools/pikes/teren-igra.mjs)
})();
