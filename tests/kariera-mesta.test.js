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
// 1. 1. (P3c): the list begins with five short single races and time trials on the free tracks (about 2 minutes), then the start cup, then the old races
const ENA = D.dirke.slice(0, 5), POKAL = D.dirke[5], STARE = D.stare.map(id => D.dirke.find(x => x.id === id));
check('11 events: five races and time trials in turn, the start cup the 6th; 10 × 3 + 10 stars', D.dirke.length === 11 && D.max === 40 && ENA.map(x => x.kind).join() === 'dirka,kronometer,dirka,kronometer,dirka' && POKAL.id === 'td-start' && POKAL.kind === 'pokal'
  && new Set(D.dirke.map(x => x.id)).size === 11, D.dirke.map(x => x.id).join());
check('the first five and the cup\'s races on the free tracks, 1 lap, up to 4 km', ENA.every(x => K.brezplacen(x) && x.laps === 1 && x.km <= 4) && K.brezplacen(POKAL) && POKAL.tracks.length === 3 && POKAL.krogi.every(k => k === 1), ENA.map(x => x.km).join());
check('the time trials bring their medal times, dry and rain', ENA.filter(x => x.vrsta === 'tt').every(x => ['suho', 'dez'].every(w => x.casi[w].length === 3 && x.casi[w][0] < x.casi[w][1] && x.casi[w][1] < x.casi[w][2])));
check('the old six races are all still there, their ids as they were', D.stare.length === 6 && STARE.every(Boolean));
const tr = STARE.map(x => x.tracks[0]);
check('6 different real circuits, none a test, pending or ice track (Spa, a legend, is one of the free ones)', new Set(tr).size === 6 && tr.every(id => { const d = byId.get(id); return d && !d.test && !d.pending && !d.ice && K.vrsta(d) === 'krog' && (!K.LEGENDE.includes(id) || K.ZACETNE.includes(id)); }), tr.join(', '));
check('the old races shortest first (by the stage)', STARE.every((x, i) => !i || x.stopnja >= STARE[i - 1].stopnja));
check('the old races: the first about 4 km (2 minutes in a truck), each next one longer (Zürich by 30 m), none over 11 km', STARE[0].km <= 4.5 && STARE.every((x, i) => x.laps >= 1 && x.laps <= 3 && x.km < 11 && (!i || x.laps * K.km(byId.get(x.tracks[0])) > STARE[i - 1].laps * K.km(byId.get(STARE[i - 1].tracks[0])))), STARE.map(x => x.tracks[0] + ' ' + x.laps + '× ' + x.km).join(', '));
check('the trucks race (class ' + M.DEPO_CAT + ')', D.dirke.every(x => x.cat === M.DEPO_CAT && C.CATS.some(c => c.id === x.cat)));
check('the names are places only (no comma)', D.dirke.every(x => !x.name.includes(',') && !x.en.name.includes(',')));
let car = K.novo({ on: true, money: 0 });
let v = M.depoView(car, D, P);
check('new: 0 ★, the first race open, the rest locked', v.zvezdice === 0 && v.dirke[0].stanje === 'odprt' && v.dirke.slice(1).every(x => x.stanje === 'zaklenjen'));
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
check('3/40: the next three open (1, 2, 3 ★), the fifth »2 more«, the cup 4 more', v.zvezdice === 3 && v.max === 40 && v.dirke.slice(1, 4).every(x => x.stanje === 'odprt') && v.dirke[4].stanje === 'zaklenjen' && v.dirke[4].manjka === D.dirke[4].prag - 3 && v.dirke[5].manjka === D.dirke[5].prag - 3, v.dirke.map(x => x.manjka | 0).join());
{ // the star steps, the cup race by race, the older careers
  check('the star steps: by the place in the list', D.dirke.every((x, k) => x.prag === K.lestvica(11)[k] && x.n === k + 1), D.dirke.map(x => x.prag).join());
  let c = K.novo({ on: true, money: 0 }); for (const x of ENA) c = M.poDepoju(c, x.id, 2, D, P).career;
  const w = M.depoView(c, D, P); check('the first five at 2nd: 10 ★, the cup open', w.zvezdice === 10 && w.dirke[5].stanje === 'odprt' && w.dirke[5].max === 10);
  let a = M.poDepoju(c, 'td-start', 3, D, P, 0); check('the cup\'s race 1 of 3: no stars yet, the next one is race 2', !a.nagrade.length && a.pokal.krog === 1 && !a.pokal.mesto && M.depoView(a.career, D, P).dirke[5].done === 1);
  const isto = M.poDepoju(a.career, 'td-start', 1, D, P, 0); check('the same race counted once', JSON.stringify(isto.career.pot) === JSON.stringify(a.career.pot) && !isto.nagrade.length);
  check('saved on the way: the cup goes on after a load', M.depoView(K.migrate(JSON.parse(JSON.stringify(Object.assign({ v: 2 }, a.career)))), D, P).dirke[5].done === 1);
  a = M.poDepoju(a.career, 'td-start', 1, D, P, 1); a = M.poDepoju(a.career, 'td-start', 2, D, P, 2);
  check('the cup driven (3rd, 1st, 2nd): 2nd, 8 ★ and their money, nothing left on the way', a.pokal.mesto === 2 && a.zvezdice.zdaj === 8 && a.nagrade[0].amount === w.dirke[5].kovanci[7] && !a.career.pot.depo, JSON.stringify(a.nagrade));
  const st = K.migrate({ v: 2, on: true, money: 9, pot: { stopnja: 1, pokali: { [D.stare[0]]: 1, [D.stare[1]]: 3 }, cilji: {}, prve: [], km: {} } }), sv = M.depoView(st, D, P);
  check('an older career: its two driven races and the third one stay open, the money stays', D.stare.slice(0, 3).every(id => sv.dirke.find(x => x.id === id).stanje !== 'zaklenjen') && st.money === 9 && sv.zvezdice === 3 + K.zvezdice(D.dirke[0], 3), sv.zvezdice + '');
}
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

/* ---- the hook to the map (#1573 on #1572): the scripts after the map's, the depot and airfield capsules' actions, the bridge's views ---- */
{
  const fs = require('fs'), path = require('path');
  const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8'), at = (f) => html.indexOf('<script src="js/' + f + '"></script>');
  check('index.html: the rules, the windows, the hook after the map', at('kariera-atlas-zemljevid.js') >= 0 && at('kariera.js') < at('kariera-mesta.js') && at('kariera-atlas-zemljevid.js') < at('kariera-mesta-priklop.js') && at('kariera-mesta-ui.js') < at('kariera-mesta-priklop.js') && html.includes('href="css/kariera-mesta.css"'));
  check('index.html: the places drawn by the map (AtlasSvet), not twice', at('kariera-mesta-svet.js') < 0);
  const acts = {}, wins = [];
  global.window = { KarieraMesta: Object.assign({}, M, { ui: { depo: (root, o) => (wins.push(['depo', o]), { close() {} }), letalisce: (root, o) => (wins.push(['letalisce', o]), { close() {} }) } }), MenuAtlas: { on: (id, fn) => { acts[id] = fn; } }, Lang: { cur: 'sl' } };
  delete require.cache[require.resolve('../js/kariera-mesta-priklop.js')]; require('../js/kariera-mesta-priklop.js');
  const view = { mesta: { depo: M.depoView({}, D, P), letalisce: M.letalisceView({}), start: () => false, film: () => false } };
  acts.truck && acts.truck({ root: null, view, close() {} });
  check('the capsule TRUCK DEPOT opens its window, in English in the Slovenian game too (1. 1. 2027); AIRFIELD off the map (17. 12.), no action', wins.length === 1 && wins[0][0] === 'depo' && wins[0][1].view.max === 40 && wins[0][1].sl === false && !acts.airfield);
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
  // the bridge's own functions (js/game.js: rentId, depoTruck … depoBack) run on a career without the truck, with a car already rented, with
  // the truck bought, and outside the career: the car of the race is the depot's truck and it alone is in career.rent when the race starts
  const cut = (a, b) => { const i = g.indexOf(a), j = g.indexOf(b, i); return i >= 0 && j > i ? g.slice(i, j) : 'throw new Error("js/game.js: not found: ' + a + '");'; };
  const most = new Function('Core', 'Kariera', 'window', 'career', 'S', 'on', `const KMD = window.KarieraMesta.depo(Core.TRACKS); let KP = null, kDepo = null, kIzid, nv, school, qual, champRun, race = null, track = null, mp = null; const champ = null, seen = [];
    const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o), clamp = (v, a, b) => Math.max(a, Math.min(b, v)), inCareer = () => on, vKar = () => on, priceOf = (id) => Core.CAREER.car[id] || 0;
    const potMode = (x, t) => { nacin.push([x.vrsta, t]); }, nacin = []; const save = () => {}, careerSave = () => {}, toast = () => {}, tr = (t) => t, enableTilt = () => {}, champDone = () => true, Comm = { unlock() {} }, startRace = () => {};
    const ensureTrack = (t) => { seen.push({ t, car: S.car, rent: career.rent && career.rent.id }); };
    ${cut('const kupljen = ', '  const owned = ')}
    ${cut('function depoTruck()', "/* the AIRFIELD's TV filming")}
    return { depoStart, depoBack, depoTruck, seen, get kDepo() { return kDepo; } };`);
  const najem = (cars, rent, on = true, difficulty = 1) => {
    const career = { cars, ...(rent ? { rent } : {}) }, S = { car: 0, difficulty };
    try { const b = most(C, K, { KarieraMesta: M }, career, S, on), T = b.depoTruck(), ok = b.depoStart(D.dirke[0].id), z = b.seen[0], diff = b.kDepo && b.kDepo.diff; b.depoBack(); return { ok, z, diff, truck: T, id: T >= 0 && C.MODELS[T].id, cat: T >= 0 && C.MODELS[T].cat, back: S.car, rent: career.rent }; }
    catch (e) { return { err: e.message }; }
  };
  const own0 = C.MODELS[0].id, prej = { id: C.MODELS[1].id }, r1 = najem([own0], null), r2 = najem([own0], prej), r3 = najem([own0, r1.id], null), r4 = najem([own0], null, false);
  const inTruck = (r) => r.ok === true && r.cat === M.DEPO_CAT && r.z.t === D.dirke[0].tracks[0] && r.z.car === r.truck && r.back === 0;
  const lent = !r1.err && !r2.err && !r3.err && !r4.err && inTruck(r1) && r1.z.rent === r1.id && r1.rent === undefined && inTruck(r2) && r2.z.rent === r2.id && r2.rent === prej
    && inTruck(r3) && r3.z.rent === undefined && r4.ok === false && !r4.z && r4.rent === undefined;
  check('the bridge: the depot race started in the lent truck (career.rent), its stage\'s pace, the car given back', /start: \(id\) => depoStart\(id\)/.test(g) && lent && /depoNow\(\) \? kDepo\.diff : S\.difficulty/.test(g) && /champRun = false; depoBack\(\);/.test(g), lent ? '' : JSON.stringify([r1, r2, r3, r4]));
  const own = Math.min(2, D.dirke[0].diff), po = [0, 1, 2, 3].map(d => najem([own0], null, true, d).diff);
  check('the bridge: the depot race at its stage\'s own difficulty, at super težka with super težka picked', JSON.stringify(po) === JSON.stringify([own, own, own, 3]), JSON.stringify(po));
  check('the bridge: a depot race paid by KarieraMesta.poDepoju on the results screen', /function depoIzid\(place\) \{\s*const o = window\.KarieraMesta\.poDepoju\(career, kDepo\.id, place, KMD, KP, kDepo\.krog\)/.test(g) && /depoIzid\(out \? 0 : pos\)/.test(g));
  check('the bridge: MenuBridge.kariera() carries mesta', /    kariera\(\) \{\n      if \(!inCareer\(\)\) return null;\n      const v = Object\.assign\(Kariera\.view\(career, KP, ownedCats\(\)[^\n]*?\), \{ mesta: karieraMesta\(\) \}\)/.test(g));
  delete global.window;
}

console.log(`\n${n - bad}/${n} OK`);
if (bad) process.exit(1);
