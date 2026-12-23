/* Avti, realizem skupine A (grafika/avti-realizem-a): podrobnosti dirkalnih vozil prve polovice abecede. Matej je 6. 12. izmed treh
   možnosti izbral C, zato je C privzeta; za primerjavo ostane ?realizem=a | b | c | 0 v naslovu (0: vozila kot prej, brez dodatkov).
   Datotek vozil ne spreminja (PR #480 / #1077 jih urejata): ovije look.build in doda podrobnosti s kompletom (K) po glavnem plašču.
   Klici risanja ostanejo isti (vse v telesu avta), raste samo število trikotnikov.
     A (malo)     steklo zaobljeno (glassBend: le senčenje, 0 trikotnikov) in rdeči odsevniki zadaj (cestna vozila in reli: obvezni)
     B (srednje)  A + zadnja tablica brez napisa (520 x 110 mm, modri pas EU), manjkajoča vzvratna ogledala
     C (privzeto) B + podrobnosti samo za Visoki (igralčev avto): brisalci, antena, kljuke, zadnji brisalec; rivali in telefon kot pri B
   Viri: tablica en.wikipedia.org/wiki/Vehicle_registration_plates_of_Europe (520 x 110, modri pas); odsevniki in luči
   en.wikipedia.org/wiki/Automotive_lighting (rear reflectors); ogledala en.wikipedia.org/wiki/Wing_mirror. */
(function () {
  'use strict';
  if (typeof VEHICLE_DEFS === 'undefined') return;
  let L = 'c';
  try { const q = new URLSearchParams(location.search).get('realizem'); if (q != null) L = q.toLowerCase(); } catch (e) { L = 'c'; }
  if (L === '0') return;   // (the vehicles as their files draw them: for the before / after pictures)
  if (!['a', 'b', 'c'].includes(L)) L = 'c';
  const RANK = { a: 1, b: 2, c: 3 }[L];
  // vozila: cesta (odsevniki; odsev: del, na katerem sta (sicer ju razvrsti telo: pri MEDVEDU bi padla v četrtini, ki ne bi več ležali ravno); tablica, kjer je še ni: plate false, ko jo avto že ima), zaprto (zaobljeno steklo), ogl (manjkajoče ogledalo: x, y, z), ty (tablica: y), plate false: brez, brisalci false: brez skupnih brisalcev (BLISK: dirkalnik iz 30-ih z majhnim vetrobranom)
  const T = {
    bizon:    { cesta: false, zaprto: false },
    blisk:    { cesta: false, zaprto: false, brisalci: false },
    gad:      { cesta: true, plate: false, zaprto: false },
    gams:     { cesta: true, zaprto: true },
    goljat:   { cesta: false, zaprto: true, ogl: true },
    gozdar:   { cesta: false, zaprto: true },
    hrosc:    { cesta: true, zaprto: true, ogl: true },
    jastreb:  { cesta: true, plate: false, zaprto: true, ogl: true },
    jelen:    { cesta: true, plate: false, zaprto: true },
    jezek:    { cesta: true, plate: false, zaprto: true },
    kamen:    { cesta: true, zaprto: true },
    kozorog:  { cesta: false, zaprto: false },
    kuna:     { cesta: true, zaprto: true },
    lev:      { cesta: true, plate: false, zaprto: false },
    levk:     { cesta: true, plate: false, zaprto: false },
    levs:     { cesta: true, zaprto: true },
    lisica:   { cesta: true, plate: false, zaprto: false },
    medved:   { cesta: true, plate: false, zaprto: true, odsev: 'bumperR' },
    merjasec: { cesta: true, zaprto: true },
    miska:    { cesta: true, zaprto: true, ogl: true },
  };
  const WH = [0.93, 0.93, 0.9], EU = [0.12, 0.25, 0.62], RED = [0.62, 0.05, 0.04], DK = [0.1, 0.1, 0.11];
  const wrap = (def) => {
    const o = T[def.id], look = def.look; if (!o || !look || typeof look.build !== 'function') return;
    const orig = look.build;
    if (RANK >= 3) look.hi = true;
    // the Normalni budget (1400 for a car) is spent on most of them already: A +10, B / C +80 (a rival in full view: +16..+64 triangles)
    if (!look.budget && !['goljat', 'kamen'].includes(def.id)) look.budget = { outer: 1400 + (RANK >= 2 ? 80 : 10), inner: 800 };
    look.build = function (K) {
      let KK = K, ogl = null;   // (ogl: what the car's own K.deli('ogledala') answered, null: it never asked)
      if (o.ogl) {   // (the garage's mirrors fitted, mounts.ogledala: the stock pair below is not drawn under them)
        KK = Object.create(K);
        KK.deli = function (id, stock, around) { const n = K.deli(id, stock, around); if (id === 'ogledala') ogl = n; return n; };
      }
      if (o.zaprto) {   // (A: the main loft's glass shaded as if curved, unless the car says otherwise)
        if (KK === K) KK = Object.create(K);
        let first = true;
        KK.loft = function (secs, col, op) {
          if (first) { first = false; op = Object.assign({ glassBend: [14, 26], glassBendTop: { gf: [14, 30] } }, op || {}); }
          return K.loft(secs, col, op);
        };
      }
      const r = orig.call(this, KK);
      add(K, o, ogl);
      return r;
    };
  };
  function add(K, o, ogl) {
    const S = K.body.secs.slice().sort((a, b) => a[0] - b[0]), R = S[0], N = S[S.length - 1];
    const xr = R[0] - 0.006, yb = R[2], yt = R[3], w = R[1];
    if (o.cesta) {   // A: the red reflectors low on the tail's corners
      for (const sd of [-1, 1]) K.rect(xr, yb + 0.12, sd * w * 0.78, 0.07, 0.035, RED, o.odsev ? { dir: '-x', host: o.odsev } : { dir: '-x' });
    }
    if (RANK >= 2 && o.cesta && o.plate !== false) {   // B: the rear plate, no text (a thin dark frame, the blue band on its left)
      const y = o.ty != null ? o.ty : yb + 0.33 * (yt - yb), x = xr - 0.004;
      K.box(x + 0.012, y - 0.065, 0, 0.012, 0.13, 0.54, 0, DK);
      K.rect(x, y, 0.01, 0.48, 0.105, WH, { dir: '-x' });
      K.rect(x, y, -0.25, 0.04, 0.105, EU, { dir: '-x' });
    }
    if (RANK >= 2 && o.ogl) {   // B: a door mirror each side at the windscreen's foot
      const gi = S.findIndex(s => s[7] === 'gf'), F = gi >= 0 && S[gi + 1] ? S[gi + 1] : S[Math.floor(S.length * 0.6)];
      const stock = () => { for (const sd of [-1, 1]) K.mirror(F[0] - 0.08, F[3] + 0.08, sd * (F[1] + 0.03), { col: K.paint }); };
      // (the garage's in their place: the car's own K.deli('ogledala') has drawn them (ogl: its option), else K.deli here; stock: as ever)
      if (ogl == null) K.deli('ogledala', stock); else if (!ogl) stock();
    }
    if (RANK >= 3 && K.hi) {   // C, the player's car only: wipers, an aerial, door handles, a rear wiper
      const gi = S.findIndex(s => s[7] === 'gf');
      if (o.brisalci !== false && gi >= 0 && S[gi + 1]) { const x = S[gi + 1][0] - 0.03;
        for (const z of [-0.32, 0.18]) { try { K.bar([x, K.topY(x, z) + 0.01, z], [x - 0.06, K.topY(x - 0.06, z + 0.4) + 0.01, z + 0.4], 0.009, K.black, { n: 4 }); } catch (e) {} } }
      const ri = S.findIndex(s => s[7] === 'r');
      if (o.zaprto && ri >= 0 && !(K.fitted && K.fitted.antena)) { const x = S[ri][0] + 0.1; try { const y = K.topY(x, 0.35); K.bar([x, y, 0.35], [x - 0.12, y + 0.38, 0.35], 0.004, K.black, { n: 3 }); } catch (e) {} }   // (the aerial: not out of an open cockpit; the LEV and the KOZOROG draw their own; the garage's aerial goes in its place)
      const bi = S.findIndex(s => s[7] === 'gr');
      if (bi >= 0 && S[bi + 1]) { const a = S[bi], b = S[bi + 1], x = a[0] + 0.05; try { K.bar([x, a[5] + 0.03, 0], [x + 0.05, a[5] + 0.03 + (b[5] - a[5]) * 0.3, 0.3], 0.008, K.black, { n: 4 }); } catch (e) {} }
      if (o.zaprto && ri >= 0) for (const sd of [-1, 1]) { const s = S[ri]; K.rect(s[0] + 0.25, s[3] - 0.05, sd * (s[1] + 0.006), 0.12, 0.025, K.black, { dir: sd < 0 ? '-z' : 'z' }); }
    }
  }
  for (const d of VEHICLE_DEFS) if (d && T[d.id]) wrap(d);
})();
