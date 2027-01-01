/* Prometno vozilo 'hermelin' (Promet sev, docs/promet-sev.md) — HERMELIN: majhna kombilimuzina s petimi vrati, 4.05 m, v prometu na
   severnoevropskih progah; uporabnik ga ne izbere. Razred in mere kot najpogostejse male kombilimuzine finskega voznega parka (4.05 m,
   medosje 2.49 m, 1.77 m siroko), oblika svoja; brez znamk, logotipov in napisov. Zimski videz (sever: zima, viri v
   docs/promet-sev.md): LED letev pred spodnjo odprtino, sol in umazanija na pragovih.
   Osnova: fenek.js (veja promet/regija-bv; isti risar v KOLIBRIJEVIH enotah, raztegnjen na 4.05 x 1.77 m). Podrobnost in skoda kot
   KOLIBRI. */
var PROMET_DEFS = PROMET_DEFS || [];
(function () {
  'use strict';
  PROMET_DEFS.push({
    id: 'hermelin', name: 'HERMELIN', cat: 'mali', ord: 147, traffic: 'sev',
    colors: [0xf0f0ec, 0xc8ccd0, 0xd6c6a4, 0x7aa6cc],   // (bela, srebrna, pescena, modra; nobene temne: core.js prometBad)
    drive: 'FF',
    desc: 'Majhna kombilimuzina v prometu Severne Evrope.',
    phys: { mass: 1150, a: 1.171, b: 1.317, kI: 1.0, kw: 70, redline: 6300, idle: 800, gears: [3.55, 1.95, 1.3, 0.97, 0.78], final: 4.3, rw: 0.3, cDrag: 0.32, len: 4.05, wid: 1.77, steerMax: 0.6,
      spinK: 0.4, roof0: 0 },
    arc: { amax: 1.66, kv: 2.1, rmin: 3.8 },
    csp: { bx: 0.15, coast: -0.095, thr: -0.03, liftP: 0, pwr: 0, out: 1, turn: 1, w: 1.02 },
    stats: { power: 2, grip: 5, weight: 8, drift: 4 },
    price: 0, pk: 'ta1',
    sipe: [{ id: 'W', g: 0, lx: 0.28, lz: 0, k: 'W' }, { id: 'R', g: 1, lx: -0.92, lz: 0, k: 'R' }, { id: 'DL', g: 2, lx: 0.08, lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: 0.08, lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: -0.54, lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: -0.54, lz: 1, k: 'QR' }, { id: 'EL', g: 2, lx: -0.39, lz: -1, k: 'EL' }, { id: 'ER', g: 3, lx: -0.39, lz: 1, k: 'ER' }],   // (šipe, core.js PANE, predloga P8: vetrobran, zadnje steklo, stekla v prednjih in zadnjih vratih, okni za vrati)
    snd: { kind: 'i3', hz: 1.12, turbo: 0.4, loud: 0.68 },
    partNames: { door2L: 'rear left door', door2R: 'rear right door', spoiler: 'roof spoiler', headL: 'left head lamp', headR: 'right head lamp', grille: 'front grille', tailL: 'left tail lamp', tailR: 'right tail lamp',
      plate: 'number plate', wiperFront: 'windscreen wiper', wiperRear: 'rear wiper', aerial: 'aerial' },
    parts: { set: 'car', ht: 1.5, y0: 0.18, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],
      extra: {
        door2L: { z: 2, th: 0.72, m: 8, r: 0.5, h: 0.08, lx: -0.39, lz: -1, y: 0.9 },
        door2R: { z: 3, th: 0.72, m: 8, r: 0.5, h: 0.08, lx: -0.39, lz: 1, y: 0.9 },
        spoiler: { z: 1, th: 0.6, m: 2, r: 0.4, h: 0.05, lx: -0.89, lz: 0, f: 0.97 },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.16, h: 0.08, lx: 0.99, lz: -0.68, f: 0.41 },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.16, h: 0.08, lx: 0.99, lz: 0.68, f: 0.41 },
        grille: { z: 0, th: 0.4, m: 2, r: 0.3, h: 0.04, lx: 0.99, lz: 0, y: 0.705 },   // (the grille between the lamps: its own piece, off in a head-on knock; the radiator behind it stays)
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -0.97, lz: -0.8, f: 0.44 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.15, h: 0.05, lx: -0.97, lz: 0.8, f: 0.44 },
        plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -0.98, lz: 0, f: 0.41, on: 'trunk' },
        wiperRear: { z: 1, th: 0.45, m: 0.5, r: 0.2, h: 0.03, lx: -0.95, lz: 0.2, f: 0.66, on: 'trunk' },
        wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: 0.47, lz: -0.05, f: 0.62 },
        aerial: { z: 3, th: 0.5, corner: 3, cth: 0.6, m: 0.3, r: 0.18, h: 0.03, lx: -0.72, lz: 0.49, f: 1.0 },
      },
      over: { hood: { lx: 0.73, y: 0.86, h: 0.08 }, trunk: { lx: -0.94, y: 0.98 }, doorL: { lx: 0.12, y: 0.82 }, doorR: { lx: 0.12, y: 0.82 },
        mirrorL: { lx: 0.37, y: 0.98 }, mirrorR: { lx: 0.37, y: 0.98 } },
    },
    look: {
      hi: true,
      budget: { outer: 1400, inner: 1400 }, budgetHi: { inner: 1900 },   // (outer: the winter bar, the salt; its cabin: drawn only once a door opens, a pane breaks or a part is off)
      body: { len: 3.39, wid: 1.47, door: [0.66, -0.24], bumpY: [0.535, 0.535],
        secs: [[-1.69, 0.695, 0.24, 0.515, 0.6, 0.53, 0.004, 'b', 0.13],
          [-1.66, 0.712, 0.225, 0.525, 0.57, 0.545, 0.006, 'b', 0.13],
          [-1.655, 0.715, 0.22, 0.895, 0.575, 0.91, 0.008, 'gr', 0.13],
          [-1.48, 0.725, 0.2, 0.925, 0.56, 1.44, 0.04, 'r', 0.1],
          [-1.24, 0.73, 0.185, 0.925, 0.585, 1.46, 0.045, 'r', 0.115],
          [0.12, 0.735, 0.18, 0.905, 0.61, 1.465, 0.045, 'gf', 0.12],
          [0.8, 0.735, 0.18, 0.865, 0.7, 0.895, 0.045, 'b', 0.12],
          [1.63, 0.715, 0.19, 0.79, 0.665, 0.81, 0.012, 'b', 0.11],
          [1.672, 0.71, 0.22, 0.785, 0.66, 0.805, 0.008, 'b', 0.13],
          [1.688, 0.705, 0.225, 0.525, 0.655, 0.535, 0.004, 'b', 0.13],
          [1.7, 0.695, 0.235, 0.515, 0.635, 0.525, 0.002, 'b', 0.13]],
        eye: { x: -0.3, y: 1.22, style: 'closed' },
      },
      wheels: { style: 'std', spokes: 4, w: 0.175, seg: 32, segHi: 64, rim: [0.8, 0.81, 0.84], cap: [0.3, 0.3, 0.32], gap: 0.055 },
      regions: (std) => {
        const XD0 = 0.66, XD1 = -0.24, XE0 = -0.32, XE1 = -1.0, R = [];
        for (const s of 'LR') R.push({ part: 'mirror' + s, x: [0.4, 0.95], y: [0.7, 1.15], side: s, out: true, points: true });
        for (const s of 'LR') R.push({ part: 'door' + s, x: [XD1, XD0], bands: ['side', 'window'], y: [0.29, 1.5], side: s });
        for (const s of 'LR') R.push({ part: 'door2' + s, x: [-0.81, XE0], bands: ['side', 'window'], y: [0.29, 1.5], side: s },
          { part: 'door2' + s, x: [XE1, -0.81], bands: ['side', 'window'], y: [0.72, 1.5], side: s });
        // ploskev med pokrovom in odbijacem odpade z masko, vogala z zarometoma (v odprtini ne ostane barva)
        R.push({ part: 'grille', x: [1.672, 1.688], bands: ['crown'], y: [-9, -8] });
        for (const s of 'LR') R.push({ part: 'head' + s, x: [1.672, 1.688], bands: ['edge', 'window'], side: s, y: [-9, -8] });
        R.push({ part: 'bumperF', x: [1.27, 2.4], bands: ['tuck', 'side'], y: [-1, 0.535] }, { part: 'bumperF', x: [1.688, 2.4], bands: ['window', 'edge', 'crown'] });
        R.push({ part: 'bumperR', x: [-2.4, -1.39], bands: ['tuck', 'side'], y: [-1, 0.535] }, { part: 'bumperR', x: [-2.4, -1.66], bands: ['window', 'edge', 'crown'] });
        for (const s of 'LR') R.push({ part: 'body', x: [XD0, 1.688], bands: ['tuck', 'side', 'window'], y: [-1, 0.95], side: s });
        for (const s of 'LR') R.push({ part: 'body', x: [1.672, 1.688], bands: ['edge'], side: s });
        for (const s of 'LR') R.push({ part: 'body', x: [-1.7, XD1], bands: ['tuck', 'side', 'window'], y: [-1, 1.5], side: s });
        R.push({ part: 'hood', x: [0.8, 1.672], bands: ['window', 'edge', 'crown'], top: true });
        R.push({ part: 'trunk', x: [-2.4, -1.48], bands: ['window', 'edge', 'crown'], top: true });
        return R;
      },
      build(K) {
        const P = K.paint, B = K.black, G = K.GLASS, D = [0.1, 0.1, 0.11], DK = K.shade(P, 0.6), AMB = K.rgb(0xff9a1e), WH = [0.93, 0.93, 0.9], RED = K.rgb(0xa8100c);
        const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half, fz = (sd) => sd < 0 ? '-z' : 'z';
        const XD0 = 0.66, XD1 = -0.24, XE0 = -0.32, XE1 = -1.0, XQ = -1.26;
        const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
        const HOLE = { part: 'body', inner: true, sub: 'hole' };   // (narisano sele, ko del visi ali odpade)
        const L = K.loft(K.body.secs, (k, e, kind, at) => {
          if (e === 0 || e === 8) return at.arch ? B : at.x > XA && at.x < XB ? K.shade(P, 0.62) : DK;
          if (e === 1 || e === 7) return P;
          if (e === 2 || e === 6) {
            if (kind === 'gf') return at.x < XD0 ? G : P;
            if (kind === 'r') return k === 4 ? G : P;
            return P;
          }
          return kind === 'gf' || kind === 'gr' ? G : P;
        }, { caps: { front: { col: P, low: 'bumperF', high: 'bumperF' }, rear: { col: P, low: 'bumperR', high: 'bumperR' } }, glassBend: [20, 38],
          glassBendTop: { gf: [20, 38], gr: [0, 40] } });
        const LD = L.decal;
        // (LQ: the side's and the glasshouse's lines as flat faces, as LD.side / LD.band take them, cut at the sections, the doors' cuts and
        //  the polygon's own corners; LD lays them round the arches and the panels at ~60-100 triangles a line, these ~4 a span)
        const LQ = (() => { const DR = [[-0.24, 0.66, -9, 'door'], [-0.81, -0.32, -9, 'door2'], [-1.0, -0.81, 0.72, 'door2']], XS = L.secs.map(q => q.x);
          const clip = (P, keep, V) => { const out = []; for (let i = 0; i < P.length; i++) { const a = P[i], b = P[(i + 1) % P.length], ia = keep(a[0]), ib = keep(b[0]); if (ia) out.push(a);
            if (ia !== ib) { const t = (V - a[0]) / (b[0] - a[0]); out.push([V, a[1] + (b[1] - a[1]) * t]); } } return out; };
          const put = (band) => (poly, col, sides, lift) => { lift = lift || 0.012; const xs0 = poly.map(p => p[0]), x0 = Math.min(...xs0), x1 = Math.max(...xs0);
            const br = [x0, ...[...XS, ...DR.flatMap(d => [d[0], d[1]]), ...xs0].filter(x => x > x0 + 1e-4 && x < x1 - 1e-4).sort((a, b) => a - b), x1].filter((x, i, a) => !i || x > a[i - 1] + 1e-5);
            for (let i = 0; i + 1 < br.length; i++) { const pc = clip(clip(poly, p => p[0] >= br[i], br[i]), p => p[0] <= br[i + 1], br[i + 1]); if (pc.length < 3) continue;
              const xm = (br[i] + br[i + 1]) / 2, vm = pc.reduce((m, q) => m + q[1], 0) / pc.length;
              for (const sd of sides || [-1, 1]) { const d = DR.find(q => xm > q[0] && xm < q[1] && (band || vm >= q[2]));
                face(pc.map(([x, v]) => band ? [x, L.prop(x, 'ybelt') + v * (L.prop(x, 'yt') - L.prop(x, 'ybelt')), sd * (L.prop(x, 'w') + v * (L.prop(x, 'wt') - L.prop(x, 'w')) + lift)]
                  : [x, v, sd * (L.prop(x, 'w') + lift)]), col, band ? [0, 0.3, sd] : [0, 0, sd], { host: d ? d[3] + (sd < 0 ? 'L' : 'R') : 'body' }); } } };
          return { side: put(false), band: put(true) }; })();
        LQ.band([[XQ, 0], [XD0, 0], [XD0, 0.06], [XQ, 0.06]], B, null, 0.009);
        LQ.band([[XQ, 0.915], [0.12, 0.915], [0.12, 0.975], [-0.6, 0.975], [XQ, 1]], B, null, 0.009);
        LQ.band([[XE0 - 0.01, 0], [XD1 + 0.01, 0], [XD1 + 0.01, 0.975], [XE0 - 0.01, 0.975]], B, null, 0.009);
        LQ.band([[XE1 - 0.03, 0], [XE1 + 0.015, 0], [XE1 + 0.015, 0.975], [XE1 - 0.03, 0.975]], B, null, 0.009);
        LQ.band([[XQ, 0], [XQ + 0.05, 0], [XQ + 0.05, 1], [XQ, 1]], B, null, 0.009);
        LQ.band([[0.16, 0.9], [XD0, 0.15], [XD0, 1], [0.12, 1]], P, null, 0.01);
        LQ.band([[XD0 - 0.005, 0], [0.79, 0], [XD0 - 0.005, 0.2]], B, null, 0.009);
        for (const sd of [-1, 1]) {
          const path = [-1.46, 0.12, 0.79].map(x => [x, L.prop(x, 'yt') - 0.004, sd * (L.prop(x, 'wt') - 0.004)]);
          K.sweep([[0.006, -0.022], [0.022, -0.004], [0.016, 0.016], [-0.004, 0.024], [-0.02, 0.004]].map(([u, v]) => [u * sd, v]), path, P, { capA: P, capB: P, part: 'body' });
        }
        LD.top([[0.79, -0.62], [0.83, -0.66], [0.83, 0.66], [0.79, 0.62]], B, 0.006);
        K.deli('crte', () => {});
        for (const id of ['nalepke', 'soncni_pas', 'celjusti']) K.deli(id, () => {});
        LQ.side([[XQ + 0.05, 0.78], [1.5, 0.79], [1.5, 0.797], [XQ + 0.05, 0.787]], K.shade(P, 1.12), null, 0.005);
        LQ.side([[XQ + 0.05, 0.771], [1.5, 0.781], [1.5, 0.787], [XQ + 0.05, 0.777]], K.shade(P, 0.78), null, 0.005);
        for (const x of [XD0, XD1, XE0]) LQ.side([[x - 0.006, 0.33], [x + 0.006, 0.33], [x + 0.006, 0.88], [x - 0.006, 0.88]], D, null, 0.005);
        LQ.side([[XE1 - 0.006, 0.72], [XE1 + 0.006, 0.72], [XE1 + 0.006, 0.9], [XE1 - 0.006, 0.9]], D, null, 0.005);
        LQ.side([[-0.81, 0.72], [XE1, 0.72], [XE1, 0.727], [-0.81, 0.727]], D, null, 0.005);
        for (const [xa, xb] of [[1.27, 1.7], [-1.69, -1.39]]) LQ.side([[xa, 0.529], [xb, 0.529], [xb, 0.541], [xa, 0.541]], D, null, 0.005);
        { // (winter: road salt and slush dried on the sills between the arches, its top edge ragged; docs/promet-sev.md)
          const SALT = [0.66, 0.64, 0.6], xa = -0.78, xb = 0.66, y0 = 0.24, N = 9, top = [];
          for (let i = 0; i <= N; i++) top.push([xb - (xb - xa) * i / N, y0 + 0.04 + (i % 2 ? 0.016 : 0) + (i % 3 ? 0 : 0.01)]);
          LQ.side([[xa, y0], [xb, y0]].concat(top), SALT, null, 0.004); }
        const vrata = K.deli('vrata', () => { for (const sd of [-1, 1]) { const s = sd < 0 ? 'L' : 'R';
          K.rect(-0.1, 0.83, sd * 0.737, 0.12, 0.026, B, { dir: fz(sd), host: 'door' + s });
          K.rect(-0.86, 0.83, sd * 0.737, 0.12, 0.026, B, { dir: fz(sd), host: 'door2' + s }); } });
        K.deli('zamasek', () => K.face([0, 1, 2, 3].map(i => [-1.16 + (i === 1 || i === 2 ? 0.05 : -0.05), 0.8 + (i > 1 ? 0.045 : -0.045), 0.734]), D, { host: 'body' }));
        for (const A of K.arches) for (const sd of [-1, 1]) {
          const a0 = Math.acos(Math.min(1, A.half * K.sx / A.r)), n = 10, z = sd * (L.prop(A.x, 'w') + 0.008), r0 = A.r - 0.012, r1 = A.r + 0.042;
          const Q = (b, r) => [A.x + Math.cos(b) * r / K.sx, A.y + Math.sin(b) * r, z];
          K.at(A.x, A.y + A.r, z, () => { for (let i = 0; i < n; i++) { const b0 = a0 + (Math.PI - 2 * a0) * i / n, b1 = a0 + (Math.PI - 2 * a0) * (i + 1) / n;
            face([Q(b0, r0), Q(b1, r0), Q(b1, r1), Q(b0, r1)], D, [0, 0, sd]); } }, { part: 'body' });
        }
        K.deli('zarometi', () => { for (const sd of [-1, 1]) { const hz = sd < 0 ? 'headL' : 'headR', z = sd * 0.5;
          K.rect(1.6835, 0.71, z + sd * 0.005, 0.28, 0.12, [0.05, 0.05, 0.055], { host: hz });   // (okvir luči, temen: odpade z njo)
          K.headLamp(1.687, 0.71, z, 0.08, { pts: [[-0.13, -0.05], [0.12, -0.055], [0.15, 0.0], [0.12, 0.06], [-0.13, 0.045]], d: 0.05, ring: B, ringW: 0.012, host: hz });
          K.discX(1.6925, 0.71, z - sd * 0.05, 0.035, 8, [0.7, 0.72, 0.76], 1, { host: hz });
          K.discX(1.6935, 0.71, z - sd * 0.05, 0.014, 6, [1, 0.99, 0.94], 1, { host: hz });
          K.rect(1.6925, 0.69, z + sd * 0.1, 0.07, 0.022, AMB, { host: hz }); } });
        K.deli('maska', () => {
          // za masko in zarometoma: temna notranjost z rebri hladilnika, 4 cm za plocevino
          const hx = (y) => 1.688 - (y - 0.535) * 0.0593 - 0.04, hq = (y0, y1, w, d) => [[hx(y0) + d, y0, -w], [hx(y0) + d, y0, w], [hx(y1) + d, y1, w], [hx(y1) + d, y1, -w]];
          face(hq(0.5, 0.805, 0.655, 0), [0.05, 0.05, 0.055], [1, 0, 0], HOLE);
          for (const y of [0.592, 0.662, 0.732]) face(hq(y, y + 0.022, 0.45, 0.005), [0.3, 0.31, 0.34], [1, 0, 0], HOLE);
          K.grille(1.686, 0.705, 0, 0.6, 0.075, { slats: 2, part: 'grille' }); K.rect(1.6875, 0.748, 0, 0.6, 0.012, [0.82, 0.83, 0.86], { part: 'grille' }); });
        K.part('bumperF', () => {
          K.grille(1.703, 0.33, 0, 0.98, 0.15, { slats: 3 });
          K.rect(1.704, 0.45, 0, 0.34, 0.09, WH);
          for (const sd of [-1, 1]) K.rect(1.7, 0.34, sd * 0.57, 0.13, 0.08, D);
        });
        K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(1.42, 0.73, sd * 0.733, 0.06, 0.022, AMB, { dir: fz(sd), host: 'body' }); });
        K.deli('aero', () => { K.box(1.64, 0.19, 0, 0.13, 0.05, 1.28, 0, B, null, false, { part: 'bumperF' }); K.box(-1.63, 0.2, 0, 0.13, 0.045, 1.24, 0, B, null, false, { part: 'bumperR' }); });
        K.part('hood', () => K.deli('hauba', () => {}));
        K.deli('relijske_luci', () => {   // (winter: a slim LED driving-light bar before the lower intake, Finnish fashion; docs/promet-sev.md)
          K.box(1.728, 0.34, 0, 0.03, 0.045, 0.6, 0, B, null, false, { part: 'bumperF' });
          K.rect(1.7435, 0.34, 0, 0.56, 0.022, [0.97, 0.98, 1], { part: 'bumperF' }); });
        for (const z of [-0.3, 0.22]) K.bar([0.835, L.topY(0.835, z - 0.22) + 0.012, z - 0.22], [0.79, L.topY(0.79, z + 0.22) + 0.012, z + 0.22], 0.01, B, { n: 4, part: 'wiperFront' });
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(0.62, 0.99, sd * 0.8, { col: P, arm: B, w: 0.1, h: 0.08, d: 0.14, crack: 1 }); });
        K.part('body', () => { K.deli('streha', () => {}); K.deli('stresna_zajemalka', () => {}); });
        K.part('spoiler', () => K.deli('krilo', () => {
          const X0 = -1.48, W = 0.55, f = 0.12, o = 0.05, k = 0.016, T = (x, z) => L.topY(Math.max(x, X0), z);
          const prof = (z, kk) => { const y = (x) => T(x, z);
            return [[X0 + f, y(X0 + f) + 0.002], [X0 + f * 0.4, y(X0 + f * 0.4) + k * 0.35 * kk], [X0 - o + 0.012, y(X0) + k * 0.85 * kk], [X0 - o, y(X0) + k * kk],
              [X0 - o - 0.003, y(X0) + k * kk - 0.016], [X0 - 0.02, y(X0) - 0.01]].map(([x, yy]) => [x, yy, z]); };
          K.skin([-W, -W + 0.05, -0.25, 0.25, W - 0.05, W].map((z, i) => prof(z, [0.35, 1, 1, 1, 1, 0.35][i])), (kk, e) => e === 4 ? K.shade(P, 0.5) : e === 5 ? D : P, P, P);
          K.rect(X0 - o - 0.0035, T(X0, 0) + k - 0.009, 0, 0.22, 0.01, RED, { dir: '-x' });
        }), { noCrush: true, noDent: true, hinge: [[-1.33, 1.48, -0.5], [-1.33, 1.48, 0.5]] });
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR', z = sd * 0.565;
          K.tailLamp(-1.642, 0.8, z, 0.26, 0.12, { host: tp });
          K.rect(-1.662, 0.8, z, 0.256, 0.116, [0.26, 0.03, 0.03], { dir: '-x', host: tp });
          K.rect(-1.661, 0.765, z - sd * 0.06, 0.1, 0.03, WH, { dir: '-x', host: tp });
          K.rect(-1.661, 0.835, z + sd * 0.05, 0.11, 0.03, AMB, { dir: '-x', host: tp });
          K.rect(-1.6, 0.8, sd * (L.prop(-1.6, 'w') + 0.004), 0.1, 0.1, RED, { dir: fz(sd), host: tp }); } });
        K.part('trunk', () => K.deli('prtljaznik', () => { K.rect(-1.661, 0.8, 0, 0.6, 0.09, D, { dir: '-x' }); K.rect(-1.6615, 0.8, 0, 0.6, 0.02, [0.82, 0.83, 0.86], { dir: '-x' }); }));
        K.box(-1.663, 0.62, 0, 0.006, 0.11, 0.32, 0, WH, null, true, { part: 'plate' });
        K.part('trunk', () => K.deli('zaluzije', () => {}, (n) => K.bar([-1.66, 0.925, 0], n ? [-1.659, 0.93, 0.32] : [-1.56, 1.2, 0.3], 0.01, B, { n: 4, part: 'wiperRear' })));
        K.part('bumperR', () => { for (const sd of [-1, 1]) K.rect(-1.694, 0.42, sd * 0.55, 0.12, 0.035, RED, { dir: '-x' }); });
        K.deli('auspuh', () => K.exhaust(-1.72, 0.25, -0.42, 0.026, 0.18, { part: 'body' }));
        K.deli('vlecne_kljuke', () => {}); K.deli('lovilci_blata', () => {});
        K.part('aerial', () => K.deli('antena', () => { const y0 = L.topY(-1.12, 0.36);
          K.box(-1.12, y0 - 0.004, 0.36, 0.05, 0.02, 0.024, 0, B, null, true);
          K.bar([-1.12, y0 + 0.012, 0.36], [-1.42, 1.53, 0.36], 0.0035, B, { n: K.hi ? 4 : 3 }); }), { noDent: true });
        K.part('body', () => { for (const [x0, x1, w, y] of [[-1.655, -1.39, 0.655, 0.226], [-1.39, -0.81, 0.52, 0.2], [-0.81, 0.69, 0.672, 0.186], [0.69, 1.27, 0.52, 0.19], [1.27, 1.686, 0.645, 0.226]])
          face([[x0, y, -w], [x1, y, -w], [x1, y, w], [x0, y, w]], B, [0, -1, 0]); }, { noCrush: true });
        K.hinge('hood', [0.83, 0.91, -0.6], [0.83, 0.91, 0.6]);
        K.hinge('trunk', [-1.49, 1.43, -0.5], [-1.49, 1.43, 0.5]);
        for (const sd of [-1, 1]) K.hinge(sd < 0 ? 'doorL' : 'doorR', [0.65, 0.4, sd * 0.73], [0.65, 0.88, sd * 0.73]);
        if (K.hi) {
          if (!vrata) for (const sd of [-1, 1]) for (const [x, h] of [[-0.1, 'door'], [-0.86, 'door2']]) K.box(x, 0.821, sd * 0.744, 0.1, 0.016, 0.012, 0, [0.12, 0.12, 0.13], null, false, { host: h + (sd < 0 ? 'L' : 'R') });
          for (const sd of [-1, 1]) LD.top([[0.84, sd * 0.655], [1.63, sd * 0.645], [1.63, sd * 0.652], [0.84, sd * 0.662]], D, 0.004);
          LQ.side([[-0.81, 0.33], [XD0, 0.33], [XD0, 0.337], [-0.81, 0.337]], D, null, 0.005);
          K.rect(-1.664, 0.548, 0, 1.12, 0.006, D, { dir: '-x', host: 'trunk' });
          for (const [x, y, dir, host, w, h] of [[1.7035, 0.45, 1, 'bumperF', 0.34, 0.09], [-1.666, 0.675, -1, 'plate', 0.32, 0.11]]) {
            K.rect(x - dir * 0.0008, y, 0, w + 0.024, h + 0.02, D, { dir: dir > 0 ? 'x' : '-x', host });
            for (let i = 0; i < 4; i++) K.rect(x + dir * 0.0012, y, (i - 1.5) * w * 0.21, w * 0.12, h * 0.48, [0.16, 0.17, 0.2], { dir: dir > 0 ? 'x' : '-x', host });
          }
        }
        if (K.hi) K.driver(-0.27, 1.12, -0.31, { inner: true, r: 0.12, lean: 0.25, hands: [0.24, 0.95, 0.15], feet: [0.6, 0.3, 0.11], suit: [0.3, 0.34, 0.42], helmet: [0.22, 0.16, 0.12] });
        { const IN = { inner: true, part: 'body' }, PL = [0.11, 0.11, 0.12], PL2 = [0.17, 0.17, 0.18], PL3 = [0.23, 0.23, 0.24], SEAT = [0.3, 0.31, 0.34], SEAT2 = [0.1, 0.1, 0.11];
          const CARP = [0.075, 0.075, 0.08], BLK = [0.04, 0.04, 0.045], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);
          K.face([[-1.52, 0.217, 0.65], [0.68, 0.217, 0.65], [0.68, 0.217, -0.65], [-1.52, 0.217, -0.65]], CARP, IN);
          K.box(0.05, 0.215, 0, 1.0, 0.11, 0.24, 0, CARP, CARP, true, IN);
          const prof = (z) => [[0.8, 0.88], [0.56, 0.845], [0.45, 0.82], [0.41, 0.74], [0.44, 0.6], [0.62, 0.56], [0.78, 0.62]].map(([x, y]) => [x, y, z]);
          K.skin([-0.66, -0.12, 0.12, 0.66].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.31;
          K.box(0.5, 0.835, DZ, 0.16, 0.07, 0.34, 0, PL, PL, true, IN);
          K.face([[0.42, 0.905, DZ - 0.17], [0.42, 0.905, DZ + 0.17], [0.58, 0.905, DZ + 0.17], [0.58, 0.905, DZ - 0.17]], PL, IN);
          for (const dz of [-0.065, 0.065]) { const z = DZ + dz, r = 0.048;
            K.discX(0.418, 0.79, z, r + 0.008, K.hi ? 10 : 8, [0.6, 0.61, 0.64], -1, IN); K.discX(0.416, 0.79, z, r, K.hi ? 10 : 8, BLK, -1, IN);
            for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a);
              face([[0.4145, 0.79 + sn * r * 0.72, z + c * r * 0.72 - sn * 0.003], [0.4145, 0.79 + sn * r * 0.72, z + c * r * 0.72 + sn * 0.003], [0.4145, 0.79 + sn * r * 0.95 + c * 0.003, z + c * r * 0.95], [0.4145, 0.79 + sn * r * 0.95 - c * 0.003, z + c * r * 0.95]], WH, BK, IN); }
            face([[0.414, 0.786, z - 0.003], [0.414, 0.794, z + 0.003], [0.414, 0.826, z + (dz < 0 ? 0.022 : -0.014)]], [0.85, 0.12, 0.08], BK, IN); }
          K.box(0.44, 0.6, 0, 0.06, 0.2, 0.26, 0, PL2, PL2, true, IN);
          for (const dz of [-0.065, 0.065]) { face([[0.408, 0.745, dz - 0.05], [0.408, 0.745, dz + 0.05], [0.408, 0.79, dz + 0.05], [0.408, 0.79, dz - 0.05]], [0.03, 0.03, 0.035], BK, IN);
            for (const y of [0.762, 0.776]) face([[0.406, y, dz - 0.048], [0.406, y, dz + 0.048], [0.406, y + 0.004, dz + 0.048], [0.406, y + 0.004, dz - 0.048]], PL3, BK, IN); }
          face([[0.408, 0.67, -0.1], [0.408, 0.67, 0.1], [0.408, 0.72, 0.1], [0.408, 0.72, -0.1]], BLK, BK, IN);
          face([[0.406, 0.687, -0.06], [0.406, 0.687, 0.03], [0.406, 0.705, 0.03], [0.406, 0.705, -0.06]], [0.95, 0.55, 0.12], BK, IN);
          for (const dz of [-0.08, 0.06]) K.discX(0.407, 0.696, dz, 0.011, 6, PL3, -1, IN);
          for (const dz of [-0.07, 0, 0.07]) K.discX(0.41, 0.63, dz, 0.018, 8, PL3, -1, IN);
          for (const sd of [-1, 1]) { K.discX(0.417, 0.78, sd * 0.56, 0.04, 8, PL3, -1, IN); K.discX(0.415, 0.78, sd * 0.56, 0.03, 8, [0.03, 0.03, 0.035], -1, IN); }
          face([[0.428, 0.64, 0.17], [0.428, 0.64, 0.46], [0.418, 0.72, 0.46], [0.418, 0.72, 0.17]], PL2, BK, IN);
          face([[0.42, 0.7, 0.28], [0.42, 0.7, 0.35], [0.419, 0.708, 0.35], [0.419, 0.708, 0.28]], BLK, BK, IN);
          { const C = [0.29, 0.95, DZ], ax = [0.6, -0.8], R = 0.165, rr = 0.017, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; for (let i = 0; i <= 10; i++) { const a = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.04, 0), at(a, R - rr, 0), 0.011, PL2, inn());
            K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.045, PL, inn({ n: K.hi ? 8 : 6, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.02), [0.47, 0.81, DZ], 0.028, PL, inn({ n: K.hi ? 6 : 4 })); }
          for (const sd of [-1, 1]) { const z = sd * 0.31, x0 = -0.22;
            K.box(x0, 0.32, z, 0.46, 0.13, 0.4, 0, SEAT2, SEAT, true, IN);
            if (K.hi) for (const s2 of [-1, 1]) K.box(x0 - 0.02, 0.4, z + s2 * 0.205, 0.44, 0.1, 0.06, 0, SEAT2, SEAT2, true, IN);
            K.plate([[x0 - 0.25, 0.47, z - 0.18], [x0 - 0.25, 0.47, z + 0.18], [x0 - 0.38, 1.08, z + 0.162], [x0 - 0.38, 1.08, z - 0.162]], 0.09, SEAT, IN);
            if (K.hi) for (const s2 of [-1, 1]) K.plate([[x0 - 0.22, 0.5, z + s2 * 0.2], [x0 - 0.3, 0.52, z + s2 * 0.2], [x0 - 0.4, 0.98, z + s2 * 0.19], [x0 - 0.32, 0.98, z + s2 * 0.19]], 0.06, SEAT2, IN);
            K.plate([[x0 - 0.37, 1.0, z - 0.11], [x0 - 0.37, 1.0, z + 0.11], [x0 - 0.39, 1.12, z + 0.1], [x0 - 0.39, 1.12, z - 0.1]], 0.07, SEAT2, IN);
            K.bar([x0 - 0.33, 1.03, z + sd * 0.17], [x0 + 0.08, 0.5, z - sd * 0.12], 0.012, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          K.box(-1.0, 0.3, 0, 0.42, 0.15, 1.0, 0, SEAT2, SEAT, true, IN);
          K.plate([[-1.2, 0.45, -0.5], [-1.2, 0.45, 0.5], [-1.3, 0.98, 0.49], [-1.3, 0.98, -0.49]], 0.08, SEAT, IN);
          for (const sd of [-1, 1]) K.plate([[-1.29, 0.93, sd * 0.28 - 0.09], [-1.29, 0.93, sd * 0.28 + 0.09], [-1.31, 1.02, sd * 0.28 + 0.085], [-1.31, 1.02, sd * 0.28 - 0.085]], 0.06, SEAT2, IN);
          K.face([[-1.34, 0.93, 0.62], [-1.34, 0.93, -0.62], [-1.62, 0.93, -0.6], [-1.62, 0.93, 0.6]], PL, IN);
          K.box(0.18, 0.32, 0, 0.32, 0.1, 0.2, 0, PL2, PL, true, IN);
          K.cyl([0.2, 0.42, 0], [0.2, 0.46, 0], 0.045, PL, inn({ n: 5, r2: 0.02 }));
          K.bar([0.2, 0.44, 0], [0.17, 0.6, 0], 0.008, [0.5, 0.5, 0.52], inn());
          K.box(0.168, 0.595, 0, 0.04, 0.04, 0.04, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          K.box(-0.12, 0.27, 0, 0.32, 0.06, 0.1, 0, PL, PL, true, IN);
          K.bar([0.0, 0.34, 0], [-0.25, 0.42, 0], 0.014, PL3, inn());
          for (const dz of [-0.1, 0, 0.1]) face([[0.6, 0.3, DZ + dz - 0.03], [0.6, 0.3, DZ + dz + 0.03], [0.62, 0.38, DZ + dz + 0.03], [0.62, 0.38, DZ + dz - 0.03]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          for (const sd of [-1, 1]) { const s = sd < 0 ? 'L' : 'R', z = sd * 0.675, dir = sd < 0 ? 'z' : '-z';
            for (const [host, x0, w] of [['door' + s, 0.21, 0.85], ['door2' + s, -0.62, 0.6]]) { const oo = { inner: true, host };
              K.rect(x0, 0.7, z, w, 0.32, PL, Object.assign({ dir }, oo));
              K.rect(x0 - 0.04, 0.72, z - sd * 0.002, w * 0.75, 0.12, [0.32, 0.33, 0.36], Object.assign({ dir }, oo));
              K.box(x0 - 0.06, 0.62, z - sd * 0.03, w * 0.55, 0.05, 0.06, 0, PL2, PL2, true, oo);
              K.rect(x0 + w * 0.3, 0.44, z - sd * 0.003, 0.13, 0.11, [0.05, 0.05, 0.055], Object.assign({ dir }, oo)); } } }
        for (const sd of [-1, 1]) {
          K.bar([-0.28, 0.92, sd * 0.68], [-0.28, 1.42, sd * 0.56], 0.035, D, { n: 4, inner: true, part: 'body' });
          K.bar([-1.34, 0.92, sd * 0.66], [-1.4, 1.41, sd * 0.52], 0.04, D, { n: 4, inner: true, part: 'body' });
        }
        K.engine(1.24, 0.3, 0, { l: 0.4, w: 0.62, h: 0.36 });
        K.box(1.24, 0.69, 0, 0.3, 0.05, 0.42, 0, [0.62, 0.63, 0.66], null, false, { inner: true, part: 'body' });
        { const o = { inner: true, part: 'body' };
          K.deli('akumulator', () => K.box(0.98, 0.42, 0.44, 0.2, 0.17, 0.14, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o));
          K.deli('filter_zraka', () => K.cyl([1.0, 0.56, -0.43], [1.0, 0.7, -0.43], 0.085, [0.1, 0.1, 0.11], Object.assign({ n: 6, capA: null, capB: [0.62, 0.63, 0.66] }, o)));
          for (const id of ['turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {});
          for (const sd of [-1, 1]) K.box(1.15, 0.5, sd * 0.56, 0.1, 0.3, 0.1, 0, [0.2, 0.2, 0.22], [0.5, 0.5, 0.53], true, o);
          K.box(0.92, 0.6, -0.2, 0.06, 0.1, 0.06, 0, [0.9, 0.82, 0.4], [0.12, 0.12, 0.13], true, o); }
        { const o = { inner: true, part: 'body' }, ST = [0.15, 0.15, 0.16], od = (d) => Object.assign({ dir: d }, o);
          K.rect(1.56, 0.37, 0, 1.3, 0.3, K.shade(P, 0.62), od('x'));
          K.box(1.6, 0.27, 0, 0.05, 0.41, 0.86, 0, [0.42, 0.44, 0.47], null, true, o);
          for (const y of [0.34, 0.42, 0.5, 0.58]) K.rect(1.6265, y, 0, 0.82, 0.016, [0.12, 0.12, 0.13], od('x'));
          for (const sd of [-1, 1]) {
            K.rect(1.586, 0.375, sd * 0.645, 0.07, 0.33, K.shade(P, 0.8), od('x'));
            K.rect(1.54, 0.365, sd * 0.675, 0.13, 0.33, K.shade(P, 0.55), od(fz(sd)));
            K.rect(1.57, 0.37, sd * 0.4, 0.14, 0.09, ST, od('y')); }
          K.rect(1.585, 0.225, 0, 1.3, 0.05, ST, od('x'));
          K.box(1.665, 0.27, 0, 0.05, 0.1, 1.24, 0, ST, null, true, o);
          K.rect(-1.6, 0.37, 0, 1.3, 0.28, K.shade(P, 0.62), od('-x'));
          K.box(-1.665, 0.27, 0, 0.05, 0.1, 1.24, 0, ST, null, true, o); }
        { const A = [0.8, 0.945, 0], E = [0.55, 0.855, 0], o = { part: 'body', noCrush: true };
          for (const sd of [1, -1]) { const B = [0.8, 0.945, sd * 0.26], C = [0.79, 0.905, sd * 0.68], D = [0.55, 0.855, sd * 0.68], f = (p) => K.face(sd > 0 ? p : p.slice().reverse(), K.lining, o);
            f([E, D, C]); f([E, C, B]); f([E, B, A]); } }
      },
    },
  });
})();
