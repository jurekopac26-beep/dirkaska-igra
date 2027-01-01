// The two editions, free and full (js/menu-data.js MENU.PROSTE, #2406 point E): the free one's list, the career's path in both
// Run: node tests/razlicica.test.js
// @run 2 s
// @run with ^js/(menu-data|kariera)\.js$
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { loadCore } = require('./lib/core.js');
const C = loadCore(), K = require('../js/kariera.js');
let bad = 0; const check = (n, ok, more) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || more == null ? '' : ' · ' + more)); if (!ok) bad++; };

const store = {}, box = { localStorage: { getItem: (k) => k in store ? store[k] : null, setItem: (k, v) => { store[k] = String(v); } } }; box.window = box;
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '../js/menu-data.js'), 'utf8'), box);
const M = box.MENU, F = Array.from(M.PROSTE), def = (id) => C.TRACKS.find(d => d.id === id);

check('eight free tracks, Chapman\'s Peak first', F.length === 8 && new Set(F).size === 8 && F.includes('mapileng') && F[0] === 'chapman', F.join());
check('exactly the eight the user chose', F.join() === 'chapman,monaco,pikes,zurich,koror,tapini,spa,mapileng', F.join());
check('every free track is a real one of the menu', F.every(id => def(id) && !def(id).variantOf && !def(id).hidden && !M.stanje(def(id))), F.filter(id => !def(id) || M.stanje(def(id))).join());
check('nothing kept: the full edition; free only when chosen', M.razlicica() === 'full' && ((store[M.RAZ_KEY] = 'x'), M.razlicica() === 'full') && ((store[M.RAZ_KEY] = 'free'), M.razlicica() === 'free'));
const free = C.TRACKS.filter(d => M.vRazlicici(d, 'free'));
check('the free list: the eight and their variants', free.filter(d => !d.variantOf).length === 8 && free.every(d => F.includes(d.variantOf || d.id)));
check('free: every other track of the menu is locked, none of the free ones and none of the hidden', C.TRACKS.every(d => M.zaklenjena(d) === (!d.hidden && !free.includes(d))) && M.zaklenjena(def('pikesg')) === false && !M.zaklenjena(null));
store[M.RAZ_KEY] = 'full'; check('full: nothing is locked', !C.TRACKS.some(d => M.zaklenjena(d))); store[M.RAZ_KEY] = 'free';
check('the full list: every track', C.TRACKS.every(d => M.vRazlicici(d, 'full')));
{ // the order wherever a track is chosen (the user, 31. 12. 2026): the free ones first, then the others, each part as it was; in both editions
  const ids = (L) => L.map(d => d.id).join(), is = (d) => F.includes(d.variantOf || d.id);
  for (const r of ['full', 'free']) { store[M.RAZ_KEY] = r; for (const L of [C.TRACKS, C.TRACKS.slice().reverse()])
    check(r + ': the free tracks first, then the others, each part in the order it had', ids(L.slice().sort(M.prosteNaprej)) === ids(L.filter(is).concat(L.filter(d => !is(d)))) && L.some(is) && !L.every(is)); }
}
check('the choice is not in a copy of the saved game', !M.RAZ_KEY.startsWith('tdgp-'));

// the career: one path in both editions, the free one's events with a paid track locked (x.polna)
store[M.RAZ_KEY] = 'free';
const J = JSON.stringify, D = require('../js/kariera-mesta.js'), CATS = C.CATS.map(c => c.id), zap = M.zaklenjena;
const full = K.pot(C.TRACKS, C.CATS), free1 = K.pot(C.TRACKS, C.CATS, null, { zaprta: zap }), dF = D.depo(C.TRACKS), d1 = D.depo(C.TRACKS, zap);
const prosta = (x) => x.tracks.every(id => F.includes(((C.TRACKS.find(d => d.id === id) || {}).variantOf) || id));   // (Pikes Peak's gravel goes with it)
const vse = (P, d) => P.vse.concat(P.krog.vse, P.cesta.vse, d.dirke), brez = (o) => J(o, (k, v) => k === 'polna' ? undefined : v);
check('the same path in both: events, tracks, order, prizes', brez(free1) === J(full) && brez(d1) === J(dF));
const B = K.BREZPLACNO, po = (P) => (id) => vse(P, { dirke: [] }).find(x => x.id === id);
check('free: seven events, every other one (the depot\'s all) waits for the full edition; in the full one none', B.length === 7 && vse(free1, d1).every(x => !!x.polna === !B.includes(x.id)) && !vse(full, dF).some(x => x.polna));
check('the seven: the first three of CIRCUIT and of OPEN ROADS in their order, RALLY\'s first; all on free tracks', J(B) === J(free1.krog.red.slice(0, 3).concat(free1.cesta.red.slice(0, 3), 'e1-kronometer-tapini')) && B.map(po(free1)).every(x => x && prosta(x)) && po(free1)(B[6]).stopnja === 1, B.join());
check('the career\'s own free tracks are the menu\'s, the same first one', J([...K.ZACETNE].sort()) === J([...F].sort()) && K.ZACETNE[0] === F[0], K.ZACETNE.join());
const odprti = (car, P, d) => vse(P, { dirke: [] }).filter(x => K.stanje(car.pot, x, P, CATS).stanje !== 'zaklenjen').concat(D.depoView(car, d, P).dirke.filter(x => x.stanje !== 'zaklenjen')).map(x => x.id).join();
const nova = K.novo({ on: true, money: 0, cars: [], upg: {}, earned: 0, races: 0, wins: 0 });
{ const o1 = odprti(nova, free1, d1).split(','), oF = odprti(nova, full, dF).split(',');
  check('a new career: what is open in the free game is open in the full one, and that is more', o1.length > 0 && o1.every(id => B.includes(id) && oF.includes(id)) && oF.length > o1.length, o1 + ' | ' + oF); }
{ // the free game played to its end, every event won that opens; then the same save in the full one
  let car = JSON.parse(J(nova)); const won = [];
  for (let more = true; more;) { more = false; for (const id of odprti(car, free1, d1).split(',')) if (id && !car.pot.pokali[id]) { car = id.startsWith('td-') ? D.poDepoju(car, id, 1, d1, free1).career : K.poPokalu(car, id, 1, free1).career; won.push(id); more = true; } }
  check('free: the seven can all be reached with their own stars only, nothing else opens', J([...won].sort()) === J([...B].sort()), 'won ' + won.join());
  const v = K.view(car, free1, CATS), w = K.view(car, full, CATS), kE = v.krog.dogodki.find(e => e.id === 'k-europe'), kF = w.krog.dogodki.find(e => e.id === 'k-europe');
  check('free: a cup of paid tracks says why it is locked', kE.stanje === 'zaklenjen' && kE.polna && kE.gumb.en === 'FULL VERSION' && !kE.odklep, J(kE.gumb));
  check('bought on the way: the same save goes on, its stars kept, more events open', !kF.polna && kF.gumb.en !== 'FULL VERSION' && v.krog.zvezdice.done === w.krog.zvezdice.done && won.every(id => id.startsWith('td-') || K.stanje(car.pot, vse(full, dF).find(x => x.id === id), full, CATS).best === 1)
    && odprti(car, full, dF).split(',').length > won.length && J(K.migrate(JSON.parse(J(car))).pot.pokali) === J(K.prevedi(JSON.parse(J(car.pot))).pokali));
  check('and back: a paid event\'s place is kept, only locked', (() => { const c = K.poPokalu(car, 'k-europe', 1, full).career, s = K.stanje(c.pot, free1.krog.vse.find(x => x.id === 'k-europe'), free1, CATS); return s.stanje === 'zaklenjen' && s.best === 1; })());
}
console.log(bad ? bad + ' failed' : 'razlicica: ok'); process.exit(bad ? 1 : 0);
