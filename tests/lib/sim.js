// Deterministic simulation helpers for the Node tests.
// Math.random is replaced by a seeded generator for every step, so a run is repeatable bit for bit.
'use strict';
const crypto = require('crypto');

const DT = 1 / 120;
// PROGE=seoul,spa: only these of the real tracks (GitHub's short round of a pull request that changes only tracks: tests/lib/krog.js,
// .github/workflows/tests.yml); without it every one. A name that is no real track of the game is an error (no test passes having run on
// nothing), and so is --update with PROGE: the references would keep only these tracks, the others' lost
const progeEnv = () => (process.env.PROGE || '').split(',').map(s => s.trim()).filter(Boolean);
function izbrane(ids) {
  const P = progeEnv();
  if (!P.length) return ids;
  if (process.argv.includes('--update')) throw new Error(`PROGE=${P.join(',')} with --update: the references would keep only these tracks (update without PROGE)`);
  const tuje = P.filter(id => !ids.includes(id));
  if (tuje.length) throw new Error('PROGE: not a real track of the game: ' + tuje.join(', '));
  return ids.filter(id => P.includes(id));
}
// a check's least number of tracks (the whole list came back): with PROGE exactly as many as named (izbrane: each a real track)
const najmanj = (n) => progeEnv().length || n;
const trackIds = (C) => izbrane(C.TRACKS.filter(d => !d.test).map(d => d.id));   // every real track the game has (a new track file is tested
// automatically; PROGE: only those); not the test tracks (test: true): frozen until they are deleted before Google Play, nothing is checked on them (CLAUDE.md »Testne proge«)
const PHYSICS = ['cs'];   // (one driving physics: Circuit Superstars)

// Park-Miller generator (the same one the physics comparisons used during development)
const seeded = (s) => () => { s = (s * 16807) % 2147483647; return s / 2147483647; };

function withRandom(seed, fn) {
  const orig = Math.random; Math.random = seeded(seed);
  try { return fn(); } finally { Math.random = orig; }
}

// seven set-ups per track: a normal 13-car race, the title-screen demo, an upgraded player with damage off, a crash (the normal
// race, but the player is driven by crashDrive below; on a track with pits 80 s, or on a long lap the lap at ~30 m/s plus 20 s,
// so the repair is included), the same crash in the formula car (its wings come off, the repair gives their downforce back) and in the
// prototype (a field of prototypes: the splitter and the rear wing come off), and the crash in one of the newer road cars (the V8, the
// electric car and the truck in turn, by the track's place in the list)
const raceOpts = (C, tt, phys) => ({ numAI: tt ? 0 : 12, playerGrid: tt ? 1 : 12, laps: 2, playerModel: C.MODELS[4], assist: 2, seed: 9, difficulty: 1, damage: 2, phys });
const NEW_CARS = ['muscle', 'ev', 'truck'];
const SETUPS = {
  race: { opts: raceOpts },
  demo: { opts: (C, tt, phys) => ({ numAI: 10, noPlayer: true, difficulty: 2, laps: 9999, seed: 11, phys }) },
  upg: { opts: (C, tt, phys) => ({ numAI: tt ? 0 : 12, playerGrid: tt ? 1 : 3, laps: 2, playerModel: C.MODELS[0], playerUpg: { motor: 3, gume: 2, zavore: 3, aero: 3 }, assist: 0, seed: 5, difficulty: 2, damage: 0, phys }) },
  crash: { opts: raceOpts, drive: crashDrive, seconds: (T) => T.def.pit ? Math.max(80, Math.ceil(T.len / 30) + 20) : 60 },
  formula: { opts: (C, tt, phys) => Object.assign(raceOpts(C, tt, phys), { playerModel: C.MODELS.find(m => m.id === 'formula') }), drive: crashDrive, seconds: (T) => T.def.pit ? Math.max(100, Math.ceil(T.len / 30) + 30) : 60 },   // (a field of formulas: 20 s more to reach the pit repair)
  lm: { opts: (C, tt, phys) => Object.assign(raceOpts(C, tt, phys), { playerModel: C.MODELS.find(m => m.id === 'lm') }), drive: crashDrive, seconds: (T) => T.def.pit ? Math.max(100, Math.ceil(T.len / 30) + 30) : 60 },   // (a field of prototypes)
  car: { opts: (C, tt, phys, tid) => Object.assign(raceOpts(C, tt, phys), { playerModel: C.MODELS.find(m => m.id === NEW_CARS[C.TRACKS.findIndex(d => d.id === tid) % NEW_CARS.length]) }), drive: crashDrive, seconds: (T) => T.def.pit ? Math.max(100, Math.ceil(T.len / 30) + 30) : 60 },   // (the truck is slow on tarmac: 20 s more to the pit repair)
};

// the player in the crash set-up: autopilot, but from 6 s to 8.5 s full throttle and full left lock (into the barrier or
// the other cars: damage, loose panels on the road); rescued when stuck, like a player pressing the button; on a track
// with pits it then drives into the pits and stays in the lane until the crew has repaired the car. CRASH_AT: a track ('track', or
// 'track/car' for only that set-up's car: rally the crash, formula, lm, the newer road car) where the crash starts at another time than 6 s:
// Katu-Jaryk runs downhill from the start, by 6 s the car is in the plateau's fast left-hander at 140 km/h and the left
// lock only grazes the inside barrier there; 1.5 s earlier every car of the crash set-ups goes off across the outside of the right-hander before it.
// Toronto: from 6 s the formula ends up pinned against the wall by the pit entry (the autopilot misses the lane: no repair); half a second
// later every car of the crash set-ups gets to the repair. Montréal (the start's reaction with the pit autopilot of #112): from 6 s the
// wrecked car of the crash set-up drives past the way in on the left two laps running (no repair); from 7 s all four get to the repair
// (from 6.5 s the prototype misses the way in). Uncompahgre: from 6 s the crash set-up's car only rubs the wall on its nose (no panel off
// below 70 %: MASK in core.js); half a second later every car of the crash set-ups hits it hard enough to lose panels. Since the AI keeps
// clear of a car alongside (aiControl) the rivals no longer knock panels off each other (or the player) in the start's crowd, so the
// player's own crash must lose one: Tianmen and Sani (from 6 s the left lock only dents that car against the barrier: earlier, or
// Sani's prototype later), Riverside from 6.5 s (from 6 s the formula only grazes the barrier). Monterey from 6 s again since its pit lane
// (the pit wall by the front straight: at 5 s the rally car only dented it)
// (the cars' boxes pushed apart in a contact, carCollide, moved the pack a little at the start: NürburgRing rally 6.5, Chapman ev 5, Tianmen muscle 5, Sani Pass
// rally 5.5 and truck 5.5, Maunakea truck 6.5, Riverside formula 6, Detroit truck 5: before, from 6 s these only grazed, no panel off)
// (the knocks of the versions, Trki med avti: Simulacija by default, kCollide in core.js, the pack moves otherwise again; from the old times these only grazed or lost
// no panel: NürburgRing rally 4.5, Tianmen rally 4, Sani Pass rally 4.5, formula 8.5, prototype 9.5, truck 4, Riverside prototype 4, Detroit rally 4, Rastro rally 5,
// Mount Baldy muscle 4: the first times that crash, tried from 4 s on in half seconds; with the rivals among themselves losing half the grip a knock
// costs: Uncompahgre's electric car 4, Newcastle's truck 4; Bâlea rally 6.5: from 6 s the left lock only dents the car, no panel off; Silkeborg rally 9: from 6 s the
// wrecked car drives its whole first lap slowly and reaches its box too late for the repair in the 96 s; from 9 s, before the double left, it is repaired at 89 s; Izoard's muscle car 4: from 5 to 6.5 s the same as Bâlea's rally; Sa Calobra rally 5: at 6 s
// the left lock only dents the car on the stone parapet, no panel off; its muscle car 4: the same at 6 s, no panel off;
// Dadès 7: from 6 s the left lock only dents the rally car and the muscle car against the parapet, no panel off; from 7 s every car of the crash
// set-ups loses panels, each of the three newer road cars too (the one the track gets depends on its place in the list: tracks added before it shift it))
// (Ngorongoro rally 10: up to 8 s the left lock on the rim road of the run-up and past the start line only dents the rally car, no panel off; from
// 9 s on, further down, a panel comes off every time tried, 9-14 s)
// (Ella's formula 4: from 6 s it only grazes the verge, no panel off; its truck 5.5 (zbirna N5, Ella's car is the truck there): from 6 s
// it only rubs the verge, no panel off; at 5.5 s it hits the bank, three panels off)
// (Porto Moniz prototype 4: at 6 s it only dents the car, no panel off)
// (Seoul's rally car 5 and muscle car 6.5: from 6 s the left lock only dents them against the concrete blocks, no panel off; its truck 5 (zbirna N6,
// Seoul's car is the truck there): at 4-4.5 s and at 6-6.5 s it only dents or rubs the blocks, no panel off; at 5 s one panel off; its electric car, the road car since later tracks, 5.5 after the gentler smoothing at the Sowol-ro junction, #1337: from 6 s and at 4-4.5 s no panel off)
// (Espinazo del Diablo's rally 5: from 6 s the left lock only dents the car against the guardrail, no panel off)
// (Killar ev 7:
// with Hakone before it in the list the electric car, from 5 to 6.5 s it only dents the car, from 4 s a rescue; Zürich rally 5.5: from 6 s the car only dents itself on the Limmatquai's blocks;
// Killar's wooden fence on the left is brittle (def.fence.vBreak 0, 9. 11. 2026 at ~22.21): the left lock takes the car through it and over the edge, the
// fall's damage, no panel off; put back on the road, a rival knocks panels off it: the rally car from 12.75 s (from 12.5 to 14 s in quarter seconds all but
// 13.25), the formula from 8.5 s (from 8 to 9 s; from 3 s no panel off now); since the fall lands on the slope drawn below (def.floor, the user's
// report of 9. 11. 2026 at ~23.48) the electric car from 8.25 s (from 7 s it slides on the slope, no panel off; 8, 8.25 and 8.5 s all knock one off); with the road's crests and dips (KILLAR_RAZGIBANOST, 10. 11. 2026) the formula from 7.5 s (from 7 to 8 s in quarter seconds all knock one off, at 8.5 s none); since the car
// falls over the edge as a body and is put back on the road where it went over (FALL in core.js, 10. 11. 2026; before up to 42 m on, from where it often
// fell or crashed again) the rally car from 15.5 s and the electric car from 4 s (at 12.75 and 8.25 s each falls once and loses no panel; picked from 4 to 16 s in half seconds))
// (Chapman's Peak's hills behind the barrier line, def.hills: from 6 s the left lock of the rally car and the prototype drives up the hill by the
// start, no damage; tried from 4 s on in half seconds: rally 5.5, prototype 5)
// (the starts moved to a straight, 15. 11. 2026: there the left lock first only dents or misses; tried from 4 s on in half seconds:
// Chapman's Peak rally 9, formula 8, electric car 8, Tianmen rally 4 (muscle car 7, the start 20 m further on), Rio do Rastro rally 4.5, Bâlea rally 4, truck 4.5)
// (zbirna Proge 2: Ujarrás muscle 6.5 (from 6 s it only dents the car, no panel off), Ghoufi rally 8 and electric car 9 (from 6 to 7.5 s mostly
// only dents against the canyon rim, no panel off; 8-10 s each loses panels), Portobelo truck 6.5 (from 6 s no panel off); tried 4-10 s in half seconds)
// (the more realistic crashes, paket P, merged with main 18. 11. 2026: panels come off at harder hits, so on four of main's new runs the left lock only
// dented the car; tried from 4 to 16 s in half seconds, picked a time whose neighbours also knock a panel off: Killar electric car 12.5 (12-13),
// Furka prototype 11.5 (11-13), Ella prototype 7.5 (7-8), Ngorongoro muscle car 14 (13.5-14.5))
// (Tapini, 22. 11. 2026: rally, formula and prototype 4, truck 6.5 (from 5 s mostly only dents on the climb, no panel off); tried 4-11 s)
// (the more realistic crashes, paket P, merged with main 24. 11. 2026: on three of main's new runs the left lock only dented the car, no panel off; tried from 4 to
// 24 s in half seconds, picked a time whose neighbours also knock a panel off: Tapini truck 20 (19.5-20.5; from 4 to 10.5 s no panel off), Krásna Hôrka rally 5
// (4.5-5.5; at 6 s no panel off), Kanaba muscle car 5 (4.5-5.5; at 6 s no panel off; the track's newer road car is the muscle car since the tracks added before it))
// (the more realistic crashes, paket P, merged with main 25. 11. 2026: with Jebel Hafeet before it in the list Isuna's newer road car is the truck, and from 6 s the
// left lock only dents it, no panel off; tried from 4 to 16 s in half seconds, picked a time whose neighbours also knock a panel off: Isuna truck 9.5 (every time
// from 8.5 to 12.5 s knocks three or more off; at 4, 4.5, 6, 8 and 13 s none))
// (Kudowa-Zdrój, 26. 11. 2026: the track after Hafit shifts the newer road car of the tracks after it; from 6 s these only dent, no panel off; tried 4-14 s in half
// seconds: Izoard truck 4.5, Sa Calobra truck 7.5, Gudauri electric car 7, Killar muscle car 7, Ghoufi muscle car 8.5, Cusco electric car 7.5)
// (Envalira, 24. 11. 2026, the ice circuit: turning left into the banks of snow it only slides along them, no panel off at any time
// from 5.5 to 40 s; turning right (CRASH_STEER) at 12 s every set-up loses a panel; its prototype as before, left at 6 s)
// (the more realistic crashes, paket P, merged with main 28. 11. 2026: Envalira's formula turning right at 12 s is only dented by the
// bank of snow (damage 0.19, no panel off; from 4 to 40 s by 0.5 s a panel comes off only at 10.5 and 25.5 s), so it turns left at
// 12.5 s: damage 0.4, two panels off, no rescue)
// (main, Kudowa: Envalira's muscle car, the road car since Kudowa, left at 14 s)
// (the OSA R among the four rivals in the RIS G's place, 24. 11. 2026: the field around the player differs; tried 3-14 s in half seconds, the middle of a run
// of times that each lose a panel: Chapman's Peak rally 10, Tianmen muscle 10.5, Silkeborg rally 7, Ghoufi rally 6, Irishtown rally 6 and electric car 8,
// Kanaba muscle 7.5, Vaoala truck 9.5)
// (the whole bonnet, boot lid and doors of #1010 brought into the more realistic crashes, 4. 12. 2026: with the retired cars out of the rivals' field and the
// OSA R in the RIS G's place the player is elsewhere when the crash starts, and on four runs of tracks newer than #1010 the lock only grazes; tried in half
// seconds: Jebel Hafeet rally 12.5 (3-16 s; every time from 11.5 to 14 s damage 0.22 or more, at 6 s 0.03) and muscle car 8 (a panel off; at 7.5 and 8.5 s
// dented, 0.16 and 0.26; at 6 s 0.03), Krásna Hôrka truck 12.5 (12-13 s each a panel off; at 6 s 0.02), Envalira rally left at 15 (every time from 13.5 to 16 s
// damage 0.07-0.09, 0.07 before; turning right from 4 to 45 s 0.04 at most))
// (M2 over main's M1, 18. 12. 2026: two runs no longer really crashed (golden.test.js: damage 0.05+). Tried in half seconds, both locks, picked the middle
// of a run of times that each dent the car: Chapman's Peak electric car right at 10 (left at 7 s damage 0; right every time from 6 to 14 s 0.16 or more,
// a panel off at 8.5, 9.5 and 11 s), Envalira rally right at 12.5 (left at 15 s 0.04; right every time from 9.5 to 14 s 0.05-0.1, no panel off: the bank of
// snow only dents it; 3-45 s, left 0.08 at most))
const CRASH_STEER = { envalira: 1, 'envalira/lm': -1, 'envalira/muscle': -1, 'envalira/formula': -1, 'chapman/ev': 1 };
const CRASH_AT = { envalira: 12, 'envalira/lm': 6, 'envalira/muscle': 14, 'izoard/truck': 4.5, 'sacalobra/truck': 7.5, 'gudauri/ev': 7, 'killar/muscle': 7, 'ghoufi/muscle': 8.5, 'cusco/ev': 7.5, 'tapini/muscle': 16, 'portomoniz/truck': 4, 'riohondo/truck': 5, 'ngorongoro/ev': 9, tapini: 4, 'tapini/truck': 20, katu: 4.5, 'balea/rally': 4, 'balea/truck': 4.5, toronto: 6.5, montreal: 7, uncompahgre: 6.5, riverside: 6.5, 'tianmen/rally': 4, 'tianmen/muscle': 10.5, 'sani/rally': 4.5, 'sani/formula': 8.5, 'sani/lm': 9.5, 'sani/truck': 4, 'nring/rally': 4.5, 'chapman/ev': 10, 'chapman/rally': 10, 'chapman/formula': 8, 'chapman/lm': 5, 'maunakea/truck': 6.5, 'riverside/formula': 6, 'riverside/lm': 4, 'detroit/truck': 5, 'detroit/rally': 4, 'rastro/rally': 4.5, 'baldy/muscle': 4, 'uncompahgre/ev': 4, 'newcastle/truck': 4, 'seoul/muscle': 6.5, 'seoul/ev': 5.5, 'seoul/rally': 5, 'seoul/truck': 5, 'portomoniz/lm': 4, london: 6.5, 'silkeborg/rally': 7, 'izoard/muscle': 4, 'sacalobra/rally': 5, 'sacalobra/muscle': 4, dades: 7, 'ngorongoro/rally': 10, 'ella/formula': 4, 'ella/truck': 5.5, 'espinazo/rally': 5, 'zurich/rally': 5.5, 'killar/ev': 12.5, 'killar/rally': 15.5, 'killar/formula': 7.5, 'isuna/rally': 5, 'ujarras/muscle': 6.5, 'ghoufi/rally': 6, 'ghoufi/ev': 9, 'portobelo/truck': 6.5, canaries: 5, 'canaries/formula': 6, 'sogeri/muscle': 5, 'kanaba/truck': 4, 'irishtown/ev': 8, 'irishtown/rally': 6, 'vaoala/ev': 4.5, 'hafit/formula': 7, 'hafit/lm': 7, 'envalira/formula': 12.5, 'isuna/ev': 7, 'ella/lm': 7.5, 'furka/lm': 11.5, 'ngorongoro/muscle': 14, 'krasnahorka/rally': 5, 'kanaba/muscle': 5, 'isuna/truck': 9.5, 'vaoala/truck': 9.5, 'gudauri/rally': 7, 'gudauri/truck': 7, 'sakhir/truck': 7, 'hafit/rally': 12.5, 'hafit/muscle': 8, 'krasnahorka/truck': 12.5, 'envalira/rally': 12.5 };
function crashDrive(C, race, k) {
  const P = race.player, t = k * DT, stuck = P.stuckT > 3 || P.wrongT > 3, id = race.track.def.id, t0 = CRASH_AT[id + '/' + P.m.id] || CRASH_AT[id] || 6, st = CRASH_STEER[id + '/' + P.m.id] || CRASH_STEER[id] || -1;
  if (stuck) race.rescue(P);
  if (t >= t0 && t < t0 + 2.5) { P.inSteer = st; P.inThr = 1; P.inBrk = 0; P.inHand = 0; P.digitalSteer = true; }
  else { if (t >= t0 + 2.5 && race.track.def.pit) P.pitWant = !P.repairN || P.inPit; P.digitalSteer = false; C.aiControl(P, race, DT); }
  return stuck;   // (true: rescued)
}

function makeRace(C, tid, opts) {
  const T = new C.Track(C.TRACKS.find(d => d.id === tid));
  const race = new C.Race(T, opts(C, !!T.def.timeTrial, tid));
  race.start();
  return race;
}

// one fixed step: the player (if any) is driven by the autopilot, like __game.sim(sec, true) does in the browser, or by `drive`
function stepRace(C, race, k, drive) {
  Math.random = seeded(1000 + k);
  let ev; if (race.player) { if (drive) ev = drive(C, race, k); else C.aiControl(race.player, race, DT); }
  race.step(DT);
  return ev;
}

// the whole state as text, so a digest catches any change, not only a chosen few fields: every plain value (number,
// boolean, text, list of them) of the race and of every car (sorted by name), the car's dents and lost panels, and the
// loose panels on the road
const num = (v) => Object.is(v, -0) ? '-0' : String(v);
const plain = (v) => typeof v === 'number' || typeof v === 'boolean' || typeof v === 'string';
function stateLine(o) {
  const keys = Object.keys(o).filter(k => plain(o[k]) || (Array.isArray(o[k]) && o[k].every(plain))).sort();
  return keys.map(k => k + '=' + (Array.isArray(o[k]) ? o[k].map(num).join(',') : num(o[k]))).join(';');
}
function raceState(race) {
  let s = stateLine(race) + '\n';
  for (const c of race.cars) s += stateLine(c) + '|dents=' + (c.dents || []).map(stateLine).join('/') + '|lost=' + Object.keys(c.lost || {}).sort().join(',') + '\n';
  for (const d of race.debris || []) s += 'debris ' + stateLine(d) + '\n';
  return s;
}

// run a set-up for its time (default 60 s); the digest covers the full state at every sample (every 10 s). `cover`
// tells what the run went through (the player's worst damage, loose panels, rescues, pit repairs)
function runScenario(C, tid, setupName, phys, every = 10) {
  const orig = Math.random;
  try {
    Math.random = seeded(7);
    const S = SETUPS[setupName], race = makeRace(C, tid, (C2, tt, t) => S.opts(C2, tt, phys, t));
    const seconds = S.seconds ? S.seconds(race.track) : 60;
    const h = crypto.createHash('sha256'), P = race.player || race.cars[0];
    const n = Math.round(seconds / DT), m = Math.round(every / DT);
    let dmg = 0, rescues = 0;
    for (let k = 1; k <= n; k++) {
      if (stepRace(C, race, k, S.drive)) rescues++;
      dmg = Math.max(dmg, P.dmg || 0);
      if (k % m === 0) h.update('t' + k + '|' + raceState(race));
    }
    return { digest: h.digest('hex').slice(0, 24), lead: +Math.max(...race.cars.map(c => c.dist || 0)).toFixed(1), car0: [+P.x.toFixed(2), +P.z.toFixed(2)],
      cover: { dmg: +dmg.toFixed(2), loose: race.debrisId || 0, rescues, repairs: P.repairN || 0 } };
  } finally { Math.random = orig; }
}

module.exports = { DT, trackIds, izbrane, najmanj, PHYSICS, SETUPS, NEW_CARS, CRASH_AT, seeded, withRandom, makeRace, stepRace, stateLine, raceState, runScenario };
