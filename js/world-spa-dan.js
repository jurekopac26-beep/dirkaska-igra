/* Spa-Francorchamps: the race day beside the circuit (World.ext.spaDan, called by buildSpa in js/world-spa.js after the crowds, before the
   catch fences and the woods). Only what stands there on a race day besides what the builder already draws (the grandstands, the TV towers,
   the marshal posts with their marshals, the screens, the camps, the catch fences), after the sources (README.md, Zasluge; the research in
   docs/proge/spa.md, Dan dirke):
   - at each marshal post its kit: fire extinguishers on a stand under a white board with a red extinguisher on it (so the circuit marks
     them), brooms, a lidded bin and sacks of absorbent; where the posts stand more than 300 m apart, extinguishers under the same board
     in between, behind the barrier (the supplementary fire points of the international rules);
   - the intervention vehicles waiting up the access roads behind the gaps in the barrier, facing the track, a crew member in orange beside
     each: the grey estates of the fast intervention (a driver, a fireman, a doctor; white chequered panels, blue lights: four around the
     lap, one in each quarter of it, beside a marshal post where no access road comes to the barrier), a silver-grey double-cab pick-up
     with a closed box, a red and white chequered band and blue lights (fire and rescue), a flatbed recovery truck with its crane (amber
     beacons);
   - option B also the ambulances, yellow with green checks as in Belgium; option C also the spectators' side behind the big banks: a
     first-aid post (a white tent under the green board with the white cross: the general first-aid sign, nobody's emblem), portable
     toilets, one-colour canopies, crowd-control fences (usual at such a race, no source for their places at Spa).
   No names, no lettering, no emblems. All of it is static scenery in the builder's chunks (vertex colours: no new material, no new draw
   call) at or beyond the barrier line: out of the cars' reach, nothing here collides. The crews go into the builder's instanced crowd as
   staff. Own placement rules, no random stream drawn (the builder's stays as it was).
   Options (the Odločitve card, docs/vprasanja.md): ?spadan=a the kit, the fire points and the intervention vehicles; b (default) a + the
   ambulances; c b + the spectators' side (first aid, toilets, canopies, fences). */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { box, cyl, crH, crowdPut, nrGround, nrNear, nrSlope, parkedCar } = API;
  let T; API.sync.push(() => { ({ T } = API); });
  const option = () => { try { const v = new URLSearchParams(location.search).get('spadan'); if (v === 'a' || v === 'b' || v === 'c') return v; } catch (e) { /* (no location) */ } return 'b'; };

  World.ext.spaDan = function (K) {
    const opt = option(), { scen, CR, sAt, nameD, roomSide, naCesti, exclPush, inBrook } = K, gy = nrGround, PI = Math.PI;
    const st = { opt, posts: K.posts.length, kit: 0, fire: 0, fireAt: [], veh: 0, fast: 0, amb: 0, aid: 0, wc: 0, can: 0, fen: 0, crew: 0, at: [] };   // (at: [what, metres after the start line] of the vehicles and the facilities: for the pictures)
    const WHITE = [0.94, 0.94, 0.92], RED = [0.84, 0.1, 0.08], STEEL = [0.66, 0.68, 0.7], POLE = [0.5, 0.5, 0.52], DARK = [0.2, 0.21, 0.23], TYRE = [0.1, 0.1, 0.11];
    const AMBER = [1, 0.66, 0.1], BLUE = [0.2, 0.4, 0.95], SILVER = [0.72, 0.73, 0.75], GREY = [0.56, 0.58, 0.62], YEL = [0.96, 0.82, 0.12], GREEN = [0.2, 0.62, 0.32];
    const HIO = [0.98, 0.5, 0.08], GLASS = [0.22, 0.28, 0.34], CRANE = [0.86, 0.86, 0.84];
    const WC = [[0.24, 0.5, 0.7], [0.3, 0.58, 0.5], [0.56, 0.6, 0.64]], CAN = [[0.92, 0.92, 0.9], [0.78, 0.2, 0.16], [0.2, 0.42, 0.72], [0.92, 0.74, 0.2]];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const G = (x, z) => scen.get(x, z);
    const P11 = API.p11(scen, gy);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)

    // a point 'ex' beyond the barrier line on 'side' at s: position, ground, the road's direction (rot) and the outward unit vector (ox, oz)
    const pt = (s, side, ex) => { const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + ex), x = T.px[i] + T.nx[i] * o, z = T.pz[i] + T.nz[i] * o;
      return { x, z, y: gy(x, z), i, rot: Math.atan2(T.tz[i], T.tx[i]), ox: T.nx[i] * side, oz: T.nz[i] * side, s, side }; };
    const at0 = (x, z) => ({ x, z, y: gy(x, z) });
    const lap = (p) => Math.round((((T.nearestIdx(p.x, p.z) * T.ds - T.startS) % T.len) + T.len) % T.len);
    const mine = [];   // own footprints: [x, z, r]
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const figures = (x, z, r) => { const c0 = Math.floor((x - r) / 0.8), c1 = Math.floor((x + r) / 0.8), d0 = Math.floor((z - r) / 0.8), d1 = Math.floor((z + r) / 0.8);   // (a figure of the crowd within r)
      for (let a = c0; a <= c1; a++) for (let b = d0; b <= d1; b++) { const L = CR.sp.get(a + ',' + b); if (L) for (let q = 0; q < L.length; q += 2) if ((x - L[q]) ** 2 + (z - L[q + 1]) ** 2 < r * r) return true; }
      return false; };
    const small = (x, z, r) => { for (const [ax, az, ar] of CR.avoidL) if ((x - ax) ** 2 + (z - az) ** 2 < (r + ar) ** 2) return true; return false; };   // (the posts, the towers, the screens; the access roads too)
    const inBld = (x, z, r) => { for (const b of CR.blocks) { const dx = x - b.x, dz = z - b.z, u = dx * b.c + dz * b.s, v = -dx * b.s + dz * b.c; if (Math.abs(u) < b.hw + r && Math.abs(v) < b.hd + r) return true; } return false; };
    const rough = (x, z, r) => { const a = gy(x + r, z), b = gy(x - r, z), c = gy(x, z + r), d = gy(x, z - r); return Math.max(a, b, c, d) - Math.min(a, b, c, d); };
    const lowY = (p, r) => Math.min(p.y, gy(p.x + r, p.z), gy(p.x - r, p.z), gy(p.x, p.z + r), gy(p.x, p.z - r));
    const pitSide = (p) => { if (!K.def.pit) return false; const i = T.nearestIdx(p.x, p.z); return !!T.pitAt(i * T.ds) && (p.x - T.px[i]) * T.nx[i] + (p.z - T.pz[i]) * T.nz[i] > 0; };   // (the pit lane and its garages: the builder's own)
    // free ground for a thing of radius r: dd beyond every leg's barrier, nobody standing there, no building, no brook, level enough; off the
    // access roads and the small obstacles (onRoad: on an access road, so only the obstacles that are no road)
    const free = (p, r, dd, mr, onRoad) => nrNear(p.x, p.z).dd >= dd && !pitSide(p) && !taken(p.x, p.z, r) && !figures(p.x, p.z, r + 0.4) && !inBld(p.x, p.z, r)
      && !inBrook(p.x, p.z, r + 1) && (onRoad || (!naCesti(p.x, p.z, r - 1.6) && !small(p.x, p.z, r))) && rough(p.x, p.z, r) <= mr && nrSlope(p.x, p.z) < 0.5;
    const claim = (p, r) => { mine.push([p.x, p.z, r]); exclPush(p.x, p.z, r + 0.6); return p; };
    const crew = (x, z, fx, fz, col) => { if (!figures(x, z, 0.7) && crowdPut(CR, x, gy(x, z), z, fx, fz, { col, staff: true, pose: 0 }, 1)) st.crew++; };

    /* ---- the pieces ---- */
    const extinguisher = P11('gasilnik_kul', (g, x, y, z) => { cyl(g, x, y, z, 0.1, 0.52, 6, RED, lite(RED, 1.1)); cyl(g, x, y + 0.52, z, 0.03, 0.1, 4, DARK); });   // P11
    const broom = P11('trak', (g, x, y, z, rot) => { box(g, x, y, z, 0.42, 0.1, 0.12, rot, [0.24, 0.22, 0.2], null, true); box(g, x, y + 0.1, z, 0.03, 1.3, 0.03, rot, [0.62, 0.5, 0.32], null, true); });   // P11
    const fireBoard = P11('tabla_1', (g, x, y, z, rot) => {   // the circuit's mark of an extinguisher: a white board on a pole, a red extinguisher on it, its faces to the track and away   // P11
      box(g, x, y, z, 0.05, 1.5, 0.05, rot, POLE, null, true); box(g, x, y + 1.5, z, 0.5, 0.64, 0.04, rot, WHITE, null, true);
      box(g, x, y + 1.57, z, 0.15, 0.36, 0.07, rot, RED, null, true); box(g, x - Math.cos(rot) * 0.03, y + 1.93, z - Math.sin(rot) * 0.03, 0.2, 0.07, 0.07, rot, RED, null, true); });   // P11
    const firePoint = (p) => {   // a supplementary fire point between two posts: two extinguishers on a stand under the board
      const g = G(p.x, p.z), y = lowY(p, 0.6) - 0.02, c = Math.cos(p.rot), s = Math.sin(p.rot);
      box(g, p.x, y, p.z, 0.7, 0.62, 0.36, p.rot, [0.55, 0.56, 0.58], null, true); extinguisher(g, p.x - c * 0.18, y + 0.62, p.z - s * 0.18); extinguisher(g, p.x + c * 0.18, y + 0.62, p.z + s * 0.18);
      fireBoard(g, p.x + p.ox * 0.34, y, p.z + p.oz * 0.34, p.rot); st.fire++; st.fireAt.push(lap(p)); };
    const kit = (p) => {   // a marshal post's kit beside its cabin: two extinguishers on a stand, brooms, a lidded bin and sacks of absorbent
      const g = G(p.x, p.z), y = lowY(p, 1) - 0.02, c = Math.cos(p.rot), s = Math.sin(p.rot), at = (a, b) => [p.x + c * a - s * b * p.side, p.z + s * a + c * b * p.side];
      { const [x, z] = at(0, 0); box(g, x, y, z, 0.7, 0.62, 0.36, p.rot, [0.55, 0.56, 0.58], null, true); extinguisher(g, x - c * 0.18, y + 0.62, z - s * 0.18); extinguisher(g, x + c * 0.18, y + 0.62, z + s * 0.18); const [bx, bz] = at(0, 0.34); fireBoard(g, bx, y, bz, p.rot); }
      { const [x, z] = at(0.75, 0.2); broom(g, x, y, z, p.rot + 0.3); const [x2, z2] = at(0.95, -0.1); broom(g, x2, y, z2, p.rot - 0.4); }
      { const [x, z] = at(-0.85, 0.15); box(g, x, y, z, 0.8, 0.72, 0.55, p.rot, [0.9, 0.52, 0.12], null, true); box(g, x, y + 0.72, z, 0.84, 0.06, 0.6, p.rot, [0.5, 0.3, 0.1], null, true); }
      for (let k = 0; k < 3; k++) { const [x, z] = at(-1.55 - (k % 2) * 0.05, -0.25 + k * 0.32 - (k === 2 ? 0.45 : 0)); box(g, x, y + (k === 2 ? 0.24 : 0), z, 0.62, 0.24, 0.4, p.rot + (k - 1) * 0.15, [0.86, 0.84, 0.78], [0.9, 0.88, 0.82], true); }
      st.kit++; };
    const bar = (g, x, y, z, rot, col) => { box(g, x, y, z, 0.24, 0.12, 1.25, rot, [0.86, 0.86, 0.88], null, true); box(g, x, y + 0.12, z, 0.2, 0.06, 0.5, rot, col, null, true); };   // a light bar across the roof
    const checks = (g, x, y, z, rot, len, w, n, A, B) => {   // a chequered band along both flanks: n squares in two rows
      const c = Math.cos(rot), s = Math.sin(rot), q = len / n;
      for (let k = 0; k < n; k++) { const d = -len / 2 + q * (k + 0.5); for (let r = 0; r < 2; r++) box(g, x + c * d, y + r * 0.17, z + s * d, q + 0.002, 0.17, w, rot, (k + r) % 2 ? A : B, null, true); } };
    const rescueCar = (p, rot) => {   // fire and rescue: a silver-grey double-cab pick-up, a closed grey box on its bed, a red and white chequered band, blue lights
      const g = G(p.x, p.z), y = lowY(p, 2.5) + 0.02, c = Math.cos(rot), s = Math.sin(rot);
      parkedCar(g, p.x, y, p.z, rot, SILVER, 5, undefined, true); bar(g, p.x + c * 0.35, y + 1.86, p.z + s * 0.35, rot, BLUE);
      box(g, p.x - c * 1.55, y + 0.98, p.z - s * 1.55, 1.6, 0.72, 1.72, rot, GREY, null, true);
      checks(g, p.x + c * 0.1, y + 0.62, p.z + s * 0.1, rot, 4.4, 1.95, 16, RED, WHITE); };
    const medCar = (p, rot) => {   // the fast intervention (a driver, a fireman, a doctor): a grey estate, white chequered panels, blue lights
      const g = G(p.x, p.z), y = lowY(p, 2.5) + 0.02;
      parkedCar(g, p.x, y, p.z, rot, GREY, 4, undefined, true); bar(g, p.x, y + 1.76, p.z, rot, BLUE);
      checks(g, p.x, y + 0.58, p.z, rot, 4.0, 1.94, 14, WHITE, GREY); st.fast++; };
    const ambulance = (p, rot) => {   // an ambulance as in Belgium: a yellow box van, a band of yellow and green checks, blue lights
      const g = G(p.x, p.z), y = lowY(p, 3) + 0.02, c = Math.cos(rot), s = Math.sin(rot), at = (d, b) => [p.x + c * d - s * b, p.z + s * d + c * b];
      for (const d of [-1.7, 1.9]) for (const b of [-1, 1]) { const [x, z] = at(d, b * 0.9); cyl(g, x, y, z, 0.38, 0.26, 6, TYRE, TYRE, 0); }
      { const [x, z] = at(2.35, 0); box(g, x, y + 0.42, z, 1.3, 1.6, 2.0, rot, YEL, lite(YEL, 1.03), true); const [wx, wz] = at(2.98, 0); box(g, wx, y + 1.25, wz, 0.05, 0.62, 1.8, rot, GLASS, null, true);
        const [bx, bz] = at(2.4, 0); bar(g, bx, y + 2.02, bz, rot, BLUE); }
      { const [x, z] = at(-0.55, 0); box(g, x, y + 0.42, z, 4.4, 2.3, 2.2, rot, YEL, lite(YEL, 1.03), true); checks(g, x, y + 1.0, z, rot, 4.4, 2.22, 14, YEL, GREEN); }
      st.amb++; };
    const recovery = (p, rot) => {   // a flatbed recovery truck: a white cab, a grey bed, the crane behind the cab, amber beacons
      const g = G(p.x, p.z), y = lowY(p, 3.5) + 0.02, c = Math.cos(rot), s = Math.sin(rot), at = (d, b) => [p.x + c * d - s * b, p.z + s * d + c * b];
      for (const d of [-2.4, -1.2, 2.3]) for (const b of [-1, 1]) { const [x, z] = at(d, b * 0.95); cyl(g, x, y, z, 0.48, 0.34, 6, TYRE, TYRE, 0); }
      { const [x, z] = at(0, 0); box(g, x, y + 0.55, z, 7.6, 0.35, 1.9, rot, DARK, null, true); }   // the chassis
      { const [x, z] = at(2.8, 0); box(g, x, y + 0.85, z, 1.9, 1.95, 2.35, rot, WHITE, lite(WHITE, 1.02), true); const [wx, wz] = at(3.76, 0); box(g, wx, y + 1.85, wz, 0.06, 0.75, 2.05, rot, GLASS, null, true);
        const [bx, bz] = at(2.6, 0); bar(g, bx, y + 2.8, bz, rot, AMBER); }
      { const [x, z] = at(1.45, 0); box(g, x, y + 0.9, z, 0.6, 1.5, 0.7, rot, CRANE, null, true); const [hx, hz] = at(-0.4, 0.1); box(g, hx, y + 2.3, hz, 3.7, 0.32, 0.36, rot, CRANE, null, true);   // the crane: its column, its boom folded back over the bed
        const [kx, kz] = at(-2.2, 0.1); box(g, kx, y + 1.5, kz, 0.06, 0.8, 0.06, rot, DARK, null, true); }   // (the hook's cable)
      { const [x, z] = at(-1.6, 0); box(g, x, y + 0.92, z, 4.8, 0.16, 2.4, rot, [0.6, 0.61, 0.63], [0.52, 0.53, 0.55], true); }   // the bed
      for (const b of [-1, 1]) { const [x, z] = at(-1.6, b * 1.18); box(g, x, y + 1.08, z, 4.8, 0.1, 0.06, rot, AMBER, null, true); } };   // its edges
    const toilet = P11('wc_kul', (p, col, r) => {   // a portable toilet, its door to the path   // P11
      const g = G(p.x, p.z), y = lowY(p, 0.6) - 0.03;
      box(g, p.x, y, p.z, 1.15, 2.22 + p.y - y, 1.15, r, col, null, true); box(g, p.x, p.y + 2.22, p.z, 1.26, 0.1, 1.26, r, WHITE, null, true);
      box(g, p.x - Math.cos(r) * 0.58, p.y + 0.12, p.z - Math.sin(r) * 0.58, 0.04, 1.85, 0.72, r, lite(col, 1.25), null, true); st.wc++; });   // P11
    const canopy = P11('sotor', (p, col, rot, Wd, Dp, fs) => {   // a canopy in one colour on its legs (food and drink: no lettering); fs: its front's side   // P11
      const g = G(p.x, p.z), c = Math.cos(rot), s = Math.sin(rot), y = lowY(p, Math.max(Wd, Dp) / 2) - 0.03, hw = Wd / 2 - 0.05, hd = Dp / 2 - 0.05;
      for (const [u, v] of [[-hw, -hd], [hw, -hd], [hw, hd], [-hw, hd]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.07, 2.3 + p.y - y, 0.07, rot, POLE, null, true);
      box(g, p.x, p.y + 2.22, p.z, Wd + 0.06, 0.3, Dp + 0.06, rot, col, null, true);
      for (const v of [-0.25, 0.25]) box(g, p.x - s * v * Dp, p.y + 2.52, p.z + c * v * Dp, Wd + 0.06, 0.38, Dp * 0.52, rot, lite(col, 1.08), null, true);   // its pitched top, in two slabs
      box(g, p.x - s * hd * 0.7 * fs, y, p.z + c * hd * 0.7 * fs, Wd - 0.4, 0.95 + p.y - y, 0.5, rot, [0.86, 0.86, 0.84], null, true);   // the counter at its front
      st.can++; });   // P11
    const aidTent = P11('sotor', (p, rot, fs) => {   // a first-aid post: a white tent closed on three sides, a cot inside, over its open front the green board with the white cross   // P11
      const g = G(p.x, p.z), c = Math.cos(rot), s = Math.sin(rot), y = lowY(p, 1.7) - 0.03, h = 2.25 + p.y - y, W = 3.2, at = (u, v) => [p.x + u * c - v * s * fs, p.z + u * s + v * c * fs];
      { const [x, z] = at(0, -1.58); box(g, x, y, z, W, h, 0.05, rot, WHITE, null, true); }
      for (const u of [-1.58, 1.58]) { const [x, z] = at(u, 0); box(g, x, y, z, 0.05, h, W, rot, lite(WHITE, 0.97), null, true); }
      box(g, p.x, p.y + 2.22, p.z, W + 0.1, 0.26, W + 0.1, rot, WHITE, null, true);
      for (const v of [-0.25, 0.25]) box(g, p.x - s * v * W, p.y + 2.48, p.z + c * v * W, W + 0.1, 0.36, W * 0.52, rot, lite(WHITE, 1.04), null, true);
      { const [x, z] = at(-0.7, -0.7); box(g, x, y, z, 1.9, 0.46 + p.y - y, 0.62, rot, [0.82, 0.84, 0.86], [0.9, 0.9, 0.88], true); }
      { const [x, z] = at(0, 1.62); box(g, x, p.y + 2.48, z, 0.9, 0.9, 0.05, rot, GREEN, null, true); box(g, x, p.y + 2.84, z, 0.62, 0.18, 0.09, rot, WHITE, null, true); box(g, x, p.y + 2.62, z, 0.18, 0.62, 0.09, rot, WHITE, null, true); }
      st.aid++; });   // P11
    const steelFence = P11('zapora', (p, rot) => {   // a crowd-control fence: 2.5 m x 1.1 m of galvanised tube on two feet   // P11
      const g = G(p.x, p.z), c = Math.cos(rot), s = Math.sin(rot), y = p.y - 0.03;
      box(g, p.x, y + 1.05, p.z, 2.5, 0.05, 0.05, rot, STEEL, null, true); box(g, p.x, y + 0.18, p.z, 2.5, 0.05, 0.05, rot, STEEL, null, true);
      for (const d of [-1.22, 1.22]) { box(g, p.x + c * d, y, p.z + s * d, 0.05, 1.1, 0.05, rot, STEEL, null, true); box(g, p.x + c * d * 0.8, y, p.z + s * d * 0.8, 0.06, 0.05, 0.6, rot, STEEL, null, true); }
      for (let k = -3; k <= 3; k++) box(g, p.x + c * k * 0.3, y + 0.2, p.z + s * k * 0.3, 0.03, 0.86, 0.03, rot, STEEL, null, true);
      st.fen++; });   // P11

    /* ---- the posts' kit (all options): beside each cabin ---- */
    for (const [x0, z0, i, side] of K.posts) {
      const o = pt(i * T.ds, side, 0);
      for (const [dt, ex] of [[-2.3, 0.2], [2.4, 1.2], [-2.4, 1.6], [0, 2.2], [-3.3, -0.2], [3.3, 0.4], [0, 3.2], [-2.0, 3.0]]) {
        const p = Object.assign(at0(x0 + T.tx[i] * dt + o.ox * ex, z0 + T.tz[i] * dt + o.oz * ex), { rot: o.rot, side, i });
        if (!free(p, 1.0, 2.2, 0.6)) continue;
        kit(claim(p, 1.0)); break;
      }
    }

    /* ---- the supplementary fire points (all options): where two posts stand more than 300 m apart, extinguishers under the board every
       250 m at most between them, just behind the barrier on the first post's side (the other side where that one has no room) ---- */
    { const P = K.posts.map(q => ({ i: q[2], side: q[3] })).sort((a, b) => a.i - b.i);
      for (let k = 0; k < P.length; k++) {
        const a = P[k], b = P[(k + 1) % P.length], gap = (((b.i - a.i) % T.N) + T.N) % T.N * T.ds; if (gap <= 300) continue;
        const n = Math.ceil(gap / 250) - 1;
        for (let j = 1; j <= n; j++) { const s0 = a.i * T.ds + gap * j / (n + 1); let done = false;
          for (const side of [a.side, -a.side]) { if (done) break; for (const dt of [0, 5, -5, 10, -10]) { if (done) break; for (const ex of [1.0, 1.6, 2.4]) {
            const p = pt(s0 + dt, side, ex); if (!free(p, 0.6, 0.9, 0.5)) continue; firePoint(claim(p, 0.6)); done = true; break; } } } }
      }
    }

    /* ---- the intervention vehicles (all options; B, C: the ambulances too): on the access roads (their circles, SC.krogi) 6 to 16 m beyond
       the barrier at their mouths in it, facing the track; one mouth in 150 m at most ---- */
    if (K.SC && K.SC.ustja.length) {
      const U = K.SC.ustja.map(([a, b, side]) => ({ s: (a + b) / 2, side })).sort((u, v) => u.s - v.s), Lt = T.len, used = [];
      const kinds = opt === 'a' ? [[recovery, 4.2, 'tovornjak'], [medCar, 2.6, 'hitro'], [rescueCar, 2.8, 'gasilci'], [recovery, 4.2, 'tovornjak'], [rescueCar, 2.8, 'gasilci'], [medCar, 2.6, 'hitro']]
        : [[recovery, 4.2, 'tovornjak'], [medCar, 2.6, 'hitro'], [ambulance, 3.2, 'resevalci'], [rescueCar, 2.8, 'gasilci'], [ambulance, 3.2, 'resevalci'], [medCar, 2.6, 'hitro']];
      let n = 0;
      for (const u of U) {
        if (used.some(s0 => Math.min(Math.abs(s0 - u.s), Lt - Math.abs(s0 - u.s)) < 150)) continue;
        const [fn, r, what] = kinds[n % kinds.length], m = pt(u.s, u.side, 0);
        let p = null, best = 1e9;
        for (const k of K.SC.krogi) {   // the access road's circle nearest 9 m out from the mouth
          const dx = k[0] - m.x, dz = k[1] - m.z; if (dx * dx + dz * dz > 26 * 26) continue;
          const q = at0(k[0], k[1]), Q = nrNear(q.x, q.z), di = Math.abs(Q.i - m.i); if (Q.dd < 4.5 || Q.dd > 16 || (di > 20 && di < T.N - 20)) continue;
          if (((q.x - T.px[Q.i]) * T.nx[Q.i] + (q.z - T.pz[Q.i]) * T.nz[Q.i] > 0) !== (u.side > 0)) continue;
          const sc = Math.abs(Q.dd - 9); if (sc < best && free(q, r, 4.5, 1.6, true)) { best = sc; p = q; }
        }
        if (!p) continue;
        claim(p, r); used.push(u.s);
        const rot = Math.atan2(m.z - p.z, m.x - p.x);   // (the nose towards the gap in the barrier)
        fn(p, rot); st.at.push([what, lap(p)]); n++; st.veh++;
        const c = Math.cos(rot), s = Math.sin(rot), sd = crH(p.x, p.z, 5) < 0.5 ? 1 : -1;
        for (const b of [1.9, 2.6, 3.4, 4.3, 5.2]) { const n0 = st.crew; for (const e of [sd, -sd]) { if (st.crew > n0) break;   // (beside the cab, off the access road's circles: crowdPut keeps clear of them)
          const x = p.x - s * e * b + c * 0.8, z = p.z + c * e * b + s * 0.8; if (nrNear(x, z).dd > 2.5 && !inBld(x, z, 0.4) && !taken(x, z, 0.3)) crew(x, z, c, s, HIO); } if (st.crew > n0) break; }
      }
    }

    /* ---- the fast intervention's estates around the whole lap (all options): the circuit keeps four of them at different places round
       the track, so one in each quarter of the lap; a quarter with none on an access road gets one beside a marshal post (the post
       nearest the quarter's middle with room), along the barrier behind it, its nose the way the race runs ---- */
    for (let q = 0; q < 4; q++) {
      const Lt = T.len, lapOf = (i) => (((i * T.ds - T.startS) % Lt) + Lt) % Lt, mid = (q + 0.5) * Lt / 4;
      if (st.at.some(([w, m]) => w === 'hitro' && Math.floor(m / (Lt / 4)) === q)) continue;
      const P = K.posts.filter(e => Math.floor(lapOf(e[2]) / (Lt / 4)) === q).sort((a, b) => Math.abs(lapOf(a[2]) - mid) - Math.abs(lapOf(b[2]) - mid));
      let p = null;
      for (const e of P) { if (p) break; for (const ex of [3.2, 4.2, 5.4]) { if (p) break; for (const dt of [7, -7, 10, -10, 14, -14]) {
        const c = pt(e[2] * T.ds + dt, e[3], ex); if (free(c, 2.5, 2.0, 1.2)) { p = c; break; } } } }
      if (!p) continue;
      claim(p, 2.5); medCar(p, p.rot); st.at.push(['hitro', lap(p)]); st.veh++;
      const n0 = st.crew; for (const [a, b] of [[1.4, 1.7], [-1.4, 1.7], [2.9, 0.6], [-2.9, 0.6], [1.4, 2.4]]) { if (st.crew > n0) break;
        const x = p.x + Math.cos(p.rot) * a + p.ox * b, z = p.z + Math.sin(p.rot) * a + p.oz * b; if (nrNear(x, z).dd > 2.5 && !inBld(x, z, 0.4) && !taken(x, z, 0.3)) crew(x, z, -p.ox, -p.oz, HIO); }
    }

    /* ---- C: the spectators' side behind the big banks: a first-aid post, a row of portable toilets, one or two stalls under canopies, a
       run of crowd-control fences along their front; on the side across from the fans' camps (roomSide is the camps') ---- */
    if (opt === 'c') for (const n of ['La Source', 'Raidillon', 'Pouhon', 'Bus Stop', 'Blanchimont', 'Les Combes']) {
      const d = nameD(n); if (d == null) continue;
      const side = -roomSide(sAt(d)); let p = null;
      for (let dd = 0; dd <= 90 && !p; dd += 10) for (const sg of [1, -1]) { if (p) break;
        for (const ex of [11, 13, 16, 19, 23]) { const q = pt(sAt(d + dd * sg), side, ex); if (free(q, 7, ex - 1, 1.6)) { p = q; break; } } }
      if (!p) continue;
      claim(p, 7); st.at.push(['ob ' + n, lap(p)]);
      const c = Math.cos(p.rot), s = Math.sin(p.rot), cw = WC[Math.floor(crH(p.x, p.z, 3) * WC.length)], fr = Math.atan2(-p.oz, -p.ox), fs = -s * p.ox + c * p.oz > 0 ? -1 : 1;
      for (let k = 0; k < 5; k++) { const a = (k - 2) * 1.32 - 3.6; toilet(at0(p.x + c * a + p.ox * 2.2, p.z + s * a + p.oz * 2.2), cw, fr + PI); }
      aidTent(at0(p.x + c * 2.3 + p.ox * 1.2, p.z + s * 2.3 + p.oz * 1.2), p.rot, fs);
      for (let k = 1; k < 2 + (crH(p.x, p.z, 4) < 0.5 ? 1 : 0); k++) { const a = 2.4 + k * 3.5; canopy(at0(p.x + c * a + p.ox * 1.2, p.z + s * a + p.oz * 1.2), CAN[Math.floor(crH(p.x, p.z, 5 + k) * CAN.length)], p.rot, 3, 3, fs); }
      for (let k = 0; k < 6; k++) { const a = (k - 2.5) * 2.56, q = at0(p.x + c * a - p.ox * 2.4, p.z + s * a - p.oz * 2.4);
        if (nrNear(q.x, q.z).dd > 2.5 && !figures(q.x, q.z, 0.4) && !naCesti(q.x, q.z, -1)) steelFence(q, p.rot); }
      exclPush(p.x, p.z, 9);
    }
    return st;
  };
})();
