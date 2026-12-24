/* Prometno vozilo 'delfin' (Promet JEV, docs/promet-jev.md) — DELFIN: limuzina s stirimi vrati in loceno prtljaznico (segment C/D),
   4.6 m, svetla, pogosto kot taksi, v prometu na progah Juzne Evrope; uporabnik je ne izbere. Vrsta 9 (ANFAC, ACAP: limuzine kot
   taksiji v Spaniji in na Portugalskem). Oblika iz IBISA (js/promet/ibis.js, Promet BV), krajsa in ozja (4.6 x 1.79 m); na strehi
   ozek svetlobni modul z zeleno lucjo (prost taksi v Spaniji) namesto rumenega napisa; brez znamk, logotipov in napisov. Videz v
   KOLIBRIJEVIH enotah, raztegnjen na phys.len / phys.wid; podrobnost in skoda kot KOLIBRI. */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'delfin', name: 'DELFIN', cat: 'mali', ord: 149, traffic: 'jev',
    colors: [0xf2f2ee, 0xe8dfc6, 0xc8ccd0, 0xa9bfd4, 0xd6d8da],   // (bela najpogostejsa, slonokoscena, srebrna, svetlo modra, svetlo siva; nobene temne: core.js prometBad)
    drive: 'FF',
    desc: 'Limuzina s štirimi vrati, pogosto taksi, v prometu Južne Evrope.',
    phys: { mass: 1350, a: 1.34, b: 1.48, kI: 1.08, kw: 120, redline: 6200, idle: 750, gears: [3.3, 1.9, 1.3, 1.0, 0.8, 0.66], final: 3.8, rw: 0.33, cDrag: 0.29, len: 4.6, wid: 1.79, steerMax: 0.6,
      spinK: 0.4, roof0: 0 },
    arc: { amax: 1.5, kv: 2.1, rmin: 4.8 },
    csp: { bx: 0.15, coast: -0.095, thr: -0.03, liftP: 0, pwr: 0, out: 1, turn: 1, w: 1.02 },
    stats: { power: 4, grip: 5, weight: 5, drift: 4 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.24, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.63, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.13, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.13, lz: 1, k: 'DR' }, { id: 'EL', g: 2, lx: -0.21, lz: -1, k: 'EL' }, { id: 'ER', g: 3, lx: -0.21, lz: 1, k: 'ER' }],   // (šipe, core.js PANE, predloga P6E: vetrobran, zadnje steklo, stekla v prednjih in zadnjih vratih)
    snd: { kind: 'i4', hz: 1.0, turbo: 0, loud: 0.65 },
    partNames: { door2L: 'rear left door', door2R: 'rear right door', headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', grille: 'front grille', plateF: 'front number plate', wiperFront: 'windscreen wiper', aerial: 'aerial', sign: 'roof sign' },
    parts: { set: 'car', ht: 1.48, y0: 0.18, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],
      extra: {
        door2L: { z: 2, th: 0.72, m: 9, r: 0.5, h: 0.08, lx: -0.247, lz: -1, y: 0.85 },
        door2R: { z: 3, th: 0.72, m: 9, r: 0.5, h: 0.08, lx: -0.247, lz: 1, y: 0.85 },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.16, h: 0.08, lx: 0.99, lz: -0.67, f: 0.43 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.16, h: 0.08, lx: 0.99, lz: 0.67, f: 0.43 },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -0.98, lz: -0.7, f: 0.52 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -0.98, lz: 0.7, f: 0.52 },
        grille: { z: 0, th: 0.4, m: 2, r: 0.21, h: 0.05, lx: 0.99, lz: 0, y: 0.71 },   // (the grille, the front plate and the lamps off in a head-on hit from about 41 km/h closing, between two of one weight: the weights are in the damage itself, Traffic._dent, not in the thresholds)
        plateF: { z: 0, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: 1.002, lz: 0, y: 0.46 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -0.985, lz: 0, f: 0.41, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.43, lz: -0.05, f: 0.63 },
        aerial: { z: 3, th: 0.5, corner: 3, cth: 0.6, m: 0.3, r: 0.18, h: 0.03, lx: -0.4, lz: 0.48, f: 1.0 },
        sign: { z: 1, th: 0.55, m: 2, r: 0.3, h: 0.1, lx: -0.15, lz: 0, f: 1.0 },
      },
      over: { hood: { lx: 0.7, y: 0.88, h: 0.06 }, trunk: { lx: -0.87, y: 0.98 }, doorL: { lx: 0.176, y: 0.82 }, doorR: { lx: 0.176, y: 0.82 },
        door2L: { lx: -0.247, y: 0.82 }, door2R: { lx: -0.247, y: 0.82 }, mirrorL: { lx: 0.35, y: 0.97 }, mirrorR: { lx: 0.35, y: 0.97 } },
    },
    look: {
      hi: true,
      budget: { inner: 1400 }, budgetHi: { inner: 1750 },
      body: { len: 3.75, wid: 1.49, door: [0.75, -0.085], bumpY: [0.53, 0.62],
        //       x      w      yb     ybelt   wt     yt     cr     kind  tuck
        secs: [[-1.875, 0.707, 0.27, 0.6, 0.643, 0.61, 0.004, 'b', 0.1],      // zadnji odbijac (pokrov)
          [-1.854, 0.724, 0.25, 0.62, 0.635, 0.635, 0.006, 'b', 0.1],         // njegov vrh: zadnja ploskev prtljaznice
          [-1.825, 0.728, 0.24, 0.93, 0.626, 0.975, 0.01, 'b', 0.1],          // rob pokrova prtljaznice: krov
          [-1.433, 0.741, 0.21, 0.95, 0.61, 1.03, 0.03, 'gr', 0.1],           // vznozje zadnjega stekla
          [-0.93, 0.745, 0.2, 0.95, 0.542, 1.43, 0.045, 'r', 0.11],           // zadnji rob strehe (C-stebricek v barvi)
          [-0.7, 0.745, 0.2, 0.95, 0.559, 1.46, 0.05, 'r', 0.11],             // C-stebricek spredaj: steklo zadnjih vrat
          [0.1, 0.745, 0.2, 0.93, 0.576, 1.455, 0.05, 'gf', 0.11],            // vrh vetrobranskega stekla
          [0.8, 0.745, 0.2, 0.9, 0.669, 0.94, 0.05, 'b', 0.11],               // njegovo vznozje: pokrov motorja
          [1.8, 0.724, 0.21, 0.82, 0.643, 0.845, 0.014, 'b', 0.1],            // sprednji rob pokrova
          [1.838, 0.715, 0.24, 0.81, 0.631, 0.83, 0.008, 'b', 0.1],           // vrh ploskve z zarometi
          [1.863, 0.707, 0.25, 0.53, 0.618, 0.54, 0.004, 'b', 0.1],           // vrh sprednjega odbijaca
          [1.875, 0.694, 0.26, 0.52, 0.601, 0.53, 0.002, 'b', 0.1]],          // odbijac (pokrov)
        // (yb + tuck = 0.31, visina pest, ob obeh oseh: loka [0.75, 1.35] in [-1.44, -0.84])
        eye: { x: -0.26, y: 1.2, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 6, w: 0.18, seg: 32, segHi: 64, rim: [0.66, 0.67, 0.7], cap: [0.34, 0.34, 0.36], gap: 0.05 },
      regions: (std) => {
        const XD0 = 0.75, XB = -0.085, XD1 = -0.84, R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [0.4, 1.1], y: [0.62, 1.16], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [XB, XD0], bands: ['side', 'window'], y: [0.31, 1.47], side: s },
          { part: 'door2' + s, x: [XD1, XB], bands: ['side', 'window'], y: [0.31, 1.47], side: s });
        // (the lamp face's skin leaves with the parts on it: its middle with the grille, its sides with the lamps: nothing of it left to cover the dark openings behind them in a dent; y out of reach: the shell's panels only, never a primitive)
        R.push({ part: 'grille', x: [1.838, 1.863], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [1.838, 1.863], bands: ['edge', 'window'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [1.35, 2.4], bands: ['tuck', 'side'], y: [-1, 0.53] }, { part: 'bumperF', x: [1.863, 2.4], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.4, -1.44], bands: ['tuck', 'side'], y: [-1, 0.62] }, { part: 'bumperR', x: [-2.4, -1.854], bands: ['window', 'edge', 'crown'] });
        for (const s of 'LR') R.push({ part: 'body', x: [XD0, 1.863], bands: ['tuck', 'side', 'window'], y: [-1, 0.95], side: s });
        for (const s of 'LR') R.push({ part: 'body', x: [1.838, 1.863], bands: ['edge'], side: s });
        for (const s of 'LR') R.push({ part: 'body', x: [-1.875, XD1], bands: ['tuck', 'side', 'window'], y: [-1, 1.45], side: s });
        R.push({ part: 'hood', x: [0.8, 1.838], bands: ['window', 'edge', 'crown'], top: true });
        R.push({ part: 'trunk', x: [-2.4, -1.433], bands: ['window', 'edge', 'crown'], top: true });
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c), CR = [0.7, 0.72, 0.75];
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half, fz = (sd) => sd < 0 ? '-z' : 'z';
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        // ---- lupina: barva; stransko steklo od C-stebricka do A-stebricka, pragovi med loki temnejsi; vetrobransko in zadnje steklo zgoraj ----
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : at.x > XA && at.x < XB ? K.shade(P, 0.62) : DK;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (kind === 'gf') return at.x < 0.75 ? G : P;
            if (kind === 'r') return k === 5 ? G : P;
            return P;
          }
          return kind === 'gf' || kind === 'gr' ? G : P;
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, low: 'bumperR', high: 'bumperR' } }, glassBend: [20, 38],
          glassBendTop: { gf: [20, 38], gr: [10, 38] } });
        const LD = L.decal;
        // ---- okenski okvirji: crni okvirji okrog stranskih stekel, B-stebricek crn, A-stebricek v barvi ----
        const XQ = -0.72;
        LD.band([[XQ, 0], [0.75, 0], [0.75, 0.06], [XQ, 0.06]], B, null, 0.009);
        LD.band([[XQ, 0.915], [0.1, 0.915], [0.1, 0.975], [-0.5, 0.975], [XQ, 1]], B, null, 0.009);
        LD.band([[-0.14, 0], [-0.03, 0], [-0.03, 0.975], [-0.14, 0.975]], B, null, 0.009);
        LD.band([[XQ, 0], [-0.65, 0], [-0.65, 1], [XQ, 1]], B, null, 0.009);
        LD.band([[0.14, 0.86], [0.75, 0.04], [0.75, 1], [0.1, 1]], P, null, 0.01);
        // ---- zaobljeni robovi strehe (letev v barvi do vznozja A-stebricka); crna plosca pod vetrobranskim steklom ----
        for (const sd of [-1, 1]) {
          const path = [-0.91, 0.1, 0.78].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.006, -0.022], [0.022, -0.004], [0.016, 0.016], [-0.004, 0.024], [-0.02, 0.004]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        LD.top([[0.79, -0.62], [0.83, -0.66], [0.83, 0.66], [0.79, 0.62]], B, 0.006);
        // ---- bok: spoji, kljuke, pokrovcek rezervoarja (garazni deli na svojih mestih: K.deli) ----
        K.deli('crte', () => {});
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        for (const x of [0.75, -0.085, -0.84]) LD.side([[x - 0.006, 0.33], [x + 0.006, 0.33], [x + 0.006, 0.92], [x - 0.006, 0.92]], D, null, 0.005);
        for (const [xa, xb, y] of [[1.35, 1.875, 0.53], [-1.875, -1.44, 0.62]]) LD.side([[xa, y - 0.006], [xb, y - 0.006], [xb, y + 0.006], [xa, y + 0.006]], D, null, 0.005);
        const HX = [[0.03, 'door'], [-0.66, 'door2']], HZ = (x) => L.prop(x, 'w') + 0.004;
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) for (const [x, h] of HX) K.rect(x, 0.85, sd * HZ(x), 0.12, 0.024, K.shade(P, 0.7), { dir: fz(sd), host: h + (sd < 0 ? 'L' : 'R') }); });
        K.deli('zamasek', () => K.face([0, 1, 2, 3, 4, 5].map(i => [-1.12 + Math.cos(i * Math.PI / 3) * 0.045, 0.82 + Math.sin(i * Math.PI / 3) * 0.045, L.prop(-1.12, 'w') + 0.004]), D, { host: 'body' }));
        // ---- robovi kolesnih lokov ----
        for (const A of K.arches) for (const sd of [-1, 1]) {
          const a0 = Math.acos(Math.min(1, A.half * K.sx / A.r)), n = 10, z = sd * (L.prop(A.x, 'w') + 0.008), r0 = A.r - 0.012, r1 = A.r + 0.042;
          const Q = (b, r) => [A.x + Math.cos(b) * r / K.sx, A.y + Math.sin(b) * r, z];
          K.at(A.x, A.y + A.r, z, () => { for (let i = 0; i < n; i++) { const b0 = a0 + (Math.PI - 2 * a0) * i / n, b1 = a0 + (Math.PI - 2 * a0) * (i + 1) / n;
            face([Q(b0, r0), Q(b1, r0), Q(b1, r1), Q(b0, r1)], K.shade(P, 0.8), [0, 0, sd]); } }, { part: 'body' });
        }
        // ---- nos: sirsi zarometi (svoji deli; temno lezisce za njimi) s svetlo crto spodaj, med njimi kromirana maska s tremi letvami ----
        // (behind the grille and the lamps, once they and their skin are off: the radiator's slats and two dark sockets, 3.5 and 4 cm behind the skin; behind the skin until then; in this build's free share of the triangle budget; the lining's colour: a darker one is glass to the shader)
        { const HOLE = { part: 'body', inner: false, sub: 'hole' }, x = (y) => 1.863 - (y - 0.54) * 0.0862;
          const q = (a, b, w, d) => [[x(a) + d, a, -w], [x(a) + d, a, w], [x(b) + d, b, w], [x(b) + d, b, -w]];
          face(q(0.49, 0.8176, 0.29, -0.04), [0.16, 0.15, 0.14], [1, 0, 0], HOLE);
          for (const sd of [-1, 1]) face([[0.49, 0.28], [0.49, 0.677], [0.818, 0.685], [0.818, 0.28]].map(([y, z]) => [x(y) - 0.04, y, sd * z]), [0.16, 0.15, 0.14], [1, 0, 0], HOLE); }
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR';
          K.headLamp(1.855, 0.73, sd * 0.49, 0.06, { shape: 'rect', w: 0.36, h: 0.11, ring: D, host: hz });
          K.rect(1.8515, 0.73, sd * 0.49, 0.34, 0.1, [0.05, 0.05, 0.055], { host: hz });
          for (const dz of [0.4, 0.53]) { K.discX(1.8605, 0.735, sd * dz, 0.034, 8, [0.7, 0.72, 0.76], 1, { host: hz });
            K.discX(1.8615, 0.735, sd * dz, 0.015, 6, [1, 0.99, 0.94], 1, { host: hz }); }
          K.rect(1.8608, 0.684, sd * 0.49, 0.32, 0.012, [0.96, 0.97, 1], { host: hz });
          K.rect(1.8608, 0.735, sd * 0.635, 0.05, 0.07, AMB, { host: hz }); } });
        K.deli('maska', () => K.part('grille', () => { K.grille(1.856, 0.71, 0, 0.5, 0.09, { slats: 3 });
          for (const y of [0.663, 0.757]) K.rect(1.8575, y, 0, 0.52, 0.01, CR);
          for (const sd of [-1, 1]) K.rect(1.8575, 0.71, sd * 0.255, 0.01, 0.1, CR); }));
        K.rect(1.8566, 0.71, 0, 0.48, 0.083, [0.12, 0.12, 0.13], { dir: '-x', part: 'grille' });   // (the grille's back)
        // ---- sprednji odbijac: siroka nizka odprtina, tablica nad njo, pravokotne meglenke; smerniki; crni rob spodaj ----
        K.part('bumperF', () => {
          K.grille(1.878, 0.33, 0, 0.8, 0.12, { slats: 3 });
          K.rect(1.879, 0.46, 0, 0.34, 0.1, WH, { part: 'plateF' }); K.rect(1.878, 0.46, 0, 0.34, 0.1, [0.6, 0.61, 0.62], { dir: '-x', part: 'plateF' });
          for (const sd of [-1, 1]) { K.rect(1.877, 0.34, sd * 0.58, 0.11, 0.06, B); K.rect(1.878, 0.34, sd * 0.58, 0.085, 0.038, [0.92, 0.92, 0.88]); }
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) { K.rect(1.878, 0.46, sd * 0.5, 0.12, 0.035, AMB, { part: 'bumperF' });
          K.rect(1.45, 0.74, sd * (L.prop(1.45, 'w') + 0.003), 0.06, 0.022, AMB, { dir: fz(sd), host: 'body' }); } });
        K.deli('aero', () => { K.box(1.8, 0.21, 0, 0.13, 0.05, 1.3, 0, B, null, false, { part: 'bumperF' }); K.box(-1.8, 0.22, 0, 0.13, 0.045, 1.26, 0, B, null, false, { part: 'bumperR' }); });
        K.part('hood', () => K.deli('hauba', () => {}));
        K.deli('relijske_luci', () => {});
        // ---- brisalca (en del) in ogledali ----
        for (const z of [-0.3, 0.22]) K.bar([0.835, L.topY(0.835, z - 0.22) + 0.012, z - 0.22], [0.79, L.topY(0.79, z + 0.22) + 0.012, z + 0.22], 0.01, B, { n: 4, part: 'wiperFront' });
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.66, 0.99, sd * 0.81, { col: P, w: 0.1, h: 0.09, d: 0.14, crack: 1 }); });
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); });
        K.deli('krilo', () => {});   // (brez spojlerja; garazno krilo na njegovem mestu)
        // ---- zadek: luci na vogalih (svoja dela), ki segajo v pokrov prtljaznice in na bok; kromirana letev nad tablico ----
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
          K.tailLamp(-1.845, 0.835, sd * 0.56, 0.22, 0.13, { host: tp });
          K.rect(-1.842, 0.835, sd * 0.56, 0.216, 0.126, [0.26, 0.03, 0.03], { dir: '-x', host: tp });
          K.rect(-1.847, 0.81, sd * 0.6, 0.07, 0.04, [0.85, 0.85, 0.86], { dir: '-x', host: tp });
          K.rect(-1.847, 0.86, sd * 0.6, 0.07, 0.035, AMB, { dir: '-x', host: tp });
          K.rect(-1.836, 0.85, sd * 0.37, 0.15, 0.08, RED, { dir: '-x', host: tp });
          K.rect(-1.76, 0.84, sd * (L.prop(-1.76, 'w') + 0.003), 0.13, 0.1, RED, { dir: fz(sd), host: tp });
        } });
        K.part('trunk', () => K.deli('prtljaznik', () => K.rect(-1.8395, 0.78, 0, 0.5, 0.02, CR, { dir: '-x' })));
        K.box(-1.852, 0.71, 0, 0.006, 0.11, 0.32, 0, WH, null, true, { part: 'plate' });
        K.deli('zaluzije', () => {});
        K.part('bumperR', () => {
          for (const sd of [-1, 1]) K.rect(-1.879, 0.44, sd * 0.55, 0.14, 0.04, RED, { dir: '-x' });
        });
        K.deli('auspuh', () => K.exhaust(-1.9, 0.25, -0.42, 0.03, 0.2, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        // ---- antena (svoj del): na zadnjem delu strehe, nagnjena nazaj ----
        K.part('aerial', () => K.deli('antena', () => { const y0 = L.topY(-0.75, 0.36);
          K.box(-0.75, y0 - 0.004, 0.36, 0.05, 0.02, 0.024, 0, B, null, true);
          K.bar([-0.75, y0 + 0.012, 0.36], [-1.05, 1.49, 0.36], 0.0035, B, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        // ---- taksi modul (svoj del): ozka svetla skatla precno na strehi, na nogicah; zelena prednja in zadnja ploskev (prost) ----
        K.part('sign', () => { const y0 = L.topY(-0.4, 0), YL = [0.3, 0.86, 0.38];
          for (const sd of [-1, 1]) K.box(-0.4, L.topY(-0.4, sd * 0.13) - 0.006, sd * 0.13, 0.08, 0.03, 0.05, 0, B, null, true);
          K.box(-0.4, y0 + 0.02, 0, 0.13, 0.11, 0.36, 0, [0.95, 0.95, 0.93], [0.95, 0.95, 0.93], true);
          for (const dir of [1, -1]) { K.rect(-0.4 + dir * 0.066, y0 + 0.085, 0, 0.32, 0.075, YL, { dir: dir > 0 ? 'x' : '-x' });
            for (const dz of [-0.1, 0.1]) K.rect(-0.4 + dir * 0.067, y0 + 0.085, dz, 0.05, 0.05, [0.2, 0.2, 0.22], { dir: dir > 0 ? 'x' : '-x' }); } }, { noDent: true });
        K.part('body', () => { for (const [x0, x1, w, y] of [[-1.84, -1.44, 0.68, 0.245], [-1.44, -0.84, 0.54, 0.215], [-0.84, 0.75, 0.69, 0.205], [0.75, 1.35, 0.54, 0.21], [1.35, 1.85, 0.665, 0.245]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); }, { noCrush: true });
        K.hinge('hood', [0.83, 0.94, -0.6], [0.83, 0.94, 0.6]);
        K.hinge('trunk', [-1.44, 1.03, -0.5], [-1.44, 1.03, 0.5]);
        for (const sd of [-1, 1]) for (const [h, x] of [['door', 0.74], ['door2', -0.1]]) K.hinge(h + (sd < 0 ? 'L' : 'R'), [x, 0.4, sd * 0.74], [x, 0.87, sd * 0.74]);
        if (K.hi) {
          if (!vrata) for (const sd of [-1, 1]) for (const [x, h] of HX) K.box(x, 0.841, sd * (HZ(x) + 0.006), 0.1, 0.016, 0.012, 0, K.shade(P, 0.85), null, false, { host: h + (sd < 0 ? 'L' : 'R') });
          for (const sd of [-1, 1]) LD.top([[0.83, sd * 0.655], [1.79, sd * 0.632], [1.79, sd * 0.639], [0.83, sd * 0.662]].map(([x, z]) => [x, z]), D, 0.004);
          LD.side([[-0.84, 0.33], [0.75, 0.33], [0.75, 0.337], [-0.84, 0.337]], D, null, 0.005);
          K.rect(-1.857, 0.643, 0, 1.0, 0.006, D, { dir: '-x', host: 'trunk' });
          for (const [x, y, dir, host, w, h] of [[1.879, 0.46, 1, 'plateF', 0.34, 0.1], [-1.855, 0.71, -1, 'plate', 0.32, 0.11]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        if (K.hi) K.driver(-0.17, 1.13, -0.31, { inner: true, r: 0.12, lean: 0.25, hands: [0.29, 0.96, 0.15], feet: [0.65, 0.3, 0.11], suit: [0.14, 0.16, 0.2], helmet: [0.93, 0.93, 0.9] });
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.46, 0.07, 0.07], SEAT2 = [0.1, 0.1, 0.11];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);
          K.face([[-1.25, 0.217, 0.67], [0.68, 0.217, 0.67], [0.68, 0.217, -0.67], [-1.25, 0.217, -0.67]], CARP, IN);
          K.box(0.05, 0.215, 0, 1.0, 0.11, 0.24, 0, CARP, CARP, true, IN);
          const prof = (z) => [[0.8, 0.88], [0.56, 0.845], [0.45, 0.82], [0.41, 0.74], [0.44, 0.6], [0.62, 0.56], [0.78, 0.62]].map(([x, y]) => [x, y, z]);
          K.skin([-0.66, -0.12, 0.12, 0.66].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.31;
          K.box(0.5, 0.835, DZ, 0.16, 0.07, 0.34, 0, PL, PL, true, IN);
          K.face([[0.42, 0.905, DZ - 0.17], [0.42, 0.905, DZ + 0.17], [0.58, 0.905, DZ + 0.17], [0.58, 0.905, DZ - 0.17]], PL, IN);
          for (const dz of [-0.065, 0.065]) { const z = DZ + dz, r = 0.048;
            K.discX(0.418, 0.79, z, r + 0.008, 10, [0.6, 0.61, 0.64], -1, IN); K.discX(0.416, 0.79, z, r, 10, BLK, -1, IN);
            face([[0.414, 0.786, z - 0.003], [0.414, 0.794, z + 0.003], [0.414, 0.826, z + (dz < 0 ? 0.022 : -0.014)]], [0.85, 0.12, 0.08], BK, IN); }
          K.box(0.44, 0.6, 0, 0.06, 0.2, 0.26, 0, PL2, PL2, true, IN);
          for (const dz of [-0.065, 0.065]) { face([[0.408, 0.745, dz - 0.05], [0.408, 0.745, dz + 0.05], [0.408, 0.79, dz + 0.05], [0.408, 0.79, dz - 0.05]], [0.03, 0.03, 0.035], BK, IN);
            for (const y of [0.762, 0.776]) face([[0.406, y, dz - 0.048], [0.406, y, dz + 0.048], [0.406, y + 0.004, dz + 0.048], [0.406, y + 0.004, dz - 0.048]], PL3, BK, IN); }
          face([[0.408, 0.67, -0.1], [0.408, 0.67, 0.1], [0.408, 0.72, 0.1], [0.408, 0.72, -0.1]], BLK, BK, IN);
          face([[0.406, 0.687, -0.06], [0.406, 0.687, 0.03], [0.406, 0.705, 0.03], [0.406, 0.705, -0.06]], [0.95, 0.55, 0.12], BK, IN);
          for (const dz of [-0.08, 0.06]) K.discX(0.407, 0.696, dz, 0.011, 4, PL3, -1, IN);
          face([[0.428, 0.64, 0.17], [0.428, 0.64, 0.46], [0.418, 0.72, 0.46], [0.418, 0.72, 0.17]], PL2, BK, IN);
          face([[0.42, 0.7, 0.28], [0.42, 0.7, 0.35], [0.419, 0.708, 0.35], [0.419, 0.708, 0.28]], BLK, BK, IN);
          { const C = [0.34, 0.96, DZ], ax = [0.6, -0.8], R = 0.165, rr = 0.017, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.011, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.045, PL, inn({ n: 6, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [0.5, 0.82, DZ], 0.028, PL, inn({ n: 4 })); }
          for (const sd of [-1, 1]) { const z = sd * 0.31, x0 = -0.12;
            K.box(x0, 0.32, z, 0.46, 0.13, 0.4, 0, SEAT2, SEAT, true, IN);
            for (const s2 of [-1, 1]) K.box(x0 - 0.02, 0.4, z + s2 * 0.205, 0.44, 0.1, 0.06, 0, SEAT2, SEAT2, true, IN);
            K.plate([[x0 - 0.25, 0.47, z - 0.18], [x0 - 0.25, 0.47, z + 0.18], [x0 - 0.38, 1.08, z + 0.162], [x0 - 0.38, 1.08, z - 0.162]], 0.09, SEAT, IN);
            for (const s2 of [-1, 1]) K.plate([[x0 - 0.22, 0.5, z + s2 * 0.2], [x0 - 0.3, 0.52, z + s2 * 0.2], [x0 - 0.4, 0.98, z + s2 * 0.19], [x0 - 0.32, 0.98, z + s2 * 0.19]], 0.06, SEAT2, IN);
            K.plate([[x0 - 0.37, 1.0, z - 0.11], [x0 - 0.37, 1.0, z + 0.11], [x0 - 0.39, 1.12, z + 0.1], [x0 - 0.39, 1.12, z - 0.1]], 0.07, SEAT2, IN);
            K.bar([x0 - 0.33, 1.03, z + sd * 0.17], [x0 + 0.08, 0.5, z - sd * 0.12], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          K.box(-0.82, 0.3, 0, 0.42, 0.15, 1.0, 0, SEAT2, SEAT, true, IN);
          K.plate([[-1.02, 0.45, -0.5], [-1.02, 0.45, 0.5], [-1.12, 1.0, 0.49], [-1.12, 1.0, -0.49]], 0.08, SEAT, IN);
          K.face([[-1.2, 0.96, 0.62], [-1.2, 0.96, -0.62], [-1.42, 0.96, -0.6], [-1.42, 0.96, 0.6]], PL, IN);
          K.box(0.18, 0.32, 0, 0.32, 0.1, 0.2, 0, PL2, PL, true, IN);
          K.cyl([0.2, 0.42, 0], [0.2, 0.46, 0], 0.045, PL, inn({ n: 5, r2: 0.02 }));
          K.bar([0.2, 0.44, 0], [0.17, 0.6, 0], 0.008, [0.5, 0.5, 0.52], inn());
          K.box(0.168, 0.595, 0, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.box(-0.12, 0.27, 0, 0.32, 0.06, 0.1, 0, PL, PL, true, IN);
          K.bar([0.0, 0.34, 0], [-0.25, 0.42, 0], 0.014, PL3, inn());
          for (const dz of [-0.1, 0, 0.1]) face([[0.6, 0.3, DZ + dz - 0.03], [0.6, 0.3, DZ + dz + 0.03], [0.62, 0.38, DZ + dz + 0.03], [0.62, 0.38, DZ + dz - 0.03]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          for (const sd of [-1, 1]) for (const [h, dx, k] of [['door', 0.13, 1], ['door2', -0.64, 0.7]]) { const host = h + (sd < 0 ? 'L' : 'R'), z = sd * 0.69, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.2 + dx, 0.68, z, 0.82 * k, 0.3, PL, Object.assign({ dir }, oo));
            K.rect(0.17 + dx, 0.7, z - sd * 0.002, 0.62 * k, 0.12, SEAT, Object.assign({ dir }, oo));
            K.box(0.14 + dx, 0.6, z - sd * 0.03, 0.42 * k, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(0.42 * k + dx, 0.76, z - sd * 0.003, 0.09, 0.03, [0.45, 0.46, 0.5], Object.assign({ dir }, oo));
            K.rect(0.4 * k + dx, 0.42, z - sd * 0.003, 0.14, 0.12, [0.05, 0.05, 0.055], Object.assign({ dir }, oo));
            K.bar([-0.15 * k + dx, 0.7, z - sd * 0.004], [-0.1 * k + dx, 0.66, z - sd * 0.04], 0.008, PL3, { n: 3, inner: true, host }); } }
        for (const sd of [-1, 1]) {
          K.bar([-0.085, 0.94, sd * 0.69], [-0.085, 1.4, sd * 0.58], 0.035, D, { n: 4, inner: true, part: 'body' });
          K.bar([-0.8, 0.95, sd * 0.69], [-0.85, 1.4, sd * 0.55], 0.04, D, { n: 4, inner: true, part: 'body' });
        }
        K.engine(1.3, 0.3, 0, { l: 0.4, w: 0.62, h: 0.36 });
        K.box(1.3, 0.69, 0, 0.3, 0.05, 0.42, 0, [0.62, 0.63, 0.66], null, false, { inner: true, part: 'body' });
        { const o = { inner: true, part: 'body' };
          K.deli('akumulator', () => K.box(1.03, 0.42, 0.44, 0.2, 0.17, 0.14, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.cyl([1.05, 0.56, -0.43], [1.05, 0.7, -0.43], 0.085, [0.1, 0.1, 0.11], Object.assign({ n: 6, capA: null, capB: [0.62, 0.63, 0.66] }, o)));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          for (const sd of [-1, 1]) K.box(1.2, 0.5, sd * 0.56, 0.1, 0.3, 0.1, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, o);
          K.box(0.97, 0.6, -0.2, 0.06, 0.1, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(1.73, 0.4, 0, 1.3, 0.3, K.shade(P, 0.62), od('x'));
          K.box(1.77, 0.3, 0, 0.05, 0.41, 0.86, 0, [0.16, 0.165, 0.175], null, true, o);
          for (const y of [0.34, 0.42, 0.5, 0.58]) K.rect(1.7965, y + 0.03, 0, 0.82, 0.016, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) {
            K.rect(1.756, 0.405, sd * 0.645, 0.07, 0.33, K.shade(P, 0.8), od('x'));
            K.rect(1.71, 0.395, sd * 0.675, 0.13, 0.33, K.shade(P, 0.55), od(fz(sd)));
            K.rect(1.74, 0.4, sd * 0.4, 0.14, 0.09, ST, od('y')); }
          K.rect(1.755, 0.255, 0, 1.3, 0.05, ST, od('x'));
          K.box(1.84, 0.33, 0, 0.05, 0.1, 1.24, 0, ST, null, true, o);
          K.rect(-1.79, 0.4, 0, 1.3, 0.28, K.shade(P, 0.62), od('-x'));
          K.box(-1.84, 0.33, 0, 0.05, 0.1, 1.24, 0, ST, null, true, o); }
        { const A = [0.77, 0.95, 0], E = [0.52, 0.845, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B = [0.77, 0.95, sd * 0.26], C = [0.76, 0.92, sd * 0.69], D = [0.52, 0.845, sd * 0.69], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D, C]); f([E, C, B]); f([E, B, A]); } }
      },
    },
  });
})();