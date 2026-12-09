// Perućac: an open road with four ways to drive it on one card, as Tatev and Wadi Mujib (def.modes: the race, the time trial, the duel in
// the traffic and the run from the police). The road: the real line of the road from Perućac by the lake up the side of the Drina's canyon
// towards Mitrovac on Tara (Serbia), at full scale and about 4.5 km: from ~472 m by the lake to ~834 m, three serpentines, one long climb.
// Its data as tools/kratke/build.py wrote it and the short roads' world (js/world-kratke.js) reads it: the terrain's rows, the land cover's
// run-length code (7 classes: the national park's forest the most of it), the far view's grid with the lake. The places by the road as the user
// confirmed them (#1544, perucac-1): the viewpoints Zelenika (with its board) and above the lake, Rastište's three houses within 60 m. A whole race (12 AI + the player on autopilot):
// every car finishes and pulls up in its own slot past the line; a whole duel in the traffic on autopilot: both reach the finish and the
// traffic keeps moving. The medal times of the time trial: the stock rally car on the autopilot. The places on the HUD in English
// (js/lang.js, Lang.place).
//   node tests/perucac.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'perucac'), T = new C.Track(def);
const opts = (o) => Object.assign({ numAI: 12, playerGrid: 12, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1 }, o);
const wrap = (a) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));
const sOf = (p) => { const q = T.query(p[0], p[1], -1, {}); return { s: q.s - T.startS, d: q.d }; };
const altD = (d) => T.altAt(T.hy[T.idx(T.startS + d)]);

// 1. the track: an open road, four ways to drive it, its checkpoints; at full scale, 1-5 km (the rule for a new track); its name as the rules
// want it; no fall off the edge (the rule: only Killarney); the places confirmed (#1544)
check('track: an open road with four ways to drive it (def.modes: race, time trial, traffic, police), 3 checkpoints, named "Kraj, Država"',
  def.open && !def.test && !def.timeTrial && (def.modes || []).join(',') === 'race,tt,traffic,police' && T.cpS.length === 3 && def.name === 'Perućac, Srbija' && def.en.name === 'Perućac, Serbia',
  `race ${Math.round(T.raceLen)} m, ${T.cpS.length} checkpoints, ${def.alt[0]} -> ${def.alt[1]} m, modes ${(def.modes || []).join(',')}`);
let top = -1e9, low = 1e9;
for (let i = T.startIdx; i <= T.finishIdx; i++) { const a = T.altAt(T.hy[i]); low = Math.min(low, a); top = Math.max(top, a); }
check('track: from the lake (~472 m) up to the finish towards Mitrovac (~834 m), the start the lowest point and the finish the highest, 4.4-4.6 km',
  Math.abs(def.alt[0] - 472) < 4 && Math.abs(def.alt[1] - 834) < 4 && low > def.alt[0] - 3 && top < def.alt[1] + 3 &&
  T.raceLen > 4400 && T.raceLen < 4600 && Math.abs(def.realKm - T.raceLen / 1000) < 0.02,
  `${Math.round(T.raceLen)} m, the road ${Math.round(low)}-${Math.round(top)} m`);
check('track: no fall off the edge anywhere (no def.drops: only Killarney has one)', !def.drops && T.dropAt == null, `drops ${JSON.stringify(def.drops)}, dropAt ${T.dropAt}`);
check('track: not in the big championship (an open road is no circuit)', !C.CHAMPS.find(s => s.id === 'veliko').tracks.includes('perucac'));
check('track: the run-up for the grid behind the start (~200 m) and the room for the cars past the finish (~240 m), on the same road',
  T.startS > 180 && T.len - T.finishS > 220, `${Math.round(T.startS)} m before the line, ${Math.round(T.len - T.finishS)} m past the finish`);

// 2. the bends (def.curves): the three serpentines in order along the road, each a hairpin of 135 degrees and more the way its sign says,
// each sign's altitude the road's own; the names on the HUD (the serpentines) in order, each height the road's
{
  const turnAt = (c, h) => { const a = T.idx(c - h), b = T.idx(c + h); let s = 0; for (let i = a; i < b; i++) s += wrap(T.hd[i + 1] - T.hd[i]); return s; };
  const cv = def.curves || [], turn = cv.map(([d, , dir]) => { let best = 0; for (let c = d - 40; c <= d + 40; c += 4) for (const h of [20, 30, 40, 50, 60]) best = Math.max(best, turnAt(T.startS + c, h) * dir); return best * dir; });
  const order = cv.every((c, k) => !k || c[0] > cv[k - 1][0] + 50), bends = turn.filter((a, k) => Math.abs(a) > 2.35 && Math.sign(a) === cv[k][2]).length, own = cv.every((c) => Math.abs(c[1] - altD(c[0])) < 3);
  check('bends: the three serpentines, in order, each a hairpin of 135 degrees and more the way its sign says, each sign\'s altitude the road\'s',
    cv.length === 3 && order && bends === 3 && own, `${cv.length} bends, ${bends} hairpins: ${turn.map(a => Math.round(a * 57.3)).join(' ')}`);
  const num = (q) => Number(q.n.replace(/^.* · /, '').replace(/ m$/, '').replace('.', ''));
  const nm = T.names.map(q => q.n), signs = T.names.every(q => !/ · \d/.test(q.n) || Math.abs(num(q) - altD(q.d)) < 3);
  check('names: the HUD and the commentator know the three serpentines (the viewpoints have no names on the HUD), in order, each height the road\'s',
    nm.length === 3 && nm.every((x, k) => x.startsWith('Serpentina ' + (k + 1))) && T.names.every((q, k) => q.say && (!k || q.d > T.names[k - 1].d)) && T.names[2].d <= T.raceLen && signs,
    nm.join(' | '));
  let gmax = 0; for (let i = T.startIdx; i < T.finishIdx; i++) gmax = Math.max(gmax, Math.abs(T.grade[i]));
  check('grades: nowhere steeper than ~13.5 % (the road\'s own, smoothed over ~6 m)', gmax < 0.135, `steepest ${(gmax * 100).toFixed(1)} %`);
}

// 3. the data for the road's own world (tools/kratke/build.py): the terrain rows, the land cover cell for cell (the national park's forest
// the most of it), the places by the road as confirmed (#1544), the far view's grid with the lake Perućac
{
  const D = def.dem, L = def.lc, A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const rows = D.rows.length === D.nz && D.rows.every(([a, k]) => a >= 0 && a + k <= D.nx), cellsNear = D.rows.reduce((s, r) => s + r[1], 0), res = Buffer.from(D.res, 'base64').length === cellsNear;
  let cells = 0, maxC = 0; const cnt = new Array(8).fill(0);
  for (let p = 0; p < L.rle.length;) { const s = A64.indexOf(L.rle[p++]); let k = (s & 7) + 1; if ((s & 7) === 7) { let e; do { e = A64.indexOf(L.rle[p++]); k += e; } while (e === 63 && p < L.rle.length); } cells += k; maxC = Math.max(maxC, s >> 3); cnt[s >> 3] += k; }
  check('data: the terrain rows and residuals, the land cover cell for cell (the forest most of it)', rows && res && cells === L.nx * L.nz && maxC <= 6 && cnt[1] > cells / 2,
    `dem ${D.nx}x${D.nz}, lc ${L.nx}x${L.nz} (${cells} cells: grass ${cnt[0]}, trees ${cnt[1]}, shrubs ${cnt[2]}, built ${cnt[3]}, bare ${cnt[4]}, water ${cnt[5]}, fields ${cnt[6]})`);
  const near = (def.bld || []).filter(b => Math.abs(sOf(b).d) < 60).length;
  const vs = (def.views || []).map(v => sOf(v)), bs = (def.boards || []).map(b => sOf(b));
  check('data: the places confirmed (#1544): two viewpoints (Zelenika ~1.1 km in, the one above the lake ~3.8 km), Zelenika\'s board, Rastište\'s three houses within 60 m, no marks',
    vs.length === 2 && vs.every(v => Math.abs(v.d) < 30) && vs[0].s > 900 && vs[0].s < 1400 && vs[1].s > 3500 && vs[1].s < 4000 && bs.length === 1 && Math.abs(bs[0].s - vs[0].s) < 30
      && !(def.marks || []).length && near === 3, `views ${vs.map(v => Math.round(v.s) + ' m (' + Math.round(v.d) + ' m off)').join(', ')}, boards ${bs.map(b => Math.round(b.s) + ' m').join(', ')}, marks ${(def.marks || []).length}, houses within 60 m ${near}`);
  const F = def.farDem, nf = F.nx * F.nz;
  check('data: the far view (~24 km round on a 300 m grid, heights 2 bytes a node) with the lake Perućac',
    Buffer.from(F.b64, 'base64').length === 2 * nf && F.cell === 300 && F.nx * F.cell > 23000 && Array.isArray(F.lake) && F.lake.length > 2, `far ${F.nx}x${F.nz} from ${F.lo} m, lake ${(F.lake || []).length} runs`);
}

// 4. the open road's traffic: cars the most, vans, buses and lorries, a few motorbikes; both ways
{
  const orig = Math.random; Math.random = seeded(3);
  const d = new C.Race(T, opts({ numAI: 1, playerGrid: 2, traffic: true, damage: 2 })), tf = d.tf;
  Math.random = orig;
  const motor = tf.veh.filter(v => v.kind !== 4), cars = motor.filter(v => v.kind === 0);
  check('traffic: cars the most of the motor traffic, both ways', motor.length >= 5 && cars.length >= motor.length / 3 && motor.some(v => v.dir > 0) && motor.some(v => v.dir < 0),
    `${tf.veh.length} vehicles: ${cars.length} cars, ${motor.length - cars.length} others, ${tf.veh.length - motor.length} cyclists`);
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

// 6. a whole race on autopilot: every car finishes, then pulls up in its own slot past the line and stays there
{
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, opts({})), P = r.player; r.start();
  let t = 0, k = 0, resc = 0;
  while (t < 900 && r.cars.some(c => !c.finished)) {
    Math.random = seeded(5000 + (++k));
    C.aiControl(P, r, DT); r.step(DT); t += DT;
    if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; }
  }
  for (let s = 0; s < 120 * 30; s++) { Math.random = seeded(90000 + s); C.aiControl(P, r, DT); r.step(DT); }   // (30 s more: the last ones pull up)
  Math.random = orig;
  const fin = r.cars.filter(c => c.finished).sort((a, b) => a.finishPos - b.finishPos);
  check('race: all 13 cars reach the finish', fin.length === 13, `${fin.length}/13, winner ${fin[0] ? fin[0].finishTime.toFixed(1) : '-'} s, player ${P.finishPos}. (${P.finishTime ? P.finishTime.toFixed(1) : '-'} s), player rescues ${resc}`);
  const slots = r.cars.map(c => { const q = T.query(c.x, c.z, c.q.i, {}); return { pos: c.finishPos, s: q.s - T.finishS, d: q.d, v: c.speed, parked: !!c.parked }; }).sort((a, b) => a.pos - b.pos);
  check('race: past the line every car stops in its own slot, before the end of the road', slots.every(p => p.parked && p.v < 0.3 && p.s > 20 && p.s < T.len - T.finishS - 5),
    slots.map(p => `P${p.pos}@${p.s.toFixed(0)}m/${p.d.toFixed(1)}`).join(' '));
}

// 7. a whole duel in the traffic on autopilot (both cars): both reach the finish, nobody on foot knocked down, the traffic keeps moving
{
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, opts({ numAI: 1, playerGrid: 2, traffic: true, damage: 2 })), P = r.player; r.start();
  let t = 0, k = 0, standMax = 0; const stand = new Map();
  while (t < 900 && r.cars.some(c => !c.finished)) {
    Math.random = seeded(7000 + (++k));
    C.aiControl(P, r, DT); r.step(DT); t += DT;
    if (P.stuckT > 3 || P.wrongT > 3) r.rescue(P);
    if (k % 60 === 0) for (const v of r.tf.veh) { const w = v.v < 0.3 && v.st === 0 ? (stand.get(v) || 0) + 0.5 : 0; stand.set(v, w); standMax = Math.max(standMax, w); }
  }
  Math.random = orig;
  const hits = r.cars.reduce((a, c) => a + (c.hitPeople || 0), 0);
  check('duel: both reach the finish through the traffic, no one on foot knocked down, no vehicle standing for long', r.cars.every(c => c.finished) && !hits && standMax < 30,
    `${r.cars.filter(c => c.finished).length}/2 in ${t.toFixed(0)} s, people hit ${hits}, longest stand ${standMax.toFixed(1)} s, ${r.tf.veh.length} vehicles`);
}

// 8. the medal times of the time trial (dry and wet): gold < silver < bronze, the rain slower; gold is the stock rally car on the autopilot x 1.01
{
  const M = def.medals, asc = (a) => Array.isArray(a) && a.length === 3 && a[0] < a[1] && a[1] < a[2];
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, opts({ tt: true, numAI: 0, playerGrid: 1 })), P = r.player; r.start();
  let t = 0, k = 0; while (!P.finished && t < 900) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) r.rescue(P); }
  Math.random = orig;
  check('medals: gold < silver < bronze, dry and wet, the rain slower; gold = the stock rally car on the autopilot x 1.01', asc(M.cs) && asc(M.wet.cs) && M.wet.cs[0] > M.cs[0] && P.finished && Math.abs(P.finishTime * 1.01 - M.cs[0]) < 1.5,
    `dry ${M.cs.join('/')} s, wet ${M.wet.cs.join('/')} s, autopilot ${P.finishTime ? P.finishTime.toFixed(1) : '-'} s`);
}

// 9. the places on the HUD in English (js/lang.js, Lang.place): the hairpins and their altitudes by its rules, the others and the escape's
// goal by its dictionary
{
  const ctx = { navigator: { language: 'en' }, localStorage: { getItem() { return null; }, setItem() {} }, document: { documentElement: {}, querySelectorAll() { return []; }, addEventListener() {} } };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(path.join(__dirname, '..', 'js', 'lang.js'), 'utf8'), ctx);
  ctx.Lang.set('en');
  const en = T.names.map(q => ctx.Lang.place(q.n)), still = en.filter(e => /[čšž]|Serpentina/.test(e));
  check('names: the HUD\'s places in English (Hairpin 1 · 512 m, Hairpin 3 · 685 m), none left in Slovenian, the escape\'s goal',
    en.includes('Hairpin 1 · 512 m') && en.includes('Hairpin 3 · 685 m') && !still.length && ctx.Lang.place(def.escTo) === 'To Tara', en.join(' | '));
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exitCode = bad ? 1 : 0;
