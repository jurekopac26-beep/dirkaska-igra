/* Deli iz garaže, sklop 2 · zadaj: zadnje_luci, auspuh, prtljaznik, vlecne_kljuke, lovilci_blata. Each element registers its 16 options
   with DELI.add(id, build(K, n, m, M)) (js/deli.js; the contract: docs/deli.md). Loaded after js/deli.js, before the cars. Every option
   simple: a few primitives in the body's one material; round shapes in DELI.seg(K, k) segments (fewer on Normalni). The mounts (look units,
   js/cars/<id>.js):
     zadnje_luci: { x, zc, yc, w, h, hosts, bar }   the tail lamps' room on each side: the stock lamp's x (its lit face 2.3 cm behind it), its
                  middle (zc out from the car's middle, yc), w x h the room (KOLIBRI: the lamp strip, 0.14 x 0.30 m); hosts [left, right] the
                  lamps' parts; bar { x, y, w, h, part }: the band across the tail between them (KOLIBRI: the tailgate's garnish, half width w)
     auspuh:      { x, y, z, r, len, part, drum, pipe }   the stock tip's end (x), height, |z| (the stock pipe on the left; z < 0: on the right, all mirrored),
                  radius, length; part: the pipes'; drum: the silencer's middle height (y - 0.065; a car whose floor is higher: up against it); pipe: the pipes' front ends' height (y - 0.07; a car whose floor is higher:
                  up under it); valve: true, the flap valves on the tips (KOLIBRI's beside them, against the body; on a car with the tips far out they'd hang in the air);
                  hang: the floor's height over tips hung well under it (GOZDAR's: each tip on a rubber hanger up to it, a flat strap seen from behind; none: the tips against the body);
                  drumX, pipeX: the silencer's x (x + 0.27) and the pipes' front ends' x (0.6: forward under the floor; an engine behind the
                  rear axle, SKAKAČ's: the silencer behind it, the pipes from its heads); mid: the centre exits' (12, 15) middle, |z| off the
                  car's middle on the left (the number plate there: PEŠČENJAK's; none: in the middle, the valance's cut-out round them);
                  round: { x: [x0, x1], z }  the centre exits' pipes (12, 15) round the differential and the tank's foot: at |z| z from x0 to x1 (JELEN's; none: straight forward from the tips);
                  drumW: how far out the silencer reaches, a share of |z| (1.15; a side pipe's: in under the sill); pair: how far apart the twin
                  tips of 14 are, a share of |z| (0.14); four: { n, ni } how many sides 14's four thin tips and their inner walls have on Visoki (14: TERENEC's fewer, within its budget); straight: the straight pipe's (6) front end's x (-0.2)
     prtljaznik:  { x: [x0, x1], glass, w, part }   the lid: the main loft's top from x0 (its rear edge) to x1 (its front edge; a hatch: the
                  tailgate's panel under its window), glass: where the window above it ends (a hatch's: its frame, the lexan; none: a boot lid),
                  w its half width; part: the lid's; face: [x, y0, y1], the lid on the tail's upright panel instead of the loft's top (its x, from
                  y0 up to y1; x0 then unused, x1 the window's foot: RAKETA's, whose loft ends in an upright cap); cells: a curved lid's pieces
                  along it, per unit of t (none: one; JASTREB's deck, 6: no chord under its crown)
                  under: an element that lies over the lid ('zaluzije': MODRAS's louvres on its engine cover): with it fitted, the lid's ducktail off
     vlecne_kljuke: { f: [x, y, z], r: [x, y, z] }   the tow points on the bumpers' faces (front: bumperF, rear: bumperR); underLamps: true, the front
       arrow's place under the rally lamps in front of the nose (MIŠKA's, its tow point on an overrider): with them fitted, no front arrow;
       underPod: true, the front point behind a lamp pod over the bumper's face (relijske_luci 13-16, RAKETA's): with one fitted, none in front;
       behindLamps: true, the front point behind any rally lamps in front of the nose (relijske_luci 1-8 and 13-16, DELI.noseLamps; GAD's,
       its small nose): with them fitted, none in front; behindLip: true, the front point at the nose's foot where the kit's lip goes
       (aero with a lip or a splitter in front, DELI.frontLip; PEŠČENJAK's, a strap or a hook down through it): with one fitted, none in front; tube: [xf, xr], the tow points on tube bumpers clear of the body (GOZDAR's): the
       racing arrows on the body's faces behind them at those x (null: no face behind it, no arrow), the triangular plate no taller than the tube; partF, partR: the
       tow points' parts (bumperF, bumperR; a cage's tube bumpers in the body, SKAKAČ's: body); arrowTop: [xa, xb], the front arrow lying on the nose's top (HUDOURNIK's nose: lower than the arrow's plate)
     lovilci_blata: { x: [front, rear], z: [in, out], y: [top, foot], part, parts }   the flaps behind the wheels (x), across (|z|), up;
                  parts [front left, front right, rear left, rear right]: each flap in its own (a car's stock flaps' parts), else all in part */
(function () {
  'use strict';
  if (typeof DELI === 'undefined') return;
  const CF = [0.075, 0.078, 0.085], CF2 = [0.11, 0.115, 0.125], AL = [0.74, 0.76, 0.8], AL2 = [0.58, 0.6, 0.64], DK = [0.09, 0.09, 0.1], BLK = [0.035, 0.035, 0.04];
  const CHR = [0.88, 0.89, 0.93], STEEL = [0.46, 0.47, 0.5], HOLE = [0.02, 0.02, 0.025], RED = [0.78, 0.09, 0.07], WHT = [0.93, 0.93, 0.9], YEL = [1, 0.78, 0.1];
  const TI = [0.62, 0.6, 0.58], TIB = [0.36, 0.47, 0.84], TIP = [0.62, 0.38, 0.72], TIG = [0.92, 0.74, 0.38];   // (titanium: bare, its heat colours blue, purple, gold)
  const seg = (K, k) => DELI.seg(K, k);
  const weave = (i) => i % 2 ? CF : CF2;   // (carbon: neighbouring pieces in two shades, the weave catching the light)
  // a flat polygon facing out (its winding turned to the side out points to)
  const faceOut = (K, pts, col, out, o) => { const [a, b, c] = pts, u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [c[0] - a[0], c[1] - a[1], c[2] - a[2]];
    const n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; K.face(n[0] * out[0] + n[1] * out[1] + n[2] * out[2] < 0 ? pts.slice().reverse() : pts, col, o); };

  // ================================================================ zadnje_luci: both tail lamps of option n
  // The lit parts are the tail mesh's (K.tailLamp: dark red, bright when braking); the glass round them, the rings and the details the body's,
  // in the lamps' parts (hosts): a lamp knocked out takes them with it. The band across the tail (bar) in its own part
  // The vehicles whose options are kept wholly inside the room (its shape, or W x H), the rim and the round lamps too: their rooms are low and wide
  // or narrow, and what is drawn at sizes of its own reached up to 5 cm over the body round them (tests/zadnje-luci-odmik.test.js, TESNE)
  const TESNE = new Set(['zrcalni', 'osa', 'modras', 'predsednik', 'vran', 'los4x4', 'perun', 'slonmt', 'merjasec', 'jezek', 'panter', 'orel', 'kamen']);
  const NAZAJ = { vran: 0.001 };   // (m further back than the mount's x: the glass 3.5 mm proud of the body, no flicker from afar)
  // (VIDRA's room reaches 1 cm over the end of the light bar across her boot lid, 1.5 mm behind the glass: its inner edge ends beside the bar)
  const OBRIS = { vidra: [[-0.102, -0.04], [0.12, -0.04], [0.12, 0.04], [-0.102, 0.04]] };
  function zadnjeLuci(K, n, m, M) {
    const s = m.s || 1, W = m.w, H = m.h, F = m.x - 0.023 - ((M && NAZAJ[M.id]) || 0), SP = F + 0.003, DP = F - 0.002;   // (F: the lit face; SP: the glass round it; DP: details in front)
    const SMK = [0.1, 0.085, 0.09], LENS = [0.17, 0.025, 0.03], CLR = [0.84, 0.85, 0.88], AMB = [1, 0.58, 0.08], AMBD = [0.36, 0.2, 0.06], HOUS = [0.05, 0.05, 0.055];
    for (const sd of [-1, 1]) {
      const host = m.hosts ? m.hosts[sd < 0 ? 0 : 1] : undefined, o = { host };
      // the room's own outline (m.shape: [inner foot, outer foot, outer top, inner top], metres round zc, yc: KOLIBRI's black strip, its top
      // and foot slanting): every option laid into it, a point (u out, v up) of the W x H design box mapped onto it; none: the box itself
      const SH = (M && OBRIS[M.id]) || m.shape, L = (p, q, k) => [p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k];
      const map = (u, v) => { if (!SH) return [u * s, v * s]; const a = u / W + 0.5, b = v / H + 0.5; return L(L(SH[0], SH[1], a), L(SH[3], SH[2], a), b); };
      const quad = (u, v, w, h) => [[u - w / 2, v - h / 2], [u + w / 2, v - h / 2], [u + w / 2, v + h / 2], [u - w / 2, v + h / 2]].map(([a, b]) => map(a, b));
      const P3 = (x, q) => [x, m.yc + q[1], sd * (m.zc + q[0])];
      // a lit block (u out, v up, w x h; back: how far behind the lit face, at most the 5 mm to the body's face), a round one (diameter w)
      const lit = (u, v, w, h, back) => K.tailLamp(F + 0.023 + (back || 0), m.yc, sd * m.zc, w, h, { host, pts: quad(u, v, w, h).map(q => [sd * q[0], q[1]]) });
      const litR = (u, v, w, back) => { const c = map(u, v); K.tailLamp(F + 0.006 + (back || 0), m.yc + c[1], sd * (m.zc + c[0]), w * s, w * s, { host, round: true, n: seg(K, 14) }); };
      const ring = (u, v, w, h, t, back) => { lit(u, v + (h - t) / 2, w, t, back); lit(u, v - (h - t) / 2, w, t, back); lit(u - (w - t) / 2, v, t, h - 2 * t, back); lit(u + (w - t) / 2, v, t, h - 2 * t, back); };   // (an outline of light)
      const glass = (u, v, w, h, col, dx) => faceOut(K, quad(u, v, w, h).map(q => P3(SP + (dx || 0), q)), col, [-1, 0, 0], o);
      const det = (u, v, w, h, col, dx) => faceOut(K, quad(u, v, w, h).map(q => P3(DP - (dx || 0), q)), col, [-1, 0, 0], o);
      const disc = (u, v, r, col, x) => { const c = map(u, v); K.discX(x, m.yc + c[1], sd * (m.zc + c[0]), r * s, seg(K, 14), col, -1, o); };
      const tiles = (cells, w, h) => { for (const [u, v] of cells) lit(u * U, v * V, w * U, h * V); };
      // (a room lower than KOLIBRI's 30 cm, which the tiles 13.4 cm up and down do not fit: what is drawn at heights of its own is squeezed into it, not over the body round the glass)
      const T = !!M && TESNE.has(M.id), V = (SH && !T) || H >= 0.268 ? 1 : H / 0.3, U = T ? Math.min(1, W / 0.14) : 1;   // (U: the same across, a room narrower than KOLIBRI's 14 cm)
      // (T: the room in metres, its middle (cu, cv) and half sizes ru, rv; at: a place in it as the box's point, for disc and litR)
      const box = quad(0, 0, W, H), us = box.map(q => q[0]), vs = box.map(q => q[1]), u0 = Math.min(...us), u1 = Math.max(...us), v0 = Math.min(...vs), v1 = Math.max(...vs);
      const cu = (u0 + u1) / 2, cv = (v0 + v1) / 2, ru = (u1 - u0) / 2, rv = (v1 - v0) / 2;
      const discT = (u, v, r, col, x) => K.discX(x, m.yc + cv + v, sd * (m.zc + cu + u), r, seg(K, 14), col, -1, o);
      const litT = (u, v, w) => K.tailLamp(F + 0.006, m.yc + cv + v, sd * (m.zc + cu + u), w, w, { host, round: true, n: seg(K, 14) });
      const out = (r, at) => at.some(v => { const c = map(0, v); return Math.abs(c[0] - cu) + r * s > ru || Math.abs(c[1] - cv) + r * s > rv; });   // (round lamps of radius r one over the other: over the room's edge)
      switch (n) {
        case 1:   // rdeče, nadomestne: one tall red lens in a thin chrome frame, its ribs across
          glass(0, 0, W, H, CHR, 0.0005); lit(0, 0, W - 0.012, H - 0.012);
          for (const v of [-0.07, 0, 0.07]) det(0, v * V, W - 0.014, 0.007, [0.3, 0.03, 0.03]); break;
        case 2:   // dimljene: smoked glass over all of it, the red lamp and the indicator dim behind it
          // (a room lower than KOLIBRI's 30 cm: the indicator and the lamp inside it, not over the body above the glass)
          glass(0, 0, W, H, SMK); lit(0, Math.max(-0.03, H * 0.275 + 0.004 - H / 2), W - 0.04, H * 0.55); det(0, Math.min(0.105, H / 2 - 0.024), W - 0.04, 0.04, AMBD); break;
        case 3:   // prozorne: clear glass, chrome bowls, two round red lamps, the indicator's bulb
          glass(0, 0, W, H, CLR);
          if (W > H && H < 0.274) {   // (a low wide room: the lamps side by side, the indicator at the outer end, all inside the glass)
            const q = Math.min(1, (H / 2 - 0.006) / 0.052, (W - 0.02) / 0.276), r = 0.052 * q, g = 0.012 * q, u0 = -0.138 * q;
            for (const u of [u0 + r, u0 + 3 * r + g]) { disc(u, 0, r, CHR, SP - 0.001); litR(u, 0, 0.08 * q); }
            disc(u0 + 4 * r + 2 * g + 0.022 * q, 0, 0.022 * q, AMB, DP); break; }
          if (T && out(0.052, [-0.075, 0.035])) {   // (as large as the room lets them: side by side in a wide one, one over the other in a narrow one)
            if (ru > rv) { const q = Math.min(s, (rv - 0.006) / 0.052, (2 * ru - 0.02) / 0.276), r = 0.052 * q, g = 0.012 * q, a = -0.138 * q;
              for (const u of [a + r, a + 3 * r + g]) { discT(u, 0, r, CHR, SP - 0.001); litT(u, 0, 0.08 * q); }
              discT(a + 4 * r + 2 * g + 0.022 * q, 0, 0.022 * q, AMB, DP); break; }
            if (0.075 + 0.052 * Math.min(s, (ru - 0.006) / 0.052) > rv) { const q = Math.min(s, (ru - 0.006) / 0.052, (2 * rv - 0.02) / 0.276), r = 0.052 * q, g = 0.012 * q, a = -0.138 * q;   // (a room too low for them at KOLIBRI's heights, KAMEN's: closer and smaller, not one over the other's edge)
              for (const v of [a + r, a + 3 * r + g]) { discT(0, v, r, CHR, SP - 0.001); litT(0, v, 0.08 * q); }
              discT(0, a + 4 * r + 2 * g + 0.022 * q, 0.022 * q, AMB, DP); break; }
            const q = Math.min(s, (ru - 0.006) / 0.052); for (const v of [-0.075, 0.035]) { discT(0, v, 0.052 * q, CHR, SP - 0.001); litT(0, v, 0.08 * q); }
            discT(0, Math.min(0.115, rv - 0.025), 0.022, AMB, DP); break; }
          for (const v of [-0.075, 0.035]) { disc(0, v, 0.052, CHR, SP - 0.001); litR(0, v, 0.08); }
          disc(0, Math.min(0.115, H / 2 - 0.025), 0.022, AMB, DP); break;   // (the indicator inside a room lower than KOLIBRI's)
        case 4:   // okrogle: four round lamps (two a side) in a black panel, chrome rings
          glass(0, 0, W, H, HOUS);
          if (V < 1 && W > H) { const q = Math.min(1, (H / 2 - 0.006) / 0.064, (W - 0.02) / 0.268); for (const u of [-0.07, 0.07]) { disc(u * q, 0, 0.064 * q, CHR, SP - 0.001); litR(u * q, 0, 0.11 * q); } break; }   // (a low wide room: side by side)
          if (T && out(0.064, [-0.07, 0.07])) { const wide = ru > rv, a = Math.max(ru, rv), q = Math.min(s, (Math.min(ru, rv) - 0.006) / 0.064, (2 * a - 0.02) / 0.268);
            const d = wide || 0.07 + 0.064 * q > rv ? q : 1;   // (their distance: closer in a room too low for KOLIBRI's, KAMEN's)
            for (const e of [-0.07, 0.07]) { const u = wide ? e * q : 0, v = wide ? 0 : e * d; discT(u, v, 0.064 * q, CHR, SP - 0.001); litT(u, v, 0.11 * q); } break; }
          for (const v of [-0.07, 0.07]) { disc(0, v, 0.064, CHR, SP - 0.001); litR(0, v, 0.11); } break;
        case 5: case 6: case 7: case 8:   // LED (dimljene, tekoči smerniki, LED-trak): an outline of light round the lens
          glass(0, 0, W, H, n === 6 ? SMK : LENS);
          if (n === 6) {   // (the smoked one: not a closed outline but a C of light open to the car's middle, a blade in it: told from the plain LED at a glance)
            const t = Math.min(0.022, H * 0.16), a = W - 0.016, b = H - 0.016; lit(0, (b - t) / 2, a, t); lit(0, -(b - t) / 2, a, t); lit((a - t) / 2, 0, t, b - 2 * t); lit(-W * 0.1, 0, a * 0.62, t); break; }
          ring(0, 0, W - 0.01, H - 0.01, 0.014);
          if (n === 8) lit(0, 0, W - 0.05, Math.min(0.02, H * 0.14));   // (the strip runs through the lens: seen on a car without a band across its tail too)
          if (n === 7) for (let i = 0; i < 5; i++) det(0, (-0.1 + i * 0.03) * V, 0.06, 0.018 * V, AMB);
          if (n === 8 && sd > 0) bar(K, m, LENS, 0.02);
          break;
        case 9: case 10:   // tovarniške LED (dimljene): a dark housing in a chrome rim, three blades of light, an amber blade over them
          if (T) { glass(0, 0, W, H, n === 10 ? DK : CHR, 0.0005);   // (the rim inside the room, 6 mm all round)
            faceOut(K, box.map(q => P3(SP, [cu + (q[0] - cu) * (1 - 0.006 / ru), cv + (q[1] - cv) * (1 - 0.006 / rv)])), n === 10 ? SMK : HOUS, [-1, 0, 0], o); }
          else { glass(0, 0, W + 0.008, H + 0.008, n === 10 ? DK : CHR, 0.0005); glass(0, 0, W - 0.004, H - 0.004, n === 10 ? SMK : HOUS); }
          for (const v of [-0.09, -0.03, 0.03]) lit(0, v * V, W - 0.03, 0.024 * V);
          det(0, 0.095 * V, W - 0.03, 0.024 * V, n === 10 ? AMBD : AMB); break;
        case 11:   // 3D LED: three outlines of light one inside the other (a tunnel of light)
          glass(0, 0, W, H, LENS); ring(0, 0, W - 0.01, H - 0.01, 0.012); ring(0, 0, W * 0.66, H * 0.7, 0.01); ring(0, 0, W * 0.34, H * 0.4, 0.01); break;
        case 12:   // tovarniški LED-trak: two blades, the sequential amber under them, the band across the tail
          glass(0, 0, W, H, HOUS); for (const v of [0.02, 0.08]) lit(0, v * V, W - 0.02, 0.026 * V);
          for (let i = 0; i < 4; i++) det((-0.045 + i * 0.03) * U, -0.06 * V, 0.022 * U, 0.05 * V, AMB);
          if (sd > 0) bar(K, m, LENS, 0.026, true); break;
        case 13:   // OLED: tiles of light in a black panel
          glass(0, 0, W, H, HOUS); tiles([[-0.032, -0.105], [0.032, -0.105], [-0.032, -0.035], [0.032, -0.035], [-0.032, 0.035], [0.032, 0.035], [-0.032, 0.105], [0.032, 0.105]], 0.054, 0.058); break;
        case 14:   // OLED, dimljene: thin tiles across, smoked
          glass(0, 0, W, H, SMK); for (let i = 0; i < 6; i++) lit(0, (-0.115 + i * 0.046) * V, W - 0.024, 0.026 * V); break;
        case 15:   // OLED z animacijo: tiles stepping up and out, a line of light round them
          glass(0, 0, W, H, HOUS); tiles([[-0.04, -0.1], [-0.04, -0.04], [0, -0.07], [0, -0.01], [0.04, -0.04], [0.04, 0.02]], 0.036, 0.05); lit(0, 0.1 * V, W - 0.02, 0.014 * V); lit(0, 0.07 * V, W - 0.06, 0.008 * V); break;
        case 16:   // OLED-trak: tiles, the band across the tail in tiles of light colour
          glass(0, 0, W, H, HOUS); tiles([[-0.032, -0.08], [0.032, -0.08], [-0.032, -0.01], [0.032, -0.01], [-0.032, 0.06], [0.032, 0.06]], 0.054, 0.058);
          if (sd > 0) bar(K, m, LENS, 0.03, false, true); break;
      }
    }
  }
  // the band across the tail (LED-trak): red glass on the garnish in a dark frame (the body's: lit only the lamps), seq: amber at its ends,
  // seg: in tiles
  function bar(K, m, col, h, seq, tiles) {
    const B = m.bar; if (!B) return; const o = { part: B.part, dir: '-x' }, x = B.x - 0.004;
    K.rect(x + 0.0015, B.y, 0, B.w * 2, h + 0.016, BLK, o);
    if (tiles) { const k = 12, w = B.w * 2 / k; for (let i = 0; i < k; i++) K.rect(x, B.y, -B.w + w * (i + 0.5), w - 0.008, h, i % 2 ? col : [0.55, 0.05, 0.05], o); }
    else K.rect(x, B.y, 0, B.w * 2 - 0.01, h, [0.62, 0.05, 0.05], o);
    if (seq) for (const sd of [-1, 1]) K.rect(x - 0.001, B.y, sd * (B.w - 0.07), 0.12, h, [1, 0.58, 0.08], o);
  }

  // ================================================================ auspuh: the exhaust's tips under the tail (and what of the system shows)
  DELI.twinExhaust = (n) => [3, 4, 10, 11, 13, 14, 16].includes(n);   // (the exhausts with a tip on each side: vlecne_kljuke's rear one in from them)
  // option n's tips (0: the stock one) on a car's mount m: [[z, r]] (z across, its sign the side, the centre exits' near 0; r: its radius,
  // an oval's half width) for the kit round them (aero's diffuser and rear lips clear of them); as the switch below draws them: keep in step
  DELI.tips = (n, m) => { const L_ = -m.z, R_ = m.z, C = m.mid ? -m.mid : 0, PR = m.pair || 0.14, T = { 0: [[L_, m.r]], 1: [[L_, m.r * 0.95]], 2: [[L_, 0.042]], 3: [[L_, 0.036], [R_, 0.036]], 4: [[L_, 0.05], [R_, 0.05]],
    5: [[L_, 0.055]], 6: [[L_, 0.046]], 7: [[L_, 0.065]], 8: [[L_, 0.046]], 9: [[L_, 0.05]], 10: [[L_, 0.042], [R_, 0.042]], 11: [[L_, 0.058], [R_, 0.058]],
    12: [[C - 0.08, 0.045], [C + 0.08, 0.045]], 13: [[L_, 0.045], [R_, 0.045]], 14: [[L_ * (1 - PR), 0.032], [L_ * (1 + PR), 0.032], [R_ * (1 - PR), 0.032], [R_ * (1 + PR), 0.032]],
    15: [[C, 0.068]], 16: [[L_, 0.054], [R_, 0.054]] }; return T[n || 0] || []; };
  DELI.centreCut = (n) => n === 12 ? 0.16 : n === 15 ? 0.12 : 0;   // (a centre exit's cut-out round its tips: its half width; aero's diffuser parts beside it; none off the middle, mid)
  // ---- a truck's stacks (mounts.auspuh.stacks: the two upright pipes behind the cab, x, zs: their z, r, top: where they end; no tail
  // pipe under a bumper): a tip on each stack's end (straight, cut on a slant, with a rain flap, a bell, turned out, twin, a megaphone),
  // from the third category a heat shield round each stack over the stock one, the last in titanium with its heat colours
  function auspuhStacks(K, n, m) {
    const S = m.stacks, r = S.r, y0 = S.top - 0.03, [hy, hl, hr] = S.shield || [1.7, 0.75, 0.02];   // (the heat shield: from, long, out from the stack)
    const O = { 1: ['straight', CHR], 2: ['slant', CHR], 3: ['flap', CHR], 4: ['bell', CHR], 5: ['straight', BLK], 6: ['slant', STEEL], 7: ['turn', CHR], 8: ['twin', CHR],
      9: ['straight', CHR, CHR], 10: ['slant', STEEL, BLK], 11: ['bell', CHR, CHR], 12: ['turn', CHR, CF], 13: ['straight', TI], 14: ['mega', TI], 15: ['twin', TI, CF], 16: ['mega', TI, CF2] }[n];
    if (!O) return;
    const [t0, col, sh] = O, ti = col === TI, R = r + 0.004, type = K.fitted.krilo === 16 && ['flap', 'bell', 'twin', 'mega'].includes(t0) ? 'straight' : t0;   // (the widest wing's end plates over the stacks: a plain tip under them)
    K.part(m.part || 'body', () => { for (const sd of [-1, 1]) { const z = sd * S.zs, x = S.x, P = (y, dx, dz) => [x + (dx || 0), y, z + (dz || 0)];
      const tube = (a, b, ra, rb, c) => { K.cyl(a, b, ra, c || col, { n: 8, r2: rb, capA: null, capB: HOLE }); };
      if (type === 'straight') tube(P(y0), P(y0 + 0.17), R, R);
      if (type === 'bell') { tube(P(y0), P(y0 + 0.08), R, R); tube(P(y0 + 0.08), P(y0 + 0.2), R, R + 0.028); }
      if (type === 'mega') { tube(P(y0), P(y0 + 0.05), R, R); tube(P(y0 + 0.05), P(y0 + 0.22), R, R + 0.04); }
      if (type === 'slant' || type === 'flap') { const k = 8, ring = (h, t) => Array.from({ length: k }, (_, i) => { const a = i / k * Math.PI * 2; return [x + Math.cos(a) * R, y0 + h + t * Math.cos(a), z + Math.sin(a) * R]; });
        const t = type === 'slant' ? 0.05 : 0, top = ring(0.15, t); K.skin([ring(0, 0), top], col); faceOut(K, top, HOLE, [0, 1, 0]);
        if (type === 'flap') { const q = ring(0.152, 0).map(p => [p[0], p[1] + (p[0] - x + R) * 0.55, p[2]]); faceOut(K, q, col, [0, 1, 0]); faceOut(K, q.map(p => [p[0], p[1] - 0.004, p[2]]), K.shade(col, 0.6), [0, -1, 0]);
          K.box(x - R - 0.012, y0 + 0.1, z, 0.03, 0.03, 0.03, 0, STEEL); } }
      if (type === 'turn') { tube(P(y0), P(y0 + 0.09), R, R); tube(P(y0 + 0.07), P(y0 + 0.18, -0.1, sd * 0.07), R, R + 0.006); }
      if (type === 'twin') { tube(P(y0), P(y0 + 0.06), R, R); for (const dx of [-0.045, 0.045]) K.cyl(P(y0 + 0.05, dx), P(y0 + 0.2, dx), 0.042, col, { n: 6, capA: null, capB: HOLE }); }
      if (ti) { K.cyl(P(y0 + 0.012), P(y0 + 0.03), R + 0.0015, TIB, { n: 6, capA: null, capB: null }); K.cyl(P(y0 + 0.03), P(y0 + 0.045), R + 0.0015, TIP, { n: 6, capA: null, capB: null }); K.cyl(P(y0 + 0.045), P(y0 + 0.058), R + 0.0015, TIG, { n: 6, capA: null, capB: null }); }
      if (sh) { if (sh === CF || sh === CF2) for (let i = 0; i < 3; i++) K.cyl(P(hy + i * hl / 3), P(hy + (i + 1) * hl / 3), r + hr, weave(i), { n: 6, capA: i ? null : sh, capB: i < 2 ? null : sh });
        else K.cyl(P(hy), P(hy + hl), r + hr, sh, { n: 8 });
        if (sh === CHR || sh === BLK) for (let i = 0; i < 5; i++) K.box(x, hy + 0.1 + i * (hl - 0.19) / 4, z + sd * (r + hr - 0.008), 0.05, 0.018, 0.02, 0, HOLE); }
    } });
  }
  function auspuh(K, n, m) {
    if (m.stacks) return auspuhStacks(K, n, m);
    const X = m.x, Y = m.y, Z = m.z, r0 = m.r, L = m.len, q = seg(K, 14);
    K.part(m.part || 'body', () => {
      // a tip at z: radius r, its outer colour, the rim (its end) and, inside, a second wall (inner: its colour) a little out of it
      const hang = (x, y, z, r) => { if (m.hang != null) { const y0 = y + r * 0.5, y1 = m.hang + 0.004; K.rect(x, (y0 + y1) / 2, z, 0.02, y1 - y0, BLK, { dir: '-x' }); } };   // (hang: its rubber hanger up to a high floor: a flat strap, seen from behind)
      const tip = (z, r, col, o) => { o = o || {}; const x = X - (o.out || 0), y = Y + (o.dy || 0);
        K.exhaust(x, y, z, r, o.len || L, { col, hole: o.inner ? (o.rim || col) : HOLE, n: o.n || q }); hang(x + (o.len || L) * 0.6, y, z, r);
        if (o.inner) K.exhaust(x - 0.005, y, z, r * 0.74, 0.04, { col: o.inner, hole: HOLE, n: o.ni || o.n || q }); };
      // an oval tip (rx across, ry up), its end slanted; in its colour, dark inside
      const oval = (z, rx, ry, col, o) => { o = o || {}; const k = seg(K, 12), ring = (x, sc) => Array.from({ length: k }, (_, i) => { const a = i / k * Math.PI * 2; return [x, Y + Math.sin(a) * ry * sc, z + Math.cos(a) * rx * sc]; });
        K.skin([ring(X + (o.len || L), 1), ring(X, 1)], col, null, HOLE); hang(X + (o.len || L) * 0.6, Y, z, ry);
        faceOut(K, ring(X - 0.0015, 0.8), [0.2, 0.2, 0.22], [-1, 0, 0]); faceOut(K, ring(X - 0.002, 0.66), HOLE, [-1, 0, 0]); };   // (its rim, dark inside)
      // the silencer: a drum across under the tail (rear silencer), along under the floor (forward: a pipe to it)
      const DY = m.drum != null ? m.drum : Y - 0.065, PY = m.pipe != null ? m.pipe : Y - 0.07, DX = m.drumX != null ? m.drumX : X + 0.27, PX = m.pipeX != null ? m.pipeX : 0.6;
      const DW = m.drumW != null ? m.drumW / 1.15 : 1;   // (drumW: how far out it reaches, a share of z: a side pipe's stays in under the sill)
      const drum = (col, z0, z1) => K.cyl([DX, DY, -Z * DW * (z0 == null ? 1.15 : z0)], [DX, DY, Z * DW * (z1 == null ? 0.3 : z1)], 0.055, col, { n: q });   // (DY: its middle, up against the floor)
      const pipe = (z, col, x1) => K.cyl([X + L - 0.01, Y, z], [x1 || PX, PY, z * 0.4], 0.024, col, { n: 5 });   // (PY: its front end's height, up under the floor)
      const drumC = (col) => m.drumW != null ? K.cyl([DX, DY, C - 0.15], [DX, DY, C + 0.08], 0.055, col, { n: q }) : drum(col, 0.5 - C / Z, 0.5 + C / Z);   // (the centre exits')
      // (round: a centre exit's pipe from its drum's end out to |z| round.z, along beside the differential and the tank's foot (x[0] .. x[1]), then forward to the side pipes' front end; sd: its side)
      const past = (sd, col) => { const O = m.round, at = (x) => Y + (PY - Y) * (X + L - x) / (X + L - PX), P = [[DX, DY, sd * Z * 0.42], [O.x[0], at(O.x[0]), sd * O.z], [O.x[1], at(O.x[1]), sd * O.z], [PX, PY, sd * Z * 0.4]];
        for (let i = 0; i < 3; i++) K.bar(P[i], P[i + 1], 0.024, col, { n: 5 }); };
      const valve = (z) => K.box(X + L * 0.6, Y + 0.025, z, 0.06, 0.045, 0.05, 0, BLK);
      const cut = (w) => K.rect(m.x + 0.03, Y, 0, w, 0.09, HOLE, { dir: '-x' });   // (a centre exit: the valance's cut-out round it)
      const L_ = -Z, R_ = Z, VZ = m.valve ? 1 : 0.8, C = m.mid ? -m.mid : 0, PR = m.pair || 0.14;   // (VZ: the flap valves' place across, a share of z: beside the tips, or on them; C: the centre exits' middle, mid)
      switch (n) {
        case 1: drum(STEEL); tip(L_, r0 * 0.95, STEEL); break;                                             // zadnji lonec
        case 2: drum(DK); tip(L_, 0.042, CHR, { inner: DK, rim: CHR }); break;                             // športni
        case 3: drum(DK, 1.15, 1.15); tip(L_, 0.036, CHR); tip(R_, 0.036, CHR); break;                    // dvojni
        case 4: drum(DK, 1.15, 1.15); oval(L_, 0.05, 0.03, CHR); oval(R_, 0.05, 0.03, CHR); valve(L_ * VZ); break;   // z loputo
        case 5: drum(DK); tip(L_, 0.055, [0.14, 0.14, 0.15], { inner: CHR, rim: [0.25, 0.25, 0.27] }); break;   // dirkalni
        case 6: pipe(L_, STEEL, m.straight != null ? m.straight : -0.2); tip(L_, 0.046, STEEL, { len: 0.3, out: 0.02 }); break;             // ravni
        case 7: drum(DK); oval(L_, 0.065, 0.045, CF, { len: 0.22 }); tip(L_, 0.026, TI, { out: 0.006, len: 0.06 }); break;   // karbonski
        case 8: drum(TI); tip(L_, 0.046, TIB, { len: 0.06 }); K.exhaust(X + 0.06, Y, L_, 0.046, 0.06, { col: TIP, n: q }); K.exhaust(X + 0.12, Y, L_, 0.046, 0.1, { col: TIG, n: q }); break;   // titanov
        case 9: drum(DK); pipe(L_, STEEL); tip(L_, 0.05, CHR, { inner: DK, rim: CHR }); break;           // kolektor in lonec
        case 10: drum(DK, 1.15, 1.15); pipe(L_, STEEL); pipe(R_, STEEL); tip(L_, 0.042, CHR, { inner: DK, rim: CHR }); tip(R_, 0.042, CHR, { inner: DK, rim: CHR }); break;   // cel sistem
        case 11: drum(DK, 1.15, 1.15); pipe(L_, STEEL); pipe(R_, STEEL); oval(L_, 0.058, 0.034, CHR); oval(R_, 0.058, 0.034, CHR); valve(L_ * VZ); valve(R_ * VZ); break;   // z loputo
        case 12: drumC(DK); if (m.round) { past(-1, STEEL); past(1, STEEL); } else { pipe(C - 0.09, STEEL); pipe(C + 0.09, STEEL); } if (!C) cut(DELI.centreCut(12) * 2); tip(C - 0.08, 0.045, [0.16, 0.16, 0.17], { inner: CHR, rim: [0.3, 0.3, 0.32], out: 0.02 }); tip(C + 0.08, 0.045, [0.16, 0.16, 0.17], { inner: CHR, rim: [0.3, 0.3, 0.32], out: 0.02 }); break;   // dirkalni, sredinski
        case 13: drum(TI, 1.15, 1.15); pipe(L_, TI); pipe(R_, TI); tip(L_, 0.045, TIB, { inner: TIP, rim: TIG }); tip(R_, 0.045, TIB, { inner: TIP, rim: TIG }); break;   // titanov cel sistem
        case 14: drum(TI, 1.15, 1.15); pipe(L_, TI); pipe(R_, TI); for (const z of [L_ * (1 - PR), L_ * (1 + PR), R_ * (1 - PR), R_ * (1 + PR)]) tip(z, 0.032, TIB, Object.assign({ rim: TIG, inner: TIP }, K.hi && m.four)); valve(L_ * (m.valve ? 1 - PR : 0.6)); valve(R_ * (m.valve ? 1 - PR : 0.6)); break;   // titanov z loputo
        case 15: drumC(TI); if (m.round) past(-1, TI); else pipe(C, TI); if (!C) cut(DELI.centreCut(15) * 2); tip(C, 0.068, TIB, { inner: TIG, rim: TIP, out: 0.025 }); break;   // titanov, dirkalni
        case 16: drum(TI, 1.15, 1.15); pipe(L_, TI); pipe(R_, TI); for (const z of [L_, R_]) { tip(z, 0.054, CF, { inner: TIB, rim: CF2, len: 0.16 }); K.exhaust(X + 0.16, Y, z, 0.04, 0.08, { col: TI, n: q }); } break;   // titanov s karbonskimi konci
      }
    });
  }

  // ================================================================ prtljaznik: the lid (a hatch: the tailgate) over the stock one's paint
  // The lid's skin laid on the main loft's top a few mm out (K.topY): from its rear edge x0 to x1, across its width; the window above it (a
  // hatch's: glass) framed, edged, its lexan's border; the lid's own lip spoiler at x1; quick-release pins; the garnish (the stock's dark band)
  // ---- a tractor unit's lockers (mounts.prtljaznik.boxes: no boot; x: their place along the frame behind the cab, clear of a trailer's
  // front corners in a bend, y: the side skirts' tops they stand on, z: from the inner side to the outer, rail: the frame rail's [z, top]
  // their brackets stand on): a locker on each side, in steel, aluminium, carbon and a racing team's (an extinguisher, cans)
  function prtljaznikBoxes(K, n, m) {
    const B = m.boxes, [x0, x1] = B.x, Y = B.y, [z0, z1] = B.z, [rz, ry] = B.rail, P = K.paint;
    //            height, share of the length, colour, the lid's, what is on it
    const O = { 1: [0.26, 0.7, BLK, STEEL, ''], 2: [0.36, 1, BLK, STEEL, 'latch'], 3: [0.3, 1, P, P, 'latch'], 4: [0.4, 1, STEEL, AL2, 'latch ribs'],
      5: [0.26, 0.7, AL, AL2, 'latch'], 6: [0.34, 1, AL, AL2, 'ribs'], 7: [0.4, 1, AL, AL, 'latch ribs'], 8: [0.42, 1, AL2, CHR, 'latch chrome'],
      9: [0.26, 0.7, 'cf', CF, 'latch'], 10: [0.34, 1, 'cf', CF2, 'latch'], 11: [0.4, 1, 'cf', AL, 'latch'], 12: [0.42, 1, 'cf', CF, 'latch chrome'],
      13: [0.2, 1, BLK, STEEL, 'bottle'], 14: [0.2, 1, AL, AL2, 'cans'], 15: [0.3, 1, 'cf', CF, 'bottle latch'], 16: [0.3, 1, 'cf', TI, 'bottle cans'] }[n];
    if (!O) return;
    const [h, share, col, lid, what] = O, has = (w) => what.split(' ').includes(w), len = (x1 - x0) * share, xc = x1 - len / 2, w = z1 - z0 - 0.03, flat = col === 'cf' ? CF : col;
    K.part(m.part || 'body', () => { for (const sd of [-1, 1]) { const zc = sd * (z0 + w / 2), zo = sd * (z0 + w + 0.004), o = { dir: sd < 0 ? '-z' : 'z' };
      for (const dx of [-len * 0.3, len * 0.3]) { K.box(xc + dx, ry, sd * rz, 0.05, Y - ry - 0.05, 0.05, 0, BLK); K.box(xc + dx, Y - 0.05, sd * (rz + (z0 + w - rz) / 2 - 0.02), 0.05, 0.05, z0 + w - rz, 0, BLK); }   // (the brackets off the frame rail)
      const NW = has('cans') && has('bottle') ? 1 : 2;
      if (col === 'cf') for (let i = 0; i < NW; i++) K.box(xc - len / 2 + (i + 0.5) * len / NW, Y, zc, len / NW, h, w, 0, weave(i)); else K.box(xc, Y, zc, len, h, w, 0, col, K.shade(col, 1.08));
      K.box(xc, Y + h, zc, len + 0.016, 0.02, w + 0.016, 0, lid);   // (the lid)
      if (has('ribs')) for (let i = 0; i < 5; i++) K.rect(xc - len / 2 + (i + 0.5) * len / 5, Y + h * 0.5, zo, 0.016, h * 0.7, K.shade(flat, 0.8), o);
      if (has('latch')) for (const dx of [-len * 0.28, len * 0.28]) K.rect(xc + dx, Y + h - 0.04, zo, 0.04, 0.05, has('chrome') ? CHR : STEEL, o);
      if (has('chrome')) K.rect(xc, Y + 0.03, zo, len, 0.02, CHR, o);
      if (has('bottle')) { const yb = Y + h + 0.02 + 0.06, xb = has('cans') ? xc + len * 0.22 : xc; K.cyl([xb - 0.17, yb, zc], [xb + 0.13, yb, zc], 0.06, RED, { n: 6 }); K.cyl([xb + 0.13, yb, zc], [xb + 0.19, yb, zc], 0.022, BLK, { n: 4 });
        for (const dx of [-0.02]) K.box(xb + dx, Y + h + 0.02, zc, 0.02, 0.125, 0.13, 0, STEEL); }
      if (has('cans')) { const xs = has('bottle') ? [xc - len * 0.3] : [xc - len * 0.24, xc + len * 0.24]; xs.forEach((xb, i) => { K.box(xb, Y + h + 0.02, zc, 0.15, 0.3, 0.34, 0, i ? YEL : RED); K.box(xb, Y + h + 0.32, zc + sd * 0.1, 0.05, 0.035, 0.05, 0, BLK);
          if (!has('bottle')) K.box(xb, Y + h + 0.1, zc, 0.158, 0.03, 0.348, 0, BLK); }); }
    } });
  }
  function prtljaznik(K, n, m, M) {
    if (m.boxes) return prtljaznikBoxes(K, n, m);
    const X0 = m.x[0], X1 = m.x[1], XG = m.glass, W = m.w, P = K.paint, F = m.face;
    // a point of the top at t (0: X0 .. 1: X1; 1 .. 2 the window up to XG) and z, lifted along the surface's normal (face: t 0 .. 1 up the
    // upright panel, facing back; its 'up' along the surface, as the top's, toward t 0)
    const xs = (t) => t <= 1 ? X0 + (X1 - X0) * t : X1 + ((XG || X1) - X1) * (t - 1);
    const nrm = (t) => { if (F && t <= 1) return [-1, 0]; const a = xs(Math.max(F ? 1 : 0, t - 0.02)), b = xs(Math.min(XG ? 2 : 1, t + 0.02)), dx = b - a, dy = K.topY(b, 0) - K.topY(a, 0), l = Math.hypot(dx, dy) || 1; return [-dy / l, dx / l]; };
    const pt = (t, z, lift) => { const k = lift || 0.004; if (F && t <= 1) return [F[0] - k, F[1] + (F[2] - F[1]) * t, z];
      const x = xs(t), nn = nrm(t); return [x + nn[0] * k, K.topY(x, z) + nn[1] * k, z]; };
    // a patch of the top (t0..t1, z0..z1), in pieces across where the crown bends; out: the side it faces (up the normal)
    const patch = (t0, t1, z0, z1, col, lift) => { const nc = m.cells ? Math.max(1, Math.round((t1 - t0) * m.cells)) : 1;   // (cells: a curved lid in pieces along it)
      if (nc > 1) { for (let j = 0; j < nc; j++) patch1(t0 + (t1 - t0) * j / nc, t0 + (t1 - t0) * (j + 1) / nc, z0, z1, col, lift); return; } patch1(t0, t1, z0, z1, col, lift); };
    const patch1 = (t0, t1, z0, z1, col, lift) => { const zs = [z0], zb = m.crease || 0.38 * W; for (const z of [-zb, zb]) if (z > z0 + 0.01 && z < z1 - 0.01) zs.push(z); zs.push(z1);
      for (let i = 0; i < zs.length - 1; i++) { const a = pt(t0, zs[i], lift), b = pt(t0, zs[i + 1], lift), c = pt(t1, zs[i + 1], lift), d = pt(t1, zs[i], lift), nn = nrm((t0 + t1) / 2);
        const q = [a, b, c, d], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], v = [d[0] - a[0], d[1] - a[1], d[2] - a[2]], cx = u[1] * v[2] - u[2] * v[1], cy = u[2] * v[0] - u[0] * v[2];
        K.face(cx * nn[0] + cy * nn[1] < 0 ? q.reverse() : q, typeof col === 'function' ? col(i) : col); } };
    const lid = (col, e) => { e = e || 0.012; patch(0.03, 0.97, -W + e, W - e, col); };
    // the lid in pieces (nt up, nz across), each its own colour: carbon's weave in squares, wood's planks across
    const grid = (nt, nz, col) => { const e = 0.012; for (let i = 0; i < nt; i++) for (let j = 0; j < nz; j++)
      patch(0.03 + 0.94 * i / nt, 0.03 + 0.94 * (i + 1) / nt, -W + e + (2 * W - 2 * e) * j / nz, -W + e + (2 * W - 2 * e) * (j + 1) / nz, col(i, j)); };
    const carbon = (matte) => grid(5, 8, (i, j) => (i + j) % 2 ? (matte ? [0.05, 0.052, 0.056] : CF) : (matte ? [0.09, 0.093, 0.1] : [0.17, 0.175, 0.19]));
    const iron = (col) => { lid(col); for (const t of [0.35, 0.68]) patch(t - 0.008, t + 0.008, -W + 0.02, W - 0.02, [col[0] * 0.7, col[1] * 0.7, col[2] * 0.7], 0.0055); };   // (bare iron, its welded seams across)
    const wood = () => { const A = [0.58, 0.38, 0.2], B = [0.49, 0.31, 0.15], G = [0.22, 0.13, 0.07]; grid(6, 1, (i) => i % 2 ? A : B);
      for (let i = 1; i < 6; i++) { const t = 0.03 + 0.94 * i / 6; patch(t - 0.005, t + 0.005, -W + 0.014, W - 0.014, G, 0.0055); } };   // (varnished planks across, dark gaps between them)
    const garnish = (col) => { if (m.garnish) { const G = m.garnish; K.rect(G[0], G[1], 0, G[2], G[3], col, { dir: '-x' }); } };
    // the window's frame (its sides and top, k wide), a lexan's border (wider, black, rivets on it)
    const frame = (col, k) => { if (!XG) return; patch(1.02, 1.98, -W + 0.004, -W + 0.004 + k, col, 0.005); patch(1.02, 1.98, W - 0.004 - k, W - 0.004, col, 0.005); patch(1.9, 1.98, -W + 0.004, W - 0.004, col, 0.005); };
    const rivets = (col) => { if (!XG) return; for (let i = 0; i < 4; i++) for (const sd of [-1, 1]) { const p = pt(1.12 + i * 0.24, sd * (W - 0.03), 0.007); K.rect(p[0], p[1], p[2], 0.012, 0.012, col, { dir: '-x' }); } };
    // its lip spoiler at the lid's front edge (a hatch: the window's foot), across, its ends tapered
    const lip = (col, big) => { if (m.wing && K.fitted && K.fitted.krilo) return;   // (wing: the garage's wing stands over the lid's edge: with one fitted, no lip)
      const k = big ? 1.6 : 1.2, rings = [-W + 0.01, -W + 0.06, W - 0.06, W - 0.01].map((z, i) => { const e = i % 3 ? 1 : 0.5, b = pt(0.97, z, 0.002), nn = nrm(0.97), up = [-nn[1], nn[0]];
      return [[b[0] + up[0] * 0.02, b[1] + up[1] * 0.02], [b[0] + nn[0] * 0.05 * k * e, b[1] + nn[1] * 0.05 * k * e + 0.012 * k], [b[0] + nn[0] * 0.044 * k * e + up[0] * 0.03 * k, b[1] + nn[1] * 0.044 * k * e + up[1] * 0.03 * k], [b[0] + up[0] * 0.045, b[1] + up[1] * 0.045]].map(([x, y]) => [x, y, z]); });
      K.skin(rings, col, col, col); };
    // the quick-release pins: a disc and its clip at the lid's lower corners (and the window's upper ones)
    const pins = () => { for (const t of XG && !F ? [0.12, 1.86] : [0.12, 0.88]) for (const sd of [-1, 1]) { const p = pt(t, sd * (W - 0.07), 0.006);
      K.discX(p[0], p[1], p[2], 0.016, seg(K, 8), CHR, -1); K.rect(p[0] - 0.002, p[1] - 0.01, p[2], 0.006, 0.026, RED, { dir: '-x' }); } };   // (face: all four on the panel)
    const lines = (col) => { for (const t of [0.3, 0.55, 0.8]) patch(t - 0.01, t + 0.01, -W + 0.03, W - 0.03, col, 0.0055); };   // (brushed: the grain's lines across)
    // raised ribs across (corrugated), louvres (dark slots, a slat over each), the window blanked off (a race car's: a slot of glass left),
    // a pinstripe round the lid, the woodie's planks up and down in a wooden frame round the window
    const ribs = (col) => { for (let i = 0; i < 6; i++) { const t = 0.1 + i * 0.15; patch(t - 0.02, t + 0.02, -W + 0.03, W - 0.03, col, 0.009); patch(t - 0.026, t - 0.02, -W + 0.03, W - 0.03, [0.3, 0.31, 0.33], 0.007); } };
    const louvres = (t0, rows, cols, dark, slat) => { for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const t = t0 + r * 0.1, z0 = -W + 0.08 + c * (2 * W - 0.16) / cols, z1 = z0 + (2 * W - 0.16) / cols - 0.03;
      patch(t, t + 0.06, z0, z1, dark, 0.0055); patch(t + 0.06, t + 0.075, z0, z1, slat, 0.009); } };
    const blank = (col, slot) => { if (!XG) return; patch(1.0, 2.0, -W + 0.004, W - 0.004, col, 0.0045); if (slot) patch(1.55, 1.85, -W * 0.55, W * 0.55, [0.3, 0.36, 0.44], 0.0055); };
    const stripe = (col) => { patch(0.04, 0.07, -W + 0.02, W - 0.02, col, 0.0055); patch(0.93, 0.96, -W + 0.02, W - 0.02, col, 0.0055); patch(0.07, 0.93, -W + 0.02, -W + 0.045, col, 0.0055); patch(0.07, 0.93, W - 0.045, W - 0.02, col, 0.0055); };
    const woodie = () => { const A = [0.6, 0.4, 0.21], B = [0.5, 0.32, 0.16]; grid(1, 8, (i, j) => j % 2 ? A : B); frame((i) => i % 2 ? A : B, 0.06); };
    // (the garage's slim lip or ducktail, krilo 1 and 2, on the same lid where this one's would stand: that one stays, not the two through each other)
    const lipThere = () => { const kr = K.fitted && K.fitted.krilo, w = M && M.def && M.def.mounts && M.def.mounts.krilo; if (F || !w || w.part !== m.part || (kr !== 1 && kr !== 2)) return false;
      const s = w.s || 1, x = xs(0.97); return x + 0.05 > w.x + (kr === 2 ? -0.18 : -0.085) * s && x - 0.055 < w.x + (kr === 2 ? 0.2 : 0.12) * s && Math.abs(K.topY(x, 0) - K.topY(w.x + 0.04 * s, 0)) < 0.1; };
    const big = (col) => { if (m.under && K.fitted[m.under]) return;   // (under: the element fitted over the lid, MODRAS's louvres on its engine cover: no ducktail up through it)
      if (m.wing && K.fitted && K.fitted.krilo) return;
      if (lipThere()) return;
      lip(col, true); for (const sd of [-1, 1]) { const p = pt(0.97, sd * (W - 0.012), 0.002); K.box(p[0] - 0.035, p[1], p[2], 0.07, 0.07, 0.008, 0, col); } };   // (a ducktail with endplates)
    K.part(m.part || 'trunk', () => {
      switch (n) {
        case 1: iron([0.45, 0.46, 0.48]); garnish(DK); break;                                                       // jekleni: bare iron, welded
        case 2: iron([0.45, 0.46, 0.48]); garnish(DK); big([0.4, 0.41, 0.43]); break;                               // s spojlerjem: a ducktail with endplates
        case 3: lid(P); garnish(P); stripe(CHR); frame(CHR, 0.015); break;                                          // lakirani: smoothed, chrome trim round lid and window
        case 4: woodie(); garnish([0.3, 0.19, 0.1]); break;                                                         // lesen: a woodie's planks, its window framed in wood
        case 5: lid(AL); ribs(AL); garnish(DK); break;                                                              // aluminijast: corrugated
        case 6: lid(AL); lines(AL2); garnish(DK); big(AL); break;                                                   // s spojlerjem
        case 7: lid(AL2); louvres(0.12, 3, 3, BLK, AL); break;                                                      // lažji: louvred
        case 8: lid(AL2); louvres(0.12, 3, 3, BLK, AL); big(AL2); break;                                            // lažji s spojlerjem
        case 9: carbon(); frame(weave, 0.04); garnish(DK); break;                                                   // karbonski
        case 10: carbon(); frame(weave, 0.04); garnish(DK); big(CF); break;                                         // s spojlerjem
        case 11: carbon(); blank(CF2, true); garnish(CF2); break;                                                   // dvostranski: the window carbon too, a slot left
        case 12: carbon(true); frame([0.06, 0.062, 0.066], 0.05); stripe(RED); garnish([0.06, 0.062, 0.066]); break;   // suhi: matte, a red pinstripe
        case 13: carbon(); frame(weave, 0.04); louvres(0.14, 2, 2, BLK, AL2); pins(); break;                         // dirkalni: vents, quick pins
        case 14: carbon(); frame(weave, 0.04); pins(); big(CF); garnish(RED); break;                                 // s spojlerjem: a red garnish
        case 15: carbon(); frame(BLK, 0.075); rivets(AL); pins(); break;                                             // ultralahek: the lexan's black border, riveted
        case 16: carbon(); blank(CF, true); louvres(0.14, 2, 3, BLK, AL2); pins(); big(CF); garnish(RED); break;     // motošport: blanked, vents, ducktail
      }
    });
  }

  // ================================================================ vlecne_kljuke: the tow points, front and / or rear
  function vlecneKljuke(K, n, m, M) {
    const q = seg(K, 10), ma = M && M.def.mounts && M.def.mounts.auspuh;
    // the rear one in from a twin exhaust's tip on its side (between it and the middle: auspuh's mount z less 0.17); one already out past
    // the tip stays (MIŠKA's, on an overrider beside its tips near the middle)
    const r = m.r && ma && DELI.twinExhaust(K.fitted.auspuh) && Math.abs(m.r[2]) <= Math.abs(ma.z) ? [m.r[0], m.r[1], Math.sign(m.r[2]) * Math.min(Math.abs(m.r[2]), Math.abs(ma.z) - 0.17)] : m.r;
    // at a tow point (end: 1 the front, -1 the rear; dir: the way out of the face), in the bumper's part
    const lamp = K.fitted && K.fitted.relijske_luci, podF = lamp && ((m.underPod && DELI.podLamps && DELI.podLamps(lamp)) || (m.behindLamps && DELI.noseLamps && DELI.noseLamps(lamp)));   // (underPod: none in front behind a pod; behindLamps: behind any lamps in front of the nose)
    const lipF = m.behindLip && DELI.frontLip && DELI.frontLip(K.fitted && K.fitted.spojler_spredaj);   // (behindLip: none in front behind the kit's lip)
    const at = (end, fn) => { const p = end > 0 ? (podF || lipF ? null : m.f) : r; if (p) K.part(end > 0 ? m.partF || 'bumperF' : m.partR || 'bumperR', () => fn(p[0], p[1], p[2], end)); };   // (partF, partR: a car without bumpers' parts)
    // a strap: a loop of webbing out of the bumper, folded flat, down from the tow point; its stitching; its plate
    const strap = (x, y, z, d, w, col) => { K.box(x + d * 0.009, y - 0.1, z, 0.012, 0.12, w, 0, col, col);
      K.rect(x + d * 0.0156, y - 0.005, z, w + 0.004, 0.012, WHT, { dir: d > 0 ? 'x' : '-x' }); K.box(x + d * 0.004, y - 0.012, z, 0.012, 0.03, w + 0.02, 0, BLK); };
    // a ring out of the face: its loop standing up (plane 'v'), lying flat out of it ('h') or folded down against the face ('f'); its stem or hinge
    const ring = (x, y, z, d, R, th, col, plane) => { const k = q, pts = [], f = plane === 'f';
      for (let i = 0; i <= k; i++) { const a = i / k * Math.PI * 2, c = Math.cos(a) * R, sn = Math.sin(a) * R;
        pts.push(f ? [x + d * (th + 0.003), y - R + c, z + sn] : plane === 'h' ? [x + d * (R + 0.03 + c), y, z + sn] : [x + d * (R + 0.03 + c), y + sn, z]); }
      K.sweep([[-th, -th], [th, -th], [th, th], [-th, th]], pts, col);
      if (!f) K.cyl([x, y, z], [x + d * 0.032, y, z], th * 1.3, col, { n: 5 }); else K.box(x + d * 0.006, y - 0.012, z, 0.012, 0.03, 0.05, 0, BLK); };
    // a J-hook: a bar out of the face, down and curling back up
    const jhook = (x, y, z, d, col, k) => { k = k || 1; K.sweep([[-0.008, -0.008], [0.008, -0.008], [0.008, 0.008], [-0.008, 0.008]],
      [[0, 0], [0.04, 0], [0.058, -0.018], [0.06, -0.05], [0.045, -0.068], [0.026, -0.058]].map(([u, v]) => [x + d * u * k, y + v * k, z]), col); };
    // a flat hook: a plate out of the face (on its edge, or lying flat: lie), its hole; tri: a triangle
    const plate = (x, y, z, d, l, col, o) => { o = o || {}; const h = o.h || 0.022, ht = h * (m.tube ? 0.9 : 1.6), P = o.tri ? [[x - d * 0.004, y - ht], [x + d * (l + 0.012), y], [x - d * 0.004, y + ht]]
        : [[x - d * 0.004, y - h], [x + d * l, y - h * 0.72], [x + d * (l + 0.012), y], [x + d * l, y + h * 0.72], [x - d * 0.004, y + h]];
      if (o.lie) { K.face(P.map(([px, py]) => [px, y, z + (py - y)]), col); K.face(P.map(([px, py]) => [px, y - 0.006, z + (py - y)]).reverse(), col);
        faceOut(K, Array.from({ length: q }, (_, i) => { const a = i / q * Math.PI * 2; return [x + d * (l - 0.012) + Math.cos(a) * 0.01, y + 0.001, z + Math.sin(a) * 0.01]; }), HOLE, [0, 1, 0]); return; }
      K.endplate(P, z, 0.012, col);
      for (const sd of [-1, 1]) faceOut(K, Array.from({ length: q }, (_, i) => { const a = i / q * Math.PI * 2; return [x + d * (l - 0.012) + Math.cos(a) * 0.01, y + Math.sin(a) * 0.01, z + sd * 0.0065]; }), HOLE, [0, 0, sd]); };
    // the racing rules' arrow: a yellow triangle on the face over the tow point, pointing down; a white sticker behind it (sticker)
    const lampsF = m.underLamps && K.fitted && DELI.noseLamps && DELI.noseLamps(K.fitted.relijske_luci);   // (underLamps: none in front with them)
    const arrow = (x0, y, z, d, sticker) => { if (d > 0 && lampsF) return;
      // (arrowTop [xa, xb]: a nose lower than the arrow over its tow point: the front arrow lying on the nose's top, from xa pointing forward to xb, either side of its ridge)
      if (d > 0 && m.arrowTop) { const [xa, xb] = m.arrowTop, Y = (x, zz, l) => [x, K.topY(x, zz) + l, zz];
        for (const sd of [-1, 1]) { if (sticker) faceOut(K, [Y(xa - 0.012, 0, 0.003), Y(xb + 0.012, 0, 0.003), Y(xb + 0.012, sd * 0.04, 0.003), Y(xa - 0.012, sd * 0.04, 0.003)], WHT, [0, 1, 0]);
          faceOut(K, [Y(xb, 0, 0.005), Y(xa, 0, 0.005), Y(xa, sd * 0.03, 0.005)], YEL, [0, 1, 0]); } return; }
      const x = m.tube ? m.tube[d > 0 ? 0 : 1] : x0; if (x == null) return; if (sticker) K.rect(x + d * 0.002, y + 0.075, z, 0.1, 0.065, WHT, { dir: d > 0 ? 'x' : '-x' });
      faceOut(K, [[x + d * 0.003, y + 0.05, z], [x + d * 0.003, y + 0.1, z - 0.035], [x + d * 0.003, y + 0.1, z + 0.035]], YEL, [d, 0, 0]); };
    const ORA = [0.95, 0.4, 0.06], BLU = [0.12, 0.3, 0.85], ANO = [0.85, 0.12, 0.1];
    switch (n) {
      case 1: at(-1, (x, y, z, d) => strap(x, y, z, d, 0.04, RED)); break;                                                         // vlečni trak: thin, red, the rear
      case 2: at(-1, (x, y, z, d) => strap(x, y, z, d, 0.08, YEL)); break;                                                         // širok: yellow
      case 3: for (const e of [1, -1]) at(e, (x, y, z, d) => strap(x, y, z, d, 0.05, BLU)); break;                               // spredaj in zadaj: blue
      case 4: at(-1, (x, y, z, d) => { strap(x, y, z, d, 0.05, RED); arrow(x, y, z, d, true); }); break;                          // dirkalni trak: the arrow on a sticker
      case 5: for (const e of [1, -1]) at(e, (x, y, z, d) => jhook(x, y, z, d, [0.12, 0.12, 0.13])); break;                      // kljuke za vleko: black J-hooks
      case 6: at(1, (x, y, z, d) => plate(x, y, z, d, 0.09, AL)); break;                                                           // aluminijasta: a long plate out
      case 7: at(1, (x, y, z, d) => plate(x, y - 0.02, z, d, 0.08, AL, { lie: true, h: 0.04 })); break;                           // ploščata: lying flat, low
      case 8: at(1, (x, y, z, d) => plate(x, y, z, d, 0.06, K.strp, { tri: true })); break;                                       // barvna: a triangle in the stripe's colour
      case 9: at(1, (x, y, z, d) => ring(x, y, z, d, 0.024, 0.005, [0.16, 0.16, 0.17], 'f')); break;                              // zložljiva: small, black, folded
      case 10: at(1, (x, y, z, d) => { K.box(x + d * 0.003, y - 0.07, z, 0.006, 0.09, 0.07, 0, ANO); ring(x, y, z, d, 0.032, 0.007, ANO, 'f'); }); break;   // eloksirana: red on a red plate
      case 11: at(1, (x, y, z, d) => { ring(x, y, z, d, 0.03, 0.006, STEEL, 'f'); arrow(x, y, z, d); }); break;                  // nerjaveča: with the arrow
      case 12: at(1, (x, y, z, d) => ring(x, y, z, d, 0.04, 0.007, CHR, 'h')); break;                                             // polirana: unfolded, lying out, chrome
      case 13: at(1, (x, y, z, d) => { ring(x, y, z, d, 0.04, 0.008, ORA); arrow(x, y, z, d); }); break;                          // dirkalna, spredaj: a big orange loop
      case 14: for (const e of [1, -1]) at(e, (x, y, z, d) => { ring(x, y, z, d, 0.034, 0.007, BLU); arrow(x, y, z, d); }); break;   // spredaj in zadaj: blue loops
      case 15: for (const e of [1, -1]) at(e, (x, y, z, d) => { ring(x, y, z, d, 0.036, 0.007, TIB, 'h'); K.exhaust(x + d * 0.03, y, z, 0.014, 0.03, { col: TIG, hole: TIG, n: q, dir: d > 0 ? 1 : -1 }); arrow(x, y, z, d); }); break;   // titanovi: lying out, the heat colours
      case 16: at(1, (x, y, z, d) => { ring(x, y, z, d, 0.04, 0.008, ORA); arrow(x, y, z, d, true); }); at(-1, (x, y, z, d) => { strap(x, y, z, d, 0.06, RED); arrow(x, y, z, d, true); }); break;   // motošport: a loop in front, a strap behind
    }
  }

  // ================================================================ lovilci_blata: the flaps behind the wheels (the rear ones; 11 .. 16 all four)
  // (zF, yF: the front flaps' own place across and heights, none: the rear's z, y; HROŠČ's short wings end low behind the front wheels, high behind the rear)
  function lovilciBlata(K, n, m, M) {
    const all = n >= 11, P = K.paint, S = K.strp, ma = M && M.def.mounts && M.def.mounts.spojler_strani;
    const xF = DELI.skirts && DELI.skirts(K.fitted.spojler_strani) && ma && ma.sill ? Math.max(m.x[0], ma.sill[1] + 0.02) : m.x[0];   // (the front ones ahead of the garage's skirts)
    // (parts: [front left, front right, rear left, rear right], each flap in a part of its own as the car's stock ones, rubber: no dents)
    const fp = (ax, sd, fn) => m.parts ? K.part(m.parts[ax * 2 + (sd > 0 ? 1 : 0)], fn, { noDent: true }) : fn();
    K.part(m.part || 'body', () => {
      for (const [ax, x] of [[0, xF], [1, m.x[1]]]) { if (ax === 0 && !all) continue;
        for (const sd of [-1, 1]) fp(ax, sd, () => {
          const Z = ax === 0 && m.zF || m.z, Y = ax === 0 && m.yF || m.y, z0 = Z[0], z1 = Z[1], top = Y[0], foot = Y[1], zc = sd * (z0 + z1) / 2, wz = z1 - z0, F = x - 0.006, o = { dir: '-x' };
          // the flap: a slab th thick, its foot at f (the rally ones lower), across wd; a band on its back (v0..v1 up from its foot)
          const flap = (col, th, f, wd) => K.box(x, f, zc, th, top - f, wd || wz, 0, col, col, false);
          const band = (col, v0, v1, f, th) => K.rect(x - (th || 0.008) / 2 - 0.001, f + (v0 + v1) / 2, zc, wz - 0.012, v1 - v0, col, o);
          // a shaped one (made to fit): its top following the arch out, the outer corner cut
          const shaped = (col, f) => { const q = [[top + 0.03, z0], [top, z1], [f + 0.03, z1], [f, z1 - 0.03], [f, z0]].map(([y, z]) => [x, y, sd * z]); K.plate(q, 0.01, col); };
          const bracket = () => { for (const k of [0.25, 0.75]) K.box(x + 0.012, top - 0.02, sd * (z0 + wz * k), 0.03, 0.025, 0.012, 0, AL); };
          switch (n) {
            case 1: flap(BLK, 0.008, foot); break;                                                         // gumijasti, črni
            case 2: flap(BLK, 0.008, foot); band(AL, 0.05, 0.07, foot); break;                             // lovilci blata
            case 3: flap(BLK, 0.008, foot); for (const [v0, v1] of [[0.005, 0.017], [top - foot - 0.017, top - foot - 0.005]]) band(RED, v0, v1, foot);
              for (const e of [-1, 1]) K.rect(F - 0.0005, (top + foot) / 2, zc + e * sd * (wz / 2 - 0.009), 0.012, top - foot - 0.01, RED, o); break;   // z robom
            case 4: flap(BLK, 0.008, foot, wz + 0.05); for (const v of [0.04, 0.09, 0.14]) band([0.09, 0.09, 0.1], v, v + 0.012, foot); break;   // široki, ribbed
            case 5: flap(BLK, 0.008, foot - 0.03); band(WHT, 0.02, 0.07, foot - 0.03); break;             // relijski
            case 6: flap(S, 0.008, foot - 0.03); band(WHT, 0.02, 0.06, foot - 0.03); break;               // barvni: the stripe's colour
            case 7: flap([0.18, 0.18, 0.19], 0.018, foot - 0.03); band(WHT, 0.0, 0.025, foot - 0.03, 0.018); K.box(x, top - 0.03, zc, 0.03, 0.03, wz + 0.01, 0, BLK); break;   // debeli
            case 8: flap(WHT, 0.008, foot - 0.03); if (ax === 1) K.number(F - 0.001, (top + foot - 0.03) / 2 + 0.01, zc, 0.11, { dir: '-x', bg: WHT, w: wz - 0.03 }); break;   // s številko
            case 9: shaped(BLK, foot); break;                                                              // za ta avto
            case 10: shaped(P, foot); break;                                                               // za ta avto, barvni
            case 11: shaped(BLK, foot); break;                                                             // za vsa kolesa
            case 12: shaped(BLK, foot); bracket(); break;                                                  // z nosilci
            case 13: flap(BLK, 0.006, foot - 0.035); band(WHT, 0.02, 0.06, foot - 0.035, 0.006); band(RED, top - foot + 0.005, top - foot + 0.025, foot - 0.035, 0.006); break;   // dirkalni, 4 mm
            case 14: flap([0.75, 0.08, 0.06], 0.01, foot - 0.035); band(WHT, 0.02, 0.05, foot - 0.035, 0.01); break;   // poliuretan
            case 15: flap(BLK, 0.008, foot - 0.035); band(WHT, 0.02, 0.06, foot - 0.035); bracket(); break;   // s ščitniki (the sills' guards below)
            case 16: flap(S, 0.01, foot - 0.035); band(WHT, 0.02, 0.07, foot - 0.035, 0.01); band(P, 0.08, 0.1, foot - 0.035, 0.01); bracket(); break;   // tovarniški relijski
          }
        });
      }
      if (n >= 15 && m.sill && !(K.fitted.spojler_strani && ma && ma.sc)) for (const sd of [-1, 1]) { const [xa, xb, y, z] = m.sill;   // (the sills' guards: a black plate along each, between the flaps; none where the garage's sliders take their place, sc)
        K.box((xa + xb) / 2, y, sd * z, xb - xa, 0.07, 0.012, 0, n === 16 ? [0.12, 0.12, 0.13] : BLK); }
    });
  }

  DELI.add('zadnje_luci', zadnjeLuci);
  DELI.add('auspuh', auspuh);
  DELI.add('prtljaznik', prtljaznik);
  DELI.add('vlecne_kljuke', vlecneKljuke);
  DELI.add('lovilci_blata', lovilciBlata);
})();
