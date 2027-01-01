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
  // 1. 1. (P3c, P3d): the first events on the free tracks, about 2 minutes each: races and time trials in turn (cas: the lent truck's own target time in s,
  // dry and rain, driven by the game's own driver; the medals Kariera.casi), then the Start Cup, its tracks one race after another
  const DEPO_PRVIH = [['monaco'], ['mapileng', [116, 142]], ['koror'], ['monaco', [128.8, 158]], ['mapileng']], DEPO_START = ['monaco', 'mapileng', 'koror'];
  const DEPO_NAGRADA = { dirka: 2500, kronometer: 2500, pokal: 7500 };   // (theirs: as CIRCUIT's first cards and its start cup)
  const DEPO_ZADNJE = 20;                    // a race of the cup not finished: the last place of the field
  const DEPO_CAT = 'tovornjaki';             // the depot lends its truck: no truck of the player's needed
  const KADER = [45, 65, 85];                // filming: the % in frame for 1, 2, 3 ★ (the marks on the IN FRAME bar)
  const SNEMANJE_S = 60;                     // a filming's length in seconds
  const SNEMANJE_STOPNJA = 2;                // its money: a single event of this stage
  const OKVIR = [0.36, 0.30];                // the frame: the player's car within these halves of the screen (x, y; 1 = the edge)

  const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
  const num = (x) => Number.isFinite(x) && x >= 0 ? Math.floor(x) : 0;
  const kraj = (s) => String(s || '').split(',')[0].trim();

  /* ---- TRUCK DEPOT: the first five and the Start Cup (DEPO_PRVIH), then the races on circuits (the trucks' tracks, as the class cups'), shortest first, spread over the lengths; the laps DEPO_KROGI, the shorter race first ---- */
  function depo(tracks, zaprta) {   // (zaprta(def): a track the free edition does not race, MENU.zaklenjena: there every race x.polna, locked)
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
    const stare = dirke.map(x => x.id);   // (the old list: a race opened when the one before it had a star; kept for the careers begun then)
    if (dirke.length === DEPO_N && K.ZACETNE.every(id => Z.has(id))) {
      const ime = (id) => { const d = Z.get(id); return [kraj(d.name), kraj((d.en && d.en.name) || d.name)]; }, st = K.STOPNJE[0], km = (id) => Math.round(K.km(Z.get(id)) * 10) / 10;
      const nov = (o) => Object.assign({ laps: 1, cat: DEPO_CAT, krog: true, nagrada: DEPO_NAGRADA[o.kind], stopnja: 1, diff: st ? st.diff : 1 }, o);
      const prvih = DEPO_PRVIH.map(([id, cas]) => { const k = !cas && dirke.findIndex(x => x.tracks[0] === id); if (!cas && k >= 0) return dirke.splice(k, 1)[0];
        const [a, b] = ime(id); return nov(Object.assign({ id: (cas ? 'td-cas-' : 'td-') + id, kind: cas ? 'kronometer' : 'dirka', vrsta: cas ? 'tt' : K.vrsta(Z.get(id)), tracks: [id], km: km(id), name: a, en: { name: b } }, cas ? { casi: K.casi(cas) } : null)); });
      prvih.push(nov({ id: 'td-start', kind: 'pokal', vrsta: 'krog', tracks: DEPO_START.slice(), krogi: DEPO_START.map(() => 1), zv: K.KROG_ZV.slice(), km: Math.round(DEPO_START.reduce((a, id) => a + K.km(Z.get(id)), 0) * 10) / 10, name: 'Začetni pokal', en: { name: 'Start Cup' } }));
      dirke.unshift(...prvih);
    }
    const L1 = K.lestvica(dirke.length); dirke.forEach((x, k) => { x.n = k + 1; x.prag = L1[k]; });
    if (K.vProsti(tracks, zaprta)) dirke.forEach(x => { x.polna = true; });   // (none of them is in the free game, Kariera.BREZPLACNO)
    return { id: 'depo', name: 'TRUCK DEPOT', dirke, stare, max: dirke.reduce((a, x) => a + naj(x), 0) };
  }
  const naj = (x) => x.zv ? x.zv[0] : 3;   // (an event's most stars)
  // a race's best place: its own, or the better one of the race it took the place of
  const mesto = (p, x) => { const a = num(p[x.id]), b = x.prej ? num(p[x.prej]) : 0; return a && b ? Math.min(a, b) : a || b; };
  // an event opens by the depot's stars (prag, Kariera.lestvica); one with a place stays open, and in a career begun before that (pot.prejRed) the old rule
  // opens it too: the race before it in the old list has a star. manjka: the stars still missing; done: the races of a cup on the way
  const depoZvezdice = (pokali, D) => D.dirke.reduce((a, x) => a + K.zvezdice(x, mesto(pokali || {}, x)), 0);   // (the depot's stars: for the career's total, Kariera.pot's opt.depo)
  function depoView(car, D, P) {
    const p = (isObj(car) && isObj(car.pot) && isObj(car.pot.pokali)) ? car.pot.pokali : {};
    const pot = (isObj(car) && isObj(car.pot)) ? car.pot : {}, tek = isObj(pot.depo) && Array.isArray(pot.depo.mesta) ? pot.depo : null;
    const zvOf = (x) => K.zvezdice(x, mesto(p, x)), z = depoZvezdice(p, D);
    const prejOdprt = (x) => { const k = pot.prejRed ? (D.stare || []).indexOf(x.id) : -1; return k === 0 || k > 0 && zvOf(D.dirke.find(e => e.id === D.stare[k - 1])) >= 1; };
    const dirke = D.dirke.map(x => {
      const best = mesto(p, x), zv = K.zvezdice(x, best), odprt = z >= (x.prag || 0) || best >= 1 || prejOdprt(x);
      const o = Object.assign({}, x, { best, zvezdice: zv, max: naj(x), kovanci: K.kovanci(x, P), stanje: x.polna || !odprt ? 'zaklenjen' : zv ? 'osvojen' : 'odprt' });
      if (!odprt) o.manjka = x.prag - z;
      if (x.zv) o.done = tek && tek.id === x.id && tek.mesta.length < x.tracks.length ? tek.mesta.length : 0;
      return o;
    });
    return { id: D.id, name: D.name, dirke, zvezdice: z, max: D.max };
  }
  function placaj(car, id, x, zPrej, zZdaj, P, ime, en) {
    const k = K.kovanci(x, P), add = (zZdaj ? k[zZdaj - 1] : 0) - (zPrej ? k[zPrej - 1] : 0);
    return add > 0 ? [{ id, name: ime, en, amount: add }] : [];
  }
  // the end of a depot race: place (1 = the winner; 0: not finished). Stars and money as the career's single races (5 B): more stars pay the difference.
  // A cup: krog, the race of it just driven (0 the first); its places wait in pot.depo, a race counts once, one not finished as the last place; after the
  // last race the cup's place is their mean. pokal: { krog, of, mesto (after the last one) }
  function poDepoju(car, id, place, D, P, krog) {
    const c = Object.assign({}, car), pot = Object.assign({ pokali: {} }, c.pot), x = D.dirke.find(e => e.id === id);
    pot.pokali = Object.assign({}, pot.pokali); c.pot = pot;
    const before = x ? mesto(pot.pokali, x) : 0, zPrej = x ? K.zvezdice(x, before) : 0;
    let pokal = null;
    if (x && x.zv && krog != null) {   // (no race number: the place is the whole cup's)
      const tek = isObj(pot.depo) && pot.depo.id === id && Array.isArray(pot.depo.mesta) ? pot.depo.mesta : [], of = x.tracks.length;
      if (krog !== tek.length || !(Number.isInteger(place) && place >= 0)) return { career: c, nagrade: [], zvezdice: { prej: zPrej, zdaj: zPrej } };
      const m = tek.concat(place || DEPO_ZADNJE); pokal = { krog: m.length, of };
      if (m.length < of) { pot.depo = { id, mesta: m }; return { career: c, nagrade: [], zvezdice: { prej: zPrej, zdaj: zPrej }, pokal }; }
      delete pot.depo; place = pokal.mesto = Math.round(m.reduce((a, v) => a + v, 0) / of);
    }
    if (!x || !(Number.isInteger(place) && place >= 1)) return { career: c, nagrade: [], zvezdice: { prej: zPrej, zdaj: zPrej } };
    if (!before || place < before) pot.pokali[id] = place;
    const zZdaj = K.zvezdice(x, mesto(pot.pokali, x));
    return { career: c, nagrade: placaj(c, 'depo:' + id, x, zPrej, zZdaj, P, 'Tovorni depo · ' + x.name + ' · ' + place + '. mesto', 'Truck depot · ' + x.en.name + ' · P' + place), zvezdice: { prej: zPrej, zdaj: zZdaj }, pokal };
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

  const api = { ODLOCITVE, DEPO_N, DEPO_STOPNJE, DEPO_CAT, DEPO_PRVIH, DEPO_START, KADER, SNEMANJE_S, OKVIR, LETALA, depo, depoView, depoZvezdice, poDepoju, vKadru, stevec, ocena, letalisceView, poSnemanju, snemanjeId };
  if (typeof window !== 'undefined') window.KarieraMesta = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
