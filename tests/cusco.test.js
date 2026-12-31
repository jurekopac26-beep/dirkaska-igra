// Cusco, Peru: a short road of docs/gorske-proge.md (track 21). The checks every such road has (tests/lib/gore.js: the name, the four ways
// to drive it, 2.9-3.05 km (extended 9. 12. 2026 to the junction with PE-28G), the data of the import, the bends, the legs apart, a whole race and a duel in the traffic on autopilot, the medals)
// and this road's own below: the landmark (the walls of Sacsayhuamán, js/world-cusco.js) early in the race, near the road.
//   node tests/cusco.test.js
'use strict';
const fs = require('fs'), path = require('path');
const { goreTrack } = require('./lib/gore.js');
const G = goreTrack('cusco', [2900, 3050]);
{
  // the walls' points (as the builder has them) and the race's road: the nearest the walls come, where in the race, how far from the road
  const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'world-cusco.js'), 'utf8'), T = G.T;
  const walls = [...src.matchAll(/p: \[([-\d.,\s]+)\]/g)].map(m => m[1].split(',').map(Number));
  const near = walls.map(p => { let b = 1e9, bs = 0; for (let k = 0; k + 1 < p.length; k += 2) for (let i = 0; i < T.px.length; i++) {
    const s = i * T.len / T.px.length; if (s < T.startS || s > T.finishS) continue; const d = Math.hypot(T.px[i] - p[k], T.pz[i] - p[k + 1]); if (d < b) { b = d; bs = s; } }
    return [b, (bs - T.startS) / T.raceLen]; });
  const best = near.reduce((a, c) => c[0] < a[0] ? c : a, [1e9, 0]);
  G.check('landmark: three walls of Sacsayhuamán, the nearest within 25-60 m of the road, 5-30 % into the race', walls.length === 3 && best[0] > 15 && best[0] < 60 && best[1] > 0.05 && best[1] < 0.3,
    `${walls.length} walls, ${best[0].toFixed(0)} m from the road at ${(best[1] * 100).toFixed(0)} %`);
}
{
  // the points of interest along the race (names: d in order, inside the race, each with the commentator's lines) and the view past the
  // corridor (farDem: Copernicus GLO-30, nx x nz heights of 2 bytes) and the valley under the road (js/world-dolina-bt.js IDS)
  const def = G.def, T = G.T, N = def.names || [];
  const ok = N.length === 15 && N.every((p, i) => typeof p.n === 'string' && p.d > 0 && p.d < T.raceLen && (i === 0 || p.d > N[i - 1].d + 30)
    && Array.isArray(p.say) && p.say.length >= 1 && p.say.every(l => typeof l === 'string' && l.length > 10));
  G.check('names: 15 points of interest in the race order, 30 m apart or more, each with a line for the commentator', ok, N.map(p => p.d).join(', '));
  const F = def.farDem, bytes = F && Buffer.from(F.b64, 'base64').length;
  G.check('farDem: a grid of 200 m, 81 x 81 heights, ~16 km across, round the road', !!F && F.cell === 200 && bytes === F.nx * F.nz * 2
    && F.x0 < Math.min(...T.px) && F.z0 < Math.min(...T.pz) && F.x0 + (F.nx - 1) * F.cell > Math.max(...T.px) && F.z0 + (F.nz - 1) * F.cell > Math.max(...T.pz),
    F ? `${F.nx} x ${F.nz}, ${bytes} bytes` : 'none');
  const bt = fs.readFileSync(path.join(__dirname, '..', 'js', 'world-dolina-bt.js'), 'utf8');
  G.check('the valley under the road: cusco in js/world-dolina-bt.js', /const IDS = \[[^\]]*'cusco'/.test(bt));
}
{
  // the boulders sunk in the slope (rocksIn): Cusco and Ujarrás only. The hook for the soft-edged patches (mehka): Cusco, the Nordschleife and Pikes Peak; each
  // clears it after its own build, so that it never reaches the next world
  const js = path.join(__dirname, '..', 'js'), rd = f => fs.readFileSync(path.join(js, f), 'utf8');
  const users = re => fs.readdirSync(js).filter(f => /^world.*\.js$/.test(f) && re.test(rd(f))).join();
  const MEHKA = ['world-bikernieki-videz7.js', 'world-cusco.js', 'world-isalo.js', 'world-izoard-obcestje.js', 'world-kotor.js', 'world-llogara-obcestje.js', 'world-nring.js', 'world-pikes.js', 'world-quezaltepeque.js', 'world-riohondo-realizem.js', 'world-sacalobra-videz.js', 'world-seoul.js', 'world-sosnova.js', 'world-tianmen.js'], leak = MEHKA.filter(f => { const s = rd(f).replace(/\.mehka = (?=(?:\w+\.\w+ = )+null)/g, '.mehka = null, '); return !(Math.max(...['null', 'was', 'old['].map(v => s.lastIndexOf('.mehka = ' + v)), s.lastIndexOf('[B.mehka, B.snop, B.bush] = old;')) > s.lastIndexOf('.mehka = (')); });
  G.check('the shared switches: rocksIn in js/world-cusco.js and js/world-ujarras.js only; mehka in the known files only, each of which clears it or puts the previous one back', users(/rocksIn: true/) === 'world-cusco.js,world-ujarras.js' && users(/\.mehka = /) === MEHKA.join() && !leak.length,
    users(/rocksIn: true/) + ' | ' + users(/\.mehka = /) + ' | not cleared: ' + (leak.join() || 'none'));
  G.check('no rock reaches onto a path (rockOff): js/world-cusco-obcestje.js only; the paths stop before the terraces (naTerasi)', users(/rockOff,/) === 'world-cusco-obcestje.js' && /RE\.naTerasi\(x, z, hw\)/.test(rd('world-cusco-obcestje.js')) && users(/stats: null, naTerasi/) === 'world-cusco-realizem.js', users(/rockOff,/));
  G.check('the side roads\' mouths in small triangles (mouthFine): js/world-cusco.js only', users(/mouthFine: true/) === 'world-cusco.js', users(/mouthFine: true/));
  // the earth paths of 23. 12. 2026 (OSM): each that leaves the road begins on it or by its edge
  const W = rd('world-cusco-obcestje.js'), far = ['w691120617', 'w691120616', 'w1184905365', 'w1039912211', 'w1185064183', 'w1039906929'].map(id => {
    const a = new RegExp('\\[3, ([-\\d.]+), ([-\\d.]+),[^\\]]*\\],? *\\]?;? *// ' + id).exec(W); if (!a) return 1e9;
    let b = 1e9; for (let i = 0; i < G.T.px.length; i++) b = Math.min(b, Math.hypot(G.T.px[i] - a[1], G.T.pz[i] - a[2])); return b; });
  G.check('the earth paths begin at the road (within 8 m of its middle)', far.every(v => v < 8), far.map(v => v.toFixed(1)).join(', '));
  // the volleyball courts, from OSM: seven, each about 5.6 x 11.2 m; four have a corner 3.3-4.6 m from the road's middle (the game's
  // asphalt is 3.8 m to a side), so three are drawn
  const T = G.T, m = rd('world-cusco-realizem.js').match(/const COURTS = (\[[\s\S]*?\]) *\];/), C = m ? JSON.parse(m[1].replace(/\/\/.*$/gm, '') + ']') : [];
  const d = C.map(c => Math.min(...[0, 2, 4, 6].map(q => { let b = 1e9; for (let i = 0; i < T.px.length; i++) b = Math.min(b, Math.hypot(T.px[i] - c[q], T.pz[i] - c[q + 1])); return b; })));
  G.check('courts: seven, 5-6 x 10.5-12 m, three of them clear of the asphalt', C.length === 7 && d.filter(v => v > 4.8).length === 3 && C.every(c => { const a = Math.hypot(c[2] - c[0], c[3] - c[1]), b = Math.hypot(c[4] - c[2], c[5] - c[3]); return a > 5 && a < 6 && b > 10.5 && b < 12; }),
    d.map(v => v.toFixed(1)).join(', ') + ' m from the middle');
  // the third phase, 23. 12. 2026 (the user's choices): the shoulder grey as Tianmen's (the tint against the gravel texture's brown), and the tree
  // row w1039912209 moved out past the barrier line, over the stretch OSM has it on
  G.check('the shoulder is tinted grey (bluer than red, against the brown texture)', /road: \{[^}]*shoulder: \[0\.86, 1\.02, 1\.26\]/.test(rd('world-cusco.js')));
  const ro = /const ROWOUT = \[(\d+), (\d+), 1, ([\d.]+)\]/.exec(rd('world-cusco-realizem.js'));
  G.check('the tree row w1039912209: 2367-2529 m, right, 1-3 m past the barrier line', !!ro && +ro[1] === 2367 && +ro[2] === 2529 && +ro[3] >= 1 && +ro[3] <= 3, ro ? ro.slice(1).join(', ') : 'none');
  // the answers of 23. 12. 2026: the edge lines white beside the yellow middle line (a switch only Cusco sets), and inside the hairpin at
  // 2394 m, where under 1 m is left past both arms' barrier lines, one tree of the row instead of none
  G.check('the edge lines are white, the middle line yellow (edgeC: js/world-cusco.js only)', /road: \{ line: 'yellow', edgeC: 'white'/.test(rd('world-cusco.js')) && users(/edgeC: '/) === 'world-cusco.js', users(/edgeC: '/));
  { const i0 = T.idx(T.startS + 2367), nb = [1e9, 0]; for (let m = 2367; m <= 2423; m += 8) { const i = T.idx(T.startS + m); for (let j = 0; j < T.px.length; j++) if (Math.abs(j - i) > 12) { const d = Math.hypot(T.px[j] - T.px[i], T.pz[j] - T.pz[i]); if (d < nb[0]) { nb[0] = d; nb[1] = T.br[i] + T.bl[j]; } } }
    G.check('the hairpin at 2394 m: the arms\' barrier lines all but meet on the inside (why 7 of the row\'s 21 trees are left out)', i0 >= 0 && nb[0] < nb[1] + 2 && /const ROWIN = 0\.7;/.test(rd('world-cusco-realizem.js')), nb.map(v => v.toFixed(1)).join(' m apart, barriers '));
  }
  // 27. 12. 2026: the soft dark foot lies only under the trees still planted (RASTE, after the world's thinning), never under all the places (MESTA)
  { const c = rd('world-cusco.js'), f = c.slice(c.indexOf('function stiki('), c.indexOf('let EVK = null'));
    G.check('the dark feet of the trees: only under the planted ones', /RASTE\.length/.test(f) && !/MESTA/.test(f) && /tk\.map\.values\(\)/.test(c)); }
  // 28. 12. 2026: the limestone outcrops, the scrub and the ichu have their own random row (what stood before stays where it was) and start past the barrier line
  { const c = rd('world-cusco.js'), f = c.slice(c.indexOf('const kope = '), c.indexOf('the roadside, drawn by the track itself')), o = /, ([\d.]+) \+ [\d.]+ \* H\(k, 73\)/.exec(f);
    G.check('outcrops and ichu: an own random row, the outcrops at least 5 m past the barrier line, fewer pieces on LOW', /R = rng\(5507\)/.test(f) && !!o && +o[1] >= 5 && /kart = NIZKA \? 3 : 5/.test(f) && /!prosto\(x, z, 1\.6 \+ L\)/.test(f)); }
  // the materials seen from close by: one picture for the leaves, the grass, the bark and the limestone (no draw call more); its parts do not overlap
  { const c = rd('world-cusco.js'), m = /KAMEN = \[([\d.]+), ([\d.]+)\], LUB = \[([\d.]+), ([\d.]+)\]/.exec(c), a = m ? m.slice(1).map(Number) : [];
    G.check('one picture: the leaves up to 0.5, then the bark, then the limestone', !!m && a[2] > 0.5 && a[2] < a[3] && a[3] < 576 / 1024 && a[0] > 576 / 1024 && a[0] < a[1] && a[1] < 1, a.join(', '));
    G.check('the limestone blocks: drawn with the picture, a plain core casts the shadow', /klada\(ch\.get\(x, z\), ctx\.scen\.get\(x, z\)/.test(c)); }
}
// no invisible fence (the user's decision of 31. 12. 2026 for Isuna and the roads like it, K1700): def.unfenced, a car too far off the road is put back
// on it (Race._offRoad, as on Killar); what is drawn still holds a car: the guard rails, the crowd fences, the retaining wall (def.rock, tools/cusco-ovire.mjs)
{
  const { seeded, DT } = require('./lib/sim.js'), path = require('path'), { spawnSync } = require('child_process');
  const { C, T, check } = G, orig = Math.random;
  const race = (s, d, turn, v) => {   // the player alone, its middle d metres right of the road's middle, turned by turn from the road's direction
    Math.random = seeded(3);
    const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, tt: true, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, damage: 2 }), P = r.player; r.start();
    const i = T.idx(s), h = T.hd[i] + turn; P.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v;
    return { r, P, i };
  };
  const go = (m, side, v = 18) => {   // off the road for up to 4 s: how far out, the hit, put back or not and how it stands then
    const s = T.startS + m, { r, P } = race(s, side * (T.w - 1.5), side * 0.35, v); let out = -1e9, wall = 0, past = -1e9, hit = null;   // (hit: how far past the barrier line at the first touch)
    for (let k = 0; k < 480 && !P.offN; k++) { Math.random = seeded(100 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; r.step(DT); wall = Math.max(wall, P.hitWall || 0); P.hitWall = 0; if (!P.offN) { out = Math.max(out, side * P.q.d - T.w); past = Math.max(past, side * P.q.d - (side > 0 ? P.q.br : P.q.bl)); if (wall && hit == null) hit = past; } }
    Math.random = orig; const q = T.query(P.x, P.z, P.q.i, {});
    return { m, side, out, past, hit, wall, put: P.offN || 0, on: Math.abs(q.d) < T.w && Math.cos(P.h - T.hd[q.i]) > 0.99, along: q.s - s, dmg: P.dmg };
  };
  const txt = (x) => `${x.m}${x.side > 0 ? 'R' : 'L'} out ${x.out.toFixed(1)}, past ${x.past.toFixed(1)} m${x.wall ? ' WALL' : ''}${x.put ? ' put back' : ''}`;
  const stand = (m, off) => { const { r, P } = race(T.startS + m, T.w + off, 0, 0); for (let k = 0; k < 120; k++) { Math.random = seeded(700 + k); P.inThr = 0; P.inBrk = 1; P.inSteer = 0; r.step(DT); } Math.random = orig; return P.offN || 0; };
  const free = [[120, 1], [300, 1], [760, -1], [800, 1], [1150, 1], [1200, -1], [1900, 1], [2150, -1], [2600, 1]].map(([m, sd]) => go(m, sd));
  check('no invisible fence: off the road where nothing is drawn, no wall; put back on the road, along it, undamaged', free.every(x => !x.wall && x.put === 1 && x.on && !x.dmg && x.out >= 10 && x.along > -5), free.map(txt).join(', '));
  check('off the road for good only past 10 m from its edge: standing 9 m from it a car stays, 11 m from it it is put back', [300, 1900].every(m => stand(m, 9) === 0 && stand(m, 11) >= 1));
  const held = [[-14, 1], [-14, -1], [100, -1], [250, -1], [400, -1], [2420, 1]].map(([m, sd]) => go(m, sd, 25));
  check('what is drawn holds a car: the crowd fences at the start, the guard rails', held.every(x => x.hit != null && x.hit < 1), held.map(x => `${x.m}${x.side > 0 ? 'R' : 'L'} ${x.hit == null ? 'through' : x.hit.toFixed(1) + ' m'}`).join(', '));
  const t = spawnSync(process.execPath, [path.join(__dirname, '../tools/cusco-ovire.mjs'), '--check'], { encoding: 'utf8' });
  check('def.rock follows the rails, the crowd fences, the walls and the houses (tools/cusco-ovire.mjs --check)', t.status === 0, t.status ? (t.stdout + t.stderr).trim().split('\n').pop() : '');
}
G.done();
