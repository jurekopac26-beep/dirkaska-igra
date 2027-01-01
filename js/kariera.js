/* =========================================================================
   KARIERA — the career's path for 1.0 (docs/kariera-1-0.md, part A and »Atlas«): five stages of events on the real tracks (the cups,
   the class cups, the single races, duels and time trials: 44 of them), their stars (0–3 by the best place), the unlocking of the
   stages by the stars, the class goals, the path's coins, the menu's view and the save's move from v1 to v2. Logic only: no DOM, no
   game state of its own (every function takes the career and gives back a new one or a plain object), for Node and the browser like
   js/lang.js. The game (part B: js/game.js) pays the rewards and drives the cups on the championship's engine; the menu (part C:
   js/menu.js) shows Kariera.view through the bridge G.kariera.
   The cups come from a rule (the kind of a track and its length), not a hand-made list, so every new real track joins the path by
   itself; the test tracks and the ones pending (def.test, def.pending) are nowhere on it.
   ========================================================================= */
(function () {
  'use strict';

  /* ---- ODLOČITVE: the answers to kariera-1 … kariera-7 (the Odločitve page, 20. 11.): option 1 everywhere but kariera-5 (option 2).
     A change of an answer is made here, in one place. ---- */
  const ODLOCITVE = {
    zgradba: 'stopnje',     // kariera-1: 4 stages of cups on the real tracks ('seznam': one long list, 'odprto': every cup open)
    ceste: 'pokali',        // kariera-2: a circuit cup and a road cup in every stage, time trials in stage 4 ('dirke': roads as single races, 'tt': roads only as time trials)
    odklep: 'stopnje',      // kariera-3: only the stages and their cups unlock; cars are bought; everything outside the career open
    razredi: 'pokal+cilji', // kariera-4: a class cup and 3 goals for every class ('pokal': only the cup, 'nic': none)
    ekonomija: 'hitro',     // kariera-5 (answered 20. 11.: option 2): every car in ~120 wins, with the path's rewards ('pot': ~250–300)
    stare: 'obdrzi',        // kariera-6: an old career keeps its money, cars and upgrades and starts the path in stage 1 ('znova', 'vse')
    finale: 'izbor',        // kariera-7: the Grand Championship on 8–10 circuits from different continents ('vse', 'sam')
  };

  // the stages: their names (the menu's English in en) and the difficulty a stage's cups are raced at (Core.CAREER.diff: 0 lahka … 3 super težka;
  // super težka picked by the player goes over it: dogodekDiff)
  const STOPNJE = [
    { n: 1, name: 'Začetnik', en: 'Rookie', diff: 0 },
    { n: 2, name: 'Klub', en: 'Club', diff: 1 },
    { n: 3, name: 'Celina', en: 'Continental', diff: 2 },
    { n: 4, name: 'Legende', en: 'Legends', diff: 2 },
    { n: 5, name: 'Prvaki', en: 'Champions', diff: 3 },
  ];
  /* ---- ATLAS (22. 11., »kariera hitreje«): every stage a fixed number of events (VELIKOST: 44 in all; the cups and class cups first, the single
     events fill the rest; a stage with more cups grows), a stage opens with the stars of all events (PRAG: 9/20/33/46, Matej 9. 12. ob 12.20;
     at most the stars of the stages before), the class cups in the stages by the price of their class's cheapest car ---- */
  const VELIKOST = [7, 8, 9, 10, 10];
  const PRAG = [0, 9, 20, 33, 46];
  const VRSTE_POS = ['dirka', 'kronometer', 'dvoboj'];   // a stage's single events in turn (a time trial only where the track has one and its medals)
  const POS_IME = { dirka: ['Dirka', 'Race'], dvoboj: ['Dvoboj', 'Duel'], kronometer: ['Kronometer', 'Time trial'] };
  // the stars by the best place: a cup (and a class cup, the final, the time trials' cup) the first three; a single race the first six; a duel only
  // the win; a time trial its medal (the game passes gold 1 … bronze 3, none 4)
  const ZVEZDICE = { pokal: [3, 2, 1], dirka: [3, 2, 2, 1, 1, 1], dvoboj: [3], kronometer: [3, 2, 1] };
  // the classes by the price of their cheapest car (Core.CAREER.car, 22. 11.); the game passes the prices themselves (pot's cene), this is the fallback
  const RAZRED_RED = ['dirkalni', 'mali', 'sportni', 'teren', 'elektricni', 'klasika', 'posebni', 'super', 'reli', 'tovornjaki'];
  // a track's stage by its length (km of a lap; a road: from the start to the finish): up to the first bound stage 1, … ; from DOLGA on
  // the long tracks' cup in stage 4. Fitted to the plan's table (19. 11.)
  const MEJE = { krog: [2.6, 4.7], cesta: [2.85, 3.7] }, DOLGA = 8;
  const NAJVEC = 6;                                     // races in a cup at most (stage 4's long tracks and time trials): more make another cup
  // the championships of stages 1–3 (Matej 5. 12. in 9. 12., 11. 12.: exactly 5/6/7 races): floor(n / size) cups of a kind and stage of exactly
  // that many (by length), the tracks left over (the longest) single races of the stage; fewer tracks than the size: one cup of them all
  const PRVENSTVA = [5, 6, 7];
  const LEGENDE = ['bathurst', 'spa', 'rbring', 'nring'];   // the hand-made exceptions: the Legends cup (stage 4); Suzuka is a test track
  /* ---- ZAČETEK (uporabnik 31. 12. 2026, #2406): the career starts the same in the free and the full game: the same events in the same order, only
     on the free tracks (ZACETNE, the first Chapman's Peak); the paid tracks come later on the same path, so a full game bought on the way goes on
     where it was (one career for both; the free one has the events with a paid track locked, x.polna). ZACETEK: what stage 1, CIRCUIT and OPEN
     ROADS (odprte) start with (the depot's: js/kariera-mesta.js); ZACETNE: its tracks, the free edition's own (MENU.PROSTE, js/menu-data.js:
     the same ones, tests/razlicica.test.js) ---- */
  const ZACETEK = { dirka: 'chapman', krog: ['monaco', 'zurich', 'spa'], kronometer: 'tapini', cesta: ['mapileng', 'koror', 'chapman'], dvoboj: 'mapileng', razred: ['mapileng', 'monaco', 'chapman'], odprte: ['chapman', 'mapileng', 'koror', 'pikes'] };
  const ZACETNE = [...new Set([].concat(...['dirka', 'krog', 'kronometer', 'cesta', 'dvoboj', 'razred', 'odprte'].map(k => ZACETEK[k])))];
  const zacetne = (byId) => ZACETNE.every(id => byId.has(id));   // (a list without them, as in the tests: the path as its tracks give it)
  // the free game's events (uporabnik 1. 1. 2027): seven, each place's first ones: three of CIRCUIT, three of OPEN ROADS, RALLY's one; every other is
  // locked for the full edition (x.polna; the depot's all: js/kariera-mesta.js), what was won in it stays. vProsti: is it the free edition (zaprta(def): MENU.zaklenjena)
  const BREZPLACNO = ['k-dirka-monaco', 'k-cas-spa', 'k-dirka-zurich', 'o-dirka-chapman', 'o-cas-mapileng', 'o-dirka-koror', 'e1-kronometer-tapini'];
  const vProsti = (tracks, zaprta) => !!zaprta && (tracks || []).some(d => zaprta(d));
  const brezplacen = (x) => !!x && Array.isArray(x.tracks) && x.tracks.length > 0 && x.tracks.every(id => ZACETNE.includes(id));   // (an event the free game can race)
  const FINALE_N = 8, FINALE_DIFF = 3;                  // kariera-7: the final's circuits (round the continents) and its difficulty
  const ODKLEP = 2;                                     // kariera-3: in the first three of this many cups of a stage opens the next
  const RAZRED_N = 3;                                   // kariera-4: races in a class cup
  const RAZRED_KM = 100;                                // kariera-4: the class goal »drive 100 km«
  // the laps of a circuit's race (the user 16. 12.): stage 1 1–4, stage 5 4–8, the stages between in even steps; within a stage the
  // shortest circuit (KROGI_KM[0] km or less) the most, the longest (KROGI_KM[1] or more) the fewest. A road, a time trial, a long track
  // (DOLGA: one lap) keep theirs
  const KROGI = [[1, 4], [4, 8]], KROGI_KM = [1, 7];

  /* ---- the economy (kariera-5). Core's race prizes stay (Core.careerPrize: the place × the length × the difficulty × the car), and the prices
     of the cars, upgrades and rent; the path adds these, each paid once. 'hitro' (option 2, chosen 20. 11.): every car in ~120 wins (the
     path with the class cups ~98 of them); 'pot' (option 1): ~280. Tuned with the simulation in tests/kariera.test.js ---- */
  const EKONOMIJA = {
    hitro: {
      pokal: [null, [50000, 30000, 20000], [150000, 90000, 60000], [380000, 228000, 152000], [760000, 456000, 304000], [1140000, 684000, 456000]],
      finale: [1150000, 690000, 460000],
      prva: [null, 12000, 34000, 68000, 133000, 200000],
      stopnja: [null, 0, 76000, 190000, 380000, 570000],
      razred: [95000, 57000, 38000],
      cilj: 38000,
      posamezna: [null, [4000, 7000, 10000], [11000, 18000, 26000], [24000, 40000, 58000], [46000, 76000, 110000], [70000, 115000, 165000]],
    },
    pot: {
      pokal: [null, [25000, 15000, 10000], [80000, 48000, 32000], [200000, 120000, 80000], [400000, 240000, 160000], [600000, 360000, 240000]],
      finale: [600000, 360000, 240000],
      prva: [null, 6000, 18000, 36000, 70000, 105000],
      stopnja: [null, 0, 40000, 100000, 200000, 300000],
      razred: [50000, 30000, 20000],
      cilj: 20000,
      posamezna: [null, [2000, 3500, 5000], [5500, 9000, 13000], [12000, 20000, 29000], [23000, 38000, 55000], [35000, 58000, 83000]],
    },
  };
  // pokal: a cup of stage s, 1st, 2nd, 3rd (a better place later: the difference); prva: the first win on a track (once a track), by the
  // stage of its cup; stopnja: the gift when a stage opens; razred: a class cup, 1st, 2nd, 3rd; cilj: a class goal; posamezna: a single event
  // of stage s, 1, 2, 3 stars (Atlas; a better result later: the difference)
  const NAGRADE = EKONOMIJA[ODLOCITVE.ekonomija] || EKONOMIJA.pot;
  /* ---- proge3-kariera (25. 11., option 2: »the career grows with the tracks«): the path's rewards above are tuned to a path of DIRK_REF races
     (the cups' races, the class cups' and the single events, at 65 real tracks); a longer path pays every reward times DIRK_REF / its races
     (P.faktor, P.nagrade; rounded to 500; a shorter path as tuned), so every car is still bought at about the end of the path ---- */
  const DIRK_REF = 124;
  function skaliraj(t, f) {
    if (Array.isArray(t)) return t.map(x => skaliraj(x, f));
    return Number.isFinite(t) && t > 0 ? Math.max(500, Math.round(t * f / 500) * 500) : t;
  }
  const nagradeOf = (P) => (P && P.nagrade) || NAGRADE;
  // a car worth the stage (the simulation's measure »a car of the next stage after ~10–15 races of a stage«; the menu may show it): the price from
  const AVTO_STOPNJE = [null, 0, 200000, 500000, 1000000, 1200000];

  // the English of the classes (Core.CATS' names), the cup names' only words the module needs
  const RAZRED_EN = { mali: 'Small cars', sportni: 'Sports cars', super: 'Supercars', klasika: 'Classics', reli: 'Rally', teren: 'Off-road', dirkalni: 'Racing',
    tovornjaki: 'Trucks', elektricni: 'Electric', posebni: 'Specials' };
  // the continent of a track's country (the English name after the comma): the final's spread. A country not here: 'drugo'
  const CELINE = {
    evropa: ['Ireland', 'Czechia', 'Sweden', 'Wales', 'Denmark', 'Latvia', 'Netherlands', 'Belgium', 'Austria', 'Germany', 'Italy', 'Turkey', 'Romania', 'France', 'Spain',
      'Montenegro', 'Switzerland', 'Georgia', 'Albania', 'Portugal', 'Finland', 'Slovenia', 'United Kingdom', 'England', 'Scotland', 'Monaco', 'Russia', 'Poland', 'Hungary', 'Norway', 'Andorra'],
    azija: ['Uzbekistan', 'Indonesia', 'Thailand', 'Qatar', 'Bahrain', 'Malaysia', 'Japan', 'China', 'Kazakhstan', 'Sri Lanka', 'South Korea', 'India', 'Bhutan', 'Philippines', 'Vietnam', 'Oman', 'Tajikistan'],
    afrika: ['South Africa', 'Tanzania', 'Angola', 'Algeria', 'Kenya', 'Madagascar', 'Tunisia', 'Uganda', 'Cape Verde', 'Morocco', 'Namibia'],
    sever: ['USA', 'Canada', 'Mexico', 'El Salvador', 'Costa Rica', 'Panama', 'Saint Lucia'],
    jug: ['Argentina', 'Brazil', 'Chile', 'Peru'],
    oceanija: ['Australia', 'Fiji', 'Palau', 'Papua New Guinea', 'New Zealand'],
  };
  const CELINE_RED = ['evropa', 'azija', 'sever', 'jug', 'oceanija', 'afrika', 'drugo'];

  const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
  const num = (x) => Number.isFinite(x) && x >= 0 ? Math.floor(x) : 0;
  const rimske = ['', '', ' II', ' III', ' IV', ' V', ' VI', ' VII', ' VIII'];

  /* ---- the tracks ---- */
  const prava = (d) => !!d && !d.test && !d.pending && !d.hidden;
  // the kind: 'tt' a time trial, 'cesta' an open road, 'krog' a circuit
  const vrsta = (d) => d.timeTrial ? 'tt' : d.open ? 'cesta' : 'krog';
  // the laps of a circuit of `L` km in stage `s` (KROGI)
  function krogov(L, s) {
    const p = Math.min(1, Math.max(0, (s - 1) / (STOPNJE.length - 1))), lo = KROGI[0][0] + p * (KROGI[1][0] - KROGI[0][0]), hi = KROGI[0][1] + p * (KROGI[1][1] - KROGI[0][1]);
    const t = Math.min(1, Math.max(0, (L - KROGI_KM[0]) / (KROGI_KM[1] - KROGI_KM[0])));
    return Math.round(hi - t * (hi - lo));
  }
  // a track's length in km: its real length (def.realKm), else the line through its points (a road: from the point nearest the start to the
  // one nearest the finish); within ~0.5 % of Core's Track.raceLen without building the track
  function km(d) {
    if (Number.isFinite(d.realKm) && d.realKm > 0) return d.realKm;
    const p = d.points || [];
    const near = (q) => { let b = 0, bd = Infinity; p.forEach((x, i) => { const e = Math.hypot(x[0] - q[0], x[1] - q[1]); if (e < bd) { bd = e; b = i; } }); return b; };
    let a = 0, b = p.length - 1;
    if (d.open) { if (d.start) a = near(d.start); if (d.finish) b = near(d.finish); if (b < a) [a, b] = [b, a]; }
    let L = 0; for (let i = a + 1; i <= b; i++) L += Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]);
    if (!d.open && p.length > 2) L += Math.hypot(p[0][0] - p[p.length - 1][0], p[0][1] - p[p.length - 1][1]);
    return L / 1000;
  }
  const drzava = (d) => { const s = (d.en && d.en.name) || d.name || ''; const i = s.lastIndexOf(','); return i < 0 ? '' : s.slice(i + 1).trim(); };
  const celina = (d) => { const c = drzava(d); for (const k in CELINE) if (CELINE[k].includes(c)) return k; return 'drugo'; };
  const makadam = (d) => d.roadSurface === 'makadam' || (Array.isArray(d.surf) && d.surf.some(s => s && s[2] === 'makadam'));
  // an ice track (def.ice: Envalira): in no cup, a single race of stage 3 (the decision kariera-envalira-791, option 1)
  const led = (d) => !!d.ice;
  // the stage of a track's own cup (Legends, long and time trials: stage 4; an ice track: stage 3, its single race)
  function stopnjaProge(d) {
    if (LEGENDE.includes(d.id)) return 4;
    if (led(d)) return 3;
    const v = vrsta(d), L = km(d);
    if (v === 'tt' || L >= DOLGA) return 4;
    const m = MEJE[v];
    return L <= m[0] ? 1 : L <= m[1] ? 2 : 3;
  }
  // split a list (shortest first) into ceil(n / NAJVEC) cups as even as can be, the longer cups first
  function razdeli(ids) {
    const k = Math.max(1, Math.ceil(ids.length / NAJVEC)), out = []; let i = 0;
    for (let c = 0; c < k; c++) { const n = Math.floor(ids.length / k) + (c < ids.length % k ? 1 : 0); out.push(ids.slice(i, i + n)); i += n; }
    return out.filter(x => x.length);
  }
  // stages 1–3 (PRVENSTVA): cups of exactly n races (shortest first), the rest left over (ostanek: single races)
  function razdeliN(ids, n) {
    if (ids.length <= n) return { parts: ids.length ? [ids.slice()] : [], ostanek: [] };
    const k = Math.floor(ids.length / n), parts = [];
    for (let c = 0; c < k; c++) parts.push(ids.slice(c * n, (c + 1) * n));
    return { parts, ostanek: ids.slice(k * n) };
  }

  // a track's modes (Core's def.modes; none: a circuit races, a time trial is one): can it race (a single race, a duel), can it be a time trial
  // with medals (Atlas' kronometer: the place is the medal)
  const modes = (d) => Array.isArray(d.modes) ? d.modes : [];
  const canRace = (d) => !d.timeTrial || modes(d).includes('race') && !d.ttSam;   // (ttSam: a road the path has against the clock alone, js/core.js)
  const canTT = (d) => !!d.medals && (!!d.timeTrial || modes(d).includes('tt'));
  const kraj = (s) => String(s || '').split(',')[0].trim();
  // an event's kind (Atlas): 'pokal' a path cup, 'finale', 'razred' a class cup, 'dirka' a single race, 'dvoboj' a duel (one rival), 'kronometer'
  const kindOf = (x) => x.kind || (x.vrsta === 'razred' ? 'razred' : x.vrsta === 'finale' ? 'finale' : 'pokal');
  // the stars of an event at its best place (0: none yet)
  function zvezdice(x, best) {
    if (!x || !(best >= 1)) return 0;
    if (Array.isArray(x.zv)) return x.zv[best - 1] || 0;   // (a CIRCUIT cup: by its final place, KROG_ZV)
    const k = kindOf(x), t = ZVEZDICE[k] || ZVEZDICE.pokal;
    return t[best - 1] || 0;
  }
  // an event's coins for 1, 2, 3 stars (a better result later pays the difference)
  function kovanci(x, P) {
    if (x && x.krog) { const m = Array.isArray(x.zv) ? x.zv[0] : 3; return Array.from({ length: m }, (_, i) => r500(x.nagrada * (i + 1) / m)); }   // (CIRCUIT: the winner's prize at all the stars)
    const k = kindOf(x), NAGRADE = nagradeOf(P);
    const t = k === 'razred' ? NAGRADE.razred : k === 'finale' ? NAGRADE.finale : k === 'pokal' ? NAGRADE.pokal[x.stopnja] : NAGRADE.posamezna[x.stopnja];
    if (!t) return [0, 0, 0];
    return k === 'pokal' || k === 'razred' || k === 'finale' ? [t[2], t[1], t[0]] : t.slice();
  }

  /* ---- the path: every stage's events (the cups, the class cups, the single events). tracks: Core.TRACKS (or any list of track defs); cats:
     Core.CATS; cene: { class: the price of its cheapest car } (the game's Core.CAREER.car; none: RAZRED_RED) ---- */
  function pot(tracks, cats, cene, opt) {   // (opt.brezZacetka: the path before zacetek() below, for the tests of its rule; opt.zaprta(def): a track the free edition does not race, MENU.zaklenjena: there all but BREZPLACNO x.polna, locked; opt.depo(pot): the truck depot's stars, for the total)
    const T = (tracks || []).filter(prava), byId = new Map(T.map(d => [d.id, d])), L = new Map(T.map(d => [d.id, km(d)]));
    const sort = (ids) => ids.slice().sort((a, b) => L.get(a) - L.get(b) || (a < b ? -1 : 1));
    const pokali = [];
    const dodaj = (o) => { o.tracks = o.tracks.slice(); o.km = Math.round(o.tracks.reduce((s, id) => s + L.get(id) * Math.max(1, o.laps || byId.get(id).laps || 1), 0) * 10) / 10; pokali.push(o); };   // (km: a cup's own laps first, the long tracks' one)
    const S = (n) => STOPNJE[n - 1], ostanki = { 1: [], 2: [], 3: [] };   // (ostanki: a stage's tracks in no cup, its single races)
    for (let s = 1; s <= 3; s++) for (const v of ['krog', 'cesta']) {
      const ids = sort(T.filter(d => !LEGENDE.includes(d.id) && !led(d) && vrsta(d) === v && stopnjaProge(d) === s).map(d => d.id)), r0 = razdeliN(ids, PRVENSTVA[s - 1]), parts = r0.parts;
      ostanki[s].push(...r0.ostanek);
      parts.forEach((p, i) => {
        const r = parts.length > 1 ? rimske[i + 1] : '';
        dodaj({ id: 's' + s + '-' + v + (parts.length > 1 ? '-' + (i + 1) : ''), stopnja: s, vrsta: v, diff: S(s).diff, tracks: p,
          name: (v === 'krog' ? 'Pokal dirkališč' : 'Pokal cest') + r + ' · ' + S(s).name, en: { name: (v === 'krog' ? 'Circuit Cup' : 'Road Cup') + r + ' · ' + S(s).en } });
      });
    }
    // stage 4: the Legends, the long tracks (one lap), the time trials, the final
    const leg = LEGENDE.filter(id => byId.has(id));
    if (leg.length) dodaj({ id: 's4-legende', stopnja: 4, vrsta: 'krog', diff: S(4).diff, tracks: leg, name: 'Legende', en: { name: 'Legends' } });
    const dolge = sort(T.filter(d => !LEGENDE.includes(d.id) && vrsta(d) !== 'tt' && L.get(d.id) >= DOLGA).map(d => d.id));
    razdeli(dolge).forEach((p, i, a) => dodaj({ id: 's4-dolge' + (a.length > 1 ? '-' + (i + 1) : ''), stopnja: 4, vrsta: 'dolge', diff: S(4).diff, tracks: p, laps: 1,
      name: 'Dolge proge' + (a.length > 1 ? rimske[i + 1] : ''), en: { name: 'Long tracks' + (a.length > 1 ? rimske[i + 1] : '') } }));
    const tt = sort(T.filter(d => vrsta(d) === 'tt').map(d => d.id));
    razdeli(tt).forEach((p, i, a) => dodaj({ id: 's4-tt' + (a.length > 1 ? '-' + (i + 1) : ''), stopnja: 4, vrsta: 'tt', diff: S(4).diff, tracks: p,
      name: 'Kronometri' + (a.length > 1 ? rimske[i + 1] : ''), en: { name: 'Time trials' + (a.length > 1 ? rimske[i + 1] : '') } }));
    const fin = finale(T, L);   // (Atlas: the final is stage 5's, Prvaki; its id stays, the saves keep it)
    if (fin.length) dodaj({ id: 's4-finale', stopnja: 5, vrsta: 'finale', kind: 'finale', diff: FINALE_DIFF, tracks: fin, name: 'Finale · Veliko prvenstvo', en: { name: 'Final · Grand Championship' } });
    pokali.forEach(o => { if (!o.kind) o.kind = 'pokal'; });
    // the class cups (kariera-4): open with a car of the class in their stage (Atlas: the stage by the price of the class's cheapest car, two a stage)
    const C = cats || [], cena = (id) => cene && Number.isFinite(cene[id]) ? cene[id] : Infinity, red = (id) => { const i = RAZRED_RED.indexOf(id); return i < 0 ? RAZRED_RED.length : i; };
    const rank = C.map(c => c.id).sort((a, b) => cena(a) - cena(b) || red(a) - red(b) || (a < b ? -1 : 1));
    const razredi = ODLOCITVE.razredi === 'nic' ? [] : C.map((c, i) => {
      const r = { id: 'r-' + c.id, cat: c.id, stopnja: 1 + Math.floor(rank.indexOf(c.id) * STOPNJE.length / C.length), vrsta: 'razred', kind: 'razred', diff: 1,
        tracks: razredTracks(c.id, i, T, L), name: 'Pokal razreda · ' + c.name, en: { name: 'Class Cup · ' + (RAZRED_EN[c.id] || c.name) } };
      r.km = Math.round(r.tracks.reduce((s, id) => s + L.get(id) * Math.max(1, byId.get(id).laps || 1), 0) * 10) / 10;
      r.cilji = ODLOCITVE.razredi === 'pokal' ? [] : [
        { id: c.id + '-zmaga', name: 'Zmaga', en: 'A win', need: 1 },
        { id: c.id + '-medalja', name: 'Medalja na kronometru', en: 'A time trial medal', need: 1 },
        { id: c.id + '-km', name: RAZRED_KM + ' km', en: RAZRED_KM + ' km', need: RAZRED_KM },
      ];
      return r;
    });
    // the single events (Atlas): every stage filled to its VELIKOST, a race, a time trial and a duel in turn, each on another track of the
    // stage (stage 5: the stages 3 and 4's tracks not in the final), spread over the lengths
    const posamezne = [], stopnje = [], prej = new Set(), zv = [];   // (prej: the tracks of the stages before: another track if there is one; zv: a stage's stars without its class cups)
    STOPNJE.forEach((st, si) => {
      const s = st.n, cups = pokali.filter(p => p.stopnja === s), cls = razredi.filter(r => r.stopnja === s);
      const ost = sort((ostanki[s] || []).filter(id => canRace(byId.get(id))));   // (the tracks left over from the championships: every one a single race)
      const need = Math.max(VRSTE_POS.length, ost.length + (ost.some(id => canTT(byId.get(id))) ? 0 : 1), VELIKOST[si] - cups.length - cls.length);   // (no leftover with medals: the time trial another track)   // (proge3-kariera: room for a race, a time trial and a duel; a stage with more cups grows)
      const pool = sort(T.filter(d => !led(d) && (s <= 4 ? stopnjaProge(d) === s : stopnjaProge(d) >= 3 && !fin.includes(d.id))).map(d => d.id)), used = new Set(), mine = [];
      const ledene = s === 3 ? sort(T.filter(d => led(d) && canRace(d) && !fin.includes(d.id)).map(d => d.id)) : [];   // (an ice track: stage 3's single race, first of its events)
      const posamezna = (id, kind) => {
        const d = byId.get(id), nm = POS_IME[kind];
        const e = { id: 'e' + s + '-' + kind + '-' + id, stopnja: s, kind, vrsta: kind === 'kronometer' ? 'tt' : vrsta(d) === 'tt' ? 'cesta' : vrsta(d), diff: st.diff, tracks: [id],
          name: nm[0] + ' · ' + kraj(d.name), en: { name: nm[1] + ' · ' + kraj((d.en && d.en.name) || d.name) } };
        if (L.get(id) >= DOLGA) e.laps = 1;
        if (kind === 'dvoboj') e.n = 1;
        e.km = Math.round(L.get(id) * Math.max(1, e.laps || d.laps || 1) * 10) / 10;
        mine.push(e);
      };
      ledene.slice(0, need).forEach(id => posamezna(id, 'dirka'));
      for (let k = mine.length; k < need && used.size < pool.length; k++) {
        const kk = VRSTE_POS[k % VRSTE_POS.length], o = ost.find(id => !used.has(id) && (kk === 'kronometer' ? canTT : canRace)(byId.get(id)));
        if (o) { used.add(o); posamezna(o, kk); continue; }
        const o2 = kk === 'kronometer' && mine.some(e => e.kind === 'kronometer') && ost.find(id => !used.has(id));   // (the stage has its time trial: a leftover a race)
        if (o2) { used.add(o2); posamezna(o2, 'dirka'); continue; }   // (a leftover first, in the kind of its turn)
        const want = Math.min(pool.length - 1, Math.floor(pool.length * (k + 0.5) / need));
        const near = (ok) => { let b = -1; pool.forEach((id, i) => { if (!used.has(id) && ok(byId.get(id)) && (b < 0 || Math.abs(i - want) < Math.abs(b - want))) b = i; }); return b; };
        const pick = (ok) => { const i = near(d => ok(d) && !prej.has(d.id)); return i >= 0 ? i : near(ok); };
        let kind = VRSTE_POS[k % VRSTE_POS.length], i = pick(kind === 'kronometer' ? canTT : canRace);
        if (i < 0 && kind === 'kronometer') { kind = 'dirka'; i = pick(canRace); }
        if (i < 0) break;
        used.add(pool[i]);
        posamezna(pool[i], kind);
      }
      ost.filter(id => !used.has(id)).forEach(id => { used.add(id); posamezna(id, 'dirka'); });   // (a leftover no turn took: a race all the same)
      // the stage's order (the valley's road): a single event, a cup, … in turn, the class cups last
      const dog = [], a = mine.slice(), b = cups.slice();
      while (a.length || b.length) { if (a.length) dog.push(a.shift()); if (b.length) dog.push(b.shift()); }
      cls.forEach(r => dog.push(r));
      posamezne.push(...mine); mine.forEach(e => prej.add(e.tracks[0])); zv.push(3 * (mine.length + cups.length));
      stopnje.push({ n: s, name: st.name, en: { name: st.en }, diff: st.diff, pokali: cups.map(p => p.id), dogodki: dog.map(x => x.id) });
    });
    if (zacetne(byId) && !(opt && opt.brezZacetka)) zacetek();
    // stage 1 on the free tracks (ZACETEK): its three single events, a circuit and a road cup, the class cups' ids kept; the cups it had go to
    // stage 2 (staro: an older career keeps them open, stanjeS), its old single events' stars to the new ones (ZAMENJANI)
    function zacetek() {
      const s1 = stopnje[0], s2 = stopnje[1], ime = (id) => { const d = byId.get(id); return [kraj(d.name), kraj((d.en && d.en.name) || d.name)]; };
      const stari = pokali.filter(p => p.stopnja === 1), kr = s1.dogodki.filter(id => id.startsWith('r-'));
      stari.forEach(p => { const v = p.vrsta === 'krog'; p.stopnja = 2; p.diff = S(2).diff; p.staro = true; p.name = (v ? 'Pokal kratkih dirkališč' : 'Pokal kratkih cest') + p.name.replace(/^[^·]*?( [IVX]+)? · .*$/, '$1') + ' · ' + S(2).name;
        p.en = { name: (v ? 'Short Circuit Cup' : 'Short Road Cup') + p.en.name.replace(/^[^·]*?( [IVX]+)? · .*$/, '$1') + ' · ' + S(2).en }; });
      const e = {};
      for (const k of VRSTE_POS) {
        const id = ZACETEK[k], nm = POS_IME[k], i = ime(id);
        e[k] = { id: 'e1-' + k + '-' + id, stopnja: 1, kind: k, vrsta: k === 'kronometer' ? 'tt' : vrsta(byId.get(id)), diff: S(1).diff, tracks: [id], name: nm[0] + ' · ' + i[0], en: { name: nm[1] + ' · ' + i[1] }, km: Math.round(L.get(id) * 10) / 10 };
      }
      e.dvoboj.n = 1;
      const n0 = pokali.length;
      for (const v of ['krog', 'cesta']) dodaj({ id: 'z-' + v, stopnja: 1, vrsta: v, kind: 'pokal', diff: S(1).diff, tracks: ZACETEK[v], name: (v === 'krog' ? 'Pokal dirkališč' : 'Pokal cest') + ' · ' + S(1).name, en: { name: (v === 'krog' ? 'Circuit Cup' : 'Road Cup') + ' · ' + S(1).en } });
      const novi = pokali.splice(n0); pokali.unshift(...novi);
      // (a track that was only stage 1's single race: the last round of a cup of its kind, the shortest one)
      posamezne.filter(q => q.stopnja === 1 && !ZACETNE.includes(q.tracks[0])).forEach(q => {
        const id = q.tracks[0], c = stari.filter(p => p.vrsta === vrsta(byId.get(id))).sort((a, b) => a.tracks.length - b.tracks.length)[0];
        if (c && !pokali.some(p => p.tracks.includes(id))) { c.tracks = c.tracks.concat(id); c.km = Math.round(c.tracks.reduce((a, t) => a + L.get(t) * Math.max(1, byId.get(t).laps || 1), 0) * 10) / 10; }
      });
      for (let i = posamezne.length - 1; i >= 0; i--) if (posamezne[i].stopnja === 1) posamezne.splice(i, 1);
      posamezne.unshift(e.dirka, e.kronometer, e.dvoboj);
      razredi.filter(q => kr.includes(q.id)).forEach(q => { q.tracks = (q.cat === 'dirkalni' || q.cat === 'tovornjaki' ? ZACETEK.krog : ZACETEK.razred).slice(0, RAZRED_N); q.km = Math.round(q.tracks.reduce((a, id) => a + L.get(id) * Math.max(1, byId.get(id).laps || 1), 0) * 10) / 10; });
      s1.pokali = novi.map(p => p.id); s1.dogodki = [e.dirka.id, 'z-krog', e.kronometer.id, 'z-cesta', e.dvoboj.id].concat(kr);
      s2.pokali = stari.map(p => p.id).concat(s2.pokali); s2.dogodki = stari.map(p => p.id).concat(s2.dogodki);
      zv[0] = 15; zv[1] += 3 * stari.length;
    }
    const vse = pokali.concat(razredi, posamezne), max = vse.length * 3;
    // a circuit's laps by the event's stage (KROGI): krogi { track: laps } (a single event: its laps too); a time trial and a cup of one lap keep theirs
    vse.forEach(o => {
      if (o.laps || o.vrsta === 'tt' || o.kind === 'kronometer') return;
      const k = {}; o.tracks.forEach(id => { const d = byId.get(id); if (vrsta(d) === 'krog' && L.get(id) < DOLGA) k[id] = krogov(L.get(id), o.stopnja); });
      if (!Object.keys(k).length) return;
      o.krogi = k; if (o.tracks.length === 1) o.laps = k[o.tracks[0]];
      o.km = Math.round(o.tracks.reduce((a, id) => a + L.get(id) * Math.max(1, k[id] || byId.get(id).laps || 1), 0) * 10) / 10;
    });
    const dirk = vse.reduce((a, x) => a + x.tracks.length, 0), faktor = dirk && DIRK_REF ? Math.min(1, DIRK_REF / dirk) : 1;
    // a threshold at most the stars of the stages before without their class cups (a small or odd set of tracks: every stage can open)
    const pragovi = PRAG.map((x, i) => Math.min(x, zv.slice(0, i).reduce((a, b) => a + b, 0)));   // (Matej 9. 12.: 9/20/33/46, not scaled)
    const nagrade = {}; for (const k in NAGRADE) nagrade[k] = skaliraj(NAGRADE[k], faktor);
    const krog = krogPot(T, L), cesta = cestaPot(T, L), zaprta = opt && opt.zaprta;
    if (vProsti(tracks, zaprta)) vse.concat(krog.vse, cesta.vse).forEach(x => { if (!BREZPLACNO.includes(x.id) || x.tracks.some(id => zaprta(byId.get(id)))) x.polna = true; });
    return Object.assign({ stopnje, pokali, razredi, posamezne, vse, max, pragovi, dirk, faktor, nagrade, krog, cesta }, opt && opt.depo ? { depo: opt.depo } : null);
  }
  // the final (kariera-7, option 1): circuits shorter than DOLGA, one continent after another (the longest of each first), FINALE_N of them
  function finale(T, L) {
    const kr = T.filter(d => vrsta(d) === 'krog' && !led(d) && L.get(d.id) < DOLGA), po = {};   // (an ice track: none of the final's)
    for (const d of kr) (po[celina(d)] = po[celina(d)] || []).push(d.id);
    for (const k in po) po[k].sort((a, b) => L.get(b) - L.get(a) || (a < b ? -1 : 1));
    const out = [];
    for (let i = 0; out.length < FINALE_N; i++) {
      let any = false;
      for (const c of CELINE_RED) if (po[c] && po[c][i] && out.length < FINALE_N) { out.push(po[c][i]); any = true; }
      if (!any) break;
    }
    return out;
  }
  // a class cup's tracks: rally and off-road on the roads (gravel first), the racing cars and trucks on the circuits, the rest on both;
  // shorter than DOLGA, no ice track (in no cup); spread over the lengths, every class from another place in the list (its index)
  function razredTracks(cat, i, T, L) {
    const ok = T.filter(d => vrsta(d) !== 'tt' && !led(d) && L.get(d.id) < DOLGA && !LEGENDE.includes(d.id));
    const po = (a, b) => L.get(a.id) - L.get(b.id) || (a.id < b.id ? -1 : 1);   // (as long: by id, so the order of TRACKS does not matter)
    let pool;
    if (cat === 'reli' || cat === 'teren') pool = ok.filter(d => vrsta(d) === 'cesta').sort((a, b) => (makadam(b) - makadam(a)) || po(a, b));
    else if (cat === 'dirkalni' || cat === 'tovornjaki') pool = ok.filter(d => vrsta(d) === 'krog').sort(po);
    else pool = ok.slice().sort(po);
    const n = pool.length, out = [];
    if (!n) return out;
    const step = Math.max(1, Math.floor(n / RAZRED_N)), g = (cat === 'reli' || cat === 'teren') ? pool.filter(makadam).length : 0;
    if (g) out.push(pool[i % g].id);   // (rally and off-road: one gravel road at least)
    for (let k = 0; out.length < Math.min(RAZRED_N, n); k++) { const id = pool[(i + k * step) % n].id; if (!out.includes(id)) out.push(id); else if (k > 3 * n) break; }
    return out;
  }

  /* ---- CIRCUIT (the menu of maketa P862, 17. 12.): the career's first category, only the real circuits (KROG_PROGE: 22, the Nordschleife (nring) OPEN ROADS since 17. 12.; the rest of the
     mock-up's tracks are OPEN ROADS and STREET RACE, not active yet). Five cups (Asia, America, Europe, World, Electric: the tracks from
     the longest to the shortest, the laps growing 2→6, World 3→8; a mandatory pit stop where the track has pits and the race is short,
     in World everywhere), every track a card of its own (a race of 1–4 laps by its length, or a time trial where they race against the
     clock), 22 drivers, the points 25-18-…-1 (Core.champTable: a tie by the wins, then the second places), a cup's stars by its final
     place (KROG_ZV; World twice), a card's 3. World opens when Asia, America and Europe are finished. The saved state is the path's own
     (career.pot.pokali: the best place of every event); a cup in progress is the game's championship (its rounds) ---- */
  const KATEGORIJE = [
    { id: 'circuit', name: 'CIRCUIT', on: true },
    { id: 'open', name: 'OPEN ROADS', on: true },
    { id: 'street', name: 'STREET RACE', on: false, tracks: ['hiva'] },
  ];
  const KROG_POKALI = [
    { id: 'k-start', name: 'Start Cup', ai: 0, start: true, tracks: ZACETEK.krog },   // (the first one, on the free tracks: the continents' cups open after it)
    { id: 'k-asia', name: 'Asia Cup', ai: 0, tracks: ['lombok', 'buriram', 'batangas', 'sepang', 'sakhir', 'lusail'] },
    { id: 'k-america', name: 'America Cup', ai: 0.2, tracks: ['aguascalientes', 'montreal', 'quezaltepeque', 'riohondo'] },
    { id: 'k-europe', name: 'Europe Cup', ai: 0.4, tracks: ['silkeborg', 'kagerod', 'sosnova', 'pembrey', 'kildare', 'bikernieki', 'zandvoort', 'tuzla', 'envalira', 'spa', 'rbring'],
      mesto: { envalira: 3 } },   // (17. 12.: Envalira the 4th race)
    { id: 'k-electric', name: 'Electric Cup', ai: 0.6, cat: 'elektricni', tracks: ['zandvoort', 'sepang', 'montreal', 'bathurst'] },
    { id: 'k-world', name: 'World Cup', svet: true, need: ['k-asia', 'k-america', 'k-europe'], tracks: null },   // (null: every CIRCUIT track)
  ];
  /* ---- OPEN ROADS (17. 12., maketa makete-p858/openroads): five cups on the open roads, every race one run from one end to the other (the game runs
     an open road once: no laps), in the mock-up's order (Europe: Nürburg the 3rd, Livorno the last). 30. 12. (the user): the cards too, as
     CIRCUIT's: every road one, a single race (o-dirka-) or a time trial (o-cas-). The frozen tracks never
     (test, pending) ---- */
  // 17. 12. (the user): one cup a continent, each with every track of its continent (by the track's country; the Caucasus, Katu-Jaryk and
  // Madeira in Europe); no Hill Climb Cup; World last: all 39, once the five are done (its progress kept, NADALJUJ). Each track in one continent's cup
  const CESTA_CELINE = [
    { id: 'o-europe', name: 'Europe Cup', ai: 0.2, tracks: ['balea', 'izoard', 'nring', 'kotor', 'llogara', 'trebevic', 'krasnahorka', 'sacalobra', 'portomoniz', 'koli', 'gudauri', 'tatev', 'katu', 'livorno'] },
    { id: 'o-asia', name: 'Asia Cup', ai: 0, tracks: ['medeu', 'hakone', 'tianmen', 'mapileng', 'isuna', 'ella', 'killar'] },
    { id: 'o-oceania', name: 'Oceania Cup', ai: 0, tracks: ['koror', 'savusavu', 'vaoala'] },
    { id: 'o-america', name: 'Americas Cup', ai: 0.2, tracks: ['pikes', 'caracoles', 'cusco', 'rastro', 'portobelo', 'ujarras', 'canaries'] },
    { id: 'o-africa', name: 'Africa Cup', ai: 0.2, tracks: ['chapman', 'kanaba', 'ngorongoro', 'isalo', 'chamarel', 'santoantao', 'ghoufi', 'eljem'] },
  ];
  const CESTA_POKALI = [{ id: 'o-start', name: 'Start Cup', ai: 0, start: true, tracks: ZACETEK.odprte }].concat(CESTA_CELINE, [{ id: 'o-world', name: 'World Cup', svet: true, need: CESTA_CELINE.map(c => c.id), tracks: [].concat(...CESTA_CELINE.map(c => c.tracks)) }]);
  const CESTA_PROGE = [...new Set([].concat(...CESTA_POKALI.map(c => c.tracks)))];
  // the roads against the clock (time trial cards: a road with medals; Katu-Jaryk is raced alone only, def.ttSam), about as many as CIRCUIT's share
  const CESTA_TT = ['izoard', 'sacalobra', 'gudauri', 'katu', 'tianmen', 'killar', 'savusavu', 'caracoles', 'canaries', 'kanaba', 'ghoufi'];
  const CESTA_MESTA = { 0: 'o-europe', 4: 'o-asia', 9: 'o-oceania', 15: 'o-america', 22: 'o-africa' };   // (the cards' list: a cup before these cards, World last)
  // the stars of OPEN ROADS a card needs, in the list's order: the cups (open from the start) bring the first ones, then + 3 a card up to 106 of 187
  const CESTA_PRAGOVI = [5, 5, 5, 5, 6, 8, 10].concat(Array.from({ length: 32 }, (_, i) => 13 + 3 * i));
  const KROG_PROGE = [...new Set([].concat(...KROG_POKALI.filter(c => c.tracks && !c.start).map(c => c.tracks)))];
  const KROG_TT = ['bathurst', 'pembrey', 'zandvoort', 'kagerod', 'sepang', 'envalira'];   // (where they race against the clock: a time trial card)
  const KROG_ZV = [10, 8, 7, 6, 5, 4, 3, 2, 1], KROG_ZVW = [20, 16, 14, 12, 10, 8, 6, 4, 2];
  const KROG_VOZNIKOV = 22, KROG_DIFF = 1, KROG_DIFF_W = 2;
  // v19l: the cards open one after another by the path's stars (the list's order; a cup is open but World); v19m brings the new ones
  const KROG_PRAGOVI = [5, 5, 5, 5, 6, 8, 10, 14, 16, 20, 24, 28, 32, 36, 42, 46, 52, 56, 62, 68, 74, 82];   // (19. 12., the user: every race but SCHOOL needs at least 5 ★)
  // the difficulty the player picks before a cup's start (Core.CAREER.diff); it stays for the whole cup, NADALJUJ keeps it
  const KROG_TEZAVNOSTI = [{ diff: 0, name: 'lahka', en: 'easy' }, { diff: 1, name: 'srednja', en: 'medium' }, { diff: 2, name: 'težka', en: 'hard' }, { diff: 3, name: 'super težka', en: 'very hard' }];
  // a single race (and a time trial card): 3–10 laps by the track's length (≈ 17 km, 8,5 min at 120 km/h: the long ones 3, the short ones up to 10)
  const KROG_REZERVOAR = 0.6;   // (the tank of a cup's race with pits, a share of the race: js/game.js fuelTank)
  const KROG_KROGI = (len) => Math.max(3, Math.min(10, Math.round(17 / len)));
  // 17. 12.: the rivals' pace by the cup at the same chosen difficulty: Asia < America < Europe < Electric < World (KROG_POKALI ai, a share of
  // a level; World one level higher, at most 3). The race's AI level (Core.Race opts.aiLevel 0..3, continuous); a card: the difficulty itself
  const krogAI = (cup, diff) => { const d = Math.max(0, Math.min(3, Number.isInteger(diff) ? diff : KROG_DIFF)), c = KROG_POKALI.find(x => x.id === cup) || CESTA_POKALI.find(x => x.id === cup);
    return !c ? Math.min(2, d) : c.svet ? Math.min(3, d + 1) : Math.min(2, d) + (c.ai || 0); };
  // 17. 12.: a race's weather, fixed: a cup's at its start by the seed (the cup's id and the round), a card's when it is opened (the game rolls it).
  // rainP: the track's chance of rain (def.rainP, else 0.35). 'suho' | 'dez'
  const vreme = (id, round, rainP) => { let h = 2166136261; const t = String(id) + '#' + round;
    for (let i = 0; i < t.length; i++) { h ^= t.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; }
    h ^= h >>> 13; h = Math.imul(h, 2246822519) >>> 0; h ^= h >>> 16;
    return (h >>> 0) / 4294967296 < (rainP == null ? 0.35 : rainP) ? 'dez' : 'suho'; };
  // 1. 1. (P3d): the stars an event needs by its place in the list, cups too: the first open, then one more star an event in the first third of the
  // list, two in the middle one, three in the last one (0, 1, 2, 3 … ). An event gives up to 3 (a cup 10), so the ones before always suffice.
  // The lists above (KROG_PRAGOVI, CESTA_PRAGOVI) stay as the rule of the careers begun before it (prej: what was open there stays open)
  const korak = (i, n) => i < n / 3 ? 1 : i < 2 * n / 3 ? 2 : 3;
  const lestvica = (n) => { const a = []; for (let i = 0, z = 0; i < n; i++) { if (i) z += korak(i, n); a.push(z); } return a; };
  // the first events of a list (P3c): single races and time trials in turn on the free tracks, then the start cup
  const KROG_PRVIH = [['monaco'], ['spa', 1], ['zurich'], ['monaco', 1], ['spa']], CESTA_PRVIH = [['chapman'], ['mapileng', 1], ['koror'], ['chapman', 1], ['mapileng']];
  // the list in its new order, each event with its stars (prag) and its old rule (prej); red: the events in the old order
  function postavi(red, prvih, start) {
    const sp = prvih.concat(start ? [start] : []), o = sp.concat(red.filter(x => !sp.includes(x))), L = lestvica(o.length);
    o.forEach((x, i) => { if (red.includes(x)) x.prej = { prag: x.prag || 0, need: x.need ? x.need.slice() : null, poZacetku: !!x.poZacetku };
      if (x.poZacetku) { delete x.need; delete x.poZacetku; } x.prag = L[i]; });
    return o;
  }
  // the time trials of CIRCUIT: their circuits have no medal times, so the card brings its own: a clean run of the whole card (KROG_KROGI laps, from a
  // standing start; s, dry and rain) driven by the game's own driver in the stock rally car; gold 1 % over it, silver 5 %, bronze 13 % (cas)
  const KROG_CAS = { monaco: [477.9, 562.9], spa: [460.3, 532.4], bathurst: [405.9, 469.1], pembrey: [402.4, 478.1], zandvoort: [405.8, 476.6], kagerod: [466.7, 559.2], sepang: [388, 452.6], envalira: [556.6, 556.6] };
  const casMedalj = (t) => [1.01, 1.05, 1.13].map(k => Math.round(t * k));
  const casi = (c) => ({ suho: casMedalj(c[0]), dez: casMedalj(c[1]) });
  const KROG_MESTA = { 1: 'k-asia', 7: 'k-europe', 14: 'k-america', 20: 'k-electric' };   // (the cards' list: a cup at these places, World last)
  const r500 = (x) => Math.round(x / 500) * 500;
  // a number of km for the menu: a comma, at most 2 decimals
  const KROG_HITROST = { def: 120, mali: 100, sportni: 120, klasika: 120, super: 140, dirkalni: 140, elektricni: 120 };   // the mock-up's km/h for the minutes
  // 17. 12. (the user): a cup's race lasts 3–7 minutes, its laps by the track's length (≈ 5 min); a lap over 7 minutes: 1 lap.
  // World (CIRCUIT) keeps its 7–10 minutes. v: km/min
  const pokalKrogi = (len, v, svet) => {
    if (svet) { let l = Math.max(1, Math.round(8.5 * v / len)); while (l > 1 && l * len / v > 10) l--; while (l * len / v < 7) l++; return l; }
    let l = Math.max(1, Math.round(5 * v / len)); while (l > 1 && l * len / v > 7) l--; while (l * len / v < 3 && (l + 1) * len / v <= 7) l++; return l; };
  const kmf = (x) => String(Math.round(x * 100) / 100).replace('.', ',');
  const kmEn = (x) => String(Math.round(x * 100) / 100);   // (the English label's)
  // the cards' list, CIRCUIT's and OPEN ROADS': a fixed shuffle; the cups before the cards at their places (mesta), the rest after the last
  // (World); each card the stars it needs, in the list's order (pragovi)
  function mesaj(kart) { let sd = 7; const rnd = () => (sd = (sd * 16807) % 2147483647) / 2147483647;
    for (let i = kart.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [kart[i], kart[j]] = [kart[j], kart[i]]; } return kart; }
  function vrstni(kart, pokali, mesta, pragovi) {
    const red = [], cupBy = (id) => pokali.find(c => c.id === id);
    kart.forEach((k, j) => { if (mesta[j] && cupBy(mesta[j])) red.push(cupBy(mesta[j])); red.push(k); k.prag = pragovi[Math.min(j, pragovi.length - 1)]; });
    for (const c of pokali) if (!red.includes(c)) red.push(c);   // (World last; a cup whose place a short list has not reached)
    return red;
  }
  // the cups but the start cup open after it (poZacetku: the older careers have them open, stanjeS); a list without the free tracks: no start cup
  const poZacetku = (pokali, start) => { pokali.forEach(c => { if (c.id !== start && !c.need) { c.need = [start]; c.poZacetku = true; } }); return pokali; };
  function krogPot(T, L) {
    const byId = new Map(T.map(d => [d.id, d])), proge = KROG_PROGE.filter(id => byId.has(id));
    const dolge = (ids) => ids.filter(id => byId.has(id)).sort((a, b) => L.get(b) - L.get(a) || (a < b ? -1 : 1));
    const pit = (id) => !!byId.get(id).pit;
    const zac = zacetne(byId), pokali = KROG_POKALI.filter(c => !c.start || zac).map(c => {
      const tr = c.start ? c.tracks.slice() : dolge(c.tracks || proge), W = !!c.svet;
      for (const id in c.mesto || {}) { const i = tr.indexOf(id); if (i >= 0) { tr.splice(i, 1); tr.splice(Math.min(tr.length, c.mesto[id]), 0, id); } }   // (a race's place set by hand)
      // 17. 12.: a cup's race 3–7 minutes (World as before, 7–10) at the class' speed (km/min): the laps by the track's length (pokalKrogi)
      const v = (KROG_HITROST[c.cat] || KROG_HITROST.def) / 60;
      const krogi = tr.map(id => Math.max(pit(id) ? 2 : 1, pokalKrogi(L.get(id), v, W)));   // (with pits 2 laps at least, Spa: in one lap there is no stop and the tank runs dry)
      const boks = tr.map(id => pit(id));   // (17. 12.: a mandatory stop on every track with pits: the tank for ~60 % of the race, game.js)
      const km = Math.round(tr.reduce((a, id, j) => a + L.get(id) * krogi[j], 0) * 100) / 100;
      const o = { id: c.id, krog: true, kind: 'pokal', vrsta: 'krog', stopnja: 1, diff: W ? KROG_DIFF_W : KROG_DIFF, n: KROG_VOZNIKOV - 1, tracks: tr, krogi, boks,
        brezBoksov: tr.map(id => !pit(id)), kmKrog: tr.map((id, j) => Math.round(L.get(id) * krogi[j] * 100) / 100), km, zv: (W ? KROG_ZVW : KROG_ZV).slice(), nagrada: r500((6000 + 55 * km) * (W ? 1.6 : 1)), name: c.name, en: { name: c.name } };
      o.vreme = tr.map((id, j) => vreme(c.id, j, byId.get(id).rainP));
      o.ai = c.ai || 0;
      if (c.cat) o.cat = c.cat;
      if (c.need) o.need = c.need.slice();
      return o;
    });
    // the cards: a race or a time trial, both 3–10 laps by the length (KROG_KROGI)
    const kartica = (id, cas) => {
      const d = byId.get(id), tt = cas === undefined ? KROG_TT.includes(id) : !!cas, len = L.get(id), laps = KROG_KROGI(len);
      const o = { id: (tt ? 'k-cas-' : 'k-dirka-') + id, krog: true, kind: tt ? 'kronometer' : 'dirka', vrsta: tt ? 'tt' : 'krog', stopnja: 1, diff: KROG_DIFF,
        n: tt ? 0 : KROG_VOZNIKOV - 1, tracks: [id], krogi: [laps], laps, boks: [pit(id)], brezBoksov: [!pit(id)], kmKrog: [Math.round(len * laps * 100) / 100], km: Math.round(len * laps * 100) / 100,
        nagrada: r500(tt ? 300 + 40 * len * laps : 400 + 130 * len * laps), name: (tt ? 'Na čas · ' : 'Dirka · ') + kraj(d.name), en: { name: (tt ? 'Time trial · ' : 'Race · ') + kraj((d.en && d.en.name) || d.name) } };
      if (tt && KROG_CAS[id]) o.casi = casi(KROG_CAS[id]);
      return o;
    };
    // the cards' order: the mock-up's (mesaj), the cups among them, World last
    const kart = mesaj(proge.map(id => kartica(id)));
    let red = vrstni(kart, pokali, KROG_MESTA, KROG_PRAGOVI), prvih = [], start = null;
    if (zac) {   // (the free circuits' five first, then the start cup; the others keep their order)
      poZacetku(pokali, 'k-start'); start = pokali.find(c => c.id === 'k-start');
      prvih = KROG_PRVIH.map(([id, cas]) => { let k = cas ? null : kart.find(x => x.tracks[0] === id && x.kind === 'dirka'); if (!k) kart.push(k = kartica(id, cas));
        if (!cas) { k.prag = KROG_PRAGOVI[0]; if (!red.includes(k)) red.push(k); } return k; });
    }
    red = postavi(red, prvih, start);
    const vse = pokali.concat(kart), max = pokali.reduce((a, c) => a + c.zv[0], 0) + kart.length * 3;
    return { kategorije: KATEGORIJE.map(k => Object.assign({}, k, { tracks: k.id === 'circuit' ? [...new Set(proge.concat(zac ? ZACETEK.krog : []))] : k.id === 'open' ? CESTA_PROGE.filter(id => byId.has(id)) : (k.tracks || []).slice() })), pokali, kartice: kart, proge: [...new Set(kart.map(k => k.tracks[0]))], red: red.map(x => x.id), vse, max };
  }

  // OPEN ROADS: the same shape as CIRCUIT's (krogPot): its cups and cards (kat 'open'); a track not in the game (or frozen) left out
  function cestaPot(T, L) {
    const byId = new Map(T.filter(d => !d.test && !d.pending).map(d => [d.id, d]));
    const zac = zacetne(byId), pokali = CESTA_POKALI.filter(c => !c.start || zac).map(c => {
      // 17. 12.: an open road (def.open) one run from start to finish; a closed one (Nürburg, Hakone, Livorno) 3–7 min by pokalKrogi; World 1
      const tr = c.tracks.filter(id => byId.has(id)), W = !!c.svet, krogi = tr.map(id => W || byId.get(id).open ? 1 : pokalKrogi(L.get(id), KROG_HITROST.def / 60, false));
      const km = Math.round(tr.reduce((a, id, j) => a + L.get(id) * krogi[j], 0) * 100) / 100;
      const o = { id: c.id, krog: true, kat: 'open', kind: 'pokal', vrsta: c.tt ? 'tt' : 'cesta', stopnja: 1, diff: W ? KROG_DIFF_W : KROG_DIFF, n: c.tt ? 0 : KROG_VOZNIKOV - 1, tracks: tr, krogi,
        boks: tr.map(() => false), brezBoksov: tr.map(() => true), kmKrog: tr.map((id, j) => Math.round(L.get(id) * krogi[j] * 100) / 100), km, zv: (W ? KROG_ZVW : KROG_ZV).slice(),
        nagrada: r500((6000 + 55 * km) * (W ? 1.6 : 1)), name: c.name, en: { name: c.name } };
      o.vreme = tr.map((id, j) => vreme(c.id, j, byId.get(id).rainP));
      o.ai = c.ai || 0;
      if (c.need) o.need = c.need.slice();
      return o;
    }).filter(c => c.tracks.length);
    const proge = CESTA_PROGE.filter(id => byId.has(id));
    // the cards (30. 12.): one a road, a race or a time trial; an open road one run, a closed one's laps as CIRCUIT's cards (KROG_KROGI)
    const kartica = (id, cas) => {
      const d = byId.get(id), tt = cas === undefined ? CESTA_TT.includes(id) : !!cas, laps = d.open ? 1 : KROG_KROGI(L.get(id)), km = Math.round(L.get(id) * laps * 100) / 100;
      return { id: (tt ? 'o-cas-' : 'o-dirka-') + id, krog: true, kat: 'open', kind: tt ? 'kronometer' : 'dirka', vrsta: tt ? 'tt' : 'cesta', stopnja: 1, diff: KROG_DIFF,
        n: tt ? 0 : KROG_VOZNIKOV - 1, tracks: [id], krogi: [laps], laps, boks: [false], brezBoksov: [true], kmKrog: [km], km,
        nagrada: r500(tt ? 300 + 40 * km : 400 + 130 * km), name: (tt ? 'Na čas · ' : 'Dirka · ') + kraj(d.name), en: { name: (tt ? 'Time trial · ' : 'Race · ') + kraj((d.en && d.en.name) || d.name) } };
    }, kart = mesaj(proge.map(id => kartica(id)));
    let red = vrstni(kart, pokali, CESTA_MESTA, CESTA_PRAGOVI), prvih = [], start = null;
    if (zac) {   // (as CIRCUIT's: the free roads' five first, then the start cup and the free road left; the others keep their order)
      poZacetku(pokali, 'o-start'); start = pokali.find(c => c.id === 'o-start');
      const free = ZACETEK.odprte.map(id => kart.find(k => k.tracks[0] === id && k.kind === 'dirka')).filter(Boolean); free.forEach(k => { k.prag = CESTA_PRAGOVI[0]; });
      prvih = CESTA_PRVIH.map(([id, cas]) => { let k = cas ? null : kart.find(x => x.tracks[0] === id && x.kind === 'dirka'); if (!k) kart.push(k = kartica(id, cas)); return k; });
      red = free.concat(red.filter(x => !free.includes(x)));
    }
    red = postavi(red, prvih, start);
    return { kategorije: [], pokali, kartice: kart, proge, red: red.map(x => x.id), vse: pokali.concat(kart), max: pokali.reduce((a, c) => a + c.zv[0], 0) + kart.length * 3 };
  }

  /* ---- the saved state: career.pot = { stopnja, pokali: { event id: the best place (Atlas: every event's, not only the cups') }, cilji: { id: true },
     prve: [track id], km: { class: km }, zac: 1 (the path starts on the free tracks: ZACETEK), staro: true (a career older than that, with something driven: the events
     open then stay open), red: 1 (begun or marked with the star steps of 1. 1.: postavi), prejRed: true (a career older than those, with something driven: the
     old rule opens an event too), depo: { id, mesta: [place] } (TRUCK DEPOT's cup on the way: js/kariera-mesta.js poDepoju) } ---- */
  const novaPot = () => ({ stopnja: 1, pokali: {}, cilji: {}, prve: [], km: {}, sola: [], zac: 1, red: 1 });
  // SCHOOL (17. 12.): the road licence's 12 tasks of the driving school (js/nvschool.js TASKS.c, the same order), 4 stages of 3; a task done
  // at 1st-3rd (50 %+, js/nvmenu.js OPEN); stage 1 opens CIRCUIT, stage 2 OPEN ROADS, stages 3 and 4 only stars. pot.sola[i]: the best %
  const SOLA = [   // (18. 12.: each task on its own track in its own car, the table confirmed by the user; the list shows »Task · Track · CAR«, js/game.js KS)
    ['Lap of the track', 'Pembrey', 'KOLIBRI', 'One lap of the circuit through 4 gates of cones, under 2:10.'],
    ['Start and stop', 'Biķernieki', 'JEŽEK E', 'Drive off, 30 m, and stop inside the yellow box.'],
    ['Brake to the line', 'Lusail', 'MIŠKA', 'Speed up to 50 km/h on the main straight and stop before the white line.'],
    ['Slalom', 'Zandvoort', 'KUNA S', '6 cones, one side then the other; a touch is +2 s. Under 25 s.'],
    ['Figure of eight', 'Buriram', 'RIS G', 'Two figures of eight round two cones, each cone its own way.'],
    ['Reverse parking', 'Sakhir', 'LEV S', 'Back into the free bay between two cars.'],
    ['Parallel parking', 'Livorno', 'RAKETA 16V', 'Along the kerb by the seafront, between two cars.'],
    ['Junction', 'Seoul', 'VIDRA E', 'From the side road turn right onto the road, into your own lane.'],
    ['Emergency stop', "Chapman's Peak", 'OSA R', 'Up to 80 km/h; when the red board lights up, stop before it.'],
    ['Roundabout', 'Luanda', 'LEV KABRIO', 'Once round the island of cones on the seafront road, then out.'],
    ['Lane change', 'Hakone', 'MERJASEC V8', 'At 50 km/h, change lanes between the cones and back, touch none.'],
    ['Exam: road', 'Porto Moniz', 'SOKOL R', 'Slalom, braking to the line and parking in one run, under 1:30.']].map(([en, proga, avto, opis], i) => ({ i, en, proga, avto, opis, stopnja: Math.floor(i / 3) + 1 }));
  const SOLA_PLACE = [100, 75, 50, 0], SOLA_PRAG = 50, SOLA_ODKLEP = { krog: 1, cesta: 2 };
  function solaView(p) {
    const b = (i) => num(p.sola[i]), naloge = SOLA.map(t => ({ i: t.i, en: t.en, proga: t.proga, avto: t.avto, opis: t.opis, stopnja: t.stopnja, best: b(t.i), done: b(t.i) >= SOLA_PRAG }));
    const stopnje = [1, 2, 3, 4].map(n => { const ns = naloge.filter(t => t.stopnja === n), d = ns.filter(t => t.done).length; return { n, done: d, of: ns.length, opravljena: d === ns.length, neobvezna: n > 2 }; });
    const zv = naloge.filter(t => t.done).length, odp = (n) => stopnje[n - 1].opravljena;
    const manjka = (n) => naloge.filter(t => t.stopnja <= n && !t.done).map(t => ({ i: t.i, en: t.en, stopnja: t.stopnja }));
    return { naloge, stopnje, zvezdice: zv, max: SOLA.length, krog: odp(SOLA_ODKLEP.krog), cesta: odp(SOLA_ODKLEP.krog) && odp(SOLA_ODKLEP.cesta), manjka: { krog: manjka(SOLA_ODKLEP.krog), cesta: manjka(SOLA_ODKLEP.cesta) } };
  }
  // the difficulty an event of the path (a stage's, a class's, the depot's) is raced at: the stage's own, its 3 as 2 (as always raced). Only super
  // težka picked by the player (set: the game's setting) goes over it (30. 12., the user: picked, it must reach the rivals); with easy, medium or hard
  // picked the stage's own stays, its prizes too
  const dogodekDiff = (x, set) => set === 3 ? 3 : Math.min(2, x.diff);
  // the difficulty picked once: kept in the path (the value itself is the game's setting, Nastavitve)
  const diffIzbran = (car) => { const c = isObj(car) ? car : {}, p = cistaPot(c.pot); p.diffIzbran = true; return Object.assign({}, c, { pot: p }); };
  // a SCHOOL task driven to place 1-4: the best kept (pure: a new career back)
  function solaZapis(car, i, place) {
    const c = isObj(car) ? car : {}, p = cistaPot(c.pot); if (!Number.isInteger(i) || i < 0 || i >= SOLA.length || !(place >= 1 && place <= 4)) return c;
    const v = SOLA_PLACE[(place | 0) - 1]; if (!(num(p.sola[i]) >= v)) p.sola[i] = v;
    return Object.assign({}, c, { pot: p });
  }
  // the single events whose track was replaced when the tracks to be deleted left the career (uporabnik 29. 12. 2026, vprašanje 811 → A; the
  // last three: the longer stage 5 of the same day): the old event's id → the new one's. The old one's best place counts at the new one (its
  // stars stay, no coins again), only while the path P has the new event and not the old one; the old id is kept in the save too
  // (31. 12. 2026, ZACETEK: stage 1's three on the free tracks)
  const ZAMENJANI = { 'e1-dirka-silkeborg': 'e1-dirka-chapman', 'e1-kronometer-vaoala': 'e1-kronometer-tapini', 'e1-dvoboj-isalo': 'e1-dvoboj-mapileng', 'e4-dvoboj-giza': 'e4-dvoboj-caracoles', 'e4-kronometer-caracoles': 'e4-kronometer-tapini', 'e5-dirka-koror': 'e5-dirka-portobelo',
    'e5-dvoboj-killar': 'e5-dvoboj-eljem', 'e5-kronometer-rastro': 'e5-kronometer-tianmen', 'e5-dirka-izoard': 'e5-dirka-sacalobra', 'e5-kronometer-kotor': 'e5-kronometer-kanaba' };
  // the single events of the path before that, which left it as their tracks did, from the builds up to 26. 12. 2026 (31. 12., K1860: a career of
  // then lost their stars): the same rule, the new one of the same stage and kind; ZAMENJANI's go first
  const ZAMENJANI_PREJ = { 'e1-dvoboj-kagerod': 'e1-dvoboj-mapileng', 'e1-dvoboj-pembrey': 'e1-dvoboj-mapileng', 'e1-dvoboj-silkeborg': 'e1-dvoboj-mapileng', 'e1-kronometer-eljem': 'e1-kronometer-tapini',
    'e2-dirka-mombasa': 'e2-dirka-krasnahorka', 'e2-dvoboj-balea': 'e2-dvoboj-lombok', 'e2-dvoboj-zandvoort': 'e2-dvoboj-lombok', 'e2-kronometer-krasnahorka': 'e2-kronometer-ujarras', 'e2-kronometer-luanda': 'e2-kronometer-ujarras',
    'e3-dvoboj-chamarel': 'e3-dvoboj-medeu', 'e3-dvoboj-tuzla': 'e3-dvoboj-medeu', 'e3-kronometer-medeu': 'e3-kronometer-kotor', 'e4-kronometer-harju': 'e4-kronometer-tapini',
    'e5-dirka-furka': 'e5-dirka-sacalobra', 'e5-dvoboj-chapman': 'e5-dvoboj-eljem', 'e5-dvoboj-sakhir': 'e5-dvoboj-london' };
  function zamenjane(p, P) {
    const o = Object.assign({}, p, { pokali: Object.assign({}, p.pokali) });
    for (const Z of [ZAMENJANI, ZAMENJANI_PREJ]) for (const k in Z) { const v = o.pokali[k], n = Z[k]; if (v && !cupOf(P, k) && cupOf(P, n) && !(o.pokali[n] <= v)) o.pokali[n] = v; }
    return prevedi(o);   // (the replaced ones' places to the CIRCUIT and OPEN ROADS cards at once, not only at the next load)
  }
  // the saved rounds of a cup whose tracks changed that day: those on its old tracks fall away (a track about to be deleted or gone from
  // the game, or one of STARI_POKALI), the rest goes on as long as it is the cup's order; a cup with nothing gone: the rounds as they are. A cup driven to its old end
  // (STARI_KROGI: how many rounds the cups with a replaced track had) is over, its title and reward given then: null, no championship under way
  const STARI_POKALI = { domaci: ['jezero', 'gora', 'riviera'], superstars: ['gozd', 'toskana', 'grom', 'monaco'], 'r-mali': ['kildare', 'ujarras'], 'r-dirkalni': ['hiva', 'montreal', 'london'] }, STARI_KROGI = { domaci: 3, superstars: 4, 'r-mali': 3, 'r-dirkalni': 3, 'o-africa': 8, 'o-world': 39 };
  function krogiZdaj(rounds, cup, tracks) {
    const old = STARI_POKALI[cup.id] || [], ni = (id) => !tracks.some(t => t.id === id);
    const stran = (r) => isObj(r) && typeof r.track === 'string' && !cup.tracks.includes(r.track) && (old.includes(r.track) || ni(r.track));
    if (!rounds.some(stran)) return rounds;
    if (rounds.length >= STARI_KROGI[cup.id]) return null;
    const o = rounds.filter(r => !stran(r)), i = o.findIndex((r, k) => !isObj(r) || r.track !== cup.tracks[k]);
    return i < 0 ? o : o.slice(0, i);
  }
  function cistaPot(p) {
    if (!isObj(p)) return novaPot();
    const o = novaPot();
    o.stopnja = Math.min(STOPNJE.length, Math.max(1, num(p.stopnja) || 1));
    if (isObj(p.pokali)) for (const k in p.pokali) { const v = num(p.pokali[k]); if (v >= 1) o.pokali[k] = v; }
    if (isObj(p.cilji)) for (const k in p.cilji) if (p.cilji[k]) o.cilji[k] = true;
    if (Array.isArray(p.prve)) o.prve = [...new Set(p.prve.filter(x => typeof x === 'string'))];
    if (isObj(p.km)) for (const k in p.km) { const v = Math.round(Number(p.km[k]) * 1000) / 1000; if (Number.isFinite(v) && v > 0) o.km[k] = v; }
    if (Array.isArray(p.sola)) for (let i = 0; i < SOLA.length; i++) if (SOLA_PLACE.includes(p.sola[i]) && p.sola[i] > 0) o.sola[i] = p.sola[i];
    if (p.diffIzbran) o.diffIzbran = true;
    delete o.zac; delete o.red; if (p.staro) o.staro = true; if (p.prejRed) o.prejRed = true;
    if (isObj(p.depo) && typeof p.depo.id === 'string' && Array.isArray(p.depo.mesta)) { const m = p.depo.mesta.map(num).filter(v => v >= 1); if (m.length) o.depo = { id: p.depo.id, mesta: m }; }
    if (p.zac === 1) o.zac = 1; if (p.red === 1) o.red = 1;   // (without it: an older save, zaznamuj)
    return o;
  }
  // the save (tdgp-career) to v2: a v1 career keeps every field (the garage's fromCareer / toCareer and the old tests read them) and gets the
  // path (kariera-6, option 1: its money, cars and upgrades stay, the path starts in stage 1; 'znova': a new career; 'vse': every stage open).
  // A v2 save is cleaned; anything else: null (the game starts a new career). Pure: the argument is not changed
  function migrate(c) {
    if (!isObj(c)) return null;
    if (c.v === 2) return Object.assign({}, c, { pot: zaznamuj(prevedi(cistaPot(c.pot)), c) });
    if (c.v !== 1) return null;
    if (ODLOCITVE.stare === 'znova') return null;
    const o = Object.assign({}, c, { v: 2, pot: novaPot() });
    if (ODLOCITVE.stare === 'vse') o.pot.stopnja = STOPNJE.length;
    return o;
  }
  // a save from before ZACETEK: marked once, and with anything driven yet (a cup's first round counts: c.races) its events stay open (staro)
  function zaznamuj(p, c) {
    const vozeno = Object.keys(p.pokali).length || p.prve.length || Object.keys(p.km).length || p.stopnja > 1 || c.races > 0 || c.earned > 0;
    if (p.zac !== 1) { if (vozeno) p.staro = true; p.zac = 1; }
    if (p.red !== 1) { if (vozeno) p.prejRed = true; p.red = 1; }   // (the star steps: the same once)
    const { staro, prejRed, depo, zac, red, ...o } = p;   // (one order of the fields, a save loaded again is the same text)
    return Object.assign(o, staro && { staro }, prejRed && { prejRed }, depo && { depo }, { zac, red });
  }
  // CIRCUIT and OPEN ROADS in an older save: the best place of the Atlas' single race or time trial on their track is its card's too (where the
  // card has none yet; the old events stay). Pure on the cleaned copy, the same again on a migrated save
  function prevedi(p) {
    for (const k of Object.keys(p.pokali)) {
      const m = /^e\d+-(dirka|kronometer)-(.+)$/.exec(k);
      const o = !!m && CESTA_PROGE.includes(m[2]); if (!m || !o && !KROG_PROGE.includes(m[2])) continue;   // (30. 12.: OPEN ROADS' cards the same)
      const tt = (o ? CESTA_TT : KROG_TT).includes(m[2]), id = (o ? 'o-' : 'k-') + (tt ? 'cas-' : 'dirka-') + m[2];
      if ((m[1] === 'kronometer') !== tt) continue;   // (a race to a race card, a time trial to a time trial card)
      if (!(p.pokali[id] >= 1) || p.pokali[k] < p.pokali[id]) p.pokali[id] = p.pokali[k];
    }
    return p;
  }
  // a new career's path (the game's careerNew adds it to its own fields)
  const novo = (c) => Object.assign({}, c || {}, { v: 2, pot: novaPot() });

  /* ---- unlocking (kariera-3; Atlas 22. 11.: by the stars) ---- */
  // all the stars of the career (uporabnik 1. 1. 2027: the stages open by the map's counter, every place's stars together): the path's events, CIRCUIT,
  // OPEN ROADS, the truck depot (P.depo, the game's) and SCHOOL's one, its tasks all done
  const vseZvezdice = (p, P) => P.vse.reduce((z, x) => z + zvezdice(x, p.pokali[x.id] || 0), 0) + krogZv(p, P) + krogZv(p, P, 'open') + (P.depo ? num(P.depo(p)) : 0) + solaZv(p);
  const solaZv = (p) => SOLA.every(t => num(p.sola[t.i]) >= SOLA_PRAG) ? 1 : 0;
  // the highest open stage: stage 1, then each next one at its threshold of the career's stars (P.pragovi)
  function odprta(potS, P) {
    if (ODLOCITVE.zgradba === 'odprto' || ODLOCITVE.odklep === 'nic') return STOPNJE.length;
    const p = cistaPot(potS), z = vseZvezdice(p, P), pr = P.pragovi || [];
    let s = 1;
    while (s < P.stopnje.length && z >= (pr[s] || 0)) s++;
    return Math.max(s, p.stopnja);   // (a stage once open stays open: kariera-6 'vse', or the stars of an event that left the path when tracks were added)
  }
  // an event's state: 'zaklenjen' (its stage not open; a class cup without a car of the class), 'odprt', 'osvojen' (a star at least), best:
  // the best place, zvezdice: its stars
  const vsi = (p, need) => !need || need.every(id => p.pokali[id] >= 1);
  // an event of CIRCUIT and OPEN ROADS (postavi): the cups it needs won and its stars there; what has a place stays open (to drive it again); in a career begun
  // before the star steps its old rule opens it too (x.prej; the cups then stood behind the start cup, in a still older one not: staro)
  const prejNeed = (p, x) => !!p.prejRed && !!x.prej && (x.prej.poZacetku && !!p.staro || vsi(p, x.prej.need));
  const pragS = (p, x) => prejNeed(p, x) ? Math.min(x.prag || 0, x.prej.prag) : x.prag || 0;
  const odprtRed = (p, x, z) => p.pokali[x.id] >= 1 || vsi(p, x.need) && z >= (x.prag || 0) || prejNeed(p, x) && z >= x.prej.prag;
  function stanjeS(p, x, s, cats) {
    const best = p.pokali[x.id] || 0, z = zvezdice(x, best);
    if (x.polna) return { stanje: 'zaklenjen', best, zvezdice: z };   // (only in the full edition; what was won there stays)
    if (x.krog) { const open = odprtRed(p, x, p.krogZv || 0); return { stanje: !open ? 'zaklenjen' : best >= 1 ? 'osvojen' : 'odprt', best, zvezdice: z }; }   // (CIRCUIT: open but World; a cup finished is »osvojen« even without a star)
    const open = (x.stopnja <= s || !!x.staro && (!!p.staro || best >= 1)) && (x.vrsta !== 'razred' || (cats || []).includes(x.cat));
    return { stanje: !open ? 'zaklenjen' : z >= 1 ? 'osvojen' : 'odprt', best, zvezdice: z };
  }
  const krogZv = (p, P, kat) => { const K = kat === 'open' ? P.cesta : P.krog; return K ? K.vse.reduce((a, x) => a + zvezdice(x, p.pokali[x.id] || 0), 0) : 0; };   // (CIRCUIT's stars, or OPEN ROADS': the thresholds)
  function stanje(potS, cup, P, cats) { const p = cistaPot(potS); return stanjeS(cup && cup.krog ? Object.assign({}, p, { krogZv: krogZv(p, P, cup.kat) }) : p, cup, odprta(p, P), cats); }

  /* ---- the rewards. Each function gives { career: the new career, nagrade: [{ id, name, en, amount }] }: the game pays the amounts (its
     careerPay, so the earnings and the garage's wallet follow) and saves the career. Pure ---- */
  const cupOf = (P, id) => P.vse.find(c => c.id === id) || (P.krog && P.krog.vse.find(c => c.id === id)) || (P.cesta && P.cesta.vse.find(c => c.id === id)) || null;
  // (an ice track, in no cup: the stage of its single race)
  // (a track's stage: its own cup's, else its first single race's (PRVENSTVA: a leftover), the final last)
  const stopnjaOf = (P, trackId) => { const ima = x => x.tracks.includes(trackId) && x.stopnja >= 1, c = P.pokali.find(x => ima(x) && x.vrsta !== 'finale') || (P.posamezne || []).find(ima) || P.pokali.find(ima); return c ? c.stopnja : 0; };
  // the end of an event (a cup's final standings; a single event's place; a time trial's medal: gold 1, silver 2, bronze 3, none 4): the
  // player's place. More stars than before pay the difference of the coins; the stage that opens with them its gift. Also: zvezdice { prej,
  // zdaj } and stopnja { prej, zdaj } (the menu's result screen)
  function poPokalu(car, cupId, place, P, cats) {
    const c = Object.assign({}, car), p = cistaPot(c.pot), cup = cupOf(P, cupId), out = [], was = odprta(p, P);
    c.pot = p;
    const before = p.pokali[cupId] || 0, zPrej = zvezdice(cup, before);
    if (!cup || !(Number.isInteger(place) && place >= 1)) return { career: c, nagrade: out, zvezdice: { prej: zPrej, zdaj: zPrej }, stopnja: { prej: was, zdaj: was } };   // (a place: a whole number from 1)
    if (!before || place < before) p.pokali[cupId] = place;
    const zZdaj = zvezdice(cup, p.pokali[cupId]), k = kovanci(cup, P), add = (zZdaj ? k[zZdaj - 1] : 0) - (zPrej ? k[zPrej - 1] : 0);
    if (add > 0) out.push({ id: 'pokal:' + cupId, name: cup.name + ' · ' + place + '. mesto', en: cup.en.name + ' · P' + place, amount: add });
    // the gifts from the stage the career has had (p.stopnja; an odd save, or a stage opened by the depot's or SCHOOL's star: the missing ones once, at its next event)
    const now = odprta(p, P), dano = ODLOCITVE.zgradba === 'odprto' || ODLOCITVE.odklep === 'nic' ? was : Math.min(was, p.stopnja);
    for (let s = dano + 1; s <= now; s++) { if (nagradeOf(P).stopnja[s]) out.push({ id: 'stopnja:' + s, name: 'Nova stopnja · ' + STOPNJE[s - 1].name, en: 'New stage · ' + STOPNJE[s - 1].en, amount: nagradeOf(P).stopnja[s] }); }
    p.stopnja = Math.max(p.stopnja, now);
    return { career: c, nagrade: out, zvezdice: { prej: zPrej, zdaj: zZdaj }, stopnja: { prej: dano, zdaj: now } };
  }
  // the end of any career race (a cup's round too): ev = { track: id, pos (1 = the winner; 0 = a retirement), car: the vehicle's id,
  // cat: its class (Core MODELS' cat), km: the distance driven, medal: 'gold' | 'silver' | 'bronze' (a time trial) }. The first win on a
  // track pays once (by the stage of its cup; a time trial's gold is its win: the game passes no place for a time trial, and the
  // economy's simulation pays the first wins of the time trials' cup too); the class goals count (kariera-4)
  function poDirki(car, ev, P) {
    const c = Object.assign({}, car), p = cistaPot(c.pot), out = [];
    c.pot = p;
    if (!isObj(ev)) return { career: c, nagrade: out };
    const cat = ev.cat, d = Number(ev.km);
    if (cat && Number.isFinite(d) && d > 0) { const v = Math.round(((p.km[cat] || 0) + d) * 1000) / 1000; if (Number.isFinite(v)) p.km[cat] = v; }
    if ((ev.pos === 1 || ev.medal === 'gold') && ev.track && !p.prve.includes(ev.track)) {
      const s = stopnjaOf(P, ev.track);
      if (s) { p.prve.push(ev.track); out.push({ id: 'prva:' + ev.track, name: 'Prva zmaga na progi', en: 'First win on the track', amount: nagradeOf(P).prva[s] }); }
    }
    const R = cat && P.razredi.find(r => r.cat === cat);
    if (R) for (const g of R.cilji) {
      if (p.cilji[g.id]) continue;
      const done = g.id.endsWith('-zmaga') ? ev.pos === 1 : g.id.endsWith('-medalja') ? ['gold', 'silver', 'bronze'].includes(ev.medal) : (p.km[cat] || 0) >= g.need;
      if (done) { p.cilji[g.id] = true; out.push({ id: 'cilj:' + g.id, name: R.name.replace('Pokal razreda · ', '') + ' · ' + g.name, en: R.en.name.replace('Class Cup · ', '') + ' · ' + g.en, amount: nagradeOf(P).cilj }); }
    }
    return { career: c, nagrade: out };
  }

  /* ---- the menu's view (part C): a plain object, nothing to call. cats: the classes of the cars the player owns (the game knows them) ---- */
  // napredek: the stars and the next stage's threshold (need 0: every stage open); stopnje[].pokali and .dogodki: all the stage's events in the
  // valley's order (an event: id, name, en, stopnja, vrsta, kind, tracks, km, diff, kovanci [1★, 2★, 3★], cat (a class cup), n (a duel: 1
  // rival), laps, stanje, best, zvezdice); atlas: the same stages with the stars of the path
  // CIRCUIT's view (krog): the categories, the stars (done, max, the share in %), the events in the list's order (the cups among the cards,
  // World last), each with its rounds (track, laps, km, the pit: 'obvezen' | 'brez' | 'zelja'), its state and its button: tek = { id, done } the
  // cup the game is racing (its championship: the rounds driven), else none
  function krogView(p, P, cats, tek, wx, kat) {
    const K = kat === 'open' ? P.cesta : P.krog; if (!K) return null;
    const own = cats || [], z = krogZv(p, P, kat), pz = Object.assign({}, p, { krogZv: z });
    const ev = K.red.map(id => {
      const x = K.vse.find(e => e.id === id), st = stanjeS(pz, x, 1, own), n = x.tracks.length;
      const vr = tek && tek.id === x.id && Array.isArray(tek.wx) ? tek.wx : x.vreme || (wx && wx[x.id] ? [wx[x.id]] : []);   // (the weather: the cup being raced its own, a card's once opened)
      const dirke = x.tracks.map((t, j) => ({ track: t, laps: x.krogi[j], km: x.kmKrog[j], boks: x.boks[j] ? 'obvezen' : x.brezBoksov[j] ? 'brez' : 'zelja', vreme: vr[j] || null }));
      const o = { id: x.id, name: x.name, en: x.en, kind: x.kind, vrsta: x.vrsta, tracks: x.tracks.slice(), krogi: x.krogi.slice(), dirke, km: x.km, nagrada: x.nagrada, n: x.n,
        max: Array.isArray(x.zv) ? x.zv[0] : 3, kovanci: kovanci(x, P), stanje: st.stanje, best: st.best, zvezdice: st.zvezdice };
      if (x.zv) o.zv = x.zv.slice();
      if (x.cat) o.cat = x.cat;
      if (x.polna) o.polna = true;
      else if (x.need) { o.need = x.need.slice(); o.odklep = { done: x.need.filter(i => p.pokali[i] >= 1).length, of: x.need.length }; }
      const prag = pragS(p, x), manjka = Math.max(0, prag - z), pokalov = !!o.odklep && o.odklep.done < o.odklep.of;
      if (!x.polna) o.prag = prag;
      if (st.stanje === 'zaklenjen' && !x.polna && !pokalov) o.manjka = manjka;   // (the stars still missing: the button; a cup behind other cups says those first)
      if (x.casi) o.casi = { suho: x.casi.suho.slice(), dez: x.casi.dez.slice() };
      const done = tek && tek.id === x.id && Number.isInteger(tek.done) && tek.done > 0 && tek.done < n ? tek.done : 0;
      // a cup's difficulty: no pick in the menu (17. 12.): the player's own (Nastavitve, picked once after SCHOOL), a cup on the way keeps its own (tek.diff)
      o.diff = done && Number.isInteger(tek.diff) && tek.diff >= 0 && tek.diff <= 3 ? tek.diff : x.diff;
      o.gumb = x.polna ? { tip: 'zaklenjen', text: 'SAMO V POLNI RAZLIČICI', en: 'FULL VERSION' } : st.stanje === 'zaklenjen' ? (pokalov ? { tip: 'zaklenjen', text: 'ZAKLENJENO · ' + o.odklep.done + '/' + o.odklep.of + ' pokalov', en: 'LOCKED · ' + o.odklep.done + '/' + o.odklep.of + ' cups' }
        : { tip: 'zaklenjen', prag, manjka, text: 'še ' + manjka + ' ★', en: manjka + ' ★ to go' })
        : done ? (() => { const kd = Math.round(dirke.slice(0, done).reduce((a, r) => a + r.km, 0) * 100) / 100; return Object.assign({ tip: 'nadaljuj', done, kmDone: kd, text: 'NADALJUJ · ' + kmf(kd) + ' km / ' + kmf(x.km) + ' km', en: 'CONTINUE · ' + kmEn(kd) + ' km / ' + kmEn(x.km) + ' km' }, Number.isInteger(tek.mesto) ? { tocke: tek.tocke | 0, mesto: tek.mesto } : null); })()   // (its points and place so far)
        : st.best >= 1 ? { tip: 'znova', text: 'ZNOVA · ' + kmf(x.km) + ' km', en: 'AGAIN · ' + kmEn(x.km) + ' km' } : { tip: 'start', text: 'START · ' + kmf(x.km) + ' km', en: 'START · ' + kmEn(x.km) + ' km' };
      return o;
    });
    return { kat: kat === 'open' ? 'open' : 'circuit', kategorije: P.krog.kategorije.map(k => ({ id: k.id, name: k.name, on: k.on, proge: k.tracks.length })), tezavnosti: KROG_TEZAVNOSTI.map(t => Object.assign({}, t)), zvezdice: { done: z, max: K.max, procent: K.max ? Math.round(100 * z / K.max) : 0 },
      pokali: ev.filter(e => e.zv).length, proge: K.proge ? K.proge.length : K.kartice.length, dirk: ev.filter(e => e.zv).reduce((a, e) => a + e.tracks.length, 0), dogodki: ev };
  }
  function view(car, P, cats, tek, wx) {
    const c = isObj(car) ? car : {}, p = cistaPot(c.pot), s = odprta(p, P), own = cats || [];
    const cup = (x) => { const o = Object.assign({ id: x.id, name: x.name, en: x.en, stopnja: x.stopnja, vrsta: x.vrsta, kind: kindOf(x), tracks: x.tracks.slice(), km: x.km, diff: x.diff, kovanci: kovanci(x, P) },
      stanjeS(p, x, s, own)); if (x.polna) o.polna = true; if (x.cat) o.cat = x.cat; if (x.n) o.n = x.n; if (x.laps) o.laps = x.laps; if (x.krogi) o.krogi = Object.assign({}, x.krogi); return o; };
    const z = vseZvezdice(p, P), pr = P.pragovi || [];
    const stopnje = P.stopnje.map(st => {
      const ev = (st.dogodki || st.pokali).map(id => cup(cupOf(P, id)));
      return { n: st.n, name: st.name, en: st.en, odprta: st.n <= s, prag: pr[st.n - 1] || 0, zvezdice: ev.reduce((a, e) => a + e.zvezdice, 0), max: ev.length * 3, pokali: ev, dogodki: ev };
    });
    return {
      on: !!c.on, money: num(c.money), stopnja: s, stopenj: P.stopnje.length,
      napredek: { done: z, need: s >= P.stopnje.length ? 0 : pr[s] || 0 },
      stopnje,
      razredi: P.razredi.map(r => Object.assign(cup(r), { cat: r.cat, cilji: r.cilji.map(g => ({ id: g.id, name: g.name, en: g.en, need: g.need,
        done: !!p.cilji[g.id], progress: g.id.endsWith('-km') ? Math.min(g.need, Math.floor(p.km[r.cat] || 0)) : p.cilji[g.id] ? 1 : 0 })) })),
      prve: p.prve.length,
      atlas: { stopnje, zvezdice: z, max: P.max || 0, pragovi: pr.slice(), avti: (c.cars || []).length },
      krog: krogView(p, P, own, tek, wx),
      cesta: krogView(p, P, own, tek, wx, 'open'),
      sola: solaView(p),
    };
  }

  // the map's counter: every star of the career, the sum of the map's places (RALLY, STREET RACE, CIRCUIT, OPEN ROADS, TRUCK DEPOT, SCHOOL's one).
  // v: view(); mesta: the depot's (KarieraMesta.depoView); viden(e): is a stage's event on the map: one that is not counts only what was won in it, so
  // the counter can be filled. Its stars are the ones the stages open by (vseZvezdice)
  function stevec(v, depo, viden) {
    let z = 0, max = 0; const add = (a, b) => { z += a || 0; max += b || 0; };
    for (const s of v.stopnje) for (const e of s.dogodki) add(e.zvezdice, !viden || viden(e) ? 3 : e.zvezdice);
    for (const k of [v.krog, v.cesta]) if (k) add(k.zvezdice.done, k.zvezdice.max);
    if (depo) add(depo.zvezdice, depo.max);
    if (v.sola) add(v.sola.zvezdice === v.sola.max ? 1 : 0, 1);   // (solaZv)
    return { zvezdice: z, max };
  }

  const api = { stevec, BREZPLACNO, vProsti, ZACETNE, ZACETEK, brezplacen, ODLOCITVE, STOPNJE, MEJE, DOLGA, KROGI, KROGI_KM, krogov, NAJVEC, PRVENSTVA, LEGENDE, FINALE_N, ODKLEP, RAZRED_N, RAZRED_KM, NAGRADE, AVTO_STOPNJE,
    VELIKOST, PRAG, ZVEZDICE, DIRK_REF, RAZRED_RED, VRSTE_POS, KATEGORIJE, KROG_POKALI, KROG_PROGE, KROG_TT, KROG_ZV, KROG_ZVW, KROG_REZERVOAR, KROG_CAS, lestvica, casi, KROG_VOZNIKOV, KROG_HITROST, KROG_PRAGOVI, KROG_TEZAVNOSTI, KROG_KROGI, SOLA, SOLA_PRAG, SOLA_ODKLEP, solaView, solaZapis, dogodekDiff, diffIzbran, pokalKrogi, CESTA_CELINE, CESTA_POKALI, CESTA_PROGE, CESTA_TT, CESTA_PRAGOVI, krogAI, vreme, kmf, prevedi, prava, vrsta, km, celina, stopnjaProge, pot, novo, novaPot, migrate, ZAMENJANI, ZAMENJANI_PREJ, zamenjane, krogiZdaj, odprta, stanje, zvezdice, kovanci,
    poPokalu, poDogodku: poPokalu, poDirki, view };
  if (typeof window !== 'undefined') window.Kariera = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
