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
const trackIds = (C) => izbrane(C.TRACKS.filter(d => !d.test && !d.hidden).map(d => d.id));   // every real track the game has (a new track file is tested
// automatically; PROGE: only those); not the test tracks (test: true): frozen until they are deleted before Google Play, nothing is checked on them (CLAUDE.md »Testne proge«)
const PHYSICS = ['cs'];   // (one driving physics: the arcade physics)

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
// electric car and the truck: each track's own, CAR_OF)
const raceOpts = (C, tt, phys) => ({ numAI: tt ? 0 : 12, playerGrid: tt ? 1 : 12, laps: 2, playerModel: C.MODELS[4], assist: 2, seed: 9, difficulty: 1, damage: 2, phys });
const NEW_CARS = ['muscle', 'ev', 'truck'];
// The newer road car of each track (the car set-up of golden.test.js and the /car race of races.test.js): fixed by the track's id, so a track
// added or gone does not change the others' cars and references (before, 24. 12. 2026: by its place in TRACKS). avti-prog.test.js checks it.
const CAR_OF = {
  muscle: 'jezero monaco vrsic rbring caracoles bathurst tianmen rastro rio montreal livorno hafit kagerod pembrey kotor zandvoort santoantao medeu portomoniz tuzla buriram riohondo killar ghoufi isalo isuna mapileng aguascalientes sogeri savusavu trebevic'.split(' '),
  ev: 'pikes nring suzuka katu chapman kudowa sosnova kildare bikernieki dades gudauri ella seoul sepang sakhir zurich luanda cusco portobelo hiva batangas koli tapini koror vaoala chamarel envalira'.split(' '),
  truck: 'toskana ouninpohja spa pikesg balea silkeborg izoard sacalobra london ngorongoro llogara lombok lusail hakone ujarras mombasa eljem quezaltepeque kanaba canaries krasnahorka tatev sipka'.split(' '),
};
const carOf = (tid) => { const m = NEW_CARS.find(k => CAR_OF[k].includes(tid)); if (!m) throw new Error('CAR_OF: no car for ' + tid); return m; };
const SETUPS = {
  race: { opts: raceOpts },
  demo: { opts: (C, tt, phys) => ({ numAI: 10, noPlayer: true, difficulty: 2, laps: 9999, seed: 11, phys }) },
  upg: { opts: (C, tt, phys) => ({ numAI: tt ? 0 : 12, playerGrid: tt ? 1 : 3, laps: 2, playerModel: C.MODELS[0], playerUpg: { motor: 3, gume: 2, zavore: 3, aero: 3 }, assist: 0, seed: 5, difficulty: 2, damage: 0, phys }) },
  crash: { opts: raceOpts, drive: crashDrive, seconds: (T) => T.def.pit ? Math.max(80, Math.ceil(T.len / 30) + 20) : 60 },
  formula: { opts: (C, tt, phys) => Object.assign(raceOpts(C, tt, phys), { playerModel: C.MODELS.find(m => m.id === 'formula') }), drive: crashDrive, seconds: (T) => T.def.pit ? Math.max(100, Math.ceil(T.len / 30) + 30) : 60 },   // (a field of formulas: 20 s more to reach the pit repair)
  lm: { opts: (C, tt, phys) => Object.assign(raceOpts(C, tt, phys), { playerModel: C.MODELS.find(m => m.id === 'lm') }), drive: crashDrive, seconds: (T) => T.def.pit ? Math.max(100, Math.ceil(T.len / 30) + 30) : 60 },   // (a field of prototypes)
  car: { opts: (C, tt, phys, tid) => Object.assign(raceOpts(C, tt, phys), { playerModel: C.MODELS.find(m => m.id === carOf(tid)) }), drive: crashDrive, seconds: (T) => T.def.pit ? Math.max(100, Math.ceil(T.len / 30) + 30) : 60 },   // (the truck is slow on tarmac: 20 s more to the pit repair)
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
// (Seoul's rally car: 6 s again, 23. 12. 2026: on the road as built since #2059 it loses panels there, at 5 s it only dents)
// (Seoul's rally car 5 (until #2059) and muscle car 6.5: from 6 s the left lock only dents them against the concrete blocks, no panel off; its truck 5 (zbirna N6,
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
// (Tapini, 22. 11. 2026: rally, formula and prototype 4, truck 6.5 (from 5 s mostly only dents on the climb, no panel off); tried 4-11 s)
// (Kudowa-Zdrój, 26. 11. 2026: the track after Hafit shifts the newer road car of the tracks after it; from 6 s these only dent, no panel off; tried 4-14 s in half
// seconds: Izoard truck 4.5, Sa Calobra truck 7.5, Gudauri electric car 7, Killar muscle car 7, Ghoufi muscle car 8.5, Cusco electric car 7.5)
// (Envalira, 24. 11. 2026, the ice circuit: turning left into the banks of snow it only slides along them, no panel off at any time
// from 5.5 to 40 s; turning right (CRASH_STEER) at 12 s every set-up loses a panel; its prototype as before, left at 6 s; its muscle car, the road car since Kudowa, left at 14 s)
// (14. 12. 2026, the rivals now brake behind a slow car and below 70 % only the doors come off: 17 set-ups only dented at their old time, no panel off
// (Silkeborg's rally car a wreck before the pits); tried from 4 to 16 s in half seconds, the nearest time that loses a panel: Hafit rally 6.5, Silkeborg rally 9.5,
// Furka prototype 5, Ella prototype and electric car 6.5, Porto Moniz rally and muscle car 5.5, Seoul electric car 5.5, Lombok truck 5, Killar rally 12, prototype 6.5
// and muscle car 7.5, Mapileng formula 6.5, the Canaries' and Vaoala's prototype 5.5 and 6.5, Krásna Hôrka rally 6.5, Tatev truck 5.5)
// (16. 12. 2026, with the crashes' core of main, cv 6: Irishtown's muscle car at 6 s 18 % and seven panels loose, none off: 6.5)
// (22. 12. 2026, a car in the lane beside the car ahead counts again (aiLaneBusy), the pack moves a little otherwise: Tuzla's prototype from 6 s
// only dents, no panel off; tried 4-8 s in half seconds, every other time loses panels: 6.5)
// (Ujarrás, 22. 12. 2026: the start 1 km lower on the road, its newer road car is the truck: from 6 s it only dents, no panel off; tried 4-14 s in half seconds,
// every one from 10 to 14 s knocks a panel off: 12)
// (Killar's road after the real one, #1853, 22. 12. 2026: at the old times the muscle car (7) and the formula (7.5) only dent, no panel off; tried 4-16 s in half
// seconds: muscle car 10.5 (from 8.5 to 11 s every time loses one), formula 5.5 (5, 5.5 and 6 s each lose one))
// (Bâlea's heights after the elevation model, 23. 12. 2026: at the old times (4 and 4.5) no panel off; tried 4-14 s in half seconds: rally car 8 (7 to 9.5 s each lose one), truck 12 (9 to 14 s))
// (Krásna Hôrka, 23. 12. 2026, the heights after the corrected import, #2100: at 6-6.5 s the formula only dents, no panel off; tried 4-8 s in half
// seconds: 4-5.5 s each loses 2-8 panels, from 7 s one)
// (23. 12. 2026, both together, the new road and the rivals that brake: Killar's rally car at 12 s only dents, no panel off; tried 6.5-14 s in half seconds: 11.5)
// (Ujarrás, 23. 12. 2026: the road from 200 to 2000 m raised after the height model, up to 15 %: the rally car at 6 s only dents, damage 0.19; tried 4-16 s in half
// seconds: 8 (0.54, two panels off; 7 to 9 s all lose one). The truck stays at 12)
// (Killar's road lowered onto the terrain model, 23. 12. 2026: the muscle car at 10.5 only dents, no panel off; tried 4-14 s in half seconds: 9.5 (9, 9.5 and 10 s each lose one))
// (23. 12. 2026, M3's failures, a bent car pulls and one knock along the barrier (#1596): six set-ups only dented at their old time, no panel off; tried 4-16 s in half
// seconds and around the pick in quarters, the pick also with 12 other random sequences of the steps (in brackets how many of the 12 lose a panel): the Canaries'
// formula 8 (12) and prototype 7.5 (12), Ella's prototype 8 (12), Izoard's formula 4.5 (12); Envalira's formula, turning right only 10.5 s (8), now left at 13
// (11; from 12.75 to 13.25 s every eighth of a second); Killar's rally car, left only 8.5 and 12 s (3), now right into the cliff at 11.5 (12; every quarter from 10 to 13 s))
// (25. 12. 2026, every live road at least 9 m wide: with the fence further out three set-ups only dent at their old time, no panel off; tried 4-12 s in half seconds:
// Ghoufi muscle car 9.5 (9 to 12 s all lose one), Šipka rally 9.5 (10 s too), Ujarrás rally 7 (6 to 7.5 s all lose one))
// (Bâlea, 24. 12. 2026: the start 1431 m lower on the road; tried 4-14 s in half seconds, from 9 to 11.5 s every one of the four crash set-ups loses a panel: 10.5 for all)
// (25. 12. 2026, the same road with M3's failures: Šipka's rally car at 9.5 s only dents, no panel off; tried 7-13 s: 10 (10.5 and 12 s too))
// (28. 12. 2026, a rival thrown toward the edge lifts off (AIE in js/core.js), the pack moves a little otherwise: six set-ups only dented at their old time, no panel
// off; tried 4-16 s in half seconds and around the pick in quarters, both ways, the pick also with 12 other random sequences of the steps (in brackets how many of the
// 12 lose a panel): Santo Antão's muscle car 7 (12); Chamarel's rally car 9 (12); Killar's formula and prototype, to the left hardly any time that loses one, now right
// into the cliff at 11.25 (12) and 10.75 (12); Mapileng's rally car now right, at its old 6 s (12; every quarter from 5.75 to 6.5 s); Envalira's electric car 9.4 (7, as
// many as its old 12 s had; tried to 38 s, none better))
// (28. 12. 2026, the harder knocks of M4: Silkeborg's rally car at 9.5 s is a wreck that never reaches the pit; now 6.25 (every quarter from 5.75 to 6.5 s loses
// a panel and is repaired))
// (Isuna without its invisible fence, 31. 12. 2026: from 6 s the muscle car only rolls over the open meadow, no damage; tried 4-16 s in half seconds, both ways:
// left 13.5 (0.67, four panels; every time from 12.5 to 15.5 s loses some))
// (Ghoufi 11 m wide, 30. 12. 2026: from 8 s the rally car and from 6 s the prototype only dent; rally 13 (8.5 to 14.5 s all lose a panel), prototype 10 (6.5 to 16 s all))
// (Krásna Hôrka without the invisible fence, def.unfenced, 31. 12. 2026: the rally car at 6.5 s and the truck at 6 s only dent, no panel off; tried 4-26 s in whole
// seconds, both ways, to the left: 8 for both (6 to 9 s all lose a panel for the rally car, 7 to 26 s for the truck))
// (Ghoufi without the invisible fence, 31. 12. 2026: at 6 s the formula only dents; tried 4-16 s in half seconds: 8.5 (6.5 to 11 s all lose a panel))
// (Izoard without the invisible fence, def.unfenced, 31. 12. 2026: the rally car at 6 s only dents, no panel off; tried 3.5-14 s, the pick also with 12 other random
// sequences of the steps (in brackets how many of the 12 lose a panel): 4.4 (12); 4.25 (12) and 4.5 (9) are its neighbours)
// (Ujarrás without its invisible fence, 31. 12. 2026, K1699: rally 12.5 (at its old 7 s only dents; every time from 11.5 to 14.5 s loses a panel), prototype 8
// (at 6 s only dents; every time from 6.5 to 16 s); tried 4-16 s in half seconds, both ways)
// (Koror without the invisible fence, 31. 12. 2026: at 6 s the rally car and the ev run off over the grass, no panel off; tried 11-13.5 s in quarters, the picks also
// with 12 other random sequences of the steps (in brackets how many of the 12 lose a panel): rally 13.25 (12; at 12 s 11), ev 12 (12))
// (Canaries, 31. 12. 2026: the truck at 5 s only just lost a panel (none from 5.25 to 6.5 s); 11 (every half second from 9 to 12.5 s loses one))
// (31. 12. 2026, Šipka without the invisible fence: the old times only dent or put the car back on the road; tried 4-14 s in half seconds, the picks and their neighbours
// in quarters also with 12 other random sequences of the steps (in brackets how many lose a panel): rally 9 (11), formula 7 (12), prototype 7 (12), truck 10.5 (12))
// (Ngorongoro without its invisible fence, 31. 12. 2026: from 6 s the formula, the prototype and the truck only roll over the open grass, no panel off; tried 4-16 s in half
// seconds and around the pick in quarters, the pick also with 12 other random sequences of the steps (in brackets how many of the 12 lose a panel): formula 9 (12),
// prototype 10 (12), truck 14 (12); the rally car's old 10 s still loses one, but only 4 of the 12, now 14.25 (11))
// (Mapileng without its invisible fence, 31. 12. 2026: at 6 s to the right the rally car only rolls over the open verge, no panel off (0 of 12); tried 4-12 s,
// both ways: now left again, at 4.75 s (8 of 8 random sequences, 4.5 and 5 s as well); its formula, prototype and muscle car keep their times (12 of 12))
// (Chamarel without its invisible fence, with the solid parked cars and barriers, 31. 12. 2026: at 6 s the electric car only leaves the road and is put back on it, no
// panel off; tried 4-39.5 s in half seconds, each with 12 random sequences of the steps: 14 loses one in 6 of the 12, its neighbours fewer; 18 in 11, 17 to 19 s in 10 to 12)
// (Pikes Peak without the invisible fence, its vehicles and buildings solid, 31. 12. 2026: where nothing stands a car at 6 s to the left is put back on the road unhurt;
// now right, tried 4-14 s in quarters both ways and the pick with 12 other random sequences and at the eighths of a second beside it, all lose a panel: asphalt
// formula and prototype 8 (7.75-8.25 s), rally 9 (8.75-9.25), electric car 8.625 (8.5-8.75); gravel rally and formula 10.5, prototype 11.5 (11.25-11.75), truck 9.375 (9.125-9.625))
const CRASH_STEER = { envalira: 1, 'envalira/lm': -1, 'envalira/muscle': -1, 'envalira/formula': -1, 'killar/rally': 1, 'killar/formula': 1, 'killar/lm': 1, pikes: 1, pikesg: 1 };
// (Šipka, 26. 11. 2026: rally 9 (from 3 to 8 s only dents, no panel off), truck 6.5 (at 4-8 s otherwise no panel off); rally tried 3-15 s; 9. 12. 2026: the road car of this track is the ev (index in TRACKS), 9 s: 3 panels off, from 3 to 8 s none; 23. 12. 2026, the heights after the model: truck 12, its 12 s with the car setup too)
const CRASH_AT = { 'isuna/muscle': 13.5, 'krasnahorka/formula': 5, envalira: 12, 'envalira/lm': 6, 'envalira/formula': 13, 'envalira/muscle': 14, 'envalira/ev': 9.4, 'santoantao/muscle': 7, 'chamarel/rally': 9, 'izoard/truck': 4.5, 'izoard/formula': 4.5, 'sacalobra/truck': 7.5, 'gudauri/ev': 7, 'killar/muscle': 9.5, 'ghoufi/muscle': 9.5, 'cusco/ev': 7.5, 'tapini/muscle': 16, 'portomoniz/truck': 4, 'riohondo/truck': 5, 'ngorongoro/ev': 9, tapini: 4, 'tapini/truck': 6.5, katu: 4.5, montreal: 7, 'tianmen/rally': 4, 'tianmen/muscle': 7, 'nring/rally': 4.5, 'chapman/ev': 8, 'chapman/rally': 9, 'chapman/formula': 8, 'chapman/lm': 5, 'rastro/rally': 4.5, 'seoul/muscle': 6.5, 'seoul/truck': 5, 'portomoniz/lm': 4, london: 6.5, 'silkeborg/rally': 6.25, 'izoard/muscle': 4, 'sacalobra/rally': 5, 'sacalobra/muscle': 4, dades: 7, 'ngorongoro/rally': 14.25, 'ella/formula': 4, 'ella/truck': 5.5, 'zurich/rally': 5.5, 'killar/ev': 4, 'killar/rally': 11.5, 'killar/formula': 11.25, 'isuna/rally': 5, 'ujarras/muscle': 6.5, 'ghoufi/rally': 13, 'ghoufi/lm': 10, 'ghoufi/ev': 9, 'portobelo/truck': 6.5, canaries: 11, 'canaries/formula': 8, 'sogeri/muscle': 5, 'kanaba/truck': 4, 'vaoala/ev': 4.5, 'hafit/formula': 7, 'hafit/lm': 7, 'hafit/rally': 6.5, 'ella/lm': 8, 'ella/ev': 6.5, 'portomoniz/rally': 5.5, 'portomoniz/muscle': 5.5, 'seoul/ev': 5.5, 'killar/lm': 10.75, 'mapileng/formula': 6.5, 'canaries/lm': 7.5, 'lombok/truck': 5, 'vaoala/lm': 6.5, 'krasnahorka/rally': 8, 'tatev/truck': 5.5, 'tuzla/lm': 6.5, 'sipka/rally': 9, 'sipka/truck': 10.5, 'sipka/ev': 9, 'ujarras/truck': 12, 'ujarras/rally': 12.5, balea: 10.5, 'portomoniz/formula': 5.5, 'krasnahorka/truck': 8, 'ghoufi/formula': 8.5, 'izoard/rally': 4.4, 'ujarras/lm': 8, 'kanaba/formula': 9, 'kanaba/lm': 9, 'koror/ev': 12, 'koror/rally': 13.25, 'canaries/rally': 11, 'sipka/formula': 7, 'sipka/lm': 7, 'ngorongoro/truck': 14, 'ngorongoro/formula': 9, 'ngorongoro/lm': 10, 'mapileng/rally': 4.75, 'chamarel/ev': 18, 'pikesg/lm': 11.5, pikes: 8, 'pikes/rally': 9, 'pikes/ev': 8.625, 'pikesg/truck': 9.375, pikesg: 10.5 };
function crashDrive(C, race, k) {
  const P = race.player, t = k * DT, stuck = P.stuckT > 3 || P.wrongT > 3, id = race.track.def.id, t0 = CRASH_AT[id + '/' + P.m.id] || CRASH_AT[id] || 6, st = CRASH_STEER[id + '/' + P.m.id] || CRASH_STEER[id] || -1;
  for (const c of race.cars) c.dmgK = 1;   // (14. 12. 2026, ~100 knocks to a wreck: one crash is a few per cent, no panel off. The crash set-ups' cars take
  // their knocks whole, as a run from the police has them (c.dmgK: knockK 1), so the one deliberate crash still loosens panels and needs the pit repair)
  if (stuck) race.rescue(P);
  if (t >= t0 && t < t0 + 2.5) { P.inSteer = st; P.inThr = 1; P.inBrk = 0; P.inHand = 0; P.digitalSteer = true; }
  else { if (t >= t0 + 2.5 && race.track.def.pit) P.pitWant = !P.repairN || P.inPit; P.digitalSteer = false; C.aiControl(P, race, DT); }
  return stuck;   // (true: rescued)
}

// (the Canaries without the drawn steel rails OpenStreetMap does not have, 1. 1. 2027, P14: at the old 11 s the truck only dents, no panel off, the rally car loses one in 3
// of 12 other random sequences of the steps; tried 4-14 s in halves, around the pick in quarters: at 13 s both lose one (the truck from 12.75 to 13.25 s and in 11 of the 12,
// the rally car from 12.5 to 13.5 s and in 8). Formula 8 and prototype 7.5 stay: 12 of the 12)
Object.assign(CRASH_AT, { canaries: 13, 'canaries/rally': 13 });
// (Katu-Jaryk without its invisible fence, 31. 12. 2026: at the old 4.5 s every set-up only rolls over open ground; tried 4-16 s, around the pick in quarters and with 12
// other random sequences of the steps: 14.25 (from 14 to 14.75 s the formula and the prototype lose a panel in all 12), rally 13.25 (12.75 to 13.75 s), ev 13 (12.75 to 13.5 s))
Object.assign(CRASH_AT, { katu: 14.25, 'katu/rally': 13.25, 'katu/ev': 13 });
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

// (Los Caracoles without the unseen fence, 31. 12. 2026: at 6 s nothing is hit; 10.5-11.5, 12.75-13.25 and 7.5-8.5 s all lose a panel. A line of its own: CRASH_AT's
// one line is also changed on the Isuna branch)
Object.assign(CRASH_AT, { 'caracoles/rally': 11, 'caracoles/muscle': 13, 'caracoles/lm': 8 });
// (Tianmen without its invisible fence, 31. 12. 2026, K1734 and K1771: at the old times the crash set-ups only dent, no panel off; tried 6-13 s in quarters, the pick also
// with 12 other random sequences of the steps (in brackets how many of the 12 lose a panel): rally car 10 (12; 8.75 to 10.5 s all lose one), muscle car 11 (12;
// 10.4 to 11.1 s), formula and prototype 9 (12; 7.5 to 13 s). A line of its own, as Los Caracoles')
Object.assign(CRASH_AT, { tianmen: 9, 'tianmen/rally': 10, 'tianmen/muscle': 11 });
module.exports = { CRASH_AT, CRASH_STEER, DT, trackIds, izbrane, najmanj, PHYSICS, SETUPS, NEW_CARS, CAR_OF, carOf, seeded, withRandom, makeRace, stepRace, stateLine, raceState, runScenario };
