// Mombasa: an open road in the city on the island (def.open, the four ways to drive it on one card as Chapman's Peak: the race, the time
// trial, the duel in the traffic and the run from the police), on the left (def.leftHand): from the avenue in the town centre along the
// old town, under the west wall of the old fort and along the shore road above the Likoni channel: 3-4 km in the real scale (OSM,
// Copernicus DEM), the fort by the road between a quarter and three quarters of the race (docs/proge/mombasa.md).
// A whole race on autopilot (12 AI + the player): every car reaches the line; a whole duel in the traffic: both reach the line, no one on
// foot knocked down. The medal times of the time trial: the stock rally car on the autopilot.
//   node tests/mombasa.test.js
'use strict';
const fs = require('fs'), path = require('path');
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'mombasa'), T = new C.Track(def);
const opts = (o) => Object.assign({ numAI: 12, playerGrid: 12, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1 }, o);
const lang = require('./lib/lang-vir.js')();

// 1. the track
check('track: »Mombasa, Kenija« (English »Mombasa, Kenya«), its own world (theme mombasa), an open road on the left with four ways to drive it, 4 checkpoints',
  def.name === 'Mombasa, Kenija' && def.en && def.en.name === 'Mombasa, Kenya' && def.theme === 'mombasa' && def.open && def.leftHand &&
  (def.modes || []).join(',') === 'race,tt,traffic,police' && T.cpS.length === 4 && !def.test && !def.pending,
  `race ${Math.round(T.raceLen)} m, ${T.cpS.length} checkpoints, modes ${(def.modes || []).join(',')}`);
check('track: 3.2-3.8 km of race in the real scale, on the island (the heights from ~5 to ~30 m)', T.raceLen > 3200 && T.raceLen < 3800 && Math.max(...T.hy) < 35 && Math.min(...T.hy) > 0,
  `race ${T.raceLen.toFixed(0)} m, heights ${Math.min(...T.hy).toFixed(1)}..${Math.max(...T.hy).toFixed(1)} m`);
check('track: not in the big championship (an open road is no circuit)', !C.CHAMPS.find(s => s.id === 'veliko').tracks.includes('mombasa'));
{
  const ws = (def.widths || []).map(w => w[1]);
  check('road: the city streets 8.8-12 m wide', ws.length > 0 && ws.every(w => w >= 4.4 && w <= 6.0), ws.join(' '));
  const ns = def.names.map(q => q.n || q[1]), ds = T.names.map(q => q.d);
  check('road: the places on the HUD in their order along the road, each with its English in js/lang.js, the fort between a quarter and three quarters of the race',
    ns.length >= 4 && ds.every((d, k) => !k || d > ds[k - 1]) && ns.every(x => lang.includes(`'${x}':`)) &&
    T.names.some(q => q.n === 'Trdnjava' && (q.d - T.startS) / T.raceLen > 0.25 && (q.d - T.startS) / T.raceLen < 0.75),
    T.names.map(q => `${q.n}@${Math.round(q.d)}`).join(', '));
}
{   // the real side roads (def.stranske: tools/cesta/izvoz.py from OSM) are only looks: the same track with and without them
  const L = def.stranske || [], T0 = new C.Track(Object.assign({}, def, { stranske: undefined })), same = ['px', 'pz', 'hy', 'bl', 'br'].every(k => T0[k].length === T[k].length && T0[k].every((v, i) => v === T[k][i]));
  const len = L.map(c => { let l = 0; for (let k = 2; k < c[6].length; k += 2) l += Math.hypot(c[6][k] - c[6][k - 2], c[6][k + 1] - c[6][k - 1]); return l; });
  // one of them runs to its end on the map (the user's choice, docs/proge/mombasa.md): the golf path at 2501 m left, OSM way 458295170
  const dolge = L.filter((c, i) => len[i] >= 70), pot = dolge[0], potL = pot ? len[L.indexOf(pot)] : 0;
  check('road: the 30 side roads of OpenStreetMap on both sides, 5-70 m of each (only the golf path at 2501 m left goes its whole ~202 m), and the track model does not know them',
    L.length === 30 && [1, -1].every(k => L.some(c => c[1] === k)) && len.every(l => l > 5) && dolge.length === 1 && Math.abs(pot[0] - 2501) < 3 && pot[1] === -1 && potL > 190 && potL < 215 && same,
    `${L.length} side roads, ${Math.round(len.reduce((a, b) => a + b, 0))} m, the long one ${pot ? pot[0] : '-'} m ${Math.round(potL)} m, the same track ${same}`);
}

// 2. the ways to drive it
{
  const orig = Math.random; Math.random = seeded(3);
  const tt = new C.Race(T, opts({ tt: true })), race = new C.Race(T, opts({})), pol = new C.Race(T, opts({ numAI: 0, playerGrid: 1, police: true, damage: 2 }));
  tt.start(); race.start(); pol.start();
  check('mode: the time trial (the player alone on the line), the race (13 cars on the grid), the run from the police (the police and the traffic on the road)',
    tt.timeTrial && tt.cars.length === 1 && Math.abs(tt.player.dist) < 0.5 && !race.timeTrial && race.cars.length === 13 && !!pol.pol && !!pol.tf);
  Math.random = orig;
}

// 3. a whole race on autopilot: every car reaches the line
{
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, opts({})), P = r.player; r.start();
  let t = 0, k = 0, resc = 0;
  while (t < 600 && r.cars.some(c => !c.finished)) {
    Math.random = seeded(5000 + (++k));
    C.aiControl(P, r, DT); r.step(DT); t += DT;
    if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; }
  }
  Math.random = orig;
  const fin = r.cars.filter(c => c.finished).sort((a, b) => a.finishPos - b.finishPos);
  check('race: all 13 cars reach the line', fin.length === 13,
    `${fin.length}/13, winner ${fin[0] ? fin[0].finishTime.toFixed(1) : '-'} s, player ${P.finishPos}. (${P.finishTime ? P.finishTime.toFixed(1) : '-'} s), player rescues ${resc}`);
}

// 4. a whole duel in the traffic on autopilot
{
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, opts({ numAI: 1, playerGrid: 2, traffic: true, damage: 2 })), P = r.player; r.start();
  let t = 0, k = 0;
  while (t < 600 && r.cars.some(c => !c.finished)) {
    Math.random = seeded(7000 + (++k));
    C.aiControl(P, r, DT); r.step(DT); t += DT;
    if (P.stuckT > 3 || P.wrongT > 3) r.rescue(P);
  }
  Math.random = orig;
  const hits = r.cars.reduce((a, c) => a + (c.hitPeople || 0), 0);
  check('duel: both reach the line through the traffic, no one on foot knocked down', r.cars.every(c => c.finished) && !hits,
    `${r.cars.filter(c => c.finished).length}/2 in ${t.toFixed(0)} s, people hit ${hits}, ${r.tf.veh.length} vehicles`);
}

// 5. the medals: the stock rally car on the autopilot x 1.01
{
  const M = def.medals, asc = (a) => a && a[0] > 0 && a[0] < a[1] && a[1] < a[2];
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, opts({ tt: true, numAI: 0, playerGrid: 1 })), P = r.player; r.start();
  let t = 0, k = 0;
  while (t < 600 && !P.finished) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) r.rescue(P); }
  Math.random = orig;
  check('medals: gold < silver < bronze, dry and wet, the rain slower; gold = the stock rally car on the autopilot x 1.01',
    asc(M.cs) && asc(M.wet.cs) && M.wet.cs[0] > M.cs[0] && P.finished && Math.abs(P.finishTime * 1.01 - M.cs[0]) < 1.5,
    `gold ${M.cs[0]} s, autopilot ${P.finishTime ? (P.finishTime * 1.01).toFixed(1) : '-'} s`);
}

// 6. the buildings and the other carriageway (OSM way 734532813): six of OSM's buildings reach onto its asphalt in the source itself; the
// world sends every building that touches the asphalt (whole or invented) through its cut, which keeps off the carriageway. The built
// world (no drawn footprint within 3.5 m of the axis, the cut-back ones and the straight 270-510 m too): tests/browser/mombasa-stavbe.test.mjs
{
  const rd = (f) => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), ob = rd('js/world-mombasa-obcestje.js'), w = rd('js/world-mombasa.js');
  const OPP = JSON.parse(ob.match(/const OPP = (\[\[[\s\S]*?\]\]);/)[1]), LD = new Function(rd('js/data/mombasa.js') + '; return MO_DATA;')();
  const dist = (x, z) => { let b = 1e9; for (const q of OPP) for (let k = 1; k + 3 < q.length; k += 2) { const ax = q[k], az = q[k + 1], dx = q[k + 2] - ax, dz = q[k + 3] - az, t = Math.max(0, Math.min(1, ((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1))); b = Math.min(b, Math.hypot(x - ax - t * dx, z - az - t * dz)); } return b; };
  const near = (k) => { const [x, z, L, W, a] = LD.bld[k], ca = Math.cos(a), sa = Math.sin(a); let b = 1e9; for (let p = 0; p <= 40; p++) for (const [u, v] of [[p / 20 - 1, 1], [p / 20 - 1, -1], [1, p / 20 - 1], [-1, p / 20 - 1]]) b = Math.min(b, dist(x + ca * u * L / 2 - sa * v * W / 2, z + sa * u * L / 2 + ca * v * W / 2)); return b; };
  const six = [32, 38, 39, 41, 49, 50].map(k => [k, near(k)]);
  check('buildings: the six of OSM\'s that reach onto the other carriageway\'s asphalt (3.5 m each side of its axis) in the source; the world asks the asphalt of every whole and invented building and its cut keeps off the carriageway',
    six.every(q => q[1] < 3.5) && /const voz = !srHit && naVozu\(/.test(w) && /voz = !sr && naVozu\(/.test(w) && /okCut = [^\n]*OB\.naVoz\(x, z\)/.test(w) && /naAsfaltu: /.test(ob) &&
    fs.existsSync(path.join(__dirname, 'browser', 'mombasa-stavbe.test.mjs')) && rd('tests/run.js').includes("'browser/mombasa-stavbe.test.mjs'"),
    six.map(q => `${q[0]}: ${q[1].toFixed(2)} m`).join(', '));
}

// ---- the sea just off OSM's coastline (P307, 24. 12. 2026; the world built here, tests/lib/svet.js): the height model's noise makes no islets in it ----
{
  const { ctx, scene, out } = require('./lib/svet.js').buildWorld(C, 'mombasa'), A = ctx.World.api, LD = require('vm').runInContext('MO_DATA', ctx), CO = [], c = A.NRC;
  for (const f of LD.coast) for (let k = 0; k + 3 < f.length; k += 2) CO.push([f[k], f[k + 1], f[k + 2], f[k + 3]]);
  const sea = (x, z) => { let bd = 1e9, bs = 1; for (const [ax, az, bx, bz] of CO) { const vx = bx - ax, vz = bz - az, t = Math.max(0, Math.min(1, ((x - ax) * vx + (z - az) * vz) / (vx * vx + vz * vz || 1))), dx = x - ax - vx * t, dz = z - az - vz * t, d = Math.hypot(dx, dz);
    if (d < bd) { bd = d; bs = dx * vz - dz * vx > 0 ? -1 : 1; } } return bd * bs; };   // (+ on the sea, metres off the coastline)
  let cells = 0; const up = [];
  for (let x = A.NR.x0; x < A.NR.x1; x += c) for (let z = A.NR.z0; z < A.NR.z1; z += c) { const d = sea(x, z); if (d < 12 || d > 45 || A.nrDem(x, z) >= 2) continue; cells++; if (A.nrGround(x, z) > -0.2) up.push([x, z]); }
  check('the sea 12-45 m off the coastline lies over its floor everywhere (no islets that OSM does not have, e.g. at 3156 m, left)', cells > 200 && !up.length, `${cells} cells, above the water ${up.length}${up.length ? ': ' + up.slice(0, 3).map(p => p.map(Math.round).join('/')).join(', ') : ''}`);

  // ---- the second round of the look (docs/proge/mombasa.md, »Videz, drugi krog«) in the same built world ----
  // the trees: a palm's crown 8-9 m wide on a trunk of 10-15 m, a baobab's trunk at least a fifth of its height thick, and cheap enough for the phone
  const w = out.stats;
  check('look: the paving ends at the junctions with a kerb, the coral ledge lies along the shore between the rocks', w.plocnik.ends >= 20 && w.rocks > 100 && w.rocksLedge > 60, `kerbed ends ${w.plocnik.ends}, rocks ${w.rocks}, ledge slabs ${w.rocksLedge}`);
  check('look: wooden shutters on the old town\'s windows, damp streaks under the roofs, no windows on the walls the road never sees',
    out.hise.polkna > 1500 && out.hise.madezi > 1000 && out.hise.skrita > 50, `leaves ${out.hise.polkna}, streaks ${out.hise.madezi}, bare walls ${out.hise.skrita}`);
  {
    const on = ctx.World.ext.mombasaOgrajaTon, t = Array.from({ length: 1800 }, (_, f) => on(f, 1)[0][0]);
    check('look: the concrete barriers are worn in lengths, not one tone, and without jumps from row to row', Math.min(...t) < 0.7 && Math.max(...t) > 0.95 && t.every((v, k) => !k || Math.abs(v - t[k - 1]) < 0.3), `tone ${Math.min(...t).toFixed(2)}..${Math.max(...t).toFixed(2)}`);
  }
  const m4 = new ctx.THREE.Matrix4(), kinds = new Map();
  scene.traverse(o => { if (!o.isInstancedMesh || !o.instanceColor) return; const p = o.geometry.attributes.position; let r = 0, lo = 1e9, hi = -1e9, x0 = 1e9, x1 = -1e9;
    for (let k = 0; k < p.count; k++) { lo = Math.min(lo, p.getY(k)); hi = Math.max(hi, p.getY(k)); }
    for (let k = 0; k < p.count; k++) if (p.getY(k) > 0.6 * hi) { x0 = Math.min(x0, p.getX(k)); x1 = Math.max(x1, p.getX(k)); }
    for (let k = 0; k < p.count; k++) if (p.getY(k) < 0.05) r = Math.max(r, Math.hypot(p.getX(k), p.getZ(k)));
    const n = o.geometry.index ? o.geometry.index.count : p.count, key = [n, r.toFixed(3)].join('/'), q = kinds.get(key) || kinds.set(key, { n, r, hi, w: x1 - x0, num: 0, crowns: [] }).get(key);
    for (let k = 0; k < o.count; k++) { o.getMatrixAt(k, m4); q.num++; q.crowns.push(Math.hypot(m4.elements[0], m4.elements[2]) * q.w); } });
  const K = [...kinds.values()].filter(q => q.hi > 0.85 && q.hi < 1.15 && q.num > 50), palm = K.find(q => q.r > 0.015 && q.r < 0.03), bao = K.find(q => q.r > 0.13), med = (a) => a.sort((x, y) => x - y)[a.length >> 1];
  check('look: the palms, the shade trees and the baobabs of the sources, each at most 210 faces', !!palm && !!bao && K.every(q => q.n <= 630) && bao.r * 2 >= 0.2 && med(palm.crowns) > 7.5 && med(palm.crowns) < 10, K.map(q => `${q.num} x ${q.n / 3} faces, foot ${q.r.toFixed(3)}, crown ${med(q.crowns).toFixed(1)} m`).join('; '));

  // ---- the sixth round (docs/proge/mombasa.md, »Videz, šesti krog«) ----
  const Bk = ctx.World.ext.mombasaBankina, P = { n2: () => 0.7, n3: () => 0.5, n7: () => 0.5 }, vrsta = (d, side, se) => Bk({ d, side, x: 0, z: 0, P, lc: () => se || 0, gc: [null, 1, 1, 1, 1].map(v => v && [0.8, 0.7, 0.6]), p: [0, 1, 2, 3, 4].map(k => [k, 0, 0]) });
  const siv = (c) => c[2] >= c[0], zelen = (c) => c[1] > c[0] && c[1] > 1.4 * c[2];
  check('look: grey dust, not sand, between the asphalt and the kerb in the town and along the promenade; grass on the shoulder beyond the town, worn at the asphalt\'s edge, sparser on settled ground',
    [0, 900, 1340].every(d => vrsta(d, false).slice(0, 3).every(siv)) && vrsta(3100, true).slice(0, 3).every(siv) && [1500, 2300, 2650].every(d => { const c = vrsta(d, false); return !siv(c[0]) && c[0][0] > c[0][1] && zelen(c[2]) && c[1][0] < c[0][0]; }) && vrsta(2300, false, 1)[2][0] > vrsta(2300, false)[2][0], '');
  // (1094 patches with those on the paved strip of the town and the promenade)
  check('look: fewer loose patches on the roadside, the paved street has none', w.rob.robBt35.zaplate > 100 && w.rob.robBt35.zaplate < 800, `${w.rob.robBt35.zaplate} patches on the strip`);
  // ---- the seventh round (»Videz, sedmi krog«) ----
  check('look: the loose patches of soil melt into the ground they lie on (their rims in its colours)', w.mehkeKrpe >= 7 * 100, `${w.mehkeKrpe} faces`);
  { const g = { P: [], C: [], N: [] }, st = (L, W) => { g.P = new Array(108).fill(0); g.C = Array.from({ length: 108 }, (_, k) => [0.6, 0.6, 0.6][k % 3]); g.N = new Array(108).fill(0); const n = ctx.World.ext.mombasaStreha(g, 50, 20, L, W, 0.4, 9), T = []; for (let k = 54; k < g.P.length; k += 3) if (k < 72 || k >= 108) T.push([g.P[k], g.P[k + 1], g.P[k + 2], g.C[k]]); return { n, T }; };
    const v = st(20, 12), m = st(8, 7), ca = Math.cos(0.4), sa = Math.sin(0.4), znotraj = v.T.every(([x, y, z]) => y === 9 && Math.abs((x - 50) * ca + (z - 20) * sa) < 10.001 && Math.abs((z - 20) * ca - (x - 50) * sa) < 6.001), gor = v.T.every((_, k) => k % 3 || (([a, b, c]) => (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]) > 0)(v.T.slice(k, k + 3)));
    const R = v.T.map(q => q[3]); check('look: a flat roof in several tones of weathered concrete, within its walls, facing up; a small one has no more vertices than before', v.n === 12 && v.T.length === 72 && m.n === 1 && m.T.length === 6 && znotraj && gor && Math.max(...R) > 1.15 * Math.min(...R) && Math.min(...R) > 0.3, `${v.n} fields, ${Math.min(...R).toFixed(2)}-${Math.max(...R).toFixed(2)}`); }
  const NS = LD.bld[102], bx = []; ctx.World.ext.mombasaNadstresek((...a) => bx.push(a), NS[0], NS[1], NS[2], NS[3], NS[4], 0);
  check('look: OSM\'s canopy (w1482048866, building=roof, 19.7 by 4.3 m) an open roof on posts within its outline', Math.abs(NS[0] - 1283.6) < 0.1 && bx[0][3] === NS[2] && bx[0][5] === NS[3] && bx.length >= 7 && bx.slice(1).every(q => Math.hypot(q[0] - NS[0], q[2] - NS[1]) < Math.hypot(NS[2], NS[3]) / 2 && q[1] + q[4] >= bx[0][1]), `${bx.length - 1} posts`);
}

// the look after the sources (docs/proge/mombasa.md, »Videz 25. 12.«): the walls' and the roofs' colours, the blue of the centre only
{
  const w = { api: { crH: (a, b, c) => { const v = Math.sin(a * 12.9898 + b * 78.233 + c * 37.719) * 43758.5453; return v - Math.floor(v); } }, ext: {} };
  new Function('World', 'THREE', fs.readFileSync(path.join(__dirname, '../js/world-mombasa-mesto.js'), 'utf8'))(w, {});
  const B = w.ext.mombasaBarve; let bele = 0, modre = 0, zunaj = 0, slabe = 0; const M = 1000;
  for (let k = 0; k < M; k++) {
    const c = B.stena(k, 3, k / M), r = B.streha(k * 7.3, k, [0.72, 0.68, 0.62]);
    if (Math.min(...c) >= 0.8) bele++; if (B.modra(k * 3.1, k, 200, [0.95, 0.94, 0.9])) modre++; if (B.modra(k * 3.1, k, 600, [0.95, 0.94, 0.9])) zunaj++;
    if (c.concat(r).some(v => !(v > 0.25 && v <= 1))) slabe++;
  }
  check('look: the walls mostly white and cream, the blue on a part of the white houses of the centre and none beyond it, no dark wall or roof', bele > 650 && bele < 850 && modre > 450 && modre < 750 && !zunaj && !slabe, `white ${bele}, blue ${modre}, beyond ${zunaj}, dark ${slabe} of ${M}`);
  // the line in the middle: yellow where the lap runs on two-way streets, white on the one-way ones (OSM), never a third colour
  const Cr = w.ext.mombasaCrta, zuta = (d) => { const c = Cr(d); return c[0] > 0.8 && c[2] < 0.3; }, bela = (d) => Math.min(...Cr(d)) > 0.8;
  check('look: the centre line yellow on the two-way streets, white on the one-way ones', [580, 750, 925, 1005, 1200, 1235, 1285, 1330, 2000, 3300].every(zuta) && [-120, 0, 300, 570, 935, 1000, 1215, 1295, 1320].every(bela), '');
  // the iron sheets stay within the parapet (0.95 m high)
  const V = []; for (let k = 0; k < 60; k++) w.ext.mombasaPlocevina({ quadO: (...a) => V.push(...a.slice(0, 4)) }, k * 0.001, 0, 10, 9, 0, 0, 600);
  check('look: the low iron roofs lie within the walled edge', V.length > 0 && V.every(p => p[1] > 0 && p[1] < 0.95 && Math.abs(p[0]) < 5 && Math.abs(p[2]) < 4.5), `${V.length} points`);
}
console.log(`\n${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
