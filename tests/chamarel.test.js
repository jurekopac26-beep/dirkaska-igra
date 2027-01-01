// Chamarel, Mavricij: an open road with four ways to drive it on one card, as Džebel Hafit (def.modes: the race, the time trial, the duel in
// the traffic and the run from the police). The road: the real line of the road from the south-west coast of Mauritius above Case Noyale up the
// forested wall of the highlands to the plateau of Chamarel, at full scale and about 5.0 km: from above the coast (~34 m) through the forest and
// the three hairpins, past the viewpoint at the top of the climb (~300 m), down into the village of Chamarel and up again toward Plaine
// Champagne, to the line (~373 m). Its data as tools/proga-podatki.py wrote it and the shared world of the passes (js/world-prelaz.js, with
// Chamarel's viewpoint and sugar cane in js/world-chamarel.js) reads it: the terrain's rows, the land cover's run-length code (8 classes: the
// forest most of it), the satellite colours, the far view's grid (the ocean off the coast in it), the map's buildings (OpenStreetMap's only).
// No fall anywhere (only Killar has one). Left-hand traffic (def.leftHand), as on Mauritius. A whole race (12 AI + the player on autopilot):
// every car finishes and pulls up in its own slot past the line; a whole duel in the traffic on autopilot: both reach the line and the traffic
// keeps moving. The medal times of the time trial: the stock rally car on the autopilot.
//   node tests/chamarel.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'chamarel'), T = new C.Track(def);
const opts = (o) => Object.assign({ numAI: 12, playerGrid: 12, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1 }, o);
const wrap = (a) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));
const altD = (d) => T.altAt(T.hy[T.idx(T.startS + d)]);

// 1. the track: an open road, four ways to drive it, its checkpoints; at full scale, about 5.0 km; its name as the rules want it; no sea
// along the road; left-hand traffic; no fall off the edge (the rule: only Killar), only what is drawn holds a car (section »no invisible fence«)
check('track: an open road with four ways to drive it (def.modes: race, time trial, traffic), 4 checkpoints, two narrow lanes, named "Kraj, Država", no sea, left-hand traffic',
  def.open && !def.timeTrial && (def.modes || []).join(',') === 'race,tt,traffic' && T.cpS.length === 4 && T.w === 4.5 && def.name === 'Chamarel, Mavricij' && def.en.name === 'Chamarel, Mauritius' && !def.sea && def.leftHand === true,
  `race ${Math.round(T.raceLen)} m, ${T.cpS.length} checkpoints, ${def.alt.join(' -> ')} m, modes ${(def.modes || []).join(',')}`);
check('track: from above the coast (~34 m) up the hairpins, through Chamarel, to the line toward Plaine Champagne (~373 m), 4.9-5.1 km', Math.abs(def.alt[0] - 34) < 3 && Math.abs(def.alt[1] - 372.6) < 3 && T.raceLen > 4900 && T.raceLen <= 5100 && Math.abs(T.altAt(T.hFinish) - def.alt[1]) < 0.5,
  `${Math.round(T.raceLen)} m, ${def.alt[0]} -> ${def.alt[1]} m`);
check('track: no fall off the edge anywhere (no def.drops, no drop point: only Killar has one)', !def.drops && T.dropAt === null, `drops ${JSON.stringify(def.drops)}, dropAt ${T.dropAt}`);
check('track: not in the big championship (an open road is no circuit)', !C.CHAMPS.find(s => s.id === 'veliko').tracks.includes('chamarel'));

// 2. the names on the HUD (Case Noyale, the forest, the switchbacks, the viewpoint, Chamarel, toward Plaine Champagne), each
// sign's height the road's own metres (def.alt: the finish to a tenth, so the climb between start and finish is not scaled: altAt); the grades
{
  const nm = T.names.map(q => q.n), num = (q) => Number(q.n.replace(/^.* · /, '').replace(/ m$/, '').replace('.', ''));
  const signs = T.names.every(q => !/ · \d/.test(q.n) || Math.abs(num(q) - altD(q.d)) < 1.5), want = ['Case Noyale', 'Gozd', 'Grmovje', 'Serpentine', 'Druga serpentina', 'Tretja serpentina', 'Razgledišče', 'Pešpot', 'Chamarel', 'Cerkev', 'Postajališče', 'Proti Plaine Champagne', 'Gozd nad Rivière Noire'];
  check('names: the HUD and the commentator know them (Case Noyale, the forest, the scrub, three hairpins, the viewpoint, the footpath, Chamarel, the church, the lay-by, toward Plaine Champagne, the forest of the gorges), in order, each height the road\'s, no person\'s or firm\'s name',
    nm.length === 13 && want.every((w, k) => nm[k] === w || nm[k].startsWith(w + ' · ')) && nm.filter(q => / · \d/.test(q)).length === 3 && T.names.every((q, k) => !k || q.d > T.names[k - 1].d) && T.names[T.names.length - 1].d <= T.raceLen && signs && T.names.every(q => q.say && q.say.length >= 2),
    nm.join(' | '));
  // the grades: up to ~13 % in the hairpins, down to ~9 % into the village; ~339 m up from the start to the line
  let gmax = -1, gmin = 1; for (let i = T.startIdx; i < T.finishIdx; i++) { gmax = Math.max(gmax, T.grade[i]); gmin = Math.min(gmin, T.grade[i]); }
  check('grades: up to ~13 % in the hairpins, down to ~9 % into the village of Chamarel; ~339 m up from the start to the line', gmax > 0.11 && gmax < 0.14 && gmin < -0.06 && gmin > -0.11 && Math.abs(altD(T.raceLen) - altD(0) - 338.6) < 5,
    `steepest ${(gmax * 100).toFixed(1)} % up, ${(gmin * 100).toFixed(1)} % down, ${altD(0).toFixed(1)} -> ${altD(T.raceLen).toFixed(1)} m`);
}

// 3. the data for the shared world of the passes (tools/proga-podatki.py): the terrain rows, the land cover cell for cell (the forest most of
// it, the grass and the shrubs, the village), one satellite colour per terrain cell near the road, the far view's grid (the ocean off the
// coast), the map's buildings
{
  const D = def.dem, L = def.lc, A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const rows = D.rows.length === D.nz && D.rows.every(([a, k]) => a >= 0 && a + k <= D.nx), cellsNear = D.rows.reduce((s, r) => s + r[1], 0), res = Buffer.from(D.res, 'base64').length === cellsNear;
  let cells = 0, maxC = 0; const cnt = new Array(8).fill(0);
  for (let p = 0; p < L.rle.length;) { const s = A64.indexOf(L.rle[p++]); let k = (s & 7) + 1; if ((s & 7) === 7) { let e; do { e = A64.indexOf(L.rle[p++]); k += e; } while (e === 63 && p < L.rle.length); } cells += k; maxC = Math.max(maxC, s >> 3); cnt[s >> 3] += k; }
  check('data: the terrain rows and residuals, the land cover cell for cell (the forest most of it, the grass and the shrubs, a little built-up, a little water)', rows && res && cells === L.nx * L.nz && maxC <= 7 && cnt[1] > cells * 0.6 && cnt[0] + cnt[2] > cells * 0.2 && cnt[3] > cells * 0.003 && cnt[5] > 0,
    `dem ${D.nx}x${D.nz}, lc ${L.nx}x${L.nz} (${cells} cells: grass ${cnt[0]}, forest ${cnt[1]}, shrubs ${cnt[2]}, built-up ${cnt[3]}, rock ${cnt[4]}, water ${cnt[5]}, scree ${cnt[7]})`);
  check('data: the ground\'s satellite colours, one (RGB 5-6-5) per terrain cell near the road', Buffer.from(def.col.b64, 'base64').length === 2 * cellsNear, `${cellsNear} cells`);
  const F = def.farDem, nf = F.nx * F.nz; let wet = 0; for (let k = 0, v = 0; k < F.lake.length; k++) { if (v) wet += F.lake[k]; v ^= 1; }
  check('data: the far view (~9 km round on a 250 m grid, heights 2 bytes a node), the ocean off the south-west coast in it', Buffer.from(F.b64, 'base64').length === 2 * nf && F.lake.reduce((a, b) => a + b, 0) === nf && F.cell === 250 && F.lo <= 1 && wet > nf * 0.2,
    `${F.nx}x${F.nz}, lowest ${F.lo} m, ${wet} wet nodes`);
  check('data: the map\'s buildings (OpenStreetMap\'s own: tools/proga-podatki.py keeps no others: the houses of Chamarel by the road) and the car parks', (def.bld || []).length >= 40 && (def.pulls || []).length >= 1,
    `${(def.bld || []).length} buildings, ${(def.pulls || []).length} car parks`);
  // the village church (js/world-chamarel.js CHURCH_S: the one map footprint within 45 m of the road at s 3667 is drawn as the church): exactly
  // one there, ~25 m off the left side by the junction, a big footprint; the HUD's »Cerkev« at the same place
  const ci = T.idx(T.startS + 3667), near = (def.bld || []).filter(b => Math.hypot(b[0] - T.px[ci], b[1] - T.pz[ci]) < 45);
  const cq = near.length === 1 ? T.query(near[0][0], near[0][1], ci, {}) : null, cs = cq ? cq.s - T.startS : NaN, cn = T.names.find(q => q.n === 'Cerkev');
  check('data: the church, one map footprint by the junction (~25 m off the left side), the HUD\'s name at the same place',
    near.length === 1 && Math.abs(cs - 3667) < 30 && cq.d < -15 && cq.d > -40 && near[0][2] * near[0][3] > 150 && !!cn && Math.abs(cn.d - cs) < 60,
    `${near.length} footprint(s) within 45 m${cq ? `, at ${cs.toFixed(0)} m, ${cq.d.toFixed(1)} m off, ${near[0][2]}x${near[0][3]} m` : ''}, »Cerkev« at ${cn ? cn.d : '-'} m`);
}

// 4. the open road's traffic: cars, vans and buses both ways, cyclists; vehicles on their own (left) halves of the road (Mauritius drives on the left)
{
  const orig = Math.random; Math.random = seeded(3);
  const d = new C.Race(T, opts({ numAI: 1, playerGrid: 2, traffic: true, damage: 2 })), tf = d.tf;
  Math.random = orig;
  const cars = tf.veh.filter(v => v.kind === 0), vans = tf.veh.filter(v => v.kind === 1), buses = tf.veh.filter(v => v.kind === 2), bikes = tf.veh.filter(v => v.kind === 4);
  check('traffic: cars, vans and buses both ways, cyclists, everyone on the left half', tf.veh.length > 8 && cars.length > 0 && vans.length + buses.length >= 3 && buses.length >= 1 && bikes.length >= 1 && tf.veh.some(v => v.dir > 0) && tf.veh.some(v => v.dir < 0) && tf.sd === -1,
    `${tf.veh.length} vehicles: ${cars.length} cars, ${vans.length} vans, ${buses.length} buses, ${tf.veh.filter(v => v.kind === 3).length} motorbikes, ${bikes.length} cyclists`);
}

// 5. the ways to drive it (and an online race: always the race)
{
  const orig = Math.random; Math.random = seeded(3);
  const tt = new C.Race(T, opts({ tt: true })), race = new C.Race(T, opts({})), net = new C.Race(T, opts({ numAI: 0, playerGrid: 1, tt: true, remote: { model: C.MODELS[0], color: 0, num: 2, name: 'B', grid: 2 } }));
  tt.start(); race.start();
  const backs = race.cars.map(c => -c.dist).sort((a, b) => a - b);
  check('mode: opts.tt is the time trial (the player alone on the line); without it the race, 13 cars on the grid behind the line; online always the race',
    tt.timeTrial && tt.cars.length === 1 && Math.abs(tt.player.dist) < 0.5 && !race.timeTrial && race.cars.length === 13 && backs[12] < T.startS - 5 && !net.timeTrial && net.cars.length === 2,
    'grid ' + backs.map(b => b.toFixed(0)).join(' '));
  Math.random = orig;
}

// 6. a whole race up to Chamarel on autopilot: every car finishes, then pulls up in its own slot past the line and stays there
{
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, opts({})), P = r.player; r.start();
  let t = 0, k = 0, resc = 0;
  while (t < 600 && r.cars.some(c => !c.finished)) {
    Math.random = seeded(5000 + (++k));
    C.aiControl(P, r, DT); r.step(DT); t += DT;
    if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; }
  }
  for (let s = 0; s < 120 * 30; s++) { Math.random = seeded(90000 + s); C.aiControl(P, r, DT); r.step(DT); }   // (30 s more: the last ones pull up)
  Math.random = orig;
  const fin = r.cars.filter(c => c.finished).sort((a, b) => a.finishPos - b.finishPos);
  check('race: all 13 cars reach the line', fin.length === 13, `${fin.length}/13, winner ${fin[0] ? fin[0].finishTime.toFixed(1) : '-'} s, player ${P.finishPos}. (${P.finishTime ? P.finishTime.toFixed(1) : '-'} s), player rescues ${resc}`);
  const slots = r.cars.map(c => { const q = T.query(c.x, c.z, c.q.i, {}); return { pos: c.finishPos, s: q.s - T.finishS, d: q.d, v: c.speed, parked: !!c.parked }; }).sort((a, b) => a.pos - b.pos);
  check('race: past the line every car stops in its own slot, before the end of the road', slots.every(p => p.parked && p.v < 0.3 && p.s > 20 && p.s < T.len - T.finishS - 5),
    slots.map(p => `P${p.pos}@${p.s.toFixed(0)}m/${p.d.toFixed(1)}`).join(' '));
}

// 7. a whole duel in the traffic on autopilot (both cars): both reach the line, nobody on foot knocked down, the traffic keeps moving
{
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, opts({ numAI: 1, playerGrid: 2, traffic: true, damage: 2 })), P = r.player; r.start();
  let t = 0, k = 0, standMax = 0; const stand = new Map();
  while (t < 600 && r.cars.some(c => !c.finished)) {
    Math.random = seeded(7000 + (++k));
    C.aiControl(P, r, DT); r.step(DT); t += DT;
    if (P.stuckT > 3 || P.wrongT > 3) r.rescue(P);
    if (k % 60 === 0) for (const v of r.tf.veh) { const w = v.v < 0.3 && v.st === 0 ? (stand.get(v) || 0) + 0.5 : 0; stand.set(v, w); standMax = Math.max(standMax, w); }
  }
  Math.random = orig;
  const hits = r.cars.reduce((a, c) => a + (c.hitPeople || 0), 0);
  check('duel: both reach the line through the traffic, no one on foot knocked down, no vehicle standing for long', r.cars.every(c => c.finished) && !hits && standMax < 30,
    `${r.cars.filter(c => c.finished).length}/2 in ${t.toFixed(0)} s, people hit ${hits}, longest stand ${standMax.toFixed(1)} s, ${r.tf.veh.length} vehicles`);
}

// 8. the medal times of the time trial (dry and wet): gold < silver < bronze, the rain slower; gold is the stock rally car on the autopilot x 1.01
{
  const M = def.medals, asc = (a) => Array.isArray(a) && a.length === 3 && a[0] < a[1] && a[1] < a[2];
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, opts({ tt: true, numAI: 0, playerGrid: 1 })), P = r.player; r.start();
  let t = 0, k = 0; while (!P.finished && t < 600) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) r.rescue(P); }
  Math.random = orig;
  check('medals: gold < silver < bronze, dry and wet, the rain slower; gold = the stock rally car on the autopilot x 1.01', asc(M.cs) && asc(M.wet.cs) && M.wet.cs[0] > M.cs[0] && P.finished && Math.abs(P.finishTime * 1.01 - M.cs[0]) < 1.5,
    `dry ${M.cs.join('/')} s, wet ${M.wet.cs.join('/')} s, autopilot ${P.finishTime ? P.finishTime.toFixed(1) : '-'} s`);
}

// 9. the far forest lighter (O-3-14, js/world-chamarel.js farLod): on NIZKA the shared plants and the track's own, on SREDNJA and VISOKA only the track's own; the new geometries in World's own numbers
// (API.ownRnd: the seeded race as it was), the frame's other afterCam kept, each lump an octahedron with ico()'s 12 draws of R (the same trees
// after it); the counts per frame: tests/browser/perf.test.mjs, the pictures: tools/shot.mjs --nizka
{
  const src = require('fs').readFileSync(require('path').join(__dirname, '..', 'js', 'world-chamarel.js'), 'utf8'), f = src.slice(src.indexOf('function farLod'));
  check('far forest LOD: every kind on NIZKA, only the own crowns above it, ownRnd, afterCam chained, 12 draws a lump', (() => { const k = f.match(/hi = LOD\.tier > 0;[\s\S]*?KINDS = hi \? (\[\[[\s\S]*?\]\])\s*: (\[\[[\s\S]*?\]\]);/); return k && !/'[tp]\d'/.test(k[1]) && ['own0', 'own1', 'own2', 'own3'].every(o => k[1].includes(o) && k[2].includes(o)) && /'t0'/.test(k[2]); })() && /ownRnd\(\(\) => new THREE\.BufferGeometry/.test(f) &&
    /if \(prev\) prev\(cam, car\)/.test(f) && /for \(let q = 0; q < 12; q\+\+\) ks\.push/.test(src), `${(f.match(/FAR\.\w+/g) || []).length} kinds`);
}

// 10. the map's roads that meet the track (def.stranske, look only) and the two car parks (def.pulls, drawn by js/world-chamarel.js carParks):
// every junction starts on the road at its own distance; both car parks stand clear of the asphalt, each with an access road beside it
{
  const S = def.stranske || [], q = (x, z) => T.query(x, z, -1, {}), off = S.map(r => { const a = q(r[6][0], r[6][1]); return Math.max(Math.abs(a.d), Math.abs(a.s - T.startS - r[0]) / 2); });
  check('side roads: the 13 of the map, the track to the right at 3066 m and the road that forks off at 3091 m among them, each from the road at its own distance', S.length === 13 && [3066, 3079].every(m => S.some(r => r[0] === m && r[1] === 1)) && off.every(v => v < 2), `${S.length}, off by up to ${Math.max(...off).toFixed(1)} m`);
  const gap = def.pulls.map(([x, z]) => Math.abs(q(x, z).d) - T.w), near = def.pulls.map(([x, z, r]) => Math.min(...S.map(c => { let m = 1e9; for (let k = 0; k < c[6].length; k += 2) m = Math.min(m, Math.hypot(c[6][k] - x, c[6][k + 1] - z)); return m - r; })));
  check('car parks: two, clear of the asphalt, an access road within 40 m', def.pulls.length === 2 && gap.every(g => g > 8) && near.every(d => d < 40), `clear ${gap.map(g => g.toFixed(1)).join(' / ')} m, access ${near.map(d => d.toFixed(0)).join(' / ')} m`);
}

// 11. only what is in the view is sent to be drawn (js/world-chamarel.js inView): with the game's own three.js, a ground, a caster and plants round a turning camera:
// every triangle and plant that touches the view is there, the triangles in their old order, most of the rest left out; the season's painting finds the whole tables; the frame's other afterCam kept
{
  const fs = require('fs'), path = require('path'), src = fs.readFileSync(path.join(__dirname, '..', 'js', 'world-chamarel.js'), 'utf8'), THREE = require(path.join(__dirname, '..', 'js', 'vendor', 'three.r128.min.js'));
  const cut = src.slice(src.indexOf('  const VIEW = {'), src.indexOf('  function farLod')), code = cut.slice(0, cut.lastIndexOf('\n  }\n') + 5);
  const inView = new Function('THREE', 'flat', code + '\nreturn inView;')(THREE, (g) => (g.index || g.attributes.position).count);
  const scene = new THREE.Scene(), root = new THREE.Group(), rnd = seeded(7), sun = new THREE.DirectionalLight(); scene.add(root, sun, sun.target); sun.castShadow = true; Object.assign(sun.shadow.camera, { left: -40, right: 40, top: 40, bottom: -40 });
  const still = (o) => { o.updateMatrix(); o.matrixAutoUpdate = false; root.add(o); return o; }, mat = () => new THREE.MeshLambertMaterial();
  const plane = (dx) => { const g = new THREE.PlaneGeometry(300, 300, 60, 60); g.rotateX(-Math.PI / 2); g.translate(dx, 0, 0); return g; };
  const G = [still(new THREE.Mesh(plane(0), mat())), still(new THREE.Mesh(plane(40).toNonIndexed(), mat()))]; G[1].castShadow = true;
  const N = 900, plants = new THREE.InstancedMesh(new THREE.ConeGeometry(1, 3, 5), mat(), N), M4 = new THREE.Matrix4(); for (let i = 0; i < N; i++) { M4.makeTranslation(rnd() * 300 - 150, 1, rnd() * 300 - 150); plants.setMatrixAt(i, M4); }
  plants.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(N * 3).fill(0.5), 3); plants.userData.vb = true; still(plants); const M0 = plants.instanceMatrix, C0 = plants.instanceColor, g0 = G.map(m => m.geometry);
  let calls = 0; const out = { dyn: { afterCam: () => { calls++; } }, shadowLo: [], seasonKey: 'summer' }, st = {}; inView(root, out, st);
  const cam = new THREE.PerspectiveCamera(60, 2, 0.1, 1000), F = new THREE.Frustum(), S = new THREE.Sphere(), B = new THREE.Box3(), v = new THREE.Vector3(), P = new THREE.Matrix4(); let lost = 0, order = 0, most = 0, frames = 0;
  for (let k = 0; k < 60; k++) {   // (0.7 m and 0.02 rad a step, now and then a jump: the tables are filled again only past a threshold)
    const a = k * 0.02 + (k > 40 ? 2 : 0), x = k * 0.7 + (k > 20 ? 50 : 0); cam.position.set(x, 2.5, 0); cam.lookAt(x + Math.cos(a), 2.3, Math.sin(a)); sun.target.position.set(x, 0, 0); sun.position.set(x + 30, 60, 20); scene.updateMatrixWorld(true); out.dyn.afterCam(cam, null); frames++;
    cam.updateMatrixWorld(); F.setFromProjectionMatrix(P.multiplyMatrices(cam.projectionMatrix, P.copy(cam.matrixWorld).invert())); let sent = 0, all = 0;
    G.forEach((m, q) => { const g = m.geometry, I = g.index.array, z = Math.min(g.drawRange.count, g.index.count), I0 = g0[q].index && g0[q].index.array, p = g0[q].attributes.position, n = I0 ? I0.length : p.count; sent += z; all += n; let at = 0;
      for (let t = 0; t < n; t += 3) { const id = I0 ? [I0[t], I0[t + 1], I0[t + 2]] : [t, t + 1, t + 2]; if (at < z && I[at] === id[0] && I[at + 1] === id[1] && I[at + 2] === id[2]) { at += 3; continue; } B.makeEmpty(); for (const i of id) B.expandByPoint(v.fromBufferAttribute(p, i)); if (F.intersectsBox(B)) lost++; }
      if (at !== z) order++; });
    const have = new Set(); for (let i = 0; i < plants.count; i++) have.add(plants.instanceMatrix.array[i * 16 + 12] + '|' + plants.instanceMatrix.array[i * 16 + 14]);
    for (let i = 0; i < N; i++) { S.center.set(M0.array[i * 16 + 12], 1, M0.array[i * 16 + 14]); S.radius = 1.8; if (F.intersectsSphere(S) && !have.has(S.center.x + '|' + S.center.z)) lost++; }
    most += (sent / all + plants.count / N) / 120;
  }
  check('only what is in the view: nothing in it missing, the old order, under half of the whole on average, the other afterCam kept', !lost && !order && most < 0.5 && calls === frames && st.inView.length === 1 && st.inViewG.length === 2, `${lost} lost, ${order} out of order, ${(most * 100).toFixed(0)} % sent on average, ${st.inViewG.length} grounds, ${st.inView.length} plants`);
  out.seasonKey = 'autumn'; const whole = plants.instanceMatrix === M0 && plants.instanceColor === C0 && plants.count === N && G.every((m, q) => m.geometry === g0[q]); C0.array.fill(0.9); out.dyn.afterCam(cam, null);
  check('only what is in the view: a new season paints the whole tables, the packed ones take its colours at the next picture', whole && out.seasonKey === 'autumn' && plants.instanceColor !== C0 && plants.count > 0 && Math.abs(plants.instanceColor.array[0] - 0.9) < 1e-6 && G.every((m, q) => m.geometry !== g0[q]), '');
}

// no invisible fence (the user's decision of 31. 12. 2026): def.unfenced, a car too far off the road is put back on it (Race._offRoad, as on
// Killar and Isuna); what is drawn still holds a car: the guard rails, the rock cuts, the hairpins' walls, the houses, the crowd barriers at CP4 (def.rock), the
// parked cars, the side roads' barriers, the gantries' poles, the viewpoint's parapet (def.pillars; both tools/chamarel-ovire.mjs)
{
  const path = require('path'), { spawnSync } = require('child_process'), orig = Math.random;
  const race = (s, d, turn, v, trk = T) => {   // the player alone, its middle d metres right of the road's middle, turned by turn from the road's direction
    Math.random = seeded(3);
    const r = new C.Race(trk, { numAI: 0, playerGrid: 1, laps: 1, tt: true, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1, damage: 2 }), P = r.player; r.start();
    const i = T.idx(s), h = T.hd[i] + turn; P.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v;
    return { r, P };
  };
  // how deep the car's body (its circles) is in a post, metres (0: in none)
  const inPost = (P) => { let w = -1e9; const ch = Math.cos(P.h), sh = Math.sin(P.h); for (const p of T.def.pillars) { const x = p[0] - P.x, z = p[1] - P.z; if (x * x + z * z < 40) for (const c of P.circles) w = Math.max(w, p[2] + P.rad - Math.hypot(x - ch * c, z - sh * c)); } return w; };
  const go = (m, side, turn = 0.35, trk = T) => {   // off the road at 18 m/s for up to 4 s: how far out, the hit (and how far out the line is there), put back or not and how it stands then
    const s = T.startS + m, { r, P } = race(s, side * (T.w - 1.5), side * turn, 18, trk); let out = -1e9, wall = 0, line = 0, past = -1e9, post = -1e9;
    for (let k = 0; k < 480 && !P.offN; k++) {
      Math.random = seeded(100 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; r.step(DT); if (P.offN) break;
      const o = Math.abs(P.q.d), A = T.rock[P.q.d > 0 ? 1 : 0], i = P.q.i, R = [-3, 0, 3].map(e => A[Math.max(0, Math.min(T.N - 1, i + e))]).find(v => v > 0) || 0;
      const w = inPost(P); post = Math.max(post, w); if (P.hitWall > wall) { wall = P.hitWall; line = R || (w > -0.5 ? 1 : 0); } P.hitWall = 0; out = Math.max(out, o - T.w); if (R) past = Math.max(past, o - R);
    }
    Math.random = orig; const q = T.query(P.x, P.z, P.q.i, {});
    return { m, side, out, past, post, wall, line, put: P.offN || 0, on: Math.abs(q.d) < T.w && Math.cos(P.h - T.hd[q.i]) > 0.99, along: q.s - s, dmg: P.dmg };
  };
  const stand = (m, off) => { const { r, P } = race(T.startS + m, off < 0 ? off - T.w : T.w + off, 0, 0); for (let k = 0; k < 120; k++) { Math.random = seeded(700 + k); P.inThr = 0; P.inBrk = 1; P.inSteer = 0; r.step(DT); } Math.random = orig; return P.offN || 0; };
  const name = (x) => `${x.m}${x.side > 0 ? 'R' : 'L'}`;
  const free = [[20, -1], [120, -1], [380, -1], [3400, -1], [3700, -1], [4032, 1], [4150, -1], [4650, 1]].map(([m, sd]) => go(m, sd));
  check('no invisible fence: off the road where nothing is drawn, no wall; put back on the road, along it, undamaged', free.every(x => !x.wall && x.put === 1 && x.on && !x.dmg && x.out >= 10 && x.along > -5), free.map(x => `${name(x)} ${x.out.toFixed(1)} m${x.wall ? ' WALL' : ''}${x.put === 1 ? '' : ' not put back'}`).join(', '));
  check('off the road for good only past 10 m from its edge: standing 9 m from it a car stays, 11 m from it it is put back', [3700, 4150].every(m => stand(m, -9) === 0 && stand(m, -11) >= 1));
  const held = [[540, 1], [745, 1], [1020, 1], [2170, -1], [2300, 1], [2690, -1], [3835, 1], [3985, -1], [4003, -1], [3962, 1]].map(([m, sd]) => go(m, sd));
  check('what is drawn holds a car: the guard rails, the rock cuts, a hairpin\'s wall, a house, the crowd barriers at CP4 on both sides', held.every(x => x.wall > 0 && x.past < 1), held.map(x => `${name(x)} ${x.wall ? x.past.toFixed(1) + ' m' : 'no wall'}`).join(', '));
  // the other way along the road, off it: where the line opens outwards past the last house or cut the car is held too, not let in behind it (K1805)
  const back = [[1885, -1, 13.6], [2980, -1, 13], [3675, 1, 15.4], [2768, -1, 14.9], [4348, 1, 15.4], [3620, -1, 13]].flatMap(([m, sd, d]) => [18, 45, 80].map(v => {
    const { r, P } = race(T.startS + m, sd * d, Math.PI, v); let past = -1e9;
    for (let k = 0; k < 240 && !P.offN; k++) { Math.random = seeded(100 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; r.step(DT); if (P.offN) break; const w = T.rock[P.q.d > 0 ? 1 : 0][P.q.i]; if (w > 0 && !(P.q.k >= 0)) past = Math.max(past, Math.abs(P.q.d) - w); }
    Math.random = orig; return { m, sd, v, past }; }));
  check('driven the other way past the end of a house or a cut: not into it', back.every(x => x.past < 1.2), back.map(x => `${x.m}${x.sd > 0 ? 'R' : 'L'} ${x.v}: ${x.past.toFixed(1)}`).join(', '));
  // off the road at speed, along where the line closes in on the car: its middle never gets past the line it was in front of, and the line never moves it by a jump (K1816)
  const at = (q) => { const A = T.rock[q.d > 0 ? 1 : 0], f = q.s / T.ds, i = Math.max(0, Math.min(T.N - 2, Math.floor(f))); return !(q.k >= 0) && A[i] > 0 && A[i + 1] > 0 ? A[i] + (A[i + 1] - A[i]) * (f - i) : 0; };
  const fast = [[180, 1, 0.2, 30, 1], [450, -1, 0.35, 30, 0], [4440, 1, 0.35, 18, 0], [2925, 1, 0.35, 30, 0], [2925, 1, 0.35, 18, 0]].map(([m, sd, a, v, rev]) => {
    const { r, P } = race(T.startS + m, sd * 3, rev ? Math.PI - sd * a : sd * a, v); let front = false, past = 0, jump = 0;
    for (let k = 0; k < 480 && !P.offN; k++) { const x = P.x, z = P.z; Math.random = seeded(100 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; r.step(DT); if (P.offN) break;
      jump = Math.max(jump, Math.hypot(P.x - x, P.z - z) - Math.hypot(P.vx, P.vz) * DT); const w = at(P.q), e = Math.abs(P.q.d) - w; if (!w) front = false; else if (e <= 0) front = true; else if (front) past = Math.max(past, e); }
    Math.random = orig; return { m, sd, v, past, jump }; });
  check('fast past the start of a house or a cut, either way: not through the line, moved by under a metre a step', fast.every(x => x.past < 1 && x.jump < 1), fast.map(x => `${x.m}${x.sd > 0 ? 'R' : 'L'} ${x.v}: ${x.past.toFixed(1)}, ${x.jump.toFixed(2)}`).join('; '));
  // (without def.pillars the same run goes through: how deep, metres; the pole of CP4 without the crowd barriers of def.rock, 0.6 m behind it: they would hold the car as well)
  const cut = (o) => new C.Track(Object.assign({}, T.def, o)), bare = cut({ pillars: undefined }), rock = T.def.rock.filter(q => !(q[1] > 3975 && q[1] < 3990)), cp4 = [cut({ rock }), cut({ rock, pillars: undefined })], small = [['a parked car', 4370, 1, 0.35], ['a side road\'s barriers', 700, 1, 0.6], ['a side road\'s barriers', 3590, -1, 0.6], ['a pole of CP1', 970, 1, 0.35], ['a pole of CP4', 3980, 1, 0.2, cp4], ['the viewpoint\'s parapet', 2840, 1, 0.6], ['the timing hut', -22, -1, 0.35]]
    .map(([what, m, sd, turn, [on, off] = [T, bare]]) => ({ what, on: go(m, sd, turn, on), off: go(m, sd, turn, off) }));
  check('the small things hold a car as drawn (def.pillars), without them it goes through', small.every(x => x.on.wall > 0 && x.on.post < 0.3 && x.off.post > 0.5), small.map(x => `${name(x.on)} ${x.what}: ${x.on.post.toFixed(1)} m in it, without ${x.off.post.toFixed(1)}`).join(', '));
  const all = []; for (let m = 0; m < 5000; m += 50) for (const sd of [-1, 1]) all.push(go(m, sd));
  check('the whole road, both sides: no wall where nothing is drawn, whoever is put back stands on the road along it', all.every(x => (!x.wall || x.line > 0) && (!x.put || (x.put === 1 && x.on && x.along > -20))), `${all.filter(x => x.put).length} of ${all.length} put back, ${all.filter(x => x.wall).length} held${all.filter(x => (x.wall && !x.line) || (x.put && !x.on)).map(x => ', ' + name(x)).join('')}`);
  const t = spawnSync(process.execPath, [path.join(__dirname, '../tools/chamarel-ovire.mjs'), '--rails'], { encoding: 'utf8' });
  check('def.rock holds every sample of a drawn guard rail (tools/chamarel-ovire.mjs --rails)', t.status === 0, t.status ? (t.stdout + t.stderr).trim().split('\n').pop() : '');
  const u = spawnSync(process.execPath, [path.join(__dirname, '../tools/chamarel-ovire.mjs'), '--pillars', '--check'], { encoding: 'utf8' });
  check('def.pillars stand where the world draws the things, the crowd barriers at CP4 are in def.rock and every spectator there stands behind them (tools/chamarel-ovire.mjs --pillars --check)', u.status === 0, u.status ? (u.stdout + u.stderr).trim().split('\n').pop() : '');
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exitCode = bad ? 1 : 0;
