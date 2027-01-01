// Bâlea: an open road with four ways to drive it on one card, as Beartooth (def.modes: the race, the time trial, the duel in the traffic and
// the run from the police). The road: the real line of the Transfăgărășan's north side up the glacial Bâlea valley (Romania), at full scale and
// about 5 km (since 24. 12. 2026 from the slope below the river's bridge, ~1709 m): up nine hairpins (def.curves, the
// game's numbering from the start) to the lake (~2034 m), the hairpins flatter than
// the legs between them. Its data as tools/proga/proga.py wrote it and the shared world of the passes (js/world-prelaz.js) reads it: the terrain's
// rows, the land cover's run-length code (8 classes), the satellite colours (one RGB 5-6-5 per terrain cell near the road), the lake by the
// finish, the cable car's line and pylons, the far view's grid. The open road's traffic is its own mix (def.traffic): a summer tourist road,
// no motorbikes, hardly any trucks. A whole race up to the lake (12 AI + the player on autopilot): every car finishes and pulls up in its
// own slot past the line, before the tunnel; a whole duel in the traffic on autopilot: both reach the lake and the traffic keeps moving. The
// medal times of the time trial: the stock rally car on the autopilot. The world built without a browser (tests/lib/svet.js): the look of the
// place, as docs/proge/balea.md says it (the schist, the turf and its shrubs, the brook's bed, the bridges, the paths), and nothing of it on the asphalt.
//   node tests/balea.test.js
'use strict';
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'balea'), T = new C.Track(def);
const opts = (o) => Object.assign({ numAI: 12, playerGrid: 12, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1 }, o);
const wrap = (a) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));
let groundH = null;   // (the drawn ground's height, from the world built below)

// 1. the track: an open road, four ways to drive it, its checkpoints and climb; at full scale, about 5 km; its name as the rules want it
check('track: an open road with four ways to drive it (def.modes: race, time trial, traffic), 4 checkpoints, the road 11 m wide, named "Kraj, Država"',
  def.open && !def.timeTrial && (def.modes || []).join(',') === 'race,tt,traffic' && T.cpS.length === 4 && T.w === 5.5 && def.name === 'Bâlea, Romunija' && def.en.name === 'Bâlea, Romania',
  `race ${Math.round(T.raceLen)} m, ${T.cpS.length} checkpoints, climb ${def.alt.join('-')} m, modes ${(def.modes || []).join(',')}`);
check('track: from ~1709 m (below the bridge over the Bâlea) up to the lake (~2034 m), 4.9-5 km', Math.abs(def.alt[0] - 1709) < 10 && Math.abs(def.alt[1] - 2034) < 10 && T.raceLen > 4900 && T.raceLen <= 5000 && Math.abs(T.altAt(T.hFinish) - def.alt[1]) < 1 && Math.abs(def.realKm - T.raceLen / 1000) < 0.1,
  `${Math.round(T.raceLen)} m, ${def.alt[0]} -> ${def.alt[1]} m`);
check('track: not in the big championship (an open road is no circuit)', !C.CHAMPS.find(s => s.id === 'veliko').tracks.includes('balea'));

// 2. the nine hairpins: in order up the road, each a real bend of the line the way its sign says (150 degrees and more over 120 m round it), each
// sign's altitude the road's own; the HUD knows all nine, the valley and the lake at the finish
{
  const cv = def.curves || [], turn = cv.map(([d]) => { const a = T.idx(T.startS + d - 60), b = T.idx(T.startS + d + 60); let s = 0; for (let i = a; i < b; i++) s += wrap(T.hd[i + 1] - T.hd[i]); return s; });
  const alt = cv.map(([d]) => T.altAt(T.hy[T.idx(T.startS + d)]));
  const order = cv.every((c, k) => !k || c[0] > cv[k - 1][0] + 50), bends = turn.every((a, k) => Math.abs(a) > 2.55 && Math.sign(a) === cv[k][2]), own = cv.every((c, k) => Math.abs(c[1] - alt[k]) < 3);
  check('hairpins: 9, in order up the road, each a bend of 150 degrees and more the way its sign says, each sign\'s altitude the road\'s', cv.length === 9 && order && bends && own,
    `turns ${turn.map(a => Math.round(a * 57.3)).join(' ')}, altitudes ${alt.map(a => Math.round(a)).join(' ')}`);
  check('hairpins: the HUD and the commentator know them (Serpentina 1 .. 9, the Bâlea valley, the lake at the finish)',
    T.names.filter(q => /^Serpentina [1-9] · \d\.\d{3} m$/.test(q.n)).length === 9 && T.names.some(q => q.n === 'Valea Bâlii' && q.say) && /^Lacul Bâlea · 2\.03\d m$/.test(T.names[T.names.length - 1].n),
    T.names.map(q => q.n).join(' | '));
  // the climb is on the legs: the grade through the hairpins' apexes (+-12 m) lower than on the legs between them (by a tenth); nowhere steeper than ~11.5 %
  let gin = 0, nin = 0, gout = 0, nout = 0, gmax = 0;
  const near = (s) => cv.some(([d]) => Math.abs(s - T.startS - d) < 12), far = (s) => cv.every(([d]) => Math.abs(s - T.startS - d) > 45);
  for (let i = T.startIdx; i < T.finishIdx; i++) { const s = i * T.ds, g = T.grade[i]; gmax = Math.max(gmax, g); if (near(s)) { gin += g; nin++; } else if (far(s)) { gout += g; nout++; } }
  check('grades: the hairpins flatter than the legs, the road climbing all the way, nowhere steeper than ~11.5 %', gin / nin < 0.9 * gout / nout && gmax < 0.115 && T.hFinish > T.hStart + 220,
    `through the hairpins ${(gin / nin * 100).toFixed(1)} %, on the legs ${(gout / nout * 100).toFixed(1)} %, steepest ${(gmax * 100).toFixed(1)} %, climb ${Math.round(T.hFinish - T.hStart)} m`);
}

// 3. the data for the shared world of the passes (tools/proga): the terrain rows, the land cover cell for cell (pasture most of it, dwarf pine,
// scree, the lake), one satellite colour per terrain cell near the road, the lake by the finish, the cable car, the far view's grid
{
  const D = def.dem, L = def.lc, A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const rows = D.rows.length === D.nz && D.rows.every(([a, k]) => a >= 0 && a + k <= D.nx), cellsNear = D.rows.reduce((s, r) => s + r[1], 0), res = Buffer.from(D.res, 'base64').length === cellsNear;
  let cells = 0, maxC = 0; const cnt = new Array(8).fill(0);
  for (let p = 0; p < L.rle.length;) { const s = A64.indexOf(L.rle[p++]); let k = (s & 7) + 1; if ((s & 7) === 7) { let e; do { e = A64.indexOf(L.rle[p++]); k += e; } while (e === 63 && p < L.rle.length); } cells += k; maxC = Math.max(maxC, s >> 3); cnt[s >> 3] += k; }
  check('data: the terrain rows and residuals, the land cover cell for cell (pasture most, dwarf pine, scree, water)', rows && res && cells === L.nx * L.nz && maxC <= 7 && cnt[0] > cells / 2 && cnt[2] > 200 && cnt[7] > 50 && cnt[5] > 50,
    `dem ${D.nx}x${D.nz}, lc ${L.nx}x${L.nz} (${cells} cells: grass ${cnt[0]}, shrubs ${cnt[2]}, rock ${cnt[4]}, water ${cnt[5]}, scree ${cnt[7]})`);
  check('data: the ground\'s satellite colours, one (RGB 5-6-5) per terrain cell near the road', Buffer.from(def.col.b64, 'base64').length === 2 * cellsNear, `${cellsNear} cells`);
  const lake = (def.lakes || []).map(a => { let x = 0, z = 0; const n2 = (a.length - 1) / 2; for (let k = 1; k < a.length; k += 2) { x += a[k] / n2; z += a[k + 1] / n2; } return { area: a[0], d: Math.hypot(x - def.finish[0], z - def.finish[1]) }; }).sort((a, b) => b.area - a.area)[0];
  check('data: the lake (~4.6 ha) beside the finish', lake && lake.area > 35000 && lake.area < 55000 && lake.d < 400, lake ? `${Math.round(lake.area)} m², ${Math.round(lake.d)} m from the finish` : 'none');
  const pyl = (def.pylons || []).length / 3, line = (def.cables || [])[0];
  check('data: the cable car up the valley (its line, pylons and stations)', line && line.p.length >= 8 && pyl >= 5, `${line ? line.p.length / 2 : 0} points, ${pyl} pylons and stations`);
  const F = def.farDem, nf = F.nx * F.nz, wet = F.lake.reduce((s, v, k) => s + (k % 2 ? v : 0), 0);
  check('data: the far view (~9 km round on a 250 m grid, heights 2 bytes a node, the lakes as runs)', Buffer.from(F.b64, 'base64').length === 2 * nf && F.lake.reduce((a, b) => a + b, 0) === nf && F.cell === 250 && wet > 0,
    `${F.nx}x${F.nz}, lowest ${F.lo} m, ${wet} wet nodes`);
}

// 4. the open road's traffic: cars and campers, no motorbikes, hardly any trucks; vehicles on their own halves of the road both ways
{
  const orig = Math.random; Math.random = seeded(3);
  const d = new C.Race(T, opts({ numAI: 1, playerGrid: 2, traffic: true, damage: 2 })), tf = d.tf;
  Math.random = orig;
  const trucks = tf.veh.filter(v => v.p === 5), bikes = tf.veh.filter(v => v.kind === 3), cars = tf.veh.filter(v => v.kind === 0);
  check('traffic: cars and campers both ways, no motorbikes, hardly any trucks', tf.veh.length > 8 && !bikes.length && cars.length > trucks.length * 3 && tf.veh.some(v => v.dir > 0) && tf.veh.some(v => v.dir < 0),
    `${tf.veh.length} vehicles: ${cars.length} cars, ${tf.veh.filter(v => v.kind === 1).length} vans, ${bikes.length} motorbikes, ${trucks.length} trucks, ${tf.veh.filter(v => v.kind === 4).length} cyclists`);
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

// 6. a whole race up to the lake on autopilot: every car finishes, then pulls up in its own slot past the line (before the tunnel) and stays there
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
  check('race: all 13 cars reach the lake', fin.length === 13, `${fin.length}/13, winner ${fin[0] ? fin[0].finishTime.toFixed(1) : '-'} s, player ${P.finishPos}. (${P.finishTime ? P.finishTime.toFixed(1) : '-'} s), player rescues ${resc}`);
  const slots = r.cars.map(c => { const q = T.query(c.x, c.z, c.q.i, {}); return { pos: c.finishPos, s: q.s - T.finishS, d: q.d, v: c.speed, parked: !!c.parked }; }).sort((a, b) => a.pos - b.pos);
  check('race: past the line every car stops in its own slot, before the end of the road', slots.every(p => p.parked && p.v < 0.3 && p.s > 20 && p.s < T.len - T.finishS - 5),
    slots.map(p => `P${p.pos}@${p.s.toFixed(0)}m/${p.d.toFixed(1)}`).join(' '));
}

// 7. a whole duel in the traffic on autopilot (both cars): both reach the lake, nobody on foot knocked down, the traffic keeps moving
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
  check('duel: both reach the lake through the traffic, no one on foot knocked down, no vehicle standing for long', r.cars.every(c => c.finished) && !hits && standMax < 30,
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
  // in winter (the cold tarmac, docs/dez-sneg.md): its own set, slower than the summer's, the snow slower still; gold = the same car's winter run x 1.01
  const Z = M.winter; Math.random = seeded(3);
  const rz = new C.Race(T, opts({ tt: true, numAI: 0, playerGrid: 1, winter: true })), Pz = rz.player; rz.start();
  t = 0; k = 0; while (!Pz.finished && t < 600) { Math.random = seeded(5000 + (++k)); C.aiControl(Pz, rz, DT); rz.step(DT); t += DT; if (Pz.stuckT > 3 || Pz.wrongT > 3) rz.rescue(Pz); }
  Math.random = orig;
  check('winter medals: gold < silver < bronze, in winter and in the snow; slower than the summer\'s, the snow slowest; gold = the stock rally car\'s winter run x 1.01',
    !!Z && asc(Z.cs) && asc(Z.wet.cs) && Z.cs[0] > M.cs[0] && Z.wet.cs[0] >= Z.cs[0] && Z.wet.cs[0] > M.wet.cs[0] && Pz.finished && Math.abs(Pz.finishTime * 1.01 - Z.cs[0]) < 1.5,
    Z ? `winter ${Z.cs.join('/')} s, snow ${Z.wet.cs.join('/')} s, autopilot ${Pz.finishTime ? Pz.finishTime.toFixed(1) : '-'} s` : 'no winter medals');
}

// 9. the side roads (Realizem E, OpenStreetMap: def.stranske, two farm tracks) only for the look: the track's model the same without them
{
  const T0 = new C.Track(Object.assign({}, def, { stranske: undefined })), same = ['px', 'pz', 'hy', 'bl', 'br'].every(k => T0[k].length === T[k].length && T0[k].every((v, i) => v === T[k][i]));
  check('side roads: the two tracks from OSM, the model unchanged by them', def.stranske.length === 2 && same, `${def.stranske.length} mouths at ${def.stranske.map(r => r[0]).join(', ')} m`);
}

// 10. the look of the place (js/world-balea.js, its counters out.balea), the best quality; the small ribs by the road only in the browser (docs/proge/balea.md)
{
  const orig = Math.random; Math.random = seeded(1);
  const { scene, out, THREE } = require('./lib/svet.js').buildWorld(C, 'balea'), b = out.balea || {}; Math.random = orig;
  groundH = out.groundH;
  const least = (o) => Object.entries(o).filter(([k, v]) => !(b[k] >= v)).map(([k, v]) => `${k} ${b[k]} < ${v}`), say = (...k) => k.map(q => `${q} ${Math.round(b[q])}`).join(', ');
  const few = (name, o) => { const f = least(o); check(name, !f.length, f.join(', ') || say(...Object.keys(o))); };
  few('look: the schist: outcrops in the cuts and on the slopes, blocks under them, the shared builder\'s blocks as schist too (all of them stay)', { crags: 150, cragsRock: 60, cragsWall: 20, blocks: 1300, sharedBlocks: 236, stones: 250, farRock: 40 });
  few('look: the turf and what grows in it: tufts, tussocks, the verge; dwarf pine, juniper, rhododendron', { tufts: 20000, tussocks: 25000, verge: 9000, mugo: 1800, juniper: 450, rose: 100 });
  few('look: the brook on its stony bed, the paths and the two farm tracks', { bedRocks: 1500, brookM: 20, paths: 9000, tracks: 2 });
  check('look: the bridges as OpenStreetMap has them: 15 decks of concrete', b.decks === 15, `${b.decks} decks, ${b.piers} piers`);
  const life = out.lifeStats || { groups: 0, animals: 0, at: [] };   // (js/world-zivali.js looks for the places once the outcrops lie: too many stones or a wider path there and a herd is gone)
  check('look: the herds by the road keep their open glades', life.groups >= 10, `${life.groups} herds, ${life.animals} animals at ${life.at.map(q => q[0]).join(', ')} m`);
  // nothing of it on the asphalt, from the start's grid to the end of the run-off: every vertex of the track's own meshes (the ground's picture in their
  // material) and every plant and stone, up to 3 m over the road
  const v = new THREE.Vector3(), M = new THREE.Matrix4(), on = []; let seen = 0;
  const at = (what) => { seen++; const q = T.query(v.x, v.z), dy = v.y - T.hy[q.i], m = q.i * T.ds - T.startS; if (Math.abs(q.d) < T.w - 0.05 && dy > 0.02 && dy < 3 && m < T.raceLen + 150) on.push(`${what} ${Math.round(m)} m`); };
  scene.traverse(o => { if (!o.isMesh) return;
    if (o.isInstancedMesh) for (let i = 0; i < o.count; i++) { o.getMatrixAt(i, M); v.setFromMatrixPosition(M).applyMatrix4(o.matrixWorld); at('plant or stone'); }
    else if (/baleaTla1|balea-/.test(String(o.material.customProgramCacheKey()))) { const p = o.geometry.attributes.position; for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).applyMatrix4(o.matrixWorld); at(o.name || 'rock or bank'); } } });
  check('look: nothing of it stands on the asphalt', seen > 300000 && !on.length, on.length ? `${on.length}: ${on.slice(0, 5).join(', ')}` : `${seen} places looked at`);
  // the light (docs/proge/balea.md, »Krog 3«): each spot of the ground knows how much of its sky is covered (bgA, from the height model): the foot of the
  // slopes darker, the asphalt's own height open, so no verge falls dark; the uncut grass by the barriers
  { let n = 0, none = 0, dark = 0, vergeN = 0, vergeDark = 0; scene.traverse(o => { if (!o.isMesh || Array.isArray(o.material) || !/baleaTla0/.test(String(o.material.customProgramCacheKey()))) return;
      const g = o.geometry.attributes, a = g.bgA; if (!a) { none++; return; }
      for (let i = 0; i < a.count; i++) { const w = a.array[i] / 127; n++; if (w > 0.2) dark++; v.fromBufferAttribute(g.position, i); const q = T.query(v.x, v.z), off = Math.abs(q.d) - T.w; if (off > 0 && off < 1.5 && Math.abs(v.y - T.hy[q.i]) < 0.5) { vergeN++; if (w > 0.3) vergeDark++; } } });
    check('look: the shade of the relief: on all of the ground, dark in its hollows, the verge by the asphalt open', !none && dark > 2500 && dark < n * 0.2 && vergeDark < vergeN * 0.02, `${n} places, ${dark} in shade, by the asphalt ${vergeDark} of ${vergeN}, ${none} meshes without it`);
    few('look: the uncut grass along the barriers', { tall: 3000 }); }
  // the autumn: js/render.js paints green on steep ground as leaves, red and orange, and here that is the turf of the valley's sides: js/world-balea.js gives it the meadow's
  // straw. The red is laid on here first, by the finished world's own colours, then the frame's hook has its turn; the rock keeps its colour, in summer nothing is touched
  { const c = new THREE.Color(), h = {}, G = [], cam = { position: new THREE.Vector3() }; let n = 0, red = 0, other = 0, green = 0;
    scene.traverse(o => { if (!o.isMesh || Array.isArray(o.material) || !/baleaTla/.test(String(o.material.customProgramCacheKey()))) return; const C = o.geometry.attributes.color, N = o.geometry.attributes.normal, was = C.array.slice(), I = new Set();
      for (let i = 0; i < C.count; i++) { if (N.getY(i) > 0.8) continue; c.setRGB(C.getX(i), C.getY(i), C.getZ(i)).getHSL(h); if (h.h > 0.14 && h.h < 0.47 && h.s > 0.1 && h.l > 0.04) { I.add(i); n++; C.setXYZ(i, 0.64, 0.32, 0.28); } } G.push([C, was, I]); });
    out.seasonKey = 'autumn'; out.dyn.afterCam(cam, null);
    for (const [C, was, I] of G) { for (let i = 0; i < C.count; i++) if (I.has(i)) { if (C.getX(i) > 1.35 * C.getY(i)) red++; if (C.getY(i) > 1.1 * C.getX(i)) green++; } else if (C.getX(i) !== was[i * C.itemSize]) other++; C.array.set(was); }
    out.seasonKey = 'summer'; out.dyn.afterCam(cam, null); for (const [C, was] of G) if (C.array.some((q, i) => q !== was[i])) other++;
    check('look: autumn: the steep turf straw and olive as the meadow is, not red as leaves; nothing else painted over', n > 30000 && !red && !other, `${n} places, ${red} red, ${green} still green, ${other} others changed`); }
  // the place's character (docs/proge/balea.md, »Krog 4«): the low cloud in the valley: one mesh, all of it under the road beside it and off every stretch of the road; the terracettes in the ground's material
  { const o = []; let near = 0, high = 0, seen = 0; scene.traverse(m => { if (m.name === 'cloudlets') o.push(m); });
    if (o.length === 1) { const p = o[0].geometry.attributes.position, w = o[0].geometry.attributes.ca; for (let i = 0; i < p.count; i++) { if (w.array[i] <= 0) continue; seen++; v.fromBufferAttribute(p, i); const q = T.query(v.x, v.z); if (Math.abs(q.d) < 20) near++; if (w.array[i] < 0 || w.array[i] > 1) high++; } }
    check('look: the low cloud: one mesh, none of it by the road', o.length === 1 && seen > 200 && !near && !high && o[0].material.transparent && !o[0].material.depthWrite, `${o.length} mesh, ${seen} places, ${near} by the road`); few('look: the low cloud in the valley', { cloudlets: 8 }); }
  // the buildings: their own few batches, in a material that works out boards, seams and courses from the palette, read from the same one picture
  { let n = 0, bad = 0; scene.traverse(o => { if (!o.isMesh || Array.isArray(o.material) || !/baleaIgl/.test(String(o.material.customProgramCacheKey && o.material.customProgramCacheKey()))) return; n++; const A = o.geometry.attributes; if (!A.bgU || !A.bgS) bad++; });
    check('look: the needles only on shrubs that have them (without their numbers a plant is drawn black)', n > 0 && !bad, `${bad} of ${n} meshes`); }
  // the rocks' buried feet: the terrain casts no shadow, so a piece of rock inside the hill drew a dark blot on the meadow behind it
  { let n = 0, bad = 0, edge = 0, steep = 0, tongue = 0; const G = (q) => q[1] - groundH(q[0], q[2]), mid = (a, b) => G([(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2]);
    scene.traverse(o => { if (!o.isMesh || Array.isArray(o.material) || !/baleaTla1/.test(String(o.material.customProgramCacheKey && o.material.customProgramCacheKey()))) return; const e = o.matrixWorld.elements, p = o.geometry.attributes.position, L = o.geometry.attributes.sled;
      const at = (i) => [p.getX(i) + e[12], p.getY(i) + e[13], p.getZ(i) + e[14]];
      if (L) { const N = o.geometry.attributes.normal, I = o.geometry.index, m = I ? I.count : p.count; for (let i = 0; i < p.count; i++) if (L.getX(i) > 0.99) edge++;
        for (let t = 0; t < m; t += 3) { const v = [0, 1, 2].map(k => I ? I.getX(t + k) : t + k), [a, b, c] = v.map(at), u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [c[0] - a[0], c[1] - a[1], c[2] - a[2]], y = u[2] * w[0] - u[0] * w[2];
          if (Math.abs(y) < 0.3 * Math.hypot(u[1] * w[2] - u[2] * w[1], y, u[0] * w[1] - u[1] * w[0])) v.forEach((i, k) => { steep++; if (N.getY(i) > 0.9 && G([a, b, c][k]) > 0.7) tongue++; }); } }
      if (!o.castShadow || o.geometry.index) return;
      for (let i = 0; i < p.count; i += 3) { const a = at(i), b = at(i + 1), c = at(i + 2); n++; if (Math.max(G(a), G(b), G(c), mid(a, b), mid(b, c), mid(c, a)) < - 0.2) bad++; } });
    check('look: no piece of the rocks lies wholly under the ground (it would throw its shadow through the hill)', n > 60000 && !bad, `${bad} of ${n} triangles`);
    check('look: the verge melts into the slope along its outer edge', edge > 2000, `${edge} places`);
    check('look: no tongues of turf (in winter of snow) up the rock walls: high on a wall no corner has the normal of level ground', steep > 5000 && tongue < steep * 0.01, `${tongue} of ${steep} corners (a few dozen come from the shared builder, by the bridges)`); }
  const bl = []; scene.traverse(o => { if (o.isMesh && /balea-bld/.test(String(o.material.customProgramCacheKey && o.material.customProgramCacheKey()))) bl.push(o); });
  const bF = (() => { if (!bl.length) return ''; const L = THREE.ShaderLib.lambert, sh = { uniforms: {}, vertexShader: L.vertexShader, fragmentShader: L.fragmentShader }; bl[0].material.onBeforeCompile(sh); return sh.fragmentShader; })();
  check('look: the buildings have their materials up close, in few batches', bl.length > 0 && bl.length <= 24 && new Set(bl.map(o => o.material)).size === 1 && (bF.match(/texture2D\( bgT/g) || []).length <= 4 && !/#include <color_fragment>/.test(bF), `${bl.length} batches`);
  // the ground's picture is read for every pixel of the slopes: on NIZKA and SREDNJA at most twice (nine times took a frame on NIZKA 2-2.5 times as long; four took one on SREDNJA by the station 1.12 times), on VISOKA, with its relief, at most four times (nine and the anisotropy: 1.7 times main's frame; six: 1.1)
  const reads = (root) => { const n = []; n.grit = n.sun = 0;   // (grit: how many of them still read the shared grit, painted over by this picture; sun: how many ask the shadow map past bgMask, below)
    root.traverse(o => { const m = o.isMesh && !Array.isArray(o.material) && o.material; if (!m || !/baleaTla/.test(String(m.customProgramCacheKey()))) return;
    const L = THREE.ShaderLib.lambert, sh = { uniforms: {}, vertexShader: L.vertexShader, fragmentShader: L.fragmentShader }; m.onBeforeCompile(sh); const F = sh.fragmentShader; n.push((F.match(/texture2D\( bgT/g) || []).length);
    if (m.map && (/baleaTla0/.test(String(m.customProgramCacheKey())) ? !/#if 0\n  vec4 pkT/.test(F) : /#include <map_fragment>|texture2D\( map,|slE/.test(F))) n.grit++;
    if ((F.match(/getShadowMask\(\)/g) || []).length !== 1 || !/Lambert\( diffuseColor\.rgb \) \* (bgMask\(\)|pkSj)/.test(F) || !/attribute float bgH;/.test(sh.vertexShader)) n.sun++; }); return n; };
  Math.random = seeded(1); const lowW = require('./lib/svet.js').buildWorld(C, 'balea', { tier: 0 }), low = reads(lowW.scene), midW = require('./lib/svet.js').buildWorld(C, 'balea', { tier: 1 }), mid = reads(midW.scene), high = reads(scene); Math.random = orig;
  check('look: the ground reads its picture at most twice a pixel on NIZKA and SREDNJA, four times on VISOKA', low.length > 50 && mid.length > 50 && Math.max(...low) <= 2 && Math.max(...mid) <= 2 && Math.min(...high) >= 3 && Math.max(...high) <= 4, `${low.length} meshes: NIZKA ${Math.max(...low)}, SREDNJA ${Math.max(...mid)}, VISOKA ${Math.min(...high)}-${Math.max(...high)}`);
  // the stones in the meadows: a cell is drawn while its sphere is in view, so the sphere has to hold all of its stones (one stone's sphere left nearly every cell out); they lie on the slope, no foot in the air; no tuft falls to a deck it does not stand by
  for (const [name, W] of [['VISOKA', { scene, out }], ['NIZKA', lowW]]) { let cells = 0, small = 0, kn = 0, hang = 0, tufts = 0, gone = 0; const M = new THREE.Matrix4(), P = new THREE.Vector3(); W.scene.updateMatrixWorld(true);
    W.scene.traverse(o => { if (!o.isInstancedMesh) return; const A = o.instanceMatrix.array, K = String(o.material.customProgramCacheKey && o.material.customProgramCacheKey());
      if (/baleaSop/.test(K)) { for (let k = 0; k < o.count; k++) { tufts++; if (Math.abs(A[k * 16 + 5]) < 1e-6) gone++; } return; }
      if (!o.userData.kamen || !/baleaKam/.test(K)) return; cells++; const s = o.geometry.boundingSphere, p = o.geometry.attributes.position; let out1 = 0, y0 = 9, y1 = -9; for (let j = 0; j < p.count; j++) { y0 = Math.min(y0, p.getY(j)); y1 = Math.max(y1, p.getY(j)); }
      for (let k = 0; k < o.count; k++) { M.fromArray(A, k * 16); let gap = -9; kn++; for (let j = 0; j < p.count; j++) { P.fromBufferAttribute(p, j).applyMatrix4(M); if (P.distanceTo(s.center) > s.radius) out1++; if (p.getY(j) > y0 + 0.08 * (y1 - y0)) continue; P.applyMatrix4(o.matrixWorld); gap = Math.max(gap, P.y - W.out.groundH(P.x, P.z)); } if (gap > 0.05) hang++; } if (out1) small++; });
    check(`look: the stones in the meadows are drawn and lie on the ground, the tufts stand (${name})`, cells > 100 && !small && hang < kn * 0.02 && tufts > 20000 && gone < tufts * 0.001, `${kn} stones in ${cells} cells, ${small} cells with too small a sphere, ${hang} with a foot in the air; ${tufts} tufts, ${gone} gone`); }
  // the longer view into the valley (farView, js/world-balea.js): the haze stands further off on the two higher tiers on a dry day, closes in the rain as before, and stays near on NIZKA. Past their own distance
  // the small things are not drawn, near they are, and the switch that Render sets every frame (its culling by distance and by view) still counts
  { const W = midW.ctx.World, o = midW.out, i = Math.round((T.startS + 2850) / T.ds), at = [T.px[i], T.pz[i]], was = W.dez, n = {}, bad = [], KIND = { tufts: /baleaSop/, flowers: /cut.*baleaGrm/i, stones: /baleaKam/, pines: /baleaIgl/, railings: /ouCut$/ };
    const sees = (r, w) => { W.dez = { S: { o: w || o, r } }; return o.fogAt ? o.fogAt(at[0], at[1]) : 0; }, dry = sees(0), half = sees(0.5), wet = sees(1), other = sees(1, {}); W.dez = null; if (o.fogAt) o.fogAt(1e6, 1e6);
    const sw = []; midW.scene.updateMatrixWorld(true); midW.scene.traverse(m => { const d = Object.getOwnPropertyDescriptor(m, 'visible'); if (m.isMesh && d && d.get) sw.push(m); });
    for (const m of sw) { const key = m.material.customProgramCacheKey(), kind = Object.keys(KIND).filter(k => KIND[k].test(key)).pop() || 'other', c = m.geometry.boundingSphere.center; n[kind] = (n[kind] || 0) + 1; if (m.visible) bad.push(kind + ' drawn from afar'); m.kind = kind; }
    for (const m of sw) { const c = m.geometry.boundingSphere.center; o.fogAt(m.position.x + c.x, m.position.z + c.z); if (!m.visible) bad.push(m.kind + ' not drawn from near'); m.visible = false; if (m.visible) bad.push(m.kind + ': Render cannot hide it'); m.visible = true; if (!m.visible) bad.push(m.kind + ': Render cannot show it'); } W.dez = was;
    check(`look: on a dry day the view reaches into the valley, in the rain and on NIZKA it does not; small things are not drawn past their own distance (${Object.entries(n).map(e => e[1] + ' ' + e[0]).join(', ')})`, dry >= 2 && dry <= 2.5 && half > wet && half < dry && Math.abs(wet - 1) < 1e-9 && other === dry && out.fogAt && !lowW.out.fogAt && Object.keys(KIND).every(k => n[k] > 20) && !bad.length, dry + '/' + half + '/' + wet + '/' + other + ' ' + [...new Set(bad)].slice(0, 6).join(', ')); }
  // no shadow through the hill (the terrain casts none, js/render.js): every spot of the ground knows where towards the day's sun the hill begins (bgH); what stands beyond that is left out
  { const o = T.def.look.sunOff, l = Math.hypot(...o), X = o[0] / l, Y = o[1] / l, Z = o[2] / l, over = (x, z, y) => { let m = -99; for (let t = 6; t < 128; t += 4) m = Math.max(m, out.groundH(x + X * t, z + Z * t) - y - Y * t); return m; };   // (over: by how much the hill stands over the sun's ray; only within 80 m of the road, where the car's shadow map reaches)
    const road = (x, z) => { for (let i = 0; i < T.px.length; i += 3) if (Math.abs(T.px[i] - x) < 80 && Math.abs(T.pz[i] - z) < 80) return true; return false; };
    let hid = 0, badHid = 0, open = 0, badOpen = 0; scene.updateMatrixWorld(true);
    scene.traverse(q => { const a = q.isMesh && q.geometry.attributes.bgA && q.geometry.attributes, h = a && a.bgH; if (!a || q.castShadow) return; for (let k = 0; k < a.position.count; k += 37) { const x = a.position.getX(k), z = a.position.getZ(k); if (!road(x, z)) continue; const y = a.position.getY(k) + 0.3, m = over(x, z, y);
      if (h && h.getX(k)) { hid++; if (m < -3) badHid++; } else { open++; if (m > 3) badOpen++; } } });
    check('light: no shadow through the hill: each spot of the ground knows where towards the sun the hill begins, and every tier asks it', low.sun === 0 && mid.sun === 0 && high.sun === 0 && hid > 250 && badHid < hid * 0.05 && badOpen < open * 0.01, `meshes past it: ${low.sun}, ${mid.sun}, ${high.sun}; behind a hill ${hid} (wrong ${badHid}), open ${open} (wrong ${badOpen})`); }
  check('look: the ground does not read the shared grit under its picture', low.grit === 0 && mid.grit === 0 && high.grit === 0, `meshes that read it: NIZKA ${low.grit}, SREDNJA ${mid.grit}, VISOKA ${high.grit}`);
}

// no invisible fence (the user's decision of 31. 12. 2026): def.unfenced, a car too far off the road is put back on it (Race._offRoad, as on Killar and
// Isuna); what is drawn still holds a car: the steel rails, the bridges' railings, the buildings, the hill (def.rock, tools/balea-ovire.mjs)
{
  const path = require('path'), { spawnSync } = require('child_process'), orig = Math.random;
  const race = (s, d, turn, v) => {   // the player alone, its middle d metres right of the road's middle, turned by turn from the road's direction
    Math.random = seeded(3);
    const r = new C.Race(T, opts({ numAI: 0, playerGrid: 1, tt: true, damage: 2 })), P = r.player; r.start();
    const i = T.idx(s), h = T.hd[i] + turn; P.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v;
    return { r, P };
  };
  const go = (m, side, turn = 0.6, steps = 480) => {   // off the road at 18 m/s for up to 4 s (steps of 1/120 s): how far out, the hit, put back or not, over an edge or not, and how it stands then
    const s = T.startS + m, { r, P } = race(s, side * (T.w - 1.5), side * turn, 18); let out = -1e9, wall = 0, fall = false;
    for (let k = 0; k < steps && !P.offN && !fall; k++) { Math.random = seeded(100 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; r.step(DT); wall = Math.max(wall, P.hitWall || 0); P.hitWall = 0; fall = !!P.fall; if (!P.offN) out = Math.max(out, side * P.q.d - T.w); }
    Math.random = orig; const q = T.query(P.x, P.z, P.q.i, {});
    return { m, side, out, wall, fall, put: P.offN || 0, on: Math.abs(q.d) < T.w && Math.cos(P.h - T.hd[q.i]) > 0.99, along: q.s - s, dmg: P.dmg };
  };
  const stand = (m, off) => { const { r, P } = race(T.startS + m, T.w + off, 0, 0); for (let k = 0; k < 120; k++) { Math.random = seeded(700 + k); P.inThr = 0; P.inBrk = 1; P.inSteer = 0; r.step(DT); } Math.random = orig; return P.offN || 0; };
  const free = [[100, 1], [150, -1], [480, 1], [1780, 1], [1920, 1], [2920, -1], [3050, -1], [3270, -1], [3830, 1], [4040, 1], [4550, -1], [4800, -1]].map(([m, sd]) => go(m, sd));
  check('no invisible fence: off the road where nothing is drawn, no wall and no fall; put back on the road, along it, undamaged', free.every(x => !x.wall && !x.fall && x.put === 1 && x.on && !x.dmg && x.out >= 10 && x.along > -5), free.map(x => `${x.m}${x.side > 0 ? 'R' : 'L'} ${x.out.toFixed(1)} m${x.wall ? ' WALL' : ''}${x.put ? '' : ' NOT PUT BACK'}`).join(', '));
  check('off the road for good only past 10 m from its edge: standing 9 m from it a car stays, 11 m from it it is put back', [1920, 4040].every(m => stand(m, 9) === 0 && stand(m, 11) >= 1));
  const held = [[480, -1], [800, 1], [1200, -1], [1500, 1], [1800, -1], [2436, -1], [3000, 1], [4200, -1], [4450, 1], [1250, 1], [2270, 1], [4130, 1], [2380, 1], [3630, -1]].map(([m, sd]) => go(m, sd, 0.9, 180));
  check('what is drawn holds a car: the steel rails, the bridges\' railings, the hill', held.every(x => x.wall > 0 && !x.put && !x.fall), held.map(x => `${x.m}${x.side > 0 ? 'R' : 'L'} ${x.out.toFixed(1)} m${x.wall ? '' : ' NO WALL'}${x.put ? ' put back' : ''}`).join(', '));
  const rail = (k, i) => T.rock[k][i] > 0 && T.rock[k][i] < (k ? T.br : T.bl)[i] + 0.5, open = def.bridges.filter(([a, b]) => { for (let m = a; m <= b; m++) { const i = T.idx(T.startS + m); if (!(T.rock[0][i] > 0 && T.rock[1][i] > 0)) return true; } return false; });
  let bare = 0; for (const k of [0, 1]) for (let i = 0; i < T.N; i++) if (T.fallAt[k][i] && !rail(k, i)) bare++;
  check('the bridges have railings on both sides; a car is put back at once (Track.fallAt) only from behind a drawn rail', !open.length && !bare && T.unf[2] === 1, `${def.bridges.length} bridges, ${open.length} open, ${bare} places with no rail`);
  // a car behind a bridge's railing has the road's height: it must not hang over the gully (31. 12. 2026: up to 25 m up for 9 s). Every bridge, both sides, both
  // ways: set down behind the railing in its middle, and driven in behind it from the grass 12 m before its end
  const behind = (m, side, dir, off, v) => {
    const s = T.startS + m, i = T.idx(s), { r, P } = race(s, side * ((side > 0 ? T.br : T.bl)[i] + off), dir > 0 ? 0 : Math.PI, v), e = { m, side, dir, over: 0, up: 0, fall: false, put: 0, on: true };
    for (let k = 0; k < 480 && !P.offN && !P.fall; k++) {
      Math.random = seeded(100 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; r.step(DT); if (P.offN) break;
      const q = P.q, at = q.s - T.startS, ex = q.d > 0 ? q.d - q.br : -q.d - q.bl; if (!(ex > 0) || !def.bridges.some(([a, b]) => at >= a && at <= b)) continue;
      const up = P.y - groundH(P.x, P.z); if (up > 0.5) e.over += DT; e.up = Math.max(e.up, up);
    }
    Math.random = orig; e.fall = !!P.fall; e.put = P.offN || 0; if (e.put) { const q = T.query(P.x, P.z, P.q.i, {}); e.on = Math.abs(q.d) < T.w; } return e;
  };
  const rides = []; for (const [a, b] of def.bridges) for (const side of [-1, 1]) for (const dir of [1, -1]) rides.push(Object.assign(behind((a + b) / 2, side, dir, 1.5, 12), { mid: 1 }), behind(dir > 0 ? a - 12 : b + 12, side, dir, 1.5, 12));
  const air = rides.filter(e => e.over > 0.1 || e.up > 1).sort((x, y) => y.up - x.up);
  check('no car hangs in the air behind a bridge\'s railing: over 0.5 m up for 0.1 s at most, never over 1 m; put back on the road, none falls', !air.length && rides.every(e => !e.fall && e.on && (e.put || !e.mid)), `${rides.length} rides, ${air.length} in the air${air.length ? `, the worst at ${air[0].m} m ${air[0].side > 0 ? 'R' : 'L'}: ${air[0].up.toFixed(1)} m up, ${air[0].over.toFixed(1)} s` : ''}`);
  require('./lib/lebdenje.js').lebdenjeTests({ C, T, def, groundH, check, seeded, DT });   // the same behind the steel rails, bridge or not
  const t = spawnSync(process.execPath, [path.join(__dirname, '../tools/balea-ovire.mjs'), '--check'], { encoding: 'utf8' });
  check('def.rock follows the rails, the bridges, the buildings and the hill (tools/balea-ovire.mjs --check)', t.status === 0, t.status ? (t.stdout + t.stderr).trim().split('\n').pop() : '');
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exitCode = bad ? 1 : 0;
