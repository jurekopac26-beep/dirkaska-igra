// The career's start (uporabnik 31. 12. 2026, #2406): the same in the free and the full game, only on the eight free tracks (Kariera.ZACETNE,
// Chapman's Peak first), for every kind of event: circuits, open roads, the rally road, the truck depot; the paid tracks later on the same path.
// The older careers: what was open or won stays so.
'use strict';
const { loadCore } = require('./lib/core.js');
const C = loadCore();
const K = require('../js/kariera.js'), M = require('../js/kariera-mesta.js');

let n = 0, bad = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const byId = new Map(C.TRACKS.map(d => [d.id, d])), P = K.pot(C.TRACKS, C.CATS), D = M.depo(C.TRACKS), F = K.ZACETNE;
const ev = (id) => P.vse.concat(P.krog.vse, P.cesta.vse).find(x => x.id === id), J = JSON.stringify;
const view = (c) => K.view(c, P, C.CATS.map(x => x.id)), karta = (v, kat, id) => v[kat].dogodki.find(e => e.id === id);

/* ---- what a new career starts with ---- */
check('eight free tracks, all in the game, none frozen, Chapman\'s Peak first', F.length === 8 && new Set(F).size === 8 && F[0] === 'chapman' && F.every(id => byId.has(id) && !byId.get(id).test && !byId.get(id).pending));
const s1 = P.stopnje[0].dogodki.map(ev);
check('stage 1: only free tracks', s1.length === 7 && s1.every(K.brezplacen), s1.map(x => x.id + '[' + x.tracks + ']').join(' '));
check('the very first event: a race on Chapman\'s Peak', s1[0].id === 'e1-dirka-chapman' && s1[0].kind === 'dirka' && s1[0].tracks.join() === 'chapman');
check('stage 1 has a race, a circuit cup, a time trial, a road cup and a duel', ['e1-dirka-', 'z-krog', 'e1-kronometer-', 'z-cesta', 'e1-dvoboj-'].every((id, i) => s1[i].id.startsWith(id)) && s1[1].vrsta === 'krog' && s1[3].vrsta === 'cesta');
check('stage 1\'s rally road: Tapini (gravel)', byId.get('tapini').surf.some(x => x[2] === 'makadam') && s1.some(x => x.tracks.join() === 'tapini'));
{
  const c = K.novo({ on: true }), v = view(c), krog = v.krog.dogodki, cesta = v.cesta.dogodki, dv = M.depoView(c, D, P);
  const prosti = (L) => L.filter(e => e.stanje !== 'zaklenjen');
  check('a new career, every place: nothing open is on a paid track', prosti(krog).concat(prosti(cesta), dv.dirke.filter(x => x.stanje !== 'zaklenjen')).every(K.brezplacen)
    && prosti(krog).map(e => e.id).join() === 'k-dirka-monaco' && prosti(cesta).map(e => e.id).join() === 'o-dirka-chapman', J([prosti(krog).map(e => e.id), prosti(cesta).map(e => e.id)]));
  const pet = (L) => L.slice(0, 5).every(x => x.kind !== 'pokal' && K.brezplacen(x)) && L[5].kind === 'pokal' && K.brezplacen(L[5]);
  check('CIRCUIT, OPEN ROADS and the depot start with five races and time trials on the free tracks, then the start cup, also free', [krog, cesta, dv.dirke].every(pet) && dv.dirke[0].stanje === 'odprt', J([krog, cesta, dv.dirke].map(L => L.slice(0, 6).map(x => x.id))));
  const vseZac = new Set(s1.concat(krog.slice(0, 7), cesta.slice(0, 6)).flatMap(x => x.tracks));
  check('all eight at the start', F.every(id => vseZac.has(id)), [...vseZac].join());
}
check('every track of the full game is still on the way', C.TRACKS.filter(K.prava).every(d => P.vse.some(x => x.tracks.includes(d.id))));
check('a free event: all its tracks free; none or no event: not', K.brezplacen({ tracks: ['spa', 'monaco'] }) && !K.brezplacen({ tracks: ['spa', 'kildare'] }) && !K.brezplacen({ tracks: [] }) && !K.brezplacen(null));
{ // stage 2 with stage 1's stars alone (a third place in each): the full game goes on, the free one has something to do until then
  let c = K.novo({ on: true }); for (const x of s1) c = K.poPokalu(c, x.id, x.kind === 'dvoboj' ? 1 : 2, P).career;
  check('stage 1 won opens stage 2, with the paid tracks; the same save goes on', K.odprta(c.pot, P) >= 2 && K.stanje(c.pot, ev('s1-krog'), P).stanje === 'odprt' && J(K.migrate(Object.assign({}, c, { v: 2 })).pot) === J(K.prevedi(JSON.parse(J(c.pot)))), K.odprta(c.pot, P) + '');
}
check('a list without the free tracks: the path as before, no start cups', (() => { const Q = K.pot(C.TRACKS.filter(d => d.id !== 'koror'), C.CATS); return !!Q.vse.find(x => x.id === 's1-krog' && x.stopnja === 1) && !Q.krog.pokali.some(c => c.start) && !Q.cesta.pokali.some(c => c.need && c.need[0] === 'o-start'); })());

/* ---- the older careers ---- */
{
  const star = (pokali, stopnja = 1) => { const c = K.migrate({ v: 2, on: true, money: 5, pot: { stopnja, pokali, cilji: {}, prve: [], km: {} } }); c.pot = K.zamenjane(c.pot, P); return c; };
  const c = star({ 'e1-dirka-silkeborg': 1, 's1-krog': 2, 'k-asia': 3 });
  check('stars of stage 1\'s old races count at the new ones, the cups\' stay', c.pot.pokali['e1-dirka-chapman'] === 1 && K.stanje(c.pot, ev('s1-krog'), P).best === 2 && c.money === 5);
  check('what was open stays open: stage 1\'s old cups, the continents\' cups', ['s1-krog', 's1-cesta', 'k-asia', 'k-america', 'k-europe', 'k-electric', 'o-europe', 'o-asia', 'o-africa', 'o-america', 'o-oceania'].every(id => K.stanje(c.pot, ev(id), P).stanje !== 'zaklenjen'));
  const v = view(c); check('and the view says so (START, no »0/1 pokalov«)', karta(v, 'krog', 'k-europe').gumb.tip === 'start' && karta(v, 'cesta', 'o-asia').gumb.tip === 'start' && karta(v, 'krog', 'k-world').gumb.text === 'ZAKLENJENO · 1/3 pokalov', karta(v, 'krog', 'k-world').gumb.text);
  check('a stage above 1 stays open too', K.odprta(star({ 's1-krog': 1 }, 3).pot, P) === 3);
  const again = K.migrate(Object.assign(JSON.parse(J(c)), { v: 2 })); check('saved and loaded again: the same', J(again.pot) === J(c.pot) && again.pot.staro === true);
  const prazna = star({}); check('an older career with nothing driven: the new start', !prazna.pot.staro && K.stanje(prazna.pot, ev('k-asia'), P).stanje === 'zaklenjen' && K.stanje(prazna.pot, ev('s1-krog'), P).stanje === 'zaklenjen');
  const vTeku = K.migrate({ v: 2, on: true, races: 1, pot: { stopnja: 1, pokali: {}, cilji: {}, prve: [], km: {} } });
  check('an older career with a cup\'s first round alone driven (no star yet): its cup stays open', vTeku.pot.staro === true && K.stanje(vTeku.pot, ev('k-asia'), P).stanje !== 'zaklenjen');
  let nova = K.novo({ on: true }); nova = K.poPokalu(nova, 'z-krog', 1, P).career; nova = K.migrate(Object.assign(JSON.parse(J(nova)), { v: 2 }));
  check('a new career driven and loaded: not taken for an older one', !nova.pot.staro && K.stanje(nova.pot, ev('k-asia'), P).stanje === 'zaklenjen');
  const kz = (id, L) => { const r = K.krogiZdaj(L.map(track => ({ track })), ev(id), C.TRACKS); return r && r.map(x => x.track).join(); };
  check('a class cup under way on its old tracks starts over; one driven to its end is over', kz('r-mali', ['kildare', 'ujarras']) === '' && kz('r-mali', ['kildare', 'ujarras', 'chapman']) === null && kz('r-dirkalni', ['hiva']) === '' && kz('s1-krog', ['kildare', 'aguascalientes']) === 'kildare,aguascalientes');
  // the depot: the three replaced races' places count at the new ones, a better one pays the difference alone
  const td = star({ 'td-1-aguascalientes': 2, 'td-2-silkeborg': 1 }), dv = M.depoView(td, D, P);
  const naj = (id) => dv.dirke.find(x => x.id === id);
  check('the depot\'s old stars count at the new races, the next one open', dv.zvezdice === 5 && naj('td-1-monaco').best === 2 && naj(D.stare[2]).stanje === 'odprt' && naj(D.stare[3]).stanje === 'zaklenjen', dv.zvezdice + '');
  const r = M.poDepoju(td, D.dirke[0].id, 1, D, P), w = M.poDepoju(td, D.dirke[0].id, 3, D, P);
  check('a better place there: the difference; a worse one: nothing', r.nagrade.length === 1 && r.nagrade[0].amount === dv.dirke[0].kovanci[2] - dv.dirke[0].kovanci[1] && !w.nagrade.length && w.zvezdice.zdaj === 2, J([r.nagrade, w.zvezdice]));
}
console.log(`\n${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
