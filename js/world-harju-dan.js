/* Harju (Jyväskylä, Finland): the stage's race day as the organisers run it (World.ext.harjuDan, called by buildHarju in js/world-harju.js
   after its crowds, stalls and TV towers; the bales, the steel barriers, the orange mesh, the closed side streets, the sausage grills and the
   portable toilets are that builder's, not repeated here). From the organisers' and the Finnish rally guides' public pages (README.md, Zasluge):
   the road shut half an hour before the first car, the spectators only where they are let stand and across only at the marked crossings,
   red and white tape round the no-go zones (the outsides of the hairpins and the sharp corners), the marshals in yellow tabards, the stage
   commander in red and the safety officer in green at the start, a first-aid point with its ambulance, a recovery truck; with option B also
   the entrances with their security check, the two free water points, bins, bicycle racks and a fire engine at the start (no umbrellas: the
   stage's rules ban them). Option C adds picnic groups on the ridge's slopes. def.danDirke picks it: 'A', 'B', 'C' (the default, the full one), false off;
   ?danDirke= on the address overrides it (the pictures of the three options, tools/shot.mjs --q). No lettering, no emblems (the first-aid
   board is the plain ISO sign, a white cross on green). Everything is static scenery in the builder's chunks (no new material, no new draw
   call) and stands at or beyond the barrier line: nothing here collides, the driving is not touched. Own random stream. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { box, cyl, cone, clamp, crH, crowdPut, parkedCar, rng } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  World.ext.harjuDan = function (K) {
    let mode = K.def.danDirke == null ? 'C' : K.def.danDirke;
    try { const q = typeof location !== 'undefined' && new URLSearchParams(location.search).get('danDirke'); if (q) mode = /^[ABC]$/.test(q) ? q : false; } catch (e) { /* (no address: the tests' builds) */ }
    if (!mode) return null;
    const B = mode !== 'A', C = mode === 'C';
    const R = rng(4417), PI = Math.PI, { scen, CR, sAt } = K, gy = K.gy, sMax = T.len - 2;
    const WHITE = [0.94, 0.94, 0.92], RED = [0.86, 0.12, 0.1], STEEL = [0.68, 0.7, 0.72], POLE = [0.52, 0.52, 0.54], WOOD = [0.6, 0.48, 0.32];
    const TYRE = [0.2, 0.2, 0.22], GLASS = [0.3, 0.38, 0.44], HIY = [0.95, 0.86, 0.12], HIO = [1, 0.5, 0.08], HIG = [0.72, 0.9, 0.16];
    const TAB = { kom: [0.84, 0.13, 0.11], var: [0.16, 0.6, 0.28] }, BLACK = [0.1, 0.1, 0.11], YEL = [0.97, 0.82, 0.08], BLUE = [0.12, 0.34, 0.8];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const st = { tape: 0, marshals: 0, crossings: 0, aid: 0, vehicles: 0, gates: 0, water: 0, bins: 0, bikes: 0, picnic: 0 };

    // a point 'ex' beyond the barrier line on 'side' at s, with the road's direction (rot, tx, tz) and the outward unit vector (ox, oz)
    const pt = (s, side, ex) => { const i = T.idx(clamp(s, 1, sMax)), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + ex), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;
      return { x, z, y: gy(x, z), i, rot: T.hd[i], tx: T.tx[i], tz: T.tz[i], ox: T.nx[i] * side, oz: T.nz[i] * side, s, side }; };
    const mine = [], taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    const inMap = (x, z) => K.gIdx(x, z) >= 0;
    // free ground for a thing of radius r: in the town's map, off every leg of the road by dd, no house or landmark, none of ours, level enough
    const free = (p, r, dd, mr) => inMap(p.x, p.z) && K.nearDD(p.x, p.z) >= dd && !K.hard(p.x, p.z) && !taken(p.x, p.z, r) && rough(p.x, p.z, r) <= (mr == null ? 0.6 : mr);
    const claim = (p, r, w, d) => { mine.push([p.x, p.z, r]); K.exclPush(p.x, p.z, r); CR.block(p.x, p.z, w || 2 * r, d || 2 * r, p.rot); return p; };   // (nobody stands in it)
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    // the first free place for a thing of radius r round d (metres after the start), either side (prefer 'side'), tried at the offsets exs
    const spot = (d, span, side, exs, r, dd, mr) => { for (let t = 0; t <= span; t += 3) for (const e of t ? [t, -t] : [0]) for (const sd of side ? [side, -side] : [1, -1]) for (const ex of exs) {
      const p = pt(sAt(d + e), sd, ex); if (free(p, r, dd, mr)) return p; } return null; };
    // two faces of one flat quad (n: its normal on the ground plane, roughly)
    const dq = (g, a, b, c, d, col, n) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2];
      g.quadO(a, b, c, d, col, [m[0] - n[0], m[1], m[2] - n[1]]); g.quadO(a, b, c, d, lite(col, 0.86), [m[0] + n[0], m[1], m[2] + n[1]]); };
    const at = (p, rot, u, v) => { const c = Math.cos(rot), s = Math.sin(rot); return [p.x + c * u - s * v, p.z + s * u + c * v]; };   // (local u along rot, v across)

    /* ---- the pieces ---- */
    const man = (x, z, fx, fz, col, pose, yUp) => { if (K.nearDD(x, z) < 0.4) return false; return crowdPut(CR, x, gy(x, z) + (yUp || 0), z, fx, fz, { col, staff: true, pose: pose == null ? 0 : pose }, 1); };
    const stake = (g, x, y, z, h, rot) => box(g, x, y - 0.15, z, 0.05, h + 0.15, 0.05, rot, WOOD, null, true);
    // a tape on wooden stakes at 0.95 m, striped (red and white: a no-go zone; black and yellow: the crossings' lanes); a and b: [x, z]
    const tapeLine = (a, b, c0, c1, n) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]); if (L < 0.5) return;
      const k = Math.max(1, Math.round(L / 3)), rot = Math.atan2(b[1] - a[1], b[0] - a[0]), nn = [-(b[1] - a[1]) / L, (b[0] - a[0]) / L];
      let prev = null;
      for (let q = 0; q <= k; q++) { const x = a[0] + (b[0] - a[0]) * q / k, z = a[1] + (b[1] - a[1]) * q / k, y = gy(x, z), g = scen.get(x, z);
        stake(g, x, y, z, 1.05, rot);
        if (prev) { const m = Math.max(2, Math.round(Math.hypot(x - prev[0], z - prev[2]) / 0.45));
          for (let j = 0; j < m; j++) { const u0 = j / m, u1 = (j + 1) / m, P = (u, h) => [prev[0] + (x - prev[0]) * u, prev[1] + (y - prev[1]) * u + h, prev[2] + (z - prev[2]) * u];
            dq(g, P(u0, 0.9), P(u1, 0.9), P(u1, 0.98), P(u0, 0.98), j % 2 ? c1 : c0, n || nn); } }
        prev = [x, y, z]; }
      st.tape += L; };
    // the no-go pictogram: a white disc in a red ring, a red bar across (as the rally's signs: a person crossed out reads too small here)
    const noGo = (p) => { const g = scen.get(p.x, p.z), y = p.y, r = p.rot, [ux, uz] = [Math.cos(r), Math.sin(r)];
      stake(g, p.x, y, p.z, 1.5, r);
      box(g, p.x, y + 1.25, p.z, 0.62, 0.62, 0.04, r, WHITE, null, true);
      for (const [u, v, w, h] of [[0, 0.28, 0.62, 0.07], [0, -0.28, 0.62, 0.07], [0.28, 0, 0.07, 0.62], [-0.28, 0, 0.07, 0.62]]) box(g, p.x + ux * u, y + 1.25 + 0.31 + v - h / 2, p.z + uz * u, w, h, 0.06, r, RED, null, true);
      const g2 = scen.get(p.x, p.z), c = Math.cos(PI / 4) * 0.27; dq(g2, [p.x - ux * c, y + 1.56 - c - 0.04, p.z - uz * c], [p.x - ux * c, y + 1.56 - c + 0.04, p.z - uz * c], [p.x + ux * c, y + 1.56 + c + 0.04, p.z + uz * c], [p.x + ux * c, y + 1.56 + c - 0.04, p.z + uz * c], RED, [p.ox * 0.04, p.oz * 0.04]); };
    const board = (p, col, rim) => { const g = scen.get(p.x, p.z); stake(g, p.x, p.y, p.z, 1.4, p.rot); box(g, p.x, p.y + 1.15, p.z, 0.56, 0.5, 0.04, p.rot, rim || WHITE, null, true); box(g, p.x, p.y + 1.19, p.z, 0.46, 0.42, 0.06, p.rot, col, null, true); };
    const aidSign = (p) => { const g = scen.get(p.x, p.z); stake(g, p.x, p.y, p.z, 1.6, p.rot); box(g, p.x, p.y + 1.25, p.z, 0.6, 0.6, 0.04, p.rot, [0.1, 0.55, 0.3], null, true);   // (the ISO first-aid sign)
      box(g, p.x, p.y + 1.35, p.z, 0.36, 0.12, 0.06, p.rot, WHITE, null, true); box(g, p.x, p.y + 1.29, p.z, 0.12, 0.36, 0.06, p.rot, WHITE, null, true); };
    const stool = (p) => { const g = scen.get(p.x, p.z); box(g, p.x, p.y, p.z, 0.42, 0.44, 0.4, p.rot + R(), [0.24, 0.4, 0.66], null, true); };
    const canopy = (p, col, sz) => {   // a pop-up canopy in one colour (3 m, or sz)
      const g = scen.get(p.x, p.z), h = (sz || 3) / 2 - 0.05, y = lowY(p, h) - 0.03;
      for (const [u, v] of [[-h, -h], [h, -h], [h, h], [-h, h]]) { const [x, z] = at(p, p.rot, u, v); box(g, x, y, z, 0.06, 2.15 + p.y - y, 0.06, p.rot, POLE, null, true); }
      box(g, p.x, p.y + 2.08, p.z, 2 * h + 0.06, 0.28, 2 * h + 0.06, p.rot, col, null, true); cone(g, p.x, p.y + 2.36, p.z, (2 * h + 0.06) * 0.707, 0.8, 4, col, lite(col, 1.1), p.rot + PI / 4); };
    const table = (p, rot) => { const g = scen.get(p.x, p.z); box(g, p.x, p.y + 0.7, p.z, 1.8, 0.05, 0.7, rot, [0.9, 0.9, 0.88], null, true);
      for (const e of [-0.8, 0.8]) { const [x, z] = at(p, rot, e, 0); box(g, x, p.y, z, 0.05, 0.7, 0.6, rot, POLE, null, true); } };
    const wheels = (g, p, rot, y, pos, half) => { for (const u of pos) for (const v of [-half, half]) { const [x, z] = at(p, rot, u, v); box(g, x, y, z, 0.9, 0.9, 0.3, rot, TYRE, null, true); } };
    const lightBar = (g, p, rot, y, col) => box(g, p.x, y, p.z, 0.22, 0.14, 1.3, rot, lite(col, 0.9), col, true);
    const ambulance = (p, rot) => {   // a white box ambulance, the hi-vis band and the chevrons' yellow-green, the blue light bar
      const g = scen.get(p.x, p.z), y = lowY(p, 1.6) + 0.02;
      parkedCar(g, p.x, y, p.z, rot, [0.93, 0.93, 0.91], 4);
      const [bx, bz] = at(p, rot, -0.7, 0); box(g, bx, y + 0.45, bz, 3.3, 2.15, 2.05, rot, WHITE, [0.96, 0.96, 0.94], true);   // (the box behind the cab)
      box(g, bx, y + 1.0, bz, 3.32, 0.3, 2.07, rot, HIG, null, true); box(g, bx, y + 1.3, bz, 3.32, 0.12, 2.07, rot, [0.12, 0.3, 0.7], null, true);
      lightBar(g, p, rot, y + 2.6, [0.3, 0.5, 1]); st.vehicles++; };
    const recovery = (p, rot) => {   // a flat-bed recovery truck: a white cab, the grey bed, the amber beacons
      const g = scen.get(p.x, p.z), y = lowY(p, 3) + 0.02, [cx, cz] = at(p, rot, 2.6, 0), [dx, dz] = at(p, rot, -1.2, 0);
      wheels(g, p, rot, y, [2.6, -0.6, -2.2], 1.0);
      box(g, cx, y + 0.7, cz, 1.9, 2.0, 2.35, rot, WHITE, null, true); { const [gx, gz] = at(p, rot, 3.52, 0); box(g, gx, y + 1.55, gz, 0.06, 0.8, 2.1, rot, GLASS, null, true); }
      box(g, dx, y + 0.75, dz, 5.6, 0.32, 2.4, rot, [0.6, 0.62, 0.64], [0.52, 0.53, 0.55], true); box(g, dx, y + 0.55, dz, 5.4, 0.25, 1.0, rot, [0.3, 0.3, 0.32], null, true);
      { const [lx, lz] = at(p, rot, 2.4, 0); box(g, lx, y + 2.72, lz, 0.22, 0.14, 1.6, rot, HIO, [1, 0.62, 0.16], true); } st.vehicles++; };
    const fireEngine = (p, rot) => {   // the rescue service's fire engine: red, a white band, the ladder on the roof, the blue light bar
      const g = scen.get(p.x, p.z), y = lowY(p, 3.5) + 0.02, [cx, cz] = at(p, rot, 2.9, 0), [bx, bz] = at(p, rot, -0.9, 0);
      wheels(g, p, rot, y, [2.9, -1.4, -2.7], 1.05);
      box(g, cx, y + 0.55, cz, 1.9, 2.4, 2.45, rot, RED, null, true); { const [gx, gz] = at(p, rot, 3.86, 0); box(g, gx, y + 1.75, gz, 0.06, 0.9, 2.2, rot, GLASS, null, true); }
      box(g, bx, y + 0.55, bz, 5.7, 2.55, 2.5, rot, RED, lite(RED, 1.05), true); box(g, bx, y + 1.45, bz, 5.72, 0.2, 2.52, rot, WHITE, null, true);
      for (const v of [-0.45, 0.45]) { const [lx, lz] = at(p, rot, -0.9, v); box(g, lx, y + 3.16, lz, 5.2, 0.08, 0.08, rot, [0.78, 0.8, 0.82], null, true); }
      for (let u = -3.2; u <= 1.3; u += 0.5) { const [lx, lz] = at(p, rot, u, 0); box(g, lx, y + 3.16, lz, 0.05, 0.06, 0.9, rot, [0.78, 0.8, 0.82], null, true); }
      { const [lx, lz] = at(p, rot, 2.9, 0); box(g, lx, y + 2.95, lz, 0.22, 0.14, 1.4, rot, [0.27, 0.45, 0.95], [0.35, 0.55, 1], true); } st.vehicles++; };
    const steelFence = (x, z, rot) => {   // a crowd-control fence, 2.5 m of galvanised tube on two feet
      const g = scen.get(x, z), y = gy(x, z) - 0.03, c = Math.cos(rot), s = Math.sin(rot);
      box(g, x, y + 1.05, z, 2.5, 0.05, 0.05, rot, STEEL, null, true); box(g, x, y + 0.18, z, 2.5, 0.05, 0.05, rot, STEEL, null, true);
      for (const d of [-1.22, 1.22]) { box(g, x + c * d, y, z + s * d, 0.05, 1.1, 0.05, rot, STEEL, null, true); box(g, x + c * d * 0.8, y, z + s * d * 0.8, 0.06, 0.05, 0.6, rot, STEEL, null, true); }
      for (let k = -3; k <= 3; k++) { const [x0, z0] = [x + c * (k * 0.3), z + s * (k * 0.3)]; box(g, x0, y + 0.2, z0, 0.03, 0.86, 0.03, rot, STEEL, null, true); } };
    const bins = (p, n) => {   // wheelie bins: mixed waste grey, recycling green and blue
      const cols = [[0.56, 0.58, 0.6], [0.22, 0.5, 0.3], [0.22, 0.42, 0.72]];
      for (let k = 0; k < n; k++) { const [x, z] = at(p, p.rot, (k - (n - 1) / 2) * 0.78, 0), y = gy(x, z) - 0.02, col = cols[k % 3], g = scen.get(x, z);
        box(g, x, y, z, 0.6, 1.0, 0.72, p.rot, col, null, true); box(g, x, y + 1.0, z, 0.64, 0.06, 0.8, p.rot, lite(col, 0.85), null, true); }
      st.bins += n; };
    const water = (p) => {   // a free water point: an IBC tank in its cage on a pallet, a table with the taps, a blue board
      const g = scen.get(p.x, p.z), y = lowY(p, 1.2) - 0.02, r = p.rot;
      box(g, p.x, y, p.z, 1.2, 0.15, 1.0, r, WOOD, null, true); box(g, p.x, y + 0.15, p.z, 1.12, 0.98, 0.92, r, [0.9, 0.9, 0.86], WHITE, true);
      for (const u of [-0.58, 0, 0.58]) for (const v of [-0.48, 0.48]) { const [x, z] = at(p, r, u, v); box(g, x, y + 0.15, z, 0.04, 1.02, 0.04, r, STEEL, null, true); }
      const q = { x: 0, z: 0, y: 0 }; [q.x, q.z] = at(p, r, 0, -1.3); q.y = gy(q.x, q.z); table(q, r);
      for (const u of [-0.5, 0, 0.5]) { const [x, z] = at(p, r, u, -1.3); box(g, x, q.y + 0.75, z, 0.08, 0.16, 0.08, r, [0.3, 0.5, 0.8], null, true); }
      const b = { x: 0, z: 0, y: 0, rot: r }; [b.x, b.z] = at(p, r, 1.3, -1.3); b.y = gy(b.x, b.z); board(b, BLUE);
      man(q.x + p.ox * 0.4, q.z + p.oz * 0.4, -p.ox, -p.oz, HIO, 0); st.water++; };
    const gate = (p) => {   // an entrance: a white canopy with the security check's table, fences to either side, the guards in orange
      canopy(p, WHITE); table({ x: p.x, z: p.z, y: p.y }, p.rot);
      for (const sd of [-1, 1]) for (let k = 0; k < 3; k++) { const [x, z] = at(p, p.rot, sd * (2.9 + k * 2.55), 0); if (inMap(x, z) && !K.hard(x, z) && K.nearDD(x, z) > 3) steelFence(x, z, p.rot); }
      for (const u of [-0.9, 0.9]) { const [x, z] = at(p, p.rot, u, -0.9); man(x, z, -p.ox, -p.oz, HIO, 0); }
      st.gates++; };
    const bike = (g, x, z, rot) => {   // a bicycle standing in the rack: two wheels (flat hexagons), the frame
      const y = gy(x, z), c = Math.cos(rot), s = Math.sin(rot), col = [[0.2, 0.4, 0.75], [0.8, 0.2, 0.15], [0.85, 0.85, 0.85], [0.3, 0.6, 0.4], [0.9, 0.7, 0.2]][Math.floor(R() * 5)];
      for (const u of [-0.52, 0.52]) { const wx = x + c * u, wz = z + s * u, P = (a) => [wx + c * Math.cos(a) * 0.34, y + 0.34 + Math.sin(a) * 0.34, wz + s * Math.cos(a) * 0.34];
        const h = [0, 1, 2, 3, 4, 5].map(k => P(k * PI / 3)); dq(g, h[0], h[1], h[2], h[3], TYRE, [-s * 0.1, c * 0.1]); dq(g, h[3], h[4], h[5], h[0], TYRE, [-s * 0.1, c * 0.1]); }
      box(g, x, y + 0.62, z, 1.0, 0.05, 0.05, rot, col, null, true); box(g, x - c * 0.2, y + 0.36, z - s * 0.2, 0.05, 0.55, 0.05, rot, col, null, true);
      box(g, x + c * 0.45, y + 0.9, z + s * 0.45, 0.06, 0.06, 0.5, rot, POLE, null, true); };
    const bikes = (p, n) => { const g = scen.get(p.x, p.z), r = p.rot + PI / 2;   // (a rack along the road, the bicycles across it)
      for (let k = 0; k < n; k++) { const [x, z] = at(p, p.rot, (k - (n - 1) / 2) * 0.7, 0); box(g, x, gy(x, z), z, 0.05, 0.75, 0.05, r, STEEL, null, true); if (R() < 0.8) { bike(g, x, z, r); st.bikes++; } }
      box(g, p.x, p.y + 0.72, p.z, n * 0.7, 0.05, 0.05, p.rot, STEEL, null, true); };
    const picnic = (p) => {   // a blanket on the slope, people sitting on it, a cool box
      const g = scen.get(p.x, p.z), r = p.rot + (R() - 0.5) * 0.6, col = [[0.85, 0.3, 0.25], [0.25, 0.45, 0.75], [0.9, 0.78, 0.3], [0.4, 0.62, 0.45]][Math.floor(R() * 4)];
      const P = (u, v) => { const [x, z] = at(p, r, u, v); return [x, gy(x, z) + 0.04, z]; }; g.quadUp(P(-1.1, -0.8), P(1.1, -0.8), P(1.1, 0.8), P(-1.1, 0.8), [col, col, col, col]);
      const n = 2 + Math.floor(R() * 3); for (let k = 0; k < n; k++) { const [x, z] = at(p, r, (k - (n - 1) / 2) * 0.65, -0.15 + (R() - 0.5) * 0.3); man(x, z, -p.ox, -p.oz, K.fans[Math.floor(R() * K.fans.length)], 6, 0.03); }
      { const [x, z] = at(p, r, 1.4, 0.4); box(g, x, gy(x, z), z, 0.6, 0.36, 0.38, r, [0.2, 0.42, 0.75], WHITE, true); } st.picnic++; };

    /* ---- the no-go zones: the outsides of the hairpins and the sharp corners, red and white tape ~4 m behind the barrier, nobody in front of it ---- */
    const corners = [];
    for (let d = 10; d < T.len - sAt(0) - 10; d += 4) { const a = T.idx(sAt(d - 14)), b = T.idx(sAt(d + 14)), c = T.idx(sAt(d));
      const cx = T.tx[b] - T.tx[a], cz = T.tz[b] - T.tz[a], turn = Math.hypot(cx, cz); if (turn < 0.85) continue;   // (more than ~50 degrees in 28 m)
      const inner = Math.sign(cx * T.nx[c] + cz * T.nz[c]) || 1, last = corners[corners.length - 1];
      if (last && d - last.d < 30) { if (turn > last.turn) { last.d = d; last.turn = turn; last.side = -inner; } continue; }
      corners.push({ d, turn, side: -inner }); }
    for (const k of corners) {
      const ex = 4, pts = [];
      for (let e = -22; e <= 22; e += 4) { const p = pt(sAt(k.d + e), k.side, ex); const ok = inMap(p.x, p.z) && !K.hard(p.x, p.z) && K.nearDD(p.x, p.z) > 2.5;
        if (!ok) { if (pts.length > 1) tapeLine(pts[0], pts[pts.length - 1], RED, WHITE); pts.length = 0; continue; } pts.push([p.x, p.z]);
        const q = pt(sAt(k.d + e), k.side, ex / 2); CR.block(q.x, q.z, 4.4, ex + 0.6, q.rot); }   // (the strip between the barrier and the tape: emptied)
      if (pts.length > 1) { for (let j = 0; j + 1 < pts.length; j++) tapeLine(pts[j], pts[j + 1], RED, WHITE); }
      const b = pt(sAt(k.d), k.side, ex + 0.3); if (inMap(b.x, b.z) && !K.hard(b.x, b.z)) noGo(b); }

    /* ---- the start: the stage commander (red) and the safety officer (green), the first-aid point and its ambulance, the recovery truck; with B the fire engine ---- */
    { const p = spot(-12, 9, 1, [3, 5], 0.8, 2.5, 0.9); if (p) { claim(p, 1.2); man(p.x, p.z, -p.ox, -p.oz, TAB.kom, 0); const [x, z] = at(p, p.rot, 1.0, 0); man(x, z, -p.ox, -p.oz, TAB.var, 0); st.marshals += 2; } }
    const aid = (d, span, withAmb) => { const p = spot(d, span, 0, [9, 12, 15, 18], 3.6, 7, 0.7); if (!p) return;
      claim(p, 3.4, 7, 7); canopy(p, WHITE); const [sx, sz] = at(p, p.rot, -2.2, -1.7); aidSign({ x: sx, z: sz, y: gy(sx, sz), rot: p.rot });
      const [mx, mz] = at(p, p.rot, 0.6, -0.4); man(mx, mz, -p.ox, -p.oz, HIG, 0); { const [bx, bz] = at(p, p.rot, -0.5, 0.4); box(scen.get(bx, bz), bx, gy(bx, bz) + 0.55, bz, 2.0, 0.12, 0.6, p.rot, [0.25, 0.42, 0.7], null, true); }   // (a stretcher on its stand)
      st.aid++;
      if (withAmb) for (const u of [6.5, -6.5, 9]) { const [x, z] = at(p, p.rot, u, 0), q = { x, z, y: gy(x, z), rot: p.rot }; if (free(q, 3, 5, 0.9)) { claim(q, 3.2, 7, 3); ambulance(q, p.rot); break; } } };
    aid(-28, 24, true);
    { const p = spot(-40, 30, 0, [8, 11, 14, 17], 4.2, 6, 0.9); if (p) { claim(p, 4.4, 9, 3.4); recovery(p, p.rot); } }
    if (B) { const p = spot(-55, 30, 0, [8, 11, 14, 17], 4.4, 6, 0.9); if (p) { claim(p, 4.6, 9.5, 3.6); fireEngine(p, p.rot); } }
    // the summit (the water tower) and the park: the first-aid points along the stage, a recovery truck by the stadium
    aid(700, 40, true); aid(1900, 50, false);
    { const p = spot(1060, 60, 0, [8, 11, 14, 17], 4.2, 6, 0.9); if (p) { claim(p, 4.4, 9, 3.4); recovery(p, p.rot); } }

    /* ---- the marshals' posts: every ~200 m, alternating sides, a yellow tabard, a folding stool, every other one the radio point's blue board ---- */
    { let sd = 1, k = 0;
      for (let d = 60; d < T.len - sAt(0) - 30; d += 190 + R() * 40) { const p = spot(d, 12, sd, [1.2, 2.2], 0.6, 1.0, 1.0); if (!p) continue; claim(p, 0.8);
        man(p.x, p.z, -p.ox, -p.oz, HIY, 0); const [x, z] = at(p, p.rot, 0.8, 0.3); stool({ x, z, y: gy(x, z), rot: p.rot });
        if (k % 2 === 0) { const [bx, bz] = at(p, p.rot, -0.9, 0.4); board({ x: bx, z: bz, y: gy(bx, bz), rot: p.rot }, BLUE); }
        st.marshals++; sd = -sd; k++; } }

    /* ---- the marked crossings: a lane of black and yellow tape on both sides of the road, a marshal at each end (where both sides have a big crowd) ---- */
    { const C1 = K.def.crowds || [], cand = [];
      for (const [a, b, rows] of C1) if (rows >= 4 && b - a > 60) cand.push((a + b) / 2);
      let last = -1e9;
      for (const d of cand) { if (d - last < 250 || st.crossings >= 4) continue;
        let ok = true; const ends = [];
        for (const sd of [-1, 1]) { const p = pt(sAt(d), sd, 0.6); if (!inMap(p.x, p.z) || K.hard(p.x, p.z) || K.nearDD(p.x, p.z) < 0.4) { ok = false; break; } ends.push(p); }
        if (!ok) continue;
        for (const p of ends) { for (const u of [-0.9, 0.9]) { const a = at(p, p.rot, u, 0), [bx, bz] = [a[0] + p.ox * 5, a[1] + p.oz * 5]; tapeLine(a, [bx, bz], BLACK, YEL); }
          CR.block(p.x + p.ox * 2.6, p.z + p.oz * 2.6, 2.2, 6, p.rot); const [mx, mz] = at(p, p.rot, 1.5, 0); man(mx, mz, -p.ox, -p.oz, HIY, 0); st.marshals++;
          const [bx, bz] = at({ x: p.x + p.ox * 5.4, z: p.z + p.oz * 5.4 }, p.rot, -1.3, 0); board({ x: bx, z: bz, y: gy(bx, bz), rot: p.rot }, YEL, BLACK); }
        st.crossings++; last = d; } }

    /* ---- B: the entrances with their security check, the two water points, the bins, the bicycle racks ---- */
    if (B) {
      for (const d of [-20, 330, 1000, 1950]) { const p = spot(d, 45, 0, [16, 19, 22, 25], 3.2, 12, 0.6); if (p) { claim(p, 3.0, 9, 4); gate(p); } }
      for (const d of [320, 1020]) { const p = spot(d, 50, 0, [9, 11, 13, 15], 2.0, 7, 0.5); if (p) { claim(p, 2.0, 4, 4); water(p); } }
      for (const [a, b, rows] of (K.def.crowds || [])) { if (rows < 4) continue; const p = spot((a + b) / 2 + 10, 20, crH(a, b, 7) < 0.5 ? 1 : -1, [7, 9, 11], 1.4, 5, 0.4); if (p) { claim(p, 1.4, 3, 1.2); bins(p, 3); } }
      for (const d of [-60, 1080, 2420]) { const p = spot(d, 40, 0, [8, 10, 12], 3.0, 6, 0.4); if (p) { claim(p, 3.0, 6.5, 2.4); bikes(p, 8); } }
    }

    /* ---- C: picnic groups on the ridge's slopes (the climb to the water tower and down past the stadium) ---- */
    if (C) for (let d = 520; d < 1150; d += 22) for (const sd of [-1, 1]) { if (R() < 0.45) continue; const p = spot(d + R() * 8, 6, sd, [7 + R() * 6, 11 + R() * 5], 1.6, 6, 1.3); if (p) { claim(p, 1.6, 3, 2.4); picnic(p); } }

    st.tape = Math.round(st.tape);
    return st;
  };
})();
