// Mã Pí Lèng: an open road with four ways to drive it on one card, as Dadès and Santo Antão (def.modes: the race, the time trial, the duel
// in the traffic and the run from the police); the first of the five short roads outside Europe (docs/nove-proge-1-0.md, Del 4: K1). The
// road: the real line of the national road QL4C on the karst plateau of Đồng Văn (Hà Giang, Vietnam), at full scale, ~3 km (extended 9. 12. 2026): up
// from ~1184 m through three hairpins (def.curves) to the crest by the memorial to the road's builders (~1256 m, the pass, def.altTop: the HUD's
// altitude goes up to it), then down along the cliffs above the Nho Quế past two viewpoints to the finish (~1105 m). Its data as tools/kratke/build.py wrote it and
// the road's own world (js/world-mapileng.js) reads it: the terrain's rows, the land cover's run-length code (7 classes), the viewpoint, the
// information board, the memorial, the shrine, the museum and the café by the road, the far view's grid. The open road's traffic is its own
// mix (def.traffic: the motorbikes of the mountain roads the most). A whole race (12 AI + the player on autopilot): every car finishes and
// pulls up in its own slot past the line; a whole duel in the traffic on autopilot: both reach the finish and the traffic keeps moving. The
// medal times of the time trial: the stock rally car on the autopilot. The places on the HUD in English (js/lang.js, Lang.place).
//   node tests/mapileng.test.js
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { loadCore } = require('./lib/core.js');
const { DT, seeded } = require('./lib/sim.js');

const C = loadCore();
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const def = C.TRACKS.find(d => d.id === 'mapileng'), T = new C.Track(def);
const opts = (o) => Object.assign({ numAI: 12, playerGrid: 12, laps: 1, playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 11, difficulty: 1 }, o);
const wrap = (a) => a - 2 * Math.PI * Math.round(a / (2 * Math.PI));
const sOf = (p) => { const q = T.query(p[0], p[1], -1, {}); return { s: q.s - T.startS, d: q.d }; };

// 1. the track: an open road, four ways to drive it, its checkpoints; at full scale, ~3 km (extended 9. 12. 2026: every road to ~1:30); its name
// as the rules want it
check('track: an open road with four ways to drive it (def.modes: race, time trial, traffic), 2 checkpoints, the road 9 m wide, named "Kraj, Država", a real track (not def.pending, not def.test: chosen by the user over Hải Vân, 22. 11. 2026)',
  !def.pending && !def.test && def.open && !def.timeTrial && (def.modes || []).join(',') === 'race,tt,traffic' && T.cpS.length === 2 && T.w === 4.5 && def.name === 'Mã Pí Lèng, Vietnam' && def.en.name === 'Mã Pí Lèng, Vietnam',
  `race ${Math.round(T.raceLen)} m, ${T.cpS.length} checkpoints, ${def.alt[0]} -> ${def.alt[1]} m, modes ${(def.modes || []).join(',')}`);
let top = -1e9, low = 1e9, sTop = 0;
for (let i = T.startIdx; i <= T.finishIdx; i++) { const a = T.altAt(T.hy[i]); if (a > top) { top = a; sTop = i * T.ds - T.startS; } low = Math.min(low, a); }
check('track: up from ~1184 m through the hairpins to the crest by the memorial (~1256 m, the pass), then down along the cliffs to the finish (~1105 m, the lowest), 2.9-3.0 km',
  Math.abs(def.alt[0] - 1184) < 5 && Math.abs(def.alt[1] - 1105) < 5 && Math.abs(top - 1256) < 4 && Math.abs(def.altTop - top) < 3 && sTop > 780 && sTop < 940 && low > def.alt[1] - 3 &&
  T.raceLen > 2900 && T.raceLen <= 3000 && Math.abs(T.altAt(T.hFinish) - def.alt[1]) < 1 && Math.abs(def.realKm - T.raceLen / 1000) < 0.02,
  `${Math.round(T.raceLen)} m, the road ${Math.round(low)}-${Math.round(top)} m (the top ${Math.round(sTop)} m from the start)`);
check('track: not in the big championship (an open road is no circuit)', !C.CHAMPS.find(s => s.id === 'veliko').tracks.includes('mapileng'));
check('track: the run-up for the grid behind the start (~220 m) and the room for the cars past the finish (~260 m), on the same road',
  T.startS > 200 && T.len - T.finishS > 230, `${Math.round(T.startS)} m before the line, ${Math.round(T.len - T.finishS)} m past the finish`);

// 2. the three hairpins: in order up the road, each a real bend of the line the way its sign says (135 degrees and more within 120 m of
// road, near its sign), each sign's altitude the road's own; the HUD knows them and the memorial
{
  const turnAt = (c, h) => { const a = T.idx(c - h), b = T.idx(c + h); let s = 0; for (let i = a; i < b; i++) s += wrap(T.hd[i + 1] - T.hd[i]); return s; };
  const cv = def.curves || [], turn = cv.map(([d, , dir]) => { let best = 0; for (let c = d - 40; c <= d + 40; c += 4) for (const h of [20, 30, 40, 50, 60]) best = Math.max(best, turnAt(T.startS + c, h) * dir); return best * dir; });
  const alt = cv.map(([d]) => T.altAt(T.hy[T.idx(T.startS + d)]));
  const order = cv.every((c, k) => !k || c[0] > cv[k - 1][0] + 50), bends = turn.every((a, k) => Math.abs(a) > 2.35 && Math.sign(a) === cv[k][2]), own = cv.every((c, k) => Math.abs(c[1] - alt[k]) < 3);
  check('hairpins: 3, in order up the road, each a bend of 135 degrees and more the way its sign says, each sign\'s altitude the road\'s', cv.length === 3 && order && bends && own,
    `turns ${turn.map(a => Math.round(a * 57.3)).join(' ')}, altitudes ${alt.map(a => Math.round(a)).join(' ')}`);
  const num = (q) => +q.n.match(/(\d)\.(\d{3}) m$/).slice(1).join(''), at = (q) => T.altAt(T.hy[T.idx(T.startS + q.d)]), hp = T.names.filter(q => /^Serpentina \d+ · \d\.\d{3} m$/.test(q.n));
  const mem = T.names.find(q => q.n === 'Spomenik');
  check('hairpins: the HUD and the commentator know them (Serpentina 1 .. 3, at their altitudes) and the memorial (no altitude: the HUD\'s altitude stops at the finish\'s)',
    hp.length === 3 && hp.every((q, k) => q.say && q.n.startsWith('Serpentina ' + (k + 1) + ' ') && Math.abs(num(q) - at(q)) < 3 && Math.abs(q.d - cv[k][0]) < 1) &&
    mem && mem.say && Math.abs(mem.d - sTop) < 60, T.names.map(q => q.n).join(' | '));
  // up the hairpins: the grade through the hairpins' apexes (+-12 m) lower than on the legs between them, nowhere steeper than ~12.5 %
  let gin = 0, nin = 0, gout = 0, nout = 0, gmax = 0;
  const near = (s) => cv.some(([d]) => Math.abs(s - T.startS - d) < 12), far = (s) => cv.every(([d]) => Math.abs(s - T.startS - d) > 45);
  for (let i = T.startIdx; i < T.finishIdx; i++) { const s = i * T.ds, g = Math.abs(T.grade[i]); gmax = Math.max(gmax, g); if (near(s)) { gin += g; nin++; } else if (far(s)) { gout += g; nout++; } }
  check('grades: the hairpins flatter than the legs, nowhere steeper than ~12.5 %, the finish ~79 m below the start',
    gin / nin < 0.95 * gout / nout && gmax < 0.125 && Math.abs(T.hFinish - T.hStart + 79) < 3,
    `through the hairpins ${(gin / nin * 100).toFixed(1)} %, on the legs ${(gout / nout * 100).toFixed(1)} %, steepest ${(gmax * 100).toFixed(1)} %, finish ${(T.hFinish - T.hStart).toFixed(1)} m`);
}

// 3. the data for the road's own world (tools/kratke/build.py): the terrain rows, the land cover cell for cell (grass most of it, the trees,
// the maize fields), the two viewpoints by the road on the way down (OSM), the information board, the memorial, the shrine and the museum by the
// crest, the café; no houses on this stretch; the far view's grid
{
  const D = def.dem, L = def.lc, A64 = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_';
  const rows = D.rows.length === D.nz && D.rows.every(([a, k]) => a >= 0 && a + k <= D.nx), cellsNear = D.rows.reduce((s, r) => s + r[1], 0), res = Buffer.from(D.res, 'base64').length === cellsNear;
  let cells = 0, maxC = 0; const cnt = new Array(8).fill(0);
  for (let p = 0; p < L.rle.length;) { const s = A64.indexOf(L.rle[p++]); let k = (s & 7) + 1; if ((s & 7) === 7) { let e; do { e = A64.indexOf(L.rle[p++]); k += e; } while (e === 63 && p < L.rle.length); } cells += k; maxC = Math.max(maxC, s >> 3); cnt[s >> 3] += k; }
  check('data: the terrain rows and residuals, the land cover cell for cell (grass most, trees, the maize fields)', rows && res && cells === L.nx * L.nz && maxC <= 6 && cnt[0] > cells / 2 && cnt[1] > 1000 && cnt[6] > 50,
    `dem ${D.nx}x${D.nz}, lc ${L.nx}x${L.nz} (${cells} cells: grass ${cnt[0]}, trees ${cnt[1]}, shrubs ${cnt[2]}, built ${cnt[3]}, bare ${cnt[4]}, fields ${cnt[6]})`);
  const v = (def.views || []).map(sOf), b = (def.boards || []).map(sOf), mem = T.names.find(q => q.n === 'Spomenik') || { d: -1e9 };
  const vn = T.names.filter(q => /^Razgledišče/.test(q.n));
  check('data: the two viewpoints by the road on the way down (OSM, each with its name on the HUD), the information board by the memorial',
    v.length === 2 && v.every((p, k) => p.s > 1000 && p.s < T.raceLen && Math.abs(p.d) < 30 && vn[k] && Math.abs(vn[k].d - p.s) < 10) && b.length === 1 && Math.abs(b[0].s - mem.d) < 40 && Math.abs(b[0].d) < 60,
    `viewpoint ${v.map(p => `${Math.round(p.s)} m/${p.d.toFixed(1)}`).join(' ')}, board ${b.map(p => `${Math.round(p.s)} m/${p.d.toFixed(1)}`).join(' ')}`);
  const M = (def.marks || []).map(m => Object.assign({ k: m[2] }, sOf(m))), kinds = M.map(m => m.k).sort().join(',');
  const byMem = M.filter(m => m.k !== 'cafe').every(m => Math.abs(m.s - mem.d) < 50);
  check('data: the memorial, the shrine and the museum by the crest, the café lower down; all within 60 m of the road (the camera\'s band); no houses',
    kinds === 'cafe,monument,museum,shrine' && byMem && M.every(m => Math.abs(m.d) < 60 && m.s > 0 && m.s < T.raceLen) && (def.bld || []).length === 0,
    M.map(m => `${m.k} ${Math.round(m.s)} m/${m.d.toFixed(1)}`).join(', '));
  const F = def.farDem, nf = F.nx * F.nz;
  let wet = 0; F.lake.forEach((r, k) => { if (k % 2) wet += r; });
  check('data: the far view (~24 km round on a 150 m grid, heights 2 bytes a node; the wet nodes: the Nho Quế in its canyon and the reservoir, OSM)',
    Buffer.from(F.b64, 'base64').length === 2 * nf && F.lake.reduce((a, b) => a + b, 0) === nf && F.cell === 150 && F.nx * F.cell > 23000 && wet > 60 && wet < 400,
    `far ${F.nx}x${F.nz} from ${F.lo} m, ${wet} wet nodes`);
}

// 4. the open road's traffic: the motorbikes the most of the motor traffic (the mountain roads of Hà Giang), the minibuses, cars; both ways
{
  const orig = Math.random; Math.random = seeded(3);
  const d = new C.Race(T, opts({ numAI: 1, playerGrid: 2, traffic: true, damage: 2 })), tf = d.tf;
  Math.random = orig;
  const motor = tf.veh.filter(v => v.kind !== 4), mb = motor.filter(v => v.kind === 3), others = [0, 1, 2].map(k => motor.filter(v => v.kind === k).length);
  check('traffic: the motorbikes the most of the motor traffic, minibuses and cars, both ways', motor.length >= 5 && mb.length >= Math.max(...others) && mb.length >= motor.length / 3 &&
    motor.some(v => v.dir > 0) && motor.some(v => v.dir < 0),
    `${tf.veh.length} vehicles: ${mb.length} motorbikes, ${others[0]} cars, ${others[1]} vans, ${others[2]} buses and lorries, ${tf.veh.length - motor.length} cyclists`);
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

// 8. the medal times of the time trial (dry, wet and in winter): gold < silver < bronze, the rain slower; gold is the stock rally car on the autopilot x 1.01
{
  const M = def.medals, asc = (a) => Array.isArray(a) && a.length === 3 && a[0] < a[1] && a[1] < a[2];
  const orig = Math.random; Math.random = seeded(3);
  const r = new C.Race(T, opts({ tt: true, numAI: 0, playerGrid: 1 })), P = r.player; r.start();
  let t = 0, k = 0; while (!P.finished && t < 600) { Math.random = seeded(5000 + (++k)); C.aiControl(P, r, DT); r.step(DT); t += DT; if (P.stuckT > 3 || P.wrongT > 3) r.rescue(P); }
  Math.random = orig;
  check('medals: gold < silver < bronze, dry and wet, the rain slower; gold = the stock rally car on the autopilot x 1.01', asc(M.cs) && asc(M.wet.cs) && M.wet.cs[0] > M.cs[0] && P.finished && Math.abs(P.finishTime * 1.01 - M.cs[0]) < 1.5,
    `dry ${M.cs.join('/')} s, wet ${M.wet.cs.join('/')} s, autopilot ${P.finishTime ? P.finishTime.toFixed(1) : '-'} s`);
  // in winter (docs/dez-sneg.md): its own set, slower than the summer's, the snow slower still; gold = the same car's winter run x 1.01
  const Z = M.winter; Math.random = seeded(3);
  const rz = new C.Race(T, opts({ tt: true, numAI: 0, playerGrid: 1, winter: true })), Pz = rz.player; rz.start();
  t = 0; k = 0; while (!Pz.finished && t < 600) { Math.random = seeded(5000 + (++k)); C.aiControl(Pz, rz, DT); rz.step(DT); t += DT; if (Pz.stuckT > 3 || Pz.wrongT > 3) rz.rescue(Pz); }
  Math.random = orig;
  check('winter medals: gold < silver < bronze, in winter and in the snow; slower than the summer\'s, the snow slowest; gold = the stock rally car\'s winter run x 1.01',
    !!Z && asc(Z.cs) && asc(Z.wet.cs) && Z.cs[0] > M.cs[0] && Z.wet.cs[0] >= Z.cs[0] && Z.wet.cs[0] > M.wet.cs[0] && Pz.finished && Math.abs(Pz.finishTime * 1.01 - Z.cs[0]) < 1.5,
    Z ? `winter ${Z.cs.join('/')} s, snow ${Z.wet.cs.join('/')} s, autopilot ${Pz.finishTime ? Pz.finishTime.toFixed(1) : '-'} s` : 'no winter medals');
}

// 9. the places on the HUD in English (js/lang.js, Lang.place): the hairpins and their altitudes by its rules, the memorial and the escape's
// goal by its dictionary
{
  const ctx = { navigator: { language: 'en' }, localStorage: { getItem() { return null; }, setItem() {} }, document: { documentElement: {}, querySelectorAll() { return []; }, addEventListener() {} } };
  ctx.window = ctx; vm.createContext(ctx);
  vm.runInContext(require('./lib/lang-vir.js')(), ctx);
  ctx.Lang.set('en');
  const en = T.names.map(q => ctx.Lang.place(q.n));
  check('names: the HUD\'s places in English (Hairpin 1 · 1,210 m .. Hairpin 3 · 1,243 m, Monument: the word Spomenik as Llogara has it; the plateau, the terraces, the canyon, the cliff path, the two viewpoints), the escape\'s goal',
    en.join(' | ') === 'Đồng Văn Plateau · 1,184 m | Stone Terraces | Hairpin 1 · 1,210 m | Hairpin 2 · 1,216 m | Nho Quế Canyon | Hairpin 3 · 1,243 m | Monument | Cliff Path · 1,254 m | Viewpoint · 1,232 m | Nho Quế Viewpoint · 1,135 m' &&
    T.names.every(q => q.say && q.say.length) && ctx.Lang.place(def.escTo) === 'To the Mã Pí Lèng pass', en.join(' | '));
  const F = def.fly || [], fd = F.map(f => f[0]).filter(d => d >= 0), fen = F.map(f => ctx.Lang.tr(f[1]));
  check('flyover: the start, three places of names[] in order along the road (their captions in English from the dictionary), the finish',
    F.length === 5 && F[0][0] === 0 && F[F.length - 1][0] === -1 && fd.every((d, k) => !k || d > fd[k - 1]) && fd.every(d => d < T.finishS) &&
    F.slice(1, -1).every(f => T.names.some(q => q.n === f[1] && Math.abs(q.d - f[0]) < 1)) && fen.join(' | ') === 'START | Stone Terraces | Nho Quế Canyon | Monument | FINISH', fen.join(' | '));
}

// Realizem E (docs/realizem/paket-e.md, #1025): the side roads from OpenStreetMap (def.stranske, World.cesta.stranske, drawn by js/world-mapileng.js since 9. 12.)
// only for the look: the track's model the same without it (the line, the heights, the barriers' lines), the roads from their mouths ~60 m
// into the land (the one to the memorial ~205 m: OSM way 455836279), at their real width (tracks or drives: 3.5 m)
{
  const T0 = new C.Track(Object.assign({}, def, { stranske: undefined })), same = ['px', 'pz', 'hy', 'bl', 'br'].every(k => T0[k].length === T[k].length && T0[k].every((v, i) => v === T[k][i]));
  const len = (def.stranske || []).map(r => { let l = 0; for (let k = 2; k + 1 < r[6].length; k += 2) l += Math.hypot(r[6][k] - r[6][k - 2], r[6][k + 1] - r[6][k - 1]); return l; });
  check('road: the two side roads from OpenStreetMap (Realizem E) only for the look: the model the same without them, the one to the memorial ~205 m along its line in the map (it ended cut off on the open slope before), the other at most ~60 m, 3.5 m wide',
    len.length === 2 && same && len[0] > 195 && len[0] < 215 && len[1] > 5 && len[1] < 70 && def.stranske.every(r => r[3] === 3.5), `${len.length} roads, ${len.map(l => l.toFixed(0)).join(', ')} m`);
  // (the road's own world draws them: before 9. 12. only js/world-kratke.js had the block, so the roads stayed in the data, unseen)
  const src = fs.readFileSync(path.join(__dirname, '..', 'js', 'world-mapileng.js'), 'utf8');
  check('road: js/world-mapileng.js lays the side roads (World.cesta.stranske: their strips, shoulders, mouths and posts)',
    ['World.cesta.stranske(T, def.stranske', 'SR.asfalt(', 'SR.robovi(', 'SR.predmeti(', 'SR.rez['].every(k => src.includes(k)));
}

// the lane down to the hamlet and the paved area round the memorial (OpenStreetMap, ODbL): where they leave the road, and by it (60 m)
{
  const pairs = (a, k) => { const o = []; for (; k + 1 < a.length; k += 2) o.push(sOf([a[k], a[k + 1]])); return o; };
  const L = (def.lanes || []).map(l => pairs(l, 2)), Z = (def.plazas || []).map(z => pairs(z, 0));
  check('the lane to the hamlet under the start (def.lanes): 4.2 m of concrete, from the asphalt\'s edge at 25-60 m, away from it on one side',
    L.length === 2 && def.lanes[0][0] === 4.2 && def.lanes[0][1] === 0 && L[0][0].s > 25 && L[0][0].s < 60 && Math.abs(L[0][0].d) < 6 && L[0].slice(1).every((q, k) => Math.sign(q.d) === Math.sign(L[0][0].d) && Math.abs(q.d) > Math.abs(L[0][k].d)),
    L.map(l => `${l[0].s.toFixed(0)} m, d ${l.map(q => q.d.toFixed(0)).join(' ')}`).join('; '));
  // the turnaround's second arm (way 905645173): from the side road at ~1424 m on the left, ending short of the main road, past its barrier
  const tk = (def.stranske || []).find(r => r[0] > 1400 && r[1] < 0), arm = (def.lanes || [])[1] || [0, 0];
  check('the short second arm of the turnaround (def.lanes): 3.5 m, from a point of the side road at ~1424 m on the left, 30-36 m long, no mouth on the main road (OpenStreetMap joins it to nothing there)',
    !!tk && arm[0] === tk[3] && arm[1] === 2 && tk[6].some((x, k) => k % 2 === 0 && x === arm[2] && tk[6][k + 1] === arm[3]) &&
    Math.abs(Math.hypot(arm[8] - arm[6], arm[9] - arm[7]) + Math.hypot(arm[6] - arm[4], arm[7] - arm[5]) + Math.hypot(arm[4] - arm[2], arm[5] - arm[3]) - 33) < 3 &&
    L[1].every(q => q.d < 0 && -q.d > T.bl[T.idx(T.startS + q.s)] + arm[0] / 2),
    (L[1] || []).map(q => `${q.s.toFixed(0)}/${q.d.toFixed(1)} (${T.bl[T.idx(T.startS + q.s)].toFixed(1)})`).join(' '));
  check('the paved area by the memorial (def.plazas): one, from the asphalt out to at most 60 m, at 820-900 m, on one side of the road',
    Z.length === 1 && Math.min(...Z[0].map(q => Math.abs(q.d))) < 7 && Z[0].every(q => Math.abs(q.d) <= 60 && q.s > 800 && q.s < 920) && Math.min(...Z[0].map(q => q.s)) < 900,
    Z.map(z => z.map(q => `${q.s.toFixed(0)}/${q.d.toFixed(0)}`).join(' ')).join('; '));
}

// no invisible fence (the user's decision of 31. 12. 2026): def.unfenced, a car too far off the road is put back on it (Race._offRoad, as on
// Killar and Isuna); what is drawn still holds a car: the low parapets, the retaining walls over the leg below, where nobody may fall, and the
// slope that goes up beside the road (def.rock, tools/mapileng-ovire.mjs; its --check compares the line with the world as it is drawn)
{
  const orig = Math.random, LEG = [[466, 526, -1], [3046, 3074, -1], [764, 812, 1]];   // (metres after the start line, side: over the leg below)
  const race = (s, d, turn, v) => {   // the player alone, its middle d metres right of the road's middle, turned by turn from the road's direction
    Math.random = seeded(3);
    const r = new C.Race(T, opts({ numAI: 0, playerGrid: 1, tt: true, damage: 2 })), P = r.player; r.start();
    const i = T.idx(s), h = T.hd[i] + turn; P.place(T.px[i] + T.nx[i] * d, T.pz[i] + T.nz[i] * d, h); P.y = P.py = T.hy[i]; P.q = T.query(P.x, P.z, i, P.q); P.sPrev = P.q.s; P.vx = Math.cos(h) * v; P.vz = Math.sin(h) * v;
    return { r, P };
  };
  const go = (m, side, turn = 0.35, v = 18) => {   // off the road for up to 4 s: how far out, the hit, put back or not and how it stands then
    const s = T.startS + m, { r, P } = race(s, side * (T.w - 1.5), side * turn, v); let out = -1e9, wall = 0, past = -1e9, deep = -1e9;
    for (let k = 0; k < 480 && !P.offN; k++) { Math.random = seeded(100 + k); P.inThr = 0.6; P.inBrk = 0; P.inSteer = 0; r.step(DT); wall = Math.max(wall, P.hitWall || 0); P.hitWall = 0; if (!P.offN) { out = Math.max(out, side * P.q.d - T.w); past = Math.max(past, side * P.q.d - (side > 0 ? P.q.br : P.q.bl)); if (LEG.some(([a, b, sd]) => P.q.s - T.startS > a && P.q.s - T.startS < b && sd === side)) deep = Math.max(deep, side * P.q.d - (side > 0 ? P.q.br : P.q.bl)); } }
    Math.random = orig; const q = T.query(P.x, P.z, P.q.i, {});
    return { m, side, out, past, wall, put: P.offN || 0, on: Math.abs(q.d) < T.w && Math.cos(P.h - T.hd[q.i]) > 0.99, along: q.s - s, dmg: P.dmg, deep };
  };
  const stand = (m, side, off) => { const { r, P } = race(T.startS + m, side * (T.w + off), 0, 0); for (let k = 0; k < 120; k++) { Math.random = seeded(700 + k); P.inThr = 0; P.inBrk = 1; P.inSteer = 0; r.step(DT); } Math.random = orig; return P.offN || 0; };
  const say = (L, f) => L.map(x => `${x.m}${x.side > 0 ? 'R' : 'L'} ${f(x)}`).join(', ');
  const free = [[0, 1], [500, 1], [620, 1], [1610, 1], [1840, 1], [2200, 1], [2640, 1], [2900, 1], [570, -1], [1370, -1], [2110, -1]].map(([m, sd]) => go(m, sd));
  check('no invisible fence: off the road where nothing is drawn, no wall; put back on the road, along it, undamaged', free.every(x => !x.wall && x.put === 1 && x.on && !x.dmg && x.out >= 10 && x.along > -5), say(free, x => `${x.out.toFixed(1)} m${x.wall ? ' WALL' : ''}`));
  check('off the road for good only past 10 m from its edge: standing 9 m from it a car stays, 11 m from it it is put back', [[1700, 1], [2200, 1], [600, -1]].every(([m, sd]) => stand(m, sd, 9) === 0 && stand(m, sd, 11) >= 1));
  const held = [[-150, -1], [120, -1], [700, -1], [1000, -1], [1750, -1], [2600, -1], [400, 1], [1300, 1], [2720, 1], [2740, 1]].map(([m, sd]) => go(m, sd));
  check('the low parapets hold a car', held.every(x => x.wall > 0 && x.past < 1 && !x.put), say(held, x => x.past.toFixed(1) + ' m'));
  // (the museum by the memorial, 31. 12. 2026: fast enough, a car is past 10 m from the edge and at the house before the 0.3 s are over)
  const hs = [[840, 0.45, 40], [850, 0.6, 30], [860, 0.9, 25], [870, 1.2, 30], [878, 1.4, 40], [895, 1.9, 30]].map(([m, a, v]) => { const { r, P } = race(T.startS + m, T.w - 1.5, a, v); let far = 0, wall = 0; for (let k = 0; k < 480 && !P.offN; k++) { Math.random = seeded(100 + k); P.inThr = 0.6; P.inSteer = 0; r.step(DT); wall = Math.max(wall, P.hitWall || 0); P.hitWall = 0; if (!P.offN && P.q.s > T.startS + 876 && P.q.s < T.startS + 888) far = Math.max(far, P.q.d); } Math.random = orig; return { m, far, wall }; });
  check('the museum\'s wall holds a car: none drives through the house', hs.every(x => x.far < 19.9) && hs.some(x => x.wall > 0), hs.map(x => `${x.m} ${x.far.toFixed(1)}${x.wall ? ' wall' : ''}`).join(', '));
  const deep = [[455, -1], [470, -1], [485, -1], [500, -1], [3030, -1], [3045, -1], [760, 1], [775, 1], [790, 1]].flatMap(([m, sd]) => [[0.35, 18], [1.2, 12], [0.8, 30]].map(([a, v]) => go(m, sd, a, v)));
  check('over the leg below (a drop of 4 to 16 m) the retaining wall holds a car, at any angle and speed: nobody falls here', T.fallAt.every(A => A.every(v => !v)) && deep.every(x => x.deep < 0) && deep.filter(x => x.wall > 0).length > 24, Math.max(...deep.map(x => x.deep)).toFixed(1) + ' m past its line at the most');
}

// 1. 1. 2027 (P26): the road goes on past its end, as the real one does. Only drawn (krNaprej in js/world-mapileng.js): a car is stopped at the road's end by js/core.js as before, in front of the concrete blocks
{
  const { out } = require('./lib/svet.js').buildWorld(C, 'mapileng'), S = out.naprej || [], e = T.N - 1, a = S[0], z = S[S.length - 1];
  check('past the road\'s end the drawn road goes on from its last sample, in its direction and at its height', S.length > 60 && Math.hypot(a.x - T.px[e], a.z - T.pz[e]) < 0.01 && Math.abs(a.y - T.hy[e]) < 0.01 && a.tx * T.tx[e] + a.tz * T.tz[e] > 0.999);
  const gr = S.slice(1).map((s, k) => (s.y - S[k].y) / (s.q - S[k].q));
  check('it runs on for 250 m or more, without a step and nowhere steeper than 16 %', z.q >= 250 && gr.every(g => Math.abs(g) < 0.16), `${z.q.toFixed(0)} m, down by ${(a.y - z.y).toFixed(1)} m, steepest ${(100 * Math.max(...gr.map(Math.abs))).toFixed(1)} %`);
  const over = Math.max(...S.slice(1).flatMap(s => [-1, -0.5, 0, 0.5, 1].map(u => out.groundH(s.x + s.nx * s.w * u, s.z + s.nz * s.w * u) - s.y)));
  check('the ground stays under its asphalt', over < -0.05, `${over.toFixed(2)} m at the most`);
  let bare = 0, past = 0; out.root.traverse((m) => { if (!m.isMesh || !m.geometry.attributes.uv) return; if (m.material === out.asphaltMat) bare++; if (m.material === out.cestaMat) { const U = m.geometry.attributes.uv; for (let k = 0; k < U.count; k++) if (U.getY(k) * 8 > T.len + 200) past++; } });
  check('it is worn as the road is, and the road before it kept its wear (js/world-cesta.js)', !bare && past > 0, `${bare} plain pieces of asphalt`);
  // the walls between the legs of the hairpins (bk in js/world-mapileng.js) end in a clean edge: no piece of the verge hangs from the coping down past the wall's foot
  const at = new Map(); for (let i = 0; i < T.N; i++) { const k = Math.floor(T.px[i] / 20) + ',' + Math.floor(T.pz[i] / 20); if (!at.has(k)) at.set(k, []); at.get(k).push(i); }
  const near = (v) => { let b = -1, bd = 1e9; const gx = Math.floor(v[0] / 20), gz = Math.floor(v[2] / 20);
    for (let u = -1; u < 2; u++) for (let w = -1; w < 2; w++) for (const i of at.get((gx + u) + ',' + (gz + w)) || []) { const d = (v[0] - T.px[i]) ** 2 + (v[2] - T.pz[i]) ** 2; if (Math.abs(T.hy[i] - v[1]) < 0.6 && d < bd) { bd = d; b = i; } } return b; };
  // (and the verge runs level up to a parapet's foot, no groove or pit before it: the drawn ground a hand before the barrier's line)
  const foot = new Map(), FT = []; for (const [a, b, sd] of [[448, 526, -1], [3046, 3074, -1], [752, 812, 1]]) for (let i = T.idx(T.startS + a); i <= T.idx(T.startS + b); i++) { const o = sd * ((sd > 0 ? T.br[i] : T.bl[i]) - 0.1), q = { i, sd, x: T.px[i] + T.nx[i] * o, z: T.pz[i] + T.nz[i] * o, y: -99 }, k = Math.floor(q.x / 4) + ',' + Math.floor(q.z / 4); FT.push(q); if (!foot.has(k)) foot.set(k, []); foot.get(k).push(q); }
  const under = (V) => { const X = V.map(v => v[0]), Z = V.map(v => v[2]), x0 = Math.min(...X), x1 = Math.max(...X), z0 = Math.min(...Z), z1 = Math.max(...Z); if (x1 - x0 > 30 || z1 - z0 > 30) return;
    for (let gx = Math.floor(x0 / 4); gx <= Math.floor(x1 / 4); gx++) for (let gz = Math.floor(z0 / 4); gz <= Math.floor(z1 / 4); gz++) for (const q of foot.get(gx + ',' + gz) || []) { const [A, B, C] = V, D = (B[2] - C[2]) * (A[0] - C[0]) + (C[0] - B[0]) * (A[2] - C[2]); if (Math.abs(D) < 1e-6) continue;
      const u = ((B[2] - C[2]) * (q.x - C[0]) + (C[0] - B[0]) * (q.z - C[2])) / D, v = ((C[2] - A[2]) * (q.x - C[0]) + (A[0] - C[0]) * (q.z - C[2])) / D, w = 1 - u - v; if (u < 0 || v < 0 || w < 0) continue; const y = u * A[1] + v * B[1] + w * C[1] - T.hy[q.i]; if (y < 0.2 && y > q.y) q.y = y; } };
  const teeth = new Set(); out.root.traverse((m) => { const g = m.geometry; if (!m.isMesh || m.isInstancedMesh || g.index || !g.attributes.color || g.attributes.position.count > 60000) return; const p = g.attributes.position;
    for (let k = 0; k + 2 < p.count; k += 3) { const V = [0, 1, 2].map(q => [p.getX(k + q), p.getY(k + q), p.getZ(k + q)]).sort((a, b) => b[1] - a[1]); under(V); if (V[0][1] - V[2][1] < 2.2) continue;
      const i = near(V[0]); if (i < 0) continue; const off = (v) => (v[0] - T.px[i]) * T.nx[i] + (v[2] - T.pz[i]) * T.nz[i], sd = off(V[0]) > 0 ? 1 : -1, edge = (sd > 0 ? T.br[i] : T.bl[i]) + 0.42;
      if (Math.abs(V[0][1] - T.hy[i]) > 0.3 || Math.abs(off(V[0]) * sd - edge) > 0.25) continue;
      if (V.some(v => V[0][1] - v[1] > 2 && off(v) * sd - edge > 0.45 + 0.05 * (V[0][1] - v[1]))) teeth.add((sd > 0 ? 'R ' : 'L ') + Math.round(i * T.ds - T.startS)); } });
  check('the walls between the legs end in a clean edge, no tooth of the verge hangs out from them', !teeth.size, [...teeth].join(', '));
  const pit = FT.filter(q => q.y < -0.3);
  check('the verge runs level up to the parapets over the legs below, no pit or groove before them', FT.length > 80 && !pit.length, `${FT.length} places, ${pit.length} deeper than 0.3 m ${pit.slice(0, 6).map(q => (q.sd > 0 ? 'R ' : 'L ') + Math.round(q.i * T.ds - T.startS) + ' ' + q.y.toFixed(2)).join(', ')}`);
}

// ---- the canyon's far side from above (round 17, def.kanjon: a picture of 10 m a point in the track's own file): it must be small, whole, and lie under the far view from both viewpoints ----
{
  const K = def.kanjon, b = K ? Buffer.from(K.img.split(',')[1], 'base64') : Buffer.alloc(0), webp = b.length > 30 && b.toString('latin1', 0, 4) === 'RIFF' && b.toString('latin1', 8, 15) === 'WEBPVP8';
  const pw = webp ? b.readUInt16LE(26) & 0x3fff : 0, ph = webp ? b.readUInt16LE(28) & 0x3fff : 0;
  check("the canyon's picture is small and its points are square", webp && b.length < 20e3 && b.readUInt32LE(4) + 8 === b.length && Math.abs((K.x1 - K.x0) / pw - (K.z1 - K.z0) / ph) < 0.5, `${b.length} bytes, ${pw} x ${ph}`);
  const out = []; for (const m of [1196, 1900, 2432, 2600]) { const i = T.idx(T.startS + m); for (const d of [300, 800, 1200]) { const x = T.px[i] - T.nx[i] * d, z = T.pz[i] - T.nz[i] * d; if (K && (x < K.x0 || x > K.x1 || z < K.z0 || z > K.z1)) out.push(m + ' m + ' + d); } }
  check("the canyon's picture reaches 1200 m out from the road on its side", K && !out.length, out.join(', '));
  // (round 18: the far slopes are lifted as a whole, in place of render-svetloba's lift point by point: the world's pattern must fit that file's text, or the scrub there goes as light as its grass)
  const js = (f) => fs.readFileSync(path.join(__dirname, '..', 'js', f), 'utf8');
  const sv = js('render-svetloba.js'), i0 = sv.indexOf("em + '\\n#ifndef SV_LOW"), i1 = sv.indexOf(').replace(sum', i0), rx = js('world-mapileng.js').match(/const KRDVIG = \/(.*)\/;/);
  let t = ''; if (i0 > 0 && i1 > i0) t = new Function('em', 'return ' + sv.slice(i0, i1))('#include <emissivemap_fragment>');
  check('the far slopes take the place of the shared lift of dark colours', rx && t && new RegExp(rx[1]).test(t) && t.replace(new RegExp(rx[1]), '$1').indexOf('uSvF') < 0, `${i0}, ${i1}, ${!!rx}`);
}

console.log(bad ? `FAIL: ${bad} of ${n} checks` : `OK: all ${n} checks`);
process.exitCode = bad ? 1 : 0;
