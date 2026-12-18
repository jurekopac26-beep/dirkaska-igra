/* Career Atlas, the places' dioramas (#1554; docs/kariera-atlas.md, »Slike elementov«): each of the 12 places drawn as its picture in
   docs/kariera-atlas/elementi/ shows it (a model on its own slab: the lawn, the paving, the buildings, the cars, the trees, the fence).
   POLICE, CLUB, DEALER, SCHOOL, TRAIN, TROPHIES, GUEST CARS, NATIONAL, RACE OF THE WEEK, ATLAS CUP, ELITE, CIRCUIT, GARAGE (AIRFIELD and
   TRUCK DEPOT: the close view only, near: 1, 12. 12.; the world draws them on the map, #1573 their windows; RALLY, STREET RACE, OPEN ROADS:
   the hut only, 5. 12.). Built in metres round the place (x across, z towards the camera,
   y up), scaled into the world (K) and merged into ONE mesh with vertex colours (1 draw call, ~2.5 thousand vertices a place).
   window.AtlasElementi = { build(T3, pl, hAt, opt) → { mesh, verts, top, info }, IDS (the map's), NEAR (the close views'), lots, gnd, mapCol
   (the plan's palette for the world, js/kariera-atlas-svet.js) }; opt.v: 1 as
   the pictures, 2 on the land (no slab), 3 fewer small things (cars, lamps, props); opt.far(pl): the far places leave out their people (LOD);
   opt.flat: no earth under the slab; opt.all: the close view's own too (the close view, js/kariera-atlas-blizu.js). The walls darken down to the
   ground (a contact shadow in the shader, aBase: the place's floor) */
(function () {
  'use strict';
  const PI = Math.PI;
  // the colours of the pictures
  const WH = [.93, .93, .92], OFF = [.86, .86, .84], PAVE = [.78, .79, .8], LPAVE = [.86, .87, .88], ASPH = [.36, .37, .4], DASPH = [.28, .29, .32],
    LAWN = [.4, .55, .3], DLAWN = [.33, .47, .25], GLS = [.2, .27, .36], LGLS = [.55, .7, .8], WARM = [.95, .82, .55], BLUE = [.2, .38, .8],
    SBLUE = [.36, .55, .88], TEAL = [.13, .62, .5], DTEAL = [.1, .48, .42], PURP = [.52, .4, .84], MAG = [.8, .26, .62], PINK = [.92, .6, .82],
    ROOF = [.66, .35, .27], GOLD = [.84, .7, .36], STEEL = [.62, .64, .67], DSTEEL = [.42, .44, .47], WOOD = [.58, .43, .3], HEDGE = [.2, .33, .19],
    TREE = [.22, .38, .2], TRUNK = [.38, .28, .2], PANEL = [.16, .22, .42], YEL = [.92, .74, .2], RED = [.8, .2, .2], CAR = [[.93, .93, .93], [.75, .77, .8], [.5, .72, .64], [.86, .84, .78], [.56, .62, .72]];
  // the people (simple figures): the legs, the skin, the shirts
  const LEGS = [.27, .3, .4], SKIN = [.86, .7, .56], SHIRT = [[.85, .3, .26], [.3, .5, .85], [.95, .78, .3], [.94, .94, .92], [.2, .62, .52], [.92, .55, .25], [.86, .5, .74]];

  /* the plan's palette (docs/kariera-atlas/zemljevid.webp, elementi/): the dioramas' vertex colours (tone), the world's ground (gnd), its
     buildings and trees (mapCol) */
  function hsv(r, g, b) { const mx = Math.max(r, g, b), d = mx - Math.min(r, g, b); let h = 0;
    if (d > 1e-6) h = 60 * (mx === r ? ((g - b) / d + 6) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4);
    return [h, mx > 0 ? d / mx : 0, mx]; }
  function rgb(h, s, v) { const c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c, t = [[c, x, 0], [x, c, 0], [0, c, x], [0, x, c], [x, 0, c], [c, 0, x]][Math.floor(h / 60) % 6];
    return [t[0] + m, t[1] + m, t[2] + m]; }
  const pw = (v, K) => { let i = 1; while (i < K.length - 1 && v > K[i][0]) i++; const a = K[i - 1], b = K[i]; return a[1] + (b[1] - a[1]) * (v - a[0]) / (b[0] - a[0]); };
  const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // a diorama's colour as the plan has it (the grass olive, the paving light grey, no pure white, less saturation): up a top face, keep a car's
  // (the cars stay light), far on the map (more light there: the paving lighter)
  const UPN = [[0, 0], [.2, .2], [.3, .34], [.45, .38], [.95, .5]], UPF = [[0, 0], [.2, .2], [.3, .32], [.45, .42], [.95, .64]];
  function tone(r, g, b, up, keep, far) {
    let [h, s, v] = hsv(r, g, b);
    if (keep) { s *= .85; if (up && v > .5) v = .5 + (v - .5) * (far ? .4 : .12); }
    else if (s < .14) { const w = up ? pw(v, far ? UPF : UPN) : v > .74 ? .74 + (v - .74) * .55 : v, k = v > 0 ? w / v : 1; return up ? [r * k * .97, g * k, b * k * 1.04] : [r * k, g * k, b * k]; }
    else if (h >= 60 && h < 140 && s > .2) { s *= .55; v *= .7; }
    else if (h >= 140 && h <= 185 && s > .2) { s *= .7; v *= .7; }
    else { s *= .72; if (v > .6) v = .6 + (v - .6) * .55; }
    return rgb(h, s, v);
  }
  // the map's greens (the meadows, the woods): cooler, less saturated, the dark ones a little lighter; the rest muted
  function green(h, s, v) { const t = sm(48, 66, h) * (1 - sm(170, 190, h)) * sm(.08, .2, s); return rgb(h + (132 - h) * .42 * t, s * (1 - .32 * t), v + (.36 - v) * .25 * t); }
  const gnd = (r, g, b) => { const c = hsv(r, g, b); if (c[1] < .15 && c[2] > .7) { const k = (.7 + (c[2] - .7) * .5) / c[2]; return [r * k, g * k, b * k]; }   // (the snow, the light rock: no pure white)
    const q = green(c[0], c[1], c[2]), d = hsv(q[0], q[1], q[2]), t = sm(178, 194, d[0]) * (1 - sm(250, 265, d[0])) * sm(.25, .4, d[1]);   // (the sea, the lake: greyer blue, as the plan)
    return t > 0 ? rgb(d[0], d[1] * (1 - .3 * t), d[2]) : q; };
  function mapCol(c) {   // (the map's buildings and trees: the whites light grey, the red roofs brownish, the rest muted)
    const [h, s, v] = hsv(c[0], c[1], c[2]);
    if (s < .15) { const k = v > .7 ? (.7 + (v - .7) * .45) / v : 1; return [c[0] * k * .98, c[1] * k, c[2] * k * 1.02]; }
    if (h >= 60 && h <= 185 && s > .2) return green(h, s, v);
    return rgb(h, s * .78, v > .5 ? .5 + (v - .5) * .5 : v);
  }

  function kit() {
    const P = [], N = [], C = [], I = [];
    let E = { x: 0, y: 0, z: 0, c: 1, s: 0, k: 1 }, L = { a: 1, b: 0, c: 0, d: 1, e: 0, f: 0 };   // (L: the turns about a point, composed: a car's boxes inside the car's turn)
    const S = { far: false, n: 0 };
    const tp = (x, y, z) => { const X = L.a * x + L.b * z + L.e, Z = L.c * x + L.d * z + L.f; return [E.x + (X * E.c - Z * E.s) * E.k, E.y + y * E.k, E.z + (X * E.s + Z * E.c) * E.k]; };
    const tn = (x, y, z) => { const a = L.a * x + L.b * z, b = L.c * x + L.d * z; return [a * E.c - b * E.s, y, a * E.s + b * E.c]; };
    const rot = (x, z, r, f) => { const o = L, c = Math.cos(r || 0), s = Math.sin(r || 0), e = x - c * x + s * z, g = z - s * x - c * z;
      L = { a: o.a * c + o.b * s, b: o.b * c - o.a * s, c: o.c * c + o.d * s, d: o.d * c - o.c * s, e: o.a * e + o.b * g + o.e, f: o.c * e + o.d * g + o.f }; f(); L = o; };
    function face(pts, n, col) {
      const o = P.length / 3, nn = tn(n[0], n[1], n[2]);
      for (const p of pts) { P.push(...tp(p[0], p[1], p[2])); N.push(...nn); C.push(col[0], col[1], col[2]); }
      for (let i = 1; i < pts.length - 1; i++) I.push(o, o + i, o + i + 1);
    }
    function vtx(p, n, col) { P.push(...tp(p[0], p[1], p[2])); N.push(...tn(n[0], n[1], n[2])); C.push(col[0], col[1], col[2]); return P.length / 3 - 1; }
    // a box: centre x, z, bottom y; top: the roof's colour; ry: turned round its centre
    function bx(x, y, z, w, h, d, col, top, ry) {
      rot(x, z, ry, () => {
        const a = x - w / 2, b = x + w / 2, f = z + d / 2, k = z - d / 2, t = y + h;
        face([[a, t, f], [b, t, f], [b, t, k], [a, t, k]], [0, 1, 0], top || col);
        face([[a, y, f], [b, y, f], [b, t, f], [a, t, f]], [0, 0, 1], col);
        face([[b, y, k], [a, y, k], [a, t, k], [b, t, k]], [0, 0, -1], col);
        face([[a, y, k], [a, y, f], [a, t, f], [a, t, k]], [-1, 0, 0], col);
        face([[b, y, f], [b, y, k], [b, t, k], [b, t, f]], [1, 0, 0], col);
        // the windows: rows of panes on a plain white wall (a wall with its own glazing has a glass box in front, which hides them)
        if ((col === WH || col === OFF) && h >= 2.6 && w >= 3 && d >= 2.5 && w * d < 420) {
          const nf = Math.max(1, Math.floor(h / 3.1)), fh = h / nf, e = .05;
          for (let i = 0; i < nf; i++) {
            const y0 = y + (i + .32) * fh, y1 = y0 + Math.min(1.5, fh * .46);
            const nw = Math.floor((w - .8) / 2.3), nd = Math.floor((d - .8) / 2.3);
            for (let j = 0; j < nw; j++) { const c = x + ((j + .5) / nw - .5) * (w - .8), p = c - .62, q = c + .62;
              face([[p, y0, f + e], [q, y0, f + e], [q, y1, f + e], [p, y1, f + e]], [0, 0, 1], GLS);
              face([[q, y0, k - e], [p, y0, k - e], [p, y1, k - e], [q, y1, k - e]], [0, 0, -1], GLS); }
            for (let j = 0; j < nd; j++) { const c = z + ((j + .5) / nd - .5) * (d - .8), p = c - .62, q = c + .62;
              face([[a - e, y0, p], [a - e, y0, q], [a - e, y1, q], [a - e, y1, p]], [-1, 0, 0], GLS);
              face([[b + e, y0, q], [b + e, y0, p], [b + e, y1, p], [b + e, y1, q]], [1, 0, 0], GLS); }
          }
        }
      });
    }
    const ar = (x, z, w, d, col, y, ry) => rot(x, z, ry, () => face([[x - w / 2, y || .04, z + d / 2], [x + w / 2, y || .04, z + d / 2], [x + w / 2, y || .04, z - d / 2], [x - w / 2, y || .04, z - d / 2]], [0, 1, 0], col));
    function disc(x, y, z, r, col, seg) { const pts = []; for (let i = 0; i < (seg || 16); i++) { const a = -i / (seg || 16) * PI * 2; pts.push([x + Math.cos(a) * r, y, z + Math.sin(a) * r]); } face(pts, [0, 1, 0], col); }
    function ring(x, y, z, r0, r1, seg, colf) {   // a flat ring (the skid pad's kerb): colf(i) per segment
      for (let i = 0; i < seg; i++) { const a = i / seg * PI * 2, b = (i + 1) / seg * PI * 2, c = colf(i);
        face([[x + Math.cos(a) * r1, y, z + Math.sin(a) * r1], [x + Math.cos(b) * r1, y, z + Math.sin(b) * r1], [x + Math.cos(b) * r0, y, z + Math.sin(b) * r0], [x + Math.cos(a) * r0, y, z + Math.sin(a) * r0]].reverse(), [0, 1, 0], c); }
    }
    // a lathe round a vertical axis: rings [[r, y], …] from the bottom up, smooth; colf(seg) per segment (the dome's ribs)
    function lathe(x, y, z, rs, seg, col, colf) {
      for (let i = 0; i < seg; i++) {
        const a0 = i / seg * PI * 2, a1 = (i + 1) / seg * PI * 2, c = colf ? colf(i) : col, ids = [];
        for (let j = 0; j < rs.length; j++) {
          const [r, h] = rs[j], [rn, hn] = rs[Math.min(rs.length - 1, j + 1)], [rp, hp] = rs[Math.max(0, j - 1)], dr = rn - rp, dh = hn - hp, l = Math.hypot(dr, dh) || 1, nr = dh / l, ny = -dr / l;
          for (const a of [a0, a1]) ids.push(vtx([x + Math.cos(a) * r, y + h, z + Math.sin(a) * r], [Math.cos(a) * nr, ny, Math.sin(a) * nr], c));
        }
        for (let j = 0; j < rs.length - 1; j++) { const q = ids[j * 2]; I.push(q, q + 2, q + 1, q + 1, q + 2, q + 3); }
      }
    }
    const cy = (x, y, z, r, h, col, seg, top) => { lathe(x, y, z, [[r, 0], [r, h]], seg || 8, col); disc(x, y + h, z, r, top || col, seg || 8); };
    // a gable roof (the ridge along x), its eaves at y
    function gb(x, y, z, w, d, h, col, ry, end) {
      rot(x, z, ry, () => {
        const a = x - w / 2, b = x + w / 2, f = z + d / 2, k = z - d / 2, t = y + h, s = Math.hypot(h, d / 2);
        face([[a, y, f], [b, y, f], [b, t, z], [a, t, z]], [0, d / 2 / s, h / s], col);
        face([[b, y, k], [a, y, k], [a, t, z], [b, t, z]], [0, d / 2 / s, -h / s], col);
        face([[a, y, k], [a, y, f], [a, t, z]], [-1, 0, 0], end || WH); face([[b, y, f], [b, y, k], [b, t, z]], [1, 0, 0], end || WH);
      });
    }
    function hp(x, y, z, w, d, h, col, ry) {   // a hip roof
      rot(x, z, ry, () => {
        const a = x - w / 2, b = x + w / 2, f = z + d / 2, k = z - d / 2, t = y + h, i = Math.min(w, d) / 2;
        face([[a, y, f], [b, y, f], [b - i, t, z], [a + i, t, z]], [0, .6, .8], col); face([[b, y, k], [a, y, k], [a + i, t, z], [b - i, t, z]], [0, .6, -.8], col);
        face([[a, y, k], [a, y, f], [a + i, t, z]], [-.8, .6, 0], col); face([[b, y, f], [b, y, k], [b - i, t, z]], [.8, .6, 0], col);
      });
    }
    function vault(x, y, z, len, r, col, seg, endc, colf) {   // a half cylinder along x (the hangar)
      const ids = [];
      for (let i = 0; i <= seg; i++) { const a = i / seg * PI, n = [0, Math.sin(a), Math.cos(a)], c = colf ? colf(i) : col;
        ids.push(vtx([x - len / 2, y + Math.sin(a) * r, z + Math.cos(a) * r], n, c), vtx([x + len / 2, y + Math.sin(a) * r, z + Math.cos(a) * r], n, c)); }
      for (let i = 0; i < seg; i++) { const q = ids[i * 2]; I.push(q, q + 1, q + 2, q + 1, q + 3, q + 2); }
      for (const sx of [-1, 1]) { const pts = []; for (let i = 0; i <= seg; i++) { const a = i / seg * PI; pts.push([x + sx * len / 2, y + Math.sin(a) * r, z + Math.cos(a) * r]); } face(sx > 0 ? pts : pts.reverse(), [sx, 0, 0], endc || col); }
    }
    const tr = (x, z, s, col) => { s = s || 1; bx(x, 0, z, .5 * s, 1.6 * s, .5 * s, TRUNK); lathe(x, 1.2 * s, z, [[.4 * s, 0], [1.7 * s, .9 * s], [1.6 * s, 2.2 * s], [.5 * s, 3.2 * s], [0, 3.4 * s]], 6, col || TREE); };
    const pn = (x, z, s) => { s = s || 1; lathe(x, 0, z, [[1.5 * s, .6 * s], [0, 6.5 * s]], 6, HEDGE); };
    // a car (body and cabin), its length along its own x; turned by ry
    const KR = [], keep = (f) => { const o = P.length / 3; f(); KR.push(o, P.length / 3); };   // (the cars' vertices, from, to: the palette keeps them light)
    const GL = [], glow = (f) => { const o = P.length / 3; f(); GL.push(o, P.length / 3); };   // (the lit windows' vertices, from, to: the close view's CLUB, aGlow)
    function car(x, z, ry, col, l) { l = l || 4.4; keep(() => rot(x, z, ry, () => { bx(x, .2, z, l, .8, 1.8, col); bx(x - l * .06, 1, z, l * .5, .6, 1.6, GLS, col); })); }
    function van(x, z, ry, col, l) { l = l || 5.6; keep(() => rot(x, z, ry, () => { bx(x, .25, z, l, 2, 2, col); bx(x + l / 2 - .5, 1.2, z, .9, .8, 1.9, GLS, col); })); }
    function lamp(x, z, h) { h = h || 6; bx(x, 0, z, .2, h, .2, DSTEEL); bx(x + .5, h - .1, z, 1, .2, .4, WH); }
    function fence(x1, z1, x2, z2, h, col) { const l = Math.hypot(x2 - x1, z2 - z1); bx((x1 + x2) / 2, 0, (z1 + z2) / 2, l, h || 1.2, .12, col || DSTEEL, null, Math.atan2(z2 - z1, x2 - x1)); }
    function hedge(x1, z1, x2, z2) { const l = Math.hypot(x2 - x1, z2 - z1); bx((x1 + x2) / 2, 0, (z1 + z2) / 2, l, 1.4, 1.2, HEDGE, null, Math.atan2(z2 - z1, x2 - x1)); }
    function flag(x, z, h, col) { bx(x, 0, z, .15, h, .15, STEEL); bx(x + .7, h - 1.2, z, 1.3, 1, .06, col); }
    // a person as a simple figure (the legs, the shirt, the head; no face); the far places leave them out (LOD: lod(true))
    function man(x, z, col, ry) { if (S.far) return; bx(x, 0, z, .4, .86, .28, LEGS, null, ry); bx(x, .86, z, .52, .66, .32, col || SHIRT[(S.n++) % SHIRT.length], null, ry); bx(x, 1.52, z, .27, .28, .27, SKIN, null, ry); }
    // a tent (a gazebo): four posts, the valance, a pyramid roof
    function tent(x, z, w, col, h) { h = h || 2.4; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bx(x + a * (w / 2 - .1), 0, z + b * (w / 2 - .1), .12, h, .12, STEEL); bx(x, h - .45, z, w, .45, w, WH); hp(x, h, z, w + .2, w + .2, w * .3, col); }
    // a grandstand along x facing +z: the rows of seats step up and back from z (its front), the back wall; can: a cantilevered canopy over the upper rows (its fascia's colour)
    function stand(x, z, len, rows, c1, c2, can) {
      const rd = 1.3, rh = .75, back = z - rows * rd, top = rows * rh;
      for (let i = 0; i < rows; i++) bx(x, 0, z - (i + .5) * rd, len, (i + 1) * rh, rd, i % 2 ? c1 : c2);
      bx(x, 0, back - .25, len + .4, top + 1.4, .5, WH);
      if (!can) return;
      const y = top + 3.4, f = back + rows * rd * .32;
      for (let i = 0; i < 3; i++) bx(x + (i - 1) * len * .45, 0, back - .3, .3, y + .5, .3, STEEL);
      face([[x - len / 2 - .6, y, f], [x + len / 2 + .6, y, f], [x + len / 2 + .6, y + .6, back - .7], [x - len / 2 - .6, y + .6, back - .7]], [0, .99, .1], WH);
      bx(x, y - .4, f, len + 1.2, .4, .2, can);
      for (const s of [-1, 1]) { bx(x + s * (len / 2 + 1), 0, back, .35, y + 5, .35, STEEL); bx(x + s * (len / 2 + 1), y + 4.6, back + .3, 2.2, 1.2, .5, WH, STEEL); }   // (the floodlights)
    }
    // a lorry: the cab (its colour, never dark) and a white box trailer, along its own x (the cab at +x)
    function truck(x, z, ry, col, l) { l = l || 10; keep(() => rot(x, z, ry, () => { bx(x - .6, 0, z, l - 1.6, .55, 2, [.3, .31, .34]); bx(x - 1.3, .55, z, l - 2.6, 2.7, 2.4, WH); bx(x + l / 2 - 1.1, .3, z, 2.2, 2.5, 2.4, col); bx(x + l / 2 - .02, 1.55, z, .1, .9, 2.1, GLS); })); }
    function stripes(x, z, w, d, n, col, along) {   // painted bars (the crossings, the parking bays, the chequers)
      for (let i = 0; i < n; i++) { const t = (i + .5) / n - .5; if (along) ar(x + t * w, z, w / n * .5, d, col, .06); else ar(x, z + t * d, w, d / n * .5, col, .06); }
    }
    // the slab: the lawn on top, the white edge, a skirt down to the land
    function slab(w, d, col, skirt, th) {   // (th: its thickness, the close view's own: CLUB thin, as its picture)
      th = th || .6; bx(0, -th, 0, w + .8, th, d + .8, OFF, col || LAWN);
      if (skirt > .6) bx(0, -skirt, 0, w + 1.6, skirt - .6, d + 1.6, [.42, .47, .32]);   // (on a slope: the earth under the slab)
    }
    return { P, N, C, I, KR, keep, GL, glow, set: (e) => { E = e; }, lod: (far) => { S.far = !!far; }, man, tent, stand, truck, bx, ar, disc, ring, lathe, cy, gb, hp, vault, tr, pn, car, van, lamp, fence, hedge, flag, stripes, slab, face, rot };
  }

  // a tanker (the airfield's fuel truck, the depot's tanker): the chassis, the tank (a box under a half cylinder), the cab at +x; turned by r
  function tank(K, x, z, r, cab, body, l) {
    l = l || 7; K.keep(() => K.rot(x, z, r, () => { K.bx(x - .2, 0, z, l, .55, 2, [.3, .31, .34]); K.bx(x - 1.3, .55, z, l - 2.8, .75, 2.1, body); K.vault(x - 1.3, 1.3, z, l - 2.8, 1.05, body, 8, body);
      K.bx(x + l / 2 - 1.2, .3, z, 2, 2.35, 2.3, cab); K.bx(x + l / 2 - .17, 1.45, z, .08, .8, 2, GLS); K.bx(x - 1.3, 2.35, z, l - 3.4, .12, .5, STEEL); }));
  }

  /* the close views' common pieces (CLUB, GARAGE): a flat polygon, a strip, a box with its sides turned up, a lamp, a car as the pictures' */
  function nearKit(K) {
    const { bx, face, cy, keep, rot } = K, TY = [.14, .16, .19], DK = [.15, .17, .2], LT = [.95, .25, .2];
    // a flat polygon at y ([x, z] …, convex), wound to face up
    const fl = (pts, col, y) => { let s = 0; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length]; s += p[0] * q[1] - q[0] * p[1]; }
      face((s > 0 ? pts.slice().reverse() : pts).map(p => [p[0], y, p[1]]), [0, 1, 0], col); };
    const seg = (x1, z1, x2, z2, wd, col, y) => { const l = Math.hypot(x2 - x1, z2 - z1), nx = -(z2 - z1) / l * wd / 2, nz = (x2 - x1) / l * wd / 2;
      fl([[x1 + nx, z1 + nz], [x2 + nx, z2 + nz], [x2 - nx, z2 - nz], [x1 - nx, z1 - nz]], col, y); };
    // a box with its sides turned up (u, their normal's y: .48 the white walls, lighter in the shade; .6 the hedges, no contact shadow)
    const wb = (x, y, z, w, h, d, col, top, ry, u) => rot(x, z, ry, () => { const a = x - w / 2, b = x + w / 2, f = z + d / 2, k = z - d / 2, t = y + h, n = u || .48, q = Math.sqrt(1 - n * n);
      face([[a, t, f], [b, t, f], [b, t, k], [a, t, k]], [0, 1, 0], top || col); face([[a, y, f], [b, y, f], [b, t, f], [a, t, f]], [0, n, q], col);
      face([[b, y, k], [a, y, k], [a, t, k], [b, t, k]], [0, n, -q], col); face([[a, y, k], [a, y, f], [a, t, f], [a, t, k]], [-q, n, 0], col);
      face([[b, y, f], [b, y, k], [b, t, k], [b, t, f]], [q, n, 0], col); });
    // a lamp as the picture's: the thin dark pole, the light head; foot: its white foot (the car park)
    const lp = (x, z, h, foot) => { bx(x, 0, z, .1, h, .1, DK); bx(x - .38, h - .08, z + .06, .8, .07, .07, DK, null, -.16); keep(() => { bx(x - .78, h - .2, z + .13, .46, .13, .3, WH); if (foot) cy(x, 0, z, .3, .14, WH, 8); }); };
    // a car as the picture's, small (its front at its own +x): the wheels, the body, the cabin (its glass, the windscreen and the back
    // window sloped, the roof in the body's colour) or the open seats, the tail lights; t: its shape (CAR); boot: its boot open; kept light
    // (kombi: the plan's tall estate, its roof long, its back upright, the wheels showing under the body; suv: the same, larger)
    const CAR = { kombi: [.92, 1.6, -.48, .2, -.47, .01], suv: [1, 1.78, -.48, .21, -.47, .02], open: [.72] };
    const car = (x, z, ry, col, t, boot) => { const l = t === 'suv' ? 4.1 : 3.9, w = 1.66, [b, h, r0, f0, r1, f1] = CAR[t];
      keep(() => rot(x, z, ry, () => {
        for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(x + sx * l * .31, 0, z + sz * (w / 2 - .1), .62, .62, .24, TY);
        bx(x, .32, z, l, b - .32, w, col);
        if (t === 'open') { face([[x + l * .1, b, z + .7], [x + l * .1, b, z - .7], [x + l * .04, b + .36, z - .66], [x + l * .04, b + .36, z + .66]], [.98, .2, 0], GLS);
          for (const sz of [-1, 1]) bx(x - l * .1, b - .1, z + sz * .36, .42, .3, .5, WOOD); }
        else { const R0 = x + r0 * l, F0 = x + f0 * l, R1 = x + r1 * l, F1 = x + f1 * l, P = w / 2 - .04, Q = w / 2 - .14, H = h - b, u = Math.hypot(H, F0 - F1), v = Math.hypot(H, R1 - R0);
          const yb = b + .08, yt = h - .08, tb = (yb - b) / H, tt = (yt - b) / H, rb = R0 + (R1 - R0) * tb + .12, fb = F0 + (F1 - F0) * tb - .1, rt = R0 + (R1 - R0) * tt + .12, ft = F0 + (F1 - F0) * tt - .1;
          for (const s of [1, -1]) { const zb = z + s * (P + (Q - P) * tb + .015), zt = z + s * (P + (Q - P) * tt + .015), o = (p) => s > 0 ? p : [p[1], p[0], p[3], p[2]];
            face(o([[R0, b, z + s * P], [F0, b, z + s * P], [F1, h, z + s * Q], [R1, h, z + s * Q]]), [0, .1, s * .995], col);
            face(o([[rb, yb, zb], [fb, yb, zb], [ft, yt, zt], [rt, yt, zt]]), [0, .1, s * .995], GLS);
            { const m = (rb + fb) / 2 - .05, n = (rt + ft) / 2 - .05, zm = z + s * (P + (Q - P) * tb + .03), zn = z + s * (P + (Q - P) * tt + .03);
              face(o([[m, yb, zm], [m + .12, yb, zm], [n + .12, yt, zn], [n, yt, zn]]), [0, .1, s * .995], col); } }
          face([[F0, b, z + P], [F0, b, z - P], [F1, h, z - Q], [F1, h, z + Q]], [H / u, (F0 - F1) / u, 0], GLS); face([[R0, b, z - P], [R0, b, z + P], [R1, h, z + Q], [R1, h, z - Q]], [-H / v, (R1 - R0) / v, 0], GLS);
          face([[R1, h, z + Q], [F1, h, z + Q], [F1, h, z - Q], [R1, h, z - Q]], [0, 1, 0], col);
          if (boot) { face([[x - l / 2 + .06, b + .01, z + .62], [R0 - .04, b + .01, z + .62], [R0 - .04, b + .01, z - .62], [x - l / 2 + .06, b + .01, z - .62]], [0, 1, 0], DK); bx(R0 - .1, b, z, .06, .62, 1.3, col); } }
        for (const sz of [-1, 1]) bx(x - l / 2 - .02, b - .26, z + sz * (w / 2 - .26), .06, .14, .32, LT);
      })); };
    // a prism between two points (RACE OF THE WEEK's arch, its posts; TRUCK DEPOT's mixer drum, its crane): n sides round it (r: [r0, r1], tapered)
    const tube = (a, b, r, col, n) => { n = n || 8; const R = r.length ? r[1] : r; r = r.length ? r[0] : r; const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]), u = d.map(v => v / l), p = Math.abs(u[1]) < .9 ? [0, 1, 0] : [1, 0, 0];
      const cr = (m, q) => [m[1] * q[2] - m[2] * q[1], m[2] * q[0] - m[0] * q[2], m[0] * q[1] - m[1] * q[0]], s0 = cr(u, p), ls = Math.hypot(s0[0], s0[1], s0[2]), s = s0.map(v => v / ls), t = cr(u, s);
      for (let i = 0; i < n; i++) { const a0 = i / n * PI * 2, a1 = (i + 1) / n * PI * 2, am = (a0 + a1) / 2, o = (g) => [s[0] * Math.cos(g) + t[0] * Math.sin(g), s[1] * Math.cos(g) + t[1] * Math.sin(g), s[2] * Math.cos(g) + t[2] * Math.sin(g)], m = o(a0), q = o(a1);
        face([[a[0] + m[0] * r, a[1] + m[1] * r, a[2] + m[2] * r], [a[0] + q[0] * r, a[1] + q[1] * r, a[2] + q[2] * r], [b[0] + q[0] * R, b[1] + q[1] * R, b[2] + q[2] * R], [b[0] + m[0] * R, b[1] + m[1] * R, b[2] + m[2] * R]], o(am), col); } };
    return { fl, seg, wb, lp, car, tube };
  }

  /* CLUB in the close view as its picture (docs/kariera-atlas/elementi/club.webp): the clubhouse with its veranda, the stand, the gantry
     over the start, the bend with its kerbs and the tyre wall, the paddock's apron with the tent, the van and the trailer, the picnic
     lawn, the car park, the people; the slab thin with its light edge (th). Its own colours (tone() makes them the picture's); the light
     sides turned a little up (lighter in the shade, as the picture's); the map keeps its own CLUB (v 2, 3) */
  function clubNear(K) {
    const { bx, ar, face, cy, lathe, gb, hp, man, keep, rot, glow } = K, { fl, seg, wb, lp, car } = nearKit(K);
    const LN = [.389, .603, .388], PK = [.86, .86, .86], AP = [.97, 1, 1], AS = [.4, .415, .45], RO = [.7, .8, .78], GS = [.333, .585, .364], KG = [.25, .62, .5],
      HW = [.83, .88, .96], RF = [.24, .285, .36], CH = [.56, .4, .36], DECK = [.45, .42, .4], VR = [.84, .85, .84], WIN = [1, .7, .3], DK = [.15, .17, .2],
      SE = [.3, .66, .48], SR = [.52, .55, .59], PL = [.58, .64, .75], GR = [.26, .82, .56], LT = [.95, .25, .2], HG = [.18, .33, .21], HT = [.334, .471, .337],
      TD = [.19, .36, .23], PN = [.23, .43, .22], BR = [.3, .6, .6], TN = [.24, .81, .6], TRL = [.2, .21, .24], TY = [.14, .16, .19], TYW = [.15, .16, .18], TNZ = [.3, .86, .64], TNX = [.17, .62, .52], BOX = [.6, .45, .3],
      RL = [.8, .82, .84], CT = [.3, .62, .5], CB = [.56, .7, .85], CS = [.8, .82, .85], CC = [.92, .88, .74], FR = [.93, .94, .93], LW = [.8, .82, .84],
      RIM = [.4, .585, .33], ST = [[.2, .62, .52], [.94, .94, .92], [.5, .65, .85], [.6, .62, .65]];
    // the bend: ellipses about its centre (t in degrees), a band between two of them in n pieces (col or col(i))
    const CX = 12.7, CZ = -3.6, el = (a, b, t) => [CX - a * Math.cos(t * PI / 180), CZ - b * Math.sin(t * PI / 180)];
    const band = (a0, b0, a1, b1, t0, t1, n, col, y) => { for (let i = 0; i < n; i++) { const s = t0 + (t1 - t0) * i / n, e = t0 + (t1 - t0) * (i + 1) / n;
      fl([el(a0, b0, s), el(a1, b1, s), el(a1, b1, e), el(a0, b0, e)], typeof col === 'function' ? col(i) : col, y); } };
    // a window on a wall facing +x (at x) or +z (at z): the light frame (nf: none), the warm pane (lit inside: it glows, aGlow), the thin dark muntins
    const wx = (x, z, w, y0, y1) => { const m = (y0 + y1) / 2;
      face([[x, y0 - .12, z + w / 2 + .12], [x, y0 - .12, z - w / 2 - .12], [x, y1 + .12, z - w / 2 - .12], [x, y1 + .12, z + w / 2 + .12]], [.877, .48, 0], FR);
      glow(() => face([[x + .02, y0, z + w / 2], [x + .02, y0, z - w / 2], [x + .02, y1, z - w / 2], [x + .02, y1, z + w / 2]], [1, 0, 0], WIN));
      face([[x + .04, y0, z + .035], [x + .04, y0, z - .035], [x + .04, y1, z - .035], [x + .04, y1, z + .035]], [1, 0, 0], DK);
      face([[x + .04, m - .035, z + w / 2], [x + .04, m - .035, z - w / 2], [x + .04, m + .035, z - w / 2], [x + .04, m + .035, z + w / 2]], [1, 0, 0], DK); };
    const wz = (x, z, w, y0, y1, nf) => { const m = (y0 + y1) / 2;
      if (!nf) face([[x - w / 2 - .12, y0 - .12, z], [x + w / 2 + .12, y0 - .12, z], [x + w / 2 + .12, y1 + .12, z], [x - w / 2 - .12, y1 + .12, z]], [0, .48, .877], FR);
      glow(() => face([[x - w / 2, y0, z + .02], [x + w / 2, y0, z + .02], [x + w / 2, y1, z + .02], [x - w / 2, y1, z + .02]], [0, 0, 1], WIN));
      face([[x - .035, y0, z + .04], [x + .035, y0, z + .04], [x + .035, y1, z + .04], [x - .035, y1, z + .04]], [0, 0, 1], DK);
      face([[x - w / 2, m - .035, z + .04], [x + w / 2, m - .035, z + .04], [x + w / 2, m + .035, z + .04], [x - w / 2, m + .035, z + .04]], [0, 0, 1], DK); };
    // a white bargeboard along a gable's edge (x1, y1 to x2, y2 on the wall at z)
    const bb = (x1, y1, x2, y2, z) => { const l = Math.hypot(x2 - x1, y2 - y1), nx = -(y2 - y1) / l * .3, ny = (x2 - x1) / l * .3;
      face([[x1, y1, z], [x2, y2, z], [x2 + nx, y2 + ny, z], [x1 + nx, y1 + ny, z]], [0, .69, .724], WH); };
    // the guard rail on its dark posts
    const rail = (x1, z1, x2, z2) => bx((x1 + x2) / 2, .42, (z1 + z2) / 2, Math.hypot(x2 - x1, z2 - z1), .3, .1, RL, null, Math.atan2(z2 - z1, x2 - x1));
    const post = (x, z) => bx(x, 0, z, .14, .75, .14, DK);

    // the ground: the lawn, the car park, the paths
    ar(0, 0, 42.8, 34.8, LN, .02); ar(-15.45, 13.3, 11.9, 8.2, PK); ar(-9.2, 7.5, 1.6, 19.8, PK); seg(-16.5, -1.7, -8.4, -2.5, 1.6, PK, .045);
    seg(-10.5, -2.6, -10.5, -12.8, 1.4, PK, .045); ar(-3.8, -12.6, 9.8, 1.5, PK);
    // the slab's light edge (the picture's thin light band, a dark line under it: th)
    face([[-21.4, -.16, 17.42], [21.42, -.16, 17.42], [21.42, 0, 17.42], [-21.4, 0, 17.42]], [0, 1, 0], RIM);
    face([[21.42, -.16, 17.42], [21.42, -.16, -17.4], [21.42, 0, -17.4], [21.42, 0, 17.42]], [0, 1, 0], RIM);
    // the track: the start straight, the bend, the back straight; the run-off, the white lines, the kerbs, the start's chequers, the bays
    ar(5.7, 6.9, 7.8, 21, AS); band(3.1, 3.1, 10.9, 10.6, 0, 90, 12, AS, .04); ar(17.05, -10.45, 8.7, 7.5, AS);
    band(11.9, 11.3, 14.6, 12.7, 8, 90, 10, RO, .03); ar(17.05, -15.6, 8.7, 1.2, RO, .03);
    ar(1.975, 6.9, .15, 21, WH, .06); band(10.65, 10.35, 10.8, 10.5, 0, 90, 12, WH, .06); ar(17.05, -14.025, 8.7, .15, WH, .06);
    ar(8.925, 6.9, .15, 21, WH, .06); band(3.7, 3.7, 3.85, 3.85, 0, 90, 8, WH, .06); ar(17.05, -7.375, 8.7, .15, WH, .06);
    band(10.9, 10.6, 11.9, 11.4, 15, 90, 15, i => i % 2 ? WH : KG, .07); for (let i = 0; i < 3; i++) ar(13.115 + i * .83, -14.6, .83, .8, i % 2 ? KG : WH, .07);
    band(3.1, 3.1, 3.7, 3.7, 0, 90, 8, i => i % 2 ? WH : KG, .07);
    for (let i = 0; i < 3; i++) ar(.7 + i * .8, -.3, .8, .45, i % 2 ? WH : KG, .07);
    for (let i = 0; i < 15; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) ar(1.9 + (i + .5) * .507, 4.225 + j * .45, .507, .45, WH, .06);
    for (const [x, z] of [[4.1, 10.5], [7.7, 7.9], [7.7, 13.1]]) seg(x - 1.65, z - .39, x + 1.65, z + .39, .15, WH, .06);
    // the paddock: its grass, the apron; the guard rail round the bend's inside, the fence by the lawn
    ar(15.5, 5.35, 11.8, 24.1, GS, .03);
    fl([[11, 17.4], [21.4, 17.4], [21.4, -5.3], el(1.7, 1.7, 90), el(1.7, 1.7, 60), el(1.7, 1.7, 30), el(1.7, 1.7, 0)], AP, .05);
    rail(9.8, 17.2, 9.8, -3.6); for (let z = 16.6; z > -3.6; z -= 2.3) post(9.8, z);
    for (let i = 0; i < 6; i++) { const p = el(2.9, 2.9, i * 15), q = el(2.9, 2.9, i * 15 + 15); rail(p[0], p[1], q[0], q[1]); if (i % 2) post(q[0], q[1]); }
    rail(12.7, -6.5, 21.2, -6.5); for (let x = 14.6; x < 21.4; x += 2.3) post(x, -6.5);
    rail(-1.8, 16.9, -1.8, 3.7); for (let i = 0; i < 7; i++) post(-1.8, 16.9 - i * 2.2);
    // the tyre wall round the bend and along the back straight, one low wall as the plan's: its pieces (a tyre's width) a little lighter
    // and darker in turn, the lower half darker (the stacked tyres), the top's edges bevelled; closed at its two ends; the small stack by the start
    { const A = [], B = [], h = .64, c = .1;
      for (let t = 10; t < 90; t += 2) { A.push(el(14.25, 12.35, t)); B.push(el(15.45, 13.55, t)); }
      for (let x = 12.7; x <= 21.05; x += .7) { A.push([x, -15.95]); B.push([x, -17.15]); }
      const T0 = [.165, .175, .195], T1 = [.195, .205, .225], TL = [.12, .13, .15], TH = [.09, .095, .11];
      const side = (p, q, n, y0, y1, col) => face([[p[0], y0, p[1]], [q[0], y0, q[1]], [q[0], y1, q[1]], [p[0], y1, p[1]]], n, col);
      for (let i = 0; i + 1 < A.length; i++) { const a0 = A[i], a1 = A[i + 1], b0 = B[i], b1 = B[i + 1], col = i % 2 ? T0 : T1;
        const dx = b0[0] - a0[0], dz = b0[1] - a0[1], l = Math.hypot(dx, dz), ux = dx / l, uz = dz / l;   // (across the wall, inside to outside)
        const ia0 = [a0[0] + ux * c, a0[1] + uz * c], ia1 = [a1[0] + ux * c, a1[1] + uz * c], ob0 = [b0[0] - ux * c, b0[1] - uz * c], ob1 = [b1[0] - ux * c, b1[1] - uz * c];
        face([[ia0[0], h, ia0[1]], [ia1[0], h, ia1[1]], [ob1[0], h, ob1[1]], [ob0[0], h, ob0[1]]], [0, 1, 0], col);
        face([[a0[0], h - c, a0[1]], [a1[0], h - c, a1[1]], [ia1[0], h, ia1[1]], [ia0[0], h, ia0[1]]], [-ux * .7, .7, -uz * .7], col);
        face([[b0[0], h - c, b0[1]], [b1[0], h - c, b1[1]], [ob1[0], h, ob1[1]], [ob0[0], h, ob0[1]]], [ux * .7, .7, uz * .7], col);
        { const vx = a1[0] - a0[0], vz = a1[1] - a0[1], vl = Math.hypot(vx, vz), r = .13, mx = (a0[0] + a1[0] + b0[0] + b1[0]) / 4, mz = (a0[1] + a1[1] + b0[1] + b1[1]) / 4;   // (the tyres' dark middles on the top)
          for (const k of [-.3, .3]) { const cx = mx + ux * k, cz = mz + uz * k, ax = vx / vl * r, az = vz / vl * r, bxx = ux * r, bz = uz * r;
            face([[cx - ax - bxx, h + .005, cz - az - bz], [cx + ax - bxx, h + .005, cz + az - bz], [cx + ax + bxx, h + .005, cz + az + bz], [cx - ax + bxx, h + .005, cz - az + bz]], [0, 1, 0], TH); } }
        for (const [p, q, n] of [[a0, a1, -1], [b0, b1, 1]]) { side(p, q, [n * ux, 0, n * uz], 0, h * .48, TL); side(p, q, [n * ux, 0, n * uz], h * .48, h - c, col); } }
      for (const i of [0, A.length - 1]) { const a = A[i], b = B[i], ex = (i ? A[i][0] - A[i - 1][0] : A[0][0] - A[1][0]), ez = (i ? A[i][1] - A[i - 1][1] : A[0][1] - A[1][1]), el2 = Math.hypot(ex, ez);
        face([[a[0], 0, a[1]], [b[0], 0, b[1]], [b[0], h, b[1]], [a[0], h, a[1]]], [ex / el2, 0, ez / el2], TL); } }
    for (const x of [-2.9, -2.2]) for (const z of [.3, -.4, -1.1]) cy(x, 0, z, .34, .8, TYW, 6);
    // the gantry over the start: the pillars, the beam, the banner (plain), the light bar with its five red lights
    for (const x of [-.5, 11]) { bx(x, 0, 3.1, 1.3, .3, 1.3, PL); bx(x, .3, 3.1, .8, 6.1, .8, PL); }
    bx(5.25, 5.6, 3.1, 12.3, .8, .8, PL); bx(4.6, 3.6, 3.6, 8.6, 2, .2, GR); bx(4.65, 3, 3.6, 4.3, .6, .3, DK);
    for (let i = 0; i < 5; i++) bx(2.85 + i * .9, 3.12, 3.8, .36, .36, .1, LT);
    // the cars by the start, in the car park, under the tent; the van (its back with two dark windows and the red lights towards its trailer) and the trailer
    for (const [x, z, c, t] of [[4, 7.6, WH, 'kombi'], [4.3, 13.4, CT, 'kombi'], [7.6, 10.3, CB, 'open'], [7.9, 15.9, CS, 'kombi']]) car(x, z, -1.34, c, t);
    car(-16.1, 14.3, -1.4, WH, 'kombi'); car(-13.3, 13.9, -1.4, WH, 'suv'); car(16.55, 3.6, 2.5, CC, 'kombi', 1);
    // the van: its box, the short sloped bonnet and the big windscreen at its front (+x), the side windows, the back's two windows and red lights
    keep(() => rot(13, 13.9, PI, () => { const x = 13, z = 13.9, F = x + 1.5, N = x + 2.35, P = .975;
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) bx(x + sx * 1.5, 0, z + sz * .86, .66, .66, .28, TY);
      wb(x - .42, .32, z, 3.85, 1.6, 1.95, HW, null, 0, .62); wb(x + 1.93, .32, z, .86, .7, 1.95, HW, null, 0, .62);
      face([[F, 1.92, z + P], [F, 1.92, z - P], [N - .05, 1.02, z - P], [N - .05, 1.02, z + P]], [.85, .53, 0], GLS);
      for (const s of [1, -1]) face(s > 0 ? [[F, 1.02, z + P], [N - .05, 1.02, z + P], [F, 1.92, z + P]] : [[N - .05, 1.02, z - P], [F, 1.02, z - P], [F, 1.92, z - P]], [0, 0, s], HW);
      for (const sz of [-1, 1]) { bx(x + 1.05, 1.15, z + sz * .99, .75, .55, .04, GLS); bx(x - .2, 1.15, z + sz * .99, 1.3, .55, .04, GLS);
        bx(x - 2.36, 1.12, z + sz * .45, .06, .5, .7, GLS); bx(x - 2.36, .7, z + sz * .8, .06, .24, .26, LT); }
    }));
    keep(() => { bx(18.3, .5, 13.85, 4.1, .16, 2, TRL); for (const z of [12.9, 14.8]) bx(18.3, .66, z, 4.1, .12, .1, RL);
      for (const s of [-1, 1]) bx(15.85, .52, 13.85 + s * .3, 1.1, .1, .1, TRL, null, s * .5); for (const z of [12.71, 14.99]) bx(18.3, 0, z, .66, .66, .26, TY);
      for (const z of [13.1, 14.6]) bx(20.37, .45, z, .06, .18, .3, LT); });
    for (const z of [12.4, 15.5]) ar(16, z, 9.6, .14, WH, .06);
    // the tent with its table and cooler, the tyre rack, the box, the lamp
    for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bx(16.18 + a * 2.1, 0, 3.1 + b * 1.75, .1, 2.3, .1, DK);
    { const A = [13.9, 2.3, 5], B = [18.45, 2.3, 5], C = [18.45, 2.3, 1.2], D = [13.9, 2.3, 1.2], R1 = [15.85, 3.42, 3.1], R2 = [16.5, 3.42, 3.1];
      face([A, B, R2, R1], [0, .85, .527], TNZ); face([B, C, R2], [.66, .75, 0], TNX); face([C, D, R1, R2], [0, .75, -.66], TN); face([D, A, R1], [-.66, .75, 0], TN); }
    bx(17.5, .72, 1, 1.5, .08, .8, WOOD); bx(17.5, 0, 1, 1.2, .72, .1, DK); keep(() => wb(18.85, 0, 1, .8, .7, .55, WH));
    bx(19.5, 0, 6.9, 1.7, .12, .9, DK); cy(19.1, .12, 6.9, .38, 1.7, TY, 8); cy(19.9, .12, 6.9, .38, 1.2, TY, 8); bx(19.7, 0, 8.1, .9, .9, .9, BOX); lp(20.4, 8.8, 5.5);

    // the clubhouse: the walls, the roof along z (its gable to the front, light, its white bargeboards), the windows, the cupola, the chimney
    bx(-16, 0, -11.25, 9, 2.9, 9.3, HW); gb(-16, 2.9, -11.25, 9.9, 9.8, 3.9, RF, PI / 2, HW);
    keep(() => { face([[-20.9, 2.9, -6.28], [-11.1, 2.9, -6.28], [-16, 6.8, -6.28]], [0, .69, .724], WH); bb(-21.05, 2.8, -16, 6.95, -6.24); bb(-16, 6.95, -10.95, 2.8, -6.24); });
    wz(-16, -6.25, 2.2, 4.1, 5, 1);
    for (const z of [-8.6, -11.3, -14]) wx(-11.48, z, .8, 1.05, 2.2);
    for (const x of [-18.6, -13.2]) wz(x, -6.58, .9, 1.05, 2.15); face([[-16.5, .5, -6.58], [-15.5, .5, -6.58], [-15.5, 2.4, -6.58], [-16.5, 2.4, -6.58]], [0, 0, 1], DK);
    keep(() => { wb(-16, 6.3, -10.8, 1.4, 1.5, 1.4, WH); for (let i = 0; i < 3; i++) { bx(-15.28, 6.65 + i * .32, -10.8, .04, .1, 1, SR); bx(-16, 6.65 + i * .32, -10.08, 1, .1, .04, SR); } });
    hp(-16, 7.8, -10.8, 1.8, 1.8, .75, TN);
    bx(-13.5, 4.5, -13, .65, 3, .65, CH); bx(-13.5, 7.5, -13, .82, .15, .82, [.5, .36, .33]);
    // the veranda: the deck, the posts and rails, its roof (dark under the gable, light out to the green fascia), the steps; the flag, the lamp
    bx(-16, 0, -5.3, 9.6, .5, 2.6, DECK);
    face([[-20.9, 2.9, -5.3], [-11.1, 2.9, -5.3], [-11.1, 3.7, -6.3], [-20.9, 3.7, -6.3]], [0, .78, .625], [.18, .23, .31]);
    keep(() => face([[-20.9, 2.25, -3.75], [-11.1, 2.25, -3.75], [-11.1, 2.9, -5.3], [-20.9, 2.9, -5.3]], [0, .69, .72], VR));
    bx(-16, 2, -3.75, 9.8, .3, .1, GR);
    keep(() => {
      for (const x of [-20.6, -18.2, -15.8, -13.4, -11.3]) wb(x, .5, -4.15, .16, 1.9, .16, WH);
      for (const [a, b] of [[-20.6, -15.2], [-13.8, -11.3]]) { for (const y of [.75, 1.35]) wb((a + b) / 2, y, -4.15, b - a, .08, .08, WH); for (let x = a + .5; x < b; x += .5) wb(x, .5, -4.15, .06, .9, .06, WH); }
      for (const y of [.75, 1.35]) wb(-11.3, y, -5.4, .08, .08, 2.5, WH);
    });
    bx(-14.5, 0, -3.7, 1.4, .34, .5, WOOD); bx(-14.5, 0, -3.25, 1.4, .17, .45, WOOD);
    bx(-10.8, 0, -3.8, .1, 7, .1, STEEL); face([[-10.75, 5.6, -3.8], [-8.95, 6.3, -3.8], [-10.75, 7, -3.8]], [0, 0, 1], GR); lp(-7.9, -6.9, 5);
    // the trees behind: two round ones (their trunks behind the house), a cypress, two pines
    for (const [x, z, yc, r] of [[-20, -17, 6.15, 1.75], [-12.85, -17, 6.8, 2]]) { bx(x, 0, z, .32, yc - r * .6, .32, TRUNK);
      lathe(x, yc - r, z, [[.3 * r, 0], [.85 * r, .3 * r], [r, .95 * r], [.82 * r, 1.55 * r], [.4 * r, 1.9 * r], [0, 2 * r]], 7, TD); }
    bx(-8.95, 0, -16.9, .3, 1.2, .3, TRUNK); lathe(-8.95, 0, -16.9, [[.45, .9], [.6, 2.6], [.42, 5.6], [0, 8.6]], 6, TD);
    for (const [x, s] of [[3.95, 1.03], [6.95, .9]]) { bx(x, 0, -16.7, .35, 1.1 * s, .35, TRUNK);
      lathe(x, 0, -16.7, [[1.1 * s, 1 * s], [.5 * s, 2.8 * s], [.95 * s, 2.8 * s], [.4 * s, 4.6 * s], [.75 * s, 4.6 * s], [.25 * s, 6.2 * s], [0, 7.2 * s]], 6, PN); }
    // the stand facing the track: the low light front wall, the rows of seats, the back wall, the end wall on the right (thin, light grey,
    // lower than the roof and set back from its front, as the plan's), the light roof sloping to the back on its posts with the green fascia,
    // the people sitting (white, blue)
    const SX = -3.8, EW = [.8, .82, .84];
    bx(SX, 0, -13.5, 9.3, .95, .2, LW);
    for (let i = 0; i < 4; i++) bx(SX, 0, -14.05 - i * .8, 9.1, .6 + i * .5, .8, SE);
    bx(SX, 0, -17.1, 9.5, 3.4, .5, [.7, .74, .78]);
    wb(SX + 4.68, 0, -15.75, .14, 3.5, 3, EW, EW, 0, .3);
    face([[SX - 4.9, 5.5, -13.2], [SX + 4.95, 5.5, -13.2], [SX + 4.95, 4.55, -17.8], [SX - 4.9, 4.55, -17.8]], [0, .98, -.2], [.66, .69, .72]);
    bx(SX, 5.05, -13.2, 9.85, .5, .15, GR); for (const x of [-4.25, 0, 4.25]) bx(SX + x, 0, -13.35, .2, 5.05, .2, DK);
    for (const [x, i, c] of [[-3.6, 0, 1], [-1.9, 0, 2], [1.8, 0, 1], [3.4, 0, 2], [-2.8, 1, 2], [.4, 1, 1], [2.6, 1, 1], [-3.9, 2, 1], [-.6, 2, 2], [1.7, 3, 1]]) {
      const y = .6 + i * .5, z = -14.15 - i * .8; bx(SX + x, y, z, .42, .5, .28, ST[c]); bx(SX + x, y + .5, z, .24, .24, .24, SKIN); }

    // the picnic lawn: the hedges, the parasols with their tables, the benches; the car park's white wall, its pillars; the lamps; the booth
    wb(-14.9, 0, 8.5, 9.6, .8, 1.3, HG, HT, 0, .6); wb(-20.4, 0, 2.8, 1, .9, 10.6, HG, HT, 0, .6);   // (low and broad, as the plan's: the tops lit, the sides dark)
    for (const [x, z, c] of [[-16, 4.2, TN], [-12, 2.8, WH]]) {
      bx(x, 0, z, .08, 2.1, .08, STEEL); bx(x, .7, z, 1, .08, 1, WOOD); for (const s of [-1, 1]) bx(x + s * 1.1, 0, z, .45, .45, 1.6, WOOD);
      if (c === WH) keep(() => lathe(x, 2, z, [[1.6, 0], [0, .55]], 8, WH)); else lathe(x, 2, z, [[1.6, 0], [0, .55]], 8, c);
    }
    for (const [x, z] of [[-17.8, 1.6], [-14, 5.4]]) bx(x, 0, z, 1.6, .45, .45, WOOD);
    keep(() => {
      wb(-17.45, 0, 16.9, 7.9, .6, .16, WH); wb(-5.3, 0, 16.9, 4.4, .6, .16, WH); cy(-14.9, 0, 16.4, .28, .22, WH, 8);
      for (const x of [-13.5, -7.5]) wb(x, 0, 16.9, .5, 1.1, .5, WH);
      wb(-4.8, .25, 4.2, 2.6, 2.6, 2.6, WH);
    });
    bx(-4.8, 0, 4.2, 3, .25, 3, PK); wb(-4.8, 2.85, 4.2, 3.3, .3, 3.3, BR, BR);
    face([[-5.9, 1.1, 5.52], [-3.7, 1.1, 5.52], [-3.7, 2.3, 5.52], [-5.9, 2.3, 5.52]], [0, 0, 1], [.1, .14, .15]);
    face([[-3.48, 1.1, 5.3], [-3.48, 1.1, 3.1], [-3.48, 2.3, 3.1], [-3.48, 2.3, 5.3]], [1, 0, 0], [.1, .14, .15]);
    lp(-7.7, 5.1, 5); lp(-10.8, 15.2, 3.9, 1);
    // the people (simple figures)
    for (const [x, z, c] of [[-5.2, 12.9, 0], [-7.2, 10.9, 1], [-6.8, 9.4, 0], [-4.4, 10.7, 2], [-5.5, 9.3, 3], [-6.1, 7.2, 0], [-4.4, 7.5, 1], [-.4, 15.9, 1],
      [-15.9, 2.3, 1], [-15.3, -3, 3], [-13, -2.2, 0], [14.3, 4.7, 2]]) man(x, z, ST[c]);
  }

  /* GARAGE in the close view as its picture (docs/kariera-atlas/elementi/garage.webp): the workshop with its open front, the yellow fascia
     and the flat roof (the skylights, the unit, the flag), the house (white, the wooden corner with the door, the dark upper windows, the lit
     ones below, the dark flat roof with the solar panels), the deck with the parasol and the grill, the forecourt with its marks, the driveway
     between its hedges, the white wall with the gate, the striped lawns, the hedges, the dark trees; the slab thin with its light edge (th).
     Its own colours (tone() makes them the picture's), as CLUB's; the map keeps its own GARAGE (v 2, 3) */
  function garageNear(K) {
    const { bx, ar, face, cy, lathe, keep, rot, glow } = K, { fl, seg, wb, lp, car } = nearKit(K);
    const LN = [.35, .5, .275], LS = [.42, .6, .33], PK = [.86, .86, .86], PL = [.8, .8, .8], HG = [.18, .33, .21], HT = [.334, .471, .337], TD = [.12, .2, .16],
      DK = [.15, .17, .2], WW = [.84, .86, .88], WR = [.74, .75, .76], PA = [.3, .32, .35], YL = [.92, .74, .2], HR = [.21, .23, .25], HW = [.86, .9, .96],
      CL = [.55, .4, .28], DE = [.64, .49, .39], WIN = [1, .7, .3], GW = [.12, .15, .2], FR = [.93, .94, .93], FLR = [.92, .93, .9], BK = [.7, .72, .76],
      SP = [.04, .12, .34], RIM = [.4, .585, .33], OR = [.95, .45, .15], TY = [.14, .16, .19], BOX = [.6, .45, .3], TE = [.2, .6, .58], TRK = [.32, .25, .2];
    // the ground: the lawn, its stripes (along z, as the plan's mown bands), the driveway, the forecourt, its yellow marks
    ar(0, 0, 42.8, 36.8, LN, .02);
    for (let x = 1.55; x < 21; x += 4.1) ar(Math.min(x, 20.4), 12.6, 2.05, 10, LS, .03);
    for (let x = -19.9; x < -10.6; x += 4.1) { const z0 = x + 1 < -15.5 ? -8 : 7; ar(x, (z0 + 17.6) / 2, 2.05, 17.6 - z0, LS, .03); }
    ar(-4.95, 12.3, 10.9, 10.6, PK, .04); for (const x of [-7.3, -2.6]) ar(x, 12.3, .08, 10.4, PL, .05);
    ar(-5, 2.5, 21, 9, PK, .04); ar(7.25, 5.75, 3.5, 2.5, PK, .04);
    for (const [x, z] of [[-13.3, 2.5], [-7.3, 2.5], [-3.9, 1.9], [3.2, 3]]) seg(x - .5, z + .65, x + .5, z - .65, .16, YL, .06);
    // the slab's light edge (as CLUB's)
    face([[-21.4, -.16, 18.42], [21.42, -.16, 18.42], [21.42, 0, 18.42], [-21.4, 0, 18.42]], [0, 1, 0], RIM);
    face([[21.42, -.16, 18.42], [21.42, -.16, -18.4], [21.42, 0, -18.4], [21.42, 0, 18.42]], [0, 1, 0], RIM);
    // the white wall with the gate's round pillars, the round shrubs inside it; the hedges (by the driveway, round the lot)
    keep(() => { wb(-15.95, 0, 17.6, 10.5, .8, .3, WH); wb(10.25, 0, 17.6, 21.7, .8, .3, WH); for (const x of [-10.7, -.6]) cy(x, 0, 17.6, .38, 1.1, WH, 8); });
    for (const x of [3.1, 6, 8.6, 10.8, 13.3, 15.5, 18]) lathe(x, 0, 16.75, [[.3, 0], [.55, .25], [.55, .6], [.3, .9], [0, 1]], 6, TD);
    wb(-10.15, 0, 12.2, .9, .9, 9.4, HG, HT, 0, .6); wb(-.05, 0, 12.4, .9, .9, 9.2, HG, HT, 0, .6);
    wb(-20.5, 0, 3.5, 1, 1.1, 23, HG, HT, 0, .6); wb(17.3, 0, -16.6, 7.4, 1.1, 1, HG, HT, 0, .6); wb(20.5, 0, -3.5, 1, 1.1, 25, HG, HT, 0, .6);
    // the workshop: the floor, the back and the end wall, the flat roof (its front white, the yellow fascia, the dark parapet), the pillars
    // with their lamps, the skylights, the unit, the flag
    glow(() => { ar(-5.5, -8.2, 22.6, 12.4, FLR, .05); bx(-5.5, 0, -14.3, 22.6, 3.6, .3, BK); bx(-16.85, 0, -8.2, .3, 3.6, 12.4, WW); });   // (lit inside, as the plan's)
    bx(-5.55, 3.6, -8.1, 23.3, .8, 13.2, WW, WR);
    face([[-17.2, 3.3, -1.48], [6.05, 3.3, -1.48], [6.05, 4.25, -1.48], [-17.2, 4.25, -1.48]], [0, 0, 1], YL);
    for (const [x, z, w, d] of [[-5.55, -1.6, 23.3, .2], [-5.55, -14.6, 23.3, .2], [-17.1, -8.1, .2, 13.2]]) bx(x, 4.4, z, w, .22, d, PA);
    for (const x of [-16.75, -5.5]) { bx(x, 0, -2, .75, 3.3, .75, PA); keep(() => bx(x, 2.55, -1.6, .3, .2, .1, WH)); }
    for (const [x, z] of [[-11.6, -9.1], [-.8, -7.8]]) { keep(() => bx(x, 4.4, z, 3.3, .22, 1.9, WH)); bx(x, 4.63, z, 2.8, .02, 1.45, [.2, .3, .5]); }
    keep(() => { wb(-14.6, 4.4, -8.6, 1.8, .7, 1.3, WH); }); cy(-14.6, 5.1, -8.6, .38, .03, DK, 8);
    bx(-16.1, 4.4, -3.6, .1, 4.6, .1, [.62, .64, .67]); face([[-16.1, 7.9, -3.6], [-16.1, 8.9, -3.6], [-16.1, 8.9, -2.2], [-16.1, 7.9, -2.2]], [1, 0, 0], YL);
    // inside: the red car in the left bay, the stacked tyres, the box, the yellow barrel, the creeper
    car(-11.8, -6.6, PI / 2, [.85, .22, .2], 'kombi');
    for (const [x, z] of [[-16, -2.9], [-5.1, -2.9], [-4.3, -3.1]]) for (let i = 0; i < 3; i++) cy(x, i * .26, z, .34, .25, TY, 8);
    bx(-14.8, 0, -.6, .8, .65, .8, BOX); cy(-3.6, 0, -4.9, .32, .9, YL, 8); bx(-2.1, .12, -5.2, .7, .12, 1.2, TE);
    // the cars outside: the yellow one on the driveway, slanted; the cones
    car(-3.4, 11.4, PI / 4, YL, 'kombi');
    for (const [x, z] of [[-5.4, 1.3], [4.7, 3.6]]) lathe(x, 0, z, [[.26, 0], [.04, .7]], 6, OR);
    // the house: the white walls (the right one's top under the roof's slope), the dark flat roof sloping to the front, its edge, the
    // solar panels, the vent; the wooden corner with the teal door and its window, the entrance canopy; the dark upper windows over their
    // ledge, the lit ones below (they glow, aGlow), the right side's windows
    const X0 = 6, X1 = 17.2, Z0 = -8.6, Z1 = 1.5, yr = (z) => 6.45 + (Z1 + 1 - z) / 12 * 1.25;   // (the roof's height at z)
    wb((X0 + X1) / 2, 0, (Z0 + Z1) / 2, X1 - X0, 6.45, Z1 - Z0, HW);
    face([[X1, 6.45, Z1], [X1, 6.45, Z0], [X1, yr(Z0), Z0]], [.877, .48, 0], HW);
    { const a = X0 - 1, b = X1 + 1, f = Z1 + 1, k = Z0 - 1, t = .32;
      face([[a, yr(f), f], [b, yr(f), f], [b, yr(k), k], [a, yr(k), k]], [0, .995, .1], HR);
      face([[a, yr(f) - t, f], [b, yr(f) - t, f], [b, yr(f), f], [a, yr(f), f]], [0, 0, 1], PA);
      face([[b, yr(f) - t, f], [b, yr(k) - t, k], [b, yr(k), k], [b, yr(f), f]], [1, 0, 0], PA);
      for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) { const x = 10.2 + i * 1.75, z = -4.9 + j * 2.15, z0 = z - .95, z1 = z + .95;
        face([[x - .86, yr(z1 + .06) + .08, z1 + .06], [x + .86, yr(z1 + .06) + .08, z1 + .06], [x + .86, yr(z0 - .06) + .08, z0 - .06], [x - .86, yr(z0 - .06) + .08, z0 - .06]], [0, .995, .1], FR);
        face([[x - .78, yr(z1) + .1, z1], [x + .78, yr(z1) + .1, z1], [x + .78, yr(z0) + .1, z0], [x - .78, yr(z0) + .1, z0]], [0, .995, .1], SP); }
      cy(7.2, yr(-7), -7, .22, 1, WW, 6); }
    wb(7.3, 0, Z1 + .15, 2.6, 6.45, .3, CL, CL, 0, .3);
    face([[7.05, 0, Z1 + .32], [8.05, 0, Z1 + .32], [8.05, 2.1, Z1 + .32], [7.05, 2.1, Z1 + .32]], [0, 0, 1], TE);
    face([[6.8, 3.5, Z1 + .32], [7.8, 3.5, Z1 + .32], [7.8, 5.3, Z1 + .32], [6.8, 5.3, Z1 + .32]], [0, 0, 1], GW);
    bx(6.6, 2.55, Z1 + 1, 3.6, .16, 1.7, PA);
    face([[8.9, 3.55, Z1 + .02], [16.7, 3.55, Z1 + .02], [16.7, 5.8, Z1 + .02], [8.9, 5.8, Z1 + .02]], [0, 0, 1], GW);
    for (let x = 10.2; x < 16.7; x += 1.3) face([[x - .03, 3.55, Z1 + .04], [x + .03, 3.55, Z1 + .04], [x + .03, 5.8, Z1 + .04], [x - .03, 5.8, Z1 + .04]], [0, 0, 1], PA);
    bx(12.8, 3.15, Z1 + .4, 8.2, .22, .8, PA);
    face([[8.8, .2, Z1 + .02], [16.8, .2, Z1 + .02], [16.8, 2.95, Z1 + .02], [8.8, 2.95, Z1 + .02]], [0, .48, .877], FR);
    for (let i = 0; i < 6; i++) { const x = 9 + i * 1.3, q = [[x, .3, Z1 + .04], [x + 1.2, .3, Z1 + .04], [x + 1.2, 2.85, Z1 + .04], [x, 2.85, Z1 + .04]];
      if (i === 4) face(q, [0, 0, 1], GW); else glow(() => face(q, [0, 0, 1], WIN)); }
    face([[X1 + .02, 3.8, -.6], [X1 + .02, 3.8, -3.6], [X1 + .02, 5.6, -3.6], [X1 + .02, 5.6, -.6]], [1, 0, 0], GW);
    face([[X1 + .02, 4, -5.9], [X1 + .02, 4, -7.2], [X1 + .02, 5.4, -7.2], [X1 + .02, 5.4, -5.9]], [1, 0, 0], GW);
    face([[X1 + .02, .4, -.5], [X1 + .02, .4, -3.7], [X1 + .02, 2.9, -3.7], [X1 + .02, 2.9, -.5]], [.877, .48, 0], FR);
    glow(() => face([[X1 + .04, .5, -.6], [X1 + .04, .5, -3.6], [X1 + .04, 2.8, -3.6], [X1 + .04, 2.8, -.6]], [1, 0, 0], WIN));
    face([[X1 + .06, .5, -2.07], [X1 + .06, .5, -2.13], [X1 + .06, 2.8, -2.13], [X1 + .06, 2.8, -2.07]], [1, 0, 0], PA);
    for (const [x, z] of [[6.4, 2.6], [8.6, 2.4]]) lathe(x, 0, z, [[.25, 0], [.45, .25], [.4, .6], [0, .8]], 6, TD);
    // the deck: the parasol with its table, the grill; the bench, the lamps
    wb(13.05, 0, 4.3, 7.1, .18, 5.6, DE, DE, 0, .3);
    bx(13.2, .18, 4.8, .07, 2.1, .07, WW); keep(() => { lathe(13.2, 2.1, 4.8, [[1.35, 0], [0, .45]], 8, WH); cy(13.2, .18, 4.8, .45, .62, WH, 8); });
    bx(15.6, .18, 6.6, .7, .7, .55, [.55, .57, .6]); lathe(15.6, .88, 6.6, [[.3, 0], [.42, .2], [.3, .45], [0, .5]], 7, DK);
    bx(15.2, 0, 12.3, 1.5, .45, .5, CL, null, -.4); lp(-15.8, 5.8, 5); lp(17.9, 7.6, 4.6);
    // the dark trees: round ones (behind the workshop and the house, on the left lawn, in front), a cypress, a pine
    const rt = (x, z, yc, r) => { bx(x, 0, z, .3, yc - r * .6, .3, TRK); lathe(x, yc - r, z, [[.3 * r, 0], [.85 * r, .3 * r], [r, .95 * r], [.82 * r, 1.55 * r], [.4 * r, 1.9 * r], [0, 2 * r]], 7, TD); };
    for (const [x, z, yc, r] of [[-16.3, 13, 3.6, 1.6], [17.6, 12.9, 3, 1.3], [18.6, -12.9, 4.6, 2.1], [-15.5, -15.6, 6, 2.3], [-7.5, -15.6, 5.6, 2.1], [1, -15.9, 5.6, 2.1]]) rt(x, z, yc, r);
    bx(11.8, 0, -12.4, .3, 1, .3, TRK); lathe(11.8, 0, -12.4, [[.5, .8], [.65, 2.4], [.45, 6], [0, 9.6]], 6, TD);
    bx(19.1, 0, -5.6, .3, 1, .3, TRK); lathe(19.1, 0, -5.6, [[1.4, .9], [.6, 3], [1.15, 3], [.45, 5.2], [.85, 5.2], [0, 8]], 6, [.17, .3, .22]);
  }

  /* CIRCUIT in the close view as its picture (docs/kariera-atlas/elementi/circuit.webp): the long pit building (the open garages with
     their cars, the dark glazed floor above with its lit windows, the teal lines, the flat roof with its units), the tower with the race
     control, the pit lane behind its fence, the start straight with the grid (the open-wheelers, their umbrellas), the gantry over the
     chequered line, the two blue grandstands under their white canopies hung from the masts, the floodlights, the grass strip between its
     guard rails with the marshals' posts and the lamps, the service road with the van, the dark trees; the slab thin (th), light B as its
     picture's. Its own colours (tone() makes them the picture's), as CLUB's and GARAGE's; the map keeps its own CIRCUIT (v 2, 3) */
  function circuitNear(K) {
    const { bx, ar, face, cy, lathe, man, keep, rot, glow } = K, { seg, wb, car } = nearKit(K);
    const LN = [.35, .5, .275], LS = [.42, .6, .33], AS = [.42, .435, .47], PL = [.36, .37, .4], SR = [.56, .57, .59], LW = [.8, .81, .82], WW = [.84, .86, .88],
      WR = [.76, .77, .78], GW = [.12, .15, .2], TE = [.16, .62, .58], BL = [.24, .48, .96], BS = [.34, .58, .98], AI = [.72, .74, .78], DK = [.15, .17, .2],
      TY = [.14, .16, .19], WIN = [1, .7, .3], ST = [.7, .72, .75], TD = [.12, .2, .16], TRK = [.32, .25, .2], RIM = [.4, .585, .33], FLR = [.8, .81, .8], IN = [.5, .52, .56];
    // a rod between two points (the masts' cables, the gantry's truss): four sides round it
    const rod = (a, b, r, col) => { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(d[0], d[1], d[2]), u = d.map(v => v / l), p = Math.abs(u[1]) < .9 ? [0, 1, 0] : [1, 0, 0];
      const cr = (m, n) => [m[1] * n[2] - m[2] * n[1], m[2] * n[0] - m[0] * n[2], m[0] * n[1] - m[1] * n[0]], s0 = cr(u, p), ls = Math.hypot(s0[0], s0[1], s0[2]), s = s0.map(v => v / ls), t = cr(u, s);
      const o = [[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([i, j]) => [s[0] * i * r + t[0] * j * r, s[1] * i * r + t[1] * j * r, s[2] * i * r + t[2] * j * r]);
      for (let i = 0; i < 4; i++) { const m = o[i], n = o[(i + 1) % 4], q = [m[0] + n[0], m[1] + n[1], m[2] + n[2]], lq = Math.hypot(q[0], q[1], q[2]);
        face([[a[0] + m[0], a[1] + m[1], a[2] + m[2]], [a[0] + n[0], a[1] + n[1], a[2] + n[2]], [b[0] + n[0], b[1] + n[1], b[2] + n[2]], [b[0] + m[0], b[1] + m[1], b[2] + m[2]]], q.map(v => v / lq), col); } };
    // an open-wheeler (its front at its own +x): the wheels, the tub, the nose, the sidepods, the wings, the driver's helmet; kept light
    const fcar = (x, z, ry, col, c2, hel) => keep(() => rot(x, z, ry, () => {
      for (const [dx, w] of [[1.45, .32], [-1.35, .4]]) for (const s of [-1, 1]) bx(x + dx, 0, z + s * .78, .62, .6, w, TY);
      bx(x - .25, .16, z, 2.9, .42, .68, col); bx(x + 1.7, .14, z, 1.1, .26, .34, col); bx(x - .35, .16, z, 1.5, .36, 1.36, col);
      bx(x + 2.2, .08, z, .42, .07, 1.9, c2); bx(x - 1.05, .58, z, 1.2, .3, .46, col); bx(x - 1.95, .3, z, .12, .6, .12, DK); bx(x - 2.0, .82, z, .42, .1, 1.1, c2);
      bx(x + .15, .58, z, .3, .28, .28, hel || WH); }));
    // a spectator sitting on a row (the shirt, the head)
    const sp = (x, y, z, c) => { bx(x, y, z, .44, .5, .34, c); bx(x, y + .5, z, .26, .26, .26, [.86, .7, .56]); };
    const SH = [[.94, .94, .92], [.95, .78, .3], [.85, .3, .26], [.94, .94, .92], [.92, .55, .25]];
    // the ground: the lawn, the start straight and its white lines, the pit lane, the grass strip, the service road
    ar(0, 0, 114.8, 36.8, LN, .02);
    ar(0, .8, 114, 10.4, AS, .03); ar(0, -4.35, 114, .15, WH, .05); ar(0, 5.95, 114, .15, WH, .05);
    ar(4.5, -6.55, 57, 3.9, PL, .035); ar(-36, -4.9, 22, .8, AS, .032); ar(44, -4.9, 22, .8, AS, .032);
    ar(0, 8.05, 114, 3.9, LS, .03); ar(0, 11.6, 114, 3, SR, .03); ar(0, 12.95, 114, .12, LW, .05);
    for (let x = -21.2; x < 32; x += 5.6) ar(x, -6.6, .1, 3.6, LW, .05);   // (the pit boxes' lines)
    // the slab's light edge (as CLUB's)
    face([[-57.4, -.16, 18.42], [57.42, -.16, 18.42], [57.42, 0, 18.42], [-57.4, 0, 18.42]], [0, 1, 0], RIM);
    face([[57.42, -.16, 18.42], [57.42, -.16, -18.4], [57.42, 0, -18.4], [57.42, 0, 18.42]], [0, 1, 0], RIM);
    // the chequered line under the gantry, the grid's marks
    for (let i = 0; i < 17; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) ar(-3.6 + j * .6, -4 + i * .6 + .3, .6, .6, WH, .05);
    for (let i = 0; i < 5; i++) ar(-12.6 - i * 6, i % 2 ? 3 : -1.6, .2, 2.2, WH, .05);
    // the guard rails along the grass strip (their posts), the pit wall with its fence
    for (const z of [6.45, 9.65]) { keep(() => bx(0, .42, z, 114, .3, .08, ST)); for (let x = -56; x <= 56; x += 4) bx(x, 0, z, .12, .7, .12, DSTEEL); }
    wb(4.5, 0, -4.55, 57, .7, .3, WH, WR); keep(() => bx(4.5, 1.55, -4.55, 57, .08, .06, ST)); for (let x = -24; x <= 33; x += 3) bx(x, .7, -4.55, .07, .9, .07, DSTEEL);
    for (let x = -24; x <= 33; x += .75) bx(x, .7, -4.55, .02, .85, .02, ST);
    // the pit building: the floor, the back wall, the garages' dividers and their pillars, the end walls
    const X0 = -24, X1 = 33, XC = (X0 + X1) / 2, Z0 = -16.5, Z1 = -8.5;
    glow(() => { ar(XC, -11.5, X1 - X0, 6, FLR, .05); bx(XC, 0, -14.5, X1 - X0, 4, .3, IN); });
    wb(XC, 0, -15.6, X1 - X0, 4, 2, WW); for (const x of [X0 + .2, X1 - .2]) bx(x, 0, -11.5, .4, 4, 6, WW);
    for (let x = X0 + 5.7; x < X1 - 1; x += 5.7) { bx(x, 0, -11.6, .25, 3.3, 5.8, WH); bx(x, 0, -8.75, .5, 4, .5, WW); }
    // the floor above: white, its front dark glass (the mullions, the lit windows), the teal lines, the flat roof, its parapet, the units
    bx(XC, 4, -12.3, X1 - X0 + .4, 3.6, 8.9, WW, WR);
    face([[X0, 4, Z1 + .67], [X1, 4, Z1 + .67], [X1, 4.35, Z1 + .67], [X0, 4.35, Z1 + .67]], [0, 0, 1], TE);
    face([[X0 + .3, 4.6, Z1 + .68], [X1 - .3, 4.6, Z1 + .68], [X1 - .3, 7.1, Z1 + .68], [X0 + .3, 7.1, Z1 + .68]], [0, 0, 1], GW);
    for (let x = X0 + .3, i = 0; x < X1 - .5; x += 2.85, i++) { face([[x - .07, 4.6, Z1 + .7], [x + .07, 4.6, Z1 + .7], [x + .07, 7.1, Z1 + .7], [x - .07, 7.1, Z1 + .7]], [0, 0, 1], WW);
      if (i === 3 || i === 13) glow(() => face([[x + .2, 4.75, Z1 + .71], [x + 2.65, 4.75, Z1 + .71], [x + 2.65, 6.95, Z1 + .71], [x + .2, 6.95, Z1 + .71]], [0, 0, 1], WIN)); }
    face([[X1 + .22, 4.6, -9], [X1 + .22, 4.6, -12], [X1 + .22, 7.1, -12], [X1 + .22, 7.1, -9]], [1, 0, 0], GW);
    face([[X1 + .22, .4, -9.4], [X1 + .22, .4, -12.6], [X1 + .22, 3, -12.6], [X1 + .22, 3, -9.4]], [1, 0, 0], GW);
    bx(XC, 7.6, -12.3, X1 - X0 + .6, .35, 9.1, WW, WR);
    face([[X0 - .1, 7.6, Z1 + .77], [X1 + .1, 7.6, Z1 + .77], [X1 + .1, 7.95, Z1 + .77], [X0 - .1, 7.95, Z1 + .77]], [0, 0, 1], TE);
    for (const [x, z, w, d] of [[XC, Z1 + .3, X1 - X0 + .6, .2], [XC, -16.8, X1 - X0 + .6, .2], [X0 - .2, -12.3, .2, 9.1], [X1 + .2, -12.3, .2, 9.1]]) bx(x, 7.95, z, w, .25, d, WW);
    for (const x of [-19, -11, 8, 16, 24, 30]) { keep(() => bx(x, 7.95, -12.6, 1.5, .5, 1.5, WH)); cy(x, 8.45, -12.6, .45, .1, ST, 8); }
    // the tower: its white body with the dark slot, the race control's dark glass, the white roof with its teal fascia, the mast
    bx(0, 7.95, -13.2, 5.2, 4.6, 5.2, WW, WR); face([[-.7, 8.6, -10.58], [.7, 8.6, -10.58], [.7, 11.8, -10.58], [-.7, 11.8, -10.58]], [0, 0, 1], GW);
    bx(0, 12.55, -13.2, 6.4, 2.2, 6.4, GW); keep(() => bx(0, 14.75, -13.2, 7.6, .45, 7.6, WH));
    face([[-3.8, 14.75, -9.38], [3.8, 14.75, -9.38], [3.8, 15.2, -9.38], [-3.8, 15.2, -9.38]], [0, 0, 1], TE);
    face([[3.82, 14.75, -9.4], [3.82, 14.75, -17], [3.82, 15.2, -17], [3.82, 15.2, -9.4]], [1, 0, 0], TE);
    bx(1.6, 15.2, -12.4, .08, 1.6, .08, DSTEEL);
    // the cars in the garages (open-wheelers), the two white cars at the pit lane's end, the mechanics
    for (const [x, c] of [[-18.3, TE], [-12.6, WH], [-1.2, TE], [10.2, WH], [21.6, TE], [27.3, WH]]) fcar(x, -11.2, PI / 2, c, c === TE ? WH : TE);
    car(28.2, -6.4, 0, WH, 'kombi'); car(23.6, -6.7, 0, [.9, .9, .9], 'kombi');
    for (const [x, z] of [[-15.5, -9.3], [-3.6, -8.8], [8.4, -9.6], [19.6, -8.9]]) man(x, z);
    // the grid: the open-wheelers facing the gantry, their umbrellas, the people by them; one past the line
    [[-12, -1.6, TE], [-18, 3, WH], [-24, -1.6, WH], [-30, 3, TE], [-36, -1.6, WH]].forEach(([x, z, c], i) => {
      fcar(x, z, 0, c, c === TE ? WH : TE, i % 2 ? [.95, .78, .3] : WH);
      bx(x + .4, 0, z + 1.35, .05, 1.9, .05, DSTEEL); keep(() => lathe(x + .4, 1.85, z + 1.35, [[1, 0], [0, .35]], 8, WH)); man(x + .8, z + 1.7); });
    fcar(-1.2, .4, 0, TE, WH, [.95, .78, .3]);
    // the gantry: its two legs (the posts, the bracing), the truss over the straight, the teal board, the lights
    for (const z of [-4.1, 5.7]) { for (const x of [-6.6, -5.4]) bx(x, 0, z, .22, 6.4, .22, WH); for (const y of [1.4, 3.2, 5]) bx(-6, y, z, 1.2, .14, .14, WH); rod([-6.6, .2, z], [-5.4, 3, z], .06, WH); rod([-5.4, 3.2, z], [-6.6, 6, z], .06, WH); }
    for (const [x, y] of [[-6.6, 5.6], [-5.4, 5.6], [-6.6, 6.6], [-5.4, 6.6]]) bx(x, y, .8, .18, .18, 10.2, WH);
    for (let z = -4.1; z < 5.6; z += 1.4) { rod([-6.6, 5.7, z], [-6.6, 6.6, z + 1.4], .05, WH); rod([-5.4, 5.7, z], [-5.4, 6.6, z + 1.4], .05, WH); }
    bx(-6, 5.5, -3.6, .3, 1.3, 1.8, TE); for (let i = 0; i < 5; i++) bx(-6.62, 5.95, -2.4 + i * .5, .1, .3, .3, [.85, .25, .2]);
    // the grandstands: the podium, the rows of blue seats (the aisles), the side walls, the back wall, the canopy with its teal fascia
    // hung from the two masts by their cables, the spectators
    const stand = (xc, len) => {
      const zf = -4.8, n = 9, rd = 1, rh = .55, y0 = 1.2, zb = zf - n * rd;
      wb(xc, 0, zf - .3, len + .6, y0, .6, WH, WR);
      for (let i = 0; i < n; i++) bx(xc, 0, zf - (i + .5) * rd - .3, len, y0 + (i + 1) * rh, rd, i % 2 ? BL : BS);
      for (let k = 1; k < 4; k++) for (let i = 0; i < n; i++) bx(xc - len / 2 + k * len / 4, 0, zf - (i + .5) * rd - .3, .9, y0 + (i + 1) * rh + .03, rd, AI);
      const yt = y0 + n * rh;
      for (const s of [-1, 1]) { const x = xc + s * (len / 2 + .15);
        face([[x, 0, zf], [x, 0, zb - .3], [x, yt + .6, zb - .3], [x, y0 + .6, zf]], [s, 0, 0], WW); face([[x + s * -.3, 0, zf], [x + s * -.3, 0, zb - .3], [x + s * -.3, yt + .6, zb - .3], [x + s * -.3, y0 + .6, zf]], [-s, 0, 0], WW);
        face([[x - .15, y0 + .6, zf], [x + .15, y0 + .6, zf], [x + .15, yt + .6, zb - .3], [x - .15, yt + .6, zb - .3]], [0, .8, .6], WW); }
      wb(xc, 0, zb - .55, len + .6, yt + 3.2, .5, WW, WR);
      const yc = yt + 3.2, zc = zb + n * rd * .62;
      face([[xc - len / 2 - .5, yc + .7, zc], [xc + len / 2 + .5, yc + .7, zc], [xc + len / 2 + .5, yc, zb - .8], [xc - len / 2 - .5, yc, zb - .8]], [0, .99, -.1], WH);
      face([[xc - len / 2 - .5, yc + .5, zc + .02], [xc + len / 2 + .5, yc + .5, zc + .02], [xc + len / 2 + .5, yc + 1, zc + .02], [xc - len / 2 - .5, yc + 1, zc + .02]], [0, 0, 1], TE);
      for (const j of [.27, .73]) { const x = xc - len / 2 + j * len, top = [x, yc + 6.5, zb - .9];
        bx(x, yc, zb - .9, .25, 6.5, .25, ST); rod(top, [x - len * .1, yc + .75, zc - .2], .05, ST); rod(top, [x + len * .1, yc + .75, zc - .2], .05, ST); rod(top, [x, yc + .6, zb - .8 + (zc - zb) * .5], .05, ST); }
      for (let i = 0; i < 9; i++) { const r = (i * 5) % n, x = xc - len / 2 + 1 + ((i * 7.3) % (len - 2)); if (Math.abs(((x - xc + len / 2) % (len / 4))) < .7) continue; sp(x, y0 + (r + 1) * rh, zf - (r + .5) * rd - .1, SH[i % SH.length]); }
    };
    stand(-36, 20); stand(45, 20);
    // the floodlights (the pole, the white panel)
    for (const [x, z] of [[-25.2, -14.6], [34.2, -8.2]]) { bx(x, 0, z, .3, 15, .3, ST); keep(() => bx(x, 15, z + .1, 2, 1.5, .3, WH)); bx(x, 15, z - .1, 2.1, 1.6, .1, DSTEEL); }
    // the marshals' posts on the grass strip (the booth, its window, the roof), the lamps, the van on the service road
    for (const x of [-49, -28, -7, 14, 35, 53]) { keep(() => { bx(x, 0, 8.05, 1.5, 1.9, 1.4, WH); bx(x, 1.9, 8.05, 2.1, .15, 2, WH); }); face([[x - .5, .9, 8.77], [x + .5, .9, 8.77], [x + .5, 1.6, 8.77], [x - .5, 1.6, 8.77]], [0, 0, 1], GW); }
    for (const x of [-39, -17, 3.5, 24, 44]) { bx(x, 0, 9.9, .1, 4.2, .1, DK); keep(() => bx(x - .3, 4.1, 9.9, .7, .12, .25, WH)); }
    car(-30, 11.4, PI, WH, 'suv');
    // the dark trees: round ones, the cypresses
    const rt = (x, z, yc, r) => { bx(x, 0, z, .3, yc - r * .6, .3, TRK); lathe(x, yc - r, z, [[.3 * r, 0], [.85 * r, .3 * r], [r, .95 * r], [.82 * r, 1.55 * r], [.4 * r, 1.9 * r], [0, 2 * r]], 7, TD); };
    for (const [x, z, yc, r] of [[-52, 15.6, 4, 1.9], [-21, 15.4, 3.6, 1.6], [5, 15.4, 3.6, 1.6], [41, 15.8, 3.9, 1.9], [33, -4.2, 2.8, 1.3]]) rt(x, z, yc, r);
    for (const [x, z] of [[-55, 14.6], [44.6, 16.4]]) { bx(x, 0, z, .3, .8, .3, TRK); lathe(x, 0, z, [[.6, .6], [.9, 2.2], [.6, 5], [0, 7.8]], 6, TD); }
  }

  /* RACE OF THE WEEK in the close view as its picture (docs/kariera-atlas/elementi/race-of-the-week.webp): the white vaulted hangar end on
     (its ribs, the magenta rim round its arch, the open door with the car inside, the units on its ridge), the lorry and the light plane on
     its apron, the tanker, the windsock and the lawn with its hedge; the road with its magenta and white kerbs, the crossing, the parked
     cars, the inflatable arch over the chequered line, the tyre wall; the big screen with its blank panels between the two chequered flags;
     the office with its dark glazing and the control tower with its octagonal cab; the podium stage, the barriers, the broadcast lorry with
     its dish, the tents, the parasols on the picnic lawn, the food van, the lamps, the trees, the fence, the people; the slab thin (th),
     light B as its picture's. Its own colours (tone() makes them the picture's), as CLUB's, GARAGE's and CIRCUIT's; the map keeps its own (v 2, 3) */
  function raceWeekNear(K) {
    const { bx, ar, face, cy, lathe, man, keep, rot, glow, stripes } = K, { wb, lp, car, tube } = nearKit(K);
    const PV = [.8, .81, .82], PS = [.74, .75, .77], AS = [.42, .435, .47], LN = [.38, .54, .3], LS = [.33, .48, .26], WW = [.9, .91, .92], WR = [.72, .74, .76],
      HG = [.84, .87, .9], HR = [.7, .74, .79], MG = [.78, .3, .8], PK = [.95, .62, .88], LB = [.66, .84, .92], GW = [.12, .15, .2], DK = [.15, .17, .2],
      TY = [.14, .16, .19], ST = [.7, .72, .75], TD = [.12, .2, .16], TRK = [.32, .25, .2], HE = [.16, .3, .17], RIM = [.4, .585, .33], IN = [.78, .79, .8], TEc = [.2, .66, .66];
    // the ground: the paving and its joints, the lawns, the road and the asphalt behind the arch, the slab's light edge
    ar(0, 0, 60.8, 44.8, PV, .02);
    for (let x = -26; x < 30; x += 4) ar(x, 0, .06, 44, PS, .025); for (let z = -18; z < 22; z += 4) ar(0, z, 60, .06, PS, .025);
    ar(-26.2, 16.8, 7.6, 10.4, LN, .03); ar(-8, 12.6, 3.2, 17, LN, .03); ar(12.6, 17.6, 14.6, 8, LN, .03); ar(26.4, 17, 7.2, 9.6, LN, .03);
    ar(.5, 9.6, 10, 25, AS, .035); ar(3.2, -3.6, 9.4, 10.6, AS, .035);
    face([[-30.4, -.16, 22.42], [30.42, -.16, 22.42], [30.42, 0, 22.42], [-30.4, 0, 22.42]], [0, 1, 0], RIM);
    face([[30.42, -.16, 22.42], [30.42, -.16, -22.4], [30.42, 0, -22.4], [30.42, 0, 22.42]], [0, 1, 0], RIM);
    // the road's marks: the crossing, the parking bays, the dashes behind the arch, the chequered line under it
    stripes(.5, 19.4, 9, 2.6, 6, WH, true);
    for (let z = 4.2; z < 19; z += 2.3) { ar(-1.2, z, 4.4, .12, WH, .05); ar(2.8, z, 4.4, .12, WH, .05); }
    for (let z = -7; z < 0; z += 2.4) ar(3.2, z, .14, 1.2, WH, .05);
    for (let i = 0; i < 18; i++) for (let j = 0; j < 2; j++) if ((i + j) % 2 === 0) ar(-4.1 + i * .6, 1.2 + j * .6, .6, .6, WH, .05);
    // the kerbs: magenta and white blocks along the road (the left one to the arch, the right one to the back)
    const kerb = (x, z0, z1) => { for (let z = z0, i = 0; z > z1; z -= 1.2, i++) bx(x, 0, z - .6, .5, .28, 1.2, i % 2 ? WW : MG); };
    kerb(-4.75, 21.6, 1.8); kerb(5.75, 21.6, -9);
    // the tyre wall at the road's end
    for (let x = -.8; x < 7.6; x += .8) for (let y = 0; y < 3; y++) cy(x, y * .3, -9.2, .38, .3, TY, 6);
    // the hangar: the vault (half an ellipse along z) on its low walls, its ribs, the magenta rim, the front wall with the open door, the ridge units
    const HX = -15.5, HZ0 = .4, HZ1 = -15.4, RX = 7.8, RY = 10.4, HS = 12;
    const arc = (i, k) => { const a = i / HS * PI; return [HX + Math.cos(a) * RX * k, 1.4 + Math.sin(a) * (RY - 1.4) * k]; };
    const nrm = (i) => { const a = i / HS * PI, x = Math.cos(a) / RX, y = Math.sin(a) / (RY - 1.4), l = Math.hypot(x, y); return [x / l, y / l]; };
    for (let i = 0; i < HS; i++) { const [x0, y0] = arc(i, 1), [x1, y1] = arc(i + 1, 1), n = nrm(i + .5), c = i % 2 ? HG : HR;
      face([[x0, y0, HZ0], [x1, y1, HZ0], [x1, y1, HZ1], [x0, y0, HZ1]].reverse(), [n[0], n[1], 0], HG);
      for (let z = HZ0 - 2.2; z > HZ1 + .5; z -= 2.6) { const [p0, q0] = arc(i, 1.012), [p1, q1] = arc(i + 1, 1.012); face([[p0, q0, z + .16], [p1, q1, z + .16], [p1, q1, z - .16], [p0, q0, z - .16]].reverse(), [n[0], n[1], 0], c === HG ? HR : [.62, .66, .72]); } }
    for (const s of [-1, 1]) wb(HX + s * RX, 0, (HZ0 + HZ1) / 2, .3, 1.4, HZ0 - HZ1, HG, HG);
    const wall = (z, nz, col) => { const pts = [[HX + RX, 0, z], ...Array.from({ length: HS + 1 }, (_, i) => { const [x, y] = arc(i, 1); return [x, y, z]; }), [HX - RX, 0, z]]; face(nz > 0 ? pts : pts.slice().reverse(), [0, 0, nz], col); };
    wall(HZ1, -1, WW);
    { // the front wall round the open door (the arch clipped by the door's sides and its top), the inside: the back wall and the floor lit, the far side's inner vault
      const ap = [[HX + RX, 0], ...Array.from({ length: HS + 1 }, (_, i) => arc(i, 1)), [HX - RX, 0]];
      const clip = (pts, f) => { const o = []; for (let i = 0; i < pts.length; i++) { const p = pts[i], q = pts[(i + 1) % pts.length], a = f(p), b = f(q); if (a >= 0) o.push(p); if ((a >= 0) !== (b >= 0)) { const t = a / (a - b); o.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); } } return o; };
      const D0 = HX - 3.6, D1 = HX + 3.6, DY = 5.2;
      for (const fs of [[(p) => D0 - p[0]], [(p) => p[0] - D1], [(p) => p[0] - D0, (p) => D1 - p[0], (p) => p[1] - DY]]) {
        let q = ap; for (const f of fs) q = clip(q, f); if (q.length > 2) face(q.map(p => [p[0], p[1], HZ0]), [0, .48, .88], WW); }   // (turned a little up: lighter in the shade, as the picture's)
      glow(() => { wall(HZ1 + .05, 1, IN); ar(HX, (HZ0 + HZ1) / 2, RX * 2 - .4, HZ0 - HZ1 - .2, IN, .045); });
      for (let i = 0; i < HS / 2; i++) { const [x0, y0] = arc(i, .99), [x1, y1] = arc(i + 1, .99), n = nrm(i + .5); face([[x0, y0, HZ0 - .05], [x1, y1, HZ0 - .05], [x1, y1, HZ1], [x0, y0, HZ1]], [-n[0], -n[1], 0], IN); }
      face([[HX + RX - .2, 0, HZ0 - .05], [HX + RX - .2, 0, HZ1], [HX + RX - .2, 1.4, HZ1], [HX + RX - .2, 1.4, HZ0 - .05]], [-1, 0, 0], IN); }
    for (let i = 0; i < HS; i++) { const [x0, y0] = arc(i, 1), [x1, y1] = arc(i + 1, 1), [X0, Y0] = arc(i, 1.08), [X1, Y1] = arc(i + 1, 1.08), n = nrm(i + .5);
      face([[x0, y0, HZ0 + .45], [X0, Y0, HZ0 + .45], [X1, Y1, HZ0 + .45], [x1, y1, HZ0 + .45]], [0, .48, .88], MG);
      face([[X0, Y0, HZ0 + .45], [X1, Y1, HZ0 + .45], [X1, Y1, HZ0 - .5], [X0, Y0, HZ0 - .5]].reverse(), [n[0], n[1], 0], MG); }
    for (const s of [-1, 1]) { bx(HX + s * (RX + .14), 0, HZ0, .32, 1.4, .95, MG); }
    for (const s of [-1, 1]) { bx(HX + s * 3.75, 0, HZ0 + .05, .3, 5.2, .2, DK); face([[HX + s * 5.4 - .5, 2.2, HZ0 + .03], [HX + s * 5.4 + .5, 2.2, HZ0 + .03], [HX + s * 5.4 + .5, 3.6, HZ0 + .03], [HX + s * 5.4 - .5, 3.6, HZ0 + .03]], [0, 0, 1], GW);
      bx(HX + s * 5.2, 0, HZ0 + .05, 2.6, .9, .08, MG); }
    bx(HX, 5, HZ0 + .05, 7.8, .3, .2, DK); face([[HX - 3, 5.8, HZ0 + .04], [HX + 3, 5.8, HZ0 + .04], [HX + 3, 6.7, HZ0 + .04], [HX - 3, 6.7, HZ0 + .04]], [0, 0, 1], GW);
    car(HX + 1.2, HZ0 - 4.5, -.6, TEc, 'kombi'); keep(() => { bx(HX - 2.4, 0, HZ0 - 6, 1.2, 1, 1, WH); bx(HX + 2.6, 0, HZ0 - 1.8, .8, .9, .8, WH); });
    for (const [z, l] of [[-3.4, 2.6], [-7.6, 3.4], [-11, 2]]) keep(() => bx(HX, RY - .05, z, 1.1, .5, l, WW, WR));
    // the lorry on the apron (its cab pink, a magenta stripe on its trailer), the light plane, the tanker, the windsock, the lawn and its hedges
    K.truck(-25.4, 4.6, PI / 2, PK, 11); bx(-25.4 + 1.22, 1.6, 3.2, .04, .45, 7, MG); bx(-25.4 - 1.22, 1.6, 3.2, .04, .45, 7, MG);
    keep(() => rot(-18, 8.6, -PI / 2 - .5, () => { const x = -18, z = 8.6;
      bx(x, 1.2, z, 5.6, .9, .9, WH); bx(x + 2.9, 1.25, z, .6, .7, .7, WH); bx(x + 1.4, 1.95, z, 1.4, .55, .8, GLS); bx(x + 1.2, 2.5, z, 1.6, .1, 8.6, WH);
      bx(x - 2.6, 1.9, z, .9, 1.4, .12, PK); bx(x - 2.6, 1.95, z, .7, .08, 2.6, WH); bx(x + 3.25, 1.2, z, .08, 1.3, .12, DK);
      for (const s of [-1, 1]) { bx(x + 1.2, .3, z + s * .9, .12, 1.4, .12, DK); bx(x + 1.2, 0, z + s * .9, .45, .45, .2, TY); } bx(x - 2, 0, z, .35, 1.2, .15, DK); }));
    tank(K, -13.6, 12.6, PI / 2, WH, WH, 7); bx(-13.6 + 1.08, 1.1, 11.4, .04, .3, 4, MG); bx(-13.6 - 1.08, 1.1, 11.4, .04, .3, 4, MG);
    bx(-28.4, 0, 13, .1, 4.2, .1, ST); keep(() => { tube([-28.4, 3.95, 13], [-27.5, 3.85, 13.6], .26, PK, 6); tube([-27.5, 3.85, 13.6], [-26.8, 3.7, 14.1], .2, WH, 6); });
    wb(-24.4, 0, 12, 4.2, 1.1, 1.1, HE, HE, 0, .6); wb(-29.6, 0, 20.4, .9, 1.1, 2.6, HE, HE, 0, .6);
    // the dark trees: round ones, the conifers
    const rt = (x, z, yc, r) => { bx(x, 0, z, .3, yc - r * .6, .3, TRK); lathe(x, yc - r, z, [[.3 * r, 0], [.85 * r, .3 * r], [r, .95 * r], [.82 * r, 1.55 * r], [.4 * r, 1.9 * r], [0, 2 * r]], 7, TD); };
    for (const [x, z, yc, r] of [[-27.4, 17.2, 3.2, 1.4], [-8.2, 17, 2.8, 1.1], [-8, 12.2, 2.8, 1.1], [-7.8, 7, 2.8, 1.1], [24.6, 14, 3.4, 1.5], [26.4, 18, 3.4, 1.5]]) rt(x, z, yc, r);
    for (const [x, z, h] of [[25.6, -19.6, 7.4], [28.4, -18.2, 7]]) { bx(x, 0, z, .3, .8, .3, TRK); lathe(x, .6, z, [[1.5, 0], [.4, 2], [1.2, 2], [.3, 4.2], [.9, 4.2], [0, h]], 7, TD); }
    wb(27.4, 0, 15.6, 1, 1, 4, HE, HE, 0, .6);
    // the inflatable arch over the chequered line: its two legs (white, the magenta bands), the round top, the chequered banner
    const GL = -5, GR = 6.5, GZ = 1.5, GH = 7.4, GRr = .85;
    for (const x of [GL, GR]) { tube([x, 0, GZ], [x, 1.4, GZ], GRr, MG); tube([x, 1.4, GZ], [x, 3.6, GZ], GRr, WW); tube([x, 3.6, GZ], [x, 4.6, GZ], GRr, MG); tube([x, 4.6, GZ], [x, GH - 1.2, GZ], GRr, WW); }
    { const c = [[GL, GH - 1.2], [GL + .35, GH - .35], [GL + 1.2, GH], [GR - 1.2, GH], [GR - .35, GH - .35], [GR, GH - 1.2]];
      for (let i = 0; i < c.length - 1; i++) tube([c[i][0], c[i][1], GZ], [c[i + 1][0], c[i + 1][1], GZ], GRr, i === 2 ? WW : MG); }
    for (let i = 0; i < 14; i++) for (let j = 0; j < 2; j++) face([[GL + 1 + i * .75, GH - 1.3 - j * .7, GZ + .5], [GL + 1.75 + i * .75, GH - 1.3 - j * .7, GZ + .5], [GL + 1.75 + i * .75, GH - .6 - j * .7, GZ + .5], [GL + 1 + i * .75, GH - .6 - j * .7, GZ + .5]], [0, 0, 1], (i + j) % 2 ? WH : DK);
    // the parked cars in their bays (facing the arch), light colours
    [[-1.2, 6.4, PK], [-1.2, 11, TEc], [2.8, 7.6, WW], [2.8, 12.2, [.86, .87, .9]], [2.8, 16.6, WW]].forEach(([x, z, c], i) => car(x, z, -PI / 2 + (i < 2 ? .4 : -.4), c, 'kombi'));
    // the big screen on its two legs: the dark frame, its blank panels (pink, light blue, white bars), the chequered flags on their poles
    rot(3.2, -13.6, -.12, () => { const x = 3.2, z = -13.6, y0 = 4.4, w = 13.6, h = 9.4;
      for (const s of [-1, 1]) bx(x + s * 3.6, 0, z - .2, .5, y0 + .2, .5, DK);
      bx(x, y0, z, w, h, .5, DK); const f = z + .26, q = (x0, y1, x1, y2, c) => face([[x0, y1, f], [x1, y1, f], [x1, y2, f], [x0, y2, f]], [0, 0, 1], c);
      const L0 = x - w / 2 + .4, T = y0 + h - .4;
      q(L0, T - 4, L0 + 3.8, T, PK); q(L0, y0 + .4, L0 + 1.8, T - 4.3, LB); q(L0 + 2, y0 + .4, L0 + 3.8, T - 4.3, WW);
      for (let i = 0; i < 6; i++) { const yb = T - (i + 1) * 1.4 + .25; q(L0 + 3.9, yb, L0 + 4.7, yb + .9, i % 2 ? LB : PK); q(L0 + 5, yb, L0 + 12 - (i % 3) * .9, yb + .9, WW); } });
    const chq = (x, z, ry) => rot(x, z, ry, () => { bx(x, 0, z, .16, 12.6, .16, ST); for (let i = 0; i < 5; i++) for (let j = 0; j < 4; j++) bx(x + .5 + i * .8, 8.4 + j * .95, z, .8, .95, .06, (i + j) % 2 ? WH : DK); });
    chq(-6.6, -12.6, -.12); chq(11.8, -15, -.12);
    // the office: white, its dark glazing in two bands, the magenta stripe, the grey flat roof and its units, the magenta awning
    { const x = 15.6, z = -14, w = 10.4, d = 5.6, h = 6.4, f = z + d / 2;
      wb(x, 0, z, w, h, d, WW, WR); wb(x, h, z, w + .3, .4, d + .3, WW, [.6, .62, .65]);
      face([[x - w / 2 + .5, 3.7, f + .02], [x + w / 2 - .5, 3.7, f + .02], [x + w / 2 - .5, 5.6, f + .02], [x - w / 2 + .5, 5.6, f + .02]], [0, 0, 1], GW);
      face([[x - w / 2 + 2.6, .6, f + .02], [x + w / 2 - .5, .6, f + .02], [x + w / 2 - .5, 2.6, f + .02], [x - w / 2 + 2.6, 2.6, f + .02]], [0, 0, 1], GW);
      face([[x - w / 2, 3, f + .03], [x + w / 2, 3, f + .03], [x + w / 2, 3.35, f + .03], [x - w / 2, 3.35, f + .03]], [0, 0, 1], MG);
      face([[x - w / 2 - .02, 3, z + d / 2], [x - w / 2 - .02, 3, z - d / 2], [x - w / 2 - .02, 3.35, z - d / 2], [x - w / 2 - .02, 3.35, z + d / 2]].reverse(), [-1, 0, 0], MG);
      face([[x - w / 2 + .9, 0, f + .02], [x - w / 2 + 2.1, 0, f + .02], [x - w / 2 + 2.1, 2.3, f + .02], [x - w / 2 + .9, 2.3, f + .02]], [0, 0, 1], GW);
      face([[x - w / 2 + .5, 2.5, f + 1.2], [x - w / 2 + 2.5, 2.5, f + 1.2], [x - w / 2 + 2.5, 2.9, f], [x - w / 2 + .5, 2.9, f]], [0, .95, .3], MG);
      keep(() => { bx(x - 1.6, h + .4, z - .6, 1.6, .7, 1.2, WH); bx(x + 2.4, h + .4, z + .4, 1, .5, 1, WH); });
      for (const px of [x - w / 2 + 3, x + 1]) { cy(px, 0, f + .7, .3, .5, WR, 6); lathe(px, .5, f + .7, [[.35, 0], [.45, .4], [0, .8]], 6, HE); } }
    // the control tower: the white square body (its windows, the magenta band), the white floor, the octagonal dark glass cab, its roof, the mast
    { const x = 23, z = -16.6, h = 12.4;
      wb(x, 0, z, 4.6, h, 4.6, WW, WR); face([[x - 2.31, h - 1.6, z + 2.31], [x + 2.31, h - 1.6, z + 2.31], [x + 2.31, h - .9, z + 2.31], [x - 2.31, h - .9, z + 2.31]], [0, 0, 1], MG);
      face([[x - 2.31, h - 1.6, z + 2.31], [x - 2.31, h - 1.6, z - 2.31], [x - 2.31, h - .9, z - 2.31], [x - 2.31, h - .9, z + 2.31]].reverse(), [-1, 0, 0], MG);
      for (const y of [2.6, 5.4, 8.2]) { face([[x + .7, y, z + 2.32], [x + 1.5, y, z + 2.32], [x + 1.5, y + 1.3, z + 2.32], [x + .7, y + 1.3, z + 2.32]], [0, 0, 1], GW); face([[x - 2.32, y, z + .4], [x - 2.32, y, z - .4], [x - 2.32, y + 1.3, z - .4], [x - 2.32, y + 1.3, z + .4]].reverse(), [-1, 0, 0], GW); }
      face([[x - .5, 0, z + 2.32], [x + .5, 0, z + 2.32], [x + .5, 2, z + 2.32], [x - .5, 2, z + 2.32]], [0, 0, 1], GW);
      lathe(x, h, z, [[2.4, 0], [3.5, .3], [3.5, .7], [3.1, .8]], 8, WW); lathe(x, h + .8, z, [[3.1, 0], [3.4, 2.4]], 8, GW);
      lathe(x, h + 3.2, z, [[3.4, 0], [3.7, .1], [3.7, .55], [3.5, .6]], 8, WW); lathe(x, h + 3.8, z, [[3.5, 0], [1.2, .5], [0, .55]], 8, [.5, .53, .57]);
      keep(() => bx(x + .4, h + 4.3, z - .4, 1.4, .4, .8, WH)); bx(x + 1.2, h + 4.3, z - .8, .08, 2, .08, DSTEEL); }
    // the podium stage: the platform (its magenta front), the back wall with three pink panels and the chequered band, the steps of the podium
    { const x = 15.6, z = -4.6, w = 9.6, d = 5.2;
      wb(x, 0, z, w, .8, d, WW, WW); face([[x - w / 2, .2, z + d / 2 + .02], [x + w / 2, .2, z + d / 2 + .02], [x + w / 2, .55, z + d / 2 + .02], [x - w / 2, .55, z + d / 2 + .02]], [0, 0, 1], MG);
      wb(x, .8, z - d / 2 + .3, w, 3.2, .4, WW, WW);
      for (const s of [-1, 0, 1]) face([[x + s * 3 - 1.2, 1.4, z - d / 2 + .52], [x + s * 3 + 1.2, 1.4, z - d / 2 + .52], [x + s * 3 + 1.2, 3.2, z - d / 2 + .52], [x + s * 3 - 1.2, 3.2, z - d / 2 + .52]], [0, 0, 1], MG);
      for (let i = 0; i < 16; i++) for (let j = 0; j < 2; j++) face([[x - w / 2 + i * .6, 3.4 + j * .3, z - d / 2 + .52], [x - w / 2 + (i + 1) * .6, 3.4 + j * .3, z - d / 2 + .52], [x - w / 2 + (i + 1) * .6, 3.7 + j * .3, z - d / 2 + .52], [x - w / 2 + i * .6, 3.7 + j * .3, z - d / 2 + .52]], [0, 0, 1], (i + j) % 2 ? WH : DK);
      for (const [dx, hh] of [[0, 1], [-1.6, .7], [1.6, .45]]) bx(x + dx, .8, z - .4, 1.5, hh, 1.4, WW, WR);
      for (const dx of [-3.6, 3.6]) { bx(x + dx, .8, z + .6, 1.4, .5, 1.4, WOOD); lathe(x + dx, 1.3, z + .6, [[.5, 0], [.6, .4], [0, .9]], 6, HE); }
      man(x, z - .4); }
    // the barriers in front of the stage (the posts and the rails), the people
    for (let x = 10.6; x <= 21; x += 1.3) bx(x, 0, -.8, .1, 1, .1, DSTEEL); keep(() => bx(15.8, .85, -.8, 10.4, .06, .06, ST));
    // the broadcast lorry with its dish, the generator by it
    K.truck(25.6, -3, PI / 2, WH, 11); keep(() => { bx(25.6, 3.25, -5.2, 1.6, .5, 1.6, WH); });
    { const cx = 24.8, cyy = 5.6, cz = -7.4, r = 1.5, nx = -.55, nz = .64, ny = .54, pts = []; const ux = nz / Math.hypot(nx, nz), uz = -nx / Math.hypot(nx, nz);
      for (let i = 0; i < 12; i++) { const a = -i / 12 * PI * 2, c = Math.cos(a) * r, s = Math.sin(a) * r; pts.push([cx + ux * c - nx * ny * s / .84, cyy + .84 * s, cz + uz * c - nz * ny * s / .84]); }
      bx(cx + .2, 3.2, cz - .2, .2, 2.2, .2, ST); keep(() => face(pts, [nx, ny, nz], WH)); }
    // the tents: a pink one and two white ones (their posts, the valance, a low roof), the pink car, the tyres, the bench
    const tn = (x, z, w, c) => { for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bx(x + a * (w / 2 - .1), 0, z + b * (w / 2 - .1), .1, 2.4, .1, ST);
      bx(x, 2.1, z, w, .35, w, c); K.hp(x, 2.45, z, w + .1, w + .1, .55, c); };
    tn(10, 9.6, 4.2, MG); tn(14.7, 9.6, 4.2, WW); tn(19.4, 9.6, 4.2, WW);
    car(15.4, 10.2, PI - .3, PK, 'kombi'); for (let i = 0; i < 4; i++) cy(20.6, i * .3, 11.2, .38, .3, TY, 6); cy(19.8, 0, 11.6, .38, .3, TY, 6);
    bx(21.4, .4, 8.4, 2, .1, .5, WOOD); for (const s of [-1, 1]) bx(21.4 + s * .8, 0, 8.4, .1, .4, .4, WOOD);
    // the picnic lawn: the parasols (white, pink), their tables and benches; the food van with its awning
    [[7.4, 16.2, WW], [10.4, 16.4, MG], [13.4, 16.4, WW], [16.4, 16.4, MG], [9, 19.4, MG], [12.2, 19.4, WW]].forEach(([x, z, c]) => {
      cy(x, 0, z, .07, 2.3, WH, 4); keep(() => lathe(x, 2.2, z, [[1.3, 0], [0, .45]], 8, c)); cy(x, .7, z, .6, .08, WW, 8);
      for (const s of [-1, 1]) bx(x, 0, z + s * .95, 1.5, .45, .35, WOOD); });
    keep(() => rot(21.6, 18.2, .25, () => { const x = 21.6, z = 18.2;
      for (const s of [-1, 1]) for (const t of [-1, 1]) bx(x + s * 1.6, 0, z + t * .95, .55, .55, .2, TY);
      bx(x, .35, z, 5, 2.3, 2.1, WW); bx(x, 2.65, z, 5.1, .2, 2.2, PK); bx(x + 2.2, 1.2, z, .5, .9, 1.9, GLS);
      face([[x - 1.8, 1.3, z + 1.06], [x + 1, 1.3, z + 1.06], [x + 1, 2.1, z + 1.06], [x - 1.8, 2.1, z + 1.06]], [0, 0, 1], GW);
      face([[x - 2, 2.2, z + 1.05], [x + 1.2, 2.2, z + 1.05], [x + 1.2, 1.9, z + 2.1], [x - 2, 1.9, z + 2.1]], [0, .96, .28], PK); }));
    // the lamps
    for (const [x, z] of [[-9.2, 4.6], [-9.2, 14.4], [-6.4, 20.4], [8.2, 13.2], [11.8, 1.8], [8.6, -9.8], [-3, -8.6], [-30, 7.4], [-12.6, 4.4]]) lp(x, z, 5.2);
    // the fence along the right edge
    for (let z = -21.6; z < 6; z += 2.2) bx(29.7, 0, z, .08, 1.5, .08, DK); keep(() => { bx(29.7, 1.35, -8, .04, .05, 27.4, ST); bx(29.7, .7, -8, .04, .05, 27.4, ST); });
    // the people (simple figures)
    for (const [x, z] of [[-12.2, 4], [-19.4, 3.8], [-21.6, 13.8], [7.2, 4.2], [11.6, -1.8], [13.4, .2], [16.8, .4], [19.2, -.2], [21.6, .6], [18.4, 3.6], [8.6, 12.4], [12.4, 12], [17.6, 13], [8.2, 18], [14.8, 18.2], [18.8, 20.6], [20.2, 21], [-2.4, 18.6], [3.6, 2.6], [24.6, 8.4]]) man(x, z);
  }

  /* TRUCK DEPOT in the close view as its plan's picture (docs/kariera-atlas/truck-depot.webp): the long grey hall with its six roller doors
     between the light piers (one open, a car inside), the orange band under its eaves, the low roof with its skylights; the office at its
     end, white with its two rows of windows and the navy roof, its stair tower; the car park in front of it, the road in with the barrier,
     the canopy over the gatehouse; the yard's two rows: the green lorry, the mixer, the car, the pallets, the van; the red lorry, the coach,
     the flatbed with its crane, the skips, the forklift; the conifer on the lawn, the people; the slab thin (th), light B as its picture's.
     Its own colours (tone() makes them the picture's), as CLUB's, GARAGE's, CIRCUIT's and RACE OF THE WEEK's; the map keeps its world building */
  function truckNear(K) {
    const { bx, ar, face, cy, lathe, man, keep, rot, glow } = K, { seg, wb, car, tube } = nearKit(K);
    const LN = [.38, .54, .3], AS = [.4, .415, .45], AL = [.46, .475, .51], KB = [.72, .73, .75], WL = [.84, .85, .87], PR = [.88, .89, .9], DR = [.36, .39, .44],
      SL = [.29, .32, .37], ORA = [.84, .5, .3], RF = [.76, .77, .8], SK = [.88, .9, .93], IN = [.2, .22, .25], WW = [.92, .93, .94], WR = [.74, .76, .78],
      NV = [.1, .14, .28], NR = [.14, .19, .34], WG = [.62, .7, .8], RB = [.78, .32, .3], GW = [.12, .15, .2], DK = [.15, .17, .2], TY = [.14, .16, .19],
      CH = [.4, .41, .44], ST = [.72, .74, .77], GRN = [.24, .6, .42], RED2 = [.84, .24, .22], YW = [.94, .76, .25], OR2 = [.96, .62, .18], CBL = [.32, .52, .84],
      TEc = [.2, .62, .62], BOX = [.78, .66, .5], WOOD2 = [.6, .46, .32], BG = [.88, .82, .7], SKP = [[.9, .55, .28], [.36, .64, .44]], TD = [.12, .2, .16], TRK = [.32, .25, .2], RIM = [.4, .585, .33];
    // a box turned in its own x–y plane by a (round its centre): the raised arm, the tipped bed
    const tb = (x, y, z, w, h, d, col, a) => { const c = Math.cos(a), s = Math.sin(a), yc = y + h / 2, P = (u, v, q) => [x + u * c - v * s, yc + u * s + v * c, q], f = z + d / 2, k = z - d / 2, U = w / 2, V = h / 2;
      face([P(-U, V, f), P(U, V, f), P(U, V, k), P(-U, V, k)], [-s, c, 0], col); face([P(-U, -V, f), P(U, -V, f), P(U, V, f), P(-U, V, f)], [0, 0, 1], col);
      face([P(U, -V, k), P(-U, -V, k), P(-U, V, k), P(U, V, k)], [0, 0, -1], col); face([P(-U, -V, k), P(-U, -V, f), P(-U, V, f), P(-U, V, k)], [-c, -s, 0], col);
      face([P(U, -V, f), P(U, -V, k), P(U, V, k), P(U, V, f)], [c, s, 0], col); };
    // the wheels of a lorry (pairs at xs along its own x), its chassis; a cab (its colour, never dark) at x0 facing +x: the windscreen, the side windows, the bumper
    const wheels = (xs, z, w) => { for (const x of xs) for (const s of [-1, 1]) bx(x, 0, z + s * (w / 2 - .12), .9, .9, .28, TY); };
    const cab = (x, z, col, h) => { h = h || 2.7; bx(x - 1.1, .5, z, 2.2, h, 2.4, col); face([[x + .02, 1.55, z - 1.08], [x + .02, 1.55, z + 1.08], [x + .02, h + .2, z + 1.02], [x + .02, h + .2, z - 1.02]], [1, 0, 0], GW);
      for (const s of [-1, 1]) face(s > 0 ? [[x - 1.1, 1.6, z + 1.22], [x - .15, 1.6, z + 1.22], [x - .15, h + .2, z + 1.22], [x - 1.1, h + .2, z + 1.22]] : [[x - .15, 1.6, z - 1.22], [x - 1.1, 1.6, z - 1.22], [x - 1.1, h + .2, z - 1.22], [x - .15, h + .2, z - 1.22]], [0, 0, s], GW);
      bx(x + .05, .35, z, .2, .45, 2.3, WR); bx(x - 1.1, h + .5, z, 1.6, .3, 2.2, col); };
    // a lorry along its own x (the cab at +x), l long: the box trailer (white), the cab
    const lorry = (x, z, ry, col, l) => keep(() => rot(x, z, ry, () => { const r = x - l / 2, f = x + l / 2;
      bx(x - .2, .45, z, l - .6, .35, 1.9, CH); wheels([r + 1.1, r + 2.1, r + 3.1, f - 1.4, f - 3.4], z, 2.3);
      bx(r + (l - 2.5) / 2, .8, z, l - 2.6, 3, 2.5, WW, WR); bx(r + (l - 2.5) / 2, 1.55, z + 1.26, l - 3, .22, .02, col); bx(r + (l - 2.5) / 2, 1.55, z - 1.26, l - 3, .22, .02, col);
      cab(f, z, col); }));
    // the ground: the lawn, the yard's asphalt and its light kerb, the road in, the marks
    ar(0, 0, 68.8, 36.8, LN, .02);
    face([[-34.4, -.16, 18.42], [34.42, -.16, 18.42], [34.42, 0, 18.42], [-34.4, 0, 18.42]], [0, 1, 0], RIM);
    face([[34.42, -.16, 18.42], [34.42, -.16, -18.4], [34.42, 0, -18.4], [34.42, 0, 18.42]], [0, 1, 0], RIM);
    ar(0, -2.6, 64.4, 29.6, KB, .03); ar(0, -2.75, 63.4, 28.5, AS, .035);
    seg(30.4, -18.4, 28.6, -16, 6.4, AS, .036); seg(30.4, -18.4, 28.6, -16, 7.2, KB, .031);
    for (const o of [-2.95, 2.95]) seg(30.4 + o * .8, -18.4 + o * .6, 28.6 + o * .8, -16 + o * .6, .14, WH, .05);
    seg(30, -17.9, 29.2, -16.8, .14, WH, .05);
    ar(-9, 2.2, 44, .14, WH, .05); ar(-9, 9.6, 44, .14, WH, .05);
    for (let i = 0; i < 4; i++) ar(14.6 + i * 2.9, -1.2, .12, 4.6, WH, .05);
    ar(27.6, 2, 7.6, 18.6, AL, .04); ar(27.6, -.4, .14, 1.6, WH, .05); ar(27.6, 3.6, .14, 1.6, WH, .05); ar(27.6, 7.6, .14, 1.6, WH, .05);
    for (const z of [-3.2, 1.6]) { seg(25.8, z + 1.2, 25.8, z - .4, .5, WH, .05); fl3(25.8, z - .4); }
    function fl3(x, z) { face([[x - .55, .05, z], [x + .55, .05, z], [x, .05, z - .9]].reverse(), [0, 1, 0], WH); }
    // the hall: the walls, the front of light piers and six roller doors (the fourth open, its car inside), the orange band, the low roof and its skylights
    const HX0 = -27, HX1 = 12.4, HZ0 = -4.6, HZ1 = -16, HH = 6.4, HR = 1.5, NU = [0, .48, .88];
    face([[HX1, 0, HZ1], [HX0, 0, HZ1], [HX0, HH, HZ1], [HX1, HH, HZ1]], [0, .48, -.88], WL);   // (the back and the ends; the front is its piers and doors)
    face([[HX0, 0, HZ1], [HX0, 0, HZ0], [HX0, HH, HZ0], [HX0, HH, HZ1]], [-.88, .48, 0], WL); face([[HX1, 0, HZ0], [HX1, 0, HZ1], [HX1, HH, HZ1], [HX1, HH, HZ0]], [.88, .48, 0], WL);
    const DW = 4.3, PW = (HX1 - HX0 - 6 * DW) / 7, DH = 5;
    for (let i = 0; i < 6; i++) { const a = HX0 + PW + i * (DW + PW), b = a + DW, f = HZ0 + .02;
      face([[a - PW, 0, f], [a, 0, f], [a, HH, f], [a - PW, HH, f]], NU, PR); if (i === 5) face([[b, 0, f], [b + PW, 0, f], [b + PW, HH, f], [b, HH, f]], NU, PR);
      face([[a, DH, f], [b, DH, f], [b, HH, f], [a, HH, f]], NU, WL);
      if (i === 3) { const k = HZ0 - 5;   // (the open door: the dark inside, its floor, the car)
        face([[a, 0, k], [b, 0, k], [b, DH, k], [a, DH, k]], [0, 0, 1], IN); ar((a + b) / 2, (HZ0 + k) / 2, DW, 5, IN, .05);
        face([[a + .01, 0, HZ0 + .03], [a + .01, 0, k], [a + .01, DH, k], [a + .01, DH, HZ0 + .03]], [1, 0, 0], IN); face([[b - .01, 0, k], [b - .01, 0, HZ0 + .03], [b - .01, DH, HZ0 + .03], [b - .01, DH, k]], [-1, 0, 0], IN);
        face([[a, DH - .01, HZ0 + .03], [b, DH - .01, HZ0 + .03], [b, DH - .01, k], [a, DH - .01, k]], [0, -1, 0], IN);
        car((a + b) / 2, HZ0 - 2.4, -PI / 2 + .1, TEc, 'kombi'); bx((a + b) / 2, DH - .5, f + .02, DW, .5, .1, DR); }
      else { face([[a, 0, f + .01], [b, 0, f + .01], [b, DH, f + .01], [a, DH, f + .01]], NU, DR); for (let y = .55; y < DH; y += .55) face([[a, y - .05, f + .02], [b, y - .05, f + .02], [b, y + .05, f + .02], [a, y + .05, f + .02]], NU, SL); }
      for (const s of [a - .25, b + .25]) bx(s, 0, f + .2, .3, .5, .4, DK); }
    bx((HX0 + HX1) / 2, HH - .55, HZ0 + .06, HX1 - HX0 + .1, .5, .1, ORA);
    K.gb((HX0 + HX1) / 2, HH, (HZ0 + HZ1) / 2, HX1 - HX0 + .7, HZ0 - HZ1 + .9, HR, RF, 0, WL);
    { const zf = HZ0 + .45, zc = (HZ0 + HZ1) / 2, sl = Math.hypot(HR, zf - zc), n = [0, (zf - zc) / sl, HR / sl], P = (x, t) => [x, HH + HR * t + n[1] * .03, zf + (zc - zf) * t + n[2] * .03];
      for (let i = 0; i < 6; i++) { const x = HX0 + 3.4 + i * 6.4; face([P(x, .12), P(x + 1.1, .12), P(x + 1.1, .9), P(x, .9)], n, SK); } }
    // the office: white, two storeys of windows with the red band between them, the navy roof and its parapet, the units; the stair tower
    { const x = 18.4, z = -10.2, w = 10.4, d = 11, h = 6.6, f = z + d / 2 + .02;
      wb(x, 0, z, w, h, d, WW, NV);
      for (const y0 of [1, 4.1]) for (let i = 0; i < 4; i++) { const a = x - w / 2 + .6 + i * 2.35; face([[a, y0, f], [a + 1.95, y0, f], [a + 1.95, y0 + 1.5, f], [a, y0 + 1.5, f]], NU, WG); face([[a + .95, y0, f + .01], [a + 1.03, y0, f + .01], [a + 1.03, y0 + 1.5, f + .01], [a + .95, y0 + 1.5, f + .01]], NU, WW); }
      face([[x - w / 2, 3.1, f + .01], [x + w / 2, 3.1, f + .01], [x + w / 2, 3.35, f + .01], [x - w / 2, 3.35, f + .01]], NU, RB);
      for (const [px, pz, pw, pd] of [[x, f - .2, w, .4], [x, z - d / 2 + .2, w, .4], [x - w / 2 + .2, z, .4, d], [x + w / 2 - .2, z, .4, d]]) bx(px, h, pz, pw, .6, pd, NR);
      bx(x - 1.8, h, z - 1.4, 2.2, .8, 1.6, ST); bx(x + 1.8, h, z - 2.2, 1.4, .6, 1.4, ST);
      bx(x + 1.6, 0, z + d / 2 + .8, 2.4, .12, 1.6, WR); for (const s of [-1, 1]) bx(x + 1.6 + s * 1.1, 0, z + d / 2 + 1.4, .1, 2.6, .1, ST); bx(x + 1.6, 2.6, z + d / 2 + .8, 2.6, .14, 1.8, WW);
      face([[x + 1, 0, f + .01], [x + 2.2, 0, f + .01], [x + 2.2, 2.3, f + .01], [x + 1, 2.3, f + .01]], NU, GW);
      const tx = x + w / 2 + 1.3, tz = z - 1, tw = 2.6, td = 6, th = 8.2; wb(tx, 0, tz, tw, th, td, WW, WR); bx(tx, th, tz, tw + .2, .3, td + .2, NR);
      face([[tx - .5, 1.2, tz + td / 2 + .02], [tx + .5, 1.2, tz + td / 2 + .02], [tx + .5, th - .8, tz + td / 2 + .02], [tx - .5, th - .8, tz + td / 2 + .02]], NU, WG); }
    // the car park: the cars nosed to the office
    [[16, WW], [18.9, RED2], [21.8, TEc]].forEach(([x, c]) => car(x, -1.4, -PI / 2, c, 'kombi'));
    // the gate: the barrier over the road in, its post; the canopy over the gatehouse (its four posts, the white roof), the gatehouse
    bx(30.6, 0, -5.6, .4, 1.1, .4, YW); keep(() => { for (let i = 0; i < 6; i++) bx(30.4 - i * .9, .95, -5.6, .9, .14, .14, i % 2 ? WH : RED2); });
    for (const [px, pz] of [[13.4, .6], [21.4, .6], [13.4, 6.8], [21.4, 6.8]]) bx(px, 0, pz, .3, 4, .3, ST);
    bx(17.4, 4, 3.7, 9, .55, 7.2, WW, WW);
    wb(17.4, 0, 3.8, 3.4, 2.7, 2.6, BG, WR); face([[16, 1.1, 5.12], [18.8, 1.1, 5.12], [18.8, 2.2, 5.12], [16, 2.2, 5.12]], NU, WG); bx(17.4, 2.7, 3.8, 3.8, .2, 3, WW);
    // the front row: the green lorry (its cab to the left), the mixer (its yellow cab), the car, the pallets, the white van
    lorry(-20.2, -1.3, PI, GRN, 12.6);
    keep(() => { const x = -8.6, z = -1.3; bx(x - .2, .45, z, 7.2, .35, 1.9, CH); wheels([x - 2.8, x - 1.8, x + 2.2], z, 2.3); cab(x + 3.6, z, YW, 2.5);
      tube([x + 1.9, 1.55, z], [x + 1.1, 1.85, z], [.5, 1.05], OR2, 12); tube([x + 1.1, 1.85, z], [x - 1.5, 2.75, z], 1.1, OR2, 12); tube([x - 1.5, 2.75, z], [x - 3, 3.25, z], [1.1, .4], OR2, 12); tb(x + 1.4, .8, z, 1.4, .4, 1.6, ST, .3); });
    car(-1, -1.4, PI, TEc, 'kombi');
    for (const [x, z, h] of [[2.4, -2.2, .9], [2.4, -.8, .6]]) { bx(x, 0, z, 1.2, .14, 1.2, WOOD2); bx(x, .14, z, 1.1, h, 1.1, BOX); } man(3.6, -2.4);
    keep(() => rot(6.2, -1.3, PI, () => { const x = 6.2, z = -1.3; wheels([x - 1.6, x + 1.6], z, 2); bx(x, .45, z, 5.4, 2.1, 2, WW, WR); face([[x + 2.72, 1.5, z - .9], [x + 2.72, 1.5, z + .9], [x + 2.72, 2.4, z + .9], [x + 2.72, 2.4, z - .9]], [1, 0, 0], GW);
      face([[x + 1.2, 1.5, z + 1.02], [x + 2.4, 1.5, z + 1.02], [x + 2.4, 2.4, z + 1.02], [x + 1.2, 2.4, z + 1.02]], [0, 0, 1], GW); }));
    // the back row: the red lorry (its cab to the right), the coach (its dark windows), the flatbed with its crane, the skips, the forklift
    lorry(-24.4, 6, 0, RED2, 12.6);
    keep(() => { const x = -11.6, z = 6, l = 11.4; wheels([x - 3.4, x - 2.4, x + 3.6], z, 2.4); bx(x, .45, z, l, 2.9, 2.5, WW, WR);
      for (let i = 0; i < 6; i++) { const a = x - l / 2 + .5 + i * 1.75; face([[a, 1.75, z + 1.26], [a + 1.5, 1.75, z + 1.26], [a + 1.5, 2.95, z + 1.26], [a, 2.95, z + 1.26]], [0, 0, 1], GW); }
      face([[x + l / 2 + .01, 1.5, z - 1.1], [x + l / 2 + .01, 1.5, z + 1.1], [x + l / 2 + .01, 3.05, z + 1.1], [x + l / 2 + .01, 3.05, z - 1.1]], [1, 0, 0], GW);
      bx(x, 1.3, z + 1.26, l - .2, .2, .02, CBL); });
    keep(() => { const x = 1.2, z = 6, l = 9; bx(x - .2, .45, z, l - .6, .35, 1.9, CH); wheels([x - 3, x - 2, x + 2.8], z, 2.3); cab(x + l / 2, z, CBL, 2.5);
      bx(x - 1.4, .8, z, 6, .3, 2.4, WR); bx(x - 2.8, 1.1, z, 2.6, 1.2, 2, WW, WR);
      bx(x + 2.6, 1.1, z, .7, 1.2, .7, ST); tube([x + 2.6, 2.2, z], [x - 1.2, 4.6, z], .22, ST, 6); tube([x - 1.2, 4.6, z], [x - 3, 3.6, z], .17, ST, 6); bx(x - 3, 2.6, z, .05, 1, .05, DK); });
    SKP.forEach((c, i) => { const x = 7.2 + i * 3.9, z = 8.6; bx(x, 0, z, 3.5, .15, 1.8, CH); bx(x, .15, z, 3.4, .85, 1.8, c); bx(x, 1, z, 3.5, .08, 1.9, c); });
    keep(() => { const x = 21.6, z = 9.4; for (const [dx, r] of [[-.6, .32], [.6, .32]]) for (const s of [-1, 1]) cy(x + dx, r, z + s * .55, r, .2, TY, 6); bx(x - .1, .3, z, 1.8, .9, 1.1, YW);
      bx(x - .5, 1.2, z, .8, 1, .9, YW); bx(x - .5, 2.2, z, .9, .08, 1, DK); bx(x + 1, .1, z, .1, 2.6, .9, DK); bx(x + 1.5, .12, z, 1, .06, .9, DK); });
    // the conifer and the round trees on the lawn, the people
    for (const [x, z, h] of [[28.4, 14.6, 7.2]]) { bx(x, 0, z, .3, .8, .3, TRK); lathe(x, .6, z, [[1.6, 0], [.4, 2.2], [1.2, 2.2], [.3, 4.4], [.9, 4.4], [0, h]], 7, TD); }
    for (const [x, z, yc, r] of [[33, -12, 3.2, 1.5], [33, -5, 2.8, 1.2]]) { bx(x, 0, z, .3, yc - r * .6, .3, TRK); lathe(x, yc - r, z, [[.3 * r, 0], [.85 * r, .3 * r], [r, .95 * r], [.82 * r, 1.55 * r], [.4 * r, 1.9 * r], [0, 2 * r]], 7, TD); }
    for (const [x, z] of [[-14.6, -3.2], [-3.4, 3.4], [10.6, 2.8], [19.6, 8.4], [12.4, -3.4]]) man(x, z);
  }

  // a round tree (its crown at yc, r: its radius), a cypress (tall and narrow), a conifer (three tiers), a lamp with a white globe (the plan's park lamps): GUEST CARS, NATIONAL
  function parkKit(K, TD, TRK) {
    const { bx, lathe, cy } = K;
    const rt = (x, z, yc, r, col) => { bx(x, 0, z, .3, yc - r * .6, .3, TRK); lathe(x, yc - r, z, [[.3 * r, 0], [.85 * r, .3 * r], [r, .95 * r], [.82 * r, 1.55 * r], [.4 * r, 1.9 * r], [0, 2 * r]], 7, col || TD); };
    const cyp = (x, z, h, col) => { bx(x, 0, z, .24, .8, .24, TRK); lathe(x, .5, z, [[.45, 0], [.95, h * .2], [.9, h * .55], [.5, h * .85], [0, h]], 6, col || TD); };
    const con = (x, z, h, col) => { bx(x, 0, z, .3, .8, .3, TRK); lathe(x, .6, z, [[1.6, 0], [.4, h * .3], [1.2, h * .3], [.3, h * .6], [.9, h * .6], [0, h]], 7, col || TD); };
    const gl = (x, z, h, D, W) => { bx(x, 0, z, .09, h, .09, D); K.keep(() => lathe(x, h - .05, z, [[.12, 0], [.3, .15], [.3, .4], [.12, .58], [0, .62]], 6, W)); cy(x, 0, z, .2, .1, D, 6); };
    return { rt, cyp, con, gl };
  }

  /* GUEST CARS in the close view as its picture (docs/kariera-atlas/elementi/guest-cars-national.webp, the left half): the showroom under
     its wavy white canopy with the purple fascia and the white struts, the cars on their podiums inside, the apron and the car park, the
     park in front with the round fountain plaza, its jets and globe lamps, the paths, the cypresses and round trees, the road curving round
     it with its cars and lamps; the slab thin (th), its own light B */
  function guestCarsNear(K) {
    const { bx, ar, face, cy, lathe, disc, man, keep, rot, glow } = K, { seg, wb, car, tube } = nearKit(K);
    const LN = [.44, .64, .32], AS = [.34, .35, .38], AP = [.44, .45, .48], KB = [.72, .73, .75], PT = [.84, .85, .86], PZ = [.88, .89, .9], WW = [.93, .94, .94],
      RF2 = [.86, .87, .9], PU = [.5, .34, .82], PL = [.6, .46, .88], WD = [.86, .68, .46], FL = [.8, .81, .82], WT = [.34, .62, .86], TD = [.2, .4, .2], TD2 = [.27, .48, .24],
      TRK = [.32, .25, .2], DK = [.15, .17, .2], RIM = [.4, .585, .33], LM = [.6, .8, .32];
    const { rt, cyp, gl } = parkKit(K, TD, TRK);
    // the ground: the lawn, its light-green sides (the slab's edge shows below them)
    ar(0, 0, 56.8, 44.8, LN, .02);
    face([[-28.4, -.16, 22.42], [28.42, -.16, 22.42], [28.42, 0, 22.42], [-28.4, 0, 22.42]], [0, 1, 0], RIM);
    face([[-28.42, -.16, -22.4], [-28.42, -.16, 22.42], [-28.42, 0, 22.42], [-28.42, 0, -22.4]], [0, 1, 0], RIM);
    // the road curving round the park (from the back on the right to the front, then left), its centre dashes, its cars and lamps
    const RD = [[15.6, -22.4], [16.6, -14], [19, -6], [21.4, 2], [21, 9], [16.8, 14.4], [9, 17.6], [0, 18.8], [-10, 19.2], [-20, 19.6], [-28.4, 20]];
    for (let i = 0; i < RD.length - 1; i++) { const [a, b] = RD[i], [c, d] = RD[i + 1], l = Math.hypot(c - a, d - b);
      seg(a, b, c, d, 6.2, KB, .03); seg(a, b, c, d, 5.4, AS, .035); if (i) disc(a, .035, b, 2.7, AS, 12);
      for (let t = 1; t < l - 1; t += 3) seg(a + (c - a) * t / l, b + (d - b) * t / l, a + (c - a) * (t + 1.4) / l, b + (d - b) * (t + 1.4) / l, .14, WH, .05); }
    seg(19.4, -9.6, 13.6, -9.6, 5, AS, .034); seg(19.4, -9.6, 13.6, -9.6, 5.8, KB, .029);   // (the way into the car park)
    for (const [x, z, a, c] of [[21.6, 4, -1.62, SBLUE], [13.3, 15.4, 2.8, [.4, .72, .52]], [3, 18.9, PI, WW], [-17, 18.2, 0, [.78, .8, .84]], [17.3, -15, -1.45, WW]]) car(x, z, a, c, 'kombi');
    for (const [x, z] of [[14.6, -18], [16, -4], [18, 4], [16.6, 10], [11, 13.6], [4, 15.2], [-4, 15.6], [-12, 16]]) gl(x, z, 4.2, DK, WW);
    // the apron round the showroom, the car park on its right (its bays, three cars)
    ar(-3, -9.6, 26.8, 15.6, KB, .03); ar(-3, -9.6, 26, 14.8, AP, .035); ar(10.6, -9.6, 7, 9.6, AS, .036);
    for (let i = 0; i < 4; i++) ar(10.6, -13.2 + i * 2.4, 4, .12, WH, .05);
    [[-12, WW], [-9.6, [.78, .8, .84]], [-7.2, [.62, .74, .9]]].forEach(([z, c]) => car(11.4, z + 1.2 + 2.4 * 0, PI, c, 'kombi'));
    // the showroom: the warm lit back wall, the floor, the round stage with three cars on their podiums, the purple banners
    wb(-3, 0, -13.6, 17, 4.2, 2, WW, RF2);
    glow(() => { for (let i = 0; i < 5; i++) { const a = -11 + i * 3.25; face([[a, .4, -12.58], [a + 2.9, .4, -12.58], [a + 2.9, 3.6, -12.58], [a, 3.6, -12.58]], [0, .48, .88], WD); } });
    wb(-3, 0, -8.6, 18, .3, 8, FL, PZ); glow(() => face([[-11.8, .32, -12.4], [5.8, .32, -12.4], [5.8, .32, -4.8], [-11.8, .32, -4.8]], [0, 1, 0], [.82, .7, .52]));
    cy(-3, .3, -8.4, 4.4, .25, WW, 20, PT); K.ring(-3, .56, -8.4, 4.1, 4.4, 20, (i) => i % 2 ? PU : WW);
    for (const [x, z, c, r] of [[-5.6, -9.4, PL, -.5], [-3, -7.2, LM, 0], [-.4, -9.4, SBLUE, .5], [-10, -8, WW, -.3], [4.2, -8, [.94, .78, .3], .3]]) { cy(x, .55, z, 1.5, .2, WW, 12); car(x, z, PI / 2 + r, c, 'kombi'); }
    for (const x of [-11.6, -8, 2, 5.6]) { bx(x, 0, -4.9, .1, 2.4, .1, DK); bx(x + .45, 1.1, -4.9, .8, 1.3, .06, PU); }
    // the canopy: its panels rising to the right in a wave, the purple fascia and its white lip; the white posts on the left, the struts on the right
    const H = (x) => { const t = (x + 13) / 20; return 5.2 + 2.4 * t + .55 * Math.sin(t * PI * 2.2); }, ZF = -4.4, ZB = -15.6, N = 16;
    for (let i = 0; i < N; i++) { const a = -13 + i * 20 / N, b = a + 20 / N, ha = H(a), hb = H(b);
      face([[a, ha, ZF], [b, hb, ZF], [b, hb + .9, ZB], [a, ha + .9, ZB]], [0, .997, .08], i % 2 ? RF2 : WW);
      face([[a, ha - 1.1, ZF], [b, hb - 1.1, ZF], [b, hb, ZF], [a, ha, ZF]], [0, .2, .98], PU);
      face([[a, ha, ZF], [b, hb, ZF], [b, hb + .12, ZF + .3], [a, ha + .12, ZF + .3]], [0, .7, .7], WW); }
    { const a = -13, ha = H(a); face([[a, ha - 1.1, ZF], [a, ha, ZF], [a, ha + .9, ZB], [a, ha - .2, ZB]], [-1, 0, 0], WW);
      const b = 7, hb = H(b); face([[b, hb, ZF], [b, hb - 1.1, ZF], [b, hb - .2, ZB], [b, hb + .9, ZB]], [1, 0, 0], PU); }
    for (const [x, z] of [[-12.6, -5], [-12.6, -15], [-4, -15.2]]) bx(x, 0, z, .3, H(x) - (z < -10 ? -.5 : .9), .3, WW);
    for (const [x, z] of [[6.4, -5], [6.4, -14.6], [7.6, -10]]) tube([8.4, 0, -9.8], [x, H(x) - .2, z], .18, WW, 6);
    // the fountain plaza: the light paving, the pool's white rim, the water, the jets; the globe lamps round it; the paths
    const FX = -5, FZ = 8;
    disc(FX, .05, FZ, 7.2, PT, 28); K.ring(FX, .06, FZ, 7, 7.3, 28, () => KB);
    cy(FX, 0, FZ, 3.5, .5, WW, 24); keep(() => disc(FX, .52, FZ, 3.1, WT, 24));
    keep(() => { cy(FX, .4, FZ, .12, 2.2, [.9, .95, 1], 6); for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2; cy(FX + Math.cos(a) * 1.8, .4, FZ + Math.sin(a) * 1.8, .07, 1, [.9, .95, 1], 4); } });
    for (let i = 0; i < 6; i++) { const a = i / 6 * PI * 2 + .3; gl(FX + Math.cos(a) * 6.2, FZ + Math.sin(a) * 6.2, 3.2, DK, WW); }
    for (const [a, b, c, d] of [[-8.6, 2.9, -12.6, -1.8], [-10.8, 10.4, -24, 15.4], [.6, 10.4, 12.4, 16], [-2.2, 13.6, -.6, 16.2], [1, 4.8, 12, -.4], [12, -.4, 17.6, 3.8]]) seg(a, b, c, d, 1.7, PT, .045);
    // the trees: round ones round the park and over the road, the cypresses, the low bushes
    for (const [x, z, s] of [[-25, -19, 1.2], [-20, -20, 1.1], [-14.8, -19.6, 1.3], [-8.8, -20.2, 1], [-2.5, -19.8, 1.2], [3.6, -20, 1.1], [9.4, -19.4, 1.2], [-24.4, -11, 1.2], [-25.2, -3, 1.3], [-23.4, 6, 1.1],
      [-22.6, 11, 1], [12.6, 1.6, 1.1], [13.6, 8.6, 1.2], [7.4, 11.4, 1], 
      [14.6, -4.8, 1], [12.4, -16.8, 1.1], [25.6, -16, 1.3], [26, -6, 1.2], [26.2, 4, 1.3], [25.4, 12, 1.1], [19.4, 19.6, 1], [-6, 21.4, .9], [-22, 21.4, 1]])
      rt(x, z, 2.3 * s + 1.2, 1.6 * s, (x * 7 + z * 3) % 2 > 1 ? TD : TD2);
    for (const [x, z, h] of [[-15.6, -7.4, 8], [-15.4, -.6, 7.4], [-17.6, 9.6, 7], [6.8, -1.4, 7.2], [10.6, 10.4, 7], [-.6, 16.6, 5.6]]) cyp(x, z, h);
    for (const [x, z] of [[-14.2, -2], [-11.8, 1.2], [9.2, -4.6], [-19, -14.4], [6.4, 6.6]]) lathe(x, 0, z, [[.9, 0], [1.1, .5], [.7, 1.1], [0, 1.3]], 6, TD2);
    // the people
    for (const [x, z] of [[-6.6, -5], [-1.2, -5.6], [3.2, -4.2], [-9.4, 4.2], [-1.4, 8.2], [-7.6, 12.6], [2.4, 5.6], [9.6, -6.2]]) man(x, z);
  }

  /* NATIONAL in the close view as its picture (docs/kariera-atlas/elementi/guest-cars-national.webp, the right half): the domed arena on its
     terrace (the ring of glass and white piers, the eave, the ribbed dome with its gold lines and lantern, the arched entrance over the
     blue forecourt, the side pavilions, the coach), the floodlight masts, the conifers and round trees, the road down to the highway; in
     front the three stages of the cars (blue frames, turntables) under the solar canopy, the office, the tanker, the van, the flags, the
     people; the slab thin (th), its own light B */
  function nationalNear(K) {
    const { bx, ar, face, cy, lathe, disc, man, keep, glow } = K, { seg, wb, car, lp } = nearKit(K);
    const LN = [.44, .64, .32], AS = [.34, .35, .38], AL = [.46, .475, .51], KB = [.72, .73, .75], LP = [.84, .85, .87], WW = [.93, .94, .94], WR = [.76, .78, .8],
      GB = [.24, .36, .56], BU = [.2, .42, .84], LB = [.5, .72, .92], GO = [.86, .74, .44], RF2 = [.86, .87, .9], PV = [.14, .24, .5], WIN = [1, .76, .42],
      TD = [.2, .4, .2], TD2 = [.27, .48, .24], TRK = [.32, .25, .2], DK = [.15, .17, .2], RIM = [.4, .585, .33], GW = [.12, .15, .2];
    const { rt, con } = parkKit(K, TD, TRK);
    ar(0, 0, 52.8, 54.8, LN, .02);
    face([[-26.4, -.16, 27.42], [26.42, -.16, 27.42], [26.42, 0, 27.42], [-26.4, 0, 27.42]], [0, 1, 0], RIM);
    // the terrace: its light paving on a low plinth, the blue forecourt with its white bars, the steps down
    const AZ = -15.6, R = 9.4, T = .6;
    wb(0, 0, -13.6, 36, T, 25, KB, LP, 0, .6);
    ar(0, -3.4, 7, 5.2, BU, T + .04); for (let i = 0; i < 5; i++) ar(0, -5.5 + i * 1.05, 6.4, .45, LB, T + .08);
    for (let i = 0; i < 3; i++) bx(0, 0, -1 + i * .35, 7.4, T - i * .2, .35, WR);
    // the arena: the ring of glass and white piers, the warm band at its foot, the eave, the dome with its ribs and gold lines, the lantern
    lathe(0, T, AZ, [[R, 0], [R, 4.4]], 40, null, (i) => i % 2 ? WW : GB);
    glow(() => lathe(0, T, AZ, [[R + .03, .2], [R + .03, 1.2]], 40, null, (i) => i % 2 ? WR : WIN));
    lathe(0, T + 4.4, AZ, [[R - .1, 0], [R + 1.5, .4], [R + 1.5, .85], [R + .1, 1]], 40, WW);
    { const DP = [[R + .3, 0], [R - .3, 1.5], [R - 1.8, 3], [R - 4, 4.2], [R - 6.6, 4.9], [1.4, 5.1]], y0 = T + 5.4;
      lathe(0, y0, AZ, DP, 48, null, (i) => i % 2 ? RF2 : WW);
      keep(() => { for (let k = 0; k < 16; k++) { const a = k / 16 * PI * 2, c = Math.cos(a), s = Math.sin(a), w = .16;   // (the gold ribs: thin strips just over the dome)
        for (let i = 0; i < DP.length - 1; i++) { const [r0, h0] = DP[i], [r1, h1] = DP[i + 1], p = (r, h, o) => [c * (r + .06) - s * o, y0 + h + .05, AZ + s * (r + .06) + c * o];
          face([p(r0, h0, -w), p(r0, h0, w), p(r1, h1, w), p(r1, h1, -w)], [c * .6, .8, s * .6], GO); } } }); }
    { const y = T + 10.5; cy(0, y, AZ, 1.4, .9, GB, 12, WW); lathe(0, y + .9, AZ, [[1.6, 0], [1.1, .6], [.2, 1.3], [0, 1.6]], 12, GO); }
    // the arched entrance: the white frame, the warm glass arch, the blue pilasters
    wb(0, T, AZ + R - .4, 6.6, 6.4, 2.8, WW, RF2);
    { const z = AZ + R + 1.02, p = [[-2.2, T + .1, z], [2.2, T + .1, z]]; for (let i = 0; i <= 8; i++) { const a = i / 8 * PI; p.push([Math.cos(a) * 2.2, T + 3.8 + Math.sin(a) * 2, z]); }
      glow(() => face(p, [0, 0, 1], WIN)); face([[-.05, T + .1, z + .01], [.05, T + .1, z + .01], [.05, T + 5.6, z + .01], [-.05, T + 5.6, z + .01]], [0, 0, 1], DK); }
    for (const x of [-3.6, 3.6]) bx(x, T, AZ + R + .4, .7, 5.4, .5, BU);
    // the side pavilions with their blue bands and windows, the kiosks, the coach on the right
    for (const s of [-1, 1]) { const x = s * 13.4, z = -8.6; wb(x, T, z, 6.4, 2.8, 5, WW, RF2); bx(x, T + 2.2, z + 2.52, 6.4, .35, .06, BU);
      glow(() => { for (let i = 0; i < 3; i++) face([[x - 2.6 + i * 1.9, T + .5, z + 2.53], [x - 1.2 + i * 1.9, T + .5, z + 2.53], [x - 1.2 + i * 1.9, T + 1.8, z + 2.53], [x - 2.6 + i * 1.9, T + 1.8, z + 2.53]], [0, .48, .88], WIN); }); }
    for (const x of [-7, 7]) { bx(x, T, -3, 1.6, 2, 1.4, BU, WW); }
    keep(() => { const x = 11.8, z = -3.6, l = 10; for (const dx of [-3.2, -2.2, 3]) for (const s of [-1, 1]) bx(x + dx, T, z + s * 1.05, .85, .85, .26, [.14, .16, .19]);
      bx(x, T + .4, z, l, 2.8, 2.4, WW, WR); bx(x, T + 1, z + 1.21, l - .2, .3, .02, BU);
      for (let i = 0; i < 6; i++) { const a = x - l / 2 + .6 + i * 1.5; face([[a, T + 1.6, z + 1.22], [a + 1.3, T + 1.6, z + 1.22], [a + 1.3, T + 2.8, z + 1.22], [a, T + 2.8, z + 1.22]], [0, 0, 1], GW); }
      face([[x + l / 2 + .01, T + 1.4, z - 1], [x + l / 2 + .01, T + 1.4, z + 1], [x + l / 2 + .01, T + 2.9, z + 1], [x + l / 2 + .01, T + 2.9, z - 1]], [1, 0, 0], GW); });
    // the floodlight masts (white heads)
    for (const [x, z] of [[-20, -24], [20, -24], [-20, -4], [20, -4]]) { bx(x, 0, z, .45, 18, .45, WR); keep(() => { bx(x, 17.4, z + .3, 2.4, 1.6, .5, WW, WR); bx(x, 18.2, z + .56, 2.1, .9, .04, [1, .97, .86]); }); }
    // the road down to the highway; the highway: two carriageways, the barrier between them, the dashes, its cars
    seg(0, -.2, 0, 3.6, 5, AS, .035); seg(0, -.2, 0, 3.6, 5.8, KB, .03); for (let z = .4; z < 3; z += 2.6) seg(0, z, 0, z + 1.3, .14, WH, .05);
    ar(0, 7.4, 52.8, 7.8, KB, .03); ar(0, 5.6, 52.8, 3.2, AS, .035); ar(0, 9.2, 52.8, 3.2, AS, .035); bx(0, 0, 7.4, 52.8, .5, .3, WR);
    for (let x = -25; x < 25; x += 3.4) { ar(x, 5.6, 1.4, .14, WH, .05); ar(x + 1.4, 9.2, 1.4, .14, WH, .05); }
    car(-14, 5.6, PI, WW, 'kombi'); car(17, 9.2, 0, [.78, .8, .84], 'kombi'); car(3, 9.2, 0, LB, 'kombi');
    // the stages' yard: the concrete, the solar canopy on its posts, the office on its left, the tanker on its right
    ar(-1, 18.6, 38, 13, AL, .035); ar(-1, 18.6, 38.8, 13.8, KB, .03);
    for (const [x, z] of [[-14, 12.6], [-4, 12.6], [6, 12.6], [-14, 15.4], [-4, 15.4], [6, 15.4]]) bx(x, 0, z, .3, 4.4, .3, WR);
    wb(-4, 4.4, 14, 22, .4, 4, WW, WR);
    for (let i = 0; i < 8; i++) for (let j = 0; j < 2; j++) ar(-14.2 + i * 2.6 + 1.3 - 1.3, 13.1 + j * 1.8, 2.4, 1.6, PV, 4.84);
    wb(-17.6, 0, 14.6, 5.2, 3.2, 4.4, WW, BU); bx(-17.6, 2.4, 16.82, 5.2, .4, .06, BU);
    glow(() => face([[-19.4, .6, 16.83], [-16, .6, 16.83], [-16, 1.9, 16.83], [-19.4, 1.9, 16.83]], [0, .48, .88], WIN));
    tank(K, 14.6, 13.4, 0, LB, WW, 9); K.van(15.4, 21.6, PI, WW, 5.6);
    // the three stages: the light platform, the blue frame over it, the turntable, its car
    [[-12, [.62, .82, .32]], [-2, [.84, .84, .3]], [8, [.44, .78, .44]]].forEach(([x, c]) => { const z = 20;
      wb(x, 0, z, 7.4, .4, 7, LP, [.9, .92, .94]); K.ring(x, .42, z, 2.9, 3.2, 20, () => BU); cy(x, .4, z, 2.9, .12, WW, 20);
      for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bx(x + a * 3.4, .4, z + b * 3.2, .3, 3, .3, BU);
      for (const b of [-1, 1]) bx(x, 3.4, z + b * 3.2, 7.1, .3, .3, BU); for (const a of [-1, 1]) bx(x + a * 3.4, 3.4, z, .3, .3, 6.7, BU);
      car(x, z, PI / 2 + .5, c, 'kombi'); });
    bx(-1, 0, 25.4, 34, .6, .6, SBLUE);
    for (const x of [-18.6, 16.6]) K.flag(x, 24.4, 6, SBLUE);
    lp(-19.6, 22, 5, true); lp(18.6, 18.6, 5, true);
    // the trees: conifers and round trees round the terrace, behind it and in the corners
    for (const [x, z, h] of [[-23.4, -20, 8], [-22.6, -12, 7.2], [-24, -2, 7.6], [23, -16, 7.8], [24, -8, 7], [-6, -25.6, 6.6], [16.4, -26, 7.2], [-24, 22, 7], [23.6, 25, 6.4]]) con(x, z, h);
    for (const [x, z, s] of [[-19.6, -16.6, 1.2], [-24.2, -26, 1.1], [-12, -26, 1.3], [7, -26, 1.2], [24, -25, 1.2], [19.6, -12, 1.1], [23.4, 0, 1], [-23, 3.4, 1], [-7, 1.6, 1], [6.6, 1.4, 1.1], [-4, -1.4, .8], [24, 16, 1.1], [-24, 14, 1.2]])
      rt(x, z, 2.3 * s + 1.2, 1.6 * s, (x * 7 + z * 3) % 2 > 1 ? TD : TD2);
    // the people
    for (const [x, z] of [[-15, 24.2], [-7, 23.8], [3.4, 24.4], [12, 24], [-7.2, 15.6], [1.6, 16.4], [-1.4, -4.4], [2.2, -2.6], [-9, -2.4], [9.6, -6]]) man(x, z);
  }

  /* AIRFIELD in the close view as the plan's picture (docs/kariera-atlas/airfield.webp, the map at its top) with the small airfield's own
     buildings (the user's choice, 13. 12.: the runway, the shore and the helicopter as the plan's; the hangar, the tower, the plane and the car
     park kept): the meadow, the runway with its thresholds (the zebras), its edge lines, three centre dashes and small edge lights, the taxiway
     from the apron, the helipad on the near side by the runway's right end with the white and blue helicopter (the window's card), the lake's
     shore with its sand on the right; behind the runway the apron, the vaulted hangar, the terminal, the tower, the fuel pad, the car park and
     the service road; on the near side the light plane (the white and the blue of the PLANE card) on its grass stand, the trees at the near
     left (round and slim); the fuel truck, the tug, the windsock, the lamps, a few people; the slab thin with its light edge (th) */
  function airfieldNear(K) {
    const { bx, ar, face, disc, ring, lathe, vault, man, keep, rot } = K, { fl, lp, car } = nearKit(K);
    const LN = [.25, .5, .16], LM = [.26, .515, .165], RIM = [.36, .58, .26], RW = [.16, .17, .2], TW = [.3, .32, .36], RD = [.5, .52, .55], WT = [.1, .26, .36], WR = [.16, .32, .42],
      SA = [.8, .77, .66], PAD = [.78, .8, .82], HB = [.94, .95, .96], HBL = [.2, .45, .78], HD = [.32, .52, .8], GW = [.12, .15, .2], ST = [.72, .74, .77],
      TD = [.12, .2, .16], TR2 = [.18, .34, .18], TRK = [.32, .25, .2], LW = [.94, .94, .93], AP = [.6, .62, .64], PB = [.2, .42, .8], HR = [.86, .3, .26], ORA = [.93, .5, .2],
      WW = [.86, .88, .9], DOOR = [.56, .59, .62], DIN = [.36, .38, .42], TY = [.14, .16, .19];
    const X0 = -2, Z0 = 1.5, L = 52, W = 11, xa = X0 - L / 2, xb = X0 + L / 2, ZB = Z0 - W / 2;
    // the ground: the meadow (its lighter mown patches), the light edge on the front and the right (the water's colour there)
    ar(0, 0, 72.8, 34.8, LN, .02);
    for (const [x, z, w, d] of [[-18, 13, 10, 5], [8, 12.6, 14, 6], [24, -6, 10, 4]]) ar(x, z, w, d, LM, .022);
    const SX = 29.4;   // (the shore's x at the front edge)
    face([[-36.4, -.16, 17.42], [SX, -.16, 17.42], [SX, 0, 17.42], [-36.4, 0, 17.42]], [0, 1, 0], RIM);
    face([[SX, -.16, 17.42], [36.42, -.16, 17.42], [36.42, 0, 17.42], [SX, 0, 17.42]], [0, 1, 0], WR);
    face([[36.42, -.16, 17.42], [36.42, -.16, -17.4], [36.42, 0, -17.4], [36.42, 0, 17.42]], [0, 1, 0], WR);
    // the lake on the right: the sand along the curved shore, the water beyond it (quads between the shore and the slab's right edge)
    const SH = [[30.6, -17.4], [32.4, -10], [34, -3], [34.2, 4], [32.6, 11], [SX, 17.4]];
    for (let i = 0; i < SH.length - 1; i++) { const [x1, z1] = SH[i], [x2, z2] = SH[i + 1];
      fl([[x1 - 3.2, z1], [x2 - 3.2, z2], [x2, z2], [x1, z1]], SA, .03); fl([[x1, z1], [x2, z2], [36.4, z2], [36.4, z1]], WT, .032);
      fl([[x1, z1], [x2, z2], [x2 + .7, z2], [x1 + .7, z1]], [.6, .66, .64], .034); }
    // the service road along the back, the apron behind the runway (its yellow lead-in lines), the taxiway from it to the runway (its edge lines, the stripes where it meets)
    ar(-8, -16.7, 56.8, 1.3, RD, .03);
    ar(-11.5, -9, 43, 4.2, AP, .03);
    for (const x of [-27, -9]) ar(x, -8.6, .16, 3.2, YEL, .05);
    ar(-11.5, -7.05, 43, .16, YEL, .05);
    { const tx = -14, z1 = -6.9, z2 = ZB; ar(tx, (z1 + z2) / 2, 5, z2 - z1, TW, .032);
      for (const s of [-1, 1]) ar(tx + s * 2.2, (z1 + z2) / 2, .16, z2 - z1, WH, .05);
      for (let i = 0; i < 6; i++) ar(tx - 1.5 + i * .6, z2 - .9, .22, 1.2, WH, .05); }
    // the runway: the asphalt, its edge lines, the zebras at both ends, the three centre dashes, small edge lights
    ar(X0, Z0, L, W, RW, .04);
    for (const s of [-1, 1]) ar(X0, Z0 + s * (W / 2 - .35), L - 1.4, .2, WH, .05);
    for (const xe of [xa + 3.4, xb - 3.4]) for (let i = 0; i < 9; i++) ar(xe, Z0 - 4 + i, 4.2, .5, WH, .05);
    for (const dx of [-12.5, 0, 12.5]) ar(X0 + dx, Z0, 5, .32, WH, .05);
    keep(() => { for (const s of [-1, 1]) for (let i = 0; i <= 8; i++) bx(xa + 1 + i * (L - 2) / 8, 0, Z0 + s * (W / 2 + .5), .14, .14, .14, LW); });
    // the hangar (a vault, its door to the apron: the grey leaves, one open on the dark inside, the blue band over them)
    rot(-26.5, -13.4, PI / 2, () => vault(-26.5, 0, -13.4, 4.8, 5.2, WW, 12, WH, (i) => i % 3 ? WW : [.8, .81, .82]));
    bx(-25.6, 0, -10.94, 5, 3.8, .12, DOOR); bx(-29.1, 0, -10.9, 2, 3.7, .1, DIN); bx(-26.5, 3.9, -10.92, 6.4, .3, .16, PB);
    // the terminal (its glass front and the blue band, the canopy over the door) and the tower (the glass cab, the white roof, the mast)
    bx(-11, 0, -13.1, 10, 3.4, 4, LW, PAVE); bx(-11, .8, -11.06, 8.8, 1.7, .1, GLS); bx(-11, 2.85, -11.04, 10.1, .4, .12, PB); bx(-11, 2.3, -10.4, 3.4, .16, 1.2, WH);
    bx(-1, 0, -13.2, 2.4, 7.4, 2.4, LW); bx(-1, 2, -11.98, .8, 4.6, .06, GLS); bx(-1, 7.2, -13.2, 4, .28, 4, WW); bx(-1, 7.48, -13.2, 3.7, 1.7, 3.7, GLS, PAVE);
    bx(-1, 9.18, -13.2, 4.3, .3, 4.3, WH); bx(-.3, 9.48, -12.5, .1, 2, .1, ST); bx(-1, 9.48, -13.2, .45, .45, .45, HR);
    // the fuel pad (two tanks, the pump), the car park (its bays, three light cars), the lamps
    ar(6.5, -13.2, 6.4, 4, AP, .03); for (const z of [-14.2, -12.4]) { bx(5.9, .22, z, 3.2, .45, 1, LW); vault(5.9, .67, z, 3.2, .5, LW, 8, LW); }
    bx(8.9, 0, -11.9, .5, 1.2, .42, HR); bx(8.9, 1.2, -11.9, .64, .1, .56, WH);
    ar(17, -13.4, 12, 4.6, [.42, .435, .47], .03); for (let i = 0; i < 5; i++) ar(12.2 + i * 2.4, -13.6, .12, 3.6, WH, .05);
    for (const [x, c] of [[13.4, HR], [15.8, WW], [20.6, [.36, .55, .88]]]) car(x, -13.6, PI / 2, c, 'kombi');
    lp(-18, -10.4, 5); lp(10.6, -10.6, 5); lp(23.6, -11.2, 5);
    // the fuel truck and the tug with its cart on the apron, the windsock by the runway's right end
    tank(K, 0, -9, 0, HR, LW);
    keep(() => { bx(-21.6, 0, -8.8, 1.6, .7, 1.1, YEL); bx(-22, .7, -8.8, .55, .45, .9, GLS); bx(-23.8, .25, -8.8, 2.2, .12, 1.2, ST); bx(-23.8, .37, -8.8, 1.9, .6, 1, [.5, .62, .8]);
      for (const s of [-1, 1]) bx(-21.6 + s * .5, 0, -8.8, .4, .4, 1.2, TY); });
    bx(25.6, 0, -6.8, .12, 4.4, .12, ST); [ORA, WH, ORA, WH].forEach((c, i) => bx(26.02 + i * .5, 3.9 - i * .07, -6.8, .5, .46 - i * .07, .46 - i * .07, c));
    // the helipad and its helicopter (the window's card: white above, blue below and the tail, the dark glass; turned to the runway)
    const HX = 24, HZ = 12;
    disc(HX, .045, HZ, 4.4, PAD, 28); ring(HX, .055, HZ, 3.7, 4.05, 28, () => WH);
    keep(() => rot(HX, HZ, PI * .9, () => { const x = HX, z = HZ;
      bx(x, .55, z, 3.1, .75, 1.7, HBL); bx(x, 1.3, z, 3.1, .85, 1.7, HB); bx(x - .2, 2.15, z, 1.9, .42, 1.1, HB);
      bx(x + 1.8, .7, z, .5, 1.05, 1.4, GW); bx(x + 1.65, 1.75, z, .4, .3, 1.2, GW); bx(x + 1.75, .55, z, .7, .3, 1.5, HBL);
      for (const s of [-1, 1]) { bx(x + .55, 1.35, z + s * .86, .62, .55, .02, GW); bx(x - .2, 1.35, z + s * .86, .62, .55, .02, GW); }
      bx(x - 3.2, 1.45, z, 3.6, .34, .34, HB); bx(x - 3.2, 1.38, z, 3.62, .14, .36, HBL);
      bx(x - 5, 1.3, z, .7, 1.5, .1, HD); bx(x - 4.7, 1.55, z, .5, .07, 1.5, HD); bx(x - 5.05, 1.8, z + .12, .1, .8, .05, ST);
      bx(x - .3, 2.57, z, .2, .32, .2, ST); bx(x - .3, 2.9, z, 8.6, .05, .3, ST, null, .5); bx(x - .3, 2.9, z, 8.6, .05, .3, ST, null, .5 + PI / 2);
      for (const s of [-1, 1]) { bx(x, 0, z + s * .9, 3.6, .1, .14, ST); for (const t of [-1, 1]) bx(x + t * .85, .1, z + s * .9, .1, .48, .1, ST); } }));
    // the light plane on its grass stand (the PLANE card: white, the blue band, wing tips and tail; a high wing), its nose to the runway's right end
    { const px = -10, pz = 12.4, k = .82, b = (dx, y, dz, w, h, d, c) => bx(px + dx * k, y * k, pz + dz * k, w * k, h * k, d * k, c);
      ar(px, pz, 11, 9.4, LM, .024);
      keep(() => { b(0, .85, 0, 6, 1.25, 1.12, WH); b(-4.1, 1.2, 0, 2.6, .75, .62, WH); b(3.35, .95, 0, .9, 1.02, 1.02, WH); b(3.9, 1.3, 0, .28, .32, .32, HBL); b(4.06, .55, 0, .05, 1.85, .2, ST);
        b(1.3, 1.55, 0, 1.9, .55, 1.14, GLS); b(-.6, 1.2, 0, 7.2, .16, 1.14, HBL); b(.9, 2.1, 0, 1.5, .14, 10.4, WH);
        for (const s of [-1, 1]) { b(.9, 2.1, s * 4.9, 1.52, .15, .62, HBL);
          face([[px + .75 * k, .95 * k, pz + s * .56 * k], [px + 1.05 * k, .95 * k, pz + s * .56 * k], [px + 1.05 * k, 2.1 * k, pz + s * 2.5 * k], [px + .75 * k, 2.1 * k, pz + s * 2.5 * k]], [0, .86, -s * .5], ST); }
        b(-5.1, 1.5, 0, 1.3, 1.6, .1, WH); b(-5.15, 2.6, 0, 1.1, .45, .12, HBL); b(-5.1, 1.5, 0, 1.1, .07, 3.4, WH);
        for (const s of [-1, 1]) { b(.2, 0, s * 1.25, .55, .55, .22, TY); b(.2, .45, s * .9, .12, .5, .7, ST); b(.2, .2, s * 1.25, .56, .2, .5, HBL); }
        b(3.1, 0, 0, .45, .45, .18, TY); b(3.1, .4, 0, .1, .55, .1, ST); }); }
    // the people (simple figures): by the hangar, the terminal, the tower, the plane, the fuel truck, the car park
    for (const [x, z, c] of [[-23.6, -10.2, SHIRT[5]], [-12.4, -9.8, SHIRT[1]], [-8.2, -9.4, null], [-2.6, -10.6, SHIRT[3]], [3.6, -10.2, SHIRT[5]], [-6.4, 10.4, SHIRT[2]], [-7.2, 14.8, null], [18.4, -10.8, null], [21.6, 9.4, SHIRT[0]]]) man(x, z, c);
    // the trees at the near left: dark round crowns, slim cypresses; a few behind the hangar and by the car park
    for (const [x, z, yc, r] of [[-33, 8.4, 3, 1.9], [-30.4, 11.6, 3.2, 2.1], [-26.4, 13.6, 2.9, 1.9], [-22.4, 15.2, 2.8, 1.8], [-34, -14.4, 3, 1.8], [25.2, -14.6, 2.9, 1.7]]) {
      bx(x, 0, z, .3, yc - r * .6, .3, TRK); lathe(x, yc - r, z, [[.3 * r, 0], [.85 * r, .3 * r], [r, .95 * r], [.82 * r, 1.55 * r], [.4 * r, 1.9 * r], [0, 2 * r]], 8, TR2); }
    for (const [x, z, h] of [[-34.4, 5, 6.4], [-32.4, 14.4, 5.6], [-28.2, 10.2, 6], [-24.6, 12.4, 5.2], [-34.2, -10.6, 6.2], [27.2, -12.6, 5.6]]) { bx(x, 0, z, .24, .6, .24, TRK); lathe(x, .5, z, [[.35, 0], [.62, .8], [.6, h * .55], [.3, h * .85], [0, h]], 7, TD); }
  }

  /* POLICE in the close view as its plan's picture (docs/kariera-atlas/elementi/police.webp): the station of three storeys, white with its rows
     of dark windows, the thick blue band round its roof, the blue frame of the entrance with its dark glass and the canopy, the solar panels,
     the stair house and the units on the roof; the low annex with its blue fascia, the carport (a car inside), the skylights, the side door;
     the hatched bays in front, the white cars with the blue stripe and the light bar (no sign, no word), the officer; the car park with its
     bays, the crossing, the arrows, the gatehouse with its striped barriers; the lawns, the two plain flags, the blank board, the bushes by the
     low white wall, the dark fence, the lattice mast with its aerials and dish behind the annex, the round trees; the slab thin (th), light B */
  function policeNear(K) {
    const { bx, ar, face, cy, lathe, man, keep, rot, glow } = K, { fl, seg, wb, lp, car, tube } = nearKit(K);
    const LN = [.42, .62, .3], LS = [.47, .67, .34], RIM = [.4, .585, .33], AS = [.36, .37, .4], KB = [.74, .75, .77], PV2 = [.82, .83, .84], WW = [.93, .94, .94],
      RF = [.78, .79, .81], BL = [.16, .38, .8], BL2 = [.3, .52, .92], GW = [.12, .15, .2], GL2 = [.62, .7, .78], PVc = [.2, .25, .37], DK = [.15, .17, .2], WIN = [1, .84, .6],
      SK = [.62, .76, .9], ST = [.66, .68, .72], IN = [.42, .44, .48], DR = [.56, .58, .62], TD = [.16, .3, .17], TD2 = [.22, .4, .2], TRK = [.32, .25, .2], RD = [.86, .26, .22];
    const { rt } = parkKit(K, TD, TRK), NU = [0, .48, .88], NE = [.88, .48, 0];
    // a hatched box on the ground (the bays by the annex): its outline, its diagonal bars
    const hatch = (cx, cz, w, d) => { for (const s of [-1, 1]) { ar(cx, cz + s * d / 2, w + .3, .3, WH, .05); ar(cx + s * w / 2, cz, .3, d, WH, .05); }
      for (let t = -w / 2 - d / 2 + .8; t < w / 2 + d / 2 - .4; t += 1.05) { const s0 = Math.max(-d / 2, -w / 2 - t), s1 = Math.min(d / 2, w / 2 - t); if (s1 - s0 > .4) seg(cx + t + s0, cz + s0, cx + t + s1, cz + s1, .3, WH, .05); } };
    // a police car (white, the blue stripe, the light bar; no sign, no word); van: the van
    const pol = (x, z, ry, vn) => { if (vn) K.van(x, z, ry, WW, 5.4); else car(x, z, ry, WW, 'kombi');
      keep(() => rot(x, z, ry, () => { const l = vn ? 5.4 : 3.9; for (const s of [-1, 1]) bx(x, vn ? 1 : .55, z + s * (vn ? 1.01 : .84), l * .8, .24, .04, BL); bx(x - (vn ? 1 : .2), vn ? 2.25 : 1.6, z, .4, .2, 1.1, BL2); })); };
    // a dark fence: its posts, its two rails
    const fn = (x1, z1, x2, z2) => { const l = Math.hypot(x2 - x1, z2 - z1), a = Math.atan2(z2 - z1, x2 - x1), n = Math.round(l / 2.6);
      for (const y of [.25, 1.25]) bx((x1 + x2) / 2, y, (z1 + z2) / 2, l, .06, .06, DK, null, a);
      for (let i = 0; i <= n; i++) bx(x1 + (x2 - x1) * i / n, 0, z1 + (z2 - z1) * i / n, .08, 1.5, .08, DK); };
    // the ground: the lawn, its light edge (the slab's side shows below it), the lighter stripes of the lawn in front
    ar(0, 0, 50.8, 44.8, LN, .02);
    face([[-25.4, -.16, 22.42], [25.42, -.16, 22.42], [25.42, 0, 22.42], [-25.4, 0, 22.42]], [0, 1, 0], RIM);
    face([[25.42, -.16, 22.42], [25.42, -.16, -22.4], [25.42, 0, -22.4], [25.42, 0, 22.42]], [0, 1, 0], RIM);
    for (let i = 0; i < 5; i++) ar(4.6 + i * 4.2, 17.2, 2.1, 9.4, LS, .025);
    // the car park: the asphalt and its light kerb, the drive to the gate, the strip behind the annex, the walk in front of the station
    ar(1.5, 4.5, 45.6, 15.6, KB, .03); ar(1.5, 4.5, 45, 15, AS, .035); ar(-4.5, 17.4, 9.6, 10.6, KB, .03); ar(-4.5, 17.4, 9, 10.4, AS, .036);
    ar(23.2, -11, 3, 16, AS, .034); ar(-7.5, -1.2, 22.4, 2.6, PV2, .04); seg(-21, 13, -11.5, 18, 1.5, PV2, .03);
    // the marks: the bays by the station and by the lawn, the crossing, the arrows, the hatched bays by the annex
    for (let i = 0; i < 7; i++) ar(-16.6 + i * 2.7, 2.4, .14, 4.4, WH, .05);
    for (let i = 0; i < 7; i++) ar(4 + i * 2.9, 9.8, .14, 4.4, WH, .05); ar(12.7, 12, 17.4, .14, WH, .05);
    K.stripes(-9.4, 10.2, 5.4, 2.6, 6, WH, true);
    for (const [x, z, s] of [[-2.2, 15.6, -1], [-6.8, 15, 1]]) { seg(x, z - s * 1.2, x, z + s * .4, .4, WH, .05); fl([[x - .6, z + s * .4], [x + .6, z + s * .4], [x, z + s * 1.3]], WH, .05); }
    hatch(6.6, -3.1, 4.8, 4); hatch(12.2, -3.1, 4.8, 4); hatch(17.8, -3.1, 4.8, 4);
    // the station: white, the rows of dark windows (the ground floor's lighter), the blue band round the roof, the roof
    const BX = -7.5, BZ = -7.5, BW = 21, BD = 11, BH = 9.6, f0 = BZ + BD / 2 + .02, xa = BX - BW / 2, xb = BX + BW / 2;
    wb(BX, 0, BZ, BW, BH, BD, WW); wb(BX, BH, BZ, BW + .5, 1.5, BD + .5, BL, RF); wb(BX, BH + 1.5, BZ, BW + .5, .14, BD + .5, BL2, RF);
    for (const y0 of [.9, 4, 7]) for (const x of [-16.6, -14.2, -4.8, -2.3, .2, 2.4]) face([[x - .75, y0, f0], [x + .75, y0, f0], [x + .75, y0 + (y0 < 1 ? 1.9 : 1.6), f0], [x - .75, y0 + (y0 < 1 ? 1.9 : 1.6), f0]], NU, y0 < 1 ? GL2 : GW);
    for (const y0 of [4, 7]) for (const z of [-11.4, -8.6]) face([[xb + .02, y0, z + .7], [xb + .02, y0, z - .7], [xb + .02, y0 + 1.6, z - .7], [xb + .02, y0 + 1.6, z + .7]], NE, GW);
    for (const y0 of [.9, 4, 7]) face([[xb + .02, y0, -3], [xb + .02, y0, -4.4], [xb + .02, y0 + 1.6, -4.4], [xb + .02, y0 + 1.6, -3]], NE, GW);
    // the entrance: the blue frame standing out, its dark glass (two bars), the lit doors, the dark canopy, the step
    wb(-9.6, 0, -1.4, 5, 11.3, 1.4, BL, BL);
    { const z = -.68; face([[-11.5, 3.5, z], [-7.7, 3.5, z], [-7.7, 10.6, z], [-11.5, 10.6, z]], NU, GW);
      for (const y of [6, 8.3]) face([[-11.5, y, z + .01], [-7.7, y, z + .01], [-7.7, y + .12, z + .01], [-11.5, y + .12, z + .01]], NU, BL2);
      glow(() => face([[-10.9, .15, z], [-8.3, .15, z], [-8.3, 2.7, z], [-10.9, 2.7, z]], NU, WIN)); face([[-9.65, .15, z + .01], [-9.55, .15, z + .01], [-9.55, 2.7, z + .01], [-9.65, 2.7, z + .01]], NU, DK); }
    bx(-9.6, 2.9, .1, 6.8, .35, 2.4, DK); bx(-9.6, 0, .2, 4.4, .16, 1.4, KB);
    // the roof: the solar panels (tilted, in three rows), the stair house with its door, the units
    for (let r = 0; r < 3; r++) for (let i = 0; i < 5; i++) { const x = -17 + i * 2.55, z = -3.6 - r * 2.5, y = BH + 1.66;
      face([[x, y + .15, z], [x + 2.35, y + .15, z], [x + 2.35, y + .95, z - 1.85], [x, y + .95, z - 1.85]], [0, .92, .4], PVc); }
    wb(-12.4, BH + 1.5, -11.2, 3.2, 2.6, 2.6, WW, RF); face([[-12.9, BH + 1.6, -9.88], [-12, BH + 1.6, -9.88], [-12, BH + 3.4, -9.88], [-12.9, BH + 3.4, -9.88]], NU, GW);
    for (const [x, z] of [[-9.6, -11.6], [-1.6, -9.6], [.8, -9.6]]) { bx(x, BH + 1.5, z, 1.5, .8, 1.2, KB); cy(x, BH + 2.3, z, .4, .05, DK, 8); }
    // the annex: the closed rooms (white), the carport's dark back and floor, its posts, the car inside; the roof, the blue fascia, the skylights
    wb(18.4, 0, -11.75, 6.2, 3.6, 12.5, WW); wb(9.2, 0, -14, 12.4, 3.6, 8, WW);
    face([[3, 0, -9.97], [15.3, 0, -9.97], [15.3, 3.6, -9.97], [3, 3.6, -9.97]], NU, IN); ar(9.2, -7.7, 12.4, 4.6, IN, .045);
    for (const x of [3.3, 7.3, 11.3]) bx(x, 0, -5.8, .32, 3.6, .32, DK);
    pol(9.3, -7.6, PI / 2 + .05);
    wb(12.25, 3.6, -11.75, 19, 1, 13, WW, RF); bx(12.25, 3.5, -5.15, 19.1, 1, .3, BL);
    face([[21.77, 3.5, -5.3], [21.77, 3.5, -8.4], [21.77, 4.5, -8.4], [21.77, 4.5, -5.3]], NE, BL);
    for (const [x, z] of [[7.4, -12.6], [12.2, -12.4], [17, -12.2]]) wb(x, 4.6, z, 3, .35, 2.1, WW, SK);
    bx(8.4, 4.6, -16.6, 1.6, .8, 1.2, KB);
    face([[16.2, 0, -5.48], [20.4, 0, -5.48], [20.4, 3, -5.48], [16.2, 3, -5.48]], NU, DR); for (let y = .5; y < 3; y += .5) face([[16.2, y, -5.47], [20.4, y, -5.47], [20.4, y + .06, -5.47], [16.2, y + .06, -5.47]], NU, IN);
    { const x = 21.52; face([[x, 0, -8.4], [x, 0, -9.7], [x, 2.4, -9.7], [x, 2.4, -8.4]], NE, BL); bx(21.95, 2.6, -9.05, .9, .14, 1.9, DK);
      for (const z of [-16, -13.4, -6.8]) face([[x, 1.2, z + .7], [x, 1.2, z - .7], [x, 2.6, z - .7], [x, 2.6, z + .7]], NE, GW); }
    keep(() => { for (const x of [5.3, 13.3]) bx(x, 2.9, -5.65, .4, .3, .2, WW); bx(21.7, 2.9, -6, .2, .3, .4, WW); });
    // the cars (light; the police ones with the stripe and the light bar), the officer, the people
    pol(11, .8, -.15); pol(15.4, 8.9, -.05, true);
    car(8.6, 10, -.1, [.84, .85, .87], 'kombi'); car(-6.4, 20.4, -PI / 2 + .25, WW, 'kombi'); car(-15.4, 4.8, -.1, WW, 'suv'); car(-4.2, 3.4, -.1, [.86, .8, .66], 'kombi');
    man(14, -1.8, BL); man(-6.8, -.1, SHIRT[3]); man(-12.6, .6, SHIRT[1]);
    // the gatehouse: white, the dark roof over it, its windows; the striped barriers (blue and white)
    ar(-4.5, 18, 2.6, 5, KB, .05);
    wb(-4.5, 0, 18, 2.2, 2.5, 2.2, WW, DK); bx(-4.5, 2.5, 18, 2.9, .3, 2.9, DK);
    face([[-5.3, 1.1, 19.12], [-3.7, 1.1, 19.12], [-3.7, 2.1, 19.12], [-5.3, 2.1, 19.12]], NU, GW); face([[-3.38, 1.1, 18.8], [-3.38, 1.1, 17.2], [-3.38, 2.1, 17.2], [-3.38, 2.1, 18.8]], NE, GW);
    for (const [x0, z, s] of [[-5.9, 20, -1], [-3.1, 16, 1]]) { bx(x0, 0, z, .3, 1.1, .3, WW); for (let i = 0; i < 6; i++) bx(x0 + s * (.4 + i * .5), .95, z, .5, .14, .12, i % 2 ? WW : BL); }
    // the low white wall in front (the gate's pillars), the bushes by it, the blank board, the two plain flags; the dark fence on the sides
    wb(-17.3, 0, 22, 16.2, .8, .4, WW, WW, 0, .6); wb(12.6, 0, 22, 24.8, .8, .4, WW, WW, 0, .6);
    for (const x of [-9.4, .2]) bx(x, 0, 22, .7, 1.4, .7, WW);
    for (let x = 2.2; x < 24.5; x += 2.2) lathe(x, 0, 21, [[.6, 0], [.75, .35], [.5, .8], [0, .95]], 6, TD2);
    for (let x = -23.6; x < -10; x += 2.2) lathe(x, 0, 21, [[.6, 0], [.75, .35], [.5, .8], [0, .95]], 6, TD2);
    for (const x of [3.2, 5]) bx(x, 0, 19.2, .12, 1.5, .12, ST); bx(4.1, .8, 19.2, 2.4, 1.1, .1, BL);
    for (const [x, z, c] of [[-21.4, 12, BL], [-20.2, 10.8, WW]]) { bx(x, 0, z, .14, 7.2, .14, ST); keep(() => bx(x + .7, 5.9, z, 1.3, 1.1, .05, c)); }
    fn(-25, 21.6, -25, -12); fn(25, 21.6, 25, -22); fn(25, -22, 13, -22); fn(-25, -12, -18.6, -12);
    // the lamps
    lp(-19.6, 6.4, 6); lp(-7.4, 13.6, 5.4); lp(21.2, -1, 5.4); lp(-1.2, 7.2, 5.4);
    // the lattice mast behind the annex: the four legs, the bracing, the platforms, the aerials (white), the dish, the light on its top
    { const MX = 21, MZ = -19.8, H = 22, hw = (y) => 2.1 - 1.2 * y / H, C = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      for (const [a, b] of C) tube([MX + a * hw(0), 0, MZ + b * hw(0)], [MX + a * hw(H), H, MZ + b * hw(H)], .16, ST, 4);
      for (let k = 0; k < 4; k++) { const y0 = k * 5.5, y1 = y0 + 5.5;
        for (let i = 0; i < 4; i++) { const [a, b] = C[i], [c, d] = C[(i + 1) % 4];
          tube([MX + a * hw(y0), y0, MZ + b * hw(y0)], [MX + c * hw(y1), y1, MZ + d * hw(y1)], .07, ST, 4); tube([MX + c * hw(y0), y0, MZ + d * hw(y0)], [MX + a * hw(y1), y1, MZ + b * hw(y1)], .07, ST, 4);
          tube([MX + a * hw(y1), y1, MZ + b * hw(y1)], [MX + c * hw(y1), y1, MZ + d * hw(y1)], .06, ST, 4); } }
      bx(MX, 15.4, MZ, 2.6, .12, 2.6, ST); bx(MX, H, MZ, 2, .14, 2, ST);
      keep(() => { for (let i = 0; i < 8; i++) { const a = i / 8 * PI * 2; bx(MX + Math.cos(a) * 1.15, H + .3, MZ + Math.sin(a) * 1.15, .45, 2, .22, WW, null, -a); }
        tube([MX - 1, 16.6, MZ + 1.1], [MX - 1.25, 16.6, MZ + 1.4], [.8, .8], WW, 10); tube([MX + 1.2, 18.6, MZ + .9], [MX + 1.4, 18.6, MZ + 1.1], [.4, .4], WW, 8); });
      bx(MX, H, MZ, .12, 4.4, .12, ST); keep(() => bx(MX, H + 4.4, MZ, .25, .3, .25, RD)); }
    // the trees: the dark round ones on the left lawn, in front, behind the annex
    for (const [x, z, s] of [[-22.4, 16.6, 1.25], [20.6, 17.6, .95], [6.6, -20.4, 1.1], [10.6, -21, 1.05], [-21.6, -17, 1]]) rt(x, z, 2.3 * s + 1.2, 1.6 * s, x > 0 && z < 0 ? TD2 : TD);
  }

  /* DEALER in the close view as its plan's picture (docs/kariera-atlas/elementi/dealer.webp, seen from the front): the long showroom of glass with
     its white mullions and transom, the teal band under the flat roof, the round skylights and the units on the roof, the teal portal over the
     doors with the blank light panel; inside the light floor, the back wall with its teal panels, the three turntables with their cars, the cars
     at the back, the people; in front the paving with its joints, the benches, the five cars on their dark plinths, the people, the three tall
     poles with their blank boards, the hedges, the grey annex on the right, the trees behind; the slab thin (th), light B */
  function dealerNear(K) {
    const { bx, ar, face, cy, disc, ring, man, keep, glow } = K, { wb, car } = nearKit(K);
    const LN = [.42, .62, .3], RIM = [.4, .585, .33], PZ = [.84, .85, .86], PJ = [.74, .75, .77], FL = [.9, .91, .92], WW = [.94, .95, .95], RF = [.72, .73, .75],
      TE = [.2, .68, .56], TE2 = [.36, .76, .64], WR = [.8, .82, .84], GA = [.52, .55, .6], GW = [.16, .2, .26], PL = [.18, .19, .22], KB = [.74, .75, .77], LTP = [.88, .95, .92],
      HG = [.16, .3, .17], TD = [.16, .3, .17], TD2 = [.22, .4, .2], TRK = [.32, .25, .2], WOOD2 = [.56, .4, .26], DK = [.15, .17, .2];
    const { rt } = parkKit(K, TD, TRK);
    // the ground: the lawn, its light edge in front, the paving of the forecourt with its joints
    ar(0, 0, 40.8, 30.8, LN, .02);
    face([[-20.4, -.16, 15.42], [20.42, -.16, 15.42], [20.42, 0, 15.42], [-20.4, 0, 15.42]], [0, 1, 0], RIM);
    ar(0, 3.6, 40, 13.6, PZ, .03); for (let x = -19; x < 20; x += 2.4) ar(x, 3.6, .07, 13.6, PJ, .035); for (let z = -2; z < 10.4; z += 2.4) ar(0, z, 40, .07, PJ, .035);
    ar(-19.4, -7.4, 1.2, 9, PZ, .03);
    // the showroom: the floor, the back wall (its teal panels), the ends; the turntables and their cars; the cars at the back; the people inside
    const X0 = -17.8, X1 = 17.2, Z1 = -3, Z0 = -11, H = 7.4;
    wb((X0 + X1) / 2, 0, (Z0 + Z1) / 2, X1 - X0, .3, Z1 - Z0, WR, FL, 0, .6);
    glow(() => { ar((X0 + X1) / 2, (Z0 + Z1) / 2, X1 - X0, Z1 - Z0, FL, .31); face([[X1, 0, Z0], [X0, 0, Z0], [X0, H, Z0], [X1, H, Z0]].reverse(), [0, .2, .98], WR);
      for (let i = 0; i < 8; i++) { const a = X0 + 1 + i * 4.3; face([[a, 2.6, Z0 + .03], [a + 3.6, 2.6, Z0 + .03], [a + 3.6, 5.6, Z0 + .03], [a, 5.6, Z0 + .03]], [0, .2, .98], i % 3 === 1 ? TE2 : [.62, .78, .74]); } });
    face([[X0, 0, Z1], [X0, 0, Z0], [X0, H, Z0], [X0, H, Z1]].reverse(), [1, 0, 0], GA); face([[X1, 0, Z0], [X1, 0, Z1], [X1, H, Z1], [X1, H, Z0]].reverse(), [-1, 0, 0], GA);
    glow(() => { for (const [x, c, t] of [[-12.6, WW, 'kombi'], [-3.8, TE2, 'open'], [4.8, [.84, .86, .88], 'kombi']]) { cy(x, .3, -6.6, 2.3, .12, WW, 20); ring(x, .43, -6.6, 2, 2.3, 20, () => [.86, .88, .9]); car(x, -6.6, .12, c, t); }
      for (const [x, c] of [[-13, [.86, .87, .88]], [-6.6, [.62, .74, .7]], [.2, [.86, .87, .88]], [7.4, [.66, .78, .72]]]) car(x, -9.4, -.1, c, 'kombi'); });
    man(-.6, -4.6, SHIRT[3]); man(-9.2, -4.2, SHIRT[1]);
    // the glass front: the grey sill, the white mullions and the transoms (the glass itself clear: the inside shows, as the picture's)
    bx((X0 + 9.2) / 2, 0, Z1, 9.2 - X0, .32, .2, GA);
    for (let x = X0; x < 9.3; x += 2.9) bx(x, 0, Z1, .16, H, .16, WW);
    for (const y of [2.8, 5.4]) bx((X0 + 9.2) / 2, y, Z1, 9.2 - X0, .12, .12, WW);
    for (const x of [16.9]) bx(x, 0, Z1, .16, H, .16, WW);
    // the doors under the portal: the glass round them, the dark frame, the light panel (blank) above them
    face([[9.6, .3, Z1], [16.4, .3, Z1], [16.4, H, Z1], [9.6, H, Z1]], [0, .3, .95], [.66, .78, .8]);
    face([[11.6, .3, Z1 + .02], [14.4, .3, Z1 + .02], [14.4, 3.2, Z1 + .02], [11.6, 3.2, Z1 + .02]], [0, .3, .95], DK);
    face([[11.8, .32, Z1 + .03], [12.95, .32, Z1 + .03], [12.95, 3, Z1 + .03], [11.8, 3, Z1 + .03]], [0, .3, .95], [.5, .6, .66]); face([[13.05, .32, Z1 + .03], [14.2, .32, Z1 + .03], [14.2, 3, Z1 + .03], [13.05, 3, Z1 + .03]], [0, .3, .95], [.5, .6, .66]);
    glow(() => face([[11.4, 3.6, Z1 + .02], [14.6, 3.6, Z1 + .02], [14.6, 4.4, Z1 + .02], [11.4, 4.4, Z1 + .02]], [0, .3, .95], LTP));
    // the roof: the slab, the teal band in front, the round skylights (their dark glass), the units at its back
    wb((X0 + X1) / 2, H, (Z0 + Z1) / 2, X1 - X0 + .3, .5, Z1 - Z0 + .3, GA, RF, 0, .6); bx((X0 + X1) / 2, H - 1.1, Z1 + .1, X1 - X0 + .3, 1.2, .25, TE);
    for (const x of [-12.6, -3.8, 4.8]) { cy(x, H + .5, -7.6, 1.45, .4, WW, 16); disc(x, H + .91, -7.6, 1.05, GW, 16); }
    for (const x of [-9.4, 0, 9.4]) { bx(x, H + .5, -10.2, 2.4, .9, 1.2, KB); cy(x, H + 1.4, -10.2, .45, .05, [.5, .52, .56], 8); }
    // the portal: the two teal legs, the bar over the roof
    for (const x of [9.6, 16.4]) bx(x, 0, Z1 + .6, 1, 9.6, 1, TE);
    bx(13, 8.4, Z1 + .6, 7.8, 1.3, 1, TE);
    // the grey annex on the right, its small canopy, a bush
    wb(19.3, 0, -7.6, 3.6, 6.4, 8, GA, RF, 0, .6); bx(19.6, 3, -3.2, 2.4, .16, 1.4, KB); K.lathe(18.4, 0, -2.2, [[.6, 0], [.75, .4], [.5, .9], [0, 1.05]], 6, TD2);
    // the forecourt: the benches, the five cars on their dark plinths, the people
    for (const x of [-11.6, -2.8]) { bx(x, .42, -.8, 2.2, .1, .6, WOOD2); bx(x, .52, -1.08, 2.2, .45, .08, WOOD2); for (const s of [-1, 1]) bx(x + s * .9, 0, -.8, .1, .42, .5, DK); }
    for (const [x, c, t] of [[-14.8, WW, 'suv'], [-8.4, [.9, .9, .91], 'kombi'], [-2.2, TE2, 'kombi'], [4.4, [.78, .8, .82], 'kombi'], [10.8, [.92, .88, .76], 'open']]) {
      bx(x, 0, 5.2, 5.4, .22, 2.8, PL, null, .2); car(x, 5.2, .2, c, t); }
    man(.4, 6.6, SHIRT[3]); man(1.2, 6.2, [.3, .62, .5]);
    // the three tall poles with their blank boards, the hedges, the trees behind
    for (const [x, c] of [[-10.4, WW], [-1.4, TE], [7.4, WW]]) { bx(x, 0, 11, .12, 10.6, .12, [.6, .62, .66]); keep(() => bx(x + 1.2, 8.8, 11, 2.3, 1.5, .08, c)); }
    for (const [a, b] of [[-20.2, -5.6], [-2.6, 12.2], [15.2, 20.2]]) wb((a + b) / 2, 0, 11.4, b - a, 1, 1, HG, HG, 0, .6);
    for (const [x, z, s, c] of [[-18.4, -14, 2.3, TD], [-1.4, -14.6, 2.1, TD2], [17.4, -14.2, 1.3, TD]]) rt(x, z, 2.3 * s + 1.2, 1.6 * s, c);
  }
  /* SCHOOL in the close view as its plan's picture (docs/kariera-atlas/elementi/school.webp): the driving school's low white building with its
     purple hip roof, the solar panels and the purple canopy over the doors, the lattice tower with its cabin under a purple roof, the training
     ground of asphalt with its lanes and dashed lines, the ramp, the cone pad of light paving, the car park with the van and the cars, the
     round skid pad on the lawn (its purple and white kerb, the dashed circle, the wet patches, the cones, the training car), the shelter, the
     blank board, the lamps, the crossing, the benches, the light fence round it, the dark trees behind; the slab thin (th), light B */
  function schoolNear(K) {
    const { bx, ar, face, cy, disc, ring, lathe, man, keep, rot, hp } = K, { fl, seg, wb, lp, car, tube } = nearKit(K);
    const LN = [.42, .62, .3], RIM = [.4, .585, .33], AS = [.36, .37, .4], AS2 = [.3, .31, .34], KB = [.74, .75, .77], PV = [.82, .83, .84], WW = [.93, .94, .94],
      PU = [.4, .29, .86], PU2 = [.5, .4, .92], GW = [.14, .17, .22], PVc = [.18, .22, .4], DK = [.15, .17, .2], ST = [.7, .72, .75], OR = [.95, .5, .18],
      TD = [.16, .3, .17], TD2 = [.22, .4, .2], TRK = [.32, .25, .2], WOOD2 = [.56, .4, .26], NU = [0, .48, .88];
    const { rt } = parkKit(K, TD, TRK);
    const dash = (x1, z1, x2, z2, y) => { const l = Math.hypot(x2 - x1, z2 - z1), n = Math.floor(l / 2.6);
      for (let i = 0; i < n; i++) { const a = (i + .2) / n, b = (i + .7) / n; seg(x1 + (x2 - x1) * a, z1 + (z2 - z1) * a, x1 + (x2 - x1) * b, z1 + (z2 - z1) * b, .18, WH, y || .05); } };
    const cone = (x, z) => keep(() => { bx(x, 0, z, .42, .05, .42, OR); lathe(x, .05, z, [[.17, 0], [.03, .62]], 6, OR); });
    // the light fence: its posts, its rails, the mesh between them
    const fn = (x1, z1, x2, z2) => { const l = Math.hypot(x2 - x1, z2 - z1), a = Math.atan2(z2 - z1, x2 - x1), n = Math.round(l / 2.5);
      for (const y of [.15, .85, 1.5]) bx((x1 + x2) / 2, y, (z1 + z2) / 2, l, .06, .06, ST, null, a);
      for (let i = 0; i <= n; i++) bx(x1 + (x2 - x1) * i / n, 0, z1 + (z2 - z1) * i / n, .1, 1.6, .1, ST);
      for (let i = 0; i < n * 4; i++) { const t = (i + .5) / (n * 4); bx(x1 + (x2 - x1) * t, .15, z1 + (z2 - z1) * t, .03, 1.35, .03, ST); } };
    // the ground: the lawn, its light edge, the training ground's asphalt, the road in front of the building, the car park, the walks
    ar(0, 0, 52.8, 48.8, LN, .02);
    face([[-26.4, -.16, 24.42], [26.42, -.16, 24.42], [26.42, 0, 24.42], [-26.4, 0, 24.42]], [0, 1, 0], RIM);
    face([[26.42, -.16, 24.42], [26.42, -.16, -24.4], [26.42, 0, -24.4], [26.42, 0, 24.42]], [0, 1, 0], RIM);
    ar(-12.5, -.5, 26, 42, AS, .03); ar(-12.5, -18.6, 26, 4.6, AS, .03);
    fl([[-1, 13], [3, 4], [3, -1.2], [-1, -1.2]], AS, .031);
    ar(12, -5.6, 26, 4.8, AS, .032); ar(21.6, -9, 7.6, 7, AS, .033);
    ar(9.5, -2.6, 22, 1.4, PV, .04); ar(9, -10.2, 20, 2, PV, .04); ar(-3.2, -2.2, 2.2, 3.6, PV, .04);
    // the lanes: the white edges, the dashed lines, the crossing, the bays of the car park (behind and by the building)
    for (const z of [-20.4, 20.2]) seg(-24.6, z, -.4, z, .16, WH, .05);
    seg(-24.6, -20.4, -24.6, 20.2, .16, WH, .05); dash(-24, -1.2, 2, -1.2); dash(-4, -19.6, -4, 19.4); dash(1, -5.6, 24, -5.6, .051);
    K.stripes(6.6, -5.6, 2.8, 4.6, 6, WH, false);
    for (let i = 0; i < 8; i++) ar(-23 + i * 2.7, -17.6, .14, 4.4, WH, .05); seg(-24.4, -15.4, -3.6, -15.4, .14, WH, .05);
    for (let i = 0; i < 4; i++) ar(19.2 + i * 2.6, -9.2, .14, 4.2, WH, .05);
    // the ramp: up, the flat top, down (light concrete), its yellow-edged ends
    { const x0 = -21.6, x1 = -9.6, z0 = 5.2, z1 = 10.4, h = 1.3, a = x0 + 3.4, b = x1 - 3.4;
      face([[x0, .05, z1], [a, h, z1], [a, h, z0], [x0, .05, z0]], [-.36, .93, 0], PV); face([[a, h, z1], [b, h, z1], [b, h, z0], [a, h, z0]], [0, 1, 0], KB);
      face([[b, h, z1], [x1, .05, z1], [x1, .05, z0], [b, h, z0]], [.36, .93, 0], PV);
      face([[x0, .05, z1], [x1, .05, z1], [b, h, z1], [a, h, z1]], [0, .3, .95], [.7, .71, .73]); face([[x1, .05, z0], [x0, .05, z0], [a, h, z0], [b, h, z0]], [0, .3, -.95], [.7, .71, .73]);
      for (const z of [z0 + .3, z1 - .3]) { seg(x0 + .2, z, x1 - .2, z, .2, WH, .06); } }
    // the cone pad: light paving, the cones in rows, the car among them; the blank board by it
    ar(-16.6, 17.4, 15.4, 8.6, PV, .045);
    for (let i = 0; i < 5; i++) for (let j = 0; j < 2; j++) cone(-22.6 + i * 3, 14.8 + j * 4.6 + (i % 2) * 1.2);
    car(-12.8, 17, -.5, [.86, .88, .92], 'kombi');
    bx(-12.6, 0, 22.6, .5, 3.4, .5, WW); keep(() => { bx(-12.6, 1.4, 22.6, .7, 2.2, 1.6, WW); bx(-12.6, 3.4, 22.6, .74, .3, 1.64, PU); });
    // the skid pad: the asphalt disc, its purple and white kerb, the dashed circle, the wet patches, the cones, the training car
    { const X = 13.2, Z = 10.6; disc(X, .05, Z, 9.4, AS, 40); ring(X, .09, Z, 9.4, 10.4, 48, (i) => i % 2 ? PU : WW);
      for (let i = 0; i < 28; i++) { const a = i / 28 * PI * 2, b = a + PI / 28 * 1.1; seg(X + Math.cos(a) * 7, Z + Math.sin(a) * 7, X + Math.cos(b) * 7, Z + Math.sin(b) * 7, .2, WH, .07); }
      for (const [dx, dz, r] of [[-2.6, -2.6, 2], [1.6, -.4, 2.6], [-3.6, 1.6, 1.3]]) disc(X + dx, .06, Z + dz, r, AS2, 16);
      for (let i = 0; i < 12; i++) { const a = i / 12 * PI * 2; cone(X + Math.cos(a) * (i % 2 ? 4.4 : 5.4), Z + Math.sin(a) * (i % 2 ? 4.4 : 5.4)); }
      car(X - 3.6, Z + 5.4, -.3, WW, 'kombi'); keep(() => rot(X - 3.6, Z + 5.4, -.3, () => { for (const s of [-1, 1]) bx(X - 3.6, .5, Z + 5.4 + s * .84, 3.1, .2, .04, PU); })); }
    // the building: the light plinth, the white walls, the rows of windows, the canopy over the doors, the purple hip roof, the panels
    { const X = 9, Z = -17, W = 20, D = 10, H = 4.2, f = Z + D / 2 + .02, e = X + W / 2 + .02;
      wb(X, 0, Z, W + .6, .35, D + .6, KB, KB, 0, .6); wb(X, .35, Z, W, H - .35, D, WW);
      for (const x of [0, 2.2, 4.4, 9.6, 11.8, 14, 16.2, 18.4]) face([[x - .8, 1.2, f], [x + .8, 1.2, f], [x + .8, 3.1, f], [x - .8, 3.1, f]], NU, GW);
      for (const z of [-20, -17.4, -14.6]) face([[e, 1.2, z + .8], [e, 1.2, z - .8], [e, 3.1, z - .8], [e, 3.1, z + .8]], [.88, .48, 0], GW);
      face([[5.6, .35, f], [8, .35, f], [8, 2.8, f], [5.6, 2.8, f]], NU, [.4, .5, .58]); face([[6.75, .35, f + .01], [6.85, .35, f + .01], [6.85, 2.8, f + .01], [6.75, 2.8, f + .01]], NU, DK);
      wb(6.8, 3, f + 1.1, 4.4, .3, 2.4, PU, PU2, 0, .6); for (const s of [-1, 1]) bx(6.8 + s * 2, 0, f + 2.1, .14, 3, .14, WW);
      bx(6.8, 0, f + .9, 3.4, .16, 1.6, PV);
      wb(X, H, Z, W + .3, .2, D + .3, WW, WW, 0, .6); hp(X, H + .2, Z, W + 1.6, D + 1.6, 2.4, PU);
      for (let r = 0; r < 2; r++) for (let i = 0; i < 5; i++) { const x = 11.6 + i * 1.6, z0 = -13.2 - r * 1.75, z1 = z0 - 1.6, yy = (z) => H + .26 + (-11.2 - z) / 5.8 * 2.4;
        face([[x, yy(z0), z0], [x + 1.5, yy(z0), z0], [x + 1.5, yy(z1), z1], [x, yy(z1), z1]], [0, .92, .4], PVc); }
      for (const x of [2.6, 11.2]) lathe(x, 0, f + .6, [[.5, 0], [.6, .3], [.4, .7], [0, .8]], 6, TD2); }
    // the lattice tower: the four legs, the bracing, the platform with its railing, the cabin with its windows, the purple pyramid roof
    { const MX = -4.6, MZ = -16.6, H = 10, hw = (y) => 1.5 - .5 * y / H, C = [[-1, -1], [1, -1], [1, 1], [-1, 1]];
      for (const [a, b] of C) tube([MX + a * hw(0), 0, MZ + b * hw(0)], [MX + a * hw(H), H, MZ + b * hw(H)], .14, WW, 4);
      for (let k = 0; k < 4; k++) { const y0 = k * 2.5, y1 = y0 + 2.5;
        for (let i = 0; i < 4; i++) { const [a, b] = C[i], [c, d] = C[(i + 1) % 4];
          tube([MX + a * hw(y0), y0, MZ + b * hw(y0)], [MX + c * hw(y1), y1, MZ + d * hw(y1)], .06, WW, 4); tube([MX + c * hw(y0), y0, MZ + d * hw(y0)], [MX + a * hw(y1), y1, MZ + b * hw(y1)], .06, WW, 4);
          tube([MX + a * hw(y1), y1, MZ + b * hw(y1)], [MX + c * hw(y1), y1, MZ + d * hw(y1)], .05, WW, 4); } }
      bx(MX, H, MZ, 3.6, .2, 3.6, WW); for (const s of [-1, 1]) { bx(MX, H + .9, MZ + s * 1.75, 3.6, .07, .07, WW); bx(MX + s * 1.75, H + .9, MZ, .07, .07, 3.6, WW);
        for (const t of [-1, 0, 1]) { bx(MX + t * 1.75, H, MZ + s * 1.75, .07, .9, .07, WW); bx(MX + s * 1.75, H, MZ + t * 1.75, .07, .9, .07, WW); } }
      wb(MX, H + .2, MZ, 2.6, 2.3, 2.6, WW, WW, 0, .6);
      for (const [nx, nz] of [[0, 1], [1, 0]]) face(nz ? [[MX - 1.1, H + 1, MZ + 1.32], [MX + 1.1, H + 1, MZ + 1.32], [MX + 1.1, H + 2.2, MZ + 1.32], [MX - 1.1, H + 2.2, MZ + 1.32]] : [[MX + 1.32, H + 1, MZ + 1.1], [MX + 1.32, H + 1, MZ - 1.1], [MX + 1.32, H + 2.2, MZ - 1.1], [MX + 1.32, H + 2.2, MZ + 1.1]], [nx * .88, .48, nz * .88], GW);
      hp(MX, H + 2.5, MZ, 3.6, 3.6, 1.5, PU); }
    // the car park: the van, the cars (light); the car by the building
    K.van(-19.4, -18, PI / 2 - .02, WW, 5.4); car(-15.2, -17.6, PI / 2, [.88, .88, .9], 'kombi'); car(-9.8, -17.6, PI / 2, [.86, .8, .66], 'kombi');
    car(22.2, -9.2, PI / 2, [.84, .86, .9], 'kombi');
    // the shelter on the lawn: four posts, the purple roof, the bench; the benches by the walk
    { const X = 1.4, Z = 19.6; for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) bx(X + a * 1.6, 0, Z + b * 1.1, .12, 2.5, .12, WW);
      wb(X, 2.5, Z, 3.8, .25, 2.8, PU, PU2, 0, .6); bx(X, .42, Z - .8, 2.6, .1, .5, WOOD2); bx(X, .52, Z - 1.05, 2.6, .5, .08, WOOD2); }
    for (const x of [4.8, 17.8]) { bx(x, .42, -2.4, 1.8, .1, .5, WOOD2); bx(x, .52, -2.1, 1.8, .45, .08, WOOD2); for (const s of [-1, 1]) bx(x + s * .7, 0, -2.4, .1, .42, .45, DK); }
    // the traffic light by the crossing of the lanes, the lamps
    bx(-1.2, 0, 3.4, .14, 3, .14, DK); bx(-1.2, 2.2, 3.55, .34, .9, .26, DK); keep(() => { for (const [y, c] of [[2.85, RED], [2.55, YEL], [2.25, [.3, .8, .4]]]) bx(-1.2, y, 3.7, .16, .16, .04, c); });
    lp(-1.4, -12.6, 5.6); lp(-1.6, 12.4, 5.6); lp(-25, -3, 5.6); lp(3.2, -8.4, 5.4); lp(14.6, -3.4, 5.4); lp(25.2, -2.6, 5.4);
    // the people: the instructor by the tower, the learners by the building and on the walk
    man(-2.6, -12.4, PU); man(5.6, -9.6, SHIRT[3]); man(9.2, -9.8, SHIRT[1]); man(-14.6, 12.4, SHIRT[4]);
    // the light fence round it (the gap where the lane comes in), the dark trees behind and on the right
    fn(-26, 24, 26, 24); fn(26, 24, 26, -6); fn(-26, 24, -26, -24); fn(-26, -24, -2, -24);
    for (const [x, z, s, c] of [[-24.6, -22.8, 1.15, TD], [-20.4, -23, 1, TD2], [-16.4, -22.6, 1.05, TD], [-1.4, -22.8, .95, TD], [3, -22.6, 1, TD2], [8, -23, .9, TD], [17.6, -22, 1.1, TD], [22.6, -22.6, 1.05, TD2], [23.6, -.4, 1, TD]])
      rt(x, z, 2.3 * s + 1.2, 1.6 * s, c);
  }
  /* TRAIN in the close view as its plan's picture (docs/kariera-atlas/elementi/train.webp): the long strip of track on its thin slab, the
     ballast with its sleepers and rails, the low platform in front with its light edge, the lamps, the ticket machine and the two people, the
     buffer stop with its railing at the end; on the track the train: the teal locomotive with its yellow nose (the lit lamps, the fans on its
     roof), the two light coaches with their dark window bands, the teal stripes and doors, the boxes on their roofs, the light tank wagon, the
     white box wagon, the teal container on its flat wagon; the slab thin (th), light B */
  function trainNear(K) {
    const { bx, ar, face, cy, disc, man, keep, glow } = K, { wb, lp, tube } = nearKit(K);
    const RIM = [.62, .64, .66], BAL = [.42, .42, .44], BAL2 = [.36, .36, .38], SLP = [.3, .29, .3], RL = [.62, .64, .67], PV = [.8, .81, .82], PV2 = [.86, .87, .88],
      WW = [.93, .94, .94], CO = [.84, .85, .87], CR = [.76, .78, .8], TE = [.12, .6, .62], TE2 = [.1, .5, .52], YE = [.86, .78, .22], GW = [.14, .17, .22],
      DK = [.2, .21, .24], BG = [.3, .31, .34], TK = [.86, .87, .88], WIN = [1, .92, .7], ST = [.7, .72, .75];
    const W = 88, D = 10, X0 = -W / 2, X1 = W / 2, TZ = -1.4;   // (TZ: the track's axis)
    // the ground: the light concrete of the slab with its edge, the ballast, the sleepers, the rails; the platform and its edge
    ar(0, 0, W + .8, D + .8, PV, .02);
    face([[X0 - .4, -.16, D / 2 + .42], [X1 + .42, -.16, D / 2 + .42], [X1 + .42, 0, D / 2 + .42], [X0 - .4, 0, D / 2 + .42]], [0, 1, 0], RIM);
    face([[X1 + .42, -.16, D / 2 + .42], [X1 + .42, -.16, -D / 2 - .4], [X1 + .42, 0, -D / 2 - .4], [X1 + .42, 0, D / 2 + .42]], [0, 1, 0], RIM);
    wb(0, 0, -.9, W - .4, .22, 6.6, BAL2, BAL, 0, .6);
    for (let x = X0 + .6; x < X1 - .3; x += .75) bx(x, .22, TZ, .28, .16, 2.6, SLP);
    for (const s of [-1, 1]) { bx(0, .38, TZ + s * .72, W - 1, .2, .08, RL); bx(0, .36, TZ + s * .72, W - 1, .06, .16, BG); }
    ar(0, 3.7, W - .4, 2.5, PV2, .03); ar(0, 2.6, W - .4, .3, WW, .04); ar(0, -4.6, W - .4, .8, [.7, .71, .72], .03);
    // the buffer stop at the end: the frame, the buffers; its light railing
    { const x = X1 - 1.4; for (const s of [-1, 1]) tube([x - 1.8, .3, TZ + s * .72], [x, 1.5, TZ + s * .72], .1, [.86, .3, .24], 4);
      bx(x, .3, TZ, .3, 1.5, 2.8, [.86, .3, .24]); for (const s of [-1, 1]) cy(x - .3, 1.05, TZ + s * .85, .2, .1, DK, 8);
      for (const z of [-4.6, 2.2]) { bx(X1 - .6, 0, z, .07, 1.3, .07, ST); }
      bx(X1 - .6, 1.25, -1.2, .06, .06, 6.8, ST); bx(X1 - .6, .7, -1.2, .06, .06, 6.8, ST);
      for (let z = -4.4; z < 2.2; z += .4) bx(X1 - .6, .55, z, .03, .8, .03, ST); }
    // a wagon's base: its frame, the two bogies (wheels, side frames), the buffers at its ends
    const base = (x0, x1, h) => { const m = (x0 + x1) / 2; bx(m, .95, TZ, x1 - x0 - .4, h || .35, 2.6, DK);
      for (const b of [x0 + 2.6, x1 - 2.6]) { bx(b, .5, TZ, 2.8, .45, 2.4, BG); for (const s of [-1, 1]) for (const d of [-.8, .8]) tube([b + d, .5, TZ + s * .66], [b + d, .5, TZ + s * .86], .45, DK, 8); }
      for (const xe of [x0 + .1, x1 - .1]) for (const s of [-1, 1]) bx(xe, 1, TZ + s * .85, .3, .3, .3, DK); };
    // a coach: the light body, its lighter roof in two steps, the dark window band, the teal stripe and doors, the roof boxes, the gangway
    const coach = (x0, x1) => { const m = (x0 + x1) / 2, l = x1 - x0, H = 3.2, y = 1.3, z = TZ, f = z + 1.46;
      base(x0, x1); keep(() => {
        wb(m, y, z, l - .4, H, 2.9, CO, CR, 0, .5); wb(m, y + H, z, l - .6, .22, 2.5, CR, CR, 0, .6); wb(m, y + H + .22, z, l - 1, .14, 1.8, [.82, .83, .85], [.82, .83, .85], 0, .6);
        for (const s of [-1, 1]) { const zz = z + s * 1.47, o = (p) => s > 0 ? p : p.slice().reverse();
          face(o([[x0 + 2.2, y + 1.5, zz], [x1 - 2.2, y + 1.5, zz], [x1 - 2.2, y + 2.6, zz], [x0 + 2.2, y + 2.6, zz]]), [0, .3, s * .95], GW);
          face(o([[x0 + .4, y + .7, zz + s * .005], [x1 - .4, y + .7, zz + s * .005], [x1 - .4, y + 1, zz + s * .005], [x0 + .4, y + 1, zz + s * .005]]), [0, .3, s * .95], TE);
          for (const d of [x0 + 1.2, x1 - 1.2]) face(o([[d - .5, y + .05, zz + s * .01], [d + .5, y + .05, zz + s * .01], [d + .5, y + 2.75, zz + s * .01], [d - .5, y + 2.75, zz + s * .01]]), [0, .3, s * .95], TE2);
          for (let w = x0 + 3.6; w < x1 - 3; w += 2) face(o([[w - .05, y + 1.5, zz + s * .01], [w + .05, y + 1.5, zz + s * .01], [w + .05, y + 2.6, zz + s * .01], [w - .05, y + 2.6, zz + s * .01]]), [0, .3, s * .95], CO); }
        for (const xb of [x0 + l * .3, x1 - l * .3]) wb(xb, y + H + .22, z, 2.2, .35, 1.4, [.88, .89, .9], [.9, .91, .92], 0, .6); });
      for (const xe of [x0 + .05, x1 - .05]) bx(xe, y + .2, z, .3, 2.6, 1.3, DK); };
    // the locomotive: its base, the teal body, the yellow nose with its sloped glass and the lit lamps, the side windows, the doors, the fans
    { const x0 = 23.4, x1 = 40.6, y = 1.3, H = 3.3, z = TZ, m = (x0 + x1) / 2;
      base(x0, x1, .4); keep(() => {
        wb(m - .9, y + .4, z, x1 - x0 - 2.2, H - .4, 3, TE, TE, 0, .5); wb(m - .9, y + H, z, x1 - x0 - 2.6, .3, 2.6, [.16, .66, .68], [.2, .7, .72], 0, .6);
        bx(x1 - 1.6, y + .4, z, 1.6, 1.5, 3, YE); bx(x1 - 1.6, y + 1.9, z, 1.6, .2, 3, YE);
        face([[x1 - .8, y + 2.1, z + 1.4], [x1 - .8, y + 2.1, z - 1.4], [x1 - 1.6, y + H, z - 1.3], [x1 - 1.6, y + H, z + 1.3]], [.75, .66, 0], GW);
        face([[x1 - .8, y + 1.9, z + 1.5], [x1 - .8, y + 1.9, z - 1.5], [x1 - .8, y + 2.1, z - 1.4], [x1 - .8, y + 2.1, z + 1.4]], [1, 0, 0], YE);
        for (const s of [-1, 1]) { const zz = z + s * 1.505, o = (p) => s > 0 ? p : p.slice().reverse();
          face(o([[x0 + .4, y + 1.2, zz], [x1 - 1.8, y + 1.2, zz], [x1 - 1.8, y + 1.32, zz], [x0 + .4, y + 1.32, zz]]), [0, .3, s * .95], YE);
          for (const [a, b] of [[x0 + 2.6, x0 + 4.4], [m - 2, m + .4], [m + 1.4, m + 3.6]]) face(o([[a, y + 2, zz + s * .01], [b, y + 2, zz + s * .01], [b, y + 2.9, zz + s * .01], [a, y + 2.9, zz + s * .01]]), [0, .3, s * .95], GW);
          for (const d of [x0 + 1.2, x1 - 3]) face(o([[d - .45, y + .45, zz + s * .01], [d + .45, y + .45, zz + s * .01], [d + .45, y + 3, zz + s * .01], [d - .45, y + 3, zz + s * .01]]), [0, .3, s * .95], TE2); }
        for (const xf of [x0 + 4.6, x0 + 7.4]) { cy(xf, y + H + .3, z, .62, .12, [.62, .64, .67], 12); disc(xf, y + H + .43, z, .45, BG, 12); }
        wb(m + 3.4, y + H + .3, z, 3.2, .4, 1.4, [.2, .7, .72], [.22, .72, .74], 0, .6); });
      glow(() => { for (const s of [-1, 1]) bx(x1 - .78, y + .9, z + s * 1.05, .04, .3, .4, WIN); }); }
    coach(4.6, 22.8); coach(-14.2, 4);
    // the tank wagon: the frame, the light tank (its end caps), the walkway on top, the dome
    { const x0 = -25.8, x1 = -14.8, m = (x0 + x1) / 2; base(x0, x1);
      keep(() => { tube([x0 + .9, 2.75, TZ], [x1 - .9, 2.75, TZ], 1.42, TK, 16); for (const [a, b] of [[x0 + .9, x0 + .4], [x1 - .9, x1 - .4]]) tube([a, 2.75, TZ], [b, 2.75, TZ], [1.42, 1.1], TK, 16);
        cy(m, 4.1, TZ, .5, .3, TK, 10); bx(m, 4.2, TZ, 3.6, .08, .8, ST); for (const s of [-1, 1]) bx(m, 4.28, TZ + s * .4, 3.6, .5, .05, ST); }); }
    // the white box wagon, the teal container on its flat wagon
    { const x0 = -33.6, x1 = -26.2; base(x0, x1); keep(() => { wb((x0 + x1) / 2, 1.3, TZ, x1 - x0 - .4, 3, 2.9, WW, [.95, .95, .95], 0, .5);
      for (const s of [-1, 1]) face(s > 0 ? [[-30.9, 1.5, TZ + 1.46], [-28.9, 1.5, TZ + 1.46], [-28.9, 4, TZ + 1.46], [-30.9, 4, TZ + 1.46]] : [[-28.9, 1.5, TZ - 1.46], [-30.9, 1.5, TZ - 1.46], [-30.9, 4, TZ - 1.46], [-28.9, 4, TZ - 1.46]], [0, .3, s * .95], [.84, .85, .86]); }); }
    { const x0 = -41.6, x1 = -34; base(x0, x1); keep(() => { wb((x0 + x1) / 2, 1.3, TZ, x1 - x0 - .6, 2.9, 2.6, TE, [.18, .66, .66], 0, .5);
      for (const s of [-1, 1]) for (let x = x0 + .7; x < x1 - .5; x += .5) bx(x, 1.4, TZ + s * 1.31, .06, 2.7, .03, TE2); }); }
    // the platform: the lamps, the ticket machine, the two people (one in a high-visibility vest)
    lp(-35, 3.4, 5.2); lp(9.6, 3.4, 5.2); lp(36.4, 3.4, 5.2);
    wb(-21.6, 0, 3.4, .9, 1.7, .6, [.84, .86, .88], WW, 0, .5); face([[-21.95, .85, 3.71], [-21.25, .85, 3.71], [-21.25, 1.45, 3.71], [-21.95, 1.45, 3.71]], [0, .3, .95], GW);
    man(-20.2, 3.2, YE); man(-19.4, 3.7, SHIRT[1]);
  }
  /* TROPHIES in the close view as its plan's picture (docs/kariera-atlas/elementi/trophies.webp): the home on its garden plot, the white house
     with its terracotta gable roof (the solar panels, the roof window, the chimney, the aerial), the blue shutters and door under the little
     porch, the bench, the bin, the woodpile at its end; the shed with its light ribbed roof, the two strips of the drive with the light car (its
     boot open), the lamp, the mailbox, the barrels; the lawn with its worn patches, the round paddling pool, the goal and the ball, the raised
     vegetable bed, the clothes line with its sheets, the compost box, the stepping stones; the dark hedge with its round tops behind, the
     board fence in front, the light rail fence on the right, the trees; the slab thin (th), light B */
  function trophiesNear(K) {
    const { bx, ar, face, cy, disc, ring, lathe, gb, man, keep } = K, { fl, wb, lp, car, tube } = nearKit(K);
    const LN = [.42, .62, .3], RIM = [.4, .585, .33], PV = [.8, .79, .76], WW = [.93, .94, .94], KB = [.76, .76, .75], RF = [.84, .46, .36], RF2 = [.78, .42, .33],
      SH = [.26, .48, .82], GW = [.14, .17, .22], PVc = [.18, .22, .4], DK = [.15, .17, .2], HG = [.17, .29, .16], HG2 = [.21, .35, .19], BW = [.72, .62, .5], BW2 = [.62, .52, .4],
      RL = [.82, .76, .66], DIRT = [.62, .55, .4], SOIL = [.3, .22, .16], VG = [.2, .36, .18], WTR = [.3, .58, .86], LOG = [.6, .44, .3], LOG2 = [.78, .64, .46],
      TD = [.16, .3, .17], TD2 = [.22, .4, .2], TRK = [.32, .25, .2], SHD = [.8, .72, .6], SHR = [.84, .85, .86], WIN = [.96, .86, .6], NU = [0, .48, .88], NE = [.88, .48, 0];
    const { rt } = parkKit(K, TD, TRK);
    // a hedge: the dark box with its round tops
    const hedge = (x1, z1, x2, z2) => { const l = Math.hypot(x2 - x1, z2 - z1), a = Math.atan2(z2 - z1, x2 - x1), n = Math.round(l / 2.4);
      wb((x1 + x2) / 2, 0, (z1 + z2) / 2, l, 1.5, 1, HG, HG2, a, .6);
      for (let i = 0; i <= n; i++) lathe(x1 + (x2 - x1) * i / n, 1.3, z1 + (z2 - z1) * i / n, [[.55, 0], [.6, .25], [.35, .55], [0, .65]], 6, HG2); };
    // the board fence (its posts, the boards side by side); the rail fence (the posts, two rails)
    const boards = (x1, z1, x2, z2) => { const l = Math.hypot(x2 - x1, z2 - z1), a = Math.atan2(z2 - z1, x2 - x1);
      wb((x1 + x2) / 2, 0, (z1 + z2) / 2, l, 1.1, .08, BW, BW, a, .3);
      for (let t = 0; t <= l; t += 2.4) bx(x1 + (x2 - x1) * t / l, 0, z1 + (z2 - z1) * t / l, .14, 1.25, .14, BW2); };
    const rails = (x1, z1, x2, z2) => { const l = Math.hypot(x2 - x1, z2 - z1), a = Math.atan2(z2 - z1, x2 - x1), n = Math.max(1, Math.round(l / 2.2));
      for (const y of [.45, .95]) bx((x1 + x2) / 2, y, (z1 + z2) / 2, l, .1, .07, RL, null, a);
      for (let i = 0; i <= n; i++) bx(x1 + (x2 - x1) * i / n, 0, z1 + (z2 - z1) * i / n, .12, 1.15, .12, RL); };
    // the ground: the lawn, its light edge; the worn patches; the two strips of the drive, the stepping stones
    ar(0, 0, 46.8, 42.8, LN, .02);
    face([[-23.4, -.16, 21.42], [23.42, -.16, 21.42], [23.42, 0, 21.42], [-23.4, 0, 21.42]], [0, 1, 0], RIM);
    face([[23.42, -.16, 21.42], [23.42, -.16, -21.4], [23.42, 0, -21.4], [23.42, 0, 21.42]], [0, 1, 0], RIM);
    for (const [x, z, r, n] of [[-15.6, 8.6, 1.6, 7], [-1.4, 7.8, 1.4, 6], [-6.6, 1.6, 1.2, 6], [10.6, 16.4, 1.7, 7], [17, -14.6, 1.8, 7], [-3.6, 15.8, 1.3, 6], [12.6, 6.6, 1.2, 6]])
      fl(Array.from({ length: n }, (_, i) => { const a = i / n * PI * 2, q = r * (.75 + .25 * Math.sin(i * 2.3 + x)); return [x + Math.cos(a) * q * 1.3, z + Math.sin(a) * q]; }), DIRT, .03);
    for (const x of [-13.3, -10.9]) ar(x, 8, 1.1, 26.4, PV, .04);
    for (let i = 0; i < 5; i++) ar(-8.4 + i * 1.75, .4 - i * .62, 1, 1, PV, .04, .3);
    // the house: the light plinth, the white walls, the windows with their blue shutters, the door under the porch, the gable roof
    { const X = 5.2, Z = -8.3, W = 12.4, D = 8.4, H = 3.1, f = Z + D / 2 + .02, e = X + W / 2 + .02;
      wb(X, 0, Z, W + .4, .3, D + .4, KB, KB, 0, .6); wb(X, .3, Z, W, H - .3, D, WW);
      for (const x of [2.4, 5, 7.8]) { face([[x - .55, 1, f], [x + .55, 1, f], [x + .55, 2.3, f], [x - .55, 2.3, f]], NU, x > 7 ? WIN : GW);
        for (const s of [-1, 1]) face([[x + s * .62, .95, f + .01], [x + s * 1.02, .95, f + .01], [x + s * 1.02, 2.35, f + .01], [x + s * .62, 2.35, f + .01]].map((p, i, a) => s > 0 ? p : a[[1, 0, 3, 2][i]]), NU, SH); }
      face([[-.1, .3, f], [.9, .3, f], [.9, 2.4, f], [-.1, 2.4, f]], NU, SH);
      for (const z of [-10.4, -6.6]) face([[e, 1, z + .55], [e, 1, z - .55], [e, 2.3, z - .55], [e, 2.3, z + .55]], NE, GW);
      wb(.4, 2.5, f + 1, 2.4, .14, 1.9, WW, WW, 0, .6); for (const x of [-.6, 1.4]) bx(x, 0, f + 1.8, .1, 2.5, .1, WW); bx(.4, 0, f + 1, 2, .14, 1.9, KB);
      for (const x of [-1, 1.8]) lathe(x, 0, f + .5, [[.22, 0], [.26, .4], [.4, .55], [.3, .85], [0, .95]], 6, TD2);
      gb(X, H, Z, W + 1, D + 1.2, 3.3, RF, 0, WW);
      const yy = (z) => H + (f + .58 - z) / (D / 2 + .6) * 3.3, n = [0, .82, .57];
      for (let i = 0; i < 3; i++) { const x = .6 + i * 1.1, z0 = -5, z1 = -7.4; face([[x, yy(z0) + .06, z0], [x + 1, yy(z0) + .06, z0], [x + 1, yy(z1) + .06, z1], [x, yy(z1) + .06, z1]], n, PVc); }
      face([[5.6, yy(-5.2) + .05, -5.2], [8, yy(-5.2) + .05, -5.2], [8, yy(-7.4) + .05, -7.4], [5.6, yy(-7.4) + .05, -7.4]], n, RF2);
      wb(9.4, 5, -9.6, .8, 1.9, .8, RF2, [.5, .3, .25], 0, .5);
      bx(1, 6.4, Z, .06, 1.6, .06, DK); bx(1, 7.6, Z, .06, .06, 1.2, DK); bx(1, 7.2, Z, .06, .06, .8, DK); }
    // by the house: the bench, the blue bin, the woodpile at its end, the round bushes
    bx(7.6, .42, -2.8, 1.8, .1, .5, LOG); bx(7.6, .52, -3.05, 1.8, .45, .08, LOG); for (const s of [-1, 1]) bx(7.6 + s * .75, 0, -2.8, .1, .42, .45, DK);
    cy(10.6, 0, -3.2, .38, 1.05, SH, 8);
    wb(12.5, 0, -10.6, 1.1, 1.3, 3.4, LOG, LOG2, 0, .5);
    for (const [x, z, r] of [[13.4, -4.8, .9], [18, -10.2, 1], [-2, -3, .6]]) lathe(x, 0, z, [[r, 0], [r * 1.1, r * .5], [r * .7, r * 1.05], [0, r * 1.2]], 7, TD2);
    // the shed: three walls, the open front to the drive, the light ribbed gable roof (its ridge along the drive)
    { const X = -12, Z = -9.4, W = 7, D = 8.4, H = 2.6;
      wb(X, 0, Z - D / 2 + .1, W, H, .2, SHD, SHD, 0, .5); for (const s of [-1, 1]) wb(X + s * (W / 2 - .1), 0, Z, .2, H, D, SHD, SHD, 0, .5);
      ar(X, Z, W - .4, D - .3, [.32, .3, .3], .05);
      gb(X, H, Z, W + .6, D + .6, 1.2, SHR, PI / 2, SHD);
      const hw = (W + .6) / 2, s0 = Math.hypot(1.2, hw);
      for (let i = 0; i < 9; i++) { const z = Z - D / 2 + .1 + i * (D / 8); for (const s of [-1, 1]) face([[X, H + 1.2 + .02, z + .06], [X + s * hw, H + .02, z + .06], [X + s * hw, H + .02, z - .06], [X, H + 1.2 + .02, z - .06]].map((p, j, a) => s > 0 ? a[[1, 0, 3, 2][j]] : p), [s * 1.2 / s0, hw / s0, 0], [.7, .72, .74]); } }
    // the light car on the drive (its boot open), the lamp, the mailbox, the barrels
    car(-12.1, 3.6, -PI / 2, [.64, .76, .86], 'kombi', true);
    lp(-7.8, 13.2, 5.2);
    bx(-9.4, 0, 19.6, .1, 1, .1, DK); keep(() => bx(-9.4, 1, 19.6, .5, .38, .3, SH));
    for (const [x, z] of [[-18.6, 18.4], [-17.6, 19.2]]) cy(x, 0, z, .42, 1, [.78, .8, .82], 10);
    // the garden: the paddling pool, the goal and the ball, the raised bed with its rows, the clothes line, the compost box, the steps
    { const X = 4.8, Z = 4.6; lathe(X, 0, Z, [[2, 0], [2, .32], [1.75, .38]], 20, WW); disc(X, .35, Z, 1.76, WTR, 20); }
    { const X = -4.6, Z = 12.2; for (const s of [-1, 1]) { tube([X, 0, Z + s * 1.2], [X, 1.5, Z + s * 1.2], .05, WW, 4); tube([X, 1.5, Z + s * 1.2], [X - 1, 0, Z + s * 1.2], .04, WW, 4); }
      tube([X, 1.5, Z - 1.2], [X, 1.5, Z + 1.2], .05, WW, 4); tube([X - 1, .02, Z - 1.2], [X - 1, .02, Z + 1.2], .04, WW, 4);
      lathe(-1.2, 0, 9.6, [[.01, 0], [.2, .05], [.25, .2], [.2, .38], [0, .43]], 6, WW); }
    { const X = 6.6, Z = 11.6; wb(X, 0, Z, 6.4, .45, 3.6, LOG, LOG2, 0, .5); ar(X, Z, 5.9, 3.1, SOIL, .46);
      for (let r = 0; r < 3; r++) for (let i = 0; i < 7; i++) lathe(X - 2.5 + i * .83, .46, Z - 1 + r * 1, [[.3, 0], [.36, .2], [.2, .42], [0, .48]], 5, VG); }
    { const z = 1.2; for (const x of [13.4, 18.2]) { bx(x, 0, z, .1, 2, .1, WW); bx(x, 1.95, z, .1, .08, 1.2, WW); }
      for (const s of [-.45, .45]) bx(15.8, 1.98, z + s, 4.8, .02, .02, DK);
      for (const [x, s] of [[14.6, -.45], [16.6, -.45], [15.6, .45], [17.2, .45]]) bx(x, 1.05, z + s, 1.2, .9, .04, WW); }
    { const X = 13.8, Z = 16.4; for (const [dx, dz, w, d] of [[0, -.8, 1.7, .1], [0, .8, 1.7, .1], [-.8, 0, .1, 1.6], [.8, 0, .1, 1.6]]) bx(X + dx, 0, Z + dz, w, .9, d, LOG);
      lathe(X, 0, Z, [[.75, 0], [.7, .55], [0, .75]], 6, SOIL); }
    for (let i = 0; i < 3; i++) bx(3.6, 0, 18.6 + i * .5, 1.6, .5 + i * .2, .5, BW);
    // the people: one by the compost, one by the bed
    man(11.8, 15.2, SHIRT[5]); man(3.4, 10.6, SHIRT[1]);
    // the dark hedge behind and on the left, the board fence in front (the gap for the drive), the rail fence on the right, the trees
    hedge(-22, 14.6, -22, -20); hedge(-21, -20.2, 21.6, -20.2);
    boards(-22.8, 20.6, -15.2, 20.6); boards(-8.6, 20.6, 21, 20.6);
    rails(22.4, 19.6, 22.4, 8); rails(22.4, 6, 22.4, -7); rails(22.4, -9, 22.4, -19);
    for (const [x, z, s, c] of [[17.6, 17.2, 1.05, TD], [15.6, -18.6, 1.25, TD2], [-21, -19.6, .85, TD]]) rt(x, z, 2.3 * s + 1.2, 1.6 * s, c);
  }
  /* ATLAS CUP in the close view as its plan's picture (docs/kariera-atlas/elementi/atlas-cup.webp): the round arena on its raised plaza, the
     drum with its warm lit ground floor and the tall blue windows between white columns, the white band, the white dome with its gold ribs
     and the gold cupola; the white entrance block with its gold arch, the wide stairs with the blue carpet and the gold balustrades, the two
     round plinths with their cars in front; the kiosks with their blue awnings (on the left by the road, on the right in front of the plaza),
     the tables with blue umbrellas and the units on the plaza, the bus, the lorry, the cars, the road with its crossing, the four floodlight
     masts, the lamps, the cypresses and round trees, the people; the slab thin (th), light B */
  function atlasCupNear(K) {
    const { bx, ar, face, cy, disc, ring, lathe, man, keep, rot, glow } = K, { fl, seg, wb, lp, car, tube } = nearKit(K);
    const LN = [.42, .62, .3], RIM = [.6, .62, .64], PV = [.84, .85, .86], PV2 = [.88, .89, .9], KB = [.76, .77, .79], AS = [.36, .37, .4], WW = [.93, .94, .94], DW = [.98, .98, .97],
      GO = [.86, .72, .4], GO2 = [.78, .62, .32], BL = [.24, .44, .82], BL2 = [.34, .54, .9], GW = [.16, .24, .42], WIN = [.98, .86, .6], DK = [.15, .17, .2],
      ST = [.66, .68, .72], TD = [.16, .3, .17], TD2 = [.22, .4, .2], TRK = [.32, .25, .2], NU = [0, .48, .88];
    const { rt } = parkKit(K, TD, TRK), TH = 2.4;   // (TH: the plaza's height)
    const W = 52, D = 48, X0 = -W / 2, X1 = W / 2, Z0 = -D / 2, Z1 = D / 2;
    // a kiosk: the white box, its dark hatch, the blue awning over it (facing its own +z, turned by ry)
    const kiosk = (x, z, ry, y) => { y = y || 0; rot(x, z, ry, () => { wb(x, y, z, 2.2, 2.3, 1.8, WW, WW, 0, .5); face([[x - .7, y + .9, z + .91], [x + .7, y + .9, z + .91], [x + .7, y + 1.8, z + .91], [x - .7, y + 1.8, z + .91]], NU, GW);
      face([[x - 1.2, y + 2.3, z + .9], [x + 1.2, y + 2.3, z + .9], [x + 1.2, y + 1.9, z + 1.7], [x - 1.2, y + 1.9, z + 1.7]], [0, .9, .44], BL2); bx(x, y + 2.3, z, 2.3, .14, 1.9, BL); }); };
    // a floodlight mast: the pole, the frame, the white panel of lamps turned to the arena
    const mast = (x, z, h) => { const a = Math.atan2(-8 - z, 4 - x); tube([x, 0, z], [x, h, z], [.32, .2], ST, 6);
      rot(x, z, a, () => { bx(x + .3, h - .2, z, .3, 2.2, 3, ST); keep(() => bx(x + .47, h, z, .06, 1.8, 2.6, [1, .98, .92])); }); };
    const cyp = (x, z, h) => { bx(x, 0, z, .2, .6, .2, TRK); lathe(x, .4, z, [[.7, 0], [.8, h * .3], [.45, h * .7], [0, h]], 6, TD); };
    // the ground: the light paving with its edge, the lawn strips, the road on the left, the road in front with its crossing
    ar(0, 0, W + .8, D + .8, PV, .02);
    face([[X0 - .4, -.16, Z1 + .42], [X1 + .42, -.16, Z1 + .42], [X1 + .42, 0, Z1 + .42], [X0 - .4, 0, Z1 + .42]], [0, 1, 0], RIM);
    face([[X1 + .42, -.16, Z1 + .42], [X1 + .42, -.16, Z0 - .4], [X1 + .42, 0, Z0 - .4], [X1 + .42, 0, Z1 + .42]], [0, 1, 0], RIM);
    ar(-24.8, 0, 2.4, D, LN, .03); ar(23.6, -6, 4.8, 36, LN, .03); ar(0, -22.8, W, 2.4, LN, .031);
    ar(-20, 0, 7, D, AS, .035); for (let z = Z0 + 1; z < Z1 - 1; z += 3) ar(-20, z, .16, 1.6, WH, .05);
    ar(13, 17.6, 26, 6.4, AS, .036); for (let x = 3; x < X1; x += 3) ar(x + 1.5, 17.6, 1.6, .16, WH, .05);
    for (let i = 0; i < 6; i++) ar(-16.5 + .6, 9 + i * 1.1, 6, .55, WH, .05);
    K.stripes(8.2, 17.6, 3.2, 6, 7, WH, false);
    // the raised plaza: its light walls, its top; the arena on it
    wb(3.5, 0, -9, 35, TH, 26, KB, PV2, 0, .5);
    { const X = 4, Z = -8.4, R = 12, y = TH;
      lathe(X, y, Z, [[R, 0], [R, 1.6]], 48, WIN, (i) => i % 4 ? WIN : WW);
      lathe(X, y + 1.6, Z, [[R, 0], [R, 3.8]], 48, GW, (i) => i % 4 ? GW : WW);
      lathe(X, y + 5.4, Z, [[R, 0], [R, 2], [R + .2, 2.1]], 24, WW);
      lathe(X, y + 7.4, Z, [[R + 1.2, 0], [R + 1.1, .5], [R * .8, 3.4], [R * .5, 5.6], [R * .2, 6.6], [2.2, 6.8]], 96, DW, (i) => i % 6 ? DW : GO);
      cy(X, y + 14.2, Z, 2.2, .9, WW, 16); lathe(X, y + 15.1, Z, [[1.9, 0], [1.75, .7], [1.2, 1.4], [.5, 1.8], [0, 1.9]], 16, GO); }
    // the entrance block: white, the blue pilasters, the gold arch with the dark glass in it
    { const X = -4.5, Z = 1.4, w = 9, d = 6.6, h = 8.4, f = Z + d / 2 + .02;
      wb(X, TH, Z, w, h, d, WW, PV2, 0, .5); wb(X, TH + h, Z, w + .3, .4, d + .3, WW, WW, 0, .6);
      const arch = (r, hb, e) => { const pts = [[X - r, TH, f + e], [X + r, TH, f + e]]; for (let i = 0; i <= 10; i++) { const a = i / 10 * PI; pts.push([X + Math.cos(a) * r, TH + hb + Math.sin(a) * r, f + e]); } return pts; };
      face(arch(2.6, 3.4, .01), NU, GO); face(arch(2.2, 3.4, .02), NU, GW);
      for (const s of [-1, 1]) face([[X + s * 3.4 - .4, TH + .4, f + .02], [X + s * 3.4 + .4, TH + .4, f + .02], [X + s * 3.4 + .4, TH + 7.6, f + .02], [X + s * 3.4 - .4, TH + 7.6, f + .02]], NU, BL); }
    // the wide stairs down to the front: white steps, the blue carpet, the gold balustrades
    { const xa = -14, xb = 2, z0 = 4.8, n = 10, sd = 1, rise = TH / n;
      for (let i = 0; i < n; i++) { const z = z0 + i * sd, y = TH - (i + 1) * rise; bx((xa + xb) / 2, 0, z + sd / 2, xb - xa, y + rise, sd, WW, PV2); ar(-4.5, z + sd / 2, 4.4, sd, BL, y + rise + .01); }
      for (const x of [xa - .3, xb + .3]) { face([[x, 0, z0], [x, 0, z0 + n * sd], [x, .7, z0 + n * sd], [x, TH + .9, z0]], [x < 0 ? -1 : 1, 0, 0], GO);
        face([[x - .3, TH + .9, z0], [x + .3, TH + .9, z0], [x + .3, .7, z0 + n * sd], [x - .3, .7, z0 + n * sd]], [0, .99, .1], GO2); } }
    // the two round plinths in front with their light cars
    for (const [x, z, c, r] of [[-11, 18, [.86, .9, .96], .6], [-1.6, 19.4, WW, -.5]]) { ring(x, .05, z, 2.1, 2.5, 20, () => WW); disc(x, .05, z, 2.1, BL, 20); car(x, z, r, c, 'kombi'); }
    // the kiosks: by the road on the left, in front of the plaza on the right, two on the plaza by the arena
    for (let i = 0; i < 5; i++) kiosk(-15.6, -14 + i * 3, -PI / 2);
    for (let i = 0; i < 6; i++) kiosk(5 + i * 2.9, 5.8, 0);
    kiosk(5.2, 1.6, 0, TH); kiosk(9.4, .4, -.3, TH);
    // on the plaza: the tables with their blue umbrellas, the units at the back
    for (const [x, z] of [[13.6, -12], [17.2, -10], [15, -16], [18.6, -14]]) { cy(x, TH, z, .5, .75, WW, 8); bx(x, TH, z, .07, 2.3, .07, ST); lathe(x, TH + 2.1, z, [[1.3, 0], [0, .5]], 8, BL2); }
    for (const x of [14.6, 18.2]) { wb(x, TH, -20, 2.6, 1.3, 2, [.84, .85, .87], WW, 0, .5); disc(x, TH + 1.32, -20, .7, ST, 10); }
    // the bus on the road (white, the blue band), the cars, the lorry in front (its blue trailer band), the lamps
    { const x = -21.4, z = -4, l = 11; keep(() => { wb(x, .35, z, 2.5, 2.8, l, WW, WW, 0, .5); for (const s of [-1, 1]) { bx(x + s * 1.26, 1.5, z, .04, .9, l - 1.4, GW); bx(x + s * 1.26, .7, z, .04, .4, l - .6, BL); }
      for (const dz of [-l * .3, l * .3]) for (const s of [-1, 1]) bx(x + s * 1.1, 0, z + dz, .3, .7, .7, DK); }); }
    car(-18.6, 13.6, PI / 2, [.84, .86, .9], 'kombi'); car(-21.6, -16, -PI / 2, [.86, .82, .7], 'kombi'); car(4.4, 16.2, 0, WW, 'kombi');
    { const x = 16, z = 18.8, l = 12; keep(() => { bx(x - .6, 0, z, l - 1.6, .6, 2, DK); wb(x - 1.3, .6, z, l - 2.6, 2.9, 2.5, WW, WW, 0, .5); for (const s of [-1, 1]) bx(x - 1.3, 1, z + s * 1.26, l - 3, .9, .04, BL);
      wb(x + l / 2 - 1.1, .35, z, 2.2, 2.7, 2.5, WW, WW, 0, .5); bx(x + l / 2, 1.7, z, .06, .9, 2.2, GW); }); }
    for (const z of [-18, -6, 6, 18]) lp(-16.4, z, 5.4);
    for (const x of [-6, 10, 22]) lp(x, 14.4, 5.4);
    // the floodlight masts at the corners
    mast(-21.6, -20.6, 22); mast(21.4, -21, 22); mast(-22.6, 20.6, 20); mast(14, 11.2, 20);
    // the trees: the cypresses along the right, the round trees on the left and behind
    for (let z = -20; z < 6; z += 4.2) cyp(23.4, z, 6.4);
    for (const [x, z, s, c] of [[-24.6, -18, .95, TD], [-24.6, -10, 1, TD2], [-24.6, 2, .9, TD], [-24.6, 12, 1, TD2], [-12, -22.6, .9, TD], [-4, -22.8, 1, TD2], [21.2, 22, .9, TD]])
      rt(x, z, 2.3 * s + 1.2, 1.6 * s, c);
    // the people: on the stairs, by the plinths, on the plaza, by the kiosks
    for (const [x, z] of [[-7, 7.4], [-3, 9.6], [-10, 11.6], [0, 6.6], [-12.6, 15.4], [-4.4, 16.4], [2.4, 12.4], [9, 9.6], [14.4, 9]]) man(x, z);
  }
  /* ELITE in the close view as its plan's picture (docs/kariera-atlas/elementi/elite.webp): the white podium of two floors with its warm
     lit glass lobby in front, the dark blue window bands along its side, the light blue glass canopy over the drive; on its roof the terrace
     with the planters, the small trees, the white umbrellas and the units; the tall tower of blue glass with its white floor bands and its
     white crown with the slanted top; the round drive with the light car on its island, the car park with the light cars, the crossing,
     the pool with its loungers, the low white curbs, the lamps, the round trees and the cypress, the people; the slab thin (th), light B */
  function eliteNear(K) {
    const { bx, ar, face, cy, disc, ring, lathe, man, keep, rot } = K, { fl, seg, wb, lp, car, tube } = nearKit(K);
    const LN = [.42, .62, .3], RIM = [.6, .62, .64], PV = [.84, .85, .86], PV2 = [.88, .89, .9], AS = [.36, .37, .4], WW = [.93, .94, .94], WW2 = [.86, .88, .9],
      GT = [.3, .5, .7], GT2 = [.24, .42, .62], DB = [.17, .27, .44], GW = [.16, .24, .42], WIN = [.98, .86, .6], CAN = [.62, .82, .92], WTR = [.4, .68, .9],
      ST = [.66, .68, .72], TD = [.16, .3, .17], TD2 = [.22, .4, .2], TRK = [.32, .25, .2], PL = [.5, .44, .38], NZ = [0, .48, .88], NX = [.88, .48, 0];
    const { rt, cyp } = parkKit(K, TD, TRK);
    const W = 36, D = 34, X0 = -W / 2, X1 = W / 2, Z0 = -D / 2, Z1 = D / 2;
    // the ground: the lawn with its edge, the paving round the building, the round drive and its approach, the car park, the crossing
    ar(0, 0, W + .8, D + .8, LN, .02);
    face([[X0 - .4, -.16, Z1 + .42], [X1 + .42, -.16, Z1 + .42], [X1 + .42, 0, Z1 + .42], [X0 - .4, 0, Z1 + .42]], [0, 1, 0], RIM);
    face([[X1 + .42, -.16, Z1 + .42], [X1 + .42, -.16, Z0 - .4], [X1 + .42, 0, Z0 - .4], [X1 + .42, 0, Z1 + .42]], [0, 1, 0], RIM);
    ar(.25, -6, 24, 21, PV, .03); ar(-1, 4, 14, 4, PV2, .032);
    disc(-.4, .035, 10, 5.6, AS, 28); ar(-2.5, 14.8, 5, 5.4, AS, .036); ar(10.6, 9, 13, 9, AS, .036); ar(5.6, 6.6, 5, 4.4, AS, .037);
    ring(-.4, .04, 10, 5.6, 5.9, 28, () => WW); ring(-.4, .045, 10, 2.3, 2.6, 18, () => WW); disc(-.4, .05, 10, 2.3, LN, 18);
    for (let i = 0; i < 6; i++) ar(5.6 + i * 2.4, 6.4, .14, 3.6, WH, .05);
    for (let i = 0; i < 6; i++) ar(-4.4 + i * .76, 16.4, .4, 2.2, WH, .05);
    ar(-2.5, 3.2, 8, 2.4, PV2, .04);
    // the pool on the left with its white edge and loungers
    wb(-12.2, 0, 6.2, 4.6, .32, 8.6, WW, WW, 0, .5); ar(-12.2, 6.2, 3.8, 7.8, WTR, .33);
    for (const z of [3.4, 5.6, 7.8]) { bx(-9.2, 0, z, 1.8, .3, .7, WW); bx(-8.5, .3, z, .5, .35, .7, WW); }
    // the low white curbs along the left and the front
    bx(X0 + .4, 0, 0, .25, .45, D - 2, WW); bx(-9, 0, Z1 - .4, 16, .45, .25, WW); bx(12, 0, Z1 - .4, 10, .45, .25, WW);
    // the podium: two white floors, the warm glass lobby in front, the windows beside it, the dark blue bands along the right side
    { const x0 = -10, x1 = 10.5, z0 = -15, z1 = 2, H = 7.4, X = (x0 + x1) / 2, Z = (z0 + z1) / 2;
      wb(X, 0, Z, x1 - x0, H, z1 - z0, WW, [.78, .8, .82], 0, .5); wb(X, H, Z, x1 - x0 + .3, .6, z1 - z0 + .3, WW, WW, 0, .5);
      bx(X, 3.5, Z, x1 - x0 + .2, .35, z1 - z0 + .2, WW2);
      face([[-6, .2, z1 + .02], [5, .2, z1 + .02], [5, 3.4, z1 + .02], [-6, 3.4, z1 + .02]], NZ, WIN);
      for (let x = -6; x <= 5.01; x += 1.375) bx(x, .2, z1 + .04, .1, 3.2, .06, WW);
      face([[-5.4, 4.2, z1 + .02], [4.4, 4.2, z1 + .02], [4.4, 6.6, z1 + .02], [-5.4, 6.6, z1 + .02]], NZ, GW);
      for (const xa of [-9.2, 6.4]) { for (const ya of [.8, 4.4]) face([[xa, ya, z1 + .02], [xa + 2.6, ya, z1 + .02], [xa + 2.6, ya + 2.2, z1 + .02], [xa, ya + 2.2, z1 + .02]], NZ, DB);
        bx(xa + 1.3, .8, z1 + .04, .08, 5.8, .05, WW); }
      bx(9.4, 0, z1 + .06, .5, H, .1, [.34, .54, .86]);
      for (const ya of [.9, 4.5]) face([[x1 + .02, ya, z1 - 1.4], [x1 + .02, ya, z0 + 1], [x1 + .02, ya + 2.1, z0 + 1], [x1 + .02, ya + 2.1, z1 - 1.4]], NX, DB);
      for (let z = z0 + 2; z < z1 - 1; z += 2.3) bx(x1 + .05, .9, z, .06, 5.7, .1, WW);
      // the canopy: light blue glass on its white frame and two posts
      bx(-1, 3.6, 4.4, 8.4, .22, 5.2, CAN, CAN); bx(-1, 3.5, 7, 8.6, .4, .2, WW); for (const x of [-4.6, 2.6]) bx(x, 0, 6.8, .2, 3.6, .2, WW);
      // the roof terrace: the planters with small trees, the white umbrellas, the units
      for (const [x, z] of [[-8, -1], [-3.4, -.4], [-8.4, -13.4], [8.8, -1.2], [4.6, .2], [8.6, -13.6]]) { bx(x, H + .6, z, 1.2, .5, 1.2, PL, LN); bx(x, H + 1.1, z, .14, .6, .14, TRK); lathe(x, H + 1.5, z, [[.3, 0], [.8, .4], [.7, 1], [0, 1.5]], 7, TD2); }
      for (const [x, z] of [[-6.6, -3.6], [6.8, -3.4]]) { cy(x, H + .6, z, .5, .75, WW, 8); bx(x, H + .6, z, .07, 2.3, .07, ST); lathe(x, H + 2.7, z, [[1.4, 0], [0, .5]], 8, WW); for (const s of [-1, 1]) bx(x + s * .9, H + .6, z, .45, .45, .45, WW2); }
      for (const [x, z] of [[8.6, -6.8], [8.6, -9], [-8.6, -7.6]]) { wb(x, H + .6, z, 1.6, .9, 1.6, [.84, .85, .87], WW, 0, .5); disc(x, H + 1.52, z, .5, ST, 10); } }
    // the tower: the blue glass, the white floor bands, the white mullions, the white crown with the slanted top
    { const X = .6, Z = -7.6, w = 8.6, d = 8.6, y0 = 8, y1 = 32, a = X - w / 2, b = X + w / 2, k = Z - d / 2, f = Z + d / 2;
      wb(X, y0, Z, w, y1 - y0, d, GT, WW, 0, .5);
      for (let y = y0 + 3.2; y < y1; y += 3.2) bx(X, y, Z, w + .16, .4, d + .16, WW);
      for (let i = 1; i < 5; i++) { bx(a + i * w / 5, y0, f + .07, .14, y1 - y0, .06, WW); bx(b + .07, y0, k + i * d / 5, .06, y1 - y0, .14, WW); }
      const t0 = 34.4, t1 = 38, ty = (x) => t0 + (x - a) / w * (t1 - t0);
      face([[a - .1, y1, f + .1], [b + .1, y1, f + .1], [b + .1, ty(b), f + .1], [a - .1, ty(a), f + .1]], NZ, WW);
      face([[a - .1, y1, k - .1], [b + .1, y1, k - .1], [b + .1, ty(b), k - .1], [a - .1, ty(a), k - .1]], NZ, WW);
      face([[b + .1, y1, f + .1], [b + .1, y1, k - .1], [b + .1, ty(b), k - .1], [b + .1, ty(b), f + .1]], NX, WW2);
      face([[a - .1, y1, f + .1], [a - .1, y1, k - .1], [a - .1, ty(a), k - .1], [a - .1, ty(a), f + .1]], NX, WW2);
      face([[a - .1, ty(a), f + .1], [b + .1, ty(b), f + .1], [b + .1, ty(b), k - .1], [a - .1, ty(a), k - .1]], [-.4, .9, 0], ST);
      for (let i = 1; i < 6; i++) { const x = a + i * w / 6; bx(x, y1, f + .14, .1, ty(x) - y1, .05, [.72, .74, .78]); bx(b + .14, y1, k + i * d / 6, .05, ty(b) - y1, .1, [.72, .74, .78]); }
      bx(X, y1 - .2, Z, w + .3, .5, d + .3, WW); }
    // the cars: the light one on the island, by the door, in the car park
    cy(-.4, .05, 10, 1.6, .3, WW, 16); car(-.4, 10, .5, [.5, .78, .86], 'open');
    car(-3.2, 5.6, 0, WW, 'kombi'); car(2.6, 12.6, PI * .9, [.84, .86, .9], 'kombi');
    for (const [i, c, t] of [[0, [.86, .88, .9], 'kombi'], [1, [.56, .74, .86], 'kombi'], [3, [.88, .84, .74], 'suv'], [4, WW, 'kombi']]) car(6.8 + i * 2.4, 9.6, -PI / 2, c, t);
    // the lamps
    for (const [x, z] of [[-6.6, 14.6], [4.6, 13.6], [16.4, 5], [-7.4, 3.4]]) lp(x, z, 4.6, true);
    // the trees: along the left, the front, the right; the cypress at the back corner
    for (const [x, z, s, c] of [[-16.6, -14, 1, TD], [-16.4, -8, .95, TD2], [-16.6, -2, 1, TD], [-15.4, 12.4, .8, TD2], [-6, 16, .7, TD], [5.6, 15.8, .75, TD2], [9, 15.4, .7, TD], [12.6, 15.2, .75, TD2],
      [14, -12.4, 1.05, TD], [14.6, -5.4, 1, TD2], [14.2, 1, .95, TD], [-12.4, -16, .8, TD2], [3, -16, .85, TD]])
      rt(x, z, 2.3 * s + 1.2, 1.6 * s, c);
    cyp(16, -15.6, 7.4); cyp(16.2, 10.4, 5.2);
    // the people
    for (const [x, z] of [[-4.6, 3.2], [1.6, 3.4], [-1.2, 2.8], [4.2, 5], [-9.4, 9.6], [12.2, 13.2], [-2.6, 17.6]]) man(x, z);
  }

  /* ---- the places, each as its picture ---- (w, d: the slab in metres; s: the scale into the world; cam: the picture's view, the azimuth) */
  const EL = {
    police: { w: 46, d: 36, nw: 50, nd: 44, az: 45, pitch: 36, sun: [.3, .85, 1.25, 1.9, .95, 1.2, 1.5, 0xd8e4f6], th: .22, f(K, v) {
      if (v === 1) return policeNear(K);   // (the close view: its own, as its plan's picture; nw, nd, az, pitch, sun, th: as the picture)
      K.ar(-15, 4, 16, 28, LAWN); K.ar(4, 3, 30, 30, ASPH); K.ar(-14, 12, 14, 10, DLAWN);
      K.bx(-4, 0, -9, 22, 10.5, 11, WH, STEEL); K.bx(-4, 10.5, -9, 22.6, .9, 11.6, BLUE);
      for (const y of [1.6, 4.6, 7.6]) K.bx(-4, y, -9, 22.15, 1.3, 11.15, GLS);
      K.bx(-4, 0, -3.2, 4, 10.6, .8, BLUE); K.bx(-4, .2, -2.7, 2.6, 9.6, .3, GLS); K.bx(-4, 11.4, -11, 3, 2.2, 3, STEEL);
      for (let i = 0; i < 5; i++) K.ar(-10 + i * 2.6, -9, 2.2, 6, PANEL, 11.45, .1);
      K.bx(12, 0, -3, 16, 4.6, 12, OFF, STEEL); K.bx(12, 4.6, -3, 16.4, .7, 12.4, BLUE);
      for (let i = 0; i < 3; i++) K.bx(8 + i * 4, 5.3, -3, 2, .4, 1.4, LPAVE);
      K.bx(12, 3.6, 4.6, 15, .5, 3.6, WH); for (let i = 0; i < 4; i++) K.bx(5.5 + i * 4.3, 0, 6.2, .3, 3.6, .3, STEEL);
      K.lathe(20, 0, -13, [[1.9, 0], [.8, 21]], 4, DSTEEL); K.cy(20, 18, -13, 1.2, 3, WH, 8); K.bx(20, 21, -13, .12, 2, .12, STEEL);
      K.stripes(-2, 8, 7, 2.4, 6, WH, true); for (let i = 0; i < 3; i++) K.stripes(3 + i * 5, 12, 4, 4, 4, WH, true);
      K.bx(-12, 0, 13, 3, 2.6, 2.6, WH, STEEL); K.bx(-8, 1, 13, 5, .2, .2, RED);
      K.flag(-20, -6, 7, SBLUE); K.flag(-19, -4, 7, SBLUE);
      if (v !== 3) { K.car(-6, 11, .2, CAR[0]); K.car(5, 9, .2, CAR[0]); K.car(-9, -1, .3, CAR[1]); K.car(9, 13, .3, CAR[3]); K.van(0, 15, .25, WH); K.lamp(-20, 2); K.lamp(-1, 2, 7); }
      K.fence(-23, 18, 23, 18); K.fence(23, 18, 23, -18); K.tr(-21, -12, 1.1); K.tr(16, 16, .9); K.tr(-21, 16, .7);
    } },
    club: { w: 42, d: 34, az: 46, pitch: 23, sun: [.861, .351, .677, 1.9, .95, 1.2, 1.5, 0xd8e4f6], th: .22, f(K, v) {   // (az, pitch, sun, th: the close view as its picture)
      if (v === 1) return clubNear(K);
      K.ar(4, 5, 28, 22, DASPH); K.ar(-16, 6, 10, 16, PAVE); K.ar(-2, -12, 26, 10, DLAWN);
      K.bx(-6, 0, -12, 14, 4, 7, WH, null); K.gb(-6, 4, -12, 15, 8, 3.4, [.32, .36, .44], 0, WH); K.bx(-6, 6.2, -10, 1.6, 1.6, 1.6, TEAL); K.bx(-2, 4, -13, .9, 4, .9, [.62, .36, .28]);
      K.bx(-6, 0, -7.5, 12, .3, 2.2, WOOD); K.bx(10, 0, -12, 10, 1.6, 6, OFF, null); K.bx(10, 3.6, -12, 11, .3, 7, DTEAL); for (let i = 0; i < 3; i++) K.bx(10, .5 + i * .7, -13 + i * 1.6, 9, .5, 1.4, TEAL);
      K.bx(6, 0, -2, .7, 5, .7, STEEL); K.bx(16, 0, -2, .7, 5, .7, STEEL); K.bx(11, 4.2, -2, 11, 1.6, .5, DTEAL);
      for (let i = 0; i < 5; i++) K.bx(8.5 + i * 1, 4.4, -1.7, .5, .5, .2, RED);
      K.stripes(11, 1, 6, 2, 8, WH, true);
      for (let i = 0; i < 14; i++) { const a = i / 13 * PI * .5; K.bx(18 - Math.cos(a) * 8, 0, 6 - Math.sin(a) * 10, 1.4, .8, 1, [.12, .12, .14]); }
      K.bx(-6, 0, 3, 3, 3, 3, WH, DTEAL); K.bx(13, 0, 12, 6, .12, 6, PAVE); K.bx(13, 3, 12, 6, .2, 6, DTEAL); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) K.bx(13 + a * 2.7, 0, 12 + b * 2.7, .2, 3, .2, STEEL);
      if (v !== 3) { K.car(-18, 2, .1, CAR[0]); K.car(-16, 7, .1, CAR[1]); K.car(-4, 9, .4, CAR[2]); K.car(3, 4, .3, CAR[0]); K.car(0, 11, .3, CAR[3]); K.van(2, 15, .3, WH); K.car(12, 12, .1, CAR[3]); K.cy(-12, 0, -4, .1, 2.2, WH, 4); K.cy(-12, 2.2, -4, 1.6, .2, WH, 8); K.lamp(-8, -4);
        for (const [x, z] of [[8.5, -4.6], [11.5, -4.2], [6.5, 7], [-9, 5], [-1, -5.8], [-13, -2.8], [14, 8.5]]) K.man(x, z); }
      K.hedge(-20, -6, -20, -16); K.hedge(-20, -16, -14, -16); K.fence(-21, 14, -6, 14, 1, WH); K.pn(14, -16, 1); K.pn(19, -10, .9); K.tr(-4, -18, 1.2); K.tr(2, -18, 1);
    } },
    dealer: { w: 46, d: 30, nw: 40, nd: 30, az: 0, pitch: 30, sun: [-.3, .7, 1.6, 1.9, .95, 1.2, 1.5, 0xd8e4f6], th: .22, f(K, v) {
      if (v === 1) return dealerNear(K);   // (the close view: its own, as its plan's picture; nw, nd, az, pitch, sun, th: as the picture)
      K.ar(0, 6, 46, 18, LPAVE); for (let i = 0; i < 8; i++) K.ar(-20 + i * 6, 6, .1, 18, PAVE, .05);
      K.bx(-2, 0, -7, 36, 7, 14, LGLS, LPAVE); K.bx(-2, 7, -7, 36.4, 1.2, 14.4, WH, LPAVE); K.bx(-2, 6.2, -7, 36.5, 1, 14.5, TEAL, LPAVE);
      for (let i = 0; i < 9; i++) K.bx(-19.5 + i * 4.4, 0, -.05, .2, 6.2, .2, WH);
      K.bx(14, 0, -.2, 2.2, 10, 2.2, TEAL); K.bx(22, 0, -.2, 2.2, 10, 2.2, TEAL); K.bx(18, 8.8, -.2, 10, 2.2, 2.2, TEAL); K.bx(20, 0, -4, 6, 6.8, 6, OFF);
      for (let i = 0; i < 3; i++) { K.disc(-12 + i * 10, .3, -5, 2.4, WH, 12); K.car(-12 + i * 10, -5, .3, CAR[[0, 2, 1][i]]); K.cy(-12 + i * 10, 8.2, -7, 1.3, .3, WH, 10); }
      for (let i = 0; i < 5; i++) { K.ar(-16 + i * 7.5, 9, 5, 3, DASPH, .07, -.15); K.car(-16 + i * 7.5, 9, -.15, CAR[[0, 1, 2, 4, 3][i]]); }
      for (let i = 0; i < 3; i++) K.bx(-10 + i * 10, 0, 15, 8, 1, 1, HEDGE);
      if (v !== 3) { K.bx(-12, 0, 3, 2.4, .5, .5, WOOD); K.bx(-2, 0, 3, 2.4, .5, .5, WOOD); for (let i = 0; i < 3; i++) K.lamp(-6 + i * 9, 13, 7); }
      K.tr(-20, -17, 1.3); K.tr(4, -17, 1.1);
    } },
    school: { w: 52, d: 38, nw: 52, nd: 48, az: 45, pitch: 30, sun: [.3, .85, 1.25, 1.9, .95, 1.2, 1.5, 0xd8e4f6], th: .22, f(K, v) {
      if (v === 1) return schoolNear(K);   // (the close view: its own, as its plan's picture; nw, nd, az, pitch, sun, th: as the picture)
      K.ar(-4, 0, 44, 30, ASPH); K.ar(-18, 2, 14, 8, PAVE); K.ar(4, 12, 30, 14, LAWN);
      K.cy(4, 0, 10, 9, .08, DASPH, 20); K.ring(4, .1, 10, 9, 10, 20, (i) => i % 2 ? PURP : WH); for (let i = 0; i < 10; i++) { const a = i / 10 * PI * 2; K.lathe(4 + Math.cos(a) * 5, .1, 10 + Math.sin(a) * 4, [[.3, 0], [0, .8]], 4, [.95, .5, .2]); }
      K.lathe(-12, 0, -5, [[0, 0], [4, 0], [4, 1.8], [0, 2.6]], 4, PAVE); K.ar(-20, 2, 8, 6, LPAVE, .08);
      K.bx(12, 0, -8, 18, 4.4, 10, WH); K.bx(12, 1.4, -8, 18.2, 1.4, 10.2, GLS); K.hp(12, 4.4, -8, 19.6, 11.6, 3.2, PURP); for (let i = 0; i < 4; i++) K.ar(14 + i * 2.2, -6.5, 2, 3, PANEL, 6.6, 0);
      K.lathe(1, 0, -14, [[2.2, 0], [1.4, 9]], 4, STEEL); K.bx(1, 9, -14, 3.6, 2, 3.6, WH); K.lathe(1, 11, -14, [[3, 0], [0, 1.6]], 4, PURP);
      K.bx(-14, 0, 12, 4, 2.6, 3, WH, PURP); K.stripes(4, -1, 6, 3, 6, WH, true);
      if (v !== 3) { K.van(-14, -13, .2, WH); K.car(-8, -11, .2, CAR[0]); K.car(-3, -10, .2, CAR[3]); K.car(-20, 2, .3, SBLUE); K.car(3, 9, .5, WH); K.car(18, 4, 0, CAR[1]); K.lamp(-6, -4); K.lamp(-6, 6); }
      K.fence(-26, 19, 26, 19); K.fence(-26, 19, -26, -19); K.tr(-6, -18, 1.2); K.tr(-1, -18, 1); K.tr(22, 2, 1.1); K.tr(24, -5, 1); K.tr(14, 16, .9);
    } },
    train: { w: 84, d: 24, nw: 88, nd: 10, az: 34, pitch: 34, sun: [.3, .85, 1.25, 1.9, .95, 1.2, 1.5, 0xd8e4f6], th: .22, f(K, v) {
      if (v === 1) return trainNear(K);   // (the close view: its own, as its plan's picture; nw, nd, az, pitch, sun, th: as the picture)
      const ST = [.94, .88, .74];   // (the station: its hall with a gable roof, the clock tower, the canopy over the platform, the square)
      K.ar(0, -3.4, 84, 2.6, LPAVE, .3); K.bx(-6, 0, -8, 24, 4.2, 5, ST); K.bx(-6, 1.2, -5.45, 20, 1.8, .1, GLS); K.gb(-6, 4.2, -8, 25.4, 6.2, 2.6, ROOF, 0, ST);
      K.bx(10, 0, -8, 4, 9, 4, ST); K.hp(10, 9, -8, 5, 5, 2.6, ROOF); K.cy(10, 6.4, -5.96, 1.1, .1, WH, 10); K.bx(10, 6.2, -5.9, .2, 1.6, .1, WH);
      for (const x of [-20, -8, 4, 16]) K.bx(x, 0, -3.2, .3, 3.6, .3, STEEL); K.bx(-2, 3.6, -3.6, 40, .3, 3.4, WH, [.3, .5, .56]);
      K.ar(-4, 7.5, 60, 7, PAVE); K.ar(-12, 8, 30, 5, ASPH, .06); K.stripes(-12, 8, 28, 5, 9, WH, true);
      if (v !== 3) { K.car(-20, 8, PI / 2, CAR[0], 3.8); K.car(-13.5, 8, PI / 2, CAR[2], 3.8); K.car(-4, 8, PI / 2, CAR[4], 3.8); K.van(14, 8, 0, YEL, 7); K.lamp(26, 6, 5); }
      K.tr(34, 8, 1.1); K.tr(38, -8, 1.2); K.tr(-36, 8, 1); K.tr(-30, -8, 1.2); K.tr(24, -9, 1);
      K.ar(0, 0, 84, 8, [.55, .55, .56]); for (let i = 0; i < 2; i++) K.bx(0, 0, -.8 + i * 1.6, 84, .25, .2, DSTEEL); for (let i = 0; i < 28; i++) K.ar(-41 + i * 3, 0, .5, 3.4, WOOD, .06);
      const LOC = [.12, .6, .62];
      K.bx(28, .5, 0, 18, 3.6, 3.2, LOC, LOC); K.bx(36.4, .5, 0, 1.4, 2.6, 3.2, YEL); K.bx(28, 2.2, 0, 14, .5, 3.25, GLS); K.cy(24, 4.1, 0, .6, .3, DSTEEL); K.cy(30, 4.1, 0, .6, .3, DSTEEL);
      for (const x of [8, -12]) { K.bx(x, .5, 0, 19, 3.6, 3, [.84, .85, .86], STEEL); K.bx(x, 2, 0, 18, .9, 3.05, GLS); K.bx(x, 1.2, 0, 19.05, .3, 3.05, TEAL); }
      K.bx(-27, .5, 0, 9, .3, 2.4, DSTEEL);
      for (let i = 0; i < 3; i++) K.lathe(-30 + i * 3, 1.1, 0, [[1.4, 0], [1.6, 1.4], [1.4, 2.8], [0, 3]], 8, [.82, .83, .84]);
      K.bx(-35.5, .5, 0, 6, 3.2, 3, WH); K.bx(-41, .5, 0, 5, 3.2, 3, [.16, .58, .6]);
      if (v !== 3) { K.lamp(-20, 4, 5); K.lamp(30, 4, 5); K.bx(-10, 0, 4.4, 1.2, 2, 1, WH); }
    } },
    trophies: { w: 44, d: 36, nw: 46, nd: 42, az: 45, pitch: 30, dz: 1.2, sun: [.85, .25, 1.1, 1.9, .95, 1.2, 1.5, 0xd8e4f6], th: .22, f(K, v) {
      if (v === 1) return trophiesNear(K);   // (the close view: its own, as its plan's picture; nw, nd, az, pitch, sun, th: as the picture)
      K.ar(-12, -6, 4, 22, PAVE, .05, -.5);
      K.bx(5, 0, -6, 14, 4, 9, WH); K.gb(5, 4, -6, 15, 10.4, 4.4, ROOF, 0, WH); K.ar(1, -3.2, 3, 2, PANEL, 6.6, 0); K.bx(9, 6, -7, 1.2, 2.6, 1.2, ROOF);
      for (const x of [0, 4, 8]) K.bx(x, 1.2, -1.45, 1.4, 1.6, .1, LGLS); K.bx(2, 0, -1, 2.4, 2.4, 1, SBLUE);
      K.bx(-6, 0, -12, 6, 3, 6, OFF); K.gb(-6, 3, -12, 6.4, 6.6, 1.2, STEEL, 0, OFF); K.bx(13, 0, -2, 2, 1.2, 1, WOOD);
      K.cy(2, 0, 6, 2.6, .5, SBLUE, 12, [.6, .8, .92]); K.bx(-4, 0, 9, 8, .5, 4, WOOD, [.25, .3, .2]); K.bx(-8, 0, 2, .2, 2.2, .2, WH); K.bx(-6, 0, 3, .2, 2.2, .2, WH); K.bx(-7, 2.1, 2.5, 2.6, .2, 1.4, WH);
      for (const [x, z] of [[-14, -2], [12, 10], [-2, 2]]) K.ar(x, z, 4, 3, [.55, .5, .36], .05, .5);
      K.hedge(-22, -18, 14, -18); K.hedge(-22, -18, -22, 4); K.hedge(16, -18, 22, -12);
      K.fence(-22, 6, -4, 18, 1, WOOD); K.fence(-4, 18, 22, 4, 1, WOOD);
      if (v !== 3) { K.car(-12, -9, -.4, [.55, .72, .8]); K.lamp(-14, -14, 5); K.bx(14, 0, 4, 3, 2, .1, WH); K.bx(-17, 0, -3, 1, 1, 1, STEEL); }
      K.tr(19, -12, 1.2); K.tr(-2, 14, 1); K.tr(-20, -16, .8);
    } },
    guestcars: { w: 40, d: 30, nw: 56, nd: 44, az: -10, pitch: 32, sun: [.85, .25, 1.1, 1.9, .95, 1.2, 1.5, 0xd8e4f6], th: .22, f(K, v) {   // (nw, nd, az, pitch, sun, th: the close view as its picture)
      if (v === 1) return guestCarsNear(K);
      K.ar(0, -8, 36, 10, PAVE); K.cy(-2, 0, 8, 4.4, .12, WH, 16); K.cy(-2, 0, 8, 2.8, .3, SBLUE, 14, [.3, .62, .9]);
      K.bx(0, 0, -9, 24, 4, 7, WH, OFF); K.bx(0, 1.6, -5.4, 20, 2, .2, GLS);
      for (let i = 0; i < 9; i++) { const t = i / 8, x = -14 + t * 28, h = 6.2 + Math.sin(t * PI) * 1.4 - t * .8; K.bx(x, h, -9, 3.6, .5, 10, WH); K.bx(x, h - .45, -4, 3.6, .5, .4, PURP); }
      for (const x of [-12, 12]) K.bx(x, 0, -4, .4, 6, .4, STEEL);
      for (const [x, z] of [[-14, 4], [-10, 12], [8, 12], [14, 4], [12, -2], [-6, 14]]) K.cy(x, 0, z, .12, 3, WH, 4);
      K.ar(10, 6, 12, 1.4, PAVE, .05, .4); K.ar(-12, 6, 12, 1.4, PAVE, .05, -.4);
      if (v !== 3) { K.car(-6, -12, 0, CAR[0]); K.car(4, -12, 0, CAR[3]); }
      for (const [x, z, s] of [[-17, -12, 1], [-17, 0, .9], [-16, 12, 1], [17, 12, 1], [17, -4, .9], [6, 14, .8]]) K.tr(x, z, s);
      for (const [x, z] of [[-13, 9], [13, 9], [16, 4]]) K.pn(x, z, .7);
    } },
    national: { w: 38, d: 34, nw: 52, nd: 54, az: 0, pitch: 34, s: .36, sun: [.8, -.3, 1, 1.9, .95, 1.2, 1.5, 0xd8e4f6], th: .22, f(K, v) {   // (the arena: a striped vault; the three stages of the cars in front; nw, nd, pitch, sun, th: the close view as its picture)
      if (v === 1) return nationalNear(K);
      K.ar(0, 0, 36, 32, [.62, .64, .66]); for (let i = 0; i < 6; i++) K.bx(0, 0, -3 - i * 1.9, 28, 1.2 + i * 1.1, 1.9, i % 2 ? [.82, .84, .92] : WH);   // (the plan: a white curved grandstand under a sweeping striped canopy)
      K.bx(0, 0, -14.6, 29, 9.4, 1.2, WH); for (const x of [-14.4, 14.4]) { K.bx(x, 0, -8.6, .6, 7.4, 12, WH); K.bx(x * .96, 0, -1.6, .4, 11.6, .4, STEEL); }
      K.rot(0, 0, 0, () => { for (let i = 0; i < 14; i++) { const x = -14.7 + i * 2.1, f = (j) => 9.6 + Math.sin(j / 14 * PI) * 2.2, a = f(i), b = f(i + 1); K.face([[x, a + 2.6, -1], [x + 2.1, b + 2.6, -1], [x + 2.1, b, -15.4], [x, a, -15.4]], [0, .98, .2], i % 2 ? [.86, .84, .95] : WH); K.face([[x, a + 1.9, -.95], [x + 2.1, b + 1.9, -.95], [x + 2.1, b + 2.6, -.95], [x, a + 2.6, -.95]], [0, 0, 1], PURP); } }); K.bx(0, 0, .3, 8, 3.4, .8, PURP, WH);
      for (let i = 0; i < 3; i++) { const x = -10 + i * 10; K.bx(x, 0, 8, 8, .6, 7, [.5, .74, .9], WH); K.cy(x, .6, 8, 2.8, .2, LAWN, 12); K.car(x, 8, .5, CAR[[2, 4, 0][i]]); }
      K.bx(0, 0, 15.5, 36, .6, .6, SBLUE);
      if (v !== 3) { K.van(14, 3, 0, WH); K.lamp(-17, 14, 5); K.lamp(17, 14, 5); K.flag(-15, 2, 6, PURP); K.flag(15, 2, 6, PURP);
        for (const [x, z] of [[-15, 12], [-5, 12.6], [5.5, 12.2], [15.5, 11.6], [10, 4.2], [-6, 3.6], [-1, 4.4]]) K.man(x, z); }
    } },
    raceweek: { w: 60, d: 38, az: 43, dx: 6.5, s: .36, nw: 60, nd: 44, pitch: 25, sun: [.85, .25, 1.1, 1.9, .95, 1.2, 1.5, 0xd8e4f6], th: .22, f(K, v) {   // (the plan: a white vaulted hall end on, the paddock, the screen, a tower on the right; nw, nd, pitch, sun, th: the close view as its picture)
      if (v === 1) return raceWeekNear(K);
      K.ar(0, 0, 58, 36, LPAVE); K.ar(-2, 6, 20, 8, ASPH); K.ar(-20, 12, 14, 10, LAWN); K.ar(14, 14, 14, 8, DLAWN);
      K.rot(-19, -7, PI / 2, () => K.vault(-19, 0, -7, 18, 7.5, WH, 10, [.9, .91, .93], (i) => i % 3 ? WH : [.84, .86, .9]));
      K.bx(-19, 0, 2.1, 7, 4.8, .2, [.3, .32, .38]); K.bx(-19, 4.8, 2.1, 7.6, .5, .3, MAG);
      K.bx(6, 0, -7, 8, 3, 5, WH, PINK); K.bx(6, 1.2, -4.45, 6.6, 1.2, .1, GLS); K.bx(-4, 0, -9, 7, 2.6, 4, PINK, WH);
      K.bx(12, 0, -14, .5, 6, .5, DSTEEL); K.bx(12, 6, -14, 12, 7, .5, [.16, .17, .2]); K.bx(10, 7, -13.7, 5, 5, .1, PINK); K.bx(15, 7.4, -13.7, 3.6, 1, .1, PINK); K.bx(15, 9, -13.7, 3.6, 1, .1, WH); K.bx(15, 10.6, -13.7, 3.6, 1, .1, PINK);
      for (const x of [4, 20]) { K.bx(x, 0, -14, .15, 12, .15, STEEL); for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) K.bx(x + .3 + i * .7, 9 + j * .8, -14, .7, .8, .05, (i + j) % 2 ? WH : [.1, .1, .12]); }
      K.cy(25, 0, -6, 2, 11, OFF, 8); K.cy(25, 11, -6, 3, 2.2, LGLS, 8, WH); K.cy(25, 13.2, -6, .15, 2, STEEL, 4); K.bx(14, 0, -5, 7, 3.6, 5, OFF, STEEL); K.bx(14, 3.2, -2.45, 7, .5, .1, MAG);
      for (const s of [-1, 1]) K.bx(1 + s * 4, 0, 2, 1.2, 6.5, 1.2, MAG); K.bx(1, 6.5, 2, 9.2, 1.4, 1.4, MAG, WH);
      K.stripes(0, 9.5, 18, 1.2, 12, MAG, true); K.stripes(-2, 2.4, 18, 1.2, 12, WH, true);
      K.bx(10, 0, 6, 8, 1.2, 4, WH, PINK); K.bx(10, 1.2, 6, 8, .2, 4, MAG);
      for (const [x, z] of [[-6, 13], [0, 14]]) { K.bx(x, 2.6, z, 4.2, .4, 4.2, MAG); for (const [a, b] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) K.bx(x + a * 1.9, 0, z + b * 1.9, .15, 2.6, .15, STEEL); }
      for (const [x, z] of [[-21, 14], [-17, 16], [-19, 11]]) { K.cy(x, 0, z, .1, 2, WH, 4); K.cy(x, 2, z, 1.2, .15, PINK, 8); }
      K.van(-6, -15, 0, [.9, .45, .75], 7); K.bx(16, 0, 10, 7, 2.6, 2.4, WH);
      K.tent(23.5, 6, 4.4, PINK); K.tent(23.5, 12, 4.4, WH); K.tent(9, 15, 4, PINK);
      if (v !== 3) { for (let i = 0; i < 5; i++) K.car(-8 + i * 3.2, 6 + (i % 2) * 2.4, .1, [PINK, TEAL, WH, PINK, CAR[1]][i], 3.6); K.lamp(-8, 3, 5);
        for (const [x, z] of [[-2, 3.6], [4, 4.2], [12, 9.6], [-12, 4], [19.5, 3], [20, 9], [-14, 15], [3, 16]]) K.man(x, z); }
      K.fence(29, 19, 29, -19); K.fence(-29, 19, 29, 19); K.pn(28, -14, .8); K.pn(28, 2, .7); K.tr(-26, 8, .8); K.tr(4, 17, .8);
    } },
    atlascup: { w: 46, d: 42, nw: 52, nd: 48, az: 45, pitch: 28, s: .37, sun: [.85, .25, 1.1, 1.9, .95, 1.2, 1.5, 0xd8e4f6], th: .22, f(K, v) {
      if (v === 1) return atlasCupNear(K);   // (the close view: its own, as its plan's picture; nw, nd, az, pitch, sun, th: as the picture)
      K.ar(0, 0, 44, 40, LPAVE); K.ar(-14, 12, 14, 12, PAVE);
      K.cy(4, 0, -4, 11, 4.4, OFF, 20, WH); K.cy(4, 1.2, -4, 11.1, 2.8, GLS, 20, WH);
      K.lathe(4, 4.4, -4, [[12.4, 0], [12.4, .8], [11.2, 2.2], [8, 3.8], [4, 4.7], [0, 5]], 24, WH, (i) => i % 2 ? [.8, .83, .87] : WH);
      K.cy(4, 9.2, -4, 1.6, .7, STEEL, 10); K.lathe(4, 9.9, -4, [[1.5, 0], [.8, .6], [0, .8]], 10, WH);
      K.bx(-4, 0, 4, 6, 8, 4, WH); K.bx(-4, 0, 6.05, 3.6, 5.4, .1, [.75, .6, .35]); K.bx(-6.6, 1, 6.05, .8, 5, .12, SBLUE); K.bx(-1.4, 1, 6.05, .8, 5, .12, SBLUE);
      K.rot(-10, 12, -.35, () => { for (let i = 0; i < 6; i++) K.bx(-10, 0, 8 + i * 1.6, 12, 2.2 - i * .36, 1.6, i % 2 ? WH : LPAVE); K.ar(-10, 12, 4, 9, SBLUE, 2.3, 0); });
      K.van(-16, -2, -.2, WH, 7); K.van(4, 15, .3, WH, 8); K.bx(14, 0, 10, 6, 2.2, 3, OFF, STEEL); K.bx(16, 0, -14, 4, 2, 4, WH, STEEL);
      for (const [x, z] of [[-20, -14], [-12, 20], [20, -16], [16, 20]]) { K.bx(x, 0, z, .5, 18, .5, STEEL); K.bx(x, 17.6, z, 2, 2, .3, [.95, .95, .88]); }
      if (v !== 3) { K.car(-20, 10, .2, CAR[0]); K.car(-14, 18, -.2, CAR[1]); K.car(10, 20, .3, CAR[0]); for (const [x, z] of [[14, 3], [17, 5]]) { K.cy(x, 0, z, .08, 2, WH, 4); K.cy(x, 2, z, 1, .15, SBLUE, 8); } }
      for (let i = 0; i < 6; i++) K.pn(-2 + i * 4, 18, .55); for (const [x, z] of [[-21, 2], [-20, -6], [20, 4], [-8, -18]]) K.tr(x, z, .7);
    } },
    elite: { w: 30, d: 28, nw: 36, nd: 34, az: 45, pitch: 33, s: .4, sun: [.85, .25, 1.1, 1.9, .95, 1.2, 1.5, 0xd8e4f6], th: .22, f(K, v) {
      if (v === 1) return eliteNear(K);   // (the close view: its own, as its plan's picture; nw, nd, az, pitch, sun, th: as the picture)
      K.ar(-2, 7, 26, 10, ASPH); K.ar(9, 9, 9, 8, DASPH); K.ar(-11, -4, 7, 14, LAWN);
      K.bx(2, 0, -2, 18, 5, 11, OFF, PAVE); K.bx(2, 1, -2, 18.2, 2.6, 11.2, LGLS); K.ar(-2, -4, 6, 4, LAWN, 5.06);
      K.bx(2, 5, -4, 7, 30, 6, [.26, .44, .64]); for (let i = 0; i < 10; i++) K.bx(2, 6.5 + i * 2.8, -4, 7.2, .35, 6.2, WH); K.bx(2, 34.6, -4, 7.2, 4, 6.2, WH, PAVE);
      K.bx(-5, 0, 7, 8, .25, 4, PAVE); K.bx(-5, 2.8, 7, 9, .4, 4.6, WH); K.cy(-8, 0, 12, 3.6, .15, PAVE, 14); K.cy(-8, .15, 12, 1.6, .5, LAWN, 10);
      K.bx(-11, 0, -8, 5, .3, 8, SBLUE, [.4, .7, .9]);
      if (v !== 3) { K.car(-8, 12, .6, [.2, .5, .72]); K.car(-4, 10, 0, WH, 4); for (let i = 0; i < 3; i++) K.car(7 + i * 2.5, 9, PI / 2, CAR[[2, 0, 3][i]], 3.6); K.lamp(-13, 6, 4); }
      K.fence(-15, 14, 15, 14, 1, WH); K.fence(-15, 14, -15, -14, 1, WH);
      for (const [x, z, s] of [[-13, -12, .9], [-9, -13, .8], [14, -8, .9], [14, 0, .8], [6, 13, .7], [11, -13, .9]]) K.tr(x, z, s); K.pn(15, -12, .8);
    } },
    circuit: { w: 92, d: 34, az: 40, s: .42, nw: 114, nd: 36, pitch: 32, sun: [.85, .32, .8, 1.9, .95, 1.2, 1.5, 0xd8e4f6], th: .22, f(K, v) {   // (the plan: two blue grandstands under white cantilevered canopies, the long pit building with its tower, the pit lane, the grid, the paddock's tents behind; nw, nd, pitch, sun, th: the close view as its picture)
      if (v === 1) return circuitNear(K);
      K.ar(0, 3.5, 92, 10, ASPH); K.ar(2, -4.2, 44, 3.6, [.44, .45, .48]); K.ar(0, 11, 92, 4.4, LAWN); K.ar(2, -14.5, 56, 6, LPAVE);
      K.ar(0, 8.75, 92, .5, WH, .05); K.stripes(0, 8.75, 92, .5, 46, RED, true);   // (the kerb)
      K.bx(2, 0, -2.3, 44, .9, .3, WH);   // (the pit wall)
      K.bx(2, 0, -9, 42, 3.4, 6, WH, STEEL); for (let i = 0; i < 9; i++) K.bx(-16 + i * 4.5, .1, -5.95, 3.4, 2.7, .1, [.34, .36, .42]);   // (the garages)
      K.bx(2, 3.4, -9.4, 42.2, 2.2, 5.2, GLS, WH); K.bx(2, 5.6, -9.4, 42.4, .35, 5.4, WH);   // (the glazed floor above, its roof)
      K.bx(2, 5.95, -9.8, 5.6, 7.2, 4.4, OFF); K.bx(2, 13.15, -9.8, 6.4, 2.2, 5, GLS); K.bx(2, 15.35, -9.8, 7.6, .5, 6.2, WH); K.bx(2, 15.85, -9.8, 2, 1.2, 2, BLUE);   // (the tower, the race control)
      K.stand(-33, -1.2, 22, 7, BLUE, SBLUE, BLUE); K.stand(35, -1.2, 22, 7, BLUE, SBLUE, BLUE);
      K.bx(-8, 0, .3, .4, 5, .4, STEEL); K.bx(-8, 0, 7, .4, 5, .4, STEEL); K.bx(-8, 4.6, 3.65, .6, .7, 7.1, WH); for (let i = 0; i < 5; i++) K.bx(-7.68, 4.72, 1.4 + i * 1.12, .1, .44, .44, RED);   // (the start's gantry, its lights)
      K.stripes(-8, 3.5, 1.4, 9.6, 10, WH);
      for (let i = 0; i < 6; i++) K.ar(-4.4 + Math.floor(i / 2) * 7 + (i % 2) * 2.6, 1.6 + (i % 2) * 3.6, .3, 2.2, WH, .06);   // (the grid's marks)
      for (const [x, c] of [[-14, WH], [-7, TEAL], [12, YEL], [19, WH]]) K.tent(x, -14.5, 5, c);
      K.truck(-34, -14.2, 0, BLUE, 11); K.truck(36, -14.2, PI, RED, 11);
      if (v !== 3) {
        for (let i = 0; i < 5; i++) K.car(-14 + i * 6, -4.2, 0, CAR[i % 5], 4);
        for (let i = 0; i < 3; i++) K.car(-1.6 + i * 7 + (i % 2) * 2.6, 1.6 + (i % 2) * 3.6, PI, [YEL, CAR[0], SBLUE][i], 4);
        for (const x of [-38, -22, 26, 42]) K.bx(x, 0, 12, 1.4, 1.6, 1.4, WH, STEEL);
        for (const [x, z] of [[-11, -3.2], [-5, -3.4], [7, -3.2], [13, -3.5], [-17, -12.6], [-10, -12.2], [15, -12.4], [4, -13], [1, 3.4], [9.5, 7.2]]) K.man(x, z);
      }
      K.tr(-44, 13, .8); K.pn(44, 13, .8); K.tr(30, 14.5, .9); K.tr(-26, -15.5, .8); K.pn(26, -16, .7);
    } },
    garage: { w: 42, d: 32, az: 45, s: .36, nw: 42, nd: 36, pitch: 24, sun: [.75, .55, .58, 1.9, .95, 1.2, 1.5, 0xd8e4f6], th: .22, f(K, v) {   // (nw, nd: the close view's slab; pitch, sun, th: as its picture)
      if (v === 1) return garageNear(K);
      K.ar(-6, -2, 26, 18, LPAVE); K.ar(4, 10, 32, 10, LAWN); for (let i = 0; i < 5; i++) K.ar(-8 + i * 6, 10, 2.8, 10, DLAWN, .05);
      K.bx(-6, 0, -9, 16, 4.4, 7, OFF, PAVE); K.bx(-6, 3.8, -5.45, 16.2, .6, .2, YEL); K.bx(-6, .1, -5.4, 13, 3.4, .1, [.5, .5, .5]);
      K.ar(-8, -9, 3, 2, LGLS, 4.46); K.ar(-3, -9, 3, 2, LGLS, 4.46);
      K.bx(10, 0, -6, 12, 6.6, 9, WH); K.bx(10, 3.6, -1.45, 10, 2, .1, GLS); K.bx(10, .6, -1.45, 8, 2.2, .1, WARM); K.bx(5, 0, -6, 2, 6.6, 9.1, [.55, .4, .3]);
      K.rot(10, -6, 0, () => { K.face([[3.5, 6.6, -1], [16.5, 6.6, -1], [16.5, 8.6, -11], [3.5, 8.6, -11]], [0, .98, .2], [.42, .44, .47]); }); for (let i = 0; i < 3; i++) for (let j = 0; j < 2; j++) K.ar(8 + i * 2.6, -7 + j * 2.4, 2.4, 2.2, PANEL, 8.2 - j * .5 + i * 0, 0);
      K.ar(12, 2, 7, 5, WOOD, .1);
      if (v !== 3) { K.car(-10, 2, .5, YEL, 3.6); K.car(-6, -7, 0, RED, 3.6); K.car(0, 3, .2, CAR[2], 3.8); K.cy(12, 0, 2, .08, 2.2, WH, 4); K.cy(12, 2.2, 2, 1.2, .15, WH, 8); K.lamp(-16, -14, 5);
        K.bx(-1.5, 0, -4.6, .9, 1, .5, RED); for (const [x, z] of [[-3.4, -3.6], [-8.5, -3.8], [13.6, 3.6], [10.6, 3.2], [-13, 5]]) K.man(x, z); }
      K.hedge(-20, -16, 8, -16); K.fence(-21, -6, -21, 16, 1.2, WH); K.fence(-21, 16, 21, 16, 1.2, WH); K.bx(-12, 0, -2, 7, 1, 1, HEDGE);
      for (const [x, z, s] of [[-16, -12, 1], [2, -18, 1.1], [8, -18, 1], [19, -8, 1.2], [8, 14, .7], [19, 2, .9]]) K.tr(x, z, s); K.pn(17, -14, .9);
    } },
    // the huts on top of the mountain roads (6. 12., A: ~1.6x the old hut; no slab: on the land, on a stone plinth)
    rally: { w: 26, d: 20, az: 25, s: .38, dz: 1.5, hut: 1, f(K, v) {   // a guesthouse with a balcony
      const ST = [.55, .53, .5];
      K.bx(0, -6, -2, 13, 6.8, 9.4, ST); K.bx(0, .8, -2, 12.6, 2.6, 9, OFF); K.bx(0, 3.4, -2, 12.7, 2.8, 9.1, [.5, .33, .22]); K.gb(0, 6.2, -2, 14.4, 11, 4.6, ROOF, 0, [.5, .33, .22]);
      K.bx(0, 8.4, -4, 2.4, 1.2, 1.6, ROOF); K.bx(-3, 9, -5.8, .9, 2.6, .9, DSTEEL);
      K.bx(0, 3.3, 3.2, 13, .25, 1.6, WOOD); K.bx(0, 3.55, 3.95, 13, .9, .12, WOOD);
      for (const x of [-4.5, -1.5, 1.5, 4.5]) { K.bx(x, 1.6, 2.72, 1.1, 1.3, .1, GLS); K.bx(x - .85, 1.6, 2.72, .45, 1.3, .1, [.3, .5, .3]); K.bx(x + .85, 1.6, 2.72, .45, 1.3, .1, [.3, .5, .3]);
        K.bx(x, 4.4, 2.72, 1.1, 1.2, .1, GLS); K.bx(x, 4.45, 3.9, 1.2, .3, .3, [.86, .36, .5]); }
      K.bx(0, .8, 2.75, 1.6, 2.2, .1, WOOD); K.bx(0, 0, 3.6, 3, .8, 1.6, ST);
      if (v !== 3) { K.bx(-8.5, 0, 0, 1.8, .9, 4, WOOD); K.bx(5, 0, 7, 3, .8, 1, WOOD); K.cy(8, 0, 6, .08, 2.4, WH, 4); K.lathe(8, 2.2, 6, [[2, 0], [0, .8]], 8, [.9, .32, .28]);
        K.bx(7.5, 0, 7.6, 2.6, .8, 1, WOOD); K.bx(-6, 0, 7.5, .15, 2.2, .15, WOOD); K.bx(-5.4, 1.8, 7.5, 1.4, .3, .1, YEL);
        for (const [x, c] of [[-3, PINK], [-2.2, YEL], [-1.4, MAG]]) K.cy(x, 0, 6.5, .35, .6, c, 6); }
      K.tr(-10, -8, .8); K.pn(10, -8, .8);
    } },
    openroads: { w: 34, d: 22, az: 20, s: .38, dx: 8, dz: -1.5, hut: 1, f(K, v) {   // a mountain hut with a terrace and a car park
      const ST = [.5, .49, .47], LOG = [.5, .33, .22];
      K.bx(-6, -6, -2, 13, 9, 9.4, ST); K.bx(-6, 3, -2, 12.6, 3.6, 9, LOG); K.gb(-6, 6.6, -2, 14.4, 11, 4.4, ROOF, 0, LOG);
      K.bx(-3, 8.6, -4, 1, 1.6, 1, ST); K.cy(-10, 6.6, -4, .1, 6, DSTEEL, 4); K.bx(-10, 11, -4, 1.4, .1, .1, DSTEEL);
      K.bx(-6, 0, 4.2, 10, 3, 3.4, [.25, .28, .3]); K.bx(-6, .4, 5.95, 9, 2.2, .1, GLS);
      K.bx(-6, 3, 4.2, 10.4, .3, 3.8, WOOD); K.fence(-11.2, 6.1, -.8, 6.1, 1, WOOD); K.fence(-11.2, 2.4, -11.2, 6.1, 1, WOOD); K.fence(-.8, 2.4, -.8, 6.1, 1, WOOD);
      for (const x of [-10, -7, -4, -1.5]) K.bx(x, 4.2, 2.75, 1.1, 1.2, .1, GLS);
      K.ar(8, 0, 13, 11, ASPH, .05); for (const x of [4, 7, 10, 13]) K.ar(x - 1.5, 0, .15, 9, WH, .07);
      K.ar(8, -6, 14, 1, [.88, .88, .86], .1); K.ar(8, 6, 14, 1, [.88, .88, .86], .1);
      if (v !== 3) { K.car(4, -2.5, Math.PI / 2, RED, 3.8); K.car(7, -2.5, Math.PI / 2, SBLUE, 3.8); K.car(10, -2.5, Math.PI / 2, YEL, 3.8); K.car(7, 2.5, Math.PI / 2, CAR[0], 3.8); K.car(10, 2.5, Math.PI / 2, SBLUE, 3.8);
        K.bx(-14, 0, 6, .15, 2.2, .15, WOOD); K.bx(-13.4, 1.8, 6, 1.4, .3, .1, YEL); K.bx(-9, 0, 7.4, 2.6, .8, .8, WOOD); }
      K.pn(15, -9, .8); K.pn(-14, -8, .9);
    } },
    snow: { w: 26, d: 22, az: 30, s: .38, dz: 1.5, hut: 1, f(K, v) {   // a log cabin in the snow
      const LOG = [.48, .3, .2], SN = [.95, .96, .98];
      K.lathe(0, -.2, 0, [[13, 0], [12, .5], [8, .9], [0, 1]], 14, SN);
      K.bx(0, -6, -1, 11, 6.6, 8, [.5, .49, .47]); K.bx(0, .6, -1, 10.6, 3.8, 7.6, LOG);
      for (let y = 1; y < 4.4; y += .8) { K.bx(0, y, 2.84, 10.8, .12, .1, [.36, .22, .14]); K.bx(-5.36, y, -1, .1, .12, 7.8, [.36, .22, .14]); }
      K.gb(0, 4.4, -1, 12.4, 9.6, 4, SN, 0, LOG); K.bx(2.5, 6.8, -3, 1, 2.2, 1, DSTEEL);
      K.bx(-2.5, 1.6, 2.86, 1.6, 1.3, .1, [.95, .8, .45]); K.bx(2.5, 1.6, 2.86, 1.6, 1.3, .1, [.95, .8, .45]);
      K.bx(0, .6, 3.6, 3.4, .3, 2, WOOD); K.gb(0, 3, 3.8, 3.6, 2.2, 1, SN, Math.PI / 2, WOOD); K.bx(0, .6, 2.86, 1.2, 2.2, .1, [.36, .22, .14]);
      if (v !== 3) { K.cy(-5, 0, 6, .08, 2.6, DSTEEL, 4); K.bx(-5, 2.6, 6, .5, .4, .5, YEL); K.bx(-7.5, 0, 1, 1.6, 1.2, 3, LOG, SN);
        K.lathe(2.5, 9.2, -3, [[.6, 0], [.9, 1.4], [.4, 3]], 5, [.82, .82, .84]); }
      K.pn(-10, -7, .9); K.pn(9, -8, .7); K.pn(10, 6, .6);
    } },
    // STREET RACE (8. 12., the plan): no complex of its own: the road with its kerbs and cars (the world draws them), the lamps and a small house at the start
    street: { w: 30, d: 14, az: 20, dz: -1.2, f(K, v) {
      K.bx(5, 0, -4, 4, 2.6, 3, OFF, ROOF); K.gb(5, 2.6, -4, 4.4, 3.4, 1.2, ROOF, 0, OFF); K.bx(5, 1, -2.46, 2.6, .9, .1, GLS);
      if (v !== 3) { for (const [x, z] of [[-12, -3], [-3, -6], [12, -6], [-8, 5], [4, 5]]) K.lamp(x, z, 4.5); K.flag(9, -4, 6, RED); }
      for (const [x, z] of [[-13, -6], [0, -7], [13, 2], [-2, 6]]) K.tr(x, z, .8);
    } },
    // AIRFIELD (13. 12., the close view only, as the plan's picture docs/kariera-atlas/airfield.webp, in CLUB's manner; the map's airfield is the
    // world's own, js/kariera-atlas-svet.js): the runway, the taxiway, the helipad with its helicopter, the trees, the lake's shore (see airfieldNear)
    airfield: { w: 64, d: 44, nw: 72, nd: 34, az: -25, pitch: 36, s: .4, near: 1, sun: [.85, .25, 1.1, 1.9, .95, 1.2, 1.5, 0xd8e4f6], th: .22, f: (K) => airfieldNear(K) },   // (the close view only; nw, nd, az, pitch, sun, th: as its picture)
    // TRUCK DEPOT (13. 12., the close view only, as the plan's picture docs/kariera-atlas/truck-depot.webp, in CLUB's manner): the hall with
    // its doors, the office at its end, the car park, the barrier and the gatehouse, two rows of vehicles (see truckNear)
    truck: { w: 66, d: 44, nw: 68, nd: 36, az: -3, pitch: 38, s: .4, near: 1, sun: [.85, .25, 1.1, 1.9, .95, 1.2, 1.5, 0xd8e4f6], th: .22, f: (K) => truckNear(K) },   // (the close view only; nw, nd, az, pitch, sun, th: as its picture)
  };
  const ALL = Object.keys(EL), IDS = ALL.filter(id => !EL[id].near), NEAR = ALL.filter(id => !EL[id].hut);   // (near: the close view only, not on the map)

  // one mesh of all the dioramas; pl: the places (x, y, z in the world); hAt(x, z): the land
  function build(T3, places, hAt, opt) {
    const v = (opt && opt.v) || 1, K = kit(), top = {}, info = {}, bases = [];
    for (const id of (opt && opt.all ? ALL : IDS)) {
      const pl = places.find(p => p.id === id); if (!pl) continue;
      const e = EL[id], k = e.s || .32, cx = pl.x + (e.dx || 0), cz = pl.z + (e.dz || 4.5), W = (v === 1 && e.nw) || e.w, D = (v === 1 && e.nd) || e.d;   // (nw, nd: the close view's own slab)
      let mx = -1e9, mn = 1e9;
      for (let i = -1; i <= 1; i += .5) for (let j = -1; j <= 1; j += .5) { const hh = hAt(cx + i * W / 2 * k, cz + j * D / 2 * k); mx = Math.max(mx, hh); mn = Math.min(mn, hh); }
      let base = v === 2 ? hAt(cx, cz) + .08 : mx + .25, o0 = K.P.length / 3;
      K.set({ x: cx, y: base, z: cz, c: 1, s: 0, k });
      if (e.hut) { base = mx + .05; K.set({ x: cx, y: base, z: cz, c: 1, s: 0, k }); }   // (the huts: on the land, their plinths reach down the slope)
      else if (v !== 2) K.slab(W, D, null, opt && opt.flat ? 0 : (base - mn) / k + 1.5, v === 1 && e.th);   // (flat: the close view's slab on a flat lawn, no earth under it)
      K.lod(opt && opt.far && opt.far(pl)); e.f(K, v); K.lod(false);
      while (bases.length < K.P.length / 3) bases.push(base);
      let ty = base; for (let i = o0 * 3 + 1; i < K.P.length; i += 3) ty = Math.max(ty, K.P[i]);
      top[id] = { x: cx, y: ty, z: cz }; info[id] = { verts: K.P.length / 3 - o0, base, k, x: cx, z: cz, rise: mx - mn, w: W * k, d: D * k, az: e.az, pitch: e.pitch || 38, sun: e.sun, th: (v === 1 && e.th) || .6 };
    }
    {   // (the plan's palette over the vertex colours; the cars keep their light colours)
      const kp = new Uint8Array(K.C.length / 3); for (let i = 0; i < K.KR.length; i += 2) kp.fill(1, K.KR[i], K.KR[i + 1]);
      for (let i = 0, o = 0; i < kp.length; i++, o += 3) { const c = tone(K.C[o], K.C[o + 1], K.C[o + 2], Math.abs(K.N[o + 1]) > .7, kp[i], v === 2); K.C[o] = c[0]; K.C[o + 1] = c[1]; K.C[o + 2] = c[2]; }
    }
    const g = new T3.BufferGeometry();
    g.setAttribute('position', new T3.Float32BufferAttribute(K.P, 3)); g.setAttribute('normal', new T3.Float32BufferAttribute(K.N, 3));
    g.setAttribute('color', new T3.Float32BufferAttribute(K.C, 3)); g.setIndex(K.I); g.setAttribute('aBase', new T3.Float32BufferAttribute(bases, 1));
    const mat = new T3.MeshLambertMaterial({ vertexColors: true, side: T3.DoubleSide });
    if (K.GL.length) {   // (the lit windows, the close view's only: their own light, as the plan's warm panes; the map has none)
      const gl = new Float32Array(K.P.length / 3); for (let i = 0; i < K.GL.length; i += 2) gl.fill(1, K.GL[i], K.GL[i + 1]);
      g.setAttribute('aGlow', new T3.BufferAttribute(gl, 1)); mat.userData.glow = true;
    }
    mat.onBeforeCompile = (sh) => {   // (the contact shadow: the walls darken down to the ground, as the plan's soft shading; per pixel, no more vertices)
      sh.vertexShader = 'attribute float aBase;\nvarying vec2 vAo;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvAo = vec2(position.y - aBase, abs(normal.y));');
      sh.fragmentShader = 'varying vec2 vAo;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\ndiffuseColor.rgb *= vAo.y > .5 ? 1. : mix(.6, 1., smoothstep(0., .7, vAo.x));');
      if (mat.userData.glow) {   // (aGlow: the pane's colour as its own light, over the sun's and the sky's)
        sh.vertexShader = 'attribute float aGlow;\nvarying float vGlow;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = aGlow;');
        sh.fragmentShader = 'varying float vGlow;\n' + sh.fragmentShader.replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\ntotalEmissiveRadiance += vGlow * GLOW * diffuseColor.rgb;');
        sh.fragmentShader = '#define GLOW ' + (mat.userData.glowK || .45).toFixed(3) + '\n' + sh.fragmentShader;
      }
      const ao = mat.userData.ao;   // (the close view's contact shadows, baked once from above, js/kariera-atlas-blizu.js: the ground darkens by the objects)
      if (ao) {
        sh.uniforms.aoM = { value: ao.tex }; sh.uniforms.aoT = { value: ao.T }; sh.uniforms.aoP = { value: ao.P };
        sh.vertexShader = 'varying vec2 vXZ;\n' + sh.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvXZ = position.xz;');
        sh.fragmentShader = 'uniform sampler2D aoM;\nuniform vec4 aoT;\nuniform vec2 aoP;\nvarying vec2 vXZ;\n' + sh.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nif (vAo.y > .5 && vAo.x < aoP.x) diffuseColor.rgb *= 1. - aoP.y * texture2D(aoM, (vXZ - aoT.xy) * aoT.zw).r;');
      }
    };
    const mesh = new T3.Mesh(g, mat); mesh.frustumCulled = false;
    return { mesh, verts: K.P.length / 3, top, info };
  }

  // the places' lots on the land (the world's metres about a place: half sizes, the offset): the ground's picture paints their lawns, soft edged
  const lots = () => IDS.filter(id => !EL[id].hut).map(id => { const e = EL[id], k = e.s || .32; return { id, hw: e.w * k / 2, hd: e.d * k / 2, dx: e.dx || 0, dz: e.dz || 4.5 }; });
  window.AtlasElementi = { build, IDS, NEAR, lots, gnd, mapCol };
})();
