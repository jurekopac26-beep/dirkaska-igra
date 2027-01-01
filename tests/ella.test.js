// Ella: an open road with three ways to drive it on one card, as Dadès (def.modes: the race, the time trial and the duel in the
// traffic). The road: the real line of road A23 in the hill country of Sri Lanka, at full scale and about 3.95 km: from the hamlet
// of Pattiyakumbura (~681 m) up through the forest under Ella Rock, over the two streams (two bridges), up the three hairpins below the town
// (def.curves, the game's numbering of the hairpins from the bottom) to Ella (~992 m). They drive on the left in Sri Lanka (def.leftHand): the
// traffic keeps to the left half of the road both ways. Its data as tools/ella/build.py wrote it and its own world (js/world-ella.js) reads
// it: the terrain's rows, the land cover's run-length code (8 classes: forest most of it, grass, the town, the tea gardens, the fields), the
// streams crossing the road under its bridges, the buildings, the bus stops, the viewpoints, the car parks, the far view's grid. A whole race
// (12 AI + the player on autopilot): every car finishes and pulls up in its own slot past the line; a whole duel in the traffic on autopilot:
// both reach the finish and the traffic keeps moving. The medal times of the time trial: the stock rally car on the autopilot. The places on
// the HUD in English (js/lang.js, Lang.place).
//   node tests/ella.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'ella'), T = new C.Track(def);
const opts = (o) => Object.assign({ numAI: 12, playerGrid: 12, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1 }, o);
const left = (v) => v.d * v.dir < -0.5;   // (a vehicle on its own half when they keep left: + across the road is the right looking uphill)

// 1. the track: an open road, four ways to drive it, its checkpoints, the traffic on the left; at full scale, about 3.95 km, up from ~681 m
// to ~992 m; its name as the rules want it
check('track: an open road with three ways to drive it (time trial, race, traffic), 4 checkpoints, the road 9 m wide, on the left (def.leftHand), named "Kraj, Država"',
  def.open && !def.timeTrial && (def.modes || []).join(',') === 'race,tt,traffic' && T.cpS.length === 4 && T.w === 4.5 && def.leftHand === true &&
  def.name === 'Ella, Šrilanka' && def.en.name === 'Ella, Sri Lanka' && !def.test && !def.pending,
  `race ${Math.round(T.raceLen)} m, ${T.cpS.length} checkpoints, ${def.alt[0]} -> ${def.alt[1]} m, modes ${(def.modes || []).join(',')}`);
{
  let top = -1e9, low = 1e9, gmax = 0, gmin = 0;
  for (let i = T.startIdx; i <= T.finishIdx; i++) { const a = T.altAt(T.hy[i]); top = Math.max(top, a); low = Math.min(low, a); }
  for (let i = T.startIdx; i < T.finishIdx; i++) { gmax = Math.max(gmax, T.grade[i]); gmin = Math.min(gmin, T.grade[i]); }
  check('track: from Pattiyakumbura (~681 m) up to Ella (~992 m), 3.9-4.0 km, a climb: up to ~12 %, down at most ~4 %; ~260 m past the line for the slots',
    Math.abs(def.alt[0] - 681) < 5 && Math.abs(def.alt[1] - 992) < 5 && Math.abs(T.altAt(T.hFinish) - def.alt[1]) < 1 && low > def.alt[0] - 3 && top < def.alt[1] + 3 &&
    T.raceLen > 3900 && T.raceLen <= 4000 && Math.abs(def.realKm - T.raceLen / 1000) < 0.02 && gmax < 0.125 && gmin > -0.045 && T.len - T.finishS > 200,
    `${Math.round(T.raceLen)} m, the road ${Math.round(low)}-${Math.round(top)} m, steepest ${(gmax * 100).toFixed(1)} % up, ${(-gmin * 100).toFixed(1)} % down, ${Math.round(T.len - T.finishS)} m past the line`);
  check('track: not in the big championship (an open road is no circuit)', !C.CHAMPS.find(s => s.id === 'veliko').tracks.includes('ella'));
}

// 2. the bends (def.curves): in order up the road, each a real bend of the line the way its sign says (from where it starts turning to where
// it stops, over 120 degrees), each sign's altitude the road's own; the three hairpins below the town the tightest; the HUD and the
// commentator know them, Ella Rock and the town
{
  const cv = def.curves || [], k = T.k, N = T.N;
  const turn = cv.map(([d]) => { const m = T.idx(T.startS + d), sg = Math.sign(k[m]) || 1; let a = m, b = m;
    while (a > 0 && Math.sign(k[a - 1]) === sg && Math.abs(k[a - 1]) > 1 / 120) a--;
    while (b < N - 1 && Math.sign(k[b + 1]) === sg && Math.abs(k[b + 1]) > 1 / 120) b++;
    let s = 0; for (let i = a; i < b; i++) s += k[i] * T.ds; return { s, r: 1 / Math.max(...Array.from(k.slice(a, b + 1), Math.abs)) }; });
  const alt = cv.map(([d]) => T.altAt(T.hy[T.idx(T.startS + d)]));
  const order = cv.every((c, q) => !q || c[0] > cv[q - 1][0] + 50), bends = turn.every((t, q) => Math.abs(t.s) > 2.09 && Math.sign(t.s) === cv[q][2]), own = cv.every((c, q) => Math.abs(c[1] - alt[q]) < 3);
  check('bends: 5 over 120 degrees, in order up the road, each the way its sign says, each sign\'s altitude the road\'s; the hairpins under 20 m round, the upper two under 10 m',
    cv.length === 5 && order && bends && own && [1, 2, 3].every(q => turn[q].r < 20) && turn[2].r < 10 && turn[3].r < 10,
    cv.map((c, q) => `${c[0]} m: ${Math.round(turn[q].s * 57.3)} deg r ${turn[q].r.toFixed(1)} m at ${Math.round(alt[q])} m`).join(', '));
  const nm = T.names.map(q => q.n), at = (q) => T.altAt(T.hy[T.idx(T.startS + q.d)]), num = (q) => { const m = q.n.match(/ · (\d+) m$/); return m ? +m[1] : NaN; };
  const hp = T.names.filter(q => /^Serpentina \d · \d+ m$/.test(q.n));
  check('names: the hairpins (Serpentina 1 .. 3) on def.curves\' three tightest, Pattiyakumbura, Ella Rock and Ella, in order, each altitude the road\'s, each with the commentator\'s lines',
    hp.length === 3 && hp.every((q, j) => Math.abs(q.d - cv[j + 1][0]) < 1 && Math.abs(num(q) - at(q)) < 3) && /^Pattiyakumbura · \d+ m$/.test(nm[0]) && Math.abs(num(T.names[0]) - at(T.names[0])) < 3 &&
    nm.includes('Ella Rock') && /^Ella · 99\d m$/.test(nm[nm.length - 1]) && Math.abs(num(T.names[nm.length - 1]) - at(T.names[nm.length - 1])) < 3 &&
    T.names.every((q, j) => (!j || q.d > T.names[j - 1].d) && q.say && q.say.length >= 2) && T.names[T.names.length - 1].d <= T.raceLen, nm.join(' | '));
}

// 3. the data for the road's own world (tools/ella/build.py): the terrain rows, the land cover cell for cell (forest most of it, the grass,
// the town, the tea gardens, the fields), the streams crossing the road under its two bridges, the buildings, the bus stops, the viewpoints,
// the car parks, the far view's grid
{
  const D = def.dem, L = def.lc, A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const rows = D.rows.length === D.nz && D.rows.every(([a, k]) => a >= 0 && a + k <= D.nx), cellsNear = D.rows.reduce((s, r) => s + r[1], 0), res = Buffer.from(D.res, 'base64').length === cellsNear;
  let cells = 0, maxC = 0; const cnt = new Array(8).fill(0);
  for (let p = 0; p < L.rle.length;) { const s = A64.indexOf(L.rle[p++]); let k = (s & 7) + 1; if ((s & 7) === 7) { let e; do { e = A64.indexOf(L.rle[p++]); k += e; } while (e === 63 && p < L.rle.length); } cells += k; maxC = Math.max(maxC, s >> 3); cnt[s >> 3] += k; }
  check('data: the terrain rows and residuals, the land cover cell for cell (forest most, grass, the town, the tea gardens, the fields)',
    rows && res && cells === L.nx * L.nz && maxC <= 7 && cnt[1] > cells / 2 && cnt[0] > cells / 10 && cnt[3] > 200 && cnt[6] > 100 && cnt[7] > 100,
    `dem ${D.nx}x${D.nz}, lc ${L.nx}x${L.nz} (${cells} cells: grass ${cnt[0]}, trees ${cnt[1]}, built ${cnt[3]}, tea ${cnt[6]}, fields ${cnt[7]})`);
  // the streams (OpenStreetMap's waterways): each bridge over one of them, the two crossings of the road there
  const cross = [];
  (def.streams || []).forEach((p) => { let prev = null; for (let j = 0; j + 1 < p.length; j += 2) { const q = T.query(p[j], p[j + 1], -1, {});
    if (prev && Math.sign(q.d) !== Math.sign(prev.d) && Math.abs(q.s - prev.s) < 30 && Math.abs(q.d) < 60 && Math.abs(prev.d) < 60) cross.push(q.s - T.startS); prev = q; } });
  const br = def.bridges || [], over = br.every(([a, b]) => cross.some(s => s > a - 15 && s < b + 15));
  check('data: the streams, the two bridges each over one where it crosses the road (the second at the first hairpin: the stream from the Kital Ella falls)',
    (def.streams || []).length >= 8 && br.length === 2 && br.every(([a, b]) => b > a + 10 && b - a < 40) && over && Math.abs(br[1][0] - def.curves[1][0]) < 60,
    `${def.streams.length} streams, crossing at ${cross.map(s => Math.round(s)).join(', ')} m, bridges ${br.map(([a, b]) => `${a}-${b}`).join(', ')} m`);
  const F = def.farDem, nf = F.nx * F.nz, B = def.bld || [], st = def.stops || [];
  check('data: the buildings (generic: houses, guesthouses and shops, public), the bus stops by the road, 2 viewpoints, 2 car parks, the shops and cafés, the far view (~10 km round on a 250 m grid)',
    B.length > 400 && B.every(b => b.length === 7 && [0, 1, 5, 6].includes(b[5])) && B.filter(b => b[5] === 5).length > 20 && st.length >= 4 && st.every(s => s.length === 3 && Math.abs(s[1]) === 1) &&
    (def.views || []).length === 2 && (def.parks || []).length === 2 && (def.poi || []).length >= 8 && Buffer.from(F.b64, 'base64').length === 2 * nf && F.lake.reduce((a, b) => a + b, 0) === nf && F.cell === 250,
    `${B.length} buildings (${B.filter(b => b[5] === 5).length} guesthouses and shops), ${st.length} stops, ${def.views.length} viewpoints, ${def.parks.length} car parks, ${def.poi.length} shops and cafés, far ${F.nx}x${F.nz} from ${F.lo} m`);
  // the footways by the road (tools/ella/obcestje.py, OpenStreetMap): scenery on the ground, numbers only (no names); each part off the
  // asphalt and near the road: footpaths, steps and the footbridge, no streets or driveways (those are package E's connectors with the
  // posts, def.stranske: the user's choice 24. 11. 2026); the zebra on the road past the line
  const W = def.ways || [], kc = new Array(6).fill(0), q = {}; let off = true, near = true;
  const okW = W.length >= 5 && W.every(r => r.length >= 7 && r.length % 2 === 1 && r.every(v => typeof v === 'number') && r[0] >= 0 && r[0] <= 5 && r[1] >= 0 && r[1] <= 4 && r[2] >= 8 && r[2] <= 80);
  W.forEach((r) => { kc[r[0]]++; let dm = 1e9; for (let j = 3; j + 1 < r.length; j += 2) { T.query(r[j], r[j + 1], -1, q); dm = Math.min(dm, Math.abs(q.d)); if (Math.abs(q.d) < T.w - 0.3) off = false; } if (dm > T.w + 41) near = false; });
  const zc = (def.crossings || []).map(([x, z]) => { T.query(x, z, -1, q); return [q.s, q.d]; });
  check('data: the footways by the road (footpaths, steps, a footbridge; no streets or driveways), each off the asphalt and near the road; one zebra on the road past the line',
    okW && off && near && kc[0] + kc[1] + kc[2] === 0 && kc[3] >= 2 && kc[4] >= 2 && kc[5] === 1 && zc.length === 1 && zc[0][0] > T.finishS && zc[0][0] < T.finishS + 250 && Math.abs(zc[0][1]) < 6,
    `${W.length} parts (by kind ${kc.join('/')}), the zebra ${zc.map(([s, d]) => `${Math.round(s - T.finishS)} m past the line, ${d.toFixed(1)} m across`).join('')}`);
}

// 4. the traffic keeps left (Ella) and right (Vršič): every vehicle on its own half, both ways; the trunk road's own mix: cars, vans, many
// buses, lorries, no motorbikes, a few cyclists at the left edge
{
  const orig = Math.random; Math.random = seeded(3);
  const d = new C.Race(T, opts({ numAI: 1, playerGrid: 2, traffic: true, damage: 2 })), tf = d.tf;
  const V = new C.Track(C.TRACKS.find(x => x.id === 'vrsic')), dv = new C.Race(V, opts({ numAI: 1, playerGrid: 2, traffic: true, damage: 2 }));
  Math.random = orig;
  const own = tf.veh.filter(left), kinds = [0, 1, 2, 3, 4].map(k => tf.veh.filter(v => v.kind === k).length), cyc = tf.veh.filter(v => v.kind === 4);
  check('traffic: keeps left (uphill on the left half, downhill on the right as the race sees it), cyclists at the left edge; cars, vans, buses and lorries, no motorbikes',
    tf.sd === -1 && own.length === tf.veh.length && tf.veh.some(v => v.dir > 0) && tf.veh.some(v => v.dir < 0) && cyc.every(v => v.d * v.dir < -(T.w - 1)) &&
    kinds[0] > 0 && !kinds[3] && tf.veh.some(v => v.p === 5) && tf.veh.length > 8,
    `${tf.veh.length} vehicles (${tf.veh.filter(v => v.dir > 0).length} up, ${tf.veh.filter(v => v.dir < 0).length} down), on the left ${own.length}; cars ${kinds[0]}, vans ${kinds[1]}, buses ${kinds[2]}, motorbikes ${kinds[3]}, cyclists ${kinds[4]}, lorries ${tf.veh.filter(v => v.p === 5).length}`);
  check('traffic: Vršič keeps right as before', dv.tf.sd === 1 && dv.tf.veh.every(v => v.d * v.dir > 0.5), `${dv.tf.veh.length} vehicles`);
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
  while (t < 600 && r.cars.some(c => !c.finished)) {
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
  while (t < 600 && r.cars.some(c => !c.finished)) {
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
  let t = 0, k = 0; while (!P.finished && t < 600) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) r.rescue(P); }
  Math.random = orig;
  check('medals: gold < silver < bronze, dry and wet, the rain slower; gold = the stock rally car on the autopilot x 1.01', asc(M.cs) && asc(M.wet.cs) && M.wet.cs[0] > M.cs[0] && P.finished && Math.abs(P.finishTime * 1.01 - M.cs[0]) < 1.5,
    `dry ${M.cs.join('/')} s, wet ${M.wet.cs.join('/')} s, autopilot ${P.finishTime ? P.finishTime.toFixed(1) : '-'} s`);
}

// 9. the places on the HUD in English (js/lang.js, Lang.place): the hairpins and their altitudes by its rules, the place names as they are;
// the result of an escape ('Do Elle' -> 'To Ella')
{
  const ctx = { navigator: { language: 'en' }, localStorage: { getItem() { return null; }, setItem() {} }, document: { documentElement: {}, querySelectorAll() { return []; }, addEventListener() {} } };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(require('./lib/lang-vir.js')(), ctx);
  ctx.Lang.set('en');
  const en = T.names.map(q => ctx.Lang.place(q.n));
  check('names: the HUD\'s places in English (Pattiyakumbura, Ella Rock, Hairpin 1 .. 3 with their altitudes, Ella), the escape\'s "To Ella"',
    en[0] === T.names[0].n && en.includes('Ella Rock') && en.some(x => /^Hairpin 1 · 8\d\d m$/.test(x)) && en.some(x => /^Hairpin 3 · 9\d\d m$/.test(x)) && en[en.length - 1] === T.names[T.names.length - 1].n && ctx.Lang.place(def.escTo) === 'To Ella', en.join(' | '));
}

// 10. the course flyover before the race (def.fly, Render.pkFly): from the start to the finish, its places in order up the road, each at a
// named place of the HUD (the hairpins' at the first of them), each caption in English (Lang.tr; Ella Rock as it is); the sounds by the road
// know the place (js/sfx-okolje.js PLACE.ella, a line of its own: Ella's latitude and altitude, the tropics, not the default 45 degrees north)
{
  const F = def.fly || [], mid = F.slice(1, -1), ds = mid.map(f => f[0]);
  check('flyover: START first, CILJ (-1) last, the places between in order up the road, each at a named place of the HUD',
    F.length >= 5 && F[0][0] === 0 && F[0][1] === 'START' && F[F.length - 1][0] === -1 && F[F.length - 1][1] === 'CILJ' && ds.every((d, i) => !i || d > ds[i - 1]) && ds.every(d => T.names.some(q => Math.abs(q.d - d) < 1)), F.map(f => f[0] + ' ' + f[1]).join(' | '));
  const ctx = { navigator: { language: 'en' }, localStorage: { getItem() { return null; }, setItem() {} }, document: { documentElement: {}, querySelectorAll() { return []; }, addEventListener() {} } };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(require('./lib/lang-vir.js')(), ctx);   // (js/lang/<id>.js and js/lang.js, as index.html loads them)
  ctx.Lang.set('en');
  const en = mid.map(f => ctx.Lang.tr(f[1]));
  check('flyover: its captions in English (Ella Rock the same)', en.every((x, i) => x !== mid[i][1] || x === 'Ella Rock'), en.join(' | '));
  const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'sfx-okolje.js'), 'utf8'), m = src.match(/\bPLACE\.ella = \[([\d.]+), (\d+)\]/);
  check('sounds by the road: Ella\'s place (~6.85 degrees north, ~681 m), the tropics', !!m && Math.abs(+m[1] - 6.85) < 0.05 && Math.abs(+m[2] - 681) < 10, m ? m[0] : 'none');
}

// 11. the bridge over the stream ~1.3 km up (def.narrow, OSM's def.bridges[0]): its parapets at the road's edges (core.js: 1.6 m past the edge),
// not the wide verge's barrier off the line; past the bridge's ends the limits open out again
{
  const [a, b] = (def.narrow || [])[0] || [0, 0], at = d => T.idx(T.startS + d), lim = i => Math.max(T.bl[i], T.br[i]) - T.wAt(i);
  let on = 0; for (let d = a + 1; d <= b - 1; d++) on = Math.max(on, lim(at(d)));
  const br = def.bridges && def.bridges[0];
  check('bridge: the parapets at the road\'s edges over the stream (~1.3 km, OSM\'s bridge), the limits wider away from it',
    !!br && Math.abs(br[0] - a) < 1 && Math.abs(br[1] - b) < 1 && on <= 1.7 && lim(at(a - 120)) > on + 1, `narrow ${a}-${b}, on the bridge ${on.toFixed(2)} m past the edge, 120 m before ${lim(at(a - 120)).toFixed(2)} m`);
}

// 12. the roadside as built (js/world-ella.js in Node, tests/lib/svet.js): the cut banks, the grass and ferns on them, the gneiss rocks; all of it
// for the eye only, so every point of theirs stands past the race's barriers on both sides, well clear of the bridges' parapets
{
  const { T: W, scene, out } = require('./lib/svet.js').buildWorld(C, 'ella'), st = out.stats, CELL = 24;
  check('world: cut banks along 2.5 km or more of the roadsides, grass, ferns and rocks on them, the trees and houses there', st.banks >= 2500 && st.tufts > 5000 && st.ferns > 3000 && st.rocks > 300 && st.trees > 25000 && st.buildings > 400,
    `banks ${st.banks} m, tufts ${st.tufts}, ferns ${st.ferns}, rocks ${st.rocks}, trees ${st.trees}, buildings ${st.buildings}`);
  check('world: water-worn boulders along the two streams (100 or more)', st.boulders >= 100, `boulders ${st.boulders}`);
  check('world: the rocks stand on the ground, no air under their feet all round, on the steep side too', st.rockAir <= 0, `most air ${(+st.rockAir).toFixed(2)} m`);
  const key = (x, z) => Math.floor(x / CELL) + ',' + Math.floor(z / CELL), line = new Map();
  for (let i = 0; i < W.N; i++) { const k = key(W.px[i], W.pz[i]); (line.get(k) || line.set(k, []).get(k)).push(i); }
  let gap = 1e9, at = -1, nv = 0, nan = 0, over = 0;
  const deck = (i) => (def.bridges || []).some(([a, b]) => { const d = i * W.ds - W.startS; return d > a - 2 && d < b + 2; });
  scene.traverse((o) => { if (!o.isMesh || !String(o.name).startsWith('ella-breg')) return; const P = o.geometry.attributes.position.array;
    for (let v = 0; v < P.length; v += 3) { const x = P[v], z = P[v + 2]; nv++; if (!Number.isFinite(x + P[v + 1] + z)) { nan++; continue; }
      const a = Math.floor(x / CELL), b = Math.floor(z / CELL);
      for (let da = -1; da < 2; da++) for (let db = -1; db < 2; db++) for (const i of line.get((a + da) + ',' + (b + db)) || []) { const dx = x - W.px[i], dz = z - W.pz[i];
        if (Math.abs(dx * W.nz[i] - dz * W.nx[i]) > W.ds * 0.75) continue; const l = dx * W.nx[i] + dz * W.nz[i], g = Math.abs(l) - (l > 0 ? W.br[i] : W.bl[i]);
        if (g < gap) { gap = g; at = i; } if (deck(i) && g < 6) over++; } } });
  check('world: the banks and rocks keep past the barriers (0.7 m or more), 6 m or more at the bridges, no broken points', nv > 20000 && gap >= 0.7 && !over && !nan, `${nv} points, the nearest ${gap.toFixed(2)} m past the barrier at ${(at * W.ds - W.startS).toFixed(0)} m, too near a bridge ${over}, broken ${nan}`);
  // the ground told to the shared files (out.groundH: animals, contact shadows, mist) holds the banks too, the camera's (out.camFloor) and the road's strip do not: with the banks as obstacles only 5 animals were left
  let up = 0, near = 0, low = 0; for (let i = 0; i < W.N; i += 2) for (const l of [-1, 1]) for (let o = 0; o <= 30; o += 1.5) { const x = W.px[i] + W.nx[i] * l * o, z = W.pz[i] + W.nz[i] * l * o, d = out.groundH(x, z) - out.camFloor(x, z);
    if (d < -1e-6) low++; if (d > 0.5) up++; if (Math.abs(d) > 1e-6 && o <= (l > 0 ? W.br[i] : W.bl[i])) near++; }
  check('world: the ground of the shared files with the banks on it, as before between the barriers', up > 1000 && !near && !low, `${up} points on the banks, ${near} between the barriers, ${low} lower than before`);
  const lf = out.lifeStats || {}; check('world: animals by the road (15 or more, macaques and egrets among them)', lf.animals >= 15 && lf.kinds.macaque > 0 && lf.kinds.egret > 0, JSON.stringify([lf.animals, lf.kinds]));
}

// no invisible fence (the user's decision of 31. 12. 2026): def.unfenced, a car too far off the road is put back on it (Race._offRoad, as on
// Isuna and Killar); what is drawn still holds a car: the parapets, the bridges', the steep banks, the houses (def.rock, tools/ella-ovire.mjs)
{
  const { spawnSync } = require('child_process'), orig = Math.random;
  const race = (s, d, turn, v, car = C.MODELS[4]) => {   // the player alone, its middle d metres right of the road's middle, turned by turn from the road's direction
    Math.random = seeded(3);
    const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 1, tt: true, playerModel: car, assist: 2, phys: 'cs', seed: 11, difficulty: 1, damage: 2 }), P = r.player; r.start();
    const i = T.idx(s), h = T.hd[i] + turn; P.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v;
    return { r, P };
  };
  const go = (m, side, n = 480, v = 18, a = 0.35) => {   // off the road for up to n steps: how far out, the hit, put back or not and how it stands then, a fall
    const s = T.startS + m, { r, P } = race(s, side * (T.w - 1.5), side * a, v); let out = -1e9, wall = 0, past = -1e9, fell = 0;
    for (let k = 0; k < n && !P.offN; k++) { Math.random = seeded(100 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; r.step(DT); if (P.fall) fell = 1; wall = Math.max(wall, P.hitWall || 0); P.hitWall = 0; if (!P.offN) { out = Math.max(out, side * P.q.d - T.w); past = Math.max(past, side * P.q.d - (side > 0 ? P.q.br : P.q.bl)); } }
    Math.random = orig; const q = T.query(P.x, P.z, P.q.i, {});
    return { m, side, out, past, wall, fell, put: P.offN || 0, on: Math.abs(q.d) < T.w && Math.cos(P.h - T.hd[q.i]) > 0.99, along: q.s - s, dmg: P.dmg };
  };
  const nm = (x) => x.m + (x.side > 0 ? 'R' : 'L'), stand = (m, side, off) => { const { r, P } = race(T.startS + m, side * (T.w + off), 0, 0); for (let k = 0; k < 120; k++) { Math.random = seeded(700 + k); P.inThr = 0; P.inBrk = 1; P.inSteer = 0; r.step(DT); } Math.random = orig; return P.offN || 0; };
  const free = [[250, -1], [650, -1], [2300, -1], [2200, -1]].map(([m, sd]) => go(m, sd));
  check('no invisible fence: off the road where nothing is drawn, no wall; put back on the road, along it, undamaged', free.every(x => !x.wall && x.put === 1 && x.on && !x.dmg && x.out >= 10 && x.along > -5), free.map(x => `${nm(x)} ${x.out.toFixed(1)} m${x.wall ? ' WALL' : ''}`).join(', '));
  check('off the road for good only past 10 m from its edge: standing 9 m from it a car stays, 11 m from it it is put back', [250, 2300].every(m => stand(m, -1, 9) === 0 && stand(m, -1, 11) >= 1));
  // the retaining walls between the hairpins' legs (the ground up to 30 m lower; the independent review of 31. 12. 2026, K1752): no car stands in the air past their top (def.ledge)
  const walls = [[3264, -1], [3288, -1], [3310, -1], [3385, -1], [3640, 1], [3660, 1], [3675, 1]], edge = (m, sd) => T.ledge[sd > 0 ? 1 : 0][T.idx(T.startS + m)] - T.w, over = walls.map(([m, sd]) => go(m, sd));
  check('the retaining walls between the hairpins\' legs: over the top a car is put back at once, on the road, undamaged (0.3 s: at most 6 m further at 18 m/s)', over.every((x, k) => edge(...walls[k]) > 1 && !x.wall && !x.fell && x.put === 1 && x.on && !x.dmg && x.out < edge(...walls[k]) + 6), over.map((x, k) => `${nm(x)} edge ${edge(...walls[k]).toFixed(1)} m, out ${x.out.toFixed(1)} m`).join(', '));
  check('the same standing: a wheel past the wall\'s top put back, all four on the verge before it left alone', walls.every(([m, sd]) => stand(m, sd, edge(m, sd) + 0.3) >= 1 && stand(m, sd, edge(m, sd) - 0.4) >= 1 && stand(m, sd, edge(m, sd) - 1.2) === 0));
  // the ends of those walls, where the coping is past 10 m from the road's edge (the independent review of 31. 12. 2026, K1806): a long car straight across the road stood there with its nose in the air
  const long = ['slonmt', 'pescenjak', 'postri', 'jezek'].map(id => C.MODELS.find(x => x.id === id)), hang = [];
  for (const [m, sd] of [[3420, -1], [3422, -1], [3424, -1], [3706, 1], [3708, 1], [3710, 1]]) for (const M of long) { const i = T.idx(T.startS + m), b = (sd > 0 ? T.br : T.bl)[i] + 0.42, { r, P } = race(T.startS + m, sd * (b + 1 - M.len * 0.3), sd * Math.PI / 2, 0, M);
    for (let k = 0; k < 120 && !P.offN; k++) { Math.random = seeded(700 + k); P.inThr = 0; P.inBrk = 1; P.inSteer = 0; r.step(DT); } Math.random = orig; if (!P.offN) hang.push(`${M.id} ${m}${sd > 0 ? 'R' : 'L'}`); }
  check('the same at the walls\' ends (3424 m left, 3712 m right): a long car with its front wheels past the coping is put back', long.every(Boolean) && !hang.length, hang.slice(0, 8).join(', '));
  // beside the parapet that begins there (K1820): the car's middle beside it, its nose past the coping before its end
  const nose = []; for (const id of ['pico', 'slonmt', 'jezek']) for (const m of [3426, 3427]) for (const deg of [140, 120, 100]) { const M = C.MODELS.find(x => x.id === id), t = deg * Math.PI / 180, d = T.bl[T.idx(T.startS + m)] + 0.72 - 0.3 * M.len * Math.sin(t) - 0.45 * M.wid * Math.abs(Math.cos(t)), { r, P } = race(T.startS + m, -d, -t, 0, M);
    for (let k = 0; k < 120 && !P.offN; k++) { Math.random = seeded(700 + k); P.inThr = 0; P.inBrk = 1; P.inSteer = 0; r.step(DT); } Math.random = orig; const e = T.ledge[0][P.q.i], u = P.h - T.hd[P.q.i], reach = Math.abs(P.q.d) + 0.3 * M.len * Math.abs(Math.sin(u)) + 0.45 * M.wid * Math.abs(Math.cos(u));
    if (!P.offN && !(e > 0 && reach < e - 1)) nose.push(`${id} ${m}L ${deg}`); }   // (put back, or held by the parapet and pushed back over a few steps: all of it on the verge, at least 1 m before the coping)
  check('the same beside the end of the parapet (3426 m left): put back or pushed back onto the verge, never with its nose past the coping', !nose.length, nose.slice(0, 8).join(', '));
  const held = [[200, 1], [3435, -1], [1322, 1], [1317, -1], [2000, 1], [3085, -1], [3450, -1]].map(([m, sd]) => go(m, sd, 200));
  check('what is drawn holds a car: the parapets on both sides, the first bridge\'s', held.every(x => x.wall > 0 && x.past < 1), held.map(x => `${nm(x)} ${x.past.toFixed(1)} m${x.wall ? '' : ' NO WALL'}`).join(', '));
  let fell = 0, runs = 0; for (const [a, b] of T.def.bridges) for (let m = a - 80; m < b; m += 8) for (const sd of [-1, 1]) { runs++; fell += go(m, sd).fell; }
  check('nobody falls off a bridge, nor past the end of its parapet (only Killar has falls)', runs > 40 && !fell, `${runs} runs, ${fell} falls`);
  const t = spawnSync(process.execPath, [path.join(__dirname, '../tools/ella-ovire.mjs'), '--check'], { encoding: 'utf8' });
  check('def.rock follows the parapets, the bridges, the banks and the houses, def.ledge the retaining walls\' tops (tools/ella-ovire.mjs --check)', t.status === 0, t.status ? (t.stdout + t.stderr).trim().split('\n').pop() : '');
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exitCode = bad ? 1 : 0;
