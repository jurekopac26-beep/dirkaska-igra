// Kariera CIRCUIT (P862, 17. 12.; orodja/maketa.html v19l): only real circuits (22 tracks; the Nordschleife OPEN ROADS), 5 cups (Asia, America, Europe, Electric, World),
// 22 drivers, the cups' stars 10/8/…/1 (World double), the laps of a cup's race for 7–10 minutes, the mandatory pit at ≥ 2 laps where the track
// has a pit lane, World open after Asia, America and Europe, the button START / NADALJUJ · X km / Y km / ZNOVA / ZAKLENJENO, an older save's
// places on CIRCUIT tracks to the cards.
'use strict';
const { loadCore } = require('./lib/core.js');
const C = loadCore();
const K = require('../js/kariera.js');

let n = 0, bad = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const byId = new Map(C.TRACKS.map(d => [d.id, d]));
const P = K.pot(C.TRACKS, C.CATS), R = P.krog;

check('22 CIRCUIT tracks, all in the game, none frozen (test, pending)', K.KROG_PROGE.length === 22 && !K.KROG_PROGE.includes('nring') && K.KROG_PROGE.every(id => byId.has(id) && !byId.get(id).test && !byId.get(id).pending));
check('Hakone, Livorno, Pikes, Nordschleife: OPEN ROADS; Hiva: STREET RACE (not CIRCUIT)', ['hakone', 'livorno', 'pikes', 'nring', 'hiva'].every(id => !K.KROG_PROGE.includes(id))
  && R.kategorije.find(k => k.id === 'open').tracks.join() === 'hakone,livorno,pikes,nring' && R.kategorije.find(k => k.id === 'street').tracks.join() === 'hiva');
check('only CIRCUIT is on', R.kategorije.filter(k => k.on).map(k => k.id).join() === 'circuit');
check('5 cups', R.pokali.map(c => c.id).join() === 'k-asia,k-america,k-europe,k-electric,k-world');
check('World: all 22 tracks; the cups\' tracks together: the 22; no Nordschleife in a cup', R.pokali.find(c => c.id === 'k-world').tracks.length === 22 && R.pokali.every(c => !c.tracks.includes('nring'))
  && new Set(R.pokali.filter(c => c.id !== 'k-world').flatMap(c => c.tracks)).size === 22);
check('Electric: the electric class', R.pokali.find(c => c.id === 'k-electric').cat === 'elektricni' && C.CATS.some(c => c.id === 'elektricni'));
check('22 drivers (21 rivals) in every cup', R.pokali.every(c => c.n === 21) && K.KROG_VOZNIKOV === 22);
check('the cups\' stars: 10/8/7/6/5/4/3/2/1, World double', R.pokali.every(c => c.zv.join() === (c.id === 'k-world' ? '20,16,14,12,10,8,6,4,2' : '10,8,7,6,5,4,3,2,1')));
check('the stars by the place', K.zvezdice(R.pokali[0], 1) === 10 && K.zvezdice(R.pokali[0], 9) === 1 && K.zvezdice(R.pokali[0], 10) === 0 && K.zvezdice(R.pokali[4], 2) === 16);
const len = (id) => K.km(byId.get(id));
check('a cup\'s tracks longest first', R.pokali.every(c => c.tracks.every((t, j) => !j || len(c.tracks[j - 1]) >= len(t))));
check('each cup race 7–10 minutes at 120 km/h (one lap if a lap is longer)', R.pokali.every(c => c.tracks.every((t, j) => { const m = c.kmKrog[j] / 2; return (m >= 7 && m <= 10.01) || (c.krogi[j] === 1 && m > 10); })),
  R.pokali.map(c => c.krogi.join(',')).join(' | '));
check('the mandatory pit: a pit lane and ≥ 2 laps', R.pokali.every(c => c.tracks.every((t, j) => c.boks[j] === (!!byId.get(t).pit && c.krogi[j] >= 2))));
check('no pit lane on Sosnova, Kildare, Envalira', ['sosnova', 'kildare', 'envalira'].every(id => { const c = R.pokali.find(x => x.id === 'k-world'), j = c.tracks.indexOf(id); return c.brezBoksov[j] && !c.boks[j]; }));
check('a cup\'s km: its rounds', R.pokali.every(c => Math.abs(c.km - c.kmKrog.reduce((a, b) => a + b, 0)) < 0.011));
check('the prize: (6000 + 55 km) × 1,6 for World, by 500', R.pokali.every(c => c.nagrada === Math.round((6000 + 55 * c.km) * (c.id === 'k-world' ? 1.6 : 1) / 500) * 500));
check('a card per track: race or time trial', R.kartice.length === 22 && R.kartice.every(k => k.id === (K.KROG_TT.includes(k.tracks[0]) ? 'k-cas-' : 'k-dirka-') + k.tracks[0]));
check('a time trial: 1 lap, no rivals', R.kartice.filter(k => k.kind === 'kronometer').every(k => k.laps === 1 && k.n === 0));
check('a race card: 3–10 laps by the length (long 3, short more); the pit at ≥ 2 laps', R.kartice.filter(k => k.kind === 'dirka').every(k => k.laps >= 3 && k.laps <= 10 && k.laps === K.KROG_KROGI(len(k.tracks[0])) && k.boks[0] === (k.laps >= 2 && !!byId.get(k.tracks[0]).pit)));
check('the list: 27 events, World last, Asia second', R.red.length === 27 && R.red[26] === 'k-world' && R.red[1] === 'k-asia');
check('the stars\' max: the cups\' firsts + 3 per card', R.max === 10 * 4 + 20 + 22 * 3);
check('Single race laps: Spa 3, Kildare 10', K.KROG_KROGI(len('spa')) === 3 && K.KROG_KROGI(len('kildare')) === 10);
check('the cards\' thresholds: v19l in the list\'s order (0, 0, 2 … 82)', R.red.map(id => R.vse.find(e => e.id === id)).filter(x => !x.zv).map(x => x.prag).join() === K.KROG_PRAGOVI.join() && K.KROG_PRAGOVI.length === 22);
check('the names are places only (no comma)', R.vse.every(x => !x.name.includes(',') && !x.en.name.includes(',')));

/* ---- the view and the buttons ---- */
let car = K.novo({ on: true, money: 0, cars: [] });
let v = K.view(car, P, ['mali']).krog;
const cup = (v, id) => v.dogodki.find(e => e.id === id);
check('new: 0 stars, World locked 0/3', v.zvezdice.done === 0 && cup(v, 'k-world').stanje === 'zaklenjen' && cup(v, 'k-world').gumb.text === 'ZAKLENJENO · 0/3 pokalov');
check('new: START · the cup\'s km', cup(v, 'k-asia').gumb.text === 'START · ' + K.kmf(R.pokali[0].km) + ' km');
check('a round: the pit as text', cup(v, 'k-europe').dirke.every(r => ['obvezen', 'brez', 'zelja'].includes(r.boks)));
const karte = v.dogodki.filter(e => !e.zv);
check('new: the first two cards open, the third »potrebuješ 2 ★«', karte[0].gumb.tip === 'start' && karte[1].gumb.tip === 'start' && karte[2].stanje === 'zaklenjen' && karte[2].gumb.text === 'potrebuješ 2 ★');
check('the difficulty: 4 to pick (lahka … super težka), a cup to start offers it, a card not', v.tezavnosti.map(t => t.diff).join() === '0,1,2,3' && v.tezavnosti[3].name === 'super težka'
  && cup(v, 'k-asia').izbiraDiff && !karte[0].izbiraDiff && !cup(v, 'k-world').izbiraDiff);
const am = R.pokali.find(c => c.id === 'k-america');
v = K.view(car, P, ['mali'], { id: 'k-america', done: 2, diff: 3 }).krog;
check('NADALJUJ keeps the cup\'s difficulty, no pick', cup(v, 'k-america').diff === 3 && !cup(v, 'k-america').izbiraDiff);
check('the cup on the way: NADALJUJ · X km / Y km', cup(v, 'k-america').gumb.text === 'NADALJUJ · ' + K.kmf(am.kmKrog[0] + am.kmKrog[1]) + ' km / ' + K.kmf(am.km) + ' km', cup(v, 'k-america').gumb.text);
let r = K.poPokalu(car, 'k-asia', 2, P, []);
check('Asia 2nd: 8 ★ and money', r.zvezdice.zdaj === 8 && r.nagrade.length >= 1 && r.nagrade[0].amount > 0);
car = r.career;
car = K.poPokalu(car, 'k-america', 5, P, []).career;
v = K.view(car, P, ['mali']).krog;
check('13 stars: the cards to 10 ★ open, 14 ★ not', (() => { const k = v.dogodki.filter(e => !e.zv); return k.filter(e => e.prag <= 13).every(e => e.stanje !== 'zaklenjen') && k.filter(e => e.prag > 13).every(e => e.stanje === 'zaklenjen'); })());
check('2 cups: World 2/3, Asia ZNOVA', cup(v, 'k-world').gumb.text === 'ZAKLENJENO · 2/3 pokalov' && cup(v, 'k-asia').gumb.tip === 'znova' && v.zvezdice.done === 8 + 5);
car = K.poPokalu(car, 'k-europe', 9, P, []).career;
v = K.view(car, P, ['mali']).krog;
check('Asia, America and Europe: World open', cup(v, 'k-world').stanje === 'odprt' && cup(v, 'k-world').gumb.tip === 'start');
r = K.poPokalu(car, 'k-europe', 3, P, []);
check('a better place: the difference of the money', r.zvezdice.prej === 1 && r.zvezdice.zdaj === 7 && r.nagrade[0].amount === cup(v, 'k-europe').kovanci[6] - cup(v, 'k-europe').kovanci[0]);

/* ---- an older save ---- */
const old = { v: 2, on: true, money: 5, pot: { stopnja: 3, pokali: { 'e2-dirka-spa': 2, 'e5-kronometer-bathurst': 1, 'e3-dirka-bathurst': 1, 'e1-dirka-hakone': 1 }, cilji: {}, prve: [], km: {} } };
const m = K.migrate(old);
check('an older save: Spa\'s place to its card, Bathurst\'s time trial to its card', m.pot.pokali['k-dirka-spa'] === 2 && m.pot.pokali['k-cas-bathurst'] === 1 && !m.pot.pokali['k-dirka-bathurst'] && !m.pot.pokali['k-dirka-hakone']);
check('the old places stay, the save not changed in place', m.pot.pokali['e2-dirka-spa'] === 2 && m.pot.stopnja === 3 && !old.pot.pokali['k-dirka-spa'] && m.money === 5);
check('migrate twice: the same', JSON.stringify(K.migrate(m)) === JSON.stringify(m));
check('a v1 save still migrates', K.migrate({ v: 1, on: true, money: 1 }).v === 2);

console.log(`\n${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
