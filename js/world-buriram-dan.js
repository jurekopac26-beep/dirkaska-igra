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

  World.ext.buriramDan = function (o) {
    const T = API.T; if (!T || !T.def || T.def.id !== 'buriram') return null;
    const L0 = look(), st = World.ext.buriramDan.last = { look: L0, stalls: 0, toilets: 0, screens: 0, groups: 0, people: 0, tents: 0, bikes: 0 };
    if (!L0) return st;
    const { scen, exclPush, excluded, CR } = o, R = rng(4417), L = T.len, PI = Math.PI;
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
    const canopy = (p, col, rot) => {   // a 4 m x 4 m peaked canopy on four legs (the rented tents of fairs and markets)
      const g = scen.get(p.x, p.z), c = Math.cos(rot), s = Math.sin(rot), y = lowY(p, 2) - 0.03;
      for (const [u, v] of [[-1.95, -1.95], [1.95, -1.95], [1.95, 1.95], [-1.95, 1.95]]) box(g, p.x + u * c - v * s, y, p.z + u * s + v * c, 0.07, 2.3 + p.y - y, 0.07, rot, POLE, null, true);
      box(g, p.x, p.y + 2.22, p.z, 4.06, 0.28, 4.06, rot, col, null, true); cone(g, p.x, p.y + 2.5, p.z, 2.87, 1.1, 4, col, lite(col, 1.06), rot + PI / 4);
    };
    const stall = (p, rot, k) => {   // a food stall: the canopy, a counter towards the walk, a cool box, a gas ring's table behind
      const col = CANOPY[k % CANOPY.length], g = scen.get(p.x, p.z), c = Math.cos(rot), s = Math.sin(rot), fx = -s, fz = c;
      canopy(p, col, rot);
      box(g, p.x + fx * 1.4, p.y - 0.02, p.z + fz * 1.4, 3.4, 0.9, 0.7, rot, WHITE, lite(WHITE, 0.92), true);
      box(g, p.x - fx * 1.2, p.y - 0.02, p.z - fz * 1.2, 2.2, 0.8, 0.6, rot, [0.6, 0.6, 0.62], null, true);
      box(g, p.x + c * 1.3 - fx * 0.2, p.y - 0.02, p.z + s * 1.3 - fz * 0.2, 0.6, 0.42, 0.42, rot, pick([[0.2, 0.42, 0.78], [0.82, 0.2, 0.16], WHITE]), WHITE, true);
      st.stalls++;
    };
    const toilet = (p, rot) => {   // a portable toilet, door towards the walk
      const g = scen.get(p.x, p.z), y = lowY(p, 0.6) - 0.03;
      box(g, p.x, y, p.z, 1.15, 2.25 + p.y - y, 1.15, rot, WC, WHITE, true); box(g, p.x - Math.sin(rot) * 0.58, p.y + 0.12, p.z + Math.cos(rot) * 0.58, 0.72, 1.85, 0.04, rot, lite(WC, 1.25), null, true);
      st.toilets++;
    };
    const screen = (p, rot) => {   // a big screen on a truss: two legs, the frame, a dark face (nothing on it: no lettering)
      const g = scen.get(p.x, p.z), c = Math.cos(rot), s = Math.sin(rot), y = lowY(p, 3) - 0.1, fx = -s, fz = c;
      for (const u of [-3.2, 3.2]) { box(g, p.x + c * u, y, p.z + s * u, 0.35, 6.9 + p.y - y, 0.35, rot, FRAME, null, true); box(g, p.x + c * u - fx * 0.9, y, p.z + s * u - fz * 0.9, 0.2, 0.2, 2.2, rot, FRAME, null, true); }
      box(g, p.x, p.y + 3.1, p.z, 6.8, 3.9, 0.4, rot, FRAME, FRAME, true); box(g, p.x + fx * 0.21, p.y + 3.35, p.z + fz * 0.21, 6.2, 3.4, 0.02, rot, FACE, null, true);
      st.screens++;
    };
    const umbrella = (x, y, z, col) => { const g = scen.get(x, z); box(g, x, y - 0.05, z, 0.04, 2.0, 0.04, 0, POLE, null, true); cone(g, x, y + 1.78, z, 1.1, 0.34, 8, col, lite(col, 1.1), 0); };
    const group = (p) => {   // a few people sitting on the grass, facing the track, often under an umbrella against the sun
      const n = 2 + Math.floor(R() * 3); for (let q = 0; q < n; q++) { const a = R() * TAU, r = 0.5 + R() * 0.8, x = p.x + Math.cos(a) * r, z = p.z + Math.sin(a) * r;
        if (API.crowdPut(CR, x, nrGround(x, z), z, -p.ox, -p.oz, { pose: R() < 0.75 ? 6 : 0 }, 1)) st.people++; }
      if (R() < 0.7) umbrella(p.x + p.tx * 0.4, p.y, p.z + p.tz * 0.4, pick(UMB));
      st.groups++;
    };
    const tent = (p) => { const g = scen.get(p.x, p.z), col = pick(TENTS), y = lowY(p, 1.3) - 0.05;   // a small camping tent
      if (R() < 0.6) { const r = 1.1 + R() * 0.4; cyl(g, p.x, y, p.z, r, r * 0.55, 6, col, lite(col, 1.08), r * 0.72); cone(g, p.x, y + r * 0.55, p.z, r * 0.72, r * 0.32, 6, lite(col, 1.08), lite(col, 1.16), 0); }
      else gable(g, p.x, y, p.z, 2.2, 1.9, 1.2, R() * TAU, col, lite(col, 0.85));
      st.tents++; };
    const bike = (x, z, rot) => {   // a parked motorbike: the wheels, the body, the seat
      const g = scen.get(x, z), y = nrGround(x, z), c = Math.cos(rot), s = Math.sin(rot), col = pick(BIKES);
      for (const u of [-0.62, 0.62]) box(g, x + c * u, y, z + s * u, 0.55, 0.55, 0.09, rot, [0.16, 0.16, 0.17], null, true);
      box(g, x, y + 0.35, z, 1.2, 0.38, 0.28, rot, col, lite(col, 1.08), true); box(g, x - c * 0.2, y + 0.73, z - s * 0.2, 0.55, 0.1, 0.24, rot, [0.2, 0.2, 0.22], null, true);
      st.bikes++; };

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
})();
