// Kariera Atlas: TRUCK DEPOT and AIRFIELD (js/kariera-mesta.js, docs/kariera-atlas.md): the depot's 6 races on real circuits, its 18 stars
// and money as the career's single races, a race open when the one before has a star; the filming's % in frame → stars, 0 %: no pay and no
// stars (4 B), a better filming pays the difference, the plane's stars by the decision ('svoje', 5. 12.).
'use strict';
const { loadCore } = require('./lib/core.js');
const C = loadCore();
const K = require('../js/kariera.js');
const M = require('../js/kariera-mesta.js');

let n = 0, bad = 0;
const check = (name, ok, detail) => { n++; if (!ok) bad++; console.log(`${ok ? 'OK  ' : 'FAIL'} ${name}${detail ? ' — ' + detail : ''}`); };
const byId = new Map(C.TRACKS.map(d => [d.id, d]));
const P = K.pot(C.TRACKS, C.CATS), D = M.depo(C.TRACKS);

/* ---- TRUCK DEPOT ---- */
check('6 races, 18 stars', D.dirke.length === 6 && D.max === 18, D.dirke.length + '/' + D.max);
const tr = D.dirke.map(x => x.tracks[0]);
check('6 different real circuits, none a test, pending, ice or legend track', new Set(tr).size === 6 && tr.every(id => { const d = byId.get(id); return d && !d.test && !d.pending && !d.ice && K.vrsta(d) === 'krog' && !K.LEGENDE.includes(id); }), tr.join(', '));
check('shortest first (by the stage)', D.dirke.every((x, i) => !i || x.stopnja >= D.dirke[i - 1].stopnja));
check('the trucks race (class ' + M.DEPO_CAT + ')', D.dirke.every(x => x.cat === M.DEPO_CAT && C.CATS.some(c => c.id === x.cat)));
check('the names are places only (no comma)', D.dirke.every(x => !x.name.includes(',') && !x.en.name.includes(',')));
let car = K.novo({ on: true, money: 0 });
let v = M.depoView(car, D, P);
check('new: 0/18, the first race open, the rest locked', v.zvezdice === 0 && v.dirke[0].stanje === 'odprt' && v.dirke.slice(1).every(x => x.stanje === 'zaklenjen'));
let r = M.poDepoju(car, D.dirke[0].id, 2, D, P);
check('2nd: ★★ and the money of 2 ★', r.zvezdice.zdaj === 2 && r.nagrade.length === 1 && r.nagrade[0].amount === v.dirke[0].kovanci[1], JSON.stringify(r.nagrade));
check('the career not changed in place', !Object.keys(car.pot.pokali).length);
car = r.career;
r = M.poDepoju(car, D.dirke[0].id, 1, D, P);
check('then 1st: the difference to 3 ★', r.zvezdice.zdaj === 3 && r.nagrade[0].amount === v.dirke[0].kovanci[2] - v.dirke[0].kovanci[1]);
car = r.career;
r = M.poDepoju(car, D.dirke[0].id, 5, D, P);
check('a worse place later: nothing', r.zvezdice.zdaj === 3 && !r.nagrade.length && r.career.pot.pokali[D.dirke[0].id] === 1);
v = M.depoView(car, D, P);
check('3/18, the second race open', v.zvezdice === 3 && v.dirke[1].stanje === 'odprt' && v.dirke[2].stanje === 'zaklenjen');
check('the path\'s 132 stars do not change (the depot\'s are its own)', K.view(car, P, []).atlas.max === P.max);
check('an unknown race or no place: nothing', !M.poDepoju(car, 'td-x', 1, D, P).nagrade.length && !M.poDepoju(car, D.dirke[1].id, 0, D, P).nagrade.length);

/* ---- AIRFIELD ---- */
check('two cards: helicopter (hovers), plane (does not)', M.LETALA.map(l => l.id + ':' + l.lebdi).join() === 'heli:true,letalo:false');
const oc = (p) => M.ocena(p).zvezdice;
check('the stars by the % in frame (' + M.KADER.join('/') + ')', oc(0) === 0 && oc(44) === 0 && oc(45) === 1 && oc(65) === 2 && oc(87) === 3 && oc(100) === 3);
check('0 %: the TV does not buy it', !M.ocena(0).kupljeno && M.ocena(1).kupljeno);
const s = M.stevec(); for (let i = 0; i < 100; i++) s.dodaj(0.05, i < 87); s.dodaj(5, false);
check('the counter: 87 % (a jump of 5 s not counted)', s.odstotek === 87, s.odstotek);
check('the frame: the centre in, the edge and behind the camera out', M.vKadru({ x: 0, y: 0 }) && !M.vKadru({ x: 0.9, y: 0 }) && !M.vKadru(null));
let c2 = K.novo({ on: true });
r = M.poSnemanju(c2, 'heli', 0, P);
check('0 %: no pay, no stars', !r.nagrade.length && r.zvezdice.zdaj === 0 && !Object.keys(r.career.pot.pokali).length);
r = M.poSnemanju(c2, 'heli', 70, P); c2 = r.career;
check('70 %: ★★ and pay', r.zvezdice.zdaj === 2 && r.nagrade.length === 1 && r.nagrade[0].amount > 0);
r = M.poSnemanju(c2, 'letalo', 90, P);
check('the plane (\'' + M.ODLOCITVE.letalo + '\'): ' + (M.ODLOCITVE.letalo === 'skupne' ? 'the same 3 ★, the difference paid' : 'its own 3 ★'),
  M.ODLOCITVE.letalo === 'skupne' ? r.zvezdice.prej === 2 && r.zvezdice.zdaj === 3 : r.zvezdice.prej === 0 && r.zvezdice.zdaj === 3);
const lv = M.letalisceView(r.career);
check('the view: ' + lv.zvezdice + '/' + lv.max, lv.zvezdice === (M.ODLOCITVE.letalo === 'skupne' ? 3 : 5) && lv.max === (M.ODLOCITVE.letalo === 'skupne' ? 3 : 6) && lv.letala.length === 2);

console.log(`\n${n - bad}/${n} OK`);
if (bad) process.exit(1);
