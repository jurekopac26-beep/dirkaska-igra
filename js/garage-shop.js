/* =========================================================================
   GARAGE SHOP — what the garage sells (the menus of the parts tapped in garaza.html), read from the game's list of parts
   (js/data/deli.js, DELI_DATA: the same list the cars draw their parts from, docs/deli.md): for the elements the garage shows (on the
   regal, the cabinet and in its drawers, the circles) their short names, the game's upgrade each counts toward (k: motor, gume, zavore, aero; none: looks and
   small things), four categories (the menu's tabs) of four options each, from the cheapest to the dearest. Each option: [Slovenian,
   English] name, its price in euros, what it gives ([sl, en]), its number (the power, grip or braking it adds in %: from what it
   gives; the tyres none, their tab says it), 1 if it stands in the garage (the regal). An option's number in the list (docs/deli.md:
   1 .. 16) is its tab × 4 + its place + 1. Read by js/garage.js.
   The prices of the game's four upgrade levels too (B488, the user's choice 23. 12. 2026: the garage's prices everywhere; B665, 24. 12.:
   the parts of the four upgrades dearer on a dear car, carK; B718, 24. 12.: the looks too, by the same carK; B859, 25. 12.: the small parts too; a level bought in the game fits parts worth no more than was paid,
   levelSet): price, levelPrice, upgPrice below, read by js/garage.js and by the game's upgrade screen (js/game.js).
   ========================================================================= */
(function () {
  'use strict';
  // (the elements: their short names in the menu, the upgrade each counts toward)
  const SHOWN = { gume: [['Gume', 'Tyres'], 'gume'], platisca: [['Platišča', 'Rims'], ''], auspuh: [['Auspuh', 'Exhaust'], 'motor'], krilo: [['Zadnji zgornji spojler', 'Upper rear spoiler'], 'aero'],
    spojler_spredaj: [['Sprednji spojler', 'Front spoiler'], 'aero'], spojler_strani: [['Stranski spojler', 'Side spoiler'], 'aero'], spojler_zadaj: [['Zadnji spodnji spojler', 'Lower rear spoiler'], 'aero'], filter_zraka: [['Filter zraka', 'Air filter'], 'motor'], cip: [['Čip', 'ECU chip'], 'motor'], turbo: [['Turbo', 'Turbo'], 'motor'],
    akumulator: [['Lahek akumulator', 'Light battery'], ''], vzmeti: [['Vzmeti', 'Springs'], ''], amortizerji: [['Amortizerji', 'Dampers'], ''], stabilizatorji: [['Stabilizatorji', 'Anti-roll bars'], ''],
    zavore: [['Zavore', 'Brakes'], 'zavore'], zamasek: [['Zamašek', 'Fuel cap'], ''], dim_gum: [['Dim gum', 'Tyre smoke'], ''], barva: [['Barva', 'Paint'], ''],
    // (the cabinet's drawers, sklop 6d: looks only)
    zarometi: [['Žarometi', 'Headlamps'], ''], zadnje_luci: [['Zadnje luči', 'Tail lamps'], ''], luc_pod_avtom: [['Luč pod avtom', 'Underglow'], ''], zmigavci: [['Žmigavci', 'Indicators'], ''],
    maska: [['Maska', 'Grille'], ''], nalepke: [['Nalepke', 'Decals'], ''], celjusti: [['Zavorne čeljusti', 'Brake calipers'], ''],
    // (the car's own panels, tapped on the car: they open on their hinge, looks only)
    hauba: [['Hauba', 'Bonnet'], ''], vrata: [['Vrata', 'Doors'], ''], prtljaznik: [['Pokrov prtljažnika', 'Boot lid'], ''], ogledala: [['Ogledala', 'Mirrors'], ''],
    // (the windows: a tap on a door's window, A2 #382 15. 12.; looks only)
    zatemnitev: [['Šipe', 'Windows'], ''],
    // (the roof's two, tapped on the car's roof: the scoop on its front, the sunroof behind it; looks only. K154, 24. 12.)
    streha: [['Strešno okno', 'Sunroof'], ''], stresna_zajemalka: [['Strešna zajemalka', 'Roof scoop'], ''],
    // (the rest of a car's mounts, tapped at their place on the car (js/garage3d.js spotsOf), the wheel nuts out of the rims' menu: looks only;
    // the user's wish 24. 12. 2026, »menjaš vse elemente na vseh vozilih«. A car without the mount: no menu (shows, js/garage.js))
    relijske_luci: [['Relijske luči', 'Rally lights'], ''], vlecne_kljuke: [['Vlečne kljuke', 'Tow hooks'], ''], lovilci_blata: [['Lovilci blata', 'Mud flaps'], ''], antena: [['Antena', 'Antenna'], ''],
    zaluzije: [['Žaluzije', 'Louvres'], ''], matice: [['Matice', 'Wheel nuts'], ''], crte: [['Dirkalne črte', 'Racing stripes'], ''], soncni_pas: [['Senčni pas', 'Sun strip'], ''] };
  // (an option's number: the first per cent of power, grip or braking in what it gives)
  const pct = (s) => { const m = /(?:moč|oprijem(?: v ovinku)?)\s*\+([0-9]+(?:,[0-9]+)?)\s*%|\+([0-9]+(?:,[0-9]+)?)\s*% zavorne/.exec(s || ''); return m ? +(m[1] || m[2]).replace(',', '.') : 0; };
  // (under 1.000 to 10, over it to 50 coins; a better class is dearer than in the list (js/data/deli.js): the first as it stands there, the
  // second +25 %, the third +50 %, the fourth +100 %; the user's decision 1. 1. 2027, P2g)
  const round = (v) => v < 1000 ? Math.round(v / 10) * 10 : Math.round(v / 50) * 50, RAZRED = [1, 1.25, 1.5, 2],
    razred = (v, t) => t ? v * RAZRED[t] < 100 ? Math.round(v * RAZRED[t] / 5) * 5 : round(v * RAZRED[t]) : v;   // (under 100 to 5)
  const EL = {}, DATA = typeof DELI_DATA !== 'undefined' ? DELI_DATA : { elementi: [] };
  for (const e of DATA.elementi) { const S = SHOWN[e.id]; if (!S) continue;
    EL[e.id] = { n: S[0], k: S[1], s: !!(e.kategorije[0].moznosti[0] || {}).serijsko, c: e.kategorije.map((k, t) => [[k.ime, k.ime_en], k.moznosti.map(m => { const o = [[m.ime, m.ime_en], razred(m.cena_eur, t), [m.kaj_nudi || '', m.kaj_nudi_en || ''], pct(m.kaj_nudi)]; if (m.na_regalu) o.push(1); return o; })]) }; }
  // THE PARTS IN THE AIR (odločitev 24. 12.: the garage's wind tunnel plays when such a part is bought, js/garage.js): ONE list for every
  // element of the game's list of parts (the ones the garage does not sell yet too, and what is added to it later) and every vehicle.
  // A row: the element ('*': any of them), the words in an option's Slovenian name and what it gives (none: every option of the element):
  // the four spoilers (the wing, the front, side and lower rear one), the roof scoops, a bonnet with
  // vents or a scoop, a grille with slats, an air filter with a scoop (the user, 24. 12.; the other filters none); of any
  // element an option with a spoiler, a diffuser, a deflector, sills, a bumper or less drag
  const ZRAK = [['krilo'], ['spojler_spredaj'], ['spojler_strani'], ['spojler_zadaj'], ['stresna_zajemalka'], ['hauba', /zajemalk|(^|[^a-zčšž])rež/], ['maska', /(^|[^a-zčšž])rež/], ['filter_zraka', /zajemalk/],
    ['*', /spojler|difuzor|deflektor|manj upora|\b(prag|pragi|pragovi)\b|odbijač(?![a-zčšž])/]];
  const AIR = {}; for (const e of DATA.elementi) AIR[e.id] = e.kategorije.map(k => k.moznosti.map(m => { const s = ((m.ime || '') + ' · ' + (m.kaj_nudi || '')).toLowerCase();
    return !m.serijsko && ZRAK.some(([id, w]) => (id === '*' || id === e.id) && (!w || w.test(s))); }));
  const zrak = (el, t, j) => !!(AIR[el] && AIR[el][t] && AIR[el][t][j]);   // (el: the element, t: its tab, j: its place)
  // sixteen choices of every element, the car's own among them (the user, 1. 1. 2027, P2h): of an element's sixteen the one most like another
  // is no longer sold. element: [its number, the number of the nearest better one a car that has it gets]; 0: the car's own (the same
  // tyres). The numbers of the rest stay (the saves); an element whose own list begins with the car's own part (s) keeps all its sixteen
  const NI = { gume: [3, 0], platisca: [13, 14], celjusti: [5, 9], zavore: [2, 3], matice: [1, 2], hauba: [3, 4], vrata: [13, 16], maska: [13, 15], ogledala: [5, 6],
    prtljaznik: [10, 14], streha: [15, 16], stresna_zajemalka: [7, 8], lovilci_blata: [11, 12], relijske_luci: [1, 2], zatemnitev: [5, 9], soncni_pas: [14, 16], zaluzije: [9, 10], crte: [5, 9], nalepke: [1, 5],
    antena: [8, 11], vlecne_kljuke: [1, 4], dim_gum: [3, 4], auspuh: [10, 11], filter_zraka: [9, 10], turbo: [5, 6], cip: [10, 11], akumulator: [7, 8], zamasek: [5, 6], vzmeti: [6, 7], amortizerji: [2, 3], stabilizatorji: [1, 2] };
  const ni = (el, t, j) => !!NI[el] && !EL[el].s && NI[el][0] === t * 4 + j + 1;
  // the service's four (the menu's tiles): [sl, en] name, what it is ([sl, en])
  const SERVICE = [[['Pranje', 'Wash'], ['Pena, voda, vosek', 'Foam, water, wax']], [['Karoserija', 'Bodywork'], ['Praske in udrtine', 'Scratches and dents']],
    [['Motor in olje', 'Engine and oil'], ['Olje, filtri, svečke', 'Oil, filters, spark plugs']], [['Popoln servis', 'Full service'], ['Vse troje, −15 %', 'All three, −15 %']]];
  /* ---------------- the prices (one source for the garage and the game's upgrade screen) ---------------- */
  // (the tyres standing on the regal: on offer, 20 % off)
  const PROMO = 0.8;
  // (the game's four upgrades from the parts fitted: the tyres' category; the power, the grip of the four spoilers, the braking
  // they add (%) past each level's threshold)
  const LV = { motor: [8, 16, 25], aero: [3, 6, 9], zavore: [8, 16, 25] };   // (the aero kits STREET, SPORT, RACE: levels 1, 2, 3)
  // a dear car's upgrades cost more (B665, the user's choice 24. 12. 2026: »Dražji avti imajo dražje nadgradnje«): x1 for a car up to
  // 50.000 coins, growing smoothly with the car's price to x3 (from 1.250.000). Half of what the prizes grow by (Core.careerCarK, x1 .. x5:
  // the root of the car's price), so an upgrade never takes more races to earn in a dearer car than in a cheap one (docs/kariera-1-0.md)
  const carK = (id) => id && typeof Core !== 'undefined' && Core.careerCarK ? 1 + (Core.careerCarK(id) - 1) / 2 : 1;
  // a part's price p for the car id: p itself up to 50.000 coins, else grown by carK and rounded, never under p
  const forCar = (p, id) => { const f = carK(id); return f > 1 ? Math.max(p, round(p * f)) : p; };
  // an option's price in the shop (el: the element, t: its tab, j: its place) for the car id; full: without the offer. Every part grows with
  // the car: the parts of the four upgrades (B665) and the looks (rims, lights, decals ...: B718, the user's choice 24. 12. 2026, »Deli samo
  // za videz: dražji pri dražjih avtih«) and the four small ones that are neither (the battery, the springs, the dampers, the anti-roll
  // bars: B859, the user's choice 25. 12. 2026), all by the same carK. FLAT: the elements that keep the shop's price on every
  // car: none
  const FLAT = {};
  // (the spoilers the old aero kit was split into cost together, on every car, what the kit did: the last of them takes what the rounding
  // leaves: from the 5th option on all three, the 3rd the front and the side one; 1. 1. 2027)
  const base = (el, t, j) => EL[el].c[t][1][j][1], KIT = ['spojler_spredaj', 'spojler_strani', 'spojler_zadaj'], kit = (t, j) => t ? KIT : j === 2 ? KIT.slice(0, 2) : [];
  const full = (el, t, j, id) => { const p = base(el, t, j), L = kit(t, j); if (FLAT[el] || !p) return p; if (L[L.length - 1] !== el) return forCar(p, id);
    return forCar(L.reduce((s, e) => s + base(e, t, j), 0), id) - L.slice(0, -1).reduce((s, e) => s + forCar(base(e, t, j), id), 0); };
  const price = (el, t, j, id) => { const p = full(el, t, j, id); return el === 'gume' && EL[el].c[t][1][j][4] ? round(p * PROMO) : p; };
  // the cheapest parts of the shop that give exactly level n (1 .. 3) of an upgrade (motor, gume, zavore, aero) on the car id: { cost, parts:
  // { element: [t, j] } }, or null (the tyres: the cheapest of that category; the rest: at most one option of each element that counts
  // toward it, their numbers summed from LV[k][n - 1] up to the next level). own(el, t, j): a part the car has, free; on: the parts on the
  // car, of sets that cost the same the one that changes the fewest of them
  function cheapest(k, n, id, own, on) {
    const at = (el, t, j) => own && own(el, t, j) ? 0 : price(el, t, j, id), same = (el, v) => { const w = on && on[el]; return !on || (v ? !!w && w[0] === v[0] && w[1] === v[1] : !w); };
    let best = null; const take = (q) => { if (!best || q.cost < best.cost || (q.cost === best.cost && q.ch < best.ch)) best = q; };
    if (k === 'gume') { if (EL.gume && EL.gume.c[n]) EL.gume.c[n][1].forEach((o, j) => ni('gume', n, j) || take({ cost: at('gume', n, j), ch: same('gume', [n, j]) ? 0 : 1, parts: { gume: [n, j] } })); return best; }
    if (!LV[k] || LV[k][n - 1] == null) return null;
    let st = new Map([[0, { cost: 0, ch: 0, parts: {} }]]);   // (the numbers' sum, in tenths → the cheapest parts that give it)
    for (const el in EL) { if (EL[el].k !== k) continue; const nx = new Map();
      const put = (sum, a, v, p) => { const q = { cost: a.cost + p, ch: a.ch + (same(el, v) ? 0 : 1) }, w = nx.get(sum); if (w && (w.cost < q.cost || (w.cost === q.cost && w.ch <= q.ch))) return; q.parts = v ? Object.assign({}, a.parts, { [el]: v }) : a.parts; nx.set(sum, q); };
      for (const [sum, a] of st) { put(sum, a, null, 0); EL[el].c.forEach((c, t) => c[1].forEach((o, j) => EL[el].s && !t && !j || ni(el, t, j) || put(sum + Math.round(o[3] * 10), a, [t, j], at(el, t, j)))); }
      st = nx; }
    for (const [sum, a] of st) if (sum >= LV[k][n - 1] * 10 && !(sum >= LV[k][n] * 10)) take(a);
    return best;
  }
  // the price of level n (0 .. 3) of an upgrade on the car id: its cheapest parts; 0 for the stock level or a shop without such parts
  const LP = {};
  function levelPrice(k, n, id) {
    if (!(n > 0)) return 0; const key = k + n + ':' + carK(id); if (LP[key] != null) return LP[key];
    const q = cheapest(k, n, id); return (LP[key] = q ? q.cost : 0);
  }
  // the price of an upgrade of the car id from level `from` to level `to`: what the higher level costs over the one the car has
  const upgPrice = (k, from, to, id) => Math.max(0, levelPrice(k, to, id) - levelPrice(k, from, id));
  // the parts of an upgrade bought by its level (the game's upgrade screen) from level `from` to `to`, never worth more than was paid (B665,
  // the user's choice 24. 12. 2026: »Vgradi cenejše dele po ceni, videz se spremeni«). on: the parts of that upgrade on the car; own(el, t, j):
  // a part the car has. { parts: those to be on it, out: [[el, [t, j]], ...] the parts taken in exchange }. The parts the car has are used
  // where the ones missing cost no more than was paid; else the level's cheapest set, and of the parts taken off the least worth that covers
  // the rest goes in exchange (always enough: the parts on the car are worth at least the level they give). The tyres: always the level's
  // cheapest (their grip on each surface is the part's, so the level drives as before)
  function levelSet(k, from, to, id, on, own) {
    const paid = upgPrice(k, from, to, id), a = cheapest(k, to, id, own, on); if (!a) return { parts: {}, out: [] };
    if (k !== 'gume' && a.cost <= paid) return { parts: a.parts, out: [] };
    const b = cheapest(k, to, id).parts; let need = -paid; for (const el in b) if (!own(el, b[el][0], b[el][1])) need += price(el, b[el][0], b[el][1], id);
    let out = [], min = Infinity; const L = Object.entries(on).filter(([el, v]) => !(b[el] && b[el][0] === v[0] && b[el][1] === v[1]));
    if (need > 0) for (let m = 1; m < 1 << L.length; m++) { const q = L.filter((_, i) => m >> i & 1), w = q.reduce((s, [el, v]) => s + price(el, v[0], v[1], id), 0); if (w >= need && w < min) { min = w; out = q; } }
    return { parts: b, out };
  }
  // (globalThis: the page's window; the tests' sandbox that loads index.html's scripts before the core has none)
  globalThis.GarageShop = { EL, SERVICE, NI, ni, ZRAK, zrak, PROMO, LV, FLAT, RAZRED, razred, round, carK, forCar, full, price, levelPrice, upgPrice, levelSet };
})();
/* The parts a car already has, in the game's upgrade screen (the user's answer d14-cene-ponovno, A, 25. 12. 2026: a part or an upgrade once
   bought, taken off and put back, is fitted free; the first purchase at the full price). Which parts are the car's: the garage's list of
   that car (js/garage.js: have), kept in the career (career.garage.cars[id] = { deli, have }), so each car has its own; a save without the
   list: the parts and levels on the car now. A part given in exchange for a dearer level (levelSet: out) was paid back in that level's
   price, so it is off the list and not free again. A car here: { parts: { element: [t, j] }, have: { element: [1 .. 16] } } */
(function () {
  'use strict';
  const S = globalThis.GarageShop, EL = S.EL, isO = (o) => !!o && typeof o === 'object' && !Array.isArray(o), num = (v) => v[0] * 4 + v[1] + 1, at = (n) => [n - 1 >> 2, n - 1 & 3];
  const known = (el, n) => Object.prototype.hasOwnProperty.call(EL, el) && Number.isInteger(n) && n >= (Object.prototype.hasOwnProperty.call(EL, el) && EL[el].s ? 2 : 1) && n <= 16 && !!(EL[el].c[n - 1 >> 2] && EL[el].c[n - 1 >> 2][1][n - 1 & 3]);
  const has = (car, el, v) => !!(car.have[el] && car.have[el].includes(num(v)));
  const add = (car, parts) => { for (const e in parts) { const el = e === 'vrata2' ? 'vrata' : e; if (num(parts[e]) > 0 && !has(car, el, parts[e])) (car.have[el] || (car.have[el] = [])).push(num(parts[e])); } };
  // the parts of the upgrade k on the car
  const partsOf = (car, k) => { const o = {}; for (const el in car.parts) if (EL[el] && EL[el].k === k) o[el] = car.parts[el]; return o; };
  const levelOf = (car, k) => { const P = partsOf(car, k); if (k === 'gume') return P.gume ? P.gume[0] : 0; let s = 0; for (const el in P) s += EL[el].c[P[el][0]][1][P[el][1]][3]; return S.LV[k].filter(v => s >= v).length; };
  // the car's own parts that give exactly level n (1 .. 3) of the upgrade k, the fewest on it changed; null: it has none
  function ownSet(car, k, n) {
    const on = partsOf(car, k), same = (el, n) => on[el] ? num(on[el]) === n : !n;
    if (k === 'gume') { const L = (car.have.gume || []).filter(q => at(q)[0] === n); return L.length ? { gume: at(L.find(q => same('gume', q)) || L[0]) } : null; }
    let st = new Map([[0, { ch: 0, parts: {} }]]);   // (the numbers' sum, in tenths → the parts that give it)
    for (const el in EL) { if (EL[el].k !== k) continue; const nx = new Map();
      for (const [sum, a] of st) for (const q of [0].concat(car.have[el] || [])) { const v = q ? at(q) : null, s = sum + (v ? Math.round(EL[el].c[v[0]][1][v[1]][3] * 10) : 0), ch = a.ch + (same(el, q) ? 0 : 1), w = nx.get(s);
        if (!w || ch < w.ch) nx.set(s, { ch, parts: v ? Object.assign({}, a.parts, { [el]: v }) : a.parts }); }
      st = nx; }
    let best = null; const lo = S.LV[k][n - 1] * 10, hi = n < 3 ? S.LV[k][n] * 10 : Infinity;
    for (const [s, a] of st) if (s >= lo && s < hi && (!best || a.ch < best.ch)) best = a;
    return best && best.parts;
  }
  const put = (car, k, parts, out) => { for (const el in partsOf(car, k)) delete car.parts[el]; Object.assign(car.parts, parts); add(car, parts);
    for (const [el, v] of out || []) { car.have[el] = (car.have[el] || []).filter(n => n !== num(v)); if (!car.have[el].length) delete car.have[el]; } };
  // (an older save's aero kit and wing 1: the same parts as the four spoilers, js/deli.js)
  const split = (o) => typeof DELI !== 'undefined' && DELI.split ? DELI.split(o) : o;
  // the car as the garage would open it (js/garage.js fromCareer): g what the career keeps of it (or none), U its four levels
  function ownCar(g, U, id) {
    const car = { parts: {}, have: {} }, D = split(isO(g) && isO(g.deli) ? g.deli : {}), H = split(isO(g) && isO(g.have) ? g.have : {});
    for (const el in D) if (known(el, D[el]) || (el === 'vrata2' && (D[el] === 0 || known('vrata', D[el])))) car.parts[el] = at(D[el]);   // (vrata2: the rear pair of doors on its own, 0 the stock one; bought as vrata)
    for (const el in H) if (Array.isArray(H[el])) for (const n of H[el]) if (known(el, n)) add(car, { [el]: at(n) });
    add(car, car.parts);
    for (const k in U) { const lv = levelOf(car, k); if (lv === U[k]) continue;
      const q = U[k] > 0 ? S.levelSet(k, lv, U[k], id, partsOf(car, k), (el, t, j) => has(car, el, [t, j])) : { parts: {}, out: [] }; put(car, k, q.parts, q.out); }
    return car;
  }
  // level `to` of the upgrade k (over the one on the car): { price, own (the car has it: free), parts, out }. From the highest level the car's
  // own parts give up to it: what it costs over that one
  function ownLevel(car, k, to, id) {
    let from = levelOf(car, k), on = partsOf(car, k);
    for (let n = to; n > from; n--) { const q = ownSet(car, k, n); if (q) { from = n; on = q; } }
    if (from === to) return { price: 0, own: true, parts: on, out: [] };
    return Object.assign({ price: S.upgPrice(k, from, to, id), own: false }, S.levelSet(k, from, to, id, on, (el, t, j) => has(car, el, [t, j])));
  }
  // and fitted: what the career keeps of the car (g) changed to it, its other parts and the rest as they were
  function ownFit(g, car, k, q) { put(car, k, q.parts, q.out); g.deli = {}; for (const el in car.parts) g.deli[el] = num(car.parts[el]); g.have = car.have; }
  // what is no longer sold (S.NI), off a career's garage (c.garage.cars[id] = { deli, have }; c.upg: the levels), changed in place: in its
  // stead the nearest better one, free, the next one too if the car has that; a level it gives more goes into the career's levels
  function zamenjaj(c) {
    const gc = isO(c) && isO(c.garage) && isO(c.garage.cars) ? c.garage.cars : {}, K = ['motor', 'gume', 'zavore', 'aero'];
    for (const id of Object.keys(gc)) { const g = gc[id], D = isO(g) && isO(g.deli) ? g.deli : {}, H = isO(g) && isO(g.have) ? g.have : {};
      const ravni = () => { const car = { parts: {} }; for (const el of Object.keys(D)) if (known(el, D[el])) car.parts[el] = at(D[el]); return K.map(k => levelOf(car, k)); }, prej = ravni(); let je = false;
      for (const el in S.NI) { const [n, m] = S.NI[el], h = H[el]; if (!EL[el] || EL[el].s) continue;
        if (Array.isArray(h) && h.includes(n)) { H[el] = h.filter(x => x !== n); let x = m; while (x && x < 16 && (H[el].includes(x) || x === n)) x++; if (x && !H[el].includes(x)) H[el].push(x); if (!H[el].length) delete H[el]; }
        if (D[el] === n) { je = true; if (m) D[el] = m; else delete D[el]; } }
      const U = isO(c.upg) && isO(c.upg[id]) ? c.upg[id] : null; if (je && U) ravni().forEach((v, i) => { if (v > prej[i] && U[K[i]] === prej[i]) U[K[i]] = v; }); }
    return c;
  }
  Object.assign(S, { ownCar, ownLevel, ownFit, split, zamenjaj });
})();
