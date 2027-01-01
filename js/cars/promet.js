/* Vehicles of the traffic (promet): 12 everyday cars as kit defs at the race cars' detail (invented; no real model). One generator, mk(s):
   the sections from a few proportions (length, width, height, wheelbase, belt, bonnet, screen, roof's end, deck), the details by flags. */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  const D = { L: 4.2, W: 1.8, H: 1.5, rw: 0.33, fo: 0, wb: 2.6, B: 0.98, cowl: 1.15, ws: 0.78, rr: 0.32, rc: 0.12, noseH: 0.74, hoodH: 0.93, tailH: 0.92,
    clr: 0.2, cabW: 0.9, hlH: 0.085, hlIn: 0.46, tlH: 0.12, spoiler: 1, tlWrap: 0.14, spokes: 5, grille: 'wide', handle: 0, d2: 0.9 };
  // each vehicle's stat bars (power, grip, weight, drift: as Core.statsOf gives them, the garage's display only) and its targets (0-100 s,
  // top speed km/h: as measured, tests/fleet.test.js; side grip and 100-0 the same for all), by its id
  const PER = {
    pmestni: [1, 3, 9, 8, 5.95, 6.5, 142, 162],
    pobli: [1, 3, 8, 8, 5.25, 6.25, 149, 169],
    pkompaktnix: [1, 3, 5, 8, 4.14, 5.14, 163, 183],
    pdruzinski: [1, 3, 3, 8, 4.95, 5.95, 152, 172],
    pkompaktni: [1, 3, 5, 8, 4.85, 5.85, 153, 173],
    pmalix: [1, 3, 7, 8, 4.91, 5.91, 152, 172],
    postri: [4, 3, 7, 8, 3.16, 4.16, 191, 211],
    pkupex: [1, 3, 5, 8, 4.44, 5.44, 158, 178],
    pterenec: [1, 3, 3, 8, 5.48, 6.48, 146, 166],
    pokrogli: [1, 3, 8, 8, 4.93, 5.93, 152, 172],
    pelektricni: [3, 3, 1, 8, 4.13, 5.13, 164, 184],
    plimuzina: [1, 3, 5, 8, 4.43, 5.43, 159, 179],
  };
  // each vehicle's panes (šipe, #2098 K136; the core's PANE, js/core.js: a big knock breaks one more pane, the one nearest to the blow): the
  // middle along the car (a fraction of its half length, measured on the built body, with the vehicle's own -x.js file) of its windscreen,
  // rear window, front door windows and rear side windows. Six panes a vehicle, one for each pane picture the renderer has (W, R, DL, DR,
  // QL, QR); the small fixed glass ahead of the front doors and a third side window have no picture of their own (they break with QL / QR:
  // docs/promet-avti.md, »Šipe«). The ELEKTRICNI's glass roof is one fixed pane of its own, the seventh (#2098 K220: S, the renderer's 'S';
  // its middle measured on the built body; h: above every blow, so it goes after the windows nearer to it)
  const SIPE = {
    pmestni: [0.35, -0.96, 0.1, -0.56], pobli: [0.28, -0.86, 0.11, -0.45], pkompaktnix: [0.27, -0.91, 0.12, -0.49], pdruzinski: [0.45, -0.95, 0.15, -0.5],
    pkompaktni: [0.35, -0.96, 0.12, -0.53], pmalix: [0.24, -0.91, 0.13, -0.49], postri: [0.11, -0.87, 0, -0.53], pkupex: [0.28, -0.72, 0.11, -0.36],
    pterenec: [0.43, -0.97, 0.11, -0.54], pokrogli: [0.29, -0.93, 0.11, -0.53], pelektricni: [0.41, -0.79, 0.16, -0.38], plimuzina: [0.29, -0.59, 0.15, -0.29],
  };
  const STREHA = { pelektricni: -0.21 };
  const sipeOf = (id) => { const q = SIPE[id]; return !q ? null : [{ id: 'W', g: 0, lx: q[0], lz: 0, k: 'W' }, { id: 'R', g: 1, lx: q[1], lz: 0, k: 'R' },
    { id: 'DL', g: 2, lx: q[2], lz: -1, k: 'DL' }, { id: 'DR', g: 3, lx: q[2], lz: 1, k: 'DR' }, { id: 'QL', g: 2, lx: q[3], lz: -1, k: 'QL' }, { id: 'QR', g: 3, lx: q[3], lz: 1, k: 'QR' }].concat(STREHA[id] != null ? [{ id: 'S', g: 1, lx: STREHA[id], lz: 0, k: 'S', h: 1.4 }] : []); };
  const rgb = (h) => [((h >> 16) & 255) / 255, ((h >> 8) & 255) / 255, (h & 255) / 255];
  const r3 = (v) => Math.round(v * 1000) / 1000;
  function mk(id, name, desc, o) {
    const s = Object.assign({}, D, o);
    const L = s.L, W = s.W, H = s.H, N = L / 2, T = -L / 2, fo = s.fo || (L - s.wb) * 0.57, a = r3(N - fo), b = r3(s.wb - a);
    const w = W / 2 - 0.02, wt = w - (s.cabW > 0.91 ? 0.27 : 0.33), ybM = s.clr + 0.07, ybE = s.clr + 0.1, tk = Math.max(0.06, s.rw + 0.03 - ybM);
    const xCowl = N - s.cowl, xScr = xCowl - s.ws, xRoofR = T + s.rr, sedan = s.rc > 0.15;
    const hd = s.hoodH, nh = s.noseH, hy = (f) => hd - (hd - nh) * f;
    // the sections, tail first
    const secs = [];
    secs.push([T, w - 0.08, ybE + 0.03, s.tailH - 0.1, w - 0.2, s.tailH, 0.02, 'b', tk]);
    if (sedan) {
      secs.push([T + 0.06, w - 0.03, ybE, s.tailH - 0.04, w - 0.16, s.tailH + 0.04, 0.03, 'b', tk]);
      secs.push([T + s.rc, w - 0.01, ybM + 0.01, s.B, w - 0.17, s.tailH + 0.07, 0.04, 'gr', tk]);
    } else {
      secs.push([T + Math.max(0.06, s.rc / 2), w - 0.03, ybE - 0.01, s.tailH - 0.02, w - 0.2, s.tailH + 0.08, 0.03, 'gr', tk]);
    }
    secs.push([xRoofR, w - 0.01, ybM, s.B - 0.02, wt, H - 0.1, 0.04, 'r', tk]);
    const xm1 = xRoofR + (xScr - xRoofR) * 0.45;
    secs.push([xm1, w, ybM, s.B, wt, H - 0.05, 0.05, 'r', tk]);
    secs.push([xScr, w, ybM, s.B - 0.02, wt + 0.02, H - 0.07, 0.05, 'gf', tk]);
    secs.push([xCowl, w + 0.01, ybM + 0.01, s.B - 0.08, w - 0.14, hd + 0.03, 0.05, 'b', tk]);
    secs.push([N - 0.4, w, ybM, hy(0.3) - 0.04, w - 0.14, hy(0.3), 0.05, 'b', tk]);
    secs.push([N - 0.15, w - 0.04, ybM - 0.02, hy(0.55) - 0.04, w - 0.19, hy(0.55), 0.04, 'b', tk - 0.01]);
    secs.push([N - 0.05, w - 0.09, ybE - 0.03, hy(0.78) - 0.04, w - 0.25, hy(0.78), 0.03, 'b', tk - 0.02]);
    secs.push([N, w - 0.16, ybE - 0.02, nh - 0.04, w - 0.33, nh, 0.02, 'b', tk - 0.03]);
    for (const r of secs) for (let i = 0; i < 7; i++) r[i] = r3(r[i]);
    // where things are
    const x0 = r3(Math.min(xCowl - 0.08, a - 0.42)), xB = r3(x0 - (s.door1 || 1.04)), xRD = r3(Math.max(xB - s.d2, -b + 0.14)), xRDt = r3(xRD + 0.17);
    const hlW = Math.min(0.42, (w - 0.2) - s.hlIn * w), hlZ = r3((w - 0.2 + s.hlIn * w) / 2 * (hlW < 0.42 ? 1 : 1)), hlY = r3(nh - 0.05 - s.hlH / 2);
    const tlZ = r3(w - 0.2 - 0.15), tlY = r3(s.tailH - 0.05 - s.tlH / 2);
    const bumpY = r3(ybE + 0.42 * (nh - 0.04 - ybE));
    const yHatch = sedan ? s.tailH + 0.02 : (s.tailH + H) / 2;
    const def = {
      id, name, cat: 'mali', traffic: true, drive: 'FF', desc,
      ...(SIPE[id] ? { sipe: sipeOf(id) } : {}),
      phys: { mass: s.mass || 1300, a, b, kI: 1.15, kw: s.kw || 90, redline: s.snd === 'diesel' ? 4800 : 6300, idle: 800, gears: [3.4, 2.0, 1.4, 1.05, 0.85, 0.72], final: 3.9,
        rw: s.rw, cDrag: s.cd || 0.33, len: L, wid: W, steerMax: 0.62 },
      arc: { amax: 1.58, kv: 2.0, rmin: 4.4 },
      csp: { bx: 0.1, coast: -0.07, thr: -0.01, liftP: 0, pwr: 0.03, out: 1, turn: 1, w: 1 },
      stats: PER[id] ? { power: PER[id][0], grip: PER[id][1], weight: PER[id][2], drift: PER[id][3] } : { power: 3, grip: 4, weight: 5, drift: 3 },
      ...(PER[id] ? { expect: { t100: [PER[id][4], PER[id][5]], vmax: [PER[id][6], PER[id][7]], latG: [2.0, 2.15], d100: [23, 25.5] } } : {}),
      partNames: { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamp', tailR: 'right tail lamp', wiperFront: 'windscreen wiper',
        ...(s.own ? { plate: 'number plate' } : {}), ...(s.own && !(s.rc > 0.15) ? { wiperRear: 'rear wiper' } : {}) },
      price: 25000, pk: 'ta1', field: [id],
      snd: { kind: s.snd || 'i4', hz: 0.9, loud: 0.8 },
      parts: { set: 'car', ht: H, y0: s.clr, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],   // (as KOLIBRI's: the fenders dent, never come off)
        extra: {
          headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 1.0, lz: r3(-hlZ / (W / 2)), y: hlY },
          headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 1.0, lz: r3(hlZ / (W / 2)), y: hlY },
          tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.08, lx: -1.0, lz: r3(-tlZ / (W / 2)), y: tlY },
          tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.08, lx: -1.0, lz: r3(tlZ / (W / 2)), y: tlY },
          wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: r3((xCowl - 0.03) / N), lz: -0.09, y: r3(hd + 0.02) },
          // (s.own, off by default: the rear number plate and the hatch's wiper parts of their own, mounted on the tailgate, as on KOLIBRI)
          ...(s.own ? { plate: { z: 1, th: 0.4, m: 1, r: 0.17, h: 0.02, lx: -0.98, lz: 0, f: 0.41, on: sedan ? 'bumperR' : 'trunk' } } : {}),
          ...(s.own && !sedan ? { wiperRear: (() => { const g0x = T + Math.max(0.06, s.rc / 2), g0y = s.tailH + 0.08, f = 0.335;
            return { z: 1, th: 0.45, m: 0.5, r: 0.2, h: 0.03, lx: r3((g0x + (xRoofR - g0x) * f) / N), lz: r3(-0.18 / w), y: r3(g0y + (H - 0.1 - g0y) * f + 0.015), f: 0.66, on: 'trunk' }; })() } : {}),
        },
        // (s.ph, off by default: a part's own thickness h, metres, for a piece that lies taller than the std h (a boot lid with its wing or its spare wheel))
        over: { trunk: { lx: r3(sedan ? (T + s.rc * 0.5) / N : -0.95), y: r3(yHatch), ...(s.ph && s.ph.trunk ? { h: s.ph.trunk } : {}) }, hood: { lx: r3((N + xCowl) / 2 / N), y: r3(hd - 0.06) },
          doorL: { lx: r3((x0 + xB) / 2 / N), ...(s.ph && s.ph.door ? { h: s.ph.door } : {}) }, doorR: { lx: r3((x0 + xB) / 2 / N), ...(s.ph && s.ph.door ? { h: s.ph.door } : {}) }, mirrorL: { lx: r3((xCowl - 0.12) / N) }, mirrorR: { lx: r3((xCowl - 0.12) / N) },
          bumperF: { lx: 0.97, y: r3(ybE + 0.1) }, bumperR: { lx: -0.98, y: r3(ybE + 0.08) } } },
      look: {
        // (s.hi, s.budgetHi, s.segHi, off by default: Nastavitve · Detajli avtov: Visoki builds the row's x again with K.hi, its own budget, the tyres' segments)
        ...(s.hi ? { hi: true } : {}), ...(s.budgetHi ? { budgetHi: s.budgetHi } : {}),
        body: { len: L, wid: W, roofY: H, door: [x0, xB], lamps: [[r3(N + 0.007), hlY, hlZ], [r3(T - 0.007), tlY, tlZ]], bumpY: [bumpY, r3(ybE + 0.4 * (s.tailH - 0.1 - ybE))],
          secs, eye: { x: r3(xB + 0.35), y: r3(s.B + 0.16) },
          // the roof's footprint (as the kit's own: from the rear glass to the windscreen + 25 cm, s.crX1 where the windscreen is steep) but as wide as the body under it less 8 cm:
          // the roof is narrower than the shoulders, and its field (a crushed roof) takes the belt's points along a few mm
          crush: { x0: r3((secs.find(q => q[7] === 'gr') || secs.find(q => q[7] === 'r'))[0]), x1: r3(secs.find(q => q[7] === 'gf')[0] + (s.crX1 || 0.25)), z: r3(w - 0.08) } },
        wheels: { style: 'std', spokes: s.spokes, w: r3(0.62 * s.rw), rim: s.rim ? rgb(s.rim) : [0.74, 0.76, 0.79], cap: [0.5, 0.52, 0.55], gap: 0.04, ...(s.segHi ? { segHi: s.segHi } : {}), ...(s.wface ? { face: s.wface } : {}) },
        // (s.hi: the Visoki build (look.hi), its own budget over the big vehicles' 2400 / 1200 when an object; s.wface: the rims' own face(h), else the std spokes)
        ...(s.hi ? { hi: true, budgetHi: typeof s.hi === 'object' ? s.hi : {} } : {}),
        // the fenders and the quarters dropped (parts.drop): the std regions they had, as the body's, so that the bonnet and the boot lid
        // keep only their own panels (as KOLIBRI's: the fenders as the body, never off)
        regions: (std) => {
          const f = (n) => std.find((r) => r.part === n), d = f('doorR'), m = f('mirrorR'), bF = f('bumperF'), bR = f('bumperR');
          if (!d || !m || !bF || !bR) return std;
          const i = std.indexOf(d) + 1, B = [];
          for (const sd of 'LR') B.push({ part: 'body', x: [d.x[1], bF.x[0]], bands: ['tuck', 'side', 'window'], y: [-1, m.y[0] + 0.31], side: sd },
            { part: 'body', x: [bR.x[1], d.x[0]], bands: ['tuck', 'side', 'window'], y: [-1, d.y[1]], side: sd });
          return std.slice(0, i).concat(B, std.slice(i));
        },
        build(K) {
          const P = K.paint, BL = K.black, G = K.GLASS, CH = K.chrome, DK = [0.09, 0.09, 0.1];
          const ROOF = s.roof ? K.rgb(s.roof) : P, CLAD = [0.13, 0.135, 0.14], LINE = K.shade(P, 0.42);
          const XA = K.arches[1].x + K.arches[1].half, XB = K.arches[0].x - K.arches[0].half;
          // the garage's parts (def.mounts above): E(id, stock, around) is K.deli round a stock piece on a row with deli (its option in its
          // place when fitted), else the stock piece alone; fit[id]: the option drawn (a row's own file draws its piece only if (!fit[id]));
          // s.deliOwn [ids]: the row's own file calls K.deli for these itself
          const fit = K.deliOn = {}, E = (id, f, ar) => { if (s.deli && !(s.deliOwn || []).includes(id)) return (fit[id] = K.deli(id, f, ar)); f(); if (ar) ar(0); return 0; };
          const EP = (part, id, f, ar) => s.deli && (K.fitted || {})[id] ? K.part(part, () => E(id, f, ar)) : E(id, f, ar);   // (a fitted part's pieces in the part that breaks off with them; the stock pieces as ever)
          const Lf = K.loft(K.secs(secs), (k, e, kind, at) => {
            if (e === 0 || e === 8) return s.clad || at.arch ? CLAD : (at.x > XA && at.x < XB ? K.shade(P, 0.7) : K.shade(P, 0.55));
            if (kind === 'r' && e >= 3 && e <= 5) return ROOF;
            if (kind === 'gf' && e >= 2 && e <= 6) return G;
            if (kind === 'r' && (e === 2 || e === 6)) return G;
            if (kind === 'gr' && e >= 3 && e <= 5) return G;
            if (kind === 'gr' && (e === 2 || e === 6)) return s.pillars ? ROOF : P;
            return P;
          }, { caps: { front: { col: P }, rear: { col: P } }, glassBend: [8, 10] });
          const DC = Lf.decal, lineV = (x, y0, y1, host) => DC.side([[x - 0.006, y0], [x + 0.006, y0], [x + 0.006, y1], [x - 0.006, y1]], LINE, null, 0.008, host ? { host } : undefined);
          // the pillars: B black (behind the front door), the C (the rear door's end) in the roof's colour or the paint, a quarter window behind it
          DC.band([[xB - 0.1, 0], [xB, 0], [xB, 1], [xB - 0.1, 1]], BL, null, 0.01);
          const PIL = s.pillars ? ROOF : P;
          // (the rear door's window leans forward at its top, as on the real ones; the quarter window's ones have a narrow C and a D at the tail)
          if (s.twoDoor) DC.band([[xRoofR - 0.3, 0], [xRoofR + 0.3, 0], [xRoofR + 0.48, 1], [xRoofR - 0.3, 1]], PIL, null, 0.01);
          else if (s.quarter) { DC.band([[xRD - 0.06, 0], [xRD + 0.03, 0], [xRDt + 0.03, 1], [xRDt - 0.06, 1]], PIL, null, 0.01);
            DC.band([[xRoofR - 0.3, 0], [xRoofR - 0.02, 0], [xRoofR + 0.1, 1], [xRoofR - 0.3, 1]], PIL, null, 0.01); }
          else DC.band([[xRoofR - 0.3, 0], [xRD + 0.03, 0], [xRDt + 0.03, 1], [xRoofR - 0.3, 1]], PIL, null, 0.01);
          // the character line along the flank (a slim shadow under the shoulder)
          DC.side([[T + 0.25, s.B - 0.17], [N - 0.35, s.B - 0.15], [N - 0.35, s.B - 0.14], [T + 0.25, s.B - 0.16]], K.shade(P, 0.78), null, 0.006);
          // the window frames: a black line along the belt (chrome on the trimmed ones)
          DC.side([[xRoofR + 0.08, s.B - 0.035], [xCowl - 0.1, s.B - 0.035], [xCowl - 0.1, s.B - 0.015], [xRoofR + 0.08, s.B - 0.015]], s.chromeLine ? CH : DK, null, 0.006);
          // the shut lines: the front door's ends, the rear door's end; the rocker's line
          const ys = s.clr + 0.16, yt = s.B - 0.05;
          lineV(x0, ys + 0.12, yt); lineV(xB, ys, yt); if (!s.twoDoor) lineV(xRD, ys + 0.1, yt);
          const xEnd = s.twoDoor ? xB : xRD;
          DC.side([[x0, ys], [xEnd, ys], [xEnd, ys + 0.012], [x0, ys + 0.012]], LINE, null, 0.008);
          if (s.slide) DC.side([[xRD - 0.02, s.B - 0.07], [xRoofR + 0.25, s.B - 0.07], [xRoofR + 0.25, s.B - 0.05], [xRD - 0.02, s.B - 0.05]], DK, null, 0.006);
          // the cladding: black along the sills and round the arches (the crossovers), else a slim dark skirt
          if (s.clad) {
            DC.side([[XA + 0.03, ybM], [XB - 0.03, ybM], [XB - 0.03, s.clr + s.cladH], [XA + 0.03, s.clr + s.cladH]], CLAD, null, 0.008);
            for (const A of K.arches) for (const sd of [-1, 1]) K.flare(A.x, s.rw + 0.04, s.rw + 0.1, sd * (w - 0.05), sd * (w + 0.025), CLAD);
          } else DC.side([[XA + 0.03, ybM], [XB - 0.03, ybM], [XB - 0.03, ybM + 0.06], [XA + 0.03, ybM + 0.06]], K.shade(P, 0.6), null, 0.006);
          // the handles, the side repeaters
          for (const sd of [-1, 1]) {
            const dz = sd < 0 ? '-z' : 'z', hc = s.handle ? CH : K.shade(P, 0.82);
            if (!s.twoDoor) K.rect(xRD + 0.22, s.B - 0.1, sd * (w + 0.008), 0.16, 0.03, hc, { dir: dz, host: 'body' });
          }
          E('vrata', () => { for (const sd of [-1, 1]) K.rect(xB + 0.24, s.B - 0.1, sd * (w + 0.008), 0.16, 0.03, s.handle ? CH : K.shade(P, 0.82), { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' }); });
          E('zmigavci', () => { for (const sd of [-1, 1]) K.rect(r3(a - 0.32), r3(2 * s.rw + 0.06), sd * (w + 0.012), 0.06, 0.022, K.rgb(0xff9a1e), { dir: sd < 0 ? '-z' : 'z', host: 'body' }); });
          // the roof rails
          if (s.rails) { const RC = K.rgb(s.rails); for (const sd of [-1, 1]) { const z = sd * (wt - 0.07);
            K.bar([xRoofR + 0.08, H - 0.06, z], [xScr - 0.1, H - 0.03, z], 0.018, RC, { n: 5 });
            for (const x of [xRoofR + 0.1, xScr - 0.12]) K.box(x, H - 0.09, z, 0.08, 0.06, 0.03, 0, RC); } }
          // the nose: the head lamps on its corners in black surrounds, the grille between them (by its kind)
          const xN = N + 0.006;
          for (const sd of [-1, 1]) { const hp = sd < 0 ? 'headL' : 'headR';
            if (s.round) K.rect(N + 0.003, hlY, sd * hlZ, s.hlH * 2 + 0.05, s.hlH * 2 + 0.05, BL, { part: hp });
            else K.rect(N + 0.003, hlY, sd * hlZ, hlW + 0.04, s.hlH + 0.03, BL, { part: hp });
          }
          E('zarometi', () => { for (const sd of [-1, 1]) { const hp = sd < 0 ? 'headL' : 'headR';
            if (s.round) K.headLamp(xN, hlY, sd * hlZ, s.hlH, { ring: CH, host: hp });
            else K.headLamp(xN, hlY, sd * hlZ, 0.05, { shape: 'rect', w: hlW, h: s.hlH, ring: null, host: hp }); } });
          const gw = 2 * (hlZ - hlW / 2) - 0.06;
          EP('body', 'maska', () => {
          if (s.grille === 'wide') K.grille(N + 0.004, hlY, 0, gw, Math.max(0.06, s.hlH * 0.8), { slats: 2, frame: CH, frameH: 0.008 });
          else if (s.grille === 'slot') K.rect(N + 0.004, hlY + 0.01, 0, gw, 0.03, BL);
          else if (s.grille === 'big') K.grille(N + 0.004, hlY - 0.06, 0, gw + 0.1, 0.2, { slats: 4, frame: CH, frameH: 0.01, box: true });
          else K.rect(N + 0.004, hlY, 0, gw, 0.012, K.lampHead);   // (the light bar of the electric one)
          });
          // the front bumper: the lower intake, the plate, fog lamps, a skid plate
          K.part('bumperF', () => {
            const yI = ybE + 0.08;
            const ik = s.intake || 'wide';
            if (ik === 'big') K.grille(N + 0.002, yI + 0.01, 0, w * 1.5, 0.17, { slats: 3, frame: BL, frameH: 0.012 });
            else if (ik === 'small') K.grille(N + 0.002, yI - 0.01, 0, w * 0.55, 0.06, { slats: 1 });
            else if (ik === 'side') { K.grille(N + 0.002, yI - 0.01, 0, w * 0.7, 0.07, { slats: 1 });
              for (const sd of [-1, 1]) K.grille(N + 0.001, yI + 0.02, sd * (w - 0.22), 0.26, 0.13, { slats: 2, frame: BL, frameH: 0.01 }); }
            else if (ik === 'bar') { K.box(N - 0.05, yI + 0.02, 0, 0.12, 0.1, w * 1.7, 0, CLAD); K.grille(N + 0.002, yI + 0.02, 0, w * 0.9, 0.06, { slats: 1 }); }
            else K.grille(N + 0.002, yI, 0, w * 1.15, 0.1, { slats: 2 });
            K.rect(N + 0.004, yI + 0.12, 0, 0.5, 0.11, K.rgb(0xeef0f2));
            K.rect(N + 0.005, yI + 0.12, 0, 0.47, 0.085, K.rgb(0xf8f9fa));
            if (s.fog) for (const sd of [-1, 1]) { K.rect(N - 0.002, yI + 0.01, sd * (w - 0.3), 0.12, 0.07, BL); K.rect(N + 0.003, yI + 0.01, sd * (w - 0.3), 0.08, 0.04, K.rgb(0xe8eef2)); }
          }, { hinge: [[N - 0.05, ybE + 0.1, -w + 0.2], [N - 0.05, ybE + 0.1, w - 0.2]] });
          // the tail: the lamps on its corners (each its own part), a piece of each round the corner, the strip between them
          for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
            K.rect(T - 0.004, tlY, sd * tlZ, 0.38, s.tlH + 0.035, BL, { dir: '-x', part: tp });
            K.rect(T + 0.06 + s.tlWrap / 2, tlY, sd * (w - 0.025), s.tlWrap, s.tlH, K.rgb(0xb8221c), { dir: sd < 0 ? '-z' : 'z', host: tp });
          }
          E('zadnje_luci', () => { for (const sd of [-1, 1]) K.tailLamp(s.tlFlat ? T + 0.004 : T - 0.008, tlY, sd * tlZ, 0.34, s.tlH, { host: sd < 0 ? 'tailL' : 'tailR', d: s.tlFlat ? 0.014 : 0.03 }); });   // (s.tlFlat: flush with the bumper, its insides at T - 0.012)
          if (s.tlBar) K.tailLamp(T - 0.008, tlY, 0, 2 * (tlZ - 0.17) - 0.02, 0.035, {});
          K.rect(T - 0.006, r3((ybE + s.tailH) / 2), 0, 0.5, 0.11, K.rgb(0xf8f9fa), { dir: '-x', part: s.own ? 'plate' : sedan ? 'bumperR' : 'trunk' });
          // the rear bumper: dark valance, the reflectors, the pipe
          K.part('bumperR', () => {
            for (const sd of [-1, 1]) K.rect(T - 0.004, ybE + 0.08, sd * (w - 0.2), 0.12, 0.025, K.rgb(0x9a1a16), { dir: '-x' });
          }, { hinge: [[T + 0.05, ybE + 0.1, -w + 0.2], [T + 0.05, ybE + 0.1, w - 0.2]] });
          // (the bumpers' feet: the front's skid plate or cladding, the rear's valance; the pipe. Each the garage's stock piece: aero, auspuh)
          E('aero', () => {
            if (s.skid || s.clad) K.box(N - 0.06, ybE - 0.04, 0, 0.12, 0.06, w * 1.6, 0, s.skid ? K.rgb(0xb9bec4) : CLAD, undefined, undefined, { part: 'bumperF' });
            K.box(T + 0.05, ybE - 0.04, 0, 0.12, 0.09, w * 1.6, 0, s.clad ? CLAD : DK, undefined, undefined, { part: 'bumperR' }); });
          if (s.snd !== 'ev') E('auspuh', () => K.exhaust(T - 0.01, ybE - 0.02, -(w - 0.35), 0.03, 0.12, { dir: -1, part: 'bumperR' }));
          // the hatch's wiper, the spoiler over the glass
          if (!sedan) { const g0 = [T + Math.max(0.06, s.rc / 2), s.tailH + 0.08], g1 = [xRoofR, H - 0.1], at = (f) => [g0[0] + (g1[0] - g0[0]) * f, g0[1] + (g1[1] - g0[1]) * f + 0.015];
            const p0 = at(0.12), p1 = at(0.55);   // (with the garage's slats over the glass the wiper parked along its foot)
            EP('trunk', 'zaluzije', () => {}, (n) => K.bar([p0[0], p0[1], 0], n ? [p0[0] - 0.004, p0[1] - 0.02, -0.34] : [p1[0], p1[1], -0.36], 0.01, BL, { n: 4, part: s.own ? 'wiperRear' : 'trunk' })); }
          else EP('trunk', 'zaluzije', () => {});
          EP('trunk', 'krilo', () => {
          if (s.spoiler && !sedan) K.wingPlank(xRoofR + 0.06, H - 0.08, xRoofR - 0.2, H - 0.13, 0.03, -(wt - 0.04), wt - 0.04, s.roof ? ROOF : P, { part: 'trunk' });
          if (s.wing) { for (const sd of [-1, 1]) K.endplate([[T + 0.12, s.tailH + 0.03], [T + 0.3, s.tailH + 0.03], [T + 0.2, s.tailH + 0.15], [T + 0.08, s.tailH + 0.15]], sd * (w - 0.18), 0.02, BL, { part: 'trunk' });
            K.wingPlank(T + 0.24, s.tailH + 0.15, T + 0.03, s.tailH + 0.17, 0.03, -(w - 0.12), w - 0.12, BL, { part: 'trunk' }); }
          });
          if (s.spare) { const yS = r3((ybE + s.tailH) / 2 + 0.08); K.tyre(T - 0.13, yS, 0, { axis: 'x', face: -1, r: s.rw * 0.95, part: 'trunk' }); }
          if (s.rack) { const RC = K.rgb(s.rack); for (const x of [xRoofR + 0.15, xScr - 0.15]) K.bar([x, H + 0.04, -(wt - 0.05)], [x, H + 0.04, wt - 0.05], 0.016, RC, { n: 4 });
            for (const sd of [-1, 1]) K.bar([xRoofR + 0.1, H + 0.05, sd * (wt - 0.05)], [xScr - 0.1, H + 0.05, sd * (wt - 0.05)], 0.018, RC, { n: 4 }); }
          // the mirrors, the wipers
          E('ogledala', () => { for (const sd of [-1, 1]) K.mirror(r3(xCowl - 0.14), r3(s.B + 0.03), sd * (w + 0.06), { col: s.mirror ? K.rgb(s.mirror) : (s.pillars ? ROOF : P) }); });
          for (const z of [-0.36, 0.2]) K.bar([xCowl - 0.02, hd + 0.02, z - 0.26], [xCowl - 0.07, hd + 0.05, z + 0.26], 0.01, BL, { n: 4, part: 'wiperFront' });
          K.hinge('hood', [xCowl + 0.02, hd - 0.01, -0.6], [xCowl + 0.02, hd - 0.01, 0.6]);
          if (sedan) K.hinge('trunk', [T + s.rc - 0.02, s.tailH + 0.05, -0.6], [T + s.rc - 0.02, s.tailH + 0.05, 0.6]);
          else K.hinge('trunk', [xRoofR, H - 0.1, -0.6], [xRoofR, H - 0.1, 0.6]);
          K.hinge('doorL', [x0, 0.4, -w], [x0, s.B - 0.1, -w]); K.hinge('doorR', [x0, 0.4, w], [x0, s.B - 0.1, w]);
          // (the garage's parts with no stock piece in the shared shape: each in its place when fitted; a row's own aerial and fuel flap in its own file)
          if (s.deli) { K.part('hood', () => E('hauba', () => {})); K.part('trunk', () => E('prtljaznik', () => {}));
            K.part('body', () => { for (const id of ['streha', 'stresna_zajemalka', 'antena', 'zamasek']) E(id, () => {}); });
            for (const id of ['crte', 'nalepke', 'soncni_pas', 'celjusti', 'relijske_luci', 'vlecne_kljuke', 'lovilci_blata', 'akumulator', 'filter_zraka', 'turbo', 'cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) E(id, () => {}); }
          // inside: the seats, the dashboard, the transverse engine in the bay
          const SC = s.seatCol ? K.rgb(s.seatCol) : undefined;   // (s.seatCol: the seats' colour, else the kit's)
          // the car's underside (seen on its roof: a strip from the tail to the nose between the wheels, a wide plate between the axles) and
          // the wall between the engine bay and the cabin (seen without the bonnet): flat faces of the inner block, drawn once a part is off
          const IN = { inner: true, part: 'body' }, yF = s.clr + 0.09, UN = [0.11, 0.11, 0.115], zN = r3(K.hw - K.wheels.w / 2 - 0.055), zW = r3(w * 0.93 - 0.03);
          const under = (xa, xb, z, y) => K.face([[xa, y, -z], [xb, y, -z], [xb, y, z], [xa, y, z]], UN, IN);
          under(T + 0.1, N - 0.1, zN, yF); under(XA + 0.01, XB - 0.01, zW, yF - 0.008);
          // (the wall: at the cowl, never into the engine; between the wheel tubs, wider over them; its cabin side the part between the tubs)
          const xW = r3(Math.min(xCowl - 0.03, a + (s.snd === 'ev' ? -0.2 : 0.09))), yW = hd - 0.05, yT = K.arches[0].y + K.arches[0].r + 0.01, zT = w - 0.17;
          K.face([[xW, yF, zN], [xW, yF, -zN], [xW, yT, -zN], [xW, yW, -zT], [xW, yW, zT], [xW, yT, zN]], K.shade(P, 0.45), IN);
          K.face([[xW, yF, -zN], [xW, yF, zN], [xW, yW, zN], [xW, yW, -zN]], DK, IN);
          if (!s.ownCabin) {   // (ownCabin 1: the row's own file draws the cabin; off for every other row)
            // (the seats as K.seat's, their cushions down to the floor; the dashboard without its front and its bottom: the wall is before it)
            const seat = (x, y, z, sw, back) => { const x1 = x - 0.2, y1 = y - 0.02, x2 = x1 - Math.sin(0.22) * back, y2 = y1 + Math.cos(0.22) * back, h = sw / 2, c = SC || [0.21, 0.2, 0.19];
              K.box(x, yF + 0.005, z, 0.5, y - yF - 0.005, sw, 0, c, null, true, IN);
              K.plate([[x1, y1, z - h], [x2, y2, z - h + 0.03], [x2, y2, z + h - 0.03], [x1, y1, z + h]], 0.1, c, IN); };
            for (const sd of [-1, 1]) seat(xB + 0.32, s.clr + 0.3, sd * 0.37, 0.5, 0.7);
            seat(xB - 0.5, s.clr + 0.27, 0, 1.25, 0.6);
            const d0 = xCowl - 0.4, d1 = Math.min(xW, xCowl - 0.1), e0 = s.clr + 0.42, e1 = s.clr + 0.66;
            K.rect(d0, (e0 + e1) / 2, 0, 1.5, 0.24, DK, { dir: '-x', ...IN }); K.face([[d0, e1, 0.75], [d1, e1, 0.75], [d1, e1, -0.75], [d0, e1, -0.75]], DK, IN);
            for (const sd of [-1, 1]) K.rect((d0 + d1) / 2, (e0 + e1) / 2, sd * 0.75, d1 - d0, 0.24, DK, { dir: sd < 0 ? '-z' : 'z', ...IN }); }
          K.engine(a + 0.35, s.clr + 0.18, 0, { l: 0.5, w: 0.62, h: 0.46 });
          // s.x (a vehicle's own details, in its row of C): called last with the places above
          if (s.x) s.x(K, { s, N, T, H, w, wt, hd, rw: s.rw, B: s.B, tailH: s.tailH, hlH: s.hlH, LINE, nh, ybE, ybM, hlY, hlZ, hlW, tlY, tlZ, xCowl, xScr, xRoofR, x0, xB, xRD, XA, XB, a, b, P, ROOF, CH, BL, DK, CLAD, Lf, DC, fit });
        },
      },
    };
    // the garage's parts (docs/deli.md; a row with deli: 1, or deli: (m, v) => { ... } to change the places for its own shape): where each
    // element goes, from the row's measures (KOLIBRI's 38 as the model). Without it the vehicle has no mounts and is drawn as ever.
    if (s.deli) {
      const g0x = r3(T + (sedan ? s.rc : Math.max(0.06, s.rc / 2))), yI = ybE + 0.08, gw = r3(2 * (hlZ - hlW / 2) - 0.06), big = s.grille === 'big';
      const sx0 = r3(-b + s.rw + 0.135), sx1 = r3(a - s.rw - 0.135), zN = s.W / 2 - 0.62 * s.rw - 0.065, zB = r3(Math.min(zN - 0.145, 0.47)), yF = s.clr + 0.09, xW = r3(Math.min(xCowl - 0.03, a + (s.snd === 'ev' ? -0.2 : 0.09))), xM = r3(xCowl - 0.14), yM = r3(s.B + 0.03);
      const xWf0 = Math.min(x0, xCowl - 0.07 * s.ws) - 0.03, xWf = r3(xScr < xWf0 - 0.1 ? xScr - 0.02 : xWf0);
          const m = def.mounts = {
        krilo: { x: r3(sedan ? T + 0.05 : xRoofR), w: r3(sedan ? w - 0.2 : wt - 0.04), part: 'trunk' },
        zarometi: { x: N, y0: hlY, lean: 0, zc: hlZ, yc: hlY, s: r3(hlW / 0.36), hosts: ['headL', 'headR'],
          ...(s.round ? {} : { shape: [[-hlW / 2, -s.hlH / 2], [hlW / 2, -s.hlH / 2], [hlW / 2, s.hlH / 2], [-hlW / 2, s.hlH / 2]].map((q) => q.map(r3)) }) },
        platisca: {},
        aero: { xf: N, xr: T, w: r3(w - 0.16), yf: r3(ybE - 0.02), yr: r3(ybE + 0.03), sill: [sx0, sx1], ws: w, ys: ybM, archIn: 0.008, partF: 'bumperF', partR: 'bumperR',
          ...(s.skid || s.clad ? { lipF: [N - 0.06, r3(ybE - 0.04), 0.12, 0.06, r3(w * 1.6)] } : {}), lipR: [T + 0.05, r3(ybE - 0.04), 0.12, 0.09, r3(w * 1.6)],
          ...(s.snd !== 'ev' ? { exh: [r3(-(w - 0.35)), 0.03] } : {}) },
        hauba: { x0: r3(xCowl + 0.03), x1: r3(N - 0.16), w: r3(w - 0.2), bulge: r3(Math.min(0.7, s.cowl - 0.3)), ...(s.cowl < 0.9 ? { slen: r3(s.cowl - 0.36) } : {}), rel: true },   // (slen: a short bonnet's scoops end before the cowl)
        maska: { x: N + 0.004, y0: hlY, lean: 0, yc: r3(big ? hlY - 0.06 : hlY), w: big ? r3(gw + 0.1) : gw, h: r3(big ? 0.2 : Math.max(0.06, s.hlH * 0.8)) },
        zmigavci: { front: { x: N + 0.004, y: r3(ybE + 0.1), z: r3(w - 0.3), w: 0.12, h: 0.035, part: 'bumperF' }, side: { x: r3(a - 0.32), y: r3(2 * s.rw + 0.06), z: r3(w + 0.004), host: 'body' },
          rear: { x: T - 0.004, y: r3(ybE + 0.14), z: r3(w - 0.3), part: 'bumperR' }, mirror: { x: r3(xM + 0.05), y: r3(yM - 0.028), z: r3(w + 0.06), w: 0.11, parts: ['mirrorL', 'mirrorR'] } },
        relijske_luci: { bumper: [r3(N - 0.008), r3(ybE + 0.08), 0.36], nose: [r3(N - 0.012), hlY], intake: [N + 0.003, r3(yI), r3(w * 1.1), 0.1], roof: [r3(xScr - 0.06), r3(wt - 0.1)],
          pod: [r3(N - 0.012), r3(hlY - 0.1), r3(hlY + 0.12), r3(2 * (w - 0.33))], part: 'bumperF' },
        zadnje_luci: { x: r3(T + 0.012), zc: tlZ, yc: tlY, w: 0.34, h: s.tlH, hosts: ['tailL', 'tailR'], bar: { x: T - 0.006, y: tlY, w: r3(tlZ - 0.19), part: 'trunk' } },
        ...(s.snd !== 'ev' ? { auspuh: { x: T - 0.01, y: r3(ybE - 0.02), z: r3(-(w - 0.35)), r: 0.03, len: 0.12, part: 'bumperR', drum: r3(yF - 0.055), pipe: r3(yF - 0.055) } } : {}),
        prtljaznik: { x: [r3(T + 0.01), g0x], ...(sedan ? {} : { glass: xRoofR }), w: r3(w - 0.22), part: 'trunk' },
        vlecne_kljuke: { f: [N + 0.004, r3(ybE + 0.08), r3(w - 0.25)], r: [T - 0.004, r3(ybE + 0.13), r3(w - 0.45)] },
        lovilci_blata: { x: [r3(a - s.rw - 0.08), r3(Math.max(-b - s.rw - 0.08, T + 0.04))], z: [r3(w - 0.2), w], y: [r3(s.rw + 0.02), r3(Math.max(0.075, s.clr - 0.12))], sill: [r3(sx0 + 0.04), r3(sx1 - 0.04), r3(ybM + 0.01), r3(w - 0.015)], part: 'body' },
        streha: { x0: r3(xRoofR + 0.12), x1: xScr, xf: r3(xScr - 0.04), xr: r3(xB - 0.5), part: 'body' },
        stresna_zajemalka: { x: r3(xScr - 0.18), z: 0, part: 'body' },
        antena: { x: r3(xRoofR + 0.3), z: r3(wt - 0.15), fin: [r3(xRoofR + 0.2), 0], front: [r3(xScr - 0.14), r3(wt - 0.07)], part: 'body' },
        zaluzije: { x0: r3(g0x + (xRoofR - g0x) * 0.05 / (H - 0.18 - s.tailH)), y0: r3(s.tailH + 0.13), x1: xRoofR, y1: r3(H - 0.1), w: r3(wt - 0.06), part: 'trunk' },
        ogledala: { x: xM, y: yM, z: r3(w + 0.06), w: 0.1, h: 0.085, d: 0.13, fwd: 0.08, up: 0.02 },
        vrata: { x: [xB, x0], y: [r3(ybM + 0.1), r3(s.B - 0.04)], handle: [r3(xB + 0.24), r3(s.B - 0.1), r3(w + 0.008), 0.16, 0.03],
          win: [[r3(xB + 0.03), 0.07], [xWf, 0.07], [r3(Math.min(xCowl - 0.9 * s.ws - 0.03, xWf)), 0.9], [r3(xB + 0.03), 0.9]], netIn: 0.002 },   // (a long screen pillar's door: the pane that goes down behind the fixed quarter light under the pillar, the net and the light glass in its place)
        zavore: { s: 1 }, matice: { k: s.spokes === 4 ? 4 : 5, r: 0.2 },
        barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
        crte: { z: [r3(w * 0.36), r3(w * 0.62)], fit: true }, nalepke: { side: [[r3(xB + 0.1), r3(x0 - 0.1)]], y: [r3(ybM + 0.2), r3(s.B - 0.16)], hood: { x: [r3(xCowl + 0.1), r3(N - 0.42)], z: [0.06, r3(w - 0.32)] }, roof: { x: [r3(xm1 + 0.05), r3(xScr - 0.12)] } },
        soncni_pas: { x: [r3(xScr + 0.01), r3(xScr + 0.15)] },
        zamasek: { x: r3(-b + 0.02), y: r3(2 * s.rw + 0.26), z: r3(w - 0.004), r: 0.045 },
        celjusti: { r: [r3(s.rw * 0.28), r3(s.rw * 0.52)], a: [70, 125] },
        // (under the bonnet: the filter's box and the battery against the bay's wall, either side of the engine; the chip on the engine's block beside its cover)
        filter_zraka: { x: r3(xW + 0.12), y: r3(s.clr + 0.3), z: zB }, akumulator: { x: xW, back: true, y: r3(s.clr + 0.24), z: r3(-(zN - 0.08)) },
        turbo: { x: r3(a + 0.52), y: r3(s.clr + 0.24), z: zB }, cip: { x: r3(a + 0.22), y: r3(s.clr + 0.511), z: -0.25 },
        vzmeti: { in: 0.13, top: r3(2 * s.rw + 0.1) }, amortizerji: { in: 0.13, top: r3(2 * s.rw + 0.1) }, stabilizatorji: { in: 0.13, floor: r3(yF) }, dim_gum: {},
      };
      if (typeof s.deli === 'function') s.deli(m, { s, N, T, H, w, wt, hd, nh, ybE, ybM, hlY, hlZ, hlW, tlY, tlZ, xCowl, xScr, xRoofR, x0, xB, xRD, a, b, sedan, r3 });
    }
    if (s.frames) def.look.frames = s.frames;   // (s.frames, optional: room for the panes' frames, tools/okvirji-sip.js)
    if (s.budget) def.look.budget = s.budget;   // (s.budget, optional: the vehicle's own triangle budget, for its s.x detail)
    if (s.hi) def.look.hi = true;   // (s.hi, optional, off by default: s.x draws more inside if (K.hi), for Nastavitve · Detajli avtov: Visoki)
    if (s.budgetHi) def.look.budgetHi = s.budgetHi;   // (s.budgetHi, optional: its Visoki budget over the default 2400 / 1200)
    VEHICLE_DEFS.push(def);
  }
  // MESTNI's own extras (its row's x): rubbing strips on the doors, dark arch trims, the bumper's lip, the bonnet's shut lines, the fuel flap;
  // the inner block (it shows once a part is off): the wheel and its column, the console and the lever, the rear door cards, the parcel
  // shelf; in the bay the radiator, the crash beam, the battery
  // MESTNI's places for the garage's parts where its own pieces are (the lip under the nose, the indicators on the bumper's corners, the
  // aerial at the roof's end, the fuel flap on the left quarter, the battery beside the engine)
  // K113: the rows' own corrections of the garage's mounts (the lamps' own outlines, the twin snails in the bay, the pod on the nose)
  const dSkupno = (m, v) => { const hw = 0.17, hh = r3(v.s.tlH / 2);
    Object.assign(m.zadnje_luci, { w: 0.14, h: 0.3, shape: [[-hw, hh], [-hw, -hh], [hw, -hh], [hw, hh]] });
    if (m.turbo) m.turbo.twin = [-0.1, 0];
    const p = m.relijske_luci.pod; m.relijske_luci.pod = [r3(v.N - 0.02), p[1], p[2], r3(v.hlZ - 0.08)]; };
  const dOkrogli = (m, v) => { const { N, w, hlY, hlZ, s } = v; dSkupno(m, v);
    Object.assign(m.maska, { x: r3(N + 0.008), y0: r3(hlY - 0.005), yc: r3(hlY - 0.005), w: r3(2 * (hlZ - s.hlH - 0.045)), h: 0.13 });
    m.zmigavci.front = { x: r3(N + 0.004), y: r3(hlY - 0.17), z: hlZ, w: 0.08, h: 0.08, parts: ['headL', 'headR'] };
    m.zamasek = { x: -1.156, y: 0.8, z: r3(w + 0.002), r: 0.05 }; delete m.prtljaznik;   // (a hatch of glass down to the lamps: no lid for a rack)
    m.zadnje_luci.bar.x = r3(m.zadnje_luci.bar.x - 0.003); };   // (the garage's lit band 3 mm behind the chrome strip over the plate, not in its plane)
  const dLimuzina = (m, v) => { dSkupno(m, v); Object.assign(m.antena, { fin: [-1.15, 0], part: 'aerial' }); };   // (its fin aerial is a part of its own: plimuzina-x.js)
  const dElektricni = (m, v) => { const { N, w, wt, xScr, xRoofR } = v; dSkupno(m, v);
    m.zadnje_luci.x = r3(m.zadnje_luci.x - 0.002);   // (the glass 4 mm clear of its smoked housing, pelektricni-x.js)
    for (const id of ['turbo', 'filter_zraka', 'auspuh', 'streha', 'stresna_zajemalka', 'prtljaznik', 'antena', 'zaluzije']) delete m[id];   // (no engine; the glass roof and the glass hatch: no rack, no scoop, no lid, its aerial the fin)
    m.zarometi.s = 0.33; delete m.nalepke.roof; m.nalepke.side[0][0] = r3(m.nalepke.side[0][0] + 0.45);   // (no stickers on the glass roof)
    m.relijske_luci.roof[0] = r3(xScr + 0.006);   // (the bar's feet on the header before the glass roof)
    m.zamasek = { x: r3(-v.b - 0.05), y: 0.92, z: r3(-(w + 0.002)), r: 0.05 }; };
  const dMestni = (m, v) => { const { N, w, ybE } = v;
    m.aero.lipF = [N - 0.04, r3(ybE - 0.07), 0.1, 0.05, r3(2 * (w - 0.24))]; m.zmigavci.front.z = r3(w - 0.17);  m.antena.fin = [-1.5, 0];
    m.zadnje_luci.x = r3(m.zadnje_luci.x - 0.001);   // (the glass 4 mm clear of the chrome strip between the lamps too)
    m.zamasek = { x: -1.52, y: 0.84, z: r3(w + 0.002), r: 0.05 }; };
  // OBLI's own body (js/cars/pobli-x.js: the roof's end further forward, the raked tailgate, the rounded nose): the mounts for it
  const dObli = (m, v) => { const { T, w, r3 } = v, xR = -1.47;
    m.krilo.x = xR; m.prtljaznik.x = [r3(T + 0.01), r3(T + 0.05)]; m.prtljaznik.glass = xR;
    Object.assign(m.zaluzije, { x0: r3(T + 0.111), y0: 1.02, x1: xR }); m.streha.x0 = -1.35; m.antena.x = -1.17; m.antena.fin = [-1.27, 0];
    m.zamasek = { x: -1.6, y: 0.755, z: r3(w - 0.015), r: 0.045 }; m.zadnje_luci.yc = 0.78; m.hauba.x1 = 1.62; m.akumulator.x = r3(m.akumulator.x + 0.012); m.akumulator.z = r3(m.akumulator.z + 0.052); m.hauba.slen = 0.42; m.vlecne_kljuke.f[2] = 0.53; m.cip.y = r3(m.cip.y - 0.03); };
  const xMestni = (K, v) => {
    const { N, T, H, w, wt, x0, xB, xCowl, xRoofR, hd, ybE, rw, P, CLAD, LINE, hlY, hlZ, hlW, tlY, tlZ } = v, INT = [0.34, 0.35, 0.37], DASH = [0.22, 0.23, 0.245], TR = [0.16, 0.165, 0.17];
    const XA = K.arches[1].x + K.arches[1].half;
    for (const sd of [-1, 1]) {
      const dz = sd < 0 ? '-z' : 'z', z = sd * (w + 0.012);
      K.rect((x0 + xB) / 2, 0.5, z, x0 - xB - 0.06, 0.05, TR, { dir: dz, host: sd < 0 ? 'doorL' : 'doorR' });
      K.rect((xB + XA) / 2 - 0.01, 0.5, z, xB - XA - 0.08, 0.05, TR, { dir: dz, host: 'body' });
      K.part('body', () => { for (const A of K.arches) K.flare(A.x, rw + 0.045, rw + 0.08, sd * (w - 0.03), sd * (w + 0.02), TR); });
      const zl = sd * (w - 0.15);
      K.bar([xCowl + 0.04, K.topY(xCowl + 0.04, zl) + 0.003, zl], [N - 0.12, K.topY(N - 0.12, zl) + 0.003, zl], 0.004, LINE, { n: 3, part: 'hood' });
      K.box((xB + XA) / 2, 0.36, sd * (w - 0.07), xB - XA - 0.12, 0.56, 0.035, 0, INT, null, true, { part: 'body', inner: true });
    }
    if (!(K.fitted || {}).spojler_spredaj) K.box(N - 0.04, ybE - 0.07, 0, 0.1, 0.05, 2 * (w - 0.24), 0, TR, null, false, { part: 'bumperF' });   // (the garage's front spoiler in its place)
    if (!v.fit.zamasek) K.rect(-1.52, 0.84, w + 0.008, 0.12, 0.1, K.shade(P, 0.84), { dir: 'z' });
    // (seen from the chase camera on every one, the Normalni build too) the tailgate's shut lines, its garnish, the third brake lamp,
    // the rear plate's frame, the front indicators in the bumper's corners, the aerial on the roof's tail
    const AM = K.rgb(0xff9a1e), RD = K.rgb(0xb8221c), GR = [0.6, 0.62, 0.64], yP = (ybE + v.tailH) / 2, xT = T - 0.005;
    K.part('body', () => { K.rect(xT, 0.47, 0, 2 * (w - 0.09), 0.01, LINE, { dir: '-x' });
      for (const sd of [-1, 1]) K.rect(xT, 0.735, sd * (w - 0.09), 0.01, 0.53, LINE, { dir: '-x' }); });
    K.rect(xT, yP + 0.085, 0, 0.62, 0.045, K.shade(P, 0.74), { dir: '-x', host: 'trunk' });
    K.rect(-1.709, 1.5, 0, 0.3, 0.024, RD, { dir: '-x', host: 'trunk' });
    K.rect(T - 0.0045, yP, 0, 0.54, 0.14, GR, { dir: '-x', part: 'plate' });
    if (!v.fit.zmigavci) K.part('bumperF', () => { for (const sd of [-1, 1]) K.rect(N + 0.004, ybE + 0.1, sd * (w - 0.17), 0.12, 0.035, AM); });
    if (!v.fit.antena) K.part('body', () => { const xa = -1.55, ya = K.topY(xa, 0);
      K.box(xa, ya - 0.005, 0, 0.07, 0.025, 0.035, 0, GR); K.bar([xa, ya + 0.015, 0], [xa - 0.12, ya + 0.21, 0], 0.005, [0.42, 0.43, 0.45], { n: 3 }); });
    // (Visoki, K.hi only: the small things a player's car and the showroom's show close up) the vanes in the slot and in the intake, the
    // lamps' insides (the projectors, the light strips, the reverse and the indicator), the handles' recesses, the bonnet's front and rear
    // gaps, the washer jets, the wipers' spindles and blades, the plates' bolts, the side windows' seals; inside the binnacle, the vents,
    // the rear-view mirror, the handbrake
    if (K.hi) {
      const VN = [0.36, 0.37, 0.39], CH = K.chrome, BL = K.black;
      const gw = 2 * (hlZ - hlW / 2) - 0.06;
      for (let i = 0; i < 9; i++) K.rect(N + 0.005, hlY + 0.01, -gw / 2 + gw * (i + 0.5) / 9, 0.01, 0.026, VN);
      K.part('bumperF', () => { const iw = w * 0.55; for (let i = 0; i < 7; i++) K.rect(N + 0.003, ybE + 0.07, -iw / 2 + iw * (i + 0.5) / 7, 0.008, 0.05, VN);
        for (const zb of [-0.2, 0.2]) K.rect(N + 0.006, ybE + 0.2, zb, 0.012, 0.012, GR); });
      for (const sd of [-1, 1]) { const hp = sd < 0 ? 'headL' : 'headR', tp = sd < 0 ? 'tailL' : 'tailR', zh = sd * (hlZ + hlW * 0.18);
        K.cyl([N + 0.004, hlY + 0.01, zh], [N + 0.013, hlY + 0.01, zh], 0.04, CH, { n: 8, capA: null, host: hp });
        K.rect(N + 0.012, hlY - v.hlH / 2 + 0.018, sd * hlZ, hlW * 0.8, 0.012, AM, { host: hp });
        if (!v.fit.zadnje_luci) { K.rect(T - 0.034, tlY - 0.05, sd * (tlZ - 0.1), 0.1, 0.05, [0.92, 0.93, 0.94], { dir: '-x', host: tp });   // (the garage's lamps bring their own)
          K.rect(T - 0.034, tlY + 0.05, sd * (tlZ - 0.1), 0.1, 0.04, AM, { dir: '-x', host: tp }); }
        const dz = sd < 0 ? '-z' : 'z';
        K.rect(xB + 0.24, v.B - 0.1, sd * (w + 0.005), 0.2, 0.055, K.shade(P, 0.62), { dir: dz, host: sd < 0 ? 'doorL' : 'doorR' });
        K.rect(v.xRD + 0.22, v.B - 0.1, sd * (w + 0.005), 0.2, 0.055, K.shade(P, 0.62), { dir: dz, host: 'body' });
        K.part('body', () => K.bar([xRoofR + 0.12, H - 0.1, sd * (wt + 0.005)], [v.xScr - 0.04, H - 0.09, sd * (wt + 0.025)], 0.007, BL, { n: 3 }));
        K.part('hood', () => { const zj = sd * 0.25, xj = xCowl + 0.1; K.box(xj, K.topY(xj, zj), zj, 0.03, 0.012, 0.02, 0, VN); });
      }
      K.part('hood', () => { for (const xh of [xCowl + 0.04, N - 0.12]) K.bar([xh, K.topY(xh, -(w - 0.15)) + 0.003, -(w - 0.15)], [xh, K.topY(xh, w - 0.15) + 0.003, w - 0.15], 0.004, LINE, { n: 3 }); });
      K.part('wiperFront', () => { for (const z of [-0.36, 0.2]) {
        K.cyl([xCowl - 0.02, hd + 0.005, z - 0.26], [xCowl - 0.02, hd + 0.04, z - 0.26], 0.014, BL, { n: 6, capA: null });
        K.bar([xCowl - 0.03, hd + 0.035, z - 0.2], [xCowl - 0.075, hd + 0.06, z + 0.27], 0.006, VN, { n: 3 }); } });
      K.part('plate', () => { for (const zb of [-0.2, 0.2]) K.rect(T - 0.008, yP + 0.035, zb, 0.012, 0.012, GR, { dir: '-x' }); });
      K.part('body', () => K.inner(() => {
        K.box(0.6, 0.84, -0.37, 0.14, 0.07, 0.32, 0, DASH);
        for (const z of [-0.62, -0.08, 0.08, 0.62]) K.box(0.55, 0.78, z, 0.03, 0.05, 0.09, 0, [0.4, 0.41, 0.43]);
        K.box(v.xScr - 0.12, H - 0.2, 0, 0.03, 0.06, 0.2, 0, DASH);
        K.cyl([-0.05, 0.42, 0.12], [0.12, 0.5, 0.12], 0.018, DASH, { n: 5 });
      }));
    }
    K.part('body', () => K.inner(() => {
      K.cyl([0.4, 0.83, -0.37], [0.43, 0.8, -0.37], 0.17, DASH, { n: 10 });
      K.cyl([0.43, 0.81, -0.37], [0.76, 0.7, -0.37], 0.025, DASH, { n: 5, capA: null, capB: null });
      K.box(0.5, 0.3, 0, 0.55, 0.2, 0.22, 0, INT);
      K.cyl([0.36, 0.5, 0], [0.33, 0.62, 0], 0.012, DASH, { n: 4 });
      K.box(-1.58, 0.95, 0, 0.32, 0.02, 1.36, 0, INT, null, true);
      K.box(N - 0.06, 0.34, 0, 0.04, 0.32, 0.96, 0, [0.3, 0.32, 0.35]);
      K.box(N - 0.13, 0.36, 0, 0.06, 0.09, 1.3, 0, [0.52, 0.54, 0.57]);
      if (!v.fit.akumulator) K.box(1.3, 0.42, -0.56, 0.24, 0.17, 0.16, 0, [0.72, 0.72, 0.68]);
    }));
  };
  // KARAVAN's places for the garage's parts where its own pieces are (its row's x): the battery on the right of the bay, the air
  // filter's drum on the left, the fin aerial at the roof's rear (ahead of the spoiler over the tailgate)
  const dKaravan = (m, v) => { const { xRoofR } = v;
    m.akumulator = { x: 1.45, y: 0.41, z: 0.562 }; m.filter_zraka = { x: 1.48, y: 0.58, z: -0.5 };
    m.zarometi.s = 0.66;   // (the lamps' details within its low lamps)
    m.nalepke.side = [[r3(v.xB + 0.186), r3(v.x0 - 0.1)]];   // (the door's decals a little forward: the flames along the side, 9, within the room for one car's parts)
    m.antena.x = r3(xRoofR + 0.42); m.antena.z = 0.3; m.antena.fin = [r3(xRoofR + 0.2), 0];   // (clear of a wing on the roof's edge)
    m.relijske_luci.nose[0] = r3(v.N - 0.012);   // (the four lamps' feet on the flat nose)
    m.vlecne_kljuke.behindLamps = true; m.vlecne_kljuke.behindLip = true; m.vlecne_kljuke.r[1] = r3(m.aero.yr + 0.09); m.aero.archIn = 0; };
  const C = [
    ['pmestni', 'MESTNI', 'Mikro mestni avto: kratek, visok in škatlast, s kratkim nosom.', { deli: dMestni, paint: 0xf0f1ee, L: 3.6, W: 1.66, H: 1.64, wb: 2.42, rw: 0.3, cowl: 0.72, ws: 0.9, rr: 0.1, rc: 0.04, B: 1.0, noseH: 0.78, hoodH: 0.96, tailH: 1.0, hlH: 0.15, hlIn: 0.5, tlH: 0.2, tlWrap: 0.2, grille: 'slot', intake: 'small', spoiler: 0, spokes: 4, own: 1, x: xMestni, hi: 1, segHi: 32, snd: 'i3', kw: 51, mass: 950 }],
    ['pobli', 'OBLI', 'Majhen obel hatch z dolgim zaobljenim nosom in močno nagnjenim zadkom.', { deli: dObli, paint: 0xd23a2a, L: 3.95, W: 1.74, H: 1.44, wb: 2.5, cowl: 1.0, ws: 0.85, rr: 0.45, rc: 0.1, hlIn: 0.5, grille: 'slot', intake: 'side', B: 0.95, spokes: 6, snd: 'i3', kw: 70, mass: 1150 }],
    ['pkompaktnix', 'KOMPAKT X', 'Kompaktni crossover z obrobami blatnikov in strešnimi letvami.', { frames: { unseen: '-2085,347,-533 -2045,344,-526 -2085,334,-516 -2045,327,-513 -2085,313,-513 -2045,313,-567 -2085,327,-567 -2045,334,-564 -2085,344,-554 -2045,347,-547 -274,1195,-794 -274,1352,-688 766,404,-905 766,408,-905 -274,1195,794 -274,1352,688 766,404,905 766,408,905', max: 38 }, deli: (m, v) => { m.zadnje_luci.yc = v.r3(v.tlY - 0.025); m.turbo.y = v.r3(m.turbo.y - 0.035); m.maska.comb = 1.6; m.zamasek = { x: -1.62, y: 0.9, z: v.r3(v.w + 0.002), r: 0.05 }; }, ph: { door: 0.12 }, paint: 0x2f6fc4, L: 4.23, W: 1.82, H: 1.57, rw: 0.35, clr: 0.24, B: 1.05, noseH: 0.8, hoodH: 0.99, tailH: 0.99, clad: 1, cladH: 0.18, roof: 0x7b8087, pillars: 1, rails: 0x2b2e33, grille: 'big', intake: 'bar', kw: 110, mass: 1400 }],
    ['pdruzinski', 'ENOPROSTOREC', 'Enoprostorec: visok, dolg, s kratkim nosom in drsnimi zadnjimi vrati.', { deli: (m, v) => { m.zadnje_luci.yc = v.r3(v.tlY - 0.025); m.zamasek = { x: v.r3(-v.b - 0.2), y: v.r3(v.s.B - 0.2), z: v.r3(v.w + 0.002), r: 0.05 }; m.antena.fin = [v.r3(v.xRoofR + 0.38), 0]; m.turbo.x = v.r3(m.turbo.x - 0.12); m.turbo.z = v.r3(m.turbo.z + 0.03); m.nalepke.side[0][0] = v.r3(m.nalepke.side[0][0] + 0.1); }, crX1: 0.3, paint: 0xc9b37e, L: 4.65, W: 1.86, H: 1.78, rw: 0.34, wb: 2.85, clr: 0.18, cowl: 0.7, ws: 1.15, rr: 0.18, rc: 0.06, B: 1.08, noseH: 0.8, hoodH: 1.05, tailH: 1.05, cabW: 0.92, quarter: 1, slide: 1, rails: 0xc8ccd0, grille: 'wide', intake: 'wide', hlH: 0.12, hlIn: 0.4, fog: 1, spokes: 10, snd: 'diesel', kw: 110, mass: 1700 }],
    ['pkompaktni', 'KARAVAN', 'Dolg nizek karavan s ploščato streho do konca in zadnjim stranskim oknom.', { deli: dKaravan, deliOwn: ['krilo'], paint: 0x7d5fa6, L: 4.65, W: 1.8, H: 1.48, wb: 2.7, B: 0.97, cowl: 1.1, ws: 0.82, rc: 0.06, rr: 0.12, quarter: 1, rails: 0xc8ccd0, grille: 'slot', hlH: 0.07, tlBar: 1, spoiler: 0, intake: 'wide', spokes: 10, snd: 'diesel', kw: 96, mass: 1450,
      ownCabin: 1, hi: 1,   // (Visoki: the cabin's small things, the bay's, the outside's (see if (K.hi)); Normalni within a car's 1400 / 800)
      // (its own detail, s.x: the cabin (the dashboard with its dials, the wheel, the seats, the door cards, the bench, the load floor
      // under its cover), the posts in the pillars, the bay round the engine, the structure behind the bumpers, the lamps' insides)
      x: (K, c) => {
        const { N, T, xB, xRD, xRoofR, x0, hlY, hlZ, hlW, hlH = 0.07, tlY, tlZ, P, CH } = c;
        const IN = { inner: true, part: 'body' }, inn = (o) => Object.assign({ n: 4 }, IN, o), od = (d, o) => Object.assign({ dir: d }, o || IN);
        const PL = [0.27, 0.27, 0.29], PL2 = [0.36, 0.36, 0.38], PL3 = [0.52, 0.52, 0.55], CARP = [0.2, 0.2, 0.22], SEAT = [0.36, 0.4, 0.5], SEAT2 = [0.25, 0.26, 0.3];
        const DIAL = [0.07, 0.07, 0.08], WH = [0.92, 0.92, 0.9], ST = [0.24, 0.24, 0.26], AL = [0.6, 0.62, 0.65], BK = [-1, 0, 0], DZ = -0.37;
        const face = (pts, col, out, o) => { const [p, q, r] = pts, u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]];
          const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o || IN); };
        // the carpet, the tunnel
        K.face([[-1.1, 0.31, 0.8], [1.0, 0.31, 0.8], [1.0, 0.31, -0.8], [-1.1, 0.31, -0.8]], CARP, IN);
        K.box(0.45, 0.3, 0, 1.0, 0.1, 0.24, 0, CARP, CARP, true, IN);
        // the dashboard: one skin across, its top under the windscreen's foot, its face down to the knees; the binnacle and two dials on
        // the driver's side (left), the vents and the radio's lit display in the middle, the glovebox's lid
        const prof = (z) => [[1.2, 0.92], [0.97, 0.88], [0.86, 0.85], [0.81, 0.77], [0.84, 0.63], [1.0, 0.56], [1.15, 0.62]].map(([x, y]) => [x, y, z]);
        K.skin([-0.82, -0.14, 0.14, 0.82].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
        K.box(0.9, 0.85, DZ, 0.16, 0.06, 0.36, 0, PL, PL, true, IN);
        if (K.hi) {
        for (const dz of [-0.07, 0.07]) { const z = DZ + dz, r = 0.05;
          K.discX(0.813, 0.81, z, r + 0.008, 8, PL3, -1, IN); K.discX(0.811, 0.81, z, r, 8, DIAL, -1, IN);
          for (let i = 0; i < 4; i++) { const an = Math.PI * (1.25 - i * 0.5), cs = Math.cos(an), sn = Math.sin(an);
            face([[0.809, 0.81 + sn * r * 0.72, z + cs * r * 0.72 - sn * 0.003], [0.809, 0.81 + sn * r * 0.72, z + cs * r * 0.72 + sn * 0.003], [0.809, 0.81 + sn * r * 0.95 + cs * 0.003, z + cs * r * 0.95], [0.809, 0.81 + sn * r * 0.95 - cs * 0.003, z + cs * r * 0.95]], WH, BK); }
          face([[0.808, 0.806, z - 0.003], [0.808, 0.814, z + 0.003], [0.808, 0.846, z + (dz < 0 ? 0.024 : -0.016)]], [0.95, 0.3, 0.1], BK); }
        for (const dz of [-0.07, 0.07]) { face([[0.803, 0.765, dz - 0.05], [0.803, 0.765, dz + 0.05], [0.803, 0.81, dz + 0.05], [0.803, 0.81, dz - 0.05]], DIAL, BK);
          for (const y of [0.78, 0.794]) face([[0.801, y, dz - 0.048], [0.801, y, dz + 0.048], [0.801, y + 0.004, dz + 0.048], [0.801, y + 0.004, dz - 0.048]], PL3, BK); }
        face([[0.807, 0.69, -0.1], [0.807, 0.69, 0.1], [0.807, 0.74, 0.1], [0.807, 0.74, -0.1]], DIAL, BK);
        face([[0.805, 0.705, -0.065], [0.805, 0.705, 0.04], [0.805, 0.725, 0.04], [0.805, 0.725, -0.065]], [0.4, 0.75, 0.95], BK);
        for (const dz of [-0.075, 0.065]) K.discX(0.806, 0.715, dz, 0.011, 6, PL3, -1, IN);
        for (const sd of [-1, 1]) face([[0.815, 0.78, sd * 0.6 - 0.05], [0.815, 0.78, sd * 0.6 + 0.05], [0.815, 0.82, sd * 0.6 + 0.05], [0.815, 0.82, sd * 0.6 - 0.05]], DIAL, BK);
        face([[0.83, 0.66, 0.18], [0.83, 0.66, 0.5], [0.818, 0.74, 0.5], [0.818, 0.74, 0.18]], PL2, BK);
        }
        // the steering wheel: its rim (a skin round the column's axis), three spokes, the hub, the column
        { const C = [0.68, 0.97, DZ], ax = [0.6, -0.8], R = 0.18, rr = 0.018, e2 = [-ax[1], ax[0]];
          const at = (an, q, d) => [C[0] + Math.sin(an) * e2[0] * q + ax[0] * d, C[1] + Math.sin(an) * e2[1] * q + ax[1] * d, C[2] + Math.cos(an) * q];
          const rings = [], nr = K.hi ? 8 : 6; for (let i = 0; i <= nr; i++) { const an = i / nr * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(an, q, d))); }
          K.skin(rings, [0.12, 0.12, 0.13], null, null, IN);
          if (K.hi) for (const an of [Math.PI / 2, -Math.PI / 2, Math.PI]) K.bar(at(an, 0.045, 0), at(an, R - rr, 0), 0.012, PL2, inn());
          K.cyl(at(0, 0, -0.01), at(0, 0, 0.02), 0.05, PL, inn({ n: K.hi ? 8 : 6, capB: PL2 }));
          K.cyl(at(0, 0, 0.02), [0.88, 0.82, DZ], 0.03, PL, inn({ n: 6 })); }
        // the pedals; the console with the gear lever and the hand brake
        if (K.hi) {
        for (const dz of [-0.11, 0, 0.11]) face([[0.98, 0.36, DZ + dz - 0.03], [0.98, 0.36, DZ + dz + 0.03], [1.0, 0.45, DZ + dz + 0.03], [1.0, 0.45, DZ + dz - 0.03]], PL3, [-0.9, 0.3, 0]);
        K.box(0.52, 0.4, 0, 0.34, 0.1, 0.2, 0, PL2, PL, true, IN);
        K.bar([0.55, 0.5, 0], [0.52, 0.66, 0], 0.009, PL3, inn());
        K.box(0.515, 0.655, 0, 0.045, 0.045, 0.045, 0, PL, WH, true, IN);
        K.bar([0.3, 0.42, 0], [0.08, 0.5, 0], 0.015, PL3, inn());
        }
        // the front seats: cloth inserts, a headrest each (no higher than the plain seats' backs: the roof's room to cave in)
        for (const sd of [-1, 1]) { const z = sd * 0.37, sx = 0.2;
          K.box(sx, 0.4, z, 0.48, 0.13, 0.44, 0, SEAT2, SEAT, true, IN);
          K.plate([[sx - 0.26, 0.55, z - 0.2], [sx - 0.26, 0.55, z + 0.2], [sx - 0.38, 1.04, z + 0.18], [sx - 0.38, 1.04, z - 0.18]], 0.09, SEAT, IN);
          if (K.hi) K.plate([[sx - 0.38, 1.06, z - 0.11], [sx - 0.38, 1.06, z + 0.11], [sx - 0.4, 1.16, z + 0.1], [sx - 0.4, 1.16, z - 0.1]], 0.07, SEAT2, IN);
          if (K.hi) K.bar([sx - 0.34, 1.0, z + sd * 0.18], [sx + 0.12, 0.56, z - sd * 0.14], 0.012, [0.42, 0.42, 0.45], inn({ n: 3 })); }
        // the rear bench (cushion, back, three headrests); the load floor behind it over the rear axle, the arches' humps, the side
        // trims, the load cover over it (its cassette across the front)
        K.box(-0.8, 0.38, 0, 0.46, 0.15, 1.4, 0, SEAT2, SEAT, true, IN);
        K.plate([[-1.02, 0.53, -0.7], [-1.02, 0.53, 0.7], [-1.12, 1.04, 0.68], [-1.12, 1.04, -0.68]], 0.08, SEAT, IN);
        if (K.hi) for (const z of [-0.45, 0, 0.45]) K.plate([[-1.11, 1.04, z - 0.09], [-1.11, 1.04, z + 0.09], [-1.13, 1.13, z + 0.085], [-1.13, 1.13, z - 0.085]], 0.06, SEAT2, IN);
        K.face([[-2.2, 0.56, 0.74], [-1.15, 0.56, 0.74], [-1.15, 0.56, -0.74], [-2.2, 0.56, -0.74]], CARP, IN);
        if (K.hi) for (const sd of [-1, 1]) { K.box(-1.5, 0.56, sd * 0.68, 0.72, 0.14, 0.13, 0, PL, PL2, true, IN);
          K.rect(-1.68, 0.77, sd * 0.79, 1.05, 0.42, PL2, od(sd < 0 ? 'z' : '-z')); }
        K.face([[-2.16, 0.99, 0.74], [-1.17, 0.99, 0.74], [-1.17, 0.99, -0.74], [-2.16, 0.99, -0.74]], PL, IN);
        if (K.hi) K.bar([-1.16, 0.99, -0.76], [-1.16, 0.99, 0.76], 0.025, PL3, inn());
        // the doors' cards (inside each door, going with it; the rear ones with the quarter): a cloth insert, the arm rest, the pull, a speaker
        for (const sd of [-1, 1]) { const dir = sd < 0 ? 'z' : '-z', z = sd * 0.81;
          for (const [host, xc, len] of [[sd < 0 ? 'doorL' : 'doorR', (x0 + xB) / 2, x0 - xB - 0.1], ['body', (xB + xRD) / 2, xB - xRD - 0.12]]) {
            const oo = { inner: true, host };
            K.rect(xc, 0.72, z, len, 0.36, PL, Object.assign({ dir }, oo));
            if (K.hi) { K.rect(xc - 0.04, 0.75, z - sd * 0.002, len * 0.72, 0.12, SEAT, Object.assign({ dir }, oo));
            K.box(xc - 0.05, 0.63, z - sd * 0.03, len * 0.5, 0.05, 0.06, 0, PL2, PL2, true, oo);
            K.rect(xc + len * 0.3, 0.81, z - sd * 0.003, 0.09, 0.03, PL3, Object.assign({ dir }, oo));
            K.rect(xc + len * 0.25, 0.45, z - sd * 0.003, 0.15, 0.13, DIAL, Object.assign({ dir }, oo)); } } }
        // round the engine: the battery, the air filter's drum, the strut tops, the reservoir; the bay's cover
        if (K.hi) {
        if (!c.fit.akumulator) K.box(1.45, 0.5, 0.52, 0.22, 0.18, 0.16, 0, [0.12, 0.12, 0.13], [0.22, 0.22, 0.24], true, IN);   // (the garage's battery in its place)
        if (!c.fit.filter_zraka) K.cyl([1.48, 0.58, -0.5], [1.48, 0.72, -0.5], 0.09, [0.16, 0.16, 0.17], inn({ n: 6, capA: null, capB: AL }));
        for (const sd of [-1, 1]) K.box(1.32, 0.52, sd * 0.66, 0.11, 0.32, 0.11, 0, ST, AL, true, IN);
        K.box(1.3, 0.66, -0.2, 0.07, 0.1, 0.07, 0, [0.92, 0.85, 0.5], ST, true, IN);
        }
        // the structure behind the front bumper (seen once it hangs or is off): the radiator support's panel, its posts, the radiator in
        // front of it, the rails' ends with the crash bar on them, the cross member, the aprons closing the arches' fronts; the tail's
        // panel and crash bar behind the rear bumper
        K.rect(N - 0.15, 0.5, 0, 1.36, 0.4, K.shade(P, 0.62), od('x'));
        K.box(N - 0.1, 0.32, 0, 0.05, 0.36, 0.92, 0, AL, null, true, IN);
        for (const y of [0.39, 0.47, 0.55, 0.63]) K.rect(N - 0.0735, y, 0, 0.88, 0.016, [0.2, 0.2, 0.22], od('x'));
        for (const sd of [-1, 1]) {
          K.rect(N - 0.124, 0.5, sd * 0.66, 0.08, 0.4, K.shade(P, 0.8), od('x'));
          K.rect(N - 0.19, 0.5, sd * 0.72, 0.16, 0.4, K.shade(P, 0.55), od(sd < 0 ? '-z' : 'z'));
          K.rect(N - 0.1, 0.43, sd * 0.46, 0.14, 0.09, ST, od('y')); }
        K.rect(N - 0.12, 0.33, 0, 1.36, 0.05, ST, od('x'));
        K.box(N - 0.04, 0.33, 0, 0.05, 0.1, 1.3, 0, ST, null, true, IN);
        K.rect(T + 0.07, 0.48, 0, 1.36, 0.32, K.shade(P, 0.62), od('-x'));
        K.box(T + 0.04, 0.33, 0, 0.05, 0.1, 1.3, 0, ST, null, true, IN);
        // the lamps' insides (with their parts: they go with them): a projector's chrome ring, the indicator's amber, the day light's
        // strip under the lens; the reversing light in each tail lamp; the third brake light under the spoiler's lip
        for (const sd of [-1, 1]) { const hp = sd < 0 ? 'headL' : 'headR', tp = sd < 0 ? 'tailL' : 'tailR', zi = sd * (hlZ - hlW / 2 + 0.06);
          K.discX(N + 0.012, hlY, zi, 0.026, 8, CH, 1, { host: hp }); K.discX(N + 0.013, hlY, zi, 0.017, 8, [0.97, 0.97, 0.95], 1, { host: hp });
          K.rect(N + 0.011, hlY, sd * (hlZ + hlW / 2 - 0.035), 0.05, hlH - 0.014, K.rgb(0xff9a1e), { dir: 'x', host: hp });
          K.rect(N + 0.009, hlY - hlH / 2 - 0.009, sd * hlZ, hlW, 0.008, K.lampHead, { dir: 'x', host: hp });
          if (!c.fit.zadnje_luci) K.rect(T - 0.012, tlY, sd * (tlZ - 0.12), 0.06, 0.07, [0.93, 0.93, 0.9], { dir: '-x', host: tp });   // (the garage's lamps bring their own)
          // the lamps' sockets, dark (on the body: seen once a lamp is knocked out)
          K.rect(N + 0.0015, hlY, sd * hlZ, hlW + 0.03, hlH + 0.02, [0.05, 0.05, 0.055], { part: 'body' });
          K.rect(T - 0.002, tlY, sd * tlZ, 0.36, 0.14, [0.05, 0.05, 0.055], { dir: '-x', part: 'body' }); }
        K.tailLamp(xRoofR - 0.205, 1.35, 0, 0.32, 0.022, { host: 'trunk' });
        // the spoiler over the tailgate's glass (the row's own: the garage's wing, krilo, in its place and in the tailgate's part)
        K.part('trunk', () => { c.fit.krilo = K.deli('krilo', () => K.wingPlank(xRoofR + 0.06, c.H - 0.08, xRoofR - 0.2, c.H - 0.13, 0.03, -(c.wt - 0.04), c.wt - 0.04, P)); });
        // Visoki: the outside's small things (no new parts, regions or lamps: only faces on the ones there)
        if (K.hi) {
          const { DC, LINE, xCowl, w, H, hd, s } = c, TR = [0.2, 0.2, 0.22], AMB = K.rgb(0xff9a1e), MESH = [0.3, 0.3, 0.32], yI = c.ybE + 0.08, b = c.b;
          // the hood's shut lines (its sides along the fenders, the cowl's gap at its back), the fuel flap on the right quarter
          DC.top([[xCowl + 0.03, -(w - 0.16)], [xCowl + 0.03, w - 0.16], [xCowl + 0.042, w - 0.16], [xCowl + 0.042, -(w - 0.16)]], LINE, 0.006);
          for (const sd of [-1, 1]) DC.top([[N - 0.16, sd * (w - 0.13)], [xCowl + 0.04, sd * (w - 0.16)], [xCowl + 0.04, sd * (w - 0.15)], [N - 0.16, sd * (w - 0.12)]], LINE, 0.006);
          if (!c.fit.zamasek) { const fx = b - 0.3, fy = s.B - 0.2, r = 0.075;
            DC.side([[fx - r, fy - r], [fx + r, fy - r], [fx + r, fy + r], [fx - r, fy + r]], LINE, [1], 0.007);
            DC.side([[fx - r + 0.01, fy - r + 0.01], [fx + r - 0.01, fy - r + 0.01], [fx + r - 0.01, fy + r - 0.01], [fx - r + 0.01, fy + r - 0.01]], K.shade(P, 0.96), [1], 0.009); }
          // the windows' seals along the frames' tops; a rubbing strip along the doors
          DC.band([[xRoofR + 0.1, 0.94], [xCowl - 0.12, 0.94], [xCowl - 0.12, 0.99], [xRoofR + 0.1, 0.99]], TR, null, 0.006);
          DC.side([[b + 0.42, 0.5], [c.a - 0.45, 0.5], [c.a - 0.45, 0.535], [b + 0.42, 0.535]], TR, null, 0.01);
          for (const sd of [-1, 1]) { const dz = sd < 0 ? '-z' : 'z', zz = sd * (w + 0.004);
            // the handles' recesses (behind the handles), the front door's lock
            for (const [hx, host] of [[xB + 0.24, sd < 0 ? 'doorL' : 'doorR'], [xRD + 0.22, 'body']]) K.rect(hx, s.B - 0.1, zz, 0.19, 0.05, LINE, { dir: dz, host });
            K.rect(xB + 0.36, s.B - 0.1, sd * (w + 0.01), 0.022, 0.022, CH, { dir: dz, host: sd < 0 ? 'doorL' : 'doorR' });
            // the mirror's indicator on its housing's front, the wipers' pivots, the washer jets on the hood
            if (!c.fit.zmigavci && !c.fit.ogledala) K.rect(r3(xCowl - 0.14) + 0.057, s.B + 0.005, sd * (w + 0.1), 0.06, 0.014, AMB, { dir: 'x', host: sd < 0 ? 'mirrorL' : 'mirrorR' });
            { const pz = sd < 0 ? -0.62 : -0.06; K.cyl([xCowl - 0.02, hd, pz], [xCowl - 0.02, hd + 0.035, pz], 0.02, TR, { n: 6, part: 'wiperFront' }); }   // (the arms' feet)
            K.box(xCowl + 0.1, hd + 0.005, sd * 0.28, 0.03, 0.018, 0.02, 0, TR, TR, true, { host: 'hood' });
            // the head lamp's high beam's reflector; the tail lamp's amber indicator and its bars
            const hp = sd < 0 ? 'headL' : 'headR', tp = sd < 0 ? 'tailL' : 'tailR';
            K.discX(N + 0.012, hlY, sd * hlZ + sd * 0.01, 0.024, 8, CH, 1, { host: hp }); K.discX(N + 0.013, hlY, sd * hlZ + sd * 0.01, 0.014, 6, [0.88, 0.9, 0.94], 1, { host: hp });
            if (!c.fit.zadnje_luci) { K.rect(T - 0.011, tlY + 0.01, sd * (tlZ + 0.1), 0.08, 0.05, AMB, { dir: '-x', host: tp });
              for (const y of [tlY - 0.035, tlY + 0.04]) K.rect(T - 0.0105, y, sd * (tlZ - 0.02), 0.2, 0.006, K.rgb(0x6e1410), { dir: '-x', host: tp }); }
            // the tailgate's gaps beside the lamps (on the body round it)
            K.rect(T - 0.003, 0.62, sd * (tlZ - 0.19), 0.008, 0.42, LINE, { dir: '-x', part: 'body' });
          }
          K.rect(T - 0.003, 0.41, 0, 2 * (tlZ - 0.19), 0.008, LINE, { dir: '-x', part: 'body' });
          // the grilles' mesh: the slot's and the lower intake's upright bars, a chrome strip over the slot
          { const gw = 2 * (hlZ - hlW / 2) - 0.06; for (let i = 1; i < 10; i++) K.rect(N + 0.005, hlY + 0.01, -gw / 2 + i * gw / 10, 0.006, 0.03, MESH);
            K.rect(N + 0.005, hlY + 0.029, 0, gw, 0.006, CH); }
          for (let i = 1; i < 14; i++) K.rect(N + 0.003, yI, -w * 0.575 + i * w * 1.15 / 14, 0.007, 0.09, MESH, { host: 'bumperF' });
          // the plates' frames, the blue band at the left end (no letters); the rear plate's lights
          K.rect(N + 0.0035, yI + 0.12, 0, 0.535, 0.135, TR, { host: 'bumperF' });
          K.rect(N + 0.006, yI + 0.12, -0.212, 0.04, 0.08, K.rgb(0x2a4fa8), { host: 'bumperF' });
          const yP = r3((c.ybE + (s.tailH || 0.92)) / 2);
          K.rect(T - 0.005, yP, 0, 0.535, 0.135, TR, { dir: '-x', host: 'trunk' });
          K.rect(T - 0.007, yP, -0.212, 0.04, 0.08, K.rgb(0x2a4fa8), { dir: '-x', host: 'trunk' });
          for (const z of [-0.14, 0.14]) K.rect(T - 0.006, yP + 0.08, z, 0.06, 0.012, [0.9, 0.9, 0.86], { dir: '-x', host: 'trunk' });
          // the roof's fin antenna at its rear
          if (!c.fit.antena) K.plate([[xRoofR + 0.38, H - 0.01, 0], [xRoofR + 0.16, H - 0.01, 0], [xRoofR + 0.17, H + 0.055, 0], [xRoofR + 0.22, H + 0.06, 0]], 0.045, K.shade(P, 0.9));
        }
      },
    }],
    ['pmalix', 'MALI X', 'Majhen crossover z dvobarvno streho in zaščito spodaj.', { deli: 1, deliOwn: ['krilo', 'antena'], paint: 0x9a5b33, L: 4.05, W: 1.77, H: 1.6, rw: 0.35, clr: 0.24, B: 1.05, noseH: 0.8, hoodH: 0.99, tailH: 1.0, clad: 1, cladH: 0.2, roof: 0xe9e7e2, pillars: 1, fog: 1, skid: 1, spokes: 6, intake: 'small', snd: 'i3', kw: 81, mass: 1250, spoiler: 0, ownCabin: 1 }],
    ['postri', 'OSTRI', 'Nizek športni kupe: dvoje vrat, dolg pokrov motorja, krilo zadaj.', { deli: 1, deliOwn: ['krilo'], ph: { trunk: 0.14 }, paint: 0xe9b81c, L: 4.2, W: 1.82, H: 1.3, wb: 2.55, rw: 0.33, clr: 0.15, cowl: 1.4, ws: 0.95, rr: 0.5, rc: 0.12, B: 0.86, noseH: 0.62, hoodH: 0.8, tailH: 0.86, twoDoor: 1, door1: 1.25, hlH: 0.055, hlIn: 0.42, grille: 'slot', intake: 'big', tlWrap: 0.22, tlFlat: 1, spoiler: 0, wing: 0, tlBar: 1, spokes: 5, kw: 150, mass: 1250 }],
    ['pkupex', 'KUPE X', 'Kupejevski crossover s spuščeno streho in sivo zgornjo polovico.', { frames: { unseen: '-2120,337,-508 -2080,334,-501 -2120,324,-491 -2080,317,-488 -2120,303,-488 -2080,303,-542 -2120,317,-542 -2080,324,-539 -2120,334,-529 -2080,337,-522 -2120,337,522 -2080,334,529 -2120,324,539 -2080,317,542 -2120,303,542 -2080,303,488 -2120,317,488 -2080,324,491 -2120,334,501 -2080,337,508 -2062,1074,89 -2076,1072,-89 -279,1199,-768 -279,1346,-660 761,398,-880 761,395,-880 -279,1199,768 -279,1346,660 761,398,880 761,395,880', max: 64 }, deli: 1, deliOwn: ['krilo'], ph: { trunk: 0.16 }, paint: 0xd8701e, roof: 0x55585d, pillars: 1, L: 4.3, W: 1.77, H: 1.55, rw: 0.35, clr: 0.23, B: 1.06, noseH: 0.79, hoodH: 0.97, tailH: 1.0, rc: 0.32, rr: 0.9, hlH: 0.06, hlIn: 0.4, clad: 1, cladH: 0.17, grille: 'slot', intake: 'big', skid: 1, tlBar: 1, tlWrap: 0.2, tlFlat: 1, spokes: 10, rim: 0x9ca1a6, snd: 'hybrid', kw: 105, mass: 1450 }],
    ['pterenec', 'TERENEC', 'Škatlast terenec z okroglimi žarometi in rezervnim kolesom zadaj.', { frames: { unseen: '-2133,477,837 -2117,527,863 -2133,570,857 -2117,527,-863 -2133,570,-857 -2071,508,876 -2086,557,873 -2071,508,-876 -279,1343,812 -279,1343,-812 -279,1553,725 -279,1553,-725 761,484,899 761,484,-899 761,488,899 761,488,-899 -2270,430,14 -2270,430,-14 -2210,913,50 -2210,947,-50' }, deli: 1, ph: { trunk: 0.14 }, paint: 0x5d7a3a, L: 4.3, W: 1.82, H: 1.82, rw: 0.38, clr: 0.32, cowl: 1.0, ws: 0.5, rr: 0.1, rc: 0.04, B: 1.14, noseH: 0.95, hoodH: 1.1, tailH: 1.12, cabW: 0.92, clad: 1, cladH: 0.22, rack: 0x2b2e33, round: 1, hlIn: 0.6, hlH: 0.09, grille: 'big', intake: 'bar', quarter: 1, spare: 1, spoiler: 0, spokes: 6, snd: 'diesel', kw: 96, mass: 1650 }],
    ['pokrogli', 'OKROGLI', 'Retro mali avto: kratek, z okroglimi žarometi, belo streho in kromirano linijo.', { deli: dOkrogli, paint: 0xb9c8d6, roof: 0xf2f0ea, L: 3.65, W: 1.7, H: 1.48, wb: 2.44, cowl: 0.9, ws: 0.8, B: 0.98, cabW: 0.92, hlIn: 0.55, hlH: 0.09, round: 1, grille: 'slot', intake: 'small', rc: 0.1, rr: 0.2, chromeLine: 1, spokes: 8, mirror: 0xf2f0ea, spoiler: 0, kw: 75, mass: 1150,
      handle: 1, rim: 0xe9e6dc, seatCol: 0xa8744e, hi: 1,
      // the rims: the eight spokes and the cap of the std ones, on the player's and the showroom's (hi) four bolts on the cap
      wface: (h) => { const RIM = rgb(0xe9e6dc), sw = h.hi ? 0.11 : 0.13;
        for (let k = 0; k < 8; k++) h.spokeQ(k / 8 * Math.PI * 2 + 0.3, h.rr * sw, h.rr * 0.2, h.r1, RIM, h.z0, h.top);
        h.capF(h.rr * 0.24, h.hi ? 8 : 6, [0.5, 0.52, 0.55], h.zd + 0.008, 0.016);
        if (h.hi) for (let k = 0; k < 4; k++) { const an = k / 4 * Math.PI * 2 + Math.PI / 4, cx = Math.cos(an) * h.rr * 0.15, cy = Math.sin(an) * h.rr * 0.15, z = h.zd + 0.02, R = h.rr * 0.035;
          for (let j = 0; j < 6; j++) { const b0 = j / 6 * Math.PI * 2, b1 = (j + 1) / 6 * Math.PI * 2;
            h.g.triO([cx, cy, z + 0.006], [cx + Math.cos(b0) * R, cy + Math.sin(b0) * R, z], [cx + Math.cos(b1) * R, cy + Math.sin(b1) * R, z], [0.86, 0.87, 0.9], h.out); } } },
      // its own: chrome bumper blades round the corners with overriders, the chrome grille between the lamps, the indicators under them,
      // the creases on the bonnet, the fuel cap, the reversing lamps, the chrome over the plate; inside the dials and the thin wheel
      x: (K, c) => {
        const { s, N, T, w, ybE, hlY, hlZ, tlY, tlZ, xCowl, xB, XA, P, CH, BL, DC } = c, RUB = [0.1, 0.1, 0.11], IN = { inner: true, part: 'body' };
        const blade = (x, sx, part, ov) => K.part(part, () => { const y = ybE + 0.03, xe = x - sx * 0.15;
          K.box(x, y - 0.035, 0, 0.05, 0.07, 1.26, 0, CH); K.rect(x + sx * 0.026, y, 0, 1.22, 0.02, RUB, { dir: sx > 0 ? 'x' : '-x' });
          for (const sd of [-1, 1]) { K.bar([x, y, sd * 0.62], [xe, y, sd * (w - 0.03)], 0.032, CH, { n: 6 });
            if (ov) { K.box(x + sx * 0.010, y - 0.07, sd * 0.32, 0.05, 0.17, 0.055, 0, CH); K.rect(x + sx * 0.036, y + 0.01, sd * 0.32, 0.04, 0.03, RUB, { dir: sx > 0 ? 'x' : '-x' }); } } });
        blade(N + 0.03, 1, 'bumperF', 1); blade(T - 0.03, -1, 'bumperR', 1);
        if (!c.fit.maska) K.grille(N + 0.008, hlY - 0.005, 0, 2 * (hlZ - s.hlH - 0.045), 0.13, { slats: 3, slatCol: CH, slatH: 0.01, frame: CH, frameH: 0.012, part: 'bumperF' });
        for (const sd of [-1, 1]) { const hp = sd < 0 ? 'headL' : 'headR', tp = sd < 0 ? 'tailL' : 'tailR', dz = sd < 0 ? '-z' : 'z';
          if (!c.fit.zmigavci) { K.discX(N + 0.004, hlY - 0.17, sd * hlZ, 0.04, 10, K.rgb(0xff9a1e), 1, { part: hp });
            K.discX(N + 0.002, hlY - 0.17, sd * hlZ, 0.048, 10, CH, 1, { part: hp }); }
          K.rect(T - 0.012, tlY - 0.11, sd * tlZ, 0.12, 0.05, K.rgb(0xeef0f0), { dir: '-x', host: tp });
          for (const z of [0.22, 0.4]) DC.top([[xCowl + 0.06, sd * z - 0.006], [N - 0.22, sd * z - 0.006], [N - 0.22, sd * z + 0.006], [xCowl + 0.06, sd * z + 0.006]], K.shade(P, 0.78), 0.003); }
        if (!c.fit.zamasek) { K.rect(r3(XA - 0.22), r3(ybE + 0.5), w + 0.012, 0.1, 0.1, CH, { dir: 'z', host: 'body' });
          K.rect(r3(XA - 0.22), r3(ybE + 0.5), w + 0.014, 0.07, 0.07, K.shade(P, 0.8), { dir: 'z', host: 'body' }); }
        K.rect(T - 0.01, tlY, 0, 2 * (tlZ - 0.17) - 0.04, 0.03, CH, { dir: '-x', part: 'trunk' });
        // inside: a strip of the paint across the dash, the two dials before the driver, the thin wheel on its column
        const xD = r3(xCowl - 0.402), DZ = -0.37;
        K.rect(xD, s.clr + 0.62, 0, 1.3, 0.07, P, Object.assign({ dir: '-x' }, IN));
        for (const dz of [-0.065, 0.065]) { K.discX(xD - 0.001, s.clr + 0.55, DZ + dz, 0.05, 10, CH, -1, IN); K.discX(xD - 0.003, s.clr + 0.55, DZ + dz, 0.042, 10, K.rgb(0xe8e4d6), -1, IN); }
        const C = [xD - 0.17, s.clr + 0.66, DZ], ax = [0.6, -0.8], R = 0.19, rr = 0.012, e2 = [-ax[1], ax[0]];
        const at = (an, q, d) => [C[0] + Math.sin(an) * e2[0] * q + ax[0] * d, C[1] + Math.sin(an) * e2[1] * q + ax[1] * d, C[2] + Math.cos(an) * q];
        const rings = []; for (let i = 0; i <= 10; i++) { const an = i / 10 * Math.PI * 2; rings.push([[R - rr, -rr], [R + rr, -rr], [R, rr]].map(([q, d]) => at(an, q, d))); }
        K.skin(rings, K.rgb(0xe9e6dc), null, null, IN);
        for (const an of [Math.PI / 2, -Math.PI / 2]) K.bar(at(an, 0.03, 0), at(an, R - rr, 0), 0.008, CH, Object.assign({ n: 4 }, IN));
        K.cyl(at(0, 0, 0), [xD + 0.05, s.clr + 0.52, DZ], 0.022, BL, Object.assign({ n: 6 }, IN));
        // the shut lines of the bonnet (along the wings, over the nose, at the cowl) and of the hatch (under the plate, its sides); the rear
        // indicators in the tail lamps; the chrome edge over the side glass, the rubber at the windscreen's foot; the aerial on the right wing
        const { xScr, xRD, hd } = c, LN = K.shade(P, 0.42), wt = (x) => DC.prop(x, 'wt'), yP = r3((ybE + s.tailH) / 2), zH = tlZ - 0.19;
        const xH0 = xCowl + 0.05, xH1 = N - 0.11;
        for (const sd of [-1, 1]) { const z0 = sd * (wt(xH0) - 0.07), z1 = sd * (wt(xH1) - 0.07);
          DC.top([[xH0, z0 - 0.005], [xH1, z1 - 0.005], [xH1, z1 + 0.005], [xH0, z0 + 0.005]], LN, 0.004); }
        for (const x of [xH1, xH0]) { const z = wt(x) - 0.07; for (let i = 0; i < 6; i++) { const a = r3(-z + 2 * z * i / 6), b = r3(-z + 2 * z * (i + 1) / 6); DC.top([[x - 0.005, a], [x + 0.005, a], [x + 0.005, b], [x - 0.005, b]], LN, 0.004); } }
        K.rect(T - 0.037, yP - 0.08, 0, 2 * zH, 0.01, LN, { dir: '-x', part: 'trunk' });
        for (const sd of [-1, 1]) { K.rect(T - 0.037, r3((yP - 0.08 + s.tailH - 0.12) / 2), sd * zH, 0.01, r3(s.tailH - 0.12 - yP + 0.08), LN, { dir: '-x', part: 'trunk' });
          if (!c.fit.zadnje_luci) K.rect(T - 0.034, tlY, sd * (tlZ + 0.115), 0.1, s.tlH - 0.01, K.rgb(0xff9a1e), { dir: '-x', host: sd < 0 ? 'tailL' : 'tailR' }); }   // (the garage's lamps bring their own)
        DC.band([[xRD + 0.05, 0.955], [xScr + 0.05, 0.955], [xScr + 0.05, 1], [xRD + 0.05, 1]], CH, null, 0.012);
        K.bar([xCowl + 0.005, hd + 0.005, -(wt(xCowl) - 0.05)], [xCowl + 0.005, hd + 0.005, wt(xCowl) - 0.05], 0.009, RUB, { n: 4, part: 'body' });
        const xA = r3(xCowl + 0.14), zA = r3(wt(xA) - 0.03), yA = r3(DC.topY(xA, zA));
        if (!c.fit.antena) K.bar([xA, yA, zA], [xA - 0.24, yA + 0.72, zA], 0.005, CH, { n: 4, r2: 0.003, part: 'body' });
        // Visoki: the lamps' insides (the head lamps' bulb and flutes, the tail lamps' cells), the mesh of the grille and of the intake,
        // the plates' frames and their characters, the locks by the handles, the wipers' blades and pivots, the exhaust's tip, the
        // rubbers round the side glass, the aerial's foot; inside the mirror under the roof, the gear lever and the handbrake
        if (K.hi) {
          const LENS = [0.84, 0.89, 0.92], CELL = [0.55, 0.1, 0.08], CHAR = [0.16, 0.17, 0.2], MESH = [0.32, 0.33, 0.35];
          for (const sd of [-1, 1]) { const hp = sd < 0 ? 'headL' : 'headR', tp = sd < 0 ? 'tailL' : 'tailR', z = sd * hlZ;
            K.discX(N + 0.012, hlY, z, 0.024, 8, [0.95, 0.95, 0.9], 1, { part: hp });
            for (const d of [-0.035, 0.035]) { K.rect(N + 0.011, hlY + d, z, s.hlH * 1.5, 0.004, LENS, { part: hp }); K.rect(N + 0.011, hlY, z + d, 0.004, s.hlH * 1.5, LENS, { part: hp }); }
            if (!c.fit.zadnje_luci) { K.rect(T - 0.035, tlY, sd * (tlZ + 0.06), 0.008, s.tlH, CELL, { dir: '-x', host: tp });
              K.rect(T - 0.035, tlY, sd * (tlZ - 0.055), 0.008, s.tlH, CELL, { dir: '-x', host: tp });
              K.rect(T - 0.035, tlY, sd * (tlZ - 0.055), 0.22, 0.006, CELL, { dir: '-x', host: tp }); }
            K.rect(xB + 0.36, s.B - 0.1, sd * (w + 0.01), 0.022, 0.022, CH, { dir: sd < 0 ? '-z' : 'z', host: sd < 0 ? 'doorL' : 'doorR' }); }
          const gW = 2 * (hlZ - s.hlH - 0.045);
          for (let i = 1; i < 12; i++) K.rect(N + 0.011, hlY - 0.005, -gW / 2 + gW * i / 12, 0.005, 0.12, K.shade(CH, 0.85), { part: 'bumperF' });
          for (let i = 1; i < 8; i++) K.rect(N + 0.004, ybE + 0.07, -w * 0.275 + w * 0.55 * i / 8, 0.006, 0.05, MESH, { part: 'bumperF' });
          const plate = (x, y, dir, part) => { const o = { dir, part }, fx = dir === 'x' ? x + 0.003 : x - 0.003;
            K.rect(fx, y + 0.051, 0, 0.5, 0.008, CH, o); K.rect(fx, y - 0.051, 0, 0.5, 0.008, CH, o);
            for (const sd of [-1, 1]) K.rect(fx, y, sd * 0.246, 0.008, 0.11, CH, o);
            for (let i = 0; i < 6; i++) if (i !== 2) K.rect(fx, y, -0.165 + i * 0.066, 0.042, 0.06, CHAR, o); };
          plate(N + 0.004, ybE + 0.2, 'x', 'bumperF'); plate(T - 0.006, yP, '-x', 'trunk');
          for (const z of [-0.36, 0.2]) { const A = [xCowl - 0.02, hd + 0.02, z - 0.26], B = [xCowl - 0.07, hd + 0.05, z + 0.26], f = (q) => A.map((v, i) => v + (B[i] - v) * q);
            K.box(A[0], A[1] - 0.012, A[2], 0.035, 0.02, 0.035, 0, MESH, null, false, { part: 'wiperFront' });
            const b0 = f(0.2), b1 = f(1); K.bar([b0[0] - 0.012, b0[1] + 0.006, b0[2]], [b1[0] - 0.012, b1[1] + 0.006, b1[2]], 0.006, MESH, { n: 4, part: 'wiperFront' }); }
          K.part('bumperR', () => K.exhaust(T - 0.03, ybE - 0.02, -(w - 0.35), 0.037, 0.06, { dir: -1 }));
          DC.band([[xRD + 0.05, 0.92], [xScr + 0.05, 0.92], [xScr + 0.05, 0.955], [xRD + 0.05, 0.955]], RUB, null, 0.011);
          DC.band([[xRD + 0.05, 0], [xCowl - 0.06, 0], [xCowl - 0.06, 0.035], [xRD + 0.05, 0.035]], RUB, null, 0.011);
          K.cyl([xA + 0.01, yA - 0.01, zA], [xA, yA + 0.03, zA], 0.014, MESH, { n: 6, part: 'body' });
          const yR = r3(DC.prop(xScr, 'yt') - 0.1);
          K.bar([xScr - 0.04, yR + 0.08, 0], [xScr - 0.06, yR + 0.02, 0], 0.008, MESH, Object.assign({ n: 4 }, IN));
          K.box(xScr - 0.065, yR - 0.03, 0, 0.025, 0.06, 0.22, 0, [0.7, 0.71, 0.73], null, false, IN);
          K.rect(xScr - 0.079, yR, 0, 0.2, 0.045, [0.42, 0.47, 0.54], Object.assign({ dir: '-x' }, IN));
          K.cyl([xB + 0.66, s.clr + 0.32, 0], [xB + 0.6, s.clr + 0.55, 0], 0.01, CH, Object.assign({ n: 6 }, IN));
          K.box(xB + 0.6, s.clr + 0.53, 0, 0.045, 0.045, 0.045, 0, K.rgb(0xe9e6dc), null, false, IN);
          K.box(xB + 0.36, s.clr + 0.33, 0, 0.22, 0.035, 0.04, 0, [0.42, 0.42, 0.44], null, false, IN);
        }
      } }],
    ['pelektricni', 'ELEKTRICNI', 'Električni fastback crossover: brez maske, svetlobni trak spredaj in zadaj.', { deli: dElektricni, ph: { trunk: 0.13 }, paint: 0x7fc8c2, roof: 0x9a9da3, L: 4.75, W: 1.92, H: 1.62, rw: 0.37, wb: 2.9, clr: 0.22, B: 1.05, noseH: 0.76, hoodH: 0.95, tailH: 1.0, cowl: 1.0, rc: 0.3, rr: 0.7, grille: 'none', intake: 'small', hlH: 0.045, hlIn: 0.3, tlBar: 1, handle: 1, rim: 0x9ca1a6, snd: 'ev', kw: 150, mass: 1900 }],
    ['plimuzina', 'LIMUZINA', 'Dolga limuzina z ločenim prtljažnikom in kromirano linijo oken.', { deli: dLimuzina, deliOwn: ['antena'], paint: 0xa33a4a, L: 4.85, W: 1.84, H: 1.45, wb: 2.9, rw: 0.34, B: 0.97, noseH: 0.74, hoodH: 0.92, tailH: 1.0, cowl: 1.25, ws: 0.95, rc: 0.85, rr: 1.15, hlH: 0.1, grille: 'slot', quarter: 1, chromeLine: 1, handle: 1, tlFlat: 1, spokes: 10, fog: 1, intake: 'wide', snd: 'diesel', kw: 110, mass: 1500 }],
  ];
  for (const [id, name, desc, o] of C) mk(id, name, desc, o);
  if (typeof window !== 'undefined') window.PROMET_SPECS = C.map(([id, name, desc, o]) => ({ id, name, paint: o.paint, L: o.L, W: o.W, H: o.H, wb: o.wb || 2.6 }));
})();
