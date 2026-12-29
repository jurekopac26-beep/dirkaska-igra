/* ===================================================================================================================================
   WORLD — Ujarrás, Costa Rica: the old railway's level crossing, the cemetery beside it (21. 12. 2026), laid over
   the gore world js/world-ujarras.js builds
   -----------------------------------------------------------------------------------------------------------------------------------
   How: as js/world-ujarras-obcestje.js: World.ext.ujarras is wrapped, World.gore.build gets this file's keepOut and extra after the
   others'. Nothing else of the track is changed: no new def.sideRoads, stubs or gaps, so driving, physics and def.hills stay as they are.
   Drawn (OpenStreetMap):
     w221608660 (disused:railway=rail, gauge=1067): rusty rails on a bed the grass has taken, 2,84 km into the race across the road at
       n2036650296 (railway=level_crossing), where the rails lie flush in the asphalt; a St Andrew's cross without words each way;
     w572403515 (landuse=cemetery): its outline as a low white wall with a gate, plain white graves in rows, no names; the ten measured
       buildings (def.bld) inside it as low white vaults, not as dwellings (24. 12. 2026);
   Calle El Rincón (w326466776) beside it is drawn in js/world-ujarras-obcestje.js, 245 m of it (23. 12. 2026: here no more, not twice).
   The wall, the graves' rows and the cross are not in OSM (only the outline and the crossing are): drawn plain, see docs/vprasanja.md,
   ujarras-prehod-7-12. Its answers: World.ujarrasPrehod.moznost, or ?prehod=1|2|3 in the address: 1 the crossing and the cemetery (drawn
   now), 2 the crossing alone, 3 neither.
   The coordinates hang on the viewpoint (def.vistas[0]), so a new start line moves them along with the rest.
   Data: © OpenStreetMap contributors, ODbL 1.0 (README.md, »Zasluge«), 21. 12. 2026
   =================================================================================================================================== */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.gore || !World.ext || typeof World.ext.ujarras !== 'function') return;
  const API = World.api, { GB, clamp, box, vrGround, vrNear } = API;

  // ---- the data: x east, z south, metres; VIEW is the viewpoint in the same frame ----
  const VIEW = [-751.3, -315.9];
  const RAIL = [-1502.7, -680.8, -1472.9, -695.0, -1420.4, -727.1, -1391.3, -747.0, -1364.4, -772.2, -1355.2, -789.9, -1348.6, -808.6, -1339.0, -848.1, -1336.6, -876.7, -1342.2, -916.1,
    -1349.6, -953.8];
  const CROSS = [-1364.4, -772.2];
  const CEM = [-1412.9, -849.9, -1401.2, -824.7, -1384.1, -828.8, -1375.3, -797.2, -1400.0, -762.2, -1447.1, -722.4, -1468.2, -757.5, -1478.8, -787.9, -1491.2, -821.2];
  const GAUGE = 1.067, FADE = 14;
  const q0 = typeof location !== 'undefined' && /[?&]prehod=([123])\b/.exec(location.search || '');
  const CO = World.ujarrasPrehod = { moznost: q0 ? +q0[1] : 1, keepOut, extra, vault: (x, z) => ownHouse(x, z), stats: null };   // (vault: is the measured building at x, z one of the cemetery's; the track's houses leave it out)

  // ---- helpers (no rng: the world's own random sequence stays as it was) ----
  const hash = (i, j) => { let h = Math.imul(i, 374761393) + Math.imul(j, 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
  const patch = (x, z, w) => { const u = x / w, v = z / w, i = Math.floor(u), j = Math.floor(v), fu = u - i, fv = v - j, su = fu * fu * (3 - 2 * fu), sv = fv * fv * (3 - 2 * fv);
    const a = hash(i, j), b = hash(i + 1, j), c = hash(i, j + 1), d = hash(i + 1, j + 1); return a + (b - a) * su + (c - a) * sv + (a - b - c + d) * su * sv; };
  const sm = (t) => { t = clamp(t, 0, 1); return t * t * (3 - 2 * t); };
  const mul = (c, f) => [c[0] * f, c[1] * f, c[2] * f];
  const at = (L) => {   // the list in the track's frame
    const v = API.T && API.T.def && API.T.def.vistas && API.T.def.vistas[0], dx = v ? v[0] - VIEW[0] : 0, dz = v ? v[1] - VIEW[1] : 0;
    return L.map((c, k) => c + (k % 2 ? dz : dx));
  };
  const line = (L, step) => {   // points step m apart: x, z, the metres along, the unit tangent (smoothed over the corners)
    const S = [0]; for (let k = 2; k < L.length; k += 2) S.push(S[S.length - 1] + Math.hypot(L[k] - L[k - 2], L[k + 1] - L[k - 1]));
    const len = S[S.length - 1], raw = (s) => { s = clamp(s, 0, len); let k = 0; while (k < S.length - 2 && S[k + 1] < s) k++; const t = (s - S[k]) / (S[k + 1] - S[k] || 1); return [L[2 * k] + (L[2 * k + 2] - L[2 * k]) * t, L[2 * k + 1] + (L[2 * k + 3] - L[2 * k + 1]) * t]; };
    const pos = (s) => { const r = Math.min(7, s, len - s); if (r < 0.2) return raw(s); let x = 0, z = 0; for (let k = -3; k <= 3; k++) { const p = raw(s + r * k / 3); x += p[0]; z += p[1]; } return [x / 7, z / 7]; };
    const n = Math.max(2, Math.round(len / step)), O = [];
    for (let k = 0; k <= n; k++) { const s = len * k / n, p = pos(s), a = pos(Math.max(0, s - 1)), b = pos(Math.min(len, s + 1)), l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; O.push({ x: p[0], z: p[1], s, tx: (b[0] - a[0]) / l, tz: (b[1] - a[1]) / l, e: Math.min(s, len - s) }); }
    return O;
  };
  const inPoly = (P, x, z) => { let c = false; for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) if ((P[i + 1] > z) !== (P[j + 1] > z) && x < (P[j] - P[i]) * (z - P[i + 1]) / (P[j + 1] - P[i + 1]) + P[i]) c = !c; return c; };
  const edgeD = (P, x, z) => { let d = 1e9; for (let i = 0, j = P.length - 2; i < P.length; j = i, i += 2) { const dx = P[i] - P[j], dz = P[i + 1] - P[j + 1], t = clamp(((x - P[j]) * dx + (z - P[j + 1]) * dz) / (dx * dx + dz * dz), 0, 1); d = Math.min(d, Math.hypot(x - P[j] - dx * t, z - P[j + 1] - dz * t)); } return d; };
  const barAt = (nr) => (nr.lat > 0 ? API.T.br : API.T.bl)[nr.i];
  // the verge's height at offset o from sample i on a side: js/world-gore.js vProf without snow or side-road mouths (as js/world-ujarras-obcestje.js)
  const vergeY = (T, i, side, o) => {
    const bar = side > 0 ? T.br[i] : T.bl[i], e = T.wAt ? T.wAt(i) : T.w, y = T.hy[i];
    const gAt = (q) => vrGround(T.px[i] + T.nx[i] * side * q, T.pz[i] + T.nz[i] * side * q) - y, lift = (q, h) => [q, Math.max(h, gAt(q) + 0.05)];
    const Q = API.sledProf(T, i, side, [[e + 0.6, -0.02], lift(Math.max(e + 1.2, bar - 0.7), -0.12), [bar + 0.45, Math.min(-0.42, gAt(bar + 0.45) - 0.25)], lift(bar + 1.15, -0.3), [bar + 1.9, gAt(bar + 1.9) + 0.03]]);
    let k = 0; while (k < Q.length - 2 && Q[k + 1][0] < o) k++;
    const a = Q[k], b = Q[k + 1]; return y + a[1] + (b[1] - a[1]) * clamp((o - a[0]) / Math.max(1e-3, b[0] - a[0]), 0, 1);
  };
  // what is laid lies on the ground; by the road on a straight fill from the asphalt's edge over the ditch out to the ground
  const ground = (x, z) => {
    const T = API.T, nr = vrNear(x, z), gy = vrGround(x, z); if (nr.i < 0) return gy + 0.05;
    const i = nr.i, side = nr.lat > 0 ? 1 : -1, o = Math.abs(nr.lat), e = T.wAt ? T.wAt(i) : T.w, o1 = barAt(nr) + 1.9; if (o >= o1) return gy + 0.05;
    const dh = nr.hn - T.hy[i], yOut = vergeY(T, i, side, o1) + dh, yE = nr.hn - 0.02;
    return Math.max(yE + (yOut - yE) * clamp((o - e - 0.6) / Math.max(0.5, o1 - e - 0.6), 0, 1), o > e + 0.6 ? vergeY(T, i, side, o) + dh : -1e9) + 0.05;
  };
  const QQ = {};
  const roadY = (x, z, nr) => { const T = API.T; if (typeof T.query === 'function' && typeof T.yAt === 'function') { const y = T.yAt(T.query(x, z, nr.i, QQ)); if (Math.abs(y - nr.hn) < 0.6) return y; } return nr.hn; };
  const halfW = (nr) => (API.T.wAt ? API.T.wAt(nr.i) : API.T.w);
  const onRoad = (x, z) => { const nr = vrNear(x, z); return nr.i >= 0 && Math.abs(nr.lat) < halfW(nr) + 0.05 ? nr : null; };

  // ---- no trees, rocks nor pennants on what is drawn here: gore.build calls this before it plants them ----
  function keepOut(push) {
    if (CO.moznost === 3) return;
    for (const p of line(at(RAIL), 2.5)) push(p.x, p.z, 2.6);
    if (CO.moznost !== 1) return;
    const P = at(CEM); let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let k = 0; k < P.length; k += 2) { x0 = Math.min(x0, P[k]); x1 = Math.max(x1, P[k]); z0 = Math.min(z0, P[k + 1]); z1 = Math.max(z1, P[k + 1]); }
    for (let x = x0; x <= x1; x += 4) for (let z = z0; z <= z1; z += 4) if (inPoly(P, x, z)) push(x, z, 3.2);
  }

  // ---- the meshes ----
  function extra(ctx) {
    const st = CO.stats = { moznost: CO.moznost, railM: 0, sleepers: 0, graves: 0, far: 0, wallM: 0, vaults: 0, signs: 0, meshes: 0 };
    if (!ctx || !ctx.scen || !ctx.root) return;
    const CR = ctx.CR && typeof ctx.CR.avoid === 'function' ? ctx.CR : null, avoid = (x, z, r) => { if (CR && vrNear(x, z).i >= 0) CR.avoid(x, z, r); };
    const add = (g, o, order) => { if (g.empty) return; const m = new THREE.Mesh(g.geometry(), new THREE.MeshLambertMaterial(Object.assign({ vertexColors: true, polygonOffset: true, polygonOffsetFactor: -3, polygonOffsetUnits: -6 }, o)));
      m.receiveShadow = true; m.matrixAutoUpdate = false; m.updateMatrix(); m.name = 'ujarras-zeleznica'; if (order) m.renderOrder = order; ctx.root.add(m); st.meshes++; };
    if (CO.moznost === 3) return;
    railway(ctx, st, avoid, add);
    if (CO.moznost === 1) cemetery(ctx, st, add);
  }

  // the metres to the road's middle, and the line with only every fourth point where that is over NEAR (the phone's vertex budget)
  const NEAR = 38, near = (x, z, d) => { const nr = vrNear(x, z); return nr.i >= 0 && Math.abs(nr.lat) < (d || NEAR); };
  const thin = (P) => { const O = []; let last = 0; P.forEach((p, k) => { if (k % 4 === 0 || k === P.length - 1 || near(p.x, p.z)) { p.ds = p.s - last; last = p.s; O.push(p); } }); return O; };

  // a band along a line: rows of offsets OF with the alphas AX, cut (not faded) where cut() says; fn(p, q) the colour at a row's offset
  function band(g, P, OF, AX, uvS, col, onRow) {
    let last = null; const T = API.T;
    for (const p of P) {
      const hard = onRoad(p.x, p.z), row = [];
      if (hard) { last = null; continue; }
      const nr = vrNear(p.x, p.z), a = sm(p.e / FADE);
      for (let q = 0; q < OF.length; q++) {
        let x = p.x - p.tz * OF[q], z = p.z + p.tx * OF[q];
        if (nr.i >= 0 && nr.dd < 9) {   // by the road each vertex slides along the band to the asphalt's edge: no notch, nothing on the asphalt
          const sg = Math.sign((T.px[nr.i] - x) * p.tx + (T.pz[nr.i] - z) * p.tz) || 1;
          if (onRoad(x, z)) for (let m = 0; m < 60 && onRoad(x, z); m++) { x -= p.tx * sg * 0.1; z -= p.tz * sg * 0.1; }
          else if (onRoad(p.x + p.tx * sg * p.d, p.z + p.tz * sg * p.d)) for (let m = 0; m < 50 && !onRoad(x + p.tx * sg * 0.1, z + p.tz * sg * 0.1); m++) { x += p.tx * sg * 0.1; z += p.tz * sg * 0.1; }
        }
        const c = col(x, z, p); row.push([[x, ground(x, z), z], [c[0], c[1], c[2], AX[q] * a], [(OF[q] + uvS[2]) / uvS[0], p.s / uvS[1]]]);
      }
      if (last) for (let q = 0; q + 1 < OF.length; q++) g.quadUp(last[q][0], row[q][0], row[q + 1][0], last[q + 1][0], [last[q][1], row[q][1], row[q + 1][1], last[q + 1][1]], [last[q][2], row[q][2], row[q + 1][2], last[q + 1][2]]);
      if (last && onRow) onRow(p); last = row;
    }
  }

  // ---- the railway: the bed the grass has taken, sleepers here and there, two rusty rails; flush in the asphalt at the crossing ----
  function railway(ctx, st, avoid, add) {
    const P = thin(line(at(RAIL), 1)), bed = new GB(true, true), flat = new GB(), H = GAUGE / 2 + 0.035, T = API.T;
    for (const p of P) p.d = 1;
    band(bed, P, [-1.75, -1.05, 0, 1.05, 1.75], [0, 0.85, 0.7, 0.85, 0], [3, 3, 3], (x, z) => { const k = patch(x, z, 3.1), f = 0.82 + 0.3 * patch(x + 90, z, 1.3); return mul(k > 0.55 ? [0.36, 0.42, 0.22] : [0.47, 0.41, 0.33], f); }, (p) => { st.railM += p.ds; avoid(p.x, p.z, 2.2); });
    add(bed, { map: typeof API.vrGritTex === 'function' ? API.vrGritTex() : null, transparent: true, depthWrite: false }, 1);
    const rust = [0.36, 0.23, 0.16], head = [0.45, 0.33, 0.25], worn = [0.58, 0.57, 0.56], groove = [0.1, 0.1, 0.1];
    const pt = (p, o, up) => { const x = p.x - p.tz * o, z = p.z + p.tx * o, nr = onRoad(x, z); return [x, nr ? roadY(x, z, nr) + 0.012 : ground(x, z) + up, z]; };
    for (let k = 1; k < P.length; k++) {
      const a = P[k - 1], b = P[k]; if (a.e < 2 || b.e < 2) continue; const ra = onRoad(a.x, a.z), rb = onRoad(b.x, b.z), g = ctx.scen.get(b.x, b.z);
      for (const sd of [-1, 1]) {
        if (ra || rb) {   // in the asphalt: the rail's worn head and the dark groove inside it
          const S = (o0, o1, c) => flat.quadUp(pt(a, o0, 0.12), pt(b, o0, 0.12), pt(b, o1, 0.12), pt(a, o1, 0.12), [c, c, c, c]);
          S(sd * H - 0.035, sd * H + 0.035, worn); S(sd * (H - 0.035) - (sd > 0 ? 0.07 : 0), sd * (H - 0.035) + (sd > 0 ? 0 : 0.07), groove);
          S(sd * (H + 0.035) - (sd > 0 ? 0 : 0.03), sd * (H + 0.035) + (sd > 0 ? 0.03 : 0), groove);
        } else {
          const o0 = sd * H - 0.035, o1 = sd * H + 0.035, i0 = pt(a, sd * H, 0.02);
          g.quadUp(pt(a, o0, 0.14), pt(b, o0, 0.14), pt(b, o1, 0.14), pt(a, o1, 0.14), [head, head, head, head]);
          g.quadO(pt(a, o0, -0.05), pt(b, o0, -0.05), pt(b, o0, 0.14), pt(a, o0, 0.14), rust, i0); g.quadO(pt(a, o1, -0.05), pt(b, o1, -0.05), pt(b, o1, 0.14), pt(a, o1, 0.14), rust, i0);
        }
      }
    }
    for (const p of line(at(RAIL), 0.75)) {   // the sleepers: old wood, some sunk under the grass; none in the asphalt
      if (p.e < 3 || hash(Math.round(p.s * 4), 7) < 0.3) continue; const nr = vrNear(p.x, p.z); if (nr.i >= 0 && Math.abs(nr.lat) < halfW(nr) + 1) continue;
      const f = 0.8 + 0.4 * hash(Math.round(p.s * 4), 9), wood = mul([0.3, 0.25, 0.2], f);
      if (!near(p.x, p.z, 24)) {   // (further off only its top)
        const V = (u, v) => { const x = p.x - p.tz * u + p.tx * v, z = p.z + p.tx * u + p.tz * v; return [x, ground(x, z) + 0.03, z]; };
        flat.quadUp(V(-0.95, -0.1), V(0.95, -0.1), V(0.95, 0.1), V(-0.95, 0.1), [wood, wood, wood, wood]); st.sleepers++; continue; }
      box(ctx.scen.get(p.x, p.z), p.x, ground(p.x, p.z) - 0.1, p.z, 1.9, 0.13, 0.2, Math.atan2(p.tx, -p.tz), wood, null, true); st.sleepers++;
    }
    add(flat, { polygonOffsetFactor: -4, polygonOffsetUnits: -8 });
    // St Andrew's crosses, no words: just past the barrier line on the right of each way, 8 m before the rails
    const C = at(CROSS), nc = vrNear(C[0], C[1]); if (nc.i < 0) return;
    for (const w of [1, -1]) {
      const i = clamp(nc.i - w * Math.round(8 / T.ds), 0, T.N - 1), o = w * ((w > 0 ? T.br[i] : T.bl[i]) + 0.9), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o, y = vrGround(x, z), g = ctx.scen.get(x, z);
      const ex = T.nx[i], ez = T.nz[i], fx = -T.tx[i] * w * 0.06, fz = -T.tz[i] * w * 0.06, wh = [0.93, 0.93, 0.9], in0 = [x, y + 2.6, z];
      box(g, x, y - 0.3, z, 0.09, 3.2, 0.09, T.hd[i], [0.62, 0.63, 0.65], null, true);
      for (const t of [1, -1]) {   // an arm: 1.2 m by 0.2 m at 45 degrees, front and back
        const c = Math.SQRT1_2, V = (u, v, s) => { const h = (u - v) * c, up = (u + v) * c; return [x + ex * h * t + fx * s, y + 2.6 + up, z + ez * h * t + fz * s]; };
        for (const s of [1 + t * 0.15, -0.4]) g.quadO(V(-0.6, -0.1, s), V(0.6, -0.1, s), V(0.6, 0.1, s), V(-0.6, 0.1, s), s > 0 ? wh : [0.6, 0.6, 0.6], [in0[0] - fx * s * 9, in0[1], in0[2] - fz * s * 9]);
      }
      st.signs++;
    }
  }

  // the measured buildings (def.bld) whose middle lies inside the cemetery's outline are no dwellings: cemetery() draws them, one low storey with a
  // flat top; their place, the room the trees leave them and their collision block stay the builder's own
  const VAULT = 2.5, ownHouse = (x, z) => CO.moznost === 1 && inPoly(at(CEM), x, z);

  // ---- the cemetery: the wall along OSM's outline (a gate on the side by the road), the graves in rows ----
  function cemetery(ctx, st, add) {
    const P = at(CEM), n = P.length / 2, plaster = [1, 0.99, 0.95], cap = [0.92, 0.91, 0.86], SX = (x, z) => ctx.scen.get(x, z), T = API.T;
    const clear = (x, z, m) => { const nr = vrNear(x, z); return nr.i < 0 || Math.abs(nr.lat) > barAt(nr) + m; };
    // the outline's corner reaches 5 m over the line the cars may drive to: there the wall stands just past that line instead
    const out = (x, z) => { const nr = vrNear(x, z); if (nr.i < 0) return [x, z]; const o = barAt(nr) + 1, d = o - Math.abs(nr.lat); if (d <= 0) return [x, z]; const s = nr.lat > 0 ? d : -d; return [x + T.nx[nr.i] * s, z + T.nz[nr.i] * s]; };
    // plaster and concrete that stand in the rain (a guess, no source shows it: docs/proge/ujarras.md, »Razlike«): the foot damp and a little green, dark
    // streaks under the cap, the flat tops blotched; the sides are cut into pieces of about "step" metres and follow the ground under them
    const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t], DAMP = [0.4, 0.42, 0.31], SOOT = [0.36, 0.37, 0.34], h2 = (x, z, k) => hash(Math.round(x * 3) + k, Math.round(z * 3) - k);
    // (the plaster's picture from js/world-ujarras.js over the vertices' colours; SV: m along the wall and up it, or across a flat top)
    const SN = World.ujarrasSnov || null, SV = (u, h) => SN.uv('plaster', u, h), lit = (c) => SN ? [c[0] / 0.8, c[1] / 0.8, c[2] / 0.8] : c, SG = (g, x, z) => SN ? SN.get(x, z) : g;
    const worn = (g0, x, y, z, L, H, W, rot, col, step) => {
      const g = SG(g0, x, z), us = h2(x, z, 3) * 8;
      const c = Math.cos(rot), s = Math.sin(rot), inn = [x, y + H / 2, z], P4 = [[-L / 2, -W / 2], [L / 2, -W / 2], [L / 2, W / 2], [-L / 2, W / 2]];
      for (let k = 0; k < 4; k++) {
        const A = P4[k], B = P4[(k + 1) % 4], ul = Math.hypot(B[0] - A[0], B[1] - A[1]), m = Math.max(1, Math.round(Math.hypot(B[0] - A[0], B[1] - A[1]) / step)); let last = null;
        for (let i = 0; i <= m; i++) {
          const a = A[0] + (B[0] - A[0]) * i / m, b = A[1] + (B[1] - A[1]) * i / m, X = x + a * c - b * s, Z = z + a * s + b * c, G = clamp(vrGround(X, Z) - y, 0, H * 0.7), q = h2(X, Z, 7), e = h2(X, Z, 19), hi = Math.min(H * 0.92, G + 0.14 + 0.34 * q);
          const row = [[0, mix(col, DAMP, 0.8)], [Math.min(hi, G + 0.05), mix(col, DAMP, 0.55 + 0.25 * e)], [hi, mix(col, DAMP, 0.1 * e)], [H, mix(col, SOOT, 0.12 + 0.5 * q * q)]].map(([h, cc]) => [[X, y + h, Z], lit(cc), SN ? SV(us + k * 2.3 + ul * i / m, 2.75 - (H - h) * Math.min(1, 2.7 / H)) : null]);
          if (last) for (let j = 0; j < 3; j++) g.quadO(last[j][0], row[j][0], row[j + 1][0], last[j + 1][0], null, inn, SN ? [last[j][2], row[j][2], row[j + 1][2], last[j + 1][2]] : null, [last[j][1], row[j][1], row[j + 1][1], last[j + 1][1]]);
          last = row;
        }
      }
    };
    const lid = (g0, x, y, z, L, H, W, rot, col, step) => {   // a flat top: its edges as in box, the top in cells
      const c = Math.cos(rot), s = Math.sin(rot), V = (a, h, b) => [x + a * c - b * s, y + h, z + a * s + b * c], inn = [x, y, z], n0 = Math.max(1, Math.round(L / step)), n1 = Math.max(1, Math.round(W / step));
      const g = SG(g0, x, z), us = h2(x, z, 5) * 8, kv = Math.min(1, 2.7 / W), T4 = (i, j) => { const p = V((i / n0 - 0.5) * L, H, (j / n1 - 0.5) * W), q = h2(p[0], p[2], 31); return [p, lit(mix(col, SOOT, 0.05 + 0.6 * q * q)), SN ? SV(us + i / n0 * L, j / n1 * W * kv) : null]; }, R4 = [V(-L / 2, 0, -W / 2), V(L / 2, 0, -W / 2), V(L / 2, 0, W / 2), V(-L / 2, 0, W / 2)];
      for (let i = 0; i < n0; i++) for (let j = 0; j < n1; j++) { const Q = [T4(i, j), T4(i + 1, j), T4(i + 1, j + 1), T4(i, j + 1)]; g.quadO(Q[0][0], Q[1][0], Q[2][0], Q[3][0], null, inn, SN ? Q.map((v) => v[2]) : null, Q.map((v) => v[1])); }
      for (let k = 0; k < 4; k++) { const a = R4[k], b = R4[(k + 1) % 4], e = lit(mix(col, SOOT, 0.25)), l = Math.hypot(b[0] - a[0], b[2] - a[2]); g.quadO(a, b, [b[0], b[1] + H, b[2]], [a[0], a[1] + H, a[2]], e, [x, y + H / 2, z], SN ? [SV(us, 1), SV(us + l, 1), SV(us + l, 1 + H), SV(us, 1 + H)] : undefined); }
    };
    // the measured buildings: the ones on the graves' ground (own, see ownHouse below) are drawn here, low and white; the wall stops at any it meets
    const own = ctx.blds.filter(b => b.own && ownHouse(b.x, b.z)), inB = (b, x, z, m) => { const c = Math.cos(b.ang), s = Math.sin(b.ang), dx = x - b.x, dz = z - b.z; return Math.abs(dx * c + dz * s) < b.L / 2 + m && Math.abs(dz * c - dx * s) < b.W / 2 + m; };
    const wallB = ctx.blds.filter(b => edgeD(P, b.x, b.z) < b.L / 2 + b.W / 2 + 1);
    for (const b of own) {
      const c = Math.cos(b.ang), s = Math.sin(b.ang), Y = [[0, 0], [-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => vrGround(b.x + (c * u * b.L - s * v * b.W) / 2, b.z + (s * u * b.L + c * v * b.W) / 2)), lo = Math.min(...Y), hi = Math.max(...Y);
      const g = SX(b.x, b.z), f = 0.9 + 0.1 * hash(Math.round(b.x), Math.round(b.z));
      worn(g, b.x, lo - 0.3, b.z, b.L - 0.3, hi - lo + 0.3 + VAULT, b.W - 0.3, b.ang, mul(plaster, 0.84 * f), 0.9); lid(g, b.x, hi + VAULT, b.z, b.L, 0.16, b.W, b.ang, mul(cap, 0.8 * f), 1.2); st.vaults++;
    }
    for (let k = 0; k < n; k++) {
      const j = (k + 1) % n, ax = P[2 * k], az = P[2 * k + 1], dx = P[2 * j] - ax, dz = P[2 * j + 1] - az, m = Math.max(1, Math.round(Math.hypot(dx, dz) / 3));
      const gate = k === 3 ? Math.floor(m * 0.62) : -1;   // (the side that looks onto the crossing)
      for (let q = 0; q < m; q++) {
        const [x0, z0] = out(ax + dx * q / m, az + dz * q / m), [x1, z1] = out(ax + dx * (q + 1) / m, az + dz * (q + 1) / m), len = Math.hypot(x1 - x0, z1 - z0); if (len < 0.2) continue;
        const x = (x0 + x1) / 2, z = (z0 + z1) / 2, rot = Math.atan2(z1 - z0, x1 - x0), h0 = vrGround(x0, z0), h1 = vrGround(x1, z1), lo = Math.min(h0, h1) - 0.3, top = Math.max(h0, h1) + 1.05;
        if (q === gate || q === gate + 1) {   // the gate: open, a pillar at each end
          const e = q === gate; box(SX(x, z), e ? x0 : x1, lo, e ? z0 : z1, 0.45, 2.5, 0.45, rot, plaster, cap, true); continue; }
        const hit = (f) => wallB.some(b => inB(b, x0 + (x1 - x0) * f, z0 + (z1 - z0) * f, 0.1)), wall = (f0, f1) => { const f = (f0 + f1) / 2, l = len * (f1 - f0); const wx = x0 + (x1 - x0) * f, wz = z0 + (z1 - z0) * f; worn(SX(x, z), wx, lo, wz, l + 0.04, top - lo, 0.18, rot, mul(plaster, 0.78 + 0.12 * patch(x, z, 6)), 0.75); lid(SX(x, z), wx, top, wz, l + 0.04, 0.07, 0.27, rot, mul(cap, 0.8), 0.75); st.wallM += l; };
        const Q = 12; let from = -1; for (let i = 0; i <= Q; i++) { const free = i < Q && !hit((i + 0.5) / Q); if (free && from < 0) from = i; if (!free && from >= 0) { wall(from / Q, i / Q); from = -1; } }
        if (q === 0) box(SX(x, z), x0, h0 - 0.3, z0, 0.34, 1.65, 0.34, rot, plaster, cap, true);
      }
    }
    // the rows run along the south-western wall (the longest straight side); a path every eighth row and every tenth grave
    const r = Math.atan2(P[11] - P[9], P[10] - P[8]), c = Math.cos(r), s = Math.sin(r), ox = P[8], oz = P[9], x0c = P.reduce((q, v, k) => q + (k % 2 ? 0 : v), 0) / n, z0c = P.reduce((q, v, k) => q + (k % 2 ? v : 0), 0) / n;
    // near the road a grave is a box with its shadow; further off the top and the two sides turned most towards the road, one mesh without shadows
    const RD = [], far = new GB(!!SN); for (let i = 0; i < T.N; i += 4) if (Math.hypot(T.px[i] - x0c, T.pz[i] - z0c) < 220) RD.push([T.px[i], T.pz[i]]);
    const toRoad = (x, z) => { let d = 1e9, v = [1, 0]; for (const q of RD) { const e = Math.hypot(q[0] - x, q[1] - z); if (e < d) { d = e; v = [q[0] - x, q[1] - z]; } } return v; };   // the way to the nearest point of the road
    const slab = (x, y, z, L, H, W, col) => {   // L along the row's direction (c, s), W across
      const V = (a, h, b) => [x + c * a * L / 2 - s * b * W / 2, y + h * H, z + s * a * L / 2 + c * b * W / 2], in0 = V(0, 0.5, 0), us = h2(x, z, 5) * 8, Q = (l, h0, h1) => SN ? [SV(us, h0), SV(us + l, h0), SV(us + l, h1), SV(us, h1)] : undefined; col = lit(col);
      far.quadUp(V(-1, 1, -1), V(1, 1, -1), V(1, 1, 1), V(-1, 1, 1), [col, col, col, col], Q(L, 1, 1 + W));
      const [dx, dz] = toRoad(x, z), a = dx * c + dz * s > 0 ? 1 : -1, b = dz * c - dx * s > 0 ? 1 : -1;
      far.quadO(V(a, 0, -1), V(a, 0, 1), V(a, 1, 1), V(a, 1, -1), col, in0, Q(W, 2.7 - H, 2.7)); far.quadO(V(-1, 0, b), V(1, 0, b), V(1, 1, b), V(-1, 1, b), col, in0, Q(L, 2.7 - H, 2.7));
    };
    const WH = [[0.8, 0.8, 0.77], [0.74, 0.74, 0.71], [0.67, 0.72, 0.74], [0.73, 0.71, 0.64]];   // (white in the sun; brighter colours burn out)
    // some are painted or tiled in a pale colour, and on about a third lie flowers, by the cross (the shares and the colours: assumption; the graves' shapes, number and places stay)
    const TINT = [[0.55, 0.68, 0.76], [0.6, 0.72, 0.62], [0.78, 0.66, 0.6], [0.5, 0.49, 0.47], [0.78, 0.72, 0.52]], FLOW = [[0.84, 0.16, 0.2], [0.9, 0.42, 0.6], [0.94, 0.78, 0.2], [0.93, 0.92, 0.88], [0.62, 0.3, 0.68]], LEAFG = [0.18, 0.32, 0.12];
    for (let a = -40; a < 60; a++) for (let b = -40; b < 60; b++) {
      if ((a % 8 + 8) % 8 === 0 || (b % 10 + 10) % 10 === 0 || hash(a, b) < 0.24) continue;
      const u = a * 3.1 + (hash(a, b + 200) - 0.5) * 0.3, v = b * 1.75 + (hash(a + 200, b) - 0.5) * 0.25, x = ox + c * u - s * v, z = oz + s * u + c * v;
      if (!inPoly(P, x, z) || edgeD(P, x, z) < 1.9 || !clear(x, z, 2.9) || ctx.blds.some(b => inB(b, x, z, 1.3))) continue;
      const y = vrGround(x, z), yb = Math.min(y, vrGround(x + c, z + s), vrGround(x - c, z - s)) - 0.15, h = 0.35 + 0.5 * hash(a + 9, b + 5), tq = hash(a + 13, b + 141), col = mul(tq < 0.34 ? TINT[Math.floor(tq / 0.34 * 5)] : WH[Math.floor(hash(a + 31, b) * hash(a, b + 77) * 4)], 0.9 + 0.12 * hash(b, a)), g = SX(x, z), fq = hash(a + 171, b + 19), fc = fq < 0.36 ? FLOW[Math.floor(fq / 0.36 * 5)] : null;
      const cross = hash(a + 60, b + 60) < 0.55; st.graves++;
      if (!near(x, z, 24)) {
        slab(x, yb, z, 2.0, y - yb + h, 0.95, col); st.far++;
        if (fc && API.LOD.tier > 0) { const w = 0.22, fx = x - c * 0.55, fz = z - s * 0.55, V = (o, q, e) => [fx + c * e - s * o, y + h + q, fz + s * e + c * o], uv = SN ? [SV(1, 1), SV(1.2, 1), SV(1.2, 1.4), SV(1, 1.4)] : undefined; far.quadUp(V(-w, 0.14, -w * 0.7), V(w, 0.14, -w * 0.7), V(w, 0.14, w * 0.7), V(-w, 0.14, w * 0.7), [lit(fc), lit(fc), lit(fc), lit(fc)], uv); st.flowers = (st.flowers || 0) + 1; }
        if (cross) { const hx = x - c * 0.85, hz = z - s * 0.85, W = (o, q) => [hx - s * o, y + h + q, hz + c * o];   // the cross flat: the face towards the road
          const v = toRoad(hx, hz), sd = v[0] * c + v[1] * s > 0 ? 1 : -1; for (const [w, q0, q1] of [[0.055, 0, 0.85], [0.25, 0.5, 0.61]]) far.quadO(W(-w, q0), W(w, q0), W(w, q1), W(-w, q1), lit(col), [hx - c * sd, y + h + 0.5, hz - s * sd], SN ? [SV(1, 1), SV(1.2, 1), SV(1.2, 1.4), SV(1, 1.4)] : undefined);
        }
        continue;
      }
      if (fc) { const fx = x - c * 0.52, fz = z - s * 0.52; box(g, fx, y + h, fz, 0.3, 0.1, 0.5, r, LEAFG, null, true); for (const e of [-0.15, 0.02, 0.17]) box(g, fx - s * e, y + h + 0.07, fz + c * e, 0.17, 0.12, 0.13, r + e * 3, mul(fc, 0.8), fc, true); st.flowers = (st.flowers || 0) + 1; }
      const H = y - yb + h; box(g, x, yb, z, 2.14, y - yb + 0.13, 1.1, r, mix(col, DAMP, 0.45), mix(col, SOOT, 0.3), true); worn(g, x, yb, z, 1.9, H - 0.08, 0.86, r, col, 1); lid(g, x, yb + H - 0.08, z, 2.02, 0.08, 0.97, r, col, 0.7);   // a low plinth, the body, the plate
      if (cross) { const hx = x - c * 0.85, hz = z - s * 0.85, t = y + h; box(g, hx, t, hz, 0.09, 0.85, 0.11, r, col, null, true); box(g, hx, t + 0.5, hz, 0.09, 0.11, 0.5, r, col); }
    }
    add(far, { polygonOffset: false, map: SN ? SN.map(ctx.out) : null });
  }

  // ---- the hook: World.ext.ujarras runs as before, with gore.build handed this file's keepOut and extra after the others' ----
  const ext = World.ext, baseExt = ext.ujarras;
  ext.ujarras = function (scene, tex, opts) {
    const gore = World.gore, build = gore.build;
    gore.build = function (sc, tx, op, S) {
      gore.build = build;
      const S2 = Object.assign({}, S, {
        keepOut: (push) => { if (typeof S.keepOut === 'function') S.keepOut(push); keepOut(push); },
        ownHouse: (x, z) => (typeof S.ownHouse === 'function' && S.ownHouse(x, z)) || ownHouse(x, z),
        extra: (ctx) => { const r = typeof S.extra === 'function' ? S.extra(ctx) : undefined; extra(ctx); if (World.ujarrasSnov) World.ujarrasSnov.done(ctx); return r; },
      });
      return build.call(this, sc, tx, op, S2);
    };
    try { return baseExt.apply(this, arguments); } finally { gore.build = build; }
  };
})();
