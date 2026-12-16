// Kariera Atlas: TRUCK DEPOT (js/kariera-mesta.js, docs/kariera-atlas.md): the depot's 6 races on real circuits, its 18 stars
// and money as the career's single races, a race open when the one before has a star. (AIRFIELD: taken off the map, 16. 12.)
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

/* ---- the hook to the map (#1573 on #1572): the scripts after the map's, the depot capsule's action, the bridge's views ---- */
{
  const fs = require('fs'), path = require('path');
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), at = (f) => html.indexOf('<script src="js/' + f + '"></script>');
  check('index.html: the rules, the windows, the hook after the map', at('kariera-atlas-zemljevid.js') >= 0 && at('kariera.js') < at('kariera-mesta.js') && at('kariera-atlas-zemljevid.js') < at('kariera-mesta-priklop.js') && at('kariera-mesta-ui.js') < at('kariera-mesta-priklop.js') && html.includes('href="css/kariera-mesta.css"'));
  check('index.html: the places drawn by the map (AtlasSvet), not twice', at('kariera-mesta-svet.js') < 0);
  const acts = {}, wins = [];
  global.window = { KarieraMesta: Object.assign({}, M, { ui: { depo: (root, o) => (wins.push(['depo', o]), { close() {} }) } }), MenuAtlas: { on: (id, fn) => { acts[id] = fn; } }, Lang: { cur: 'sl' } };
  delete require.cache[require.resolve('../js/kariera-mesta-priklop.js')]; require('../js/kariera-mesta-priklop.js');
  const view = { mesta: { depo: M.depoView({}, D, P), start: () => false } };
  acts.truck && acts.truck({ root: null, view, close() {} });
  check('the capsule TRUCK DEPOT opens its window (no AIRFIELD on the map: no action for it)', wins.length === 1 && wins[0][0] === 'depo' && wins[0][1].view.max === 18 && wins[0][1].sl === true && !acts.airfield && !M.letalisceView && !M.poSnemanju);
  check('a depot race the bridge does not start (locked, a championship on): the window stays', wins[0][1].start('td-1') === false);
  const asked = []; view.mesta.start = (id) => (asked.push(id), true);
  check('a depot race started: the window told, the bridge asked for that race', wins[0][1].start('td-2') === true && asked.join() === 'td-2');
  view.mesta.start = () => false;
  acts.truck({ root: null, view: {}, close() {} });
  check('no views (outside the career): no window', wins.length === 1);
  // the map in the menu's shadow root: the windows' styles linked into it once (the page's link does not reach it)
  const put = [], sr = { firstChild: 1, querySelector: (q) => (put.length ? {} : null), insertBefore: (l) => put.push(l) };
  global.document = { createElement: () => ({}) };
  acts.truck({ root: { getRootNode: () => sr }, view, close() {} }); acts.truck({ root: { getRootNode: () => sr }, view, close() {} });
  check('the shadow root: css/kariera-mesta.css linked once', put.length === 1 && put[0].href === 'css/kariera-mesta.css' && put[0].rel === 'stylesheet');
  delete global.document;
  const g = fs.readFileSync(path.join(__dirname, '..', 'js', 'game.js'), 'utf8');
  check('the bridge: the depot race started in the lent truck (career.rent), its stage\'s pace, the car given back', /start: \(id\) => depoStart\(id\)/.test(g) && /career\.rent = \{ id: Core\.MODELS\[T\]\.id \}/.test(g) && /depoNow\(\) \? kDepo\.diff : S\.difficulty/.test(g) && /champRun = false; depoBack\(\);/.test(g));
  check('the bridge: a depot race paid by KarieraMesta.poDepoju on the results screen', /careerGift\(window\.KarieraMesta\.poDepoju\(career, kDepo\.id, out \? 0 : pos, KMD, KP\)\)/.test(g));
  check('the bridge: MenuBridge.kariera() carries mesta', /kariera: \(\) => inCareer\(\) \? Object\.assign\(Kariera\.view\(career, KP, ownedCats\(\)\), \{ mesta: karieraMesta\(\) \}\)/.test(g));
  delete global.window;
}

console.log(`\n${n - bad}/${n} OK`);
if (bad) process.exit(1);
