// Kariera Atlas: the places TRUCK DEPOT and AIRFIELD (docs/kariera-atlas.md, #1554; O-27-4). The rules (pure, node and the browser) and
// their windows (DOM only, no 3D: no draw calls of their own). The map (js/kariera-dolina.js) opens them: KarieraMesta.ui.depo(...) and
// KarieraMesta.ui.letalisce(...); the game starts the depot's race (its id) and the filming (helicopter or plane), and pays what
// poDepoju / poSnemanju give, as it does Kariera.poPokalu's. The saves: career.pot.pokali[id] (the best place; filming: 4 − stars).
(function () {
  'use strict';
  const K = (typeof window !== 'undefined' && window.Kariera) || (typeof require === 'function' ? require('./kariera.js') : null);

  // the decisions: letalo, »does the plane bring its own 3 ★?« (decided 5. 12.: 'svoje'); 'skupne' would be one filming of 3 ★, either aircraft;
  // 'svoje': 3 ★ each, 6 in all
  const ODLOCITVE = { letalo: 'svoje' };
  const DEPO_N = 6;                          // the depot's races (26. 11.)
  const DEPO_STOPNJE = [1, 1, 2, 2, 3, 3];   // a race's stage: its money (Kariera's posamezna) and its rivals' pace
  const DEPO_KROGI = (km) => km < 2 ? 3 : km < 5.5 ? 2 : 1;   // a race's laps: about 2 minutes in a truck for the first race, each next one longer, the last about 5½ (the user's decision of 31. 12. 2026)
  // the first races on the free tracks (Kariera.ZACETNE; uporabnik 31. 12. 2026, #2406): in place of the three shortest, whose stars count at them
  // (prej: the old race's id); Monaco one lap, about 2 minutes
  const DEPO_ZACETEK = [['monaco', 1], ['spa', 1], ['zurich', 1]];
  const DEPO_CAT = 'tovornjaki';             // the depot lends its truck: no truck of the player's needed
  const KADER = [45, 65, 85];                // filming: the % in frame for 1, 2, 3 ★ (the marks on the IN FRAME bar)
  const SNEMANJE_S = 60;                     // a filming's length in seconds
  const SNEMANJE_STOPNJA = 2;                // its money: a single event of this stage
  const OKVIR = [0.36, 0.30];                // the frame: the player's car within these halves of the screen (x, y; 1 = the edge)

  const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
  const num = (x) => Number.isFinite(x) && x >= 0 ? Math.floor(x) : 0;
  const kraj = (s) => String(s || '').split(',')[0].trim();

  /* ---- TRUCK DEPOT: 6 races on circuits (the trucks' tracks, as the class cups'), shortest first, spread over the lengths; the laps DEPO_KROGI, the shorter race first ---- */
  function depo(tracks, zaprta) {   // (zaprta(def): a track the open edition does not race, MENU.zaklenjena: its race x.polna, locked)
    const T = (tracks || []).filter(d => K.prava(d) && !d.ice && K.vrsta(d) === 'krog' && !K.LEGENDE.includes(d.id));
    const L = new Map(T.map(d => [d.id, K.km(d)]));
    const pool = T.filter(d => L.get(d.id) < K.DOLGA).sort((a, b) => L.get(a.id) - L.get(b.id) || (a.id < b.id ? -1 : 1));
    const ids = [];
    for (let k = 0; k < DEPO_N && ids.length < pool.length; k++) {
      let i = Math.min(pool.length - 1, Math.floor(pool.length * (k + 0.5) / DEPO_N));
      while (ids.includes(pool[i].id)) i = (i + 1) % pool.length;
      ids.push(pool[i].id);
    }
    const dirke = ids.map((id, k) => {
      const d = T.find(x => x.id === id), n = DEPO_KROGI(L.get(id));
      return { id: 'td-' + (k + 1) + '-' + id, laps: n, kind: 'dirka', vrsta: 'krog', cat: DEPO_CAT, tracks: [id],
        km: Math.round(L.get(id) * n * 10) / 10, name: kraj(d.name), en: { name: kraj((d.en && d.en.name) || d.name) } };
    }).sort((a, b) => a.km - b.km).map((x, k) => { const s = DEPO_STOPNJE[k], st = K.STOPNJE[s - 1]; return Object.assign(x, { n: k + 1, stopnja: s, diff: st ? st.diff : 1 }); });   // (the id as it was: the places kept)
    const Z = new Map((tracks || []).filter(K.prava).map(d => [d.id, d]));
    if (dirke.length === DEPO_N && K.ZACETNE.every(id => Z.has(id))) DEPO_ZACETEK.forEach(([id, n], k) => {
      const d = Z.get(id), x = dirke[k];
      dirke[k] = Object.assign({}, x, { id: x.id.replace(/[^-]+$/, id), prej: x.id, laps: n, tracks: [id], km: Math.round(K.km(d) * n * 10) / 10, name: kraj(d.name), en: { name: kraj((d.en && d.en.name) || d.name) } });
    });
    if (zaprta) dirke.forEach(x => { if (zaprta(T.find(d => d.id === x.tracks[0]) || Z.get(x.tracks[0]))) x.polna = true; });
    return { id: 'depo', name: 'TRUCK DEPOT', dirke, max: dirke.length * 3 };
  }
  // a race's best place: its own, or the better one of the race it took the place of
  const mesto = (p, x) => { const a = num(p[x.id]), b = x.prej ? num(p[x.prej]) : 0; return a && b ? Math.min(a, b) : a || b; };
  // a race opens when the one before has a star (the first always)
  function depoView(car, D, P) {
    const p = (isObj(car) && isObj(car.pot) && isObj(car.pot.pokali)) ? car.pot.pokali : {};
    let prej = true, z = 0;
    const dirke = D.dirke.map(x => {
      const best = mesto(p, x), zv = K.zvezdice(x, best); z += zv;
      const o = Object.assign({}, x, { best, zvezdice: zv, kovanci: K.kovanci(x, P), stanje: x.polna ? 'zaklenjen' : zv ? 'osvojen' : !prej ? 'zaklenjen' : 'odprt' });
      prej = zv >= 1; return o;
    });
    return { id: D.id, name: D.name, dirke, zvezdice: z, max: D.max };
  }
  function placaj(car, id, x, zPrej, zZdaj, P, ime, en) {
    const k = K.kovanci(x, P), add = (zZdaj ? k[zZdaj - 1] : 0) - (zPrej ? k[zPrej - 1] : 0);
    return add > 0 ? [{ id, name: ime, en, amount: add }] : [];
  }
  // the end of a depot race: place (1 = the winner). Stars and money as the career's single races (5 B): more stars pay the difference
  function poDepoju(car, id, place, D, P) {
    const c = Object.assign({}, car), pot = Object.assign({ pokali: {} }, c.pot), x = D.dirke.find(e => e.id === id);
    pot.pokali = Object.assign({}, pot.pokali); c.pot = pot;
    const before = x ? mesto(pot.pokali, x) : 0, zPrej = x ? K.zvezdice(x, before) : 0;
    if (!x || !(Number.isInteger(place) && place >= 1)) return { career: c, nagrade: [], zvezdice: { prej: zPrej, zdaj: zPrej } };
    if (!before || place < before) pot.pokali[id] = place;
    const zZdaj = K.zvezdice(x, mesto(pot.pokali, x));
    return { career: c, nagrade: placaj(c, 'depo:' + id, x, zPrej, zZdaj, P, 'Tovorni depo · ' + x.name + ' · ' + place + '. mesto', 'Truck depot · ' + x.en.name + ' · P' + place), zvezdice: { prej: zPrej, zdaj: zZdaj } };
  }

  /* ---- AIRFIELD: TV filming from a helicopter (can hover) or a plane (cannot) ---- */
  const LETALA = [
    { id: 'heli', name: 'HELICOPTER', sl: 'HELIKOPTER', sub: 'Can hover', subSl: 'Lahko lebdi', lebdi: true },
    { id: 'letalo', name: 'PLANE', sl: 'LETALO', sub: 'Cannot hover', subSl: 'Ne more lebdeti', lebdi: false },
  ];
  const snemanjeId = (v) => ODLOCITVE.letalo === 'svoje' ? 'af-' + v : 'af';
  const snemanjeX = { kind: 'dirka', stopnja: SNEMANJE_STOPNJA };
  // the frame: is the player's car (its screen point, -1..1 both ways; behind the camera: null) in it
  const vKadru = (q) => !!q && Math.abs(q.x) <= OKVIR[0] && Math.abs(q.y) <= OKVIR[1];
  // a filming counted: every frame's dt and whether the car was in it → the % in frame (0–100, whole)
  function stevec() {
    let vse = 0, notri = 0;
    return { dodaj(dt, ok) { if (dt > 0 && dt < 1) { vse += dt; if (ok) notri += dt; } }, get odstotek() { return vse ? Math.floor(100 * notri / vse) : 0; }, get cas() { return vse; } };
  }
  // the % → the stars (KADER) and whether the TV buys it (0 %: no pay, no stars, 4 B)
  function ocena(pct) {
    const p = Math.max(0, Math.min(100, Math.floor(Number(pct) || 0)));
    return { odstotek: p, zvezdice: KADER.filter(t => p >= t).length, kupljeno: p > 0 };
  }
  // the saved filming: pokali[id] = 4 − stars (a place: 1 = 3 ★), so Kariera.zvezdice reads it as a single race's ('dirka': 1st 3, 2nd 2, 4th 1)
  const mestoZa = (z) => z >= 3 ? 1 : z === 2 ? 2 : z === 1 ? 4 : 0;
  function letalisceView(car) {
    const p = (isObj(car) && isObj(car.pot) && isObj(car.pot.pokali)) ? car.pot.pokali : {};
    const zv = (v) => K.zvezdice(snemanjeX, num(p[snemanjeId(v)]));
    const letala = LETALA.map(l => Object.assign({}, l, { zvezdice: zv(l.id) }));
    const ids = [...new Set(LETALA.map(l => snemanjeId(l.id)))];
    return { id: 'letalisce', name: 'AIRFIELD', letala, zvezdice: ids.reduce((a, id) => a + K.zvezdice(snemanjeX, num(p[id])), 0), max: ids.length * 3, kader: KADER.slice(), cas: SNEMANJE_S };
  }
  function poSnemanju(car, vozilo, pct, P) {
    const c = Object.assign({}, car), pot = Object.assign({ pokali: {} }, c.pot), o = ocena(pct), id = snemanjeId(vozilo === 'letalo' ? 'letalo' : 'heli');
    pot.pokali = Object.assign({}, pot.pokali); c.pot = pot;
    const zPrej = K.zvezdice(snemanjeX, num(pot.pokali[id]));
    if (!o.kupljeno) return { career: c, nagrade: [], ocena: o, zvezdice: { prej: zPrej, zdaj: zPrej } };
    const m = mestoZa(o.zvezdice), before = num(pot.pokali[id]);
    if (m && (!before || m < before)) pot.pokali[id] = m;
    const zZdaj = K.zvezdice(snemanjeX, num(pot.pokali[id]));
    return { career: c, nagrade: placaj(c, 'snemanje:' + id, snemanjeX, zPrej, zZdaj, P, 'Letališče · TV snemanje · ' + o.odstotek + ' %', 'Airfield · TV filming · ' + o.odstotek + ' %'), ocena: o, zvezdice: { prej: zPrej, zdaj: zZdaj } };
  }

  const api = { ODLOCITVE, DEPO_N, DEPO_STOPNJE, DEPO_CAT, KADER, SNEMANJE_S, OKVIR, LETALA, depo, depoView, poDepoju, vKadru, stevec, ocena, letalisceView, poSnemanju, snemanjeId };
  if (typeof window !== 'undefined') window.KarieraMesta = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
