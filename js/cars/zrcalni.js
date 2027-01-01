/* Vehicle 'zrcalni' — ZRCALNI VLAK: a road train (docs/zrcalni-vlak.md). A silver bonneted off-road tractor (the KAMEN PUŠČAVA's cab and
   running gear, its service body off: a fifth wheel over its rear axle, two chrome stacks behind the cab, the grille guard), a
   mirror-polished stainless tank semi-trailer on its fifth wheel, a dolly behind that one (a B-dolly:
   two drawbars hold it in line with the first tank; its own fifth wheel) and a second mirror tank on the dolly. Two joints: the tractor's
   fifth wheel and the dolly's (Core: tlStep, model.trailer and its next). The tanks' mirror is no live mirror: the picture has the sky,
   the horizon and the ground baked in it (paint), and the renderer mixes in its sky's reflection (trailer.look.mirror: the race's
   environment map, js/render.js tlBuild) only where the picture is the tank's skin; no draw calls more.
   Tractor L 6.30 W 2.50 H 3.30 (the garage's clearance: its door's bar and its lamps hang at 3.46 m, no part of a car above 3.3 m); each tank trailer L 11.40 W 2.50 H 3.62, its kingpin 0.90 behind its front, two axles 7.4 and 8.7 m
   behind its kingpin; the dolly's fifth wheel 12.6 m behind the first kingpin, its axles at 12.0 and 13.2 m; the train ~25 m (m). */
var VEHICLE_DEFS = VEHICLE_DEFS || [];
(function () {
  'use strict';
  // the garage's head lamp outline (as the KAMEN's: u out from the car's middle, v up; metres round z 0.96, y 1.36)
  const LAMP = [[-0.17, -0.075], [0.17, -0.075], [0.17, 0.075], [-0.17, 0.075]];

  // ---- a tank trailer: its size (m: x from its kingpin, its middle yc above the ground, half its height ry, half its width rz), its hoops ----
  const TK = { x0: -10.15, x1: 0.55, yc: 2.52, ry: 1.0, rz: 1.12, dome: 0.3 };
  const HOOPS = [-0.6, -2.7, -4.8, -6.9, -9.0], COVERS = [-1.6, -4.6, -7.8];
  const DOLLY = { k: -12.6, ax: [-12.0, -13.2] };   // (the B-dolly behind the first tank: its fifth wheel, its axles, from the first kingpin)
  // the picture (1024 x 512 px): the skin (x0 to x1 along; around from the bottom up the +z side, over the top, down the -z side), the domed
  // ends (as seen from outside), the catwalk's grating, the bumper's label
  const PIC = { skin: [0, 0, 1024, 380], end: [0, 384, 128, 512], grate: [128, 384, 1016, 448], label: [128, 448, 672, 512] };
  const lcg = (s) => () => (s = (Math.imul(s, 1664525) + 1013904223) >>> 0) / 4294967296;   // (its own numbers: the same picture every time)
  const mixc = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
  const css = (c, a) => 'rgba(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ',' + (a == null ? 1 : a) + ')';
  // what a polished tank shows at a point whose normal looks el up (-1 down .. 1 up; a viewer level with it): the sky above (pale at the
  // horizon, blue overhead), a bright line at the horizon, the far hills dark under it, the road and its verge below, darker straight down
  const SKY0 = [222, 232, 240], SKY1 = [118, 158, 214], HOR = [246, 248, 250], HILL = [58, 66, 62], ROAD = [104, 102, 98], LOW = [52, 50, 48];
  function seen(el) {
    const r = Math.sin(el * Math.PI / 2) * 2;   // (the reflected ray's height: twice the normal's)
    if (r > 0.06) return mixc(SKY0, SKY1, Math.min(1, (r - 0.06) / 1.3));
    if (r > 0) return mixc(HOR, SKY0, r / 0.06);
    if (r > -0.12) return mixc(HILL, mixc(HILL, ROAD, 0.3), -r / 0.12);
    return mixc(ROAD, LOW, Math.min(1, (-r - 0.12) / 1.0));
  }
  function paint(g) {
    const rnd = lcg(20261105), r = (a, b) => a + (b - a) * rnd(), TAU = Math.PI * 2;
    const [S0, S1, S2, S3] = PIC.skin, SH = S3 - S1;
    // the skin: row by row, what the polish shows at that angle round the tank (f 0 the bottom, pi the top)
    for (let y = S1; y < S3; y++) { const f = (y - S1 + 0.5) / SH * TAU, el = -Math.cos(f); g.fillStyle = css(seen(Math.asin(el) / (Math.PI / 2))); g.fillRect(S0, y, S2 - S0, 1); }
    // the far tree line and hills in the dark band (both sides: just under the horizon line), a few posts, the polish's long faint streaks
    for (const side of [1, -1]) {
      const yh = S1 + SH * (side > 0 ? 0.5 - 0.055 : 0.5 + 0.055), dn = side > 0 ? -1 : 1;
      g.fillStyle = css([44, 52, 48], 0.85);
      for (let x = S0; x < S2; x += 4) { const h = 2 + 5 * Math.abs(Math.sin(x * 0.013 + side)) + r(0, 3); g.fillRect(x, side > 0 ? yh - h : yh, 4, h); }
      g.fillStyle = css([30, 32, 30], 0.6);
      for (let i = 0; i < 18; i++) { const x = r(S0, S2); g.fillRect(x, side > 0 ? yh - r(10, 18) : yh, 2, r(10, 18)); }
      void dn;
    }
    for (let i = 0; i < 260; i++) { g.fillStyle = css(rnd() < 0.5 ? [255, 255, 255] : [40, 44, 50], r(0.03, 0.09)); g.fillRect(S0, r(S1, S3), S2 - S0, r(1, 3)); }
    // the welded seams round the tank between its hoops (faint darker lines across)
    g.fillStyle = css([70, 74, 80], 0.35);
    const LEN = TK.x1 - TK.x0, PX = (x) => S0 + (x - TK.x0) / LEN * (S2 - S0);
    for (const x of [-1.65, -3.75, -5.85, -7.95]) g.fillRect(PX(x) - 1, S1, 2, SH);
    // the ends (domes): the sky round their rim, the road and the follower dark in their middle
    const [E0, E1, E2, E3] = PIC.end, ec = [(E0 + E2) / 2, (E1 + E3) / 2], ER = (E2 - E0) / 2;
    const gr = g.createRadialGradient(ec[0], ec[1] - ER * 0.2, ER * 0.05, ec[0], ec[1], ER);
    gr.addColorStop(0, css([80, 80, 82])); gr.addColorStop(0.55, css([150, 156, 162])); gr.addColorStop(0.8, css(SKY0)); gr.addColorStop(1, css([200, 210, 220]));
    g.fillStyle = gr; g.fillRect(E0, E1, E2 - E0, E3 - E1);
    g.fillStyle = css(HILL, 0.8); g.fillRect(E0, ec[1] + ER * 0.08, E2 - E0, ER * 0.1);
    // the catwalk's grating: dark aluminium checker
    const [G0, G1, G2, G3] = PIC.grate;
    g.fillStyle = '#5d6168'; g.fillRect(G0, G1, G2 - G0, G3 - G1);
    g.fillStyle = '#3a3d42'; for (let x = G0; x < G2; x += 6) for (let y = G1; y < G3; y += 6) if (((x - G0) / 6 + (y - G1) / 6) % 2 === 0) g.fillRect(x, y, 3, 3);
    // the bumper's label: generic, no brand
    const [L0, L1, L2, L3] = PIC.label;
    g.fillStyle = '#c9cdd2'; g.fillRect(L0, L1, L2 - L0, L3 - L1);
    for (let x = L0; x < L2; x += 48) { g.fillStyle = '#b3201c'; g.beginPath(); g.moveTo(x, L3); g.lineTo(x + 24, L1); g.lineTo(x + 48, L1); g.lineTo(x + 24, L3); g.fill(); }
    g.fillStyle = '#111'; g.font = 'bold 40px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillStyle = '#f2f2f2'; g.fillRect((L0 + L2) / 2 - 150, L1 + 8, 300, L3 - L1 - 16); g.fillStyle = '#111'; g.fillText('FLAMMABLE', (L0 + L2) / 2, (L1 + L3) / 2 + 2);
  }

  // ---- a tank trailer's pieces (the renderer's builder B; its metres: x forward from the kingpin, y up from the ground, z across). B.lo: 0 the
  // look (the player's trailers, the previews), 1 the light look (a rival's: fewer sides, no small parts), 2 the shadow (the shadow map only).
  // first: the first tank, with the B-dolly behind it (its drawbars, its frame, its fifth wheel, its axles: rigid to this tank)
  function tank(B, first) {
    const DK = 0x1b1c1e, STEEL = 0xb9bec5, SHINE = 0xd9dde2, AL = 0xc3c7cc, TYRE = 0x1a1a1a, RIM = 0xc8ccd2, RED = 0xb3201c, BLK = 0x121212;
    const lo = B.lo || 0, full = !lo, sh = lo === 2;
    B.tex(1024, 512, paint);
    // the frame: its rails, the kingpin's plate, the cradles under the tank
    for (const sd of [-1, 1]) B.box(-5.0, 1.33, sd * 0.5, 11.3, 0.22, 0.14, DK);
    B.box(-0.2, 1.26, 0, 2.1, 0.08, 1.9, DK);
    if (!sh) for (const x of [-0.3, -5.0, -9.6]) B.box(x, 1.54, 0, 0.3, 0.16, 1.7, DK);
    // the tank: polished, its hoops, the covers and the catwalk with its railing on top
    B.tank(TK.x0, TK.x1, TK.yc, TK.ry, TK.rz, { n: [32, 16, 10][lo], uv: PIC.skin, end: PIC.end, dome: TK.dome });
    if (!sh) for (const x of full ? HOOPS : HOOPS.filter((_, i) => i % 2 === 0)) B.hoop(x, TK.yc, TK.ry, TK.rz, full ? 0.1 : 0.14, 0.03, SHINE, { n: full ? 32 : 16, flat: !full });   // (a rival's: every other hoop, its outer face only: the phone's budget of a field of trains, browser/fleet)
    const top = TK.yc + TK.ry;
    if (!sh) {
      B.box(-4.8, top + 0.03, 0, 9.2, 0.04, 0.56, 0x5d6168, { face: '+y', uv: PIC.grate });
      for (const x of COVERS) { B.cyl([x, top, 0], [x, top + 0.2, 0], 0.3, STEEL, { n: full ? 12 : 6 }); if (full) B.cyl([x, top + 0.2, 0], [x, top + 0.24, 0], 0.33, SHINE, { n: 12 }); }
      for (const sd of [-1, 1]) { if (full) for (const x of [-0.8, -2.5, -4.2, -5.9, -7.6, -9.2]) B.box(x, top + 0.3, sd * 0.42, 0.04, 0.56, 0.04, SHINE); B.box(-5.0, top + 0.58, sd * 0.42, 8.44, 0.04, 0.04, SHINE); }
    }
    // the landing gear, the side guards (two aluminium rails), the red cabinet on the +z side (the valves' and the hoses' locker)
    if (!sh) for (const sd of [-1, 1]) { B.box(-2.2, 0.8, sd * 0.55, 0.14, 1.0, 0.14, DK); if (full) B.box(-2.2, 0.32, sd * 0.55, 0.32, 0.05, 0.32, DK); }
    if (!sh) for (const sd of [-1, 1]) for (const y of [0.62, 0.92]) B.box(-4.4, y, sd * 1.17, 3.8, 0.1, 0.04, AL);
    B.box(-5.75, 1.0, 0.88, 1.1, 0.62, 0.42, RED);
    if (full) { B.box(-5.75, 1.0, 1.095, 0.02, 0.5, 0.02, 0x7a1612); B.box(-5.45, 1.08, 1.1, 0.12, 0.04, 0.03, 0xd8d8d8); }
    // the wheels on its two axles (polished rims), the stainless mudguards over them, the mud flaps behind
    const wheels = (axs, y0) => {
      for (const ax of axs) {
        if (!sh) B.box(ax, 0.5, 0, 0.12, 0.12, 1.72, DK);
        for (const sd of [-1, 1]) {
          if (full) { B.cyl([ax, 0.5, sd * 0.86], [ax, 0.5, sd * 1.22], 0.5, TYRE, { n: 14 }); B.cyl([ax, 0.5, sd * 1.22], [ax, 0.5, sd * 1.235], 0.31, RIM, { n: 12 }); B.cyl([ax, 0.5, sd * 1.235], [ax, 0.5, sd * 1.25], 0.1, SHINE, { n: 8 }); }
          else B.cyl([ax, 0.5, sd * 0.86], [ax, 0.5, sd * 1.23], 0.5, TYRE, { n: sh ? 6 : 8, capK: RIM });
        }
      }
      const xm = (axs[0] + axs[axs.length - 1]) / 2, w = Math.abs(axs[0] - axs[axs.length - 1]) + 1.25;
      for (const sd of [-1, 1]) { B.box(xm, y0, sd * 1.04, w, 0.05, 0.44, STEEL); if (!sh) B.box(xm - w / 2 + 0.02, 0.68, sd * 1.04, 0.02, 0.8, 0.4, BLK); }
    };
    wheels([-7.4, -8.7], 1.1);
    // the rear: the underrun bar with its label, the lamps, the ladder up to the catwalk
    B.box(-10.62, 0.42, 0, 0.08, 0.2, 1.8, 0xc9cdd2, { face: '-x', uv: PIC.label });
    if (!sh) for (const sd of [-1, 1]) { B.box(-10.62, 0.42, sd * 1.06, 0.08, 0.2, 0.3, BLK); if (full) B.box(-10.5, 0.85, sd * 0.5, 0.06, 0.66, 0.08, DK); B.lamp(-10.665, 0.43, sd * 1.06, 0.12, 0.24); }
    if (full) { for (const z of [-0.2, 0.2]) B.box(-10.5, 2.1, z, 0.04, 2.6, 0.04, SHINE); for (let i = 0; i < 6; i++) B.box(-10.5, 1.2 + i * 0.42, 0, 0.04, 0.035, 0.4, SHINE); }
    if (!first) return;
    // the B-dolly: two drawbars from the tank's rear frame back to the dolly, its frame, its fifth wheel (the second kingpin's plate), its axles
    if (!sh) for (const sd of [-1, 1]) B.box((-10.4 + DOLLY.k) / 2, 1.0, sd * 0.42, Math.abs(DOLLY.k + 10.4), 0.14, 0.12, DK);
    B.box(DOLLY.k, 0.95, 0, 2.2, 0.22, 1.9, DK);
    B.box(DOLLY.k, 1.2, 0, 1.4, 0.12, 1.6, BLK);
    wheels(DOLLY.ax, 1.08);
  }
  const build1 = (B) => tank(B, true), build2 = (B) => tank(B, false);

  VEHICLE_DEFS.push({
    id: 'zrcalni', name: 'ZRCALNI VLAK', cat: 'tovornjaki', ord: 4, drive: 'AWD',
    desc: 'Cestni vlak: srebrna kabina, dve zrcalni cisterni in dolly; dva zgiba, 28 metrov.',
    phys: { mass: 7000, a: 2, b: 2.2, kI: 1.75, kw: 1000, redline: 2600, idle: 600, gears: [6, 4.7, 3.7, 2.95, 2.4, 1.95, 1.6, 1.33, 1.13, 1], final: 4.31, rw: 0.65, cDrag: 1.0, len: 6.3, wid: 2.5, steerMax: 0.55,
      tracK: 0.55, brakeK: 0.7, spinK: 0.4, loose: 1.3, looseDrag: 0.4, landV: 13, dmgK: 0.55, vLim: 140, sway: 1.6 },
    arc: { amax: 1.0, kv: 1.8, rmin: 9 },   // (as the TITAN CISTERNA's: what its axles hold with the kingpin's push, tlHoldSet)
    csp: { bx: 0.12, coast: -0.07, thr: -0.015, liftP: 0, pwr: 0.03, out: 1.1, turn: 0.7, w: 0.9, tv: 1.25 },   // (the KAMEN's AWD layer)
    stats: { power: 10, grip: 1, weight: 1, drift: 10 },
    expect: { t100: [13.32, 14.72], vmax: [133, 141], latG: [1.18, 1.31], d100: [42.0, 46.4] },   // (the train: tests/fleet.test.js, its envelope 'vlak')
    price: 90000, pk: 'open', field: ['zrcalni'], fieldN: 3,   // (3 of its own, no others: a 28 m train each, the phone's budget)
    // (its three panes (the cab's windscreen and its two door windows; no rear window, the tanks have none); core.js PANE: a big knock breaks the one
    // nearest to it, all of them broken before the vehicle is wrecked; where each is: measured on its body, #2098 K135)
    sipe: [{ id: 'W', g: 0, lx: 0.34, lz: 0, k: 'W' }, { id: 'DL', g: 2, lx: 0.18, lz: -0.9, k: 'DL' }, { id: 'DR', g: 3, lx: 0.18, lz: 0.9, k: 'DR' }],
    snd: { kind: 'diesel', hz: 0.8, turbo: 0.75, loud: 1.4 },
    partNames: { headL: 'left head lamp', headR: 'right head lamp', tailL: 'left tail lamps', tailR: 'right tail lamps', wiperFront: 'windscreen wipers' },
    parts: { set: 'truck', ht: 3.3, y0: 0.75,
      extra: {
        hood: { lx: 0.7, y: 1.48, h: 0.35 },
        headL: { z: 0, th: 0.42, corner: 0, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 0.937, lz: -0.768, y: 1.36, on: 'hood' },
        headR: { z: 0, th: 0.42, corner: 1, cth: 0.4, m: 1, r: 0.2, h: 0.06, lx: 0.937, lz: 0.768, y: 1.36, on: 'hood' },
        tailL: { z: 1, th: 0.42, corner: 2, cth: 0.4, m: 1, r: 0.22, h: 0.05, lx: -0.962, lz: -0.688, y: 1.06 },
        tailR: { z: 1, th: 0.42, corner: 3, cth: 0.4, m: 1, r: 0.22, h: 0.05, lx: -0.962, lz: 0.688, y: 1.06 },
        wiperFront: { z: 0, th: 0.65, m: 0.6, r: 0.5, h: 0.03, lx: 0.379, lz: -0.056, y: 2.27 },
      },
      over: { bumperF: { y: 1.36 }, bumperR: { y: 0.91 }, doorL: { lx: 0.204, y: 2.07 }, doorR: { lx: 0.204, y: 2.07 }, mirrorL: { lx: 0.37, y: 2.45 }, mirrorR: { lx: 0.37, y: 2.45 } },
    },
    mounts: {
      krilo: { x: -0.3, w: 0.72, part: 'body', s: 1.2, front: -0.15 },   // (its ends between the chrome stacks)
      zarometi: { x: 2.952, y0: 1.36, lean: 0, zc: 0.96, yc: 1.36, s: 0.75, hosts: ['headL', 'headR'], socket: 'host', shape: LAMP, bulge: 0, ringW: 0.008 },
      platisca: {},
      // (no aero: a steel truck bumper; no auspuh: the chrome stacks behind the cab; no
      //  prtljaznik: the fifth wheel there; no zaluzije: no rear window)
      maska: { x: 3.033, y0: 1.55, lean: 0, yc: 1.55, w: 1.24, h: 0.6, comb: 2.6, part: 'hood' },
      zmigavci: { front: { x: 2.952, y: 1.2, z: 0.98, w: 0.2, h: 0.07, part: 'hood' }, side: { x: 1.2, y: 1.9, z: 1.17, host: 'body' }, rear: { x: -3.052, y: 1.06, z: 0.56, part: 'body' } },
      relijske_luci: { bumper: [3.114, 1.0, 0.75], nose: [3.033, 1.95], intake: [3.033, 1.55, 1.24, 0.6], roof: [0.86, 0.6], pod: [3.1, 1.9, 1.52, 0.6], foot: 1.14, part: 'bumperF' },
      zadnje_luci: { x: -3.036, zc: 0.86, yc: 1.06, w: 0.26, h: 0.16, s: 0.9, shape: [[-0.12, -0.07], [0.12, -0.07], [0.12, 0.07], [-0.12, 0.07]], hosts: ['tailL', 'tailR'] },
      vlecne_kljuke: { f: [3.12, 0.93, 0.42], r: [-3.13, 0.93, 0.3] },
      lovilci_blata: { x: [1.24, -2.98], z: [0.82, 1.24], y: [1.42, 0.32], part: 'body' },
      streha: { x0: -0.1, x1: 0.75, xf: 0.6, xr: 0.1, back: -0.38, part: 'body' },
      stresna_zajemalka: { x: 0.7, z: 0, back: -0.1, part: 'body' },
      antena: { x: 0.15, z: 0.62, fin: [0.05, 0], front: [0.62, 0.66], whip: 0.45, part: 'body' },
      ogledala: { x: 1.16, y: 2.4, z: 1.245, w: 0.07, h: 0.12, d: 0.18, z0: 1.17 },
      vrata: { x: [0.06, 1.12], y: [1.37, 2.2], handle: [0.2, 2.04, 1.176, 0.18, 0.04], win: null, rub: 1.42, crease: [1.42, 1.46] },
      zavore: { s: 1 }, matice: { k: 8, r: 0.2 }, celjusti: { r: [0.15, 0.27], a: [70, 125] },
      barva: {}, zatemnitev: {}, luc_pod_avtom: {}, gume: {},
      crte: { z: [0.3, 0.5], x: [[-0.3, 0.95]], dy: 1.2, sx: [-0.36, 1.2] },
      nalepke: { side: [[0.1, 0.34], [0.9, 1.1], [-0.36, -0.05]], y: [1.75, 2.15], hood: { x: [-0.25, 0.55], z: [0.3, 0.7] }, roof: { x: [-0.3, 0.7] } },   // (hood: on the cab's roof, the main loft)
      soncni_pas: { x: [0.98, 1.03] }, zamasek: { x: -0.7, y: 0.98, z: 0.93, r: 0.05 },   // (the filler on the tank behind the cab)
      // (hidden: in the engine bay under the tilting front; the springs and dampers by the frame over the axles)
      filter_zraka: { x: 1.6, y: 1.66, z: -0.25 }, akumulator: { x: 1.4, y: 1.72, z: 0.25 }, turbo: { x: 2.25, y: 1.55, z: 0.43, twin: [-0.12, 0.02], ic: [2.95, 1.5, 0] }, cip: { x: 2.3, y: 1.72, z: -0.1 },
      vzmeti: { in: 0.55, top: 1.16, seat: 0.72 }, amortizerji: { in: 0.55, top: 1.1 }, stabilizatorji: { in: 0.5, floor: 0.94 }, dim_gum: {},
      hauba: { x0: 1.26, x1: 2.84, w: 0.62, rel: true, bulge: 1.1, part: 'hood', paint: K => K.rgb(0x0c0d0f), twin: { z: 0.585, k: 0.42, vz: 0.36, vx: 1.445 }, num: [1.63, 2.57, 0.47, 0.366], tone: { w: [0.118, 0.122, 0.133], dry: [[0.15, 0.155, 0.168], [0.095, 0.098, 0.107]], line: [0.15, 0.155, 0.168] }, top: [[1.22, 0.74, 2.06, 0.03], [2.86, 0.74, 2.03, 0.03], [3.03, 0.66, 1.91, 0.01]] },   // (as the KAMEN's: the bonnet's top on the tilting front; the tractor's black, the start number's field left open, the scoops a pair beside it, the louvres of the options with both behind it, by the cowl: under the pair they would not show)
    },
    // the first tank on the tractor's fifth wheel (Core: tlDefBad, tlStep), 11 t full; next: the second on the B-dolly's fifth wheel (its kp
    // from the first kingpin: the dolly rigid to the first tank, dax its axles, lim its fold against the first tank); look.mirror: how much of
    // the race's sky the polished skin shows (the renderer's tlBuild, only on the picture's skin and ends: uv)
    trailer: { mass: 11000, len: 11.4, wid: 2.5, ht: 3.62, f: 0.9, ax: [-7.4, -8.7], kp: [-2.0, 1.28], rw: 0.5, mu: 1.5, brk: 7.5,
      look: { build: build1, mirror: { k: 0.6, uv: [PIC.skin, PIC.end] } },
      next: { mass: 11000, len: 11.4, wid: 2.5, ht: 3.62, f: 0.9, ax: [-7.4, -8.7], kp: [DOLLY.k, 1.28], dax: DOLLY.ax, lim: 1.0, rw: 0.5, mu: 1.5, brk: 7.5,
        look: { build: build2, mirror: { k: 0.6, uv: [PIC.skin, PIC.end] } } } },
    look: {
      body: { len: 6.3, wid: 2.5, roofY: 3.05,
        secs: [[-0.38, 1.17, 1.3, 2.2, 1.08, 2.99, 0.06, 'r', 0.06],
          [0.97, 1.17, 1.3, 2.2, 1.08, 2.99, 0.06, 'gf', 0.06],
          [1.19, 1.17, 1.3, 2.2, 1.1, 2.22, 0.03, 'b', 0.06],
          [1.25, 1.15, 1.3, 2.16, 1.1, 2.18, 0.02, 'b', 0.06]],
        eye: { x: 0.5, y: 2.5, near: 0.25, tilt: 0.1, style: 'closed' },
        decalX: 2.1, decalY: 2.07, decalRz: 0, decalS: 0.9, decalPart: 'hood',   // (the start number on the bonnet)
        crush: { x0: -0.3, x1: 1.12, z: 1.06 }, cage: true },
      wheels: { style: 'knob', w: 0.42, rimK: 0.48, rim: [0.8, 0.8, 0.78], gap: 0.1 },
      regions: 'none',
      hi: true,                  // (Visoki: the wheels' and the inner block's finer parts: the underbody, the cabin, the engine bay; the shell as on Normalni)
      budget: { inner: 1400 }, budgetHi: { inner: 1750 },   // (the inner block over a big vehicle's 1200: the cabin, the straight six with its turbo, pipes, radiator and batteries, and the underbody; drawn only once the bonnet opens or a part is off)
      build(K) {
        const SILVER = K.rgb(0xc9cdd2);   // (the cab and tractor silver, whatever the paint (17. 12.: no black cars); the livery's stripe stays the player's; K.cabPaint: the HRAST's own, js/cars/hrast.js)
        const P = K.cabPaint || SILVER, S = K.strp, B = K.black, G = K.GLASS, CH = K.chrome, D = [0.15, 0.15, 0.16], FRM = [0.19, 0.19, 0.2], STL = [0.34, 0.35, 0.37];
        const AL = [0.62, 0.63, 0.62], RED = K.rgb(0xd8261c), PD = K.shade(P, 0.8);
        const side = (sd) => sd < 0 ? '-z' : 'z';
        // ---- the cab: the doors (side and window) in their parts, glass in the door and the windscreen; the roof's crown in the stripe ----
        const XD0 = 0.06, XD1 = 1.12;   // (the door's rear and front edges)
        const C = K.loft(K.body.secs, (k, e, kind, at) => {
          if (at.end) return P;
          if (e === 0 || e === 8) return D;
          const door = at.x > XD0 && at.x < XD1;
          if (kind === 'gf' && e >= 3 && e <= 5) return G;
          if (e === 2 || e === 6) return door ? G : P;
          if (e === 4 && kind === 'r') return S;
          return P;
        }, { caps: { front: { col: P, low: 'body', high: 'body', cut: 0 }, rear: { col: K.shade(P, 0.7), low: 'body', high: 'body', cut: 0 } },
          regions: ['L', 'R'].map(sd => ({ part: 'door' + sd, x: [XD0, XD1], bands: ['side', 'window'], side: sd })) });
        const CD = C.decal;
        CD.band([[XD0, 0], [XD1, 0], [XD1, 0.05], [XD0, 0.05]], B, null, 0.008);                 // the door window's frame: under it, over it, its ends
        CD.band([[XD0, 0.93], [XD1, 0.93], [XD1, 1], [XD0, 1]], B, null, 0.008);
        CD.band([[XD0, 0], [XD0 + 0.07, 0], [XD0 + 0.07, 1], [XD0, 1]], B, null, 0.009);
        CD.band([[XD1 - 0.05, 0], [XD1, 0], [XD1, 1], [XD1 - 0.05, 1]], B, null, 0.009);
        CD.side([[XD0 - 0.008, 1.37], [XD0 + 0.008, 1.37], [XD0 + 0.008, 2.2], [XD0 - 0.008, 2.2]], D, null, 0.009);   // the door's rear shut line
        CD.side([[-0.4, 1.5], [1.25, 1.5], [1.25, 1.66], [-0.4, 1.66]], S, null, 0.008);       // the livery: the stripe band along the side (the wing, the cab, the box)
        CD.side([[-0.4, 1.69], [1.25, 1.69], [1.25, 1.71], [-0.4, 1.71]], S, null, 0.008);
        for (const sd of [-1, 1]) {
          const dr = sd < 0 ? 'doorL' : 'doorR';
          K.rect(0.2, 2.04, sd * 1.176, 0.18, 0.04, B, { dir: side(sd), host: dr });               // the handle (at the door's rear edge)
          K.number(0.62, 1.95, sd * 1.178, 0.4, { dir: side(sd), w: 0.54, host: dr });           // the number on the door (over the band)
          K.hinge(dr, [XD1, 1.35, sd * 1.17], [XD1, 2.9, sd * 1.17]);
          K.bar([-0.37, 1.55, sd * 1.19], [-0.37, 2.45, sd * 1.19], 0.018, CH, { n: 4, part: 'body' });   // the grab handle behind the door
        }
        for (const z of [-0.5, 0.36]) K.bar([1.2, 2.245, z - 0.36], [1.186, 2.3, z + 0.36], 0.012, B, { n: 4, part: 'wiperFront' });   // the wipers (parked along the windscreen's base)
        K.deli('ogledala', () => { for (const sd of [-1, 1]) K.mirror(1.16, 2.5, sd * 1.43, { w: 0.07, h: 0.42, d: 0.2, col: B, arm: D, z0: sd * 1.18 }); });   // the big mirrors on their arms (the garage's: mounts.ogledala)
        // ---- the roof lamps: four round spot lamps on a bar over the windscreen (never crushed with the roof) ----
        K.part('body', () => K.deli('relijske_luci', () => {   // (the garage's rally lamps in their place: mounts.relijske_luci)
          K.box(0.86, 3.02, 0, 0.14, 0.07, 1.74, 0, D);
          for (const z of [-0.66, -0.22, 0.22, 0.66]) {
            K.cyl([0.8, 3.18, z], [0.96, 3.18, z], 0.1, D, { n: 6, capB: null });
            K.discX(0.955, 3.18, z, 0.082, 6, K.lampHead, 1);
          }
        }), { noCrush: true });
        K.part('body', () => { for (const id of ['krilo', 'streha', 'stresna_zajemalka', 'antena']) K.deli(id, () => {}); });   // (the garage's wing on the cab roof's rear edge, the sunroof, the scoop, the aerials: mounts.krilo ...; none stock)
        for (const id of ['vrata', 'crte', 'nalepke', 'soncni_pas', 'zamasek', 'celjusti']) K.deli(id, () => {});   // (stock: none)
        let zm = 0, vk = 0, lb = 0;   // (the garage's indicators, tow points, flaps fitted: the stock ones elsewhere left out too)
        // ---- the tilting front ('hood'): the wings over the front wheels (the loft cuts their tall arches, its tubs over the tyres), the
        //      bonnet over the engine with its grille, the head lamps in the wings' fronts, the black arch flares ----
        K.part('hood', () => {
          const WG = K.loft(K.secs([[1.22, 1.22, 1.08, 1.6, 1.17, 1.66, 0.005, 'b', 0.08], [2.66, 1.22, 1.08, 1.6, 1.17, 1.66, 0.005, 'b', 0.08],
            [2.95, 1.17, 1.16, 1.48, 1.1, 1.55, 0.005, 'b', 0.08]]),
            (k, e, kind, at) => at.end ? P : e === 0 || e === 8 ? (at.arch ? B : D) : P, { lining: false, floor: false, arches: [{ x: K.fx }] });
          for (const sd of [-1, 1]) {   // the stripe band on the wing's flat side over the arch, up to its belt (2.66: its taper to the nose, the belt falling to 1.48)
            const zw = (x) => sd * (1.22 - 0.05 * Math.max(0, x - 2.66) / 0.29 + 0.008), f = (q) => { const r = q.map(([x, y]) => [x, y, zw(x)]); K.face(sd > 0 ? r : r.reverse(), S); };
            f([[1.22, 1.5], [2.66, 1.5], [2.66, 1.6], [1.22, 1.6]]); f([[2.66, 1.5], [2.902, 1.5], [2.66, 1.6]]); }
          const BN = K.loft(K.secs([[1.22, 0.8, 1.45, 1.97, 0.74, 2.06, 0.03, 'b', 0.05], [2.86, 0.8, 1.4, 1.95, 0.74, 2.03, 0.03, 'b', 0.05],
            [3.03, 0.75, 1.2, 1.85, 0.66, 1.91, 0.01, 'b', 0.05]]),
            (k, e) => e === 0 || e === 8 ? null : P, { lining: false, floor: false, arches: false });   // (its bottom tuck inside the wings: none)
          K.deli('hauba', () => { for (const sd of [-1, 1]) BN.decal.top([[1.26, sd * 0.1], [2.98, sd * 0.1], [2.98, sd * 0.24], [1.26, sd * 0.24]], S, 0.008); });   // the two bonnet stripes (the garage's bonnet top in their place: mounts.hauba)
          K.deli('maska', () => K.grille(3.033, 1.55, 0, 1.24, 0.6, { slats: 6, slatCol: [0.3, 0.31, 0.33], frame: D, frameH: 0.03 }));   // (the garage's in its place: mounts.maska)
          for (const sd of [-1, 1]) { K.rect(2.6, 1.82, sd * 0.806, 0.46, 0.15, B, { dir: side(sd) }); for (const y of [1.79, 1.85]) K.rect(2.6, y, sd * 0.809, 0.44, 0.012, [0.3, 0.31, 0.33], { dir: side(sd) }); }   // the louvres in the bonnet's sides
          zm = K.deli('zmigavci', () => { for (const sd of [-1, 1]) K.rect(2.952, 1.2, sd * 0.98, 0.2, 0.07, K.rgb(0xf29a1a), { dir: 'x' }); });   // the indicators under the head lamps (the garage's: mounts.zmigavci)
          for (const sd of [-1, 1]) K.flare(K.fx, 0.75, 0.86, sd * 1.19, sd * 1.26, B, { a0: 0.72, a1: Math.PI - 0.72, n: 5 });
        }, { hinge: [[2.95, 1.15, -1.0], [2.95, 1.15, 1.0]] });
        // the head lamps in the wings' fronts, each with its black frame flat on the wing's face: parts of their own on the tilting front
        // (headL, headR); the garage's in their place, in the frame (K.deli, mounts.zarometi)
        for (const sd of [-1, 1]) K.rect(2.952, 1.36, sd * 0.96, 0.364, 0.174, B, { host: sd < 0 ? 'headL' : 'headR' });
        K.deli('zarometi', () => { for (const sd of [-1, 1]) K.headLamp(2.955, 1.36, sd * 0.96, 0.07, { shape: 'rect', w: 0.34, h: 0.15, ring: null, host: sd < 0 ? 'headL' : 'headR' }); });
        // (the mud flaps behind the front wheels hang from the cab's floor, not from the tilting front: they stay when it goes)
        lb = K.deli('lovilci_blata', () => { for (const sd of [-1, 1]) for (const dx of [-1, 1]) K.rect(1.24 + dx * 0.01, 0.86, sd * 1.02, 0.38, 0.88, B, { dir: dx < 0 ? '-x' : 'x', part: 'body' }); });   // (the garage's, front and rear: mounts.lovilci_blata)
        // ---- the steel bumper with the grille guard over the grille and the lamps, the towing hooks ----
        K.part('bumperF', () => {
          K.box(3.01, 0.86, 0, 0.22, 0.28, 2.36, 0, STL, D);
          vk = K.deli('vlecne_kljuke', () => { for (const sd of [-1, 1]) K.box(3.11, 0.93, sd * 0.42, 0.1, 0.1, 0.07, 0, RED); });   // the hooks (the garage's tow points: mounts.vlecne_kljuke)
          const GG = [0.5, 0.51, 0.53];   // (the guard's tubes: light steel against the black grille)
          for (const z of [-0.74, -0.3, 0.3, 0.74]) K.bar([3.1, 1.12, z], [3.1, 1.9, z], 0.035, GG, { n: 4 });
          K.bar([3.1, 1.9, -0.76], [3.1, 1.9, 0.76], 0.035, GG, { n: 4 });
          K.bar([3.1, 1.5, -0.76], [3.1, 1.5, 0.76], 0.035, GG, { n: 4 });
          for (const sd of [-1, 1]) K.bar([3.1, 1.5, sd * 0.74], [3.0, 1.45, sd * 1.16], 0.035, GG, { n: 4 });
        }, { hinge: [[2.92, 0.9, -1.0], [2.92, 0.9, 1.0]] });

        // ---- the fifth wheel over the rear axle (its plate, its jaws' slot, its brackets), the deck plates behind the cab ----
        K.part('body', () => {
          K.box(-2.0, 1.12, 0, 1.3, 0.16, 1.6, 0, D);
          K.box(-2.45, 1.281, 0, 0.6, 0.004, 0.12, 0, [0.05, 0.05, 0.05]);
          for (const sd of [-1, 1]) K.box(-2.0, 1.04, sd * 0.55, 0.9, 0.1, 0.14, 0, FRM);
          K.box(-1.0, 1.06, 0, 1.0, 0.04, 2.0, 0, [0.42, 0.43, 0.45]);   // (the checker deck between the cab and the fifth wheel)
        });
        // ---- two chrome stacks behind the cab ----
        K.part('body', () => {
          for (const sd of [-1, 1]) {
            K.cyl([-0.56, 1.1, sd * 0.98], [-0.56, 3.28, sd * 0.98], 0.075, CH, { n: 8, capA: null });   // (3.28 m the highest: under the garage's lamps, its door's bar)
            K.cyl([-0.56, 1.95, sd * 0.98], [-0.56, 2.85, sd * 0.98], 0.1, CH, { n: 8 });   // (their heat shields)
            K.box(-0.46, 2.3, sd * 0.98, 0.16, 0.06, 0.06, 0, D);
          }
        }, { noCrush: true });
        // (no roof rack on the cab: no spare tyre nor cans on its roof, the user's decision of 9. 11. 2026, docs/zrcalni-vlak.md)
        // ---- the frame, the axles, the drive shafts, the fuel tanks, the steps, the rear mud guards and flaps ----
        K.part('body', () => {
          for (const sd of [-1, 1]) K.box(-0.05, 0.94, sd * 0.45, 6.0, 0.24, 0.1, 0, FRM);
          for (const x of [-2.95, 2.85]) K.box(x, 0.98, 0, 0.1, 0.16, 0.8, 0, FRM);
          K.box(K.fx, 0.56, 0, 0.16, 0.16, 1.46, 0, D); K.box(K.fx, 0.44, 0, 0.36, 0.3, 0.4, 0, D);
          K.cyl([K.rx, 0.65, -0.86], [K.rx, 0.65, 0.86], 0.1, D, { n: 6 }); K.box(K.rx, 0.42, 0, 0.4, 0.4, 0.42, 0, D);
          K.cyl([1.5, 0.84, 0], [K.rx + 0.2, 0.6, 0], 0.06, D, { n: 6, capA: null, capB: null });
          K.cyl([1.5, 0.84, 0.06], [K.fx - 0.2, 0.6, 0.06], 0.06, D, { n: 6, capA: null, capB: null });
          for (const sd of [-1, 1]) K.box(-0.98, 0.7, sd * 0.72, 0.95, 0.45, 0.42, 0, AL);
          for (const sd of [-1, 1]) {
            for (const y of [0.66, 1.0]) K.box(0.72, y, sd * 1.08, 0.55, 0.05, 0.22, 0, STL);
            for (const x of [0.46, 0.98]) K.rect(x, 0.99, sd * 1.12, 0.05, 0.66, FRM, { dir: side(sd) });   // (their hangers)
            K.flare(K.rx, 0.71, 0.79, sd * 0.78, sd * 1.26, B, { a0: 0.5, a1: Math.PI - 0.1, n: 5 });
            if (!lb) for (const dx of [-1, 1]) K.rect(-2.98 + dx * 0.01, 0.62, sd * 1.03, 0.42, 0.6, B, { dir: dx < 0 ? '-x' : 'x' });   // (the mud flap behind it)
          }
        });

        // ---- the rear light bar over the frame's end: the lamp clusters (the tail lamp over the indicator, each a part of its own) ----
        K.box(-3.0, 0.94, 0, 0.1, 0.24, 2.3, 0, D);
        for (const sd of [-1, 1]) { const h = { host: sd < 0 ? 'tailL' : 'tailR' };
          K.rect(-3.052, 1.06, sd * 0.86, 0.3, 0.2, B, { dir: '-x', host: h.host });
          if (!zm && !(K.fitted && K.fitted.zadnje_luci)) K.rect(-3.056, 1.0, sd * 0.86, 0.16, 0.05, K.rgb(0xf29a1a), { dir: '-x', host: h.host });   // (under the garage's lamp none: it would cut through the lamp's glass; the lamp has its own indicator)
        }
        K.deli('zadnje_luci', () => { for (const sd of [-1, 1]) K.tailLamp(-3.055, 1.08, sd * 0.86, 0.2, 0.1, { host: sd < 0 ? 'tailL' : 'tailR' }); });   // (the garage's on the black plates: mounts.zadnje_luci)
        // ---- the rear bumper bar across the frame's end, the towing hitch, the reflectors ----
        K.part('bumperR', () => {
          K.box(-3.06, 0.84, 0, 0.14, 0.18, 2.0, 0, STL);
          if (!vk) K.box(-3.12, 0.8, 0, 0.12, 0.16, 0.22, 0, RED);
          for (const sd of [-1, 1]) K.rect(-3.131, 0.93, sd * 0.8, 0.22, 0.06, [0.85, 0.08, 0.06], { dir: '-x' });
        }, { hinge: [[-3.0, 0.9, -0.8], [-3.0, 0.9, 0.8]] });
        // ---- the underbody (the view from below): a sub-region of its own, 'dno', of the INNER block (with the cabin and the engine it fits
        //      its limit: Normalni 1400, Visoki 1750 triangles; the closed car, the shell alone, never draws it). Its plates face down only, what is
        //      round has no upper half ('half'). The finer parts (dampers, stabilisers, arms, the brake line, ribs) on Visoki only (K.hi) ----
        { const PAN = [0.085, 0.085, 0.09], PAN2 = [0.12, 0.12, 0.125], IRON = [0.2, 0.2, 0.215], EXH = [0.4, 0.38, 0.35], ALU = [0.46, 0.47, 0.49], RUB = [0.05, 0.05, 0.055], CU = [0.46, 0.33, 0.2];
          const F = K.fitted || {}, hi = !!K.hi;
          const fc = (pts, col, out) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]];
            K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col); };
          const pan = (x0, y0, x1, y1, z0, z1, col) => fc([[x0, y0, z0], [x1, y1, z0], [x1, y1, z1], [x0, y0, z1]], col, [0, -1, 0]);   // a plate facing down (its slope along x)
          const wall = (x, y0, y1, z0, z1, d, col) => fc([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], col, [d, 0, 0]);         // a plate facing along x
          const beam = (x, w, y0, y1, z0, z1, col) => { pan(x - w / 2, y0, x + w / 2, y0, z0, z1, col); for (const d of [-1, 1]) wall(x + d * w / 2, y0, y1, z0, z1, d, col); };   // a cross beam: its bottom and its two faces
          // the lower half of a pipe between two points (level across): n faces of the half circle, its ends if asked for
          const half = (a, b, r, col, n, ends) => { const dx = b[0] - a[0], dz = b[2] - a[2], l = Math.hypot(dx, dz) || 1, sx = -dz / l, sz = dx / l;
            const P0 = (p, i) => { const t = Math.PI * i / n, c = Math.cos(t) * r; return [p[0] + sx * c, p[1] - Math.sin(t) * r, p[2] + sz * c]; };
            for (let i = 0; i < n; i++) { const t = Math.PI * (i + 0.5) / n; fc([P0(a, i), P0(b, i), P0(b, i + 1), P0(a, i + 1)], col, [sx * Math.cos(t), -Math.sin(t), sz * Math.cos(t)]); }
            if (ends) for (const [p, d] of [[a, -1], [b, 1]]) { const q = []; for (let i = 0; i <= n; i++) q.push(P0(p, i)); fc(q, col, [d * dx, 0, d * dz]); } };
          const disc = (p, r, col, n, ax, d) => { const q = []; for (let i = 0; i < n; i++) { const t = 2 * Math.PI * (i + 0.5) / n, c = Math.cos(t) * r, e = Math.sin(t) * r; q.push(ax === 'z' ? [p[0] + c, p[1] + e, p[2]] : [p[0] + c, p[1], p[2] + e]); }
            fc(q, col, ax === 'z' ? [0, 0, d] : [0, d, 0]); };   // a round plate (across z or level)
          K.part('body', () => {
            // the cab's floor with its pressed ribs, the splash plates of the wings between the rails and the tyres
            for (const sd of [-1, 1]) {
              if (hi) for (const x of [0, 0.8]) pan(x - 0.05, 1.285, x + 0.05, 1.285, sd * 0.56, sd * 1.08, PAN2);
              pan(1.22, 1.17, 2.9, 1.17, sd * 0.4, sd * 0.78, PAN);
              pan(1.22, 1.17, 1.46, 1.17, sd * 0.78, sd * 1.19, PAN); pan(2.56, 1.17, 2.92, 1.17, sd * 0.78, sd * 1.15, PAN);
            }
            pan(-0.375, 1.298, 1.22, 1.298, -1.165, 1.165, PAN); pan(1.22, 1.298, 1.3, 1.298, -0.4, 0.4, PAN);
            // the frame's cross members; the engine's guard under its sump, folded up at both ends
            for (const x of [1.06, -0.24, -0.7, -1.5]) beam(x, 0.1, 0.95, 1.05, -0.4, 0.4, FRM);
            const GD = [[1.64, 0.96], [1.76, 0.86], [2.36, 0.86], [2.6, 0.95], [2.8, 0.96]];
            for (let i = 0; i < 4; i++) pan(GD[i][0], GD[i][1], GD[i + 1][0], GD[i + 1][1], -0.38, 0.38, i === 1 ? ALU : IRON);
            if (hi) for (const x of [1.92, 2.06, 2.2]) pan(x - 0.025, 0.858, x + 0.025, 0.858, -0.26, 0.26, B);   // (its cooling slots)
            // the gearbox over the rear cross member, the transfer box where the two shafts meet
            half([1.36, 1.1, 0], [0.86, 1.08, 0], hi ? 0.14 : 0.15, ALU, hi ? 4 : 3, true);
            beam(1.57, 0.17, 0.77, 0.97, -0.16, 0.2, ALU); for (const sd of [-1, 1]) fc([[1.485, 0.77, 0.02 + sd * 0.18], [1.655, 0.77, 0.02 + sd * 0.18], [1.655, 0.97, 0.02 + sd * 0.18], [1.485, 0.97, 0.02 + sd * 0.18]], ALU, [0, 0, sd]);
            // the exhaust: from the engine's side into the drum on its two hangers, back between the rails, across to both stacks (over the tanks)
            half([1.3, 1.13, 0.62], [1.3, 1.13, 0.4], 0.04, EXH, 3); half([1.3, 1.13, 0.42], [0.96, 1.05, 0.25], 0.045, EXH, 3);
            half([0.96, 1.06, 0.25], [0.12, 1.06, 0.25], 0.105, EXH, hi ? 5 : 4, true);
            half([0.12, 1.06, 0.25], [-0.56, 1.06, 0.25], 0.045, EXH, 3); half([-0.56, 1.03, -0.42], [-0.56, 1.03, 0.42], 0.05, EXH, hi ? 3 : 2);
            for (const sd of [-1, 1]) disc([-0.56, 1.1, sd * 0.98], 0.074, B, hi ? 6 : 5, 'y', -1);   // (the stacks' lower ends)
            // the shafts' joints, the long shaft's centre bearing in its yoke under the cross member
            half([1.42, 0.836, 0], [1.485, 0.839, 0], 0.085, IRON, 3, true);
            half([K.rx + 0.2, 0.6, 0], [K.rx + 0.34, 0.61, 0], 0.1, IRON, 3, true); half([K.fx - 0.32, 0.65, 0.06], [K.fx - 0.2, 0.61, 0.06], 0.1, IRON, 3, true);
            pan(-0.75, 0.61, -0.65, 0.61, -0.1, 0.1, IRON); for (const d of [-1, 1]) for (const sd of [-1, 1]) wall(-0.7 + d * 0.05, 0.61, 0.95, sd * 0.07, sd * 0.12, d, IRON);
            // the differentials' covers
            K.cyl([K.rx - 0.2, 0.62, 0], [K.rx - 0.27, 0.62, 0], 0.18, ALU, { n: hi ? 6 : 5, r2: 0.13, capA: null });
            K.cyl([K.fx + 0.18, 0.59, 0], [K.fx + 0.24, 0.59, 0], 0.14, ALU, { n: hi ? 6 : 5, r2: 0.1, capA: null });
            for (const sd of [-1, 1]) {
              // the leaf springs under the rails (two leaves, the axle's plate with its bolts, the hangers), the drums and the brake chambers
              for (const [ax, ys, yp] of [[K.fx, 0.73, 0.55], [K.rx, 0.76, 0.535]]) {
                const z0 = sd * 0.41, z1 = sd * 0.49;
                if (!F.vzmeti) {
                  const L = [[-0.55, 0.92], [-0.28, ys + 0.05], [0, ys], [0.28, ys + 0.05], [0.55, 0.92]];
                  for (let i = 0; i < 4; i++) { const [a, ya] = L[i], [b, yb] = L[i + 1]; pan(ax + a, ya, ax + b, yb, z0, z1, STL);
                    fc([[ax + a, ya, z0], [ax + b, yb, z0], [ax + b, yb + 0.05, z0], [ax + a, ya + 0.05, z0]], IRON, [0, 0, -sd]); }
                }
                pan(ax - 0.1, yp, ax + 0.1, yp, sd * 0.37, sd * 0.53, STL);
                if (ax < 0) disc([ax, 0.65, sd * 0.8], 0.25, IRON, hi ? 8 : 6, 'z', -sd);
                else { const n = hi ? 8 : 6, P = (i) => { const t = 2 * Math.PI * (i + 0.5) / n; return [ax + Math.cos(t) * 0.2, 0.65 + Math.sin(t) * 0.2, sd * 0.665]; };   // (the front ones: smaller, a cone round the beam's end, clear of the wheel at full lock)
                  for (let i = 0; i < n; i++) fc([[ax, 0.64, sd * 0.6], P(i), P(i + 1)], IRON, [0, 0, -sd]); }
                const c = ax < 0 ? [-0.33, -0.14, 0.72, 0.64] : [0.04, 0.215, 0.74, 0.57];   // (the brake chamber: x from, to, y, z; the front one ahead of the axle, further in: clear of the turned wheel)
                half([ax + c[0], c[2], sd * c[3]], [ax + c[1], c[2], sd * c[3]], 0.075, ALU, hi ? 3 : 2, true);
              }
              // the arms that hold the axles (their outer ends in the rails), the tanks' straps, the air tanks between the rails behind the fuel tanks
              if (hi) K.bar([K.fx - 0.04, 0.6, sd * 0.32], [1.46, 0.95, sd * 0.41], 0.03, IRON, { n: 3 });
              if (hi) K.bar([K.rx + 0.06, 0.78, sd * 0.12], [K.rx + 0.52, 0.95, sd * 0.41], 0.03, IRON, { n: 3 });
              for (const x of [-1.26, -0.7]) pan(x - 0.03, 0.694, x + 0.03, 0.694, sd * 0.51, sd * 0.93, IRON);
              half([-1.4, 1.0, sd * 0.24], [-0.8, 1.0, sd * 0.24], 0.1, sd < 0 ? ALU : STL, 3, true);
              // the main brake line along the rail
              if (hi) half([1.4, 0.965, sd * 0.385], [-2.2, 0.965, sd * 0.385], 0.012, CU, 1);
            }
            // the track rod behind the axle, under the differential's pinion, on an arm from each end of the beam (as far out as the
            // wheels leave room at full lock: hung further out it would cut their rims)
            half([K.fx - 0.22, 0.49, -0.62], [K.fx - 0.22, 0.49, 0.62], 0.025, STL, 2); for (const sd of [-1, 1]) pan(K.fx - 0.23, 0.47, K.fx - 0.07, 0.565, sd * 0.56, sd * 0.62, STL);
            if (!hi) return;
            // ---- Visoki: the dampers, the stabilisers, the drag link, the guard's slots, the heat shield over the drum ----
            for (const [ax, d] of [[K.fx, -1], [K.rx, 1]]) {
              if (!F.amortizerji) for (const sd of [-1, 1]) K.bar([ax + d * 0.12, 0.6, sd * 0.6], [ax + d * 0.24, 1.0, sd * 0.57], 0.035, B, { n: 4 });
              if (!F.stabilizatorji) { K.bar([ax - d * 0.24, 0.52, -0.56], [ax - d * 0.24, 0.52, 0.56], 0.02, STL, { n: 3 }); for (const sd of [-1, 1]) K.bar([ax - d * 0.24, 0.52, sd * 0.56], [ax - d * 0.06, 0.55, sd * 0.6], 0.02, STL, { n: 3 }); }
            }
            K.bar([K.fx + 0.28, 0.62, 0.58], [K.fx + 0.28, 0.66, -0.3], 0.022, IRON, { n: 3 }); pan(K.fx + 0.29, 0.6, K.fx + 0.07, 0.64, 0.52, 0.58, IRON);   // (the drag link ahead of the differential's cover, its arm on the beam)
            pan(0.16, 1.186, 0.92, 1.186, 0.12, 0.38, ALU);
          }, { sub: 'dno', noCrush: true, inner: true });
        }
        // ---- inside (the inner block: seen once a door opens, a pane breaks or a part is off): the cabin (the rubber mat and the tunnel,
        //      the dashboard with its dials, the big wheel, three seats: the driver, the navigator, the mechanic between them; the gear
        //      lever, the pedals, the doors' cards), the roll cage; the engine under the bonnet, the radiator behind the grille ----
        { const IN = { inner: true, part: 'body' }, PL = [0.12, 0.12, 0.13], PL2 = [0.18, 0.18, 0.19], PL3 = [0.26, 0.26, 0.27], SEAT = [0.5, 0.09, 0.07], SEAT2 = [0.11, 0.11, 0.12];
          const hi = !!K.hi, dr = !K.lightIn, MAT = [0.085, 0.085, 0.09], BLK = [0.04, 0.04, 0.045], WH = [0.93, 0.93, 0.9], BK = [-1, 0, 0], inn = (x) => Object.assign({ n: 4 }, IN, x);   // (BK: facing back, towards the seats)
          const face = (pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
            const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };
          const quad = (x, y0, y1, z0, z1, col) => face([[x, y0, z0], [x, y0, z1], [x, y1, z1], [x, y1, z0]], col, BK, IN);   // (a flat piece on the dashboard's face)
          // (dr: the smallest pieces, hidden under and behind the others; not in the HRAST, drawn in one look within the kit's budget: K.lightIn, js/cars/hrast.js)
          // the rubber mat over the floor, the tunnel over the gearbox, the rear wall's lining with its rail
          K.face([[-0.36, 1.312, 1.1], [1.16, 1.312, 1.1], [1.16, 1.312, -1.1], [-0.36, 1.312, -1.1]], MAT, IN);
          if (dr) K.box(0.82, 1.31, 0, 0.66, 0.2, 0.46, 0, PL, PL2, true, IN);
          face([[-0.362, 1.32, -1.02], [-0.362, 1.32, 1.02], [-0.362, 2.16, 1.02], [-0.362, 2.16, -1.02]], PL2, [1, 0, 0], IN);
          if (hi) face([[-0.36, 1.98, -1.0], [-0.36, 1.98, 1.0], [-0.36, 2.03, 1.0], [-0.36, 2.03, -1.0]], [0.55, 0.56, 0.58], [1, 0, 0], IN);
          // the dashboard: one skin across the cab, its top under the screen, its face falling to the knees; the binnacle on the driver's
          // side (left) over the two big dials (their rims, the scales' ticks, the needles), three small gauges (the air, the oil, the
          // water), a row of warning lamps; the middle's vents, the rocker switches, the heater's knobs; the round vents at the ends, the
          // glovebox's lid and the grab handle before the navigator (the ticks, the lamps, the switches, the dials' rims on Visoki only)
          const prof = (z) => [[1.2, 2.17], [0.98, 2.17], [0.9, 2.14], [0.88, 2.0], [0.93, 1.8], [1.05, 1.74], [1.2, 1.78]].map(([x, y]) => [x, y, z]);
          K.skin([-1.04, 1.04].map(prof), (k, e) => e === 2 || e === 3 ? PL2 : PL, PL, PL, IN);
          const DZ = -0.56;
          K.box(0.92, 1.95, DZ, 0.16, 0.22, 0.6, 0, PL, PL, true, IN);
          if (hi) K.box(0.89, 2.17, DZ, 0.22, 0.025, 0.64, 0, PL, PL2, true, IN);
          for (const dz of [-0.085, 0.085]) { const z = DZ + dz, r = 0.062, X = 0.838;
            if (hi) K.discX(X, 2.07, z, r + 0.009, 8, [0.6, 0.61, 0.64], -1, IN); K.discX(X - 0.002, 2.07, z, r, 8, BLK, -1, IN);
            if (hi) for (let i = 0; i < 5; i++) { const a = Math.PI * (1.25 - i * 0.375), c = Math.cos(a), sn = Math.sin(a);
              face([[X - 0.0035, 2.07 + sn * r * 0.72, z + c * r * 0.72 - sn * 0.004], [X - 0.0035, 2.07 + sn * r * 0.72, z + c * r * 0.72 + sn * 0.004], [X - 0.0035, 2.07 + sn * r * 0.95 + c * 0.004, z + c * r * 0.95], [X - 0.0035, 2.07 + sn * r * 0.95 - c * 0.004, z + c * r * 0.95]], WH, BK, IN); }
            face([[X - 0.004, 2.065, z - 0.004], [X - 0.004, 2.075, z + 0.004], [X - 0.004, 2.115, z + (dz < 0 ? 0.028 : -0.02)]], [0.85, 0.12, 0.08], BK, IN); }
          if (dr) for (const [dz, up] of [[-0.23, 0.012], [0, -0.012], [0.23, 0.006]]) { const z = DZ + dz, X = 0.838, y = dz ? 2.07 : 1.995;   // (the small gauges: one each side, one under the pair)
            K.discX(X - 0.002, y, z, 0.029, 6, BLK, -1, IN);
            face([[X - 0.004, y - 0.004, z - 0.003], [X - 0.004, y - 0.004, z + 0.003], [X - 0.004, y + 0.024, z + up]], WH, BK, IN); }
          if (hi) [[0.85, 0.12, 0.08], [0.95, 0.6, 0.1], [0.2, 0.7, 0.25], [0.2, 0.4, 0.9]].forEach((cl, i) => quad(0.838, 2.135, 2.15, DZ - 0.07 + i * 0.04, DZ - 0.045 + i * 0.04, cl));
          for (const dz of [-0.1, 0.1]) { quad(0.884, 2.04, 2.1, dz - 0.07, dz + 0.07, [0.03, 0.03, 0.035]);   // (the vents: their slats)
            if (hi) for (const y of [2.058, 2.078]) quad(0.882, y, y + 0.005, dz - 0.066, dz + 0.066, PL3); }
          quad(0.886, 1.955, 2.005, -0.18, 0.18, BLK);
          if (hi) [[0.85, 0.12, 0.08], WH, WH, [0.95, 0.6, 0.1], WH, [0.2, 0.7, 0.25]].forEach((cl, i) => quad(0.884, 1.965, 1.995, -0.165 + i * 0.058, -0.125 + i * 0.058, cl));   // (the rocker switches)
          if (dr) for (const sd of [-1, 1]) K.discX(0.882, 2.06, sd * 0.95, 0.044, 6, [0.03, 0.03, 0.035], -1, IN);
          face([[0.905, 1.86, 0.33], [0.905, 1.86, 0.82], [0.885, 2.0, 0.82], [0.885, 2.0, 0.33]], PL3, BK, IN);
          if (hi) face([[0.888, 1.965, 0.52], [0.888, 1.965, 0.63], [0.886, 1.98, 0.63], [0.886, 1.98, 0.52]], BLK, BK, IN);
          if (hi) K.bar([0.86, 2.08, 0.36], [0.86, 2.08, 0.8], 0.013, [0.55, 0.56, 0.58], inn({ n: 3 }));
          // the big wheel: a round rim (a skin round the column's axis, lying flat as a truck's), three spokes, the hub, the column
          { const C = [0.7, 2.13, DZ], ax = [0.5, -0.866], R = 0.23, rr = 0.019, e2 = [-ax[1], ax[0]];
            const at = (a, q, d) => [C[0] + Math.sin(a) * e2[0] * q + ax[0] * d, C[1] + Math.sin(a) * e2[1] * q + ax[1] * d, C[2] + Math.cos(a) * q];
            const rings = []; const m = 8; for (let i = 0; i <= m; i++) { const a = i / m * Math.PI * 2; rings.push([[R - rr, -rr * 0.8], [R + rr, -rr * 0.8], [R, rr * 1.2]].map(([q, d]) => at(a, q, d))); }
            K.skin(rings, [0.05, 0.05, 0.055], null, null, IN);
            for (const a of [0, Math.PI, -Math.PI / 2]) K.bar(at(a, 0.05, 0), at(a, R - rr, 0), 0.013, PL2, inn({ n: 3 }));
            K.cyl(at(0, 0, -0.012), at(0, 0, 0.025), 0.06, PL, inn({ n: 6, capA: null, capB: [0.25, 0.25, 0.27] }));
            K.cyl(at(0, 0, 0.025), [0.885, 1.81, DZ], 0.032, PL, inn({ n: 4, capA: null, capB: null })); }
          // the driver's and the navigator's seats: a sprung base, red cloth with dark bolsters, a headrest each, the belts across; the
          // mechanic's between them, a step back (no higher than the old seats' backs: the roof's room to cave in, the roof's field)
          for (const sd of [-1, 1]) { const z = sd * 0.56, x0 = 0.35;
            K.box(x0 - 0.02, 1.31, z, 0.34, 0.33, 0.38, 0, PL, PL2, true, IN);
            K.box(x0, 1.64, z, 0.5, 0.14, 0.5, 0, SEAT2, SEAT, true, IN);
            K.plate([[x0 - 0.2, 1.76, z - 0.22], [x0 - 0.2, 1.76, z + 0.22], [x0 - 0.34, 2.36, z + 0.2], [x0 - 0.34, 2.36, z - 0.2]], 0.09, SEAT, IN);
            if (hi) for (const s2 of [-1, 1]) face([[x0 - 0.145, 1.78, z + s2 * 0.15], [x0 - 0.13, 1.78, z + s2 * 0.225], [x0 - 0.26, 2.3, z + s2 * 0.205], [x0 - 0.275, 2.3, z + s2 * 0.14]], SEAT2, [1, 0, 0], IN);
            K.plate([[x0 - 0.33, 2.3, z - 0.13], [x0 - 0.33, 2.3, z + 0.13], [x0 - 0.355, 2.5, z + 0.115], [x0 - 0.355, 2.5, z - 0.115]], 0.08, SEAT2, IN);
            if (hi) K.bar([x0 - 0.3, 2.3, z + sd * 0.2], [x0 + 0.12, 1.79, z - sd * 0.16], 0.014, [0.32, 0.32, 0.34], inn({ n: 3 })); }
          if (dr) K.box(0.02, 1.31, 0, 0.4, 0.31, 0.4, 0, PL, PL2, true, IN);
          K.box(0.02, 1.62, 0, 0.45, 0.14, 0.44, 0, SEAT2, SEAT, true, IN);
          K.plate([[-0.17, 1.74, -0.2], [-0.17, 1.74, 0.2], [-0.29, 2.3, 0.18], [-0.29, 2.3, -0.18]], 0.08, SEAT, IN);
          if (hi) K.plate([[-0.285, 2.26, -0.11], [-0.285, 2.26, 0.11], [-0.305, 2.43, 0.1], [-0.305, 2.43, -0.1]], 0.07, SEAT2, IN);
          // the gear lever up from the tunnel (its gaiter, the long lever cranked to the driver, the knob), the parking brake's lever beside
          // it, the extinguisher at the navigator's feet
          if (dr) K.cyl([0.66, 1.51, -0.1], [0.66, 1.58, -0.1], 0.07, PL, inn({ n: 4, r2: 0.028, capA: null, capB: null }));
          if (dr) K.bar([0.66, 1.56, -0.1], [0.62, 1.84, -0.16], 0.011, [0.5, 0.5, 0.52], inn({ n: 3 }));
          if (dr) K.bar([0.62, 1.84, -0.16], [0.56, 1.97, -0.24], 0.011, [0.5, 0.5, 0.52], inn({ n: 3 }));
          if (dr) K.box(0.555, 1.955, -0.245, 0.05, 0.05, 0.05, 0, BLK, [0.9, 0.9, 0.9], true, IN);
          if (hi) K.bar([0.74, 1.54, 0.12], [0.66, 1.68, 0.12], 0.012, [0.85, 0.12, 0.08], inn({ n: 3 }));
          if (dr) K.cyl([0.98, 1.33, 0.34], [0.98, 1.66, 0.34], 0.055, [0.8, 0.1, 0.08], inn({ n: 5, capA: null }));
          // the pedals: the clutch, the brake, the long accelerator (nothing hangs from the roof: the roof's field)
          if (dr) for (const [dz, w, y1] of [[-0.17, 0.04, 1.56], [-0.02, 0.045, 1.56], [0.13, 0.03, 1.62]]) face([[1.0, 1.44, DZ + dz - w], [1.0, 1.44, DZ + dz + w], [1.05, y1, DZ + dz + w], [1.05, y1, DZ + dz - w]], [0.3, 0.3, 0.32], [-0.9, 0.3, 0], IN);
          // the doors' cards (inside each door, going with it): a red insert, the arm rest, the pull, the window's crank, the map pocket
          for (const sd of [-1, 1]) { const host = sd < 0 ? 'doorL' : 'doorR', z = sd * 1.125, oo = { inner: true, host }, dir = sd < 0 ? 'z' : '-z';
            K.rect(0.59, 1.78, z, 0.98, 0.8, PL, Object.assign({ dir }, oo));
            K.rect(0.56, 1.92, z - sd * 0.002, 0.8, 0.2, SEAT, Object.assign({ dir }, oo));
            K.box(0.5, 1.76, z - sd * 0.035, 0.5, 0.05, 0.07, 0, PL2, PL2, true, oo);
            if (hi) K.rect(0.86, 2.08, z - sd * 0.003, 0.1, 0.035, [0.45, 0.46, 0.5], Object.assign({ dir }, oo));
            if (hi) K.rect(0.6, 1.52, z - sd * 0.003, 0.6, 0.14, PL2, Object.assign({ dir }, oo));
          } }
        const cg = [];
        for (const sd of [-1, 1]) cg.push([[-0.28, 1.36, sd * 1.06], [-0.28, 2.88, sd * 0.98]], [[1.0, 1.4, sd * 1.06], [0.92, 2.88, sd * 0.98]], [[0.92, 2.88, sd * 0.98], [-0.28, 2.88, sd * 0.98]]);
        cg.push([[-0.28, 2.88, -0.98], [-0.28, 2.88, 0.98]], [[0.92, 2.88, -0.98], [0.92, 2.88, 0.98]], [[-0.28, 1.36, -1.06], [-0.28, 2.88, 0.98]]);
        K.cage(cg, 0.035, [0.72, 0.74, 0.77], { n: 4 });
        // ---- the engine bay (KOLIBRI's level, this car's own engine): the big turbo diesel, a straight six along the bonnet between the frame's
        //      rails. On its cover the six injectors with their lines from the common rail; on the left the intake manifold, on the right the exhaust
        //      manifold with the turbo; the air from the drum by the bulkhead across the front into the compressor, on to the intercooler behind the
        //      grille and back to the manifold; the radiator with its fan in the shroud, the hoses, the belt's pulleys and the alternator; the two
        //      batteries, the fluids' bottles, the bulkhead with the servo, the fuse box and the loom. (The injectors' lines, the terminals and leads, the loom, the oil's filter on Visoki only) ----
        { const o = { inner: true, part: 'body' }, od = (d) => Object.assign({ dir: d }, o), ob = (n, x) => Object.assign({ n }, x || {}, o);
          const hi = !!K.hi, dr = !K.lightIn, AL2 = [0.5, 0.51, 0.54], HO = [0.1, 0.1, 0.11], EX = [0.44, 0.32, 0.24], TK = [0.86, 0.86, 0.8], RD = [0.7, 0.12, 0.1], YE = [0.9, 0.75, 0.1], CX = [1.45, 1.65, 1.85, 2.05, 2.25, 2.45];   // (CX: the six cylinders)
          K.engine(1.95, 1.0, 0, { l: 1.3, w: 0.8, h: 0.84 });
          K.bar([1.42, 1.66, -0.3], [2.48, 1.66, -0.3], 0.022, AL, ob(3));   // (the common rail, an injector and its line at each cylinder)
          for (const x of CX) { K.box(x, 1.735, -0.13, 0.07, 0.045, 0.08, 0, HO, AL, true, o); if (hi) K.bar([x, 1.67, -0.29], [x, 1.765, -0.17], 0.009, AL, ob(3)); K.rect(x, 1.51, 0.43, 0.075, 0.08, EX, od('y')); }   // (its exhaust runner)
          K.box(1.95, 1.43, -0.465, 1.16, 0.14, 0.13, 0, AL2, AL, true, o);   // (the intake manifold on the head's side, the exhaust's log)
          K.bar([1.42, 1.5, 0.48], [2.48, 1.5, 0.48], 0.045, EX, ob(4));
          K.deli('turbo', () => { K.cyl([1.98, 1.66, 0.55], [2.1, 1.66, 0.55], 0.12, EX, ob(7, { capA: [0.3, 0.22, 0.17], capB: null }));   // (the turbine heat-blued, the shaft's housing, the compressor; the up-pipe, the downpipe out under the cab to the stacks)
            K.cyl([2.1, 1.66, 0.55], [2.16, 1.66, 0.55], 0.06, STL, ob(4, { capA: null, capB: null }));
            K.cyl([2.16, 1.66, 0.55], [2.28, 1.66, 0.55], 0.13, AL, ob(7, { capA: null, capB: AL2 }));
            K.bar([2.04, 1.5, 0.48], [2.04, 1.6, 0.53], 0.045, EX, ob(4));
            K.bar([1.99, 1.62, 0.58], [1.84, 1.3, 0.62], 0.055, EX, ob(4)); K.bar([1.84, 1.3, 0.62], [1.3, 1.08, 0.62], 0.055, EX, ob(4)); });
          K.deli('filter_zraka', () => { K.cyl([1.32, 1.78, -0.56], [1.72, 1.78, -0.56], 0.145, HO, ob(7, { capA: null, capB: AL }));   // (the air filter's drum, its duct ahead of the cover into the compressor)
            K.bar([1.7, 1.8, -0.55], [2.42, 1.84, -0.46], 0.062, HO, ob(4)); K.bar([2.42, 1.84, -0.46], [2.46, 1.84, 0.4], 0.062, HO, ob(4)); K.bar([2.46, 1.84, 0.4], [2.29, 1.67, 0.55], 0.062, HO, ob(4)); });
          K.deli('akumulator', () => { for (const x of [1.39, 1.59]) K.box(x, 1.43, 0.65, 0.18, 0.2, 0.17, 0, [0.08, 0.08, 0.09], [0.16, 0.16, 0.18], true, o);
            K.rect(1.35, 1.64, 0.65, 0.04, 0.04, RD, od('y')); K.rect(1.63, 1.64, 0.65, 0.04, 0.04, AL, od('y'));
            if (hi) K.bar([1.35, 1.65, 0.65], [1.3, 1.85, 0.06], 0.011, RD, ob(3)); });
          // the radiator in its support, its core and fins to the engine, the fan with its blades in the shroud; the intercooler ahead of it
          K.box(2.86, 1.2, 0, 0.12, 0.65, 1.3, 0, HO, null, true, o);
          K.rect(2.797, 1.53, 0, 1.16, 0.56, [0.42, 0.44, 0.47], od('-x')); if (hi) for (const y of [1.34, 1.72]) K.rect(2.794, y, 0, 1.16, 0.014, [0.24, 0.25, 0.27], od('-x'));
          K.box(2.955, 1.27, 0, 0.05, 0.34, 1.1, 0, AL2, AL, true, o);
          K.cyl([2.7, 1.52, 0], [2.79, 1.52, 0], 0.29, HO, ob(8, { capA: null, capB: [0.16, 0.16, 0.17] }));
          for (let i = 0; i < 6; i++) { const t = i * Math.PI / 3, c = Math.cos(t), s = Math.sin(t), q = (r, w, x) => [x, 1.52 + r * c - w * s, r * s + w * c];
            K.face([q(0.05, 0.03, 2.695), q(0.27, 0.06, 2.695), q(0.27, -0.06, 2.67), q(0.05, -0.03, 2.67)], [0.72, 0.73, 0.75], o); }
          if (dr) K.cyl([2.6, 1.52, 0], [2.72, 1.52, 0], 0.055, AL, ob(4, { capA: null, capB: null }));
          // the hoses, the charge pipes, the crank's pulley and the alternator on the belt
          K.bar([2.56, 1.58, -0.24], [2.81, 1.77, -0.4], 0.04, HO, ob(4)); if (dr) K.bar([2.58, 1.12, 0.22], [2.81, 1.27, 0.4], 0.04, HO, ob(4));
          if (dr) K.bar([2.24, 1.56, 0.6], [2.62, 1.4, 0.66], 0.05, AL, ob(3)); if (dr) K.bar([2.62, 1.4, 0.66], [2.95, 1.4, 0.68], 0.05, AL, ob(3));
          if (dr) K.bar([2.95, 1.4, -0.68], [2.66, 1.4, -0.68], 0.05, AL, ob(3)); if (dr) K.bar([2.66, 1.4, -0.68], [2.48, 1.49, -0.53], 0.05, AL, ob(3));
          if (dr) K.cyl([2.6, 1.12, 0], [2.64, 1.12, 0], 0.1, STL, ob(5, { capA: null, capB: HO })); if (dr) K.cyl([2.46, 1.3, 0.49], [2.64, 1.3, 0.49], 0.075, AL, ob(5, { capA: null, capB: AL2 }));
          if (dr) for (const [y0, z0, y1, z1] of [[1.215, 0.02, 1.37, 0.47], [1.025, 0.03, 1.23, 0.51]]) K.face([[2.635, y0 - 0.011, z0], [2.635, y0 + 0.011, z0], [2.635, y1 + 0.011, z1], [2.635, y1 - 0.011, z1]], HO, o);
          // the bottles: the coolant's by the radiator, the washer's; the oil's filter, cap and dipstick
          K.box(2.66, 1.58, -0.6, 0.15, 0.2, 0.15, 0, TK, [0.74, 0.74, 0.68], true, o); K.rect(2.66, 1.785, -0.6, 0.06, 0.06, HO, od('y'));
          if (dr) K.box(2.1, 1.3, -0.68, 0.24, 0.2, 0.13, 0, [0.8, 0.84, 0.88], [0.2, 0.35, 0.7], true, o);
          K.cyl([1.44, 1.735, 0.14], [1.44, 1.77, 0.14], 0.04, YE, ob(4, { capA: null })); if (hi) K.bar([2.3, 1.3, 0.42], [2.32, 1.74, 0.36], 0.008, YE, ob(3));
          // the bulkhead: the brake servo with the fluid's reservoir, the fuse box, the loom along it and over to the rail
          K.rect(1.262, 1.6, 0, 1.5, 0.7, K.shade(P, 0.55), od('x'));
          K.cyl([1.265, 1.8, 0.4], [1.34, 1.8, 0.4], 0.1, [0.14, 0.14, 0.15], ob(5, { capA: null, capB: [0.22, 0.22, 0.24] })); if (dr) K.box(1.39, 1.79, 0.4, 0.1, 0.07, 0.06, 0, [0.9, 0.82, 0.4], HO, true, o);
          if (dr) K.box(1.295, 1.8, 0, 0.06, 0.11, 0.24, 0, HO, [0.2, 0.2, 0.22], true, o); if (hi) K.bar([1.275, 1.92, -0.6], [1.275, 1.92, 0.6], 0.012, HO, ob(3));
          for (const id of ['cip', 'vzmeti', 'amortizerji', 'stabilizatorji', 'dim_gum']) K.deli(id, () => {}); }
      },
    },
  });
})();
