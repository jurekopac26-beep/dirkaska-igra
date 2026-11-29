/* Vehicles of the traffic (promet): 12 everyday cars as kit defs at the race cars' detail (invented; no real model). One generator, mk(s):
   the sections from a few proportions (length, width, height, wheelbase, belt, bonnet, screen, roof's end, deck), the details by flags. */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  const D = { L: 4.2, W: 1.8, H: 1.5, rw: 0.33, fo: 0, wb: 2.6, B: 0.98, cowl: 1.15, ws: 0.78, rr: 0.32, rc: 0.12, noseH: 0.74, hoodH: 0.93, tailH: 0.92,
    clr: 0.2, cabW: 0.9, hlH: 0.085, hlIn: 0.46, tlH: 0.12, spoiler: 1, tlWrap: 0.14, spokes: 5, grille: 'wide', handle: 0, d2: 0.9 };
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
      id, name, cat: 'mali', drive: 'FF', desc,
      phys: { mass: s.mass || 1300, a, b, kI: 1.15, kw: s.kw || 90, redline: s.snd === 'diesel' ? 4800 : 6300, idle: 800, gears: [3.4, 2.0, 1.4, 1.05, 0.85, 0.72], final: 3.9,
        rw: s.rw, cDrag: s.cd || 0.33, len: L, wid: W, steerMax: 0.62 },
      arc: { amax: 1.5, kv: 2.0, rmin: 4.4 },
      csp: { bx: 0.1, coast: -0.07, thr: -0.01, liftP: 0, pwr: 0.03, out: 1, turn: 1, w: 1 },
      stats: { power: 3, grip: 4, weight: 5, drift: 3 },
      price: 25000, pk: 'ta1', field: [id],
      snd: { kind: s.snd || 'i4', hz: 0.9, loud: 0.8 },
      parts: { set: 'car', ht: H, y0: s.clr, drop: ['fenderL', 'fenderR', 'quarterL', 'quarterR'],   // (as KOLIBRI's: the fenders dent, never come off)
        extra: {
          headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 1.0, lz: r3(-hlZ / (W / 2)), y: hlY },
          headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 1.0, lz: r3(hlZ / (W / 2)), y: hlY },
          tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.2, h: 0.08, lx: -1.0, lz: r3(-tlZ / (W / 2)), y: tlY },
          tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.2, h: 0.08, lx: -1.0, lz: r3(tlZ / (W / 2)), y: tlY },
          wiperFront: { z: 0, th: 0.65, m: 0.5, r: 0.45, h: 0.03, lx: r3((xCowl - 0.03) / N), lz: -0.09, y: r3(hd + 0.02) },
        },
        over: { trunk: { lx: r3(sedan ? (T + s.rc * 0.5) / N : -0.95), y: r3(yHatch) }, hood: { lx: r3((N + xCowl) / 2 / N), y: r3(hd - 0.06) },
          doorL: { lx: r3((x0 + xB) / 2 / N) }, doorR: { lx: r3((x0 + xB) / 2 / N) }, mirrorL: { lx: r3((xCowl - 0.12) / N) }, mirrorR: { lx: r3((xCowl - 0.12) / N) },
          bumperF: { lx: 0.97, y: r3(ybE + 0.1) }, bumperR: { lx: -0.98, y: r3(ybE + 0.08) } } },
      look: {
        body: { len: L, wid: W, roofY: H, door: [x0, xB], lamps: [[r3(N + 0.007), hlY, hlZ], [r3(T - 0.007), tlY, tlZ]], bumpY: [bumpY, r3(ybE + 0.4 * (s.tailH - 0.1 - ybE))],
          secs, eye: { x: r3(xB + 0.35), y: r3(s.B + 0.16) } },
        wheels: { style: 'std', spokes: s.spokes, w: r3(0.62 * s.rw), rim: s.rim ? rgb(s.rim) : [0.74, 0.76, 0.79], cap: [0.5, 0.52, 0.55], gap: 0.04, ...(s.wface ? { face: s.wface } : {}) },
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
            K.rect(xB + 0.24, s.B - 0.1, sd * (w + 0.008), 0.16, 0.03, hc, { dir: dz, host: sd < 0 ? 'doorL' : 'doorR' });
            if (!s.twoDoor) K.rect(xRD + 0.22, s.B - 0.1, sd * (w + 0.008), 0.16, 0.03, hc, { dir: dz, host: 'body' });
            K.rect(r3(a - 0.32), r3(2 * s.rw + 0.06), sd * (w + 0.012), 0.06, 0.022, K.rgb(0xff9a1e), { dir: dz, host: 'body' });
          }
          // the roof rails
          if (s.rails) { const RC = K.rgb(s.rails); for (const sd of [-1, 1]) { const z = sd * (wt - 0.07);
            K.bar([xRoofR + 0.08, H - 0.06, z], [xScr - 0.1, H - 0.03, z], 0.018, RC, { n: 5 });
            for (const x of [xRoofR + 0.1, xScr - 0.12]) K.box(x, H - 0.09, z, 0.08, 0.06, 0.03, 0, RC); } }
          // the nose: the head lamps on its corners in black surrounds, the grille between them (by its kind)
          const xN = N + 0.006;
          for (const sd of [-1, 1]) { const hp = sd < 0 ? 'headL' : 'headR';
            if (s.round) { K.rect(N + 0.003, hlY, sd * hlZ, s.hlH * 2 + 0.05, s.hlH * 2 + 0.05, BL, { part: hp });
              K.headLamp(xN, hlY, sd * hlZ, s.hlH, { ring: CH, host: hp }); }
            else { K.rect(N + 0.003, hlY, sd * hlZ, hlW + 0.04, s.hlH + 0.03, BL, { part: hp });
              K.headLamp(xN, hlY, sd * hlZ, 0.05, { shape: 'rect', w: hlW, h: s.hlH, ring: null, host: hp }); }
          }
          const gw = 2 * (hlZ - hlW / 2) - 0.06;
          if (s.grille === 'wide') K.grille(N + 0.004, hlY, 0, gw, Math.max(0.06, s.hlH * 0.8), { slats: 2, frame: CH, frameH: 0.008 });
          else if (s.grille === 'slot') K.rect(N + 0.004, hlY + 0.01, 0, gw, 0.03, BL);
          else if (s.grille === 'big') K.grille(N + 0.004, hlY - 0.06, 0, gw + 0.1, 0.2, { slats: 4, frame: CH, frameH: 0.01, box: true });
          else K.rect(N + 0.004, hlY, 0, gw, 0.012, K.lampHead);   // (the light bar of the electric one)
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
            if (s.skid || s.clad) K.box(N - 0.06, ybE - 0.04, 0, 0.12, 0.06, w * 1.6, 0, s.skid ? K.rgb(0xb9bec4) : CLAD);
          }, { hinge: [[N - 0.05, ybE + 0.1, -w + 0.2], [N - 0.05, ybE + 0.1, w - 0.2]] });
          // the tail: the lamps on its corners (each its own part), a piece of each round the corner, the strip between them
          for (const sd of [-1, 1]) { const tp = sd < 0 ? 'tailL' : 'tailR';
            K.rect(T - 0.004, tlY, sd * tlZ, 0.38, s.tlH + 0.035, BL, { dir: '-x', part: tp });
            K.tailLamp(T - 0.008, tlY, sd * tlZ, 0.34, s.tlH, { host: tp });
            K.rect(T + 0.06 + s.tlWrap / 2, tlY, sd * (w - 0.025), s.tlWrap, s.tlH, K.rgb(0xb8221c), { dir: sd < 0 ? '-z' : 'z', host: tp });
          }
          if (s.tlBar) K.tailLamp(T - 0.008, tlY, 0, 2 * (tlZ - 0.17) - 0.02, 0.035, {});
          K.rect(T - 0.006, r3((ybE + s.tailH) / 2), 0, 0.5, 0.11, K.rgb(0xf8f9fa), { dir: '-x', part: sedan ? 'bumperR' : 'trunk' });
          // the rear bumper: dark valance, the reflectors, the pipe
          K.part('bumperR', () => {
            K.box(T + 0.05, ybE - 0.04, 0, 0.12, 0.09, w * 1.6, 0, s.clad ? CLAD : DK);
            for (const sd of [-1, 1]) K.rect(T - 0.004, ybE + 0.08, sd * (w - 0.2), 0.12, 0.025, K.rgb(0x9a1a16), { dir: '-x' });
            if (s.snd !== 'ev') K.exhaust(T - 0.01, ybE - 0.02, -(w - 0.35), 0.03, 0.12, { dir: -1 });
          }, { hinge: [[T + 0.05, ybE + 0.1, -w + 0.2], [T + 0.05, ybE + 0.1, w - 0.2]] });
          // the hatch's wiper, the spoiler over the glass
          if (!sedan) { const g0 = [T + Math.max(0.06, s.rc / 2), s.tailH + 0.08], g1 = [xRoofR, H - 0.1], at = (f) => [g0[0] + (g1[0] - g0[0]) * f, g0[1] + (g1[1] - g0[1]) * f + 0.015];
            const p0 = at(0.12), p1 = at(0.55); K.bar([p0[0], p0[1], 0], [p1[0], p1[1], -0.36], 0.01, BL, { n: 4, part: 'trunk' }); }
          if (s.spoiler && !sedan) K.wingPlank(xRoofR + 0.06, H - 0.08, xRoofR - 0.2, H - 0.13, 0.03, -(wt - 0.04), wt - 0.04, s.roof ? ROOF : P, { part: 'trunk' });
          if (s.wing) { for (const sd of [-1, 1]) K.endplate([[T + 0.12, s.tailH + 0.03], [T + 0.3, s.tailH + 0.03], [T + 0.2, s.tailH + 0.15], [T + 0.08, s.tailH + 0.15]], sd * (w - 0.18), 0.02, BL, { part: 'trunk' });
            K.wingPlank(T + 0.24, s.tailH + 0.15, T + 0.03, s.tailH + 0.17, 0.03, -(w - 0.12), w - 0.12, BL, { part: 'trunk' }); }
          if (s.spare) { const yS = r3((ybE + s.tailH) / 2 + 0.08); K.tyre(T - 0.13, yS, 0, { axis: 'x', face: -1, r: s.rw * 0.95, part: 'trunk' }); }
          if (s.rack) { const RC = K.rgb(s.rack); for (const x of [xRoofR + 0.15, xScr - 0.15]) K.bar([x, H + 0.04, -(wt - 0.05)], [x, H + 0.04, wt - 0.05], 0.016, RC, { n: 4 });
            for (const sd of [-1, 1]) K.bar([xRoofR + 0.1, H + 0.05, sd * (wt - 0.05)], [xScr - 0.1, H + 0.05, sd * (wt - 0.05)], 0.018, RC, { n: 4 }); }
          // the mirrors, the wipers
          for (const sd of [-1, 1]) K.mirror(r3(xCowl - 0.14), r3(s.B + 0.03), sd * (w + 0.06), { col: s.mirror ? K.rgb(s.mirror) : (s.pillars ? ROOF : P) });
          for (const z of [-0.36, 0.2]) K.bar([xCowl - 0.02, hd + 0.02, z - 0.26], [xCowl - 0.07, hd + 0.05, z + 0.26], 0.01, BL, { n: 4, part: 'wiperFront' });
          K.hinge('hood', [xCowl + 0.02, hd - 0.01, -0.6], [xCowl + 0.02, hd - 0.01, 0.6]);
          if (sedan) K.hinge('trunk', [T + s.rc - 0.02, s.tailH + 0.05, -0.6], [T + s.rc - 0.02, s.tailH + 0.05, 0.6]);
          else K.hinge('trunk', [xRoofR, H - 0.1, -0.6], [xRoofR, H - 0.1, 0.6]);
          K.hinge('doorL', [x0, 0.4, -w], [x0, s.B - 0.1, -w]); K.hinge('doorR', [x0, 0.4, w], [x0, s.B - 0.1, w]);
          // inside: the seats, the dashboard, the transverse engine in the bay
          const SC = s.seatCol ? K.rgb(s.seatCol) : undefined;   // (s.seatCol: the seats' colour, else the kit's)
          for (const sd of [-1, 1]) K.seat(xB + 0.32, s.clr + 0.3, sd * 0.37, { w: 0.5, back: 0.7, col: SC });
          K.seat(xB - 0.5, s.clr + 0.27, 0, { w: 1.25, back: 0.6, col: SC });
          K.box(xCowl - 0.25, s.clr + 0.42, 0, 0.3, 0.24, 1.5, 0, DK, null, false, { inner: true, part: 'body' });
          K.engine(a + 0.35, s.clr + 0.18, 0, { l: 0.5, w: 0.62, h: 0.46 });
          // s.x (a vehicle's own details, in its row of C): called last with the places above
          if (s.x) s.x(K, { s, N, T, w, wt, hd, nh, ybE, ybM, hlY, hlZ, hlW, tlY, tlZ, xCowl, xScr, xRoofR, x0, xB, xRD, XA, XB, a, b, P, ROOF, CH, BL, DK, CLAD, Lf, DC });
        },
      },
    };
    VEHICLE_DEFS.push(def);
  }
  const C = [
    ['pmestni', 'MESTNI', 'Mikro mestni avto: kratek, visok in škatlast, s kratkim nosom.', { paint: 0xf0f1ee, L: 3.6, W: 1.66, H: 1.64, wb: 2.42, rw: 0.3, cowl: 0.72, ws: 0.9, rr: 0.1, rc: 0.04, B: 1.0, noseH: 0.78, hoodH: 0.96, tailH: 1.0, hlH: 0.1, hlIn: 0.5, grille: 'slot', intake: 'small', spoiler: 0, spokes: 4, snd: 'i3', kw: 51, mass: 950 }],
    ['pobli', 'OBLI', 'Majhen obel hatch z dolgim zaobljenim nosom in močno nagnjenim zadkom.', { paint: 0xd23a2a, L: 3.95, W: 1.74, H: 1.44, wb: 2.5, cowl: 1.0, ws: 0.85, rr: 0.45, rc: 0.1, hlIn: 0.5, grille: 'slot', intake: 'side', B: 0.95, spokes: 6, snd: 'i3', kw: 70, mass: 1150 }],
    ['pkompaktnix', 'KOMPAKT X', 'Kompaktni crossover z obrobami blatnikov in strešnimi letvami.', { paint: 0x2f6fc4, L: 4.23, W: 1.82, H: 1.57, rw: 0.35, clr: 0.24, B: 1.05, noseH: 0.8, hoodH: 0.99, tailH: 0.99, clad: 1, cladH: 0.18, roof: 0x9a9da3, pillars: 1, rails: 0x2b2e33, grille: 'big', intake: 'bar', kw: 110, mass: 1400 }],
    ['pdruzinski', 'ENOPROSTOREC', 'Enoprostorec: visok, dolg, s kratkim nosom in drsnimi zadnjimi vrati.', { paint: 0xc9b37e, L: 4.65, W: 1.86, H: 1.78, rw: 0.34, wb: 2.85, clr: 0.18, cowl: 0.7, ws: 1.15, rr: 0.18, rc: 0.06, B: 1.08, noseH: 0.8, hoodH: 1.05, tailH: 1.05, cabW: 0.92, quarter: 1, slide: 1, rails: 0xc8ccd0, grille: 'wide', intake: 'wide', spokes: 10, snd: 'diesel', kw: 110, mass: 1700 }],
    ['pkompaktni', 'KARAVAN', 'Dolg nizek karavan s ploščato streho do konca in zadnjim stranskim oknom.', { paint: 0x7d5fa6, L: 4.65, W: 1.8, H: 1.48, wb: 2.7, B: 0.97, cowl: 1.1, ws: 0.82, rc: 0.06, rr: 0.12, quarter: 1, rails: 0xc8ccd0, grille: 'slot', hlH: 0.07, tlBar: 1, spoiler: 1, intake: 'wide', spokes: 10, snd: 'diesel', kw: 96, mass: 1450 }],
    ['pmalix', 'MALI X', 'Majhen crossover z dvobarvno streho in zaščito spodaj.', { paint: 0x9a5b33, L: 4.05, W: 1.77, H: 1.6, rw: 0.35, clr: 0.24, B: 1.05, noseH: 0.8, hoodH: 0.99, tailH: 1.0, clad: 1, cladH: 0.2, roof: 0xe9e7e2, pillars: 1, fog: 1, skid: 1, spokes: 6, intake: 'small', snd: 'i3', kw: 81, mass: 1250 }],
    ['postri', 'OSTRI', 'Nizek športni kupe: dvoje vrat, dolg pokrov motorja, krilo zadaj.', { paint: 0xe9b81c, L: 4.2, W: 1.82, H: 1.3, wb: 2.55, rw: 0.33, clr: 0.15, cowl: 1.4, ws: 0.95, rr: 0.5, rc: 0.12, B: 0.86, noseH: 0.62, hoodH: 0.8, tailH: 0.86, twoDoor: 1, door1: 1.25, hlH: 0.055, hlIn: 0.42, grille: 'slot', intake: 'big', tlWrap: 0.22, spoiler: 0, wing: 1, roof: 0x6b6e73, spokes: 5, kw: 150, mass: 1250 }],
    ['pkupex', 'KUPE X', 'Kupejevski crossover s spuščeno streho in sivo zgornjo polovico.', { paint: 0xd8701e, roof: 0x6b6e73, pillars: 1, L: 4.3, W: 1.77, H: 1.55, rw: 0.35, clr: 0.23, B: 1.03, noseH: 0.79, hoodH: 0.97, tailH: 0.98, rc: 0.25, rr: 0.62, clad: 1, cladH: 0.17, grille: 'slot', intake: 'bar', tlBar: 1, snd: 'hybrid', kw: 105, mass: 1450 }],
    ['pterenec', 'TERENEC', 'Škatlast terenec z okroglimi žarometi in rezervnim kolesom zadaj.', { paint: 0x5d7a3a, L: 4.3, W: 1.82, H: 1.82, rw: 0.38, clr: 0.32, cowl: 1.0, ws: 0.5, rr: 0.1, rc: 0.04, B: 1.14, noseH: 0.95, hoodH: 1.1, tailH: 1.12, cabW: 0.92, clad: 1, cladH: 0.22, rack: 0x2b2e33, round: 1, hlIn: 0.6, hlH: 0.09, grille: 'big', intake: 'bar', quarter: 1, spare: 1, spoiler: 0, spokes: 6, snd: 'diesel', kw: 96, mass: 1650 }],
    ['pokrogli', 'OKROGLI', 'Retro mali avto: kratek, z okroglimi žarometi, belo streho in kromirano linijo.', { paint: 0xb9c8d6, roof: 0xf2f0ea, L: 3.65, W: 1.7, H: 1.48, wb: 2.44, cowl: 0.9, ws: 0.8, B: 0.98, cabW: 0.92, hlIn: 0.55, hlH: 0.09, round: 1, grille: 'slot', intake: 'small', rc: 0.1, rr: 0.2, chromeLine: 1, spokes: 8, mirror: 0xf2f0ea, spoiler: 0, kw: 75, mass: 1150,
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
            if (ov) { K.box(x + sx * 0.035, y - 0.07, sd * 0.32, 0.05, 0.17, 0.055, 0, CH); K.rect(x + sx * 0.061, y + 0.01, sd * 0.32, 0.04, 0.03, RUB, { dir: sx > 0 ? 'x' : '-x' }); } } });
        blade(N + 0.03, 1, 'bumperF', 1); blade(T - 0.03, -1, 'bumperR', 1);
        K.grille(N + 0.008, hlY - 0.005, 0, 2 * (hlZ - s.hlH - 0.045), 0.13, { slats: 3, slatCol: CH, slatH: 0.01, frame: CH, frameH: 0.012, part: 'bumperF' });
        for (const sd of [-1, 1]) { const hp = sd < 0 ? 'headL' : 'headR', tp = sd < 0 ? 'tailL' : 'tailR', dz = sd < 0 ? '-z' : 'z';
          K.discX(N + 0.004, hlY - 0.17, sd * hlZ, 0.04, 10, K.rgb(0xff9a1e), 1, { part: hp });
          K.discX(N + 0.002, hlY - 0.17, sd * hlZ, 0.048, 10, CH, 1, { part: hp });
          K.rect(T - 0.012, tlY - 0.11, sd * tlZ, 0.12, 0.05, K.rgb(0xeef0f0), { dir: '-x', host: tp });
          for (const z of [0.22, 0.4]) DC.top([[xCowl + 0.06, sd * z - 0.006], [N - 0.22, sd * z - 0.006], [N - 0.22, sd * z + 0.006], [xCowl + 0.06, sd * z + 0.006]], K.shade(P, 0.78), 0.003); }
        K.rect(r3(XA - 0.22), r3(ybE + 0.5), w + 0.012, 0.1, 0.1, CH, { dir: 'z', host: 'body' });
        K.rect(r3(XA - 0.22), r3(ybE + 0.5), w + 0.014, 0.07, 0.07, K.shade(P, 0.8), { dir: 'z', host: 'body' });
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
          K.rect(T - 0.034, tlY, sd * (tlZ + 0.115), 0.1, s.tlH - 0.01, K.rgb(0xff9a1e), { dir: '-x', host: sd < 0 ? 'tailL' : 'tailR' }); }
        DC.band([[xRD + 0.05, 0.955], [xScr + 0.05, 0.955], [xScr + 0.05, 1], [xRD + 0.05, 1]], CH, null, 0.012);
        K.bar([xCowl + 0.005, hd + 0.005, -(wt(xCowl) - 0.05)], [xCowl + 0.005, hd + 0.005, wt(xCowl) - 0.05], 0.009, RUB, { n: 4, part: 'body' });
        const xA = r3(xCowl + 0.14), zA = r3(wt(xA) - 0.03), yA = r3(DC.topY(xA, zA));
        K.bar([xA, yA, zA], [xA - 0.24, yA + 0.72, zA], 0.005, CH, { n: 4, r2: 0.003, part: 'body' });
        // Visoki: the lamps' insides (the head lamps' bulb and flutes, the tail lamps' cells), the mesh of the grille and of the intake,
        // the plates' frames and their characters, the locks by the handles, the wipers' blades and pivots, the exhaust's tip, the
        // rubbers round the side glass, the aerial's foot; inside the mirror under the roof, the gear lever and the handbrake
        if (K.hi) {
          const LENS = [0.84, 0.89, 0.92], CELL = [0.55, 0.1, 0.08], CHAR = [0.16, 0.17, 0.2], MESH = [0.32, 0.33, 0.35];
          for (const sd of [-1, 1]) { const hp = sd < 0 ? 'headL' : 'headR', tp = sd < 0 ? 'tailL' : 'tailR', z = sd * hlZ;
            K.discX(N + 0.012, hlY, z, 0.024, 8, [0.95, 0.95, 0.9], 1, { part: hp });
            for (const d of [-0.035, 0.035]) { K.rect(N + 0.011, hlY + d, z, s.hlH * 1.5, 0.004, LENS, { part: hp }); K.rect(N + 0.011, hlY, z + d, 0.004, s.hlH * 1.5, LENS, { part: hp }); }
            K.rect(T - 0.035, tlY, sd * (tlZ + 0.06), 0.008, s.tlH, CELL, { dir: '-x', host: tp });
            K.rect(T - 0.035, tlY, sd * (tlZ - 0.055), 0.008, s.tlH, CELL, { dir: '-x', host: tp });
            K.rect(T - 0.035, tlY, sd * (tlZ - 0.055), 0.22, 0.006, CELL, { dir: '-x', host: tp });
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
    ['pelektricni', 'ELEKTRICNI', 'Električni fastback crossover: brez maske, svetlobni trak spredaj in zadaj.', { paint: 0x7fc8c2, roof: 0x9a9da3, L: 4.75, W: 1.92, H: 1.62, rw: 0.37, wb: 2.9, clr: 0.22, B: 1.05, noseH: 0.76, hoodH: 0.95, tailH: 1.0, cowl: 1.0, rc: 0.3, rr: 0.7, grille: 'none', intake: 'small', hlH: 0.045, hlIn: 0.3, tlBar: 1, handle: 1, rim: 0x9ca1a6, snd: 'ev', kw: 150, mass: 1900 }],
    ['plimuzina', 'LIMUZINA', 'Dolga limuzina z ločenim prtljažnikom in kromirano linijo oken.', { paint: 0xa33a4a, L: 4.85, W: 1.84, H: 1.45, wb: 2.9, rw: 0.34, B: 0.97, noseH: 0.74, hoodH: 0.92, tailH: 1.0, cowl: 1.25, ws: 0.95, rc: 0.85, rr: 1.15, quarter: 1, chromeLine: 1, handle: 1, spokes: 10, fog: 1, intake: 'wide', snd: 'diesel', kw: 110, mass: 1500 }],
  ];
  for (const [id, name, desc, o] of C) mk(id, name, desc, o);
  if (typeof window !== 'undefined') window.PROMET_SPECS = C.map(([id, name, desc, o]) => ({ id, name, paint: o.paint, L: o.L, W: o.W, H: o.H, wb: o.wb || 2.6 }));
})();
