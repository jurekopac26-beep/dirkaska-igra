/* =========================================================================
   GARAGE — the garage page (garaza.html): the cars, their parts, service and paint, the money. The pictures and the animations are
   Garage3D's; this file keeps the garage's state (the real profile: the career's coins, cars and upgrades, shared with the game; or a mockup's test
   profile with its own money), the page's
   buttons over the picture and the menu of a tapped part (GarageShop's prices: four tabs, four tiles).
   ========================================================================= */
(function () {
  'use strict';
  const tr = (s, ...a) => Lang.tr(s, ...a);
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  const num = (n) => Lang.thou(n);
  const eur = (n) => Lang.eur(n);   // (as the game's: the coins, 2.500 🪙 / 2,500 🪙, the coin not on its own line)
  const L2 = (p) => p[Lang.cur === 'en' ? 1 : 0];   // (a [Slovenian, English] pair in the page's language)
  const MODELS = Core.MODELS, PRICE = Core.CAREER.car, EL = GarageShop.EL;
  // the game's colours (game.js PLAYER_COLORS), their names
  const COLORS = [[0xd81f2a, 'Rdeča'], [0xf5f5f0, 'Bela'], [0x1c5fd6, 'Modra'], [0xf2c230, 'Rumena'], [0x5c6168, 'Grafitna'], [0x2fa84f, 'Zelena'], [0xff7a1a, 'Oranžna'], [0x8e3bd6, 'Vijolična'],
    [0xb8bcc2, 'Srebrna'], [0x7d8288, 'Siva'], [0x4a78b5, 'Srednje modra'], [0xa83248, 'Bordo'], [0x1fb5b0, 'Turkizna'], [0xf06aa8, 'Roza'], [0xa6d62b, 'Limeta'], [0xb07a3c, 'Bronasta'],   // (these eight: docs/novosti-e.md Novost 1, V3)
    [0x8fa9c4, 'Jeklena'], [0xc9cdd2, 'Srebrna'], [0xa0a5ab, 'Siva']];
  // the colours offered, as game.js COLOR_OFFER: 16, 17, 18 instead of 4, 8, 9, which stay only on what the player already painted so
  const OFFER = [0, 1, 2, 3, 16, 5, 6, 7, 17, 18, 10, 11, 12, 13, 14, 15], offer = (k) => k == null || k < 0 || OFFER.includes(k) ? OFFER : OFFER.concat(k);
  const CSS = (h) => '#' + h.toString(16).padStart(6, '0');
  // the cars in the game's display order (game.js's car screen: by category in Core.CATS' order, in each the cheapest first (the career
  // price), then by id); a retired model never listed (a stored one is its heir's, Core.heirOf)
  const CAT_IDS = Core.CATS.map(c => c.id), catIx = (M) => { const i = CAT_IDS.indexOf(M.cat); return i < 0 ? CAT_IDS.length : i; };
  const ORDER = MODELS.filter(M => !M.retired).sort((A, B) => (PRICE[A.id] || 0) - (PRICE[B.id] || 0) || catIx(A) - catIx(B) || (A.id < B.id ? -1 : A.id > B.id ? 1 : 0)).map(M => M.id);
  const model = (id) => MODELS.find(m => m.id === id);
  // »Kamioni«: the category tovornjaki (titan, kamen, cisterna, zrcalni) and six more by id (user 15. 12. 2026, decision 12; the later monster trucks as GOLJAT: 10 vehicles,
  // GOZDAR and SUPERKOMBI stay under »Avti«); all the rest under »Avti«; change only here
  const KAMIONI = ['tovornjaki'], KAMIONI_ID = ['goljat', 'mamut', 'nosorogmt', 'slonmt', 'tur', 'truck'];
  const isTruck = (id) => { const M = model(id); return !!M && (KAMIONI.includes(M.cat) || KAMIONI_ID.includes(M.id)); };
  // the cars « » step through: only the shown car's own half (25. 12. 2026, the button with the car and the truck, #g-vrsta: »Osebna
  // vozila«, »Velika vozila«); a new vehicle of the category tovornjaki is among the large ones by itself
  const ROWS = [ORDER.filter(id => !isTruck(id)), ORDER.filter(isTruck)], half = (id) => (isTruck(id) ? 1 : 0), row = (id) => ROWS[half(id)];
  const lastOf = (a) => ROWS.map((R, h) => (Array.isArray(a) && R.includes(a[h]) ? a[h] : ''));   // (the car shown last in each half)
  const heirId = (id) => { const M = model(id); return M ? Core.heirOf(M).id : id; };
  // each car's colour in a new profile: every car's own, so that a new car or a new order changes nobody's (only a car not
  // written here gets one by its place in the order; tests/garaza-barve.test.js); the older cars' are those they had by their place
  // in the garage's order before the table (the traffic's, pdruzinski … pterenec, are not in the garage)
  const COLOR0 = {
    pico: 2, kaze: 0, muscle: 6, strega: 3, vortex: 1, truck: 4, rally: 1, ev: 5, formula: 0, lm: 2, mrozdirka: 10, sovadirka: 0, los4x4: 6, mamut: 3, nosorogmt: 10,
    slonmt: 10, hudournik: 8, srsen: 14, kolibri: 1, raketa: 3, pdruzinski: 2, pelektricni: 3, pkompaktni: 4, pkompaktnix: 5, pkupex: 6, plimuzina: 7, pmalix: 8, pmestni: 9,
    pobli: 10, pokrogli: 11, postri: 12, pterenec: 13, kuna: 5, miska: 6, levs: 8, levk: 9, osa: 10, lisica: 2, sokol: 12, ris: 0, merjasec: 2, panter: 3, sakal: 8,
    jelen: 12, modras: 11, kondor: 15, perun: 6, skorpijon: 7, jastreb: 4, gad: 9, blisk: 4, zlatica: 7, skobec: 13, mrmot: 15, lev: 1, gams: 4, zmaj: 6, hrosc: 4, tur: 15,
    medved: 10, gozdar: 13, pescenjak: 8, mravlja: 0, kozorog: 5, strelica: 1, tornado: 3, bizon: 9, orel: 11, tiger: 12, titan: 10, kamen: 2, cisterna: 3, zrcalni: 5,
    jezek: 7, vidra: 1, vran: 14, predsednik: 6, goljat: 14, superkombi: 5,
  };
  const color0 = (id) => OFFER[COLOR0[id] != null ? COLOR0[id] : ORDER.indexOf(id) % OFFER.length];   // (a place in OFFER: a new car never gets a colour no longer offered)
  const FREE = ['levs', 'kaze', 'muscle'];   // (the free game's cars; the rest come with the full game)
  // service: w = 1 - the row's state; f = (the car's worth / 68.000)^0.8 (the wash ^0.3); the wash (20 + 280 w) f, the body (150 +
  // 15.000 w^1.6) f, the engine and its oil (180 + 9.000 w^1.8) f; under 1.000 to 10, over it to 50 (coins); a full service 15 % off;
  // under 2 % wear it is free (nacrti/cene/ekonomija.json)
  const SRV = [
    { id: 'clean', a: 20, b: 280, p: 1, e: 0.3 },
    { id: 'body', a: 150, b: 15000, p: 1.6, e: 0.8 },
    { id: 'engine', a: 180, b: 9000, p: 1.8, e: 0.8 },
  ];
  const round = GarageShop.round;   // (under 1.000 to 10, over it to 50 coins: js/garage-shop.js)
  const fullPrice = (ps) => { const q = ps.filter(p => p > 0), s = q.reduce((a, b) => a + b, 0); return q.length > 1 ? round(s * 0.85) : s; };   // (more than one: 15 % off)
  // (the game's four upgrades from the parts fitted: the tyres' category; the power, the grip of the aero kit and the wing, the braking
  // they add (%) past each level's threshold)
  const LV = GarageShop.LV;   // (js/garage-shop.js; the aero kits STREET, SPORT, RACE: levels 1, 2, 3)
  // (the regal's parts by their plates: the element, the option's English name; the maquettes' kits)
  const REGAL = { SNOW: ['gume', 'Snow'], 'TRACK SLICK': ['gume', 'Track Slick'], MOUNTAIN: ['gume', 'Mountain'],
    SPORT: ['auspuh', 'Sport'], CARBON: ['auspuh', 'Carbon'], RACE: ['auspuh', 'Racing'], TWIN: ['auspuh', 'Dual'], TITANIUM: ['auspuh', 'Titanium'], STRAIGHT: ['auspuh', 'Straight'],
    'CHROME 3-SPOKE': ['platisca', 'Chrome, 3 spokes'], 'GOLD 5-SPOKE': ['platisca', 'Gold, 5 spokes'], 'ORANGE 10-SPOKE': ['platisca', 'Orange, 10 spokes'], 'BLACK MESH': ['platisca', 'Black mesh'],
    'AIR FILTER': ['filter_zraka', 'Air filter'], 'ECU CHIP': ['cip', 'Chip'], TURBO: ['turbo', 'Turbo'], 'LIGHT BATTERY': ['akumulator', 'Light battery'], SPRINGS: ['vzmeti', 'Springs'],
    DAMPERS: ['amortizerji', 'Coilovers'], 'ANTI-ROLL BARS': ['stabilizatorji', 'Anti-roll bars'], 'SPORT PADS': ['zavore', 'Sport pads'], 'FUEL CAP': ['zamasek', 'Anodised red'], 'TYRE SMOKE': ['dim_gum', 'Blue'],
    DUCKTAIL: ['krilo', 'Ducktail'], 'SHORT WING': ['krilo', 'Short wing'], 'LOW WING': ['krilo', 'Low wing'], 'GT WING': ['krilo', 'GT wing'], 'DOUBLE WING': ['krilo', 'Double wing'] };
  // (the cabinet's drawers, sklop 6d: each element's four parts in it (the options' English names), as Garage3D's DRW lays them out: the
  // concept's mn/predali_pred_po with the user's four to a drawer (the chrome indicators, the bolt, the sport discs))
  const DRAWER = { zarometi: ['LED', 'Yellow', 'Smoked', 'Bi-LED'], luc_pod_avtom: ['Blue', 'RGB strips', 'Running rainbow', 'Red'], zadnje_luci: ['Smoked', 'LED', 'OLED', 'LED strip'],
    zmigavci: ['Clear', 'LED, clear', 'Sequential', 'Chrome'], maska: ['Honeycomb', 'Mesh', 'Chrome', 'Carbon'], celjusti: ['Red', 'Yellow', 'Gold', 'Body colour'],
    nalepke: ['Flames', 'Chequers', 'Star', 'Big bolt'], zavore: ['Sport pads', 'Sport discs', 'Racing discs', 'Ceramic'] };
  // (a regal's part the shop sells: every plate's element in the game's list of parts (in the horn's place the fuel cap: the game has no
  // horn, docs/deli.md, the user's choice 2. 11. 2026))
  const sold = (n) => !!(REGAL[n] && EL[REGAL[n][0]]);
  // (the user's choice »Skrij neprikazljive«, #1766 17. 12. 2026: a car that draws its own kit (M.kit) is offered only the parts it draws
  // (its def's mounts ∩ DELI.has: a mount added later, the part's menu there by itself); a part DELI never draws (the service) as before;
  // a car without a kit (its parts the garage's own levels) every part)
  // (K110, 24. 12. 2026: an old body without a kit that has mounts of its own (js/deli/stara.js: its def.mounts.lupina) the same: only what it
  // draws; an old body without mounts every part, as before)
  // (the user's choice, K195 24. 12. 2026: FORMULA ORKAN, TAIFUN LM and SAMUM 4x4 offer the tyres, the brakes and the aero kit as any other
  // car, with a mount for them or without: their effect and the garage's own look of the level (js/garage3d.js partsFor))
  // (24. 12. 2026, the user: »menjaš vse elemente na vseh vozilih«: the rims on the three and the wing on the two that have no mount for it too,
  // as before their mounts; and on every car a part it already has, mount or not: to change it or take it off, owned())
  // (K278, 25. 12. 2026: a tap on the calipers opens their menu on every car, so the calipers on the three too, as before their mounts)
  const VEDNO = { formula: ['gume', 'zavore', 'celjusti', 'aero', 'platisca', 'krilo'], lm: ['gume', 'zavore', 'celjusti', 'aero', 'platisca', 'krilo'], truck: ['gume', 'zavore', 'celjusti', 'aero', 'platisca'] };
  const owned = (el, id) => { const k = S.cars[id || S.car]; return !!(k && k.parts && k.parts[el]); };
  const place = (el, id) => { const Mm = model(id || S.car); if (Mm && VEDNO[Mm.id] && VEDNO[Mm.id].includes(el)) return true; if (!Mm || typeof DELI === 'undefined' || !DELI.has(el)) return true; const mt = DELI.mounts(Mm); if (!Mm.kit && !(mt && mt.lupina)) return true; return !!(mt && mt[el]); };
  const shows = (el, id) => place(el, id) || owned(el, id);
  const findOpt = (el, en) => { const E = EL[el]; for (let t = 0; t < 4; t++) { const j = E.c[t][1].findIndex(o => o[0][1] === en); if (j >= 0) return [t, j]; } return null; };
  // (the stock part among the options (the tyres': Touring, docs/deli.md); what is on a car: its own part, else that one)
  const STOCK = { gume: findOpt('gume', 'Touring') }, has = (c, el) => c.parts[el] || STOCK[el] || null, isStock = (el, v) => !!v && !!STOCK[el] && STOCK[el][0] === v[0] && STOCK[el][1] === v[1];
  const opt = (el, t, j) => EL[el].c[t][1][j];
  // (P861, the user's choice A 16. 12. 2026: the four light drawers, each four kinds of its part: the car's own (»✓ imaš«) and three to
  // buy, each an option of the game's list (its look on the car, its cell in the drawer) under the drawer's own name and price; kinds as
  // sold everywhere (halogen, xenon, LED lamps, yellow rally lamps; one-colour, RGB and running underglow strips; bulb, LED, OLED tail
  // lamps; amber bulbs, clear glass, LED, sequential indicators), no makes)
  const D4 = { zarometi: [[['Halogen', 'Halogen']], [['Xenon', 'Xenon'], 'Bi-LED', 4000], [['LED', 'LED'], 'LED', 8000], [['Rally', 'Rally'], 'Yellow', 12000]],
    luc_pod_avtom: [[['Brez', 'None']], [['Enobarvna', 'One colour'], 'Blue', 2000], [['Barvna RGB', 'RGB'], 'RGB strips', 4000], [['Tekoča mavrica', 'Running rainbow'], 'Running rainbow', 6000]],
    zadnje_luci: [[['Žarnice', 'Bulbs']], [['LED', 'LED'], 'LED', 3000], [['LED-trak', 'LED strip'], 'LED strip', 6000], [['OLED', 'OLED'], 'OLED', 9000]],
    zmigavci: [[['Oranžne žarnice', 'Amber bulbs']], [['Prozorni', 'Clear'], 'Clear', 1500], [['LED', 'LED'], 'LED, clear', 3000], [['Tekoči', 'Sequential'], 'Sequential', 5000]] };
  // (a part with no drawer or shelf of its own: the menus its link is in, the first of them the car shows; the tyres' and the rims' are on every car)
  const REL = { relijske_luci: ['zarometi', 'platisca'], matice: ['platisca'], vlecne_kljuke: ['zadnje_luci', 'gume'], lovilci_blata: ['gume'], soncni_pas: ['zatemnitev', 'gume'], zaluzije: ['zatemnitev', 'gume'], crte: ['nalepke', 'gume'], antena: ['ogledala', 'gume'] };
  // (24. 12. 2026: what no tap finds on a car, by a link too, out of its tyres' menu (every car has it): no mirrors or bumper as sold, no
  // glass in the doors, no filter in the bay, the grille one with the tilting bonnet, no roof part to tap on a body without a kit or a short roof)
  const REL_GUME = { aero: ['formula', 'lm', 'truck', 'muscle', 'kaze', 'ev', 'rally', 'hudournik', 'pescenjak', 'srsen', 'bizon'],
    filter_zraka: ['formula', 'lm', 'muscle', 'kaze', 'ev', 'rally', 'srsen', 'titan', 'cisterna'],
    ogledala: ['truck', 'muscle', 'kaze', 'ev', 'rally', 'slonmt', 'nosorogmt', 'mamut', 'goljat', 'strelica', 'hudournik', 'pescenjak', 'hrosc', 'srsen', 'blisk', 'bizon', 'titan', 'cisterna'],
    zatemnitev: ['levk', 'goljat', 'strelica', 'pescenjak', 'sovadirka', 'gad', 'blisk', 'bizon', 'lisica'], maska: ['kamen', 'zrcalni'],
    streha: ['muscle', 'kaze', 'ev', 'rally'], stresna_zajemalka: ['muscle', 'kaze', 'ev', 'rally', 'jelen', 'tiger'] };
  const relOf = (el, id) => Object.keys(REL).filter(e => EL[e] && shows(e, id) && REL[e].find(h => EL[h] && shows(h, id)) === el)
    .concat(el === 'gume' ? Object.keys(REL_GUME).filter(e => EL[e] && (REL_GUME[e].includes((model(id || S.car) || {}).id) ? shows(e, id) : owned(e, id) && !place(e, id))) : []);   // (a part it has with no place for it: to change it or take it off)
  const D4P = {};
  for (const el in D4) { if (!EL[el]) { delete D4[el]; continue; } for (const q of D4[el]) if (q[1]) { q[3] = findOpt(el, q[1]); if (q[3]) D4P[el + ':' + q[3]] = q[2]; } }
  // (an option's price for a car (none: the one on the table): the drawer's own, else the shop's, GarageShop.price: every part dearer on a
  // dear car (the upgrades' B665, the looks and the drawers' own B718: GarageShop.forCar), the tyres on the regal on offer, 20 % off)
  const price = (el, t, j, id) => { const d = D4P[el + ':' + t + ',' + j]; return d ? GarageShop.forCar(d, id || S.car) : GarageShop.price(el, t, j, id || S.car); };

  /* ---------------- the state: money, the cars (bought or not), each car's parts, wear and colour ---------------- */
  // Two kinds of profile. The real one (mode 'game', the default: odlocitve denarnica-mockup 1) is the career's (tdgp-career, js/game.js):
  // its coins, the cars bought and their four upgrade levels are the game's, bought here or there (what is bought in the garage the career
  // has and the other way round); what only the garage knows of each car (its parts, colour, wear) is kept in the career too (career.garage).
  // The mockup's three (a new player, the full game, a veteran) keep their own test money and cars in apex-garage, apart from the game.
  const KEY = 'apex-garage', CKEY = 'tdgp-career', CAR0 = Core.CAREER.car0;
  const carNew = (id, own) => ({ own: !!own, parts: {}, have: {}, color: color0(id), stripe: true, sc: -1, num: 0, cond: { clean: 1, body: 1, engine: 1 } });
  // (the parts a car has bought, each element's options 1 .. 16 (have): a part taken off stays that car's, fitted again free (the user's
  // choice 2. 11. 2026, NAMESTI); every part on the car is among them)
  const optN = (v) => v[0] * 4 + v[1] + 1;
  const haveAdd = (k, el, v) => { if (!v || !EL[el] || isStock(el, v)) return; const a = k.have[el] || (k.have[el] = []), n = optN(v); if (!a.includes(n)) a.push(n); };
  const haveIt = (k, el, v) => !!v && (isStock(el, v) || !!(k.have[el] && k.have[el].includes(optN(v))));
  const haveFitted = (k) => { for (const el in k.parts) haveAdd(k, el, k.parts[el]); };
  // (a car's parts, colour and wear as saved: { deli, color, stripe, cond }; izb: the colour the player's own pick, kept on a car not bought in its factory colour too, B860)
  const carFrom = (o, c) => { o.parts = fromDeli(c.deli); if (c.wreck && typeof c.wreck === 'object') o.wreck = c.wreck; else delete o.wreck;   // (point 16 A: the race's damage, kept till the service)
    o.color = Number.isInteger(c.color) && c.color >= 0 && c.color < COLORS.length ? c.color : o.color; if (c.izb === true) o.izb = true; else delete o.izb; o.stripe = c.stripe !== false; o.sc = Number.isInteger(c.sc) && c.sc >= 0 && c.sc < COLORS.length ? c.sc : -1; o.num = Number.isInteger(c.num) && c.num >= 1 && c.num <= 99 ? c.num : 0;
    o.have = {}; if (c.have && typeof c.have === 'object') for (const el in c.have) if (EL[el] && Array.isArray(c.have[el])) o.have[el] = c.have[el].filter((n, i, a) => Number.isInteger(n) && n >= 1 && n <= 16 && a.indexOf(n) === i);
    for (const k of ['clean', 'body', 'engine']) o.cond[k] = c.cond && Number.isFinite(c.cond[k]) ? Math.min(1, Math.max(0, c.cond[k])) : o.cond[k]; };
  // (a save kept safe as the game's: a full storage makes room by dropping ghosts, js/shramba.js)
  const keepItem = (k, v) => { try { if (typeof Shramba !== 'undefined') Shramba.keep(k, v); else localStorage.setItem(k, v); } catch (_) { } };
  // (the veteran's test money (the user's wish 9. 11. 2026, to test with: any car can be bought): the dearest car, every part for it (all 16
  // options of each element the shop sells, js/data/deli.js) and its paint, up to the next 100.000 (2.100.000 with the cars and parts of
  // 9. 11. 2026); a veteran saved before it (no vm) gets it once when opened again, one saved since keeps what it has left)
  const VET_V = 3;   // (3: B718, the looks dearer on the dearest car)
  function vetMoney() { const top = ORDER.reduce((a, id) => (PRICE[id] || 0) > (PRICE[a] || 0) ? id : a, ORDER[0]);
    let s = (PRICE[top] || 0) + paintPrice(top);
    for (const el in EL) if (el !== 'barva') EL[el].c.forEach((c, t) => c[1].forEach((o, j) => { s += price(el, t, j, top); }));
    return Math.ceil(s / 100000) * 100000; }
  // the race's damage for the look alone (the game's tdgp-skoda, js/game.js skodaVid: every car the player ended a race in, bought or
  // not): the mockup's profiles show it on any car, the real one on a car not bought (its own cars: the career's record); Popravi and
  // Pranje take it off again (vidOut, with each save)
  const VKEY = 'tdgp-skoda', vidRead = () => { try { const v = JSON.parse(localStorage.getItem(VKEY) || 'null'); return v && typeof v === 'object' && !Array.isArray(v) ? v : {}; } catch (_) { return {}; } };
  const skodaIz = (s) => typeof Shramba !== 'undefined' ? Shramba.skodaCista(s) : null;   // (a record as read, safe to draw)
  const vidIn = (d, all) => { const V = vidRead(); for (const id of ORDER) { const k = d.cars[id]; if (k && (all || !k.own) && skodaIz(V[id])) k.skoda = skodaIz(V[id]); } return d; };
  function vidOut() { const V = vidRead(); let n = 0; for (const id of ORDER) { const k = S.cars[id]; if (!V[id] || k.kar) continue; if (!k.skoda) { delete V[id]; n++; } else if (S.mode !== 'game' || !k.own) { if (V[id] !== k.skoda && JSON.stringify(V[id]) !== JSON.stringify(k.skoda)) { V[id] = k.skoda; n++; } } }
    if (n) keepItem(VKEY, JSON.stringify(V)); }
  // a test profile with the career ON: the career's cars wear the career's damage here too (its cond, wreck and last race's record), as the
  // menu shows them and the race drives them; Popravi and SERVIS repair them in the career, for the career's price and from its coins
  // (karOut). kar: the profile's own state of the car, kept for save(); the career off: nothing of it, the profile's own damage alone
  function karIn(d) {
    const c = careerRead(); if (!c.on || !Array.isArray(c.cars)) return d;
    const gc = c.garage && c.garage.cars && typeof c.garage.cars === 'object' ? c.garage.cars : {}, sk = c.skoda && typeof c.skoda === 'object' ? c.skoda : {};
    for (const id of new Set(c.cars.map(heirId))) { const k = d.cars[id], g = gc[id] && typeof gc[id] === 'object' ? gc[id] : {}; if (!k) continue;
      k.kar = { cond: k.cond, wreck: k.wreck || null }; k.cond = { clean: 1, body: 1, engine: 1 };
      for (const q in k.cond) if (g.cond && Number.isFinite(g.cond[q])) k.cond[q] = Math.min(1, Math.max(0, g.cond[q]));
      if (g.wreck && typeof g.wreck === 'object') k.wreck = g.wreck; else delete k.wreck;
      const s = skodaIz(sk[id]); if (s) k.skoda = s; else delete k.skoda; }
    return d;
  }
  // and the repair back into the career (p: its price): the coins, the car's cond, wreck and record; the look's record with it (tdgp-skoda), so
  // that the garage, the menu and the race all have it repaired. Nothing else of the career changes
  function karOut(id, p) {
    const k = S.cars[id], c = careerRead(), g = c.garage && c.garage.cars && c.garage.cars[id]; if (!k || !k.kar) return;
    if (p > 0) c.money = Math.max(0, Math.round(c.money) - p);
    if (g && typeof g === 'object') { g.cond = Object.assign({}, k.cond); if (k.wreck) g.wreck = k.wreck; else delete g.wreck; }
    const sk = c.skoda && typeof c.skoda === 'object' ? c.skoda : {}, V = vidRead(); if (k.skoda) sk[id] = V[id] = k.skoda; else { delete sk[id]; delete V[id]; }
    if (Object.keys(sk).length) c.skoda = sk; else delete c.skoda;
    keepItem(CKEY, JSON.stringify(c)); keepItem(VKEY, JSON.stringify(V));
  }
  const imam = (c) => c.own || !!c.kar;   // (a car to service: the profile's own, or the career's)
  const denarZa = (c) => { if (!c.kar) return S.money; const m = careerRead().money; return Number.isFinite(m) ? Math.max(0, Math.floor(m)) : 0; };   // (whose coins pay its service)
  const profile = (mode) => karIn(profil0(mode));
  function profil0(mode) {   // the mockup's three profiles: a new player (free), the full game, a veteran
    const S = { v: 2, mode, money: 11500, car: 'levs', cars: {}, rent: null, lang: S0lang(), sound: S0sound(), guide: 0, flag: '' };
    for (const id of ORDER) S.cars[id] = carNew(id, id === 'levs');
    S.cars.levs.cond = { clean: 0.35, body: 0.6, engine: 0.42 };
    if (mode === 'vet') {
      S.money = vetMoney(); S.vm = VET_V; S.car = 'kaze';
      const set = (id, P, c) => { const k = S.cars[id]; k.own = true; for (const el in P) { const o = findOpt(el, P[el]); if (o) k.parts[el] = o; } if (c) k.cond = c; };
      set('levs', { turbo: 'Turbo', cip: 'Chip', gume: 'Track Semi-slick', zavore: 'Sport pads', krilo: 'Arch' }, { clean: 0.9, body: 0.85, engine: 0.8 });
      set('kaze', { turbo: 'Turbo kit', cip: 'Stage 3 map', auspuh: 'Titanium', gume: 'Track Slick', zavore: 'Racing discs', aero: 'Sport', krilo: 'GT wing' }, { clean: 0.55, body: 0.72, engine: 0.66 });
      set('muscle', { auspuh: 'Dual', gume: 'Premium Summer' }); set('merjasec', { aero: 'Street', gume: 'Street Semi-slick' }); set('ris', {}); set('rally', { gume: 'Rally Gravel', zavore: 'Slotted discs' }, { clean: 0.2, body: 0.5, engine: 0.7 }); set('ev', { cip: 'Stage 1 map' });
    }
    return vidIn(S, true);
  }
  // (the game's colour (its car screen's, tdgp-settings; none: its first, red): an owned car the garage has not saved yet is drawn in it)
  function S0color() { try { const s = JSON.parse(localStorage.getItem('tdgp-settings') || 'null'), k = s && s.color; if (Number.isInteger(k) && k >= 0 && k < COLORS.length) return k; } catch (_) { } return 0; }
  function S0lang() { try { const s = JSON.parse(localStorage.getItem('tdgp-settings') || 'null'); if (s && s.lang === 'en') return 'en'; } catch (_) { } return 'sl'; }
  // (the garage has no sound button of its own: on or off as the game's Zvok; one muted here before by the old button is heard again)
  function S0sound() { try { const s = JSON.parse(localStorage.getItem('tdgp-settings') || 'null'); if (s && s.sound != null) return !!+s.sound; } catch (_) { } return true; }
  let S = null;
  // (a car's parts as the game's contract has them (docs/deli.md): { element: its option 1 .. 16 }; here [tab, place] each)
  const toDeli = (parts) => { const o = {}; for (const el in parts) o[el] = parts[el][0] * 4 + parts[el][1] + 1; return o; };
  // (EL's own keys only: a broken save's '__proto__' would become the parts' prototype and stop the garage, B432)
  const fromDeli = (deli) => { const o = {}; for (const el in deli || {}) { const n = deli[el]; if (Object.prototype.hasOwnProperty.call(EL, el) && Number.isInteger(n) && n >= 1 && n <= 16) o[el] = [Math.floor((n - 1) / 4), (n - 1) % 4]; } return o; };
  // the page's own (the language, the guide seen, the track's flag, the mockup's row shown) from what was saved
  const pageOwn = (d, s) => { d.lang = s.lang === 'en' ? 'en' : 'sl'; d.demo = s.demo !== false; d.guide = s.guide ? 1 : 0; d.flag = typeof s.flag === 'string' ? s.flag : ''; d.last = lastOf(s.last); return d; };
  function load() {
    let s = null; try { s = JSON.parse(localStorage.getItem(KEY) || 'null'); } catch (_) { s = null; }
    // the real profile: a new player's, an older garage's (the mockup's only before: g unset), or chosen
    // (the test money in the address, js/denar.js: the real profile, to show it)
    if (!s || s.v !== 2 || !s.g || s.mode === 'game' || (typeof Denar !== 'undefined' && Denar.set)) { const d = fromCareer(); if (s && s.v === 2) pageOwn(d, s); else if (s && s.lang === 'en') d.lang = 'en'; return d; }
    if (!s.cars || !s.mode) { const d = profile(s.mode || 'full'); if (s.lang === 'en') d.lang = 'en'; return d; }
    const d = profil0(s.mode);
    const own = Object.keys(s.cars).filter(id => s.cars[id] && s.cars[id].own), owns = new Set(own.map(heirId)); Core.heirGarage({ cars: own, garage: { cars: s.cars } });   // (a retired model's: its heir's)
    for (const id of ORDER) { const c = s.cars[id], o = d.cars[id]; if (!c || typeof c !== 'object') continue; o.own = owns.has(id); carFrom(o, c); }
    d.money = Number.isFinite(s.money) ? Math.max(0, Math.round(s.money)) : d.money; d.car = ORDER.includes(heirId(s.car)) ? heirId(s.car) : d.car; pageOwn(d, s);
    if (d.mode === 'vet' && s.vm !== VET_V) d.money = Math.max(d.money, vetMoney());   // (a veteran saved before 9. 11. 2026: the new test money)
    if (!d.cars.levs.own) d.cars.levs.own = true;
    d.rent = rentFrom(s.rent, d); for (const id of ORDER) haveFitted(d.cars[id]);
    return karIn(d);
  }
  // (saved with each car's parts as the game's contract has them: deli; the real profile's in the career, apex-garage only the page's own)
  function save() { try {
    vidOut(); S.last = lastOf(S.last); S.last[half(S.car)] = S.car;
    if (S.mode === 'game') { toCareer(); keepItem(KEY, JSON.stringify({ v: 2, g: 1, mode: 'game', car: S.car, lang: S.lang, sound: S.sound, demo: S.demo, guide: S.guide, flag: S.flag, last: S.last })); return; }
    const cars = {}; for (const id in S.cars) { const c = Object.assign({}, S.cars[id], { deli: toDeli(S.cars[id].parts) }); delete c.parts; delete c.skoda; if (c.kar) { c.cond = c.kar.cond; if (c.kar.wreck) c.wreck = c.kar.wreck; else delete c.wreck; delete c.kar; } cars[id] = c; } keepItem(KEY, JSON.stringify(Object.assign({}, S, { g: 1, cars }))); } catch (_) { } }

  /* ---------------- the real profile: the career's (its coins, cars, upgrade levels) ---------------- */
  // (the career as saved; none yet: a new one, not started (on: false; the game starts it from here, js/game.js careerNew))
  // (a car rented for one race (RENT A CAR): one not owned, else none)
  const rentFrom = (r, d) => { const id = r && typeof r === 'object' ? heirId(r.id) : typeof r === 'string' ? heirId(r) : null; return id && ORDER.includes(id) && !d.cars[id].own ? id : null; };
  function careerRead() {
    let c = null; try { c = JSON.parse(localStorage.getItem(CKEY) || 'null'); } catch (_) { c = null; }
    // (v 1 and v 2: the career with the path of 1.0, career.pot of js/kariera.js; kept as it is, toCareer writes back only its own fields;
    // what the garage kept of a retired model: its heir's, Core.heirGarage)
    return c && typeof c === 'object' && (c.v === 1 || c.v === 2) ? Core.heirGarage(c) : { v: 1, on: false, money: Core.CAREER.start, cars: [CAR0], upg: {}, earned: 0, races: 0, wins: 0 };
  }
  // (a car's four levels in the career: its own (a retired model's: its heir's; both: the better of each), 0 .. 3)
  function careerUpg(c, id) { const L = { motor: 0, gume: 0, zavore: 0, aero: 0 }, U = c.upg && typeof c.upg === 'object' ? c.upg : {};
    for (const k in U) if (heirId(k) === id && U[k] && typeof U[k] === 'object') for (const u in L) { const v = U[k][u]; if (Number.isInteger(v) && v > L[u] && v <= 3) L[u] = v; }
    return L; }
  // the parts of a level the game set (bought in its upgrade screen): that upgrade's parts (the power: the filter, the chip, the turbo, the
  // exhaust; the grip: the kit and the wing; the braking: the brakes; the tyres) replaced by those of GarageShop.levelSet, never worth more
  // than was paid; the rest kept (a part given in exchange is no longer the car's)
  function levelParts(k, id, u, n) { const on = {}, o = {}, from = levels(k.parts)[u]; for (const el in k.parts) (EL[el] && EL[el].k === u ? on : o)[el] = k.parts[el];
    if (n > 0) { const q = GarageShop.levelSet(u, from, n, id, on, (el, t, j) => haveIt(k, el, [t, j])); Object.assign(o, q.parts);
      for (const [el, v] of q.out) if (k.have[el]) { k.have[el] = k.have[el].filter(x => x !== optN(v)); if (!k.have[el].length) delete k.have[el]; } }
    k.parts = o; haveFitted(k); }
  // the real profile from the career: its coins, the cars it has (a retired model's: its heir), each car's parts, colour and wear (the
  // garage's, kept in the career) with the game's levels: a level the game set (its upgrade screen) the parts of it
  function fromCareer() {
    const c = careerRead(), g = c.garage && typeof c.garage === 'object' ? c.garage : {}, gc = g.cars && typeof g.cars === 'object' ? g.cars : {};
    const d = { v: 2, mode: 'game', money: Number.isFinite(c.money) ? Math.max(0, Math.floor(c.money)) : 0, car: CAR0, cars: {}, lang: S0lang(), sound: S0sound(), guide: 0, flag: '' };
    const has = new Set((Array.isArray(c.cars) ? c.cars : []).map(heirId)); has.add(CAR0);
    const sk = c.skoda && typeof c.skoda === 'object' ? c.skoda : {};   // (the damage of the car's last races, for the garage to show: docs/garaza-detajl.md)
    for (const id of ORDER) { const k = d.cars[id] = carNew(id, has.has(id)); if (gc[id] && typeof gc[id] === 'object') carFrom(k, gc[id]); else if (k.own) k.color = S0color();
      if (k.own && skodaIz(sk[id])) k.skoda = skodaIz(sk[id]);
      if (!k.own) continue; haveFitted(k); const want = careerUpg(c, id);
      for (const u of ['motor', 'gume', 'zavore', 'aero']) if (levels(k.parts)[u] !== want[u]) levelParts(k, id, u, want[u]); }
    if (ORDER.includes(heirId(g.car))) d.car = heirId(g.car);
    d.rent = rentFrom(c.rent, d); for (const id of ORDER) haveFitted(d.cars[id]);
    return vidIn(d, false);
  }
  // and back into it: the coins, the cars (the career's order, a new one after them), their levels from their parts, the garage's own of
  // each car (bought, or not as new: its parts, colour); the rest of the career (its races, wins, rival, on or not) as it was
  function toCareer() {
    const c = careerRead(), cars = (Array.isArray(c.cars) ? c.cars : []).map(heirId).filter((id, i, a) => S.cars[id] && S.cars[id].own && a.indexOf(id) === i);
    for (const id of ORDER) if (S.cars[id].own && !cars.includes(id)) cars.push(id);
    c.money = Math.max(0, Math.round(S.money)); c.cars = cars; c.upg = {}; for (const id of cars) c.upg[id] = levels(S.cars[id].parts);
    const gc = {}; for (const id of ORDER) { const k = S.cars[id], d = toDeli(k.parts);
      if (k.own || Object.keys(d).length || k.color !== color0(id) || k.izb || !k.stripe || k.sc >= 0 || k.num) { gc[id] = { deli: d, color: k.color, stripe: k.stripe, cond: Object.assign({}, k.cond), have: JSON.parse(JSON.stringify(k.have)) };
        if (k.izb) gc[id].izb = true; if (k.sc >= 0) gc[id].sc = k.sc; if (k.num) gc[id].num = k.num; if (k.wreck) gc[id].wreck = k.wreck; } }   // (sc: the stripes' colour, an index into COLORS; num: the car's own number, 1..99; none: auto, the model's: docs/novosti-e.md V2)
    const sk = {}; for (const id of ORDER) if (S.cars[id].own && S.cars[id].skoda) sk[id] = S.cars[id].skoda; if (Object.keys(sk).length) c.skoda = sk; else delete c.skoda;
    c.garage = { car: S.car, cars: gc }; if (S.rent) c.rent = { id: S.rent }; else delete c.rent;
    keepItem(CKEY, JSON.stringify(c));
  }
  const C = () => S.cars[S.car], M = () => model(S.car);
  const locked = (id) => S.mode === 'free' && !FREE.includes(id) && !S.cars[id].own;
  // the game's four upgrade levels from a car's parts (parts: those, or another set to try)
  function levels(parts) { const L = { motor: 0, gume: 0, zavore: 0, aero: 0 }, sum = { motor: 0, aero: 0, zavore: 0 };
    for (const el in parts) { const E = EL[el], [t, j] = parts[el]; if (!E || !E.k) continue; if (E.k === 'gume') L.gume = t; else sum[E.k] += opt(el, t, j)[3]; }
    for (const k in sum) L[k] = LV[k].filter(v => sum[k] >= v).length; return L; }
  const worth = (id) => Math.max(20000, PRICE[id] || 48000);
  // the paint: one price by the car's size (the user's choice 2. and 3. 11. 2026: no tabs of finishes): a kart (under 4 m² of ground)
  // 600, a truck (4 t and more) 12.000, any other car 3.500
  const paintPrice = () => 0;   // (the paint free, as the plate an_barvanje 2/6 says: the user's answer to garaza-barva-okvircek, 16. 11. 2026, option 2)
  const srvPrice = (s, c, id) => { const w = 1 - c.cond[s.id]; if (w < 0.02) return 0; const f = Math.pow(worth(id) / 68000, s.e); return round((s.a + s.b * Math.pow(w, s.p)) * f); };
  const stripeOf = (c) => c.stripe === false ? false : c.sc >= 0 && COLORS[c.sc] ? COLORS[c.sc][0] : true;   // (the stripes as render.js kitRecolour takes them: off, the garage's colour, or auto)
  const numOf = (id) => S.cars[id].num || model(id).num || 1;
  const GO = () => typeof GarazaOsnova !== 'undefined' ? GarazaOsnova : null;
  const skodaJe = (c) => !!((imam(c) && c.wreck) || (c.skoda && !(GO() && GO().prazen(c.skoda))));   // (damage to repair, on a car not bought too; a snapshot of dirt alone is washed, not repaired)
  // (the race's dirt alone on a car the service has no wash for (not bought, or a trial profile's, clean by its own state): Pranje from the car's view, free; the player's own is washed by the service: after Popravi its dirt stays, no button)
  const umazanJe = (c) => { const d = GO() && c.skoda && GO().prazen(c.skoda) ? GO().dirkaOf(c.skoda) : null; return !!d && d.k >= 0.005 && !c.kar && !(c.own && (S.mode === 'game' || svcCost(c, ['clean']).list.length)); };
  const spec = (id) => { const c = S.cars[id]; return { M: model(id), color: COLORS[c.color][0], stripe: stripeOf(c), upg: levels(c.parts), deli: toDeli(c.parts), cond: Object.assign({}, c.cond), wreck: c.wreck || null, num: 0, skoda: c.skoda || null }; };
  // (the aero kits' RACE tab is locked till the SPORT kit or more is fitted)
  const raceLocked = (c) => { const p = c.parts.aero; return !p || (p[0] < 1 || (p[0] === 1 && p[1] < 2)); };

  /* ---------------- the parts' pictures in the menu's tiles (small drawings in the colours of the option's category) ---------------- */
  const TONE = ['#7d8796', '#2f9e5b', '#e7a020', '#d8261d'];
  const ICON = {
    gume: (t) => '<svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" fill="#1d1f24"/><circle cx="22" cy="22" r="13.5" fill="none" stroke="' + TONE[t] + '" stroke-width="2.6"/><circle cx="22" cy="22" r="9" fill="#b9c0cb"/><circle cx="22" cy="22" r="3" fill="#6d7686"/></svg>',
    platisca: (t, j) => { const n = [5, 5, 10, 12][t] + (j % 2), sp = Array.from({ length: n }, (_, k) => { const a = k / n * 6.283; return '<path d="M22 22L' + (22 + Math.cos(a) * 15).toFixed(1) + ' ' + (22 + Math.sin(a) * 15).toFixed(1) + '" stroke="' + ['#c8ced8', '#e0e4ea', '#d9a520', '#2b2e35'][t] + '" stroke-width="2.6"/>'; }).join('');
      return '<svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="19" fill="#22252b"/><circle cx="22" cy="22" r="16" fill="#3a3f48"/>' + sp + '<circle cx="22" cy="22" r="4" fill="#9aa2ae"/></svg>'; },
    auspuh: (t) => '<svg viewBox="0 0 44 44"><rect x="4" y="16" width="26" height="12" rx="5" fill="' + ['#9aa2ae', '#7b8594', '#4a5160', '#6b5bd6'][t] + '"/><rect x="28" y="18" width="12" height="8" rx="3" fill="#c8ced8"/><ellipse cx="40" cy="22" rx="2.5" ry="4" fill="#1d1f24"/></svg>',
    krilo: (t) => '<svg viewBox="0 0 44 44"><path d="M4 16c12-5 24-5 36 0l-1 5c-11-3-23-3-34 0z" fill="' + TONE[t] + '"/><path d="M12 20v12M32 20v12" stroke="#4a5160" stroke-width="3"/><path d="M6 33h32" stroke="#4a5160" stroke-width="2.4"/></svg>',
    aero: (t) => '<svg viewBox="0 0 44 44"><path d="M3 29v-5l5-1 5-7h15l7 6 6 2v5z" fill="#3b78d8"/><path d="M3 30h38v3H3z" fill="' + TONE[t] + '"/><circle cx="12" cy="31" r="4" fill="#1d1f24"/><circle cx="32" cy="31" r="4" fill="#1d1f24"/></svg>',
    filter_zraka: (t) => '<svg viewBox="0 0 44 44"><path d="M10 12h24l-4 22H14z" fill="' + ['#9aa2ae', '#d8261d', '#4a5160', '#1d1f24'][t] + '"/><path d="M12 18h20M13 24h18M14 30h16" stroke="rgba(255,255,255,.45)" stroke-width="1.6"/><rect x="16" y="6" width="12" height="6" rx="2" fill="#c8ced8"/></svg>',
    cip: (t) => '<svg viewBox="0 0 44 44"><rect x="10" y="10" width="24" height="24" rx="3" fill="' + ['#2f6b46', '#1f5d3a', '#22324a', '#1d1f24'][t] + '"/><rect x="16" y="16" width="12" height="12" rx="1.5" fill="#d9a520"/>' + [13, 19, 25, 31].map(v => '<path d="M' + v + ' 6v4M' + v + ' 34v4M6 ' + v + 'h4M34 ' + v + 'h4" stroke="#9aa2ae" stroke-width="1.8"/>').join('') + '</svg>',
    turbo: (t) => '<svg viewBox="0 0 44 44"><circle cx="20" cy="24" r="13" fill="' + ['#9aa2ae', '#b0b6c0', '#7b8594', '#4a5160'][t] + '"/><circle cx="20" cy="24" r="6" fill="#3a3f48"/><path d="M20 24l5-3M20 24l-1 6M20 24l-5-3" stroke="#c8ced8" stroke-width="1.6"/><rect x="28" y="8" width="10" height="9" rx="2" fill="#d9a520"/></svg>',
    akumulator: (t) => '<svg viewBox="0 0 44 44"><rect x="7" y="13" width="30" height="22" rx="3" fill="' + ['#22324a', '#1d6fb8', '#1d1f24', '#3a3f48'][t] + '"/><rect x="11" y="9" width="6" height="5" fill="#9aa2ae"/><rect x="27" y="9" width="6" height="5" fill="#9aa2ae"/><path d="M14 24h6M30 24h-6M27 21v6" stroke="#fff" stroke-width="2"/></svg>',
    vzmeti: (t) => '<svg viewBox="0 0 44 44"><path d="M14 8h16M14 36h16M15 10l14 4-14 4 14 4-14 4 14 4-14 4" fill="none" stroke="' + TONE[t] + '" stroke-width="3.2" stroke-linejoin="round"/></svg>',
    amortizerji: (t) => '<svg viewBox="0 0 44 44"><rect x="18" y="4" width="8" height="18" rx="2" fill="#c8ced8"/><rect x="16" y="20" width="12" height="16" rx="2" fill="' + TONE[t] + '"/><circle cx="22" cy="6" r="3" fill="#4a5160"/><circle cx="22" cy="38" r="3" fill="#4a5160"/></svg>',
    stabilizatorji: (t) => '<svg viewBox="0 0 44 44"><path d="M6 12v10q0 8 8 8h16q8 0 8-8V12" fill="none" stroke="' + TONE[t] + '" stroke-width="4" stroke-linecap="round"/></svg>',
    zavore: (t) => '<svg viewBox="0 0 44 44"><circle cx="20" cy="24" r="15" fill="' + ['#9aa2ae', '#b0b6c0', '#7b8594', '#3a3f48'][t] + '"/><circle cx="20" cy="24" r="5" fill="#4a5160"/><path d="M28 6a18 18 0 0 1 10 12l-8 3a10 10 0 0 0-5-7z" fill="' + TONE[t] + '"/></svg>',
    zamasek: (t) => '<svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="17" fill="#9aa2ae"/><circle cx="22" cy="22" r="13" fill="' + TONE[t] + '"/><circle cx="22" cy="22" r="6" fill="#c8ced8"/><rect x="11" y="19.5" width="22" height="5" rx="2.5" fill="#e8ebf0" transform="rotate(-34 22 22)"/></svg>',
    dim_gum: (t, j) => { const c = [['#e8ebf0', '#e8ebf0', '#e8ebf0', '#e8ebf0'], ['#47a3ff', '#ff4a3a', '#ffd23f', '#a35bff'], ['#1d6fb8', '#2fbf5a', '#ff8a1a', '#ff7ac0'], ['#47a3ff', '#ff4a3a', '#2fbf5a', '#e8ebf0']][t][j];
      return '<svg viewBox="0 0 44 44"><circle cx="15" cy="26" r="9" fill="' + c + '"/><circle cx="25" cy="20" r="11" fill="' + c + '"/><circle cx="31" cy="28" r="8" fill="' + c + '" opacity=".85"/><circle cx="10" cy="36" r="5" fill="#1d1f24"/></svg>'; },
    barva: (t, j, hex) => '<svg viewBox="0 0 44 44"><circle cx="22" cy="22" r="17" fill="' + CSS(hex) + '" stroke="#d6dde8" stroke-width="2.5"/>' + (t === 1 ? '<path d="M12 30l20-16" stroke="rgba(255,255,255,.35)" stroke-width="5"/>' : '<ellipse cx="16" cy="15" rx="6" ry="3.5" fill="rgba(255,255,255,' + (0.25 + 0.12 * t) + ')"/>') + '</svg>',
    servis: (i) => ['<svg viewBox="0 0 44 44"><path d="M22 6c7 9 11 15 11 20a11 11 0 0 1-22 0c0-5 4-11 11-20z" fill="#47a3ff"/></svg>',
      '<svg viewBox="0 0 44 44"><path d="M5 30v-6l5-2 5-7h15l7 7 3 2v6z" fill="#7b8594"/><path d="M33 6l2 4 4 2-4 2-2 4-2-4-4-2 4-2z" fill="#ffd23f"/></svg>',
      '<svg viewBox="0 0 44 44"><path d="M8 18h21l6-6h3v6l-7 7v8H8z" fill="#4a5160"/><path d="M13 18v-5h9v5" fill="none" stroke="#4a5160" stroke-width="3"/><path d="M22 33c3-4 5-6 5-8a5 5 0 0 0-10 0c0 2 2 4 5 8z" fill="#d9a520"/></svg>',
      '<svg viewBox="0 0 44 44"><path d="M29 6a9 9 0 0 0-8 12L7 32v5h5l14-14a9 9 0 0 0 12-8l-5 2-4-4 2-5z" fill="#2f9e5b"/></svg>'][i],
    // (the cabinet's drawers: hex the car's colour, for its body-coloured ones)
    zarometi: (t, j) => { const c = [['#fff1c4', '#f4f6fa', '#f4f6fa', '#fff1c4'], ['#e8f2ff', '#ffd23f', '#5a6170', '#e8f2ff'], ['#cfe3ff', '#6d7686', '#cfe3ff', '#e8f2ff'], ['#bfe0ff', '#6d7686', '#9fd0ff', '#9fd0ff']][t][j];
      return '<svg viewBox="0 0 44 44"><rect x="3" y="12" width="38" height="20" rx="6" fill="' + (t === 0 && j === 2 ? '#0e0f12' : '#2b2e35') + '"/>' + [15, 29].map(x => '<circle cx="' + x + '" cy="22" r="6" fill="' + c + '"/>' +
        (t >= 2 ? '<circle cx="' + x + '" cy="22" r="8" fill="none" stroke="#7fc4ff" stroke-width="1.6"/>' : '')).join('') + (t === 1 && j === 3 ? '<path d="M8 29h28" stroke="#e8f2ff" stroke-width="2"/>' : '') + '</svg>'; },
    zadnje_luci: (t, j) => { const c = [['#d8261d', '#5a1418', '#e8ebf0', '#d8261d'], ['#d8261d', '#5a1418', '#ff4a3a', '#d8261d'], ['#c41f1a', '#5a1418', '#ff4a3a', '#c41f1a'], ['#ff3a30', '#6a1a1e', '#ff4a3a', '#ff3a30']][t][j];
      return '<svg viewBox="0 0 44 44"><rect x="3" y="13" width="38" height="18" rx="4" fill="#1d1f24"/>' + (t === 0 && j === 3 ? '<circle cx="15" cy="22" r="6" fill="' + c + '"/><circle cx="29" cy="22" r="6" fill="' + c + '"/>' : '<rect x="6" y="16" width="32" height="12" rx="2.5" fill="' + c + '"/>') +
        (j === 3 && t ? '<rect x="7" y="20.5" width="30" height="3" rx="1.5" fill="#ffb3ad"/>' : '') + (t === 0 && j === 2 ? [14, 22, 30].map(x => '<circle cx="' + x + '" cy="22" r="2.5" fill="#d8261d"/>').join('') : '') + '</svg>'; },
    luc_pod_avtom: (t, j) => '<svg viewBox="0 0 44 44">' + (t === 0 ? '<ellipse cx="22" cy="33" rx="19" ry="4.5" fill="' + ['#47a3ff', '#2fe0d0', '#a35bff', '#ff4a3a'][j] + '"/>' : ['#ff4a3a', '#2fbf5a', '#47a3ff'].map((c, k) => '<ellipse cx="' + (10 + k * 12) + '" cy="33" rx="7.5" ry="4" fill="' + c + '"/>').join('')) +
      '<path d="M3 28v-5l5-1 5-7h15l7 6 6 2v5z" fill="#4a5160"/><circle cx="12" cy="29" r="4" fill="#1d1f24"/><circle cx="32" cy="29" r="4" fill="#1d1f24"/></svg>',
    zmigavci: (t, j) => { const chrome = j === 3 && t < 2, lens = [['#ffb02e', '#e8ebf0', '#5a6170', '#ffb02e'], ['#e8ebf0', '#5a6170', '#ffb02e', '#ffb02e'], ['#ffb02e', '#5a6170', '#ffb02e', '#ffb02e'], ['#ffb02e', '#ffb02e', '#ffb02e', '#ffb02e']][t][j];
      return '<svg viewBox="0 0 44 44"><rect x="4" y="14" width="36" height="16" rx="4" fill="' + (chrome ? '#c8ced8' : '#1d1f24') + '"/><rect x="7" y="17" width="30" height="10" rx="2" fill="' + lens + '"/>' +
        (t >= 2 ? [0, 1, 2].map(k => '<path d="M' + (13 + k * 7) + ' 18.5l3.5 3.5-3.5 3.5" fill="none" stroke="#fff3c4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>').join('') : '<circle cx="22" cy="22" r="3" fill="#ff8a1a"/>') + '</svg>'; },
    maska: (t, j, hex) => { const fr = t === 1 ? (j === 3 ? CSS(hex || 0x3b78d8) : '#c8ced8') : t === 3 && (j === 1 || j === 3) ? '#47a3ff' : '#2b2e35', grid = t >= 2 && !(t === 2 && j === 2);
      const pat = grid ? Array.from({ length: 16 }, (_, k) => '<rect x="' + (9 + (k % 4) * 6.5) + '" y="' + (15 + (k >> 2) * 3.6) + '" width="6.5" height="3.6" fill="' + ((k + (k >> 2)) & 1 ? '#3a3f48' : '#16181c') + '"/>').join('') :
        t === 0 && j === 1 ? Array.from({ length: 10 }, (_, k) => '<circle cx="' + (12 + (k % 5) * 5 + (k >= 5 ? 2.5 : 0)) + '" cy="' + (k >= 5 ? 25 : 19.5) + '" r="2" fill="#4a5160"/>').join('') :
        t === 1 && j === 1 ? '<path d="M10 18h24M10 22h24M10 26h24" stroke="#eef1f5" stroke-width="2.2"/>' : '<path d="M9 15l7 14M16 15l7 14M23 15l7 14M30 15l5 10M9 29l7-14M16 29l7-14M23 29l7-14M30 29l5-10" stroke="#6d7686" stroke-width="1.2"/>';
      return '<svg viewBox="0 0 44 44"><rect x="5" y="11" width="34" height="22" rx="5" fill="' + fr + '"/><rect x="8.5" y="14.5" width="27" height="15" rx="2" fill="#16181c"/>' + pat + '</svg>'; },
    nalepke: (t, j) => { const k = [['star', 'bolt', 'cheq', 'flame'], ['star', 'flame', 'cheq', 'bolt'], ['flame', 'cheq', 'stripe', 'band'], ['stripe', 'camo', 'band', 'custom']][t][j], sm = t === 0;
      const M = { star: '<path d="M22 8l4.1 8.6 9.4 1-7 6.4 2 9.3-8.5-4.8-8.5 4.8 2-9.3-7-6.4 9.4-1z" fill="#ffc21a"/>', bolt: '<path d="M26 6L12 25h8.5l-3.5 13 15.5-20H24z" fill="#ffc21a"/>',
        cheq: Array.from({ length: 12 }, (_, q) => ((q % 4) + (q >> 2)) & 1 ? '<rect x="' + (10 + (q % 4) * 6) + '" y="' + (13 + (q >> 2) * 6) + '" width="6" height="6" fill="#1d1f24"/>' : '').join(''),
        flame: '<path d="M8 33c3-3 5-7 5-12 3 2 4 5 4 8 2-4 2-9 1-14 5 3 8 9 8 15 2-2 3-5 3-8 3 3 6 7 7 11z" fill="#ff5a1a"/><path d="M14 33c1-2 2-4 2-6 2 2 3 4 3 6 1-2 2-5 2-8 3 2 4 6 4 8z" fill="#ffd23f"/>',
        stripe: '<path d="M17 6v32M27 6v32" stroke="#d8261d" stroke-width="5"/>', band: '<path d="M6 30l32-16M6 36l32-16" stroke="#ff8a1a" stroke-width="4"/><path d="M6 24l32-16" stroke="#ffc21a" stroke-width="4"/>',
        camo: '<path d="M8 12c6-3 10 2 15 0s9 2 12 6c-4 3-9 0-13 3s-10 3-14-1z" fill="#5d6b3a"/><path d="M10 30c4-4 9-1 13-3s8 1 11 4c-5 3-9 1-13 2s-8 0-11-3z" fill="#3e4a26"/>',
        custom: ['#d8261d', '#ffc21a', '#2fbf5a', '#47a3ff'].map((c, q) => '<circle cx="' + (15 + (q & 1) * 14) + '" cy="' + (15 + (q >> 1) * 14) + '" r="5.5" fill="' + c + '"/>').join('') }[k];
      return '<svg viewBox="0 0 44 44"><rect x="6" y="6" width="32" height="32" rx="3" fill="#eef0f3"/>' + (sm ? '<g transform="translate(6.6 6.6) scale(.7)">' + M + '</g>' : M) + '</svg>'; },
    // (the car's panels: the hood, a door, the boot lid seen from the side, open; their colour by the tab: steel, light, carbon, racing)
    hauba: (t) => '<svg viewBox="0 0 44 44"><path d="M3 31v-5l6-2 6-7h12l8 6 6 2v6z" fill="#9aa2ae"/><path d="M33 22l5-12 3 1-5 12z" fill="' + ['#7d8796', '#c8ced8', '#2b2e35', '#d8261d'][t] + '"/><circle cx="11" cy="32" r="4" fill="#1d1f24"/><circle cx="33" cy="32" r="4" fill="#1d1f24"/></svg>',
    vrata: (t) => '<svg viewBox="0 0 44 44"><path d="M8 36V14l8-8h18v30z" fill="' + ['#7d8796', '#c8ced8', '#2b2e35', '#d8261d'][t] + '"/><path d="M11 18l7-8h13v8z" fill="#8fc3ef"/><rect x="24" y="22" width="7" height="2.6" rx="1.3" fill="#e0e4ea"/></svg>',
    prtljaznik: (t) => '<svg viewBox="0 0 44 44"><path d="M3 31v-6l6-2 6-7h12l8 6 6 2v7z" fill="#9aa2ae"/><path d="M9 23L4 12 1 13l5 11z" fill="' + ['#7d8796', '#c8ced8', '#2b2e35', '#d8261d'][t] + '"/><circle cx="11" cy="32" r="4" fill="#1d1f24"/><circle cx="33" cy="32" r="4" fill="#1d1f24"/></svg>',
    zatemnitev: (t, j) => '<svg viewBox="0 0 44 44"><path d="M6 34V18l10-10h22v26z" fill="#8fc3ef"/><path d="M6 34V18l10-10h22v26z" fill="' + ['#1d1f24', '#6b7380', '#2b2e35', '#3a4a5c'][t] + '" opacity="' + [0.2, 0.4, 0.6, 0.8][j] + '"/><path d="M6 34V18l10-10h22v26z" fill="none" stroke="#c8ced8" stroke-width="2.5"/></svg>',   // (a window, darker tile by tile; A2 15. 12.)
    // (the roof's two, seen from above, the nose up: the sunroof's glass (fixed, tilting, sliding, panoramic: bigger by the tab), the scoop
    // on the roof's front (stuck on, rally, carbon, shaped: its colour by the tab))
    streha: (t) => '<svg viewBox="0 0 44 44"><rect x="8" y="5" width="28" height="34" rx="7" fill="#9aa2ae"/><rect x="' + [15, 13, 12, 11][t] + '" y="' + [12, 11, 10, 8][t] + '" width="' + [14, 18, 20, 22][t] + '" height="' + [9, 12, 16, 28][t] + '" rx="3" fill="#8fc3ef"/>' +
      (t === 2 ? '<path d="M12 28h20" stroke="#4a5160" stroke-width="2"/>' : '') + '</svg>',
    stresna_zajemalka: (t) => '<svg viewBox="0 0 44 44"><rect x="8" y="5" width="28" height="34" rx="7" fill="#9aa2ae"/><path d="M15 10h14l-2 14h-10z" fill="' + ['#c8ced8', '#e8ebf0', '#4a5160', '#d8261d'][t] + '"/><rect x="16" y="9" width="12" height="4" rx="1.5" fill="#1d1f24"/></svg>',
    ogledala: (t) => '<svg viewBox="0 0 44 44"><path d="M6 30l6-4h4v6h-6z" fill="#6b7380"/><path d="M14 12h20a6 6 0 0 1 6 6v6a6 6 0 0 1-6 6H18a8 8 0 0 1-8-8v-6a4 4 0 0 1 4-4z" fill="' + ['#7d8796', '#c8ced8', '#2b2e35', '#d8261d'][t] + '"/><path d="M16 15h17a4 4 0 0 1 4 4v4a4 4 0 0 1-4 4H19a5 5 0 0 1-5-5v-5a2 2 0 0 1 2-2z" fill="#8fc3ef"/></svg>',   // (the mirrors: a housing in the tab's shade, its glass; garaza-klik-deli, 24. 11.)
    // (the rest of a car's mounts, 24. 12. 2026: the tab's tone on each)
    relijske_luci: (t) => '<svg viewBox="0 0 44 44"><rect x="3" y="27" width="38" height="5" rx="2.5" fill="#4a5160"/>' + [9, 22, 35].map(x => '<circle cx="' + x + '" cy="19" r="6.5" fill="#fff1c4" stroke="' + TONE[t] + '" stroke-width="2.6"/>').join('') + '</svg>',
    vlecne_kljuke: (t) => '<svg viewBox="0 0 44 44"><rect x="3" y="14" width="8" height="16" rx="2" fill="#4a5160"/><path d="M11 22h9" stroke="#7b8594" stroke-width="5"/><circle cx="29" cy="22" r="9" fill="none" stroke="' + TONE[t] + '" stroke-width="5"/></svg>',
    lovilci_blata: (t) => '<svg viewBox="0 0 44 44"><circle cx="16" cy="22" r="13" fill="#1d1f24"/><circle cx="16" cy="22" r="6" fill="#9aa2ae"/><rect x="31" y="12" width="9" height="26" rx="1.5" fill="' + TONE[t] + '"/></svg>',
    antena: (t) => '<svg viewBox="0 0 44 44"><path d="M4 37q18-9 36 0" fill="none" stroke="#7b8594" stroke-width="4" stroke-linecap="round"/><path d="M19 31L32 6" stroke="' + TONE[t] + '" stroke-width="3" stroke-linecap="round"/><circle cx="19" cy="31" r="4" fill="#1d1f24"/></svg>',
    zaluzije: (t) => '<svg viewBox="0 0 44 44"><path d="M11 7h22l7 30H4z" fill="#8fc3ef"/>' + [13, 20, 27, 34].map((y, k) => '<path d="M' + (9.5 - k * 1.6) + ' ' + y + 'h' + (25 + k * 3.2) + '" stroke="' + TONE[t] + '" stroke-width="3.6" stroke-linecap="round"/>').join('') + '</svg>',
    matice: (t) => '<svg viewBox="0 0 44 44"><path d="M22 4l15.6 9v18L22 40 6.4 31V13z" fill="' + TONE[t] + '"/><circle cx="22" cy="22" r="8" fill="#1d1f24"/><circle cx="22" cy="22" r="8" fill="none" stroke="rgba(255,255,255,.4)" stroke-width="1.6"/></svg>',
    crte: (t, j, hex) => '<svg viewBox="0 0 44 44"><rect x="9" y="4" width="26" height="36" rx="8" fill="' + CSS(hex || 0x3b78d8) + '" stroke="#d6dde8" stroke-width="1.5"/><path d="M18 5v34M26 5v34" stroke="' + ['#eef0f3', '#ffc21a', '#ff8a1a', '#d8261d'][t] + '" stroke-width="4.4"/></svg>',
    soncni_pas: (t) => '<svg viewBox="0 0 44 44"><path d="M12 10h20l5 24H7z" fill="#8fc3ef"/><path d="M12 10h20l1.7 8H10.3z" fill="' + TONE[t] + '"/><path d="M12 10h20l5 24H7z" fill="none" stroke="#c8ced8" stroke-width="2.5"/></svg>',
    celjusti: (t, j, hex) => { const c = [['#d8261d', '#ffc21a', '#d9a520', ''], ['#d8261d', '#ffc21a', '#d9a520', ''], ['#d8261d', '#ffc21a', '#d9a520', '#d8261d'], ['#e0362c', '#2f7fe0', '#e0b030', '#e0e4ea']][t][j] || CSS(hex || 0x3b78d8);
      return '<svg viewBox="0 0 44 44"><circle cx="22" cy="25" r="15" fill="#7b8594"/><circle cx="22" cy="25" r="5" fill="#4a5160"/><path d="M8 19.5a15 15 0 0 1 28 0l-6 2.6a8.6 8.6 0 0 0-16 0z" fill="' + c + '"/>' +
        (t === 2 && j === 3 ? '<path d="M22 10a15 15 0 0 1 14 9.5l-6 2.6A8.6 8.6 0 0 0 22 16.4z" fill="#1d1f24"/>' : '') + '</svg>'; },
  };

  /* ---------------- the cabinet's three cars: YOUR CAR the player's (the one on the table when it is theirs, else the last that was),
     RENT A CAR and FOR SALE two others they can have (not theirs, not only in the full game): the next ones after theirs in the order
     (FOR SALE the first, RENT A CAR the second); none left: no maquette ---------------- */
  // (a rented car: one race, no service after it (odlocitve 30. 10.); its rent 5 % of the car's price, at least 1.000 (3. 11.))
  const rentOf = (id) => Math.max(1000, Math.round((PRICE[id] || 0) * 0.05 / 50) * 50);
  let mineId = null;
  function cabinet() {
    if (C().own) mineId = S.car; if (!mineId || !S.cars[mineId] || !S.cars[mineId].own) mineId = ORDER.find(id => S.cars[id].own) || null;
    const i0 = Math.max(0, ORDER.indexOf(mineId)), free = [];
    for (let k = 1; k < ORDER.length && free.length < 2; k++) { const id = ORDER[(i0 + k) % ORDER.length]; if (!S.cars[id].own && !locked(id)) free.push(id); }
    return [mineId, free[1] || null, free[0] || null];
  }

  /* ---------------- the IZBERI PROGO button: the flag of the selected track's country, no words (odlocitve 30. 10.); the country from the
     game (index.html opens the garage with &drzava=, kept in the profile); none known: a chequered flag ---------------- */
  // (each a flag in 30 x 20: [its field, stretched over the button; its emblem, kept in proportion; where the emblem stands])
  const hz = (...c) => c.map((f, i) => '<rect y="' + (i * 20 / c.length).toFixed(2) + '" width="30" height="' + (20 / c.length + 0.05).toFixed(2) + '" fill="' + f + '"/>').join('');
  const vt = (...c) => c.map((f, i) => '<rect x="' + (i * 10) + '" width="10.05" height="20" fill="' + f + '"/>').join('');
  const star = (cx, cy, r, f) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? r * 0.4 : r; d += (i ? 'L' : 'M') + (cx + Math.cos(a) * q).toFixed(2) + ' ' + (cy + Math.sin(a) * q).toFixed(2); } return '<path d="' + d + 'Z" fill="' + f + '"/>'; };
  const FLAGS = {
    'Slovenija': [hz('#fff', '#0b4ea2', '#ed1c24'), '<g transform="translate(3 0)"><path d="M5.6 3.6h6.4v5.8c0 2.9-1.6 4.4-3.2 5.1-1.6-.7-3.2-2.2-3.2-5.1z" fill="#0b4ea2" stroke="#ed1c24" stroke-width=".7"/><path d="M6.1 10.4l1.3-2.2.9 1.3.5-.8 1.6 2.6c-.6 1.4-1.4 2.1-1.6 2.3-.4-.2-2.1-1.3-2.7-3.2z" fill="#fff"/><g fill="#ffd200"><circle cx="7" cy="5.2" r=".45"/><circle cx="8.8" cy="4.7" r=".45"/><circle cx="10.6" cy="5.2" r=".45"/></g></g>', 'xMinYMid'],
    'Nemčija': [hz('#000', '#dd0000', '#ffce00')], 'Avstrija': [hz('#c8102e', '#fff', '#c8102e')], 'Rusija': [hz('#fff', '#0039a6', '#d52b1e')], 'Monako': [hz('#ce1126', '#fff')],
    'Belgija': [vt('#000', '#fdda24', '#ef3340')], 'Peru': [vt('#d91023', '#fff', '#d91023')], 'Francija': [vt('#0055a4', '#fff', '#ef4135')], 'Italija': [vt('#009246', '#fff', '#ce2b37')],
    'Kostarika': ['<rect width="30" height="20" fill="#002b7f"/><rect y="3.33" width="30" height="13.34" fill="#fff"/><rect y="6.67" width="30" height="6.67" fill="#ce1126"/>'],
    'Tajska': ['<rect width="30" height="20" fill="#a51931"/><rect y="3.33" width="30" height="13.34" fill="#f4f5f8"/><rect y="6.67" width="30" height="6.67" fill="#2d2a4a"/>'],
    'Finska': ['<rect width="30" height="20" fill="#fff"/><rect y="7.25" width="30" height="5.5" fill="#002f6c"/>', '<rect x="8" width="5.5" height="20" fill="#002f6c"/>', 'xMinYMid'],
    'Anglija': ['<rect width="30" height="20" fill="#fff"/><rect y="8" width="30" height="4" fill="#ce1124"/>', '<rect x="13" width="4" height="20" fill="#ce1124"/>', 'xMidYMid'],
    'Japonska': ['<rect width="30" height="20" fill="#fff"/>', '<circle cx="15" cy="10" r="6" fill="#bc002d"/>', 'xMidYMid'],
    'ZDA': ['<rect width="30" height="20" fill="#fff"/>' + Array.from({ length: 7 }, (_, i) => '<rect y="' + (i * 40 / 13).toFixed(2) + '" width="30" height="' + (20 / 13).toFixed(2) + '" fill="#b22234"/>').join(''),
      '<rect width="12" height="10.77" fill="#3c3b6e"/>' + Array.from({ length: 20 }, (_, i) => '<circle cx="' + (1.2 + (i % 5) * 2.4 + ((i / 5 | 0) % 2) * 1.2).toFixed(1) + '" cy="' + (1.3 + (i / 5 | 0) * 2.6).toFixed(1) + '" r=".42" fill="#fff"/>').join(''), 'xMinYMin'],
    'Kanada': ['<rect width="30" height="20" fill="#fff"/><rect width="7.5" height="20" fill="#d52b1e"/><rect x="22.5" width="7.5" height="20" fill="#d52b1e"/>',
      '<path d="M15 4l1 2.2 1.2-.6-.4 3 2.2-1.6-.4 1.4 2 .4-1 1.4.6.6-3.2 2.2.4 1-2.1-.3V16h-.6v-2.3l-2.1.3.4-1-3.2-2.2.6-.6-1-1.4 2-.4-.4-1.4 2.2 1.6-.4-3 1.2.6z" fill="#d52b1e"/>', 'xMidYMid'],
    'Avstralija': ['<rect width="30" height="20" fill="#012169"/>', '<rect width="15" height="10" fill="#012169"/><path d="M0 0L15 10M15 0L0 10" stroke="#fff" stroke-width="2"/><path d="M0 0L15 10M15 0L0 10" stroke="#c8102e" stroke-width=".8"/><path d="M7.5 0V10M0 5H15" stroke="#fff" stroke-width="3.3"/><path d="M7.5 0V10M0 5H15" stroke="#c8102e" stroke-width="2"/>'
      + star(7.5, 15, 2.2, '#fff') + star(22.5, 15.8, 1, '#fff') + star(20, 9.2, 1, '#fff') + star(22.5, 4.2, 1, '#fff') + star(25.4, 8, 1, '#fff') + star(23.6, 11, 0.55, '#fff'), 'xMinYMid'],
    'Brazilija': ['<rect width="30" height="20" fill="#009c3b"/>', '<path d="M15 2.2L27.6 10 15 17.8 2.4 10z" fill="#ffdf00"/><circle cx="15" cy="10" r="4.4" fill="#002776"/><path d="M10.8 9.2q4.6-1.4 8.6 1.6" stroke="#fff" stroke-width=".7" fill="none"/>', 'xMidYMid'],
    'Čile': [hz('#fff', '#d52b1e'), '<rect width="10" height="10" fill="#0039a6"/>' + star(5, 5, 2.4, '#fff'), 'xMinYMin'],
    'Južna Afrika': ['<rect width="30" height="10" fill="#e03c31"/><rect y="10" width="30" height="10" fill="#001489"/><rect y="7" width="30" height="6" fill="#fff"/><rect y="8.2" width="30" height="3.6" fill="#007749"/>',
      '<path d="M0 0h4.6L14 7h.2v6H14l-9.4 7H0z" fill="#fff"/><path d="M0 0h2.6l10 8.2v3.6l-10 8.2H0z" fill="#007749"/><path d="M0 3.4L9 10 0 16.6z" fill="#ffb81c"/><path d="M0 5L7 10 0 15z" fill="#000"/>', 'xMinYMid'],
    'Kitajska': ['<rect width="30" height="20" fill="#de2910"/>', star(5, 5, 3, '#ffde00') + star(10, 2, 1, '#ffde00') + star(12, 4, 1, '#ffde00') + star(12, 7, 1, '#ffde00') + star(10, 9, 1, '#ffde00'), 'xMinYMin'],
    'Maroko': ['<rect width="30" height="20" fill="#c1272d"/>', '<path d="M15 5.2L17.8 13.9 10.4 8.5h9.2L12.2 13.9z" stroke="#006233" stroke-width=".8" fill="none" stroke-linejoin="round"/>', 'xMidYMid'],
  };
  const CHECK = ['<rect width="30" height="20" fill="#fff"/>' + Array.from({ length: 30 }, (_, i) => (i % 10 + (i / 10 | 0)) % 2 ? '' : '<rect x="' + (i % 10) * 3 + '" y="' + (i / 10 | 0) * 6.67 + '" width="3" height="6.67" fill="#111"/>').join('')];
  function flagButton() {
    const b = $('g-track'), k = FLAGS[S.flag] ? S.flag : ''; b.setAttribute('aria-label', tr('Izberi progo')); b.title = tr('Izberi progo'); if (b.dataset.flag === k && b.firstElementChild) return;
    const f = FLAGS[k] || CHECK; b.dataset.flag = k; b.classList.add('flag');
    b.innerHTML = '<svg class="fl" viewBox="0 0 30 20" preserveAspectRatio="none" aria-hidden="true">' + f[0] + '</svg>' + (f[1] ? '<svg class="fl" viewBox="0 0 30 20" preserveAspectRatio="' + (f[2] || 'xMidYMid') + ' meet" aria-hidden="true">' + f[1] + '</svg>' : '');
  }

  /* ---------------- the page's buttons: the money, the car's name, the cars before and after it, the go button ---------------- */
  let thumbs = {}, thumbQ = [], near = null;
  function head() {
    const Mm = M(), c = C(), own = c.own, rented = S.rent === S.car, cab = cabinet();
    $('g-money').textContent = num(S.money);
    $('g-name').textContent = Mm.name;
    $('g-sub').textContent = own ? '' : rented ? tr('NAJET ZA ENO DIRKO') : locked(S.car) ? tr('V POLNI IGRI') : eur(PRICE[S.car] || 0);
    // the go button: choose this car (the player's, or rented), buy it, or it comes with the full game; the RENT A CAR maquette's car
    // can be rented for one race too (its own button before it)
    const pb = $('g-popravi'); if (pb) { const je = skodaJe(c), cena = je && imam(c) ? svcCost(c, ['body']).p : 0; pb.hidden = !je && !umazanJe(c); if (!pb.hidden) pb.innerHTML = esc(tr(je ? 'Popravi' : 'Pranje')) + (cena ? '<small>' + esc(eur(cena)) + '</small>' : ''); }
    const go = $('g-go'), rb = $('g-rent'), rentable = !own && !rented && !locked(S.car) && cab[1] === S.car; go.className = 'g-btn g-btn-go';
    rb.hidden = !rentable; rb.parentElement.classList.toggle('two', rentable);
    if (rentable) rb.innerHTML = esc(tr('Najemi')) + '<small>' + esc(eur(rentOf(S.car))) + '</small>';   // (two buttons: each its word over its price)
    if (own || rented) { go.textContent = tr('Izberi'); go.dataset.act = 'go'; }
    else if (rentable) { go.innerHTML = esc(tr('Kupi')) + '<small>' + esc(eur(PRICE[S.car] || 0)) + '</small>'; go.className += ' buy'; go.dataset.act = 'buy'; }
    else if (locked(S.car)) { go.textContent = tr('V polni igri'); go.className += ' lock'; go.dataset.act = 'locked'; }
    else { go.textContent = tr('Kupi · {0}', eur(PRICE[S.car] || 0)); go.className += ' buy'; go.dataset.act = 'buy'; }
    // the cars before and after it: their pictures (as they stand in their colour, half a metre further back), their names to the ear
    const R = row(S.car), i = R.indexOf(S.car), pv = R[(i - 1 + R.length) % R.length], nx = R[(i + 1) % R.length];
    // (a button's picture missing: drawn even over a show; the car shown and the cars two before and after drawn ahead, when nothing moves: there at the next tap)
    const at = (d) => R[(i + d + 2 * R.length) % R.length];
    // (a missing button picture: first in the queue, drawn in steps from the next frame on (24. 12.: no car built whole at a tap); at
    // once only behind the loading sign and in the tests' own clock)
    for (const [b, id] of [['g-prev', pv], ['g-next', nx]]) if (!thumbOf(id, S.cars[id].color)) { if (!G.ready || (!hold && $('g-load').classList.contains('done')) || G.swapping || (G.busy && $(b).querySelector('.th img'))) queueThumbs([id], true); else try { drawThumb(id, S.cars[id].color); } catch (e) { console.error(e); queueThumbs([id], true); } }
    for (const [el, id] of [[$('g-prev'), pv], [$('g-next'), nx]]) { const th = el.querySelector('.th'), im = picOf(id);
      if (th.firstElementChild !== im) th.replaceChildren(nx === pv && el.id === 'g-next' ? im.cloneNode() : im);   // (a picture already loaded is put in, the same one not again)
      el.querySelector('.nm').textContent = model(id).name;
      el.setAttribute('aria-label', (el.id === 'g-prev' ? tr('Prejšnji avto') : tr('Naslednji avto')) + ': ' + model(id).name); }
    for (const b of $('g-vrsta').children) b.setAttribute('aria-pressed', b.dataset.act === (isTruck(S.car) ? 'velika' : 'osebna') ? 'true' : 'false');
    near = new Set([S.car, pv, nx, at(2), at(-2)]);   // (P864: the cars whose pictures are wanted now; those queued for cars tapped past: dropped)
    fitNames(); queueThumbs([S.car, at(2), at(-2)]);
    if (G.ahead) G.ahead((back ? [pv, nx] : [nx, pv]).filter(id => id !== S.car).map(spec));   // (built beforehand: there at the next tap)
    // IZBERI PROGO: the flag, for the player's car or one rented; else grey, its words: buy or rent the car first (answer 3 of 2. 11.)
    const tb = $('g-track');
    if (own || rented) { tb.disabled = false; tb.classList.remove('not'); flagButton(); }
    else { tb.disabled = true; tb.classList.remove('flag'); tb.classList.add('not'); tb.dataset.flag = '-'; tb.textContent = tr('Najprej kupi ali najemi avto'); tb.removeAttribute('aria-label'); tb.title = ''; }
    // the cabinet: the three cars' maquettes, the lamps over the one on the table (none: another car), the one for sale locked, the
    // tags' prices (the rent, the car's price)
    const on = cab.indexOf(S.car);
    G.front({ cars: cab.map(id => id && spec(id)), lit: on >= 0 ? on : 3, lock: [false, false, !!cab[2]], price: [cab[1] ? eur(rentOf(cab[1])) : '', cab[2] ? eur(PRICE[cab[2]] || 0) : ''] });
  }
  function render() { head(); if (menu) drawMenu(); }

  /* ---------------- the car pictures for the buttons (drawn by Garage3D one at a time, between frames) ---------------- */
  // thumbs[id][colour]: a car's picture in that colour; thumbs[id].sig its stripe and upgrades (others: drawn again). Kept over a reset
  // and another profile (the same car the same: not drawn again)
  const tsig = (id) => { const k = S.cars[id], u = levels(k.parts); return stripeOf(k) + '|' + u.motor + u.gume + u.zavore + u.aero; };
  const thumbOf = (id, col) => { const t = thumbs[id]; return t && t.sig === tsig(id) ? t[col] : null; };
  const keepThumb = (id, col, sg, u) => { let t = thumbs[id]; if (!t || t.sig !== sg) t = thumbs[id] = { sig: sg }; t[col] = u; };
  const thumbArg = (id, col) => { const k = S.cars[id]; return [{ M: model(id), color: COLORS[col][0], stripe: stripeOf(k), upg: levels(k.parts) }, 160, 72, { back: 0.5 }]; };
  // (25. 12. 2026: a button never without a picture: until the car's own (its colour, stripe, upgrades) is drawn and loaded, the ready-made
  // one in its factory colour, assets/garaza/avti/<id>.webp (tools/garaza-slike.mjs, the same drawing). All loaded at the start and held;
  // the held <img> itself goes into the button: a new one, even of a picture known already, would be empty for a frame)
  const pics = {}, owns = {};
  const newPic = (u) => { const im = new Image(); im.alt = ''; im.decoding = 'sync'; im.src = u; return im; };
  const pic = (id) => pics[id] || (pics[id] = newPic('assets/garaza/avti/' + id + '.webp'));
  function picOf(id) { const t = thumbOf(id, S.cars[id].color); if (!t) return pic(id);
    let o = owns[id]; if (!o || o.t !== t) { const im = newPic(t); o = owns[id] = { t, im }; if (!im.complete) im.onload = () => { if (owns[id] === o && near && near.has(id)) head(); }; }
    return o.im.complete || !pic(id).naturalWidth ? o.im : pic(id); }
  function drawThumb(id, col) { keepThumb(id, col, tsig(id), G.thumb(...thumbArg(id, col))); }
  // (first: the buttons' pictures, at the queue's head (drawn over a show too, q[2]); the others after them, when no show plays)
  function queueThumbs(ids, first) {
    for (const id of first ? [...ids].reverse() : ids) { const col = S.cars[id].color; if (thumbOf(id, col)) continue;
      const j = thumbQ.findIndex(q => q[0] === id && q[1] === col); if (j >= 0 && (!first || thumbQ[j][2])) continue; if (j >= 0) thumbQ.splice(j, 1);
      if (first) thumbQ.unshift([id, col, 1]); else thumbQ.push([id, col]); }
  }
  // (N12) a menu tile's picture: the option itself, drawn once from the car's 3D part (G.partThumb) and kept (pthumbs: car, element,
  // option, colour); not drawn yet: the icon, the picture put in its tile when its turn comes (one a frame); nothing to draw: the icon stays
  const pthumbs = {}, pthQ = [];
  const pkey = (el, t, j) => S.car + '|' + el + '|' + (t * 4 + j + 1) + '|' + C().color;   // (j -1: the car's own part, number 0)
  // (N14, 18. 12. 2026: a car without its own parts (no kit: Pico ...): in every tile the sign »v izdelavi« for the part's picture, a
  // yellow road-works sign with a barrier on its stand; no part of another car)
  const WIP = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">'
    + '<defs><linearGradient id="y" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#ffd84a"/><stop offset="1" stop-color="#f0a818"/></linearGradient>'
    + '<pattern id="s" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><rect width="8" height="8" fill="#f7f4ec"/><rect width="4" height="8" fill="#d92b23"/></pattern></defs>'
    + '<ellipse cx="32" cy="58" rx="20" ry="3" fill="rgba(0,0,0,.28)"/>'
    + '<path d="M32 5 57 30 32 55 7 30Z" fill="url(#y)" stroke="#1d1f24" stroke-width="3" stroke-linejoin="round"/>'
    + '<rect x="18" y="28" width="28" height="8" rx="1.5" fill="url(#s)" stroke="#1d1f24" stroke-width="1.6"/>'
    + '<path d="M22 36v8M42 36v8" stroke="#1d1f24" stroke-width="2.4" stroke-linecap="round"/>'
    + '<circle cx="21" cy="25" r="2.4" fill="#ff7a1a" stroke="#1d1f24" stroke-width="1.2"/><circle cx="43" cy="25" r="2.4" fill="#ff7a1a" stroke="#1d1f24" stroke-width="1.2"/></svg>');
  function partPic(el, t, j) { if (!model(S.car).kit) return WIP; const k = pkey(el, t, j); if (k in pthumbs) return pthumbs[k];
    if (!pthQ.some(q => q[0] === k)) pthQ.push([k, S.car, el, t, j, C().color]); return null; }
  // (24. 12. 2026: drawn in steps between the frames, G.work, up to three at a time: while one waits for the graphics card or its PNG
  // the next is built; the tiles in sight first; each stays in the queue (q[6]: begun) till it is there)
  let ptN = 0; const thOn = [];
  function partStep() {
    if (ptN > 2 || !pthQ.length || !G.ready || !G.partThumb) return;
    const q = (menu && pthQ.find(q => !q[6] && q[2] === menu.el && q[1] === S.car && (menu.tab === q[3] || D4[q[2]]))) || pthQ.find(q => !q[6]); if (!q) return;
    const [k, id, el, t, j, col] = q; q[6] = true; ptN++;
    G.work(G.partThumbG(model(id), el, t * 4 + j + 1, COLORS[col][0]), 1, (u) => {
      ptN--; pthQ.splice(pthQ.indexOf(q), 1); pthumbs[k] = u; if (!u || !menu || menu.el !== el || id !== S.car || C().color !== col) return;
      const pi = document.querySelector('#g-menu [data-tile="' + t + ',' + j + '"] .pi'); if (pi && (menu.tab === t || D4[el])) pi.innerHTML = '<img class="pt" alt="" src="' + u + '">';
    });
  }
  function thumbStep(now) {   // (now: at once, the hidden garage's drawing ahead)
    // (P864: quick taps: none drawn while the cars change but the buttons' own, and those only once the taps stop)
    if (!thumbQ.length || (now && G.thumbed) || ((G.busy || G.swapping) && !thumbQ[0][2]) || (G.swapping && G.tapAgo < 400)) return;
    if (thOn.length > (thumbQ[0][2] ? 1 + thOn.filter(o => !o.first).length : 0)) return;   // (the two buttons' own together, the others one at a time)
    while (near && thumbQ.length && !near.has(thumbQ[0][0])) thumbQ.shift(); if (!thumbQ.length) return;
    const [id, col, first] = thumbQ.shift(); if (thumbOf(id, col)) return;
    if (now) { try { drawThumb(id, col); } catch (e) { console.error(e); return; } head(); return; }
    const sg = tsig(id), was = thOn.find(o => o.id === id && o.col === col && o.sg === sg); if (was) { if (first && was.w) { was.first = 1; was.w.rank = 1; } return; }   // (begun already: now it is a button's own)
    const o = { id, col, sg, first, w: null }; thOn.push(o);
    o.w = G.work(G.thumbG(...thumbArg(id, col)), first ? 1 : 2.5, (u) => { thOn.splice(thOn.indexOf(o), 1); if (!u) return; keepThumb(id, col, sg, u); head(); });
  }

  /* ---------------- the menu of a tapped part: four tabs (its categories: the name and the prices), four tiles (the options: the chosen
     one blue, the others orange), back and buy; ↺ SERIJSKO when the car has something else than its own; the service's and the paint's
     the same (the service: its four as the tiles, no tabs; the paint: the colour of the circle tapped, its four kinds of work) ---------------- */
  let menu = null;   // { el, tab, sel: [t, j], key: the tapped thing, color (the paint's) }
  const tabRange = (el, t) => { const o = EL[el].c[t][1].map((q, j) => price(el, t, j)); return num(Math.min(...o)) + '–' + eur(Math.max(...o)); };   // (850–1.400 🪙 / 850–1,400 🪙)
  // (the things on the screen of an element's menu: the regal's parts with its options, its drawer, the circles)
  function keysOf(el) { return G.items.filter(it => (it.kind !== 'car') && ((it.name && sold(it.name) && REGAL[it.name][0] === el) || (it.kind === 'drw' && it.el === el) || (el === 'servis' && it.kind === 'service'))).map(it => it.key); }
  // (an option's thing: its part on the regal, else its drawer (from: the menu's tapped thing, kept when it holds the option too))
  const inDrawer = (el, t, j) => !!DRAWER[el] && DRAWER[el].some(n => { const o = findOpt(el, n); return !!o && o[0] === t && o[1] === j; });
  function keyOfOpt(el, t, j, from) {
    if (from && from.startsWith('drw:') && inDrawer(el, t, j)) return from;
    for (const n in REGAL) if (REGAL[n][0] === el) { const o = findOpt(el, REGAL[n][1]); if (o && o[0] === t && o[1] === j) return 'rgl:' + n; }
    return inDrawer(el, t, j) ? 'drw:' + el : null; }
  function openMenu(m) {
    if (!m || m.el === 'barva' || !(m.rgl || shows(m.el))) return;   // (a part the car does not draw: no menu (shows); the paint has no menu: a colour circle paints, doPaint; N13, 15. 12.)
    ppOff();
    const c = C(); if (!c.own && (locked(S.car) || S.rent === S.car)) { toast(locked(S.car) ? tr('{0} je na voljo v polni igri.', M().name) : tr('Najet avto vozi tak, kot je.'), true); return; }   // (a car not bought: the menu opens too, as for one bought; its button says »Najprej kupi avto.« when pressed: user 14. 12. 2026)
    m.given = !!m.sel && !m.stk; menu = m; if (!menu.sel) menu.sel = has(c, m.el) ? has(c, m.el).slice() : m.el === 'servis' ? [0, 3] : [0, 0]; if (menu.tab == null) menu.tab = menu.sel[0];
    if (D4[m.el]) { if (m.stk == null) m.stk = !m.given && !c.parts[m.el]; if (!D4[m.el].some(q => q[3] && q[3][0] === menu.sel[0] && q[3][1] === menu.sel[1]) && !m.given) menu.sel = D4[m.el][1][3].slice(); }
    $('g-low').classList.add('hide'); drawMenu(); requestAnimationFrame(() => { if (menu) $('g-menu').classList.add('on'); });
  }
  // (N20, the user 15. 12. late: »ko odpres haubo in ko kliknes dvigalo naj se ne odpre menu. menu se odpre sele ko uporabnik klikne na
  // element. ce uporabnik klikne na haubo se odpre menu. ce uporabnik klikne karkoli drugega gre kamera nazaj na svojo startno pozicijo
  // in hauba se zapre.«: hoodView: the bonnet up and the camera over the bay with no menu; a part or the bonnet tapped: its menu)
  let hoodView = false;
  function hoodOff() { if (!hoodView) return; hoodView = false; if (G.cabTilts) G.openPart('hood', false); if (!menu) G.bayCam(false); }   // (#1766, 19. 12.: the camera back, the bonnet stays up till tapped)
  // (24. 12. 2026: a menu's first laying out takes several times the next ones' time (its styles, its fonts, each word's shape): done
  // ahead once the garage stands still, one part's words a step (G.work, resting while the finger turns the car), in a stand-in not seen
  // and not read out)
  function* menuPrep() {
    const M = $('g-menu'), d = document.createElement('div'); d.className = 'g-menu bot'; d.setAttribute('aria-hidden', 'true'); d.style.visibility = 'hidden';
    const lay = (h) => { d.innerHTML = h; M.parentNode.insertBefore(d, M); void d.offsetHeight; d.remove(); };
    yield 1; if (menu) return; lay('<div class="g-mb"><button class="back">‹ ' + esc(tr('NAZAJ')) + '</button><button class="buy ok">' + esc(tr('NAMEŠČENO ✓')) + '</button><button class="buy">' + esc(tr('KUPI IN NAMESTI · {0}', eur(0))) + '</button></div>');
    for (const el of new Set([...PV_EL, ...Object.keys(EL)])) { const E = EL[el]; if (!E || !E.c || D4[el] || !shows(el)) continue;
      yield 1; if (menu) return; lay('<div class="g-mt">' + E.c.map((q, i) => '<button><b>' + esc(L2(q[0])) + '</b><small>' + tabRange(el, i) + '</small></button>').join('') + '</div><div class="g-mh"><h3>' + esc(L2(E.n)) + '</h3></div><div class="g-mx g-rel"><button>' + esc(L2(E.n)) + ' ›</button></div>');
      yield 1; if (menu) return; lay('<div class="g-mg">' + E.c[0][1].map((o, j) => '<button class="g-tl' + (j ? '' : ' sel fit') + '"><span class="pi"></span><div><b>' + esc(L2(o[0])) + '</b><small>' + esc(L2(o[2])) + '</small><i>' + eur(price(el, 0, j)) + '</i></div></button>').join('') + '</div>'); }
  }
  function closeMenu() { hoodOff(); if (!menu) return; menu = null; G.bayCam(false); $('g-menu').classList.remove('on'); $('g-low').classList.remove('hide'); G.markOff(); G.ghostOff(); G.preview(null); G.drawer(null); G.drop(0); pvOff(); }
  function drawMenu() {
    const m = menu, c = C(), el = m.el, box = $('g-menu'), en = Lang.cur === 'en';
    let html = '', buy = '', can = true, ok = false, note = '';
    if (el === 'servis') {
      const ps = SRV.map(s => srvPrice(s, c, S.car)), all = fullPrice(ps);
      html += '<div class="g-mh"><h3>' + esc(tr('Servis')) + '</h3><span>' + esc(tr('Stanje {0} %', Math.round((c.cond.clean + c.cond.body + c.cond.engine) / 3 * 100))) + '</span></div><div class="g-mg">' +
        GarageShop.SERVICE.map((q, i) => { const p = i < 3 ? ps[i] : all, done = !p; return '<button class="g-tl' + (m.sel[1] === i ? ' sel' : '') + (done ? ' fit' : '') + '" data-tile="0,' + i + '"><span class="pi">' + ICON.servis(i) + '</span><div><b>' + esc(L2(q[0])) + '</b><small>' + esc(i < 3 ? tr('Stanje {0} %', Math.round(c.cond[SRV[i].id] * 100)) : L2(q[1])) + '</small><i>' + (done ? '✓' : eur(p)) + '</i></div></button>'; }).join('') + '</div>';
      const p = m.sel[1] < 3 ? ps[m.sel[1]] : all; ok = !p; buy = ok ? tr('KOT NOV ✓') : tr('SERVIS · {0}', eur(p)); can = !ok;
      if (!ok && p > denarZa(c)) note = tr('premalo denarja · imaš {0}', eur(denarZa(c)));
    } else if (D4[el]) {   // (P861: a light drawer's four kinds, no tabs; the tray out of the drawer)
      const E = EL[el], cur = c.parts[el] || null;
      html += '<div class="g-mh"><h3>' + esc(L2(E.n)) + '</h3></div><div class="g-mg">' + D4[el].map((q, k) => { const v = q[3] || null, st = !k;
        const fit = st ? !cur : !!cur && !!v && cur[0] === v[0] && cur[1] === v[1], sel = st ? m.stk : !m.stk && !!v && m.sel[0] === v[0] && m.sel[1] === v[1], mine = st || (!!v && haveIt(c, el, v));
        const t = st ? 0 : v[0], j = st ? -1 : v[1], pic = partPic(el, t, j);
        return '<button class="g-tl' + (sel ? ' sel' : '') + (fit ? ' fit' : '') + '" data-tile="' + t + ',' + j + '" data-d4="' + k + '"><span class="pi">' + (pic ? '<img class="pt" alt="" src="' + pic + '">' : ICON[el](st ? 0 : t, st ? 0 : j, COLORS[c.color] && COLORS[c.color][0])) + '</span><div><b>' + esc(L2(q[0])) + '</b><small>' + esc(st ? tr('serijski del') : L2(opt(el, t, j)[2])) + '</small><i>' +
          (mine ? '<em class="own">' + esc(tr('✓ imaš')) + '</em>' : eur(price(el, v[0], v[1]))) + '</i></div></button>'; }).join('') + '</div>';
      if (m.stk) { ok = !cur; can = !!cur; buy = ok ? tr('NAMEŠČENO ✓') : tr('NAMESTI'); }
      else { const [st, sj] = m.sel, fitSel = !!cur && cur[0] === st && cur[1] === sj, mineSel = haveIt(c, el, [st, sj]);
        ok = fitSel; can = !fitSel; buy = fitSel ? tr('NAMEŠČENO ✓') : mineSel ? tr('NAMESTI') : tr('KUPI IN NAMESTI · {0}', eur(price(el, st, sj)));
        if (!fitSel && mineSel) note = tr('že kupljeno'); else if (!fitSel && price(el, st, sj) > S.money) note = tr('premalo denarja · imaš {0}', eur(S.money)); }
    } else {
      const E = EL[el], t = m.tab;
      html += '<div class="g-mt">' + E.c.map((q, i) => '<button class="' + (i === t ? 'sel' : '') + '" data-tab="' + i + '"><b>' + esc(L2(q[0])) + '</b><small>' + tabRange(el, i) + '</small></button>').join('') + '</div>';
      html += '<div class="g-mh"><h3>' + esc(L2(E.n)) + '</h3></div><div class="g-mg">' + E.c[t][1].map((o, j) => {
        const fit = !!has(c, el) && has(c, el)[0] === t && has(c, el)[1] === j;
        const lock = el === 'aero' && t >= 2 && raceLocked(c), pr = price(el, t, j), was = GarageShop.full(el, t, j, S.car), promo = pr !== was, mine = !fit && haveIt(c, el, [t, j]);
        return '<button class="g-tl' + (m.sel[0] === t && m.sel[1] === j ? ' sel' : '') + (fit ? ' fit' : '') + (lock ? ' lock' : '') + '" data-tile="' + t + ',' + j + '"><span class="pi">' + (partPic(el, t, j) ? '<img class="pt" alt="" src="' + partPic(el, t, j) + '">' : ICON[el](t, j, COLORS[c.color] && COLORS[c.color][0])) + '</span><div><b>' + esc(L2(o[0])) + '</b><small>' + esc(lock ? tr('🔒 najprej športni paket') : L2(o[2])) + '</small><i>' +
          (mine ? '<em class="own">' + esc(tr('tvoj')) + '</em>' : promo ? '<s>' + eur(was) + '</s><em>' + eur(pr) + '</em>' : eur(pr)) + '</i></div></button>'; }).join('') + '</div>';
      const [st, sj] = m.sel, fitSel = !!has(c, el) && has(c, el)[0] === st && has(c, el)[1] === sj;
      const lockSel = el === 'aero' && st >= 2 && raceLocked(c), mineSel = haveIt(c, el, [st, sj]);
      ok = fitSel; can = !fitSel && !lockSel; buy = fitSel ? tr('NAMEŠČENO ✓') : lockSel ? tr('🔒 ZAKLENJENO') : mineSel ? tr('NAMESTI') : tr('KUPI IN NAMESTI · {0}', eur(price(el, st, sj)));
      if (!fitSel && !lockSel && mineSel) note = isStock(el, [st, sj]) ? '' : tr('že kupljeno'); else if (!fitSel && !lockSel && price(el, st, sj) > S.money) note = tr('premalo denarja · imaš {0}', eur(S.money));
      if (el === 'nalepke') {   // (the stripes' colour and the car's number: out of the paint's menu (gone with N13) into the decals' drawer, free, at once; the user's decision 15. 12., N14)
        const sc = c.stripe === false ? 'off' : c.sc >= 0 ? c.sc : -1;
        html += '<div class="g-cx">' + (M().kit ? '<div class="g-vr"><span>' + esc(tr('Barva črt')) + '</span><button class="g-sa' + (sc === -1 ? ' sel' : '') + '" data-sc="-1">' + esc(tr('Samodejno')) + '</button>' +   // (the stripes' colour: a kit body's only, render.js kitBodyGeo)
          offer(c.sc).map((i) => '<button class="g-sw' + (sc === i ? ' sel' : '') + '" data-sc="' + i + '" style="background:' + CSS(COLORS[i][0]) + '" aria-label="' + esc(tr(COLORS[i][1])) + '"></button>').join('') +
          '<button class="g-sa' + (sc === 'off' ? ' sel' : '') + '" data-sc="off">' + esc(tr('Brez črt')) + '</button></div>' : '') + '<div class="g-vr"><span>' + esc(tr('Številka')) + '</span><button class="g-sa" data-num="-1" aria-label="−">−</button><b class="g-nm">' + numOf(S.car) + '</b><button class="g-sa" data-num="1" aria-label="+">+</button></div></div>';
      }
      if (c.parts[el] && !isStock(el, c.parts[el])) html += '<div class="g-mx"><button data-mact="stock">↺ ' + esc(tr('SERIJSKO')) + '</button></div>';
    }
    {   // (24. 12. 2026, the user: »menjaš vse elemente na vseh vozilih«: the parts with no drawer, shelf or sure place to tap on the car, by a link out of their neighbour's menu; only those the car has, shows())
      const rel = el !== 'servis' ? relOf(el) : [];
      if (rel.length) html += '<div class="g-mx g-rel">' + rel.map(e => '<button data-mact="el:' + e + '">' + esc(L2(EL[e].n)) + ' ›</button>').join('') + '</div>'; }
    html += '<div class="g-mb"><button class="back" data-mact="close">‹ ' + esc(tr('NAZAJ')) + '</button><button class="buy' + (ok ? ' ok' : '') + '" data-mact="' + (D4[el] && m.stk ? 'stock' : 'buy') + '"' + (can ? '' : ' disabled') + '>' + esc(buy) + (note ? '<small>' + esc(note) + '</small>' : '') + '</button></div>';
    box.innerHTML = html; void en;
    // the marks: the thing of the chosen tile blue (else the one tapped), the others of this menu orange; the new part seen on the car
    const kb = keyOfOpt(el, m.sel[0], m.sel[1], m.key) || m.key;
    const wh = el === 'gume' || el === 'platisca', tc = !!m.car || (wh && !m.rgl);   // (#1766 7, 19. 12.: the tyres off the regal: only the shelf's things lit, as on main; the car and the camera as they were)
      // (the tyres and the rims, from the car or from a tile: all four wheels lit and 15 cm out (A4; the user 18. 12.))
    G.mark(kb, keysOf(el), tc, tc ? { el: wh ? 'platisca' : el, part: wh ? null : m.lit || m.part || null, out: wh, win: el === 'zatemnitev' && !!m.lit } : null);   // (A, pregled 15. 12.: vsak del na avtu sam svetel (luč, šipa, ogledalo); del brez svojega dela mreže (barva): ves avto   // (only that part bright, 15. 12.)   // (the car bright in the veil only when it was tapped)
    G.drawer(kb && kb.startsWith('drw:') ? el : null);   // (the chosen part's drawer out)
    pvOn(el, m.sel, !!D4[el] && m.stk);   // (the chosen option of a part on the car at once, before it is bought: decision 9, 14. 12. 2026)
    G.preview(null);   // (no preview of the chosen colour: the car keeps its old one till it is painted, the user's answer to garaza-barva-predogled, 16. 11. 2026, option 3)
    ghostOn(el, m.sel);
    // the menu at the bottom when at the top it would cover what was tapped; a drawer: the menu stays at the top, the picture lowered
    // till the drawer is under it (when it fits on the screen; measured as the picture stands without it). The car tapped (a wheel, a rim,
    // a lamp ...): what was tapped is the car, kept in sight whatever tile is chosen, no drawer lowering the picture (a rim not on a
    // regal had no box: the menu stayed at the top over the car); its paint not: the chosen colour's circle on the floor is named
    box.classList.remove('bot', 'd4'); box.style.bottom = ''; const onCar = !!m.car || el === 'gume' || el === 'platisca', b = onCar ? G.box('car') : kb && G.box(kb), top = box.offsetTop, h = box.offsetHeight || 330, dw = !onCar && !!kb && kb.startsWith('drw:') && G.drawerBox(kb.slice(4));
    let drop = 0; if (dw) { const need = Math.ceil(top + h + 8 - dw.y); if (need > 0 && dw.y + dw.h + need <= $('g-stage').clientHeight - 4) drop = need; }
    // (P861: a light drawer's menu its tray: out of the drawer, its foot on the drawer's top, when it fits under the page's head)
    const port = true;   // (user 18. 12. 2026: »menu naj se vedno odpira spodaj«; #1766 8, 19. 12.: lying too, every menu at the foot, no drop, no tray (a panel's small at the bottom right))
    if (port) drop = 0;
    const d4 = !port && !!D4[el] && !!dw && dw.y - h - 4 > 60; box.classList.toggle('d4', d4); box.style.bottom = d4 ? Math.round($('g-stage').clientHeight - dw.y + 4) + 'px' : ''; if (d4) drop = 0;
    G.drop(drop); box.classList.toggle('bot', port || (!d4 && !dw && !!b && b.y < top + h + 8 && b.y + b.h > top));   // (measured where it stands at the top)
    // (upright, a drawer: the menu at the foot would cover it, so the picture raised till the open drawer stands above the menu (18. 12.))
    if (port && dw) { const up = Math.ceil(dw.y + dw.h + 6 - box.offsetTop); if (up > 0) G.drop(-Math.min(up, Math.max(0, dw.y - 60))); }
    // (a panel of the car tapped (the hood, a door, the boot lid): standing, the menu at the bottom; lying, small at the bottom right, the
    // open panel in sight)
    const side = (!!m.panel || onCar) && innerWidth > innerHeight; box.classList.toggle('side', side); if ((m.panel || onCar) && !side) box.classList.add('bot');   // (upright: across the width at the foot, as it was (the coordination 15. 12.); every part of the car tapped as the door's: the menu never over the car; #382 A, 15. 12.)
  }
  // a part's preview (decision 9, 14. 12. 2026, »Ko uporabnik klikne jeklena naj se vrata spremenijo v jeklena«): the five parts of the car
  // shown with the chosen tile at once; NAZAJ, another car or KUPI: the car as it is back first (KUPI's arms then fit it)
  const LONG_FIT = { on: true };   // (predaja 18. 12.: animacije montaže spet kot na main, z rokami; kratka (fitQuick, D 15. 12.) samo še s __garage.longFit = false)
  const PV_EL = ['vrata', 'zarometi', 'krilo', 'platisca', 'ogledala', 'zatemnitev', 'auspuh', 'aero', 'zadnje_luci', 'maska', 'nalepke', 'celjusti', 'zmigavci', 'luc_pod_avtom', 'gume', 'streha', 'stresna_zajemalka'];   // (A7, pregled 15. 12.: vsak viden del takoj na avtu)   // (zatemnitev: the windows' tint, A2 15. 12.)
  let pvK = null;
  const ghostOn = (el, v) => { const E = EL[el], c = C(); if (E && E.k) { const P = Object.assign({}, c.parts, { [el]: v }), L0 = levels(c.parts), L1 = levels(P); if (L1[E.k] !== L0[E.k]) G.ghost(E.k, L1[E.k]); else G.ghostOff(); } else G.ghostOff(); };
  function pvOn(el, v, stk) {
    const c = C(); if (!PV_EL.includes(el) || !v) { pvOff(); return; }
    const P = Object.assign({}, c.parts); if (stk || isStock(el, v)) delete P[el]; else P[el] = v;
    const k = S.car + ':' + JSON.stringify(toDeli(P)); if (k === pvK) return;
    if (JSON.stringify(toDeli(P)) === JSON.stringify(toDeli(c.parts))) { pvOff(); return; }
    const sp = spec(S.car); sp.upg = levels(P); sp.deli = toDeli(P);
    // (the car with it is built in steps, 24. 12. 2026: the panel opened and the level's ghost once it stands there)
    if (G.partsPreview(sp, el, () => { if (!menu) return; if (menu.panel && menu.part) G.openPart(menu.part); if (menu.el === el && menu.sel) ghostOn(el, menu.sel); })) pvK = k;
  }
  function pvOff() { if (pvK == null) return; pvK = null; G.partsPreview(null); }
  function tile(t, j) { if (!menu) return; if (D4[menu.el]) menu.stk = j < 0; if (j >= 0) menu.sel = [t, j]; drawMenu(); }
  // buying the chosen option: paid, fitted, the menu closed; the car's upgrade played when one of its four levels changes, else a word
  // that it is done (the paint: the chamber; the service: the arms)
  function buyMenu() {
    const m = menu, c = C(); if (!m) return; if (!c.own && !(c.kar && m.el === 'servis')) { toast(tr('Najprej kupi avto.'), true); return; } const el = m.el;   // (the menu of a car not bought looks as for one bought; only its button says so)
    if (el === 'servis') { const ids = m.sel[1] === 3 ? ['clean', 'body', 'engine'] : [SRV[m.sel[1]].id], p = svcCost(c, ids).p; if (denarZa(c) < p) { premalo(p, denarZa(c)); return; } closeMenu(); doService(ids); return; }   // (too little money: the menu stays, as a part's)
    const [t, j] = m.sel; if (el === 'aero' && t >= 2 && raceLocked(c)) return;
    const mine = haveIt(c, el, [t, j]), p = mine ? 0 : price(el, t, j); if (!pay(p)) { drawMenu(); return; }   // (a part the car has: fitted again free)
    const from = m.key; haveAdd(c, el, [t, j]); closeMenu(); lastCost = p; fit(el, [t, j], from);
  }
  function fit(el, v, from) {
    ppArm();   // (PREJ/POTEM: the car as it was, before this part)
    const c = C(), L0 = levels(c.parts), was = c.parts[el]; if (v && !isStock(el, v)) c.parts[el] = v; else delete c.parts[el]; const L1 = levels(c.parts), k = EL[el].k; save(); render();
    if (el === 'zarometi') lampsOut = c.parts[el] ? null : S.car;   // (K223, 24. 12.: back to the stock lamps: out when the show ends, lampsStock)
    const name = L2(EL[el].n) + ' · ' + (v ? L2(opt(el, v[0], v[1])[0]) : tr('serijsko'));
    lastFit = name;
    // (a tyre or a rim: an arm puts it on, from the regal when it stands there, else off the trolley; KONČANO when it is on)
    // (D, mašina B: vsak del kratko, ≈ 2 s; dolge predstave z rokami ostanejo v garage3d za kasneje)
    if (!LONG_FIT.on) { G.fitQuick(el, spec(S.car)); return; }
    // (the long shows by the ring's arms: kept, only for the tests now — __garage.longFit = true)
    if (el === 'gume' || el === 'platisca') { const key = v ? keyOfOpt(el, v[0], v[1]) : null; G.fit(el, spec(S.car), { src: key && key.startsWith('rgl:') ? key : null }); return; }
    const key = v ? keyOfOpt(el, v[0], v[1], from) : null, lvc = !!k && L1[k] !== L0[k], sp = spec(S.car), real = (w) => w && !isStock(el, w) ? w : null; if (lvc) sp.upg = L0;
    G.fitPart(el, sp, { src: key, from: real(was) ? optN(was) : 0, to: real(v) ? optN(v) : 0, fromK: slotOf(el, real(was)), toK: slotOf(el, real(v)), up: lvc ? [k, L1[k]] : null });
  }
  let lastFit = null, lastCost = 0;
  // (K223, 24. 12.: ↺ SERIJSKO of the head lamps: the fitting's show ends with the lamps' test, both lit, which suits the lamps bought;
  // the stock ones are out when it is over, as on the car before any were bought (the garage's standing car: the lamps out, N6),
  // the ones lit by a tap too, and the tail lamps' glow of that test. The car whose lamps went back to stock, null: none waiting)
  let lampsOut = null;
  function lampsStock() { const id = lampsOut, cv = G.cur; lampsOut = null; if (!id || id !== S.car || !cv || !cv.M || cv.M.id !== id || C().parts.zarometi) return;
    // (K231, 24. 12.: lamps lit by a tap: that tap forgotten, not kept as »put out by a tap«, which would keep the next lamps bought dark
    // through their own test. Garage3D forgets a car's taps when the lamps of another id are set: here for that one call a car of no id)
    if (G.lampT && [0, 1].some(i => G.lampT(i))) { const M0 = cv.M; cv.M = Object.assign({}, M0, { id: null }); try { G.lamp(0, false); } finally { cv.M = M0; } }
    (cv.head || []).forEach((s) => { s.material.opacity = 0; s.visible = false; s.scale.setScalar(0.9); });
    for (const s of cv.tailG || []) { s.material.opacity = 0; s.visible = false; } }   // (the tail lamps' faint glow of the lamps' test too)
  // PREJ/POTEM (the plates' common end): when the show is over, a button shows the car as it was before the part or the paint and
  // again as it is now (at once, the same view); gone with the next show, a menu or another car (the car as it is now back first)
  let pp = null;
  function ppArm() { ppOff(); pp = { a: spec(S.car), car: S.car, armed: true, before: false }; }
  function ppShow() { if (!pp || !pp.armed || pp.car !== S.car) return; pp.armed = false; const b = $('g-pp'); b.textContent = tr('PREJ'); b.classList.add('on'); }
  function ppTap() { const q = pp; if (!q || q.armed || q.car !== S.car) return; q.before = !q.before; q.tap = true; $('g-pp').textContent = tr(q.before ? 'POTEM' : 'PREJ'); G.reshow(q.before ? q.a : spec(S.car)); }   // (its own show busy meanwhile: not the end of the button)
  function ppOff() { if (!pp) return; const q = pp; pp = null; $('g-pp').classList.remove('on'); if (q.before && q.car === S.car) G.reshow(spec(S.car)); }
  // (an option's place among its drawer's four, -1: not in it)
  const slotOf = (el, v) => !v || !DRAWER[el] ? -1 : DRAWER[el].findIndex(n => { const o = findOpt(el, n); return !!o && o[0] === v[0] && o[1] === v[1]; });
  function stock() { if (!menu) return; const el = menu.el; closeMenu(); fit(el, null); }

  /* ---------------- what the buttons and the taps do ---------------- */
  const G = Garage3D;
  let toastT = 0, chipT = 0;
  function toast(t, bad) { const el = $('g-toast'); el.textContent = t; el.className = 'g-toast on' + (bad ? ' bad' : ''); clearTimeout(toastT); toastT = setTimeout(() => { el.className = 'g-toast'; }, 2600); }
  // (the chip over the car: a word with its picture (as the game's stats: the power's bolt, the state's wrench), what changed: before → after)
  const CHIP_I = {
    power: '<svg viewBox="0 0 32 32"><path d="M18 3L7 18h8l-2 11 12-16h-8z" fill="none" stroke="currentColor" stroke-width="2.8" stroke-linejoin="round"/></svg>',
    cond: '<svg viewBox="0 0 32 32"><path d="M20.5 4.5a6.5 6.5 0 0 0-6 9L5 23v4h4l9.5-9.5a6.5 6.5 0 0 0 9-6l-4 1.5-3-3 1.5-4z" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linejoin="round"/></svg>' };
  let lastChip = null;
  function chip(small, big, icon, cost) { const el = $('g-chip'); lastChip = { small, big: big.replace(/<[^>]+>/g, ''), icon: icon || '', cost: cost || '' };   // (cost: what it cost, under it)
    el.innerHTML = '<small>' + (icon ? '<i>' + CHIP_I[icon] + '</i>' : '') + esc(small) + '</small><b>' + big + '</b>' + (cost ? '<small class="c">' + esc(cost) + '</small>' : ''); el.className = 'g-chip on'; clearTimeout(chipT); chipT = setTimeout(() => { el.className = 'g-chip'; }, 2400); }
  function premalo(p, ima) { const el = $('g-cr'); el.classList.remove('poor'); void el.offsetWidth; el.classList.add('poor'); setTimeout(() => el.classList.remove('poor'), 500); toast(tr('Premalo denarja: potrebuješ {0}, imaš {1}.', eur(p), eur(ima)), true); return false; }
  function pay(p) {
    if (S.money < p) return premalo(p, S.money);
    if (p > 0) { const from = S.money; S.money -= p; countMoney(from, S.money); const el = $('g-cr'); el.classList.remove('pay'); void el.offsetWidth; el.classList.add('pay'); G.sfx('coin'); }
    return true;
  }
  let moneyAnim = 0;
  function countMoney(a, b) { cancelAnimationFrame(moneyAnim); const t0 = performance.now(), el = $('g-money'); const st = (t) => { const k = Math.min(1, (t - t0) / 700); el.textContent = num(Math.round(a + (b - a) * (1 - Math.pow(1 - k, 3)))); if (k < 1) moneyAnim = requestAnimationFrame(st); }; moneyAnim = requestAnimationFrame(st); }
  function pickCar(id) {
    if (id === S.car) return;
    ppOff(); closeMenu(); S.car = id; save(); render();
    $('g-name').parentElement.classList.remove('new'); void $('g-name').offsetWidth; $('g-name').parentElement.classList.add('new');
    G.swap(spec(id));
  }
  // (another profile: its car on the table (the same car again: shown at once with its parts and colour, else a swap))
  function carAgain() { if (G.cur && G.cur.M.id === S.car) G.reshow(spec(S.car)); else G.swap(spec(S.car)); }   // (queued: not over a show that plays)
  let back = false;   // (the way the cars were leafed last)
  function step(d) { back = d < 0; const R = row(S.car), i = R.indexOf(S.car); pickCar(R[(i + d + R.length) % R.length]); }
  // (the button with the car and the truck: the other half's car shown last, at first its first)
  function vrsta(h) { if (h === half(S.car)) return; back = false; S.last = lastOf(S.last); S.last[half(S.car)] = S.car; pickCar(lastOf(S.last)[h] || ROWS[h][0]); }
  // (what a service costs: the items it does (not those as new), their price (more than one: the full service's 15 % off))
  function svcCost(c, ids) { const list = SRV.filter(s => ids.includes(s.id) && srvPrice(s, c, S.car) > 0); return { list, p: fullPrice(list.map(s => srvPrice(s, c, S.car))) }; }
  const condPc = (c) => Math.round((c.cond.clean + c.cond.body + c.cond.engine) / 3 * 100);   // (the state: as the service's menu says it)
  let svcChip = null;
  // POPRAVI: the bodywork service straight from the car's view, while it stands there with the damage of a race (none to pay for: just gone)
  function popravi() { const c = C(); if (!skodaJe(c)) { if (umazanJe(c)) { pustiSkodo(c, GO().oprano(c.skoda)); save(); render(); if (G.cur) { GO().skoda(THREE, G.cur, c.skoda || null); G.setCond(); } } return; }   // (setCond: the model's dirt and scratches anew, the wash seen at once)
    if (imam(c) && svcCost(c, ['body']).list.length) doService(['body']); else { const w = !!c.wreck && !(GO() && GO().dirkaOf(c.skoda)); delete c.wreck; pustiSkodo(c, GO() ? GO().popravljeno(c.skoda) : null); karOut(S.car, 0); save(); render(); if (w || G.cabUp) { hoodOff(); G.reshow(spec(S.car)); } else if (GO() && G.cur) { GO().skoda(THREE, G.cur, c.skoda || null); G.setCond(); } } }
  function pustiSkodo(c, s) { if (s) c.skoda = s; else delete c.skoda; }
  function doService(ids) {
    const c = C(); if (!imam(c)) return;
    const { list, p } = svcCost(c, ids);
    if (!list.length) return;
    if (c.kar ? denarZa(c) < p && !premalo(p, denarZa(c)) : !pay(p)) return;   // (a career's car: from the career's coins, karOut)
    const a = condPc(c); for (const s of list) c.cond[s.id] = 1;
    if (list.some(s => s.id === 'body')) delete c.wreck;   // (Karoserija, Popoln: the dents, the glass, the lamps, the parts mended too)
    if (list.some(s => s.id === 'body')) pustiSkodo(c, GO() ? GO().popravljeno(c.skoda) : null);   // (the bodywork service repairs the race's damage too; the garage shows it gone at the service's end)
    if (c.skoda && list.some(s => s.id === 'clean')) pustiSkodo(c, GO() ? GO().oprano(c.skoda) : null);   // (washed: the race's dirt is gone, its damage stays)
    if (c.kar) { karOut(S.car, p); if (p > 0) { G.sfx('coin'); toast(tr('Plačano iz kariere: {0}.', eur(p))); } }
    svcChip = { a, b: condPc(c), left: list.length };   // (its end on the chip: the state before → after, as the power after an upgrade)
    save(); render();
    if (G.cabTilts) { hoodOff(); G.openPart('hood', false); }   // (B742: a cab over its engine down before the service)
    G.service(list.map(s => s.id), { clean: 1, body: 1, engine: 1 });
  }
  // (a car not bought: the colour picked is the player's, saved also when it is the one shown already or the factory's: the menu and the race draw it, B860)
  const izbral = (c, col) => { if (c.own || c.izb) return; c.izb = true; if (col === c.color) save(); };
  // a colour circle: the car painted in the glass chamber (the paint's show, G.paint), free, no menu (N24, 16. 12. 2026)
  function doPaint(col) {
    const c = C(); if (!c || !COLORS[col]) return; izbral(c, col); if (col === c.color) return;
    if (!c.own) { ppOff(); c.color = col; save(); render(); queueThumbs([S.car]); G.paint(COLORS[col][0], stripeOf(c)); return; }   // (a car not bought: the same paint show, free, nothing else changed; user 18. 12. 2026: »vrni animacijo«)
    lastCost = 0; ppArm(); c.color = col; c.cond.clean = 1; c.cond.body = 1; delete c.wreck; delete c.skoda; karOut(S.car, 0); save(); render(); queueThumbs([S.car]);
    G.paint(COLORS[col][0], stripeOf(c));
  }
  // (the car at once in that colour, no show: N5, 15. 12. 2026; the tests' and a car's not owned)
  // the stripes' colour (auto, one of the garage's colours, none) and the car's number (1..99): free, at once, no machine (the decals' drawer, N14)
  function doStripe(i) {
    const c = C(); if (!c.own) return;
    if (i === 'off') c.stripe = false; else { c.stripe = true; c.sc = Number.isInteger(i) && i >= 0 && i < COLORS.length ? i : -1; }
    save(); thumbs[S.car] = {}; carAgain(); if (menu) drawMenu();
  }
  function doNum(d) { const c = C(); if (!c.own) return; c.num = (numOf(S.car) - 1 + d + 99) % 99 + 1; save(); if (menu) drawMenu(); }
  function paintNow(col) {
    const c = C(); if (!c || !COLORS[col]) return; izbral(c, col); if (col === c.color) return;
    ppOff(); c.color = col; save(); render(); queueThumbs([S.car]); G.reshow(spec(S.car));
  }
  function buy() {
    const id = S.car, p = PRICE[id] || 0;
    if (S.cars[id].own || !pay(p)) return;
    S.cars[id].own = true; if (S.rent === id) S.rent = null;
    if (S.cars[id].skoda && !S.cars[id].kar) { delete S.cars[id].skoda; if (GO() && G.cur && G.cur.M.id === id) GO().skoda(THREE, G.cur, null); }   // (bought: a new car, without the look of the race driven in it before)
    save(); render(); G.sfx('ping');
    chip(tr('NOV AVTO V GARAŽI'), esc(M().name));
  }
  // RENT A CAR: the car for one race (its rent paid now; another rented before is given back), driven as it is, no service after
  // (one car rented at a time: another one rented before the race gives the first back, its rent paid back)
  function rent() {
    const id = S.car, old = S.rent && S.rent !== id ? S.rent : null; if (S.cars[id].own || S.rent === id || locked(id)) return;
    const net = rentOf(id) - (old ? rentOf(old) : 0); if (net > 0 && !pay(net)) return;
    if (net < 0) { const from = S.money; S.money -= net; countMoney(from, S.money); }
    S.rent = id; save(); render(); G.sfx('ping'); if (old) toast(tr('{0} je vrnjen, najemnina povrnjena.', model(old).name));
    chip(tr('NAJET ZA ENO DIRKO'), esc(M().name));
  }
  // a tap on the picture: a part of the regal (its element's menu, its option chosen), a drawer of the cabinet (its element's menu, it comes
  // out), a maquette (its car onto the table), the SERVICE button,
  // a colour circle (the paint in that colour), the lift (the car up, seen from below; again: down), the car (its wheels: the tyres; its body: the
  // aero kits); elsewhere: the menu closed
  // (B858, the user's decision of 25. 12., d14-kabina: a quick second tap on a truck's cab that is just tipping met the shelf behind it, the
  // camera on its way: till the cab is up (cabTilt, ~1 s) a tap at the same place does nothing; one elsewhere, or after it, works at once)
  const TIP_PX = 40; let tipAt = null;   // (the same place: within 40 CSS px of the tap that tipped the cab, a finger's double tap)
  function onTap(x, y) {
    if (tipAt && G.cabTilts && G.isOpen('hood') && G.cabUp < 1 && Math.hypot(x - tipAt[0], y - tipAt[1]) <= TIP_PX) return;
    tipAt = null;
    const h = G.pick(x, y); G.sound(S.sound);
    if (h && h.kind === 'pod') { closeMenu(); return; }   // (seen from below, no part by the finger: nothing but an open menu shut; the view stays)
    if (!h) { closeMenu(); return; }
    if (h.kind === 'zaslon') { closeMenu(); const V = window.GarageVidez; if (V && V.mon) V.mon.setClassic(!V.classic()); return; }   // (a monitor: both screens 3D <-> classic, nothing to open)
    if (h.kind === 'lift') { const m0 = !!menu; closeMenu(); if (!(m0 && G.under)) G.below(!G.under); return; }   // (the lift: the car up, seen from below; again: down. Under the car with a menu open: the tap closes the menu first)
    if (h.kind === 'und') { if (h.key === 'und:kolesa' && !UND_TAGS && EL.gume) { openMenu({ el: 'gume', key: null, car: true }); return; } { const m0 = !!menu; closeMenu(); if (!m0 && G.under) G.lift(); } return; }   // (under the car: a wheel shows »Kolesa«; N20: the bare underside as anywhere else: the car down, the camera back)
    // (a head lamp on the car (Kolibri, 15. 12.: each lamp on its own): the first tap lights it and opens the lamps' menu, the second puts
    // it out and closes the menu, a third lights it again; kept for the car till another comes, Garage3D.lamp)
    if (h.lamp != null && G.lamp) { const on = !G.lampT(h.lamp); for (const i of [0, 1]) G.lamp(i, on); if (!on) { closeMenu(); return; } }   // (#1766, 19. 12.: a tap on either lamp lights or puts out both at once)
    // (#1766, 19. 12.: the doors, the boot lid and the bonnet each on its own, any of them open at once; an open one stays open whatever
    // else is tapped (a menu shut, back), it shuts only when tapped itself; the camera home again)
    // (N20, 24. 12. again: the bonnet up with the camera over the bay and no menu, tapped: its menu (the car's that has one); tapped again: shut)
    const hoodMenu = h.key === 'car:hood' && hoodView && !menu && shows('hauba');
    if (!hoodMenu && (h.key === 'car:hood' || h.key === 'car:door' || h.key === 'car:trunk') && h.part && G.isOpen && G.isOpen(h.part)) { G.openPart(h.part, false); closeMenu(); G.bayCam(false); hoodView = false; return; }
    if (h.key === 'car:hood' && h.part === 'hood' && !hoodView && !(menu && menu.part === 'hood')) {   // (N20: the bonnet up, the camera over the bay, no menu)
      closeMenu(); G.markOff(); if (G.openPart('hood') && G.bayCam(true)) { hoodView = true; if (G.cabTilts) tipAt = [x, y]; return; } G.openPart('hood', false); }
    let m = null;
    if (h.kind === 'mq') { const id = cabinet()[h.i]; closeMenu(); if (id) pickCar(id); return; }   // (a maquette: its car onto the table)
    if (h.lamp != null && EL.zarometi) m = { el: 'zarometi', key: null, car: true };   // (a lit head lamp: the lamps' menu, not the paint (Kolibri, A1, 15. 12.))
    else if (h.kind === 'service') m = { el: 'servis', key: h.key };
    else if (h.kind === 'drw' && EL[h.el]) m = { el: h.el, key: h.key, sel: has(C(), h.el) ? null : findOpt(h.el, DRAWER[h.el][0]), stk: D4[h.el] ? !C().parts[h.el] : undefined };   // (a drawer: the part on the car, else its drawer's first)
    else if (h.kind === 'col') { closeMenu(); doPaint(h.i); return; }   // (a colour circle: no menu, the car painted in the chamber, free; N24, 16. 12.)
    else if (h.key === 'car:el' && EL[h.el]) m = { el: h.el, key: null, car: true, part: h.part || null, panel: !!h.part };   // (a part on the car the shop sells: its menu; under the open bonnet the bay's (the bonnet stays up, its menu at the foot as the bonnet's); garaza-klik-deli, 24. 11.)
    else if (h.key === 'car:win' && EL.zatemnitev) { G.win(h.part); m = { el: 'zatemnitev', key: null, car: true, lit: h.part || null }; }   // (a door's window: down if up, up if down; the windows' menu, A2 #382 15. 12.)
    else if (h.key === 'car:wheel') { if (menu && menu.car && menu.el === 'gume') { closeMenu(); return; } m = { el: 'gume', key: null, car: true }; }   // (the tyres again: their menu closed, the wheels back in; A4, 15. 12.)
    else if (h.key === 'car:hood' || h.key === 'car:door' || h.key === 'car:trunk') { m = { el: { 'car:hood': 'hauba', 'car:door': 'vrata', 'car:trunk': 'prtljaznik' }[h.key], key: null, car: true, part: h.part || null, panel: true }; }   // (the panel opens on its hinge, a car with a kit; garaza-klik-deli-izbira, 23. 11.)   // (the same panel again: shut, its menu closed; A3, 15. 12.)
    else if (h.name && sold(h.name)) { const [el, en] = REGAL[h.name]; m = { el, key: h.key, sel: findOpt(el, en), rgl: true }; }   // (rgl: a shelf's part opens its menu as on main, user 18. 12. 2026)
    if (!m) { closeMenu(); return; }
    if (!m.rgl && !shows(m.el)) { closeMenu(); if (m.lit !== undefined || m.panel && m.part && G.openPart(m.part)) return; toast(tr('{0} tega dela nima.', M().name)); return; }   // (a shelf's or a drawer's part the car does not draw: no menu, a word why)   // (24. 12.: a panel the shop sells no other of for this car still opens on its hinge (the boot door of the Kozorog, Vran ...), no word; nor a word for a window, it has moved)
    if (m.sel) m.tab = m.sel[0];
    G.markOff(); G.ghostOff(); menu = null; openMenu(m);
    if (menu && m.part) G.openPart(m.part);
    G.bayCam(!!(menu && m.part === 'hood'));   // (#1766: a part's tap leaves the camera where it is; only the bonnet (and the lift) move it; tyres and wing no longer)
    hoodView = !!(menu && m.part === 'hood');   // (into the bay with the bonnet up, home again otherwise)
  }
  /* ---------------- e1 and f1 (Matej 27. 11. 2026, #1068): two cars side by side (the car »Za to progo« went, Matej 16. 12.) ----------------
     Only the game's own car data (Core.MODELS: kW, kg, the drive, the category, the grip on loose ground; the parts' upgrade levels for
     the power); the driving does not change. */
  const DRV = { AWD: ['AWD', 'vsa štiri kolesa'], FR: ['FR', 'zadaj, motor spredaj'], FF: ['FF', 'spredaj'], MR: ['MR', 'zadaj, motor v sredini'], RR: ['RR', 'zadaj, motor zadaj'] };
  function onAct(act) {
    G.sound(S.sound);
    switch (act) {
      case 'prev': step(-1); break;
      case 'next': step(1); break;
      case 'buy': buy(); break;
      case 'rent': rent(); break;
      case 'popravi': popravi(); break;
      case 'locked': toast(tr('{0} je na voljo v polni igri.', M().name)); break;
      case 'go': { const go = $('g-go'); go.classList.add('done'); go.textContent = tr('Izbran ✓'); toast(tr('{0} je izbran za naslednjo dirko.', M().name)); setTimeout(() => head(), 1600); break; }
      case 'osebna': vrsta(0); break;
      case 'velika': vrsta(1); break;
      case 'under': closeMenu(); G.below(!G.under); break;
      case 'back': if (G.under) { closeMenu(); G.below(false); return true; }   // (from below first back to the garage, the garage closed only by the next one)
        if (EMB) { embClose(GAME_CAR ? S.car : null, ''); break; } location.href = 'index.html?zaslon=avto' + (GAME_CAR ? '&avto=' + encodeURIComponent(S.car) : ''); break;   // (the game's car screen, on the car shown)
      case 'track': if (!C().own && S.rent !== S.car) break; if (EMB) { embClose(S.car, 'proga'); break; } location.href = 'index.html?zaslon=avto&avto=' + encodeURIComponent(S.car) + '&naprej=proga'; break;   // (the game's track screen with the car shown, when it is the player's)
      case 'skip': G.skip(); break;
      case 'pp': ppTap(); break;
      case 'coins': toast(tr('Imaš {0}.', eur(S.money))); break;
      case 'lang': S.lang = S.lang === 'en' ? 'sl' : 'en'; save(); setLang(); break;
      case 'reset': if (S.mode === 'game') break; { const g = S.guide, fl = S.flag; S = profile(S.mode); S.demo = true; S.guide = g; S.flag = fl; } save(); closeMenu(); render(); carAgain(); toast(tr('Profil je ponastavljen.')); break;
      case 'demo-off': $('g-demo').classList.add('off'); resize(); break;   // (the buttons at the top higher: the picture fitted again; hidden only till the garage is opened again, not saved: Matej 27. 11. 2026)
    }
  }
  function setLang() { Lang.set(S.lang); Lang.apply(document.body); $('g-lang').textContent = S.lang === 'en' ? 'SL' : 'EN'; if (G.relang) G.relang(); posterShow(); render(); }

  /* ---------------- the guide on the first visit: what can be tapped, one thing at a time ---------------- */
  const GUIDE_AT = ['rgl:TURBO', 'mq0,mq1,mq2', 'drw:zarometi,drw:zavore', 'service', 'col0', '#g-prev,#g-next'];   // (what each step rings: things in the picture (one ring round them), or the page's elements, each its own ring)
  const GUIDE = [
    ['Deli na regalu', 'Tapni del na regalu: odpre se meni z možnostmi in cenami. Izbrani del vidiš prosojno na avtu.'],
    ['Avti na omarici', 'Na omarici so tvoj avto, avto za najem in avto naprodaj. Tapni maketo in avto stoji na plošči.'],
    ['Predali', 'V predalih omarice so luči, maske, nalepke, čeljusti in zavore. Tapni predal in izvleče se.'],
    ['Servis', 'Rdeči gumb SERVICE: pranje, karoserija, motor in olje.'],
    ['Barva', 'Tapni barvni krog: avto prebarvamo v stekleni komori.'],
    ['Drugi avti', 'Spodnja gumba pokažeta prejšnji ali naslednji avto.'],
  ];
  let gStep = -1;
  function guide(i) {
    const el = $('g-guide'); gStep = i; if (i >= GUIDE.length) { G.markOff(); el.className = 'g-guide'; el.innerHTML = ''; S.guide = 1; save(); return; }
    const k = GUIDE_AT[i], [t, p] = GUIDE[i], app = $('g-app').getBoundingClientRect(), pad = 3;   // (the frame tight round each target, no wide band; user 15. 12.)
    const uni = (a, b) => { const x = Math.min(a.x, b.x), y = Math.min(a.y, b.y); return { x, y, w: Math.max(a.x + a.w, b.x + b.w) - x, h: Math.max(a.y + a.h, b.y + b.h) - y }; };
    const rs = k[0] === '#' ? [...document.querySelectorAll(k)].map(e => e.getBoundingClientRect()).filter(b => b.width).map(b => ({ x: b.left - app.left, y: b.top - app.top, w: b.width, h: b.height })) : k.split(',').map(q => G.box(q)).filter(Boolean);
    // (the parts on the shelf: no frame, they light up as when tapped (G.mark); every other target its own tight frame)
    const lit = k.startsWith('rgl:'); G.markOff(); if (lit) G.mark(k, [], false, null);
    const ring = lit ? '' : rs.map(r => '<i class="ring" style="left:' + Math.round(r.x - pad) + 'px;top:' + Math.round(r.y - pad) + 'px;width:' + Math.round(r.w + 2 * pad) + 'px;height:' + Math.round(r.h + 2 * pad) + 'px"></i>').join('');
    const r = rs.length ? rs.reduce(uni) : null;
    const below = !r || r.y < app.height * 0.5, by = below ? (r ? r.y + r.h + pad + 14 : 140) : null;
    // (upright: under or over the ring, the screen's width; lying down: beside it, on the other half, by the ring's height (over it, the
    // ring low on the screen))
    const ty = app.width > app.height * 1.25 ? (r && r.x + r.w / 2 > app.width / 2 ? 'right:auto;' : 'left:auto;') + 'width:' + Math.round(Math.min(380, app.width * 0.42)) + 'px;'
        + (r && r.y + r.h / 2 > app.height * 0.6 ? 'bottom:' + Math.round(app.height - r.y + pad + 14) + 'px' : 'top:' + Math.round(Math.max(56, Math.min((r ? r.y + r.h / 2 : app.height / 2) - 70, app.height - 180))) + 'px')
      : below ? 'top:' + Math.min(by, app.height - 190) + 'px' : 'bottom:' + Math.max(16, app.height - r.y + pad + 14) + 'px';
    el.innerHTML = '<div class="veil"></div>' + ring + '<div class="bub" style="' + ty + '"><b>' + esc(tr(t)) + '</b><p>' + esc(tr(p)) + '</p><div><small>' + (i + 1) + ' / ' + GUIDE.length + '</small><button data-guide="1">' + esc(tr(i + 1 < GUIDE.length ? 'Naprej' : 'Razumem')) + '</button></div></div>';
    el.className = 'g-guide on';
  }

  /* ---------------- the page ---------------- */
  function bind() {
    document.addEventListener('click', (e) => {
      const t = e.target.closest('button'); if (!t) return;
      if (t.dataset.guide) { guide(gStep + 1); return; }
      if (t.dataset.act) return onAct(t.dataset.act);
      if (t.dataset.tab) { G.sound(S.sound); if (menu) { menu.tab = +t.dataset.tab; drawMenu(); } return; }
      if (t.dataset.sc) { G.sound(S.sound); doStripe(t.dataset.sc === 'off' ? 'off' : +t.dataset.sc); return; }
      if (t.dataset.num) { G.sound(S.sound); doNum(+t.dataset.num); return; }
      if (t.dataset.tile) { G.sound(S.sound); const [a, b] = t.dataset.tile.split(',').map(Number); tile(a, b); return; }
      if (t.dataset.mact) { G.sound(S.sound); if (t.dataset.mact === 'close') closeMenu(); else if (t.dataset.mact === 'buy') buyMenu(); else if (t.dataset.mact === 'stock') stock(); else if (t.dataset.mact === 'aero') { menu = null; openMenu({ el: 'aero', key: null, car: true }); } else if (t.dataset.mact.slice(0, 3) === 'el:' && EL[t.dataset.mact.slice(3)]) { const e = t.dataset.mact.slice(3); menu = null; openMenu({ el: e, key: null, car: true }); } return; }
      if (t.dataset.mode) { const g = S.guide, fl = S.flag; S = t.dataset.mode === 'game' ? fromCareer() : profile(t.dataset.mode); S.demo = true; S.guide = g; S.flag = fl; save(); closeMenu(); markMode(); render(); carAgain(); return; }
    });
    document.addEventListener('pointerdown', () => G.sound(S.sound), { once: true });
    window.addEventListener('resize', resize);
    window.addEventListener('keydown', (e) => { if (e.key === 'ArrowLeft') step(-1); else if (e.key === 'ArrowRight') step(1); else if (e.key === 'Escape') { const m0 = !!menu; closeMenu(); if (!m0) G.below(false); } });   // (Escape: an open menu first, then out of the view from below)
    window.addEventListener('popstate', () => { if (!EMB) G.below(false); });
    G.onTap = onTap;
    G.onHud = (k, d) => {
      if (k === 'under') { if (!EMB) { const h = history.state && history.state.under; if (d && !h) history.pushState({ under: 1 }, ''); else if (!d && h) history.back(); } return; }   // (the page on its own: the phone's Back leaves the view, not the page)
      if (k === 'busy') { $('g-stage').classList.toggle('busy', !!d); B = null; stepsOff(!d); cancelAnimationFrame(barRaf); barRaf = 0; if (d) { barZero(); if (pp && !pp.armed && !pp.tap) ppOff(); } else { if (pp) pp.tap = false; ppShow(); lampsStock(); } return; }
      if (k === 'fit') { const s = d.step.replace(/\./g, '_');   // (a show's step: its plan the show's start (the queued one's after the one before), the element's sentences)
        if (s === 'plan' || s === 'plain') { if (!B || B.fin) B = barNew(d.el === 'turbo' && d.lid === false ? 'turbo_c' : d.el); if (s === 'plan') { if (!B.P) B.pair = !!(d.jobs && d.jobs[0] && d.jobs[0].arm === '0+1'); B.P = d; } }
        if (!B) B = barNew(null); barSay(s, d); return; }
      if (k === 'paint') { if (!B || B.fin || B.el !== 'barva') B = barNew('barva'); barSay(d.step, d); return; }
      if (k === 'step') { if (B && !B.pair) { B.cnt = d.i + '/' + d.n; bar(); } return; }   // (a wheel's count: not by the plate's pair, its sentences say it)
      if (k === 'power') { if (B && !B.fin) barSay('power', d); const kw = d.kw || M().kw, a = kw * [1, 1.08, 1.16, 1.25][d.from], b = kw * [1, 1.08, 1.16, 1.25][d.lv];   // (the upgraded car's: another may be chosen meanwhile)
        chip(tr('MOČ'), Math.round(a) + ' kW → <em>' + Math.round(b) + ' kW</em>', 'power'); }
      else if (k === 'done') { if (B && !B.fin) { B.fin = true; bar(); }   // (the bar: all its stages done, the line full)
        if (d.kind === 'motor') { lastFit = null; lastCost = 0; return; }   // (its MOČ chip: the price not left for the next KONČANO)
        if (svcChip && SRV.some(s => s.id === d.kind) && --svcChip.left <= 0) { const q = svcChip; svcChip = null;   // (the service's last item done: the state before → after)
          chip(tr('STANJE'), q.a + ' % → <em>' + q.b + ' %</em>', 'cond'); lastFit = null; return; }
        const n = { clean: 'Pranje', body: 'Karoserija', engine: 'Motor in olje', paint: 'Barva' }[d.kind];
        chip(tr('KONČANO'), esc(lastFit || (n ? tr(n) : '')) + (lastFit ? '' : ' ✓'), '', lastCost ? '−' + eur(lastCost) : ''); lastFit = null; lastCost = 0; }
    };
  }
  // a show's bar under the picture (the plates' common bar, an_common): the element's stages as capsules (the done ones ✓, the one now
  // cyan with its name, the next ones their numbers, the last one Končano), the step now as a sentence (which arm does what, from where to
  // where), a line as far as the show has run (its own clock, Garage3D.showTime); PRESKOČI runs the show to its end at once (Garage3D.skip:
  // the same end, only sooner). Shown from the show's first sentence till it is over
  const STG = { gume: ['Izberi', 'Dvig', 'Snemanje', 'Nove gume'], platisca: ['Izberi', 'Dvig', 'Snemanje', 'Nova platišča'], auspuh: ['Izberi', 'Snemanje', 'Montaža', 'Zvok'],
    krilo: ['Tapni', 'Izberi', 'Priprava', 'Menjava', 'Montaža'], turbo: ['Izberi', 'Hauba gor', 'Montaža', 'Preizkus moči'], zarometi: ['Izberi', 'Roki dol', 'Menjava', 'Preizkus luči'],
    barva: ['Izberi barvo', 'Komora dol', 'Barvanje', 'Sušenje'], def: ['Izberi', 'Snemanje', 'Menjava', 'Montaža'], fin: ['Končano'] };
  STG.aero = STG.krilo; STG.turbo_c = ['Izberi', 'Montaža', 'Preizkus moči'];   // (a car without a bonnet of its own: the turbo on through the closed one)
  // (the step's sentence: [the stage it is in, the sentence, its words] or what gives it from the step's fields (d) and the show (B);
  // null: the sentence as it was. A word null: the arm's number; the other words through tr() too)
  const SAY = {
    def: { plan: [1, 'Kupljeno · roki se zbudita'], cart_in: [1, 'Voziček pripelje nov del'], bonnet_up: [1, 'Hauba je gor, podpira jo drog'], old_out: [1, 'Roka {0} sname stari del', null],
      grab: (d) => [2, d.rgl != null ? 'Roka {0} vzame nov del z regala' : 'Roka {0} vzame nov del z vozička', null],
      hop: [3, 'Roka {0} namesti nov del', null], swap: [3, 'Roka {0} namesti nov del', null], snap: [3, 'Del zaskoči'], screws: [3, 'Vijaki so priviti'], hoses: [3, 'Cevi so priklopljene'],
      put: (d) => d.where === 'regal' ? [3, 'Roka {0} postavi stari del na prazno mesto v regalu', null] : d.where === 'cart' ? [3, 'Roka {0} odloži stari del na voziček', null] : null,
      down: [3, 'Avto dol · roki gresta počivat'], revs: [3, 'Motor zaturira'], lights: [3, 'Preizkus luči'], cart_out: [3, 'Voziček odpelje'] },
    // (the tyres by the plate: both arms on one wheel (the bridge turns between them), its number and the place of the next ones; the
    // wheels one by one (the rims, a tyre without the regal): the arm, the old one off, onto the regal or the trolley, the new one on)
    gume: { plan: [1, 'Kupljeno · avto gre na dvigalko, roki se zbudita'],
      cart_in: (d, B) => [1, B.el === 'platisca' ? 'Vozička pripeljeta nova platišča' : 'Vozička pripeljeta nove gume'],
      off: (d, B) => { const n = B.P && B.P.n || 4, at = d.wf ? (d.ws > 0 ? 'spredaj desno' : 'spredaj levo') : (d.ws > 0 ? 'zadaj desno' : 'zadaj levo');
        if (!B.pair) return [2, 'Roka {0} sname {1}', null, B.el === 'platisca' ? 'staro platišče' : 'staro gumo'];
        return !d.j ? [2, 'Roka 1 sname staro gumo s platišča · kolo {0}/{1}', 1, n] : B.ws == null || d.ws === B.ws ? [3, 'Enako še kolo {0}/{1} ({2})', d.j + 1, n, at] : [3, 'Druga stran: kolo {0}/{1} ({2})', d.j + 1, n, at]; },
      grab: (d, B) => !B.pair ? [3, d.rgl != null ? 'Roka {0} vzame {1} z regala' : 'Roka {0} vzame {1} z vozička', null, B.el === 'platisca' ? 'novo platišče' : 'novo gumo'] : d.j ? null : [3, 'Roka 2 vzame novo gumo z regala'],
      pass: (d) => d.j ? null : [3, 'Most se zavrti: stara guma gre k regalu, nova k avtu'],
      swap: (d, B) => !B.pair ? [3, 'Roka {0} namesti {1}', null, B.el === 'platisca' ? 'novo platišče' : 'novo gumo'] : d.j ? null : [3, 'Roka 2 natakne novo gumo na platišče · kolo {0}/{1}', 1, B.P && B.P.n || 4],
      put: (d, B) => { if (!B.pair) { const w = B.el === 'platisca' ? 'staro platišče' : 'staro gumo'; return d.where === 'regal' ? [2, 'Roka {0} postavi {1} na prazno mesto v regalu', null, w] : d.where === 'cart' ? [2, 'Roka {0} odloži {1} na voziček', null, w] : null; }
        const n = B.P && B.P.n || 4; return d.j === n - 1 ? [3, n === 4 ? 'Vse 4 gume zamenjane · roki gresta gor' : 'Vse gume zamenjane · roki gresta gor'] : d.j ? null : [3, 'Roka 1 postavi staro gumo na prazno mesto v regalu']; } },
    auspuh: { plan: [1, 'Kupljeno · roki se zbudita · avto gre gor'],
      grab: (d, B) => [B.P && B.P.two ? 2 : 1, d.rgl != null ? 'Roka {0} dvigne nov auspuh z regala' : 'Roka {0} vzame nov auspuh z vozička', null],
      wrench: (d, B) => d.n === 1 ? [2, B.P && B.P.two ? 'Roka 2 z vijačnikom privije objemko' : 'Roka 1 z vijačnikom privije objemko'] : [1, 'Roka 1 z vijačnikom odvije objemko pod odbijačem'],
      off: [1, 'Roka 1 izvleče stari auspuh'], pass: [2, 'Most se zavrti za pol kroga: stari auspuh k regalu, nov k avtu'],
      hop: [2, 'Roka {0} potisne nov auspuh pod odbijač v objemko', null], swap: [2, 'Roka {0} potisne nov auspuh pod odbijač v objemko', null],
      put: (d, B) => B.P && B.P.two ? [2, 'Roka 1 postavi stari auspuh na prazno mesto v regalu'] : d.where === 'regal' ? [3, 'Roka {0} postavi stari auspuh na prazno mesto v regalu', null] : d.where === 'cart' ? [3, 'Roka {0} odloži stari auspuh na voziček', null] : null,
      revs: [3, 'Motor dvakrat zarjovi'] },
    krilo: { plan: [2, 'Kupljeno · roki se zbudita'], cart_in: [2, 'Voziček pripelje novo krilo'], old_out: [3, 'Roka {0} sname staro krilo s pokrova', null],
      grab: (d) => [3, d.rgl != null ? 'Roka {0} prime krilo na regalu in ga nese k avtu' : 'Roka {0} vzame krilo z vozička in ga nese k avtu', null],
      snap: [4, 'Roka {0} potisne krilo navzdol: nogi zaskočita v luknji', null], swap: (d, B) => B.seen.snap ? null : [4, 'Roka {0} postavi krilo na pokrov prtljažnika', null],
      put: (d) => d.where === 'regal' ? [4, 'Roka {0} postavi staro krilo na prazno mesto v regalu', null] : d.where === 'cart' ? [4, 'Roka {0} odloži staro krilo na voziček', null] : null,
      cart_out: [4, 'Voziček odpelje'] },
    // (the aero kit: the self-driving trolley with its pieces (the lip, the skirt, the diffuser), the wing last (its own plan, el krilo))
    aero: { plan: (d) => d.el === 'krilo' ? [4, null] : d.sill ? [3, null] : [2, 'Kupljeno · roki se zbudita'], cart_in: [2, 'Samovozeči voziček pripelje aero paket'],
      grab: (d, B) => { const P = B.P || {}; return P.el === 'krilo' ? [4, 'Roka {0} vzame krilo z vozička', null] : P.kind === 'skirt' ? [3, 'Roka {0} vzame prag z vozička', null] : P.kind === 'rear' ? [3, 'Roka {0} vzame difuzor z vozička', null] : [3, 'Roka {0} vzame sprednjo ustnico z vozička', null]; },
      swap: (d, B) => { const P = B.P || {}; return P.el === 'krilo' ? (B.seen.snap ? null : [4, 'Roka {0} postavi krilo na pokrov prtljažnika', null]) : P.kind === 'skirt' ? [3, 'Roka {0} položi prag vzdolž boka', null]
        : P.kind === 'rear' ? [3, 'Roka {0} namesti difuzor pod zadnji odbijač', null] : [3, 'Roka {0} potisne ustnico pod sprednji odbijač: zaskoči', null]; },
      snap: [4, 'Roka {0} potisne krilo navzdol: nogi zaskočita v luknji', null], put: (d, B) => d.where === 'none' ? null : [B.P && B.P.el === 'krilo' ? 4 : 3, 'Roka {0} odloži stari kos na voziček', null], cart_out: [4, 'Voziček odpelje'] },
    // (by the plate an_turbo (the regal's): roka 1 lifts and shuts the bonnet, roka 2 brings the turbo and bolts it down; else the bonnet by itself)
    turbo: { plan: [1, 'Kupljeno · roki se zbudita'], bonnet_grip: [1, 'Roka 1 dvigne haubo in jo podpre z drogom'],
      bonnet_up: (d, B) => B.seen.bonnet_grip ? null : [1, 'Hauba je gor, podpira jo drog'], cart_in: [1, 'Voziček pripelje nov turbo'],
      grab: (d) => [2, d.rgl != null ? 'Most se obrne · roka {0} vzame turbo z regala' : 'Roka {0} vzame turbo z vozička', null],
      swap: [2, 'Roka {0} položi turbo na motor', null],
      screws: (d, B) => B.seen.bonnet_grip ? [2, 'Roka {0} z vijačnikom privije turbo, priklopi cevi', null] : [2, 'Vijačnik privije turbo'],
      hoses: (d, B) => B.seen.bonnet_grip ? null : [2, 'Cevi so priklopljene'],
      put: (d) => d.where === 'regal' ? [2, 'Roka {0} postavi stari turbo na prazno mesto v regalu', null] : d.where === 'cart' ? [2, 'Roka {0} odloži stari turbo na voziček', null] : null,
      cart_out: [2, 'Voziček odpelje'], bonnet_close: [3, 'Roka 1 zapre haubo · motor steče'],
      bonnet_down: (d, B) => B.seen.bonnet_close ? null : [3, 'Hauba dol · motor zažene, preizkus moči'],
      revs: (d, B) => B.seen.bonnet_close ? [3, 'Motor steče · preizkus moči'] : [3, 'Hauba dol · motor zažene, preizkus moči'] },
    turbo_c: { plan: [1, 'Kupljeno · roki se zbudita'], cart_in: [1, 'Voziček pripelje nov turbo'],
      grab: (d) => [1, d.rgl != null ? 'Roka {0} vzame turbo z regala' : 'Roka {0} vzame turbo z vozička', null], swap: [1, 'Roka {0} položi turbo na motor', null],
      put: (d) => d.where === 'regal' ? [1, 'Roka {0} postavi stari turbo na prazno mesto v regalu', null] : d.where === 'cart' ? [1, 'Roka {0} odloži stari turbo na voziček', null] : null,
      cart_out: [1, 'Voziček odpelje'], power: [2, 'Motor zažene · preizkus moči'] },
    // (the headlamps: the near arm the near lamp, the far arm the far one at once; a drawer's: its tray with the new pair)
    zarometi: { plan: [1, 'Kupljeno · roka {0} se spusti k žarometu', null],
      cart_in: (d, B) => [1, B.P && B.P.drawer ? 'Voziček gre po nova žarometa v predal' : 'Voziček pripelje nova žarometa'],
      wrench: [1, 'Roka {0} z vijačnikom odvije vijake obroča', null], hop: [2, 'Roka {0} izvleče stari žaromet iz ležišča', null], old_out: [2, 'Roka {0} izvleče stari žaromet iz ležišča', null],
      cart_loaded: [2, 'Iz predala pride pladenj z novima lučema'], far_out: [2, 'Roka {0} hkrati zamenja še drugi žaromet', 2],
      put: (d, B) => d.where === 'none' ? null : [2, B.P && B.P.drawer ? 'Roka {0} položi stari žaromet na pladenj' : d.where === 'regal' ? 'Roka {0} postavi stari žaromet na prazno mesto v regalu' : 'Roka {0} odloži stari žaromet na voziček', null],
      grab: (d, B) => [2, B.P && B.P.drawer ? 'Roka {0} vzame nov žaromet s pladnja' : d.rgl != null ? 'Roka {0} vzame nov žaromet z regala' : 'Roka {0} vzame nov žaromet z vozička', null],
      swap: (d) => d.pod ? null : [2, 'Roka {0} potisne nov žaromet v ležišče', null], ring: [2, 'Roka {0} privije obroč', null],
      pod_out: [2, 'Predal se odpre · roka 2 iztegne podaljšek in vzame nov žaromet'], pass: [2, 'Roka 2 poda nov žaromet roki 1 nad avtom'],
      fit: [2, 'Roka 1 vstavi in privije nov žaromet, roka 2 ga drži'], far: [2, 'Enako še drugi žaromet'], pod_back: [2, 'Roka 2 se spet iztegne in odloži stari žaromet v predal'],
      lights: [3, 'Obe luči zasvetita (preizkus luči)'], drawer_back: [3, 'Pladenj se vrne v predal'], cart_out: [3, 'Voziček odpelje'] },
    barva: { chamber: [1, 'Komora se spusti čez avto · roki počivata'], spray: [2, 'Barva teče po bokih navzdol, zgoraj je že nova barva'], dry: [3, 'Steber piha vroč zrak čez avto · barva se suši'] } };
  // (the rims by the plate (an_platisca): arm 1 the wheel off its hub and down on the floor, the old rim out of the tyre; arm 2 the new one
  // into the tyre, the wheel back on and its 5 nuts, the next wheels the same; without the plate's plan (pair false): the tyres' sentences)
  const byRim = (k, f) => (d, B) => { if (B.pair) return f(d, B); const g = SAY.gume[k]; return typeof g === 'function' ? g(d, B) : g || null; };
  SAY.platisca = { plan: SAY.gume.plan, cart_in: SAY.gume.cart_in,
    off: byRim('off', (d, B) => { const n = B.P && B.P.n || 4, at = d.wf ? (d.ws > 0 ? 'spredaj desno' : 'spredaj levo') : (d.ws > 0 ? 'zadaj desno' : 'zadaj levo');
      return !d.j ? [2, 'Roka 1 s prijemalom sname kolo s pesta'] : B.ws == null || d.ws === B.ws ? [3, 'Enako še kolo {0}/{1} ({2})', d.j + 1, n, at] : [3, 'Druga stran: kolo {0}/{1} ({2})', d.j + 1, n, at]; }),
    lay: (d) => d.j ? null : [2, 'Roka 1 položi kolo na tla'], regrip: (d) => d.j ? null : [2, 'Roka 1 izvleče staro platišče iz gume'],
    grab: byRim('grab', () => null), pass: byRim('pass', () => null), press: (d) => d.j ? null : [3, 'Roka 2 vtisne novo platišče v gumo · roka 1 nese staro k regalu'],
    swap: byRim('swap', (d, B) => d.j ? null : [3, 'Roka 2 natakne kolo z novim platiščem, nato privije 5 matic · kolo {0}/{1}', 1, B.P && B.P.n || 4]),
    put: byRim('put', (d, B) => { const n = B.P && B.P.n || 4; return d.j === n - 1 ? [3, n === 4 ? 'Vsa 4 platišča zamenjana · roki gresta gor' : 'Vsa platišča zamenjana · roki gresta gor'] : null; }) };
  const BAR_T = { gume: 9.9, platisca: 9.8, turbo: 6.3, turbo_c: 12.8, krilo: 7.2, aero: 13, auspuh: 8, barva: 4.9, zarometi: 9.3, def: 10 };   // (a show's seconds on its own clock: the line's length)
  const WHEEL_K = new Set(['off', 'grab', 'swap', 'put', 'pass']);   // (a wheel's steps: its count stays)
  let B = null, barRaf = 0;
  const barNew = (el) => ({ el: el || 'def', t0: G.showTime, st: 0, lab: null, args: [], cnt: '', fin: false, P: null, pair: false, ws: null, seen: {} });
  // (a step: its sentence and its stage (never back); after the end only the sentence)
  function barSay(k, d) {
    const t = SAY[B.el] || {}, q = k in t ? t[k] : SAY.def[k], e = typeof q === 'function' ? q(d, B) : q;
    B.seen[k] = 1; if (d.ws != null) B.ws = d.ws;   // (the side after the sentence: the next wheel's compared with this one's)
    if (!e) return;
    if (!B.fin) B.st = Math.max(B.st, e[0]);
    if (e[1]) { const arm = (d.i != null ? +d.i : B.P && B.P.arm != null ? +B.P.arm : 0) + 1;
      if (e[1] !== B.lab && !WHEEL_K.has(k)) B.cnt = '';
      B.lab = e[1]; B.args = e.slice(2).map(a => a === null ? arm : a); }
    bar();
  }
  // (the bar off: at a show's end at once, not fading 0.2 s over the table's parts)
  function stepsOff(now) { const el = $('g-steps'); if (now && el.classList.contains('on')) { el.style.transition = 'none'; el.classList.remove('on'); void el.offsetWidth; el.style.transition = ''; } else el.classList.remove('on'); }
  function barZero() { const i = $('g-steps').querySelector('.pr i'); i.style.transition = 'none'; i.style.width = '0%'; void i.offsetWidth; i.style.transition = ''; }   // (a new show's line from nothing: not the last one's shrinking)
  function bar() {
    const el = $('g-steps'); if (!B || !B.lab || !$('g-stage').classList.contains('busy')) return;   // (a plan made without a show: no bar)
    const S = (STG[B.el] || STG.def).concat(STG.fin), N = S.length - 1, tick = B.el === 'krilo' || B.el === 'aero';
    el.querySelector('.d').innerHTML = S.map((s, i) => B.fin || i < B.st ? '<i class="ok">✓</i>' : i === B.st ? '<i class="on">' + (i + 1) + ' ' + esc(tr(s)) + '</i>' : '<i>' + (i === N && tick ? '✓' : i + 1) + '</i>').join('');
    el.querySelector('.l').innerHTML = esc(tr(B.lab, ...B.args.map(a => typeof a === 'string' ? tr(a) : a))) + (B.cnt ? '<small>' + B.cnt + '</small>' : '');
    el.classList.add('on'); if (!barRaf) barRaf = requestAnimationFrame(barLine);
  }
  function barLine() {
    barRaf = 0; if (!B) return; const T = B.el === 'gume' && !B.pair ? 13 : B.el === 'turbo' && B.P && B.P.lg === false ? 15 : BAR_T[B.el] || BAR_T.def;   // (the turbo with its bonnet up by itself: the longer one)
    $('g-steps').querySelector('.pr i').style.width = (B.fin ? 100 : Math.min(97, Math.max(0, (G.showTime - B.t0) / T * 100))).toFixed(1) + '%';
    barRaf = requestAnimationFrame(barLine);
  }
  function markMode() { document.querySelectorAll('#g-modes button').forEach(b => b.classList.toggle('sel', b.dataset.mode === S.mode)); $('g-demo').classList.toggle('game', S.mode === 'game'); }   // (the real profile: no reset)
  // the picture over the whole page, raised a little (its foot under the buttons): the regal's top under the buttons at the top, the plan
  // chest down to the cars' buttons (Garage3D.fitShift; lying down the whole regal, odlocitve 8. 11.)
  // (the cars' names in their buttons: a word not broken, the letters smaller till the longest fits (a narrow button: lying down))
  function fitNames() { for (const el of [$('g-prev'), $('g-next')]) { const n = el.querySelector('.nm'); n.style.fontSize = ''; for (let f = 12; f > 8 && n.scrollWidth > n.clientWidth + 0.5; ) n.style.fontSize = --f + 'px'; } }
  function resize() { if (stG && !stUp) return;   // (the scene still built in steps, startSoon: sized at their end)
    const st = $('g-stage'), r = st.getBoundingClientRect(); fitNames();
    const a = $('g-track').getBoundingClientRect(), b = $('g-prev').getBoundingClientRect();
    G.resize(r.width, r.height, Math.min(window.devicePixelRatio || 1, 2));
    // (19. 12., odločitev B »Trak ostane«: the MOCKUP row stays, the picture fitted as without it (the garage as big; the row and the
    // buttons under it over the regal's top))
    const dm = $('g-demo'), dh = dm && !dm.classList.contains('off') ? dm.getBoundingClientRect().height : 0;
    let top = a.bottom - r.top - dh; G.fitShift(top, b.top - r.top); UFREE.top = top + dh; UFREE.bot = b.top - r.top;
  }


  // opened from the game's car screen (a tap on its car: garaza.html?car=<id>&color=<rrggbb>): that car on the table in that colour (a
  // retired model's: its heir); the money and the cars stay the profile's (the real one: the career's). Without them: the profile's car
  let GAME_CAR = null;
  const PKEY = 'apex-garage-poster'; let POSTER = null; try { POSTER = JSON.parse(localStorage.getItem(PKEY) || 'null'); } catch (_) { }
  function posterShow() { const q = POSTER; G.poster(q && q.id ? { id: q.id, name: (S.lang === 'en' && q.en) || q.ime, rain: !!q.dez } : null); }
  function fromGame(P) {
    if (!P) try { P = new URLSearchParams(location.search); } catch (_) { return; }
    // (P848: the selected track's poster on the back wall: its id, its name »Kraj, Država« (in English too), the rain; kept for the page opened alone)
    { const pid = (P.get('progaId') || '').trim(); if (/^[a-z0-9_-]{1,40}$/.test(pid)) { POSTER = { id: pid, ime: (P.get('progaIme') || '').trim().slice(0, 60), en: (P.get('progaEn') || '').trim().slice(0, 60), dez: P.get('dez') === '1' }; try { localStorage.setItem(PKEY, JSON.stringify(POSTER)); } catch (_) { } } posterShow(); }
    const id = heirId((P.get('car') || '').trim().toLowerCase()); if (!ORDER.includes(id)) return;
    GAME_CAR = id; S.car = id;
    // (the game's colour only for a car the garage has not painted: its own paint kept, the garage's is the one on the car in the race,
    // Matej 5. 12. 2026, garaza-dirka-0512)
    const gc = S.mode === 'game' ? (careerRead().garage || {}).cars : null, kept = !!(gc && gc[id] && Number.isInteger(gc[id].color));
    const hx = parseInt(P.get('color') || '', 16), ci = COLORS.findIndex(c => c[0] === hx); if (ci >= 0 && !kept) S.cars[id].color = ci;
    const dz = (P.get('drzava') || '').trim(); if (FLAGS[dz]) S.flag = dz;   // (the selected track's country: its flag on IZBERI PROGO)
    save();
  }

  let last = 0, hold = false, skip = 0, odd = false;   // (hold: the tests step the clock themselves, advance)
  let mpOn = false;   // (the menu laid out ahead: menuPrep)
  let run = true, looping = false;   // (run: the loop goes on; in the game's frame only while the garage is shown)
  /* the engine bay's tags (the user's choice, 15. 12.): with the bonnet up every part that can be changed has its numbered tag in its own
     colour at the screen's edge and a thin line to the part; a part tapped: its tag alone. Only read, never tapped (the taps go to the car). */
  /* the tags of the view from under the car (N18, 15. 12.): with the car up on the lift and the camera under it every part seen from below
     that can be changed has its tag at the screen's edge, in the bay's style, a line to the part; a tag tapped opens the part's menu,
     »Kolesa« is one tag for the rims and the tyres (tapped: the two to choose from). Down each edge in the parts' order: no line crosses. */
  const UND_TAGS = false, BAY_TAGS = false;   // (N20: over the bay no tags and no lines either: »ko kliknes haubo zbrisi napise in crte ki povezujejo napise in elemente.«)
  // (the free part of the screen for the camera over the bay: under the top buttons, over the cars' buttons or an open menu's top)
  function bayRoom() { if (!G.bayFree) return; let bot = UFREE.bot; if (menu) { const r = $('g-menu').getBoundingClientRect(), c = $('g-menu').parentNode.getBoundingClientRect(); if (r.height > 0) bot = r.top - c.top; } G.bayFree(UFREE.top, bot); }
  const UFREE = { top: 122, bot: 0 }; let undBox = null, undSig = '', undWh = false;
  function underTags() {
    // (the user, 15. 12. late: under the car no tags and no lines, as under the bonnet; the parts themselves are tapped. UND_TAGS keeps the tags' code for a later say)
    const ms = (UND_TAGS && G.underMarks ? G.underMarks() : []).filter((q) => q.el === 'kolesa' ? EL.platisca && EL.gume && shows('platisca') && shows('gume') : EL[q.el] && shows(q.el));
    if (!ms.length) { undWh = false; if (undBox && undSig) { undBox.innerHTML = ''; undSig = ''; } return; }
    if (!undBox) { undBox = document.createElement('div'); undBox.className = 'g-bay g-und'; $('g-menu').parentNode.insertBefore(undBox, $('g-menu'));
      for (const ev of ['pointerdown', 'pointerup', 'touchstart', 'touchend', 'mousedown', 'mouseup']) undBox.addEventListener(ev, (e) => { if (e.target.closest('[data-und]')) e.stopPropagation(); });
      undBox.addEventListener('click', (e) => { const b = e.target.closest('[data-und]'); if (!b) return; e.stopPropagation(); e.preventDefault(); const el = b.dataset.und; G.sound(S.sound);
        if (el === 'kolesa') { undWh = !undWh; return; } undWh = false; if (EL[el]) openMenu({ el, key: null, car: true }); }); }
    const W = innerWidth, H = innerHeight, lo = (menu ? 96 : UFREE.top) + 4, hi = (UFREE.bot > lo + 60 ? UFREE.bot : H - 150) - 28;
    const sig = ms.map((q) => q.el + Math.round(q.x) + ':' + Math.round(q.y)).join('|') + Lang.cur + (undWh ? 'w' : '') + (menu ? menu.el : '') + lo + ':' + hi;
    if (sig === undSig) return; undSig = sig;
    const UN = { kolesa: 'Kolesa', auspuh: 'Izpuh', stabilizatorji: 'Stabilizator', celjusti: 'Čeljusti' }, txt = (q) => UN[q.el] ? esc(tr(UN[q.el])) : esc(L2(EL[q.el].n));
    const tag = (q) => '<button type="button" class="g-bt" data-und="' + q.el + '" style="' + (q.left ? 'left:6px' : 'right:6px') + ';border-color:' + q.col + ';color:' + q.col + '"><b style="background:' + q.col + '">' + q.n + '</b>' + txt(q) + '</button>' +
      (q.el === 'kolesa' && undWh ? ['platisca', 'gume'].map((el, i) => '<button type="button" class="g-bt g-ut2" data-und="' + el + '" data-i="' + i + '" style="' + (q.left ? 'left:6px' : 'right:6px') + ';border-color:' + q.col + ';color:' + q.col + '">' + esc(L2(EL[el].n)) + '</button>').join('') : '');
    undBox.innerHTML = '<svg width="' + W + '" height="' + H + '"></svg>' + ms.map(tag).join('');
    const divs = {}; undBox.querySelectorAll('.g-bt').forEach((d) => { divs[d.dataset.und] = d; });
    let ln = '';
    for (const sd of [true, false]) {
      const col = ms.filter((q) => q.left === sd).sort((a, b) => a.y - b.y), n = col.length; if (!n) continue;
      const hgt = (q) => q.el === 'kolesa' && undWh ? 86 : 30, ty = col.map((q) => q.y - 12);
      ty[0] = Math.max(lo, ty[0]); for (let i = 1; i < n; i++) ty[i] = Math.max(ty[i], ty[i - 1] + hgt(col[i - 1]));
      const end = hi - (hgt(col[n - 1]) - 30); if (ty[n - 1] > end) { ty[n - 1] = end; for (let i = n - 2; i >= 0; i--) ty[i] = Math.min(ty[i], ty[i + 1] - hgt(col[i])); }
      col.forEach((q, i) => { const d = divs[q.el], w = d.offsetWidth || 37 + txt(q).length * 6.1; d.style.top = ty[i] + 'px';
        if (q.el === 'kolesa' && undWh) ['platisca', 'gume'].forEach((el, k) => { if (divs[el]) divs[el].style.top = ty[i] + 28 * (k + 1) + 'px'; });
        const ax = sd ? 7 + w : W - 7 - w, ay = ty[i] + 12;
        ln += '<line x1="' + ax.toFixed(1) + '" y1="' + ay.toFixed(1) + '" x2="' + q.x.toFixed(1) + '" y2="' + q.y.toFixed(1) + '" stroke="' + q.col + '"/><circle cx="' + q.x.toFixed(1) + '" cy="' + q.y.toFixed(1) + '" r="2.6" fill="' + q.col + '"/>'; });
    }
    undBox.firstChild.innerHTML = ln;
  }
  let bayBox = null, baySig = '';
  function bayTags() {
    const on = !!(menu && menu.part === 'hood'), ms = on ? G.bayMarks() : [];
    if (!ms.length) { if (bayBox && baySig) { bayBox.innerHTML = ''; baySig = ''; } return; }
    if (!bayBox) { bayBox = document.createElement('div'); bayBox.className = 'g-bay'; bayBox.setAttribute('aria-hidden', 'true'); $('g-menu').parentNode.insertBefore(bayBox, $('g-menu')); }
    // the tags stand at the two edges, a part on the left half named on the left and one on the right half on the right
    // (a pair such as the springs gets a tag on each side); down each edge they are put in the order in which no line
    // to a part crosses another one
    const one = menu.el !== 'hauba' ? menu.el : null, W = innerWidth, by = {}, tags = [];
    for (const q of ms) { if (!EL[q.el] || (one && q.el !== one)) continue; const k = q.el + (q.x < W / 2 ? '<' : '>'); if (!by[k]) tags.push(by[k] = { el: q.el, n: q.n, col: q.col, left: q.x < W / 2, pts: [] }); by[k].pts.push(q); }
    const top = innerHeight > W ? 122 : 64, txt = (t) => esc(L2(EL[t.el].n));
    const sig = tags.map((t) => t.el + t.pts.map((q) => Math.round(q.x) + ':' + Math.round(q.y)).join()).join('|') + Lang.cur;
    if (sig === baySig) return; baySig = sig;
    bayBox.innerHTML = '<svg width="' + W + '" height="' + innerHeight + '"></svg>' +
      tags.map((t) => '<div class="g-bt" style="' + (t.left ? 'left:6px' : 'right:6px') + ';border-color:' + t.col + ';color:' + t.col + '"><b style="background:' + t.col + '">' + t.n + '</b>' + txt(t) + '</div>').join('');
    const els = bayBox.querySelectorAll('.g-bt'); tags.forEach((t, i) => { t.w = els[i].offsetWidth || 37 + txt(t).length * 6.1; t.div = els[i]; });
    const cross = (a, b, c, d) => { const o = (p, q, r) => Math.sign((q.x - p.x) * (r.y - p.y) - (q.y - p.y) * (r.x - p.x)); return o(a, b, c) * o(a, b, d) < 0 && o(c, d, a) * o(c, d, b) < 0; };
    // a line leaves its tag at the inner end or under one of its two bottom corners, whichever keeps the lines apart
    const anc = (t, i, m) => { const y = top + i * 30, e = m === 0 ? t.w + 1 : m === 1 ? t.w - 12 : 13; return { x: t.left ? 6 + e : W - 6 - e, y: m === 0 ? y + 12 : y + 24 }; };
    for (const sd of [true, false]) {
      const col = tags.filter((q) => q.left === sd).sort((a, b) => Math.min(...a.pts.map((q) => q.y)) - Math.min(...b.pts.map((q) => q.y))), n = col.length;
      let best = null, bm = null, bc = 1e9; const ms2 = new Array(n).fill(0);
      const score = (arr) => {
        const ls = []; arr.forEach((t, i) => { const A = anc(t, i, ms2[i]); for (const q of t.pts) ls.push([A, q, t, i]); });
        let c = 0;
        for (let i = 0; i < ls.length; i++) {
          const [A, q, , si] = ls[i]; c += Math.hypot(A.x - q.x, A.y - q.y) / 1000 + (ms2[si] ? 0.02 : 0);
          for (let j = i + 1; j < ls.length; j++) if (ls[i][2] !== ls[j][2] && cross(A, q, ls[j][0], ls[j][1])) c += 100;
          // (and it does not run behind another tag of its edge)
          arr.forEach((u, k) => { if (k === si) return; const y0 = top + k * 30 - 2, x0 = sd ? 6 : W - 6 - u.w; for (let f = 0.05; f < 1; f += 0.05) { const x = A.x + (q.x - A.x) * f, y = A.y + (q.y - A.y) * f; if (y > y0 && y < y0 + 28 && x > x0 - 2 && x < x0 + u.w + 2) { c += 20; break; } } });
        }
        if (c < bc) { bc = c; best = arr.slice(); bm = ms2.slice(); }
      };
      const modes = (arr, k) => { if (k === n) return score(arr); for (let m = 0; m < 3; m++) { ms2[k] = m; modes(arr, k + 1); } };
      const perm = (arr, k) => { if (k === n) return modes(arr, 0); for (let i = k; i < n; i++) { [arr[k], arr[i]] = [arr[i], arr[k]]; perm(arr, k + 1); [arr[k], arr[i]] = [arr[i], arr[k]]; } };
      if (n <= 5) perm(col, 0);
      (best || col).forEach((t, i) => { t.ty = top + i * 30; t.a = anc(t, i, bm ? bm[i] : 0); t.div.style.top = t.ty + 'px'; });
    }
    bayBox.firstChild.innerHTML = tags.map((t) => t.pts.map((q) => '<line x1="' + t.a.x.toFixed(1) + '" y1="' + t.a.y.toFixed(1) + '" x2="' + q.x.toFixed(1) + '" y2="' + q.y.toFixed(1) + '" stroke="' + t.col + '"/><circle cx="' + q.x.toFixed(1) + '" cy="' + q.y.toFixed(1) + '" r="2.6" fill="' + t.col + '"/>').join('')).join('');
  }
  function kick() { if (looping) return; looping = true; last = 0; requestAnimationFrame(loop); }
  function loop(t) {
    if (!run) { looping = false; return; }
    const dt = last ? (t - last) / 1000 : 0.016; last = t;
    // idle (nothing moving but the dust in the light): about 30 frames a second, for the battery
    // (24. 12.: still, with pictures or the screens' work waiting: every other frame's time is theirs, a slow phone would spend it all on the dust;
    // while a picture on the screen is waited for, up to 0.2 s)
    if (!hold && G.calm && ((skip += dt) < 1 / 31 || (!G.idle && ((odd = !odd) || (skip < 0.2 && G.urgent))))) { if (thumbQ.length) thumbStep(); if (pthQ.length) partStep(); requestAnimationFrame(loop); return; }
    const step = Math.max(dt, skip); skip = 0;
    if (!mpOn && !hold && G.ready && G.calm) { mpOn = true; G.work(menuPrep(), 1); }
    if (!hold) G.frame(step);
    if (BAY_TAGS) bayTags(); underTags(); bayRoom();
    // (24. 12. 2026: no picture drawn while the finger turns the car (each builds a whole car: a long frame in the turn); they wait
    // in their queues and come once the turn stops)
    if (!G.turning) { if (thumbQ.length) thumbStep(); if (pthQ.length) partStep(); }
    requestAnimationFrame(loop);
  }
  // (hidden, the device idle: the maquettes on the cabinet (one a frame) and the buttons' car pictures drawn ahead, one a step, so the
  // tap does not draw them; not when shown (the loop does it), not in a race (parent.__garageMay): Matej 5. 12. 2026)
  function warm(n) {
    if (run || hold || n <= 0) return; try { if (parent.__garageMay && !parent.__garageMay()) return; } catch (_) { }
    G.frame(0.016); if (!G.thumbed) { if (!thumbQ.length) return; thumbStep(true); }
    const go = () => warm(n - 1); if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 2000 }); else setTimeout(go, 200);
  }
  let built = false;   // (the scene: in the game's frame on a weak phone or in a race only on the tap or back on the menus, boot)
  // (in steps, startG: all at once on the page and on the tap, start; in the game's frame beforehand a step at a time in the device's
  // idle time, startSoon, the game's picture behind its menus not frozen by one long step (prijava 16. 12. 2026); a tap meanwhile: the
  // steps left at once; in a race none (parent.__garageMay), the game's garSoon goes on with them back on the menus; the last steps,
  // on the graphics card (shaders made, each a long one): only with the game's picture at rest behind a menu, parent.__garageHeavy)
  let stG = null, stUp = false, stT = 0, stGl = false;
  function start() { if (built) return; if (!stG) stG = startG(); while (!stG.next().done); }
  function startSoon() {
    if (built || stT) return; if (!stG) stG = startG();
    const idle = (f) => { stT = 1; if (window.requestIdleCallback) requestIdleCallback(f, { timeout: 300 }); else setTimeout(f, 60); };
    const go = () => { stT = 0; if (built) return; try { if (parent.__garageMay && !parent.__garageMay()) return; } catch (_) { }
      try { if (stGl && parent.__garageHeavy && !parent.__garageHeavy()) return; } catch (_) { }
      const t0 = performance.now(); do { const r = stG.next(); if (r.done) return; if (r.value) stGl = true; } while (!stGl && performance.now() - t0 < 4); idle(go); };
    idle(go);
  }
  function* startG() {
    S = load(); { let P = null; try { if (EMB && parent.__garageNow) P = new URLSearchParams(parent.__garageNow()); } catch (_) { } fromGame(P); } Lang.set(S.lang);
    $('g-demo').classList.remove('off');   // (the MOCKUP row shown on each opening, a demo: false saved before ignored: Matej 27. 11. 2026)
    bind(); markMode();
    yield* G.initG($('g-gl')); stUp = true; resize();
    yield 1; G.show(spec(S.car));
    yield 1; setLang(); for (const id of ORDER) pic(id);   // (the neighbours' ready-made pictures first, then all the others)
    yield 1; built = true;
    { const e = document.querySelector('script[src^="js/garage3d.js"]'), m = e && /[?&]v=(\w+)/.exec(e.getAttribute('src')), v = $('g-ver'); if (v && m) { v.textContent = m[1]; v.hidden = false; } }   // (the stamp, only on a published page)
    if (EMB) {   // (built in the background: one picture drawn (its shaders and textures made), then still till the game shows it)
      run = false; G.frame(0.016);
      setTimeout(() => { $('g-load').classList.add('done'); try { parent.__garageReady(); } catch (_) { } warm(12); }, 0);
    } else { looping = true; requestAnimationFrame((t) => { last = t; loop(t); setTimeout(() => { $('g-load').classList.add('done'); if (!S.guide && !hold) guide(0); }, 400); }); }
    window.__garage = { shows, REL, REL_GUME, relOf, get partPics() { return { n: Object.keys(pthumbs).length, real: Object.values(pthumbs).filter(Boolean).length, q: pthQ.length }; }, partStep, get longFit() { return LONG_FIT.on; }, set longFit(b) { LONG_FIT.on = !!b; }, get chip() { return lastChip; }, get S() { return S; }, get gameCar() { return GAME_CAR; }, ORDER, ROWS, row: () => row(S.car), pics, G, vetMoney, onAct, onTap, pickCar, doService, doPaint, paintNow, buy, rent, rentOf, paintPrice, cabinet, fit, levels, price, findOpt, openMenu, closeMenu, tile, buyMenu, D4, guide, get menu() { return menu; }, thumbs: () => thumbs, thumbArg, render, REGAL, DRAWER,
      get hold() { return hold; }, set hold(v) { hold = !!v; }, advance(sec) { for (let t = 0; t < sec; t += 1 / 30) G.frame(1 / 30, true); G.frame(0.0001); } };
  }

  /* ---------------- in the game's page (stran Odločitve, Matej 13. 11. 2026: the garage opens without loading) ---------------- */
  // garaza.html?vgrajena=1 in a frame over the game (js/game.js garPre): built once, kept; open(p) shows it on the game's car (p: car,
  // color, drzava, as the address has them), its Nazaj and Izberi progo hide it again (the game's __garageClose: the car, naprej); the
  // phone's Back is its Nazaj (back). Hidden: the loop stopped, the sound off, a show cut short run to its end (what it does is saved)
  const EMB = window.parent !== window && /[?&]vgrajena=1\b/.test(location.search);
  function ppDrop() { pp = null; $('g-pp').classList.remove('on'); }   // (PREJ/POTEM of the garage shown before: not on this one)
  function embOpen(p) {
    ppDrop();
    S = load(); GAME_CAR = null; fromGame(new URLSearchParams(p || {})); Lang.set(S.lang);
    $('g-demo').classList.remove('off'); markMode();
    closeMenu(); G.show(spec(S.car)); setLang(); resize(); G.sound(S.sound);
    run = true; kick();
    if (!S.guide && !hold) setTimeout(() => guide(0), 400);   // (the guide not seen to its end: from its start, as on the page loaded)
  }
  function embClose(car, naprej) {
    run = false; G.sound(false); closeMenu(); ppDrop();
    if (G.busy) { G.skip(); for (let i = 0; i < 900 && G.busy; i++) G.frame(1 / 30, true); }
    save();
    try { parent.__garageClose({ car: car || '', naprej: naprej || '' }); } catch (_) { }
  }
  // (garaza.html?vgrajena=1&lahka=1, a weak phone, or the game in a race, parent.__garageMay: the scripts only, the scene on open or build)
  function boot() {
    if (EMB) {
      let may = true; try { if (parent.__garageMay) may = parent.__garageMay(); } catch (_) { }
      run = false; try { parent.__garageLoaded(); } catch (_) { }
      if (may && !/[?&]lahka=1\b/.test(location.search)) startSoon();
      return;
    }
    start();
  }
  // (open before the scene is built: Odpiram garažo painted first, then built and shown)
  const embShow = (p) => { if (built) { embOpen(p); return; } run = true; requestAnimationFrame(() => setTimeout(() => { if (!built) start(); embOpen(p); }, 0)); };
  if (EMB) window.__garageEmbed = { open: embShow, build: startSoon, back: () => onAct('back'), get shown() { return run; } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
