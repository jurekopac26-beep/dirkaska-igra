// Kariera Atlas: the place TRUCK DEPOT (docs/kariera-atlas.md, #1554; O-27-4). The rules (pure, node and the browser) and its window
// (DOM only, no 3D: no draw calls of its own). The map opens it: KarieraMesta.ui.depo(...); the game starts the depot's race (its id) and
// pays what poDepoju gives, as it does Kariera.poPokalu's. The saves: career.pot.pokali[id] (the best place).
(function () {
  'use strict';
  const K = (typeof window !== 'undefined' && window.Kariera) || (typeof require === 'function' ? require('./kariera.js') : null);

  const DEPO_N = 6;                          // the depot's races (26. 11.)
  const DEPO_STOPNJE = [1, 1, 2, 2, 3, 3];   // a race's stage: its money (Kariera's posamezna) and its rivals' pace
  const DEPO_CAT = 'tovornjaki';             // the depot lends its truck: no truck of the player's needed
  const isObj = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
  const num = (x) => Number.isFinite(x) && x >= 0 ? Math.floor(x) : 0;
  const kraj = (s) => String(s || '').split(',')[0].trim();

  /* ---- TRUCK DEPOT: 6 races on circuits (the trucks' tracks, as the class cups'), shortest first, spread over the lengths ---- */
  function depo(tracks) {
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
      const d = T.find(x => x.id === id), s = DEPO_STOPNJE[k], st = K.STOPNJE[s - 1];
      return { id: 'td-' + (k + 1) + '-' + id, n: k + 1, kind: 'dirka', vrsta: 'krog', cat: DEPO_CAT, stopnja: s, diff: st ? st.diff : 1, tracks: [id],
        km: Math.round(L.get(id) * Math.max(1, d.laps || 1) * 10) / 10, name: kraj(d.name), en: { name: kraj((d.en && d.en.name) || d.name) } };
    });
    return { id: 'depo', name: 'TRUCK DEPOT', dirke, max: dirke.length * 3 };
  }
  // a race opens when the one before has a star (the first always)
  function depoView(car, D, P) {
    const p = (isObj(car) && isObj(car.pot) && isObj(car.pot.pokali)) ? car.pot.pokali : {};
    let prej = true, z = 0;
    const dirke = D.dirke.map(x => {
      const best = num(p[x.id]), zv = K.zvezdice(x, best); z += zv;
      const o = Object.assign({}, x, { best, zvezdice: zv, kovanci: K.kovanci(x, P), stanje: !prej ? 'zaklenjen' : zv ? 'osvojen' : 'odprt' });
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
    const before = num(pot.pokali[id]), zPrej = x ? K.zvezdice(x, before) : 0;
    if (!x || !(Number.isInteger(place) && place >= 1)) return { career: c, nagrade: [], zvezdice: { prej: zPrej, zdaj: zPrej } };
    if (!before || place < before) pot.pokali[id] = place;
    const zZdaj = K.zvezdice(x, pot.pokali[id]);
    return { career: c, nagrade: placaj(c, 'depo:' + id, x, zPrej, zZdaj, P, 'Tovorni depo · ' + x.name + ' · ' + place + '. mesto', 'Truck depot · ' + x.en.name + ' · P' + place), zvezdice: { prej: zPrej, zdaj: zZdaj } };
  }

  const api = { DEPO_N, DEPO_STOPNJE, DEPO_CAT, depo, depoView, poDepoju };
  if (typeof window !== 'undefined') window.KarieraMesta = api;
  if (typeof module !== 'undefined') module.exports = api;
})();
