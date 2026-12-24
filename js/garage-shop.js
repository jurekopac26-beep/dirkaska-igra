/* =========================================================================
   GARAGE SHOP — what the garage sells (the menus of the parts tapped in garaza.html), read from the game's list of parts
   (js/data/deli.js, DELI_DATA: the same list the cars draw their parts from, docs/deli.md): for the elements the garage shows (on the
   regal, the cabinet and in its drawers, the circles) their short names, the game's upgrade each counts toward (k: motor, gume, zavore, aero; none: looks and
   small things), four categories (the menu's tabs) of four options each, from the cheapest to the dearest. Each option: [Slovenian,
   English] name, its price in euros, what it gives ([sl, en]), its number (the power, grip or braking it adds in %: from what it
   gives; the tyres none, their tab says it), 1 if it stands in the garage (the regal). An option's number in the list (docs/deli.md:
   1 .. 16) is its tab × 4 + its place + 1. Read by js/garage.js.
   The prices of the game's four upgrade levels too (B488, the user's choice 23. 12. 2026: the garage's prices everywhere; B665, 24. 12.:
   the parts of the four upgrades dearer on a dear car, carK; B718, 24. 12.: the looks too, by the same carK; a level bought in the game fits parts worth no more than was paid,
   levelSet): price, levelPrice, upgPrice below, read by js/garage.js and by the game's upgrade screen (js/game.js).
   ========================================================================= */
(function () {
  'use strict';
  // (the elements: their short names in the menu, the upgrade each counts toward)
  const SHOWN = { gume: [['Gume', 'Tyres'], 'gume'], platisca: [['Platišča', 'Rims'], ''], auspuh: [['Auspuh', 'Exhaust'], 'motor'], krilo: [['Zadnje krilo', 'Rear wing'], 'aero'],
    aero: [['Aero paket', 'Aero kit'], 'aero'], filter_zraka: [['Filter zraka', 'Air filter'], 'motor'], cip: [['Čip', 'ECU chip'], 'motor'], turbo: [['Turbo', 'Turbo'], 'motor'],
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
    EL[e.id] = { n: S[0], k: S[1], c: e.kategorije.map(k => [[k.ime, k.ime_en], k.moznosti.map(m => { const o = [[m.ime, m.ime_en], m.cena_eur, [m.kaj_nudi || '', m.kaj_nudi_en || ''], pct(m.kaj_nudi)]; if (m.na_regalu) o.push(1); return o; })]) }; }
  // THE PARTS IN THE AIR (odločitev 24. 12.: the garage's wind tunnel plays when such a part is bought, js/garage.js): ONE list for every
  // element of the game's list of parts (the ones the garage does not sell yet too, and what is added to it later) and every vehicle.
  // A row: the element ('*': any of them), the words in an option's Slovenian name and what it gives (none: every option of the element):
  // the wings and the spoilers, the aero kits (the front spoiler, the sills, the diffuser, the bumpers), the roof scoops, a bonnet with
  // vents or a scoop, a grille with slats; of any element an option with a spoiler, a diffuser, a deflector, sills, a bumper or less drag
  const ZRAK = [['krilo'], ['aero'], ['stresna_zajemalka'], ['hauba', /zajemalk|(^|[^a-zčšž])rež/], ['maska', /(^|[^a-zčšž])rež/],
    ['*', /spojler|difuzor|deflektor|manj upora|\b(prag|pragi|pragovi)\b|odbijač(?![a-zčšž])/]];
  const AIR = {}; for (const e of DATA.elementi) AIR[e.id] = e.kategorije.map(k => k.moznosti.map(m => { const s = ((m.ime || '') + ' · ' + (m.kaj_nudi || '')).toLowerCase();
    return ZRAK.some(([id, w]) => (id === '*' || id === e.id) && (!w || w.test(s))); }));
  const zrak = (el, t, j) => !!(AIR[el] && AIR[el][t] && AIR[el][t][j]);   // (el: the element, t: its tab, j: its place)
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
  // za videz: dražji pri dražjih avtih«), by the same carK. FLAT: the four that are neither (no look on the car, no upgrade's level: the
  // battery's kilograms, the suspension's grip) keep the shop's price on every car, as before
  const FLAT = { akumulator: 1, vzmeti: 1, amortizerji: 1, stabilizatorji: 1 };
  const full = (el, t, j, id) => { const p = EL[el].c[t][1][j][1]; return FLAT[el] ? p : forCar(p, id); };
  const price = (el, t, j, id) => { const p = full(el, t, j, id); return el === 'gume' && EL[el].c[t][1][j][4] ? round(p * PROMO) : p; };
  // the cheapest parts of the shop that give exactly level n (1 .. 3) of an upgrade (motor, gume, zavore, aero) on the car id: { cost, parts:
  // { element: [t, j] } }, or null (the tyres: the cheapest of that category; the rest: at most one option of each element that counts
  // toward it, their numbers summed from LV[k][n - 1] up to the next level). own(el, t, j): a part the car has, free; on: the parts on the
  // car, of sets that cost the same the one that changes the fewest of them
  function cheapest(k, n, id, own, on) {
    const at = (el, t, j) => own && own(el, t, j) ? 0 : price(el, t, j, id), same = (el, v) => { const w = on && on[el]; return !on || (v ? !!w && w[0] === v[0] && w[1] === v[1] : !w); };
    let best = null; const take = (q) => { if (!best || q.cost < best.cost || (q.cost === best.cost && q.ch < best.ch)) best = q; };
    if (k === 'gume') { if (EL.gume && EL.gume.c[n]) EL.gume.c[n][1].forEach((o, j) => take({ cost: at('gume', n, j), ch: same('gume', [n, j]) ? 0 : 1, parts: { gume: [n, j] } })); return best; }
    if (!LV[k] || LV[k][n - 1] == null) return null;
    let st = new Map([[0, { cost: 0, ch: 0, parts: {} }]]);   // (the numbers' sum, in tenths → the cheapest parts that give it)
    for (const el in EL) { if (EL[el].k !== k) continue; const nx = new Map();
      const put = (sum, a, v, p) => { const q = { cost: a.cost + p, ch: a.ch + (same(el, v) ? 0 : 1) }, w = nx.get(sum); if (w && (w.cost < q.cost || (w.cost === q.cost && w.ch <= q.ch))) return; q.parts = v ? Object.assign({}, a.parts, { [el]: v }) : a.parts; nx.set(sum, q); };
      for (const [sum, a] of st) { put(sum, a, null, 0); EL[el].c.forEach((c, t) => c[1].forEach((o, j) => put(sum + Math.round(o[3] * 10), a, [t, j], at(el, t, j)))); }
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
  globalThis.GarageShop = { EL, SERVICE, ZRAK, zrak, PROMO, LV, FLAT, round, carK, forCar, full, price, levelPrice, upgPrice, levelSet };
})();
