/* =========================================================================
   GARAGE SHOP — what the garage sells (the menus of the parts tapped in garaza.html), read from the game's list of parts
   (js/data/deli.js, DELI_DATA: the same list the cars draw their parts from, docs/deli.md): for the elements the garage shows (on the
   regal, the cabinet and in its drawers, the circles) their short names, the game's upgrade each counts toward (k: motor, gume, zavore, aero; none: looks and
   small things), four categories (the menu's tabs) of four options each, from the cheapest to the dearest. Each option: [Slovenian,
   English] name, its price in euros, what it gives ([sl, en]), its number (the power, grip or braking it adds in %: from what it
   gives; the tyres none, their tab says it), 1 if it stands in the garage (the regal). An option's number in the list (docs/deli.md:
   1 .. 16) is its tab × 4 + its place + 1. Read by js/garage.js.
   The prices of the game's four upgrade levels too (B488, the user's choice 23. 12. 2026: the garage's prices everywhere): price,
   levelPrice, upgPrice below, read by js/garage.js and by the game's upgrade screen (js/game.js).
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
  // an option's price in the shop (el: the element, t: its tab, j: its place)
  const price = (el, t, j) => { const o = EL[el].c[t][1][j]; return el === 'gume' && o[4] ? round(o[1] * PROMO) : o[1]; };
  // the price of level n (0 .. 3) of an upgrade (motor, gume, zavore, aero): the cheapest parts of the shop that give it (the tyres: the
  // cheapest of that category; the rest: at most one option of each element that counts toward it, their numbers summed past LV[k][n - 1]);
  // 0 for the stock level or a shop without such parts
  const LP = {};
  function levelPrice(k, n) {
    if (!(n > 0)) return 0; const key = k + n; if (LP[key] != null) return LP[key];
    let best = Infinity;
    if (k === 'gume') { if (EL.gume && EL.gume.c[n]) EL.gume.c[n][1].forEach((o, j) => { best = Math.min(best, price('gume', n, j)); }); }
    else if (LV[k] && LV[k][n - 1] != null) {
      let st = new Map([[0, 0]]);   // (the numbers' sum, in tenths → the cheapest parts that give it)
      for (const el in EL) { if (EL[el].k !== k) continue; const nx = new Map(st);
        EL[el].c.forEach((c, t) => c[1].forEach((o, j) => { const p = price(el, t, j), d = Math.round(o[3] * 10); for (const [sum, cost] of st) { const q = sum + d; if (!(nx.get(q) <= cost + p)) nx.set(q, cost + p); } }));
        st = nx; }
      for (const [sum, cost] of st) if (sum >= LV[k][n - 1] * 10 && cost < best) best = cost;
    }
    return (LP[key] = Number.isFinite(best) ? best : 0);
  }
  // the price of an upgrade from level `from` to level `to`: what the higher level costs over the one the car has
  const upgPrice = (k, from, to) => Math.max(0, levelPrice(k, to) - levelPrice(k, from));
  // (globalThis: the page's window; the tests' sandbox that loads index.html's scripts before the core has none)
  globalThis.GarageShop = { EL, SERVICE, ZRAK, zrak, PROMO, LV, round, price, levelPrice, upgPrice };
})();
