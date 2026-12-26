/* =========================================================================
   GARAGE SHOP — what the garage sells (the menus of the parts tapped in garaza.html), read from the game's list of parts
   (js/data/deli.js, DELI_DATA: the same list the cars draw their parts from, docs/deli.md): for the elements the garage shows (on the
   regal, the cabinet and in its drawers, the circles) their short names, the game's upgrade each counts toward (k: motor, gume, zavore, aero; none: looks and
   small things), four options in one row, from the car's own (free) to the dearest (the paint: four finishes of four). Each option: [Slovenian,
   English] name, its price in euros, what it gives ([sl, en]), its per cent (the power, grip or braking it adds in %: from what it
   gives; the tyres none, their tab says it), 1 if it stands in the garage (the regal). An option's number in a save (docs/deli.md:
   its shape's, 1 .. 16): num, at below. Read by js/garage.js.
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
  const EL = {}, DATA = typeof DELI_DATA !== 'undefined' ? DELI_DATA : { elementi: [] };
  for (const e of DATA.elementi) { const S = SHOWN[e.id]; if (!S) continue;
    EL[e.id] = { n: S[0], k: S[1], c: e.kategorije.map(k => [[k.ime, k.ime_en], k.moznosti.map(m => { const o = [[m.ime, m.ime_en], m.cena_eur, [m.kaj_nudi || '', m.kaj_nudi_en || ''], pct(m.kaj_nudi)]; if (m.na_regalu) o.push(1); return o; })]) };
    if (e.stari) { EL[e.id].s = e.stari; EL[e.id].m = e.kategorije[0].moznosti.map(m => m.n); } }
  // (25. 12. 2026, the user: »vsak del ... ima samo 4 dele«: one row of four, no tabs: [0, 0] the car's own (free, never saved), [0, 1 .. 3]
  // the three to buy. num: an option's number in a save and on the car (its shape's, 1 .. 16; 0: the car's own); at: a number's option (an
  // old one's: that of the four which stands for it, DELI_DATA's stari), null: the car's own. The paint and the service: four by four, as before)
  const num = (el, v) => EL[el].m ? EL[el].m[v[1]] || 0 : v[0] * 4 + v[1] + 1;
  const at = (el, n) => { const E = EL[el]; if (!E.s) return [n - 1 >> 2, n - 1 & 3]; const q = E.s[n - 1]; return q ? [0, E.m.indexOf(q)] : null; };
  // the service's four (the menu's tiles): [sl, en] name, what it is ([sl, en])
  const SERVICE = [[['Pranje', 'Wash'], ['Pena, voda, vosek', 'Foam, water, wax']], [['Karoserija', 'Bodywork'], ['Praske in udrtine', 'Scratches and dents']],
    [['Motor in olje', 'Engine and oil'], ['Olje, filtri, svečke', 'Oil, filters, spark plugs']], [['Popoln servis', 'Full service'], ['Vse troje, −15 %', 'All three, −15 %']]];
  /* ---------------- the prices (one source for the garage and the game's upgrade screen) ---------------- */
  // (under 1.000 to 10, over it to 50 coins; the tyres standing on the regal: on offer, 20 % off)
  const round = (v) => v < 1000 ? Math.round(v / 10) * 10 : Math.round(v / 50) * 50, PROMO = 0.8;
  // (the game's four upgrades from the parts fitted: the tyres' category; the power, the grip of the aero kit and the wing, the braking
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
  // (the front, the side and the lower rear spoiler of one step together cost on every car what the aero kit they were split from did, 26. 12.
  // 2026: the lower rear one takes what the rounding of the three leaves)
  const base = (el, t, j) => EL[el].c[t][1][j][1], REST = ['spojler_spredaj', 'spojler_strani'];
  const full = (el, t, j, id) => { const p = base(el, t, j); if (FLAT[el]) return p; if (el !== 'spojler_zadaj') return forCar(p, id);
    return forCar(REST.reduce((s, e) => s + base(e, t, j), p), id) - REST.reduce((s, e) => s + forCar(base(e, t, j), id), 0); };
  const price = (el, t, j, id) => { const p = full(el, t, j, id); return el === 'gume' && EL[el].c[t][1][j][4] ? round(p * PROMO) : p; };
  // the cheapest parts of the shop that give exactly level n (1 .. 3) of an upgrade (motor, gume, zavore, aero) on the car id: { cost, parts:
  // { element: [t, j] } }, or null (the tyres: the cheapest of that category; the rest: at most one option of each element that counts
  // toward it, their numbers summed from LV[k][n - 1] up to the next level). own(el, t, j): a part the car has, free; on: the parts on the
  // car, of sets that cost the same the one that changes the fewest of them
  function cheapest(k, n, id, own, on) {
    const at = (el, t, j) => own && own(el, t, j) ? 0 : price(el, t, j, id), same = (el, v) => { const w = on && on[el]; return !on || (v ? !!w && w[0] === v[0] && w[1] === v[1] : !w); };
    let best = null; const take = (q) => { if (!best || q.cost < best.cost || (q.cost === best.cost && q.ch < best.ch)) best = q; };
    if (k === 'gume') { if (EL.gume && EL.gume.c[0][1][n]) take({ cost: at('gume', 0, n), ch: same('gume', [0, n]) ? 0 : 1, parts: { gume: [0, n] } }); return best; }
    if (!LV[k] || LV[k][n - 1] == null) return null;
    let st = new Map([[0, { cost: 0, ch: 0, parts: {} }]]);   // (the numbers' sum, in tenths → the cheapest parts that give it)
    for (const el in EL) { if (EL[el].k !== k) continue; const nx = new Map();
      const put = (sum, a, v, p) => { const q = { cost: a.cost + p, ch: a.ch + (same(el, v) ? 0 : 1) }, w = nx.get(sum); if (w && (w.cost < q.cost || (w.cost === q.cost && w.ch <= q.ch))) return; q.parts = v ? Object.assign({}, a.parts, { [el]: v }) : a.parts; nx.set(sum, q); };
      for (const [sum, a] of st) { put(sum, a, null, 0); EL[el].c.forEach((c, t) => c[1].forEach((o, j) => { if (num(el, [t, j])) put(sum + Math.round(o[3] * 10), a, [t, j], at(el, t, j)); })); }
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
  globalThis.GarageShop = { EL, num, at, SERVICE, PROMO, LV, FLAT, round, carK, forCar, full, price, levelPrice, upgPrice, levelSet };
})();
/* The parts a car already has, in the game's upgrade screen (the user's answer d14-cene-ponovno, A, 25. 12. 2026: a part or an upgrade once
   bought, taken off and put back, is fitted free; the first purchase at the full price). Which parts are the car's: the garage's list of
   that car (js/garage.js: have), kept in the career (career.garage.cars[id] = { deli, have }), so each car has its own; a save without the
   list: the parts and levels on the car now. A part given in exchange for a dearer level (levelSet: out) was paid back in that level's
   price, so it is off the list and not free again. A car here: { parts: { element: [t, j] }, have: { element: [1 .. 16] } } */
(function () {
  'use strict';
  const S = globalThis.GarageShop, EL = S.EL, isO = (o) => !!o && typeof o === 'object' && !Array.isArray(o), num = S.num, at = S.at;
  const known = (el, n) => Object.prototype.hasOwnProperty.call(EL, el) && Number.isInteger(n) && n >= 1 && n <= 16 && !!at(el, n);
  const has = (car, el, v) => !!(car.have[el] && car.have[el].includes(num(el, v)));
  const add = (car, parts) => { for (const el in parts) if (!has(car, el, parts[el])) (car.have[el] || (car.have[el] = [])).push(num(el, parts[el])); };
  // the parts of the upgrade k on the car
  const partsOf = (car, k) => { const o = {}; for (const el in car.parts) if (EL[el].k === k) o[el] = car.parts[el]; return o; };
  const levelOf = (car, k) => { const P = partsOf(car, k); if (k === 'gume') return P.gume ? P.gume[1] : 0; let s = 0; for (const el in P) s += EL[el].c[P[el][0]][1][P[el][1]][3]; return S.LV[k].filter(v => s >= v).length; };
  // the car's own parts that give exactly level n (1 .. 3) of the upgrade k, the fewest on it changed; null: it has none
  function ownSet(car, k, n) {
    const on = partsOf(car, k), same = (el, n) => on[el] ? num(el, on[el]) === n : !n;
    if (k === 'gume') { const L = (car.have.gume || []).filter(q => at('gume', q)[1] === n); return L.length ? { gume: at('gume', L.find(q => same('gume', q)) || L[0]) } : null; }
    let st = new Map([[0, { ch: 0, parts: {} }]]);   // (the numbers' sum, in tenths → the parts that give it)
    for (const el in EL) { if (EL[el].k !== k) continue; const nx = new Map();
      for (const [sum, a] of st) for (const q of [0].concat(car.have[el] || [])) { const v = q ? at(el, q) : null, s = sum + (v ? Math.round(EL[el].c[v[0]][1][v[1]][3] * 10) : 0), ch = a.ch + (same(el, q) ? 0 : 1), w = nx.get(s);
        if (!w || ch < w.ch) nx.set(s, { ch, parts: v ? Object.assign({}, a.parts, { [el]: v }) : a.parts }); }
      st = nx; }
    let best = null; const lo = S.LV[k][n - 1] * 10, hi = n < 3 ? S.LV[k][n] * 10 : Infinity;
    for (const [s, a] of st) if (s >= lo && s < hi && (!best || a.ch < best.ch)) best = a;
    return best && best.parts;
  }
  const put = (car, k, parts, out) => { for (const el in partsOf(car, k)) delete car.parts[el]; Object.assign(car.parts, parts); add(car, parts);
    for (const [el, v] of out || []) { car.have[el] = (car.have[el] || []).filter(n => n !== num(el, v)); if (!car.have[el].length) delete car.have[el]; } };
  // the car as the garage would open it (js/garage.js fromCareer): g what the career keeps of it (or none), U its four levels
  function ownCar(g, U, id) {
    const car = { parts: {}, have: {} }, D = split(isO(g) && isO(g.deli) ? g.deli : {}), H = split(isO(g) && isO(g.have) ? g.have : {});
    for (const el in D) if (known(el, D[el])) car.parts[el] = at(el, D[el]);
    for (const el in H) if (Array.isArray(H[el])) for (const n of H[el]) if (known(el, n)) add(car, { [el]: at(el, n) });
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
  function ownFit(g, car, k, q) { put(car, k, q.parts, q.out); g.deli = {}; for (const el in car.parts) g.deli[el] = num(el, car.parts[el]); g.have = car.have; }
  // a career saved before the four options (25. 12. 2026: every element had sixteen): each car's parts, those on it and those it has, changed
  // once to the ones that stand for them (at: never worse), and its levels raised to what they now give, never lowered: nothing bought is
  // lost. garage.stirje: done (a second time changes nothing either way)
  const heir = (id) => { const M = Core.MODELS.find(m => m.id === id); return M ? Core.heirOf(M).id : id; };
  // (the aero kit split in three 26. 12. 2026, the front, side and lower rear spoiler: who has it has all three at its step, DELI.split; a
  // save already four a kind keeps its levels, only the kit's own entry goes over)
  const split = (o) => typeof DELI !== 'undefined' && DELI.split ? DELI.split(o) : o;
  function four(c) {
    const g = isO(c) && isO(c.garage) ? c.garage : null; if (!g || !isO(g.cars)) return c;
    for (const id of Object.keys(g.cars)) { const k = g.cars[id]; if (isO(k)) for (const s of ['deli', 'have']) if (isO(k[s])) k[s] = split(k[s]); }
    if (g.stirje) return c;
    for (const id of Object.keys(g.cars)) { const k = g.cars[id]; if (!isO(k)) continue;
      const D = isO(k.deli) ? k.deli : {}, H = isO(k.have) ? k.have : {}, car = { parts: {}, have: {} };
      for (const el of Object.keys(H)) if (Array.isArray(H[el])) for (const n of H[el]) if (known(el, n)) add(car, { [el]: at(el, n) });
      for (const el of Object.keys(D)) if (known(el, D[el])) car.parts[el] = at(el, D[el]);
      add(car, car.parts); k.deli = {}; for (const el in car.parts) k.deli[el] = num(el, car.parts[el]); k.have = car.have;
      const who = (Array.isArray(c.cars) ? c.cars : []).find(q => heir(q) === id) || (id === Core.CAREER.car0 ? id : null); if (!who) continue;   // (a retired model's levels stay under its id here)
      const U = isO(c.upg) ? c.upg : (c.upg = {}), L = isO(U[who]) ? U[who] : (U[who] = {});
      for (const u of ['motor', 'gume', 'zavore', 'aero']) { const lv = levelOf(car, u); if (!(L[u] >= lv)) L[u] = lv; } }
    g.stirje = 1; return c;
  }
  Object.assign(S, { ownCar, ownLevel, ownFit, four });
})();
