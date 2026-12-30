/* =========================================================================
   GAME — state machine, menus, HUD, main loop
   ========================================================================= */
(function () {
  'use strict';
  const { clamp } = Core;
  const $ = (id) => document.getElementById(id);
  const tr = Lang.tr;   // (the words in the chosen language, js/lang.js: tr('Proga: {0}', name))
  // the saved game kept safe (js/shramba.js): every save of the progress goes through Shramba.keep, which makes room when the storage is
  // full by dropping ghosts (never the progress itself); the player is told once a visit
  let shrTold = false;
  Shramba.set({ phys: () => physOf(), onFreed: (n) => { if (shrTold) return; shrTold = true; const f = n % 100;
    toast(tr(f === 1 ? 'Shramba je bila polna: da se napredek shrani, je bil izbrisan {0} duh.' : f === 2 ? 'Shramba je bila polna: da se napredek shrani, sta bila izbrisana {0} duhova.'
      : f === 3 || f === 4 ? 'Shramba je bila polna: da se napredek shrani, so bili izbrisani {0} duhovi.' : 'Shramba je bila polna: da se napredek shrani, je bilo izbrisanih {0} duhov.', n), 5200); } });
  const STEP = 1 / 120;
  const LAPS = 3, NUM_AI = 21, CH_AI = 19, PLAYER_GRID = 999, RIV_MAX = 100;   // (RIV_MAX: the most rivals the menu's Opponents offers; a track whose start or finish takes fewer: def.maxRivals)   // (NUM_AI: a Circuit race's rivals, 22 cars, the career's too; CH_AI: a championship round's, 20 cars; PLAYER_GRID: without qualifying the player starts at the back of the grid: Core.Race puts the player at min(the field, it), the last slot of any field, the Nordschleife's 100 too)
  const PLAYER_COLORS = [0xd81f2a, 0xf5f5f0, 0x1c5fd6, 0xf2c230, 0x5c6168, 0x2fa84f, 0xff7a1a, 0x8e3bd6,
    0xb8bcc2, 0x7d8288, 0x4a78b5, 0xa83248, 0x1fb5b0, 0xf06aa8, 0xa6d62b, 0xb07a3c,   // (these eight: docs/novosti-e.md Novost 1, V3; an older phone draws an index it does not know as the first, as ever; index 4 was black 0x1a1a1f)
    0x8fa9c4, 0xc9cdd2, 0xa0a5ab];   // (steel, silver, grey: offered instead of graphite, silver and grey at 4, 8, 9, which stay for the players who have them (user 23. 12. 2026, barve-avtov-1622 = B): a stored index never changes its colour, a new one goes to the end)
  // the colours offered (indices), none dark (tests/barve-avtov.test.js); colOffer: with the car's own one, k, when it is no longer offered
  const COLOR_OFFER = [0, 1, 2, 3, 16, 5, 6, 7, 17, 18, 10, 11, 12, 13, 14, 15], colOffer = (k) => k == null || k < 0 || COLOR_OFFER.includes(k) ? COLOR_OFFER : COLOR_OFFER.concat(k);
  const OLD_BLACK = 0x1a1a1f, colFix = (c) => typeof c !== 'number' ? PLAYER_COLORS[0] : c === OLD_BLACK ? PLAYER_COLORS[4] : c;   // (a ghost file or a friend's challenge from before: its old black as graphite)
  const DRIVE_TXT = { FR: 'Zadnji pogon', AWD: 'Štirikolesni pogon', FF: 'Prednji pogon', MR: 'Motor na sredini', RR: 'Motor zadaj' };
  const DRIVE_TAG = { FR: 'FR', AWD: '4WD', FF: 'FF', MR: 'MR', RR: 'RR' };
  const CTRL_HELP = {
    buttons: 'Levi palec: levo in desno, desni: plin in zavora. Drift: drži smer v ovinek – avto se zavrti postrani in ga zagon nese skozi ovinek, velik kot močno zavira. Ko spustiš, se poravna, protismer ga hitro ujame, plin ga vleče ven iz ovinka.',
    wheel: 'Primi volan spodaj levo in ga vrti kot pravi volan – bolj ko ga zavrtiš, bolj avto drifta. Ko ga spustiš, se sam poravna. Desno sta plin in zavora.',
    tilt: 'Telefon drži kot volan in ga nagibaj levo ali desno – močnejši nagib pomeni večji drift. Leva polovica zaslona je zavora, desna plin.'
  };
  const CTRL_HELP_CS = 'Levi palec: levo in desno, desni: plin in zavora. Drži smer – avto sam zadrsa z nosom v ovinek in se na izhodu sam poravna; zavora v ovinku ga zavrti.';
  const CTRL_NAME = { buttons: 'Tipke', wheel: 'Volan', tilt: 'Nagib' };
  const CAR_DESC = { kaze: 'Rad obrne rep, rojen za drift.', vortex: 'Veliko oprijema, stabilen tudi na robu.', pico: 'Lahek in okreten, rad podvija.', strega: 'Oster in živahen, hitro zavrti.', rally: 'Relijski dirkač iz 80-ih, ogromno moči, rojen za drift.', formula: 'Odprta kolesa in krila, ki ga pri hitrosti pritisnejo ob cesto. Zavira izjemno, na travi in makadamu pa drsi. Z njim dirkaš proti samim formulam.',
    lm: 'Prototip za 24-urne vzdržljivostne dirke: zaprta kabina, veliko zadnje krilo. Na ravninah najhitrejši avto v igri, v hitrih ovinkih ga krila držijo ob cesti. Z njim dirkaš proti samim prototipom.',
    muscle: 'Ameriški »muscle car« iz 70-ih z velikim V8. Na ravnini ga je težko ujeti, v ovinkih pa rad obrne rep: kralj drifta.',
    ev: 'Električni hiperšportnik s štirimi motorji: najhitrejši pospešek med cestnimi avti in skoraj brez zvoka, a težek.',
    truck: 'Terenski dirkalni tovornjak z velikimi kolesi. Na asfaltu počasen, na makadamu in travi pa ima največ oprijema in najhitreje pospeši; po skokih mehko pristane.' };

  /* ---------------- NEUPORABNO: what does not go into version 1.0 (CLAUDE.md, »Pred izidom: NEUPORABNO«; the user's decisions of 9. 11. 2026) ----------------
     The menu's NEUPORABNO button (js/menu.js) keeps it: the test tracks (def.test) and the ones awaiting the user's choice (def.pending, one of
     them stays), the two cups made of test tracks alone, the missions and the new map. Elsewhere the game shows the real tracks only: a new
     player's track, the championships, the leaderboard, the host's tracks online, the achievements. The frozen tracks that are kept count as real
     ones there, the ones about to be deleted (Giza, Harju) as hidden: MENU.stanje, js/menu-data.js; the championships go by the flags alone (champHid) */
  function nuTrack(d) { return !!d && !!(window.MENU && MENU.stanje ? MENU.stanje(d) : d.test || d.pending) || !!d && !!d.hidden; }   // (hidden: Šola vožnje's drive, js/sola.js, in Core.TRACKS only while driven)
  // a new player's track, named (FIRST), so a track made longer or shorter does not change it. Only if it is hidden or gone: the first real
  // track of the menu's list in the game's own mode, Circuit race (DEF.mode; the real ones from the shortest to the longest: MENU.lens,
  // tools/menu-lens.js; equal lengths by id): a rally stage, a time trial only (Harju), is not in that list
  const FIRST = 'chapman';
  function firstTrackId() {
    const L = (window.MENU && MENU.lens) || {}, ds = Core.TRACKS.filter(d => !d.variantOf && !nuTrack(d));
    const inRace = ds.filter(d => (d.modes || [d.timeTrial ? 'tt' : 'race']).indexOf('race') >= 0), list = inRace.length ? inRace : ds;   // (modesOf below, without the novelties)
    if (list.some(d => d.id === FIRST)) return FIRST;
    list.sort((a, b) => ((L[a.id] || 0) - (L[b.id] || 0)) || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
    return (list[0] || Core.TRACKS[0]).id;
  }

  /* ---------------- settings ---------------- */
  const phoneSh = typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches;   // (a phone or a tablet: the cheaper shadows, shadowLite)
  const lowEnd = (navigator.hardwareConcurrency && navigator.hardwareConcurrency <= 4) || (navigator.deviceMemory && navigator.deviceMemory <= 3);
  const DEF = { phys: 'cs', slide: 0, teza: 0, control: 'buttons', camera: 'chase', zoom: 1.4, assist: 2, difficulty: 1, autoGas: 0, autoBrake: 0, notes: 1, quality: lowEnd ? 'normal' : 'high', detail: 'auto', shadows: 1, sound: 1, vibrate: 2, camShake: 0, camLand: 0, camKerb: 0, camMis: 0, tiltSens: 22, tiltInvert: 0, car: 0, color: 0, track: firstTrackId(), comm: 1, codrv: 1, damage: 1, weather: 'dry', season: 'summer', tod: 'day', mode: 'race', ghost: 1, quali: 0, cmp: 'auto', pitCmp: 'auto', name: 'Igralec', lang: 'sl', saver: 'off', amb: 1, tower: 1, length: 'short', fuel: 0, faults: 1, slip: 1, radio: 1, engV: 1, hlv: 1, line: 0, intro: 0, music: 1, menuCam: 1, rivals: -1, carLow: 0, carDet: typeof matchMedia === 'function' && matchMedia('(pointer: coarse)').matches ? 'normal' : 'high', lastTrack: '', dmgDet: 1, xBody: 0, xPaint: 0, xRoll: 0, xBump: 0, xAi: 0, xParts: 0, xDrag: 0, xDust: 0, xShake: 0, crV: 5, debris: 1, wheelOver: 1, pullAll: 1, crTf: 0, tAiSpr: 0, tAiFol: 0, tAiPush: 0, tAiSide: 0, tAiKerb: 0, crPm: 0, crE: 0, crMu: 0, crYaw: 0, crGl: 0, crSl: 0, crFx: 0, zbIzz: 1, zbSpomin: 1, zbGold: 0, zbDrag: 0 };   // (carDet: Detajli avtov, the cars' small details (Visoki on a computer, Normalni on a phone) and Razbijanje · nov način's dense bodies: Normalni the player's only, Visoki every car's)
  let S = Object.assign({}, DEF), carIn = false;   // (carIn: the stored settings have a car index of their own; the car's migration below)
  let records = {};
  // Prvič na cesti (the first start): a browser that has never kept the game's settings (read before anything below writes them), nor
  // the garage's profile (apex-garage, garaza.html), nor seen it (tdgp-prvi); or one where it was shown and left unfinished (tdgp-prvi
  // '0': the game closed on it); '1': skipped or the first race driven. The races and the address: at the boot (prviCan)
  const prviFresh = (() => { try { const v = localStorage.getItem('tdgp-prvi'); return v === '0' || (v == null && !localStorage.getItem('tdgp-settings') && !localStorage.getItem('apex-garage')); } catch (_) { return false; } })();
  try { const j = JSON.parse(localStorage.getItem('tdgp-settings') || 'null'); if (j) { S = Object.assign(S, j); carIn = Number.isInteger(j.car); } } catch (_) { }
  if (S.pkFly == null) S.pkFly = 1;
  if (S.track === 'pikesg') S.pkRoad = 'pikesg'; else if (S.pkRoad !== 'pikesg') S.pkRoad = 'pikes';   // (Pikes Peak: the road chosen on its card, asphalt or the historic gravel)   // (Pikes Peak: the course flyover before a fresh start, on unless switched off in Nastavitve)
  // one-time move to the new recommended defaults (chase camera, far view, high drift assist) for existing players
  try { if (!localStorage.getItem('tdgp-defaults-v2')) { S.camera = 'chase'; S.zoom = 1.4; S.assist = 2; localStorage.setItem('tdgp-defaults-v2', '1'); localStorage.setItem('tdgp-settings', JSON.stringify(S)); } } catch (_) { }
  // one-time move to the farther view (Blizu 1.1, Srednje 1.4, Daleč 1.7: the bird's-eye cameras were too close): everybody starts on Srednje
  try { if (!localStorage.getItem('tdgp-defaults-v3')) { S.zoom = 1.4; localStorage.setItem('tdgp-defaults-v3', '1'); localStorage.setItem('tdgp-settings', JSON.stringify(S)); } } catch (_) { }
  // one-time move to qualifying off (it was on by default, so nearly everybody has it on without having chosen it): from now on the
  // choice on the race weekend's calendar (js/menu.js) is remembered
  try { if (!localStorage.getItem('tdgp-defaults-v4')) { S.quali = 0; localStorage.setItem('tdgp-defaults-v4', '1'); localStorage.setItem('tdgp-settings', JSON.stringify(S)); } } catch (_) { }
  // one-time move to car damage Samo videz (it was Vklop by default) and the timing tower at the top (Časovna tabela: 0 Izklop, 1 Zgoraj,
  // 2 Ob zemljevidu, the old tower under the map; a tower that was on: at the top now)
  try { if (!localStorage.getItem('tdgp-defaults-v5')) { S.damage = 1; localStorage.setItem('tdgp-defaults-v5', '1'); localStorage.setItem('tdgp-settings', JSON.stringify(S)); } } catch (_) { }
  // one-time move to the realistic choices (the user's, 10. 11. 2026: buttons for the options, the most realistic one the default): Trki
  // Realistično (it was Simulacija; whoever had picked another version gets it too, the older ones stay in Preizkus), Odpadli deli Vklop.
  // Poškodbe stay as chosen (Samo videz by default since v5)
  try { if (!localStorage.getItem('tdgp-defaults-v6')) { S.crV = 5; S.debris = 1; localStorage.setItem('tdgp-defaults-v6', '1'); localStorage.setItem('tdgp-settings', JSON.stringify(S)); } } catch (_) { }
  try { if (!localStorage.getItem('tdgp-defaults-v7')) { S.dmgDet = 1; for (const k of ['xBody', 'xPaint', 'xRoll', 'xBump', 'xAi', 'xParts', 'xDrag', 'xDust', 'xShake']) S[k] = 0; localStorage.setItem('tdgp-defaults-v7', '1'); localStorage.setItem('tdgp-settings', JSON.stringify(S)); } } catch (_) { }   // (Podrobnosti poškodb: Podrobne, paket P1: Razbijanje's look on by default; the test build's Preizkus rows for Razbijanje (xRoll, xBump, xAi … feed xPhys and the core's crash physics) go back to the shipped 0, so the knock is the default, not a value left from testing)
  // one-time move to the short race (Dolžina dirke: Kratka, the default from 24. 12. 2026 on, by the user's decision; it was Običajna, so nearly
  // everybody has it without having chosen it); a length picked later stays
  try { if (!localStorage.getItem('tdgp-defaults-v8')) { S.length = 'short'; localStorage.setItem('tdgp-defaults-v8', '1'); localStorage.setItem('tdgp-settings', JSON.stringify(S)); } } catch (_) { }
  // (Fizika vožnje: Klasična is the default again, by the user's decision of 25. 12. 2026; the one-time move to Nova (tdgp-defaults-v9) is gone,
  // a stored physics stays as it is)
  // one-time move to Odpadlo kolo Konec dirke (the realistic choice and the default: a wheel off ends the race). The row came after v6 was
  // used (v6 moved Trki and Odpadli deli only), so it has a token of its own; v7 is Podrobnosti poškodb's, v8 the short race's (v9 was the Nova physics', gone)
  try { if (!localStorage.getItem('tdgp-defaults-v10')) { S.wheelOver = 1; localStorage.setItem('tdgp-defaults-v10', '1'); localStorage.setItem('tdgp-settings', JSON.stringify(S)); } } catch (_) { }
  if (![0, 1, 2].includes(+S.tower)) S.tower = 1;
  // one camera, behind the car, on a phone held either way (the isometric, kino and cockpit cameras are gone): an old setting moves to it
  S.camera = 'chase';
  Shramba.brezZime(Core.TRACKS);   // (the winter records of the tracks without winter: gone for good, js/shramba.js)
  try { records = JSON.parse(localStorage.getItem('tdgp-records') || '{}') || {}; } catch (_) { records = {}; }
  // player name: printable, single spaces, max 16 characters; always escaped when rendered
  const cleanName = (v) => typeof v === 'string' || typeof v === 'number' ? String(v).replace(/[\u0000-\u001f\u007f-\u009f\u2028\u2029]/g, '').replace(/\s+/g, ' ').trim().slice(0, 16) : '';
  const esc = (v) => String(v).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
  for (const k in DEF) if (S[k] == null || typeof S[k] === 'object') S[k] = DEF[k];   // hand-edited storage: a setting is always a plain value
  // Preizkus: tekmeci in trki (Nastavitve): the levels of each row, 0 = Privzeto (the rivals: as the driving physics has it; the knocks: as the chosen
  // version of Trki med avti has it: nothing changes); the numbers go to Core.setTest (the knocks' rows as cPm, cE, cMu, cYaw, cGl, cSl, cFx)
  const TEST_LV = { tAiSpr: [null, 1, 0.6, 0.3], tAiFol: [null, -1, 0.5, 1.5, 3], tAiPush: [null, 0, 0.02, 0.04], tAiSide: [null, 0.6, 0.35, 0.15], tAiKerb: [null, 0, 1.2, 2.2], crPm: [null, 1, 1.5, 2], crE: [null, 0, 0.5, 1.6], crMu: [null, 0, 0.15, 0.35, 0.6], crYaw: [null, 0.4, 0.7, 1, 2], crGl: [null, 0, 0.5, 1.6], crSl: [null, 0.6, 1, 1.6], crFx: [null, 1, 0] };
  const CR_ROWS = ['crPm', 'crE', 'crMu', 'crYaw', 'crGl', 'crSl', 'crFx'], CR_OLD = 4, CR_REAL = 5;   // (Preizkus: Trki med avti, the rows over the version's numbers; crV 4 is Stara, the old knock, which has none of them; crV 5 Realistična, the game's default (Nastavitve »Trki: Realistično«): the versions' knock, the rows over it as over the others)
  for (const k in TEST_LV) S[k] = Number.isInteger(+S[k]) && +S[k] >= 0 && +S[k] < TEST_LV[k].length ? +S[k] : 0;
  S.crV = Number.isInteger(+S.crV) && +S.crV >= 0 && +S.crV <= CR_REAL ? +S.crV : CR_REAL;   // (Trki, the version of the knocks: 5 Realistična (the default: Nastavitve »Trki: Realistično«), 0 Simulacija (»Kot zdaj«: the default before Realistična, and the core's own, KV_DEF: online and the tests), the older ones in Preizkus: 1 Arkadna, 2 Mehka, 3 Kaskaderska, 4 Stara; the stored numbers keep their meaning; Core TX.cv = crV + 1)
  S.debris = +S.debris === 0 ? 0 : 1; S.wheelOver = +S.wheelOver === 0 ? 0 : 1; S.pullAll = +S.pullAll === 0 ? 0 : 1;   // (Vleka krmila po trku: 1 Vsi avti, 0 Samo moj avto: Core TX.pull 0; Odpadli deli: 1 Vklop, 0 Izklop: Core TX.deb; Odpadlo kolo: 1 Konec dirke (the wheel rule, WHEEL_RULE), 0 Dirka teče naprej)
  S.crTf = [1, 2].includes(+S.crTf) ? +S.crTf : 0;   // (Trk s prometom, Realistična only: 0 Po masah (the default: Core TX.tf null), 1 Tovornjak izbit od 120 km/h, 2 Stari dotik: Core TX.tf)
  for (const k of ['crNB', 'tCrStyle', 'tCrMass', 'tCrE', 'tCrMu', 'tCrYaw', 'tCrBox', 'tCrScrub', 'tCrFx']) delete S[k];   // (the knocks' rows before the versions: gone, not kept in the settings)
  if (S.slide !== 1) S.slide = 0;   // (the new physics' style, Nastavitve → Slog nove fizike: 1 Drseč, the player's car only: Car.nvSl)
  if (S.phys !== 'nova') S.phys = 'cs';   // two driving physics (Nastavitve → Fizika vožnje): 'cs' the classic kinematic drift, 'nova' the new one (Car.stepNova); the old 'rally' and 'arcade' were removed, their saves get cs
  S.teza = S.teza === 1 || S.teza === 2 || S.teza === 3 ? S.teza : 0;   // (Nastavitve → Teža vozil: 0 Običajna, the cars as they are; 1 +15 %, 2 +30 %, 3 +50 % of the mass: Core TEZA, every car of a race, O-7-22)
  const physOf = () => S.phys === 'nova' ? 'nova' : 'cs';
  if (!['dry', 'rain', 'random', 'change', 'storm'].includes(S.weather)) S.weather = 'dry';
  for (const k of ['cmp', 'pitCmp']) if (!['auto', 'S', 'M', 'H'].includes(S[k])) S[k] = 'auto';   // (the slicks: for the start, for a pit stop)
  if (!['summer', 'autumn', 'winter'].includes(S.season)) S.season = 'summer';
  // Sever v snegu (docs/dez-sneg.md, »Privzeta zima na severu«): a track of the north (its def.defSeason 'winter': Harju, Silkeborg, Kågeröd,
  // Koli) opens in winter, its look and its grip. S.season stays the season of the track at hand (the menu's, or the one a race is on): the
  // season the player picked on a track of the north is kept for that track (S.seaN[id]: summer again), the one picked anywhere else is
  // S.seaOwn (every other track's, as before). seaSync(id): S.season for that track (true: it changed)
  const SEAS = ['summer', 'autumn', 'winter'];
  if (!SEAS.includes(S.seaOwn)) S.seaOwn = S.season;   // (a save from before: its season is every other track's)
  if (!S.seaN || typeof S.seaN !== 'object' || Array.isArray(S.seaN)) S.seaN = {};
  let seaOff = false; try { seaOff = localStorage.getItem('tdgp-nosever') === '1'; } catch (_) { }   // (tests/browser/lib.mjs: the tests were written for one season on every track; opts.sever: as the game)
  const seaDef = (id) => { const d = seaOff ? null : Core.TRACKS.find(x => x.id === id); return d && SEAS.includes(d.defSeason) ? d.defSeason : null; };
  const seaOf = (id) => { const n = seaDef(id); return n ? (SEAS.includes(S.seaN[id]) ? S.seaN[id] : n) : S.seaOwn === 'winter' && (Core.TRACKS.find(x => x.id === id) || {}).noWinter ? 'summer' : S.seaOwn; };   // (def.noWinter: the winter picked elsewhere is the summer there, S.seaOwn stays for the others)
  let seaTrk = null;   // (the menu's track S.season was last set for: save() follows S.track)
  function seaSync(id) { const s = seaOf(id); if (s === S.season) return false; S.season = s; return true; }
  function seaKeep(id) { if (seaDef(id)) S.seaN[id] = S.season; else S.seaOwn = S.season; }   // (the season just picked: kept for the track, or for all the others)
  if (!['day', 'dusk', 'night', 'dawn'].includes(S.tod)) S.tod = 'day';
  if (!['race', 'tt', 'traffic', 'police', 'elim', 'lov', 'endless', 'drag'].includes(S.mode)) S.mode = 'race';   // (Vršič: the race against the rivals, the time trial, the duel in the traffic, the run from the police)
  S.difficulty = Number.isFinite(+S.difficulty) ? clamp(Math.round(+S.difficulty), 0, 3) : DEF.difficulty;   // (lahka, srednja, težka, super težka: all four in a race and the police chase; super težka a race of its own since 9. 11. 2026, before as težka)
  // Oddaljenost (Nastavitve: Blizu 1.1, Srednje 1.4, Daleč 1.7) read back never nearer than Blizu nor farther than Daleč: Super blizu (0.8,
  // on the preview of PR #650 for a day and gone again, the user 11. 11. 2026: »preblizu«) and anything nearer is Blizu, so it does not stay
  // on without a button of its own; no number at all: Srednje, the default (never NaN). Changed, it is saved at once: the preview shares the
  // storage with the game on main, which then finds Blizu too. A distance between the steps stays (1.2: the tests' own and the load
  // measurements', tests/golden/perf.json)
  { const z = Number.isFinite(+S.zoom) ? clamp(+S.zoom, 1.1, 1.7) : DEF.zoom;
    if (z !== S.zoom) { S.zoom = z; try { localStorage.setItem('tdgp-settings', JSON.stringify(S)); } catch (_) { } } }
  if (S.lang !== 'en') S.lang = 'sl';
  S.intro = [0, 1, 2].includes(+S.intro) ? +S.intro : 0; S.music = +S.music === 0 ? 0 : 1; S.menuCam = [1, 2, 3, 4].includes(+S.menuCam) ? +S.menuCam : 1; delete S.mapV;   // (the race intro: Full, Short, Off; the music before the race; the camera of the menu's track step: 1 the map (the default), 2 the flyover, 3 the corner, 4 the friends' times (Lestvica prijateljev); mapV, its two versions before the three cameras, is gone)
  S.rivals = Number.isInteger(+S.rivals) && +S.rivals >= 0 && +S.rivals <= RIV_MAX ? +S.rivals : -1;   // (the menu's Opponents: 0..RIV_MAX rivals in a race, -1 the track's own field: see rivSet)
  // the menu (js/menu.js: the main menu and the single race, in a shadow root) replaces the title and track screens; ?menu=old (or tdgp-menu=old in the
  // storage, which the automated tests of the old screens set) keeps the old ones, and so does a game opened from a file (it fetches its style and data)
  let menuOn = !!window.Menu && location.protocol !== 'file:' && !/[?&]menu=old\b/.test(location.search) && (() => { try { return localStorage.getItem('tdgp-menu') !== 'old'; } catch (_) { return true; } })();
  // once, on the menu (the players' one): a hidden track kept as the game's (most often Jezero, the built-in first choice until 9. 11. 2026) becomes
  // the first real track, so the title's scene and its Single race show a real one; a track chosen later behind NEUPORABNO stays the choice
  // (tdgp-nu1: done once). A track about to be deleted (Giza, Harju: MENU.izbris, js/menu-data.js) is replaced at every start, the key set or
  // not: the online room and the leaderboard would open on it
  try { if (menuOn) { const once = !localStorage.getItem('tdgp-nu1'), gone = ((window.MENU && MENU.izbris) || []).includes(S.track);
    if (gone || once && nuTrack(Core.TRACKS.find(d => d.id === S.track))) { S.track = firstTrackId(); localStorage.setItem('tdgp-settings', JSON.stringify(S)); }
    if (once) localStorage.setItem('tdgp-nu1', '1'); } } catch (_) { }
  if (!['off', 'auto', 'on'].includes(S.saver)) S.saver = 'off';
  S.amb = [0, 0.5, 1, 2].includes(+S.amb) ? +S.amb : 1;   // (Zvoki okolja, × their loudness: 0 Izklop, 0.5 Tiho, 1 Normalno (the default), 2 Glasno; js/sfx-okolje.js)
  if (!['low', 'med', 'high', 'auto'].includes(S.detail)) S.detail = 'auto';
  if (!['normal', 'high'].includes(S.carDet)) S.carDet = DEF.carDet;   // (Detajli avtov: Normalni / Visoki)   // adaptive graphics detail (LOD) level, see detailTier()
  if (!['short', 'normal', 'long', 'endurance'].includes(S.length)) S.length = DEF.length;
  Lang.set(S.lang); if (S.lang !== 'sl') Lang.apply(document.body);   // (the page in the chosen language before anything is drawn)
  S.name = cleanName(S.name) || tr(DEF.name);
  // upgrades per car: S.upg[modelId] = {motor, gume, zavore, aero} 0..3 (own objects, never shared; old saves have none)
  const UPG_IDS = Core.UPG.map(u => u.id);
  const upgNorm = (o) => { const r = {}; for (const k of UPG_IDS) { const v = o && typeof o[k] === 'number' ? o[k] : 0; r[k] = v >= 0 && v <= 3 ? Math.floor(v) : 0; } return r; };
  // a stored car id as this build has it: a retired model's becomes its heir's (Core.heirOf: the vehicle that took its place); an unknown one stays
  const heirId = (id) => { const M = Core.MODELS.find(m => m.id === id); return M ? Core.heirOf(M).id : id; };
  const upgBest = (a, b) => { if (!a) return b; const r = {}; for (const k of UPG_IDS) r[k] = Math.max(a[k], b[k]); return r; };   // (two sets for one car: the better level of each part)
  { const u = {}; if (S.upg && typeof S.upg === 'object') for (const m of Core.MODELS) if (S.upg[m.id]) { const id = Core.heirOf(m).id; u[id] = upgBest(u[id], upgNorm(S.upg[m.id])); } S.upg = u; }   // (a retired model's: its heir's)
  // records: plain objects all the way down; circuits keep bestLap, bestRace, bestPos
  const isObj = (o) => !!o && typeof o === 'object' && !Array.isArray(o), posNum = (v) => typeof v === 'number' && isFinite(v) && v > 0;
  if (!isObj(records)) records = {};
  if (!isObj(records.tracks)) { records.tracks = {}; if (records.bestLap) records.tracks.jezero = { bestLap: records.bestLap, bestRace: records.bestRace, bestPos: records.bestPos }; }
  // records are kept under id@cs and id@nova, each physics its own (the plain track id holds the times of the removed arcade and rally physics, no longer shown)
  // (def.recId: a track re-made so that its old times no longer compare keeps new records apart.) A time trial in the rain keeps its own records
  // and ghost (id-wet): the weather of the race on it, before a race the weather setting (the wet ones only with 'rain'). A track with
  // more ways to drive it (def.modes: Vršič) keeps the records of each apart from the race's (id-tt, id-tt-wet, id-traffic, id-police); a time
  // trial that can also be raced (def.timeTrial with def.modes: Pikes Peak) keeps the time trial's under its own key, as before, the race's apart (id-race)
  const wetRec = (d) => isTT(d) && (race && race.track.def.id === d.id ? !!race.rain : S.weather === 'rain' || S.weather === 'storm');
  // a time trial in winter keeps its own too (id-winter, in the snow id-winter-wet): the season of the race on it (a challenge's its own), before a race the season setting
  // (def.noWinter, no winter on that track: a winter chosen elsewhere counts as the summer there, also before the track is loaded and seasonGuard sets it aside)
  const seaHere = (d) => S.season === 'winter' && d && d.noWinter ? 'summer' : S.season;
  const winRec = (d) => isTT(d) && (race && race.track.def.id === d.id ? !!(race.opts && race.opts.winter) : seaHere(d) === 'winter');
  // (the endless drive, js/neskoncna.js: its records by the level too, id-endless-1: the race's own while it is on, else the setting)
  const recKey = (id) => { const d = Core.TRACKS.find(x => x.id === id), m = modeOf(d), r = ((d && d.recId) || id) + (d && (d.modes || /^(elim|lov|endless|drag|tt|traffic)$/.test(m)) && m !== (d.timeTrial ? 'tt' : 'race') ? '-' + m + (m === 'tt' && lapTT(d) && lapsOf(d) !== (d.laps || LAPS) ? '_' + lapsOf(d) : '') : '') + (m === 'endless' ? '-' + (race && race.en && race.track.def.id === id ? race.en.lv : S.difficulty) + '-r2' : '') + (winRec(d) ? '-winter' : '') + (wetRec(d) ? '-wet' : ''); return r + '@' + (d ? medPhys(d) : physOf()); };   // (the physics of the race on it, as its rain: Fizika vožnje changed in the pause menu holds from the next race on)
  const rec = (id) => { const k = recKey(id); return records.tracks[k] || (records.tracks[k] = {}); };
  // time-trial records: bestTime, bestSplits [cp1..cpN, finish], board = top 10 [{name, car, carId, time, splits, date, upg}] (drop anything malformed, rebuild the rest from known fields)
  const splitsOf = (a) => a.slice(0, 40).map(v => posNum(v) ? v : NaN);
  // (a run in a retired model: the vehicle that took its place, its id and its name)
  const boardCar = (o) => { const M = Core.MODELS.find(m => m.id === o.carId), H = M && Core.heirOf(M); if (H && H !== M) { o.carId = H.id; o.car = H.name; } return o; };
  const boardEntry = (e) => isObj(e) && posNum(e.time) ? boardCar({ name: cleanName(e.name) || '?', car: typeof e.car === 'string' ? e.car.slice(0, 24) : '', carId: typeof e.carId === 'string' ? e.carId.slice(0, 24) : '',
    time: e.time, splits: Array.isArray(e.splits) ? splitsOf(e.splits) : [], date: posNum(e.date) ? e.date : 0, upg: upgNorm(isObj(e.upg) ? e.upg : null) }) : null;
  for (const id in records.tracks) { const r = records.tracks[id]; if (!isObj(r)) { delete records.tracks[id]; continue; }
    for (const k of ['bestLap', 'bestRace', 'bestPos', 'bestTime', 'jumpRec']) if (r[k] != null && !posNum(r[k])) delete r[k];
    if (Array.isArray(r.bestSec) && r.bestSec.length === 3) r.bestSec = r.bestSec.map(v => posNum(v) ? v : null); else delete r.bestSec;   // (the best sector times: S1-S3)
    if (r.bestTime && Array.isArray(r.bestSplits)) r.bestSplits = splitsOf(r.bestSplits); else delete r.bestSplits;
    if (r.board != null) r.board = Array.isArray(r.board) ? r.board.map(boardEntry).filter(e => e).sort((a, b) => a.time - b.time).slice(0, 10) : []; }
  // one-time archive of Pikes Peak times driven on the old, narrower road (11 m -> 14 m): kept as 'pikes-ozka', never shown
  try { if (!localStorage.getItem('tdgp-pikes-w7')) { const o = records.tracks.pikes; if (isObj(o) && (o.bestTime || (o.board && o.board.length))) { records.tracks['pikes-ozka'] = o; delete records.tracks.pikes; saveRecords(); } localStorage.setItem('tdgp-pikes-w7', '1'); } } catch (_) { }
  // the career (Kariera, Core.CAREER): money, the cars bought, their upgrades (bought, kept apart from the free game's); career.on: playing it
  let career = null;
  // the save's key: the real career, or the TEST one (18. 12., the user: the capsule »Kariera · 0 % · nadaljuj« at 0 % opens a test career
  // ~30 %, careerTest; a page reload or »Nova kariera« brings the real one back, never touched)
  let careerKey = 'tdgp-career';
  // (the championship and its titles are kept apart too: champKey, champRecord; the garage in the page asks which career is open: js/garage.js)
  const careerIsTest = () => careerKey !== 'tdgp-career';
  window.__careerKey = () => careerKey;
  // (read again when the garage in the page is closed: it keeps its buys in the career, js/garage.js toCareer)
  function careerLoad() {
  try { career = JSON.parse(localStorage.getItem(careerKey) || 'null'); } catch (_) { career = null; }
  if (!isObj(career) || ![1, 2].includes(career.v)) career = null;
  else {
    const ids = Core.MODELS.map(m => m.id), num = (x) => Number.isFinite(x) && x >= 0 ? Math.floor(x) : 0;
    career.on = !!career.on; career.money = num(career.money); career.earned = num(career.earned); career.races = num(career.races); career.wins = num(career.wins);
    Core.heirGarage(career); if (isObj(career.rent) && typeof career.rent.id === 'string') career.rent.id = heirId(career.rent.id);   // (what the garage kept of a retired model, one rented: its heir's)
    // the cars bought and their upgrades: a retired model's are the vehicle's that took its place (owned once; both bought: the better level of each part)
    const u = isObj(career.upg) ? career.upg : {}, cars = [], upg = {}, car0 = Core.CAREER.car0;
    for (const id of Array.isArray(career.cars) ? career.cars : []) {
      if (!ids.includes(id)) continue;
      const h = heirId(id), L = upgNorm(isObj(u[id]) ? u[id] : null);
      if (cars.includes(h)) upg[h] = upgBest(upg[h], L); else { cars.push(h); upg[h] = L; }
    }
    if (!cars.includes(car0)) { cars.unshift(car0); upg[car0] = upgNorm(isObj(u[car0]) ? u[car0] : null); }
    career.cars = cars; career.upg = {}; for (const id of cars) career.upg[id] = upg[id];
    const rv = career.rival; career.rival = isObj(rv) && Number.isInteger(rv.k) && rv.k >= 0 && rv.k < Core.DRIVER_NAMES.length ? { k: rv.k, me: num(rv.me), him: num(rv.him) } : null;   // (the standing rival: a roster index (a new one is picked from every field's, under CH_AI; an older save's kept), the head-to-head)
    // the path of 1.0 (js/kariera.js): career.pot, cleaned; an older save without it gets it (Kariera.migrate: null, a new career). Kept as v 1
    // on disk: the garage (js/garage.js careerRead) and ?denar= (js/denar.js) read only v 1 and would start over on a v 2
    const m = Kariera.migrate(isObj(career.pot) ? Object.assign({}, career, { v: 2 }) : Object.assign({}, career, { v: 1 }));
    if (m) { career.pot = m.pot; career.v = 1; } else career = null;
  }
  }
  careerLoad();
  const careerNew = () => Object.assign(Kariera.novo({ on: true, money: Core.CAREER.start, cars: [Core.CAREER.car0], upg: { [Core.CAREER.car0]: upgNorm(null) }, earned: 0, races: 0, wins: 0 }), { v: 1 });   // (with the path, career.pot; v 1 on disk: careerLoad)
  function careerSave() { if (careerKey === 'tdgp-career') Shramba.keep(careerKey, JSON.stringify(career)); else try { localStorage.setItem(careerKey, JSON.stringify(career)); } catch (_) { /* private mode: the test career lives only in this page */ } }
  // the TEST career: SCHOOL stages 1 and 2 done (CIRCUIT and OPEN ROADS open), the first 40 % of each one's events with a place (~30 % of the stars), under its own key
  function careerTest() {
    depoBack(); careerKey = 'tdgp-career-test'; try { localStorage.removeItem('tdgp-champ-test'); } catch (_) { }   // (a fresh test career: no championship of the one before)
    const c = careerNew(), p = c.pot; c.money = Core.CAREER.start * 4; c.races = 6; c.wins = 2; p.diffIzbran = true;
    for (let i = 0; i < 6; i++) p.sola[i] = i % 3 ? 75 : 100;
    for (const k of ['krog', 'cesta']) { const red = (KP[k] && KP[k].red) || []; red.slice(0, Math.round(red.length * 0.4)).forEach((id, j) => { p.pokali[id] = j % 2 + 1; }); }
    career = c; careerSave(); careerLoad(); if (!career) { careerKey = 'tdgp-career'; careerLoad(); champSwap(); return false; }
    champSwap();
    S.car = Core.MODELS.findIndex(m => m.id === career.cars[0]); save(); return true;
  }
  // back to the real career (the test one's key left as it is)
  function careerReal() { if (!careerIsTest()) return false; depoBack(); careerKey = 'tdgp-career'; careerLoad(); champSwap(); return true; }
  const inCareer = () => !!(career && career.on);
  // a SCHOOL task's place (js/nvmenu.js record: the road licence 'c'), kept in the career's path too (Kariera.solaZapis)
  function careerSola(l, i, place) { if (l !== 'c' || !inCareer()) return; career = Kariera.solaZapis(career, i, place); careerSave(); }
  // SCHOOL's drive (js/sola.js) started from the career's map: over with the grade 2 or more = all of SCHOOL done (CIRCUIT and OPEN ROADS open)
  let solaKar = false;
  function solaKonec() {
    if (!solaKar || !inCareer()) return;
    const Z = SO.parts.find(p => p.id === 'izid'), gr = Z ? Z.result(SO.ctx).grade : 0; if (gr < 2) return;
    for (let i = 0; i < Kariera.SOLA.length; i++) careerSola('c', i, gr >= 5 ? 1 : gr >= 4 ? 2 : 3);
  }
  // the career's cars: bought (career.cars), or rented for one race (the garage's RENT A CAR: career.rent = { id }; driven as it is, stock,
  // no championship with it, its wear not kept: careerAfter gives it back after the race)
  const bought = (id) => !inCareer() || career.cars.includes(id);
  const rentId = () => inCareer() && isObj(career.rent) && typeof career.rent.id === 'string' && !career.cars.includes(career.rent.id) ? career.rent.id : null;
  const owned = (id) => bought(id) || rentId() === id || profilov(id);   // (profilov: a car of the garage's test profile, below)
  // a car the garage keeps (career.garage.cars[id]: its paint, parts, stripes, number and wear, js/garage.js toCareer; the garage writes it
  // with the career on or not): garCar its look, on the player's own car in every race (the paint, the parts, the stripes, the number: Matej
  // 5. 12. 2026, garaza-dirka-0512); garOf the career's (its wear, the paint bought there)
  const garCar = (id) => isObj(career) && isObj(career.garage) && isObj(career.garage.cars) && isObj(career.garage.cars[id]) ? career.garage.cars[id] : null;
  const garOf = (id) => inCareer() ? garCar(id) : null;
  // a garage left in one of its test profiles (Začetnik, Polna igra, Veteran: js/garage.js profile) keeps its cars apart, in apex-garage: the
  // look of the player's car (the paint, the parts, the stripes, the number) is that garage's too, in the menu and in the race (the user,
  // 24. 12. 2026: blue in the garage, orange in the menu and in the race). Read as the garage reads it (js/garage.js load), with the career
  // (careerLoad); its look alone: the parts' effects, the wear, the coins and the upgrades stay the career's garage's (garCar)
  // (maketaIma: the cars that profile has, bought or rented there, as js/garage.js load and rentFrom have them; maketaNajem: the one only rented there)
  let maketa = null, maketaIma = null, maketaNajem = null;
  function maketaLoad() {
    maketa = maketaIma = maketaNajem = null; if (typeof Denar !== 'undefined' && Denar.set) return;
    let a = null; try { a = JSON.parse(localStorage.getItem('apex-garage') || 'null'); } catch (_) { return; }
    if (!isObj(a) || a.v !== 2 || !a.g || !['free', 'full', 'vet'].includes(a.mode) || !isObj(a.cars)) return;
    const own = Object.keys(a.cars).filter(id => isObj(a.cars[id]) && a.cars[id].own);
    const najem = isObj(a.rent) ? a.rent.id : a.rent;
    maketaIma = new Set([Core.CAREER.car0].concat(own).map(heirId));
    if (typeof najem === 'string' && !maketaIma.has(heirId(najem))) maketaIma.add(maketaNajem = heirId(najem));
    Core.heirGarage({ cars: own, garage: { cars: a.cars } });
    maketa = {}; for (const M of Core.MODELS) if (heirId(M.id) === M.id && isObj(a.cars[M.id])) maketa[M.id] = a.cars[M.id];   // (every car as the profile shows it, one it has not bought too: painted there, painted everywhere)
  }
  maketaLoad();
  // with the career on: a car it has not bought (nor rented), but the test profile the garage is left in has it: driven, stock and with that
  // profile's look (the user, 25. 12. 2026: a car chosen in the garage is the menu's and the race's). Not the career's: no championship with
  // it, no upgrades, no wear kept (all by bought and career.cars); the garage back on Kariera: not the player's again
  const profilov = (id) => inCareer() && !!maketaIma && maketaIma.has(id) && !career.cars.includes(id) && rentId() !== id;
  // a race over (its result) in the car the test profile has rented: given back there, for one race as the career's rent (careerAfter); with
  // the career's own or rented one the profile's stays
  function maketaVrni() {
    const P = race && race.player; if (!P || !maketaNajem || (mp && mp.race) || race.chal || school) return;
    const id = P.m.id; if (heirId(id) !== maketaNajem || (inCareer() && !profilov(id))) return;
    maketaIma.delete(maketaNajem); maketaNajem = null;
    try { const a = JSON.parse(localStorage.getItem('apex-garage') || 'null'); if (isObj(a)) { a.rent = null; Shramba.keep('apex-garage', JSON.stringify(a)); } } catch (_) { }
  }
  const videzIma = (id) => bought(id) || profilov(id);   // (the car takes its garage's parts, stripes and number)
  // (the car screen's colour on such a car: into its garage as well, the rest of the save as it is)
  function maketaBarva(id, k) {
    maketa[id].color = k;
    try { const a = JSON.parse(localStorage.getItem('apex-garage') || 'null'); for (const q of Object.keys(a.cars)) if (heirId(q) === id && isObj(a.cars[q])) a.cars[q].color = k; Shramba.keep('apex-garage', JSON.stringify(a)); } catch (_) { }
  }
  const makCar = (id) => maketa && Object.prototype.hasOwnProperty.call(maketa, id) ? maketa[id] : null;
  const vidCar = (id) => rentId() !== id && makCar(id) || garCar(id);   // (the car as the garage shows it; the career's rented car takes nothing of a test profile, neither its colour, number, stripes nor parts)
  // the car's look from the garage without its effects (parts, stripes off: Core.lookRead; null: the stock look), docs/novosti-e.md Novost 1
  const scOf = (g) => Number.isInteger(g.sc) && g.sc >= 0 && g.sc < PLAYER_COLORS.length ? PLAYER_COLORS[g.sc] : undefined;   // (the stripes' own colour from the garage, index into PLAYER_COLORS; none: auto, white or blue)
  const lookOf = (id) => { const g = videzIma(id) && vidCar(id); return g ? Core.lookRead(Core.lookWire({ deli: isObj(g.deli) ? g.deli : null, stripe: g.stripe !== false, sc: scOf(g) })) : null; };
  // the colour of the car (PLAYER_COLORS' index): the car the garage painted, its paint (with the career on or not); else the one chosen here
  const colOf = (id) => { const g = vidCar(id), k = g && g.color; return Number.isInteger(k) && k >= 0 && k < PLAYER_COLORS.length ? k : S.color; };
  const colNow = () => colOf(Core.MODELS[S.car].id);
  // the garage's parts and stripes on the car wherever the menu draws it (the user, 24. 12. 2026: the menu's car as the garage's): deliOf its
  // parts (car.deli), stripeOf its stripes as Render.garageCar takes them (false: none, a hex: their own colour, true: the model's)
  const deliOf = (id) => { const g = videzIma(id) && vidCar(id); return g && isObj(g.deli) ? g.deli : undefined; };
  const stripeOf = (id) => { const g = videzIma(id) && vidCar(id); return !g ? true : g.stripe === false ? false : scOf(g) != null ? scOf(g) : true; };
  // the parts with their effects (Core opts.playerDeli): the career's garage's; videzOf: the look drawn is the test profile's instead (opts.playerVidez)
  const ucinkiOf = (id) => { const g = bought(id) && garCar(id); return g && isObj(g.deli) ? g.deli : undefined; };
  const videzOf = (id) => videzIma(id) && makCar(id) ? true : undefined;
  const eur = (x) => Lang.eur(x);   // 12.300 🪙 (English: 12,300 🪙): the money is coins (kovančki), no €
  const upgOf = (id) => inCareer() ? career.upg[id] || (bought(id) ? (career.upg[id] = upgNorm(null)) : upgNorm(null)) : S.upg[id] || (S.upg[id] = upgNorm(null));   // (the career: a car not bought is stock)
  // the car's set-up per track (the track screen: wing and gears, 0 / 1 / 2; 1 the standard one), kept in the settings
  const setupOf = (id) => { if (!isObj(S.setup)) S.setup = {}; const o = S.setup[id]; const v = (x) => x === 0 || x === 1 || x === 2 ? x : 1;
    return (S.setup[id] = { wing: v(o && o.wing), gear: v(o && o.gear) }); };
  const upgCount = (id) => UPG_IDS.reduce((a, k) => a + upgOf(id)[k], 0);
  // a time trial: a track that is one (def.timeTrial), or one with more ways to drive it (def.modes: a race against the rivals up the
  // road, the time trial, ...) switched to it (S.mode 'tt'); while a race on it is on, the way that race is driven
  const hasTT = (d) => !!(d && Core.ways(d).indexOf('tt') >= 0);   // (every track now: a circuit too, Core.ways)
  const ownTT = (d) => !!(d && (d.timeTrial || (d.modes && d.modes.indexOf('tt') >= 0)));   // (a time trial of its own: a road's with checkpoints, before the circuits had one)
  const lapTT = (d) => !!(d && !d.modes && !d.timeTrial && !d.open && Core.ways(d).indexOf('tt') >= 0);   // (a track whose time trial is the circuit's: its laps alone, its best lap)
  // modeOf: the way a track with def.modes is driven ('race', 'tt', 'traffic': the duel with one rival on the open road, 'police': the run from the
  // police): while a race on it is on, that race's; else the setting
  // modesOf: the ways a track is driven (def.modes, else its own: a race or a time trial) and the novelties' own on top (Zabava, js/zabava.js:
  // the elimination race wherever there is a race, the pursuit wherever the duel in the traffic is); modeSet: the one the settings choose
  const modesOf = (d) => { const L = Core.ways(d).slice(); if (typeof Zabava !== 'undefined') for (const m of Zabava.modes(d, L)) if (L.indexOf(m) < 0) L.push(m); return L; };
  const modeSet = (d) => !d.modes ? ((/^(elim|lov|endless|drag|traffic)$/.test(S.mode) || (S.mode === 'tt' && lapTT(d))) && modesOf(d).indexOf(S.mode) >= 0 ? S.mode : 'race') : modesOf(d).indexOf(S.mode) >= 0 ? S.mode : d.modes[0];
  const modeOf = (d) => !d ? 'race' : race && race.track.def.id === d.id && race.zbMode ? race.zbMode : !d.modes ? (race && race.track.def.id === d.id ? (race.timeTrial && lapTT(d) ? 'tt' : race.tf && d.ringTf ? 'traffic' : 'race') : modeSet(d)) : race && race.track.def.id === d.id ? (race.timeTrial ? 'tt' : race.pol ? 'police' : race.tf && !race.opts.remote ? 'traffic' : 'race') : modeSet(d);   // (a road with no race up it, Sani Pass: its first way)
  const isTT = (d) => !!(d && (d.modes ? hasTT(d) && modeOf(d) === 'tt' : d.timeTrial || modeOf(d) === 'tt'));   // (Pikes Peak, a time trial with def.modes: as its way)
  const MODE_NAME = { race: 'Dirka', tt: 'Kronometer', traffic: 'Promet', police: 'Policija' };   // (tr() at use)
  const upRace = (d) => !!(d && d.open && !isTT(d));   // a race against the rivals up an open road (Vršič)
  // a time trial is a hill climb (Pikes Peak), a rally special stage (def.rally: Ouninpohja) or a descent (def.descent: Katu-Jaryk, down a gravel
  // road into a canyon): each with its own words and commentator lines
  const isRally = (d) => !!(d && d.rally);
  const isDesc = (d) => !!(d && d.descent);
  // medal times of a time trial (def.medals.cs: [gold, silver, bronze] in s, .wet.cs in the rain; .winter.cs and .winter.wet.cs in winter and in the snow,
  // a track without .winter its summer ones; the physics Nova has its own, Core.medalTimes): the medal of a time (0 gold .. 2 bronze, -1 none)
  const MEDAL = ['Zlata medalja', 'Srebrna medalja', 'Bronasta medalja'], MEDAL_EN = ['gold', 'silver', 'bronze'], MEDAL_ICON = ['\u{1F947}', '\u{1F948}', '\u{1F949}'];
  const medPhys = (d) => race && race.player && race.track.def.id === d.id ? race.player.phys : physOf();   // (the race's own physics while it is on, as its rain and season)
  const medalSet = (d) => d && d.medals ? Core.medalTimes(d, medPhys(d), wetRec(d), winRec(d)) : null;
  const condTxt = (d) => winRec(d) ? (wetRec(d) ? tr(' v snegu') : tr(' pozimi')) : wetRec(d) ? tr(' v dežju') : '';   // (a time trial's weather and season in a title)
  const medalOf = (d, t) => { const M = medalSet(d); if (!M || !(t > 0)) return -1; for (let k = 0; k < 3; k++) if (t <= M[k]) return k; return -1; };
  const medalLine = (d, t) => { const M = medalSet(d); if (!M) return ''; const k = medalOf(d, t), n = k < 0 ? 2 : k - 1;   // (won, and how far the next one is)
    return (k >= 0 ? MEDAL_ICON[k] + ' ' + tr(MEDAL[k]) : tr('Brez medalje')) + (n >= 0 ? tr(k < 0 ? ' · do brona {0} ({1})' : n === 0 ? ' · do zlata {0} ({1})' : ' · do srebra {0} ({1})', fmt(M[n], true), sgn(t - M[n])) : '') + '.'; };
  const ttAgain = (d) => tr(lapTT(d) ? 'Ponovi kronometer' : isRally(d) ? 'Ponovi preizkušnjo' : isDesc(d) ? 'Ponovi spust' : 'Ponovi vzpon');
  const TT_LINES = { intro: ['introTT', 'introStage', 'introPassTT', 'introDescTT', 'introLapTT'], go: ['goTT', 'goStage', 'goPassTT', 'goDescTT', 'goLapTT'], cpFirst: ['cpFirst', 'cpFirstStage', null, 'cpFirstDesc', 'lapFirstTT'],
    record: ['summitRecord', 'stageRecord', null, 'descRecord', 'lapTTRecord'], even: ['summitEven', 'stageEven', null, 'descEven', 'lapTTEven'], end: ['summit', 'stageEnd', null, 'descEnd', 'lapTTEnd'] };   // (the last: a circuit's time trial, lapTT)
  const TT_CITY = { intro: 'introCity', go: 'goCity' };   // (a city stage, def.cityStage: Harju in Jyväskylä, its own welcome and start)
  const ttLine = (d, k) => (d && d.cityStage && TT_CITY[k]) || (k === 'intro' && d && d.theme === 'pikes' && d.roadSurface === 'makadam' ? 'introTTg' : TT_LINES[k][lapTT(d) ? 4 : isRally(d) ? 1 : isDesc(d) ? 3 : d && d.modes && !d.timeTrial ? 2 : 0] || TT_LINES[k][0]);   // (a hill climb (Pikes Peak, also with its race), a rally stage, a mountain pass, a descent, a city stage)
  // (Pikes Peak on its historic gravel road: its own welcome)
  // a road's own commentator lines for a key (def.comm: Los Caracoles' instead of Vršič's): the key of its pool, registered with Comm when first said
  const ownLine = (d, key) => { const L = d && d.comm && d.comm[key]; if (!L) return key; const k = key + '@' + d.id; Comm.addLines(k, L); return k; };
  const numDot = (n) => Lang.thou(n);   // 3048 -> 3.048 (English: 3,048)
// the altitudes the HUD shows of an open road (def.alt: the start's and the finish's); a road over a top, up and then down, as Dadès: up to its
// highest point too (def.altTop); a closed lap that dips below its start line, as Hakone: down to its lowest point too (def.altBot)
const altSpan = (d) => [Math.min(d.alt[0], d.alt[1], d.altBot != null ? d.altBot : Infinity), Math.max(d.alt[0], d.alt[1], d.altTop || -Infinity)];
  const kmTxt = (m, dec) => Lang.dec((m / 1000).toFixed(dec));   // 1,9 (English: 1.9)
  const cpWord = (n) => Lang.cur === 'en' ? n + (n === 1 ? ' checkpoint' : ' checkpoints') : n + (n === 1 ? ' kontrolna točka' : n === 2 ? ' kontrolni točki' : n <= 4 ? ' kontrolne točke' : ' kontrolnih točk');
  const jumpWord = (n) => Lang.cur === 'en' ? n + (n === 1 ? ' jump' : ' jumps') : n + (n === 1 ? ' skok' : n === 2 ? ' skoka' : n <= 4 ? ' skoki' : ' skokov');
  // time trial splits table: the altitude of each point (hill climb) or how far into the stage it lies
  const ttWhereHead = (d) => tr(d.alt ? 'Višina' : 'Razdalja');
  const ttWhere = (T, s) => { const alt = T.altAt(T.hy[T.idx(s)]); return alt != null ? numDot(alt) + ' m' : T.def.alt ? '' : kmTxt(s - T.startS, 2) + ' km'; };
  const sgn = (d) => Math.abs(d) < 0.0005 ? '\u00b10.000' : (d < 0 ? '\u2212' : '+') + (Math.abs(d) >= 60 ? fmt(Math.abs(d)) : Math.abs(d).toFixed(3));   // −1.234 / +0.512 / ±0.000 / −3:24.799
  const dCls = (d) => d < -0.0005 ? 'fast' : d > 0.0005 ? 'slow' : 'even';
  // a race's laps by the length (Dolžina dirke): short half the track's usual (at least one), long twice, endurance three times (an open road:
  // its one run)
  const LEN_K = { short: 0.5, normal: 1, long: 2, endurance: 3 };
  const lapsOf = (d) => d.open ? 1 : Math.max(1, Math.round((d.laps || LAPS) * (LEN_K[S.length] || 1)));
  const lapWord = (n) => Lang.cur === 'en' ? n + (n === 1 ? ' LAP' : ' LAPS') : n + (n === 1 ? ' KROG' : n === 2 ? ' KROGA' : n <= 4 ? ' KROGI' : ' KROGOV');
  const placeWord = (n) => Lang.cur === 'en' ? n + (n === 1 ? ' PLACE' : ' PLACES') : n + (n % 100 === 1 ? ' MESTO' : n % 100 === 2 ? ' MESTI' : n % 100 === 3 || n % 100 === 4 ? ' MESTA' : ' MEST');   // 1 MESTO, 2 MESTI, 3 MESTA, 5 MEST
  const trackCache = new Map();
  // the rubber's line (docs/zgumirana-linija.md): each real track gets the player's line for the look of its rubber (Track.voznjaLinija:
  // their measured profile for it, js/data/voznja.js, else their style), always: ?voznja=1 below is the rivals' driving, not this. Not
  // the frozen tracks (CLAUDE.md, Testne proge): the test ones, those still to be chosen, and Suzuka and Medvode, frozen before they
  // carry the mark (GUMA_BREZ: drop them from it once they do): their rubber and their worlds stay on the computed line
  const GUMA_BREZ = { suzuka: 1, medvode: 1 };
  const getTrack = (id) => {
    if (!trackCache.has(id)) {
      const T = new Core.Track(Core.TRACKS.find(d => d.id === id) || Core.TRACKS[0]), d = T.def;
      if (!d.test && !d.pending && !GUMA_BREZ[d.id] && typeof VOZNJA_PROFILI !== 'undefined') T.voznjaLinija(VOZNJA_PROFILI.filter(p => p.proga === d.id).concat(typeof VOZNJA_SLOG_LINIJA !== 'undefined' && VOZNJA_SLOG_LINIJA ? [VOZNJA_SLOG_LINIJA] : []));
      trackCache.set(id, T);
    }
    return trackCache.get(id);
  };
  // The car: S.car (an index into Core.MODELS) is what the game uses while it runs (the tests set it too). Stored as carId, the
  // vehicle's id, and as car, an index an older build of the game (the first 11 vehicles) understands: the index itself up to 10, else
  // the rally car's (an older copy on the same address lands on the rally car instead of failing). carV 3, read back: a known id wins,
  // unless car is no longer the index this build wrote with it (an older build, which keeps carId as it found it, picked another of its
  // 11 since: that car); an id this build does not know: the rally car (never whatever another vehicle has at that index); an index
  // without an id only below 11 (the indices every build agrees on); before carV 2: the one-time switch to the player's own rally car
  // (number 7, blue livery). A retired model (by its id or its index): the vehicle that took its place (Core.heirOf), saved as that one
  const LEGACY_N = 11, RALLY = Core.MODELS.findIndex(m => m.id === 'rally'), legacy = (k) => k >= 0 && k < LEGACY_N ? k : RALLY;
  function save() {
    if (seaTrk !== null && S.track !== seaTrk) { seaTrk = S.track; if (!race && seaSync(S.track) && track) Render.setAtmos({ season: S.season, tod: S.tod }); }   // (another track in the menus: its season, Sever v snegu)
    const M = Core.MODELS[S.car] || Core.MODELS[RALLY], o = Object.assign({}, S, { carId: M.id, car: legacy(S.car), carV: 3 });
    Shramba.keep('tdgp-settings', JSON.stringify(o));
  }
  {
    const k = typeof S.carId === 'string' ? Core.MODELS.findIndex(m => m.id === S.carId) : -2, ok = Number.isInteger(S.car) && S.car >= 0 && S.car < LEGACY_N;
    let mig = S.carV !== 3;
    if (!(S.carV >= 2)) { S.car = RALLY; S.color = 2; }
    else if (k >= 0) { if (!(carIn && ok && S.car !== legacy(k))) S.car = k; }   // (the id; or the car an older build picked since)
    else if (k === -1 || !ok) S.car = RALLY;
    const M = Core.MODELS[S.car]; if (M && M.retired) { const H = Core.heirOf(M); S.car = H.retired ? RALLY : Core.MODELS.indexOf(H); mig = true; }
    delete S.carId; S.carV = 3; if (mig) save();
  }
  // Vibracija: Izklop / Osnovno / Vse (0, 1, 2: Input's level) since vibV 2; stored before it as Izklop / Vklop (0, 1), and Vklop played
  // every pattern: Vse now (an old saved setting or an imported profile, once; never in DEF, or a stored one without it would pass as new)
  if (S.vibV !== 2) { S.vibrate = +S.vibrate ? 2 : 0; S.vibV = 2; save(); }
  // a special mission's options with its car from the garage (Matej 5. 12. 2026, garaza-dirka-0512: the garage's car in every mode): a mission
  // that drives one of the game's own cars (its car: 'ev') drives the player's one: its paint always, its parts, stripes and number if the
  // garage has it; the missions' special vehicles (KIT.truckModel, not in Core.MODELS) stay as the mission made them
  const misOpts = () => {
    const o = MS.opts(); if (!o || !o.playerModel || Core.MODELS.indexOf(o.playerModel) < 0) return o;
    const id = o.playerModel.id, v = vidCar(id), k = v && v.color, g = videzIma(id) && v;
    if (Number.isInteger(k) && k >= 0 && k < PLAYER_COLORS.length) o.playerColor = PLAYER_COLORS[k];   // (its paint on a car the career has not bought too, B860)
    if (!g) return o; const n = g.num;
    if (ucinkiOf(id)) o.playerDeli = ucinkiOf(id);
    o.playerLook = lookOf(id) || undefined; o.playerVidez = videzOf(id);
    o.playerNum = Number.isInteger(n) && n >= 1 && n <= 99 ? n : o.playerModel.num || 1;
    return o;
  };
  const carNum = () => { const id = Core.MODELS[S.car].id, g = videzIma(id) && vidCar(id), n = g && g.num; return Number.isInteger(n) && n >= 1 && n <= 99 ? n : Core.MODELS[S.car].num || 1; };   // (the career car's own number from the garage, docs/novosti-e.md V2)
  function saveRecords() { Shramba.keep('tdgp-records', JSON.stringify(records)); }

  /* ---------------- state ---------------- */
  let track, demo = null, race = null;
  let bg = 'demo';            // what renders behind menus: demo | show | race
  let demoRest = 0;           // (the demo under the new menu that covers the screen: s since its last frame, frame())
  let screen = 'title';       // title | car | upg | track | board | settings | pause | results | none
  let settingsReturn = 'title';
  let phase = 'none';         // intro | lights | racing | finish | podium | done
  let introLen = 1.3;         // s of the intro before the lights (longer on the Styria circuit: the jets' fly-over)
  const JET_SHOT = 6.1;       // (the jets' shot: from their start 470 m up the straight until they are nearly overhead)
  const PODIUM_T = 8;         // s on the podium (the Styria circuit) before the results
  let phaseT = 0, lightsOn = 0, holdT = 0;
  let paused = false;
  let acc = 0, last = 0;
  let garF = null, garOn = false, garReady = false, garLoaded = false, garWant = null, garCtx = null, garT = 0, garSoonT = 0;   // (the garage in the page: garPre)
  let demoTarget = null, demoSwitch = 0;
  let msgT = 0, splitT = 0, lastLapCount = 0, lastLapQ = false, lastBeepLight = 0;
  const hcol = { key: '', fit: '', f: 20, cx: null, ic: '' };   // the column under the minimap (hudCol): what it was laid out for, the big message's size for its text, the text its icon is for
  let reactT = 0, reactOn = 0;   // the start's reaction under the map (reactHUD): its time left, the press shown (Core: c.lch.n)
  let rxT = 0;   // the same reaction in big figures over the player's car (reactHUD, #h-rx): its time left
  let cpSeen = 0, ttRes = null, boardId = null;   // time trial: checkpoint events shown, the finished run's result, Lestvica tab
  let cornerSeen = -1, cornerShow = false;   // tracks with named places: the last name shown under the clock (lap * 1000 + index), and whether it is still up
  let fbT = 0, prevGear = 1, prevAir = 0;
  let tiltWarned = false;
  // adaptive quality (see adaptive()): pending = what the shadows do at the next pause or race start ('lite' the cheaper ones, 'off' none,
  // 'up' a step back, 'back' the step undone); slowAvg = frame time that decided it; check = windows until the effect is measured;
  // restore = no faster without shadows, so they come back; keep = never switch them off again; best = the shortest window (the screen's
  // own frame time, ~16.7 ms at 60 Hz); need = good windows before a step back up (doubled when one fails at once); w, upW = the window's
  // number, the last step up's; streak = good windows in a row; trial = windows till a step up of the shadows is judged, upFrom = from what;
  // upLock = no more steps up of the shadows this visit
  const perf = { sum: 0, n: 0, good: 0, slow: 0, pending: false, slowAvg: 0, check: 0, restore: false, keep: false, best: Infinity, need: 3, w: 0, upW: -9, streak: 0, trial: 0, upFrom: '', upLock: false };
  let autoNoShadows = false;   // shadows switched off by adaptive() for this visit only (never saved: S.shadows keeps the player's choice)
  let autoShLite = false;   // the cheaper shadows chosen by adaptive() for this visit only (Render's settings.shadowLite)
  let noAdapt = false; try { noAdapt = localStorage.getItem('tdgp-noadapt') === '1'; } catch (_) { }   // automated tests: resolution and shadows stay as set
  let hzCap = !noAdapt; try { hzCap = hzCap || localStorage.getItem('tdgp-hzcap') === '1'; } catch (_) { }   // (the 60 fps cap over 100 Hz, see vs: off in automated tests, whose own clock hands out every frame; tdgp-hzcap: on, tools/zatikanje-start.mjs)
  let autoDrive = false;   // automated tests: the player's car drives itself (window.__game.autoDrive)

  /* ---------------- championship (Prvenstvo): a series of races with points (the rules in Core: CHAMPS, champTable) ----------------
     champ = { v: 1, id, diff (the difficulty it was started with), car (the id of the car it was started with: the rivals drive its field
     in every round), n (its AI drivers: CH_AI; one kept before there were 19: its 12 to the end), rounds: [{ track, order: [driver key, ... the winner first], dnf: [the keys of those who retired: no points], rain }] },
     kept in the browser until a new one starts. champRun: the race on screen is its next round (a restart drives that round again;
     the result counts once the player is across the line or has retired, also when the player leaves right after it) */
  let champ = null, champRun = false, champPick = null, champQuitT = 0;
  // the series as the game offers them (NEUPORABNO above): a cup of hidden tracks alone (Domači pokal, Kratke proge) only behind the menu's
  // NEUPORABNO button (nu), the others without the hidden tracks (Veliko prvenstvo: the real circuits); Core.CHAMPS stays whole (its tests).
  // champNu: the choice of a series shows the hidden cups (opened from NEUPORABNO: to-champ-nu; after one of them, its next choice too)
  const champHid = (id) => { const d = Core.TRACKS.find(d => d.id === id); return !!d && (!!d.test || !!d.pending); };   // (the flags, not nuTrack: the cups stay as they are)
  // (a cup with a single real track left is no series: it stays whole behind NEUPORABNO too. Kratke proge, since Monte Carlo is a real track)
  const CHAMPS = Core.CHAMPS.map(c => { const tracks = c.tracks.filter(id => !champHid(id)); return Object.assign({}, c, tracks.length < 2 ? { nu: true } : { tracks }); });
  let champNu = false;
  // the career's path of 1.0 (js/kariera.js, docs/kariera-1-0.md): its cups raced on this championship's engine, each a championship of its
  // own (pot: true; its id the cup's, never one of CHAMPS'); its rounds' laps (the long tracks: one), its difficulty the player's once picked
  // (champ.izb), else the stage's own (Kariera.dogodekDiff, chDiff: its 3 raced as 2, its prizes at 3's). Only in the career, started from the
  // menu's G.karieraStart
  // (Atlas: the class cups' stages by the price of each class's cheapest car on sale, Core.CAREER.car; a retired model none)
  const KP_CENE = {}; for (const M of Core.MODELS) { const p = Core.CAREER.car[M.id]; if (!M.retired && M.cat && Number.isFinite(p) && !(KP_CENE[M.cat] <= p)) KP_CENE[M.cat] = p; }
  const KP = Kariera.pot(Core.TRACKS, Core.CATS, KP_CENE);
  const KPC = KP.vse.concat(KP.krog ? KP.krog.vse : [], KP.cesta ? KP.cesta.vse : []).filter(c => c.tracks.length).map(c => Object.assign({}, c, { pot: true, desc: '' }));
  const champCup = (id) => CHAMPS.find(c => c.id === id) || KPC.find(c => c.id === id) || null;
  const ownedCats = () => inCareer() ? [...new Set(career.cars.map(id => (Core.MODELS.find(m => m.id === id) || {}).cat).filter(Boolean))] : [];
  const CH_KEYS = Core.champKeys(CH_AI);   // (every championship's drivers: an older one's 12 are the first of them)
  const CH_KEYS_K = Core.champKeys(NUM_AI), chKeys = () => champ && champ.n > CH_AI ? CH_KEYS_K : CH_KEYS;   // (CIRCUIT's cups: 22 drivers, NUM_AI; the same keys first)
  const champN = () => champ && Number.isInteger(champ.n) ? champ.n : CH_AI;   // (how many AI drivers race its rounds)
  const champDef = () => champ ? champCup(champ.id) : null;
  const ttCupPlace = (rounds) => clamp(Math.round(rounds.reduce((a, r) => a + (Number.isInteger(r.medal) && r.medal >= 0 ? r.medal + 1 : 4), 0) / Math.max(1, rounds.length)), 1, 4);   // (a time trial cup's place: its medals' mean, none 4)
  // a career cup's picked cars still good for it: the player's own, of the class of a class cup, at most as many as it takes (time trial 1, single race 2, cup 4)
  const kAvOk = (cup, a) => Array.isArray(a) ? [...new Set(a)].filter(x => { const m = Core.MODELS.find(q => q.id === x); return m && bought(x) && !(cup.cat && !cup.krog && m.cat !== cup.cat); })
    .slice(0, cup.kind === 'pokal' || !cup.krog ? 4 : cup.vrsta === 'tt' || cup.kind === 'kronometer' ? 1 : 2) : [];
  // the cup being raced for the career's menu (NADALJUJ): its races driven, the player's points and place in the standings so far
  const kTek = () => { const L = champ.rounds, T = L.length ? Core.champTable(chKeys(), L) : [], i = T.findIndex(r => r.key === Core.PLAYER_KEY);
    return Object.assign({ id: champ.id, done: L.length, diff: chDiff(), wx: champ.wx }, i >= 0 ? { tocke: T[i].pts, mesto: i + 1 } : null); };
  const champDone = () => { const d = champDef(); return !!d && champ.rounds.length >= d.tracks.length; };
  // the difficulty the championship's rivals drive at: its own; a stage's cup not picked by the player (no champ.izb): super težka's 3 as 2
  const chDiff = () => { const d = champDef(); return d && d.pot && !d.krog && !champ.izb ? Math.min(2, champ.diff) : champ.diff; };
  // a round of the career's path on a track driven more ways (def.modes): its own way, a time trial event's or cup's the time trial, the
  // others' the race (S.mode, as a challenge sets it; the menu's choice not)
  const potMode = (cup, id) => { const d = cup && cup.pot ? Core.TRACKS.find(x => x.id === id) : null, m = cup && (cup.kind === 'kronometer' || cup.vrsta === 'tt') ? 'tt' : 'race';
    if (d && Core.ways(d).length > 1 && Core.ways(d).includes(m) && S.mode !== m) { S.mode = m; save(); refreshSegs(); } };
  // the last event of the path just ended (Atlas: the valley's result screen, MenuBridge.karieraIzid): its id, the place, the stars before
  // and now, the rewards, the stage before and now; null when shown or a new one started
  let kIzid = null;
  // CIRCUIT's single races (cards k-dirka-, k-cas-): the weather rolled when the card is opened (the track's chance of rain, rainPOf), kept
  // until its race starts (then in champ.wx); a cup's rounds: Kariera.vreme at the cup's start
  const kWx = {}, kRot = {};
  // a TRUCK DEPOT race of the Atlas (js/kariera-mesta.js, #1573): its id, track, the stage's pace (diff) and the player's car before (S.car),
  // given back after the race or when left; the depot's truck lent as the garage's rented car (career.rent: no truck of the player's needed)
  let kDepo = null;
  const depoNow = () => !!kDepo && !!race && !!track && kDepo.track === track.def.id && !race.champ;
  // a round as kept: every driver at most once (a big vehicle's field races fewer than its 19 rivals, an older championship 12), the player in it
  const roundOk = (r, t) => { if (!isObj(r) || r.track !== t || !Array.isArray(r.order) || (r.dnf != null && !Array.isArray(r.dnf))) return false;
    const all = r.order.concat(r.dnf || []); return all.length <= CH_KEYS_K.length && new Set(all).size === all.length && all.every(k => CH_KEYS_K.includes(k)) && all.includes(Core.PLAYER_KEY); };
  // the championship as kept, each career its own: the real one's 'tdgp-champ', the TEST one's 'tdgp-champ-test' (a cup of the test career
  // must never pay the real one)
  const champKey = () => careerIsTest() ? 'tdgp-champ-test' : 'tdgp-champ';
  function champLoad() {
  champ = null;
  try {
    const j = JSON.parse(localStorage.getItem(champKey()) || 'null'), d = isObj(j) && champCup(j.id);
    // (one kept with the drivers' names before the nicknames: the same drivers by their names now)
    if (d && Array.isArray(j.rounds)) for (const r of j.rounds) if (isObj(r)) for (const k of ['order', 'dnf']) if (Array.isArray(r[k])) r[k] = r[k].map(Core.nameNow);
    if (d && j.v === 1 && [0, 1, 2, 3].includes(j.diff) && Array.isArray(j.rounds) && j.rounds.length <= d.tracks.length && j.rounds.every((r, i) => roundOk(r, d.tracks[i])))
      champ = { v: 1, id: d.id, diff: j.diff, car: typeof j.car === 'string' && Core.MODELS.some(m => m.id === j.car) ? heirId(j.car) : Core.MODELS[S.car].id,   // (one kept before the car was: the car chosen now; a retired one: its heir)
        n: Number.isInteger(j.n) && j.n >= 1 && j.n <= (d.krog ? NUM_AI : CH_AI) ? j.n : 12,   // (one kept before the field size was: its 12 drivers to the end)
        rounds: j.rounds.map(r => Object.assign({ track: r.track, order: r.order.slice(), rain: r.rain ? 1 : 0 }, r.dnf && r.dnf.length ? { dnf: r.dnf.slice() } : null, Number.isInteger(r.medal) ? { medal: r.medal } : null)) };
    if (champ && d.pot && !d.krog && j.izb === true) champ.izb = true;   // (a stage's cup at the player's own difficulty)
    if (champ && d.pot && Array.isArray(j.cars)) { const A = [...new Set(j.cars.filter(id => Core.MODELS.some(m => m.id === id)).map(heirId))].slice(0, 4); if (A.length) champ.cars = A; }   // (a career cup's picked cars, driven by turns)
    if (champ && d.krog && Array.isArray(j.wx) && j.wx.length === d.tracks.length && j.wx.every(w => w === 'dez' || w === 'suho')) champ.wx = j.wx.slice();   // (CIRCUIT: each round's weather)   // (a time trial cup's round: its medal, 0 gold .. 2 bronze, -1 none)
  } catch (_) { champ = null; }
  }
  champLoad();
  // the career changed (careerTest, careerReal): its own championship, nothing of the other's on the way (the last result, the cards' weather, the cars' turns)
  function champSwap() { champLoad(); champRun = false; kIzid = null; for (const o of [kWx, kRot]) for (const k in o) delete o[k]; }
  // the championship's rivals: the field of the car it was started with, in every round, its qualifying and its standings (the player may
  // change cars between the rounds). A one-make class (the formula, the prototype) has no field of its own and Core.Race takes one only
  // from the player's car, so a championship started in one hands the race a field of that class alone (champField): its rivals stay in
  // it whatever the player drives. A one-make class the player drives races its own cars, as every race does
  const champCar = () => champ && champ.car ? Core.MODELS.find(m => m.id === champ.car) || null : null;
  const champField = () => { const M = champCar(); return M && M.oneMake && !(M.field && M.field.length) ? { id: M.id, name: M.name, field: [M.id] } : M; };
  const fieldFor = (pm, fm) => pm.oneMake ? null : fm || pm;   // (the vehicle whose field a race's rivals drive: Core.Race's rule)
  function champSave() { if (champ && !careerIsTest()) Shramba.keep(champKey(), JSON.stringify(champ)); else try { if (champ) localStorage.setItem(champKey(), JSON.stringify(champ)); else localStorage.removeItem(champKey()); } catch (_) { } }

  /* ---------------- statistics and achievements (Dosežki): the player's own numbers over all races, and the achievements ----------------
     st (kept in the browser, tdgp-stats): the km and the time driven, races, wins, podiums, poles, fastest laps, time trials run, medals, titles,
     escapes, races online, the top speed, the longest jump and drift, the tracks raced to the line (and those with a gold medal), the
     achievements unlocked (id -> date), the km of each week (wk: the week's Monday 'YYYY-MM-DD' -> km, the last WK_N weeks; the graph on
     Dosežki, profil igralca b3). Counted as the game goes (stDrive after each physics step of a race, the rest at the finish); an
     achievement unlocked: a message at once and a line on the results. */
  const stNew = () => ({ v: 1, km: 0, time: 0, races: 0, wins: 0, podiums: 0, poles: 0, fl: 0, tt: 0, gold: 0, silver: 0, bronze: 0, titles: 0, escapes: 0, online: 0, vmax: 0, jump: 0, drift: 0, tracks: {}, goldT: {}, ach: {}, wk: {} });
  let st = stNew();
  try {
    const j = JSON.parse(localStorage.getItem('tdgp-stats') || 'null');
    if (isObj(j) && j.v === 1) {
      for (const k in st) if (typeof st[k] === 'number' && k !== 'v' && posNum(j[k])) st[k] = j[k];
      for (const k of ['tracks', 'goldT', 'ach', 'wk']) if (isObj(j[k])) for (const id in j[k]) if (posNum(j[k][id])) st[k][id] = j[k][id];
    }
  } catch (_) { st = stNew(); }
  let stHold = false;   // (a profile brought in: the game starts again with its stats, not these saved over them as the page goes)
  const WK_N = 12;   // (weeks kept; the graph shows 8)
  function wkOf(t) { const d = new Date(t); d.setHours(0, 0, 0, 0); d.setDate(d.getDate() - (d.getDay() + 6) % 7); return d; }   // (the week's Monday, local time)
  const wkKey = (d) => d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  let wkNow = { k: '', end: 0 };   // (this week's key, until its end: not worked out at every physics step)
  function wkCur() { const t = Date.now(); if (t >= wkNow.end) { const d = wkOf(t), e = new Date(d); e.setDate(e.getDate() + 7); wkNow = { k: wkKey(d), end: +e }; } return wkNow.k; }
  function stSave() { if (stHold) return; const ks = Object.keys(st.wk).sort(); for (const k of ks.slice(0, Math.max(0, ks.length - WK_N))) delete st.wk[k]; Shramba.keep('tdgp-stats', JSON.stringify(st)); }
  // a copy of the progress after every race to the line (Shramba 'dirka', the last two kept: profil igralca d1), once the finish is saved
  const kopRace = (id) => setTimeout(() => { Shramba.snap('dirka', id).catch(() => { }); }, 1500);
  // [id, name, how to get it, progress: () => [now, goal]]
  // the tracks as the menu lists them: a road variant (Pikes Peak on its historic gravel) counts with its track, either road driven
  const trackCards = () => Core.TRACKS.filter(d => !d.variantOf && !nuTrack(d)), droveCard = (d) => Core.TRACKS.some(x => (x === d || x.variantOf === d.id) && st.tracks[x.id]);
  const ACH = [
    ['first', 'Prvi cilj', 'Pripelji do cilja prve dirke.'],
    ['win', 'Prva zmaga', 'Zmagaj na dirki.'],
    ['fromLast', 'Z zadnjega na prvo', 'Zmagaj na dirki z zadnjega štartnega mesta (vsaj deset avtov).'],
    ['cleanLap', 'Čist krog', 'Odpelji krog brez dotika ograje.'],
    ['cleanRace', 'Brez praske', 'Pripelji dirko do cilja brez dotika ograje in drugih avtov.'],
    ['pole', 'Prvi na štartu', 'Osvoji prvo štartno mesto v kvalifikacijah.'],
    ['fastLap', 'Najhitrejši krog', 'Odpelji najhitrejši krog dirke.'],
    ['hattrick', 'Hat-trick', 'Prvo štartno mesto, zmaga in najhitrejši krog na isti dirki.'],
    ['overtake', 'Napadalec', 'Na eni dirki pridobi osem mest.'],
    ['podium10', 'Deset stopničk', 'Stopi na stopničke desetkrat.', () => [st.podiums, 10]],
    ['wins10', 'Deset zmag', 'Zmagaj desetkrat.', () => [st.wins, 10]],
    ['km100', '100 kilometrov', 'Prevozi 100 km.', () => [st.km, 100]],
    ['km1000', '1000 kilometrov', 'Prevozi 1000 km.', () => [st.km, 1000]],
    ['allTracks', 'Popotnik', 'Pripelji do cilja na vsaki progi.', () => [trackCards().filter(droveCard).length, trackCards().length]],
    ['nring', 'Kralj Eifla', 'Pripelji do cilja v Nürburgu.'],
    ['champ', 'Prvak', 'Osvoji prvenstvo.'],
    ['legend', 'Legenda', 'Osvoji prvenstvo Legende.'],
    ['gold', 'Zlata medalja', 'Osvoji zlato medaljo v kronometru.'],
    ['allGold', 'Zlata zbirka', 'Osvoji zlato na vseh kronometrih.', () => [trackCards().filter(d => d.medals && st.goldT[d.id]).length, trackCards().filter(d => d.medals).length]],
    ['escape', 'Neulovljiv', 'Pobegni policiji čez prelaz.'],
    ['rain', 'Mojster dežja', 'Zmagaj v dežju.'],
    ['night', 'Nočna ptica', 'Zmagaj ponoči.'],
    ['drift', 'Kralj drsenja', 'Drsi tri sekunde brez prekinitve.'],
    ['jump', 'Letalec', 'Skoči 40 m daleč.'],
    ['speed', '300 km/h', 'Pelji 300 km/h.'],
    ['rich', 'Bogataš', 'V karieri zasluži 100.000 kovančkov.'],
    ['online', 'S prijateljem', 'Pripelji do cilja dirke s prijateljem.'],
    ['chal', 'Izziv sprejet', 'Premagaj prijateljev čas v izzivu.'],
    ['school', 'Učenec', 'Osvoji zlato medaljo v šoli vožnje.'],
    ['schoolAll', 'Diplomant', 'Osvoji zlato v vseh vajah šole vožnje.', () => [SCHOOL.filter(L => schoolRec(L).medal === 0).length, SCHOOL.length]],
  ];
  let achNew = [];   // (unlocked during the race on screen: listed on its results)
  function achGet(id) {
    const a = ACH.find(x => x[0] === id); if (!a || st.ach[id]) return;
    st.ach[id] = Date.now(); stSave(); achNew.push(id);
    achToast(tr('Nov dosežek: {0}', tr(a[1]))); Sfx.beep(1320, 0.1, 0.1); setTimeout(() => Sfx.beep(1760, 0.14, 0.1), 120);
  }
  // (a new achievement waits for a message of the race on the toast to go: never over a rule the player has to know)
  const achQ = [];
  function achToast(t) { achQ.push(t); if (achQ.length === 1) achPump(); }
  function achPump() { if (!achQ.length) return; if ($('toast').classList.contains('show') || (paused && screen === 'pause')) { setTimeout(achPump, 600); return; } toast(achQ[0], 3000); setTimeout(() => { achQ.shift(); achPump(); }, 3200); }   // (not over the pause either: P1A, toastHold)
  const achLine = () => { const L = achNew.map(id => tr(ACH.find(a => a[0] === id)[1])); achNew = []; return L.length ? tr(' Novi dosežki: {0}.', L.join(', ')) : ''; };
  // per race: the drift under way, wall or car contact (this lap, this race), the laps counted, pole position for this race
  let stRun = { drift: 0, lapWall: false, lapAP: false, wall: false, car: false, laps: 0, pole: false, done: false };
  function stDrive(P, dt) {   // after each physics step of a race
    if (phase !== 'racing' || P.finished) return;
    const dk = Math.abs(P.speed) * dt / 1000, wk = wkCur(); st.km += dk; st.wk[wk] = (st.wk[wk] || 0) + dk; st.time += dt;
    const v = P.speed * 3.6; if (v > st.vmax) st.vmax = v; if (v >= 300) achGet('speed');
    if (Math.abs(P.beta || 0) > 0.35 && P.speed > 12 && !P.air) { stRun.drift += dt; if (stRun.drift >= 3) achGet('drift'); }
    else { if (stRun.drift > st.drift) st.drift = stRun.drift; stRun.drift = 0; }
    if (P.hitWall > 0.5) { stRun.lapWall = true; stRun.wall = true; }
    if (rap.on) stRun.lapAP = true;   // (the red flag's autopilot drove some of this lap: no clean lap of the player's)
    if (P.hitCar > 0.5) stRun.car = true;
    if (P.lapTimes.length > stRun.laps) { stRun.laps = P.lapTimes.length; if (!stRun.lapWall && !stRun.lapAP && !race.timeTrial) achGet('cleanLap'); stRun.lapWall = stRun.lapAP = false; }   // (a lap done without the wall)
    if (st.km >= 100) achGet('km100'); if (st.km >= 1000) achGet('km1000');
  }
  // a race to the line (not online): the counts and the achievements of the finish (pos of n, the fastest lap of the race)
  // A race without rivals (the menu's Opponents 0): a run to the line, a race and a track driven, but no place won (no win, podium,
  // fastest lap of the race or achievement of a finish among rivals)
  function stRace(pos, n, fl) {
    if (stRun.done) return; stRun.done = true;
    const P = race.player, id = track.def.id, rv = n > 1;
    st.races++; st.tracks[id] = (st.tracks[id] || 0) + 1; kopRace(id);
    if (rv) { if (pos === 1) st.wins++; if (pos <= 3) st.podiums++; if (fl) st.fl++; }
    achGet('first');
    if (rv && pos === 1) { achGet('win'); if (P.grid >= n && n >= 10) achGet('fromLast'); if (race.rain) achGet('rain'); if (S.tod === 'night') achGet('night'); if (stRun.pole && fl) achGet('hattrick'); }
    if (rv && fl) achGet('fastLap');
    if (rv && !stRun.wall && !stRun.car) achGet('cleanRace');
    if (rv && P.grid - pos >= 8) achGet('overtake');
    if (st.podiums >= 10) achGet('podium10'); if (st.wins >= 10) achGet('wins10');
    if (id === 'nring') achGet('nring');
    if (trackCards().every(droveCard)) achGet('allTracks');
    stSave();
  }
  // a race the player retired from (Odstopi: the results say Odstop): a race entered and ended, as the career counts it (and as a run from the
  // police ended by an arrest is one), but never a finish: no win, podium or fastest lap, no track raced to the line, no achievement of the
  // finish (Prvi cilj, Brez praske ...), no record of the race (its time, its place). What was driven counts as driven, as in a race left
  // from the pause: the km and the time, the top speed, the drift, the jump, the laps' achievements (stDrive), each whole lap (its record,
  // the lap's ghost)
  function stRetired() {
    if (stRun.done) return; stRun.done = true;
    st.races++; stSave();
  }
  if (!isObj(records.champ)) records.champ = {};   // per series: best = the best final place, titles = championships won
  for (const id in records.champ) { const r = records.champ[id]; if (!isObj(r) || !CHAMPS.some(c => c.id === id)) { delete records.champ[id]; continue; }
    if (!(Number.isInteger(r.best) && r.best > 0)) delete r.best; if (!(Number.isInteger(r.titles) && r.titles > 0)) delete r.titles; }

  /* ---------------- helpers ---------------- */
  const _hexCss = new Map(), hexCss = (h) => { let s = _hexCss.get(h); if (s === undefined) { s = '#' + h.toString(16).padStart(6, '0'); if (_hexCss.size < 512) _hexCss.set(h, s); } return s; };   // (memoized: the minimap asks for each rival's colour every frame, drawMinimapOpen; a new string each time fed the garbage collector)
  function fmt(t, pad) {
    if (!(t >= 0) || !isFinite(t)) return pad ? '--:--.---' : '-:--.---';
    const m = Math.floor(t / 60), s = t - m * 60;
    const ss = s.toFixed(3).padStart(6, '0');
    return (pad ? String(m).padStart(2, '0') : m) + ':' + ss;
  }
  // (its end on the clock: in a race hudCol moves it on while the toast waits for room in the column, by TOAST_WAIT s at most: what waits
  // longer is not shown any more; tag: what it is about, e.g. 'pit': gone with the pit stop's autopilot, pitFree)
  function toast(txt, ms, tag) {
    if (inStep && paused) toastHeld = null;   // (P1A: the race's newer toast while paused, online or a simulated step: on resume the one held before it not back over it)
    const el = $('toast'); el.textContent = txt; el.classList.add('show'); toastEnd = performance.now() + (ms || 2600); toastCap = toastEnd + TOAST_WAIT * 1000; toastTag = tag || ''; el.classList.toggle('tap', tag === 'zvok');
    clearTimeout(toast._t); const tick = () => { const left = toastEnd - performance.now(); if (left > 1) toast._t = setTimeout(tick, left); else { el.classList.remove('show'); toastTag = ''; } };
    toast._t = setTimeout(tick, ms || 2600); hudCol(0);
  }
  function toastOff(tag) { if (tag && toastTag !== tag) return; clearTimeout(toast._t); $('toast').classList.remove('show', 'wait'); toastTag = ''; }   // (tag: only a toast about that)
  const TOAST_WAIT = 6;
  let toastEnd = 0, toastCap = 0, toastTag = '';
  // P1A: a race's toast (a new achievement, a notice) is not shown over the pause: held there with the time it had left (toastHold, pause)
  // and shown again as the race goes on (toastBack, resume), for TOAST_BACK s at least; a toast of the pause's own buttons shows as ever
  // (the race's own newer toast while paused, as online, where the race goes on, drops the one held: the newest stays)
  const TOAST_BACK = 1.5;
  let toastHeld = null, inStep = false;   // (inStep: a race step running, stepRace: a toast from it is the race's)
  function toastHold() { const el = $('toast'); if (!el.classList.contains('show')) return; toastHeld = { txt: el.textContent, left: toastEnd - performance.now(), tag: toastTag }; clearTimeout(toast._t); el.classList.remove('show', 'wait'); toastTag = ''; }
  function toastBack() { const h = toastHeld; toastHeld = null; if (h) toast(h.txt, Math.max(h.left, TOAST_BACK * 1000), h.tag); }
  // Nastavitve · Zvok: Izklop (kept from then on) silences the race alone: the garage has a switch of its own and still plays, so it looks like a
  // fault. The first race of a visit says so, once no other toast is up, and a tap on the toast turns the sound on (bindUI); the choice is
  // the player's, so nothing is turned on by itself
  let sndNoteT = 0;
  function sndNote(n) {
    clearTimeout(sndNoteT); let told = false; try { told = sessionStorage.getItem('tdgp-zvok-told') === '1'; } catch (_) { told = sndNote.told; }
    if (S.sound || told || !race || bg !== 'race' || n > 60) return;
    if (paused || screen !== 'none' || $('toast').classList.contains('show')) { sndNoteT = setTimeout(sndNote, 500, n + 1); return; }
    sndNote.told = true; try { sessionStorage.setItem('tdgp-zvok-told', '1'); } catch (_) { /* no storage */ }
    toast(tr('Zvok igre je izklopljen. Dotakni se tukaj za vklop.'), 10000, 'zvok');
  }
  function showMsg(txt, cls, dur) {
    const el = $('h-msg'); el.textContent = txt; el.className = 'show ' + (cls || ''); msgT = dur || 1.6;
  }
  // the green flag's message still on. To the leader it comes in the very step that begins the new lap, and that lap's own big messages (BOKSI V
  // TEM KROGU, ZADNJI KROG!) came in the same frame's HUD, over it before it was ever drawn: they wait until it has had its time
  const greenMsg = () => msgT > 0 && $('h-msg').textContent === tr('ZELENA ZASTAVA!');
  function vibrate(ms) { if (S.vibrate) Input.vibrate(ms); }
  function hap(k) { if (S.vibrate) Input.buzz(k); }   // (a pattern of Core.HAPTIC by its name: the pits' moments, pitHap)

  // started from the home screen as an installed app (manifest.webmanifest), not in a browser tab. Decided once at the start:
  // later, Chrome on Android also reports display-mode full screen for a browser tab in full screen (the Celoten zaslon button).
  const APP = matchMedia('(display-mode: fullscreen), (display-mode: standalone)').matches || navigator.standalone === true;
  const installedApp = () => APP;

  /* ---------------- screens ---------------- */
  // a row of choices wider than its panel (a narrow phone; the pause panel on a phone on its side): smaller letters, then smaller still; in the
  // settings and the pause, lists that scroll, a row too wide even so (a narrow phone, a wide font: the five versions of the knocks, one row
  // then, in DejaVu Sans 305 px on a panel 296 px wide, the last one cut off; today the four of Preizkus's Starejše različice or the two
  // long choices of Odpadlo kolo) wraps its choices onto two lines, in the middle size, half of them on each (four: two and two, two: one
  // under the other; --wb the share of a line each starts from)
  function fitSegs() {
    const sc = document.querySelector('.screen.show'); if (!sc) return;
    for (const g of sc.querySelectorAll('.seg')) {
      g.classList.remove('tight', 'tighter', 'wrap'); if (!g.offsetParent || g.scrollWidth <= g.clientWidth + 1) continue;
      g.classList.add('tight'); if (g.scrollWidth <= g.clientWidth + 1) continue;
      g.classList.remove('tight'); g.classList.add('tighter'); if (g.scrollWidth <= g.clientWidth + 1 || !g.closest('#s-settings, #s-pause')) continue;
      g.classList.remove('tighter'); g.classList.add('tight', 'wrap'); g.style.setProperty('--wb', (100 / Math.ceil(g.children.length / 2) - 3) + '%');
    }
  }
  // the results of a big field (22 cars, the Nordschleife's 100), race and qualifying: the table scrolled so the player's own row is in the middle of it
  function meMid(w) { const me = w && w.querySelector('tbody tr.me'); if (!me) return;
    w.scrollTop = 0; const a = w.getBoundingClientRect(), b = me.getBoundingClientRect(), y = b.top - a.top - (w.clientHeight - b.height) / 2; if (y > 0) w.scrollTop = y; }
  function resMe() { meMid($('res-table').parentElement); }
  // the championship's standings, 20 cars: the same (the final standings from the top: the place and the winner stand there)
  function chMe() { const w = $('ch-body'); w.scrollTop = 0; if (!w.querySelector('.ch-final')) meMid(w); }
  function showScreen(name) {
    screen = name;
    if (name === 'results') $('res-view').classList.toggle('off', !(race && race.player) || !!(mp && mp.race));   // (Ogled vozila: the player's car; online the race goes on)
    const sid = menuOn && (name === 'title' || name === 'track') ? 'menu' : name;   // (the menu stands for the title and the track screen)
    for (const s of document.querySelectorAll('.screen')) s.classList.toggle('show', s.id === 's-' + sid);
    if (menuOn) { if (sid === 'menu') Menu.show(name); else Menu.hide(); }
    fitSegs();
    if (name !== 'none') garSoon();   // (the garage loaded in the background, js/garage.js EMB)
    if (name === 'car') carTapLay();   // (the car's tap: over it once the screen is laid out)
    if (name === 'champ') chMe();
    if (name === 'results') { resSave(); resPrvi(); lpRes(); svRes(); resMe(); Shramba.persist(); }   // (the offer to save the profile first: the table's height with it; the browser asked once a visit to keep the saved game, js/shramba.js)
    if (name === 'settings') { profNote(); svSet(); }
    if (name === 'title' || name === 'track') svFlush();   // (Svetovna lestvica: the queue sent when the menu opens)
    if (lpZ && (name === 'title' || name === 'track' || name === 'board')) { const z = lpZ; lpZ = null; setTimeout(() => lpOpen(z), 0); }   // (a friend's link opened in a race: now)
    const inRace = name === 'none';
    $('hud').classList.toggle('off', !(bg === 'race' && (name === 'none' || name === 'pause')));
    $('touch').classList.toggle('off', !(bg === 'race' && name === 'none' && phase !== 'finish' && phase !== 'done'));
    $('btn-pause').classList.toggle('off', !(bg === 'race' && inRace));
    Napake.dirka(bg === 'race' && !(mp && mp.race));   // (Orodje za napake: the flag button beside the pause button; not in a race with a friend)
    // (a screen over the race, the pause too: no rescue button and no VOZILO UNIČENO banner with its Odstopi / Ponovi seen through it,
    // where the menu's own buttons take the tap; the first HUD frame after it puts the banner back)
    if (!inRace) { $('btn-rescue').classList.add('off'); $('h-wreck').classList.remove('show'); wreckKey = ''; }
    if (inRace) requestAnimationFrame(() => Input.layout());
    hudCol(0);
  }
  function refreshSegs() {
    for (const seg of document.querySelectorAll('.seg')) {
      const key = seg.dataset.set; if (!key) continue;   // (upgrade rows mark their own selection)
      const val = key === 'shadows' ? (shadowsOn() ? 1 : 0) : key === 'wing' || key === 'gear' ? setupOf(S.track)[key] : S[key];   // (shadows: what is on screen, also when adaptive() switched them off; the set-up: the chosen track's)
      for (const b of seg.querySelectorAll('button')) b.classList.toggle('sel', String(val) === b.dataset.v);
    }
    { const v = +S.crV, old = v === CR_OLD, nv = (race && race.player ? race.player.phys : physOf()) === 'nova';   // (Trki med avti: the chosen version in a sentence under its row; Stara, the old knock: Preizkus' rows over the versions' numbers dimmed (they keep
      // their choice for the other versions) and its note says so; Razbijanje: odboji in vrtenje ob trku the other way round: only the old knock has it; Nova fizika
      // (the race's own while one runs: it keeps the physics it started with, these rows act at once): Zdrs po trku and Ujem gum dimmed too, the classic physics'
      // (the new physics' own tyres lose their grip to a knock and catch its push). The sentences and the names by crV: Realistična (5) after Stara (4),
      // its rows of Preizkus as the other versions' (Core kvMake puts them over its numbers). The names are the buttons': the row Trki has Realistično (5) and
      // Kot zdaj (0, Simulacija), the older four (1 to 4) are a row of Preizkus (Starejše različice), named in the note when one of them is chosen
      for (const k of CR_ROWS.concat('xBump')) { const g = document.querySelector(`#s-settings [data-set="${k}"]`), r = g && g.closest('.row'); if (r) r.classList.toggle('nbx', k === 'xBump' ? !old : old || (nv && (k === 'crGl' || k === 'crSl'))); }
      { const g = document.querySelector('#s-settings [data-set="crTf"]'), r = g && g.closest('.row'); if (r) r.classList.toggle('tfx', v !== CR_REAL); }   // (Trk s prometom: Realistična's own, dimmed with the other versions (they have the old touch))
      $('crv-note').textContent = (v >= 1 && v <= CR_OLD ? tr('Izbrana je starejša različica iz Preizkusa ({0}).', tr(['Kot zdaj', 'Arkadna', 'Mehka', 'Kaskaderska', 'Stara', 'Realistično'][v])) + ' ' : '') +
        tr(['Trki kot do zdaj (različica Simulacija): vsak avto s svojo pravo težo, malo odboja, drgnjenje ob stiku, zasuk po mestu udarca; udarec v zadnji vogal te lahko zavrti.', 'Kot v arkadnih igrah: tvoj avto šteje 1,7-krat svojo težo, tekmeci se umaknejo, več odboja, gladki boki, tebe trk le malo zasuka.',
        'Mehak stik: malo odboja in zasuka, avta se drgneta, težko te zavrti.', 'Močni trki: več odboja in zasuka, avti se hitro zavrtijo, oprijem se vrne pozneje.', 'Trki kot prej (za primerjavo): okrogla konca, velik sunek smeri ob vsakem dotiku.',
        'Kot pravi trk: udarec avto zavrti, kamorkoli ga zadene, po hudem trku dlje drsi vstran, od ograje se odbije kot togo telo, lahek predmet (stožec, guma, bala) ga upočasni po svoji masi.'][v]);
      $('cr-note').textContent = old ? tr('Izbrana je različica Stara (trki kot prej): vrstice spodaj ne veljajo.') : tr('Vrstice spodaj spremenijo izbrano različico ({0}); Privzeto pusti njeno vrednost.', tr(['Kot zdaj', 'Arkadna', 'Mehka', 'Kaskaderska', 'Stara', 'Realistično'][v])) + (nv ? ' ' + tr('Zdrs po trku in Ujem gum veljata le pri klasični fiziki (Nova to naredi s svojimi gumami).') : ''); }
    document.querySelectorAll('.tiltrow').forEach(r => r.classList.toggle('off', S.control !== 'tilt'));
    $('tilt-sens').value = S.tiltSens; $('tilt-sens-v').textContent = S.tiltSens + '°';
    $('tilt-inv-btn').classList.toggle('primary', !!S.tiltInvert);
    $('ctrl-help').textContent = tr((S.control === 'buttons' ? CTRL_HELP_CS : CTRL_HELP[S.control]) || '');
    { const d = Core.TRACKS.find(x => x.id === S.track) || Core.TRACKS[0], r = rec(d.id), nm = Lang.of(d, 'name');   // the selected track and its record first (short screens may cut the end of the hint)
      const wx = tr(S.weather === 'rain' ? ' · dež' : S.weather === 'storm' ? ' · nevihta' : S.weather === 'random' ? ' · morda dež' : S.weather === 'change' ? ' · menljivo vreme' : '') + tr(seaHere(d) === 'autumn' ? ' · jesen' : seaHere(d) === 'winter' ? ' · zima' : '') + tr(S.tod === 'dusk' ? ' · večer' : S.tod === 'night' ? ' · noč' : S.tod === 'dawn' ? ' · jutro' : '');
      if (isTT(d)) { $('title-hint').textContent = tr('Proga: {0}', nm) + (r.bestTime ? tr(' (osebni rekord {0})', fmt(r.bestTime, true)) : tr(' (še brez časa)')) + '.'; $('title-sub').textContent = nm + tr(' · kronometer · brez nasprotnikov'); }
      else if (modeOf(d) === 'traffic' || modeOf(d) === 'police') { const pol = modeOf(d) === 'police';
        $('title-hint').textContent = tr('Proga: {0}', nm) + (r.bestRace ? tr(pol ? ' (najhitrejši pobeg {0})' : ' (najboljši čas {0})', fmt(r.bestRace, true)) : '') + '.';
        $('title-sub').textContent = nm + tr(pol ? ' · beg pred policijo · odprta cesta' : ' · dvoboj z enim tekmecem · promet na cesti') + wx; }
      else if (upRace(d)) { $('title-hint').textContent = tr('Proga: {0}', nm) + (r.bestRace ? tr(' (najboljša dirka {0})', fmt(r.bestRace, true)) : '') + '.'; $('title-sub').textContent = nm + tr(' · dirka na vrh · {0} nasprotnikov', rivN(d)) + wx; }
      else { $('title-hint').textContent = tr('Proga: {0}', nm) + (r.bestLap ? tr(' (rekord kroga {0})', fmt(r.bestLap, true)) : '') + '.'; $('title-sub').textContent = nm + ' · ' + lapWord(lapsOf(d)).toLowerCase() + tr(' · {0} nasprotnikov', rivN(d)) + wx + (S.length === 'endurance' ? tr(' · vzdržljivostna') : '') + (S.fuel && d.pit ? tr(' · gorivo') : ''); } }
    $('title-hint').textContent += tr(' Upravljanje: {0}. Spremeniš v nastavitvah.', tr(CTRL_NAME[S.control])) + (records.bestLap ? tr(' Rekord kroga: {0}.', fmt(records.bestLap, true)) : '');
    { const el = $('set-name'); if (el && document.activeElement !== el) el.value = S.name; }
    { const d = champDef(); $('btn-champ').textContent = tr('Prvenstvo') + (d && !champDone() ? ' · ' + (champ.rounds.length + 1) + '/' + d.tracks.length : ''); }
    $('btn-career').textContent = tr('Kariera') + (inCareer() ? ' · ' + eur(career.money) : '');
  }
  // how many rivals a race on the track has with the chosen car (the number chosen in the menu, rivSet, else its own field size, def.raceRivals /
  // def.rivals; a big vehicle's field with no fill: fewer, Core.fieldSize)
  const rivN = (d) => { const M = Core.MODELS[S.car], n = rivSet(d); return Core.fieldSize(M.oneMake ? null : M, n >= 0 ? n : d.raceRivals || d.rivals || NUM_AI); };
  // the rivals chosen in the menu (Opponents, S.rivals: 0 alone, up to RIV_MAX), at most what the track's start and its finish take
  // (def.maxRivals: Pikes Peak's summit, the parking past the line of a few roads; tests/rivals-n.test.js); -1: the track's own field, as
  // before the choice and at a TRUCK DEPOT race (its stars are by the place in its own field). In the career too since 24. 12. 2026 (the
  // user's decision): a field smaller than the track's own pays its share of the prize (rivShare)
  const rivMax = (d) => Math.min(RIV_MAX, d && d.maxRivals || RIV_MAX);
  const rivSet = (d) => S.rivals >= 0 && !(inCareer() && kDepo) ? Math.min(S.rivals, rivMax(d)) : -1;
  // the share of a career prize for a field of n rivals picked in the menu (race.rivK; 1 for any other race): the track's own field or more the
  // whole, a smaller one its part (5 of 21: 5/21), none for a race alone; under half of it the win is none for the career's path (first wins, goals)
  const rivShare = (d, n) => { const M = Core.MODELS[S.car]; return clamp(n / Math.max(1, Core.fieldSize(M.oneMake ? null : M, d.raceRivals || d.rivals || NUM_AI)), 0, 1); };
  function shadowsOn() { return !!S.shadows && !autoNoShadows; }
  // the cheaper shadows (Render.applySettings' shadowLite: five look-ups into a 1024 map instead of PCF's 17 into Visoka's 2048): on a
  // phone (a coarse pointer) from the start, elsewhere a step adaptive() takes before none at all. Tests set tdgp-noadapt and keep the full ones
  function shadowLite() { return shadowsOn() && !noAdapt && (phoneSh || autoShLite); }
  // adaptive graphics detail (LOD): the tier the world is built at. 0 = NIZKA (the phone budget, up to ~300 draw calls and ~900k vertices),
  // 1 = SREDNJA, 2 = VISOKA (today's full detail, a no-op). 'Samodejno' picks a tier from the device (autoTier, set at start-up and nudged by
  // adaptive()). Tests set tdgp-noadapt and so freeze 'Samodejno' to VISOKA, keeping the golden worlds the full-detail reference.
  let autoTier = 2;
  function detailTier() {
    switch (S.detail) { case 'low': return 0; case 'med': return 1; case 'high': return 2; }
    return noAdapt ? 2 : autoTier;
  }
  // the runtime draw-distance (metres) for the cull of far vegetation at a tier: VISOKA off (Infinity → nothing culled, identical to before),
  // SREDNJA a long distance, NIZKA a shorter one. adaptive() scales it between these for the frame rate (detailDistK).
  let detailDistK = 1;
  const TIER_DIST = [165, 320, Infinity];   // NIZKA / SREDNJA / VISOKA — runtime far-vegetation cull distance (metres)
  function detailDistFor(tier) { const base = TIER_DIST[tier]; return base === Infinity ? Infinity : base * detailDistK; }
  function applyDetailDist() { Render.setDetailDist(detailDistFor(detailTier())); }
  // the device's graphics tier for 'Samodejno', read once at start-up from the GPU name (WEBGL_debug_renderer_info) and the device hints:
  // known weak mobile/integrated GPUs start at NIZKA, known strong ones at VISOKA, the rest fall back to the core/memory hint. During play
  // adaptive() only tightens the runtime draw distance (it never rebuilds), so this initial choice is what the world is built at.
  function gpuTier() {
    let s = '';
    try { const c = document.createElement('canvas'); const gl = c.getContext('webgl') || c.getContext('experimental-webgl');
      if (gl) { const e = gl.getExtension('WEBGL_debug_renderer_info'); s = String((e ? gl.getParameter(e.UNMASKED_RENDERER_WEBGL) : '') || '').toLowerCase(); } } catch (_) { }
    if (!s) return null;
    if (/mali-[4t]|mali-g3|mali-g5|adreno \(tm\) [1-5]\d\d|adreno [1-5]\d\d|powervr|videocore|apple a[0-9]\b|apple a1[0-2]\b|(hd|uhd) graphics/.test(s)) return 0;   // weak mobile / integrated
    if (/rtx|radeon rx|geforce|apple m[1-9]|apple a1[3-9]|adreno \(tm\) [78]\d\d|adreno [78]\d\d/.test(s)) return 2;   // strong desktop / recent mobile
    return 1;   // named but unknown: the middle
  }
  function initAutoTier() { try { const t = gpuTier(); autoTier = t != null ? t : (lowEnd ? 1 : 2); } catch (_) { autoTier = lowEnd ? 1 : 2; } }
  // the picture's settings to the renderer only when they change (it builds every shader again: a language or a sound switch must not)
  let rsKey = '';
  function renderSettings() { const rs = { quality: S.quality, shadows: shadowsOn(), shadowLite: shadowLite(), camera: S.camera, carDetail: S.carDet }, k = JSON.stringify(rs); if (k !== rsKey) { rsKey = k; Render.applySettings(rs); } Render.setSaver(saverOn()); applyDetailDist(); }
  // the battery saver (Varčevanje z baterijo): 30 frames a second and a lower resolution; 'auto' while the battery is at 20 % or less and not
  // charging (where the browser tells: Chrome; elsewhere 'auto' stays off)
  let batLow = false;
  const saverOn = () => S.saver === 'on' || (S.saver === 'auto' && batLow);
  try { if (navigator.getBattery) navigator.getBattery().then((b) => { const up = () => { const was = saverOn(); batLow = !b.charging && b.level <= 0.2; if (saverOn() !== was) { renderSettings(); perf.sum = perf.n = 0; if (saverOn()) toast(tr('Baterija je skoraj prazna: varčni način (30 sličic na sekundo, nižja ločljivost).'), 3600); } };
    up(); b.addEventListener('levelchange', up); b.addEventListener('chargingchange', up); }).catch(() => { }); } catch (_) { }
  // Razbijanje · nov način: the switches of its physics (Core), all off online
  const xPhys = (net) => net ? { net: 1 } : { roll: +S.xRoll, bump: +S.xBump, ai: +S.xAi, glass: 1 };   // (glass: the broken glass on the road, Race._glassStep: always laid in a local race (P5); it takes grip only with damage Vklop; net: a race with a friend, Core XR.net: no steering pull after a knock, a barrier dents the knocked corner alone)
  const testOf = (net) => { if (net) return NET_KV && mp && mp.race && mp.race.cv === 6 ? { cv: 6 } : {}; const L = (k) => TEST_LV[k][+S[k]];   // (Preizkus: the rivals and the knocks; Trki med avti: the version, cv 1-6 as Core's KV_IDS (crV + 1), the rows of Preizkus over its numbers (Core leaves them out with Stara); online nothing of this menu, where all phones must drive the same: the default, or the race's own Realistična, the host's choice sent to all, NET_KV)
    return { aiSpr: L('tAiSpr'), aiFol: L('tAiFol'), aiPush: L('tAiPush'), aiSide: L('tAiSide'), aiKerb: L('tAiKerb'), cv: +S.crV + 1, cPm: L('crPm'), cE: L('crE'), cMu: L('crMu'), cYaw: L('crYaw'), cGl: L('crGl'), cSl: L('crSl'), cFx: L('crFx'), deb: +S.debris ? null : 0, pull: +S.pullAll ? null : 0, tf: +S.crTf || null }; };
  function applySettings() {
    renderSettings();
    Render.cam.userZoom = +S.zoom;
    const xd = +S.dmgDet && +S.damage > 0 ? 1 : 0;   // (Podrobnosti poškodb · Podrobne: Razbijanje's look whole (paket P1); its physics stay its own rows', off: xPhys)
    Render.setCrash({ body: +S.xBody || xd, paint: +S.xPaint || xd, detail: S.carDet === 'high' ? 'full' : 'lite', parts: +S.xParts || xd, drag: +S.xDrag || xd, dust: +S.xDust || xd });   // (Razbijanje · nov način: off by default; switched during a race the cars are built again)
    Core.setCrash(xPhys(race && race.player && race.cars.some(c => c.net)));   // (the rollover, the knocks, the attack, the handling: never online (a friend's car: net), where both phones must drive the same)
    Core.setTest(testOf(race && race.player && race.cars.some(c => c.net)));   // (Preizkus: tekmeci in trki, at once: the spread of the rivals' paces from the next race, it is dealt out when the race is made)
    Render.cam.userBack = [0, 2, 5, 7, 10, 15, 20][+S.carLow] || 0;   // (Položaj avta: avto v sliki toliko metrov bolj zadaj/nižje; kamera za avtom, kjer zaslon nima prostora, sorazmerno manj: Render updateCamera)
    Render.cam.shOn = { hit: +S.camShake, land: +S.camLand, kerb: +S.camKerb, mis: +S.camMis };   // (Tresenje kamere: ob trku, ob pristanku po skoku, na robnikih, v misijah)
    Render.cam.userTilt = 0.3;   // (kamera za avtom je vedno 30 % manj nagnjena navzdol: gleda dlje naprej po cesti, razdalja ostane ista; brez nastavitve)
    Comm.setEnabled(!!+S.comm); Comm.setSpeech(!!+S.sound); Comm.setNotes(+S.codrv === 1); Comm.setEngineer(!!+S.engV);   // (codrv 2: the co-driver's captions only)
    // (the voices: the commentator's, the co-driver's (the engineer's too), every one English whatever the page's language)
    Comm.setOnVoice(v => { const el = $('comm-voice'); if (el) el.textContent = !v.any ? tr('Ta brskalnik ne podpira govora – komentatorja ne bo slišati.') : tr('Glas: {0} ({1})', v.name || tr('privzeti angleški'), v.lang) + tr(v.male ? ' – moški' : ' – nižji ton') + (v.rec ? tr(' · sovoznik: posnet glas') : v.codrv ? tr(' · sovoznik in inženir: {0}', v.codrv) : '') + tr(' · vsi glasovi govorijo angleško (tudi policijski radio)'); });
    Input.setMode(S.control);
    Input.setOptions({ autoGas: !!S.autoGas, tiltSens: S.tiltSens, tiltInvert: !!S.tiltInvert, vibrate: +S.vibrate || 0 });   // (vibrate: the level, Osnovno Core.HAPTIC's basic patterns and the single pulses, Vse all of them)
    Sfx.setEnabled(!!S.sound);
    if (window.SfxOkolje) SfxOkolje.set(S.amb, !!+S.sound, saverOn);   // (the sounds by the road: Izklop / Tiho / Normalno / Glasno, the battery saver)
    if (race && race.player) race.player.assist = Core.ASSISTS[S.assist];
    refreshSegs();
  }
  // the weather: dry, rain, or at random for every race (rain more often in the Ardennes, the Eifel and the Julian Alps in the autumn, less in the Andes);
  // the title demo rains only with 'rain'
  const RAIN_P = {};   // the chance of rain per track (else 0.35; the real tracks' own: rainP in js/tracks/<id>.js)
  for (const d of (typeof TRACK_DEFS !== 'undefined' ? TRACK_DEFS : [])) if (d.rainP != null && d.id != null && RAIN_P[d.id] == null) RAIN_P[d.id] = d.rainP;   // (the real tracks' own: def.rainP in js/tracks/<id>.js, tools/razdeli-proge.mjs)
  const RAIN_S = {};   // a track's own chance by the game's season, where its rain has a season (def.rainSeason: { summer, autumn, winter }; else RAIN_P all year)
  for (const d of (typeof TRACK_DEFS !== 'undefined' ? TRACK_DEFS : [])) if (d.rainSeason && d.id != null) RAIN_S[d.id] = d.rainSeason;
  const rainPOf = (id) => { const s = RAIN_S[id], sea = s && seaHere(Core.TRACKS.find(x => x.id === id)); return s && s[sea] != null ? s[sea] : (RAIN_P[id] || 0.35); };
  const rainOf = () => S.weather === 'rain' || S.weather === 'storm' ? 1 : (S.weather === 'random' || S.weather === 'change') && grand() < rainPOf(track && track.def.id) ? 1 : 0;
  // 'change': the weather changes during a race (on a circuit, or up the Vršič; Race opts weather): it starts dry and rains later on, or it starts wet,
  // the rain stops and the road dries (the racing line first). Somewhere between a fifth and a half of the race (by its usual length); a time trial: as 'random'
  let wxNext = null, wxWet = null;   // (tests: the weather of the next race; a changing one's start, wet or not, rolled when the menu shows it: rollWet)
  // the test mode (repeatable races, sklop 16): opened with the quick entry, every race of the visit the same race when started the same way.
  // The race's seed is the address's (?seme=<n>, else 1) and Race opts.repro draws its random events from it (Core: rand); here the weather
  // the settings leave to chance, Big Sur's mist and the lights' hold, from a stream of the same seed, new for every race (newRace). Online: no
  let repro = null;   // ({ seed, R }; tests: window.__game.repro)
  const grand = () => repro && repro.R ? repro.R() : Math.random();
  function weatherOf(d) {
    if (wxNext) { const W = wxNext; wxNext = null; return W; }
    if (S.weather === 'storm') return { rain: 1, wx: null, storm: true };   // (a thunderstorm: rain all the race, lightning and thunder)
    if (S.weather !== 'change' || isTT(d)) return { rain: rainOf(), wx: null };
    const wet = wxWet != null ? wxWet : grand() < 0.5, est = (d.open ? track.raceLen : track.len * lapsOf(d)) / 38;   // (an open road: its one run)
    wxWet = null;
    return { rain: wet ? 1 : 0, wx: { at: +(est * (0.2 + grand() * 0.3)).toFixed(1), dur: wet ? 25 : Math.round(30 + grand() * 30), to: wet ? 0 : 1 } };
  }
  const demoRain = () => S.weather === 'rain' || S.weather === 'storm' ? 1 : 0;
  // the title demo shows off one category: a vehicle of it picked at random once a visit (a category first, every one as likely; then the
  // same on every track, so its cars are built once), the AI in its field (Race opts.fieldModel; a one-make class: its own cars; one
  // without a field of its own: the four road cars). Not from Math.random: the tests that seed it keep their sequence
  let demoM = null;
  function demoField() {
    if (!demoM) {
      const rnd = () => { try { const a = new Uint32Array(1); crypto.getRandomValues(a); return a[0] / 4294967296; } catch (_) { return Math.random(); } };
      const cats = catList(), c = cats[Math.floor(rnd() * cats.length)], L = catCars(c.id); demoM = Core.MODELS[L[Math.floor(rnd() * L.length)]];
    }
    return demoM.oneMake ? { fieldModel: demoM, playerModel: demoM } : { fieldModel: demoM };
  }
  function setOption(key, v) {
    if (key === 'wing' || key === 'gear') {   // (the set-up of the chosen track)
      setupOf(S.track)[key] = +v; save(); refreshSegs();
      const d = Core.TRACKS.find(x => x.id === S.track), W = ['malo krila', 'srednje krilo', 'veliko krila'], G = ['kratke prestave', 'srednje prestave', 'dolge prestave'], U = setupOf(S.track);
      if (d) toast(tr('Nastavitev za {0}: {1}, {2}.', Lang.of(d, 'name'), tr(W[U.wing]), tr(G[U.gear])), 2400);
      return; }
    const num = ['crV', 'debris', 'wheelOver', 'pullAll', 'crTf', 'tAiSpr', 'tAiFol', 'tAiPush', 'tAiSide', 'tAiKerb', 'crPm', 'crE', 'crMu', 'crYaw', 'crGl', 'crSl', 'crFx', 'slide', 'teza', 'zoom', 'assist', 'difficulty', 'autoGas', 'autoBrake', 'notes', 'shadows', 'sound', 'amb', 'vibrate', 'camShake', 'camLand', 'camKerb', 'camMis', 'comm', 'codrv', 'damage', 'ghost', 'quali', 'tower', 'fuel', 'line', 'faults', 'slip', 'radio', 'engV', 'hlv', 'intro', 'music', 'menuCam', 'rivals', 'carLow', 'dmgDet', 'xBody', 'xPaint', 'xRoll', 'xBump', 'xAi', 'xParts', 'xDrag', 'xDust', 'xShake', 'zbIzz', 'zbSpomin', 'zbGold', 'zbDrag'];
    S[key] = num.includes(key) ? +v : v;
    if (key === 'season') { if (!SEAS.includes(S.season)) S.season = 'summer'; const id = race ? race.track.def.id : S.track; seaKeep(id); S.season = seaOf(id); if (!race) seaTrk = S.track; }   // (kept for the track at hand: a track of the north its own, Sever v snegu; def.noWinter: a winter is kept for the others, the summer here)
    if (key === 'lang') Lang.set(S.lang);   // (before the settings apply: what they write is in the new language)
    if (key === 'shadows') { autoNoShadows = autoShLite = false; perf.pending = perf.restore = false; perf.keep = perf.upLock = true; perf.trial = 0; }   // the player's own choice wins for the rest of the visit
    if (key === 'saver') { perf.sum = perf.n = 0; perf.good = perf.slow = 0; }   // (the frame times measured again from now)
    if (key === 'tower') { twCls(); if (tw) { tw.html = ''; tw.at = 0; } }
    if (key === 'line') Render.setLine(!!race && lineWant());
    if (key === 'tAiSpr' && race) toast(tr('Razpon hitrosti tekmecev velja od naslednje dirke.'), 2600);   // (dealt out when the race is made; the other rows of Preizkus act at once)
    if (key === 'wheelOver' && race) toast(tr('Odpadlo kolo: izbira velja od naslednje dirke.'), 2600);   // (the wheel rule is the race's own, set at its start: Race opts.wheelRule)
    if ((key === 'phys' || key === 'slide') && race) toast(tr('Fizika velja od naslednje dirke.'), 2600);
    if (key === 'teza' && race) toast(tr('Teža vozil velja od naslednje dirke.'), 2600);   // (a race keeps the weight it started with: its cars and its rivals' pace are made for it)   // (a race keeps the physics it started with: its rivals' pace and lines are worked out for it)
    save(); applySettings();
    if (key === 'lang') relang();
    if (key === 'pitCmp' && race && race.player) race.player.pitCmp = S.pitCmp;   // (the slicks for the next pit stop)
    if (key === 'codrv' && race && race.player) codrvInit();   // (the co-driver switched during a race: off, the captions, the voice; from the next call on)
    if (key === 'weather' && demo) { demo.setRain(demoRain()); if (!race) Render.setStorm(S.weather === 'storm'); }   // (a race keeps its weather; the next one gets the new setting)
    if (key === 'season' || key === 'tod') Render.setAtmos({ season: S.season, tod: S.tod });   // (the season and the time of day: at once, also on the title demo)
    if (key === 'season' && track && Render.worldStale) ensureTrack(track.def.id, () => { });   // (a world painted for the season (Vršič): built again in the new one)
    if ((key === 'weather' || key === 'mode' || key === 'length' || key === 'pkGhost' || key === 'pkRoad') && screen === 'track' && !menuOn) buildTrackScreen();   // (a time trial's records in the rain are its own, and a race's: the cards show them)
    if (key === 'control' && v === 'tilt') enableTilt(false);
  }
  // the language changed (Nastavitve): the page and what the game wrote on it again, in the new one; the screen the settings return to
  // is built again (the others are built when they open)
  function relang() {
    Lang.set(S.lang); Lang.apply(document.body);
    if (S.name === 'Igralec' || S.name === 'Player') { S.name = tr('Igralec'); save(); }   // (the default name, in the new language)
    updateFsButtons(); refreshSegs();
    if (race) { $('pause-restart').textContent = restartTxt(); $('h-rlbl').textContent = tr(race.pol ? 'POLICIJA' : 'MESTO'); fltKey = null; tyreKey = '-'; }   // (the failures' pills, the tyres' word: written again)
    chalBtn(); if (screen === 'chal') chalShow();   // (a challenge waiting: its button and card)
    if (screen === 'settings') profNote();   // (the note under Profil and the copies: written in the new language)
    if (typeof Najboljse !== 'undefined') Najboljse.osvezi();   // (Najboljše vožnje: an open list drawn again in the new language)
    const B = { car: buildCarScreen, upg: buildUpgScreen, track: buildTrackScreen, board: buildBoardScreen, champ: buildChampScreen, career: buildCareerScreen };
    if (B[settingsReturn]) B[settingsReturn]();
    if (mp) buildRoom();
    for (const k in hudCache) delete hudCache[k]; lapTxt = null;   // (the HUD writes its texts again, the lap too)
    fitSegs();   // (the rows of choices fitted again for the new words: Simulacija … Stara is wider than Simulation … Old; on a narrow phone it was cut off)
  }
  // the pause menu's restart: the climb or the stage again, the qualifying lap, the run from the police, the race
  const restartTxt = () => !race ? tr('Ponovi dirko') : race.chal ? tr('Poskusi znova') : race.timeTrial ? ttAgain(track.def) : race.quali ? tr('Ponovi krog') : race.pol ? tr('Ponovi beg') : tr('Ponovi dirko');
  function enableTilt(fromStart) {
    Input.requestTilt().then(res => {
      if (res !== 'granted') { toast(tr(res === 'denied' ? 'Dostop do senzorja nagiba je zavrnjen. Uporabi tipke ali volan.' : 'Ta naprava ne podpira nagiba. Uporabi tipke ali volan.'), 3600); return; }
      setTimeout(() => {
        if (!Input.tiltAlive() && !tiltWarned) {
          tiltWarned = true;
          toast(tr('Senzor nagiba ne pošilja podatkov. Odpri igro v celotnem brskalniku ali izberi tipke/volan.'), 4200);
        }
      }, 1600);
    });
  }

  /* ---------------- car select ---------------- */
  // The display order of the vehicles, the same everywhere (the car screen's arrows, LB / RB and its strip, the career's garage, the
  // championship's and the online picker): by category in Core.CATS' order, in each the cheapest first (the career price), then by id.
  // A retired vehicle (model.retired) is never listed. The car screen: the categories as chips over the showroom, the cars of the chosen
  // one as a strip (name, drive, the career's price or a tick); a chip picks the car last looked at in that category (else its first)
  // the traffic's cars (def.traffic: js/cars/promet.js) their own band at the end, Promet (only here: their class, M.cat, stays 'mali': the career's cups, fuel)
  const SHOW_CATS = Core.CATS.concat([{ id: 'promet', name: 'Promet' }]), cOf = (M) => M.def && M.def.traffic ? 'promet' : M.cat;
  const CAT_IDS = SHOW_CATS.map(c => c.id), catIx = (M) => { const i = CAT_IDS.indexOf(cOf(M)); return i < 0 ? CAT_IDS.length : i; };
  const priceOf = (id) => Core.CAREER.car[id] || 0;
  const ORDER = Core.MODELS.map((M, i) => i).filter(i => !Core.MODELS[i].retired).sort((a, b) => { const A = Core.MODELS[a], B = Core.MODELS[b];
    return catIx(A) - catIx(B) || priceOf(A.id) - priceOf(B.id) || (A.id < B.id ? -1 : A.id > B.id ? 1 : 0); });
  const catName = (M) => { const c = SHOW_CATS.find(x => x.id === cOf(M)); return c ? tr(c.name) : ''; };   // (in the chosen language: Mali avti, Small cars)
  const catCars = (cat) => ORDER.filter(i => cOf(Core.MODELS[i]) === cat);
  const catList = () => SHOW_CATS.filter(c => ORDER.some(i => cOf(Core.MODELS[i]) === c.id));
  const catPick = {};   // (the car last looked at in each category, this visit)
  // the car d steps on in the display order from the one chosen now (ok: only those it may be, e.g. the career's garage)
  function carStep(d, ok) {
    const L = ok ? ORDER.filter(i => ok(Core.MODELS[i])) : ORDER, n = L.length; if (!n) return S.car;
    const i = L.indexOf(S.car);
    if (i >= 0) return L[(i + d + n) % n];
    const j = ORDER.indexOf(S.car);   // (the car chosen now is not one of them: the next one of them from its place in the order)
    if (j >= 0) for (let s = 1; s <= ORDER.length; s++) { const k = ORDER[((j + d * s) % ORDER.length + ORDER.length) % ORDER.length]; if (L.includes(k)) return k; }
    return d > 0 ? L[0] : L[n - 1];
  }
  // the car to show for a category: the one last looked at there, else its first (ok: as carStep)
  function catFirst(cat, ok) { const L = catCars(cat).filter(i => !ok || ok(Core.MODELS[i])), k = catPick[cat]; return L.includes(k) ? k : L.length ? L[0] : S.car; }
  // the category d steps on from the chosen car's (only those with a car it may be): its car (catFirst)
  function catStep(d, ok) {
    const cats = catList().filter(c => catCars(c.id).some(i => !ok || ok(Core.MODELS[i]))), n = cats.length; if (!n) return S.car;
    const j = cats.findIndex(c => c.id === cOf(Core.MODELS[S.car])), c = cats[j < 0 ? (d > 0 ? 0 : n - 1) : (j + d + n) % n];
    return catFirst(c.id, ok);
  }
  // where the car screen goes back to (Nazaj, and Naprej's place): the title (Dirkaj), or the championship (its Izberi avto; the car the
  // player had there comes back when the one left on screen is not in the career's garage)
  let carFrom = 'title', carBefore = 0;
  function pickCar(k) {   // a car chosen on the car screen (a chip, the arrows, LB / RB, X / Y)
    if (!(k >= 0) || !Core.MODELS[k] || k === S.car) return;
    S.car = k; save(); buildCarScreen();
  }
  function carChip(i, sel) {
    const M = Core.MODELS[i], own = inCareer() && career.cars.includes(M.id);
    return '<button class="car-chip' + (sel ? ' sel' : '') + (own ? ' own' : '') + '" data-car="' + i + '"><b>' + esc(M.name) + '</b><span><i>' + esc(DRIVE_TAG[M.drive] || M.drive) + '</i>' +
      (inCareer() ? own ? '<em class="ok">✓</em>' : '<em class="pr">' + eur(priceOf(M.id)) + '</em>' : '') + '</span></button>';
  }
  // a row's chosen chip in the middle of the row (the row scrolls itself; nothing else on the page moves)
  function chipInView(row, el) { if (!row || !el || !row.clientWidth) return; const x = el.offsetLeft - (row.clientWidth - el.offsetWidth) / 2; row.scrollLeft = Math.max(0, Math.min(row.scrollWidth - row.clientWidth, x)); rowEdges(row); }
  function rowEdges(row) { const m = row.scrollWidth - row.clientWidth; row.classList.toggle('fl', row.scrollLeft > 2); row.classList.toggle('fr', row.scrollLeft < m - 2); }   // (a row's ends fade where there is more to scroll to)
  let stripKey = '';
  function buildCarNav(M) {
    const cats = $('car-cats'), strip = $('car-strip');
    if (!cats.children.length || cats.dataset.lang !== Lang.cur) { cats.innerHTML = catList().map(c => '<button class="cat-chip" data-cat="' + c.id + '">' + esc(tr(c.name)) + '</button>').join(''); cats.dataset.lang = Lang.cur; }   // (built anew in the other language)
    let cSel = null; for (const b of cats.children) { const on = b.dataset.cat === cOf(M); b.classList.toggle('sel', on); if (on) cSel = b; }
    const L = catCars(cOf(M)), key = cOf(M) + '|' + Lang.cur + '|' + (inCareer() ? career.cars.join() + '|' + career.money : '-');   // (the prices: 12.300 🪙 / 12,300 🪙)
    if (key !== stripKey) {   // (another category, or the career's garage changed: the strip anew; else only the chosen chip moves)
      const padOn = padSel && padSel.parentElement === strip;
      strip.innerHTML = L.map(i => carChip(i, i === S.car)).join(''); stripKey = key;
      if (padOn) padFocus(strip.querySelector('.car-chip.sel') || strip.firstElementChild);   // (the gamepad's highlight stays in the strip)
    }
    let sel = null; for (const b of strip.children) { const on = +b.dataset.car === S.car; b.classList.toggle('sel', on); if (on) sel = b; }
    const go = () => { chipInView(cats, cSel); chipInView(strip, sel); }; go(); requestAnimationFrame(go);   // (again once the screen is laid out)
    const n = L.indexOf(S.car);
    $('car-cat').textContent = catName(M) + (n >= 0 ? ' · ' + (n + 1) + '/' + L.length : '');
  }
  function buildCarScreen() {
    const M = Core.MODELS[S.car];
    if (ORDER.includes(S.car)) catPick[cOf(M)] = S.car;
    $('car-name').textContent = M.name;
    $('car-drive').textContent = DRIVE_TAG[M.drive] || M.drive;
    $('car-credit').textContent = tr(M.credit || (M.def && M.def.credit) || '');
    const st = Core.upgStats(M, upgOf(M.id)), nUp = upgCount(M.id);   // stats and power with this car's upgrades
    $('car-desc').textContent = tr(DRIVE_TXT[M.drive] || '') + '. ' + tr(CAR_DESC[M.id] || (M.def && M.def.desc) || '') + ' ' + tr('{0} KM', Math.round(st.kw * 1.36)) + (nUp ? tr(' (nadgrajen)') : '') + ', ' + M.mass + ' kg.';   // (a registered vehicle: its def's text)
    $('car-stats').innerHTML = statRows(M.stats, st);
    $('btn-upg').innerHTML = '<span>' + tr('Nadgradnje') + ' \u203a' + (nUp ? '<b class="upg-n">' + nUp + '/' + UPG_IDS.length * 3 + '</b>' : '') + '</span>';
    { const ch = carFrom === 'champ', own = ch ? bought(M.id) : owned(M.id), rent = own && (rentId() === M.id || (profilov(M.id) && maketaNajem === heirId(M.id))), pr = priceOf(M.id), el = $('car-price'), nb = $('car-next');   // (the career: the car's price, or in the garage, or rented for one race (not for the championship); a test profile's car: driven as well, so in the garage or rented there)
      el.className = 'car-price' + (inCareer() ? own ? ' own' : '' : ' off');
      el.textContent = inCareer() ? rent ? tr('Najet za eno dirko · imaš {0}', eur(career.money)) : own ? tr('V tvoji garaži · imaš {0}', eur(career.money)) : tr('Cena {0} · imaš {1}', eur(pr), eur(career.money)) : '';
      nb.dataset.act = !own ? 'car-buy' : ch ? 'car-champ' : 'to-track'; nb.textContent = !own ? tr('Kupi · {0}', eur(pr)) : ch ? tr('Izberi') : tr('Naprej'); nb.classList.toggle('poor', !own && career.money < pr);
      $('car-back').dataset.act = ch ? 'car-champ' : 'to-title';   // (from the championship: back to it)
      $('btn-upg').classList.toggle('off', !bought(M.id)); }
    $('car-colors').innerHTML = colOffer(colOf(M.id)).map((c, i) => '<button data-col="' + c + '" class="' + (c === colOf(M.id) ? 'sel' : '') + '" style="background:' + hexCss(PLAYER_COLORS[c]) + '" aria-label="' + tr('Barva {0}', i + 1) + '"></button>').join('');
    buildCarNav(M);
    Render.setShowCar(M, PLAYER_COLORS[colOf(M.id)], carNum(), deliOf(M.id), skodaKaze(M.id), stripeOf(M.id));
    refreshSegs(); carTapLay();
  }
  // the car on the turntable: a tap opens the garage with it (garageOpen). Its button over the car's place on the screen for a whole turn
  // (Render.showRect), kept between the rows and the panel (on its side: left of the panel, between the categories and the strip; upright:
  // under the strip, over the panel); the rows, the arrows and the panel stay over it; none where there is no room for it
  function carTapLay() {
    const b = $('car-garage'), r = screen === 'car' && Render.showRect(), pn = document.querySelector('#s-car .car-panel').getBoundingClientRect();
    if (!r || !pn.width) { b.classList.remove('on'); return; }
    const sc = $('s-car').getBoundingClientRect(), cats = $('car-cats').getBoundingClientRect(), strip = $('car-strip').getBoundingClientRect(), land = r.w > r.h;
    const x0 = Math.max(r.x0, sc.left + 4), x1 = Math.min(r.x1, (land ? pn.left : sc.right) - 6), y0 = Math.max(r.y0, (land ? cats.bottom : strip.bottom) + 6), y1 = Math.min(r.y1 + 30, (land ? strip.top : pn.top) - 6);   // (its hint under the car, on the ring, where there is room)
    const ok = x1 - x0 >= 60 && y1 - y0 >= 40; b.classList.toggle('on', ok); if (!ok) return;
    Object.assign(b.style, { left: Math.round(x0 - sc.left) + 'px', top: Math.round(y0 - sc.top) + 'px', width: Math.round(x1 - x0) + 'px', height: Math.round(y1 - y0) + 'px' });
  }
  // the garage (garaza.html) with the car screen's car in its colour: garaza.html?car=<id>&color=<rrggbb> (its money and cars are its own
  // test profile for now); its Nazaj comes back to this screen on that car (garageBack), the way this screen's Nazaj led kept for it
  // (sessionStorage GAR_KEY: the title, the new menu's track step, or the championship with the car the player had there)
  const GAR_KEY = 'tdgp-garaza';
  // the garage in the page (stran Odločitve, Matej 13. 11. 2026: no loading on each tap): garaza.html?vgrajena=1 in a frame over the game,
  // loaded in the background on the menus (garPre: once, right after the menu's first picture, the device idle, Matej 5. 12. 2026) and
  // kept, its scene built: a tap shows it at once (js/garage.js __garageEmbed.open), the game's picture still meanwhile (garOn); its Nazaj and
  // Izberi progo hide it (__garageClose: the career read again, then as garageBack). The phone's Back: its Nazaj. Offline (the saved game,
  // sw.js, has no garage) or a frame that never answers: the garage's page as before
  function garPre(now) {
    if (garF || location.protocol === 'file:' || navigator.onLine === false) return;
    if (!now && navigator.webdriver) return;   // (the tests: on the first tap)
    const f = garF = document.createElement('iframe'); f.id = 'garaza'; f.className = 'garaza off'; f.title = tr('Garaža'); f.setAttribute('aria-hidden', 'true');
    f.src = 'garaza.html?vgrajena=1' + (garLite() ? '&lahka=1' : ''); document.body.appendChild(f);
  }
  // (a weak phone, navigator.deviceMemory 2 GB or less, or the graphics on Retro: only the garage's scripts beforehand, its scene on the
  // tap; in a race (screen none) no scene is built: the frame waits, garSoon builds it back on the menus, js/garage.js __garageMay)
  const garLite = () => !!(navigator.deviceMemory && navigator.deviceMemory <= 2) || S.quality === 'retro';
  // (the demo behind the menus seen and moving: the scene not built then, its one long step, seconds on a phone, froze the picture
  // right after the menu came up, prijava 16. 12. 2026; built once a menu covers the demo (frame(), demoRest) or on the tap; its
  // scene built in steps, js/garage.js startSoon, the last steps, on the graphics card, only while no demo is seen and moving)
  const demoMoves = () => bg === 'demo' && !(menuOn && (screen === 'title' || screen === 'track') && Menu.covers());
  window.__garageMay = () => screen !== 'none' && !garLite() && !demoMoves();
  window.__garageHeavy = () => !demoMoves();
  const garWanted = () => { clearTimeout(garT); if (garWant && garOn) { const p = garWant; garWant = null; garF.contentWindow.__garageEmbed.open(p); } };   // (tapped while it loaded: the same load, opened now)
  window.__garageReady = () => { garReady = true; garWanted(); };
  window.__garageLoaded = () => { garLoaded = true; garWanted(); };   // (its scripts there, its scene not built: __garageMay)
  window.__garageClose = (r) => {
    garWant = null; clearTimeout(garT);   // (closed while still loading: not opened when it is ready)
    if (!garOn) return;
    garOn = false; garF.classList.add('off'); garF.setAttribute('aria-hidden', 'true'); try { window.focus(); } catch (_) { }
    Sfx.resume();   // (back from the garage, its own sound: the game's ready again)
    if (window.MenuIzbor) MenuIzbor.nazaj.drop('garaza');
    careerLoad(); maketaLoad(); last = performance.now();
    const o = garCtx; garCtx = null; garageBack({ o, avto: r && r.car, naprej: r && r.naprej });
  };
  // (on the menus, after the screen's first picture, the device idle: loaded then, its scene built when not yet; not in a race)
  function garSoon() {
    if (garSoonT || garReady || (garF && (!garLoaded || garLite()))) return;
    garSoonT = 1;
    const go = () => { garSoonT = 0; if (screen === 'none') return; if (!garF) garPre(); else if (garLoaded && !garReady && !garOn && !garLite() && !demoMoves()) try { garF.contentWindow.__garageEmbed.build(); } catch (_) { } };
    requestAnimationFrame(() => setTimeout(() => { if (window.requestIdleCallback) requestIdleCallback(go, { timeout: 1000 }); else setTimeout(go, 300); }, 0));
  }
  // (what the garage opens on: the game's car in its colour, the selected track's country; the track itself from its screen)
  function garParams(track) {
    const M = Core.MODELS[S.car], td = Core.TRACKS.find(d => d.id === S.track), dz = td && /, /.test(td.name) ? td.name.split(', ').pop() : '';   // (the selected track's country: the flag on the garage's IZBERI PROGO)
    const p = { car: M.id, color: PLAYER_COLORS[colNow()].toString(16).padStart(6, '0') }; if (dz) p.drzava = dz;
    if (td && !td.pending) { p.progaId = td.id; p.progaIme = td.name; if (td.en && td.en.name) p.progaEn = td.en.name; if (S.weather === 'rain' || S.weather === 'storm') p.dez = '1'; }   // (P848: the selected track's poster on the garage's back wall)
    return p;
  }
  window.__garageNow = () => garParams(false);   // (the preload built on the car the tap will open: its maquettes and buttons drawn ahead)
  function garageOpen() {
    if (navigator.onLine === false) { toast(tr('Garaža se odpre, ko je naprava povezana z internetom.'), 3200); return; }   // (the saved game, sw.js, has no garage)
    const M = Core.MODELS[S.car]; save();
    const o = { from: carFrom, track: !!(menuOn && Menu.fromTrack), before: (Core.MODELS[carBefore] || M).id, prof: profilov(M.id) };
    const p = garParams(o.track);
    garPre(true);
    if (garF && !garOn) {
      garCtx = o; garOn = true; garF.classList.remove('off'); garF.removeAttribute('aria-hidden'); try { garF.focus(); } catch (_) { }
      // (the phone's Back that only left the view from below (back() true): the garage still open, so it waits for the next one; put back
      // after the step's own handler, which would else take it off again)
      const garNazaj = () => { let still = false; try { still = garF.contentWindow.__garageEmbed.back() === true; } catch (_) { window.__garageClose({}); }
        if (still) setTimeout(() => { if (garOn) MenuIzbor.nazaj.push('garaza', garNazaj); }, 0); };
      if (window.MenuIzbor) MenuIzbor.nazaj.push('garaza', garNazaj);
      if (garReady || garLoaded) { garF.contentWindow.__garageEmbed.open(p); return; }   // (only its scripts there: its scene built now, js/garage.js open)
      garWant = p; clearTimeout(garT);   // (still loading: its own ODPIRAM GARAŽO meanwhile; no answer in 25 s: the page)
      garT = setTimeout(() => { if (garReady || !garOn) return; garOn = false; try { sessionStorage.setItem(GAR_KEY, JSON.stringify(o)); } catch (_) { } location.href = garUrl(p); }, 25000);
      return;
    }
    if (garOn) return;
    try { sessionStorage.setItem(GAR_KEY, JSON.stringify(o)); } catch (_) { }
    location.href = garUrl(p);
  }
  const garUrl = (p) => 'garaza.html?car=' + encodeURIComponent(p.car) + '&color=' + p.color + (p.drzava ? '&drzava=' + encodeURIComponent(p.drzava) : '') + ['progaId', 'progaIme', 'progaEn', 'dez'].map(k => p[k] ? '&' + k + '=' + encodeURIComponent(p[k]) : '').join('');
  // the rivals on the player's driving (a trial, docs/ai-po-tvoji-liniji.md, Korak 2 and 3): index.html?voznja=1 turns it on, ?voznja=0
  // off (kept in the browser); on a track with the player's profile (js/data/voznja.js, one for each weather) the AI of its class drives by
  // it, on every real track (not a test track, def.test, nor one still to be chosen, def.pending; new tracks too) the rest of the AI by
  // the player's style (VOZNJA_SLOG, in the dry) (Race opts.voznja, Race._voznja). The same switch in Nastavitve · Orodje za napake ·
  // Nastavitve orodja, Tekmeci po moji liniji (js/napake.js, NK_HOOKS.voznja, vzSet): kept as ?voznja keeps it, from the next race
  const VZ_KEY = 'rr_voznja';
  let vzOn = false;
  try { const v = new URLSearchParams(location.search).get('voznja'); if (v === '1') localStorage.setItem(VZ_KEY, '1'); else if (v === '0') localStorage.removeItem(VZ_KEY); vzOn = localStorage.getItem(VZ_KEY) === '1'; } catch (_) { vzOn = false; }
  const vzSet = (on) => { vzOn = !!on; try { if (vzOn) localStorage.setItem(VZ_KEY, '1'); else localStorage.removeItem(VZ_KEY); } catch (_) { } };   // (no storage: for this visit only)
  const voznjaOf = (def) => {
    if (!vzOn || typeof VOZNJA_PROFILI === 'undefined') return undefined;
    const L = VOZNJA_PROFILI.filter(p => p.proga === def.id);
    if (typeof VOZNJA_SLOG !== 'undefined' && VOZNJA_SLOG) L.push(VOZNJA_SLOG);   // (Race._voznja: only on a real track)
    return L.length ? L : undefined;
  };
  // back from the garage (its Nazaj: index.html?zaslon=avto&avto=<id>): the car screen on that car, its Nazaj where it led before; the
  // address plain again (a reload: the title). Opened from the new menu's track step (its car tapped): straight back to that step (stran
  // Odločitve m8, 2), on the garage's car when it is the player's (the career: else the car it had)
  // (in the page: g the frame's answer, { o: what was saved as GAR_KEY, avto, naprej }; the screen the one it was opened from)
  function garageBack(g) {
    let o = null, avto = null, next = null;
    if (g) { o = g.o; avto = g.avto; next = g.naprej; }
    else {
      let P = null; try { P = new URLSearchParams(location.search); } catch (_) { return; }
      if (P.get('zaslon') !== 'avto' || P.has('proga') || screen !== 'title') return;
      try { o = JSON.parse(sessionStorage.getItem(GAR_KEY) || 'null'); sessionStorage.removeItem(GAR_KEY); } catch (_) { o = null; }
      avto = P.get('avto'); next = P.get('naprej');   // (the garage's Izberi progo: on to the track screen with that car, when it is the player's)
      try { P.delete('zaslon'); P.delete('avto'); P.delete('naprej'); const q = P.toString(); history.replaceState(history.state, '', location.pathname + (q ? '?' + q : '') + location.hash); } catch (_) { }
    }
    const ch = !!(o && o.from === 'champ' && champ), b = ch ? Core.MODELS.findIndex(m => m.id === o.before) : -1, step = !ch && !!(o && o.track && menuOn);
    const k = Core.MODELS.findIndex(m => m.id === avto); if (ORDER.includes(k) && k !== S.car && (!step || owned(Core.MODELS[k].id))) { S.car = k; save(); }
    if (step && o.prof && !owned(Core.MODELS[S.car].id)) { S.car = Core.MODELS.findIndex(m => m.id === career.cars[0]); save(); }   // (the menu had a test profile's car and the garage is back on Kariera: a car of the career's, as careerToggle)
    carFrom = ch ? 'champ' : 'title'; if (ch) carBefore = b >= 0 ? b : S.car;
    if (step) { showScreen('track'); return; }   // (the new menu's track step, the same track: its Back the title as before the garage)
    bg = 'show'; buildCarScreen(); showScreen('car');
    if (next === 'proga' && (ch ? bought : owned)(Core.MODELS[S.car].id)) {   // (from the championship's car: back to it, as the car screen's Izberi)
      if (ch) { carFrom = 'title'; save(); toTitle(); openChamp(); } else { if (!menuOn) buildTrackScreen(); showScreen('track'); } }
  }

  // stat bars: stock value, the gain from upgrades drawn in blue behind it
  function statRows(b, st) {
    const rows = [['Moč', 'power'], ['Oprijem', 'grip'], ['Lahkost', 'weight'], ['Drift', 'drift']];
    return rows.map(r => '<span>' + tr(r[0]) + '</span><div class="bar">' + (st[r[1]] > b[r[1]] ? '<i class="up" style="width:' + (st[r[1]] * 10) + '%"></i>' : '') + '<i class="base" style="width:' + (b[r[1]] * 10) + '%"></i></div>').join('');
  }

  /* ---------------- upgrades (free; per car, applied on every track) ---------------- */
  const UPG_TXT = {
    motor: 'Več moči: hitrejši pospešek in višja končna hitrost.',
    gume: 'Več oprijema v ovinkih in boljše speljevanje.',
    zavore: 'Močnejše zaviranje, krajša zavorna pot.',
    aero: 'Pritisk na cesto: več oprijema v hitrih ovinkih, a malo več zračnega upora.'
  };
  // the career's price of an upgrade, from level `from` to `to`: the garage's (B488, the user's choice 23. 12. 2026: the garage's prices
  // everywhere), GarageShop.upgPrice (js/garage-shop.js): the cheapest parts of the shop that give the level, dearer on a dear car (B665)
  // the parts the car already has (bought, then taken off in the garage) free (d14-cene-ponovno, 25. 12. 2026): GarageShop.ownCar, ownLevel
  const upgCar = () => { const id = Core.MODELS[S.car].id; return GarageShop.ownCar(garOf(id), upgOf(id), id); };
  function upgEffect(id, lv) {
    if (!lv) return tr('serijsko');
    const U = {}; U[id] = lv; const m = Core.upgMods(U), pc = (x) => '+' + Math.round((x - 1) * 100) + '\u00a0%';
    if (id === 'motor') return tr('{0} moči', pc(m.kw));
    if (id === 'gume') return tr('{0} oprijema', pc(m.grip));
    if (id === 'zavore') return tr('{0} zavorne moči', pc(m.brake));
    return tr('+{0}\u00a0% oprijema pri 150\u00a0km/h, {1}\u00a0upora', Math.round(m.aeroK * 41.7 * 41.7 * 100), pc(m.drag));
  }
  function buildUpgScreen() {
    const M = Core.MODELS[S.car], U = upgOf(M.id), st = Core.upgStats(M, U), own = inCareer() ? upgCar() : null;
    const pr = (k, i) => { const q = GarageShop.ownLevel(own, k, i, M.id); return '<span class="pr">' + (q.own ? tr('✓ imaš') : eur(q.price)) + '</span>'; };
    $('upg-car').textContent = M.name + (inCareer() ? ' · ' + eur(career.money) : '');
    document.querySelector('#s-upg [data-act="upg-reset"]').classList.toggle('off', inCareer());   // (the career: bought parts stay on)
    $('upg-stats').innerHTML = statRows(M.stats, st) + '<span class="upg-km">' + tr('{0} KM', Math.round(st.kw * 1.36)) + (U.motor ? tr(' (serijsko {0} KM)', Math.round(M.kw * 1.36)) : '') + ' · ' + M.mass + ' kg</span>';
    $('upg-list').innerHTML = Core.UPG.map(u => '<div class="upg-row"><div class="upg-top"><span class="rlbl">' + tr(u.name) + '</span><span class="upg-eff">' + upgEffect(u.id, U[u.id]) + '</span></div>' +
      '<div class="seg upg-seg" data-upg="' + u.id + '">' + u.lv.map((n, i) => '<button data-lv="' + i + '" class="' + (i === U[u.id] ? 'sel' : inCareer() && i < U[u.id] ? 'have' : '') + '">' + tr(n) +
        (own && i > U[u.id] ? pr(u.id, i) : '') + '</button>').join('') + '</div>' +
      '<p class="upg-desc">' + tr(UPG_TXT[u.id] || '') + '</p></div>').join('');
  }

  // an upgrade level picked: free outside the career; in it a higher level is bought (the levels in between too), one the car has the parts for is fitted free, a lower one cannot be sold
  function upgPick(part, lv) {
    const M = Core.MODELS[S.car], U = upgOf(M.id), u = Core.UPG.find(x => x.id === part);
    if (inCareer()) {
      if (lv < U[part]) { toast(tr('V karieri kupljenih delov ne moreš prodati.'), 2600); return; }
      if (lv === U[part]) return;
      const own = upgCar(), q = GarageShop.ownLevel(own, part, lv, M.id), pr = q.price, g = garOf(M.id);
      if (career.money < pr) { toast(tr('Premalo denarja: {0} {1} stane {2}, imaš {3}.', tr(u.name), tr(u.lv[lv]), eur(pr), eur(career.money)), 3200); return; }
      if (g) GarageShop.ownFit(g, own, part, q);   // (the garage's list of the car's parts kept as it opens it; a car never in the garage: made there, from its levels)
      career.money -= pr; U[part] = lv; careerSave();
      if (q.own) { toast(tr('Nameščeno: {0} – {1}. Že kupljeno, brezplačno.', tr(u.name), tr(u.lv[lv])), 3000); buildUpgScreen(); return; }
      toast(tr('Kupljeno: {0} – {1} za {2}. Ostane {3}.', tr(u.name), tr(u.lv[lv]), eur(pr), eur(career.money)), 3000);
    } else { U[part] = lv; save(); }
    buildUpgScreen();
  }

  /* ---------------- replay: the race recorded (every car 20 times a second, from the start to the results), watched after the finish
     with the camera the player drove with (then the TV cameras beside the track, behind a car, from above); any car followed, played
     faster or slower ---------------- */
  const REC_DT = 0.05, REC_W = 7, REC_TL = 8, REC_TL2 = 9, REC_MAX = 20 * 60 * 20;   // (per car: x, y, z, h, vl, front wheel angle, bits: 1 braking, 2 put back on the road since the last sample (Race.putBack), 4 not racing (in the pit lane, finished, retired); the safety car's: 2 there, 4 its lamps on, 8 the red flag out (the race stopped, the queue; with or without the safety car), 16 the red flag's restart behind it; 20 min at most)
  // (a race with semi-trailers, Core c.tl (docs/titan-cisterna.md): REC_TL numbers a car, the 8th its trailer's angle to the tractor (rad, c.tl.rel;
  // none: 0), the replay poses the trailer on the kingpin (Core.tlPose); recd.w the recording's own width, a file's H.w: the older ones 7;
  // a race with a road train (c.tl.next, docs/zrcalni-vlak.md): REC_TL2, the 9th its second tank's angle to the first one)
  // a very big field (more than REC_BIG cars, Nürburg's hundred): a sample every 2 x REC_DT (the replay goes between them as ever); any field at most
  // REC_BYTES of samples; and none more 3 s after every car has finished or retired (the results: nothing moves for the replay any more)
  const REC_BIG = 30, REC_BYTES = 32e6;
  let recd = null, replay = null;
  function recStart() { recd = { cars: race.cars.slice(), n: race.cars.length, w: race.cars.some(c => c.tl && c.tl.next) ? REC_TL2 : race.cars.some(c => c.tl) ? REC_TL : REC_W, frames: [], next: 0, prev: -1, ev: [], pos: null, last: new Map(), bytes: 0, out: null, flags: [], pit: [], trk: track, tez: tezOf() }; }   // (flags: the race's own, Orodje za napake: { t } each, js/napake.js; pit: the player's pit stops, recPit; trk: its track; tez: how hard it was raced)
  // how hard this race is raced, kept with its recording (the setting can be changed while it runs): izbrana: the difficulty picked in the game; dirka, ai: the
  // one the race was given (opts.difficulty; opts.aiLevel, a circuit cup's own, none otherwise); vrsta: the rivals' row the core made of them (race.diff, DIFF in
  // js/core.js); teza: Teža vozil; linija: 1 = the rivals drive the player's line (Tekmeci po moji liniji, race.voznja: not at super težka, in the rain ...)
  const tezOf = () => { const O = race.opts || {}; return { izbrana: S.difficulty, dirka: O.difficulty, ai: O.aiLevel, vrsta: race.diff, teza: O.teza || 0, linija: race.voznja ? 1 : 0 }; };
  // Razbijanje · nov način: a car rolling over (c.rl) in the bits, from 8 up: how far through its roll (0..1023), its turns, its way round
  const rlBits = (r) => 8 * (1 + (Math.round(Core.clamp(r.t / r.T, 0, 1) * 1023) | (r.turns > 1 ? 1024 : 0) | (r.dir > 0 ? 2048 : 0)));
  // Padec čez rob: a car falling as a body (Core fallBody, c.fall.b) is recorded as it turns, in the same seven numbers: x, y, z the car's own
  // origin (the body's centre less the centre's height along the body's up axis: where the renderer puts the car), and in the heading's, the
  // speed's and the steering's places its turn, a unit quaternion's x, y, z with w >= 0. In the bits from REC_FB up (a roll's own end below
  // it: no older recording has them): 1 such a sample, 2 the body touches the ground, 4.. its count of hard knocks (three bits: a sample that
  // counts on from the one before it had a knock), 32 the last knock on the roof, 64.. how hard it was (four steps of REC_FV m/s from Core
  // FALL's 3). Of the low bits 2 (put back) is always on: the tool's own scan (js/napake.js zaznaj) and the lap's faults (tools/voznja.mjs)
  // read a speed and a heading in every sample, and leave a put-back one alone
  const REC_FB = 65536, REC_FV = 3, recKn = (bits) => Math.floor(bits / REC_FB) >> 2 & 7;   // (recKn: such a sample's count of knocks)
  function recFall(f, o, B) {
    const q = B.q, x = q[0], y = q[1], z = q[2], w = q[3], s = w < 0 ? -1 : 1;
    f[o] = B.x - B.hc * 2 * (x * y - w * z); f[o + 1] = B.y - B.hc * (1 - 2 * (x * x + z * z)); f[o + 2] = B.z - B.hc * 2 * (y * z + w * x);
    f[o + 3] = s * x; f[o + 4] = s * y; f[o + 5] = s * z;
    f[o + 6] = (f[o + 6] % 8 | 2) + REC_FB * (1 + (B.nc ? 2 : 0) + 4 * (B.hn & 7) + (B.hr ? 32 : 0) + 64 * Core.clamp(Math.floor((B.hv - 3) / REC_FV), 0, 3));
  }
  function recStep() {
    const R = recd; if (!R || race.state !== 'racing' && race.state !== 'done' || race.time < R.next || R.frames.length >= REC_MAX || R.bytes >= REC_BYTES) return;
    if (R.out == null && R.cars.every(c => race.isOut(c))) R.out = race.time; if (R.out != null && race.time > R.out + 3) return;   // (every car finished or retired 3 s ago: the recording is over)
    R.next = race.time + (R.n > REC_BIG ? 2 * REC_DT : REC_DT);
    const n = R.n, W = R.w, f = new Float32Array(1 + (n + 1) * W), LD = race._lod && race._lod.on; f[0] = race.time; R.bytes += f.byteLength;
    const put = (c, o, bits) => { const u = LD ? race.lodT(c, 1) : 1;   // (a car worked out at a lower rate, Core LOD: where it is by now, on along its way since its last step)
      if (u !== 1) { f[o] = c.px + (c.x - c.px) * u; f[o + 1] = (c.py || 0) + ((c.y || 0) - (c.py || 0)) * u; f[o + 2] = c.pz + (c.z - c.pz) * u; f[o + 3] = c.ph + Core.wrapPi(c.h - c.ph) * u; }
      else { f[o] = c.x; f[o + 1] = c.y || 0; f[o + 2] = c.z; f[o + 3] = c.h; }
      f[o + 4] = c.vl || 0; f[o + 5] = c.delta || 0; f[o + 6] = bits; if (W > REC_W) f[o + 7] = c.tl ? c.tl.rel : 0; if (W > REC_TL) f[o + 8] = c.tl && c.tl.next ? c.tl.next.rel : 0; };
    for (let k = 0; k < n; k++) { const c = R.cars[k]; put(c, 1 + k * W, (c.inBrk > 0.08 && c.vl > 0.5 ? 1 : 0) + (race.putT && race.putT.get(c) > R.prev ? 2 : 0) + (c.inPit || race.isOut(c) ? 4 : 0) + (c.rl ? rlBits(c.rl) : 0)); if (c.fall && c.fall.b) recFall(f, 1 + k * W, c.fall.b); }   // (2 and 4: Orodje za napake's flags of its own, js/napake.js zaznaj; a falling body: its turn in the sample, recFall)
    const S = race.fl && race.fl.sc, Rd = race.fl && race.fl.red, rb = Rd && Rd.st !== 'go' ? 8 : 0;
    if (S && S.car) put(S.car, 1 + n * W, 2 + (S.state === 'out' ? 4 : 0) + rb + (S.red ? 16 : 0)); else if (rb) f[1 + n * W + 6] = rb;
    R.frames.push(f); recPit(R); R.prev = race.time;
    if (!race.timeTrial && !(mp && mp.race)) recPasses(R);
  }
  // the player's pit stops, for the replay's (its crew at work, the film camera: rpPit): an entry at a sample whenever the player's pit state
  // has changed (in the lane, pitState, the stop done, the autopilot driving; the repair's start and length, the stops done), a few a stop
  function recPit(R) {
    const c = race.player; if (!c) return;
    const L = R.pit, e = L[L.length - 1], inPit = !!c.inPit, st = c.pitState || null, done = !!c.pitDone, ap = !!c.pitAP, cf = c.pitCfT != null, nb = !!(c.fl && c.fl.rq) && !race._inStop(c);   // (nb: the red flag's queue, no box: its crew stays in, Render crewLogic)
    if (e && e.inPit === inPit && e.st === st && e.done === done && e.ap === ap && e.cf === cf && !!e.nb === nb) return;
    L.push({ t: race.time, inPit, st, done, ap, cf, nb, t0: race.time - (c.pitT || 0), dur: c.pitDur || 0, n: c.repairN || 0, apT: c.pitApT, cfT: c.pitCfT, bxT: c.pitBoxT, keep: Core.keepTyres(c, c.pitPlan), tn: c.ty ? c.ty.n || 0 : 0 });   // (keep: the stop without new tyres as the race had it then: the replay's crew, Render crewLogic keepTy; no entry more for it. tn: the sets of new tyres fitted so far, Core's ty.n: the stack of used ones by the garage, P8)
  }
  /* the highlights (Najboljši trenutki): the best moments noted as they happen - the overtakes (a car behind another at the last sample is
     ahead of it now, both racing close together: not in the pits, not under the safety car) and the heavy crashes - then played as a
     programme: the start, the best four (the player's first, the fights at the front, passes in the corners, back-and-forth battles; apart
     from each other), the finish; each on the replay's camera (the player's own, until the viewer picks another), the car of the moment
     followed, a caption, the commentator */
  function recPasses(R) {
    const t = race.time, T = race.track, cars = R.cars, n = R.n, pos = cars.map(c => c.pos);
    if (R.pos && !(race.fl && (race.fl.sc || race.fl.red))) for (let ja = 0; ja < n; ja++) {
      const a = cars[ja], p0 = R.pos[ja]; if (!(a.pos < p0) || a.inPit || a.finished || a.pitWant || a.speed < 8) continue;
      for (let jb = 0; jb < n; jb++) {
        const b = cars[jb]; if (jb === ja || !(R.pos[jb] < p0 && b.pos > a.pos) || b.inPit || b.finished || b.pitWant || Math.abs(a.dist - b.dist) > 25) continue;
        const key = ja + '>' + jb, lt = R.last.get(key); R.last.set(key, t); if (lt != null && t - lt < 12) continue;   // (the same pass again soon: once)
        const back = R.last.get(jb + '>' + ja), fight = back != null && t - back < 10, spun = b.speed < 0.5 * a.speed || b.stuckT > 0.3, bend = Math.abs(T.k[T.idx(a.q.s)]) > 1 / 120;
        const me = !!(a.isPlayer || b.isPlayer), sc = 1 + (me ? 3 : 0) + (a.pos === 1 ? 2 : 0) + Math.max(0, 8 - a.pos) * 0.15 + (bend ? 1 : 0) + (fight ? 1.5 : 0) - (spun ? 1.5 : 0);
        R.ev.push({ kind: 'pass', t, a: ja, b: jb, pos: a.pos, sc });
      }
    }
    R.pos = pos;
  }
  function recHits() {   // (after a step: a heavy hit, the wall or another car; one moment a car within 6 s, the hardest)
    const R = recd; if (!R || race.timeTrial || (mp && mp.race) || race.state !== 'racing') return;
    for (let j = 0; j < R.n; j++) {
      const c = R.cars[j], imp = Math.max(c.hitWall || 0, c.hitCar || 0); if (imp <= 13) continue;
      const t = race.time, sc = 1.2 + imp / 12 + (c.isPlayer ? 2.5 : 0), e = R.ev.find(q => q.kind === 'crash' && q.a === j && t - q.t < 6);
      if (e) { if (sc > e.sc) e.sc = sc; } else R.ev.push({ kind: 'crash', t, a: j, b: -1, sc });
    }
  }
  const hlName = (c) => c.isPlayer ? tr('Ti') : c.name;
  function hlPlan() {   // the clips: { t0, t1, k (the car followed), lbl, cap, say, vars }
    const R = recd; if (!R || race.timeTrial || R.frames.length < 200) return null;
    const F = R.frames, tA = F[0][0], tEnd = F[F.length - 1][0], cars = R.cars, W = race.finishOrder[0], tFin = W && W.finishTime <= tEnd - 1.5 ? W.finishTime : null;
    const pole = Math.max(0, cars.findIndex(c => c.grid === 1));
    const clips = [{ t0: tA, t1: Math.min(tA + 8.5, tEnd), k: pole, lbl: tr('ŠTART'), cap: '', say: 'rpStart' }];
    const pick = [];
    for (const e of R.ev.slice().sort((x, y) => y.sc - x.sc)) {
      if (pick.length >= 4) break;
      if (e.t < tA + 10 || e.t + 3 > tEnd || (tFin != null && e.t > tFin - 6) || pick.some(q => Math.abs(q.t - e.t) < 9)) continue;
      pick.push(e);
    }
    pick.sort((x, y) => x.t - y.t);
    for (const e of pick) {
      const a = cars[e.a], b = e.b >= 0 ? cars[e.b] : null;
      if (e.kind === 'pass') clips.push({ t0: e.t - 5.5, t1: e.t + 2.5, k: e.a, lbl: tr('PREHITEVANJE'), cap: hlName(a) + ' \u25b8 ' + hlName(b) + ' · ' + tr('{0} mesto', Lang.ord(e.pos)),
        say: a.isPlayer ? 'rpPassMe' : b.isPlayer ? 'rpPassOnMe' : 'rpPass', vars: { a: a.name, b: b.name, pos: Comm.ordinal(e.pos) } });
      else clips.push({ t0: e.t - 4, t1: e.t + 3, k: e.a, lbl: tr('NESREČA'), cap: hlName(a), say: a.isPlayer ? 'rpCrashMe' : 'rpCrash', vars: { a: a.name } });
    }
    if (tFin != null) clips.push({ t0: tFin - 5, t1: tFin + 1.5, k: cars.indexOf(W), lbl: tr('CILJ'), cap: W.isPlayer ? tr('Tvoja zmaga!') : tr('Zmaga: {0}', hlName(W)), say: W.isPlayer ? 'rpFinishMe' : 'rpFinish', vars: { a: W.name } });
    return clips.length > 1 ? clips : null;
  }
  function replayHL() {   // the highlights programme (from the results, or the replay's Trenutki button)
    const clips = hlPlan(); if (!clips) { toast(tr('Najboljših trenutkov ni.'), 2000); return; }
    if (!replay) replayStart(); if (!replay) return;
    replay.hl = { clips, i: -1 }; replay.speed = 1; hlNext();
  }
  function hlNext() {
    const P = replay, H = P && P.hl; if (!H) return;
    if (++H.i >= H.clips.length) { hlOff(); if (P.here) { P.play = false; replayUI(); } else replayEnd(); return; }   // (the last moment done: back to the results; the race so far: it stands there)
    const C = H.clips[H.i]; P.t = C.t0; P.i = 0; P.k = C.k; P.play = true; Render.resetCam();
    const el = $('rp-hl-cap'); el.innerHTML = '<small>' + esc(C.lbl) + '</small>' + esc(C.cap); el.classList.remove('off');
    if (C.say) Comm.say(C.say, C.vars || null, 4);
    replayUI();
  }
  function hlOff() { if (replay) replay.hl = null; $('rp-hl-cap').classList.add('off'); }
  // here (Posnetek do sem, rpHere): the race so far while the race waits on the pause; { keep: the cars as the race left them, wait: the plate's text }.
  // It begins RP_BACK s before now, playing (what just happened); the race's replay after the finish from its start
  const RP_BACK = 10;
  function replayStart(here) {
    const R = recd; if (!R || R.frames.length < 40) { toast(tr('Posnetka ni.'), 2000); return; }
    const own = RP_CAM[S.camera] ? S.camera : 'tv';   // (own: the camera the player drove with, the first of the replay's)
    const F = R.frames, t1 = F[F.length - 1][0], t = here ? Math.max(F[0][0], t1 - RP_BACK) : F[0][0];
    replay = { t, t1, i: rpIdx(F, t), speed: 1, play: true, cam: own, own, k: Math.max(0, R.cars.indexOf(race.player)), sc: null, here: here || null, mode: 'all' };
    showScreen('none'); $('hud').classList.add('off'); $('btn-pause').classList.add('off'); $('touch').classList.add('off'); $('replay-ui').classList.remove('off');
    $('rp-wait').textContent = here ? here.wait : '';
    Sfx.setRunning(false); Sfx.silence(); Input.buzzOff(); Comm.stop(); Render.setGhost(null); Render.setGhostF(null); Render.resetCam(); replayUI();
  }
  function replayEnd() {
    if (!replay) return;
    if (replay.here) { rpRace(); return; }   // (the race so far: back into the race, never the results)
    if (recd && recd.file) { Napake.close(); hlOff(); replay = null; $('replay-ui').classList.add('off'); Napake.konec(); toTitle(); return; }   // (an opened file: the moments kept to share, then the title)
    const kept = replay.rpK;
    Napake.close(); hlOff(); replay = null; $('replay-ui').classList.add('off'); $('replay-ui').classList.remove('auto');
    if (recd) for (const c of recd.cars) { if (c.rl) c.rl = undefined; if (c.rpPit) c.rpPit = undefined; if (c.fall && c.fall.rp) { c.fall = null; c.air = 0; } }   // (a roll the replay posed, its pit stop, a fall of its own (rpFall: no body the race could step): over with it)
    if (kept) for (const [c, K] of kept) rpBack1(c, K);   // (a car that was falling behind the results when the replay began, rpOwn: as the race left it, its body with it; the race steps its fall on)
    Render.crewSnap();   // (the player's crew as the race has it again)
    hlvStop();   // (the best moment's video: done)
    if (race && race.fl) race.fl.sc = race.fl.red = null;
    showScreen('results');
    Napake.konec();   // (Orodje za napake: the moments kept, to share or save)
  }
  // Esc: out of the replay, as Končaj, Nazaj v dirko and Preskoči (the user 23. 12. 2026); not while a mark is drawn or a window of Orodje
  // za napake is open. The key ends here: back in the race's count it would be the pause too (js/input.js)
  function replayKey(e) {
    if (e.code !== 'Escape' || !replay || photo || screen !== 'none' || Napake.on || document.querySelector('.nk-dlg, .nk-big')) return;
    e.preventDefault(); e.stopImmediatePropagation(); if (!e.repeat) replayEnd();
  }
  /* Posnetek do sem (the pause's button, the key I while racing; never online, where the race goes on): the race stands on the pause and
     its replay so far is watched. The replay poses the race's own cars (rpPose), so each car's own fields are kept first (where it is on
     the track and its wheels as copies) with the safety car's state, and put back at Nazaj v dirko; then 3 · 2 · 1 and the race goes on
     from exactly there */
  const rpHereOk = () => !!(race && bg === 'race' && !(mp && mp.race) && (phase === 'racing' || phase === 'finish') && recd && recd.frames.length >= 40 && !replay && !photo);
  function rpHere() {
    if (!rpHereOk()) { if (race && bg === 'race' && !(mp && mp.race) && !replay && !photo) toast(tr('Posnetka ni.'), 2000); return; }
    if (rpCd) cdOff();   // (in the count before the race goes on: the replay again)
    if (!paused) { paused = true; Sfx.setRunning(false); Input.reset(); Comm.stop(); }
    const P = race.player, laps = !race.timeTrial && !race.quali && !track.open && race.laps > 1;
    replayStart({ keep: rpKeep(), wait: laps ? tr('Dirka čaka na pavzi · krog {0}/{1}', Core.clamp(P.lap, 1, race.laps), race.laps) : tr('Dirka čaka na pavzi') });
  }
  const rpKeep1 = (c) => ({ o: Object.assign({}, c), q: c.q && Object.assign({}, c.q), ws: c.ws && Array.from(c.ws), tl: c.tl && Object.assign({}, c.tl), tl2: c.tl && c.tl.next && Object.assign({}, c.tl.next) });   // (one car's; tl: its semi-trailer, which the replay poses: Core.tlPose)
  function rpKeep() {
    return { cars: recd.cars.map(rpKeep1), sc: race.fl ? race.fl.sc : null, red: race.fl ? race.fl.red : null };
  }
  function rpBack1(c, K1) {
    const { o, q, ws, tl, tl2 } = K1;
    if (!('rl' in o)) c.rl = undefined;   // (a roll the replay posed)
    if (!('rpPit' in o)) c.rpPit = undefined;   // (the pit state the replay posed, rpPit: the race's own again for the crew and the pit camera)
    if (!('fall' in o)) c.fall = undefined;   // (a fall the replay posed, rpFall, on a car that had none; the race's own, kept, comes back with the rest)
    Object.assign(c, o); if (q && c.q) Object.assign(c.q, q); if (ws && c.ws) for (let i = 0; i < ws.length; i++) c.ws[i] = ws[i]; if (tl && c.tl) Object.assign(c.tl, tl); if (tl2 && c.tl && c.tl.next) Object.assign(c.tl.next, tl2);
  }
  function rpBack(K) {
    recd.cars.forEach((c, j) => rpBack1(c, K.cars[j]));
    if (race.fl) { race.fl.sc = K.sc; race.fl.red = K.red; }
  }
  function rpRace() {   // Nazaj v dirko: the cars back, the HUD and the controls back, then the count
    const P = replay; if (!P || !P.here) return;
    Napake.close(); hlOff(); rpBack(P.here.keep); replay = null;
    $('replay-ui').classList.add('off'); showScreen('none'); Render.resetCam(); Comm.stop();
    rpCd = { t: 3 }; cdShow();
  }
  // the count before the race goes on (3 · 2 · 1, a second each, on the game's clock: not while the page is hidden); the pause stops it
  let rpCd = null;
  function cdShow() { const el = $('rp-count'); el.textContent = String(Math.ceil(rpCd.t)); el.classList.remove('off', 'pop'); void el.offsetWidth; el.classList.add('pop'); Sfx.beep(660, 0.12, 0.1); }
  function cdStep(dt) {
    const n0 = Math.ceil(rpCd.t); rpCd.t -= dt;
    if (rpCd.t <= 0) { cdOff(); resume(); } else if (Math.ceil(rpCd.t) !== n0) cdShow();
  }
  function cdOff() { rpCd = null; $('rp-count').classList.add('off'); }
  const RP_CAM = { tv: 'TV', chase: 'Za avtom' }, RP_SPEED = [1, 2, 4, 0.5, 0.25];
  const RP_RING = ['tv', 'chase'];   // (the camera button: the player's own camera first, then the other)
  // the last sample at or before t (the recording's times rise)
  const rpIdx = (F, t) => { let lo = 0, hi = F.length - 1; while (lo < hi) { const m = (lo + hi + 1) >> 1; if (F[m][0] <= t) lo = m; else hi = m - 1; } return lo; };
  function rpSeek(t) {   // the replay to time t (the timeline, 5 s back or on, a frame): the camera there at once after a jump
    const P = replay, F = recd.frames; t = Core.clamp(t, F[0][0], P.t1);
    if (Math.abs(t - P.t) > 1.5) Render.resetCam();
    P.t = t; P.i = rpIdx(F, t);
  }
  const rpClock = (t) => { const d = Math.max(0, Math.round(t * 10)), m = Math.floor(d / 600); return String(m).padStart(2, '0') + ':' + ((d % 600) / 10).toFixed(1).padStart(4, '0'); };   // (00:41.3)
  function replayUI() {
    const P = replay; if (!P) return;
    $('rp-hl').classList.toggle('on', !!P.hl);
    $('rp-play').innerHTML = P.play ? '&#10074;&#10074;' : '&#9654;'; $('rp-speed').textContent = Lang.dec(P.speed) + '\u00d7'; $('rp-cam').textContent = tr(RP_CAM[P.cam]);
    $('replay-ui').classList.toggle('here', !!P.here); $('rp-rec').textContent = tr(P.here ? '\u25cf POSNETEK DO SEM' : '\u25cf POSNETEK');
    Napake.sync();   // (Orodje za napake: the moments kept and the race's flags, on the timeline)
    const L = Napake.tocke(), nf = L.length;   // (the flags: the race's own and the moments kept; none: the button grey)
    if (P.mode === 'flags' && !nf) P.mode = 'all';
    $('rp-flags').textContent = tr('Zastavice ({0})', nf); $('rp-flags').disabled = !nf; $('rp-all').classList.toggle('sel', P.mode === 'all'); $('rp-flags').classList.toggle('sel', P.mode === 'flags');
    const zi = P.mode === 'flags' ? rpZCur(L) : -1;
    $('rp-fnav').classList.toggle('off', zi < 0); if (zi >= 0) $('rp-zi').textContent = '\u2691 ' + (zi + 1) + '/' + nf;
  }
  /* Zastavice: the flags one after another (Prejšnja, Naslednja), each played again and again from RP_ZB s before it to RP_ZA s after it;
     the points are Napake.tocke() (the race's flags and the moments kept, by time); P.zt the one on now */
  const RP_ZB = 2, RP_ZA = 1;
  const rpZCur = (L) => { const P = replay; let j = 0; for (let k = 1; k < L.length; k++) if (Math.abs(L[k].t - P.zt) < Math.abs(L[j].t - P.zt)) j = k; return j; };
  function rpZGo(j) {
    const P = replay, L = Napake.tocke(); if (!L.length) { P.mode = 'all'; return; }
    j = (j + L.length) % L.length; P.mode = 'flags'; P.zt = L[j].t; rpSeek(P.zt - RP_ZB); P.play = true;
  }
  // Orodje za napake (js/napake.js, Označi in the replay): the replay's hooks; a moment's time, the followed car's lap at it (counted back
  // from the car's lap times) and its metres from the start along the track
  function rpLap(c, t) { let L = c.lap || 1, ts = c.lapStart, j = (c.lapTimes || []).length - 1; while (L > 1 && j >= 0 && t < ts) { ts -= c.lapTimes[j--]; L--; } return track.open ? 1 : Core.clamp(L, 1, race.laps || 1); }
  const rpS = (q) => { const T = track; return Math.round(Math.max(0, !q ? 0 : T.open ? q.s - T.startS : ((q.s - T.startS) % T.len + T.len) % T.len)); };
  function rpInfo() {
    const P = replay, c = recd.cars[P.k], T = track;
    return { track: T.def.id, lap: rpLap(c, P.t), laps: T.open ? 1 : race.laps || 1, s: rpS(c.q), k: P.k, car: c.isPlayer ? 'ti' : c.name, cam: P.cam, here: !!P.here, x: c.x, z: c.z };
  }
  function rpWhere(t, k) {   // a car at time t as recorded (k: the player's when not given, a flag of the race): its lap, metres from the start, where on the map
    const F = recd && recd.frames; if (!F || !F.length) return null;
    if (k == null) k = Math.max(0, recd.cars.indexOf(race.player));
    const f = F[rpIdx(F, t)], o = 1 + k * recd.w, x = f[o], z = f[o + 2];
    return { lap: rpLap(recd.cars[k], t), s: rpS(track.query(x, z, -1, {})), x, z };
  }
  // the version (js/game.js's stamp, which the publish step puts on the page: tools/stamp.js; node tools/stamp.js --find <stamp> finds its
  // commit; a page without stamps, as the repository's on a local server: 'lokalno'), the track, the way it is raced, the weather
  function rpMeta() {
    if (recd && recd.file) { const H = recd.file; return { ver: H.ver, track: H.track, name: H.name, mode: H.mode, wx: H.wx, laps: H.laps, dev: H.dev, file: H.ime || '' }; }   // (an opened file: the race as it was driven, its device)
    const e = document.querySelector('script[src^="js/game.js"]'), m = e && /[?&]v=(\w+)/.exec(e.getAttribute('src')), d = track.def;
    const how = [modeOf(d)].concat(race.quali ? ['kvalifikacije'] : [], race.champ ? ['prvenstvo'] : [], inCareer() ? ['kariera'] : [], race.chal ? ['izziv'] : [], school ? ['sola'] : []);
    return { ver: m ? m[1] : 'lokalno', track: d.id, name: d.name, mode: how.join('+'), wx: (race.rain ? 'dez' : 'suho') + (S.tod && S.tod !== 'day' ? ',' + S.tod : ''), laps: track.open ? 1 : race.laps || 1 };
  }
  function rpMap() {   // the track's line for the picture's map (at most about 600 points), its start
    const T = track, st = Math.max(1, Math.floor(T.N / 600)), pts = [];
    for (let i = 0; i < T.N; i += st) pts.push([T.px[i], T.pz[i]]);
    const i0 = T.idx(T.startS); return { pts, open: !!T.open, start: [T.px[i0], T.pz[i0]] };
  }
  // a picture of the replay at another time (the moment's motion: 0.6 s and 0.3 s before it, 0.3 s after), then the replay back where it stands
  function rpShotAt(t, max) {
    const P = replay; if (!P) return null;
    const t0 = P.t; rpPoseAll(Core.clamp(t, recd.frames[0][0], P.t1), P.i); Render.resetCam();
    let cv = null; try { cv = Render.snapshot(recd.cars[P.k], P.cam, max); } catch (_) { }
    P.i = rpPoseAll(t0, P.i); Render.resetCam();
    return cv;
  }
  // a flag in the race (Orodje za napake: the button, F, the pad's Select): only its time is kept
  function rpFlag() {
    if (!race || !recd || bg !== 'race' || (mp && mp.race) || replay || photo || screen !== 'none' || (race.state !== 'racing' && race.state !== 'done')) return null;
    recd.flags.push({ t: race.time }); return { t: race.time, n: recd.flags.length };
  }
  // what a loop drawn over the replay circles (Orodje za napake, v_krogu): each thing a few points projected on the screen as the replay
  // shows it now (the camera of its last frame), in any of the loops (0..1 of the screen). The names as in the code: ti, tekmec#n
  // (recd.cars[n], race.cars[n]), varnostni_avto, predmet:<kind>#j (race.props[j], the knockable props of World.build), kraj:<name>
  // (track.names: def.names), boksi (def.pit), cesta:i0-i1 (the track's samples i, track.px[i] ..., 2 m apart)
  const IN_ROAD = 700, IN_PROPS = 8;   // (m: the road no further from the camera; at most so many props named, then +n)
  function rpInLoops(loops) {
    const cam = Render.camera, cv = $('gl'), P = replay, T = track; if (!cam || !cv || !P || !recd || !loops.length || !_scr) return [];
    cam.updateMatrixWorld(); const r = cv.getBoundingClientRect(), W = Math.max(1, innerWidth), H = Math.max(1, innerHeight), cx = cam.matrixWorld.elements[12], cz = cam.matrixWorld.elements[14];
    const B = loops.map(L => { let x0 = 1, x1 = 0, y0 = 1, y1 = 0; for (const [x, y] of L) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); } return [x0, x1, y0, y1]; });
    const pip = (u, v, L) => { let c = false; for (let i = 0, j = L.length - 1; i < L.length; j = i++) { const a = L[i], b = L[j]; if ((a[1] > v) !== (b[1] > v) && u < (b[0] - a[0]) * (v - a[1]) / (b[1] - a[1]) + a[0]) c = !c; } return c; };
    const inn = (x, y, z) => { _scr.set(x, y, z).project(cam); if (!(_scr.z > -1 && _scr.z < 1)) return false;
      const u = (r.left + (_scr.x + 1) / 2 * r.width) / W, v = (r.top + (1 - _scr.y) / 2 * r.height) / H;
      return loops.some((L, k) => u >= B[k][0] && u <= B[k][1] && v >= B[k][2] && v <= B[k][3] && pip(u, v, L)); };
    const out = [], car = (c, name) => {   // (its middle, or two of its corners)
      const y = (c.y || 0) + 0.7, ch = Math.cos(c.h), sh = Math.sin(c.h); if (inn(c.x, y, c.z)) { out.push(name); return; }
      let n = 0; for (const [a, b] of [[2.1, 0.9], [2.1, -0.9], [-2.1, 0.9], [-2.1, -0.9]]) if (inn(c.x + ch * a - sh * b, y, c.z + sh * a + ch * b) && ++n >= 2) { out.push(name); return; }
    };
    recd.cars.forEach((c, k) => car(c, c.isPlayer ? 'ti' : 'tekmec#' + k));
    if (race.fl && race.fl.sc && race.fl.sc.car) car(race.fl.sc.car, 'varnostni_avto');
    const props = []; (race.props || []).forEach((b, j) => { if (!b.dead && !b.hidden && inn(b.x, b.y, b.z)) props.push('predmet:' + b.kind + '#' + j); });
    out.push(...props.slice(0, IN_PROPS)); if (props.length > IN_PROPS) out.push('+' + (props.length - IN_PROPS) + ' predmetov');
    const near = (i) => { const dx = T.px[i] - cx, dz = T.pz[i] - cz; return dx * dx + dz * dz < IN_ROAD * IN_ROAD; }, hy = (i) => (T.hy ? T.hy[i] : 0) + 0.1;
    for (const q of T.names || []) { const i = T.idx(T.startS + q.d); if (near(i) && (inn(T.px[i], hy(i), T.pz[i]) || inn(T.px[i], hy(i) + 1.5, T.pz[i]))) out.push('kraj:' + q.n); }   // (the road there, or above it: a corner circled)
    if (T.def.pit) { let pit = false; for (let d = T.def.pit[1]; d <= T.def.pit[2] && !pit; d += 6) { const s = T.startS + d, p = T.pitAt(s), i = T.idx(s); if (p && near(i) && inn(T.px[i] + T.nx[i] * p.sd * p.o, hy(i), T.pz[i] + T.nz[i] * p.sd * p.o)) pit = true; } if (pit) out.push('boksi'); }
    const run = []; let a = -1, b = -1;   // (the road: its middle and both edges; the samples in a loop together in runs, a gap of 3 samples at most)
    for (let i = 0; i < T.N; i++) {
      if (!near(i)) continue; const w = T.wAt(i), y = hy(i);
      if (inn(T.px[i], y, T.pz[i]) || inn(T.px[i] + T.nx[i] * w, y, T.pz[i] + T.nz[i] * w) || inn(T.px[i] - T.nx[i] * w, y, T.pz[i] - T.nz[i] * w)) { if (a >= 0 && i - b <= 3) b = i; else { if (a >= 0) run.push([a, b]); a = b = i; } }
    }
    if (a >= 0) run.push([a, b]);
    if (!T.open && run.length > 1 && run[0][0] === 0 && run[run.length - 1][1] >= T.N - 3) { const l = run.pop(); run[0] = [l[0], run[0][1]]; }   // (across the samples' end and start: one run)
    for (const [i0, i1] of run) out.push('cesta:' + i0 + '-' + i1);
    return out;
  }
  /* the recording as a file (Orodje za napake, sklop 12: js/napake.js writes and reads posnetek_<proga>_<date>.rrp; Nastavitve orodja ·
     Odpri posnetek, tools/posnetek.mjs): besides the frames what the replay needs, the cars (model, name, colour, number, grid, the laps for
     rpLap), the race (laps, weather, a time trial, the finish order), its moments (ev, the highlights) and its flags. Opened, a race of its
     own is set up on the track with those cars (never stepped: the replay poses them) and the replay plays it; Končaj: the title */
  // (for tools/voznja.mjs, AI po tvoji liniji: the player's car as the race built it, pf: its upgrades, set-up, garage parts, the field's car and the
  // assist (as: Core.ASSISTS index at the end of the race);
  // ty: the race with tyres; wxs: a changing weather, the rain from r0 to r1 over dur s from race time at; tez: how hard it was raced, tezOf; a file opened: as
  // the file had them, an older one has no tez)
  const lkOf = (c) => { const w = Core.lookWire({ deli: c.deli, stripe: c.stripe !== false, sc: c.stripeCol }); return w ? { lk: w } : {}; };   // (a car's look in the file: lk, Core.lookWire; an older file's: none)
  function rrpOf() {
    const R = recd; if (!R || !race || R.frames.length < 40) return null;
    const A = R.file || Render.atmos || {}, ci = (c) => R.cars.indexOf(c), F = R.file, O = race.opts || {}, X = race.wst && race.wst.wx;
    const pf = (k) => F ? (F.cars[k] && F.cars[k].pf ? { pf: F.cars[k].pf } : {}) : { pf: Object.assign({ upg: O.playerUpg || null, setup: O.playerSetup || null, deli: O.playerDeli || null, fm: O.fieldModel ? O.fieldModel.id : null, as: race.player ? Core.ASSISTS.indexOf(race.player.assist) : O.assist }, race.abUsed ? { ab: 1 } : {}) };   // (ab: Samodejno zaviranje touched the pedals in this race (abStep), not just switched on at the end
    const H = Object.assign(rpMeta(), { w: R.w, n: R.n, tt: !!race.timeTrial, rain: race.rain || 0, season: A.season || S.season, tod: A.tod || S.tod,
      cars: R.cars.map((c, k) => Object.assign({ m: c.m.id, name: c.name, color: c.color, num: c.num, grid: c.grid, pl: c.isPlayer ? 1 : 0, lap: c.lap || 1, lapStart: c.lapStart || 0, lapTimes: (c.lapTimes || []).slice() }, lkOf(c), c.finished ? Object.assign({ fin: 1, ft: c.finishTime }, c.busted ? { bust: 1 } : {}) : {}, c.isPlayer ? pf(k) : {})),   // (bust: arrested by the police: over the run's end, not at its finish)
      fin: race.finishOrder.map(ci).filter(k => k >= 0), ev: R.ev.map(e => Object.assign({}, e)), flags: R.flags.map(f => ({ t: f.t }))  },
      F ? { ty: F.ty, wxs: F.wxs, vnos: F.vnos, tez: F.tez } : { tez: R.tez, ty: race.wst && race.wst.tyres ? 1 : 0, wxs: X ? { at: X.at, dur: X.dur, r0: X.r0, r1: X.r1 } : undefined, vnos: typeof Vnos !== 'undefined' ? Vnos.out(race) : undefined });
    delete H.file; delete H.dev; return { H, frames: R.frames };
  }
  // a file's recording opened (H its header, frames the samples, js/napake.js has checked them): '' or why not
  function rrpOpen(H, frames) {
    const d = Core.TRACKS.find(x => x.id === H.track); if (!d) return 'proge ' + H.track + ' ta različica igre nima';
    if (mp && mp.race) return 'dirka s prijateljem še teče';
    const W = H.w >= REC_TL2 ? REC_TL2 : H.w >= REC_TL ? REC_TL : REC_W;   // (the width kept: with the trailers' angles (a road train's two) or without)
    if (H.w !== W) frames = frames.map(f => { const g = new Float32Array(1 + (H.n + 1) * W); g[0] = f[0]; for (let k = 0; k <= H.n; k++) for (let j = 0; j < Math.min(H.w, W); j++) g[1 + k * W + j] = f[1 + k * H.w + j]; return g; });   // (another width of a car: what both have)
    if (replay) { Napake.close(); hlOff(); replay = null; }
    if (bg === 'race') toTitle();
    Render.setAtmos({ season: H.season === 'winter' && d.noWinter ? 'summer' : H.season || 'summer', tod: H.tod || 'day' }, true);   // (def.noWinter: an old file's winter shown as the summer)
    ensureTrack(d.id, () => {
      const cars = H.cars.map((o, k) => { const c = new Core.Car(!o.pl && Core.MODELS.find(m => m.id === o.m) || modelById(o.m), { id: k + 1, isPlayer: !!o.pl, name: o.name, color: o.color, phys: physOf() });
        Object.assign(c, { num: o.num, grid: o.grid, lap: o.lap, lapStart: o.lapStart, lapTimes: o.lapTimes || [], finished: !!o.fin }); if (o.fin) c.finishTime = o.ft; Core.dressOnly(c, Core.lookRead(o.lk)); return c; });
      race = new Core.Race(track, { numAI: 0, laps: H.laps || 1, phys: physOf(), rain: H.rain || 0, damage: 0, seed: 7 });
      race.cars = cars; race.player = cars.find(c => c.isPlayer) || cars[0]; race.timeTrial = !!H.tt; race.state = 'done'; race.time = frames[frames.length - 1][0];
      race.finishOrder = (H.fin || []).map(k => cars[k]).filter(Boolean);
      race.fl = !track.open && cars.length > 1 ? { yel: [], ev: 0, evK: '', sc: null, scUsed: false, pev: 0, pevK: '' } : null;   // (the safety car, where it was out)
      Render.setStorm(false); Render.setLine(false); Render.setMarks(null); Render.attachRace(race); Render.resetCam();
      bg = 'race'; phase = 'done'; phaseT = 0; paused = false; school = null; qual = null; champRun = false;
      recd = { cars, n: cars.length, w: W, frames, next: Infinity, prev: -1, ev: H.ev || [], pos: null, last: new Map(), bytes: 0, out: race.time, flags: H.flags || [], file: H };
      replayStart();
    });
    return '';
  }
  const NK_HOOKS = {
    replay: () => replay, rec: () => recd, info: rpInfo, toast: (t, ms) => toast(t, ms), ui: () => replayUI(),
    inLoops: rpInLoops, track: () => track, get recW() { return recd ? recd.w : REC_W; }, dev: (on) => { PH.dev = !!on; },
    voznja: (on) => { if (on !== undefined) vzSet(on); return vzOn; },   // (Tekmeci po moji liniji in the tool's settings: ?voznja's switch, read or set)
    kje: () => (race && bg === 'race' && !(mp && mp.race) ? { t: race.time, track: track.def.id, rec: recd, lap: rpLap(race.player, race.time), s: rpS(race.player.q) } : null),   // (the race now: a note of the log, js/napake.js)
    where: rpWhere, meta: rpMeta, map: rpMap, shotAt: rpShotAt, flag: rpFlag, flags: () => (recd ? recd.flags : []),
    stop: () => { if (!replay) return; hlOff(); replay.play = false; replayUI(); },
    seek: (t) => { if (!replay) return; hlOff(); rpSeek(t); replay.play = false; if (replay.mode === 'flags') replay.zt = t; replayUI(); },   // (a flag's tap in Zastavice: that flag on now)
    span: () => replay && recd && recd.frames.length ? [recd.frames[0][0], replay.t1] : null,
    shot: (max) => Render.snapshot(recd.cars[replay.k], replay.cam, max),
    rrp: rrpOf, open: rrpOpen,
    carName: (id) => { const M = Core.MODELS.find(m => m.id === id); return M ? Core.heirOf(M).name : ''; },   // (the lists of recordings and collections: the player's car; a retired model's heir; a car the game does not have: none)
    view: (k, cam) => { const P = replay; if (!P) return; if (k >= 0 && k < recd.n) P.k = k; if (RP_CAM[cam]) P.cam = cam; Render.resetCam(); replayUI(); },   // (tools/posnetek.mjs: the car followed, the camera)
    // Zadnji posnetki: the race whose recording may be kept (not with a friend, not the new map's free driving, not the driving school's
    // lesson, which has no replay, nor its drive (SO, a hidden track: its recording could not be opened), not a file opened) and whether it is done: its player over the finish (caught by the police: no), or a
    // special mission over with its result (done or failed: its result's buttons leave it as ever); busy: a race driven or a replay playing
    // (the packing waits)
    dirka: () => (race && recd && bg === 'race' && !recd.file && recd.trk === track && !(mp && mp.race) && !race.nv && !school && !race.track.def.hidden && race.player ? { fin: (!!race.player.finished && !race.player.busted) || !!(MS.run && MS.run.res) || !!race.zbOver } : null),   // (race.zbOver: a novelty's own mode over by its rule, js/zabava/: the elimination race, the pursuit, the drag race)
    zaseden: () => !!(race && bg === 'race' && ((screen === 'none' && !paused && phase !== 'done' && !replay) || (replay && replay.play)))
  };
  // Najboljše vožnje (js/najboljse.js): a time trial driven alone over the finish (as Zadnji posnetki's dirka; not a special mission, not
  // a police chase, not a novelty's own mode); its physics the player's car's (the run's, not the setting's)
  const NV_HOOKS = { rrp: rrpOf, rec: () => recd, track: () => track, carName: NK_HOOKS.carName, phys: () => (race && race.player && race.player.phys) || physOf(),
    ime: (id) => trackName(id), cas: (t) => fmt(t), toast: (t, ms) => toast(t, ms),
    tt: () => { const d = NK_HOOKS.dirka(); return !!(d && race.timeTrial && race.player.finished && !race.player.busted && !MS.run && !race.pol && !race.zbMode); } };
  const NK_LEAVE = new Set(['to-title', 'restart', 'over-again', 'to-school', 'to-champ']);   // (the actions that leave a race: a race before its finish asks first, Napake.izhod)
  const leaveAct = (a, el) => { if (!(NK_LEAVE.has(a) && Napake.izhod(() => onAction(a, el)))) onAction(a, el); };
  function replayAct(a) {
    const P = replay, R = recd; if (!P) return;
    if (a === 'rp-hl') { if (P.hl) { hlOff(); replayUI(); } else replayHL(); return; }   // (Trenutki: the highlights on, or off: the whole race again)
    if (P.hl && a !== 'rp-play' && a !== 'rp-speed' && a !== 'rp-cam') hlOff();   // (a car, the start: the viewer's own way through the race; a camera: the moments go on with it)
    if (a === 'rp-restart' || a === 'rp-b5' || a === 'rp-f5') P.mode = 'all';   // (the viewer's own way through the race: the whole of it)
    if (a === 'rp-restart') { P.t = R.frames[0][0]; P.i = 0; P.play = true; Render.resetCam(); }
    else if (a === 'rp-play') { if (!P.play && P.t >= P.t1) { P.t = R.frames[0][0]; P.i = 0; Render.resetCam(); } P.play = !P.play; }   // (played to the end: from the start again, the camera there at once)
    else if (a === 'rp-b5' || a === 'rp-f5') rpSeek(P.t + (a === 'rp-f5' ? 5 : -5));
    else if (a === 'rp-fback' || a === 'rp-fnext') {   // a recorded frame back or on (20 a second; a big field's 10), the replay standing
      const F = R.frames, j = rpIdx(F, P.t); P.play = false;
      rpSeek(F[Core.clamp(a === 'rp-fnext' ? j + 1 : F[j][0] < P.t ? j : j - 1, 0, F.length - 1)][0]);
    }
    else if (a === 'rp-speed') P.speed = RP_SPEED[(RP_SPEED.indexOf(P.speed) + 1) % RP_SPEED.length];
    else if (a === 'rp-cam') { const K = [P.own].concat(RP_RING.filter(c => c !== P.own)); P.cam = K[(K.indexOf(P.cam) + 1) % K.length]; Render.resetCam(); }
    else if (a === 'rp-prev' || a === 'rp-next') { P.k = (P.k + (a === 'rp-next' ? 1 : R.n - 1)) % R.n; Render.resetCam(); }
    else if (a === 'rp-all') P.mode = 'all';
    else if (a === 'rp-flags') { const L = Napake.tocke(); let j = L.findIndex(p => p.t >= P.t - RP_ZB - 0.01); rpZGo(j < 0 ? 0 : j); }   // (the first flag from here on)
    else if (a === 'rp-zprev' || a === 'rp-znext') { if (P.mode === 'flags') rpZGo(rpZCur(Napake.tocke()) + (a === 'rp-znext' ? 1 : -1)); }
    else if (a === 'rp-race') { rpRace(); return; }
    else if (a === 'rp-exit' || a === 'rp-skip') { replayEnd(); return; }   // (Preskoči: the best moment cut short)
    replayUI();
  }
  // the timeline: a tap jumps there, a drag goes along it (the replay stands meanwhile, then plays on if it played); not in the best moment's video
  function rpLineBind() {
    const el = $('rp-line'); let drag = null;
    const at = (e) => { const P = replay, F = recd && recd.frames, r = el.getBoundingClientRect(); if (P && F) rpSeek(F[0][0] + Core.clamp((e.clientX - r.left) / Math.max(1, r.width), 0, 1) * (P.t1 - F[0][0])); };
    el.addEventListener('pointerdown', (e) => {
      if (!replay || (replay.hl && replay.hl.auto)) return;
      e.preventDefault(); hlOff(); drag = { id: e.pointerId, play: replay.play }; replay.play = false; replay.mode = 'all';
      try { el.setPointerCapture(e.pointerId); } catch (_) { }
      at(e); replayUI();
    });
    el.addEventListener('pointermove', (e) => { if (drag && e.pointerId === drag.id) at(e); });
    const up = (e) => { if (!drag || e.pointerId !== drag.id) return; if (replay) { replay.play = drag.play && replay.t < replay.t1; replayUI(); } drag = null; };
    el.addEventListener('pointerup', up); el.addEventListener('pointercancel', up);
  }
  // a car where the recording has it at time t (between two samples); W: the recording's width (its semi-trailer's angle, REC_TL)
  function rpPose(c, A, B, o, u, W) {
    const L = (j) => A[o + j] + (B[o + j] - A[o + j]) * u;
    c.x = c.px = L(0); c.y = c.py = L(1); c.z = c.pz = L(2); c.h = c.ph = A[o + 3] + Core.wrapPi(B[o + 3] - A[o + 3]) * u;
    c.vl = L(4); c.delta = L(5); c.inBrk = A[o + 6] & 1 ? 1 : 0; c.vx = Math.cos(c.h) * c.vl; c.vz = Math.sin(c.h) * c.vl;
    if (A[o + 6] >= 8) { const qa = Math.floor(A[o + 6] / 8) - 1, qb = B[o + 6] >= 8 ? Math.floor(B[o + 6] / 8) - 1 : -1, sa = (qa & 1023) / 1023, sb = qb >= 0 && (qb >> 10) === (qa >> 10) ? (qb & 1023) / 1023 : sa;   // (rolling over: posed as it was, Razbijanje · nov način)
      c.rl = { t: sa + (sb - sa) * u, T: 1, turns: qa & 1024 ? 2 : 1, dir: qa & 2048 ? 1 : -1, H: 0, k: 0 }; } else if (c.rl) c.rl = undefined;
    const gv = Math.abs(c.vl) / 14;   // (the gear and the revs as they might have been: a gear every 14 m/s; the cockpit's instruments)
    c.w = 0; c.beta = 0; c.air = 0; c.axF = 0; c.gear = c.vl < -0.5 ? -1 : Math.min(6, 1 + Math.floor(gv)); c.rpm = (c.m.redline || 7000) * (c.gear >= 6 ? Math.min(0.95, 0.5 + 0.08 * (gv - 5)) : 0.5 + 0.42 * (gv % 1)); c.inHand = 0; c.roadY = c.y; c.onCurb = false; if (c.ws) c.ws.fill(0); c.nvY = c.nvR = c.nvP = 0;   // (no kerb under a wheel, as the race left it: the view behind or over the car does not tremble)
    c.q = track.query(c.x, c.z, c.q && c.q.i >= 0 ? c.q.i : -1, c.q || {});
    if (c.tl) Core.tlPose(c, W > REC_W ? A[o + 7] + (B[o + 7] - A[o + 7]) * u : 0, track, W > REC_TL ? A[o + 8] + (B[o + 8] - A[o + 8]) * u : 0);   // (its semi-trailer on the kingpin at its angle; an older recording: straight behind)
  }
  // a car the results' replay poses (behind the results the race goes on until every car is home: restOn): the car as the race left it, kept
  // once, before the replay first poses it, and put back at the replay's end (replayEnd: its body, its place on the road and all else the
  // replay posed; the race steps it on from there). replayStart keeps every car so; Posnetek do sem keeps them its own way (rpKeep), a file has no race
  function rpOwn(c) { const P = replay; if (P && !P.here && !(recd && recd.file) && !(P.rpK && P.rpK.has(c))) (P.rpK || (P.rpK = new Map())).set(c, rpKeep1(c)); }   // (rpK: the replay's own list of them; P.own is its first camera)
  // a car the recording has falling as a body (recFall's samples) round time t, or one that carries a fall: the car's own numbers as its last
  // sample before the fall has them (its speed, its steering and its place on the road stay the edge's, as in the race), then where it is and
  // how it is turned between the two samples (the turn the shorter way round; after the fall's last sample on as it came to that one, for a
  // body put back while it still moves, never toward the sample that put it back), and c.fall.b
  // for the renderer: the replay's own object (rp; never the race's, which goes on after Posnetek do sem), the body's place the car's own
  // origin (hc 0), its knocks counted from the fall's first sample, the last one where the car is. Not falling at t: no fall on it
  function rpFall(c, F, i, o, u, W) {
    const A = F[i], B = F[Math.min(i + 1, F.length - 1)], s = o + 6, into = B[s] >= REC_FB;
    if (A[s] < REC_FB) {   // (on the road yet, or again; over the edge before the next sample: toward where that one has it, its heading still this one's)
      if (c.fall && (c.fall.rp || c.fall.b)) c.fall = null;
      rpPose(c, A, into ? A : B, o, u, W);
      if (into) { c.x = c.px = A[o] + (B[o] - A[o]) * u; c.y = c.py = c.roadY = A[o + 1] + (B[o + 1] - A[o + 1]) * u; c.z = c.pz = A[o + 2] + (B[o + 2] - A[o + 2]) * u; }
      return;
    }
    let e = i, hn = 0; for (; e > 0 && F[e - 1][s] >= REC_FB; e--) hn += (recKn(F[e][s]) - recKn(F[e - 1][s])) & 7;
    hn += recKn(F[e][s]); let E = F[Math.max(0, e - 1)];
    if (!e) { E = E.slice(); const ex = E[o + 3], ey = E[o + 4], ez = E[o + 5], ew = Math.sqrt(Math.max(0, 1 - ex * ex - ey * ey - ez * ez)); E[o + 3] = Math.atan2(2 * (ex * ez - ew * ey), 1 - 2 * (ey * ey + ez * ez)); E[o + 4] = E[o + 5] = 0; E[s] %= 8; }   // (a fall in the recording's very first sample, none of the road before it: that sample as a car standing there, its nose the body's; never its turn read as a heading, a speed and a steering, nor its bits as a roll)
    rpPose(c, E, E, o, 0, W);
    const R = c.fall && c.fall.rp ? c.fall : (c.fall = { rp: 1, e: -1, h: c.h, b: { x: 0, y: 0, z: 0, px: 0, py: 0, pz: 0, q: [0, 0, 0, 1], pq: [0, 0, 0, 1], hc: 0, hn: 0, hx: 0, hy: 0, hz: 0, hv: 0, hr: 0, nc: 0 } }), b = R.b, K = Math.floor(A[s] / REC_FB);
    if (R.e !== e) { R.e = e; R.h = c.h; }   // (e: the fall's first sample. Another fall than the frame before showed, the replay moved from one straight into the next: its heading the edge's it went over, until its nose says; never the other fall's)
    let x = A[o], y = A[o + 1], z = A[o + 2], qx = A[o + 3], qy = A[o + 4], qz = A[o + 5], qw = Math.sqrt(Math.max(0, 1 - qx * qx - qy * qy - qz * qz));
    const N = into ? B : i > 0 && F[i - 1][s] >= REC_FB ? F[i - 1] : A, d = N[0] - A[0];   // (N: the sample it moves to, or the one it came from; d: s to it)
    c.vx = c.vy = c.vz = 0;
    if (d) {
      let bx = N[o + 3], by = N[o + 4], bz = N[o + 5], bw = Math.sqrt(Math.max(0, 1 - bx * bx - by * by - bz * bz)); if (qx * bx + qy * by + qz * bz + qw * bw < 0) { bx = -bx; by = -by; bz = -bz; bw = -bw; }
      const g = d > 0 ? u : u * (B[0] - A[0]) / d; c.vx = (N[o] - x) / d; c.vy = (N[o + 1] - y) / d; c.vz = (N[o + 2] - z) / d;
      qx += (bx - qx) * g; qy += (by - qy) * g; qz += (bz - qz) * g; qw += (bw - qw) * g; x += (N[o] - x) * g; y += (N[o + 1] - y) * g; z += (N[o + 2] - z) * g;
    }
    const l = 1 / (Math.hypot(qx, qy, qz, qw) || 1); qx *= l; qy *= l; qz *= l; qw *= l;
    c.x = c.px = b.x = b.px = b.hx = x; c.y = c.py = c.roadY = b.y = b.py = b.hy = y; c.z = c.pz = b.z = b.pz = b.hz = z; c.air = 1;
    const r0 = 1 - 2 * (qy * qy + qz * qz), r6 = 2 * (qx * qz - qw * qy); if (r0 * r0 + r6 * r6 > 0.09) R.h = Math.atan2(r6, r0); c.h = c.ph = R.h;   // (its heading its nose's while the nose is not straight up or down, as Core fallBody has it)
    b.q[0] = b.pq[0] = qx; b.q[1] = b.pq[1] = qy; b.q[2] = b.pq[2] = qz; b.q[3] = b.pq[3] = qw;
    b.hn = hn; b.hv = hn ? 3 + REC_FV * ((K >> 6) + 0.5) : 0; b.hr = K & 32 ? 1 : 0; b.nc = K & 2 ? 1 : 0;
  }
  // the falls over an edge the recording holds (tools/posnetek.mjs: Padci čez rob), each car's runs of recFall's samples in the order of their
  // starts: [{ k: the car, t0, t1: the first and the last sample's time, n: its hard knocks }]
  function rpFalls() {
    const R = recd, out = []; if (!R) return out;
    for (let k = 0; k < R.n; k++) { const s = 7 + k * R.w; let cur = null, kp = 0;
      for (const f of R.frames) { if (f[s] < REC_FB) { cur = null; continue; } const kn = recKn(f[s]);
        if (cur) { cur.t1 = f[0]; cur.n += (kn - kp) & 7; } else out.push(cur = { k, t0: f[0], t1: f[0], n: kn }); kp = kn; } }
    return out.sort((a, b) => a.t0 - b.t0);
  }
  // the player's pit state where the recording has it at time t (recPit's log): c.rpPit, what the renderer reads for the crew and the pit
  // stop's film camera in the replay (Render crewLogic, pitCine); the race's own fields stay as the race left them (it goes on after it)
  function rpPit(t) {
    const L = recd.pit, c = race.player; if (!c || !L || !L.length) return;
    let i = L.length - 1; while (i > 0 && L[i].t > t) i--;
    const e = L[i], o = c.rpPit || (c.rpPit = {});
    o.inPit = e.inPit; o.pitState = e.st; o.pitDone = e.done; o.pitAP = e.ap; o.nb = !!e.nb; o.pitT = Core.clamp(t - e.t0, 0, e.dur); o.pitDur = e.dur; o.n = e.n; o.keepTy = !!e.keep; o.tyN = e.tn != null ? e.tn : null;   // (tyN: the new sets by then, Render crewStack: the stack as it was at that moment; a recording without it: the race's)
    // (the pit stop's camera, Render pitCine: the takeover, POTRDI and the box as the race had them, on the replay's clock)
    let j = i; while (j > 0 && L[j - 1].ap && L[j - 1].inPit) j--;
    o.tNow = t; o.pitApT = e.ap ? (L[j].apT != null ? L[j].apT : L[j].t) : null; o.pitCfT = e.ap && e.cf ? e.cfT : null; o.pitBoxT = null;
    if (e.ap) for (let m = j; m < L.length && L[m].ap; m++) if (L[m].st === 'repair') { const b = L[m].bxT != null ? L[m].bxT : L[m].t0; if (t >= b) o.pitBoxT = b; break; }   // (the box: from the stop's repair entry, also a moment before it when the car braked into its box)
  }
  // every recorded car (and the safety car, where it was out) where the recording has it at time t; i: a sample near it to search from
  function rpAt(k, t, out) {   // where car k was at time t (between the recording's frames): x, z and its speed, for the people by the road
    const F = recd.frames, i = rpIdx(F, t), A = F[i], B = F[Math.min(i + 1, F.length - 1)], u = B[0] > A[0] ? Core.clamp((t - A[0]) / (B[0] - A[0]), 0, 1) : 0, o = 1 + k * recd.w;   // (recd.w: the recording's own width, with the trailers' angles 8)
    out.x = A[o] + (B[o] - A[o]) * u; out.z = A[o + 2] + (B[o + 2] - A[o + 2]) * u;
    // (a sample of a body falling, recFall: the speed's place holds a part of its turn. Its speed over the ground from this sample to the fall's
    // next one, after the fall's last one as it came to that one (as rpFall moves it); a car going over the edge: the speed it went over at)
    const fa = A[o + 6] >= REC_FB, fb = B[o + 6] >= REC_FB, N = !fa ? null : fb && B[0] > A[0] ? B : i > 0 && F[i - 1][o + 6] >= REC_FB ? F[i - 1] : null;
    out.v = fa ? (N ? Math.hypot(N[o] - A[o], N[o + 2] - A[o + 2]) / Math.abs(N[0] - A[0]) : 0) : Math.abs(fb ? A[o + 4] : A[o + 4] + (B[o + 4] - A[o + 4]) * u);
    return out;
  }
  function rpPoseAll(t, i) {
    const P = replay, R = recd, F = R.frames;
    // the results' replay (Posnetek, the best moments, the automatic Najboljši trenutek): every car as the race left it, kept once just before
    // the replay first poses any (the finish's own frame may step the race on after replayStart) and put back at its end (replayEnd); the race
    // behind the results goes on from there, not from the replay's last pose. Posnetek do sem keeps them itself (rpHere), a file has no race
    if (!P.here && !R.file && !P.rpK) P.rpK = new Map(R.cars.map(c => [c, rpKeep1(c)]));
    while (i < F.length - 2 && F[i + 1][0] <= t) i++; while (i > 0 && F[i][0] > t) i--;
    const A = F[i], B = F[Math.min(i + 1, F.length - 1)], u = B[0] > A[0] ? Core.clamp((t - A[0]) / (B[0] - A[0]), 0, 1) : 0;
    for (let k = 0; k < R.n; k++) { const c = R.cars[k], o = 1 + k * R.w; if (c.fall && !c.fall.rp) rpOwn(c); if (A[o + 6] >= REC_FB || B[o + 6] >= REC_FB || (c.fall && (c.fall.rp || c.fall.b))) rpFall(c, F, i, o, u, R.w); else rpPose(c, A, B, o, u, R.w); }   // (a body falling down a slope: as it turns, rpFall)
    rpPit(t);   // (the player's pit stop where the recording has it, for the crew and the film camera)
    const o = 1 + R.n * R.w, scOn = (A[o + 6] & 2) !== 0;   // (the safety car, where it was out: its own car, posed like the others)
    if (race.fl) {
      if (scOn) { if (!P.sc) P.sc = new Core.Car(Core.MODELS[1], { id: 0, name: 'Varnostni avto', color: 0xdfe3e8, phys: physOf() }); P.sc.sc = true; P.sc.num = 0; rpPose(P.sc, A, B[o + 6] & 2 ? B : A, o, u); race.fl.sc = { car: P.sc, state: A[o + 6] & 4 ? 'out' : 'in', red: !!(A[o + 6] & 16) }; }
      else race.fl.sc = null;
      race.fl.red = A[o + 6] & 8 ? P.red || (P.red = { st: 'in' }) : null;   // (the red flag: the race stopped, for the pit exit's light, render.js crewExitStep; the replay's own, the race's kept: rpKeep)
    }
    return i;
  }
  function replayFrame(dt) {
    if (replay.hl && (replay.play || replay.hl.auto) && replay.t >= replay.hl.clips[replay.hl.i].t1 && !hlRec) { hlNext(); if (!replay) return; }   // (the highlights: the next moment; the best moment: once its video is done)
    const P = replay, R = recd, F = R.frames, t0 = P.t;
    if (P.tl !== t0) Render.crewSnap();   // (the time moved other than by playing (the start, ⏮, a moment of the highlights): the player's crew there at once)
    if (P.play) {   // (clk: the game's clock while it plays, for the tests)
      P.t = Math.min(P.t1, P.t + dt * P.speed); P.clk = (P.clk || 0) + dt;
      if (P.mode === 'flags' && P.zt != null && P.t >= Math.min(P.zt + RP_ZA, P.t1)) { rpSeek(P.zt - RP_ZB); Render.crewSnap(); }   // (Zastavice: the flag's moment again)
      else if (P.t >= P.t1) { P.play = false; replayUI(); }
    }
    P.i = rpPoseAll(P.t, P.i);
    const c = R.cars[P.k], H = P.hl, C = H && H.auto ? H.clips[H.i] : null;   // (the best moment: its own progress)
    $('rp-info').textContent = (c.isPlayer ? tr('Ti') : c.name) + ' · ' + fmt(Math.max(0, P.t), true);
    const pc = (C ? Core.clamp(100 * (P.t - C.t0) / Math.max(1e-3, C.t1 - C.t0), 0, 100) : 100 * (P.t - F[0][0]) / Math.max(1e-3, P.t1 - F[0][0])).toFixed(1) + '%';
    $('rp-prog').style.width = pc; $('rp-knob').style.left = pc; $('rp-now').textContent = rpClock(P.t); $('rp-len').textContent = rpClock(P.t1);
    const W = P.rpw || (P.rpw = { t: 0, k: 0, t0: F[0][0], at: (t, o) => rpAt(P.rpw.k, t, o) });   // (the spectators on the timeline: js/world-ljudje.js resim)
    W.t = P.t; W.k = P.k;
    P.tl = P.t; Render.frame(dt, 1, c, P.cam, { noFx: true, rdt: Math.max(0, P.t - t0), rp: W });   // (rdt: the recording's own step, dt × the speed, 0 while it stands: the pit crew and the film camera on its clock)
    if (hlRec) { hlvDraw(dt); if (C && P.t >= C.t1 && ++hlRec.tail >= HLV_TAIL) hlvStop(); }   // (the video ends with the moment's last picture, held a few frames: the encoder's last ones are lost at its stop)
  }

  /* ---------------- the best moment as a video (Nastavitve · Video po dirki, on by default): when a race is over the moment the
     highlights rate highest for the player (the player's own pass or win first, a fight at the front, a crash; else the player's finish)
     plays by itself from the TV cameras, about 12 s (Preskoči cuts it short), and is recorded as it plays: the picture with its caption
     (a canvas of its own, MediaRecorder; MP4 where the browser makes it, else WebM; no sound). Under the results then the video, looping,
     with Deli: the phone's share sheet (WhatsApp, Instagram, the gallery ...), elsewhere a file. Not online, not in a time trial. */
  const HLV_TYPES = ['video/mp4;codecs=avc1.42E01E', 'video/mp4;codecs=avc1', 'video/mp4', 'video/webm;codecs=vp9', 'video/webm;codecs=vp8', 'video/webm'];
  const HLV_LEN = 12, HLV_MIN = 3, HLV_TAIL = 8;   // (s: the moment; the least of it kept as a video when cut short; frames the last picture is held)
  let hlRec = null, hlVid = null;   // the recording under way { cv, x, mr, ch, mime, C, dur, on, track, id, race }; the video made { blob, url, type, name, dur, w, h, cap, track }
  function hlBest(pos) {   // the best moment of the race (pos: the player's place in the results): { t0, t1, k (the car followed), lbl, cap, say, vars }, or null
    const R = recd; if (!R || race.timeTrial || R.frames.length < 200) return null;
    const F = R.frames, tA = F[0][0], tEnd = F[F.length - 1][0], cars = R.cars, P = race.player, pi = cars.indexOf(P);
    let best = null, bs = -1;
    for (const e of R.ev) {   // (a pass with the player in it counts 2 more; a crash only as the highlights rate it)
      if (e.t < tA + 6 || e.t > tEnd - 2) continue;
      const s = e.sc + (e.kind === 'pass' && (e.a === pi || e.b === pi) ? 2 : 0); if (s > bs) { bs = s; best = e; }
    }
    const tf = P.finished && P.finishTime <= tEnd - 1 ? P.finishTime : null, fs = pos === 1 ? 8 : pos <= 3 ? 5 : 3;   // (the player's finish: a win, the podium, the line)
    let C;
    if (tf != null && (!best || fs >= bs)) C = { t: tf, pre: 9, k: pi, lbl: tr(pos === 1 ? 'ZMAGA' : 'CILJ'), cap: pos === 1 ? tr('Tvoja zmaga!') : tr('Ti · {0} mesto', Lang.ord(pos)), say: pos === 1 ? 'rpFinishMe' : '', vars: null };
    else if (best) {
      const a = cars[best.a], b = best.b >= 0 ? cars[best.b] : null;
      C = best.kind === 'pass' ? { t: best.t, pre: 8, k: best.a, lbl: tr('PREHITEVANJE'), cap: hlName(a) + ' ▸ ' + hlName(b) + ' · ' + tr('{0} mesto', Lang.ord(best.pos)),
        say: a.isPlayer ? 'rpPassMe' : b.isPlayer ? 'rpPassOnMe' : 'rpPass', vars: { a: a.name, b: b.name, pos: Comm.ordinal(best.pos) } }
        : { t: best.t, pre: 6, k: best.a, lbl: tr('NESREČA'), cap: hlName(a), say: a.isPlayer ? 'rpCrashMe' : 'rpCrash', vars: { a: a.name } };
    } else return null;
    let t0 = Math.max(tA, C.t - C.pre), t1 = Math.min(tEnd - 0.1, t0 + HLV_LEN); t0 = Math.max(tA, Math.min(t0, t1 - HLV_LEN));   // (12 s round the moment, inside the recording)
    if (t1 - t0 < 5) return null;
    return { t0, t1, k: Math.max(0, C.k), lbl: tr('NAJBOLJŠI TRENUTEK') + ' · ' + C.lbl, cap: C.cap, say: C.say, vars: C.vars };
  }
  function hlvAuto(pos) {   // finishRace: the best moment, when there is one (and the setting is on): true while it plays
    if (!S.hlv || race.chal || race.quali || race.timeTrial || school || (mp && mp.race)) return false;
    const C = hlBest(pos); if (!C) return false;
    replayStart(); if (!replay) return false;
    replay.hl = { clips: [C], i: -1, auto: true }; $('replay-ui').classList.add('auto');
    hlNext(); hlvStart(C);
    return true;
  }
  const hlvMime = () => { try { return window.MediaRecorder && HTMLCanvasElement.prototype.captureStream ? HLV_TYPES.find(t => MediaRecorder.isTypeSupported(t)) || null : null; } catch (_) { return null; } };
  function hlvStart(C) {   // the recorder on (the picture drawn into its canvas by hlvDraw after each of the replay's frames)
    const mime = hlvMime(), gl = $('gl'); if (!mime || !gl.width || !gl.height) return;
    const m16 = (v) => Math.max(16, Math.round(v / 16) * 16), k = Math.min(1, 1280 / Math.max(gl.width, gl.height));   // (the screen's shape, at most 1280 pixels; sides a multiple of 16 for the encoders)
    const cv = document.createElement('canvas'); cv.width = m16(gl.width * k); cv.height = m16(gl.height * k);
    const x = cv.getContext('2d'); if (!x) return;
    let mr; try { mr = new MediaRecorder(cv.captureStream(30), { mimeType: mime, videoBitsPerSecond: 5e6 }); } catch (_) { return; }
    const R = hlRec = { cv, x, mr, ch: [], mime, C, dur: 0, on: false, tail: 0, track: Lang.of(track.def, 'name'), id: track.def.id, race };
    mr.ondataavailable = (e) => { if (e.data && e.data.size) R.ch.push(e.data); };
    mr.onstop = () => hlvMade(R);
    R.vis = () => { try { if (document.hidden) mr.pause(); else if (mr.state === 'paused') { mr.resume(); R.gap = true; } } catch (_) { } };   // (the game hidden: the video waits too)
    document.addEventListener('visibilitychange', R.vis);
  }
  function hlvDraw(dt) {   // the replay's frame into the video: the picture, the game and the track at the top, the caption at the bottom
    const R = hlRec, x = R.x, gl = $('gl'), W = R.cv.width, H = R.cv.height, u = Math.min(W, H) / 720, C = R.C;
    if (R.on) R.dur += dt;
    x.drawImage(gl, 0, 0, W, H);
    const font = (w, px) => w + ' ' + Math.round(px * u) + "px 'Chakra Petch', 'Segoe UI', Roboto, sans-serif";
    x.textBaseline = 'alphabetic'; x.shadowColor = 'rgba(0,0,0,.8)'; x.shadowBlur = 6 * u;
    x.textAlign = 'left'; x.fillStyle = '#ffc629'; x.font = font('italic 700', 26); x.fillText('REAL ROADS ATLAS', 26 * u, 46 * u);
    x.fillStyle = '#f6f6f1'; x.font = font('italic 600', 22); x.fillText(R.track, 26 * u, 76 * u);
    x.shadowBlur = 0; x.textAlign = 'center';
    const f1 = font('italic 700', 19), f2 = font('italic 700', 34); x.font = f1; const w1 = x.measureText(C.lbl).width; x.font = f2; const w2 = x.measureText(C.cap).width;
    const bw = Math.min(W - 24 * u, Math.max(w1, w2) + 48 * u), bh = (C.cap ? 92 : 52) * u, by = H - bh - 30 * u;
    x.fillStyle = 'rgba(12,16,40,.78)'; x.beginPath(); if (x.roundRect) x.roundRect((W - bw) / 2, by, bw, bh, 8 * u); else x.rect((W - bw) / 2, by, bw, bh); x.fill();
    x.fillStyle = '#ffcf2e'; x.font = f1; x.fillText(C.lbl, W / 2, by + 34 * u, bw - 24 * u);
    if (C.cap) { x.fillStyle = '#f6f6f1'; x.font = f2; x.fillText(C.cap, W / 2, by + 76 * u, bw - 24 * u); }
    if (!R.on) { R.on = true; R.t0 = performance.now(); try { R.mr.start(); } catch (_) { hlvStop(); } }   // (the recorder on with the first picture)
  }
  function hlvDt(d) {   // the replay's step while it is recorded: a frame's real time (the first picture at the moment's start, the last one held; back from hidden: the time away left out)
    const R = hlRec; if (!R.on || R.tail) return 0;
    if (R.gap) { R.gap = false; return Math.min(d, 0.1); }
    return Math.min(d, 2);
  }
  function hlvStop() { const R = hlRec; if (!R) return; hlRec = null; R.wall = R.on ? (performance.now() - R.t0) / 1000 : 0;   // (s recorded on the real clock: the moment's 12 s, more where the frames are slow)
    document.removeEventListener('visibilitychange', R.vis); try { if (R.mr.state !== 'inactive') R.mr.stop(); else hlvMade(R); } catch (_) { } }
  function hlvMade(R) {   // the recorder done: the video (long enough) under the results
    const type = R.mime.split(';')[0], blob = new Blob(R.ch, { type });
    if (R.dur < HLV_MIN || !blob.size || R.race !== race) return;   // (too short; or the race left meanwhile)
    hlvClear();
    const dt = new Date(), p2 = (n) => String(n).padStart(2, '0'), name = 'dirka-' + R.id + '-' + dt.getFullYear() + p2(dt.getMonth() + 1) + p2(dt.getDate()) + '-' + p2(dt.getHours()) + p2(dt.getMinutes()) + p2(dt.getSeconds()) + (type === 'video/mp4' ? '.mp4' : '.webm');
    hlVid = { blob, url: URL.createObjectURL(blob), type, name, dur: R.dur, wall: R.wall || 0, w: R.cv.width, h: R.cv.height, cap: R.C.lbl + (R.C.cap ? ' · ' + R.C.cap : ''), track: R.track };
    const v = $('res-vid-v'); v.src = hlVid.url; v.play().catch(() => { });
    $('res-vid-cap').textContent = R.C.cap || R.C.lbl; $('res-vid').classList.remove('off');
  }
  function hlvClear() {   // a new race, the title: the video gone
    if (hlRec) { const R = hlRec; R.dur = 0; hlvStop(); }   // (cut off: no video)
    if (hlVid) { const v = $('res-vid-v'); v.pause(); v.removeAttribute('src'); v.load(); URL.revokeObjectURL(hlVid.url); hlVid = null; }
    $('res-vid').classList.add('off'); $('res-vid').classList.remove('big');
  }
  function hlvShare() {   // Deli: the phone's share sheet with the video; elsewhere (or when the phone cannot share a video) the file
    const V = hlVid; if (!V) return;
    const file = typeof File === 'function' ? new File([V.blob], V.name, { type: V.type }) : null, title = tr('Moj najboljši trenutek · {0}', V.track);
    const down = () => { const a = document.createElement('a'); a.href = V.url; a.download = V.name; document.body.appendChild(a); a.click(); a.remove(); toast(tr('Video shranjen: {0}', V.name), 2600); return 'file'; };
    let how = null;
    if (file && matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) how = navigator.share({ files: [file], title, text: title + ' (Real Roads Atlas)' }).then(() => 'share', (e) => (e && e.name === 'AbortError' ? 'abort' : down()));
    else how = Promise.resolve(down());
    how.then((h) => { window.__game.lastVideo = { how: h, name: V.name, type: V.type, bytes: V.blob.size }; });   // (the tests)
  }

  /* ---------------- photo mode (Foto in the pause, or in the replay): the race (or the recording) stands still, the HUD and the controls
     hidden; the camera circles the car (a drag: round it and up or down; two fingers, the mouse wheel or - / +: nearer or farther), a
     lens, a filter, a sharp car in a soft world (the high quality's depth of field); the picture saved: the phone's share sheet, else a
     PNG file ---------------- */
  const PH_LENS = [[24, 70], [35, 52], [50, 38], [85, 23]];   // (mm, the vertical field of view for it)
  const PH_FILT = [   // name, the CSS filter on the screen, and the same in steps for the saved picture (saturate, sepia, contrast)
    ['brez', '', []], ['živo', 'saturate(1.45) contrast(1.08)', [['sat', 1.45], ['con', 1.08]]], ['črno-belo', 'grayscale(1) contrast(1.15)', [['sat', 0], ['con', 1.15]]],
    ['sepija', 'sepia(0.85) contrast(1.05)', [['sep', 0.85], ['con', 1.05]]], ['film', 'contrast(1.12) saturate(0.85) sepia(0.18)', [['con', 1.12], ['sat', 0.85], ['sep', 0.18]], true]];
  let photo = null;
  // Ogled vozila's distance: how far from the look-at point (0.7 m up) a camera `a` round from the nose and `p` above the horizon stands for
  // the vehicle's box (len × wid, ht tall, on the ground) to fill at most fx of the picture's half-width and fy of its half-height (tv: the
  // lens's tan of half the vertical view; asp: width / height). Each corner where the camera sees it (the near ones larger), so a close
  // camera still has the whole car in the picture
  function viewFit(len, wid, ht, a, p, tv, asp, fx, fy) {
    const cp = Math.cos(p), fX = -Math.cos(a) * cp, fY = -Math.sin(p), fZ = -Math.sin(a) * cp, rX = Math.sin(a), rZ = -Math.cos(a);   // (looking at the car; to the right)
    const uX = -rZ * fY, uY = rZ * fX - rX * fZ, uZ = rX * fY, th = tv * asp; let d = 0;   // (up in the picture)
    for (const X of [-len / 2, len / 2]) for (const Y of [-0.7, ht - 0.7]) for (const Z of [-wid / 2, wid / 2]) {
      const cf = X * fX + Y * fY + Z * fZ;   // (a corner's depth is d + cf: across and up it may reach fx·th and fy·tv of that)
      d = Math.max(d, Math.abs(X * rX + Z * rZ) / (fx * th) - cf, Math.abs(X * uX + Y * uY + Z * uZ) / (fy * tv) - cf);
    }
    return d;
  }
  // from: 'pause', 'replay' or 'results' (the race stands still meanwhile); view (Ogled vozila on the pause and the results): the player's
  // car up close (the wreck seen as it is), else the camera starts where the game's was
  // the point the photo mode looks at and goes round: the car's middle; a semi-trailer's rig (Core c.tl, docs/titan-cisterna.md) the middle
  // of all of it, the tractor's nose to the trailer's tail (len: that length, straight; ht, wid: the taller, the wider of the two)
  function phMid(c) {
    const T = c.tl; if (!T) return { x: c.x, z: c.z, len: c.m.len, wid: c.m.wid, ht: 0 };
    const E = T.next || T, hl = c.m.len / 2, tl = E.m.len / 2, nx = c.x + Math.cos(c.h) * hl, nz = c.z + Math.sin(c.h) * hl, ex = E.x - Math.cos(E.h) * tl, ez = E.z - Math.sin(E.h) * tl;   // (E: a road train's second tank, docs/zrcalni-vlak.md)
    return { x: (nx + ex) / 2, z: (nz + ez) / 2, len: c.m.len + T.back, wid: Math.max(c.m.wid, T.D.wid), ht: T.D.ht };
  }
  function photoStart(from, view) {
    const car = from === 'replay' && replay ? recd.cars[replay.k] : race && race.player; if (!car) return;
    if (from === 'replay') { replay.play = false; replayUI(); $('replay-ui').classList.add('off'); }
    const cm = Render.camera, cy = (car.y || 0) + 0.7, mid = phMid(car), dx = cm.position.x - mid.x, dz = cm.position.z - mid.z, dy = cm.position.y - cy, d = Math.hypot(dx, dy, dz);
    const inCar = d < 3;   // (from the cockpit: behind the car, a little above it)
    photo = { from, car, yaw: inCar ? car.h + Math.PI + 0.5 : Math.atan2(dz, dx), pitch: inCar ? 0.22 : Core.clamp(Math.asin(dy / Math.max(1, d)), 0.03, 1.4), dist: inCar ? 8 : Core.clamp(d, 4, 40),
      lens: 1, filt: 0, blur: false, hide: false, ptrs: new Map(), pinch: 0, moved: 0, prev: Render.cam.shot || null, shot: { sky: true, floor: true, near: 0.3, blur: 0 }, wasPaused: paused, view: !!view };
    if (view) {   // (from the front three-quarters, close: the whole car on ~2/3 of the picture with a 50 mm lens on a phone on its side; held
      // upright the 24 mm one and the car across ~90 % of the width (a 50 mm would stand ~22 m off, behind whatever is in between). The
      // side of the car nearer the middle of the road (a car stopped on the run-off: from over the road, not from the trees beyond it),
      // where no other car stands in between (in a pack, the side with fewer); from behind when the car stands across the road and its
      // front is no better)
      const M = car.m, a = 0.62, pitch = 0.3, up = window.innerWidth < window.innerHeight, lens = up ? 0 : 2, tv = Math.tan(PH_LENS[lens][1] * Math.PI / 360);
      const ht = Math.max((M.def && M.def.parts && M.def.parts.ht) || 1.4, mid.ht), asp = Math.max(0.3, window.innerWidth / Math.max(1, window.innerHeight));
      photo.pitch = pitch; photo.lens = lens; photo.dist = Core.clamp(viewFit(mid.len, mid.wid, ht, a, pitch, tv, asp, up ? 0.92 : 0.66, up ? 0.8 : 0.66), 4, 40);
      const T = race.track, q = {}, r = Math.cos(pitch) * photo.dist; let best = Infinity;
      const inWay = (cx, cz) => {   // (how many other cars stand with their middle in the line of sight, between the camera and the car's nose)
        const ex = mid.x - cx, ez = mid.z - cz, e2 = ex * ex + ez * ez, t1 = 1 - mid.len * 0.5 / r; let n = 0;
        for (const o of race.cars) { if (o === car) continue; const t = ((o.x - cx) * ex + (o.z - cz) * ez) / e2;
          if (t > 0 && t < t1 && Math.hypot(o.x - cx - t * ex, o.z - cz - t * ez) < o.m.wid * 0.5 + 0.5) n++; }
        return n; };
      for (const [y, pen] of [[car.h + a, 0], [car.h - a, 0], [car.h + Math.PI - a, 3], [car.h + Math.PI + a, 3]]) {
        const cx = mid.x + Math.cos(y) * r, cz = mid.z + Math.sin(y) * r; T.query(cx, cz, car.q ? car.q.i : -1, q);
        const k = Math.abs(q.d) + pen + 5 * inWay(cx, cz); if (k < best) { best = k; photo.yaw = y; }
      }
    }
    if (from === 'results') paused = true;   // (the results: the race behind them stands while the car is looked at)
    showScreen('photo'); photoUI(); photoPose(); Render.setShot(photo.shot); Render.clearSparks();
  }
  function photoEnd() {
    if (!photo) return;
    const P = photo; photo = null; $('gl').style.filter = ''; $('s-photo').classList.remove('hidden');
    Render.setShot(P.prev);
    if (P.from === 'replay' && replay) { showScreen('none'); $('hud').classList.add('off'); $('btn-pause').classList.add('off'); $('touch').classList.add('off'); $('replay-ui').classList.remove('off'); }
    else { paused = P.wasPaused; showScreen(P.from === 'results' ? 'results' : 'pause'); }
  }
  function photoPose() {
    const P = photo, c = P.car, S0 = P.shot, cy = (c.y || 0) + 0.7, cp = Math.cos(P.pitch), m = phMid(c);
    S0.px = m.x + Math.cos(P.yaw) * cp * P.dist; S0.pz = m.z + Math.sin(P.yaw) * cp * P.dist; S0.py = cy + Math.sin(P.pitch) * P.dist;
    S0.tx = m.x; S0.ty = cy; S0.tz = m.z; S0.fov = PH_LENS[P.lens][1]; S0.fogD = Math.max(70, P.dist * 1.6); S0.blur = P.blur ? 0.9 : 0;
  }
  function photoUI() {
    const P = photo; if (!P) return;
    $('ph-lens').textContent = tr('Objektiv {0} mm', PH_LENS[P.lens][0]); $('ph-filter').textContent = tr('Filter: {0}', tr(PH_FILT[P.filt][0]));
    $('ph-blur').textContent = tr('Ostrina: {0}', tr(P.blur ? 'avto' : 'vse')); $('ph-blur').classList.toggle('off', S.quality !== 'high');   // (the depth of field: the high quality's picture only)
    $('gl').style.filter = PH_FILT[P.filt][1]; $('ph-vig').classList.toggle('on', !!PH_FILT[P.filt][3]);
    $('s-photo').classList.toggle('hidden', P.hide);
  }
  function photoAct(a) {
    const P = photo; if (!P) return;
    if (a === 'ph-lens') P.lens = (P.lens + 1) % PH_LENS.length;
    else if (a === 'ph-filter') P.filt = (P.filt + 1) % PH_FILT.length;
    else if (a === 'ph-blur') P.blur = !P.blur;
    else if (a === 'ph-in' || a === 'ph-out') P.dist = Core.clamp(P.dist * (a === 'ph-in' ? 0.8 : 1.25), 2.5, 60);
    else if (a === 'ph-hide') P.hide = true;
    else if (a === 'ph-save') { photoSave(); return; }
    else if (a === 'ph-exit') { photoEnd(); return; }
    photoUI(); photoPose();
  }
  // the saved picture: drawn again sharper (Render.snapshot), the filter's steps on its pixels (as the CSS filter shows it), the film's vignette
  function photoSave() {
    const P = photo; photoPose();
    let cv = null; try { cv = Render.snapshot(P.car, replay ? replay.cam : S.camera, 1920); } catch (_) { }
    if (!cv) { toast(tr('Slike ni bilo mogoče narediti.'), 2400); return; }
    const F = PH_FILT[P.filt], x = cv.getContext('2d'), w = cv.width, h = cv.height;
    if (F[2].length) {
      const img = x.getImageData(0, 0, w, h), d = img.data;
      for (const [op, v] of F[2]) {
        if (op === 'con') { for (let i = 0; i < d.length; i += 4) { d[i] = (d[i] - 127.5) * v + 127.5; d[i + 1] = (d[i + 1] - 127.5) * v + 127.5; d[i + 2] = (d[i + 2] - 127.5) * v + 127.5; } continue; }
        const m = op === 'sat' ? [0.213 + 0.787 * v, 0.715 - 0.715 * v, 0.072 - 0.072 * v, 0.213 - 0.213 * v, 0.715 + 0.285 * v, 0.072 - 0.072 * v, 0.213 - 0.213 * v, 0.715 - 0.715 * v, 0.072 + 0.928 * v]
          : (u => [0.393 + 0.607 * u, 0.769 - 0.769 * u, 0.189 - 0.189 * u, 0.349 - 0.349 * u, 0.686 + 0.314 * u, 0.168 - 0.168 * u, 0.272 - 0.272 * u, 0.534 - 0.534 * u, 0.131 + 0.869 * u])(1 - v);   // (the CSS filters' own matrices)
        for (let i = 0; i < d.length; i += 4) { const r = d[i], g = d[i + 1], b = d[i + 2]; d[i] = m[0] * r + m[1] * g + m[2] * b; d[i + 1] = m[3] * r + m[4] * g + m[5] * b; d[i + 2] = m[6] * r + m[7] * g + m[8] * b; }
      }
      x.putImageData(img, 0, 0);
    }
    if (F[3]) { const gr = x.createRadialGradient(w / 2, h / 2, Math.min(w, h) * 0.35, w / 2, h / 2, Math.hypot(w, h) / 2); gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,0,0.5)'); x.fillStyle = gr; x.fillRect(0, 0, w, h); }
    const dt = new Date(), p2 = (n) => String(n).padStart(2, '0'), name = 'dirka-' + track.def.id + '-' + dt.getFullYear() + p2(dt.getMonth() + 1) + p2(dt.getDate()) + '-' + p2(dt.getHours()) + p2(dt.getMinutes()) + p2(dt.getSeconds()) + '.png';
    const done = (how) => { toast(how === 'share' ? tr('Slika je pripravljena za deljenje.') : tr('Slika shranjena: {0}', name), 2600); };
    cv.toBlob((b) => {
      if (!b) { toast(tr('Slike ni bilo mogoče shraniti.'), 2400); return; }
      window.__game.lastPhoto = { w, h, bytes: b.size, name, filter: F[0] };   // (the tests)
      const file = typeof File === 'function' ? new File([b], name, { type: 'image/png' }) : null;
      const down = () => { const url = URL.createObjectURL(b), a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000); done('file'); };
      if (file && matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) navigator.share({ files: [file], title: tr('Dirka · {0}', Lang.of(track.def, 'name')) }).then(() => done('share'), (e) => { if (!e || e.name !== 'AbortError') down(); });
      else down();
    }, 'image/png');
  }
  // the drag round the car, two fingers for the distance; a tap shows the hidden buttons again
  function photoPtr(e) {
    const P = photo; if (!P) return;
    const pd = () => { const a = [...P.ptrs.values()]; return a.length >= 2 ? Math.hypot(a[0].x - a[1].x, a[0].y - a[1].y) : 0; };
    if (e.type === 'pointerdown') { P.ptrs.set(e.pointerId, { x: e.clientX, y: e.clientY }); P.moved = 0; P.pinch = pd(); try { e.target.setPointerCapture(e.pointerId); } catch (_) { } return; }
    const q = P.ptrs.get(e.pointerId); if (!q) return;
    if (e.type === 'pointermove') {
      const dx = e.clientX - q.x, dy = e.clientY - q.y; q.x = e.clientX; q.y = e.clientY; P.moved += Math.abs(dx) + Math.abs(dy);
      if (P.ptrs.size >= 2) { const d = pd(); if (P.pinch > 0 && d > 0) P.dist = Core.clamp(P.dist * P.pinch / d, 2.5, 60); P.pinch = d; }
      else { P.yaw += dx * 0.008; P.pitch = Core.clamp(P.pitch + dy * 0.006, 0.02, 1.45); }
      photoPose(); return;
    }
    P.ptrs.delete(e.pointerId); P.pinch = pd();   // (up, cancel)
    if (P.hide && P.moved < 8) { P.hide = false; photoUI(); }
  }
  function photoKey(e) {
    const P = photo; if (!P || screen !== 'photo') return;
    const k = e.code, step = e.shiftKey ? 0.2 : 0.07;
    if (k === 'ArrowLeft' || k === 'ArrowRight') P.yaw += (k === 'ArrowLeft' ? -1 : 1) * step;
    else if (k === 'ArrowUp' || k === 'ArrowDown') P.pitch = Core.clamp(P.pitch + (k === 'ArrowUp' ? 1 : -1) * step * 0.6, 0.02, 1.45);
    else if (k === 'Equal' || k === 'NumpadAdd' || k === 'KeyW') P.dist = Core.clamp(P.dist * 0.9, 2.5, 60);
    else if (k === 'Minus' || k === 'NumpadSubtract' || k === 'KeyS') P.dist = Core.clamp(P.dist * 1.11, 2.5, 60);
    else if (k === 'Enter' || k === 'Space') { e.preventDefault(); photoSave(); return; }
    else if (k === 'Escape' || k === 'Backspace') { photoEnd(); return; }
    else if (k === 'KeyH') { P.hide = !P.hide; photoUI(); return; }
    else return;
    e.preventDefault(); photoPose();
  }
  // a pad in the photo mode: the right stick circles the car, the triggers nearer and farther (the buttons: the menus' A, B, the stick)
  function photoPad(dt) {
    const P = photo, G = Input.pad; if (!P || !G.on) return;
    if (G.rx || G.ry || G.rt > 0.05 || G.lt > 0.05) { P.yaw += (G.rx || 0) * dt * 1.8; P.pitch = Core.clamp(P.pitch - (G.ry || 0) * dt * 1.2, 0.02, 1.45); P.dist = Core.clamp(P.dist * Math.exp(((G.lt || 0) - (G.rt || 0)) * dt * 1.2), 2.5, 60); photoPose(); }
  }

  /* ---------------- career ---------------- */
  // the rivals' characters (Race opts.chars, Core.driverChar): in words
  const chrWords = (k) => { const d = Core.driverChar(k); return [d.agg >= 0.7 ? 'agresivna vožnja' : d.agg <= 0.35 ? 'previdna vožnja' : 'uravnotežena vožnja', d.err >= 0.55 ? 'popušča pod pritiskom' : d.err <= 0.2 ? 'mirna kri' : ''].filter(Boolean).map(w => tr(w)).join(', '); };
  const commName = (c) => String(c.name).split(/\s+/).pop();   // (the commentator: the nickname, one word)
  function buildCareerScreen() {
    const on = inCareer(), C = Core.CAREER, rv = career && career.rival;
    $('career-rival').textContent = !career ? '' : rv ? tr('Stalni tekmec: {0} ({1}) · ti {2}, tekmec {3}.', Core.DRIVER_NAMES[rv.k], chrWords(rv.k), rv.me, rv.him) : tr('Stalni tekmec: izbran bo po prvi dirki v karieri.');
    $('career-money').textContent = career ? eur(career.money) : eur(C.start);
    $('career-info').textContent = (career ? tr('Dirk: {0}, zmag: {1}, zasluženo skupaj {2}. ', career.races, career.wins, eur(career.earned)) : '') +
      tr('V karieri z dirkami, prvenstvi in kronometri služiš denar: več za boljše mesto, daljšo dirko in težje nasprotnike, še več za najhitrejši krog, prvo štartno mesto, naslov prvaka in medalje. ') +
      tr('Z denarjem kupuješ avte in nadgradnje. Začneš z {0} in avtom {1}.', eur(C.start), Core.MODELS.find(m => m.id === C.car0).name) + (on ? '' : career ? tr(' Kariera je zdaj izklopljena: voziš prosto, z vsemi avti.') : '');
    // the garage: every car by category (the display order: in each the cheapest first), the ones bought marked
    $('career-garage').innerHTML = catList().map(c => '<h4 class="gcat">' + esc(tr(c.name)) + '</h4>' + catCars(c.id).map(i => { const m = Core.MODELS[i], own = career && career.cars.includes(m.id);
      return '<div class="gcar' + (own ? ' own' : '') + '" data-g="' + c.id + '"><b>' + esc(m.name) + '</b>' + (own ? tr('v garaži') : '<span class="pr">' + eur(priceOf(m.id)) + '</span>') + '</div>'; }).join('')).join('');
    $('career-toggle').textContent = tr(!career ? 'Začni kariero' : on ? 'Izklopi kariero' : 'Nadaljuj kariero');
    $('career-reset').classList.toggle('off', !career); $('career-reset').textContent = tr('Nova kariera');
  }
  let careerResetT = 0;
  function careerToggle() {
    if (!career) career = careerNew(); else career.on = !career.on;
    careerSave();
    if (inCareer() && !owned(Core.MODELS[S.car].id)) { S.car = Core.MODELS.findIndex(m => m.id === career.cars[0]); save(); }   // (a car from the garage)
    toast(inCareer() ? tr('Kariera: {0} na računu.', eur(career.money)) : tr('Kariera je izklopljena, voziš prosto.'), 2600);
    buildCareerScreen(); refreshSegs();
  }
  // the reward of a race / qualifying / time trial in the career: added now, grown with the value of the car it is won in (Core.careerCarK:
  // the race's car, a rented one too); the line for the results screen ('' outside the career)
  function careerPay(sum, what) {
    if (!inCareer() || !(sum > 0) || (mp && mp.race)) return '';
    const car = race && race.player ? race.player.m.id : Core.MODELS[S.car].id; sum = Math.round(sum * Core.careerCarK(car) / 50) * 50;
    career.money += sum; career.earned += sum; careerSave();
    if (career.earned >= 100000 && !careerIsTest()) achGet('rich');
    return tr(' {0}: +{1} (imaš {2}).', tr(what), eur(sum), eur(career.money));
  }
  // the path's rewards (js/kariera.js poPokalu, poDirki: a cup's place, a stage opened, the first win on a track, a class goal): paid as they
  // are, not grown with the car (the economy of docs/kariera-1-0.md, tested in tests/kariera.test.js); the career (with its pot) saved; the
  // lines for the results screen ('' outside the career, online)
  function careerGift(o) {
    if (!inCareer() || (mp && mp.race) || !o || !o.career) return '';
    career.pot = o.career.pot;
    let txt = '';
    for (const n of o.nagrade || []) { if (!(n.amount > 0)) continue; career.money += n.amount; career.earned += n.amount;
      txt += tr(' {0}: +{1} (imaš {2}).', Lang.cur === 'en' ? n.en : n.name, eur(n.amount), eur(career.money)); }
    careerSave();
    if (career.earned >= 100000 && !careerIsTest()) achGet('rich');
    return txt;
  }
  // a career race's end for the path (Kariera.poDirki): the track, the place (0: out), the car and its class, the km driven, a time trial's medal
  const careerPath = (ev) => inCareer() && !(mp && mp.race) ? careerGift(Kariera.poDirki(career, Object.assign({ car: race.player.m.id, cat: race.player.m.cat }, ev), KP)) : '';
  // the career's own car brings its wear (the garage's cond, not serviced since: Core.careerWear) into a race of its own (apart: online,
  // the school, a challenge, whose cars are as new)
  function careerCond(M, apart) {
    const P = race && race.player; if (apart || !P || !inCareer() || !career.cars.includes(M.id) || P.m.id !== M.id) return;
    const g = garOf(M.id); if (g && isObj(g.cond)) Core.careerWear(P, g.cond, isObj(g.wreck) ? g.wreck : null);
  }
  // after a career race (its result): the rented car given back; the player's own keeps its knocks, its dirt and its engine's wear till
  // the garage's service (the garage's cond, 0..1): the body 1 less the damage at the finish (repaired in the pits: as the crew left it)
  // less a chip, the dirt the renderer's and some dust, the engine 1 % a race and up to 2 % more on a long one, 3 % more for a wreck
  function careerAfter() {
    const P = race && race.player; if (!inCareer() || !P || (mp && mp.race)) return;
    const id = P.m.id;
    if (rentId() === id) { skodaVid(P, id); delete career.rent; careerSave(); return; }
    if (race.chal || school) return;
    if (!career.cars.includes(id)) { skodaVid(P, id); return; }
    if (race.skKar) return; race.skKar = true;   // (once a race: KONEC IGRE keeps it already, its Rezultati not again)
    if (!isObj(career.garage)) career.garage = { car: id, cars: {} }; if (!isObj(career.garage.cars)) career.garage.cars = {};
    const g = career.garage.cars[id] = garOf(id) || { deli: {}, color: S.color, stripe: true, cond: {}, have: {} };
    g.cond = condAfter(P, g.cond, true);
    const w = Core.wreckOf ? Core.wreckOf(P) : null; if (w) g.wreck = w; else delete g.wreck;   // (point 16 A: the dents, glass, lamps, parts off kept till the service)
    careerSkoda(P, id);
    careerSave(); skodaVid(P, id, career.skoda && career.skoda[id] || null);
  }
  // the garage's cond after a race (c0: before it): the body 1 less the damage at the finish (repaired in the pits: as the crew left it) less
  // a chip, the dirt the renderer's and some dust; eng: the engine's wear too (the career's: outside it the engine wears nothing, careerCond)
  function condAfter(P, c0, eng) {
    c0 = isObj(c0) ? c0 : {}; const q = (v) => Number.isFinite(v) ? clamp(v, 0, 1) : 1, r3 = (v) => Math.round(clamp(v, 0, 1) * 1000) / 1000;
    const T = race.track, dr = typeof Render !== 'undefined' && Render.dirtOf ? Render.dirtOf(P) : null, km = (T.open ? T.raceLen || T.len : T.len * Math.min(race.laps || 1, 30)) / 1000;
    return { clean: r3((dr != null ? 1 - dr : q(c0.clean)) - 0.04), body: r3(((P.repairN || 0) > 0 ? 1 - P.dmg : Math.min(q(c0.body), 1 - P.dmg)) - 0.01),
      engine: eng ? r3(q(c0.engine) - 0.01 - 0.005 * Math.min(4, km / 4) - (P.dmg >= 0.6 ? 0.03 : 0)) : q(c0.engine) };
  }
  // the damage the car came home with, for the garage to show (docs/garaza-detajl.md): career.skoda[id] = { dmg, cona, lost, kolesa, praske };
  // knocks not repaired since (the garage's bodywork service clears it) add up: the worst of each zone, every part lost; repaired in the
  // pits: only what it finished with
  const SK_DEL = { bumperF: 'odbijac-spredaj', bumperR: 'odbijac-zadaj', hood: 'pokrov-motorja', trunk: 'pokrov-prtljaznika', fenderL: 'blatnik-levo', fenderR: 'blatnik-desno', quarterL: 'bok-levo',
    quarterR: 'bok-desno', doorL: 'vrata-levo', doorR: 'vrata-desno', mirrorL: 'ogledalo-levo', mirrorR: 'ogledalo-desno', wing: 'spojler', spoiler: 'spojler' };
  const SK_STEKLO = ['steklo-spredaj', 'steklo-zadaj', 'steklo-levo', 'steklo-desno'], SK_LUC = ['luc-spredaj-levo', 'luc-spredaj-desno', 'luc-zadaj-levo', 'luc-zadaj-desno'];
  function skodaOf(P, prej, st) {
    const r2 = (v) => Math.round(clamp(Number.isFinite(v) ? v : 0, 0, 1) * 100) / 100, dz = P.dz || [], PT = Core.partsOf(P.m), lost = [], kolesa = [false, false, false, false];
    const s = { dmg: r2(P.dmg), cona: { spredaj: r2(dz[0]), zadaj: r2(dz[1]), levo: r2(dz[2]), desno: r2(dz[3]), streha: r2(P.roofDmg) }, lost, kolesa, praske: 0 };
    for (const k in P.lost || {}) { const pt = PT[k]; if (pt && pt.wh != null) kolesa[pt.wh] = true; else lost.push(SK_DEL[k] || k); }
    for (let k = 0; k < 4; k++) { if (P.winOut && P.winOut[k]) lost.push(SK_STEKLO[k]); if (P.lightOut && P.lightOut[k]) lost.push(SK_LUC[k]); }
    s.praske = r2(0.6 * Math.max(dz[0] || 0, dz[1] || 0, dz[2] || 0, dz[3] || 0) + 0.6 * (P.dmg || 0));
    if (isObj(prej) && !((P.repairN || 0) > 0)) { const pc = isObj(prej.cona) ? prej.cona : {};
      s.dmg = Math.max(s.dmg, r2(prej.dmg)); s.praske = Math.max(s.praske, r2(prej.praske)); for (const k in s.cona) s.cona[k] = Math.max(s.cona[k], r2(pc[k]));
      if (Array.isArray(prej.lost)) for (const n of prej.lost) if (typeof n === 'string' && n.length < 40) lost.push(n);
      if (Array.isArray(prej.kolesa)) for (let k = 0; k < 4; k++) if (prej.kolesa[k]) kolesa[k] = true; }
    s.lost = lost.filter((n, i) => lost.indexOf(n) === i).sort();
    const nic = s.dmg < 0.01 && s.praske < 0.01 && !s.lost.length && !kolesa.some(Boolean) && !Object.keys(s.cona).some(k => s.cona[k] >= 0.01);
    const d = st ? dirkaOf(P, st, !((P.repairN || 0) > 0) && isObj(prej) && isObj(prej.dirka) ? prej.dirka : null) : null;
    if (nic && !(d && (d.k >= 0.005 || d.udarci.length || d.scr >= 0.005 || (d.sledi && d.sledi.length) || (d.strgi && Math.max(d.strgi[0], d.strgi[1]) >= 0.005)))) return null; if (d) s.dirka = d; return s;   // (the lightest knock and scratch kept too: the garage draws them)
  }
  // the car exactly as the race finished it (st: Render.stanjeOf, the race's view), for the garage to build it the same (Render.garageState):
  // its knocks (udarci: the view's own, in order; the career's old ones of the race before taken from that race's, pd), the core's parts,
  // lamps, panes, wheels off and roof, the dirt (k: the renderer's dirtU, blato: its mud's share) and the scratches as they were
  function dirkaOf(P, st, pd) {
    const r3 = (v) => Math.round(clamp(Number.isFinite(v) ? v : 0, 0, 1) * 1000) / 1000, b4 = (a) => [0, 1, 2, 3].map(k => a && a[k] ? 1 : 0), m4 = (a, b) => [0, 1, 2, 3].map(k => tocno(a && a[k], b && b[k]));
    // (how battered: not rounded. The garage decides by it again which parts hang open (kitParts, 0.6 of a part's threshold): a zone just under
    // it, rounded up to it, hung a part open there that was shut in the race)
    const tocno = (a, b) => clamp(Math.max(Number.isFinite(a) ? a : 0, Number.isFinite(b) ? b : 0), 0, 1);
    const ok = (e) => isObj(e) && Number.isFinite(e.lx) && Number.isFinite(e.lz) && e.amt > 0;
    // (red: when among them each part came loose or the roof sank a step: [how many knocks before it, its name, bits], Render's udRed; the race
    // before's first, its parts hung already: of the new only what is not there yet)
    const okR = (q) => Array.isArray(q) && Number.isInteger(q[0]) && q[0] >= 0 && typeof q[1] === 'string' && q[1].length < 40;
    const redOf = (s, L0, L, ds) => (Array.isArray(s.red) ? s.red : []).filter(okR).map(q => [ds + L0.slice(0, q[0]).filter(e => L.includes(e)).length, q[1], q[2] & 15]);
    const u0 = Array.isArray(st.udarci) ? st.udarci : []; let ud = u0.filter(ok), red;
    if (pd) {
      const p0 = Array.isArray(pd.udarci) ? pd.udarci : [], p1 = p0.filter(ok), n1 = ud.filter(e => !e.old), r0 = redOf(pd, p0, p1, 0), ime = new Set(r0.map(q => q[1])); let sn = r0.filter(q => q[1] === '#streha').length;
      red = r0.concat(redOf(st, u0, n1, p1.length).filter(q => q[1] === '#streha' ? --sn < 0 : !ime.has(q[1]))); ud = p1.concat(n1);
    } else red = redOf(st, u0, ud, 0);
    while (ud.length > 96) { let j = 0; for (let k = 1; k < ud.length; k++) if (ud[k].amt < ud[j].amt) j = k; ud.splice(j, 1); for (const q of red) if (q[0] > j) q[0]--; }
    const lost = Object.keys(P.lost || {}).concat(pd && Array.isArray(pd.lost) ? pd.lost.filter(n => typeof n === 'string' && n.length < 40) : []);
    const d = { k: r3(st.k), blato: r3(st.blato), scr: r3(st.scr), udarci: ud, lost: lost.filter((n, i) => lost.indexOf(n) === i).sort(), luc: b4(P.lightOut), okna: b4(P.winOut),
      wl: (P.wreck && P.wreck.wl | 0) | (pd ? pd.wl | 0 : 0), roof: tocno(P.roofDmg, pd && pd.roof), dmg: tocno(P.dmg, pd && pd.dmg), dz: m4(P.dz, pd && pd.dz), cd: m4(P.cd, pd && pd.cd) };
    if (pd) { d.luc = d.luc.map((x, k) => x || (pd.luc && pd.luc[k]) ? 1 : 0); d.okna = d.okna.map((x, k) => x || (pd.okna && pd.okna[k]) ? 1 : 0); }
    if (red.length || Array.isArray(st.red)) d.red = red.slice(0, 120); if (P.lamp1) d.lamp1 = P.lamp1 | 0; if (st.xOn) d.xOn = 1;
    // (strgi: the side scrapes, Render's xtScS: how much each side, then the stretch of each; a save from before the stretches: the whole
    // side. sledi: the knocks' marks, Render's hitMark: [x, y, z, strength]. Unrepaired: both races' together)
    const kj = (q) => Math.round(clamp(Number.isFinite(q) ? q : 0, -1000, 1000) * 1000) / 1000, sg = (a) => Array.isArray(a) ? [r3(a[0]), r3(a[1])].concat([0, 1, 2, 3].map(k => a.length >= 6 ? kj(a[2 + k]) : (k & 1) === (a[k >> 1] > 0 ? 1 : 0) ? 1000 : -1000)) : null;
    const g1 = sg(st.strgi), g0 = pd ? sg(pd.strgi) : null, okS = (q) => Array.isArray(q) && q.length === 4 && q.every(Number.isFinite) && q[3] > 0;
    if (g1 || g0) d.strgi = g1 && g0 ? g1.map((q, k) => k < 2 || k & 1 ? Math.max(q, g0[k]) : Math.min(q, g0[k])) : g1 || g0;
    const sl = []; for (const q of (pd && Array.isArray(pd.sledi) ? pd.sledi : []).concat(Array.isArray(st.sledi) ? st.sledi : []).filter(okS)) {
      const e = q.map((x, k) => Math.round((k < 3 ? clamp(x, -20, 20) : clamp(x, 0.001, 2)) * 1000) / 1000), z = sl.find(o => Math.hypot(o[0] - e[0], o[1] - e[1], o[2] - e[2]) < 0.3);
      if (!z) sl.push(e); else if (e[3] > z[3]) z[3] = e[3]; }   // (the same place in both: one mark, the stronger)
    while (sl.length > 16) { let j = 0; for (let k = 1; k < sl.length; k++) if (sl[k][3] < sl[j][3]) j = k; sl.splice(j, 1); }
    if (sl.length) d.sledi = sl;
    const ch = (a) => Array.isArray(a) && a.length === 4 && a.every(Number.isFinite) && a[3] > 0 ? a.map(x => Math.round(clamp(x, -20, 20) * 1000) / 1000) : null, c1 = ch(st.char), c0 = pd ? ch(pd.char) : null;
    if (c1 || c0) d.char = c1 && c0 ? (c0[3] > c1[3] ? c0 : c1) : c1 || c0;   // (the soot of a wreck or a fire; unrepaired: the worse of the two races)
    return d;
  }
  function careerSkoda(P, id) {
    if (!isObj(career.skoda)) career.skoda = {};
    const st = typeof Render !== 'undefined' && Render.stanjeOf ? Render.stanjeOf(P) : null;
    const s = skodaOf(P, Shramba.skodaCista(career.skoda[id]), st); if (s) career.skoda[id] = s; else delete career.skoda[id];
    if (!Object.keys(career.skoda).length) delete career.skoda;
  }
  // outside the career (off, or none yet: a new one kept off) the player's own car (the garage's: the career's cars, the first one at least)
  // brings its damage and dirt home too, for the garage to show till Popravi, the wash or the service (Matej 5. 12. 2026, garaza-dirka-0512);
  // not online, a challenge or the school, whose cars are as new; once a race (the results drawn again: not twice). A test profile
  // chosen (maketa), whether it has the car or not: the look's record alone, reckoned on its own; the career off keeps its own damage as it was, neither changed nor copied out
  function skodaBrez() {
    const P = race && race.player; if (inCareer() || !P || race.skBrez || (mp && mp.race) || race.chal || school) return;
    const id = P.m.id; if (maketa || (career ? !career.cars.includes(id) : id !== Core.CAREER.car0)) { skodaVid(P, id); return; }
    race.skBrez = true; if (!career) { career = careerNew(); career.on = false; }
    // (its cond too: the garage's Pranje and SERVIS are offered by it, js/garage.js srvPrice; the paint, parts and number as they were)
    const G0 = isObj(career.garage) ? career.garage : (career.garage = { car: id, cars: {} }); if (!isObj(G0.cars)) G0.cars = {};
    const g = isObj(G0.cars[id]) ? G0.cars[id] : (G0.cars[id] = { deli: {}, color: S.color, stripe: true, cond: {}, have: {} });
    g.cond = condAfter(P, g.cond, false);
    if ((P.repairN || 0) > 0) delete g.wreck;   // (repaired in this race's pits: the career's older dents are gone too)
    careerSkoda(P, id); careerSave(); skodaVid(P, id, career.skoda && career.skoda[id] || null);
  }
  // the look alone (tdgp-skoda: { id: the same record }): every car the player ended a race in, bought or not, rented too (the user, 24. 12.
  // 2026: »v meniju je avto še vedno brez poškodb«): the garage of any profile and the car screen show it till Popravi or Pranje, free for a
  // car not bought. Nothing of the career, the coins or the next race's driving by it; a car of the career: a copy of its own record (s),
  // any other reckoned here on top of what it had; once a race; not online, a challenge or the school
  const SKV = 'tdgp-skoda', skodaVidi = () => { try { const v = JSON.parse(localStorage.getItem(SKV) || 'null'); return isObj(v) ? v : {}; } catch (_) { return {}; } };
  function skodaVid(P, id, s) {
    if (!P || race.skVid || (mp && mp.race) || race.chal || school) return; race.skVid = true;
    const V = skodaVidi(); if (s === undefined) s = skodaOf(P, Shramba.skodaCista(V[id]), typeof Render !== 'undefined' && Render.stanjeOf ? Render.stanjeOf(P) : null);
    if (s) V[id] = s; else delete V[id]; Shramba.keep(SKV, JSON.stringify(V));
  }
  // KONEC IGRE (a wheel off: the race is over) keeps the damage as the results do, whatever is chosen there (Ponovi igro, Na naslov,
  // Rezultati: once a race); the career's rented car is given back at the results as ever, here its look alone
  function skodaKonec() { const P = race && race.player; if (!P) return; if (!inCareer()) skodaBrez(); else if (rentId() === P.m.id) skodaVid(P, P.m.id); else careerAfter(); }
  // the car screen's turntable shows it too (Render.setShowCar): the car as its last race left it, till it is repaired or washed (as the
  // garage: js/garage.js skodaJe); a car of the career its own record (with a test profile chosen too while the career is on: the race is
  // driven with that damage, js/garage.js karIn), any other, and with a test profile and the career off every car, the look's
  const skodaKaze = (id) => { const kar = career && Array.isArray(career.cars) && career.cars.includes(id) && (career.on || !maketa), s = Shramba.skodaCista(kar ? isObj(career.skoda) && career.skoda[id] : skodaVidi()[id]); return s && s.dirka || null; };
  // outside the career the car starts a race of its own as the menu shows it: the dents and the dirt of its last race still on it (the user,
  // 24. 12. 2026: »barva, deli in poškodbe iz garaže veljajo povsod«). Drawn alone (P.dents old: no sound, no debris, not kept twice, dirkaOf;
  // P.dirt0): the car's damage, parts and driving are a new car's; in the career careerCond brings the wear itself
  function skodaVozi(M, apart) {
    const P = race && race.player; if (apart || !P || inCareer() && !profilov(M.id) || P.m.id !== M.id) return;
    const d = skodaKaze(M.id); if (!d) return;
    if (Number.isFinite(d.k) && d.k > 0) P.dirt0 = Math.min(1, d.k);
    if (P.dmgMode) for (const e of (Array.isArray(d.udarci) ? d.udarci : []).slice(0, 96)) if (isObj(e) && Number.isFinite(e.lx) && Number.isFinite(e.lz) && e.amt > 0) P.dents.push(Object.assign({}, e, { old: true }));
  }
  function carBuy() {
    const M = Core.MODELS[S.car], pr = Core.CAREER.car[M.id] || 0;
    if (!inCareer() || bought(M.id) || M.retired) return;   // (a retired model is never for sale; a rented one is)
    if (career.money < pr) { toast(tr('Premalo denarja: {0} stane {1}, imaš {2}. Zasluži ga z dirkami.', M.name, eur(pr), eur(career.money)), 3600); return; }
    career.money -= pr; career.cars.push(M.id); career.upg[M.id] = upgNorm(null); if (isObj(career.rent) && career.rent.id === M.id) delete career.rent; careerSave();
    toast(tr('Kupil si {0} za {1}. Ostane {2}.', M.name, eur(pr), eur(career.money)), 3200); Sfx.beep(880, 0.12, 0.1);
    buildCarScreen();
  }

  /* ---------------- track select ---------------- */
  // what a menu says and draws of a track without building it (docs/meni-prog.md: a Core.Track of every track closes the main thread for
  // ~8 s, on a phone ~30 s). Its numbers: the menu's table (MENU.mere, tools/menu-lens.js; tests/menu-lens.test.js holds it to the game's
  // tracks); a track not in it is built, as before
  const mereOf = (id) => {
    const m = !trackCache.has(id) && window.MENU && MENU.mere && MENU.mere[id];
    if (m) return { len: m[0], raceLen: m[1], cps: m[2], corners: m[3], up: m.slice(4) };
    const T = getTrack(id); return { len: T.len, raceLen: T.raceLen, cps: T.cpS.length, corners: T.corners.length, up: T.cross.map(c => c.up) };
  };
  // its outline for the little map: Core.Track's own centre line, start, checkpoints and finish (the same numbers to the bit:
  // tests/browser/meni-prog.test.mjs), without the edges, the heights, the racing line and the bends, which the drawing does not use (a few ms)
  class Outline extends Core.Track { _buildSections() { } _buildElevation() { this.hy = new Float32Array(this.N); } _findCrossings() { this.cross = []; } _buildEdges() { } _buildRacingLine() { } _buildCorners() { this.corners = []; } }
  const outlines = new Map(), outlineReady = (id) => trackCache.has(id) || outlines.has(id);
  const outlineOf = (id) => {
    if (trackCache.has(id)) return trackCache.get(id);
    if (!outlines.has(id)) {
      const d = Core.TRACKS.find(x => x.id === id), q = {}; if (!d || !(window.MENU && MENU.mere && MENU.mere[id])) return getTrack(id);
      for (const k of ['open', 'halfWidth', 'points', 'start', 'startX', 'finish', 'cps']) if (d[k] !== undefined) q[k] = d[k];
      const { N, ds, len, open, px, pz, nx, nz, cpS, startIdx, finishIdx } = new Outline(q);
      outlines.set(id, { N, ds, len, open, px, pz, nx, nz, cpS, startIdx, finishIdx, cross: mereOf(id).up.map(up => ({ up })), idx: Core.Track.prototype.idx });
    }
    return outlines.get(id);
  };
  // the cards' little maps: those in sight (and one screen around) at once when their outline is ready, else one a frame; the others when
  // the list is scrolled to them. A list not on the screen waits until it is
  let miniIO = null, miniQ = [], miniRaf = 0;
  function miniStep() {
    miniRaf = 0; const t0 = performance.now();
    while (miniQ.length && performance.now() - t0 < 4) { const el = miniQ.shift(); if (el.isConnected) drawTrackMini(el.querySelector('canvas'), outlineOf(el.dataset.track)); }
    if (miniQ.length) miniRaf = requestAnimationFrame(miniStep);
  }
  function drawMinis(list) {
    if (miniIO) miniIO.disconnect(); miniQ = [];
    const cards = [...list.querySelectorAll('.track-card')], draw = (el) => drawTrackMini(el.querySelector('canvas'), outlineOf(el.dataset.track));
    if (typeof IntersectionObserver !== 'function') { cards.forEach(draw); return; }
    const R = list.getBoundingClientRect(), near = (r) => r.width > 0 && r.right > R.left - R.width && r.left < R.right + R.width && r.bottom > R.top - R.height && r.top < R.bottom + R.height;
    const now = cards.filter(el => outlineReady(el.dataset.track) && near(el.getBoundingClientRect()));
    now.forEach(draw);
    const io = miniIO = new IntersectionObserver((E) => {
      for (const e of E) if (e.isIntersecting && e.boundingClientRect.width > 0) { io.unobserve(e.target); miniQ.push(e.target); }
      if (miniQ.length && !miniRaf) miniRaf = requestAnimationFrame(miniStep);
    }, { root: list, rootMargin: '100%' });
    cards.forEach(el => { if (!now.includes(el)) io.observe(el); });
  }
  function drawTrackMini(cv, T) {
    const r = cv.getBoundingClientRect(), dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(60, Math.round(r.width * dpr)), h = Math.max(40, Math.round(r.height * dpr));
    cv.width = w; cv.height = h; const g = cv.getContext('2d');
    let a = 1e9, b = -1e9, c = 1e9, d = -1e9;
    for (let i = 0; i < T.N; i++) { a = Math.min(a, T.px[i]); b = Math.max(b, T.px[i]); c = Math.min(c, T.pz[i]); d = Math.max(d, T.pz[i]); }
    // a long point-to-point road (running north) is drawn turned on its side: the climb goes left -> right across the wide card
    const rot = T.open && (d - c) > (b - a) * 1.3 && w > h * 1.3;
    const X = rot ? (i) => -T.pz[i] : (i) => T.px[i], Y = rot ? (i) => T.px[i] : (i) => T.pz[i];
    if (rot) { const a0 = a, b0 = b; a = -d; b = -c; c = a0; d = b0; }
    const pad = 10 * dpr, sc = Math.min((w - pad * 2) / (b - a), (h - pad * 2) / (d - c)), ox = (w - (b - a) * sc) / 2 - a * sc, oz = (h - (d - c) * sc) / 2 - c * sc;
    const n = T.open ? T.N - 1 : T.N;   // open road: no closing segment
    const path = () => { g.beginPath(); for (let i = 0; i <= n; i++) { const k = i % T.N, x = X(k) * sc + ox, y = Y(k) * sc + oz; if (i) g.lineTo(x, y); else g.moveTo(x, y); } if (!T.open) g.closePath(); };
    g.lineJoin = 'round'; g.lineCap = 'round'; path(); g.strokeStyle = 'rgba(0,0,0,.6)'; g.lineWidth = 7 * dpr; g.stroke(); path(); g.strokeStyle = '#fff'; g.lineWidth = 3.2 * dpr; g.stroke();
    overpass(g, T, (i) => [X(i) * sc + ox, Y(i) * sc + oz], sc, 7 * dpr, 3.2 * dpr, 'rgba(0,0,0,.85)');
    if (T.open) {   // checkpoints (yellow ticks) and the finish (chequered square)
      g.strokeStyle = '#ffc629'; g.lineWidth = 2.4 * dpr;
      for (const s of T.cpS) { const i = T.idx(s), x = X(i) * sc + ox, y = Y(i) * sc + oz, nx = rot ? -T.nz[i] : T.nx[i], nz = rot ? T.nx[i] : T.nz[i]; g.beginPath(); g.moveTo(x - nx * 5 * dpr, y - nz * 5 * dpr); g.lineTo(x + nx * 5 * dpr, y + nz * 5 * dpr); g.stroke(); }
      chequer(g, X(T.finishIdx) * sc + ox, Y(T.finishIdx) * sc + oz, 4.5 * dpr);
    }
    const si = T.startIdx; g.fillStyle = '#e63b2e'; g.beginPath(); g.arc(X(si) * sc + ox, Y(si) * sc + oz, 4 * dpr, 0, 6.3); g.fill();
  }
  // a crossing on two levels (Suzuka's bridge): the upper leg drawn once more over the lower one, its dark edges cutting the lower line.
  // at(i) -> [x, y] on the canvas, sc: pixels per metre, wOut / wIn: the widths of the dark edge and the white road
  function overpass(g, T, at, sc, wOut, wIn, dark) {
    for (const c of T.cross) {
      const m = Math.ceil(wOut * 1.1 / sc / T.ds), u = Math.round(c.up);
      if (!(m >= 0 && m < T.N)) continue;   // (a canvas with no room for the track, sc 0: m Infinity, the loop below would never end)
      const line = () => { g.beginPath(); for (let k = -m; k <= m; k++) { const p = at((u + k + T.N) % T.N); if (k > -m) g.lineTo(p[0], p[1]); else g.moveTo(p[0], p[1]); } };
      g.lineCap = 'butt'; line(); g.strokeStyle = dark; g.lineWidth = wOut; g.stroke(); line(); g.strokeStyle = '#fff'; g.lineWidth = wIn; g.stroke(); g.lineCap = 'round';
    }
  }
  function chequer(g, x, y, r) {   // small chequered flag square centred on x, y
    g.fillStyle = '#111'; g.fillRect(x - r - 1, y - r - 1, 2 * r + 2, 2 * r + 2); g.fillStyle = '#fff';
    for (let a = 0; a < 3; a++) for (let b = 0; b < 3; b++) if ((a + b) % 2 === 0) g.fillRect(x - r + a * r * 2 / 3, y - r + b * r * 2 / 3, r * 2 / 3, r * 2 / 3);
  }
  function buildTrackScreen() {
    const list = $('track-list'), sd = Core.TRACKS.find(d => d.id === S.track);
    $('cmp-row').classList.toggle('off', !(sd && sd.pit && !isTT(sd)));   // (tyres: the circuits with pits)
    let sepDone = false, pendDone = false;
    const kind = (d) => window.MENU && MENU.stanje ? MENU.stanje(d) : d.test ? 'test' : d.pending ? 'pending' : '', rank = (d) => ({ test: 2, pending: 1 })[kind(d)] || 0;   // (the real tracks, the ones awaiting the user's choice (pending: one of them stays), the test tracks)
    list.innerHTML = Core.TRACKS.filter(d => !d.variantOf && !d.hidden).sort((a, b) => rank(a) - rank(b)).map(d0 => { const d = pkRoadDef(d0), T = mereOf(d.id), r = rec(d.id), sel = d.id === S.track ? ' sel' : '';
      const climb = (d.realKm ? tr(' (pravih {0} km)', Lang.dec(d.realKm)) : '') + (d.alt && (d.alt[0] !== d.alt[1] || (d.altTop || 0) > d.alt[0]) ? (d.alt[1] < d.alt[0] && d.alt[0] - d.alt[1] >= (d.altTop || 0) - d.alt[0] ? tr(' · spust {0} m', numDot(d.alt[0] - d.alt[1])) : tr(' · vzpon {0} m', numDot((d.altTop || d.alt[1]) - d.alt[0]))) : '');
      const md = modeOf(d);
      let meta = md === 'traffic' ? kmTxt(T.raceLen, 1) + ' km' + climb + tr(' · dvoboj z enim tekmecem v prometu') + (r.bestRace ? tr(' · rekord {0}', fmt(r.bestRace, true)) : '') :
        md === 'police' ? kmTxt(T.raceLen, 1) + ' km' + climb + tr(' · beg pred policijo') + (r.bestRace ? tr(' · najhitrejši pobeg {0}', fmt(r.bestRace, true)) : '') :
        upRace(d) ? kmTxt(T.raceLen, 1) + ' km' + climb + tr(' · dirka z {0} tekmeci', rivN(d)) + (r.bestRace ? tr(' · rekord {0}', fmt(r.bestRace, true)) : '') : isTT(d) && lapTT(d) ? kmTxt(T.len, 2) + ' km · ' + lapWord(lapsOf(d)).toLowerCase() + tr(' · kronometer') + (r.bestTime ? tr(' · rekord {0}', fmt(r.bestTime, true)) : '') : isTT(d) ? kmTxt(T.raceLen, 1) + ' km' + climb + (isRally(d) && d.bumps ? ' · ' + jumpWord(d.bumps.length) : '') + ' · ' + cpWord(T.cps) + tr(' · kronometer') + (r.bestTime ? tr(' · rekord {0}', fmt(r.bestTime, true)) : '')
        : kmTxt(T.len, 2) + ' km · ' + tr('{0} ovinkov', T.corners) + ' · ' + lapWord(lapsOf(d)).toLowerCase() + (r.bestLap ? tr(' · rekord {0}', fmt(r.bestLap, true)) : '');
      if (wetRec(d) || winRec(d)) meta = meta.replace(tr(' · kronometer'), tr(' · kronometer') + condTxt(d));
      if (isTT(d) && medalOf(d, r.bestTime) >= 0) meta += ' ' + MEDAL_ICON[medalOf(d, r.bestTime)];
      const desc = '<div class="tmeta">' + meta + '</div>' + (pkIs(d) && isTT(d) ? pkTrackTag(r, d) : '') + '<div class="tdesc">' + (Lang.of(d, 'desc') || '').replace(/\b(\d{1,3}),?(\d{3}) m\b/g, (m, a, b) => numDot(+(a + b)) + '\u00a0m') + '</div>';   // 2862 m (or 2,862 m) -> 2.862 m (as on the HUD)
      const sep = kind(d0) === 'test' && !sepDone ? (sepDone = true, '<div class="track-sep">' + tr('Za izbris · samo za testiranje') + '</div>') :
        kind(d0) === 'pending' && !pendDone ? (pendDone = true, '<div class="track-sep">' + tr('Na odločanju · ostane ena') + '</div>') : '';   // (the made-up tracks kept for testing: after the real ones, under their own heading)
      const W = Core.ways(d), modeSeg = W.length > 1 ? '<div class="seg tc-mode" data-set="mode" role="group" aria-label="' + tr('Način vožnje') + '">' + W.map(k => '<button data-v="' + k + '" class="' + (md === k ? 'sel' : '') + '">' + tr(MODE_NAME[k]) + '</button>').join('') + '</div>' : '';
      if (pkRoads(d0).length) return sep + pkRoadCard(d0, d, sel, desc, modeSeg);   // (Pikes Peak: the road, asphalt or the historic gravel, and the way to drive it)
      if (W.length > 1) return sep + '<div class="track-card modes' + sel + '" data-track="' + d.id + '" role="button" tabindex="0"><canvas></canvas><div class="tc-head"><h3>' + Lang.of(d, 'name') + '</h3>' + modeSeg + '</div>' + desc + '</div>';
      return sep + '<button class="track-card' + sel + '" data-track="' + d.id + '"><canvas></canvas><h3>' + Lang.of(d, 'name') + '</h3>' + desc + '</button>'; }).join('');
    requestAnimationFrame(() => drawMinis(list));
    fitSegs();   // (the tyres' row comes and goes with the track)
  }
  // a track loaded: its world built and its shaders compiled while the loading screen is up. The title demo on it is made only when a menu
  // shows it (demoOn): a race started from the menus does not wait for its cars to drive their first seconds
  // the regions' traffic vehicles (docs/promet-regije.md): index.html keeps their <script> lines in <template id="promet-regije">, each region's
  // under its marker <!-- promet <key>: ... -->; a region's scripts are added only before a race on a track of its countries (Core.prometKeys),
  // then registered (Core.prometAdd) and given their bodies (Render.prometBodies). A script that fails is left out (its region still goes)
  const pmSrc = (() => {
    const R = {}, tp = typeof document !== 'undefined' && document.getElementById('promet-regije'); let k = null;
    if (tp && tp.content) for (const n of tp.content.childNodes) {
      if (n.nodeType === 8) { const m = /^\s*promet ([a-z]+):/.exec(n.data); if (m) k = m[1]; }
      else if (k && n.nodeType === 1 && n.tagName === 'SCRIPT' && n.getAttribute('src')) (R[k] = R[k] || []).push(n.getAttribute('src'));
    }
    return R;
  })(), pmGot = {};
  function prometLoad(def) {
    const ks = Core.prometKeys(def).filter(k => pmSrc[k] && pmGot[k] !== true);
    if (!ks.length) return null;   // (none to load: the caller goes on at once)
    return Promise.all(ks.map(k => pmGot[k] || (pmGot[k] = Promise.all(pmSrc[k].map(src => new Promise(ok => {
      const sc = document.createElement('script'); sc.src = src; sc.async = false; sc.onload = sc.onerror = () => { sc.onload = sc.onerror = null; ok(); }; document.head.appendChild(sc);   // (its two handlers dropped once it ran: the listeners do not grow with each region, tests/browser/memory3)
    }))).then(() => { pmGot[k] = true; })))).then(() => { Core.prometAdd(); if (Render.prometBodies) Render.prometBodies(); });
  }
  const prometThen = (def, cb) => { const p = prometLoad(def); if (p) p.then(cb); else cb(); };   // cb at once when the track's region has nothing (left) to load
  let ldWait = false;   // (a track loaded, its region's traffic vehicles still loading: the loading screen stays up, no title demo made for it, tests/browser/saver)
  // asked again before the last request was done (a tap during loading, a friend's next race): only the newest one counts, an older one's cb0
  // is never called. The build itself is never broken off (its world is half in the scene, World's state is one for all): the newest request
  // waits for its end (ldNext) and is asked again then: the same track is ready only now, another one is built after it (tests/browser/nalaganje-vmes)
  let ldReq = 0, ldNext = null, ldBad = false;   // (the newest request's number; the one waiting for the build; the last build failed: its world is not whole)
  function ensureTrack(id, cb0, own) {   // (own: the caller set the season itself, a replay's)
    const no = ++ldReq;
    if (ldBusy) { ldNext = [id, cb0, own]; return; }
    const cb = () => { ldWait = true; prometThen(track.def, () => { if (no !== ldReq) return; ldWait = false; $('loading').classList.add('off'); cb0(); }); };   // (the region's traffic vehicles before the race: loaded while the world builds)
    if (!own && seaSync(id)) Render.setAtmos({ season: S.season, tod: S.tod });   // (the track's season before its world: a track of the north in winter, Sever v snegu)
    if (track && track.def.id === id && !Render.worldStale && !ldBad) { cb(); return; }
    prometLoad(Core.TRACKS.find(d => d.id === id));   // (the same track: rebuilt only when it paints itself for the season and that changed: Vršič)
    const msg = tr('Nalagam progo {0}…', Lang.of(Core.TRACKS.find(d => d.id === id), 'name') || '');
    $('ld-msg').textContent = msg;
    $('loading').classList.remove('off');
    if (typeof NaloziPodatke !== 'undefined' && !NaloziPodatke.nalozeno(id)) {   // (the track's scenery data, js/data/<theme>.js, loaded only now: js/nalozi-podatke.js)
      NaloziPodatke.nalozi(id).then(() => { if (no === ldReq) ensureTrack(id, cb0, own); }, () => { if (no !== ldReq) return; ldWait = false; $('loading').classList.add('off'); toast(tr('Proge ni bilo mogoče naložiti. Preveri povezavo.'), 3000); });
      return;
    }
    // the work in steps with a frame shown between them (docs/telefon-start-dirke.md): on a phone the one long task froze the loading screen
    // for many seconds; now its bar moves between the steps and the message counts them. The world as before: the same calls in the same order
    // (the new track and its world set in one step, so no frame sees the one without the other), the race's own set-up (cb) a step of its own
    // The world itself over several frames too (Render.buildWorldSteps: World.build's heavy pieces one per frame, the world the same bit for bit);
    // a step that returns true has more to do and runs again after the next frame
    let gw = null;
    const steps = [
      () => { if (!gw) { track = getTrack(id); track.ovire(detailTier() + (S.quality === 'retro' ? 'r' : '')); gw = Render.buildWorldSteps(track, S.quality === 'retro' ? 0.8 : 1, detailTier()); return true; }
        if (!gw.next().done) return true; gw = null; applyDetailDist(); demo = null; mm.img = null; mm.w = 0; },   // (applyDetailDist: the new world's far-vegetation cull distance for this tier)
      () => Render.precompile(),
      () => Render.mudStep(8),   // (the ground's colours for the earth the wheels carry onto the road, some ms per frame: js/render.js)
    ];
    let k = 0; loadMs = 0; ldBusy = true; ldBad = false;
    const again = () => { const q = ldNext; ldNext = null; if (q) ensureTrack(q[0], q[1], q[2]); return !!q; };   // (the newest request, asked during this build)
    const paint = (fn) => requestAnimationFrame(() => setTimeout(fn, 0));   // (as nvStart: a frame drawn, then the next step)
    const next = () => {
      if (k < steps.length) { const t0 = performance.now(); try { if (steps[k]() !== true) k++; } catch (e) { ldBusy = false; ldBad = true; setTimeout(again, 0); throw e; } if (k && ldNext && ldNext[0] !== id) k = steps.length; loadMs += performance.now() - t0; $('ld-msg').textContent = msg + ' ' + k + '/' + (steps.length + 1); paint(next); return; }
      ldBusy = false;
      if (!again()) cb();   // (the loading screen off once the traffic vehicles are in too)
    };
    setTimeout(next, 40);
  }
  let loadMs = 0, ldBusy = false;   // (tests: how long the last track took to load)
  // a track where it never snows (def.noWinter: true, docs/tropi-brez-zime.md): no winter on it. The menu does not offer it
  // (js/menu.js nwT); a winter chosen elsewhere is set aside when such a track is loaded (the summer instead) and comes back with the
  // next track that has one. A challenge driven in winter (an old link): its season the summer too
  const noWinter = (d) => !!(d && d.noWinter);
  let winterHeld = false;
  function seasonGuard(id) {
    const d = Core.TRACKS.find(x => x.id === id), nw = noWinter(d);
    if (nw && S.season === 'winter') { winterHeld = true; S.season = 'summer'; } else if (!nw && winterHeld) { winterHeld = false; if (S.season === 'summer') S.season = 'winter'; } else return;
    save(); applySettings(); Render.setAtmos({ season: S.season, tod: S.tod });
  }
  // (the guard around every load, ensureTrack itself as it was: before it, so the world is built out of winter, and again before the race,
  // so a season the load itself sets for the track is guarded too; not while another world is being built (ldBusy): its season stays, the
  // request waits (ldNext) and comes through here again)
  const loadTrack = ensureTrack;
  ensureTrack = function (id, cb, ...more) { if (!ldBusy) seasonGuard(id); loadTrack(id, () => { seasonGuard(id); cb(); }, ...more); };
  // the title demo: ten cars racing on the loaded track behind the menus, their first seconds driven at once
  function demoMake(sec) {
    demo = new Core.Race(track, Object.assign({ numAI: 10, noPlayer: true, difficulty: 2, laps: 9999, seed: 11, phys: physOf(), rain: demoRain() }, demoField()));   // (the AI in the field of the demo's category: demoField)
    for (const c of demo.cars) c.noPull = 1;   // (the cars behind the menus drive 9999 laps without repairs: no steering pull after a knock, as before, whatever the settings)
    demo.start(); for (let i = 0; i < 120 * sec; i++) demo.step(STEP);
    demoTarget = null; demoSwitch = 0;   // the title camera picks a car of the new demo right away (not one left over from the previous track)
  }
  const demoOn = () => { if (!demo || demo.track !== track) demoMake(4); return demo; };
  function demoShow() { demoAt = demoOn(); Render.attachRace(demoAt); }   // (the demo behind the menus again)

  /* ---------------- ghost of the best run (time trials) and of the best flying lap (circuits) ---------------- */
  // While a time trial runs, the player's car pose is sampled every GH_DT s of race time (between two physics steps, so exactly on the
  // grid). A run that sets a new personal best is stored with the record (per track and physics, key tdgp-ghost-<record key>) and
  // replays as a see-through car (Render.setGhost) in the next runs, on the race clock. Only drawn: it never touches the race.
  // On a circuit every flying lap is sampled the same way on the lap clock (from the line: the qualifying lap, a race's laps from the
  // second on); the best one is kept (lap: 1) and replays on the lap clock during the next flying laps, from the next lap on.
  // Stored: { v, dt, n, t (the run's time), car, color, stripe, lap?, ch?, q0 [x, y, z in cm], d: base64 of Int16 [n x 7] }: per sample the
  // x, y, z steps from the previous sample (cm), heading, steer, pitch and roll (1e-4 rad); a car with a semi-trailer (Core c.tl, ghCh) ch 8:
  // the 8th its trailer's angle to the tractor (1e-4 rad); a road train (c.tl.next) ch 9: the 9th its second tank's angle to the first one
  const GH_DT = 0.1, GH_MAX = 12000, GH_CH = 7, GH_V = 1, GH_BYTES = 600000;   // sample interval (s), max samples (20 min), channels, format, max stored size
  const ghKey = (id) => 'tdgp-ghost-' + recKey(id);
  let ghRec = null, ghPlay = null, ghLap = null, ghFr = null;   // (ghFr: a friend's shared ghost of this track { name, t, g })   // the run being recorded { n, f: Float32Array }, the best run being replayed { n, t, M, color, stripe, f, lap }, a circuit's lap being recorded { n, f, t0, lap, on }
  const ghCh = (c) => c && c.tl ? (c.tl.next ? GH_CH + 2 : GH_CH + 1) : GH_CH;   // (a ghost's channels: a semi-trailer's angle too; a road train's (c.tl.next, ch 9) its second tank's to the first one, docs/zrcalni-vlak.md)
  function ghPose(P, f, k, a, ch) {   // the car's pose at a (0 = previous physics step, 1 = this one) into f at sample k (ch: the ghost's channels, GH_CH if none given)
    const n = ch || GH_CH, o = k * n, lat = clamp(P.w * P.speed, -16, 16);
    f[o] = P.px + (P.x - P.px) * a; f[o + 1] = P.py + (P.y - P.py) * a; f[o + 2] = P.pz + (P.z - P.pz) * a; f[o + 3] = P.ph + Core.wrapPi(P.h - P.ph) * a;
    f[o + 4] = P.delta || 0; f[o + 5] = P.air ? Math.atan2(P.vy, Math.max(Math.abs(P.vl), 6)) * 0.8 : Math.atan(P.gradeNow || 0); f[o + 6] = clamp(-lat * 0.0042, -0.06, 0.06);
    if (n > GH_CH) { const T = P.tl, r0 = T ? Core.wrapPi(T.ph - P.ph) : 0; f[o + 7] = T ? r0 + (T.rel - r0) * a : 0; }
    if (n > GH_CH + 1) { const T = P.tl, T2 = T && T.next, r0 = T2 ? Core.wrapPi(T2.ph - T.ph) : 0; f[o + 8] = T2 ? r0 + (T2.rel - r0) * a : 0; }
  }
  function ghSample(P) {   // after each physics step of a time trial, until the finish
    if (!ghRec || ghRec.done || race.state !== 'racing' || phase !== 'racing') return;
    const t1 = race.time, t0 = t1 - STEP;
    while (ghRec.n < GH_MAX && ghRec.n * GH_DT <= t1 + 1e-9) { ghPose(P, ghRec.f, ghRec.n, clamp((ghRec.n * GH_DT - t0) / STEP, 0, 1), ghRec.ch); ghRec.n++; }
    if (P.finished) { if (ghRec.n < GH_MAX) { ghPose(P, ghRec.f, ghRec.n, 1, ghRec.ch); ghRec.n++; } ghRec.done = true; }   // (the last sample: just past the line)
  }
  function ghEncode(G) {
    const n = G.n, f = G.f, ch = G.ch || GH_CH, a = new Int16Array(n * ch), q0 = [Math.round(f[0] * 100), Math.round(f[1] * 100), Math.round(f[2] * 100)], q = q0.slice();
    const i16 = (v) => Math.max(-32767, Math.min(32767, Math.round(v)));
    for (let k = 0; k < n; k++) { const o = k * ch;
      for (let c = 0; c < 3; c++) { const v = Math.round(f[o + c] * 100), d = v - q[c]; if (Math.abs(d) > 32767) return null; a[o + c] = d; q[c] = v; }   // (a jump of over 327 m: not a drive)
      a[o + 3] = i16(Core.wrapPi(f[o + 3]) * 1e4); for (let c = 4; c < ch; c++) a[o + c] = i16(f[o + c] * 1e4); }
    const b = new Uint8Array(a.buffer); let s = '';
    for (let i = 0; i < b.length; i += 0x8000) s += String.fromCharCode.apply(null, b.subarray(i, i + 0x8000));
    return { q0, d: btoa(s) };
  }
  function ghWrite(id, G, time, lap) {   // store a recorded run in place of the old one (a run too long or too big is not kept)
    try { localStorage.removeItem(ghKey(id)); } catch (_) { }
    if (!G || G.n < 2) return;
    const M = Core.MODELS[S.car], e = ghEncode(G); if (!e) return;
    const j = JSON.stringify({ v: GH_V, dt: GH_DT, n: G.n, t: time, car: M.id, color: PLAYER_COLORS[colNow()], stripe: race.player.stripe !== false, lap: lap ? 1 : undefined, ch: G.ch > GH_CH ? G.ch : undefined, q0: e.q0, d: e.d,
      cond: { rain: race.rain ? 1 : 0, tod: race.endu ? 'day' : S.tod, season: S.season, upg: Object.assign({}, upgOf(M.id)), setup: Object.assign({}, setupOf(id)) } });   // (how the run was driven: a challenge takes it along)
    if (j.length > GH_BYTES) return;
    Shramba.keep(ghKey(id), j);   // (a full storage: older ghosts make room for the new best)
    return j;   // (the world leaderboard sends it with the time)
  }
  function ghSave(id, time) {   // a new personal best: store the recorded run (the old ghost goes with its record)
    const G = ghRec; ghRec = null;
    if (G && G.done) return ghWrite(id, G, time, false); else try { localStorage.removeItem(ghKey(id)); } catch (_) { }
  }
  // a stored ghost ({ v, dt, n, t, car, color, stripe, lap?, q0, d }): checked and unpacked to its poses (null: not a ghost of this game)
  function ghParse(o) {
    if (!isObj(o) || o.v !== GH_V || o.dt !== GH_DT || !posNum(o.t) || !(o.n >= 2 && o.n <= GH_MAX) || typeof o.d !== 'string' || !Array.isArray(o.q0) || o.q0.length !== 3) return null;
    const ch = o.ch == null ? GH_CH : o.ch; if (ch !== GH_CH && ch !== GH_CH + 1 && ch !== GH_CH + 2) return null;   // (ch 8: with a semi-trailer's angle; 9: a road train's two)
    let b; try { b = atob(o.d); } catch (_) { return null; }
    if (b.length !== o.n * ch * 2) return null;
    const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    const a = new Int16Array(u.buffer), f = new Float32Array(o.n * ch), q = o.q0.map(v => +v || 0);
    for (let k = 0; k < o.n; k++) { const i = k * ch; for (let c = 0; c < 3; c++) { q[c] += a[i + c]; f[i + c] = q[c] / 100; } for (let c = 3; c < ch; c++) f[i + c] = a[i + c] / 1e4; }
    return { n: o.n, t: o.t, M: modelById(o.car), color: colFix(o.color), stripe: o.stripe !== false, f, ch, lap: o.lap === 1 };
  }
  function ghLoad(id, best, lap) {   // the stored best run of this track and physics, if it is the run of the current record (lap: a circuit's best flying lap)
    let o = null; try { o = JSON.parse(localStorage.getItem(ghKey(id)) || 'null'); } catch (_) { return null; }
    if (!isObj(o) || (lap ? o.lap !== 1 : o.lap != null || !(Math.abs(o.t - best) < 0.0005))) return null;
    return ghParse(o);
  }
  function ghStart() {   // newRace: record every time trial and every flying lap on a circuit (never online); replay the best one when there is one
    const on = mp && mp.race, tt = race.timeTrial && !on, circ = !race.timeTrial && !on && !race.en;   // (the endless drive: no laps to beat, no ghost in the traffic)
    const ch = ghCh(race.player);   // (a semi-trailer: its angle too)
    ghRec = tt ? { n: 0, f: new Float32Array(GH_MAX * ch), ch, done: false } : null;
    ghLap = circ ? { n: 0, f: new Float32Array(GH_MAX * ch), ch, t0: 0, lap: -1, on: false } : null;
    const R0 = tt ? rec(track.def.id) : null;
    ghPlay = race.chal ? null : R0 && R0.bestTime ? ghLoad(track.def.id, R0.bestTime) : circ ? ghLoad(track.def.id, 0, true) : null;   // (a challenge: only the friend's)
    const F = tt || circ ? ghFriend(track.def.id) : null, C = race.chal, D = svDuh; ghFr = !C && D && D.id === track.def.id && D.g.lap === !tt && (tt || circ) ? D : F && F.g.lap === !tt && (!C || (C.ghost && Math.abs(F.t - C.time) < 0.001)) ? F : null;   // (Race ghost: the world driver's run first)   // (a challenge: its own ghost only, if it came with it)   // (a friend's time trial run in a time trial, a friend's lap on a circuit's flying laps)
    Render.setGhost(null, true); Render.setGhostF(null, true);
  }
  /* ---------------- the tyre marks of the last time trial runs (kept in the browser's IndexedDB, tdgp-marks) ----------------
     A time trial run (a challenge's too) logs every mark it lays (Render.marksRec); when the run is over the log is taken (Render.marksTake),
     packed once the game is idle (Render.marksPack: not in the finish's own frame) and stored with the track (def.recId keeps a re-made
     track's apart; Pikes Peak's winter runs, their tracks in the snow, apart from the summer's), the newest first, MK_RUNS at most; the next
     time trial on that track draws them under its own (Render.setOldMarks). Every started run counts, whatever its end (the user, 1. 11.:
     »shrani vseh njegovih 7 sledi neglede ali je prišel do cilja ali je predhodno pritisnil da ponovi vožnjo«): the finish (mkSave), Ponovi
     or another run (newRace: mkFlush), the menu (toTitle: mkFlush); a run with no mark laid keeps nothing. A friend's runs (MK_F + the key:
     a shared ghost's or challenge's marks, mkFriendPut) are drawn with them, orange as the friend's ghost. Not online, not in the driving
     school; without IndexedDB (a private window) nothing is kept. */
  const MK_RUNS = 10, MK_DB = 'tdgp-marks', MK_F = 'f:', MK_BYTES = 400000;   // (MK_BYTES: a shared run's marks at most)
  let mkDb = null; const mkRuns = {};   // (the database, once opened (a promise; null without it); each track's runs (a promise of the list, newest first: read once, each run stored chained to it)
  const mkKey = (d) => d.recId || d.id;
  const mkKeyOf = (d, season) => mkKey(d) + (d.theme === 'pikes' && season === 'winter' ? '-snow' : '');   // (a run's key by its season: Pikes Peak's snow apart)
  function mkOpen() {
    if (!mkDb) mkDb = new Promise((res) => { try { const q = indexedDB.open(MK_DB, 1); q.onupgradeneeded = () => q.result.createObjectStore('runs'); q.onsuccess = () => res(q.result); q.onerror = () => res(null); } catch (_) { res(null); } });
    return mkDb;
  }
  function mkGet(k) {
    return mkRuns[k] || (mkRuns[k] = mkOpen().then(db => new Promise((res) => {
      if (!db) { res([]); return; }
      try { const q = db.transaction('runs').objectStore('runs').get(k); q.onsuccess = () => { const v = q.result; res(Array.isArray(v) ? v.filter(u => u instanceof Uint8Array).slice(0, MK_RUNS) : []); }; q.onerror = () => res([]); } catch (_) { res([]); }
    })));
  }
  function mkStart() {   // newRace: log a time trial's marks, draw the track's last runs (and a friend's)
    const tt = race.timeTrial && !(mp && mp.race) && !school;
    Render.marksRec(tt); if (!tt) return;
    const d = track.def, R = race;
    race.mkK = mkKeyOf(d, race.chal ? race.chal.cond.season : S.season); race.mkSaved = false;
    Promise.all([mkGet(race.mkK), mkGet(MK_F + race.mkK)]).then(([list, fr]) => { if (race === R && (list.length || fr.length)) Render.setOldMarks(list, fr); });
  }
  function mkSave() {   // a time trial run over: its marks to the front of the track's list (once a run)
    if (!race || !race.mkK || race.mkSaved) return; race.mkSaved = true;
    const L = Render.marksTake(), k = race.mkK; if (!L) return;
    mkRuns[k] = mkGet(k).then(list => new Promise((res) => {
      const go = () => {
        const u = Render.marksPack(L), R = u ? [u].concat(list).slice(0, MK_RUNS) : list;
        if (u) mkOpen().then(db => { try { if (db) db.transaction('runs', 'readwrite').objectStore('runs').put(R, k); } catch (_) { } });
        res(R);
      };
      if (typeof requestIdleCallback === 'function') requestIdleCallback(go, { timeout: 2000 }); else setTimeout(go, 300);
    }));
  }
  const mkFlush = () => { if (race && race.mkK && !race.mkSaved) mkSave(); };   // (a run left before its finish: Ponovi, another run, the menu)
  // shared: the runs' marks as text (base64, the newest first) and back
  const mkB64 = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s); };
  const mkUnb64 = (t) => { try { const b = atob(t), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return u; } catch (_) { return null; } };
  const mkShare = (id, season) => { const d = Core.TRACKS.find(x => x.id === id); return d ? mkGet(mkKeyOf(d, season)).then(L => L.slice(0, MK_RUNS).map(mkB64)) : Promise.resolve([]); };
  function mkFriendPut(d, marks, season) {   // a friend's runs' marks (with a shared ghost or challenge) kept for the track in place of the friend's before; none: those removed
    const k = MK_F + mkKeyOf(d, season), list = Array.isArray(marks) ? marks.slice(0, MK_RUNS).map(t => typeof t === 'string' && t.length <= MK_BYTES * 1.4 ? mkUnb64(t) : null).filter(u => u && u.length >= 4 && u.length <= MK_BYTES) : [];
    mkRuns[k] = Promise.resolve(list);
    mkOpen().then(db => { try { if (db) { const st = db.transaction('runs', 'readwrite').objectStore('runs'); if (list.length) st.put(list, k); else st.delete(k); } } catch (_) { } });
    return list.length;
  }
  function ghLapSample(P) {   // a circuit, after each physics step: the flying lap under way (see ghStart)
    const G = ghLap; if (!G || race.state !== 'racing') return;
    if (P.lap !== G.lap) {   // the line: a lap is over, the next one starts at P.lapStart
      if (G.on && P.lapTimes.length) ghLapEnd(G, P, P.lapTimes[P.lapTimes.length - 1]);
      G.lap = P.lap; G.n = 0; G.t0 = P.lapStart; G.on = !P.finished && P.lap >= (race.quali ? 1 : 2);   // (a flying lap: qualifying's, a race's from the second)
    }
    if (!G.on) return;
    const t1 = race.time, tp = t1 - STEP;
    while (G.n < GH_MAX && G.t0 + G.n * GH_DT <= t1 + 1e-9) { ghPose(P, G.f, G.n, clamp((G.t0 + G.n * GH_DT - tp) / STEP, 0, 1), G.ch); G.n++; }
  }
  function ghLapEnd(G, P, t) {   // a flying lap is over: the best one so far (the first, or faster than the ghost) is stored and replays from the next lap on
    if (G.n < GH_MAX) { ghPose(P, G.f, G.n, 1, G.ch); G.n++; }   // (the last sample: just past the line)
    if (race.chal) { if (G.n >= 2) race.chal.mine = { n: G.n, f: G.f.slice(0, G.n * G.ch), ch: G.ch, t }; return; }   // (a challenge's lap: for the reply, not the player's own ghost)
    if (G.n < 2 || (ghPlay && ghPlay.t <= t)) return;
    const f = G.f.slice(0, G.n * G.ch);
    ghPlay = { n: G.n, t, M: Core.MODELS[S.car], color: PLAYER_COLORS[colNow()], stripe: P.stripe !== false, f, ch: G.ch, lap: true };
    const j = ghWrite(track.def.id, { n: G.n, f, ch: G.ch }, t, true);
    if (race.quali && j) race.svLap = { t, j };   // (qualifying's lap, alone: for the world leaderboard, finishQuali)
  }
  const _gp = { M: null, color: 0, stripe: true, x: 0, y: 0, z: 0, h: 0, d: 0, p: 0, r: 0, tl: 0, op: 1 }, _gpF = Object.assign({ tag: '' }, _gp);
  function ghAt(G, alpha, g) {   // the ghost G where its run was at this moment of the race clock (a circuit's lap: of the lap clock), into g; null while it is not on
    const P = race.player;
    if (G.lap && (P.finished || !(P.lap >= (race.quali ? 1 : 2)))) return null;   // (a circuit: only while a flying lap is under way)
    const t = Math.max(0, race.time - (1 - clamp(alpha, 0, 1)) * STEP - (G.lap ? P.lapStart : 0)), u = t / GH_DT, k = Math.min(G.n - 2, Math.floor(u)), a = clamp(u - k, 0, 1), end = (G.n - 1) * GH_DT;
    if (t > end + 0.6) return null;   // the run is over (it ends just past the line)
    const f = G.f, ch = G.ch || GH_CH, o = k * ch, n2 = o + ch, L = (c) => f[o + c] + (f[n2 + c] - f[o + c]) * a;
    g.M = G.M; g.color = G.color; g.stripe = G.stripe;
    g.x = L(0); g.y = L(1); g.z = L(2); g.h = f[o + 3] + Core.wrapPi(f[n2 + 3] - f[o + 3]) * a; g.d = L(4); g.p = L(5); g.r = L(6); g.tl = ch > GH_CH ? L(7) : 0; g.tl2 = ch > GH_CH + 1 ? L(8) : 0;   // (tl: a semi-trailer's angle)
    const dd = Math.hypot(g.x - P.x, g.z - P.z);
    g.op = clamp((dd - 1.5) / 5, 0.3, 1) * clamp(t / 0.4, 0, 1) * clamp((end + 0.6 - t) / 0.6, 0, 1);   // fainter right on top of the player; fades in at the start and out past the line
    return g;
  }
  function ghShow(alpha) {   // every drawn frame of a race: the player's own best run and a friend's shared one
    const on = !!race && (phase === 'racing' || phase === 'finish' || phase === 'done') && race.state !== 'grid';   // (Pikes Peak: its own setting, Duh, picks the ghost)
    Render.setGhost(on && ghPlay && (S.ghost || pk.on) ? ghAt(ghPlay, alpha, _gp) : null);
    const fo = on && (S.ghost || !!race.chal) && ghFr;   // (a challenge: the friend's ghost whatever the setting)
    if (fo) _gpF.tag = ghFr.name + ' ' + fmt(ghFr.t);
    Render.setGhostF(fo ? ghAt(ghFr.g, alpha, _gpF) : null);
  }

  /* ---------------- sharing: the profile (all the game keeps: settings, records, career, championship, achievements, ghosts) and a ghost ----------------
     A file (the phone's share sheet, else a download), brought back with the file chooser; a ghost also as a link (#duh=...: the ghost packed
     with deflate, base64url), which opens the game and brings the ghost in. A friend's ghost (one per track, tdgp-fghost-<track>) drives with
     the player's own in that track's time trial or on its flying laps, orange with the friend's name over it. */
  function saveFile(name, text, title) {   // -> 'share' | 'file' | 'abort'
    const type = 'application/json', b = new Blob([text], { type }), file = typeof File === 'function' ? new File([b], name, { type }) : null;
    const down = () => { const url = URL.createObjectURL(b), a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(() => URL.revokeObjectURL(url), 5000); return 'file'; };
    if (file && matchMedia('(pointer: coarse)').matches && navigator.canShare && navigator.canShare({ files: [file] })) return navigator.share({ files: [file], title }).then(() => 'share', (e) => (e && e.name === 'AbortError' ? 'abort' : down()));
    return Promise.resolve(down());
  }
  function pickFile(cb) {   // a file the player picks: its text to cb
    const inp = document.createElement('input'); inp.type = 'file'; inp.accept = '.json,application/json'; inp.style.display = 'none'; document.body.appendChild(inp);
    inp.addEventListener('change', () => { const f = inp.files && inp.files[0]; inp.remove(); if (!f) return;
      if (f.size > 8e6) { toast(tr('Datoteka je prevelika.'), 2600); return; }
      f.text().then(cb, () => toast(tr('Datoteke ni bilo mogoče prebrati.'), 2600)); });
    inp.click();
  }
  const b64u = (u8) => { let s = ''; for (let i = 0; i < u8.length; i += 0x8000) s += String.fromCharCode.apply(null, u8.subarray(i, i + 0x8000)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
  async function packStr(s) { if (typeof CompressionStream !== 'function') return null; return b64u(new Uint8Array(await new Response(new Blob([s]).stream().pipeThrough(new CompressionStream('deflate-raw'))).arrayBuffer())); }
  async function unpackStr(p) { const b = atob(p.replace(/-/g, '+').replace(/_/g, '/')), u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).text(); }
  const profKeys = () => { const a = []; for (let i = 0; i < localStorage.length; i++) { const k = localStorage.key(i); if (/^tdgp-/.test(k) && k !== 'tdgp-noadapt' && k !== 'tdgp-nostartcam' && k !== 'tdgp-nosever' && k !== 'tdgp-startcam') a.push(k); } return a; };
  // (app: 'apex-racing' in the profile, ghost and challenge files and links is the game's first name: kept, so the ones saved or sent before still load)
  // (extra: the progress kept outside the tdgp- keys, the missions' records (Shramba.extras); an older game reads only data)
  function profExport() {
    const data = {}; for (const k of profKeys()) data[k] = localStorage.getItem(k);
    const d = new Date(), p2 = (x) => String(x).padStart(2, '0'), name = 'real-roads-atlas-profil-' + d.getFullYear() + p2(d.getMonth() + 1) + p2(d.getDate()) + '.json';
    return saveFile(name, JSON.stringify({ app: 'apex-racing', kind: 'profile', v: 1, date: Date.now(), name: S.name, data, extra: Shramba.extras() }), 'Real Roads Atlas').then((how) => {
      if (how !== 'abort') { Shramba.exported(); toast(how === 'share' ? tr('Profil je pripravljen za deljenje.') : tr('Profil je shranjen v datoteko {0}.', name), 3400); }   // (the reminder on the results waits a month now)
      return how; });
  }
  function profImport(text) {   // a profile file: checked, asked, a copy of the saved game made (Samodejne kopije napredka), the saved game replaced by it, the game started again
    let o = null; try { o = JSON.parse(text); } catch (_) { }
    if (!isObj(o) || o.app !== 'apex-racing' || o.kind !== 'profile' || o.v !== 1 || !isObj(o.data) || !Object.keys(o.data).every(k => /^tdgp-[\w@.-]{1,80}$/.test(k) && typeof o.data[k] === 'string')) { toast(tr('To ni profil igre Real Roads Atlas.'), 3200); return false; }
    if (!confirm(tr('Uvozim profil {0} z dne {1}? Tvoj trenutni profil (nastavitve, rekordi, kariera, dosežki in duhovi) se zamenja.', cleanName(o.name) || '?', new Date(posNum(o.date) ? o.date : Date.now()).toLocaleDateString(Lang.locale)))) return false;
    const go = () => {
      const old = {}; for (const k of profKeys()) old[k] = localStorage.getItem(k);
      try { for (const k in old) localStorage.removeItem(k); for (const k in o.data) localStorage.setItem(k, o.data[k]); }
      catch (_) { try { for (const k of profKeys()) localStorage.removeItem(k); for (const k in old) localStorage.setItem(k, old[k]); } catch (e) { } toast(tr('Profila ni bilo mogoče shraniti (premalo prostora).'), 3600); return; }   // (the old one back)
      if (isObj(o.extra)) for (const k of Shramba.EXTRA) if (typeof o.extra[k] === 'string') Shramba.keep(k, o.extra[k]);   // (the missions' records, when the file has them)
      try { localStorage.setItem('tdgp-defaults-v2', '1'); localStorage.setItem('tdgp-defaults-v3', '1'); localStorage.setItem('tdgp-defaults-v4', '1'); localStorage.setItem('tdgp-defaults-v8', '1'); } catch (_) { }
      stHold = true; location.reload();
    };
    Promise.race([Shramba.snap('uvoz').catch(() => null), new Promise((r) => setTimeout(r, 3000))]).then(go);   // (the copy first, at most 3 s)
    return true;
  }
  // the saved game kept safe (js/shramba.js) on screen. The results: from the fifth race (or time trial) on, an offer to save the profile
  // as a file (#res-save; again a month after the last file, a week after Ne zdaj; not in a race with a friend)
  function resSave() {
    const el = $('res-save'); if (!el) return;
    const on = !(mp && mp.race) && Shramba.due(st.races + st.tt);
    el.classList.toggle('off', !on); if (!on) return;
    const d = Shramba.days();
    $('res-save-t').textContent = d == null ? tr('Napredek je shranjen samo v tem telefonu. Shrani profil v datoteko, da ga ne izgubiš.') : tr('Zadnja kopija profila v datoteki je stara {0} dni. Shrani novo?', d);
  }
  // Nastavitve, under Profil: is the storage kept, the last file, how full; the copies (Samodejne kopije napredka) listed when opened
  function profNote() {
    const el = $('prof-note'); if (!el) return;
    const p = Shramba.state.persisted, o = Shramba.info(), u = Shramba.usage();
    el.textContent = [p === true ? tr('Shramba je trajna: brskalnik je ne bo izpraznil, ko bo telefonu zmanjkalo prostora.') : p === false ? tr('Brskalnik lahko shrambo izprazni, ko telefonu zmanjka prostora: profil občasno izvozi v datoteko.') : '',
      posNum(o.izvoz) ? tr('Zadnji izvoz v datoteko: {0}.', new Date(o.izvoz).toLocaleDateString(Lang.locale)) : tr('Profil še ni izvožen v datoteko.'),
      tr('Zasedeno je {0} % prostora za shranjeno igro.', Math.max(u.used ? 1 : 0, Math.round(u.share * 100)))].filter(Boolean).join(' ');
    if (p == null && !profNote.asked) { profNote.asked = true; Shramba.persisted().then((v) => { if (v != null && screen === 'settings') profNote(); }); }   // (the browser's answer, nothing asked)
    // (Shranjena igra, profil igralca c2: the last file under Izvozi, the number of copies beside Varnostne kopije)
    const ex = $('prof-exp-t'), dd = Shramba.days();
    if (ex) ex.textContent = dd == null ? tr('še ni izvožen') : dd < 1 ? tr('zadnjič danes') : dd < 2 ? tr('zadnjič včeraj') : dd < 3 ? tr('zadnjič pred {0} dnevoma', dd) : tr('zadnjič pred {0} dnevi', dd);
    kopCount();
    const box = $('set-kopije'); if (box && !box.dataset.on) { box.dataset.on = '1'; box.addEventListener('toggle', () => { if (box.open) kopList(); }); }
    if (box && box.open) kopList();
  }
  function kopCount() {
    const el = $('kop-n'); if (!el) return;
    Shramba.list().then((a) => { const n = a.length; el.textContent = n === 0 ? tr('ni kopij') : n === 1 ? tr('{0} kopija', n) : n === 2 ? tr('{0} kopiji', n) : n < 5 ? tr('{0} kopije', n) : tr('{0} kopij', n); }, () => { el.textContent = ''; });
  }
  const kopTrack = (id) => { const d = id && Core.TRACKS.find(x => x.id === id); return d ? String(Lang.of(d, 'name')) : ''; };
  function kopName(r) {   // (when, why, the races and the career's money then)
    const s = r.sum || {}, t = new Date(r.t);
    return t.toLocaleDateString(Lang.locale) + ' ' + t.toLocaleTimeString(Lang.locale, { hour: '2-digit', minute: '2-digit' }) + ' · ' +
      (r.why === 'dirka' ? (kopTrack(r.track) ? tr('po dirki {0}', kopTrack(r.track)) : tr('po dirki')) : tr(r.why === 'dan' ? 'ob zagonu' : r.why === 'uvoz' ? 'pred uvozom profila' : r.why === 'obnova' ? 'pred obnovo' : 'ročna')) +
      ' · ' + tr('dirke: {0}', s.races || 0) + (s.money != null ? ' · ' + eur(s.money) : '');
  }
  function kopList() {
    const box = $('kopije-list'); if (!box) return;
    Shramba.list().then((a) => {
      box.innerHTML = a.length ? a.map(r => '<div class="row kop-row"><span class="rlbl">' + esc(kopName(r)) + '</span><button class="btn mini" data-act="kop-back" data-kop="' + r.id + '">' + esc(tr('Obnovi')) + '</button></div>').join('')
        : '<div class="set-note">' + esc(tr('Kopij še ni: prva nastane po naslednji končani dirki.')) + '</div>';
    }, () => { box.innerHTML = '<div class="set-note">' + esc(tr('Kopije v tem brskalniku niso na voljo.')) + '</div>'; });
  }
  // what a copy put back loses: the races and money since it (profil igralca d1: the dialog says it)
  function kopLoss(r) {
    let now = {}; try { now = Shramba.summary(Shramba.collect().data) || {}; } catch (_) { }
    const s = r.sum || {}, dr = (now.races || 0) - (s.races || 0), dm = now.money != null && s.money != null ? now.money - s.money : 0, t = [];
    if (dr > 0) t.push(tr('dirke: {0}', dr)); if (dm > 0) t.push(eur(dm));
    return t.length ? '\n\n' + tr('Izgubi se: {0}.', t.join(', ')) : '';
  }
  // a copy put back (asked first; a copy of the saved game as it is made before, so this can be undone too), the game started again
  function kopBack(id) {
    Shramba.get(id).then((r) => {
      if (!r) { kopList(); return; }
      if (!confirm(tr('Obnovim kopijo napredka: {0}? Trenutni napredek (nastavitve, rekordi, kariera, prvenstvo, dosežki) se zamenja, duhovi ostanejo.', kopName(r)) + kopLoss(r))) return;
      Promise.race([Shramba.snap('obnova').catch(() => null), new Promise((res) => setTimeout(res, 3000))]).then(() => {
        if (!Shramba.apply(r)) { toast(tr('Kopije ni bilo mogoče obnoviti (premalo prostora).'), 3600); return; }
        stHold = true; location.reload();
      });
    }, () => toast(tr('Kopije v tem brskalniku niso na voljo.'), 3000));
  }
  function ghOwn(id) {   // the player's ghost of this track (the current physics, weather and way to drive) as it is shared
    let o = null; try { o = JSON.parse(localStorage.getItem(ghKey(id)) || 'null'); } catch (_) { }
    return ghParse(o) ? { app: 'apex-racing', kind: 'ghost', v: 1, track: id, name: S.name, time: o.t, ghost: o } : null;
  }
  function ghFriend(id) { let o = null; try { o = JSON.parse(localStorage.getItem('tdgp-fghost-' + id) || 'null'); } catch (_) { } const g = isObj(o) ? ghParse(o.ghost) : null; return g ? { name: cleanName(o.name) || tr('Prijatelj'), t: g.t, g } : null; }
  async function ghShare(id, how) {   // how: 'link' (the phone's share sheet or the clipboard; a file when too long) or 'file'
    const G = ghOwn(id); if (!G) return;
    if (!G.ghost.lap) G.marks = await mkShare(id, (G.ghost.cond || {}).season);   // (a time trial's: the tyre marks of the last ten runs go with it; the file all, a link as many as fit)
    const text = JSON.stringify(G), name = 'duh-' + id + '-' + fmt(G.time).replace(/[:.]/g, '-') + '.json', title = tr('Duh · {0} · {1}', Lang.of(Core.TRACKS.find(d => d.id === id), 'name'), fmt(G.time));
    if (how === 'link') {
      let link = null; const M = G.marks || [];
      for (let n = M.length; n >= 0 && !link; n--) { try { const p = await packStr(JSON.stringify(Object.assign({}, G, { marks: n ? M.slice(0, n) : undefined }))); if (p && p.length <= 16000) link = (window.Ocena ? Ocena.naslov() : location.origin + location.pathname) + '#duh=' + p; } catch (_) { } }
      window.__game.ghostLink = link;   // (the tests)
      if (link) {
        if (matchMedia('(pointer: coarse)').matches && navigator.share) { try { await navigator.share({ title, url: link }); return 'share'; } catch (e) { if (e && e.name === 'AbortError') return 'abort'; } }
        try { await navigator.clipboard.writeText(link); toast(tr('Povezava do duha je kopirana: pošlji jo prijatelju.'), 3400); return 'copy'; } catch (_) { }
      }
      toast(tr(link ? 'Povezave ni bilo mogoče kopirati: duh je shranjen v datoteko.' : 'Duh je za povezavo predolg: shranjen je v datoteko.'), 3400);
    }
    const r = await saveFile(name, text, title); if (r === 'file' && how !== 'link') toast(tr('Duh je shranjen v datoteko {0}.', name), 3400); return r;
  }
  function ghImport(text) {   // a friend's ghost (a file or a link): kept for its track, the track chosen
    let o = null; try { o = JSON.parse(text); } catch (_) { }
    const d = isObj(o) && o.app === 'apex-racing' && o.kind === 'ghost' && o.v === 1 ? Core.TRACKS.find(x => x.id === o.track) : null, g = d ? ghParse(o.ghost) : null;
    if (!g) { toast(tr('To ni duh igre Real Roads Atlas.'), 3200); return false; }
    const name = cleanName(o.name) || tr('Prijatelj');
    if (!Shramba.keep('tdgp-fghost-' + d.id, JSON.stringify({ name, time: g.t, ghost: o.ghost }))) { toast(tr('Duha ni bilo mogoče shraniti (premalo prostora).'), 3200); return false; }
    if (!g.lap) mkFriendPut(d, o.marks, (o.ghost.cond || {}).season);   // (the friend's tyre marks: drawn in the time trial with the friend's ghost)
    S.track = d.id; if (Core.ways(d).length > 1) S.mode = g.lap ? 'race' : 'tt'; save(); refreshSegs();
    toast(tr(g.lap ? 'Duh igralca {0} na progi {1} ({2}): dirkaj proti njemu na letečem krogu.' : 'Duh igralca {0} na progi {1} ({2}): dirkaj proti njemu v kronometru.', name, Lang.of(d, 'name'), fmt(g.t)), 5200);
    if (screen === 'board') { boardId = d.id; buildBoardScreen(); }
    return true;
  }
  async function ghHash() {   // the game opened with a ghost's link
    const m = /[#&]duh=([\w-]+)/.exec(location.hash); if (!m) return;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (_) { }
    let text = null; try { text = await unpackStr(m[1]); } catch (_) { }
    if (!text || !ghImport(text)) toast(tr('Povezava do duha ni veljavna.'), 3200);
  }

  /* ---------------- a challenge (Izziv): the best run of a track for a friend, as a link ----------------
     The link (#izziv=...: packed as a ghost's) carries the run's time and how it was driven: the track and the way (a circuit's flying lap
     or a time trial), the car with its colour, upgrades and set-up, the weather, the season and the time of day; and its ghost when it fits
     in a link (a long time trial's does not: the challenge then goes without it). Opened, it waits
     on the title (Izziv) until it is taken: the same run alone with the friend's ghost, in the same car and conditions (the player's own
     records, ghost and career untouched); at the line the two times side by side, and a link back with the player's run (Pošlji odgovor). */
  let chal = null;   // { name, time, track, lap, car, color, cond: { rain, tod, season, upg, setup }, ghost (one came with it) }
  const CHAL_KEY = 'tdgp-chal', CHAL_TOD = { dawn: 'Jutro', day: 'Dan', dusk: 'Večer', night: 'Noč' }, CHAL_SEASON = { summer: 'Poletje', autumn: 'Jesen', winter: 'Zima' };
  function chalOf(o) {   // a challenge (the link's object) checked and read; null if it is not one of this game's
    const d = isObj(o) && o.app === 'apex-racing' && o.kind === 'challenge' && o.v === 1 ? Core.TRACKS.find(x => x.id === o.track) : null;
    if (!d || !posNum(o.time)) return null;
    const g = o.ghost != null ? ghParse(o.ghost) : null; if (o.ghost != null && (!g || Math.abs(g.t - o.time) > 0.001)) return null;   // (its ghost, if one came with it: the same run)
    const lap = o.lap === 1; if (lap ? d.open || d.timeTrial : !ownTT(d) && !lapTT(d)) return null;   // (a lap on a circuit, a time trial's run where there is one: a road's, or a circuit's own (lapTT))
    const laps = !lap && !ownTT(d) ? (Number.isInteger(o.laps) && o.laps >= 1 && o.laps <= 99 ? o.laps : d.laps || LAPS) : 0;   // (a circuit's time trial: its laps, as the friend drove them)
    const c = isObj(o.cond) ? o.cond : {}, v = (x) => x === 0 || x === 1 || x === 2 ? x : 1, st = isObj(c.setup) ? c.setup : {};
    return { name: cleanName(o.name) || tr('Prijatelj'), time: o.time, track: d.id, lap, laps, car: modelById(o.car).id, color: colFix(o.color), ghost: !!g, nm: !lap && Array.isArray(o.marks) ? Math.min(o.marks.length, MK_RUNS) : 0,   // (nm: how many runs' tyre marks came with it)
      cond: { rain: c.rain === 1 ? 1 : 0, tod: CHAL_TOD[c.tod] ? c.tod : 'day', season: CHAL_SEASON[c.season] && !(c.season === 'winter' && noWinter(d)) ? c.season : 'summer', upg: upgNorm(isObj(c.upg) ? c.upg : null), setup: { wing: v(st.wing), gear: v(st.gear) } } };
  }
  function chalLoad() { let o = null; try { o = JSON.parse(localStorage.getItem(CHAL_KEY) || 'null'); } catch (_) { } chal = chalOf(o); chalBtn(); }
  function chalBtn() { if (menuOn) Menu.refresh(); const b = $('btn-chal'); b.classList.toggle('off', !chal); if (chal) b.textContent = tr('Izziv: {0} · {1}', chal.name, fmt(chal.time, true)); }
  function chalImport(o) {   // a challenge from its link: the friend's ghost kept for its track (as a shared ghost), the challenge waiting, shown
    const c = chalOf(o); if (!c) return false;
    if ((c.ghost && !Shramba.keep('tdgp-fghost-' + c.track, JSON.stringify({ name: c.name, time: c.time, ghost: o.ghost }))) || !Shramba.keep(CHAL_KEY, JSON.stringify(o))) { toast(tr('Izziva ni bilo mogoče shraniti (premalo prostora).'), 3200); return false; }
    chal = c; const d = Core.TRACKS.find(x => x.id === c.track); if (!c.lap) mkFriendPut(d, o.marks, c.cond.season);   // (the friend's tyre marks, as many as came with the link)
    S.track = d.id; if (Core.ways(d).length > 1) S.mode = c.lap ? 'race' : 'tt'; save(); refreshSegs(); chalBtn();
    if (bg !== 'race' || screen !== 'none') chalShow();
    return true;
  }
  async function chalHash() {   // the game opened with a challenge's link
    const m = /[#&]izziv=([\w-]+)/.exec(location.hash); if (!m) return;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (_) { }
    let o = null; try { o = JSON.parse(await unpackStr(m[1])); } catch (_) { }
    if (!chalImport(o)) toast(tr('Povezava do izziva ni veljavna.'), 3200);
  }
  function chalShow() {   // the challenge's card: who, the time to beat, the track, the way, the car and the conditions
    if (!chal) { showScreen('title'); return; }
    const C = chal, d = Core.TRACKS.find(x => x.id === C.track), M = modelById(C.car);
    $('chal-who').textContent = tr('{0} te izziva: premagaj čas na progi {1}.', C.name, Lang.of(d, 'name'));
    $('chal-card').innerHTML = '<div class="chal-time">' + fmt(C.time, true) + '</div><dl>' + [[tr('Proga'), esc(Lang.of(d, 'name'))], [tr('Način'), tr(C.lap ? 'Leteči krog' : 'Kronometer')],
      [tr('Avto'), '<span class="dot" style="background:' + hexCss(C.color) + '"></span>' + esc(M.name)], [tr('Vreme'), tr(C.cond.rain ? 'Dež' : 'Suho')], [tr('Čas dneva'), tr(CHAL_TOD[C.cond.tod])], [tr('Letni čas'), tr(CHAL_SEASON[C.cond.season])],
      [tr('Duh'), tr(C.ghost ? 'priložen' : 'ni priložen (vožnja je predolga za povezavo)')]].concat(C.lap ? [] : [[tr('Sledi gum'), C.nm ? tr('zadnjih voženj: {0}', C.nm) : tr('niso priložene')]]).map(r => '<dt>' + r[0] + '</dt><dd>' + r[1] + '</dd>').join('') + '</dl>';
    showScreen('chal');
  }
  function chalGo() {   // the challenge's run: its track and way, then alone with the friend's ghost (newRace 'chal')
    if (!chal) return;
    const C = chal, d = Core.TRACKS.find(x => x.id === C.track); S.track = d.id; if (Core.ways(d).length > 1) S.mode = C.lap ? 'race' : 'tt'; save();
    if (noWinter(d) && C.cond.season === 'winter') C.cond.season = 'summer';   // (a saved challenge: no winter on this track)
    if (S.control === 'tilt') enableTilt(true); Comm.unlock(); champRun = false; school = null; qual = null;
    ensureTrack(C.track, () => newRace('chal'));
  }
  const chalTime = () => { const P = race.player; return race.chal.lap ? (P.lapTimes[0] > 0 ? P.lapTimes[0] : Infinity) : P.finishTime; };
  const chalCan = () => !!track && !school && !(mp && mp.race) && !race.chal && (race.timeTrial || (!track.def.open && !race.pol)) && !!ghOwn(track.def.id);
  function chalFinish() {   // the results of a challenge: the two times side by side; again, or the player's run back to the friend
    const C = race.chal, P = race.player, t = chalTime(), d = t - C.time, won = d < 0;
    if (!C.lap && ghRec && ghRec.done && ghRec.n >= 2) C.mine = { n: ghRec.n, f: ghRec.f.slice(0, ghRec.n * ghRec.ch), ch: ghRec.ch, t };   // (a time trial's run: the recording)
    ghRec = null;
    const M = modelById(C.car), rows = [{ name: C.name, time: C.time }, { me: true, name: tr('Ti'), time: t }].sort((a, b) => a.time - b.time), best = rows[0].time;
    $('res-head').classList.add('tt'); $('res-tt').classList.add('off');
    $('res-pos').textContent = isFinite(t) ? fmt(t, true) : '–';
    $('res-title').textContent = tr(won ? 'Izziv premagan!' : 'Izziv ni premagan');
    $('res-sub').innerHTML = esc(C.name + ': ' + fmt(C.time, true)) + ' · ' + esc(tr('ti: {0}', fmt(t, true))) + ' (<span class="' + dCls(d) + '">' + sgn(d) + '</span>). ' +
      esc(Lang.of(track.def, 'name') + ' · ' + tr(C.lap ? 'Leteči krog' : 'Kronometer') + ' · ' + M.name + ' · ' + tr(C.cond.rain ? 'Dež' : 'Suho') + ' · ' + tr(CHAL_TOD[C.cond.tod])) + '.';
    $('res-table').querySelector('thead').innerHTML = '<tr><th>#</th><th>' + tr('Voznik') + '</th><th>' + tr('Avto') + '</th><th>' + tr('Čas') + '</th><th>' + tr('Zaostanek') + '</th></tr>';
    $('res-table').querySelector('tbody').innerHTML = rows.map((r, i) => '<tr class="' + (r.me ? 'me' : '') + '"><td>' + (i + 1) + '</td><td class="nm"><span class="dot" style="background:' + hexCss(C.color) + '"></span>' + esc(r.name) + '</td><td class="nm">' + esc(M.name) + '</td><td>' +
      (isFinite(r.time) ? fmt(r.time, true) : '–') + '</td><td>' + (i && isFinite(r.time) ? '+' + fmt(r.time - best, true) : '') + '</td></tr>').join('');
    $('res-restart').dataset.act = 'chal-go'; $('res-restart').textContent = tr('Poskusi znova');
    $('res-reply').classList.toggle('off', !C.mine); $('res-chal').classList.add('off');
    if (!C.st) { C.st = true; st.chal = (st.chal || 0) + 1; if (won) { st.chalWon = (st.chalWon || 0) + 1; achGet('chal'); } stSave(); }
    ZB.resEnd('chal');   // (Zabava: the coach)
    showScreen('results');
  }
  async function chalLink(o, title) {   // a challenge's link (with the run's ghost when it fits, else without it): the phone's share sheet, else the clipboard (the tests read window.__game.chalLink)
    const pack = async (x) => { try { const p = await packStr(JSON.stringify(x)); return p && p.length <= 16000 ? p : null; } catch (_) { return null; } };
    // (the ghost and the tyre marks, as many of the newest as fit; a ghost too long for it: the marks without it, as many as fit)
    let p = null; const M = Array.isArray(o.marks) ? o.marks : [];
    for (let n = M.length; n >= 0 && !p; n--) p = await pack(Object.assign({}, o, { marks: n ? M.slice(0, n) : undefined }));
    for (let n = M.length; n >= 0 && !p && o.ghost; n--) p = await pack(Object.assign({}, o, { ghost: undefined, marks: n ? M.slice(0, n) : undefined }));
    const link = p ? (window.Ocena ? Ocena.naslov() : location.origin + location.pathname) + '#izziv=' + p : null;
    window.__game.chalLink = link;
    if (!link) { toast(tr('Izziva ni bilo mogoče pripraviti.'), 3200); return 'none'; }
    const d = Core.TRACKS.find(x => x.id === o.track), text = tr('Premagaj moj čas {0} na progi {1}!', fmt(o.time, true), Lang.of(d, 'name'));
    if (matchMedia('(pointer: coarse)').matches && navigator.share) { try { await navigator.share({ title, text, url: link }); return 'share'; } catch (e) { if (e && e.name === 'AbortError') return 'abort'; } }
    try { await navigator.clipboard.writeText(link); toast(tr('Povezava do izziva je kopirana: pošlji jo prijatelju.'), 3400); return 'copy'; } catch (_) { }
    toast(tr('Povezave ni bilo mogoče kopirati.'), 3200); return 'none';
  }
  function chalShare(id) {   // the player's best run of this track (its stored ghost: how it was driven goes with it) as a challenge
    const G = ghOwn(id); if (!G) { toast(tr('Na tej progi še nimaš duha (odpelji kronometer ali leteči krog).'), 3200); return; }
    const o = G.ghost, c = isObj(o.cond) ? o.cond : {}, d0 = Core.TRACKS.find(d => d.id === id);   // (a circuit's time trial (lapTT): its laps go with it)
    return (o.lap === 1 ? Promise.resolve([]) : mkShare(id, c.season)).then(marks => chalLink({ app: 'apex-racing', kind: 'challenge', v: 1, track: id, name: S.name, time: G.time, lap: o.lap === 1 ? 1 : 0, laps: o.lap !== 1 && lapTT(d0) ? lapsOf(d0) : undefined, car: o.car, color: o.color, cond: c, ghost: o, marks },
      tr('Izziv · {0} · {1}', Lang.of(Core.TRACKS.find(d => d.id === id), 'name'), fmt(G.time))));
  }
  function chalReply() {   // the challenge's run back to the friend: the player's run in the same car and conditions
    const C = race && race.chal; if (!C || !C.mine) return;
    const e = ghEncode(C.mine); if (!e) return;
    const ghost = { v: GH_V, dt: GH_DT, n: C.mine.n, t: C.mine.t, car: C.car, color: C.color, stripe: true, lap: C.lap ? 1 : undefined, ch: C.mine.ch > GH_CH ? C.mine.ch : undefined, q0: e.q0, d: e.d, cond: C.cond };
    const title = tr('Izziv · {0} · {1}', Lang.of(track.def, 'name'), fmt(C.mine.t));
    return (C.lap ? Promise.resolve([]) : mkShare(C.track, C.cond.season)).then(marks => chalLink({ app: 'apex-racing', kind: 'challenge', v: 1, track: C.track, name: S.name, time: C.mine.t, lap: C.lap ? 1 : 0, laps: C.laps || undefined, car: C.car, color: C.color, cond: C.cond, ghost, marks }, title));   // (the player's tyre marks back too, as many as fit)
  }

  /* ---------------- the friends' leaderboard (Lestvica prijateljev: js/lestvica.js, docs/lestvica-prijateljev.md) ----------------
     The player's best times go to friends as a link (#lestvica=...: the player's signed packet and the friends' newest, as many as fit);
     a friend's link opened, their times are kept, the best of each per record key (recKey). The menu's track step shows them (its
     fourth camera, Friends: MenuBridge.friends), the Leaderboard has them by each track (and the list of friends, Odstrani), the results
     the player's place among them. The player's own times are read from the records as they are (S.mine: the day and the car each was
     first seen with). A friend's time faster than the track allows (Lestvica.bound) is not shown. Without WebCrypto or the compression
     streams (an old browser, a page not on https): none of it. */
  const LPX = typeof Lestvica !== 'undefined' && Lestvica.can() ? Lestvica : null;
  if (LPX) LPX.set({ keep: (k, v) => Shramba.keep(k, v) });
  let lp = null, lpTab = null, lpRet = null, lpNext = null, lpList = false, lpZ = null;   // the store; key -> { id, mode, kind, win, wet, phys }; the screen s-lp goes back to; the key to show after it; the Leaderboard's list of friends; a link opened in a race (lpHash)
  const lpB = new Map();   // key -> the fastest its run could be (s), once its track is built
  const lpS = () => lp || (lp = LPX.load());
  const lpTable = () => lpTab || (lpTab = LPX.keyTable(Core.TRACKS));
  const lpDefName = (n) => n === 'Igralec' || n === 'Player';
  const lpCar = (id) => { const M = id ? Core.MODELS.find(m => m.id === id) : null; return M ? Core.heirOf(M).name : ''; };
  const lpSec = (ms) => ms >= 60000 ? fmt(ms / 1000) : (ms / 1000).toLocaleString(Lang.locale, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) + ' s';
  const lpDate = (day) => day > 0 ? new Date(LPX.dateOf(day)).toLocaleDateString(Lang.locale, { timeZone: 'UTC' }) : '–';
  function lpMine(cars) {   // the player's times: key -> [ms, day, car] (cars: key -> the car of a record set just now)
    const S0 = lpS(), r = LPX.ownTimes(S0, records.tracks, lpTable(), { now: Date.now(), cars });
    if (r.changed) LPX.save(S0);
    return r.t;
  }
  function lpBound(k, build) {   // the fastest a key's run could be (s); 0 while not known (build: the track built for it, else only one built already)
    if (lpB.has(k)) return lpB.get(k);
    const I = lpTable().get(k); if (!I || (!build && !trackCache.has(I.id))) return 0;
    const b = LPX.bound(getTrack(I.id), I, Core.MODELS); lpB.set(k, b); return b;
  }
  function lpRowsOf(k, build) {   // the table of a key: the friends' times and the player's, the fastest first ([{ id, name, ms, day, car, me }]);
    // build false: a track not built yet is not built for it, its friends' times wait for the check (the rows' wait)
    const S0 = lpS(), m = lpMine()[k], any = Object.keys(S0.friends).some(id => S0.friends[id].t[k]), me = m ? { name: S.name, ms: m[0], day: m[1], car: m[2] } : null;
    const b = any ? lpBound(k, build !== false) : 0;
    if (any && build === false && !lpB.has(k)) return Object.assign(LPX.rows({ friends: {} }, k, me, 0), { wait: true });
    return LPX.rows(S0, k, me, b);
  }
  // the menu's Friends view of a track in the way it is driven now: { n (friends' times), friends, place: { at, n } (the player's, with a
  // friend's time beside it), rows: [{ at, name, car, time, gap, me }], wait (build false and the track not built yet: the friends'
  // times not checked, not in it) }; null without the leaderboard
  function lpFriends(d0, build) {
    if (!LPX || !d0) return null;
    const d = pkRoadDef(d0), k = recKey(d.id); if (!lpTable().has(k)) return null;
    const rs = lpRowsOf(k, build), P = LPX.place(rs), first = rs.length ? rs[0].ms : 0;
    return { n: rs.filter(r => !r.me).length, friends: Object.keys(lpS().friends).length, place: P && P.n > 1 ? { at: P.at, n: P.n } : null, wait: !!rs.wait,
      rows: rs.map((r, i) => ({ at: i + 1, name: r.name, car: lpCar(r.car), time: fmt(r.ms / 1000), gap: i ? sgn((r.ms - first) / 1000) : '', me: r.me })) };
  }
  function lpRes() {   // the results: the player's place among the friends on this record key; after a new best, Pošlji prijateljem
    const ln = $('res-lpt'), b = $('res-lp'); ln.classList.add('off'); b.classList.add('off');
    if (!LPX || !race || !track || school || (mp && mp.race) || race.chal) return;
    const k = recKey(track.def.id); if (!lpTable().has(k)) return;
    if (race.lpNew == null) { const was = lpS().mine[k], e = lpMine({ [k]: Core.MODELS[S.car].id })[k]; race.lpNew = !!e && (!was || was[0] !== e[0]); }   // (once a race: the results shown again keep it)
    const P = LPX.place(lpRowsOf(k));
    if (P && P.n > 1) { ln.textContent = P.at === 1 ? tr('Med prijatelji: {0} od {1} (najhitrejši čas).', Lang.ord(1), P.n) : tr('Med prijatelji: {0} od {1} ({2} {3} pred tabo).', Lang.ord(P.at), P.n, P.ahead.name, lpSec(P.gap)); ln.classList.remove('off'); }
    b.classList.toggle('off', !race.lpNew);
  }
  function lpBoardHTML(d) {   // the Leaderboard by a track (the way it is driven now): the friends' whole table with the date; Pošlji svoje čase, Prijatelji
    if (!LPX) return '';
    const k = recKey(d.id); if (!lpTable().has(k)) return '';
    const S0 = lpS(), nf = Object.keys(S0.friends).length, rs = lpRowsOf(k), first = rs.length ? rs[0].ms : 0;
    return '<div class="lp-box"><p class="ltab-h">' + tr('Prijatelji · {0}', esc(Lang.of(d, 'name'))) + condTxt(d) + '</p>' + (rs.some(r => !r.me)
      ? '<table class="ltab lp"><thead><tr><th>#</th><th>' + tr('Voznik') + '</th><th>' + tr('Avto') + '</th><th>' + tr('Čas') + '</th><th>' + tr('Zaostanek') + '</th><th>' + tr('Datum') + '</th></tr></thead><tbody>' +
        rs.map((r, i) => '<tr class="' + (r.me ? 'me' : '') + '"><td>' + (i + 1) + '</td><td class="nm">' + esc(r.name) + '</td><td class="nm">' + esc(lpCar(r.car) || '–') + '</td><td>' + fmt(r.ms / 1000, true) + '</td><td>' + (i ? sgn((r.ms - first) / 1000) : '') + '</td><td>' + lpDate(r.day) + '</td></tr>').join('') + '</tbody></table>'
      : '<p class="desc small">' + tr(nf ? 'Prijatelji na tej progi še nimajo časov.' : 'Na lestvici še ni prijateljev. Pošlji jim svoje čase: ko ti pošljejo svoje, jih vidiš tukaj.') + '</p>') +
      '<div class="btns horiz gh-btns"><button class="btn mini" data-act="lp-send">' + tr('Pošlji svoje čase') + '</button>' + (nf ? '<button class="btn mini" data-act="lp-list">' + tr('Prijatelji ({0})', nf) + '</button>' : '') + '</div></div>';
  }
  /* ---------------- the world leaderboard (Svetovna lestvica, docs/svetovna-lestvica.md, »V igri«): js/svet.js sends a new best time trial
     and reads the world's tables (nothing waits in a race); here only its places: the results line, the Leaderboard's World, Settings, the
     menu's World (G.world). Without the server's address (Svet.CFG.url, set once the server is up) none of it shows ---------------- */
  const SV = LPX && typeof Svet !== 'undefined' ? Svet : null;
  const svOk = () => !!SV && SV.avail();
  const svKey = (id) => { const k = recKey(id), I = lpTable().get(k); return I && (I.kind === 'tt' || I.kind === 'lap') ? k : null; };   // (a time trial's key or a circuit's lap)
  const svPolicy = () => (Lang.cur === 'en' ? 'privacy.html' : 'zasebnost.html') + '#svetovna-lestvica';
  const svAt = (at) => new Date(at).toLocaleTimeString(Lang.locale, { hour: '2-digit', minute: '2-digit' });
  const svName = (r) => r.ime == null ? tr('Voznik #{0}', r.oznaka || '?') : r.ime;
  let svDuh = null;   // Race ghost: { id (the track), name, t, g } the world driver's run downloaded, for this sitting only (svGhost)
  const svW = new Map();   // key -> { b, p, at } the menu's last look (the board and the player's place), read again after a minute
  if (SV) {
    SV.config({ on: (what) => { if (what === 'state' && screen === 'settings') svSet(); if (what === 'flush') svFlushed(); } });
    window.addEventListener('online', () => { if (SV.on()) SV.flush(); });
  }
  const svFlush = () => { if (SV && SV.on()) SV.flush(); };
  // a new best time trial (ttFinish) or a new best lap of a qualifying (finishQuali: alone on the circuit, the lap over at the line, so the
  // record's finish is the lap's end and its start the lap's time before): its fields, the record of its input (js/vnos.js) and its ghost into
  // the queue, then sent; race.sv the state for the results line ('q' waiting, 'ok', 'later', 'ime', 'drop'; null: not one for the world)
  function svSend(id, time, ghost, lap) {
    if (!svOk() || !SV.on() || typeof ghost !== 'string' || typeof Vnos === 'undefined') return;
    const R = Vnos.out(race), k = svKey(id), P = race.player, I = k && lpTable().get(k);
    if (!k || !R || !R.ok || R.kind !== (lap ? 'quali' : 'tt') || I.kind !== (lap ? 'lap' : 'tt') || R.fs == null || !(R.n >= R.fs)) return;
    const M = Core.MODELS[S.car], t = Math.round(time * 1000), s1 = R.fs, s0 = s1 - Math.round(t * 0.12);
    if (!(s0 >= 0)) return;
    const f = { kljuc: k, avto: M.id, nad: upgNorm(upgOf(M.id)), pomoc: S.assist | 0, t, zig: { igra: R.stamp.game, jedro: R.stamp.core }, eng: R.eng,
      vmes: lap ? [] : P.splits.slice(0, track.cpS.length).map(x => Math.round(x * 1000)), n: R.n, s0, s1, fs: s1 };
    let rj; try { rj = JSON.stringify(R); } catch (_) { return; }
    const rc = race; rc.sv = { k, st: 'q', at: 0, n: 0 };
    SV.add(f, rj, ghost).then(ok => { if (!ok) { rc.sv = null; return null; } return SV.flush(); }).then(out => {
      const e = Array.isArray(out) && out.find(x => x.k === k); if (!e || !rc.sv) return;
      rc.sv.st = e.r;
      if (e.r === 'ok') return SV.place(k).then(p => { if (p && p.j && !p.old && rc.sv) { rc.sv.at = p.j.mesto || 0; rc.sv.n = p.j.skupaj || 0; } });
    }).catch(() => { }).then(() => { if (race === rc && screen === 'results') svRes(); });
  }
  function svFlushed() { if (screen === 'results') svRes(); if (screen === 'settings') svSet(); }
  function svRes() {   // the results: the world's line (the run sent, waiting for the check; waiting for the network; not joined yet)
    const ln = $('res-svt'); if (!ln) return; ln.classList.add('off');
    if (!svOk() || !race || !track || school || (mp && mp.race) || race.chal || !(race.timeTrial || race.quali) || !svKey(track.def.id) || !race.sv && SV.state().on !== null) return;
    const V = race.sv, Q = V ? SV.queue().find(e => e.k === V.k) : null;
    let t;
    if (!V) t = tr('Svet: tvoji časi so lahko na svetovni lestvici (Nastavitve).');
    else if (V.st === 'ok') t = V.at ? tr('Svet: #{0} od {1} (čaka na preverjanje).', Lang.thou(V.at), Lang.thou(V.n)) : tr('Svet: čas je poslan (čaka na preverjanje).');
    else if (V.st === 'ime' || (Q && Q.why === 'ime')) t = tr('Svet: vpiši vzdevek za svetovno lestvico v Nastavitvah, potem čas odide.');
    else if (V.st === 'drop') t = tr('Svet: strežnik tega časa ni sprejel.');
    else if (V.st === 'later' && navigator.onLine === false) t = tr('Svet: ni povezave; čas odide, ko bo.');
    else if (V.st === 'later') t = tr('Svetovna lestvica trenutno ni na voljo; čas počaka in odide pozneje.');
    else t = tr('Svet: pošiljam čas …');
    ln.textContent = t; ln.classList.remove('off');
  }
  function svJoin(asked) {   // the consent (asked: the menu's World tab showed it), then the nickname the server keeps (the friends' one when it is not the default)
    if (!svOk()) { toast(tr('Svetovna lestvica trenutno ni na voljo.'), 3000); return false; }
    if (!asked && !confirm(tr('Tvoj vzdevek, časi in posnetki voženj gredo na naš strežnik v EU, na javno svetovno lestvico. Vpiši vzdevek, ne pravega imena. Izbris je v Nastavitvah. Pod 15 let vprašaj starše.'))) return false;
    SV.join();
    if (lpDefName(S.name) || !cleanName(S.name)) { toast(tr('Vpiši vzdevek za svetovno lestvico v Nastavitvah.'), 3200); onAction('to-settings'); const el = $('set-svet'); if (el) el.open = true; }
    else svNick(S.name);
    return true;
  }
  async function svNick(n) {
    const r = await SV.nick(n);
    if (r.ok) { toast(r.skrit ? tr('Vzdevek je shranjen, a skrit, dokler ga ne pregledamo.') : tr('Vzdevek na svetovni lestvici: {0}', r.ime), 3000); svFlush(); }
    else toast(r.why === 'mreza' || r.st >= 500 || r.st === 429 ? tr('Svetovna lestvica trenutno ni na voljo.') : tr('Ta vzdevek ni dovoljen.'), 3200);
    if (screen === 'settings') svSet();
    return r;
  }
  async function svErase() {
    if (!confirm(tr('Izbrišem tvoj vzdevek, čase in posnetke s svetovne lestvice? Tega ni mogoče razveljaviti.'))) return false;
    const ok = await SV.erase();
    toast(ok ? tr('Tvoji podatki so izbrisani s svetovne lestvice.') : tr('Svetovna lestvica trenutno ni na voljo.'), 3200);
    svW.clear(); if (screen === 'settings') svSet();
    return ok;
  }
  async function svReport(id, name) {
    if (!id || !confirm(tr('Prijavim vzdevek {0} kot žaljiv ali neprimeren?', name || '?'))) return false;
    const ok = await SV.report(id);
    toast(ok ? tr('Prijava je poslana. Hvala.') : tr('Svetovna lestvica trenutno ni na voljo.'), 3000);
    return ok;
  }
  // Race ghost: a driver's run of the world's top 100 (GET /v1/duh) as the friend's ghost of this run only (svDuh, not kept: a friend's shared
  // ghost stays), then the run started the way the key is driven (a time trial; a circuit: its flying laps, qualifying's when it is on)
  async function svGhost(k, id, name) {
    const I = k && lpTable().get(k), d = I && Core.TRACKS.find(x => x.id === I.id); if (!d || !id || !svOk()) return false;
    toast(tr('Nalagam duha …'), 1500);
    const o = await SV.ghost(k, id), g = o ? ghParse(o) : null;
    if (!g || g.lap !== (I.kind === 'lap')) { toast(tr('Duha tega voznika ni mogoče naložiti.'), 3000); return false; }
    if (screen !== 'board') return false;   // (the player went on meanwhile)
    svDuh = { id: d.id, name: cleanName(name) || tr('Voznik'), t: g.t, g };
    S.track = d.id; if (d.modes) S.mode = I.mode; save(); refreshSegs();
    toast(tr(g.lap ? 'Duh voznika {0} ({1}): dirkaj proti njemu na letečem krogu.' : 'Duh voznika {0} ({1}): dirkaj proti njemu v kronometru.', svDuh.name, fmt(g.t)), 4200);
    onAction('start');
    return true;
  }
  function svHide(k, id, name) {   // Hide driver: on this device only (the server keeps the row; Prijavi is for a bad nickname)
    if (!id || !confirm(tr('Skrijem voznika {0} na svetovni lestvici na tej napravi?', name || '?'))) return false;
    SV.hide(id, true); svBox(k); return true;
  }
  function svUnhide(k) { const H = SV.hidden(); for (const id of H) SV.hide(id, false); svBox(k); return H.length; }
  function svBox(k) {   // the Leaderboard's World box drawn again from what is kept (the menu's World too)
    const el = $('sv-box'), I = k && lpTable().get(k), d = I && Core.TRACKS.find(x => x.id === I.id), W = svW.get(k);
    if (el && d && el.dataset.k === k) el.innerHTML = svBoxIn(d, W ? W.b : SV.kept(k), W ? W.p : SV.keptPlace(k), false);
    if (menuOn && typeof Menu !== 'undefined') Menu.refresh();
  }
  function svSet() {   // Settings → Svetovna lestvica: joined or not, the nickname, the player's id, what waits, Izbriši moje podatke, Pravilnik o zasebnosti
    const box = $('set-svet'), b = $('svet-body'); if (!box || !b) return;
    box.classList.toggle('off', !svOk()); if (!svOk()) return;
    const T = SV.state(), n = SV.queue().length;
    b.innerHTML = '<div class="set-note">' + tr('Na svetovni lestvici so najboljši časi kronometrov in kvalifikacijskih krogov vseh igralcev. Brez pridružitve igra ničesar ne pošlje.') + '</div>' +
      '<div class="row"><span class="rlbl">' + tr('Sodelujem') + '</span><button class="btn mini" data-act="' + (T.on ? 'sv-leave' : 'sv-join') + '">' + tr(T.on ? 'Izstopi' : 'Pridruži se') + '</button></div>' +
      (T.on ? '<div class="row"><span class="rlbl">' + tr('Vzdevek') + '</span><input id="sv-nick" type="text" maxlength="16" autocomplete="off" value="' + esc(T.ime || (lpDefName(S.name) ? '' : S.name)) + '"><button class="btn mini" data-act="sv-nick">' + tr('Shrani') + '</button></div>' : '') +
      (T.id ? '<div class="set-note">' + tr('Id igralca: {0}', T.id) + (T.skrit ? ' · ' + tr('vzdevek je skrit do pregleda') : '') + '</div>' : '') +
      (n ? '<div class="set-note">' + tr('Časi, ki čakajo na pošiljanje: {0}', n) + '</div>' : '') +
      (T.ban ? '<div class="set-note">' + tr('Pošiljanje časov ti je onemogočeno.') + '</div>' : '') +
      '<div class="row">' + (T.id ? '<button class="btn mini" data-act="sv-erase">' + tr('Izbriši moje podatke na svetovni lestvici') + '</button>' : '') +
      '<a class="btn mini" href="' + svPolicy() + '" target="_blank" rel="noopener">' + tr('Pravilnik o zasebnosti') + '</a></div>';
  }
  // the Leaderboard's World of a track: the kept table at once, the server's when it comes (the box filled again where it still shows)
  function svBoardHTML(d) {
    if (!svOk()) return '';
    const k = svKey(d.id); if (!k) return '';
    setTimeout(() => { Promise.all([SV.board(k, 0, 100), SV.place(k)]).then(([b, p]) => { svW.set(k, { b, p, t: Date.now() }); const el = $('sv-box'); if (el && el.dataset.k === k) el.innerHTML = svBoxIn(d, b, p, false); }).catch(() => { }); }, 0);
    return '<div class="lp-box" id="sv-box" data-k="' + k + '">' + svBoxIn(d, SV.kept(k), SV.keptPlace(k), true) + '</div>';
  }
  // a row: Duh (Race ghost: the driver's run, while among the first 100), Skrij (Hide driver: on this device), Prijavi (the nickname reported);
  // the drivers hidden here are left out (their places stay as the server's), Pokaži skrite brings them back
  function svBoxIn(d, b, p, first) {
    const T = SV.state(), J = b && b.j, H = new Set(SV.hidden()), all = J && Array.isArray(J.vrstice) ? J.vrstice : [], rows = all.filter(r => !H.has(r.id)), nh = all.length - rows.length, k = svKey(d.id) || '';
    let h = '<p class="ltab-h">' + tr('Svet · {0}', esc(Lang.of(d, 'name'))) + condTxt(d) + '</p>';
    if (!J) h += '<p class="desc small">' + (first ? tr('Nalagam …') : tr('Svetovna lestvica trenutno ni na voljo.')) + '</p>';
    else if (!rows.length && !nh) h += '<p class="desc small">' + tr('Na tej lestvici še ni časov.') + '</p>';
    else {
      const first0 = all[0].ms, mine = rows.some(r => r.id === T.id), P = p && p.j, bt = (act, r, t) => '<button class="btn mini" data-act="' + act + '" data-k="' + esc(k) + '" data-id="' + esc(r.id) + '" data-nm="' + esc(svName(r)) + '">' + tr(t) + '</button>';
      h += '<table class="ltab lp sv"><thead><tr><th>#</th><th>' + tr('Voznik') + '</th><th>' + tr('Avto') + '</th><th>' + tr('Čas') + '</th><th>' + tr('Zaostanek') + '</th><th></th></tr></thead><tbody>' +
        rows.map(r => '<tr class="' + (r.id === T.id ? 'me' : '') + '"><td>' + r.mesto + '</td><td class="nm">' + esc(svName(r)) + '</td><td class="nm">' + esc(lpCar(r.avto) || '–') + '</td><td>' + (r.priblizno ? '≈' : '') + fmt(r.ms / 1000, true) + '</td><td>' + (r.mesto > 1 ? sgn((r.ms - first0) / 1000) : '') + '</td><td>' +
          (r.duh && r.id !== T.id ? bt('sv-ghost', r, 'Duh') : '') + (r.id !== T.id ? bt('sv-hide', r, 'Skrij') : '') + (r.id !== T.id && r.ime != null ? bt('sv-report', r, 'Prijavi') : '') + '</td></tr>').join('') +
        (!mine && P && P.mesto ? '<tr class="me"><td>' + P.mesto + '</td><td class="nm">' + esc(T.ime || S.name) + '</td><td></td><td>' + fmt(P.ms / 1000, true) + '</td><td>' + sgn((P.ms - first0) / 1000) + '</td><td></td></tr>' : '') + '</tbody></table>' +
        '<p class="desc small">' + tr('{0} voznikov na lestvici.', Lang.thou(J.skupaj || all.length)) + '</p>';
    }
    if (J && nh) h += '<div class="btns horiz gh-btns"><button class="btn mini" data-act="sv-unhide" data-k="' + esc(k) + '">' + tr('Pokaži skrite voznike ({0})', nh) + '</button></div>';
    if (J && b.old) h += '<p class="desc small">' + tr('Stanje ob {0}.', svAt(b.at)) + '</p>';
    if (!T.on) h += '<div class="btns horiz gh-btns"><button class="btn mini" data-act="sv-join">' + tr('Pridruži se') + '</button></div>';
    return h;
  }
  // the menu's World of a track in the way it is driven now (G.world): { on (joined), rows: [{ at, name, car, time, me }] (the top n), me: { at,
  // n } the player's place, n (all on it), old ('14.32': the table kept, the server not reached), na (not available, nothing kept), wait
  // (the first look, nothing kept yet) }; null without the world leaderboard. The server is asked once a minute a key, then Menu.refresh()
  function svWorld(d0, n) {
    if (!svOk() || !d0) return null;
    const d = pkRoadDef(d0), k = svKey(d.id); if (!k) return null;
    const T = SV.state(); let W = svW.get(k);
    if (!W || Date.now() - W.t > 60e3) {
      if (!W) { W = { b: SV.kept(k), p: SV.keptPlace(k), t: 0 }; svW.set(k, W); }
      if (!W.busy) { W.busy = true; Promise.all([SV.board(k, 0, 100), SV.place(k)]).then(([b, p]) => { svW.set(k, { b, p, t: Date.now() }); if (menuOn && typeof Menu !== 'undefined') Menu.refresh(); }).catch(() => { W.busy = false; }); }
    }
    const H = new Set(SV.hidden()), J = W.b && W.b.j, rows = J && Array.isArray(J.vrstice) ? J.vrstice.filter(r => !H.has(r.id)) : [], P = W.p && W.p.j;
    const me = P && P.mesto ? { at: P.mesto, n: P.skupaj || 0 } : null;
    return { on: T.on === true, asked: T.on !== null, wait: !J && !W.t, na: !J && !!W.t, old: J && W.b.old ? svAt(W.b.at) : '', n: J ? J.skupaj || rows.length : 0, me,
      rows: rows.slice(0, n || 5).map(r => ({ at: r.mesto, name: svName(r), car: lpCar(r.avto), time: (r.priblizno ? '≈' : '') + fmt(r.ms / 1000), me: !!T.id && r.id === T.id })) };
  }
  function lpListHTML() {   // the Leaderboard's Prijatelji: each friend (the nickname, the times, the last link), Odstrani
    const S0 = lpS(), nm = LPX.names(S0), ids = Object.keys(S0.friends).sort((a, b) => S0.friends[b].got - S0.friends[a].got);
    return '<p class="ltab-h">' + tr('Prijatelji na lestvici: {0} (največ {1})', ids.length, LPX.MAX_FRIENDS) + '</p>' + (ids.length
      ? '<table class="ltab lp"><thead><tr><th>' + tr('Voznik') + '</th><th>' + tr('Časi') + '</th><th>' + tr('Zadnja povezava') + '</th><th></th></tr></thead><tbody>' +
        ids.map(id => { const F = S0.friends[id]; return '<tr><td class="nm">' + esc(nm[id]) + '</td><td>' + Object.keys(F.t).length + '</td><td>' + (F.got ? new Date(F.got).toLocaleDateString(Lang.locale) : '–') + '</td><td><button class="btn mini" data-act="lp-del" data-id="' + id + '">' + tr('Odstrani') + '</button></td></tr>'; }).join('') + '</tbody></table>'
      : '<p class="desc small">' + tr('Na lestvici še ni prijateljev.') + '</p>') +
      '<div class="btns horiz gh-btns"><button class="btn mini" data-act="lp-back">' + tr('Nazaj na lestvico') + '</button></div>';
  }
  function lpDel(id) {   // a friend off the leaderboard (their next links bring nothing unless the player says so)
    const S0 = lpS(), F = id && S0.friends[id]; if (!F) return;
    if (!confirm(tr('Odstranim {0} z lestvice prijateljev? Časi izginejo; nova povezava od tega igralca jih prinese nazaj samo, če to potrdiš.', LPX.names(S0)[id]))) return;
    LPX.remove(S0, id); if (!LPX.save(S0)) toast(tr('Lestvice ni bilo mogoče shraniti (premalo prostora).'), 3200);
    buildBoardScreen();
  }
  async function lpSend() {   // the player's times as a link (with the friends' newest, as many as fit): the phone's share sheet, else the clipboard (the tests read window.__game.lpLink)
    if (!LPX) { toast(tr('Lestvica prijateljev v tem brskalniku ne deluje.'), 3600); return 'none'; }
    if (screen === 'lp' && !$('lp-nick-w').classList.contains('off')) {   // (the nickname first: the default one is no one's)
      const n = cleanName($('lp-nick').value);
      if (!n || lpDefName(n)) { toast(tr('Vpiši vzdevek, pod katerim te bodo videli prijatelji.'), 3000); $('lp-nick').focus(); return 'none'; }
      S.name = n; save(); for (const id of ['set-name', 'on-name']) { const el = $(id); if (el) el.value = n; }
    } else if (lpDefName(S.name)) { lpAsk('nick'); return 'ask'; }
    let pk = null; try { pk = await LPX.packet(S.name, lpMine(), Date.now()); } catch (_) { }
    let L = null; try { L = pk && await LPX.link(pk, LPX.forward(lpS())); } catch (_) { }
    const url = L ? (window.Ocena ? Ocena.naslov() : location.origin + location.pathname) + '#lestvica=' + L.z : null;
    window.__game.lpLink = url;
    if (screen === 'lp') lpDone();
    if (!url) { toast(tr('Povezave ni bilo mogoče pripraviti.'), 3200); return 'none'; }
    if (matchMedia('(pointer: coarse)').matches && navigator.share) { try { await navigator.share({ title: tr('Lestvica prijateljev · {0}', S.name), text: tr('Moji najboljši časi: odpri povezavo in pošlji svoje nazaj.'), url }); return 'share'; } catch (e) { if (e && e.name === 'AbortError') return 'abort'; } }
    try { await navigator.clipboard.writeText(url); toast(tr('Povezava s tvojimi časi je kopirana: pošlji jo prijateljem.'), 3400); return 'copy'; } catch (_) { }
    toast(tr('Povezave ni bilo mogoče kopirati.'), 3200); return 'none';
  }
  function lpAsk(kind, msg, more) {   // the leaderboard's own screen: a friend's link opened (kind 'link'), or the nickname before the first link ('nick')
    if (screen !== 'lp') lpRet = screen;
    $('lp-msg').textContent = msg || tr('Prijatelji te bodo na lestvici videli pod tem imenom. Vpiši vzdevek, ne pravega imena.');
    $('lp-more').textContent = more || ''; $('lp-more').classList.toggle('off', !more);
    $('lp-nick-w').classList.toggle('off', kind !== 'nick'); if (kind === 'nick') $('lp-nick').value = '';
    $('lp-go').textContent = tr(kind === 'nick' ? 'Pošlji' : 'Pošlji svoje');
    showScreen('lp');
    if (kind === 'nick') setTimeout(() => { try { $('lp-nick').focus(); } catch (_) { } }, 60);
  }
  function lpDone() {   // the leaderboard's screen closed: the track of the friend's newest time (a link opened), else back where it was opened from
    const r = lpRet && lpRet !== 'lp' ? lpRet : 'title', k = lpNext; lpRet = lpNext = null;
    if (k && r !== 'prvi') { lpGo(k); return; }   // (a new player's first start: Prvič na cesti first)
    if (r === 'board') buildBoardScreen();
    showScreen(r);
  }
  function lpGo(k) {   // the track step of a key's track and way, its Friends view (the old menus: the Leaderboard on it)
    const I = lpTable().get(k), d = I && Core.TRACKS.find(x => x.id === I.id); if (!d) { showScreen('title'); return; }
    S.track = d.id; if (Core.ways(d).length > 1 && Core.ways(d).indexOf(I.mode) >= 0) S.mode = I.mode; if (d.theme === 'pikes') S.pkRoad = d.id === 'pikesg' ? 'pikesg' : 'pikes';
    if (menuOn) { S.menuCam = 4; save(); refreshSegs(); showScreen('track'); return; }
    save(); refreshSegs(); boardId = d.id; lpList = false; buildBoardScreen(); showScreen('board');
  }
  async function lpOpen(z) {   // a friend's link: the times checked (each packet signed by its owner) and kept; what came, and the offer to send the player's back
    const now = Date.now(); let L = null; try { L = await LPX.readLink(z, now); } catch (_) { }
    if (!L) { toast(tr('Povezava do lestvice prijateljev ni veljavna.'), 3200); return null; }
    const S0 = lpS(), F = L.packets[0], mine = {}; let M = null; try { M = await LPX.me(false); } catch (_) { }
    for (const [k, e] of Object.entries(lpMine())) mine[k] = e[0];
    const unhide = S0.hidden.indexOf(F.id) >= 0 && !(M && M.id === F.id) && confirm(tr('{0}: časi so odstranjeni z lestvice prijateljev. Dodam čase iz te povezave nazaj?', F.name));
    const R = LPX.merge(S0, L.packets, { me: M && M.id, now, mine, bound: (k) => lpBound(k, false), unhide });
    const kept = LPX.save(S0);
    if (R.own) { toast(tr('To je tvoja povezava: pošlji jo prijateljem.'), 3400); return R; }
    if (R.from.hidden) { toast(tr('Povezava od {0} ni dodana: časi tega igralca so odstranjeni z lestvice.', R.from.name), 3600); return R; }
    if (!kept) { toast(tr('Lestvice ni bilo mogoče shraniti (premalo prostora).'), 3200); return R; }
    if (LPX.nothingNew(R)) { toast(tr('Nič novega od {0}.', R.from.name), 3000); return R; }
    const f = R.from, more = [], wet = S.weather === 'rain' || S.weather === 'storm', win = (id) => seaHere(Core.TRACKS.find(x => x.id === id)) === 'winter';
    if (f.renamed) more.push(tr('Nov vzdevek: {0}.', f.name));
    const nw = R.others.filter(o => o.isNew).map(o => o.name), up = R.others.filter(o => !o.isNew).map(o => o.name);   // (the friends' friends in the link)
    if (nw.length) more.push(tr('Novi prijatelji tudi: {0}.', nw.join(', ')));
    if (up.length) more.push(tr('Novi časi tudi od: {0}.', up.join(', ')));
    if (R.evicted.length) more.push(tr('Na lestvici je prostora za {0} prijateljev: odstranjeni so časi od {1}.', LPX.MAX_FRIENDS, R.evicted.join(', ')));
    if (R.impossible) more.push(tr('Nemogoči časi (hitrejši, kot gre proga) so izpuščeni: {0}.', R.impossible));
    if (L.bad) more.push(tr('Pokvarjeni deli povezave so izpuščeni: {0}.', L.bad));
    // the track to show after it: the newest new time in the player's physics, weather and season, else the newest of all
    // (of the keys this game has: an older game's link can hold a winter time of a track without winter)
    const keys = R.keys.filter(k => lpTable().has(k));
    lpNext = keys.find(k => { const I = lpTable().get(k); return I && I.phys === physOf() && I.wet === (I.kind === 'tt' && wet) && I.win === (I.kind === 'tt' && win(I.id)); }) || (keys.includes(R.last) ? R.last : keys[0]) || null;
    lpAsk('link', tr(f.isNew ? 'Nov prijatelj na lestvici: {0}.' : 'Novi časi od: {0}.', f.name) + ' ' + tr('Časov: {0}, boljših od tvojih: {1}.', f.n, f.better) + ' ' + tr('Pošlješ svoje nazaj?'), more.join(' '));
    return R;
  }
  async function lpHash() {   // the game opened with a friend's leaderboard link, or the link opened later in the game's own tab (hashchange: an installed game's window)
    const m = /[#&]lestvica=([\w-]+)/.exec(location.hash); if (!m) return;
    try { history.replaceState(null, '', location.pathname + location.search); } catch (_) { }
    if (!LPX) { toast(tr('Lestvica prijateljev v tem brskalniku ne deluje.'), 3600); return; }
    if (screen === 'none' || screen === 'pause') { lpZ = m[1]; return; }   // (in a race, its pause or a replay: opened at the menus after it, showScreen)
    return lpOpen(m[1]);
  }

  /* ---------------- qualifying (Kvalifikacije) ---------------- */
  // Before a race on a circuit (setting S.quali; not online, not a time trial) the player drives one flying lap alone: a standing start on
  // the straight before the line (Track.qualiBack), the lap timed from the line to the line. Each rival drives the same lap alone in a race
  // of its own with the seed, weather, difficulty and physics of the race to come (Race opts aiOrder [k], qualiBack), simulated a little
  // between the frames while the player drives (about the work of their race; the rest when the player is back at the line). The times
  // make the grid: the fastest on pole, the rivals in the order of their times (Race opts playerGrid, aiOrder). "Preskoči kvalifikacije"
  // (pause menu) goes straight to the race: the usual grid, the player at the back of it (PLAYER_GRID).
  let qual = null;   // { id, cr (a championship round, or -1), seed, rain, nAI, back, diff, phys, sims: { k, r, t, times }, lap, lapShown, newRec, wait, res: { grid, order, rows } }
  const qualiOn = (d) => !!S.quali && !isTT(d) && !d.open && !(mp && mp.race) && !/^(elim|lov|endless|drag|traffic)$/.test(modeSet(d));   // (Zabava: no lap to fly before the elimination race either, nor before the endless drive)   // (a race up an open road, Vršič: no lap to fly, straight to the grid)
  function startRace() { qual = null; pkF.fresh = true; newRace(qualiOn(track.def) && !nv ? 'quali' : undefined); }   // the menus' Start: a new qualifying first, when it is on
  // a very big field (more than Q_BIG rivals, Nürburg's hundred): the rivals' laps worked out at Q_DT (a quarter of the work), in shorter turns
  // between the frames (the time looked at more often: a phone's frame keeps its budget); a lap at 30 Hz is Q_K slower than at the full rate,
  // so their times (and sectors) less that, to compare with the player's lap
  const Q_BIG = 30, Q_DT = 1 / 30, Q_K = 1.0026;   // (Q_K: Nürburg, 8 of 99 rivals: +0.17..0.34 %)
  function qsimStep(Q, ms) {   // the rivals' laps, for about ms milliseconds; true when all are done
    if (Q.phys !== physOf()) { Q.phys = physOf(); Q.sims = null; }   // (the physics changed in the pause menu: their laps again with it)
    const G = Q.sims || (Q.sims = { k: 0, r: null, t: 0, times: [] }), cap = track.len / 8 + 120, t0 = performance.now(), big = Q.nAI > Q_BIG, h = big ? Q_DT : STEP, nT = big ? 30 : 240, kT = big ? 1 / Q_K : 1;
    while (G.k < Q.nAI) {
      if (!G.r) { G.r = new Core.Race(track, { numAI: Q.nAI, aiOrder: [G.k], noPlayer: true, playerModel: Q.pm, fieldModel: Q.fm || undefined, laps: 1, qualiBack: Q.back, difficulty: Q.diff, repro: !!repro, phys: Q.phys, teza: S.teza, rain: Q.rain, seed: Q.seed, damage: 0 }); G.r.start(); G.t = 0; }   // (playerModel, fieldModel: the rivals in the race's cars, its field or one-make class; a championship's: the field of its car)
      const c = G.r.cars[0];
      for (let n = 0; n < nT && !c.finished && G.t < cap; n++) { G.r.step(h); G.t += h; }
      if (c.finished || G.t >= cap) { const sc = !c.finished ? null : c.sec ? c.sec.best.slice() : c.secPB ? c.secPB.slice() : null; if (sc && big) for (let j = 0; j < sc.length; j++) sc[j] *= kT;
        G.times[G.k] = { k: G.k, name: c.name, car: c.m.name, color: c.color, time: c.finished && c.lapTimes[0] > 0 ? c.lapTimes[0] * kT : Infinity, sec: sc }; G.k++; G.r = null; }   // (a lap never finished: last)
      if (performance.now() - t0 > ms) break;
    }
    return G.k >= Q.nAI;
  }
  function qualiShow() {   // all the laps are in: the grid, and the qualifying results on the results screen
    const Q = qual; Q.wait = false;
    const me = { me: true, name: tr('Ti'), car: race.player.m.name, color: PLAYER_COLORS[colNow()], time: Q.lap };
    const rows = Q.sims.times.slice(0, Q.nAI).concat([me]).sort((a, b) => a.time - b.time), g = rows.indexOf(me) + 1, best = rows[0].time;
    Q.res = { grid: g, order: rows.filter(r => !r.me).map(r => r.k), rows };
    $('res-head').classList.remove('tt'); $('res-tt').classList.add('off');
    $('res-table').querySelector('thead').innerHTML = '<tr><th>#</th><th>' + tr('Voznik') + '</th><th>' + tr('Avto') + '</th><th>' + tr('Čas') + '</th><th>' + tr('Zaostanek') + '</th></tr>';
    $('res-pos').textContent = Lang.ord(g);
    $('res-title').textContent = tr(g === 1 ? 'Najboljši štartni položaj!' : 'Kvalifikacije');
    $('res-sub').textContent = tr('Tvoj krog {0}', fmt(Q.lap, true)) + (Q.newRec ? tr(' (nov rekord proge)') : '') + tr('. Na štartu boš {0} od {1}.', Lang.ord(g), rows.length) + (race.champ ? tr(' {0}, dirka {1}/{2}.', Lang.of(champDef(), 'name'), race.champ.round + 1, race.champ.n) : '');
    $('res-table').querySelector('tbody').innerHTML = rows.map((r, i) => '<tr class="' + (r.me ? 'me' : '') + '"><td>' + (i + 1) + '</td><td><span class="dot" style="background:' + hexCss(r.color) + '"></span>' + esc(r.name) + '</td><td>' + esc(r.car) + '</td><td>' +
      (isFinite(r.time) ? fmt(r.time, true) : '–') + '</td><td>' + (i && isFinite(r.time) ? '+' + fmt(r.time - best, true) : '') + '</td></tr>').join('');
    $('res-restart').dataset.act = 'quali-go'; $('res-restart').textContent = tr('Na štart');
    if (g === 1 && !Q.paid) { Q.paid = true; st.poles++; achGet('pole'); stSave(); $('res-sub').textContent += careerPay(Core.CAREER.pole, 'Za prvo štartno mesto'); }   // (once per qualifying)
    Comm.say(g === 1 ? 'pole' : 'qualiGrid', { grid: Comm.ordinal(g) }, 4);
    ZB.resEnd('quali');   // (Zabava: the coach)
    if (window.Ocena) Ocena.morda(Q.newRec && Q.hadRec ? 'rekord' : null);   // (the store's review, I19: the app only)
    showScreen('results');
  }
  function finishQuali() {   // back at the line: the lap (a lap record too), then the grid as soon as the rivals' laps are all in (frame())
    const Q = qual, R0 = rec(track.def.id); secSave();
    Q.lap = race.player.lapTimes[0] > 0 ? race.player.lapTimes[0] : Infinity;
    Q.hadRec = !!R0.bestLap;   // (Ocena, js/ocena.js)
    Q.newRec = Q.lap < Infinity && (!R0.bestLap || Q.lap < R0.bestLap); if (Q.newRec) { R0.bestLap = Q.lap; saveRecords(); }
    const L = race.svLap; if (Q.newRec && L && Math.abs(L.t - Q.lap) < 1e-6) try { svSend(track.def.id, Q.lap, L.j, true); } catch (_) { }   // (the world leaderboard: a new best lap with its ghost)
    Q.wait = true;
    if (qsimStep(Q, 30)) qualiShow(); else showMsg(tr('ČASI TEKMECEV …'), 'gold', 60);
  }

  /* ---------------- race lifecycle ---------------- */
  // mode 'quali': the qualifying lap (a new qualifying, or its lap again: the rivals' laps already driven stay); else a race, on the grid
  // qualifying gave on this track (also when it is driven again), or on the usual one
  // the camera before the start (Render.startCamGo; the user, 13. 12. 2026): after Dirka! no intro (nor the jets' shot over the grid), the
  // three amber start lights on at once (#h-lights.cd3, the gantry's lamps amber too), one out every SC_STEP s, the green light after the
  // last; the camera far and high behind the car closing in on it ever slower until it is the chase view at the green light. Not online
  // (both phones keep the host's 1.3 s and the five lights), not in a time trial, qualifying or the school, nor in the run from the police;
  // from a flying start (an open road, e.g. the default Chapman's Peak, or a big field on a circuit) without the lights, the field rolling (scFly). Tests: off (tdgp-nostartcam, tests/browser/lib.mjs: the 1.3 s intro and the five lights as before) unless
  // they ask (window.__game.startCamForce(1))
  const SC_STEP = 1.0, SC_N = 3;
  let scV = 0, scForce = 0, scFly = 0;   // (scFly: from a flying start, an open road or a big field on a circuit: no lights, the race under way, the same 3 s)
  function startCamPick(ok) {
    scV = 0; scFly = 0; Render.startCamStop();
    let off = false; try { off = localStorage.getItem('tdgp-nostartcam') === '1'; } catch (_) { }
    if (!ok || (off && !scForce)) return;
    scV = 1; introLen = 0; Render.startCamGo(SC_STEP * SC_N);
  }
  function startCamEnd() { scFly = 0; if (scV) { scV = 0; Render.startCamStop(); } }
  function newRace(mode) {
    { const p = prometLoad(track.def); if (p) { p.then(() => newRace(mode)); return; } }   // (the region's traffic vehicles first; ensureTrack has them by now as a rule)
    mkFlush();   // (the run before it, left before its finish (Ponovi): its tyre marks kept)
    Napake.pusti();   // (the race before, if any: kept among Zadnji posnetki when over the finish, js/napake.js)
    if (typeof Najboljse !== 'undefined') Najboljse.pusti();   // (a time trial over the finish: among Najboljše vožnje when valid, js/najboljse.js)
    if (repro) repro.R = Core.rng((repro.seed * 2731 + 19) >>> 0);   // (the test mode: this race's draws from its seed, from the start)
    const ch = mode === 'chal' && chal && chal.track === track.def.id && !(mp && mp.race) ? chal : null;   // a friend's challenge: alone, with the friend's car and conditions
    const md0 = mp && mp.race ? 'race' : modeSet(track.def), md = md0 === 'tt' && lapTT(track.def) && (champRun || MS.cur || inCareer() || school || nv || (mode === 'chal' && !(ch && ch.laps)) || mode === 'quali') ? 'race' : md0;   // (a circuit's time trial: a quick run of its own only, or a friend's challenge of one (ch.laps); a championship, the career, a mission, a flying lap's challenge: its race as ever)
    const on = mp && mp.race, tt = !on && (track.def.modes || lapTT(track.def) ? md === 'tt' : !!track.def.timeTrial), M = ch ? modelById(ch.car) : nv ? modelById('medved') : Core.MODELS[S.car];   // (online: always the race; NEW VERSION · TEST 1: the new map starts in the MEDVED 4x4)
    const duel = md === 'traffic', chase = md === 'police';
    const cd = !on && champRun ? champDef() : null, cr = cd && !champDone() && cd.tracks[champ.rounds.length] === track.def.id ? champ.rounds.length : -1;   // a championship round (its index), or -1
    const pick = !on && !ch && !duel && !chase && cr < 0 && !MS.cur ? quickRivals(rivSet(track.def)) : -1;   // (the rivals chosen in the menu, Opponents, or for the visit the quick entry's tekmeci: a race of its own, not online, a challenge, a championship round or a mission)
    const flyGo = !on && !tt && !duel && !chase && !ch && mode !== 'quali' && (!!track.def.open || (!!track.def.flyStart && cr < 0) || pick > NUM_AI);   // a race up an open road, the Nordschleife's Circuit race (def.flyStart; a championship round there, and its race after qualifying (Q, below): the lights, from the grid): the flying start (the column, the autopilot up to the start line, FLY_T s); online the lights as ever   // (Vršič's open road: the duel with one rival in the traffic, the run from the police)
    // (pick > NUM_AI: a field the player chose bigger than the game's own 22 cars, the menu's Opponents: flying on a circuit too, as the
    // Nordschleife's 100; a standing start of a big field piled up in its first corners, the knocks between cars, js/core.js KV, and stood there.
    // After qualifying the lights, as the Nordschleife's: the column would put the player at its back)
    if (cr < 0) champRun = false;
    const FM = cr >= 0 ? champField() : null;   // (a championship round: the rivals in the field of the car it was started with)
    const quali = mode === 'quali' && qualiOn(track.def), nAI = tt || chase ? 0 : duel ? 1 : cr >= 0 ? (cd.pot ? Math.min(champN(), track.def.raceRivals || track.def.rivals || CH_AI, rivMax(track.def)) : champN()) : pick >= 0 ? pick : track.def.raceRivals || track.def.rivals || NUM_AI;   // (a championship round: its own 19 in every round; the Nordschleife's race its 99)
    const kWxR = cr >= 0 && cd.krog && !wxNext && Array.isArray(champ.wx) && champ.wx[cr] ? { rain: champ.wx[cr] === 'dez' ? 1 : 0, wx: null, storm: false } : null;   // (CIRCUIT: the round's weather fixed at the cup's start, Kariera.vreme)
    if (quali && !(qual && qual.id === track.def.id && qual.cr === cr && !qual.res)) { const W = kWxR || weatherOf(track.def); qual = { id: track.def.id, cr, seed: repro ? repro.seed : (Math.random() * 1e6) | 0, rain: W.rain, wx: W.wx, storm: !!W.storm, nAI: Core.fieldSize(fieldFor(M, FM), nAI), pm: M, fm: FM, back: track.qualiBack(), diff: cr >= 0 ? chDiff() : S.difficulty, phys: physOf(), sims: null, lap: 0, res: null }; }   // (as many rivals as the race will have: a big vehicle's field is smaller)
    const Q = !quali && !on && !tt && qual && qual.res && qual.id === track.def.id && qual.cr === cr ? qual : null;   // the race after qualifying
    if (!quali && !Q) qual = null;
    if (quali) { qual.lapShown = false; qual.wait = false; }
    const W = ch ? { rain: ch.cond.rain, wx: null, storm: false } : quali || Q ? { rain: qual.rain, wx: qual.wx, storm: qual.storm } : kWxR || weatherOf(track.def);   // (qualifying: the weather at the start of the race to come, no change during the lap)
    wxWet = null;   // (the start of a changing day, rolled in the menu, is for this start only: not left over, unused by a challenge, the race after qualifying or another weather, for a later start)
    const solo = tt || quali || !!ch, lapRun = !!ch && !tt;   // (alone: a time trial, qualifying, a challenge: its time trial or a circuit's flying lap)
    const vnosOk = typeof Vnos !== 'undefined' && solo && !on && !school && !nv && !MS.cur && !(prvi && prvi.race);   // (Svetovna lestvica: a run alone is repeatable and its input recorded, js/vnos.js)
    const mine = { playerModel: M, fieldModel: FM || undefined, playerUpg: Object.assign({}, ch ? ch.cond.upg : upgOf(M.id)), playerSetup: Object.assign({}, ch ? ch.cond.setup : setupOf(track.def.id)), playerColor: ch ? ch.color : PLAYER_COLORS[colNow()], playerDeli: ch ? undefined : ucinkiOf(M.id), playerLook: lookOf(M.id) || undefined, playerVidez: videzOf(M.id), playerNum: carNum(), playerSlide: physOf() === 'nova' && S.slide === 1, teza: on || ch ? 0 : S.teza, seed: quali || Q ? qual.seed : repro ? repro.seed : (Math.random() * 1e6) | 0, difficulty: cr >= 0 ? chDiff() : depoNow() ? kDepo.diff : S.difficulty, assist: S.assist, repro: (!!repro || vnosOk) && !on };
    Core.setCrash(xPhys(on));   // (Razbijanje · nov način: its physics off in an online race)
    Core.setTest(testOf(!!on));   // (Preizkus: tekmeci in trki: off online too)
    const zctx = { md, on: !!on, tt, quali, chal: !!ch, cr, school: !!school, nv: !!nv, mis: !!MS.cur, career: inCareer(), prvi: !!(prvi && prvi.race), track, nAI, pm: M };   // (Zabava: what this race is, for its novelties)
    if (on) {   // online: the players on the grid in the host's order (in turn from race to race), no AI; the host's physics and damage for all
      const nums = netNums(on), rs = on.roster;
      race = new Core.Race(track, Object.assign(mine, { numAI: 0, playerGrid: on.grid.indexOf(mp.me) + 1, laps: on.laps, damage: on.damage, phys: on.phys, rain: on.rain, playerNum: nums[mp.me], slip: on.slip === 2 ? 2 : on.slip !== 0, faults: !!on.faults,
        netTf: !!on.tf, seed: on.tf ? on.seed || 7 : undefined, playerPolice: !!on.tf && on.pol === mp.me,   // (beg s prijatelji: the traffic from the host's seed, the patrol car)
        remote: on.grid.filter(id => id !== mp.me).map(id => { const F = rs.find(p => p.id === id) || { name: tr('Prijatelj'), car: M.id, color: 0 };
          return { id, model: modelById(F.car), color: PLAYER_COLORS[F.color] || PLAYER_COLORS[0], num: nums[id], name: F.name, grid: on.grid.indexOf(id) + 1, police: !!on.tf && on.pol === id, look: Core.lookRead(F.look) || undefined }; }) }));
    } else if (SO.cur) {   // Šola vožnje · vožnja skozi šolo (js/sola.js): alone, the school's car, dry, one run to the town's end (the hidden track 'sola')
      race = new Core.Race(track, Object.assign(schoolOpts({ id: 'sola' }), { laps: 1, fuel: false, tyres: false, flags: false, chars: false, radio: false }, SO.opts()));
      race.sola = true;
    } else if (school) {   // the driving school: alone, the lesson's car, dry; the braking lesson from the start of the straight
      school = { L: school.L, ph: physOf(), on: 0, all: 0, D: { pts: 0, chain: 0, calm: 0, best: 0, lost: 0 } };
      race = new Core.Race(track, schoolOpts(school.L));
      if (school.L.id === 'k') { ksPlace(race.player, track, KS[school.L.k]); ksInit(school, track); } else if (school.L.id === 'brake') placeAt(race.player, track, BRAKE_S0); else if (school.L.id === 'drift') placeAt(race.player, track, DRIFT_S0);   // (the drift: before Štajerska's turn 4)
    } else if (nv) {   // NEW VERSION · TEST 1: alone, no laps to count (free driving), dry
      race = new Core.Race(track, Object.assign(mine, { numAI: 0, playerGrid: 1, laps: 999, fuel: false, damage: +S.damage, phys: physOf(), rain: 0, weather: null, tyres: false, compounds: false, flags: false, chars: false, slip: false, faults: false, radio: false, launch: false }));   // (no lights: no start reaction)
      race.nv = true;
    } else race = new Core.Race(track, Object.assign(mine, {   // time trial: alone on the start line, one run to the finish; qualifying: alone, one flying lap
      numAI: solo ? 0 : nAI, numSet: !solo && pick >= 0 || undefined, playerGrid: solo || chase ? 1 : duel ? 2 : Q ? Q.res.grid : PLAYER_GRID, aiOrder: Q ? Q.res.order : undefined, qualiBack: quali ? qual.back : lapRun ? track.qualiBack() : 0,
      laps: ch && ch.laps ? ch.laps : solo && !(tt && lapTT(track.def)) ? 1 : cr >= 0 && cd.krogi && cd.krogi[cd.krog ? cr : track.def.id] ? cd.krogi[cd.krog ? cr : track.def.id] : cr >= 0 && cd.laps ? cd.laps : lapsOf(track.def),   // (a circuit's time trial: the quick race's laps; the career's stages: Kariera KROGI, by the track; CIRCUIT, OPEN ROADS: by the round)
      fuel: !solo && (!!S.fuel || (cr >= 0 && !!cd.krog && !!track.def.pit)), fuelTank: cr >= 0 && cd.krog ? 0.6 : undefined, fuelDnf: cr >= 0 && !!cd.krog,   // (CIRCUIT: a tank for 60 % of the race, one stop a must, dry = out)
      aiLevel: cr >= 0 && cd.krog && typeof Kariera !== 'undefined' && Kariera.krogAI ? Kariera.krogAI(cd.id, champ.diff) : undefined, damage: +S.damage, phys: physOf(), rain: W.rain, weather: quali || ch ? null : W.wx, tyres: !tt && !!track.def.pit, compounds: true, playerCmp: S.cmp, playerName: S.name, strat: !solo && LEN_K[S.length] > 1, flags: !solo, winter: (ch ? ch.cond.season : S.season) === 'winter', champ: cr >= 0, tt,   // (strat: a long or an endurance race, the rivals' strategies and the wear by the race's length, Core STRAT)
      traffic: duel, police: chase, flying: flyGo && !Q ? FLY_T : 0, chars: !solo, slip: !solo && (+S.slip === 2 ? 2 : !!S.slip), faults: !solo && !!S.faults, radio: !solo && !school && !!S.radio, rival: !solo && inCareer() && career.rival ? career.rival.k : undefined,
      tyreRule: TYRE_RULE, tyreCold: TYRE_COLD, wheelRule: solo || chase || !+S.wheelOver ? undefined : WHEEL_RULE,   // (a race only: not a time trial, qualifying, a challenge or the run from the police, whose records an ended run must not touch; Nastavitve »Odpadlo kolo: Dirka teče naprej«: no race has it)
      voznja: solo || chase || duel ? undefined : voznjaOf(track.def)   // (the rivals on the player's driving: a race with rivals)
    }, misOpts(), prviOpts(), ZB.opts(zctx)));   // (a special mission: its own race, js/missions.js; Prvič na cesti: the first race; Zabava: a novelty's mode, js/zabava.js)
    if (typeof Vnos !== 'undefined') Vnos.made(Core, race, { kind: tt ? 'tt' : quali ? 'quali' : ch ? 'chal' : 'race' });   // (a repeatable race: its input recorded from here, js/vnos.js)
    if (race.player) race.player.pitCmp = S.pitCmp;
    skodaVozi(M, !!(on || school || ch));   // (outside the career: its last race's dents and dirt, the look alone)
    careerCond(M, !!(on || school || ch));   // (the career: the car's wear from its last races, till the garage's service)
    MS.made(race);   // (a special mission: its own cars, before they are drawn)
    SO.made(race);   // (Šola vožnje: the hidden track's hooks, track.free/wall2/surf2/ground2/bank2, js/sola.js)
    ZB.made(race, zctx);
    if (track.def.mist) race.opts.mist = !race.rain && !W.wx && !quali && (S.tod === 'dawn' || ((S.weather === 'random' || S.weather === 'change') && grand() < track.def.mist));   // Big Sur: the marine layer (Render: dyn.bsMist), every morning and on some dry runs
    $('pit-row').classList.toggle('off', !(race.player && race.player.ty && race.player.ty.c));   // (the slicks for a stop: a race with tyres)
    race.rivK = pick >= 0 ? rivShare(track.def, pick) : 1;   // (the career's prize for a field picked in the menu)
    race.champ = cr >= 0 ? { round: cr, n: cd.tracks.length, done: false } : null;
    race.quali = quali || lapRun; race.storm = !on && !school && !!W.storm;   // (the driving school: always dry; a challenge's lap: as qualifying's, from the line)
    race.chal = ch ? Object.assign({}, ch, { mine: null }) : null;   // (mine: the player's run, for the reply)
    Render.setStorm(race.storm);
    race.endu = !on && !solo && !school && !track.def.open && S.length === 'endurance';   // an endurance race: from the afternoon into the night (enduStep)
    Render.setLine(lineWant());   // (the racing line helper: the setting, or the school's lesson of it)
    Render.setMarks(school && school.L.id === 'k' ? ksMarks(KS[school.L.k]) : school && school.L.id === 'brake' ? [150, 100, 50].map(m => ({ s: BRAKE_S0 + BRAKE_RUN - m, kind: 'board', label: String(m) })).concat([{ s: BRAKE_S0 + BRAKE_RUN, kind: 'stop', label: 'STOP' }]) : null);
    Input.setOptions({ autoGas: !!S.autoGas && !(school && (school.L.id === 'start' || school.L.id === 'k')) });   // (the start lesson: the throttle is the player's own, the reaction counts)
    $('hud').classList.toggle('school', !!school); $('res-school').classList.add('off'); $('res-replay').classList.remove('off');
    if (race.endu) { Render.setTodK(0); enduK = 0; } else Render.setAtmos({ season: ch ? ch.cond.season : S.season, tod: ch ? ch.cond.tod : S.tod }, true);   // (a challenge: its season and time of day)
    fuelTold = { low: false, out: false }; boxW = { lap: -1, due: false, key: '' }; $('h-box').className = ''; aip = { was: new Set(), q: null, last: -Infinity, log: [] }; psw = { n: 0, q: null, log: [] }; pfg = { hb: -1, out: -1, c: null, t0: 0, g: 0, lead: false, e: null, key: '', log: [] }; pout = { c: null, t0: 0, g: 0, e: null, seen: new Set(), log: [] }; pxs = { hb: -1, log: [] }; $('h-fight').className = ''; $('hud').classList.remove('fight'); fltKey = ''; $('h-flt').className = ''; $('h-flt').innerHTML = ''; teamRadioReset();
    Render.attachRace(race);
    Render.resetCam();
    adaptBreak();   // (before the shaders are made: a change of the shadows makes them all anew)
    Render.precompile(true, race.endu);   // (an endurance race: also the night's lights, js/render.js nightRehearsal) (the cars' shaders and every picture on the GPU now, before the intro: not in the first frames after the green light, docs/zatikanje-start.md)
    bg = 'race'; phase = 'intro'; phaseT = 0; lightsOn = 0; lastBeepLight = 0; paused = false; acc = 0; toastHeld = null;
    introLen = 1.3; endPodium();
    { const air = Render.world && Render.world.air, ok = !on && !tt && !quali && !school;   // the Styria circuit: first the jets over the grid, filmed from the grid (not online, not in a time trial or qualifying)
      startCamPick(ok && !race.timeTrial && !race.pol && !race.nv && race.zbMode !== 'drag');   // (or the camera before the start; from a flying start too, without the lights: scFly)
      if (air && ok && !scV && !race.opts.flying && !race.pol && !race.nv) { air.go = true; introLen += JET_SHOT; air.shot.crowd = true; Render.setShot(air.shot); $('hud').classList.add('shot'); } }   // (crowd: a big field's rivals past the nearest ten as their far mesh in this shot too, render.js crowdCut)
      // (no jets where the race leaves the intro at once, without the lights (updatePhase): a flying start (the endless drive on Bathurst, a
      // big field on a circuit), the run from the police, NEW VERSION. Only the lights end the jets' shot (shotOff): the camera stayed on the
      // grid with the HUD hidden while the car drove off)
      pkFlyStart(!on && tt && !quali && !ch);   // (Pikes Peak, Katu-Jaryk, Kotor: the course flyover first, not in a challenge)
    lastLapCount = 0; lastLapQ = false; prevGear = 1; prevAir = 0; jmp = { air: false, x: 0, z: 0, s: 0, best: 0, rec: 0, n: 0 }; msgT = 0; splitT = 0; pitHint = false; pitFree(null, false); Input.buzzOff(); fly.on = false; fly.n = 0; flyHUD(0); drsN = 0; secN = 0; towOn = false; wxSeen = race.wst ? race.wst.ev : 0; dryHint = false; tyreKey = '-'; fcKey = '-'; flSeen = flPSeen = 0; flKey = '-'; flTold = {}; rap.on = false; rap.st = ''; rap.k = 0;
    wreckKey = '-'; retireT = 0; hudWl = 0; hudFix = race.player && race.player.wreck ? race.player.wreck.fix : 0; hudWheelTold = false;
    $('h-msg').className = ''; $('h-split').className = ''; $('h-split').textContent = ''; $('h-note').className = ''; lastNote = ''; noteForce = null; track.hudSigns(); $('h-react').className = ''; reactT = 0; reactOn = 0; $('h-rx').className = ''; rxT = 0;   // (the corner signs: built during the intro)
    $('h-lights').className = ''; setLights(0, false);
    if (scV && !race.opts.flying) $('h-lights').classList.add('cd3');   // (the camera before the start: three amber lights going out)
    $('h-tot').textContent = quali || race.pol ? '' : '/' + race.cars.length; $('hud').classList.toggle('f3', !quali && !race.pol && race.cars.length >= 100);   // (f3: three digits, the place smaller: style.css)
    $('h-rlbl').textContent = tr(race.pol ? 'POLICIJA' : 'MESTO');   // (the run from the police: how many patrol cars are after the player, the label says so)
    $('hud').classList.toggle('drs', !!race.drsLast); $('h-drs').className = '';   // (a circuit with DRS zones)
    $('hud').classList.toggle('sec', !!race.secBest);   // (a circuit with TV sectors)
    $('hud').classList.toggle('tt', race.timeTrial); $('hud').classList.toggle('up', track.open && !race.timeTrial); $('pause-restart').textContent = restartTxt();
    $('hud').classList.toggle('pol', !!race.pol); $('hud').classList.toggle('duel', !!race.tf && !race.pol && !on && !race.en);   // (the open road: the police's panel, the rival's gap)
    tfSeen = race.tf ? race.tf.ev : 0; polSeen = race.pol ? race.pol.ev : 0; tfHits = { ped: 0, bike: 0 }; Sfx.siren(0, 0); rdOn = !!race.pol && rdKnows(track.def); radioReset(); polRun = { why: '', docs: false, park: false };
    if (mm.img && mm.open && mm.pol !== !!race.pol) mm.img = null;   // (the open road's map: the building at the top in the run from the police, else the finish)
    $('pause-skip').classList.toggle('off', !quali);
    $('pause-restart').classList.toggle('off', !!on);   // (online: no restart for one)
    stRun = { drift: 0, lapWall: false, lapAP: false, wall: false, car: false, laps: 0, pole: !!(Q && Q.res.grid === 1), done: false }; achNew = [];
    cpSeen = race.player.cpEv; ttRes = null; cornerSeen = -1; cornerShow = false; placeInit(); codrvInit(); twStart(); ghStart(); mkStart(); secReset(); recStart(); $('res-hl').classList.add('off'); hlvClear(); replay = null; cdOff(); $('replay-ui').classList.add('off'); $('replay-ui').classList.remove('auto'); $('h-ttsp').className = '';
    hxStart();   // (time trial: turn counter, live difference to the best run, height profile)
    pkStart();   // (Pikes Peak: the class, its splits)
    Input.reset();
    showScreen('none');
    Sfx.resume(); Sfx.setRunning(true);
    Comm.stop(); commReset(); Comm.setRadioMode(rdOn);   // (the run from the police on Vršič: only the police radio speaks)
    const wetTxt = race.rain ? tr(' · DEŽ') : '';
    if (race.timeTrial) { Comm.say(ownLine(track.def, ttLine(track.def, 'intro')), { track: EN_NAME[track.def.id] || track.def.name, cps: track.cpS.length }, 2); showMsg(tr(lapTT(track.def) ? 'KRONOMETER!' : isRally(track.def) ? 'POLNI PLIN!' : isDesc(track.def) ? 'SPUST V DOLINO!' : 'VZPON NA VRH!') + wetTxt, 'gold', race.rain ? 1.8 : 1.2); }
    else if (quali) { Comm.say('qualiIntro', { track: EN_NAME[track.def.id] || track.def.name }, 2); showMsg((race.champ ? tr('DIRKA {0}/{1} · ', race.champ.round + 1, race.champ.n) : '') + tr('KVALIFIKACIJE') + wetTxt, 'gold', 1.8); }
    else {
      if (race.pol && race.pol.chk) { showMsg('KRANJSKA GORA' + wetTxt, 'gold', 1.8); if (race.pol.goal) toast(tr('Misija: pripelji avto do garaže na vrhu Vršiča (desno ob cesti, takoj za prelazom).'), 4200); }   // (the run from the police up to its checkpoint: a calm start, nobody after the player yet)
      else if (race.pol) { Comm.say(ownLine(track.def, 'introPolice'), { track: EN_NAME[track.def.id] || track.def.name }, 2); showMsg(tr('POLICIJA TE LOVI!') + wetTxt, 'slow', 1.8); }   // (a road without the checkpoint, Los Caracoles: the chase from the start)
      else if (race.tf && (race.zbLov || race.zbBeg || race.en)) { }   // (Zabava: the pursuit says its own, js/zabava/lov.js; online with friends, js/zabava/beg.js; the endless drive its own, js/neskoncna.js)
      else if (SO.cur) { }   // (Šola vožnje, the drive through the school: no race, so no race's welcome, js/sola.js)
      else if (school && race.laps >= 99) { }   // (a lesson or Prvič na cesti's test drive: it ends by its own task or clock, so no »99 KROGOV« and no commentator's ninety-nine laps)
      else if (race.zbMode === 'drag') { }   // (the drag race: its own, from its strip, js/zabava/drag.js)
      else if (race.tf && !on) { const o = race.cars.find(c => !c.isPlayer); Comm.say(ownLine(track.def, 'introTraffic'), { track: EN_NAME[track.def.id] || track.def.name, rival: o ? o.name : 'your rival' }, 2); showMsg(tr('DVOBOJ V PROMETU!') + wetTxt, 'gold', 1.8); }   // (the duel in the traffic)
      else {
        if (on) Comm.say(race.remotes.length > 1 ? 'introNetN' : 'introNet', { track: EN_NAME[track.def.id] || track.def.name, laps: track.open ? 'one run to the top' : race.laps === 1 ? 'one lap' : race.laps + ' laps', name: race.remote.name, n: race.remotes.length + 1 }, 2);
        else if (!(race.opts.flying > 0)) Comm.say(race.cars.length < 2 ? 'introAlone' : track.open ? ownLine(track.def, 'introPass') : race.laps === 1 ? ownLine(track.def, 'introOne') : ownLine(track.def, 'intro'), { track: EN_NAME[track.def.id] || track.def.name, laps: race.laps, run: race.laps === 1 ? 'one lap' : Comm.words(race.laps) + ' laps', grid: Comm.ordinal(race.player.grid), cars: Comm.words(race.cars.length), rivals: Comm.words(race.cars.length - 1) }, 2);   // (how many: the field's own, in words; a flying start: the commentator only counts down, flyStep)
        if (!(race.opts.flying > 0)) showMsg((race.champ ? tr('DIRKA {0}/{1} · ', race.champ.round + 1, race.champ.n) : '') + (track.open ? tr('DIRKA NA VRH!') : lapWord(race.laps)) + wetTxt, 'gold', race.rain || race.champ ? 1.8 : 1.2);   // (a flying start: only its countdown, flyHUD; a championship's round with VOZIŠ TI!)
        if (race.strat) toast(tr(race.fuelRate ? 'Dolga dirka: gorivo ne zdrži do cilja. Vsak tekmec ima svojo strategijo, 1 ali 2 postanka.' : 'Dolga dirka: gume se obrabijo hitreje in ne zdržijo do cilja. Vsak tekmec ima svojo strategijo, 1 ali 2 postanka.'), 5200);   // (a strategy race, Core STRAT: with fuel the tank makes the stops, else the tyres)
      }
    }
    if (race.rain && !(race.opts.flying > 0)) Comm.say(track.def.id === 'spa' ? 'rainSpa' : ownLine(track.def, 'rain'), null, 2, { ttl: 12000 });   // (after the welcome)
    if (on && mp.ch && mp.ch.on && !mp.ch.done) showMsg(tr('PRVENSTVO · DIRKA {0}/{1}', mp.ch.round + 1, mp.ch.tracks.length) + wetTxt, 'gold', 2.2);   // (a championship over the internet: which race)
    if (race.chal) { showMsg(tr('IZZIV: {0} · {1}', race.chal.name.toUpperCase(), fmt(race.chal.time, true)) + wetTxt, 'gold', 2.2); Comm.say('chalIntro', { name: race.chal.name, time: spkTime(race.chal.time) }, 3); }
    $('hud').classList.toggle('nv', !!race.nv);   // NEW VERSION · TEST 1: the new map over the track (once), then free driving from HOME (again after a restart)
    if (race.nv) { if (nv.built && nv.home) { race.player.place(nv.home.x, nv.home.z, nv.home.h); if (typeof NVHeli !== 'undefined') NVHeli.reset(); if (typeof NVRide !== 'undefined') NVRide.reset(race.player); if (typeof NVWater !== 'undefined') NVWater.reset(race.player); } else if (!nv.built) nvStart(); }
    MS.begin(race);   // (a special mission: its panel and its run)
    SO.begin(race);
    ZB.begin(race, zctx);   // (Zabava: the novelties of this race, js/zabava.js)
    sndNote(0);
    if (TS()) Tester.zacni({ proga: track.def.id, avto: race.player && race.player.m ? race.player.m.name : '', vreme: (W.storm ? 'nevihta' : W.wx ? 'menljivo' : race.rain ? 'dez' : 'suho') + (S.season === 'winter' ? ' zima' : S.season === 'autumn' ? ' jesen' : ''),
      nacin: on ? 'online' : school ? 'avtosola' : nv ? 'nova-mapa' : MS.cur ? 'misija' : ch ? 'izziv' : quali ? 'kvalifikacije' : cr >= 0 ? 'prvenstvo' : race.zbMode || md });   // (Test s prijatelji: only with ?tester, js/tester.js)
  }
  // NEW VERSION · TEST 1: js/newmap.js (loaded only now: its stamped address is a <link> of a kind the browser does not fetch), then the
  // new map built over the track (window.MK.hub4: the infield's construction site and driving school, the garages, the islands, the
  // motocross track ...), the car at HOME; the car then drives on the new map's ground (track.ground2, Car.stepCS). A wait screen meanwhile.
  function nvStart() {
    // the wait screen: a picture of the new map behind (not the track it is built on), a bar at the bottom how far the build is
    const box = document.createElement('div'); box.id = 'nv-load'; box.style.cssText = 'position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;background:#05080c url(assets/maps/newmap-load.webp) center/cover no-repeat;font-family:Roboto,sans-serif;color:#fff';
    box.innerHTML = '<div style="position:absolute;inset:0;background:linear-gradient(rgba(5,8,12,.25),rgba(5,8,12,.5) 60%,rgba(5,8,12,.85))"></div><div style="position:relative;width:min(320px,86vw);padding:18px 20px;border-radius:16px;background:rgba(9,13,20,.9);border-top:4px solid #ffd34d;text-align:center"><div style="font:800 11px Roboto,sans-serif;letter-spacing:1.6px;color:#ffd34d">NEW VERSION · TEST 1</div><div style="font:900 italic 22px Roboto,sans-serif;margin:6px 0 8px">' + esc(tr('Nalagam novo mapo …')) + '</div><div style="font:600 12px/1.4 Roboto,sans-serif;color:#b9c2cf">' + esc(tr('Začneš pri HOME. Zapelji v garažo in odpre se njen meni.')) + '</div></div>' +
      '<div style="position:absolute;left:50%;bottom:max(26px,env(safe-area-inset-bottom));transform:translateX(-50%);width:min(520px,84vw)"><div id="nv-pct" style="font:800 12px Roboto,sans-serif;letter-spacing:1px;text-align:right;margin-bottom:6px;color:#ffd34d">0 %</div><div style="height:8px;border-radius:4px;background:rgba(255,255,255,.16);overflow:hidden"><i id="nv-bar" style="display:block;height:100%;width:0;border-radius:4px;background:linear-gradient(90deg,#ffb020,#ffd34d)"></i></div></div>';
    document.body.appendChild(box); paused = true; nv.loading = true;
    const bar = box.querySelector('#nv-bar'), pct = box.querySelector('#nv-pct'); let f = 0;
    const setP = (v) => { f = Math.max(f, Math.min(1, v)); bar.style.width = (f * 100).toFixed(1) + '%'; pct.textContent = Math.round(f * 100) + ' %'; };
    const paint = (fn) => requestAnimationFrame(() => setTimeout(fn, 0));   // (the bar drawn before the next step of the build)
    const done = () => { box.remove(); paused = false; nv.loading = false; Input.reset();
      if (Number.isInteger(nv.task) && nv.built && typeof NVSchool !== 'undefined') { const t = nv.task; nv.task = null; setTimeout(() => { if (nv && nv.built) NVSchool.start('c', t); }, 400); } };   // (SCHOOL on the career's map, 17. 12.: its task at once)
    const fail = (e) => { nv.err = String(e && e.message || e); console.error('the new map failed', e); toast(tr('Nove mape ni bilo mogoče naložiti.'), 3000); done(); };
    // the build in steps (window.MK.hub4G: a step each yield), the bar by each step's share of the whole (NV_STEPS: measured), then the rest after it
    const build = () => {
      let g = null, H = null, k = 0; nv.times = window.__nvT = []; let t0 = performance.now();
      const tick = (name) => { const t = performance.now(); nv.times.push([name, Math.round(t - t0)]); t0 = t; };
      const hooks = () => { const H3 = H.H3; track.ground2 = H3.tun ? (x, z, y) => H3.tun.groundL(x, z, y) : (x, z) => H3.ground(x, z); if (H3.tun) track.wall2 = (x, z, y, out) => H3.tun.wall(x, z, y, out); if (H3.bankR) track.bank2 = (x, z, out) => H3.bankR.tilt(x, z, out); if (H3.mxIn) track.rough2 = H3.mxIn; track.free = [-350, 411, -400, 314]; if (window.MK.surfGrid) track.surf2 = window.MK.surfGrid();
        if (typeof NVMenu !== 'undefined') NVMenu.init(H3, { car: () => (race.player.m && race.player.m.name) || '', onRecord: careerSola }); if (typeof NVWalls !== 'undefined') NVWalls.init(H3); if (typeof NVHeli !== 'undefined') NVHeli.init(H3, track, { car: () => (race.player.m && race.player.m.name) || '' }); if (typeof NVRide !== 'undefined') NVRide.init(H3, track, { player: race.player }); if (typeof NVWater !== 'undefined') NVWater.init(H3, track); };
      const bake = () => { if (typeof NVBake !== 'undefined') nv.bake = NVBake.bake(Render.scene, { world: Render.world }); nv.built = true; const p = race.player; nv.home = { x: p.x, z: p.z, h: p.h }; Render.resetCam(); };
      const tail = () => { try { hooks(); tick('hooks'); } catch (e) { fail(e); return; } setP(NV_STEPS.hooks); paint(() => { try { bake(); tick('bake'); } catch (e) { fail(e); return; } setP(1); paint(done); }); };
      const step = () => { let r; try { r = g.next(); } catch (e) { fail(e); return; } tick(r.done ? 'end' : r.value); k++;
        if (r.done) { H = r.value; setP(NV_STEPS.end); paint(tail); return; } setP(NV_STEPS[r.value] != null ? NV_STEPS[r.value] : f + 0.02); paint(step); };
      try { if (window.MK.hub4G) g = window.MK.hub4G({ pl: { at: 'home' } }); else H = window.MK.hub4({ pl: { at: 'home' } }); } catch (e) { fail(e); return; }
      if (g) step(); else { setP(NV_STEPS.end); paint(tail); }
    };
    const later = () => { setP(NV_STEPS.load); paint(build); };   // (the wait screen on show before the long build)
    if (window.MK && window.MK.hub4 && typeof NVMenu !== 'undefined' && typeof NVSchool !== 'undefined' && typeof NVBake !== 'undefined' && typeof NVWalls !== 'undefined' && typeof NVHeli !== 'undefined' && typeof NVRide !== 'undefined' && typeof NVWater !== 'undefined' && typeof NVFair !== 'undefined') { requestAnimationFrame(later); return; }
    const load = (k, next) => { const tag = document.querySelector('link[data-lazy="' + k + '"]'), sc = document.createElement('script');
      sc.src = tag ? tag.getAttribute('href') : 'js/' + k + '.js'; sc.onload = () => { setP(f + NV_STEPS.load / 4); next(); }; sc.onerror = () => { nv.err = 'load'; toast(tr('Nove mape ni bilo mogoče naložiti.'), 3000); done(); };
      document.head.appendChild(sc); };
    load('newmap', () => load('nvpark', () => load('nvbase', () => load('nvsite', () => load('nvedge', () => load('nvboat', () => load('nvmenu', () => load('nvschool', () => load('nvbake', () => load('nvwalls', () => load('nvheli', () => load('nvride', () => load('nvwater', () => load('nvfair', later))))))))))))));   // (the map, its park, its rescue base and lot, its course for jet skis, its garages' menus, the driving school's tasks, the merging of its still meshes for the phones, its walls of fence the car pushes, its helicopter that flies, the rides the car rides)
  }
  // the wait bar: where it stands after loading the scripts, after each step of the build (hub4G's yields), after the map's hooks; from the build's times (nv.times)
  const NV_STEPS = { load: 0.06, y0: 0.086, y1: 0.087, y2: 0.095, y3: 0.096, y4: 0.104, y5: 0.156, y5a: 0.157, y5b: 0.171, y5c: 0.173, y5d: 0.177, y5e: 0.18, y5f: 0.182, y5g: 0.183, h0: 0.185, h1: 0.188, h2: 0.191, h3: 0.219, y6: 0.219, y7: 0.226, y8: 0.244, y9: 0.489, y10: 0.516, y11: 0.523, y12: 0.68, y13: 0.68, y14: 0.705, y15: 0.735, y16: 0.738, y17: 0.742, y18: 0.746, y19: 0.747, y20: 0.747, y21: 0.825, y22: 0.878, end: 0.88, hooks: 0.899 };
  function setLights(n, go) {
    const ls = $('h-lights').children;
    for (let i = 0; i < ls.length; i++) ls[i].classList.toggle('on', !go && i < n);
    $('h-lights').classList.toggle('go', !!go);
    Render.setStartLights(n, go, !!scV);
  }
  function pause() {
    if (rpCd) { cdOff(); paused = false; }   // (the count after Posnetek do sem: the pause again instead)
    if (bg !== 'race' || paused || phase === 'done') return;
    paused = true; Sfx.setRunning(false); Input.reset(); Input.buzzOff(); Comm.stop(); toastHold();
    $('pause-photo').classList.toggle('off', !!(mp && mp.race)); $('pause-view').classList.toggle('off', !!(mp && mp.race));   // (online the race goes on: no photos)
    $('crv-prow').classList.toggle('off', !!(mp && mp.race) || !!race.pol || race.cars.length < 2);   // (Trki: Realistično / Kot zdaj, switched at once in the pause (setOption); online both phones drive the core's default (Kot zdaj); the run from the police (its knocks are crashCollide's): nothing it changes; a car alone on the road: no knock between cars to compare, the row not offered (Realistična's walls and props are its too: the choice of Nastavitve, reached from here))
    $('pause-rp').classList.toggle('off', !rpHereOk());   // (Posnetek do sem: not online, nor before 2 s of the race are recorded)
    const rb = $('pause-retire'); rb.classList.toggle('off', !canRetire()); rb.textContent = tr('Odstopi'); retireT = 0;   // (a destroyed car: out of the race from here too)
    stratInfo(); pauseInfo();
    showScreen('pause'); pwFit(); $('pause-body').scrollTop = 0;   // (a pause from the top, Nadaljuj in sight: the body keeps where it was scrolled to the last time)
    if (adaptBreak()) Render.precompile();   // (the shadows changed: the shaders made anew here, not in the first frames after the pause)
  }
  function resume() {
    paused = false; last = performance.now(); acc = 0;
    Sfx.resume(); Sfx.setRunning(true);
    showScreen('none'); toastBack();
  }
  // a TV shot the world directs (Render.setShot: the jets before the start, the podium) ends: the game's camera and the HUD back
  function shotOff() { Render.setShot(null); $('hud').classList.remove('shot'); }
  // the Styria circuit's podium after the race: the first three (in the order of the results) on the pit building's roof, champagne, the names
  // under it; then the results
  function startPodium(pod) {
    phase = 'podium'; phaseT = 0;
    const top = race.estimateResults().slice(0, 3).map(r => r.car), rgb = (h) => [(h >> 16 & 255) / 255, (h >> 8 & 255) / 255, (h & 255) / 255];
    pod.show(top.map(c => rgb(c.color)));
    Render.setShot(pod.shot); $('hud').classList.add('shot');
    const el = $('podium-cap'); el.innerHTML = top.map((c, i) => '<span><b>' + (i + 1) + '.</b> <i style="background:' + hexCss(c.color) + '"></i>' + esc(c.isPlayer ? tr('Ti') : c.name) + '</span>').join(''); el.className = 'show';
    const w = top[0]; Comm.say(w && w.isPlayer ? 'podiumMe' : 'podiumRb', { name: w ? w.name : '' }, 3);
  }
  function endPodium() { const pod = Render.world && Render.world.podium; if (pod) pod.hide(); $('podium-cap').className = ''; shotOff(); pkFlyEnd(); }   // (and the course flyover, left for the title)
  function toTitle() {
    mkFlush();   // (a time trial left for the menu: its tyre marks kept)
    if (nv) { if (nv.built || nv.err) { location.reload(); return; } nv = null; }   // (NEW VERSION · TEST 1: the new map changed the track's world, the page again)
    Napake.pusti();   // (Zadnji posnetki: a race over the finish kept, or kept again: js/napake.js)
    if (typeof Najboljse !== 'undefined') Najboljse.pusti();
    if (TS()) Tester.pusti(race && race.player && !race.player.finished ? tsMesto() : null);   // (Test s prijatelji: a race left before its end, its place then)
    stSave();   // (the km of a race left before its end)
    endPodium(); champRecord(); champRun = false; depoBack(); hlvClear(); replay = null; recd = null; cdOff(); $('replay-ui').classList.add('off'); $('replay-ui').classList.remove('auto');
    paused = false; phase = 'none'; race = null; bg = 'demo'; Comm.stop(); Comm.setRadioMode(false); rdOn = false; radioReset(); ghRec = ghPlay = ghLap = ghFr = null; qual = null; Render.setGhost(null, true); Render.setGhostF(null, true);
    school = null; prvi = null; Render.setLine(false); Render.setMarks(null); Input.setOptions({ autoGas: !!S.autoGas }); $('hud').classList.remove('school'); MS.stop(); ZB.stop();
    const soBack = SO.stop();   // (Šola vožnje: the title's track back, then the hidden track out of Core.TRACKS)
    Sfx.setRunning(false); Sfx.silence(); Input.buzzOff();
    seaSync(S.track); seaTrk = S.track;   // (the menu's track again: its season, Sever v snegu)
    if (soBack) ensureTrack(soBack, () => { SO.drop(); demoShow(); }); else demoShow(); Render.resetCam(); Render.setStorm(S.weather === 'storm'); Render.setAtmos({ season: S.season, tod: S.tod }, true);   // (after an endurance race: the time of day of the setting again)
    setLights(0, false);
    showScreen('title'); refreshSegs();
  }
  // time trial finished: compare with the personal best, store the records right away (also if the player leaves before the results screen)
  function ttFinish() {
    const P = race.player, R0 = rec(track.def.id), time = P.finishTime, LT = lapTT(track.def);
    // (a circuit's time trial, lapTT: its laps' times; the splits the time at the end of each lap, the last the finish)
    const laps = LT ? P.lapTimes.slice(0, race.laps) : null; let cum = 0;
    const splits = LT ? laps.map(t => (cum += t)).slice(0, -1).concat([time]) : P.splits.slice(0, track.cpS.length).concat([time]);
    const lap = LT && laps.length ? Math.min(...laps) : 0, lapPB = lap > 0 && (!R0.bestLap || lap < R0.bestLap); if (lapPB) R0.bestLap = lap;
    const prev = R0.bestTime > 0 ? R0.bestTime : 0, prevSplits = Array.isArray(R0.bestSplits) ? R0.bestSplits.slice() : null;
    const newPB = !prev || time < prev;
    if (newPB) { R0.bestTime = time; R0.bestSplits = splits.slice(); const gj = ghSave(track.def.id, time); try { svSend(track.def.id, time, gj); } catch (_) { } } else ghRec = null;   // (Svetovna lestvica: the new best to the world)
    mkSave();
    const M = Core.MODELS[S.car], date = Date.now();
    const entry = { name: S.name, car: M.name, carId: M.id, time, splits, date, upg: Object.assign({}, upgOf(M.id)) };
    const board = (Array.isArray(R0.board) ? R0.board : []).concat([entry]).sort((a, b) => a.time - b.time);
    const rank = board.indexOf(entry) + 1;
    R0.board = board.slice(0, 10);
    saveRecords();
    ttRes = { time, splits, prev, prevSplits, newPB, rank, date, entry, laps, lap, lapPB };
    if (pk.on) ttRes.pk = pkFinish(R0, entry);   // (Pikes Peak: the class board)
    return ttRes;
  }
  // split rows, CP1..CPn + finish: this run's time, the previous best run's time there and the difference (alt: with the altitude)
  function splitRows(r, alt) {
    const T = track, LT = !!r.laps, pts = LT ? r.splits.map((_, k) => [String(k + 1), 0]) : T.cpS.map((s, k) => ['CP' + (k + 1), s]).concat([[tr('CILJ'), T.finishS]]);   // (a circuit's time trial: a row a lap, with the lap's time)
    return pts.map((p, k) => { const t = r.splits[k], pb = r.prevSplits ? r.prevSplits[k] : NaN, dd = t - pb;
      return '<tr><td>' + p[0] + '</td>' + (alt ? '<td>' + (LT ? fmt(r.laps[k], true) + (r.laps.length > 1 && r.laps[k] === r.lap ? ' \u2605' : '') : ttWhere(T, p[1])) + '</td>' : '') + '<td>' + fmt(t, true) + '</td><td>' + (isFinite(pb) ? fmt(pb, true) : '\u2013') + '</td><td class="' + (isFinite(dd) ? dCls(dd) : '') + '">' + (isFinite(dd) ? sgn(dd) : '\u2013') + '</td></tr>'; }).join('');
  }
  // the same splits for the column under the map at the finish (the map's width): each point and the difference to the record (none yet: the time)
  function splitMini(r) {
    const pts = r.laps ? r.splits.map((_, k) => tr('KROG {0}', k + 1)) : track.cpS.map((_, k) => 'CP' + (k + 1)).concat([tr('CILJ')]);
    return pts.map((p, k) => { const t = r.splits[k], pb = r.prevSplits ? r.prevSplits[k] : NaN, dd = t - pb;
      return '<tr><td>' + p + '</td>' + (isFinite(dd) ? '<td class="' + dCls(dd) + '">' + sgn(dd) + '</td>' : '<td>' + fmt(t) + '</td>') + '</tr>'; }).join('');
  }
  // leaderboard rows (top 10); the given run highlighted, and appended below when it did not make the top 10
  function boardRows(board, me) {
    const medal = (i) => i < 3 ? ['\u{1F947}', '\u{1F948}', '\u{1F949}'][i] : (i + 1) + '.';
    const row = (e, lbl) => '<tr class="' + (me && e.date === me.date && e.time === me.time ? 'me' : '') + '"><td>' + lbl + '</td><td class="nm">' + esc(e.name || '?') + '</td><td class="nm">' + esc(e.car || '') + '</td><td>' + fmt(e.time, true) + '</td><td>' + (e.date ? new Date(e.date).toLocaleDateString(Lang.locale, { day: 'numeric', month: 'numeric', year: '2-digit' }) : '') + '</td></tr>';
    let h = board.map((e, i) => row(e, medal(i))).join('');
    if (me && !board.some(e => e.date === me.date && e.time === me.time)) h += row(me, '\u2013');
    return h;
  }
  const resHead = (last) => '<tr><th>#</th><th>' + tr('Voznik') + '</th><th>' + tr('Avto') + '</th><th>' + tr('Čas') + '</th><th>' + tr(last || 'Naj. krog') + '</th></tr>', ttHead = () => resHead('Datum');
  function finishTT() {
    const r = ttRes || ttFinish(), R0 = rec(track.def.id), T = track;
    $('res-head').classList.add('tt');
    $('res-pos').textContent = fmt(r.time, true);
    $('res-title').textContent = tr(r.newPB ? 'Nov osebni rekord!' : 'Cilj');
    const d = r.prev ? r.time - r.prev : 0;
    $('res-sub').innerHTML = (r.newPB ? (r.prev ? tr('Prejšnji rekord {0} ({1}).', fmt(r.prev, true), '<span class="fast">' + sgn(d) + '</span>') : tr('Prvi čas na tej progi.'))   // (the title already says "Nov osebni rekord!")
      : tr('{0} za rekordom (rekord {1}).', '<span class="slow">' + sgn(d) + '</span>', fmt(r.prev, true))) +
      ' ' + esc(Lang.of(T.def, 'name')) + (race && race.opts && race.opts.winter ? (race.rain ? tr(' v snegu') : tr(' pozimi')) : race && race.rain ? tr(' v dežju') : '') + ' · ' + esc(Core.MODELS[S.car].name) + ' · ' + (r.rank <= 10 ? tr('{0} mesto na lestvici.', Lang.ord(r.rank)) : tr('izven prvih 10.')) +
      (r.lap > 0 ? '<br>' + tr('Najboljši krog {0}', fmt(r.lap, true)) + (r.lapPB ? tr(' (nov rekord kroga)') : '') + '.' : '') +   // (a circuit's time trial)
      (medalSet(T.def) ? '<br>' + medalLine(T.def, r.time) : '') + (jumpLine() ? '<br>' + jumpLine() : '');
    if (!r.st) {   // the statistics: a time trial run, its medal (once per run)
      r.st = true; const k = medalSet(T.def) ? medalOf(T.def, r.time) : -1; st.tt++; st.tracks[T.def.id] = (st.tracks[T.def.id] || 0) + 1; kopRace(T.def.id);
      if (k >= 0) st[['gold', 'silver', 'bronze'][k]]++;
      if (k === 0) { st.goldT[T.def.id] = 1; achGet('gold'); if (trackCards().every(d => !d.medals || st.goldT[d.id])) achGet('allGold'); }
      if (trackCards().every(droveCard)) achGet('allTracks');
      stSave();
    }
    maketaVrni(); if (!inCareer()) skodaBrez();   // (the career off: the damage for the garage alone)
    if (inCareer() && !r.paid) {   // the career: a medal, a personal best, or a little for getting there (once per run)
      r.paid = true; const k = medalSet(T.def) ? medalOf(T.def, r.time) : -1, C = Core.CAREER, sum = k >= 0 ? C.medal[['gold', 'silver', 'bronze'][k]] : r.newPB ? C.pb : C.finishTT;
      career.races++; careerAfter(); const line = careerPay(sum, k >= 0 ? 'Nagrada za medaljo' : r.newPB ? 'Nagrada za osebni rekord' : 'Nagrada')
        + careerPath({ track: T.def.id, pos: 0, km: T.raceLen / 1000, medal: k >= 0 ? MEDAL_EN[k] : undefined });   // (the path: a gold is the track's first win, not the class win goal; its medal, its km for the class goals)
      if (line) $('res-sub').innerHTML += '<br>' + esc(line.trim());
    }
    // splits table: CP1..CPn + finish, altitude (a rally stage: the distance from the start), time, difference to the previous personal best
    { const a = achLine(); if (a) $('res-sub').innerHTML += '<br>' + esc(a.trim()); }
    const tt = $('res-tt'); tt.classList.remove('off');
    tt.innerHTML = '<p class="ltab-h">' + tr('Vmesni časi') + '</p><table class="ltab sp"><thead><tr><th>' + tr(r.laps ? 'Krog' : 'Točka') + '</th><th>' + (r.laps ? tr('Čas kroga') : ttWhereHead(T.def)) + '</th><th>' + tr('Čas') + '</th><th>' + tr('Rekord') + '</th><th>\u00b1</th></tr></thead><tbody>' + splitRows(r, true) + '</tbody></table>' +
      '<p class="ltab-h">' + tr('Lestvica · {0}', esc(Lang.of(T.def, 'name'))) + '</p>';
    $('res-table').querySelector('thead').innerHTML = ttHead();
    $('res-table').querySelector('tbody').innerHTML = boardRows(R0.board || [], r.entry);
    if (pk.on) pkResults(r);   // (Pikes Peak: its class)
    $('res-restart').textContent = ttAgain(T.def);
    if (race && race.champ) {   // a time trial cup's round (the career's path): its medal into the cup, the standings behind the button
      champRecord(medalSet(T.def) ? medalOf(T.def, r.time) : -1);
      const cd = champDef();
      if (cd && champ) { const last = champDone();
        $('res-sub').innerHTML += '<br>' + esc(tr('{0}: kronometer {1}/{2}', Lang.of(cd, 'name'), champ.rounds.length, cd.tracks.length) + (last && race.champ.place ? tr(', končno {0} mesto.', Lang.ord(race.champ.place)) : '.') + (race.champ.line || ''));
        $('res-restart').dataset.act = 'to-champ'; $('res-restart').textContent = tr(last ? 'Končna razvrstitev' : 'Lestvica prvenstva'); }
    }
    const wrap = $('res-table').parentElement; wrap.scrollTop = 0;
    ZB.resEnd('tt', { r });   // (Zabava: the coach, the challenges by the road)
    if (window.Ocena) Ocena.morda(r.newPB && r.prev ? 'rekord' : null);   // (the store's review, I19: the app only)
    showScreen('results');
    // the run's row on the board must be in view (it sits below the splits; on short screens below the fold)
    const me = wrap.querySelector('tr.me');
    if (me) { const wr = wrap.getBoundingClientRect(), mr = me.getBoundingClientRect(); if (mr.bottom > wr.bottom) wrap.scrollTop += mr.bottom - wr.bottom + 4; }
  }
  // Lestvica (from the title): a tab per track; time trials list their top 10, circuits the records kept for them
  function buildBoardScreen() {
    if (!Core.TRACKS.some(d => d.id === boardId)) boardId = S.track;
    const d = Core.TRACKS.find(x => x.id === boardId) || Core.TRACKS[0], r = rec(d.id);
    const BT = Core.TRACKS.filter(x => !nuTrack(x) || x.id === d.id);   // (the hidden tracks left out (NEUPORABNO above), but the one on show)
    $('board-tabs').innerHTML = BT.filter(isTT).concat(BT.filter(x => !isTT(x))).map(x => '<button data-board="' + x.id + '" class="' + (x.id === d.id ? 'sel' : '') + (isTT(x) ? ' tt' : '') + '">' + esc(Lang.of(x, 'name')) + '</button>').join('');
    requestAnimationFrame(() => { const tb = $('board-tabs'), se = tb.querySelector('.sel'); if (!se) return; const a = se.getBoundingClientRect(), b = tb.getBoundingClientRect(); if (a.top < b.top || a.bottom > b.bottom) tb.scrollTop += a.top - b.top - 4; });   // (the chosen track's tab in sight in the scrolling strip)
    if (lpList && LPX) { $('board-body').innerHTML = lpListHTML(); $('board-body').scrollTop = 0; return; }   // (Prijatelji: the friends on the leaderboard)
    let h;
    if (isTT(d)) {
      const board = Array.isArray(r.board) ? r.board : [], T = getTrack(d.id);
      if (!board.length) h = '<p class="board-empty">' + tr(lapTT(d) ? 'Na tej progi še ni časov. Odpelji kronometer in postavi prvi rekord!' : isRally(d) ? 'Na tej progi še ni časov. Odpelji preizkušnjo in postavi prvi rekord!' : 'Na tej progi še ni časov. Odpelji vzpon in postavi prvi rekord!') + '</p>';
      else {
        h = '<p class="ltab-h">' + tr('Najboljših 10 · {0} · kronometer', esc(Lang.of(d, 'name'))) + condTxt(d) + '</p><table class="ltab b"><thead>' + ttHead() + '</thead><tbody>' + boardRows(board, null) + '</tbody></table>';
        if (lapTT(d) && r.bestLap) h += '<p class="ltab-h">' + tr('Najboljši krog {0}', fmt(r.bestLap, true)) + '</p>';   // (a circuit's time trial: its best lap; the splits a lap each)
        if (Array.isArray(r.bestSplits) && r.bestTime && lapTT(d)) h += '<p class="ltab-h">' + tr('Osebni rekord {0} · vmesni časi', fmt(r.bestTime, true)) + '</p><table class="ltab"><thead><tr><th>' + tr('Krog') + '</th><th>' + tr('Čas kroga') + '</th><th>' + tr('Čas') + '</th></tr></thead><tbody>' +
          r.bestSplits.map((t, k) => '<tr><td>' + (k + 1) + '</td><td>' + fmt(t - (k ? r.bestSplits[k - 1] : 0), true) + '</td><td>' + fmt(t, true) + '</td></tr>').join('') + '</tbody></table>';
        else if (Array.isArray(r.bestSplits) && r.bestTime) {
          const pts = T.cpS.map((s, k) => ['CP' + (k + 1), s]).concat([[tr('CILJ'), T.finishS]]);
          h += '<p class="ltab-h">' + tr('Osebni rekord {0} · vmesni časi', fmt(r.bestTime, true)) + '</p><table class="ltab"><thead><tr><th>' + tr('Točka') + '</th><th>' + ttWhereHead(d) + '</th><th>' + tr('Čas') + '</th></tr></thead><tbody>' +
            pts.map((p, k) => '<tr><td>' + p[0] + '</td><td>' + ttWhere(T, p[1]) + '</td><td>' + fmt(r.bestSplits[k], true) + '</td></tr>').join('') + '</tbody></table>';
        }
        if (pkIs(d)) h += pkBoardHTML(r, d);   // (Pikes Peak: the top 5 of each class)
      }
    } else {
      const v = (x) => x ? x : '\u2013';
      h = '<p class="ltab-h">' + tr('Rekordi · {0} · {1}', esc(Lang.of(d, 'name')), d.open ? tr('dirka na vrh') : lapWord(d.laps || 3).toLowerCase()) + '</p><table class="ltab rec"><tbody>' +
        (d.open ? '' : '<tr><td>' + tr('Najboljši krog') + '</td><td>' + v(r.bestLap && fmt(r.bestLap, true)) + '</td></tr>') + '<tr><td>' + tr('Najboljša dirka') + '</td><td>' + v(r.bestRace && fmt(r.bestRace, true)) + '</td></tr><tr><td>' + tr('Najboljše mesto') + '</td><td>' + v(r.bestPos && Lang.ord(r.bestPos)) + '</td></tr></tbody></table>' +
        '<p class="board-empty">' + tr('Lestvica najboljših časov se vodi za kronometre ({0}).', Core.TRACKS.filter(ownTT).map(x => esc(Lang.of(x, 'name')) + (x.modes ? tr(' v načinu Kronometer') : '')).join(', ') + tr(' in krožne proge v načinu Kronometer')) + '</p>';
    }
    { const M = isTT(d) && medalSet(d), R = rec(d.id), J = d.jumpRec;   // the medal times; the famous jump: the player's longest there
      if (M) h += '<p class="ltab-h">' + tr('Medalje') + (winRec(d) ? (wetRec(d) ? tr(' (sneg)') : tr(' (zima)')) : wetRec(d) ? tr(' (dež)') : '') + ' · ' + M.map((t, k) => MEDAL_ICON[k] + ' ' + fmt(t, true)).join(' · ') + '</p>';
      if (J) h += '<p class="ltab-h">' + tr('{0}: tvoj najdaljši skok {1} · {2} {3} m', esc(Lang.of(J, 'name')), R.jumpRec ? Math.round(R.jumpRec) + ' m' : '\u2013', esc(J.by || tr('rekord')), J.m) + '</p>'; }
    { const own = ghOwn(d.id), F = ghFriend(d.id);   // the ghosts: the player's to share, a friend's shared one
      h += '<div class="gh-box"><p class="ltab-h">' + tr('Duh') + '</p><p class="desc small">' + (own ? tr('Tvoj duh: {0} ({1}).', fmt(own.time, true), tr(own.ghost.lap === 1 ? 'leteči krog' : 'kronometer')) : tr('Na tej progi še nimaš duha (odpelji kronometer ali leteči krog).')) + '</p>' +
        (own ? '<div class="btns horiz gh-btns"><button class="btn mini" data-act="gh-link">' + tr('Deli povezavo') + '</button><button class="btn mini" data-act="gh-file">' + tr('Shrani v datoteko') + '</button><button class="btn mini" data-act="gh-chal">' + tr('Pošlji izziv') + '</button></div>' : '') +
        (F ? '<p class="desc small">' + tr('Duh prijatelja: {0} · {1}', esc(F.name), fmt(F.t, true)) + '</p>' : '') +
        '<div class="btns horiz gh-btns">' + (F ? '<button class="btn mini" data-act="gh-del">' + tr('Izbriši prijateljevega') + '</button>' : '') + '<button class="btn mini" data-act="gh-import">' + tr('Uvozi duha') + '</button></div></div>'; }
    h += lpBoardHTML(d);   // (the friends' times on it: Lestvica prijateljev)
    h += svBoardHTML(d);   // (the world's: Svetovna lestvica)
    $('board-body').innerHTML = h; $('board-body').scrollTop = 0;
  }
  // Dosežki (from the title): the player's numbers, then every achievement (unlocked: the date; the counting ones: how far)
  /* ---------------- the driving school (Šola vožnje): four lessons with medals, all in the KAZE RS (stock, standard set-up, dry), the
     best of each kept per physics (tdgp-school). Start: from the lights out to 100 m (the throttle before they go out: a jump start);
     braking: from a standing start down the Styria circuit's straight, stop as near the STOP line as you can, not over it (past the 100 m
     board at 120 km/h at least); the racing line: a lap of Štajerska on the line the helper draws (the share of the lap within 1.5 m of
     it, in a time limit); drift: 40 s at Štajerska from a standing start before turn 4 (DRIFT_S0: the infield's corners; from the grid the
     40 s give two corners) (points for the angle times the speed, a chain banked when the slide ends, lost at a knock; no handbrake: the
     car slides with the steering and the brake in a corner, as the autopilot's does). The line and the drift were the Jezero Ring's until
     9. 11. 2026 (a test track: NEUPORABNO; the session's choice, the user's question avtosola-proga on the page Odločitve). The
     medals of the start and of the drift and the line's time limit: against the autopilot's own run of the lesson in the same car and
     physics (a quick simulation) ---------------- */
  const SCHOOL_CAR = 'kaze', SCHOOL_DRIFT_T = 40, BRAKE_S0 = 4000, BRAKE_RUN = 400, DRIFT_S0 = 2300;
  const SCHOOL = [
    { id: 'start', track: 'rbring', name: 'Štart', goal: 'Ko ugasnejo luči, čim hitreje prevozi 100 m. Plin pritisni šele, ko ugasnejo: prej je prehiter štart.' },
    { id: 'brake', track: 'rbring', name: 'Zaviranje do oznake', goal: 'Pospeši po ravnini in se ustavi čim bližje črti STOP, a ne čeznjo. Mimo table 100 m pelji vsaj 120 km/h.' },
    { id: 'line', track: 'rbring', name: 'Idealna linija', goal: 'Odpelji krog po idealni liniji, ki jo riše pomoč (zeleno: plin, rumeno: ovinek, rdeče: zaviraj, belo: točka zaviranja). Čim več kroga na njej, v omejenem času.' },
    { id: 'drift', track: 'rbring', name: 'Drift', goal: 'V 40 sekundah zberi čim več točk drsenja: ostro zavij v ovinek in v njem zaviraj, da avto zdrsne bočno. Točke so za kot in hitrost, udarec izbriše verigo.' },
  ];
  let school = null;   // the lesson under way: { L, s0, v100, on, all, D, done }
  let nv = null;   // NEW VERSION · TEST 1 (the title's button): { built, err }; the new map (js/newmap.js) over Toskana, driven freely from HOME
  let schoolData = {};
  try { const j = JSON.parse(localStorage.getItem('tdgp-school') || 'null'); if (isObj(j)) for (const k in j) { const e = j[k]; if (isObj(e) && Number.isFinite(e.best) && [0, 1, 2, -1].includes(e.medal)) schoolData[k] = { best: e.best, medal: e.medal }; } } catch (_) { schoolData = {}; }
  const schoolPhys = () => (school && school.ph) || physOf();   // (the lesson under way keeps the physics it began with: a change in the pause menu holds from the next one on)
  const schoolKey = (L) => L.id + '@' + schoolPhys();
  const schoolRec = (L) => schoolData[schoolKey(L)] || { best: NaN, medal: -1 };
  const schoolLower = (L) => L.id === 'start' || L.id === 'brake';
  const lineWant = () => school ? school.L.id === 'line' || school.L.id === 'prvi' : !!S.line || !!(prvi && prvi.race);   // (Prvič na cesti: the test drive and the first race with the line)
  const wrapD = (d, L) => (d > L / 2 ? d - L : d < -L / 2 ? d + L : d);
  function driftTick(D, P, dt) {   // the drift's points (the lesson and its reference): a chain grows while the car slides, banked when it ends, lost at a knock
    if (P.hitWall > 3 || P.hitCar > 3) { if (D.chain > 0) D.lost++; D.chain = 0; D.calm = 0; return; }
    const b = Math.abs(P.beta || 0), v = P.speed;
    if (b > 0.2 && v > 8 && !P.air) { D.chain += v * b * dt * 10; D.calm = 0; }
    else if (D.chain > 0 && (D.calm += dt) > 0.6) { D.pts += D.chain; D.best = Math.max(D.best, D.chain); D.chain = 0; D.calm = 0; }
  }
  const schoolOpts = (L) => L.id === 'prvi' ? prviOpts1() : ({ numAI: 0, playerGrid: 1, laps: L.id === 'line' ? 1 : 99, playerModel: modelById(L.car || SCHOOL_CAR), playerUpg: upgNorm(null), playerSetup: { wing: 1, gear: 1 }, playerColor: PLAYER_COLORS[colNow()], playerNum: carNum(),
    seed: 1, difficulty: 1, assist: S.assist, damage: 0, phys: schoolPhys(), teza: S.teza, rain: 0, launch: L.id === 'start' });   // (the start's reaction and its wheelspin: in the start lesson only)
  function placeAt(c, T, s, R = race) {   // (the braking and the drift lessons: the car standing at s on the ideal line; R: its race)
    const i = T.idx(s), off = T.rl[i];
    c.place(T.px[i] + T.nx[i] * off, T.pz[i] + T.nz[i] * off, T.hd[i]); if (T.hasElev) c.y = c.py = T.hy[i];
    c.q = T.query(c.x, c.z, i, c.q); c.sPrev = c.q.s; c.vx = c.vz = 0; if (R && R.putBack) R.putBack(c);
  }
  const schoolRefs = {};
  function schoolRef(L) {   // the autopilot's run of the lesson: the start's 100 m time, the line's lap time, the drift's points (cached)
    const key = schoolKey(L) + '@' + S.assist; if (schoolRefs[key] != null) return schoolRefs[key];
    if (L.id === 'brake') return (schoolRefs[key] = 0);
    const T = getTrack(L.track), r = new Core.Race(T, schoolOpts(L)), P = r.player, D = { pts: 0, chain: 0, calm: 0, best: 0, lost: 0 };
    r.start(); if (L.id === 'drift') placeAt(P, T, DRIFT_S0, r);
    const s0 = P.q.s; let t = 0, v = NaN;
    while (t < 240) {
      Core.aiControl(P, r, STEP); r.step(STEP); t += STEP;
      if (L.id === 'start' && wrapD(P.q.s - s0, T.len) >= 100) { v = r.time; break; }
      if (L.id === 'line' && P.finished) { v = P.lapTimes[0]; break; }
      if (L.id === 'drift') { driftTick(D, P, STEP); P.hitWall = P.hitCar = 0; if (t >= SCHOOL_DRIFT_T) { v = D.pts + D.chain; break; } }
    }
    return (schoolRefs[key] = v);
  }
  function schoolMedals(L) {   // [gold, silver, bronze] (the start: a reaction of about 0.3, 0.5, 0.9 s, its wheelspin included: Core LAUNCH)
    const r = schoolRef(L), r10 = (x) => Math.max(10, Math.round(x / 10) * 10);
    return L.id === 'start' ? [r + 0.55, r + 1.1, r + 1.5] : L.id === 'brake' ? [1, 3, 8] : L.id === 'line' ? [75, 55, 35] : [r10(r * 1.15), r10(r * 0.85), r10(r * 0.5)];
  }
  function schoolMedal(L, v) { if (v == null || !Number.isFinite(v)) return -1; const m = schoolMedals(L), lo = schoolLower(L); for (let k = 0; k < 3; k++) if (lo ? v <= m[k] : v >= m[k]) return k; return -1; }
  const schoolVal = (L, v) => !Number.isFinite(v) ? '–' : L.id === 'start' ? Lang.dec(v.toFixed(2)) + ' s' : L.id === 'brake' ? Lang.dec(v.toFixed(2)) + ' m' : L.id === 'line' ? Math.round(v) + ' %' : numDot(Math.round(v)) + tr(' točk');
  function buildSchoolScreen() {
    $('school-list').innerHTML = SCHOOL.map(L => { const m = schoolMedals(L), R = schoolRec(L), lo = schoolLower(L);
      return '<div class="sch' + (R.medal === 0 ? ' gold' : '') + '"><div class="sch-h"><b>' + esc(tr(L.name)) + '</b><span class="sch-m">' + (R.medal >= 0 ? MEDAL_ICON[R.medal] : '') + '</span></div>' +
        '<p>' + esc(tr(L.goal)) + '</p><p class="sch-t">' + m.map((x, k) => MEDAL_ICON[k] + ' ' + (lo ? '\u2264 ' : '\u2265 ') + schoolVal(L, x)).join(' \u00b7 ') + '</p>' +
        '<p class="sch-b">' + tr('Tvoj najboljši: {0}', schoolVal(L, R.best)) + '</p><button class="btn mini primary" data-act="school-go" data-lesson="' + L.id + '">' + tr('Začni') + '</button></div>'; }).join('') + SO.card();   // (+ Šola vožnje: the drive through the school, js/sola.js)
  }
  function schoolGo(id) {
    const L = SCHOOL.find(x => x.id === id); if (!L) return;
    Comm.unlock(); champRun = false; qual = null;
    ensureTrack(L.track, () => { school = { L }; newRace(); });
  }
  function schoolStep(P, dt, inp) {   // (after each physics step)
    const s = school, L = s.L, T = track; if (s.done) return;
    if (L.id === 'k') { if (phase === 'racing') ksStep(s, P, dt); return; }   // (the career's SCHOOL task)
    if (phase === 'lights' && L.id === 'start' && inp && inp.thr > 0.5) { schoolEnd(null, tr('Prehiter štart: plin je bil pritisnjen, preden so ugasnile luči.')); return; }
    if (phase !== 'racing') return;
    if (s.s0 == null) s.s0 = P.q.s;
    const d = wrapD(P.q.s - s.s0, T.len);
    if (L.id === 'start') { s.live = d; if (d >= 100) schoolEnd(race.time, tr('100 m v {0} s po tem, ko so ugasnile luči.', Lang.dec(race.time.toFixed(2)))); }
    else if (L.id === 'brake') {
      const toGo = BRAKE_RUN - wrapD(P.q.s - BRAKE_S0, T.len) - P.m.a - 0.9;   // (the car's nose to the line)
      s.live = toGo;
      if (s.v100 == null && toGo <= 100) { s.v100 = P.speed; if (P.speed < 33.3) { schoolEnd(null, tr('Prepočasi: mimo table 100 m je avto peljal {0} km/h, potrebnih je vsaj 120.', Math.round(P.speed * 3.6))); return; } }
      if (toGo < 0) { schoolEnd(null, tr('Čez črto STOP: zaviraj prej.')); return; }
      if (s.v100 != null && P.speed < 0.3) schoolEnd(toGo, tr('Avto se je ustavil {0} m pred črto STOP (mimo table 100 m s {1} km/h).', Lang.dec(toGo.toFixed(2)), Math.round(s.v100 * 3.6)));
    } else if (L.id === 'line') {
      const i = T.idx(P.q.s), ds = P.speed * dt; s.all += ds; if (Math.abs(P.q.d - T.rl[i]) < 1.5) s.on += ds;
      s.live = s.all > 0 ? s.on / s.all * 100 : 100;
      if (P.finished) {
        const t = P.lapTimes[0], lim = schoolRef(L) * 1.25, pct = s.live;
        if (t > lim) schoolEnd(null, tr('Prepočasi: krog v {0}, v omejenem času {1} (na idealni liniji {2} %).', fmt(t, true), fmt(lim, true), Math.round(pct)));
        else schoolEnd(pct, tr('Na idealni liniji {0} % kroga, krog v {1} (omejitev {2}).', Math.round(pct), fmt(t, true), fmt(lim, true)));
      }
    } else if (L.id === 'prvi') {   // (Prvič na cesti: the test drive, PRVI_T s of driving; how far, how fast)
      if (!s.told) { s.told = true; showMsg(tr('RDEČE NA CESTI: ZAVIRAJ'), 'gold', 3); }   // (the racing line's colours: the one to know first)
      s.km = (s.km || 0) + P.speed * dt / 1000; s.vmax = Math.max(s.vmax || 0, P.speed * 3.6); s.live = PRVI_T - race.time;
      if (race.time >= PRVI_T) prviTestEnd();
    } else if (L.id === 'drift') {
      const had = s.D.chain; driftTick(s.D, P, dt); if (had > 30 && s.D.chain === 0 && s.D.calm === 0 && (P.hitWall > 3 || P.hitCar > 3)) showMsg(tr('UDAREC: VERIGA IZGUBLJENA'), 'slow', 1.2);
      s.live = s.D.pts + s.D.chain;
      if (race.time >= SCHOOL_DRIFT_T) { const v = s.D.pts + s.D.chain; schoolEnd(v, tr('{0} točk drsenja v {1} s (najdaljša veriga {2}, izgubljenih verig {3}).', numDot(Math.round(v)), SCHOOL_DRIFT_T, numDot(Math.round(Math.max(s.D.best, s.D.chain))), s.D.lost)); }
    }
  }
  function schoolHUD() {   // the lesson's line at the top: what to do, how it goes
    const s = school, L = s && s.L; if (!L) return;
    if (L.id === 'k') { setText('h-school', ksHUD(s)); return; }
    const v = s.live, txt = L.id === 'start' ? (phase === 'racing' ? tr('ŠTART · {0} s · {1} m', Lang.dec(race.time.toFixed(2)), Math.max(0, Math.round(v || 0))) : tr('ŠTART · plin šele, ko ugasnejo luči')) :
      L.id === 'brake' ? tr('ZAVIRANJE · do črte STOP {0} m', v == null ? BRAKE_RUN : Math.max(0, Math.round(v))) : L.id === 'line' ? tr('LINIJA · na liniji {0} %', Math.round(v == null ? 100 : v)) :
      L.id === 'prvi' ? tr('POSKUSNA VOŽNJA · še {0} s', Math.max(0, Math.ceil(v == null ? PRVI_T : v))) :
      tr('DRIFT · {0} točk · {1} s', numDot(Math.round(v || 0)), Math.max(0, Math.ceil(SCHOOL_DRIFT_T - (phase === 'racing' ? race.time : 0))));
    setText('h-school', txt);
  }
  function schoolEnd(v, note) {
    const s = school, L = s.L; s.done = true;
    phase = 'done'; Sfx.setRunning(false); Input.setOptions({ autoGas: !!S.autoGas });
    const m = schoolMedal(L, v), R = schoolRec(L), lo = schoolLower(L), better = Number.isFinite(v) && (!Number.isFinite(R.best) || (lo ? v < R.best : v > R.best));
    if (better || (m >= 0 && (R.medal < 0 || m < R.medal))) { schoolData[schoolKey(L)] = { best: better ? v : R.best, medal: R.medal < 0 ? m : m < 0 ? R.medal : Math.min(R.medal, m) }; Shramba.keep('tdgp-school', JSON.stringify(schoolData)); }
    if (m === 0) { achGet('school'); if (SCHOOL.every(x => schoolRec(x).medal === 0)) achGet('schoolAll'); }
    showMsg(m === 0 ? tr('ZLATO!') : m === 1 ? tr('SREBRO!') : m === 2 ? tr('BRON!') : v == null ? tr('NEUSPEŠNO') : tr('BREZ MEDALJE'), m >= 0 ? 'gold' : 'slow', 2);
    Sfx.beep(m >= 0 ? 990 : 330, 0.2, 0.14);
    $('res-head').classList.remove('tt'); $('res-tt').classList.add('off'); $('res-laps').classList.add('off');
    $('res-pos').textContent = m >= 0 ? MEDAL_ICON[m] : '\u2013';
    $('res-title').textContent = tr(m === 0 ? 'Zlata medalja!' : m === 1 ? 'Srebrna medalja!' : m === 2 ? 'Bronasta medalja!' : v == null ? 'Neuspešno' : 'Brez medalje');
    $('res-sub').textContent = tr(L.name) + ': ' + note + (better && Number.isFinite(R.best) ? tr(' Nov osebni rekord!') : '') + achLine();
    const M = schoolMedals(L), cur = schoolRec(L);
    $('res-table').querySelector('thead').innerHTML = '<tr><th>' + tr('Medalja') + '</th><th>' + tr('Cilj') + '</th></tr>';   // (two columns: a phone upright hides the third)
    $('res-table').querySelector('tbody').innerHTML = M.map((x, k) => '<tr' + (k === m ? ' class="me"' : '') + '><td>' + MEDAL_ICON[k] + ' ' + tr(['Zlato', 'Srebro', 'Bron'][k]) + '</td><td>' + (lo ? '\u2264 ' : '\u2265 ') + schoolVal(L, x) + '</td></tr>').join('') +
      '<tr><td>' + tr('Tvoj rezultat') + '</td><td>' + schoolVal(L, v) + '</td></tr><tr><td>' + tr('Tvoj najboljši') + '</td><td>' + schoolVal(L, cur.best) + '</td></tr>';
    $('res-restart').dataset.act = 'restart'; $('res-restart').textContent = tr('Ponovi vajo'); $('res-replay').classList.add('off'); $('res-school').classList.remove('off');
    showScreen('results');
  }

  /* ---------------- SCHOOL of the career (18. 12.): the road licence's 12 tasks (Kariera.SOLA, the same order) on real tracks, each
     in its own car (the table the user confirmed on 18. 12.: »Naloga · Proga · AVTO«), in the driving school's frame (school.L.id 'k').
     A task: its place on the track (s0, d0: the start along the road and across it, +d right; h0: the heading off the road's), its
     objects (cones, parked cars, boxes, lines: p metres on from s0, d across) and its stages in order (st). The checks are logical (the
     car's place against the objects, no new solids); a cone touched +2 s, a parked car touched ends the task. val: what is graded,
     lower is better (time: s with the cones' penalty; gap: m to the line; dist: the stopping distance, m; touch: the cones touched),
     lim: the 1st, 2nd and 3rd place (Kariera.solaZapis: 1st-3rd passes). The roundabout of Luanda: no roundabout on the track by OSM
     (the nearest 277 m off, Avenida da Praia do Bispo), so one of cones on the seafront (Marginal, s 3700) ---------------- */
  const KS_SL = (p0, n, step, d = 0) => Array.from({ length: n }, (_, k) => [p0 + k * step, d]);
  const KS_GATE = (p, lo, hi) => [[p, lo - 0.25], [p, hi + 0.25]];
  const KS = [
    { track: 'pembrey', car: 'kolibri', s0: -60, d0: 2, val: 'time', lim: [95, 110, 130], cones: [582, 1164, 1746, 2329].flatMap(p => KS_GATE(p + 60, -5, 5)),
      st: [1, 2, 3].map(k => ({ t: 'gate', p: 60 + k * 582, lo: -5.5, hi: 5.5 })).concat([{ t: 'gate', p: 2389, lo: -5.5, hi: 5.5 }]), go: 'Odpelji krog skozi 4 vrata iz stožcev' },
    { track: 'bikernieki', car: 'jezek', s0: 1400, d0: 2, val: 'time', lim: [6, 8, 11], boxes: [{ p: 32, d: 2, len: 5.2, wid: 2.8, rot: 0, col: '#f2c200' }],
      st: [{ t: 'box', p: 32, d: 2, len: 5.2, wid: 2.8, rot: 0 }], go: 'Speljí in se ustavi v rumenem okvirju' },
    { track: 'lusail', car: 'miska', s0: 4990, d0: 2, val: 'gap', lim: [1, 3, 6], lines: [{ p: 310 }],
      st: [{ t: 'line', p: 310, vmin: 50, max: 15 }], go: 'Do 50 km/h, nato se ustavi pred belo črto' },
    { track: 'zandvoort', car: 'kuna', s0: 95, d0: 0, h0: 0, val: 'time', lim: [14, 18, 25], cones: KS_SL(35, 6, 15), lines: [{ p: 140 }],
      st: [{ t: 'slalom', ps: [35, 50, 65, 80, 95, 110], d: 0 }, { t: 'end', p: 140 }], go: 'Slalom: 6 stožcev izmenično, nobenega ne zadeni' },
    { track: 'buriram', car: 'ris', s0: 1100, d0: 1, val: 'time', lim: [35, 45, 60], cones: [[50, -4], [64, -4]],
      st: [{ t: 'eight', a: [50, -4], b: [64, -4], need: 3.6 * Math.PI }], go: 'Osmica: dvakrat okoli obeh stožcev, okoli vsakega v svojo smer' },
    { track: 'sakhir', car: 'levs', s0: -20, d0: 2.5, val: 'time', lim: [25, 35, 50], boxes: [{ p: 60, d: -4.5, len: 5, wid: 2.7, rot: Math.PI / 2, col: '#ffffff' }], cars: [[60 - 3.1, -4.5, Math.PI / 2], [60 + 3.1, -4.5, Math.PI / 2]],
      st: [{ t: 'box', p: 60, d: -4.5, len: 5, wid: 2.7, rot: Math.PI / 2, back: true }], go: 'Vzvratno parkiraj v prosti prostor med avtoma' },
    { track: 'livorno', car: 'raketa', s0: 40, d0: 2.5, val: 'time', lim: [25, 35, 50], boxes: [{ p: 93, d: 4.7, len: 6.5, wid: 2.3, rot: 0, col: '#ffffff' }], cars: [[93 - 5.6, 4.7, 0], [93 + 5.6, 4.7, 0]],
      st: [{ t: 'box', p: 93, d: 4.7, len: 6.5, wid: 2.3, rot: 0 }], go: 'Vzporedno parkiraj ob robniku med avtoma' },
    { track: 'seoul', car: 'vidra', s0: 605, d0: 3.6, h0: -1.1, val: 'time', lim: [8, 11, 15],
      st: [{ t: 'lane', p0: 12, p1: 50, side: 1 }, { t: 'end', p: 50, al: true }], go: 'Zavij desno na cesto, v svoj pas' },
    { track: 'chapman', car: 'osa', s0: 1420, d0: -2.7, val: 'dist', lim: [36, 42, 50],
      st: [{ t: 'emerg', p0: 120, p1: 240, v: 75, dist: 50 }], go: 'Do 80 km/h; ko se prižge rdeča tabla, se ustavi pred njo' },
    { track: 'luanda', car: 'levk', s0: 3620, d0: 2.3, val: 'time', lim: [20, 26, 35], cones: Array.from({ length: 8 }, (_, k) => [80 + 1.6 * Math.cos(k * Math.PI / 4), 1.6 * Math.sin(k * Math.PI / 4)]),
      st: [{ t: 'wind', p: 80, d: 0, need: -2.5 * Math.PI, exit: 120 }], go: 'Enkrat okoli otoka (otok na levi), nato naprej' },
    { track: 'hakone', car: 'merjasec', s0: 120, d0: 2.4, val: 'touch', lim: [0, 1, 2], cones: [[105, 0.3, 5], [125, -5, -0.3], [135, -5, -0.3], [155, 0.3, 5], [165, 0.3, 5]].flatMap(([p, lo, hi]) => KS_GATE(p, lo, hi)),
      st: [{ t: 'gate', p: 105, lo: 0.3, hi: 5.2, vmin: 45 }, { t: 'gate', p: 125, lo: -5.2, hi: -0.3 }, { t: 'gate', p: 135, lo: -5.2, hi: -0.3 }, { t: 'gate', p: 155, lo: 0.3, hi: 5.2 }, { t: 'gate', p: 165, lo: 0.3, hi: 5.2 }, { t: 'end', p: 180 }],
      go: 'Pri 50 km/h med stožci v levi pas in nazaj' },
    { track: 'portomoniz', car: 'sokol', s0: 1100, d0: 2, val: 'time', lim: [70, 80, 90], cones: KS_SL(50, 5, 18), lines: [{ p: 370 }], boxes: [{ p: 580, d: 3.4, len: 6, wid: 2.4, rot: 0, col: '#ffffff' }],
      st: [{ t: 'slalom', ps: [50, 68, 86, 104, 122], d: 0 }, { t: 'line', p: 370, vmin: 40, max: 6 }, { t: 'box', p: 580, d: 3.4, len: 6, wid: 2.4, rot: 0 }], go: 'Slalom, zaviranje do črte in parkiranje pri razgledišču' },
  ];
  const ksL = (i) => ({ id: 'k', k: i, track: KS[i].track, car: KS[i].car, name: Kariera.SOLA[i].en });
  function ksXZ(T, s, d) { const f = ((s % T.len) + T.len) % T.len / T.ds, i = Math.floor(f) % T.N; return { x: T.px[i] + T.nx[i] * d, z: T.pz[i] + T.nz[i] * d, h: T.hd[i], i }; }   // (as Render.setMarks puts them)
  function ksPlace(c, T, K) {   // the car standing at the task's start
    const w = ksXZ(T, K.s0, K.d0); c.place(w.x, w.z, w.h + (K.h0 || 0)); if (T.hasElev) c.y = c.py = T.hy[w.i];
    c.q = T.query(c.x, c.z, w.i, c.q); c.sPrev = c.q.s; c.vx = c.vz = 0; if (race && race.putBack) race.putBack(c);
  }
  function ksMarks(K, extra) {   // the task's objects for Render.setMarks
    const s = (p) => K.s0 + p, L = [];
    for (const [p, d] of K.cones || []) L.push({ s: s(p), d, kind: 'cone' });
    for (const [p, d, rot] of K.cars || []) L.push({ s: s(p), d, rot, kind: 'car' });
    for (const b of K.boxes || []) L.push({ s: s(b.p), d: b.d, len: b.len, wid: b.wid, rot: b.rot, col: b.col, kind: 'box' });
    for (const l of K.lines || []) L.push({ s: s(l.p), kind: 'line' });
    return extra ? L.concat(extra) : L;
  }
  function ksInit(s, T) {   // the task's state at the start (newRace)
    const K = KS[s.L.k], obj = (p, d) => { const w = ksXZ(T, K.s0 + p, d); return { x: w.x, z: w.z, h: w.h }; };
    Object.assign(s, { K, k: 0, prog: 0, pen: 0, nTouch: 0, vmax: 0, side: 0, sl: 0, wa: 0, wb: 0, wq: null, still: 0,
      cones: (K.cones || []).map(([p, d]) => Object.assign(obj(p, d), { hit: false })), cars: (K.cars || []).map(([p, d, rot]) => Object.assign(obj(p, d), { rot })) });
  }
  const ksAng = (x, z, o) => Math.atan2(z - o.z, x - o.x);
  const ksDA = (a, b) => Math.atan2(Math.sin(b - a), Math.cos(b - a));
  function ksStep(s, P, dt) {   // (schoolStep: after each physics step in the race)
    const K = s.K, T = track, St = K.st[s.k]; if (!St) return;
    const dp = wrapD(P.q.s - (s.sq == null ? P.q.s : s.sq), T.len); s.sq = P.q.s; s.prog += dp;
    const v = Math.abs(P.speed), f = { x: Math.cos(P.h), z: Math.sin(P.h) }, d = P.q.d, front = s.prog + P.m.a + 0.9; s.vmax = Math.max(s.vmax, v);
    for (const c of s.cones) if (!c.hit && Math.hypot(P.x - c.x, P.z - c.z) < 1.15) { c.hit = true; s.pen += 2; s.nTouch++; showMsg(tr('STOŽEC +2 s'), 'slow', 1); Sfx.beep(330, 0.08, 0.1); }
    for (const c of s.cars) {   // (a parked car: its box 4.4 × 1.9 m, the player's ~1 m round)
      const a = (c.h + c.rot), ux = P.x - c.x, uz = P.z - c.z, lx = ux * Math.cos(a) + uz * Math.sin(a), lz = -ux * Math.sin(a) + uz * Math.cos(a);
      if (Math.abs(lx) < 2.2 + 1.2 && Math.abs(lz) < 0.95 + 0.85) return ksEnd(null, tr('Dotik parkiranega avta.'));
    }
    const at = (p) => s.prog >= p, ii = T.idx(P.q.s), tdot = Math.cos(P.h - T.hd[ii]), ndot = f.x * T.nx[ii] + f.z * T.nz[ii];   // (tdot: along the road, ndot: across, to the right)
    if (race.time > (K.val === 'time' ? K.lim[2] * 2 + 20 : 120)) return ksEnd(null, tr('Prepočasi.'));
    const next = () => { s.k++; s.still = 0; if (!K.st[s.k]) ksDone(); };
    if (St.t === 'gate') {
      if (at(St.p)) { if (St.vmin && v * 3.6 < St.vmin) return ksEnd(null, tr('Prepočasi: {0} km/h, potrebnih je vsaj {1}.', Math.round(v * 3.6), St.vmin)); if (d < St.lo || d > St.hi) return ksEnd(null, tr('Mimo vrat iz stožcev.')); next(); }
    } else if (St.t === 'slalom') {
      const p = St.ps[s.sl]; if (p != null && at(p)) { const sd = Math.sign(d - St.d); if (!sd || sd === s.side) return ksEnd(null, tr('Slalom: stožec {0} na napačni strani.', s.sl + 1)); s.side = sd; s.sl++; }
      if (s.sl >= St.ps.length) next();
    } else if (St.t === 'line') {
      const toGo = St.p - front;
      if (toGo < 0) return ksEnd(null, tr('Čez črto: zaviraj prej.'));
      if (v < 0.3 && s.vmax * 3.6 >= St.vmin) { if (toGo > St.max) return ksEnd(null, tr('Ustavil si se {0} m pred črto, preveč.', Math.round(toGo))); s.gap = toGo; next(); }
    } else if (St.t === 'box') {
      const b = obj2(T, K, St), ux = P.x - b.x, uz = P.z - b.z, a = b.h + St.rot, lx = ux * Math.cos(a) + uz * Math.sin(a), lz = -ux * Math.sin(a) + uz * Math.cos(a);
      const inside = Math.abs(lx) < St.len / 2 - 0.4 && Math.abs(lz) < St.wid / 2 - 0.2, ok = St.rot ? (St.back ? ndot * Math.sign(-St.d) > 0.85 : Math.abs(ndot) > 0.85) : Math.abs(tdot) > 0.94;
      if (s.vmax > 1 && v < 0.3 && inside && ok) { if ((s.still += dt) > 0.4) next(); } else s.still = 0;
      if (St.rot === 0 && front > St.p + St.len / 2 + 25) return ksEnd(null, tr('Mimo okvirja: ustavi se v njem.'));
    } else if (St.t === 'lane') {
      if (s.prog >= St.p0 && s.prog <= St.p1 && d * St.side < 0.2) return ksEnd(null, tr('Čez sredino ceste: ostani v svojem pasu.'));
      if (s.prog > St.p1) next();
    } else if (St.t === 'end') {
      if (at(St.p)) { if (St.al && tdot < 0.9) return ksEnd(null, tr('Avto ni poravnan s cesto.')); next(); }
    } else if (St.t === 'wind' || St.t === 'eight') {
      const A = St.t === 'wind' ? obj2(T, K, { p: St.p, d: St.d, rot: 0 }) : obj2(T, K, { p: St.a[0], d: St.a[1], rot: 0 }), B = St.t === 'eight' ? obj2(T, K, { p: St.b[0], d: St.b[1], rot: 0 }) : null;
      const qa = ksAng(P.x, P.z, A), qb = B ? ksAng(P.x, P.z, B) : 0;
      if (s.wq) { s.wa += ksDA(s.wq[0], qa); s.wb += ksDA(s.wq[1], qb); } s.wq = [qa, qb];
      if (St.t === 'wind') { if (s.wa * Math.sign(-St.need) > 0.5 * Math.PI) return ksEnd(null, tr('Napačna smer: otok mora biti na levi.')); if (s.wa * Math.sign(St.need) >= Math.abs(St.need) && at(St.exit)) next(); }
      else if (Math.abs(s.wa) >= St.need && Math.abs(s.wb) >= St.need && Math.sign(s.wa) !== Math.sign(s.wb)) next();
    } else if (St.t === 'emerg') {
      if (s.board == null) {
        if (s.prog > St.p1) return ksEnd(null, tr('Prepočasi: do table je treba {0} km/h.', 80));
        if (s.prog >= St.p0 && v * 3.6 >= St.v) { s.board = front + St.dist; s.trig = s.prog; Render.setMarks(ksMarks(K, [{ s: K.s0 + s.board, kind: 'red', label: 'STOP' }])); Sfx.beep(880, 0.15, 0.15); showMsg(tr('ZAVIRAJ!'), 'slow', 1.2); }
      } else {
        if (front > s.board) return ksEnd(null, tr('Čez rdečo tablo: zaviraj takoj.'));
        if (v < 0.3) { s.gap = s.prog - s.trig; next(); }
      }
    }
    s.live = race.time + s.pen;
  }
  function obj2(T, K, o) { const w = ksXZ(T, K.s0 + o.p, o.d); return { x: w.x, z: w.z, h: w.h }; }
  function ksDone() { const s = school, K = s.K, v = K.val === 'time' ? race.time + s.pen : K.val === 'touch' ? s.nTouch : s.gap; ksEnd(v, ksVal(K, v) + (s.pen && K.val === 'time' ? ' ' + tr('(stožci +{0} s)', s.pen) : '')); }
  const ksVal = (K, v) => !Number.isFinite(v) ? '–' : K.val === 'time' ? Lang.dec(v.toFixed(1)) + ' s' : K.val === 'touch' ? String(v) + ' ' + tr('stožcev') : Lang.dec(v.toFixed(1)) + ' m';
  const ksPlaceOf = (K, v) => v == null || !Number.isFinite(v) ? 4 : v <= K.lim[0] ? 1 : v <= K.lim[1] ? 2 : v <= K.lim[2] ? 3 : 4;
  function ksHUD(s) {
    const K = s.K; if (!K) return '';
    const St = K.st[s.k] || {}, t = phase === 'racing' ? Lang.dec((race.time + s.pen).toFixed(1)) + ' s' : '';
    const what = St.t === 'line' ? tr('do črte {0} m', Math.max(0, Math.round(St.p - s.prog - (race.player.m.a || 0) - 0.9))) : St.t === 'emerg' ? (s.board == null ? tr('{0} km/h', Math.round(race.player.speed * 3.6)) : tr('ZAVIRAJ')) : tr(K.go);
    return (s.L.name + ' · ' + what + (t ? ' · ' + t : '')).toUpperCase();
  }
  function ksEnd(v, note) {
    const s = school, K = s.K, L = s.L; if (s.done) return; s.done = true;
    phase = 'done'; Sfx.setRunning(false); Input.setOptions({ autoGas: !!S.autoGas });
    const place = ksPlaceOf(K, v); careerSola('c', L.k, place);
    showMsg(place <= 3 ? tr('OPRAVLJENO!') : tr('NEUSPEŠNO'), place <= 3 ? 'gold' : 'slow', 2); Sfx.beep(place <= 3 ? 990 : 330, 0.2, 0.14);
    $('res-head').classList.remove('tt'); $('res-tt').classList.add('off'); $('res-laps').classList.add('off');
    $('res-pos').textContent = place <= 3 ? place + '.' : '\u2013';
    $('res-title').textContent = place <= 3 ? tr('Naloga opravljena') : tr('Naloga ni opravljena');
    $('res-sub').textContent = L.name + ' · ' + (track.def.name || K.track) + ': ' + note;
    $('res-table').querySelector('thead').innerHTML = '<tr><th>' + tr('Mesto') + '</th><th>' + tr('Cilj') + '</th></tr>';
    $('res-table').querySelector('tbody').innerHTML = K.lim.map((x, k) => '<tr' + (k + 1 === place ? ' class="me"' : '') + '><td>' + (k + 1) + '.</td><td>\u2264 ' + ksVal(K, x) + '</td></tr>').join('') +
      '<tr><td>' + tr('Tvoj rezultat') + '</td><td>' + ksVal(K, v) + '</td></tr>';
    $('res-restart').dataset.act = 'restart'; $('res-restart').textContent = tr('Ponovi nalogo'); $('res-replay').classList.add('off'); $('res-school').classList.add('off');
    showScreen('results');
  }

  /* ---------------- Prvič na cesti (the first start): a new player picks the controls (#s-prvi, #prvi-a), tries them on a short drive
     alone (the lesson 'prvi' of the driving school's frame: PRVI_T s on Štajerska, Avstrija, a wide circuit with run-off, in the
     player's own car, the racing line on), sees how it went (#prvi-b: again, other controls, the first race), then drives a first easy
     race (PRVI_LAPS laps, PRVI_AI rivals on Lahka, from PRVI_GRID-th on the grid, dry, the line on: prviOpts in newRace); its results
     show what comes next (#res-prvi: the career, the tracks, the driving school). On its own once: a plain start (no address after the
     page) of a browser that never kept the game's settings (prviFresh), nothing driven; again at the next start while unfinished
     (tdgp-prvi '0'); Preskoči or the first race note it seen ('1').
     Nastavitve → Prvič na cesti shows it again. ---------------- */
  const PRVI_TRACK = 'rbring', PRVI_T = 45, PRVI_LAPS = 2, PRVI_AI = 5, PRVI_GRID = 4;
  const PRVI_L = { id: 'prvi', track: PRVI_TRACK, name: 'Poskusna vožnja' };
  let prvi = null;   // the first race under way: { race: true } (newRace's options, the line, the results' next steps)
  const prviCan = () => prviFresh && !location.search && !location.hash && st.races + st.tt === 0 && !career && !Object.keys(schoolData).length;
  const prviDone = () => { Shramba.keep('tdgp-prvi', '1'); };
  function prviOpts1() {   // the test drive: alone, in the player's own car, no damage, dry
    const M = Core.MODELS[S.car];
    return { numAI: 0, playerGrid: 1, laps: 99, playerModel: M, playerUpg: Object.assign({}, upgOf(M.id)), playerSetup: Object.assign({}, setupOf(PRVI_TRACK)), playerColor: PLAYER_COLORS[colNow()], playerNum: carNum(),
      seed: 1, difficulty: 0, assist: S.assist, damage: 0, phys: physOf(), teza: S.teza, rain: 0, launch: false };
  }
  const prviOpts = () => prvi && prvi.race ? { numAI: PRVI_AI, playerGrid: PRVI_GRID, laps: PRVI_LAPS, difficulty: 0, rain: 0, weather: null, fuel: false, faults: false, rival: undefined } : {};
  function prviShow() {   // the controls: the three ways to drive, the chosen one marked; a pad: it can drive too
    $('prvi-a').classList.remove('off'); $('prvi-b').classList.add('off');
    for (const b of document.querySelectorAll('#prvi-a [data-act="prvi-ctl"]')) b.classList.toggle('sel', b.dataset.v === S.control);
    $('prvi-pad').classList.toggle('off', !(Input.pad && Input.pad.on));
    refreshSegs(); showScreen('prvi');   // (the language switch at the top: Slovenščina or English, the game's language; a foreign player's first screen)
  }
  function prviCtl(v) { if (!CTRL_NAME[v]) return; setOption('control', v); for (const b of document.querySelectorAll('#prvi-a [data-act="prvi-ctl"]')) b.classList.toggle('sel', b.dataset.v === S.control); }
  function prviTest() {   // the test drive (the driving school's frame: schoolStep, schoolHUD; prviTestEnd at PRVI_T s)
    if (S.control === 'tilt') enableTilt(true);
    Comm.unlock(); champRun = false; qual = null; prvi = null;
    ensureTrack(PRVI_TRACK, () => { school = { L: PRVI_L }; newRace(); });
  }
  function prviTestEnd() {   // the drive over: how it went, over the car standing on the track
    const s = school; s.done = true;
    phase = 'done'; Sfx.setRunning(false); Input.setOptions({ autoGas: !!S.autoGas });
    $('prvi-b-t').textContent = tr('Prevoženo {0} km, najvišja hitrost {1} km/h, upravljanje: {2}.', Lang.dec((s.km || 0).toFixed(1)), Math.round(s.vmax || 0), tr(CTRL_NAME[S.control] || 'Tipke'));
    $('prvi-a').classList.add('off'); $('prvi-b').classList.remove('off');
    showScreen('prvi');
  }
  function prviRace() {   // the first race (from here on the first start is seen)
    prviDone();
    if (S.control === 'tilt') enableTilt(true);
    Comm.unlock(); champRun = false; school = null; qual = null;
    S.track = PRVI_TRACK; save(); refreshSegs();
    prvi = { race: true };
    ensureTrack(PRVI_TRACK, () => newRace());
  }
  function prviSkip() { prviDone(); if (race) toTitle(); else showScreen('title'); }
  // the results of the first race: what comes next
  function resPrvi() { const el = $('res-prvi'); if (el) el.classList.toggle('off', !(prvi && prvi.race && race && race.player && race.player.finished)); }

  // Dosežki (profil igralca b3, a2): the km of the last 8 weeks as a graph (this week gold), the wins and the favourite track as two tiles, the
  // rest of the numbers below; the achievements as a list with progress, the nearest to unlock on top, the unlocked at the end (newest first)
  function buildStatsScreen() {
    const hm = (t) => { const h = Math.floor(t / 3600), m = Math.floor(t % 3600 / 60); return h ? tr('{0} h {1} min', h, m) : tr('{0} min', m); };
    const w0 = wkOf(Date.now()), W = [];
    for (let i = 7; i >= 0; i--) { const d = new Date(w0); d.setDate(d.getDate() - 7 * i); W.push({ d, km: st.wk[wkKey(d)] || 0, now: i === 0 }); }
    const wMax = Math.max(1, ...W.map(w => w.km)), wSum = W.reduce((x, w) => x + w.km, 0);
    const graph = '<div class="st-card"><div class="st-card-h"><span>' + tr('Kilometri na teden') + '</span><b>' + kmTxt(wSum * 1000, 0) + ' km</b></div><div class="st-wk">' +
      W.map(w => '<div class="st-wk-c' + (w.now ? ' now' : '') + '" title="' + kmTxt(w.km * 1000, 1) + ' km"><i style="height:' + Math.round(w.km / wMax * 100) + '%"></i><span>' +
        w.d.toLocaleDateString(Lang.locale, { day: 'numeric', month: 'numeric' }) + '</span></div>').join('') + '</div><div class="st-wk-n">' + tr('zadnjih 8 tednov') + '</div></div>';
    // the favourite track: the most races and time trials to the line, a track's variants (def.variantOf) counted on its card
    let fav = null, favN = 0;
    for (const d of trackCards()) { const n = [d].concat(Core.TRACKS.filter(x => x.variantOf === d.id)).reduce((x, v) => x + (st.tracks[v.id] || 0), 0); if (n > favN) { fav = d; favN = n; } }
    const fn = fav ? String(Lang.of(fav, 'name')) : '', fc = fn.lastIndexOf(', ');
    const tiles = '<div class="st-tiles"><div class="st-tile"><span>' + tr('Zmage') + '</span><b>' + st.wins + '</b><em>' + (st.races ? tr('{0} % dirk', Math.round(st.wins / st.races * 100)) : tr('še brez dirke')) + '</em></div>' +
      '<div class="st-tile"><span>' + tr('Najljubša proga') + '</span>' + (fav ? '<b class="st-fav">' + esc(fc > 0 ? fn.slice(0, fc) : fn) + '</b><em>' + esc(fc > 0 ? fn.slice(fc + 2) + ' · ' : '') + tr('dirke: {0}', favN) + '</em>'
        : '<b class="st-fav">–</b><em>' + tr('še nobene končane dirke') + '</em>') + '</div></div>';
    const rows = [['Prevoženo', kmTxt(st.km * 1000, 1) + ' km'], ['Čas vožnje', hm(st.time)], ['Dirke', st.races], ['Stopničke', st.podiums], ['Prva štartna mesta', st.poles], ['Najhitrejši krogi', st.fl],
      ['Kronometri', st.tt], ['Medalje', MEDAL_ICON[0] + ' ' + st.gold + '  ' + MEDAL_ICON[1] + ' ' + st.silver + '  ' + MEDAL_ICON[2] + ' ' + st.bronze], ['Naslovi prvaka', st.titles], ['Pobegi policiji', st.escapes], ['Dirke s prijatelji', st.online],
      ['Najvišja hitrost', Math.round(st.vmax) + ' km/h'], ['Najdaljši skok', Math.round(st.jump) + ' m'], ['Najdaljše drsenje', Lang.dec(st.drift.toFixed(1)) + ' s'], ['Proge', trackCards().filter(droveCard).length + '/' + trackCards().length]];
    // the achievements: each with its progress (0..1); locked with progress first (the nearest on top), then locked without, then unlocked (newest first)
    const A = ACH.map((a, i) => { const d = st.ach[a[0]], p = !d && a[3] ? a[3]() : null; return { a, i, d, p, f: d ? 1 : p && p[1] > 0 ? Math.max(0, Math.min(0.999, p[0] / p[1])) : 0 }; });
    const rank = (x) => x.d ? 2 : x.f > 0 ? 0 : 1;
    A.sort((x, y) => rank(x) - rank(y) || (x.d ? y.d - x.d : y.f - x.f) || x.i - y.i);
    const n = A.filter(x => x.d).length;
    $('stats-body').innerHTML = graph + tiles + '<div class="st-grid">' + rows.map(([k, v]) => '<div class="st-cell"><b>' + v + '</b><span>' + tr(k) + '</span></div>').join('') + '</div>' +
      '<p class="ltab-h">' + tr('Dosežki {0}/{1}', n, ACH.length) + '</p><div class="ach-list">' + A.map(({ a, d, p, f }) =>
        '<div class="ach' + (d ? ' got' : '') + '"><i>' + (d ? '\u{1F3C6}' : '\u{1F512}') + '</i><div><b>' + tr(a[1]) + '</b><span>' + tr(a[2]) + (d ? ' · ' + new Date(d).toLocaleDateString(Lang.locale) : p ? ' (' + (a[0].startsWith('km') ? kmTxt(p[0] * 1000, 1) : Math.floor(p[0])) + '/' + p[1] + ')' : '') + '</span>' +
        (d ? '' : '<div class="ach-bar"><i style="width:' + Math.round(f * 100) + '%"></i></div>') + '</div></div>').join('') + '</div>';
    $('stats-body').scrollTop = 0;
  }
  /* ---------------- PIKES PEAK: race classes, the summit ceremony, TV splits ---------------- */
  // Classes as at the real race, from the car's performance (Core.MODELS): the formula (735 kW, wings) and the TAIFUN LM prototype Unlimited;
  // the AWD cars (BURJA R7, VORTEX, STRELA EV, SAMUM 4x4) Open; the quick rear-driven road cars (STREGA, KAZE, VIHAR V8) Pikes Peak Open;
  // the light hatchback PICO Time Attack 1. A registered vehicle (js/cars) names its own (def.pk; the LEV S Time Attack 1).
  // Each class keeps its own top 5 in the track's records (R0.pkCls[class], per physics and weather like the rest of the record). Times set
  // before the classes (R0.board) go, once, into the class of the car they were set with. The overall board, best time and ghost are as they were.
  // At each checkpoint: the TV pill (split time, the difference to the class best run's split) and the CP1-CP4 bar (#h-sec); at the summit
  // the ceremony (#pk-cer) for the 4.2 s before the results. Only a Pikes Peak time trial alone (never online).
  const PK_CLS = [{ id: 'unl', name: 'Unlimited' }, { id: 'open', name: 'Open' }, { id: 'ppo', name: 'Pikes Peak Open' }, { id: 'ta1', name: 'Time Attack 1' }];
  const PK_CAR = { formula: 'unl', lm: 'unl', rally: 'open', vortex: 'open', ev: 'open', truck: 'open', strega: 'ppo', kaze: 'ppo', muscle: 'ppo', pico: 'ta1' };
  const pk = { on: false, cls: null, best: null };
  const pkIs = (d) => !!d && d.theme === 'pikes';   // (Pikes Peak on asphalt, 'pikes', and on its historic gravel road, 'pikesg': each with its own records, boards, medals and legend)
  // Pikes Peak's road on the track menu: one card, the road a choice on it (Cesta: asfalt / makadam, S.pkRoad); the variants (def.variantOf) have no card of their own
  const pkRoads = (d0) => Core.TRACKS.filter(x => x.variantOf === d0.id);
  const pkRoadDef = (d0) => { const V = pkRoads(d0); return V.length ? V.find(x => x.id === S.pkRoad) || d0 : d0; };
  const pkGrav = (d) => !!d && d.roadSurface === 'makadam';
  function pkRoadCard(d0, d, sel, desc, modeSeg) {
    return '<div class="track-card modes' + sel + '" data-track="' + d.id + '" role="button" tabindex="0"><canvas></canvas><div class="tc-head"><h3>' + Lang.of(d0, 'name') + '</h3>' +
      '<div class="seg tc-mode" data-set="pkRoad" role="group" aria-label="' + tr('Cesta') + '">' + [d0].concat(pkRoads(d0)).map(x => '<button data-v="' + x.id + '" data-track="' + x.id + '" class="' + (x === d ? 'sel' : '') + '"' +
      (pkGrav(x) ? ' title="' + tr('Zgodovinska makadamska cesta (do 2011)') + '">' + tr('Makadam') : ' title="' + tr('Današnja asfaltna cesta') + '">' + tr('Asfalt')) + '</button>').join('') + '</div>' + (modeSeg || '') + '</div>' + desc + '</div>';
  }
  function pkClsOf(carId, carName) {   // (an unknown car: by its power and drive; an entry with no known car: Open, the class of the game's own car)
    const M = Core.heirOf(Core.MODELS.find(m => m.id === carId) || Core.MODELS.find(m => m.name === carName));   // (a retired model: its heir's class)
    const id = !M ? 'open' : PK_CAR[M.id] || (M.def && M.def.pk) || (M.kw >= 500 ? 'unl' : M.drive === 'AWD' ? 'open' : M.kw >= 260 ? 'ppo' : 'ta1');   // (a registered vehicle: its def's class)
    return PK_CLS.find(c => c.id === id);
  }
  function pkBoards(R0) {   // the class boards of a record: made from its overall board the first time, kept clean and sorted
    if (!isObj(R0.pkCls)) { R0.pkCls = {}; for (const e of Array.isArray(R0.board) ? R0.board : []) { const c = pkClsOf(e.carId, e.car).id; (R0.pkCls[c] || (R0.pkCls[c] = [])).push(e); } }
    for (const c of PK_CLS) { const a = R0.pkCls[c.id]; R0.pkCls[c.id] = Array.isArray(a) ? a.map(boardEntry).filter(e => e).sort((x, y) => x.time - y.time).slice(0, 5) : []; }
    return R0.pkCls;
  }
  const pkTag = (c) => '<span class="pk-cls pk-' + c.id + '">' + esc(c.name) + '</span>';
  function pkTrackTag(r, d) {   // the track card: the class of the chosen car and its best time
    const M = Core.MODELS[S.car], c = pkClsOf(M.id), b = pkBoards(r)[c.id][0];
    return (pkGrav(d) ? '<div class="tmeta pk-meta">' + tr('Cesta: makadam (zgodovinska, do 2011)') + '</div>' : '') + '<div class="tmeta pk-meta">' + tr('Razred {0} {1}', pkTag(c), esc(M.name)) + (b ? tr(' · rekord razreda {0}', fmt(b.time, true)) : tr(' · v razredu še ni časa')) + '</div>' + pkCardMed(r, c, d);   // (+ the class's medal times)
  }
  function pkStart() {   // newRace (after hxStart)
    const on = pk.on = !!race.timeTrial && pkIs(track.def) && !(mp && mp.race), H = $('h-sec');
    $('hud').classList.toggle('pkc', on); $('pk-cer').className = ''; $('hud').classList.remove('pkleg');
    while (H.children.length > 3) H.lastChild.remove();
    if (!on) return;
    pk.cls = pkClsOf(Core.MODELS[S.car].id);
    const b = pkBoards(rec(track.def.id))[pk.cls.id][0]; pk.best = b ? { time: b.time, splits: b.splits.slice() } : null;
    { const mv = Render.world && Render.world.dyn.pkMov; if (mv) mv.best = pk.best ? pk.best.splits.slice() : null; }   // (the world's LED split boards: the class best run's splits)
    while (H.children.length < track.cpS.length) H.appendChild(document.createElement('i'));
    [...H.children].forEach((el, j) => { el.innerHTML = '<small>CP' + (j + 1) + '</small>\u2013'; el.className = ''; });
    const el = $('h-pkcls'); el.textContent = pk.cls.name.toUpperCase(); el.className = 'h-lbl pk-' + pk.cls.id;
    pk7Start();   // (the chosen ghost, the corner warnings)
  }
  // the course flyover (prelet proge; Render.pkFly films it) on Pikes Peak, Katu-Jaryk and Kotor (def.fly): a TV sweep along the course with captions at the famous places, during
  // the race's intro before the lights (the race clock starts after it, the race is not touched). At a fresh start from the menus only:
  // not online, not after Ponovi, not with the setting off. A tap, a click, any key or pad button skips it (the input is used up by that)
  const pkF = { on: false, fresh: false, k: -2, eat: 0, bound: false };
  function pkFlyStart(ok) {
    pkFlyEnd();
    const fresh = pkF.fresh; pkF.fresh = false;
    if (!ok || !fresh || !(pkIs(track.def) || track.def.fly) || !+S.pkFly || !Render.pkFly || !Render.pkFly.at(0)) return;
    if (!pkF.bound) { pkF.bound = true;
      const eat = (e) => { e.stopImmediatePropagation(); if (e.cancelable) e.preventDefault(); };
      window.addEventListener('keydown', (e) => { if (!pkF.on || screen !== 'none' || paused) return; if (!e.repeat) pkFlySkip(); eat(e); }, true);
      window.addEventListener('pointerdown', (e) => { if (!pkF.on || screen !== 'none' || paused) return; pkFlySkip(); pkF.eat = performance.now() + 700; eat(e); }, true);
      window.addEventListener('click', (e) => { if (performance.now() < pkF.eat) { pkF.eat = 0; eat(e); } }, true); }   // (the tap's click: not a pause as well)
    pkF.on = true; pkF.k = -2; introLen += Render.pkFly.DUR;
    Render.pkFly.warm();   // (every shader of the world now, while the screen still changes over from the menu: none compiles mid-flight)
    Render.setShot(Render.pkFly.at(0).shot); $('hud').classList.add('shot'); document.body.classList.add('pkfly');
    pkFlyCap(0);   // (the first place's caption at once, still hidden: not the last flyover's until it shows at 0.15 s)
    pkFlyStep();
  }
  function pkFlyCap(k) {   // the caption of place k: its name and height
    const C = Render.pkFly.caps, c = C[k], el = $('pk-fly'), al = track.def.alt, a = al && !k ? al[0] : al && k === C.length - 1 ? al[1] : track.altAt(track.hy[track.idx(c.s)]);   // (the start's and the finish's: as the HUD shows them)
    el.children[1].textContent = Lang.place(c.n); el.children[2].textContent = a != null ? numDot(al ? clamp(a, ...altSpan(track.def)) : a) + ' m' : '';   // (a descent: its alt falls)
  }
  function pkFlyStep() {   // updatePhase, in the intro: the shot and its caption at this moment
    const o = Render.pkFly.at(phaseT), el = $('pk-fly');
    if (!o || phaseT >= Render.pkFly.DUR) { pkFlyEnd(); return; }
    if (o.k !== pkF.k && o.k >= 0) pkFlyCap(o.k);
    pkF.k = o.k; el.className = 'show';
    el.style.opacity = Math.min(1, phaseT / 0.3, (Render.pkFly.DUR - phaseT) / 0.3).toFixed(2);
    const a = o.k >= 0 ? o.a.toFixed(2) : '0'; el.children[1].style.opacity = a; el.children[2].style.opacity = a;
  }
  function pkFlyEnd() {   // the flyover over (or skipped, or a new race): the game's camera, the HUD back
    if (!pkF.on) return;
    pkF.on = false; $('pk-fly').className = ''; document.body.classList.remove('pkfly'); shotOff(); Render.pkFly.end();
  }
  function pkFlySkip() { if (!pkF.on) return; if (phase === 'intro' && phaseT < Render.pkFly.DUR) phaseT = Render.pkFly.DUR; pkFlyEnd(); }   // (the usual 1.3 s of the intro, then the lights)
  const pkSplit = (k) => pk.best && posNum(pk.best.splits[k]) ? pk.best.splits[k] : NaN;   // the class best run's time at checkpoint k (0-based)
  function pkSplitHUD(k, t, d, has) {   // checkpoint k (1-based) at time t, d: against the class best run's split there
    const el = $('h-split'), c = has ? dCls(d) : 'even';
    el.innerHTML = '<b>CP' + k + '</b><span>' + fmt(t) + '</span>' + (has ? '<em class="' + c + '">' + sgn(d) + '</em>' : '<em class="even">' + esc(pk.cls.name) + '</em>');
    el.className = 'show pk ' + c;
    const cell = $('h-sec').children[k - 1];
    if (cell) { const a = Math.abs(d); cell.innerHTML = '<small>CP' + k + '</small>' + (has ? (d < 0 ? '\u2212' : '+') + (a >= 60 ? fmt(a).slice(0, -4) : a.toFixed(a < 10 ? 2 : 1)) : secTxt(t)); cell.className = has ? (d < 0.0005 ? 'pkf' : 'pks') : 'pkn'; }
  }
  function pkFinish(R0, e) {   // ttFinish: the run into its class board (stored); its place there and the class best before it
    const B = pkBoards(R0), c = pk.cls, a = B[c.id], prev = a[0] ? a[0].time : 0, mp0 = pkMeds(R0, track.def)[c.id], m0 = mp0 != null ? mp0 : -1;
    a.push(e); a.sort((x, y) => x.time - y.time); const rank = a.indexOf(e) + 1; B[c.id] = a.slice(0, 5);
    const med = pkMedOf(pkMedSet(track.def)[c.id], e.time), newMed = med >= 0 && (m0 < 0 || med < m0); if (newMed) R0.pkMed[c.id] = med;   // (the class's best medal, kept with its board)
    saveRecords();
    return { cls: c, rank, prev, newCB: !prev || e.time < prev, med, newMed };
  }
  const pkPlace = (p) => p.rank <= 5 ? tr('{0} v razredu {1}', Lang.ord(p.rank), pkTag(p.cls)) : tr('Izven prvih 5 v razredu {0}', pkTag(p.cls));
  const pkDiff = (r) => { const p = r.pk, d = r.time - p.prev;
    return !p.prev ? tr('Prvi čas v razredu') : p.newCB ? tr('{0} pod prejšnjim rekordom razreda ({1})', '<span class="fast">' + sgn(d) + '</span>', fmt(p.prev, true)) : tr('{0} za rekordom razreda ({1})', '<span class="slow">' + sgn(d) + '</span>', fmt(p.prev, true)); };
  function pkCeremony(r) {   // the summit: the chequered flag, the time, the place in the class, the record badge, the difference to the class best
    const p = r.pk, el = $('pk-cer'); if (!p) return;
    $('h-msg').className = ''; msgT = 0; $('h-ttsp').className = ''; $('h-split').className = ''; $('h-split').textContent = ''; splitT = 0;   // (the ceremony has it all)
    const alt = track.def.alt ? numDot(track.def.alt[1]) + ' m' : '';
    el.innerHTML = '<div class="pkc-flag"><i></i></div><div class="pkc-top">' + tr('VRH') + (alt ? ' · ' + alt : '') + '</div>' +
      '<div class="pkc-time">' + fmt(r.time, true) + '</div><div class="pkc-pos">' + (p.rank === 1 ? '\u{1F3C6} ' : '') + pkPlace(p) + '</div>' +
      (p.newCB ? '<div class="pkc-rec">' + tr(p.prev ? 'NOV REKORD RAZREDA' : 'PRVI REKORD RAZREDA') + '</div>' : r.newPB ? '<div class="pkc-rec">' + tr('NOV OSEBNI REKORD') + '</div>' : '') +
      '<div class="pkc-d">' + pkDiff(r) + '</div>' + pkCerMed(r);
    el.className = 'show' + (p.newCB ? ' rec' : '');
  }
  function pkResults(r) {   // the results screen: the class line under the overall one, the class top 5 above the overall board
    const p = r.pk; $('pk-cer').className = ''; if (!p) return;
    $('res-sub').innerHTML += '<br>' + pkPlace(p) + ' · ' + pkDiff(r) + '.<br>' + pkMedLine(p, r.time);
    const hs = $('res-tt').querySelectorAll('.ltab-h'), h = hs[hs.length - 1], b = pkBoards(rec(track.def.id))[p.cls.id];
    if (h) h.insertAdjacentHTML('beforebegin', '<p class="ltab-h">' + tr('Razred {0} · najboljših 5', esc(p.cls.name)) + '</p><table class="ltab b"><thead>' + ttHead() + '</thead><tbody>' + boardRows(b, r.entry) + '</tbody></table>');
  }
  const pkClsCars = (c) => { const L = ORDER.map(i => Core.MODELS[i]).filter(m => pkClsOf(m.id) === c); return L.slice(0, 4).map(m => esc(m.name)).join(', ') + (L.length > 4 ? tr(' in še {0}', L.length - 4) : ''); };   // (a class's cars: the first four, how many more)
  function pkBoardHTML(r, d) {   // Lestvica: the top 5 of each class
    const B = pkBoards(r);
    const Md = pkMeds(r, d), A = pkMedSet(d);
    return PK_CLS.map(c => '<p class="ltab-h">' + tr('{0} najboljših 5', pkTag(c)) + '</p><p class="pk-medl">' + pkMedTxt(A[c.id]) + ' · ' + (Md[c.id] != null ? tr('tvoja najboljša {0}', MEDAL_ICON[Md[c.id]]) : tr('še brez medalje')) + '</p>' + (B[c.id].length ? '<table class="ltab b"><thead>' + ttHead() + '</thead><tbody>' + boardRows(B[c.id], null) + '</tbody></table>' : '<p class="board-empty">' + tr('V tem razredu še ni časov ({0}).', pkClsCars(c)) + '</p>')).join('');
  }
  /* ---------------- PIKES PEAK: corner warnings, medals per class, the legend ghost ---------------- */
  // Medals per class, dry and wet, in summer and in winter (s): measured with the autopilot (Core.aiControl, assist 2, no upgrades, as tests/races.test.js drives)
  // on the fastest car of each class: dry FORMULA ORKAN 164.26, BURJA R7 182.30, STREGA MR 186.80, LEV S 184.27 (VORTEX 185.13,
  // KAZE 189.19, PICO 186.12); wet (a third less grip, brakes 30 % weaker: docs/dez-sneg.md) FORMULA ORKAN 200.35, STRELA EV 212.92,
  // STREGA MR 227.45, LEV S 222.46 (Time Attack 1's set on the retired model at index 5: 184.58 in the dry, 222.46 in the rain).
  // In winter (the cold tarmac, 30 % less grip: docs/dez-sneg.md) FORMULA ORKAN 194.03, STRELA EV 206.52, STREGA MR 219.86, LEV S 215.29; in the snow 242.89, 254.24, 274.29, 267.61.
  // Gold ~1.5 % under that run, silver ~2.5 % over it, bronze ~8 % over.
  // The class's best medal is kept with its board (R0.pkMed[class] 0 gold .. 2 bronze; the board's best time counts too).
  // These are the physics Klasična's; Nova's are changed by as much as the class's fastest run takes longer or shorter in it (Core.medalClass, tools/medalje-nova.mjs).
  const PK_MED = { unl: [161, 168, 177], open: [176, 183, 193], ppo: [183, 191, 201], ta1: [181, 189, 199] }, PK_MED_WET = { unl: [197, 205, 216], open: [209, 218, 229], ppo: [224, 233, 245], ta1: [219, 228, 240] };
  const PK_MED_WIN = { unl: [191, 198, 209], open: [203, 211, 223], ppo: [216, 225, 237], ta1: [212, 220, 232] }, PK_MED_WIN_WET = { unl: [239, 248, 262], open: [250, 260, 274], ppo: [270, 281, 296], ta1: [263, 274, 289] };
  const PK_LEG = { unl: 'formula', open: 'ev', ppo: 'merjasec', ta1: 'levs' };   // the legend's car: the class's fastest on the autopilot
  // The historic gravel road ('pikesg', the same way measured): dry FORMULA ORKAN 211.86 (TAIFUN LM 221.97), SAMUM 4x4 192.18 (STRELA EV 198.32, BURJA R7
  // 198.98, VORTEX 200.95), STREGA MR 210.10 (KAZE 212.49, VIHAR V8 221.37), the retired model at index 5 203.70 (PICO 204.66); wet 290.82, 232.16, 273.34, 260.74. On the
  // loose gravel the 4x4 truck is the fastest car of all and the slicks of the Unlimited cars hold them back; in winter (snow on the gravel, the rain adds nothing)
  // FORMULA ORKAN 389.42, SAMUM 4x4 282.06, STREGA MR 356.68, LEV S 335.32
  const PK_MED_G = { unl: [208, 217, 228], open: [189, 196, 207], ppo: [206, 215, 226], ta1: [200, 208, 219] }, PK_MED_G_WET = { unl: [286, 298, 314], open: [228, 237, 250], ppo: [269, 280, 295], ta1: [256, 267, 281] };
  const PK_MED_G_WIN = { unl: [383, 399, 420], open: [277, 289, 304], ppo: [351, 365, 385], ta1: [330, 343, 362] };
  const PK_LEG_G = { unl: 'formula', open: 'truck', ppo: 'merjasec', ta1: 'levs' };   // (Time Attack 1: the retired model's heir, LEV S, as on the asphalt)
  const PK_MEDS = { '': PK_MED, '-wet': PK_MED_WET, '-winter': PK_MED_WIN, '-winter-wet': PK_MED_WIN_WET }, PK_MEDS_G = { '': PK_MED_G, '-wet': PK_MED_G_WET, '-winter': PK_MED_G_WIN, '-winter-wet': PK_MED_G_WIN };
  const pkMedW = (d, w) => { const k = w.replace('-nova', ''), A = (pkGrav(d) ? PK_MEDS_G : PK_MEDS)[k]; return k === w ? A : Core.medalClass(d.id, A, /wet/.test(k), /winter/.test(k)); };   // (the medal times of a road; w: '', '-wet', '-winter' or '-winter-wet', as the records' keys, in the physics Nova with '-nova' after it)
  const pkLegCar = (d, c) => (pkGrav(d) ? PK_LEG_G : PK_LEG)[c];
  if (!['best', 'legend', 'off'].includes(S.pkGhost)) S.pkGhost = S.ghost ? 'best' : 'off';   // Duh: moj najboljši / legenda / brez (first time: as the ghost setting)
  const pkW = (d) => (winRec(d) ? '-winter' : '') + (wetRec(d) ? '-wet' : '') + (medPhys(d) === 'nova' ? '-nova' : '');   // (a Pikes road's weather, season and physics, as the keys of its medals and legends)
  const pkMedSet = (d) => pkMedW(d, pkW(d));
  const pkMedOf = (A, t) => t > 0 ? A.findIndex(x => t <= x) : -1;
  const pkMs = (t) => Math.floor(t / 60) + ':' + String(Math.round(t % 60)).padStart(2, '0');
  const pkMedTxt = (A) => A.map((t, k) => MEDAL_ICON[k] + ' ' + pkMs(t)).join(' · ');
  function pkMeds(R0, d) {   // the best medal of each class (stored, or from the class board's best time)
    const A = pkMedSet(d), B = pkBoards(R0), o = isObj(R0.pkMed) ? R0.pkMed : {}, m = {};
    for (const c of PK_CLS) { let k = [0, 1, 2].includes(o[c.id]) ? o[c.id] : -1; const b = B[c.id][0], kb = b ? pkMedOf(A[c.id], b.time) : -1; if (kb >= 0 && (k < 0 || kb < k)) k = kb; if (k >= 0) m[c.id] = k; }
    return (R0.pkMed = m);
  }
  function pkCardMed(r, c, d) {   // the track card: the medal times of the chosen car's class, the one already won; the ghost's row, the legend made ready
    const k = pkMeds(r, d)[c.id], sel = S.track === d.id, row = $('pk-gh-row');
    if (row) row.classList.toggle('off', !sel);
    if (sel && S.pkGhost === 'legend') pkLegWarm(c.id, pkW(d), d);
    return '<div class="tmeta pk-meta pk-medl">' + pkMedTxt(pkMedSet(d)[c.id]) + (k != null ? tr(' · tvoja {0}', MEDAL_ICON[k]) : '') + '</div>';
  }
  const pkMedName = (k) => tr(MEDAL[k]);   // (Zlata medalja ...)
  function pkMedLine(p, t) {   // results: the medal won in the class, and how far the next one was
    const A = pkMedSet(track.def)[p.cls.id], k = p.med, n = k < 0 ? 2 : k - 1;
    return (k >= 0 ? MEDAL_ICON[k] + ' ' + tr('{0} v razredu {1}', pkMedName(k), esc(p.cls.name)) + (p.newMed ? tr(' (nova najboljša)') : '') : tr('Brez medalje v razredu {0}', esc(p.cls.name))) +
      (n >= 0 ? tr(k < 0 ? ' · do brona {0} ({1})' : n === 0 ? ' · do zlata {0} ({1})' : ' · do srebra {0} ({1})', pkMs(A[n]), '<span class="slow">' + sgn(t - A[n]) + '</span>') : '') + '.';
  }
  function pkCerMed(r) {   // the summit ceremony: the medal (or how far bronze was)
    const p = r.pk, k = p.med;
    if (k >= 0) { Comm.say('medal', { medal: MEDAL_EN[k] }, 3, { ttl: 9000 }); return '<div class="pkc-med m' + k + '"><i>' + MEDAL_ICON[k] + '</i><span>' + tr(MEDAL[k]).toUpperCase() + (p.newMed ? '<small>' + tr('nova najboljša v razredu') + '</small>' : '') + '</span></div>'; }
    const B = pkMedSet(track.def)[p.cls.id][2];
    return '<div class="pkc-med none">' + tr('Do brona {0} še {1}', pkMs(B), sgn(r.time - B)) + '</div>';
  }
  // The legend (Duh: legenda): the autopilot's run with the class's legend car, sampled like a ghost and put on the gold clock (sample j
  // is the run at j * GH_DT * run / gold), so it crosses the line on the gold time. Made once per class, weather and season, a slice at a time
  // while the menus are up (the rest at the start, if it is not ready), with its own seeded random numbers (the same run every time; the
  // game's untouched), on a race of its own (the race driven is never touched); kept in localStorage (tdgp-pklegend-*). Not a record.
  const PK_LEG_V = 1, pkLeg = { mem: {}, job: null };
  const pkLegKey = (c, w, d) => 'tdgp-pklegend-' + (d.id !== 'pikes' ? d.id + '-' : '') + c + '-' + pkLegCar(d, c) + w;   // (the car in the key: a new legend car makes a new run; the road: the gravel's runs apart, the asphalt's keep their old keys; w as pkW, the summer's and Klasična's keys as before)
  const pkLegTrk = (T) => Math.round(T.len * 10) + '/' + T.N;   // (the road it was driven on)
  function pkLegGet(c, w, d) {   // the legend's run on road d, or null when it is not made yet
    const key = pkLegKey(c, w, d), T = getTrack(d.id), gold = pkMedW(d, w)[c][0];
    if (pkLeg.mem[key]) return pkLeg.mem[key];
    let o = null; try { o = JSON.parse(localStorage.getItem(key) || 'null'); } catch (_) { return null; }
    if (!isObj(o) || o.v !== PK_LEG_V || o.trk !== pkLegTrk(T) || o.t !== gold || !(o.n >= 2 && o.n <= GH_MAX) || typeof o.d !== 'string' || !Array.isArray(o.q0) || o.q0.length !== 3) return null;
    let b; try { b = atob(o.d); } catch (_) { return null; }
    if (b.length !== o.n * GH_CH * 2) return null;
    const u = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) u[i] = b.charCodeAt(i);
    const a = new Int16Array(u.buffer), f = new Float32Array(o.n * GH_CH), q = o.q0.map(v => +v || 0);
    for (let k = 0; k < o.n; k++) { const i = k * GH_CH; for (let ch = 0; ch < 3; ch++) { q[ch] += a[i + ch]; f[i + ch] = q[ch] / 100; } for (let ch = 3; ch < 7; ch++) f[i + ch] = a[i + ch] / 1e4; }
    return (pkLeg.mem[key] = { n: o.n, t: gold, M: modelById(pkLegCar(d, c)), color: 0xe0b22a, stripe: true, f, lap: false, leg: true });
  }
  function pkLegRun(J, ms) {   // the legend's run for about ms milliseconds; true when it is over (made and kept, or given up)
    const r = J.r, P = r.player, t0 = performance.now(), orig = Math.random, cap = 420;
    Math.random = J.rnd;
    try {
      while (!P.finished && r.time < cap) {
        for (let n = 0; n < 120 && !P.finished && r.time < cap; n++) {
          Core.aiControl(P, r, STEP); r.step(STEP);
          if (P.stuckT > 3 || P.wrongT > 3) r.rescue(P);
          const t1 = r.time, tp = t1 - STEP;
          while (J.n < GH_MAX && J.n * GH_DT <= t1 + 1e-9) { ghPose(P, J.f, J.n, clamp((J.n * GH_DT - tp) / STEP, 0, 1)); J.n++; }
        }
        if (performance.now() - t0 > ms) break;
      }
    } finally { Math.random = orig; }
    if (!P.finished && r.time < cap) return false;
    if (pkLeg.job === J) pkLeg.job = null;
    if (!P.finished || J.n < 2) return true;   // (never got there: no legend)
    if (J.n < GH_MAX) { ghPose(P, J.f, J.n, 1); J.n++; }
    const gold = pkMedW(J.d, J.w)[J.c][0], q = P.finishTime / gold, n = Math.min(GH_MAX, Math.floor(gold / GH_DT) + 2), F = J.f, L = J.n - 1, f = new Float32Array(n * GH_CH);
    for (let j = 0; j < n; j++) { const u = Math.min(L, j * q), k = Math.min(L - 1, Math.floor(u)), a = u - k, o = k * GH_CH, p = o + GH_CH, w = j * GH_CH;
      for (let ch = 0; ch < GH_CH; ch++) f[w + ch] = ch === 3 ? F[o + 3] + Core.wrapPi(F[p + 3] - F[o + 3]) * a : F[o + ch] + (F[p + ch] - F[o + ch]) * a; }
    const key = pkLegKey(J.c, J.w, J.d), e = ghEncode({ n, f });
    pkLeg.mem[key] = { n, t: gold, M: modelById(pkLegCar(J.d, J.c)), color: 0xe0b22a, stripe: true, f, lap: false, leg: true };
    if (e) try { localStorage.setItem(key, JSON.stringify({ v: PK_LEG_V, trk: pkLegTrk(r.track), t: gold, car: pkLegCar(J.d, J.c), n, q0: e.q0, d: e.d })); } catch (_) { }
    return true;
  }
  function pkLegJob(c, w, d) {   // a new run of the legend (its own race on the Pikes Peak road d; the one driven is never touched)
    let s = 97; const rnd = () => { s = (s * 16807) % 2147483647; return s / 2147483647; }, orig = Math.random; let r;
    Math.random = rnd; try { r = new Core.Race(getTrack(d.id), { numAI: 0, playerGrid: 1, laps: 1, playerModel: modelById(pkLegCar(d, c)), assist: 2, phys: /nova/.test(w) ? 'nova' : 'cs', seed: 7, difficulty: 1, rain: /wet/.test(w) ? 1 : 0, winter: /winter/.test(w), damage: 0, tt: true }); r.start(); } finally { Math.random = orig; }
    return (pkLeg.job = { c, w, d, r, f: new Float32Array(GH_MAX * GH_CH), n: 0, rnd });
  }
  const pkLegIs = (J, c, w, d) => !!J && J.c === c && J.w === w && J.d === d;
  function pkLegWarm(c, w, d) {   // the menus: make the legend in the background (8 ms slices), unless it is there or on the way
    if (pkLegGet(c, w, d) || pkLegIs(pkLeg.job, c, w, d)) return;
    const J = pkLegJob(c, w, d);
    const go = () => { if (pkLeg.job !== J) return; if (bg === 'race' && phase !== 'done') { setTimeout(go, 500); return; } if (!pkLegRun(J, 8)) setTimeout(go, 24); };   // (never during a race)
    setTimeout(go, 60);
  }
  function pkLegNow(c, w, d) {   // the start: the legend, made right now if it is not ready (once; about a third of a second)
    const G = pkLegGet(c, w, d); if (G) return G;
    const J = pkLegIs(pkLeg.job, c, w, d) ? pkLeg.job : pkLegJob(c, w, d);
    pkLegRun(J, 1e9); return pkLegGet(c, w, d);
  }
  function pk7Start() {   // pkStart: the ghost chosen for Pikes Peak (the live difference and the profile follow it)
    const w = (race.opts && race.opts.winter ? '-winter' : '') + (race.rain ? '-wet' : '') + (race.player.phys === 'nova' ? '-nova' : '');   // (the legend of this weather, season and physics)
    if (S.pkGhost === 'off') ghPlay = null;
    else if (S.pkGhost === 'legend') ghPlay = pkLegNow(pk.cls.id, w, track.def);
    hxStart();   // (again: the difference and the profile against this ghost)
    $('hud').classList.toggle('pkleg', !!(ghPlay && ghPlay.leg));
  }
  // Test s prijatelji (js/tester.js, docs/test-s-prijatelji.md): on only with ?tester=<code> and the tester's consent; else nothing at all
  function TS() { return typeof Tester !== 'undefined' && Tester.on; }
  // the place for the counter, now: only in a race against rivals (not the time trial, the police, qualifying, a challenge, a mission,
  // the driving school, the new map or a fun mode: elimination, the hunt, the endless drive, the drag race), else null (the overview: —)
  function tsMesto() {
    try {
      const P = race && race.player;
      if (!P || race.timeTrial || race.pol || race.quali || race.chal || race.zbMode || race.nv || school || MS.cur) return null;
      const r = race.estimateResults(), i = r.findIndex(x => x.car === P); return r.length > 1 && i >= 0 ? i + 1 : null;
    } catch (_) { return null; }
  }
  function tsKonec() {   // the race's end for the counter: over the finish or retired, the place (a race with rivals only)
    try {
      const P = race && race.player; if (!P) return;
      const out = !P.finished && !!(race.isOut && race.isOut(P));
      Tester.konec(out ? 'odstop' : 'cilj', out ? null : tsMesto());
    } catch (_) { }
  }
  function finishRace() {
    phase = 'done';
    Sfx.setRunning(false); Input.buzzOff();
    Napake.cilj();   // (over the finish: the recording kept among Zadnji posnetki, js/napake.js)
    if (typeof Najboljse !== 'undefined') Najboljse.cilj();   // (a time trial: among Najboljše vožnje when valid and among the best, js/najboljse.js)
    if (TS()) tsKonec();   // (Test s prijatelji: the race's end, only with ?tester)
    if (mp && mp.race) { netResults(); return; }
    $('res-restart').dataset.act = 'restart'; $('res-laps').classList.add('off');
    $('res-reply').classList.add('off'); $('res-chal').classList.toggle('off', !chalCan());   // (a challenge for a friend: the best run of this track, once there is one)
    if (ZB.finish()) return;   // (Zabava: a novelty's mode with results of its own, the pursuit)
    if (race.chal) { chalFinish(); return; }
    if (race.timeTrial) { finishTT(); return; }
    if (race.pol) { finishPolice(); return; }
    if (race.quali) { finishQuali(); return; }
    const up = track.open, head = resHead(up ? 'Povprečno' : '');   // (a race up the road: the average speed instead of the best lap)
    $('res-head').classList.remove('tt'); $('res-tt').classList.add('off'); $('res-table').querySelector('thead').innerHTML = head; $('res-restart').textContent = tr('Ponovi dirko');
    const res = race.estimateResults();
    const P = race.player, out = !P.finished && race.isOut(P);   // (out: the player retired, Odstop: last, no time)
    const myIdx = res.findIndex(r => r.car === P);
    const pos = myIdx + 1;
    const best = P.lapTimes.length ? Math.min(...P.lapTimes) : 0;
    let newRec = false;
    const R0 = rec(track.def.id);
    const hadRec = !!R0.bestLap;   // (Ocena: only a record that beats an earlier one, js/ocena.js)
    if (best > 0 && (!R0.bestLap || best < R0.bestLap)) { R0.bestLap = best; newRec = true; }   // (a lap driven before retiring is a lap)
    const tot = res[myIdx].time;
    secSave();
    if (!out && (up || S.length === 'normal' || race.zbMode === 'elim') && (!R0.bestRace || tot < R0.bestRace)) R0.bestRace = tot;   // (the race time on a circuit: of the usual length only, up an open road and in an elimination race the length changes nothing; the place at any length; a retirement: no race time, no place)
    const alone = res.length < 2;   // (a race without rivals, the menu's Opponents 0: its time and laps count, no place: no best place, no win)
    if (!out && !alone && (!R0.bestPos || pos < R0.bestPos)) R0.bestPos = pos;
    saveRecords();
    $('res-pos').textContent = out ? '\u2715' : alone ? '\u2713' : Lang.ord(pos);
    $('res-title').textContent = tr(out ? 'Odstop' : alone ? 'Cilj' : pos === 1 ? 'Zmaga!' : pos <= 3 ? 'Na stopničkah!' : 'Cilj');
    $('res-sub').textContent = (out ? (up ? tr('Odstop po {0} km', kmTxt(clamp(P.dist, 0, track.raceLen), 1)) : tr('Odstop v {0} krogu', Lang.ord(clamp(P.lap, 1, race.laps)))) + (best > 0 ? tr(', najboljši krog {0}', fmt(best, true)) + (newRec ? tr(' (nov rekord proge)') : '') : '')   // (retired: where, the best lap driven)
      : tr('Čas dirke {0}', fmt(tot, true)) + (res[myIdx].pen ? tr(' (s {0} s kazni)', res[myIdx].pen) : '') + (up ? '' : tr(', najboljši krog {0}', fmt(best, true))) + (newRec ? tr(' (nov rekord proge)') : '')) + tr('. Štartal si z {0} mesta.', Lang.ord(P.grid));
    ZB.resBase({ pos, n: res.length, out, res, P });   // (Zabava: the elimination race's own head)
    if (race.tf) $('res-sub').textContent += tr(' Povoženi pešci: {0}, kolesarji: {1}', tfHits.ped, tfHits.bike) + (tfHits.ped + tfHits.bike ? tr(' (5 s kazni za vsakega)') : '') + '.';
    const fl = !up && best > 0 && race.cars.every(c => c === P || !c.lapTimes.length || Math.min(...c.lapTimes) >= best);   // (the fastest lap of the race)
    if (out) stRetired(); else stRace(pos, res.length, fl);   // (a retirement: a race, never a finish; see stRetired)
    maketaVrni(); if (!inCareer()) skodaBrez();   // (the career off: the damage for the garage alone)
    if (inCareer()) {   // the career: prize money (the place, the distance, the difficulty), the fastest lap of the race (a race up the road: no laps); a retirement: nothing
      const diff = race.champ ? champ.diff : S.difficulty;
      career.races++; if (pos === 1 && !out && !alone) career.wins++; careerAfter();
      const prize = out || alone ? 0 : Math.round(Core.careerPrize(pos, res.length, up ? track.raceLen : track.len * race.laps, diff) * race.rivK / 50) * 50;
      if (out || alone) { careerSave(); $('res-sub').textContent += tr(' Brez nagrade.'); }
      else $('res-sub').textContent += careerPay(prize + (fl ? Math.round(Core.CAREER.fastest * race.rivK / 50) * 50 : 0), 'Nagrada' + (fl ? ' (z najhitrejšim krogom)' : ''));
      $('res-sub').textContent += ZB.resPay({ pos, n: res.length, out: out || alone, prize, fl, grid: P.grid, res });   // (Zabava: the team's goal, its share of the prize)
      $('res-sub').textContent += careerPath({ track: track.def.id, pos: out || alone || race.rivK < 0.5 ? 0 : pos, km: clamp(P.dist, 0, up ? track.raceLen : track.len * race.laps) / 1000 });   // (the path: the first win on a track, the class goals)
      if (depoNow() && KMD)   // a TRUCK DEPOT race: its stars and money (KarieraMesta.poDepoju; a retirement: nothing) on the results screen (not the valley's: no event of its)
        $('res-sub').textContent += careerGift(window.KarieraMesta.poDepoju(career, kDepo.id, out ? 0 : pos, KMD, KP));
      const ri = res.findIndex(r => r.car.chr && r.car.chr.rival);
      if (ri >= 0 && career.rival) { if (myIdx < ri) career.rival.me++; else career.rival.him++; careerSave();   // the standing rival: who was ahead
        $('res-sub').textContent += res[ri].dnf ? tr(' Stalni tekmec {0}: odstop (skupaj ti {1}, tekmec {2}).', res[ri].car.name, career.rival.me, career.rival.him)   // (the rival retired)
          : tr(' Stalni tekmec {0}: {1} mesto (skupaj ti {2}, tekmec {3}).', res[ri].car.name, Lang.ord(ri + 1), career.rival.me, career.rival.him); }
      else if (!career.rival && !race.tf) { const one = (L) => L.find(r => r && r.car.chr && r.car.chr.k < CH_AI), o = one(res.slice(0, myIdx).reverse()) || one(res.slice(myIdx + 1));   // the first race of the career: the nearest one ahead (the winner's: the second) is the standing rival from now on (one of the first CH_AI: in every field)
        if (o && o.car.chr) { career.rival = { k: o.car.chr.k, me: 0, him: 0 }; careerSave(); $('res-sub').textContent += tr(' {0} ({1}) je zdaj tvoj stalni tekmec.', o.car.name, chrWords(o.car.chr.k)); } }
    }
    const ch = race.champ;
    if (ch) {   // a championship round: counted now; the points in the table, the standings behind the button
      champRecord();
      const d = champDef(), t = champ ? Core.champTable(chKeys(), champ.rounds) : [], mi = t.findIndex(e => e.key === Core.PLAYER_KEY), last = champDone(), pts = out ? 0 : Core.champPoints(pos);
      if (d && mi >= 0) {
        $('res-sub').textContent += (out ? tr(' {0}: brez točk, skupaj {1} in {2} mesto', Lang.of(d, 'name'), t[mi].pts, Lang.ord(mi + 1)) : tr(' {0}: +{1} {2}, skupaj {3} in {4} mesto', Lang.of(d, 'name'), pts, ptsWord(pts), t[mi].pts, Lang.ord(mi + 1))) + (last ? tr(' v končni razvrstitvi.') : tr(' po {0} dirki.', Lang.ord(champ.rounds.length)));   // (retired: no points)
        if (last) Comm.say(mi === 0 ? 'champWin' : 'champEnd', { pos: Comm.ordinal(mi + 1) }, 5);
        if (d.pot) $('res-sub').textContent += race.champ.line || '';   // (a cup of the path: its own reward, champRecord)
        else if (last && mi < 3) $('res-sub').textContent += careerPay(Math.round(Core.CAREER.champ[mi] * (Core.CAREER.diff[champ.diff] || 1)), mi === 0 ? 'Za naslov prvaka' : tr('Za {0} mesto v prvenstvu', Lang.ord(mi + 1)));
      }
      const dol = !!(d && d.pot && last && inCareer());   // (an event of the path over: back to the valley, its result there)
      $('res-restart').dataset.act = dol ? 'to-title' : 'to-champ'; $('res-restart').textContent = tr(dol ? 'V dolino' : last ? 'Končna razvrstitev' : 'Lestvica prvenstva');
      $('res-table').querySelector('thead').innerHTML = head.replace('</tr>', '<th>' + tr('Točke') + '</th></tr>');
    }
    $('res-sub').textContent += achLine();
    lapTable(res);
    const tb = $('res-table').querySelector('tbody');
    tb.innerHTML = res.map((r, i) => {
      const c = r.car; const b = c.lapTimes.length ? Math.min(...c.lapTimes) : NaN, kmh = up && !r.est && r.time > 0 ? Math.round(track.raceLen / r.time * 3.6) + ' km/h' : '\u2013';
      const name = c.isPlayer ? tr('Ti') : c.name, p = r.dnf ? 0 : Core.champPoints(i + 1);   // (retired: Odstop, no place, no points)
      return '<tr class="' + (c.isPlayer ? 'me' : '') + (r.dnf ? ' dnf' : '') + '"><td>' + (r.dnf ? '\u2013' : i + 1) + '</td><td><span class="dot" style="background:' + hexCss(c.color) + '"></span>' + esc(name) + '</td><td>' + esc(c.m.name) + '</td><td>' + (r.zb ? tr(r.zb) : r.dnf ? tr('Odstop') : r.est ? '+' + fmt(r.time - res[0].time, true) : fmt(r.time, true)) + (r.pen && !r.dnf ? ' <small class="pen">(+' + r.pen + ' s)</small>' : '') + '</td><td>' + (up ? kmh : fmt(b, true)) + '</td>' +
        (ch ? '<td class="pts">' + (p ? '+' + p : '') + '</td>' : '') + '</tr>';
    }).join('');
    ZB.resEnd('race', { pos, out });   // (Zabava: the novelties' block under the head)
    $('res-hl').classList.toggle('off', !hlPlan());   // (the highlights of the race, when there are some)
    if (window.Ocena) Ocena.morda(pos === 1 && !out && !alone ? 'zmaga' : newRec && hadRec ? 'rekord' : null);   // (the store's review, I19: the app only, js/ocena.js)
    if (!hlvAuto(pos)) showScreen('results');   // (the best moment first, as a video; then the results)
  }

  // the run from the police is over: the mission done (into the building at the top: the fastest one is the record), arrested at the checkpoint
  // (no documents, parked as told), or caught in the chase; what it took (the rap sheet)
  function finishPolice() {
    const P = race.player, pol = race.pol, esc = !pol.busted, chk = pol.arrestK === 'chk', t = P.finishTime || race.time, R0 = rec(track.def.id), L = polLen(), done = esc ? L : clamp(P.dist, 0, L);
    let newRec = false; if (esc && t > 0 && (!R0.bestRace || t < R0.bestRace)) { R0.bestRace = t; newRec = true; }
    if (esc) R0.escapes = (R0.escapes || 0) + 1; else R0.busts = (R0.busts || 0) + 1; saveRecords();
    if (!stRun.done) { stRun.done = true; st.races++; st.tracks[track.def.id] = (st.tracks[track.def.id] || 0) + 1; kopRace(track.def.id); if (esc) { st.escapes++; achGet('escape'); } if (trackCards().every(droveCard)) achGet('allTracks'); stSave(); }
    $('res-head').classList.remove('tt'); $('res-tt').classList.add('off'); $('res-restart').textContent = tr('Ponovi beg');
    $('res-pos').textContent = esc ? '✓' : '✕'; $('res-title').textContent = tr(esc ? (pol.goal ? 'Misija opravljena!' : 'Pobegnil si!') : chk ? 'Aretiran na kontroli' : 'Ulovljen!');
    $('res-sub').textContent = esc ? (pol.goal ? tr('Skril si se v garažo na vrhu Vršiča v {0}', fmt(t, true)) : track.def.escTo ? tr('{0} v {1}', Lang.of(track.def, 'escTo'), fmt(t, true)) : tr('Čez prelaz v {0}', fmt(t, true))) + (newRec ? tr(' (najhitrejši pobeg).') : '.')
      : chk ? tr('Brez dokumentov si parkiral ob cesti in s policistom odšel na postajo ({0}).', fmt(t, true)) : tr('Policija te je ujela po {0} km, v {1}.', kmTxt(done, 1), fmt(t, true));
    const stars = (h) => '★'.repeat(Math.round(h)) + '☆'.repeat(5 - Math.round(h)), O = pol.off, T2 = pol.st, sec = (v) => Math.round(v) + ' s';   // (stars: not st, the stats kept across the runs)
    const offs = [O.speed >= 1 && tr('prehitra vožnja v naselju {0}', sec(O.speed)), O.walk >= 0.5 && tr('vožnja po pločniku {0}', sec(O.walk)), O.crash && tr('trki s prometom {0}×', O.crash),
      pol.hitPeople && tr('povoženi pešci in kolesarji {0}×', pol.hitPeople), O.moto && tr('zbiti policisti na motorju {0}×', O.moto)].filter(Boolean);
    const W = polRun.why, ctl = chk ? tr('brez dokumentov, aretiran') : W === 'hit' ? tr('zbil si policista in pobegnil') : W === 'skip' ? tr('nisi ustavil, pobegnil') : polRun.docs ? tr('brez dokumentov, pobegnil') : W ? tr('ustavil, nato pobegnil') : '–';   // (how the checkpoint went)
    const rows = [['Čas', fmt(t, true)], ['Prevožena pot', kmTxt(done, 1) + ' / ' + kmTxt(L, 1) + ' km']];
    if (pol.chk) rows.push(['Kontrola prometa', ctl]);   // (a road without the checkpoint, Los Caracoles: none)
    if (chk) rows.push(['Prekrški', offs.length ? offs.join('<br>') : tr('brez')]);   // (arrested at the checkpoint: no chase to tell of)
    else {
      rows.push(['Najvišja stopnja pregona', stars(pol.heatMax || pol.heat)], ['Prekrški', offs.length ? offs.join('<br>') : tr('brez')], ['Izločene patrulje', pol.wrecked], ['Zapore / trakovi za tabo', T2.blocks + ' / ' + T2.strips],
        ['Skrivanje', T2.evaded ? tr('{0}× so izgubili sled<br>najdlje {1} izven pogleda', T2.evaded, sec(T2.hideMax)) : tr('nikoli jim nisi ušel izpred oči')]);
      if (T2.heliT > 0) rows.push(['Helikopter nad tabo', sec(T2.heliT)]);
      if (T2.ambush) rows.push(['Zasede', T2.ambush]);
      if (T2.logs) rows.push(['Pasti s hlodi', T2.logs + (T2.logHits ? tr(' (patrulje na hlodih: {0}×)', T2.logHits) : '')]);
      rows.push(['Prebite gume', pol.flats], ['Škoda', Lang.eur(Math.round(T2.eur / 50) * 50)]);
    }
    rows.push(['Pobegi / aretacije', (R0.escapes || 0) + ' / ' + (R0.busts || 0)]);
    $('res-table').querySelector('thead').innerHTML = '<tr><th>' + tr('Kartoteka') + '</th><th></th></tr>';
    $('res-table').querySelector('tbody').innerHTML = rows.map(([a, b]) => '<tr' + (a === 'Čas' ? ' class="me"' : '') + '><td>' + tr(a) + '</td><td class="wrap">' + b + '</td></tr>').join('');   // (the offences one a line)
    maketaVrni(); if (inCareer()) careerAfter(); else skodaBrez();
    if (inCareer() && esc) { career.races++; career.wins++; $('res-sub').textContent += careerPay(Core.careerPrize(1, 2, L, S.difficulty), 'Nagrada za pobeg'); }
    $('res-sub').textContent += achLine();
    ZB.resEnd('police');   // (Zabava: the challenges by the road)
    showScreen('results');
  }

  /* ---------------- jumps: how far each one flew (from 12 m: a popup), the run's longest; def.jumpRec = { bump, name, say, m, by, beat }:
     the famous jump (Ouninpohja: the Yellow House, the record of 57 m, its holder an invented driver), where the player's longest is kept with the records
     (jumpRec, per physics and weather) and the commentator names the record ---------------- */
  let jmp = { air: false, x: 0, z: 0, s: 0, best: 0, rec: 0, n: 0 };
  function jumpLanded(len, s0) {
    if (len < 12) return;   // (a hop over a bump)
    const J = track.def.jumpRec, b = J && track.def.bumps && track.def.bumps[J.bump], c = b ? clamp(b.at, 0, 1) * track.len : 0, w = b ? b.w || 8 : 0;
    const m = Math.round(len);
    jmp.n++; jmp.best = Math.max(jmp.best, len);
    if (len > st.jump) { st.jump = len; stSave(); } if (len >= 40) achGet('jump');
    if (!b || s0 < c - 2.5 * w - 15 || s0 > c + w) { showMsg(tr('SKOK {0} m', m), 'gold', 1.1); return; }
    jmp.rec = Math.max(jmp.rec, len);
    const R0 = rec(track.def.id), prev = R0.jumpRec || 0, pb = len > prev + 0.05, beat = len > J.m;
    if (pb) { R0.jumpRec = +len.toFixed(1); saveRecords(); }
    showMsg((beat ? Lang.of(J, 'beat').toUpperCase() + ' ' : pb && prev ? tr('REKORD SKOKA! ') : Lang.of(J, 'name').toUpperCase() + ' ') + m + ' m', beat || (pb && prev) ? 'fast' : 'gold', 2.2);
    Comm.say(beat ? 'jumpBeat' : pb && prev ? 'jumpPB' : 'jumpRec', { m, rec: J.m, place: J.say }, 3);
  }
  const jumpLine = () => { const J = track.def.jumpRec, R0 = rec(track.def.id);   // (the results: the run's longest jump, the famous one against the records)
    if (!jmp.n) return ''; let h = tr('Najdaljši skok {0} m', Math.round(jmp.best));
    if (J) h += tr(' · {0} {1} (tvoj rekord {2}, {3} {4} m)', esc(Lang.of(J, 'name')), jmp.rec ? Math.round(jmp.rec) + ' m' : '–', R0.jumpRec ? Math.round(R0.jumpRec) + ' m' : '–', esc(J.by || tr('rekord')), J.m);
    return h + '.'; };
  // Padec čez rob: the player's car falling as a body (Core fallBody, P.fall.b). Each hard knock on the way down (B.hn counts them, B.hv how
  // fast into the ground) is heard, felt and shaken as a hit into a wall of that speed is; the core keeps them out of hitWall, and the
  // commentator's lines about a wall are not theirs. The step it is on the road again its air ends with no landing: no landing's thump, no
  // jump's length (jumpLanded: the popup, the statistics, the achievement), no hard landing for the commentator
  let fallB = null, fallN = 0;
  function fallFb(P) {
    const B = P.fall && P.fall.b;
    if (!B) { if (fallB) { fallB = null; prevAir = 0; jmp.air = false; if (cs) cs.wasAir = false; } return; }
    if (B !== fallB) { fallB = B; fallN = 0; }
    if (B.hn !== fallN) { fallN = B.hn; Sfx.crash(B.hv); vibrate(Math.min(90, 20 + B.hv * 6)); Render.shake(Math.min(1.2, B.hv * (+S.xShake ? 0.14 : 0.08)), 'hit'); }
  }

  /* ---------------- championship screen: the choice of a series, then the standings between the rounds, the final standings ---------------- */
  const trackName = (id) => Lang.of(Core.TRACKS.find(d => d.id === id), 'name') || id;
  const raceWord = (n) => Lang.cur === 'en' ? n + (n === 1 ? ' race' : ' races') : n + (n === 1 ? ' dirka' : n === 2 ? ' dirki' : n <= 4 ? ' dirke' : ' dirk');
  const ptsWord = (n) => Lang.cur === 'en' ? (n === 1 ? 'point' : 'points') : n % 100 === 1 ? 'točka' : n % 100 === 2 ? 'točki' : n % 100 === 3 || n % 100 === 4 ? 'točke' : 'točk';
  const winsWord = (n) => Lang.cur === 'en' ? (!n ? 'no wins' : n + (n === 1 ? ' win' : ' wins')) : !n ? 'brez zmage' : n + (n === 1 ? ' zmaga' : n === 2 ? ' zmagi' : n <= 4 ? ' zmage' : ' zmag');
  const DIFF_NAME = ['lahka', 'srednja', 'težka', 'super težka'];
  // a driver of the standings: the rivals' cars as in the next round (the field of the championship's car; a one-make class the player
  // drives: its own cars)
  const champDriver = (key) => { const M = Core.MODELS[S.car]; if (key === Core.PLAYER_KEY) return { name: S.name, car: M.name, color: PLAYER_COLORS[colNow()] };
    const F = fieldFor(M, champField()), a = Core.aiDriver(Math.max(0, CH_KEYS_K.indexOf(key) - 1), F, Core.fieldSize(F, champN())); return { name: a.name, car: (M.oneMake ? M : a.model).name, color: a.color }; };
  // how many rivals the next round has (CH_AI, an older championship its 12; a big vehicle's field with no fill fewer), and what they drive (one kind: its name and how many)
  const champRivals = () => { const M = Core.MODELS[S.car], F = fieldFor(M, champ ? champField() : M), n = Core.fieldSize(F, champN());
    const names = new Set(); for (let k = 0; k < n; k++) names.add((M.oneMake ? M : Core.aiModel(k, F, n)).name);
    return { n, txt: names.size === 1 ? n + '\u00d7 ' + [...names][0] : tr('različni avti') }; };
  // the championship round just driven: its finishing order into the standings (once); after the last round the final place into the records
  function champRecord(medal) {   // (medal: a time trial cup's round, the run's medal: 0 gold .. 2 bronze, -1 none)
    if (!race || !race.champ || race.champ.done || !(race.player.finished || race.isOut(race.player)) || !champ) return;
    const d = champDef(); if (!d || champ.rounds.length !== race.champ.round || d.tracks[race.champ.round] !== race.track.def.id) return;
    const res = race.estimateResults(), key = (r) => r.car.isPlayer ? Core.PLAYER_KEY : r.car.name, dnf = res.filter(r => r.dnf).map(key);   // (retired: Odstop, no points)
    champ.rounds.push(Object.assign({ track: race.track.def.id, order: res.filter(r => !r.dnf).map(key), rain: race.rain ? 1 : 0 }, dnf.length ? { dnf } : null, race.timeTrial ? { medal: Number.isInteger(medal) ? medal : -1 } : null));
    race.champ.done = true; champSave();
    if (champDone()) {
      let pos = Core.champTable(chKeys(), champ.rounds).findIndex(e => e.key === Core.PLAYER_KEY) + 1;
      if (d.pot) {   // a cup of the career's path: its place (a time trial cup: the mean of its medals, gold 1 .. bronze 3, none 4), its reward (Kariera.poPokalu, flat)
        if (d.vrsta === 'tt') pos = ttCupPlace(champ.rounds);
        race.champ.place = pos;
        const r = inCareer() ? Kariera.poPokalu(career, champ.id, pos, KP, ownedCats()) : null;
        kIzid = r ? { id: champ.id, mesto: pos, prej: r.zvezdice.prej, zdaj: r.zvezdice.zdaj, nagrade: r.nagrade.map(n => ({ id: n.id, name: n.name, en: n.en, amount: n.amount })), stopnja: Object.assign({}, r.stopnja) } : null;
        race.champ.line = r ? careerGift(r) : '';
      }
      if (careerIsTest()) return;   // (the TEST career: no titles, no best places, no achievements of the player's)
      const R0 = records.champ[champ.id] || (records.champ[champ.id] = {});
      if (!R0.best || pos < R0.best) R0.best = pos;
      if (pos === 1) { R0.titles = (R0.titles || 0) + 1; st.titles++; achGet('champ'); if (champ.id === 'legende') achGet('legend'); stSave(); }
      saveRecords();
    }
  }
  function openChamp() {
    const R = race && race.champ;
    if (bg === 'race' || race) toTitle();   // (from the results or the pause menu: the race off the screen, the title demo behind)
    if (R && R.done && champ && champ.cars && !champDone()) {   // (a career cup's round driven: the next of the picked cars, as karieraStart; Izberi avto there still changes it)
      const id = champ.cars[champ.rounds.length % champ.cars.length], k = Core.MODELS.findIndex(m => m.id === id);
      if (k >= 0 && bought(id)) { S.car = k; champ.car = id; save(); champSave(); }
    }
    champQuitT = 0; buildChampScreen(); showScreen('champ');
  }
  function buildChampScreen() {
    const d = champDef(), done = champDone();
    if (d) champNu = !!d.nu;   // (one under way or just over: its kind of series to choose from next)
    $('ch-mycar').textContent = Core.MODELS[S.car].name;
    $('ch-quit').classList.toggle('off', !d || done); $('ch-quit').textContent = tr('Opusti');
    const R = champRivals(), riv = done ? '' : tr(' · tekmeci: {0}', R.txt);   // (what the rivals of the next round drive)
    if (!d) {   // the choice of a series: its tracks, its length, the best final place so far
      const CH = CHAMPS.filter(c => !!c.nu === champNu);   // (the cups behind NEUPORABNO, or the ones of version 1.0)
      if (!CH.some(c => c.id === champPick)) champPick = CH[0].id;
      $('ch-title').textContent = tr('Prvenstvo'); $('ch-tag').textContent = tr('točke 25, 18, 15 …');
      $('ch-diff').textContent = tr('Težavnost: {0} (spremeniš v Nastavitvah)', tr(DIFF_NAME[S.difficulty])) + riv;
      $('ch-body').innerHTML = '<div class="ch-cards">' + CH.map(c => {
        const R0 = records.champ[c.id] || {}, km = c.tracks.reduce((a, id) => a + mereOf(id).len * lapsOf(Core.TRACKS.find(d => d.id === id) || Core.TRACKS[0]), 0);
        return '<button class="ch-card' + (c.id === champPick ? ' sel' : '') + '" data-champ="' + c.id + '"><h3>' + esc(Lang.of(c, 'name')) + '</h3><div class="tmeta">' + raceWord(c.tracks.length) + ' · ' + kmTxt(km, 0) + ' km</div>' +
          '<div class="ttracks">' + c.tracks.map(id => esc(trackName(id))).join(' · ') + '</div><div class="tdesc">' + esc(Lang.of(c, 'desc')) + '</div>' +
          (R0.best ? '<div class="trec">' + (R0.titles ? tr('Prvak {0}×', R0.titles) : tr('Najboljše: {0} mesto', Lang.ord(R0.best))) + '</div>' : '') + '</button>'; }).join('') + '</div>';
      $('ch-go').textContent = tr('Začni prvenstvo');
      return;
    }
    // the standings: the drivers of the next round (a big vehicle's field: fewer) and any who raced a round before
    const seen = new Set(); for (const r of champ.rounds) for (const k of r.order.concat(r.dnf || [])) seen.add(k);
    const t = Core.champTable(chKeys(), champ.rounds).filter(e => e.key === Core.PLAYER_KEY || seen.has(e.key) || (!done && CH_KEYS_K.indexOf(e.key) - 1 < R.n));
    const next = champ.rounds.length, mi = t.findIndex(e => e.key === Core.PLAYER_KEY), lastR = champ.rounds[next - 1];
    $('ch-title').textContent = Lang.of(d, 'name'); $('ch-tag').textContent = done ? tr('končano') : tr('dirka {0}/{1}', next + 1, d.tracks.length);
    $('ch-diff').textContent = tr('Težavnost: {0}', tr(DIFF_NAME[chDiff()])) + riv;
    const placeIn = (r, k) => { if (Number.isInteger(r.medal) && k === Core.PLAYER_KEY) return r.medal >= 0 ? MEDAL_ICON[r.medal] : tr('brez medalje');   // (a time trial cup's round: the medal)
      const i = r.order.indexOf(k); return i >= 0 ? Lang.ord(i + 1) : r.dnf && r.dnf.includes(k) ? tr('odstop') : '\u2013'; };   // (a round: the place, a retirement, or not in it)
    const chips = '<ol class="ch-rounds">' + d.tracks.map((id, i) => { const r = champ.rounds[i];
      return '<li class="' + (r ? 'done' : i === next ? 'next' : '') + '">' + (i + 1) + '. ' + esc(trackName(id)) + (r ? ' · <b>' + placeIn(r, Core.PLAYER_KEY) + '</b>' + (r.rain ? tr(' (dež)') : '') : '') + '</li>'; }).join('') + '</ol>';
    const fp = d.pot && d.vrsta === 'tt' ? ttCupPlace(champ.rounds) - 1 : mi;   // (a time trial cup: the place of its medals)
    const fin = done ? '<div class="ch-final"><div class="res-pos">' + Lang.ord(fp + 1) + '</div><div><h2>' + tr(fp === 0 ? 'Prvak!' : fp < 3 ? 'Na stopničkah prvenstva!' : 'Konec prvenstva') + '</h2>' +
      '<p class="desc">' + tr('{0} {1}, {2}. Zmagovalec {3} ({4}).', t[mi].pts, ptsWord(t[mi].pts), winsWord(t[mi].wins), esc(champDriver(t[0].key).name), t[0].pts) + '</p></div></div>' : '';
    const rows = t.map((e, i) => { const c = champDriver(e.key);
      return '<tr class="' + (e.key === Core.PLAYER_KEY ? 'me' : '') + '"><td>' + (i + 1) + '.</td><td class="nm"><span class="dot" style="background:' + hexCss(c.color) + '"></span>' + esc(c.name) + '</td><td class="nm">' + esc(c.car) + '</td>' +
        '<td class="pts">' + e.pts + '</td><td>' + (e.wins || '') + '</td><td>' + (lastR ? placeIn(lastR, e.key) : '\u2013') + '</td></tr>'; }).join('');
    $('ch-body').innerHTML = fin + chips + '<table class="ltab b"><thead><tr><th>#</th><th>' + tr('Voznik') + '</th><th>' + tr('Avto') + '</th><th>' + tr('Točke') + '</th><th>' + tr('Zmage') + '</th><th>' + tr('Zadnja') + '</th></tr></thead><tbody>' + rows + '</tbody></table>';
    $('ch-go').textContent = done ? tr('Novo prvenstvo') : tr('Naslednja dirka: {0}', trackName(d.tracks[next]));
    chMe();
  }

  /* ---------------- per-step race logic ---------------- */
  // Samodejno zaviranje (S.autoBrake; Core.autoBrake): before a corner the brake the player would need, added to their own pedals (at
  // least that much brake, the throttle down to the assist's), only an input: the car's physics are the same with it on or off. Off:
  // nothing is touched. Not in the driving school's braking lesson (the stop is the player's own)
  const abO = { brk: 0, thr: 1 };
  const abWant = () => !!+S.autoBrake && !(school && (school.L.id === 'brake' || school.L.id === 'k'));
  function abStep(P) {
    if (!abWant() || phase !== 'racing') return;
    const o = Core.autoBrake(P, race, abO);
    if (o.thr < P.inThr) { P.inThr = o.thr; race.abUsed = true; }
    if (o.brk > P.inBrk) { P.inBrk = o.brk; race.abUsed = true; }   // (race.abUsed: the replay's pf.ab, on the first touch: on and off again from the pause still marks it)
  }
  function stepRace(dt, inp) { inStep = true; try { raceStep(dt, inp); } finally { inStep = false; } }
  function raceStep(dt, inp) {
    recStep(); Input.buzzStep(dt);   // (the vibration's clock: the race's)
    const P = race.player;
    const pol = race.pol, hold = pol && (pol.hold || (pol.stage === 'check' && /^(stopped|walk|docs)$/.test(pol.chk.st) && !(inp.gas > 0) && !autoDrive));   // (the police: parked, arrested, in the building; stopped at the officer: the foot on the brake unless on the gas itself (Samodejni plin: the gas pressed to drive off))
    const red = redCtl(P, hold), pit = red ? null : pitCtl(P, hold);   // the red flag's autopilot (redCtl); the pit autopilot: 'lane', 'merge' or null (the player's own car)
    if (((phase === 'finish' || phase === 'done') && (race.timeTrial || P.busted || (race.en && race.en.over))) || hold) { P.inThr = 0; P.inBrk = 1; P.inSteer = 0; P.inHand = 0; P.digitalSteer = false; }   // time trial: brake to a stop past the finish (the road ends); busted by the police: stays where they stopped it; the endless drive's crash: stops there
    else if (phase === 'finish' || phase === 'done' || autoDrive) { if (!(P.fl && P.fl.rq)) P.pitWant = !!P.inPit; Core.aiControl(P, race, dt); P.digitalSteer = false; if (phase === 'intro' || phase === 'lights') P.inThr = 0; }   // (autoDrive: automated tests of online races drive in real time; on the grid off the gas: it sets off as the lights go out; the red flag's queue: Core's way into the pit lane)
    else if (fly.on) { P.pitWant = !!P.inPit; Core.aiControl(P, race, dt); P.digitalSteer = false; flyStep(); }   // a flying start: the autopilot drives until the player's car is over the start line
    else if (red) {   // the red flag: to the queue, in it and off again (the gas, the steering and the handbrake standing in it the autopilot's); the brake slows it
      Core.aiControl(P, race, dt);
      if (inp.brk > 0.05 && P.gear !== -1) { P.inThr = 0; P.inBrk = Math.max(P.inBrk, inp.brk); }
      P.digitalSteer = false; P.noReverse = true;
    }
    else if (pit) {   // the pit lane and, after a stop, PIT_OUT s back onto the racing line: the autopilot drives, the gas too (Core.aiControl,
      // Race.pitStep); the player's gas and steering are not used; the brake slows it (the autopilot's throttle off), never into reverse
      P.pitAP = true; P.pitWant = pit === 'lane'; Core.aiControl(P, race, dt);
      if (inp.brk > 0.05 && P.gear !== -1 && !(cst.on && inp.kbrk)) { P.inThr = 0; P.inBrk = Math.max(P.inBrk, inp.brk); }   // (backed over the line in reverse: the autopilot's throttle brakes it to a stop and into first gear, never the player's brake as reverse gas; the brake's key not while the custom stop's panel takes the arrows)
      P.inHand = 0; P.digitalSteer = false; P.noReverse = true;
      if (pit === 'merge') pitCount(dt);
    }
    else { P.inSteer = inp.steer; P.inThr = inp.thr; P.inBrk = inp.brk; P.inHand = 0; P.digitalSteer = inp.digital; abStep(P); }   // (no handbrake for the player: only the autopilot's own, Core.aiControl)
    if (race.nv && typeof NVHeli !== 'undefined') NVHeli.step(dt, P, inp);   // (NEW VERSION · TEST 1: the rescue helicopter flies, the car rides in it, js/nvheli.js)
    if (race.nv && typeof NVRide !== 'undefined') NVRide.step(dt, P, inp);   // (the gondola for cars, the volcano train, the fire engine: js/nvride.js)
    if (race.nv && typeof NVWater !== 'undefined') { const e = NVWater.step(dt, P, inp); if (e) showMsg(tr(e), 'slow', 1.4); }   // (the jet skis, the car in the water: js/nvwater.js)
    const ph0 = PH.on ? performance.now() : 0;
    if (pxs.hb >= 0) pitExitStep(P, inp);   // (the gas after the hand-back: a perfect exit out of the pits)
    race.step(dt);   // (the run from the police: the race throws the patrol cars' lost panels onto the road itself, with the police's own random numbers)
    if (PH.on) PH.s += performance.now() - ph0;
    if (race.nv && typeof NVHeli !== 'undefined') NVHeli.post(P);
    if (race.nv && typeof NVRide !== 'undefined') NVRide.post(P);
    if (race.nv && typeof NVWater !== 'undefined') NVWater.post(P);
    if (fly.on && !race.flyOn) flyStep();   // (the flying start: the player's own car the very step it is over the start line)
    if (race.nv && typeof NVWalls !== 'undefined') NVWalls.step(dt, P);   // (NEW VERSION · TEST 1: the walls of fence pushed by the car, js/nvwalls.js)
    if (race.nv && typeof NVPark !== 'undefined') NVPark.tick(dt, P);   // (the volcano's lava, the rides, js/nvpark.js)
    if (race.nv && typeof NVSite !== 'undefined' && NVSite.tick) NVSite.tick(dt, P);   // (the construction site's machines, js/nvsite.js)
    twMark(); stDrive(P, dt);
    if (school) schoolStep(P, dt, inp);
    MS.step(dt); ZB.step(dt); SO.step(dt, P);
    recHits();
    if (ghRec) ghSample(P);
    if (ghLap) ghLapSample(P);
    if (P.gear !== prevGear && prevGear > 0 && P.gear > 0) Sfx.shift(P.gear > prevGear);   // (up: the clack and a turbo's flutter; down: the clack and a blip)
    prevGear = P.gear;
    // feedback
    fbT -= dt;
    const imp = Math.max(P.hitWall, P.hitCar, (P.hitDebris || 0) * 0.6);   // running over debris thumps too
    cev.wall = Math.max(cev.wall, P.hitWall); cev.car = Math.max(cev.car, P.hitCar);
    if (imp > 1.5 && fbT <= 0) {
      fbT = 0.16;
      Sfx.crash(imp);
      if (imp > 3) { vibrate(Math.min(90, 20 + imp * 6)); Render.shake(Math.min(1.2, imp * (+S.xShake ? 0.14 : 0.08)), 'hit'); }
    }
    fallFb(P);   // (falling as a body: its knocks; back on the road: no landing after it)
    // landing after a jump: thump + small shake/vibration scaled by how hard the car came down
    if (prevAir && !P.air && P.impactVY < -2.5) {
      const hard = -P.impactVY;
      Sfx.crash(Math.min(4, hard * 0.45));
      if (hard > 5) vibrate(Math.min(60, 15 + hard * 4));
    }
    prevAir = P.air;
    // a jump: from the take-off to the landing (jumpLanded: the length on the HUD; the famous jump of def.jumpRec against its record)
    if (P.air && !jmp.air) { jmp.air = true; jmp.x = P.x; jmp.z = P.z; jmp.s = P.q.s; }
    else if (!P.air && jmp.air) { jmp.air = false; if (phase === 'racing' && !P.finished) jumpLanded(Math.hypot(P.x - jmp.x, P.z - jmp.z), jmp.s); }
    if (P.pitEv) { const e = P.pitEv; P.pitEv = null; pitEvent(e); }
    pitBar(P); pitHap(P, dt); pitTipStep(P, dt);
    if (race.wst && race.wst.ev !== wxSeen) { wxSeen = race.wst.ev; wxEvent(race.wst.evK, P); }
    if (race.fl) { const F = race.fl; if (F.ev !== flSeen) { flSeen = F.ev; flagEvent(F.evK, P); } if (F.pev !== flPSeen) { flPSeen = F.pev; flagPlayer(F.pevK); } }
    if (race.tf) { const L = race.tf; if (L.ev !== tfSeen) { for (const e of L.log) if (e.n > tfSeen) roadEvent(e.k, e.c, P); tfSeen = L.ev; } roadSound(P); }   // (the traffic's events in order: two in one step both heard)
    if (race.pol && race.pol.ev !== polSeen) for (const e of race.pol.log) if (e.n > polSeen) { polSeen = e.n; policeEvent(e.k, P, e); }
    if (race.chr && race.chr.q.length) for (const e of race.chr.q.splice(0)) chrEvent(e.k, e.c, P);
    if (track.def.pit && race.cars.length > 1) { aiPitHUD(P); pitSwingHUD(P); pitFightStep(P); pitOutStep(P); }
    if (race.wst && race.wst.tyres && P.ty && !dryHint && P.ty.k === 'wet' && race.wst.wx && race.wst.line < 0.12 && race.rain === 0 && phase === 'racing' && !P.finished) {   // (the line is dry: time for slicks)
      dryHint = true; toast(tr('Idealna linija je suha: dežne gume se na suhem hitro obrabijo. Zapelji v bokse po suhe gume.'), 4600); Comm.say('dryLine', null, 2); }
    if (track.def.pit && !race.nv && !pitHint && dmgOn() && P.dmg > 0.45 && phase === 'racing') { pitHint = true; Comm.say('pitAdvice', null, 3); }   // (the commentator tells where the pits are, no text on the screen)
    if (P.pitState === 'repair' && (!Render.crew || !Render.crew.P)) { pitWrenchT -= dt; if (pitWrenchT <= 0) { pitWrenchT = 0.28 + Math.random() * 0.35; Sfx.wrench(); } }   // (no crew of the player's: the old rattle; with the crew Sfx hears its guns, jacks and the rest itself: Sfx pitStep)
    if (P.propSnd) { Sfx.knock(P.propSnd, P.propSndV); if (P.propSndV > 9 && (P.propSnd === 'tstack' || P.propSnd === 'bstack' || P.propSnd === 'rbstack' || P.propSnd === 'crate' || P.propSnd === 'isign')) vibrate(25); P.propSnd = null; P.propSndV = 0; }   // knocked a cone, tyres or bales
    if (P.fall && !fallSeen && phase === 'racing') { fallSeen = true; showMsg(tr('ZGRMEL SI V PREPAD!'), 'slow', 2); Sfx.thud(1); vibrate(150); } else if (!P.fall) fallSeen = false;   // (Uncompahgre: over the edge of a drop, Race._fall)
    if ((P.offN || 0) !== (offCar === P ? offSeen : 0)) { offCar = P; offSeen = P.offN || 0; if (offSeen && phase === 'racing') { showMsg(tr('PREDALEČ OD CESTE!'), 'slow', 1.6); vibrate(60); } }   // (Killar: a road with no barriers, too far off it: put back on it, Race._offRoad)
    for (const c of race.cars) { c.hitWall = 0; c.hitCar = 0; c.hitDebris = 0; }
  }
  let fallSeen = false, offCar = null, offSeen = 0;   // (offCar, offSeen: the car and its count of times put back (Race._offRoad) last told)

  /* ---------------- the open road (Vršič: the duel in the traffic, the run from the police) ---------------- */
  // what happened on the road (race.tf.log: someone on foot or on a bicycle run over, a crash with the traffic) and with the police
  // (race.pol.log: the checkpoint, the chase, one more patrol car, a spike strip laid, a roadblock ahead, a flat tyre, a patrol car out of it,
  // the building at the top); the siren of the nearest chasing patrol car, the horns of the traffic
  let tfSeen = 0, polSeen = 0, tfHits = { ped: 0, bike: 0 }, polRun = { why: '', docs: false, park: false };   // (polRun: how the checkpoint went: fled how, asked for the documents, told to park)
  function roadEvent(k, c, P) {
    if (phase !== 'racing' || P.finished) return;
    const pen = race.pol || race.opts.remote ? '' : ' +5 s';   // (online, beg s prijatelji: no time penalties)
    if (c === P) {
      if (k === 'ped') { tfHits.ped++; showMsg(tr('POVOZIL SI PEŠCA!') + pen, 'slow', 2); Sfx.thud(0.8); vibrate(70); Comm.say('pedHit', null, 3); }
      else if (k === 'bike') { tfHits.bike++; showMsg(tr('POVOZIL SI KOLESARJA!') + pen, 'slow', 2); Sfx.thud(0.9); vibrate(70); Comm.say('bikeHit', null, 3); }
      else if (k === 'crash' && Math.random() < 0.5) Comm.say('trafficCrash', null, 2);
      if (rdOn) rdRoad(k, P);   // (the run from the police on Vršič: the radio hears of it)
    } else if (c && !c.police && (k === 'ped' || k === 'bike')) showMsg(tr(k === 'ped' ? 'TEKMEC JE POVOZIL PEŠCA' : 'TEKMEC JE POVOZIL KOLESARJA') + pen, 'gold', 1.6);
  }
  function policeEvent(k, P, e) {
    e = e || { s: P.q.s, u: 0, kind: '' };
    if (rdOn) polRadio(k, e, P);
    if (k === 'fled') polRun.why = e.why || 'drive';
    else if (k === 'chkDocs') polRun.docs = true;
    else if (k === 'chkPark') polRun.park = true;
    else if (k === 'chkParked') chkShot();   // (the driver gets out: the walk to the patrol car, filmed up the road)
    else if (k === 'hideout' && Render.goalShot) { Render.goalShot(race.pol.goal); $('hud').classList.add('shot'); }   // (into the building at the top: the camera outside its door)
    if (phase !== 'racing' || P.finished) return;
    if (!rdOn && POL_COMM[k]) Comm.say(POL_COMM[k], null, k === 'join' || k === 'wreck' ? 2 : 3);   // (a road the radio does not know: the commentator)
    if (k === 'fled') { showMsg(tr(e.why === 'hit' ? 'ZBIL SI POLICISTA!' : 'POLICIJA TE LOVI!'), 'slow', 2.2); if (e.why === 'hit') { Sfx.thud(0.9); vibrate(70); } }
    else if (k === 'spikes') showMsg(tr('BODIČASTI TRAK!'), 'slow', 2.2);
    else if (k === 'block') showMsg(tr(e.heavy ? 'TEŽKA ZAPORA NAPREJ!' : 'ZAPORA NAPREJ!'), 'slow', 2.2);
    else if (k === 'flat') { showMsg(tr('PREBITA GUMA!'), 'slow', 2); Sfx.pop(); vibrate(90); }
    else if (k === 'ram') vibrate(50);
    else if (k === 'wreck') showMsg(tr('PATRULJA JE IZLOČENA!'), 'fast', 1.6);
    else if (k === 'heli') showMsg(tr('HELIKOPTER!'), 'slow', 2);
    else if (k === 'ambush') showMsg(tr('ZASEDA!'), 'slow', 2);
    else if (k === 'undercover') showMsg(tr('NEOZNAČENA PATRULJA!'), 'slow', 2.2);
    else if (k === 'lost') showMsg(tr('IZGUBILI SO SLED!'), 'fast', 2.2);
    else if (k === 'spotted') showMsg(tr('SPET TE VIDIJO!'), 'slow', 1.8);
    else if (k === 'motoDown') { if (e.byP) { showMsg(tr('ZBIL SI POLICISTA!'), 'slow', 2); Sfx.thud(0.9); vibrate(70); } }
    else if (k === 'logs') { showMsg(tr('HLODI NA CESTI!'), 'fast', 2); Sfx.thud(1); setTimeout(() => Sfx.thud(0.7), 180); vibrate(60); }
  }

  /* ---------------- the police radio (the run from the police) ----------------
     Instead of the commentator (Comm.setRadioMode) the police talk on the radio the whole run: an English voice reads each line's English twin
     (Comm.radio, the places spelt for it: every voice of the game speaks English), the caption in the page's language (Slovenian: the line as
     written); no speech: captions only. The squelch opens, the line is
     said and shown at the bottom (its speaker's call sign first), the roger beep closes it, low static under it (Sfx.radioOpen / radioClose /
     radioBed). Who talks: the dispatcher (OKC Kranj), the units by their call signs (a patrol car by its unit number: Kranjska Gora 2; the
     motorcyclists, the unmarked car, the van), the helicopter (Bober, from Brnik), the station across the pass (PP Bovec); in person (no
     squelch) the officer at the checkpoint and the player's driver. A queue by priority (0 chatter, 1 an event, 2 a turn of the run, 3 in
     person; one too old is dropped, two up cuts in), never the same variant of a line twice running. Chatter by the stage: routine traffic
     before the checkpoint; the car called in there; in the chase where the player is (the real places: the streets of Kranjska Gora, Jasna,
     the bridge, the hairpins by number, the huts, the pass), how fast and which way, the requests and the replies (spike strips, roadblocks,
     the helicopter, no firearms, the road closed on the Trenta side, backup), the search once they lost the player; every event of the core
     (race.pol.log) and the people run over (race.tf.log) */
  // the places by the road: [locative with its preposition, dative (after 'proti'), instrumental (after 'pred'), English, its English preposition]
  const RD_PL = { 'Kranjska Gora': ['v Kranjski Gori', 'Kranjski Gori', 'Kranjsko Goro', 'Kranyska Gora', 'in'], 'Jasna': ['pri Jasni', 'Jasni', 'Jasno', 'Lake Yasna', 'at'],
    'Razgledni stolp': ['pri razglednem stolpu na Jasni', 'razglednemu stolpu', 'razglednim stolpom', 'the lookout tower at Yasna', 'by'], 'Eriški most': ['pri Eriškem mostu', 'Eriškemu mostu', 'Eriškim mostom', 'the Erishki bridge', 'at'],
    'Šumica': ['pri Šumici', 'Šumici', 'Šumico', 'Shoomitsa', 'at'], 'Ruski križ': ['pri Ruskem križu', 'Ruskemu križu', 'Ruskim križem', 'the Russian Cross', 'at'],
    'Mihov dom': ['pri Mihovem domu', 'Mihovemu domu', 'Mihovim domom', 'Meehov dom', 'at'], 'Ruska kapelica': ['pri Ruski kapelici', 'Ruski kapelici', 'Rusko kapelico', 'the Russian Chapel', 'at'],
    'Koča na Gozdu': ['pri Koči na Gozdu', 'Koči na Gozdu', 'Kočo na Gozdu', 'Kocha na Gozdu', 'at'], 'Ajdovska deklica': ['pod Ajdovsko deklico', 'Ajdovski deklici', 'Ajdovsko deklico', 'the Heathen Maiden', 'below'],
    'Tonkina koča': ['pri Tonkini koči', 'Tonkini koči', 'Tonkino kočo', 'Tonkina kocha', 'at'], 'Erjavčeva koča': ['pri Erjavčevi koči', 'Erjavčevi koči', 'Erjavčevo kočo', 'the Erjavets hut', 'at'],
    'Vršič': ['na Vršiču', 'Vršiču', 'Vršičem', 'the Vrshich pass', 'on'], 'Tičarjev dom': ['pri Tičarjevem domu', 'Tičarjevemu domu', 'Tičarjevim domom', 'Ticharyev dom', 'at'],
    'Poštarski dom': ['pri Poštarskem domu', 'Poštarskemu domu', 'Poštarskim domom', 'Poshtarski dom', 'at'] };
  const RD_EXTRA = [['Razgledni stolp', 2106], ['Tičarjev dom', 12593], ['Poštarski dom', 12667]];   // (by the road, not among def.names: metres after the start line)
  // the streets of Kranjska Gora (Track.stubs by name): [in it, into it, out of it, with it (a junction), English, its dead end, English 'on' (a road) not 'in']
  const RD_ST = { 'Naselje Slavka Černeta': ['v Naselju Slavka Černeta', 'v Naselje Slavka Černeta', 'iz Naselja Slavka Černeta', 'z Naseljem Slavka Černeta', 'the Slavko Cherne estate', 'ulica', 0],
    'Koroška ulica': ['v Koroški ulici', 'v Koroško ulico', 'iz Koroške ulice', 's Koroško ulico', 'Koroshka street', 'ulica', 0],
    'Borovška cesta': ['na Borovški cesti', 'na Borovško cesto', 'z Borovške ceste', 'z Borovško cesto', 'Borovshka street', 'dela', 1],
    'Ulica Josipa Vandota': ['v Ulici Josipa Vandota', 'v Ulico Josipa Vandota', 'iz Ulice Josipa Vandota', 'z Ulico Josipa Vandota', 'Vandot street', 'ulica', 0],
    'Podbreg': ['v Podbregu', 'v Podbreg', 'iz Podbrega', 's Podbregom', 'Podbreg', 'ulica', 0],
    'Ulica dr. Josipa Tičarja': ['v Ulici dr. Josipa Tičarja', 'v Ulico dr. Josipa Tičarja', 'iz Ulice dr. Josipa Tičarja', 'z Ulico dr. Josipa Tičarja', 'Tichar street', 'ulica', 0],
    'Naselje Ivana Krivca': ['v Naselju Ivana Krivca', 'v Naselje Ivana Krivca', 'iz Naselja Ivana Krivca', 'z Naseljem Ivana Krivca', 'the Ivan Krivets estate', 'ulica', 0] };
  // a side road without a name by its kind (0 a street, 1 a driveway, 2 a forest road; a driveway of gravel), as RD_ST
  const RD_SK = [['v stranski ulici', 'v stransko ulico', 'iz stranske ulice', 's stransko ulico', 'a side street', 'ulica', 0], ['na dovozni poti', 'na dovozno pot', 'z dovozne poti', 'z dovozno potjo', 'a driveway', 'pot', 1],
    ['na gozdni cesti', 'na gozdno cesto', 'z gozdne ceste', 'z gozdno cesto', 'a forest road', 'cesta', 1]], RD_SKG = ['na makadamski poti', 'na makadamsko pot', 'z makadamske poti', 'z makadamsko potjo', 'a gravel track', 'pot', 1];
  const RD_DEAD = { ulica: ['to je slepa ulica', 'it is a dead end'], cesta: ['to je slepa cesta', 'it is a dead end'], pot: ['to je slepa pot', 'it is a dead end'], dela: ['tam je cesta zaprta zaradi del', 'the road is closed for works there'] };
  // the speakers: [caption, call sign in a Slovenian line, in English (the voice says it before the line)] (the units: rdCall)
  const RD_WHO = { okc: ['OKC KRANJ', '', ''], heli: ['BOBER', 'Bober', 'Bober'], bov: ['PP BOVEC', 'Postaja Bovec', 'Bovets station'], cop: ['POLICIST', '', ''], drv: ['TI', '', ''] };
  const rdCall = (u, kind) => kind === 'moto' ? [tr('MOTORIST {0}', u), 'Motorist ' + u, 'Bike ' + u] : kind === 'uc' ? [tr('CIVILNA {0}', u), 'Civilna ' + u, 'Unmarked ' + u] : kind === 'van' || !u ? [tr('KOMBI'), 'Kombi', 'Van'] : ['KG-' + u, 'Kranjska Gora ' + u, 'Kranyska Gora ' + u];   // (the labels on the page in its language)
  // the player's car as the police describe it: the colour (the formula is feminine), the model ([Slovenian, English])
  const RD_COL = [['rdeč', 'rdeča', 'red'], ['bel', 'bela', 'white'], ['moder', 'modra', 'blue'], ['rumen', 'rumena', 'yellow'], ['grafiten', 'grafitna', 'graphite'], ['zelen', 'zelena', 'green'], ['oranžen', 'oranžna', 'bright orange'], ['vijoličen', 'vijolična', 'purple'],
    ['srebrn', 'srebrna', 'silver'], ['siv', 'siva', 'grey'], ['srednje moder', 'srednje modra', 'mid-blue'], ['bordo', 'bordo', 'burgundy'], ['turkizen', 'turkizna', 'turquoise'], ['roza', 'roza', 'pink'], ['limetno zelen', 'limetno zelena', 'lime green'], ['bronast', 'bronasta', 'bronze'],
    ['jeklen', 'jeklena', 'steel'], ['srebrn', 'srebrna', 'silver'], ['siv', 'siva', 'grey']];
  // the lines: key -> its variants [Slovenian, English] ({at} where, {to} which way, {dir} heading for, {v} km/h, {car} the player's car, {U} the
  // unit spoken to, {sacc} / {sgen} / {sloc} into / out of / in a side road, {dead} its dead end)
  const RL = {
    chkSeen: [['Proti kontroli prihaja {car}. Ustavljam {ga}.', 'A {car} coming up to the checkpoint. Pulling it over.'], ['Prihaja {car}, smer Vršič. Ustavil {ga} bom.', 'A {car} heading for the pass. I will stop it.'], ['Na kontroli ustavljam {carA}.', 'Stopping a {car} at the checkpoint.']],
    chkSeenFast: [['Proti kontroli zelo hitro prihaja {car}! Ustavil {ga} bom.', 'A {car} coming up to the checkpoint very fast! I will stop it.']],
    chkStop: [['Voznik je ustavil, grem k njemu.', 'He has stopped, going over to him.'], ['Ustavil je, preverjam dokumente.', 'He has stopped, checking his papers.']],
    chkDocs: [['Dober dan, prometna kontrola. Vozniško in prometno dovoljenje, prosim.', 'Good afternoon, traffic control. Driving licence and registration, please.'], ['Dober dan, policija. Vozniško in prometno dovoljenje, prosim.', 'Good afternoon, police. Licence and registration, please.']],
    chkNoDocs: [['Ehm... nimam jih pri sebi.', 'Erm... I don\'t have them on me.'], ['Ehm... nimam jih pri sebi. Doma so ostali.', 'Erm... I don\'t have them on me. I left them at home.']],
    chkPark: [['Potem zapeljite ob rob vozišča, parkirajte in pojdite z mano na policijsko postajo.', 'Then pull over to the side of the road, park, and come with me to the police station.'], ['Potem zapeljite ob rob vozišča in parkirajte. Z mano greste na policijsko postajo.', 'Then pull over to the side of the road and park. You are coming with me to the police station.']],
    chkParked: [['Ugasnite motor in izstopite, prosim.', 'Switch off the engine and step out, please.'], ['Izstopite, prosim. Greva do patrulje.', 'Step out, please. We are going to the patrol car.']],
    chkTake: [['Voznik nima dokumentov, peljemo ga na postajo.', 'The driver has no papers, we are taking him to the station.'], ['Voznik brez dokumentov, pridržan. Peljemo ga na postajo.', 'A driver without papers, detained. Taking him to the station.']],
    arrested: [['Razumem, {U}. Vozilo ostane ob Vršiški cesti, pošiljam pajka.', 'Copy, {U}. The car stays on the Vrshich road, sending a tow truck.'], ['Razumem, {U}. Pripeljite ga na postajo.', 'Copy, {U}. Bring him to the station.']],
    fledShout: [['Stojte! Policija!', 'Stop! Police!'], ['Hej! Ustavite!', 'Hey! Stop!'], ['Stoj! Stoj!', 'Stop! Stop!']],
    fledSkip: [['Voznik ni ustavil, zapeljal je skozi kontrolo! Gre za {carA}, smer Jasna. Gremo za njim!', 'The driver did not stop, he drove straight through the checkpoint! A {car}, heading for Lake Yasna. In pursuit!'], ['Ni ustavil na kontroli na Vršiški cesti! Gre za {carA}, gremo za njim!', 'He did not stop at the checkpoint on the Vrshich road! A {car}, in pursuit!']],
    fledDrive: [['Voznik je pobegnil s kontrole na Vršiški cesti! Gre za {carA}, smer Vršič. Gremo za njim!', 'The driver has fled the checkpoint on the Vrshich road! A {car}, heading for the pass. In pursuit!'], ['Ustavil je, potem pa speljal s kontrole! Gre za {carA}. Gremo za njim!', 'He stopped, then drove off from the checkpoint! A {car}. In pursuit!']],
    fledDocs: [['Pobegnil je s kontrole, ko sem hotel dokumente! Gre za {carA}, smer Vršič. Gremo za njim!', 'He drove off when I asked for his papers! A {car}, heading for the pass. In pursuit!']],
    fledPark: [['Namesto da bi parkiral, je pobegnil s kontrole! Gre za {carA}, smer Vršič. Gremo za njim!', 'Instead of pulling over he has fled the checkpoint! A {car}, heading for the pass. In pursuit!']],
    fledHit: [['Voznik je zbil policista na kontroli in pobegnil! Pošljite reševalce na Vršiško cesto!', 'The driver has knocked down an officer at the checkpoint and fled! Send an ambulance to the Vrshich road!']],
    fledAll: [['Razumem. Vsem enotam: pobegli voznik na Vršiški cesti, vozilo je {car}, smer Jasna in Vršič. Previdno.', 'Copy. All units: a driver fleeing on the Vrshich road, a {car}, heading for Lake Yasna and the pass. Careful.'], ['Razumem, {U}. Vsem enotam: pobeg s kontrole v Kranjski Gori, vozilo je {car}, smer Vršič.', 'Copy, {U}. All units: a driver has fled the checkpoint in Kranyska Gora, a {car}, heading for the pass.']],
    join: [['Priključujem se zasledovanju {at}.', 'Joining the pursuit {at}.'], ['Za vami sem {at}.', 'Right behind you {at}.'], ['Na poti sem, za vami {at}.', 'On my way, behind you {at}.']],
    joinMoto: [['Na motorju sem za njim {at}.', 'On the bike, on his tail {at}.'], ['Za njim sem {at}, v serpentinah sem hitrejši.', 'On his tail {at}, I am quicker in the hairpins.']],
    joinStub: [['Prihajam {sgen}, pred njim sem!', 'Coming {sgen}, I am ahead of him!'], ['Čakal sem {sloc}, zdaj grem ven pred njega!', 'I was waiting {sloc}, pulling out in front of him!']],
    spikes: [['Bodice so položene {at}.', 'The stinger is down {at}.'], ['Trak z bodicami je čez cesto {at}.', 'Spike strip across the road {at}.'], ['Bodice {at} so pripravljene, čakamo ga.', 'Spikes ready {at}, waiting for him.']],
    block: [['Zapora {at} je postavljena.', 'The roadblock {at} is in place.'], ['Cesta {at} je zaprta z vozili.', 'The road is blocked with cars {at}.']],
    blockHeavy: [['Kombi stoji prečno čez cesto {at}, z bodicami. Ne bo prišel skozi!', 'A van across the road {at}, with spikes. He won\'t get through!'], ['Težka zapora {at}: kombi, patrulja in bodice.', 'A heavy roadblock {at}: a van, a patrol car and spikes.']],
    flat: [['Zadel je bodice, guma je prebita!', 'He hit the spikes, a tyre is gone!'], ['Prebita guma! Upočasnjuje.', 'Flat tyre! He is slowing down.'], ['Bodice so ga dobile!', 'The spikes got him!']],
    ram: [['Zadel sem ga, še vedno pelje.', 'Made contact, he is still going.'], ['Kontakt! Še vedno vozi.', 'Contact! Still moving.'], ['Rinem ga s ceste!', 'Pushing him off the road!']],
    wreck: [['Avto je razbit, izločen sem {at}. Potrebujem vleko.', 'The car is wrecked, I am out {at}. I need a tow.'], ['Ne morem več naprej, avto je uničen {at}.', 'I cannot go on, the car is finished {at}.']],
    wreckFlat: [['Prebite gume, ne morem naprej {at}.', 'My tyres are gone, I cannot go on {at}.'], ['Vozim na platiščih, izločen sem {at}.', 'I am on the rims, I am out {at}.']],
    wreckStuck: [['Obtičal sem {at}. Nadaljujte brez mene.', 'I am stuck {at}. Carry on without me.'], ['Zagozdil sem se {at}, ne pridem ven.', 'I am wedged in {at}, I cannot get out.']],
    motoDownP: [['Motorist je padel {at}! Osumljenec ga je zbil. Pošljite reševalce!', 'The motorcyclist is down {at}! The suspect knocked him off. Send an ambulance!'], ['Zbil je našega motorista {at}! Rabimo reševalce!', 'He has knocked our motorcyclist off {at}! We need an ambulance!']],
    motoDown: [['Padel sem {at}. V redu sem, nadaljujte.', 'I came off {at}. I am fine, carry on.'], ['Motor mi je zdrsnil {at}. Nič hudega, nadaljujte.', 'My bike slid away {at}. Nothing serious, carry on.']],
    heli: [['Nad osumljencem sem {at}. Vidim ga.', 'Over the suspect {at}. I have him.'], ['Prevzemam sledenje {at}. Ne bo nam ušel.', 'Taking over the pursuit {at}. He won\'t get away.']],
    heliOut: [['Gorivo mi pohaja, vračam se na Brnik.', 'Running low on fuel, heading back to Brnik.'], ['Moram natočiti gorivo. Nadaljujte brez mene.', 'I need to refuel. Carry on without me.']],
    ambush: [['V zasedi {at}: vidim ga, grem za njim!', 'Waiting {at}: I see him, going after him!'], ['Peljal je mimo zasede {at}. Za njim sem!', 'He went past the ambush {at}. On him!']],
    undercover: [['Osumljenec je tik za mano, prižigam modre luči!', 'The suspect is right behind me, lights on!'], ['Pred njim sem {at}, zaviram ga!', 'I am ahead of him {at}, slowing him down!']],
    lost: [['Izgubil sem ga {at}.', 'I have lost him {at}.'], ['Ne vidim ga več. Zadnjič je bil {at}.', 'I cannot see him any more. Last seen {at}.']],
    lostAll: [['Vsem enotam: preiščite cesto {to} in stranske poti.', 'All units: search the road {to} and the side roads.'], ['Vsem enotam: osumljenca iščemo {at}. Preverite gozdne ceste.', 'All units: we are looking for the suspect {at}. Check the forest roads.']],
    spotted: [['Spet ga vidim {at}!', 'I have him again {at}!'], ['Imamo ga spet, {at}, smer {dir}!', 'Got him again, {at}, heading for {dir}!']],
    busted: [['Osumljenec je ustavljen {at}. Aretacija!', 'The suspect is stopped {at}. Making the arrest!'], ['Imamo ga {at}! Konec je.', 'We have him {at}! It is over.']],
    bustedAll: [['Razumem. Vsem enotam: zasledovanje je končano.', 'Copy. All units: the pursuit is over.'], ['Odlično. Vsem enotam: konec zasledovanja.', 'Well done. All units: the pursuit is over.']],
    logs: [['Pozor, hlodi na cesti {at}! Vse enote, previdno!', 'Watch out, logs on the road {at}! All units, careful!'], ['Hlodi so se zakotalili čez cesto {at}!', 'Logs rolling across the road {at}!']],
    logHit: [['Zapeljal sem na hlode!', 'I have hit the logs!'], ['Hlodi! Zadel sem jih.', 'Logs! I hit them.']],
    hideout: [['Izgubili smo ga na Vršiču. Kot bi se udrl v zemljo.', 'We have lost him on Vrshich. Vanished into thin air.'], ['Na prelazu ga ni več. Nikjer ga ne vidim.', 'He is gone at the pass. I cannot see him anywhere.']],
    hideoutAll: [['Vsem enotam: preverite parkirišča na prelazu in cesto proti Trenti.', 'All units: check the car parks at the pass and the road to Trenta.'], ['Vsem enotam: preverite parkirišče pri Poštarskem domu in koče na prelazu.', 'All units: check the car park at Poshtarski dom and the huts at the pass.']],
    hideoutBov: [['Pri Tičarjevem domu ga ni bilo, cesta v Trento je zaprta.', 'He did not come past Ticharyev dom, the road to Trenta is closed.']],
    stubIn: [['Zavil je {sacc}, {dead}! Gremo za njim, zaprite izvoz.', 'He turned {sacc}, {dead}! Going in after him, block the exit.'], ['Osumljenec je zavil {sacc}. Za njim sem, {dead}!', 'The suspect turned {sacc}. I am on him, {dead}!']],
    stubInAck: [['Razumem. Naslednja enota naj zapre izvoz.', 'Copy. Next unit, block the exit.'], ['Razumem. Ostanite pri izvozu, da ne uide.', 'Copy. Stay at the exit so he does not get away.']],
    stubEnd: [['Na koncu ceste je, obkoljen! Ne more nikamor.', 'He is at the end of the road, boxed in! Nowhere to go.'], ['Konec ceste, obkoljen je. Pazite, lahko se obrne!', 'End of the road, he is surrounded. Careful, he may turn round!']],
    stubOut: [['Spet je na glavni cesti {at}, smer {dir}!', 'Back on the main road {at}, heading for {dir}!'], ['Ušel je {sgen}, spet je na glavni cesti!', 'He got {sgen}, back on the main road!']],
    ped: [['Povozil je pešca {at}! Pokličite reševalce!', 'He has run over a pedestrian {at}! Call an ambulance!'], ['Pešec je povožen {at}! Rabimo reševalce!', 'A pedestrian has been hit {at}! We need an ambulance!']],
    pedFree: [['Vsem enotam: {at} je voznik povozil pešca in odpeljal naprej. Vozilo je {car}, smer Vršič.', 'All units: a driver has run over a pedestrian {at} and driven on. A {car}, heading for the pass.']],
    bike: [['Zbil je kolesarja {at}! Potrebujemo reševalce.', 'He has knocked a cyclist off {at}! We need an ambulance.'], ['Kolesar je zbit {at}, pokličite reševalce!', 'A cyclist has been hit {at}, call an ambulance!']],
    bikeFree: [['Vsem enotam: {at} je voznik zbil kolesarja in odpeljal naprej. Vozilo je {car}.', 'All units: a driver has knocked a cyclist off {at} and driven on. A {car}.']],
    medic: [['Reševalci so na poti.', 'An ambulance is on its way.'], ['Razumem, pošiljam reševalce.', 'Copy, sending an ambulance.']],
    crash: [['Trčil je v vozilo {at}, pelje naprej!', 'He hit a car {at}, still going!'], ['Zadel je avto {at} in vozi naprej!', 'He has hit a car {at} and keeps going!']],
    pos: [['Osumljenec je {at}, pelje {to}, okoli {v} km/h.', 'The suspect is {at}, heading {to}, doing about {v}.'], ['Sem za njim {at}, hitrost {v} km/h, smer {dir}.', 'Behind him {at}, doing {v}, heading for {dir}.'], ['Še vedno ga imam, {at}. Pelje {to}.', 'Still have him, {at}. Heading {to}.'], ['Je {at}, okoli {v} km/h. Ostajam za njim.', 'He is {at}, about {v}. Staying with him.']],
    posVillage: [['Divja skozi Kranjsko Goro, {v} km/h! Pazite na pešce.', 'Tearing through Kranyska Gora at {v}! Watch out for people on foot.'], ['Po Vršiški cesti pelje {v} km/h, proti Jasni.', 'Doing {v} up the Vrshich road, towards Lake Yasna.']],
    posJasna: [['Pelje mimo jezera Jasna, {v} km/h.', 'Going past Lake Yasna at {v}.'], ['Ob jezeru Jasna je, pelje {to}.', 'He is by Lake Yasna, heading {to}.']],
    posHair: [['V serpentinah je, {at}. Tlakovci so spolzki.', 'In the hairpins, {at}. The cobbles are slippery.'], ['Gre skozi serpentine, {at}, smer {dir}.', 'Going through the hairpins, {at}, heading for {dir}.']],
    posFast: [['Vozi kot nor, {at}, {v} km/h!', 'Driving like a maniac, {at}, {v}!'], ['Nevarna vožnja {at}, več kot {v} km/h!', 'Dangerous driving {at}, over {v}!']],
    posSlow: [['Upočasnil je {at}. Morda bo ustavil.', 'He has slowed down {at}. He may stop.'], ['Komaj še pelje, {at}. Pripravite se.', 'He is barely moving, {at}. Get ready.']],
    posDown: [['Obrnil je! Pelje nazaj proti Kranjski Gori, {at}.', 'He has turned round! Heading back down to Kranyska Gora, {at}.'], ['Pozor, vozi navzdol, {at}!', 'Careful, he is driving back down, {at}!']],
    posTop: [['Skoraj je na prelazu, na 1611 metrih. Pelje {to}.', 'Nearly at the top of the pass, sixteen hundred metres up. Heading {to}.'], ['Tik pod vrhom Vršiča je, okoli {v} km/h.', 'Just below the top of Vrshich, about {v}.']],
    posStub: [['Še vedno je {at}, za njim smo.', 'Still {at}, we are right behind him.'], ['Je {at}, ven ne more.', 'He is {at}, he cannot get out.']],
    posHeli: [['Vidim ga {at}, pelje {to}.', 'I see him {at}, heading {to}.'], ['Še vedno je pod mano, {at}, okoli {v} km/h.', 'Still right below me, {at}, about {v}.']],
    ack: [['Razumem, {U}.', 'Copy, {U}.'], ['Razumem. Ostanite za njim.', 'Copy. Stay with him.'], ['Razumem, {U}. Pazite na promet.', 'Copy, {U}. Mind the traffic.']],
    spikeAsk: [['Prosim za dovoljenje za bodice {at}.', 'Requesting permission for a stinger {at}.'], ['OKC, lahko položimo bodice {at}?', 'Control, can we lay a stinger {at}?']],
    spikeOk1: [['Odobreno, {U}. Samo bodice, orožje ni dovoljeno.', 'Approved, {U}. Spikes only, no firearms.']],
    spikeOk: [['Dovoljenje odobreno. Bodice {at}.', 'Permission granted. A stinger {at}.'], ['Odobreno, {U}.', 'Approved, {U}.']],
    blockSet: [['Postavljamo zaporo {at}.', 'Setting up a roadblock {at}.'], ['Gremo zapret cesto {at}.', 'Going to close the road {at}.']],
    blockOk: [['Razumem. Previdno, voznik je nevaren.', 'Copy. Careful, the driver is dangerous.'], ['Razumem, {U}. Pustite vrzel za promet.', 'Copy, {U}. Leave a gap for the traffic.']],
    heliAsk: [['OKC, potrebujemo helikopter!', 'Control, we need the helicopter!'], ['Prosim za helikopter, ne moremo ga dohiteti.', 'Requesting the helicopter, we cannot catch him.']],
    heliOk: [['Bober vzleta z Brnika.', 'Bober is taking off from Brnik.'], ['Razumem. Bober je že na poti z Brnika.', 'Copy. Bober is already on its way from Brnik.']],
    guns: [['Lahko streljamo v gume?', 'Can we shoot at his tyres?']],
    gunsNo: [['Negativno! Orožje ni dovoljeno, samo bodice.', 'Negative! No firearms, spikes only.']],
    trenta: [['Obvestili smo policijsko postajo Bovec. Cesto zapirajo na trentarski strani, pri Tičarjevem domu.', 'Bovets station is informed. They are closing the road on the Trenta side, at Ticharyev dom.']],
    trentaBov: [['Cesta je zaprta pri Tičarjevem domu. Čez prelaz ne bo prišel.', 'The road is closed at Ticharyev dom. He won\'t get over the pass.']],
    backup: [['Potrebujemo okrepitve!', 'We need backup!'], ['OKC, pošljite še eno enoto!', 'Control, send another unit!']],
    backupOk: [['Pošiljam enoto z Jesenic.', 'Sending a unit from Yesenitse.'], ['Razumem, okrepitve so na poti.', 'Copy, backup is on its way.']],
    where: [['Kje je osumljenec? Javite položaj.', 'Where is the suspect? Report his position.']],
    whereU: [['Ne vidim ga, zadnjič je bil {at}.', 'I have lost sight of him, last seen {at}.'], ['Nimam ga na očeh. Nazadnje {at}.', 'I do not have him in sight. Last seen {at}.']],
    search: [['Vsem enotam: iščemo ga {at}. Preverite stranske poti in parkirišča.', 'All units: we are searching {at}. Check the side roads and the car parks.'], ['Vsem enotam: počasi naprej in glejte v gozdne ceste {at}.', 'All units: slowly on, look into the forest roads {at}.']],
    searchU: [['{at} ga ni.', 'He is not {at}.'], ['Preverjam cesto {at}, nič.', 'Checking the road {at}, nothing.']]
  };
  // before the checkpoint: routine traffic on the radio, one exchange at a time ([who, Slovenian, English]; u1..u3 the units of Kranjska Gora;
  // the first one always: the checkpoint set up), the weather's own (RD_WX)
  const RD_FREE = [
    [['okc', 'Vsem enotam: na Vršiški cesti v Kranjski Gori je postavljena kontrola prometa.', 'All units: a traffic checkpoint is set up on the Vrshich road in Kranyska Gora.'], ['u1', 'Kontrola stoji, ustavljamo vozila proti Vršiču.', 'The checkpoint is up, stopping cars heading for the pass.']],
    [['okc', 'Kranjska Gora 2, manjša prometna nesreča v Gozdu Martuljku, brez poškodovanih. Prevzemi.', 'Unit two, a minor collision at Gozd Martoolyek, nobody hurt. Take it.'], ['u2', 'Razumem, na poti sem.', 'Copy, on my way.']],
    [['okc', 'Vsem enotam: skupina kolesarjev na cesti proti Jasni. Previdno.', 'All units: a group of cyclists on the road to Lake Yasna. Careful.']],
    [['u3', 'Patrulja v Podkorenu, vse je mirno.', 'Patrol at Podkoren, all quiet.'], ['okc', 'Razumem, Kranjska Gora 3.', 'Copy, unit three.']],
    [['okc', 'Kranjska Gora 1, kako je na kontroli?', 'Unit one, how is the checkpoint?'], ['u1', 'Mirno. Nekaj turistov, vsi imajo dokumente.', 'Quiet. A few tourists, all with their papers.']],
    [['okc', 'Pohodniki pri Erjavčevi koči prijavljajo slabo parkirana vozila ob cesti.', 'Hikers at the Erjavets hut report cars parked badly along the road.'], ['u3', 'Razumem, pogledam, ko bom zgoraj.', 'Copy, I will have a look when I am up there.']],
    [['u2', 'Pri Jasni je veliko pešcev, previdno skozi.', 'Lots of people on foot at Lake Yasna, go easy through there.']],
    [['okc', 'Avtobus proti Vršiču je odpeljal iz Kranjske Gore, ustavlja na vseh postajah.', 'The bus to Vrshich has left Kranyska Gora, stopping at every stop.']],
    [['u1', 'Na kontroli smo oglobili voznika brez varnostnega pasu.', 'We fined a driver without a seat belt at the checkpoint.']],
    [['okc', 'Pri Ruski kapelici je danes spominska slovesnost, na cesti bo več avtobusov.', 'A memorial at the Russian Chapel today, more buses on the road.']],
    [['bov', 'Kolegi, na trentarski strani je vse mirno.', 'All quiet on the Trenta side, colleagues.']]];
  const RD_WX = { dry: [['okc', 'Poročilo z Vršiča: cesta je prevozna, na prelazu je gneča.', 'Report from Vrshich: the road is open, busy at the pass.']],
    rain: [['okc', 'Na Vršiču dežuje, tlakovane serpentine so spolzke.', 'It is raining on Vrshich, the cobbled hairpins are slippery.']],
    snow: [['okc', 'Na Vršiču sneži, vozila brez verig obračamo pri Mihovem domu.', 'Snow on Vrshich, cars without chains are turned back at Meehov dom.']] };
  // what the voice says: the line's English twin, its speaker's English call sign first (in any language of the page)
  const rdSay = (C) => C.cen ? C.cen + ', ' + C.en : C.en;
  let rd = null, rdGeoT = null, rdGeoV = null;
  // the roads the radio knows (its places, call signs and chatter are Vršič's): there it speaks instead of the commentator (rdOn: this run's);
  // elsewhere (Los Caracoles) the commentator calls the run from the police (POL_COMM: its lines for the events)
  const rdKnows = (d) => !!d && d.id === 'vrsic';
  let rdOn = false;
  const POL_COMM = { join: 'policeJoin', spikes: 'spikes', block: 'roadblock', flat: 'flat', wreck: 'policeWreck' };
  // the places up the road (def.names, the bus stops, a few more) and the named streets' junctions, in metres after the start line
  function rdGeo() {
    if (rdGeoT === track) return rdGeoV;
    const D = track.def, pl = [], add = (n, d) => { if (RD_PL[n] && !pl.some(p => p.n === n && Math.abs(p.d - d) < 300)) pl.push({ n, d, f: RD_PL[n] }); };
    for (const q of D.names || []) { const m = /^Serpentina \d+ · (.+)$/.exec(q.n); add(m ? m[1] : q.n.split(' · ')[0], q.d); }
    for (const [d, , n] of D.stops || []) add(n, d);
    for (const [n, d] of RD_EXTRA) add(n, d);
    pl.sort((a, b) => a.d - b.d);
    rdGeoT = track; return (rdGeoV = { pl, hp: (D.hairpins || []).map(h => h[0]), st: (track.stubs || []).filter(S => RD_ST[S.name]).map(S => ({ d: S.s0 - track.startS, f: RD_ST[S.name] })) });
  }
  // where s (m along the road) is, as the police say it ([Slovenian, English]); k: the side road it is in (-1 none)
  function rdWhere(s, k) {
    const G = rdGeo(), d = s - track.startS, hp = G.hp;
    if (k >= 0 && track.stubs && track.stubs[k]) return rdStub(track.stubs[k], 0);
    let hi = -1, pb = null;
    for (let i = 0; i < hp.length; i++) if (Math.abs(hp[i] - d) < 60) hi = i;
    for (const p of G.pl) if (Math.abs(p.d - d) < 220 && (!pb || Math.abs(p.d - d) < Math.abs(pb.d - d))) pb = p;
    if (hi >= 0) { const nm = pb && Math.abs(pb.d - hp[hi]) < 25 ? pb : null;   // (a hairpin by its number, and its name: pri 8. serpentini, Ruska kapelica)
      return ['pri ' + (hi + 1) + '. serpentini' + (nm ? ', ' + nm.n : ''), 'at hairpin ' + (hi + 1) + (nm ? ', ' + nm.f[3] : '')]; }
    if (pb) return [pb.f[0], pb.f[4] + ' ' + pb.f[3]];
    let i = 0; while (i < hp.length - 1 && hp[i + 1] < d) i++;
    if (hp.length > 1 && d > hp[0] && d < hp[hp.length - 1] && hp[i + 1] - hp[i] < 700) return ['med ' + (i + 1) + '. in ' + (i + 2) + '. serpentino', 'between hairpins ' + (i + 1) + ' and ' + (i + 2)];
    if (d < 1300) { let sb = null; for (const q of G.st) if (Math.abs(q.d - d) < 60 && (!sb || Math.abs(q.d - d) < Math.abs(sb.d - d))) sb = q;   // (the village: the junctions of its streets)
      return sb ? ['na Vršiški cesti pri križišču ' + sb.f[3], 'on the Vrshich road at the junction with ' + sb.f[4]] : ['na Vršiški cesti v Kranjski Gori', 'on the Vrshich road in Kranyska Gora']; }
    const nx = G.pl.find(p => p.d > d), nh = hp.findIndex(h => h > d), h = nh >= 0 && (!nx || hp[nh] < nx.d);   // (the next place up the road, or the next hairpin: so far below it)
    const gap = h ? hp[nh] - d : nx ? nx.d - d : 1e9, m = Math.max(100, Math.round(gap / 100) * 100);
    if (gap < 950) return h ? ['okoli ' + m + ' m pred ' + (nh + 1) + '. serpentino', 'about ' + m + ' metres below hairpin ' + (nh + 1)] : ['okoli ' + m + ' m pred ' + nx.f[2], 'about ' + m + ' metres below ' + nx.f[3]];
    return nx ? ['na cesti proti ' + nx.f[1], 'on the road to ' + nx.f[3]] : ['pod prelazom', 'below the pass'];
  }
  // a side road as the police name it ([Slovenian, English]); c: 0 in it, 1 into it, 2 out of it; one without a name by its kind and where it is
  function rdStub(S, c) {
    const f = RD_ST[S.name], g = f || (S.kind === 1 && S.grav ? RD_SKG : RD_SK[S.kind] || RD_SK[0]), en = (g[6] ? ['on ', 'onto ', 'off '] : ['in ', 'into ', 'out of '])[c] + g[4];
    if (f) return [g[c], en];
    const at = S.s0 - track.startS < 1300 ? ['v Kranjski Gori', 'in Kranyska Gora'] : rdWhere(S.s0, -1);
    return [g[c] + ' ' + at[0], en + ' ' + at[1]];
  }
  // the side road of an event (its name, kind and junction: extra { stub, sKind }, s)
  const rdStubOf = (e) => (track.stubs || []).find(S => S.name === (e.stub || '') && S.kind === e.sKind && Math.abs(S.s0 - e.s) < 3) || { name: e.stub || '', kind: e.sKind || 0, s0: e.s, grav: false };
  // which way the player drives (up: on to the pass; down: back to Kranjska Gora), towards where
  const rdUp = (P) => !(P.speed > 4 && P.q.i >= 0 && P.vx * track.tx[P.q.i] + P.vz * track.tz[P.q.i] < 0);
  function rdToward(s, up) {
    if (!up) return ['proti Kranjski Gori', 'back down to Kranyska Gora'];
    const nx = rdGeo().pl.find(p => p.d > s - track.startS + 230 && p.d < track.raceLen + 100);   // (past the one they are at: rdWhere names one up to 220 m off)
    return nx ? ['proti ' + nx.f[1], 'towards ' + nx.f[3]] : ['proti prelazu', 'towards the pass'];
  }
  function rdCar() {
    const P = race.player, C = RD_COL[Math.max(0, PLAYER_COLORS.indexOf(P.color))] || RD_COL[0], f = P.m.id === 'formula';
    const nm = P.m.name.split(' ').map(w => /\d/.test(w) || w.length <= 2 ? w : w.charAt(0) + w.slice(1).toLowerCase()).join(' ');
    return [C[f ? 1 : 0] + ' ' + (f ? nm.charAt(0).toLowerCase() + nm.slice(1) : nm), C[2] + ' ' + nm];
  }
  // the player's car for the radio's lines: car (who, what: the nominative), carA (whom, what: the accusative, "gre za ..."), ga (it: ga / jo; the
  // formula is feminine: "rdeča formula Orkan", "rdečo formulo Orkan", "jo")
  function rdCarV() {
    const c = rdCar(), f = race.player.m.id === 'formula', acc = f ? c[0].replace(/a(?= )/g, 'o') : c[0];
    return { car: c, carA: [acc, c[1]], ga: [f ? 'jo' : 'ga', 'it'] };
  }
  // the patrol car in the chase nearest to the player (within r m along the road; in a side road in a straight line): it speaks for the units
  function rdNear(P, r) {
    let b = null, bd = r || 300;
    for (const c of race.pol.cars) { if (c.pol.mode !== 'chase' || c.locked || !c.pol.unit) continue; const d = c.q.k >= 0 || P.q.k >= 0 ? Math.hypot(c.x - P.x, c.z - P.z) : Math.abs(P.q.s - c.q.s); if (d < bd) { bd = d; b = c; } }
    return b;
  }
  const rdUnit = (c) => c ? { u: c.pol.unit, kind: c.pol.kind } : null;
  function radioReset() {
    if (rd && rd.cur && rd.cur.item) Comm.radioStop();
    Sfx.radioBed(false);
    rd = { q: [], cur: null, gapT: 0, capT: 0, chatT: performance.now() / 1000 + 2.2, last: {}, log: [], free: null, said: {}, ramT: -1e9, logT: -1e9, crashT: -1e9 };
    const el = $('h-radio'); el.className = ''; el.textContent = '';
  }
  // a line on the radio: key (its pool in RL: a variant never the same as the last), who ('okc', 'u': a unit, o.u its number, o.kind its kind;
  // 'heli', 'bov'; in person 'cop', 'drv'), vars ({ name: [Slovenian, English] or one value for both }), o.prio (0 chatter .. 3 in person), o.ttl (s)
  function rsay(key, who, vars, o) {
    const pool = RL[key]; if (!pool || !rd) return;
    let k = Math.floor(Math.random() * pool.length); if (pool.length > 1 && k === rd.last[key]) k = (k + 1) % pool.length; rd.last[key] = k;
    rline(who, pool[k][0], pool[k][1], vars, Object.assign({ key }, o));
  }
  function rline(who, sl, en, vars, o) {
    if (!rd) return;
    o = o || {};
    const fill = (t, L) => { const s = t.replace(/\{(\w+)\}/g, (_, n) => { const v = vars && vars[n]; return v == null ? '' : Array.isArray(v) ? v[L] : String(v); }); return s.charAt(0).toUpperCase() + s.slice(1); };
    const person = who === 'cop' || who === 'drv', cs = who === 'u' ? rdCall(o.u || 0, o.kind || 'car') : RD_WHO[who] || RD_WHO.okc, prio = o.prio != null ? o.prio : person ? 3 : 1;
    rd.q.push({ key: o.key || '', who, u: o.u || 0, lbl: tr(cs[0]), cen: cs[2], sl: fill(sl, 0), en: fill(en, 1), prio, t: performance.now() / 1000, ttl: o.ttl || [9, 14, 20, 30][prio], person });
    if (rd.q.length > 8) { let w = 0; for (let i = 1; i < rd.q.length; i++) if (rd.q[i].prio < rd.q[w].prio) w = i; rd.q.splice(w, 1); }   // (the least urgent, the oldest of those)
  }
  // what the police say to an event of the run (race.pol.log)
  function polRadio(k, e, P) {
    const pol = race.pol, up = rdUp(P), at = rdWhere(e.s, -1), dir = up ? ['Vršič', 'the pass'] : ['Kranjska Gora', 'Kranyska Gora'], V = { at, dir, to: rdToward(P.q.s, up) };
    const U = { u: e.u, kind: e.kind || 'car' }, ucs = rdCall(e.u, e.kind), near = rdNear(P), N = rdUnit(near), t = performance.now() / 1000;
    const N2 = N || rdUnit(rdNear(P, 1500)), say = (key, vars, o) => { if (N2) rsay(key, 'u', vars, Object.assign({}, N2, o)); };   // (the nearest unit says it (a unit's own words); none within 1.5 km: not said)
    V.U = [ucs[1], ucs[2]];
    switch (k) {
      case 'chkSeen': rsay(P.speed > 19 ? 'chkSeenFast' : 'chkSeen', 'u', rdCarV(), U); break;
      case 'chkStop': rsay('chkStop', 'u', null, Object.assign({ prio: 0 }, U)); break;
      case 'chkDocs': rsay('chkDocs', 'cop'); break;
      case 'chkNoDocs': rsay('chkNoDocs', 'drv'); break;
      case 'chkPark': rsay('chkPark', 'cop'); break;
      case 'chkParked': rsay('chkParked', 'cop'); rsay('chkTake', 'u', null, U); break;
      case 'arrested': rsay('arrested', 'okc', V, { prio: 2 }); break;
      case 'fled':
        if (e.why !== 'hit') rsay('fledShout', 'cop');
        rsay(e.why === 'hit' ? 'fledHit' : e.why === 'skip' ? 'fledSkip' : polRun.park ? 'fledPark' : polRun.docs ? 'fledDocs' : 'fledDrive', 'u', rdCarV(), Object.assign({ prio: 2 }, U));   // (polRun: how far the checkpoint had come)
        rsay('fledAll', 'okc', Object.assign(rdCarV(), { U: V.U }), { prio: 2 }); break;
      case 'join': if (e.stub != null || e.sKind != null) { const S = rdStubOf(e); rsay('joinStub', 'u', { sgen: rdStub(S, 2), sloc: rdStub(S, 0) }, U); }
        else rsay(e.kind === 'moto' ? 'joinMoto' : 'join', 'u', V, U);
        if (!rd.said.backup && pol.heat >= 1.8 && Math.random() < 0.4) { rd.said.backup = 1; rsay('backupOk', 'okc', null, { prio: 0 }); }
        break;
      case 'spikes': rsay('spikes', e.u ? 'u' : 'okc', V, U); break;
      case 'block': rsay(e.heavy ? 'blockHeavy' : 'block', e.u ? 'u' : 'okc', V, U); break;
      case 'flat': say('flat', V); break;
      case 'ram': if (t - rd.ramT > 14 && Math.random() < 0.6) { rd.ramT = t; rsay('ram', 'u', null, Object.assign({ prio: 0 }, U)); } break;
      case 'wreck': rsay(e.why === 'flat' ? 'wreckFlat' : e.why === 'stuck' ? 'wreckStuck' : 'wreck', 'u', V, U); break;
      case 'motoDown': if (e.byP) say('motoDownP', V); else rsay('motoDown', 'u', V, Object.assign({ prio: 0 }, U)); break;
      case 'heli': rsay('heli', 'heli', V, { prio: 2 }); break;
      case 'heliOut': rsay('heliOut', 'heli', null, { prio: 0 }); break;
      case 'ambush': rsay('ambush', 'u', V, U); break;
      case 'undercover': rsay('undercover', 'u', V, U); break;
      case 'lost': { const c = pol.cars.find(q => q.pol.mode === 'search' && q.pol.unit); if (c) rsay('lost', 'u', V, rdUnit(c)); rsay('lostAll', 'okc', V); break; }
      case 'spotted': if (e.u) rsay('spotted', 'u', V, U); else if (pol.heli && pol.heli.st === 'track') rsay('spotted', 'heli', V); else rsay('spotted', 'okc', V); break;
      case 'busted': say('busted', V, { prio: 2 }); rsay('bustedAll', 'okc', V, { prio: 2 }); break;
      case 'logs': say('logs', V); break;
      case 'logHit': if (t - rd.logT > 6 && e.u) { rd.logT = t; rsay('logHit', 'u', null, Object.assign({ prio: 0 }, U)); } break;
      case 'hideout': if (pol.heli && pol.heli.st === 'track') rsay('hideout', 'heli', V, { prio: 2 }); else say('hideout', V, { prio: 2 });
        rsay('hideoutAll', 'okc', V, { prio: 2 }); if (rd.said.trenta) rsay('hideoutBov', 'bov', V, { prio: 2 }); break;
      case 'stubIn': { const S = rdStubOf(e), f = RD_ST[S.name], dead = RD_DEAD[f ? f[5] : (RD_SK[S.kind] || RD_SK[0])[5]];
        say('stubIn', { sacc: rdStub(S, 1), dead }, { prio: 2 }); rsay('stubInAck', 'okc', null, { prio: 1 }); break; }
      case 'stubEnd': say('stubEnd', V); break;
      case 'stubOut': say('stubOut', Object.assign({ sgen: rdStub(rdStubOf(e), 2) }, V)); break;
    }
  }
  // the people run over by the player, a crash into the traffic: before the chase the dispatcher calls it out (a hit-and-run), in the chase a unit
  function rdRoad(k, P) {
    const pol = race.pol, at = rdWhere(P.q.s, P.q.k), N = rdUnit(rdNear(P)), t = performance.now() / 1000;
    if (k === 'crash') { if (pol.stage === 'chase' && t - rd.crashT > 20 && Math.random() < 0.5) { rd.crashT = t; rsay('crash', N ? 'u' : 'okc', { at }, Object.assign({ prio: 0 }, N)); } return; }
    if (k !== 'ped' && k !== 'bike') return;
    if (pol.stage !== 'chase' || !N) { rsay(k === 'ped' ? 'pedFree' : 'bikeFree', 'okc', Object.assign(rdCarV(), { at })); return; }   // (no unit near to see it: the dispatcher calls it out)
    rsay(k, N ? 'u' : 'okc', { at }, N); rsay('medic', 'okc');
  }
  // the radio's chatter: before the checkpoint the routine of the day, in the chase where the player is and the requests, lost: the search
  function rdChat(P, t) {
    const pol = race.pol, K = pol.chk, st = pol.stage;
    rd.chatT = t + 3;
    if (st === 'free') {
      if (K.s - P.q.s < 300) return;   // (near the checkpoint: the unit there speaks next)
      if (!rd.free) rd.free = [RD_FREE[0]];
      if (!rd.free.length) { rd.free = RD_FREE.slice(1).concat([RD_WX[S.season === 'winter' ? 'snow' : race.rain ? 'rain' : 'dry']]); for (let i = rd.free.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [rd.free[i], rd.free[j]] = [rd.free[j], rd.free[i]]; } }
      for (const [w, sl, en] of rd.free.shift()) rline(w.charAt(0) === 'u' ? 'u' : w, sl, en, null, { u: +w.charAt(1) || 0, prio: 0, ttl: 25 });
      rd.chatT = t + 12 + Math.random() * 6; return;
    }
    if (st !== 'chase') return;
    const near = rdNear(P), N = rdUnit(near), ncs = N ? rdCall(N.u, N.kind) : null, H = pol.heli && pol.heli.st === 'track', up = rdUp(P), d = P.q.s - track.startS, v = Math.round(P.speed * 3.6 / 5) * 5;
    const V = { at: rdWhere(P.q.s, P.q.k), to: rdToward(P.q.s, up), dir: up ? ['Vršič', 'the pass'] : ['Kranjska Gora', 'Kranyska Gora'], v, U: ncs ? [ncs[1], ncs[2]] : '' };
    const o0 = (o) => Object.assign({ prio: 0, ttl: 14 }, o);
    rd.chatT = t + 7 + Math.random() * 5;
    if (pol.lost) {   // the search: the dispatcher sends them along the road, a unit reports where it is not
      rd.chatT = t + 9 + Math.random() * 5;
      const c = pol.cars.find(c => c.pol.mode === 'search' && c.pol.unit && Math.random() < 0.6);
      if (c && Math.random() < 0.6) rsay('searchU', 'u', { at: rdWhere(c.q.s, c.q.k) }, o0(rdUnit(c))); else rsay('search', 'okc', { at: rdWhere(P.q.s - 250, -1) }, o0());
      return;
    }
    // the requests and replies, each once (the strips and roadblocks of the plan ahead, before they are laid; the helicopter again after a while)
    const plan = pol.plan.find(q => !q.done && q.s - P.q.s > 450 && q.s - P.q.s < 1700 && !rd.said['p' + q.s]);
    if (plan && N) { rd.said['p' + plan.s] = 1; const W = { at: rdWhere(plan.s, -1), U: V.U };
      if (plan.kind === 'spike') { rsay('spikeAsk', 'u', W, o0(N)); rsay(rd.said.spikeOk ? 'spikeOk' : 'spikeOk1', 'okc', W, o0()); rd.said.spikeOk = 1; }
      else { rsay('blockSet', 'u', W, o0(N)); rsay('blockOk', 'okc', W, o0()); }
      return; }
    if (!pol.heli && N && pol.heat >= pol.D.heli - 0.8 && t - (rd.said.heliT || -1e9) > 120) { rd.said.heliT = t; rsay('heliAsk', 'u', null, o0(N)); rsay('heliOk', 'okc', null, o0()); return; }
    if (!rd.said.trenta && (d > 5200 || pol.heat >= 3)) { rd.said.trenta = 1; rsay('trenta', 'okc', null, o0({ ttl: 20 })); rsay('trentaBov', 'bov', null, o0({ ttl: 24 })); return; }
    if (!rd.said.guns && rd.said.spikeOk && N && pol.heat >= 2) { rd.said.guns = 1; rsay('guns', 'u', null, o0(N)); rsay('gunsNo', 'okc', null, o0()); return; }
    if (!rd.said.backup && N && pol.heat >= 1.8 && Math.random() < 0.3) { rd.said.backup = 1; rsay('backup', 'u', null, o0(N)); rsay('backupOk', 'okc', null, o0()); return; }
    if (!pol.seen && !H && pol.hide > 0.2 && t - (rd.said.whereT || -1e9) > 25) {   // (out of their sight: where is he?)
      rd.said.whereT = t; rsay('where', 'okc', null, o0()); const c = rdNear(P, 1500); if (c) rsay('whereU', 'u', V, o0(rdUnit(c))); return; }
    // where the player is: the nearest unit (or the helicopter over them), what fits the place and the speed
    if (!near && !H) return;
    const heli = H && (!near || Math.random() < 0.35), G = rdGeo(), hp = G.hp.length > 1 && d > G.hp[0] - 60 && d < G.hp[G.hp.length - 1] + 60;
    const key = heli ? 'posHeli' : P.q.k >= 0 ? 'posStub' : !up ? 'posDown' : v >= 135 && Math.random() < 0.5 ? 'posFast' : v < 35 ? 'posSlow' : d < 1300 && Math.random() < 0.5 ? 'posVillage' :
      Math.abs(d - 1850) < 250 && Math.random() < 0.5 ? 'posJasna' : d > 11850 && Math.random() < 0.5 ? 'posTop' : hp && Math.random() < 0.3 ? 'posHair' : 'pos';
    rsay(key, heli ? 'heli' : 'u', V, o0(heli ? null : N));
    if (!heli && Math.random() < 0.3) rsay('ack', 'okc', V, o0());
  }
  // the radio director (each frame of the run from the police, in real time like the speech): the line playing, the next one from the queue,
  // the caption, the chatter
  function radioStep(P) {
    if (!rd) radioReset();
    const t = performance.now() / 1000, el = $('h-radio'), C = rd.cur;
    if (C && !C.on && t >= C.at) {   // (the squelch is open: said and shown)
      C.on = true;
      const txt = Lang.cur === 'en' ? C.en : C.sl, say = rdSay(C);   // (the caption in the page's language, the voice in English)
      C.item = Comm.radio(say, { who: C.who, u: C.u });
      C.until = t + (C.item ? 2.5 + say.length * 0.085 : Math.max(1.8, txt.length * 0.065));   // (said: until its end, at most this; captions only: by its length)
      el.innerHTML = '<b>' + esc(C.lbl) + '</b> ' + esc(txt); el.className = 'show' + (C.person ? ' person' : '');
      rd.log.push({ k: C.key, who: C.lbl, txt, t: race.time, said: !!C.item }); if (rd.log.length > 80) rd.log.shift();
    } else if (C && C.on && (t > C.until || (C.item && (C.item.done || C.item.cut)))) rdEnd(t, false);
    if (rd.cur && rd.q.some(L => L.prio >= rd.cur.prio + 2 || (L.prio > 0 && !rd.cur.prio))) { if (rd.cur.item) Comm.radioStop(); rdEnd(t, true); }   // (news cuts the chatter off; the officer in person, a turn of the run cut any line)
    if (!rd.cur && t >= rd.gapT && rd.q.length && phase !== 'done') {
      rd.q = rd.q.filter(L => t - L.t < L.ttl);
      let b = null; for (const L of rd.q) if (!b || L.prio > b.prio) b = L;   // (the most urgent; of those the oldest)
      if (b) { rd.q.splice(rd.q.indexOf(b), 1); rd.cur = b; b.on = false; b.at = t + (b.person ? 0.05 : 0.18); if (!b.person) { Sfx.radioOpen(); Sfx.radioBed(true); } }
    }
    if (!rd.cur && el.className && t > rd.capT) el.className = '';
    if (phase === 'racing' && !P.finished && !rd.cur && !rd.q.length && t >= rd.chatT) rdChat(P, t);
  }
  function rdEnd(t, cut) {
    const C = rd.cur; rd.cur = null; if (!C) return;
    if (!C.person) { if (!cut && C.on) Sfx.radioClose(); Sfx.radioBed(false); }
    rd.capT = t + (cut ? 0 : 0.8); rd.gapT = t + (cut ? 0.12 : 0.5 + Math.random() * 0.4);
  }
  // busted: the camera beside the road (on the side of the road's middle), the player's car and the officers walking up to it
  function bustShot() {
    const P = race.player, ch = Math.cos(P.h), sh = Math.sin(P.h), sd = P.q && P.q.d > 0 ? -1 : 1, y = P.roadY != null ? P.roadY : P.y;
    Render.setShot({ px: P.x - ch * 6.5 - sh * sd * 8.5, py: y + 2.8, pz: P.z - sh * 6.5 + ch * sd * 8.5, tx: P.x + ch * 0.8, ty: y + 0.9, tz: P.z + sh * 0.8, fov: 44, floor: true, near: 0.3 });
    $('hud').classList.add('shot');
  }
  // parked at the checkpoint (the arrest there): the camera down the road on the lane by the kerb, looking up it at the patrol car, the
  // player's car in the box beyond it and the driver walking to the patrol car with the officer (all of it in a phone held upright too)
  function chkShot() {
    const P = race.player, K = race.pol.chk, c = K.car, T = track; if (!c) return;
    const mx = (P.x + c.x) / 2, mz = (P.z + c.z) / 2, i = T.idx((P.q.s + c.q.s) / 2 - 26), d = K.side * 2.5, y = P.roadY != null ? P.roadY : P.y;
    Render.setShot({ px: T.px[i] + T.nx[i] * d, py: T.hy[i] + 4.2, pz: T.pz[i] + T.nz[i] * d, tx: mx, ty: y + 1, tz: mz, fov: 40, floor: true, near: 0.3 });
    $('hud').classList.add('shot');
  }
  function roadSound(P) {
    let best = 1e9, pan = 0;
    if (race.pol) for (const c of race.pol.cars) if ((c.pol.mode === 'chase' || (c.pol.mode === 'park' && !c.pol.chk)) && c.pol.kind !== 'van') { const dx = c.x - P.x, dz = c.z - P.z, d = Math.hypot(dx, dz); if (d < best) { best = d; pan = (dx * -Math.sin(P.h) + dz * Math.cos(P.h)) / Math.max(12, d); } }   // (the checkpoint's car parked there: its lights on, no siren)
    const pat = !race.pol && race.opts.remote ? race.cars.find(c => c.police) : null;   // (online, beg s prijatelji: the patrol car, a friend's or mine)
    if (pat && pat !== P) { const dx = pat.x - P.x, dz = pat.z - P.z, d = Math.hypot(dx, dz); best = d; pan = (dx * -Math.sin(P.h) + dz * Math.cos(P.h)) / Math.max(12, d); }
    Sfx.siren((race.pol || pat) && phase === 'racing' && !P.finished ? (pat === P ? 0.55 : Math.pow(clamp(1 - best / 260, 0, 1), 1.4)) : 0, pan);
    for (const v of race.tf.veh) {
      if (v.horn > 0 && !v.hornOn && !v.off) { v.hornOn = true; const dx = v.x - P.x, dz = v.z - P.z, d = Math.hypot(dx, dz); if (d < 90) Sfx.carHorn(clamp(1 - d / 90, 0.1, 1), (dx * -Math.sin(P.h) + dz * Math.cos(P.h)) / Math.max(12, d), v.kind === 2); }
      else if (!(v.horn > 0)) v.hornOn = false;
      if (v.tr && v === v.tr.B[0] && v.tr.on && v.tr.bell > 0.9 && !v.bellOn) { v.bellOn = true; const dx = v.x - P.x, dz = v.z - P.z, d = Math.hypot(dx, dz); if (d < 120) Sfx.tramBell(clamp(1 - d / 120, 0.1, 1), (dx * -Math.sin(P.h) + dz * Math.cos(P.h)) / Math.max(12, d)); }   // (a tram about to cross: its bell)
      else if (v.bellOn && !(v.tr.bell > 0)) v.bellOn = false;
    }
  }

  /* ---------------- pit stops ---------------- */
  let pitWrenchT = 0, pitHint = false, drsN = 0, secN = 0, pitFix = false, towOn = false;
  // the player's pit stop on the autopilot (game.js only: Core never sees it, so the Node references stay as they are). pa.st: null = the
  // player drives; 'lane' = over the pit wall's line: in, the box, the stop, out, the gas and the brake by the autopilot, handed back ~1 s before
  // the way out joins the circuit (pitNear; pa.out: the player drives the rest of the lane); 'merge' (no longer after a stop, kept for a car
  // that leaves the lane before pitNear sees it) = past the way out: PIT_OUT s of race time more onto the racing line, counted down; then the player's
  const PIT_OUT = 3, pa = { st: null, t: 0, n: 0, stop: false, go: false, b: null, d0: 0, e0: 0, k: 0, out: false, bv: 1, bi: 0 };   // (go: a stop ahead at the way in: the progress bar, b its box, d0 the way to it, e0 from it to the way out, k the bar)
  // a changing weather (Race opts weather) and tyres (opts tyres): the rain starts or stops (race.wst.ev), the tyres on the HUD
  let wxSeen = 0, dryHint = false, tyreKey = '';
  // flags (Race opts flags): a yellow flag where a car has stopped, the safety car after a heavy crash, the player overtaking under them
  let flSeen = 0, flPSeen = 0, flKey = '', flTold = {};
  function flagEvent(k, P) {
    if (phase !== 'racing' || P.finished) return;
    const F = race.fl;
    if ((k === 'scIn' || k === 'scGone') && F.red && F.red.st !== 'go') return;   // (a safety car out a moment before the red flag, going in: the race stopped, nothing to tell)
    if (k === 'red') {   // (the red flag: the race stopped, the field to the queue on the autopilot, redCtl)
      showMsg(tr('RDEČA ZASTAVA'), 'warn', 2.8); Sfx.beep(440, 0.3, 0.14); setTimeout(() => Sfx.beep(440, 0.3, 0.14), 380); vibrate(80);
      if (!flTold.red) { flTold.red = true; toast(tr(F.red.pit ? 'Rdeča zastava: dirka je prekinjena. Avtopilot te počasi pripelje v bokse, kjer se avti postavijo v vrsto. Prehitevanje ni dovoljeno.' : 'Rdeča zastava: dirka je prekinjena. Avtopilot te počasi pripelje na štartno ravnino, kjer se avti postavijo v vrsto. Prehitevanje ni dovoljeno.'), 5600); }
      Comm.say('red', null, 4); if (trd && !race._inStop(P)) trd.pit = false;   // (through the lane in the queue: no stop to tell of after it)
      if (trd && race.mk && S.radio) teamRadioSay(tr(F.red.pit ? 'Rdeča zastava! Počasi v bokse, za avtom pred tabo.' : 'Rdeča zastava! Počasi na štartno ravnino, za avtom pred tabo.'), 3, F.red.pit ? 'radioRedPit' : 'radioRedGrid');
    }
    else if (k === 'redHold') showMsg(tr('PONOVNI ŠTART ČEZ {0} s', Core.RED.hold), 'gold', 2.2);   // (all in the queue, the track cleared)
    else if (k === 'redGo') { showMsg(tr('PONOVNI ŠTART'), 'gold', 2); Sfx.beep(660, 0.14, 0.12); Comm.say('redGo', null, 3); if (trd && race.mk && S.radio) teamRadioSay(tr('Ponovni štart za varnostnim avtom. Ogrej gume.'), 3, 'radioRedGo'); }
    else if (k === 'yellow') {   // (a car stopped ahead: the zone before it)
      const y = F.yel[F.yel.length - 1]; if (!y || y.car === P || F.red) return;   // (under the red flag: the race stopped, no zone to tell)
      let d = y.s - P.q.s; d = ((d % track.len) + track.len) % track.len;
      if (d < 700) { showMsg(tr('RUMENA ZASTAVA'), 'gold', 1.8); if (!flTold.y) { flTold.y = true; toast(tr('Rumena zastava: pred tabo je ustavljen avto. Upočasni in ne prehitevaj, dokler je ne prevoziš.'), 4200); } Comm.say('yellow', null, 2); }
    } else if (k === 'sc') { showMsg(tr('VARNOSTNI AVTO'), 'gold', 2.6); Sfx.beep(520, 0.2, 0.12); if (!flTold.sc) { flTold.sc = true; toast(tr('Varnostni avto: ne prehitevaj in se drži avta pred sabo. Ko gre s proge, se dirka nadaljuje na ciljni črti.'), 5200); } Comm.say('sc', null, 3); }
    else if (k === 'scIn') { showMsg(tr(F.sc && F.sc.pit ? 'VARNOSTNI AVTO GRE V BOKSE' : 'VARNOSTNI AVTO GRE S PROGE'), 'gold', 2.2); Comm.say('scIn', null, 2); }
    else if (k === 'scGone') { showMsg(tr('NE PREHITEVAJ DO CILJNE ČRTE'), 'gold', 2.2); }
    else if (k === 'green') { showMsg(tr('ZELENA ZASTAVA!'), 'fast', 1.8); Sfx.beep(990, 0.12, 0.12); setTimeout(() => Sfx.beep(1320, 0.16, 0.12), 140); Comm.say('green', null, 3); }
  }
  function flagPlayer(k) {
    if (k === 'passWarn') { showMsg(tr('VRNI MESTO!'), 'slow', 2.6); vibrate(60); toast(tr('Prehitel si pod rumeno zastavo ali za varnostnim avtom. Spusti ga nazaj pred sabo v 10 sekundah, sicer dobiš 5 sekund kazni.'), 5200); Comm.say('passWarn', null, 3); }
    else if (k === 'passOk') showMsg(tr('MESTO VRNJENO'), 'gold', 1.4);
    else if (k === 'pen') { showMsg(tr('KAZEN +5 s'), 'slow', 2.6); vibrate(80); Comm.say('penalty', null, 3); }
  }
  // the flag on the HUD: red (the race stopped), yellow (in or before a yellow zone), the safety car board, the countdown to give a place back
  function flagHUD(P) {
    const F = race.fl; let key = '', txt = '';
    if (F && !P.finished) {
      const owe = P.fl && P.fl.owe, S = F.sc;
      if (F.red && F.red.st !== 'go') { key = 'red'; txt = tr('RDEČA ZASTAVA'); }   // (the race stopped: the queue; at the restart the safety car's board)
      else if (owe) { key = 'owe'; txt = tr('VRNI MESTO · {0}', Math.ceil(owe.t)); }
      else if (S && S.state !== 'gone') { key = S.state === 'in' ? 'scin' : 'sc'; txt = tr(S.state === 'in' ? 'SC GRE S PROGE' : 'VARNOSTNI AVTO'); }
      else if (S) { key = 'restart'; txt = tr('NE PREHITEVAJ'); }
      else if (F.yel.length && race._yelAt(P.q.s)) { key = 'yel'; txt = tr('RUMENA ZASTAVA'); }
    }
    if (key + txt === flKey) return; flKey = key + txt;
    const el = $('h-flag'); el.className = key ? 'on ' + key : ''; el.textContent = txt;
  }
  function wxEvent(k, P) {
    if (phase !== 'racing' || P.finished) return;
    const W = race.wst, box = W.tyres && P.ty && track.def.pit;
    if (k === 'rain') { showMsg(tr('DEŽ'), 'gold', 2.2); Comm.say('rainStart', null, 2); if (box && P.ty.k === 'dry') toast(tr('Začelo je deževati: proga bo kmalu mokra. Zapelji v bokse po dežne gume (desno takoj za zadnjim ovinkom pred ciljno ravnino).'), 4800); }
    else if (k === 'dry') { showMsg(tr('DEŽ JE PONEHAL'), 'gold', 2.2); Comm.say('rainStop', null, 2); Render.rainbow(true); if (box && P.ty.k === 'wet') toast(tr('Dež je ponehal: proga se suši, najprej na idealni liniji.'), 3800); }   // (the rain stopped: a rainbow over the land, by day)
  }
  const tyreName = (ty) => ty.k === 'wet' ? 'DEŽNE' : ({ S: 'MEHKE', M: 'SREDNJE', H: 'TRDE' })[ty.c] || 'SUHE';   // (the slicks by their compound, if the race has them)
  // the tyres on the HUD (the second row, at the left; a race with tyres: pits on the track): four dots as the wheels sit (front left, front
  // right; rear left, rear right), each in the colour of what that tyre has left (Core.tyreWear4: each tyre's own wear, the outer ones in the
  // corners and the fronts under braking wearing more; green when new, red at 40 % left or less), a tyre past the cliff blinking (its share of
  // the grip gone, Core.tyreCliff4), the compound's word in its colour (soft red, medium yellow,
  // hard white, the rain tyres blue), on a red chip when they are the wrong ones for the road. Right after a pit stop the new set is cold
  // (Core TCOLD, 105: less grip, every car): the dots and the word light blue from the fitting to the way out of the lane, their own colours
  // again, smoothly, as the set warms up over the first half lap after it (ty.cold). The start's set is never cold. Written only when the look changes (the colours in steps)
  const TY_COLD = [127, 211, 255], TY_OWN = { S: [232, 53, 43], M: [242, 198, 22], H: [244, 244, 240] }, TY_WET = [79, 168, 255], TY_DEF = [255, 210, 63];
  const hslRgb = (h, s, l) => { const a = s * Math.min(l, 1 - l), f = (n) => { const k = (n + h / 30) % 12; return l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)); }; return [f(0), f(8), f(4)].map(v => Math.round(v * 255)); };
  const tyMix = (c, k) => 'rgb(' + TY_COLD.map((a, i) => Math.round(a + (c[i] - a) * k)).join(', ') + ')';   // (k 0: the cold light blue, 1: the colour itself)
  // the KOLIBRI (Core Car.kt): every track, each dot its own tyre (top the front ones, the rear under them), its colour how red it is (0 new,
  // 1 on fire): the wear (at most .7 of it: worn alone never red) and the damage together, the hue by KT_HUE (HSL 78 %, 52 %); one on fire:
  // light red, glowing, blinking (.hot); a wheel off: an empty ring (.miss); cold after a stop: the light blue first, as every car's
  const KT_HUE = [[0, 120], [0.15, 88], [0.35, 55], [0.55, 32], [0.75, 14], [0.9, 0]];
  const ktHue = (r) => { for (let i = 1; i < KT_HUE.length; i++) { const [a, ha] = KT_HUE[i - 1], [b, hb] = KT_HUE[i]; if (r <= b) return ha + (hb - ha) * clamp((r - a) / (b - a), 0, 1); } return 0; };
  const ktRed = (w, d) => 1 - (1 - 0.7 * clamp(w, 0, 1)) * (1 - clamp(d, 0, 1));
  function ktHUD(P, el) {
    const K = P.kt, W = P.wreck, ty = P.ty, hq = Math.round((K.cold > 0 ? 1 - K.cold : 1) * 40);
    const st = [0, 1, 2, 3].map(k => W && W.wl & (1 << k) ? 'm' : K.hot === k ? 'h' : Math.round(ktRed(K.w[k], K.d[k]) * 50)), bad = !!(ty && race.wst && ty.k !== Core.tyreFor(race.wst.line));
    const key = 'kt' + st.join(',') + '|' + hq + (ty ? ty.k + (ty.c || '') + (bad ? 'x' : '') : '');
    if (key === tyreKey) return; tyreKey = key;
    el.className = 'on kt' + (ty ? ' ' + ty.k + (ty.k === 'dry' && ty.c ? ' c' + ty.c : '') : '') + (bad ? ' bad' : '') + (hq < 40 ? ' cold' : '');
    [...el.firstElementChild.children].forEach((d, k) => { const v = st[k]; d.className = v === 'm' ? 'miss' : v === 'h' ? 'hot' : '';
      d.style.background = typeof v === 'number' ? tyMix(hslRgb(Math.round(ktHue(v / 50)), 0.78, 0.52), hq / 40) : ''; });
    if (ty) el.style.setProperty('--tw', tyMix(ty.k === 'wet' ? TY_WET : TY_OWN[ty.c] || TY_DEF, hq / 40));
    el.lastElementChild.textContent = ty ? tr(tyreName(ty)) : '';
  }
  function tyreHUD(P) {
    const W = race.wst, el = $('h-tyre');
    if (P.kt) { ktHUD(P, el); return; }
    if (el.classList.contains('kt')) for (const d of el.firstElementChild.children) { d.className = ''; d.style.background = ''; }   // (after a KOLIBRI's race: the dots as one set again)
    if (!(W && W.tyres && P.ty)) { if (tyreKey !== '') { tyreKey = ''; el.className = ''; } return; }   // (no tyres: the row only the lap)
    const ty = P.ty, w4 = Core.tyreWear4(ty, tyW4), lf = w4.map(w => Math.max(0, (1 - w) * 100)), bad = ty.k !== Core.tyreFor(W.line), cl = ty.wear >= Core.TYRE_CLIFF[0];   // (worn past 1: 0 %; cl: the set over the cliff, Core TYRE_CLIFF)
    wearTold(P);
    const hq = Math.round((1 - clamp(ty.cold || 0, 0, 1)) * 40);   // (the warmth in 40 steps: Core's ty.cold, TCOLD)
    const c4 = w4.map(w => w >= Core.TYRE_CLIFF[0]), key = ty.k + (ty.c || '') + (bad ? 'x' : '') + (cl ? 'c' : '') + lf.map(x => Math.round(x / 2)).join(',') + c4.map(Number).join('') + '|' + hq;
    if (key === tyreKey) return; tyreKey = key;
    const own = ty.k === 'wet' ? TY_WET : TY_OWN[ty.c] || TY_DEF;
    el.className = 'on ' + ty.k + (ty.k === 'dry' && ty.c ? ' c' + ty.c : '') + (bad ? ' bad' : '') + (cl ? ' cliff' : '') + (hq < 40 ? ' cold' : '');
    el.querySelectorAll('.dts i').forEach((d, k) => { d.style.setProperty('--td', tyMix(hslRgb(Math.round(clamp((lf[k] - 40) / 55, 0, 1) * 120), 0.78, 0.52), hq / 40)); d.classList.toggle('cl', c4[k]); });
    el.style.setProperty('--tw', tyMix(own, hq / 40));
    el.lastElementChild.textContent = tr(tyreName(ty));
  }
  const tyW4 = [0, 0, 0, 0];
  // the weather forecast (Menljivo vreme: Core Race.forecast, the engineer's, in the player's laps and roughly): its words (čez 2–3 kroge:
  // the noun goes with the last number), at the way in to a stop on the radio (with the radio on) and in the custom stop's panel above the
  // tyres (stopOpen); the HUD's cloud under the tyres with the laps while the rain is on its way (a race with tyres)
  function fcText(f) {
    if (!f) return '';
    if (f.k === 'dry' || f.k === 'wet') return tr(f.k === 'dry' ? 'Suho do konca dirke.' : 'Dež do konca dirke.');
    const st = f.k === 'stop';
    if (f.hi <= 1) return tr(st ? 'Dež bo ponehal v manj kot krogu, verjetnost {0} %.' : 'Dež v manj kot krogu, verjetnost {0} %.', f.p);
    const m = f.hi % 100, g = m === 2 ? 0 : m === 3 || m === 4 ? 1 : 2;   // (2: kroga; 3, 4: kroge; 5 and on: krogov. A range ends at 2 at least)
    return tr(st ? (g === 0 ? 'Dež bo ponehal čez {0}–{1} kroga, verjetnost {2} %.' : g === 1 ? 'Dež bo ponehal čez {0}–{1} kroge, verjetnost {2} %.' : 'Dež bo ponehal čez {0}–{1} krogov, verjetnost {2} %.')
      : (g === 0 ? 'Dež čez {0}–{1} kroga, verjetnost {2} %.' : g === 1 ? 'Dež čez {0}–{1} kroge, verjetnost {2} %.' : 'Dež čez {0}–{1} krogov, verjetnost {2} %.'), f.lo, f.hi, f.p);
  }
  const FC_V = { rain: 'radioFcRain', stop: 'radioFcStop', dry: 'radioFcDry', wet: 'radioFcWet' };   // (the engineer's voice: Comm LINES)
  function fcRadio(f) {
    if (!f || !trd || !race.mk || !S.radio) return;
    teamRadioSay(tr('Napoved: {0}', fcText(f)), 2, FC_V[f.k], { when: f.hi == null ? '' : f.hi <= 1 ? 'within a lap' : 'in ' + f.lo + ' to ' + f.hi + ' laps', p: f.p });
  }
  let fcKey = '';
  function fcHUD(P) {
    const f = phase === 'racing' && race.wst && race.wst.tyres && !P.finished ? race.forecast(P) : null, on = !!f && f.k === 'rain';
    const txt = on ? (f.hi <= 1 ? tr('< 1 KR.') : tr('{0}–{1} KR.', f.lo, f.hi)) : '', key = on ? txt + '|' + f.p : '';
    if (key === fcKey) return; fcKey = key;
    const el = $('h-fc'); el.className = on ? 'on' : ''; el.textContent = txt; el.setAttribute('aria-label', on ? fcText(f) : tr('Napoved vremena'));
  }
  // worn tyres (Core TYRE_CLIFF): a set worn past Core.TYRE_WORN: GUME IZRABLJENE, the commentator and what comes (a toast: the cliff, then a
  // burst); its pill red and blinking over the cliff (tyreHUD); the engineer's box call: Race.plan's 'worn'. The moment a tyre bursts
  // (Car.ty.ev): POČILA GUMA!, the commentator, what to do (its pill with the failures', fltHUD)
  let tyreTold = false;
  function wearTold(P) {
    const ty = P.ty, e = ty.ev; if (e) ty.ev = '';
    if (ty.wear < Core.TYRE_WORN - 0.1) tyreTold = false;   // (a fresh set, a new race)
    if (phase !== 'racing' || P.finished) return;
    if (e === 'burst') { tyreTold = true; showMsg(tr('POČILA GUMA!'), 'slow', 2.6); toast(tr('Guma je počila: avto slabše prime in je počasnejši. Zapelji v bokse, mehaniki zamenjajo gume.'), 4800); Comm.say('tyreBurst', null, 4); vibrate(60); }
    else if (!tyreTold && ty.wear >= Core.TYRE_WORN && !P.inPit) { tyreTold = true; showMsg(tr('GUME IZRABLJENE'), 'warn', 2.4);
      toast(tr('Gume so izrabljene: nad 80 % obrabe hitro izgubljajo oprijem, nad 100 % lahko guma poči. Zapelji v bokse po nove.'), 5200); Comm.say('tyresWorn', null, 3); }
  }
  // the fuel (a race with fuel on): the gauge under the tyres, a tick on it at what it takes to the line (the car's own burn); a warning on
  // the lap it would not last another when it will not reach the line, the last drops (a crawl to the pits) when it is empty
  let fuelKey = '', fuelTold = { low: false, out: false };
  function fuelHUD(P) {
    const on = P.fuel != null && !!race.fuelRate, left = on ? Math.round(P.fuel * 100) : 0, rest = on ? (race.laps * track.len - Math.max(0, P.dist)) * P.fuelPm : 0, need = Math.round(rest * 100);
    const key = on ? left + '|' + (P.finished ? '' : need) + (P.inPit ? 'p' : '') : '';
    if (key !== fuelKey) { fuelKey = key; const el = $('h-fuel'); el.className = on ? 'on' + (left < 15 ? ' low' : '') : '';
      el.innerHTML = on ? tr(P.m.ev ? 'BATERIJA {0}%' : 'GORIVO {0}%', left) + '<i style="width:' + left + '%"></i>' + (!P.finished && need > 0 && need < 100 ? '<b style="left:' + need + '%"></b>' : '') : ''; }
    if (!on || phase !== 'racing' || P.finished) return;
    if (P.fuel < rest * 1.03 && P.fuel < track.len * P.fuelPm * 1.3 && !fuelTold.low && !P.inPit) { fuelTold.low = true; toast(tr(P.m.ev ? 'Baterija je skoraj prazna: zapelji v bokse, mehaniki jo napolnijo.' : 'Malo goriva: zapelji v bokse, mehaniki natočijo gorivo.'), 4200); Comm.say(P.m.ev ? 'batteryLow' : 'fuelLow', null, 3); }
    if (race.fuelDnf && P.fuel < 0.15 && P.fuel > 0 && !fuelTold.k15 && !P.inPit) { fuelTold.k15 = true; showMsg(tr(P.m.ev ? 'Malo baterije — v boks!' : 'Malo goriva — v boks!'), 'warn', 3); vibrate(40); }   // (CIRCUIT: 15 % left, a must: dry is out)
    if (P.fuel <= 0 && !fuelTold.out) { fuelTold.out = true; showMsg(tr(P.m.ev ? 'PRAZNA BATERIJA!' : 'BREZ GORIVA!'), 'slow', 2.6); Comm.say(P.m.ev ? 'batteryOut' : 'fuelOut', null, 4); }
    if (P.fuel > 0.9) fuelTold.low = fuelTold.out = fuelTold.k15 = false;   // (filled up again)
  }
  // BOKSI (BOX; before: BOKSI TA KROG; a race with fuel or with the slicks' compounds, on a track with pits; whatever the team radio's setting): on the lap the
  // stop must be made for them a blue pill, as the sign at the way in (upright under the stack at the left, on its side under the clock); the
  // last BOX_NEAR m before the way in (def.pit[1]) an arrow to the lane's side (def.pit[0]: Montréal, Toronto, Bathurst, Trois-Rivières on the left) and the metres to it. Decided at the line,
  // as the team radio's call, for the whole lap (Core's Race.plan, box: the fuel would not reach the next way in, the slicks would be worn
  // out before it; from the second lap and not in the lane, so never on the plan's first guess at the burn after the start or a fill). Gone
  // in the pit lane, or once the way in is passed (the lane walled off from the circuit beside the car); at the next line again, while due
  const BOX_NEAR = 400;
  let boxW = { lap: -1, due: false, key: '' };
  function boxHUD(P) {
    const D = track.def.pit, L = track.len, cur = Math.max(1, P.lap), out = !P.inPit && !P.pitG && !pa.st;
    const on = !!D && phase === 'racing' && !P.finished && !race.quali && !race.timeTrial && ((P.fuel != null && !!race.fuelRate) || !!(P.ty && P.ty.c));
    if (cur !== boxW.lap) { boxW.lap = cur; const pl = on && out && cur >= 2 ? race.plan(P) : null; boxW.due = !!pl && pl.box && pl.need.some(k => k === 'fuel' || k === 'tyres'); }
    let key = '';
    if (on && out && boxW.due) { const dE = cur * L + D[1] - P.dist, pz = dE < 0 ? track.pitAt(P.q.s) : null;   // (to the way in on this lap, along the race)
      if (dE < 0 && !(pz && pz.gap && pz.d < (D[1] + D[2]) / 2)) boxW.due = false;   // (past the way in: done for this lap; where the way out touches the circuit again, before the line at Trois-Rivières, not a way in)
      else key = dE > BOX_NEAR ? 'due' : (D[0] < 0 ? 'l' : 'r') + (dE > 25 ? Math.ceil(dE / 50) * 50 : 0); }   // (the metres in steps of 50)
    const txt = key ? (Lang.cur === 'en' ? 'BOX' : 'BOKSI') : '';   // (the short word, "BOKSI 250 m": the stop is due this lap; not tr('BOKSI'), the tower's and the message's PIT)
    if (key + txt === boxW.key) return; boxW.key = key + txt;
    const el = $('h-box'), m = key && key !== 'due' ? +key.slice(1) : 0;
    el.className = !key ? '' : key === 'due' ? 'on' : 'on near ' + key[0];
    el.firstElementChild.textContent = txt; el.lastElementChild.textContent = m ? m + ' m' : '';
  }
  // failures (a race with them on): a cut tyre, hot brakes, a hot engine as pills under the fuel (and a tyre burst from wear, with or without
  // them: wearTold); the moment one comes: the message, the commentator and what to do about it (a toast)
  let fltKey = '';
  function fltHUD(P) {
    const F = P.flt, pk = !!F && F.pw >= 0, bu = !!(P.ty && P.ty.bw >= 0), br = !!F && F.brH, en = !!F && F.enH, key = (pk ? 'p' : '') + (bu ? 'u' : '') + (br ? 'b' : '') + (en ? 'e' : '');   // (bu: worn out, a burst tyre, wearTold)
    if (key !== fltKey) { fltKey = key; const el = $('h-flt'); el.className = key ? 'on' : '';
      el.innerHTML = (pk ? '<span class="pk">' + tr('PREDRTA GUMA') + '</span>' : '') + (bu ? '<span class="pk">' + tr('POČENA GUMA') + '</span>' : '') + (br ? '<span class="br">' + tr('VROČE ZAVORE') + '</span>' : '') + (en ? '<span class="en">' + tr('VROČ MOTOR') + '</span>' : ''); }
    if (!F || !F.ev) return;
    const e = F.ev; F.ev = '';
    if (phase !== 'racing' || P.finished) return;
    if (e === 'puncture') { showMsg(tr('PREDRTA GUMA!'), 'slow', 2.4); toast(tr(track.def.pit ? 'Predrta guma: avto vleče na stran in slabše prime. Zapelji v bokse, mehaniki jo zamenjajo.' : 'Predrta guma: avto vleče na stran in slabše prime. Previdno do cilja.'), 4600); Comm.say('puncture', null, 4); vibrate(60); }
    else if (e === 'brakes') { showMsg(tr('ZAVORE SE PREGREVAJO'), 'warn', 2.2); toast(tr('Vroče zavore slabše zavirajo: zaviraj prej in nežneje, na ravnini se ohladijo.'), 4200); Comm.say('brakesHot', null, 3); }
    else if (e === 'engine') { showMsg(tr('MOTOR SE PREGREVA'), 'warn', 2.2); toast(tr('Vroč motor ima manj moči: popusti plin, v hitri vožnji se ohladi.'), 4200); Comm.say('engineHot', null, 3); }
  }
  // P2.3 (Core engStep; damage Vklop, the player's car offline in a race): a radiator holed in a hard knock in front, the engine overheats and dies
  function engHUD(P) {
    const E = P.eng; if (!E || !E.ev) return;
    const e = E.ev; E.ev = '';
    if (phase !== 'racing' || P.finished) return;
    if (e === 'hot') { showMsg(tr('MOTOR SE PREGREVA'), 'warn', 2.2); toast(tr(track.def.pit ? 'Preluknjan hladilnik: motor se pregreva in bo ugasnil. Popusti plin ali zapelji v bokse.' : 'Preluknjan hladilnik: motor se pregreva in bo ugasnil. Popusti plin.'), 4800); Comm.say('engineHot', null, 3); }
    else if (e === 'dead') showMsg(tr('MOTOR JE UGASNIL'), 'slow', 2.4);
  }
  /* ---------------- the team radio (Nastavitve · Radio ekipe; race.mk: Core's Race.gap, pitLoss, plan) ---------------- */
  // the engineer: each lap the gaps to the cars ahead and behind; when a stop is needed (fuel, worn tyres, the wrong ones for the weather,
  // a cut or burst one, worn out, heavy damage) the window for it, and on the lap it must be made "box this lap" with where the stop puts the player; rain on
  // the radar a minute before it comes, and its end; behind the safety car a cheap stop; the forecast at the way in (fcRadio); "go, go, go"
  // at the hand-back (pitFree); after the stop the place. A box at the top of the HUD with a radio's click, one message at a time (an urgent
  // one first); the calls also in the engineer's voice (Nastavitve · Glas inženirja, with the sound on: in English whatever the page's
  // language, the radio's squelch opening as he starts and its roger beep after him instead of the click, teamRadioVoice)
  let trd = null;
  const fmtS = (g) => Lang.dec(Math.abs(g).toFixed(1));
  const BOX_V = { fuel: 'radioBox', tyres: 'radioBox', wet: 'radioBoxWet', dry: 'radioBoxDry', tyre: 'radioBoxTyre', worn: 'radioBoxWorn', damage: 'radioBoxFix' };
  const NEED_TXT = { fuel: 'Gorivo ne bo zdržalo do cilja.', tyres: 'Gume ne bodo zdržale do cilja.', wet: 'Proga je mokra, potrebuješ dežne gume.', dry: 'Idealna linija je suha, potrebuješ suhe gume.', tyre: 'Imaš predrto gumo.', worn: 'Gume so izrabljene.', damage: 'Avto je močno poškodovan.' };
  const CMP_WORD = { S: 'mehke', M: 'srednje', H: 'trde' };
  const needTxt = (why, P) => tr(why === 'fuel' && P && P.m.ev ? 'Baterija ne bo zdržala do cilja.' : NEED_TXT[why]);   // (why a stop: an electric car's battery)
  function teamRadioReset() { trd = { lap: 0, q: [], cur: null, t: 0, win: '', box: -1, urg: {}, rain: false, sc: false, pit: false, ahead: new Set(), log: [], vo: null, voT: 0, voOn: false }; $('h-teamradio').classList.remove('on', 'wait'); }   // (vo: the engineer's line said, teamRadioVoice)
  function teamRadioSay(text, prio, voice, vars) {
    if (!trd || !text) return;
    const m = { text, prio, voice, vars };
    trd.log.push(text); if (trd.log.length > 40) trd.log.shift();   // (the tests read what was said)
    if (trd.cur && prio >= 3 && trd.cur.prio < 3) { trd.q.unshift(m); trd.t = 0; return; }   // (urgent: now)
    trd.q.push(m); if (prio >= 3 || trd.q.length > 2) { trd.q.sort((a, b) => b.prio - a.prio); trd.q.length = Math.min(trd.q.length, 2); }   // (urgent: before what waits)
  }
  function teamRadioShow(dt) {
    teamRadioVoice();
    const el = $('h-teamradio');
    if (trd.cur && (el.classList.contains('wait') || (trd.t -= dt) > 0)) return;   // (no room under the map yet: its time waits too)
    if (trd.cur) { trd.cur = null; el.classList.remove('on', 'wait'); }
    const m = trd.q.shift(); if (!m) return;
    trd.cur = m; trd.t = Math.max(4, 1.5 + m.text.length * 0.055);
    el.lastElementChild.textContent = m.text; el.classList.add('on');
    const it = m.voice ? Comm.teamRadio(m.voice, m.vars) : null;   // (said: the radio round it; captions only: the click)
    if (it) { trd.vo = it; trd.voT = performance.now() / 1000; trd.voOn = false; teamRadioVoice(); } else Sfx.radio();
  }
  // the engineer's line said (each HUD frame, real time like the speech): the squelch opens as it starts (at once, or after the line said
  // before it), the roger beep once it is said (cut off: none; never started, dropped from Comm's queue: nothing)
  function teamRadioVoice() {
    const it = trd && trd.vo; if (!it) return;
    const t = performance.now() / 1000;
    if (it.spoken && !trd.voOn) { trd.voOn = true; trd.voT = t; Sfx.radioOpen(); }
    if (it.done || it.cut || t - trd.voT > (trd.voOn ? 2.5 + it.text.length * 0.1 : 5)) { if (trd.voOn && !it.cut) Sfx.radioClose(); trd.vo = null; trd.voOn = false; }
  }
  // the hand-back after a stop (pitFree, VOZIŠ TI!): the engineer's shout, before anything else he has to say
  function teamRadioGo() { if (trd && race.mk && S.radio) teamRadioSay(tr('Gremo, gremo, gremo!'), 3, 'radioGo'); }
  function afterText(pl) { return pl.ahead ? tr('Po postanku boš {0}., {1} bo {2} s pred tabo.', pl.pos, pl.ahead.name, fmtS(pl.gapA)) : tr('Po postanku boš še vedno prvi.'); }
  function boxText(pl, why) {
    const P = race.player, c = why !== 'wet' && P.ty && P.ty.c && (P.ty.k === 'dry' || why === 'dry') ? dfCmp(P) : null;   // (the custom stop's default, stopDef)
    return needTxt(why, P) + ' ' + tr('Boksi v tem krogu!') + ' ' + afterText(pl) + (c ? ' ' + tr('Dobiš {0} gume.', tr(CMP_WORD[c])) : '');
  }
  function gapsText(P) {
    const O = race.order, i = O.indexOf(P), A = i > 0 ? O[i - 1] : null, B = i >= 0 && i < O.length - 1 ? O[i + 1] : null;
    const ga = A && !race.isOut(A) ? race.gap(A, P) : null, gb = B && !race.isOut(B) ? race.gap(P, B) : null;   // (one across the line or retired: no gap)
    if (!A) return gb != null ? tr('Vodiš, {0} je {1} s za tabo.', B.name, fmtS(gb)) : tr('Vodiš.');
    if (ga == null) return '';
    return gb != null ? tr('{0} je {1} s pred tabo, {2} {3} s za tabo.', A.name, fmtS(ga), B.name, fmtS(gb)) : tr('{0} je {1} s pred tabo.', A.name, fmtS(ga));
  }
  function teamRadioHUD(dt, P) {
    if (!trd || !race.mk || !S.radio) return;
    teamRadioShow(dt);
    if (phase !== 'racing' || P.finished) return;
    const pl = race.plan(P), W = race.wst, wx = W && W.wx;
    // the weather on the radar: the rain a minute before it comes, or its end
    if (wx && !trd.rain && Math.abs(wx.r1 - wx.r0) > 0.2 && race.time > wx.at - 60 && race.time < wx.at) {
      trd.rain = true; const wet = wx.r1 > wx.r0;
      teamRadioSay(tr(wet ? 'Na radarju je dež: začel bo čez približno minuto.' : 'Na radarju se dež umika: kmalu bo ponehal.'), 2, wet ? 'radioRain' : 'radioRainStop');
    }
    // the safety car out with a stop due anyway: a cheap one now
    const SC = race.fl && race.fl.sc, red = !!(race.fl && race.fl.red);   // (the red flag: no calls to the pits, the queue drives through them)
    if (pl && SC && SC.state === 'out' && !SC.red && !red && !trd.sc && pl.from != null && pl.from <= pl.cur + 1 && !P.inPit) { trd.sc = true; teamRadioSay(tr('Varnostni avto! Pridi zdaj v bokse, postanek stane le okoli {0} s.', Math.round(pl.loss)), 3, 'radioSC'); }
    // an urgent stop (the wrong tyres, a cut or burst one, worn out, heavy damage): at once, not at the line (a tyre's once the message about
    // it, PREDRTA GUMA! / POČILA GUMA! / GUME IZRABLJENE, has had its time)
    if (pl && pl.box && !P.inPit && !red && trd.box !== P.lap) { const now = pl.need.find(k => k !== 'fuel' && k !== 'tyres');   // (each told twice at most: once, and once more a lap on)
      if (now && (trd.urg[now] || 0) < 2 && !((now === 'tyre' || now === 'worn') && msgT > 0) && !greenMsg()) { trd.urg[now] = (trd.urg[now] || 0) + 1; trd.box = P.lap; showMsg(tr('BOKSI V TEM KROGU'), 'gold', 2); teamRadioSay(boxText(pl, now), 3, BOX_V[now]); } }
    // out of the pit lane: the place now
    if (P.inPit) { if (!(P.fl && P.fl.rq) || P.pitDone) trd.pit = true; }   // (through the lane in the red flag's queue: no stop)
    else if (trd.pit) { trd.pit = false; const O = race.order, i = O.indexOf(P), A = i > 0 ? O[i - 1] : null, ga = A ? race.gap(A, P) : null;
      teamRadioSay(tr('Dober postanek.') + ' ' + (A ? (ga != null ? tr('Si {0}., {1} je {2} s pred tabo.', P.pos, A.name, fmtS(ga)) : tr('Si {0}.', P.pos)) : tr('Vodiš.')), 2, 'radioGood', { pos: P.pos }); }
    // at the line: once a lap (from the second; the green flag there: once its message has had its time)
    if (P.lap !== trd.lap && !greenMsg()) { const first = !trd.lap; trd.lap = P.lap; if (!first && P.lap >= 2 && P.lap <= race.laps) teamRadioLap(P, pl); }
    if (!(SC && SC.state === 'out') && !red && P.lap >= 2) aheadRadio(P, pl);   // (the car ahead in for its stop, 104; as the gaps, from the second lap)
  }
  // the car right ahead in for its stop (104; its plan, Core Race.pitNext: it has asked for the pits, or its strategy has the stop on this
  // lap) and close enough to fight for the place (AHEAD.gap s at most): from the second lap, once for each car and lap (trd.ahead), while
  // it is still AHEAD.to m or more short of its way in, »Car ahead boxing this lap.« (on the screen with its name). With a stop still to
  // make (the plan's window, pl.from), the hint from the tyres and the gap (Core Race.pitDuel): staying out a lap longer than it gains the
  // place (the overcut: more than the gap and AHEAD.m on top); its strategy's stop a lap on and the undercut gaining the place, with the
  // player's window open this lap: »boxing next lap, box this lap for the undercut« (only then: nothing to say otherwise)
  const AHEAD = { to: 150, m: 0.3, gap: 6 };
  function aheadRadio(P, pl) {
    const O = race.order, i = O.indexOf(P), A = i > 0 ? O[i - 1] : null;
    if (!A || P.inPit || P.pitG || P.pitWant || P.finished) return;
    const q = race.pitNext(A), ga = q && race.gap(A, P); if (!q || q.to < AHEAD.to || q.to > race.track.len - AHEAD.to || ga == null || ga > AHEAD.gap) return;   // (within AHEAD.to m of a lap to go: the last 30 m before a way in, where pitNext counts the next lap's already but the car may still turn in, and the first AHEAD.to m past it, the car turning in until it is off the asphalt (pitG: then no pitNext): its stop told once, not again for the next lap's way in; Bathurst ~16 m, tests/browser/pitahead.test.mjs)
    const due = !!(pl && pl.from != null && !pl.box), D = due ? race.pitDuel(P, A) : null;
    if (q.now) {
      const key = A.name + ':' + q.n; if (trd.ahead.has(key)) return; trd.ahead.add(key);
      const over = !!D && D.over > ga + AHEAD.m;
      teamRadioSay(tr('Avto pred tabo ({0}) gre v tem krogu v bokse.', A.name) + (over ? ' ' + tr('Ostani zunaj še en krog: overcut bi ti moral prinesti mesto.') : ''), 1, over ? 'radioAheadOver' : 'radioAhead');
    } else if (q.next && D && D.under > ga + AHEAD.m && pl.from <= pl.cur && pl.to >= pl.cur) {
      const key = A.name + ':u' + q.n; if (trd.ahead.has(key)) return; trd.ahead.add(key);
      teamRadioSay(tr('Avto pred tabo ({0}) gre v naslednjem krogu v bokse. Pridi v bokse v tem krogu za undercut.', A.name), 2, 'radioAheadUnder');
    }
  }
  function teamRadioLap(P, pl) {
    if (P.inPit || (race.fl && race.fl.red)) return;   // (over the line in the pit lane: on the way out; the red flag: the race stopped)
    if (pl && pl.box && trd.box !== P.lap && !P.inPit && (pl.need[0] === 'fuel' || pl.need[0] === 'tyres' || (trd.urg[pl.need[0]] || 0) < 2)) { trd.box = P.lap; trd.urg[pl.need[0]] = (trd.urg[pl.need[0]] || 0) + 1; showMsg(tr('BOKSI V TEM KROGU'), 'gold', 2); teamRadioSay(boxText(pl, pl.need[0]), 3, BOX_V[pl.need[0]]); return; }
    if (pl && pl.from != null) { const key = pl.need.join() + ':' + pl.from + '-' + pl.to; if (key !== trd.win) { trd.win = key;
      teamRadioSay(needTxt(pl.need[0], P) + ' ' + (pl.from === pl.to ? tr('Postanek bo v {0}. krogu.', pl.from) : tr('Okno za postanek: od {0}. do {1}. kroga.', pl.from, pl.to)), 2, 'radioWindow', { from: pl.from, to: pl.to }); return; } }
    const last = P.lap === race.laps, g = gapsText(P);
    if (last) teamRadioSay(tr('Zadnji krog!') + (g ? ' ' + g : ''), 2, 'radioLast'); else teamRadioSay(g, 1);
  }
  // the tyres for the next stop, chosen while driving with the T key (on the screen: the pause menu's Gume v boksih, the same choice; nothing
  // on the HUD is tapped): Samodejno, Mehke, Srednje, Trde in turn, told in a toast
  const PIT_CMPS = ['auto', 'S', 'M', 'H'], PIT_CMP_NAME = { auto: 'Samodejno', S: 'Mehke', M: 'Srednje', H: 'Trde' };
  const pitCmpOn = () => !!(race && race.player && race.player.ty && race.player.ty.c && track && track.def.pit && !race.player.net);   // (a race with compounds and pits)
  function pitCmpNext() {
    if (!pitCmpOn() || screen !== 'none') return;
    S.pitCmp = PIT_CMPS[(PIT_CMPS.indexOf(S.pitCmp) + 1) % PIT_CMPS.length]; save(); race.player.pitCmp = S.pitCmp; refreshSegs();
    Sfx.click(); toast(tr('Gume za postanek: {0}', tr(PIT_CMP_NAME[S.pitCmp])), 1400);
  }
  // the pause menu: the strategy as it stands (fuel, tyres, what a stop now costs and where it would put the player, the window)
  function stratInfo() {
    const el = $('pause-strat'), P = race && race.player, pl = P && race.mk && phase === 'racing' && !P.finished ? race.plan(P) : null;
    if (!pl) { el.classList.add('off'); el.textContent = ''; return; }
    const t = [];
    if (pl.fuelLaps != null) t.push(tr(P.m.ev ? 'Baterija za {0} kroga.' : 'Gorivo za {0} kroga.', Lang.dec(pl.fuelLaps.toFixed(1))));   // (an electric car: its battery)
    if (P.ty && P.ty.c && P.ty.k === 'dry') t.push(tr('Gume: {0} %.', Math.max(0, Math.round((1 - P.ty.wear) * 100))));   // (worn past 1: 0 %)
    t.push(tr('Postanek zdaj stane okoli {0} s, po njem bi bil {1}.', Math.round(pl.loss), pl.pos));
    if (pl.from != null) t.push(pl.from === pl.to ? tr('Postanek bo v {0}. krogu.', pl.from) : tr('Okno za postanek: od {0}. do {1}. kroga.', pl.from, pl.to));
    el.textContent = t.join(' '); el.classList.remove('off');
  }
  /* ---------------- the pause's weather and race box (pauseInfo). Above its buttons (4B, the user's choice): the weather lap by lap to the
     finish in a changing weather (Race.forecast, roughly as the engineer tells it), no box round it: an icon for every lap after the one under
     way, »Krog N« under each (wxRow): the laps clear of the change's range dry (the sun) or wet (rain, heavy rain where it rains hard), the
     ones in its range the in-between icons (a sun with a cloud on the dry side, the cloud on the lap of its middle, light rain on the wet
     side); none on the last lap. More than fit across (about 6 upright, 8 on its side: pwFit) and the row swipes sideways, the next icon cut
     at the edge and a line under it (Povleci za vseh N krogov →); under it the stop for the other tyres (a race with tyres and pits, the
     player not on them yet: P on that lap's icon and in words). Animated in CSS (C42-1, .pf-*: transform and opacity only, every loop a
     divisor of 6 s, none with prefers-reduced-motion; the text never moves): the sun's rays turn slowly, its glow breathes, the light clouds
     drift, the rain falls. Under the buttons the race box: every driver's stops (a race with pits and rivals: the timing tower's count,
     tw.stops, and the sets each car ran, tw.sets): the order as it stands, each car's colour, its code, its stops and its sets (a chip in each
     compound's colour, W the rain tyres, D slicks without compounds) ---------------- */
  const lapsW = (n, one, two, few, many) => { const d = Math.abs(n) % 1 > 1e-6, m = Math.round(n) % 100; return d || m === 2 ? two : m === 1 ? one : m === 3 || m === 4 ? few : many; };   // (Slovenian: 1 krog, 2 / 1,5 kroga, 3-4 kroge, 5 krogov)
  const PW_CL = 'M6 18h12a4 4 0 0 0 0-8 5.6 5.6 0 0 0-10.7 1.5A3.3 3.3 0 0 0 6 18z', PW_HARD = 0.6;   // (the cloud's outline; heavy rain from this much rain)
  function pwIcon(k) {   // one lap's icon (48 × 44): sun, part (a sun with a cloud), cloud, rain, heavy
    const n1 = (v) => v.toFixed(1), cloud = (x, y, s, fill, op) => `<g class="pf-drift"><path transform="translate(${n1(x - s / 2)} ${n1(y - s / 2)}) scale(${(s / 24).toFixed(3)})" d="${PW_CL}" fill="${fill}" opacity="${op}"/></g>`;
    const sun = (x, y, r) => `<circle class="pf-glow pf-fb" cx="${x}" cy="${y}" r="${n1(r)}" fill="url(#pwG)"/><g class="pf-rot pf-fb" stroke="#ffc629" stroke-width="${n1(r * 0.17)}" stroke-linecap="round">${[0, 45, 90, 135, 180, 225, 270, 315].map(a => { const q = a * Math.PI / 180; return `<line x1="${n1(x + Math.cos(q) * r * 0.62)}" y1="${n1(y + Math.sin(q) * r * 0.62)}" x2="${n1(x + Math.cos(q) * r * 0.86)}" y2="${n1(y + Math.sin(q) * r * 0.86)}"/>`; }).join('')}</g><circle cx="${x}" cy="${y}" r="${n1(r * 0.46)}" fill="#ffc629"/>`;
    const drops = (x, y, n, hv) => { const L = Array.from({ length: n }, (_, j) => { const dx = x - 8 + j * (16 / (n - 1)), y0 = y + 7 + (j % 2) * 3; return `<line x1="${n1(dx)}" y1="${n1(y0)}" x2="${n1(dx - 2)}" y2="${n1(y0 + (hv ? 7 : 5.5))}"/>`; }).join('');
      return `<g stroke="#7fb6ff" stroke-width="${hv ? 2.4 : 2}" stroke-linecap="round"><g class="pf-fall">${L}</g><g class="pf-fall pf-f2">${L}</g></g>`; };   // (twice, half a fall apart: it never stops)
    const I = { sun: () => sun(24, 22, 20), part: () => sun(18, 16, 13) + cloud(27, 25, 30, '#eef3f8', 1), cloud: () => cloud(24, 22, 32, '#dfe6ee', 0.95), rain: () => drops(24, 22, 3, false) + cloud(24, 19, 32, '#d4dde8', 1), heavy: () => drops(24, 22, 4, true) + cloud(24, 19, 34, '#8796a8', 1) };
    return `<svg viewBox="0 0 48 44" aria-hidden="true">${I[k]()}</svg>`;
  }
  function wxRow(f, P) {
    const N = Math.max(1, race.laps), prog = clamp(Math.max(0, P.dist) / track.len, 0, N), cur = Math.min(N - 1, Math.floor(prog)) + 1;   // (cur: the lap under way)
    if (cur >= N) return null;
    const ch = f.k === 'rain' || f.k === 'stop', A = ch ? prog + f.lo : 0, Z = ch ? prog + f.hi : 0, M = (A + Z) / 2, X = race.wst && race.wst.wx;
    const wetK = (r) => r >= PW_HARD ? 'heavy' : 'rain', laps = [];
    for (let L = cur + 1; L <= N; L++) {   // (the lap from L - 1 to L laps done)
      let k;
      if (!ch) k = f.k === 'wet' ? wetK(race.rain) : 'sun';
      else if (L <= A || L - 1 >= Z) k = (f.k === 'rain') === (L - 1 >= Z) ? wetK(f.k === 'rain' ? (X ? X.r1 : 1) : race.rain) : 'sun';   // (clear of the range: the side it is on)
      else k = L - 1 <= M && M < L ? 'cloud' : (f.k === 'rain') === (L - 0.5 > M) ? 'rain' : 'part';   // (in it: the cloud on the middle's lap, light rain on the wet side, a sun with a cloud on the dry side)
      laps.push([L, k]);
    }
    // the stop for the other tyres: at the end of the lap the change comes in (not past the finish), on a track with pits in a race with tyres
    const need = ch && track.def.pit && race.wst && race.wst.tyres && P.ty && (f.k === 'rain' ? P.ty.k !== 'wet' : P.ty.k !== 'dry'), B = need ? Math.max(Math.ceil(prog + 1e-6), Math.round(prog + (f.lo + f.hi) / 2)) : 0;
    const m = ch ? (f.lo + f.hi) / 2 : 0, big = f.k === 'dry' ? tr('Suho do cilja') : f.k === 'wet' ? tr('Dež do cilja') : f.hi <= 1 ? tr(f.k === 'rain' ? 'Dež v manj kot krogu' : 'Suho v manj kot krogu')
      : tr(f.k === 'rain' ? lapsW(m, 'Dež čez ~{0} krog', 'Dež čez ~{0} kroga', 'Dež čez ~{0} kroge', 'Dež čez ~{0} krogov') : lapsW(m, 'Suho čez ~{0} krog', 'Suho čez ~{0} kroga', 'Suho čez ~{0} kroge', 'Suho čez ~{0} krogov'), Lang.dec(String(m)));
    return { k: f.k, big, laps, B: need && B < N ? B : null };
  }
  // the row as wide as it is: all of it (the icons spread out) or, more than fit, a swipe (the cells PW_C px or a little more, so many that
  // the next one is half out at the edge) and the line under it; a cell never narrower than the widest lap's name (Krog 18) in the font there is
  const PW_C = 50, PW_GAP = 4;
  function pwFit() { pbFit(); pwRow(); phFit(); }
  function pwRow() {
    const wx = $('pause-wx'), row = wx.querySelector('.pw-row'), n = row.children.length, W = row.clientWidth; if (!n || !W) return;
    let lw = 0; for (const c of row.children) { const b = c.querySelector('b'); if (b) lw = Math.max(lw, b.offsetWidth); }
    const C = Math.max(PW_C, Math.ceil(lw) + 2), long = n * C + (n - 1) * PW_GAP > W + 0.5, k = Math.max(1, Math.floor((W + PW_GAP) / (C + PW_GAP)));
    wx.classList.toggle('long', long); row.style.setProperty('--pwc', long ? ((W + PW_GAP) / (k + 0.5) - PW_GAP).toFixed(2) + 'px' : ''); if (piInfo && piInfo.wx) piInfo.wx.long = long;
  }
  // the buttons in two columns (an upright phone): a label wider than its half (a UI font wider than the one they were fitted to: the system's
  // own where the game's is missing) makes them all a little smaller, the same size, each on one line
  function pbFit() {
    const bx = $('s-pause').querySelector('.btns'); if (!bx) return;
    const bs = [...bx.querySelectorAll('.btn')]; for (const b of bs) b.style.fontSize = '';
    if (getComputedStyle(bx).display !== 'grid') return;
    let q = 1, fs = 0;
    for (const b of bs) { if (!b.offsetParent) continue; const cs = getComputedStyle(b), pad = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight), room = b.clientWidth - pad, txt = b.scrollWidth - pad; if (txt > room + 0.5 && room > 0) { q = Math.min(q, room / txt); fs = parseFloat(cs.fontSize); } }
    if (q < 1) { const px = Math.max(11, Math.floor(fs * q * 0.97 * 2) / 2) + 'px'; for (const b of bs) b.style.fontSize = px; }
  }
  // the pause on an upright screen all there without scrolling: a font wider than the one it was fitted to (more lines, Trki med avti's choices
  // in two) makes the list of stops, the strategy's words and the gaps a little smaller (#s-pause.fit1), then the rows of choices lower (.fit2).
  // Before the start and on a road from A to B (no box of the race, the buttons one to a row) Trki med avti's six stand in two lines on a phone
  // 360 px wide in the game's own font too: there the same two steps close the gaps between the buttons, then lower the rows of choices
  // (style.css, #s-pause:not(.pi))
  function phFit() {
    const s = $('s-pause'), body = $('pause-body'); s.classList.remove('fit1', 'fit2');
    if (!body || !body.clientHeight || innerWidth > innerHeight) return;
    for (const c of ['fit1', 'fit2']) { if (body.scrollHeight <= body.clientHeight + 1) break; s.classList.add(c); }
  }
  if (window.ResizeObserver) new ResizeObserver(() => pwFit()).observe($('pause-wx').querySelector('.pw-row'));   // (shown, turned, the panel resized: fitted again)
  window.addEventListener('resize', () => { if (screen === 'pause') { pwFit(); requestAnimationFrame(pwFit); setTimeout(pwFit, 80); } });   // (and at once on a turn: the layout may come a frame later)
  function stopsList() {   // every driver in the order as it stands: the place, the colour, the code, the stops, the sets run
    const o = race.order && race.order.length ? race.order : race.cars;
    return '<ol class="ps-l">' + o.map((c, i) => { const n = tw.stops.get(c) || 0, s = tw.sets.get(c), h = s ? s.h : [];
      const sets = h.slice(-4).map(k => `<b class="tset t${k}">${k}</b>`).join('') + (h.length > 4 ? '<small>+' + (h.length - 4) + '</small>' : '');
      return `<li class="${c === race.player ? 'me' : ''}${c.inPit ? ' pit' : ''}"><b>${i + 1}</b><i style="background:${hexCss(c.color)}"></i><span>${esc(twCode(c))}</span><em>${n}</em><u>${sets}</u></li>`; }).join('') + '</ol>';
  }
  function pauseInfo() {
    const el = $('pause-info'), wx = $('pause-wx'), P = race && race.player, on = !!P && phase === 'racing' && !P.finished && !track.open;
    // (a steady weather, nothing changing before the finish: Race.forecast gives null; the row is there all the same, an icon a lap that is all
    // the same: the sun while it is dry, rain (heavy from PW_HARD) while it rains, and no stop for other tyres)
    const f = on ? race.forecast(P) || { k: race.rain > 0 ? 'wet' : 'dry' } : null, sp = on && !!tw && !!track.def.pit && !(mp && mp.race), w = f ? wxRow(f, P) : null;
    if (w) {
      wx.querySelector('.pw-row').innerHTML = w.laps.map(([L, k]) => `<div class="pw-c${L === w.B ? ' pit' : ''}" data-k="${k}">${pwIcon(k)}${L === w.B ? '<i>P</i>' : ''}<b>${tr('Krog {0}', L)}</b></div>`).join('');
      wx.querySelector('.pw-more').textContent = tr('Povleci za vseh {0} krogov →', w.laps.length);
      wx.querySelector('.pw-tip').innerHTML = w.B != null ? `<p class="pf-tip"><i>P</i><span>${tr(f.k === 'rain' ? 'Gume za dež: v boks na koncu {0}.' : 'Gume za suho: v boks na koncu {0}.', `<b>${tr('{0}. kroga', w.B)}</b>`)}</span></p>` : '';
      wx.setAttribute('aria-label', w.big); wx.querySelector('.pw-row').scrollLeft = 0;
    } else { wx.querySelector('.pw-row').innerHTML = ''; wx.querySelector('.pw-tip').innerHTML = ''; }
    wx.classList.toggle('off', !w); wx.classList.remove('long');
    el.classList.toggle('off', !sp); el.querySelector('.pi-st').innerHTML = sp ? stopsList() : '';
    $('s-pause').classList.toggle('pi', !!(w || sp)); $('s-pause').classList.toggle('wx', !!w);   // (wx: the weather's row over the buttons, CSS: upright the buttons two to a row on a taller phone too)
    piInfo = w || sp ? { wx: w && { k: w.k, big: w.big, B: w.B, laps: w.laps.map(e => e.slice()), long: false }, st: sp } : null;
    if (w) pwFit();
  }
  let piInfo = null;
  // an endurance race: the time of day with the leader's progress, from the afternoon (0) to the night (1, at about nine tenths of the race):
  // the light blended, the lamps coming on; the evening and the night told
  let enduK = 0;
  function enduStep() {
    if (!race.endu) return;
    const L = race.order && race.order[0] ? race.order[0] : race.player, k = clamp(Math.max(0, L.dist) / (race.laps * track.len) * 1.12, 0, 1);
    if (Math.abs(k - enduK) < 0.004 && !(k === 1 && enduK < 1)) return;   // (in steps; the night itself whatever the last step's size)
    if (enduK < 0.45 && k >= 0.45) { showMsg(tr('VEČER'), 'gold', 2); Comm.say('dusk', null, 1); }
    if (enduK < 0.8 && k >= 0.8) { showMsg(tr('PADA NOČ'), 'gold', 2.2); Comm.say('nightFall', null, 2); }
    enduK = k; Render.setTodK(k);
  }
  // sector times on the HUD (Race._sectors: a circuit's TV sectors; Race._thirds elsewhere): the cells of the lap under way; purple: the
  // fastest of anyone (in qualifying: faster than every rival's lap so far), green: the player's best of this race, yellow: slower. The time
  // of sectors 1 and 2 also under the clock. The player's best sectors go to the track's records at the end (records.tracks[id].bestSec)
  let secSeen = 0, secMine = [Infinity, Infinity, Infinity];
  const secTxt = (t) => t >= 60 ? fmt(t, true) : t.toFixed(t < 10 ? 3 : 2);
  function secReset() { secSeen = 0; secMine = [Infinity, Infinity, Infinity];
    [...$('h-sec').children].forEach((el, j) => { el.textContent = 'S' + (j + 1); el.className = ''; }); }
  function secHUD(P) {   // a sector done: from the circuit's TV sectors (Race._sectors, P.secEv) or the thirds of the lap (Race._thirds, P.sec)
    let k, t, ob;
    if (P.secEv) { k = P.secEv[0]; t = P.secEv[1]; ob = P.secEv[2] === 'p'; P.secEv = null; }
    else { const S = P.sec; if (!S || S.ev === secSeen) return; secSeen = S.ev; k = S.evK; t = S.evT; ob = S.evOb; }
    const cells = $('h-sec').children;
    if (k === 0) for (let j = 1; j < 3; j++) { cells[j].textContent = 'S' + (j + 1); cells[j].className = ''; }   // (a new lap: its first sector)
    if (race.quali && qual && qual.sims) for (const e of qual.sims.times) if (e && e.sec && !(t < e.sec[k])) { ob = false; break; }   // (qualifying: against the rivals' laps done so far)
    if (race.quali && !(qual && qual.sims && qual.sims.times.some(e => e && e.sec))) ob = false;
    const pb = t < secMine[k];
    secMine[k] = Math.min(secMine[k], t);
    cells[k].textContent = 'S' + (k + 1) + ' ' + secTxt(t); cells[k].className = ob ? 'ob' : pb ? 'pb' : 'sl';
    if (k < 2 && !P.finished) { const el = $('h-split'); el.textContent = tr('SEKTOR {0}  {1}', k + 1, t >= 60 ? fmt(t) : t.toFixed(3)); el.className = 'show s' + (ob ? 'p' : pb ? 'g' : 'y'); splitT = 2.6; cornerShow = false; }   // (the third's time: the lap's)
    if (ob && phase === 'racing') { Sfx.beep(1175, 0.06, 0.07); if (secN++ % 3 === 0) Comm.say('secPurple', { n: k + 1 }, 1); }   // (the commentator: now and then)
  }
  function secSave() {   // the player's best sectors of this race into the records (per sector)
    const P = race && race.player; if (!P || !(P.sec || P.secPB) || race.timeTrial || (mp && mp.race)) return;
    const R0 = rec(track.def.id), B = Array.isArray(R0.bestSec) && R0.bestSec.length === 3 ? R0.bestSec.slice() : [Infinity, Infinity, Infinity];
    const PB = P.sec ? P.sec.best : P.secPB || []; let ch = false; for (let k = 0; k < 3; k++) if (PB[k] < B[k]) { B[k] = +PB[k].toFixed(4); ch = true; }
    if (ch) { R0.bestSec = B.map(v => isFinite(v) ? v : null); saveRecords(); }
  }
  // the rivals' characters: a duel with the player (and who came out of it ahead), a mistake under pressure (near the player or the
  // standing rival's)
  function chrEvent(k, c, P) {
    if (phase !== 'racing') return;
    const near = Math.abs(c.dist - P.dist) < 90, rv = c.chr && c.chr.rival;
    // (a duel: the commentator only, no words on the screen, the user's)
    if (k === 'duel') Comm.say(rv ? 'duelRival' : 'duel', { name: commName(c) }, 3);
    else if (k === 'duelEnd') { const won = P.dist > c.dist; Comm.say(won ? 'duelWon' : 'duelLost', { name: commName(c) }, 2); }
    else if (k === 'mistake' && (near || rv)) { if (near) showMsg(tr('NAPAKA: {0}', String(c.name).toUpperCase()), 'gold', 1.2); Comm.say('aiMistake', { name: commName(c) }, 2); }
  }
  // a rival into the pits (whatever for: the tyres, a cut one, the fuel, the damage; Core's Race.step): a short big message by the driver's
  // name as the team radio gives it (J. NOVAK V BOKSIH, the pit icon), for the first three and the cars up to three places from the player
  // (their places as they come in); one every AIP_GAP s at most. It waits while the big message is the player's own (the lap, the pit stop:
  // the player in the lane), AIP_WAIT s at most, else it is dropped; a newer one waits behind it no more. log: every rival in, its place and
  // the player's then, and when its message was shown (the tests read it)
  const AIP_GAP = 5, AIP_WAIT = 2;
  let aip = { was: new Set(), q: null, last: -Infinity, log: [] };
  function aiPitHUD(P) {
    const O = race.order && race.order.length === race.cars.length ? race.order : race.cars.slice().sort((a, b) => b.dist - a.dist), pi = O.indexOf(P), on = phase === 'racing' && !P.finished && !(race.fl && race.fl.red);   // (the red flag's queue into the lane: no news)
    for (const c of race.cars) {
      if (c === P || c.net) continue;
      if (!c.inPit) { aip.was.delete(c); continue; }
      if (aip.was.has(c)) continue;
      aip.was.add(c); const i = O.indexOf(c), e = { n: c.name, i, pi, t: race.time, shown: null };
      aip.log.push(e); if (aip.log.length > 40) aip.log.shift();
      if (on && !aip.q && !c.finished && i >= 0 && (i < 3 || Math.abs(i - pi) <= 3)) aip.q = { c, t: race.time, e };
    }
    const q = aip.q; if (!q) return;
    if (!on || !q.c.inPit || race.time - q.t > AIP_WAIT) { aip.q = null; return; }
    if (race.time - aip.last < AIP_GAP || msgT > 0 || P.inPit || P.pitG || pa.st) return;
    aip.q = null; aip.last = q.e.shown = race.time; showMsg(tr('{0} V BOKSIH', String(q.c.name).toUpperCase()), '', 1.6);
  }
  // a stop's places (Core's Race._pitSwing: the place before the way in against the one once the order has settled after the stop, ~3 s
  // after the hand-back): a big message +2 MESTI (green), −1 MESTO (red) or BREZ SPREMEMBE, the pit icon; with the team radio on also the
  // engineer's line with the place now. The message waits for the hand-back (the autopilot's countdown, when it drives out of the lane),
  // then while another shows (VOZIŠ TI!, the lap's, a rival's in the pits), SWING_WAIT s at most; none once the player is over the line or
  // in the lane again. log: each result and when its message was shown (the tests read it)
  const SWING_WAIT = 2;
  let psw = { n: 0, q: null, log: [] };
  const swingTxt = (d) => d > 0 ? '+' + placeWord(d) : d < 0 ? '\u2212' + placeWord(-d) : tr('BREZ SPREMEMBE');
  function pitSwingHUD(P) {
    const sw = race.psw;
    if (sw && sw.n !== psw.n) { psw.n = sw.n; const r = sw.res, e = { d: r.d, pos0: r.pos0, pos1: r.pos1, t: race.time, txt: '', shown: null };
      psw.log.push(e); if (psw.log.length > 20) psw.log.shift(); psw.q = e; swingRadio(r, P); }
    const q = psw.q; if (!q) return;
    if (phase !== 'racing' || P.finished || P.inPit) { psw.q = null; return; }
    if (pa.st) { q.t = race.time; return; }   // (the autopilot's countdown out of the lane still on: from the hand-back)
    if (msgT > 0 && race.time - q.t < SWING_WAIT) return;
    psw.q = null; q.shown = race.time; q.txt = swingTxt(q.d); showMsg(q.txt, q.d > 0 ? 'fast' : q.d < 0 ? 'warn' : 'gold', 2);
  }
  function swingRadio(r, P) {   // (the engineer: the places and the place now; in his voice the same in English)
    if (!trd || !race.mk || !S.radio || phase !== 'racing' || P.finished) return;
    const n = Math.abs(r.d), w = placeWord(n).toLowerCase(), lead = r.pos1 === 1;
    teamRadioSay(r.d > 0 ? tr(lead ? 'S postankom si pridobil {0}, zdaj vodiš.' : 'S postankom si pridobil {0}, zdaj si {1}.', w, r.pos1) : r.d < 0 ? tr('S postankom si izgubil {0}, zdaj si {1}.', w, r.pos1)
      : tr(lead ? 'Brez spremembe po postanku, še vedno vodiš.' : 'Brez spremembe po postanku, še vedno si {0}.', r.pos1), 2, r.d > 0 ? 'radioGain' : r.d < 0 ? 'radioLose' : 'radioSame', { n, pl: n === 1 ? 'place' : 'places', pos: r.pos1 });
  }
  // a fight for a place out of the pits (BOJ ZA MESTO): from the hand-back (VOZIŠ TI!, pitFree) to PFG.win s after the car has left the lane
  // (the way out joined the circuit), a rival on the circuit (not in the lane, racing, on the same lap: the raw distances) alongside or
  // PFG.near s or less ahead or behind, the nearest in time: a pill in the place of BOKSI TA KROG (upright under the stack at the left, on its
  // side under the clock) with the driver's name and the gap at the speed now (+0,8 s: the rival behind, green; −0,4 s: ahead, orange; at the
  // faster car's speed, as the duel's gap on the open road). Gone once the gap opens past PFG.open s, after PFG.dur s, once the player is past
  // the rival (it was ahead or alongside, now behind), or the rival or the player out of the race, over the line or in the lane; one fight a
  // stop. Not a friend's car online (its distance from its phone). log: each fight, how it began and ended (the tests read it)
  const PFG = { near: 1.5, open: 2, dur: 5, win: 4 };
  let pfg = { hb: -1, out: -1, c: null, t0: 0, g: 0, lead: false, e: null, key: '', log: [] };
  const pfgGap = (P, o) => (P.dist - o.dist) / Math.max(12, P.speed, o.speed);   // (s: + the rival behind, − ahead)
  const fightTxt = (g) => { const r = Math.round(Math.abs(g) * 10) / 10; return (r ? (g > 0 ? '+' : '\u2212') : '') + Lang.dec(r.toFixed(1)) + ' s'; };
  function pitFightOpen() { pfg.hb = race.time; pfg.out = -1; }   // (the hand-back; the tests on the circuit too)
  function pitFightStep(P) {
    const F = pfg; if (F.hb < 0) return;
    if (F.out < 0 && !P.inPit) F.out = race.time;   // (out of the lane: on the circuit)
    const on = phase === 'racing' && !P.finished && !(F.out >= 0 && P.inPit);   // (not in the lane again)
    if (F.c) {
      const o = F.c, g = pfgGap(P, o), d = o.dist - P.dist, side = (P.m.len + o.m.len) / 2 + 2;
      if (d >= -side) F.lead = true;   // (ahead or alongside: passed once it is behind)
      F.g = g; const end = !on || o.inPit || race.isOut(o) ? 'out' : F.lead && d < -side ? 'pass' : Math.abs(g) > PFG.open ? 'gap' : race.time - F.t0 > PFG.dur ? 'time' : '';
      if (end) { F.e.end = end; F.e.t1 = race.time; F.e.g1 = +g.toFixed(2); F.c = null; F.hb = -1; }
      return;
    }
    if (!on || (F.out >= 0 && race.time - F.out > PFG.win)) { F.hb = -1; return; }
    let best = null, bg = Infinity;
    for (const o of race.cars) { if (o === P || o.net || o.inPit || race.isOut(o)) continue; const g = pfgGap(P, o); if (Math.abs(g) < Math.abs(bg)) { bg = g; best = o; } }
    if (!best || Math.abs(bg) > PFG.near) return;
    F.c = best; F.t0 = race.time; F.g = bg; F.lead = false;
    F.e = { n: best.name, hb: F.hb, out: F.out, t0: race.time, g0: +bg.toFixed(2), end: '', t1: null, g1: null, txt: [] }; F.log.push(F.e); if (F.log.length > 20) F.log.shift();
  }
  // a rival out of the pits just ahead (IZ BOKSOV): a rival on its way out after its stop (done, in the lane, POUT.lane m or less from the
  // lane's end) that joins the circuit ahead of the player, POUT.near s or less before the player is there (the player at his speed now, the
  // rival at its own and through the way out's S at POUT.sv m/s, its last POUT.s m; the player on the circuit before the way out, POUT.look s or
  // less from it, driving it himself): the pill of BOJ ZA MESTO in its place, with IZ BOKSOV, the pit icon, the driver's name and the gap
  // (−1,2 s: ahead, orange; at the lane's end as it will be, then as it is). Gone once the player is past it (or would be there first), the
  // gap opens past POUT.open s after the rival has joined, after POUT.dur s, or the player or the rival out of the race, over the line or in
  // the lane; once a stop. Not over a fight out of the player's own stop (BOJ ZA MESTO first). log: each one, how it began and ended (the
  // tests read it)
  const POUT = { lane: 150, near: 2, look: 6, open: 2.5, dur: 6, s: 30, sv: 15 };
  let pout = { c: null, t0: 0, g: 0, e: null, seen: new Set(), log: [] };
  const wrapL = (d) => { const L = track.len; d = ((d % L) + L) % L; return d > L / 2 ? d - L : d; };
  const poutETA = (o, dR) => Math.max(0, dR - POUT.s) / clamp(o.speed, 8, Core.PIT_V || 22.2) + Math.min(Math.max(0, dR), POUT.s) / POUT.sv;   // (the rival to the lane's end)
  function pitOutStep(P) {
    const F = pout, T = track, D = T.def.pit, sE = T.startS + D[2], on = phase === 'racing' && !P.finished && !P.inPit && !P.pitG && !pa.st && !pfg.c;
    for (const o of F.seen) if (!o.inPit) F.seen.delete(o);   // (out of the lane: a next stop may be told again)
    const dP = wrapL(sE - P.q.s), tP = dP / Math.max(10, P.speed);
    if (F.c) {
      const o = F.c, dd = wrapL(o.q.s - P.q.s), dR = wrapL(sE - o.q.s), joined = !o.inPit || dR <= 0;
      if (joined) F.g = -dd / Math.max(12, P.speed, o.speed); else if (dP > 0) F.g = -(tP - poutETA(o, dR));   // (joined: the gap as it is; else as it will be at the lane's end)
      const end = !on || o.finished || race.isOut(o) ? 'out' : F.g > -0.05 || (!joined && dP <= 0) ? 'pass' : joined && -F.g > POUT.open ? 'gap' : race.time - F.t0 > POUT.dur ? 'time' : '';
      if (end) { F.e.end = end; F.e.t1 = race.time; F.e.g1 = +F.g.toFixed(2); F.c = null; }
      return;
    }
    if (!on || dP <= 0 || tP > POUT.look) return;
    let best = null, bg = 0;
    for (const o of race.cars) {
      if (o === P || o.net || !o.inPit || !o.pitDone || o.finished || F.seen.has(o)) continue;
      const dR = wrapL(sE - o.q.s); if (dR <= 0 || dR > POUT.lane) continue;
      const gap = tP - poutETA(o, dR); if (gap > 0 && gap <= POUT.near && (!best || gap < bg)) { best = o; bg = gap; }   // (it joins first, just ahead)
    }
    if (!best) return;
    F.seen.add(best); F.c = best; F.t0 = race.time; F.g = -bg;
    F.e = { n: best.name, t0: race.time, g0: +F.g.toFixed(2), d0: +dP.toFixed(1), end: '', t1: null, g1: null, txt: [] }; F.log.push(F.e); if (F.log.length > 20) F.log.shift();
  }
  function pitFightHUD() {   // (each frame: the pill when its words change; BOJ ZA MESTO, else IZ BOKSOV)
    const F = pfg.c ? pfg : pout.c ? pout : null, o = F && F.c, ob = F === pout, txt = o ? fightTxt(F.g) : '', key = o ? (ob ? 'o' : 'f') + o.id + '|' + txt + '|' + Lang.cur : '';
    if (key === pfg.key) return; pfg.key = key;
    const el = $('h-fight'); el.className = !o ? '' : 'on' + (ob ? ' out' : '') + (txt[0] === '+' ? ' behind' : txt[0] === '\u2212' ? ' ahead' : ''); $('hud').classList.toggle('fight', !!o);
    if (!o) return;
    el.children[0].textContent = tr(ob ? 'IZ BOKSOV' : 'BOJ ZA MESTO'); el.children[1].textContent = String(o.name).toUpperCase(); el.children[2].textContent = txt;
    if (F.e && F.e.txt.length < 60) F.e.txt.push(txt);
  }
  // a perfect exit out of the pits (POPOLN IZHOD!): the hand-back (VOZIŠ TI!, pitFree) starts the reaction's clock; the gas pressed (past
  // Core.LAUNCH.thr, as at the start) within Core.PIT_LAUNCH.re s of it: a clean launch (Race.pitLaunch: no wheelspin through the rest of
  // the lane and onto the circuit, a little more drive for a couple of seconds) and POPOLN IZHOD! in place of VOZIŠ TI!. The foot on the gas
  // already at the hand-back (too early), a later press or none: a normal exit, nothing shown. Not with Samodejni plin (its gas always on).
  // log: each hand-back, how it went ('perfect', 'early', 'late', 'auto') and the reaction (s; null: none in time) (the tests read it)
  let pxs = { hb: -1, log: [] };
  function pitExitOpen() { pxs.hb = race.time; }   // (the hand-back; the tests on the circuit too)
  function pitExitStep(P, inp) {   // (each step from the hand-back, before the race's step: the player's inputs)
    const r = race.time - pxs.hb, on = inp.thr > Core.LAUNCH.thr, W = Core.PIT_LAUNCH.re + 1e-9;
    let k = '';
    if (+S.autoGas) k = 'auto';
    else if (phase !== 'racing' || P.finished) k = 'late';   // (the race over meanwhile: a normal exit)
    else if (r < 1e-9) k = on ? 'early' : '';   // (the step of the hand-back: the foot already on the gas)
    else if (on || r > W) k = on && r <= W ? 'perfect' : 'late';
    if (!k) return;
    pxs.log.push({ k, hb: pxs.hb, re: on && r > 1e-9 ? +r.toFixed(4) : null }); if (pxs.log.length > 20) pxs.log.shift(); pxs.hb = -1;
    if (k === 'perfect') { race.pitLaunch(P); showMsg(tr('POPOLN IZHOD!'), 'fast', 1.6); Sfx.beep(1568, 0.14, 0.14); vibrate(25); }
  }
  // the first pit stops on this device: short hints, one at a time, each until it has been seen once (TIP.read s up; remembered in the
  // browser, tdgp-tips: { id: 1 }; with no storage, or what it holds spoilt, all of them again, kept for this visit only). In the order of the
  // stop, each in its part: in (the takeover: before the way in's own toast, which follows it), box (the crew at work), out (TIP.soon s before
  // the hand-back: pitNear for where the car will be by then at its speed). A toast about the stop (tag 'pit': gone with the autopilot,
  // pitFree), up TIP.dur s of race time. It takes the place of the stop's own toast or a hint of an earlier part, waits for any other toast
  // (a rule, the weather, an achievement), and for room in the column TOAST_WAIT s at most; a hint whose part is over before it showed or
  // was seen (also one gone behind the pause, on the toast's own clock) comes at the next stop. Not with autoDrive (automated tests). log:
  // each hint shown, when, when seen and how it ended (the tests read it)
  const TIP = { dur: 3.2, read: 1, soon: 3 };
  const TIPS = [
    { id: 'in', at: 'in', txt: () => tr('Računalnik zdaj vozi skozi bokse.') },
    // (a hint about the repair's choice, proposal 2, goes in here, in its part: { id: 'fix', at: 'in', on: (P) => the choice offered at this
    // stop, txt: () => tr(its text) }; on: only when it applies. Its id also in tests/browser/lib.mjs, which marks the hints seen for the other tests)
    { id: 'box', at: 'box', txt: () => tr('Mehaniki popravljajo avto.') },
    { id: 'out', at: 'out', soon: true, txt: () => tr('Pripravi se: kmalu voziš ti.') }];
  let tipSeen = {};
  try { const j = JSON.parse(localStorage.getItem('tdgp-tips') || 'null'); if (isObj(j)) for (const k in j) if (j[k] === 1) tipSeen[k] = 1; } catch (_) { tipSeen = {}; }
  const tipSave = () => { try { localStorage.setItem('tdgp-tips', JSON.stringify(tipSeen)); } catch (_) { } };   // (no storage: for this visit)
  let tip = { on: false, at: '', after: false, cur: null, done: [], log: [] };   // (at: the part of the stop's toast up; after: the way in's own toast still to come)
  const pitInToast = () => { tip.at = 'in'; toast(tr('Sedaj lahko spustiš plin, vse bo naredil sam.'), 4200, 'pit'); };   // (only while the autopilot drives: pitFree)
  const tipPart = (P) => !tip.on || phase !== 'racing' || P.finished ? '' : pa.st === 'merge' ? 'out' : !P.inPit ? '' : P.pitState === 'repair' ? 'box' : P.pitDone ? 'out' : 'in';
  const tipDue = (P, part) => part && TIPS.find(h => h.at === part && !tipSeen[h.id] && !tip.done.includes(h.id) && (!h.on || h.on(P)) && (!h.soon || pitNear({ q: { s: P.q.s + P.speed * TIP.soon }, speed: P.speed })));
  function tipOpen(P) {   // (a stop's way in: its hints from here; true: a hint first, the way in's own toast after it)
    tip.on = !autoDrive; tip.done = []; tip.cur = null; tip.at = '';
    return (tip.after = !!tipDue(P, tipPart(P)));
  }
  function tipFree() { if (tip.cur) { tip.cur.e.end = 'free'; tip.cur = null; } tip.on = tip.after = false; }   // (the hand-back, the stop given up: pitFree)
  function pitTipStep(P, dt) {   // each step, after the stop's events: the hint up, then the next one due
    const c = tip.cur; if (!c && !tip.on) return;
    const T = $('toast'), part = tipPart(P);
    if (c) {   // (its time on race time while it shows; waiting for room in the column it stands still)
      const up = T.classList.contains('show') && toastTag === 'pit' && T.textContent === c.txt;
      let end = !up ? (T.classList.contains('show') ? 'other' : 'gone') : part && part !== c.at && tipDue(P, part) ? 'next' : '';   // (gone: on the toast's own clock)
      if (!end && T.classList.contains('wait')) { c.wt += dt; if (c.wt > TOAST_WAIT) end = 'wait'; }
      else if (!end) { c.vis += dt; if (c.vis >= TIP.read - 1e-9 && c.e.seen == null) { c.e.seen = +race.time.toFixed(2); tipSeen[c.id] = 1; tipSave(); } if (c.vis >= TIP.dur - 1e-9) end = 'time'; }
      if (!end) return;
      c.e.end = end; tip.cur = null; if (up) toastOff('pit');
    }
    if (part !== 'in') tip.after = false;
    if (!part) return;
    const h = tipDue(P, part), busy = T.classList.contains('show') && !(toastTag === 'pit' && tip.at !== part);   // (the stop's own toast or a hint of an earlier part: in its place)
    if (h && !busy) {
      const txt = h.txt(), e = { id: h.id, part, t: +race.time.toFixed(2), seen: null, end: '' };
      tip.done.push(h.id); tip.at = part; toast(txt, TIP.dur * 2000, 'pit'); tip.cur = { id: h.id, at: part, txt, vis: 0, wt: 0, e };   // (its end on race time; the toast's own clock later: the pause, a race left)
      tip.log.push(e); if (tip.log.length > 20) tip.log.shift();
    } else if (!h && tip.after && !T.classList.contains('show')) { tip.after = false; pitInToast(); }
  }
  function pitEvent(e) {
    if (phase !== 'racing') return;
    if (e === 'enter') {
      if (pa.st === 'merge' || rap.on) return;   // (back over the line during the countdown: nothing new; the red flag's queue into the lane: no stop)
      const P = race.player, b = race._boxD(P), stop = b != null && race.track.boxX(P.q.s, b) < 0;   // (its box ahead: a stop; running wide over the line at the way out: only the lane's limiter until back over it)
      if (stop) { showMsg(tr('BOKSI · AVTOPILOT'), 'gold', 2.4); if (!tipOpen(P)) pitInToast(); }   // (the first stops: a hint first, pitTipStep)
      else showMsg(tr('BOKSI'), 'gold', 1.4);
      Sfx.beep(660, 0.1, 0.1); Comm.say('pitIn', null, 2);
      hap(stop ? 'pitAP' : 'pitLine'); if (P.speed > Core.PIT_V) hap('pitLimit');   // (came in faster than the lane's limit: the limiter's after it)
    }
    else if (e === 'box') { hap('pitBox'); hz.pos = race.player.pos || 0; }   // (braking into the box: the places from here on, pitHap)
    else if (e === 'repair') { const P = race.player; if (P.pitBoxT == null) P.pitBoxT = race.time; pitWrenchT = 0.15; hap('pitStop'); pitFix = P.dmg > 0.01 && !(P.pitPlan && P.pitPlan.fix === 'none'); cst.f0 = P.fuel; cst.keep = Core.keepTyres(P, P.pitPlan); if (Math.random() < 0.6) Comm.say('pitWork', null, 1); }   // (what the stop does: the player's own choice, stopOpen)
    else if (e === 'done') { if (pa.st === 'lane') pa.stop = true; const P = race.player, ty = P.ty && !cst.keep ? P.ty : null, ev = P.m.ev, fu = P.fuel != null && race.fuelRate && P.fuel > cst.f0 + 1e-6, pc = fu ? Math.round(P.fuel * 100) : 0;   // (an electric car: its battery charged; the tank filled up to less than full: how far)
      const fw = !fu ? '' : pc >= 100 ? tr(ev ? 'BATERIJA POLNA' : 'POLNO') : tr(ev ? 'NAPOLNJENO DO {0} %' : 'DOLITO DO {0} %', pc);
      showMsg((ty ? tr('{0} GUME', tr(tyreName(ty))) + (pitFix ? tr(' · POPRAVLJENO') : '') : fw ? fw + (pitFix ? tr(' · POPRAVLJENO') : '') : pitFix ? tr('POPRAVLJENO!') : tr('POSTANEK OPRAVLJEN')) + (ty && fw ? ' · ' + fw : ''), 'gold', 1.8); Sfx.beep(880, 0.12, 0.12); setTimeout(() => Sfx.beep(1175, 0.18, 0.12), 130); hap(fu ? (ev ? 'goCharge' : 'goFuel') : 'go'); Comm.say(fu ? (ev ? 'batteryIn' : 'fuelIn') : 'pitOut', null, 2); }
    else if (e === 'exit') { if (hz.done) hap('rejoin');   // (back on the circuit after a stop)
      { const P = race.player, L = race.pst ? race.pst.log : [], me = L.filter(x => x.c === P).pop(), f = race.fastestStop(); if (me && me.lane != null && race.time - me.at < 120 && f === me) toast(tr('Najhitrejši postanek dirke doslej: {0} s', Lang.dec(me.lane.toFixed(1))), 2600, 'fastStop'); }   // (107: out of the lane after a stop the race's fastest so far)
      if (pa.st === 'lane' && pa.stop && !race.player.finished) { pa.st = 'merge'; pa.t = PIT_OUT; pa.n = PIT_OUT; Sfx.beep(520, 0.16, 0.14); } }   // (the countdown in the progress bar's label: pitBar)
  }
  function pitCtl(P, hold) {   // each step before the inputs: which part of the pit stop the autopilot drives (null: none)
    if (!(phase === 'racing' && !hold && !autoDrive)) { if (pa.st || P.pitAP) pitFree(P, false); return null; }   // (the race over, the police, autoDrive: silently)
    if (pa.st === 'merge') { if (pa.t > 1e-6) return 'merge'; pitFree(P, true); return null; }   // (the countdown run out: the player's inputs from this step)
    if (P.inPit) {
      if (pa.out) return null;   // (handed back on the way out: the player drives the rest of it)
      if (!pa.st) { const b = race._boxD(P), x = b != null ? race.track.boxX(P.q.s, b) : 0; pa.st = 'lane'; pa.stop = false; pa.b = b; pa.go = b != null && x < 0; pa.d0 = -x; pa.e0 = 0; pa.k = 0; P.pitApT = race.time; P.pitCfT = P.pitBoxT = null; if (pa.go) stopOpen(P); }   // (a stop ahead: the custom stop's panel; the pit stop's camera from here: Render pitCine, its times pitApT, pitCfT, pitBoxT)
      if (pa.st === 'lane' && pa.stop && !race.player.finished && pitNear(P)) { pitFree(P, true); pa.out = true; return null; }   // (~1 s before the circuit: the player's wheel and gas, the film camera back behind the car)
      return 'lane';
    }
    pa.out = false;
    if (pa.st) pitFree(P, false);   // (out of the lane without a stop, or rescued in it: at once, as before)
    return null;
  }
  // the stop done, ~1 s before the way out joins the circuit (where the car leaves the lane: Core's 'exit'): a second's run ahead at its speed
  // (at least 12 m) is past the lane's end, or in the way out where its middle has come over the pit wall's line
  function pitNear(P) {
    const T = race.track, s1 = P.q.s + Math.max(12, P.speed * 1.3), p1 = T.pitAt(s1);
    return !p1 || (p1.gap && p1.o <= p1.wall + 1);
  }
  // the red flag (Race opts flags, Core Race._redOut): while the queue has the player's car in its charge (P.fl.rq), the autopilot drives
  // it there at the queue's pace behind the car ahead (into the pit lane or onto the grid: Core's pitWant), stands in it and sets off again
  // at the restart; the brake slows it as through the pits, never into reverse. A stop of its own under way: the pit autopilot (pitCtl)
  // until the work is done. Let go by the queue (out of the lane, or off the grid at speed: Race._redStep), VOZIŠ TI! behind the safety
  // car. Stuck on the way (a wreck against a wall): back on the road, as an AI car. rap.on: driving; st, k: the bar's part and fill (pitBar)
  const rap = { on: false, st: '', k: 0, u0: 0 };
  function redCtl(P, hold) {
    const ok = phase === 'racing' && !hold && !autoDrive && !P.finished, on = ok && !!(race.fl && race.fl.red && P.fl && P.fl.rq) && !(P.inPit && (P.pitState === 'stop' || P.pitState === 'repair'));
    if (on && !rap.on) { rap.on = true; rap.st = ''; rap.k = 0; if (pa.st || P.pitAP) pitFree(P, false); hap('pitAP'); }
    else if (!on && rap.on) { rap.on = false; P.noReverse = false;
      if (ok && !(P.fl && P.fl.rq)) { showMsg(tr('VOZIŠ TI!'), 'fast', 1.4); Sfx.beep(1040, 0.42, 0.16); hap('handBack'); teamRadioGo(); } }   // (let go by the queue; a stop of its own: the pit autopilot's hand-back at its end)
    if (rap.on && (P.stuckT > 3.5 || P.wrongT > 3) && !(P.wreck && (P.wreck.dnf || P.wreck.hold > 0))) race.rescue(P);
    return rap.on;
  }
  // the flying start of a race up an open road (Race opts.flying = FLY_T): the race already under way, the cars in a line ~10 s long (Race._flyColumn),
  // the player's car FLY_T s below the start line on the autopilot; in the middle three amber lights, one going out at each whole second of race time,
  // under them LETEČI START ČEZ 3 SEKUNDE…, 2 SEKUNDI…, 1 SEKUNDO… (flyHUD); over the line (Race.flyOn off) the lights gone, VOZIŠ TI! and the player's
  // own car, no one passing until then. The commentator only counts (Three! Two! One!), then: The race has started! (no welcome before it)
  const FLY_T = 3, fly = { on: false, n: 0 }, FLY_TXT = ['LETEČI START ČEZ 1 SEKUNDO…', 'LETEČI START ČEZ 2 SEKUNDI…', 'LETEČI START ČEZ 3 SEKUNDE…'];
  function flyHUD(n) {   // n lights lit and the words for n seconds; 0: gone
    const e = $('h-fly'); e.classList.toggle('show', n > 0); if (!(n > 0)) return;
    e.querySelectorAll('i').forEach((l, k) => l.classList.toggle('on', k < n)); e.lastElementChild.textContent = tr(FLY_TXT[n - 1]);
  }
  function flyStep() {
    const n = race.flyOn ? clamp(Math.ceil(FLY_T - race.time - 1e-6), 1, FLY_T) : 0;   // (late at the line: 1 until it is over it)
    if (n > 0 && n !== fly.n) { fly.n = n; flyHUD(n); Sfx.beep(520, 0.16, 0.14); Comm.say(['flyOne', 'flyTwo', 'flyThree'][n - 1] || 'flyOne', null, 5); }
    if (!n) { fly.on = false; fly.n = 0; flyHUD(0); showMsg((race.champ ? tr('DIRKA {0}/{1} · ', race.champ.round + 1, race.champ.n) : '') + tr('VOZIŠ TI!'), 'fast', race.champ ? 1.8 : 1.4); Sfx.beep(1040, 0.42, 0.16); vibrate(40); $('touch').classList.remove('ap'); Comm.say(ownLine(track.def, 'flyGo'), null, 5); }   // (a track's own green-flag line: Hakone)
  }
  function pitFree(P, told) {   // the player's own car again (told: the countdown ran out: the bar full, gone with VOZIŠ TI!)
    if (told) { showMsg(tr('VOZIŠ TI!'), 'fast', 1.4); Sfx.beep(1040, 0.42, 0.16); hap('handBack'); pa.k = 1; $('h-pit').lastElementChild.firstElementChild.style.width = '100%'; teamRadioGo(); pitFightOpen(); pitExitOpen(); }   // (a fight for a place from here: pitFightStep; the reaction's clock for a perfect exit: pitExitStep)
    $('h-pit').classList.remove('on'); $('touch').classList.remove('ap'); toastOff('pit'); tipFree();   // (the toast of the way in or a hint, if it still waits or shows: not once the player drives)
    pa.st = null; pa.t = 0; pa.n = 0; pa.stop = false; pa.go = false; stopClose(P); if (P) P.pitApT = P.pitCfT = P.pitBoxT = null;
    if (P && P.pitAP) { P.pitAP = false; P.pitWant = false; P.noReverse = false; }   // (only what the autopilot set: a pitWant from autoDrive or a test stays)
  }
  function pitCount(dt) {   // the countdown on race time: a number at each whole second (in the progress bar's label)
    pa.t -= dt; const n = Math.ceil(pa.t - 1e-6);
    if (n > 0 && n !== pa.n) { pa.n = n; Sfx.beep(520, 0.16, 0.14); hap('tick'); }
  }
  // the pit stop's progress under the map while the autopilot drives (each step), once the stop is decided (the custom stop's panel gone:
  // POTRDI, or the car at its box): AVTOPILOT · spusti plin, Prevzem čez n s (the time to the hand-back: the way to the box, what is left of
  // the stop, the way out to ~1 s before the circuit, Race.pitETA; counted down at least as fast as the clock, at most three times as fast
  // when the estimate drops) and one bar from there (0) to the hand-back (1), never back; Prevzameš čez 3, 2, 1 from 95 % (a countdown past
  // the way out, 'merge'). Only a stop: not over the line at the way out alone
  const PB_M = 0.95;
  // the driving buttons (ZAVORA, PLIN, the arrows, the wheel) on a stop: faded out over PB_BTN.out s from the takeover (the autopilot drives),
  // back in from ~2 s to ~0.5 s before the hand-back (VOZIŠ TI!; by the estimate of the time to it, cst.he, which runs ~0.2 s long on the
  // way out: PB_BTN.in0 to PB_BTN.in1 of it; never back down once coming in), the pause button as ever. Only their opacity (#touch's --apv),
  // on race time: still in a pause
  const PB_BTN = { out: 1, in0: 2.2, in1: 0.75 }, PB_BOX = 11;   // (PB_BOX: m before its box, the car braking into it, ~1.3 s before it stands)
  function pitBtnVis(P) {
    if (!(pa.st === 'lane' && pa.go)) { pa.bi = 0; return 1; }
    const o = P.pitApT != null ? clamp(1 - (race.time - P.pitApT) / PB_BTN.out, 0, 1) : 0;
    if (cst.ok && cst.h0 > 0) pa.bi = Math.max(pa.bi, clamp((PB_BTN.in0 - cst.he) / (PB_BTN.in0 - PB_BTN.in1), 0, 1));
    return Math.max(o, pa.bi);
  }
  function pitBar(P) {
    const el = $('h-pit'), Rd = rap.on && race.fl && race.fl.red; let k = -1, lbl = '', ttl = tr('AVTOPILOT · spusti plin');
    if (Rd) {   // (the red flag: the way to the queue, then the queue filling up, the hold's seconds to the restart, the restart; its bar from 0 in each part)
      const f = P.fl, L = race.track.len, inQ = Rd.st === 'in' && (rap.st === 'q' || (f.rh && P.speed < 0.6)), part = Rd.st === 'in' ? (inQ ? 'q' : 'in') : Rd.st;   // (once standing in it: the queue's count from then on)
      if (part !== rap.st) { rap.st = part; rap.k = 0; rap.u0 = 0; }
      ttl = tr('AVTOPILOT · RDEČA ZASTAVA');
      if (part === 'in') { const u = Math.max(0, f.rT != null ? f.rT - P.dist : (((Rd.H - P.q.s) % L) + L) % L); rap.u0 = Math.max(rap.u0, u, 1); k = 1 - u / rap.u0; lbl = tr(Rd.pit ? 'Do boksov: {0} km' : 'Do štarta: {0} km', kmTxt(u, 1)); }   // (the m to its place in the queue: to the head until it is set)
      else if (part === 'q') { const n = Rd.left, m = Math.max(0, n - Rd.wait); k = n > 0 ? m / n : 0; lbl = tr('V vrsti: {0}/{1}', m, n); }
      else if (Rd.st === 'hold') { k = clamp(Rd.t / Core.RED.hold, 0, 1); lbl = tr('Ponovni štart čez {0} s', Math.max(1, Math.ceil(Core.RED.hold - Rd.t - 1e-6))); }
      else { k = 1; lbl = tr('Za varnostnim avtom'); }
      k = rap.k = Math.max(rap.k, k);
    }
    else if (pa.st === 'lane' && pa.go && pa.b != null) {
      if (P.pitBoxT == null && !P.pitDone && P.pitState && race.track.boxX(P.q.s, pa.b) > -PB_BOX) P.pitBoxT = race.time;   // (the car brakes into its box: the pit stop's camera to its side unless POTRDI did it, Render pitCine)
      if (cst.on) stopStep(P);
      if (cst.ok) {
        if (--cst.n <= 0) { cst.n = 12; const e = race.pitETA(P); if (e) cst.he = e.box + (P.pitDone ? 0 : P.pitState === 'repair' ? Math.max(0, P.pitDur - P.pitT) : Core.stopDur(P, race, P.pitPlan)) + e.out; } else cst.he -= STEP;
        if (!(cst.h0 > 0)) cst.h0 = cst.h = Math.max(0.5, cst.he);
        cst.h = Math.max(0, clamp(cst.he, cst.h - 3 * STEP, cst.h - STEP));
        k = clamp(1 - cst.h / cst.h0, 0, 0.995); lbl = tr('Prevzem čez {0} s', Lang.dec(cst.h.toFixed(1)));
      }
    } else if (pa.st === 'merge') { k = PB_M + (1 - PB_M) * clamp(1 - pa.t / PIT_OUT, 0, 1); lbl = tr('Prevzameš čez {0}', pa.n || 1); }
    const tch = $('touch'), ap = k >= 0 || cst.on || fly.on; if (tch.classList.contains('ap') !== ap) tch.classList.toggle('ap', ap);   // (#touch.ap: no tilt meter while the autopilot steers, css; on a flying start's run to the line too, flyStep)
    { const v = pitBtnVis(P); if (v !== pa.bv) { pa.bv = v; if (v >= 1) tch.style.removeProperty('--apv'); else tch.style.setProperty('--apv', v.toFixed(3)); } }   // (the driving buttons: css #touch .tb, #c-wheel)
    if (k < 0) { if (el.classList.contains('on')) el.classList.remove('on'); if (el.classList.contains('red')) el.classList.remove('red'); return; }
    if (!Rd) pa.k = Math.max(pa.k, k);
    const w = ((Rd ? k : pa.k) * 100).toFixed(1) + '%', bar = el.lastElementChild.firstElementChild;
    if (el.classList.contains('red') !== !!Rd) el.classList.toggle('red', !!Rd);   // (css: the red edge, no wrench)
    if (el.firstElementChild.textContent !== ttl) el.firstElementChild.textContent = ttl;
    if (el.children[1].textContent !== lbl) el.children[1].textContent = lbl;
    if (bar.style.width !== w) bar.style.width = w;
    if (!el.classList.contains('on')) el.classList.add('on');
  }

  /* ---------------- the custom stop (POSTANEK PO MERI): from the way in (the autopilot takes over, pitCtl) until the car stands at its box, a
     panel with what the crew does there (upright a sheet at the bottom, over the steering and the pedals the autopilot does not need; on
     its side at the right under the column, hudCol stopping the column above it): the tyres (a race with tyres: a compound or the rain
     tyres, or none), the fuel (a race with fuel: the tank up to 100, 50 or 25 %, nothing when it holds more; an electric car its battery),
     the repairs (a damaged car: all, only what is needed, none: Core.stopJobs), each choice's seconds and the stop's (Core.stopDur: the
     jobs at once), and POTRDI; above the tyres the weather forecast in a changing weather (fcText; on the radio too, fcRadio). Its bar
     the time left to choose (Race.pitETA: to the box). POTRDI: the choice is the car's plan (Core c.pitPlan); not chosen when the car
     stands at its box: the defaults (stopDef), whatever was tapped meanwhile. Then the bar under the map (pitBar) counts down to the
     hand-back. Touch, mouse, the keys (up and down the rows, left and right or 1-5 in a row, Enter) and the
     pad (the d-pad, A). The pit stop's camera (Render pitCine) pulls back while the panel shows and swings to the car's side on POTRDI.
     cst.rows: the rows shown; sel: the choice, def: the defaults, plan: what the stop was given; tl: the seconds to the box shown, of tl0;
     te / he: the estimates (every 12 steps), h: the seconds to the hand-back shown, of h0; foc: the row the keys work on (kb: keys used);
     f0, keep: the fuel before the stop, the tyres left on (the done message); fc: the forecast at the way in (Race.forecast) ---------------- */
  const cst = { on: false, ok: false, rows: [], sel: null, def: null, plan: null, tl: 0, tl0: 0, te: 0, he: 0, h: 0, h0: 0, n: 0, foc: 0, kb: false, f0: 0, keep: false, fc: null };
  const SP_TY = [['S', 'Mehke'], ['M', 'Srednje'], ['H', 'Trde'], ['W', 'Dežne'], ['keep', 'Ne menjaj']], SP_TY0 = [['D', 'Suhe'], ['W', 'Dežne'], ['keep', 'Ne menjaj']];   // (SP_TY0: a race without compounds)
  const SP_FUEL = [1, 0.5, 0.25], SP_FIX = [['all', 'Vse'], ['need', 'Nujno'], ['none', 'Brez']], SP_TC = { S: '#e03027', M: '#f2c616', H: '#eeeeee', W: '#4fa8ff', D: '#a3a8b1' };
  // the defaults: the rain tyres on a wet racing line, else the slicks picked for the next stop (the tyre button, Gume v boksih) or the soft
  // ones; the tank full; all repairs
  const dfCmp = (P) => Core.TYRE_CMP[P.pitCmp] ? P.pitCmp : 'S';   // (the slicks the stop's panel and the engineer's call start from: the one chosen for the next stop, else the soft; also in a strategy race (Core STRAT): the panel shows what each costs)
  const stopDef = (P) => ({ ty: race.wst && Core.tyreFor(race.wst.line) === 'wet' ? 'W' : !(P.ty && P.ty.c) ? 'D' : dfCmp(P), fuel: 1, fix: 'all' });
  const stopOpts = (r) => r === 'ty' ? (race.player.ty && race.player.ty.c ? SP_TY : SP_TY0).map(o => o[0]) : r === 'fuel' ? SP_FUEL : SP_FIX.map(o => o[0]);
  function stopOpen(P) {
    const el = $('h-stop'), lost = Object.keys(P.lost || {}).length, rows = [];
    if (P.ty) rows.push('ty');
    if (P.fuel != null && race.fuelRate) rows.push('fuel');
    if (dmgOn() && (P.dmg > 0.005 || lost)) rows.push('fix');
    Object.assign(cst, { rows, def: stopDef(P), plan: null, foc: 0, kb: false, ok: false, n: 0, h0: 0, keep: false, f0: P.fuel || 0, fc: race.forecast(P) }); cst.sel = Object.assign({}, cst.def);
    P.pitPlan = rows.length ? Object.assign({}, cst.def) : null;   // (Core's until POTRDI: the defaults)
    fcRadio(cst.fc);   // (a changing weather: the engineer's forecast on the radio)
    if (!rows.length) { stopDecide(P, false); return; }   // (nothing to choose: as ever, the bar to the hand-back from the way in)
    const row = (r, lbl, items) => `<div class="sp-row" data-r="${r}"><div class="sp-lbl"><b>${tr(lbl)}</b><span></span></div><div class="sp-seg" style="--n:${items.length}">${items.join('')}</div></div>`;
    const btn = (v, inner, cls) => `<button type="button" tabindex="-1" data-v="${v}"${cls ? ` class="${cls}"` : ''}>${inner}</button>`;
    let h = `<div class="sp-head"><b>${tr('POSTANEK PO MERI')}</b><span>${tr('avtopilot pelje')}</span><em></em><i class="sp-tb"><i></i></i></div>`;
    if (cst.fc && rows.includes('ty')) h += `<div class="sp-fc" data-k="${cst.fc.k}"><i></i><span>${fcText(cst.fc)}</span></div>`;   // (the forecast: a line above the tyres)
    if (rows.includes('ty')) h += row('ty', 'Gume', (P.ty.c ? SP_TY : SP_TY0).map(([v, n]) => btn(v, (v === 'keep' ? '<i class="sp-x"></i>' : `<i class="sp-ty" style="--tc:${SP_TC[v]}">${v === 'D' ? '' : v}</i>`) + `<span>${tr(n)}</span>`, v === 'keep' ? 'nx' : '')));
    if (rows.includes('fuel')) h += row('fuel', P.m.ev ? 'Baterija' : 'Gorivo', SP_FUEL.map(f => btn(f, `<b>${Math.round(f * 100)}\u00a0%</b><small></small>`)));
    if (rows.includes('fix')) h += row('fix', 'Popravilo', SP_FIX.map(([v, n]) => btn(v, `<b>${tr(n)}</b><small></small>`, v === 'none' ? 'warn' : '')));
    h += `<div class="sp-foot"><div class="sp-tot"><small>${tr('Postanek')}</small><b></b><span>${tr('★ privzeto · delajo hkrati')}</span></div><button type="button" tabindex="-1" class="sp-ok">${tr('POTRDI')}</button></div>`;
    el.innerHTML = h; el.classList.add('on'); el.setAttribute('aria-hidden', 'false'); cst.on = true;
    const e = race.pitETA(P); cst.te = cst.tl = cst.tl0 = Math.max(0.5, e ? e.box : 8);
    stopDraw(P); stopBar();
  }
  function stopDraw(P) {   // the choice, the defaults' stars, each button's seconds (or what stays: the fuel in the tank, the damage), each row's and the stop's
    const el = $('h-stop'), sel = cst.sel, sec = (x) => (x > 0.005 ? Lang.dec(x.toFixed(1)) : '0') + '\u00a0s';
    for (const R of el.querySelectorAll('.sp-row')) {
      const r = R.dataset.r; R.classList.toggle('foc', cst.kb && cst.rows[cst.foc] === r);
      for (const b of R.querySelectorAll('button')) {
        const v = r === 'fuel' ? +b.dataset.v : b.dataset.v, sm = b.querySelector('small'); b.classList.toggle('sel', v === sel[r]); b.classList.toggle('def', v === cst.def[r]);
        if (!sm) continue; const J = Core.stopJobs(P, race, Object.assign({}, sel, { [r]: v }));
        sm.textContent = r === 'fuel' ? (J.fuel ? sec(J.fuel) : tr('ostane {0} %', Math.round(P.fuel * 100))) : v === 'none' ? tr('ostane {0} %', Math.round(P.dmg * 100)) : sec(J.fix);
      }
      const J = Core.stopJobs(P, race, sel); R.querySelector('.sp-lbl span').textContent = sec(r === 'ty' ? J.ty : r === 'fuel' ? J.fuel : J.fix);
    }
    el.querySelector('.sp-tot b').textContent = sec(Core.stopDur(P, race, sel));
    const Jr = Core.stopJobs(P, race, sel).rain; el.querySelector('.sp-tot span').textContent = tr('★ privzeto · delajo hkrati') + (Jr ? ' · ' + tr('dež +{0}', sec(Jr)) : '');   // (in the rain the crew is slower: Core RAIN_STOP)
  }
  function stopBar() {   // the panel's bar and seconds: the time left to choose
    const el = $('h-stop'), w = (clamp(cst.tl / cst.tl0, 0, 1) * 100).toFixed(1) + '%', b = el.querySelector('.sp-tb i'), t = Math.ceil(cst.tl - 1e-6) + '\u00a0s', em = el.querySelector('.sp-head em');
    if (b && b.style.width !== w) b.style.width = w; if (em && em.textContent !== t) em.textContent = t;
  }
  function stopStep(P) {   // each step while the panel shows: the time to the box; the car at its box: the defaults (Core has them already)
    if (P.pitState === 'repair' || P.pitDone) { stopDecide(P, false); return; }
    P.pitPlan = stopDef(P);   // (the defaults as they are now: the rain may come)
    if (--cst.n <= 0) { cst.n = 12; const e = race.pitETA(P); if (e) cst.te = e.box; } else cst.te -= STEP;
    cst.tl = Math.max(0, clamp(cst.te, cst.tl - 3 * STEP, cst.tl - STEP)); stopBar();
  }
  function stopPick(r, v) { if (!cst.on || !cst.rows.includes(r)) return; cst.sel[r] = v; Sfx.click(); stopDraw(race.player); }
  function stopOk() { if (!cst.on) return; Sfx.click(); vibrate(20); stopDecide(race.player, true); }
  function stopDecide(P, ok) {   // POTRDI (ok: the choice) or the car at its box (the defaults): the panel gone, the bar to the hand-back (pitBar)
    if (ok) { P.pitPlan = Object.assign({}, cst.sel); P.pitCfT = race.time; }   // (POTRDI: the pit stop's camera swings to the car's side, Render pitCine; else it does at the box)
    cst.plan = P.pitPlan ? Object.assign({}, P.pitPlan) : null; cst.on = false; cst.ok = true; cst.n = 0; cst.h0 = 0; pa.k = 0;
    const el = $('h-stop'); el.classList.remove('on'); el.setAttribute('aria-hidden', 'true');
  }
  function stopClose(P) { if (cst.on || cst.ok) { cst.on = cst.ok = false; const el = $('h-stop'); el.classList.remove('on'); el.setAttribute('aria-hidden', 'true'); } if (P && P.pitPlan) P.pitPlan = null; }   // (pitFree: out of the lane, rescued, the race over)
  // the keys and the pad on the panel: up and down a row (round), left and right in it, a choice by its number, Enter / A: POTRDI
  function stopNav(k, n) {
    if (!cst.on || screen !== 'none' || paused || replay) return false;
    if (k === 'ok') { stopOk(); return true; }
    const R = cst.rows, r = R[cst.foc], O = stopOpts(r);
    if (k === 'up' || k === 'down') cst.foc = (cst.foc + (k === 'up' ? R.length - 1 : 1)) % R.length;
    else if (k === 'left' || k === 'right') cst.sel[r] = O[clamp(O.indexOf(cst.sel[r]) + (k === 'left' ? -1 : 1), 0, O.length - 1)];
    else if (k === 'n' && n < O.length) cst.sel[r] = O[n];
    else return false;
    cst.kb = true; Sfx.click(); stopDraw(race.player); return true;   // (kb: the row they work on shown)
  }
  function stopKey(e) {
    if (!cst.on || e.repeat || (e.target && /^(INPUT|TEXTAREA)$/.test(e.target.tagName))) return;
    const c = e.code, M = Input.keyMap, m = /^(?:Digit|Numpad)([1-5])$/.exec(c);
    const k = c === 'Enter' || c === 'NumpadEnter' ? 'ok' : c === 'ArrowUp' ? 'up' : c === 'ArrowDown' ? 'down' : c === 'ArrowLeft' || M.left.includes(c) ? 'left' : c === 'ArrowRight' || M.right.includes(c) ? 'right' : m ? 'n' : '';
    if (k && stopNav(k, m ? +m[1] - 1 : 0)) e.preventDefault();
  }
  // the pit stop's vibrations (Core.HAPTIC, each its own; Input.buzz plays them one after another on the race's clock). pitEvent's: over the
  // pit wall's line (the autopilot's, or running wide alone; the limiter after either when the car came in faster than the lane's limit),
  // braking into the box, the stop, the release (a full tank, a charged battery: their own), back on the circuit after the stop; pitFree's
  // VOZIŠ TI!; pitCount's seconds. Here, each step: the crew's work as it is drawn (Render.crew, as Sfx hears it: each end of the car up on
  // its jack past 3 cm and let down again; the guns on the nuts, the first time undoing them, the second doing them up, and a rattle every
  // 0.35 s while they stay on them on a long stop; with no crew of the player's drawn: at crewLogic's moments, Core.CREW_U), the new wheels
  // pushed home (Core.REPAIR.wheel), a rival through the lane past the box while the car stands in it, the places lost from braking into
  // the box till back on the circuit. Only in the race (not the cool-down lap; the replay and the title demo run no race steps)
  const hz = { race: null, st: null, gw: 0, gn: 0, rT: 0, jk: [0, 0], top: [0, 0], whl: false, done: false, pos: 0, posT: -9, side: new Map() };
  function pitHap(P, dt) {
    if (hz.race !== race) { Object.assign(hz, { race, st: null, gw: 0, gn: 0, whl: false, done: false, pos: 0, posT: -9 }); hz.jk.fill(0); hz.top.fill(0); hz.side.clear(); }
    const st = P.pitState || null, work = st === 'repair', u = Core.repairU(P), CU = Core.CREW_U, on = phase === 'racing' && !P.finished;
    const bz = (k) => { if (on && !(Core.HAPTIC[k].min > P.pitDur)) hap(k); };   // (min: not on a short stop)
    if (work && hz.st !== 'repair') { hz.gn = 0; hz.whl = false; }   // (a stop begins)
    const C = Render.crew, R = C && C.P === P && C.dim ? C : null;
    if (work && !hz.whl && u >= Core.REPAIR.wheel) { hz.whl = true; bz('wheelsOn'); }
    // the guns (gunW: a bit for each wheel's gun on its nut): on the nuts, the first time off, the second on; the rattle while they stay there
    const gw = R ? (R.mode === 'work' ? R.gunW | 0 : 0) : work && CU.nut.some(w => u > w[0] && u < w[1]) ? 15 : 0;
    if (gw && !hz.gw) { bz(hz.gn++ % 2 ? 'gunOn' : 'gunOff'); hz.rT = 0.45; }
    else if (gw && (hz.rT -= dt) <= 0) { hz.rT = 0.35; bz('rattle'); }
    hz.gw = gw;
    // the jacks (0 the front, 1 the rear): up past 3 cm; down once it falls back from the top it reached; ready again once it is down
    for (let j = 0; j < 2; j++) {
      const l = R ? (R.mode === 'work' ? (j ? R.liftR : R.liftF) || 0 : 0) : work && u > CU.jack[j] && u < CU.drop[j] ? 1 : 0;
      if (hz.jk[j] === 0 && l > 0.03) { hz.jk[j] = 1; hz.top[j] = l; bz(j ? 'jackR' : 'jackF'); }
      else if (hz.jk[j] === 1) { hz.top[j] = Math.max(hz.top[j], l); if (l < hz.top[j] * 0.7) { hz.jk[j] = 2; if (work || st === 'done') bz(j ? 'dropR' : 'dropF'); } }   // (not a car taken off the jacks by a rescue)
      else if (hz.jk[j] === 2 && l < 0.015) hz.jk[j] = 0;
    }
    // a rival through the lane past the box (from behind to ahead of the car, along the track)
    if (work) { const L = race.track.len;
      for (const c of race.cars) { if (c === P || !c.inPit || !c.q) continue; let d = c.q.s - P.q.s; d = ((d % L) + L) % L; if (d > L / 2) d -= L;
        const d0 = hz.side.get(c); hz.side.set(c, d); if (d0 != null && d0 < 0 && d >= 0 && d < 12) bz('rivalPass'); } }
    else if (hz.side.size) hz.side.clear();
    if (st === 'done') hz.done = true;
    if (!P.inPit) { hz.done = false; hz.pos = 0; }   // (out of the lane: pitEvent's 'exit' has had it)
    if (hz.pos && P.pos > hz.pos) { hz.pos = P.pos; if (race.time - hz.posT > 0.8) { bz('lostPlace'); hz.posT = race.time; } }   // (a new worst place since braking into the box, pitEvent's 'box'; a pack passing at once: one)
    hz.st = st;
  }

  /* ---------------- HUD ---------------- */
  const mm = { cv: null, ctx: null, img: null, w: 0, h: 0, sc: 1, ox: 0, oz: 0, dpr: 1 };
  function buildMinimap() {
    const cv = $('minimap'); const r = cv.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(40, Math.round(r.width * dpr)), h = Math.max(30, Math.round(r.height * dpr));
    if (w === mm.w && h === mm.h && mm.img) return;
    cv.width = w; cv.height = h; mm.cv = cv; mm.ctx = cv.getContext('2d'); mm.w = w; mm.h = h; mm.dpr = dpr;
    mm.open = !!track.open; if (mm.open) { buildMinimapOpen(dpr); return; }
    let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9;
    for (let i = 0; i < track.N; i++) { minX = Math.min(minX, track.px[i]); maxX = Math.max(maxX, track.px[i]); minZ = Math.min(minZ, track.pz[i]); maxZ = Math.max(maxZ, track.pz[i]); }
    const pad = 9 * dpr;
    mm.sc = Math.min((w - pad * 2) / (maxX - minX), (h - pad * 2) / (maxZ - minZ));
    mm.ox = (w - (maxX - minX) * mm.sc) / 2 - minX * mm.sc; mm.oz = (h - (maxZ - minZ) * mm.sc) / 2 - minZ * mm.sc;
    const img = document.createElement('canvas'); img.width = w; img.height = h;
    const g = img.getContext('2d');
    const path = () => { g.beginPath(); for (let i = 0; i <= track.N; i++) { const k = i % track.N; const x = track.px[k] * mm.sc + mm.ox, y = track.pz[k] * mm.sc + mm.oz; if (i) g.lineTo(x, y); else g.moveTo(x, y); } g.closePath(); };
    g.lineJoin = 'round'; g.lineCap = 'round';
    path(); g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 7 * dpr; g.stroke();
    path(); g.strokeStyle = '#ffffff'; g.lineWidth = 3.4 * dpr; g.stroke();
    overpass(g, track, (i) => [track.px[i] * mm.sc + mm.ox, track.pz[i] * mm.sc + mm.oz], mm.sc, 7 * dpr, 3.4 * dpr, 'rgba(0,0,0,.8)');
    if (track.def.pit) { const Pd = track.def.pit; g.beginPath(); let first = true;   // pit lane
      for (let d = Pd[1]; d <= Pd[2]; d += 4) { const s0 = track.startS + d, p = track.pitAt(s0); if (!p) continue; const i = track.idx(s0), x = (track.px[i] + track.nx[i] * p.o * p.sd) * mm.sc + mm.ox, y = (track.pz[i] + track.nz[i] * p.o * p.sd) * mm.sc + mm.oz; if (first) { g.moveTo(x, y); first = false; } else g.lineTo(x, y); }
      g.strokeStyle = 'rgba(0,0,0,.45)'; g.lineWidth = 3.2 * dpr; g.stroke(); g.strokeStyle = 'rgba(255,255,255,.75)'; g.lineWidth = 1.5 * dpr; g.stroke(); }
    // start line
    const si = track.startIdx; const sx = track.px[si] * mm.sc + mm.ox, sy = track.pz[si] * mm.sc + mm.oz;
    g.strokeStyle = '#e63b2e'; g.lineWidth = 2.5 * dpr; g.beginPath();
    g.moveTo(sx - track.nx[si] * 5 * dpr, sy - track.nz[si] * 5 * dpr); g.lineTo(sx + track.nx[si] * 5 * dpr, sy + track.nz[si] * 5 * dpr); g.stroke();
    mm.img = img;
  }
  // open road (hill climb, ~4 km tall): the whole course at a fixed ~3.2 m/px, drawn scrolled so the player stays centred (north up)
  const MM_MPP = 3.2;
  function buildMinimapOpen(dpr) {
    let minX = 1e9, maxX = -1e9, minZ = 1e9, maxZ = -1e9;
    for (let i = 0; i < track.N; i++) { minX = Math.min(minX, track.px[i]); maxX = Math.max(maxX, track.px[i]); minZ = Math.min(minZ, track.pz[i]); maxZ = Math.max(maxZ, track.pz[i]); }
    const sc = dpr / MM_MPP, pad = 12 * dpr;
    mm.sc = sc; mm.ox = pad - minX * sc; mm.oz = pad - minZ * sc;
    const img = document.createElement('canvas'); img.width = Math.ceil((maxX - minX) * sc + pad * 2); img.height = Math.ceil((maxZ - minZ) * sc + pad * 2);
    const g = img.getContext('2d'), X = (i) => track.px[i] * sc + mm.ox, Y = (i) => track.pz[i] * sc + mm.oz;
    const path = () => { g.beginPath(); g.moveTo(X(0), Y(0)); for (let i = 1; i < track.N; i++) g.lineTo(X(i), Y(i)); };
    g.lineJoin = 'round'; g.lineCap = 'round';
    if (track.stubs) {   // the side roads: thin grey lines to their ends (under the road)
      g.beginPath(); for (const S of track.stubs) { g.moveTo(S.x[0] * sc + mm.ox, S.z[0] * sc + mm.oz); for (let j = 1; j < S.n && j * 2 <= S.L; j++) g.lineTo(S.x[j] * sc + mm.ox, S.z[j] * sc + mm.oz); }
      g.strokeStyle = 'rgba(0,0,0,.4)'; g.lineWidth = 3.2 * dpr; g.stroke(); g.strokeStyle = 'rgba(190,194,200,.85)'; g.lineWidth = 1.4 * dpr; g.stroke();
    }
    path(); g.strokeStyle = 'rgba(0,0,0,.55)'; g.lineWidth = 7 * dpr; g.stroke();
    path(); g.strokeStyle = '#ffffff'; g.lineWidth = 3.4 * dpr; g.stroke();
    const tick = (i, col, len) => { g.strokeStyle = col; g.beginPath(); g.moveTo(X(i) - track.nx[i] * len, Y(i) - track.nz[i] * len); g.lineTo(X(i) + track.nx[i] * len, Y(i) + track.nz[i] * len); g.stroke(); };
    g.lineWidth = 2.5 * dpr; tick(track.startIdx, '#e63b2e', 6 * dpr);
    g.font = '700 italic ' + Math.round(9 * dpr) + 'px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    track.cpS.forEach((s, k) => { const i = track.idx(s); g.lineWidth = 3 * dpr; tick(i, '#ffc629', 7 * dpr);
      const lx = X(i) + track.nx[i] * 14 * dpr, ly = Y(i) + track.nz[i] * 14 * dpr; g.lineWidth = 3 * dpr; g.strokeStyle = 'rgba(0,0,0,.8)'; g.strokeText(String(k + 1), lx, ly); g.fillStyle = '#ffc629'; g.fillText(String(k + 1), lx, ly); });
    const G = race && race.pol && race.pol.goal; mm.pol = !!(race && race.pol);
    if (G) { const x = G.x * sc + mm.ox, y = G.z * sc + mm.oz, r = 5 * dpr;   // the run from the police: the building at the top (a house) instead of the finish
      g.beginPath(); g.moveTo(x - r, y + r); g.lineTo(x - r, y - r * 0.15); g.lineTo(x, y - r * 1.1); g.lineTo(x + r, y - r * 0.15); g.lineTo(x + r, y + r); g.closePath();
      g.fillStyle = '#2f6fe0'; g.fill(); g.strokeStyle = '#fff'; g.lineWidth = 1.5 * dpr; g.stroke(); }
    else chequer(g, X(track.finishIdx), Y(track.finishIdx), 5 * dpr);
    mm.img = img;
  }
  function drawMinimapOpen(g, d) {
    const P = race.player, w = mm.w, h = mm.h, sc = mm.sc;
    const cx = w * 0.5, cy = h * 0.56, tx = Math.round(cx - (P.x * sc + mm.ox)), ty = Math.round(cy - (P.z * sc + mm.oz));
    g.clearRect(0, 0, w, h); g.drawImage(mm.img, tx, ty);
    // the road already climbed, in yellow
    const pi = Math.max(track.startIdx, track.idx(P.q ? P.q.s : track.startS));
    if (pi > track.startIdx) {
      g.save(); g.translate(tx, ty); g.beginPath();
      // (only what is on the little map: the whole climb was thousands of points in every frame, ever more of them)
      const m = 24 * d, xa = -tx - m, xb = w - tx + m, ya = -ty - m, yb = h - ty + m; let on = false, x0 = 0, y0 = 0, i0 = 0;
      for (let i = track.startIdx; i <= pi; i++) { const x = track.px[i] * sc + mm.ox, y = track.pz[i] * sc + mm.oz, c = x > xa && x < xb && y > ya && y < yb;
        if (c) { if (!on) g.moveTo(i0 ? x0 : x, i0 ? y0 : y); g.lineTo(x, y); } else if (on) g.lineTo(x, y);
        on = c; x0 = x; y0 = y; i0 = 1; }
      g.lineJoin = 'round'; g.lineCap = 'round'; g.strokeStyle = '#ffc629'; g.lineWidth = 2.4 * d; g.stroke(); g.restore();
    }
    // a race up the road: the rivals around (the map moves with the player)
    for (const c of race.cars) { if (c === P) continue;
      const x = c.x * sc + mm.ox + tx, y = c.z * sc + mm.oz + ty; if (x < -4 || y < -4 || x > w + 4 || y > h + 4) continue;
      g.fillStyle = hexCss(c.color); g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 1 * d; g.beginPath(); g.arc(x, y, 2.6 * d, 0, 6.2832); g.fill(); g.stroke(); }
    if (race.pol) {   // the run from the police: the patrol cars (blue and red in the chase, grey searching; the ones waiting unseen not shown), the helicopter, strips and roadblocks ahead, logs on the road
      const pol = race.pol, bl = (performance.now() / 260 | 0) % 2, X = (x) => x * sc + mm.ox + tx, Y = (z) => z * sc + mm.oz + ty, inb = (x, y) => x > -6 && y > -6 && x < w + 6 && y < h + 6;
      g.strokeStyle = '#ff3b3b'; g.lineWidth = 2 * d;
      for (const sp of pol.spikes) if (sp.on) { const i = track.idx(sp.s), x = X(track.px[i]), y = Y(track.pz[i]); if (inb(x, y)) { g.beginPath(); g.moveTo(x - track.nx[i] * 5 * d, y - track.nz[i] * 5 * d); g.lineTo(x + track.nx[i] * 5 * d, y + track.nz[i] * 5 * d); g.stroke(); } }
      for (const b of pol.blocks) if (!b.passed) { const i = track.idx(b.s), x = X(track.px[i]), y = Y(track.pz[i]), r2 = 3.6 * d; if (inb(x, y)) { g.beginPath(); g.moveTo(x - r2, y - r2); g.lineTo(x + r2, y + r2); g.moveTo(x + r2, y - r2); g.lineTo(x - r2, y + r2); g.stroke(); } }
      g.fillStyle = '#9a6b3c'; for (const L of pol.traps) if (L.st === 1) for (const q of L.logs) { const x = X(q.x), y = Y(q.z); if (inb(x, y)) g.fillRect(x - 1.2 * d, y - 1.2 * d, 2.4 * d, 2.4 * d); }
      for (const c of pol.cars) { const m = c.pol.mode; if (m === 'wait' || m === 'civil') continue; const x = X(c.x), y = Y(c.z); if (!inb(x, y)) continue;
        g.fillStyle = m === 'chase' ? (bl ^ (c.id & 1) ? '#3a78ff' : '#ff3b3b') : m === 'search' ? '#9aa3b5' : m === 'park' ? '#3a78ff' : '#5a5f68';
        g.strokeStyle = 'rgba(0,0,0,.75)'; g.lineWidth = 1 * d; g.beginPath(); g.arc(x, y, (c.pol.kind === 'moto' ? 1.9 : c.pol.kind === 'van' ? 3 : 2.6) * d, 0, 6.2832); g.fill(); g.stroke(); }
      const H = pol.heli; if (H) { const x = X(H.x), y = Y(H.z), a = performance.now() / 90, r2 = 4.2 * d; if (inb(x, y)) { g.strokeStyle = '#ffffff'; g.lineWidth = 1.4 * d; g.beginPath(); g.arc(x, y, r2, 0, 6.2832); g.moveTo(x + Math.cos(a) * r2, y + Math.sin(a) * r2); g.lineTo(x - Math.cos(a) * r2, y - Math.sin(a) * r2); g.stroke(); } }
    }
    // player: arrow in the driving direction
    const ch = Math.cos(P.h), sh = Math.sin(P.h), r = 5.5 * d;
    g.fillStyle = '#ffd23f'; g.strokeStyle = '#111'; g.lineWidth = 1.5 * d; g.beginPath();
    g.moveTo(cx + ch * r * 1.3, cy + sh * r * 1.3); g.lineTo(cx - ch * r * 0.8 - sh * r * 0.8, cy - sh * r * 0.8 + ch * r * 0.8); g.lineTo(cx - ch * r * 0.8 + sh * r * 0.8, cy - sh * r * 0.8 - ch * r * 0.8); g.closePath(); g.fill(); g.stroke();
    // course overview: a slim bar on the right edge, start at the bottom, CP ticks, the player
    const bx = w - 6 * d, y0 = h - 7 * d, y1 = 7 * d, LR = polLen(), f = clamp((P.finished && !P.busted ? LR : P.dist) / LR, 0, 1);   // (the run from the police: to the building at the top; caught: where they stopped the player)
    g.fillStyle = 'rgba(0,0,0,.55)'; g.fillRect(bx - 2.5 * d, y1 - 1 * d, 5 * d, y0 - y1 + 2 * d);
    g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(bx - 1 * d, y1, 2 * d, y0 - y1);
    g.fillStyle = '#ffc629'; g.fillRect(bx - 1 * d, y0 - (y0 - y1) * f, 2 * d, (y0 - y1) * f);
    for (const cd of track.cpDist) { const y = y0 - (y0 - y1) * cd / LR; g.fillRect(bx - 3 * d, y - 0.75 * d, 6 * d, 1.5 * d); }
    for (const c of race.cars) if (c !== P) { const y = y0 - (y0 - y1) * clamp((c.finished ? LR : c.dist) / LR, 0, 1); g.fillStyle = hexCss(c.color); g.fillRect(bx - 3 * d, y - 1 * d, 6 * d, 2 * d); }   // (the rivals on the bar)
    g.fillStyle = '#ffd23f'; g.strokeStyle = '#111'; g.lineWidth = 1 * d; g.beginPath(); g.arc(bx, y0 - (y0 - y1) * f, 2.8 * d, 0, 6.2832); g.fill(); g.stroke();
  }
  function drawMinimap() {
    if (!mm.img) buildMinimap();
    const g = mm.ctx, d = mm.dpr; if (!g) return;
    if (mm.open) { drawMinimapOpen(g, d); return; }
    g.clearRect(0, 0, mm.w, mm.h); g.drawImage(mm.img, 0, 0);
    const P = race.player;
    for (const c of race.cars) {
      if (c === P) continue;
      const x = c.x * mm.sc + mm.ox, y = c.z * mm.sc + mm.oz;
      g.fillStyle = hexCss(c.color); g.strokeStyle = 'rgba(0,0,0,.7)'; g.lineWidth = 1 * d;
      g.beginPath(); g.arc(x, y, 2.6 * d, 0, 6.2832); g.fill(); g.stroke();
    }
    if (race.fl) {   // flags: a yellow zone (the stopped car: a yellow ring), the safety car (an orange square), the red flag's pile-up (a red ring, until the restart)
      const Rd = race.fl.red; if (Rd && Rd.st !== 'go' && Rd.x != null) { const x = Rd.x * mm.sc + mm.ox, y = Rd.z * mm.sc + mm.oz; g.strokeStyle = '#ff3b2e'; g.lineWidth = 2.5 * d; g.beginPath(); g.arc(x, y, 8 * d, 0, 6.2832); g.stroke(); }
      for (const yl of race.fl.yel) { const c = yl.car, x = c.x * mm.sc + mm.ox, y = c.z * mm.sc + mm.oz; g.strokeStyle = '#ffd21f'; g.lineWidth = 2 * d; g.beginPath(); g.arc(x, y, 5.5 * d, 0, 6.2832); g.stroke(); }
      const X = race.fl.sc && race.fl.sc.car; if (X) { const x = X.x * mm.sc + mm.ox, y = X.z * mm.sc + mm.oz; g.fillStyle = '#ffa21a'; g.strokeStyle = '#111'; g.lineWidth = 1 * d; g.fillRect(x - 3 * d, y - 3 * d, 6 * d, 6 * d); g.strokeRect(x - 3 * d, y - 3 * d, 6 * d, 6 * d); }
    }
    const x = P.x * mm.sc + mm.ox, y = P.z * mm.sc + mm.oz;
    g.fillStyle = '#ffd23f'; g.strokeStyle = '#111'; g.lineWidth = 1.6 * d;
    g.beginPath(); g.arc(x, y, 4.2 * d, 0, 6.2832); g.fill(); g.stroke();
  }
  const NOTE_PATHS = {
    r1: 'M22 54 V36 Q22 20 38 20 H46 M38 11 L47 20 L38 29',
    l1: 'M42 54 V36 Q42 20 26 20 H18 M26 11 L17 20 L26 29',
    r3: 'M20 54 V28 Q20 12 32 12 Q44 12 44 28 V42 M35 34 L44 43 L53 34',
    l3: 'M44 54 V28 Q44 12 32 12 Q20 12 20 28 V42 M29 34 L20 43 L11 34',
    r0: 'M26 56 V40 Q26 24 42 15 M32 10 L43 14 L39 25', l0: 'M38 56 V40 Q38 24 22 15 M32 10 L21 14 L25 25',   // (a fast bend)
    ring: 'M46.9 33.3 A15 15 0 0 0 32.8 17 M38.3 22.8 L32.8 17 L38.9 11.9 M25.7 18.4 A15 15 0 0 0 18.6 38.8 M20.8 31.1 L18.6 38.8 L11.1 36.1 M23.4 44.3 A15 15 0 0 0 44.6 40.2 M36.8 42.1 L44.6 40.2 L46 48',   // anticlockwise (traffic on the right)
    ringcw: 'M17.1 33.3 A15 15 0 0 1 31.2 17 M25.7 22.8 L31.2 17 L25.1 11.9 M38.3 18.4 A15 15 0 0 1 45.4 38.8 M43.2 31.1 L45.4 38.8 L52.9 36.1 M40.6 44.3 A15 15 0 0 1 19.4 40.2 M27.2 42.1 L19.4 40.2 L18 48',   // (def.leftHand)
    cr: 'M22 56 V44 Q22 34 32 30 Q42 26 42 16 V12 M33 19 L42 10 L51 19', cl: 'M42 56 V44 Q42 34 32 30 Q22 26 22 16 V12 M13 19 L22 10 L31 19'   // a chicane, first right / first left
  };
  // the sign (Core Track.signAt: the corners, the fast bends, the track's own bends; blue: a roundabout, a chicane, up while the car is in it)
  let lastNote = '', noteForce = null;   // (noteForce: the tests, window.__game.noteAt)
  function updateNote(P) {
    const el = $('h-note');
    if (!S.notes || phase !== 'racing') { if (lastNote) { el.className = ''; lastNote = ''; } return; }
    const g = noteForce ? track.signAt(noteForce.s, noteForce.v) : track.signAt(P.q.s, P.speed);
    let key = '';
    if (g) {
      const blue = g.kind === 'ring' || g.kind === 'chic', lr = g.dir > 0 ? 'r' : 'l';
      const pk = g.kind === 'ring' ? (track.def.leftHand ? 'ringcw' : 'ring') : g.kind === 'chic' ? 'c' + lr : lr + (g.hair ? '3' : g.kind === 'fast' || !g.sev ? '0' : '1');
      const num = cdN && !blue && g.r ? Core.noteGrade(g.r) : 0;   // (the co-driver's grade of the bend, 1-6, while he reads the road)
      key = pk + '|' + (blue ? 'blue' : 'sev' + g.sev) + (num ? '|' + num : '');
    }
    if (key === lastNote) { if (key) placeNote(el); return; }
    lastNote = key; noteAt0 = '';
    if (!key) { el.className = ''; return; }
    const [pk, cls, num] = key.split('|'), nt = $('h-note-num');
    $('h-note-path').setAttribute('d', NOTE_PATHS[pk]); nt.textContent = num || ''; if (num) nt.setAttribute('x', pk[0] === 'r' ? 52 : 12);   // (in the corner the arrow leaves free)
    el.className = 'show ' + cls; placeNote(el);
  }
  // the sign clear of the block at the top in the middle (the clock, the splits, the police's), however wide the phone's fonts make it: css
  // puts it where it fits on the usual ones; on its side further left of it, upright lower under it (the driving school's: as css has it)
  let noteAt0 = '';
  function placeNote(el) {
    const B = $('h-times'), hc = $('hud').className, k = innerWidth + 'x' + innerHeight + '|' + hc + '|' + B.offsetWidth + 'x' + B.offsetHeight;   // (again only when the block or the screen changes)
    if (k === noteAt0) return; noteAt0 = k;
    el.style.right = el.style.top = '';
    const T = /\bschool\b/.test(hc) ? null : timesBox(); if (!T) return;
    const O = el.offsetParent ? el.offsetParent.getBoundingClientRect() : { left: 0, top: 0, right: innerWidth }, x0 = O.left + el.offsetLeft, y0 = O.top + el.offsetTop, w = el.offsetWidth, h = el.offsetHeight;   // (its box without the show's scale)
    if (innerWidth > innerHeight) { if (x0 + w > T.l - 4 && y0 < T.b && y0 + h > T.t) el.style.right = Math.ceil(O.right - T.l + 6) + 'px'; }
    else if (y0 < T.b + 4 && y0 + h > T.t) el.style.top = Math.ceil(T.b + 6 - O.top) + 'px';
  }
  // the block at the top in the middle on the screen (#h-times with what hangs under it: the line under the clock, the duel's gap, the
  // police's panel): the left, the top and the bottom of its shown parts, null with none shown (placeNote, placeCap)
  function timesBox() {
    const B = $('h-times'); let l = Infinity, t = Infinity, b = -Infinity;
    for (const e of [B, ...B.children]) { const r = e.getBoundingClientRect(); if (r.width > 0 && r.height > 0) { l = Math.min(l, r.left); t = Math.min(t, r.top); b = Math.max(b, r.bottom); } }
    return l < Infinity ? { l, t, b } : null;
  }
  const hudCache = {};
  // (the text goes into the element's own text node: textContent would swap the node for a new one, and every node put into the page makes the
  // browser look again at the `:root:has(#hud…)` rules and restyle all the menu's screens: with the clock, each frame of the race)
  // (a text with an emoji the old way: js/sence.js puts each emoji of a new text node into a span of its own)
  const EMOJI = /[\p{Extended_Pictographic}\p{Emoji_Presentation}]/u;
  function setText(id, v) {
    if (hudCache[id] === v) return; hudCache[id] = v;
    const e = $(id), t = e.firstChild, s = typeof v === 'number' ? String(v) : v;
    if (t && t.nodeType === 3 && !t.nextSibling && typeof s === 'string' && s && !EMOJI.test(s)) t.data = s; else e.textContent = v;
  }
  // the lap in the second row (#h-lap: its text as the game writes it, whole, in its textContent): the word before the number small (KROG, CP),
  // the number bigger (1/2, 12/36, 2,4/12,3), what follows small (KM, a long lap's km); a word with no number (KVALIFIKACIJE, LETEČI
  // KROG, CILJ) small, the whole of it. Written only when it changes (lapTxt: cleared with hudCache, a new language writes it again)
  let lapTxt = null;
  const lapHTML = (v) => { const m = /^(\D*?\s)?(\d[\d,.]*\/\d[\d,.]*)(.*)$/.exec(v); return m ? (m[1] ? '<i>' + esc(m[1]) + '</i>' : '') + '<b>' + esc(m[2]) + '</b>' + (m[3] ? '<i>' + esc(m[3]) + '</i>' : '') : '<i>' + esc(v) + '</i>'; };
  // the line under the clock: empty until there is a time (no NAJ --:--.---, the user's), then NAJ and the best (the lap's after the first)
  function setBest(v) { const on = v > 0; setText('h-bestv', on ? fmt(v, true) : ''); if (hudCache.bestOn !== on) { hudCache.bestOn = on; $('h-best').classList.toggle('none', !on); } }
  function setLap(v) { if (lapTxt !== v) { lapTxt = v; $('h-lap').innerHTML = lapHTML(v); } }
  /* ---------------- a destroyed car: VOZILO UNIČENO, Odstopi ---------------- */
  // A car at 98 % damage (damage on) is destroyed: the words under the minimap, with Odstopi in a race (the player retires, Race.retire:
  // the car pulls off, straight to the results with Odstop; a second tap within 4 s does it, so a stray tap on the move does not end the
  // race) or, in a time trial and in qualifying, the run or the lap again (Ponovi ...), which a lost wheel there offers too (KOLO JE
  // ODPADLO). The player may limp on instead. Online and in the run from the police: the words only. The pause has Odstopi too (a pad).
  let wreckKey = '', retireT = 0, hudWl = 0, hudFix = 0, hudWheelTold = false, wreckStood = false;
  const canRetire = () => { const P = race && race.player; return !!P && bg === 'race' && phase === 'racing' && !P.finished && !race.isOut(P) && dmgOn() && P.dmg >= 0.98 && !(mp && mp.race) && !race.timeTrial && !race.quali && !race.pol; };
  function wreckHUD(P) {
    // (»Samo videz«, damage 1: the car drives on as before, so the banner comes only once it stands (under 1 m/s, kept up to 3 m/s so it
    // does not flicker), not at 98 % at speed, 19. 12. 2026; »Vklop«: at 98 % as before. Odstopi in the pause: at 98 % either way, canRetire)
    const full = dmgOn() && P.dmg >= 0.98, v = Math.abs(P.speed) || 0; wreckStood = full && (v < 1 || (wreckStood && v < 3));
    const run = race.timeTrial || race.quali, dead = full && (+(mp && mp.race ? mp.race.damage : S.damage) !== 1 || wreckStood), wheel = run && !!(P.wreck && P.wreck.nL);
    const show = phase === 'racing' && !P.finished && !race.isOut(P) && (dead || wheel), btn = show && !(mp && mp.race) && !race.pol;
    const key = show ? (dead ? 'd' : 'w') + (btn ? 'b' : '') + (run ? 'r' : '') : '';
    if (key === wreckKey) return; wreckKey = key; retireT = 0;
    $('h-wreck').classList.toggle('show', show); if (!show) return;
    $('h-wreck-t').textContent = tr(dead ? 'VOZILO UNIČENO' : 'KOLO JE ODPADLO');
    const b = $('btn-retire'); b.classList.toggle('off', !btn); b.textContent = run ? $('pause-restart').textContent : tr('Odstopi');
  }
  function retireTap(btn) {   // Odstopi: the first tap asks, a second one within 4 s retires
    if (!canRetire()) return;
    if (Date.now() - retireT < 4000) { retireT = 0; retirePlayer(); return; }
    retireT = Date.now(); if (btn) btn.textContent = tr('Res odstopiš?');
    toast(tr('Tapni še enkrat, če res odstopiš: dirka je zate končana.'), 3400);
    setTimeout(() => { if (retireT && Date.now() - retireT >= 3900) { retireT = 0; for (const b of [$('btn-retire'), $('pause-retire')]) if (b.textContent === tr('Res odstopiš?')) b.textContent = tr('Odstopi'); } }, 4000);
  }
  function retirePlayer() {   // out of the race (Race.retire: the car pulls off onto the run-off and stands, Odstop last in the results)
    race.retire(race.player);
    paused = false; Input.reset(); $('touch').classList.add('off'); $('btn-rescue').classList.add('off'); $('h-wreck').classList.remove('show'); wreckKey = '';
    clearTimeout(toast._t); $('toast').classList.remove('show');   // (the question asked is answered)
    retired();
  }
  function retired() { Comm.stop(); Comm.say('retired', null, 5); Sfx.beep(330, 0.3, 0.12); finishRace(); }   // (the player is out: the results now)
  /* ---------------- the wheel rule: KONEC IGRE, PONOVI IGRO ---------------- */
  // The vehicles under the wheel rule (Race opts.wheelRule, see core.js wheelRule; the player's car, offline, damage on): a wheel comes off
  // and the car stops, on fire (the user's, 9. 11. 2026: »Ko ti enkrat odpade kolo, je igre konec«; before it a second wheel 3 s on unless
  // ZAMENJAJ KOLO put the spare from the roof on). Then no results first: KONEC IGRE with a big PONOVI IGRO (the race again), the results (the player
  // retired, Odstop) and the main menu. Only in a race: in a time trial, qualifying, a challenge and the run from the police the rule is off
  // (an ended run there would count as a time, a lap or an escape). Every vehicle, each tyre its own as the KOLIBRI's (the user's choice
  // 1. 11. 2026; before it SOKOL's wheels at 80 % damage, core.js wheelRule, and the KOLIBRI's tyres): a burning tyre's wheel comes off at
  // the next real knock (Core ktHit), already with damage Samo videz
  const WHEEL_RULE = Core.MODELS.map(m => m.id);
  const TYRE_RULE = WHEEL_RULE;   // (the vehicles with a tyre each of their own: Core KT, every track and way, offline; no mission: js/missions.js)
  const TYRE_COLD = ['kolibri'];   // (the vehicles whose four tyres of their own, Core Car.kt, grip less while cold after a stop, Core ktGrip; every other car's new set: Core TCOLD, 105)
  function gameOver() {
    if (TS()) Tester.konec('odstop', tsMesto());   // (KONEC IGRE: a wheel off or the engine dead ends the race; the tester records the outcome, as retired() and the finish do)
    phase = 'done'; Sfx.setRunning(false); Comm.stop(); Sfx.beep(196, 0.6, 0.16); Input.buzzOff(); vibrate(260);
    paused = false; Input.reset(); clearTimeout(toast._t); $('toast').classList.remove('show');   // (the wheel's warning is answered)
    const n = race.player.wreck ? race.player.wreck.nL : 1, eng = !!(race.player.wreck && race.player.wreck.rule && race.player.wreck.rule.why === 'engine');
    $('over-sub').textContent = eng ? tr('Motor se je pregrel in ugasnil: avto ne more naprej.') : tr(n >= 4 ? 'Odpadla so vsa štiri kolesa: avto ne more naprej.' : n === 3 ? 'Odpadla so tri kolesa: avto ne more naprej.' : n === 2 ? 'Odpadli sta dve kolesi: avto ne more naprej.' : 'Odpadlo je kolo: avto ne more naprej.');
    skodaKonec();
    showScreen('over');
  }
  // time trial: CP counter, altitude, clock from the green light, personal best, split popups with the difference to the PB splits
  function updateHUDTT(dt, P) {
    hxFrame(dt, P);   // (turn counter, live difference to the best run, height profile: below)
    if (lapTT(track.def)) { hudLapTT(P); return; }   // (a circuit: laps, not checkpoints)
    const nCP = track.cpS.length, R0 = rec(track.def.id);
    setLap(P.finished ? tr('CILJ') : 'CP ' + P.cp + '/' + nCP);
    // altitude of the road under the car (not the body, as in the splits table), between start and summit (or the foot of a descent); frozen at the
    // finish. A stage without altitudes (a rally stage): the distance still to go to the finish, to the nearest 0.1 km (at least 0.1 until the line)
    const al = track.def.alt, alt = track.altAt(P.finished ? track.hy[track.finishIdx] : P.roadY || 0);
    setText('h-alt', alt != null ? numDot(al ? clamp(alt, ...altSpan(track.def)) : alt) + ' m' : P.finished ? '' : tr('še {0} km', kmTxt(Math.max(100, Math.round(clamp(track.raceLen - Math.max(0, P.dist), 0, track.raceLen) / 100) * 100), 1)));
    const cur = P.finished ? P.finishTime : phase === 'racing' ? race.time : 0;
    setText('h-time', fmt(cur, true));
    setBest(R0.bestTime || NaN);   // personal best (a new one shows as soon as the run ends)
    if (cpSeen < P.cpEv) {   // new checkpoint (if the HUD fell behind, only the latest; none after the finish, the finish popup has the word)
      cpSeen = P.cpEv;
      const k = P.cp, t = P.splits[k - 1]; if (P.finished || !(k >= 1) || !(t >= 0)) return;
      const pb = pk.on ? pkSplit(k - 1) : Array.isArray(R0.bestSplits) ? R0.bestSplits[k - 1] : NaN, d = t - pb, has = isFinite(d);   // (Pikes Peak: the class best run's)
      const el = $('h-split'); el.textContent = 'CP' + k + '  ' + fmt(t, true) + (has ? '  ' + sgn(d) : ''); el.className = 'show ' + (has ? dCls(d) : 'even'); splitT = 3.5; cornerShow = false;   // (a place name waits until the split clears)
      if (pk.on) pkSplitHUD(k, t, d, has); else   // (Pikes Peak: the TV pill instead of the big popup)
      showMsg('CP' + k + (has ? ' ' + sgn(d) : ''), has ? (d < 0 ? 'fast' : 'warn') : 'gold', 1.5);
      Sfx.beep(has && d < 0 ? 990 : 740, 0.12, 0.12);
      if (!has) Comm.say(ownLine(track.def, ttLine(track.def, 'cpFirst')), { cp: k, time: spkTime(t) }, 2);
      else Comm.say(Math.abs(d) < 0.005 ? 'cpEven' : d < 0 ? 'cpFast' : 'cpSlow', { cp: k, delta: spkDelta(d) }, 3);
    }
  }
  // a circuit's time trial (lapTT): the lap under way, the run's clock and the record, the best lap of the run under them; at each lap's end its
  // time and the difference to the record run at the same lap (its splits: the time at the end of each lap)
  function hudLapTT(P) {
    const R0 = rec(track.def.id), n = race.laps, k0 = clamp(P.lap, 1, n);
    setLap(P.finished ? tr('CILJ') : tr('KROG {0}/{1}', k0, n));
    const best = P.lapTimes.length ? Math.min(...P.lapTimes) : NaN;
    setText('h-alt', isFinite(best) ? tr('naj. krog {0}', fmt(best, true)) : '');
    setText('h-time', fmt(P.finished ? P.finishTime : phase === 'racing' ? race.time : 0, true));
    setBest(R0.bestTime || NaN);
    if (P.lapTimes.length <= lastLapCount) return;
    lastLapCount = P.lapTimes.length; if (P.finished) return;   // (the finish popup has the last lap)
    const k = lastLapCount, t = P.lapTimes[k - 1], at = P.lapTimes.reduce((a, b) => a + b, 0), pb = Array.isArray(R0.bestSplits) ? R0.bestSplits[k - 1] : NaN, d = at - pb, has = isFinite(d) && k < R0.bestSplits.length;
    const fast = k > 1 && t <= best + 1e-6, el = $('h-split');
    el.textContent = tr('KROG {0}: {1}', k, fmt(t, true)) + (has ? '  ' + sgn(d) : fast ? '  \u2605' : ''); el.className = 'show ' + (has ? dCls(d) : 'even'); splitT = 3.5; cornerShow = false;
    showMsg(k === n - 1 ? tr('ZADNJI KROG!') : tr('KROG {0}', fmt(t, true)), has && d < 0 ? 'fast' : 'gold', 1.5);
    Sfx.beep(has && d < 0 ? 990 : 740, 0.12, 0.12);
    if (!has) Comm.say(ttLine(track.def, 'cpFirst'), { cp: k, time: spkTime(t) }, 2);
    else Comm.say(Math.abs(d) < 0.005 ? 'lapEvenTT' : d < 0 ? 'lapFastTT' : 'lapSlowTT', { cp: k, delta: spkDelta(d) }, 3);
  }
  /* ---------------- time trial HUD: turn counter, live difference to the best run, height profile ---------------- */
  // OVINEK n/156 (def.turnNos): the real number of the next modelled corner ahead of the car; 156/156 after the last one. The live
  // difference to the best run (its stored ghost), on the NAJ line under the clock: this run's clock against the time the best run
  // passed the same point of the road (its samples projected onto the road once, at the start: a rising s -> time table), smoothed and
  // written ~8 times a second. It also shows with the ghost car switched off: like the CP split popups it is data (the setting
  // hides the see-through car on the road). The height profile (def.alt): the road from the start line to the finish drawn
  // once (CP ticks, start and finish marks), the part climbed in yellow, the player's dot and the best run's see-through ring; redrawn
  // only when one of them moves. Only in a time trial alone (never online): every other race keeps its HUD as it was.
  const hx = { turns: null, gs: null, gt: 0, dSm: 0, dT: 0, prof: false };
  const pf = { cv: null, g: null, w: 0, h: 0, dpr: 1, key: '', base: null, done: null, ys: null, x0: 0, x1: 0, lp: -1, lg: -1, hooked: false };
  function hxStart() {   // newRace (after ghStart): what this race shows
    const d = track.def, on = race.timeTrial && !(mp && mp.race) && !lapTT(d);   // (a circuit's time trial: its laps instead, hudLapTT)
    hx.turns = on && typeof d.turnNos === 'function' ? d.turnNos(track) : null; if (hx.turns && !hx.turns.length) hx.turns = null;
    hx.gs = on && ghPlay ? hxTable(ghPlay) : null; hx.gt = ghPlay ? ghPlay.t : 0; hx.dSm = 0; hx.dT = 0; setText('h-delta', '\u00b10.00'); $('h-delta').className = 'even';
    hx.prof = on && !!d.alt; pf.key = '';
    $('hud').classList.toggle('ttn', !!hx.turns); $('hud').classList.toggle('ttd', !!hx.gs); $('hud').classList.toggle('ttp', hx.prof);
    if (!pf.hooked) { pf.hooked = true; const re = () => { pf.key = ''; }; window.addEventListener('resize', re); window.addEventListener('orientationchange', () => setTimeout(re, 250)); }   // (a new size: drawn again)
  }
  // the best run's place on the road at each sample: projected onto the centre line from the last sample's place (no jump between the
  // legs of a hairpin ladder), kept rising (after a spin or a moment backwards it counts from the first time the best run got there)
  function hxTable(G) {
    const s = new Float32Array(G.n), q = {}; let hint = track.startIdx, m = -1e9;
    const ch = G.ch || GH_CH; for (let k = 0; k < G.n; k++) { track.query(G.f[k * ch], G.f[k * ch + 2], hint, q); hint = q.i; if (q.s > m) m = q.s; s[k] = m; }
    return s;
  }
  function hxTimeAt(s) {   // the race time at which the best run reached road position s (null past its end)
    const a = hx.gs, n = a.length; if (s > a[n - 1]) return null; if (s <= a[0]) return 0;
    let lo = 0, hi = n - 1; while (hi - lo > 1) { const m = (lo + hi) >> 1; if (a[m] < s) lo = m; else hi = m; }
    return (lo + (s - a[lo]) / (a[hi] - a[lo])) * GH_DT;
  }
  const hxSAt = (t) => { const a = hx.gs, u = clamp(t / GH_DT, 0, a.length - 1), k = Math.min(a.length - 2, Math.floor(u)); return a[k] + (a[k + 1] - a[k]) * (u - k); };   // the best run's road position at race time t
  function hxFrame(dt, P) {   // every HUD frame of a time trial
    const sp = track.startS + P.dist;
    if (hx.turns) { const L = hx.turns, N = typeof track.def.turns === 'number' ? track.def.turns : L[L.length - 1].n;   // (def.turns: Pikes Peak's count; a circuit's is its apexes)
      const st = track.open || P.dist < 0 ? sp : track.startS + P.dist % track.len; let k = 0; while (k < L.length && L[k].s <= st) k++;   // (a circuit: the counter starts again every lap)
      setText('h-turn', tr('OVINEK {0}/{1}', P.finished || k === L.length ? N : L[k].n, N)); }
    if (hx.gs) {   // ±0.00 until the green light; at the finish the exact final difference (as in the finish popup), held
      const racing = phase === 'racing' && !P.finished, tg = racing ? hxTimeAt(sp) : null;
      const d = P.finished ? P.finishTime - hx.gt : racing ? (tg == null ? hx.dSm : race.time - tg) : 0;
      if (!racing || Math.abs(d - hx.dSm) > 1.5) hx.dSm = d; else hx.dSm += (d - hx.dSm) * Math.min(1, dt / 0.3);   // (a rescue: at once)
      if ((hx.dT -= dt) <= 0 || !racing) { hx.dT = 0.12; const v = hx.dSm, a = Math.abs(v), r = Math.round(a * 100), el = $('h-delta');
        setText('h-delta', r ? (v < 0 ? '\u2212' : '+') + (a >= 60 ? fmt(a).slice(0, -1) : (r / 100).toFixed(2)) : '\u00b10.00');   // −1.24 / +0.87 / ±0.00 / +1:02.35
        const c = !r ? 'even' : v < 0 ? 'fast' : 'slow'; if (el.className !== c) el.className = c; }
    }
    if (hx.prof) hxProfile(P);
  }
  function hxProfBuild() {   // the static picture for this track and the panel's size, twice: still to climb (white) and climbed (yellow)
    const T = track, cv = pf.cv || (pf.cv = $('h-prof-c')), r = cv.getBoundingClientRect(), d = Math.min(2, window.devicePixelRatio || 1);
    pf.key = T.def.id; pf.base = null; pf.lp = pf.lg = -1;
    const w = Math.round(r.width * d), h = Math.round(r.height * d); if (w < 40 * d || h < 24 * d) return;   // (hidden or too small: not drawn)
    cv.width = w; cv.height = h; pf.w = w; pf.h = h; pf.dpr = d; pf.g = cv.getContext('2d');
    const x0 = pf.x0 = 6 * d, x1 = pf.x1 = w - 6 * d, top = 6 * d, bot = h - Math.max(4 * d, h * 0.2), a = Math.floor(x0), b = Math.ceil(x1);
    let lo = 1e9, hi = -1e9; for (let i = T.startIdx; i <= T.finishIdx; i++) { lo = Math.min(lo, T.hy[i]); hi = Math.max(hi, T.hy[i]); }
    const ys = pf.ys = new Float32Array(w);   // the profile's height on the canvas per pixel column (the lowest point a little above the bottom)
    for (let x = 0; x < w; x++) ys[x] = bot - (T.hy[T.idx(T.startS + clamp((x - x0) / (x1 - x0), 0, 1) * T.raceLen)] - lo) / Math.max(1, hi - lo) * (bot - top);
    const mk = (line, f0, f1, lw) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const g = c.getContext('2d');
      g.beginPath(); g.moveTo(a, h); for (let x = a; x <= b; x++) g.lineTo(x, ys[x]); g.lineTo(b, h); g.closePath();
      const gr = g.createLinearGradient(0, top, 0, h); gr.addColorStop(0, f0); gr.addColorStop(1, f1); g.fillStyle = gr; g.fill();
      g.beginPath(); g.moveTo(a, ys[a]); for (let x = a + 1; x <= b; x++) g.lineTo(x, ys[x]);
      g.lineJoin = g.lineCap = 'round'; g.strokeStyle = line; g.lineWidth = lw; g.stroke();
      for (const s of T.cpS) { const x = Math.round(x0 + (x1 - x0) * (s - T.startS) / T.raceLen), y = ys[x];   // checkpoints: yellow ticks
        g.fillStyle = 'rgba(255,198,41,.5)'; g.fillRect(x - 0.5 * d, y, d, h - y); g.fillStyle = '#ffc629'; g.fillRect(x - d, y - 3.5 * d, 2 * d, 7 * d); }
      g.fillStyle = '#e63b2e'; g.fillRect(a - d, ys[a] - 3.5 * d, 2 * d, 7 * d);   // the start (red, as on the minimap) and the finish
      chequer(g, b, ys[b], 2.6 * d);
      return c; };
    pf.base = mk('rgba(255,255,255,.9)', 'rgba(255,255,255,.3)', 'rgba(255,255,255,.05)', 1.5 * d);
    pf.done = mk('#ffc629', 'rgba(255,198,41,.62)', 'rgba(255,198,41,.14)', 2 * d);
  }
  function hxProfile(P) {   // the player's dot and the best run's ring over it (a halo when level); nothing drawn while neither moved half a pixel
    if (pf.key !== track.def.id) hxProfBuild();
    if (!pf.base) return;
    const T = track, X = (s) => pf.x0 + (pf.x1 - pf.x0) * clamp((s - T.startS) / T.raceLen, 0, 1);
    const xp = P.finished ? pf.x1 : X(T.startS + P.dist), xg = hx.gs ? X(hxSAt(race.time)) : -1;
    if (Math.abs(xp - pf.lp) < 0.5 && Math.abs(xg - pf.lg) < 0.5) return;
    pf.lp = xp; pf.lg = xg;
    const g = pf.g, d = pf.dpr, w = pf.w, h = pf.h, yAt = (x) => pf.ys[clamp(Math.round(x), 0, w - 1)], cw = Math.round(xp);
    g.clearRect(0, 0, w, h); g.drawImage(pf.base, 0, 0);
    if (cw > 0) g.drawImage(pf.done, 0, 0, cw, h, 0, 0, cw, h);
    g.fillStyle = '#ffd23f'; g.strokeStyle = '#111'; g.lineWidth = 1.4 * d; g.beginPath(); g.arc(xp, yAt(xp), 3.4 * d, 0, 6.2832); g.fill(); g.stroke();
    if (xg >= 0) { g.beginPath(); g.arc(xg, yAt(xg), 4.4 * d, 0, 6.2832); g.strokeStyle = 'rgba(8,12,18,.5)'; g.lineWidth = 3 * d; g.stroke(); g.strokeStyle = 'rgba(207,228,255,.92)'; g.lineWidth = 1.4 * d; g.stroke(); }   // (the ghost car's colour)
  }
  // named places (tracks on real places: Monaco, Pikes Peak, the Nordschleife, Spa, the Styria circuit, Suzuka): the name under the clock ~70 m before each
  // one, every lap (also in the time trial), and now and then the commentator says where the driver is (each place's own lines)
  const CORNER_COMM = { 'Flugplatz': 'nrFlug', 'Fuchsröhre': 'nrFuchs', 'Breidscheid': 'nrBreid', 'Karussell': 'nrKar', 'Hohe Acht': 'nrHohe', 'Pflanzgarten': 'nrPflanz', 'Döttinger Höhe': 'nrDott' };   // older pools, for names without lines
  const PLACE_GAP = 14, PLACE_GAP_ONE = 8;   // s of race time between two place lines: circuits / one lap or an open road
  let placeKeys = [], placeSt = null;
  function placeInit() {   // newRace: each place's lines go to the commentator under their own key, so every place alternates its own lines
    const L = track.names || [];
    placeKeys = L.map((q, k) => { const key = 'place:' + track.def.id + ':' + k; return q.say && Comm.addLines(key, q.say) ? key : CORNER_COMM[q.n] || null; });
    placeSt = { said: {}, lastT: -1e9, log: [] };
    placeExpose();
  }
  function updateCorner(P) {
    const L = track.names; if (!L || !L.length || phase !== 'racing' || P.finished || P.dist < 0) return;
    const a = P.dist + 70, lapN = track.open ? 0 : Math.floor(a / track.len), la = a - lapN * track.len;   // 70 m ahead, wrapped into the lap
    let k = -1;
    for (let n = 0; n < L.length; n++) if (L[n].d <= la) k = n;
    if (k < 0) return;
    const key = lapN * 1000 + k;
    if (key <= cornerSeen) return;   // each place once a lap, never again after reversing or a rescue behind it
    if (L[k].hud && splitT > 0.5 && !cornerShow) return;   // a lap time or CP split is up: the name waits (pending) until it clears
    cornerSeen = key;
    if (L[k].hud) { const el = $('h-split'); el.textContent = Lang.place(L[k].n).toUpperCase(); el.className = 'show even'; splitT = 2.6; cornerShow = true; }   // (hud false: only said)
    placeSpeak(k, lapN + 1, P);
  }
  // a place is said once a race (3+ laps: now and then once more, never on the next lap); one skipped (spacing, commentator busy)
  // or cut off by more important news gets another chance on a later lap. Said as ambient (prio 0): overtakes, splits, crashes and
  // pits cut in, and it is only started into a silence, so it is heard right at the place and never waits behind other news.
  function placeSpeak(k, lap, P) {
    const key = placeKeys[k], st = placeSt; if (!key || !st || !race) return;
    const prev = st.said[k], heard = !!(prev && prev.item && prev.item.spoken && !prev.item.cut);
    let r = '';
    if (heard && (race.laps < 3 || lap - prev.lap < 2 || Math.random() > 0.35)) r = 'heard';
    else if (race.fl && race.fl.red && race.fl.red.st !== 'go') r = 'red';   // (the race stopped: no racing lines on the slow way to the queue)
    else if (race.time - st.lastT < (race.laps > 1 ? PLACE_GAP : PLACE_GAP_ONE)) r = 'gap';
    else if (race.timeTrial && track.cpDist.some(c => c > P.dist && c - P.dist < 150)) r = 'cp';   // a checkpoint split is about to be called
    else if ((track.open ? track.raceLen : race.laps * track.len) - P.dist < 200) r = 'finish';   // the finish call would cut it off
    else if (Comm.state().busy) r = 'busy';
    else if (codrvSoon(P, 4)) r = 'codrv';   // (the co-driver's next call is due: the commentator keeps quiet)
    let item = null;
    if (!r) { item = Comm.say(key, null, 0); if (item) { st.said[k] = { lap, item }; st.lastT = race.time; } else r = 'off'; }
    st.log.push({ k, n: track.names[k].n, lap, t: race.time, r: r || 'say', item }); if (st.log.length > 300) st.log.shift();
  }
  /* ---------------- the co-driver (S.codrv: 0 off, 2 the captions, 1 voice and captions; docs/sovoznik.md): the pace notes (Track.paceNotes)
     ahead of the car. On every real open road (not a test track; not a mission, nor the new map, nor the driving school) and a rally stage's
     time trial the call's caption (#h-codrv, in the game's language: Core.codrvCap; lying under the clock's block, upright under the corner
     sign: placeCap) and the bends' grade on the corner sign; with Glas in napis his recorded English voice too (Comm.note: word by word from
     its sheet, js/data/sovoznik-en.js; the browser's voice until it is loaded). The captions alone: a call is due when the car is ~2.4 s
     (55 to 170 m) before its first note. With the voice (docs/sovoznik.md, Kdaj govori): when the car is v * (its length + 1.2 s) + 25 m
     before it (60 to 260 m: the call over ~1.2 s before the bend), not before the last call is over (0.2 s after it: Comm.noteFree) and not
     while the car stands (under 5 m/s); its caption with it. One already driven past (a rescue, a spin; 10 m) is skipped. The police radio's
     run: the captions alone. Driven back the way it came, no call is ahead. A caption stays until the car is at the call's first note, 1.5 s
     at least, or the next call's takes its place. The setting switched during a race (the pause's settings): codrvInit again, from the next
     call on (setOption). */
  let cdN = null, cdK = 0, cdLog = [], cdVoice = false, cdCap = null;
  const codrvRoad = () => Core.codrvRoad(track.def) && !race.nv && !school && !MS.cur;   // (the real open roads: Core's list; not in a mission)
  function codrvInit() {
    const rally = race.timeTrial && (isRally(track.def) || isDesc(track.def));   // (a rally stage, a gravel descent: the voice too)
    cdN = +S.codrv && (rally || codrvRoad()) ? track.paceNotes() : null; cdK = 0; cdLog = []; cdVoice = !!cdN && +S.codrv === 1; capOff();
    if (cdVoice) Comm.recLoad();   // (his sheet, loaded once and decoded while the race starts; with the sound on)
    const g = window.__game; if (g && !Object.getOwnPropertyDescriptor(g, 'codrv')) Object.defineProperty(g, 'codrv', { configurable: true, get: () => ({ calls: cdN ? cdN.length : 0, k: cdK, voice: cdVoice, cap: cdCap ? cdCap.text : '', log: cdLog.slice() }) });   // (tests)
  }
  function capOff() { const el = $('h-codrv'); if (cdCap || el.className) { cdCap = null; el.className = ''; el.textContent = ''; } }
  const cdTalk = () => cdVoice && Comm.noteCan();   // (his voice heard now: the sound on, not the police radio's run)
  const cdLead = (P, c) => cdTalk() ? clamp(P.speed * (Comm.noteLen(c.toks) + 1.2) + 25, 60, 260) : clamp(P.speed * 2.4 + 30, 55, 170);
  function updateCodrv(P) {
    if (!cdN) return;
    if (phase !== 'racing' || P.finished) { if (cdCap) capOff(); return; }
    const s = P.q.s;
    if (cdCap && s >= cdCap.s && race.time - cdCap.t >= 1.5) capOff();   // (the car at its first note)
    while (cdK < cdN.length && cdN[cdK].s < s - 10) cdK++;   // (driven past without it)
    const c = cdN[cdK], talk = cdTalk();
    if (c && c.s - s <= cdLead(P, c) && !(talk && (!Comm.noteFree() || P.speed < 5))) {   // (with the voice: his last call over, the car moving)
      const it = talk ? Comm.note(c.text, c.toks) : null, el = $('h-codrv');
      cdCap = { text: Core.codrvCap(c.toks, S.lang), s: c.s, t: race.time }; el.textContent = cdCap.text; el.className = 'show'; capAt0 = '';
      cdLog.push({ k: cdK, d: Math.round(c.s - s), t: race.time, text: c.text, cap: cdCap.text, item: !!it, rec: !!(it && it.rec) }); if (cdLog.length > 200) cdLog.shift(); cdK++;
    }
    if (cdCap) placeCap();
  }
  const codrvSoon = (P, sec) => { const c = cdVoice && cdN[cdK]; return !!c && c.s - P.q.s - cdLead(P, c) < Math.max(P.speed, 15) * sec; };   // (15 m/s: the car still picking up speed; the captions alone keep no one quiet)
  // the caption's place: on its side under the clock's block (with whatever is under the clock: the line under it, the duel's gap, the
  // police's panel) and, where a wide caption would reach under the corner sign beside the block, under the sign too; upright under the
  // sign's place (its box as css and placeNote have it, shown or not); centred. Measured again with each new caption (capAt0 cleared:
  // its width) and when the screen, the HUD's state, the block or the sign's place changes
  let capAt0 = '';
  function placeCap() {
    const el = $('h-codrv'), B = $('h-times'), N = $('h-note'), land = innerWidth > innerHeight;
    const k = innerWidth + 'x' + innerHeight + '|' + $('hud').className + '|' + B.offsetWidth + 'x' + B.offsetHeight + '|' + N.offsetLeft + ',' + N.offsetTop + '|' + N.offsetHeight;
    if (k === capAt0 || !el.offsetParent) return; capAt0 = k;
    const O = el.offsetParent.getBoundingClientRect(), nb = N.offsetTop + N.offsetHeight;
    let y = nb + 6;
    if (land) {
      const T = timesBox(); y = T ? T.b - O.top + 4 : -Infinity;
      const h = el.offsetWidth / 2, c = O.width / 2;   // (the caption centred on the HUD)
      if (y > -Infinity && y < nb + 4 && c - h < N.offsetLeft + N.offsetWidth + 4 && c + h > N.offsetLeft - 4) y = nb + 4;
    }
    if (y > -Infinity) el.style.top = Math.round(y) + 'px';
  }

  // tests: window.__game.places (the names, their commentator keys, what was said and why places were skipped)
  function placeExpose() {
    const g = window.__game; if (!g || Object.getOwnPropertyDescriptor(g, 'places')) return;
    Object.defineProperty(g, 'places', { configurable: true, get: () => ({ track: track && track.def.id, keys: placeKeys.slice(), seen: cornerSeen, show: cornerShow,
      names: (track && track.names || []).map(q => ({ n: q.n, d: q.d, lines: q.say ? q.say.length : 0 })),
      log: placeSt ? placeSt.log.map(e => ({ k: e.k, n: e.n, lap: e.lap, t: e.t, r: e.r, text: e.item ? e.item.text : '', spoken: !!(e.item && e.item.spoken), cut: !!(e.item && e.item.cut) })) : [] }) });
  }
  const spkDelta = (d) => { const a = Math.abs(d); return a < 1 ? a.toFixed(2) : a.toFixed(1); };   // never "0.0 seconds"
  const spkTime = (t) => { const m = Math.floor(t / 60), s = t - m * 60; return m ? m + (m === 1 ? ' minute ' : ' minutes ') + s.toFixed(1) : t.toFixed(1) + ' seconds'; };
  /* the start's reaction (Core LAUNCH): once the player is off the line, for a few seconds in the column under the map (hudCol: right under
     it, upright under the tower; above the big message), how long after the lights went out the throttle went down: green up to 0,25 s, gold up to 0,45 s, red later;
     the foot on the gas through the lights: red, on the gas too early (counted as LAUNCH.held s). The later, the more the wheels spun away
     (Core). On a phone on its side the timing tower, the column's last, shows fewer rows meanwhile */
  function reactHUD(dt, P) {
    const L = P.lch, el = $('h-react');
    if (L && L.t >= 0 && L.n !== reactOn && phase === 'racing') {   // (held through the lights, let go and pressed again: the new press)
      reactOn = L.n; if (race.time - (L.held ? 0 : L.re) > 2) return;   // (not seen at the time: the race stepped on without frames, e.g. the tests' simulation)
      reactT = 3.5;
      el.firstElementChild.textContent = tr(L.held ? 'PREZGODAJ NA PLINU' : 'REAKCIJA');
      el.lastElementChild.textContent = Lang.dec(L.re.toFixed(2)) + ' s';
      el.className = 'show ' + (L.held ? 'bad held' : L.re <= 0.25 ? 'good' : L.re <= 0.45 ? 'ok' : 'bad');
      const B = $('h-rx'); B.textContent = el.lastElementChild.textContent; rxT = RX_SHOW;   // (the big figures over the car: green when quick, red when slow or too early)
      B.className = 'show ' + (!L.held && L.re < RX_FAST ? 'fast' : 'slow'); B.style.opacity = '1';
    }
    if (reactT > 0) { reactT -= dt; if (reactT <= 0) el.classList.remove('show'); }
    if (rxT > 0) rxBig(dt, P);
  }
  /* the reaction in big figures just over the player's car (#h-rx, an element of the page: no draw call): RX_SHOW s, the last RX_FADE s
     fading out; green under RX_FAST s, red slower or with the gas down too early; follows the car on the screen (the camera's projection
     of a point over its roof), hidden while the car is off the screen */
  const RX_SHOW = 1.8, RX_FADE = 0.5, RX_FAST = 0.40, _rxV = typeof THREE !== 'undefined' ? new THREE.Vector3() : null;
  function rxBig(dt, P) {
    const B = $('h-rx'), cam = typeof Render !== 'undefined' && Render.camera;
    rxT -= dt; if (rxT <= 0 || !cam || !_rxV) { rxT = 0; B.className = ''; return; }
    const H = $('hud'), w = H.clientWidth || innerWidth, h = H.clientHeight || innerHeight;
    _rxV.set(P.x, (P.y || 0) + 2.6, P.z).project(cam);
    const on = _rxV.z > -1 && _rxV.z < 1 && Math.abs(_rxV.x) < 1 && Math.abs(_rxV.y) < 1;
    B.classList.toggle('show', on); if (!on) return;
    let top = (1 - _rxV.y) / 2 * h; const LT = $('h-lights');   // (the start lights still on show, 1.1 s after the green: the figures under them, room for rxIn's 1.5x)
    if (LT.classList.contains('show')) top = Math.max(top, LT.getBoundingClientRect().bottom - H.getBoundingClientRect().top + 8 + B.offsetHeight * 1.25);
    B.style.left = ((_rxV.x + 1) / 2 * w).toFixed(1) + 'px'; B.style.top = top.toFixed(1) + 'px';
    B.style.opacity = Math.min(1, rxT / RX_FADE).toFixed(3);
  }
  function updateHUD(dt) {
    const P = race.player;
    if (race.timeTrial) updateHUDTT(dt, P);
    else if (race.quali) {   // qualifying: the lap under way, the lap record beside it
      setText('h-pos', '–');
      setLap(tr(P.finished ? 'CILJ' : P.lap >= 1 ? 'LETEČI KROG' : 'KVALIFIKACIJE'));
      setText('h-time', fmt(P.finished ? P.lapTimes[0] || 0 : P.lap >= 1 && phase === 'racing' ? race.time - P.lapStart : 0, true));
      setBest(rec(track.def.id).bestLap || NaN);
      const Qs = qual || race.chal;   // (a challenge's lap: as qualifying's)
      if (P.lap >= 1 && !P.finished && Qs && !Qs.lapShown) { Qs.lapShown = true; showMsg(tr('LETEČI KROG!'), 'gold', 1.4); Sfx.beep(990, 0.12, 0.12); Comm.say('qualiLap', null, 3); }
    } else if (track.open) { updateHUDUp(P); if (rdOn) radioStep(P); }
    else {
      setText('h-pos', String(P.pos || race.cars.length));
      const lapShown = clamp(P.lap, 1, race.laps);
      setLap(tr('KROG {0}/{1}', lapShown, race.laps) + (track.len > 8000 ? ' · ' + kmTxt(clamp(P.finished ? track.len : P.dist - (lapShown - 1) * track.len, 0, track.len), 1) + '/' + kmTxt(track.len, 1) + ' KM' : ''));   // a long lap: how far round it
      const cur = phase === 'racing' ? race.time - P.lapStart : phase === 'finish' || phase === 'done' ? (P.lapTimes[P.lapTimes.length - 1] || 0) : 0;
      setText('h-time', fmt(cur, true));
      const best = P.lapTimes.length ? Math.min(...P.lapTimes) : NaN;
      setBest(best);
    }
    wreckHUD(P); tyreHUD(P); fcHUD(P); flagHUD(P); twHUD(dt); fuelHUD(P); boxHUD(P); pitFightHUD(); fltHUD(P); engHUD(P); teamRadioHUD(dt, P); enduStep(); reactHUD(dt, P); if (school) schoolHUD();
    if (!race.timeTrial) secHUD(P);
    if (race.drsLast) { const st = P.drs ? 'open' : P.drsA ? 'arm' : ''; if ($('h-drs').className !== st) $('h-drs').className = st; }
    // (the slipstream: no word on the screen any more, the user's; it works as ever, Core _tow)
    if (P.drsEv) { P.drsEv = null; if (phase === 'racing') { Sfx.beep(1320, 0.07, 0.08); if (drsN++ % 2 === 0) Comm.say('drs', null, 1); } }   // the flap opens (the commentator: every other time)
    setText('h-speed', String(Math.round(P.speed * 3.6)));
    drawMinimap();
    updateNote(P);
    // lap events (a time trial has its own checkpoint / finish popups)
    if (!race.timeTrial && !race.quali && !race.en && P.lapTimes.length > lastLapCount) {   // (the endless drive: its laps its own, js/neskoncna.js)
      lastLapCount = P.lapTimes.length;
      const t = P.lapTimes[lastLapCount - 1];
      const isBest = t <= Math.min(...P.lapTimes) + 1e-6 && lastLapCount > 1;
      const el = $('h-split'); el.textContent = tr('KROG {0}: {1}', lastLapCount, fmt(t, true)) + (isBest ? (matchMedia('(orientation: portrait)').matches ? '  ★' : tr('  NAJHITREJŠI')) : ''); el.className = 'show'; splitT = 3.2; cornerShow = false;   // (upright a star for the word: the line under the second row, clear of the map)
      lastLapQ = !P.finished && P.lap === race.laps;
    }
    if (lastLapQ && !greenMsg()) { lastLapQ = false; if (!P.finished) { showMsg(tr('ZADNJI KROG!'), 'gold', 2); Sfx.beep(880, 0.12, 0.12); } }
    if (splitT > 0) { splitT -= dt; if (splitT <= 0) { const el = $('h-split'); el.className = ''; setTimeout(() => { if (!el.className) el.textContent = ''; }, 350); } }   // (the text once faded: upright a two-line box shrinks only then)
    updateCorner(P);
    updateCodrv(P);
    // wrong way
    if (phase === 'racing') {
      if (P.wrongT > 1.1 && !race.nv) { if ($('h-msg').textContent !== tr('NAPAČNA SMER!')) showMsg(tr('NAPAČNA SMER!'), 'warn', 0.5); else msgT = 0.4; }
      // stuck or the wrong way: back onto the road (stopped at the police checkpoint on purpose, or in a garage of the new map: no rescue); a lost wheel on a track without
      // pits (not a time trial): the marshals put it back on (6 s)
      const W = P.wreck, stuck = (P.stuckT > 2.5 || (P.wrongT > 4 && !race.nv)) && !(race.pol && (race.pol.hold || race.pol.stage === 'check')) && !(race.nv && typeof NVMenu !== 'undefined' && NVMenu.on()) && !(race.nv && typeof NVHeli !== 'undefined' && NVHeli.on()) && !(race.nv && typeof NVRide !== 'undefined' && NVRide.on()) && !(race.nv && typeof NVWater !== 'undefined' && NVWater.on()), wheel = !!(W && W.nL && !W.dnf && !(W.hold > 0) && !W.rule) && !track.def.pit && !race.timeTrial && !P.finished;
      const rb = $('btn-rescue'), rt = !stuck && wheel ? tr('\u21ba Namesti kolo') : tr('\u21ba Na progo');
      rb.classList.toggle('off', !(stuck || wheel)); if (rb.textContent !== rt) rb.textContent = rt;
    }
    { const W = P.wreck;   // a wheel off: the word on the HUD (once a race what to do about it); the marshals at work: the seconds left
      if (W && W.fix !== hudFix) { hudFix = W.fix; hudWl = W.wl; }
      if (W && (W.wl & ~hudWl) && phase === 'racing' && !P.finished) { vibrate(80); if (!W.rule) showMsg(tr('KOLO JE ODPADLO!'), 'slow', 1.8);   // (the wheel rule's car: no words, the user's; the whole car on fire at once and KONEC IGRE, Core wheelRule)
        if (!W.rule && !hudWheelTold && !race.timeTrial) { hudWheelTold = true; toast(tr(track.def.pit ? 'Izgubil si kolo: v boksih ti namestijo novo.' : 'Izgubil si kolo: tapni Namesti kolo (6 s) ali vozi naprej na treh.'), 4200); } }
      hudWl = W ? W.wl : 0;
      if (W && W.hold > 0 && !W.dnf && phase === 'racing') { const txt = tr('NOVO KOLO \u00b7 {0} s', Math.ceil(W.hold)); if ($('h-msg').textContent !== txt) { $('h-msg').textContent = txt; $('h-msg').className = 'show gold'; } msgT = 0.3; } }
    if (P.pitState === 'repair' && P.pitDur > 0 && !pa.go) { const pct = Math.min(99, Math.floor(P.pitT / P.pitDur * 100)); const txt = tr('POPRAVILO {0} %', pct); if ($('h-msg').textContent !== txt) { $('h-msg').textContent = txt; $('h-msg').className = 'show gold'; } msgT = 0.3; }
    if (msgT > 0) { msgT -= dt; if (msgT <= 0) $('h-msg').className = ''; }
  }
  // the column under the minimap (css --map-*: its right edge and width): upright first the timing tower (its rows
  // from the room the texts leave), then the height profile (a time trial), the destroyed car's words, the pit
  // stop's progress, the start's reaction (reactHUD), the big message, a time trial's splits at the finish, the team radio, the toast, and on a phone on its side the timing
  // tower last. Each right under the one above, nothing over the middle of the track, never over the pedals (nor the steering, the police's
  // radio and arrows, the start lights) below: when it does not all fit, the tower shows fewer rows (or none), the letters get smaller, then
  // the toast and then the radio wait for room (their time stopped meanwhile, the toast's by TOAST_WAIT s at most). The big message as large
  // as the width allows, in at most three lines. Laid out again only when what shows changes
  const COL_GAP = 4, COL_K = [1, 0.9, 0.82], MSG_MIN = 10;
  // the big message's icon by its kind, in either language (css #h-msg[data-ic]): a star (a record, a win, a medal), crossed swords (a duel),
  // a warning triangle (a fault, a danger, a penalty), a green light (the start, the green flag, back at the wheel), a wrench (the repair, the
  // stop's tyres and fuel, a new wheel), a pit board P (the pits); else a chequered flag (the laps, the finish, the race,
  // the weather)
  const MSG_IC = [['star', /REKORD|RECORD|ZMAGA|VICTORY|ZLATO|GOLD|SREBRO|SILVER|BRON|PREMAGAN|BEATEN|OPRAVLJENA|ACCOMPLISHED|POBEGNIL|ESCAPED|DOBLJEN|DUEL WON|NAJHITREJŠI|FASTEST/],
    ['vs', /DVOBOJ|DUEL/],
    ['warn', /PREDRT|PREBIT|PUNCTURE|IZRABLJEN|TYRES WORN|POČIL|POČEN|BURST|FLAT TYRE|BATTERY FLAT|ZAVOR|BRAKE|MOTOR|ENGINE|PREGREVA|OVERHEAT|NAPAČNA|WRONG|ODPADLO|WHEEL OFF|GORIV|FUEL|PRAZNA|EMPTY|KAZEN|PENALTY|RUMENA ZASTAVA|YELLOW FLAG|RDEČA ZASTAVA|RED FLAG|VARNOSTNI|SAFETY|NAPAKA|MISTAKE|UDAREC|KNOCK|HLODI|LOGS|BODIČAST|SPIKE|ZASEDA|AMBUSH|POVOZIL|RAN OVER|ZBIL|VRNI MESTO|GIVE THE PLACE|PREHITEVAJ|OVERTAKING|POLICIJ|POLICE|ZAPORA|ROADBLOCK|HELIKOPTER|HELICOPTER|ARETIRAN|ARRESTED|ULOVLJEN|BUSTED|PREPAD|OVER THE EDGE|NEUSPEŠNO|FAILED|BREZ MEDALJE|NO MEDAL|SPET TE|SEEN YOU AGAIN|NEOZNAČENA|UNMARKED/],
    ['go', /^START|^GO!|ZELENA|GREEN|VOZIŠ TI|YOU DRIVE|POPOLN IZHOD|PERFECT EXIT|POLNI PLIN|FLAT OUT/],
    ['wrench', /POPRAVIL|POPRAVLJEN|REPAIR|GUME|TYRES|POLNO|POLNA|FULL|NOVO KOLO|NEW WHEEL|DOLITO|TOPPED UP|NAPOLNJENO|CHARGED|POSTANEK OPRAVLJEN|STOP DONE/],
    ['pit', /BOKS|PIT|BOX|^[+\u2212]\d+ (MEST|PLACE)|^BREZ SPREMEMBE$|^NO CHANGE$/]];   // (a stop's places: +2 MESTI, −1 MESTO; not the finish's CILJ! 3. MESTO)
  const msgIcon = (t) => { for (const [k, re] of MSG_IC) if (re.test(t)) return k; return 'flag'; };
  function hudCol(dt) {
    const hud = $('hud'), T = $('toast'), R = $('h-teamradio'), M = $('h-msg'), TW = $('h-tower');
    if (M.textContent !== hcol.ic) { hcol.ic = M.textContent; M.dataset.ic = msgIcon(hcol.ic); }   // (its icon: when its text changes)
    const on = bg === 'race' && screen === 'none' && !replay && !hud.classList.contains('off') && !hud.classList.contains('shot');
    if (T.classList.contains('col') !== on) T.classList.toggle('col', on);
    if (!on) { if (hcol.key) { hcol.key = ''; T.style.top = T.style.fontSize = ''; T.classList.remove('wait'); M.classList.remove('wait'); } return; }
    if (T.classList.contains('wait') && T.classList.contains('show')) toastEnd = Math.min(toastCap, toastEnd + (dt || 0) * 1000);   // (waiting for room: its time stopped, for a while)
    const W = window.innerWidth, H = window.innerHeight, P = $('h-pit'), K = $('h-wreck'), F = $('h-prof'), X = $('h-ttsp'), RX = $('h-react'), tch = $('touch');
    const twOn = !!(tw && S.tower === 2 && hud.classList.contains('tw') && !hud.classList.contains('tt') && !hud.classList.contains('pol')), tower = W > H && twOn ? TW : null;   // (on its side: the last in the column)
    const tU = W < H && twOn && TW.getClientRects().length ? TW : null;   // (upright: the tower first, right under the map, then the texts)
    // (EM: the endless drive's points and traffic, js/neskoncna.js, first under the map, the messages under it; its key fixed: its text changes every frame)
    const EM = hud.classList.contains('en-on') && $('h-en-map'), sh = [tU, EM, hud.classList.contains('tt') && hud.classList.contains('ttp') && F, K.classList.contains('show') && K, P.classList.contains('on') && P, RX.classList.contains('show') && RX, M.classList.contains('show') && M, X.classList.contains('show') && X, R.classList.contains('on') && R, T.classList.contains('show') && T];
    const lights = $('h-lights').classList.contains('show');   // (the start lights: in the middle as ever, the column stops above them)
    const key = [W, H, tch.className, $('h-stop').className, M.className.replace(' wait', ''), hud.classList.contains('pol'), !!tower, lights, sh.map(e => e ? (e === F ? 'p' : e === tU ? 't' + TW.childElementCount : e === EM ? 'en' : e === P ? P.firstElementChild.textContent : e.textContent) : '').join('\u0001')].join('|');
    if (key === hcol.key) return; hcol.key = key;
    const m = $('h-map').getBoundingClientRect(), L = sh.filter(Boolean);
    let lim = H - COL_GAP;   // the column's foot: above whatever is below it
    const obs = tch.classList.contains('off') || tch.classList.contains('pad') ? [] : ['c-gas', 'c-brake', 'c-left', 'c-right', 'c-wheel', 'tilt-ind'];
    if (hud.classList.contains('pol')) obs.push('h-radio', 'h-tail');
    if (lights) obs.push('h-lights');
    if ($('h-stop').classList.contains('on')) obs.push('h-stop');   // (the custom stop's panel: upright the sheet at the bottom, on its side the panel right under the column)
    for (const id of obs) { const e = $(id); if (!e || !e.offsetParent) continue; const r = e.getBoundingClientRect(); if (r.height > 0 && r.left < m.right && r.right > m.left && r.top > m.bottom) lim = Math.min(lim, r.top - COL_GAP); }
    if (M.classList.contains('show') && hcol.fit !== M.textContent + '@' + m.width) { hcol.fit = M.textContent + '@' + m.width; hcol.f = fitMsg(M, M.dataset.ic === 'pit' ? 15 : 22, MSG_MIN); }   // (the pits: smaller, heavier letters)
    if (P.classList.contains('on')) {   // (the progress bar's label: one size for all of them, the longest on one line; the title on one line down to 8 px, else in two)
      const S2 = P.children[1], c = hcol.cx || (hcol.cx = document.createElement('canvas').getContext('2d')); c.font = '700 12px ' + getComputedStyle(S2).fontFamily;
      const lw = Math.max(...(P.classList.contains('red') ? [tr('Do boksov: {0} km', kmTxt(9999, 1)), tr('Do štarta: {0} km', kmTxt(9999, 1)), tr('V vrsti: {0}/{1}', 30, 30), tr('Ponovni štart čez {0} s', Core.RED.hold), tr('Za varnostnim avtom')] : [tr('Prevzameš čez {0}', 3), tr('Prevzem čez {0} s', Lang.dec('28.8'))]).map(t => c.measureText(t).width));   // (the red flag's labels, pitBar)
      S2.style.fontSize = clamp(12 * (S2.clientWidth - 2) / lw, 9, 12).toFixed(1) + 'px';
      const B = P.firstElementChild; B.classList.remove('wrap'); B.style.fontSize = '';
      if (B.scrollWidth > B.clientWidth) { const f = Math.floor(parseFloat(getComputedStyle(B).fontSize) * (B.clientWidth - 1) / B.scrollWidth * 10) / 10; if (f >= 8) B.style.fontSize = f + 'px'; else B.classList.add('wrap'); } }
    if (X.classList.contains('show')) {   // (the splits: as large as the width allows, 8 to 11 px)
      X.style.fontSize = ''; const f0 = parseFloat(getComputedStyle(X).fontSize), t = X.querySelector('table'); if (t && t.offsetWidth > X.clientWidth - 8) X.style.fontSize = Math.max(8, Math.floor(f0 * (X.clientWidth - 8) / t.offsetWidth * 10) / 10) + 'px'; }
    // the sizes, then what waits: the first that fits
    let y = 0, skip = [];
    const stopOn = $('h-stop').classList.contains('on');   // (the custom stop's panel under the column: the big message too waits when nothing else gives room, never over the panel)
    out: for (const sk of stopOn ? [[], [T], [T, R], [T, R, M]] : [[], [T], [T, R]]) for (const k of COL_K) {
      msgAt(M, Math.max(MSG_MIN, Math.round(hcol.f * k))); R.style.fontSize = T.style.fontSize = (11.5 * k).toFixed(1) + 'px';
      const hs = L.map(e => (sk.includes(e) || e === tU ? -1 : e.offsetHeight)); y = m.bottom; for (const h of hs) if (h >= 0) y += COL_GAP + h;
      skip = sk; if (y <= lim) break out;
    }
    let tH = -1;   // upright: the tower right under the map with as many rows as the room the texts leave (as on its side), none in too little
    if (tU) { const row = TW.querySelector('.tw-r'); if (row) hcol.trh = row.offsetHeight + 1; const rh = hcol.trh || 14, room = lim - y - COL_GAP - 2, n = Math.floor((room - rh * 0.6) / rh);
      TW.classList.toggle('nofit', n < 1); const max = n >= 9 ? Infinity : Math.max(0, n); if (max !== tw.max) { tw.max = max; tw.at = 0; }
      if (n >= 1) tH = Math.min(TW.offsetHeight, room); }
    y = m.bottom; for (const e of L) { if (skip.includes(e) || (e === tU && tH < 0)) continue; y += COL_GAP; e.style.top = y.toFixed(1) + 'px'; y += e === tU ? tH : e.offsetHeight; }
    T.classList.toggle('wait', skip.includes(T) && L.includes(T)); R.classList.toggle('wait', skip.includes(R) && L.includes(R)); M.classList.toggle('wait', skip.includes(M) && L.includes(M));
    if (tower) {   // the tower: as many rows as the room left (the player and the cars beside first), none in too little
      const top = y + COL_GAP + 2, row = TW.querySelector('.tw-r'), rh = row ? row.offsetHeight + 1 : 14, n = Math.floor((lim - top - rh * 0.6) / rh);
      TW.style.top = top.toFixed(1) + 'px'; TW.classList.toggle('nofit', n < 1);
      const max = n >= 9 ? Infinity : Math.max(0, n); if (max !== tw.max) { tw.max = max; tw.at = 0; }
    } else if (!tU) { if (TW.style.top) TW.style.top = ''; TW.classList.remove('nofit'); if (tw && tw.max !== Infinity) { tw.max = Infinity; tw.at = 0; } }
  }
  // the big message's size: the largest from hi down at which no word sticks out of the column, in two lines (down to 16 px), else three. Its
  // icon at the start of its first line (css #h-msg::before); a long message on a narrow phone with no room for it in three lines: none (data-icm no)
  // the big message at f px, a size hudCol's column picks under fitMsg's (fitMsg made sure of the icon only at its own): text-wrap: balance
  // breaks the lines afresh at each size and can leave the icon alone on the first line (seen on CI's wider fonts, upright, with the old
  // damage picture over the column); then greedy lines (the icon and the first word fit on one, fitMsg's sizes), else a px less, down to MSG_MIN
  function msgAt(el, f) {
    const first = () => { const g = document.createRange(); g.selectNodeContents(el); const r = g.getClientRects()[0]; return !r || r.top - el.getBoundingClientRect().top < f * 0.75; };
    el.style.fontSize = f + 'px'; el.style.removeProperty('text-wrap'); if (el.dataset.icm === 'no' || first()) return;
    el.style.setProperty('text-wrap', 'wrap'); while (!first() && f > MSG_MIN) el.style.fontSize = --f + 'px';
  }
  function fitMsg(el, hi, lo) {
    el.style.removeProperty('text-wrap');   // (balanced lines, as the css has them: msgAt's greedy ones only for a size of the column's)
    const g = document.createRange(), first = () => { g.selectNodeContents(el); const r = g.getClientRects()[0]; return !r || r.top - el.getBoundingClientRect().top < f0 * 0.75; };   // (the first word on the icon's line, not the icon alone on it)
    // (each size laid out and measured once: the search in three lines goes over the same sizes as the one in two, and every measure is a layout)
    let f0 = hi, seen = {}; const at = (f) => { if (seen[f]) return seen[f]; el.style.fontSize = f + 'px'; f0 = f; const w = el.scrollWidth <= el.clientWidth + 2; return seen[f] = [w, el.clientHeight, w && (el.dataset.icm === 'no' || first())]; };
    const fits = (f, n) => { const m = at(f); return m[0] && m[1] <= f * 1.05 * n + 9 && m[2]; };
    for (const icm of ['', 'no']) {
      if (icm) el.dataset.icm = icm; else delete el.dataset.icm;
      seen = {};
      for (let f = hi; f >= 16; f--) if (fits(f, 2)) return f;
      let f = hi; while (f > lo && !fits(f, 3)) f--;
      if (icm === 'no' || fits(f, 3)) return f;
    }
  }
  function updateHUDUp(P) {   // a race up an open road (Vršič): the place, km done of the whole road, the altitude, the race clock, the best race so far
    const L = polLen(), al = track.def.alt, done = P.finished && !P.busted, alt = track.altAt(done && !race.pol ? track.hy[track.finishIdx] : P.roadY || 0);   // (busted by the police: where they were stopped; the run from the police: the building at the top)
    setText('h-pos', race.pol ? String(race.pol.cars.filter(c => c.pol.mode === 'chase').length) : String(P.pos || race.cars.length));
    setLap(kmTxt(clamp(done ? L : P.dist, 0, L), 1) + '/' + kmTxt(L, 1) + ' KM');
    setText('h-alt', alt != null ? numDot(al ? clamp(alt, ...altSpan(track.def)) : alt) + ' m' : '');
    setText('h-time', fmt(P.finished ? P.finishTime : phase === 'racing' ? race.time : 0, true));
    setBest(rec(track.def.id).bestRace || NaN);
    if (race.pol) {   // the run from the police: before the chase the checkpoint (chkHUD); in it the heat (stars), the busted meter, the flat tyres, hiding; the arrows of the patrol cars behind (tailHUD)
      const pol = race.pol, ch = pol.stage === 'chase' || (pol.stage === 'over' && !!polRun.why), h = Math.round(pol.heat), nf = [0, 1, 2, 3].filter(k => (P.flat || 0) & (1 << k)).length;
      $('h-pol').classList.toggle('pre', !ch);   // (no stars, no busted meter before the chase)
      setText('h-heat', ch ? '\u2605'.repeat(h) + '\u2606'.repeat(5 - h) : ''); $('h-bustbar').style.width = (pol.bust * 100).toFixed(0) + '%'; $('h-pol').classList.toggle('warn', ch && pol.bust > 0.02);
      setText('h-flat', nf ? tr('PREBITE GUME: {0}', nf) : '');
      const hid = ch && !pol.lost && pol.hide > 0.02 && !P.finished; $('h-pol').classList.toggle('hid', hid); $('h-pol').classList.toggle('lost', pol.lost && !P.finished);   // (out of their sight: the meter; lost: grey stars)
      $('h-hidebar').style.width = (pol.hide * 100).toFixed(0) + '%'; setText('h-hidel', P.finished || !ch ? '' : tr(pol.lost ? 'IZGUBILI SO SLED' : hid ? 'SKRIVANJE' : pol.heli && pol.heli.st === 'track' ? 'HELIKOPTER NAD TABO' : ''));
      chkHUD(P, pol); tailHUD(P, pol);
      if (pol.hold && phase === 'racing') $('touch').classList.add('off');   // (parked at the checkpoint: the brakes held, the arrest on the screen)
    } else if (race.tf && !race.zbLov && !race.opts.remote && !race.en) {   // the duel: how far the rival is ahead or behind (in seconds at the speed now; Zabava's pursuit: its own line)
      const o = race.cars.find(c => c !== P);
      if (o) { const g = (o.finished ? L : o.dist) - (P.finished ? L : P.dist), t = Math.abs(g) / Math.max(12, P.speed, o.speed), f = Lang.dec(t.toFixed(1));
        setText('h-gap', o.finished && P.finished ? '' : !o.finished && race.isOut(o) ? tr('TEKMEC JE ODSTOPIL') : tr(g >= 0 ? 'TEKMEC {0} s PRED TABO' : 'TEKMEC {0} s ZA TABO', f)); $('h-gap').classList.toggle('behind', g < 0); }   // (a rival out of the race: so)
    }
  }
  // the length of the run up the open road: the run from the police to the building at the top (pol.goal), else to the finish
  const polLen = () => race && race.pol && race.pol.goal ? race.pol.goal.s - track.startS : track.raceLen;
  // the run from the police, a line under the police's panel: the checkpoint ahead and what to do at it (before the chase), the building at the
  // top near the end (where to hide)
  let chkKey = '';
  function chkHUD(P, pol) {
    const K = pol.chk, g = K ? K.s - P.q.s : -1e9, G = pol.goal; let t = '', s = '';   // (a road without the checkpoint: K null, the chase from the start)
    if (!P.finished && phase === 'racing') {
      if (pol.stage === 'free' && g > 0 && g < 650) t = tr('KONTROLA PROMETA · {0} m', Math.round(g / 10) * 10);
      else if (pol.stage === 'check') switch (K.st) {
        case 'approach': t = tr('POLICIJSKA KONTROLA') + (g > 3 ? ' · ' + Math.round(g) + ' m' : ''); s = tr('Ustavi pri policistu (ali pobegni)'); break;
        case 'stopped': case 'walk': t = tr('POLICIJSKA KONTROLA'); s = tr('Policist prihaja k oknu (ali pobegni)'); break;
        case 'docs': t = tr('POLICIJSKA KONTROLA'); s = tr('Policist hoče dokumente (ali pobegni)'); break;
        case 'park': { const b = Math.hypot(P.x - K.box.x, P.z - K.box.z); t = tr('ZAPELJI OB ROB VOZIŠČA'); s = tr('Parkiraj v označeno polje') + (b > 2.5 ? ' · ' + Math.round(b) + ' m' : '') + tr(' (ali pobegni)'); break; }
        case 'parked': t = tr('POLICIJSKA KONTROLA'); s = tr('Greš s policistom na postajo'); break;
      }
      else if (pol.stage === 'chase' && G && G.s - P.q.s < 800 && G.s - P.q.s > -30) { t = tr('SKRIVALIŠČE · {0} m', Math.max(0, Math.round((G.s - P.q.s) / 10) * 10)); s = tr(G.side > 0 ? 'Garaža desno ob cesti: zapelji noter' : 'Garaža levo ob cesti: zapelji noter'); }
    }
    const h = t ? '<b>' + t + '</b>' + (s ? '<span>' + s + '</span>' : '') : '';
    if (h !== chkKey) { chkKey = h; const el = $('h-chk'); el.innerHTML = h; el.classList.toggle('on', !!h); }
  }
  // the run from the police: the patrol cars behind the player (in the chase or searching; just alongside too), the nearest four by the road:
  // an arrow at the bottom pointing where each is from the player's heading, placed across by that, with how far back it is along the road
  // (a car in a side road, or the player in one: in a straight line); blue and red flashing in the chase, grey searching, fainter far back
  const tail = { el: null, k: [] };
  function tailHUD(P, pol) {
    if (!tail.el) { tail.el = [...$('h-tail').children]; tail.k = tail.el.map(() => ''); }
    const ch = Math.cos(P.h), sh = Math.sin(P.h), inS = P.q.k >= 0, L = [], bl = (performance.now() / 260 | 0) % 2;
    if (!P.finished && phase === 'racing') for (const c of pol.cars) {
      const m = c.pol.mode; if (m !== 'chase' && m !== 'search') continue;
      const dx = c.x - P.x, dz = c.z - P.z, lon = dx * ch + dz * sh, lat = -dx * sh + dz * ch, st = inS || c.q.k >= 0, g = st ? Math.hypot(dx, dz) : P.q.s - c.q.s;
      if (st ? g > 400 || lon > 6 : g < -6 || g > 600) continue;
      L.push({ c, g, m, a: Math.atan2(lat, -lon) });   // (a: 0 straight behind, + to the right)
    }
    L.sort((a, b) => a.g - b.g); L.length = Math.min(L.length, tail.el.length);
    const X0 = L.map(e => 50 + 44 * Math.sin(e.a)), X = X0.slice(), ord = X.map((x, i) => i).sort((a, b) => X[a] - X[b]);   // (across by the angle, then kept 13 % apart, the group where it was)
    for (let j = 1; j < ord.length; j++) X[ord[j]] = Math.max(X[ord[j]], X[ord[j - 1]] + 13);
    if (ord.length) { let d = (X0.reduce((a, b) => a + b, 0) - X.reduce((a, b) => a + b, 0)) / X.length; const lo = X[ord[0]] + d, hi = X[ord[ord.length - 1]] + d;
      if (lo < 6) d += 6 - lo; else if (hi > 94) d -= hi - 94; for (let i = 0; i < X.length; i++) X[i] += d; }
    tail.el.forEach((el, i) => {
      const e = L[i], key = e ? [X[i].toFixed(1), Math.round(180 - e.a * 180 / Math.PI), e.m === 'search' ? 's' : bl ^ (e.c.id & 1) ? 'b' : 'r', e.g < 5 ? 'ob tebi' : (e.g < 50 ? Math.round(e.g) : Math.round(e.g / 5) * 5) + ' m', (e.g > 300 ? clamp(1 - (e.g - 300) / 500, 0.4, 1) : 1).toFixed(2)].join('|') : '';
      if (key === tail.k[i]) return;
      tail.k[i] = key; if (!e) { el.className = ''; return; }
      const [x, r, cl, txt, op] = key.split('|');
      el.className = 'on ' + cl + (i ? '' : ' n'); el.style.left = x + '%'; el.style.opacity = op; el.firstElementChild.style.transform = 'rotate(' + r + 'deg)'; el.lastElementChild.textContent = txt;
    });
  }

  /* ---------------- the timing tower (Časovna tabela): the order with the gaps to the leader, as on TV ----------------
     A race with rivals (a circuit, a race up an open road, the duel in the traffic, a race online): each car's race time at every 25 m of its
     race (twMark, after each physics step); a car's gap to the leader is its time at the last mark it passed less the leader's time there (a
     lapped car: +1 KROG). Shown four times a second: the whole order when it is short, else the first three and the player with the cars just
     ahead and behind (two each upright, one on a phone on its side); the player's row lit, a car in the pits and one past the line marked.
     Its pit stops go to the lap table on the results. */
  const TW_M = 25;
  let tw = null;
  function twStart() {
    tw = !race.timeTrial && !race.quali && !race.pol && race.cars.length > 1 ? { t: new Map(), n: new Map(), pit: new Map(), stops: new Map(), sets: new Map(), html: '', at: 0, max: Infinity } : null;
    twCls(); $('h-tower').innerHTML = ''; $('tw-strip').innerHTML = ''; $('h-tower').classList.toggle('n3', race.cars.length >= 100);   // (a field of 100: the places' column wide enough for three digits)
  }
  // Časovna tabela (S.tower): 0 Izklop, 1 Zgoraj (the default: one row at the very top, #tw-strip, the rest of the screen 32 px lower, css
  // :root:has(#hud.twt)), 2 Ob zemljevidu (the old tower under the map, #h-tower)
  function twCls() { const h = $('hud'); h.classList.toggle('tw', !!tw && S.tower === 2); h.classList.toggle('twt', !!tw && S.tower === 1); hcol.key = ''; }
  function twMark() {
    if (!tw) return;
    const total = track.open ? track.raceLen : track.len * race.laps, LD = race._lod && race._lod.on ? race._lod.st : null;
    for (let i = 0; i < race.cars.length; i++) {
      const c = race.cars[i]; if (LD && !LD[i]) continue;   // (a far car between its steps, Core LOD: not on since its last one)
      let a = tw.t.get(c); if (!a) { a = new Float32Array(Math.ceil(total / TW_M) + 4); tw.t.set(c, a); tw.n.set(c, 0); }
      let n = tw.n.get(c); const k = Math.min(a.length - 1, Math.floor(c.dist / TW_M));
      if (!n && race.opts.flying > 0) { const v = Math.max(5, c.speed); while (n <= k) { a[n] = race.time - (c.dist - n * TW_M) / v; n++; } }   // (a flying start: the column's first cars already past the first marks, as if they had come by at their pace)
      while (n <= k) a[n++] = race.time;
      tw.n.set(c, n);
      const p = !!c.inPit; if (p && !tw.pit.get(c)) tw.stops.set(c, (tw.stops.get(c) || 0) + 1); tw.pit.set(c, p);
      if (c.ty) { const k = c.ty.k === 'wet' ? 'W' : c.ty.c || 'D', e = tw.sets.get(c); if (!e) tw.sets.set(c, { n: c.ty.n, h: [k] }); else if (e.n !== c.ty.n) { e.n = c.ty.n; e.h.push(k); } }   // (the sets each car ran: the pause's stops, pauseInfo)
    }
  }
  function twGap(c, L) {   // seconds behind the leader L at the last mark c passed (null: none yet)
    const k = (tw.n.get(c) || 0) - 1; if (k < 0 || k >= (tw.n.get(L) || 0)) return null;
    return tw.t.get(c)[k] - tw.t.get(L)[k];
  }
  const twCode = (c) => c.isPlayer ? tr('TI') : (String(c.name).split(/[\s.]+/).filter(Boolean).pop() || '?').slice(0, 3).toUpperCase();   // (Plazma -> PLA)
  function twHUD(dt) {
    if (!tw || !S.tower || (tw.at -= dt) > 0) return; tw.at = 0.25;
    const O = race.order && race.order.length === race.cars.length ? race.order : race.cars.slice().sort((a, b) => b.dist - a.dist), L = O[0], P = race.player, pi = O.indexOf(P);
    const gapTxt = (c, i) => { const down = !track.open && L.dist - c.dist >= track.len ? Math.floor((L.dist - c.dist) / track.len) : 0, g = i ? twGap(c, L) : null;
      return !c.finished && race.isOut(c) ? (ZB.outWord(c) || tr('ODSTOP')) : !i ? tr('VODI') : c.inPit && !c.finished ? tr('BOKSI') : down ? '+' + lapWord(down) : g == null ? '' : '+' + (g >= 60 ? fmt(g).slice(0, -2) : g.toFixed(1)); };
    if (S.tower === 1) {   // at the top: six, left to right: the first three, the one ahead, the player, the one behind (in order, ⋯ between those not one after the other)
      const R = new Set([0, 1, 2, pi - 1, pi, pi + 1].filter(i => i >= 0 && i < O.length));
      for (const i of ZB.rows(O)) if (R.size < 6 && i >= 0 && i < O.length) R.add(i);   // (Zabava: the elimination race's first car in danger, the red row)
      for (let d = 2; R.size < Math.min(6, O.length) && d < O.length; d++) for (const i of [pi + d, pi - d]) if (i >= 0 && i < O.length && R.size < 6) R.add(i);   // (the player among the first: the next ones after them)
      let h = '', prev = -1;
      for (const i of [...R].sort((a, b) => a - b)) {
        if (prev >= 0 && i > prev + 1) h += '<div class="sep">⋯</div>';
        const c = O[i];
        h += '<div class="c' + (c === P ? ' me' : '') + (c.finished ? ' fin' : '') + ZB.cls(c) + '"><b>' + (i + 1) + '</b><i style="background:' + hexCss(c.color) + '"></i><span>' + esc(twCode(c)) + '</span><em>' + gapTxt(c, i) + '</em></div>';
        prev = i;
      }
      if (h !== tw.html) { tw.html = h; $('tw-strip').innerHTML = h; }
      return;
    }
    const nb = window.innerHeight > window.innerWidth ? 2 : 1; let rows = new Set();
    if (O.length <= 3 + 2 * nb + 1) O.forEach((c, i) => rows.add(i)); else { for (let i = 0; i < 3; i++) rows.add(i); for (let i = pi - nb; i <= pi + nb; i++) if (i >= 0 && i < O.length) rows.add(i); }
    for (const i of ZB.rows(O)) if (i >= 0 && i < O.length) rows.add(i);   // (Zabava: the elimination race's first car in danger, the red row)
    if (rows.size > tw.max) rows = new Set([pi, pi - 1, pi + 1, 0, 1, 2, pi - 2, pi + 2].filter(i => rows.has(i)).slice(0, Math.max(0, tw.max)));   // (little room: the player and the cars beside first)
    let h = '', prev = -1;
    for (const i of [...rows].sort((a, b) => a - b)) {
      if (prev >= 0 && i > prev + 1) h += '<div class="tw-sep">⋯</div>';
      const c = O[i], txt = gapTxt(c, i);
      h += '<div class="tw-r' + (c === P ? ' me' : '') + (c.finished ? ' fin' : '') + (c.chr && c.chr.rival ? ' rv' : '') + (c.chr && c.chr.duelOn ? ' du' : '') + ZB.cls(c) + '"><b>' + (i + 1) + '</b><i style="background:' + hexCss(c.color) + '"></i><span>' + esc(twCode(c)) + '</span><em>' + txt + '</em></div>';
      prev = i;
    }
    if (h !== tw.html) { tw.html = h; $('h-tower').innerHTML = h; }
  }
  // the results of a race on a circuit (two laps or more): every driver's laps, the driver's best in green, the race's fastest in purple, the pit
  // stops; a strategy race's (a long or an endurance one, Core STRAT): their number and every set the car ran ('1 · M → H', each a chip in
  // its compound's colour, W the rain tyres), a key under the table
  const setsHtml = (c) => (c.st.hist.length - 1) + ' · ' + c.st.hist.map(k => '<b class="tset t' + k + '">' + k + '</b>').join(' → ');
  function lapTable(res) {
    const el = $('res-laps'), n = race.laps, all = race.cars.flatMap(c => c.lapTimes.filter(t => t > 0)), best = all.length ? Math.min(...all) : NaN, st = !!race.strat;
    if (track.open || n < 2) { el.classList.add('off'); el.innerHTML = ''; return; }
    const cols = Array.from({ length: n }, (_, k) => k);
    el.innerHTML = '<p class="ltab-h">' + tr('Krogi vseh voznikov') + '</p><div class="laps-wrap"><table class="ltab laps"><thead><tr><th>#</th><th>' + tr('Voznik') + '</th>' + cols.map(k => '<th>' + tr('K{0}', k + 1) + '</th>').join('') + '<th>' + tr(st ? 'Postanki · gume' : 'Postanki') + '</th></tr></thead><tbody>' +
      res.map((r, i) => { const c = r.car, lt = c.lapTimes.filter(t => t > 0), pb = lt.length ? Math.min(...lt) : NaN;
        return '<tr class="' + (c.isPlayer ? 'me' : '') + '"><td>' + (i + 1) + '</td><td class="nm"><span class="dot" style="background:' + hexCss(c.color) + '"></span>' + esc(c.isPlayer ? tr('Ti') : c.name) + '</td>' +
          cols.map(k => { const t = c.lapTimes[k]; return '<td class="' + (t === best ? 'ob' : t === pb ? 'pb' : '') + '">' + (t > 0 ? fmt(t) : '–') + '</td>'; }).join('') + (st && c.st ? '<td class="sets">' + setsHtml(c) : '<td>' + ((tw && tw.stops.get(c)) || 0)) + '</td></tr>'; }).join('') + '</tbody></table></div>' +
      (st ? '<p class="ltab-k">' + tr('Gume: S mehke, M srednje, H trde, W dežne.') + '</p>' : '') + stopTable();
    el.classList.remove('off');
  }
  // the pit stops of the race (107, Core Race pst.log; a race with stops): every one in the order made, the driver, the lap, the stop's time
  // (in the pit lane from its line in to its line out; standing in the box in brackets) and the new set (a chip in its compound's colour as
  // above; – the set kept on); the race's fastest stop (Core fastestStop: by the lane's time) highlighted, its award over the table
  const STOP_TY = { S: 'S', M: 'M', H: 'H', W: 'W', D: 'SUHE' };
  function stopTable() {
    const L = race.pst ? race.pst.log : [], f = race.fastestStop && race.fastestStop(); if (!L.length || !f) return '';
    const who = (c) => c.isPlayer ? tr('Ti') : c.name, s1 = (t) => Lang.dec(t.toFixed(1)) + ' s';
    return '<p class="ltab-h">' + tr('Postanki v boksih') + '</p><p class="stop-best">\u2605 ' + esc(tr('Najhitrejši postanek dirke: {0}, {1} ({2}. krog)', who(f.c), s1(f.lane), f.lap)) + '</p>' +
      '<div class="laps-wrap"><table class="ltab stops"><thead><tr><th>' + tr('Voznik') + '</th><th>' + tr('Krog') + '</th><th>' + tr('Postanek') + '</th><th>' + tr('Gume') + '</th></tr></thead><tbody>' +
      L.map(e => '<tr class="' + (e.c.isPlayer ? 'me' : '') + (e === f ? ' best' : '') + '"><td class="nm"><span class="dot" style="background:' + hexCss(e.c.color) + '"></span>' + esc(who(e.c)) + '</td><td>' + e.lap + '</td><td class="st">' + (e.lane != null ? s1(e.lane) : '\u2013') + ' <small>(' + Lang.dec(e.t.toFixed(1)) + ')</small>' + (e === f ? ' \u2605' : '') + '</td><td>' +
        (e.ty ? '<b class="tset t' + e.ty + '">' + tr(STOP_TY[e.ty]) + '</b>' : '\u2013') + '</td></tr>').join('') + '</tbody></table></div>' +
      '<p class="ltab-k">' + tr('Postanek: čas v pasu boksov od črte uvoza do črte izvoza, v oklepaju čas stanja v boksu.') + '</p>';
  }

  /* ---------------- commentator (English) ---------------- */
  // the parts' English names: every standard part (Core.PART_SETS: bumpers, bonnet, boot, front wings, rear quarters, doors, mirrors, the
  // rear wing, the wheels) and the usual extras; a vehicle's own names first (def.partNames), then the formula's and the prototype's
  const PART_EN = { bumperF: 'front bumper', bumperR: 'rear bumper', hood: 'bonnet', trunk: 'boot lid', mirrorL: 'mirror', mirrorR: 'mirror', fenderL: 'front wing', fenderR: 'front wing',
    quarterL: 'rear quarter panel', quarterR: 'rear quarter panel', doorL: 'left door', doorR: 'right door', wing: 'rear wing',
    wheelFL: 'front left wheel', wheelFR: 'front right wheel', wheelRL: 'rear left wheel', wheelRR: 'rear right wheel',
    cover: 'engine cover', tailgate: 'tailgate', nose: 'nose', grille: 'grille', spoiler: 'spoiler', splitter: 'splitter', diffuser: 'diffuser', scoop: 'scoop', bed: 'pickup bed',
    spare: 'spare wheel', spareL: 'spare wheel', spareR: 'spare wheel', roofRack: 'roof rack', lightbar: 'light bar', deflector: 'roof deflector', skirtL: 'side skirt', skirtR: 'side skirt',
    podL: 'side pod', podR: 'side pod', cage: 'roll cage', exhaust: 'exhaust', hardtop: 'hardtop', snorkel: 'snorkel' };
  const PART_EN_F = { bumperF: 'front wing', bumperR: 'rear wing', hood: 'nose cone', trunk: 'engine cover', mirrorL: 'mirror', mirrorR: 'mirror', fenderL: 'bargeboard', fenderR: 'bargeboard' };   // (the formula's parts)
  const PART_EN_LM = { bumperF: 'splitter', bumperR: 'rear wing', hood: 'nose', trunk: 'engine cover', mirrorL: 'mirror', mirrorR: 'mirror', fenderL: 'louvre panel', fenderR: 'louvre panel' };   // (the prototype's)
  const partEn = (M, id) => (M.def && M.def.partNames && M.def.partNames[id]) || (M.body === 'formula' ? PART_EN_F : M.body === 'lm' ? PART_EN_LM : PART_EN)[id] || PART_EN[id] || 'panel';
  const WHEEL_IDS = ['wheelFL', 'wheelFR', 'wheelRL', 'wheelRR'];
  const EN_NAME = { gozd: 'the Copper Forest', jezero: 'Jezero Ring', riviera: 'the Riviera', gora: 'the mountain rally stage', toskana: 'Tuscany', grom: 'Thunder Cape' };
  for (const d of (typeof TRACK_DEFS !== 'undefined' ? TRACK_DEFS : [])) if (d.say != null && d.id != null && EN_NAME[d.id] == null) EN_NAME[d.id] = d.say;   // (the real tracks' own: def.say in js/tracks/<id>.js, tools/razdeli-proge.mjs)
  const cev = { wall: 0, car: 0 };          // impacts collected per physics step
  let cs = null;
  function commReset() {
    const P = race.player, W = P.wreck;
    cs = { lastPos: P.grid, posHold: 0, laps: 0, best: Infinity, rec: rec(track.def.id).bestLap || Infinity,
      driftT: 0, offT: 0, pressT: 0, wasAir: false, jumpRoll: false, jumpSaid: false, chatT: 20 + Math.random() * 8, finalSaid: false, cd: {},
      lostN: 0, dmg1: false, dmg2: false, me: { rn: P.repairN || 0, fix: W ? W.fix : 0, wl: W ? W.wl : 0, wreck: false, fire: false, three: -1 }, cars: new Map() };
    cev.wall = 0; cev.car = 0;
  }
  const cool = (k, sec) => { const t = race.time; if (cs.cd[k] != null && t - cs.cd[k] < sec) return false; cs.cd[k] = t; return true; };
  function commTick(dt) {
    if (!cs || !race) return;
    const P = race.player, pos = P.pos || cs.lastPos, n = race.laps, ord = race.order || [], tt = race.timeTrial;
    // position changes (must hold for 1 s, so side-by-side battles don't flicker); a time trial has no positions, laps or gaps (its checkpoints are called in updateHUDTT)
    if ((mp && mp.race && mp.race.off) || (race.fl && race.fl.red)) cs.lastPos = pos;   // (a friend who left is no place lost or won; nor a car passed standing in the red flag's queue)
    if (!tt && pos !== cs.lastPos) {
      cs.posHold += dt;
      if (cs.posHold > 1.0) {
        if (pos < cs.lastPos) { if (pos === 1) Comm.say('lead', null, 4); else Comm.say('gain', { pos: Comm.ordinal(pos) }, 2); }
        else if (cs.lastPos === 1) Comm.say('lostLead', null, 3); else Comm.say('lose', { pos: Comm.ordinal(pos) }, 2);
        cs.lastPos = pos; cs.posHold = 0;
      }
    } else cs.posHold = 0;
    // laps: final lap, fastest lap / track record, lap count
    if (!tt && !race.en && P.lapTimes.length > cs.laps) {
      cs.laps = P.lapTimes.length;
      const lt = P.lapTimes[cs.laps - 1];
      if (P.lap === n && n > 1 && !cs.finalSaid) { cs.finalSaid = true; Comm.say(ownLine(track.def, 'final'), null, 3); }
      if (cs.laps >= 2 && lt < cs.best && lt < cs.rec) Comm.say('record', { time: lt.toFixed(1) }, 3);
      else if (cs.laps >= 2 && lt < cs.best) Comm.say('best', { time: lt.toFixed(1) }, 2);
      else if (P.lap < n) Comm.say(ownLine(track.def, 'lap'), { lap: P.lap, laps: n }, 1);
      cs.best = Math.min(cs.best, lt);
    }
    // long drift
    if (Math.abs(P.beta || 0) > 0.62 && P.speed > 14 && !P.air) cs.driftT += dt; else cs.driftT = Math.max(0, cs.driftT - dt * 2);   // (the hairpins routinely reach 30-35 deg: a high bar)
    if (cs.driftT > 1.1 && cool('drift', 14)) { Comm.say('drift', null, 1); cs.driftT = 0; }
    // jumps (not every one) and hard landings
    if (P.air && !cs.wasAir) { cs.jumpRoll = Math.random() < 0.6; cs.jumpSaid = false; }
    if (P.air && cs.jumpRoll && !cs.jumpSaid && P.airT > 0.45 && cool('jump', 9)) { cs.jumpSaid = true; Comm.say('jump', null, 1); }
    if (!P.air && cs.wasAir) { if (!cs.jumpSaid && (P.impactVY || 0) < -10 && cool('land', 12)) Comm.say('land', null, 1); cs.jumpSaid = false; }
    cs.wasAir = !!P.air;
    commWreck(P);
    // knocked-over trackside props
    if (P.propKnock) { const k = P.propKnock, key = k === 'cone' ? 'propCone' : k === 'tyre' || k === 'tstack' ? 'propTyre' : k === 'bale' || k === 'bstack' || k === 'rbale' || k === 'rbstack' ? 'propBale' : k === 'pylon' ? 'propPylon' : k === 'post' || k === 'dpost' || k === 'rssign' || k === 'rschev' || k === 'rsboard' || k === 'isign' || k === 'iboard' || k === 'tbollard' || k === 'mlamp' || k === 'msign' || k === 'bsign' || k === 'nsign' || k === 'zaprta' || k === 'vboard' || k === 'flagp' || k === 'cflag' ? 'propPost' : k === 'signal' || k === 'signalm' ? 'propSignal' : k === 'crate' ? 'propCrate' : k === 'bboard' || k === 'bboards' ? 'propBoard' : 'propStreet';   // (Medvode's bollards, lamps, signs, flags, the open roads' delineators, signs and boards: a post's lines; its bench: the street furniture's; a braking board its own)
      P.propKnock = null; if (P.propKnockV > 7 && cool('prop', 12) && Math.random() < 0.75) Comm.say(key, null, 1); }
    // crashes and contact
    if (cev.wall > 6 && cool('crash', 8)) Comm.say('crash', null, 2);
    else if (cev.car > 5 && cool('contact', 18)) Comm.say('contact', null, 1);
    cev.wall = 0; cev.car = 0;
    // off the road (grass, gravel, city paving; def.runoffEarth's earth run-off areas, 5: a makadam road elsewhere is the road itself)
    let off = 0; for (let k = 0; k < 4; k++) { const sf = P.ws[k]; if (sf === 2 || sf === 3 || sf === 4 || (sf === 5 && race.track.def.runoffEarth)) off++; }
    if (off >= 3 && P.speed > 8 && !P.air) cs.offT += dt; else cs.offT = 0;
    if (cs.offT > 0.8 && cool('off', 22)) { Comm.say('offtrack', null, 1); cs.offT = 0; }
    if (P.wrongT > 1.1 && !race.nv && cool('wrong', 10)) Comm.say('wrong', null, 3);   // (NEW VERSION · TEST 1: free driving, no wrong way)
    // a car glued to the rear bumper
    const behind = ord[pos], gapB = behind ? P.dist - behind.dist : 99;
    if (gapB > 0 && gapB < 12 && !(race.fl && race.fl.red)) cs.pressT += dt; else cs.pressT = 0;   // (the red flag's queue: nose to tail, no pressure)
    if (cs.pressT > 3 && cool('pressure', 35)) { Comm.say('pressure', null, 1); cs.pressT = 0; }
    if (tt) return;
    // now and then: the gap to the leader / to second place
    cs.chatT -= dt;
    if (cs.chatT <= 0 && !(mp && mp.race && mp.race.off) && !(race.fl && race.fl.red)) {   // (not to a friend who has left; nor while the race is stopped)
      cs.chatT = 32 + Math.random() * 14;
      const v = Math.max(P.speed, 15);
      if (pos === 1 && ord[1]) { const g = (P.dist - ord[1].dist) / v; if (g > 0.6) Comm.say('gapLead', { gap: g.toFixed(1) }, 1); }
      else if (pos > 1 && ord[0]) { const g = (ord[0].dist - P.dist) / v; if (g > 0.4) Comm.say('gapBehind', { gap: g.toFixed(1), pos: Comm.ordinal(pos) }, 1); }
    }
  }

  // destruction: the player's lost parts (a vehicle's own names, def.partNames), a lost wheel, still going on three, the car destroyed, on
  // fire; the rivals near the player (within 60 m, or on the screen) losing a wheel, retiring (their car destroyed: Race.retire) or catching
  // fire; each kind at most once in 6 s. A repair (repairN) or the marshals' refit of the wheels (wreck.fix) starts the counts afresh
  const _scr = typeof THREE !== 'undefined' ? new THREE.Vector3() : null;
  const fireOn = (c) => typeof Render !== 'undefined' && Render.burning ? Render.burning(c) : c.dmgMode > 0 && c.dmg >= 0.99 && !!(c.wreck && c.wreck.dnf && c.wreck.stop) && Math.abs(c.speed) < 0.5;   // (the renderer decides: only a car out of the race and standing, never one that drives; without it a total wreck that stands so)
  function nearMe(c, P) {
    if (Math.hypot(c.x - P.x, c.z - P.z) < 60) return true;
    const cam = Render.camera; if (!cam || !_scr) return false;
    _scr.set(c.x, (c.y || 0) + 0.7, c.z).project(cam); return _scr.z > -1 && _scr.z < 1 && Math.abs(_scr.x) < 1 && Math.abs(_scr.y) < 1;
  }
  function commWreck(P) {
    const me = cs.me, W = P.wreck, rn = P.repairN || 0, fx = W ? W.fix : 0;
    if (rn !== me.rn) { me.rn = rn; cs.lostN = 0; cs.dmg1 = cs.dmg2 = false; me.wl = 0; me.wreck = me.fire = false; me.three = -1; }   // (repaired in the pits: good as new)
    if (fx !== me.fix) { me.fix = fx; me.wl = W ? W.wl : 0; me.three = -1; }   // (the marshals put the wheels back on)
    const keys = Object.keys(P.lost), n = keys.length;
    if (n < cs.lostN) cs.lostN = n;   // (fewer: a repair, a refit)
    if (n > cs.lostN) { const PT = Core.partsOf(P.m), nk = keys.slice(cs.lostN).filter(k => WHEEL_IDS.indexOf(k) < 0), part = nk.filter(k => !(PT[k] && PT[k].on)).pop() || nk.pop();   // (a part and what was mounted on it: the part named, not its plate)
      cs.lostN = n; if (part && cool('part', 6)) Comm.say('partLost', { part: partEn(P.m, part) }, 2); }
    if (W) {
      const nw = W.wl & ~me.wl; me.wl = W.wl;
      if (nw) { const k = [0, 1, 2, 3].find(j => nw & (1 << j)); me.three = race.time; if (cool('wheel', 6)) Comm.say('wheelLost', { wheel: partEn(P.m, WHEEL_IDS[k]) }, 3); }
      if (me.three >= 0 && W.nL === 1 && race.time - me.three > 4 && P.speed > 9 && !W.dnf) { me.three = -2; Comm.say('threeWheels', null, 2); }
    }
    if (dmgOn() && P.dmg > 0.5 && !cs.dmg1) { cs.dmg1 = true; if (!pitHint) Comm.say('damage', null, 2); }   // (on a track with pits the pit advice said it already)
    if (dmgOn() && P.dmg > 0.8 && !cs.dmg2) { cs.dmg2 = true; Comm.say('heavyDamage', null, 3); }
    if (dmgOn() && P.dmg >= 0.98 && !me.wreck) { me.wreck = true; Comm.say('wreck', null, 3); }
    if (!me.fire && fireOn(P)) { me.fire = true; if (cool('fireMe', 6)) Comm.say('fireMe', null, 3); }
    for (const c of race.cars) {   // the rivals: each one's state seen last (the first time: as it is, nothing said)
      if (c === P || c.net) continue;
      const V = c.wreck; let st = cs.cars.get(c);
      if (!st) { cs.cars.set(c, { wl: V ? V.wl : 0, fix: V ? V.fix : 0, dnf: !!(V && V.dnf), fire: fireOn(c), rn: c.repairN || 0 }); continue; }
      if ((c.repairN || 0) !== st.rn) { st.rn = c.repairN || 0; st.fire = fireOn(c); }
      if (V) {
        if (V.fix !== st.fix) { st.fix = V.fix; st.wl = V.wl; }
        const nw = V.wl & ~st.wl; st.wl = V.wl;
        if (V.dnf && !st.dnf) { st.dnf = true; if (nearMe(c, P) && cool('rivalWreck', 6)) Comm.say('rivalWreck', { a: c.name }, 3); }
        else if (nw && nearMe(c, P) && cool('rivalWheel', 6)) Comm.say('rivalWheel', { a: c.name }, 2);
      }
      if (!st.fire && fireOn(c)) { st.fire = true; if (nearMe(c, P) && cool('fire', 6)) Comm.say('fire', { a: c.name }, 2); }
    }
  }

  /* ---------------- phases ---------------- */
  function updatePhase(dt, inp) {
    if (phase === 'intro' && ZB.hold()) return;   // (Zabava: a card to answer before the start, the team's goals)
    phaseT += dt;
    if (pkF.on) pkFlyStep();
    const on = mp && mp.race;
    if (on && (phase === 'intro' || phase === 'lights')) phaseT = (Net.now() - on.at) / 1000 - (phase === 'lights' ? 1.3 : 0);   // online: both phones follow the host's clock
    if (phase === 'intro' && phaseT > 1.3 && race.quali) {   // qualifying: no lights, the clock starts at the line
      phase = 'racing'; phaseT = 0; race.start(); showMsg(tr('ČAS SE ZAČNE NA ČRTI'), 'gold', 1.6); Comm.say('qualiGo', null, 3);
    } else if (phase === 'intro' && race.nv && nv && nv.built) {   // NEW VERSION · TEST 1: no lights (nothing to race), the player drives off as soon as the map is built
      phase = 'racing'; phaseT = 0; race.start(); showMsg('NEW VERSION · TEST 1', 'gold', 1.6);
      if (S.control === 'tilt' && Input.tiltAlive()) Input.calibrate();
    } else if (phase === 'intro' && phaseT > 1.3 && race.pol && race.pol.chk) {   // the run from the police up to its checkpoint: no lights, the player just drives off (nobody after them yet)
      phase = 'racing'; phaseT = 0; race.start(); showMsg(tr('VOZI PROTI VRŠIČU'), 'gold', 1.6);
      if (S.control === 'tilt' && Input.tiltAlive()) Input.calibrate();
    } else if (phase === 'intro' && race.opts.flying > 0) {   // a race up an open road, the Nordschleife's Circuit race: a flying start, no lights; the cars are rolling at once, the autopilot
      phase = 'racing'; phaseT = 0; race.start(); fly.on = true; fly.n = 0; $('touch').classList.add('ap'); scFly = scV;   // drives the player's car up to the start line, FLY_T s (flyStep)
      if (!track.open) Render.setStartLights(0, true);   // (a circuit's gantry over the line: green as the field rolls under it; the HUD's lights stay hidden)
      if (S.control === 'tilt' && Input.tiltAlive()) Input.calibrate();
    } else if (phase === 'intro' && phaseT > introLen) {
      if (introLen > 1.3) shotOff();   // (the jets' shot is over: the game's camera again)
      phase = 'lights'; phaseT = on ? phaseT - 1.3 : 0; $('h-lights').classList.add('show');
      holdT = on ? on.hold : 0.5 + grand() * 0.9;
      if (S.control === 'tilt' && Input.tiltAlive()) Input.calibrate();
    } else if (phase === 'lights') {
      const n = scV ? Math.max(1, SC_N - Math.floor(phaseT / SC_STEP)) : Math.min(5, Math.floor(phaseT / 0.8) + 1);   // (the camera before the start: three lights on, one out at each step)
      if (scV) Render.startCam.t = phaseT;   // (its clock: the lights')
      if (n !== lightsOn) { lightsOn = n; setLights(n, false); Sfx.beep(520, 0.16, 0.14); }
      if (scV ? phaseT >= SC_STEP * SC_N : phaseT > 0.8 * 5 + holdT) {
        if (on) on.late = Math.min(0.25, phaseT - 0.8 * 5 - holdT);   // (online: how far past the planned moment this frame is; the race runs from that moment)
        phase = 'racing'; phaseT = 0; race.start(); if (on) on.startT = Net.now(); startCamEnd();
        setLights(0, true); Sfx.beep(1040, 0.42, 0.16);
        showMsg(tr('START!'), 'gold', 0.9);
        Comm.say(race.timeTrial ? ownLine(track.def, ttLine(track.def, 'go')) : on ? 'goNet' : race.pol ? 'goPolice' : race.en ? 'zbEnGo' : race.tf ? ownLine(track.def, 'goTraffic') : track.open ? ownLine(track.def, 'goPass') : ownLine(track.def, 'go'), { cars: Comm.words(race.cars.length) }, 4);
        setTimeout(() => { if (phase === 'racing') { $('h-lights').classList.remove('show'); setLights(0, false); } }, 1100);
      }
    } else if (phase === 'racing') {
      if (scFly) { Render.startCam.t = phaseT; if (phaseT >= SC_STEP * SC_N) { scFly = 0; startCamEnd(); } }   // (a flying start: no lights, the camera closes in over the rolling field in the same 3 s)
      const soEnd = SO.over(); if (soEnd) solaKonec();
      if (MS.over() || soEnd) { phase = 'done'; Sfx.setRunning(false); $('touch').classList.add('off'); $('btn-rescue').classList.add('off'); Input.reset(); Napake.cilj(); return; }   // (a special mission done or failed: its own result, js/missions.js; kept among Zadnji posnetki)
      { const zo = ZB.over(); if (zo) { phase = 'finish'; phaseT = 0; race.zbOver = true; if (zo.msg) showMsg(zo.msg, zo.cls || 'gold', 4); if (zo.say) Comm.say(zo.say, zo.vars || null, 5); Sfx.beep(660, 0.14, 0.14); $('touch').classList.add('off'); $('btn-rescue').classList.add('off'); Input.reset(); return; } }   // (Zabava: a novelty's own end, the elimination race, the pursuit; the results after the finish's seconds)
      if (!race.player.finished && race.isOut(race.player)) { const Q = race.player.wreck && race.player.wreck.rule; if (Q && Q.over) gameOver(); else retired(); return; }   // (the player retired: the results; a wheel off under the wheel rule: KONEC IGRE)
      if (!race.player.finished && !school) commTick(dt);
      if (race.player.finished) {
        phase = 'finish'; phaseT = 0; Input.buzzOff();   // (no pit stop's vibration over the line)
        const pos = race.player.finishPos;
        if (on) {   // online: my time on the shared clock (netMyFinish) goes to the friend; who won shows on the results (the friend may still be on the way)
          const fins = [...on.cars.values()].map(C => C.fin), done = fins.filter(t => t != null), place = 1 + done.filter(t => t < on.mine).length, all = done.length === fins.length;   // (the others' times as far as they are in)
          showMsg(place > 1 ? tr('CILJ! {0} MESTO', Lang.ord(place).toUpperCase()) : all ? tr('ZMAGA!') : tr('CILJ!'), 'gold', 4);
          Comm.say(place === 1 ? 'win' : 'finish', { pos: Comm.ordinal(place) }, 5);
        } else if (race.chal) {   // a challenge: the time against the friend's (no records, no ghost of the player's own; a time trial's marks are kept)
          mkSave();
          const C = race.chal, t = chalTime(), d = t - C.time, el = $('h-split');
          el.textContent = tr('IZZIV {0}  {1}', fmt(C.time, true), sgn(d)); el.className = 'show ' + dCls(d); splitT = 5;
          showMsg(d < 0 ? tr('IZZIV PREMAGAN!') : tr('CILJ! {0}', sgn(d)), d < 0 ? 'fast' : 'gold', 4);
          Comm.say(d < 0 ? 'chalWon' : 'chalLost', { name: C.name, delta: spkDelta(d) + ' seconds' }, 5);
        } else if (race.quali) {   // qualifying: the lap time, the grid once the rivals' laps are in (finishQuali)
          const t = race.player.lapTimes[0], R0 = rec(track.def.id), d = R0.bestLap ? t - R0.bestLap : NaN;
          showMsg(tr('KROG {0}', fmt(t, true)), isFinite(d) && d < 0 ? 'fast' : 'gold', 4);
          if (isFinite(d)) { const el = $('h-split'); el.textContent = tr('REKORD {0}  {1}', fmt(R0.bestLap, true), sgn(d)); el.className = 'show ' + dCls(d); splitT = 4.2; }
          Comm.say('qualiEnd', { time: spkTime(t) }, 5);
        } else if (race.timeTrial) {   // time trial: store the run, finish popup with the difference to the previous record
          const r = ttFinish(), d = r.prev ? r.time - r.prev : NaN, el = $('h-split');
          el.textContent = tr('CILJ  {0}', fmt(r.time, true)) + (r.prev ? '  ' + sgn(d) : ''); el.className = 'show ' + (r.prev ? dCls(d) : 'even'); splitT = 5;
          const sp = $('h-ttsp'); sp.innerHTML = '<b>' + tr('Vmesni časi') + '</b><table><tbody>' + splitMini(r) + '</tbody></table>'; sp.className = 'show';   // the splits under it until the results (in the column under the map, hudCol)
          showMsg(r.newPB ? tr('NOV REKORD!') : tr('CILJ! {0}', sgn(d)), r.newPB ? 'fast' : 'gold', 4);
          Comm.say(ownLine(track.def, ttLine(track.def, r.newPB ? 'record' : isFinite(d) && Math.abs(d) < 0.005 ? 'even' : 'end')), { time: spkTime(r.time), delta: isFinite(d) ? spkDelta(d) : '', track: EN_NAME[track.def.id] || track.def.name }, 5);
          { const k = medalOf(track.def, r.time); if (k >= 0) Comm.say('medal', { medal: MEDAL_EN[k] }, 3, { ttl: 9000 }); }   // (waits for the finish call)
          if (pk.on) pkCeremony(r);   // (Pikes Peak: the summit ceremony)
        } else if (race.pol) {   // the run from the police: the mission done (into the building at the top; a road without it: over the finish), arrested at the checkpoint, caught in the chase
          const pol = race.pol, b = pol.busted, chk = pol.arrestK === 'chk';
          showMsg(tr(!b ? (pol.goal ? 'MISIJA OPRAVLJENA!' : 'POBEGNIL SI!') : chk ? 'ARETIRAN!' : 'ULOVLJEN!'), b ? 'slow' : 'fast', 4); Sfx.siren(0, 0); if (b && !chk) bustShot();   // (the checkpoint: its own shot since the driver got out, chkShot)
          if (!rdOn) Comm.say(b ? 'busted' : ownLine(track.def, 'escaped'), null, 5);   // (a road the police radio does not know: the commentator)
        } else {
          const alone = race.cars.length < 2;   // (no rivals: the menu's Opponents 0)
          showMsg(alone ? tr('CILJ!') : pos === 1 ? tr('ZMAGA!') : tr('CILJ! {0} MESTO', Lang.ord(pos).toUpperCase()), 'gold', 4);
          Comm.say(alone ? 'finishAlone' : pos === 1 ? ownLine(track.def, 'win') : pos <= 3 ? 'podium' : 'finish', { pos: Comm.ordinal(pos) }, 5);
        }
        Sfx.beep(660, 0.14, 0.14); setTimeout(() => Sfx.beep(990, 0.3, 0.14), 160);
        $('touch').classList.add('off'); $('btn-rescue').classList.add('off');
        Input.reset();
      }
    } else if (phase === 'finish' && phaseT > 4.2) {
      const pod = Render.world && Render.world.podium;
      if (pod && !on && !race.timeTrial && !race.tf && !ZB.noPodium()) startPodium(pod); else finishRace();
    } else if (phase === 'podium' && phaseT > PODIUM_T) {
      endPodium(); finishRace();
    }
  }

  /* ---------------- a race with a friend over the internet (js/net.js) ---------------- */
  // One friend makes a room (the host) and sends the code, the other joins with it. The host picks the track and the laps
  // and starts: both phones build the same race (the two of them side by side on the front row, no AI), start it at the same
  // moment on the host's clock, drive their own car and send its state 20 times a second. The friend's car is shown 100 ms in
  // the past, smoothly between two states. Race times count from the shared start, so they compare fairly on both phones.
  // Počakaj prijatelja (a quick match): whoever taps it comes into the same room, up to 22; the race starts by itself once the
  // room is full, or earlier when the one who waited first (the host) starts it, with everyone who is there. A big grid (over
  // NET_BIG cars) sends its states 10 times a second and the host passes them on in one message per friend (see netFrame).
  const NET_BIG = window.__netBig > 0 ? window.__netBig | 0 : 6;   // a grid of more cars than this is big (see netFrame; the tests: fewer)
  const NET_PREP = 45000;   // ms: the host waits so long for every phone to have the track; the watchdog's patience meanwhile is the same (a phone that builds it is silent)
  // Trki med avti online (Trki C, c11; odločitev uporabnika 23. 12. 2026, kartica trki-c-splet: možnost 1). 1: gostiteljev način »Realistična« velja
  // za vse telefone dirke (dva avta si delita udarec, js/trki/splet.js: sporočili 'hit' in 'hok'); 0: online vedno »Simulacija«, kot prej
  const NET_KV = 1;
  const NET_V = 3;   // message format; together with the game's own version (the stamps of all its scripts, those loaded later too, on the published game; without stamps their addresses) both phones must match
  // read once, while the page is still being parsed: a script added later (a region's traffic, a track's data) is a second tag of the same file, there
  // only on a phone that has driven that track, and with it two phones of the same game were »two versions« and never met. The page's own list of
  // those files (the x-lazy-script links, the <template> of the regions' traffic) is the same on every phone and counts: a change in one is a new version
  const GAME_VER = (() => { let h = 2166136261; const pm = document.getElementById('promet-regije');
    for (const s of [...document.querySelectorAll('script[src], link[rel="x-lazy-script"]'), ...(pm ? pm.content.querySelectorAll('script[src]') : [])]) for (const ch of s.getAttribute('src') || s.getAttribute('href')) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
    return NET_V + '/' + (h >>> 0).toString(36); })();
  const gameVer = () => GAME_VER;
  const netTracks = () => Core.TRACKS.filter(d => !d.timeTrial && !d.hidden);   // the tracks that race (the hill climb and the rally stage are runs for one; Vršič: the race up the pass)
  const netOffer = () => netTracks().filter(d => !nuTrack(d) || d.id === S.track);   // (the host's choice: the hidden tracks left out (NEUPORABNO above), but the game's own)
  const modelById = (id) => { const M = Core.MODELS.find(m => m.id === id); return M ? Core.heirOf(M) : Core.MODELS[0]; };   // (a stored or sent id: a ghost's, a legend's, the friend's car; a retired model's is its heir)
  const NET_ERR = {
    'peer-unavailable': 'Sobe s to kodo ni. Preveri kodo (prijatelj mora imeti sobo odprto).',
    'browser-incompatible': 'Ta brskalnik ne podpira dirke s prijateljem. Odpri igro v Chromu ali Safariju.',
    timeout: 'Povezava ni uspela. Preveri kodo in internetno povezavo.',
    full: 'Ta soba je polna (v njej so že štirje).',
    version: 'Na telefonih sta različni različici igre. Na obeh igro zapri in znova odpri, nato poskusi znova.',
    closed: 'Gostitelj je zaprl sobo.',
    lost: 'Povezava z gostiteljem je prekinjena.',
    busy: 'Trenutno ni mogoče najti prijatelja (vsa čakalna mesta so zasedena ali ne odgovarjajo). Poskusi znova.',
    left: 'Prijatelj je odšel. Za novo dirko znova tapni Počakaj prijatelja.',
    hostleft: 'Gostitelj je odšel, soba je zaprta. Za novo dirko znova tapni Počakaj prijatelja.',
    alone: 'Vsi so odšli. Za novo dirko znova tapni Počakaj prijatelja.',
  };
  const netErr = (type) => tr(Object.prototype.hasOwnProperty.call(NET_ERR, type) ? NET_ERR[type] : 'Povezava s strežnikom ni uspela. Preveri internetno povezavo in poskusi znova.');
  const onErr = (t) => { const el = $('on-err'); el.textContent = t; if (t) { try { el.scrollIntoView({ block: 'nearest' }); } catch (_) { } } };   // (on a short screen it may be below the fold)
  const peerOf = (m) => { const o = { name: cleanName(m.name) || tr('Prijatelj'), car: String(m.car), color: m.color | 0, num: Core.clamp(m.num | 0, 1, 99) }, w = Core.lookWire(Core.lookRead(m.look)); if (w) o.look = w; return o; };   // (look: the garage's, short form; an older friend's: none)
  // mp: the room, or null. role 'host' | 'guest'; me: my id in the room ('h' the host, 'g1'..'g3' its friends, up to 'g21' in a quick
  // match); quick: a quick match (Počakaj prijatelja: up to 22, its race starts when full or when the host starts it); players: everyone in it
  // { id, name, car, color, num, in } (the host keeps the list and sends it round; in: in the room, not still racing or on the results);
  // peer: the first of the others (the texts of a room of two, the tests); track, laps: the host's choice; setup: the race being prepared
  // { no, grid (the ids on the grid, in its order), roster, ready (host: who has the track loaded) }; race: the race under way { no, at
  // (shared start, ms), hold, goAt, grid, cars (id -> { buf (its states), fin (its finish time), left (gone before the finish), off (its
  // car off the track) }), sendT, late, mine (my finish time) }; gone (guest): the host is gone; err: the room lost the server during a
  // race (told back in the room). The host is the hub: the friends' states and news go through it to the others
  let mp = null;
  const dmgOn = () => (mp && mp.race ? mp.race.damage : +S.damage) > 0;   // damage in this race (online: the host's setting)
  // a tap: the iPhone asks for the tilt sensor and allows speech only from a tap (an online race starts from a message)
  function netTap() { if (S.control === 'tilt') enableTilt(true); Comm.unlock(); }
  const others = () => (mp ? mp.players.filter(p => p.id !== mp.me) : []);
  const pById = (id) => (mp ? mp.players.find(p => p.id === id) : null);
  function syncPeer() { if (mp) mp.peer = others()[0] || null; }
  const idOrd = (id) => (id === 'h' ? 0 : +String(id).slice(1) || 9);   // (the host first, then its friends as they came)
  function roster() {   // host: the list round to every friend (each with its own id), as it is now
    if (!mp || mp.role !== 'host') return;
    mp.players.sort((a, b) => idOrd(a.id) - idOrd(b.id)); syncPeer();
    for (const id of Net.ids) Net.sendTo(id, { t: 'roster', you: id, v: gameVer(), list: mp.players, track: mp.track, laps: mp.laps, ch: mp.ch || null });
  }

  function leaveRace() {   // the race (or its results) off the screen, the title demo back
    Net.fixClock(false); endPodium();
    paused = false; phase = 'none'; race = null; bg = 'demo'; Comm.stop(); Sfx.setRunning(false); Sfx.silence(); Input.buzzOff();
    demoShow(); Render.resetCam(); setLights(0, false);
  }
  function openOnline() {
    if (race) leaveRace(); else bg = 'demo';
    mp = null;
    $('on-pick').classList.remove('off'); $('on-room').classList.add('off'); $('on-go').classList.add('off');
    $('on-name').value = S.name; privOpen(false);
    showScreen('online');
    onErr(Net.available() ? '' : netErr('browser-incompatible'));
  }
  function privOpen(on) { $('on-priv').classList.toggle('off', !on); $('on-priv-btn').setAttribute('aria-expanded', on ? 'true' : 'false'); }
  function netStart(role) {   // 'quick' (wait for whoever comes: up to 22), or a private room (up to four): 'host' (with a new code) / 'guest' (with the friend's code)
    const code = role === 'guest' ? Net.normCode($('on-code').value) : '';
    if (role === 'guest' && code.length !== 4) { onErr(tr('Vpiši kodo sobe (4 znaki), ki ti jo je poslal prijatelj.')); return; }
    if (!Net.available()) { onErr(netErr('browser-incompatible')); return; }
    netTap();
    const d = netOffer().find(t => t.id === S.track) || netOffer()[0];
    mp = { role: role === 'quick' ? 'host' : role, quick: role === 'quick', code, me: role === 'guest' ? '' : 'h', players: [], peer: null, track: d.id, laps: d.laps || LAPS, no: 0, setup: null, race: null, acked: false };
    if (mp.me === 'h') mp.players.push(Object.assign(meInfo(), { id: 'h', in: true }));
    $('on-pick').classList.add('off'); $('on-room').classList.remove('off'); onErr('');
    if (role === 'quick') Net.quickMatch(gameVer(), onNet); else if (role === 'host') Net.host(onNet); else Net.join(code, onNet);
    buildRoom();
  }
  function netLeave() {   // close the room (the friends are told) and back to the title screen
    Net.close(true); mp = null;
    if (race) toTitle(); else showScreen('title');
  }
  const meInfo = () => { const o = { name: S.name || tr('Igralec'), car: Core.MODELS[S.car].id, color: colNow(), num: carNum() }, w = Core.lookWire(lookOf(o.car)); if (w) o.look = w; return o; };   // (the colour the player's own car is drawn in: the garage's paint in the career)
  function me() { return Object.assign({ t: 'me' }, meInfo()); }
  function onNet(type, m, id) {
    if (!mp) return;
    if (type === 'code') { mp.code = m; buildRoom(); return; }
    if (type === 'wait') { if (mp.quick) { mp.role = Net.role; mp.me = 'h'; mp.players = [Object.assign(meInfo(), { id: 'h', in: true })]; syncPeer(); } buildRoom(); return; }
    if (type === 'open') {   // (quick match: whoever was waiting is the host, the one who came is the guest)
      if (mp.quick) { mp.role = Net.role; if (mp.role === 'guest') { mp.me = ''; mp.players = []; } }
      if (mp.role === 'guest') {   // hello until the host answers (the first message can be lost while the other side is still opening)
        const hello = () => { if (mp && !mp.acked && Net.open) { Net.send(Object.assign(me(), { t: 'hello', v: gameVer() })); setTimeout(hello, 700); } };
        mp.acked = false; hello();
      }
      buildRoom(); return;
    }
    if (type === 'error') {
      if (race) { mp.err = m; if (screen === 'results') netResults(); return; }   // (a race goes on; back from it the player hears what happened)
      Net.close(); openOnline(); onErr(netErr(m)); return;
    }
    if (type === 'lost') { friendGone(false, id); return; }
    if (type !== 'msg') return;
    const host = mp.role === 'host', R = mp.race;
    switch (m.t) {
      case 'hello':   // (host) a friend in: its car, the list round
        if (!host) break;
        if (m.v !== gameVer()) { Net.sendTo(id, { t: 'nope', why: 'version' }); Net.drop(id); break; }
        { const p = pById(id), info = Object.assign(peerOf(m), { id, in: !(p && p.in === false) }); if (p) Object.assign(p, info); else mp.players.push(info); }
        Net.sendTo(id, { t: 'hi' }); roster(); buildRoom(); netFull(); break;
      case 'hi': mp.acked = true; break;
      case 'roster':   // (a friend) everyone in the room, and my own id in it
        if (host) break;
        if (m.v !== gameVer()) { Net.send({ t: 'nope', why: 'version' }); Net.close(); openOnline(); onErr(netErr('version')); return; }
        { const was = mp.players; mp.me = String(m.you || ''); mp.players = Array.isArray(m.list) ? m.list.filter(p => p && typeof p.id === 'string').slice(0, Net.room).map(p => Object.assign(peerOf(p), { id: p.id, in: p.in !== false })) : [];
          for (const p of was) if (p.id !== 'h' && p.id !== mp.me && !mp.players.some(x => x.id === p.id)) toast(tr('Igralec {0} je odšel.', p.name), 3000); }   // (another friend gone)
        syncPeer();
        if (netTracks().some(d => d.id === m.track)) { mp.track = m.track; mp.laps = Core.clamp(m.laps | 0, 1, 5); }
        mp.ch = chClean(m.ch);
        buildRoom(); break;
      case 'champ': if (!host) { mp.ch = chClean(m.ch); if (screen === 'online') buildRoom(); else if (screen === 'results' && mp.race) netResults(); } break;   // (the championship as the host has it: its tracks, the points)
      case 'me': if (host) { const p = pById(id); if (p) { Object.assign(p, peerOf(m)); roster(); buildRoom(); } } break;
      case 'lobby': if (!host && netTracks().some(d => d.id === m.track)) { mp.track = m.track; mp.laps = Core.clamp(m.laps | 0, 1, 5); buildRoom(); } break;
      case 'nope': if (host) { Net.drop(id); mp.players = mp.players.filter(x => x.id !== id); roster(); buildRoom(); } else { Net.close(); openOnline(); onErr(netErr(m.why)); } break;   // (the host: just that friend off)
      case 'full': Net.close(); openOnline(); onErr(netErr('full')); break;
      case 'bye': friendGone(true, id); break;
      case 'setup':   // (a friend; only in the room: not while still racing or on the results)
        if (host) break;
        if (screen !== 'online' || race || !netTracks().some(d => d.id === m.track)) Net.send({ t: 'busy', no: m.no }); else netPrepare(m);
        break;
      case 'busy': if (host && mp.setup && m.no === mp.setup.no) { const p = pById(id); if (p) p.in = false; netSkip([id]); } break;
      case 'cancel': if (!host && mp.setup && m.no === mp.setup.no) { mp.setup = null; buildRoom(); } break;
      case 'ready': if (host && mp.setup && m.no === mp.setup.no) { mp.setup.ready.add(id); netMaybeGo(); } break;
      case 'go':   // (also late, e.g. after the app was in the background: that phone just starts late)
        if (!host && mp.setup && m.no === mp.setup.no && Number.isFinite(m.at) && m.at - Net.now() < 10000) {
          const s = mp.setup;
          if (Array.isArray(m.grid)) { const g = m.grid.map(String); s.grid = s.grid.filter(x => g.includes(x)); s.roster = s.roster.filter(p => g.includes(p.id)); }   // (a quick match: without those who did not get ready)
          if (s.grid.includes(mp.me)) netRace(m.at); else { mp.setup = null; buildRoom(); }
        }
        break;
      case 'st':   // a car's state (a friend's own, or passed on by the host with its id)
        if (R && m.no === R.no) netState(host ? id : String(m.id || 'h'), m, host ? id : null);
        break;
      case 'hit': case 'hok': {   // (Realistična: a knock's share for the other car's phone and its receipt, js/trki/splet.js; the host passes a friend's on to the friend it is for, checked, under the sender's id)
        if (!R || m.no !== R.no || R.cv !== 6 || !Core.TRKI_SPLET || !race) break;
        const who = host ? id : String(m.id || 'h'), to = String(m.to);
        if (!host || to === 'h') { netHit(who, m); break; }
        const k = Core.TRKI_SPLET.kopija(m), C = R.cars.get(to);
        if (k && to !== who && R.grid.includes(who) && C && !C.off) Net.sendTo(to, Object.assign(k, { no: R.no, to, id: who }));
        break; }
      case 'sts':   // (a friend, a big grid) the others' states, passed on by the host in one message
        if (!host && R && m.no === R.no && Array.isArray(m.a)) for (const a of m.a) { if (!Array.isArray(a)) continue; const x = stOpen(a); if (typeof x.id === 'string' && x.id !== mp.me) netState(x.id, x, null); }
        break;
      case 'zb': ZB.net(m, host ? id : String(m.id || 'h'), host); break;   // (Zabava: the elimination race online, the host's switch and cuts)
      case 'out': {   // a player has left the race for the room: its car leaves the track (it would stand there in the way)
        const who = host ? id : String(m.id || 'h');
        if (R && m.no === R.no) { if (host) for (const o of R.grid) if (o !== 'h' && o !== id) Net.sendTo(o, { t: 'out', no: m.no, id: who }); carGone(who); }
        if (host) { const p = pById(id); if (p) { p.in = true; roster(); } if (screen === 'online') buildRoom(); }
        else { const p = pById(who); if (p) p.in = true; }
        break;
      }
    }
  }
  // a player is gone (left, or the connection broke). A friend's host gone: the room is over (a race goes on alone). The host: that
  // friend off the list (the others told); in a race its car off the track. A quick match's host left alone in a room that takes
  // nobody more (its race has started): the room is over
  function friendGone(said, id) {
    if (!mp) return;
    const R = mp.race, inRace = !!race, host = mp.role === 'host', p = pById(id), name = p ? p.name : tr('Prijatelj');
    if (!host || (mp.quick && Net.locked && others().length <= 1)) {
      toast(tr(said ? inRace ? 'Prijatelj je zapustil dirko.' : 'Prijatelj je zapustil sobo.' : 'Povezava s prijateljem je prekinjena.'), 3600);
      const many = others().length > 1;
      Net.close(); mp.gone = true; mp.setup = null;
      if (R) for (const k of R.cars.keys()) carGone(k);
      if (!inRace) { const q = mp.quick; openOnline(); onErr(netErr(q ? host ? 'alone' : many ? 'hostleft' : 'left' : said ? 'closed' : 'lost')); }
      return;
    }
    toast(others().length > 1 ? tr(said ? 'Igralec {0} je odšel.' : 'Povezava z igralcem {0} je prekinjena.', name) : tr(said ? inRace ? 'Prijatelj je zapustil dirko.' : 'Prijatelj je zapustil sobo.' : 'Povezava s prijateljem je prekinjena.'), 3600);
    if (said) Net.drop(id);   // (the room stays open; no second message when the friend's phone then closes the line)
    if (mp.ch && mp.ch.on && id in mp.ch.pts) { mp.ch.gone[id] = 1; chSend(); }   // (a championship: its points stay, marked)
    mp.players = mp.players.filter(x => x.id !== id); roster();
    if (mp.setup && mp.setup.grid.includes(id)) netSkip([id]);
    if (R && R.cars.has(id)) { for (const o of R.grid) if (o !== 'h' && o !== id) Net.sendTo(o, { t: 'out', no: R.no, id }); carGone(id); }
    if (!inRace) buildRoom();
  }
  function carGone(id) {   // a player's car off the track: no more states will move it (last in the order if it has not finished)
    const C = mp && mp.race && mp.race.cars.get(id); if (!C) return;
    if (C.fin == null) C.left = true; C.off = true;
    const c = race && race.remotes.find(x => x.netOf.id === id);
    if (c && c.x !== 1e5) { c.x = c.px = 1e5; c.z = c.pz = 1e5; c.vx = c.vz = c.vy = c.vl = c.w = c.latR = c.spin = 0; c.rpm = c.m.idle; if (!c.finished) c.dist = -1e9; }
    if (screen === 'results') netResults();
  }
  function finishOf(id, t) {   // a player's finish time (on the shared clock), as soon as it arrives
    const C = mp.race.cars.get(id), c = race && race.remotes.find(x => x.netOf.id === id);
    if (!C || C.fin != null || !c || !(t > 0)) return;
    C.fin = t; race.netFinish(c, t);
    if (screen === 'results') netResults();
  }
  function buildRoom() {
    if (!mp) return;
    const host = mp.role === 'host', open = Net.open && others().length > 0, busy = !!mp.setup, n = mp.players.length, many = n > 2 || (!mp.quick && host && n < 2);
    const inRoom = others().filter(p => p.in !== false).length, full = n >= Net.room, more = mp.quick && host && !Net.locked && !full;   // (more: others can still come)
    $('on-code-show').textContent = mp.code || '····'; $('on-codebox').classList.toggle('off', !!mp.quick);
    $('on-back').textContent = tr(mp.quick && !open ? 'Prekliči' : 'Nazaj');
    $('on-status').textContent = busy ? tr('Nalagam progo …') : mp.quick && !open ? tr(Net.role === 'guest' ? 'Povezujem se …' : 'Čakam, da se kdo pridruži (prijatelj mora tapniti Počakaj prijatelja) …')
      : mp.quick && host && inRoom && mp.full && full ? tr('Soba je polna ({0}). Dirka se začne …', n)
      : mp.quick && host && inRoom ? tr(more ? 'V sobi vas je {0} od {1}. Dirka se začne, ko je soba polna, ali pa jo začni prej.' : 'V sobi vas je {0}. Izberi progo in začni dirko.', n, Net.room)
      : mp.quick && !host && open ? tr('V sobi vas je {0} od {1}. Dirka se začne, ko je soba polna, ali ko jo gostitelj začne prej.', Math.max(n, 2), Net.room)
      : host ? tr(!mp.code && !mp.quick ? 'Ustvarjam sobo …' : !open ? 'Pošlji to kodo prijateljem (v sobi so lahko štirje). Čakam, da se kdo pridruži …' : !inRoom ? (others().length > 1 ? 'Čakam, da se prijatelji vrnejo v sobo …' : 'Čakam, da se prijatelj vrne v sobo …')
        : others().length > 1 ? 'Prijatelji so v sobi. Izberi progo in začni dirko.' : 'Prijatelj je v sobi. Izberi progo in začni dirko.')
      : (!open ? tr('Povezujem se s sobo {0} …', mp.code) : tr('Povezan. Gostitelj izbere progo in začne dirko.'));
    const M = Core.MODELS[S.car], row = (k, name, car, col, mine) => '<div><span class="dot" style="background:' + hexCss(PLAYER_COLORS[col] || PLAYER_COLORS[0]) + '"></span>' + k + '. ' + esc(name) + (mine ? tr(' (ti)') : '') + ' · ' + esc(car) + '</div>';
    let h = mp.players.map((p, i) => p.id === mp.me ? row(i + 1, S.name || tr('Igralec'), M.name, colNow(), true) : row(i + 1, p.name, modelById(p.car).name, p.color, false)).join('');
    if (!mp.players.some(p => p.id === mp.me)) h = row(n + 1, S.name || tr('Igralec'), M.name, colNow(), true) + h;   // (a friend before the list arrives)
    if (host ? !full && (!mp.quick || !Net.locked) : !n) h += '<div class="wait">' + tr('{0}. čakam …', Math.max(n, 1) + 1) + '</div>';
    $('on-players').innerHTML = h; $('on-players').classList.toggle('many', n > 4);   // (a big room: in columns)
    $('on-mycar').textContent = M.name;
    const ts = $('on-track'), ls = $('on-laps');
    if (!ts.options.length || ts.dataset.lang !== Lang.cur) { ts.innerHTML = netOffer().map(d => '<option value="' + d.id + '">' + esc(Lang.of(d, 'name')) + '</option>').join(''); ts.dataset.lang = Lang.cur; }   // (again in another language)
    if (!ls.options.length || ls.dataset.lang !== Lang.cur) { ls.innerHTML = [1, 2, 3, 4, 5].map(k => '<option value="' + k + '">' + lapWord(k).toLowerCase() + '</option>').join(''); ls.dataset.lang = Lang.cur; }
    const one = !!(Core.TRACKS.find(d => d.id === mp.track) || {}).open;   // (an open road: one run to the top, no laps to choose)
    ts.value = mp.track; ls.value = String(one ? 1 : mp.laps); ts.disabled = !host || busy; ls.disabled = !host || busy || one;
    for (const b of document.querySelectorAll('#on-room [data-act^="net-car-"]')) b.disabled = busy;   // (all phones build the race now)
    $('on-note').textContent = host ? tr(many ? 'Poškodbe in vreme: tvoje nastavitve veljajo za vse.' : 'Poškodbe in vreme: tvoje nastavitve veljajo za oba.') : tr('Poškodbe in vreme: po nastavitvah gostitelja.');
    $('on-go').classList.toggle('off', !host);
    $('on-go').disabled = !open || !inRoom || busy || !!(mp.ch && mp.ch.on && (mp.ch.done || !mp.ch.tracks.length));
    chRoom(host, busy); ZB.room(host, busy);   // (Zabava: the elimination race's switch)
  }
  function netCar(d, cat) {   // my car in the room (the display order; cat: the next category's): the others see it at once
    if (!mp || mp.setup) return;
    S.car = cat ? catStep(d) : carStep(d); save();
    if (mp.role === 'host') { const p = pById('h'); if (p) Object.assign(p, meInfo()); roster(); } else Net.send(me());
    buildRoom();
  }
  function netPick() {   // the host changed the track or the laps
    if (!mp || mp.role !== 'host' || mp.setup) return;
    const id = $('on-track').value, d = netTracks().find(t => t.id === id);
    if (d && id !== mp.track) { mp.track = id; mp.laps = d.laps || LAPS; } else mp.laps = Core.clamp(+$('on-laps').value || 1, 1, 5);
    if (d && d.open) mp.laps = 1;
    Net.send({ t: 'lobby', track: mp.track, laps: mp.laps }); buildRoom();
  }
  // Beg s prijatelji (docs/novosti-e.md, Novost 2): on an open road with traffic one player drives the patrol car, the others run from it.
  // The host's choice (mp.beg: { pol }, set in the room: js/zabava/beg.js netSetup) goes out with the setup: tf 1 (the traffic, the
  // same on every phone: seed), pol (the patrol car's player; one who is not on the grid: the last on it). A private room only
  function netBeg(s) {
    const B = mp.beg || null, d = Core.TRACKS.find(x => x.id === s.track);
    if (!B || mp.quick || !d || !d.open || !d.modes || d.modes.indexOf('traffic') < 0) return { tf: 0, seed: 0, pol: '' };
    return { tf: 1, seed: 1 + Math.floor(Math.random() * 2147483646), pol: s.grid.includes(B.pol) ? B.pol : s.grid[s.grid.length - 1] };
  }
  // host: start. Everyone in the room loads the track (a phone may not answer meanwhile: no "gone" for a while); when all report ready,
  // the start is set 1.2 s ahead on the host's clock. The grid: the players in turn from race to race (the first on the left of the front row)
  function netGo() {
    if (!mp || mp.role !== 'host' || !Net.open || mp.setup) return;
    mp.full = false;
    const C = mp.ch; if (C && C.on) { if (C.done || !C.tracks.length) return; mp.track = C.tracks[C.round]; const d = Core.TRACKS.find(x => x.id === mp.track); if (d && d.open) mp.laps = 1; }   // (a championship: its next race)
    const ins = mp.players.filter(p => p.id === 'h' || (p.in !== false && Net.ids.includes(p.id))).map(p => p.id);
    if (ins.length < 2) return;
    if (mp.quick) Net.lock();   // (a quick match: nobody new comes into a room whose race starts; its place is free for the next room)
    const no = ++mp.no, k = (no - 1) % ins.length, grid = ins.slice(k).concat(ins.slice(0, k));
    ZB.netSetup(grid);   // (Zabava: the elimination race's switch to every phone, the pursuit's patrol car for this grid (mp.beg), before the setup)
    const s = mp.setup = { no, track: mp.track, laps: mp.laps, phys: physOf(), damage: +S.damage, faults: S.faults ? 1 : 0, slip: +S.slip === 2 ? 2 : S.slip ? 1 : 0, rain: 0, hold: +(0.5 + Math.random() * 0.9).toFixed(3), cv: NET_KV && Core.TRKI_SPLET && +S.crV === CR_REAL ? 6 : 0, grid, roster: mp.players.filter(p => grid.includes(p.id)).map(p => Object.assign({ id: p.id, name: p.name, car: p.car, color: p.color, num: p.num }, p.look ? { look: p.look } : {})), ready: new Set() };
    s.rain = S.weather === 'rain' ? 1 : (S.weather === 'random' || S.weather === 'change') && Math.random() < rainPOf(s.track) ? 1 : 0;   // (the host's weather for everyone)
    Object.assign(s, netBeg(s));   // (beg s prijatelji: the traffic and the patrol car)
    for (const id of grid) if (id !== 'h') Net.sendTo(id, { t: 'setup', no, track: s.track, laps: s.laps, phys: s.phys, damage: s.damage, faults: s.faults, slip: s.slip, rain: s.rain, hold: s.hold, cv: s.cv, grid, roster: s.roster, tf: s.tf, seed: s.seed, pol: s.pol });
    Net.hold(NET_PREP); buildRoom();
    ensureTrack(s.track, () => { s.ready.add('h'); netMaybeGo(); });
    setTimeout(() => {
      if (!mp || mp.setup !== s || mp.race) return;
      if (mp.quick && s.ready.has('h') && s.ready.size >= 2) { netSkip(s.grid.filter(id => !s.ready.has(id)), true); return; }   // (a quick match: the race starts with those who are ready)
      netCancel(); toast(tr(s.grid.length > 2 ? 'Nekateri prijatelji se ne odzivajo. Poskusi znova.' : 'Prijatelj se ne odziva. Poskusi znova.'), 3600);
    }, NET_PREP);
  }
  // host, a quick match: the room is full (all in it): the race starts by itself in a moment (the last one in sees the room first)
  function netFull() {
    if (!mp || !mp.quick || mp.role !== 'host' || mp.setup || mp.full || race || mp.players.length < Net.room || others().some(p => p.in === false)) return;
    mp.full = true; buildRoom();
    setTimeout(() => { if (!mp || !mp.full) return; mp.full = false; if (!mp.setup && !race && screen === 'online' && mp.players.length >= Net.room) netGo(); else buildRoom(); }, 3000);
  }
  // host: these players are off the race being prepared (gone, not in the room, or still loading after 45 s: told so, back in the room).
  // A private room calls the race off; a quick match races on with the others, if at least two are left
  function netSkip(ids, tell) {
    const s = mp && mp.setup; if (!s) return;
    if (!mp.quick) { netCancel(); return; }
    for (const id of ids) if (s.grid.includes(id) && tell) Net.sendTo(id, { t: 'cancel', no: s.no });
    s.grid = s.grid.filter(id => !ids.includes(id)); s.roster = s.roster.filter(p => s.grid.includes(p.id));
    if (s.grid.length < 2 || !s.grid.includes('h')) { netCancel(); return; }
    netMaybeGo();
  }
  function netCancel() {   // host: the race being prepared is off (a friend is not in the room, gone, or does not answer)
    const s = mp && mp.setup; if (!s) return;
    mp.setup = null; for (const id of s.grid) if (id !== 'h') Net.sendTo(id, { t: 'cancel', no: s.no });
    buildRoom();
  }
  function netMaybeGo() {
    const s = mp && mp.setup; if (!s || !s.grid.every(id => s.ready.has(id))) return;
    const at = Math.round(Net.now() + 1200);
    for (const id of s.grid) if (id !== 'h') Net.sendTo(id, { t: 'go', no: s.no, at, grid: s.grid });
    netRace(at);
  }
  // a friend: the host starts. Load the track, then say ready (once the clocks are matched)
  function netPrepare(m) {
    const grid = Array.isArray(m.grid) ? m.grid.map(String).slice(0, Net.room) : [], rs = Array.isArray(m.roster) ? m.roster : [];
    mp.setup = { no: m.no, track: m.track, laps: Core.clamp(m.laps | 0, 1, 5), phys: m.phys === 'nova' ? 'nova' : 'cs', damage: Core.clamp(m.damage | 0, 0, 2), faults: m.faults === 1 ? 1 : 0, slip: m.slip === 0 ? 0 : m.slip === 2 ? 2 : 1, rain: m.rain === 1 ? 1 : 0, hold: Core.clamp(+m.hold || 1, 0.5, 1.4), cv: NET_KV && Core.TRKI_SPLET && m.cv === 6 ? 6 : 0,   // (cv: Trki med avti, 6 Realistična, sicer Simulacija)
      grid, roster: rs.filter(p => p && grid.includes(p.id)).map(p => Object.assign(peerOf(p), { id: String(p.id) })),
      tf: m.tf === 1 ? 1 : 0, seed: m.tf === 1 ? (m.seed >>> 0) || 7 : 0, pol: m.tf === 1 && grid.includes(String(m.pol)) ? String(m.pol) : '' };   // (beg s prijatelji: the traffic and the patrol car)
    mp.track = m.track; mp.laps = mp.setup.laps;
    Net.hold(NET_PREP); buildRoom();
    ensureTrack(m.track, () => {
      let n = 0; const ready = () => { if (!mp || !mp.setup || mp.setup.no !== m.no) return; if (Net.synced) Net.send({ t: 'ready', no: m.no }); else if (++n < 450) setTimeout(ready, 100); };   // (without the host's clock the start would be wrong: rather none, the host gives up after 45 s)
      ready();
    });
  }
  function netRace(at) {
    const s = mp.setup; mp.setup = null;
    if (mp.role === 'host') for (const p of mp.players) if (s.grid.includes(p.id)) p.in = false;   // (back in the room when they say so)
    const cars = new Map(); for (const id of s.grid) if (id !== mp.me) cars.set(id, { buf: [], fin: null, left: false, off: false });
    const big = s.grid.length > NET_BIG;   // (a big grid: 10 states a second, 200 ms in the past, the host passes them on in batches)
    mp.race = { no: s.no, at, hold: s.hold, goAt: at + 1300 + 4000 + s.hold * 1000, laps: s.laps, phys: s.phys, damage: s.damage, faults: s.faults, slip: s.slip, rain: s.rain, cv: s.cv || 0, grid: s.grid, tf: s.tf || 0, seed: s.seed || 0, pol: s.pol || '', roster: s.roster || mp.players.filter(p => s.grid.includes(p.id)), cars, sendT: -1e9, late: null, mine: null,
      big, iv: big ? 100 : 50, lag: big ? 200 : 100, fwd: [], fwdT: -1e9, sent: new Map() };
    Net.fixClock(true);   // (the clock as it was at the start, until the race is over)
    Net.hold(30000);   // (the watchdog's patience anew: the one from the setup can be used up by a slow phone's track, and now it builds its race, silent again; also one frozen just before the start, e.g. switched away, still joins late)
    newRace();
  }
  // the start numbers of an online race: each player's own, the later ones in the room's order moved on when taken
  function netNums(R) {
    const out = {}, used = new Set();
    for (const p of R.roster.slice().sort((a, b) => idOrd(a.id) - idOrd(b.id))) { let n = p.id === mp.me ? carNum() : p.num | 0 || 1; while (used.has(n)) n = n % 99 + 1; used.add(n); out[p.id] = n; }
    return out;
  }
  // a car's state (a friend's own, or passed on by the host): into its buffer. The host passes a friend's (from: its id) on to the
  // others: at once, or on a big grid with the next batch (netFrame)
  function netState(who, m, from) {
    const R = mp.race;
    if (from) { if (R.big) R.fwd.push(Object.assign({}, m, { id: who })); else for (const o of R.grid) if (o !== 'h' && o !== from) Net.sendTo(o, Object.assign({}, m, { id: who })); }
    const C = R.cars.get(who); if (C && !C.off) { C.buf.push(m); if (C.buf.length > 40) C.buf.shift(); if (m.ft != null) finishOf(who, +m.ft); }
  }
  // a big grid's batch: the states as arrays of their values in this order (a third of the size of the same states with their names)
  const ST_KEYS = ['id', 'k', 'x', 'z', 'y', 'h', 'vx', 'vz', 'vy', 'w', 'vl', 'a', 'd', 'b', 'hb', 'th', 'g', 'rp', 'ax', 'ry', 'gr', 'bs', 'cb', 'ws', 'lr', 'be', 'sp', 'lk', 'sf', 'di', 'lp', 'ft', 'tl', 'tl2'];   // (tl, tl2 last: an older phone's state is shorter; tl2 a road train's second tank)
  const stPack = (m) => ST_KEYS.map(k => (m[k] === undefined ? null : m[k]));
  const stOpen = (a) => { const o = {}; for (let i = 0; i < ST_KEYS.length; i++) o[ST_KEYS[i]] = a[i]; return o; };
  // host, a big grid: what came in since the last batch (and its own state) on to every friend, in one message each (every 50 ms at
  // most). A car over 350 m from that friend's: only its newest state, at most every 300 ms (it is far: seen less, if at all)
  const FAR = 350, FAR_IV = 300;
  function netBatch(now) {
    const R = mp.race; if (!R.fwd.length || now - R.fwdT < 50) return;
    R.fwdT = now; const F = R.fwd; R.fwd = [];
    for (const id of R.grid) {
      if (id === 'h' || (R.cars.get(id) || {}).off) continue;
      const B = (R.cars.get(id) || {}).buf || [], me = B[B.length - 1], sent = R.sent.get(id) || new Map(), out = [], far = new Set();
      for (let i = F.length - 1; i >= 0; i--) {   // (the newest first: a far car's newest)
        const x = F[i]; if (x.id === id) continue;
        if (me && Math.hypot(x.x - me.x, x.z - me.z) > FAR) { if (far.has(x.id) || now - (sent.get(x.id) || -1e9) < FAR_IV) continue; far.add(x.id); }
        out.push(x);
      }
      if (!out.length || !Net.sendFresh(id, { t: 'sts', no: R.no, a: out.reverse().map(stPack) })) continue;   // (a line that is behind: none this time)
      for (const x of out) sent.set(x.id, now); R.sent.set(id, sent);
    }
  }
  // every frame of an online race, after its steps: my car to the others (20 times a second, 10 on a big grid; with no speed while this
  // phone does not drive it: paused, turned the wrong way), and the others' cars placed from their states
  const r2 = (v) => Math.round((v || 0) * 100) / 100, r3 = (v) => Math.round((v || 0) * 1000) / 1000;
  function netFrame(still) {
    const R = mp.race, P = race.player, now = Net.now(), v = still ? 0 : 1;
    R.frameT = now;
    if (now - R.sendT >= R.iv) {
      R.sendT = now;
      const m = { t: 'st', no: R.no, k: Math.round(now), x: r2(P.x), z: r2(P.z), y: r2(P.y), h: r3(P.h), vx: r2(P.vx * v), vz: r2(P.vz * v), vy: r2(P.vy * v), w: r3(P.w * v), vl: r2(P.vl * v),
        a: r2(P.air), d: r3(P.delta), b: r2(P.inBrk), hb: r2(P.inHand), th: r2(P.inThr * v), g: P.gear | 0, rp: Math.round(still ? P.m.idle : P.rpm), ax: r2(P.axF), ry: r2(P.roadY), gr: r3(P.gradeNow),
        bs: r3(P.bankSl), cb: P.onCurb ? 1 : 0, ws: P.ws.join(''), lr: r2(P.latR * v), be: r3(P.beta), sp: r2(P.spin * v), lk: P.lock && !still ? 1 : 0, sf: r2(P.slipF * v),
        di: r2(P.dist), lp: P.lap | 0, ft: R.mine, pg: P.pitG ? 1 : 0 };   // (pg: a ghost on the pit road, Race.pitStep: the friend's phone skips the same contacts)
      if (P.tl) m.tl = r3(P.tl.rel); if (P.tl && P.tl.next) m.tl2 = r3(P.tl.next.rel);   // (a semi-trailer's angle to the tractor: the friend's phone poses it, Core.tlPose; docs/titan-cisterna.md)
      if (mp.role === 'host') { m.id = 'h'; if (R.big) R.fwd.push(m); else for (const id of R.grid) if (id !== 'h') Net.sendTo(id, m); } else Net.send(m);
    }
    if (R.big && mp.role === 'host') netBatch(now);
    if (R.cv === 6 && Core.TRKI_SPLET) for (const h of Core.TRKI_SPLET.poslji(race, now)) netTo(h.to, h);   // (Realistična: the other car's share of each knock this phone decided, again until it says it has it)
    for (const c of race.remotes) { const C = R.cars.get(c.netOf.id); if (C && !C.off && C.buf.length) netPlace(c, C.buf, now, R.lag); }
  }
  // a message for one player of the race (a knock, its receipt): the host straight to it, a friend through the host (onNet 'hit')
  function netTo(to, m) { m.no = mp.race.no; m.to = to; if (mp.role !== 'host') Net.send(m); else if (to !== 'h' && mp.race.grid.includes(to)) { m.id = 'h'; Net.sendTo(to, m); } }
  // a knock's share from the phone that decided it (who), or its receipt of one of mine (js/trki/splet.js: checked and bounded there, a double or
  // a late one answered but not taken; Race.step takes the share)
  function netHit(who, m) {
    const TS = Core.TRKI_SPLET, C = mp.race.cars.get(who), c = race && race.remotes.find(x => x.netOf.id === who);
    if (!c || !C || C.off) return;
    if (m.t === 'hok') { TS.potrjen(race, m, who); return; }
    if (TS.sprejmi(race, m, Net.now(), race.player, c)) netTo(who, { t: 'hok', k: m.k, od: m.od, za: m.za });
  }
  function netPlace(c, B, now, lag) {
    const t = now - lag;   // the friend 100 ms in the past (a big grid: 200 ms): nearly always between two received states
    while (B.length > 2 && B[1].k <= t) B.shift();
    let a = B[0], b = B[1] && B[1].k > a.k ? B[1] : null;
    if (b && t >= b.k) { a = b; b = null; }   // (late states: on from the newest one)
    const k = b ? Core.clamp((t - a.k) / (b.k - a.k), 0, 1) : 0, ex = !b && t > a.k ? Math.min(0.25, (t - a.k) / 1000) : 0;   // (no newer state yet: on along its speed for a moment)
    const L = (p) => (b ? a[p] + (b[p] - a[p]) * k : a[p]), n = b && k > 0.5 ? b : a;
    c.x = c.px = L('x') + a.vx * ex; c.z = c.pz = L('z') + a.vz * ex; c.y = c.py = L('y') + a.vy * ex;
    c.h = c.ph = a.h + (b ? Core.wrapPi(b.h - a.h) * k : 0) + a.w * ex;
    c.vx = L('vx'); c.vz = L('vz'); c.vy = L('vy'); c.w = L('w'); c.vl = L('vl'); c.air = n.a; c.delta = L('d'); c.inBrk = n.b; c.inHand = n.hb; c.inThr = n.th; c.gear = n.g; c.rpm = L('rp');   // (its speed follows from vx, vz)
    c.axF = L('ax'); c.roadY = L('ry'); c.gradeNow = L('gr'); c.bankSl = L('bs'); c.onCurb = n.cb; for (let i = 0; i < 4; i++) c.ws[i] = +(n.ws || '')[i] || 0;
    c.latR = L('lr'); c.beta = L('be'); c.spin = L('sp'); c.lock = n.lk; c.slipF = L('sf');   // (for the smoke, skid marks and dust)
    c.netPG = n.pg == null ? null : n.pg ? 1 : 0;   // (on the pit road its phone's way: Race.step)
    if (c.tl) Core.tlPose(c, b && b.tl != null && a.tl != null ? L('tl') : n.tl, track, b && b.tl2 != null && a.tl2 != null ? L('tl2') : n.tl2);   // (its semi-trailer at its angle, on the road; never simulated here: the AI and the traffic see its tractor)
    if (!b && t - a.k > lag + 150) { c.vx = c.vz = c.vy = c.w = c.vl = c.latR = c.spin = c.slipF = c.inThr = 0; c.lock = 0; c.rpm = c.m.idle; }   // (no word from it for a while: it stands, also for a bump)
    const z = B[B.length - 1]; c.dist = z.di; c.lap = z.lp;
    if (Core.TRKI_SPLET) Core.TRKI_SPLET.zamik(c, (now - (b ? a.k + (b.k - a.k) * k : a.k + ex * 1000)) / 1000, !b && t - a.k > lag + 150 ? a : null, now - a.k);   // (how far in the past it stands: a knock with it reckons it on to now; stopped above for an old state: its last known speed, for the knock only)
  }
  // my finish on the shared clock, right after the step that crossed the line: the race is at the clock's time now less what
  // still waits in acc, and the line was crossed race.time - finishTime before that. The race's own order follows that clock too
  function netMyFinish() {
    const R = mp.race, P = race.player;
    R.mine = +((Net.now() - acc * 1000 - R.goAt) / 1000 - (race.time - P.finishTime)).toFixed(3);
    race.netFinish(P, R.mine);
  }
  const PLACE_W = ['Zmaga!', 'Drugi', 'Tretji', 'Četrti'];
  const ZB_OUT = 50000;   // (Zabava: the elimination race online: a player out has 100000 s less the time it went out as its finish, so the results order them; shown as Izpadel)
  function netResults() {
    const R = mp.race, P = race.player, M = Core.MODELS[S.car]; $('res-laps').classList.add('off');
    phase = 'done'; Sfx.setRunning(false);
    const rows = [{ me: true, name: S.name || tr('Igralec'), car: M.name, col: colNow(), t: R.mine, best: P.lapTimes.length ? Math.min(...P.lapTimes) : NaN }];
    for (const c of race.remotes) { const C = R.cars.get(c.netOf.id) || {}; rows.push({ me: false, name: c.name, car: c.m.name, color: c.color, t: C.fin, left: C.left && C.fin == null }); }
    rows.sort((a, b) => (a.t == null) - (b.t == null) || a.t - b.t);
    const zr = ZB.netRes();   // (Zabava: a mode with results of its own, the pursuit with friends: who won, whether it is still on, its table)
    const myPos = rows.findIndex(r => r.me) + 1, waiting = zr ? zr.waiting : rows.some(r => !r.me && r.t == null && !r.left), two = rows.length === 2, other = rows.find(r => !r.me);
    if (!stRun.done && R.mine != null) { stRun.done = true; st.online++; st.races++; achGet('online'); stSave(); }
    if (!stRun.onWin && !waiting && R.mine != null) { stRun.onWin = true; if (zr ? zr.win : myPos === 1) { st.wins++; stSave(); } }   // (the win once the friends are in too)
    $('res-head').classList.remove('tt'); $('res-tt').classList.add('off'); $('res-table').querySelector('thead').innerHTML = resHead();
    $('res-pos').textContent = waiting && rows.slice(0, myPos - 1).every(r => r.t != null) && myPos === 1 ? '…' : Lang.ord(myPos);
    $('res-title').textContent = tr(waiting && myPos === 1 ? 'Cilj!' : PLACE_W[myPos - 1] || 'Cilj!');
    $('res-sub').textContent = (R.mine >= ZB_OUT ? tr('Izpadel si po {0}.', fmt(2 * ZB_OUT - R.mine, true)) : tr('Čas dirke {0}', fmt(R.mine, true)) + '.') + (waiting ? tr(two ? ' Čakam, da prijatelj pripelje v cilj …' : ' Čakam, da prijatelji pripeljejo v cilj …') : two ? (other.left ? tr(' Prijatelj je dirko zapustil.') : tr(' Razlika {0}.', fmt(Math.abs(other.t - R.mine), true)))
      : myPos > 1 && rows[0].t != null ? tr(' Zaostanek za zmagovalcem {0}.', fmt(R.mine - rows[0].t, true)) : '');
    $('res-table').querySelector('tbody').innerHTML = rows.map((r, i) => '<tr class="' + (r.me ? 'me' : '') + '"><td>' + (r.t == null ? '–' : i + 1) + '</td><td><span class="dot" style="background:' + hexCss(r.me ? PLAYER_COLORS[r.col] : r.color) + '"></span>' + esc(r.name) + (r.me ? tr(' (ti)') : '') + '</td><td>' + esc(r.car) + '</td><td>' +
      (r.t != null ? (r.t >= ZB_OUT ? tr('Izpadel') : fmt(r.t, true)) : tr(r.left ? 'odšel' : 'vozi …')) + '</td><td>' + (r.me ? fmt(r.best, true) : '') + '</td></tr>').join('');
    if (zr) zr.draw();   // (its own head and table over the race's)
    const back = $('res-restart'); back.textContent = tr(!mp.err && !mp.gone && (mp.role === 'host' || Net.open) ? 'Nazaj v sobo' : 'Dirka s prijateljem'); back.dataset.act = 'net-room';
    if (mp.role === 'host' && !waiting && R.mine != null) chAward();   // (a championship: the points once everyone is in)
    chResults();
    showScreen('results');
  }
  // after the race: back to the room (the host picks the next track), or, if the room is gone, to the start of Dirka s prijateljem
  function netRoom() {
    netTap();
    const alive = mp && !mp.err && Net.open && (mp.role === 'host' || !mp.gone);
    if (mp && mp.role === 'host' && mp.race) chAward();   // (back before everyone was in: the points for those who were)
    if (alive && mp.race) { if (mp.role === 'host') { for (const id of mp.race.grid) if (id !== 'h') Net.sendTo(id, { t: 'out', no: mp.race.no, id: 'h' }); } else Net.send({ t: 'out', no: mp.race.no }); }
    leaveRace();
    if (!mp || mp.err || ((mp.role === 'guest' || mp.gone) && !alive)) { const e = mp && (mp.err || (mp.gone && mp.role === 'host' ? 'alone' : '')); mp = null; Net.close(); openOnline(); if (e) onErr(netErr(e)); return; }   // (a quick match's host left alone: the room is over)
    mp.race = null; mp.setup = null; const pm = pById(mp.me); if (pm) pm.in = true;
    if (mp.role === 'host') roster();
    $('on-pick').classList.add('off'); $('on-room').classList.remove('off');
    showScreen('online'); buildRoom();
  }

  /* ---------------- a championship over the internet (the room: Prvenstvo) ----------------
     The host switches it on and lists its tracks (the one chosen in the room is added, up to eight; changed only before the first race).
     The races run in that order, each started by the host from the room as before. At the end of each one the host gives the points by
     the finishing order (25, 18, 15, ...: those who did not get to the line none) and sends the standings round; every phone shows them
     under the race's results and in the room. A player who leaves keeps the points (marked: odšel); one who comes later starts from
     nothing. After the last race the champion; the host can start a new one with the same tracks. */
  const CH_MAX = 8;
  function chClean(o) {   // the championship as a friend gets it (checked); null: none
    if (!isObj(o) || !o.on || !Array.isArray(o.tracks)) return null;
    const num = (x) => (typeof x === 'number' && isFinite(x) ? Math.max(0, Math.round(x)) : 0), map = (x, f) => { const r = {}; if (isObj(x)) for (const k of Object.keys(x).slice(0, 8)) if (/^[\w-]{1,12}$/.test(k)) r[k] = f(x[k]); return r; };
    const tracks = o.tracks.filter(id => netTracks().some(d => d.id === id)).slice(0, CH_MAX);
    return { on: true, tracks, round: Core.clamp(num(o.round), 0, tracks.length), pts: map(o.pts, num), last: map(o.last, num), names: map(o.names, (v) => cleanName(v) || tr('Prijatelj')), gone: map(o.gone, () => 1), done: !!o.done };
  }
  function chSend() { if (mp && mp.role === 'host') for (const id of Net.ids) Net.sendTo(id, { t: 'champ', ch: mp.ch }); }
  function chSet(on) {   // host: the championship on (the track chosen in the room its first race) or off
    if (!mp || mp.role !== 'host' || mp.setup || mp.race) return;
    mp.ch = on ? { on: true, tracks: [mp.track], round: 0, pts: {}, last: {}, names: {}, gone: {}, done: false } : null;
    chSend(); buildRoom();
  }
  function chAdd() { const C = mp && mp.ch; if (!C || mp.role !== 'host' || C.round > 0 || C.tracks.length >= CH_MAX) return; C.tracks.push($('on-track').value || mp.track); chSend(); buildRoom(); }
  function chDel(i) { const C = mp && mp.ch; if (!C || mp.role !== 'host' || C.round > 0 || !(i >= 0 && i < C.tracks.length)) return; C.tracks.splice(i, 1); if (C.tracks.length) mp.track = C.tracks[0]; chSend(); buildRoom(); }
  function chNew() { const C = mp && mp.ch; if (!C || mp.role !== 'host' || !C.done) return; Object.assign(C, { round: 0, pts: {}, last: {}, names: {}, gone: {}, done: false }); mp.track = C.tracks[0]; chSend(); buildRoom(); }
  function chAward() {   // host: a race of the championship is over: the points by the finishing order, the round counted, the standings round
    const C = mp && mp.ch, R = mp && mp.race; if (!C || !C.on || C.done || !R || R.awarded) return;
    R.awarded = true;
    const rows = [{ id: mp.me, t: R.mine }].concat([...R.cars].map(([id, X]) => ({ id, t: X.fin }))).filter(r => r.t != null).sort((a, b) => a.t - b.t);
    C.last = {};
    for (const id of R.grid) { if (!(id in C.pts)) C.pts[id] = 0; const p = pById(id) || (R.roster || []).find(x => x.id === id); if (p) C.names[id] = id === mp.me ? S.name || tr('Igralec') : p.name; }
    rows.forEach((r, i) => { const p = Core.CHAMP_PTS[i] || 0; C.pts[r.id] += p; C.last[r.id] = p; });
    C.round++; if (C.round >= C.tracks.length) C.done = true; else mp.track = C.tracks[C.round];
    chSend();
  }
  function chTable(C) {   // the standings: the place, the driver (ti; odšel), the points (+ the last race's)
    const ids = Object.keys(C.pts).sort((a, b) => C.pts[b] - C.pts[a] || (C.names[a] || '').localeCompare(C.names[b] || ''));
    return '<table class="ltab ch-tab"><thead><tr><th>#</th><th>' + tr('Voznik') + '</th><th>' + tr('Točke') + '</th></tr></thead><tbody>' + ids.map((id, i) =>
      '<tr class="' + (id === mp.me ? 'me' : '') + '"><td>' + (i + 1) + '</td><td class="nm">' + esc(id === mp.me ? tr('Ti') : C.names[id] || '?') + (C.gone[id] ? ' <small>(' + tr('odšel') + ')</small>' : '') + '</td><td>' + C.pts[id] + (C.last[id] ? ' <small class="fast">+' + C.last[id] + '</small>' : '') + '</td></tr>').join('') + '</tbody></table>';
  }
  const chChampion = (C) => { const ids = Object.keys(C.pts).sort((a, b) => C.pts[b] - C.pts[a]); return ids.length ? (ids[0] === mp.me ? tr('Ti') : C.names[ids[0]] || '?') : ''; };
  function chResults() {   // under the race's results: the championship after this race (once the host has counted it)
    const el = $('res-ch'), C = mp && mp.ch;
    if (!C || !C.on || !(C.round > 0)) { el.classList.add('off'); el.innerHTML = ''; return; }
    el.innerHTML = '<p class="ltab-h">' + (C.done ? tr('Prvenstvo · končno stanje · prvak: {0}', esc(chChampion(C))) : tr('Prvenstvo · po {0}. dirki od {1}', C.round, C.tracks.length)) + '</p>' + chTable(C);
    el.classList.remove('off');
  }
  function chRoom(host, busy) {   // the room: the championship's switch (the host), its tracks (done, next) and the standings
    const C = mp.ch, on = !!(C && C.on), el = $('on-ch');
    for (const b of $('on-chseg').children) { b.classList.toggle('sel', (b.dataset.act === 'net-ch-on') === on); b.disabled = !host || busy || !!mp.race; }
    $('on-chrow').classList.toggle('off', !host && !on);
    $('on-go').textContent = on && !C.done && C.tracks.length ? tr('Začni dirko {0}/{1}', C.round + 1, C.tracks.length) : tr('Začni dirko');
    $('on-track').disabled = $('on-track').disabled || (on && C.round > 0);
    if (!on) { el.classList.add('off'); el.innerHTML = ''; return; }
    const edit = host && C.round === 0 && !busy;
    let h = '<ol class="on-ch-tracks">' + C.tracks.map((id, i) => '<li class="' + (i < C.round ? 'done' : i === C.round && !C.done ? 'next' : '') + '">' + esc(Lang.of(Core.TRACKS.find(d => d.id === id), 'name')) +
      (edit ? ' <button class="btn mini" data-act="net-ch-del" data-i="' + i + '" aria-label="' + tr('Odstrani') + '">\u2715</button>' : '') + '</li>').join('') + '</ol>';
    if (edit && C.tracks.length < CH_MAX) h += '<button class="btn mini" data-act="net-ch-add">' + tr('Dodaj izbrano progo') + '</button>';
    if (C.round > 0) h += '<p class="ltab-h">' + (C.done ? tr('Prvenstvo · končno stanje · prvak: {0}', esc(chChampion(C))) : tr('Prvenstvo · po {0}. dirki od {1}', C.round, C.tracks.length)) + '</p>' + chTable(C);
    if (C.done && host) h += '<button class="btn mini" data-act="net-ch-new">' + tr('Novo prvenstvo') + '</button>';
    el.innerHTML = h; el.classList.remove('off');
  }

  /* ---------------- gamepad on the menus (Input.padRead: this frame's presses) ---------------- */
  // The stick or the d-pad moves a highlight to the nearest button that way, A presses it, B goes back (Nazaj, Glavni meni; from the
  // pause back to the race), Start presses the screen's main button, LB / RB page through the cars. In a race the buttons bound in
  // Kontrole (by default Start pauses, View / Select changes the camera and Y puts a stuck car back on the track).
  let padSel = null, padScreen = '';
  const PAD_SEL = 'button, select, input[type="range"], div.track-card[role="button"]';   // (a track card with several modes is a div, not a button)
  const padVisible = (el) => !!el && el.isConnected && el.offsetParent !== null && !el.disabled && !el.closest('.off');
  const padScr = () => { const sc = document.querySelector('.screen.show'); return menuOn && sc && sc.id === 's-menu' ? Menu.padRoot() : sc; };   // (the menu is in a shadow root: its own buttons, or its intro's or sheet's)
  const padFind = (sel) => { const sc = padScr(); return sc ? [...sc.querySelectorAll(sel)].find(padVisible) || null : null; };
  function padItems() { const sc = padScr(); return sc ? [...sc.querySelectorAll(PAD_SEL)].filter(padVisible) : []; }
  function padFocus(el) {
    if (padSel) padSel.classList.remove('pad-focus');
    padSel = el || null;
    if (padSel) { padSel.classList.add('pad-focus'); try { padSel.scrollIntoView({ block: 'nearest', inline: 'nearest' }); } catch (_) { } }
  }
  const padHome = () => padFind('.track-card.sel, .ch-card.sel, .btn.primary, .go, .mode[aria-current="true"]') || padItems()[0] || null;   // (the chosen track or series, else the main button)
  function padMove(dir) {
    const items = padItems(); if (!items.length) return;
    if (!items.includes(padSel)) { padFocus(padHome()); return; }
    const h = dir === 'left' || dir === 'right';
    // a track card in a list on its side (one row): left / right the card before / after it in the list, not a button that the options
    // below it reach into (on a low screen the row is squeezed and the options overlap the cards' lower part)
    const lst = h && padSel.classList.contains('track-card') && padSel.closest('.track-list');
    if (lst && getComputedStyle(lst).flexDirection === 'row') {
      const cards = [...lst.querySelectorAll('.track-card')].filter(e => items.includes(e)), i = cards.indexOf(padSel), nx = cards[i + (dir === 'left' ? -1 : 1)];
      if (nx) { padFocus(nx); return; }
    }
    const r0 = padSel.getBoundingClientRect(), x0 = r0.left + r0.width / 2, y0 = r0.top + r0.height / 2;
    // the nearest that way: first among those within about 55 degrees of it (a wide card's neighbour before a button just beside and
    // below it), else any that way
    let best = null;
    for (const cone of [true, false]) {
      let bd = Infinity;
      for (const el of items) {
        if (el === padSel) continue;
        const r = el.getBoundingClientRect(), dx = r.left + r.width / 2 - x0, dy = r.top + r.height / 2 - y0;
        const main = dir === 'left' ? -dx : dir === 'right' ? dx : dir === 'up' ? -dy : dy, perp = h ? Math.abs(dy) : Math.abs(dx), d = main + perp * 2.5;
        if (main > 4 && (!cone || perp <= main * 1.45) && d < bd) { bd = d; best = el; }
      }
      if (best) break;
    }
    if (best) padFocus(best);
  }
  // X / Y on a car picker: the category before / after (the car screen; the championship's and the online picker: their next car in it)
  function padCat(d) {
    if (screen === 'car') { Sfx.click(); pickCar(catStep(d)); }
    else if (screen === 'champ' && padFind('[data-act="champ-car-next"]')) { Sfx.click(); S.car = catStep(d, (m) => bought(m.id)); save(); buildChampScreen(); }
    else if (screen === 'online' && padFind('[data-act="net-car-next"]')) { Sfx.click(); netCar(d, true); }
  }
  function padFrame(dt) {
    const P = Input.padRead(dt);
    if (photo) photoPad(dt);
    if (pkF.on && P.pressed.length && screen === 'none' && !paused) { pkFlySkip(); return; }   // (any button: the flyover skipped)
    if (screen === 'ctrl') { ctlFrame(dt); if (ctlWait) return; }   // (Kontrole: a button or an axis being found: not the menus')
    if (P.on && (screen !== padScreen || (padSel && !padSel.isConnected))) { padScreen = screen; padFocus(screen === 'none' ? null : padHome()); }   // (a new screen, or its list drawn again: the highlight on the main button or the chosen item)
    const sc0 = screen;
    for (const k of P.pressed) {
      if (Napake.padKey(k)) continue;   // (the question at leaving a race, js/napake.js: its own while it is up)
      if (k[0] === '@') {   // racing: the buttons bound to the pause, the camera, the rescue (not when the same press works a menu)
        if (sc0 !== 'none' || screen !== 'none') continue;
        if (k === '@pause' && bg === 'race') { pause(); break; }
        if (k === '@rescue' && !$('btn-rescue').classList.contains('off')) $('btn-rescue').click();
        continue;
      }
      if (k === 'back' && sc0 === 'none' && screen === 'none' && bg === 'race' && !replay) { Napake.flag('pad'); continue; }   // (Select / Back: a flag, Orodje za napake)
      if (screen === 'none') { if (cst.on && bg === 'race') stopNav(k === 'a' ? 'ok' : k); continue; }   // (racing: the custom stop's panel, the d-pad and A)
      if (menuOn && (screen === 'title' || screen === 'track') && Menu.padKey(k)) continue;   // (the new menu: B, Start, LB and RB are its own)
      if (k === 'start') { const m = padFind('.btn.primary, .go'); if (m) m.click(); }
      else if (k === 'a') { if (padItems().includes(padSel)) { if (padSel.tagName === 'BUTTON' || padSel.getAttribute('role') === 'button') padSel.click(); else padSel.focus(); } else padFocus(padHome()); }
      else if (k === 'b') { const bk = padFind('[data-act="resume"], .btn.ghost[data-act], [data-act="settings-done"], [data-act="upg-done"], [data-act="ctrl-done"]'); if (bk) bk.click(); }
      else if (k === 'lb' || k === 'rb') { const el = padFind(k === 'lb' ? '[data-act$="car-prev"]' : '[data-act$="car-next"]'); if (el) el.click(); }
      else if (k === 'x' || k === 'y') padCat(k === 'x' ? -1 : 1);
      else if (k === 'up' || k === 'down' || k === 'left' || k === 'right') padMove(k);
    }
  }

  /* ---------------- Kontrole (from Nastavitve): the keys for each action (two each); for the pad or the wheel connected its steering axis
     (found by turning it right, with its dead zone, the share of the axis for full lock, the curve, turned the other way) and its pedals
     and buttons (found by pressing them: a button, or an axis measured where it is pressed down and where it rests once let go). Kept in
     the browser (tdgp-ctrl: { keys: { act: [code, code] }, lbl: { code: the key's name }, pads: { device: binding }, dev }); Ponastavi:
     the defaults of the page shown. ---------------- */
  const CTL_KEY = 'tdgp-ctrl';
  const CTL_KEYS = [['left', 'Levo'], ['right', 'Desno'], ['gas', 'Plin'], ['brake', 'Zavora'], ['pause', 'Pavza'], ['tyre', 'Gume za postanek'], ['replay', 'Posnetek do sem'], ['flag', 'Zastavica (napaka)'], ['dev', 'Prikaz za razvijalca'], ['fps', 'Števec sličic']];
  const CTL_PAD = [['gas', 'Plin'], ['brake', 'Zavora'], ['pause', 'Pavza'], ['rescue', 'Nazaj na progo']];
  let ctl = { keys: null, lbl: {}, pads: {}, dev: '' }, ctlTab = 'keys', ctlWait = null;
  const ctlInOk = (q) => isObj(q) && Number.isInteger(q.i) && q.i >= 0 && q.i < 64 && (q.t === 'b' || (q.t === 'a' && isFinite(q.lo) && isFinite(q.hi) && q.lo !== q.hi));
  const ctlPadOk = (b) => isObj(b) && isObj(b.steer) && Number.isInteger(b.steer.i) && b.steer.i >= 0 && b.steer.i < 64 && ['dz', 'rng', 'cur'].every(k => isFinite(b.steer[k])) &&
    CTL_PAD.every(([a]) => Array.isArray(b[a]) && b[a].length <= 2 && b[a].every(ctlInOk));
  function ctlLoad() {
    try { const o = JSON.parse(localStorage.getItem(CTL_KEY) || 'null');
      if (isObj(o)) { const K = {}; if (isObj(o.keys)) for (const [a] of CTL_KEYS) if (Array.isArray(o.keys[a])) K[a] = o.keys[a].slice(0, 2).map(c => (typeof c === 'string' && /^[\w]{0,24}$/.test(c) ? c : ''));
        const P = {}; if (isObj(o.pads)) for (const id of Object.keys(o.pads).slice(0, 16)) if (ctlPadOk(o.pads[id])) { P[id] = o.pads[id]; delete P[id].drift; }   // (the handbrake's old binding: gone)
        const L = {}; if (isObj(o.lbl)) for (const c of Object.keys(o.lbl).slice(0, 64)) if (typeof o.lbl[c] === 'string' && o.lbl[c].length <= 4) L[c] = o.lbl[c];
        ctl = { keys: Object.keys(K).length ? K : null, lbl: L, pads: P, dev: typeof o.dev === 'string' ? o.dev : '' }; } } catch (_) { }
    Input.setKeys(ctl.keys); Input.setPads(ctl.pads, ctl.dev);
  }
  function ctlSave() { Shramba.keep(CTL_KEY, JSON.stringify(ctl)); Input.setKeys(ctl.keys); Input.setPads(ctl.pads, ctl.dev); }
  function keyName(code) {
    if (!code) return '\u2014';
    if (ctl.lbl[code]) return ctl.lbl[code];
    const m = /^(?:Key|Digit)(\w)$/.exec(code); if (m) return m[1];
    const N = { ArrowLeft: '\u2190', ArrowRight: '\u2192', ArrowUp: '\u2191', ArrowDown: '\u2193', Space: tr('Preslednica'), Escape: 'Esc', Enter: 'Enter', Tab: 'Tab', ShiftLeft: 'Shift', ShiftRight: tr('Desni Shift'), ControlLeft: 'Ctrl', ControlRight: tr('Desni Ctrl'), AltLeft: 'Alt', AltRight: 'AltGr' };
    return N[code] || code.replace(/^Numpad/, 'Num ');
  }
  function ctlSetKey(a, i, code, key) {   // a key for an action (taken from any other it was on); '' none
    const K = {}; for (const [b] of CTL_KEYS) K[b] = Input.keyMap[b].slice();
    if (code) for (const b in K) K[b] = K[b].map(c => (c === code ? '' : c));
    K[a][i] = code; ctl.keys = K;
    if (code && key && key.length === 1 && key !== ' ') ctl.lbl[code] = key.toUpperCase(); 
    ctlSave();
  }
  const devName = (id) => String(id || '').replace(/\s*\((?:STANDARD GAMEPAD|Vendor)[^)]*\)/gi, '').trim().slice(0, 40) || '?';
  const inName = (q) => (!q ? '\u2014' : q.t === 'a' ? tr('Os {0}', q.i) + (q.hi > q.lo ? ' +' : ' \u2212') : tr('Gumb {0}', q.i));
  const ctlPadOf = (r) => JSON.parse(JSON.stringify(ctl.pads[r.id] || r.def));
  function ctlPadSet(r, B) { ctl.pads[r.id] = B; ctlSave(); }
  function ctlBuild() {
    for (const b of $('ctrl-tabs').children) b.classList.toggle('sel', b.dataset.v === ctlTab);
    const W = ctlWait, waitOn = (k, a, i) => !!W && W.kind === k && W.a === a && W.i === i;
    let h = '', note = '';
    if (ctlTab === 'keys') {
      const K = Input.keyMap;
      h = CTL_KEYS.map(([a, nm]) => '<div class="row ctl-row"><span class="rlbl">' + esc(tr(nm)) + '</span>' + [0, 1].map(i =>
        '<button class="btn mini ctl-in' + (waitOn('key', a, i) ? ' wait' : '') + '" data-act="ctl-key" data-a="' + a + '" data-i="' + i + '">' + esc(waitOn('key', a, i) ? tr('Pritisni tipko …') : keyName(K[a][i])) + '</button>').join('') + '</div>').join('');
      note = tr('Tapni polje in pritisni tipko. Esc prekliče, Backspace izbriše.');
    } else {
      const r = Input.padRaw();
      if (!r) { h = '<p class="desc">' + esc(tr('Ni povezanega ploščka ali volana. Poveži ga in pritisni gumb na njem.')) + '</p>'; }
      else {
        const B = ctlPadOf(r), St = B.steer, n = Input.padList().length, wS = waitOn('pad', 'steer', 0);
        h += '<div class="row ctl-row"><span class="rlbl">' + esc(tr(r.wheel ? 'Volan' : 'Plošček')) + '</span><span class="ctl-dev">' + esc(devName(r.id)) + '</span>' + (n > 1 ? '<button class="btn mini" data-act="ctl-dev">' + esc(tr('Zamenjaj')) + '</button>' : '') + '</div>';
        h += '<div class="row ctl-row"><span class="rlbl">' + esc(tr('Krmiljenje')) + '</span><button class="btn mini ctl-in' + (wS ? ' wait' : '') + '" data-act="ctl-pad" data-a="steer" data-i="0">' + esc(wS ? tr('Zavrti v desno …') : tr('Os {0}', St.i) + (St.inv ? ' \u21c4' : '')) + '</button><div class="ctl-bar st"><i id="ctl-v-steer"></i></div></div>';
        h += '<div class="row ctl-row"><span class="rlbl">' + esc(tr('Mrtvo območje')) + '</span><input type="range" id="ctl-dz" min="0" max="30" step="1" value="' + Math.round(St.dz * 100) + '"><span class="val" id="ctl-dz-v">' + Math.round(St.dz * 100) + ' %</span></div>';
        h += '<div class="row ctl-row"><span class="rlbl">' + esc(tr('Poln zavoj pri')) + '</span><input type="range" id="ctl-rng" min="10" max="100" step="5" value="' + Math.round(St.rng * 100) + '"><span class="val" id="ctl-rng-v">' + esc(tr('{0} % osi', Math.round(St.rng * 100))) + '</span></div>';
        h += '<div class="row ctl-row"><span class="rlbl">' + esc(tr('Odziv')) + '</span><div class="seg"><button data-act="ctl-cur" data-v="1" class="' + (St.cur < 1.25 ? 'sel' : '') + '">' + esc(tr('Enakomeren')) + '</button><button data-act="ctl-cur" data-v="1.5" class="' + (St.cur >= 1.25 ? 'sel' : '') + '">' + esc(tr('Nežen v sredini')) + '</button></div>' +
          '<button class="btn mini' + (St.inv ? ' primary' : '') + '" data-act="ctl-inv">' + esc(tr('Obrni smer')) + '</button></div>';
        for (const [a, nm] of CTL_PAD) h += '<div class="row ctl-row"><span class="rlbl">' + esc(tr(nm)) + '</span>' + [0, 1].map(i =>
          '<button class="btn mini ctl-in' + (waitOn('pad', a, i) ? ' wait' : '') + '" data-act="ctl-pad" data-a="' + a + '" data-i="' + i + '">' + esc(waitOn('pad', a, i) ? tr(a === 'gas' || a === 'brake' ? 'Pritisni gumb ali pedal …' : 'Pritisni gumb …') : inName(B[a][i])) + '</button>').join('') +
          (a === 'gas' || a === 'brake' ? '<div class="ctl-bar"><i id="ctl-v-' + a + '"></i></div>' : '') + '</div>';
        note = tr(r.wheel ? 'Volan: tapni Krmiljenje in zavrti volan v desno; nato tapni Plin (ali Zavora), pritisni pedal do konca in ga spusti.' : 'Tapni polje in pritisni gumb (ali premakni os).');
      }
    }
    $('ctrl-body').innerHTML = h; $('ctrl-note').textContent = note;
  }
  function ctlFrame(dt) {   // the Kontrole screen, each frame: the live bars; a button or an axis being found
    if (ctlTab === 'pad') {
      const P = Input.pad, st = $('ctl-v-steer'), g = $('ctl-v-gas'), b = $('ctl-v-brake');
      if (st) { const v = Core.clamp(P.steer, -1, 1); st.style.left = (50 + Math.min(0, v) * 50).toFixed(1) + '%'; st.style.width = (Math.abs(v) * 50).toFixed(1) + '%'; }
      if (g) g.style.width = (P.thr * 100).toFixed(1) + '%'; if (b) b.style.width = (P.brk * 100).toFixed(1) + '%';
      if (!ctlWait && !!Input.padRaw() !== !!$('ctl-v-steer')) ctlBuild();   // (a pad connected or gone)
    }
    const W = ctlWait; if (!W || W.kind !== 'pad') return;
    const r = Input.padRaw(); if (!r || r.id !== W.id) { ctlWait = null; ctlBuild(); return; }
    W.t += dt; if (W.t > 15) { ctlWait = null; toast(tr('Nič ni bilo pritisnjeno.'), 2000); ctlBuild(); return; }
    const A = r.axes, B0 = W.base, far = () => { let j = -1, d = 0; A.forEach((v, k) => { const x = Math.abs(v - (B0.axes[k] || 0)); if (x > d) { d = x; j = k; } }); return [j, d]; };
    r.buttons.forEach((v, k) => { if (B0.buttons[k] > 0.3 && v < 0.2) B0.buttons[k] = 0; });   // (a button held when it began - the one that started it - counts once let go)
    const done = (B, msg) => { ctlPadSet(r, B); ctlWait = null; toast(msg, 2200); ctlBuild(); };
    if (W.a === 'steer') {   // the axis turned the most (right: + or, turned the other way, -)
      const [j, d] = far(); if (d > 0.35) { const B = ctlPadOf(r); B.steer.i = j; B.steer.inv = A[j] < (B0.axes[j] || 0) ? 1 : 0; done(B, tr('Krmiljenje: os {0}.', j)); }
      return;
    }
    const put = (q) => {   // the input on the slot; taken from wherever else it was (an axis: the same way; one axis can carry two pedals)
      const B = ctlPadOf(r), same = (x) => !!x && x !== q && x.t === q.t && x.i === q.i && (q.t === 'b' || Math.sign(x.hi - x.lo) === Math.sign(q.hi - q.lo));
      const L = B[W.a].slice(0, 2); if (W.i < L.length) L[W.i] = q; else L.push(q);
      for (const [b] of CTL_PAD) B[b] = (b === W.a ? L : B[b]).filter(x => !same(x));
      done(B, tr('{0}: {1}.', tr(CTL_PAD.find(x => x[0] === W.a)[1]), inName(q)));
    };
    if (!W.cand) {   // the first button pressed, or an axis moved far
      const bj = r.buttons.findIndex((v, k) => v > 0.6 && !(B0.buttons[k] > 0.3));
      if (bj >= 0) { put({ t: 'b', i: bj }); return; }
      if (W.a === 'gas' || W.a === 'brake') { const [j, d] = far(); if (d > 0.5) W.cand = { j, lo: B0.axes[j] || 0, hi: A[j], t: 0, rel: -1 }; }
      return;
    }
    const C = W.cand, v = A[C.j]; C.t += dt;
    if (C.rel < 0) {   // pressed: its end (the farthest from where it was); let go (most of the way back): where it rests
      if (Math.abs(v - C.lo) > Math.abs(C.hi - C.lo)) C.hi = v;
      if (Math.abs(v - C.hi) > 0.6 * Math.abs(C.hi - C.lo)) C.rel = 0; else if (C.t > 8) C.rel = 0.5;
      return;
    }
    C.rel += dt; if (C.rel < 0.3) return;   // (a moment to settle)
    const snap = (x) => (Math.abs(x) > 0.93 ? Math.sign(x) : x), lo = snap(C.rel >= 0.5 && C.t > 8 ? C.lo : v), hi = snap(C.hi);
    if (Math.abs(hi - lo) < 0.3) { W.cand = null; return; }
    put({ t: 'a', i: C.j, lo, hi });
  }

  /* ---------------- main loop ---------------- */
  // the frame counter (the key K, Input's 'fps', for anyone: PH.key; or open the game with ?fps in the address): frames a second, the slowest frame of the last second, and where the time goes
  // (PH.s: the race's steps, PH.r: Render.frame; the rest of the frame is the HUD, the sound and the browser itself). Orodje za napake's
  // Prikaz za razvijalca (the key O, its settings: PH.dev, js/napake.js) shows it too, with more lines (phMore): the draw calls and the
  // vertices a frame (renderer.info, every pass of the frame: not reset by each render while shown), the metres from the start and the lap,
  // the world's theme and its graphics tier, the physics' level of detail of a big field (Core LOD)
  const PH = (() => {
    let url = false; try { url = /[?&]fps\b/.test(location.search); } catch (_) { /* no location */ }
    const o = { url, dev: false, key: false, get on() { return o.url || o.dev || o.key; }, s: 0, r: 0, n: 0, t0: 0, worst: 0, last: 0, el: null, calls: 0, tris: 0, info: null };
    o.tick = (now) => {
      if (!o.on) { if (o.el) { o.el.remove(); o.el = null; } if (o.info) { o.info.autoReset = true; o.info = null; } o.t0 = o.last = 0; return; }
      if (!o.el) { o.el = document.createElement('div'); o.el.id = 'ph-fps'; o.el.style.cssText = 'position:fixed;left:10px;top:66px;z-index:99999;padding:3px 7px;border-radius:6px;background:rgba(0,0,0,.65);color:#7CFF8A;font:600 12px/1.35 monospace;pointer-events:none;white-space:pre'; document.body.appendChild(o.el); }
      if (o.dev && !o.info && typeof Render !== 'undefined' && Render.info) { o.info = Render.info(); if (o.info) { o.info.autoReset = false; o.info.reset(); } }
      if (o.info) { const I = o.info.render; o.calls += I.calls; o.tris += 3 * I.triangles + 2 * I.lines + I.points; o.info.reset(); }   // (the last frame's, all its passes; the vertices drawn: 3 a triangle)
      if (o.last) o.worst = Math.max(o.worst, now - o.last); o.last = now; o.n++;
      if (!o.t0) o.t0 = now;
      if (now - o.t0 >= 1000) {
        const k = o.n; o.el.textContent = Math.round(k * 1000 / (now - o.t0)) + ' fps  worst ' + Math.round(o.worst) + ' ms\nsteps ' + (o.s / k).toFixed(1) + ' ms  draw ' + (o.r / k).toFixed(1) + ' ms' + (o.dev ? phMore(o.calls / k, o.tris / k) : '');
        o.n = 0; o.t0 = now; o.worst = 0; o.s = 0; o.r = 0; o.calls = 0; o.tris = 0;
      }
    };
    return o;
  })();
  const TIER_IME = ['NIZKA', 'SREDNJA', 'VISOKA'];
  function phMore(calls, verts) {   // (Prikaz za razvijalca: its lines under the frame counter's, Slovenian as the tool)
    const L = ['klici ' + Math.round(calls) + '  oglišča ' + Math.round(verts / 1000) + 'k'];
    const P = replay && recd ? recd.cars[replay.k] : race && race.player;
    if (P && P.q && bg === 'race') L.push('s ' + rpS(P.q) + ' m  krog ' + rpLap(P, replay ? replay.t : race.time) + '/' + (track.open ? 1 : race.laps || 1) + (replay ? '  (posnetek)' : ''));
    L.push('tema ' + (track.def.theme || track.def.id) + '  podrobnosti ' + TIER_IME[detailTier()] + (S.detail === 'auto' ? ' (samodejno)' : ''));
    if (race && bg === 'race') { const LD = race._lod; L.push('fizika LOD ' + (LD && LD.on ? 'vklopljen' : 'ne') + ' · ' + race.cars.length + ' avtov'); }
    return '\n' + L.join('\n');
  }
  const fr = { raf: 0, drawn: 0, demo: 0 };   // (tests: frames the browser offered, frames drawn, the menus' demo frames among them: none under the new menu on a phone)
  // behind the results (phase 'done', offline): once every car has finished or retired, 3 s of the race on (the last ones over the line, the
  // replay's end, recStep), then no more steps: a hundred cars on their slowing-down lap would cost a phone a whole frame each frame for nothing
  const rest = { race: null, t: 0 };
  const restOn = () => {
    if (phase !== 'done' || screen === 'none' || (mp && mp.race) || !race || !race.cars.every(c => race.isOut(c))) return false;
    if (rest.race !== race) { rest.race = race; rest.t = race.time; }
    return race.time - rest.t >= 3;
  };
  // a screen over 60 Hz (O-3-3, docs/telefon-enakomerne-slicice.md): at most ~60 frames a second, every k-th of the screen's (120 Hz: every
  // other, 144 Hz: 72, 240 Hz: every fourth; 90 Hz as it is: every other would be 45). Less work a second, a phone less hot and less throttled;
  // the race the same (fixed STEP: twice the steps a frame). The screen's rate from the browser's callbacks (the lower quarter of 30: the
  // skipped ones come at the screen's rate); a phone too slow for it (no callback skipped) draws every one of them again. adaptive() is
  // given the frame time it would have had without the cap: a frame held back (a callback skipped before it) as one of the screen's
  const vs = { t: 0, d: [], ms: 1000 / 60, k: 1, spare: false };
  function vsync(now) {
    const d = now - vs.t; vs.t = now;
    if (d > 2 && d < 50) vs.d.push(d);
    if (vs.d.length < 30) return;
    vs.d.sort((a, b) => a - b); vs.ms = vs.d[7]; vs.d.length = 0;
    vs.k = vs.ms < 1000 / 100 ? Math.max(1, Math.floor(1000 / 60 / vs.ms + 0.25)) : 1;
  }
  function frame(now) {
    requestAnimationFrame(frame); fr.raf++; vsync(now);
    if (garOn) { last = now; return; }   // (the garage over the game: its picture still)
    if (ldBusy) { last = now; return; }   // (a track loading in steps, ensureTrack: nothing stepped or drawn between them, as when it was one task; only the loading screen moves)
    if (saverOn() && now - last < 1000 / 30 - 3) return;   // the battery saver: 30 frames a second (every other one at 60 Hz, every fourth at 120 Hz)
    if (hzCap && vs.k > 1 && now - last < (vs.k - 0.5) * vs.ms) { vs.spare = true; return; }   // (over 60 Hz: too soon, see vs)
    const spare = vs.spare; vs.spare = false;
    fr.drawn++; PH.tick(now); Napake.okvir(now, bg === 'race' && !!race && race.state === 'racing' && screen === 'none' && !paused && !replay);   // (Orodje za napake: a hitch in the race, under 20 frames a second for over 1 s)
    let dt = (now - last) / 1000; last = now;
    if (!(dt > 0)) dt = 0.001;
    padFrame(Math.min(dt, 0.1));
    const dtNet = Math.min(dt, 0.5), dtRaw = dt; if (dt > 0.1) dt = 0.1;
    if (race && race.quali && qual && !qual.res && bg === 'race' && qsimStep(qual, qual.wait ? 30 : paused || screen !== 'none' ? 12 : 2.5) && qual.wait) qualiShow();   // (qualifying: the rivals' laps; the grid once they are in)
    if (bg === 'show') { Render.renderShowroom(dt); if (screen === 'settings') updateTiltLive(); return; }
    if (bg === 'film') { if (film) filmFrame(dt); else bg = 'demo'; return; }   // (the AIRFIELD's TV filming: filmFrame)
    if (bg === 'demo') {
      if (ldWait) return;   // (a track's traffic vehicles still loading, the loading screen up: its title demo not made, ensureTrack)
      if (demoOn() !== demoAt) demoShow();   // (a new demo on the menus, e.g. an online race's track loaded)
      // the new menu's track step over the whole screen (a phone, either way up: Menu.covers; the title is see-through, the demo its
      // background): the demo behind it unseen, so neither stepped nor drawn but one frame a second (the loaded track's pictures stay on
      // the GPU for the race to come); a tablet held upright, the menu a column in the middle: the demo at its sides as ever
      if (menuOn && (screen === 'title' || screen === 'track') && Menu.covers()) { demoRest += dt; if (demoRest < 1) return; demoRest = 0; garSoon(); } else demoRest = 0;   // (garSoon: the garage's scene built while the demo rests)
      acc += dt; let n = 0;
      while (acc >= STEP && n < 8) { demo.step(STEP); for (const c of demo.cars) { c.hitWall = 0; c.hitCar = 0; } acc -= STEP; n++; }
      if (n >= 8) acc = 0;
      demoSwitch -= dt;
      if (!demoTarget || demoSwitch <= 0) { demoTarget = demo.order ? demo.order[(Math.random() * 4) | 0] : demo.cars[0]; demoSwitch = 9; }
      Render.frame(dt, acc / STEP, demoTarget, 'chase', {}); fr.demo++;
      if (screen === 'settings') updateTiltLive();
      return;
    }
    // race (online: netFrame() after this frame's steps sends my car as it is now to the friend and places the friend's car;
    // also while paused or turned the wrong way, when the friend drives on)
    if (race.nv && nv && nv.built && typeof NVMenu !== 'undefined') NVMenu.tick(race.player, !paused && screen === 'none' && phase === 'racing' && !replay);   // (NEW VERSION · TEST 1: a garage's menu while the car stands on its coloured floor, js/nvmenu.js)
    if (replay) { replayFrame(hlRec ? hlvDt(dtRaw) : dt); return; }   // (the best moment being recorded: on the real clock, as the video's, also when the frames are slow)
    if (rpCd) cdStep(dt);   // (back from Posnetek do sem: 3 · 2 · 1)
    const inp = Input.update(dt);
    if (!paused && screen === 'none' || (!paused && (phase === 'finish' || phase === 'done'))) {
      if (phase !== 'done') updatePhase(dt, inp);
      // online, the race keeps up with the clock the phones share (slow frames and hitches up to 0.5 s are caught up), so a slower phone
      // does not lose time. Alone only the catching up is capped, each step the same STEP as ever: 4 steps a frame (1/30 s) whatever they
      // cost, so a slow frame does not pile up more steps and a slower next one (the start with a full field, docs/zatikanje-start.md),
      // and past them further ones (to Core.LOD.fm, 8: the race on the clock down to 15 frames a second) only while one more, at the cost
      // of this frame's steps so far, keeps the frame's steps within Core.LOD.fb ms of the real clock (16; 29. 11.). Where the steps are
      // cheap (alone, a small field, a big one whose far cars the LOD spares) the car answers on the clock on a slow phone too; where they are
      // dear (over 3.2 ms a step: a fifth would overrun the budget) the frame is the capped one, no longer, and the race runs slower than the
      // clock rather than in longer frames. fb 0: the 4 steps alone, as till 29. 11.; the quick entry's proracun=0-40 sets it for the visit. A
      // very big field (the rivals' LOD on) takes its cap from Core.LOD.fs: 4 as well (measured 27. 11., docs/zatikanje-start.md: more steps a
      // frame whatever they cost bring the race nearer the clock on a slow phone, but every frame grows longer); the quick entry's koraki=4-10
      // sets it for the visit, to compare on a phone
      const on = mp && mp.race, big = !on && race._lod && race._lod.on, lim = on ? 64 : big ? Core.LOD.fs || 4 : 4, fb = on ? 0 : Core.LOD.fb || 0, fm = Core.LOD.fm || 8;
      if (!restOn()) {   // (behind the results, every car home 3 s ago: no more steps, the cars stand as they were)
        if (on && on.late != null) { acc = on.late; on.late = null; } else acc += on ? dtNet : dt;   // (online: the lights went out this frame)
        let n = 0; const t0 = fb > 0 && acc >= STEP * lim ? performance.now() : 0;
        while (acc >= STEP && n < lim) { stepRace(STEP, inp); acc -= STEP; n++; }
        if (n >= lim) {
          let el = fb > 0 ? performance.now() - t0 : 0, open = fb > 0 && el + el / n <= fb;   // (el / n: what one more step is taken to cost)
          while (open && acc >= STEP && n < fm) { stepRace(STEP, inp); acc -= STEP; n++; el = performance.now() - t0; open = el + el / n <= fb; }
          if (!open || acc >= STEP) acc = 0;   // (out of time or of steps: the rest of the frame's time is let go, the race slower than the clock)
        }
      }
      if (on) { if (race.player.finished && on.mine == null) netMyFinish(); netFrame(false); }
      updateHUD(dt); hudCol(dt); Comm.update(); Sfx.setDuck(Comm.talking());   // (the commentator over the engines: the rest lowered under the voice)
      Sfx.update(race, race.player, null, inp.thr);
      const pr0 = PH.on ? performance.now() : 0;
      if (race.nv && nv && nv.built && typeof NVRide !== 'undefined') NVRide.frame(dt, acc / STEP, race.player, !paused && screen === 'none' && phase === 'racing');   // (js/nvride.js: the cabins, the train, the fire engine between the steps)
      if (race.nv && nv && nv.built && typeof NVWater !== 'undefined') NVWater.frame(dt, acc / STEP, race.player, !paused && screen === 'none' && phase === 'racing');   // (js/nvwater.js: the jet skis' card)
      if (race.nv && nv && nv.built && typeof NVHeli !== 'undefined') NVHeli.frame(dt, acc / STEP, race.player, !paused && screen === 'none' && phase === 'racing');   // (NEW VERSION · TEST 1: the helicopter between the steps, its menu, its button, its height and speed, js/nvheli.js)
      ghShow(acc / STEP); Render.frame(dt, acc / STEP, race.player, S.camera, { marker: phase === 'intro' || phase === 'lights' || (phase === 'racing' && race.time < 2.5) });
      if (PH.on) PH.r += performance.now() - pr0;
      adaptive(spare && vs.k > 1 ? Math.min(dt, vs.ms / 1000) : dt);   // (held back by the cap: as without it, see vs)
    } else {
      if (mp && mp.race) netFrame(true);
      hudCol(0); Sfx.setDuck(Comm.talking());
      if (race.nv && nv && nv.built && typeof NVRide !== 'undefined') NVRide.frame(0, 1, race.player, false);
      if (race.nv && nv && nv.built && typeof NVWater !== 'undefined') NVWater.frame(0, 1, race.player, false);
      if (race.nv && nv && nv.built && typeof NVHeli !== 'undefined') NVHeli.frame(0, 1, race.player, false);
      ghShow(1); if (!(nv && nv.loading)) Render.frame(0, 1, race.player, S.camera, { noFx: true });   // (not under the new map's wait screen: its build goes on between the frames)
      if (screen === 'settings') updateTiltLive();
    }
  }
  // Adaptive quality, measured over 2 s windows while racing. First the resolution goes down (to x0.6, in a crowd of 12 cars or more x0.8). If the game is still
  // under ~42 fps there for 6 s, the shadow pass (about 40 % of the drawing) goes off for this visit: at the next pause or race
  // start, never mid-corner (the shaders compile again, which stalls a frame). If it is no faster without shadows (a frame-rate
  // cap such as a battery saver, not a heavy scene), they come back at the next break and are not switched off again.
  let demoAt = null;
  function adaptive(dt) {
    if (noAdapt || saverOn()) return;   // (the battery saver draws fewer frames at a lower resolution by choice)
    perf.sum += dt; perf.n++;
    if (perf.sum < 2) return;
    const avg = perf.sum / perf.n * 1000; perf.sum = 0; perf.n = 0; perf.w++;
    // good: as fast as the screen shows (Telefon: samodejna kakovost, O-3-15 10a). Till 3. 12. only under 15.5 ms (over 64 frames a second),
    // which a 60 Hz phone never reaches: once lowered, its resolution never came back. Now within 8 % of the shortest window yet (best)
    if (avg < perf.best) perf.best = Math.max(4, avg);
    const goodT = Math.min(18.5, Math.max(15.5, perf.best * 1.08)), good = avg < goodT;   // (at most 18.5 ms, 54 frames a second: a device slow all along has a slow best too)
    perf.streak = good ? perf.streak + 1 : 0;
    const down = () => { if (perf.w - perf.upW <= 2) perf.need = Math.min(24, perf.need * 2); perf.good = 0; perf.slow = 0; perf.streak = 0; };   // (a step down right after one up: wait longer before the next)
    if (perf.check && --perf.check === 0 && avg > perf.slowAvg * 0.85) perf.restore = true;   // (the 2nd window without shadows: first one may hold the stall)
    // a step up of the shadows on trial: judged in its 2nd window (the 1st holds the shaders' compile); clearly slower again, it is undone
    // at the next break and not tried again this visit
    if (perf.trial && --perf.trial === 0 && avg > Math.max(20, goodT * 1.15)) { perf.pending = 'back'; perf.upLock = true; }
    const k = Render.getDynScale(), fl = Render.getFxLevel();
    // the resolution's floor: x0.6, in a crowd (12 cars or more) x0.8 (O-1-13, 1. 12. 2026: a pack drawn too coarse reads badly)
    const kMin = race && race.cars && race.cars.length >= 12 ? 0.8 : 0.6, atMin = k <= kMin + 1e-6;
    if (k < kMin - 1e-6) { Render.setDynScale(kMin); return; }   // (left lower by a smaller field before: up to the crowd's floor at once)
    // (gneča, 25. 11. 2026) the cheapest lever first: under 50 frames/s fewer cars smoke and cast a shadow, shorter puffs (Render.setFxLevel);
    // it comes back last, once the resolution is whole again
    if (avg > 20 && fl < 2) { Render.setFxLevel(fl + 1); down(); }
    else if (avg > 21 && !atMin) { Render.setDynScale(Math.max(kMin, k - 0.1)); down(); }
    else if (good) { perf.slow = 0; if (++perf.good >= perf.need && (k < 1 || fl > 0)) { if (k < 1) Render.setDynScale(Math.min(1, k + 0.05)); else Render.setFxLevel(fl - 1); perf.good = 0; perf.upW = perf.w; } }
    else {
      perf.good = 0;
      // still slow at the lowest resolution: first the cheaper shadows (no message: the picture hardly changes), then none (at the next
      // pause or race start, never mid-corner: the shaders compile again, which stalls a frame)
      if (avg > 24 && atMin && shadowsOn() && !perf.keep && !perf.pending) {
        if (++perf.slow >= 3) { perf.slow = 0; perf.slowAvg = avg;
          if (!shadowLite()) perf.pending = 'lite';
          else { perf.pending = 'off'; toast(tr('Igra na tej napravi teče počasi: od naslednjega premora ali dirke bo brez senc (vklopiš jih v Nastavitvah).'), 4200); } }
      } else perf.slow = 0;
    }
    // the shadows a step back up (off → the cheaper ones → the full ones; a phone stays at the cheaper ones) once everything else is back
    // (the whole resolution, every effect, the far plants) and the screen's frame rate has held for 20 s: at the next break, on trial
    if ((autoNoShadows || autoShLite && !phoneSh) && S.shadows && !perf.upLock && !perf.pending && !perf.check && perf.streak >= 10 && k >= 1 && fl === 0 && detailDistK >= 1) { perf.pending = 'up'; perf.streak = 0; }
    // adaptive graphics detail (LOD), the deepest lever: once the resolution is at its floor and the shadows are already off and it is still
    // slow, pull the far-vegetation cull distance in; when the frame rate recovers, let it back out. Only on the lower tiers (VISOKA never culls).
    if (detailTier() < 2) {
      if (avg > 24 && atMin && autoNoShadows && detailDistK > 0.5) { detailDistK = Math.max(0.5, detailDistK - 0.1); applyDetailDist(); }
      else if (good && detailDistK < 1) { detailDistK = Math.min(1, detailDistK + 0.05); applyDetailDist(); }
    }
  }
  // a pause or a race start: carry out what adaptive() decided
  function adaptBreak() {
    const p = perf.pending, r = perf.restore; perf.pending = false;
    if (p === 'lite') { autoShLite = true; applyShadows(); }
    else if (p === 'off') { autoNoShadows = true; perf.check = 2; applyShadows(); }
    else if (p === 'up') { perf.upFrom = autoNoShadows ? 'off' : 'lite'; if (autoNoShadows) autoNoShadows = false; else autoShLite = false; perf.trial = 2; perf.upW = perf.w; applyShadows(); }
    else if (p === 'back') { if (perf.upFrom === 'off') autoNoShadows = true; else autoShLite = true; perf.trial = 0; applyShadows(); }
    else if (r) { perf.restore = false; perf.keep = true; autoNoShadows = false; applyShadows(); }
    return !!(p || r);
  }
  function applyShadows() { renderSettings(); refreshSegs(); }
  function updateTiltLive() {
    if (S.control !== 'tilt') return;
    const v = Input.tilt.got ? Core.clamp(Core.wrapPi(Input.tilt.raw - Input.tilt.neutral) * (S.tiltInvert ? -1 : 1) / (S.tiltSens * Math.PI / 180), -1, 1) : 0;
    $('tilt-live-bar').style.left = (50 + v * 46) + '%';
  }

  /* ---------------- events ---------------- */
  function onAction(act, el) {
    Sfx.resume(); Sfx.click();
    switch (act) {
      case 'to-car': carFrom = 'title'; bg = 'show'; buildCarScreen(); showScreen('car'); break;
      case 'to-title': solaKar = false; if (mp) { Net.close(true); mp = null; } toTitle(); break;
      case 'to-online': openOnline(); break;
      case 'net-wait': netStart('quick'); break;
      case 'net-private': privOpen($('on-priv').classList.contains('off')); break;
      case 'net-host': netStart('host'); break;
      case 'net-join': netStart('guest'); break;
      case 'net-leave': netLeave(); break;
      case 'net-go': netTap(); netGo(); break;
      case 'net-car-prev': netCar(-1); break;
      case 'net-car-next': netCar(1); break;
      case 'net-room': netRoom(); break;
      case 'net-ch-on': chSet(true); break;
      case 'net-ch-off': chSet(false); break;
      case 'net-ch-add': chAdd(); break;
      case 'net-ch-del': chDel(+(el && el.dataset.i)); break;
      case 'net-ch-new': chNew(); break;
      case 'to-settings': settingsReturn = screen; showScreen('settings'); refreshSegs(); break;
      case 'settings-done': showScreen(settingsReturn === 'settings' ? 'title' : settingsReturn); if (settingsReturn === 'car') buildCarScreen(); if (settingsReturn === 'pause' && race) { stratInfo(); pauseInfo(); pwFit(); } break;   // (back in the pause: its texts in the language chosen)
      case 'to-ctrl': ctlTab = Input.padList().length ? 'pad' : 'keys'; ctlWait = null; showScreen('ctrl'); ctlBuild(); break;
      case 'ctrl-tab': ctlTab = el.dataset.v === 'pad' ? 'pad' : 'keys'; ctlWait = null; Input.captureKey(null); ctlBuild(); break;
      case 'ctrl-done': ctlWait = null; Input.captureKey(null); showScreen('settings'); refreshSegs(); break;
      case 'ctrl-reset': {   // the defaults of the page shown
        ctlWait = null; Input.captureKey(null);
        if (ctlTab === 'keys') { ctl.keys = null; ctl.lbl = {}; toast(tr('Privzete tipke.'), 1800); }
        else { const r = Input.padRaw(); if (r) { delete ctl.pads[r.id]; toast(tr('Privzeta nastavitev: {0}.', devName(r.id)), 2000); } }
        ctlSave(); ctlBuild(); break; }
      case 'ctl-key': {   // the next key pressed for this action (Esc: no change, Backspace: none)
        const a = el.dataset.a, i = +el.dataset.i; ctlWait = { kind: 'key', a, i }; ctlBuild();
        Input.captureKey((code, key) => { ctlWait = null; if (code != null) ctlSetKey(a, i, code, key); ctlBuild(); }); break; }
      case 'ctl-pad': {   // the next button pressed or axis moved for this action (tapped again: none)
        const r = Input.padRaw(), a = el.dataset.a, i = +el.dataset.i; if (!r) break;
        Input.captureKey(null);
        if (ctlWait && ctlWait.kind === 'pad' && ctlWait.a === a && ctlWait.i === i) { if (a !== 'steer') { const B = ctlPadOf(r); B[a].splice(i, 1); ctlPadSet(r, B); } ctlWait = null; ctlBuild(); break; }
        ctlWait = { kind: 'pad', a, i, id: r.id, base: { axes: r.axes.slice(), buttons: r.buttons.slice() }, t: 0, cand: null }; ctlBuild(); break; }
      case 'ctl-dev': { const L = Input.padList(), r = Input.padRaw(); if (L.length > 1 && r) { ctl.dev = L[(L.findIndex(g => g.id === r.id) + 1) % L.length].id; ctlSave(); ctlWait = null; ctlBuild(); } break; }
      case 'ctl-cur': case 'ctl-inv': { const r = Input.padRaw(); if (!r) break; const B = ctlPadOf(r); if (act === 'ctl-inv') B.steer.inv = B.steer.inv ? 0 : 1; else B.steer.cur = +el.dataset.v === 1 ? 1 : 1.5; ctlPadSet(r, B); ctlBuild(); break; }
      case 'car-prev': case 'car-next': pickCar(carStep(act === 'car-next' ? 1 : -1)); break;   // (the display order: every car in turn)
      case 'champ-car': carFrom = 'champ'; carBefore = S.car; bg = 'show'; buildCarScreen(); showScreen('car'); break;   // (the championship's Izberi avto: the car screen, then back)
      case 'car-champ': if (!bought(Core.MODELS[S.car].id)) S.car = carBefore; carFrom = 'title'; save(); toTitle(); openChamp(); break;
      case 'to-track': if (!menuOn) buildTrackScreen(); showScreen('track'); break;
      case 'to-upg': buildUpgScreen(); showScreen('upg'); break;
      case 'car-garage': garageOpen(); break;   // (the car on the car screen tapped: the garage with it)
      case 'menu-garage': carFrom = 'title'; garageOpen(); break;   // (the car in the new menu's track step tapped: the garage with it; its back that step again: garageBack, Menu.fromTrack)
      case 'upg-done': buildCarScreen(); showScreen('car'); break;
      case 'upg-reset': S.upg[Core.MODELS[S.car].id] = upgNorm(null); save(); buildUpgScreen(); break;
      case 'to-board': boardId = S.track; lpList = false; buildBoardScreen(); showScreen('board'); break;
      case 'to-missions': if (MS.openList) MS.openList(); break;   // (the title's MISSIONS tile: the missions by garage, js/missions.js)
      case 'to-stats': buildStatsScreen(); showScreen('stats'); break;
      case 'to-school': if (solaKar) { solaKar = false; toTitle(); if (window.Menu && Menu.kariera) Menu.kariera(); break; } if (race) toTitle(); buildSchoolScreen(); showScreen('school'); break;
      case 'school-go': schoolGo(el && el.dataset.lesson); break;
      case 'sola-go': SO.go(track && track.def.id); break;   // (Šola vožnje: the drive through the school)
      case 'gh-link': case 'gh-file': ghShare(boardId, act === 'gh-link' ? 'link' : 'file'); break;
      case 'gh-chal': chalShare(boardId); break;
      case 'chal-send': if (track) chalShare(track.def.id); break;
      case 'chal-reply': chalReply(); break;
      case 'to-chal': chalShow(); break;
      case 'chal-go': chalGo(); break;
      case 'chal-later': showScreen('title'); break;
      case 'sv-join': svJoin(); if (screen === 'board') buildBoardScreen(); break;   // (Svetovna lestvica: the consent; Settings, the Leaderboard's World)
      case 'sv-leave': SV.leave(); svSet(); break;
      case 'sv-nick': { const el = $('sv-nick'); svNick(el ? el.value : ''); break; }
      case 'sv-erase': svErase(); break;
      case 'sv-report': svReport(el.dataset.id, el.dataset.nm); break;
      case 'sv-ghost': svGhost(el.dataset.k, el.dataset.id, el.dataset.nm); break;   // (Race ghost: the driver's run downloaded, the run against it started)
      case 'sv-hide': svHide(el.dataset.k, el.dataset.id, el.dataset.nm); break;
      case 'sv-unhide': svUnhide(el.dataset.k); break;
      case 'lp-send': lpSend(); break;   // (Lestvica prijateljev: the player's times as a link)
      case 'lp-later': lpDone(); break;
      case 'lp-list': lpList = true; buildBoardScreen(); break;
      case 'lp-back': lpList = false; buildBoardScreen(); break;
      case 'lp-del': lpDel(el && el.dataset.id); break;
      case 'chal-drop': chal = null; try { localStorage.removeItem(CHAL_KEY); } catch (_) { } chalBtn(); showScreen('title'); break;
      case 'gh-import': pickFile(ghImport); break;
      case 'gh-del': { try { localStorage.removeItem('tdgp-fghost-' + boardId); } catch (_) { } const d = Core.TRACKS.find(x => x.id === boardId); if (d) { mkFriendPut(d, null, 'summer'); mkFriendPut(d, null, 'winter'); } buildBoardScreen(); break; }   // (the friend's tyre marks with the ghost)
      case 'prof-export': profExport().then(() => { if (screen === 'settings') profNote(); }); break;
      case 'save-export': profExport().then(() => resSave()); break;   // (the results' offer: Shrani profil)
      case 'save-later': Shramba.later(); resSave(); break;   // (Ne zdaj: again in a week)
      case 'prvi-ctl': prviCtl(el && el.dataset.v); break;   // (Prvič na cesti: the controls, the test drive, the first race, the next steps)
      case 'prvi-test': prviTest(); break;
      case 'prvi-again': prviShow(); break;
      case 'prvi-race': prviRace(); break;
      case 'prvi-skip': prviSkip(); break;
      case 'prvi-show': prviShow(); break;   // (Nastavitve: Prvič na cesti, again)
      case 'prvi-career': toTitle(); buildCareerScreen(); showScreen('career'); break;
      case 'prvi-tracks': toTitle(); break;
      case 'prvi-school': toTitle(); buildSchoolScreen(); showScreen('school'); break;
      case 'kop-back': if (el && el.dataset.kop) kopBack(+el.dataset.kop); break;   // (Samodejne kopije napredka: Obnovi)
      case 'prof-import': pickFile(profImport); break;
      case 'to-champ': champNu = false; openChamp(); break;
      case 'to-champ-nu': champNu = true; openChamp(); break;   // (the menu's NEUPORABNO: Domači pokal and Kratke proge)
      case 'to-career': buildCareerScreen(); showScreen('career'); break;
      case 'career-toggle': careerToggle(); break;
      case 'career-reset':   // a second tap within 4 s starts a new career (in the TEST career: the real one back, nothing lost)
        if (careerReal()) { careerResetT = 0; buildCareerScreen(); refreshSegs(); toast(tr('Prava kariera.')); }
        else if (Date.now() - careerResetT < 4000) { career = careerNew(); careerSave(); careerResetT = 0; S.car = Core.MODELS.findIndex(m => m.id === career.cars[0]); save(); buildCareerScreen(); refreshSegs(); toast(tr('Nova kariera: {0}.', eur(career.money))); }
        else { careerResetT = Date.now(); if (el) el.textContent = tr('Res začnem znova?'); toast(tr('Tapni še enkrat, če res želiš začeti novo kariero (denar, avti in nadgradnje se izgubijo).'), 3400); }
        break;
      case 'car-buy': carBuy(); break;
      case 'replay': replayStart(); break;
      case 'rp-restart': case 'rp-play': case 'rp-speed': case 'rp-cam': case 'rp-prev': case 'rp-next': case 'rp-exit': case 'rp-hl': case 'rp-skip':
      case 'rp-b5': case 'rp-f5': case 'rp-fback': case 'rp-fnext': case 'rp-all': case 'rp-flags': case 'rp-zprev': case 'rp-znext': case 'rp-race': replayAct(act); break;
      case 'rp-here': rpHere(); break;
      case 'replay-hl': replayHL(); break;
      case 'vid-share': hlvShare(); break;
      case 'vid-big': $('res-vid').classList.toggle('big'); break;
      case 'rp-photo': photoStart('replay'); break;
      case 'photo': photoStart('pause'); break;
      case 'car-view': photoStart(screen === 'results' ? 'results' : 'pause', true); break;   // (Ogled vozila: the photo mode, the player's car up close)
      case 'retire': retireTap(el); break;
      case 'ph-lens': case 'ph-filter': case 'ph-blur': case 'ph-in': case 'ph-out': case 'ph-hide': case 'ph-save': case 'ph-exit': photoAct(act); break;
      case 'champ-go': {
        if (champDone()) { champ = null; champSave(); buildChampScreen(); break; }   // (finished: "Novo prvenstvo" -> the choice of a series)
        if (!bought(Core.MODELS[S.car].id)) { toast(tr('Ta avto še ni tvoj: izberi avto iz garaže ali ga kupi.'), 3000); break; }   // (a rented car: one race, no championship)
        if (!champ) { const d = CHAMPS.find(c => c.id === champPick) || CHAMPS.find(c => !!c.nu === champNu); champ = { v: 1, id: d.id, diff: S.difficulty, car: Core.MODELS[S.car].id, n: CH_AI, rounds: [] }; champSave(); }   // (its difficulty: the one set now, super težka too; its car: the rivals' field for the whole championship)
        if (S.control === 'tilt') enableTilt(true);
        Comm.unlock(); champRun = true; potMode(champDef(), champDef().tracks[champ.rounds.length]); ensureTrack(champDef().tracks[champ.rounds.length], startRace); break;
      }
      case 'champ-quit':   // a second tap within 4 s gives the championship up
        if (Date.now() - champQuitT < 4000) { champ = null; champSave(); champQuitT = 0; buildChampScreen(); toast(tr('Prvenstvo je opuščeno.')); }
        else { champQuitT = Date.now(); if (el) el.textContent = tr('Res opustim?'); toast(tr('Tapni še enkrat, če res želiš opustiti prvenstvo.'), 3000); }
        break;
      case 'champ-car-prev': case 'champ-car-next': S.car = carStep(act === 'champ-car-next' ? 1 : -1, (m) => bought(m.id)); save(); buildChampScreen(); break;   // (the display order; the career: the cars in the garage)
      case 'comm-test': Comm.setSpeech(!!+S.sound); Comm.unlock(); Comm.test(); break;
      case 'eng-test': Comm.setSpeech(!!+S.sound); Comm.unlock(); Comm.test('eng'); break;   // (Glas inženirja: the engineer's voice)
      case 'start': if (!owned(Core.MODELS[S.car].id)) { toast(tr('Ta avto še ni tvoj: kupi ga v izbiri avta.'), 3000); break; } if (S.control === 'tilt') enableTilt(true); Comm.unlock(); champRun = false; school = null; ensureTrack(S.track, startRace); break;
      case 'quali-go': newRace(); break;   // (the grid qualifying gave)
      case 'quali-skip': qual = null; newRace(); break;
      case 'resume': resume(); break;
      case 'over-again': if (race && race.chal) chalGo(); else if (race && race.quali) newRace('quali'); else newRace(); break;   // (KONEC IGRE: the same race again, a championship's round too)
      case 'over-res': finishRace(); break;
      case 'restart': depoPosodi(); if (!owned(Core.MODELS[S.car].id)) { toast(tr('Ta avto še ni tvoj: kupi ga v izbiri avta.'), 3000); break; }   // (a rented car's race over: its rent given back at the results; the depot's truck lent again)
        if (race && race.chal) chalGo(); else if (race && race.quali) newRace('quali'); else if (race && race.champ && (race.player.finished || race.isOut(race.player))) openChamp(); else newRace(); break;   // (qualifying: its lap again; a championship round already driven (or retired from) counts: on to the standings)
      case 'calibrate': Input.calibrate(); toast(tr('Sredina nagiba je nastavljena.')); break;
      case 'tilt-invert': S.tiltInvert = S.tiltInvert ? 0 : 1; save(); applySettings(); break;
      case 'fullscreen': goFullscreen(); break;
      case 'install': installApp(); break;
    }
  }
  const isFs = () => !!(document.fullscreenElement || document.webkitFullscreenElement);
  function updateFsButtons() {
    const txt = tr(isFs() ? 'Izhod iz celotnega zaslona' : 'Celoten zaslon');
    document.querySelectorAll('[data-act="fullscreen"]').forEach(b => { b.textContent = txt; });
  }
  function goFullscreen() {
    if (isFs()) { const ex = document.exitFullscreen || document.webkitExitFullscreen; try { if (ex) ex.call(document); } catch (_) { } return; }
    const d = document.documentElement;
    const req = d.requestFullscreen || d.webkitRequestFullscreen;
    const ios = /iPhone|iPad|iPod/.test(navigator.userAgent) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const na = tr(ios ? 'Na iPhonu: Deli → Dodaj na začetni zaslon. Igra se nato z ikone odpre čez cel zaslon.' : 'Celoten zaslon tukaj ni na voljo. Odpri igro v Chromu ali jo dodaj na začetni zaslon.');
    if (!req || !(document.fullscreenEnabled || document.webkitFullscreenEnabled)) { toast(na, 4200); return; }
    try {
      const p = req.call(d, { navigationUI: 'hide' });   // (the screen then turns the camera's way: onFsChange)
      if (p && p.catch) p.catch(() => toast(na, 4200));
    } catch (_) { toast(na, 4200); }
  }
  function onFsChange() { updateFsButtons(); }

  /* ---------------- the game as an app (manifest.webmanifest, sw.js) ---------------- */
  // Chrome offers to install the game with the beforeinstallprompt event: only then the title screen shows "Namesti igro".
  // In the installed app the full-screen buttons go (it runs full screen already).
  let installEvt = null;
  function updateAppButtons() {
    const app = installedApp();
    document.querySelectorAll('[data-act="install"]').forEach(b => b.classList.toggle('off', !installEvt || app));
    if (menuOn) Menu.refresh();
    document.querySelectorAll('[data-act="fullscreen"]').forEach(b => b.classList.toggle('off', app));
  }
  function installApp() {
    const e = installEvt; if (!e) return;
    installEvt = null; updateAppButtons();   // (one offer is one prompt; Chrome offers again later if the player says no)
    try { const p = e.prompt(); if (p && p.catch) p.catch(() => { }); } catch (_) { }
  }
  window.addEventListener('beforeinstallprompt', (e) => { e.preventDefault(); installEvt = e; updateAppButtons(); });
  window.addEventListener('appinstalled', () => { installEvt = null; updateAppButtons(); toast(tr('Igra je nameščena: odpreš jo z ikono Roads Atlas na začetnem zaslonu.'), 4200); });
  // an app (or tab) left open in the background does not start again, so it would keep the old version: when it comes back on
  // the title screen, it asks the network for index.html and reloads if a file of the game changed (never mid-race or in a menu). By the
  // stamps the publish step puts on the page's links (tools/stamp.js); a page without them (the repository's) never reloads
  let updAsked = -1e9;
  const stampsOf = (text) => [...new Set(text.match(/\?v=[0-9a-f]{8}\b/g) || [])].sort().join();   // (each stamp once: a region's traffic script is in the <template> and, once loaded, a tag too)
  function checkUpdate() {
    if (screen !== 'title' || document.hidden || !/^https?:$/.test(location.protocol) || performance.now() - updAsked < 60000) return;
    updAsked = performance.now();
    const pm = document.getElementById('promet-regije');   // (the regions' traffic scripts not loaded yet are only in the <template>: counted too, as in the fetched page)
    const mine = stampsOf([...document.querySelectorAll('script[src], link[href]')].map(e => e.getAttribute('src') || e.getAttribute('href')).join(' ') + ' ' + (pm ? pm.innerHTML : ''));
    fetch('./', { cache: 'no-cache' }).then(r => (r.ok ? r.text() : '')).then((html) => {
      const now = stampsOf(html);
      if (!now || now === mine || screen !== 'title' || document.hidden) return;
      toast(tr('Nova različica igre: nalagam …'), 2000);
      setTimeout(() => { if (screen === 'title') location.reload(); }, 900);
    }).catch(() => { });   // (offline: stay on this version)
  }
  /* ---------------- the menu's bridge (js/menu.js): what the menu reads and does in the game ---------------- */
  // the Atlas map's truck depot and airfield (js/kariera-mesta.js, PR #1573): their views for the map's windows (null: the file not there).
  // start: a depot race in the lent truck (depoStart, below); film: the airfield's TV filming (filmStart, below)
  let KMD = null;
  function karieraMesta() {
    const M = window.KarieraMesta; if (!M) return null;
    if (!KMD) KMD = M.depo(Core.TRACKS);
    return { depo: M.depoView(career, KMD, KP), letalisce: M.letalisceView(career), start: (id) => depoStart(id), film: (v) => filmStart(v) };
  }
  // the depot's truck: the cheapest of the class on sale (not retired); -1 none
  function depoTruck() {
    const T = Core.MODELS.map((m, k) => [m, k]).filter(([m]) => m.cat === window.KarieraMesta.DEPO_CAT && !m.retired);
    T.sort((a, b) => (priceOf(a[0].id) || 0) - (priceOf(b[0].id) || 0)); return T.length ? T[0][1] : -1;
  }
  function depoStart(id) {
    const M = window.KarieraMesta; if (!M || !inCareer() || (mp && mp.race)) return false;
    if (!KMD) KMD = M.depo(Core.TRACKS);
    const x = M.depoView(career, KMD, KP).dirke.find(e => e.id === id), T = depoTruck();
    if (!x || T < 0) return false;
    if (x.stanje === 'zaklenjen') { toast(tr('Ta dogodek je še zaklenjen.'), 3000); return false; }
    if (champ && !champDone()) { toast(tr('Najprej končaj ali opusti prvenstvo, ki ga voziš.'), 3500); return false; }
    depoBack(); kDepo = { id, track: x.tracks[0], diff: Kariera.dogodekDiff(x, career, S.difficulty), car: S.car, rent: isObj(career.rent) ? career.rent : null };   // (the garage's rent, if any, kept and given back in depoBack)
    S.car = T; save(); depoPosodi(true);
    if (S.control === 'tilt') enableTilt(true);
    kIzid = null; nv = null; Comm.unlock(); school = null; qual = null; champRun = false; ensureTrack(x.tracks[0], startRace); return true;
  }
  // the depot's truck lent for its race: at its start, and again for the same race once more (its rent over at the results)
  function depoPosodi(start) {
    const id = Core.MODELS[S.car].id; if (!(start || depoNow()) || !inCareer() || S.car !== depoTruck() || career.cars.includes(id) || (!start && rentId() === id)) return;
    career.rent = { id }; careerSave();
  }
  // the player's own car back (the race over or left); the lent truck's rent ended, the garage's rent from before given back, the race over or not
  function depoBack() {
    if (!kDepo) return;
    const k = kDepo.car, prej = kDepo.rent; kDepo = null;
    if (inCareer() && career.rent !== prej && (isObj(career.rent) ? rentId() === Core.MODELS[S.car].id : prej)) { if (prej && !career.cars.includes(prej.id)) career.rent = prej; else delete career.rent; careerSave(); }
    if (Number.isInteger(k) && Core.MODELS[k]) { S.car = k; save(); }
  }
  /* the AIRFIELD's TV filming (KarieraMesta: 60 s, the % of the time the player's car is in the frame → 0–3 ★ and the money of a single
     race of stage 2). The race filmed: the loaded track, the player's car (its model and colour) and 7 rivals, all on the autopilot
     (Core.aiControl, the physics untouched); the camera is the aircraft's (Render.setShot): the helicopter flies where the stick says and
     hovers when it is let go, the plane always flies on (28–60 m/s) and the stick turns it. UP / DOWN: the height (15–150 m over the car).
     Keys: the arrows or WASD the stick, R / F (PageUp / PageDown) up and down, P or Esc the pause. bg 'film' while it runs */
  let film = null;
  const FILM_KEYS = { ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0], ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1] };
  function filmKey(e) {
    const F = film; if (!F || F.konec) return;
    const dn = e.type === 'keydown', k = e.code;
    if (FILM_KEYS[k]) F.keys[k] = dn;
    else if (k === 'KeyR' || k === 'PageUp') F.gor = dn;
    else if (k === 'KeyF' || k === 'PageDown') F.dol = dn;
    else if (dn && (k === 'KeyP' || k === 'Escape')) F.pause = !F.pause;
    else return;
    e.preventDefault(); e.stopPropagation();
  }
  function filmStart(v) {
    const M = window.KarieraMesta; if (!M || !M.ui || !inCareer() || (mp && mp.race) || !track || race) return false;
    filmOff();
    const vozilo = v === 'letalo' ? 'letalo' : 'heli', L = M.LETALA.find(l => l.id === vozilo);
    const r = new Core.Race(track, { numAI: 7, numSet: true, difficulty: 1, laps: 9999, seed: (Math.random() * 1e6) | 0, phys: physOf(), playerModel: Core.MODELS[S.car], playerColor: PLAYER_COLORS[colNow()], rain: false });
    r.start(); const P = r.player;
    for (let i = 0; i < 120 * 3; i++) { Core.aiControl(P, r, STEP); r.step(STEP); }   // (the field under way before the camera is there)
    const h = Math.atan2(P.vx || Math.cos(P.h || 0), P.vz || Math.sin(P.h || 0)), hx = Math.sin(h), hz = Math.cos(h);
    film = { r, vozilo, lebdi: !!(L && L.lebdi), acc: 0, t: 0, pause: false, keys: {}, mx: 0, my: 0, gor: false, dol: false, st: M.stevec(), konec: null,
      x: P.x - hx * 45, z: P.z - hz * 45, alt: 40, h, vx: 0, vz: 0, spd: 32, v3: null, ime: String(track.def.name || '').split(',')[0] };
    bg = 'film'; showScreen('none'); $('hud').classList.add('off'); $('touch').classList.add('off'); $('btn-pause').classList.add('off');
    Sfx.setRunning(false); Sfx.silence(); Comm.stop(); Render.attachRace(r); Render.resetCam();
    film.hud = M.ui.hud(document.body, { ime: film.ime, kader: M.KADER, sl: Lang.cur === 'sl', pause: () => { if (film) film.pause = !film.pause; },
      move: (dx, dy) => { if (film) { film.mx = dx; film.my = dy; } }, gor: (on) => { if (film) film.gor = on; }, dol: (on) => { if (film) film.dol = on; } });
    addEventListener('keydown', filmKey, true); addEventListener('keyup', filmKey, true);
    return true;
  }
  // the aircraft a step on (dt s): its heading, place and height
  function filmFly(F, dt) {
    let mx = F.mx, my = F.my;
    for (const k in F.keys) if (F.keys[k]) { mx += FILM_KEYS[k][0]; my += FILM_KEYS[k][1]; }
    mx = clamp(mx, -1, 1); my = clamp(my, -1, 1);
    const fx = Math.sin(F.h), fz = Math.cos(F.h);   // (forward; right is (-fz, fx) in the game's x-z)
    if (F.lebdi) {   // the helicopter: the stick is where it goes (up: forward), a slow turn towards the side it flies to; let go, it hovers
      const V = 34, wx = (-my * fx - mx * fz) * V, wz = (-my * fz + mx * fx) * V, k = Math.min(1, dt * 1.6);
      F.vx += (wx - F.vx) * k; F.vz += (wz - F.vz) * k; F.h += mx * dt * 0.55;
    } else {   // the plane: always on, the stick turns it and changes its speed
      F.h += mx * dt * 0.6; F.spd = clamp(F.spd - my * dt * 12, 28, 60);
      F.vx = Math.sin(F.h) * F.spd; F.vz = Math.cos(F.h) * F.spd;
    }
    F.x += F.vx * dt; F.z += F.vz * dt;
    F.alt = clamp(F.alt + ((F.gor ? 1 : 0) - (F.dol ? 1 : 0)) * dt * 18, 15, 150);
  }
  function filmFrame(dt) {
    const F = film, M = window.KarieraMesta, P = F.r.player;
    if (!F.pause && !F.konec) {
      F.acc += dt; let n = 0;
      while (F.acc >= STEP && n < 8) { Core.aiControl(P, F.r, STEP); F.r.step(STEP); for (const c of F.r.cars) { c.hitWall = 0; c.hitCar = 0; } F.acc -= STEP; n++; }
      if (n >= 8) F.acc = 0;
      filmFly(F, dt);
    }
    const y = (P.y || 0) + F.alt, fx = Math.sin(F.h), fz = Math.cos(F.h), d = F.alt * 1.1;   // (the camera looks forward and down, about 42°)
    Render.setShot({ px: F.x, py: y, pz: F.z, tx: F.x + fx * d, ty: P.y || 0, tz: F.z + fz * d, fov: 50, near: 0.5 });
    Render.frame(F.pause || F.konec ? 0 : dt, F.acc / STEP, P, 'tv', {});
    const v = F.v3 || (F.v3 = new THREE.Vector3()); v.set(P.x, (P.y || 0) + 0.8, P.z).project(Render.camera);
    const q = v.z < 1 && Math.abs(v.x) < 1.5 && Math.abs(v.y) < 1.5 ? { x: v.x, y: v.y } : null, ok = M.vKadru(q);
    if (!F.pause && !F.konec) F.st.dodaj(dt, ok);
    const W = innerWidth, H = innerHeight, dist = Math.hypot(P.x - F.x, (P.y || 0) - y, P.z - F.z), s = clamp(5200 / Math.max(8, dist), 40, 220);
    F.hud.set(F.st.cas, F.st.odstotek, q && Math.abs(q.x) <= 1 && Math.abs(q.y) <= 1 ? { x: (q.x * 0.5 + 0.5) * W, y: (0.5 - q.y * 0.5) * H, w: s * 1.3, h: s } : null);
    if (!F.konec && F.st.cas >= M.SNEMANJE_S) filmDone();
  }
  function filmDone() {
    const F = film, M = window.KarieraMesta; if (!F || F.konec) return;
    const res = M.poSnemanju(career, F.vozilo, F.st.odstotek, KP);
    careerGift(res);   // (the stars kept in career.pot, the money paid)
    F.konec = M.ui.konec(document.body, { ocena: res.ocena, nagrade: res.nagrade, sl: Lang.cur === 'sl', again: () => { const v = F.vozilo; filmOff(); toTitle(); filmStart(v); }, done: () => { filmOff(); toTitle(); } });
  }
  function filmOff() {
    const F = film; if (!F) return; film = null;
    removeEventListener('keydown', filmKey, true); removeEventListener('keyup', filmKey, true);
    if (F.hud) F.hud.close(); if (F.konec && F.konec.close) F.konec.close();
    Render.setShot(null); if (bg === 'film') bg = 'demo';
  }
  const MenuBridge = {
    get S() { return S; },
    defs: () => Core.TRACKS,
    nuCups: () => CHAMPS.filter(c => c.nu).map(c => (c.en && c.en.name) || c.name),   // (the cups behind NEUPORABNO, by their English names: the menu's)
    track: (id) => getTrack(id),
    firstTrack: firstTrackId,   // (a new player's track; the menu's instead of a hidden one)
    baseId: (id) => { const d = Core.TRACKS.find(x => x.id === id); return d && d.variantOf ? d.variantOf : id; },   // (Pikes Peak on its gravel road is Pikes Peak)
    shown: (d) => pkRoadDef(d),
    noWinter,
    modeOf: (d) => modeOf(d),
    lapsOf: (d) => lapsOf(d),
    setup: (id) => setupOf(id),
    medals: (d) => medalSet(pkRoadDef(d)),
    // the player's best on a track in the way it is driven now: [what it is, the time or '—']
    record(d0) {   // (read only: no empty record kept for a track only looked at)
      const d = pkRoadDef(d0), r = records.tracks[recKey(d.id)] || {}, md = modeOf(d), t = (v) => v > 0 ? fmt(v, true) : '—';
      return isTT(d) ? ['Best time', t(r.bestTime)] : md === 'police' ? ['Best escape', t(r.bestRace)] : md === 'traffic' ? ['Best duel', t(r.bestRace)] : md === 'elim' ? ['Best place', r.bestPos > 0 ? 'P' + r.bestPos : '—'] : md === 'lov' ? ['Best catch', t(r.bestRace)] : md === 'endless' ? ['Best score', r.bestScore > 0 ? String(Math.floor(r.bestScore)).replace(/\B(?=(\d{3})+(?!\d))/g, '\u2009') : '—'] : md === 'drag' ? ['Best run', t(r.bestRace)] : upRace(d) ? ['Best race', t(r.bestRace)] : ['Best lap', t(r.bestLap)];
    },
    // the player's progress there (the quick list's marks, js/menu-izbor.js; the row's): { what: the best's name and txt: it, as record()
    // gives them ('' for none), done: driven there, pos: the best place (a race with rivals; else 0), medal: 1 gold, 2 silver, 3 bronze (a
    // race's place, a time trial's medal times), 0 none }
    progress(d0) {
      const d = pkRoadDef(d0), r = records.tracks[recKey(d.id)] || {}, tt = isTT(d), [what, v] = MenuBridge.record(d0);
      const done = ['bestLap', 'bestRace', 'bestPos', 'bestTime', 'bestScore'].some(k => posNum(r[k])), pos = !tt && posNum(r.bestPos) ? Math.round(r.bestPos) : 0;
      return { what, txt: v !== '—' && !/^P\d/.test(v) ? v : '', done, pos, medal: !done ? 0 : tt ? medalOf(d, r.bestTime) + 1 : pos <= 3 ? pos : 0 };
    },
    car: () => { const M = Core.MODELS[S.car]; return { id: M.id, name: M.name, color: colNow(), hex: PLAYER_COLORS[colNow()], num: carNum(), deli: deliOf(M.id), stripe: stripeOf(M.id), skoda: skodaKaze(M.id) }; },   // (hex, num: the menu's car in 3D, js/menu-car.js)
    carHere: () => owned(Core.MODELS[S.car].id),
    rivals: (d) => rivN(d),   // (the opponents of a race on the track: the menu's row)
    modesOf: (d) => modesOf(d),   // (the ways a track is driven, the novelties' modes too: Zabava)
    // the menu's Opponents (its sheet: 0..max, rivSet): the most the track takes with the chosen car (its def.maxRivals, a big vehicle's
    // field fewer), in the career too
    rivPick: (d) => { const M = Core.MODELS[S.car], m = rivMax(d), f = Core.fieldSize(M.oneMake ? null : M, m); return { max: f, car: f < m }; },   // (car: the car's field the limit, not the track)
    // the player's car as the showroom draws it, over nothing (a data: URL; the background keyed out), for the menu's yard
    carPic(w, h) {
      const id = Core.MODELS[S.car].id, cv = Render.carShot({ id, color: PLAYER_COLORS[colNow()], num: carNum(), deli: deliOf(id), stripe: stripeOf(id), skoda: skodaKaze(id), view: '34f', w, h, floor: false, bg: '#ff00ff', blob: false }); if (!cv) return '';
      const o = document.createElement('canvas'); o.width = w; o.height = h; const c = o.getContext('2d'); c.drawImage(cv, 0, 0);
      const im = c.getImageData(0, 0, w, h), p = im.data;
      for (let i = 0; i < p.length; i += 4) {   // (how far from the key colour: the alpha; the key's share taken out of an edge's colour)
        const r = p[i], g = p[i + 1], b = p[i + 2], a = Math.max(0, Math.min(1, (Math.hypot(255 - r, g, 255 - b) - 24) / 96)); if (a >= 1) continue;
        p[i + 3] = Math.round(a * 255); if (a > 0) { p[i] = Math.min(255, Math.max(0, (r - (1 - a) * 255) / a)); p[i + 1] = Math.min(255, g / a); p[i + 2] = Math.min(255, Math.max(0, (b - (1 - a) * 255) / a)); }
      }
      c.putImageData(im, 0, 0);
      let x0 = w, x1 = -1, y0 = h, y1 = -1;   // (cut to the car: the showroom frames it with room round it)
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (p[(y * w + x) * 4 + 3] > 8) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
      if (x1 < 0) return '';
      const cw = x1 - x0 + 5, ch = y1 - y0 + 5, f = document.createElement('canvas'); f.width = cw; f.height = ch; f.getContext('2d').drawImage(o, x0 - 2, y0 - 2, cw, ch, 0, 0, cw, ch);
      return f.toDataURL('image/png');
    },
    career: () => inCareer() ? { money: career.money, cars: career.cars.length } : null,
    champ: () => { const d = champDef(); return d && !champDone() ? { chip: 'ROUND ' + (champ.rounds.length + 1) + ' OF ' + d.tracks.length } : d ? { chip: 'SERIES DONE' } : null; },
    schoolChip: () => SCHOOL.filter(L => schoolRec(L).medal >= 0).length + ' OF ' + SCHOOL.length + ' MEDALS',
    statsChip: () => ACH.filter(a => st.ach[a[0]]).length + ' OF ' + ACH.length + ' UNLOCKED',
    chal: () => !!chal,
    friends: (d, build) => lpFriends(d, build),   // (the Friends view of the track step: the friends' times there, Lestvica prijateljev; null without it)
    world: (d, n) => svWorld(d, n), worldJoin: (asked) => svJoin(!!asked),   // (the World view of the track step: the world's top and the player's place, Svetovna lestvica; null without it)
    sendTimes: () => { lpSend(); },
    fsAvailable: () => !!(document.documentElement.requestFullscreen || document.documentElement.webkitRequestFullscreen) && !installedApp(),
    installAvailable: () => !!installEvt && !installedApp(),
    // the track the menu shows is the game's track (and, on a road that has several ways to drive it, the way)
    select(id, gameMode) {
      const d = Core.TRACKS.find(x => x.id === id); if (!d) return;
      S.track = d.theme === 'pikes' ? (S.pkRoad === 'pikesg' ? 'pikesg' : 'pikes') : id;
      if (modesOf(d).indexOf(gameMode) >= 0) S.mode = gameMode;
      save(); refreshSegs();
    },
    setPkRoad(road) { S.pkRoad = road === 'pikesg' ? 'pikesg' : 'pikes'; S.track = S.pkRoad; save(); refreshSegs(); },
    setOption: (k, v) => setOption(k, v),
    // the weather of a "random" day is decided now (the intro over the track shows the rain it will have); a changing one's start (the
    // race weekend's Saturday: wet, the rain stops during the race; the change itself is rolled at the start, weatherOf); a time trial's
    // changing weather is a random one
    rollWet() {
      const w = S.weather; wxWet = null; if (w === 'rain' || w === 'storm') return true;
      if (w === 'change' && !isTT(Core.TRACKS.find(x => x.id === S.track))) { wxWet = Math.random() < 0.5; return wxWet; }
      if (w !== 'random' && w !== 'change') return false;
      const wet = Math.random() < rainPOf(S.track); wxNext = { rain: wet ? 1 : 0, wx: null }; return wet;
    },
    // Race!: the car must be the player's; the track is loaded (its loading screen), then fn(start) says what comes first (the intro) and calls start for the race
    launch(fn) {
      if (!owned(Core.MODELS[S.car].id)) { toast(tr('Ta avto še ni tvoj: kupi ga v izbiri avta.'), 3000); return; }
      if (S.control === 'tilt') enableTilt(true);
      Sfx.resume(); Comm.unlock(); champRun = false; school = null;   // (the sound unlocked in the tap itself: the race starts later, after the loading and the intro)
      ensureTrack(S.track, () => fn(startRace));
    },
    setLast(id) { S.lastTrack = id; save(); },
    // the race weekend's calendar before a circuit race (the menu's intro there): whether the track has a qualifying lap; the cars on the
    // grid; the laps; about how long the qualifying lap and the race take (seconds: the player's best lap, else the game's own estimate of
    // 38 m/s on average; the qualifying lap with its run-up from the straight)
    qualiCan: (d) => !isTT(d) && !d.open,
    weekend(d) {
      const T = getTrack(d.id), laps = lapsOf(d), best = rec(d.id).bestLap, lap = best > 0 ? best : T.len / 38;
      return { cars: 1 + rivN(d), laps, quali: lap + T.qualiBack() / 38, race: lap * laps * 1.04 + 8 };
    },
    // NEW VERSION · TEST 1 (the title's button): Toskana, alone and free, the new map over it (nvStart)
    newVer(task) { const d = Core.TRACKS.find(x => x.id === 'toskana'); if (!d) return; S.track = d.id; save(); refreshSegs(); nv = { built: false, task: Number.isInteger(task) ? task : null }; this.launch((start) => start()); },
    // SCHOOL on the career's map (17. 12.): a road licence task (0-11) driven on the new map, its place kept in the career (careerSola)
    karieraSola(i) { if (!inCareer() || !Number.isInteger(i) || i < 0 || i >= Kariera.SOLA.length || !KS[i]) return false;
      if (SO.DEF) { nv = null; Comm.unlock(); champRun = false; qual = null; solaKar = true; return SO.go(track && track.def.id); }   // (25. 12., a trial: the drive on the parking lot is SCHOOL's only task)
      const L = ksL(i); nv = null; Comm.unlock(); champRun = false; qual = null; ensureTrack(L.track, () => { school = { L }; newRace(); }); return true; },   // (18. 12.: on its own track in its own car, KS; newVer stays for the new map)
    // the difficulty picked once (after SCHOOL's stage 1 and the first race): the game's setting (Nastavitve), the career remembers it was picked
    karieraDiff(v) { if (!inCareer() || !Number.isInteger(v) || v < 0 || v > 3) return false; setOption('difficulty', v); career = Kariera.diffIzbran(career); careerSave(); return true; },
    act: (a, el) => onAction(a, el),
    // the career's path of 1.0 (js/kariera.js; the menu shows it, part C): its view (null outside the career), and a cup started or
    // continued on the championship's engine (false: not now, a toast says why)
    karieraTest: () => careerTest(),   // (the capsule at 0 %: the TEST career, js/menu.js kktest)
    karieraPrava: () => careerReal(),
    get karieraTestna() { return careerIsTest(); },
    kariera: () => inCareer() ? Object.assign(Kariera.view(career, KP, ownedCats(), champ && !champDone() && KPC.some(c => c.id === champ.id) ? kTek() : null, kWx, S.difficulty), { mesta: karieraMesta() }) : null,   // (the cup being raced: CIRCUIT's NADALJUJ, its difficulty)
    karieraVreme(id) {   // (a CIRCUIT card opened: its weather rolled once, 'dez' or 'suho'; a cup's: none here)
      const cup = KPC.find(c => c.id === id); if (!cup || !cup.krog || cup.kind === 'pokal') return null;
      return kWx[id] || (kWx[id] = Math.random() < rainPOf(cup.tracks[0]) ? 'dez' : 'suho');
    },
    // a cup on the way (a race driven) whose picked cars are kept: NADALJUJ goes straight to the next race, no picker (js/menu.js kAvOdpri)
    karieraTece(id) { const cup = inCareer() && champ && champ.id === id && champ.rounds.length && !champDone() ? KPC.find(c => c.id === id) : null; return !!cup && kAvOk(cup, champ.cars).length > 0; },
    karieraStart(id, diff, cars) {   // (diff: a CIRCUIT/OPEN ROADS cup at a new start, else the player's own (Nastavitve, 17. 12.: no pick in the menu); a stage's cup: Kariera.dogodekDiff; NADALJUJ keeps the championship's, one with no race driven yet takes the player's of now)
      const cup0 = KPC.find(c => c.id === id);   // (cars: the player's own picked cars, 19. 12.: time trial 1, single race 2, cup 4 different; the races go by turns; not the opponents)
      if (!inCareer() || !cup0) return false;
      const fresh = !champ || champ.id !== id || champDone(), pick = kAvOk(cup0, cars), old = !fresh && kAvOk(cup0, champ.cars);
      const L = pick.length ? pick : old && old.length ? old : null;
      if (L) { const one = cup0.tracks.length === 1, r = one ? kRot[id] | 0 : 0; if (one && fresh) kRot[id] = r + 1;   // (a single race: the next car at a repeat)
        const k = Core.MODELS.findIndex(m => m.id === L[((fresh ? 0 : champ.rounds.length) + r) % L.length]);
        if (k >= 0 && k !== S.car) { S.car = k; save(); } }
      const cup = cup0, M = Core.MODELS[S.car];
      if (Kariera.stanje(career.pot, cup, KP, ownedCats()).stanje === 'zaklenjen') { toast(tr('Ta dogodek je še zaklenjen.'), 3000); return false; }
      if (!bought(M.id)) { toast(tr('Ta avto še ni tvoj: izberi avto iz garaže ali ga kupi.'), 3000); return false; }   // (a rented car: one race, no cup)
      if (cup.cat && !cup.krog && M.cat !== cup.cat) { toast(tr('Za ta pokal izberi avto njegovega razreda.'), 3000); return false; }   // (a class cup: in a car of the class; CIRCUIT and OPEN ROADS any car, 17. 12.)
      if (champ && champ.id !== id && !champDone()) { toast(tr('Najprej končaj ali opusti prvenstvo, ki ga voziš.'), 3500); return false; }
      const izb = cup.krog ? null : Kariera.izbranaDiff(career, S.difficulty), d0 = cup.krog ? (Number.isInteger(diff) && diff >= 0 && diff <= 3 ? diff : S.difficulty) : izb == null ? cup.diff : izb;
      if (!champ || champ.id !== id || champDone()) { champ = { v: 1, id, diff: d0, car: M.id, n: Number.isInteger(cup.n) ? cup.n : CH_AI, rounds: [] };
        if (cup.krog) { champ.wx = Array.isArray(cup.vreme) && cup.vreme.length === cup.tracks.length ? cup.vreme.slice() : cup.tracks.map(t => kWx[id] || (Math.random() < rainPOf(t) ? 'dez' : 'suho')); delete kWx[id]; }   // (the weather fixed now: the cup's by its seed, a card's as rolled when opened)
        champSave(); }   // (a duel: one rival)
      if (!champ.rounds.length) { champ.diff = d0; if (izb == null) delete champ.izb; else champ.izb = true; champSave(); }
      if (L) { champ.cars = L; champ.car = M.id; champSave(); }
      if (S.control === 'tilt') enableTilt(true);
      kIzid = null; potMode(cup, cup.tracks[champ.rounds.length]);
      nv = null; Comm.unlock(); school = null; qual = null; champRun = true; ensureTrack(cup.tracks[champ.rounds.length], startRace); return true;
    },
    // the career's car picker (CIRCUIT, OPEN ROADS; maketa P862 v19t, 17. 12.): every vehicle of every class (no traffic), any in every cup;
    // own: bought (else locked, its price), col: its colour's index (PLAYER_COLORS); karieraAvto: the car chosen (and its colour, k)
    karieraAvti: () => ORDER.filter(i => cOf(Core.MODELS[i]) !== 'promet').map(i => { const M = Core.MODELS[i]; return { id: M.id, name: M.name, cat: catName(M), c: M.cat, own: bought(M.id), price: priceOf(M.id), col: colOf(M.id), sel: i === S.car }; }),
    karieraBarve: () => PLAYER_COLORS.slice(),
    karieraAvto(id, k) {
      const i = Core.MODELS.findIndex(m => m.id === id); if (i < 0) return false;
      S.car = i; if (Number.isInteger(k) && k >= 0 && k < PLAYER_COLORS.length) { const g = garCar(id); if (g) { g.color = k; careerSave(); } else S.color = k; }
      save(); return true;
    },
    // the last event's result for the valley (null: none); clear: shown, forgotten
    karieraIzid(clear) { if (clear) { kIzid = null; return null; } return kIzid; },
    click: () => { Sfx.resume(); Sfx.click(); },
    buzz: () => Input.vibrate(20),   // (a short tremble: a country or a track chosen in the quick list; the settings' vibration decides)
    visible: () => screen === 'title' || screen === 'track',
    // the menu could not start: the old title and track screens take over
    fallback() { menuOn = false; buildTrackScreen(); showScreen(screen === 'track' ? 'track' : 'title'); },
  };

  // the special missions (js/missions.js): a mission's race on its track (no menu, no qualifying), the game's actions for its buttons
  const MS = typeof Missions !== 'undefined' ? Missions : { opts: () => null, made() {}, begin() {}, step() {}, over: () => false, stop() {}, init() {} };
  const SO = typeof Sola !== 'undefined' ? Sola : { cur: null, opts: () => null, made() {}, begin() {}, step() {}, over: () => false, stop: () => null, drop() {}, card: () => '', go() {}, init() {} };   // (Šola vožnje, js/sola.js)
  const ZB = typeof Zabava !== 'undefined' ? Zabava : { init() {}, modes: () => [], opts: () => null, made() {}, begin() {}, hold: () => false, step() {}, over: () => null, cls: () => '', rows: () => [], outWord: () => '', noPodium: () => false, finish: () => false, net() {}, room() {}, netSetup() {}, netRes: () => null, resBase() {}, resPay: () => '', resEnd() {}, stop() {} };   // (Zabava: the novelties, js/zabava.js)
  const MisBridge = {
    start(id) { nv = null; if (S.control === 'tilt') enableTilt(true); Comm.unlock(); champRun = false; school = null; qual = null; ensureTrack(id, () => newRace()); },
    act: (a) => onAction(a), fmt: (t) => fmt(t, true), msg: (t, c, d) => showMsg(t, c, d), toast: (t, ms) => toast(t, ms), click: () => { Sfx.resume(); Sfx.click(); },
    get phase() { return phase; },
  };
  const ZbBridge = {   // (Zabava, js/zabava.js: what its novelties take from the game)
    get S() { return S; }, repro: () => !!repro, race: () => race, track: () => track, phase: () => phase, stRun: () => stRun, mp: () => mp, paused: () => paused,
    inCareer: () => inCareer(), careerPay: (sum, what) => careerPay(sum, what), showMsg: (t, c, d) => showMsg(t, c, d), toast: (t, ms) => toast(t, ms),
    say: (k, v, p) => Comm.say(k, v, p), radio: (t, p) => teamRadioSay(t, p), fmt: (t, ms) => fmt(t, ms), setText: (id, t) => setText(id, t), save: () => save(),
    champ: () => champ,   // (the championship under way: its id, its rounds)
    placeAt: (c, s) => placeAt(c, track, s), rec: (id) => rec(id), saveRecords: () => saveRecords(), showScreen: (n) => showScreen(n),   // (the pursuit: the fugitive up the road, its record, its results)
    ghost: () => ({ play: ghPlay, rec: ghRec, lap: ghLap, fr: ghFr }), setGhostF: (o) => { ghFr = o; }, gold: () => { const M = medalSet(track.def); return M ? M[0] : 0; },   // (the ghosts: the best run, this run, a circuit's lap, the second ghost; the gold time)
    finishOf: (id, t) => finishOf(id, t), netClock: () => (Net.now() - acc * 1000 - mp.race.goAt) / 1000,   // (online: a friend's finish, my time on the shared clock)
    netResults: () => { if (screen === 'results' && mp && mp.race && race) netResults(); },   // (online: the results on the screen drawn again, the pursuit's fates as they come)
  };

  function bindUI() {
    rpLineBind(); Napake.init(NK_HOOKS);
    if (typeof Najboljse !== 'undefined') Najboljse.init(NV_HOOKS);
    $('h-stop').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; e.preventDefault(); e.stopPropagation(); b.blur();   // (the custom stop's panel: a choice, POTRDI)
      if (b.classList.contains('sp-ok')) stopOk(); else { const r = b.closest('.sp-row').dataset.r; stopPick(r, r === 'fuel' ? +b.dataset.v : b.dataset.v); } });
    window.addEventListener('keydown', stopKey);
    document.addEventListener('click', (e) => {
      const b = e.target.closest('[data-act]');
      if (b) { e.preventDefault(); leaveAct(b.dataset.act, b); return; }   // (a race left before its finish: Napake asks first whether to keep it)
      const ub = e.target.closest('[data-upg] [data-lv]');   // upgrade level (before the generic .seg handler)
      if (ub) { Sfx.resume(); Sfx.click(); upgPick(ub.parentElement.dataset.upg, +ub.dataset.lv); return; }
      const bt = e.target.closest('[data-board]');
      if (bt) { Sfx.click(); boardId = bt.dataset.board; lpList = false; buildBoardScreen(); return; }
      const sb = e.target.closest('.seg button');
      if (sb) { Sfx.resume(); Sfx.click(); const tcs = sb.closest('[data-track]'); if (tcs) S.track = tcs.dataset.track;   // (the switch on a track card: that track too)
        setOption(sb.parentElement.dataset.set, sb.dataset.v); if (screen === 'car') buildCarScreen(); return; }
      const chc = e.target.closest('[data-champ]');
      if (chc) { Sfx.click(); champPick = chc.dataset.champ; buildChampScreen(); return; }
      const tc = e.target.closest('[data-track]');
      if (tc) { Sfx.click(); S.track = tc.dataset.track; save(); buildTrackScreen(); refreshSegs(); return; }
      const cb = e.target.closest('[data-col]');
      if (cb) { Sfx.click(); const id = Core.MODELS[S.car].id; if (inCareer() && vidCar(id) && videzIma(id)) { toast(tr('Avto prebarvaš v garaži.'), 2600); return; } S.color = +cb.dataset.col;
        const g = garCar(id); if (g) { g.color = S.color; if (!career.cars.includes(id)) g.izb = true; careerSave(); } if (rentId() !== id && makCar(id)) maketaBarva(id, S.color);   // (no career, or a car not bought in it: the garage's car takes the colour too, one paint in the garage and in the race)
        save(); buildCarScreen(); return; }   // (the career's car in the garage: its paint is bought there)
      const cc = e.target.closest('#car-cats [data-cat]');   // the car screen: a category (its car), a car of the strip
      if (cc) { Sfx.resume(); Sfx.click(); pickCar(catFirst(cc.dataset.cat)); return; }
      const ck = e.target.closest('#car-strip [data-car]');
      if (ck) { Sfx.resume(); Sfx.click(); pickCar(+ck.dataset.car); return; }
    });
    for (const row of [$('car-cats'), $('car-strip')]) {
      row.addEventListener('wheel', (e) => { if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) { row.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });   // (a mouse wheel scrolls the rows sideways)
      row.addEventListener('scroll', () => rowEdges(row), { passive: true });
    }
    $('btn-retire').addEventListener('click', (e) => { e.preventDefault(); if (!race || phase !== 'racing') return; if (race.timeTrial || race.quali) { if (!Napake.izhod(() => onAction('restart'), pause)) onAction('restart'); } else { Sfx.resume(); Sfx.click(); retireTap(e.currentTarget); } });   // (a time trial, qualifying: the run again; Napake asks first over the pause whether to keep the run left)
    $('track-list').addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.matches && e.target.matches('div.track-card')) { e.preventDefault(); e.target.click(); } });   // (a card with a switch is a div)
    $('tilt-sens').addEventListener('input', (e) => { S.tiltSens = +e.target.value; save(); applySettings(); });
    $('ctrl-body').addEventListener('input', (e) => {   // Kontrole: the steering's dead zone, the share of the axis for full lock
      const t = e.target, r = Input.padRaw(); if (!r || (t.id !== 'ctl-dz' && t.id !== 'ctl-rng')) return;
      const B = ctlPadOf(r), v = +t.value;
      if (t.id === 'ctl-dz') { B.steer.dz = v / 100; $('ctl-dz-v').textContent = v + ' %'; } else { B.steer.rng = v / 100; $('ctl-rng-v').textContent = tr('{0} % osi', v); }
      ctlPadSet(r, B);
    });
    // player name: typing must not reach the game keys (Space and the arrows: preventDefault, P / Escape = pause)
    { const n = $('lp-nick'); n.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); lpSend(); } }); n.addEventListener('keyup', (e) => e.stopPropagation()); }   // (Lestvica prijateljev's nickname: Enter sends)
    for (const nm of [$('set-name'), $('on-name')]) {
      let nmOld = S.name;
      nm.addEventListener('focus', () => { nmOld = S.name; });
      nm.addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter' || e.key === 'Escape') { e.preventDefault(); if (e.key === 'Escape') { nm.value = S.name = nmOld; save(); } nm.blur(); } });   // Enter keeps, Escape undoes
      nm.addEventListener('keyup', (e) => e.stopPropagation());
      nm.addEventListener('input', () => { S.name = cleanName(nm.value) || tr(DEF.name); save(); });
      nm.addEventListener('change', () => { S.name = cleanName(nm.value) || tr(DEF.name); nm.value = S.name; save(); });
      nm.addEventListener('blur', () => { nm.value = S.name; });
    }
    $('btn-pause').addEventListener('click', (e) => { e.preventDefault(); pause(); });
    $('toast').addEventListener('click', () => { if (toastTag !== 'zvok') return; setOption('sound', 1); Sfx.resume(); toast(tr('Zvok igre je vklopljen.'), 2000); });   // (sndNote's; in the tap itself, so the browser lets the sound start)
    { const pd = $('ph-pad'), o = { passive: false };   // the photo mode: a drag round the car, two fingers or the wheel for the distance
      for (const t of ['pointerdown', 'pointermove', 'pointerup', 'pointercancel']) pd.addEventListener(t, (e) => { e.preventDefault(); photoPtr(e); }, o);
      pd.addEventListener('wheel', (e) => { e.preventDefault(); if (photo) { photo.dist = Core.clamp(photo.dist * Math.exp(e.deltaY * 0.0012), 2.5, 60); photoPose(); } }, o);
      pd.addEventListener('touchstart', (e) => e.preventDefault(), o); pd.addEventListener('touchmove', (e) => e.preventDefault(), o);
      window.addEventListener('keydown', replayKey); window.addEventListener('keydown', photoKey); }   // (replayKey first: Esc out of the photos goes back to their replay, not out of it too)
    $('btn-rescue').addEventListener('click', (e) => { e.preventDefault(); if (race && phase === 'racing') { race.rescue(race.player); pitFree(race.player, false); race.player.locked = false; $('btn-rescue').classList.add('off'); } });
    document.addEventListener('visibilitychange', () => { if (document.hidden) { pause(); Input.buzzOff(); Sfx.suspend(); stSave(); } else { checkUpdate(); Sfx.resume(); } });   // (shown again: the sound back, the race's stays silent while paused)   // (the motor off also where pause does nothing: the results)
    window.addEventListener('pagehide', () => { if (mp) Net.close(true); });   // (closing the game: the friend hears it at once, not only when the connection times out)
    window.addEventListener('pageshow', (e) => { if (e.persisted && mp) netLeave(); });   // (back from the browser's page cache: that room is closed)
    const unlock = () => Sfx.resume();
    window.addEventListener('touchend', unlock, { passive: true });
    window.addEventListener('pointerup', unlock, { passive: true });
    window.addEventListener('click', unlock, true); window.addEventListener('keydown', unlock, true);   // (a keyboard or a pad's click also unlocks)
    window.addEventListener('resize', () => {
      Render.resize(); mm.w = 0; buildMinimap(); Input.layout(); fitSegs();
      if (screen === 'car') { for (const row of [$('car-cats'), $('car-strip')]) chipInView(row, row.querySelector('.sel')); carTapLay(); }   // (turned: the chosen chips in the middle again, the car's tap over it)
    });
    { const st = $('set-test'); if (st) st.addEventListener('toggle', () => { if (st.open) fitSegs(); }); }   // (Preizkus opened: its rows of choices, not measured while it was folded (fitSegs skips a row out of sight), fitted to the panel: Starejše različice's four are wider than an upright phone's panel)
    window.addEventListener('orientationchange', () => setTimeout(() => { Render.resize(); mm.w = 0; buildMinimap(); Input.layout(); }, 250));
    document.addEventListener('fullscreenchange', onFsChange);
    document.addEventListener('webkitfullscreenchange', onFsChange);
    updateFsButtons(); updateAppButtons();
    // Dirka s prijateljem: the host's track and laps, the room code (Enter joins)
    $('on-track').addEventListener('change', netPick);
    $('on-laps').addEventListener('change', netPick);
    $('on-code').addEventListener('input', (e) => { const v = Net.normCode(e.target.value); if (v !== e.target.value) e.target.value = v; });
    $('on-code').addEventListener('keydown', (e) => { e.stopPropagation(); if (e.key === 'Enter') { e.preventDefault(); netStart('guest'); } });   // (typing is not driving: arrows move the cursor)
    $('on-code').addEventListener('keyup', (e) => e.stopPropagation());
  }

  /* ---------------- the quick entry (hitri vstop): ?proga=<id>&nacin=<way>&t=<s>&vreme=suho|dez&avto=<id>&tekmeci=<n>&lod=0|1&koraki=<4-10>&proracun=<0-40>&redko=0|1 (Core.quickArgs) opens the game
     straight on a race on that track, without the menus, the flyover or qualifying (for the tests and tools/shot.mjs; a player's link works
     the same). The way, the weather and the car are set as the menus set them; t: the race driven on the autopilot to t s after the start
     (the loading screen meanwhile; the replay has it too), then paused there. Not with a friend's challenge or ghost link ---------------- */
  let quick = null;   // (tests: what the address asked; done once the race is there, or when there is none to start)
  function quickGo() {
    const q = Core.quickArgs(location.search); if (!q) return;
    if (q.bad.length) toast(tr('Hitri vstop: neveljavno {0}.', q.bad.join(', ')), 4000);
    quick = { q, done: false };
    if (!q.track || /[#&](izziv|duh)=/.test(location.hash)) { quick.done = true; return; }   // (no race: the title)
    const d = Core.TRACKS.find(x => x.id === q.track);
    S.track = d.id; if (d.theme === 'pikes') S.pkRoad = d.id === 'pikesg' ? 'pikesg' : 'pikes';
    if (q.mode && modesOf(d).indexOf(q.mode) >= 0) S.mode = q.mode;
    if (q.weather) S.weather = q.weather;
    if (q.car) { if (owned(q.car)) S.car = Core.MODELS.findIndex(m => m.id === q.car); else toast(tr('Ta avto še ni tvoj: kupi ga v izbiri avta.'), 3000); }
    if (q.lod != null) Core.LOD.off = q.lod === 0;   // (lod=0: a big field's cars all at the full rate for the visit)
    if (q.steps != null) Core.LOD.fs = q.steps;   // (koraki=4-10: a big field's frame catches up at most that many steps for the visit)
    if (q.budget != null) Core.LOD.fb = q.budget;   // (proracun=0-40: the ms of steps a frame after which no more are caught up past the cap; 0: the cap alone)
    if (q.sparse === 0) Core.LOD.kn = 1;   // (redko=0: a big field's far cars close to another one all at the full rate, as till 29. 11.)
    save(); refreshSegs();
    if (!owned(Core.MODELS[S.car].id)) { quick.done = true; return; }   // (a career's car not bought: the menus, as their Start)
    if (S.control === 'tilt') enableTilt(true);
    Comm.unlock(); champRun = false; school = null; qual = null; pkF.fresh = true;
    repro = { seed: q.seed || 1, R: null };   // (the test mode for the visit: repeatable races)
    ensureTrack(S.track, () => { newRace(); pkFlySkip(); if (q.t > 0) quickRun(q.t); else quick.done = true; });
  }
  // the quick entry's tekmeci=<n>: a race on its track with n rivals, as the menu's Opponents for the visit (newRace's pick: at most what the
  // track takes, rivMax; more than the game's own 21 from the flying start; the Nordschleife's 100 cars against 22 or 1 on the same road);
  // any other race the menu's choice or its own (n)
  function quickRivals(n) { const q = quick && quick.q; return q && q.rivals != null && q.track === track.def.id ? Math.min(q.rivals, rivMax(track.def)) : n; }
  // the race on the autopilot up to t s after the start (or to the player's finish), a slice of it per frame under the loading screen
  function quickRun(t) {
    $('ld-msg').textContent = tr('Previjam dirko na {0} …', fmt(t)); $('loading').classList.remove('off');
    paused = true;   // (the main loop steps nothing meanwhile)
    const inp = { steer: 0, thr: 0, brk: 0, gas: 0, digital: true }, there = () => !race || phase === 'finish' || phase === 'done' || (phase === 'racing' && race.time >= t);
    const slice = () => {
      const w0 = performance.now();
      while (!there() && performance.now() - w0 < 50) {
        Core.aiControl(race.player, race, STEP); inp.steer = race.player.inSteer; inp.thr = race.player.inThr; inp.brk = race.player.inBrk;
        if (phase === 'intro' || phase === 'lights') inp.thr = 0;   // (off the gas on the grid)
        inp.gas = inp.thr > 0.05 ? 1 : 0;
        updatePhase(STEP, inp); stepRace(STEP, inp);
      }
      if (!there()) { setTimeout(slice, 0); return; }
      $('loading').classList.add('off'); paused = false; quick.done = true;
      if (race) { updateHUD(STEP); hudCol(0); }   // (the HUD as the race stands there: the place, the lap, the speed)
      if (phase === 'racing') pause();
    };
    setTimeout(slice, 0);
  }

  /* ---------------- boot ---------------- */
  function boot() {
    if (typeof THREE === 'undefined') { $('ld-msg').textContent = tr('Knjižnice za 3D grafiko ni bilo mogoče naložiti. Preveri povezavo in osveži stran.'); return; }
    try {
      seaSync(S.track); seaTrk = S.track;   // (the season of the track the game opens on: a track of the north in winter, Sever v snegu)
      track = getTrack(S.track);
      Render.init($('gl'));
      try { document.fonts.load('800 italic 20px ApexMenu'); } catch (e) { }   // (the HUD's face before the first race: its rows and clock laid out in it from the first frame)
      initAutoTier();   // the device's graphics tier for 'Samodejno' (before the first world is built)
      Render.setAtmos({ season: S.season, tod: S.tod });   // (before the first world: it is built in the season)
      track.ovire(detailTier() + (S.quality === 'retro' ? 'r' : ''));   // (the trunks a car can hit are those of the forest drawn here: js/data/ovire.js)
      Render.buildWorld(track, S.quality === 'retro' ? 0.8 : 1, detailTier());
      applyDetailDist();   // the new world's far-vegetation cull distance for this tier
      Input.init($('touch'), () => { if (screen === 'pause') resume(); else if (screen === 'none') pause(); });
      ctlLoad();   // (the keys and the pads' buttons as the player set them)
      Input.onTyre = () => { if (bg === 'race' && !replay) pitCmpNext(); };   // (T on the keyboard: the tyres for the next stop)
      Input.onFlag = () => { if (screen === 'none' && !replay) Napake.flag('key'); };   // (F: a flag in the race, Orodje za napake)
      Input.onFps = () => { PH.key = !PH.key; toast(tr('Števec sličic') + ': ' + tr(PH.key ? 'Vklop' : 'Izklop').toLowerCase(), 1400); };   // (K: frames a second, the slowest frame, steps and draw ms)
      Input.onDev = () => Napake.dev();   // (O: Prikaz za razvijalca on or off, Orodje za napake)
      Input.onReplay = () => { if (Napake.on) return; if (replay) { if (replay.here && screen === 'none') rpRace(); } else if (screen === 'none' || screen === 'pause') rpHere(); };   // (I: Posnetek do sem; in it again: Nazaj v dirko; not while marking: Označi)
      Render.onThunder = (delay, vol) => Sfx.thunder(delay, vol);   // (a thunderstorm: the thunder after each lightning)
      Render.setStorm(S.weather === 'storm');
      Input.onPad = (id, wheel) => toast(tr(!wheel ? 'Igralni plošček je povezan: leva palica krmili, RT plin, LT zavora, Start pavza. V menijih izbiraš s palico in A, B je nazaj.' : ctl.pads[id] ? 'Volan je povezan.' : 'Volan je povezan. Pedale nastaviš v Nastavitvah: Kontrole.'), 5200);
      applySettings();
      demoMake(6); demoAt = demo;
      Render.attachRace(demo);
      bindUI();
      refreshSegs();
      if (menuOn) Menu.init(MenuBridge);
      MS.init(MisBridge); ZB.init(ZbBridge); SO.init(MisBridge);
      showScreen('title');
      $('loading').classList.add('off');
      last = performance.now();
      requestAnimationFrame(frame);
      ghHash();   // (opened with a friend's ghost's link)
      chalLoad(); chalHash();   // (a challenge waiting from before, or one just opened from its link)
      if (LPX) { try { lpMine(); } catch (_) { } } lpHash(); addEventListener('hashchange', () => { lpHash(); });   // (the friends' leaderboard: the player's times seen now get a day from here on; a friend's link just opened, or opened later in this tab)
      quickGo();   // (opened with a quick entry's address: straight on a race)
      garageBack();   // (back from the garage: its car screen)
      if (prviCan()) { Shramba.keep('tdgp-prvi', '0'); prviShow(); }   // (Prvič na cesti: a new player's first start; shown again at the next start until skipped or the first race is driven)
      // offline play and the newest version when online (sw.js); a service worker needs http(s), not a local file
      if ('serviceWorker' in navigator && /^https?:$/.test(location.protocol)) navigator.serviceWorker.register('sw.js').then(g => g.update()).catch(() => { });   // (update: register alone does not ask the server for a newer sw.js, and the browser's own check can wait for many visits)
      window.__game = { skodaOf, outlineOf, mereOf, built: () => [...trackCache.keys()], get startCam() { return { v: scV, t: Render.startCam.t, T: Render.startCam.T, k: Render.startCamK() }; }, startCamForce: (v) => { scForce = v | 0; }, comm: Comm, get ver() { return gameVer(); }, get detailTier() { return detailTier(); }, get race() { return race; }, get demo() { return demo; }, get phase() { return phase; }, get pitAuto() { return { st: pa.st, t: pa.t, n: pa.n, stop: pa.stop, k: pa.k }; }, get pauseInfo() { return piInfo && JSON.parse(JSON.stringify(piInfo)); }, get stopsLog() { return tw && race ? race.cars.map(c => ({ name: c.name, me: c === race.player, n: tw.stops.get(c) || 0, sets: (tw.sets.get(c) || { h: [] }).h.slice() })) : null; }, get pitStop() { return { on: cst.on, ok: cst.ok, rows: cst.rows.slice(), sel: cst.sel && Object.assign({}, cst.sel), def: cst.def && Object.assign({}, cst.def), plan: cst.plan && Object.assign({}, cst.plan), tl: cst.tl, tl0: cst.tl0, h: cst.h, h0: cst.h0, he: cst.he }; }, msg: (t, c, d) => showMsg(t, c, d), toast: (t, ms, tag) => toast(t, ms, tag), get toastTag() { return toastTag; }, get pkFly() { return pkF.on ? { t: phaseT, k: pkF.k } : null; }, get loadMs() { return loadMs; }, get fr() { return { raf: fr.raf, drawn: fr.drawn, demo: fr.demo, hz: Math.round(1000 / vs.ms), k: vs.k }; }, get stats() { return JSON.parse(JSON.stringify(st)); }, ghostLink: null, profExport, ghShare: (id, how) => ghShare(id, how), marksOf: (id) => { const d = Core.TRACKS.find(x => x.id === id); return d ? mkGet(mkKey(d)).then(l => l.map(u => Array.from(u))) : Promise.resolve([]); }, marksFriendOf: (id) => { const d = Core.TRACKS.find(x => x.id === id); return d ? mkGet(MK_F + mkKey(d)).then(l => l.map(u => Array.from(u))) : Promise.resolve([]); }, get ghostF() { return ghFr && { name: ghFr.name, t: ghFr.t, lap: ghFr.g.lap }; }, get tower() { return tw && { rows: [...$('h-tower').querySelectorAll('.tw-r')].map(r => r.innerText.replace(/\s+/g, ' ').trim()), stops: race.cars.map(c => tw.stops.get(c) || 0) }; }, get repro() { return repro && { seed: repro.seed, on: !!(race && race.opts.repro) }; }, recSum: () => { if (!recd) return null; let h = 2166136261; for (const f of recd.frames) { const u = new Uint32Array(f.buffer, f.byteOffset, f.length); for (let i = 0; i < u.length; i++) h = Math.imul(h ^ u[i], 16777619); } return { n: recd.frames.length, h: (h >>> 0).toString(16) }; },   // (the recording's digest: the same race twice, the same frames)
        get quick() { return quick && { q: Object.assign({}, quick.q), done: quick.done }; }, get saver() { return saverOn(); }, set batLow(v) { batLow = !!v; renderSettings(); }, get screen() { return screen; }, get recFlags() { return recd ? recd.flags.map(f => Object.assign({}, f)) : null; }, S, onAction, pause, resume,
        get qual() { return qual && { id: qual.id, cr: qual.cr, seed: qual.seed, rain: qual.rain, sims: qual.sims ? qual.sims.k : 0, n: qual.nAI, lap: qual.lap, grid: qual.res ? qual.res.grid : 0 }; },
        get adapt() { return { dyn: Render.getDynScale(), fx: Render.getFxLevel(), shadowsOn: shadowsOn(), lite: shadowLite(), autoLite: autoShLite, auto: autoNoShadows, trial: perf.trial, upLock: perf.upLock, best: perf.best, pending: perf.pending, restore: perf.restore, keep: perf.keep, check: perf.check }; },
        get net() { if (!mp) return null; const R = mp.race, F = R && [...R.cars.values()][0];   // (theirs, left, got: the first of the others)
          return { role: mp.role, code: mp.code, open: Net.open, synced: Net.synced, peer: mp.peer, me: mp.me, players: mp.players.map(p => ({ id: p.id, name: p.name, car: p.car, in: p.in !== false })), track: mp.track, laps: mp.laps,
            quick: !!mp.quick, locked: Net.locked, setup: mp.setup && { grid: mp.setup.grid.slice() },
            race: R && { at: R.at, goAt: R.goAt, mine: R.mine, theirs: F ? F.fin : null, left: F ? F.left : false, got: F ? F.buf.length : 0, fins: Object.fromEntries([...R.cars].map(([k, C]) => [k, C.fin])), grid: R.grid, frameT: R.frameT, startT: R.startT, big: R.big } }; },
        now: () => Net.now(), set autoDrive(v) { autoDrive = !!v; }, get chal() { return chal && Object.assign({}, chal); }, chalPack: (o) => packStr(JSON.stringify(o)),
        lp: { get on() { return !!LPX; }, get store() { return LPX ? lpS() : null; }, key: (id) => recKey(id), open: (z) => lpOpen(z), send: () => lpSend(), mine: () => LPX ? lpMine() : null, bound: (k) => LPX ? lpBound(k, true) : 0, friends: (id) => lpFriends(Core.TRACKS.find(d => d.id === id)) },   // (tests: Lestvica prijateljev)
        svet: { get on() { return svOk(); }, key: (id) => svKey(id), res: () => { svRes(); const e = $('res-svt'); return e && !e.classList.contains('off') ? e.textContent : ''; }, get race() { return race && race.sv ? Object.assign({}, race.sv) : null; }, world: (id, n) => svWorld(Core.TRACKS.find(d => d.id === id), n), join: () => svJoin(), erase: () => svErase(), report: (id, nm) => svReport(id, nm), nick: (n) => svNick(n), set: () => { svSet(); return $('svet-body').innerHTML; } },   // (tests: Svetovna lestvica)
        get teamRadio() { return trd && { log: trd.log.slice(), cur: trd.cur && trd.cur.text }; }, get aiPit() { return aip.log.map(e => Object.assign({}, e)); }, get pitSwing() { return psw.log.map(e => Object.assign({}, e)); }, get pitOut() { return { on: !!pout.c, log: pout.log.map(e => Object.assign({}, e, { txt: e.txt.slice() })) }; }, get pitFight() { return { on: !!pfg.c, hb: pfg.hb, out: pfg.out, log: pfg.log.map(e => Object.assign({}, e, { txt: e.txt.slice() })) }; }, pitFightOpen, get pitExit() { return { hb: pxs.hb, log: pxs.log.map(e => Object.assign({}, e)) }; }, pitExitOpen, get pitTips() { return { seen: Object.assign({}, tipSeen), cur: tip.cur && tip.cur.id, log: tip.log.map(e => Object.assign({}, e)) }; }, set pitTipsSeen(o) { tipSeen = {}; for (const k in o) if (o[k] === 1) tipSeen[k] = 1; tipSave(); }, get hlv() { return { rec: hlRec && { mime: hlRec.mime, dur: hlRec.dur, w: hlRec.cv.width, h: hlRec.cv.height, lbl: hlRec.C.lbl, cap: hlRec.C.cap, t0: hlRec.C.t0, t1: hlRec.C.t1 }, vid: hlVid && { type: hlVid.type, name: hlVid.name, bytes: hlVid.blob.size, dur: hlVid.dur, wall: +hlVid.wall.toFixed(2), w: hlVid.w, h: hlVid.h, cap: hlVid.cap } }; }, set wxNext(v) { wxNext = v; }, get wxWet() { return wxWet; }, rollWet: () => MenuBridge.rollWet(), get career() { return career; }, kariera: () => MenuBridge.kariera(), karieraStart: (id, d, c) => MenuBridge.karieraStart(id, d, c), karieraTece: (id) => !!(champ && champ.id === id && !champDone()), karieraTest: () => MenuBridge.karieraTest(), get karieraTestna() { return MenuBridge.karieraTestna; }, karieraAvti: () => MenuBridge.karieraAvti(), karieraBarve: () => MenuBridge.karieraBarve(), karieraAvto: (id, k) => MenuBridge.karieraAvto(id, k), karieraVreme: (id) => MenuBridge.karieraVreme(id), karieraIzid: (c) => MenuBridge.karieraIzid(c), get demoModel() { return demoM && demoM.id; }, get carOrder() { return ORDER.map(i => Core.MODELS[i].id); }, get ghost() { return ghPlay && { car: ghPlay.M.id, name: ghPlay.M.name, t: ghPlay.t, lap: ghPlay.lap }; },
        now: () => Net.now(), set autoDrive(v) { autoDrive = !!v; }, set wxNext(v) { wxNext = v; }, get career() { return career; }, get replay() { return replay && { t: replay.t, t0: recd.frames[0][0], t1: replay.t1, i: replay.i, clk: replay.clk || 0, speed: replay.speed, play: replay.play, k: replay.k, cam: replay.cam, here: !!replay.here, mode: replay.mode, hl: replay.hl && { i: replay.hl.i, clips: replay.hl.clips.map(c => ({ t0: c.t0, t1: c.t1, k: c.k, lbl: c.lbl })) } }; }, get rpCount() { return rpCd ? rpCd.t : 0; }, get paused() { return paused; },
        get rpPit() { return recd && { log: (recd.pit || []).map(e => Object.assign({}, e)), cur: race.player.rpPit ? Object.assign({}, race.player.rpPit) : null }; }, rpSeek(t) { if (replay) { replay.t = Core.clamp(t, recd.frames[0][0], replay.t1); Render.resetCam(); } },   // (tests: the player's pit stops as recorded and as the replay has them now; the replay at t s of the race)
        rpFalls,   // (tools/posnetek.mjs, tests: the falls over an edge the recording holds)
        get radio() { return rd && { cap: $('h-radio').className ? $('h-radio').textContent : '', cur: rd.cur ? rd.cur.lbl + ' ' + rd.cur.sl : '', q: rd.q.length, log: rd.log.slice(), voice: Comm.radioVoice(), mode: Comm.radioMode }; },   // (tests: the police radio,
        radioPlace: (d, k) => track ? rdWhere(track.startS + d, k == null ? -1 : k).concat([rdSay({ en: rdWhere(track.startS + d, k == null ? -1 : k)[1] })]) : null,   // where d m after the start line is as the police say it (the caption, its English twin), and as the voice reads it)
        hud(dt = 1 / 60) { if (race) { updateHUD(dt); hudCol(dt); Comm.update(); } },   // (tests: the HUD as a frame of the running race draws it, the race itself not stepped: a paused race's HUD after sim)
        lapHTML: (v) => lapHTML(v),   // (tests: the lap's markup in the second row for a text, as setLap writes it)
        sim(sec, auto, steer, thr, brk) { pkFlySkip(); /* (a simulated race starts without Pikes Peak's flyover) */ const inp = { steer: steer || 0, thr: thr == null ? 1 : thr, brk: brk || 0, gas: thr == null || thr > 0.05 ? 1 : 0, digital: true }; for (let t = 0; t < sec && race; t += STEP) { if (auto) { Core.aiControl(race.player, race, STEP); inp.steer = race.player.inSteer; inp.thr = race.player.inThr; inp.brk = race.player.inBrk; inp.gas = inp.thr > 0.05 ? 1 : 0; } if (phase !== 'done') updatePhase(STEP, inp); if (auto && (phase === 'intro' || phase === 'lights')) inp.thr = inp.gas = 0; stepRace(STEP, inp); } },   // (the autopilot: off the gas on the grid, on it as the lights go out)
        drive(sec, f) { pkFlySkip(); const inp = { steer: 0, thr: 0, brk: 0, digital: true }; for (let t = 0; t < sec && race && phase !== 'done'; t += STEP) { Core.aiControl(race.player, race, STEP); const o = f(race.player, school && school.live, phase) || {}; inp.steer = race.player.inSteer; inp.thr = o.thr || 0; inp.brk = o.brk || 0; updatePhase(STEP, inp); stepRace(STEP, inp); } },   // (tests: the autopilot's steering, the throttle and the brake given)
        noteAt(s, v) { noteForce = s == null ? null : { s, v: v || 0 }; if (race && race.player) updateNote(race.player); const g = noteForce && track.signAt(noteForce.s, noteForce.v);   // (tests: the corner sign as at s m along the road at v m/s; null: the car's own again)
          return { key: lastNote, cls: $('h-note').className, d: $('h-note-path').getAttribute('d'), kind: g ? g.kind : null }; },
        get prvi() { return { fresh: prviFresh, can: prviCan(), race: !!(prvi && prvi.race), seen: localStorage.getItem('tdgp-prvi') === '1', state: localStorage.getItem('tdgp-prvi') }; },   // (Prvič na cesti)
        get school() { return school && { id: school.L.id, live: school.live, done: !!school.done }; }, schoolMedals: (id) => { const L = SCHOOL.find(x => x.id === id); return L && { m: schoolMedals(L), ref: schoolRef(L), rec: schoolRec(L) }; } };
    } catch (e) {
      console.error(e);
      $('ld-msg').textContent = tr('Napaka pri zagonu: {0}', e.message);
    }
  }
  window.addEventListener('load', () => setTimeout(() => {   // (the first track's scenery data first, when it has its own: js/nalozi-podatke.js)
    if (typeof NaloziPodatke === 'undefined' || typeof Core === 'undefined' || NaloziPodatke.nalozeno(S.track)) { boot(); return; }
    NaloziPodatke.nalozi(S.track).then(boot, () => { $('ld-msg').textContent = tr('Proge ni bilo mogoče naložiti. Preveri povezavo.'); });
  }, 30));
})();

