'use strict';
// The career's stars step by step (1. 1. 2027, P3c and P3d): in CIRCUIT, OPEN ROADS and the truck depot five short races and time trials, then the start
// cup; an event opens with the stars of its place in the list (+1 in the first third, +2 in the middle one, +3 in the last). Never stuck, older careers kept.
//   node tests/kariera-zvezdice.test.js
const { loadCore } = require('./lib/core.js');
const C = loadCore(), K = require('../js/kariera.js'), M = require('../js/kariera-mesta.js');
let n = 0, bad = 0; const check = (name, ok, why = '') => { n++; if (!ok) bad++; console.log((ok ? 'OK  ' : 'FAIL ') + name + (ok || !why ? '' : ' — ' + why)); };
const P = K.pot(C.TRACKS, C.CATS), D = M.depo(C.TRACKS), cats = C.CATS.map(c => c.id), J = JSON.stringify;
const KRAJI = {
  CIRCUIT: { L: P.krog.vse, glej: (c) => K.view(c, P, cats).krog.dogodki, zvezdic: (c) => K.view(c, P, cats).krog.zvezdice.done, vozi: (c, id, m) => K.poPokalu(c, id, m, P).career },
  'OPEN ROADS': { L: P.cesta.vse, glej: (c) => K.view(c, P, cats).cesta.dogodki, zvezdic: (c) => K.view(c, P, cats).cesta.zvezdice.done, vozi: (c, id, m) => K.poPokalu(c, id, m, P).career },
  'TRUCK DEPOT': { L: D.dirke, glej: (c) => M.depoView(c, D, P).dirke, zvezdic: (c) => M.depoView(c, D, P).zvezdice, vozi: (c, id, m) => M.poDepoju(c, id, m, D, P).career },
};
const prosti = (L) => L.filter(x => x.stanje !== 'zaklenjen');
// the last place that still gives z stars (or the winner's, if the event has no such)
const mestoZa = (x, z) => { for (let m = 22; m > 1; m--) if (K.zvezdice(x, m) >= z) return m; return 1; };

check('the steps: +1 in the first third, +2 in the middle one, +3 in the last', J(K.lestvica(9)) === J([0, 1, 2, 4, 6, 8, 11, 14, 17]) || K.lestvica(9).every((p, i, L) => !i || p - L[i - 1] === (i < 3 ? 1 : i < 6 ? 2 : 3)), J(K.lestvica(9)));
for (const ime in KRAJI) {
  const { L, glej, zvezdic, vozi } = KRAJI[ime], nova = () => K.novo({ on: true, money: 0 }), v = glej(nova());
  const red = v.map(x => L.find(y => y.id === x.id)), prag = red.map(x => x.prag || 0);
  // 1. the order
  check(ime + ': five races and time trials in turn, then the start cup, all on the free tracks', red.slice(0, 5).map(x => x.kind).join() === 'dirka,kronometer,dirka,kronometer,dirka' && red[5].kind === 'pokal' && red.slice(0, 6).every(K.brezplacen), red.slice(0, 6).map(x => x.id).join());
  check(ime + ': the first one open at once, then »1 more«, »2 more«, »3 more« …', v[0].stanje === 'odprt' && v.slice(1, 6).every((x, i) => x.stanje === 'zaklenjen' && (x.manjka || (x.odklep && x.odklep.of) || x.prag) === prag[i + 1]) && prag.slice(0, 4).join() === '0,1,2,3', J(prag.slice(0, 8)));
  const koraki = prag.slice(1).map((p, i) => p - prag[i]);
  check(ime + ': the steps never fall, 1 to 3 stars each', koraki.every((k, i) => k >= 1 && k <= 3 && (!i || k >= koraki[i - 1])), koraki.join());
  // 2. the stars that are there to be had from what is open already are always enough for the next event
  let max = 0; const premalo = []; for (const x of red) { if ((x.prag || 0) > max) premalo.push(x.id + ' ' + x.prag + '/' + max); max += K.zvezdice(x, 1); }
  check(ime + ': each event\'s stars can be had from the events before it', !premalo.length, premalo.join(' '));
  check(ime + ': the last one asks for at most two thirds of all the stars', prag[prag.length - 1] <= max * 2 / 3, prag[prag.length - 1] + '/' + max);
  console.log('     ' + ime + ': ' + red.length + ' events, ' + max + ' stars, the last at ' + prag[prag.length - 1] + ', the winner\'s coins ' + red.reduce((a, x) => a + K.kovanci(x, P).slice(-1)[0], 0));
  // 3. from the start to the end by the player's strength: a third-rate driver (1 star a race) reaches the cup, and repeating with a better place (one star more) goes on
  for (const [kdo, z0] of [['one star an event', 1], ['two', 2], ['all', 9]]) {
    let c = nova(), krogov = 0, doPokala = 0, ponovitev = 0;
    for (let z = z0; z <= 10; z++) for (let gre = true; gre;) { gre = false; for (const x of prosti(glej(c))) { const e = L.find(y => y.id === x.id), m = mestoZa(e, Math.min(z, K.zvezdice(e, 1)));
      if (x.zvezdice >= K.zvezdice(e, m)) continue; if (x.zvezdice) ponovitev++; c = vozi(c, x.id, m); krogov++; gre = true; if (x.id === red[5].id && !doPokala) doPokala = krogov;
      break; } }   // (the first open one with something to win, as the player goes down the list)
    const vse = glej(c); check(ime + ', ' + kdo + ' to begin with, better when repeated: every event opens and is driven', vse.every(x => x.stanje !== 'zaklenjen' && x.zvezdice > 0), vse.filter(x => x.stanje === 'zaklenjen').map(x => x.id).join());
    check(ime + ', ' + kdo + ': the start cup after the five, none of them repeated', doPokala === 6 || (ime === 'TRUCK DEPOT' && z0 === 1 && doPokala > 6), doPokala + '');
    if (z0 === 1) console.log('     ' + ime + ', from one star up: ' + krogov + ' drives, ' + ponovitev + ' of them repeated');
  }
  // 4. always something to do: at no point is everything open won in full while an event still waits for stars
  { let c = nova(), zastal = ''; for (let i = 0; i < 200; i++) { const V = glej(c), x = prosti(V).find(y => y.zvezdice < K.zvezdice(L.find(e => e.id === y.id), 1)); if (!x) { if (V.some(y => y.stanje === 'zaklenjen')) zastal = zvezdic(c) + ' stars'; break; } c = vozi(c, x.id, 1); }
    check(ime + ': never stuck', !zastal, zastal); }
  // 5. the number on a locked card falls with each star
  { const pred = glej(nova())[5].manjka, po = glej(vozi(nova(), red[0].id, 1))[5].manjka;
    check(ime + ': the cup\'s »more stars« falls by those won', pred === prag[5] && po === prag[5] - 3, J([pred, po])); }
}
{ // the older careers: what was open stays open, the places, the money as they were
  const star = (pokali) => K.migrate({ v: 2, on: true, money: 777, races: 4, pot: { stopnja: 1, pokali, cilji: {}, prve: [], km: {}, zac: 1 } });
  const c = star({ 'k-start': 3, 'o-start': 2 }), k = KRAJI.CIRCUIT.glej(c), o = KRAJI['OPEN ROADS'].glej(c), ima = (L, id) => L.find(x => x.id === id);
  check('an older career: the start cups with their places, the cups of the continents open after them', ima(k, 'k-start').best === 3 && ima(o, 'o-start').best === 2 && ima(o, 'o-europe').stanje !== 'zaklenjen' && c.money === 777);
  check('an older career: saved and loaded again the same', J(K.migrate(JSON.parse(J(Object.assign({ v: 2 }, c))))) === J(c));
}
console.log(`\n${n - bad}/${n} OK`);
process.exit(bad ? 1 : 0);
