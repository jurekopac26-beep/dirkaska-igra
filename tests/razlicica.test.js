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
check('the choice is not in a copy of the saved game', !M.RAZ_KEY.startsWith('tdgp-'));

const J = JSON.stringify, base = K.pot(C.TRACKS, C.CATS);
const pot = { full: K.pot(C.TRACKS, C.CATS, null, { zacetek: M.KARIERA_ZACETEK.full }), free: K.pot(free, C.CATS, null, { zacetek: M.KARIERA_ZACETEK.free }) };
for (const r of ['free', 'full']) {
  const P = pot[r], s = P.cesta.pokali[0], ok = F.filter(id => id !== 'tapini');
  check(r + ': the career\'s first cup is the Start Cup of the free tracks (Tapini only against the clock)', s.id === 'o-start' && s.tracks.join() === ok.join() && !s.need, s.tracks.join());
  check(r + ': the ids are all different', new Set(P.vse.concat(P.krog.vse, P.cesta.vse).map(x => x.id)).size === P.vse.length + P.krog.vse.length + P.cesta.vse.length);
  // everything can be opened: the first places won over and over, until no more opens
  for (const k of ['krog', 'cesta']) {
    let car = K.novo({ on: true, money: 0, cars: [], upg: {}, earned: 0, races: 0, wins: 0 }); const L = P[k].vse, st = (e) => K.stanje(car.pot, e, P, C.CATS.map(c => c.id)).stanje;
    for (let i = 0, n = -1; n !== i && i < 200; ) { n = i; for (const e of L) if (!car.pot.pokali[e.id] && st(e) !== 'zaklenjen') { car.pot.pokali[e.id] = 1; car.pot.krogZv = 999; i++; } }
    const zap = L.filter(e => !car.pot.pokali[e.id]).map(e => e.id);
    check(r + ': nothing in ' + k + ' stays locked', L.length > 0 && !zap.length, zap.join());
  }
  check(r + ': no cup without a track', P.vse.concat(P.krog.vse, P.cesta.vse).every(x => x.tracks.length));
}
check('free: only the free tracks', pot.free.vse.concat(pot.free.krog.vse, pot.free.cesta.vse).every(x => x.tracks.every(id => free.some(d => d.id === id))));
const brez = (P) => J([P.vse, P.krog, P.cesta.vse.filter(x => x.id !== 'o-start')]);
check('full: the rest of the path as it was', brez(pot.full) === brez(base) && !base.cesta.pokali.some(c => c.id === 'o-start'));
console.log(bad ? bad + ' failed' : 'razlicica: ok'); process.exit(bad ? 1 : 0);
