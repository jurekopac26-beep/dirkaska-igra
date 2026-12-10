// WORLD — Savusavu, Fiji: the track's own world (docs/proge/savusavu.md, »Dodelava«), on top of the shared pass (js/world-prelaz.js,
// PL_LOOK.savusavu) and its side streets (js/world-savusavu-obcestje.js). Hooked by wrapping PL_LOOK.savusavu.extra (after the side
// streets' wrapper); loaded after js/world-savusavu-obcestje.js. Changes the shared pass for Savusavu only; graphics only: the terrain,
// the road, its invisible barriers and the driving are untouched.
// What it adds, by the land cover along the road (def.lc: ESA WorldCover 2021) and OpenStreetMap's houses and water:
//   - the open ground and the gardens (lc 0 and 3, or a house within 30 m): coconut palms, leaning, with their nuts (the plateau by the
//     airfield and the town's slope down to the bay), banana and breadfruit beside the houses, a few hibiscus bushes;
//   - the forest on the slope (lc 1) and the bush (lc 2): at its edge tree ferns, wild banana and the African tulip tree (Spathodea
//     campanulata, gone wild over Vanua Levu: its broad crown with the orange flowers on top);
//   - the reeds round the two ponds OpenStreetMap maps by the road (def.lakes);
//   - the two mangrove areas across the bay (OpenStreetMap 1184782367 on Nawi island and 1184782368, natural=wetland, wetland=mangrove), 400-550 m
//     from the main road (OSM; ~220 m from the nearest side street), drawn over their whole mapped area: a low, dense, dark crown
//     standing in the sea on its roots, seen from the town's slope and the finish.
// Where each plant stands is not the real place of a plant (OSM maps no single tree here): they are spread by the land cover, the slope and
// a hash, as the shared world's trees are; the palms' and the tulip trees' share is an assumption, said in the pull request.
// Drawn only into the scenery chunks the shared world already fills (no new chunks, no new draw calls; the mangroves into the chunk nearest
// to them): only vertices.
// Data: © OpenStreetMap contributors, ODbL 1.0; ESA WorldCover 2021, CC BY 4.0; Copernicus DEM GLO-30 (README.md, »Zasluge«).
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.savusavu) return;
  const API = World.api, L = API.PL_LOOK.savusavu;
  const { caGround, caSlope, cyl, ico, lerp, rpHash, vrLC, vrNear, vrWater } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  // the far sea: Savusavu bay and the Koro Sea seen from the ridge, open blue water instead of the default grey-blue
  L.far = Object.assign({}, L.far, { wet: [0.06, 0.28, 0.42] });

  // the two mangrove areas OpenStreetMap maps across the bay (natural=wetland, wetland=mangrove), in the game's metres, as closed rings:
  // Nawi island's (way 1184782367) and the smaller one west of it (way 1184782368), 400-550 m from the main road
  const MANGROVES = [
    [-461, -2836, -450, -2823, -429, -2797, -319, -2692, -342, -2623, -333, -2536, -364, -2492, -371, -2478, -377, -2464, -384, -2433, -357, -2418,
      -342, -2407, -326, -2402, -290, -2409, -262, -2443, -234, -2469, -199, -2469, -170, -2493, -157, -2527, -154, -2575, -159, -2621, -168, -2650,
      -194, -2679, -221, -2714, -263, -2739, -286, -2751, -315, -2750, -352, -2759, -399, -2801, -441, -2838, -461, -2836],
    [-622, -2432, -608, -2440, -573, -2436, -548, -2429, -540, -2417, -550, -2401, -579, -2392, -623, -2407, -622, -2432]];

  const mix = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)], sh = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  const PALM = [0.27, 0.5, 0.14], PALM2 = [0.5, 0.58, 0.2], PALMDRY = [0.56, 0.46, 0.24], PTRUNK = [0.45, 0.39, 0.31], NUT = [0.36, 0.4, 0.12];
  const FERN = [0.22, 0.44, 0.12], FERN2 = [0.34, 0.54, 0.17], TRUNK = [0.25, 0.18, 0.12];
  const BAN = [0.33, 0.57, 0.16], BAN2 = [0.5, 0.6, 0.22], BANDRY = [0.55, 0.47, 0.26], STEM = [0.44, 0.5, 0.26];
  const BREAD = [0.12, 0.3, 0.1], TULIP = [0.13, 0.3, 0.1], FLOWER = [[0.93, 0.36, 0.08], [0.86, 0.22, 0.06], [0.96, 0.5, 0.12]];
  const HIBISCUS = [0.17, 0.36, 0.12], HFLOWER = [0.84, 0.12, 0.14], REED = [0.42, 0.52, 0.2], REED2 = [0.6, 0.6, 0.3];
  const MANG = [0.1, 0.24, 0.08], MANG2 = [0.15, 0.32, 0.1], ROOT = [0.3, 0.25, 0.18];

  // one leaf triangle, wound so it faces up (the chase camera looks down on it)
  function leafTri(g, a, b, c, ca, cc) {
    const ux = b[0] - a[0], uz = b[2] - a[2], vx = c[0] - a[0], vz = c[2] - a[2];
    if (uz * vx - ux * vz >= 0) g.tri(a, b, c, ca, ca, cc); else g.tri(a, c, b, ca, cc, ca);
  }
  // a frond or a leaf: from the base out to the tip at angle a, arching up by rise at its middle and drooping by fall at the tip
  function frond(g, x, y, z, a, len, wid, rise, fall, cb, ct) {
    const c = Math.cos(a), s = Math.sin(a), px = -s, pz = c;
    const m = [x + c * len * 0.5, y + rise, z + s * len * 0.5], t = [x + c * len, y - fall, z + s * len];
    const l = [m[0] + px * wid, m[1], m[2] + pz * wid], r = [m[0] - px * wid, m[1], m[2] - pz * wid], b = [x, y, z];
    leafTri(g, b, l, m, cb, cb); leafTri(g, b, m, r, cb, cb); leafTri(g, l, t, m, cb, ct); leafTri(g, m, t, r, cb, ct);
  }
  // a coconut palm: a grey trunk in four segments, leaning away (angle a) and curving back up, a crown of ten long drooping fronds (the
  // lowest one or two dry), the bunch of nuts under it
  function palm(g, x, y, z, h, a, lean, q, r_) {
    const ca = Math.cos(a), sa = Math.sin(a), ring = [];
    for (let k = 0; k <= 4; k++) {   // (the trunk's axis: out along a, most of the lean low down, the top coming back up; tapering)
      const f = k / 4, off = lean * (1 - (1 - f) * (1 - f));
      ring.push([x + ca * off, y - 0.3 + (h + 0.3) * f, z + sa * off, 0.22 - 0.08 * f]);
    }
    for (let k = 0; k < 4; k++) {
      const A = ring[k], B = ring[k + 1], inn = [(A[0] + B[0]) / 2, (A[1] + B[1]) / 2, (A[2] + B[2]) / 2], col = sh(PTRUNK, 0.92 + 0.05 * k);
      for (let i = 0; i < 5; i++) {
        const a0 = i / 5 * 6.283, a1 = (i + 1) / 5 * 6.283, c0 = Math.cos(a0), s0 = Math.sin(a0), c1 = Math.cos(a1), s1 = Math.sin(a1);
        g.quadO([A[0] + c0 * A[3], A[1], A[2] + s0 * A[3]], [B[0] + c0 * B[3], B[1], B[2] + s0 * B[3]], [B[0] + c1 * B[3], B[1], B[2] + s1 * B[3]], [A[0] + c1 * A[3], A[1], A[2] + s1 * A[3]], col, inn);
      }
    }
    const px = ring[4][0], pz = ring[4][2], top = ring[4][1];
    for (let k = 0; k < 10; k++) {
      const dry = k >= 8 && q > 0.35, an = (k + q) / 10 * 6.283 + 0.3 * rpHash(k, q * 113), len = 4 + 1.2 * rpHash(k, q * 59);
      frond(g, px, top, pz, an, len, 0.5, 0.5, dry ? 2.6 : 1.5 + 0.5 * rpHash(k, q * 71), dry ? PALMDRY : PALM, dry ? PALMDRY : PALM2);
    }
    ico(g, px + 0.3, top - 0.4, pz, 0.34, 0.9, NUT, r_, 0.1);
  }
  function treeFern(g, x, y, z, h, r, q) {   // a tree fern: a thin dark trunk, a crown of seven fronds
    cyl(g, x, y - 0.2, z, 0.11, h + 0.2, 4, TRUNK, null, 0.09);
    for (let k = 0; k < 7; k++) frond(g, x, y + h, z, (k + q) / 7 * 6.283, r * (0.85 + 0.3 * rpHash(k, q * 97)), 0.38, 0.25, r * 0.45, FERN, FERN2);
  }
  function banana(g, x, y, z, h, q, wild) {   // a banana plant: the green pseudostem, six long paddle leaves, one of them dry and torn
    cyl(g, x, y - 0.2, z, 0.13, h + 0.2, 4, STEM, null, 0.1);
    for (let k = 0; k < 6; k++) frond(g, x, y + h, z, (k + q) / 6 * 6.283 + q, 1.7 + 0.5 * rpHash(k, q * 31), 0.34, 0.45, 0.7,
      k === 5 && wild ? BANDRY : BAN, k === 5 && wild ? BANDRY : BAN2);
  }
  function breadfruit(g, x, y, z, q, r_) {   // a breadfruit tree: a short trunk, a broad dark crown
    cyl(g, x, y - 0.2, z, 0.22, 3.6, 4, TRUNK, null, 0.17);
    ico(g, x, y + 5.2, z, 3.1 + q, 0.72, BREAD, r_, 0.25);
  }
  // an African tulip tree: a tall trunk, a broad crown, the orange flowers in three clusters on its top
  function tulip(g, x, y, z, q, r_) {
    const h = 7 + 3 * q;
    cyl(g, x, y - 0.2, z, 0.3, h * 0.6, 5, TRUNK, null, 0.22);
    ico(g, x, y + h * 0.72, z, 3.4 + q, 0.62, sh(TULIP, 0.95 + 0.15 * q), r_, 0.25);
    for (let k = 0; k < 3; k++) {
      const an = k * 2.1 + q * 6, rr = 1.2 + 0.8 * rpHash(k, q * 41);
      ico(g, x + Math.cos(an) * rr, y + h * 0.72 + 1.4 + 0.4 * rpHash(k, q * 43), z + Math.sin(an) * rr, 1.1 + 0.3 * rpHash(k, q * 47), 0.5, FLOWER[k % 3], r_, 0.2);
    }
  }
  function hibiscus(g, x, y, z, q, r_) {   // a hibiscus bush with a few red flowers
    ico(g, x, y + 0.7, z, 1 + 0.3 * q, 0.85, HIBISCUS, r_, 0.3);
    for (let k = 0; k < 2; k++) { const an = k * 3.1 + q * 5; ico(g, x + Math.cos(an) * 0.75, y + 1.2, z + Math.sin(an) * 0.75, 0.16, 1, HFLOWER, r_, 0.1); }
  }
  function reeds(g, x, y, z, q) {   // a clump of reeds: seven thin blades, leaning a little
    for (let k = 0; k < 7; k++) {
      const an = k * 0.9 + q * 6, d = 0.35 * rpHash(k, q * 17), bx = x + Math.cos(an) * d, bz = z + Math.sin(an) * d, h = 1.3 + 0.7 * rpHash(k, q * 19);
      const lx = Math.cos(an) * 0.25, lz = Math.sin(an) * 0.25, wx = -Math.sin(an) * 0.05, wz = Math.cos(an) * 0.05, c = mix(REED, REED2, rpHash(k, q * 23));
      const a = [bx - wx, y - 0.1, bz - wz], b = [bx + wx, y - 0.1, bz + wz], t = [bx + lx, y + h, bz + lz];
      g.tri(a, b, t, REED, REED, c); g.tri(b, a, t, REED, REED, c);
    }
  }
  // a mangrove clump: its arching roots in the water, a low dense crown over them
  function mangrove(g, x, y, z, r, q, r_) {
    for (let k = 0; k < 3; k++) { const an = k * 2.1 + q * 5; cyl(g, x + Math.cos(an) * r * 0.45, y - 0.4, z + Math.sin(an) * r * 0.45, 0.12, 1.5, 4, ROOT, null, 0.08); }
    ico(g, x, y + 1.3 + r * 0.35, z, r, 0.5, mix(MANG, MANG2, q), r_, 0.3);
  }

  const ex0 = L.extra;
  L.extra = function (k) {
    if (ex0) ex0.call(this, k);
    const { scen, excluded, onSide, P } = k, def = T.def;
    // only the scenery chunks the shared world already fills: a new chunk would be a new draw call (and one more in the shadow pass)
    const chunk = (x, z) => { const g = scen.map.get(Math.floor(x / scen.size) + ',' + Math.floor(z / scen.size)); return g && !g.empty ? g : null; };
    let seed = 6791; const r_ = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    // the houses (OpenStreetMap, def.bld) in a 40 m grid, to tell a garden from the bush
    const hg = new Map(); for (const b of def.bld || []) { const key = Math.floor(b[0] / 40) + ',' + Math.floor(b[1] / 40); (hg.get(key) || hg.set(key, []).get(key)).push(b); }
    const nearHouse = (x, z, d) => { for (let a = -1; a <= 1; a++) for (let c = -1; c <= 1; c++) for (const b of hg.get((Math.floor(x / 40) + a) + ',' + (Math.floor(z / 40) + c)) || [])
      if (Math.hypot(b[0] - x, b[1] - z) < d + Math.max(b[2], b[3]) * 0.5) return true; return false; };
    const s0 = T.startS, sF = T.finishS, st = { palm: 0, fern: 0, banana: 0, bread: 0, tulip: 0, hibiscus: 0, reeds: 0, mangrove: 0 };
    const clearOf = (x, z, r) => { const n = vrNear(x, z); return n.i >= 0 && Math.abs(n.lat) > (T.bl[n.i] + T.br[n.i]) * 0.5 + r; };
    const dry = (x, z, r) => !(P.sea !== null && caGround(x, z) < P.sea + 0.5) && vrWater(x, z).e <= -r;
    for (let s = s0 - 40; s < sF + 150; s += 3.1) {
      if (Math.abs(s - s0) < 22 || Math.abs(s - sF) < 30) continue;   // (the start's and the finish's gantries, the marshals, the crowd)
      for (const side of [-1, 1]) {
        const q = rpHash(Math.round(s * 10), side + 31);
        const o = 1.4 + q * q * 18, [x, z] = onSide(s, side, o);
        if (excluded(x, z) || !clearOf(x, z, 1.8) || caSlope(x, z) > 1.1 || !dry(x, z, 1.5)) continue;
        const g = chunk(x, z); if (!g) continue;
        const y = caGround(x, z), c = vrLC(x, z), vil = c === 3 || nearHouse(x, z, 30), q2 = rpHash(Math.round(s * 7), side + 43);
        if (!vil && (c === 1 || c === 2)) {   // the forest's edge and the bush
          if (q2 < 0.3) { treeFern(g, x, y, z, 2.2 + 2.6 * q, 2.2 + q, q2 * 9); st.fern++; }
          else if (q2 < 0.48) { banana(g, x, y, z, 2.3 + q, q2 * 5, 1); st.banana++; }
          else if (q2 < 0.58 && o > 5) { tulip(g, x, y, z, q, r_); st.tulip++; }
        } else if (vil) {   // the gardens by the houses
          if (q2 < 0.22 && o > 3) { palm(g, x, y, z, 8 + 6 * q, q2 * 29, 1.2 + 2 * q, q, r_); st.palm++; }
          else if (q2 < 0.48) { banana(g, x, y, z, 2.1 + q * 0.8, q2 * 5, 0); st.banana++; }
          else if (q2 < 0.58 && o > 6) { breadfruit(g, x, y, z, q, r_); st.bread++; }
          else if (q2 < 0.7) { hibiscus(g, x, y, z, q, r_); st.hibiscus++; }
        } else if (q2 < 0.36) {   // the open ground: coconut palms in ones and twos, a little bush
          if (q2 < 0.2 && o > 3) { palm(g, x, y, z, 9 + 7 * q, q2 * 31, 1 + 2.4 * q, q, r_); st.palm++; }
          else if (q2 < 0.27) { banana(g, x, y, z, 2 + q, q2 * 5, 1); st.banana++; }
          else { hibiscus(g, x, y, z, q, r_); st.hibiscus++; }
        }
      }
    }
    // the reeds round the ponds: along each pond's shore, 1.6 m apart, from its edge to 1 m into the water
    for (const lk of def.lakes || []) {
      for (let j = 1; j + 3 < lk.length; j += 2) {
        const ax = lk[j], az = lk[j + 1], bx = lk[j + 2], bz = lk[j + 3], n = Math.max(1, Math.round(Math.hypot(bx - ax, bz - az) / 1.6));
        for (let m = 0; m < n; m++) {
          const t = m / n, h = rpHash(Math.round(ax * 7 + m * 13), Math.round(az * 3));
          if (h < 0.3) continue;
          const x = lerp(ax, bx, t) + (h - 0.6) * 1.4, z = lerp(az, bz, t) + (rpHash(m, Math.round(ax)) - 0.5) * 1.4, g = chunk(x, z);
          if (!g || excluded(x, z) || !clearOf(x, z, 2)) continue;
          reeds(g, x, caGround(x, z), z, h); st.reeds++;
        }
      }
    }
    // the mangroves: clumps 7 m apart along each ring OSM maps, a second row 9 m inside it, and the inside filled on a 16 m grid; into the
    // nearest chunk the world fills (they stand ~220 m from the road: no chunk of their own)
    if (P.sea !== null) {
      const filled = [...scen.map.entries()].filter(([, g]) => !g.empty).map(([key, g]) => { const [a, b] = key.split(',').map(Number); return [(a + 0.5) * scen.size, (b + 0.5) * scen.size, g]; });
      const nearest = (x, z) => { let best = null, bd = 1e18; for (const f of filled) { const d = (f[0] - x) ** 2 + (f[1] - z) ** 2; if (d < bd) { bd = d; best = f[2]; } } return best; };
      const clump = (x, z, h) => { const g = nearest(x, z); if (g) { mangrove(g, x, Math.max(caGround(x, z), P.sea), z, 3.2 + 1.6 * h, h, r_); st.mangrove++; } };
      MANGROVES.forEach((R, w) => {
        let area = 0; for (let j = 0; j + 3 < R.length; j += 2) area += R[j] * R[j + 3] - R[j + 2] * R[j + 1];
        const sg = area < 0 ? 1 : -1;   // (which side of the ring is inside)
        for (let j = 0; j + 3 < R.length; j += 2) {
          const ax = R[j], az = R[j + 1], bx = R[j + 2], bz = R[j + 3], len = Math.hypot(bx - ax, bz - az), n = Math.max(1, Math.round(len / 7));
          const ix = sg * (bz - az) / len, iz = -sg * (bx - ax) / len;
          for (let m = 0; m < n; m++) for (const row of [0, 9]) {
            const t = m / n, h = rpHash(w * 997 + j * 31 + m, row + 5);
            clump(lerp(ax, bx, t) + ix * row + (h - 0.5) * 3, lerp(az, bz, t) + iz * row, h);
          }
        }
        const inside = (x, z) => { let c = false; for (let j = 0; j + 3 < R.length; j += 2) { const ax = R[j], az = R[j + 1], bx = R[j + 2], bz = R[j + 3];
          if ((az > z) !== (bz > z) && x < ax + (z - az) * (bx - ax) / (bz - az)) c = !c; } return c; };
        let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let j = 0; j < R.length; j += 2) { x0 = Math.min(x0, R[j]); x1 = Math.max(x1, R[j]); z0 = Math.min(z0, R[j + 1]); z1 = Math.max(z1, R[j + 1]); }
        for (let x = x0 + 8; x < x1; x += 16) for (let z = z0 + 8; z < z1; z += 16) {
          const h = rpHash(Math.round(x) + w * 7, Math.round(z));
          const px = x + (h - 0.5) * 6, pz = z + (rpHash(Math.round(z), Math.round(x)) - 0.5) * 6;
          if (inside(px, pz)) clump(px, pz, h);
        }
      });
    }
    if (k.out) k.out.savusavu = st;
  };
})();

// ---- Savusavu, the race day (UKAZ 15.55; the research and its sources: docs/proge/savusavu-dan-dirke.md; the choice: docs/vprasanja.md, dd-savusavu)
// No pictures or reports of a race or of a closure on this road are public. So the day is drawn as such a day would look in Fiji, after the
// public descriptions of how roads there are closed for an event (the roads authority, the police and the town council approve it, the police
// take the traffic) and the region's practice for temporary traffic management (New Zealand's and Australia's codes): at both ends of the
// closed road a patrol car (white, the game's blue police band, a light bar), officers in dark blue, a round "no vehicles" sign (a white disc in
// a red ring, no lettering) and water-filled barriers in red and white; marshals in hi-vis yellow or orange; traffic cones; red and white tape on
// thin posts; single-colour pop-up canopies (white, blue, green); a rescue van (white, a red band, a light bar); light-coloured pick-ups.
// Three options (A modest, B medium, C full), shown only with the address's flag ?dandirke=A|B|C (1: the recommended one, PRIPOROCENO): main
// shows the chosen one (the »ok« of 9. 12.: C, NA_MAIN true); ?dandirke=0 hides it.
//   A: the two closures, cones at the start and the finish areas, a marshal there and at every checkpoint;
//   B: A and, after the start's and the finish's crowds, canopies and the rescue van, tape along both, a pick-up and cones at the checkpoints;
//   C: B and tape along the ridge's crest, the pitch's road side and the run to the finish, more canopies with woven mats, pick-ups, marshals.
// Where: beyond the road's barrier line only (nothing on the road, nothing the cars hit: no collision), out of the start's and the finish's
// crowds (the base world's ±70 m), out of the houses', the bus stop's and the pitch's room (excluded), not in the water, not on steep ground.
// Hooked by wrapping PL_LOOK.savusavu.pre (the things' room: no palm, tree or rock on them) and .extra (the drawing, and the people through
// the crowd's own put: k.CR), after this file's own world above (kept in this file, not one of its own: index.html stays as it is). Drawn
// into the scenery chunks (scen.get): no new draw calls.
// The terrain, the road and the driving are untouched.
(function () {
  'use strict';
  if (typeof World === 'undefined' || !World.api || !World.api.PL_LOOK || !World.api.PL_LOOK.savusavu) return;
  const PRIPOROCENO = 'C', NA_MAIN = true;   // (the »ok« of 9. 12.: option C, on)
  let opt = NA_MAIN ? PRIPOROCENO : '';
  try { const q = (new URLSearchParams(location.search).get('dandirke') || '').toUpperCase(); if (q === '1') opt = PRIPOROCENO; else if (q === '0') opt = ''; else if (q === 'A' || q === 'B' || q === 'C') opt = q; } catch (e) { /* (no address: the default) */ }
  if (!opt) return;
  const N = ' ABC'.indexOf(opt);   // 1 A, 2 B, 3 C
  const API = World.api, L = API.PL_LOOK.savusavu;
  const { box, caGround, caH, cone, cyl, crowdPut, parkedCar, rng, vrNear, vrWater } = API;
  let T; API.sync.push(() => { ({ T } = API); });

  const WHITE = [0.93, 0.93, 0.91], RED = [0.82, 0.12, 0.1], BLUE = [0.11, 0.25, 0.54], ORANGE = [0.98, 0.42, 0.08], GREY = [0.62, 0.63, 0.64],
    HIY = [0.95, 0.85, 0.1], HIO = [1.0, 0.5, 0.08], OFFICER = [0.16, 0.22, 0.42], CANVAS = [[0.92, 0.92, 0.9], [0.2, 0.4, 0.72], [0.22, 0.52, 0.32]],
    PALE = [[0.9, 0.9, 0.88], [0.7, 0.72, 0.74], [0.62, 0.74, 0.86]], MAT = [0.74, 0.63, 0.43], CLOTH = [0.88, 0.88, 0.86];
  const dry = (x, z, P, r) => !(P.sea !== null && caH(x, z) < P.sea + 0.4) && vrWater(x, z).e <= -r;
  const at = (s, side, ex) => { const i = T.idx(s), o = side * ((side > 0 ? T.br[i] : T.bl[i]) + ex);
    return { x: T.px[i] + T.nx[i] * o, z: T.pz[i] + T.nz[i] * o, i, tx: T.tx[i], tz: T.tz[i], nx: T.nx[i] * side, nz: T.nz[i] * side, rot: Math.atan2(T.tz[i], T.tx[i]) }; };
  const flat = (p, r, P) => { const h0 = caH(p.x, p.z); for (const [a, b] of [[r, 0], [-r, 0], [0, r], [0, -r]]) { const x = p.x + p.tx * a + p.nx * b, z = p.z + p.tz * a + p.nz * b; if (Math.abs(caH(x, z) - h0) > 0.7 || !dry(x, z, P, 0.5)) return false; } return true; };

  // the plan: what stands where, by the option (s along the road, side -1 left, +1 right, ex metres beyond the barrier line, r its room)
  function plan() {
    const S0 = T.startS, SF = T.finishS, E = T.len, out = [];
    const add = (k, s, side, ex, r, o) => out.push(Object.assign({ k, s, side, ex, r }, o || {}));
    const tape = (s0, s1, side) => out.push({ k: 'tape', s0, s1, side });
    // the two closures (every option): below the start, by the base world's concrete barriers across the road's end, and after the finish, by the road's end
    for (const [s, f] of [[12, -1], [E - 18, 1]]) {
      add('police', s, -1, 2.4, 3, { f }); add('sign', s - f * 7, 1, 0.5, 0.6, { f, alt: 1, altD: f * 2.5 }); add('water', s - f * 9, 1, 0.4, 1.4, { f, n: 3 }); add('water', s - f * 9, -1, 0.4, 1.4, { f, n: 2 });
      add('officer', s + f * 3, -1, 0.8, 0); add('officer', s - f * 5, 1, 1.4, 0);
    }
    // the start's area after its crowds (S0 + 70); the finish's past its board and car park (SF + 14 .. SF + 66)
    for (const [a, fin] of [[S0 + 74, 0], [SF + 70, 1]]) {
      for (let s = a; s <= a + 20; s += 5) for (const side of [-1, 1]) add('cone', s, side, 0.3, 0);
      add('marshal', a + 8, fin ? -1 : 1, 1.2, 0, { col: HIO });
      if (N >= 2) {
        add('canopy', a + 30, -1, 3.6, 3.2, { col: 0, alt: 1 }); add('van', a + 34, 1, 2.6, 3.2, { alt: 1 });
        if (!fin) add('canopy', a + 38, -1, 3.6, 3.2, { col: 1, alt: 1 }); else add('pickup', a + 46, 1, 2.6, 3.2, { alt: 1 });
        for (const side of [-1, 1]) tape(a - 2, a + 64, side);
        add('marshal', a + 26, 1, 1.4, 0, { col: HIY });
      }
      if (N >= 3) {
        add('canopy', a + 46, -1, 3.6, 3.2, { col: 2, alt: 1 }); add('pickup', a + 54, 1, 2.6, 3.2, { alt: 1 });
        if (!fin) add('pickup', a + 62, 1, 2.6, 3.2, { alt: 1 });
        add('marshal', a + 44, -1, 1.3, 0, { col: HIY }); add('marshal', a + 60, -1, 1.3, 0, { col: HIO });
      }
    }
    // the checkpoints: past their crowds (s0 + 20), on the side with fewer people
    for (const s0 of T.cpS) { const i = T.idx(s0), side = T.br[i] > T.bl[i] ? -1 : 1;
      add('marshal', s0 + 25, side, 1.0, 0, { col: HIO });
      if (N >= 2) { add('pickup', s0 + 34, side, 2.8, 3.2, { alt: 1 }); for (let s = s0 + 23; s <= s0 + 29; s += 3) add('cone', s, side, 0.3, 0); } }
    if (N >= 3) {
      const crest = S0 + 1615, pitch = S0 + 1390, run = SF - 74;   // (the ridge's crest: def.names; the football pitch, OSM way 1232624466)
      for (const side of [-1, 1]) { tape(crest - 40, crest + 40, side); tape(run - 80, run, side); }
      tape(pitch - 35, pitch + 35, -1);
      add('marshal', crest, -1, 1.2, 0, { col: HIY }); add('marshal', crest + 20, 1, 1.2, 0, { col: HIO }); add('marshal', pitch, -1, 1.2, 0, { col: HIY }); add('marshal', run - 40, 1, 1.2, 0, { col: HIY });
    }
    return out;
  }

  // before the terrain: where each thing stands (the other side when its own will not take it), its room
  function place({ P, exclPush }) {
    const list = plan(), own = [];
    for (const it of list) {
      if (it.k === 'tape') continue;
      const big = it.r >= 3;
      let p = null;
      // (where its own spot will not take it, a little along the road: the closures' things towards the closed road, up to 12 m, the cones 1.5 m;
      // the road's end by the bay has the side streets' mouths and the shore beside it)
      const ds = it.f ? [0, -3, -6, -9, -12].map(d => d * it.f) : it.k === 'cone' ? [0, 1.5, -1.5] : [0];
      // (the sign on the other side, when its own has a side street's mouth, between the patrol car and the barriers there: altD)
      for (const d of ds) { for (const side of it.alt ? [it.side, -it.side] : [it.side]) { const dd = d + (side !== it.side ? it.altD || 0 : 0), q = at(it.s + dd, side, it.ex);
        if (vrNear(q.x, q.z).dd < 0.2) continue; if (!dry(q.x, q.z, P, 1) || (big && !flat(q, 2.2, P))) continue; p = q; it.side = side; it.s += dd; break; } if (p) break; }
      if (!p) continue;
      it.p = p; if (it.r > 0) { it.room = exclPush(p.x, p.z, it.r); own.push(it.room); }
    }
    return { list, own, P };
  }

  // the pieces (front +x along rot, as box())
  const two = (g, a, b, c, d, col, n) => { const m = [(a[0] + c[0]) / 2, (a[1] + c[1]) / 2, (a[2] + c[2]) / 2]; g.quadO(a, b, c, d, col, [m[0] + n[0] * 0.1, m[1], m[2] + n[1] * 0.1]); g.quadO(a, b, c, d, col, [m[0] - n[0] * 0.1, m[1], m[2] - n[1] * 0.1]); };
  function marked(g, p, y, kind, col, band, rb) {   // a patrol car or the rescue van: the car, its band along the sides, the light bar on the roof
    parkedCar(g, p.x, y, p.z, p.rot, col, kind);
    const Lc = kind === 4 ? 4.6 : 4.4, top = kind === 4 ? 1.86 : 1.34;
    box(g, p.x, y + (kind === 4 ? 0.62 : 0.5), p.z, Lc - 0.7, 0.16, 1.86, p.rot, band, band, true);
    box(g, p.x - p.tx * 0.1, y + top, p.z - p.tz * 0.1, 0.26, 0.1, 1.1, p.rot, rb, [Math.min(1, rb[0] + 0.2), Math.min(1, rb[1] + 0.2), Math.min(1, rb[2] + 0.2)]);
  }
  function sign(g, p, y, f) {   // the round "no vehicles" sign facing out of the closed road: a white disc in a red ring, on a grey post
    cyl(g, p.x, y - 0.1, p.z, 0.035, 2.05, 6, GREY, GREY);
    const cx = p.x + p.tx * f * 0.05, cz = p.z + p.tz * f * 0.05, cy = y + 1.65, n = 14, ring = (r, a) => [cx - p.tz * r * Math.cos(a), cy + r * Math.sin(a), cz + p.tx * r * Math.cos(a)];
    for (let k = 0; k < n; k++) { const a0 = k / n * Math.PI * 2, a1 = (k + 1) / n * Math.PI * 2, c = [cx, cy, cz];
      two(g, ring(0.3, a0), ring(0.3, a1), ring(0.24, a1), ring(0.24, a0), RED, [p.tx, p.tz]);
      g.triO(c, ring(0.24, a0), ring(0.24, a1), WHITE, [cx + p.tx * 0.1, cy, cz + p.tz * 0.1]); g.triO(c, ring(0.24, a1), ring(0.24, a0), WHITE, [cx - p.tx * 0.1, cy, cz - p.tz * 0.1]); }
  }
  function water(scen, p, n) {   // water-filled barriers in a row along the road, red and white in turn
    for (let k = 0; k < n; k++) { const u = (k - (n - 1) / 2) * 2.0, x = p.x + p.tx * u, z = p.z + p.tz * u, y = caGround(x, z), g = scen.get(x, z), c = k % 2 ? WHITE : RED;
      box(g, x, y - 0.05, z, 1.9, 0.65, 0.5, p.rot, c, c, true); box(g, x, y + 0.6, z, 1.7, 0.22, 0.3, p.rot, c, c, true); }
  }
  function trafficCone(g, x, y, z) { box(g, x, y, z, 0.36, 0.04, 0.36, 0, ORANGE, ORANGE, true); cone(g, x, y + 0.04, z, 0.14, 0.68, 6, ORANGE, ORANGE, 0); cyl(g, x, y + 0.34, z, 0.095, 0.1, 6, WHITE, WHITE, 0.08); }
  function canopy(g, p, y, col, mat) {   // a pop-up canopy 3 x 3 m on four legs, its roof a low pyramid, a table under it (C: on a woven mat)
    const c = CANVAS[col], P = (u, v) => [p.x + p.tx * u + p.nx * v, p.z + p.tz * u + p.nz * v];
    if (mat) { const [mx, mz] = P(0, 0); box(g, mx, y + 0.01, mz, 3.0, 0.02, 3.0, p.rot, MAT, MAT, true); }
    for (const [u, v] of [[-1.45, -1.45], [1.45, -1.45], [1.45, 1.45], [-1.45, 1.45]]) { const [lx, lz] = P(u, v); cyl(g, lx, caGround(lx, lz) - 0.1, lz, 0.025, y + 2.15 - caGround(lx, lz), 4, GREY, GREY); }
    box(g, p.x, y + 1.95, p.z, 3.0, 0.24, 3.0, p.rot, c, c);
    cone(g, p.x, y + 2.19, p.z, 2.12, 0.5, 4, c, c, p.rot + Math.PI / 4);
    { const [tx, tz] = P(0, 0.5); box(g, tx, y, tz, 1.8, 0.74, 0.7, p.rot, CLOTH, CLOTH, true); }
  }
  function tapeRun(scen, it, excluded) {   // red and white tape on thin posts 4 m apart, 0.8 m beyond the barrier line, 0.85 m up
    const STEP = 4, pts = [];
    for (let s = Math.max(it.s0, 2); s <= Math.min(it.s1, T.len - 2); s += STEP) { const p = at(s, it.side, 0.8); const v = vrNear(p.x, p.z); p.ok = v.dd >= 0.3 && !excluded(p.x, p.z) && vrWater(p.x, p.z).e <= -0.5; p.y = caGround(p.x, p.z); pts.push(p); }
    for (let k = 0; k < pts.length; k++) { const a = pts[k]; if (!a.ok) continue; const g = scen.get(a.x, a.z); cyl(g, a.x, a.y - 0.1, a.z, 0.02, 1.0, 4, WHITE, WHITE);
      const b = pts[k + 1]; if (!b || !b.ok || Math.hypot(b.x - a.x, b.z - a.z) > STEP * 1.6) continue;
      const n = [-(b.z - a.z), b.x - a.x], nl = Math.hypot(n[0], n[1]) || 1; n[0] /= nl; n[1] /= nl;
      for (let j = 0; j < 8; j++) { const t0 = j / 8, t1 = (j + 1) / 8, P = (t, h) => [a.x + (b.x - a.x) * t, a.y + (b.y - a.y) * t + h, a.z + (b.z - a.z) * t];
        two(g, P(t0, 0.82), P(t1, 0.82), P(t1, 0.9), P(t0, 0.9), j % 2 ? WHITE : RED, n); } }
  }

  const pre0 = L.pre, extra0 = L.extra; let cur = null;
  L.pre = function (k) { if (pre0) pre0.call(this, k); cur = place(k); };
  L.extra = function (k) {
    if (extra0) extra0.call(this, k);
    if (!cur) return;
    const { list, own } = cur, done = L.danDirke = { opt, drawn: [], skipped: [] }, r0 = own.map(e => e.r), scen = k.scen, CR = k.CR, R = rng(L.seed + 1515); cur = null;
    for (const e of own) e.r = 0;   // (asked without the things' own room: what else holds the ground)
    const ok = (p) => p && !k.excluded(p.x, p.z);
    const person = (p, col, staff) => { if (!CR) return; const y = caGround(p.x, p.z); crowdPut(CR, p.x, y, p.z, -p.nx, -p.nz, { col, staff, pose: 0 }, 1); };
    for (const it of list) {
      if (it.k === 'tape') { tapeRun(scen, it, k.excluded); continue; }
      const p = it.p; if (!ok(p)) { done.skipped.push(it.k + '@' + Math.round(it.s) + (p ? ' excluded' : ' unplaced')); continue; }
      done.drawn.push(it.k + '@' + Math.round(it.s) + (it.side < 0 ? 'L' : 'R'));
      const g = scen.get(p.x, p.z), y = caGround(p.x, p.z);
      switch (it.k) {
        case 'police': marked(g, p, y, 0, WHITE, BLUE, [0.2, 0.38, 0.95]); break;
        case 'van': marked(g, p, y, 4, WHITE, RED, [0.95, 0.25, 0.15]); break;
        case 'pickup': parkedCar(g, p.x, y, p.z, p.rot + (R() < 0.5 ? 0 : Math.PI), PALE[Math.floor(R() * PALE.length)], 5); break;
        case 'sign': sign(g, p, y, it.f); break;
        case 'water': water(scen, p, it.n); break;
        case 'cone': trafficCone(g, p.x, y, p.z); break;
        case 'canopy': canopy(g, p, y, it.col, N >= 3); break;
        case 'marshal': person(p, it.col, true); break;
        case 'officer': person(p, OFFICER, true); break;
      }
    }
    own.forEach((e, i) => { e.r = r0[i]; });
  };
})();
