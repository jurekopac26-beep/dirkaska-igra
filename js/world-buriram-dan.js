/* Buriram, Thailand: the race day round the circuit (World.ext.buriramDan, called by brExtra in js/world-buriram.js before the crowds and the trees).
   Only what such a circuit has more of on a race day, by the sources (README.md, "Zasluge"): the general admission is on the grass by the
   corners (the stands seat about half the crowd, the rest is on the grass), rows of food stalls under plain canopies, portable toilets, big
   screens. (The crowd fences are the shared builder's catch fences.) Marshal posts, TV towers, the recovery truck and the medical car, the
   photographers and the flags are already the shared builder's (js/world-rbring.js); the car and motorbike parks are behind the stadium, out of
   sight. No lettering, no emblems, no brands. Everything is static scenery in the builder's chunks (no new material, no new draw call) and stands
   at least 3 m behind the barrier line: out of the cars' reach, nothing here collides.
   Three looks for the decision card (docs/vprasanja.md, buriram-dan-dirke), on the shared race-day scale: A modest (only the stalls and the
   toilets), B medium, by the sources (default: chosen 9. 12. at 17.35, "all on B"), C full (B with a tent camp and motorbikes on the grass
   before two of the stands). Preview with ?dan=A|B|C (or ?dan=0: none). Own random stream. */
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api) return;
  const API = World.api, { TAU, atSf, box, cone, cyl, gable, nrGround, nrNear, nrSlope, rng } = API;

  const look = () => { let v = null; try { v = new URLSearchParams(location.search).get('dan'); } catch (_) { v = null; }
    v = v ? v.toUpperCase() : 'B'; return v === '0' ? '' : 'ABC'.includes(v) ? v : 'B'; };

  // the trodden ground of the race day (LK.colMod in js/world-buriram.js mixes it into the terrain's colour): the walk along the open stands'
  // fronts and the places round the stalls and the tables, bare reddish sand of the plateau where thousands walk -> (x, z) => 0..1, or null
  const tla = () => {
    const T = API.T; if (!T || !T.def || T.def.id !== 'buriram' || !look()) return null;
    const C = [], L = T.len, at = (d, side, off) => atSf(((T.startS + d) % L + L) % L, side * off);
    for (const [a, b, side, , , , , , front] of T.def.stands || []) {
      if (!front) continue;
      const bar = (d) => { const i = T.idx(((T.startS + d) % L + L) % L); return side > 0 ? T.br[i] : T.bl[i]; };
      for (let d = a - 14; d < b + 14; d += 9) { const p = at(d, side, front - 3), q = at(Math.min(d + 9, b + 14), side, front - 3); C.push([p[0], p[1], q[0], q[1], 7]); }
      for (const d of [a - 14, (a + b) / 2, b + 14]) { const g = front - bar(d), p = at(d, side, bar(d) + Math.max(6, g * 0.5)), q = at(d, side, front - 2); C.push([p[0], p[1], q[0], q[1], 9]); }
    }
    if (!C.length) return null;
    const N = API.NR || API.api, B = C.map(([x0, z0, x1, z1, r]) => [Math.min(x0, x1) - r - 8, Math.max(x0, x1) + r + 8, Math.min(z0, z1) - r - 8, Math.max(z0, z1) + r + 8]);
    return (x, z) => { let w = 0; for (let k = 0; k < C.length; k++) { const b = B[k]; if (x < b[0] || x > b[1] || z < b[2] || z > b[3]) continue;
      const [x0, z0, x1, z1, r] = C[k], ux = x1 - x0, uz = z1 - z0, l2 = ux * ux + uz * uz || 1, t = Math.max(0, Math.min(1, ((x - x0) * ux + (z - z0) * uz) / l2));
      const d = Math.hypot(x - x0 - ux * t, z - z0 - uz * t) + (N && N.n3 ? (N.n3(x * 2.1 + 40, z * 2.1) - 0.5) * 7 : 0); w = Math.max(w, 1 - Math.max(0, Math.min(1, (d - r * 0.55) / (r * 0.75)))); }
      return w; };
  };

  World.ext.buriramDan = function (o) {
    const T = API.T; if (!T || !T.def || T.def.id !== 'buriram') return null;
    const L0 = look(), st = World.ext.buriramDan.last = { look: L0, stalls: 0, toilets: 0, screens: 0, groups: 0, people: 0, tents: 0, bikes: 0, flags: 0, tables: 0, carts: 0, pads: 0 };
    if (!L0) return st;
    const { scen, exclPush, excluded, CR } = o, R = rng(4417), L = T.len, PI = Math.PI;
    const P11 = API.p11(scen, nrGround);   // P11: what one call of a wrapped helper draws is one thing a car can knock away (js/trki/predmeti.js, World.p11)
    const WHITE = [0.95, 0.95, 0.93], POLE = [0.52, 0.52, 0.54], FRAME = [0.28, 0.29, 0.31], FACE = [0.1, 0.12, 0.15];
    const CANOPY = [[0.95, 0.95, 0.93], [0.95, 0.95, 0.93], [0.95, 0.95, 0.93], [0.2, 0.42, 0.74], [0.86, 0.2, 0.16], [0.95, 0.74, 0.18]];   // mostly white, a few in one colour
    const UMB = [[0.95, 0.5, 0.12], [0.2, 0.45, 0.8], [0.9, 0.84, 0.2], [0.86, 0.24, 0.2], [0.94, 0.94, 0.92]], WC = [0.2, 0.46, 0.76];
    const TENTS = [[0.3, 0.5, 0.72], [0.86, 0.5, 0.2], [0.4, 0.58, 0.4], [0.74, 0.72, 0.56], [0.7, 0.3, 0.28]], BIKES = [[0.85, 0.14, 0.12], [0.2, 0.36, 0.7], [0.88, 0.88, 0.86], [0.62, 0.64, 0.66], [0.9, 0.6, 0.12]];
    const pick = (a) => a[Math.floor(R() * a.length)];
    const lite = (c, k) => [Math.min(1, c[0] * k), Math.min(1, c[1] * k), Math.min(1, c[2] * k)];
    const sAt = (d) => (((T.startS + d) % L) + L) % L;

    // a point 'ex' metres beyond the barrier on 'side' (-1 the left, 1 the right) at d metres from the start line
    const pt = (d, side, ex) => { const s = sAt(d), i = T.idx(s), bar = side > 0 ? T.br[i] : T.bl[i], [x, z] = atSf(s, side * (bar + ex));
      return { x, z, y: nrGround(x, z), rot: Math.atan2(T.tz[i], T.tx[i]), tx: T.tx[i], tz: T.tz[i], ox: T.nx[i] * side, oz: T.nz[i] * side, d, side }; };
    const mine = [];   // own footprints: [x, z, r]
    const taken = (x, z, r) => { for (const m of mine) if ((x - m[0]) ** 2 + (z - m[1]) ** 2 < (r + m[2]) ** 2) return true; return false; };
    const behind = (x, z) => nrNear(x, z).dd;   // (metres beyond the nearest barrier, every leg of the track)
    const free = (p, r, dd) => behind(p.x, p.z) >= dd + r && !excluded(p.x, p.z) && !taken(p.x, p.z, r) && nrSlope(p.x, p.z) < 0.3;
    const claim = (p, r) => { mine.push([p.x, p.z, r]); exclPush(p.x, p.z, r + 1); CR.avoid(p.x, p.z, r); return p; };
    const find = (da, db, side, exs, r) => { for (let d = da; d <= db; d += 2) for (const ex of exs) { const p = pt(d, side, ex); if (free(p, r, 3)) return p; } return null; };
    const spot = (da, db, side, exs, r) => { const p = find(da, db, side, exs, r); return p && claim(p, r); };
    const face = (p) => Math.atan2(p.ox, -p.oz);   // (a rotation whose front, (-sin, cos), looks back at the track)
    const lowY = (p, r) => Math.min(p.y, nrGround(p.x + r, p.z), nrGround(p.x - r, p.z), nrGround(p.x, p.z + r), nrGround(p.x, p.z - r));

    /* ---- the pieces ---- */
    const canopy = P11('sotor', (p, col, rot) => {   // a 4 m x 4 m peaked canopy on four legs (the rented tents of fairs and markets)   // P11
      const g = scen.get(p.x, p.z), c = Math.cos(rot), s = Math.sin(rot), y = lowY(p, 2) - 0.03;
      for (const [u, v] of [[-1.95, -1.95], [1.95, -1.95], [1.95, 1.95], [-1.95, 1.95]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.07, 2.3 + p.y - y, 0.07, rot, POLE, null, true);
      box(g, p.x, p.y + 2.22, p.z, 4.06, 0.28, 4.06, rot, col, null, true); cone(g, p.x, p.y + 2.5, p.z, 2.87, 1.1, 4, col, lite(col, 1.06), rot + PI / 4);
    });   // P11
    const stall = P11('sotor', (p, rot, k) => {   // a food stall: the canopy, a counter towards the walk, a cool box, a gas ring's table behind   // P11
      const col = CANOPY[k % CANOPY.length], g = scen.get(p.x, p.z), c = Math.cos(rot), s = Math.sin(rot), fx = -s, fz = c;
      canopy(p, col, rot);
      box(g, p.x + fx * 1.4, p.y - 0.02, p.z + fz * 1.4, 3.4, 0.9, 0.7, rot, WHITE, lite(WHITE, 0.92), true);
      box(g, p.x - fx * 1.2, p.y - 0.02, p.z - fz * 1.2, 2.2, 0.8, 0.6, rot, [0.6, 0.6, 0.62], null, true);
      box(g, p.x + c * 1.3 - fx * 0.2, p.y - 0.02, p.z + s * 1.3 - fz * 0.2, 0.6, 0.42, 0.42, rot, pick([[0.2, 0.42, 0.78], [0.82, 0.2, 0.16], WHITE]), WHITE, true);
      st.stalls++;
    });   // P11
    const toilet = P11('wc_kul', (p, rot) => {   // a portable toilet, door towards the walk   // P11
      const g = scen.get(p.x, p.z), y = lowY(p, 0.6) - 0.03;
      box(g, p.x, y, p.z, 1.15, 2.25 + p.y - y, 1.15, rot, WC, WHITE, true); box(g, p.x - Math.sin(rot) * 0.58, p.y + 0.12, p.z + Math.cos(rot) * 0.58, 0.72, 1.85, 0.04, rot, lite(WC, 1.25), null, true);
      st.toilets++;
    });   // P11
    const screen = P11('trdno', (p, rot) => {   // a big screen on a truss: two legs, the frame, a dark face (nothing on it: no lettering)   // P11
      const g = scen.get(p.x, p.z), c = Math.cos(rot), s = Math.sin(rot), y = lowY(p, 3) - 0.1, fx = -s, fz = c;
      for (const u of [-3.2, 3.2]) { box(g, p.x + c * u, y, p.z + s * u, 0.35, 6.9 + p.y - y, 0.35, rot, FRAME, null, true); box(g, p.x + c * u - fx * 0.9, y, p.z + s * u - fz * 0.9, 0.2, 0.2, 2.2, rot, FRAME, null, true); }
      box(g, p.x, p.y + 3.1, p.z, 6.8, 3.9, 0.4, rot, FRAME, FRAME, true); box(g, p.x + fx * 0.21, p.y + 3.35, p.z + fz * 0.21, 6.2, 3.4, 0.02, rot, FACE, null, true);
      // (the race on it, in plain fields of colour: sky, trees, grass, the road and two cars; no lettering. An estimate)
      const pic = (u, v, w, h, C, e) => box(g, p.x + c * u + fx * (0.22 + e), p.y + 3.35 + v, p.z + s * u + fz * (0.22 + e), w, h, 0.02, rot, C, null, true);
      pic(0, 2.3, 6.0, 1.0, [0.66, 0.8, 0.95], 0.01); pic(0, 1.95, 6.0, 0.36, [0.2, 0.3, 0.17], 0.02); pic(0, 0.1, 6.0, 1.86, [0.42, 0.56, 0.24], 0.01); pic(0.3, 0.5, 5.4, 0.8, [0.5, 0.5, 0.53], 0.03); pic(-0.9, 0.78, 1.1, 0.36, [0.95, 0.2, 0.15], 0.05); pic(1.5, 0.92, 0.8, 0.27, [0.85, 0.85, 0.83], 0.05);
      st.screens++;
    });   // P11
    const umbrella = P11('soncnik_kul', (x, y, z, col) => { const g = scen.get(x, z); box(g, x, y - 0.05, z, 0.04, 2.0, 0.04, 0, POLE, null, true); cone(g, x, y + 1.78, z, 1.1, 0.34, 8, col, lite(col, 1.1), 0); });   // P11
    const group = (p) => {   // a few people sitting on the grass, facing the track, often under an umbrella against the sun
      const n = 2 + Math.floor(R() * 3); for (let q = 0; q < n; q++) { const a = R() * TAU, r = 0.5 + R() * 0.8, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r;
        if (API.crowdPut(CR, x, nrGround(x, z), z, -p.ox, -p.oz, { pose: R() < 0.75 ? 6 : 0 }, 1)) st.people++; }
      if (R() < 0.7) umbrella(p.x + p.tx * 0.4, p.y, p.z + p.tz * 0.4, pick(UMB));
      st.groups++;
    };
    const tent = P11('sotor', (p) => { const g = scen.get(p.x, p.z), col = pick(TENTS), y = lowY(p, 1.3) - 0.05;   // a small camping tent   // P11
      if (R() < 0.6) { const r = 1.1 + R() * 0.4; cyl(g, p.x, y, p.z, r, r * 0.55, 6, col, lite(col, 1.08), r * 0.72); cone(g, p.x, y + r * 0.55, p.z, r * 0.72, r * 0.32, 6, lite(col, 1.08), lite(col, 1.16), 0); }
      else gable(g, p.x, y, p.z, 2.2, 1.9, 1.2, R() * TAU, col, lite(col, 0.85));
      st.tents++; });   // P11
    const bike = (x, z, rot) => {   // a parked motorbike: the wheels, the body, the seat
      const g = scen.get(x, z), y = nrGround(x, z), c = Math.cos(rot), s = Math.sin(rot), col = pick(BIKES);
      for (const u of [-0.62, 0.62]) box(g, x + c * u, y, z + s * u, 0.55, 0.55, 0.09, rot, [0.16, 0.16, 0.17], null, true);
      box(g, x, y + 0.35, z, 1.2, 0.38, 0.28, rot, col, lite(col, 1.08), true); box(g, x - c * 0.2, y + 0.73, z - s * 0.2, 0.55, 0.1, 0.24, rot, [0.2, 0.2, 0.22], null, true);
      st.bikes++; };

    /* ---- the character of the place, by the open stands and on the pond ---- */
    const TH = [[0.65, 0.1, 0.19], [0.96, 0.96, 0.97], [0.18, 0.17, 0.29], [0.18, 0.17, 0.29], [0.96, 0.96, 0.97], [0.65, 0.1, 0.19]];   // (the Thai flag, as in js/world-buriram.js)
    const SUN = (T.def.look || {}).sunOff || [-1, 1, 0], BUNT = [[0.86, 0.16, 0.16], [0.97, 0.8, 0.16], [0.95, 0.95, 0.93], [0.16, 0.42, 0.78], [0.2, 0.6, 0.32]], STOOL = [[0.84, 0.16, 0.14], [0.16, 0.4, 0.78], [0.92, 0.36, 0.5]], PAD = [[0.25, 0.42, 0.16], [0.32, 0.48, 0.2], [0.2, 0.36, 0.17], [0.42, 0.46, 0.2]];
    const pole = P11('zastava_kul', (p) => { const g = scen.get(p.x, p.z); cyl(g, p.x, p.y - 0.1, p.z, 0.06, 6.6, 5, [0.9, 0.9, 0.92]); const up = p.ox * SUN[0] + p.oz * SUN[2] < 0;   // P11
      if (API.flags) API.flags.add(p.x, p.y + (up ? 5 : 6.4), p.z, p.rot, TH, 2.1, up ? -1.4 : 1.4); st.flags++; });   // (the cloth waves: js/world-zastave.js; where the sun stands on the track's side the cloth is given from its bottom edge up, the flag being the same both ways; the light on both faces is right either way)   // P11
    const bunting = (p, q) => {   // a string of plain coloured pennants between two poles, sagging
      const g = scen.get(p.x, p.z), n = 12, X = (t) => [p.x + (q.x - p.x) * t, p.y + (q.y - p.y) * t + 4.7 - 1.1 * 4 * t * (1 - t), p.z + (q.z - p.z) * t];
      for (let k = 0; k < n; k++) { const a = X((k + 0.08) / n), b = X((k + 0.92) / n), m = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - 0.62, (a[2] + b[2]) / 2], c = BUNT[k % 5]; g.tri(a, b, m, c); g.tri(b, a, m, c); }
    };
    const table = P11('soncnik_kul', (p, col) => {   // a folding table under an umbrella, low plastic stools round it   // P11
      const g = scen.get(p.x, p.z), rot = p.rot + (R() - 0.5) * 0.5, sc = pick(STOOL);
      box(g, p.x, p.y + 0.66, p.z, 1.3, 0.07, 0.8, rot, [0.72, 0.74, 0.76], [0.86, 0.87, 0.88], true); for (const u of [-0.5, 0.5]) box(g, p.x + Math.cos(rot) * u, p.y - 0.05, p.z + Math.sin(rot) * u, 0.06, 0.72, 0.6, rot, POLE, null, true);
      for (let k = 0; k < 4; k++) { const a = rot + (k < 2 ? 1 : -1) * PI / 2 + (k % 2 ? 0.45 : -0.45), r = 0.85 + R() * 0.35, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r; box(g, x, nrGround(x, z) - 0.04, z, 0.34, 0.46, 0.34, R() * TAU, sc, lite(sc, 1.12), true); }
      if (col) { cyl(g, p.x, p.y, p.z, 0.035, 2.3, 4, POLE); cone(g, p.x, p.y + 2.0, p.z, 1.45, 0.45, 8, col, lite(col, 1.1), 0); }
      st.tables++;
    });   // P11
    const cart = P11('miza_kul', (p, rot) => {   // a food pushcart: the body on two wheels, a glass case, a striped awning on four posts   // P11
      const g = scen.get(p.x, p.z), c = Math.cos(rot), s = Math.sin(rot), col = pick([[0.86, 0.2, 0.16], [0.16, 0.44, 0.7], [0.93, 0.7, 0.16], [0.2, 0.52, 0.36]]), y = p.y;
      box(g, p.x, y + 0.4, p.z, 1.8, 0.55, 0.8, rot, [0.7, 0.72, 0.74], [0.8, 0.82, 0.84], true); box(g, p.x - c * 0.35, y + 0.95, p.z - s * 0.35, 0.9, 0.45, 0.6, rot, [0.6, 0.72, 0.76], [0.7, 0.8, 0.84], true);
      for (const v of [-0.44, 0.44]) box(g, p.x + c * 0.3 - s * v, y - 0.02, p.z + s * 0.3 + c * v, 0.62, 0.62, 0.07, rot, [0.17, 0.17, 0.18], null, true);
      for (const u of [-0.85, 0.85]) for (const v of [-0.36, 0.36]) box(g, p.x + c * u - s * v, y + 0.9, p.z + s * u + c * v, 0.04, 1.15, 0.04, rot, POLE, null, true);
      for (let k = -2; k <= 2; k++) box(g, p.x + c * k * 0.46, y + 2.04, p.z + s * k * 0.46, 0.46, 0.09, 1.5, rot, k % 2 ? WHITE : col, null, true);
      st.carts++;
    });   // P11
    function znacaj() {
      const near = (a, b) => (a.x - b.x) ** 2 + (a.z - b.z) ** 2 < 170;
      (T.def.stands || []).forEach(([a, b, side, , , , , , front], k) => {
        const gapAt = (d) => { const i = T.idx(sAt(d)); return (front || 0) - (side > 0 ? T.br[i] : T.bl[i]); };
        if (!front) return;
        // the national flag on poles in a row right behind the catch fence before the stand (from the car: over the fence), strings of pennants between them
        let q = null; for (let d = a - 20; d <= b + 20; d += 10) { const p = pt(d, side, Math.min(gapAt(d) - 1.2, 3.7)); if (behind(p.x, p.z) < 2.4 || taken(p.x, p.z, 0.3)) { q = null; continue; } claim(p, 0.4); pole(p); if (q && near(p, q)) bunting(q, p); q = p; }
        // the eating places on the trodden grass: pushcarts in a short row, tables with stools under umbrellas before them
        const L1 = b - a > 60 ? [a + 8, (a + b) / 2, b - 8] : [(a + b) / 2];
        L1.forEach((d0, w) => { const g = gapAt(d0), e0 = Math.max(4.6, g * 0.5);
          for (let u = 0; u < 2; u++) { const p = pt(d0 - 2 + u * 4.2, side, Math.min(g - 4, e0 + 4)); if (free(p, 1.1, 3)) { claim(p, 1.1); cart(p, face(p)); } }
          for (let u = 0; u < 7; u++) { const p = pt(d0 - 7 + (u % 4) * 4.4 + (u > 3 ? 2 : 0) + (R() - 0.5), side, e0 + (u > 3 ? -1.4 : 1.2) + (R() - 0.5) * 0.8); if (!free(p, 1.4, 1.6)) continue; claim(p, 1.4); table(p, R() < 0.75 ? UMB[(k + w + u) % 5] : null); } });
      });
      // water lilies in beds along the pond's margin (common on the still ponds of the plateau; their places are an estimate): flat leaves on the water, a few pink flowers
      const LK = API.rbLook.buriram.ribnik, ponds = LK ? LK() : [], P = API.NR; const most = API.LOD && API.LOD.tier === 0 ? 300 : 640;
      for (const W of ponds) { const [x0, x1, z0, z1] = W.b;
        for (let m = 0; m < 14000 && st.pads < most; m++) { const x = x0 + R() * (x1 - x0), z = z0 + R() * (z1 - z0); if (!API.inPoly(W.poly, x, z)) continue;
          const e = API.polyDist(W.poly, x, z); if (e < 1.2 || e > 16 || P.n2(x * 0.9 + 20, z * 0.9) < 0.5 || nrGround(x, z) > W.lvl - 0.1 || API.nrDist(x, z) > 62) continue;
          const g = scen.get(x, z), r = 0.32 + R() * 0.42, a0 = R() * TAU, y = W.lvl + 0.05 + R() * 0.02, c = pick(PAD), V = (q) => [x + Math.cos(a0 + q * 1.16) * r, y, z + Math.sin(a0 + q * 1.16) * r];   // (a notch where the leaf is split)
          for (let q = 0; q < 5; q++) g.triO([x, y, z], V(q), V(q + 1), c, [x, y - 1, z]);
          if (R() < 0.14) { const f = [0.88, 0.36, 0.56]; cone(g, x + r, y, z, 0.24, 0.3, 5, f, [0.98, 0.78, 0.86], 0); }
          st.pads++; } }
    }

    /* ---- by the stands: the open stands before and after the hairpin, outside Turns 9-11, the covered one after Turn 1 ---- */
    const stands = T.def.stands || [];
    stands.forEach(([a, b, side, , , , , , front], k) => {
      const i = T.idx(sAt((a + b) / 2)), bar = side > 0 ? T.br[i] : T.bl[i], gap = front ? front - bar : 2.6;   // (the grass between the barrier and the stand's front)
      // the stalls at either end of the stand, in a row along the walk, then the toilets
      const exs = [gap * 0.55, gap * 0.75, gap * 0.4].filter(e => e >= 6);
      if (!exs.length) exs.push(8, 11);
      let n = 0; const want = b - a > 60 ? 4 : 2;
      for (const [d0, dir] of [[b + 8, 1], [a - 8, -1]]) { let d = d0;
        for (let q = 0; q < want / 2 && n < want; q++) { const p = spot(Math.min(d, d + dir * 14), Math.max(d, d + dir * 14), side, exs, 2.4); if (!p) break; stall(p, face(p), n + k); n++; d = p.d + dir * 4.6; }
        if (L0 !== 'A' || n) { const p = spot(Math.min(d, d + dir * 16), Math.max(d, d + dir * 16), side, exs, 2.2); if (p) for (let q = -1; q <= 1; q++) toilet({ x: p.x + p.tx * q * 1.3, z: p.z + p.tz * q * 1.3, y: nrGround(p.x + p.tx * q * 1.3, p.z + p.tz * q * 1.3) }, face(p)); } }
      if (L0 === 'A') return;
      // people on the grass in front of the open stands (the general admission): a few small groups, not a crowd
      if (front && gap > 8) for (let m = 0, t = 0; m < 30 && t < (b - a > 60 ? 3 : 2); m++) { const p = pt(a + R() * (b - a), side, 4.5 + R() * (gap - 7)); if (!free(p, 1.4, 1)) continue; mine.push([p.x, p.z, 1.2]); exclPush(p.x, p.z, 2.2); group(p); CR.avoid(p.x, p.z, 1.4); t++; }   // (the people first: CR.avoid would keep them off their own spot)
    });

    if (L0 === 'A') return st;
    znacaj();
    /* ---- the big screens: one by the hairpin's stands, one outside Turns 9-11, across from the stands, turned to them ---- */
    for (const nm of ['PHANOM RUNG', 'KRASANG']) {
      const q = stands.find(r => r[7] === nm); if (!q) continue;
      const [a, b, side] = q, p = spot(a + 6, b - 6, -side, [8, 12, 16], 3.6); if (!p) continue;
      screen(p, face(p));
    }

    if (L0 !== 'C') return st;
    /* ---- C: a tent camp on the grass before the stands (by Nang Rong, outside Turns 9-11), motorbikes parked in two rows by it ---- */
    for (const nm of ['KRASANG', 'NANG RONG']) {
      const q = stands.find(r => r[7] === nm); if (!q) continue;
      const [a, , side, , , , , , front] = q, i = T.idx(sAt(a)), gap = (front || 0) - (side > 0 ? T.br[i] : T.bl[i]), far = Math.max(14, gap * 0.8);
      const p = find(a - 60, a - 20, side, [10, 14, 18, gap * 0.6].filter(e => e >= 7), 6); if (p) { for (let r = 0; r < 2; r++) for (let q2 = -5; q2 <= 5; q2++) {
        const x = p.x + p.tx * q2 * 0.95 + p.ox * (r * 2.4 - 1.2), z = p.z + p.tz * q2 * 0.95 + p.oz * (r * 2.4 - 1.2);
        if (behind(x, z) >= 3 && !excluded(x, z)) bike(x, z, Math.atan2(p.oz, p.ox) + (R() - 0.5) * 0.2); } claim(p, 6); }   // (the rows first: claim would exclude their own ground)
      for (let m = 0, t = 0; m < 120 && t < 12; m++) { const p = pt(a - 85 + R() * 65, side, 7 + R() * (far - 7)); if (!free(p, 1.6, 4)) continue; claim(p, 1.5); tent(p); t++; }
    }
    return st;
  };
  World.ext.buriramDan.tla = tla;
})();
