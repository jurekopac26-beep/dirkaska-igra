// Zimske gume s špicami (docs/gume-spice.md; naloga P20): the garage's studded tyres (gume 12, »Reli s špicami«), the only tyres with a
// grip of their own on ice (kaj_nudi »led«, DELI.effect tyre.ice, Core car.dTy.ice).
//  - the data: only option 12 has »led«, in Slovenian and in English the same numbers; the other 15 tyres' effects have no ice at all
//  - Core: dTy.ice 1.8 on them only; a car without them (stock, or any other tyre) has no such field, no rival has any tyres of the
//    garage's and the race no cold.tk: its driving is the one before these tyres (the numbers themselves: tests/golden, oprijem.test.js)
//  - the grip measured on the flat plane of tests/lib/handling.js, the car as a race gives it to its player: on Envalira's ice the side
//    grip x 1.8 and the brakes x 1.36 of the stock tyre's there (within 3 %), on a winter's road the snow's x 1.30, in the dry x 0.912,
//    on a soaked road x 0.952; the order on ice: studded > snow > winter > stock, in the dry and in the wet the studded below the stock
//  - the rivals: with the player on them in a winter race or on ice every rival has them too (and only then), their speed profile's
//    corners quicker by the root of the grip; a race of Envalira on the autopilot: no rescue, the rivals and the player quicker alike
//   node tests/gume-spice.test.js
// @run with ^js/core\.js$
// @run with ^js/deli\.js$|^js/data/deli\.js$
'use strict';
const fs = require('fs');
const path = require('path');
const vm = require('vm');
const { loadCore, ROOT } = require('./lib/core.js');
const { seeded } = require('./lib/sim.js');

const C = loadCore();
const H = require('./lib/handling.js')(C);
const { DT, G } = H;
let bad = 0, n = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const f = (x, d = 3) => (Number.isFinite(x) ? x.toFixed(d) : String(x));
const t0 = Date.now();
const STUD = 12, CAR = 'rally', KO = C.MODELS.find(m => m.id === 'kolibri');

// ---- the data and DELI.effect ----
const box = { console };
vm.createContext(box);
for (const fl of ['js/data/deli.js', 'js/deli.js']) vm.runInContext(fs.readFileSync(path.join(ROOT, fl), 'utf8'), box, { filename: fl });
const D = vm.runInContext('DELI', box), DATA = vm.runInContext('DELI_DATA', box);
const GUME = DATA.elementi.find(e => e.id === 'gume'), OPT = [];
for (const k of GUME.kategorije) for (const o of k.moznosti || k.opcije || Object.values(k).find(Array.isArray)) OPT.push(o);
check('the tyres: 16 options', OPT.length === 16, String(OPT.length));
const led = OPT.map((o, i) => /(^|·)\s*led\s/.test(o.kaj_nudi) ? i + 1 : 0).filter(Boolean), ice = OPT.map((o, i) => /(^|·)\s*ice\s/.test(o.kaj_nudi_en) ? i + 1 : 0).filter(Boolean);
check('the data: only option 12 has »led« (and »ice« in English)', led.join() === String(STUD) && ice.join() === String(STUD), `led ${led.join()}, ice ${ice.join()}`);
{ const o = OPT[STUD - 1], num = (s) => (String(s).match(/[+−-]?\d+/g) || []).join(' ');
  check('the data: the studded tyre\'s two texts give the same numbers; its name and what it is say studs (špice, studded)',
    num(o.kaj_nudi) === num(o.kaj_nudi_en) && /špic/.test(o.ime) && /Studded/.test(o.ime_en) && /špic/.test(o.kaj_je), `${o.ime} / ${o.ime_en}: ${o.kaj_nudi} / ${o.kaj_nudi_en}`); }
const eff = (k) => D.effect('gume', k).tyre || {};   // (the stock tyre: no effect at all)
check('DELI.effect: ice +200, snow +75, dry −22, wet −12 on the studded tyre; no ice on any other', (() => { const e = eff(STUD); return e.ice === 200 && e.snow === 75 && e.dry === -22 && e.wet === -12; })()
  && OPT.every((o, i) => i + 1 === STUD || !('ice' in (eff(i + 1) || {}))), JSON.stringify(eff(STUD)));

// ---- Core: the field only on these tyres ----
const car = (deli) => new C.Car(KO, { id: 1, deli });
const KEYS = 'dry,gravel,snow,wet,winter';
{ const s = car({ gume: STUD }).dTy, others = []; for (let k = 1; k <= 16; k++) if (k !== STUD) { const T = car({ gume: k }).dTy; if (T && Object.keys(T).sort().join() !== KEYS) others.push(k); }
  check('Core: dTy.ice 1.8 on the studded tyre (snow 1.30, dry 0.912, wet 0.952); the other tyres\' dTy with its five fields as before (the stock tyre and a car without parts: none)',
    Math.abs(s.ice - 1.8) < 1e-12 && Math.abs(s.snow - 1.3) < 1e-12 && Math.abs(s.dry - 0.912) < 1e-12 && Math.abs(s.wet - 0.952) < 1e-12 && !others.length && !car(null).dTy, JSON.stringify(s) + (others.length ? ' others: ' + others.join() : '')); }

// ---- the race's car, its grip measured on the plane ----
function raceOf(tid, opts) {
  const orig = Math.random;
  try {
    Math.random = seeded(21);
    const T = new C.Track(C.TRACKS.find(d => d.id === tid));
    const r = new C.Race(T, Object.assign({ numAI: 0, playerGrid: 1, laps: 1, playerModel: C.MODELS.find(m => m.id === CAR), assist: 2, phys: 'cs', seed: 11, difficulty: 1, damage: 0, tt: !!T.def.timeTrial }, opts));
    r.start(); for (let k = 0; k < 30; k++) r.step(DT);
    return { race: r, P: r.player, T };
  } finally { Math.random = orig; }
}
function measure(tid, opts, sf) {
  const { race, P, T } = raceOf(tid, opts);
  H.surf(sf || 0); H.plane.snowK = T.snowK || 0; H.wear((c) => { c.wet = P.wet; if (P.wx) c.wx = P.wx; if (P.dTy) c.dTy = P.dTy; });
  try {
    const lat = H.steady(CAR, 120, 1.0).ay;   // (120 km/h: the tyres' limit in every weather; slower the steering's own, and on the ice the stock car no longer holds its speed)
    const slow = (brk) => { const c = H.mkCar(CAR, { v: 60 }); c.csB = brk; const v0 = c._v; H.step(c, { thr: 0, brk }); return (v0 - c._v) / DT / G; };
    return { lat, brk: slow(1) - slow(0), race, P };
  } finally { H.surf(0); H.plane.snowK = 0; H.wear(); }
}
const TY = { stock: null, zimske: { gume: 5 }, snezne: { gume: 8 }, spice: { gume: STUD } };
// (which options are the winter and the snow tyres: by their names)
{ const at = (ime) => { const i = OPT.findIndex(o => o.ime === ime); if (i < 0) throw new Error('no tyre ' + ime); return { gume: i + 1 }; };
  TY.zimske = at('Zimske'); TY.snezne = at('Snežne'); }
const M = {};
console.log('\nmeritev'.padEnd(30) + 'bočno g  zavore g');
for (const [key, tid, opts] of [['led', 'envalira', {}], ['zima', 'spa', { winter: true }], ['suho', 'spa', {}], ['dež', 'spa', { rain: 1 }]]) for (const ty of Object.keys(TY)) {
  const m = M[key + ' ' + ty] = measure(tid, Object.assign({ playerDeli: TY[ty] }, opts));
  console.log((key + ', ' + ty + (TY[ty] ? ' (' + TY[ty].gume + ')' : '')).padEnd(29) + f(m.lat).padStart(7) + f(m.brk).padStart(10));
}
const rat = (a, b, k) => M[a][k] / M[b][k], near = (v, w, tol = 0.03) => Math.abs(v / w - 1) < tol;
check('ice (Envalira): the studded tyre\'s side grip 1.8 and its brakes 1.36 of the stock tyre\'s there (within 3 %)', near(rat('led spice', 'led stock', 'lat'), 1.8) && near(rat('led spice', 'led stock', 'brk'), 0.55 + 0.45 * 1.8),
  `side grip ${f(rat('led spice', 'led stock', 'lat'))}, brakes ${f(rat('led spice', 'led stock', 'brk'))}`);
check('ice: studded > snow > winter > stock; the studded 1.3 to 1.6 of the snow and the winter tyres\' (the public tests: docs/gume-spice.md)',
  M['led spice'].lat > M['led snezne'].lat && M['led snezne'].lat > M['led zimske'].lat && M['led zimske'].lat > M['led stock'].lat
  && rat('led spice', 'led snezne', 'lat') > 1.3 && rat('led spice', 'led zimske', 'lat') < 1.6, `to snow ${f(rat('led spice', 'led snezne', 'lat'))}, to winter ${f(rat('led spice', 'led zimske', 'lat'))}`);
check('a winter\'s road (Spa): the studded tyre its snow grip, 1.30 of the stock tyre\'s (within 3 %): the tread\'s, as before', near(rat('zima spice', 'zima stock', 'lat'), 1.3), f(rat('zima spice', 'zima stock', 'lat')));
check('the dry road: the studded tyre 0.912 of the stock tyre\'s side grip (within 3 %), its brakes weaker too', near(rat('suho spice', 'suho stock', 'lat'), 0.912) && rat('suho spice', 'suho stock', 'brk') < 0.99,
  `side grip ${f(rat('suho spice', 'suho stock', 'lat'))}, brakes ${f(rat('suho spice', 'suho stock', 'brk'))}`);
check('a soaked road: the studded tyre 0.952 of the stock tyre\'s side grip (within 3 %), its brakes weaker too', near(rat('dež spice', 'dež stock', 'lat'), 0.952) && rat('dež spice', 'dež stock', 'brk') < 0.995,
  `side grip ${f(rat('dež spice', 'dež stock', 'lat'))}, brakes ${f(rat('dež spice', 'dež stock', 'brk'))}`);

// ---- the rivals ----
function field(tid, deli, opts) {
  const orig = Math.random;
  try {
    Math.random = seeded(21);
    const T = new C.Track(C.TRACKS.find(d => d.id === tid));
    const r = new C.Race(T, Object.assign({ numAI: 7, playerGrid: 8, laps: 2, playerModel: KO, playerDeli: deli, assist: 2, phys: 'cs', seed: 11, difficulty: 1, damage: 2 }, opts));
    r.start(); return r;
  } finally { Math.random = orig; }
}
const rivals = (r) => r.cars.filter(c => c !== r.player), withT = (r) => rivals(r).filter(c => c.dTy).length;
{ const a = field('envalira', null), b = field('envalira', TY.snezne), c = field('envalira', TY.spice), d = field('spa', TY.spice, { winter: true }), e = field('spa', TY.spice), g = field('spa', TY.spice, { rain: 1 }), h = field('spa', TY.snezne, { winter: true });
  check('rivals: without the studded tyres none has any tyres of the garage\'s and the race no cold.tk (ice, winter; stock and snow tyres)',
    !withT(a) && !withT(b) && !withT(h) && a.cold.tk === undefined && b.cold.tk === undefined && h.cold.tk === undefined, `${withT(a)} ${withT(b)} ${withT(h)}`);
  check('rivals: the player on studded tyres on ice: all 7 have them (their studs\' grip: winter 2, cold.tk 1.8); in a winter race: all 7 (winter 1, cold.tk 1.30)',
    withT(c) === 7 && rivals(c).every(x => x.dTy.winter === 2 && x.dTy.ice === c.player.dTy.ice && x.dTy !== c.player.dTy) && Math.abs(c.cold.tk - 1.8) < 1e-12
    && withT(d) === 7 && rivals(d).every(x => x.dTy.winter === 1) && Math.abs(d.cold.tk - 1.3) < 1e-12, `ice ${withT(c)}, tk ${c.cold.tk}; winter ${withT(d)}, tk ${d.cold.tk}`);
  check('rivals: the player on studded tyres in the dry and in the rain: no rival has them, no cold.tk', !withT(e) && !withT(g) && e.cold.tk === undefined && g.cold.tk === undefined, `${withT(e)} ${withT(g)}`);
  const N = a.vprof.length, ap = []; for (let i = 0; i < N; i++) { const v = a.vprof[i]; if (v < a.vprof[(i + N - 1) % N] && v <= a.vprof[(i + 1) % N]) ap.push(i); }
  const med = ap.map(i => c.vprof[i] / a.vprof[i]).sort((x, y) => x - y)[ap.length >> 1];
  check('rivals: the speed profile\'s corners on ice quicker by the root of the studs\' grip (1.342; the median of ' + ap.length + ' corners), the same profile without them as with snow tyres',
    Math.abs(med - Math.sqrt(1.8)) < 0.02 && a.vprof.every((v, i) => v === b.vprof[i]), f(med)); }
// a race of Envalira on the autopilot, rivals and all: stock and studded
function run(deli) {
  const orig = Math.random;
  try {
    const r = field('envalira', deli), P = r.player; let resc = 0, k = 0;
    while (!r.cars.every(c => c.finished) && k < 400 / DT) { Math.random = seeded(7000 + (++k)); if (!P.finished) C.aiControl(P, r, DT); r.step(DT);
      if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; } }
    const ai = rivals(r).map(c => c.finishTime).sort((x, y) => x - y);
    return { p: P.finishTime, ai: ai[ai.length >> 1], resc, dmg: Math.max(...r.cars.map(c => c.dmg || 0)), all: r.cars.every(c => c.finished) };
  } finally { Math.random = orig; }
}
{ const a = run(null), b = run(TY.spice);
  console.log(`\nEnvalira, 2 kroga: brez ${f(a.p, 1)} s (tekmeci ${f(a.ai, 1)} s), s špicami ${f(b.p, 1)} s (tekmeci ${f(b.ai, 1)} s)`);
  check('Envalira on the autopilot: everyone finishes, no rescue, no heavy knock, with studs or without', a.all && b.all && !a.resc && !b.resc && a.dmg < 0.3 && b.dmg < 0.3, `rescues ${a.resc} ${b.resc}, damage ${f(a.dmg, 2)} ${f(b.dmg, 2)}`);
  check('Envalira: on studded tyres the player and the rivals both 15 to 35 % quicker, the player against the rivals as without them (within 6 %)',
    b.p / a.p > 0.65 && b.p / a.p < 0.85 && b.ai / a.ai > 0.65 && b.ai / a.ai < 0.85 && Math.abs((b.p / b.ai) / (a.p / a.ai) - 1) < 0.06, `player ${f(b.p / a.p)}, rivals ${f(b.ai / a.ai)}`); }

// ---- medals and records ----
// medals are the time trial's, and the only track with ice has neither (a circuit only); the world leaderboard's lower bound of a lap
// there (js/lestvica.js: corners on ice at 0.6 g) stays well under the quickest car's best lap on studs, so no honest time is refused
{ const d = C.TRACKS.find(x => x.id === 'envalira'), ice = C.TRACKS.filter(x => x.ice).map(x => x.id).join(' ');
  check('medals: the only track with ice is Envalira, and it has no medals of any set', ice === 'envalira' && !d.medals, ice);
  const L = require(path.join(ROOT, 'js/lestvica.js')), T = new C.Track(d), lim = L.bound(T, { kind: 'lap' }, C.MODELS), orig = Math.random;
  let best = Infinity, resc = 0;
  try { Math.random = seeded(21);
    const r = new C.Race(T, { numAI: 0, playerGrid: 1, laps: 3, playerModel: C.MODELS.find(m => m.id === 'formula'), playerDeli: TY.spice, assist: 2, phys: 'cs', seed: 11, difficulty: 1, damage: 2 });
    r.start(); const P = r.player; let k = 0;
    while (!P.finished && k < 300 / DT) { Math.random = seeded(7000 + (++k)); C.aiControl(P, r, DT); r.step(DT); if (P.stuckT > 3 || P.wrongT > 3) { r.rescue(P); resc++; } }
    best = Math.min(...P.lapTimes);
  } finally { Math.random = orig; }
  check('records: the leaderboard\'s bound of a lap of Envalira at least 15 % under the quickest car\'s best lap on studded tyres (autopilot)', !resc && best > lim * 1.15 && best < lim * 2, `best ${f(best, 2)} s, bound ${f(lim, 2)} s, x ${f(best / lim, 2)}`); }

console.log(`\n${bad ? 'FAIL' : 'OK'}: ${n - bad}/${n} checks (${((Date.now() - t0) / 1000).toFixed(1)} s)`);
process.exit(bad ? 1 : 0);
