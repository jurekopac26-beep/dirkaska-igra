/* =========================================================================
   WORLD — Pembrey, Wales (theme 'pembrey'): the circuit on the old airfield by the village of Pembrey on Carmarthen Bay (Carmarthenshire),
   its own parts on the shared builder of js/world-rbring.js (World.ext.rbring), loaded before it (index.html). Its look (RB_LOOK.pembrey)
   goes on API.rbLook; World.ext.pembrey builds it with World.ext.rbring. Plan: docs/nove-proge-1-0.md (A4), the track: docs/proge/pembrey.md.
   Its own parts (the builder's hooks LK.woods, LK.extra, LK.pad, LK.lane, LK.fl): the pine plantations of the coast (Corsican pine in
   blocks, birch at their edges: peTreeGeo), gorse in yellow flower in clumps on the rough grass of the old airfield;
   the ground under the whole pit lane level with it; the buildings round the paddock and the marshals' huts round the lap (def.sk.bld:
   OpenStreetMap); the hills of Carmarthenshire and the Gower across the estuary on the horizon (def.far: Riverside's rsFar, Marrakesh's
   too); the Welsh flag among the fans' flags (World.flagMesh's grid); no air show (LK.air false: a club circuit). Only place names on its
   boards (no names of the circuit, its people, races or sponsors).
   ========================================================================= */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api;
  const clamp01 = (v) => Math.max(0, Math.min(1, v));
  const { GB, IChunks, TAU, box, clamp, lerp, nrDist, nrGround, nrLC, nrLCf, nrNear, rng, sstep } = API;
  // the text boards: place names (the village in English and in Welsh, the country in both, the town and the harbour village by it, the
  // county in Welsh), the grandstands' names (def.stands) and the start line's
  const PE_BAN = [['PEMBREY', '#00843d', '#fff', '#d30731'], ['CYMRU', '#d30731', '#fff', '#fff'], ['START · FINISH', '#16181c', '#fff', '#d30731'], ['WALES', '#00843d', '#fff', '#fff'],
    ['PEN-BRE', '#1d3f6e', '#fff', '#d30731'], ['BURRY PORT', '#1d3f6e', '#fff', '#00843d'], ['LLANELLI', '#245a3a', '#fff', '#fff'], ['SIR GÂR', '#245a3a', '#fff', '#d30731']];
  const PE_AT = { num: 0, brake: 0, ban: 3, rbr: 3, spielberg: 4 };   // atlas cells: the braking boards (no turn numbers), the banners
  const PE_SHIRTS = [[0.84, 0.06, 0.16], [0.95, 0.95, 0.93], [0.0, 0.5, 0.25], [0.12, 0.14, 0.2], [0.4, 0.42, 0.46], [0.14, 0.14, 0.16], [0.84, 0.06, 0.16], [0.2, 0.3, 0.5],
    [0.98, 0.82, 0.12], [0.9, 0.9, 0.88], [0.5, 0.42, 0.32], [0.3, 0.5, 0.75]];   // the fans' shirts: the national red, white and green, navy, grey and black, a daffodil yellow, a few others
  // the Welsh flag: white over green, the red dragon passant across both (its body, legs, wings, tail and head as outlines, in the flag's height; World.flags' 'poly')
  const WL_DRAGON = [
    [0.358, 0.356, 0.4, 0.377, 0.445, 0.515, 0.478, 0.56, 0.526, 0.602, 0.601, 0.638, 0.905, 0.629, 1.019, 0.65, 1.091, 0.632, 1.121, 0.548, 1.079, 0.5, 1.025, 0.476, 0.713, 0.467, 0.577, 0.44, 0.466, 0.302, 0.427, 0.287, 0.364, 0.296],
    [0.379, 0.284, 0.205, 0.266, 0.157, 0.29, 0.193, 0.32, 0.283, 0.326, 0.199, 0.374, 0.265, 0.38, 0.409, 0.362],
    [0.361, 0.29, 0.391, 0.212, 0.409, 0.272, 0.451, 0.224, 0.451, 0.296, 0.493, 0.278, 0.481, 0.338],
    [0.217, 0.32, 0.163, 0.332, 0.121, 0.314, 0.082, 0.335, 0.124, 0.326, 0.169, 0.344, 0.217, 0.332],
    [0.511, 0.524, 0.436, 0.566, 0.367, 0.527, 0.289, 0.551, 0.301, 0.581, 0.355, 0.569, 0.427, 0.629, 0.535, 0.632],
    [0.544, 0.623, 0.577, 0.713, 0.517, 0.815, 0.541, 0.833, 0.631, 0.734, 0.646, 0.605],
    [0.944, 0.554, 0.893, 0.68, 0.899, 0.725, 0.923, 0.761, 0.884, 0.812, 0.908, 0.836, 0.965, 0.767, 0.956, 0.704, 1.052, 0.638],
    [1.013, 0.644, 1.106, 0.707, 1.103, 0.773, 1.154, 0.836, 1.178, 0.812, 1.145, 0.77, 1.169, 0.68, 1.115, 0.56],
    [0.625, 0.5, 0.674, 0.296, 0.637, 0.152, 0.74, 0.182, 0.794, 0.236, 0.866, 0.152, 0.926, 0.2, 0.95, 0.272, 1.046, 0.218, 1.052, 0.317, 0.908, 0.488],
    [1.076, 0.62, 1.211, 0.608, 1.292, 0.542, 1.304, 0.494, 1.277, 0.425, 1.241, 0.398, 1.184, 0.398, 1.172, 0.356, 1.226, 0.305, 1.319, 0.272, 1.313, 0.248, 1.241, 0.269, 1.178, 0.302, 1.142, 0.341, 1.142, 0.389, 1.16, 0.422, 1.244, 0.446, 1.259, 0.494, 1.247, 0.521, 1.184, 0.551, 1.076, 0.536],
    [1.292, 0.194, 1.436, 0.224, 1.328, 0.326, 1.346, 0.266]];
  const WL = { grid: [[0, 1], [0, 0.5, 1], [[[0.96, 0.96, 0.95]], [[0.0, 0.6, 0.29]]]], sym: WL_DRAGON.map(p => ['poly', [0.83, 0.04, 0.13], p]) };

  // the crowns and the grass, Pembrey's own shapes (the user's choice of 23. 12. 2026: »šopi in drevesa preoblikovani samo na Pembreyju«)
  // a clump of a crown: two uneven rings (n points at its widest, m over them), a nearly flat top and an underside drawn in to a point, light on top and dark
  // under it, with smooth normals: unequal in every direction, so its outline is foliage's and neither a ball's nor a cone's. r: its radius, up: its height
  // over the rim; sp: with an underside (not for the far trees)
  function peGruda(g, cx, cy, cz, r, up, n, m, col, R, sp, lis) {   // (lis: leaves, its shade uneven from point to point by lis, no draw from R: a core that reads as foliage, not as a smooth ball)
    const a0 = R() * TAU, inn = [cx, cy + up * 0.35, cz], C = (k) => [col[0] * k, col[1] * k, col[2] * k], L = (c, p) => { if (!lis) return c; const f = 1 + lis * (2 * API.crH(Math.round(p[0] * 997), Math.round(p[1] * 613), Math.round(p[2] * 1301)) - 1); return [c[0] * f, c[1] * f, c[2] * f]; };
    const N = (p) => { const x = (p[0] - cx) / r, y = 0.25 + (p[1] - cy) / up * 0.8, z = (p[2] - cz) / r, l = Math.hypot(x, y, z) || 1; return [x / l, y / l, z / l]; };
    const ring = (c, k0, y, rad) => { const o = []; for (let k = 0; k < c; k++) { const a = a0 + k0 + (k + (R() - 0.5) * 0.5) / c * TAU, q = r * rad * (0.78 + R() * 0.44); o.push([cx + Math.cos(a) * q, cy + up * (y + (R() - 0.5) * 0.3), cz + Math.sin(a) * q]); } return o; };
    const lo = ring(n, 0, sp ? 0.36 : 0.12, 1), hi = ring(m, 0.3, 0.88, 0.58), bot = [cx, cy, cz], cB = C(0.55), cL = C(0.86), cH = C(1.22), tri = (a, b, c, ca, cb, cc) => g.triON(a, b, c, N(a), N(b), N(c), inn, L(ca, a), L(cb, b), L(cc, c));
    for (let a = 0, b = 0; a < n || b < m;) {   // (the band between the rings: whichever ring is behind steps on)
      const A = lo[a % n], B = hi[b % m];
      if (b >= m || (a < n && (a + 0.5) / n <= (b + 0.5) / m)) { a++; tri(A, lo[a % n], B, cL, cL, cH); } else { b++; tri(A, hi[b % m], B, cL, cH, cH); }
    }
    for (let k = 1; k < m - 1; k++) tri(hi[0], hi[k], hi[k + 1], cH, cH, cH);
    if (sp) for (let k = 0; k < n; k++) { const A = lo[k], B = lo[(k + 1) % n]; g.triON(A, B, bot, N(A), N(B), [0, -1, 0], inn, cL, cL, cB); }
  }
  // a crown of loose foliage: a small dark core (peGruda) and round it n separate three-cornered sprays, spread evenly over an uneven egg, each turned and
  // tilted its own way and its own shade, light on top and dark below: the outline is ragged and the sky shows through at the rim. r, up: half the width
  // and half the height of the egg about (cx, cy, cz); q: the size of a spray
  function peKrosnja(g, cx, cy, cz, r, up, n, q, col, R, igl) {   // (igl: a pine's needles, »Videz, 10. krog«: each spray long and narrow, pointing out and up, round a smaller core, instead of a broad flat plate)
    const jd = igl ? 0.86 : 1, js = igl ? 0.8 : 0.6; peGruda(g, cx, cy - up * 0.7 * jd, cz, r * 0.72 * jd, up * 1.45 * jd, 5, 3, [col[0] * js, col[1] * js, col[2] * js], R, true, igl ? 0.4 : 0);   // (»Videz, 12. krog«: a pine's core fuller and lighter, its sprays a third smaller: from near they were big flat blades round a dark middle)
   
    const a0 = R() * TAU, inn = [cx, cy - up * 0.3, cz];
    for (let k = 0; k < n; k++) {
      const v = 1 - (k + 0.5) / n * 1.72, h = Math.sqrt(Math.max(0, 1 - v * v)), a = a0 + k * 2.39996 + (R() - 0.5) * 0.4, e = (0.84 + R() * 0.3) * (igl ? 0.86 : 1);   // (from the top down to under the widest part)
      const N = [Math.cos(a) * h, v, Math.sin(a) * h], C = [cx + N[0] * r * e, cy + v * up * e, cz + N[2] * r * e];
      const U = [-Math.sin(a), 0, Math.cos(a)], W = [-Math.cos(a) * v, h, -Math.sin(a) * v], t0 = R() * TAU, sh = (igl ? 0.88 + 0.16 * v : 0.72 + 0.3 * v) + (R() - 0.5) * 0.34, nn = [N[0] * 0.75, 0.35 + N[1] * 0.65, N[2] * 0.75];
      const P = [0, 1, 2].map((i) => { const t = t0 + (i + (R() - 0.5) * 0.5) / 3 * TAU, d0 = q * (0.75 + R() * 0.55), o0 = (R() - 0.6) * q * 0.7, tip = igl && !i, d = igl ? d0 * (tip ? 1.25 : 0.62) : d0, o = tip ? q * 0.45 : o0, x = Math.cos(t) * d, y = Math.sin(t) * d; return [0, 1, 2].map((m) => C[m] + U[m] * x + W[m] * y + N[m] * o); });
      const wm = 0.5 + 0.5 * Math.sin(k * 7.31 + n), c = [0, 1, 2].map((i) => { const y = clamp01((P[i][1] - cy) / up * 0.5 + 0.5), f = 0.62 + 0.85 * y + (i ? 0 : 0.5); return [col[0] * sh * f * (1 + 0.16 * wm + 0.1 * y), col[1] * sh * f, col[2] * sh * f * (1 - 0.14 * wm)]; });   // (»Videz, 11. krog«: each vertex by its height in the crown, the needles' tips lit, some sprays olive, others bluer; one flat tone to a spray before, which read as big dark triangles)
      g.triON(P[0], P[1], P[2], nn, nn, nn, inn, c[0], c[1], c[2]);
    }
  }
  // unit trees (height 1): 0 the Corsican pine of the plantations: a long bare grey-brown trunk, a broad uneven crown of dark needles in the
  // top half; 1 the silver birch: a slim white trunk, a tall narrow crown, lighter; far: one plain clump, no underside
  function peTreeGeo(kind, far) {
    const g = new GB(), R = rng(9680 + kind * 2 + (far ? 1 : 0)), rs = API.ROCK_SMOOTH, fino = API.LOD.tier > 1; API.ROCK_SMOOTH = true;   // (fino, »Videz, 13. krog«: on VISOKA the few trees that stand alone, the birch and the low pine, in twice the sprays and smaller ones: a few big flat plates before)
    if (kind === 2) {   // (»Videz, 7. krog«: the pine standing alone on the open land, a pole with a ball on it before: low, the trunk leaning off the bay's wind, three uneven storeys of crown reaching low on the lee side)
      const c = [0.235, 0.29, 0.145];
      API.cyl(g, 0, -0.02, 0, 0.026, 0.42, 4, [0.4, 0.35, 0.3], null, 0.016);
      if (far) { peGruda(g, 0.02, 0.4, -0.02, 0.27, 0.5, 6, 4, c, R, false); }
      else { const d = fino ? 2 : 1, f = fino ? 0.74 : 1; peKrosnja(g, -0.04, 0.5, 0.05, 0.2, 0.17, 32 * d, 0.075 * f, c, R, true); peKrosnja(g, 0.1, 0.64, -0.03, 0.22, 0.17, 38 * d, 0.078 * f, c, R, true); peKrosnja(g, 0.02, 0.82, -0.01, 0.16, 0.14, 26 * d, 0.068 * f, c, R, true); }
    } else if (kind === 0) {
      const c = [0.19, 0.285, 0.165];
      API.cyl(g, 0, -0.02, 0, 0.018, 0.8, 3, [0.4, 0.35, 0.3], null, 0.009);
      if (far) peGruda(g, 0.01, 0.6, -0.01, 0.2, 0.36, 6, 4, c, R, false);
      else peKrosnja(g, 0.01, 0.73, -0.01, 0.19, 0.2, 40, 0.085, c, R, true);
    } else {
      const c = API.peJesen ? [0.56, 0.47, 0.13] : [0.29, 0.42, 0.16];   // (yellow in October)
      API.cyl(g, 0, -0.02, 0, 0.016, 0.8, 3, [0.78, 0.78, 0.74], null, 0.005);
      if (far) peGruda(g, 0, 0.34, 0, 0.16, 0.64, 6, 4, c, R, false);
      else { const d = fino ? 2.5 : 1, f = fino ? 0.6 : 1; peKrosnja(g, 0.015, 0.5, 0.01, 0.2, 0.25, 34 * d, 0.062 * f, c, R); peKrosnja(g, -0.01, 0.76, -0.01, 0.135, 0.21, 24 * d, 0.056 * f, c, R); }   // (»Videz, 8. krog«: broad below, narrowing to the top, in smaller sprays; one egg on a bare pole before)
    }
    API.ROCK_SMOOTH = rs; const geo = g.geometry(); geo.computeBoundingSphere(); return geo;
  }
  // a tussock of the coastal grass or the rushes (»Videz, 6. krog«: dense and upright, as on the photographs of the rough grazing; the five wide blades before it
  // lay like a star): three broad dark blades as its body and seven narrow light ones round them, unequal, most upright, some bent over; each seen from the side the cars
  // come from (three from the other side too, for another part of the lap). The same arguments, the same vertices and the same one draw from R as before, so nothing
  // after it moves
  API.peTreeGeo = peTreeGeo;
  API.peSop = (g, x, y, z, w, h, col, R) => {
    const a0 = R() * TAU, T = API.T, LK = API.rbLook.pembrey; if (LK.link && LK.link(x, z, w * 0.5 + 0.2)) return;   // (none on the circuit's other tarmac: »Videz, 10. krog«)
    const q = nrNear(x, z), i = q.i, sd = q.lat > 0 ? 1 : -1;
    const fa = i >= 0 ? Math.atan2(-T.tz[i] * 0.85 - T.nz[i] * sd * 0.5, -T.tx[i] * 0.85 - T.nx[i] * sd * 0.5) : a0;   // (towards the cars as they come)
    const C = (k, l) => [col[0] * k, col[1] * k * (1 + l), col[2] * k], foot = C(0.42, 0.12), mid = C(0.74, 0.04);
    for (let k = 0; k < 10; k++) {
      const u = Math.abs(Math.sin(a0 * 91.7 + k * 12.9898) * 43758.5453) % 1, v = Math.abs(Math.sin(a0 * 57.3 + k * 78.233) * 24634.6345) % 1, body = k < 3, t = body ? (k - 1) * 0.55 : (k - 6) / 3;   // (t: across the tussock, -1..1)
      const a = fa + (k % 4 === 3 ? Math.PI : 0) + (u - 0.5) * 1.1, c = Math.cos(a), s = Math.sin(a), b = body ? Math.min(0.115, w * 0.26) : 0.022 + 0.03 * v;
      const cx = -Math.sin(fa), cz = Math.cos(fa), o = t * w * 0.5 + (v - 0.5) * w * 0.2, d = (u - 0.5) * w * 0.5, X = x + cx * o + Math.cos(fa) * d, Z = z + cz * o + Math.sin(fa) * d;
      const hh = h * (body ? 0.62 + 0.25 * v : 0.8 + 0.5 * v - 0.28 * t * t), l = t * (0.25 + 0.5 * u) * h * (body ? 0.4 : 0.75) + (v - 0.5) * 0.1, m = body ? mid : C(0.98 + 0.26 * u, 0);
      g.triON([X - s * b, y - 0.06, Z + c * b], [X + s * b, y - 0.06, Z - c * b], [X + cx * l, y + hh, Z + cz * l], UP, UP, UP, [X - c * 9, y, Z - s * 9], foot, foot, m);
    }
  };
  const UP = [0, 1, 0];

  // the trees (LK.woods, on the builder's land cover: 0 open, 1 the woods, 2 the fields, 3 built-up): 0 pine (the Corsican pines of the
  // coast's plantations: peTreeGeo above), 1 silver birch; 2-3 the plainer ones far from the road. The woods
  // nearly all pine, birch at their edges; on the open land of the airfield lone birches and low wind-bent pines, birches by the buildings
  const PE_WOODS = {
    n: 3, geo: (k) => peTreeGeo(k % 3, k >= 3),
    cr: [0.28, 0.3, 0.34], p: [0.012, 0.9, 0.004, 0.02],
    pick(cl, R, far, x, z) {
      const r = R(), r2 = R(); let sp, h;
      if (cl === 1) { sp = r < 0.1 ? 1 : 0; h = sp === 0 ? 15 + r2 * 7 : 11 + r2 * 5; }
      else if (cl === 3) { sp = r < 0.75 ? 1 : 0; h = 7 + r2 * 6; }
      else { sp = r < 0.4 ? 1 : 2; h = sp === 2 ? 5.5 + r2 * 4 : 7 + r2 * 5; }   // (on the open land the wind off the bay keeps them low)
      if (far) h *= 1.08;
      return [sp, h, h * (sp === 2 ? 0.95 + r2 * 0.35 : cl === 0 ? 0.85 + r2 * 0.3 : sp === 0 ? 0.58 + r2 * 0.22 : 0.56 + r2 * 0.2)];
    },
  };

  // LK.pad: the ground under the whole pit lane level with it (the builder levels it by the pit building), easing out 10 m past it
  function pePad(pad0) {
    const T = API.T, NRN = API.NRN, pd = T.def.pit, sd = pd && pd[0] < 0 ? -1 : 1;
    return (x, z, h) => {   // (NRN: the nearest road sample of the point being built, its offset and its distance past the barriers: js/world.js nrH)
      h = pad0(x, z, h);
      if (pd && NRN.i >= 0) {
        const s = NRN.i * T.ds, p = T.pitAt(s), q = NRN.lat * sd;
        if (p && q > 0) { const f = sstep(p.o + 14, p.o + 4, q); if (f > 0) h = lerp(h, T.elevAt(API.wrapS(s)).y - 0.14, f); }
      }
      return h;
    };
  }

  // the patches of the ground (dry and damp grass, sand, the pines' needles: js/world-chase-bt39.js, js/world-chase-bt78.js) with a soft edge:
  // in the middle most of their colour, at the rim none, so the grass changes over a metre or two instead of along a hard line. As bt6's
  // soil (the same arguments, the same number of draws from R), in meshes of its own, see-through, one per 512 m. Since »Videz, 6. krog« with a picture of their own:
  // lying bents, with gaps between them, so a patch breaks up into the grass and is no smooth blot; and the pale sandy ones out past the barriers straw-coloured
  // (on the photographs the airfield's old grazing is straw all over, with no bare sand in it)
  function bilkeTex() {   // 256 px = 3.2 m; white to grey, see-through between the bents
    const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d'), r = rng(6113); x.fillStyle = 'rgba(214,214,206,0.3)'; x.fillRect(0, 0, 256, 256); x.lineCap = 'round';
    for (let k = 0; k < 2300; k++) {
      const px = r() * 256, py = r() * 256, a = (r() - 0.5) * 1.5 + (Math.sin(px * 0.049) + Math.cos(py * 0.049)) * 0.7, l = 5 + r() * 12, v = Math.round(150 + r() * 105), dx = Math.cos(a) * l, dy = Math.sin(a) * l;
      x.strokeStyle = `rgba(${v},${v},${v - 8},${(0.35 + r() * 0.5).toFixed(2)})`; x.lineWidth = 0.8 + r() * 1.3;
      for (const ox of [0, px + dx > 256 ? -256 : px + dx < 0 ? 256 : 0]) for (const oy of [0, py + dy > 256 ? -256 : py + dy < 0 ? 256 : 0]) { x.beginPath(); x.moveTo(px + ox, py + oy); x.lineTo(px + dx + ox, py + dy + oy); x.stroke(); }
    }
    const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.anisotropy = 4; return t;
  }
  // chain link (»Videz, 8. krog«): a 62 mm diamond mesh of thin grey wire, blended: a faint grey veil with the land behind it (the shared picture, cut out at half its
  // opacity, was a white ladder of 30 cm diamonds beside the car). 512 px = 2.5 m, as the fences' uv; on the perimeter fence and on the one over the barriers (peMreza)
  let peMr = null;
  function mrezaTex() {
    if (peMr) return peMr;
    const n = 512, c = document.createElement('canvas'); c.width = c.height = n; const x = c.getContext('2d'); x.lineWidth = 0.95; x.strokeStyle = '#fff'; x.beginPath();
    for (let k = -41; k <= 81; k++) { const a = k * n / 40; x.moveTo(a, 0); x.lineTo(a + n, n); x.moveTo(a, n); x.lineTo(a + n, 0); }
    x.stroke();
    const I = x.getImageData(0, 0, n, n); for (let k = 0; k < I.data.length; k += 4) I.data[k] = I.data[k + 1] = I.data[k + 2] = 255; x.putImageData(I, 0, 0);   // (white between the wires too: no dark rim in the smaller levels)
    peMr = new THREE.CanvasTexture(c); peMr.wrapS = peMr.wrapT = THREE.RepeatWrapping; peMr.anisotropy = 8; return peMr;
  }
  const mrezaMat = () => new THREE.MeshLambertMaterial({ map: mrezaTex(), vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  // the fence over the barriers (js/world-rbring.js, under the shared picture): the same mesh of wire, in the same grey
  function peMreza(out, tex) {
    let mt = null; out.root.traverse((m) => {
      if (!m.isMesh || !m.material || m.material.map !== tex.fence) return; m.material = mt || (mt = mrezaMat());
      const c = m.geometry.attributes.color; if (c && !c.peSiva) { for (let k = 0; k < c.count; k++) c.setXYZ(k, c.getX(k) * 0.66, c.getY(k) * 0.69, c.getZ(k) * 0.67); c.peSiva = c.needsUpdate = true; }
    });
  }
  // the tyre walls (»Videz, 12. krog«): the shared picture is nearly black and its top edge, drawn out over the wall's top, was a black ribbon round the whole
  // circuit. Here tyres weathered to a dusty grey: below (v 0-0.55) the stacks from the front, four to the 3 m of a picture and five high, unpainted (round 13);
  // above (v 0.55-1) their rings from over the wall, as the chase camera sees them. The same points: only their uv and the outer edge's shade change
  let peGm = null;
  function gumeTex() {
    if (peGm) return peGm;
    const W = 512, H = 256, U = 128, Y = 115, c = document.createElement('canvas'), r = rng(1429); c.width = W; c.height = H; const x = c.getContext('2d'), sv = (v) => `rgb(${v | 0},${(v * 0.985) | 0},${(v * 0.95) | 0})`;
    x.fillStyle = sv(66); x.fillRect(0, 0, W, H);
    const TON = [[128, 126, 120], [146, 142, 132], [116, 115, 112], [137, 131, 118]];   // (»Videz, 13. krog«: no paint: neither OSM nor any description found gives the walls a colour, so plain rubber, each stack bleached and dusted its own way)
    for (let k = 0; k < 4; k++) { const cx = (k + 0.5) * U, B = TON[k], v0 = 0.95 + 0.12 * r(), col = (f) => `rgb(${B.map((q) => (q * v0 * f) | 0)})`;
      x.fillStyle = col(0.9); x.beginPath(); x.ellipse(cx, Y / 2, 62, Y / 2 - 1, 0, 0, TAU); x.fill();   // (the ring from above: the shoulder, the side wall lighter, the rim's edge, the hollow with earth and leaves in it)
      x.lineWidth = 13; x.strokeStyle = col(1.08); x.beginPath(); x.ellipse(cx, Y / 2, 46, Y / 2 - 15, 0, 0, TAU); x.stroke();
      x.lineWidth = 2; x.strokeStyle = sv(84); x.beginPath(); x.ellipse(cx, Y / 2, 54, Y / 2 - 8, 0, 0, TAU); x.stroke();
      x.fillStyle = sv(62); x.beginPath(); x.ellipse(cx, Y / 2, 32, Y / 2 - 28, 0, 0, TAU); x.fill();
      x.fillStyle = 'rgb(92,84,66)'; x.beginPath(); x.ellipse(cx + 3, Y / 2 + 4, 23, Y / 2 - 36, 0, 0, TAU); x.fill();
      for (let q = 0, h = (H - Y) / 5; q < 5; q++) { const y = Y + q * h, f = 0.86 + 0.2 * r(), dx = (r() - 0.5) * 5, g = x.createLinearGradient(0, y, 0, y + h), m0 = q > 3 ? [0.98, 0.96, 0.86] : [1, 1, 1];   // (the stack: each tyre lit on its upper shoulder, dark in the joint; the lowest splashed with sand)
        const cf = (m) => `rgb(${B.map((v, i) => (v * v0 * m * f * m0[i]) | 0)})`; g.addColorStop(0, sv(64)); g.addColorStop(0.16, cf(1.12)); g.addColorStop(0.6, cf(0.94)); g.addColorStop(1, sv(60));
        x.fillStyle = g; x.fillRect(cx - 60 + dx, y, 120, h); x.strokeStyle = 'rgba(58,57,54,0.55)'; x.lineWidth = 2; for (let t = -54; t < 58; t += 9) { x.beginPath(); x.moveTo(cx + t + dx, y + h * 0.3); x.lineTo(cx + t + dx + 3, y + h * 0.72); x.stroke(); } } }
    for (let q = 0; q < 260; q++) { x.fillStyle = `rgba(${r() < 0.7 ? '164,152,124' : '70,68,62'},${(0.08 + 0.2 * r()).toFixed(2)})`; const w = 2 + 9 * r(); x.fillRect(r() * (W - w), r() * H, w, 1 + 4 * r()); }   // (sand and scuffs)
    peGm = new THREE.CanvasTexture(c); peGm.wrapS = THREE.RepeatWrapping; peGm.anisotropy = 8; return peGm;
  }
  function peGume(out, tex) {
    let mt = null; out.root.traverse((m) => {
      if (!m.isMesh || !m.material || m.material.map !== tex.tires) return; m.material = mt || (mt = new THREE.MeshLambertMaterial({ map: gumeTex(), vertexColors: true }));
      const c = m.geometry.attributes.color, u = m.geometry.attributes.uv; if (!c || !u || u.peGume) return;
      for (let k = 0; k < c.count; k++) { const zun = c.getX(k) < 0.6; u.setY(k, u.getY(k) < 0.5 ? 0.004 : zun ? 0.994 : 0.551); if (zun) c.setXYZ(k, 0.94, 0.94, 0.92); }   // (zun: the row's outer point, by its dark shade)
      u.peGume = u.needsUpdate = c.needsUpdate = true;
    });
  }
  // the loose tyre stacks by the kerbs (»Videz, 14. krog«): red and white in turn from the shared builder, with no source for the paint, next to walls of plain grey rubber.
  // Now unpainted as the walls: the props' colour the white one (1), and their picture this circuit's own, in the layout of the shared one (tex.tyreTex: the upper half the
  // stack's side, three tyres; the lower half the ring from above). The render makes their material once for all the circuits, so it wears this picture only while this world
  // stands: put on from out.fogAt (asked every frame, here always 1), given back when the root leaves the scene. The same places, sizes and physics
  let peSm = null;
  function skladTex() {
    if (peSm) return peSm;
    const c = document.createElement('canvas'), r = rng(1468); c.width = 64; c.height = 128; const x = c.getContext('2d'), im = x.createImageData(64, 128), d = im.data;
    for (let j = 0, o = 0; j < 128; j++) for (let i = 0; i < 64; i++, o += 4) {
      let v, w = 0; const n = (r() - 0.5) * 9;
      if (j < 64) { const f = j / 64 * 3 % 1, k = Math.floor(j / 64 * 3); v = 66 + (78 + 5 * k) * Math.pow(Math.sin(f * Math.PI), 0.55) - (i % 6 < 1 && f > 0.35 && f < 0.75 ? 9 : 0); w = 0.4; }
      else { const u = (i + 0.5) / 32 - 1, q = (j - 63.5) / 32 - 1, e = Math.hypot(u, q); v = e > 0.98 ? 112 : e < 0.5 ? 66 + 14 * e : 106 + 44 * Math.sin((e - 0.5) / 0.48 * Math.PI); w = e < 0.5 ? 1 : 0.5; }   // (the hollow: earth and leaves)
      v += n; d[o] = v * (1 + 0.03 * w); d[o + 1] = v; d[o + 2] = v * (1 - 0.1 * w); d[o + 3] = 255; }
    x.putImageData(im, 0, 0); peSm = new THREE.CanvasTexture(c); peSm.anisotropy = 4; return peSm;
  }
  function peSkladi(out, tex, scene) {
    for (const p of out.props || []) if (p.kind === 'tyre' || p.kind === 'tstack') p.col = 1;
    if (!tex.tyreTex) return; const fog = out.fogAt; let mt = null, off = false;
    out.fogAt = (x, z) => {
      if (!mt && !off) { const m = scene.children.find((q) => q.isInstancedMesh && q.material && q.material.map === tex.tyreTex); if (m) { mt = m.material; mt.map = skladTex(); } }
      return fog ? fog(x, z) : 1; };
    out.root.addEventListener('removed', () => { off = true; if (mt) mt.map = tex.tyreTex; mt = null; });
  }
  API.peKrpe = (root) => {
    const map = new Map();
    const soil = (scen, gH, gx, gz, rr, col, R, lift) => {
      const k = 5, a0 = R() * TAU, up = lift || 0.05, key = Math.floor(gx / 512) + ',' + Math.floor(gz / 512), P = [];
      let g = map.get(key); if (!g) map.set(key, g = new GB(true, true));
      let m = (col[0] + col[1] + col[2]) / 3; const n = nrNear(gx, gz);
      if (m > 0.4 && col[0] > col[1] && (n.i < 0 || n.dd > 1)) { const f = 0.3 * API.NR.n3(gx * 1.3 + 40, gz * 1.3), q = m / 0.51; col = [(0.6 - f * 0.35) * q, (0.55 - f * 0.16) * q, (0.3 - f * 0.12) * q]; m = (col[0] + col[1] + col[2]) / 3; }
      const q3 = [lerp(col[0], m * 1.02, 0.12) * 1.08, lerp(col[1], m, 0.12) * 1.08, lerp(col[2], m * 0.9, 0.12) * 1.08], ca = [...q3, 0.95], cr = [...q3, 0], ctr = [gx, gH(gx, gz) + up + 0.02, gz], uv = (p) => [p[0] / 3.2, p[2] / 3.2];
      for (let q = 0; q < k; q++) { const a = a0 + q / k * TAU, r = rr * 1.12 * (0.75 + R() * 0.45), x = gx + Math.cos(a) * r, z = gz + Math.sin(a) * r * 0.85; P.push([x, gH(x, z) + up, z]); }
      R(); R();   // (five corners, once seven, for fewer vertices: the two draws keep the world's random numbers as they were)
      for (let q = 0; q < k; q++) { const B = P[q], C = P[(q + 1) % k]; g.triO(ctr, B, C, ca, [gx, ctr[1] - 5, gz], cr, cr, uv(ctr), uv(B), uv(C)); }
    };
    return { soil, done() {
      const mat = new THREE.MeshLambertMaterial({ map: bilkeTex(), vertexColors: true, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -2 });
      for (const g of map.values()) { if (g.empty) continue; const m = new THREE.Mesh(g.geometry(), mat); m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = 'krpe'; root.add(m); }
    } };
  };

  // gorse: a low dense spiny bush: a dark uneven core (peGruda) and round it 34 separate short upright sprays, each leaning its own way, dark at the foot and
  // light at the tip, and over its upper half 17 small separate yellow flowers (from a distance: a rough green bush speckled yellow, not a stone); one
  // instanced mesh per 512 m (IChunks), on the open grass of the old airfield in clumps (the noise), 12-58 m past the barriers, not by the
  // pit lane, the buildings, the stands
  // kind (»Videz, 12. krog«): 0 the gorse; 1 sea buckthorn, narrow silver-green leaves; 2 bramble and willow, plain mid green: the scrub of these dunes in the sources
  // (docs/proge/pembrey.md). The same points and draws from R, only the colours are others
  function peBushGeo(kind) {
    const g = new GB(), R = rng(6062), rs = API.ROCK_SMOOTH, inn = [0, 0, 0], K = kind ? PE_GRM[kind] : null; API.ROCK_SMOOTH = true;
    peGruda(g, 0, 0, 0, 0.33, 0.38, 8, 5, K ? K[0] : [0.21, 0.27, 0.13], R, false, 0.45);   // (»Videz, 12. krog«: a smaller core, 0.42 of the width hid most of the sprays and was a smooth green ball)
    const at = (k, n, lo) => { const v = 0.98 - (k + 0.5) / n * (0.98 - lo), q = Math.sqrt(1 - v * v), a = k * 2.39996 + (R() - 0.5) * 0.7; return [Math.cos(a) * q, v, Math.sin(a) * q]; };   // (evenly round, from the top down to lo)
    for (let k = 0; k < 34; k++) {
      const N = at(k, 34, 0.02), e = 0.9 + R() * 0.24, x = N[0] * 0.43 * e, z = N[2] * 0.43 * e, y = N[1] * 0.42 * e, a = Math.atan2(N[2], N[0]) + (R() - 0.5) * 1.3, c = Math.cos(a), s = Math.sin(a);
      const b0 = (0.055 + R() * 0.045) * (API.LOD.tier > 1 ? 1.45 : 1.12), /* (wider on VISOKA alone: NIZKA's coarse shadow copy keeps its count) */ l = 0.17 + R() * 0.15, o = 0.02 + R() * 0.07, w = (R() - 0.5) * 0.14, n = [N[0] * 0.8, 0.4 + N[1] * 0.55, N[2] * 0.8];
      const t = (0.62 + N[1] * 0.42) * (0.75 + R() * 0.5), dk = [0.21 * t, 0.27 * t, 0.12 * t], cv = (k % 3 ? 0.92 : 0.3) * sstep(-0.05, 0.42, N[1]) * (API.peJesen ? 0.2 : 1), hi = [lerp(0.5 * t, 1.0, cv), lerp(0.56 * t, 0.82, cv), lerp(0.26 * t, 0.12, cv)];   // (cv: the bloom, in the tips of most sprays of the upper half)
      if (K) for (let i = 0; i < 3; i++) { dk[i] = K[0][i] * t * 1.05; hi[i] = K[1][i] * t * (k % 3 ? 1 : 0.82); }
      g.triON([x - s * b0, y - 0.06, z + c * b0], [x + s * b0, y - 0.06, z - c * b0], [x + c * o - s * w, y + l, z + s * o + c * w], n, n, n, inn, dk, k & 1 || K ? dk : [lerp(dk[0], 0.8, cv * 0.7), lerp(dk[1], 0.66, cv * 0.7), dk[2]], hi);
    }
    for (let k = 0; k < 17; k++) {
      const N = at(k, 17, 0.15), e = 1.12 + R() * 0.16, m = [N[0] * 0.43 * e, N[1] * 0.45 * e, N[2] * 0.43 * e], r = (0.02 + R() * 0.02) * (API.peJesen ? 0.6 : 1), a = R() * TAU, y = 0.9 + R() * 0.4;
      const [A, B, C] = [0, 1, 2].map((i) => { const h = a + i / 3 * TAU; return [m[0] + Math.cos(h) * r, m[1] - (Math.cos(h) * N[0] + Math.sin(h) * N[2]) * r, m[2] + Math.sin(h) * r]; });
      g.triON(A, B, C, N, N, N, inn, ...[0, 1, 2].map(() => (K ? K[2].map((v) => v * y) : [1.12 * y, 0.92 * y, 0.12])));
    }
    API.ROCK_SMOOTH = rs; const geo = g.geometry(); geo.computeBoundingSphere(); geo.userData.treeH = 0; return geo;   // (treeH: never a tree for js/world.js IChunks, however green: its points in the same order for every kind, all kinds joined by peSadike)
  }
  const PE_GRM = { 1: [[0.29, 0.33, 0.22], [0.68, 0.73, 0.52], [0.62, 0.67, 0.48]], 2: [[0.2, 0.28, 0.12], [0.43, 0.55, 0.23], [0.4, 0.5, 0.22]] };   // (the core and the sprays' feet, their tips, the small leaves over them)
  function peGorse({ root, excluded, exclPush, CR, senca }, st) {
    const T = API.T, P = API.NR, pd = T.def.pit, PSD = pd && pd[0] < 0 ? -1 : 1, R = rng(6029);
    const mt = new THREE.MeshLambertMaterial({ vertexColors: true }); mt.userData.noVz = true; const ic = new IChunks(peBushGeo(), mt, 512), visoka = API.LOD.tier > 1, vr = API.ownRnd(() => [0, 1, 2].map((k) => (k ? new IChunks(peBushGeo(k), mt, 512) : ic)));   // (noVz: leaves, not ground)
    for (let s = 0; s < T.len; s += 4.5) {
      const i = T.idx(s);
      for (const sd of [-1, 1]) {
        if (sd === PSD && pd && T.pitAt(s)) continue;
        const o = (sd > 0 ? T.br[i] : T.bl[i]) + 12 + R() * 46, x0 = T.px[i] + T.nx[i] * sd * o, z0 = T.pz[i] + T.nz[i] * sd * o;
        const cl = sstep(0.55, 0.7, P.n4(x0, z0) * 0.6 + P.n3(x0 + 77, z0 - 31) * 0.4); if (R() > cl) continue;
        const vn = P.n2(x0 * 2.3 + 61, z0 * 2.3 - 17) * 0.55 + P.n5(x0 * 3 - 40, z0 * 3 + 9) * 0.45, vrsta = vn > 0.53 ? 1 : vn < 0.46 ? 2 : 0;   // (which scrub this clump is: by its place, no draw from R)
        const nb = 3 + Math.floor(R() * 3), a0 = R() * TAU, big = 0.8 + 0.5 * R();   // (a clump grown together: a tall old bush in the middle, lower and narrower ones against its sides; »Videz, 6. krog«: before, two to four of one size a stride apart, which read as rows of stones)
        for (let b = 0; b < nb; b++) {
          const a = a0 + b * 2.2 + (R() - 0.5) * 0.9, r = b ? big * (1.05 + 0.75 * R()) : 0, k = b ? 0.5 + 0.38 * R() : 1, x = x0 + Math.cos(a) * r, z = z0 + Math.sin(a) * r, q = nrNear(x, z); if (q.i >= 0 && q.dd < 10) continue;
          if (nrLC(x, z) !== 0 || nrDist(x, z) > 64 || excluded(x, z)) continue;
          const w = (2.1 + R() * 0.7) * big * k, h = (1.25 + R() * 0.45) * big * (b ? k * 0.95 : 1), cv = 0.84 + R() * 0.24;
          (visoka && ic.map.has(Math.floor(x / 512) + ',' + Math.floor(z / 512)) ? vr[vrsta] : ic).add(x, nrGround(x, z) - 0.15, z, R() * TAU, w * 1.08, h * 1.9, [cv, cv, cv * 0.95]);
          exclPush(x, z, w * 0.5 + 0.5); CR.avoid(x, z, w * 0.5); st.gorse++; if (senca) senca.push([x, z, w * 0.62, w * 0.62, 0, h * 0.7, 0.62]);   // (its shade on the grass: js/world-pembrey-obcestje.js)
        }
      }
    }
    // VISOKA joins the bushes of every kind into the same meshes (peSadike): no more draws. On the lower settings each chunk of 512 m stays one kind, the first the gorse
    const n0 = root.children.length; ic.addTo(root, true);
    if (visoka) API.ownRnd(() => { for (const k of [1, 2]) vr[k].addTo(root, true); });
    else root.children.slice(n0).filter((m) => m.isInstancedMesh && m.material === mt).forEach((m, q) => { if (q % 3) m.geometry.setAttribute('color', vr[q % 3].base.attributes.color); });
  }

  // the horizon (def.far, Riverside's rsFar): the land's colours by what covers each skyline (def.far.lc, ESA WorldCover's class / 10:
  // tools/pembrey/far-lc.py) and by height: the sea's grey-blue; the dark Corsican pines of the forest between the circuit and the bay, the
  // woods of the valleys; the sand of the long beach and the dune ridge behind it, the flats of the bay at low water; the saltmarsh of the
  // estuary, olive grey; the grey of the towns along the shore; the rest the pasture of the coastal flats, the moorland of the hills; in the
  // haze off the bay
  const PE_L = 2332;   // (a lap of the OSM centre line the barriers were measured along, tools/pembrey and docs/proge/pembrey.md)
  const PE_FARLC = { 1: [0.17, 0.26, 0.16], 2: [0.37, 0.39, 0.25], 5: [0.5, 0.49, 0.47], 6: [0.71, 0.66, 0.51], 9: [0.37, 0.41, 0.31] };
  const peFarCol = (h, d, cl) => {
    const c = (h < 1.5 && cl !== 6) || cl === 8 ? [0.38, 0.47, 0.52] : PE_FARLC[cl] || (h < 50 ? [0.3, 0.42, 0.24] : h < 130 ? [0.28, 0.37, 0.22] : [0.4, 0.4, 0.27]), f = (1 - Math.exp(-d / 24000)) * 0.85;
    return c.map((v, k) => lerp(v, [0.72, 0.77, 0.83][k], f));
  };
  const peFarFn = (F) => {   // (rsFar's colFn(h, d, a): the ring by its distance, a the direction, up to na itself where the curtain closes)
    const L = F.lc ? atob(F.lc) : '';
    return (h, d, a) => peFarCol(h, d, L ? L.charCodeAt(F.r.indexOf(d) * F.na + (a % F.na)) : 3);
  };

  // a building on its OSM outline (L along rot, W across, h to the ridge) under a gabled roof, the ridge along the longer side; what OSM does
  // not say (the windows, the doors) kept plain and small, no writing. The hall (kind 5): profiled cladding, a shallow roof with light
  // panels, two roller doors on the side towards the road; the others: rendered walls on a dark plinth, windows, a door
  const TRIM = [0.2, 0.36, 0.27];   // (the hall's green gutters and door frames)
  function peHisa(g, x, z, y, L0, W0, rot0, h, wc, rc, hall, sd) {
    const turn = W0 > L0, L = turn ? W0 : L0, W = turn ? L0 : W0, rot = rot0 + (turn ? Math.PI / 2 : 0), c = Math.cos(rot), s = Math.sin(rot);
    const rise = Math.min(hall ? W * 0.09 : W * 0.24, h * 0.42), e = h - rise, ov = hall ? 0.15 : 0.35, dk = (q, k) => q.map((v) => v * k);
    const pt = (a, u, b) => [x + a * c - b * s, y + u, z + a * s + b * c], mid = pt(0, e * 0.5, 0), low = pt(0, -9, 0);
    box(g, x, y - 0.4, z, L, e + 0.4, W, rot, wc, wc, true);
    for (const q of [-1, 1]) {   // the gables, the roof's two slopes with their overhang, the ridge
      g.triO(pt(q * L / 2, e, -W / 2), pt(q * L / 2, e, W / 2), pt(q * L / 2, h, 0), wc, mid);
      const yo = e - rise * ov * 2 / W, A = L / 2 + ov, B = W / 2 + ov;
      g.quadO(pt(-A, yo + 0.06, q * B), pt(A, yo + 0.06, q * B), pt(A, h + 0.06, 0), pt(-A, h + 0.06, 0), rc, low, null, [dk(rc, 0.9), dk(rc, 0.9), dk(rc, 1.08), dk(rc, 1.08)]);
      g.quadO(pt(-A, yo - 0.12, q * B), pt(A, yo - 0.12, q * B), pt(A, yo + 0.06, q * B), pt(-A, yo + 0.06, q * B), hall ? TRIM : dk(rc, 0.7), mid);   // (the gutter)
      const roof = (a0, a1, t0, t1, col) => { const R_ = (a, t) => pt(a, lerp(h, yo, t) + 0.1, q * B * t); g.quadO(R_(a0, t1), R_(a1, t1), R_(a1, t0), R_(a0, t0), col, low); };
      if (hall) for (let a = -L / 2 + 3; a < L / 2 - 2; a += 5.6) roof(a, a + 1, 0.2, 0.82, [0.66, 0.71, 0.72]);   // (the light panels)
      else for (let t = 0.2; t < 0.95; t += 0.2) roof(-A, A, t, t + 0.03, dk(rc, 0.8));   // (the courses of the slates)
      const wall = (a0, a1, u0, u1, col, out) => { const b = q * (W / 2 + (out || 0.03)); g.quadO(pt(a0, u0, b), pt(a1, u0, b), pt(a1, u1, b), pt(a0, u1, b), col, mid); };
      if (hall) {
        for (let a = -L / 2 + 0.6; a < L / 2 - 0.3; a += 1.2) wall(a, a + 0.22, 0.5, e, dk(wc, 0.86));
        if (q === sd) for (const a of [-L * 0.24, L * 0.24]) { wall(a - 2.1, a + 2.1, 0, 4.2, TRIM, 0.05); for (let u = 0.35; u < 4; u += 0.5) wall(a - 2, a + 2, u, u + 0.4, [0.62, 0.64, 0.65], 0.07); }
      } else {
        const n = Math.max(2, Math.round(L / 2.8));
        for (let k = 0; k < n; k++) { const a = (-0.5 + (k + 0.5) / n) * L;
          if (q === sd && k === Math.floor(n / 2)) { wall(a - 0.55, a + 0.55, 0, 2.1, dk(wc, 0.7), 0.04); wall(a - 0.45, a + 0.45, 0, 2.0, [0.2, 0.25, 0.3], 0.06); }
          else { wall(a - 0.68, a + 0.68, 0.92, 2.13, dk(wc, 0.76), 0.04); wall(a - 0.6, a + 0.6, 1.0, 2.05, [0.2, 0.26, 0.31], 0.06); } }
      }
      wall(-L / 2, L / 2, -0.4, hall ? 0.5 : 0.3, hall ? [0.5, 0.5, 0.48] : dk(wc, 0.55), 0.045);   // (the plinth)
    }
  }

  // »Videz, 16. krog«: the bare sand of the fixed dunes behind the barriers (the burrows' blowouts, docs/proge/pembrey.md): hollows drawn out along the bay's wind, a low bank
  // of blown sand at the lee end, marram in tufts round it. The places are found here (from the place alone, no draw from R; clear of the roads, the fences' line and what stands
  // already), the tufts go into the builder's own chunks; the sand is laid by peSipine in the soft roadside's mesh: no draw call more
  const PE_VE = [0.8, 0.6];   // (downwind: from the south-west, off the bay)
  let peSip = null;
  const peH = (a, b) => { const v = Math.sin(a * 12.9898 + b * 78.233) * 43758.5453; return v - Math.floor(v); };
  function peSipKraji({ scen, excluded, exclPush, naCesti }, st) {
    const T = API.T, P = API.NR, pd = T.def.pit, psd = pd && pd[0] < 0 ? -1 : 1, L = peSip = [], F = T.def.sk.fence || [], ob = (x, z, r) => { for (const f of F) for (let k = 2; k < f.length; k += 2) { const ax = f[k - 2], az = f[k - 1], dx = f[k] - ax, dz = f[k + 1] - az, u = clamp(((x - ax) * dx + (z - az) * dz) / (dx * dx + dz * dz || 1), 0, 1); if (Math.hypot(x - ax - dx * u, z - az - dz * u) < r) return true; } return false; };
    const bilka = (x, z, k, v) => {   // a tuft of marram: narrow blades leaning out, downwind most, grey-green at the foot, straw at the tips
      const g = scen.get(x, z), y = nrGround(x, z) - 0.05 + v, h = 0.75 + 0.5 * peH(x, z), a0 = TAU * peH(z, x), s = 0.82 + 0.3 * peH(x + 3, z);
      for (let b = 0; b < 7; b++) { const a = a0 + b * TAU / 7, c = Math.cos(a), d = Math.sin(a), q = 0.6 + 0.4 * peH(x + b, z - b), r = (0.3 + 0.24 * peH(b, x)) * h, X = x + c * 0.07, Z = z + d * 0.07, w = 0.1, A = [X - d * w, y, Z + c * w], B = [X + d * w, y, Z - c * w], V = [x + c * r + PE_VE[0] * 0.2 * h, y + h * q, z + d * r + PE_VE[1] * 0.2 * h];
        const m = b & 1 ? [0.6 * s, 0.57 * s, 0.35 * s] : [0.43 * s, 0.49 * s, 0.3 * s]; for (const e of [1, -1]) g.triO(A, B, V, m, [X - c * 3 * e, y - 2 * e, Z - d * 3 * e]); }
      st.marram++; };
    for (let s = 0; s < T.len; s += 6) for (const sd of [-1, 1]) {
      const i = T.idx(s); if (sd === psd && pd && T.pitAt(s)) continue;
      const h1 = peH(s, sd), h2 = peH(sd * 7, s + 1), o = (sd > 0 ? T.br[i] : T.bl[i]) + 11 + 34 * h1 * h1, x = T.px[i] + T.nx[i] * sd * o, z = T.pz[i] + T.nz[i] * sd * o;
      if (h2 > sstep(0.47, 0.64, P.n4(x + 311, z - 97) * 0.55 + P.n2(x * 1.7 - 12, z * 1.7 + 45) * 0.45) * (sd < 0 ? 0.8 : 0.4)) continue;   // (more of them outside the lap, on the side of the burrows)
      const l = 3.4 + 4.2 * peH(x, s), w = l * (0.42 + 0.2 * peH(z, s)), r = l + 1.6, tocke = [[0, 0], [l, 0], [-l, 0], [0, w], [0, -w]].map(([a, b]) => [x + PE_VE[0] * a - PE_VE[1] * b, z + PE_VE[1] * a + PE_VE[0] * b]);
      if (ob(x, z, w + 1.5) || L.some(q => Math.hypot(q.x - x, q.z - z) < q.l + l + 2) || tocke.some(([a, b]) => { const q = nrNear(a, b), X = a, Z = b; if (q.i < 0) return true; const dd = q.dd; return dd < 5 || nrLC(X, Z) !== 0 || nrDist(X, Z) > 64 || excluded(X, Z) || (naCesti && naCesti(X, Z, 2.5)); })) continue;
      const D = { x, z, l, w, v: 0.35 + 0.35 * peH(l, x) }; L.push(D); exclPush(x, z, l * 0.8);
      const n = 6 + Math.floor(l * 0.9); for (let k = 0; k < n; k++) { const a = (k / n - 0.5) * 3.7 + 0.5 * (peH(k, x) - 0.5), q = 0.82 + 0.4 * peH(z, k), u = Math.cos(a) * l * q, b = Math.sin(a) * w * q; bilka(x + PE_VE[0] * u - PE_VE[1] * b, z + PE_VE[1] * u + PE_VE[0] * b, k, peSipVis(D, u, b) * 0.8); }
    }
    st.sipine = L.length;
  }
  const peSipVis = (D, u, b) => { const a = u / D.l, c = b / D.w, r = Math.hypot(a, c); return D.v * sstep(-0.1, 0.62, a) * sstep(1.05, 0.72, r); };   // (the bank at the lee end: its height over the ground)
  function peSipine(out) {
    const L = peSip; peSip = null; let m0 = null; out.root.traverse((m) => { if (!m0 && m.name === 'roadside-soft') m0 = m; }); if (!L || !L.length || !m0) return;
    const P = [], C = [], U = [], N = [], I = [], KR = [[0.3, 1, 0], [0.55, 1, 0], [0.76, 0.96, 0.02], [0.92, 0.7, 0.14], [1.1, 0, 0.3]], n = 18;
    for (const D of L) { const o = P.length / 3, add = (u, b, al, rj) => { const x = D.x + PE_VE[0] * u - PE_VE[1] * b, z = D.z + PE_VE[1] * u + PE_VE[0] * b, h = peSipVis(D, u, b), e = 0.25, gu = (peSipVis(D, u + e, b) - peSipVis(D, u - e, b)) / (2 * e), gb = (peSipVis(D, u, b + e) - peSipVis(D, u, b - e)) / (2 * e), gx = gu * PE_VE[0] - gb * PE_VE[1], gz = gu * PE_VE[1] + gb * PE_VE[0], q = Math.hypot(gx, 1, gz), t = 0.94 + 0.1 * peH(x, z) - 0.1 * sstep(0.1, -0.7, u / D.l);
        P.push(x, nrGround(x, z) + 0.045 + h, z); N.push(-gx / q, 1 / q, -gz / q); C.push(lerp(0.93, 0.62, rj) * t, lerp(0.85, 0.6, rj) * t, lerp(0.66, 0.38, rj) * t, al); U.push(x / 3, z / 3); };
      add(0, 0, 1, 0);
      KR.forEach(([r, al, rj]) => { for (let k = 0; k < n; k++) { const a = k / n * TAU, f = r * (1 + (r > 0.5 ? 0.34 : 0.1) * (peH(k + D.l, D.x) - 0.5)); add(Math.cos(a) * D.l * f, Math.sin(a) * D.w * f, al * (al < 1 ? 0.7 + 0.3 * peH(k, D.z) : 1), rj); } });
      for (let k = 0; k < n; k++) { const j = (k + 1) % n; I.push(o, o + 1 + j, o + 1 + k); for (let r = 0; r < KR.length - 1; r++) { const a = o + 1 + r * n; I.push(a + k, a + j, a + n + j, a + k, a + n + j, a + n + k); } } }
    const G = new THREE.BufferGeometry(); for (const [k, a, s] of [['position', P, 3], ['normal', N, 3], ['color', C, 4], ['uv', U, 2]]) G.setAttribute(k, new THREE.Float32BufferAttribute(a, s)); G.setIndex(I);
    const m = new THREE.Mesh(G, m0.material); m.name = m0.name; m.receiveShadow = true; m.matrixAutoUpdate = false; m0.parent.add(m);
  }

  // »Videz, 16. krog«: the tall building by the start line (OSM: 10.5 x 8 m, 10.5 m high: three storeys, just past the last garage; it was left out before). Only the
  // footprint and the height have a source; plain render, windows, a flat roof and the door are by eye (no glazed tower: »Videz, 15. krog«)
  const PE_STOLP = [22.3, 12.9, 10.5, 8.0, -1.331];
  function peStolp({ scen, exclPush, senca }, st) {
    const T = API.T, [x, z, L, W, rot] = PE_STOLP, c = Math.cos(rot), s = Math.sin(rot), g = scen.get(x, z), i = nrNear(x, z).i; if (i < 0) return;
    let y = 1e9; const at = (a, d) => [x + a * c - d * s, z + a * s + d * c]; for (const [a, d] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) y = Math.min(y, nrGround(...at(a * L / 2, d * W / 2)));
    const q = (T.px[i] - x) * -s + (T.pz[i] - z) * c > 0 ? 1 : -1, bx = (a, d, y0, l, hh, w, col, top) => { const [X, Z] = at(a, d); box(g, X, y + y0, Z, l, hh, w, rot, col, top); };   // (q: the long side towards the road)
    const BE = [0.84, 0.84, 0.8], SI = [0.5, 0.52, 0.53], ST = [0.19, 0.25, 0.31], ok = (a, y0, l, hh, e) => { bx(a, e * (W / 2 + 0.01), y0 - 0.09, l + 0.24, 0.09, 0.14, [0.7, 0.7, 0.67]); bx(a, e * W / 2, y0, l, hh, 0.1, ST); for (let k = 1; k < Math.round(l / 1.1); k++) bx(a - l / 2 + k * l / Math.round(l / 1.1), e * W / 2, y0, 0.07, hh, 0.15, BE); };
    bx(0, 0, -0.5, L + 0.12, 0.85, W + 0.12, [0.48, 0.48, 0.46]); bx(0, 0, 0.3, L, 9.8, W, BE);
    for (const e of [1, -1]) { for (const a of [-3.3, 0, 3.3]) { if (e < 0 && a === 0) { bx(a, e * W / 2, 0.1, 1.15, 2.2, 0.12, [0.3, 0.36, 0.42]); } else ok(a, 1.15, 2.1, 1.25, e); ok(a, 4.55, 2.1, 1.35, e); ok(a, 7.95, 2.1, 1.35, e); }
      for (const u of [4.55, 7.95]) bx(e * L / 2, 0, u, 0.1, 1.35, 2.6, ST); bx(e * (L / 2 + 0.02), -q * (W / 2 - 0.3), 0.3, 0.1, 9.6, 0.1, [0.4, 0.42, 0.44]); }
    bx(0, 0, 3.55, L + 0.06, 0.16, W + 0.06, [0.68, 0.68, 0.65]);
    bx(0, 0, 7.0, L + 0.06, 0.16, W + 0.06, [0.68, 0.68, 0.65]); bx(0, 0, 10.05, L + 0.24, 0.45, W + 0.24, [0.72, 0.72, 0.69], [0.47, 0.47, 0.45]);
    bx(-2.6, -q * 1.4, 10.5, 1.3, 0.5, 1.0, [0.62, 0.64, 0.64]); bx(3.6, -q * 2.4, 10.5, 0.07, 2.2, 0.07, SI);
    // »Videz, 17. krog«: the render weathered, by eye (one flat colour on every face before): damp and green over the plinth, darker under the ledges and the eaves, streaks run down
    // from the ends of the sills, the sky in the panes and a blind let down here and there, the felt of the roof in strips; in the same mesh, no draw call more
    const mid = [x, y + 5, z], pt = (e, k, u, h, o) => { const [X, Z] = k ? at(e * (L / 2 + o), u) : at(u, e * (W / 2 + o)); return [X, y + h, Z]; };   // (k: the short sides)
    const pl = (e, k, u0, u1, h0, h1, o, c0, c1) => g.quadO(pt(e, k, u0, h0, o), pt(e, k, u1, h0, o), pt(e, k, u1, h1, o), pt(e, k, u0, h1, o), c0, mid, null, [c0, c0, c1, c1]);
    // (a streak: narrow at its foot, where it dries out)
    const curek = (e, k, u, w, h0, h1, o, c) => g.quadO(pt(e, k, u - w * 0.3, h0, o), pt(e, k, u + w * 0.3, h0, o), pt(e, k, u + w, h1, o), pt(e, k, u - w, h1, o), BE, mid, null, [BE, BE, c, c]);
    const t = (v, m) => [BE[0] * v, BE[1] * v * (1 + (m || 0)), BE[2] * v * (1 - (m || 0) * 2)];
    for (const e of [1, -1]) {
      for (const k of [0, 1]) { const H = (k ? W : L) / 2, n = k ? 4 : 5;
        for (let j = 0; j < n; j++) { const u0 = -H + 2 * H * j / n, u1 = u0 + 2 * H / n, r = peH(j + 7 * k, e + 3); pl(e, k, u0, u1, 0.35, 0.75 + 0.5 * r, 0.02, t(0.62 + 0.1 * r, 0.03), BE); }   // (uneven: the damp climbs higher here than there)
        for (const h of [3.55, 7.0, 10.05]) pl(e, k, -H, H, h - 0.55, h, 0.02, BE, t(0.8));
        for (let j = 0; j < 7; j++) { const h = [3.55, 7.0, 10.05][j % 3], u = (peH(j, 11 + k + 2 * e) - 0.5) * 2 * (H - 0.4), w = 0.05 + 0.08 * peH(j, 5 + k); curek(e, k, u, w, h - 0.6 - 1.3 * peH(j, 17 + e), h, 0.026, t(0.8, 0.01)); } }
      for (const a of [-3.3, 0, 3.3]) for (const h of [1.15, 4.55, 7.95]) { if (h < 2 && e < 0 && a === 0) continue; const hh = h < 2 ? 1.25 : 1.35, r = peH(a + 5, h * e);
        for (const m of [-1, 1]) { const w = 0.05 + 0.04 * peH(a * m, h + e), l = 0.35 + 0.6 * peH(a - m, h * e); curek(e, 0, a + m * 1.08, w, h - 0.09 - l, h - 0.09, 0.03, t(0.72, 0.01)); }
        for (const m of [-1, 1]) { const u = a + m * 0.525, q = 0.9 + 0.25 * peH(m + a, h * 3 + e); pl(e, 0, u - 0.48, u + 0.48, h + 0.04, h + hh - 0.04, 0.058, [0.13 * q, 0.17 * q, 0.21 * q], [0.36 * q, 0.44 * q, 0.5 * q]);
          if (r > 0.55) { const d = hh * (0.25 + 0.5 * peH(m + 3, a + h)); pl(e, 0, u - 0.47, u + 0.47, h + hh - d, h + hh - 0.05, 0.066, [0.62, 0.61, 0.56], [0.7, 0.69, 0.64]); } } }
    }
    for (let k = 0; k < 7; k++) { const a0 = -L / 2 + k * L / 7, a1 = a0 + L / 7, v = 0.43 + 0.05 * peH(k, 2), P = (a, d) => { const [X, Z] = at(a, d); return [X, y + 10.53, Z]; }; g.quadO(P(a0 + 0.03, -W / 2), P(a1 - 0.03, -W / 2), P(a1 - 0.03, W / 2), P(a0 + 0.03, W / 2), [v, v, v * 0.96], mid, null, [v, v, v * 1.12, v * 1.12].map((c) => [c, c, c * 0.96])); }
    exclPush(x, z, Math.hypot(L, W) / 2 + 2); if (senca) senca.push([x, z, L / 2 + 0.6, W / 2 + 0.6, rot, 2.2, 0.8]); st.stolp = 1;
  }
  // the garages' long roof (one pale sheet before): the seams of the sheeting, sooty streaks, light panels, the vents of the workshops and an edge with a gutter, by eye; laid on
  // the roof as the builder has made it (its up-facing faces over the row), in the builder's own plain material, so joined with it
  function peStrehaBoksov(out) {
    const B = out.pitBoxes; if (!B || B.length < 2 || !out.matV) return; const a = B[0], b = B[B.length - 1], l = Math.hypot(b.ox - a.ox, b.oz - a.oz), X = (b.ox - a.ox) / l, Z = (b.oz - a.oz) / l, S = []; let m0 = null;
    const uv = (P, k) => { const dx = P.getX(k) - a.ox, dz = P.getZ(k) - a.oz; return [dx * X + dz * Z, dx * a.nx + dz * a.nz, P.getY(k)]; };
    out.root.traverse((m) => { if (!m.isMesh || m.isInstancedMesh || m.material !== out.matV || !m.geometry.attributes.normal) return; const P = m.geometry.attributes.position, N = m.geometry.attributes.normal, I = m.geometry.index, n = I ? I.count : P.count;
      for (let t = 0; t < n; t += 3) { const k = [0, 1, 2].map(e => I ? I.getX(t + e) : t + e); if (N.getY(k[0]) < 0.9) continue; const V = k.map(e => uv(P, e)), v0 = Math.min(...V.map(q => q[1])), v1 = Math.max(...V.map(q => q[1])), u0 = Math.min(...V.map(q => q[0])), u1 = Math.max(...V.map(q => q[0])); if (v0 < 22 || v1 > 38 || v1 - v0 < 8 || V[0][2] < a.y + 5 || u0 < -14 || u1 > l + 14) continue; S.push([V, u0, u1, v0, v1]); m0 = m0 || m; } });
    if (!S.length) return; let v0 = 1e9, v1 = -1e9, u0 = 1e9, u1 = -1e9; for (const s of S) { u0 = Math.min(u0, s[1]); u1 = Math.max(u1, s[2]); v0 = Math.min(v0, s[3]); v1 = Math.max(v1, s[4]); }
    const y = (u) => { let r = -1e9; for (const [[A, C, D], a0, a1] of S) { if (u < a0 - 0.01 || u > a1 + 0.01) continue; for (const e of [0.5]) { const v = lerp(v0, v1, e), d = (C[0] - A[0]) * (D[1] - A[1]) - (D[0] - A[0]) * (C[1] - A[1]); if (!d) continue; const p = ((u - A[0]) * (D[1] - A[1]) - (D[0] - A[0]) * (v - A[1])) / d, q = ((C[0] - A[0]) * (v - A[1]) - (u - A[0]) * (C[1] - A[1])) / d; r = Math.max(r, A[2] + p * (C[2] - A[2]) + q * (D[2] - A[2])); } } return r; };
    const g = new GB(), w = (u, v, h) => [a.ox + X * u + a.nx * v, h, a.oz + Z * u + a.nz * v], rot = Math.atan2(Z, X), ploskev = (a0, a1, b0, b1, c, d) => { const h0 = y(a0), h1 = y(a1); if (h0 < 0 || h1 < 0 || Math.abs(h1 - h0) > 0.12) return; g.quadO(w(a0, b0, h0 + d), w(a1, b0, h1 + d), w(a1, b1, h1 + d), w(a0, b1, h0 + d), c, w((a0 + a1) / 2, (b0 + b1) / 2, h0 - 3)); };
    const kos = (u, v, h0, lu, hh, lv, c, t) => { const h = y(u); if (h < 0) return; const p = w(u, v, 0); box(g, p[0], h + h0, p[2], lu, hh, lv, rot, c, t); };
    for (let u = u0 + 1.2, k = 0; u < u1 - 1; u += 1.2, k++) { const t = 0.5 + 0.12 * peH(k, 5); if (k % 3 === 0) { const q = 0.55 + 0.05 * peH(k, 9); ploskev(u, u + 1.2 * (1 + (k % 2)), v0 + 0.3, v1 - 0.3, [q, q, q * 0.97], 0.035); } ploskev(u - 0.05, u + 0.05, v0 + 0.2, v1 - 0.2, [t * 0.86, t * 0.87, t * 0.87], 0.055); }
    for (let u = u0 + 5, k = 0; u < u1 - 4; u += 9.6, k++) { ploskev(u, u + 1.1, v0 + 2.6, v0 + 7.4, [0.66, 0.71, 0.72], 0.07); if (k % 2) kos(u + 4.8, v0 + 6.5, 0, 0.9, 0.75, 0.9, [0.52, 0.54, 0.54], [0.36, 0.37, 0.37]); else kos(u + 4.2, v0 + 7.6, 0, 0.32, 0.9, 0.32, [0.44, 0.45, 0.46]); }
    for (let u = u0 + 1.5; u < u1 - 1; u += 3) { kos(u, v0 + 0.06, -0.12, 3.02, 0.3, 0.14, [0.42, 0.44, 0.45]); kos(u, v1 - 0.06, -0.12, 3.02, 0.3, 0.14, [0.42, 0.44, 0.45]); }
    if (g.empty) return; const m = new THREE.Mesh(g.geometry(), out.matV); m.castShadow = m0.castShadow; m.receiveShadow = m0.receiveShadow; m.renderOrder = m0.renderOrder; m.matrixAutoUpdate = false; m0.parent.add(m);
  }

  // K1593: the crews' watchers at the pit wall sit on something: by each team's box a table and two chairs on the strip behind the wall, facing the track (where js/render.js seats them:
  // 1.5 m past the wall's line, 0.62 m to either side). In the scenery's chunks, no draws of their own; only the picture: T.pitStands stays null, the pit lane as it was.
  function boksMize(scen, boxes) {
    for (const b of boxes || []) {
      const g = scen.get(b.ox, b.oz), kos = (a, w, y, sx, sy, sz, col, top) => API.box(g, b.ox + b.tx * a + b.nx * (b.wall + w), b.y + y, b.oz + b.tz * a + b.nz * (b.wall + w), sx, sy, sz, b.hd, col, top, true), leg = [0.24, 0.25, 0.27], seat = [0.2, 0.22, 0.26];
      kos(0, 0.72, 0.96, 2.3, 0.05, 0.9, [0.42, 0.43, 0.46], [0.62, 0.63, 0.65]);   // the table, as high as the hands of the seated
      for (const a of [-1.08, 1.08]) for (const w of [0.34, 1.1]) kos(a, w, 0, 0.06, 0.96, 0.06, leg);
      for (const s of [-0.62, 0.62]) {   // the chairs: a seat, a low back towards the lane, four legs
        kos(s, 1.5, 0.45, 0.44, 0.05, 0.42, seat, [0.3, 0.32, 0.37]); kos(s, 1.72, 0.45, 0.44, 0.45, 0.04, seat, [0.3, 0.32, 0.37]);
        for (const a of [-0.19, 0.19]) for (const w of [1.32, 1.69]) kos(s + a, w, 0, 0.04, 0.45, 0.04, leg);
      }
    }
  }
  // LK.extra: the gorse, the buildings round the paddock and by the pits (OSM outlines, peHisa: white or grey render under dark slate,
  // the hall in cream sheet with green trim, as the halls beside it in the photographs; the marshals' huts round the lap, white with a band of windows under a flat roof), the horizon;
  // before the crowds and the trees, which keep clear of them
  function peExtra(o) {
    boksMize(o.scen, o.out.pitBoxes);
    const { scen, exclPush, CR, root, out, tex, naCesti } = o, T = API.T, sk = T.def.sk || {}, R = rng(6011), st = { gorse: 0, buildings: 0, huts: 0, fence: 0, far: 0, sipine: 0, marram: 0 };
    const b7 = sk.bld || [], WALL = [[0.93, 0.93, 0.9], [0.8, 0.8, 0.78], [0.88, 0.86, 0.8]], ROOF = [[0.27, 0.28, 0.31], [0.36, 0.37, 0.39]];
    for (let k = 0; k < b7.length; k += 7) {
      const [x, z, L, W, deg, h, kind] = b7.slice(k, k + 7), rot = deg * Math.PI / 180, c = Math.cos(rot), s = Math.sin(rot), g = scen.get(x, z);
      let y = 1e9; for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) y = Math.min(y, nrGround(x + (a * L * c - b * W * s) / 2, z + (a * L * s + b * W * c) / 2));
      if (kind === 4) {   // a marshals' hut: white walls, a band of windows all round, a flat roof with a lip
        const Lh = Math.max(L, 2.4), Wh = Math.max(W, 2.2);
        // (»Videz, 7. krog«: a plain box before: now on a footing, the walls weathered unequally, white posts and a sill round the window band, a door with a step on the side away from the lap, a thinner edge of the roof, a pipe down a corner)
        const wv = 0.86 + 0.08 * API.NR.n1(x * 9.1, z * 9.1), wl = [0.95 * wv, 0.95 * wv, 0.91 * wv], qh = nrNear(x, z), away = qh.i >= 0 && (T.px[qh.i] - x) * -s + (T.pz[qh.i] - z) * c > 0 ? -1 : 1;
        const at = (a, d) => [x + a * c - d * s, z + a * s + d * c], bx = (a, d, y0, l, hh, w, col, top) => { const [X, Z] = at(a, d); box(g, X, y + y0, Z, l, hh, w, rot, col, top); };
        bx(0, 0, -0.3, Lh + 0.2, 0.42, Wh + 0.2, [0.5, 0.49, 0.46]);
        bx(0, 0, 0.1, Lh, h - 0.1, Wh, wl, [0.32, 0.33, 0.35]);
        bx(0, 0, 0.12, Lh + 0.02, 0.22, Wh + 0.02, [0.62 * wv, 0.63 * wv, 0.55 * wv]);
        bx(0, 0, h * 0.48, Lh + 0.04, h * 0.36, Wh + 0.04, [0.2, 0.26, 0.32]);
        bx(0, 0, h * 0.48 - 0.07, Lh + 0.16, 0.07, Wh + 0.16, [0.9, 0.9, 0.87]);
        for (const [a, d] of [[-0.5, -0.5], [0.5, -0.5], [0.5, 0.5], [-0.5, 0.5], [0, -0.5], [0, 0.5]]) bx(a * Lh, d * Wh, h * 0.48, 0.13, h * 0.36, 0.13, wl);
        bx(Lh * 0.22, away * (Wh / 2 + 0.01), 0.12, 0.86, h * 0.82, 0.08, [0.42, 0.46, 0.45]); bx(Lh * 0.22, away * (Wh / 2 + 0.4), -0.1, 1.1, 0.24, 0.7, [0.56, 0.55, 0.52]);
        bx(Lh / 2 + 0.05, -away * (Wh / 2 - 0.25), 0, 0.09, h, 0.09, [0.4, 0.42, 0.44]);
        bx(0, 0, h, Lh + 0.36, 0.1, Wh + 0.36, [0.86, 0.38, 0.1], [0.3, 0.3, 0.32]); bx(0, 0, h + 0.1, Lh + 0.16, 0.05, Wh + 0.16, [0.36, 0.36, 0.37], [0.36, 0.36, 0.37]);
        exclPush(x, z, Math.hypot(Lh, Wh) / 2 + 1.5); CR.avoid(x, z, Math.hypot(Lh, Wh) / 2 + 0.5); st.huts++; if (o.senca) o.senca.push([x, z, Lh / 2 + 0.7, Wh / 2 + 0.7, rot, 1, 0.8]); continue;
      }
      const wc = kind === 5 ? [0.86, 0.83, 0.72] : WALL[Math.floor(R() * 3)], rc = kind === 5 ? [0.46, 0.44, 0.4] : ROOF[Math.floor(R() * 2)];
      const qn = nrNear(x, z), lx = W > L ? -Math.cos(rot) : -Math.sin(rot), lz = W > L ? -Math.sin(rot) : Math.cos(rot);   // (across the ridge)
      const sd = qn.i >= 0 && (T.px[qn.i] - x) * lx + (T.pz[qn.i] - z) * lz < 0 ? -1 : 1;   // (the side towards the road: the doors)
      peHisa(g, x, z, y, L, W, rot, h, wc, rc, kind === 5, sd);
      exclPush(x, z, Math.hypot(L, W) / 2 + 2); CR.avoid(x, z, Math.hypot(L, W) / 2 + 1); st.buildings++;
    }
    // the fences (def.sk.fence, OSM barrier=fence): the perimeter fence between the circuit and the pine forest, the paddock's; chain link
    // 2 m high, a galvanised post every 3 m (Silkeborg's picture: js/world-silkeborg.js); not inside the barriers, on the pit lane or across
    // a road (the gaps where the service roads go through)
    const fg = new GB(true), keep = (x, z) => { const i = T.nearestIdx(x, z), d = (x - T.px[i]) * T.nx[i] + (z - T.pz[i]) * T.nz[i]; return Math.abs(d) > (d > 0 ? T.br[i] : T.bl[i]) + 2.5 && !T.pitAt(i * T.ds); };
    for (const f of sk.fence || []) {
      let acc = 0;
      for (let k = 2; k < f.length; k += 2) {
        const ax = f[k - 2], az = f[k - 1], bx = f[k], bz = f[k + 1], L = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(L / 3)), d = L / n, rot = Math.atan2(bz - az, bx - ax);
        for (let q = 0; q < n; q++) {
          const x0 = ax + (bx - ax) * q / n, z0 = az + (bz - az) * q / n, x1 = ax + (bx - ax) * (q + 1) / n, z1 = az + (bz - az) * (q + 1) / n;
          if (!keep(x0, z0) || !keep(x1, z1) || (naCesti && (naCesti(x0, z0, 0.3) || naCesti(x1, z1, 0.3) || naCesti((x0 + x1) / 2, (z0 + z1) / 2, 0.3)))) { acc += d; continue; }
          const y0 = nrGround(x0, z0), y1 = nrGround(x1, z1), u0 = acc / 2.5, u1 = (acc + d) / 2.5, ins = [(x0 + x1) / 2 - (z1 - z0), y0 + 1, (z0 + z1) / 2 + (x1 - x0)];
          fg.quadO([x0, y0 + 0.05, z0], [x1, y1 + 0.05, z1], [x1, y1 + 2.05, z1], [x0, y0 + 2.05, z0], [0.86, 0.89, 0.87], ins, [[u0, 0], [u1, 0], [u1, 0.8], [u0, 0.8]]);
          box(scen.get(x0, z0), x0, y0 - 0.2, z0, 0.08, 2.35, 0.08, rot, [0.6, 0.62, 0.63]);
          acc += d; st.fence += d;
        }
      }
    }
    if (!fg.empty) { const m = new THREE.Mesh(fg.geometry(), mrezaMat()); m.receiveShadow = true; m.matrixAutoUpdate = false; m.name = 'fences'; root.add(m); }
    st.fence = Math.round(st.fence);
    peStolp(o, st);
    peGorse(o, st);
    peSipKraji(o, st);
    if (T.def.far && API.rsFar) { out.dyn.far = API.rsFar(root, T.def.far, 'summer', 6, peFarFn(T.def.far)); st.far = 1; }   // (World.update: no car, back where it was built)
    return st;
  }

  let peRob = null;   // (the kerbs' texture of the world being built: World.ext.pembrey below)
  API.rbLook = Object.assign(API.rbLook || {}, {   // its look on the shared builder (RB_LOOK in js/world-rbring.js takes it)
    pembrey: { tablaZad: true, krpaTon: 0.68, ban: PE_BAN, at: PE_AT, nums: 0, shirts: PE_SHIRTS, smoke: false, camps: 0, seC: [1.06, 1.04, 0.9], gravel: true, noVid: true,
      curbTex: () => {   // the kerbs red and light blue, as OSM tags them on the circuit (colour=#E0292E;#21BCFF), 1 m blocks as the shared red and white ones
        // (»Videz, 10. krog«: 16 m of kerb in one picture, 32 px to the metre: the paint faded unevenly from block to block, chipped to the concrete at the joints and rubbed dark by tyres, was two flat bright colours)
        const W = 64, H = 512, r = rng(7321), c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
        for (let k = 0; k < 16; k++) {
          const f = 0.86 + 0.16 * r(), b = 0.1 + 0.16 * r(), C = (k & 1 ? [33, 188, 255] : [224, 41, 46]).map((v) => Math.round((v * (1 - b) + 150 * b) * f)); x.fillStyle = `rgb(${C})`; x.fillRect(0, k * 32, W, 32);
          for (let q = 0; q < 26; q++) { const s = 1 + 3 * r(), e = r() < 0.6 ? (r() < 0.5 ? 0 : 30) + 2 * r() : 32 * r(); x.fillStyle = `rgba(${r() < 0.6 ? '168,162,150' : '70,66,62'},${(0.25 + 0.4 * r()).toFixed(2)})`; x.fillRect(W * r(), k * 32 + e - s / 2, s * (1 + r()), s); }
          x.fillStyle = 'rgba(50,46,44,0.45)'; x.fillRect(0, k * 32, W, 1); }
        for (let k = 0; k < 15; k++) { const w = 3 + 6 * r(), u = W * r(), y = H * r(), l = 60 + 190 * r(), a = 0.07 + 0.13 * r(); x.strokeStyle = `rgba(28,26,28,${a.toFixed(2)})`; x.lineWidth = w; for (const o of [0, -H]) { x.beginPath(); x.moveTo(u, y + o); x.lineTo(u + (r() - 0.5) * 14 * (o ? 0 : 1), y + o + l); x.stroke(); } }
        const g = x.createLinearGradient(0, 0, W, 0); g.addColorStop(0, 'rgba(0,0,0,0.12)'); g.addColorStop(0.2, 'rgba(0,0,0,0)'); g.addColorStop(0.7, 'rgba(0,0,0,0)'); g.addColorStop(1, 'rgba(40,34,24,0.4)'); x.fillStyle = g; x.fillRect(0, 0, W, H);
        const t = new THREE.CanvasTexture(c); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(1, 1 / 8); t.anisotropy = 8; peRob = t; return t; },
      barKind: (f, side) => {   // what the barrier is, as OSM maps it round the circuit (barrier=tyres, barrier=guard_rail; f the share of the lap, m along the OSM line of 2332 m from the start line, OSM 15. 12. 2026):
        // outside (left, the circuit runs clockwise) tyre walls nearly all the way round, steel rail at the left by the paddock and on the long straight by the woods;
        // inside (right) steel rail along the finish straight and into the north hairpin, tyre walls on the fast right and the long left; elsewhere inside as the builder has it
        const q = (((f % 1) + 1) % 1) * PE_L, inn = (a, b) => q >= a && q < b;
        if (side < 0) return inn(828, 915) || inn(1376, 1414) ? 0 : 2;
        if (inn(2057, PE_L) || inn(0, 117) || inn(286, 402)) return 0;
        if (inn(117, 286) || inn(402, 860)) return 2;
        return undefined; },
      pitBox: [-140, -10, 1], noTower: true, garVrata: [0.5, 0.53, 0.55], seats: [0.44, 0.47, 0.49], tier: [[0.55, 0.55, 0.53], [0.5, 0.5, 0.48], [0.58, 0.57, 0.54]], mow: 0.4, mowB: 0, get vg() { return API.peJesen ? [1.16, 0.8, 0.7] : [1.14, 0.83, 0.86]; }, noAds: true, banBlank: true,   // (the garages on the right of the straight; faint mowing stripes on an olive verge, none past the barriers: that is rough grazing; no boards with any content on the walls; banBlank: the banners only in their colours, no words)
      woods: PE_WOODS, brezStebrov: [[608, 1], [935, 1], [1360, 1]], railProfil: true, robKonec: 6, extra: peExtra, pad: pePad, lane: true, fl: { wl: WL }, ck: 2, tableEnkrat: true, air: false,   // (ck: chunks twice as big: from most places much of the short circuit is in view; tableEnkrat: one set of braking boards a corner, not a second beside Track.brakeBoards)
      flags: { stand: [{ wl: 0.7, tm: 0.2, rb: 0.1 }, { wl: 0.6, tm: 0.25, rb: 0.15 }], ga: { wl: 0.65, tm: 0.25, rb: 0.1 }, camp: { wl: 0.8, tm: 0.2 }, pole: 'wl', podium: 'wl' },
      vid: [], poles: [-100, 100, -1], runoff: ['PEMBREY', 'CYMRU', 'WALES'], straight: [-150, 120, -1],
      farm: { wall: [0.93, 0.92, 0.88], roof: [0.26, 0.27, 0.3], end: [0.92, 0.91, 0.87], barn: [0.52, 0.54, 0.52], barnRoof: [0.3, 0.33, 0.31], barnEnd: [0.52, 0.54, 0.52] },   // a white farmhouse under slate, a grey barn under dark sheeting
      tvSkip: [0, 1, 2, 3, 4, 5, 6, 7, 8, 9], noPosts: true, recov: [], photo: [0, 5, 9], jets: [[0.83, 0.04, 0.13], [0.95, 0.95, 0.95], [0.0, 0.6, 0.29]],   // (no TV towers and no builder's marshal huts: OSM maps no towers, and its five raceway=marshal_post huts stand where peExtra puts them, 15. 12.)
      colMod: (P) => (x, z, c, dd) => {   // the coastal plain under the dunes of Pembrey Burrows: thin salt-bitten grass on sand, olive and pale, in lighter and darker patches, bare sand and dry bents here and there, rushes in the wet slacks; the old aprons weathered
        const n = P.n5(x * 0.55 - 410, z * 0.55 + 260), m = P.n3(x * 1.6 + 90, z * 1.6), k = 0.93 + (n - 0.5) * 0.2 + (m - 0.5) * 0.1;
        c[0] *= k * 1.04; c[1] *= k * 0.92; c[2] *= k * 0.95; if (API.peJesen) { c[0] *= 1.03; c[1] *= 0.94; c[2] *= 0.86; } { const g = (c[0] + c[1] + c[2]) / 3; c[0] = lerp(c[0], g, 0.25); c[1] = lerp(c[1], g, 0.25); c[2] = lerp(c[2], g, 0.25); }   // (muted, a quarter towards grey)
        { const fm = nrLCf(x, z, 0), dry = sstep(0.52, 0.8, P.n3(x * 0.8 + 340, z * 0.8 - 120)) * 0.6 * fm, wet = sstep(0.64, 0.84, P.n1(x * 1.2 - 60, z * 1.2 + 230)) * 0.4 * fm;
          c[0] = lerp(c[0], c[0] * 1.25 + 0.06, dry); c[1] = lerp(c[1], c[1] * 1.1 + 0.03, dry); c[2] = lerp(c[2], c[2] * 0.85 + 0.02, dry);
          c[0] = lerp(c[0], c[0] * 0.8, wet); c[1] = lerp(c[1], c[1] * 0.9, wet); c[2] = lerp(c[2], c[2] * 0.75, wet); }
        // past the mown strip by the barriers the rough grazing of the old airfield (photographs, docs/proge/pembrey.md, »Videz, 2. krog«): standing hay and bents,
        // yellow-green to straw, in broad soft-edged drifts, the damp hollows between them a fresher, darker green
        // (less of it where the dry patches above have yellowed the grass already)
        if (dd > 3) { const fm = nrLCf(x, z, 0) * sstep(3, 16, dd), v = P.n2(x * 0.9 + 77, z * 0.9 - 31) * 0.6 + P.n4(x + 19, z + 53) * 0.25 + P.n7(x, z) * 0.15, dry = sstep(0.52, 0.8, P.n3(x * 0.8 + 340, z * 0.8 - 120)) * 0.6, hay = sstep(0.44, 0.62, v) * fm * (1 - 1.5 * dry), lush = sstep(0.42, 0.28, v) * fm;
          const bent = sstep(0.36, 0.66, P.n7(x * 1.7 + 11, z * 1.7 - 23) * 0.6 + P.n4(x * 1.3 - 70, z * 1.3) * 0.4) * fm * (1 - 0.7 * lush);
          c[0] *= 1 + 0.36 * hay - 0.18 * lush + 0.34 * bent; c[1] *= 1 + 0.1 * hay - 0.06 * lush + 0.17 * bent; c[2] = c[2] * (1 - 0.16 * lush) * (1 + 0.35 * hay) + 0.15 * hay + 0.06 * bent; }   // (bent: the small dry tussocky spots all over it, »Videz, 6. krog«)
        const f = nrLCf(x, z, 2);   // the fields: pasture, a silage field cut paler
        if (f > 0) { const cut = sstep(0.55, 0.7, P.n1(x * 0.3 + 900, z * 0.3)), col = cut > 0.5 ? [1.0, 1.0, 0.92] : [0.86, 1.0, 0.8];
          c[0] = lerp(c[0], c[0] * col[0], f * 0.8); c[1] = lerp(c[1], c[1] * col[1], f * 0.8); c[2] = lerp(c[2], c[2] * col[2], f * 0.8); }
        const wd = nrLCf(x, z, 1);   // under the pines: the brown litter of needles, moss and grass through it
        if (wd > 0) { const t = wd * (0.42 + (m - 0.5) * 0.5); c[0] = lerp(c[0], 0.33, t); c[1] = lerp(c[1], 0.27, t); c[2] = lerp(c[2], 0.17, t); }
        const a = nrLCf(x, z, 3);   // the paddock and the old aprons: the concrete grey through the grass
        if (a > 0) { const g = 0.86 + (m - 0.5) * 0.16 + (n - 0.5) * 0.2; c[0] = lerp(c[0], g, a * 0.55); c[1] = lerp(c[1], g * 0.98, a * 0.55); c[2] = lerp(c[2], g * 0.86, a * 0.55); }   // (»Videz, 12. krog«: lighter and in patches; 0.5 under the grass picture was one dark green sheet with a straight edge against the olive grass)
        { const l = c[0] * 0.35 + c[1] * 0.6 + c[2] * 0.05, k2 = l > 1.08 ? (1.08 + (l - 1.08) * 0.4) / l : 1; c[0] *= k2; c[1] *= k2; c[2] *= k2; }   // (no patch glares: where dry, hay and cut field fell together the grass was yellow as rape, »Videz, 7. krog«)
        { const fm = 0.8 * lerp(1, Math.min(1, nrLCf(x, z, 0) + nrLCf(x, z, 2) + nrLCf(x, z, 3) * 0.75), sstep(2, 10, dd)), g = (c[0] + c[1] + c[2]) / 3; const dr = (sstep(0.4, 0.68, P.n2(x * 1.4 - 210, z * 1.4 + 95) * 0.55 + P.n4(x * 1.2 + 31, z * 1.2) * 0.45) - 0.4) * sstep(5, 16, dd); c[0] = lerp(c[0], g * (1.26 + 0.2 * dr), fm); c[1] = lerp(c[1], g * (0.89 + 0.03 * dr), fm); c[2] = lerp(c[2], g * (1.02 + 0.06 * dr), fm);
          // »Videz, 13. krog«: the fixed dunes' own patchwork, from 6 m past the barrier: pale straw of marram and old bents in long drifts along the bay's wind, darker
          // rushes and creeping willow in the damp slacks between them; one even olive before
          const od = sstep(6, 18, dd) * nrLCf(x, z, 0); if (od > 0) { const u = x * 0.8 + z * 0.6, w = z * 0.8 - x * 0.6, v = P.n2(u * 0.55 + 140, w * 1.7 - 60) * 0.6 + P.n4(u * 0.8 - 33, w * 1.9 + 71) * 0.4, sl = sstep(0.5, 0.64, v) * od, mo = sstep(0.46, 0.33, v) * od;
            c[0] *= 1 + 0.27 * sl - 0.27 * mo; c[1] *= 1 + 0.17 * sl - 0.13 * mo; c[2] *= 1 + 0.2 * sl - 0.24 * mo; } }   // (»Videz, 10. in 11. krog«: salt-bitten olive with drifts of straw (dr), from 5 m past the barrier on, so the thinned verge ribbons keep their count)
        c[2] = Math.min(c[2], Math.max(c[0], c[1]) * 0.86);   // (every tint of the land clearly warm: one nearly without a hue the render's winter does not know as grass, seasonCol, and it stayed on the snow as a lilac or grey patch with hard edges)
      } },
  });
  /* Lighter drawing on every setting (NIZKA too), the picture from behind the car kept. The whole lap of 2.3 km lies in a rectangle of about 700 x 400 m,
     so from most places nearly every chunk of the world is at least partly in the view, each a draw call of its own and drawn whole. So: the plain
     meshes of one material, look and name are joined into one (peZdruzi), their triangles laid in order round the middle of the circuit by squares
     of 24 m (peKosi), and of each only the stretch between the first and the last square in the view is drawn (js/perf-mesta.js, in the sun's
     shadow map too). On VISOKA the small instanced plants likewise (peSadike). No plant or thing is taken out. Called by js/perf-mesta.js once the
     world is whole */
  const peDrobno = [], PE_TEMA = 120;   // (the small plants' meshes of a world built for the night: in the dark not drawn beyond PE_TEMA m, where no light reaches them)
  let peNocni = false, PE_KOS = 24000, PE_KOS1 = 16000;   // (set for each world by peMera) (PE_KOS1: what casts no shadow is drawn once, so smaller pieces cost it one call each, not two, and less out of the view is drawn)
  const PE_ID = new THREE.Matrix4();
  function peZdruzi(w) {
    const lo = new Set(), P0 = THREE.Object3D.prototype, L = new Map(), noter = (v, d) => { if (!v || typeof v !== 'object' || d > 3) return; if (v.isObject3D) { if (v !== w.root) lo.add(v); return; } if (ArrayBuffer.isView(v) || v.isBufferGeometry || v.isMaterial || v.isTexture) return;
      for (const e of Array.isArray(v) ? v.slice(0, 400) : Object.values(v)) noter(e, d + 1); };
    for (const k in w) if (k !== 'root') noter(w[k], 0);   // (what the world hands out by itself stays its own)
    const st = (p) => { for (; p && p !== w.root; p = p.parent) if (lo.has(p) || !p.visible || p.type !== 'Group' || p.name || Object.keys(p.userData).length || !p.matrix.equals(PE_ID)) return false; return p === w.root; };
    w.root.traverse((m) => {
      if (!m.isMesh || m.isInstancedMesh || m.isSkinnedMesh || m.children.length || !m.visible || !m.frustumCulled || lo.has(m) || m.matrixAutoUpdate || !m.matrix.equals(PE_ID)) return;
      const t = m.material, g = m.geometry; if (!t || Array.isArray(t) || t.wireframe || t.displacementMap || m.customDepthMaterial || m.onBeforeRender !== P0.onBeforeRender || m.onAfterRender !== P0.onAfterRender) return;
      if (Object.keys(m.userData).some(k => k !== 'rob' && k !== 'lj' && !(peNocni && k === 'noVz' && m.name === 'vrba')) || g.groups.length || Object.keys(g.morphAttributes).length || g.drawRange.start !== 0 || g.drawRange.count !== Infinity) return;
      const p = st(m.parent) ? w.root : m.parent, A = g.attributes; if (Object.values(A).some(a => a.isInterleavedBufferAttribute || a.isInstancedBufferAttribute)) return;
      const k = [p.uuid, t.uuid, m.name, m.castShadow, m.receiveShadow, m.renderOrder, m.layers.mask, !!m.userData.rob, !!g.index, Object.keys(A).filter(n => n !== 'aPr').sort().map(n => n + A[n].itemSize + A[n].normalized + A[n].array.constructor.name + !!A[n].noSeason)].join('|');
      if (!L.has(k)) L.set(k, []); L.get(k).push(m);
    });
    let iz = 0, v = 0;
    for (const M of L.values()) {
      const m0 = M[0], g = new THREE.BufferGeometry(), nv = M.reduce((n, m) => n + m.geometry.attributes.position.count, 0), names = new Map(); if (nv < 600 && M.length < 2) continue;
      for (const m of M) for (const n in m.geometry.attributes) if (!names.has(n)) names.set(n, m.geometry.attributes[n]);
      for (const [n, a0] of names) { const B = new a0.array.constructor(nv * a0.itemSize); let o = 0;   // (aPr, the worn edge's: nought where a mesh has none, as the shader reads it)
        for (const m of M) { const a = m.geometry.attributes[n], c = m.geometry.attributes.position.count * a0.itemSize; if (a) B.set(a.array.subarray(0, c), o); o += c; }
        const b = new THREE.BufferAttribute(B, a0.itemSize, a0.normalized); if (a0.noSeason) b.noSeason = true; g.setAttribute(n, b); }
      if (m0.geometry.index) { const J = new Uint32Array(M.reduce((n, m) => n + m.geometry.index.count, 0)); let o = 0, b = 0;
        for (const m of M) { const I = m.geometry.index; for (let i = 0; i < I.count; i++) J[o++] = I.array[i] + b; b += m.geometry.attributes.position.count; } g.setIndex(new THREE.BufferAttribute(J, 1)); }
      // the pieces are put into the group's own first meshes: their places in the scene and their numbers, by which the see-through ones are drawn one over another, stay
      const G = peKosi(g, M.length, m0.castShadow, peNocni && (m0.name === 'vrba' || m0.name === 'roadside-soft' || m0.material.userData.grassLook) ? 70000 : 0), out = M.slice(0, G.length); G.forEach((h, i) => { M[i].geometry.dispose(); M[i].geometry = h; });
      for (const m of M.slice(G.length)) { m.parent.remove(m); m.geometry.dispose(); }
      if (w.cullFog && w.cullFog.includes(m0)) w.cullFog = w.cullFog.filter(m => !M.includes(m) || out.includes(m));
      iz += M.length; v += out.length;
    }
    return { iz, v };
  }
  // a geometry cut into at most mx pieces of about PE_KOS points (PE_KOS1 without a shadow), each a compact place, its triangles in order by squares of 24 m halved again and again across the longer side.
  // (Without an index: things made one after another; triangles that touch stay together and in their order, for a patch lies on another by the order they are drawn in)
  function peKosi(g, mx, senca, kos) {
    const p = g.attributes.position.array, I = g.index ? g.index.array : null, n = (I ? I.length : g.attributes.position.count) / 3 | 0, X = new Float32Array(n), Z = new Float32Array(n), Q = new Map();
    let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9, od = 0; const daj = (t, x, z) => { const k = Math.floor(x / 24) + ',' + Math.floor(z / 24); let q = Q.get(k); if (!q) Q.set(k, q = { x: Math.floor(x / 24) * 24, z: Math.floor(z / 24) * 24, T: [] }); q.T.push(t); };
    const konec = (t) => { for (let i = od; i < t; i++) daj(i, (x0 + x1) / 2, (z0 + z1) / 2); od = t; };
    for (let t = 0; t < n; t++) { const a = (I ? I[t * 3] : t * 3) * 3, b = (I ? I[t * 3 + 1] : t * 3 + 1) * 3, c = (I ? I[t * 3 + 2] : t * 3 + 2) * 3;
      if (I) { daj(t, (p[a] + p[b] + p[c]) / 3, (p[a + 2] + p[b + 2] + p[c + 2]) / 3); continue; }
      const a0 = Math.min(p[a], p[b], p[c]), a1 = Math.max(p[a], p[b], p[c]), b0 = Math.min(p[a + 2], p[b + 2], p[c + 2]), b1 = Math.max(p[a + 2], p[b + 2], p[c + 2]);
      if (t > od && (a0 > x1 + 0.3 || a1 < x0 - 0.3 || b0 > z1 + 0.3 || b1 < z0 - 0.3)) { konec(t); x0 = z0 = 1e9; x1 = z1 = -1e9; }
      x0 = Math.min(x0, a0); x1 = Math.max(x1, a1); z0 = Math.min(z0, b0); z1 = Math.max(z1, b1); }
    if (!I) konec(n);
    const deli = (L, m) => { if (L.length < 2) return m > 1 ? [L] : L; let a0 = 1e9, a1 = -1e9, b0 = 1e9, b1 = -1e9, s = 0, u = 0, i = 0; for (const q of L) { a0 = Math.min(a0, q.x); a1 = Math.max(a1, q.x); b0 = Math.min(b0, q.z); b1 = Math.max(b1, q.z); s += q.T.length; }
      if (a1 - a0 >= b1 - b0) L.sort((q, r) => q.x - r.x || q.z - r.z); else L.sort((q, r) => q.z - r.z || q.x - r.x);
      const h = m >> 1, f = m > 1 ? h / m : 0.5; while (i < L.length - 1 && (i === 0 || u < s * f)) u += L[i++].T.length;
      return m > 1 ? [...(h > 1 ? deli(L.slice(0, i), h) : [L.slice(0, i)]), ...(m - h > 1 ? deli(L.slice(i), m - h) : [L.slice(i)])] : [...deli(L.slice(0, i), 1), ...deli(L.slice(i), 1)]; };
    const m = Math.min(mx, Math.max(1, Math.round(n * 3 / (kos || (senca ? PE_KOS : PE_KOS1))))), S = m > 1 ? deli([...Q.values()], m) : [[...Q.values()]], nv = g.attributes.position.count, R = new Int32Array(nv);
    return S.filter(L => L.length).map((L) => {
      const T = deli(L, 1).flatMap(q => q.T), V = [], J = new Uint32Array(T.length * 3), h = new THREE.BufferGeometry(); R.fill(-1);
      for (let t = 0; t < T.length; t++) for (let k = 0; k < 3; k++) { const a = I ? I[T[t] * 3 + k] : T[t] * 3 + k; if (R[a] < 0) { R[a] = V.length; V.push(a); } J[t * 3 + k] = R[a]; }
      for (const n in g.attributes) { const a = g.attributes[n], s = a.itemSize, B = new a.array.constructor(V.length * s); for (let i = 0; i < V.length; i++) for (let k = 0; k < s; k++) B[i * s + k] = a.array[V[i] * s + k];
        const b = new THREE.BufferAttribute(B, s, a.normalized); if (a.noSeason) b.noSeason = true; h.setAttribute(n, b); }
      if (I) h.setIndex(new THREE.BufferAttribute(V.length > 65535 ? J : new Uint16Array(J), 1)); h.computeBoundingSphere(); h.computeBoundingBox(); return h;
    });
  }
  // VISOKA: the grass clumps, the tall grass, the bushes and the gorse, instanced in chunks of 160 and 256 m that are drawn whole, laid out as plain meshes: the same places, shapes,
  // normals and colours, joined by material and cut as above. The instanced ones stay, not drawn, for the seasons to paint (Render's seasonWorld): each one's new colours are
  // brought over as it is painted. The clumps' wind (tuftWindMat): each blade's own sway in peW and peV, its phase in peW.w. (Lower settings hide them by distance: as they were)
  function peSadike(w) {
    const L = new Map(), nove = [], M4 = new THREE.Matrix4();
    const enak = (t) => (/tuftWind$/.test(t.customProgramCacheKey()) ? t.uuid : [t.color.getHex(), t.emissive.getHex(), t.side, t.opacity, t.alphaTest, t.polygonOffset, t.flatShading, t.depthWrite, t.reflectivity, t.fog, t.customProgramCacheKey(), Object.keys(t.userData).filter(k => k !== 'noVz').join()].join());   // (the bushes' and the tall grass's materials are alike)
    w.root.traverse((m) => { const t = m.material; if (!m.isInstancedMesh || !m.userData.vb || !m.instanceColor || m.name === 'crowd' || (m.castShadow && m.userData.th) || !m.visible || !t.isMeshLambertMaterial || t.map || t.transparent || !t.vertexColors || m.geometry.attributes.aPart || m.geometry.attributes.aCrowd) return;
      const k = [m.parent.uuid, enak(t), m.castShadow, m.receiveShadow, m.renderOrder].join('|'); if (!L.has(k)) L.set(k, []); L.get(k).push(m); });
    for (const M of L.values()) {
      const m0 = M[0], t0 = m0.material, veter = /tuftWind$/.test(t0.customProgramCacheKey()), nv = M.reduce((n, m) => n + m.count * m.geometry.attributes.position.count, 0), P = new Float32Array(nv * 3), N = new Float32Array(nv * 3), C = new Float32Array(nv * 3), J = [], W = veter && new Float32Array(nv * 4), V = veter && new Float32Array(nv * 2), Id = new Float32Array(nv);
      let o = 0; const od = [];
      for (const m of M) { const g = m.geometry, p = g.attributes.position, n = g.attributes.normal, I = g.index; od.push(o);
        for (let i = 0; i < m.count; i++) { m.getMatrixAt(i, M4); const e = M4.elements, dx = m.position.x, dz = m.position.z, sx = e[0] * e[0] + e[1] * e[1] + e[2] * e[2], sy = e[4] * e[4] + e[5] * e[5] + e[6] * e[6], sz = e[8] * e[8] + e[9] * e[9] + e[10] * e[10];
          for (let k = 0; k < (I ? I.count : p.count); k++) J.push(o + (I ? I.array[k] : k));
          for (let v = 0; v < p.count; v++, o++) { const x = p.getX(v), y = p.getY(v), z = p.getZ(v), a = n.getX(v) / sx, b = n.getY(v) / sy, c = n.getZ(v) / sz; Id[o] = o;
            P[o * 3] = e[0] * x + e[4] * y + e[8] * z + e[12] + dx; P[o * 3 + 1] = e[1] * x + e[5] * y + e[9] * z + e[13] + m.position.y; P[o * 3 + 2] = e[2] * x + e[6] * y + e[10] * z + e[14] + dz;
            const nx = e[0] * a + e[4] * b + e[8] * c, ny = e[1] * a + e[5] * b + e[9] * c, nz = e[2] * a + e[6] * b + e[10] * c, l = Math.hypot(nx, ny, nz) || 1; N[o * 3] = nx / l; N[o * 3 + 1] = ny / l; N[o * 3 + 2] = nz / l;
            if (veter) { const q = y * y * 0.16; W[o * 4] = q * e[0]; W[o * 4 + 1] = q * e[2]; W[o * 4 + 2] = q * 0.7 * e[8]; W[o * 4 + 3] = e[12] * 0.31 + e[14] * 0.23; V[o * 2] = q * 0.7 * e[10]; } } } }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('color', new THREE.BufferAttribute(C, 3)); if (veter) { g.setAttribute('peW', new THREE.BufferAttribute(W, 4)); g.setAttribute('peV', new THREE.BufferAttribute(V, 2)); }
      g.setAttribute('peId', new THREE.BufferAttribute(Id, 1)); g.setIndex(new THREE.BufferAttribute(new Uint32Array(J), 1));
      const G = peKosi(g, 64, m0.castShadow, peNocni ? 40000 : 0), kje = new Uint8Array(nv), v1 = new Uint32Array(nv); g.dispose();
      G.forEach((h, q) => { const a = h.attributes.peId.array; for (let v = 0; v < a.length; v++) { kje[a[v]] = q; v1[a[v]] = v; } h.deleteAttribute('peId'); h.attributes.color.noSeason = true; });
      let t = t0; if (veter) { t = t0.clone(); t.onBeforeCompile = (sh, r) => { t0.onBeforeCompile(sh, r); sh.vertexShader = sh.vertexShader.replace('uniform float uWind;', 'uniform float uWind;\nattribute vec4 peW;\nattribute vec2 peV;').replace('float wPh = 0.0;', 'float wPh = peW.w;').replace(/float wK = [^;]*;\s*transformed\.x \+= [^;]*;\s*transformed\.z \+= [^;]*;/, 'float wA = sin(uWind * 2.1 + wPh), wB = sin(uWind * 1.63 + wPh * 1.3);\ntransformed.x += peW.x * wA + peW.z * wB;\ntransformed.z += peW.y * wA + peV.x * wB;'); }; t.customProgramCacheKey = () => t0.customProgramCacheKey() + 'Pe'; }
      const nm = G.map((h) => { const m = new THREE.Mesh(h, t); m.name = m0.name; m.castShadow = m0.castShadow; m.receiveShadow = m0.receiveShadow; m.renderOrder = m0.renderOrder; m.matrixAutoUpdate = false; m.userData.noVz = true; if (peNocni) peDrobno.push(m); m0.parent.add(m); if (veter) peOkno(m); return m; });
      M.forEach((m, j) => { const c = m.geometry.attributes.color, u = m.instanceColor, S = c.itemSize;
        const barve = () => { let q = od[j]; for (let i = 0; i < m.count; i++) for (let v = 0; v < c.count; v++, q++) { const d = G[kje[q]].attributes.color.array, x = v1[q] * 3; for (let k = 0; k < 3; k++) d[x + k] = c.array[v * S + k] * u.array[i * 3 + k]; } for (const h of G) h.attributes.color.needsUpdate = true; };
        barve(); Object.defineProperty(u, 'needsUpdate', { set(v) { if (v === true) { this.version++; barve(); } } }); m.visible = false; });
      if (w.cull) { const S = new Set(M); w.cull = w.cull.filter(c => !S.has(c.m)); } nove.push(...nm);
    }
    return nove.length;
  }
  // VISOKA: the trees stand in chunks of 256 m, most of one to four, each drawn twice (its shadow too): those of one shape, where there are few of it, joined into places of up to PE_DREV points, the same trees
  const PE_DREV = 9000;
  function peDrevesa(w) {
    const L = new Map(); let iz = 0, v = 0;
    w.root.traverse((m) => { const u = m.userData; if (!m.isInstancedMesh || !u.vb || !u.th || !u.tb || Object.keys(u).length !== 3 || !m.instanceColor || !m.castShadow || !m.visible || m.customDepthMaterial || m.children.length) return;
      const k = [m.parent.uuid, m.material.uuid, u.tb.uuid, m.name, m.receiveShadow, m.renderOrder].join('|'); if (!L.has(k)) L.set(k, []); L.get(k).push(m); });
    const deli = (M, meja) => { if (M.length < 2 || M.reduce((n, m) => n + m.count, 0) <= meja) return [M]; const o = (a) => { const q = M.map(m => m.position[a]); return Math.max(...q) - Math.min(...q); }, a = o('x') > o('z') ? 'x' : 'z';
      M.sort((p, q) => p.position[a] - q.position[a]); const h = M.length >> 1; return [...deli(M.slice(0, h), meja), ...deli(M.slice(h), meja)]; };
    for (const A of L.values()) { const tv = A[0].geometry.attributes.position.count; if (tv * A.reduce((n, m) => n + m.count, 0) > PE_DREV * 4) continue; for (const M of deli(A, PE_DREV / tv)) {
      iz += M.length; v++; if (M.length < 2) continue;
      const m0 = M[0], n = M.reduce((k, m) => k + m.count, 0), g = new THREE.BufferGeometry(), S = M.map(m => m.geometry.boundingSphere.clone().applyMatrix4(m.matrix)), s = S[0].clone(), B = new THREE.Box3(); for (const q of S) B.union(q.getBoundingBox(new THREE.Box3()));
      for (const a in m0.geometry.attributes) g.setAttribute(a, m0.geometry.attributes[a]); if (m0.geometry.index) g.setIndex(m0.geometry.index);
      B.getCenter(s.center); s.radius = Math.max(...S.map(q => q.center.distanceTo(s.center) + q.radius)); const cx = s.center.x, cz = s.center.z, im = new THREE.InstancedMesh(g, m0.material, n), vb = []; let o = 0;
      const od = new THREE.InstancedBufferAttribute(new Float32Array(n * 2), 2); im.instanceColor = new THREE.InstancedBufferAttribute(new Float32Array(n * 3), 3); im.name = m0.name; g.setAttribute('peOd', od);
      for (const m of M) { const dx = m.position.x - cx, dz = m.position.z - cz, e = im.instanceMatrix.array; e.set(m.instanceMatrix.array, o * 16); im.instanceColor.array.set(m.instanceColor.array, o * 3);
        for (let i = o; i < o + m.count; i++) { for (const [k, q] of [[0, 12], [1, 14]]) { const f = e[i * 16 + q] * 0.37; od.array[i * 2 + k] = f - Math.floor(f); } e[i * 16 + 12] += dx; e[i * 16 + 14] += dz; } o += m.count; for (const b of m.userData.vb) vb.push(b.clone().translate(new THREE.Vector3(dx, 0, dz))); }
      g.boundingSphere = new THREE.Sphere(new THREE.Vector3(0, s.center.y, 0), s.radius); im.position.set(cx, 0, cz); im.updateMatrix(); im.matrixAutoUpdate = false; im.frustumCulled = im.castShadow = true; im.receiveShadow = m0.receiveShadow; im.renderOrder = m0.renderOrder;
      im.userData.vb = vb; im.userData.th = m0.userData.th; im.userData.tb = m0.userData.tb; peSenca(im); m0.parent.add(im); for (const m of M) m.parent.remove(m);
      if (w.cull) { const R = new Set(M), c0 = w.cull.length; w.cull = w.cull.filter(c => !R.has(c.m)); if (w.cull.length < c0) w.cull.push({ m: im, x: cx, z: cz, r: s.radius }); }
    } }
    return { iz, v };
  }
  // the holes in a crown's shadow (js/render-senca.js, leafDepth) begin at the tree's place in its own chunk: a joined tree brings that place along (peOd), so its shadow is the same
  const peSence = new Map();
  function peSenca(im) {
    let D; Object.defineProperty(im, 'customDepthMaterial', { configurable: true, enumerable: true, get: () => D, set(t0) {
      if (!t0 || !t0.isMeshDepthMaterial || t0.customProgramCacheKey() !== 'senca-leaf') { D = t0; return; }
      if (!peSence.has(t0)) { const t = t0.clone(); t.customProgramCacheKey = () => 'senca-leafPe';
        t.onBeforeCompile = (sh, r) => { t0.onBeforeCompile(sh, r); sh.vertexShader = sh.vertexShader.replace('uniform vec4 uHoles;', 'uniform vec4 uHoles; attribute vec2 peOd;').replace('fract( instanceMatrix[ 3 ].xz * 0.37 )', 'peOd'); }; peSence.set(t0, t); }
      D = peSence.get(t0); } });
  }
  function peOkno(m) {   // (what js/perf-mesta.js does, for a material with a vertex shader of its own, which it draws whole)
    const F = new THREE.Frustum(), M4 = new THREE.Matrix4(), v = new THREE.Vector3(), g = m.geometry, p = g.attributes.position.array, I = g.index.array, T = I.length, seg = Math.max(48, Math.ceil(T / 768)) * 3, B = [];
    for (let a = 0; a < T; a += seg) { const b = new THREE.Box3(); for (let j = a; j < Math.min(T, a + seg); j++) b.expandByPoint(v.fromArray(p, I[j] * 3)); B.push(b.expandByScalar(0.5)); }
    m.onBeforeRender = (r, sc, cam) => { F.setFromProjectionMatrix(M4.multiplyMatrices(cam.projectionMatrix, cam.matrixWorldInverse)); let a = 0, b = B.length; while (a < b && !F.intersectsBox(B[a])) a++; while (b > a && !F.intersectsBox(B[b - 1])) b--; g.setDrawRange(a * seg, Math.min(T, b * seg) - a * seg); };
    m.onAfterRender = () => g.setDrawRange(0, Infinity);
  }
  // the wild flowers of the verge (js/world.js verge, tuftGeo(true)) had heads 35 cm wide, one of them violet, lying by the kerbs like stars: heads less than half as wide,
  // on lower stems, white and yellow (»Videz, 12. krog«). Its own attributes: the shared shape is left as it is
  function peCvet(w) {
    const g0 = API.tuftGeo(true), p0 = g0.attributes.position, c0 = g0.attributes.color, p = p0.clone(), c = c0.clone(), n = p0.count / 3;   // (a flower: 9 points, the stem's 3 and the head's 6)
    for (let k = 0; k < n; k++) { const j = k * 9, x = p0.getX(j + 2), h = p0.getY(j + 2), z = p0.getZ(j + 2); if (j + 8 >= p0.count) break;
      for (let i = 0; i < 9; i++) { const v = j + i; p.setXYZ(v, x + (p0.getX(v) - x) * 0.42, i < 2 ? 0 : (h + (p0.getY(v) - h) * 0.42) * 0.7, z + (p0.getZ(v) - z) * 0.42); if (i > 2) { const q = k % 3 === 0 ? [0.95, 0.94, 0.88] : [0.93, 0.8, 0.22]; c.setXYZ(v, q[0], q[1], q[2]); } } }
    w.root.traverse((m) => { const g = m.isInstancedMesh && m.geometry; if (g && g.attributes.position === p0) { g.setAttribute('position', p); if (g.attributes.color === c0) g.setAttribute('color', c); } });
  }
  // »Videz, 15. krog«: the asphalt: the shared wear drew small closed rings of cracks and square outlines of patches with nothing in them, all over the lap: fewer and finer
  // cracks, no outlined patches (the road's own shader, js/world-cesta.js uCeX: its wear, its patched share); of the shared decals the outlined squares and the nets paler
  function peCesta(w) {
    const S = new Set(); w.root.traverse((m) => { const t = m.isMesh && m.material, U = t && t.userData && t.userData.ceU; if (U && U.uCeX && !S.has(t)) { S.add(t); U.uCeX.value.x *= PE_OB[0]; U.uCeX.value.w = PE_OB[1]; } });
  }
  const PE_OB = [0.6, 0];
  // the same fence picture on three meshes (the perimeter's, OSM's, the one over the barriers) and the road's lines on two, one of them without an index: one of each
  function peIste(w) {
    let f = null; const C = new Map(), en = (m) => { if (!m.geometry.index) { const n = m.geometry.attributes.position.count, J = new Uint32Array(n); for (let i = 0; i < n; i++) J[i] = i; m.geometry.setIndex(new THREE.BufferAttribute(J, 1)); } };
    w.root.traverse((m) => { const t = m.isMesh && m.material; if (!t || Array.isArray(t)) return;
      if (t.map && t.map === peMr) { if (!f) f = t; m.material = f; m.name = 'fences'; }
      else if (t.userData && t.userData.crte) { if (!C.has(t)) C.set(t, []); C.get(t).push(m); } });
    for (const L of C.values()) if (L.some(m => m.geometry.index) && L.some(m => !m.geometry.index)) for (const m of L) en(m);
  }
  // the steps of the stands, in squares of the builder's own, each of some thousand points at most: one mesh of them all
  function peStopnice(w) {
    const L = []; w.root.traverse((m) => { if (m.isMesh && m.name === 'standSteps' && m.visible && !m.geometry.index) L.push(m); });
    const m0 = L[0], A = m0 && m0.geometry.attributes; if (L.length < 2 || L.some(m => m.material !== m0.material || m.parent !== m0.parent || !m.matrix.equals(m0.matrix) || Object.keys(A).some(n => !m.geometry.attributes[n]))) return;
    const g = new THREE.BufferGeometry();
    for (const n in A) { const B = new A[n].array.constructor(L.reduce((s, m) => s + m.geometry.attributes[n].count, 0) * A[n].itemSize); let o = 0; for (const m of L) { const a = m.geometry.attributes[n], c = a.count * a.itemSize; B.set(a.array.subarray(0, c), o); o += c; }
      const b = new THREE.BufferAttribute(B, A[n].itemSize, A[n].normalized); if (A[n].noSeason) b.noSeason = true; g.setAttribute(n, b); }
    for (const m of L) { m.geometry.dispose(); if (m !== m0) m.parent.remove(m); }
    g.computeBoundingSphere(); g.computeBoundingBox(); m0.geometry = g;
  }
  // at night the world's own things cast no shadow (the moon's is a tenth of the day's and hardly to be seen; the cars keep theirs), nor are the faint shade at the feet of things and the bare spots in the grass drawn (a spot changes the dark picture by a tenth of one of 255 steps): the draw calls the headlights take, given back.
  // Every frame once the camera stands (dyn.afterCam), by the hour the renderer shows, so a night that falls or lifts during a race goes right
  function peNoc(w) {
    const L = [], H = [], Z = [], D = peDrobno.slice(), O = [], R = new Set(), prev = w.dyn && w.dyn.afterCam; let noc = false; if (!w.dyn || typeof Render === 'undefined') return;
    w.root.traverse((m) => { if (m.isMesh && m.castShadow) L.push(m); if (m.isMesh && (m.name === 'people' || m.name === 'crowd')) O.push(m); if (m.isMesh && (m.name === 'ao' || m.name === 'krpe') && m.visible) H.push(m); });
    w.dyn.afterCam = (cam, car) => { if (prev) prev(cam, car);
      const n = !!Render.atmos && Render.atmos.tod === 'night'; if (n !== noc) { noc = n; if (!Z.length) w.root.traverse((m) => { if (m.name === 'zaslon-okvir') { Z.push(m); if (m.castShadow) L.push(m); } });   // (the big screen's frame comes after the world)
        for (const m of L) m.castShadow = !n; for (const m of H) m.visible = !n; if (!n) for (const m of D) m.visible = true; }
      if (n) for (const m of D) { const b = m.geometry.boundingBox, x = cam.position.x, z = cam.position.z; m.visible = Math.hypot(Math.max(b.min.x - x, 0, x - b.max.x), Math.max(b.min.z - z, 0, z - b.max.z)) < PE_TEMA; }
      for (const m of R) if (!m.visible) m.visible = true;   // (hidden here the frame before)
      R.clear(); if (n) for (const m of O) { if (!m.visible) continue; if (!m.geometry.boundingSphere) m.geometry.computeBoundingSphere(); const b = m.geometry.boundingSphere, e = m.matrixWorld.elements;
        if (Math.hypot(b.center.x + e[12] - cam.position.x, b.center.z + e[14] - cam.position.z) > 100 + b.radius) { m.visible = false; R.add(m); } } };
  }
  // a world built for the night (VISOKA) is cut into bigger pieces (the grass, the soft verge and the willows bigger still: nearly all of them is in view anyway), fewer calls: it casts no shadow then (peNoc), so there is room in the points for the calls the headlights and the floodlights take
  function peMera(opts) {
    const n = opts.tier > 1 && typeof Render !== 'undefined' && Render.atmos && Render.atmos.tod === 'night';
    peDrobno.length = 0; peNocni = n; PE_KOS = n ? 56000 : 28000; PE_KOS1 = n ? 48000 : opts.tier > 1 ? 18000 : 15000;
  }
  // »Videz, 16. krog«: the small things drawn alone, each a call: joined with their like (VISOKA). The chequered line across the road, some cells of a picture, as painted squares with the pit lane's lines, and those with
  // the road's own (the same paint, worn as they are); the double-sided plain things with the other plain ones, their triangles laid twice; the gantry's one board and the small
  // windows in one picture, the people of two stands side by side in one mesh. The same places, shapes and colours
  function peMali(w) {
    let vz = null, pit = null, ces = null, sah = null, ds = null, fas = null, ljudje = []; const okna = [], mat = new Map();
    w.root.traverse((m) => { const t = m.isMesh && !m.isInstancedMesh && m.material, g = t && m.geometry; if (!t || Array.isArray(t) || !t.isMeshLambertMaterial || !m.visible || m.parent.visible === false || !m.matrix.equals(PE_ID) || m.children.length || Object.keys(m.userData).length) return;
      if (m.name === 'people') { ljudje.push(m); return; }
      const n = g.attributes.position.count, i = t.map && t.map.image, u = t.userData;
      if (u.crte) { if (u.ceU) ces = ces || m; else (pit = pit || []).push(m); }
      else if (!i && !m.name && t.vertexColors && t.side === THREE.FrontSide && !u.noVz && !t.transparent && !g.index) { mat.set(t, (mat.get(t) || 0) + n); if (!vz || mat.get(t) > mat.get(vz.material)) vz = m; }
      else if (!i && !m.name && t.vertexColors && t.side === THREE.DoubleSide && !t.transparent && !u.noVz && n < 6000 && !g.attributes.peW) (ds = ds || []).push(m);
      else if (i && n === 6 && !g.index && i.width === 64 && i.height === 16) sah = m;
      else if (i && t.map === API.peFas) { if (fas && fas.material !== t && fas.material.vertexColors === t.vertexColors && fas.material.side === t.side && fas.material.color.equals(t.color)) m.material = fas.material; else fas = fas || m; }   // (the facade picture stays its own: the game lights its windows at night, Render.litWindows)
      else if (i && !g.index && !m.name && n < 100 && !t.transparent && !m.castShadow) okna.push(m); });
    const plos = (m, P, N, C) => { const g = new THREE.BufferGeometry(); for (const [k, a] of [['position', P], ['normal', N], ['color', C]]) g.setAttribute(k, new THREE.BufferAttribute(new Float32Array(a), 3)); const q = new THREE.Mesh(g, m.material); q.name = m.name; q.castShadow = m.castShadow; q.receiveShadow = m.receiveShadow; q.renderOrder = m.renderOrder; q.matrixAutoUpdate = false; m.parent.add(q); return q; };
    const proc = (m) => { m.parent.remove(m); m.geometry.dispose(); };
    if (sah && pit) {   // (two triangles, the corners by their uv; a square of the picture is 4 points)
      const g = sah.geometry, p = g.attributes.position, U = g.attributes.uv, i = sah.material.map.image, D = i.getContext('2d').getImageData(0, 0, 64, 16).data, u1 = Math.max(...[0, 1, 2, 3, 4, 5].map(k => U.getX(k))), v1 = Math.max(...[0, 1, 2, 3, 4, 5].map(k => U.getY(k))), kot = (a, b) => { for (let k = 0; k < 6; k++) if (Math.abs(U.getX(k) - a) + Math.abs(U.getY(k) - b) < 1e-6) return new THREE.Vector3().fromBufferAttribute(p, k); return null; };
      const o = kot(0, 0), a = kot(u1, 0), b = kot(0, v1), c = kot(u1, v1), nx = Math.round(u1 * 16), nv = Math.round(v1 * 4);
      if (o && a && b && c && nx && nv && sah.material.map.repeat.x === 1) { const P = [], N = [], C = [], K = new THREE.Color(), tk = (x, y) => new THREE.Vector3().copy(o).addScaledVector(new THREE.Vector3().subVectors(a, o), x / nx).addScaledVector(new THREE.Vector3().subVectors(b, o), y / nv), gor = new THREE.Vector3().subVectors(a, o).cross(new THREE.Vector3().subVectors(b, o)).y > 0;
        for (let x = 0; x < nx; x++) for (let y = 0; y < nv; y++) { const d = ((15 - (y * 4 + 2)) * 64 + x * 4 + 2) * 4; K.setRGB(D[d] / 255, D[d + 1] / 255, D[d + 2] / 255); if (sah.material.map.colorSpace === THREE.SRGBColorSpace || sah.material.map.encoding === 3001) K.convertSRGBToLinear();
          const q = [tk(x, y), tk(x + 1, y), tk(x + 1, y + 1), tk(x, y + 1)]; for (const k of gor ? [0, 1, 2, 0, 2, 3] : [0, 2, 1, 0, 3, 2]) { P.push(q[k].x, q[k].y, q[k].z); N.push(0, 1, 0); C.push(K.r, K.g, K.b); } }
        pit.push(plos(pit[0], P, N, C)); proc(sah); } }
    if (pit && ces) { for (const m of pit) { m.material = ces.material; m.name = ces.name; m.renderOrder = ces.renderOrder; m.castShadow = ces.castShadow; m.receiveShadow = ces.receiveShadow; const g = m.geometry; if (ces.geometry.index && !g.index) { const J = new Uint32Array(g.attributes.position.count); for (let k = 0; k < J.length; k++) J[k] = k; g.setIndex(new THREE.BufferAttribute(J, 1)); } } }
    if (ds && vz) for (const m of ds) { const g = m.geometry, I = g.index, n = I ? I.count : g.attributes.position.count, A = ['position', 'normal', 'color'].map(k => g.attributes[k]), B = [[], [], []]; if (A.some(a => !a || a.itemSize !== 3)) continue;
      for (const s of [1, -1]) for (let t = 0; t < n; t += 3) for (const q of s > 0 ? [0, 1, 2] : [0, 2, 1]) { const v = I ? I.getX(t + q) : t + q; for (let j = 0; j < 3; j++) { const f = j === 1 ? s : 1; B[j].push(A[j].getX(v) * f, A[j].getY(v) * f, A[j].getZ(v) * f); } }
      const q = plos(vz, ...B); q.castShadow = m.castShadow; q.receiveShadow = m.receiveShadow; proc(m); }
    if (okna.length > 1) {   // (the pictures side by side in one, a repeated one as often as it is seen; a border of its own round each)
      const cv = document.createElement('canvas'), x = cv.getContext('2d'), M = [], W = 512, H = 512; cv.width = W; cv.height = H; let cy = 8;
      for (const m of okna) { const U = m.geometry.attributes.uv, t = m.material.map, i = t.image; let a = 1e9, b = -1e9, c = 1e9, d = -1e9; for (let k = 0; k < U.count; k++) { a = Math.min(a, U.getX(k)); b = Math.max(b, U.getX(k)); c = Math.min(c, U.getY(k)); d = Math.max(d, U.getY(k)); }
        const u0 = Math.floor(a * i.width + 0.01), v0 = Math.floor(c * i.height + 0.01), v1 = Math.ceil(d * i.height - 0.01), sw = Math.ceil(b * i.width - 0.01) - u0, sh = v1 - v0; if (sw > W - 16 || cy + sh + 8 > H || t.repeat.x !== 1 || t.repeat.y !== 1 || t.offset.x || t.offset.y || m.material.color.getHex() !== 0xffffff) continue;
        x.save(); x.beginPath(); x.rect(4, cy - 4, sw + 8, sh + 8); x.clip(); for (let k = Math.floor(a) - 1; k <= Math.ceil(b); k++) for (let q = Math.floor(c) - 1; q <= Math.ceil(d); q++) if (t.wrapS === THREE.RepeatWrapping || (k === 0 && q === 0)) x.drawImage(i, 8 + k * i.width - u0, cy + v1 - (q + 1) * i.height); x.restore();
        M.push([m, cy, u0, v1, i.width, i.height]); cy += sh + 16; }
      if (M.length > 1) { const m0 = M[0][0], t = new THREE.CanvasTexture(cv), mt = new THREE.MeshLambertMaterial({ map: t, vertexColors: true }); for (const k of ['colorSpace', 'encoding', 'anisotropy']) if (k in m0.material.map) t[k] = m0.material.map[k];
        for (const [m, y, u0, v1, iw, ih] of M) { const U = m.geometry.attributes.uv, B = new Float32Array(U.count * 2); for (let k = 0; k < U.count; k++) { B[k * 2] = (8 + U.getX(k) * iw - u0) / W; B[k * 2 + 1] = 1 - (y + v1 - U.getY(k) * ih) / H; }
          m.geometry.setAttribute('uv', new THREE.BufferAttribute(B, 2)); if (!m.material.vertexColors) m.geometry.setAttribute('color', new THREE.BufferAttribute(new Float32Array(U.count * 3).fill(1), 3)); m.material = mt; m.receiveShadow = true; m.renderOrder = 0; } } }
    // the ragged edge of the asphalt with the soft roadside's own picture and state (its quarters of the lap too); the worn grass in one picture with the road's decals
    const rob = [], meh = []; let obr = null, dek = null; w.root.traverse((m) => { const t = m.isMesh && m.material, i = t && t.map && t.map.image; if (m.name === 'roadside-edge') rob.push(m); else if (m.name === 'roadside-soft') meh.push(m); else if (m.name === 'worn') obr = m; else if (i && !m.isInstancedMesh && !m.name && t.transparent && t.polygonOffset && i.width === 1024 && i.height === 1024) dek = dek || m; });
    if (meh.length && rob.length && rob[0].material.map === meh[0].material.map) for (const m of rob) { m.material = meh[0].material; m.name = meh[0].name; }
    if (obr && dek && dek.geometry.index && obr.geometry.attributes.color.itemSize === dek.geometry.attributes.color.itemSize) { const D = [], t0 = dek.material.map, H = 1024 + 16 + 256; w.root.traverse((m) => { if (m.isMesh && m.material === dek.material) D.push(m); });
      if (D.every(m => m.geometry.attributes.uv.array.every(v => v >= -1e-4 && v <= 1.0001))) { const cv = document.createElement('canvas'), x = cv.getContext('2d'); cv.width = 1024; cv.height = H; x.drawImage(t0.image, 0, 0); x.drawImage(obr.material.map.image, 0, 1040);
        const t = new THREE.CanvasTexture(cv); for (const k of ['colorSpace', 'encoding', 'anisotropy']) if (k in t0) t[k] = t0[k];
        const uv = (m, su, y, h) => { const a = m.geometry.attributes.uv, B = new Float32Array(a.count * 2); for (let k = 0; k < a.count; k++) { B[k * 2] = a.getX(k) * su; B[k * 2 + 1] = 1 - (y + (1 - a.getY(k)) * h) / H; } m.geometry.setAttribute('uv', new THREE.BufferAttribute(B, 2)); };
        for (const m of D) uv(m, 1, 0, 1024); uv(obr, 0.25, 1040, 256); dek.material.map = t; obr.material = dek.material; obr.name = dek.name; obr.renderOrder = dek.renderOrder; obr.castShadow = dek.castShadow; obr.receiveShadow = dek.receiveShadow; } }
    // the people of two stands side by side in one mesh
    for (let i = 0; i < ljudje.length; i++) for (let j = i + 1; j < ljudje.length; j++) { const a = ljudje[i], b = ljudje[j], A = a.geometry, B = b.geometry; if (a.material !== b.material || A.index || B.index) continue; A.computeBoundingSphere(); B.computeBoundingSphere(); if (A.boundingSphere.center.distanceTo(B.boundingSphere.center) > 45) continue;
      for (const n in A.attributes) { const p = A.attributes[n], q = B.attributes[n], C = new p.array.constructor(p.array.length + q.array.length); C.set(p.array); C.set(q.array, p.array.length); A.setAttribute(n, new THREE.BufferAttribute(C, p.itemSize, p.normalized)); } A.computeBoundingSphere(); A.boundingBox = null; proc(b); ljudje.splice(j--, 1); }
  }
  // NIZKA (»Videz, 17. krog«): the shadow of a tree there is a diamond of eight faces over its crown (js/world.js, treeShadow), which laid a sharp dark square on the grass, away
  // from the trunk. The same width with ragged lobes and a thin trunk under it: the outline of a crown on its stem. The trees and the draw calls stay
  function peSenceDreves(w) {
    const K = new Map(); let n = 0;
    for (const [m] of w.shadowLo || []) { const g = m.geometry, p = g.attributes.position; if (!m.isInstancedMesh || p.count !== 6 || !g.index || g.index.count !== 24) continue;
      let q = K.get(p); if (!q) { const cx = p.getX(0), cz = p.getZ(0), y1 = p.getY(0), y0 = p.getY(1), yw = p.getY(2), rx = p.getX(2) - cx, rz = p.getZ(3) - cz, A = [], I = [], h = y1 - y0;
        // (two ragged leaf storeys, each a flat cone with uneven lobes, the upper one smaller and to the side: a closed body from foot to top is a plain polygon again on the ground)
        for (const [N, yb, dy, r, ox, oz, e] of [[11, yw - h * 0.08, 0.2, 1, 0, 0, 3], [8, yw + (y1 - yw) * 0.42, 0.16, 0.66, 0.16, -0.12, 5]]) { const b = A.length / 3; A.push(cx + rx * ox, yb + h * dy, cz + rz * oz);
          for (let k = 0; k < N; k++) { const a = (k + 0.5 * (peH(k, e) - 0.5)) / N * TAU, f = r * (k % 2 ? 0.62 + 0.14 * peH(k, 9) : 0.86 + 0.16 * peH(k, 6)); A.push(cx + rx * (ox + Math.cos(a) * f), yb + h * 0.1 * (peH(k, 8) - 0.5), cz + rz * (oz + Math.sin(a) * f)); I.push(b, b + 1 + (k + 1) % N, b + 1 + k); } }
        const b = A.length / 3; A.push(0.022, 0, 0, -0.022, 0, 0, 0, 0, 0.022, 0, 0, -0.022, cx, yw, cz); I.push(b, b + 1, b + 4, b + 2, b + 3, b + 4);
        K.set(p, q = [new THREE.Float32BufferAttribute(A, 3), new THREE.Uint16BufferAttribute(I, 1)]); }
      g.setAttribute('position', q[0]); g.setIndex(q[1]); n++; }
    return n;
  }
  function peLahko(w, track, opts, scene) {
    peMera(opts); return API.ownRnd(() => { if (!opts.tier) peSenceDreves(w); peCvet(w); peCesta(w); if (opts.tier > 1) { peIste(w); peStopnice(w); peMali(w); } const r = peZdruzi(w), d = opts.tier > 1 ? peDrevesa(w) : null, s = opts.tier > 1 ? peSadike(w) : 0, q = World.perfMesta.mark(w, track, opts, scene, 600); peNoc(w); return { iz: r.iz, v: r.v, sadike: s, drevesa: d, meshes: q.meshes }; });
  }
  World.keep('NR', 'pembrey');   // (its grids kept between its builds; World.build frees the others')
  // »Videz, 8. krog«: the autumn is this track's own (as js/world-bigsur.js): the shared one turns every green to straw and the grass picture orange once more, and on this
  // coast's straw-coloured grass the two together were bright orange, with red gorse and pines, both evergreen. So the builder colours the autumn itself (peJesen: the
  // grass a shade browner, the birches yellow, little bloom on the gorse) and the render leaves it as built; the winter's snow is the shared one
  World.ext.pembrey = (scene, tex, opts) => {
    API.peJesen = !!opts && opts.season === 'autumn'; API.peFas = tex.facade;
    if (World.perfMesta) World.perfMesta.BY.pembrey = peLahko; if (World.telefonSpoj) World.telefonSpoj.BY.pembrey = { off: true };   // (peZdruzi joins the meshes on NIZKA too)
    return API.extThen(World.ext.rbring(scene, tex, opts), (out) => { peRobnik(out, tex); peMreza(out, tex); peGume(out, tex); peSkladi(out, tex, scene); peBoksi(out, tex); peGaraze(out, tex); peStrehaBoksov(out); peSipine(out); out.season = API.peJesen ? 'autumn' : 'summer'; out.paintFor = (q) => (q === 'autumn' ? 'autumn' : 'summer'); return out; });   // (the shared builder: js/world-rbring.js)
  };
  // the pit lane and its apron (»Videz, 11. krog«) in the old tarmac of the links and the paddock (js/world-pembrey-obcestje.js asfaltTex), not in the road's own: the
  // builder lays them in the road's material, their uv the place in the world / 8 m, which the road's never is. The same mesh, only its picture changes
  function peBoksi(out, tex) {
    const t = API.peAsfalt; API.peAsfalt = null; if (!t || !out.asphaltMat) return; let mt = null;
    out.root.traverse((m) => {
      if (!m.isMesh || m.material !== out.asphaltMat) return; const P = m.geometry.attributes.position, U = m.geometry.attributes.uv; if (!P || !U) return;
      for (let k = 0; k < P.count; k += 7) if (Math.abs(U.getX(k) - P.getX(k) / 8) > 0.01 || Math.abs(U.getY(k) + P.getZ(k) / 8) > 0.01) return;
      for (let k = 0; k < U.count; k++) U.setXY(k, U.getX(k) * 8 / 3, U.getY(k) * 8 / 3);   // (3 m to the unit, as the links)
      U.needsUpdate = true; if (!mt) { mt = out.asphaltMat.clone(); mt.map = t; mt.userData.wear = true; } m.material = mt;   // (wear: darker in the rain, with the links)
    });
  }
  // »Videz, 15. krog«: the garages of a small club circuit on an old airfield: the shared builder's row was bright white under a blue
  // glass floor, with every crew's colour full on its front and the player's own as one door across the bay. The same boxes in muted tones (weathered pale sheeting, grey
  // roofs, the glass and the bands greyed), no glazed tower 17 m high (noTower), grey doors (garVrata), the renderer's own coloured bands and door left out. The bays are read
  // from out.pitBoxes; only the colours of points within the row (10 m deep behind their front) change; each bay's windows
  // in a shade of their own, a step or two apart: which windows are lit at night goes by the wall's colour
  function peGaraze(out, tex) {
    const L = out.pitBoxes; if (!L || !L.length) return; const a = L[0], b = L[L.length - 1], tx = b.ox - a.ox, tz = b.oz - a.oz, l = Math.hypot(tx, tz) || 1, X = tx / l, Z = tz / l, f = a.gar ? a.gar.wall ? a.gar.wall[0] : a.gar.band[0] : a.base + 9;
    for (const q of L) { q.noBand = true; if (q.gar) delete q.gar.wall; }
    const sx = a.nx, sz = a.nz, siv = (c, o, m, t) => { const g = (c[o] + c[o + 1] + c[o + 2]) / 3; for (let k = 0; k < 3; k++) c[o + k] = (c[o + k] + (g - c[o + k]) * m) * t[k]; };
    out.root.traverse((m) => {
      if (!m.isMesh || m.isInstancedMesh || !m.material || !m.geometry.attributes.color) return; const fa = m.material.map === tex.facade; if (m.material.map && !fa) return;
      const P = m.geometry.attributes.position, C = m.geometry.attributes.color, NN = m.geometry.attributes.normal, c = C.array, kv = m.geometry.index ? 4 : 6; if (C.itemSize !== 3 || C.normalized) return; let n = 0;
      for (let k = 0; k < P.count; k++) { const dx = P.getX(k) - a.ox, dz = P.getZ(k) - a.oz, u = dx * X + dz * Z, w = dx * sx + dz * sz; if (u < -16 || u > l + 16 || w < f - 1.2 || w > f + 11) continue;
        const o = k * 3, hi = Math.max(c[o], c[o + 1], c[o + 2]), lo = Math.min(c[o], c[o + 1], c[o + 2]); n++;
        if (fa) { const j = k - k % kv; let y = 0; for (let e = 0; e < kv; e++) y += ((P.getX(j + e) - a.ox) * X + (P.getZ(j + e) - a.oz) * Z) / kv; const h = Math.sin((Math.floor(y / 10) + 40) * 12.9898) * 43758.5453, t = 0.65 + 0.025 * Math.floor((h - Math.floor(h)) * 5); siv(c, o, 0.7, [t, t, t * 0.985]); } else if (hi - lo > 0.12) siv(c, o, 0.7, [0.72, 0.72, 0.71]); else if (lo > 0.6) { const s = NN && NN.getY(k) > 0.8 ? 0.62 : 0.79; siv(c, o, 0, [s, s * 0.993, s * 0.965]); } }
      if (n) C.needsUpdate = true;
    });
  }
  // the kerbs' own texture (curbTex) is not known to the shared worn verge (js/world-prehod.js): it took the kerb itself for ground, with a lilac strip over most of its red and
  // blue, and, finding no kerbs, left room for one on both sides, a brown strip in the grass opposite each. So: the kerbs' material two-sided, which is never ground there,
  // and the same shape once more under the shared kerb texture, never drawn, for that file to read where the kerbs lie
  function peRobnik(out, tex) {
    if (!peRob || !tex.curb) return; const L = []; out.root.traverse((m) => { if (m.isMesh && m.material && m.material.map === peRob) L.push(m); });
    const mat = new THREE.MeshLambertMaterial({ map: tex.curb });
    for (const m of L) { m.material.side = THREE.DoubleSide; const k = new THREE.Mesh(m.geometry, mat); k.name = 'robnik-mera'; k.visible = false; k.matrixAutoUpdate = false; k.matrix.copy(m.matrix); m.parent.add(k); }
    peRob = null;
  }
})();
