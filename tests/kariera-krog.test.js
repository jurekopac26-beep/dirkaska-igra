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
  && ['hakone', 'livorno', 'pikes', 'nring'].every(id => R.kategorije.find(k => k.id === 'open').tracks.includes(id)) && R.kategorije.find(k => k.id === 'street').tracks.join() === 'hiva');
check('CIRCUIT and OPEN ROADS are on', R.kategorije.filter(k => k.on).map(k => k.id).join() === 'circuit,open');
check('the start cup and 5 cups', R.pokali.map(c => c.id).join() === 'k-start,k-asia,k-america,k-europe,k-electric,k-world');
check('World: all 22 tracks; the cups\' tracks together: the 22; no Nordschleife in a cup', R.pokali.find(c => c.id === 'k-world').tracks.length === 22 && R.pokali.every(c => !c.tracks.includes('nring'))
  && new Set(R.pokali.filter(c => c.id !== 'k-world' && c.id !== 'k-start').flatMap(c => c.tracks)).size === 22);
check('Electric: the electric class', R.pokali.find(c => c.id === 'k-electric').cat === 'elektricni' && C.CATS.some(c => c.id === 'elektricni'));
check('22 drivers (21 rivals) in every cup', R.pokali.every(c => c.n === 21) && K.KROG_VOZNIKOV === 22);
check('the cups\' stars: 10/8/7/6/5/4/3/2/1, World double', R.pokali.every(c => c.zv.join() === (c.id === 'k-world' ? '20,16,14,12,10,8,6,4,2' : '10,8,7,6,5,4,3,2,1')));
check('the stars by the place', K.zvezdice(R.pokali[0], 1) === 10 && K.zvezdice(R.pokali[0], 9) === 1 && K.zvezdice(R.pokali[0], 10) === 0 && K.zvezdice(R.pokali.find(c => c.id === 'k-world'), 2) === 16);
const len = (id) => K.km(byId.get(id));
const hand = (c, t) => { const k = K.KROG_POKALI.find(x => x.id === c.id); return !!(k.mesto && k.mesto[t] != null); };
check('a cup\'s tracks longest first (but a place set by hand, and the start cup)', R.pokali.slice(1).every(c => c.tracks.filter(t => !hand(c, t)).every((t, j, a) => !j || len(a[j - 1]) >= len(t))));
const eu = R.pokali.find(c => c.id === 'k-europe');
check('Europe: Envalira the 4th race; its laps by the rule (no laps set by hand)', eu.tracks[3] === 'envalira' && K.KROG_POKALI.every(c => !c.krogi), eu.tracks.join() + ' ' + eu.krogi.join());
// 17. 12. (the user): a cup's race 3–7 minutes at the class' speed (120 km/h; 2 km/min), a lap over 7 min: 1 lap; World as before (7–10 min)
check('each cup race 3–7 minutes (1 lap if a lap is longer than 7 min, with pits 2 at least); World 7–10', R.pokali.every(c => c.tracks.every((t, j) => { const m = c.kmKrog[j] / 2, lap = len(t) / 2;
  if (byId.get(t).pit && c.krogi[j] === 2 && K.pokalKrogi(len(t), (K.KROG_HITROST[c.cat] || K.KROG_HITROST.def) / 60, c.id === 'k-world') === 1) return true;
  return c.id === 'k-world' ? (m >= 7 && m <= 10.01) || (c.krogi[j] === 1 && m > 10) : lap > 7 ? c.krogi[j] === 1 : m >= 3 - 1e-9 && m <= 7 + 1e-9 || (lap * 2 > 7 && m < 3); })),
  R.pokali.map(c => c.krogi.join(',')).join(' | '));
check('the rule at 2 km/min: 2 km 5 laps, 1 km 10, 3,1 km 3, 13 km 1, 16 km (8 min) 1', [2, 1, 3.1, 13, 16].map(l => K.pokalKrogi(l, 2)).join() === '5,10,3,1,1',
  [2, 1, 3.1, 13, 16].map(l => K.pokalKrogi(l, 2)).join());
check('the mandatory pit: every track with a pit lane', R.pokali.every(c => c.tracks.every((t, j) => c.boks[j] === !!byId.get(t).pit)));
// (Kildare has its pit lane since the user's answer O-23-19, 13 boxes: def.pit in js/tracks/kildare.js)
check('World: no pit lane on Sosnova, Envalira; Kildare has one, the mandatory pit there too', ['sosnova', 'envalira', 'kildare'].every(id => { const c = R.pokali.find(x => x.id === 'k-world'), j = c.tracks.indexOf(id), brez = id !== 'kildare'; return j >= 0 && !!c.brezBoksov[j] === brez && !!c.boks[j] === !brez; }));
check('a cup\'s km: its rounds', R.pokali.every(c => Math.abs(c.km - c.kmKrog.reduce((a, b) => a + b, 0)) < 0.011));
check('the prize: (6000 + 55 km) × 1,6 for World, by 500', R.pokali.every(c => c.nagrada === Math.round((6000 + 55 * c.km) * (c.id === 'k-world' ? 1.6 : 1) / 500) * 500));
// 1. 1. (P3c): Monaco and Spa have both, the race and the time trial, of the list's first five
check('a card per track, race or time trial; Monaco and Spa both', R.kartice.length === 26 && K.KROG_PROGE.every(t => R.kartice.some(k => k.id === (K.KROG_TT.includes(t) ? 'k-cas-' : 'k-dirka-') + t))
  && ['k-cas-spa', 'k-cas-monaco', 'k-dirka-zurich'].every(id => R.kartice.some(k => k.id === id)), R.kartice.length + '');
check('a time trial: 3–10 laps as a race, no rivals', R.kartice.filter(k => k.kind === 'kronometer').every(k => k.laps === K.KROG_KROGI(len(k.tracks[0])) && k.n === 0));
check('Sepang\'s card: more than 1 lap', R.kartice.find(k => k.tracks[0] === 'sepang').laps >= 3);
check('a race card: 3–10 laps by the length (long 3, short more); the pit at ≥ 2 laps', R.kartice.filter(k => k.kind === 'dirka').every(k => k.laps >= 3 && k.laps <= 10 && k.laps === K.KROG_KROGI(len(k.tracks[0])) && k.boks[0] === !!byId.get(k.tracks[0]).pit));
const PRVI = ['k-dirka-monaco', 'k-cas-spa', 'k-dirka-zurich', 'k-cas-monaco', 'k-dirka-spa'];
check('the list: first five single races and time trials in turn, then the start cup, World last', R.red.slice(0, 6).join() === PRVI.concat('k-start').join() && R.red[R.red.length - 1] === 'k-world' && R.red.length === R.vse.length && new Set(R.red).size === R.red.length, R.red.length + '');
check('the stars\' max: the cups\' firsts + 3 per card', R.max === 10 * 5 + 20 + R.kartice.length * 3);
check('Single race laps: Spa 3, Kildare 10', K.KROG_KROGI(len('spa')) === 3 && K.KROG_KROGI(len('kildare')) === 10);
// 1. 1. (P3d): 0, 1, 2, 3 … by the place in the list, cups too; the last third dearer. The older rule stays for the careers begun before it (prej)
const naSeznamu = R.red.map(id => R.vse.find(e => e.id === id));
check('the star steps: 0, 1, 2, 3, 4, 5 … one more an event in the first third, two in the middle one, three in the last', naSeznamu.every((x, i) => x.prag === K.lestvica(R.red.length)[i])
  && K.lestvica(9).join() === '0,1,2,4,6,8,11,14,17' && naSeznamu.slice(0, 7).map(x => x.prag).join() === '0,1,2,3,4,5,6', naSeznamu.map(x => x.prag).join());
check('the older thresholds stay for the older careers (prej: 5, 5, 5, 5, 6 … 82)', naSeznamu.filter(x => !x.zv && x.prej && !['monaco', 'zurich', 'spa'].includes(x.tracks[0])).map(x => x.prej.prag).join() === K.KROG_PRAGOVI.filter(x => x !== 74).join() && K.KROG_PRAGOVI.length === 22);
check('the names are places only (no comma)', R.vse.every(x => !x.name.includes(',') && !x.en.name.includes(',')));

/* ---- 17. 12.: the AI by the cup, the weather ---- */
check('the AI: Asia < America < Europe < Electric < World at every difficulty', [0, 1, 2, 3].every(d => { const a = ['k-asia', 'k-america', 'k-europe', 'k-electric', 'k-world'].map(id => K.krogAI(id, d)); return a.every((x, i) => !i || x > a[i - 1]); }));
check('the AI: World one level higher, at most 3', K.krogAI('k-world', 0) === 1 && K.krogAI('k-world', 2) === 3 && K.krogAI('k-world', 3) === 3 && K.krogAI('k-asia', 1) === 1);
check('the weather: fixed by the cup and the round', R.pokali.every(c => c.vreme.length === c.tracks.length && c.vreme.every((w, j) => w === K.vreme(c.id, j, byId.get(c.tracks[j]).rainP))) && K.vreme('k-asia', 0, 0) === 'suho' && K.vreme('k-asia', 0, 1) === 'dez');
check('the weather: some rain among the cups', R.pokali.some(c => c.vreme.includes('dez')) && R.pokali.some(c => c.vreme.includes('suho')));

/* ---- the view and the buttons ---- */
let car = K.novo({ on: true, money: 0, cars: [] });
let v = K.view(car, P, ['mali']).krog;
const cup = (v, id) => v.dogodki.find(e => e.id === id);
check('new: 0 stars, World locked 0/3', v.zvezdice.done === 0 && cup(v, 'k-world').stanje === 'zaklenjen' && cup(v, 'k-world').gumb.text === 'ZAKLENJENO · 0/3 pokalov');
check('new: the first race open (START · its km), the cup of the sixth place »še 5 ★«', v.dogodki[0].id === 'k-dirka-monaco' && v.dogodki[0].gumb.text === 'START · ' + K.kmf(v.dogodki[0].km) + ' km' && cup(v, 'k-start').gumb.text === 'še 5 ★' && cup(v, 'k-asia').gumb.text === 'še 7 ★');
check('a round: the pit as text', cup(v, 'k-europe').dirke.every(r => ['obvezen', 'brez', 'zelja'].includes(r.boks)));
check('new: one open, the next ones »še 1 ★«, »še 2 ★«, »še 3 ★«, »še 4 ★«', v.dogodki.filter(e => e.stanje !== 'zaklenjen').length === 1 && v.dogodki.slice(1, 5).map(e => e.gumb.text).join() === 'še 1 ★,še 2 ★,še 3 ★,še 4 ★' && v.dogodki[1].gumb.en === '1 ★ to go');
{ const w = K.view(K.poPokalu(car, 'k-dirka-monaco', 2, P, []).career, P, ['mali']).krog;
  check('the number falls with every star: 2 ★ open the next two, then »še 1 ★«, »še 2 ★«, the cup »še 3 ★«', w.zvezdice.done === 2 && w.dogodki.slice(0, 3).every(e => e.stanje !== 'zaklenjen') && w.dogodki.slice(3, 6).map(e => e.gumb.text).join() === 'še 1 ★,še 2 ★,še 3 ★'); }
check('the difficulty: 4 (lahka … super težka), no pick in CIRCUIT any more (17. 12.)', v.tezavnosti.map(t => t.diff).join() === '0,1,2,3' && v.tezavnosti[3].name === 'super težka'
  && v.dogodki.every(e => !e.izbiraDiff));
{ // SCHOOL (17. 12.): 12 tasks in 4 stages, stage 1 opens CIRCUIT, 1 and 2 OPEN ROADS, 3 and 4 optional; the difficulty once after stage 1 and the first race
  let c = { money: 0, races: 0 }, w = K.view(c, P, ['mali']);
  check('SCHOOL new: 12 tasks, 0 ★, CIRCUIT and OPEN ROADS locked, 3 + 6 missing', w.sola.naloge.length === 12 && w.sola.zvezdice === 0 && !w.sola.krog && !w.sola.cesta
    && w.sola.manjka.krog.length === 3 && w.sola.manjka.cesta.length === 6 && w.sola.stopnje.map(x => x.neobvezna).join() === 'false,false,true,true', JSON.stringify(w.sola.manjka));
  for (const i of K.SOLA.filter(t => t.stopnja === 1).map(t => t.i)) c = K.solaZapis(c, i, i === 0 ? 0 : 1);
  w = K.view(c, P, ['mali']);
  check('SCHOOL stage 1 (one at 4th, 0 %): CIRCUIT still locked, 1 task missing', !w.sola.krog && w.sola.manjka.krog.length === 1 && w.sola.manjka.krog[0].i === 0);
  c = K.solaZapis(c, 0, 3); c = K.solaZapis(c, 0, 1); c = K.solaZapis(c, 0, 2); w = K.view(c, P, ['mali']);
  check('SCHOOL stage 1 done: CIRCUIT open, OPEN ROADS not; the best kept (1st, then 2nd)', w.sola.krog && !w.sola.cesta && w.sola.naloge[0].best === 100);
  c = Object.assign({}, c, { races: 1 });
  c = K.diffIzbran(c); w = K.view(c, P, ['mali']);
  check('the difficulty is asked before the career (the menu\'s window for a new career): the pick is kept in the save, the map asks nothing', c.pot.diffIzbran && !w.tezavnost);
  for (const t of K.SOLA.filter(t => t.stopnja === 2)) c = K.solaZapis(c, t.i, 1);
  w = K.view(c, P, ['mali']);
  check('SCHOOL stage 2 done: OPEN ROADS open', w.sola.cesta && w.sola.manjka.cesta.length === 0);
  const m = K.migrate(Object.assign(JSON.parse(JSON.stringify(c)), { v: 2 }));
  check('SCHOOL kept in the save (migrate), the pick too', K.view(m, P, ['mali']).sola.zvezdice === w.sola.zvezdice && !!m.pot.diffIzbran);
}
for (const id of PRVI) car = K.poPokalu(car, id, 1, P, []).career;
car = K.poPokalu(car, 'k-start', 1, P, []).career;   // (the first five and the start cup won: 25 ★)
for (const id of ['k-dirka-bikernieki', 'k-dirka-buriram', 'k-dirka-sosnova', 'k-dirka-tuzla']) car = K.poPokalu(car, id, 1, P, []).career;   // (37 ★: America's 35 reached)
const am = R.pokali.find(c => c.id === 'k-america');
v = K.view(car, P, ['mali'], { id: 'k-america', done: 2, diff: 3 }).krog;
check('NADALJUJ keeps the cup\'s difficulty, no pick', cup(v, 'k-america').diff === 3 && !cup(v, 'k-america').izbiraDiff);
check('the cup on the way: NADALJUJ · X km / Y km', cup(v, 'k-america').gumb.text === 'NADALJUJ · ' + K.kmf(am.kmKrog[0] + am.kmKrog[1]) + ' km / ' + K.kmf(am.km) + ' km', cup(v, 'k-america').gumb.text);
let r = K.poPokalu(car, 'k-asia', 2, P, []);
check('Asia 2nd: 8 ★ and money', r.zvezdice.zdaj === 8 && r.nagrade.length >= 1 && r.nagrade[0].amount > 0);
car = r.career;
car = K.poPokalu(car, 'k-america', 5, P, []).career;
v = K.view(car, P, ['mali']).krog;
check('50 stars: the events to 50 ★ open, 53 ★ not', v.zvezdice.done === 50 && v.dogodki.filter(e => e.id !== 'k-world').every(e => (e.stanje !== 'zaklenjen') === (e.prag <= 50)) && cup(v, 'k-dirka-lusail').gumb.text === 'še 3 ★', v.zvezdice.done + '');
check('2 cups: World 2/3, Asia ZNOVA', cup(v, 'k-world').gumb.text === 'ZAKLENJENO · 2/3 pokalov' && cup(v, 'k-asia').gumb.tip === 'znova' && v.zvezdice.done === 37 + 8 + 5);
car = K.poPokalu(car, 'k-europe', 9, P, []).career;
v = K.view(car, P, ['mali']).krog;
check('Asia, America and Europe won, 51 ★: World »še 11 ★«', cup(v, 'k-world').stanje === 'zaklenjen' && cup(v, 'k-world').gumb.text === 'še 11 ★', cup(v, 'k-world').gumb.text);
{ let c = car; for (const id of ['k-cas-sepang', 'k-cas-bathurst', 'k-cas-envalira', 'k-dirka-kildare']) c = K.poPokalu(c, id, 1, P, []).career;
  const w = cup(K.view(c, P, ['mali']).krog, 'k-world'); check('and with 63 ★ World open', w.stanje === 'odprt' && w.gumb.tip === 'start', w.gumb.text); }
r = K.poPokalu(car, 'k-europe', 3, P, []);
check('a better place: the difference of the money', r.zvezdice.prej === 1 && r.zvezdice.zdaj === 7 && r.nagrade[0].amount === cup(v, 'k-europe').kovanci[6] - cup(v, 'k-europe').kovanci[0]);

/* ---- an older save ---- */
const old = { v: 2, on: true, money: 5, pot: { stopnja: 3, pokali: { 'e2-dirka-spa': 2, 'e5-kronometer-bathurst': 1, 'e3-dirka-bathurst': 1, 'e1-dirka-hakone': 1 }, cilji: {}, prve: [], km: {} } };
const m = K.migrate(old);
check('an older save: Spa\'s place to its card, Bathurst\'s time trial to its card', m.pot.pokali['k-dirka-spa'] === 2 && m.pot.pokali['k-cas-bathurst'] === 1 && !m.pot.pokali['k-dirka-bathurst'] && !m.pot.pokali['k-dirka-hakone']);
check('the old places stay, the save not changed in place', m.pot.pokali['e2-dirka-spa'] === 2 && m.pot.stopnja === 3 && !old.pot.pokali['k-dirka-spa'] && m.money === 5);
check('migrate twice: the same', JSON.stringify(K.migrate(m)) === JSON.stringify(m));
check('a v1 save still migrates', K.migrate({ v: 1, on: true, money: 1 }).v === 2);

// OPEN ROADS (17. 12., the user): one cup a continent (5), World last with all 39; each track in exactly one continent's cup; one run each
{
  const O = P.cesta, cup = (id) => O.pokali.find(c => c.id === id), oe = cup('o-europe'), CEL = ['o-europe', 'o-asia', 'o-oceania', 'o-america', 'o-africa'];
  check('OPEN ROADS: the start cup, 5 continents and World, 39 tracks, 82 races, all in the game, none frozen, no Hill Climb', O.pokali.map(c => c.id).join() === ['o-start'].concat(CEL, 'o-world').join() && O.proge.length === 39
    && O.pokali.reduce((a, c) => a + c.tracks.length, 0) === 82 && !cup('o-climb') && O.proge.every(id => byId.has(id) && !byId.get(id).test && !byId.get(id).pending && byId.get(id).open || ['nring', 'livorno', 'hakone'].includes(id)), O.proge.length + '');
  const kolikrat = O.proge.map(id => CEL.filter(c => cup(c).tracks.includes(id)).length);
  check('OPEN ROADS: every one of the 39 in exactly one continent\'s cup', kolikrat.every(n => n === 1), O.proge.filter((id, i) => kolikrat[i] !== 1).join());
  check('OPEN ROADS: the Caucasus, Katu-Jaryk, Madeira in Europe; Palau, Fiji, Samoa in Oceania', ['gudauri', 'tatev', 'katu', 'portomoniz'].every(id => oe.tracks.includes(id))
    && ['koror', 'savusavu', 'vaoala'].join() === cup('o-oceania').tracks.join());
  check('OPEN ROADS Europe: Nürburg the 3rd, Livorno the last; World: all 39 after the five', oe.tracks[2] === 'nring' && oe.tracks[oe.tracks.length - 1] === 'livorno'
    && cup('o-world').tracks.length === 39 && new Set(cup('o-world').tracks).size === 39 && cup('o-world').need.join() === CEL.join(), oe.tracks.join());
  check('OPEN ROADS: an open road (def.open) one run in every cup (Koli, Trebević, Pikes too), no pits',
    O.pokali.every(c => c.tracks.every((t, j) => !byId.get(t).open || c.krogi[j] === 1) && c.boks.every(b => !b)) && ['koli', 'trebevic', 'pikes'].every(id => byId.get(id).open)
    && O.pokali.every(c => c.vrsta === 'cesta'));
  check('OPEN ROADS: Nürburg, Hakone, Livorno closed (3–7 min by the rule), World 1 lap each', ['nring', 'hakone', 'livorno'].every(id => !byId.get(id).open)
    && O.pokali.every(c => c.tracks.every((t, j) => byId.get(t).open || c.krogi[j] === (c.id === 'o-world' ? 1 : K.pokalKrogi(len(t), 2)))),
    O.pokali.map(c => c.id + ':' + c.krogi.join(',')).join(' '));
  const v = K.view({ on: true, pot: K.novaPot() }, P, []).cesta;
  check('OPEN ROADS view: 7 cups, the first race open alone; with 45 ★ every continent\'s cup, World after them', v && v.kat === 'open' && v.pokali === 7 && v.proge === 39 && v.dirk === 82 && v.zvezdice.max === 10 * 6 + 20 + 3 * O.kartice.length && v.dogodki.find(e => e.id === 'o-world').stanje === 'zaklenjen'
    && v.dogodki.every(e => e.stanje === (e.id === 'o-dirka-chapman' ? 'odprt' : 'zaklenjen'))
    && K.view({ on: true, pot: Object.assign(K.novaPot(), { pokali: Object.fromEntries(O.red.filter(id => !id.startsWith('o-world')).slice(0, 12).map(id => [id, 1])) }) }, P, []).cesta.dogodki.every(e => e.id === 'o-world' ? e.gumb.text === 'ZAKLENJENO · 1/5 pokalov' : (e.stanje !== 'zaklenjen') === (e.prag <= 3 * 10 + 20)), JSON.stringify(v.zvezdice));
  // the single races and time trials (30. 12.): a card a road, as CIRCUIT's
  const kc = O.kartice, vk = (pokali) => { const pot = K.novaPot(); Object.assign(pot.pokali, pokali); return K.view({ on: true, pot }, P, []).cesta; }, kv = v.dogodki.filter(e => !e.zv);
  check('OPEN ROADS cards: one a road (39), a race or a time trial, Chapman and Mapi-Leng both, their own ids, no pits, an open road one run', kc.length === 41 && new Set(kc.map(k => k.tracks[0])).size === 39
    && ['o-cas-chapman', 'o-dirka-chapman', 'o-cas-mapileng', 'o-dirka-mapileng'].every(id => kc.some(k => k.id === id))
    && kc.every(k => k.id === (k.vrsta === 'tt' ? 'o-cas-' : 'o-dirka-') + k.tracks[0] && (k.vrsta === 'tt' || !K.CESTA_TT.includes(k.tracks[0])) && k.krog && k.kat === 'open' && !k.boks[0] && (!byId.get(k.tracks[0]).open || k.krogi[0] === 1))
    && new Set(P.krog.vse.concat(O.vse).map(e => e.id)).size === P.krog.vse.length + O.vse.length);
  check('OPEN ROADS cards: a road raced alone only (Katu-Jaryk) a time trial; every race against 21, a time trial alone', K.CESTA_TT.includes('katu') && K.CESTA_PROGE.filter(id => byId.get(id).ttSam).every(id => K.CESTA_TT.includes(id))
    && K.CESTA_TT.every(id => K.CESTA_PROGE.includes(id)) && kc.every(k => k.n === (k.vrsta === 'tt' ? 0 : 21)));
  { const ks = O.red.map(id => O.vse.find(e => e.id === id)), L = K.lestvica(O.red.length);
    check('OPEN ROADS: first five races and time trials in turn on the free roads, then the start cup; the star steps by the place, World last',
      O.red.slice(0, 6).join() === 'o-dirka-chapman,o-cas-mapileng,o-dirka-koror,o-cas-chapman,o-dirka-mapileng,o-start' && ks.slice(0, 5).every(K.brezplacen)
      && ks.every((x, i) => x.prag === L[i]) && O.red[O.red.length - 1] === 'o-world' && O.red.length === O.vse.length, L.join());
    check('OPEN ROADS: the older thresholds kept for the older careers', ks.filter(x => !x.zv && x.prej).every((x, i, a) => K.CESTA_PRAGOVI.includes(x.prej.prag) && (!i || a[i - 1].prej.prag <= x.prej.prag))); }
  check('OPEN ROADS cards: new, »še 1 ★«, »še 2 ★« …; the first won (3 ★) opens those to 3 ★, itself AGAIN', kv.slice(1, 5).map(k => k.gumb.text).join() === 'še 1 ★,še 2 ★,še 3 ★,še 4 ★'
    && vk({ 'o-dirka-chapman': 1 }).dogodki.every(e => (e.stanje !== 'zaklenjen') === (e.prag <= 3)) && vk({ 'o-dirka-chapman': 1 }).dogodki[0].gumb.tip === 'znova' && vk({ 'o-dirka-chapman': 1 }).zvezdice.done === 3);
  { const old = { v: 2, on: true, money: 5, pot: Object.assign(K.novaPot(), { pokali: { 'e2-dirka-hakone': 2, 'e3-kronometer-izoard': 1, 'o-asia': 1 } }) }, m = K.migrate(JSON.parse(JSON.stringify(old)));
    check('an older save: the places on OPEN ROADS\' tracks to the cards, the cups\' stay', m.pot.pokali['o-dirka-hakone'] === 2 && m.pot.pokali['o-cas-izoard'] === 1 && m.pot.pokali['o-asia'] === 1 && m.pot.pokali['e2-dirka-hakone'] === 2 && m.money === 5, JSON.stringify(m.pot.pokali)); }
  check('OPEN ROADS: the rivals\' pace by the cup', K.krogAI('o-asia', 1) < K.krogAI('o-europe', 1) && K.krogAI('o-world', 1) === 2);
}

// the rivals' pace in Core (Race opts.aiLevel): without it DIFF as ever; with it rising with the level, over težka for the World cup
{
  const T = new C.Track(byId.get('toskana')), rc = (o) => new C.Race(T, Object.assign({ numAI: 3, playerGrid: 4, laps: 2, playerModel: C.MODELS[4], phys: 'cs', seed: 5 }, o)).diff;
  const d1 = rc({ difficulty: 1 }), a1 = rc({ difficulty: 1, aiLevel: 1 }), lv = [0, 0.2, 0.4, 0.6, 1, 1.4, 2, 2.6, 3].map(x => rc({ aiLevel: x }));
  check('Core: aiLevel 1 = srednja (the same row as without aiLevel); the pace (slowest, fastest skill) rising with the level up to the World cup\'s 3',
    JSON.stringify(a1) === JSON.stringify(d1) && lv.every((d, i) => !i || (d[0] > lv[i - 1][0] && d[1] > lv[i - 1][1])), lv.map(d => d[1].toFixed(3)).join(' '));
  // super težka, chosen for the cup: its own row and line, whatever the cup's level (the World cup at težka: a harder težka, without them)
  const RC = (o) => new C.Race(T, Object.assign({ numAI: 3, playerGrid: 4, laps: 2, playerModel: C.MODELS[4], phys: 'cs', seed: 5 }, o)), s0 = RC({ difficulty: 3 });
  const S = ['k-asia', 'k-world', 'o-europe'].map(id => RC({ difficulty: 3, aiLevel: K.krogAI(id, 3) })), H = RC({ difficulty: 2, aiLevel: K.krogAI('k-world', 2) });
  check('Core: a cup at super težka has super težka\'s rivals (their row, their own line), a cup at težka never',
    !!s0.fast && S.every(r => r.diff === s0.diff && !!r.fast) && H.diff !== s0.diff && !H.fast, s0.diff.join(' ') + ' | ' + H.diff.join(' '));
}

// both laps rules side by side (game.js picks by `krog`): the stages' events by the track (KROGI), CIRCUIT and OPEN ROADS by the round
{
  const st = P.vse.filter(c => c.krogi), kr = P.krog.vse.concat(P.cesta.vse);
  check('laps: the stages\' events { track: laps } without `krog`, the CIRCUIT and OPEN ROADS events one number a round with `krog`',
    st.length > 0 && P.vse.every(c => !c.krog) && st.every(c => !Array.isArray(c.krogi) && Object.keys(c.krogi).every(id => c.tracks.includes(id) && c.krogi[id] >= 1))
      && kr.length > 0 && kr.every(c => c.krog && Array.isArray(c.krogi) && c.krogi.length === c.tracks.length && c.krogi.every(x => x >= 1)), st.length + ' + ' + kr.length);
}

// the car picker of a cup (js/menu.js KV_SLIKE): a picture for every car it can list (game.js karieraAvti: all but the traffic's; js/cars: those the game loads later)
{
  const fs = require('fs'), path = require('path'), R0 = path.join(__dirname, '..'), L = /KV_SLIKE = new Set\('([^']+)'/.exec(fs.readFileSync(path.join(R0, 'js', 'menu.js'), 'utf8'))[1].split(' ');
  const no = C.MODELS.filter(m => !m.retired && !(m.def && m.def.traffic) && !L.includes(m.id)).map(m => m.id).concat(fs.readdirSync(path.join(R0, 'js', 'cars')).map(f => f.replace(/\.js$/, '')).filter(id => !/-x$|^promet$/.test(id) && !L.includes(id))), gone = L.filter(id => !fs.existsSync(path.join(R0, 'assets', 'menu', 'kariera', 'avti', id + '.webp')));
  check('the car picker: every car has its picture', !no.length && !gone.length, L.length + (no.length ? ', not listed: ' + no.join(' ') : '') + (gone.length ? ', no file: ' + gone.join(' ') : ''));
}

// every race of a cup can be finished: the tank (KROG_REZERVOAR of the race) lasts over a lap, and there is a lap to stop on
{
  const dirke = P.krog.pokali.concat(P.cesta.pokali).flatMap(c => c.tracks.map((t, j) => ({ c, t, laps: c.krogi[j] })));
  const sami = dirke.filter(x => !C.ways(byId.get(x.t)).includes('race') || !(x.c.n > 0));
  check('no cup has a track without rivals (a time trial alone)', !sami.length, sami.map(x => x.c.id + ':' + x.t).join(', '));
  const suhi = P.krog.vse.concat(P.cesta.vse).filter(c => c.n > 0).flatMap(c => c.tracks.map((t, j) => ({ c, t, laps: c.krogi[j] }))).filter(x => byId.get(x.t).pit && !byId.get(x.t).open && !(x.laps >= 2 && K.KROG_REZERVOAR * x.laps > 1.1));
  check('the fuel lasts to the finish in every race with pits, with the stops', !suhi.length, suhi.map(x => x.c.id + ':' + x.t + ' ' + x.laps).join(', '));
  // the longest lap with the fewest laps, driven: Spa of the Europe Cup
  const j = eu.tracks.indexOf('spa'), { DT, seeded } = require('./lib/sim.js'); Math.random = seeded(7);
  const r = new C.Race(new C.Track(byId.get('spa')), { numAI: eu.n, playerGrid: 12, laps: eu.krogi[j], playerModel: C.MODELS[4], assist: 2, phys: 'cs', seed: 5, difficulty: 1, damage: 0,
    fuel: true, fuelTank: K.KROG_REZERVOAR, fuelDnf: true, tyres: true, compounds: true, flags: true, slip: true, champ: true });
  const ai = r.cars.filter(c => c !== r.player); let t = 0; r.start();
  while (t < 700 && !ai.every(c => c.finished)) { C.aiControl(r.player, r, DT); r.step(DT); t += DT; r.player.hitCar = r.player.hitWall = 0; }
  check('Spa of the Europe Cup: all 21 rivals reach the finish, none out of fuel', ai.length === 21 && ai.every(c => c.finished && c.fuel > 0), ai.filter(c => c.finished && c.fuel > 0).length + '/21, ' + eu.krogi[j] + ' laps, ' + t.toFixed(0) + ' s');
}

// the map's counter (stevec): every star, CIRCUIT, OPEN ROADS, the depot and SCHOOL too; the stages open by the same stars
{
  const own = C.CATS.map(c => c.id), car = (pokali) => ({ v: 2, on: true, pot: Object.assign(K.novaPot(), { pokali }) }), vid = (e) => e.id === P.vse[0].id;
  const M = require('../js/kariera-mesta.js'), KD = M.depo(C.TRACKS), PD = K.pot(C.TRACKS, C.CATS, null, { depo: (pot) => M.depoZvezdice(pot.pokali, KD) });
  const st = (pokali, depo) => { const v = K.view(car(pokali), P, own); return Object.assign(K.stevec(v, depo, vid), { v }); };
  const a = st({}), b = st({ 'k-start': 1, 'o-asia': 1, [P.vse[0].id]: 1 }, { zvezdice: 4, max: 40 }), h = st({ [P.vse[1].id]: 1 });
  check('the counter: CIRCUIT, OPEN ROADS, the depot, SCHOOL and the events on the map', a.zvezdice === 0 && a.max === P.krog.max + P.cesta.max + 3 + 1 && b.zvezdice === 10 + 10 + 3 + 4 && b.max === a.max + 40, b.zvezdice + '/' + b.max);
  check('the counter: an event not on the map counts what was won in it', h.zvezdice === 3 && h.max === a.max + 3);
  for (const sola of [[], K.SOLA.map(() => 100)]) {
    const c = car({ 'k-start': 1, 'o-dirka-chapman': 2, [KD.dirke[0].id]: 1, [P.vse[1].id]: 1 }); c.pot.sola = sola;
    const v = K.view(c, PD, own), d = M.depoView(c, KD, PD), s = K.stevec(v, d, vid);
    check('the stages open by the counter\'s stars' + (sola.length ? ', SCHOOL\'s too' : ''), s.zvezdice === 10 + 2 + 3 + 3 + (sola.length ? 1 : 0) && v.napredek.done === s.zvezdice && v.atlas.zvezdice === s.zvezdice && v.stopnja === 2, JSON.stringify([s, v.napredek, v.stopnja]));
  }
  { // a cup of CIRCUIT over a threshold: the stage opens and its gift is paid; a stage once open stays open
    const r = K.poPokalu(car({}), 'k-start', 1, PD, own); check('a cup\'s stars over the threshold: the new stage and its gift', r.stopnja.prej === 1 && r.stopnja.zdaj === 2 && r.nagrade.some(g => g.id === 'stopnja:2') && r.career.pot.stopnja === 2, JSON.stringify(r.stopnja));
    const c = car({}); c.pot.stopnja = 4; check('a stage open before stays open', K.odprta(c.pot, PD) === 4);
  }
}

console.log(`\n${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
