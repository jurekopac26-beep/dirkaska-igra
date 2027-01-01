// The career can be finished: playing only what the map shows (RALLY, STREET RACE, CIRCUIT, OPEN ROADS, TRUCK DEPOT), every event opens, with
// three stars and with the least a player needs; the stages open by the stars of all the places together (uporabnik 1. 1. 2027)
// Run: node tests/kariera-dosegljivo.test.js
// @run 3 s
// @run with ^js/(kariera|kariera-mesta|kariera-atlas-svet|menu-data)\.js$|^js/tracks/
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const { loadCore } = require('./lib/core.js');
const C = loadCore(), K = require('../js/kariera.js'), M = require('../js/kariera-mesta.js');
let bad = 0; const check = (n, ok, more) => { console.log((ok ? 'ok   ' : 'FAIL ') + n + (ok || more == null ? '' : ' · ' + more)); if (!ok) bad++; };

const sb = { Math, console }; sb.window = sb; sb.self = sb; vm.createContext(sb);
for (const f of ['vendor/three.r128.min.js', 'kariera-atlas-elementi.js', 'kariera-atlas-svet.js']) vm.runInContext(fs.readFileSync(path.join(__dirname, '../js', f), 'utf8'), sb, { filename: f });
const S = sb.AtlasSvet, CATS = C.CATS.map(c => c.id), D = M.depo(C.TRACKS), P = K.pot(C.TRACKS, C.CATS, null, { depo: (pot) => M.depoZvezdice(pot.pokali, D) });
const viden = (x) => ['rally', 'street'].includes(S.kategorija(x, C.TRACKS));   // (a stage's event is on the map only under these two capsules)
const naMapi = P.vse.filter(viden), nova = () => K.novo({ on: true, money: 0, cars: [], upg: {}, earned: 0, races: 0, wins: 0 });
const mesta = [['RALLY', naMapi.filter(x => S.kategorija(x, C.TRACKS) === 'rally')], ['STREET RACE', naMapi.filter(x => S.kategorija(x, C.TRACKS) === 'street')], ['CIRCUIT', P.krog.vse], ['OPEN ROADS', P.cesta.vse], ['TRUCK DEPOT', D.dirke]];
for (const [n, L] of mesta) check(n + ' has events', L.length > 0);

// every event of the map that is open and not yet raced is raced to the place `p`, until nothing new opens; returns what never opened
function igraj(p, izberi) {
  let car = nova(); const odigrani = new Set();
  for (let more = true; more;) {
    more = false; const dv = new Map(M.depoView(car, D, P).dirke.map(x => [x.id, x]));
    for (const [n, L] of mesta) for (const x of L) {
      if (odigrani.has(x.id) || izberi && !izberi(n)) continue;
      if ((n === 'TRUCK DEPOT' ? dv.get(x.id) : K.stanje(car.pot, x, P, CATS)).stanje === 'zaklenjen') continue;
      car = (n === 'TRUCK DEPOT' ? M.poDepoju(car, x.id, p(x), D, P) : K.poPokalu(car, x.id, p(x), P)).career; odigrani.add(x.id); more = true;
    }
  }
  return { car, ostalo: mesta.map(([n, L]) => [n, L.filter(x => !odigrani.has(x.id)).map(x => x.id)]) };
}
const zmaga = igraj(() => 1);
for (const [n, o] of zmaga.ostalo) check(n + ': every event is reached, each one before it won', !o.length, o.join());
check('the whole career won: every stage open', K.odprta(zmaga.car.pot, P) === K.STOPNJE.length);
for (const [n, o] of igraj(() => 2).ostalo) check(n + ': every event is reached with second places too', !o.length, o.join());

// the stages open by all the places' stars: with the path's own alone the map's stage events would stay shut
{ const v = K.view(zmaga.car, P, CATS), d = M.depoView(zmaga.car, D, P), s = K.stevec(v, d, viden);
  check('the map\'s counter is what the stages open by', s.zvezdice === v.napredek.done && s.max - s.zvezdice === 1, JSON.stringify([s, v.napredek.done]));   // (the one left: SCHOOL's)
}
console.log(bad ? bad + ' failed' : 'kariera-dosegljivo: ok'); process.exit(bad ? 1 : 0);
