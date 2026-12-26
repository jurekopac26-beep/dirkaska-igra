/* Maketa »Šola vožnje«: avti, oznake lokacij, puščice, kamera za avtom in 17 slik (?slika=1…17). */
(function () {
  'use strict';
  const S = window.Scena, ST = window.Steza, V3 = THREE.Vector3, PI = Math.PI;
  const LINE = ST.LINE, LOCI = ST.LOCI, RACE = ST.RACE, GRID = ST.GRID, FIN = ST.FIN;
  const MS = window.Mesto, LN = MS.LANE, ROUTE = MS.ROUTE, GR = MS.GRID;
  const q = new URLSearchParams(location.search);
  const MINT = 0x3dffd0, AMBER = 0xffb020, W = 1600, H = 900;
  const PLAYER = { id: 'kaze', col: 0xe8261c }, RIVAL = { id: 'strega', col: 0x1c7bff };
  // parkirana vozila: vsak model iz igre vsaj enkrat; osebni 80 %, ostali (tovorni, terenski, dirkalni, posebni) 20 %
  const PASS = ['kaze', 'vortex', 'sokol', 'panter', 'jelen', 'lisica', 'sakal', 'merjasec', 'ris', 'pico', 'p206', 'miska', 'kolibri', 'raketa', 'levs', 'levk', 'osa', 'kuna',
    'strega', 'perun', 'skorpijon', 'modras', 'kondor', 'rally', 'lev', 'zmaj', 'gams', 'muscle', 'jastreb', 'gad', 'blisk', 'ev', 'jezek', 'vidra'];
  const LONG = ['titan', 'kamen', 'tur', 'predsednik', 'goljat', 'cisterna'], TANKER = 'zrcalni', SHORT = ['pico', 'p206', 'miska', 'kolibri', 'osa', 'kuna'];
  // svetle, žive barve (nobene črne ali zelo temne)
  const PARK_COLS = [0xe53a2f, 0xff7a1a, 0xffc61a, 0xf2e23a, 0x9bd62f, 0x3cc45a, 0x1fc7a8, 0x2ec4f0, 0x2f8bf2, 0x6a6cf5, 0xa55cf0, 0xf05ab4, 0xff8fa8, 0xf5f5f0, 0xcdd5dc, 0x8fd8ff, 0xffa24a, 0x58e0c0];

  /* 17 slik. Na parkirišču: at = [x, z] ob poti šole (smer iz poti). Na stezi: u = razdalja od štartne črte, s = odmik od sredine.
     V mestu: d = [razdalja po osi dirke od štartne črte (cilj pri 500), prečni odmik (desno pozitivno)];
     others = [model, barva, razdalja ali 'trak:razdalja', prečni odmik, 1 = vozi nasproti, oznaka]. */
  // tekmovalci ulične dirke in promet: svetle barve, nobene črne ali zelo temne
  const C1 = ['vortex', 0xffc61a], C2 = ['muscle', 0x3cc45a], C3 = ['jastreb', 0xff7a1a], C4 = ['zmaj', 0xa55cf0];
  const car = (c, d, t, tag) => [c[0], c[1], d, t, 0, tag];
  const grid = tags => [C1, C2, C3, C4].map((c, i) => car(c, GR[i][0], GR[i][1], tags && tags[i]));
  const SHOTS = {
    1: { at: [-56, 33], kmh: 0, t: 1, st: 'active', hud: { m: 1, txt: 'Zapelji do svetlečega kroga.', ico: 'S' } },
    2: { at: [-5, 33], kmh: 24, t: 2, st: 'new', air: 'N', hud: { m: 2, txt: 'Odlično! Zavij levo in zapelji do naslednjega kroga.', ico: 'L', toast: 'Lokacija 1 dosežena' } },
    3: { at: [0, 23.5], kmh: 18, t: 2, st: 'active', air: 'E', hud: { m: 2, txt: 'Zavij desno v širok koridor med stožci.', ico: 'R' } },
    4: { at: [27, 16.5], kmh: 32, t: 3, st: 'new', hud: { m: 3, txt: 'Vozi po sredini med stožci do naslednjega kroga.', ico: 'S', toast: 'Lokacija 2 dosežena' } },
    5: { at: [62.9, 1.6], kmh: 28, t: 3, st: 'active', hud: { m: 3, txt: 'Zapelji okoli avtomobilov, parkiranih v krogu. Ostani med stožci.', ico: 'R' } },
    6: { at: [120.2, 19.9], kmh: 30, t: 4, st: 'new', hud: { m: 4, txt: 'Še en krog: zapelji okoli njega do izhoda.', ico: 'L', toast: 'Lokacija 3 dosežena' } },
    7: { at: [84, -28], kmh: 22, t: 5, st: 'new', hud: { m: 5, txt: 'Med kupoma slame do vrat dirkališča.', ico: 'S', toast: 'Lokacija 4 dosežena' } },
    8: { at: [84, -41.5], kmh: 35, t: 5, st: 'active', hud: { m: 5, txt: 'Skozi vrata na štartno črto dirkališča.', ico: 'F' } },
    9: { u: 62, s: 0.8, dir: 1, kmh: 74, t: 6, st: 'active', hud: { m: 6, txt: 'Steza je zavita in nagnjena. Na koncu te čaka sotekmovalec.', ico: 'L', strip: GRID - 62, toast: 'Lokacija 5 dosežena' } },
    10: { u: GRID, s: 2.6, dir: 1, kmh: 0, rival: [GRID, -2.6], rivalTag: 'SOTEKMOVALEC', lights: 3, race: true, hud: { m: 7, txt: 'Dirka naprej: 500 m po nadaljevanju steze. Premagaj sotekmovalca!', ico: 'F', count: 3, race: { me: 0, him: [0], t: '0,00' } } },
    11: { u: GRID + 181, s: 2.3, dir: 1, kmh: 92, rival: [GRID + 178.5, -2.3], rivalTag: 'SOTEKMOVALEC', race: true, hud: { m: 7, txt: 'Dolg levi ovinek nazaj proti parkirišču. Do cilja še 319 m.', ico: 'L', race: { me: 181, him: [178], t: '8,06', gap: '+0,09 s' } } },
    12: { u: FIN + 21, s: 1.6, dir: 1, kmh: 38, rival: [FIN + 14, -2.4], join: true, hud: { m: 8, txt: 'Konec dirkališča. Ustavi pri črti STOP in zavij levo v mesto.', ico: 'L', toast: 'Misija 7 opravljena  ·  zmaga +0,31 s', maplab: 'Izvoz v mesto' },
      others: [['sakal', 0xf2e23a, -40, LN[3], 1], ['osa', 0x58e0c0, -22, LN[0]], ['levk', 0xff8fa8, 's0:9', LN[2], 1]] },
    13: { d: [-58, 1.5], kmh: 19, rivalD: [-43.5, LN[1]], rivalTag: 'SOTEKMOVALEC', join: true, hud: { m: 8, txt: 'Zavij levo na ulico. Pri štartni črti čakajo 4 tekmovalci.', ico: 'L', maplab: 'Do štarta <b>58 m</b>' },
      others: grid().concat([['sokol', 0xf5f5f0, -30, LN[3], 1], ['pico', 0x2ec4f0, 26, LN[2], 1], ['superkombi', 0xf2e23a, 64, LN[3], 1], ['kuna', 0x9bd62f, 'w0:9', LN[2], 1]]) },
    14: { d: GR[4], kmh: 0, lights: 3, lightsCity: true, arw: 7, hud: { m: 8, txt: 'Ulična dirka: 500 m po zavitih ulicah, v križiščih zavij za puščicami. Pazi na avte, ki vozijo nasproti!', ico: 'F', count: 3, maplab: 'Ulična dirka <b>500 m</b>', race: { title: 'ULIČNA DIRKA · 500 m', me: 0, him: [0, 0, 0, 0], t: '0,00', pos: '5/5' } },
      others: grid(['1', '2', '3', '4']).concat([['strega', 0x1c7bff, -33, 7.62], ['lisica', 0xf05ab4, 24, LN[2], 1], ['jelen', 0xf5f5f0, -9, LN[3], 1], ['p206', 0x58e0c0, 62, LN[2], 1], ['merjasec', 0xffa24a, 88, LN[3], 1], ['kuna', 0x9bd62f, 72, LN[1]]]) },
    15: { d: [118.5, 2.1], kmh: 58, arw: 126, hud: { m: 8, txt: 'Križišče: dirka zavije desno. Zaviraj pred ovinkom in pospeši iz njega.', ico: 'R', maplab: 'Ulična dirka <b>500 m</b>', race: { title: 'ULIČNA DIRKA · 500 m', me: 118, him: [143, 131, 108, 95], t: '5,62', pos: '3/5' } },
      others: [car(C1, 143, LN[0], '1'), car(C2, 131, 5.1, '2'), car(C3, 108, 4.6, '4'), car(C4, 95, LN[0], '5'),
        ['superkombi', 0xf5f5f0, 176, LN[1]], ['ris', 0xff8fa8, 137.4, LN[2], 1], ['kolibri', 0xf2e23a, 137.8, LN[3], 1], ['gams', 0x7fd6ff, 146, LN[2], 1], ['sakal', 0x8fd8ff, 186, LN[3], 1],
        ['levk', 0xffa24a, 'n1:8.4', LN[2], 1], ['panter', 0xcdd5dc, 'n:8.3', LN[2], 1], ['osa', 0x2ec4f0, 'n:16', LN[3], 1], ['pico', 0x58e0c0, 'n:30', LN[0]]] },
    16: { d: [318, LN[2]], kmh: 104, hud: { m: 8, txt: 'Na nasprotnem pasu si! Prehiti in se vrni desno, preden pride avto nasproti.', ico: 'R', maplab: 'Ulična dirka <b>500 m</b>', race: { title: 'ULIČNA DIRKA · 500 m', me: 318, him: [331, 312, 290, 268], t: '11,48', pos: '2/5', gap: '−0,26 s' } },
      others: [car(C1, 331, LN[0], '1'), car(C2, 312, LN[1], '3'), car(C3, 290, LN[0], '4'), car(C4, 268, LN[1], '5'),
        ['miska', 0xff8fa8, 322, LN[1]], ['levs', 0xf5f5f0, 372, LN[1]],
        ['jelen', 0xffc61a, 356, LN[2], 1], ['pico', 0x58e0c0, 341, LN[3], 1], ['sokol', 0x2f8bf2, 392, LN[3], 1], ['merjasec', 0xf5f5f0, 's3:8.4', LN[2], 1], ['kuna', 0xff8a3c, 326, LN[3], 1]] },
    17: { d: [509, LN[0]], kmh: 96, hud: { m: 8, done: true, maplab: 'Cilj', doneTxt: 'Zmaga v ulični dirki na 500 m po zavitih ulicah s tremi križišči. Kariera je odklenjena.', race: { me: 500, him: [495, 478, 461, 440], t: '17,92', gap: '+0,10 s' } },
      others: [car(C1, 506.4, LN[1]), car(C2, 487, LN[0]), car(C3, 470, LN[1]), car(C4, 449, LN[0]),
        ['lisica', 0x1fc7a8, 'n4:8.4', LN[2], 1], ['p206', 0xffa24a, 'e4:8.4', LN[2], 1], ['ris', 0xf5f5f0, 'e4:15', LN[3], 1], ['osa', 0xf05ab4, 478, LN[2], 1]] }
  };
  const NS = 17;

  const fontsReady = (document.fonts && document.fonts.load) ? Promise.all([document.fonts.load('800 44px ApexMenu'), document.fonts.load('900 120px ApexMenu')]).catch(() => 0) : Promise.resolve();
  fontsReady.then(start);

  const vec = u => u ? new V3(u.x, u.y, u.z) : new V3(0, 1, 0);
  function flatPose(x, z, a) { return { x, y: 0, z, a, f: new V3(Math.cos(a), 0, Math.sin(a)), up: new V3(0, 1, 0), r: new V3(-Math.sin(a), 0, Math.cos(a)) }; }
  function routePose(at, da) {   // najbližja točka poti šole; smer iz poti
    let bi = 0, bd = 1e9; for (let i = 0; i <= LOCI[5]; i++) { const d = Math.hypot(LINE[i].x - at[0], LINE[i].z - at[1]); if (d < bd) { bd = d; bi = i; } }
    const p0 = LINE[Math.max(0, bi - 2)], p1 = LINE[Math.min(LINE.length - 1, bi + 5)], p = flatPose(at[0], at[1], Math.atan2(p1.z - p0.z, p1.x - p0.x) + (da || 0)); p.idx = bi; return p;
  }

  /* --- Igranje: ?t=SEKUNDE. Ena vnaprej izračunana vožnja skozi vseh 8 misij: prave dolžine poti, hitrost iz ukrivljenosti poti,
         pospeška in zaviranja (maketa nima logike vožnje). ?slika=N ostane nespremenjen. --- */
  const tl = d => d < -69 ? 1.6 : Math.min(3.3, 1.6 + (d + 69) * 0.08);   // prečni odmik na izvozu s steze na ulico
  function igranje() {
    const ss = x => { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }, lerp = (a, b, k) => a + (b - a) * k, wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
    const yaw = (p, lat, d) => { const g = Math.atan((lat(d + 0.75) - lat(d - 0.75)) / 1.5), c = Math.cos(g), s = Math.sin(g), f = vec(p.f), r = vec(p.r);   // avto obrnjen v smer vožnje tudi med menjavo pasu
      p.f = f.clone().multiplyScalar(c).addScaledVector(r, s); p.r = r.clone().multiplyScalar(c).addScaledVector(f, -s); p.a += g; return p; };
    const cl = (x, a, b) => Math.max(a, Math.min(b, x)), ms = x => x / 3.6, L2 = ST.L2, HJ = MS.HJ;
    const fmt = x => x.toFixed(2).replace('.', ','), sgn = x => (x < 0 ? '−' : '+') + fmt(Math.abs(x)) + ' s';
    // profil hitrosti: n točk poti f(i); o.cap(i, R) = največja hitrost pri polmeru R, o.acc(i) pospešek, o.brk(i) zaviranje; začne in konča pri 0
    function profil(f, n, o) {
      const P = []; for (let i = 0; i < n; i++) P.push(f(i));
      const ds = [], h = [], s = [0], v = [], t = [0];
      for (let i = 0; i < n - 1; i++) { const dx = P[i + 1].x - P[i].x, dy = (P[i + 1].y || 0) - (P[i].y || 0), dz = P[i + 1].z - P[i].z; ds.push(Math.hypot(dx, dy, dz) || 1e-4); h.push(Math.atan2(dz, dx)); s.push(s[i] + ds[i]); }
      if (o.fk) for (let i = 0; i < n - 1; i++) { const a = o.fk(i), b = o.fk(i + 1); h[i] = Math.atan2(b.z - a.z, b.x - a.x); }   // ukrivljenost iz poti brez menjav pasu
      for (let i = 0; i < n; i++) { const a = Math.max(0, i - 4), b = Math.min(n - 2, i + 3), L = (s[b] + s[b + 1] - s[a] - s[a + 1]) / 2, k = b > a ? Math.abs(wrap(h[b] - h[a])) / L : 0; v.push(o.cap(i, k > 1e-5 ? 1 / k : 1e5)); }
      v[0] = 0; v[n - 1] = 0;
      for (let i = 1; i < n; i++) v[i] = Math.min(v[i], Math.sqrt(v[i - 1] * v[i - 1] + 2 * o.acc(i) * ds[i - 1]));
      for (let i = n - 2; i >= 0; i--) v[i] = Math.min(v[i], Math.sqrt(v[i + 1] * v[i + 1] + 2 * o.brk(i) * ds[i]));
      for (let i = 0; i < n - 1; i++) t.push(t[i] + 2 * ds[i] / Math.max(0.3, v[i] + v[i + 1]));
      return { n, t, v, s, T: t[n - 1] };
    }
    function ob(pr, tt) {   // stanje ob času tt od začetka odseka: k = (necela) točka poti, v = hitrost
      if (tt <= 0) return { k: 0, v: 0 }; if (tt >= pr.T) return { k: pr.n - 1, v: 0 };
      let a = 0, b = pr.n - 1; while (b - a > 1) { const m = (a + b) >> 1; if (pr.t[m] <= tt) a = m; else b = m; }
      const f = (tt - pr.t[a]) / Math.max(1e-6, pr.t[b] - pr.t[a]); return { k: a + f, v: lerp(pr.v[a], pr.v[b], f) };
    }
    const sK = (pr, k) => { const i = Math.max(0, Math.min(pr.n - 2, Math.floor(k))); return lerp(pr.s[i], pr.s[i + 1], k - i); };
    const tK = (pr, k) => { const i = Math.max(0, Math.min(pr.n - 2, Math.floor(k))); return lerp(pr.t[i], pr.t[i + 1], k - i); };

    /* 1. Parkirišče (20–35 km/h) in steza do štartne vrste (60–85 km/h): misije 1–6, brez ustavljanja v krogih */
    const K0 = 2, K5 = LOCI[5], NA = LOCI[6] - K0 + 1, TA0 = 2;
    const sA = u => 0.8 * ss(u / 40) + 1.8 * ss((u - 225) / 55);
    const fA = k => { if (k >= K5) { const u = (k - K5) / 2, p = ST.pose(u, sA(u), 1); p.idx = Math.round(k); return p; }
      const i = Math.floor(k), f = k - i, a = LINE[i], b = LINE[i + 1], p0 = LINE[Math.max(0, i - 2)], p1 = LINE[i + 5], p = flatPose(lerp(a.x, b.x, f), lerp(a.z, b.z, f), Math.atan2(p1.z - p0.z, p1.x - p0.x)); p.idx = Math.round(k); return p; };
    const prA = profil(i => fA(K0 + i), NA, { cap: (i, R) => K0 + i < K5 ? cl(Math.sqrt(2.5 * R), ms(20), ms(35)) : cl(Math.sqrt(7 * R), ms(60), ms(85)), acc: i => K0 + i < K5 ? 2 : 3, brk: i => K0 + i < K5 ? 3 : 5 });
    const tLoc = [0]; for (let i = 1; i <= 6; i++) tLoc.push(TA0 + tK(prA, LOCI[i] - K0));

    /* 2. Dirka na stezi (misija 7): 2 s uvod, 3 s luči, 500 m, nato iztek do črte STOP */
    const UB = L2 - 6, NB = Math.round((UB - GRID) * 2) + 1, jF7 = Math.round((FIN - GRID) * 2), RR = 0.15;
    const sB = u => 2.6 - 0.3 * ss((u - GRID) / 60) - 0.7 * ss((u - FIN) / 21), sR = u => -2.6 + 0.3 * ss((u - GRID) / 60) - 0.1 * ss((u - FIN) / 21);
    const raceB = (lat, acc, al) => profil(i => ST.pose(GRID + i / 2, lat(GRID + i / 2), 1), NB, { cap: (i, R) => Math.min(ms(150), Math.sqrt(al * R)), acc: i => i < jF7 ? acc : 0, brk: i => i < jF7 ? 8 : 7 });
    const prB = raceB(sB, 4.5, 9.5), prBR = raceB(sR, +(q.get('ra') || 4.3), +(q.get('rl') || 9.0));
    const tG7 = tLoc[6], tR7 = tG7 + 5, tF7 = tR7 + prB.t[jF7], tF7R = tR7 + RR + prBR.t[jF7], tB1 = tR7 + prB.T;

    /* 3. Izvoz v mesto (18–40 km/h): 3 s pri črti STOP, levo na ulico, do zadnjega mesta v štartni vrsti */
    const dL2 = MS.D0 + 60, dS = dL2 - 6, fC = (d, t) => d < dL2 ? ST.pose(L2 + d - dL2, t, 1) : MS.at(d, t);
    const town = (lat, d1) => { const n = Math.round((d1 - dS) * 2) + 1, st = (d1 - dS) / (n - 1), pr = profil(i => fC(dS + i * st, lat(dS + i * st)), n, { cap: (i, R) => cl(Math.sqrt(3 * R), ms(18), ms(40)), acc: () => 2.5, brk: () => 3.5 }); pr.st = st; return pr; };
    const trv = d => lerp(-2.4, LN[1], ss((d - dL2) / 26)) + (7.62 - LN[1]) * ss((d + 47) / 12);   // sotekmovalec: levo okoli vogala in ob pločnik
    const prC = town(tl, GR[4][0]), prCR = town(trv, -33), tC0 = tB1 + 3, tC1 = tC0 + prC.T, tCR0 = tR7 + RR + prBR.T + 0.6;
    function rivalAt(t) {
      if (t < tCR0) { const r = ob(prBR, t - tR7 - RR), u = GRID + r.k / 2; return { p: ST.pose(u, sR(u), 1), v: r.v, d: u - GRID }; }
      const r = ob(prCR, t - tCR0), d = dS + r.k * prCR.st; return { p: yaw(fC(d, trv(d)), trv, d), v: r.v, d: 500, city: true };
    }

    /* 4. Ulična dirka (misija 8): 2 s uvod, 3 s luči, 500 m od štartne črte, po cilju naravnost čez križišče v slepo ulico */
    const J4 = MS.J[4], n4 = MS.S.n4; let dE = 500, bd = 1e9;
    for (const p of ROUTE) if (p.d > 500 && p.d < 530) { const e = Math.hypot(p.x - J4.x, p.z - J4.z - HJ); if (e < bd) { bd = e; dE = p.d; } }
    const ext = (d, t) => { if (d <= dE) return MS.at(d, t);
      const o = n4.at(Math.max(0, d - dE - 2 * HJ), t), B = flatPose(o.x, o.z, o.a); if (d >= dE + 2 * HJ) return B;
      const A = MS.at(dE, t), k = (d - dE) / (2 * HJ); return flatPose(lerp(A.x, B.x, k), lerp(A.z, B.z, k), Math.atan2(B.z - A.z, B.x - A.x)); };
    // [pospešek, bočni pospešek, zaviranje (m/s²), največja hitrost (km/h), zamik ob štartu (s)]: igralec in štirje tekmovalci
    const PP = [4.5, 9.5, 8, 150, 0]; (q.get('pp') || '').split(',').forEach((x, j) => { if (x !== '') PP[j] = +x; }); const CP = [[3.5, 8.0, 7.2, 135, 0.2], [4.25, 9.2, 7.8, 150, 0.1], [3.3, 7.6, 7, 130, 0.25], [4.0, 8.6, 7.4, 140, 0.15]];
    (q.get('cp') || '').split(';').forEach((s, i) => { if (s) s.split(',').forEach((x, j) => { if (x !== '') CP[i][j] = +x; }); });
    const raceD = (d0, lat, par, stop, latK) => { const jf = Math.round((500 - d0) * 2), pr = profil(i => ext(d0 + i / 2, lat(d0 + i / 2)), Math.round((stop - d0) * 2) + 1,
      { cap: (i, R) => Math.min(ms(par[3]), Math.sqrt(par[1] * R)), acc: i => i < jf ? par[0] : 0, brk: i => i < jf ? par[2] : 9, fk: latK && (i => ext(d0 + i / 2, latK(d0 + i / 2))) }); pr.d0 = d0; pr.fin = pr.t[jf] + par[4]; pr.rt = par[4]; return pr; };
    const D0P = GR[4][0], NP = Math.round((500 - D0P) * 2);
    let stops = [566, 566, 566, 566], stopP = 566, plan = [], plan2 = [], prD, prK;
    const latP = d => { const j = cl(Math.round((d - D0P) * 2), 0, plan.length - 1); return lerp(GR[4][1], plan.length ? plan[j] : LN[0], ss((d - D0P) / 10)); };
    const latQ = d => plan2.length ? plan2[cl(Math.round((d - D0P) * 2), 0, plan2.length - 1)] : LN[0];
    const box = (a, w, n) => { for (let r = 0; r < n; r++) { const b = []; for (let j = 0; j < a.length; j++) { let s = 0; for (let k = -w; k <= w; k++) s += a[cl(j + k, 0, a.length - 1)]; b.push(s / (2 * w + 1)); } a = b; } return a; };
    const dK = (i, tt) => GR[i][0] + ob(prK[i], tt - prK[i].rt).k / 2;
    for (let pass = 0; pass < 6; pass++) {
      prK = CP.map((c, i) => raceD(GR[i][0], () => GR[i][1], c, stops[i])); prD = raceD(D0P, latP, PP, stopP, latQ); if (pass === 5) break;
      // pas igralca: vozna pasova dirke; menja ga samo na sosednji prosti pas (tekmovalec do 11 m pred avtom ali 7,5 m za njim = zaseden),
      // na nasprotni pas gre, ko sta zasedena oba, in se vrne desno, takoj ko je pas ob njem prost
      const raw = []; let cur = LN[2];
      const free = (ln, d, t, a, b) => { for (let i = 0; i < 4; i++) if (GR[i][1] === ln) { const dd = dK(i, t) - d; if (dd > a && dd < b) return false; } return true; };
      for (let j = 0; j <= NP + 200; j++) { const d = D0P + j / 2; if (d < 494 && j < prD.n) { const t = prD.t[j], f0 = free(LN[0], d, t, -7.5, 11), f1 = free(LN[1], d, t, -7.5, 11);
          if (cur === LN[2]) { if (free(LN[0], d, t, -9.5, 13)) cur = LN[0]; }
          else if (cur === LN[0]) { if (!f0) cur = f1 ? LN[1] : LN[2]; }
          else if (!f1 && f0) cur = LN[0]; }
        raw.push(cur); }
      plan = box(raw, 14, 2); plan2 = box(raw, 60, 2);
      // po cilju: vrste v slepi ulici po vrstnem redu prihoda (8 m narazen, pas brez zmagovalca 3 m nazaj)
      const fin = [[prD.fin, -1, raw[raw.length - 1]]].concat(prK.map((p, i) => [p.fin, i, GR[i][1]])).sort((x, y) => x[0] - y[0]), cnt = {}, lead = fin[0][2];
      for (const [, i, ln] of fin) { const st = 566 - (ln === lead ? 0 : 3) - 8 * (cnt[ln] || 0); cnt[ln] = (cnt[ln] || 0) + 1; if (i < 0) stopP = st; else stops[i] = st; }
    }
    const tG8 = tC1, tR8 = tG8 + 5, tF8 = tR8 + prD.fin, T = Math.ceil(tF8 + 6);
    const finK = prK.map(p => tR8 + p.fin), orderF = [[tF8, -1]].concat(finK.map((x, i) => [x, i])).sort((x, y) => x[0] - y[0]), rankF = orderF.findIndex(o => o[1] < 0) + 1;
    const gapF = rankF === 1 ? orderF[1][0] - tF8 : orderF[0][0] - tF8;

    // promet nasproti: 12 m/s po poti dirke v obratni smeri; zamik vsakega avta izbran tako, da nikoli ni na istem pasu bliže kot 13 m pred dirkačem ali za njim
    const STAT = [['levk', 0xff8fa8, 's0:9', LN[2], 1], ['kuna', 0x9bd62f, 'w0:9', LN[2], 1], ['levk', 0xffa24a, 'n1:8.4', LN[2], 1], ['panter', 0xcdd5dc, 'n:8.3', LN[2], 1], ['osa', 0x2ec4f0, 'n:16', LN[3], 1],
      ['pico', 0x58e0c0, 'n:30', LN[0]], ['merjasec', 0xf5f5f0, 's3:8.4', LN[2], 1], ['p206', 0xffa24a, 'e4:8.4', LN[2], 1], ['ris', 0xf5f5f0, 'e4:15', LN[3], 1]];
    const MOV = [['sakal', 0xf2e23a], ['sokol', 0xf5f5f0], ['pico', 0x2ec4f0], ['superkombi', 0xf2e23a], ['lisica', 0xf05ab4], ['jelen', 0xffc61a], ['gams', 0x7fd6ff], ['kolibri', 0xff8fa8]], SPAN = 648, VT = 12;
    const dT = (off, t) => 600 - ((((off + VT * (t - tF7)) % SPAN) + SPAN) % SPAN);
    function playerAt(t) {   // lega igralca: odsek, parameter poti, hitrost
      if (t < tG7) { const r = ob(prA, t - TA0), k = K0 + r.k; return { leg: 'A', k, v: r.v, p: fA(k) }; }
      if (t < tC0) { const r = ob(prB, t - tR7), u = GRID + r.k / 2, p = ST.pose(u, sB(u), 1); p.idx = Math.round(r.k); return { leg: 'B', u, v: r.v, p }; }
      if (t < tR8) { const r = ob(prC, t - tC0), d = dS + r.k * prC.st; return { leg: 'C', d, lat: tl(d), v: r.v, p: yaw(fC(d, tl(d)), tl, d) }; }
      const r = ob(prD, t - tR8), d = D0P + r.k / 2; return { leg: 'D', d, lat: latP(d), v: r.v, p: yaw(ext(d, latP(d)), latP, d) };
    }
    const compAt = (i, t) => { const d = t < tR8 ? GR[i][0] : dK(i, t - tR8); return { d, p: ext(d, GR[i][1]) }; };
    const samp = []; for (let t = tF7; t <= T + 0.01; t += 0.1) samp.push([t, [playerAt(t).p, rivalAt(t).p, compAt(0, t).p, compAt(1, t).p, compAt(2, t).p, compAt(3, t).p]]);
    const offs = [];
    MOV.forEach((c, k) => { const ln = LN[2 + k % 2]; let off = k * SPAN / MOV.length + 17;
      for (let tr = 0; tr < 70; tr++, off += 9) { let ok = offs.every(o => o[1] !== ln || Math.min(Math.abs(o[0] - off) % SPAN, SPAN - Math.abs(o[0] - off) % SPAN) > 16);
        if (ok) for (const [t, ps] of samp) { const d = dT(off, t); if (d < -46) continue; const p = MS.at(d, ln); if (ps.some(o => { const dx = p.x - o.x, dz = p.z - o.z; return Math.abs(dx * o.f.x + dz * o.f.z) < 13 && Math.abs(dx * o.r.x + dz * o.r.z) < 2.5; })) { ok = false; break; } }
        if (ok) break; }
      offs.push([off, ln]); });
    function traffic(t) { const o = STAT.slice();
      MOV.forEach((c, k) => { const d = dT(offs[k][0], t); if (d < -46) return; const p = MS.at(d, offs[k][1]); o.push([c[0], c[1], flatPose(p.x, p.z, p.a + PI), 0, 0, null, 2.6]); }); return o; }
    // najmanjša razdalja med igralcem in drugimi vozili (preverjanje): [rob do roba približno, čas, vozilo]
    function check() { let best = [1e9]; for (const [t, ps] of samp) { const A = ps[0], f = A.f, r = A.r, oth = ps.slice(1).concat(traffic(t).filter(o => typeof o[2] === 'object').map(o => o[2]));
        oth.forEach((B, i) => { const dx = B.x - A.x, dz = B.z - A.z, g = Math.max(Math.abs(dx * f.x + dz * f.z) - 4.6, Math.abs(dx * r.x + dz * r.z) - 1.95); if (g < best[0]) best = [+g.toFixed(2), +t.toFixed(1), i]; }); } return best; }

    const odo = t => sK(prA, ob(prA, t - TA0).k) + sK(prB, ob(prB, t - tR7).k) + sK(prC, ob(prC, t - tC0).k) + sK(prD, ob(prD, t - tR8).k);
    const MT = [0, tLoc[1], tLoc[2], tLoc[3], tLoc[4], tLoc[5], tG7, tF7], r2 = x => Math.round(x * 100) / 100;
    const casi = { misije: MT.map(r2), pot: MT.map((x, i) => Math.round(odo(i < 7 ? MT[i + 1] : tF8) - odo(x))), dirka7: { luci: r2(tR7 - 3), start: r2(tR7), cilj: r2(tF7), cas: r2(tF7 - tR7), prednost: r2(tF7R - tF7) },
      dirka8: { luci: r2(tR8 - 3), start: r2(tR8), cilj: r2(tF8), cas: r2(tF8 - tR8), mesto: rankF, prednost: r2(gapF) }, stop: [r2(tB1), r2(tC0)], vrsta8: r2(tG8) };
    const turn = (f, x, dx) => { const a = wrap(Math.atan2(f(x + dx).f.z, f(x + dx).f.x) - Math.atan2(f(x).f.z, f(x).f.x)); return a > 0.14 ? 'R' : a < -0.14 ? 'L' : 'S'; };
    const near = (x, z) => routePose([x, z]).idx, kT2 = near(0, 23.5) - 12, kT3 = near(62.9, 1.6) - 50, kT5 = near(84, -41.5) - 16;
    const TXT = { 1: ['Zapelji do svetlečega kroga.', 'S'], 2: ['Odlično! Zavij levo in zapelji do naslednjega kroga.', 'L'], 22: ['Zavij desno v širok koridor med stožci.', 'R'], 3: ['Vozi po sredini med stožci do naslednjega kroga.', 'S'],
      32: ['Zapelji okoli avtomobilov, parkiranih v krogu. Ostani med stožci.', 'R'], 4: ['Še en krog: zapelji okoli njega do izhoda.', 'L'], 5: ['Med kupoma slame do vrat dirkališča.', 'S'], 52: ['Skozi vrata na štartno črto dirkališča.', 'F'] };
    const CTAG = (i, tag) => [[C1, C2, C3, C4][i][0], [C1, C2, C3, C4][i][1], null, 0, 0, tag, 2.6];

    function shot(tq) {
      const t = tq === 'konec' ? T : cl(parseFloat(tq) || 0, 0, T); let m = 1; for (let i = 1; i < 8; i++) if (t >= MT[i]) m = i + 1;
      const tm = t - MT[m - 1], P = playerAt(t), h = { m }, sh = { igra: true, time: t, pose: P.p, kmh: Math.round(P.v * 3.6), hud: h };
      if (P.leg === 'A') {
        sh.t = m; sh.st = m > 1 && tm < 3.5 ? 'new' : 'active'; if (m > 1 && tm < 3.5) h.toast = 'Lokacija ' + (m - 1) + ' dosežena';
        if (m < 6) { sh.lot = true; const x = TXT[m === 2 && P.k >= kT2 ? 22 : m === 3 && P.k >= kT3 ? 32 : m === 5 && P.k >= kT5 ? 52 : m]; h.txt = x[0]; h.ico = x[1]; if (m === 2) sh.air = P.k < kT2 ? 'N' : 'E'; }
        else { const u = (P.k - K5) / 2; h.txt = 'Steza je zavita in nagnjena. Na koncu te čaka sotekmovalec.'; h.ico = turn(x => ST.pose(x, 0, 1), u + 8, 40); h.strip = Math.round(GRID - u);
          sh.rivalP = ST.pose(GRID, -2.6, 1); if (GRID - u < 110) sh.rivalTag = 'SOTEKMOVALEC'; }
        return sh;
      }
      const R = rivalAt(t);
      if (t < tF7) {   // misija 7: štartna vrsta, luči, dirka
        sh.race = true; sh.rivalP = R.p; sh.rivalTag = 'SOTEKMOVALEC'; const me = Math.round(P.u - GRID);
        if (t < tR7) { h.txt = 'Dirka naprej: 500 m po nadaljevanju steze. Premagaj sotekmovalca!'; h.ico = 'F'; h.race = { me: 0, him: [0], t: '0,00' };
          if (tm < 2) { sh.lights = 0; h.toast = 'Lokacija 6 dosežena'; } else { const c = Math.min(2, Math.floor(tm - 2)); sh.lights = 3 + c; h.count = 3 - c; } }
        else { const dir = turn(x => ST.pose(x, 0, 1), P.u + 10, 45); h.ico = dir;
          h.txt = (dir === 'L' ? 'Levi ovinek: drži se notranje strani.' : dir === 'R' ? 'Desni ovinek: drži se notranje strani.' : 'Polni plin do naslednjega ovinka.') + ' Do cilja še ' + Math.max(0, 500 - me) + ' m.';
          h.race = { me, him: [Math.round(R.d)], t: fmt(t - tR7), gap: sgn((P.u - GRID - R.d) / Math.max(8, P.v)) }; }
        return sh;
      }
      // misija 8: iztek do črte STOP, izvoz v mesto, ulična dirka, izid
      const pk = t < tR8 ? [0, 1, 2, 3].map(i => i + 1) : null, K = [0, 1, 2, 3].map(i => compAt(i, t)), dMe = P.leg === 'D' ? P.d : D0P;
      const fT = i => i < 0 ? tF8 : finK[i], key = (i, d) => t >= fT(i) ? 1e6 - fT(i) : d, rk = [[key(-1, dMe), -1]].concat(K.map((c, i) => [key(i, c.d), i])).sort((x, y) => y[0] - x[0]);
      const rank = rk.findIndex(o => o[1] < 0) + 1, tag = i => t < tC0 ? null : t < tR8 ? String(i + 1) : String(rk.findIndex(o => o[1] === i) + 1);
      sh.others = K.map((c, i) => { const o = CTAG(i, tag(i)); o[2] = c.p; return o; }).concat(traffic(t));
      if (t < tC0 + 4 || P.leg === 'C' && P.d < -40) { sh.rivalP = R.p; if (R.v > 0.5 || t < tC0) sh.rivalTag = 'SOTEKMOVALEC'; } else sh.others.push(['strega', RIVAL.col, R.p, 0, 0, null, 5.6]);
      if (sh.rivalP) sh.rivalRad = R.city && Math.abs(trv(dS + ob(prCR, t - tCR0).k * prCR.st)) > 6 ? 5.6 : 2.6;
      if (t < tR8) { if (P.leg === 'C' && P.d >= dL2) sh.d = [P.d, P.lat];
        if (t < tG8) { sh.join = true; h.ico = 'L';
          if (t < tC0) { h.txt = 'Konec dirkališča. Ustavi pri črti STOP in zavij levo v mesto.'; h.maplab = 'Izvoz v mesto'; if (tm < 4) h.toast = 'Misija 7 opravljena  ·  ' + (tF7R > tF7 ? 'zmaga ' + sgn(tF7R - tF7) : 'zaostanek ' + sgn(tF7R - tF7)); }
          else { h.txt = 'Zavij levo na ulico. Pri štartni črti čakajo 4 tekmovalci.'; h.maplab = 'Do štarta <b>' + Math.round(-P.d) + ' m</b>'; } }
        else { const tg = t - tG8; sh.lightsCity = true; sh.arw = 7; h.txt = 'Ulična dirka: 500 m po zavitih ulicah, v križiščih zavij za puščicami. Pazi na avte, ki vozijo nasproti!'; h.ico = 'F'; h.maplab = 'Ulična dirka <b>500 m</b>';
          h.race = { title: 'ULIČNA DIRKA · 500 m', me: 0, him: [0, 0, 0, 0], t: '0,00', pos: '5/5' };
          if (tg < 2) sh.lights = 0; else { const c = Math.min(2, Math.floor(tg - 2)); sh.lights = 3 + c; h.count = 3 - c; } }
        return sh;
      }
      sh.d = [P.d, P.lat]; const him = K.map(c => Math.round(cl(c.d, 0, 500)));
      if (t >= tF8) { h.done = true; h.maplab = 'Cilj'; h.race = { me: 500, him, t: fmt(tF8 - tR8), gap: sgn(gapF) };
        h.doneTxt = (rankF === 1 ? 'Zmaga v ulični dirki' : rankF + '. mesto v ulični dirki') + ' na 500 m po zavitih ulicah s tremi križišči. Kariera je odklenjena.'; return sh; }
      const a0 = Math.atan2(MS.at(P.d - 8, 0).f.z, MS.at(P.d - 8, 0).f.x), a1 = Math.atan2(MS.at(P.d + 55, 0).f.z, MS.at(P.d + 55, 0).f.x), da = wrap(a1 - a0), lead = rk[rank === 1 ? 1 : 0], dl = lead[1] < 0 ? dMe : K[lead[1]].d;
      if (P.lat < -0.3) { h.txt = 'Na nasprotnem pasu si! Prehiti in se vrni desno, preden pride avto nasproti.'; h.ico = 'R'; }
      else if (Math.abs(da) > 0.9 && P.d < 440) { h.txt = 'Križišče: dirka zavije ' + (da > 0 ? 'desno' : 'levo') + '. Zaviraj pred ovinkom in pospeši iz njega.'; h.ico = da > 0 ? 'R' : 'L'; }
      else { h.txt = 'Drži se desnega pasu in prehitevaj, ko je nasprotni pas prost. Do cilja še ' + Math.max(0, Math.round(500 - P.d)) + ' m.'; h.ico = 'S'; }
      h.maplab = 'Ulična dirka <b>500 m</b>'; h.race = { title: 'ULIČNA DIRKA · 500 m', me: Math.round(cl(P.d, 0, 500)), him, t: fmt(t - tR8), pos: rank + '/5' };
      if (P.d > 0) h.race.gap = sgn((dMe - dl) / Math.max(8, P.v));
      return sh;
    }
    // napredek po poti za zbite stebričke: [odsek (0 parkirišče, 1 steza, 2 mesto), metri po odseku]; lat = prečni odmik vožene črte
    const prog = t => { const P = playerAt(t); return P.leg === 'A' ? (P.k < K5 ? [0, P.k / 2] : [1, (P.k - K5) / 2]) : P.leg === 'B' ? [1, P.u] : P.d < dL2 ? [1, L2 + P.d - dL2] : [2, P.d]; };
    const lat = (st, x) => st === 0 ? 0 : st === 1 ? (x < GRID ? sA(x) : sB(x)) : x < D0P ? tl(x) : latP(x);
    return { T, casi, shot, check, playerAt, rivalAt, compAt, offs, prog, lat, stops: () => [stopP].concat(stops), prof: { prA, prB, prBR, prC, prCR, prD, prK } };
  }

  function start() {
    const n = Math.max(1, Math.min(NS, parseInt(q.get('slika') || '1', 10))), top = q.get('top'); let shot = SHOTS[n];
    const canvas = document.getElementById('c'), renderer = Render.init(canvas);
    renderer.setPixelRatio(window.devicePixelRatio || 1); renderer.setSize(W, H, false); renderer.shadowMap.type = THREE.PCFSoftShadowMap; window.Realizem.renderer(renderer);
    const sc = S.build(renderer), scene = sc.scene, rnd = S.mulberry(4711);
    const IGX = igranje(), IG = q.get('t') != null ? IGX : null; if (IG) shot = IG.shot(q.get('t'));   // ?t=SEKUNDE: slika iz izračunane vožnje (vožena črta je ista tudi za ?slika=N: zbiti stebrički)
    const onCity = !!shot.d, nearCity = onCity || shot.join;
    const P = shot.pose ? shot.pose : shot.at ? routePose(shot.at, shot.da) : shot.d ? MS.at(shot.d[0], shot.d[1]) : ST.pose(shot.u, shot.s, shot.dir);
    if (shot.u != null) P.idx = shot.race ? Math.max(0, Math.round((shot.u - GRID) / 0.5)) : LOCI[5] + Math.round(shot.u / 0.5);
    // lega v mestu: razdalja po osi dirke ali po traku ('trak:razdalja'), prečni odmik, po potrebi obrnjena (promet nasproti)
    function cityPose(d, t, rev) { let p; if (typeof d === 'object') return d; if (typeof d === 'string') { const k = d.split(':'), o = MS.S[k[0]].at(+k[1], t); p = flatPose(o.x, o.z, o.a); } else p = MS.at(d, t); return rev ? flatPose(p.x, p.z, p.a + PI) : p; }
    const px = P.x, pz = P.z;

    /* --- vozila iz igre --- */
    const MOD = id => Core.MODELS.find(x => x.id === id);
    function brightCab(v, hex) {   // vlačilec cestnega vlaka je v igri vedno črn; v maketi dobi svetlo barvo (pravilo: brez črnih avtov)
      const c = new THREE.Color(hex);
      v.bodyG.traverse(o => { const g = o.isMesh && o.geometry, a = g && g.attributes.color, p = g && g.attributes.position; if (!a || !p) return;
        const ng = g.clone(), na = ng.attributes.color; let n = 0;
        for (let i = 0; i < na.count; i++) { const r = na.getX(i), gg = na.getY(i), b = na.getZ(i), mx = Math.max(r, gg, b);
          if (mx < 0.085 && p.getY(i) > 0.8) { const k = 0.72 + 3.2 * mx; na.setXYZ(i, c.r * k, c.g * k, c.b * k); n++; } }
        if (n) { na.needsUpdate = true; o.geometry = ng; } });
    }
    function makeCar(id, col) {
      const m = MOD(id) || Core.MODELS[0], v = Render.garageCar(m, col, 0, false);
      if (v.dec) { v.dec.visible = false; v.bodyG.traverse(o => { if (o.isMesh && o.material === v.dec.material) o.visible = false; }); }
      v.rig = Render.garageTrailer ? Render.garageTrailer(v, m) : null;
      v.grp.traverse(o => { if (o.isMesh) { o.castShadow = true; o.frustumCulled = true; } });
      if (v.blob) { v.blob.castShadow = false; }
      return v;
    }
    const M4 = new THREE.Matrix4();
    function put(grp, p) { grp.position.set(p.x, p.y || 0, p.z); grp.quaternion.setFromRotationMatrix(M4.makeBasis(p.f, p.up, p.r)); scene.add(grp); }
    function place(grp, x, z, a) { grp.position.set(x, 0, z); grp.rotation.y = -a; scene.add(grp); }
    const player = makeCar(PLAYER.id, PLAYER.col); put(player.grp, P);
    let rival = null, RP = null; if (shot.rival) { rival = makeCar(RIVAL.id, RIVAL.col); RP = ST.pose(shot.rival[0], shot.rival[1], shot.dir); put(rival.grp, RP); }
    if (shot.rivalD) { rival = makeCar(RIVAL.id, RIVAL.col); RP = cityPose(shot.rivalD[0], shot.rivalD[1]); put(rival.grp, RP); }
    if (shot.rivalP) { rival = makeCar(RIVAL.id, RIVAL.col); RP = shot.rivalP; put(rival.grp, RP); }

    // zasedenost in izbira modelov: enaka na vseh slikah (neodvisna od položaja igralca)
    const pass = PASS.filter(MOD), long = LONG.filter(MOD), other = Core.MODELS.map(m => m.id).filter(id => !pass.includes(id) && !long.includes(id) && id !== TANKER);
    for (let i = pass.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)), t = pass[i]; pass[i] = pass[j]; pass[j] = t; }
    const occ = []; let nFree = 0;
    for (const b of sc.bays) {
      const r = rnd(), r2 = rnd(), r3 = rnd(), r4 = rnd();
      const fillP = b.kind === 'truck' ? 0.72 : b.kind === 'ev' ? 0.6 : b.kind === 'chair' ? 0.3 : b.kind === 'leaf' ? 0.72 : 0.74;
      if (r > fillP) continue;
      // prosti pas ob poti šole: mesto, na katerem bi avto segal v koridor, ostane prazno
      const ca = Math.cos(b.a), sa = Math.sin(b.a); let clear = true;
      for (const l of [-2.8, -1.4, 0, 1.4, 2.8]) for (const w of [-1.25, 0, 1.25]) if (ST.gap(b.x + ca * l - sa * w, b.z + sa * l + ca * w) < ST.CLR) clear = false;
      if (clear) occ.push({ b, r, r2, r3, r4, id: null }); else nFree++;
    }
    const trucks = occ.filter(o => o.b.kind === 'truck'), plain = occ.filter(o => o.b.kind === ''), total = occ.length + 1;
    trucks.forEach((o, k) => { o.id = long[k % long.length]; });
    const nOther = Math.max(other.length, Math.round(0.2 * total) - trucks.length - 1);
    for (let k = 0; k < nOther; k++) plain[Math.min(plain.length - 1, Math.floor((k + 0.5) * plain.length / nOther))].id = other[k % other.length];
    const evs = ['ev', 'jezek', 'vidra'].filter(MOD); let pk = 0, sk = 0, ek = 0;
    for (const o of occ) { if (o.id) continue;
      if (o.b.kind === 'ev') { o.id = evs[ek++ % evs.length]; continue; }
      o.id = pass[pk++ % pass.length];
      if (o.b.kind === 'leaf' && (MOD(o.id).len || 4.4) > 4.9) o.id = SHORT[sk++ % SHORT.length];
    }
    const used = new Set(occ.map(o => o.id)); used.add(TANKER);
    const nPass = occ.filter(o => pass.includes(o.id)).length;
    const tpl = {}, RAD = top ? 1e4 : 135, stoji = []; let nCars = 0;
    for (const o of occ) { const b = o.b;
      if (Math.hypot(b.x - px, b.z - pz) > RAD) continue;
      const ci = Math.floor(o.r3 * PARK_COLS.length) % PARK_COLS.length, key = o.id + '_' + ci;
      let g, rig; if (!tpl[key]) { const v = makeCar(o.id, PARK_COLS[ci]); tpl[key] = v; g = v.grp; rig = v.rig; } else { g = tpl[key].grp.clone(); rig = tpl[key].rig; }
      if (b.kind === 'truck') { const m = MOD(o.id); place(g, b.nose + (rig ? rig.x1 : m.len / 2) + o.r4 * 0.5, b.z + (o.r2 - 0.5) * 0.2, b.a + (o.r - 0.37) * 0.02); stoji.push(g); nCars++; continue; }
      const flip = b.kind === 'leaf' ? 0 : (o.r4 < 0.3 ? PI : 0), dx = Math.cos(b.a), dz = Math.sin(b.a), off = (b.kind === 'leaf' ? 0 : -0.15) + (o.r4 - 0.5) * 0.3;
      place(g, b.x - dx * off + (o.r3 - 0.5) * 0.16, b.z - dz * off, b.a + flip + (o.r - 0.37) * 0.06); stoji.push(g); nCars++;
    }
    // mesto: tekmovalci in promet na ulicah, parkirani avti ob pločniku (svetle barve)
    const extra = [];
    for (const o of (shot.others || [])) { const key = o[0] + '_' + o[1]; let g; if (!tpl[key]) { tpl[key] = makeCar(o[0], o[1]); g = tpl[key].grp; } else g = tpl[key].grp.clone();
      const cp = cityPose(o[2], o[3], o[4]); put(g, cp); nCars++; extra.push({ x: cp.x, z: cp.z, f: cp.f, tag: o[5], rad: o[6] || 5.6, comp: o[0] === C1[0] || o[0] === C2[0] || o[0] === C3[0] || o[0] === C4[0] }); }
    if (nearCity || top) { const cp = PASS.filter(id => MOD(id) && (MOD(id).len || 4.4) < 4.75), RC = top ? 1e4 : 215;
      MS.PARKED.forEach((b, k) => { if (Math.hypot(b.x - px, b.z - pz) > RC) return;
        if (extra.some(o => Math.hypot(o.x - b.x, o.z - b.z) < o.rad) || Math.hypot(px - b.x, pz - b.z) < (shot.igra ? 2.6 : 5.6) || shot.rivalRad && Math.hypot(RP.x - b.x, RP.z - b.z) < shot.rivalRad) return;
        const id = cp[Math.floor(b.r * cp.length) % cp.length], ci = Math.floor(b.r2 * PARK_COLS.length) % PARK_COLS.length, key = id + '_' + ci;
        let g; if (!tpl[key]) { tpl[key] = makeCar(id, PARK_COLS[ci]); g = tpl[key].grp; } else g = tpl[key].grp.clone();
        place(g, b.x, b.z, b.a + (b.r2 - 0.5) * 0.03); stoji.push(g); nCars++; used.add(id); }); }
    // velika cisterna z dvema cisternama: vedno na istem mestu (ob tovornih mestih, zunaj koridorja šole)
    { const v = makeCar(TANKER, 0xffc61a), T = ST.TANK; brightCab(v, 0xffc61a); const x1 = v.rig ? v.rig.x1 : 3; place(v.grp, T.x - Math.cos(T.a) * x1, T.z - Math.sin(T.a) * x1, T.a); nCars++; window.__rig = v.rig; }

    /* --- parkirani avti stojijo: mreže z enakim materialom (kolesa, karoserije, sence) združene v eno, da je klicev risanja manj;
           videz enak (isti materiali in sence), igralčev avto, tekmeci, promet in cisterna ostanejo svoje mreže --- */
    (function zdruziParkirane(list) {
      if (!list.length || /[?&]nezdruzi/.test(location.search)) return;
      const by = new Map(), CEL = +((/[?&]cel=(\d+)/.exec(location.search) || [])[1] || 16);
      const sig = m => [m.type, m.vertexColors, m.transparent, m.opacity, m.map ? m.map.uuid : 0, m.shininess, m.color ? m.color.getHex() : 0, m.specular ? m.specular.getHex() : 0, m.emissive ? m.emissive.getHex() : 0,
        m.side, m.depthWrite, m.alphaTest, m.envMap ? m.envMap.uuid : 0, String(m.onBeforeCompile), m.customProgramCacheKey ? m.customProgramCacheKey() : '', JSON.stringify(m.userData, (k, x) => x && x.isTexture ? x.uuid : x)].join('|');
      let celica = '';   // združujemo po poljih 16 m, da kamera in senca še vedno izločita avte zunaj pogleda
      function walk(o) { if (!o.visible) return;
        const g0 = o.isMesh && o.geometry;
        if (g0 && !Array.isArray(o.material) && !g0.groups.length && g0.attributes.position && !Object.keys(g0.morphAttributes || {}).length && !Object.values(g0.attributes).some(a => a.isInterleavedBufferAttribute)) {
          const at = Object.keys(g0.attributes).sort(), key = sig(o.material) + '|' + at.map(n => n + g0.attributes[n].itemSize + g0.attributes[n].array.constructor.name).join('+') + '|' + o.castShadow + o.receiveShadow + o.renderOrder + '|' + celica;
          let e = by.get(key); if (!e) by.set(key, e = { mat: o.material, at, parts: [], n: 0, cast: o.castShadow, recv: o.receiveShadow, ro: o.renderOrder });
          // samo izrisani del mreže (drawRange): igra skrite dele karoserije hrani za njim
          const ix = g0.index, n0 = ix ? ix.count : g0.attributes.position.count, d0 = Math.min(n0, g0.drawRange.start), d1 = Math.min(n0, d0 + (isFinite(g0.drawRange.count) ? g0.drawRange.count : n0)), g = new THREE.BufferGeometry();
          for (const n of at) { const A = g0.attributes[n], k = A.itemSize, ar = new A.array.constructor((d1 - d0) * k);
            if (ix) for (let i = d0; i < d1; i++) { const q = ix.getX(i) * k; for (let j = 0; j < k; j++) ar[(i - d0) * k + j] = A.array[q + j]; } else ar.set(A.array.subarray(d0 * k, d1 * k));
            g.setAttribute(n, new THREE.BufferAttribute(ar, k, A.normalized)); }
          g.applyMatrix4(o.matrixWorld);
          if (o.matrixWorld.determinant() < 0) for (const n of at) { const A = g.attributes[n], k = A.itemSize, ar = A.array;      // zrcaljena mreža: obrni trikotnike
            for (let i = 0; i + 2 < A.count; i += 3) for (let j = 0; j < k; j++) { const t = ar[(i + 1) * k + j]; ar[(i + 1) * k + j] = ar[(i + 2) * k + j]; ar[(i + 2) * k + j] = t; } }
          e.parts.push(g); e.n += g.attributes.position.count; o.visible = false;
        }
        for (const c of o.children) walk(c);
      }
      for (const g of list) { g.updateMatrixWorld(true); celica = Math.floor(g.position.x / CEL) + '_' + Math.floor(g.position.z / CEL); walk(g); }
      for (const e of by.values()) { const geo = new THREE.BufferGeometry();
        for (const n of e.at) { const A0 = e.parts[0].attributes[n], ar = new A0.array.constructor(e.n * A0.itemSize); let o = 0;
          for (const g of e.parts) { ar.set(g.attributes[n].array, o); o += g.attributes[n].array.length; }
          geo.setAttribute(n, new THREE.BufferAttribute(ar, A0.itemSize, A0.normalized)); }
        for (const g of e.parts) g.dispose();
        const me = new THREE.Mesh(geo, e.mat); me.castShadow = e.cast; me.receiveShadow = e.recv; me.renderOrder = e.ro; scene.add(me); }
    })(stoji);

    /* --- elementi na vozišču, ki jih avto zbije (stebricki.js): stanje iz napredka po poti, ena združena mreža --- */
    let steb = null;
    if (window.Stebricki) {
      const pr = shot.igra ? IGX.prog(shot.time) : shot.at ? [0, P.idx / 2] : shot.d ? [2, shot.d[0]] : [1, shot.u];
      let sl = null; if (!shot.igra) { if (shot.at) { const c = LINE[P.idx]; sl = (shot.at[0] - c.x) * P.r.x + (shot.at[1] - c.z) * P.r.z; } else sl = shot.d ? shot.d[1] : shot.s; }
      steb = window.Stebricki.build({ prog: pr, lat: IGX.lat, shotLat: sl, player: P, cars: extra.concat(RP ? [RP] : []), all: !!top });
      scene.add(steb.mesh); shot.hud.posts = steb.count; window.__steb = steb;
    }

    /* --- oznake lokacij: svetleč valj in krog na tleh (lastna oblika in barva) --- */
    const gradTex = (() => { const c = document.createElement('canvas'); c.width = 8; c.height = 256; const x = c.getContext('2d'), g = x.createLinearGradient(0, 256, 0, 0); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.12, 'rgba(255,255,255,.62)'); g.addColorStop(0.5, 'rgba(255,255,255,.2)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 8, 256); return new THREE.CanvasTexture(c); })();
    const add = THREE.AdditiveBlending;
    function ringMesh(r0, r1, col, op, y, blend) { const m = new THREE.Mesh(new THREE.RingGeometry(r0, r1, 72).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, depthWrite: false, blending: blend || THREE.NormalBlending })); m.position.y = y; m.renderOrder = 5; return m; }
    const labels = [];
    function marker(i, state, dist) {
      const LP = ST.LOC[i], x = LP.x, z = LP.z, y0 = LP.y || 0, g = new THREE.Group(), R = 3.3, col = MINT, dim = 1;
      g.position.set(x, y0, z);
      const glow = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: sc.TX.glow, color: col, transparent: true, opacity: 0.5 * dim, depthWrite: false, blending: add })); glow.scale.set(R * 3.6, 1, R * 3.6); glow.position.y = 0.05; glow.renderOrder = 4; g.add(glow);
      g.add(ringMesh(R - 0.42, R, col, 0.96 * dim, 0.07)); g.add(ringMesh(R - 0.95, R - 0.75, 0xffffff, 0.75 * dim, 0.07)); g.add(ringMesh(0, R - 0.95, col, 0.16 * dim, 0.06));
      for (let k = 0; k < 12; k++) { const a = k / 12 * 6.283, t = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.22).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 * dim, depthWrite: false })); t.position.set(Math.cos(a) * (R + 0.75), 0.07, Math.sin(a) * (R + 0.75)); t.rotation.y = -a; t.renderOrder = 5; g.add(t); }
      if (state !== 'passed') {
        const h = state === 'reached' ? 2.6 : 4.4;
        const wall = new THREE.Mesh(new THREE.CylinderGeometry(R - 0.05, R - 0.05, h, 64, 1, true), new THREE.MeshBasicMaterial({ map: gradTex, color: col, transparent: true, opacity: state === 'reached' ? 0.85 : 0.6, depthWrite: false, side: THREE.DoubleSide, blending: add })); wall.position.y = h / 2; wall.renderOrder = 6; g.add(wall);
        if (state !== 'reached') { const beam = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.3, 30, 12, 1, true), new THREE.MeshBasicMaterial({ map: gradTex, color: 0xffffff, transparent: true, opacity: 0.55, depthWrite: false, side: THREE.DoubleSide, blending: add })); beam.position.y = 15; beam.renderOrder = 6; g.add(beam);
          const badge = new THREE.Sprite(new THREE.SpriteMaterial({ map: S.texBadge(i, '#3dffd0'), transparent: true, depthWrite: false, depthTest: false })); badge.scale.set(3.0, 3.0, 1); badge.position.y = dist > 60 ? 4.2 : 5.2; badge.renderOrder = 20; g.add(badge);
          labels.push({ kind: 'dist', pos: new V3(x, y0 + (dist > 60 ? 6.0 : 7.1), z), txt: Math.round(dist) + ' m' }); }
      }
      if (state === 'reached' || state === 'new') { const rr = state === 'reached' ? [[R + 1.7, 0.5], [R + 3.4, 0.28], [R + 5.2, 0.13]] : [[R + 1.9, 0.42], [R + 3.8, 0.2]]; for (const [r, o] of rr) g.add(ringMesh(r - 0.16, r, col, o, 0.06, add)); }
      scene.add(g);
    }
    if (shot.t) marker(shot.t, shot.st, Math.max(0, (LOCI[shot.t] - P.idx) * 0.5));
    // prevoženi krogi so ugasnjeni: ostane samo bled siv obris na tleh; sveti vedno en sam krog (naslednji cilj), krogi naprej še niso prižgani
    for (let i = 1; i < Math.min((shot.hud && shot.hud.m) || shot.t || 0, 6); i++) { const LP = ST.LOC[i], r = ringMesh(3.3 - 0.26, 3.3, 0xc3c8ce, 0.34, 0.06); r.position.x = LP.x; r.position.z = LP.z; r.position.y += LP.y || 0; scene.add(r); }

    /* --- puščice: na tleh vzdolž poti in lebdeče nad cesto --- */
    const chev = new THREE.Shape(); chev.moveTo(-0.95, -1.15); chev.lineTo(0.15, -1.15); chev.lineTo(1.15, 0); chev.lineTo(0.15, 1.15); chev.lineTo(-0.95, 1.15); chev.lineTo(0.05, 0); chev.closePath();
    const chevFlat = new THREE.ShapeGeometry(chev).rotateX(-PI / 2), chevSolid = new THREE.ExtrudeGeometry(chev, { depth: 0.28, bevelEnabled: false });
    // puščice na tleh: vedno od avta do naslednje točke (po poti šole oziroma po stezi nazaj)
    function groundArrows(pts, i0, i1, step, s, max) {
      let cnt = 0;
      for (let k = i0; k <= i1 && cnt < max; k += step, cnt++) {
        const p = pts[k], a = pts[Math.max(0, k - 2)], b = pts[Math.min(pts.length - 1, k + 2)], up = vec(p.up), t = new V3(b.x - a.x, (b.y || 0) - (a.y || 0), b.z - a.z).normalize(), r = new V3().crossVectors(t, up).normalize();
        const o = 0.95 - 0.4 * (cnt / max), y = (p.y || 0);
        const m = new THREE.Mesh(chevFlat, new THREE.MeshBasicMaterial({ color: AMBER, transparent: true, opacity: o, depthWrite: false }));
        m.position.set(p.x + up.x * 0.09, y + up.y * 0.09, p.z + up.z * 0.09); m.quaternion.setFromRotationMatrix(M4.makeBasis(t, up, r)); m.scale.set(s, 1, s); m.renderOrder = 5; scene.add(m);
        const gl = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: sc.TX.glow, color: AMBER, transparent: true, opacity: 0.3, depthWrite: false, blending: add }));
        gl.position.set(p.x + up.x * 0.06, y + up.y * 0.06, p.z + up.z * 0.06); gl.quaternion.copy(m.quaternion); gl.scale.set(5.2 * s, 1, 5.2 * s); gl.renderOrder = 4; scene.add(gl);
      }
    }
    function airArrow(x, y, z, dirA, s, tilt) {   // pokončna puščica, ki kaže v smer dirA; nagnjena nazaj, da jo kamera za avtom vidi s ploskve
      const g = new THREE.Group(), m = new THREE.Mesh(chevSolid, [new THREE.MeshBasicMaterial({ color: 0xffc23a }), new THREE.MeshBasicMaterial({ color: 0xc97c00 })]); m.position.z = -0.14; g.add(m);
      const gl = new THREE.Sprite(new THREE.SpriteMaterial({ map: sc.TX.glow, color: AMBER, transparent: true, opacity: 0.5, depthWrite: false, blending: add })); gl.scale.set(5, 5, 1); g.add(gl);
      g.scale.setScalar(s); g.position.set(x, y, z); g.rotation.set(0, -dirA, 0, 'YXZ'); g.rotateX(tilt); scene.add(g);
      const sh = new THREE.Mesh(new THREE.PlaneGeometry(1, 1).rotateX(-PI / 2), new THREE.MeshBasicMaterial({ map: sc.TX.glow, color: 0x000000, transparent: true, opacity: 0.28, depthWrite: false })); sh.position.set(x, 0.04, z); sh.scale.set(3.2 * s, 1, 3.2 * s); sh.renderOrder = 3; scene.add(sh);
    }
    // malo puščic: največ 4 na tleh, 9–11 m narazen, samo pred avtom (v mestu skozi naslednji ovinek); v zraku ena
    if (!top) {
      if (shot.race) groundArrows(RACE, P.idx + 24, Math.round((FIN - GRID) / 0.5) - 14, 22, 1.15, 4);
      else if (nearCity) { if (!shot.hud.done) {
        let d0 = shot.d ? shot.d[0] : 0; if (!shot.d) { let bd = 1e9; for (const p of ROUTE) { const d = Math.hypot(p.x - px, p.z - pz); if (d < bd) { bd = d; d0 = p.d; } } }
        const ln = [], dA = shot.arw != null ? shot.arw : d0 + 9;
        for (let d = dA; d < Math.min(497, dA + 34); d += 0.5) ln.push(MS.at(d, tl(d)));
        groundArrows(ln, 0, ln.length - 1, 22, 1.15, 4); } }
      else if (shot.t) groundArrows(LINE, P.idx + 16, LOCI[shot.t] - 9, shot.at || shot.lot ? 18 : 22, shot.at || shot.lot ? 0.9 : 1.15, 4);
      if (shot.air === 'N') airArrow(7.4, 3.3, 32.5, -PI / 2, 1.2, 0.62);   // za ovinkom, zunaj koridorja: zavij levo
      if (shot.air === 'E') airArrow(-0.7, 3.3, 11.2, 0, 1.2, -0.62);       // za ovinkom, zunaj koridorja: zavij desno
    }

    /* --- luči na štartnem loku dirke --- */
    scene.updateMatrixWorld(true);
    const l0 = shot.lightsCity ? MS.LIGHT0 : 0;
    if (shot.lights != null) sc.lights.forEach((m, k) => { const on = k >= l0 && k < l0 + shot.lights; m.material.color.setHex(on ? 0xff2a1e : 0x4a1512); if (on) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: sc.TX.glow, color: 0xff3a2a, transparent: true, opacity: 0.9, depthWrite: false, blending: add })); s.scale.set(2.6, 2.6, 1); m.getWorldPosition(s.position); scene.add(s); } });

    /* --- kamera za avtom: iste številke kot v igri (30 m, naklon 0,63 rad, zorni kot 46°, pogled 8,5 m pred avto) --- */
    const cam = new THREE.PerspectiveCamera(46, W / H, 1, top ? 2500 : 900), fl = Math.hypot(P.f.x, P.f.z) || 1, fx = P.f.x / fl, fz = P.f.z / fl, D = 30, PT = 0.63, AH = 8.5, py = P.y || 0;
    const tx = px + fx * AH, tz = pz + fz * AH;
    if (top) { scene.fog.near = 1e5; scene.fog.far = 2e5; const hh = parseFloat(top) || 150, cx = parseFloat(q.get('x') || px), cz = parseFloat(q.get('z') || pz); cam.position.set(cx, hh, cz + 0.01); cam.lookAt(cx, 0, cz); }
    else { cam.position.set(tx - fx * D * Math.cos(PT), py + D * Math.sin(PT), tz - fz * D * Math.cos(PT)); cam.lookAt(tx, py, tz); }
    cam.updateMatrixWorld(); sc.aimSun(px + fx * 22, pz + fz * 22);

    if (shot.rivalTag && rival) labels.push({ kind: 'tag', pos: new V3(RP.x, RP.y + 3.2, RP.z), txt: shot.rivalTag });
    if ((rival && shot.rivalTag || shot.hud.race) && !shot.hud.done) labels.push({ kind: 'me', pos: new V3(px, py + 3.0, pz), txt: 'TI' });
    for (const e of extra) if (e.tag && !shot.hud.done) labels.push({ kind: 'pos', pos: new V3(e.x, 2.7, e.z), txt: e.tag });
    renderer.render(scene, cam);
    const proj = labels.map(l => { const v = l.pos.clone().project(cam); return { kind: l.kind, txt: l.txt, x: (v.x * 0.5 + 0.5) * W, y: 0, y0: (-v.y * 0.5 + 0.5) * H, on: v.z < 1 && Math.abs(v.x) < 0.97 && v.y > -1 && v.y < 1.25 }; });
    const tg = shot.t ? ST.LOC[shot.t] : shot.join ? MS.at(GR[4][0], GR[4][1]) : onCity ? MS.SF : shot.race ? ST.pose(FIN, 0, 1) : ST.LOC[5];
    for (const l of proj) { if (l.kind === 'dist' && l.y0 < 64) { l.x += 86; l.y = Math.max(44, l.y0 + 48); } else l.y = Math.max(64, l.y0); }
    if (!top && !q.get('nohud')) window.Hud.draw({ n, shot, labels: proj, player: [px, pz, P.a], rival: RP ? [RP.x, RP.z] : null, comps: extra.filter(e => e.comp).map(e => [e.x, e.z]), city: !!nearCity, target: shot.hud.done ? null : [tg.x, tg.z], kmh: shot.kmh });
    renderer.render(scene, cam);
    const miss = Core.MODELS.map(m => m.id).filter(id => !used.has(id));
    window.__info = { slika: n, stozci: sc.steza && sc.steza.cones, prazna: nFree, cars: nCars, mix: nPass + '/' + total + ' osebnih (' + Math.round(100 * nPass / total) + ' %)', manjka: miss.join(','), ostali: other.length + '+' + long.length + '+1', calls: renderer.info.render.calls, tris: renderer.info.render.triangles };
    if (steb) window.__info.stebricki = steb.n; window.__igranje = IGX;
    if (IG) { window.__info.t = shot.time; window.__info.trajanje = IG.T; window.__info.casi = IG.casi; }
    window.__ready = true;
  }
})();
